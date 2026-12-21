/* ══════════════════════════════════════════════════════════════════════════
   Rnloom v2.5.5 — 06번 정맥 수액 주입 '황금 프로토타입' 전용 모듈 (NS_IVSIM)
   ─ 기존 30종 공용 파이프라인(sim-pixi.js)과 완전히 분리된 06번 전용 파이프라인.
   ─ 흐름(실제 임상 순서 100% 일치):
       물품 준비 카트(처치실)
       → 환자 확인 / 손위생(6단계 손문지름)
       → 지혈대(손목 12~15 cm)·천자 정맥 선정
       → 주사 부위 소독(중심→바깥 원형 문지름 + 건조)
       → 정맥 천자(피부 단면도 15~30° → 역혈 확인 → 각도 낮춰 전진 → 지혈대 해제 → 카테터 전진)
       → 카테터 고정(투명 필름 드레싱 + 밀착)
       → 수액 연결 · 점적통 1/2 채우기
       → 롤러클램프 세로 드래그 + 실시간 방울 낙하 · gtt/min 조절
       → 간호기록지 → 성적표
   ─ 사용: app.js가 skillId 6일 때 NS_SIM2D 대신 NS_IVSIM.mount(host, bridge) 호출.
   ─ 파일: iv-sim-proto.js / iv-sim-proto.css / assets/iv/{cart,arm,skin,infuse,cath_h}.webp
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var VERSION = '2.5.5';
  var BG_DIR = 'assets/iv/';
  var TOOL_DIR = 'assets/sim/tools/';
  var HYG_IMG = 'assets/sim/handwash_hands.webp';

  /* ─── 단계 정의 (진행 바 8단계, 성적은 별도 화면) ─── */
  var STEPS = [
    { id: 'verify', tag: '손위생·환자 확인' },
    { id: 'tourniquet', tag: '지혈대·부위 선정' },
    { id: 'disinfect', tag: '주사 부위 소독' },
    { id: 'puncture', tag: '정맥 천자' },
    { id: 'fix', tag: '카테터 고정' },
    { id: 'connect', tag: '수액 연결·점적통' },
    { id: 'rate', tag: '점적속도 조절' },
    { id: 'record', tag: '간호기록' }
  ];

  /* ─── 손위생 6단계 (NS_SIM24_DATA.hygiene와 동일 기준) ─── */
  var HYG_STEPS = [
    '손바닥과 손바닥을 마주 대고 문지르기',
    '손등과 손바닥을 마주 대고 문지르기',
    '손바닥을 마주 대고 손깍지 끼고 문지르기',
    '손가락을 마주 잡고 문지르기',
    '엄지손가락을 다른 편 손바닥으로 돌려주며 문지르기',
    '손가락 끝을 반대편 손바닥에 놓고 문지르기'
  ];
  var HYG_REGIONS = [
    [[0.555, 0.630, 0.135, 0.175]],
    [[0.715, 0.510, 0.090, 0.125]],
    [[0.545, 0.430, 0.110, 0.120]],
    [[0.520, 0.360, 0.095, 0.085]],
    [[0.370, 0.590, 0.060, 0.085], [0.695, 0.405, 0.055, 0.075]],
    [[0.485, 0.490, 0.075, 0.095]]
  ];

  /* ─── 팔 일러스트(arm.webp) 해부 좌표 (이미지 정규화 0~1 · 990×605 기준) ─── */
  var ARM = {
    wristU: 0.405, elbowU: 0.930, cmPerU: (0.930 - 0.405) / 30.0,
    site: { u: 0.640, v: 0.487 },          /* 13.4 cm 위 요측피정맥 = 천자 부위 */
    hubUV: [0.600, 0.472],                 /* 카테터 허브(천자 부위에서 손목 쪽) */
    dressUV: [0.652, 0.493],               /* 투명 필름 드레싱 중심 */
    disR: 0.075,                            /* 소독 범위 반지름(프레임 폭 대비 · 지름 5~8cm) */
    top: [[0.405, 0.448], [0.560, 0.416], [0.720, 0.404], [0.930, 0.404]],
    bot: [[0.405, 0.686], [0.560, 0.712], [0.720, 0.735], [0.930, 0.722]],
    veins: [
      { key: 'cephalic', label: '우측 전완 요측피정맥', u: 0.640, v: 0.487, r: 0.085, ok: true,
        fb: '전완의 곧고 탄력 있는 요측피정맥이에요 — 고정이 잘되고 천자에 가장 적합해요.' },
      { key: 'median', label: '팔오금 정중주피정맥', u: 0.862, v: 0.492, r: 0.062, ok: false,
        fb: '팔오금은 굵지만 관절 굴곡 부위라 카테터가 꺾이기 쉬워요. 전완의 곧은 정맥을 우선해요.' },
      { key: 'basilic', label: '전완 척측피정맥(새끼 쪽)', u: 0.762, v: 0.610, r: 0.058, ok: false,
        fb: '척측피정맥은 굽어 있고 잘 굴러가 전완 요측피정맥보다 고정이 어려워요.' },
      { key: 'wrist', label: '손목·손등 정맥', u: 0.366, v: 0.528, r: 0.055, ok: false,
        fb: '손목 부근은 관절·신경이 가깝고 피부가 얇아 자극·침윤이 잦아요.' }
    ]
  };
  function armLine(pts, u) {
    if (u <= pts[0][0]) return pts[0][1];
    for (var i = 1; i < pts.length; i++) {
      if (u <= pts[i][0]) {
        var a = pts[i - 1], b = pts[i];
        return a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]);
      }
    }
    return pts[pts.length - 1][1];
  }

  /* ─── 피부 단면도(skin.webp) 해부 좌표 ─── */
  var SKIN = {
    entryU: 0.300, entryV: 0.335,      /* 바늘 진입점 = 표피 상연 */
    spriteLen: 0.300,                  /* 카테터 스프라이트 길이(프레임 폭 대비) */
    spriteAspect: 129 / 318,           /* cath_h.webp 높이/폭 */
    tipRelY: 0.4466,                   /* 스프라이트 내 바늘 끝 y 비율 */
    dMax: 0.345,                       /* 최대 삽입 거리(프레임 폭 대비) */
    veinTop: 0.472, veinBot: 0.588, veinMid: 0.530,
    layers: [
      { id: 'epi', label: '표피', v: 0.360, v0: 0.335, v1: 0.388 },
      { id: 'dermis', label: '진피', v: 0.432, v0: 0.388, v1: 0.472 },
      { id: 'vein', label: '정맥', v: 0.530, v0: 0.472, v1: 0.588 },
      { id: 'subcut', label: '피하조직', v: 0.700, v0: 0.588, v1: 0.840 }
    ]
  };

  /* ─── 수액 연결(infuse.webp) 좌표 ─── */
  var INFUSE = {
    chamber: { l: 0.2285, t: 0.527, w: 0.036, h: 0.100 },
    chamberHit: { l: 0.195, t: 0.475, w: 0.115, h: 0.200 },
    clamp: { l: 0.232, t: 0.720, w: 0.052, h: 0.145, rot: 16 },
    levelMin: 0.45, levelMax: 0.62, levelMaxHard: 0.68,
    gttMax: 60
  };

  /* ─── 준비 카트 슬롯(프레임 정규화) ─── */
  var PREP_SLOTS = [
    [0.352, 0.392], [0.412, 0.382], [0.472, 0.372], [0.532, 0.362], [0.590, 0.353],
    [0.362, 0.442], [0.426, 0.432], [0.490, 0.422], [0.553, 0.412], [0.614, 0.403]
  ];

  /* ─── 물품 이름 → 2D 메디컬 스프라이트 종류 ─── */
  var ITEM_RULES = [
    [/혈관\s*카테터|말초정맥관|정맥\s*카테터|angiocath/i, 'iv_catheter'],
    [/기도기|OPA/, 'mask'],
    [/수액세트|수혈세트|롤러클램프|점적통|연장관|수액걸대|조절기|튜브|유지기/, 'tubing'],
    [/수액|수액백|혈액제제|농축적혈구|생리식염수|0\.9%\s*NS|5%\s*DW|하트만|포도당|영양액/, 'ivbag'],
    [/주사기|주사침|주사바늘|바늘|앰플|증류수/, 'syringe'],
    [/소독솜|알코올\s*솜|클로르헥시딘/, 'swab'],
    [/지혈대|토니켓/, 'tourniquet'],
    [/카테터|도뇨관|비위관|직장튜브|흡인\s*카테터|L-tube/, 'catheter'],
    [/투명.*드레싱|투명\s*필름|폴리우레탄|드레싱|반창고|테이프|고정끈|전극/, 'dressing'],
    [/마스크/, 'mask'],
    [/장갑|보호장구|고글|가운|치료복|에이프런|모자|캡\b/, 'gloves'],
    [/손소독제|알코올\s*젤/, 'gelbottle'],
    [/소독제|약병|약통|바이알|약물|유리병/, 'bottle'],
    [/간호기록지|기록지|차트|기록|입원팔찌|팔찌|안내지/, 'chart'],
    [/투약카드|처방|카드|라벨|시험지|pH|검사지/, 'card'],
    [/거즈|솜/, 'gauze'],
    [/스포이드|점적기|드롭/, 'dropper'],
    [/체온계|검온계/, 'thermometer'],
    [/커프|혈압계|벌브/, 'cuff'],
    [/청진기/, 'stethoscope'],
    [/Pulse|산소포화|맥박산소/i, 'pulseox'],
    [/비강\s*캐뉼라|산소마스크|산소유량계|Wall O2/, 'o2mask'],
    [/가위|핀셋|겸자|제모기|면도칼/, 'scissors'],
    [/물컵|컵|음료수|우유|물티슈/, 'cup'],
    [/휴지|티슈|화장지|종이수건|수건/, 'tissue'],
    [/AED|제세동|Ambu|백마스크|심폐소생/, 'aed'],
    [/쟁반|곡반|소변기|측정컵|용기|주머니|집|수집|배액통|드레싱\s*세트/, 'basin'],
    [/시계|타이머|스마트폰/, 'watch'],
    [/방수포|담요|베개|기저귀/, 'drape'],
    [/인슐린/, 'bottle']
  ];
  function itemKind(name) {
    var s = String(name || '');
    for (var i = 0; i < ITEM_RULES.length; i++) { try { if (ITEM_RULES[i][0].test(s)) return ITEM_RULES[i][1]; } catch (e) {} }
    return 'bottle';
  }
  function itemIcon(name) { return TOOL_DIR + itemKind(name) + '.webp'; }
  function customIcon(item) { return item && item.icon ? TOOL_DIR + item.icon + '.webp' : itemIcon(item && item.name); }

  var PREP_TRAP = {
    '기도기(OPA)': '정맥 수액 주입에는 기도기가 필요 없어요.',
    'AED': '제세동기는 심정지 응급처치에 사용하는 기기예요.',
    '비강 캐뉼라': '산소 공급이 필요할 때 사용하는 기구예요.',
    '제모기(필요 시)': '정맥 천자 부위에는 제모가 필요하지 않아요.',
    'Pulse oximeter': '산소포화도 측정기는 이 처치에 필요 없어요.',
    '제모제': '정맥 천자 부위에는 제모제를 사용하지 않아요.'
  };
  function trapReason(name) { return PREP_TRAP[name] || '이 처치에는 필요하지 않은 물품이에요.'; }

  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function fmtTime(sec) { sec = Math.max(0, Math.round(sec)); return pad2(Math.floor(sec / 60)) + ':' + pad2(sec % 60); }
  function clone(o) { return JSON.parse(JSON.stringify(o == null ? null : o)); }
  function $(id) { return document.getElementById(id); }

  var S = null, M = null, lastRef = null, lastSession = null;

  /* ═══════════════════════════════════════════════════════════════
     상태 생성 · 처방 파싱
     ═══════════════════════════════════════════════════════════════ */
  function parseRx(rxText, med, boot) {
    var txt = String(rxText || '');
    var fields = (med && med.fields) || [];
    var fluidName = (med && med.fluid && med.fluid.name) || '';
    var all = txt + ' ' + fields.join(' ') + ' ' + fluidName;
    var vol = null, hrs = null, fac = null;
    var mv = all.match(/([\d,]+)\s*mL/); if (mv) vol = +mv[1].replace(/,/g, '');
    var mh = all.match(/\((\d+(?:\.\d+)?)\s*시간\)/) || all.match(/(\d+(?:\.\d+)?)\s*시간/); if (mh) hrs = +mh[1];
    var mf = all.match(/(\d+)\s*gtt\s*\/\s*mL/i); if (mf) fac = +mf[1];
    if (!vol) vol = 500; if (!hrs) hrs = 8; if (!fac) fac = 20;
    var raw = vol * fac / (hrs * 60);
    var target = Math.max(1, Math.round(raw));
    var range = [Math.max(1, target - 1), target + 1];
    var fluid = '5% DW';
    var fm = all.match(/(\d+(?:\.\d+)?\s*%\s*(?:DW|D\/W|NS|NaCl|D5W|D10W|D50W|포도당|생리식염수|하트만|Hartmann|0\.9%\s*NS))/i);
    if (fm) fluid = fm[1].replace(/\s+/g, ' ').replace(/0\.9%\s*(?:NaCl|생리식염수)/i, '0.9% NS');
    else if (fluidName) fluid = String(fluidName).replace(/\s*[\d,]+\s*mL\s*$/, '').replace(/\s*수액백\s*$/, '').trim() || '5% DW';
    var timeRange = '';
    var tm = txt.match(/(\d{1,2}:\d{2})\s*[~\-–]\s*(\d{1,2}:\d{2})/);
    if (tm) timeRange = tm[1] + ' ~ ' + tm[2];
    return { vol: vol, hrs: hrs, fac: fac, raw: raw, target: target, range: range, fluid: fluid, timeRange: timeRange, text: txt };
  }
  function parsePatient(boot, rxText) {
    var p = (boot && boot.patient && (boot.patient.name || boot.patient.regNo)) ? boot.patient : null;
    if (p) {
      return {
        name: p.name || '강OO', sex: p.sex === 'M' ? '남' : '여', age: p.age != null ? p.age : 52,
        regNo: p.regNo || p.regno || '24-0618', birth: p.birth || '1974-03-12',
        room: p.room || '내과 3병동 305호', dx: p.dx || '급성 위장염 · 탈수', allergy: p.allergy || '없음'
      };
    }
    var txt = String(rxText || '');
    var m = txt.match(/^([가-힣A-Za-z]{1,2}O+)\s*\(\s*([여남])\s*\/\s*(\d+)\s*\)/);
    var name = m ? m[1] : '강OO', sex = m ? m[2] : '여', age = m ? +m[3] : 52;
    var dxm = txt.match(/\)\s*([^.]+?)\./);
    var dx = dxm ? dxm[1].trim() : '급성 위장염 · 탈수';
    return { name: name, sex: sex, age: age, regNo: '24-0618', birth: '1974-03-12', room: '내과 3병동 305호', dx: dx, allergy: '없음' };
  }
  function parseVitals(boot) {
    if (boot && boot.vitals) return clone(boot.vitals);
    try {
      var pd = window.NS_SIM24_DATA && window.NS_SIM24_DATA.patientDefaults && window.NS_SIM24_DATA.patientDefaults[6];
      if (pd && pd.vitals) return clone(pd.vitals);
    } catch (e) {}
    return { sys: 112, dia: 70, hr: 84, rr: 18, bt: 36.9, spo2: 97 };
  }

  function buildState(boot, bridge) {
    var isOsce = !!(bridge && bridge.isOsce && bridge.isOsce());
    var rxText = String((boot && boot.rxText) || '');
    var rx = parseRx(rxText, boot && boot.med, boot);
    var patient = parsePatient(boot, rxText);
    var vitals = parseVitals(boot);
    var items = clone((boot && boot.items) || []);
    var st = {
      id: 6, name: '06 정맥 수액 주입', isOsce: isOsce, startAt: Date.now(),
      phase: 'prep', stepIdx: 0, stepStartScore: 100,
      score: 100, errors: [], deductions: [], pen: {}, delta: 0, deltaAt: 0,
      patient: patient, vitals: vitals, rx: rx, rxText: rxText, items: items,
      prep: { sel: {}, wrong: {} },
      hyg: { done: false, count: 0, counted: false, open: false, method: null, phase: 'idle', step: 0, prog: 0, down: false, lx: 0, ly: 0 },
      verify: { matched: {} },
      tour: { placed: false, cm: 0, vein: null, released: false },
      dis: { cov: 0, phase: 'idle', dryStart: 0, done: false, cells: {}, lastHint: 0 },
      punc: { angle: 45, depth: 0, sub: 'insert', flash: 0, done: false },
      fix: { placed: false, smooth: 0, done: false },
      conn: { connected: false, phase: 'connect', level: 0, filling: false, draining: false, done: false, _switchT: null },
      rate: { gtt: 0, inT: 0, done: false, dropT: 0, drops: [], applyN: 0 },
      record: { open: false, checks: {}, resp: '', note: '', submitted: false },
      armed: null, emrOpen: false, done: false, result: null,
      drag: null, pend: null, stepResult: STEPS.map(function (s) { return { id: s.id, tag: s.tag, done: false, lost: 0 }; }),
      _finished: false
    };
    return st;
  }

  /* ═══════════════════════════════════════════════════════════════
     공통: 오류·토스트·포인트
     ═══════════════════════════════════════════════════════════════ */
  function toast(text, kind) {
    if (!M) return;
    var wrap = $('ivs-toasts');
    if (!wrap) { wrap = document.createElement('div'); wrap.id = 'ivs-toasts'; wrap.className = 'ivs-toasts'; M.root.appendChild(wrap); }
    var el = document.createElement('div');
    el.className = 'ivs-toast ' + (kind || 'info');
    el.textContent = text;
    wrap.appendChild(el);
    while (wrap.children.length > 2) wrap.removeChild(wrap.firstChild);
    setTimeout(function () { el.classList.add('out'); setTimeout(function () { try { el.remove(); } catch (e) {} }, 300); }, 2700);
  }
  function once(key) { if (S.pen[key]) return false; S.pen[key] = 1; return true; }
  function addErr(kind, text, pts) {
    if (!S) return;
    pts = pts || 0;
    var stepTag = S.phase === 'run' ? STEPS[S.stepIdx].tag : '물품 준비';
    if (pts) {
      S.score = Math.max(0, S.score - pts);
      S.delta = -pts; S.deltaAt = Date.now();
      S.deductions.push({ kind: kind, text: text, pts: pts, step: stepTag });
    }
    S.errors.push({ kind: kind, text: text, pts: pts, stage: stepTag });
    toast(text + (pts ? ' (−' + pts + '점)' : ''), pts ? 'warn' : 'info');
    paintHud();
  }

  /* ═══════════════════════════════════════════════════════════════
     마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function handles() {
    try {
      if (!window.NS_APP_SIM || !window.NS_APP_SIM.skillId) return false;
      return window.NS_APP_SIM.skillId() === 6;
    } catch (e) { return false; }
  }

  function rootHTML() {
    return '' +
      '<div class="ivs-root" id="ivs-root" data-phase="prep" data-step="" data-hygdone="0">' +
        '<div class="ivs-head">' +
          '<header class="ivs-hud" id="ivs-hud"></header>' +
          '<div class="ivs-prog" id="ivs-prog"></div>' +
        '</div>' +
        '<div class="ivs-body">' +
          '<div class="ivs-stage" id="ivs-stage">' +
            '<div class="ivs-frame" id="ivs-frame">' +
              '<img class="ivs-bg" id="ivs-bg" alt="">' +
              '<div class="ivs-vig" aria-hidden="true"></div>' +
              '<div class="ivs-ov" id="ivs-ov"></div>' +
            '</div>' +
            '<div class="ivs-ctawrap" id="ivs-cta"></div>' +
            '<button type="button" class="ivs-emrchip" data-act="ivs-emr">📋 EMR</button>' +
          '</div>' +
          '<aside class="ivs-tray" id="ivs-tray" aria-label="물품 트레이"><div class="ivs-tray-ind" aria-hidden="true"></div></aside>' +
        '</div>' +
        '<div id="ivs-fx"></div>' +
        '<div class="ivs-toasts" id="ivs-toasts"></div>' +
      '</div>';
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount();
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, t: 0, last: 0, lastClock: 0, scene: '' };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#ivs-root');
    M.refs = {
      root: M.root, hud: host.querySelector('#ivs-hud'), prog: host.querySelector('#ivs-prog'),
      stage: host.querySelector('#ivs-stage'), frame: host.querySelector('#ivs-frame'), bg: host.querySelector('#ivs-bg'),
      ov: host.querySelector('#ivs-ov'), cta: host.querySelector('#ivs-cta'), tray: host.querySelector('#ivs-tray'),
      fx: host.querySelector('#ivs-fx'), toasts: host.querySelector('#ivs-toasts')
    };
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '6|' + (isOsceNow ? 'osce|' + (bridge.osceCase && bridge.osceCase() ? bridge.osceCase().id : '') : 'practice');
    if (window.__IV_SESSION && window.__IV_SESSION.key === sessionKey && window.__IV_SESSION.S && !window.__IV_SESSION.S.done) {
      S = window.__IV_SESSION.S;
    } else {
      var boot = bridge.boot(6);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      window.__IV_SESSION = { key: sessionKey, S: S };
    }
    lastRef = bridge;
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-ivsim', '1');

    bindEvents();
    layoutFrame();
    paintAll();
    M.last = performance.now();
    M.raf = requestAnimationFrame(loop);
  }

  function unmount() {
    if (!M) return;
    M.dead = true;
    if (M.raf) cancelAnimationFrame(M.raf);
    unbindEvents();
    if (S && S.conn._switchT) { clearTimeout(S.conn._switchT); S.conn._switchT = null; }
    if (M.host) M.host.innerHTML = '';
    document.documentElement.removeAttribute('data-sim2d');
    document.documentElement.removeAttribute('data-ivsim');
    M = null;
  }

  function layoutFrame() {
    if (!M) return;
    var st = M.refs.stage.getBoundingClientRect();
    var aw = Math.max(10, st.width), ah = Math.max(10, st.height);
    var ar = 990 / 605, w, h;
    if (aw / ah > ar) { h = ah; w = h * ar; } else { w = aw; h = w / ar; }
    w = Math.floor(w); h = Math.floor(h);
    var fr = M.refs.frame;
    fr.style.width = w + 'px'; fr.style.height = h + 'px';
    fr.style.left = Math.floor((aw - w) / 2) + 'px';
    fr.style.top = Math.floor((ah - h) / 2) + 'px';
    M.root.style.setProperty('--ivs-fw', w + 'px');
    syncLive();
    updateTrayScroll();
  }
  function frameBox() {
    if (!M || !M.refs.frame) return null;
    var r = M.refs.frame.getBoundingClientRect();
    return { left: r.left, top: r.top, w: r.width, h: r.height };
  }
  function uvFromClient(cx, cy) {
    var f = frameBox(); if (!f || !f.w || !f.h) return null;
    return { u: (cx - f.left) / f.w, v: (cy - f.top) / f.h, x: cx - f.left, y: cy - f.top };
  }
  function inFrame(uv) { return !!uv && uv.u >= -0.02 && uv.u <= 1.02 && uv.v >= -0.02 && uv.v <= 1.02; }
  function distUV(u, v, cu, cv) {
    var f = frameBox(); if (!f) return 1e9;
    return Math.hypot((u - cu) * f.w, (v - cv) * f.h);
  }

  /* ═══════════════════════════════════════════════════════════════
     이벤트 바인딩
     ═══════════════════════════════════════════════════════════════ */
  function bindEvents() {
    M._onResize = function () { layoutFrame(); };
    window.addEventListener('resize', M._onResize);
    window.addEventListener('orientationchange', M._onResize);
    M._onDown = onPointerDownRoot;
    M._onMove = onPointerMoveWin;
    M._onUp = onPointerUpWin;
    M.root.addEventListener('pointerdown', M._onDown);
    window.addEventListener('pointermove', M._onMove);
    window.addEventListener('pointerup', M._onUp);
    window.addEventListener('pointercancel', M._onUp);
    M._onClick = onClickRoot;
    M.root.addEventListener('click', M._onClick);
    M._onScroll = function () { updateTrayScroll(); };
    M.refs.tray.addEventListener('scroll', M._onScroll, true);
  }
  function unbindEvents() {
    if (!M) return;
    try {
      window.removeEventListener('resize', M._onResize);
      window.removeEventListener('orientationchange', M._onResize);
      M.root.removeEventListener('pointerdown', M._onDown);
      window.removeEventListener('pointermove', M._onMove);
      window.removeEventListener('pointerup', M._onUp);
      window.removeEventListener('pointercancel', M._onUp);
      M.root.removeEventListener('click', M._onClick);
      M.refs.tray.removeEventListener('scroll', M._onScroll, true);
    } catch (e) {}
    removeGhost();
  }

  function stageDown(e, uv) {
    if (!S || S.phase !== 'run') return;
    var id = STEPS[S.stepIdx].id;
    if (id === 'verify') return;
    if (id === 'tourniquet') {
      if (!S.tour.placed) {
        if (S.armed && /지혈대/.test(S.armed)) tryPlaceTourniquet(uv);
        else toast('오른쪽에서 지혈대를 선택하거나 팔로 끌어다 놓으세요', 'info');
      } else if (!S.tour.vein) tryPickVein(uv);
      return;
    }
    if (id === 'disinfect') { disDown(e, uv); return; }
    if (id === 'puncture') { puncDown(e, uv); return; }
    if (id === 'fix') { fixDown(e, uv); return; }
    if (id === 'connect') { connDown(e, uv); return; }
    if (id === 'rate') { rateDown(e, uv); return; }
  }

  function onPointerDownRoot(e) {
    if (!S || !M) return;
    if (e.button != null && e.button !== 0) return;
    var t = e.target;
    if (!t || !t.closest) return;
    /* 손위생 모달 — 문지름 시작 */
    if (S.hyg.open && S.hyg.phase === 'rub') {
      var hf = t.closest('#ivs-hygframe');
      if (hf) {
        var r = hf.getBoundingClientRect();
        S.hyg.down = true; S.hyg.lx = e.clientX; S.hyg.ly = e.clientY; S.hyg.fx = r.left; S.hyg.fy = r.top; S.hyg.fw = r.width; S.hyg.fh = r.height;
        try { e.preventDefault(); } catch (er) {}
        return;
      }
    }
    if (S.hyg.open || S.record.open || S.done) return;
    if (S.phase !== 'run') return;
    /* 트레이 드래그 후보 */
    var trayItem = t.closest('.ivs-tray-item[data-drag="1"]');
    if (trayItem) {
      var idx = +trayItem.getAttribute('data-i');
      var items = stepTrayItems(STEPS[S.stepIdx].id);
      var it = items[idx];
      if (it) { S.pend = { idx: idx, x0: e.clientX, y0: e.clientY, name: it.name, icon: customIcon(it) }; }
      return;
    }
    /* 무대 조작 */
    if (t.closest('button') || t.closest('[data-stop]')) return;
    var fr = t.closest('#ivs-frame');
    if (!fr) return;
    var uv = uvFromClient(e.clientX, e.clientY);
    if (!inFrame(uv)) return;
    stageDown(e, uv);
  }

  function onPointerMoveWin(e) {
    if (!S || !M) return;
    /* 손위생 문지름 */
    if (S.hyg.open && S.hyg.phase === 'rub' && S.hyg.down) { hygMove(e); return; }
    /* 트레이 드래그 시작 판정 */
    if (S.pend && !S.drag) {
      var dx0 = e.clientX - S.pend.x0, dy0 = e.clientY - S.pend.y0;
      if (Math.hypot(dx0, dy0) > 9) {
        if (Math.abs(dy0) > Math.abs(dx0) * 1.25) { S.pend = null; return; } /* 세로 이동은 스크롤 */
        S.drag = { mode: 'tray', name: S.pend.name, icon: S.pend.icon, x: e.clientX, y: e.clientY };
        S.pend = null;
        makeGhost(S.drag.icon, e.clientX, e.clientY);
      }
    }
    var d = S.drag; if (!d) return;
    if (d.mode === 'tray') { moveGhost(e.clientX, e.clientY); return; }
    if (d.mode === 'dis') { disMove(e); return; }
    if (d.mode === 'punc') { puncMove(e); return; }
    if (d.mode === 'fix') { fixMove(e); return; }
    if (d.mode === 'rate') { rateMove(e); return; }
  }

  function onPointerUpWin(e) {
    if (!S || !M) return;
    if (S.hyg.down) { S.hyg.down = false; }
    if (S.pend) { S.pend = null; }
    var d = S.drag; if (!d) return;
    if (d.mode === 'tray') {
      var uv = uvFromClient(e.clientX, e.clientY);
      removeGhost();
      S.drag = null;
      if (uv && inFrame(uv)) dropOnStage(uv, d.name);
      return;
    }
    S.drag = null;
    if (d.mode === 'dis') disUp(e);
    else if (d.mode === 'punc') puncUp(e);
    else if (d.mode === 'fix') fixUp(e);
    else if (d.mode === 'rate') rateUp(e);
    else if (d.mode === 'fill') connUpFill();
  }

  function makeGhost(icon, x, y) {
    removeGhost();
    var g = document.createElement('div'); g.className = 'ivs-ghost'; g.id = 'ivs-ghost';
    g.innerHTML = '<img src="' + icon + '" alt="">';
    document.body.appendChild(g);
    moveGhost(x, y);
  }
  function moveGhost(x, y) { var g = $('ivs-ghost'); if (!g) return; g.style.left = x + 'px'; g.style.top = y + 'px'; }
  function removeGhost() { var g = $('ivs-ghost'); if (g) g.remove(); }

  function onClickRoot(e) {
    if (!S || !M) return;
    var el = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var act = el.getAttribute('data-act');
    /* 터치 스크롤 직후의 클릭은 무시 */
    if (M._swallowClick) { M._swallowClick = false; return; }
    dispatchAct(act, el);
  }

  function dispatchAct(act, el) {
    switch (act) {
      case 'ivs-back': if (M.bridge && M.bridge.exit) M.bridge.exit(); break;
      case 'ivs-hyg': openHygiene(el.getAttribute('data-m')); break;
      case 'ivs-hyg-close': closeHygiene(); break;
      case 'ivs-hyg-pump': S.hyg.phase = 'rub'; S.hyg.step = 0; S.hyg.prog = 0; paintHud(); paintFx(); break;
      case 'ivs-hyg-wet': S.hyg.phase = 'rub'; S.hyg.step = 0; S.hyg.prog = 0; paintHud(); paintFx(); break;
      case 'ivs-hyg-rinse': if (S.hyg.phase === 'rinse') { S.hyg.phase = 'rinsehold'; S.hyg.rinseT = performance.now(); paintHud(); paintFx(); } break;
      case 'ivs-emr': toggleEmr(); break;
      case 'ivs-emr-close': S.emrOpen = false; paintFx(); break;
      case 'ivs-wband': toggleWband(el.getAttribute('data-k')); break;
      case 'ivs-verify-done': verifyDone(); break;
      case 'ivs-prep-item': pickPrep(+el.getAttribute('data-i')); break;
      case 'ivs-prep-remove': removePrep(el.getAttribute('data-name')); break;
      case 'ivs-prep-done': prepDone(); break;
      case 'ivs-tray-item': trayTap(+el.getAttribute('data-i'), el); break;
      case 'ivs-tour-release': tourRelease(); break;
      case 'ivs-cath-advance': cathAdvance(); break;
      case 'ivs-rate-apply': rateApply(); break;
      case 'ivs-rec-check': toggleRecCheck(+el.getAttribute('data-i')); break;
      case 'ivs-rec-resp': setRecResp(el.getAttribute('data-v')); break;
      case 'ivs-rec-submit': recordSubmit(); break;
      case 'ivs-retry': retryRun(); break;
      case 'ivs-exit': if (M.bridge && M.bridge.exit) M.bridge.exit(); break;
      case 'ivs-arm-take': break;
    }
  }

  /* ═══════════════════════════════════════════════════════════════
     HUD · 진행 바 · 트레이
     ═══════════════════════════════════════════════════════════════ */
  function stepLabel() {
    if (!S) return '';
    if (S.phase === 'prep') return '물품 준비';
    if (S.phase === 'done') return '실습 완료';
    var st = STEPS[S.stepIdx]; return 'STEP ' + (S.stepIdx + 1) + '/' + STEPS.length + ' · ' + (st ? st.tag : '');
  }
  function curInstruction() {
    if (!S) return '';
    if (S.hyg.open) {
      if (S.hyg.phase === 'pump') return '손소독제 펌프를 눌러 손에 덜어 주세요';
      if (S.hyg.phase === 'wet') return '물에 손을 적셔 주세요';
      if (S.hyg.phase === 'rinse' || S.hyg.phase === 'rinsehold') return '흐르는 물에 손을 헹궈 주세요';
      return '손위생 ' + (S.hyg.step + 1) + '/6 · ' + HYG_STEPS[S.hyg.step];
    }
    if (S.phase === 'prep') return '물품 보관함에서 필요한 물품을 눌러 카트에 담으세요 (함정 물품 −2점)';
    if (S.phase === 'done') return '실습 완료 — 성적표를 확인하세요';
    var id = STEPS[S.stepIdx].id;
    if (id === 'verify') {
      if (!S.hyg.done) return '손소독제(또는 물과 비누)로 먼저 손위생을 수행하세요';
      if (!verifyAll()) return '입원팔찌의 성명·등록번호·생년월일을 눌러 EMR과 대조하세요';
      return '대상자 확인이 끝났어요 — 아래 “대상자 확인 완료”를 누르세요';
    }
    if (id === 'tourniquet') return S.tour.placed ? '천자할 정맥(곧고 탄력 있는 정맥)을 직접 누르세요' : '지혈대를 손목에서 12~15 cm 위에 감으세요 (끌어다 놓아도 돼요)';
    if (id === 'disinfect') {
      if (S.dis.phase === 'dry') return '소독제가 마를 때까지 잠시 기다리세요';
      return '소독솜으로 중심에서 바깥쪽으로 원을 그리며 지름 5~8 cm를 소독하세요';
    }
    if (id === 'puncture') {
      if (S.punc.sub === 'insert') return '위아래로 끌어 15~30°로 맞추고, 오른쪽으로 밀어 바늘을 넣으세요';
      if (S.punc.sub === 'flat') return '역혈 확인! 각도를 15° 이하로 낮추고 2~3 mm 더 전진하세요';
      if (S.punc.sub === 'advance') return '지혈대를 풀고, 카테터를 전진시켜 바늘을 제거하세요';
      return '정맥 확보 완료';
    }
    if (id === 'fix') return S.fix.placed ? '드레싱 위를 좌우로 쓸어 밀착시키세요' : '투명 필름 드레싱을 천자 부위로 끌어다 놓으세요';
    if (id === 'connect') {
      if (S.conn.phase === 'connect') return '수액세트를 카테터 허브에 끌어다 연결하세요';
      return '점적통을 누르고 있어 1/2 선(45~58%)에서 손을 떼세요';
    }
    if (id === 'rate') return '처방 점적속도(' + S.rx.target + ' gtt/min)에 맞게 롤러클램프를 위아래로 조절하세요';
    if (id === 'record') return '간호기록지를 작성해 서명하세요';
    return '';
  }

  function paintHud() {
    if (!M || !S) return;
    var done = S.hyg.done;
    var instr = curInstruction();
    var showDelta = S.delta && (Date.now() - S.deltaAt < 2500) ? S.delta : 0;
    var scCls = 'ivs-score' + (S.score < 80 ? ' low' : S.score < 95 ? ' mid' : '');
    var needCls = (S.phase === 'run' && S.stepIdx === 0 && !S.hyg.done && !S.hyg.open) ? ' need' : '';
    M.refs.hud.innerHTML =
      '<button type="button" class="ivs-back" data-act="ivs-back" aria-label="나가기">←</button>' +
      '<div class="ivs-title"><b>정맥 수액 주입</b><small id="ivs-steplabel">' + esc(stepLabel()) + '</small></div>' +
      '<div class="ivs-instr" title="' + esc(instr) + '"><span class="ic">💡</span><span class="tx" id="ivs-instrtx">' + esc(instr) + '</span></div>' +
      '<div class="ivs-hudright">' +
        '<button type="button" class="ivs-hyg soap' + (done ? ' done' : '') + needCls + '" data-act="ivs-hyg" data-m="soap" aria-label="물과 비누로 손씻기"><img src="' + TOOL_DIR + 'dispenser.webp" alt=""><span><b>물과 비누</b><small>' + (done ? '손위생 완료' : '손위생') + '</small></span></button>' +
        '<button type="button" class="ivs-hyg gel' + (done ? ' done' : '') + needCls + '" data-act="ivs-hyg" data-m="gel" aria-label="손소독제로 손위생"><img src="' + TOOL_DIR + 'gelbottle.webp" alt=""><span><b>손소독제</b><small>' + (done ? '손위생 완료' : '손위생') + '</small></span></button>' +
        '<div class="ivs-clock' + (M.oscClock && M.osceRemain && M.osceRemain() < 60 ? ' warn' : '') + '" id="ivs-clock">⏱ 00:00</div>' +
        '<div class="' + scCls + '" id="ivs-score"><b>' + S.score + '</b><span>점</span>' + (showDelta ? '<em class="show">' + showDelta + '</em>' : '<em></em>') + '</div>' +
      '</div>';
    M.root.setAttribute('data-hygdone', done ? '1' : '0');
    updateClock();
  }
  function updateClock() {
    if (!M || !S) return;
    var el = $('ivs-clock'); if (!el) return;
    if (M.oscClock && M.osceRemain) {
      var r = M.osceRemain(); el.textContent = (r < 0 ? '+' : '') + '⏱ ' + fmtTime(Math.abs(r));
      return;
    }
    var sec = S.phase === 'done' && S.result ? S.result.elapsed : Math.max(0, (Date.now() - S.startAt) / 1000);
    el.textContent = '⏱ ' + fmtTime(sec);
  }
  function paintProg() {
    if (!M || !S) return;
    var h = '';
    for (var i = 0; i < STEPS.length; i++) {
      var c = '';
      if (S.phase === 'done') c = 'done';
      else if (S.phase === 'run') c = i < S.stepIdx ? 'done' : (i === S.stepIdx ? 'now' : '');
      h += '<i class="' + c + '"></i>';
    }
    M.refs.prog.innerHTML = h;
  }

  function stepTrayItems(id) {
    var fluidBag = S ? (S.rx.fluid + ' ' + S.rx.vol + 'mL 수액백') : '5% DW 500mL 수액백';
    switch (id) {
      case 'verify': return [
        { name: '입원팔찌', icon: 'chart', act: 'hint-wrist' },
        { name: 'EMR', icon: 'card', act: 'ivs-emr' }
      ];
      case 'tourniquet': return [
        { name: '지혈대', ok: true, drag: true },
        { name: '혈관 카테터(22G)', ok: true, drag: true },
        { name: '18G 굵은 바늘', trap: true, pts: 2, msg: '말초 정맥 수액에는 22G 혈관 카테터를 사용해요. 18G는 너무 굵어 정맥 손상 위험이 커요.' }
      ];
      case 'disinfect': return [
        { name: '소독솜(클로르헥시딘)', ok: true, drag: true },
        { name: fluidBag, ok: true },
        { name: '일반 물티슈', trap: true, pts: 2, msg: '피부 소독에는 클로르헥시딘 소독솜을 사용하고 완전히 건조한 뒤 천자해요.' }
      ];
      case 'puncture': return [
        { name: '혈관 카테터(22G)', ok: true },
        { name: '투명 필름 드레싱', ok: true }
      ];
      case 'fix': return [
        { name: '투명 필름 드레싱', ok: true, drag: true },
        { name: '면 거즈 · 일반 테이프', trap: true, pts: 2, msg: '천자 부위를 직접 관찰할 수 있는 투명 필름 드레싱으로 고정해요.' }
      ];
      case 'connect': return [
        { name: '수액세트', ok: true, drag: true },
        { name: fluidBag, ok: true },
        { name: '환자용 음료수', trap: true, pts: 2, msg: '수액 주입에는 수액세트와 롤러클램프만 사용해요.' }
      ];
      case 'rate': return [
        { name: '롤러클램프', ok: true, drag: true },
        { name: '수액백 라벨', ok: true },
        { name: '환자용 음료수', trap: true, pts: 2, msg: '수액 주입에는 수액세트와 롤러클램프만 사용해요.' }
      ];
      case 'record': return [
        { name: '간호기록지', icon: 'chart', ok: true },
        { name: '펜', icon: 'pen', ok: true }
      ];
    }
    return [];
  }

  function traySvg() { return '<svg viewBox="0 0 48 26" aria-hidden="true"><path d="M4 5 Q9 2 16 5 Q24 8 33 5 Q40 3 44 6 Q47 11 44 16 Q41 22 32 21 Q24 19 17 21 Q8 23 4 17 Q1 12 4 5 Z" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>'; }

  function trayHTML() {
    if (!S) return '';
    if (S.phase === 'done') return '';
    if (S.phase === 'prep') {
      var h = '<div class="ivs-tray-hd"><b>' + traySvg() + '물품 보관함</b><small>눌러서 카트에 담고, 다시 누르면 뺍니다 · 함정 물품 −2점</small></div><div class="ivs-tray-list" id="ivs-traylist">';
      S.items.forEach(function (it, i) {
        var sel = !!S.prep.sel[i], bad = !!S.prep.wrong[i];
        h += '<button type="button" class="ivs-tray-item' + (sel ? ' sel' : '') + (bad ? ' bad' : '') + '" data-act="ivs-prep-item" data-i="' + i + '" aria-pressed="' + sel + '"><img src="' + itemIcon(it.name) + '" alt=""><b>' + esc(it.name) + '</b><small>' + (bad ? '부적절' : '') + '</small></button>';
      });
      h += '</div>';
      return h;
    }
    var id = STEPS[S.stepIdx].id;
    var list = stepTrayItems(id);
    var hh = '<div class="ivs-tray-hd"><b>' + traySvg() + '필요한 물품</b><small>눌러서 선택하거나 무대로 끌어다 놓으세요</small></div><div class="ivs-tray-list single" id="ivs-traylist">';
    list.forEach(function (it, i) {
      var armed = S.armed === it.name;
      var cls = 'ivs-tray-item' + (armed ? ' armed' : '');
      var dragAttr = (it.drag && !it.trap && !armed) ? ' data-drag="1"' : '';
      hh += '<button type="button" class="' + cls + '" data-act="ivs-tray-item" data-i="' + i + '"' + dragAttr + ' aria-pressed="' + armed + '"><img src="' + customIcon(it) + '" alt=""><b>' + esc(it.name) + '</b><small>' + (armed ? '사용할 준비됨' : (it.trap ? '주의 깊게 확인' : '')) + '</small></button>';
    });
    hh += '</div>';
    return hh;
  }

  function trayScrollKey() {
    if (!S) return '';
    if (S.phase === 'prep') return 'prep';
    if (S.phase === 'run') return 'run:' + S.stepIdx + ':' + (S.conn.connected ? 'fill' : '');
    return '';
  }
  function paintTray() {
    if (!M || !M.refs.tray) return;
    var show = S && S.phase !== 'done' && !S.hyg.open;
    var el = M.refs.tray;
    var key = trayScrollKey();
    var prev = el.querySelector('.ivs-tray-list');
    var keepTop = (prev && el.getAttribute('data-tray-key') === key) ? prev.scrollTop : 0;
    el.className = 'ivs-tray' + (show ? '' : ' hidden');
    el.innerHTML = trayHTML() + '<div class="ivs-tray-ind" aria-hidden="true"></div>';
    if (show) {
      el.setAttribute('data-tray-key', key);
      var list = el.querySelector('.ivs-tray-list');
      if (list && keepTop > 0) list.scrollTop = keepTop;
      updateTrayScroll();
      try { requestAnimationFrame(updateTrayScroll); } catch (e) {}
      try { el.querySelectorAll('img').forEach(function (im) { if (!im.complete) im.addEventListener('load', updateTrayScroll); }); } catch (e2) {}
      setTimeout(updateTrayScroll, 80); setTimeout(updateTrayScroll, 360);
    } else el.removeAttribute('data-tray-key');
  }
  function updateTrayScroll() {
    if (!M || !M.refs.tray) return;
    var el = M.refs.tray, list = el.querySelector('.ivs-tray-list'), ind = el.querySelector('.ivs-tray-ind');
    if (!list || !ind) return;
    var ch = list.clientHeight, sh = list.scrollHeight;
    if (sh <= ch + 2 || ch <= 0) { ind.style.display = 'none'; return; }
    var tr = el.getBoundingClientRect(), lr = list.getBoundingClientRect();
    var pad = 3, trackH = Math.max(1, lr.height - pad * 2);
    var thumbH = Math.max(20, Math.round(trackH * ch / sh));
    var maxTop = Math.max(1, sh - ch), ratio = clamp(list.scrollTop / maxTop, 0, 1);
    ind.style.display = 'block';
    ind.style.left = (lr.right - tr.left - 6).toFixed(1) + 'px';
    ind.style.top = (lr.top - tr.top + pad + Math.round((trackH - thumbH) * ratio)).toFixed(1) + 'px';
    ind.style.height = thumbH.toFixed(1) + 'px';
  }

  /* ═══════════════════════════════════════════════════════════════
     준비(prep)
     ═══════════════════════════════════════════════════════════════ */
  function prepReady() {
    if (!S) return false;
    for (var i = 0; i < S.items.length; i++) if (S.items[i].ok && !S.prep.sel[i]) return false;
    return true;
  }
  function prepSelectedCount() { return Object.keys(S.prep.sel).length; }
  function pickPrep(i) {
    if (!S || S.phase !== 'prep') return;
    var it = S.items[i]; if (!it) return;
    if (S.prep.sel[i]) { delete S.prep.sel[i]; paintScene(); paintTray(); paintCta(); paintHud(); return; }
    if (it.ok) { S.prep.sel[i] = true; paintScene(); paintTray(); paintCta(); return; }
    if (S.prep.wrong[i]) return;
    S.prep.wrong[i] = true;
    addErr('wrong-item', '불필요한 물품: ' + it.name + ' — ' + trapReason(it.name), 2);
    paintScene(); paintTray();
  }
  function removePrep(name) {
    if (!S || S.phase !== 'prep') return;
    for (var i = 0; i < S.items.length; i++) if (S.items[i].name === name && S.prep.sel[i]) { delete S.prep.sel[i]; break; }
    paintScene(); paintTray(); paintCta();
  }
  function prepDone() {
    if (!S || S.phase !== 'prep') return;
    if (!prepReady()) { toast('필요한 물품을 모두 카트에 담아 주세요', 'info'); return; }
    S.phase = 'run'; S.startAt = Date.now();
    enterStep(0);
  }

  /* ═══════════════════════════════════════════════════════════════
     단계 전환 · 완료 · 종료
     ═══════════════════════════════════════════════════════════════ */
  function enterStep(idx) {
    S.stepIdx = idx; S.armed = null; S.stepStartScore = S.score;
    var id = STEPS[idx].id;
    if (id === 'disinfect') { S.dis.cov = 0; S.dis.phase = 'idle'; S.dis.done = false; S.dis.cells = {}; }
    if (id === 'puncture') { S.punc = { angle: 45, depth: 0, sub: 'insert', flash: 0, done: false }; }
    if (id === 'fix') { S.fix.placed = false; S.fix.smooth = 0; S.fix.done = false; }
    if (id === 'connect') { S.conn.phase = S.conn.connected ? 'fill' : 'connect'; S.conn.filling = false; S.conn.draining = false; if (!S.conn.connected) S.conn.level = 0; }
    if (id === 'rate') { S.rate.gtt = 0; S.rate.inT = 0; S.rate.done = false; S.rate.dropT = 0; S.rate.drops = []; S.rate.applyN = 0; }
    if (id === 'record') { openRecord(); }
    paintAll();
  }
  function completeStep(note) {
    if (!S) return;
    var i = S.stepIdx, step = STEPS[i];
    if (S.stepResult[i].done) return;
    S.stepResult[i].done = true;
    S.stepResult[i].lost = Math.max(0, (S.stepStartScore || 100) - S.score);
    toast('✓ ' + step.tag + (note ? ' — ' + note : ''), 'ok');
    if (i >= STEPS.length - 1) { finishRun(); return; }
    enterStep(i + 1);
  }
  function finishRun() {
    if (!S || S._finished) return;
    S._finished = true;
    var elapsed = Math.max(1, Math.round((Date.now() - S.startAt) / 1000));
    var pct = clamp(S.score, 0, 100); var pass = pct >= 80;
    if (S.isOsce && M && M.bridge && M.bridge.finishOsce) {
      var payload = {
        id: 6, steps: [], picks: {}, errors: S.errors.map(function (e) { return { kind: e.kind, text: e.text, dedItem: e.text, stage: e.stage }; }),
        orderErrors: [], hygCount: S.hyg.count, score: pct, startAt: S.startAt, checklist: [], log: []
      };
      try { M.bridge.finishOsce(payload); } catch (e) {}
      S.done = true; S.phase = 'done'; S.result = { pct: pct, pass: pass, elapsed: elapsed, best: pct, errors: S.errors.slice() };
      return;
    }
    var best = pct;
    if (M && M.bridge && M.bridge.finishPractice) {
      try { var saved = M.bridge.finishPractice(6, { pct: pct, pass: pass, elapsed: elapsed }); if (saved && saved.best != null) best = saved.best; } catch (e) {}
    }
    S.done = true; S.phase = 'done';
    S.result = { pct: pct, pass: pass, elapsed: elapsed, best: best, errors: S.errors.slice(), deductions: S.deductions.slice() };
    paintAll();
  }
  function retryRun() {
    if (!M || !M.bridge) return;
    var boot = M.bridge.boot(6, true); if (!boot) return;
    S = buildState(boot, M.bridge);
    var keepKey = window.__IV_SESSION && window.__IV_SESSION.key ? window.__IV_SESSION.key : ('6|' + (M.bridge.isOsce && M.bridge.isOsce() ? 'osce' : 'practice'));
    window.__IV_SESSION = { key: keepKey, S: S };
    paintAll(); layoutFrame();
  }

  /* ═══════════════════════════════════════════════════════════════
     step 0 — 손위생 · 환자 확인
     ═══════════════════════════════════════════════════════════════ */
  function verifyAll() {
    if (!S) return false;
    return !!(S.verify.matched.name && S.verify.matched.reg && S.verify.matched.birth);
  }
  function toggleWband(k) {
    if (!S || STEPS[S.stepIdx].id !== 'verify') return;
    S.verify.matched[k] = !S.verify.matched[k];
    if (verifyAll()) toast('입원팔찌 3항목 일치 — EMR과 대조 완료', 'ok');
    paintScene(); paintCta(); paintHud();
  }
  function verifyDone() {
    if (!S || STEPS[S.stepIdx].id !== 'verify') return;
    if (!verifyAll()) { toast('입원팔찌 3항목을 모두 눌러 대조해 주세요', 'info'); return; }
    if (!S.hyg.done) {
      if (once('hyg-miss')) addErr('hygiene', '환자 접촉 전 손위생을 먼저 수행하세요', 2);
      else toast('먼저 손위생을 수행하세요', 'info');
      return;
    }
    completeStep('대상자 확인 완료');
  }

  /* ─── 손위생 모달 ─── */
  function openHygiene(method) {
    if (!S || S.hyg.open) return;
    S.hyg.open = true; S.hyg.method = (method === 'soap') ? 'soap' : 'gel';
    S.hyg.phase = (S.hyg.method === 'soap') ? 'wet' : 'pump';
    S.hyg.step = 0; S.hyg.prog = 0; S.hyg.down = false;
    paintHud(); paintFx();
  }
  function closeHygiene() {
    if (!S) return;
    S.hyg.open = false; S.hyg.down = false; S.hyg.phase = 'idle';
    paintAll();
  }
  function completeHygiene() {
    if (!S) return;
    S.hyg.open = false; S.hyg.down = false; S.hyg.done = true; S.hyg.phase = 'done';
    if (!S.hyg.counted) { S.hyg.counted = true; S.hyg.count++; }
    toast('손위생 완료 ✓', 'ok');
    paintAll();
  }
  function hygRegionAt(step) { return HYG_REGIONS[step] || HYG_REGIONS[0]; }
  function hygMove(e) {
    if (!S.hyg.down || !S.hyg.fw) return;
    var u = (e.clientX - S.hyg.fx) / S.hyg.fw, v = (e.clientY - S.hyg.fy) / S.hyg.fh;
    var dist = Math.hypot(e.clientX - S.hyg.lx, e.clientY - S.hyg.ly);
    S.hyg.lx = e.clientX; S.hyg.ly = e.clientY;
    if (dist <= 0) return;
    var regs = hygRegionAt(S.hyg.step), inside = false;
    for (var i = 0; i < regs.length; i++) {
      var r = regs[i];
      var du = (u - r[0]) / (r[2] * 1.45), dv = (v - r[1]) / (r[3] * 1.45);
      if (du * du + dv * dv <= 1) { inside = true; break; }
    }
    if (!inside) return;
    S.hyg.prog += dist / (0.62 * S.hyg.fw);
    if (S.hyg.prog >= 1) {
      S.hyg.prog = 0; S.hyg.step++;
      if (S.hyg.step >= 6) {
        if (S.hyg.method === 'soap') { S.hyg.phase = 'rinse'; S.hyg.step = 5; paintHud(); paintFx(); return; }
        completeHygiene(); return;
      }
      paintHud(); paintFx(); return;
    }
    var bar = $('ivs-hyg-prog'); if (bar) bar.style.width = Math.round(S.hyg.prog * 100) + '%';
  }
  function hygHTML() {
    var hy = S.hyg, soap = hy.method === 'soap';
    var title = soap ? '손위생 · 물과 비누' : '손위생 · 손소독제';
    var stpTxt = '', body = '';
    if (hy.phase === 'pump') stpTxt = '1 · 펌프';
    else if (hy.phase === 'wet') stpTxt = '1 · 적시기';
    else if (hy.phase === 'rub') stpTxt = (hy.step + 1) + ' / 6 문지르기';
    else if (hy.phase === 'rinse' || hy.phase === 'rinsehold') stpTxt = '헹구기';
    /* 손 그림 위 문지름 위치 링 */
    var rings = '';
    if (hy.phase === 'rub') {
      var regs = hygRegionAt(hy.step);
      for (var i = 0; i < regs.length; i++) {
        var r = regs[i];
        rings += '<div class="ivs-hyg-ring" style="left:' + (r[0] * 100) + '%;top:' + (r[1] * 100) + '%;width:' + (r[2] * 200) + '%;height:' + (r[3] * 200) + '%;">' + (i === 0 ? '<span>' + (hy.step + 1) + '단계</span>' : '') + '</div>';
      }
    }
    if (hy.phase === 'pump') {
      body = '<div class="ivs-hyg-step">손소독제 한 번을 손바닥에 덜어 주세요</div>' +
        '<div class="ivs-hyg-sub">손소독제를 덜면 6단계 손 문지름이 시작돼요. (손소독제는 손이 마른 상태에서 사용합니다)</div>' +
        '<div class="ivs-hyg-cta"><button type="button" data-act="ivs-hyg-pump">🧴 손소독제 펌프 누르기</button></div>';
    } else if (hy.phase === 'wet') {
      body = '<div class="ivs-hyg-step">흐르는 물에 손을 충분히 적셔 주세요</div>' +
        '<div class="ivs-hyg-sub">손끝부터 손목까지 물에 적신 뒤 비누를 사용합니다.</div>' +
        '<div class="ivs-hyg-cta"><button type="button" data-act="ivs-hyg-wet">💧 손 적시기</button></div>';
    } else if (hy.phase === 'rub') {
      var list = '';
      for (var k = 0; k < 6; k++) {
        var cls = k < hy.step ? 'done' : (k === hy.step ? 'on' : '');
        list += '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + HYG_STEPS[k] + '</li>';
      }
      body = '<div class="ivs-hyg-step">' + (hy.step + 1) + '. ' + HYG_STEPS[hy.step] + '</div>' +
        '<div class="ivs-hyg-sub">점선 원 안에서 손을 문지르듯 손가락을 원을 그리며 움직이세요.</div>' +
        '<div class="ivs-hyg-bar"><i id="ivs-hyg-prog" style="width:' + Math.round(hy.prog * 100) + '%"></i></div>' +
        '<ul class="ivs-hyg-list">' + list + '</ul>';
    } else if (hy.phase === 'rinse') {
      body = '<div class="ivs-hyg-step">흐르는 물에 비누를 헹궈 내세요</div>' +
        '<div class="ivs-hyg-sub">손끝이 아래로 향하게 해 손목까지 헹구고, 종이수건으로 물기를 닦습니다.</div>' +
        '<div class="ivs-hyg-cta"><button type="button" data-act="ivs-hyg-rinse">🚰 헹구기</button></div>';
    } else if (hy.phase === 'rinsehold') {
      body = '<div class="ivs-hyg-step">헹구는 중…</div><div class="ivs-hyg-sub">손끝을 아래로 향한 채 잠시 기다려 주세요.</div>' +
        '<div class="ivs-hyg-bar"><i id="ivs-hyg-rinsebar" style="width:0%"></i></div>';
    }
    return '<div class="ivs-cover" id="ivs-hyg-cover"><div class="ivs-hygcard" role="dialog" aria-modal="true" aria-label="손위생">' +
      '<div class="ivs-hyg-hd"><b>' + title + '</b><span class="stp">' + stpTxt + '</span><button type="button" class="x" data-act="ivs-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="ivs-hyg-body">' +
        '<div class="ivs-hyg-frame" id="ivs-hygframe"><img src="' + HYG_IMG + '" alt="손위생">' + rings + '</div>' +
        '<div class="ivs-hyg-side">' + body + '</div>' +
      '</div>' +
    '</div></div>';
  }

  /* ═══════════════════════════════════════════════════════════════
     step 1 — 지혈대 · 정맥 선택
     ═══════════════════════════════════════════════════════════════ */
  function tryPlaceTourniquet(uv) {
    if (!S || STEPS[S.stepIdx].id !== 'tourniquet' || S.tour.placed) return;
    var top = armLine(ARM.top, uv.u), bot = armLine(ARM.bot, uv.u);
    if (uv.u < ARM.wristU - 0.01 || uv.u > ARM.elbowU + 0.01 || uv.v < top - 0.05 || uv.v > bot + 0.05) {
      toast('팔 위에 지혈대를 놓아 주세요', 'info'); return;
    }
    var cm = (uv.u - ARM.wristU) / ARM.cmPerU;
    if (cm >= 12 && cm <= 15) {
      S.tour.placed = true; S.tour.cm = Math.round(cm * 10) / 10; S.armed = null;
      toast('손목에서 ' + S.tour.cm + ' cm 위 — 적절해요! 정맥을 눌러 주세요', 'ok');
      paintAll();
    } else {
      if (once('tour-cm')) addErr('gfx', '지혈대 위치가 부적절해요 — 손목에서 12~15 cm 위여야 해요 (현재 ' + Math.max(0, Math.round(cm)) + ' cm)', 2);
      else toast('손목에서 12~15 cm 위에 놓아 주세요', 'info');
    }
  }
  function tryPickVein(uv) {
    if (!S || STEPS[S.stepIdx].id !== 'tourniquet' || !S.tour.placed || S.tour.vein) return;
    var best = null, bestD = 1e9;
    for (var i = 0; i < ARM.veins.length; i++) {
      var v = ARM.veins[i]; var d = distUV(uv.u, uv.v, v.u, v.v);
      if (d <= v.r * frameBox().w && d < bestD) { best = v; bestD = d; }
    }
    if (!best) { toast('정맥 위를 정확히 눌러 주세요', 'info'); return; }
    if (best.ok) {
      S.tour.vein = best.key;
      toast(best.fb, 'ok');
      completeStep(best.label);
    } else {
      if (once('vein-' + best.key)) addErr('gfx', best.fb, 2);
      else toast(best.fb, 'info');
    }
  }
  function tourRelease() {
    if (!S || S.punc.sub !== 'advance') return;
    if (S.tour.released) return;
    S.tour.released = true;
    toast('지혈대를 풀었어요 — 카테터를 전진시켜 바늘을 제거하세요', 'ok');
    paintScene(); paintCta(); paintHud();
  }
  function cathAdvance() {
    if (!S || S.punc.sub !== 'advance') return;
    if (!S.tour.released) {
      if (once('tour-rel')) addErr('gfx', '지혈대를 먼저 풀어 주세요 — 정맥 울혈과 혈종을 막아요', 2);
      else toast('먼저 지혈대를 풀어 주세요', 'info');
      return;
    }
    if (S.punc.done) return;
    S.punc.sub = 'advancing';
    S.punc.depth = Math.min(SKIN.dMax * frameBox().w, S.punc.depth + 0.035 * frameBox().w);
    S.punc.done = true;
    paintScene(); paintCta(); paintHud();
    var el = $('ivs-cath'); if (el) el.classList.add('settle');
    toast('카테터 전진 · 바늘 제거 — 정맥 확보 완료', 'ok');
    setTimeout(function () {
      if (!S || STEPS[S.stepIdx].id !== 'puncture') return;
      completeStep('정맥 확보 완료');
    }, 700);
  }

  /* ═══════════════════════════════════════════════════════════════
     step 2 — 소독
     ═══════════════════════════════════════════════════════════════ */
  function isSwabName(name) { return /소독솜|클로르헥시딘/.test(String(name || '')); }
  function disDown(e, uv) {
    if (STEPS[S.stepIdx].id !== 'disinfect' || S.dis.phase === 'dry' || S.dis.done) return;
    if (!S.armed || !isSwabName(S.armed)) { toast('오른쪽에서 소독솜을 먼저 잡아 주세요', 'info'); return; }
    var d = distUV(uv.u, uv.v, ARM.site.u, ARM.site.v);
    if (d > ARM.disR * frameBox().w * 1.9) { toast('천자 예정 부위(파란 원) 안에서 소독하세요', 'info'); return; }
    S.drag = { mode: 'dis' };
    try { e.preventDefault(); } catch (er) {}
    disTouch(uv);
  }
  function disMove(e) {
    var uv = uvFromClient(e.clientX, e.clientY); if (!uv) return;
    disTouch(uv);
  }
  function disTouch(uv) {
    if (S.dis.phase !== 'idle') return;
    var f = frameBox(); var R = ARM.disR * f.w;
    var dx = (uv.u - ARM.site.u) * f.w, dy = (uv.v - ARM.site.v) * f.h;
    var d = Math.hypot(dx, dy);
    var ring = $('ivs-disring');
    if (d > R) {
      if (ring) ring.classList.remove('hot');
      var now = performance.now();
      if (now - (S.dis.lastHint || 0) > 1600) { S.dis.lastHint = now; toast('소독 범위(파란 점선 원) 안에서 중심 → 바깥으로 원을 그리세요', 'info'); }
      return;
    }
    if (ring) ring.classList.add('hot');
    /* 8각 × 4방사 = 32칸 방문 기록 */
    var ang = Math.atan2(dy, dx); if (ang < 0) ang += Math.PI * 2;
    var ai = Math.floor(ang / (Math.PI * 2) * 8) % 8;
    var ri = Math.min(3, Math.floor(d / R * 4));
    if (d < R * 0.18) ri = 0;
    var key = ai + ':' + ri;
    if (!S.dis.cells[key]) {
      S.dis.cells[key] = 1;
      /* 방문 칸 + 중심 보너스 */
      var cov = Object.keys(S.dis.cells).length / 32;
      S.dis.cov = Math.min(1, cov);
      sparkle(uv);
      updateDisLive();
      if (S.dis.cov >= 0.88) {
        S.dis.phase = 'dry'; S.dis.dryStart = performance.now();
        toast('소독 완료 — 소독제가 마를 때까지 잠시 기다리세요', 'ok');
        paintScene(); paintHud();
      }
    }
  }
  function sparkle(uv) {
    var box = $('ivs-sparkles'); if (!box) return;
    var d = document.createElement('div'); d.className = 'ivs-dot';
    d.style.left = (uv.u * 100) + '%;'; d.style.top = (uv.v * 100) + '%';
    box.appendChild(d);
    setTimeout(function () { try { d.remove(); } catch (e) {} }, 1500);
  }
  function disUp() {}
  function updateDisLive() {
    var el = $('ivs-discov'); if (el) el.textContent = String(Math.round(S.dis.cov * 100));
    var bar = $('ivs-discov-bar'); if (bar) bar.style.width = Math.round(S.dis.cov * 100) + '%';
  }

  /* ═══════════════════════════════════════════════════════════════
     step 3 — 정맥 천자 (피부 단면도 · 역혈)
     ═══════════════════════════════════════════════════════════════ */
  function puncLayerAtV(v) {
    if (v < SKIN.layers[0].v0) return 'surface';
    if (v < SKIN.layers[0].v1) return 'epi';
    if (v < SKIN.layers[1].v1) return 'dermis';
    if (v < SKIN.layers[2].v1) return 'vein';
    return 'subcut';
  }
  function puncTip(angleDeg, depthPx) {
    var f = frameBox(); if (!f) return { x: 0, y: 0, v: 0, u: 0 };
    var rad = angleDeg * Math.PI / 180;
    var ex = SKIN.entryU * f.w, ey = SKIN.entryV * f.h;
    var x = ex + depthPx * Math.cos(rad), y = ey + depthPx * Math.sin(rad);
    return { x: x, y: y, u: x / f.w, v: y / f.h };
  }
  function puncTipNow() {
    var f = frameBox(); if (!f) return { x: 0, y: 0, u: 0, v: 0 };
    var rad = S.punc.angle * Math.PI / 180;
    if (S.punc.sub === 'insert' || S.punc.fx == null) return puncTip(S.punc.angle, S.punc.depth);
    var x = S.punc.fx * f.w + (S.punc.d2 || 0) * Math.cos(rad);
    var y = S.punc.fy * f.h + (S.punc.d2 || 0) * Math.sin(rad);
    return { x: x, y: y, u: x / f.w, v: y / f.h };
  }
  function puncDown(e, uv) {
    var id = STEPS[S.stepIdx].id; if (id !== 'puncture') return;
    if (S.punc.done || S.punc.sub === 'advance' || S.punc.sub === 'advancing') return;
    S.drag = { mode: 'punc', a0: S.punc.angle, d0: S.punc.depth, d2: S.punc.d2 || 0, x0: e.clientX, y0: e.clientY };
    try { e.preventDefault(); } catch (er) {}
  }
  function puncMove(e) {
    if (!S.drag || S.drag.mode !== 'punc') return;
    var f = frameBox(); if (!f) return;
    var d = S.drag;
    var dx = e.clientX - d.x0, dy = e.clientY - d.y0;
    var na = clamp(d.a0 - dy * 0.25, 5, 60);
    var sub = S.punc.sub;
    if (sub === 'insert') {
      var wantDepth = clamp(d.d0 + dx, 0, SKIN.dMax * f.w);
      if (wantDepth > d.d0 + 0.5) {
        if (na > 30.5) {
          if (once('punc-steep')) addErr('gfx', '각도가 너무 높아요 — 15~30°로 낮춘 뒤 천자하세요', 2);
          else toast('15~30°로 맞춘 뒤 전진하세요', 'info');
          wantDepth = d.d0;
        } else if (na < 14.5 && wantDepth > SKIN.dMax * f.w * 0.55) {
          if (once('punc-shallow')) addErr('gfx', '각도가 너무 낮아 혈관에 닿지 않아요 — 15~30°로 맞추세요', 2);
          else toast('각도가 너무 낮아요 — 15~30°로 맞추세요', 'info');
        }
      }
      S.punc.angle = na; S.punc.depth = wantDepth;
      var tip = puncTip(na, wantDepth);
      if (na >= 14.5 && na <= 30.5 && tip.v >= SKIN.veinTop && wantDepth > 0) {
        /* 역혈 발생: 정맥에 들어간 지점을 축으로 각도를 낮추고, 그 다음 앞으로 더 전진 */
        S.punc.sub = 'flat'; S.punc.flash = 1;
        S.punc.fx = tip.u; S.punc.fy = tip.v; S.punc.d2 = 0;
        d.x0 = e.clientX; d.y0 = e.clientY; d.a0 = na; d.d2 = 0; d.d0 = wantDepth;
        toast('역혈(flashback) 확인! 각도를 15° 이하로 낮추고 조금 더 전진하세요', 'ok');
        paintScene(); paintCta(); paintHud();
        return;
      }
    } else if (sub === 'flat') {
      var nd2 = clamp(d.d2 + dx, 0, 0.12 * f.w);
      if (nd2 > d.d2 + 0.5 && na > 15.4) {
        nd2 = d.d2;
        toast('각도를 먼저 15° 이하로 낮추세요', 'info');
      }
      S.punc.angle = na; S.punc.d2 = nd2;
      if (na <= 15.2 && nd2 >= 0.085 * f.w) {
        S.punc.sub = 'advance';
        toast('각도를 낮췄어요 — 지혈대를 풀고 카테터를 전진시키세요', 'ok');
        paintScene(); paintCta(); paintHud();
        return;
      }
    } else if (sub === 'advance') {
      S.punc.angle = na;
    } else return;
    updatePuncLive();
  }
  function puncUp() {}
  function updatePuncLive() {
    if (!M || !S) return;
    var f = frameBox(); if (!f) return;
    var W = f.w, H = f.h, L = SKIN.spriteLen * W, Hs = L * SKIN.spriteAspect;
    var rad = S.punc.angle * Math.PI / 180;
    var tip = puncTipNow();
    var tipX = tip.x, tipY = tip.y;
    var el = $('ivs-cath');
    if (el) {
      el.style.width = L + 'px'; el.style.height = Hs + 'px';
      el.style.left = (tipX - L) + 'px'; el.style.top = (tipY - SKIN.tipRelY * Hs) + 'px';
      el.style.transform = 'rotate(' + S.punc.angle + 'deg)';
    }
    var fw = $('ivs-flashwrap');
    if (fw) {
      fw.style.left = tipX + 'px'; fw.style.top = tipY + 'px';
      fw.style.transform = 'rotate(' + S.punc.angle + 'deg)';
    }
    var fl = $('ivs-flashline');
    if (fl) {
      fl.style.left = (-0.60 * L) + 'px'; fl.style.width = (S.punc.flash ? 0.50 * L : 0) + 'px'; fl.style.top = '-1.9px';
      fl.classList.toggle('on', !!S.punc.flash);
    }
    var fd = $('ivs-flashdot');
    if (fd) { fd.style.left = (-0.40 * L) + 'px'; fd.style.top = '-4.5px'; fd.classList.toggle('on', !!S.punc.flash); }
    /* 게이지 */
    var ang = Math.round(S.punc.angle);
    var depPct = S.punc.sub === 'insert' ? Math.round(S.punc.depth / (SKIN.dMax * W) * 100) : Math.round(clamp((S.punc.d2 || 0) / (0.10 * W), 0, 1) * 100);
    var angEl = $('ivs-ang'); if (angEl) angEl.textContent = String(ang);
    var angN = $('ivs-ang-needle'); if (angN) angN.style.left = ((ang - 5) / 55 * 100) + '%';
    var gA = $('ivs-gauge-angle');
    var okNow = (S.punc.sub === 'flat' ? ang <= 15.2 : (ang >= 14.5 && ang <= 30.5));
    if (gA) { gA.classList.toggle('ok', okNow); gA.classList.toggle('bad', !okNow); }
    var foot = $('ivs-ang-foot'); if (foot) foot.textContent = S.punc.sub === 'flat' ? '목표 15° 이하로 낮추기' : '목표 15~30°';
    var depEl = $('ivs-dep'); if (depEl) depEl.textContent = String(Math.max(0, Math.min(100, depPct)));
    var depN = $('ivs-dep-needle'); if (depN) depN.style.left = Math.max(0, Math.min(100, depPct)) + '%';
    var depFoot = $('ivs-dep-foot'); if (depFoot) depFoot.textContent = S.punc.sub === 'flat' ? '전진 2~3 mm (오른쪽으로)' : (S.punc.sub === 'insert' ? '오른쪽으로 밀어 전진' : '카테터 전진 대기');
    var layer = S.punc.sub === 'insert' ? puncLayerAtV(tip.v) : 'vein';
    var layName = { surface: '표면', epi: '표피', dermis: '진피', vein: '정맥', subcut: '피하조직' }[layer] || '표면';
    var ln = $('ivs-layername'); if (ln) ln.textContent = layName;
    var chips = document.querySelectorAll('.ivs-layerchip');
    for (var i = 0; i < chips.length; i++) chips[i].classList.toggle('on', chips[i].getAttribute('data-layer') === layer);
    /* 역혈 배지 위치 */
    var fb = $('ivs-flashbadge');
    if (fb) {
      var hx = tipX - 0.52 * L * Math.cos(rad), hy = tipY - 0.52 * L * Math.sin(rad);
      fb.style.left = clamp(hx, 8, W - 150) + 'px'; fb.style.top = clamp(hy - 34, 60, H - 40) + 'px';
      fb.classList.toggle('on', !!S.punc.flash);
    }
    var hint = $('ivs-punchint');
    if (hint) {
      hint.textContent = S.punc.sub === 'insert' ? '↕ 위아래로 끌어 각도 조절 · → 오른쪽으로 밀어 전진' : (S.punc.sub === 'flat' ? '↓ 아래로 끌어 각도를 15° 이하로 · → 전진' : '버튼을 눌러 지혈대를 풀고 카테터를 전진하세요');
    }
  }

  /* ═══════════════════════════════════════════════════════════════
     step 4 — 고정(투명 필름 드레싱)
     ═══════════════════════════════════════════════════════════════ */
  function isDressName(name) { return /투명\s*필름|드레싱/.test(String(name || '')); }
  function tryPlaceDressing(uv) {
    if (!S || STEPS[S.stepIdx].id !== 'fix') return;
    if (S.fix.placed) return;
    var d = distUV(uv.u, uv.v, ARM.dressUV[0], ARM.dressUV[1]);
    if (d <= 0.12 * frameBox().w) {
      S.fix.placed = true; S.armed = null;
      toast('드레싱을 부위에 올렸어요 — 쓸어서 밀착시키세요', 'ok');
      paintAll();
    } else toast('천자 부위(허브 위)로 드레싱을 가져다 놓아 주세요', 'info');
  }
  function fixDown(e, uv) {
    if (STEPS[S.stepIdx].id !== 'fix') return;
    if (!S.fix.placed) {
      if (S.armed && isDressName(S.armed)) tryPlaceDressing(uv);
      else toast('오른쪽에서 투명 필름 드레싱을 선택하세요', 'info');
      return;
    }
    if (S.fix.done) return;
    S.drag = { mode: 'fix', x0: e.clientX, y0: e.clientY, last: e.clientX };
    try { e.preventDefault(); } catch (er) {}
  }
  function fixMove(e) {
    if (!S.drag || S.drag.mode !== 'fix') return;
    var f = frameBox(); if (!f) return;
    var uv = uvFromClient(e.clientX, e.clientY);
    if (uv && uv.u > ARM.site.u - 0.14 && uv.u < ARM.site.u + 0.14 && uv.v > ARM.site.v - 0.25 && uv.v < ARM.site.v + 0.25) {
      S.fix.smooth = Math.min(1, S.fix.smooth + Math.abs(e.clientX - S.drag.last) / (0.09 * f.w));
      updateFixLive();
      if (S.fix.smooth >= 1 && !S.fix.done) {
        S.fix.done = true;
        completeStep('투명 필름 드레싱 고정 완료');
      }
    }
    S.drag.last = e.clientX;
  }
  function fixUp() {}
  function updateFixLive() {
    var b = $('ivs-fix-bar'); if (b) b.style.width = Math.round(S.fix.smooth * 100) + '%';
  }

  /* ═══════════════════════════════════════════════════════════════
     step 5 — 수액 연결 · 점적통 1/2
     ═══════════════════════════════════════════════════════════════ */
  function isTubeSetName(name) { return /수액세트/.test(String(name || '')); }
  function tryConnect(uv) {
    if (!S || STEPS[S.stepIdx].id !== 'connect' || S.conn.connected) return;
    var d = Math.min(distUV(uv.u, uv.v, ARM.hubUV[0], ARM.hubUV[1]), distUV(uv.u, uv.v, ARM.dressUV[0], ARM.dressUV[1]));
    if (d <= 0.13 * frameBox().w) {
      S.conn.connected = true; S.conn.phase = 'fill'; S.conn.level = 0; S.armed = null;
      toast('수액세트를 카테터에 연결했어요 — 이제 점적통을 채워요', 'ok');
      paintAll();
      S.conn._switchT = setTimeout(function () {
        S.conn._switchT = null; if (!S || S.stepIdx !== 5) return;
        paintAll(); layoutFrame();
      }, 650);
    } else toast('카테터 허브(천자 부위)로 수액세트를 가져다 놓아 주세요', 'info');
  }
  function connDown(e, uv) {
    if (STEPS[S.stepIdx].id !== 'connect') return;
    if (S.conn.phase === 'connect' || !S.conn.connected) {
      if (S.armed && isTubeSetName(S.armed)) tryConnect(uv);
      else toast('오른쪽에서 수액세트를 선택해 카테터에 연결하세요', 'info');
      return;
    }
    /* 점적통 채우기 */
    var c = INFUSE.chamberHit;
    if (uv.u >= c.l && uv.u <= c.l + c.w && uv.v >= c.t && uv.v <= c.t + c.h) {
      if (S.conn.draining) return;
      S.drag = { mode: 'fill' };
      S.conn.filling = true;
      try { e.preventDefault(); } catch (er) {}
      var hit = $('ivs-chamberhit'); if (hit) hit.classList.add('holding');
      var pill = $('ivs-fillpill'); if (pill) pill.textContent = '채우는 중…';
    } else {
      toast('점적통(초록 박스)을 직접 누르고 있어 주세요', 'info');
    }
  }
  function connUpFill() {
    if (S.conn.draining) return;
    S.conn.filling = false;
    var hit = $('ivs-chamberhit'); if (hit) hit.classList.remove('holding');
    if (S.conn.level >= INFUSE.levelMin && S.conn.level <= INFUSE.levelMax) {
      S.conn.done = true;
      completeStep('점적통 ' + Math.round(S.conn.level * 100) + '% — 1/2 채움 완료');
    } else if (S.conn.level < INFUSE.levelMin) {
      if (once('underfill')) toast('아직 1/2에 못 미쳤어요 — 조금 더 채우세요', 'info');
      /* 빠르게 배출 후 다시 */
      S.conn.drainTo = 0; S.conn.draining = true; S.conn.drainSpeed = 0.55;
    }
  }
  function updateChamberLive() {
    var f = frameBox(); if (!f) return;
    var lvl = clamp(S.conn.level, 0, 1);
    var w = $('ivs-water'); if (w) w.style.height = (lvl * 100) + '%';
    var me = $('ivs-menis'); if (me) me.style.top = ((1 - lvl) * 100) + '%';
    var lv = $('ivs-level'); if (lv) lv.textContent = String(Math.round(lvl * 100));
    var ln = $('ivs-level-needle'); if (ln) ln.style.left = (lvl * 100) + '%';
    var hm = $('ivs-halfmark'); if (hm) hm.style.top = ((INFUSE.chamber.t + INFUSE.chamber.h * 0.5) * 100) + '%';
  }

  /* ═══════════════════════════════════════════════════════════════
     step 6 — 롤러클램프 점적속도
     ═══════════════════════════════════════════════════════════════ */
  function gttFromV(v) {
    var t = INFUSE.clamp.t, h = INFUSE.clamp.h;
    return clamp(Math.round((1 - (v - t) / h) * INFUSE.gttMax), 0, INFUSE.gttMax);
  }
  function rateDown(e, uv) {
    if (STEPS[S.stepIdx].id !== 'rate' || S.rate.done) return;
    var c = INFUSE.clamp;
    var inClamp = uv.u >= c.l - 0.055 && uv.u <= c.l + c.w + 0.085 && uv.v >= c.t - 0.03 && uv.v <= c.t + c.h + 0.03;
    if (!inClamp) { toast('롤러클램프를 위아래로 직접 끌어 주세요', 'info'); return; }
    S.drag = { mode: 'rate' };
    try { e.preventDefault(); } catch (er) {}
    rateSetFromUV(uv);
  }
  function rateMove(e) {
    var uv = uvFromClient(e.clientX, e.clientY); if (!uv) return;
    rateSetFromUV(uv);
  }
  function rateSetFromUV(uv) {
    var g = gttFromV(uv.v);
    if (g !== S.rate.gtt) { S.rate.gtt = g; S.rate.inT = 0; updateRateLive(); }
  }
  function rateUp() {}
  function rateApply() {
    if (!S || STEPS[S.stepIdx].id !== 'rate' || S.rate.done) return;
    var g = S.rate.gtt, r = S.rx.range;
    if (g >= r[0] && g <= r[1]) { S.rate.done = true; completeStep('점적속도 ' + g + ' gtt/min 확인'); return; }
    S.rate.applyN = (S.rate.applyN || 0) + 1;
    if (S.rate.applyN <= 2) addErr('gfx', '처방 점적속도와 달라요 — (' + S.rx.vol + ' mL × ' + S.rx.fac + ' gtt/mL) ÷ (' + S.rx.hrs + '시간 × 60분) = ' + S.rx.raw.toFixed(1) + ' → ' + S.rx.target + ' gtt/min', 2);
    else toast('계산: (' + S.rx.vol + ' × ' + S.rx.fac + ') ÷ ' + (S.rx.hrs * 60) + ' ≈ ' + S.rx.raw.toFixed(1) + ' → ' + S.rx.target + ' gtt/min', 'info');
  }
  function updateRateLive() {
    var g = S.rate.gtt, r = S.rx.range;
    var el = $('ivs-gtt'); if (el) el.textContent = String(g);
    var n = $('ivs-gtt-needle'); if (n) n.style.left = (g / INFUSE.gttMax * 100) + '%';
    var k = $('ivs-clampknob'); if (k) k.style.top = (100 - g / INFUSE.gttMax * 100) + '%';
    var badge = $('ivs-clampbadge'); if (badge) badge.textContent = g + ' gtt/min';
    var card = $('ivs-ratecard'); var inR = g >= r[0] && g <= r[1]; if (card) card.classList.toggle('ok', inR);
    var cta = $('ivs-rate-cta'); if (cta) cta.classList.toggle('done', inR);
  }
  function spawnDrop() {
    var box = $('ivs-drops'); if (!box) return;
    var d = document.createElement('div'); d.className = 'ivs-drop'; box.appendChild(d);
    S.rate.drops.push({ el: d, t0: performance.now(), dur: 540 });
  }
  function addRipple() {
    var box = $('ivs-ripples'); if (!box) return;
    var top = (1 - clamp(S.conn.level, 0, 1)) * 100;
    var r = document.createElement('div'); r.className = 'ivs-ripple'; r.style.top = top + '%'; box.appendChild(r);
    setTimeout(function () { try { r.remove(); } catch (e) {} }, 650);
  }
  function animateDrops(now) {
    var arr = S.rate.drops; if (!arr || !arr.length) return;
    var keep = []; var topPct = (1 - clamp(S.conn.level, 0, 1)) * 100;
    for (var i = 0; i < arr.length; i++) {
      var o = arr[i], p = (now - o.t0) / o.dur;
      if (p >= 1) { try { o.el.remove(); } catch (e) {} addRipple(); continue; }
      o.el.style.top = (3 + (topPct - 4) * p).toFixed(1) + '%';
      keep.push(o);
    }
    S.rate.drops = keep;
  }

  /* ═══════════════════════════════════════════════════════════════
     step 7 — 간호기록지
     ═══════════════════════════════════════════════════════════════ */
  var REC_CHECKS = [
    '손위생을 수행했다',
    '입원팔찌와 EMR로 대상자·처방을 대조했다',
    '무균술을 지켜 정맥 천자와 카테터 고정을 시행했다',
    '점적통을 1/2 채우고 처방 점적속도로 조절했다',
    '주입 부위와 대상자 반응을 확인했다'
  ];
  var REC_RESPS = ['이상 반응 없음', '주입 부위 경미한 통증 호소', '오한 · 발열 호소'];
  function recordReady() {
    if (!S) return false;
    for (var i = 0; i < REC_CHECKS.length; i++) if (!S.record.checks[i]) return false;
    return !!S.record.resp;
  }
  function openRecord() {
    S.record.open = true; S.record.checks = {}; S.record.resp = ''; S.record.note = ''; S.record.openAt = Date.now();
  }
  function toggleRecCheck(i) { if (!S || !S.record.open) return; S.record.checks[i] = !S.record.checks[i]; paintFx(); }
  function setRecResp(v) { if (!S || !S.record.open) return; S.record.resp = (S.record.resp === v) ? '' : v; paintFx(); }
  function recordSubmit() {
    if (!S || !S.record.open) return;
    if (!recordReady()) { toast('수행 내용을 모두 체크하고 대상자 반응을 선택해 주세요', 'info'); return; }
    var noteEl = $('ivs-rec-note'); if (noteEl) S.record.note = noteEl.value || '';
    S.record.open = false; S.record.submitted = true;
    S.stepResult[S.stepIdx].done = true;
    S.stepResult[S.stepIdx].lost = Math.max(0, (S.stepStartScore || 100) - S.score);
    toast('간호기록 저장 · 서명 완료', 'ok');
    finishRun();
  }
  function recStamp(ms) {
    var d = new Date(ms || Date.now());
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function recordHTML() {
    var p = S.patient, rx = S.rx, rec = S.record;
    var gttShow = S.rate.gtt > 0 ? S.rate.gtt : rx.target;
    var lvl = Math.round(clamp(S.conn.level, 0, 1) * 100);
    var doneN = 0; for (var i = 0; i < REC_CHECKS.length; i++) if (rec.checks[i]) doneN++;
    var h = '<div class="ivs-cover" id="ivs-rec-cover"><div class="ivs-record" role="dialog" aria-modal="true" aria-label="간호기록지">' +
      '<div class="ivs-rec-hd"><b>🗒 간호기록지</b><span style="font-size:10px;font-weight:700;color:#5e747a;">06 정맥 수액 주입</span><span class="stamp">' + recStamp() + '</span></div>' +
      '<div class="ivs-rec-body">' +
        '<div class="ivs-rec-info">' +
          '<div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + p.age + ')</b></div>' +
          '<div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div>' +
          '<div><small>병실</small><b>' + esc(p.room) + '</b></div>' +
          '<div><small>진단</small><b>' + esc(p.dx) + '</b></div>' +
        '</div>' +
        '<div class="ivs-rec-sec"><div class="lb">수행 기록 <em>자동 기록값을 확인하세요</em></div><div class="ivs-rec-grid">' +
          '<div class="ivs-rec-field"><span>수액</span><b>' + esc(rx.fluid) + ' ' + rx.vol + ' mL</b></div>' +
          '<div class="ivs-rec-field"><span>점적계수</span><b>' + rx.fac + ' gtt/mL</b></div>' +
          '<div class="ivs-rec-field"><span>주입 부위</span><b>우측 전완 요측피정맥</b></div>' +
          '<div class="ivs-rec-field"><span>점적통 수위</span><b>' + lvl + '% (1/2)</b></div>' +
          '<div class="ivs-rec-field"><span>점적속도</span><b>' + gttShow + ' gtt/min</b></div>' +
          '<div class="ivs-rec-field"><span>주입 시간</span><b>' + esc(rx.timeRange || (rx.hrs + '시간')) + '</b></div>' +
        '</div></div>' +
        '<div class="ivs-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + REC_CHECKS.length + '</em></div><div class="ivs-rec-checks">';
    REC_CHECKS.forEach(function (t, i) {
      var on = !!rec.checks[i];
      h += '<button type="button" class="ivs-rec-check' + (on ? ' on' : '') + '" data-act="ivs-rec-check" data-i="' + i + '" aria-pressed="' + on + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
      '<div class="ivs-rec-sec"><div class="lb">대상자 반응 <em>' + (rec.resp ? '선택됨' : '선택 필요') + '</em></div><div class="ivs-rec-resps">';
    REC_RESPS.forEach(function (r) {
      h += '<button type="button" class="ivs-rec-resp' + (rec.resp === r ? ' on' : '') + '" data-act="ivs-rec-resp" data-v="' + esc(r) + '">' + esc(r) + '</button>';
    });
    h += '</div></div>' +
      '<div class="ivs-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="ivs-rec-note" id="ivs-rec-note" rows="2" placeholder="부종·통증·호흡곤란 등 관찰 소견이 있으면 적어 주세요">' + esc(rec.note || '') + '</textarea></div>' +
      '</div>' +
      '<div class="ivs-rec-ft"><span>수행 내용을 모두 체크하고 대상자 반응을 선택하면 서명할 수 있어요.</span><button type="button" data-act="ivs-rec-submit"' + (recordReady() ? '' : ' disabled') + '>기록 저장 · 서명 →</button></div>' +
    '</div></div>';
    return h;
  }

  /* ═══════════════════════════════════════════════════════════════
     EMR 패널
     ═══════════════════════════════════════════════════════════════ */
  function toggleEmr() { if (!S) return; S.emrOpen = !S.emrOpen; paintFx(); }
  function emrHTML() {
    var p = S.patient, v = S.vitals || {}, rx = S.rx;
    function vt(label, val) { return '<span><em>' + label + '</em>' + (val != null ? val : '—') + '</span>'; }
    return '<div class="ivs-card ivs-emr" role="dialog" aria-label="EMR (전자 의무기록)">' +
      '<div class="ivs-emr-hd"><b>📋 EMR</b><span style="font-size:10px;font-weight:700;color:var(--ivs-teal-strong);">읽기 전용</span><button type="button" class="x" data-act="ivs-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="ivs-emr-sec"><div class="h">대상자 정보</div>' +
        '<div class="ivs-emr-row"><span>성명 / 성별·나이</span><b>' + esc(p.name) + ' · ' + esc(p.sex) + ' / ' + p.age + '세</b></div>' +
        '<div class="ivs-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="ivs-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="ivs-emr-row"><span>진단</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="ivs-emr-row"><span>알레르기</span><b>' + esc(p.allergy) + '</b></div>' +
      '</div>' +
      '<div class="ivs-emr-sec"><div class="h">활력징후</div><div class="ivs-emr-vitals">' +
        vt('HR', v.hr) + vt('BP', (v.sys != null ? v.sys + '/' + v.dia : null)) + vt('RR', v.rr) + vt('BT', v.bt != null ? v.bt + '℃' : null) + vt('SpO₂', v.spo2 != null ? v.spo2 + '%' : null) +
      '</div></div>' +
      '<div class="ivs-emr-sec"><div class="h">처방</div><div class="ivs-emr-rx">' + esc(rx.fluid) + ' ' + rx.vol + ' mL IV · ' + rx.hrs + '시간' + (rx.timeRange ? ' (' + esc(rx.timeRange) + ')' : '') + ' · ' + rx.fac + ' gtt/mL 수액세트</div>' +
        '<div class="ivs-emr-row" style="margin-top:3px;"><span>점적속도 계산</span><b>(' + rx.vol + '×' + rx.fac + ')÷' + (rx.hrs * 60) + ' = ' + rx.raw.toFixed(1) + ' → ' + rx.target + ' gtt/min</b></div></div>' +
      '<div class="ivs-emr-sec"><div class="h">확인 사항</div><div class="ivs-emr-row"><span>손위생</span><b>' + (S.hyg.done ? '완료' : '필요') + '</b></div>' +
        '<div class="ivs-emr-row"><span>대상자 확인</span><b>' + (verifyAll() ? '입원팔찌 3항목 일치' : '입원팔찌와 대조 필요') + '</b></div></div>' +
    '</div>';
  }

  /* ═══════════════════════════════════════════════════════════════
     무대 렌더링 (scene · overlay · cta · fx)
     ═══════════════════════════════════════════════════════════════ */
  function sceneFor() {
    if (!S) return 'cart';
    if (S.phase === 'prep') return 'cart';
    if (S.phase === 'done') return 'infuse';
    var id = STEPS[S.stepIdx].id;
    if (id === 'puncture') return 'skin';
    if (id === 'connect') return S.conn.connected ? 'infuse' : 'arm';
    if (id === 'rate' || id === 'record') return 'infuse';
    return 'arm';
  }
  var SCENE_SRC = { cart: BG_DIR + 'cart.webp', arm: BG_DIR + 'arm.webp', skin: BG_DIR + 'skin.webp', infuse: BG_DIR + 'infuse.webp' };

  function paintScene() {
    if (!M || !S) return;
    var sc = sceneFor();
    if (M.scene !== sc) {
      M.scene = sc;
      M.refs.bg.src = SCENE_SRC[sc];
      M.refs.frame.setAttribute('data-scene', sc);
    }
    M.refs.ov.innerHTML = overlayHTML(sc);
    if (M.scene === 'skin') updatePuncLive();
    if (M.scene === 'infuse') { updateChamberLive(); updateRateLive(); }
    if (STEPS[S.stepIdx] && STEPS[S.stepIdx].id === 'disinfect' && S.phase === 'run') updateDisLive();
    if (STEPS[S.stepIdx] && STEPS[S.stepIdx].id === 'fix' && S.phase === 'run') updateFixLive();
  }

  function slotsHTML() {
    var sel = S.prep.sel, order = [];
    for (var i = 0; i < S.items.length; i++) if (sel[i]) order.push(i);
    var h = '';
    for (var k = 0; k < order.length && k < PREP_SLOTS.length; k++) {
      var it = S.items[order[k]], slot = PREP_SLOTS[k];
      h += '<div class="ivs-cartslot" style="left:' + (slot[0] * 100) + '%;top:' + (slot[1] * 100) + '%;">' +
        '<div class="ic"><img src="' + itemIcon(it.name) + '" alt=""></div>' +
        '<div class="lb">' + esc(it.name) + '</div>' +
        '<button type="button" class="rem" data-act="ivs-prep-remove" data-name="' + esc(it.name) + '" aria-label="빼기">×</button>' +
      '</div>';
    }
    return h;
  }
  function rulerSVG() {
    var x0 = ARM.wristU * 990, x1 = ARM.elbowU * 990, y0 = 0.786 * 605, hgt = 30;
    var span = x1 - x0; var s = '<svg class="ivs-ruler" viewBox="0 0 990 605" preserveAspectRatio="none" aria-hidden="true">';
    s += '<rect x="' + (x0 - 14) + '" y="' + (y0 - 4) + '" width="' + (span + 28) + '" height="' + (hgt + 8) + '" rx="9" fill="rgba(255,255,255,.82)" stroke="rgba(14,90,100,.25)" stroke-width="1.5"/>';
    /* 12~15cm 목표 구간 */
    var zx0 = x0 + 12 * (span / 30), zx1 = x0 + 15 * (span / 30);
    s += '<rect class="zone" x="' + zx0 + '" y="' + (y0 - 1) + '" width="' + (zx1 - zx0) + '" height="' + (hgt + 2) + '" rx="5"/>';
    s += '<text class="zone-lbl" x="' + ((zx0 + zx1) / 2) + '" y="' + (y0 - 8) + '" text-anchor="middle">12~15 cm</text>';
    for (var cm = 0; cm <= 30; cm++) {
      var x = x0 + cm * (span / 30);
      var maj = cm % 5 === 0;
      s += '<line class="tick' + (maj ? ' maj' : '') + '" x1="' + x + '" y1="' + (y0 + 15) + '" x2="' + x + '" y2="' + (y0 + 15 + (maj ? 12 : 7)) + '"/>';
      if (maj) s += '<text class="lbl" x="' + x + '" y="' + (y0 + 12) + '" text-anchor="middle">' + cm + '</text>';
    }
    s += '<text class="lbl" x="' + (x1 + 24) + '" y="' + (y0 + 22) + '" text-anchor="start" style="font-size:11px;">cm</text>';
    s += '</svg>';
    return s;
  }
  function bandStyle() {
    var u = ARM.wristU + S.tour.cm * ARM.cmPerU;
    var top = armLine(ARM.top, u), bot = armLine(ARM.bot, u);
    return 'left:' + (u * 100) + '%;top:' + (((top + bot) / 2) * 100) + '%;height:' + ((bot - top + 0.045) * 100) + '%;width:3.4%;';
  }
  function hubSVG() {
    return '<svg class="ivs-hub" style="left:' + (ARM.hubUV[0] * 100) + '%;top:' + (ARM.hubUV[1] * 100) + '%;width:7.4%;" viewBox="0 0 90 70" aria-hidden="true">' +
      '<g transform="rotate(-18 45 35)">' +
        '<path d="M6 35 L30 35" stroke="#cfe2ea" stroke-width="5" stroke-linecap="round"/>' +
        '<rect x="27" y="24" width="30" height="22" rx="6" fill="#dff0f7" stroke="#5c9dc4" stroke-width="2"/>' +
        '<rect x="55" y="28" width="14" height="14" rx="4" fill="#8fbfe0" stroke="#3d7fae" stroke-width="2"/>' +
        '<rect x="34" y="20" width="16" height="30" rx="8" fill="#9dcbe8" stroke="#3d7fae" stroke-width="2" opacity=".92"/>' +
        '<rect x="67" y="31" width="13" height="8" rx="3" fill="#e88f9c" stroke="#b95465" stroke-width="1.5"/>' +
      '</g></svg>';
  }
  function punctureOverlay() {
    var p = S.punc;
    var ang = Math.round(p.angle), dep = Math.round(p.depth / (SKIN.dMax * 990) * 100);
    var gf = 0.1473; /* 16.5/112 — 1/2 선 표시 */
    return '' +
      '<div class="ivs-gauges">' +
        '<div class="ivs-gauge" id="ivs-gauge-angle">' +
          '<div class="h"><span>천자 각도</span><em>목표 15~30°</em></div>' +
          '<div class="v"><span id="ivs-ang">' + ang + '</span><small>°</small></div>' +
          '<div class="track"><span class="good" style="left:18.2%;width:27.3%;"></span><span class="needle" id="ivs-ang-needle" style="left:' + ((ang - 5) / 55 * 100) + '%;"></span></div>' +
          '<div class="foot" id="ivs-ang-foot">목표 15~30°</div>' +
        '</div>' +
        '<div class="ivs-gauge" id="ivs-gauge-depth">' +
          '<div class="h"><span>바늘 깊이</span><em id="ivs-layername">표면</em></div>' +
          '<div class="v"><span id="ivs-dep">' + Math.max(0, Math.min(100, dep)) + '</span><small>%</small></div>' +
          '<div class="track"><span class="needle" id="ivs-dep-needle" style="left:' + Math.max(0, Math.min(100, dep)) + '%;"></span></div>' +
          '<div class="foot" id="ivs-dep-foot">오른쪽으로 밀어 전진</div>' +
        '</div>' +
      '</div>' +
      '<div class="ivs-layerchips">' +
        SKIN.layers.map(function (l) { return '<span class="ivs-layerchip" data-layer="' + l.id + '" style="top:' + (l.v * 100) + '%;">' + l.label + '</span>'; }).join('') +
      '</div>' +
      '<div class="ivs-flashwrap" id="ivs-flashwrap"><div class="ivs-flashline" id="ivs-flashline"></div><div class="ivs-flashdot" id="ivs-flashdot"></div></div>' +
      '<img class="ivs-cath" id="ivs-cath" src="' + BG_DIR + 'cath_h.webp" alt="">' +
      '<div class="ivs-flashbadge" id="ivs-flashbadge">🩸 역혈(Flashback) 확인!</div>' +
      '<div class="ivs-hintchip" id="ivs-punchint"></div>';
  }
  function overlayHTML(sc) {
    if (S.phase === 'prep') {
      var n = prepSelectedCount(), okN = 0; for (var i = 0; i < S.items.length; i++) if (S.items[i].ok) okN++;
      return '<div class="ivs-chip ivs-scenechip">🏥 처치실 · 물품 준비</div>' +
        '<div class="ivs-card ivs-rxcard">' +
          '<div class="lb">오늘의 처방</div>' +
          '<div class="nm">' + esc(S.patient.name) + '<small>' + esc(S.patient.sex) + ' / ' + S.patient.age + '세 · ' + esc(S.patient.regNo) + '</small></div>' +
          '<div class="rx"><b>' + esc(S.rx.fluid) + ' ' + S.rx.vol + ' mL</b> IV · ' + S.rx.hrs + '시간' + (S.rx.timeRange ? ' (' + esc(S.rx.timeRange) + ')' : '') + ' · ' + S.rx.fac + ' gtt/mL</div>' +
          '<div class="dx">' + esc(S.patient.dx) + '</div>' +
        '</div>' +
        slotsHTML() +
        '<div class="ivs-chip ivs-prepcount">카트에 담은 물품 ' + n + ' / ' + okN + '</div>';
    }
    if (S.phase === 'done') return '';
    var id = STEPS[S.stepIdx].id;
    if (id === 'verify') {
      var m = S.verify.matched;
      return '<div class="ivs-steps2">' +
          '<span class="' + (S.hyg.done ? 'ok' : '') + '">① 손위생 (손소독제 · 물과 비누)</span>' +
          '<span class="' + (verifyAll() ? 'ok' : '') + '">② 입원팔찌 · EMR 3항목 대조</span>' +
        '</div>' +
        '<div class="ivs-card ivs-wrist">' +
          '<div class="hd">🪪 입원팔찌 <span>눌러서 EMR과 대조</span></div>' +
          '<button type="button" class="ivs-wrow' + (m.name ? ' on' : '') + '" data-act="ivs-wband" data-k="name"><small>성명</small> ' + esc(S.patient.name) + '</button>' +
          '<button type="button" class="ivs-wrow' + (m.reg ? ' on' : '') + '" data-act="ivs-wband" data-k="reg"><small>등록번호</small> ' + esc(S.patient.regNo) + '</button>' +
          '<button type="button" class="ivs-wrow' + (m.birth ? ' on' : '') + '" data-act="ivs-wband" data-k="birth"><small>생년월일</small> ' + esc(S.patient.birth) + '</button>' +
        '</div>' +
        (!verifyAll() ? '<div class="ivs-hintchip">입원팔찌 3항목을 눌러 EMR 내용과 대조하세요 (EMR 버튼으로 확인)</div>' : '');
    }
    if (id === 'tourniquet') {
      return rulerSVG() +
        (S.tour.placed ? '<div class="ivs-band" style="' + bandStyle() + '"><span class="cm">손목 ' + S.tour.cm + ' cm</span><span class="tail"></span></div>' : '') +
        '<div class="ivs-hintchip">' + (S.tour.placed ? '천자할 정맥을 직접 누르세요 (요측피정맥 = 엄지 쪽)' : '지혈대를 손목에서 12~15 cm 위에 놓아 주세요') + '</div>';
    }
    if (id === 'disinfect') {
      var dry = S.dis.phase === 'dry' || S.dis.done;
      return '<div class="ivs-card ivs-discard' + (dry ? ' dry' : '') + '">' +
          '<div class="t">소독 범위</div>' +
          '<div class="v"><span id="ivs-discov">' + Math.round(S.dis.cov * 100) + '</span><small>%</small></div>' +
          '<div class="bar"><i id="ivs-discov-bar" style="width:' + Math.round(S.dis.cov * 100) + '%;"></i></div>' +
          '<div class="note" id="ivs-disnote">' + (S.dis.done ? '건조 완료 ✓' : dry ? '건조 중… 잠시 기다리세요' : '중심 → 바깥으로 원을 그리며 문지르세요') + '</div>' +
        '</div>' +
        '<div class="ivs-disring' + (dry ? ' dry' : '') + '" id="ivs-disring" style="left:' + (ARM.site.u * 100) + '%;top:' + (ARM.site.v * 100) + '%;width:' + (ARM.disR * 200) + '%;height:' + (ARM.disR * 200 * (990 / 605)) + '%;"></div>' +
        '<div class="ivs-discenter" style="left:' + (ARM.site.u * 100) + '%;top:' + (ARM.site.v * 100) + '%;"></div>' +
        '<div id="ivs-sparkles" style="position:absolute;inset:0;pointer-events:none;"></div>' +
        '<div class="ivs-hintchip">' + (dry ? '소독제가 마르면 자동으로 넘어가요' : '파란 원 안을 원을 그리며 문지르세요') + '</div>';
    }
    if (id === 'puncture') return punctureOverlay();
    if (id === 'fix') {
      return '<div class="ivs-chip ivs-scenechip" style="z-index:6;">천자 부위 · 카테터 고정</div>' +
        '<div class="ivs-siteglow" style="left:' + (ARM.site.u * 100) + '%;top:' + (ARM.site.v * 100) + '%;width:22%;aspect-ratio:1;"></div>' +
        (S.fix.placed ? '<img class="ivs-dress" id="ivs-dress" src="' + TOOL_DIR + 'dressing.webp" alt="" style="left:' + (ARM.dressUV[0] * 100) + '%;top:' + (ARM.dressUV[1] * 100) + '%;width:12%;aspect-ratio:1;">' : '') +
        hubSVG() +
        (S.fix.placed ? '<div class="ivs-card ivs-fixbar"><div class="t">드레싱 밀착</div><div class="bar"><i id="ivs-fix-bar" style="width:' + Math.round(S.fix.smooth * 100) + '%;"></i></div></div>' : '') +
        '<div class="ivs-hintchip">' + (S.fix.placed ? '드레싱 위를 좌우로 쓸어 밀착시키세요' : '투명 필름 드레싱을 천자 부위로 끌어다 놓으세요') + '</div>';
    }
    if (id === 'connect') {
      if (S.conn.phase === 'connect' || !S.conn.connected) {
        return '<div class="ivs-chip ivs-scenechip" style="z-index:6;">수액 연결</div>' +
          '<div class="ivs-siteglow" style="left:' + (ARM.site.u * 100) + '%;top:' + (ARM.site.v * 100) + '%;width:20%;aspect-ratio:1;"></div>' +
          '<img class="ivs-dress" src="' + TOOL_DIR + 'dressing.webp" alt="" style="left:' + (ARM.dressUV[0] * 100) + '%;top:' + (ARM.dressUV[1] * 100) + '%;width:12%;aspect-ratio:1;">' +
          hubSVG() +
          '<div class="ivs-hintchip">수액세트를 카테터 허브에 끌어다 연결하세요</div>';
      }
      /* 점적통 채우기(infuse scene) */
      return chamberOverlayHTML(true);
    }
    if (id === 'rate') return chamberOverlayHTML(false);
    if (id === 'record') return chamberOverlayHTML(false);
    return '';
  }
  function chamberOverlayHTML(isFill) {
    var c = INFUSE.chamber, hit = INFUSE.chamberHit;
    var lvl = clamp(S.conn.level, 0, 1);
    var h = '<div class="ivs-chamber" id="ivs-chamber" style="left:' + (c.l * 100) + '%;top:' + (c.t * 100) + '%;width:' + (c.w * 100) + '%;height:' + (c.h * 100) + '%;">' +
      '<div class="water" id="ivs-water" style="height:' + (lvl * 100) + '%;"></div>' +
      '<div class="half" style="top:50%;"></div>' +
      '<div class="glint"></div>' +
      '<div class="meniscus" id="ivs-menis" style="top:' + ((1 - lvl) * 100) + '%;"></div>' +
      '<div id="ivs-drops"></div><div id="ivs-ripples"></div>' +
    '</div>' +
    '<div class="ivs-halfmark" style="left:' + (c.l * 100 - 0.4) + '%;top:' + ((c.t + c.h * 0.5) * 100) + '%;">1/2</div>';
    if (isFill) {
      h += '<div class="ivs-chamberhit hot" id="ivs-chamberhit" style="left:' + (hit.l * 100) + '%;top:' + (hit.t * 100) + '%;width:' + (hit.w * 100) + '%;height:' + (hit.h * 100) + '%;"></div>' +
        '<div class="ivs-card ivs-fillcard">' +
          '<div class="t">💧 점적통 수위 <em id="ivs-fillpill" style="margin-left:auto;font-style:normal;color:var(--ivs-ink2);">' + (S.conn.filling ? '채우는 중…' : '눌러서 채우기') + '</em></div>' +
          '<div class="v"><span id="ivs-level">' + Math.round(lvl * 100) + '</span><small>% · 목표 1/2</small></div>' +
          '<div class="bar"><span class="good" style="left:45%;width:17%;"></span><i id="ivs-level-needle" style="left:' + (lvl * 100) + '%;"></i></div>' +
          '<div class="note">점적통을 누르고 있어 45~58%에서 손을 떼세요</div>' +
        '</div>' +
        '<div class="ivs-hintchip">점적통(초록 박스)을 누르고 있어 1/2까지 채우세요</div>';
    } else {
      var g = S.rate.gtt, r = S.rx.range;
      var gz0 = r[0] / INFUSE.gttMax * 100, gz1 = (r[1] + 1) / INFUSE.gttMax * 100;
      h += '<div class="ivs-card ivs-ratecard' + ((g >= r[0] && g <= r[1]) ? ' ok' : '') + '" id="ivs-ratecard">' +
          '<div class="t">💧 점적속도 <em style="margin-left:auto;font-style:normal;color:var(--ivs-teal-strong);">처방 ' + S.rx.target + ' gtt/min</em></div>' +
          '<div class="v"><span id="ivs-gtt">' + g + '</span><small>gtt/min</small></div>' +
          '<div class="bar"><span class="good" style="left:' + gz0 + '%;width:' + (gz1 - gz0) + '%;"></span><i id="ivs-gtt-needle" style="left:' + (g / INFUSE.gttMax * 100) + '%;"></i></div>' +
          '<div class="note">(' + S.rx.vol + ' mL × ' + S.rx.fac + ' gtt/mL) ÷ (' + S.rx.hrs + '시간 × 60분) = ' + S.rx.raw.toFixed(1) + ' → ' + S.rx.target + ' gtt/min</div>' +
        '</div>' +
        '<div class="ivs-clamp' + (S.rate.done ? '' : ' hot') + '" id="ivs-clamp" style="left:' + (INFUSE.clamp.l * 100) + '%;top:' + (INFUSE.clamp.t * 100) + '%;width:' + (INFUSE.clamp.w * 100) + '%;height:' + (INFUSE.clamp.h * 100) + '%;transform:rotate(' + INFUSE.clamp.rot + 'deg);">' +
          '<div class="ivs-clampknob" id="ivs-clampknob" style="top:' + (100 - g / INFUSE.gttMax * 100) + '%;"><i></i><i></i><i></i></div>' +
          '<div class="ivs-clampbadge" id="ivs-clampbadge">' + g + ' gtt/min</div>' +
        '</div>' +
        (S.rate.done ? '' : '<div class="ivs-hintchip">롤러클램프를 위아래로 끌어 점적속도를 맞추세요 (맞추면 잠시 후 자동 확인)</div>');
    }
    return h;
  }
  function paintCta() {
    if (!M || !S) return;
    var h = '';
    if (S.phase === 'prep') {
      var ready = prepReady();
      h = '<button type="button" class="ivs-cta' + (ready ? '' : '') + '" data-act="ivs-prep-done"' + (ready ? '' : ' disabled') + '>물품 준비 완료 →</button>';
    } else if (S.phase === 'run') {
      var id = STEPS[S.stepIdx].id;
      if (id === 'verify') {
        var okAll = verifyAll();
        h = '<button type="button" class="ivs-cta' + (okAll ? '' : '') + '" data-act="ivs-verify-done"' + (okAll ? '' : ' disabled') + '>대상자 확인 완료 →</button>';
      } else if (id === 'puncture' && S.punc.sub === 'advance') {
        h = '<button type="button" class="ivs-cta sub ' + (S.tour.released ? 'done' : 'alt') + '" data-act="ivs-tour-release">' + (S.tour.released ? '✓ 지혈대 풀림' : '① 지혈대 풀기') + '</button>' +
            '<button type="button" class="ivs-cta sub ' + (S.tour.released ? 'blue' : '') + '" data-act="ivs-cath-advance">② 카테터 전진 · 바늘 제거 →</button>';
      } else if (id === 'rate' && !S.rate.done) {
        var g = S.rate.gtt, r = S.rx.range;
        var inR = g >= r[0] && g <= r[1];
        h = '<button type="button" class="ivs-cta' + (inR ? '' : ' alt') + '" id="ivs-rate-cta" data-act="ivs-rate-apply">속도 적용</button>';
      }
    }
    M.refs.cta.innerHTML = h;
  }

  function fxHTML() {
    var h = '';
    if (S.hyg.open) h += hygHTML();
    if (S.emrOpen && !S.record.open && !S.done) h += emrHTML();
    if (S.record.open && !S.done) h += recordHTML();
    if (S.done && !S.isOsce) h += resultHTML();
    return h;
  }
  function paintFx() {
    if (!M || !S) return;
    M.refs.fx.innerHTML = fxHTML();
  }

  function resultHTML() {
    var r = S.result || { pct: S.score, pass: S.score >= 80, elapsed: 0, best: S.score };
    var pct = clamp(r.pct, 0, 100);
    var circ = 2 * Math.PI * 34;
    var off = circ * (1 - pct / 100);
    var h = '<div class="ivs-cover" id="ivs-res-cover"><div class="ivs-result" role="dialog" aria-modal="true" aria-label="실습 성적표">' +
      '<div class="ivs-res-top">' +
        '<div class="ivs-ring ' + (r.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="34"/><circle class="fg" cx="42" cy="42" r="34" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="ivs-res-title"><div class="k">RNLOOM · 황금 프로토타입</div><h2>06 정맥 수액 주입</h2>' +
          '<p>' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + S.patient.age + '세) · ' + esc(S.rx.fluid) + ' ' + S.rx.vol + ' mL · ' + S.rx.hrs + '시간</p>' +
          '<span class="ivs-res-badge ' + (r.pass ? 'pass' : 'fail') + '">' + (r.pass ? '✓ 합격 (80점 이상)' : '재연습이 필요해요') + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="ivs-res-body">' +
        '<div class="ivs-res-stats">' +
          '<div><small>소요 시간</small><b>' + fmtTime(r.elapsed) + '</b></div>' +
          '<div><small>최고 점수</small><b>' + r.best + '점</b></div>' +
          '<div><small>감점 합계</small><b>−' + Math.max(0, 100 - pct) + '점</b></div>' +
        '</div>' +
        '<div class="ivs-res-sec"><div class="h">단계별 결과</div>';
    S.stepResult.forEach(function (sr, i) {
      var minus = sr.lost > 0;
      h += '<div class="ivs-res-step ' + (sr.done && !minus ? 'ok' : '') + '"><span class="n">' + (i + 1) + '</span><span class="t">' + esc(sr.tag) + '</span><span class="p' + (minus ? ' minus' : '') + '">' + (minus ? '−' + sr.lost + '점' : (sr.done ? '✓ 완료' : '미완료')) + '</span></div>';
    });
    h += '</div><div class="ivs-res-sec"><div class="h">감점 사유</div>';
    if (S.deductions.length) {
      S.deductions.forEach(function (d) {
        h += '<div class="ivs-res-err"><b>−' + d.pts + '점</b><span>' + esc(d.step) + ' · ' + esc(d.text) + '</span></div>';
      });
    } else h += '<div class="ivs-res-none">감점 없음 — 완벽해요! 🎉</div>';
    h += '</div></div>' +
      '<div class="ivs-res-ft"><button type="button" class="retry" data-act="ivs-retry">다시 연습하기</button><button type="button" class="exit" data-act="ivs-exit">나가기</button></div>' +
    '</div></div>';
    return h;
  }

  /* ═══════════════════════════════════════════════════════════════
     전체 페인트 · 라이브 동기화
     ═══════════════════════════════════════════════════════════════ */
  function paintAll() {
    if (!M || !S) return;
    M.root.setAttribute('data-phase', S.phase);
    M.root.setAttribute('data-step', S.phase === 'run' ? (STEPS[S.stepIdx] ? STEPS[S.stepIdx].id : '') : S.phase);
    paintHud(); paintProg(); paintScene(); paintTray(); paintCta(); paintFx();
    layoutFrame();
    M.lastClock = 0;
  }
  function syncLive() {
    if (!M || !S) return;
    if (S.phase !== 'run') return;
    var id = STEPS[S.stepIdx].id;
    if (id === 'puncture') updatePuncLive();
    else if (id === 'disinfect') updateDisLive();
    else if (id === 'fix') updateFixLive();
    else if (id === 'connect' || id === 'rate' || id === 'record') { updateChamberLive(); if (id === 'rate' || id === 'record') updateRateLive(); }
  }

  /* ═══════════════════════════════════════════════════════════════
     드롭(무대 위 아이템) → 단계별 조작
     ═══════════════════════════════════════════════════════════════ */
  function dropOnStage(uv, name) {
    if (!S || S.phase !== 'run') return;
    var id = STEPS[S.stepIdx].id;
    if (id === 'tourniquet' && !S.tour.placed) { if (name === '지혈대') { S.armed = '지혈대'; tryPlaceTourniquet(uv); } }
    else if (id === 'disinfect') { if (isSwabName(name)) { S.armed = name; toast('소독솜을 잡았어요 — 피부 위를 원을 그리며 문지르세요', 'ok'); paintTray(); disTouch(uv); } }
    else if (id === 'fix') { if (isDressName(name)) { S.armed = name; tryPlaceDressing(uv); } }
    else if (id === 'connect' && !S.conn.connected) { if (isTubeSetName(name)) { S.armed = name; tryConnect(uv); } }
    else if (id === 'rate') { toast('롤러클램프를 무대에서 위아래로 직접 끌어 조절하세요', 'info'); }
    else if (id === 'tourniquet' && S.tour.placed) { /* drag on vein not applicable */ }
  }

  function trayTap(i, el) {
    if (!S || S.phase !== 'run') return;
    var id = STEPS[S.stepIdx].id;
    var list = stepTrayItems(id); var it = list[i]; if (!it) return;
    if (it.act === 'ivs-emr') { toggleEmr(); return; }
    if (it.act === 'hint-wrist') { toast('입원팔찌의 성명·등록번호·생년월일을 눌러 EMR과 대조하세요', 'info'); return; }
    if (it.trap) {
      if (once('trap-' + id + '-' + i)) addErr('wrong-item', '부적절한 물품: ' + it.name + ' — ' + (it.msg || trapReason(it.name)), it.pts || 2);
      else toast(it.msg || '이 단계에 필요한 물품이 아니에요', 'info');
      return;
    }
    /* 올바른 물품: 무장/해제 */
    if (S.armed === it.name) { S.armed = null; toast('선택을 해제했어요', 'info'); }
    else {
      S.armed = it.name;
      if (id === 'tourniquet') {
        if (!S.tour.placed && it.name === '지혈대') toast('지혈대를 잡았어요 — 팔의 손목 12~15 cm 위를 눌러 주세요', 'ok');
        else if (!S.tour.placed && /카테터/.test(it.name)) toast('먼저 지혈대를 감아 정맥이 돋보이게 하세요', 'info');
        else if (S.tour.placed && /카테터/.test(it.name)) toast('정맥을 직접 눌러 천자 부위를 정하세요', 'info');
      } else if (id === 'disinfect' && isSwabName(it.name)) toast('소독솜을 잡았어요 — 파란 원 안을 원을 그리며 문지르세요', 'ok');
      else if (id === 'fix' && isDressName(it.name)) toast('드레싱을 잡았어요 — 천자 부위(허브)를 눌러 주세요', 'ok');
      else if (id === 'connect' && isTubeSetName(it.name)) toast('수액세트를 잡았어요 — 카테터 허브를 눌러 연결하세요', 'ok');
      else if (id === 'rate' && /롤러클램프/.test(it.name)) toast('롤러클램프를 무대에서 위아래로 직접 끌어 조절하세요', 'ok');
    }
    paintTray(); paintHud();
  }

  /* ═══════════════════════════════════════════════════════════════
     메인 루프
     ═══════════════════════════════════════════════════════════════ */
  function loop(now) {
    if (!M || M.dead) return;
    M.raf = requestAnimationFrame(loop);
    var dt = Math.min(0.05, Math.max(0.001, (now - (M.last || now)) / 1000));
    M.last = now; M.t = (M.t || 0) + dt;
    try {
      if (now - (M.lastClock || 0) > 400) { updateClock(); M.lastClock = now; }
      if (!S) return;
      /* 손위생 헹구기 진행 */
      if (S.hyg.open && S.hyg.phase === 'rinsehold') {
        var el = (now - (S.hyg.rinseT || now)) / 1300;
        var bar = $('ivs-hyg-rinsebar'); if (bar) bar.style.width = Math.min(100, el * 100) + '%';
        if (el >= 1) { S.hyg.phase = 'done'; completeHygiene(); return; }
      }
      if (S.phase !== 'run') return;
      var id = STEPS[S.stepIdx].id;
      if (id === 'disinfect' && S.dis.phase === 'dry' && !S.dis.done) {
        var p = (now - S.dis.dryStart) / 1400;
        var note = $('ivs-disnote'); if (note) note.textContent = '건조 중… ' + Math.max(0, Math.ceil((1 - p) * 1.4)) + '초';
        if (p >= 1) { S.dis.done = true; completeStep('소독 · 건조 완료'); return; }
      }
      if (id === 'connect' && S.conn.connected) {
        if (S.conn.filling) {
          S.conn.level += dt * 0.44;
          if (S.conn.level >= INFUSE.levelMaxHard) {
            S.conn.filling = false; S.conn.draining = true; S.conn.drainTo = 0; S.conn.drainSpeed = 0.9;
            var hit = $('ivs-chamberhit'); if (hit) hit.classList.remove('holding');
            if (once('overfill')) addErr('gfx', '점적통이 너무 찼어요 — 1/2~2/3만 채워요', 2);
            else toast('너무 찼어요! 다시 1/2 선에서 손을 떼세요', 'warn');
            var pill = $('ivs-fillpill'); if (pill) pill.textContent = '배출 중…';
          }
          updateChamberLive();
        } else if (S.conn.draining) {
          S.conn.level -= dt * (S.conn.drainSpeed || 0.9);
          if (S.conn.level <= 0.002) { S.conn.level = 0; S.conn.draining = false; var pill2 = $('ivs-fillpill'); if (pill2) pill2.textContent = '눌러서 채우기'; }
          updateChamberLive();
        }
      }
      if (id === 'rate') {
        var r = S.rate;
        if (r.gtt > 0) {
          r.dropT -= dt;
          if (r.dropT <= 0) { spawnDrop(); r.dropT = Math.max(r.dropT, -0.2) + 60 / r.gtt; }
          animateDrops(now);
        }
        var inR = r.gtt >= S.rx.range[0] && r.gtt <= S.rx.range[1];
        if (inR && !r.done) {
          r.inT += dt;
          if (r.inT >= 2.2) { r.done = true; completeStep('점적속도 ' + r.gtt + ' gtt/min 확인'); return; }
        } else if (!inR) r.inT = 0;
      }
    } catch (e) {
      if (!window.__ivsLoopErr) { window.__ivsLoopErr = String(e && e.stack || e); try { console.error('[NS_IVSIM loop]', e); } catch (_) {} }
    }
  }

  /* ═══════════════════════════════════════════════════════════════
     테스트 · 디버그 API
     ═══════════════════════════════════════════════════════════════ */
  function waveInfo() {
    if (!S) return null;
    var tip = (M && M.refs.frame) ? puncTip(S.punc.angle, S.punc.depth) : { v: 0, u: 0 };
    return {
      id: 6, name: '06 정맥 수액 주입', engine: 'ivsim', mode: 'ivsim', version: VERSION,
      phase: S.phase, stepIdx: S.stepIdx, stepId: S.phase === 'run' ? STEPS[S.stepIdx].id : S.phase, total: STEPS.length,
      score: S.score, errors: S.errors.slice(), deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, vitals: S.vitals, rx: S.rx, isOsce: S.isOsce,
      items: S.items.map(function (x) { return { name: x.name, ok: !!x.ok }; }),
      prep: { sel: Object.keys(S.prep.sel).map(Number), wrong: Object.keys(S.prep.wrong).map(Number), ready: prepReady() },
      hyg: { done: S.hyg.done, count: S.hyg.count, open: S.hyg.open, phase: S.hyg.phase, step: S.hyg.step, prog: S.hyg.prog, method: S.hyg.method },
      verify: { matched: Object.keys(S.verify.matched).filter(function (k) { return !!S.verify.matched[k]; }), all: verifyAll() },
      tour: { placed: S.tour.placed, cm: S.tour.cm, vein: S.tour.vein, released: S.tour.released },
      dis: { phase: S.dis.phase, cov: S.dis.cov, done: S.dis.done },
      punc: { angle: Math.round(S.punc.angle * 10) / 10, depthPct: Math.round(S.punc.depth / (SKIN.dMax * (frameBox() ? frameBox().w : 990)) * 100), d2Pct: Math.round((S.punc.d2 || 0) / (0.10 * (frameBox() ? frameBox().w : 990)) * 100), sub: S.punc.sub, flash: S.punc.flash, done: S.punc.done, tipV: Math.round(tip.v * 1000) / 1000 },
      fix: { placed: S.fix.placed, smooth: S.fix.smooth, done: S.fix.done },
      conn: { connected: S.conn.connected, phase: S.conn.phase, level: Math.round(S.conn.level * 1000) / 1000, filling: S.conn.filling, draining: S.conn.draining, done: S.conn.done },
      rate: { gtt: S.rate.gtt, inT: Math.round(S.rate.inT * 100) / 100, done: S.rate.done, target: S.rx.target, range: S.rx.range },
      record: { open: S.record.open, checks: Object.keys(S.record.checks).filter(function (k) { return S.record.checks[k]; }).length, resp: S.record.resp, ready: recordReady(), submitted: S.record.submitted },
      emrOpen: S.emrOpen, armed: S.armed, scene: sceneFor(), hygDone: S.hyg.done, delta: S.delta,
      steps: STEPS.map(function (s) { return s.id; }),
      stepResult: S.stepResult.map(function (s) { return { id: s.id, done: s.done, lost: s.lost }; })
    };
  }
  function jump(i) {
    if (!S) return;
    i = clamp(+i || 0, 0, STEPS.length - 1);
    S.phase = 'run'; S.startAt = S.startAt || Date.now();
    if (i >= 1) { S.hyg.done = true; if (!S.hyg.counted) { S.hyg.counted = true; S.hyg.count++; } }
    if (i >= 1) { S.verify.matched = { name: true, reg: true, birth: true }; }
    if (i >= 2) { S.tour = { placed: true, cm: 13.4, vein: 'cephalic', released: false }; }
    if (i >= 3) { S.tour = { placed: true, cm: 13.4, vein: 'cephalic', released: false }; }
    if (i >= 4) { S.punc = { angle: 15, depth: SKIN.dMax * 0.7 * 990, sub: 'advance', flash: 1, done: true, fx: 0.52, fy: 0.49, d2: 0.09 * 990 }; S.tour.released = true; }
    if (i >= 5) { S.fix = { placed: true, smooth: 1, done: true }; }
    if (i >= 6) { S.conn = { connected: true, phase: 'fill', level: 0.5, filling: false, draining: false, done: true, _switchT: null }; }
    if (i >= 7) { S.conn.level = 0.5; S.rate = { gtt: S.rx.target, inT: 0, done: true, dropT: 0, drops: [], applyN: 0 }; }
    if (i === 3) S.punc = { angle: 45, depth: 0, sub: 'insert', flash: 0, done: false };
    if (i === 2) { S.dis = { cov: 0, phase: 'idle', dryStart: 0, done: false, cells: {}, lastHint: 0 }; }
    if (i === 1) S.tour = { placed: false, cm: 0, vein: null, released: false };
    if (i === 4) S.fix = { placed: false, smooth: 0, done: false };
    if (i === 5) S.conn = { connected: false, phase: 'connect', level: 0, filling: false, draining: false, done: false, _switchT: null };
    if (i === 6) S.rate = { gtt: 0, inT: 0, done: false, dropT: 0, drops: [], applyN: 0 };
    if (i === 7) { S.record = { open: false, checks: {}, resp: '', note: '', submitted: false }; }
    S.stepIdx = i; S.armed = null; S.stepStartScore = S.score;
    if (i === 7) openRecord();
    paintAll(); layoutFrame();
  }
  function apiFrame() {
    var f = frameBox();
    return f ? { left: f.left, top: f.top, w: f.w, h: f.h, uv: function (u, v) { return { x: f.left + u * f.w, y: f.top + v * f.h }; } } : null;
  }

  window.NS_IVSIM = {
    version: VERSION, engine: 'ivsim', handles: handles, mount: mount, unmount: unmount,
    active: function () { return !!M; },
    debugInfo: waveInfo, jump: jump,
    api: {
      state: waveInfo, frame: apiFrame,
      consts: { ARM: ARM, SKIN: SKIN, INFUSE: INFUSE, PREP_SLOTS: PREP_SLOTS, HYG_REGIONS: HYG_REGIONS },
      openHygiene: openHygiene, setAngleDepth: function (a, d) { if (!S) return; S.punc.angle = clamp(a, 5, 60); S.punc.depth = clamp(d, 0, SKIN.dMax * frameBox().w); updatePuncLive(); },
      setGtt: function (g) { if (!S) return; S.rate.gtt = clamp(Math.round(g), 0, 60); updateRateLive(); },
      setLevel: function (l) { if (!S) return; S.conn.level = clamp(l, 0, 1); updateChamberLive(); },
      completeStep: completeStep, finish: finishRun
    }
  };
})();
