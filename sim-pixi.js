/* ══════════════════════════════════════════════════════════════════════════
   Rnloom v2.5.0 — 시뮬레이터 엔진 (PixiJS 2D 게임 엔진 · 널스킷 스타일 가로 풀스크린)
   ─ 백지 재구축: 기존 sim3d-engine.js / sim3d.css(누적 땜질 레이아웃) 완전 폐기.
   ─ 구조: 100dvh 무대(PixiJS) + 상단 1줄 HUD + 우측 단일 물품 트레이 + 하단 플로팅 칩
           + 필요할 때만 뜨는 중앙 대화 팝업 · 도킹형 EMR 패널 · 손위생 6단계
   ─ 데이터: NS_GFX(단계) · NS_SIM23(장면·부위·트레이·대화) · NS_SIM24_DATA(환자·손위생·5R)
             · assets/sim/*.webp(일러스트 배경 43종) · assets/sim/tools/*.webp(2D 메디컬 물품 30종)
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var VERSION = '2.32.0';
  var D = window.NS_SIM24_DATA || {};
  var D25 = window.NS_SIM25_DATA || {};
  var S23 = window.NS_SIM23 || {};
  var HYG_CFG = D.hygiene || {};
  var HYG_STEPS = HYG_CFG.steps || [
    '손바닥과 손바닥을 마주 대고 문지르기', '손등과 손바닥을 마주 대고 문지르기', '손바닥을 마주 대고 손깍지 끼고 문지르기',
    '손가락을 마주 잡고 문지르기', '엄지손가락을 다른 편 손바닥으로 돌려주며 문지르기', '손가락 끝을 반대편 손바닥에 놓고 문지르기'
  ];
  var RIGHTS = D.rights || ['대상자 확인', '대상자 확인', '약물 확인', '용량 확인', '투여경로 확인', '투여 시간 확인'];
  var BG_ASPECT = 990 / 605;
  var TOOL_DIR = 'assets/sim/tools/';

  /* ─────────────── 유틸 ─────────────── */
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function fmtTime(sec) { sec = Math.max(0, Math.round(sec)); return pad2(Math.floor(sec / 60)) + ':' + pad2(sec % 60); }
  function nowMs() { return Date.now(); }
  function shuffle(arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clone(o) { return JSON.parse(JSON.stringify(o == null ? null : o)); }
  function stripMark(t) { return String(t == null ? '' : t).replace(/^[⚠✓✔]\s*/, ''); }

  /* ─────────────── 물품 이름 → 2D 메디컬 스프라이트 종류 ─────────────── */
  var ITEM_RULES = [
    [/인슐린 펜|펜 주사/, 'pen'],
    [/혈당측정기|혈당\s*검사지|채혈기|채혈침|란셋/, 'glucometer'],
    [/산소포화|Pulse oximeter|맥박산소/, 'pulseox'],
    [/산소마스크|비강\s*캐뉼라|산소\s*마스크|산소유량계|Wall O2|산소\s*$/, 'o2mask'],
    [/수액세트|수혈세트|롤러클램프|점적통|연장관|수액걸대|조절기|튜브|기도기|OPA|유지기/, 'tubing'],
    [/수액|수액백|혈액제제|농축적혈구|PRC|생리식염수|0\.9% NS|5% DW|하트만|포도당|영양액|IV PCA/, 'ivbag'],
    [/주사기|주사침|주사바늘|바늘|앰플|주사용|증류수/, 'syringe'],
    [/알코올\s*솜|소독솜|클로르헥시딘\s*소독솜|소독\s*솜/, 'swab'],
    [/지혈대|토니켓/, 'tourniquet'],
    [/혈관\s*카테터|말초정맥관|정맥\s*카테터|angiocath|IV\s*카테터/i, 'iv_catheter'],
    [/카테터|도뇨관|비위관|직장튜브|흡인\s*카테터|L-tube|유치도뇨|단순도뇨|흡인\s*세트/, 'catheter'],
    [/투명.*드레싱|투명\s*필름|폴리우레탄|드레싱|반창고|테이프|고정끈|전극/, 'dressing'],
    [/마스크/, 'mask'],
    [/장갑|보호장구|고글|가운|치료복|에이프런|모자|캡\b/, 'gloves'],
    [/손소독제|알코올\s*젤|손\s*소독\s*겔/, 'gelbottle'],
    [/소독제|소독\s*캡|약병|약통|바이알|약물|유리병|수은\s*체온계 아니오/, 'bottle'],
    [/간호기록지|기록지|차트|기록|간호정보조사지|안내지|낙상위험도/, 'chart'],
    [/투약카드|처방|카드|라벨|시험지|pH|검사지/, 'card'],
    [/거즈|솜/, 'gauze'],
    [/스포이드|점적기|드롭/, 'dropper'],
    [/체온계|검온계/, 'thermometer'],
    [/커프|혈압계|벌브/, 'cuff'],
    [/청진기/, 'stethoscope'],
    [/가위|핀셋|겸자|제모기|면도칼/, 'scissors'],
    [/물컵|컵|음료수|우유|물티슈/, 'cup'],
    [/휴지|티슈|화장지|종이수건|수건/, 'tissue'],
    [/AED|제세동|Ambu|백마스크|심폐소생/, 'aed'],
    [/쟁반|곡반|소변기|측정컵|용기|주머니|집|수집|배액통|드레싱\s*세트/, 'basin'],
    [/시계|타이머|스마트폰/, 'watch'],
    [/방수포|담요|베개|기저귀/, 'drape'],
    [/인슐린\s*약병|인슐린/, 'bottle']
  ];
  function itemKind(name) {
    var s = String(name || '');
    for (var i = 0; i < ITEM_RULES.length; i++) { try { if (ITEM_RULES[i][0].test(s)) return ITEM_RULES[i][1]; } catch (e) {} }
    return 'bottle';
  }
  function itemIcon(name) { return TOOL_DIR + itemKind(name) + '.webp'; }
  var TOOL_ANCHORS = {
    syringe: { tipX: 0.9375, tipY: 0.05, axis: -37.4 * Math.PI / 180 },
    tubing: { chamberX: 0.494, chamberTop: 0.17, chamberBot: 0.365, clampX: 0.5, clampY: 0.63 }
  };

  /* ─────────────── 상태 ─────────────── */
  var M = null;   // 마운트 컨텍스트
  var S = null;   // 시뮬레이션 상태(마운트 간 유지)
  var HL = { active: false, kind: '' }; // 누르고 있기 진행 상태
  var DR = null;  // 캔버스 드래그 상태
  var DOMD = null; // DOM(트레이·물품·폐기물) 드래그 상태

  function curStep() { return S && S.steps ? S.steps[S.stepIdx] : null; }
  function curGfx() { return S ? S.gfx : {}; }
  function trayCount() { return S ? Object.keys(S.tray).filter(function (k) { return S.tray[k]; }).length : 0; }
  function medFields() { return (S.med && S.med.fields) ? S.med.fields : []; }
  function patientName() { return (S.patient && S.patient.name) || '대상자'; }
  function patientSay(text) { if (!S) return; S.log.push({ who: 'patient', text: text }); if (S.log.length > 40) S.log.shift(); S.lastSay = text; }
  function nurseSay(text) { if (!S) return; S.log.push({ who: 'nurse', text: text }); if (S.log.length > 40) S.log.shift(); }
  function check(key, state) { for (var i = 0; i < S.checklist.length; i++) if (S.checklist[i].k === key) { S.checklist[i].state = state; return; } }
  function hygReason() {
    if (!S) return '손위생 누락 (−2점)';
    var labLike = { id: S.id, hygAfter: S.hygAfter };
    if (S23.hygReason) return S23.hygReason(labLike, S.phase, curStep());
    return '손위생 누락 (−2점)';
  }
  function synthPatient(boot) {
    if (boot.patient) return boot.patient;
    var pr = (D.patientDefaults && D.patientDefaults[boot.skillId]) || { dx: '간호 술기 실습', vitals: { sys: 118, dia: 76, hr: 76, rr: 18, bt: 36.7, spo2: 98 } };
    var fields = (boot.med && boot.med.fields) || [];
    var reg = (String(fields[0] || '').match(/\d{6,}/) || ['20261201'])[0];
    var nm = String(fields[1] || '').replace(/^대상자명\s*/, '') || '김OO';
    return {
      name: nm.replace(/OO$/, '하늘'), sex: 'F', age: boot.skillId === 28 ? 0 : 54,
      room: '내과병동 3병동 305호', regNo: reg, allergy: '없음', dx: pr.dx, ageGroup: boot.skillId === 28 ? 'newborn' : 'adult', vitals: pr.vitals
    };
  }
  function synthVitals(boot, patient) {
    if (boot.vitals) return boot.vitals;
    if (patient && patient.vitals) return patient.vitals;
    var pr = (D.patientDefaults && D.patientDefaults[boot.skillId]) || {};
    return pr.vitals || { sys: 118, dia: 76, hr: 76, rr: 18, bt: 36.7, spo2: 98 };
  }
  function buildState(boot) {
    var patient = synthPatient(boot);
    /* v2.5.0 — 연습 모드: 객관식/순서/수치 팝업 단계 제거, 100% 무대 직접 조작 단계만 진행
       v2.5.2 — OSCE 실전 모의시험도 동일하게 choice/num/order/rx 객관식 카드를 100% 제거하고
                실습(무대 직접 조작) + EMR·환자 대화 판단으로만 진행 */
    var stAir = clone(boot.steps || []);
    stAir = stAir.filter(function (x) { return ['choice', 'num', 'order', 'rx'].indexOf(x.type) === -1; });
    var s = {
      id: boot.skillId, name: boot.skillName || '', isOsce: !!boot.isOsce, osceCaseId: boot.caseId || '',
      steps: stAir, total: stAir.length, items: clone(boot.items || []),
      rxText: boot.rxText || '', med: boot.med || null, fluid: (boot.med && boot.med.fluid) || null,
      patient: patient, vitals: synthVitals(boot, patient),
      phase: 'prep', stepIdx: 0, graded: false, pick: null, picks: {}, numVal: '',
      order: [], orderPool: [], tray: {}, trayOrder: [], wrong: {}, wrongOrder: [],
      fluidChecked: {}, fluidOpen: null, fluidDone: {},
      rxDone: {}, rxChecked: !boot.med, rxOpen: false, emrOpen: false,
      score: 100, errors: [], checklist: [], log: [], startAt: nowMs(), done: false, result: null,
      msg: null, delta: 0, deltaAt: 0, deltaT: null, _toastT: null,
      hygiene: false, hygDeducted: false, hygCount: 0, hygAfter: false, orderErrors: [], hygWrongN: 0,
      hyg: { open: false, method: null, phase: 'idle', prog: 0, pumped: 0, step: 0, rubP: 0, rinseP: 0, order: null, msg: '', wrong: 0, dryEnd: 0, _rubDown: false, _rubHold: false, _holding: false, _lastUV: null, _warnAt: 0 },
      gfx: {}, app: {}, simDlg: null, simDlgSeen: {}, simTrayUsed: {}, simIdDone: {},
      lastSay: boot.isOsce && boot.osceCase ? (boot.osceCase.complaint || '간호사 선생님, 오늘 제가 받을 처치는 뭔가요?') : '간호사 선생님, 오늘 제가 받을 처치는 뭔가요?',
      layer: 'main', recordOpen: false, recordChecks: {}, recordResp: '', recordDose: '', recordNote: '', bubble: null, _bubbleT: null,
      _dlgCloseT: null, _autoPrepT: null, _finished: false
    };
    s.checklist.push({ k: 'hyg', t: '손위생 수행', state: 'todo' });
    if (s.med) s.checklist.push({ k: 'rx', t: '처방(투약카드) 6항목 확인', state: 'todo' });
    s.steps.forEach(function (st, i) { s.checklist.push({ k: 's' + i, t: st.tag || ('단계 ' + (i + 1)), state: 'todo' }); });
    s.log.push({ who: 'patient', text: s.lastSay });
    s.log.push({ who: 'nurse', text: (s.med ? '투약카드를 확인한 뒤 손위생을 하고 물품을 준비하겠습니다.' : '처방을 확인한 뒤 손위생을 하고 물품을 준비하겠습니다.') });
    s.simDlg = null;
    applyCaseSteps(s, boot);
    return s;
  }

  /* v2.5.2 — OSCE 케이스별 처방을 실습 단계에 자동 연동 (6번 수액 점적속도 · 4번 바이알 단위 · 22번 펜 · 혈당 수치) */
  function applyCaseSteps(s, boot) {
    if (!s || !s.isOsce) return;
    var txt = String(boot.rxText || '');
    var fields = (boot.med && boot.med.fields) || [];
    var all = txt + ' ' + fields.join(' ');
    for (var i = 0; i < s.steps.length; i++) {
      var st = s.steps[i];
      if (s.id === 6 && st.type === 'slider' && st.variant === 'drip') {
        var mv = all.match(/(\d[\d,]*)\s*mL/), mh = all.match(/\((\d+(?:\.\d+)?)\s*시간\)/), mf = all.match(/(\d+)\s*gtt\/mL/);
        if (!mh) mh = all.match(/(\d+(?:\.\d+)?)\s*시간/);
        if (mv && mh && mf) {
          var vol = +mv[1].replace(/,/g, ''), hrs = +mh[1], df = +mf[1];
          var gtt = vol * df / (hrs * 60); var r = Math.max(1, Math.round(gtt));
          st.min = 0; st.max = Math.max(40, Math.ceil(gtt * 1.8 / 5) * 5); st.step = 1; st.target = [Math.max(1, r - 1), r + 1]; st.unit = 'gtt/min';
          var fluidName = (boot.med && boot.med.fluid && boot.med.fluid.name) || '수액';
          fluidName = String(fluidName).replace(/\s*수액백$/, '').replace(/\s*\d[\d,]*\s*mL\s*$/, '').trim();
          if (!fluidName) fluidName = '수액';
          st.q = fluidName + ' ' + vol + 'mL를 ' + hrs + '시간 동안 ' + df + 'gtt/mL 수액세트로 정맥주입할 때 분당 점적속도(gtt/min)를 맞추세요.';
          st.fb = '(' + vol + ' mL × ' + df + ' gtt/mL) ÷ (' + hrs + '시간 × 60분) ≈ ' + gtt.toFixed(1) + ' → ' + r + ' gtt/min입니다. 처방 용량·시간·점적계수로 계산해 롤러 클램프를 조절합니다.';
        }
      }
      if (s.id === 4 && st.type === 'draw') {
        var mm = all.match(/(\d+(?:\.\d+)?)\s*단위/);
        if (mm) { var dose = +mm[1]; st.dose = dose; st.unit = '단위'; st.stepV = 1; st.fmt = 0; st.max = Math.max(20, dose + 12); }
        else if ((mm = all.match(/([\d,]+)\s*IU/i))) {
          var du = +mm[1].replace(/,/g, ''); st.dose = du; st.unit = 'IU'; st.stepV = Math.max(10, Math.round(du / 20 / 10) * 10); st.fmt = 0; st.max = du + Math.max(400, du / 2);
        } else if ((mm = all.match(/(\d+(?:\.\d+)?)\s*mL/))) {
          var dm = +mm[1]; st.dose = dm; st.unit = 'mL'; st.stepV = 0.05; st.fmt = 2; st.max = Math.max(1, dm * 2);
        }
        st.q = '처방된 용량(' + st.dose + ' ' + st.unit + ')을 정확히 흡인하세요. 바이알을 거꾸로 들고 주사기 피스톤을 아래로 당깁니다.';
        st.fb = '처방 용량 ' + st.dose + ' ' + st.unit + '을 정확히 흡인했습니다. 공기 방울을 제거하고 5R을 소리 내어 대조한 뒤 주입합니다.';
      }
      if (s.id === 22 && st.type === 'slider' && /인슐린\s*펜/.test(st.tag || '') && /용량/.test(st.tag || '')) {
        var mp = all.match(/(\d+(?:\.\d+)?)\s*단위/); var dp = mp ? +mp[1] : 10;
        st.min = 0; st.max = Math.max(30, dp + 20); st.step = 1; st.target = [dp, dp];
        st.q = '인슐린 펜 처방이 "RI ' + dp + '단위 피하주사"입니다. 펜 다이얼을 돌려 용량 창을 ' + dp + '단위에 맞추세요.';
        st.fb = '인슐린은 고위험 약물로 처방 용량(' + dp + '단위)을 펜 용량 창에서 소리 내어 확인한 뒤 복부에 주사합니다.';
      }
      if (st.type === 'meter') {
        var mg = all.match(/혈당\s*(\d+)\s*mg\/dL/i);
        if (mg) st.value = +mg[1];
        st.fb = '혈당 ' + st.value + ' mg/dL — 손끝 측면 채혈 후 첫 방울을 닦고 두 번째 방울을 검사지 홈에 대면 측정됩니다. 결과는 기록하고 식후·식전 인슐린 용량 결정과 저·고혈당 보고 기준에 반영합니다.';
      }
    }
  }

  /* ─────────────── 실시간 환자 대화 ─────────────── */
  function dialogSet(s, phase, step) {
    if (!s) return;
    var d = S23.dialogueFor ? S23.dialogueFor(s.id, phase, step) : null;
    if (!d || s.simDlgSeen[d._uid]) { s.simDlg = null; return; }
    s.simDlgSeen[d._uid] = 1;
    s.simDlg = {
      uid: d._uid, who: d.who || '환자', say: d.say, at: phase === 'prep' ? 'prep' : ((step && step.tag) || ''),
      opts: d.opts.map(function (o) { return { t: o[0], ok: !!o[1], react: o[2] || '', fb: o[3] || '' }; }),
      answered: false, pick: null, ok: null, fb: '', react: ''
    };
  }
  function sayBubble(who, text) {
    if (!S || !M) return;
    S.bubble = { who: who || '환자', text: text || '' };
    if (S._bubbleT) clearTimeout(S._bubbleT);
    var ref = S.bubble;
    S._bubbleT = setTimeout(function () { if (S && S.bubble === ref) { S.bubble = null; if (M) paintDlg(); } }, 2800);
    paintDlg();
  }
  function dialogPick(i) {
    var d = S && S.simDlg; if (!d || d.answered) return;
    var o = d.opts[i]; if (!o) return;
    d.answered = true; d.pick = i; d.ok = !!o.ok; d.fb = o.fb; d.react = o.react;
    nurseSay(o.t); if (o.react) patientSay(o.react);
    if (!o.ok) {
      addError('scenario', '비치료적 의사소통: ' + o.t, 2, { item: '환자 응대 오류', category: '시나리오 판단', stage: '실시간 환자 대화' });
      toast('부적절한 응대 · −2점', 'warn', o.fb);
    } else toast('적절한 응대', 'ok', o.fb);
    paintDlg(); paintHud();
    if (S._dlgCloseT) clearTimeout(S._dlgCloseT);
    S._dlgCloseT = setTimeout(function () { if (S && S.simDlg && S.simDlg.uid === d.uid) { S.simDlg = null; if (M) { paintDlg(); paintToast(); paintVitals(); paintHud(); } } }, 1400);
  }
  function dialogClose() { if (!S || !S.simDlg) return; if (S._dlgCloseT) clearTimeout(S._dlgCloseT); S.simDlg = null; paintDlg(); paintToast(); paintVitals(); }

  /* ─────────────── 점수·오류·토스트 ─────────────── */
  function addError(kind, text, pts, meta) {
    meta = meta || {};
    var step = S.phase === 'run' ? curStep() : null;
    var cat = meta.category || (kind === 'hygiene' ? '손위생' : kind === 'emergency' ? '시나리오 상황 대응' : (kind === 'wrong-item' || kind === 'missing-item' || kind === 'rx' || kind === 'fluid') ? '물품·처방 확인' : kind === 'scenario' ? '시나리오 판단' : kind === 'report' ? '보고·기록' : '술기 수행');
    var item = meta.item || (step && step.tag) || cat;
    var stage = meta.stage || (S.phase === 'prep' ? '물품 준비' : ('STEP ' + (S.stepIdx + 1) + (step && step.tag ? ' · ' + step.tag : '')));
    S.errors.push({ kind: kind, text: text, pts: pts, item: item, points: pts, reason: text, stage: stage, category: cat, dedItem: meta.dedItem || '' });
    S.score = Math.max(0, S.score - pts);
    S.delta = -pts; S.deltaAt = nowMs();
    if (S.deltaT) clearTimeout(S.deltaT);
    var ts = S.deltaAt;
    S.deltaT = setTimeout(function () { if (S && S.deltaAt === ts) { S.delta = 0; if (M) paintHud(); } }, 4200);
    paintHud();
  }
  function toast(text, kind, detail) {
    if (!S) return;
    S.msg = { text: stripMark(text), detail: detail || '', kind: kind || 'info' };
    paintToast();
    if (S._toastT) clearTimeout(S._toastT);
    var ref = S.msg;
    S._toastT = setTimeout(function () { if (S && S.msg === ref) { S.msg = null; paintToast(); } }, 3400);
  }
  function labTouch(what) {
    if (!S) return false;
    if (S.hygiene) return true;
    if (!S.hygDeducted) {
      S.hygDeducted = true;
      var hReason = hygReason();
      var clean = hReason.replace(/\s*\(−2점\)\s*$/, '');
      addError('hygiene', clean + ' — ' + what + ' 접촉', 2, { item: '손위생 누락', stage: '손위생', category: '손위생' });
      check('hyg', 'fail');
      toast(clean + ' · −2점', 'warn', what + '을(를) 만지기 전에 상단의 ‘손소독제’(또는 ‘물과 비누’)로 손위생을 먼저 해요.');
      paintHud();
    }
    return false;
  }

  /* ═══════════════════════════════════════════════════════════════
     레이아웃 (배경 이미지 ↔ 무대 좌표)
     ═══════════════════════════════════════════════════════════════ */
  function stageSize() {
    var st = M && M.refs && M.refs.stage;
    return { w: st ? Math.max(1, st.clientWidth) : 1024, h: st ? Math.max(1, st.clientHeight) : 700 };
  }
  function trayW() { var sz = stageSize(); return sz.h <= 460 ? 148 : (sz.w < sz.h ? 164 : 184); }
  /* 배경 배치: 비율이 비슷하면 cover(풀블리드), 크게 다르면 contain + 블러 배경 */
  function bgLayout(name) {
    var sz = stageSize(); var A = BG_ASPECT; var zoom = 1;
    if (S && S.hyg.open && name === (HYG_CFG.image || 'handwash_hands')) zoom = HYG_CFG.zoom || 1.3;
    /* v2.5.2 — 바이알 흡인·관장 피스톤은 하단 반응 칩과 겹치지 않도록 아래 44px을 비워 두고 맞춘다 */
    if (name === 'insulin_vial' || name === 'enema_anatomy') {
      var availH = Math.max(120, sz.h - 44); var sc2 = Math.min(sz.w / A, availH); var w2 = A * sc2, h2 = sc2;
      var covSc = Math.max(sz.w / A, sz.h); var cw = A * covSc, ch = covSc;
      return { contain: false, x: (sz.w - w2) / 2, y: 0, w: w2, h: h2, aspect: A, zoom: 1, cov: { x: (sz.w - cw) / 2, y: (sz.h - ch) / 2, w: cw, h: ch } };
    }
    var ratio = (sz.w / sz.h) / A;
    var contain = zoom > 1 || ratio > 1.22 || ratio < 0.82;
    var sc = contain ? Math.min(sz.w / A, sz.h) * zoom : Math.max(sz.w / A, sz.h);
    var w = A * sc, h = sc;
    return { contain: contain, x: (sz.w - w) / 2, y: (sz.h - h) / 2, w: w, h: h, aspect: A, zoom: zoom,
      // 추가: 화면이 넓으면(contain) 좌우 블러 채움, 좁으면 상하 채움
      cov: { x: (sz.w - Math.max(sz.w / A, sz.h) * A) / 2, y: (sz.h - Math.max(sz.w / A, sz.h)) / 2, w: Math.max(sz.w / A, sz.h) * A, h: Math.max(sz.w / A, sz.h) } };
  }
  function bgPt(u, v) { var L = bgLayout(curBgName()); return { x: L.x + u * L.w, y: L.y + v * L.h }; }
  function hygLayout() { var sz = stageSize(); var A = HYG_CFG.imageAspect || BG_ASPECT; var sc = Math.min(sz.w / A, sz.h) * (HYG_CFG.zoom || 1.3); var w = A * sc, h = sc; return { x: (sz.w - w) / 2, y: (sz.h - h) / 2, w: w, h: h }; }
  function hygFromImgUV(iu, iv) { var L = hygLayout(); var sz = stageSize(); return { x: L.x + iu * L.w, y: L.y + iv * L.h, u: (L.x + iu * L.w) / sz.w, v: (L.y + iv * L.h) / sz.h, sw: L.w / sz.w, sh: L.h / sz.h }; }
  function imgFromStageUV(u, v) { var L = hygLayout(); var sz = stageSize(); return { u: (u * sz.w - L.x) / L.w, v: (v * sz.h - L.y) / L.h }; }

  function curBgName() {
    if (!S) return 'bed';
    if (S.hyg.open) return (HYG_CFG.image || 'handwash_hands');
    if (S.phase === 'prep') return 'prep_table';
    if (S.phase === 'done') return (S23.defaultScene && S23.defaultScene[S.id]) || 'bed';
    var step = curStep(); if (!step) return 'bed';
    if (step.type === 'meter') return 'finger';
    if (step.type === 'draw') return 'insulin_vial';
    if (step.type === 'piston') return 'enema_anatomy';
    if (step.type === 'hotspot') {
      var stages = step.stages || [step]; var stt = stages[S.gfx.stage || 0] || stages[stages.length - 1];
      return (stt && (stt.scene || step.scene)) || 'bed';
    }
    if (S23.bgFor) return S23.bgFor(S.id, step);
    return (step && step.scene) || 'bed';
  }
  var ANGLE_UV = D25.angleUV || { im: [0.62, 0.35], sc: [0.62, 0.35], id: [0.58, 0.345], iv: [0.56, 0.35], cath: [0.385, 0.585] };
  function curAnchorUV() {
    if (!S) return [0.5, 0.5];
    if (S.hyg.open) return S.hyg.method === 'gel' ? [0.72, 0.36] : [0.5, 0.52];
    if (S.phase === 'prep') return [0.55, 0.5];
    var st = curStep(); if (!st) return [0.5, 0.5];
    if (st.type === 'angle') return ANGLE_UV[st.mode] || [0.55, 0.30];
    if (isPenDial(st)) return (D25.penAnchor || [0.70, 0.68]);
    if (st.type === 'meter') return (D25.anchorUV && D25.anchorUV.meter) || [0.257, 0.762];
    if (st.type === 'draw') return (D25.anchorUV && D25.anchorUV.draw) || [0.323, 0.585];
    if (st.type === 'piston') return (D25.anchorUV && D25.anchorUV.piston) || [0.48, 0.79];
    if (st.type === 'hold' && st.variant === 'cpr') return (D25.anchorUV && D25.anchorUV.cpr_hands) || [0.39, 0.60];
    if (st.type === 'slider' && st.variant === 'bed') return [0.5, 0.58];
    if (st.type === 'vitals_thermo') return S.id === 28 ? ((D25.anchorUV && D25.anchorUV.newborn) || [0.42, 0.50]) : ((D25.anchorUV && D25.anchorUV.thermo_axilla) || [0.52, 0.42]);
    if (st.type === 'gauge_bp') return D25.bpDial || [0.425, 0.36];
    if (st.type === 'drape') return D25.drapeUV || [0.46, 0.54];
    if (st.type === 'disinfect') return (D25.anchorUV && D25.anchorUV.disinfect_skin) || [0.50, 0.54];
    var bn = curBgName();
    if (D25.anchorUV && D25.anchorUV[bn]) return D25.anchorUV[bn];
    if (D.anchors && D.anchors[bn]) return D.anchors[bn];
    return [0.55, 0.5];
  }
  function anchorPx() { var uv = curAnchorUV(); return bgPt(uv[0], uv[1]); }
  function resolveZones(step, stt) {
    if (!stt) return [];
    var sc = (stt.scene || (step && step.scene)) || '';
    var ov = (D25.zoneOverrides && D25.zoneOverrides[sc]) || null;
    var fr = (D25.sceneFrame && D25.sceneFrame[sc]) || null;
    return (stt.zones || []).map(function (z) {
      if (ov && ov[z.label]) { var o = ov[z.label]; return { x: o[0], y: o[1], r: o[2], ok: !!z.ok, label: z.label, fb: z.fb || '' }; }
      if (fr) { var k = Math.sqrt(fr[2] * fr[3]); return { x: fr[0] + (z.x - 180) * fr[2], y: fr[1] + (z.y - 110) * fr[3], r: z.r * k, ok: !!z.ok, label: z.label, fb: z.fb || '' }; }
      return z;
    });
  }

  /* 준비 테이블 아이템 그리드 (무대 px) */
  function prepLayout() {
    var sz = stageSize(); var W = sz.w, H = sz.h; var tw = trayW();
    var L = bgLayout('prep_table');
    var UV = D25.cartSlots || [[0.3, 0.236, 0.82], [0.353, 0.228, 0.82], [0.405, 0.22, 0.82], [0.458, 0.213, 0.82], [0.51, 0.205, 0.82], [0.563, 0.197, 0.82], [0.615, 0.19, 0.82], [0.37, 0.39, 1], [0.42, 0.38, 1], [0.47, 0.369, 1], [0.52, 0.359, 1], [0.57, 0.348, 1], [0.62, 0.337, 1], [0.67, 0.327, 1]];
    var base = Math.min(W * 0.088, H * 0.135, 104); base = Math.max(40, base);
    var slots = UV.map(function (c) { return { x: L.x + c[0] * L.w, y: L.y + c[1] * L.h, size: base * (c[2] || 1) }; });
    return { slots: slots, icon: base, area: { x0: L.x, x1: L.x + L.w, y0: L.y, y1: L.y + L.h }, trayW: tw, bg: L };
  }

  /* ═══════════════════════════════════════════════════════════════
     손위생 (6단계 순서 문지르기 + 디스펜서 펌핑 / 흐르는 물 헹굼)
     ═══════════════════════════════════════════════════════════════ */
  function hygRegions() { return HYG_CFG.regions || []; }
  function hygRegionAtStage(x, y) {
    var r = M.refs.stage.getBoundingClientRect();
    var uv = { u: clamp((x - r.left) / Math.max(1, r.width), 0, 1), v: clamp((y - r.top) / Math.max(1, r.height), 0, 1) };
    var im = imgFromStageUV(uv.u, uv.v); var reg = hygRegions(); var best = -1, bestD = 1.0;
    for (var si = 0; si < reg.length; si++) {
      var zones = reg[si];
      for (var z = 0; z < zones.length; z++) { var zn = zones[z]; var dx = (im.u - zn[0]) / zn[2], dy = (im.v - zn[1]) / zn[3]; var d = dx * dx + dy * dy; if (d <= bestD) { bestD = d; best = si; } }
    }
    return best;
  }
  function openHygiene(method) {
    if (!S || S.done) return;
    S.hyg = { open: true, method: method === 'soap' ? 'soap' : 'gel', phase: method === 'soap' ? 'rub' : 'pump', step: 0, rubP: 0, rinseP: 0, prog: 0, pumped: 0,
      msg: '', wrong: 0, _warnAt: 0, _rubDown: false, _rubHold: false, _holding: false, _lastUV: null };
    S.simDlg = null;
    refreshAll(true);
  }
  function closeHygiene() { if (!S) return; S.hyg.open = false; S.hyg.phase = 'idle'; refreshAll(true); }
  function hygPump() {
    if (!S || !S.hyg.open || S.hyg.method !== 'gel') return;
    if (S.hyg.phase === 'pump') {
      S.hyg.pumped++;
      pixiBurst('gel', 0.5, 0.56, 10, 0x9be7c4);
      S.hyg.phase = 'rub'; S.hyg.step = 0; S.hyg.rubP = 0; S.hyg.prog = 0; S.hyg.msg = '① 손바닥과 손바닥을 마주 대고 문질러 주세요.';
      refreshAll(true);
    } else if (S.hyg.phase === 'rub') {
      hygTouchRegion(S.hyg.step || 0, 0.06);
    }
  }
  function hygTouchRegion(stepIdx, amount) {
    if (!S || !S.hyg.open || S.hyg.phase !== 'rub') return;
    var hy = S.hyg; var cur = hy.step || 0;
    if (stepIdx === cur) {
      hy.rubP = clamp((hy.rubP || 0) + (amount || 0), 0, 1);
      var need = (hy.method === 'soap' ? (HYG_CFG.soapRubNeed || 300) : (HYG_CFG.gelRubNeed || 270));
      hy.prog = (hy.method === 'soap') ? ((cur + hy.rubP) / 7) : ((cur + hy.rubP) / 6);
      if (amount > 0.01 && Math.random() < 0.5) { var p0 = hygRegionPx(cur); pixiBurst('foam', p0.u, p0.v, 3, 0xe6fbff); }
      if (hy.rubP >= 0.999) {
        hy.step = cur + 1; hy.rubP = 0;
        var p1 = hygRegionPx(cur); pixiBurst('foam', p1.u, p1.v, 12, 0xe6fbff);
        hy.prog = (hy.method === 'soap') ? (hy.step / 7) : (hy.step / 6);
        if (hy.step >= 6) {
          if (hy.method === 'soap') { hy.phase = 'rinse'; hy.rinseP = 0; hy.prog = 6 / 7; hy.msg = '⑦ 흐르는 물에 거품을 충분히 헹구세요.'; refreshAll(true); }
          else { hygieneComplete('gel'); }
        } else {
          hy.msg = ['① 손바닥과 손바닥을 마주 대고 문지르기', '② 손등과 손바닥을 마주 대고 문지르기', '③ 손바닥을 마주 대고 손깍지 끼고 문지르기', '④ 손가락을 마주 잡고 문지르기', '⑤ 엄지손가락을 다른 편 손바닥으로 돌려주며 문지르기', '⑥ 손가락 끝을 반대편 손바닥에 놓고 문지르기'][hy.step];
          refreshAll(true);
        }
        return;
      }
      liveHyg();
      return;
    }
    if (stepIdx > cur) {
      var now = nowMs();
      if (now - (hy._warnAt || 0) < 800) return;
      hy._warnAt = now;
      S.orderErrors.push({ before: cur + 1, tried: stepIdx + 1, at: now });
      S.hygWrongN++; hy.wrong++;
      if (S.orderErrors.length <= 3) { S.score = Math.max(0, S.score - 2); S.delta = -2; S.deltaAt = now; paintHud(); }
      hy.msg = '순서 오류 — 차례대로 ' + (cur + 1) + '단계부터 문질러 주세요.';
      toast('손 씻기 순서 오류 · ' + (S.orderErrors.length <= 3 ? '−2점' : '주의'), 'warn', '지금은 ' + (cur + 1) + '단계(' + HYG_STEPS[cur] + ')를 먼저 문질러 주세요.');
      liveHyg(); paintHud();
      var ps = hygRegionPx(stepIdx); pixiBurst('wrong', ps.u, ps.v, 8, 0xff8a8a);
    }
  }
  function hygRegionPx(stepIdx) {
    var reg = hygRegions()[stepIdx]; if (!reg || !reg.length) return { u: 0.5, v: 0.5, x: 0, y: 0 };
    var z = reg[0]; var p = hygFromImgUV(z[0], z[1]);
    return { u: p.u, v: p.v, x: p.x, y: p.y };
  }
  function hygRub(delta) { if (!S || !S.hyg.open || S.hyg.phase !== 'rub') return; hygTouchRegion(S.hyg.step || 0, delta); }
  function hygStepTap(i) { if (!S || !S.hyg.open || S.hyg.phase !== 'rub') return; hygTouchRegion(i, 0.12); }
  function hygRinseHold(dt) {
    if (!S || !S.hyg.open || S.hyg.phase !== 'rinse') return false;
    var total = HYG_CFG.soapRinseMs || 2200;
    S.hyg.rinseP = clamp((S.hyg.rinseP || 0) + dt / total, 0, 1);
    S.hyg.prog = clamp(6 / 7 + (S.hyg.rinseP || 0) / 7, 6 / 7, 1);
    if (S.hyg.rinseP >= 0.999) { hygieneComplete('soap'); return false; }
    liveHyg(); return true;
  }
  function hygieneComplete(method) {
    if (!S) return;
    S.hygiene = true; S.hygDeducted = false; S.hygCount++; S.hygAfter = false;
    S.hyg.open = false; S.hyg.phase = 'idle';
    check('hyg', 'ok');
    nurseSay(method === 'gel' ? '손소독제로 손위생을 마쳤습니다.' : '물과 비누로 손위생을 마쳤습니다.');
    patientSay('손이 깨끗해 보여서 좋아요.');
    toast('손위생 완료', 'ok', method === 'gel' ? '손소독제로 깨끗한 손을 만들었어요.' : '물과 비누로 깨끗하게 씻었어요.');
    refreshAll(true);
  }
  function hygStepText(hy) {
    var si = Math.min(5, hy.step || 0);
    if (hy.phase === 'pump') return '0 / 6 · 손소독제 펌핑';
    if (hy.phase === 'rinse') return '7 / 7 · 흐르는 물에 헹구기';
    return (si + 1) + ' / 6 · ' + (HYG_STEPS[si] || '');
  }
  function hygMsgText(hy) {
    if (hy.msg) return hy.msg;
    if (hy.phase === 'pump') return '손소독제 디스펜서를 눌러 손에 겔을 받으세요';
    if (hy.phase === 'rinse') return '⑦ 흐르는 물에 거품을 충분히 헹구세요.';
    return '빛나는 손 부위를 순서대로 직접 문질러 주세요';
  }

  /* ═══════════════════════════════════════════════════════════════
     처방(EMR) · 수액 점검
     ═══════════════════════════════════════════════════════════════ */
  function emrTap(i) { if (!S) return; S.rxDone[i] = !S.rxDone[i]; paintEmr(); paintVitals(); }
  function emrAllDone() { var f = medFields(); return f.length > 0 && f.every(function (_, i) { return !!S.rxDone[i]; }); }
  function emrConfirm() {
    if (!S || !emrAllDone()) return;
    S.rxChecked = true; S.rxOpen = false; S.emrOpen = false; check('rx', 'ok');
    nurseSay('투약카드 6항목을 모두 확인했습니다.');
    toast('처방 확인 완료', 'ok', '6항목이 모두 일치합니다.');
    paintAll();
  }
  function rxStepDone() {
    if (!S || S.graded) return; if (!armOK()) { armHint(); return; }
    if (!emrAllDone()) return;
    S.rxChecked = true; check('rx', 'ok'); completeStep(true);
  }
  function fluidTap(i) { if (!S) return; S.fluidDone[i] = !S.fluidDone[i]; paintModal(); }
  function fluidConfirm() {
    if (!S || S.fluidOpen == null || !S.fluid) return;
    var ck = S.fluid.checks || [];
    if (!ck.every(function (_, i) { return !!S.fluidDone[i]; })) return;
    var idx = S.fluidOpen;
    S.fluidChecked[idx] = true; S.tray[idx] = true; if (S.trayOrder.indexOf(idx) === -1) S.trayOrder.push(idx); S.fluidOpen = null;
    nurseSay(S.fluid.name + '의 유효기간·이물질·누수를 확인하고 트레이에 담았습니다.');
    toast('확인 완료 — 카트에 담았어요', 'ok', S.fluid.name);
    checkFluidAuto(); refreshAll(true);
  }
  function checkFluidAuto() {
    if (!S || S.phase !== 'prep') return;
    var okAll = S.items.every(function (x, ix) { return !x.ok || S.tray[ix]; });
    if (okAll) { if (S._autoPrepT) clearTimeout(S._autoPrepT); S._autoPrepT = setTimeout(function () { S._autoPrepT = null; if (S && S.phase === 'prep' && !S.done) prepDone(); }, 1500); }
  }

  /* ═══════════════════════════════════════════════════════════════
     물품 준비 (Step 0)
     ═══════════════════════════════════════════════════════════════ */
  function pickPrepItem(i) {
    if (!S || S.phase !== 'prep') return;
    var it = S.items[i]; if (!it || S.wrong[i] || S.fluidOpen === i) return;
    if (it.ok) {
      if (S.tray[i]) {
        delete S.tray[i]; S.trayOrder = S.trayOrder.filter(function (x) { return x !== i; });
        if (S._autoPrepT) { clearTimeout(S._autoPrepT); S._autoPrepT = null; }
        refreshAll(true); return;
      }
      var wasDedH = S.hygDeducted; labTouch('물품'); var warnH = (!wasDedH && S.hygDeducted);
      if (S.fluid && it.name === S.fluid.name && !S.fluidChecked[i]) { S.fluidOpen = i; S.fluidDone = {}; paintModal(); return; }
      S.tray[i] = true; if (S.trayOrder.indexOf(i) === -1) S.trayOrder.push(i);
      if (!warnH) toast(it.name + ' 카트에 담았어요', 'ok', '다시 누르면 뺄 수 있어요.');
      checkFluidAuto(); refreshAll(true);
    } else {
      var wasDedW = S.hygDeducted; labTouch('물품'); var warnW = (!wasDedW && S.hygDeducted);
      S.wrong[i] = true; S.wrongOrder.push(i);
      var lce = it.customErr || null;
      if (lce) { addError('wrong-item', lce.text, 3, { item: lce.dedItem || '환자 맞춤 물품 오류', stage: '물품 준비', category: '물품·처방 확인' }); toast(lce.text + ' · −3점', 'warn', '환자 조건에 맞지 않는 물품이에요.'); }
      else { addError('wrong-item', '필요 없는 물품: ' + it.name, 2, { item: '필요 없는 물품 선택', stage: '물품 준비' }); toast('이 술기에 필요 없는 물품 · −2점', 'warn', it.name + '은(는) 이 술기 준비물이 아니에요.'); }
      refreshAll(true);
    }
  }
  function prepDone() {
    if (!S || S.phase !== 'prep') return;
    if (S._autoPrepT) { clearTimeout(S._autoPrepT); S._autoPrepT = null; }
    if (!trayCount()) return;
    var lmiss = [];
    S.items.forEach(function (it, idx) { if (it.ok && !S.tray[idx]) { lmiss.push(it.name); addError('missing-item', '빠뜨린 물품: ' + it.name, 2, { item: '물품 누락', stage: '물품 준비' }); } });
    S.phase = 'run'; S.stepIdx = 0; stepEnter(0);
    if (!S.hygiene) { toast('손위생을 하지 않았어요', 'warn', '환자를 만지기 전에 상단의 물과 비누 / 손소독제로 먼저 손위생을 하면 −2점을 막을 수 있어요.'); }
    else if (lmiss.length) toast('빠뜨린 물품 ' + lmiss.length + '개 · −' + (lmiss.length * 2) + '점', 'warn', lmiss.join(', '));
    else toast('물품 준비 완료!', 'ok', '이제 실습 무대로 갑니다.');
    refreshAll(true);
  }

  /* ═══════════════════════════════════════════════════════════════
     단계 진행
     ═══════════════════════════════════════════════════════════════ */
  function isDripRateStep(step) { return !!(step && step.type === 'slider' && step.variant === 'drip'); }
  function sliderInitial(step) {
    var min = step.min, max = step.max, span = max - min;
    function snap(x) { x = min + Math.round((x - min) / step.step) * step.step; return Math.max(min, Math.min(max, Math.round(x * 1e6) / 1e6)); }
    var cand = snap(min + span * 0.06);
    if (cand >= step.target[0] - 1e-9 && cand <= step.target[1] + 1e-9) cand = snap(min + span * 0.86);
    if (cand >= step.target[0] - 1e-9 && cand <= step.target[1] + 1e-9) cand = snap(max);
    return cand;
  }
  function sliderText(step, v) { var fmt = (step.fmt != null) ? step.fmt : 0; return (fmt ? Number(v).toFixed(fmt) : String(Math.round(v))) + (step.unit ? ' ' + step.unit : ''); }
  function stepEnter(idx) {
    S.stepIdx = idx; S.graded = false; S.pick = null; S.numVal = ''; S.order = []; S.orderPool = [];
    S.gfx = { stage: 0, note: '', ok: null, val: 0, phase: 'idle', angle: 45, depth: 0, opened: [], sel: null, sorted: {}, points: [], cov: 0, maxR: 0, dryEnd: 0,
      sliderVal: null, cprCount: 0, cprBpm: 0, cprDepth: 0, cprWarned: false, cprSpeedBad: false, cprPhase: 'comp', cprBreath: 0, breathP: 0, taps: [], holdVal: 0, holdStart: 0, touching: false,
      bpT0: 0, bpP: null, bpMarkS: false, bpMarkD: false, dropCount: 0, measuredGtt: 0, _inRangeT: 0,
      drawVal: 0, pistonVal: 0, meterPhase: 'idle', meterVal: 0, meterPos: null, meterT: null };
    var step = curStep();
    if (step && step.type === 'order') { S.orderPool = step.items.map(function (_, i) { return i; }); S.orderPool = shuffle(S.orderPool); }
    if (step && step.type === 'disinfect') S.gfx.phase = 'scrub';
    if (step && step.type === 'slider') S.gfx.sliderVal = sliderInitial(step);
    if (step && step.type === 'rx') { S.emrOpen = true; }
    if (step && step.type === 'angle') { S.gfx.angle = 45; S.gfx.depth = 0; }
    HL.active = false;
    if (S._advT) { clearTimeout(S._advT); S._advT = null; }
    S.simDlg = null;
  }
  function completeStep(ok, note) {
    if (!S) return;
    S.gfx.ok = !!ok; S.gfx.phase = 'done'; if (note !== undefined) S.gfx.note = note || '';
    S.graded = true; HL.active = false;
    check('s' + S.stepIdx, ok ? 'ok' : 'fail');
    if (ok) { var rx = ['좋아요, 잘하고 계세요.', '네, 편안해요.', '조금 시원하지만 괜찮아요.', '설명 들었어요.'][S.stepIdx % 4]; patientSay(rx); sayBubble('환자', rx); }
    var st = curStep();
    if (st && st.type === 'disinfect' && ok) S.app.alcohol = true;
    if (st && st.type === 'angle' && ok) { S.app.dressing = true; S.app.tourniquet = false; if (st.mode === 'cath') S.app.dressing = false; }
    if (ok) toast('정확해요! 잘했어요', 'ok', '잠시 후 다음 단계로 넘어갑니다…');
    paintAll();
    if (S._advT) { clearTimeout(S._advT); S._advT = null; }
    if (ok) {
      var ref = S;
      S._advT = setTimeout(function () { S._advT = null; if (S === ref && S.graded && S.phase === 'run' && !S.done) nextStep(); }, 1700);
    }
  }
  function nextStep() {
    if (!S || !S.graded) return;
    if (S.stepIdx < S.total - 1) { S.stepIdx++; stepEnter(S.stepIdx); S.msg = null; refreshAll(true); }
    else if (S.isOsce) finishRun();
    else openRecord();
  }
  /* ─────────────── 간호기록지 팝업 모달 (마무리 단계) ─────────────── */
  function recordChecks() {
    var arr = [];
    arr.push('손위생을 수행했다');
    if (S.med) arr.push('투약카드 5 Rights(대상자·약물·용량·경로·시간)를 대조했다');
    arr.push('무균술·표준주의를 지켜 ' + S.name + ' 술기를 수행했다');
    arr.push('시술 전후 대상자 상태와 이상 반응을 확인했다');
    arr.push('수행 내용을 정확하게 기록했다');
    return arr;
  }
  function recordDefaults() {
    var dose = '';
    if (S.med && S.med.fields) { var df = S.med.fields.filter(function (f) { return /용량/.test(f); })[0]; if (df) dose = df.replace(/^용량\s*/, ''); }
    if (!dose) { for (var i = S.steps.length - 1; i >= 0; i--) { var st = S.steps[i]; if (st.type === 'slider' && st.target && st.unit && st.unit !== '°' && st.unit !== '초') { dose = String(st.target[0]) + ' ' + st.unit; break; } } }
    if (!dose) dose = '해당 없음';
    return dose;
  }
  function openRecord() {
    if (!S) return;
    S.recordOpen = true; S.recordChecks = {}; S.recordResp = ''; S.recordDose = recordDefaults(); S.recordNote = '';
    paintModal(); paintVitals();
  }
  function recordToggle(i) { if (!S) return; S.recordChecks[i] = !S.recordChecks[i]; paintModal(); }
  function recordResp(v) { if (!S) return; S.recordResp = v; paintModal(); }
  function recordSubmit() {
    if (!S) return; var n = recordChecks().length, ok = true;
    for (var i = 0; i < n; i++) if (!S.recordChecks[i]) ok = false;
    if (!ok || !S.recordResp) return;
    var doseEl = $('rec-dose'); if (doseEl) S.recordDose = doseEl.value || S.recordDose;
    var noteEl = $('rec-note'); if (noteEl) S.recordNote = noteEl.value || '';
    S.log.push({ who: 'record', text: '간호기록지 — ' + S.name + ' / 용량·수치: ' + S.recordDose + ' / 반응: ' + S.recordResp + (S.recordNote ? ' / ' + S.recordNote : '') });
    S.recordOpen = false;
    finishRun();
  }
  function recordHTML() {
    var checks = recordChecks();
    var doneN = checks.filter(function (_, i) { return !!S.recordChecks[i]; }).length;
    var now = new Date(); var pad = pad2;
    var stamp = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) + ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes());
    var resps = ['안정 · 편안해 하심', '경미한 불편감 호소', '이상 반응 없음'];
    var p = S.patient || {};
    var h = '<div class="sp-record" role="dialog" aria-label="간호기록지"><div class="sp-rec-hd"><b>🗒 간호기록지</b><span>' + esc(stamp) + '</span><button type="button" class="sp-tb-x" data-act="rec-close" aria-label="기록지 닫기">×</button></div>' +
      '<div class="sp-rec-info"><span><small>대상자</small><b>' + esc(p.name || '대상자') + '</b></span><span><small>등록번호</small><b>' + esc(p.regNo || '—') + '</b></span><span><small>술기</small><b>' + esc(S.name) + '</b></span><span><small>점수</small><b>' + S.score + '점</b></span></div>' +
      '<div class="sp-rec-sec"><b class="sp-rec-lb">수행 내용 <em>' + doneN + ' / ' + checks.length + '</em></b>';
    checks.forEach(function (t, i) {
      var on = !!S.recordChecks[i];
      h += '<button type="button" class="sp-rec-check' + (on ? ' on' : '') + '" data-act="rec-check" data-i="' + i + '" aria-pressed="' + on + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div><div class="sp-rec-sec"><b class="sp-rec-lb">용량 · 수치</b><div class="sp-rec-row"><input id="rec-dose" type="text" value="' + esc(S.recordDose || '') + '" placeholder="예: 5 mL, 36.8℃, 해당 없음" aria-label="용량·수치"></div></div>' +
      '<div class="sp-rec-sec"><b class="sp-rec-lb">대상자 반응 <em>' + (S.recordResp ? '선택됨' : '선택 필요') + '</em></b><div class="sp-rec-resps">' + resps.map(function (r) { return '<button type="button" class="sp-rec-resp' + (S.recordResp === r ? ' on' : '') + '" data-act="rec-resp" data-v="' + esc(r) + '">' + esc(r) + '</button>'; }).join('') + '</div></div>' +
      '<div class="sp-rec-sec"><b class="sp-rec-lb">수행 소견 <small>(선택)</small></b><textarea id="rec-note" rows="2" placeholder="특이사항·교육 내용·보고 사항을 적어 주세요">' + esc(S.recordNote || '') + '</textarea></div>' +
      '<div class="sp-rec-ft"><span>모든 수행 내용을 체크하고 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" class="sp-cta" data-act="rec-submit"' + (doneN === checks.length && S.recordResp ? '' : ' disabled') + '>기록 완료 · 결과 보기 →</button></div></div>';
    return h;
  }
  function finishRun() {
    if (!S) return;
    if (S.isOsce) { if (M && M.bridge && M.bridge.finishOsce) M.bridge.finishOsce(oscePayload()); return; }
    if (S._finished) return;
    S._finished = true;
    var elapsed = Math.max(1, Math.round((nowMs() - S.startAt) / 1000));
    var pct = Math.max(0, Math.min(100, S.score)); var pass = pct >= 80;
    var best = pct;
    if (M && M.bridge && M.bridge.finishPractice) { try { var saved = M.bridge.finishPractice(S.id, { pct: pct, pass: pass, elapsed: elapsed }); if (saved && saved.best != null) best = saved.best; } catch (e) {} }
    S.done = true; S.phase = 'done';
    S.result = { pct: pct, pass: pass, elapsed: elapsed, best: best, errors: S.errors.slice() };
    refreshAll(true);
  }
  function oscePayload() {
    return { id: S.id, steps: S.steps, picks: S.picks, errors: S.errors, orderErrors: S.orderErrors, hygCount: S.hygCount, score: S.score, startAt: S.startAt, checklist: S.checklist, log: S.log };
  }
  function retryRun() {
    if (!M || !M.bridge) return;
    if (S && S._advT) { clearTimeout(S._advT); S._advT = null; }
    var boot = M.bridge.boot(S ? S.id : 0, true); if (!boot) return;
    S = buildState(boot); DR = null; DOMD = null; HL.active = false; refreshAll(true);
  }

  /* ─────────────── 단계별 조작 ─────────────── */
  function chooseOpt(i) {
    if (!S || S.graded) return;
    var step = curStep(); var opt = step.opts[i]; if (!opt) return;
    S.pick = i; S.graded = true; S.picks = S.picks || {}; S.picks[S.stepIdx] = i;
    if (!opt.ok) {
      var pts = step.emergency ? (step.pts || 5) : 2;
      var k = step.scenarioKind || '';
      if (k === 'mid' || k === 'event' || step.emergency) addError('emergency', '시술 중 반응 오답: ' + opt.t, pts, { item: '시술 중 반응 오답', category: '시나리오 상황 대응' });
      else if (k === 'post') addError('report', '보고·기록 오답: ' + opt.t, pts, { item: '보고·기록 오류', category: '보고·기록' });
      else addError('scenario', '선택 오류: ' + opt.t, pts, { item: step.scenarioKind ? '시나리오 판단 오류' : '단계 선택 오류', category: step.scenarioKind ? '시나리오 판단' : '술기 수행' });
      toast('오답 · −' + pts + '점', 'warn', opt.fb || '');
    } else toast('정답!', 'ok', opt.fb || '');
    check('s' + S.stepIdx, opt.ok ? 'ok' : 'fail');
    paintAll();
  }
  function numSubmit() {
    if (!S || S.graded) return;
    var inp = document.getElementById('lab-num');
    var raw = inp ? String(inp.value).replace(',', '.').trim() : String(S.numVal || '');
    var n = parseFloat(raw);
    if (!raw || isNaN(n)) { toast('숫자를 입력해 주세요.', 'warn'); return; }
    var step = curStep(); S.numVal = raw; S.pick = n; S.graded = true;
    var ok = Math.abs(n - step.answer) <= (step.tol || 0) + 1e-9;
    if (!ok) addError('num', '수치 오답: 입력 ' + raw + (step.unit ? ' ' + step.unit : '') + ' (정답 ' + step.answer + (step.unit ? ' ' + step.unit : '') + ')', 2, { item: '수치 입력 오류' });
    check('s' + S.stepIdx, ok ? 'ok' : 'fail');
    paintAll();
  }
  function ordPick(i) { if (!S || S.graded) return; if (S.order.indexOf(i) === -1) S.order.push(i); paintOverlay(); }
  function ordUndo() { if (!S || S.graded) return; S.order.pop(); paintOverlay(); }
  function ordSubmit() {
    if (!S || S.graded) return; var step = curStep(); if (S.order.length !== step.items.length) return;
    S.graded = true; var bad = 0;
    S.order.forEach(function (idx, pos) { if (idx !== pos) { bad++; addError('order', '순서 오류: "' + step.items[idx] + '"가 ' + (pos + 1) + '번째에 있음 (정답 ' + (idx + 1) + '번째)', 1, { item: '순서 배열 오류' }); } });
    check('s' + S.stepIdx, bad ? 'fail' : 'ok'); paintAll();
  }
  function hotTap(i) {
    if (!S || S.graded) return; if (!armOK()) { armHint(); return; }
    var step = curStep(); if (!step || step.type !== 'hotspot') return;
    var stages = step.stages || [step]; var si = S.gfx.stage || 0; var stt = stages[si] || stages[stages.length - 1];
    var z = resolveZones(step, stt)[i]; if (!z) return;
    labTouch('환자');
    if (!S.gfx.stageOk) S.gfx.stageOk = true;
    if (!z.ok) { addError('gfx', '부위 선택 오류: ' + z.label, stt.penalty || step.penalty || 2, { item: '부위 선택 오류' }); S.gfx.stageOk = false; toast('부위 선택 오류 · −' + (stt.penalty || step.penalty || 2) + '점', 'warn', z.fb || ''); }
    else toast('정확해요!', 'ok', z.fb || '');
    if (si < stages.length - 1) { S.gfx.stage = si + 1; if (z.ok) S.gfx.note = '✓ ' + z.fb; paintAll(); }
    else { if (z.ok) S.gfx.note = ''; else if (S.gfx.stageOk) S.gfx.note = z.fb; completeStep(!!S.gfx.stageOk, !S.gfx.stageOk ? (step.fb || '') : ''); }
  }
  function rulerPick(cm) {
    if (!S || S.graded) return; if (!armOK()) { armHint(); return; }
    var step = curStep(); if (!step || step.type !== 'hotspot') return;
    var stages = step.stages || [step]; var si = S.gfx.stage || 0; var stt = stages[si]; if (!stt || (stt.kind || 'zones') !== 'ruler') return;
    cm = clamp(cm, 0, 30); labTouch('환자');
    if (!S.gfx.stageOk) S.gfx.stageOk = true;
    var okR = cm >= stt.cmMin && cm <= stt.cmMax;
    if (!okR) { addError('gfx', '지혈대 위치 ' + cm.toFixed(1) + 'cm (정답 ' + stt.cmMin + '~' + stt.cmMax + 'cm)', stt.penalty || 5, { item: '지혈대 위치 오류' }); S.gfx.stageOk = false; toast('지혈대 위치 오류 · −' + (stt.penalty || 5) + '점', 'warn', '약 ' + cm.toFixed(1) + 'cm — ' + stt.fb); }
    else toast('정확해요!', 'ok', cm.toFixed(1) + 'cm — ' + stt.fb);
    if (si < stages.length - 1) { S.gfx.stage = si + 1; S.gfx.note = okR ? ('✓ ' + cm.toFixed(1) + 'cm') : ''; paintAll(); }
    else completeStep(!!S.gfx.stageOk, S.gfx.stageOk ? '' : (step.fb || ''));
  }
  function drapeTap(i) {
    if (!S || S.graded) return; if (!armOK()) { armHint(); return; }
    var step = curStep(); if (!step || step.type !== 'drape') return;
    var opened = S.gfx.opened || []; if (opened.indexOf(i) !== -1) return;
    labTouch('환자');
    if (i === opened.length) {
      opened.push(i); S.gfx.opened = opened; S.gfx.ok = true;
      toast(['바깥쪽(몸에서 먼 쪽) 펼침 ✓', '왼쪽 펼침 ✓', '오른쪽 펼침 ✓', '몸 쪽 펼침 ✓'][i], 'ok', '무균 순서: 몸에서 먼 쪽 → 양옆 → 몸 쪽');
      if (opened.length === 4) completeStep(true); else paintAll();
    } else {
      addError('gfx', '멸균 포 무균 순서 오류: ' + ['바깥쪽', '왼쪽', '오른쪽', '몸 쪽'][i] + ' 귀퉁이를 먼저 열음', 2, { item: '멸균 포 순서 오류' });
      S.gfx.ok = false; toast('멸균 포 순서 오류 · −2점', 'warn', '무균 순서는 몸에서 먼 쪽 → 양옆 → 몸 쪽이에요.');
      paintAll();
    }
  }
  function wasteSelect(id) { if (!S || S.graded) return; S.gfx.sel = (S.gfx.sel === id) ? null : id; paintOverlay(); }
  function wasteSort(id, bin) {
    if (!S || S.graded) return; if (!armOK()) { armHint(); return; }
    var step = curStep(); if (!step || step.type !== 'waste') return;
    var it = (step.items || []).filter(function (x) { return x.id === id; })[0]; if (!it) return;
    labTouch('물품'); S.gfx.sel = null;
    if (it.kind === bin) {
      S.gfx.sorted[id] = bin; S.gfx.ok = true;
      toast(it.label + ' → ' + (bin === 'sharp' ? '손상성 폐기물 ✓' : '일반 의료폐기물 ✓'), 'ok');
      var left = (step.items || []).filter(function (x) { return !S.gfx.sorted[x.id]; });
      if (!left.length) {
        completeStep(true);
        var isLast = (S.stepIdx >= (S.total || 0) - 1);
        if (isLast) { S.hygiene = false; S.hygAfter = true; }
        paintHud();
        toast('폐기물 분리배출 완료', 'ok', isLast ? '시술 후 손위생으로 마무리하세요.' : '다음 단계로 이어서 진행하세요.');
      }
      paintAll();
    } else {
      addError('gfx', '폐기물 분류 오류: ' + it.label + ' → ' + (bin === 'sharp' ? '손상성' : '일반'), 2, { item: '폐기물 분류 오류' });
      S.gfx.ok = false; toast('폐기물 분류 오류 · −2점', 'warn', it.label + '은(는) ' + (it.kind === 'sharp' ? '손상성' : '일반 의료') + ' 폐기물이에요.');
      paintAll();
    }
  }
  function setSliderVal(v) {
    if (!S || S.graded) return;
    var step = curStep(); if (!step || step.type !== 'slider') return;
    v = clamp(+v, step.min, step.max);
    S.gfx.sliderVal = v;
    liveSlider(step); liveDrip(step);
  }
  function sliderSubmit() {
    if (!S || S.graded) return;
    var step = curStep(); if (!step || step.type !== 'slider') return; if (!armOK()) { armHint(); return; }
    labTouch(step.patient === false ? '물품' : '환자');
    var v = S.gfx.sliderVal; if (v == null) v = sliderInitial(step);
    S.gfx.sliderVal = v;
    var ok = v >= step.target[0] - 1e-9 && v <= step.target[1] + 1e-9;
    if (ok) completeStep(true);
    else {
      addError('gfx', (step.errLabel || step.tag) + ' 오류: ' + sliderText(step, v) + ' (정답 ' + sliderText(step, step.target[0]) + '~' + sliderText(step, step.target[1]) + ')', step.penalty || 3, { item: step.errItem || (step.tag + ' 오류') });
      toast((step.errLabel || step.tag) + ' 오류 · −' + (step.penalty || 3) + '점', 'warn', '현재 ' + sliderText(step, v) + ' — 목표 ' + sliderText(step, step.target[0]) + '~' + sliderText(step, step.target[1]));
      completeStep(false, step.fb || '');
    }
  }
  function setAngle(a, d) {
    if (!S || S.graded) return;
    var step = curStep(); if (!step || step.type !== 'angle') return;
    if (a != null) S.gfx.angle = Math.round(clamp(+a, 0, 90));
    if (d != null) S.gfx.depth = Math.round(clamp(+d, 0, 100));
    liveAngle();
  }
  function angleSubmit() {
    if (!S || S.graded) return;
    var step = curStep(); if (!step || step.type !== 'angle') return; if (!armOK()) { armHint(); return; }
    labTouch('환자');
    var a = S.gfx.angle == null ? 45 : S.gfx.angle, d = S.gfx.depth || 0;
    var angOk = a >= step.angMin && a <= step.angMax, depOk = d >= step.depMin && d <= step.depMax;
    if (angOk && depOk) completeStep(true);
    else {
      var why = !angOk ? ('각도 ' + a + '° — ' + step.angHint) : ('깊이 ' + d + '% — ' + step.depHint);
      addError('gfx', '주사 각도·깊이 오류: 각도 ' + a + '°, 깊이 ' + d + '% (정답 ' + step.angMin + '~' + step.angMax + '°, ' + step.depMin + '~' + step.depMax + '%)', step.penalty || 2, { item: '주사 각도·깊이 오류' });
      toast('주사 각도·깊이 오류 · −' + (step.penalty || 2) + '점', 'warn', why);
      completeStep(false, why);
    }
  }
  /* ─────────── v2.5.2 널스킷 릴스 모션 카피: 혈당기 드래그 · 바이알 흡인 · 관장 피스톤 · 펜 다이얼 ─────────── */
  function isPenDial(step) { return !!(step && step.type === 'slider' && step.variant === 'syringe' && /인슐린\s*펜/.test(step.tag || '') && /용량/.test(step.tag || '')); }
  function meterStagePts() {
    var dropUV = (D25.anchorUV && D25.anchorUV.meter) || [0.257, 0.762];
    var startUV = (D25.anchorUV && D25.anchorUV.meterStart) || [0.635, 0.585];
    var a = bgPt(dropUV[0], dropUV[1]); var b = bgPt(startUV[0], startUV[1]);
    return { dropUV: dropUV, startUV: startUV, drop: a, start: b };
  }
  function meterStart() {
    if (!S || S.graded) return; var step = curStep(); if (!step || step.type !== 'meter') return;
    if (!armOK()) { armHint(); return; }
    if (S.gfx.meterPhase !== 'idle') return;
    labTouch('환자');
    S.gfx.meterPhase = 'measuring'; S.gfx.meterT0 = nowMs();
    nurseSay('혈당측정기를 혈액 방울에 대고 측정합니다.');
    toast('측정 중…', 'info', '검사지 홈에 혈액이 닿았습니다. 잠시 기다려 주세요.');
    paintHud(); paintOverlay();
    var ref = S; var t = setTimeout(function () {
      if (!S || S !== ref || S.graded) return;
      var stp = curStep(); if (!stp || stp.type !== 'meter') return;
      S.gfx.meterPhase = 'measured'; S.gfx.meterVal = stp.value != null ? stp.value : 184;
      toast('혈당 ' + S.gfx.meterVal + ' mg/dL', 'ok', stp.fb || '');
      completeStep(true, '');
    }, 1200);
    S.gfx.meterT = t;
  }
  function drawPlungerShift() { var step = curStep(); var max = step && step.max != null ? step.max : 20; var v = (S && S.gfx && S.gfx.drawVal) || 0; return clamp(v / Math.max(1e-6, max), 0, 1); }
  function setDrawVal(v) {
    if (!S || S.graded) return; var step = curStep(); if (!step || step.type !== 'draw') return;
    var stp = step.stepV || step.step || 1; var min = step.min != null ? step.min : 0;
    v = clamp(+v, min, step.max); v = min + Math.round((v - min) / stp) * stp; v = Math.round(v * 1e6) / 1e6;
    S.gfx.drawVal = v; liveDraw(step);
  }
  function drawSubmit() {
    if (!S || S.graded) return; var step = curStep(); if (!step || step.type !== 'draw') return;
    if (!armOK()) { armHint(); return; }
    labTouch('환자');
    var v = S.gfx.drawVal || 0; var tgt = (step.dose != null) ? [step.dose, step.dose] : step.target;
    var fmt = step.fmt ? Number(v).toFixed(step.fmt) : String(Math.round(v));
    var ok = v >= tgt[0] - 1e-9 && v <= tgt[1] + 1e-9;
    if (ok) completeStep(true);
    else {
      var want = step.fmt ? Number(tgt[0]).toFixed(step.fmt) : Math.round(tgt[0]);
      addError('gfx', (step.tag || '용량') + ' 오류: ' + fmt + ' ' + (step.unit || '') + ' (목표 ' + want + ' ' + (step.unit || '') + ')', step.penalty || 2, { item: step.tag + ' 오류' });
      toast('용량이 맞지 않아요 · −' + (step.penalty || 2) + '점', 'warn', '현재 ' + fmt + ' ' + (step.unit || '') + ' — 처방 목표 ' + want + ' ' + (step.unit || '') + '에 정확히 맞춰 주세요.');
      completeStep(false, '');
    }
  }
  function setPistonVal(v) {
    if (!S || S.graded) return; var step = curStep(); if (!step || step.type !== 'piston') return;
    v = clamp(+v, step.min || 0, step.max || 50); v = Math.round(v * 10) / 10;
    S.gfx.pistonVal = v; livePiston(step);
    if (v >= (step.target[0] || 43) - 1e-9) {
      labTouch('환자');
      toast(Math.round(v) + ' mL 주입 완료', 'ok', step.fb || '');
      completeStep(true, '');
    }
  }
  function angleLayerId(mode, ang, dep) {
    if (mode === 'im') return 'muscle';
    if (mode === 'sc') return 'subcut';
    if (mode === 'id') return 'dermis';
    if (mode === 'iv') return 'dermis';
    return '';
  }
  function liveDraw(step) {
    if (!S || !step || step.type !== 'draw') return;
    var g = S.gfx; var v = g.drawVal || 0; var max = step.max || 20; var pct = clamp(v / Math.max(1e-6, max), 0, 1) * 100;
    var el = $('draw-val'); if (el) el.textContent = step.fmt ? Number(v).toFixed(step.fmt) : String(Math.round(v));
    var bar = $('draw-bar'); if (bar) bar.style.width = pct.toFixed(1) + '%';
    var bub = $('draw-bubble'); if (bub) { bub.innerHTML = '<b>' + (step.fmt ? Number(v).toFixed(step.fmt) : Math.round(v)) + '</b><em>' + esc(step.unit || '단위') + '</em>'; }
    var hn = $('draw-handle'); if (hn) { var sh = drawPlungerShift(); hn.style.top = (parseFloat(hn.getAttribute('data-y0')) + sh * (parseFloat(hn.getAttribute('data-span') || '60'))).toFixed(1) + 'px'; }
    var fl = $('draw-fill'); if (fl) fl.style.height = (8 + pct * 46).toFixed(1) + '%';
    var card = $('draw-fb'); if (card) { var ok = Math.abs(v - (step.dose != null ? step.dose : step.target[0])) < 1e-9; card.className = 'sp-card-note' + (ok ? ' ok' : ''); card.textContent = ok ? '✓ 처방 용량과 일치합니다 — 이 용량으로 뽑기를 누르세요' : ('목표 ' + (step.dose != null ? step.dose : step.target[0]) + ' ' + (step.unit || '단위')); }
  }
  function livePiston(step) {
    if (!S || !step || step.type !== 'piston') return;
    var g = S.gfx; var v = g.pistonVal || 0; var max = step.max || 50; var pct = clamp(v / Math.max(1e-6, max), 0, 1) * 100;
    var el = $('piston-val'); if (el) el.textContent = Math.round(v);
    var bar = $('piston-bar'); if (bar) bar.style.width = pct.toFixed(1) + '%';
    var bub = $('piston-bubble'); if (bub) bub.innerHTML = Math.round(v) + '<em>/' + max + 'mL</em>';
    var hn = $('piston-handle'); if (hn) hn.style.transform = 'translate(-50%, -50%) translateY(' + (-pct * 0.30).toFixed(1) + 'px)';
    var fl = $('piston-fluid'); if (fl) fl.style.height = (pct * 0.72).toFixed(1) + '%';
  }
  function bpStart() {
    if (!S || S.graded) return; if (!armOK()) { armHint(); return; }
    var step = curStep(); if (!step || step.type !== 'gauge_bp' || S.gfx.phase !== 'idle') return;
    labTouch('환자');
    S.gfx.phase = 'measuring'; S.gfx.bpT0 = performance.now(); S.gfx.bpMarkS = false; S.gfx.bpMarkD = false; S.gfx.bpP = 220;
    paintOverlay();
  }
  function bpConfirm() {
    if (!S || S.graded) return;
    var step = curStep(); if (!step || step.type !== 'gauge_bp') return;
    var syi = document.getElementById('bp-sys'), diai = document.getElementById('bp-dia');
    var sv = parseFloat(syi ? syi.value : ''), dv = parseFloat(diai ? diai.value : '');
    if (isNaN(sv) || isNaN(dv)) { toast('수축기·이완기 혈압을 모두 입력해 주세요.', 'warn'); return; }
    var ok = Math.abs(sv - step.sys) <= 1 && Math.abs(dv - step.dia) <= 1;
    if (ok) completeStep(true);
    else {
      addError('gfx', '혈압 판독 오류: 입력 ' + sv + '/' + dv + ' (정답 ' + step.sys + '/' + step.dia + ')', 3, { item: '혈압 판독 오류' });
      toast('혈압 판독 오류 · −3점', 'warn', '정답은 ' + step.sys + '/' + step.dia + ' mmHg 입니다.');
      completeStep(false, '정답은 ' + step.sys + '/' + step.dia + ' mmHg 입니다.');
    }
  }
  function needArm(step) { return !!(step && trayListForStep(step)); }
  function armOK() { return !S || S.phase !== 'run' || S.graded || !needArm(curStep()) || !!S.gfx.armed; }
  function armHint() { toast('먼저 알맞은 물품을 골라 주세요', 'info', '오른쪽 ‘필요한 물품’에서 이 단계에 맞는 물품을 누르거나 무대로 끌어다 놓으세요.'); }
  function simTrayItem(i) {
    if (!S || S.phase !== 'run' || S.graded) return;
    var step = curStep(); var list = S23.trayFor ? S23.trayFor(S.id, step, S.stepIdx, S.steps) : null;
    var it = list && list[i]; if (!it) return;
    var uv = curAnchorUV();
    if (!it[1]) {
      var pts = it[3] || 2;
      addError('wrong-item', it[2] || ('잘못된 물품 적용: ' + it[0]), pts, { item: '물품 적용 오류', category: '물품·처방 확인', stage: 'STEP ' + (S.stepIdx + 1) });
      toast(it[2] || '잘못된 물품이에요', 'warn', '−' + pts + '점 · 이 단계에 맞는 물품을 골라 주세요.');
      pixiBurst('wrong', uv[0], uv[1], 8, 0xff8a8a);
      paintAll(); return;
    }
    var key = (step.tag || ('s' + S.stepIdx)) + '|' + S.stepIdx + '|' + i;
    if (!S.simTrayUsed[key]) {
      labTouch(step.patient === false ? '물품' : '환자');
      S.simTrayUsed[key] = true;
      S.gfx.armed = true;
      applyAttachmentByName(it[0]);
      pixiBurst('apply', uv[0], uv[1], 12, 0x9ff5da);
      nurseSay(it[0] + '을(를) 준비했습니다.');
      toast('✓ ' + it[0] + ' 준비 완료', 'ok', (it[2] ? it[2] + ' ' : '') + '이제 무대에서 알맞게 시행하세요.');
    } else S.gfx.armed = true;
    paintAll();
  }
  function trayUse(i) {
    if (!S || S.phase !== 'run' || S.graded) return;
    var step = curStep(); var it = S.items[i]; if (!it || !step) return;
    var list = S23.trayFor ? S23.trayFor(S.id, step, S.stepIdx, S.steps) : null;
    if (list) { for (var k = 0; k < list.length; k++) { if (list[k][0] === it.name || list[k][0].indexOf(it.name) >= 0 || it.name.indexOf(list[k][0]) >= 0) { simTrayItem(k); return; } } }
    var uv = curAnchorUV();
    if (step.type === 'disinfect' && /소독|알콜|솜|포비돈|클로르헥시딘/.test(it.name)) { applyAttachmentByName(it.name); pixiBurst('apply', uv[0], uv[1], 12, 0x9ff5da); labTouch('환자'); toast(it.name + '으로 피부 소독 시작', 'ok', '무대 위를 원을 그리며 문질러 주세요.'); paintAll(); return; }
    if (step.type === 'vitals_thermo' && /체온계/.test(it.name)) { labTouch('환자'); startHold('thermo'); return; }
    if (step.type === 'angle' && /주사기|카테터|인슐린 펜|바늘/.test(it.name)) { applyAttachmentByName(it.name); pixiBurst('apply', uv[0], uv[1], 10, 0x9ff5da); toast(it.name + '을(를) 무대에 올렸어요', 'ok', '각도·깊이를 직접 조절하세요.'); paintAll(); return; }
    if (/지혈대|토니켓/.test(it.name)) { S.app.tourniquet = true; labTouch('환자'); pixiBurst('apply', uv[0], uv[1], 10, 0x9ff5da); toast('지혈대를 환자 팔에 착용했어요', 'ok'); paintAll(); return; }
    if (/장갑/.test(it.name)) { S.app.gloves = true; labTouch('물품'); toast(it.name + '을(를) 착용했어요', 'ok'); paintAll(); return; }
    if (/드레싱|투명/.test(it.name)) { S.app.dressing = true; pixiBurst('apply', uv[0], uv[1], 10, 0x9ff5da); toast(it.name + '을(를) 적용했어요', 'ok'); paintAll(); return; }
    if (/소독|알콜|솜/.test(it.name)) { S.app.alcohol = true; pixiBurst('apply', uv[0], uv[1], 10, 0x9ff5da); toast(it.name + '을(를) 적용했어요', 'ok'); paintAll(); return; }
    toast(it.name + '은(는) 이 단계에서 직접 쓰는 물품이 아니에요', 'info');
  }
  function applyAttachmentByName(name) {
    if (!S) return;
    if (/지혈대|토니켓/.test(name)) S.app.tourniquet = true;
    if (/소독|알코올|솜|포비돈|클로르헥시딘/.test(name)) S.app.alcohol = true;
    if (/드레싱|투명|필름/.test(name)) S.app.dressing = true;
    if (/장갑/.test(name)) S.app.gloves = true;
  }
  function simIdentity(act) {
    if (!S) return;
    var key = act === 'sim-intro' ? 'intro' : act === 'sim-identify' ? 'identify' : 'purpose';
    var firstTouch = S.hygiene;
    labTouch('환자');
    if (firstTouch) {
      S.simIdDone[key] = true;
      if (key === 'intro') { nurseSay('안녕하세요, 오늘 담당 간호사입니다. 처치 전에 확인하겠습니다.'); patientSay('네, 선생님.'); }
      else if (key === 'identify') { nurseSay('성함과 등록번호를 여쭤봐도 될까요? 입원팔찌도 함께 확인하겠습니다.'); patientSay('네, ' + patientName() + '입니다.'); }
      else { nurseSay('오늘 받으실 처치는 ' + S.name + '입니다. 하는 방법과 주의할 점을 설명드리겠습니다.'); patientSay('네, 잘 부탁드립니다.'); }
      toast(key === 'intro' ? '자기소개 완료' : key === 'identify' ? '대상자 확인 완료' : '목적 설명 완료', 'ok', key === 'identify' ? '입원팔찌·등록번호를 대조했어요.' : '');
      sayBubble('환자', key === 'intro' ? '네, 선생님. 잘 부탁드립니다.' : key === 'identify' ? '네, ' + patientName() + '입니다.' : '네, 설명 잘 들었어요.');
    }
    paintHud(); paintChips();
  }

  /* ─────────────── 누르고 있기 · CPR · 소독 · 혈압 ─────────────── */
  function startHold(kind) {
    if (!S || S.graded) return;
    var step = curStep(); if (!step) return;
    if (!armOK()) { armHint(); return; }
    if (kind === 'cpr') { cprDown(); return; }
    if (kind === 'thermo') {
      if (S.gfx.phase === 'done') return;
      HL.active = true; HL.kind = 'thermo'; labTouch('환자');
      S.gfx.holdVal = S.gfx.val || 0;
      paintOverlayLive(); return;
    }
    if (step.type !== 'hold') return;
    HL.active = true; HL.kind = 'gauge'; labTouch(step.patient === false ? '물품' : '환자');
    if (S.gfx.val == null) S.gfx.val = 0;
  }
  function endHold() {
    if (!S || S.graded) { HL.active = false; return; }
    var step = curStep(); if (!step) { HL.active = false; return; }
    if (step.type === 'hold' && step.variant === 'cpr') { cprUp(); return; }
    if (HL.kind === 'thermo') { if (!HL.active) return; HL.active = false; return; }
    if (step.type !== 'hold') { HL.active = false; return; }
    var wasActive = HL.active; HL.active = false;
    if (!wasActive) return;
    var v = S.gfx.val || 0;
    if (v >= step.target[0] && v <= step.target[1]) completeStep(true);
    else if (v > step.target[1]) { S.gfx.val = 0; S.gfx.ok = false; toast('너무 많이(길게) 진행했어요', 'warn', '다시 조절하세요.'); paintAll(); }
    else if (v > 0) { S.gfx.ok = null; toast('아직 목표보다 적어요', 'info', '조금 더 누르고 있으세요.'); liveHold(step); }
  }
  function cprDown() {
    if (!S || S.graded) return; if (!armOK()) { if (DR) DR = null; armHint(); return; }
    var gh = S.gfx;
    /* v2.5.1 — 30회 압박 후 인공호흡 2회: 기도 열림 → 누르는 동안 불어넣기 → 가슴(폐)이 올라와요 */
    if (gh.cprPhase === 'breath') { gh.touching = true; gh.holdStart = performance.now(); gh.breathP = 0; liveCpr(); return; }
    gh.touching = true; gh.holdStart = performance.now(); gh.holdVal = 0; gh.holdActive = true;
    labTouch('환자');
    gh.taps = gh.taps || []; var now = performance.now(); gh.taps.push(now); if (gh.taps.length > 8) gh.taps.shift();
    gh.cprCount = (gh.cprCount || 0) + 1;
    if (gh.taps.length >= 2) { var span = gh.taps[gh.taps.length - 1] - gh.taps[0]; gh.cprBpm = Math.max(30, Math.min(240, 60000 / (span / (gh.taps.length - 1)))); }
    var bpm = Math.round(gh.cprBpm || 0);
    gh.cprDepth = (bpm >= 100 && bpm <= 120) ? 5.5 : (bpm > 120 ? 6.4 : 4.3);
    if (M && M.P) { M.P.pressPulse = 1; pixiShock(); }
    pixiBurst('shock', 0.5, 0.46, 8, 0x7fe7ff);
    liveCpr();
    if (gh.taps.length >= 4 && (bpm < 100 || bpm > 120) && !gh.cprWarned) {
      gh.cprWarned = true; gh.cprSpeedBad = true;
      var why = bpm < 100 ? ('너무 느린 압박 ' + bpm + '회/분') : ('너무 빠른 압박 ' + bpm + '회/분');
      addError('gfx', '가슴압박 속도 이탈: ' + bpm + '회/분 (정답 100~120회/분)', 2, { item: '가슴압박 속도 오류' });
      toast('압박 속도가 분당 100~120회를 벗어남 · −2점', 'warn', why + ' — 일정한 리듬으로 100~120회/분을 유지하세요.');
    }
    if (gh.cprCount >= 30) {
      var finalBpm = Math.round(gh.cprBpm || 0);
      var okCpr = finalBpm >= 100 && finalBpm <= 120 && !gh.cprSpeedBad;
      if (!okCpr && !gh.cprWarned) { addError('gfx', '가슴압박 속도 이탈: ' + finalBpm + '회/분 (정답 100~120회/분)', 2, { item: '가슴압박 속도 오류' }); toast('압박 속도가 분당 100~120회를 벗어남 · −2점', 'warn', '현재 ' + finalBpm + '회/분'); }
      if (okCpr) {
        gh.cprPhase = 'breath'; gh.cprBreath = 0; gh.breathP = 0; gh.touching = false; gh.cprOk = true;
        toast('30회 가슴압박 완료', 'ok', '이제 기도를 열고, 입에 대고 누르는 동안 숨을 불어넣으세요 (2회).');
        paintAll();
      } else completeStep(false);
    }
  }
  function cprUp() {
    if (!S) return;
    var gh = S.gfx; if (!gh.touching) return;
    gh.touching = false; gh.holdActive = false;
    if (gh.cprPhase === 'breath') {
      var bp = gh.breathP || 0;
      if (bp >= 0.72) {
        gh.cprBreath = (gh.cprBreath || 0) + 1; gh.breathP = 0;
        if (gh.cprBreath >= 2) { completeStep(!!gh.cprOk); }
        else { toast('1회 인공호흡 완료', 'ok', '한 번 더 불어넣으세요.'); paintAll(); }
      } else { gh.breathP = 0; toast('조금 더 길게 불어넣어 주세요', 'info', '누르는 동안 가슴이 올라오는지 보세요.'); paintAll(); }
      return;
    }
    var step = curStep(); if (!step || step.variant !== 'cpr') return;
    if (S.graded) return;
    var heldMs = performance.now() - gh.holdStart;
    if (heldMs >= 300) {
      var v = gh.holdVal || 0;
      if (v >= step.target[0] && v <= step.target[1]) { gh.cprBpm = v; gh.cprCount = 30; gh.cprDepth = 5.5; liveCpr(); completeStep(true); }
      else if (v > step.target[1]) { gh.cprBpm = 0; toast('너무 세게 오래 눌렀어요', 'warn', '속도를 100~120회/분에 맞추세요.'); }
      else if (v > 0) { gh.cprBpm = 0; toast('아직 목표보다 느려요', 'info', '흉부를 조금 더 유지하거나 연타하세요.'); liveCpr(); }
      return;
    }
    liveCpr();
  }
  function disinfectAddPoint(lx, ly) {
    if (!S || S.graded) return;
    var step = curStep(); if (!step || step.type !== 'disinfect' || S.gfx.phase !== 'scrub') return;
    if (!S.gfx.armed && needArm(step)) { if (!S._armHintAt || nowMs() - S._armHintAt > 1200) { S._armHintAt = nowMs(); armHint(); } return; }
    var dx = lx - 0.5, dy = ly - 0.5; var rr = Math.hypot(dx, dy);
    if (rr > 0.29) return;
    var pts = S.gfx.points || []; var last = pts[pts.length - 1];
    if (last && Math.hypot(lx - last.x, ly - last.y) < 0.016) return;
    pts.push({ x: lx, y: ly });
    if (rr > (S.gfx.maxR || 0)) S.gfx.maxR = rr;
    if (!S._disGrid) { var g = []; for (var gx = -0.24; gx <= 0.2401; gx += 0.04) for (var gy = -0.24; gy <= 0.2401; gy += 0.04) if (gx * gx + gy * gy <= 0.24 * 0.24) g.push([gx, gy]); S._disGrid = g; }
    var grid = S._disGrid, vis = 0;
    for (var i = 0; i < grid.length; i++) { for (var j = pts.length - 1; j >= 0 && j >= pts.length - 60; j--) { if (Math.hypot(pts[j].x - 0.5 - grid[i][0], pts[j].y - 0.5 - grid[i][1]) <= 0.055) { vis++; break; } } }
    S.gfx.cov = vis / grid.length;
    liveDis();
    if (S.gfx.cov >= 0.7 && (S.gfx.maxR || 0) >= 0.15) {
      if (step.dry === false) { completeStep(true); return; }
      S.gfx.phase = 'dry'; S.gfx.dryEnd = nowMs() + 3000;
      toast('피부 소독 완료 — 건조 중', 'ok', '문지르지 말고 소독액이 마를 때까지 기다리세요.');
      paintOverlay();
    }
  }
  function tickDisinfect() {
    if (!S || S.graded) return;
    var step = curStep(); if (!step || step.type !== 'disinfect' || S.gfx.phase !== 'dry') return;
    liveDis();
    if (nowMs() >= S.gfx.dryEnd) completeStep(true);
  }
  function gstepInRange(step) { if (!S || !step || step.type !== 'slider' || !step.target) return false; var v = S.gfx.sliderVal; if (v == null) v = sliderInitial(step); return v >= step.target[0] - 1e-9 && v <= step.target[1] + 1e-9; }
  function tickBp() {
    if (!S || S.graded) return;
    var step = curStep(); if (!step || step.type !== 'gauge_bp' || S.gfx.phase !== 'measuring') return;
    var k = Math.min(1, (performance.now() - S.gfx.bpT0) / 2100);
    var p = 220 * (1 - k); S.gfx.bpP = p;
    if (!S.gfx.bpMarkS && p <= step.sys) { S.gfx.bpMarkS = true; }
    if (!S.gfx.bpMarkD && p <= step.dia) { S.gfx.bpMarkD = true; }
    if (k >= 1) { S.gfx.phase = 'done'; paintOverlay(); return; }
    liveBp(step);
  }

  /* ═══════════════════════════════════════════════════════════════
     DOM 템플릿 — 무대 오버레이
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    return '<div class="sp-root" id="sp-root" data-phase="prep" data-step="prep">' +
      '<div class="sp-head">' +
        '<header class="sp-hud" id="sp-hud"></header>' +
        '<div class="sp-progress" id="sp-progress"></div>' +
      '</div>' +
      '<div class="sp-stage" id="sp-stage">' +
        '<canvas id="sp-canvas" class="sp-canvas" aria-label="2D 간호 술기 시뮬레이터 무대"></canvas>' +
        '<div class="sp-vignette" aria-hidden="true"></div>' +
        '<div class="sp-overlay" id="sp-overlay"></div>' +
        '<aside class="sp-tray" id="sp-tray" aria-label="물품 트레이"></aside>' +
        '<div class="sp-vitals" id="sp-vitals"></div>' +
        '<div class="sp-dlg" id="sp-dlg"></div>' +
        '<div class="sp-emr" id="sp-emr"></div>' +
        '<div class="sp-modal" id="sp-modal"></div>' +
        '<div class="sp-toastwrap" id="sp-toastwrap"></div>' +
        '<div class="sp-chips" id="sp-chips"></div>' +
        '<div class="sp-nextwrap" id="sp-nextwrap"></div>' +
        '<div class="sp-result" id="sp-result"></div>' +
        '<div class="sp-portrait" aria-hidden="true"><i class="sp-rot"></i><b>가로로 돌려 주세요</b><span>가로 화면(태블릿·PC)에 맞춘 시뮬레이터예요.</span></div>' +
      '</div>' +
    '</div>';
  }
  function stepLabel() {
    if (!S) return '';
    if (S.hyg.open) return '손위생 · ' + hygStepText(S.hyg);
    if (S.phase === 'prep') return '물품 준비';
    if (S.phase === 'done') return '실습 완료';
    var st = curStep();
    return 'STEP ' + (S.stepIdx + 1) + '/' + S.total + (st && st.tag ? ' · ' + st.tag : '');
  }
  function curInstruction() {
    if (!S) return '';
    if (S.hyg.open) return hygStepText(S.hyg) + ' — ' + hygMsgText(S.hyg);
    if (S.phase === 'prep') return S.fluidOpen != null ? '수액·약물 점검 항목을 모두 확인하세요' : '물품 보관함에서 필요한 물품을 눌러 카트에 담으세요 (함정 물품 −2점)';
    if (S.phase === 'done') return '실습 완료 — 성적표를 확인하세요';
    var step = curStep(); if (!step) return '';
    if (step.type === 'hotspot' && step.stages && !S.graded) {
      var stt = step.stages[S.gfx.stage || 0] || step.stages[step.stages.length - 1];
      if (stt && stt.prompt) return stt.prompt;
    }
    if (S.graded && step.fb) return step.fb;
    return step.q || step.tag || '';
  }
  function paintHud() {
    if (!M || !M.refs.hud) return;
    var done = !!S.hygiene;
    var cls = 'sp-score' + (S.score < 80 ? ' low' : S.score < 95 ? ' mid' : '');
    var h = '<button type="button" class="sp-back" data-act="sp-back" aria-label="나가기">←</button>' +
      '<div class="sp-title"><b>' + esc(S.name) + '</b><small>' + esc(stepLabel()) + '</small></div>' +
      '<div class="sp-instr" title="' + esc(curInstruction()) + '"><span class="sp-instr-ic" aria-hidden="true">💡</span><span>' + esc(curInstruction()) + '</span></div>' +
      '<div class="sp-hud-right">' +
        '<span class="sp-clockpill' + (M.oscClock ? ' show' : '') + '" id="sp-clock"></span>' +
        '<button type="button" class="sp-hygbtn soap' + (done ? ' done' : '') + '" data-act="hyg-open" data-m="soap" aria-label="물과 비누로 손씻기"><img src="' + TOOL_DIR + 'dispenser.webp" alt=""><span><b>물과 비누</b><small>' + (done ? '손위생 완료' : '손위생') + '</small></span></button>' +
        '<button type="button" class="sp-hygbtn gel' + (done ? ' done' : '') + '" data-act="hyg-open" data-m="gel" aria-label="손소독제로 손위생"><img src="' + TOOL_DIR + 'gelbottle.webp" alt=""><span><b>손소독제</b><small>' + (done ? '손위생 완료' : '손위생') + '</small></span></button>' +
        '<div class="' + cls + '" id="sim-score"><b>' + S.score + '</b><span>점</span>' + (S.delta ? '<em class="show">' + S.delta + '</em>' : '<em></em>') + '</div>' +
      '</div>';
    M.refs.hud.innerHTML = h;
    if (M.root) M.root.setAttribute('data-hygdone', done ? '1' : '0');
  }
  function paintProgress() {
    if (!M || !M.refs.progress) return;
    var n = S ? S.total : 0; var h = '';
    for (var i = 0; i < n; i++) {
      var c = '';
      if (S.phase === 'done') c = 'done';
      else if (S.phase === 'run') c = i < S.stepIdx ? 'done' : (i === S.stepIdx ? (S.graded ? 'done' : 'now') : '');
      h += '<i class="' + c + '"></i>';
    }
    M.refs.progress.innerHTML = h;
  }

  /* ── 우측 단일 물품 트레이 ── */
  function trayListForStep(step) {
    if (!step) return null;
    var list = S23.trayFor ? S23.trayFor(S.id, step, S.stepIdx, S.steps) : null;
    return (list && list.length) ? list : null;
  }
  function trayHTML() {
    if (!S || S.phase === 'done' || S.hyg.open) return '';
    var step = S.phase === 'run' ? curStep() : null;
    var list = trayListForStep(step);
    var trayIc = '<svg viewBox="0 0 48 26" aria-hidden="true"><path d="M4 5 Q9 2 16 5 Q24 8 33 5 Q40 3 44 6 Q47 11 44 16 Q41 22 32 21 Q24 19 17 21 Q8 23 4 17 Q1 12 4 5 Z" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>';
    var h = '';
    if (S.phase === 'prep') {
      h += '<div class="sp-tray-hd"><b>' + trayIc + '물품 보관함</b><small>눌러서 카트에 담고, 다시 누르면 뺍니다</small></div><div class="sp-tray-list">';
      S.items.forEach(function (it, i) {
        var sel = !!S.tray[i], bad = !!S.wrong[i];
        h += '<button type="button" class="sp-tray-item' + (sel ? ' sel' : '') + (bad ? ' bad' : '') + '" data-act="lab-item" data-i="' + i + '" aria-pressed="' + sel + '"' + (bad ? ' disabled' : '') + ' tabindex="0"><img src="' + itemIcon(it.name) + '" alt=""><b>' + esc(it.name) + '</b><small>' + (bad ? '부적절' : '') + '</small></button>';
      });
      h += '</div>';
      if (!S.isOsce) h += '<div class="sp-tray-ft"><button type="button" data-act="osce-from-lab" data-id="' + S.id + '">🎲 다른 상황(랜덤 케이스)</button></div>';
      return h;
    }
    if (step && list) {
      h += '<div class="sp-tray-hd"><b>' + trayIc + '필요한 물품</b><small>눌러서 적용하거나 무대로 끌어다 놓으세요</small></div><div class="sp-tray-list">';
      var keyBase = (step.tag || ('s' + S.stepIdx)) + '|' + S.stepIdx;
      list.forEach(function (it, i) {
        var on = !!S.simTrayUsed[keyBase + '|' + i];
        h += '<button type="button" class="sp-tray-item' + (on ? ' used' : '') + '" data-act="sim-tray-item" data-i="' + i + '" data-drag="tray" aria-label="' + esc(it[0]) + (it[1] ? ' — 무대로 끌어다 적용' : '') + '" aria-pressed="' + on + '"><img src="' + itemIcon(it[0]) + '" alt=""><b>' + esc(it[0]) + '</b><small></small></button>';
      });
      h += '</div>';
      return h;
    }
    var mine = (S.trayOrder || []).filter(function (k) { return S.tray[k]; });
    h += '<div class="sp-tray-hd"><b>' + trayIc + '준비한 물품</b><small>무대로 끌어다 놓아 사용</small></div><div class="sp-tray-list">';
    if (!mine.length) h += '<div class="sp-tray-empty" style="grid-column:1/-1">담은 물품 없음</div>';
    mine.forEach(function (idx) {
      var it = S.items[idx]; if (!it) return;
      h += '<button type="button" class="sp-tray-item" data-act="tray-use" data-i="' + idx + '" data-drag="tray" aria-label="' + esc(it.name) + '"><img src="' + itemIcon(it.name) + '" alt=""><b>' + esc(it.name) + '</b><small></small></button>';
    });
    h += '</div>';
    return h;
  }
  /* v2.6.2 — 물품 보관함·트레이 스크롤 위치 유지 + 우측 끝 얇은 반투명 스크롤 인디케이터 */
  function trayScrollKey() {
    if (!S) return '';
    if (S.phase === 'run') { var st = curStep(); return 'run:' + S.stepIdx + ':' + ((st && st.tag) || ''); }
    return S.phase || '';
  }
  function updateTrayScroll() {
    if (!M || !M.refs.tray) return;
    var el = M.refs.tray, list = el.querySelector('.sp-tray-list'), ind = el.querySelector('.sp-tray-ind');
    if (!list || !ind) return;
    var ch = list.clientHeight, sh = list.scrollHeight;
    if (sh <= ch + 2 || ch <= 0) { ind.style.display = 'none'; return; }
    var tr = el.getBoundingClientRect(), lr = list.getBoundingClientRect();
    var pad = 3, trackH = Math.max(1, lr.height - pad * 2);
    var thumbH = Math.max(20, Math.round(trackH * ch / sh));
    var maxTop = Math.max(1, sh - ch), ratio = Math.max(0, Math.min(1, list.scrollTop / maxTop));
    ind.style.display = 'block';
    ind.style.left = (lr.right - tr.left - 5).toFixed(1) + 'px';
    ind.style.top = (lr.top - tr.top + pad + Math.round((trackH - thumbH) * ratio)).toFixed(1) + 'px';
    ind.style.height = thumbH.toFixed(1) + 'px';
  }
  function paintTray() {
    if (!M || !M.refs.tray) return;
    var show = S && S.phase !== 'done' && !S.hyg.open;
    var el = M.refs.tray;
    var key = trayScrollKey();
    var prevList = el.querySelector('.sp-tray-list');
    var keepTop = (prevList && el.getAttribute('data-tray-key') === key) ? prevList.scrollTop : 0;
    el.className = 'sp-tray' + (show ? '' : ' hidden');
    el.innerHTML = show ? trayHTML() : '';
    if (show) {
      el.setAttribute('data-tray-key', key);
      var ind = document.createElement('div');
      ind.className = 'sp-tray-ind'; ind.setAttribute('aria-hidden', 'true');
      el.appendChild(ind);
      var list = el.querySelector('.sp-tray-list');
      if (list && keepTop > 0) list.scrollTop = keepTop;
      updateTrayScroll();
    } else {
      el.removeAttribute('data-tray-key');
    }
  }

  /* ── 활력징후 스트립(접힌 EMR) ── */
  function paintVitals() {
    if (!M || !M.refs.vitals) return;
    var stepV = S && S.phase === 'run' ? curStep() : null;
    var emrExp = !!(S && S.phase !== 'done' && !S.hyg.open && (S.rxOpen || S.emrOpen || S.recordOpen));
    var show = S && S.phase !== 'done' && !S.hyg.open && !S.simDlg && !emrExp;
    M.refs.vitals.className = 'sp-vitals' + (show ? '' : ' hidden');
    if (!show) { M.refs.vitals.innerHTML = ''; return; }
    var p = S.patient || {}; var v = S.vitals || {};
    var need = false;
    M.refs.vitals.innerHTML = '<span class="sp-vt-tag">🩺 EMR</span>' +
      '<span class="sp-vt-item"><small>HR</small><b>' + (v.hr != null ? v.hr : '—') + '</b></span>' +
      '<span class="sp-vt-item"><small>BP</small><b>' + (v.sys != null ? (v.sys + '/' + v.dia) : '—') + '</b></span>' +
      '<span class="sp-vt-item"><small>RR</small><b>' + (v.rr != null ? v.rr : '—') + '</b></span>' +
      '<span class="sp-vt-item"><small>BT</small><b>' + (v.bt != null ? v.bt : '—') + '</b></span>' +
      '<span class="sp-vt-item"><small>SpO₂</small><b>' + (v.spo2 != null ? v.spo2 : '—') + '</b></span>' +
      '<span class="sp-vt-allergy' + (p.allergy && p.allergy !== '없음' ? ' warn' : '') + '">알레르기 ' + esc(p.allergy || '없음') + '</span>' +
      (need ? '<span class="sp-vt-need">처방 확인 필요</span>' : '');
  }

  /* ── 무대 오버레이(단계별 조작 UI) ── */
  function paintOverlay() {
    if (!M || !M.refs.overlay) return;
    if (!S) { M.refs.overlay.innerHTML = ''; return; }
    if (S.hyg.open) { M.refs.overlay.innerHTML = hygieneOverlayHTML(); return; }
    if (S.phase === 'prep') { M.refs.overlay.innerHTML = prepOverlayHTML(); return; }
    if (S.phase === 'run') { M.refs.overlay.innerHTML = runOverlayHTML(); return; }
    M.refs.overlay.innerHTML = '';
  }
  function prepOverlayHTML() {
    var L = prepLayout(); var h = '<div class="sp-prep">';
    var k = 0;
    (S.trayOrder || []).forEach(function (idx) {
      if (!S.tray[idx]) return;
      var it = S.items[idx]; var sl = L.slots[k]; if (!it || !sl) return; k++;
      h += '<span class="sp-cart-lb" style="left:' + sl.x.toFixed(1) + 'px;top:' + (sl.y + sl.size * 0.40).toFixed(1) + 'px">' + esc(it.name) + '</span>';
    });
    h += '</div>';
    return h;
  }
  function zonesHTML(step, stt) {
    var kind = (stt.kind || 'zones'); var h = '';
    if (kind === 'ruler') {
      var L = bgLayout(curBgName()); var sz = stageSize(); var x0 = L.x + (40 / 360) * L.w, x1 = L.x + (310 / 360) * L.w;
      h += '<div class="sp-ruler" id="sp-ruler" role="application" aria-label="눈금을 눌러 위치 선택"><div class="sp-ruler-scale">';
      for (var cm = 0; cm <= 30; cm++) { var px = cm / 30 * 100; var major = cm % 5 === 0; h += '<i class="' + (major ? 'major' : '') + '" style="left:' + px + '%"></i>' + (major ? '<em style="left:' + px + '%">' + cm + '</em>' : ''); }
      h += '</div><span class="sp-ruler-read">눈금을 눌러 위치를 정하세요</span></div>';
      return h;
    }
    /* v2.5.1 — 객관식 A/B/C 선택지 제거: 해부학적 부위를 무대에서 직접 터치. 연습 모드에서만 정답 부위에 글자 없는 은은한 유도 펄스를 띄운다 */
    var L2 = bgLayout(curBgName());
    var zs = resolveZones(step, stt);
    var showHint = !S || !S.isOsce;
    h += '<div class="sp-zones sp-zones-hint" aria-hidden="true">';
    zs.forEach(function (z, i) {
      if (!z.ok || !showHint) return;
      var x = L2.x + (z.x / 360) * L2.w, y = L2.y + (z.y / 220) * L2.h;
      var d = Math.max(40, (z.r / 360) * L2.w * 2.3);
      h += '<span class="sp-zone-pulse" style="left:' + x.toFixed(1) + 'px;top:' + y.toFixed(1) + 'px;width:' + d.toFixed(0) + 'px;height:' + d.toFixed(0) + 'px"></span>';
    });
    h += '</div>';
    return h;
  }
  function runOverlayHTML() {
    var step = curStep(); if (!step) return '';
    var g = S.gfx || {}; var sz = stageSize(); var ap = anchorPx();
    var h = '';
    var stages = step.stages || null;
    if (stages && stages.length > 1) {
      var si = g.stage || 0;
      h += '<div class="sp-stage-dots" aria-hidden="true">' + stages.map(function (_, di) { return '<i class="' + (di < si ? 'done' : di === si ? 'now' : '') + '"></i>'; }).join('') + '</div>';
    }
    if (step.type === 'hotspot') {
      var stt = (stages || [step])[g.stage || 0] || (stages || [step])[(stages || [step]).length - 1];
      h += zonesHTML(step, stt);
    } else if (step.type === 'drape') {
      var labels = ['바깥쪽', '왼쪽', '오른쪽', '몸 쪽']; var opened = g.opened || [];
      var half = Math.min(sz.w, sz.h) * 0.215;
      var spots = [[ap.x, ap.y - half], [ap.x - half, ap.y], [ap.x + half, ap.y], [ap.x, ap.y + half]];
      h += '<div class="sp-flaps">';
      labels.forEach(function (lb, i) {
        var op = opened.indexOf(i) !== -1;
        h += '<button type="button" class="sp-flap' + (op ? ' open' : '') + '" data-act="gfx-drape" data-i="' + i + '" style="left:' + spots[i][0].toFixed(1) + 'px;top:' + spots[i][1].toFixed(1) + 'px"' + (op ? ' disabled' : '') + '>' + (op ? '✓ ' : '') + lb + '</button>';
      });
      h += '</div>';
    } else if (step.type === 'waste') {
      var sorted = g.sorted || {};
      var L = bgLayout(curBgName());
      var WS = D25.wasteSharp || [0.435, 0.725], WG = D25.wasteGeneral || [0.53, 0.51]; var sp = { x: L.x + WS[0] * L.w, y: L.y + WS[1] * L.h }, gn = { x: L.x + WG[0] * L.w, y: L.y + WG[1] * L.h };
      h += '<div class="sp-waste-items">' + (step.items || []).map(function (it) {
        var done = !!sorted[it.id];
        return '<button type="button" class="sp-waste-item' + (g.sel === it.id ? ' sel' : '') + (done ? ' sorted' : '') + '" data-act="waste-item" data-id="' + esc(it.id) + '" data-drag="waste" aria-pressed="' + (g.sel === it.id) + '"><img src="' + itemIcon(it.label) + '" alt=""><span>' + esc(it.label) + '</span></button>';
      }).join('') + '</div>' +
      '<button type="button" class="sp-binbtn sharp" data-act="waste-bin" data-bin="sharp" style="left:' + sp.x.toFixed(1) + 'px;top:' + sp.y.toFixed(1) + 'px" aria-label="손상성 폐기물함"><span>⚠ 손상성 폐기물</span><small>바늘·카테터·주사침</small></button>' +
      '<button type="button" class="sp-binbtn general" data-act="waste-bin" data-bin="general" style="left:' + gn.x.toFixed(1) + 'px;top:' + gn.y.toFixed(1) + 'px" aria-label="일반 의료폐기물함"><span>🗑 일반 의료폐기물</span><small>솜·거즈·장갑·도뇨관</small></button>';
    } else if (step.type === 'disinfect') {
      var R = 0.27 * Math.min(sz.w, sz.h); var dry = g.phase === 'dry';
      h += '<div class="sp-dis-ring ' + (g.phase === 'scrub' ? 'scrub' : '') + (dry ? ' dry' : '') + '" id="gfx-disinfect" style="left:' + ap.x.toFixed(1) + 'px;top:' + ap.y.toFixed(1) + 'px;width:' + (R * 2).toFixed(1) + 'px;height:' + (R * 2).toFixed(1) + 'px"><span class="sp-dis-dot"></span>' + (g.phase === 'done' && g.ok ? '<span class="sp-dis-done">✓</span>' : '') + '</div>' +
        '<div class="sp-card" id="dis-card"><div class="sp-card-hd"><b>피부 소독</b><small>' + (dry ? '건조 중' : '원을 그리며 문지르기') + '</small></div>' +
        '<div class="sp-card-val" id="dis-pct">' + Math.round((g.cov || 0) * 100) + '<em>% 덮음</em></div>' +
        '<div class="sp-meter"><i id="dis-bar" style="width:' + Math.round((g.cov || 0) * 100) + '%"></i></div>' +
        '<div class="sp-card-note" id="dis-dry">' + (dry ? ('소독액 건조까지 <b id="dis-left">' + Math.max(0, Math.ceil((g.dryEnd - nowMs()) / 1000)) + '</b>초 — 기다려 주세요') : ('지름 ' + (((g.maxR || 0) * 2 * 22).toFixed(1)) + 'cm · 70% 이상 덮으면 완료')) + '</div></div>';
    } else if (step.type === 'angle') {
      var ang = g.angle == null ? 45 : g.angle, dep = g.depth || 0;
      var mnA = Math.min(sz.w, sz.h); var ar = ang * Math.PI / 180;
      var layerId = angleLayerId(step.mode, ang, dep);
      var targetLb = { im: '근육층', sc: '피하조직', id: '진피', iv: '정맥(혈관)' }[step.mode] || '';
      h += '<div class="sp-card" id="angle-card"><div class="sp-card-hd"><b>주사 각도 · 깊이</b><small id="angle-sub">' + (S.graded ? '확인 완료' : '무대를 드래그') + '</small></div>' +
        '<div class="sp-card-val"><span id="angle-val">' + ang + '</span><em>° · 깊이 </em><span id="depth-val">' + dep + '</span><em>%</em></div>' +
        '<div class="sp-angle-dial"><i id="angle-needle" style="transform:rotate(' + (ang - 90) + 'deg)"></i><em>' + ang + '°</em></div>' +
        '<div class="sp-meter"><i id="depth-bar" style="width:' + dep + '%"></i><span class="sp-zone-t" style="left:' + step.depMin + '%;width:' + (step.depMax - step.depMin) + '%"></span></div>' +
        '<div class="sp-card-note">↔ 드래그 = 각도 · ↕ 드래그 = 깊이' + (targetLb ? ' · 목표층 <b>' + targetLb + '</b>' : '') + '</div></div>' +
        /* v2.5.2 — 피부 단면도 위 실시간 각도 바늘 안내선(회전) + 각도 아크 */
        '<svg class="sp-needleguide ' + esc(step.mode || '') + '" style="left:' + ap.x.toFixed(1) + 'px;top:' + ap.y.toFixed(1) + 'px;width:' + (mnA * 0.52).toFixed(0) + 'px;height:' + (mnA * 0.52).toFixed(0) + 'px" viewBox="-100 -100 200 200" aria-hidden="true">' +
          '<line x1="-96" y1="0" x2="96" y2="0" class="sp-ng-surface"/>' +
          '<path class="sp-ng-arc" d="M 40 0 A 40 40 0 0 ' + (ang > 0 ? 1 : 0) + ' ' + (40 * Math.cos(ar)).toFixed(1) + ' ' + (40 * Math.sin(ar)).toFixed(1) + '"/>' +
          '<line class="sp-ng-needle" x1="' + (-Math.cos(ar) * 78).toFixed(1) + '" y1="' + (-Math.sin(ar) * 78).toFixed(1) + '" x2="' + (Math.cos(ar) * (10 + dep * 0.42)).toFixed(1) + '" y2="' + (Math.sin(ar) * (10 + dep * 0.42)).toFixed(1) + '"/>' +
          '<circle class="sp-ng-tip" cx="' + (Math.cos(ar) * (10 + dep * 0.42)).toFixed(1) + '" cy="' + (Math.sin(ar) * (10 + dep * 0.42)).toFixed(1) + '" r="4"/>' +
          '<circle class="sp-ng-entry" cx="0" cy="0" r="3.6"/>' +
          '<text class="sp-ng-txt" x="' + (56 * Math.cos(ar / 2)).toFixed(1) + '" y="' + (56 * Math.sin(ar / 2)).toFixed(1) + '">' + ang + '°</text>' +
        '</svg>' +
        (curBgName() === 'skin_layers' ? '<div class="sp-skinlabels" aria-hidden="true">' + (D25.skinLayers || []).map(function (ly) {
          var lp = bgPt(ly.uv[0], ly.uv[1]);
          return '<span class="sp-skinlayer' + (ly.id === layerId ? ' on' : '') + '" style="left:' + lp.x.toFixed(1) + 'px;top:' + lp.y.toFixed(1) + 'px">' + esc(ly.label) + '</span>';
        }).join('') + '</div>' : '') +
        /* v2.5.2 — 피하주사(SC) 핀치: 손가락으로 피부를 집어 올려 고정하는 연출을 뚜렷하게 */
        '<div class="sp-pinchhand ' + (step.mode === 'sc' ? 'sc' : 'press') + (dep > 0 || S.graded ? ' active' : '') + '" style="left:' + (ap.x - mnA * 0.33).toFixed(1) + 'px;top:' + (ap.y + mnA * 0.20).toFixed(1) + 'px;width:' + (mnA * 0.27).toFixed(0) + 'px;height:' + (mnA * 0.20).toFixed(0) + 'px">' +
          (step.mode === 'sc'
            ? '<svg viewBox="0 0 160 120" aria-hidden="true"><path class="ph-fold" d="M52 56 Q80 28 108 56 Q96 70 80 70 Q64 70 52 56 Z"/><path class="ph-foldline" d="M58 54 Q80 40 102 54"/><g class="ph-finger ph-a"><rect x="16" y="20" width="78" height="30" rx="15"/><ellipse cx="22" cy="35" rx="14" ry="15"/></g><g class="ph-finger ph-b"><rect x="66" y="20" width="78" height="30" rx="15"/><ellipse cx="138" cy="35" rx="14" ry="15"/></g></svg>'
            : '<svg viewBox="0 0 160 120" aria-hidden="true"><g class="ph-finger ph-a"><rect x="38" y="14" width="84" height="30" rx="15"/><ellipse cx="118" cy="29" rx="14" ry="15"/></g><path class="ph-foldline" d="M96 54 Q112 58 128 54"/></svg>') +
          '<span class="sp-pinch-tx">' + (step.mode === 'sc' ? '🤏 피부 고정(핀치)' : '✋ 피부 고정') + '</span></div>' +
        '<div class="sp-angle-badge" id="angle-badge" style="left:' + (ap.x + mnA * 0.16).toFixed(1) + 'px;top:' + (ap.y - mnA * 0.20).toFixed(1) + 'px"><b id="angle-badge-v">' + ang + '°</b><small>목표 ' + step.angMin + '~' + step.angMax + '°</small></div>' +
        ((step.mode === 'iv' || step.mode === 'cath' || step.mode === 'sc') ? '<div class="sp-angle-hint" style="left:' + (ap.x + mnA * 0.10).toFixed(1) + 'px;top:' + (ap.y + mnA * 0.34).toFixed(1) + 'px">' + (step.mode === 'sc' ? '45°로 피부를 집어 올린 곳에 찌른 뒤 깊이만 조절' : '45°로 찌른 뒤 15~30°로 낮춰 넣기') + '</div>' : '');
    } else if (step.type === 'meter') {
      var mp2 = meterStagePts(); var mpos = S.gfx.meterPos || { x: mp2.start.x, y: mp2.start.y };
      var mSize = clamp(Math.min(sz.w, sz.h) * 0.26, 96, 210);
      var mphase = S.gfx.meterPhase || 'idle'; var mval = S.gfx.meterVal || step.value || 184;
      var mdone = mphase === 'measured' || S.graded;
      h += '<div class="sp-blooddrop' + (mdone ? ' done' : '') + (mphase === 'measuring' ? ' reading' : '') + '" style="left:' + mp2.drop.x.toFixed(1) + 'px;top:' + mp2.drop.y.toFixed(1) + 'px"><i></i><span>혈액 방울</span></div>' +
        '<div class="sp-meterdrag' + (mdone ? ' done' : '') + (mphase === 'measuring' ? ' measuring' : '') + '" id="sp-meterdrag" data-dragdom="meter" role="button" aria-label="혈당측정기를 끌어 혈액 방울에 대기" style="left:' + (mpos.x - mSize / 2).toFixed(1) + 'px;top:' + (mpos.y - mSize * 0.32).toFixed(1) + 'px;width:' + mSize.toFixed(0) + 'px;height:' + (mSize * 0.72).toFixed(0) + 'px">' +
          '<img src="' + TOOL_DIR + 'glucometer.webp" alt="" draggable="false"><span class="sp-meterstrip"></span>' +
          (mphase === 'measuring' ? '<b class="sp-meterscan">측정 중…</b>' : '') + '</div>' +
        '<div class="sp-card" id="meter-card"><div class="sp-card-hd"><b>혈당 측정</b><small>' + (mdone ? '측정 완료' : mphase === 'measuring' ? '측정 중…' : '혈당측정기 드래그') + '</small></div>' +
          '<div class="sp-card-val" id="meter-val">' + (mdone ? (mval + ' <em>mg/dL</em>') : mphase === 'measuring' ? '측정 중<span class="sp-dots">…</span>' : '— <em>mg/dL</em>') + '</div>' +
          '<div class="sp-card-note">' + (mdone ? '검사지에 혈액이 흡수되어 수치가 표시되었습니다.' : '혈당측정기를 손끝 혈액 방울 위로 끌어다 대세요.') + '</div></div>' +
        '<div class="sp-dragtag" style="left:' + mp2.start.x.toFixed(1) + 'px;top:' + (mp2.start.y - mSize * 0.50).toFixed(1) + 'px">↔ 혈당측정기를 끌어 혈액 방울에 대세요</div>';
    } else if (step.type === 'draw') {
      var dstep = step; var dv = S.gfx.drawVal || 0; var dmax = dstep.max || 20; var dpct = clamp(dv / Math.max(1e-6, dmax), 0, 1) * 100;
      var dFmt = function (x) { return dstep.fmt ? Number(x).toFixed(dstep.fmt) : String(Math.round(x)); };
      var dTgt = dstep.dose != null ? dstep.dose : (dstep.target ? dstep.target[0] : 8);
      var dOk = Math.abs(dv - dTgt) < 1e-9;
      var Ld = bgLayout('insulin_vial'); var mnD = Math.min(sz.w, sz.h);
      var barX = Ld.x + 0.323 * Ld.w; var barTop = Ld.y + 0.470 * Ld.h; var barBot = Ld.y + 0.800 * Ld.h; var barW = Ld.w * 0.030;
      var handleY0 = Ld.y + 0.860 * Ld.h; var hSpan = Ld.h * 0.072;
      var tgtPct = clamp(dTgt / Math.max(1e-6, dmax), 0, 1) * 100;
      h += '<div class="sp-drawfill" id="draw-fill" style="left:' + (barX - barW / 2).toFixed(1) + 'px;top:' + (barTop + (barBot - barTop) * 0.14).toFixed(1) + 'px;width:' + barW.toFixed(1) + 'px;height:' + (8 + dpct * 0.46).toFixed(1) + '%"></div>' +
        '<div class="sp-dragtag" style="left:' + (barX + Ld.w * 0.215).toFixed(1) + 'px;top:' + (barBot - Ld.h * 0.03).toFixed(1) + 'px">↕ 피스톤을 아래로 드래그해 용량을 뽑으세요</div>' +
        '<div class="sp-mlbubble" id="draw-bubble" style="left:' + (barX - Ld.w * 0.115).toFixed(1) + 'px;top:' + (barTop - Ld.h * 0.02).toFixed(1) + 'px"><b>' + dFmt(dv) + '</b><em>' + esc(dstep.unit || '단위') + '</em></div>' +
        '<div class="sp-drawhandle' + (S.graded ? ' done' : '') + '" id="draw-handle" data-dragdom="draw" role="slider" aria-label="주사기 피스톤을 아래로 당겨 용량 뽑기" aria-valuemin="0" aria-valuemax="' + dmax + '" aria-valuenow="' + dFmt(dv) + '" data-y0="' + handleY0.toFixed(1) + '" data-span="' + hSpan.toFixed(1) + '" style="left:' + barX.toFixed(1) + 'px;top:' + (handleY0 + (dpct / 100) * hSpan).toFixed(1) + 'px"><i></i></div>' +
        '<div class="sp-card" id="draw-card"><div class="sp-card-hd"><b>인슐린 바이알 흡인</b><small>' + (S.graded ? '확인 완료' : '피스톤 ↕ 드래그') + '</small></div>' +
          '<div class="sp-card-val"><span id="draw-val">' + dFmt(dv) + '</span><em> / ' + dFmt(dTgt) + ' ' + esc(dstep.unit || '단위') + '</em></div>' +
          '<div class="sp-meter"><i id="draw-bar" style="width:' + dpct.toFixed(1) + '%"></i><span class="sp-zone-t" style="left:' + (tgtPct - 2.5).toFixed(1) + '%;width:5%"></span></div>' +
          '<div class="sp-card-note' + (dOk ? ' ok' : '') + '" id="draw-fb">' + (dOk ? '✓ 처방 용량과 일치합니다 — 이 용량으로 뽑기를 누르세요' : ('목표 ' + dFmt(dTgt) + ' ' + esc(dstep.unit || '단위'))) + '</div></div>';
    } else if (step.type === 'piston') {
      var pstep = step; var pv = S.gfx.pistonVal || 0; var pmax = pstep.max || 50; var ppct = clamp(pv / Math.max(1e-6, pmax), 0, 1) * 100;
      var ptgt = pstep.target ? pstep.target[0] : 43;
      var Lp2 = bgLayout('enema_anatomy'); var apP = bgPt(0.480, 0.790);
      var pH = Math.min(Lp2.h * 0.22, 165); var pW = pH * 120 / 260;
      var syCx = apP.x + Lp2.w * 0.115; var pTop = apP.y - pH * 0.18; var pBarBot = pTop + (176 / 260) * pH;
      var pOk = pv >= ptgt - 1e-9 || S.graded;
      h += '<svg class="sp-piston-assembly" style="left:' + (syCx - pW / 2).toFixed(1) + 'px;top:' + pTop.toFixed(1) + 'px;width:' + pW.toFixed(0) + 'px;height:' + pH.toFixed(0) + 'px" viewBox="0 0 120 260" aria-hidden="true">' +
          '<path class="pa-tube" d="M -150 34 Q -30 8 96 8"/>' +
          '<rect class="pa-barrel" x="44" y="26" width="32" height="150" rx="9"/><rect class="pa-fluid" id="piston-fluid" x="47" y="30" width="26" height="0" rx="6"/>' +
          '<g class="pa-ticks">' + (function () { var tk = ''; for (var ti = 0; ti <= 10; ti++) { tk += '<line x1="' + (ti % 5 === 0 ? 56 : 60) + '" y1="' + (36 + ti * 13) + '" x2="72" y2="' + (36 + ti * 13) + '"/>'; } return tk; })() + '</g>' +
          '<rect class="pa-flange" x="32" y="176" width="56" height="8" rx="4"/>' +
        '</svg>' +
        '<div class="sp-pistonhandle' + (S.graded ? ' done' : '') + '" id="piston-handle" data-dragdom="piston" role="slider" aria-label="관장 주사기 피스톤을 위로 밀어 주입" aria-valuemin="0" aria-valuemax="' + pmax + '" aria-valuenow="' + Math.round(pv) + '" style="left:' + syCx.toFixed(1) + 'px;top:' + (pBarBot + pH * 0.06).toFixed(1) + 'px"><i></i><span>밀기</span></div>' +
        '<div class="sp-mlbubble piston" id="piston-bubble" style="left:' + (apP.x - Lp2.w * 0.155).toFixed(1) + 'px;top:' + (apP.y - Lp2.h * 0.20).toFixed(1) + 'px">' + Math.round(pv) + '<em>/' + pmax + 'mL</em></div>' +
        '<div class="sp-card" id="piston-card"><div class="sp-card-hd"><b>관장액 주입</b><small>' + (S.graded || pOk ? '주입 완료' : '피스톤 ↑ 드래그') + '</small></div>' +
          '<div class="sp-card-val"><span id="piston-val">' + Math.round(pv) + '</span><em> / ' + pmax + ' mL</em></div>' +
          '<div class="sp-meter"><i id="piston-bar" style="width:' + ppct.toFixed(1) + '%"></i><span class="sp-zone-t" style="left:' + (ptgt / pmax * 100).toFixed(1) + '%;width:' + ((pmax - ptgt) / pmax * 100).toFixed(1) + '%"></span></div>' +
          '<div class="sp-card-note" id="piston-fb">직장·항문 단면도 — 피스톤을 위로 밀어 <b>' + ptgt + ' mL</b>까지 천천히 주입하세요</div></div>';
    } else if (step.type === 'slider') {
      var sv = g.sliderVal == null ? sliderInitial(step) : g.sliderVal;
      var span = step.max - step.min; var pctV = clamp((sv - step.min) / Math.max(1e-6, span), 0, 1) * 100;
      var zL = clamp((step.target[0] - step.min) / Math.max(1e-6, span), 0, 1) * 100, zW = clamp((step.target[1] - step.target[0]) / Math.max(1e-6, span), 0, 1) * 100;
      if (isDripRateStep(step)) {
        var inR = sv >= step.target[0] - 1e-9 && sv <= step.target[1] + 1e-9;
        h += '<div class="sp-card" id="sl-card"><div class="sp-card-hd"><b>수액 점적 속도</b><small>롤러 클램프 ↕ 드래그</small></div>' +
          '<div class="sp-card-row" style="margin-top:0"><div class="sp-card-cell"><small>실시간 방울</small><b><span id="drip-rate">' + Math.round(g.measuredGtt || 0) + '</span><em>gtt/min</em></b></div>' +
          '<div class="sp-card-cell"><small>누적 방울</small><b><span id="drip-count">' + (g.dropCount || 0) + '</span><em>방울</em></b></div></div>' +
          '<div class="sp-card-val" style="margin-top:6px">' + esc(sliderText(step, sv)) + ' <em id="sl-val-sub"></em></div>' +
          '<div class="sp-meter"><i id="sl-bar" style="width:' + pctV.toFixed(1) + '%"></i><span class="sp-zone-t" style="left:' + zL.toFixed(1) + '%;width:' + zW.toFixed(1) + '%"></span></div>' +
          '<div class="sp-card-fb' + (inR ? ' ok' : '') + '" id="drip-fb">' + (inR ? '✅ 적정 속도예요! 잘하고 있습니다' : ('처방 목표 ' + step.target[0] + '~' + step.target[1] + ' gtt/min')) + '</div></div>';
      } else if (isPenDial(step)) {
        /* v2.5.2 — 인슐린 펜: 실제 회전 다이얼 UI로 눈금(0~max)을 맞춘다 */
        var penFrac = clamp((sv - step.min) / Math.max(1e-6, span), 0, 1);
        var penDeg = -135 + penFrac * 270;
        var mnP = Math.min(sz.w, sz.h); var dSize = clamp(mnP * 0.34, 150, 250);
        var tickS = '';
        for (var ti2 = 0; ti2 <= 30; ti2++) {
          var ta = (-135 + ti2 / 30 * 270) * Math.PI / 180; var sA = Math.sin(ta), cA = -Math.cos(ta); var maj = ti2 % 5 === 0;
          tickS += '<line class="' + (maj ? 'maj' : '') + '" x1="' + (sA * 43).toFixed(1) + '" y1="' + (cA * 43).toFixed(1) + '" x2="' + (sA * (maj ? 50 : 47)).toFixed(1) + '" y2="' + (cA * (maj ? 50 : 47)).toFixed(1) + '"/>';
          if (maj) tickS += '<text x="' + (sA * 36).toFixed(1) + '" y="' + (cA * 36 + 3).toFixed(1) + '">' + ti2 + '</text>';
        }
        h += '<div class="sp-pendial" style="left:' + ap.x.toFixed(1) + 'px;top:' + ap.y.toFixed(1) + 'px;width:' + dSize.toFixed(0) + 'px;height:' + dSize.toFixed(0) + 'px">' +
          '<svg viewBox="-60 -60 120 120" aria-hidden="true"><circle cx="0" cy="0" r="46" class="pd-ring"/><g class="pd-ticks">' + tickS + '</g>' +
          '<g id="pen-knob" transform="rotate(' + penDeg.toFixed(1) + ')"><circle cx="0" cy="0" r="25" class="pd-knob"/><line x1="0" y1="0" x2="0" y2="-22" class="pd-pointer"/><circle cx="0" cy="-22" r="3.4" class="pd-dot"/></g></svg>' +
          '<div class="sp-penwindow"><small>용량 창</small><b><span id="pen-val">' + (step.fmt ? Number(sv).toFixed(step.fmt) : Math.round(sv)) + '</span><em>단위</em></b></div></div>' +
          '<div class="sp-card" id="sl-card"><div class="sp-card-hd"><b>인슐린 펜 다이얼</b><small>' + (S.graded ? '확인 완료' : '다이얼을 회전(드래그)') + '</small></div>' +
          '<div class="sp-card-val"><span id="pen-val2">' + Math.round(sv) + '</span><em> / 목표 ' + step.target[0] + ' ' + esc(step.unit || '단위') + '</em></div>' +
          '<div class="sp-meter"><i id="sl-bar" style="width:' + pctV.toFixed(1) + '%"></i><span class="sp-zone-t" style="left:' + zL.toFixed(1) + '%;width:' + Math.max(2, zW).toFixed(1) + '%"></span></div>' +
          '<div class="sp-card-note" id="sl-fb">↻ 다이얼을 돌려 용량 창을 <b>' + step.target[0] + ' ' + esc(step.unit || '단위') + '</b>에 맞추세요</div></div>';
      } else {
        if (step.variant === 'syringe') h += '<div class="sp-mlbadge" id="ml-badge" style="left:' + (ap.x - Math.min(sz.w, sz.h) * 0.02).toFixed(1) + 'px;top:' + (ap.y - Math.min(sz.w, sz.h) * 0.19).toFixed(1) + 'px"><b>' + (step.fmt ? Number(sv).toFixed(step.fmt) : Math.round(sv)) + '</b> / ' + step.target[1] + ' ' + esc(step.unit || 'mL') + '</div>';
        var isPen = step.variant2 === 'insulin';
        h += '<div class="sp-card" id="sl-card"><div class="sp-card-hd"><b>' + esc(step.tag || '수치 조절') + '</b><small>' + (step.variant === 'bed' ? '위·아래로 드래그' : isPen ? '펜 다이얼을 돌려 용량 맞추기 ↔' : '좌우로 드래그') + '</small></div>' +
          '<div class="sp-card-val" id="sl-val">' + esc(sliderText(step, sv)) + '</div>' +
          '<div class="sp-meter"><i id="sl-bar" style="width:' + pctV.toFixed(1) + '%"></i><span class="sp-zone-t" style="left:' + zL.toFixed(1) + '%;width:' + zW.toFixed(1) + '%"></span></div>' +
          '<div class="sp-card-note" id="sl-fb">목표 ' + esc(sliderText(step, step.target[0]) + ' ~ ' + sliderText(step, step.target[1])) + '</div></div>';
      }
    } else if (step.type === 'hold' && step.variant === 'cpr' && g.cprPhase === 'breath') {
      var bcnt = Math.min(2, g.cprBreath || 0);
      var mx = ap.x - Math.min(sz.w, sz.h) * 0.24, my = ap.y - Math.min(sz.w, sz.h) * 0.10;
      var lw = Math.min(sz.w, sz.h) * 0.42;
      h += '<div class="sp-lung" id="sp-lung" style="left:' + ap.x.toFixed(1) + 'px;top:' + ap.y.toFixed(1) + 'px;width:' + lw.toFixed(0) + 'px;--bp:' + (g.breathP || 0).toFixed(3) + '">' +
        '<svg viewBox="0 0 200 120" aria-hidden="true"><path class="sp-lung-tra" d="M100 14 V52 M100 52 C84 40 62 40 52 56 C40 76 46 102 68 106 C90 110 98 94 100 78 C102 94 110 110 132 106 C154 102 160 76 148 56 C138 40 116 40 100 52 Z"/><path class="sp-lung-left" d="M96 54 C82 44 64 44 56 58 C46 76 52 98 70 102 C88 106 96 92 97 78 Z"/><path class="sp-lung-right" d="M104 54 C118 44 136 44 144 58 C154 76 148 98 130 102 C112 106 104 92 103 78 Z"/></svg>' +
        '<span class="sp-lung-cap">' + (bcnt >= 2 ? '가슴이 올라와요' : '폐 팽창') + '</span></div>' +
        '<div class="sp-card" id="cpr-card"><div class="sp-card-hd"><b>인공호흡</b><small id="breath-lbl">' + ((g.breathP || 0) >= 0.72 ? '가슴이 올라와요 ✓' : ((g.breathP || 0) > 0.12 ? '불어넣는 중…' : '기도 열림 · 입에 대고 누르기')) + '</small></div>' +
        '<div class="sp-card-row" style="margin-top:0"><div class="sp-card-cell"><small>호흡 횟수</small><b><span id="breath-cnt">' + bcnt + '</span><em>/2</em></b></div></div>' +
        '<div class="sp-meter"><i id="breath-bar" style="width:' + Math.round((g.breathP || 0) * 100) + '%"></i><span class="sp-zone-t" style="left:72%;width:28%"></span></div>' +
        '<div class="sp-card-note">① 기도 열기(머리 젖히기) → ② 입에 대고 누르는 동안 불어넣기 → 가슴이 올라오면 뗍니다</div></div>' +
        '<button type="button" class="sp-holdbtn cpr breath' + (S.graded ? ' done' : '') + '" data-hold="cpr" style="left:' + mx.toFixed(1) + 'px;top:' + my.toFixed(1) + 'px" aria-label="환자 입에 대고 누르고 있어 숨 불어넣기"><span class="sp-cpr-tx">' + (S.graded ? '완료' : '기도 열고<br>불어넣기') + '</span></button>';
    } else if (step.type === 'hold' && step.variant === 'cpr') {
      var bpm = Math.round(g.cprBpm || 0), cnt = Math.min(30, g.cprCount || 0), dpt = g.cprDepth || 0;
      h += '<div class="sp-card" id="cpr-card"><div class="sp-card-hd"><b>가슴압박</b><small id="cpr-sub">' + (S.graded ? '완료' : '흉부를 연타하세요') + '</small></div>' +
        '<div class="sp-card-row" style="margin-top:0"><div class="sp-card-cell"><small>압박 속도 · 적정 100~120</small><b><span id="cpr-bpm">' + bpm + '</span><em>회/분</em></b></div></div>' +
        '<div class="sp-meter' + ((bpm && (bpm < 100 || bpm > 120)) ? ' bad' : '') + '" id="cpr-meter"><i id="cpr-bar" style="width:' + Math.min(100, bpm ? (bpm / 180 * 100) : 0).toFixed(1) + '%"></i><span class="sp-zone-t" style="left:' + (100 / 180 * 100).toFixed(1) + '%;width:' + (20 / 180 * 100).toFixed(1) + '%"></span></div>' +
        '<div class="sp-card-row"><div class="sp-card-cell"><small>압박 횟수</small><b><span id="cpr-count">' + cnt + '</span><em>/30</em></b></div>' +
        '<div class="sp-card-cell"><small>압박 깊이 · 적정 5~6</small><b><span id="cpr-depth">' + (dpt ? dpt.toFixed(1) : '0.0') + '</span><em>cm</em></b></div></div></div>' +
        '<button type="button" class="sp-holdbtn cpr' + (S.graded ? ' done' : '') + '" data-hold="cpr" style="left:' + ap.x.toFixed(1) + 'px;top:' + ap.y.toFixed(1) + 'px" aria-label="환자 흉부를 반복해서 눌러 가슴압박하기"><span class="sp-cpr-tx">' + (S.graded ? '압박 완료' : '흉부<br>연타') + '</span></button>';
    } else if (step.type === 'hold') {
      var v = g.val || 0, pctH = clamp(v / step.scaleMax * 100, 0, 100);
      var vTxt = (step.variant === 'o2') ? v.toFixed(1) + ' L/min' : (Math.round(v) + (step.unit || ''));
      var icon = step.variant === 'count' ? 'watch' : step.variant === 'drip' ? 'tubing' : step.variant === 'suction' ? 'catheter' : step.variant === 'balloon' ? 'syringe' : step.variant === 'drain' ? 'basin' : step.variant === 'o2' ? 'o2mask' : step.variant === 'tube' ? 'catheter' : 'watch';
      var lbl = step.variant === 'suction' ? '누르고 있으면 흡인' : step.variant === 'o2' ? '누르고 있어 유량' : step.variant === 'count' ? '누르고 있어 세기' : '누르고 있기';
      h += '<div class="sp-card" id="hold-card"><div class="sp-card-hd"><b>' + esc(step.tag || '조절') + '</b><small id="hold-sub">' + (S.graded ? '완료' : '목표 ' + step.target[0] + '~' + step.target[1] + ' ' + esc(step.unit || '')) + '</small></div>' +
        '<div class="sp-card-val" id="hold-val">' + esc(vTxt) + '</div>' +
        '<div class="sp-meter"><i id="hold-bar" style="width:' + pctH.toFixed(1) + '%"></i><span class="sp-zone-t" style="left:' + (step.target[0] / step.scaleMax * 100).toFixed(1) + '%;width:' + ((step.target[1] - step.target[0]) / step.scaleMax * 100).toFixed(1) + '%"></span></div></div>' +
        '<button type="button" class="sp-holdbtn' + (S.graded ? ' done' : '') + '" data-hold="gauge" style="left:' + ap.x.toFixed(1) + 'px;top:' + ap.y.toFixed(1) + 'px"><img src="' + TOOL_DIR + icon + '.webp" alt=""><span>' + (S.graded ? '완료 ✓' : lbl) + '</span></button>';
      if (step.variant === 'balloon') h += '<div class="sp-mlbadge" id="ml-badge" style="left:' + (ap.x - Math.min(sz.w, sz.h) * 0.02).toFixed(1) + 'px;top:' + (ap.y - Math.min(sz.w, sz.h) * 0.19).toFixed(1) + 'px"><b>' + (Math.round((g.val || 0) * 10) / 10) + '</b> / ' + step.scaleMax + ' ' + esc(step.unit || 'mL') + '</div>';
    } else if (step.type === 'vitals_thermo') {
      var doneT = g.phase === 'done' || S.graded;
      h += '<div class="sp-card" id="hold-card"><div class="sp-card-hd"><b>체온 측정</b><small>' + (S.id === 28 ? '신생아 액와' : '액와(겨드랑이)') + '</small></div>' +
        '<div class="sp-card-val" id="thermo-read">' + (doneT ? esc(step.temp + '℃') : (g.val > 0 ? '· · ·' : '--.-')) + '</div>' +
        '<div class="sp-meter"><i id="thermo-bar" style="width:' + (doneT ? 100 : Math.round((g.val || 0) * 100)) + '%"></i></div>' +
        '<div class="sp-card-note">' + (doneT ? '측정 완료 · 표시음 후 1~2분 더 두어요' : '체온계를 누르고 있어 측정') + '</div></div>' +
        '<button type="button" class="sp-holdbtn' + (doneT ? ' done' : '') + '" data-hold="thermo" style="left:' + ap.x.toFixed(1) + 'px;top:' + ap.y.toFixed(1) + 'px"><img src="' + TOOL_DIR + 'thermometer.webp" alt=""><span>' + (doneT ? '측정 완료 ✓' : '누르고 있어 측정') + '</span></button>';
    } else if (step.type === 'gauge_bp') {
      var phase = g.phase;
      h += '<div class="sp-bpdial" id="bp-dial" style="left:' + ap.x.toFixed(1) + 'px;top:' + ap.y.toFixed(1) + 'px"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92" class="sp-bp-face"/><circle cx="100" cy="100" r="78" class="sp-bp-ring"/>' + (function () { var t = ''; for (var i = 0; i <= 30; i++) { var a = (150 + i * 240 / 30) * Math.PI / 180; var c1 = Math.cos(a), s1 = Math.sin(a); t += '<line x1="' + (100 + c1 * 66).toFixed(1) + '" y1="' + (100 + s1 * 66).toFixed(1) + '" x2="' + (100 + c1 * (i % 5 === 0 ? 54 : 60)).toFixed(1) + '" y2="' + (100 + s1 * (i % 5 === 0 ? 54 : 60)).toFixed(1) + '" class="' + (i % 5 === 0 ? 'maj' : '') + '"/>'; } return t; })() + '<line id="bp-needle" x1="100" y1="100" x2="100" y2="26" class="sp-bp-needle" style="transform:rotate(' + (phase === 'idle' ? 0 : (150 - (220 - (g.bpP || 220)) / 300 * 240)) + 'deg)"/><text x="100" y="132" text-anchor="middle" class="sp-bp-val" id="bp-dial-val">' + (phase === 'idle' ? '대기' : Math.round(phase === 'measuring' ? (220 - (g.bpP || 220)) : 220)) + '</text></svg><span class="sp-bp-mark" id="bp-mark-s">제1음 ' + step.sys + '</span><span class="sp-bp-mark dia" id="bp-mark-d">제5음 ' + step.dia + '</span></div>';
      if (phase === 'idle') h += '<button type="button" class="sp-holdbtn" data-act="bp-start" id="bp-start" style="left:' + (L2x((D25.bpBulb || [0.215, 0.29])[0])).toFixed(1) + 'px;top:' + (L2y((D25.bpBulb || [0.215, 0.29])[1])).toFixed(1) + 'px"><img src="' + TOOL_DIR + 'cuff.webp" alt=""><span>벌브를 눌러 측정 시작</span></button>';
      if (phase === 'done' && !S.graded) {
        h += '<div class="sp-card" id="bp-card"><div class="sp-card-hd"><b>혈압 판독</b><small>눈금을 입력하세요</small></div>' +
          '<div class="sp-bprow"><label>수축기<input id="bp-sys" type="number" inputmode="numeric" placeholder="0"><em>mmHg</em></label><span class="sp-bp-sep">/</span><label>이완기<input id="bp-dia" type="number" inputmode="numeric" placeholder="0"><em>mmHg</em></label><button type="button" class="sp-btn" data-act="bp-confirm">확인</button></div></div>';
      }
    } else if (step.type === 'rx') {
      // EMR 패널이 주역
    } else if (step.type === 'choice' || step.type === 'num' || step.type === 'order') {
      h += qcardHTML(step);
    }
    return h;
  }
  function L2x(u) { var L = bgLayout('bp_gauge'); return L.x + u * L.w; }
  function L2y(v) { var L = bgLayout('bp_gauge'); return L.y + v * L.h; }
  function qcardHTML(step) {
    var answered = S.graded; var h = '<section class="sp-qcard">';
    if (step.type === 'choice') {
      h += '<h3><span class="sp-qtag">' + esc(step.tag || '확인 문제') + '</span><span>' + esc(step.q || '') + '</span></h3><div class="sp-opts">';
      (step.opts || []).forEach(function (o, oi) {
        var cls = 'sp-opt'; if (answered) cls += o.ok ? ' correct' : (oi === S.pick ? ' wrong' : ' dim');
        h += '<button type="button" class="' + cls + '" data-act="lab-opt" data-i="' + oi + '"' + (answered ? ' disabled' : '') + '><span class="ltr">' + ['A', 'B', 'C', 'D', 'E'][oi] + '</span><span>' + esc(o.t) + '</span></button>';
      });
      h += '</div>';
      if (answered) {
        var chosen = (step.opts || [])[S.pick]; var okOpt = (step.opts || []).filter(function (o) { return o.ok; })[0]; var ptsC = step.pts || (step.emergency ? 5 : 2);
        h += chosen && chosen.ok ? '<div class="sp-qfb"><b>정답!</b> ' + esc(chosen.fb) + '</div>' : '<div class="sp-qfb bad"><b>오답 −' + ptsC + '점</b> ' + esc(chosen ? chosen.fb : '') + '<div class="ans"><b>정답: ' + esc(okOpt ? okOpt.t : '') + '</b><br>' + esc(okOpt ? okOpt.fb : '') + '</div></div>';
      }
    } else if (step.type === 'num') {
      var correctNum = answered && Math.abs(S.pick - step.answer) <= (step.tol || 0) + 1e-9;
      h += '<h3><span class="sp-qtag">' + esc(step.tag || '수치') + '</span><span>' + esc(step.q || '') + '</span></h3>' +
        '<div class="sp-numrow"><input id="lab-num" type="number" inputmode="decimal" step="any" placeholder="숫자 입력" value="' + esc(S.numVal) + '"' + (answered ? ' disabled' : '') + ' aria-label="답 입력"><span>' + esc(step.unit || '') + '</span>' + (!answered ? '<button type="button" class="sp-btn" data-act="lab-num-submit">확인</button>' : '') + '</div>' +
        (answered ? (correctNum ? '<div class="sp-qfb"><b>정답!</b> ' + esc(step.fb) + '</div>' : '<div class="sp-qfb bad"><b>오답 −2점</b> 정답은 <b>' + esc(String(step.answer) + ' ' + (step.unit || '')) + '</b>입니다. ' + esc(step.fb) + '</div>') : '');
    } else if (step.type === 'order') {
      h += '<h3><span class="sp-qtag">' + esc(step.tag || '순서') + '</span><span>' + esc(step.q || '') + '</span></h3>';
      h += '<div class="sp-ordans">' + (S.order.length ? S.order.map(function (idx, pos) {
        var good = answered ? idx === pos : null;
        return '<div class="sp-orditem' + (answered ? (good ? ' ok' : ' bad') : '') + '"><span class="n">' + (pos + 1) + '</span><span>' + esc(step.items[idx]) + '</span>' + (answered ? '<span style="margin-left:auto">' + (good ? '✓' : '✗') + '</span>' : '') + '</div>';
      }).join('') : '<div class="sp-muted">아래 보기에서 순서대로 눌러 보세요.</div>') + '</div>';
      if (!answered) {
        var left = S.orderPool.filter(function (idx) { return S.order.indexOf(idx) === -1; });
        h += '<div class="sp-pool">' + left.map(function (idx) { return '<button type="button" data-act="lab-ord-pick" data-i="' + idx + '">' + esc(step.items[idx]) + '</button>'; }).join('') + '</div>' +
          '<div class="sp-qactions">' + (S.order.length ? '<button type="button" class="sp-btn" data-act="lab-ord-undo">마지막 빼기</button>' : '') + '<button type="button" class="sp-btn primary" data-act="lab-ord-submit"' + (S.order.length === step.items.length ? '' : ' disabled') + '>순서 확인</button></div>';
      } else {
        var badN = S.order.filter(function (idx, pos) { return idx !== pos; }).length;
        h += '<div class="sp-qfb' + (badN ? ' bad' : '') + '"><b>' + (badN ? '순서 오류 ' + badN + '곳 (−' + badN + '점)' : '정답!') + '</b> ' + esc(step.fb) + '<div class="ans"><b>정답 순서</b><br>' + step.items.map(function (tx, i) { return (i + 1) + '. ' + esc(tx); }).join('<br>') + '</div></div>';
      }
    }
    h += '</section>';
    return h;
  }
  function hygieneOverlayHTML() {
    var hy = S.hyg; var sz = stageSize(); var h = '';
    var prog = Math.round((hy.prog || 0) * 100); var c = 2 * Math.PI * 14;
    h += '<div class="sp-hygpill" data-method="' + hy.method + '">' +
      '<span class="sp-hygring"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="14" class="sp-hyg-tr"/><circle cx="18" cy="18" r="14" id="hyg-ring-c" class="sp-hyg-val" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - (hy.prog || 0))).toFixed(1) + '"/></svg><b id="hyg-pct">' + prog + '%</b></span>' +
      '<span class="sp-hygtxt"><b id="hyg-step">' + esc(hygStepText(hy)) + '</b><em id="hyg-msg">' + esc(hygMsgText(hy)) + '</em></span>' +
      '<span class="sp-hygdots" aria-hidden="true">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<i class="' + (i < (hy.step || 0) ? 'on' : i === (hy.step || 0) && hy.phase === 'rub' ? 'now' : '') + '"></i>'; }).join('') + '</span>' +
      '<button type="button" class="sp-tb-x" data-act="hyg-close" aria-label="손위생 닫기">×</button></div>';
    if (hy.phase === 'pump') {
      var dpx = hygFromImgUV((HYG_CFG.dispenser || [0.885, 0.26])[0], (HYG_CFG.dispenser || [0.885, 0.26])[1]);
      h += '<button type="button" class="sp-pumpbtn" data-act="hyg-pump" style="left:' + dpx.x.toFixed(1) + 'px;top:' + (dpx.y + 30).toFixed(1) + 'px"><img src="' + TOOL_DIR + 'dispenser.webp" alt=""><span>눌러서 겔 받기</span></button>';
    } else if (hy.phase === 'rub') {
      var zones = hygRegions()[Math.min(5, hy.step || 0)] || [[0.5, 0.5, 0.1, 0.1]];
      zones.forEach(function (z, zi) {
        var p = hygFromImgUV(z[0], z[1]);
        var wPct = (z[2] * 2 * p.sw * 100).toFixed(1), hPct = (z[3] * 2 * p.sh * 100).toFixed(1);
        h += '<div class="sp-hyghl' + (zi ? ' minor' : '') + '" style="left:' + (p.u * 100).toFixed(2) + '%;top:' + (p.v * 100).toFixed(2) + '%;width:' + wPct + '%;height:' + hPct + '%">' + (zi ? '' : '<span class="sp-hyghl-tx">' + ['①', '②', '③', '④', '⑤', '⑥'][Math.min(5, hy.step || 0)] + ' 문질러 주세요</span>') + '</div>';
      });
    } else if (hy.phase === 'rinse') {
      var fp = hygFromImgUV((HYG_CFG.faucet || [0.49, 0.27])[0], (HYG_CFG.faucet || [0.49, 0.27])[1]);
      h += '<button type="button" class="sp-rinsebtn' + (hy._holding ? ' active' : '') + '" id="hyg-rinse" data-hold="rinse" style="left:' + (fp.x + 20).toFixed(1) + 'px;top:' + (fp.y + 90).toFixed(1) + 'px">💧 누르고 있어 헹구기</button>';
    }
    return h;
  }

  /* ── 하단 플로팅 칩 ── */
  function chipsHTML() {
    if (!S || S.phase !== 'run' || S.graded || S.hyg.open) return '';
    var d = S.simIdDone || {};
    var emrOn = S.emrOpen || S.rxOpen || (S.phase === 'run' && curStep() && curStep().type === 'rx');
    var need = S.med && !S.rxChecked;
    return '<button type="button" class="sp-chip' + (d.intro ? ' done' : '') + '" data-act="sim-intro">' + (d.intro ? '✓ ' : '') + '자기소개</button>' +
      '<button type="button" class="sp-chip' + (d.identify ? ' done' : '') + '" data-act="sim-identify">' + (d.identify ? '✓ ' : '') + '대상자 확인</button>' +
      '<button type="button" class="sp-chip' + (d.purpose ? ' done' : '') + '" data-act="sim-purpose">' + (d.purpose ? '✓ ' : '') + '목적 설명</button>' +
      '<button type="button" class="sp-chip' + (emrOn ? ' on' : '') + (need ? ' needs' : '') + '" data-act="sim-emr">🩺 EMR' + (need ? '<i class="dot"></i>' : '') + '</button>';
  }
  function paintChips() { if (M && M.refs.chips) M.refs.chips.innerHTML = chipsHTML(); }

  /* ── 플로팅 CTA(다음 단계·확인·시작) ── */
  function nextHTML() {
    if (!S || S.hyg.open) return '';
    if (S.phase === 'prep') {
      var n = trayCount();
      return '<button type="button" class="sp-next blue" data-act="lab-prep-done"' + (n ? '' : ' disabled') + '><span class="sp-next-ic">✓</span>물품 준비 완료' + (n ? '' : ' <small>(물품을 골라 주세요)</small>') + '</button>';
    }
    if (S.phase !== 'run') return '';
    var step = curStep(); if (!step) return '';
    if (S.graded) return '';
    if (step.type === 'angle') return '<button type="button" class="sp-next" data-act="gfx-angle-submit">삽입 확인</button>';
    if (step.type === 'draw') return '<button type="button" class="sp-next" data-act="gfx-draw-submit">이 용량으로 뽑기</button>';
    if (step.type === 'slider' && !isDripRateStep(step)) return '<button type="button" class="sp-next" data-act="gfx-slider-submit">이 값으로 확인</button>';
    if (step.type === 'slider' && isDripRateStep(step)) return '<button type="button" class="sp-next sub" data-act="gfx-slider-submit">이 속도로 확정</button>';
    return '';
  }
  function paintNext() { if (M && M.refs.nextwrap) M.refs.nextwrap.innerHTML = nextHTML(); }

  /* ── 실시간 환자 대화 팝업 ── */
  function paintDlg() {
    if (!M || !M.refs.dlg) return;
    M.refs.dlg.className = 'sp-dlg';
    if (!S || S.hyg.open || S.phase === 'done' || !S.bubble || S.rxOpen || S.emrOpen || S.recordOpen) { M.refs.dlg.innerHTML = ''; return; }
    var b = S.bubble;
    M.refs.dlg.innerHTML = '<section class="sp-dlgcard sp-bubble" id="sim-bubble" aria-live="polite"><div class="sp-dlg-bubble"><span class="sp-dlg-av" aria-hidden="true">' + (b.who === '환자' ? '🧑‍🦳' : '🧑‍⚕️') + '</span><div><span class="sp-dlg-who">' + esc(b.who) + '</span><p>“' + esc(b.text) + '”</p></div></div></section>';
  }

  /* ── EMR 패널 ── */
  function ecgSvg() { return '<svg class="sp-ecg" viewBox="0 0 120 28" preserveAspectRatio="none" aria-hidden="true"><polyline class="sp-ecg-line" points="0,18 12,18 17,8 22,24 27,14 34,18 46,18 51,6 56,25 62,14 70,18 84,18 90,6 96,25 102,14 110,18 120,18"/></svg>'; }
  function emrHTML() {
    var med = S.med; var fields = medFields(); var p = S.patient || {}; var v = S.vitals || {};
    var isRxStep = false;
    var doneN = fields.filter(function (_, i) { return !!S.rxDone[i]; }).length;
    var h = '<div class="sp-emr-panel" role="dialog" aria-label="임상 EMR · 환자 상태와 5 Rights 대조">' +
      '<div class="sp-tb-hd"><b>🩺 EMR</b><span>' + esc(p.room || '병동') + ' · ' + esc(p.regNo || '—') + '</span>' + ((S.rxOpen || S.emrOpen) && !isRxStep ? '<button type="button" class="sp-tb-x" data-act="rx-close" aria-label="EMR 닫기">×</button>' : '') + '</div>' +
      '<div class="sp-tb-body"><div class="sp-tb-left">' +
        '<div class="sp-pt"><b class="sp-pt-name">' + esc(p.name || '대상자') + '</b><span class="sp-pt-meta">' + esc((p.sex === 'M' ? '남' : '여') + ' / ' + (p.age != null ? p.age + '세' : '—')) + ' · ' + esc((p.ageGroup === 'senior' ? '고령' : p.ageGroup === 'child' ? '소아' : p.ageGroup === 'newborn' ? '신생아' : '성인')) + '</span>' +
          '<span class="sp-allergy' + (p.allergy && p.allergy !== '없음' ? ' warn' : '') + '">⚠ 알레르기: ' + esc(p.allergy || '없음') + '</span></div>' +
        '<div class="sp-diag"><small>진단·입원정보</small><b>' + esc(p.dx || (S.osceCase && S.osceCase.label) || S.name) + '</b></div>' +
        '<div class="sp-monitor">' + ecgSvg() + '<div class="sp-vitals-grid">' +
          '<div><small>HR</small><b>' + (v.hr != null ? v.hr : '—') + '</b><em>회/분</em></div>' +
          '<div><small>BP</small><b>' + (v.sys != null ? (v.sys + '/' + v.dia) : '—') + '</b><em>mmHg</em></div>' +
          '<div><small>RR</small><b>' + (v.rr != null ? v.rr : '—') + '</b><em>회/분</em></div>' +
          '<div><small>BT</small><b>' + (v.bt != null ? v.bt : '—') + '</b><em>℃</em></div>' +
          '<div><small>SpO₂</small><b>' + (v.spo2 != null ? v.spo2 : '—') + '</b><em>%</em></div>' +
        '</div></div>' +
        '<div class="sp-rxtext"><small>처방 · 상황</small><p>' + esc(S.rxText || '처방 정보 없음') + '</p></div>' +
      '</div><div class="sp-tb-right">' +
        '<div class="sp-5r-hd"><b>처방 내용</b><span>읽기 전용</span></div>';
    if (fields.length) {
      h += '<div class="sp-5r">' + fields.map(function (f, i) {
        return '<div class="sp-rxr"><span class="sp-rxf-lb">' + esc(RIGHTS[i] || '확인') + '</span><span class="rx-txt">' + esc(f) + '</span></div>';
      }).join('') + '</div>';
    } else {
      h += '<p class="sp-muted">이 술기는 별도 투약 처방이 없습니다. 환자 상태를 확인했으면 닫으세요.</p>';
    }
    h += '</div></div></div>';
    return h;
  }
  function paintEmr() {
    if (!M || !M.refs.emr) return;
    if (!S || S.phase === 'done' || S.hyg.open) { M.refs.emr.innerHTML = ''; M.refs.emr.className = 'sp-emr'; return; }
    var expanded = !!(S.rxOpen || S.emrOpen);
    if (!expanded) { M.refs.emr.innerHTML = ''; M.refs.emr.className = 'sp-emr'; return; }
    M.refs.emr.className = 'sp-emr';
    M.refs.emr.innerHTML = emrHTML();
  }
  function paintModal() {
    if (!M || !M.refs.modal) return;
    if (S && S.recordOpen && S.phase !== 'done') { M.refs.modal.className = 'sp-modal show'; M.refs.modal.innerHTML = recordHTML(); return; }
    if (!S || S.phase === 'done' || S.hyg.open || S.fluidOpen == null || !S.fluid) { M.refs.modal.className = 'sp-modal'; M.refs.modal.innerHTML = ''; return; }
    var f = S.fluid; var doneN = (f.checks || []).filter(function (_, i) { return !!S.fluidDone[i]; }).length;
    M.refs.modal.className = 'sp-modal show';
    M.refs.modal.innerHTML = '<div class="sp-modal-card" role="dialog" aria-label="수액·약물 점검">' +
      '<div class="sp-tb-hd"><b>💧 수액 · 약물 점검</b><span></span><button type="button" class="sp-tb-x" data-act="fluid-close" aria-label="닫기">×</button></div>' +
      '<p class="sp-muted"><b>' + esc(f.name) + '</b> · 유효기간 ' + esc(f.expiry) + '</p>' +
      '<div class="sp-fluidrows">' + (f.checks || []).map(function (ck, i) {
        var on = !!S.fluidDone[i];
        return '<button type="button" class="sp-fluidrow' + (on ? ' on' : '') + '" data-act="fluid-tap" data-i="' + i + '" aria-pressed="' + on + '"><span>' + esc(ck) + '</span><span class="mk">' + (on ? '✓' : '') + '</span></button>';
      }).join('') + '</div>' +
      '<button type="button" class="sp-cta block" data-act="fluid-confirm"' + (doneN === (f.checks || []).length ? '' : ' disabled') + '>이상 없음 · 트레이에 담기</button></div>';
  }

  /* ── 토스트 ── */
  function paintToast() {
    if (!M || !M.refs.toastwrap) return;
    var wrap = M.refs.toastwrap;
    wrap.className = 'sp-toastwrap';
    if (!S || !S.msg) { wrap.innerHTML = ''; return; }
    var m = S.msg; var ic = m.kind === 'warn' ? '⚠' : m.kind === 'ok' ? '✓' : '💡';
    wrap.innerHTML = '<div class="sp-toast ' + esc(m.kind || 'info') + '" role="status"><span class="sp-toast-ic" aria-hidden="true">' + ic + '</span><div class="sp-toast-tx"><b>' + esc(m.text) + '</b>' + (m.detail ? '<small>' + esc(m.detail) + '</small>' : '') + '</div></div>';
  }

  /* ── 성적표 ── */
  function paintResult() {
    if (!M || !M.refs.result) return;
    if (!S || S.phase !== 'done' || !S.result) { M.refs.result.innerHTML = ''; M.refs.result.className = 'sp-result'; return; }
    var rp = S.result; var errors = rp.errors || [];
    var r = 40, c = 2 * Math.PI * r, off = c * (1 - rp.pct / 100);
    M.refs.result.className = 'sp-result show';
    M.refs.result.innerHTML = '<div class="sp-result-card" id="lab-result">' +
      '<div class="report-hero"><div class="score-ring' + (rp.pass ? '' : ' fail') + '"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="track" cx="50" cy="50" r="40" fill="none" stroke-width="9"></circle><circle class="val" cx="50" cy="50" r="40" fill="none" stroke-width="9" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"></circle></svg><div class="inner"><b>' + rp.pct + '</b><span>점</span></div></div>' +
        '<div class="txt"><div class="verdict ' + (rp.pass ? 'pass' : 'fail') + '">' + (rp.pass ? '실습 합격 (PASS)' : '재도전 (80점 미만)') + '</div><div class="detail">' + rp.pct + ' / 100점 · ' + fmtTime(rp.elapsed) + ' 소요 · 최고 ' + rp.best + '점</div></div></div>' +
      '<div class="kv"><div class="cell"><div class="k">점수</div><div class="v">' + rp.pct + ' / 100점</div></div><div class="cell"><div class="k">실수</div><div class="v">' + errors.length + '건</div></div><div class="cell"><div class="k">소요 시간</div><div class="v">' + fmtTime(rp.elapsed) + '</div></div><div class="cell"><div class="k">최고 기록</div><div class="v">' + rp.best + '점</div></div></div>' +
      '<h3 class="section-title">실수 기록 (' + errors.length + '개)</h3>' +
      (errors.length ? '<div class="ded-list">' + errors.map(function (e) { return '<div class="ded-item"><div class="top"><span>실수</span><span>−' + e.pts + '점</span></div><div class="why">' + esc(e.text) + '</div></div>'; }).join('') + '</div>' : '<p class="small muted">실수 없이 완벽하게 해냈어요!</p>') +
      '<div class="quiz-actions"><button type="button" class="btn primary" data-act="lab-retry">다시 실습</button><a class="btn" href="#/s/' + S.id + '/tasks">체크리스트로 복습</a><button type="button" class="btn" data-act="sp-back">나가기</button></div></div>';
  }

  /* ═══════════════════════════════════════════════════════════════
     실시간 DOM 갱신 (가벼운 부분 업데이트)
     ═══════════════════════════════════════════════════════════════ */
  function $(id) { return document.getElementById(id); }
  function liveSlider(step) {
    if (!step || step.type !== 'slider') return;
    var v = S.gfx.sliderVal == null ? sliderInitial(step) : S.gfx.sliderVal;
    var span = step.max - step.min; var pct = clamp((v - step.min) / Math.max(1e-6, span), 0, 1) * 100;
    var bar = $('sl-bar'); if (bar) bar.style.width = pct.toFixed(1) + '%';
    if (isPenDial(step)) {
      var kn = $('pen-knob'); if (kn) kn.setAttribute('transform', 'rotate(' + (-135 + pct / 100 * 270).toFixed(1) + ')');
      var p1 = $('pen-val'); if (p1) p1.textContent = String(Math.round(v));
      var p2 = $('pen-val2'); if (p2) p2.textContent = String(Math.round(v));
      var fb = $('sl-fb'); if (fb) { var okp = v >= step.target[0] - 1e-9 && v <= step.target[1] + 1e-9; fb.className = 'sp-card-note' + (okp ? ' ok' : ''); fb.innerHTML = okp ? '✓ 처방 용량과 일치합니다 — 이 값으로 확인을 누르세요' : ('↻ 다이얼을 돌려 용량 창을 <b>' + step.target[0] + ' ' + esc(step.unit || '단위') + '</b>에 맞추세요'); }
      return;
    }
    if (!isDripRateStep(step)) { var el = $('sl-val'); if (el) el.textContent = sliderText(step, v); }
    var bad = $('ml-badge'); if (bad && step.variant === 'syringe') bad.innerHTML = '<b>' + (step.fmt ? Number(v).toFixed(step.fmt) : Math.round(v)) + '</b> / ' + step.target[1] + ' ' + esc(step.unit || 'mL');
  }
  function liveDrip(step) {
    if (!step || !isDripRateStep(step)) return;
    var v = S.gfx.sliderVal == null ? sliderInitial(step) : S.gfx.sliderVal;
    var inR = v >= step.target[0] - 1e-9 && v <= step.target[1] + 1e-9;
    var span = step.max - step.min; var pct = clamp((v - step.min) / Math.max(1e-6, span), 0, 1) * 100;
    var rate = $('drip-rate'), cnt = $('drip-count'), fb = $('drip-fb'), bar = $('sl-bar'), sub = $('sl-val-sub');
    if (rate) rate.textContent = Math.round(S.gfx.measuredGtt || 0);
    if (cnt) cnt.textContent = S.gfx.dropCount || 0;
    if (bar) bar.style.width = pct.toFixed(1) + '%';
    if (sub) sub.textContent = '· 설정 ' + sliderText(step, v);
    if (fb) { fb.textContent = inR ? '✅ 적정 속도예요! 잘하고 있습니다' : ('처방 목표 ' + step.target[0] + '~' + step.target[1] + ' gtt/min'); fb.className = 'sp-card-fb' + (inR ? ' ok' : ''); }
  }
  function liveHold(step) {
    if (!step || step.type !== 'hold') return;
    var v = S.gfx.val || 0, pct = clamp(v / step.scaleMax * 100, 0, 100);
    var vEl = $('hold-val'); if (vEl) vEl.textContent = (step.variant === 'o2') ? (v.toFixed(1) + ' L/min') : (Math.round(v) + (step.unit || ''));
    var fEl = $('hold-bar'); if (fEl) fEl.style.width = pct.toFixed(1) + '%';
    var bad = $('ml-badge'); if (bad && step.variant === 'balloon') bad.innerHTML = '<b>' + (Math.round(v * 10) / 10) + '</b> / ' + step.scaleMax + ' ' + esc(step.unit || 'mL');
  }
  function liveCpr() {
    if (!S) return; var g = S.gfx;
    var bpm = Math.round(g.cprBpm || 0), cnt = Math.min(30, g.cprCount || 0), dep = g.cprDepth || 0;
    var vEl = $('cpr-bpm'), cEl = $('cpr-count'), dEl = $('cpr-depth'), bEl = $('cpr-bar'), mt = $('cpr-meter');
    if (vEl) vEl.textContent = bpm; if (cEl) cEl.textContent = cnt; if (dEl) dEl.textContent = dep.toFixed(1);
    if (bEl) bEl.style.width = Math.max(2, Math.min(100, bpm / 180 * 100)).toFixed(1) + '%';
    if (mt) mt.className = 'sp-meter' + ((bpm && (bpm < 100 || bpm > 120)) ? ' bad' : '');
  }
  function liveBreath() {
    if (!S) return; var g = S.gfx; var p = clamp(g.breathP || 0, 0, 1);
    var lung = $('sp-lung'); if (lung) { lung.style.setProperty('--bp', p.toFixed(3)); lung.className = 'sp-lung' + (p > 0.12 ? ' inflate' : ''); }
    var bar = $('breath-bar'); if (bar) bar.style.width = Math.round(p * 100) + '%';
    var lb = $('breath-lbl'); if (lb) lb.textContent = p >= 0.72 ? '가슴이 올라와요 ✓' : (p > 0.12 ? '불어넣는 중…' : '기도 열림 · 입에 대고 누르기');
    var cnt = $('breath-cnt'); if (cnt) cnt.textContent = String(Math.min(2, g.cprBreath || 0));
  }
  function liveAngle() {
    if (!S) return; var g = S.gfx; var a = g.angle == null ? 45 : g.angle, d = g.depth || 0;
    var av = $('angle-val'), dv = $('depth-val'), nd = $('angle-needle'), db = $('depth-bar'), ab = $('angle-badge-v');
    if (ab) ab.textContent = a + '°';
    if (av) av.textContent = a; if (dv) dv.textContent = d;
    if (nd) nd.style.transform = 'rotate(' + (a - 90) + 'deg)';
    if (db) db.style.width = d + '%';
    var step = curStep();
    var ar = a * Math.PI / 180; var ng = document.querySelector('.sp-needleguide');
    if (ng) {
      var nl = ng.querySelector('.sp-ng-needle'), tp = ng.querySelector('.sp-ng-tip'), arc = ng.querySelector('.sp-ng-arc'), tx = ng.querySelector('.sp-ng-txt');
      if (nl) { nl.setAttribute('x1', (-Math.cos(ar) * 78).toFixed(1)); nl.setAttribute('y1', (-Math.sin(ar) * 78).toFixed(1)); nl.setAttribute('x2', (Math.cos(ar) * (10 + d * 0.42)).toFixed(1)); nl.setAttribute('y2', (Math.sin(ar) * (10 + d * 0.42)).toFixed(1)); }
      if (tp) { tp.setAttribute('cx', (Math.cos(ar) * (10 + d * 0.42)).toFixed(1)); tp.setAttribute('cy', (Math.sin(ar) * (10 + d * 0.42)).toFixed(1)); }
      if (arc) arc.setAttribute('d', 'M 40 0 A 40 40 0 0 ' + (a > 0 ? 1 : 0) + ' ' + (40 * Math.cos(ar)).toFixed(1) + ' ' + (40 * Math.sin(ar)).toFixed(1));
      if (tx) { tx.setAttribute('x', (56 * Math.cos(ar / 2)).toFixed(1)); tx.setAttribute('y', (56 * Math.sin(ar / 2)).toFixed(1)); tx.textContent = a + '°'; }
    }
    if (step && step.type === 'angle') {
      var lid = angleLayerId(step.mode, a, d);
      var lays = document.querySelectorAll('.sp-skinlayer'); for (var li = 0; li < lays.length; li++) { var on = false; var idmap = ['epidermis', 'dermis', 'subcut', 'muscle']; on = idmap[li] === lid; lays[li].classList.toggle('on', on); }
      var ph = document.querySelector('.sp-pinchhand'); if (ph && d > 0) ph.classList.add('active');
    }
  }
  function liveDis() {
    if (!S) return; var g = S.gfx;
    var pct = Math.round((g.cov || 0) * 100);
    var el = $('dis-pct'); if (el) el.innerHTML = pct + '<em>% 덮음</em>';
    var bar = $('dis-bar'); if (bar) bar.style.width = pct + '%';
    var dry = $('dis-dry'); if (dry && g.phase === 'dry') { var left = Math.max(0, Math.ceil((g.dryEnd - nowMs()) / 1000)); dry.innerHTML = '소독액 건조까지 <b id="dis-left">' + left + '</b>초 — 기다려 주세요'; }
  }
  function liveBp(step) {
    if (!S || !step) return; var g = S.gfx;
    var p = g.bpP != null ? g.bpP : 220; var shown = 220 - p; // 0..220
    var nd = $('bp-needle'); if (nd) nd.style.transform = 'rotate(' + (150 - (shown / 300) * 240).toFixed(1) + 'deg)';
    var dv = $('bp-dial-val'); if (dv) dv.textContent = Math.round(shown);
    var ms = $('bp-mark-s'), md = $('bp-mark-d');
    if (ms) ms.classList.toggle('on', !!g.bpMarkS);
    if (md) md.classList.toggle('on', !!g.bpMarkD);
  }
  function liveHyg() {
    if (!S || !S.hyg.open) return; var hy = S.hyg; var prog = hy.prog || 0;
    var rc = $('hyg-ring-c'); if (rc) { var c = 2 * Math.PI * 14; rc.setAttribute('stroke-dasharray', c.toFixed(1)); rc.setAttribute('stroke-dashoffset', (c * (1 - prog)).toFixed(1)); }
    var pc = $('hyg-pct'); if (pc) pc.textContent = Math.round(prog * 100) + '%';
    var st = $('hyg-step'); if (st) st.textContent = hygStepText(hy);
    var msg = $('hyg-msg'); if (msg) msg.textContent = hygMsgText(hy);
    var dots = document.querySelectorAll('.sp-hygdots i');
    for (var i = 0; i < dots.length; i++) dots[i].className = (i < (hy.step || 0)) ? 'on' : (i === (hy.step || 0) && hy.phase === 'rub' ? 'now' : '');
    var instr = document.querySelector('.sp-instr span:last-child'); if (instr) instr.textContent = curInstruction();
    var title = document.querySelector('.sp-title small'); if (title) title.textContent = stepLabel();
  }
  function paintOverlayLive() {
    if (!S) return;
    var step = S.phase === 'run' ? curStep() : null; if (!step) return;
    if (step.type === 'disinfect') liveDis();
    else if (step.type === 'hold' && step.variant !== 'cpr') liveHold(step);
    else if (step.type === 'hold' && step.variant === 'cpr') liveCpr();
    else if (step.type === 'vitals_thermo') {
      var doneT = S.gfx.phase === 'done' || S.graded;
      var bar = $('thermo-bar'), read = $('thermo-read');
      if (bar) bar.style.width = (doneT ? 100 : Math.round((S.gfx.val || 0) * 100)) + '%';
      if (read) read.textContent = doneT ? (step.temp + '℃') : (S.gfx.val > 0 ? '· · ·' : '--.-');
    } else if (step.type === 'angle') liveAngle();
    else if (step.type === 'draw') liveDraw(step);
    else if (step.type === 'piston') livePiston(step);
    else if (step.type === 'slider') { liveSlider(step); liveDrip(step); }
  }

  /* ── 전체 페인트 ── */
  var lastSceneSig = '';
  function sceneSig() {
    if (!S) return '';
    var st = curStep();
    if (S.hyg.open) return 'hyg:' + S.hyg.method + ':' + S.hyg.phase;
    if (S.phase === 'prep') return 'prep';
    if (S.phase === 'done') return 'done';
    return 'run:' + S.stepIdx + ':' + (st && st.type) + ':' + (st && st.variant) + ':' + (st && st.mode) + ':' + (S.gfx.stage || 0) + ':' + (S.gfx.phase === 'scrub' || S.gfx.phase === 'dry' ? S.gfx.phase : '') + ':' + (S.gfx.sorted ? Object.keys(S.gfx.sorted).length : 0);
  }
  function paintAll() { refreshAll(false); }
  function buildWorld() {
    if (!M || !S) return;
    if (M.P) { buildPixiWorld(); return; }
    if (M.fb) { try { resizeCanvas(); } catch (e) {} }
  }
  function refreshAll(forceScene) {
    if (!M || !S) return;
    M.refs.root.setAttribute('data-phase', S.hyg.open ? 'hygiene' : S.phase);
    var st = curStep();
    M.refs.root.setAttribute('data-step', S.hyg.open ? 'hygiene' : (S.phase === 'run' && st ? (st.type + (st.variant ? '-' + st.variant : '')) : S.phase));
    paintHud(); paintProgress(); paintTray(); paintVitals(); paintOverlay(); paintEmr(); paintModal(); paintDlg(); paintChips(); paintNext(); paintToast(); paintResult(); paintDlgWrap();
    var sig = sceneSig();
    if (forceScene || sig !== lastSceneSig) { lastSceneSig = sig; buildWorld(); }
    if (forceScene && M.layout) { /* noop */ }
  }
  function paintDlgWrap() { if (M && M.refs.toastwrap) M.refs.toastwrap.classList.toggle('low', !!(S && S.simDlg && S.msg)); }

  /* ═══════════════════════════════════════════════════════════════
     PixiJS 2D 무대
     ═══════════════════════════════════════════════════════════════ */
  var texCacheImg = {};
  function getImg(name) { if (!texCacheImg[name]) { var im = new Image(); im.src = 'assets/sim/' + name + '.webp'; texCacheImg[name] = im; } return texCacheImg[name]; }

  function initPixi() {
    if (window.__NS_SIM2D_NO_WEBGL || !window.PIXI) return null;
    try {
      var canvas = M.refs.canvas; var sz = stageSize(); var dpr = Math.min(2, window.devicePixelRatio || 1);
      var app = new PIXI.Application({ view: canvas, width: sz.w, height: sz.h, backgroundColor: 0xd7e9ec, antialias: true, resolution: dpr, autoDensity: true, powerPreference: 'high-performance' });
      app.ticker.stop(); app.stage.sortableChildren = true;
      var root = new PIXI.Container(); app.stage.addChild(root);
      var bgC = new PIXI.Container(); var propC = new PIXI.Container(); var fxC = new PIXI.Container();
      root.addChild(bgC); root.addChild(propC); root.addChild(fxC);
      M._glLost = function (ev) { ev.preventDefault(); if (!M || M._destroying) return; switchToFallback('context-lost'); };
      canvas.addEventListener('webglcontextlost', M._glLost, false);
      return { app: app, root: root, bgC: bgC, propC: propC, fxC: fxC, t: 0, tex: {}, live: {}, bursts: [], tweens: [], drops: [], prep: null, pressPulse: 0, hp: { x: 0, y: 0, tx: 0, ty: 0 }, dripAcc: 0, dripTimes: [] };
    } catch (e) { return null; }
  }
  function bindCanvasPointer(cv) {
    if (!cv || cv.__nsBound) return; cv.__nsBound = true;
    cv.addEventListener('pointerdown', onCanvasDown);
    cv.addEventListener('pointermove', onCanvasMove);
    cv.addEventListener('pointerup', onCanvasUp);
    cv.addEventListener('pointercancel', onCanvasCancel);
    cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }
  function initFallback() {
    var canvas = M.refs.canvas; var ctx = null; try { ctx = canvas.getContext('2d'); } catch (e) {}
    if (!ctx) {
      try {
        var nc = canvas.cloneNode(false); canvas.parentNode.replaceChild(nc, canvas); M.refs.canvas = nc; ctx = nc.getContext('2d');
        bindCanvasPointer(nc);  /* v2.5.1 — WebGL 컨텍스트 로스트로 캔버스를 교체해도 포인터 리스너가 끊기지 않게 재바인딩 */
      } catch (e2) {}
    }
    if (!ctx) return null;
    return { ctx: ctx, t: 0, bursts: [], pressPulse: 0 };
  }
  function switchToFallback() {
    if (!M) return;
    if (M.P) { try { M.P.app.destroy(false, { children: true, texture: false, baseTexture: false }); } catch (e) {} M.P = null; }
    window.__NS_SIM2D_NO_WEBGL = true;
    M.fb = initFallback(); resizeCanvas(); lastSceneSig = ''; buildWorld();
    try { window.NS_SIM2D._mode = 'canvas2d'; window.NS_SIM2D._fallback = true; } catch (e) {}
  }
  function ctex(key, w, h, drawFn) {
    var P = M.P; if (P.tex[key]) return P.tex[key];
    var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d');
    try { drawFn(x, w, h); } catch (e) {}
    var t = PIXI.Texture.from(c); P.tex[key] = t; return t;
  }
  function glowTex() { return ctex('fx:glow', 128, 128, function (x) { var g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.35, 'rgba(190,244,255,.45)'); g.addColorStop(1, 'rgba(160,230,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }); }
  function bubbleTex() { return ctex('fx:bubble', 48, 48, function (x) { var g = x.createRadialGradient(18, 16, 2, 24, 24, 22); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.7, 'rgba(210,248,255,.55)'); g.addColorStop(1, 'rgba(140,220,250,.22)'); x.fillStyle = g; x.beginPath(); x.arc(24, 24, 21, 0, Math.PI * 2); x.fill(); x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 2; x.stroke(); }); }
  function dropTex() { return ctex('fx:drop', 32, 40, function (x, w, h) { var g = x.createLinearGradient(0, 2, 0, 36); g.addColorStop(0, '#e2f6ff'); g.addColorStop(1, '#4fb6e8'); x.fillStyle = g; x.beginPath(); x.moveTo(16, 2); x.quadraticCurveTo(32, 22, 16, 36); x.quadraticCurveTo(0, 22, 16, 2); x.fill(); }); }
  function shadowTex() { return ctex('fx:shadow', 120, 44, function (x) { var g = x.createRadialGradient(60, 22, 3, 60, 22, 58); g.addColorStop(0, 'rgba(10,40,44,.4)'); g.addColorStop(1, 'rgba(10,40,44,0)'); x.fillStyle = g; x.save(); x.translate(0, 22); x.scale(1, 0.36); x.translate(0, -22); x.beginPath(); x.arc(60, 22, 58, 0, Math.PI * 2); x.fill(); x.restore(); }); }
  function checkTex() { return ctex('fx:check', 120, 120, function (x) { x.clearRect(0, 0, 120, 120); x.fillStyle = 'rgba(15,163,127,.95)'; x.beginPath(); x.arc(60, 60, 52, 0, Math.PI * 2); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 10; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(36, 62); x.lineTo(54, 80); x.lineTo(86, 44); x.stroke(); }); }
  function bgTex(name) {
    var P = M.P; var k = 'bg:' + name;
    if (!P.tex[k]) {
      P.tex[k] = PIXI.Texture.from('assets/sim/' + name + '.webp');
      P.texOrder = P.texOrder || []; P.texOrder.push(k);
      while (P.texOrder.length > 6) {
        var oldK = P.texOrder.shift(); if (oldK === k) continue;
        var ot = P.tex[oldK]; if (ot) { try { ot.destroy(true); } catch (e) {} delete P.tex[oldK]; }
      }
    }
    return P.tex[k];
  }
  function toolTex(kind) {
    var P = M.P; var k = 'tool:' + kind;
    if (!P.tex[k]) {
      P.tex[k] = PIXI.Texture.from(TOOL_DIR + kind + '.webp');
      P.texOrder = P.texOrder || []; P.texOrder.push(k);
      while (P.texOrder.length > 12) {
        var oldK2 = P.texOrder.shift(); if (oldK2 === k) continue;
        var ot2 = P.tex[oldK2]; if (ot2) { try { ot2.destroy(true); } catch (e) {} delete P.tex[oldK2]; }
      }
    }
    return P.tex[k];
  }
  function mkSprite(tex) { var s = new PIXI.Sprite(tex); s.anchor.set(0.5); return s; }
  function tsSize(spr, w, h) { spr.scale.set((w || h) / 240, (h || w) / 240); return spr; }

  function pixiClear() {
    var P = M.P; if (!P) return;
    P.bgC.removeChildren(); P.propC.removeChildren(); P.fxC.removeChildren();
    P.live = {}; P.tweens = []; P.bursts = []; P.drops = []; P.prep = null; P.pressPulse = 0;
  }
  function buildPixiWorld() {
    var P = M.P; if (!P) return;
    resizeCanvas(); pixiClear();
    var sz = stageSize(); var bgName = curBgName(); var L = bgLayout(bgName);
    if (L.contain) {
      var bd = new PIXI.Sprite(bgTex(bgName)); bd.anchor.set(0); bd.x = L.cov.x; bd.y = L.cov.y; bd.width = L.cov.w; bd.height = L.cov.h;
      try { bd.filters = [new PIXI.BlurFilter(16)]; } catch (e) {}
      bd.alpha = 0.9; P.bgC.addChild(bd);
    }
    var bg = new PIXI.Sprite(bgTex(bgName)); bg.anchor.set(0); bg.x = L.x; bg.y = L.y; bg.width = L.w; bg.height = L.h; P.bgC.addChild(bg); P.live.bg = bg;
    appColor(S.hyg.open ? 0xa9c4c9 : 0xd7e9ec);
    if (S.hyg.open) buildPixiHygiene();
    else if (S.phase === 'prep') buildPixiPrep();
    else if (S.phase === 'run') buildPixiRun();
    else { var ck = mkSprite(checkTex()); ck.x = sz.w / 2 - 40; ck.y = sz.h * 0.28; ck.width = ck.height = Math.min(sz.w, sz.h) * 0.16; ck.alpha = 0.9; P.propC.addChild(ck); P.live.doneBadge = ck; }
  }
  function appColor(c) { try { if (M.P && M.P.app.renderer.background) { M.P.app.renderer.background.color = c; } } catch (e) {} }

  function buildPixiPrep() {
    var P = M.P; var L = prepLayout(); M.layout = L;
    P.prep = { items: [] };
    var k = 0;
    (S.trayOrder || []).forEach(function (idx) {
      if (!S.tray[idx]) return;
      var it = S.items[idx]; var sl = L.slots[k]; if (!it || !sl) return;
      var size = sl.size * 1.12;
      var c = new PIXI.Container();
      var sh = mkSprite(shadowTex()); sh.width = size * 0.9; sh.height = size * 0.3; sh.y = size * 0.36; sh.alpha = 0.5; c.addChild(sh);
      var sp = tsSize(mkSprite(toolTex(itemKind(it.name))), size); c.addChild(sp);
      c.position.set(sl.x, sl.y); c.alpha = 0;
      P.propC.addChild(c);
      P.prep.items.push({ idx: idx, c: c, sp: sp, x: sl.x, y: sl.y, bob: k * 0.8, pop: 0, slot: k });
      k++;
    });
  }

  function sliderSpriteKind(step) {
    var v = step.variant || ''; var t = step.tag || '';
    if (v === 'gauge') return 'cuff';
    if (v === 'syringe') return /인슐린|펜/.test(t) ? 'pen' : 'syringe';
    if (v === 'dial') return /태아|도플러/.test(t) ? 'watch' : 'cuff';
    if (v === 'flow') return 'o2mask';
    if (v === 'timer') return 'watch';
    if (v === 'ph') return 'card';
    if (v === 'ruler') { if (/바늘|주사|약량|용량|세척/.test(t)) return 'syringe'; if (/도뇨|위관|직장|삽입|흉관|수봉/.test(t)) return 'catheter'; if (/압박/.test(t)) return 'watch'; return 'chart'; }
    return 'cuff';
  }
  function holdSpriteKind(step) {
    var v = step.variant || '';
    if (v === 'count') return 'watch';
    if (v === 'drip') return 'tubing';
    if (v === 'suction') return 'catheter';
    if (v === 'balloon') return 'syringe';
    if (v === 'drain') return 'basin';
    if (v === 'o2') return 'o2mask';
    if (v === 'tube') return 'catheter';
    return 'watch';
  }
  function buildPixiRun() {
    var P = M.P; var sz = stageSize(); var step = curStep(); if (!step) return;
    var ap = anchorPx(); P.live.anchor = ap; var mn = Math.min(sz.w, sz.h);
    var L = bgLayout(curBgName()); P.live.bgL = L;
    // 적용된 물품 잔류
    if (S.app) {
      if (S.app.tourniquet) { var tq = tsSize(mkSprite(toolTex('tourniquet')), mn * 0.2); tq.position.set(ap.x - sz.w * 0.05, ap.y - sz.h * 0.04); tq.alpha = 0.95; P.propC.addChild(tq); P.live.attachTq = tq; }
      if (S.app.alcohol) { var al = new PIXI.Graphics(); al.beginFill(0x6fdcff, 0.28); al.drawCircle(ap.x, ap.y, mn * 0.075); al.endFill(); al.blendMode = PIXI.BLEND_MODES.ADD; P.propC.addChild(al); P.live.attachAl = al; }
      if (S.app.dressing) { var dr = tsSize(mkSprite(toolTex('dressing')), mn * 0.17); dr.position.set(ap.x + sz.w * 0.055, ap.y + sz.h * 0.01); dr.alpha = 0.92; P.propC.addChild(dr); P.live.attachDr = dr; }
    }
    if (step.type === 'angle') {
      var hl = new PIXI.Sprite(glowTex()); hl.anchor.set(.5); hl.width = hl.height = mn * 0.34; hl.position.set(ap.x, ap.y); hl.alpha = 0.55; hl.blendMode = PIXI.BLEND_MODES.ADD; P.propC.addChild(hl);
      var ring = new PIXI.Graphics(); ring.lineStyle(2.5, 0x0e9384, 0.75); ring.beginFill(0x7fe7ff, 0.07); ring.drawEllipse(ap.x, ap.y + mn * 0.03, mn * 0.16, mn * 0.055); ring.endFill(); P.propC.addChild(ring); P.live.angleRing = ring;
      var isCath = step.mode === 'cath';
      var syr = mkSprite(toolTex(isCath ? 'catheter' : (step.mode === 'sc' && /인슐린|펜/.test(step.tag || '') ? 'pen' : 'syringe')));
      var TA = TOOL_ANCHORS.syringe;
      if (isCath) { syr.anchor.set(0.50, 0.50); } else { syr.anchor.set(TA.tipX, TA.tipY); }
      var sw = isCath ? clamp(mn * 0.30, 120, 260) : clamp(mn * 0.40, 150, 330); tsSize(syr, sw); P.propC.addChild(syr); P.live.tool = syr; P.live.syrSize = sw; P.live.isCath = isCath;
    } else if (isDripRateStep(step)) {
      var BS = bgLayout('iv_drip'); P.live.dripBg = true;
      var T = Math.min(sz.h * 0.86, (sz.w - trayW()) * 0.62, 560); T = Math.max(260, T);
      var cx = clamp((sz.w - trayW()) * 0.58, T * 0.5 + 10, sz.w - trayW() - T * 0.42); var cy = sz.h * 0.5;
      var tube = tsSize(mkSprite(toolTex('tubing')), T); tube.position.set(cx, cy); P.propC.addChild(tube); P.live.tool = tube;
      var TA2 = TOOL_ANCHORS.tubing;
      P.live.drip = { cx: cx, cy: cy, T: T, x: cx + (TA2.chamberX - 0.5) * T, top: cy + (TA2.chamberTop - 0.5) * T, bot: cy + (TA2.chamberBot - 0.5) * T, cw: T * 0.075,
        clamp: { x: cx + (TA2.clampX - 0.5) * T, y: cy + (TA2.clampY - 0.5) * T } };
      var cring = new PIXI.Graphics(); P.propC.addChild(cring); P.live.clampRing = cring;
      var arrow = ctex('fx:udarrow', 64, 96, function (x, w, h) { x.strokeStyle = '#0e9384'; x.fillStyle = 'rgba(255,255,255,.92)'; x.lineWidth = 4; x.lineJoin = 'round'; x.lineCap = 'round';
        x.beginPath(); x.moveTo(32, 8); x.lineTo(52, 30); x.lineTo(32, 30); x.lineTo(32, 66); x.lineTo(52, 66); x.lineTo(32, 88); x.lineTo(12, 66); x.lineTo(32, 66); x.lineTo(32, 30); x.lineTo(12, 30); x.closePath(); x.fill(); x.stroke(); });
      var ar = new PIXI.Sprite(arrow); ar.anchor.set(.5); ar.width = 34; ar.height = 50; P.propC.addChild(ar); P.live.dripArrow = ar;
      P.dripAcc = 0; P.dripTimes = [];
    } else if (step.type === 'slider' && step.variant === 'bed') {
      var bg2 = new PIXI.Sprite(bgTex('bed_fowler')); bg2.anchor.set(0); bg2.x = L.x; bg2.y = L.y; bg2.width = L.w; bg2.height = L.h; bg2.alpha = 0; P.bgC.addChild(bg2); P.live.bg2 = bg2;
    } else if (step.type === 'slider') {
      var kind = sliderSpriteKind(step); var sp = tsSize(mkSprite(toolTex(kind)), clamp(mn * 0.30, 96, 250)); var base = clamp(mn * 0.30, 96, 250);
      sp.position.set(ap.x, ap.y); sp.alpha = 0.97; P.propC.addChild(sp); P.live.tool = sp; P.live.toolKind = kind;
      var halo = new PIXI.Sprite(glowTex()); halo.anchor.set(.5); halo.width = halo.height = base * 1.15; halo.position.set(ap.x, ap.y); halo.alpha = 0.35; halo.blendMode = PIXI.BLEND_MODES.ADD; P.propC.addChild(halo);
    } else if (step.type === 'hold' && step.variant === 'cpr') {
      var ch = new PIXI.Sprite(glowTex()); ch.anchor.set(.5); ch.width = ch.height = mn * 0.42; ch.position.set(ap.x, ap.y); ch.alpha = 0.6; ch.blendMode = PIXI.BLEND_MODES.ADD; P.propC.addChild(ch); P.live.chestGlow = ch;
      var cr = new PIXI.Graphics(); P.propC.addChild(cr); P.live.cprRing = cr;
      P.live.chestR = mn * 0.115;
    } else if (step.type === 'hold') {
      var hk = holdSpriteKind(step); var base2 = clamp(mn * 0.24, 84, 210); var hs = tsSize(mkSprite(toolTex(hk)), base2); hs.position.set(ap.x, ap.y); P.propC.addChild(hs); P.live.tool = hs; P.live.toolBase = { x: hs.scale.x, y: hs.scale.y };
      var halo2 = new PIXI.Sprite(glowTex()); halo2.anchor.set(.5); halo2.width = halo2.height = base2 * 1.2; halo2.position.set(ap.x, ap.y); halo2.alpha = 0.3; halo2.blendMode = PIXI.BLEND_MODES.ADD; P.propC.addChild(halo2); P.live.toolHalo = halo2;
    } else if (step.type === 'vitals_thermo') {
      var ts = clamp(mn * 0.26, 90, 220); var th = tsSize(mkSprite(toolTex('thermometer')), ts); th.position.set(ap.x - mn * 0.06, ap.y); th.rotation = -0.1; P.propC.addChild(th); P.live.tool = th; P.live.thermoBase = { x: th.x, y: th.y };
    } else if (step.type === 'disinfect') {
      var R = 0.27 * mn;
      var trail = new PIXI.Graphics(); trail.blendMode = PIXI.BLEND_MODES.ADD; P.propC.addChild(trail); P.live.trail = trail; P.live.disR = R;
      var sw2 = tsSize(mkSprite(toolTex('swab')), clamp(mn * 0.15, 56, 130)); sw2.position.set(ap.x, ap.y); sw2.alpha = 0.96; P.propC.addChild(sw2); P.live.tool = sw2;
    } else if (step.type === 'drape') {
      var ds = clamp(mn * 0.42, 140, 360); var drp = tsSize(mkSprite(toolTex('drape')), ds); drp.position.set(ap.x, ap.y); drp.alpha = 0.96; P.propC.addChild(drp); P.live.tool = drp;
    } else if (step.type === 'gauge_bp') {
      var halo3 = new PIXI.Sprite(glowTex()); halo3.anchor.set(.5); halo3.width = halo3.height = mn * 0.44; halo3.position.set(ap.x, ap.y); halo3.alpha = 0.2; halo3.blendMode = PIXI.BLEND_MODES.ADD; P.propC.addChild(halo3);
    }
  }
  function buildPixiHygiene() {
    var P = M.P; var sz = stageSize(); var hy = S.hyg;
    var hp = hygFromImgUV(0.56, 0.6); P.live.bubbleC = { x: hp.x, y: hp.y };
    P.live.bubbles = [];
    for (var i = 0; i < 28; i++) {
      var b = mkSprite(bubbleTex()); var ang = i * 2.399, rr = Math.sqrt((i + .5) / 28);
      b.position.set(hp.x + Math.cos(ang) * rr * sz.w * 0.15, hp.y + Math.sin(ang) * rr * sz.h * 0.11);
      var bs = 12 + (i % 5) * 6; b.width = b.height = bs; b.visible = false; P.fxC.addChild(b); P.live.bubbles.push(b);
    }
    if (hy.method === 'gel') {
      var dpx = hygFromImgUV((HYG_CFG.dispenser || [0.885, 0.26])[0], (HYG_CFG.dispenser || [0.885, 0.26])[1]);
      var disp = tsSize(mkSprite(toolTex('dispenser')), Math.min(sz.h * 0.42, 190)); disp.position.set(dpx.x, dpx.y + 30); P.propC.addChild(disp); P.live.disp = disp; P.live.dispY = disp.y;
      var gs = ctex('fx:geldrop', 40, 56, function (x) { var g = x.createLinearGradient(0, 4, 0, 50); g.addColorStop(0, '#d8fbf1'); g.addColorStop(1, '#5fd0b4'); x.fillStyle = g; x.beginPath(); x.moveTo(20, 4); x.quadraticCurveTo(38, 34, 20, 50); x.quadraticCurveTo(2, 34, 20, 4); x.fill(); });
      P.live.gelDrop = false;
    } else {
      var fp = hygFromImgUV((HYG_CFG.faucet || [0.49, 0.27])[0], (HYG_CFG.faucet || [0.49, 0.27])[1]);
      P.live.stream = [];
      for (var s2 = 0; s2 < 12; s2++) { var dr = mkSprite(dropTex()); dr.width = 9; dr.height = 13; dr.position.set(fp.x + 96 + Math.sin(s2 * 2.1) * 9, fp.y + 60 + (s2 * 22) % 130); dr.alpha = 0.8; dr.visible = false; P.fxC.addChild(dr); P.live.stream.push(dr); }
    }
  }

  /* 파티클·충격파 */
  function pixiBurst(kind, u, v, n, color) {
    var P = M && M.P; if (!P) return; var sz = stageSize(); var p = { x: u * sz.w, y: v * sz.h };
    var col = color || 0xbfefff;
    for (var i = 0; i < n; i++) {
      var s = mkSprite(bubbleTex()); var sc = 8 + Math.random() * 12; s.width = s.height = sc; s.tint = col; s.alpha = 0.9; s.position.set(p.x, p.y); P.fxC.addChild(s);
      P.bursts.push({ s: s, vx: (Math.random() - .5) * sz.w * 0.7, vy: (Math.random() - .65) * sz.h * 0.6, life: 0, max: 0.45 + Math.random() * 0.4 });
    }
  }
  function pixiShock() {
    var P = M && M.P; if (!P) return; var ap = anchorPx();
    var g = new PIXI.Graphics(); g.position.set(ap.x, ap.y); P.fxC.addChild(g);
    P.tweens.push({ t: 0, dur: 0.45, fn: function (k) { g.clear(); g.lineStyle(4, 0x8fe9ff, 0.85 * (1 - k)); g.drawCircle(0, 0, Math.min(stageSize().w, stageSize().h) * (0.07 + k * 0.14)); }, done: function () { try { P.fxC.removeChild(g); g.destroy(); } catch (e) {} } });
  }

  /* Pixi 프레임 렌더 */
  function renderPixi(now, dt) {
    var P = M.P; if (!P) return; P.t += dt; var sz = stageSize(); var lv = P.live;
    // 배경 미세 패럴랙스(조명/호흡 느낌)
    if (lv.bg) { lv.bg.x = lv.bgL ? lv.bgL.x : lv.bg.x; }
    if (lv.bg2 && S.phase === 'run' && curStep() && curStep().type === 'slider' && curStep().variant === 'bed') {
      var deg = clamp(S.gfx.sliderVal == null ? 0 : S.gfx.sliderVal, 0, 90);
      lv.bg2.alpha = clamp((deg - 10) / 45, 0, 1);
    }
    for (var i = P.tweens.length - 1; i >= 0; i--) { var tw = P.tweens[i]; tw.t += dt; var k = Math.min(1, tw.t / tw.dur); try { tw.fn(k); } catch (e) {} if (k >= 1) { if (tw.done) try { tw.done(); } catch (e) {} P.tweens.splice(i, 1); } }
    for (var bi = P.bursts.length - 1; bi >= 0; bi--) { var b = P.bursts[bi]; b.life += dt; var kb = b.life / b.max; b.s.x += b.vx * dt; b.s.y += b.vy * dt; b.vy += sz.h * 0.8 * dt; b.s.alpha = Math.max(0, 0.9 * (1 - kb)); b.s.rotation += dt * 2; if (kb >= 1) { try { P.fxC.removeChild(b.s); b.s.destroy(); } catch (e) {} P.bursts.splice(bi, 1); } }
    // 준비 테이블
    if (S.phase === 'prep' && !S.hyg.open && P.prep) {
      P.prep.items.forEach(function (it) {
        it.pop = Math.min(1, (it.pop || 0) + dt * 4.2); var pe = easeOut(it.pop);
        if (it.c.scale.x < 0.999 || it.pop < 1) it.c.scale.set(lerp(0.55, 1, pe));
        var tx = it.x, ty = it.y + Math.sin(P.t * 2.0 + it.bob) * 1.8, tr = Math.sin(P.t * 1.3 + it.bob) * 0.022;
        it.c.alpha = Math.min(1, (it.c.alpha || 0) + dt * 5);
        it.c.rotation = tr;
        it.c.x += (tx - it.c.x) * Math.min(1, dt * 16); it.c.y += (ty - it.c.y) * Math.min(1, dt * 14);
      });
    }
    // 실행 단계
    if (S.phase === 'run' && !S.hyg.open) {
      var st = curStep(); var g = S.gfx || {};
      if (st && st.type === 'angle' && lv.tool) {
        var a = (g.angle == null ? 45 : g.angle) * Math.PI / 180; var dep = (g.depth || 0) / 100;
        var TA = TOOL_ANCHORS.syringe; var maxIn = Math.min(sz.w, sz.h) * 0.085;
        lv.tool.rotation = lv.isCath ? (a - 0.62) : (a - TA.axis);
        lv.tool.position.set(lv.anchor.x + Math.cos(a) * dep * maxIn, lv.anchor.y + Math.sin(a) * dep * maxIn);
      }
      if (st && isDripRateStep(st) && lv.drip) {
        var sv = g.sliderVal == null ? sliderInitial(st) : g.sliderVal;
        var pr = clamp((sv - st.min) / Math.max(1e-6, st.max - st.min), 0, 1);
        if (lv.clampRing) { lv.clampRing.clear(); var pul = 0.5 + Math.sin(P.t * 5) * 0.35; lv.clampRing.lineStyle(3.5, 0x0e9384, 0.35 + pul * 0.45); lv.clampRing.drawRoundedRect(lv.drip.clamp.x - 22, lv.drip.clamp.y - 26, 44, 52, 12); }
        if (lv.dripArrow) lv.dripArrow.position.set(lv.drip.clamp.x + 34, lv.drip.clamp.y + Math.sin(P.t * 4) * 4);
        var gtt = Math.max(1, +sv || 1); var interval = 60 / gtt; P.dripAcc = (P.dripAcc || 0) + dt; var guard = 0;
        while (P.dripAcc >= interval && guard++ < 8) {
          P.dripAcc -= interval; S.gfx.dropCount = (S.gfx.dropCount || 0) + 1; P.dripTimes.push(now); if (P.dripTimes.length > 6) P.dripTimes.shift();
          if (P.dripTimes.length >= 2) { var span2 = P.dripTimes[P.dripTimes.length - 1] - P.dripTimes[0]; S.gfx.measuredGtt = 60000 / (span2 / (P.dripTimes.length - 1)); }
          var dr0 = mkSprite(dropTex()); dr0.width = lv.drip.cw * 1.5; dr0.height = lv.drip.cw * 2.0; dr0.position.set(lv.drip.x, lv.drip.top); P.fxC.addChild(dr0);
          P.drops.push({ s: dr0, y: lv.drip.top, vy: 0, yEnd: lv.drip.bot });
        }
        for (var di = P.drops.length - 1; di >= 0; di--) { var dd = P.drops[di]; dd.vy += dt * sz.h * 2.6; dd.y += dd.vy * dt; dd.s.y = dd.y; dd.s.alpha = 0.92; if (dd.y >= dd.yEnd) { try { P.fxC.removeChild(dd.s); dd.s.destroy(); } catch (e) {} P.drops.splice(di, 1); } }
        if (P.dripHudT == null || P.t - P.dripHudT > 0.1) { P.dripHudT = P.t; liveDrip(st); }
      }
      if (st && st.type === 'slider' && st.variant !== 'bed' && !isDripRateStep(st) && lv.tool) {
        var sv3 = g.sliderVal == null ? st.min : g.sliderVal; var p2 = clamp((sv3 - st.min) / Math.max(1e-6, st.max - st.min), 0, 1);
        lv.tool.rotation = Math.sin(P.t * 1.2) * 0.06 + (p2 - 0.5) * 0.5;
        lv.tool.y = lv.anchor.y + Math.sin(P.t * 1.6) * 2.5;
      }
      if (st && st.type === 'hold' && lv.tool) {
        var val = g.val || 0; var p3 = clamp(val / Math.max(1e-6, st.scaleMax), 0, 1);
        var s0 = 1 + p3 * 0.12 + (HL.active ? Math.sin(P.t * 12) * 0.02 : 0);
        var tb = lv.toolBase || { x: lv.tool.scale.x, y: lv.tool.scale.y };
        lv.tool.scale.set(tb.x * s0, tb.y * s0);
        lv.tool.rotation = Math.sin(P.t * 1.4) * 0.05;
        if (lv.toolHalo) lv.toolHalo.alpha = 0.22 + p3 * 0.35 + (HL.active ? Math.sin(P.t * 10) * 0.08 : 0);
      }
      if (st && st.type === 'vitals_thermo' && lv.tool) {
        var tv = clamp(g.val || 0, 0, 1); lv.tool.x = lv.thermoBase.x + tv * sz.w * 0.035; lv.tool.y = lv.thermoBase.y - tv * sz.h * 0.012; lv.tool.rotation = -0.1 + Math.sin(P.t * 2) * 0.03 + tv * 0.1;
      }
      if (st && st.type === 'disinfect' && lv.tool) {
        var pts = g.points || []; var lastP = pts[pts.length - 1]; var R = lv.disR || sz.w * 0.22;
        if (lastP) { var tx3 = lv.anchor.x + ((lastP.x - 0.5) / 0.29) * R, ty3 = lv.anchor.y + ((lastP.y - 0.5) / 0.29) * R; lv.tool.x += (tx3 - lv.tool.x) * 0.35; lv.tool.y += (ty3 - lv.tool.y) * 0.35; }
        lv.tool.rotation = P.t * 1.8 + (g.cov || 0) * 3;
        if (lv.trail) {
          lv.trail.clear();
          for (var pi = Math.max(0, pts.length - 90); pi < pts.length; pi++) { var pt = pts[pi]; var px2 = lv.anchor.x + ((pt.x - 0.5) / 0.29) * R, py2 = lv.anchor.y + ((pt.y - 0.5) / 0.29) * R; lv.trail.beginFill(0x7fe7ff, 0.16); lv.trail.drawCircle(px2, py2, R * 0.15); lv.trail.endFill(); }
        }
      }
      if (st && st.type === 'hold' && st.variant === 'cpr' && lv.cprRing) {
        if (P.pressPulse > 0) P.pressPulse = Math.max(0, P.pressPulse - dt * 4.2);
        lv.cprRing.clear(); var pul2 = P.pressPulse; var cr = lv.chestR || sz.w * 0.1;
        lv.cprRing.lineStyle(3 + pul2 * 5, 0x8fe9ff, 0.25 + pul2 * 0.6); lv.cprRing.drawCircle(lv.anchor.x, lv.anchor.y, cr * (1 + (1 - pul2) * 0.5));
        lv.cprRing.lineStyle(2, 0xffffff, 0.5); lv.cprRing.drawCircle(lv.anchor.x, lv.anchor.y, cr * 0.72);
        if (lv.chestGlow) lv.chestGlow.alpha = 0.45 + Math.sin(P.t * 6) * 0.12 + pul2 * 0.35;
      }
      if (st && st.type === 'drape' && lv.tool) { lv.tool.rotation = Math.sin(P.t * 1.2) * 0.012; var op = (S.gfx.opened || []).length / 4; lv.tool.alpha = 0.96; }
    }
    // 손위생
    if (S.hyg.open) {
      var hy = S.hyg; var prog = hy.prog || 0; var rubbing = hy.phase === 'rub';
      if (lv.bubbles) lv.bubbles.forEach(function (bb, i) { bb.visible = (hy.phase === 'rub' || hy.phase === 'rinse') && ((i + 1) / lv.bubbles.length) <= Math.max(0.1, prog * 1.1); if (bb.visible) { bb.x += Math.cos(P.t * 2.2 + i * 1.7) * 0.45 + (rubbing ? Math.sin(P.t * 12 + i) * 1.4 : 0); bb.y += Math.sin(P.t * 2.8 + i * 1.3) * 0.4; bb.rotation += dt * 0.6; bb.alpha = 0.78 + Math.sin(P.t * 5 + i) * 0.18; } });
      if (lv.disp) { lv.disp.rotation = Math.sin(P.t * 2) * 0.02; }
      if (lv.stream) lv.stream.forEach(function (dr, i) { dr.visible = hy.method === 'soap' && (hy.phase === 'rinse'); if (dr.visible) { dr.y += dt * (190 + (i % 4) * 30); if (dr.y > sz.h * 0.6) dr.y = sz.h * 0.26; dr.alpha = 0.5 + Math.sin(P.t * 8 + i) * 0.25; } });
    }
    if (S.phase === 'done' && lv.doneBadge) { lv.doneBadge.y = sz.h * 0.28 + Math.sin(P.t * 2) * 4; lv.doneBadge.rotation = Math.sin(P.t * 1.2) * 0.06; }
    P.app.renderer.render(P.app.stage);
  }

  /* 2D Canvas 폴백(WebGL 불가 환경) — 검은 화면 방지용 최소 렌더 */
  function renderFallback(now, dt) {
    var F = M.fb; if (!F) return; var ctx = F.ctx; var sz = stageSize(); var dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = sz.w, h = sz.h; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    F.t = (F.t || 0) + dt;
    ctx.fillStyle = S && S.hyg.open ? '#a9c4c9' : '#d7e9ec'; ctx.fillRect(0, 0, w, h);
    var bgName = curBgName(); var L = bgLayout(bgName); var im = getImg(bgName);
    if (L.contain) { var cim = im; if (cim.complete && cim.naturalWidth) { ctx.save(); ctx.globalAlpha = 0.55; ctx.filter = 'blur(8px)'; ctx.drawImage(cim, L.cov.x, L.cov.y, L.cov.w, L.cov.h); ctx.restore(); } }
    if (im.complete && im.naturalWidth) ctx.drawImage(im, L.x, L.y, L.w, L.h);
    function drawTool(kind, x, y, size, rot) { var t = getImg('tools/' + kind); if (!t.complete || !t.naturalWidth) return; ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.drawImage(t, -size / 2, -size / 2, size, size); ctx.restore(); }
    if (S.phase === 'prep' && !S.hyg.open) {
      var PL = prepLayout(); S.items.forEach(function (it, i) { if (S.tray[i] || S.wrong[i]) return; var sl = PL.slots[i]; if (!sl) return; drawTool(itemKind(it.name), sl.x, sl.y + Math.sin(F.t * 2 + i) * 3, PL.icon, 0); });
    } else if (S.phase === 'run' && !S.hyg.open) {
      var st = curStep(); var ap = anchorPx(); var mn = Math.min(w, h); var g = S.gfx || {};
      if (st.type === 'angle') { var a = (g.angle == null ? 45 : g.angle) * Math.PI / 180; var dep = (g.depth || 0) / 100; drawTool('syringe', ap.x + Math.cos(a) * dep * mn * 0.085 - Math.cos(a) * 30, ap.y + Math.sin(a) * dep * mn * 0.085 - Math.sin(a) * 30, mn * 0.5, a + 0.65); }
      else if (isDripRateStep(st)) { var T = Math.min(h * 0.86, (w - trayW()) * 0.62, 560); drawTool('tubing', (w - trayW()) * 0.58, h * 0.5, T, 0); }
      else if (st.type === 'hold' && st.variant === 'cpr') { ctx.strokeStyle = 'rgba(127,231,255,.8)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(ap.x, ap.y, (F.pressPulse || 0) * mn * 0.14 + mn * 0.06, 0, Math.PI * 2); ctx.stroke(); }
      else if (st.type === 'hold') drawTool(holdSpriteKind(st), ap.x, ap.y, mn * 0.46, 0);
      else if (st.type === 'vitals_thermo') drawTool('thermometer', ap.x, ap.y, mn * 0.42, -0.1);
      else if (st.type === 'disinfect') { ctx.strokeStyle = 'rgba(14,147,132,.7)'; ctx.setLineDash([8, 7]); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ap.x, ap.y, mn * 0.27, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); drawTool('swab', ap.x, ap.y, mn * 0.2, F.t); }
      else if (st.type === 'drape') drawTool('drape', ap.x, ap.y, mn * 0.56, 0);
      else if (st.type === 'slider' && st.variant !== 'bed') drawTool(sliderSpriteKind(st), ap.x, ap.y, mn * 0.46, 0);
      if (F.pressPulse > 0) F.pressPulse = Math.max(0, F.pressPulse - dt * 4);
    } else if (S.hyg.open) {
      var hp = hygFromImgUV(0.56, 0.6); ctx.fillStyle = 'rgba(233,251,255,.75)'; var nf = Math.round((S.hyg.prog || 0) * 20);
      for (var f2 = 0; f2 < nf; f2++) { var aa = f2 * 2.4, rr2 = 18 + (f2 % 4) * 14; ctx.beginPath(); ctx.arc(hp.x + Math.cos(aa) * rr2, hp.y + Math.sin(aa) * rr2 * 0.8, 6 + (f2 % 4) * 3, 0, Math.PI * 2); ctx.fill(); }
    }
  }

  /* ═══════════════════════════════════════════════════════════════
     캔버스 포인터 조작
     ═══════════════════════════════════════════════════════════════ */
  function evUV(e) { var r = M.refs.stage.getBoundingClientRect(); return { u: clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1), v: clamp((e.clientY - r.top) / Math.max(1, r.height), 0, 1), x: e.clientX - r.left, y: e.clientY - r.top, cx: e.clientX, cy: e.clientY }; }
  function disLocalFromEv(uv) {
    var a = anchorPx(); var R = 0.27 * Math.min(stageSize().w, stageSize().h);
    return { x: 0.5 + ((uv.x - a.x) / R) * 0.29, y: 0.5 + ((uv.y - a.y) / R) * 0.29 };
  }
  /* 무대 좌표 → 해부학적 부위(zone) 히트 판정 (360×220 기준 좌표계) */
  function zoneAtUV(uv, step, stt) {
    var L = bgLayout(curBgName()); if (!L || !L.w || !L.h) return -1;
    var zx = (uv.x - L.x) / L.w * 360, zy = (uv.y - L.y) / L.h * 220;
    var zs = resolveZones(step, stt), best = -1, bd = 1;
    for (var i = 0; i < zs.length; i++) {
      var z = zs[i]; var rr = Math.max(z.r || 20, 16) * 1.6;
      var d = Math.hypot(zx - z.x, zy - z.y) / rr;
      if (d <= 1 && d < bd) { bd = d; best = i; }
    }
    return best;
  }
  function onCanvasDown(e) {
    if (!M || !S) return;
    try { M.refs.canvas.setPointerCapture(e.pointerId); } catch (er) {}
    var uv = evUV(e);
    if (S.hyg.open) {
      var hy = S.hyg;
      if (hy.phase === 'pump') { hygPump(); DR = { mode: 'none' }; return; }
      if (hy.phase === 'rub') {
        var rIdx = hygRegionAtStage(e.clientX, e.clientY); var curI = hy.step || 0;
        hy._rubDown = true; hy._rubHold = (rIdx === curI); hy._lastUV = uv;
        if (rIdx >= 0) hygTouchRegion(rIdx, rIdx === curI ? 0.01 : 0);
        DR = { mode: 'hyg_rub' }; return;
      }
      if (hy.phase === 'rinse') { hy._holding = true; DR = { mode: 'hyg_rinse' }; return; }
      DR = { mode: 'none' }; return;
    }
    if (S.phase !== 'run' || S.graded) { DR = { mode: 'none' }; return; }
    var st = curStep(); if (!st) return;
    if (st.type === 'angle') { DR = { mode: 'angle', sx: e.clientX, sy: e.clientY, a0: S.gfx.angle == null ? 45 : S.gfx.angle, d0: S.gfx.depth || 0, moved: false }; return; }
    if (st.type === 'slider') {
      if (isPenDial(st)) {
        var apc = anchorPx(); DR = { mode: 'pendial', cx: apc.x, cy: apc.y, ang0: Math.atan2(uv.y - apc.y, uv.x - apc.x), v0: S.gfx.sliderVal == null ? sliderInitial(st) : S.gfx.sliderVal, moved: false };
      } else DR = { mode: 'slider', sx: e.clientX, sy: e.clientY, v0: S.gfx.sliderVal == null ? sliderInitial(st) : S.gfx.sliderVal, moved: false };
      return;
    }
    if (st.type === 'draw') { DR = { mode: 'draw', sx: e.clientX, sy: e.clientY, v0: S.gfx.drawVal || 0, moved: false }; return; }
    if (st.type === 'piston') { DR = { mode: 'piston', sx: e.clientX, sy: e.clientY, v0: S.gfx.pistonVal || 0, moved: false }; return; }
    if (st.type === 'meter') {
      var mpts = meterStagePts(); var curM = S.gfx.meterPos || mpts.start;
      var hitR = Math.min(stageSize().w, stageSize().h) * 0.26;
      if (Math.hypot(uv.x - curM.x, uv.y - curM.y) <= hitR) {
        if (!armOK()) { armHint(); DR = { mode: 'none' }; return; }
        DR = { mode: 'meter', dx: uv.x - curM.x, dy: uv.y - curM.y, moved: false };
      } else DR = { mode: 'none' };
      return;
    }
    if (st.type === 'hotspot') {
      var stgs = st.stages || [st]; var ssi = S.gfx.stage || 0; var stt0 = stgs[ssi] || stgs[stgs.length - 1];
      if ((stt0.kind || 'zones') === 'zones') {
        var zIdx = zoneAtUV(uv, st, stt0);
        if (zIdx >= 0) { hotTap(zIdx); DR = { mode: 'none' }; return; }
        if (armOK()) { toast('그 부위는 처치 대상이 아니에요', 'info', st.stageHint || '환자 몸에서 처치·확인할 부위를 직접 눌러 주세요.'); }
        DR = { mode: 'none' }; return;
      }
      DR = { mode: 'none' }; return;
    }
    if (st.type === 'disinfect' && S.gfx.phase === 'scrub') { DR = { mode: 'dis' }; var lp = disLocalFromEv(uv); disinfectAddPoint(lp.x, lp.y); return; }
    if (st.type === 'hold' && st.variant === 'cpr') {
      var a = anchorPx(); var d = Math.hypot(uv.x - a.x, uv.y - a.y);
      if (d < Math.min(stageSize().w, stageSize().h) * 0.22) { cprDown(); DR = { mode: 'cpr' }; } else DR = { mode: 'none' };
      return;
    }
    if (st.type === 'hold' || st.type === 'vitals_thermo') {
      var a2 = anchorPx(); var d2 = Math.hypot(uv.x - a2.x, uv.y - a2.y);
      if (d2 < Math.min(stageSize().w, stageSize().h) * 0.24) { startHold(st.type === 'vitals_thermo' ? 'thermo' : 'gauge'); DR = { mode: 'hold' }; } else DR = { mode: 'none' };
      return;
    }
    DR = { mode: 'none' };
  }
  function onCanvasMove(e) {
    if (!M) return; var uv = evUV(e);
    if (M.P) { var r = M.refs.stage.getBoundingClientRect(); M.P.hp.tx = ((e.clientX - r.left) / r.width - 0.5) * 2; M.P.hp.ty = ((e.clientY - r.top) / r.height - 0.5) * 2; }
    if (!DR) return;
    var movedPx = DR.sx != null ? Math.hypot(e.clientX - DR.sx, e.clientY - DR.sy) : 0; if (movedPx > 6) DR.moved = true;
    if (DR.mode === 'hyg_rub' && S && S.hyg.open && S.hyg.phase === 'rub') {
      var hy = S.hyg; var curI = hy.step || 0; var rIdx = hygRegionAtStage(e.clientX, e.clientY);
      if (rIdx === curI) { var last = hy._lastUV; var dist = last ? Math.hypot((uv.u - last.u) * stageSize().w, (uv.v - last.v) * stageSize().h) : 0; var need = hy.method === 'soap' ? (HYG_CFG.soapRubNeed || 300) : (HYG_CFG.gelRubNeed || 270); if (dist > 1) hygTouchRegion(curI, Math.min(0.09, dist / need)); hy._rubHold = true; }
      hy._lastUV = uv;
    } else if (DR.mode === 'pendial' && S && !S.graded) {
      var stp = curStep(); var pcx = DR.cx, pcy = DR.cy;
      var pa = Math.atan2(uv.y - pcy, uv.x - pcx); var pd = pa - DR.ang0; while (pd > Math.PI) pd -= Math.PI * 2; while (pd < -Math.PI) pd += Math.PI * 2;
      var pspan = stp.max - stp.min; var pnv = DR.v0 + (pd / (1.5 * Math.PI)) * pspan; pnv = stp.min + Math.round((pnv - stp.min) / stp.step) * stp.step; setSliderVal(clamp(pnv, stp.min, stp.max));
    } else if (DR.mode === 'draw' && S && !S.graded) {
      var stD = curStep(); var szD = stageSize(); var pxStep = clamp(szD.h * 0.012, 5, 12);
      setDrawVal(DR.v0 + ((e.clientY - DR.sy) / pxStep) * (stD.stepV || stD.step || 1));
    } else if (DR.mode === 'piston' && S && !S.graded) {
      var szP = stageSize(); var pxMl = clamp(szP.h * 0.0035, 1.4, 4);
      setPistonVal(DR.v0 + (DR.sy - e.clientY) / pxMl);
    } else if (DR.mode === 'meter' && S && !S.graded) {
      var mx = uv.x - DR.dx, my = uv.y - DR.dy;
      S.gfx.meterPos = { x: mx, y: my };
      var me = $('sp-meterdrag'); if (me) { var msz = me.offsetWidth || 120; me.style.left = (mx - msz / 2).toFixed(1) + 'px'; me.style.top = (my - msz * 0.32).toFixed(1) + 'px'; }
      if (Math.hypot(mx - meterStagePts().drop.x, my - meterStagePts().drop.y) < Math.min(stageSize().w, stageSize().h) * 0.14) me && me.classList.add('near');
      else me && me.classList.remove('near');
      DR.moved = true;
    } else if (DR.mode === 'angle' && S && !S.graded) {
      var dx = e.clientX - DR.sx, dy = e.clientY - DR.sy; setAngle(clamp(DR.a0 + dx * 0.42, 0, 90), clamp(DR.d0 - dy * 0.5, 0, 100));
    } else if (DR.mode === 'slider' && S && !S.graded) {
      var st = curStep(); var dx2 = e.clientX - DR.sx, dy2 = e.clientY - DR.sy; var span = st.max - st.min; var sz = stageSize();
      var dv = st.variant === 'bed' ? (-dy2 * 0.4 + dx2 * 0.15) : isDripRateStep(st) ? (-dy2 * span / Math.max(110, sz.h * 0.32)) : (dx2 / (sz.w * 0.55) * span);
      var nv = clamp(DR.v0 + dv, st.min, st.max); nv = Math.round(nv / st.step) * st.step; nv = clamp(Math.round(nv * 1e6) / 1e6, st.min, st.max); setSliderVal(nv);
    } else if (DR.mode === 'dis' && S && !S.graded) { var lp = disLocalFromEv(uv); disinfectAddPoint(lp.x, lp.y); }
  }
  function onCanvasUp() {
    if (!M) return;
    if (DR) {
      if (DR.mode === 'cpr') cprUp();
      else if (DR.mode === 'hold') endHold();
      else if (DR.mode === 'meter' && S && !S.graded) {
        var mpts = meterStagePts(); var cm = S.gfx.meterPos || mpts.start;
        var me = $('sp-meterdrag'); if (me) me.classList.remove('near');
        if (Math.hypot(cm.x - mpts.drop.x, cm.y - mpts.drop.y) < Math.min(stageSize().w, stageSize().h) * 0.150) { S.gfx.meterPos = { x: mpts.drop.x, y: mpts.drop.y }; meterStart(); }
        else { S.gfx.meterPos = null; toast('혈당측정기를 혈액 방울에 대 주세요', 'info', '검사지 끝을 손끝의 빨간 혈액 방울 위로 끌어다 놓으세요.'); paintOverlay(); }
      }
    }
    if (S && S.hyg.open && S.hyg) { S.hyg._rubDown = false; S.hyg._rubHold = false; S.hyg._holding = false; if (S.hyg.phase === 'rinse') { var rb = $('hyg-rinse'); if (rb) rb.classList.remove('active'); } }
    DR = null;
  }
  function onCanvasCancel() { onCanvasUp(); }

  /* ═══════════════════════════════════════════════════════════════
     DOM 드래그(트레이 → 무대, 준비 물품 → 트레이, 폐기물 → 용기)
     ═══════════════════════════════════════════════════════════════ */
  function previewKind(name) { return itemKind(name); }
  function makeGhost(name) {
    var g = document.createElement('div'); g.className = 'sp-ghost';
    g.innerHTML = '<img src="' + itemIcon(name) + '" alt=""><b>' + esc(name) + '</b>';
    document.body.appendChild(g); return g;
  }
  function rectCenter(el) { var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r }; }
  function onRootPointerDown(e) {
    var t = e.target; if (!t || !t.closest) return;
    // 누르고 있기 버튼
    var hb = t.closest('[data-hold]');
    if (hb && S && !S.hyg.open) {
      var kind = hb.getAttribute('data-hold');
      if (kind === 'rinse') { if (S.hyg.open && S.hyg.phase === 'rinse') { e.preventDefault(); S.hyg._holding = true; hb.classList.add('active'); DOMD = { kind: 'rinse' }; } return; }
      if (S.phase === 'run' && !S.graded) {
        var st = curStep(); e.preventDefault();
        if (kind === 'cpr' && st && st.type === 'hold' && st.variant === 'cpr') { cprDown(); DOMD = { kind: 'cpr' }; }
        else if (kind === 'gauge' && st && st.type === 'hold') { startHold('gauge'); DOMD = { kind: 'hold', el: hb }; }
        else if (kind === 'thermo' && st && st.type === 'vitals_thermo') { startHold('thermo'); DOMD = { kind: 'hold', el: hb }; }
      }
      return;
    }
    // v2.5.2 — 혈당측정기 드래그 · 인슐린 바이알 피스톤 · 관장 피스톤 (DOM 직접 드래그)
    var dd = t.closest('[data-dragdom]');
    if (dd && S && S.phase === 'run' && !S.graded && !S.hyg.open) {
      var dkind = dd.getAttribute('data-dragdom');
      if (!armOK()) { armHint(); return; }
      e.preventDefault();
      var drr = dd.getBoundingClientRect();
      DOMD = { kind: dkind, el: dd, sx: e.clientX, sy: e.clientY, moved: false, offX: e.clientX - (drr.left + drr.width / 2), offY: e.clientY - (drr.top + drr.height / 2) };
      if (dkind === 'draw') DOMD.v0 = S.gfx.drawVal || 0;
      if (dkind === 'piston') DOMD.v0 = S.gfx.pistonVal || 0;
      if (dkind === 'meter') dd.classList.add('grab');
      return;
    }
    // 눈금 자
    var rl = t.closest('#sp-ruler');
    if (rl && S && S.phase === 'run' && !S.graded) {
      var r0 = rl.getBoundingClientRect(); var px = clamp((e.clientX - r0.left - 18) / Math.max(1, r0.width - 36), 0, 1); rulerPick(px * 30); return;
    }
    // 트레이 물품(드래그/탭)
    var tr = t.closest('.sp-tray-item[data-drag]');
    if (tr && S && !S.hyg.open && S.phase !== 'done') {
      DOMD = { kind: 'tray', el: tr, act: tr.getAttribute('data-act'), i: +tr.getAttribute('data-i'), sx: e.clientX, sy: e.clientY, moved: false, ghost: null, name: (tr.querySelector('b') || {}).textContent || '' };
      return;
    }
    // 준비 테이블 물품(드래그)
    var prep = t.closest('.sp-item[data-i]');
    if (prep && S && S.phase === 'prep' && !S.hyg.open && !prep.disabled) {
      DOMD = { kind: 'prepitem', el: prep, i: +prep.getAttribute('data-i'), sx: e.clientX, sy: e.clientY, moved: false };
      return;
    }
    // 폐기물 물품(드래그)
    var wi = t.closest('.sp-waste-item[data-drag]');
    if (wi && S && S.phase === 'run' && !S.hyg.open && !S.graded) {
      DOMD = { kind: 'waste', el: wi, id: wi.getAttribute('data-id'), sx: e.clientX, sy: e.clientY, moved: false, ghost: null };
      return;
    }
  }
  function onRootPointerMove(e) {
    if (!DOMD) return;
    var dx = e.clientX - DOMD.sx, dy = e.clientY - DOMD.sy;
    if (!DOMD.moved) {
      if (Math.hypot(dx, dy) <= 7) return;
      /* v2.6.2 — 트레이 물품은 세로 스크롤을 드래그로 오인하지 않음: 수평 이동일 때만 드래그 시작(세로는 touch-action: pan-y 스크롤에 맡김) */
      if (DOMD.kind === 'tray' && Math.abs(dy) >= Math.abs(dx)) { DOMD = null; return; }
      DOMD.moved = true;
    }
    if (DOMD.kind === 'tray') {
      if (!DOMD.ghost) { DOMD.ghost = makeGhost(DOMD.name); DOMD.el.style.opacity = '0.35'; }
      DOMD.ghost.style.left = e.clientX + 'px'; DOMD.ghost.style.top = e.clientY + 'px';
      var sr = M.refs.stage.getBoundingClientRect(); var tr2 = M.refs.tray.getBoundingClientRect();
      var over = e.clientX >= sr.left && e.clientX <= tr2.left - 4 && e.clientY >= sr.top && e.clientY <= sr.bottom;
      DOMD.ghost.classList.toggle('over', over);
    } else if (DOMD.kind === 'prepitem') {
      var st = M.refs.stage.getBoundingClientRect(); M.dragIdx = DOMD.i; M.dragPos = { x: e.clientX - st.left, y: e.clientY - st.top };
      var lb = DOMD.el.querySelector('.sp-item-lb'); if (lb) lb.style.opacity = '0';
      // 트레이 위에 올리면 강조
      var trr = M.refs.tray.getBoundingClientRect(); DOMD.el.style.opacity = (e.clientX >= trr.left - 14 && e.clientX <= trr.right + 14 && e.clientY >= trr.top - 14 && e.clientY <= trr.bottom + 14) ? '0.25' : '1';
    } else if (DOMD.kind === 'meter') {
      var srM = M.refs.stage.getBoundingClientRect(); var szM = stageSize();
      var mcx = clamp(e.clientX - srM.left - DOMD.offX, 16, szM.w - 16), mcy = clamp(e.clientY - srM.top - DOMD.offY, 16, szM.h - 16);
      if (S) S.gfx.meterPos = { x: mcx, y: mcy };
      var me2 = DOMD.el; var mw = me2.offsetWidth, mh2 = me2.offsetHeight;
      me2.style.left = (mcx - mw / 2).toFixed(1) + 'px'; me2.style.top = (mcy - mh2 * 0.44).toFixed(1) + 'px';
      var mpT = meterStagePts();
      me2.classList.toggle('near', Math.hypot(mcx - mpT.drop.x, mcy - mpT.drop.y) < Math.min(szM.w, szM.h) * 0.16);
    } else if (DOMD.kind === 'draw') {
      var szD2 = stageSize(); var pxStep2 = clamp(szD2.h * 0.012, 5, 12); var stD2 = curStep();
      if (stD2 && stD2.type === 'draw') setDrawVal(DOMD.v0 + ((e.clientY - DOMD.sy) / pxStep2) * (stD2.stepV || stD2.step || 1));
    } else if (DOMD.kind === 'piston') {
      var szP2 = stageSize(); var pxMl2 = clamp(szP2.h * 0.0035, 1.4, 4);
      setPistonVal(DOMD.v0 + (DOMD.sy - e.clientY) / pxMl2);
    } else if (DOMD.kind === 'waste') {
      if (!DOMD.ghost) { DOMD.ghost = makeGhost((DOMD.el.querySelector('span') || {}).textContent || ''); DOMD.el.style.opacity = '0.4'; }
      DOMD.ghost.style.left = e.clientX + 'px'; DOMD.ghost.style.top = e.clientY + 'px';
      var bins = M.refs.overlay.querySelectorAll('.sp-binbtn'); for (var i = 0; i < bins.length; i++) { var br = bins[i].getBoundingClientRect(); bins[i].classList.toggle('hot', e.clientX >= br.left - 18 && e.clientX <= br.right + 18 && e.clientY >= br.top - 18 && e.clientY <= br.bottom + 18); }
    }
  }
  function onRootPointerUp(e) {
    if (!DOMD) return; var d = DOMD; DOMD = null;
    /* v2.6.2 — 브라우저가 스크롤을 시작하면 pointercancel: 드래그·클릭 동작 없이 정리 */
    if (e && e.type === 'pointercancel') {
      if (d.ghost) { try { d.ghost.remove(); } catch (er) {} }
      if (d.el) { d.el.style.opacity = ''; var lbC = d.el.querySelector && d.el.querySelector('.sp-item-lb'); if (lbC) lbC.style.opacity = ''; }
      if (d.kind === 'prepitem') { M.dragIdx = null; M.dragPos = null; }
      if (d.kind === 'hold') { endHold(); if (d.el) d.el.classList.remove('active'); }
      else if (d.kind === 'cpr') cprUp();
      else if (d.kind === 'meter') { if (d.el) { d.el.classList.remove('grab'); d.el.classList.remove('near'); } }
      else if (d.kind === 'waste') { var binsC = M.refs.overlay.querySelectorAll('.sp-binbtn'); for (var ic = 0; ic < binsC.length; ic++) binsC[ic].classList.remove('hot'); }
      else if (d.kind === 'rinse') { if (S && S.hyg) S.hyg._holding = false; if (d.el) d.el.classList.remove('active'); var rbC = $('hyg-rinse'); if (rbC) rbC.classList.remove('active'); }
      return;
    }
    if (d.kind === 'tray') {
      if (d.ghost) { try { d.ghost.remove(); } catch (er) {} }
      if (d.el) d.el.style.opacity = '';
      if (d.moved) {
        M._swallowClick = nowMs();
        var tr = M.refs.tray.getBoundingClientRect(); var st = M.refs.stage.getBoundingClientRect();
        var over = e && e.clientX >= st.left && e.clientX <= tr.left - 4 && e.clientY >= st.top && e.clientY <= st.bottom;
        if (over && S && S.phase === 'run' && !S.graded) { if (d.act === 'sim-tray-item') simTrayItem(d.i); else if (d.act === 'tray-use') trayUse(d.i); }
      }
    } else if (d.kind === 'prepitem') {
      M.dragIdx = null; M.dragPos = null;
      if (d.el) { d.el.style.opacity = ''; var lb = d.el.querySelector('.sp-item-lb'); if (lb) lb.style.opacity = ''; }
      if (d.moved) {
        M._swallowClick = nowMs();
        var trr = M.refs.tray.getBoundingClientRect();
        var inTray = e && e.clientX >= trr.left - 24 && e.clientX <= trr.right + 24 && e.clientY >= trr.top - 24 && e.clientY <= trr.bottom + 24;
        if (inTray) pickPrepItem(d.i); else if (M.P) { /* 원위치 */ }
      }
    } else if (d.kind === 'waste') {
      if (d.ghost) { try { d.ghost.remove(); } catch (er) {} }
      if (d.el) d.el.style.opacity = '';
      var bins = M.refs.overlay.querySelectorAll('.sp-binbtn');
      for (var i = 0; i < bins.length; i++) {
        var br = bins[i].getBoundingClientRect(); var on = e && e.clientX >= br.left - 18 && e.clientX <= br.right + 18 && e.clientY >= br.top - 18 && e.clientY <= br.bottom + 18;
        bins[i].classList.remove('hot');
        if (on && d.moved) { M._swallowClick = nowMs(); wasteSort(d.id, bins[i].getAttribute('data-bin')); break; }
      }
    } else if (d.kind === 'hold') { endHold(); if (d.el) d.el.classList.remove('active'); }
    else if (d.kind === 'cpr') cprUp();
    else if (d.kind === 'meter') {
      if (d.el) { d.el.classList.remove('grab'); d.el.classList.remove('near'); }
      if (S && S.phase === 'run' && !S.graded) {
        var mpT2 = meterStagePts(); var cmM = S.gfx.meterPos || mpT2.start;
        var lim = Math.min(stageSize().w, stageSize().h) * 0.17;
        if (Math.hypot(cmM.x - mpT2.drop.x, cmM.y - mpT2.drop.y) < lim) { S.gfx.meterPos = { x: mpT2.drop.x, y: mpT2.drop.y }; meterStart(); }
        else { S.gfx.meterPos = null; toast('혈당측정기를 혈액 방울에 대 주세요', 'info', '검사지 끝을 손끝의 빨간 혈액 방울 위로 끌어다 놓으세요.'); paintOverlay(); }
      }
    }
    else if (d.kind === 'rinse') { if (S && S.hyg) S.hyg._holding = false; if (d.el) d.el.classList.remove('active'); var rb = $('hyg-rinse'); if (rb) rb.classList.remove('active'); }
  }

  /* ═══════════════════════════════════════════════════════════════
     클릭 액션
     ═══════════════════════════════════════════════════════════════ */
  function doBack() {
    if (!M || !M.bridge) return;
    if (S && S.hyg.open) { closeHygiene(); return; }
    M.bridge.exit();
  }
  var ACT = {
    'sp-back': doBack,
    'hyg-open': function (t) { openHygiene(t.getAttribute('data-m')); },
    'hyg-close': closeHygiene,
    'hyg-pump': function () { hygPump(); },
    'sim-emr': function () { if (S.hyg.open || S.phase === 'done') return; var op = !(S.rxOpen || S.emrOpen); S.rxOpen = op; S.emrOpen = op; paintEmr(); paintVitals(); paintChips(); paintDlg(); },
    'rx-open': function () { S.rxOpen = true; S.emrOpen = true; paintEmr(); paintVitals(); paintChips(); },
    'rx-close': function () { S.rxOpen = false; S.emrOpen = false; if (S.med && emrAllDone()) { S.rxChecked = true; check('rx', 'ok'); } paintEmr(); paintVitals(); paintChips(); paintDlg(); },
    'rx-tap': function (t) { emrTap(+t.getAttribute('data-i')); },
    'rx-confirm': emrConfirm,
    'rx-step-done': rxStepDone,
    'fluid-close': function () { S.fluidOpen = null; paintModal(); },
    'fluid-tap': function (t) { fluidTap(+t.getAttribute('data-i')); },
    'fluid-confirm': fluidConfirm,
    'sim-dlg-opt': function (t) { dialogPick(+t.getAttribute('data-i')); },
    'sim-tray-item': function (t) { if (M._swallowClick && nowMs() - M._swallowClick < 400) return; simTrayItem(+t.getAttribute('data-i')); },
    'sim-intro': function () { simIdentity('sim-intro'); },
    'sim-identify': function () { simIdentity('sim-identify'); },
    'sim-purpose': function () { simIdentity('sim-purpose'); },
    'lab-item': function (t) { if (M._swallowClick && nowMs() - M._swallowClick < 400) return; pickPrepItem(+t.getAttribute('data-i')); },
    'lab-prep-done': prepDone,
    'lab-opt': function (t) { chooseOpt(+t.getAttribute('data-i')); },
    'lab-num-submit': numSubmit,
    'lab-ord-pick': function (t) { ordPick(+t.getAttribute('data-i')); },
    'lab-ord-undo': ordUndo,
    'lab-ord-submit': ordSubmit,
    'lab-next': nextStep,
    'lab-retry': retryRun,
    'rec-check': function (t) { recordToggle(+t.getAttribute('data-i')); },
    'rec-resp': function (t) { recordResp(t.getAttribute('data-v')); },
    'rec-close': function () { S.recordOpen = false; paintModal(); },
    'rec-submit': recordSubmit,
    'gfx-hot': function (t) { hotTap(+t.getAttribute('data-i')); },
    'gfx-drape': function (t) { drapeTap(+t.getAttribute('data-i')); },
    'gfx-slider-submit': sliderSubmit,
    'gfx-angle-submit': angleSubmit,
    'gfx-draw-submit': drawSubmit,
    'bp-start': bpStart,
    'bp-confirm': bpConfirm,
    'tray-use': function (t) { if (M._swallowClick && nowMs() - M._swallowClick < 400) return; trayUse(+t.getAttribute('data-i')); },
    'waste-item': function (t) { if (M._swallowClick && nowMs() - M._swallowClick < 400) return; wasteSelect(t.getAttribute('data-id')); },
    'waste-bin': function (t) { if (!S.gfx.sel) { toast('먼저 분류할 폐기물을 눌러 주세요', 'info'); return; } wasteSort(S.gfx.sel, t.getAttribute('data-bin')); },
    'osce-from-lab': function (t) { if (M.bridge && M.bridge.osceFromLab) M.bridge.osceFromLab(+t.getAttribute('data-id')); },
    'simtab': function () { if (M.bridge && M.bridge.goScenario) M.bridge.goScenario(); }
  };
  function bindEvents() {
    var root = M.refs.root, canvas = M.refs.canvas;
    M._onClick = function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
      if (!t) return;
      var act = t.getAttribute('data-act'); var fn = ACT[act]; if (!fn) return;
      e.preventDefault(); e.stopPropagation();
      try { fn(t, e); } catch (er) { if (window.console) console.error('[NS_SIM2D] action ' + act, er); }
    };
    M._onKey = function (e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        var st = S && S.phase === 'run' ? curStep() : null;
        if (st && st.type === 'slider' && !S.graded) setSliderVal((S.gfx.sliderVal || 0) + (e.key === 'ArrowRight' ? st.step : -st.step));
      }
    };
    root.addEventListener('click', M._onClick);
    root.addEventListener('keydown', M._onKey);
    root.addEventListener('pointerdown', onRootPointerDown, true);
    window.addEventListener('pointermove', onRootPointerMove, true);
    window.addEventListener('pointerup', onRootPointerUp, true);
    window.addEventListener('pointercancel', onRootPointerUp, true);
    M.refs.tray.addEventListener('scroll', updateTrayScroll, true);
    canvas.addEventListener('pointerdown', onCanvasDown);
    canvas.addEventListener('pointermove', onCanvasMove);
    canvas.addEventListener('pointerup', onCanvasUp);
    canvas.addEventListener('pointercancel', onCanvasCancel);
    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    M._onResize = function () { if (!M) return; resizeCanvas(); refreshOverlayOnly(); };
    window.addEventListener('resize', M._onResize);
    window.addEventListener('orientationchange', M._onResize);
    M._ro = (window.ResizeObserver) ? new ResizeObserver(function () { if (!M) return; resizeCanvas(); refreshOverlayOnly(); }) : null;
    if (M._ro) M._ro.observe(M.refs.stage);
  }
  function refreshOverlayOnly() {
    if (!M || !S) return;
    lastSceneSig = sceneSig(); buildWorld();
    paintOverlay(); paintTray(); paintVitals(); paintEmr(); paintDlg();
  }
  function unbindEvents() {
    if (!M) return;
    try {
      var root = M.refs.root, canvas = M.refs.canvas;
      if (root) { root.removeEventListener('click', M._onClick); root.removeEventListener('keydown', M._onKey); root.removeEventListener('pointerdown', onRootPointerDown, true); }
      window.removeEventListener('pointermove', onRootPointerMove, true);
      window.removeEventListener('pointerup', onRootPointerUp, true);
      window.removeEventListener('pointercancel', onRootPointerUp, true);
      if (M.refs.tray) M.refs.tray.removeEventListener('scroll', updateTrayScroll, true);
      if (canvas) { canvas.removeEventListener('pointerdown', onCanvasDown); canvas.removeEventListener('pointermove', onCanvasMove); canvas.removeEventListener('pointerup', onCanvasUp); canvas.removeEventListener('pointercancel', onCanvasCancel); }
      if (M._onResize) { window.removeEventListener('resize', M._onResize); window.removeEventListener('orientationchange', M._onResize); }
      if (M._ro) { try { M._ro.disconnect(); } catch (e) {} }
    } catch (e) {}
  }

  /* ═══════════════════════════════════════════════════════════════
     마운트 · 루프 · 테스트 API
     ═══════════════════════════════════════════════════════════════ */
  var lastSeedRef = null;
  function resizeCanvas() {
    if (!M) return; var sz = stageSize(); var dpr = Math.min(2, window.devicePixelRatio || 1);
    var c = M.refs.canvas; if (!c) return;
    var pw = Math.round(sz.w * dpr), ph = Math.round(sz.h * dpr);
    if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; }
    if (M.P) { try { M.P.app.renderer.resolution = dpr; M.P.app.renderer.resize(sz.w, sz.h); } catch (e) {} }
  }
  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount();
    M = { host: host, bridge: bridge, root: null, refs: {}, P: null, fb: null, raf: null, dead: false, t: 0, last: 0, layout: null, dragIdx: null, dragPos: null, oscClock: false, _clockT: null };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#sp-root');
    M.refs = { root: M.root, hud: host.querySelector('#sp-hud'), progress: host.querySelector('#sp-progress'), stage: host.querySelector('#sp-stage'), canvas: host.querySelector('#sp-canvas'),
      overlay: host.querySelector('#sp-overlay'), tray: host.querySelector('#sp-tray'), vitals: host.querySelector('#sp-vitals'), dlg: host.querySelector('#sp-dlg'),
      emr: host.querySelector('#sp-emr'), modal: host.querySelector('#sp-modal'), toastwrap: host.querySelector('#sp-toastwrap'), chips: host.querySelector('#sp-chips'),
      nextwrap: host.querySelector('#sp-nextwrap'), result: host.querySelector('#sp-result') };
    document.documentElement.setAttribute('data-sim2d', '1');
    if (bridge.isOsce && bridge.isOsce()) {
      M.oscClock = true;
      M._clockT = setInterval(function () {
        if (!M || M.dead) return; var el = $('sp-clock'); if (!el) return;
        var r2 = bridge.remainSec ? bridge.remainSec() : 0;
        el.textContent = (r2 < 0 ? '+' : '') + '⏱ ' + fmtTime(Math.abs(r2));
        el.className = 'sp-clockpill show' + (r2 < 0 ? ' over' : r2 <= 60 ? ' warn' : '');
      }, 500);
    }
    var boot = bridge.boot(+((bridge.skillId && bridge.skillId()) || 0));
    if (!boot) { M.dead = true; host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; return; }
    var sessionKey = boot.skillId + '|' + (boot.caseId || '') + '|' + (boot.labRef ? (boot.labRef === lastSeedRef ? 'same' : 'new') : 'x');
    if (window.__SP_SESSION && window.__SP_SESSION.key === sessionKey && window.__SP_SESSION.S && !window.__SP_SESSION.S.done) { S = window.__SP_SESSION.S; lastSeedRef = boot.labRef; }
    else { lastSeedRef = boot.labRef; S = buildState(boot); }
    window.__SP_SESSION = { key: sessionKey, S: S };
    bindEvents();
    resizeCanvas();
    M.P = initPixi();
    if (!M.P) M.fb = initFallback();
    lastSceneSig = '';
    refreshAll(true);
    if (M.P) resizeCanvas();
    M.last = performance.now();
    M.raf = requestAnimationFrame(loop);
    window.NS_SIM2D._mode = M.P ? 'pixi' : 'canvas2d';
    window.__spDebug = M;
  }
  function unmount() {
    if (!M) return;
    M.dead = true;
    if (M.raf) cancelAnimationFrame(M.raf);
    if (M._clockT) { clearInterval(M._clockT); M._clockT = null; }
    if (S) { if (S._autoPrepT) clearTimeout(S._autoPrepT); if (S._dlgCloseT) clearTimeout(S._dlgCloseT); if (S._toastT) clearTimeout(S._toastT); if (S.deltaT) clearTimeout(S.deltaT); if (S._advT) clearTimeout(S._advT); }
    HL.active = false; DR = null; DOMD = null;
    unbindEvents();
    M._destroying = true;
    try { if (M.refs && M.refs.canvas && M._glLost) M.refs.canvas.removeEventListener('webglcontextlost', M._glLost); } catch (e) {}
    if (M.P) { try { M.P.app.destroy(false, { children: true, texture: false, baseTexture: false }); } catch (e) {} M.P = null; }
    if (M.host) M.host.innerHTML = '';
    document.documentElement.removeAttribute('data-sim2d');
    M = null;
  }

  /* ── 애니메이션 루프 ── */
  var lastLive = 0;
  function loop(now) {
    if (!M || M.dead) return;
    M.raf = requestAnimationFrame(loop);
    var dt = Math.min(0.05, Math.max(0.001, (now - (M.last || now)) / 1000)); M.last = now; M.t = (M.t || 0) + dt;
    try {
      if (S) {
        // 손위생 헹굼/문지름 유지
        if (S.hyg.open && S.hyg.phase === 'rinse' && S.hyg._holding) hygRinseHold(dt * 1000);
        if (S.hyg.open && S.hyg._rubDown && S.hyg._rubHold && S.hyg.phase === 'rub') hygTouchRegion(S.hyg.step || 0, dt * 0.72);
        // 누르고 있기
        if (HL.active && S.phase === 'run' && !S.graded) {
          var st = curStep();
          if (HL.kind === 'thermo' && st && st.type === 'vitals_thermo') {
            S.gfx.val = Math.min(1, (S.gfx.val || 0) + dt / 1.3); paintOverlayLive();
            if (S.gfx.val >= 1) { HL.active = false; completeStep(true); }
          } else if (HL.kind === 'gauge' && st && st.type === 'hold') {
            S.gfx.val = Math.min(st.scaleMax, (S.gfx.val || 0) + st.rate * dt); liveHold(st);
            if (S.gfx.val >= st.scaleMax) { endHold(true); }
          }
        }
        if (S.phase === 'run' && !S.graded) {
          var st2 = curStep();
          (function () {
            if (st2 && st2.type === 'hold' && st2.variant === 'cpr' && S.gfx.touching) {
              if (S.gfx.cprPhase === 'breath') { S.gfx.breathP = Math.min(1, (performance.now() - S.gfx.holdStart) / 1300); liveBreath(); }
              else { S.gfx.holdVal = Math.min(150, (S.gfx.holdVal || 0) + 55 * dt); if (performance.now() - S.gfx.holdStart > 160) { S.gfx.val = S.gfx.holdVal; } }
            }
          })();
          if (isDripRateStep(st2) && gstepInRange(st2)) { S.gfx._inRangeT = (S.gfx._inRangeT || 0) + dt; if (S.gfx._inRangeT >= 1.6) sliderSubmit(); }
          else if (S.gfx) S.gfx._inRangeT = 0;
          if (st2 && st2.type === 'gauge_bp' && S.gfx.phase === 'measuring') tickBp();
          if (st2 && st2.type === 'disinfect' && S.gfx.phase === 'dry') tickDisinfect();
        }
        if (now - lastLive > 90) { lastLive = now; if (M.P) { /* live DOM only for step readouts */ } if (S.phase === 'run' && !S.graded) { var stL = curStep(); if (stL && stL.type === 'vitals_thermo') paintOverlayLive(); } }
      }
      if (M.P) renderPixi(now, dt); else if (M.fb) renderFallback(now, dt);
    } catch (e) { if (!window.__spLoopErr) { window.__spLoopErr = String(e && e.stack || e); if (window.console) console.error('[NS_SIM2D loop]', e); } }
  }

  /* ── 디버그/테스트 API ── */
  function stepInfo(st) {
    return { type: st.type || 'choice', tag: st.tag || '', q: st.q || '', answer: st.answer, emergency: !!st.emergency, scenarioKind: st.scenarioKind || '', scenarioBanner: st.scenarioBanner || st.emergency || '',
      opts: (st.opts || []).map(function (o) { return { t: o.t, ok: !!o.ok }; }), zones: (st.zones || []).map(function (z) { return !!z.ok; }), stages: (st.stages || []).map(function (x) { return { kind: x.kind || 'zones', cmMin: (x.cmMin != null ? x.cmMin : null), cmMax: (x.cmMax != null ? x.cmMax : null), zones: (x.zones || []).map(function (z) { return !!z.ok; }) }; }),
      v120: !!st.v120, variant: st.variant || '', target: st.target || null, scaleMax: st.scaleMax || null, rate: st.rate || null, min: (st.min != null ? st.min : null), max: (st.max != null ? st.max : null), step: (st.step != null ? st.step : null), unit: st.unit || '', dose: (st.dose != null ? st.dose : null), stepV: (st.stepV != null ? st.stepV : null), value: (st.value != null ? st.value : null), sys: (st.sys != null ? st.sys : null), dia: (st.dia != null ? st.dia : null), angMin: (st.angMin != null ? st.angMin : null), angMax: (st.angMax != null ? st.angMax : null), depMin: (st.depMin != null ? st.depMin : null), depMax: (st.depMax != null ? st.depMax : null), stagesN: (st.stages ? st.stages.length : 0), mode: st.mode || '', wasteItems: (st.items || []).map(function (x) { return x && x.kind ? { id: x.id, label: x.label, kind: x.kind } : null; }).filter(Boolean), orderItems: (st.items || []).filter(function (x) { return typeof x === 'string'; }) };
  }
  function debugInfo() {
    if (!S) return null; var g = S.gfx || {};
    return {
      id: S.id, phase: S.phase, stepIdx: S.stepIdx, total: S.total, score: S.score, graded: S.graded, done: S.done, osce: !!S.isOsce, rxText: S.rxText || '', patient: S.patient || null,
      tray: Object.keys(S.tray).filter(function (k) { return S.tray[k]; }).map(Number), wrong: Object.keys(S.wrong).map(Number), errors: S.errors.slice(), result: S.result,
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok }; }),
      hygiene: S.hygiene, hygCount: S.hygCount, hygOpen: S.hyg.open ? S.hyg.method : null, hygPhase: S.hyg.open ? S.hyg.phase : null, hygProg: S.hyg.prog || 0, hygStep: S.hyg.step || 0, hygDoneSteps: [],
      hygOrder: [], orderErrors: (S.orderErrors || []).slice(), hygOrderErrors: (S.orderErrors || []).length, hygWrongN: S.hygWrongN || 0,
      rxChecked: S.rxChecked, rxOpen: S.rxOpen, fluidOpen: S.fluidOpen, emrOpen: !!S.emrOpen, drawer: null,
      checklist: S.checklist.map(function (c) { return { k: c.k, t: c.t, s: c.state }; }), log: S.log.slice(),
      steps: S.steps.map(function (st) { return stepInfo(st); }), cur: curStep() ? stepInfo(curStep()) : null, picks: Object.assign({}, S.picks || {}),
      scenario: (S.isOsce && M && M.bridge && M.bridge.osceCase) ? M.bridge.osceCase().scenario : null,
      gfx: { stage: g.stage || 0, note: g.note || '', ok: g.ok, val: g.val || 0, phase: g.phase || '', angle: g.angle, depth: g.depth, sliderVal: g.sliderVal, opened: (g.opened || []).slice(), sel: g.sel || null, sorted: Object.assign({}, g.sorted || {}), cov: g.cov || 0, maxR: g.maxR || 0, points: (g.points || []).length, dropCount: g.dropCount || 0, measuredGtt: Math.round(g.measuredGtt || 0), cprCount: g.cprCount || 0, cprBpm: g.cprBpm || 0, cprDepth: g.cprDepth || 0, cprWarned: !!g.cprWarned, cprPhase: g.cprPhase || 'comp', cprBreath: g.cprBreath || 0, breathP: g.breathP || 0, drawVal: g.drawVal || 0, pistonVal: g.pistonVal || 0, meterPhase: g.meterPhase || 'idle', meterVal: g.meterVal || 0, meterPos: g.meterPos || null },
      simDlg: S.simDlg ? { uid: S.simDlg.uid, who: S.simDlg.who, say: S.simDlg.say, answered: !!S.simDlg.answered, ok: S.simDlg.ok, pick: S.simDlg.pick, opts: S.simDlg.opts.map(function (o) { return { t: o.t, ok: !!o.ok }; }), fb: S.simDlg.fb || '', react: S.simDlg.react || '' } : null,
      simTrayUsed: Object.keys(S.simTrayUsed || {}), simIdDone: Object.assign({}, S.simIdDone || {}), hygAfter: !!S.hygAfter,
      mode: M ? (M.P ? 'pixi' : 'canvas2d') : 'none', phase24: S.hyg.open ? 'hygiene' : S.phase, toast: S.msg ? { text: S.msg.text, detail: S.msg.detail, kind: S.msg.kind } : null, delta: S.delta || 0, recordOpen: !!S.recordOpen
    };
  }
  function jump(i) {
    if (!S) return; if (S._advT) { clearTimeout(S._advT); S._advT = null; } S.phase = 'run'; S.stepIdx = clamp(+i || 0, 0, S.total - 1); stepEnter(S.stepIdx); S.msg = null; refreshAll(true);
  }
  function point(name, extra) {
    if (!M) return null;
    var r = M.refs.stage.getBoundingClientRect(); var sz = stageSize();
    function P(x, y) { return { x: r.left + x, y: r.top + y, w: sz.w, h: sz.h }; }
    if (name === 'tray') { var tr = M.refs.tray.getBoundingClientRect(); return { x: tr.left + tr.width / 2, y: tr.top + tr.height / 2, left: tr.left, right: tr.right, top: tr.top, bottom: tr.bottom, w: tr.width, h: tr.height }; }
    if (name === 'item') { var L = prepLayout(); return { slots: L.slots.map(function (s) { return P(s.x, s.y); }), tray: point('tray'), icon: L.icon }; }
    if (name === 'dis') { var a = anchorPx(); var mn = Math.min(sz.w, sz.h); return { x: r.left + a.x, y: r.top + a.y, r: mn * 0.27, w: sz.w, h: sz.h }; }
    if (name === 'disp') { var dp = hygFromImgUV((HYG_CFG.dispenser || [0.885, 0.26])[0], (HYG_CFG.dispenser || [0.885, 0.26])[1]); return P(dp.x, dp.y + 30); }
    if (name === 'faucet') { var fp = hygFromImgUV((HYG_CFG.faucet || [0.49, 0.27])[0], (HYG_CFG.faucet || [0.49, 0.27])[1]); return P(fp.x + 20, fp.y + 90); }
    if (name === 'hands') { return P(sz.w * 0.5, sz.h * 0.56); }
    if (name === 'hygRegions') {
      return hygRegions().map(function (zones) { var z = zones[0]; var pp = hygFromImgUV(z[0], z[1]); var q = P(pp.x, pp.y); q.halfW = z[2] * pp.sw * sz.w; q.halfH = z[3] * pp.sh * sz.h; return q; });
    }
    if (name === 'zone') {
      var stp = curStep(); if (!stp || stp.type !== 'hotspot') return null;
      var stgs = stp.stages || [stp]; var si2 = (S.gfx.stage || 0); var st1 = stgs[si2] || stgs[stgs.length - 1];
      var zs1 = resolveZones(stp, st1); var zi = (extra == null) ? zs1.findIndex(function (z) { return z.ok; }) : extra;
      var z1 = zs1[zi]; if (!z1) return null;
      var L1 = bgLayout(curBgName()); var px1 = L1.x + (z1.x / 360) * L1.w, py1 = L1.y + (z1.y / 220) * L1.h;
      return { x: r.left + px1, y: r.top + py1, w: Math.max(40, (z1.r / 360) * L1.w * 1.6), h: Math.max(40, (z1.r / 360) * L1.w * 1.6), i: zi };
    }
    if (name === 'bin') { var be = M.refs.overlay.querySelector('.sp-binbtn[data-bin="' + (extra || 'sharp') + '"]'); if (!be) return null; var br = be.getBoundingClientRect(); return { x: br.left + br.width / 2, y: br.top + br.height / 2, w: br.width, h: br.height }; }
    if (name === 'next') { var ne = M.refs.nextwrap.querySelector('.sp-next:not(.sub)'); if (!ne) return null; var nr = ne.getBoundingClientRect(); return { x: nr.left + nr.width / 2, y: nr.top + nr.height / 2, w: nr.width, h: nr.height }; }
    if (name === 'chest') { var a2 = anchorPx(); return P(a2.x, a2.y); }
    if (name === 'tool') { var a3 = anchorPx(); return P(a3.x, a3.y); }
    var a4 = anchorPx(); return P(a4.x, a4.y);
  }
  function pixiInfo() { var P = M && M.P; if (!P) return null; return { propN: P.propC.children.length, bgN: P.bgC.children.length, fxN: P.fxC.children.length, renderer: [P.app.renderer.width, P.app.renderer.height, P.app.renderer.resolution], live: Object.keys(P.live) }; }

  window.NS_SIM2D = {
    version: VERSION, engine: 'pixi-2d', mount: mount, unmount: unmount,
    active: function () { return !!M; },
    debugInfo: debugInfo, jump: jump, point: point, pixiInfo: pixiInfo,
    setSlider: function (v) { setSliderVal(v); }, setAngle: function (a, d) { setAngle(a, d); },
    openHygiene: openHygiene, hygPump: hygPump, hygRub: hygRub, hygStepTap: hygStepTap,
    pickItem: pickPrepItem, prepDone: prepDone, dialogPick: dialogPick, selectOpt: chooseOpt,
    forceFallback: switchToFallback, hotTap: hotTap, rulerPick: rulerPick, drapeTap: drapeTap, wasteSort: wasteSort,
    bpStart: bpStart, bpConfirm: bpConfirm, sliderSubmit: sliderSubmit, angleSubmit: angleSubmit,
    emrTap: emrTap, emrConfirm: emrConfirm, rxStepDone: rxStepDone, nextStep: nextStep, startHold: startHold, endHold: endHold, cprDown: cprDown, cprUp: cprUp,
    recordToggle: recordToggle, recordResp: recordResp, recordSubmit: recordSubmit, openRecord: openRecord,
    setDraw: function (v) { setDrawVal(v); }, drawSubmit: drawSubmit, setPiston: function (v) { setPistonVal(v); }, meterStart: meterStart,
    _setHoldVal: function (v) { if (S && S.gfx) S.gfx.val = v; },
    _forceComplete: function (ok) { if (S && S.phase === 'run' && !S.graded) { if (!ok && S.gfx) S.gfx.armed = true; completeStep(ok !== false); } },
    _drag: function () { return DR ? { mode: DR.mode, sx: DR.sx, sy: DR.sy, v0: DR.v0, moved: DR.moved } : null; }
  };
  window.NS_SIM3D = window.NS_SIM2D; // 구 브리지 호환
})();
