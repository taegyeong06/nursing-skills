/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.7.0 → v2.9.0 — 03번 근육주사 「2D 벡터 황금 엔진」(NS_IMSIM)
   ─ 06번 정맥 수액 주입(v2.6.5)과 동일한 화풍·HUD·11단계 흐름·페이싱.
   ─ 상단 1줄 HUD · 11단계 진행 바 · 1줄 안내 바(우측 인라인 CTA)
   ─ 메인 피부 무대 직접 조작(소독 → 피부 고정 → 90° 천자 → 흡인 → 천천히 주입 → 발침·지혈)
   ─ 좌상단 '옆에서 본 모습' 실시간 단면 인셋(표피·진피·피하·혈관·근육층)
   ─ 모든 선택자 .im-root 하위 스코프 격리 · html[data-imsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var VERSION = '2.60.0';
  /* v2.60.0 — 전 술기 공용 효과음(NS_SFX) 래퍼: 미지원/차단 환경에서도 조용히 무시 */
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var SUB_LOCK = 0.9;
  var SKINFIX_HOLD = 0.8;
  var PRESS_HOLD = 1.2;
  var ASP_DONE = 0.40;          /* 흡인 목표: 0.40 mL 당김 */
  var KNOB_TOP_MIN = 50;        /* v2.60.0 — 피스톤 손잡이 상단 하한(990×605 단위). 2.0mL에서 손잡이 중심이 17.8단위라 무대 위로 잘렸음(데스크톱 -9px·GSA -12px). 50단위면 54px(데스크톱)·40px(GSA) 원이 프레임 안에 완전히 들어오고 끌어 흡인할 수 있음 */
  var INJ_MAX_RATE = 1.4;       /* mL/s — 이보다 빠르면 통증 경고 */
  var OUT = '#3d5666', OUT2 = '#2c4658';
  var C = {
    skin: '#f8d7c2', skinSh: '#ecb59d', skinHi: '#fdece1', nail: '#fce9dc',
    blue: '#3d8fd6', blueDk: '#22598f', blueL: '#9fd0f5', bluePale: '#dceefc', blueDeep: '#1b4c7c',
    red: '#cf3d43', redDk: '#9c252c', redL: '#f3b9b6',
    drape: '#e3f1fa', drapeSh: '#c9e1f2', white: '#ffffff', grey: '#e9f0f5', line: '#c9dbe9',
    teal: '#128f84', amber: '#e0a04a', amberDk: '#b9741f'
  };
  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'prepare', tag: '투약 준비·약물 뽑기' },
    { id: 'verify', tag: '손위생·대상자 확인' },
    { id: 'site', tag: '주사 부위 선정' },
    { id: 'dis', tag: '피부 소독·건조' },
    { id: 'skinfix', tag: '피부 고정' },
    { id: 'puncture', tag: '90° 근육 천자' },
    { id: 'aspirate', tag: '흡인 확인' },
    { id: 'inject', tag: '약물 천천히 주입' },
    { id: 'withdraw', tag: '발침·거즈 지혈' },
    { id: 'record', tag: '폐기물 정리·기록' }
  ];
  var RECORD_CHECKS = [
    '의료진·대상자 확인 후 손위생을 수행했다',
    '투약카드로 5 Rights(대상자·약물·용량·경로·시간)와 앰플 라벨을 대조했다',
    '앰플의 유효기간·혼탁 여부를 점검하고 2.0 mL를 정확히 흡입해 기포를 제거했다',
    '둔부 복면(ventrogluteal) 부위를 V자 방법(대전자·전상장골극·장골능)으로 선정했다',
    '소독솜으로 중심→바깥 원형 소독 후 자연 건조하고, 왼손으로 피부를 고정했다',
    '주사바늘을 90°(85~95°)로 유지해 근육층까지 천자하고 흡인 시 혈액 역류가 없음을 확인했다',
    '약물을 천천히 주입한 뒤 거즈로 압박하며 발침하고, 주사 부위를 문지르지 않았다',
    '바늘은 뚜껑을 씌우지 않고 손상성 폐기물함에, 소독솜·거즈는 의료폐기물함에 분리배출하고 마무리 손위생을 했다',
    '간호기록지에 5 Rights·투약 목적·대상자 반응을 기록했다'
  ];
  var RECORD_RESPS = ['이상 반응 없음', '주사 부위 경미한 통증 호소', '주사 부위 발적·부종 관찰', '어지럼·오한 호소'];
  var HYG_STEPS = [
    { n: '손바닥', d: '손바닥과 손바닥을 마주 대고 문지릅니다', s: '손바닥 → 손바닥', cx: 0.40, cy: 0.54 },
    { n: '손등', d: '손바닥으로 반대편 손등을 감싸 문지릅니다', s: '손등 → 손바닥', cx: 0.56, cy: 0.50 },
    { n: '손가락 사이', d: '손가락을 깍지 끼어 손가락 사이를 문지릅니다', s: '손가락 사이', cx: 0.44, cy: 0.42 },
    { n: '손가락 관절', d: '손가락 관절을 반대편 손바닥에 대고 문지릅니다', s: '손가락 관절', cx: 0.50, cy: 0.62 },
    { n: '엄지손가락', d: '엄지손가락을 감싸 쥐고 회전하며 문지릅니다', s: '엄지손가락', cx: 0.30, cy: 0.48 },
    { n: '손끝·손목', d: '반대편 손바닥에 손끝을 대고 회전한 뒤 손목까지 문지릅니다', s: '손끝 → 손목', cx: 0.55, cy: 0.72 }
  ];

  /* ── 무대 좌표 상수 (990×605) ── */
  var SITE = { x: 505, y: 430 };                 /* field_scene(줌 크롭) 주사 부위 */
  var PUNC = { tipX: SITE.x, tipY: SITE.y, s: 0.80 };  /* 천자·흡인·주입·발침 주사기 배율 */
  var DRAW = { tipX: 655, tipY: 568, s: 0.90 };        /* 2/11 약물 흡입 주사기 배율 */
  var SPR = { W: 78.67, H: 300, liquidBottom: 178, liqTop0: 175.7, pxPerMl: 52, maxMl: 2.5 };  /* v2.9.0: 2.0 mL=104 px 시각 스트로크(확대 눈금) — 플런저·약액 수위 이동이 분명히 보이도록 */
  var IM_AW = { cx: 620, cy: 150, len: 200, tipX: 620, tipY: 186, s: 0.62 };   /* v2.9.0: 거꾸로 든 Diclofenac 앰플 + 뒤집힌 주사기(바늘 위, 앰플 입구에 꽂힘) */
  var IM_REST = { x: 350, y: 270 };               /* 꽂기 전 주사기 대기 위치(바늘 끝) */
  var IM_DRAW_SENS = 47, IM_ASP_SENS = 60.8, IM_INJ_SENS = 60.8;   /* mL 당 드래그 stage px(시각 스케일과 분리) */
  var INSET_Y = 144;                             /* 인셋 단면: 피부 표면(4) → 근육 하단(148) */
  var LMS = [
    { k: 'trochanter', x: 452, y: 388, label: '대전자', tip: '대전자 ✓ — 손바닥을 얹는 기준점' },
    { k: 'asis', x: 573, y: 348, label: '전상장골극', tip: '전상장골극 ✓ — 집게손가락으로 짚는 돌출점', top: true },
    { k: 'crest', x: 480, y: 228, label: '장골능', tip: '장골능 ✓ — 가운데손가락이 따라가는 위쪽 능선' }
  ];
  var SAFE = { x: 505, y: 320 };
  var DANGERS = [
    { k: 'sciatic', x: 548, y: 400, r: 42, label: '좌골신경 위험!' },
    { k: 'medial', x: 420, y: 350, r: 38, label: '내측 위험!' }
  ];
  /* 4/11 부위 선정은 site_zoom.webp(창 부위 확대 크롭) 사용 — 원본 좌표 → 확대 좌표 변환 */
  var SITE_Z = { kx: 2.2089, bx: -585.2, ky: 2.2087, by: -390.7, kr: 2.2089 };
  function zx(x) { return x * SITE_Z.kx + SITE_Z.bx; }
  function zy(y) { return y * SITE_Z.ky + SITE_Z.by; }
  var PREP_SLOTS = [
    [0.286, 0.238], [0.393, 0.238], [0.500, 0.238], [0.607, 0.238], [0.714, 0.238],
    [0.286, 0.640], [0.393, 0.640], [0.500, 0.640], [0.607, 0.640], [0.714, 0.640]
  ];
  var FINGER_IMG = { w: 330, h: 270, tipX: 0.9608, tipY: 0.0297 };
  var FINGER_TARGET = [SITE.x - 40, SITE.y + 64];
  var FINGER_REST = [330, 562];

  /* ── SVG 아이콘 (48×48, 통일 외곽선) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'ampoule': return '<svg viewBox="0 0 48 48"><path d="M22 5 h4 v8 l3 5 v22 a3 3 0 0 1 -3 3 h-4 a3 3 0 0 1 -3 -3 v-22 l3 -5 z" ' + f('#eaf6fd') + o + '/><rect x="19.6" y="17" width="8.8" height="4.2" rx="1" ' + f('#3d8fd6') + o + '/><rect x="19.5" y="25" width="9" height="11" rx="1.5" ' + f('#ffffff') + ' stroke="#8fb6d6" stroke-width="1.8"/></svg>';
      case 'syringe': return '<svg viewBox="0 0 48 48"><path d="M10 38 L36 12" stroke="' + OUT + '" stroke-width="7" stroke-linecap="round"/><path d="M10 38 L36 12" stroke="#e8f4fc" stroke-width="3.6" stroke-linecap="round"/><path d="M31 8 l9 9 M35 4 l9 9" ' + o + '/><path d="M8 34 l6 6 M6 40 l2 2" ' + o + '/><path d="M15 28 l5 5 M19 24 l5 5 M23 20 l5 5" stroke="#4b93cf" stroke-width="1.8"/></svg>';
      case 'needle': return '<svg viewBox="0 0 48 48"><path d="M8 40 L38 10" stroke="' + OUT + '" stroke-width="6" stroke-linecap="round"/><path d="M8 40 L38 10" stroke="#cfdde6" stroke-width="2.6" stroke-linecap="round"/><rect x="27" y="16" width="12" height="8" rx="2" transform="rotate(-45 33 20)" ' + f('#5ea8e8') + o + '/><path d="M8 40 l4 -1 l-3 -3 z" ' + f('#ffffff') + o + '/></svg>';
      case 'swab': return '<svg viewBox="0 0 48 48"><rect x="22" y="20" width="4" height="20" rx="2" ' + f('#ffffff') + o + '/><circle cx="15" cy="16" r="5" ' + f('#ffffff') + o + '/><circle cx="24" cy="11" r="6" ' + f('#ffffff') + o + '/><circle cx="17" cy="8" r="4.6" ' + f('#f2f7fb') + o + '/><circle cx="32" cy="15" r="5.4" ' + f('#ffffff') + o + '/><circle cx="23" cy="19" r="5" ' + f('#f2f7fb') + o + '/></svg>';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="17" y="18" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="23" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 18 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/><path d="M24 34 c-1.6 -2.4 -1.6 -3.4 0 -5 c1.6 1.6 1.6 2.6 0 5 z" ' + f('#5ea8e8') + ' stroke="none"/></svg>';
      case 'card': return '<svg viewBox="0 0 48 48"><rect x="8" y="10" width="32" height="28" rx="4" ' + f('#ffffff') + o + '/><rect x="8" y="10" width="32" height="8" rx="4" ' + f('#dceefc') + o + '/><path d="M14 24 h20 M14 29 h14" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/><path d="M14 34 h9" stroke="#b7c9d6" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'model': return '<svg viewBox="0 0 48 48"><path d="M8 32 C 8 20 16 10 26 10 C 36 10 42 18 42 26 C 42 36 34 40 24 40 C 16 40 8 38 8 32 Z" ' + f('#f8d7c2') + o + '/><circle cx="19" cy="24" r="4.2" fill="none" stroke="#c98a6c" stroke-width="2.2"/><path d="M26 16 q6 6 5 16" fill="none" stroke="#c98a6c" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'sharps': return '<svg viewBox="0 0 48 48"><rect x="13" y="8" width="22" height="6" rx="2" ' + f('#ffe08a') + o + '/><path d="M11 14 h26 l-3 27 a3 3 0 0 1 -3 3 h-14 a3 3 0 0 1 -3 -3 z" ' + f('#ffd24a') + o + '/><rect x="18" y="22" width="12" height="10" rx="1.6" ' + f('#ffffff') + ' stroke="#c99a1f" stroke-width="1.8"/></svg>';
      case 'biohazard': return '<svg viewBox="0 0 48 48"><rect x="13" y="8" width="22" height="6" rx="2" ' + f('#f3a19c') + o + '/><path d="M11 14 h26 l-3 27 a3 3 0 0 1 -3 3 h-14 a3 3 0 0 1 -3 -3 z" ' + f('#e4574f') + o + '/><rect x="18" y="22" width="12" height="10" rx="1.6" ' + f('#ffffff') + ' stroke="#9c252c" stroke-width="1.8"/></svg>';
      case 'tray': return '<svg viewBox="0 0 48 48"><path d="M5 16 h38 l-4 22 a4 4 0 0 1 -4 3 h-22 a4 4 0 0 1 -4 -3 z" ' + f('#e6eef4') + o + '/><path d="M5 16 h38" ' + o + '/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'gloves': return '<svg viewBox="0 0 48 48"><path d="M17 40 v-12 l-4 -8 a2.4 2.4 0 0 1 4.4 -1.8 l3.6 6 v-14 a2.4 2.4 0 0 1 4.8 0 v11 v-13 a2.4 2.4 0 0 1 4.8 0 v13 v-9 a2.4 2.4 0 0 1 4.8 0 v11 l2 -3 a2.2 2.2 0 0 1 4 2 l-5 9 v9 z" ' + f('#e3f1fb') + o + '/></svg>';
      case 'gauze': return '<svg viewBox="0 0 48 48"><rect x="8" y="12" width="32" height="24" rx="4" ' + f('#ffffff') + o + '/><path d="M12 18 h24 M12 24 h24 M12 30 h24 M18 14 v20 M26 14 v20" stroke="#b7cfe0" stroke-width="1.4"/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    if (/앰플|Diclofenac|약물/.test(name)) return 'ampoule';
    if (/주사바늘|바늘/.test(name)) return 'needle';
    if (/주사기|2~5cc/.test(name)) return 'syringe';
    if (/투약카드|라벨/.test(name)) return 'card';
    if (/소독솜|알코올/.test(name)) return 'swab';
    if (/손소독제/.test(name)) return 'gelbottle';
    if (/손상성/.test(name)) return 'sharps';
    if (/의료폐기물|폐기물/.test(name)) return 'biohazard';
    if (/모형/.test(name)) return 'model';
    if (/쟁반|트레이/.test(name)) return 'tray';
    if (/기록지/.test(name)) return 'record';
    if (/장갑/.test(name)) return 'gloves';
    if (/거즈/.test(name)) return 'gauze';
    return 'box';
  }
  function trayList(forTool) {
    if (forTool === 'needle') return 'needle';
    if (forTool === 'gloves') return 'gloves';
    if (forTool === 'swab') return 'swab';
    if (forTool === 'gauze') return 'gauze';
    return 'box';
  }

  /* ── 유틸 ── */
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function mmss(sec) { sec = Math.max(0, Math.floor(sec)); return pad2(Math.floor(sec / 60)) + ':' + pad2(sec % 60); }
  function stampText() { var d = new Date(); return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }

  /* ═══════════════════════════════════════════════════════════════
     상태 · 세션
     ═══════════════════════════════════════════════════════════════ */
  var S = null, M = null;

  function defaultPatient(rxText) {
    var p = { name: '박OO', sex: '남', age: 34, regNo: '20241205', birth: '1991-03-17', room: '정형외과 3병동 307호', dx: '요통 · 수술 후 통증', allergy: '없음' };
    var m = /^([가-힣]{1,3})\(([남여])\/(\d+)\)\s*([^.]*)\.?/.exec(rxText || '');
    if (m) { p.name = m[1]; p.sex = m[2]; p.age = Number(m[3]); if (m[4]) p.dx = m[4].trim(); }
    return p;
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '박OO(남/34) 요통. Diclofenac 4mg/2mL 둔부 근육주사(IM) 처방.';
    var pt = defaultPatient(rxText);
    if (boot && boot.patient) {
      Object.keys(boot.patient).forEach(function (k) { if (boot.patient[k] != null && boot.patient[k] !== '') pt[k] = boot.patient[k]; });
    }
    var items = ((boot && boot.items) || []).map(function (it, i) { return { i: i, name: it.name, ok: !!it.ok, icon: kindOf(it.name) }; });
    var st = {
      id: 3, name: '03 근육주사', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 420, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }),
      tempId: 'tmp-' + Math.random().toString(36).slice(2, 8),
      patient: pt, rxText: rxText,
      vitals: (boot && boot.vitals) || { bp: '118/74', hr: '82', rr: '18', bt: '36.8', spo2: '98' },
      rx: { drug: 'Diclofenac 4mg/2mL', mg: 4, ml: 2.0, route: 'IM · 둔부 복면', time: '14:00', lo: 1.9, hi: 2.1 },
      items: items,
      prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false,
      hyg: { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] },
      hyg2: { done: false, open: false, step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, phase: 'idle' },
      verify: { matched: { name: false, reg: false, birth: false }, explained: false },
      prep2: { sub: 'check', checked: false, swabbed: false, snapped: false, filter: false, needleSwapped: false, inserted: false, tipX: IM_REST.x, tipY: IM_REST.y, ml: 0, bubbles: 0, lockT: 0, holdT: 0 },
      site: { sub: 'landmark', found: [], pick: null },
      dis: { cov: 0, phase: 'idle', cells: {}, cellT: {}, dryT: 0, done: false, cur: null },
      skf: { hold: 0 },
      punc: { angle: 45, depth: 0, sub: 'insert', fixed: false, done: false },
      asp: { pull: 0, done: false },
      inj: { ml: 2.0, injected: 0, done: false, fastAt: 0, sT: 0, sM: 2.0 },
      wd: { out: false, sub: 'pull', pull: 0, press: 0, down: false, rubWarned: false },
      waste: { sorted: { needle: false, swab: false, gloves: false }, wrong: {}, done: false },
      record: { open: false, checks: [false, false, false, false, false, false, false, false, false], resp: '', note: '', submitted: false },
      armed: null, drag: null, done: false, result: null, lastStepAt: Date.now(), stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; })
    };
    return st;
  }
  function curStepIdx() { return S.phase === 'prep' ? 0 : S.stepIdx; }
  function curStep() { return STEPS[curStepIdx()]; }
  function addErr(kind, text, onceKey, pts) {
    if (!S) return;
    if (onceKey) { if (S._once[onceKey]) return; S._once[onceKey] = true; }
    pts = pts || 2;
    S.score = Math.max(0, S.score - pts);
    S.deductions.push({ kind: kind, text: text, pts: pts, step: STEPS[curStepIdx()].tag });
    var si = curStepIdx(); S.stepPts[si] = Math.max(0, S.stepPts[si] - pts); S.stepLog[si].ok = false; S.stepLog[si].pts = S.stepPts[si];
    fx('deduct');
    toast(text, 'warn');
    paintHud(); paintCta();
  }
  function toast(text, kind) {
    if (!M || !M.refs.toasts) return;
    var __cap = 3;
    try { var __tid = STEPS[curStepIdx()].id; if ((__tid === 'verify' || __tid === 'site') && M.refs.toasts.children.length) M.refs.toasts.innerHTML = ''; if (__tid === 'prepare' && S.prep2 && (S.prep2.sub === 'draw' || S.prep2.sub === 'bubble')) __cap = 2; } catch (eT) {}
    var d = document.createElement('div'); d.className = 'im-toast ' + (kind || ''); d.textContent = text;
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > __cap) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (assets/im/*.webp + 최소 UI 오버레이)
     ═══════════════════════════════════════════════════════════════ */
  function img(href, x, y, w, h) {
    return '<image href="assets/im/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function svgDefs() {
    return '<defs>' +
      '<clipPath id="im-skinclip"><rect x="0" y="0" width="990" height="' + SITE.y + '"/></clipPath>' +
      '<clipPath id="im-barclip"><rect x="-20.6" y="16" width="41.2" height="162" rx="4"/></clipPath>' +
      '<linearGradient id="imRedG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f3b9b6"/><stop offset=".4" stop-color="#cf3d43"/><stop offset="1" stop-color="#9c252c"/></linearGradient>' +
      '</defs>';
  }
  function cartScene() {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605);
  }
  function prepBg() {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + img('prep_scene.webp', 0, 0, 990, 605);
  }
  function liqTopOf(ml) { return clamp(SPR.liqTop0 - clamp(ml, 0, SPR.maxMl) * SPR.pxPerMl, 46, 179); }
  function syringeInner(ml, o) {
    o = o || {};
    var top = liqTopOf(ml);
    var h = '';
    /* 플런저(피스톤) — 액체 높이에 맞춰 이동 */
    h += '<image href="assets/im/plunger_im.webp" x="-33.5" y="' + (top - 299).toFixed(1) + '" width="67" height="300"/>';
    /* 액체 — 배럴 안쪽 */
    h += '<rect x="-20.4" y="' + top.toFixed(1) + '" width="40.8" height="' + Math.max(0, SPR.liquidBottom - top).toFixed(1) + '" fill="rgba(104,176,234,.58)" clip-path="url(#im-barclip)"/>';
    h += '<line x1="-19.5" y1="' + (top + 1.2).toFixed(1) + '" x2="17.5" y2="' + (top + 1.2).toFixed(1) + '" stroke="#4f97d2" stroke-width="1.5" opacity="' + (ml > 0.05 ? 0.85 : 0) + '" clip-path="url(#im-barclip)"/>';
    if (o.bubbles) {
      var bs = [[-8, 12, 2.6], [-2, 24, 2.1], [-6, 38, 1.8], [-3, 8, 1.4]];
      for (var k = 0; k < Math.min(o.bubbles, bs.length); k++) {
        var b = bs[k];
        h += '<circle cx="' + b[0] + '" cy="' + (top + b[1]).toFixed(1) + '" r="' + b[2] + '" fill="rgba(255,255,255,.9)" stroke="#4b93cf" stroke-width=".9"/>';
      }
    }
    /* 배럴 + 바늘 (내부 반투명) */
    h += '<image href="assets/im/syringe_im.webp" x="-39.3" y="0" width="78.7" height="300"/>';
    if (o.mlLabel) h += '<text x="0" y="150" text-anchor="middle" font-size="15" font-weight="900" fill="#1f5f9e" paint-order="stroke" stroke="#ffffff" stroke-width="3">' + o.mlLabel + '</text>';
    return h;
  }
  function drawScene() {
    var p2 = S.prep2;
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>';
    /* 은은한 처치대 배경 */
    h += '<rect x="40" y="60" width="910" height="505" rx="26" fill="#ffffff" opacity=".55"/>';
    h += '<rect x="40" y="60" width="910" height="505" rx="26" fill="none" stroke="#c9dbe9" stroke-width="2"/>';
    /* 앰플 (왼쪽) */
    h += img('ampoule_im.webp', 205, 150, 102, 431);
    h += '<text x="256" y="104" text-anchor="middle" font-size="15" font-weight="800" fill="#1f5f9e">Diclofenac 4mg/2mL</text>';
    /* 앰플 → 주사기 방향 표시 */
    h += '<path d="M 330 360 C 390 360 420 380 470 400" fill="none" stroke="#4b93cf" stroke-width="3" stroke-dasharray="9 8" stroke-linecap="round" opacity=".6"/>';
    h += '<path d="M 470 400 l -16 -3 l 7 -12" fill="none" stroke="#4b93cf" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/>';
    /* 주사기 복합 (피스톤·액체·배럴) */
    h += '<g id="im-syrg" transform="translate(' + DRAW.tipX + ' ' + DRAW.tipY + ') scale(' + DRAW.s + ') translate(0 -300)">' + syringeInner(p2.ml, { bubbles: p2.bubbles }) + '</g>';
    return h;
  }
  /* v2.9.0 — 앰플(세로 이미지)을 각도·상태로 배치. mode: whole | open(목 분리) | top(분리된 목) */
  function imAmpSVG(cx, cy, len, degree, mode) {
    var w = len * 213 / 900;
    var cutY = -len / 2 + (270 / 900) * len;
    var h = '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + degree + ')">';
    var im = '<image href="assets/im/ampoule_im.webp" x="' + (-w / 2).toFixed(1) + '" y="' + (-len / 2).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + len.toFixed(1) + '"/>';
    if (mode === 'whole') { h += im; }
    else if (mode === 'open') {
      var cid = 'im-ampclip-o' + Math.round(cx);
      h += '<clipPath id="' + cid + '"><rect x="' + (-w).toFixed(1) + '" y="' + cutY.toFixed(1) + '" width="' + (w * 2).toFixed(1) + '" height="' + (len - cutY + 8).toFixed(1) + '"/></clipPath>';
      h += im.replace('/>', ' clip-path="url(#' + cid + ')"/>');
      h += '<path d="M ' + (-w / 2 + 3).toFixed(1) + ' ' + cutY.toFixed(1) + ' l 5 5 l 4 -6 l 5 5 l 4 -5" fill="none" stroke="#5b7fa6" stroke-width="2.4" stroke-linejoin="round"/>';
    } else if (mode === 'top') {
      var cid2 = 'im-ampclip-t' + Math.round(cx);
      h += '<clipPath id="' + cid2 + '"><rect x="' + (-w).toFixed(1) + '" y="' + (-len / 2 - 4).toFixed(1) + '" width="' + (w * 2).toFixed(1) + '" height="' + (cutY + len / 2 + 8).toFixed(1) + '"/></clipPath>';
      h += im.replace('/>', ' clip-path="url(#' + cid2 + ')"/>');
    }
    return h + '</g>';
  }
  function imWorkScene() {
    var p2 = S.prep2;
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>';
    h += '<rect x="40" y="56" width="910" height="512" rx="26" fill="#ffffff" opacity=".62"/>';
    h += '<rect x="40" y="56" width="910" height="512" rx="26" fill="none" stroke="#c9dbe9" stroke-width="2"/>';
    h += imAmpSVG(IM_AW.cx, IM_AW.cy, IM_AW.len, 180, 'open');
    h += imAmpSVG(838, 128, 130, 64, 'top');
    var tx = p2.inserted ? IM_AW.tipX : p2.tipX, ty = p2.inserted ? IM_AW.tipY : p2.tipY;
    var hy = ty + IM_AW.s * (300 - 225);
    if (p2.filter && !p2.needleSwapped) {
      h += '<g class="im-filtervis">' +
        '<circle cx="' + (tx - 16) + '" cy="' + (hy - 8) + '" r="4.6" fill="#9aa7b5"/><circle cx="' + (tx + 15) + '" cy="' + (hy - 2) + '" r="3.8" fill="#9aa7b5"/><circle cx="' + (tx - 6) + '" cy="' + (hy + 10) + '" r="3.4" fill="#9aa7b5"/>' +
        '<path d="M ' + (tx - 30) + ' ' + (hy + 12) + ' l 60 0" stroke="#e07a2b" stroke-width="2.6" stroke-dasharray="6 4" stroke-linecap="round"/>' +
        '<text x="' + (tx + 38) + '" y="' + (hy + 2) + '" font-size="15" font-weight="900" fill="#c65a12" paint-order="stroke" stroke="#ffffff" stroke-width="4">필터 니들 · 유리 파편 차단</text>' +
        '</g>';
    }
    h += '<g id="im-syrg" transform="translate(' + tx.toFixed(1) + ' ' + ty.toFixed(1) + ') rotate(180) scale(' + IM_AW.s + ') translate(0 -300)">' + syringeInner(p2.ml, { bubbles: p2.bubbles }) + '</g>';
    return h;
  }
  function imWorkKnobPoint(ml) { return { x: IM_AW.tipX, y: IM_AW.tipY + IM_AW.s * (300 - (liqTopOf(ml) - 287)) }; }
  function siteScene(o) {
    o = o || {};
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + img('site_scene.webp', 0, 0, 990, 605);
    if (o.guide) {
      var by = {};
      LMS.forEach(function (l) { by[l.k] = l; });
      var t = by.trochanter, a = by.asis, c = by.crest;
      h += '<g class="im-vguide">' +
        '<polygon points="' + t.x + ',' + t.y + ' ' + a.x + ',' + a.y + ' ' + c.x + ',' + c.y + '" fill="rgba(18,144,108,.20)" stroke="none"/>' +
        '<path d="M ' + t.x + ' ' + t.y + ' L ' + a.x + ' ' + a.y + ' M ' + t.x + ' ' + t.y + ' L ' + c.x + ' ' + c.y + '" fill="none" stroke="#0e7a5c" stroke-width="4" stroke-dasharray="10 8" stroke-linecap="round" opacity=".85"/>' +
        '<path d="M ' + c.x + ' ' + c.y + ' L ' + a.x + ' ' + a.y + '" fill="none" stroke="#0e7a5c" stroke-width="2.4" stroke-dasharray="4 8" stroke-linecap="round" opacity=".55"/>' +
        '</g>';
    }
    return h;
  }
  function siteZoomScene(o) {
    o = o || {};
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + img('site_zoom.webp', 0, 0, 990, 605);
    if (o.guide) {
      var by = {};
      LMS.forEach(function (l) { by[l.k] = l; });
      var t = by.trochanter, a = by.asis, c = by.crest;
      var tx = zx(t.x), ty = zy(t.y), ax = zx(a.x), ay = zy(a.y), cx = zx(c.x), cy = zy(c.y);
      h += '<g class="im-vguide">' +
        '<polygon points="' + tx.toFixed(1) + ',' + ty.toFixed(1) + ' ' + ax.toFixed(1) + ',' + ay.toFixed(1) + ' ' + cx.toFixed(1) + ',' + cy.toFixed(1) + '" fill="rgba(18,144,108,.20)" stroke="none"/>' +
        '<path d="M ' + tx.toFixed(1) + ' ' + ty.toFixed(1) + ' L ' + ax.toFixed(1) + ' ' + ay.toFixed(1) + ' M ' + tx.toFixed(1) + ' ' + ty.toFixed(1) + ' L ' + cx.toFixed(1) + ' ' + cy.toFixed(1) + '" fill="none" stroke="#0e7a5c" stroke-width="5" stroke-dasharray="12 9" stroke-linecap="round" opacity=".85"/>' +
        '<path d="M ' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' L ' + ax.toFixed(1) + ' ' + ay.toFixed(1) + '" fill="none" stroke="#0e7a5c" stroke-width="2.6" stroke-dasharray="5 9" stroke-linecap="round" opacity=".55"/>' +
        '</g>';
    }
    return h;
  }
  function fieldScene(focus) {
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + img('field_scene.webp', 0, 0, 990, 605);
    if (focus) h += '<g id="im-focusg">' + focus + '</g>';
    h += '<g id="im-fingerg"></g>';
    h += '<g clip-path="url(#im-skinclip)"><g id="im-syrg"></g></g>';
    return h;
  }
  function wasteScene() {
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('waste_scene.webp', 0, 0, 990, 605);
    h += '<text x="237" y="330" text-anchor="middle" font-size="16" font-weight="800" fill="#7a4a05">손상성</text>' +
         '<text x="237" y="352" text-anchor="middle" font-size="16" font-weight="800" fill="#7a4a05">폐기물함</text>';
    h += '<text x="768" y="330" text-anchor="middle" font-size="17" font-weight="800" fill="#8c2a2a">의료폐기물</text>' +
         '<text x="768" y="352" text-anchor="middle" font-size="14" font-weight="800" fill="#8c2a2a">전용 용기</text>';
    return h;
  }
  function disinfectFocusSVG() {
    var h = '<circle cx="' + SITE.x + '" cy="' + SITE.y + '" r="74" fill="rgba(47,121,191,.10)" stroke="#2f79bf" stroke-width="2.6" stroke-dasharray="9 7"/>';
    for (var k = 0; k < 32; k++) {
      var ang = (k % 16) / 16 * Math.PI * 2, ring = k < 16 ? 27 : 55;
      var x = SITE.x + Math.cos(ang) * ring, y = SITE.y + Math.sin(ang) * ring;
      h += '<circle class="im-dcell" data-k="' + k + '" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="6.4" fill="rgba(255,255,255,.78)" stroke="#7fb4e8" stroke-width="2.2"/>';
    }
    h += '<path d="M ' + (SITE.x - 8) + ' ' + SITE.y + ' h 16 M ' + SITE.x + ' ' + (SITE.y - 8) + ' v 16" stroke="#2f79bf" stroke-width="2.4" stroke-linecap="round"/>';
    return h;
  }
  function gauzeSVG() {
    return '<svg viewBox="0 0 84 84"><rect x="6" y="10" width="72" height="64" rx="10" fill="#ffffff" stroke="' + OUT + '" stroke-width="3"/><rect x="14" y="18" width="56" height="48" rx="6" fill="#f6fbfe" stroke="#b7cfe0" stroke-width="1.6"/><path d="M20 26 h44 M20 34 h44 M20 42 h44 M20 50 h44 M20 58 h44 M30 20 v44 M42 20 v44 M54 20 v44" stroke="#cfe0ec" stroke-width="1.2"/></svg>';
  }

  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    return '<div class="im-root" id="im-root">' +
      '<header class="im-top">' +
        '<button type="button" class="im-home" data-act="im-home" aria-label="술기 목록으로"><svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg></button>' +
        '<div class="im-ttl"><small>핵심기본간호술 4.1판 · 평가항목 3</small><b>근육주사</b></div>' +
        '<div class="im-hudsp"></div>' +
        '<div class="im-hudright">' +
          '<button type="button" class="im-pill" id="im-hyg-soap" data-act="im-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="im-pill" id="im-hyg-gel" data-act="im-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="im-clock">⏱ <span id="im-elapsed">00:00</span><em>/ 07:00</em></div>' +
          '<div class="im-score" id="im-score">100<small>점</small><em id="im-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="im-chartbtn" data-act="im-emr" aria-label="EMR 전자 의무기록 열기"><svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg></button>' +
        '</div>' +
      '</header>' +
      '<div class="im-stepbar"><b id="im-steplabel">1/11 물품 준비</b><div class="im-prog" id="im-prog"></div></div>' +
      '<div class="im-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="im-inst-tx"></p><div class="im-ctawrap" id="im-cta"></div></div>' +
      '<div class="im-body">' +
        '<main class="im-stage" id="im-stage">' +
          '<div class="im-frame" id="im-frame">' +
            '<svg class="im-svg" id="im-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="im-ov" id="im-ov"></div>' +
          '</div>' +
          '<div class="im-toasts" id="im-toasts"></div>' +
        '</main>' +
        '<aside class="im-tray" id="im-tray">' +
          '<div class="im-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="im-traytitle">필요한 물품</span></b><small id="im-traysub">눌러서 선택하거나 무대로 끌어다 놓으세요</small></div>' +
          '<div class="im-tray-list" id="im-tray-list"></div>' +
          '<div class="im-tray-ind" id="im-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="im-fx"></div>' +
    '</div>';
  }

  function isFloatingBarEnv() {
    try { return /GSA\//i.test(navigator.userAgent || ''); } catch (e) { return false; }
  }
  function syncViewport() {
    if (!M || !M.root) return;
    try {
      var vv = window.visualViewport;
      var h = vv && vv.height ? Math.round(vv.height) : window.innerHeight;
      var t = vv && vv.offsetTop ? Math.round(vv.offsetTop) : 0;
      if (h > 0) M.root.style.setProperty('--im-vh', h + 'px');
      M.root.style.setProperty('--im-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, lastSyrKey: '', resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#im-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#im-elapsed'), score: host.querySelector('#im-score'), delta: host.querySelector('#im-delta'),
      hygSoap: host.querySelector('#im-hyg-soap'), hygGel: host.querySelector('#im-hyg-gel'),
      steplabel: host.querySelector('#im-steplabel'), prog: host.querySelector('#im-prog'), instTx: host.querySelector('#im-inst-tx'),
      stage: host.querySelector('#im-stage'), frame: host.querySelector('#im-frame'), svg: host.querySelector('#im-svg'), ov: host.querySelector('#im-ov'),
      cta: host.querySelector('#im-cta'), toasts: host.querySelector('#im-toasts'), tray: host.querySelector('#im-tray'), trayList: host.querySelector('#im-tray-list'),
      trayInd: host.querySelector('#im-tray-ind'), trayTitle: host.querySelector('#im-traytitle'), traySub: host.querySelector('#im-traysub'), fx: host.querySelector('#im-fx')
    };
    if (isFloatingBarEnv()) M.root.classList.add('im-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '3im|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__IM2_SESSION && window.__IM2_SESSION.key === sessionKey && window.__IM2_SESSION.S && !window.__IM2_SESSION.S.done) {
      S = window.__IM2_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(3);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__IM2_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-imsim', '1');
    syncViewport();
    bindEvents();
    layoutFrame();
    paintAll();
    M.simHash = location.hash || '#/';
    if (!M.resumed) {
      M.guardArmed = true; S._guardArmed = true;
      pushHistoryGuard();
    } else {
      M.guardArmed = !!S._guardArmed;
    }
    if (M.refs.elapsed) M.refs.elapsed.textContent = '00:00';
    M.last = performance.now();
    M.raf = requestAnimationFrame(loop);
  }
  function unmount(keepSession) {
    if (!M) return;
    M.dead = true;
    if (M.raf) cancelAnimationFrame(M.raf);
    unbindEvents();
    if (M.ghost && M.ghost.parentNode) M.ghost.parentNode.removeChild(M.ghost);
    if (M.host) M.host.innerHTML = '';
    document.documentElement.removeAttribute('data-sim2d');
    document.documentElement.removeAttribute('data-imsim');
    M = null;
    if (!keepSession) { window.__IM2_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ imsimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
  }
  function onPopStateWin() {
    if (!M || M.dead || !S || M.leaving || M._exiting) return;
    var onSim = ((location.hash || '#/') === M.simHash);
    if (!onSim) return;
    if (S.done && S.result) { exitToHome(); return; }
    if (!M.exitAsk) { M.exitAsk = true; syncModals(); }
  }
  function onBeforeUnloadWin(e) {
    if (!M || M.dead || !S || M.leaving || M._exiting) return;
    if (S.done && S.result) return;
    e.preventDefault(); e.returnValue = ''; return '';
  }
  function askExitConfirm() {
    if (!M || !S) return;
    if (S.done && S.result) { exitToHome(); return; }
    M.exitAsk = true; syncModals();
  }
  function stayInSim() {
    if (!M) return;
    M.exitAsk = false;
    if (M.guardArmed) pushHistoryGuard();
    syncModals();
  }
  function exitToHome() {
    if (!M) return;
    var br = M.bridge; var isO = !!(br && br.isOsce && br.isOsce());
    M._exiting = true; M.leaving = true; M.exitAsk = false;
    try { window.removeEventListener('popstate', M._onPop); } catch (eP) {}
    try { window.removeEventListener('beforeunload', M._onBeforeUnload); } catch (eB) {}
    try { unmount(false); } catch (e) {}
    try { window.__IM2_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-imsim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
    if (isO) {
      if (br && br.exit) { try { br.exit(true); } catch (eO) {} return; }
      if (br && br.exitOsce) { try { br.exitOsce('#/osce'); } catch (eO2) {} return; }
    }
    try { location.replace('#/'); } catch (e2) { try { location.hash = '#/'; } catch (e2b) {} }
    var forceHome = function () {
      try {
        if ((location.hash || '#/') !== '#/') { try { location.replace('#/'); } catch (e4) { try { location.hash = '#/'; } catch (e4b) {} } }
      } catch (e5) {}
      try {
        if (!document.getElementById('im-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
      } catch (e6) {}
    };
    setTimeout(forceHome, 60);
    setTimeout(forceHome, 300);
  }
  function layoutFrame() {
    if (!M) return;
    var st = M.refs.stage.getBoundingClientRect();
    var aw = Math.max(10, st.width), ah = Math.max(10, st.height);
    var ar = FW / FH, w, h;
    if (aw / ah > ar) { h = ah; w = h * ar; } else { w = aw; h = w / ar; }
    w = Math.floor(w); h = Math.floor(h);
    var fr = M.refs.frame;
    fr.style.width = w + 'px'; fr.style.height = h + 'px';
    fr.style.left = Math.floor((aw - w) / 2) + 'px';
    fr.style.top = Math.floor((ah - h) / 2) + 'px';
    M.root.style.setProperty('--im-fw', w + 'px');
    updateTrayInd();
  }
  function updateTrayInd() {
    if (!M) return;
    var list = M.refs.trayList, ind = M.refs.trayInd;
    if (!list || !ind) return;
    var lr = list.getBoundingClientRect();
    if (list.scrollHeight <= list.clientHeight + 2) { ind.style.display = 'none'; return; }
    var tr = M.refs.tray.getBoundingClientRect();
    var trackTop = lr.top + 6, trackH = lr.height - 12;
    var th = Math.max(22, trackH * list.clientHeight / list.scrollHeight);
    var maxScroll = list.scrollHeight - list.clientHeight;
    var ty = trackTop + (trackH - th) * (list.scrollTop / (maxScroll || 1));
    ind.style.display = 'block';
    ind.style.right = (tr.right - lr.right + 3) + 'px';
    ind.style.top = (ty - tr.top) + 'px';
    ind.style.height = th + 'px';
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
  function inFrame(uv, pad) { pad = pad == null ? 0.03 : pad; return !!uv && uv.u >= -pad && uv.u <= 1 + pad && uv.v >= -pad && uv.v <= 1 + pad; }

  /* ═══════════════════════════════════════════════════════════════
     페인트 (HUD · 단계바 · 안내 · 무대 · 오버레이 · 트레이 · CTA)
     ═══════════════════════════════════════════════════════════════ */
  function paintAll() {
    paintHud(); paintStepbar(); paintInst(); paintTray(); layoutFrame(); paintScene(); paintOverlay(); paintCta(); updateLive(); syncModals();
  }
  function paintHud() {
    if (!M) return;
    var sc = M.refs.score;
    sc.className = 'im-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="im-delta"></em>';
    var hs = M.refs.hygSoap, hg = M.refs.hygGel;
    var hygNeed = (curStepIdx() === 2 && S.hyg.count < 1) || (curStepIdx() === 10 && S.waste.done && !S.hyg2.done);
    var hygDone = (curStepIdx() > 2 && curStepIdx() < 10) || (curStepIdx() === 10 && S.hyg2.done);
    [hs, hg].forEach(function (el) {
      if (!el) return;
      el.classList.toggle('done', hygDone);
      el.classList.toggle('need', hygNeed);
    });
    var hsS = hs && hs.querySelector('small'); if (hsS) hsS.textContent = hygDone ? '완료 ✓' : '손위생';
    var hgS = hg && hg.querySelector('small'); if (hgS) hgS.textContent = hygDone ? '완료 ✓' : '펌프';
  }
  function paintStepbar() {
    if (!M) return;
    var i = curStepIdx();
    try { M.root.setAttribute('data-step', STEPS[i].id); } catch (eSt) {}
    M.refs.steplabel.textContent = (i + 1) + '/11 ' + STEPS[i].tag;
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') return '물품 보관함에서 근육주사에 필요한 물품을 눌러 카트에 담으세요. 불필요한 물품은 −2점';
    if (step === 'prepare') {
      var p2 = S.prep2;
      if (p2.sub === 'check') return '앰플을 육안으로 점검하세요 — 유통기한과 혼탁·이물 여부를 확인하고 탭하세요.';
      if (p2.sub === 'swab') return S.armed === 'swab' ? '앰플 목의 점선 원을 눌러 알코올 솜으로 소독하세요.' : '오른쪽에서 알코올 솜을 먼저 선택한 뒤 앰플 목을 소독하세요.';
      if (p2.sub === 'snap') return S.armed === 'gauze' ? '앰플 목을 눌러 거즈로 감싼 채 꺾어(스냅) 개봉하세요.' : '오른쪽에서 거즈를 선택한 뒤 앰플 목을 꺾어(스냅) 개봉하세요 — 유리 파편이 생길 수 있어요.';
      if (p2.sub === 'filter') return '필터 니들(5μm)을 장착하세요 — 앰플의 유리 미세 파편을 걸러 주사기로 들어가지 않게 합니다.';
      if (p2.sub === 'insert') return '주사기를 끌어 앰플 입구(점선 원)에 꽂으세요 — 꽂힌 상태에서만 약물을 흡입할 수 있어요.';
      if (p2.sub === 'draw') return '주사기가 앰플 입구에 꽂힌 상태입니다 — 피스톤 손잡이를 아래로 천천히 당겨 2.0 mL를 정확히 흡입하세요.';
      if (p2.sub === 'replace') return '2.0 mL 흡입 완료 — 필터 니들을 떼고 일반 주사바늘(IM)로 교체하세요.';
      if (p2.sub === 'bubble') return '주사기 벽을 톡톡 두드려 기포를 제거하세요. (남은 기포 ' + p2.bubbles + '개)';
      return '약물 준비 완료 — 다음 단계로.';
    }
    if (step === 'verify') return '손위생 후 입원팔찌의 성명·등록번호·생년월일을 EMR과 대조하고 환자에게 목적을 설명하세요.';
    if (step === 'site') {
      if (S.site.sub === 'landmark') return 'V자 방법 — 대전자·전상장골극·장골능 세 기준점을 하나씩 눌러 짚으세요. (' + S.site.found.length + '/3)';
      return 'V 삼각형 안쪽 초록 원(안전 주사 부위)을 누르세요. 아래·안쪽 좌골신경 부위는 위험!';
    }
    if (step === 'dis') {
      if (S.dis.phase === 'dry' || S.dis.phase === 'done') return '자연 건조 중… 문지르거나 불지 마세요.';
      if (S.armed !== 'swab') return '먼저 오른쪽에서 알코올 솜(소독솜)을 선택한 뒤 피부를 원형으로 소독하세요.';
      return '소독솜을 누른 채 중심에서 바깥으로 원을 그려 소독하세요. (32칸 · 2회씩)';
    }
    if (step === 'skinfix') return S.punc.fixed ? '피부 고정 완료 — 다음 단계로.' : '왼손(비우세손) 검지를 끌어 주사 부위 피부를 옆으로/아래로 당겨 0.8초 유지하세요.';
    if (step === 'puncture') {
      if (S.punc.sub === 'done') return '근육층 천자 완료 — 다음 단계로.';
      return '오른손 패드를 위로 끌어 각도를 90°(85~95°)로 맞추고, 오른쪽으로 밀어 근육층까지 찌르세요.';
    }
    if (step === 'aspirate') return S.asp.done ? '흡인 확인 완료 — 다음 단계로.' : '피스톤 손잡이를 위로(뒤로) 끌어 흡인하세요 — 혈액 역류가 없어야 합니다.';
    if (step === 'inject') return S.inj.done ? '약물 주입 완료 — 다음 단계로.' : '피스톤 손잡이를 아래로 천천히 끌어 2.0 mL를 주입하세요. (너무 빨리 밀면 통증 경고)';
    if (step === 'withdraw') {
      if (!S.wd.out) return (S.armed === 'gauze' || S.armed === 'swab') ? '주사기 허브를 잡고 위로(↑) 끌어 발침하세요.' : '먼저 오른쪽에서 거즈(또는 소독솜)를 선택하세요 — 미선택 시 발침이 차단돼요.';
      return '거즈로 주사 부위를 가볍게 누르고 1.2초 유지하세요. 문지르지 마세요!';
    }
    if (step === 'record') {
      var n = (S.waste.sorted.needle ? 1 : 0) + (S.waste.sorted.swab ? 1 : 0) + (S.waste.sorted.gloves ? 1 : 0);
      if (n < 3) return '폐기물을 알맞은 용기로 끌어다 버리세요. 주사기·바늘은 손상성 폐기물함(뚜껑 X), 소독솜·거즈·장갑은 의료폐기물함!';
      if (!S.hyg2.done) return '마무리 손위생을 수행하세요. (손소독제 펌프 또는 물과 비누)';
      return '간호기록지를 작성하고 서명하세요.';
    }
    return '';
  }
  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="im-cd-in"><span class="im-cd-ring"><i id="im-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="im-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="im-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('im-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('im-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }

  function drugCardHTML() {
    var p = S.patient, rx = S.rx;
    return '<div class="im-card im-drugcard im-noptr">' +
      '<div class="lb">처방 · 대상자</div>' +
      '<div class="nm">' + esc(p.name) + ' <small>' + esc(p.sex) + '/' + esc(p.age) + ' · ' + esc(p.regNo) + '</small></div>' +
      '<div class="rx">' + esc(p.dx) + '<br><b>Diclofenac 4mg/2mL ' + esc(rx.route) + ' · ' + esc(rx.time) + '</b></div>' +
      '</div>';
  }
  function wristCardHTML() {
    var v = S.verify, p = S.patient;
    function row(k, lb, val) {
      return '<button type="button" class="im-wrow' + (v.matched[k] ? ' on' : '') + '" data-act="im-match" data-k="' + k + '"><span><small>' + lb + '</small><br>' + esc(val) + '</span></button>';
    }
    return '<div class="im-card im-wristcard">' +
      '<div class="hd">📋 입원팔찌 ↔ EMR 대조</div>' +
      row('name', '성명', p.name) + row('reg', '등록번호', p.regNo) + row('birth', '생년월일', p.birth) +
      '<button type="button" class="im-wrow' + (v.explained ? ' on' : '') + '" data-act="im-explain"><span><small>환자 설명</small><br>목적·과정 안내 & 동의 확인</span></button>' +
      '</div>';
  }
  function insetCardHTML() {
    return '<div class="im-inset im-inset-wide" id="im-inset"><b>옆에서 본 모습</b>' +
      '<svg viewBox="0 0 260 150" id="im-inset-svg">' +
        '<image href="assets/im/inset_layers.webp" x="0" y="0" width="260" height="149" preserveAspectRatio="none"/>' +
        '<text x="255" y="20" text-anchor="end" class="lb">표피</text>' +
        '<text x="255" y="47" text-anchor="end" class="lb">진피</text>' +
        '<text x="255" y="88" text-anchor="end" class="lb">피하조직</text>' +
        '<text x="255" y="117" text-anchor="end" class="lb">혈관</text>' +
        '<text x="255" y="140" text-anchor="end" class="lb">근육층</text>' +
        '<g id="im-in-hub" transform="translate(42 4) rotate(0)"><rect x="-11" y="-22" width="22" height="18" rx="4" fill="#bfe0f5" stroke="#22598f" stroke-width="1.6"/><rect x="-4" y="-17" width="8" height="15" rx="1.5" fill="#5ea8e8" stroke="#22598f" stroke-width="1"/></g>' +
        '<line id="im-in-needle" x1="42" y1="4" x2="42" y2="4" stroke="#4f6473" stroke-width="2.4" stroke-linecap="round"/>' +
        '<line id="im-in-needle-hi" x1="42" y1="4" x2="42" y2="4" stroke="#eef6fb" stroke-width="0.9" stroke-linecap="round" opacity=".85"/>' +
        '<circle id="im-in-tip" cx="42" cy="4" r="2.2" fill="#cf3d43"/>' +
        '<circle cx="42" cy="4" r="2.2" fill="#17364d" opacity=".55"/>' +
        '<rect class="im-inset-cur-bg" x="4" y="131" width="46" height="15" rx="5"/>' +
        '<text id="im-in-layer" x="27" y="142" text-anchor="middle" class="cur">표피</text>' +
      '</svg></div>';
  }
  function hotHTML(u, v, r, label, data, cls) {
    var wPct = (r * 2) / FW * 100, hPct = (r * 2) / FH * 100;
    return '<button type="button" class="im-hot ' + (cls || '') + '" style="left:' + (u / FW * 100) + '%;top:' + (v / FH * 100) + '%;width:' + wPct + '%;height:' + hPct + '%;" ' + data + '><span>' + esc(label) + '</span></button>';
  }
  function steps2HTML(items, cls) {
    var h = '<div class="im-steps2 im-noptr ' + (cls || '') + '">';
    items.forEach(function (it) { h += '<span class="' + (it.ok ? 'ok' : '') + (it.now && !it.ok ? ' now' : '') + '">' + esc(it.t) + '</span>'; });
    return h + '</div>';
  }
  function padHTML() {
    return '<div class="im-pad" id="im-pad" role="slider" aria-label="오른손 조작 패드: 위아래로 각도, 오른쪽으로 밀기">' +
      '<div class="ring"></div>' +
      '<svg class="arrows" viewBox="0 0 100 100">' +
        '<path d="M50 8 V56 M50 8 L42 17 M50 8 L58 17" fill="none" stroke="#2f79bf" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M50 92 V60 M50 92 L42 83 M50 92 L58 83" fill="none" stroke="#2f79bf" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M56 42 H90 M90 42 L81 34 M90 42 L81 50" fill="none" stroke="#2f79bf" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>' +
      '<div class="knob"></div>' +
      '<div class="lbl">오른손: ↕ 각도 · → 밀기</div>' +
      '</div>';
  }
  function punchCardHTML() {
    return '<div class="im-card im-punchcard" id="im-punchcard"><div class="t">천자 각도</div><div class="v" id="im-pc-ang">45°</div>' +
      '<div class="bar"><span class="good" style="left:78.6%;width:14.3%;"></span><i id="im-pc-needle" style="left:21.4%"></i></div>' +
      '<div class="note" id="im-pc-note">목표 85~95° · 깊이 0%</div></div>';
  }
  function drawCardHTML() {
    var p2 = S.prep2;
    return '<div class="im-card im-drawcard" id="im-drawcard"><div class="t">💊 약물 흡입 · Diclofenac 4mg/2mL</div>' +
      '<div class="v"><span id="im-ml">' + p2.ml.toFixed(1) + '</span><small>/ 2.0 mL</small></div>' +
      '<div class="bar"><span class="good" style="left:38%;width:4%;"></span><i id="im-ml-needle" style="left:' + clamp(p2.ml / 5 * 100, 0, 100) + '%;"></i></div>' +
      '<div class="note" id="im-draw-note">처방 4mg/2mL → <b>정확히 2.0 mL</b>를 뽑으세요</div></div>';
  }
  function knobStagePoint(ml, cfg) {
    var liqTop = liqTopOf(Math.max(0, ml));
    var internalY = liqTop - 287;   /* 플런저 손잡이 중심 */
    var ky = cfg.tipY + cfg.s * (internalY - 300);
    return { x: cfg.tipX, y: Math.max(KNOB_TOP_MIN, ky) };   /* v2.60.0 — 상단 경계 클램프(잘림 0) */
  }
  function drawPoint(ix, iy) { return [DRAW.tipX + DRAW.s * ix, DRAW.tipY + DRAW.s * (iy - 300)]; }

  function sceneForStep() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep') return cartScene();
    if (id === 'prepare') return (S.prep2.sub === 'filter' || S.prep2.sub === 'insert' || S.prep2.sub === 'draw' || S.prep2.sub === 'replace' || S.prep2.sub === 'bubble') ? imWorkScene() : prepBg();
    if (id === 'verify') return siteScene({});
    if (id === 'site') return siteZoomScene({ guide: S.site.sub === 'pick' });
    if (id === 'dis') return fieldScene(disinfectFocusSVG());
    if (id === 'skinfix') return fieldScene();
    if (id === 'puncture' || id === 'aspirate' || id === 'inject' || id === 'withdraw') return fieldScene();
    if (id === 'record') return wasteScene();
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>';
  }
  function paintScene() {
    if (!M) return;
    M.lastSyrKey = '';
    M.refs.svg.innerHTML = svgDefs() + sceneForStep();
  }
  function paintOverlay() {
    if (!M) return;
    var i = curStepIdx(), id = STEPS[i].id, h = '';
    /* v2.10.1 — 2/11 약물 흡입(prepare) 단계의 서브상태를 속성으로 노출(토스트 위치 CSS 분기용) */
    try { M.root.setAttribute('data-sub', (id === 'prepare' && S.prep2) ? (S.prep2.sub || '') : ''); } catch (eSb) {}
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      h += '<div class="im-chip im-countchip">🧺 담은 물품 <b id="im-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[9];
        h += '<div class="im-slot" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b></div>';
      });
    } else if (id === 'prepare') {
      var p2 = S.prep2;
      if (p2.sub === 'check') {
        h += '<div class="im-chip im-countchip">💊 앰플 육안 점검</div>';
        if (p2.lockT <= 0) h += '<button type="button" class="im-tgt im-tgt-check" data-act="im-check-tap" style="left:28.3%;top:47.9%;" aria-label="앰플 유통기한·혼탁·이물 육안 점검"><span class="im-tgt-ring"></span><span class="im-tgt-lb"><b>앰플 육안 점검</b><em>유통기한 2027.06 · 혼탁/이물 없음 →</em></span></button>';
      } else if (p2.sub === 'swab') {
        if (p2.lockT <= 0) h += '<button type="button" class="im-tgt im-tgt-port" data-act="im-amp-swatch" style="left:32.5%;top:37.7%;" aria-label="앰플 목을 알코올 솜으로 소독"><span class="im-tgt-ring"></span><span class="im-tgt-lb"><b>앰플 목</b><em>알코올 솜으로 닦아 소독</em></span></button>';
        h += '<div class="im-hint">' + (S.armed === 'swab' ? '앰플 목의 점선 원을 눌러 소독하세요' : '오른쪽에서 알코올 솜을 먼저 선택하세요') + '</div>';
      } else if (p2.sub === 'snap') {
        if (p2.lockT <= 0) h += '<button type="button" class="im-tgt im-tgt-port" data-act="im-amp-snap" style="left:32.5%;top:37.7%;" aria-label="앰플 목을 거즈로 감싸 꺾어 개봉"><span class="im-tgt-ring"></span><span class="im-tgt-lb"><b>앰플 목 · 거즈로 감싸 꺾기</b><em>' + (S.armed === 'gauze' ? '눌러서 스냅!' : '거즈 선택 후 꺾기') + '</em></span></button>';
        h += '<div class="im-hint">' + (S.armed === 'gauze' ? '앰플 목을 눌러 꺾어(스냅) 개봉하세요' : '오른쪽에서 거즈를 먼저 선택하세요 (유리 파편 주의)') + '</div>';
      } else if (p2.sub === 'filter') {
        var hubFY = IM_REST.y + IM_AW.s * (300 - 225);
        h += '<div class="im-card im-stepcard" style="left:1.4%;top:2.2%;min-width:200px;"><div class="t">💊 앰플 준비</div><div class="note" id="im-amp-note">필터 니들(5μm)을 장착하세요 — 앰플의 <b>유리 미세 파편</b>을 걸러 주사기로 들어가지 않게 합니다</div></div>';
        h += '<button type="button" class="im-tgt im-tgt-filter" data-act="im-amp-filter" style="left:' + (IM_REST.x / FW * 100).toFixed(2) + '%;top:' + (hubFY / FH * 100).toFixed(2) + '%;" aria-label="필터 니들 장착"><span class="im-tgt-ring"></span><span class="im-tgt-lb"><b>필터 니들 장착</b><em>유리 파편 여과 · 5 μm</em></span></button>';
        h += '<div class="im-chip" style="left:50%;top:87%;transform:translateX(-50%);">🛡 필터 니들 = 유리 미세 파편 여과</div>';
      } else if (p2.sub === 'insert') {
        var gtX = p2.tipX, gtY = p2.tipY + IM_AW.s * 150;
        h += '<div class="im-card im-stepcard" style="left:1.4%;top:2.2%;min-width:200px;"><div class="t">💊 앰플 삽입</div><div class="note" id="im-amp-note">주사기를 끌어 <b>앰플 입구</b>에 꽂으세요 — 꽂힌 상태에서만 흡입할 수 있어요</div></div>';
        h += '<div class="im-stretchtgt" style="left:' + (IM_AW.tipX / FW * 100).toFixed(2) + '%;top:' + (IM_AW.tipY / FH * 100).toFixed(2) + '%;"><span>앰플 입구</span></div>';
        h += '<button type="button" class="im-guide im-insguide" id="im-insguide" data-act="im-amp-ins-tap" style="left:' + (gtX / FW * 100).toFixed(2) + '%;top:' + (gtY / FH * 100).toFixed(2) + '%;"><span class="g-ring"></span><span class="g-lb"><b>주사기</b><em>앰플 입구로 끌어 꽂기</em></span></button>';
      } else if (p2.sub === 'draw' || p2.sub === 'replace' || p2.sub === 'bubble') {
        h += drawCardHTML();
        if (p2.sub === 'bubble') {
          var bpx = IM_AW.tipX, bpy = IM_AW.tipY + IM_AW.s * 150;
          h += '<div class="im-chip" style="left:52%;top:38%;transform:none;">🩹 일반 주사바늘(IM) 교체 ✓</div>';
          h += '<button type="button" class="im-tgt im-tgt-check" data-act="im-bubble-tap" style="left:' + (bpx / FW * 100).toFixed(2) + '%;top:' + (bpy / FH * 100).toFixed(2) + '%;" aria-label="주사기 벽을 톡톡 두드려 기포 제거"><span class="im-tgt-ring"></span><span class="im-tgt-lb"><b>기포 제거</b><em>톡톡 두드리기 (' + p2.bubbles + '회)</em></span></button>';
        } else if (p2.sub === 'draw') {
          if (p2.lockT <= 0) {
            var kp = imWorkKnobPoint(p2.ml);
            h += '<div class="im-chip" style="left:47%;top:58%;transform:none;">🛡 필터 니들 — 유리 파편 여과 중</div>';
            h += '<button type="button" class="im-knob" id="im-knob" style="left:' + (kp.x / FW * 100).toFixed(2) + '%;top:' + (kp.y / FH * 100).toFixed(2) + '%;" aria-label="피스톤 손잡이를 아래로 당겨 2.0 mL 흡입"><span class="lbl">피스톤 ↓ 아래로 당겨 2.0 mL 흡입</span></button>';
          }
        } else if (p2.sub === 'replace') {
          h += '<div class="im-chip" style="left:1.4%;top:30%;transform:none;">2.0 mL 흡입 ✓ — 바늘 교체</div>';
          if (p2.lockT <= 0) {
            var swY = IM_AW.tipY + IM_AW.s * (300 - 225);
            h += '<button type="button" class="im-tgt im-tgt-swap" data-act="im-amp-replace" style="left:' + (IM_AW.tipX / FW * 100).toFixed(2) + '%;top:' + (swY / FH * 100).toFixed(2) + '%;" aria-label="일반 주사바늘로 교체"><span class="im-tgt-ring"></span><span class="im-tgt-lb"><b>일반 주사바늘(IM)로 교체</b><em>필터 니들 → 주사용 바늘</em></span></button>';
          }
        }
      }
    } else if (id === 'verify') {
      h += '<div class="im-verifypanel" id="im-verifypanel">' + drugCardHTML() + wristCardHTML() + '</div>';
    } else if (id === 'site') {
      h += drugCardHTML();
      if (S.site.sub === 'landmark') {
        h += '<div class="im-hint">V자 방법 — 기준점 3곳을 하나씩 눌러 짚으세요 (' + S.site.found.length + '/3)</div>';
        LMS.forEach(function (lm, k) {
          var on = S.site.found.indexOf(lm.k) >= 0;
          h += '<button type="button" class="im-landmark' + (on ? ' on' : '') + (lm.top ? ' lbl-top' : '') + '" style="left:' + (zx(lm.x) / FW * 100).toFixed(2) + '%;top:' + (zy(lm.y) / FH * 100).toFixed(2) + '%;" data-act="im-lm" data-k="' + lm.k + '"><b>' + (on ? '✓' : (k + 1)) + '</b><span class="lb">' + lm.label + '</span></button>';
        });
      } else {
        h += '<div class="im-hint">V 삼각형 안쪽 초록 원(안전 부위)을 누르세요 — 아래·안쪽은 좌골신경 위험!</div>';
        h += '<button type="button" class="im-safehot" data-act="im-site-safe" style="left:' + (zx(SAFE.x) / FW * 100).toFixed(2) + '%;top:' + (zy(SAFE.y) / FH * 100).toFixed(2) + '%;"><span>안전 주사 부위</span></button>';
        DANGERS.forEach(function (d) { h += hotHTML(zx(d.x), zy(d.y), d.r * SITE_Z.kr, d.label, 'data-act="im-site-danger" data-k="' + d.k + '"', 'warnhot'); });
      }
    } else if (id === 'dis') {
      h += '<div class="im-card im-discard" id="im-discard"><div class="t">🧴 피부 소독</div><div class="v">' + Math.round(S.dis.cov * 100) + '<small>%</small></div><div class="bar"><i style="width:' + Math.round(S.dis.cov * 100) + '%"></i></div><div class="note" id="im-disnote">중심 → 바깥 원형 · 자연 건조</div></div>';
      h += '<div class="im-swabcur" id="im-swabcur">' + ic('swab') + '</div>';
    } else if (id === 'skinfix') {
      h += '<div class="im-fixedtag" id="im-fixedtag" style="left:' + ((SITE.x + 16) / FW * 100) + '%;top:' + ((SITE.y + 98) / FH * 100) + '%;display:none;">피부 고정됨</div>';
      h += '<div class="im-holdtag" id="im-holdtag" style="left:' + ((SITE.x - 10) / FW * 100) + '%;top:' + ((SITE.y + 112) / FH * 100) + '%;display:none;">피부 고정 유지 <b id="im-holdpct">0%</b><span class="hbar"><i id="im-holdbar"></i></span></div>';
    } else if (id === 'puncture') {
      h += insetCardHTML() + padHTML();
      h += '<div class="im-angbig" id="im-angbig">45°</div>';
      h += '<div class="im-fixedtag" style="left:' + ((SITE.x + 16) / FW * 100) + '%;top:' + ((SITE.y + 101) / FH * 100) + '%;">피부 고정됨</div>';
      h += punchCardHTML();
      h += '<div class="im-flashbadge" id="im-depthbadge">✓ 근육층 도달!</div>';
    } else if (id === 'aspirate') {
      h += insetCardHTML();
      h += '<div class="im-card im-stepcard im-aspcard" style="left:1.4%;top:31%;min-width:190px;"><div class="t">💉 흡인 확인</div><div class="v"><span id="im-asp-pct">0.00</span><small>mL 당김</small></div><div class="bar"><i id="im-asp-bar" style="width:0%"></i></div><div class="note" id="im-asp-note">피스톤 손잡이를 위로(뒤로) 끌어 흡인 — 혈액 역류 확인</div></div>';
      if (S.asp && !S.asp.done) {
        var ka = knobStagePoint(2.0 + S.asp.pull, PUNC);
        h += '<button type="button" class="im-knob" id="im-knob" style="left:' + (ka.x / FW * 100).toFixed(2) + '%;top:' + (ka.y / FH * 100).toFixed(2) + '%;" aria-label="피스톤 손잡이를 위로 끌어 흡인"><span class="lbl">피스톤 ↑ 위로 끌어 흡인</span></button>';
      }
    } else if (id === 'inject') {
      h += insetCardHTML();
      h += '<div class="im-card im-stepcard im-injcard" style="left:1.4%;top:31%;min-width:190px;"><div class="t">💉 약물 주입</div><div class="v"><span id="im-inj-pct">0</span><small>% 주입</small></div><div class="bar"><i id="im-inj-bar" style="width:0%"></i></div><div class="note" id="im-inj-note">피스톤을 아래로 천천히 — 너무 빨리 밀면 통증 경고</div></div>';
      if (S.inj && !S.inj.done) {
        var kb = knobStagePoint(S.inj.ml, PUNC);
        h += '<button type="button" class="im-knob" id="im-knob" style="left:' + (kb.x / FW * 100).toFixed(2) + '%;top:' + (kb.y / FH * 100).toFixed(2) + '%;" aria-label="피스톤 손잡이를 아래로 천천히 밀어 주입"><span class="lbl">피스톤 ↓ 천천히 주입</span></button>';
      }
    } else if (id === 'withdraw') {
      var wd = S.wd;
      var armedG = (S.armed === 'gauze' || S.armed === 'swab');
      if (!wd.out) {
        h += '<div class="im-hint">' + (armedG ? '주사기 허브를 잡고 위로(↑) 끌어 빼세요' : '먼저 오른쪽에서 거즈(또는 소독솜)를 선택하세요') + '</div>';
        if (armedG) {
          var hubY = SITE.y + PUNC.s * (205 - 300);
          h += '<button type="button" class="im-guide im-hubguide" data-act="im-pull-tap" style="left:' + (SITE.x / FW * 100).toFixed(2) + '%;top:' + (hubY / FH * 100).toFixed(2) + '%;" aria-label="주사기를 잡고 위로 끌어 발침"><span class="g-ring wide"></span><span class="g-lb"><b>주사기</b><em>잡고 위로(↑) 빼기</em></span></button>';
        }
      } else {
        h += '<div class="im-gauze" id="im-gauze" style="left:' + (SITE.x / FW * 100) + '%;top:' + (SITE.y / FH * 100) + '%;">' + gauzeSVG() + '</div>';
        h += '<div class="im-hint">거즈로 주사 부위를 가볍게 누르고 1.2초 유지 — 문지르지 마세요!</div>';
        h += '<div class="im-holdtag" id="im-pressholdtag" style="left:' + ((SITE.x - 8) / FW * 100) + '%;top:' + ((SITE.y + 62) / FH * 100) + '%;">지혈 압박 <b id="im-presspct">0%</b><span class="hbar"><i id="im-pressbar"></i></span></div>';
      }
      h += steps2HTML([
        { t: '① 거즈·소독솜 준비', ok: armedG || wd.out, now: !wd.out && !armedG },
        { t: '② 주사기 발침', ok: wd.out, now: !wd.out && armedG },
        { t: '③ 부드럽게 지혈 압박', ok: wd.out && wd.sub === 'done', now: wd.out && wd.sub === 'press' }
      ], 'top-right');
    } else if (id === 'record') {
      var w = S.waste;
      var n = (w.sorted.needle ? 1 : 0) + (w.sorted.swab ? 1 : 0) + (w.sorted.gloves ? 1 : 0);
      if (w.sorted.needle) h += '<div class="im-binitem" style="left:19%;top:31%;">' + ic('needle') + '</div>';
      if (w.sorted.swab) h += '<div class="im-binitem" style="left:73%;top:31%;">' + ic('swab') + '</div>';
      if (w.sorted.gloves) h += '<div class="im-binitem" style="left:81%;top:31%;">' + ic('gloves') + '</div>';
      h += '<div class="im-card im-stepcard im-wstcard" style="left:1.2%;top:2%;"><div class="t">♻️ 폐기물 분리</div>' +
        '<span class="' + (w.sorted.needle ? 'ok' : '') + '">주사기·바늘 → 손상성 폐기물함 (뚜껑 X)</span>' +
        '<span class="' + (w.sorted.swab ? 'ok' : '') + '">소독솜·거즈 → 의료폐기물함</span>' +
        '<span class="' + (w.sorted.gloves ? 'ok' : '') + '">장갑 → 의료폐기물함</span>' +
        '<span class="' + (S.hyg2.done ? 'ok' : '') + '">마무리 손위생</span>' +
        '<span class="' + (S.record.submitted ? 'ok' : '') + '">간호기록지 작성·서명</span>' +
        '<div class="note" style="margin-top:4px;">분리배출 ' + n + '/3</div></div>';
    }
    M.refs.ov.innerHTML = h;
  }
  var TOOLS = {
    prepare: [{ key: 'swab', name: '알코올 솜', sub: '앰플 목 소독', kind: 'swab' }, { key: 'gauze', name: '거즈', sub: '앰플 목 감싸 꺾기', kind: 'gauze' }],
    dis: [{ key: 'swab', name: '소독솜', sub: '누른 채 원형 소독', kind: 'swab' }],
    withdraw: [{ key: 'gauze', name: '거즈', sub: '지혈 압박용', kind: 'gauze' }, { key: 'swab', name: '알코올 솜', sub: '지혈용', kind: 'swab' }],
    record: [{ key: 'needle', name: '주사기·바늘', sub: '손상성 · 뚜껑 재씌우지 않기', kind: 'needle' }, { key: 'swab', name: '소독솜·거즈', sub: '의료폐기물', kind: 'swab' }, { key: 'gloves', name: '장갑', sub: '의료폐기물', kind: 'gloves' }]
  };
  function toolDone(key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'prepare') return key === 'swab' ? !!S.prep2.swabbed : (key === 'gauze' ? !!S.prep2.snapped : false);
    if (id === 'withdraw') return key === 'gauze' ? !!(S.wd && S.wd.out && S.armed !== 'swab') : (key === 'swab' && !!(S.wd && S.wd.out && S.armed === 'swab'));
    if (id === 'record') return !!S.waste.sorted[key];
    return false;
  }
  function paintTray() {
    if (!M) return;
    var id = STEPS[curStepIdx()].id;
    var list = M.refs.trayList; list.innerHTML = '';
    if (id === 'prep') {
      M.refs.tray.classList.remove('hidden'); list.classList.remove('single');
      M.refs.trayTitle.textContent = '필요한 물품'; M.refs.traySub.textContent = '눌러서 선택하거나 무대로 끌어다 놓으세요';
      S.items.forEach(function (it) {
        var on = !!S.prep.selMap[it.i], bad = S.prep.wrong.indexOf(it.i) >= 0;
        list.insertAdjacentHTML('beforeend', '<button type="button" class="im-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + (bad ? '불필요' : on ? '담음' : '') + '</small></button>');
      });
    } else if (TOOLS[id]) {
      M.refs.tray.classList.remove('hidden'); list.classList.add('single');
      M.refs.trayTitle.textContent = '이번 단계 도구'; M.refs.traySub.textContent = '눌러서 고른 뒤 무대를 누르거나, 그대로 끌어다 놓으세요';
      TOOLS[id].forEach(function (tl) {
        var done = toolDone(tl.key), armed = S.armed === tl.key;
        list.insertAdjacentHTML('beforeend', '<button type="button" class="im-tray-item' + (armed ? ' armed' : '') + (done ? ' sel' : '') + '" data-tool="' + tl.key + '"><span class="tic">' + ic(tl.kind) + '</span><b>' + esc(tl.name) + '</b><small>' + (done ? '완료 ✓' : armed ? '무대를 누르세요' : esc(tl.sub)) + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function paintCta() {
    if (!M) return;
    var i = curStepIdx(), id = STEPS[i].id, h = '';
    if (S.complete) {
      h = '<button type="button" class="im-cta sub" data-act="im-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var ready = S.prep.sel.length >= okN;
      h = '<button type="button" class="im-cta" data-act="im-prep-done"' + (ready ? '' : ' disabled') + '>준비 완료 →</button>';
    } else if (id === 'verify') {
      var v = S.verify; var ok = v.matched.name && v.matched.reg && v.matched.birth && v.explained;
      h = '<button type="button" class="im-cta" data-act="im-verify-done"' + (ok ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'record') {
      if (S.waste.done && !S.hyg2.done) h = '<button type="button" class="im-cta" data-act="im-final-hyg">마무리 손위생</button>';
      else if (S.waste.done && S.hyg2.done && !S.record.open && !S.done) h = '<button type="button" class="im-cta" data-act="im-open-record">간호기록지 작성 →</button>';
    }
    M.refs.cta.innerHTML = h;
  }

  /* ═══════════════════════════════════════════════════════════════
     실시간 렌더(updateLive) · 루프
     ═══════════════════════════════════════════════════════════════ */
  function pullArcsSVG(tf) {
    var h = '<g opacity=".9" pointer-events="none">';
    for (var k = 0; k < 3; k++) h += '<ellipse cx="' + tf.x.toFixed(1) + '" cy="' + (tf.y - 4).toFixed(1) + '" rx="' + (24 + k * 13) + '" ry="' + (9 + k * 5) + '" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="' + (16 + k * 4) + ' 8" opacity="' + (0.95 - k * 0.22) + '"/>';
    h += '</g>';
    return h;
  }
  function fingerTip() {
    var fixed = S && (S.punc && S.punc.fixed);
    var p = fixed ? FINGER_TARGET : FINGER_REST;
    if (S && S.drag && S.drag.mode === 'finger' && S.drag.cur) p = S.drag.cur;
    return { x: p[0], y: p[1] };
  }
  function updateLive() {
    if (!M || !S || !M.refs.svg) return;
    var i = curStepIdx(), id = STEPS[i].id;
    /* 2/11 약물 흡입 — 거꾸로 든 앰플 + 뒤집힌 주사기 */
    if (id === 'prepare') {
      var p2 = S.prep2;
      var sg0 = $('im-syrg');
      if (sg0 && (p2.sub === 'filter' || p2.sub === 'insert' || p2.sub === 'draw' || p2.sub === 'replace' || p2.sub === 'bubble')) {
        var tx = p2.inserted ? IM_AW.tipX : p2.tipX, ty = p2.inserted ? IM_AW.tipY : p2.tipY;
        var key0 = 'd|' + p2.ml.toFixed(3) + '|' + p2.bubbles + '|' + tx.toFixed(1) + '|' + ty.toFixed(1);
        if (sg0.getAttribute('data-key') !== key0) {
          sg0.setAttribute('data-key', key0);
          sg0.setAttribute('transform', 'translate(' + tx.toFixed(1) + ' ' + ty.toFixed(1) + ') rotate(180) scale(' + IM_AW.s + ') translate(0 -300)');
          sg0.innerHTML = syringeInner(p2.ml, { bubbles: p2.bubbles });
        }
      }
      var ig = $('im-insguide');
      if (ig) { ig.style.left = (p2.tipX / FW * 100).toFixed(2) + '%'; ig.style.top = ((p2.tipY + IM_AW.s * 150) / FH * 100).toFixed(2) + '%'; }
      var mEl = $('im-ml'); if (mEl) mEl.textContent = p2.ml.toFixed(1);
      var mn = $('im-ml-needle'); if (mn) mn.style.left = clamp(p2.ml / 5 * 100, 0, 100) + '%';
      var dn = $('im-draw-note');
      if (dn) {
        if (p2.sub === 'draw') {
          if (p2.ml > 2.1) dn.innerHTML = '너무 많이 뽑았어요 — 피스톤을 다시 밀어 <b>2.0 mL</b>로 맞추세요';
          else if (p2.ml >= 1.9) dn.innerHTML = '2.0 mL 범위예요 — 잠시 그대로 유지하세요';
          else dn.innerHTML = '처방 4mg/2mL → <b>정확히 2.0 mL</b>를 뽑으세요';
        } else if (p2.sub === 'replace') dn.innerHTML = '2.0 mL 흡입 완료 ✓ — 필터 니들을 일반 주사바늘(IM)로 교체하세요';
        else if (p2.sub === 'bubble') dn.innerHTML = '기포 <b>' + p2.bubbles + '개</b> — 주사기 벽을 톡톡 두드려 제거하세요';
        else dn.innerHTML = '2.0 mL 흡입 · 기포 제거 완료 ✓';
      }
      var kn = $('im-knob');
      if (kn) { var kp = imWorkKnobPoint(p2.ml); kn.style.left = (kp.x / FW * 100).toFixed(2) + '%'; kn.style.top = (kp.y / FH * 100).toFixed(2) + '%'; }
    }
    /* 5/11 피부 소독 */
    if (id === 'dis') {
      var cells = M.refs.svg.querySelectorAll('.im-dcell');
      for (var k = 0; k < cells.length; k++) {
        var cnt = S.dis.cells[k] || 0;
        cells[k].setAttribute('fill', cnt >= 2 ? '#3d8fd6' : cnt === 1 ? '#9cc8f0' : 'rgba(255,255,255,.78)');
        cells[k].setAttribute('stroke', cnt >= 2 ? '#22598f' : cnt === 1 ? '#4b93cf' : '#7fb4e8');
      }
      var sw = $('im-swabcur');
      if (sw) {
        var uv = S.dis.cur;
        if (uv && S.dis.phase === 'scrub' && S.armed === 'swab') { sw.style.display = 'block'; sw.style.left = (uv.u * 100) + '%'; sw.style.top = (uv.v * 100) + '%'; }
        else sw.style.display = 'none';
      }
      var dc = $('im-discard');
      if (dc) {
        var v = dc.querySelector('.v'); if (v) v.innerHTML = (S.dis.phase === 'dry' ? Math.max(0, Math.ceil(S.dis.dryT)) : Math.round(S.dis.cov * 100)) + '<small>' + (S.dis.phase === 'dry' ? '초 건조' : '%') + '</small>';
        var bi = dc.querySelector('.bar i'); if (bi) bi.style.width = (S.dis.phase === 'dry' ? (S.dis.dryT / COUNTDOWN_DUR * 100) : S.dis.cov * 100) + '%';
        dc.classList.toggle('dry', S.dis.phase === 'dry');
        var dn2 = $('im-disnote'); if (dn2) dn2.textContent = S.dis.phase === 'dry' ? '자연 건조 중… 문지르지 마세요' : '중심 → 바깥 원형 2회 (32칸) · 자연 건조';
      }
    }
    /* 6/11 피부 고정 — 왼손 검지 + 유지 게이지 */
    var fg = $('im-fingerg');
    if (fg) {
      if (id === 'skinfix') {
        var tf = fingerTip();
        var near = S.drag && S.drag.mode === 'finger' && Math.hypot(tf.x - FINGER_TARGET[0], tf.y - FINGER_TARGET[1]) < 42;
        var fk = tf.x.toFixed(1) + '|' + tf.y.toFixed(1) + '|' + ((S.punc.fixed ? 1 : 0) + (near ? 2 : 0));
        if (fg.getAttribute('data-key') !== fk) {
          fg.setAttribute('data-key', fk);
          fg.innerHTML = ivimg('finger_vec.webp', tf.x - FINGER_IMG.tipX * FINGER_IMG.w, tf.y - FINGER_IMG.tipY * FINGER_IMG.h, FINGER_IMG.w, FINGER_IMG.h) + ((S.punc.fixed || near) ? pullArcsSVG(tf) : '');
        }
      } else if (fg.innerHTML) { fg.innerHTML = ''; fg.setAttribute('data-key', ''); }
    }
    if (id === 'skinfix') {
      var ht = $('im-holdtag');
      if (ht) {
        var showH = !!S.drag && S.drag.mode === 'finger' && !S.punc.fixed;
        ht.style.display = showH ? 'inline-flex' : 'none';
        var pctH = Math.round(Math.min(1, (S.skf.hold || 0) / SKINFIX_HOLD) * 100);
        var hpct = $('im-holdpct'); if (hpct) hpct.textContent = pctH + '%';
        var hbar = $('im-holdbar'); if (hbar) hbar.style.width = pctH + '%';
      }
      var ft0 = $('im-fixedtag'); if (ft0) ft0.style.display = S.punc.fixed ? 'block' : 'none';
    }
    /* 7~10/11 주사기 복합 + 단면 인셋 */
    if (id === 'puncture' || id === 'aspirate' || id === 'inject' || id === 'withdraw') {
      var ang = id === 'puncture' ? S.punc.angle : 90;
      var dep = id === 'puncture' ? S.punc.depth : 0.9;
      var ml = id === 'puncture' ? 2.0 : (id === 'aspirate' ? 2.0 + (S.asp ? S.asp.pull : 0) : (id === 'inject' ? S.inj.ml : 0));
      var sg = $('im-syrg');
      if (sg) {
        var gone = (id === 'withdraw' && S.wd && S.wd.out);
        var key = id + '|' + ang.toFixed(1) + '|' + dep.toFixed(3) + '|' + ml.toFixed(3) + '|' + (gone ? 1 : 0);
        if (sg.getAttribute('data-key') !== key) {
          sg.setAttribute('data-key', key);
          if (gone) { sg.innerHTML = ''; }
          else {
            var rot = 90 - ang;
            sg.setAttribute('transform', 'translate(' + SITE.x + ' ' + SITE.y + ') rotate(' + rot.toFixed(2) + ') scale(' + PUNC.s + ') translate(0 -300)');
            sg.innerHTML = syringeInner(ml, {});
          }
        }
      }
      /* 인셋 실시간 */
      var ins = $('im-in-needle');
      if (ins) {
        var rad = ang * Math.PI / 180;
        var d2 = dep;
        var tipx = 42 + Math.cos(rad) * d2 * INSET_Y, tipy = 4 + Math.sin(rad) * d2 * INSET_Y;
        ins.setAttribute('x2', tipx.toFixed(1)); ins.setAttribute('y2', tipy.toFixed(1));
        var hi2 = $('im-in-needle-hi'); if (hi2) { hi2.setAttribute('x2', tipx.toFixed(1)); hi2.setAttribute('y2', tipy.toFixed(1)); }
        var hub = $('im-in-hub'); if (hub) hub.setAttribute('transform', 'translate(42 4) rotate(' + (ang - 90).toFixed(1) + ')');
        var tp = $('im-in-tip'); if (tp) { tp.setAttribute('cx', tipx.toFixed(1)); tp.setAttribute('cy', tipy.toFixed(1)); }
        var lay = $('im-in-layer');
        if (lay) lay.textContent = tipy < 33 ? '표피' : tipy < 62 ? '진피' : tipy < 111 ? '피하조직' : tipy < 123 ? '혈관 주의' : '근육층 ✓';
      }
    }
    if (id === 'puncture') {
      var a = S.punc.angle, rad2 = a * Math.PI / 180, d = S.punc.depth;
      var big = $('im-angbig');
      if (big) {
        var hubD = PUNC.s * 95; var hx = SITE.x - Math.cos(rad2) * hubD - 44, hy = SITE.y - Math.sin(rad2) * hubD - 4;
        big.style.left = clamp(hx / FW * 100, 4, 90) + '%'; big.style.top = clamp(hy / FH * 100, 6, 92) + '%';
        big.textContent = Math.round(a) + '°';
        big.style.display = (S.punc.sub === 'done' || S.complete) ? 'none' : 'block';
      }
      var pca = $('im-pc-ang'); if (pca) pca.textContent = Math.round(a) + '°';
      var pcn = $('im-pc-needle'); if (pcn) pcn.style.left = clamp((a - 30) / 70 * 100, 0, 100) + '%';
      var pct = $('im-pc-note'); if (pct) pct.textContent = '목표 85~95° · 깊이 ' + Math.round(d * 100) + '%' + (S.punc.sub === 'done' ? ' · 근육층 도달 ✓' : '');
      var db = $('im-depthbadge'); if (db) { db.style.left = ((SITE.x + 92) / FW * 100) + '%'; db.style.top = ((SITE.y - 26) / FH * 100) + '%'; db.classList.toggle('on', S.punc.sub === 'done'); }
    }
    if (id === 'aspirate') {
      var asp = S.asp || { pull: 0, done: false };
      var pctA = Math.round(clamp(asp.pull / ASP_DONE, 0, 1) * 100);
      var pe = $('im-asp-pct'); if (pe) pe.textContent = asp.pull.toFixed(2);
      var pb = $('im-asp-bar'); if (pb) pb.style.width = pctA + '%';
      var pn = $('im-asp-note');
      if (pn) pn.innerHTML = asp.done ? '혈액 역류 없음 확인 ✓ — 다음 단계로' : (asp.pull > 0.02 ? '피스톤을 조금 더 위로(뒤로) 당겨 흡인하세요' : '피스톤 손잡이를 위로(뒤로) 끌어 흡인 — 혈액 역류 확인');
      var kna = $('im-knob'); if (kna) { var kpa = knobStagePoint(2.0 + asp.pull, PUNC); kna.style.left = (kpa.x / FW * 100).toFixed(2) + '%'; kna.style.top = (kpa.y / FH * 100).toFixed(2) + '%'; }
    }
    if (id === 'inject') {
      var inj = S.inj || { ml: 2.0 };
      var pctI = Math.round(clamp((2.0 - inj.ml) / 2.0, 0, 1) * 100);
      var pe2 = $('im-inj-pct'); if (pe2) pe2.textContent = pctI;
      var pb2 = $('im-inj-bar'); if (pb2) pb2.style.width = pctI + '%';
      var pn2 = $('im-inj-note');
      if (pn2) {
        if (inj.done) pn2.innerHTML = '2.0 mL 전량 주입 완료 ✓';
        else if (performance.now() - (inj.fastAt || 0) < 1400) pn2.innerHTML = '<b style="color:#c43c57;">천천히!</b> 너무 빨리 밀면 통증이 심해요';
        else pn2.innerHTML = '피스톤을 아래로 천천히 — 너무 빨리 밀면 통증 경고';
      }
      var kni = $('im-knob'); if (kni) { var kpi = knobStagePoint(inj.ml, PUNC); kni.style.left = (kpi.x / FW * 100).toFixed(2) + '%'; kni.style.top = (kpi.y / FH * 100).toFixed(2) + '%'; }
    }
    if (id === 'withdraw') {
      if (S.wd && S.wd.out && S.wd.sub === 'press') {
        var pctP = Math.round(Math.min(1, (S.wd.press || 0) / PRESS_HOLD) * 100);
        var pp = $('im-presspct'); if (pp) pp.textContent = pctP + '%';
        var pbar = $('im-pressbar'); if (pbar) pbar.style.width = pctP + '%';
      }
    }
  }

  function loop(ts) {
    if (!M || M.dead) return;
    var dt = Math.min(0.08, Math.max(0, (ts - M.last) / 1000)); M.last = ts;
    var el = Math.floor((Date.now() - S.startAt) / 1000);
    if (el !== M.lastClock) { M.lastClock = el; if (M.refs.elapsed) M.refs.elapsed.textContent = mmss(Math.min(el, 999)); }
    tickHyg(dt);
    var id = STEPS[curStepIdx()].id;
    if (S.complete) {
      var c = S.complete; c.t -= dt;
      if (id === 'dis') S.dis.dryT = Math.max(0, c.t);
      if (c.t <= 0) finishCountdown(); else updateCountdownUI();
    } else {
      if (id === 'prepare') tickPrepare(dt);
      if (id === 'skinfix') tickSkinfix(dt);
      if (id === 'withdraw') tickPress(dt);
      tickSubLocks(dt);
    }
    updateLive();
    M.raf = requestAnimationFrame(loop);
  }
  function tickSubLocks(dt) {
    var changed = false;
    if (S.prep2 && S.prep2.lockT > 0) { S.prep2.lockT = Math.max(0, S.prep2.lockT - dt); if (S.prep2.lockT === 0) changed = true; }
    if (changed) { paintOverlay(); paintInst(); }
  }
  function tickPrepare(dt) {
    var p = S.prep2;
    if (p.sub !== 'draw' || p.lockT > 0) return;
    if (p.ml >= 1.9 && p.ml <= 2.1) {
      p.holdT = (p.holdT || 0) + dt;
      if (p.holdT >= 0.35) finishDraw();
    } else p.holdT = 0;
  }
  function finishDraw() {
    var p = S.prep2; if (p.sub !== 'draw') return;
    p.ml = 2.0; p.holdT = 0; p.sub = 'replace'; p.bubbles = 3; p.lockT = SUB_LOCK; S.drag = null; fx('syringe_pull');
    toast('2.0 mL 정확히 흡입 ✓ — 필터 니들을 일반 주사바늘(IM)로 교체하세요', 'ok');
    updateLive(); paintOverlay(); paintTray(); paintInst();
  }
  function doImAmpInsert() {
    var p2 = S && S.prep2; if (!p2 || p2.sub !== 'insert') return;
    p2.tipX = IM_AW.tipX; p2.tipY = IM_AW.tipY; p2.inserted = true; p2.sub = 'draw'; p2.ml = 0; p2.holdT = 0; S.drag = null; S.armed = null; fx('drop');
    toast('주사기 바늘을 앰플 입구에 꽂음 ✓ — 피스톤을 아래로 당겨 2.0 mL를 흡입하세요', 'ok');
    paintScene(); paintOverlay(); paintTray(); paintInst(); updateLive();
  }
  function tickSkinfix(dt) {
    if (!S.drag || S.drag.mode !== 'finger' || S.punc.fixed) return;
    var tf = fingerTip();
    var near = Math.hypot(tf.x - FINGER_TARGET[0], tf.y - FINGER_TARGET[1]) < 44;
    if (near) S.skf.hold = Math.min(SKINFIX_HOLD, (S.skf.hold || 0) + dt);
    else S.skf.hold = 0;
  }
  function tickPress(dt) {
    var wd = S.wd; if (!wd || !wd.out || wd.sub !== 'press') return;
    if (wd.down) {
      wd.press = Math.min(PRESS_HOLD, (wd.press || 0) + dt);
      if (wd.press >= PRESS_HOLD) {
        wd.press = PRESS_HOLD; wd.down = false; wd.sub = 'done'; S.drag = null;
        completeStep('발침·거즈 지혈 완료');
      }
    }
  }

  /* ═══════════════════════════════════════════════════════════════
     모달: 손위생 · EMR · 간호기록지 · 성적표
     ═══════════════════════════════════════════════════════════════ */
  function hygState() { if (!S) return null; return S._hygMode === 'final' ? S.hyg2 : S.hyg; }
  function openHyg(mode, method) { S._hygMode = mode; S._hygMethod = method || 'gel'; var hy = hygState(); hy.open = true; hy.phase = 'idle'; hy.method = method || 'gel'; hy.step = 0; hy.prog = 0; hy.moved = 0; hy.need = 0; hy.down = false; hy.doneSteps = []; if (S.drag && S.drag.mode === 'hyg') S.drag = null; syncModals(); }
  function closeHyg() { var hy = hygState(); if (hy) { hy.open = false; hy.phase = 'idle'; hy.down = false; hy.moved = 0; } S._hygMode = null; if (S.drag && S.drag.mode === 'hyg') S.drag = null; syncModals(); }
  function hygStart() { var hy = hygState(); if (!hy) return; hy.phase = 'step'; hy.step = 0; hy.prog = 0; hy.moved = 0; hy.need = 0; hy.down = false; hy.doneSteps = []; fx(hy.method === 'gel' ? 'hyg_pump' : 'tap'); syncModals(); }
  function tickHyg() {}
  function hygInRing(hy, px, py, w, h) {
    var cur = HYG_STEPS[Math.min(5, hy.step)]; if (!cur) return false;
    var cx = cur.cx * w, cy = cur.cy * h;
    var nx = (px - cx) / (w * 0.15), ny = (py - cy) / (h * 0.24);
    return (nx * nx + ny * ny) <= 1.0;
  }
  function hygMove(cx, cy) {
    var hy = hygState(); var d = S && S.drag;
    if (!M || !hy || hy.phase !== 'step' || !d || d.mode !== 'hyg') return;
    var f = document.querySelector('.im-hyg-frame'); if (!f) return;
    var r = f.getBoundingClientRect(); if (r.width < 20 || r.height < 20) return;
    var px = cx - r.left, py = cy - r.top;
    var dx = cx - d.lastX, dy = cy - d.lastY; var dist = Math.sqrt(dx * dx + dy * dy);
    d.lastX = cx; d.lastY = cy;
    if (!hygInRing(hy, px, py, r.width, r.height)) {
      if (dist > 2.5 && performance.now() - (hy._outHintAt || 0) > 1600) {
        hy._outHintAt = performance.now();
        toast('파란 원(현재 부위) 안을 문지르세요', 'info');
      }
      return;
    }
    if (dist < 2.5) return;
    var need = Math.max(120, r.width * 0.75);
    hy.need = need;
    hy.moved = Math.min(need, (hy.moved || 0) + Math.min(dist, 36));
    hy.prog = hy.moved / need;
    var bar = document.querySelector('.im-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('im-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
    if (hy.moved >= need) {
      fx('hyg_scrub');
      hy.doneSteps.push(hy.step); hy.moved = 0; hy.prog = 0; hy.step++;
      if (hy.step >= 6) { finishHyg(); return; }
      syncModals();
    }
  }
  function finishHyg() {
    var mode = S._hygMode, hy = hygState(); hy.phase = 'done'; hy.open = false; hy.down = false; hy.moved = 0; hy.prog = 0;
    if (S.drag && S.drag.mode === 'hyg') S.drag = null;
    fx('ok');
    if (mode === 'final') S.hyg2.done = true; else S.hyg.count = (S.hyg.count || 0) + 1;
    S._hygMode = null;
    syncModals(); paintHud(); paintCta(); paintInst(); paintOverlay();
    toast(mode === 'final' ? '마무리 손위생 완료 ✓' : '손위생 완료 ✓ (' + S.hyg.count + '회)', 'ok');
  }
  function handsHygSVG() {
    var h = '<rect x="0" y="0" width="990" height="605" fill="#e9f4fb"/>' +
      '<path d="M 0 470 C 240 430 520 520 760 470 C 860 448 930 470 990 456 L 990 605 L 0 605 Z" fill="#d6e9f7"/>' +
      '<rect x="60" y="40" width="870" height="530" rx="30" fill="#f6fbfe" stroke="' + OUT + '" stroke-width="3"/>';
    function capsule(x1, y1, x2, y2, w, fill, ow) {
      var sw = w + (ow == null ? 6 : ow);
      return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="' + OUT + '" stroke-width="' + sw + '" stroke-linecap="round" fill="none"/>' +
             '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="' + fill + '" stroke-width="' + w + '" stroke-linecap="round" fill="none"/>';
    }
    function hand(cx, cy, flip, rot) {
      var s = '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + rot + ') scale(' + (flip ? -1 : 1) + ' 1)">';
      s += capsule(-70, -60, 20, -150, 40, C.skin) + capsule(-40, -40, 105, -105, 40, C.skin) + capsule(-6, -10, 140, -40, 40, C.skin) + capsule(20, 26, 150, 30, 40, C.skin) + capsule(-80, 30, -40, 120, 44, C.skin);
      s += '<rect x="-120" y="-110" width="230" height="230" rx="70" fill="' + C.skin + '" stroke="' + OUT + '" stroke-width="3"/>';
      s += '<path d="M -60 -20 C -10 20 60 30 100 10" fill="none" stroke="' + C.skinSh + '" stroke-width="4" stroke-linecap="round" opacity=".8"/>';
      return s + '</g>';
    }
    h += hand(420, 330, false, -24) + hand(585, 300, true, 24);
    var b = [[470, 170, 16], [440, 120, 10], [520, 120, 12], [560, 170, 15], [600, 120, 9], [380, 200, 9], [640, 230, 11], [540, 90, 8], [420, 250, 7], [610, 90, 6]];
    b.forEach(function (x) { h += '<circle cx="' + x[0] + '" cy="' + x[1] + '" r="' + x[2] + '" fill="#ffffff" stroke="#7fb4e8" stroke-width="2.2"/><circle cx="' + (x[0] - x[2] * 0.3) + '" cy="' + (x[1] - x[2] * 0.3) + '" r="' + (x[2] * 0.28) + '" fill="#bfe0f6"/>'; });
    h += '<g transform="translate(820 380)"><rect x="0" y="40" width="86" height="140" rx="18" fill="#ffffff" stroke="' + OUT + '" stroke-width="3"/><rect x="16" y="80" width="54" height="52" rx="8" fill="#dceefc" stroke="#7fa3c2" stroke-width="2.4"/><path d="M 26 40 v-28 h 46 v 20" fill="none" stroke="' + OUT + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="76" cy="24" r="12" fill="#9fd0f5" stroke="' + OUT + '" stroke-width="2.6"/></g>';
    return h;
  }
  function hygHTML() {
    var hy = hygState(); if (!hy) return '';
    var methodName = hy.method === 'soap' ? '물과 비누 6단계 손위생' : '손소독제 6단계 손위생';
    var cur = hy.phase === 'step' ? HYG_STEPS[Math.min(5, hy.step)] : null;
    var h = '<div class="im-cover" id="im-hyg-cover"><div class="im-hygcard">' +
      '<div class="im-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="im-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="im-hyg-body">' +
        '<div class="im-hyg-frame" id="im-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
          '<svg class="im-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="im-hyg-img" id="im-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="im-hyg-ring" id="im-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="im-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="im-hyg-step">' + methodName + '</div><div class="im-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="im-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="im-hyg-cta"><button type="button" data-act="im-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="im-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="im-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="im-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="im-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="im-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="im-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, v = S.vitals, rx = S.rx;
    return '<div class="im-emr" id="im-emr"><div class="im-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="im-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="im-emr-sec"><div class="h">대상자</div>' +
        '<div class="im-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="im-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="im-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="im-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="im-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="im-emr-row"><span>알레르기</span><b>' + esc(p.allergy || '없음') + '</b></div></div>' +
      '<div class="im-emr-sec"><div class="h">활력징후</div><div class="im-emr-vitals">' +
        '<span><em>BP</em>' + esc(v.bp) + '</span><span><em>HR</em>' + esc(v.hr) + '</span><span><em>RR</em>' + esc(v.rr) + '</span><span><em>BT</em>' + esc(v.bt) + '℃</span><span><em>SpO₂</em>' + esc(v.spo2) + '%</span></div></div>' +
      '<div class="im-emr-sec"><div class="h">처방 (약물 · 용량 · 경로 · 시간)</div>' +
        '<div class="im-emr-rx">' + esc(S.rxText) + '</div>' +
        '<div class="im-emr-row" style="margin-top:4px;"><span>약물·용량</span><b>' + esc(rx.drug) + ' (' + rx.mg + 'mg / ' + rx.ml + 'mL)</b></div>' +
        '<div class="im-emr-row"><span>투여 경로</span><b>' + esc(rx.route) + ' · 90° (85~95°)</b></div>' +
        '<div class="im-emr-row"><span>투여 시간</span><b>' + esc(rx.time) + '</b></div>' +
        '<div class="im-emr-row"><span>주사 부위</span><b>둔부 복면(ventrogluteal) V자 방법</b></div></div>' +
      '</div>';
  }
  function recordHTML() {
    var r = S.record, p = S.patient, rx = S.rx;
    var doneN = r.checks.filter(Boolean).length;
    var h = '<div class="im-cover" id="im-rec-cover"><div class="im-record">' +
      '<div class="im-rec-hd"><b>🗒 간호기록지</b><span class="stamp">' + stampText() + '</span><button type="button" class="x im-hyg-hd x" data-act="im-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;">×</button></div>' +
      '<div class="im-rec-body">' +
        '<div class="im-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="im-rec-sec"><div class="lb">수행 기록 <em>자동 기록값을 확인하세요</em></div><div class="im-rec-grid">' +
          '<div class="im-rec-field"><span>약물</span><b>Diclofenac 4mg/2mL (IM)</b></div>' +
          '<div class="im-rec-field"><span>투여 시간</span><b>' + esc(rx.time) + '</b></div>' +
          '<div class="im-rec-field"><span>주사 부위</span><b>둔부 복면 (V자 방법)</b></div>' +
          '<div class="im-rec-field"><span>천자 각도</span><b>90° · 근육층</b></div>' +
          '<div class="im-rec-field"><span>흡인</span><b>혈액 역류 없음</b></div>' +
          '<div class="im-rec-field"><span>주입량</span><b>2.0 mL 천천히</b></div>' +
          '<div class="im-rec-field"><span>발침·지혈</span><b>거즈 압박 · 마사지 안 함</b></div>' +
          '<div class="im-rec-field"><span>폐기물</span><b>손상성 / 의료폐기물 분리</b></div>' +
        '</div></div>' +
        '<div class="im-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RECORD_CHECKS.length + '</em></div><div class="im-rec-checks">';
    RECORD_CHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="im-rec-check' + (on ? ' on' : '') + '" data-act="im-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="im-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="im-rec-resps">';
    RECORD_RESPS.forEach(function (t) { h += '<button type="button" class="im-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="im-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="im-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="im-rec-note" id="im-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="im-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="im-rec-submit"' + (doneN === RECORD_CHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var h = '<div class="im-cover" id="im-res-cover"><div class="im-result">' +
      '<div class="im-res-top">' +
        '<div class="im-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="im-res-title"><div class="k">핵심기본간호술 4.1판 · 평가항목 3</div><h2>03 근육주사</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="im-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="im-res-body">' +
        '<div class="im-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="im-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="im-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="im-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="im-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="im-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      (window.NS_CLINICAL_TIPS ? NS_CLINICAL_TIPS.simResultHTML(3) : '') +
      '<div class="im-res-ft"><button type="button" class="retry" data-act="im-retry">다시 연습하기</button><button type="button" class="exit" data-act="im-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="im-cover im-exitcover" id="im-exitcover"><div class="im-exitcard" role="dialog" aria-modal="true" aria-labelledby="im-exit-title">' +
      '<div class="im-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="im-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="im-exit-actions"><button type="button" class="stay" data-act="im-exit-stay">계속 연습</button><button type="button" class="leave" data-act="im-exit-leave">나가기</button></div>' +
      '</div></div>';
  }
  function syncModals() {
    if (!M) return;
    var h = '';
    if (S.done && S.result) h = resultHTML();
    else if (S.record.open) h = recordHTML();
    else if (S._hygMode) h = hygHTML();
    if (S.emrOpen && !(S.done && S.result)) h += emrHTML();
    if (M.exitAsk) h += exitAskHTML();
    try { M.root.setAttribute('data-emr', S.emrOpen ? '1' : '0'); } catch (eEm) {}
    M.refs.fx.innerHTML = h;
    var __hi = M.refs.fx.querySelector('#im-hyg-img');
    if (__hi) {
      if (__hi.complete && __hi.naturalWidth === 0) { if (__hi.parentNode) __hi.parentNode.classList.add('hyg-img-failed'); }
      __hi.addEventListener('error', function () { if (__hi.parentNode) __hi.parentNode.classList.add('hyg-img-failed'); });
    }
  }

  /* ═══════════════════════════════════════════════════════════════
     단계 전환 · 완료 · 결과
     ═══════════════════════════════════════════════════════════════ */
  function enterStep(i) {
    S.phase = i === 0 ? 'prep' : 'run'; S.stepIdx = i; S.armed = null; S.drag = null; S.emrOpen = false; S.complete = null;
    var id = STEPS[i].id;
    if (id === 'prepare') {
      var p = S.prep2;
      p.sub = p.swabbed ? (p.bubbles > 0 ? 'bubble' : (p.ml >= 1.9 ? 'done' : 'draw')) : (p.checked ? 'swab' : 'check');
      p.lockT = 0; p.holdT = 0;
    }
    if (id === 'site') {
      if (!S.site || !S.site.found || S.site.found.length < 3) S.site = { sub: 'landmark', found: [], pick: null };
      else S.site.sub = 'pick';
    }
    if (id === 'dis') { S.dis = { cov: 0, phase: 'scrub', cells: {}, cellT: {}, dryT: 0, done: false, cur: null }; }
    if (id === 'skinfix') { S.punc.fixed = false; S.skf = { hold: 0 }; }
    if (id === 'puncture') { S.punc.angle = 45; S.punc.depth = 0; S.punc.sub = 'insert'; S.punc.done = false; S.punc.fixed = true; }
    if (id === 'aspirate') { S.punc.angle = 90; S.punc.depth = 0.9; S.punc.done = true; S.asp = { pull: 0, done: false }; }
    if (id === 'inject') { S.punc.angle = 90; S.punc.depth = 0.9; S.inj = { ml: 2.0, injected: 0, done: false, fastAt: 0, sT: 0, sM: 2.0 }; }
    if (id === 'withdraw') { S.punc.angle = 90; S.punc.depth = 0.9; S.inj = { ml: 0, injected: 100, done: true, fastAt: 0 }; S.wd = { out: false, sub: 'pull', pull: 0, press: 0, down: false, rubWarned: false }; }
    if (id === 'record') {
      S.waste = { sorted: { needle: false, swab: false, gloves: false }, wrong: {}, done: false };
      S.hyg2 = { done: false, open: false, step: 0, prog: 0, down: false, phase: 'idle' };
      S.record = { open: false, checks: [false, false, false, false, false, false, false, false, false], resp: '', note: '', submitted: false };
    }
    S.lastStepAt = Date.now();
    paintAll();
  }
  function completeStep(msg) {
    if (!S || S.done || S.complete) return;
    fx('ok');
    var i = curStepIdx();
    if (msg) toast(msg + ' ✓', 'ok');
    S.drag = null;
    if (i >= 10) { openRecord(); return; }
    S.complete = { t: COUNTDOWN_DUR, dur: COUNTDOWN_DUR, next: i + 1, msg: msg || (STEPS[i].tag + ' 완료') };
    paintInst(); paintCta(); paintOverlay();
  }
  function finishCountdown() {
    if (!M || !S || !S.complete) return;
    var c = S.complete; S.complete = null;
    var curId = STEPS[curStepIdx()].id;
    if (curId === 'dis') { S.dis.done = true; S.dis.phase = 'done'; S.dis.cur = null; S.dis.dryT = 0; }
    enterStep(c.next);
  }
  function skipCountdown() { if (S && S.complete) finishCountdown(); }
  function openRecord() { if (S.record.open || S.done) return; S.record.open = true; syncModals(); paintCta(); }
  function finish() {
    if (S.done) return;
    fx('fanfare');
    S.record.submitted = true; S.record.open = false; S.emrOpen = false;
    var elapsed = Math.max(1, Math.floor((Date.now() - S.startAt) / 1000));
    var pass = S.score >= 80;
    var saved = null;
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(3, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(),
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: STEPS[k].tag, ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(3, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__IM2_SESSION = { key: window.__IM2_SESSION.key, S: S };
    M.lastSyrKey = '';
    try { M.refs.toasts.innerHTML = ''; } catch (eT) {}
    ghostHide();
    S.emrOpen = false; S._hygMode = null; S.drag = null; S.armed = null;
    M.guardArmed = true; S._guardArmed = true; pushHistoryGuard();
    paintAll();
  }

  /* ═══════════════════════════════════════════════════════════════
     이벤트 · 인터랙션
     ═══════════════════════════════════════════════════════════════ */
  function bindEvents() {
    M._onResize = function () { syncViewport(); layoutFrame(); };
    window.addEventListener('resize', M._onResize); window.addEventListener('orientationchange', M._onResize);
    if (window.visualViewport && window.visualViewport.addEventListener) {
      window.visualViewport.addEventListener('resize', M._onResize);
      window.visualViewport.addEventListener('scroll', M._onResize);
    }
    M._onDown = onPointerDownRoot; M._onMove = onPointerMoveWin; M._onUp = onPointerUpWin;
    M._onClick = onClickRoot; M._onInput = onInputRoot; M._onKey = onKeyWin;
    M._onPop = onPopStateWin; M._onBeforeUnload = onBeforeUnloadWin;
    window.addEventListener('keydown', M._onKey);
    window.addEventListener('popstate', M._onPop);
    window.addEventListener('beforeunload', M._onBeforeUnload);
    M.root.addEventListener('pointerdown', M._onDown);
    window.addEventListener('pointermove', M._onMove);
    window.addEventListener('pointerup', M._onUp);
    window.addEventListener('pointercancel', M._onUp);
    M.root.addEventListener('click', M._onClick);
    M.root.addEventListener('input', M._onInput);
    M.homeBtn = M.root.querySelector('.im-home');
    M._onHome = function (e) {
      try { e.preventDefault(); e.stopPropagation(); } catch (er) {}
      if (S && S.done && S.result) exitToHome(); else askExitConfirm();
    };
    if (M.homeBtn) M.homeBtn.addEventListener('click', M._onHome);
    M._onScroll = function () { updateTrayInd(); };
    M.refs.tray.addEventListener('scroll', M._onScroll, true);
  }
  function unbindEvents() {
    if (!M) return;
    try {
      window.removeEventListener('resize', M._onResize); window.removeEventListener('orientationchange', M._onResize);
      if (window.visualViewport && window.visualViewport.removeEventListener) {
        window.visualViewport.removeEventListener('resize', M._onResize);
        window.visualViewport.removeEventListener('scroll', M._onResize);
      }
      window.removeEventListener('pointermove', M._onMove); window.removeEventListener('pointerup', M._onUp); window.removeEventListener('pointercancel', M._onUp);
      window.removeEventListener('keydown', M._onKey); window.removeEventListener('popstate', M._onPop); window.removeEventListener('beforeunload', M._onBeforeUnload);
      if (M.homeBtn && M._onHome) M.homeBtn.removeEventListener('click', M._onHome);
      M.root.removeEventListener('pointerdown', M._onDown); M.root.removeEventListener('click', M._onClick); M.root.removeEventListener('input', M._onInput);
      M.refs.tray.removeEventListener('scroll', M._onScroll, true);
    } catch (e) {}
  }
  function onKeyWin(e) {
    if (!S || S.done) return;
    if (e.key === 'Escape' || e.key === 'Esc') {
      if (M && M.exitAsk) { stayInSim(); try { e.preventDefault(); } catch (ee) {} return; }
      if (S.emrOpen) { S.emrOpen = false; syncModals(); try { e.preventDefault(); } catch (er) {} return; }
      if (S._hygMode) { closeHyg(); try { e.preventDefault(); } catch (er2) {} return; }
      if (S.record.open && !S.record.submitted) { S.record.open = false; syncModals(); paintCta(); try { e.preventDefault(); } catch (er3) {} return; }
    }
  }
  function ghostShow(kind, x, y) {
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'im-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
  function toolKind(key) { var id = STEPS[curStepIdx()].id; if (TOOLS[id]) { for (var k = 0; k < TOOLS[id].length; k++) if (TOOLS[id][k].key === key) return TOOLS[id][k].kind; } return trayList(key); }
  function toolName(key) { var id = STEPS[curStepIdx()].id; if (TOOLS[id]) { for (var k = 0; k < TOOLS[id].length; k++) if (TOOLS[id][k].key === key) return TOOLS[id][k].name; } return key; }
  function nudgeTray(key) {
    if (!M || !M.root) return;
    var el = M.root.querySelector(".im-tray-item[data-tool='" + key + "']");
    if (!el) return;
    el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge');
    setTimeout(function () { if (el && el.classList) el.classList.remove('nudge'); }, 680);
  }

  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'im-hyg-cover') { closeHyg(); return; }
    if (t.id === 'im-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.im-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.im-hyg-frame'); var hyR = hyF.getBoundingClientRect();
        if (hygInRing(hy, e.clientX - hyR.left, e.clientY - hyR.top, hyR.width, hyR.height)) {
          if (S.drag && S.drag.mode === 'hyg') { S.drag.lastX = e.clientX; S.drag.lastY = e.clientY; }
          else S.drag = { mode: 'hyg', lastX: e.clientX, lastY: e.clientY };
          hy.down = true;
          try { e.preventDefault(); } catch (er) {}
        } else {
          hy.down = false;
          toast('파란 원(현재 부위) 안을 문지르세요', 'info');
        }
      }
      return;
    }
    if (t.closest && t.closest('#im-fx')) return;
    if (S.complete && t.closest && t.closest('#im-frame')) {
      if (STEPS[curStepIdx()].id === 'dis') toast('아직 자연 건조 중이에요 — ' + Math.max(1, Math.ceil(S.complete.t)) + '초만 기다려 주세요', 'info');
      return;
    }
    var i = curStepIdx(), id = STEPS[i].id;
    /* 2/11 앰플 입구로 주사기 끌어 꽂기 */
    if (id === 'prepare' && S.prep2.sub === 'insert' && t.closest && t.closest('.im-insguide')) {
      S.drag = { mode: 'ins', x0: e.clientX, y0: e.clientY, tx0: S.prep2.tipX, ty0: S.prep2.tipY };
      try { e.preventDefault(); } catch (erIns) {}
      return;
    }
    /* 주사기 피스톤 손잡이 직접 드래그 */
    if (t.closest && t.closest('.im-knob')) {
      if (id === 'prepare' && S.prep2.sub === 'draw' && S.prep2.inserted && S.prep2.lockT <= 0) S.drag = { mode: 'draw', x0: e.clientX, y0: e.clientY, m0: S.prep2.ml };
      else if (id === 'aspirate' && S.asp && !S.asp.done) S.drag = { mode: 'asp', y0: e.clientY, p0: S.asp.pull };
      else if (id === 'inject' && S.inj && !S.inj.done) { S.inj.sT = performance.now(); S.inj.sM = S.inj.ml; S.drag = { mode: 'inj', y0: e.clientY, m0: S.inj.ml, samT: performance.now(), samM: S.inj.ml }; }
      try { e.preventDefault(); } catch (er2) {}
      return;
    }
    /* 10/11 주사기 발침 가이드: armed 전에는 차단 */
    if (id === 'withdraw' && !S.wd.out && t.closest && t.closest('.im-hubguide')) {
      if (S.armed !== 'gauze' && S.armed !== 'swab') { toast('먼저 오른쪽에서 거즈(또는 소독솜)를 선택하세요', 'info'); nudgeTray('gauze'); return; }
      S.drag = { mode: 'pull', y0: e.clientY, x0: e.clientX, p0: S.wd.pull, moved: 0 };
      try { e.preventDefault(); } catch (er3) {}
      return;
    }
    if (t.closest && t.closest('[data-act]')) {
      var tapEl = t.closest('[data-act]');
      if (S && e.pointerType && e.pointerType !== 'mouse') S._tapAct = { el: tapEl, x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
      return;
    }
    var trIt = t.closest && t.closest('.im-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key = trIt.getAttribute('data-tool');
      if (key === 'item' || !key) return;
      if (toolDone(key)) return;
      S.drag = { mode: 'tray', key: key, x0: e.clientX, y0: e.clientY, moved: false, kind: toolKind(key) };
      return;
    }
    if (!t.closest || !t.closest('#im-frame')) return;
    var uv = uvFromClient(e.clientX, e.clientY); if (!uv) return;
    if (id === 'prep' || id === 'verify' || id === 'prepare') return;
    if (id === 'site') return;
    if (id === 'dis') {
      if (S.dis.phase === 'dry' || S.dis.phase === 'done') { if (!S._once['dis-wipe']) { S._once['dis-wipe'] = true; addErr('skill', '건조 중에는 문지르거나 불지 마세요'); } return; }
      if (S.dis.phase !== 'scrub') return;
      if (S.armed !== 'swab') { toast('먼저 오른쪽에서 알코올 솜을 선택하세요', 'info'); nudgeTray('swab'); return; }
      S.drag = { mode: 'scrub' }; scrubAt(uv); return;
    }
    if (id === 'skinfix') {
      S.skf.hold = 0;
      S.drag = { mode: 'finger', cur: [uv.u * FW, uv.v * FH - 24] }; updateLive(); return;
    }
    if (id === 'puncture') {
      if (t.closest && t.closest('.im-card')) return;
      S.drag = { mode: 'pad', x0: e.clientX, y0: e.clientY, a0: S.punc.angle, d0: S.punc.depth, told: false, told2: false };
      return;
    }
    if (id === 'withdraw') {
      var wd = S.wd;
      if (!wd.out) {
        if (S.armed !== 'gauze' && S.armed !== 'swab') { toast('먼저 오른쪽에서 거즈(또는 소독솜)를 선택하세요', 'info'); nudgeTray('gauze'); return; }
        var hubStg = SITE.y + PUNC.s * (205 - 300);
        if (Math.hypot(uv.u * FW - SITE.x, uv.v * FH - hubStg) < 90) S.drag = { mode: 'pull', y0: e.clientY, x0: e.clientX, p0: wd.pull, moved: 0 };
        else toast('주사기 허브(점선 원)를 잡고 위로 끌어 빼세요', 'info');
        return;
      }
      if (wd.sub === 'press') {
        if (Math.hypot(uv.u * FW - SITE.x, uv.v * FH - SITE.y) < 80) { wd.down = true; S.drag = { mode: 'press', x0: e.clientX, y0: e.clientY }; }
        else toast('주사 부위(거즈)를 눌러 압박하세요', 'info');
      }
      return;
    }
    if (id === 'record') {
      if (S.armed) { dropAt(uv, S.armed); }
      return;
    }
  }
  function onPointerMoveWin(e) {
    if (!M || !S) return;
    if (S.drag && S.drag.mode === 'hyg') { hygMove(e.clientX, e.clientY); return; }
    if (!S.drag) return;
    var d = S.drag, uv = uvFromClient(e.clientX, e.clientY);
    var id = STEPS[curStepIdx()].id;
    if (d.mode === 'tray') {
      if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) { d.moved = true; S.armed = d.key; ghostShow(d.kind, e.clientX, e.clientY); paintTray(); paintOverlay(); }
      if (d.moved) ghostShow(d.kind, e.clientX, e.clientY);
      return;
    }
    if (d.mode === 'ins') {
      var fI = frameBox(); if (!fI) return;
      var ksI = FH / fI.h;
      var nx = clamp(d.tx0 + (e.clientX - d.x0) * ksI, 40, 940);
      var ny = clamp(d.ty0 + (e.clientY - d.y0) * ksI, 60, 560);
      if (Math.abs(nx - S.prep2.tipX) > 0.2 || Math.abs(ny - S.prep2.tipY) > 0.2) { S.prep2.tipX = nx; S.prep2.tipY = ny; updateLive(); }
      return;
    }
    if (d.mode === 'draw' || d.mode === 'asp' || d.mode === 'inj') {
      var f0 = frameBox(); if (!f0) return;
      var ksc = FH / f0.h;
      var dy = e.clientY - d.y0;
      if (d.mode === 'draw') {
        /* 뒤집힌 주사기(바늘 위) — 피스톤을 아래로 당기면 흡입 */
        var dv = dy * ksc;
        var mlN = clamp(d.m0 + dv / IM_DRAW_SENS, 0, SPR.maxMl);
        if (Math.abs(mlN - S.prep2.ml) > 0.0005) { S.prep2.ml = Math.round(mlN * 1000) / 1000; updateLive(); if (performance.now() - (S.prep2._fxT || 0) > 260) { S.prep2._fxT = performance.now(); fx('syringe_pull'); } }
        return;
      }
      if (d.mode === 'asp') {
        var dv2 = -dy * ksc;
        var pN = clamp(d.p0 + dv2 / IM_ASP_SENS, 0, 0.9);
        if (Math.abs(pN - S.asp.pull) > 0.0005) { S.asp.pull = Math.round(pN * 1000) / 1000; updateLive(); if (performance.now() - (S.asp._fxT || 0) > 240) { S.asp._fxT = performance.now(); fx('syringe_pull'); } }
        if (S.asp.pull >= ASP_DONE && !S.asp.done) {
          S.asp.pull = ASP_DONE; S.asp.done = true; S.drag = null; fx('syringe_pull');
          toast('흡인 확인 ✓ — 혈액 역류 없음', 'ok');
          completeStep('흡인 확인 완료 — 혈액 역류 없음');
          paintOverlay();
        }
        return;
      }
      if (d.mode === 'inj') {
        var dv3 = dy * ksc;   /* 아래로 밀면 전진 */
        var mlI = clamp(d.m0 - dv3 / IM_INJ_SENS, 0, 2.0);
        var nowT = performance.now();
        /* 속도(과거 샘플 대비) — 80ms 이상 간격일 때만 계산 */
        if (nowT - d.samT >= 120) {
          var dtS = (nowT - d.samT) / 1000;
          var rate = (d.samM - mlI) / dtS;
          d.samT = nowT; d.samM = mlI;
          S.inj.rate = Math.round(rate * 100) / 100; S.inj.dtS = Math.round(dtS * 1000) / 1000;
          if (dtS > 0.9) rate = 0;
          if (rate > INJ_MAX_RATE && d.m0 - mlI > 0.01) {
            S.inj.fastAt = nowT;
            if (!S._once['inj-fast']) addErr('skill', '너무 빨리 밀면 통증이 심해요 — 천천히 주입하세요', 'inj-fast', 2);
            else if (nowT - (S._injToastAt || 0) > 1600) { S._injToastAt = nowT; toast('천천히! 너무 빨리 밀면 통증이 심해요', 'warn'); }
            updateLive();
          }
        }
        if (Math.abs(mlI - S.inj.ml) > 0.0005) {
          if (performance.now() - (S.inj._fxT || 0) > 240) { S.inj._fxT = performance.now(); fx('syringe_push'); }
          S.inj.ml = Math.round(mlI * 1000) / 1000;
          S.inj.injected = Math.round((2.0 - S.inj.ml) / 2.0 * 100);
          updateLive();
        }
        if (S.inj.ml <= 0.02 && !S.inj.done) {
          S.inj.ml = 0; S.inj.injected = 100; S.inj.done = true; S.drag = null; fx('syringe_push');
          completeStep('약물 2.0 mL 천천히 주입 완료');
          paintOverlay(); updateLive();
        }
        return;
      }
    }
    if (d.mode === 'pull') {
      var f1 = frameBox(); if (!f1) return;
      d.moved = Math.hypot(e.clientX - d.x0, e.clientY - d.y0);
      var dStg = (d.y0 - e.clientY) * (FH / f1.h);
      var pl = clamp(d.p0 + dStg / (0.30 * f1.h), 0, 1);
      if (pl !== S.wd.pull) { S.wd.pull = pl; updateLive(); }
      if (pl >= 1) finishPull();
      return;
    }
    if (d.mode === 'press') {
      var mv = Math.hypot(e.clientX - d.x0, e.clientY - d.y0);
      if (mv > 26) {
        if (!S.wd.rubWarned) { S.wd.rubWarned = true; addErr('skill', '주사 후에는 문지르지 말고 가볍게 압박만 하세요 — 마사지는 출혈 위험', 'wd-rub', 2); }
        S.wd.press = 0;
      }
      return;
    }
    if (d.mode === 'pad') {
      var f = frameBox(); if (!f) return;
      var dyp = d.y0 - e.clientY, dxp = e.clientX - d.x0;
      var a = clamp(d.a0 + dyp * 75 / (0.55 * f.h), 30, 100);
      var dd = d.d0 + dxp * 100 / (0.38 * f.w);
      puncSet(a, dd, d);
      return;
    }
    if (d.mode === 'finger') { if (uv) { d.cur = [uv.u * FW, uv.v * FH - 24]; } return; }
    if (d.mode === 'scrub') { if (uv) scrubAt(uv); return; }
  }
  function onPointerUpWin(e) {
    if (!M || !S) return;
    var hy = hygState(); if (hy && hy.down) hy.down = false;
    if (S._tapAct) {
      var ta = S._tapAct; S._tapAct = null;
      if (e.type !== 'pointercancel' && ta.el && ta.el.isConnected && e.pointerId === ta.id && Math.hypot(e.clientX - ta.x, e.clientY - ta.y) < 14 && performance.now() - ta.t < 900) {
        M._lastAct = { el: ta.el, at: performance.now() };
        M._lastTap = { x: e.clientX, y: e.clientY, at: performance.now() };
        M._supClickUntil = performance.now() + 450;
        (function () { var elRef = ta.el; setTimeout(function () { if (M && M._lastAct && M._lastAct.el === elRef) M._lastAct = null; }, 450); })();
        handleAct(ta.el.getAttribute('data-act'), ta.el);
      }
    }
    var d = S.drag; if (!d) return;
    var uv = uvFromClient(e.clientX, e.clientY);
    if (d.mode === 'press') { S.wd.down = false; S.drag = null; return; }
    S.drag = null;
    if (d.mode === 'tray') {
      ghostHide();
      if (d.moved) {
        M._supUntil = performance.now() + 240;
        if (uv && inFrame(uv, 0.03)) dropAt(uv, d.key);
      }
      return;
    }
    if (d.mode === 'ins') {
      if (Math.hypot(S.prep2.tipX - IM_AW.tipX, S.prep2.tipY - IM_AW.tipY) < 46) doImAmpInsert();
      else {
        S.prep2.tipX = IM_REST.x; S.prep2.tipY = IM_REST.y; updateLive();
        toast('앰플 입구(점선 원)까지 주사기를 끌어 꽂으세요', 'info');
      }
      return;
    }
    if (d.mode === 'draw') {
      var p = S.prep2;
      if (p.sub === 'draw' && p.ml >= 1.9 && p.ml <= 2.1) { finishDraw(); }
      else if (p.sub === 'draw' && p.ml > 0) toast('처방 용량은 2.0 mL예요 — 피스톤을 다시 조절하세요', 'info');
      return;
    }
    if (d.mode === 'asp') {
      if (S.asp && !S.asp.done && S.asp.pull > 0.02) toast('조금 더 위로(뒤로) 끌어 흡인하세요', 'info');
      return;
    }
    if (d.mode === 'inj') {
      if (S.inj && !S.inj.done && S.inj.ml > 0.02) toast('피스톤을 아래로 끝까지 천천히 밀어 2.0 mL를 주입하세요', 'info');
      return;
    }
    if (d.mode === 'pull') {
      if (!S.wd.out) {
        if ((d.moved || 0) <= 12) { finishPull(); }
        else if (S.wd.pull > 0.05) toast('위로(↑) 끝까지 끌어 주사기를 빼세요', 'info');
      }
      return;
    }
    if (d.mode === 'finger') {
      var cur = d.cur || fingerTip();
      var nearF = Math.hypot(cur[0] - FINGER_TARGET[0], cur[1] - FINGER_TARGET[1]) < 46;
      if (nearF && (S.skf.hold || 0) >= SKINFIX_HOLD - 0.03) {
        S.punc.fixed = true; updateLive(); completeStep('피부 고정 완료');
      } else if (nearF) { S.skf.hold = 0; toast('피부를 누른 채 ' + SKINFIX_HOLD + '초 유지해 주세요', 'info'); updateLive(); }
      else { S.skf.hold = 0; toast('주사 부위 아래 피부 지점으로 더 가까이 끌어 주세요', 'info'); updateLive(); }
      return;
    }
  }
  function onInputRoot(e) {
    if (e.target && e.target.id === 'im-rec-note') S.record.note = e.target.value;
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'im-exitcover' || (tgtC.classList && tgtC.classList.contains('im-cover')))) return;
    }
    if (e.target && e.target.id === 'im-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#im-emr') && !e.target.closest("[data-act='im-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#im-emr') && !e.target.closest("[data-act='im-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var trIt = e.target.closest && e.target.closest('.im-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key = trIt.getAttribute('data-tool');
      if (key === 'item') {
        var idx = Number(trIt.getAttribute('data-i')); var it = S.items[idx]; if (!it) return;
        if (!it.ok) {
          if (S.prep.wrong.indexOf(idx) < 0) { S.prep.wrong.push(idx); addErr('wrong-item', '불필요한 물품: ' + it.name + ' — 이 처치에 필요하지 않아요', 'prep-' + idx); }
          paintTray(); paintOverlay(); paintCta(); return;
        }
        if (S.prep.selMap[idx]) { delete S.prep.selMap[idx]; S.prep.sel = S.prep.sel.filter(function (x) { return x !== idx; }); fx('tap'); }
        else { if (S.prep.sel.length >= 10) { toast('카트 선반이 가득 찼어요 (최대 10개)', 'info'); return; } S.prep.selMap[idx] = true; S.prep.sel.push(idx); fx('pick'); }
        paintTray(); paintOverlay(); paintCta(); return;
      }
      if (key) {
        if (toolDone(key)) return;
        S.armed = (S.armed === key) ? null : key;
        fx('tap');
        paintTray(); paintInst(); paintOverlay();
        return;
      }
    }
  }
  function handleAct(act, el) {
    var i = curStepIdx(), id = STEPS[i].id;
    if (act === 'im-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'im-exit-stay') { stayInSim(); return; }
    if (act === 'im-exit-leave') { exitToHome(); return; }
    if (act === 'im-count-skip') { skipCountdown(); return; }
    if (S.complete) return;
    if (act === 'im-check-tap') {
      if (id !== 'prepare' || S.prep2.sub !== 'check' || S.prep2.lockT > 0) return;
      S.prep2.checked = true; S.prep2.sub = 'swab'; S.prep2.lockT = 0.8; fx('tap');
      toast('육안 점검 완료 ✓ — 유효기한 2027.06 · 혼탁/이물 없음 · 처방 5R(약물·용량·경로·시간) 확인', 'ok');
      paintScene(); paintOverlay(); paintTray(); paintInst();
      return;
    }
    if (act === 'im-amp-swatch') {
      if (id !== 'prepare' || S.prep2.sub !== 'swab' || S.prep2.lockT > 0) return;
      if (S.armed !== 'swab') { toast('먼저 오른쪽에서 알코올 솜을 선택하세요', 'info'); nudgeTray('swab'); return; }
      S.prep2.swabbed = true; S.prep2.sub = 'snap'; S.prep2.lockT = 0; S.armed = null; fx('swab');
      toast('앰플 목 소독 완료 ✓ — 거즈를 선택해 목을 감싸고 꺾어(스냅) 개봉하세요', 'ok');
      paintScene(); paintOverlay(); paintTray(); paintInst();
      return;
    }
    if (act === 'im-amp-snap') {
      if (id !== 'prepare' || S.prep2.sub !== 'snap' || S.prep2.lockT > 0) return;
      if (S.armed !== 'gauze') { toast('먼저 오른쪽에서 거즈를 선택하세요', 'info'); nudgeTray('gauze'); return; }
      S.prep2.snapped = true; S.prep2.sub = 'filter'; S.armed = null; fx('snap');
      toast('앰플 목 꺾기(스냅) 완료 ✓ — 유리 파편이 생길 수 있어 필터 니들을 장착하세요', 'ok');
      paintScene(); paintOverlay(); paintTray(); paintInst(); updateLive();
      return;
    }
    if (act === 'im-amp-filter') {
      if (id !== 'prepare' || S.prep2.sub !== 'filter' || S.prep2.lockT > 0) return;
      S.prep2.filter = true; S.prep2.sub = 'insert'; fx('click_sharp'); S.prep2.tipX = IM_REST.x; S.prep2.tipY = IM_REST.y; S.prep2.inserted = false; S.prep2.ml = 0;
      toast('필터 니들 장착 ✓ — 주사기를 끌어 앰플 입구에 꽂으세요', 'ok');
      paintScene(); paintOverlay(); paintTray(); paintInst(); updateLive();
      return;
    }
    if (act === 'im-amp-ins-tap') {
      if (id !== 'prepare' || S.prep2.sub !== 'insert') return;
      doImAmpInsert(); return;
    }
    if (act === 'im-amp-replace') {
      if (id !== 'prepare' || S.prep2.sub !== 'replace' || S.prep2.lockT > 0) return;
      S.prep2.needleSwapped = true; S.prep2.sub = 'bubble'; S.prep2.bubbles = 3; S.armed = null; fx('click_sharp');
      toast('일반 주사바늘(IM) 교체 ✓ — 주사기 벽을 톡톡 두드려 기포를 제거하세요', 'ok');
      paintScene(); paintOverlay(); paintTray(); paintInst(); updateLive();
      return;
    }
    if (act === 'im-bubble-tap') {
      if (id !== 'prepare' || S.prep2.sub !== 'bubble' || S.prep2.lockT > 0) return;
      S.prep2.bubbles = Math.max(0, S.prep2.bubbles - 1); fx('tap');
      updateLive();
      if (S.prep2.bubbles > 0) toast('톡! 기포 ' + S.prep2.bubbles + '개 남음', 'info');
      if (S.prep2.bubbles === 0) { completeStep('약물 흡입·필터 니들 교체·기포 제거 완료'); paintOverlay(); }
      else paintOverlay();
      return;
    }
    if (act === 'im-hyg') { openHyg(i === 10 ? 'final' : 'main', el.getAttribute('data-m')); return; }
    if (act === 'im-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'im-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'im-hyg-close') { closeHyg(); return; }
    if (act === 'im-hyg-start') { hygStart(); return; }
    if (act === 'im-match') {
      if (id !== 'verify') return;
      var k = el.getAttribute('data-k'); S.verify.matched[k] = !S.verify.matched[k]; fx('tap');
      if (S.verify.matched[k]) toast('입원팔찌 ↔ EMR 대조 일치 ✓', 'ok');
      paintOverlay(); paintCta(); return;
    }
    if (act === 'im-explain') { S.verify.explained = !S.verify.explained; fx('tap'); paintOverlay(); paintCta(); return; }
    if (act === 'im-prep-done') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      if (S.prep.sel.length < okN) return;
      completeStep('물품 준비 완료'); return;
    }
    if (act === 'im-verify-done') {
      var v = S.verify;
      if (!(v.matched.name && v.matched.reg && v.matched.birth && v.explained)) return;
      if (S.hyg.count < 1) { addErr('hygiene', '환자 접촉 전 손위생을 먼저 수행하세요', 'verify-hyg'); return; }
      completeStep('손위생·대상자 확인 완료');
      return;
    }
    if (act === 'im-lm') {
      if (id !== 'site' || S.site.sub !== 'landmark') return;
      var lk = el.getAttribute('data-k');
      var lm = LMS.filter(function (x) { return x.k === lk; })[0]; if (!lm) return;
      if (S.site.found.indexOf(lk) >= 0) return;
      S.site.found.push(lk); fx('tap'); toast(lm.tip, 'ok');
      if (S.site.found.length >= 3) { S.site.sub = 'pick'; toast('V 삼각형 완성 — 초록 원(안전 부위)을 누르세요', 'ok'); }
      paintScene(); paintOverlay(); paintInst();
      return;
    }
    if (act === 'im-site-safe') {
      if (id !== 'site' || S.site.sub !== 'pick') return;
      S.site.pick = 'ventrogluteal'; toast('둔부 복면(ventrogluteal) 선정 ✓ — 좌골신경·큰 혈관을 피했어요', 'ok');
      completeStep('주사 부위 선정 완료 — 둔부 복면'); return;
    }
    if (act === 'im-site-danger') {
      if (id !== 'site' || S.site.sub !== 'pick') return;
      var dk = el.getAttribute('data-k');
      if (dk === 'sciatic') addErr('site', '좌골신경 주행 부위예요 — 다리 감각·운동 손상 위험! V 삼각형 안쪽을 고르세요', 'site-sciatic', 4);
      else addErr('site', '내측은 큰 혈관·신경에 가까워요 — 바깥 위쪽 V 삼각형 안쪽을 고르세요', 'site-medial', 4);
      return;
    }
    if (act === 'im-pull-tap') {
      if (id !== 'withdraw' || S.wd.out) return;
      if (S.armed !== 'gauze' && S.armed !== 'swab') { toast('먼저 오른쪽에서 거즈(또는 소독솜)를 선택하세요', 'info'); nudgeTray('gauze'); return; }
      finishPull(); return;
    }
    if (act === 'im-final-hyg') { openHyg('final', 'gel'); return; }
    if (act === 'im-open-record') { fx('tap'); openRecord(); return; }
    if (act === 'im-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'im-rec-check') {
      var ci = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.im-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci] = !S.record.checks[ci]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.im-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'im-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.im-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.im-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'im-rec-submit') {
      var doneN = S.record.checks.filter(Boolean).length;
      if (doneN < RECORD_CHECKS.length || !S.record.resp) return;
      finish(); return;
    }
    if (act === 'im-retry') { retry(); return; }
    if (act === 'im-exit') { exitToHome(); return; }
  }

  /* ── 단계별 핵심 상호작용 ── */
  function scrubAt(uv) {
    var d = S.dis; if (d.phase !== 'scrub') return;
    if (S.armed !== 'swab') return;
    d.cur = uv;
    var px = uv.u * FW, py = uv.v * FH, nowT = performance.now();
    for (var k = 0; k < 32; k++) {
      if ((d.cells[k] || 0) >= 2) continue;
      var ang = (k % 16) / 16 * Math.PI * 2, ring = k < 16 ? 27 : 55;
      var cx = SITE.x + Math.cos(ang) * ring, cy = SITE.y + Math.sin(ang) * ring;
      if (Math.hypot(px - cx, py - cy) < 13) {
        if (nowT - (d.cellT[k] || 0) > 300) { d.cells[k] = Math.min(2, (d.cells[k] || 0) + 1); d.cellT[k] = nowT; }
      }
    }
    var n = 0; for (var k2 = 0; k2 < 32; k2++) if ((d.cells[k2] || 0) >= 2) n++;
    d.cov = n / 32;
    if (d.cov >= 0.88) { d.phase = 'dry'; d.dryT = COUNTDOWN_DUR; d.cur = null; completeStep('피부 소독 완료 — 자연 건조'); paintInst(); }
  }
  function puncSet(a, dd, d) {
    var p = S.punc; if (p.sub !== 'insert') return;
    a = clamp(a, 30, 100);
    var okAng = a >= 85 && a <= 95;
    dd = clamp(dd, 0, 1);
    if (!okAng) {
      if (a < 80) {
        if (dd > 0.52) {
          dd = 0.52;
          if (d && !d.told) { d.told = true; toast('각도가 얕아요 — 85~95°로 맞춰야 근육층까지 들어가요', 'warn'); }
          addErr('skill', '근육주사 각도(85~95°)를 맞추지 않아 바늘이 피하층에 머물렀어요', 'p-shallow', 3);
        }
      } else {
        if (dd > 0.1 && d && !d.told2) { d.told2 = true; toast('목표 각도는 85~95°예요 — 90°에 가깝게 맞추세요', 'info'); }
      }
    }
    p.angle = Math.round(a * 10) / 10; p.depth = dd;
    if (okAng && dd >= 0.84) {
      p.sub = 'done'; p.done = true; p.depth = 0.9; fx('drop');
      completeStep('근육층 천자 완료 — 90°'); return;
    }
    updateLive();
  }
  function finishPull() {
    if (!S || S.wd.out) return;
    S.wd.out = true; S.wd.sub = 'press'; S.wd.pull = 1; S.wd.press = 0; S.wd.down = false; S.armed = null; S.drag = null; fx('tap');
    toast('발침 완료 ✓ — 거즈로 주사 부위를 부드럽게 압박하세요', 'ok');
    paintOverlay(); paintTray(); paintInst(); updateLive();
  }
  function dropAt(uv, key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'prepare') {
      if (key === 'swab') {
        if (S.prep2.sub === 'swab' && S.prep2.lockT <= 0 && Math.hypot(uv.u * FW - 322, uv.v * FH - 228) < 80) {
          S.prep2.swabbed = true; S.prep2.sub = 'snap'; S.prep2.lockT = 0; S.armed = null; fx('swab');
          toast('앰플 목 소독 완료 ✓ — 거즈를 선택해 목을 감싸고 꺾어(스냅) 개봉하세요', 'ok');
          paintScene(); paintOverlay(); paintTray(); paintInst();
        } else if (S.prep2.sub === 'swab') toast('앰플 목(점선 원) 위로 알코올 솜을 가져다 놓으세요', 'info');
      } else if (key === 'gauze') {
        if (S.prep2.sub === 'snap' && S.prep2.lockT <= 0 && Math.hypot(uv.u * FW - 322, uv.v * FH - 228) < 80) {
          S.prep2.snapped = true; S.prep2.sub = 'filter'; S.armed = null; fx('snap');
          toast('앰플 목 꺾기(스냅) 완료 ✓ — 유리 파편이 생길 수 있어 필터 니들을 장착하세요', 'ok');
          paintScene(); paintOverlay(); paintTray(); paintInst(); updateLive();
        } else if (S.prep2.sub === 'snap') toast('앰플 목(점선 원) 위로 거즈를 가져다 놓으세요', 'info');
      }
      return;
    }
    if (id === 'dis') {
      if (key === 'swab') {
        if (S.dis.phase === 'dry') { toast('자연 건조 중… 문지르지 마세요', 'info'); return; }
        S.armed = 'swab'; fx('swab');
        toast('소독솜을 잡았어요 — 피부 위를 눌러 원형으로 소독하세요', 'info');
        paintTray(); paintInst();
      }
      return;
    }
    if (id === 'withdraw') {
      if (key === 'gauze' || key === 'swab') {
        S.armed = key;
        toast((key === 'gauze' ? '거즈' : '알코올 솜') + '을 잡았어요 — 주사기 허브를 잡고 위로(↑) 빼세요', 'info');
        paintTray(); paintInst(); paintOverlay();
      }
      return;
    }
    if (id === 'record') {
      var w = S.waste; if (w.sorted[key]) return;
      var inSharps = uv.u < 0.37 && uv.v > 0.17;
      var inMedical = uv.u > 0.62 && uv.u < 0.97 && uv.v > 0.17;
      if (!inSharps && !inMedical) { toast('폐기물함 위로 끌어다 놓으세요', 'info'); return; }
      var expectSharps = key === 'needle';
      if ((expectSharps && inSharps) || (!expectSharps && inMedical)) {
        w.sorted[key] = true; S.armed = null; fx('waste');
        toast(toolName(key) + ' → ' + (inSharps ? '손상성 폐기물함' : '의료폐기물함') + ' ✓', 'ok');
        var all = w.sorted.needle && w.sorted.swab && w.sorted.gloves;
        if (all) { w.done = true; toast('분리배출 완료 — 마무리 손위생을 수행하세요', 'ok'); }
        paintScene(); paintOverlay(); paintTray(); paintCta(); paintInst();
      } else {
        addErr('waste', expectSharps ? '주사기·바늘은 손상성 폐기물함에, 뚜껑을 씌우지 말고 버리세요' : '소독솜·거즈·장갑은 의료폐기물함에 버리세요', 'waste-' + key);
      }
      return;
    }
  }

  /* ═══════════════════════════════════════════════════════════════
     디버그 · 외부 API
     ═══════════════════════════════════════════════════════════════ */
  function debugInfo() {
    if (!S) return null;
    var i = curStepIdx();
    var hyAct = S._hygMode === 'final' ? S.hyg2 : S.hyg;
    return {
      engine: 'imsim2', version: VERSION, id: 3, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: STEPS[i].tag,
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hyg.count > 0, count: S.hyg.count, open: hyAct.open, phase: hyAct.phase, step: hyAct.step, prog: hyAct.prog, moved: hyAct.moved || 0, need: hyAct.need || 0, method: hyAct.method || S.hyg.method || null, mode: S._hygMode || null },
      hyg2: { done: S.hyg2.done },
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      verify: { matched: Object.assign({}, S.verify.matched), explained: S.verify.explained },
      prep2: { sub: S.prep2.sub, checked: !!S.prep2.checked, swabbed: !!S.prep2.swabbed, snapped: !!S.prep2.snapped, filter: !!S.prep2.filter, needleSwapped: !!S.prep2.needleSwapped, inserted: !!S.prep2.inserted, tipX: Math.round(S.prep2.tipX * 10) / 10, tipY: Math.round(S.prep2.tipY * 10) / 10, ml: S.prep2.ml, bubbles: S.prep2.bubbles, lockT: S.prep2.lockT || 0, holdT: S.prep2.holdT || 0 },
      site: { sub: S.site.sub, found: S.site.found.slice(), pick: S.site.pick },
      dis: { cov: S.dis.cov, phase: S.dis.phase, done: S.dis.done, dryT: S.dis.dryT },
      punc: { angle: S.punc.angle, depth: S.punc.depth, sub: S.punc.sub, fixed: S.punc.fixed, done: S.punc.done },
      asp: { pull: S.asp ? S.asp.pull : 0, done: !!(S.asp && S.asp.done) },
      inj: { ml: S.inj ? S.inj.ml : 2.0, injected: S.inj ? S.inj.injected : 0, done: !!(S.inj && S.inj.done), rate: S.inj ? (S.inj.rate || 0) : 0, dtS: S.inj ? (S.inj.dtS || 0) : 0 },
      wd: { out: !!(S.wd && S.wd.out), sub: S.wd ? S.wd.sub : 'pull', pull: S.wd ? S.wd.pull : 0, press: S.wd ? (S.wd.press || 0) : 0, rubWarned: !!(S.wd && S.wd.rubWarned) },
      skf: { hold: S.skf ? (S.skf.hold || 0) : 0 },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      waste: { sorted: Object.assign({}, S.waste.sorted), done: S.waste.done },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, resp: S.record.resp, submitted: S.record.submitted },
      armed: S.armed, patient: S.patient, vitals: S.vitals, rx: S.rx,
      html: S.record.open ? 'record' : S._hygMode ? 'hyg' : S.done ? 'result' : null
    };
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygMode = null; S.emrOpen = false; S.armed = null; S.drag = null; S.complete = null;
    /* 단계 상태 전면 초기화(jump(0) 뒤 정상 완주해도 이전 단계 상태가 남지 않도록) */
    S.prep2 = { sub: 'check', checked: false, swabbed: false, snapped: false, filter: false, needleSwapped: false, inserted: false, tipX: IM_REST.x, tipY: IM_REST.y, ml: 0, bubbles: 0, lockT: 0, holdT: 0 };
    S.hyg = { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] };
    S.hyg2 = { done: false, open: false, step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, phase: 'idle' };
    S.verify = { matched: { name: false, reg: false, birth: false }, explained: false };
    S.site = { sub: 'landmark', found: [], pick: null };
    S.dis = { cov: 0, phase: 'scrub', cells: {}, cellT: {}, dryT: 0, done: false, cur: null };
    S.skf = { hold: 0 };
    S.punc = { angle: 45, depth: 0, sub: 'insert', fixed: false, done: false };
    S.asp = { pull: 0, done: false };
    S.inj = { ml: 2.0, injected: 0, done: false, fastAt: 0, sT: 0, sM: 2.0 };
    S.wd = { out: false, sub: 'pull', pull: 0, press: 0, down: false, rubWarned: false };
    S.waste = { sorted: { needle: false, swab: false, gloves: false }, wrong: {}, done: false };
    S.record = { open: false, checks: [false, false, false, false, false, false, false, false, false], resp: '', note: '', submitted: false };
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.phase = 'prep'; S.stepIdx = 0; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < 10) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    S.phase = 'run';
    S.prep2 = { sub: 'check', checked: i >= 2, swabbed: i >= 2, snapped: i >= 2, filter: false, needleSwapped: i >= 2, inserted: i >= 2, tipX: IM_AW.tipX, tipY: IM_AW.tipY, ml: i >= 2 ? 2.0 : 0, bubbles: 0, lockT: 0, holdT: 0 };
    S.hyg.count = i >= 3 ? Math.max(1, S.hyg.count || 0) : 0; S.hyg.open = false; S.hyg.phase = 'idle';
    S.verify.matched = { name: i >= 3, reg: i >= 3, birth: i >= 3 }; S.verify.explained = i >= 3;
    S.site = { sub: i >= 4 ? 'pick' : 'landmark', found: i >= 4 ? LMS.map(function (l) { return l.k; }) : [], pick: i >= 5 ? 'ventrogluteal' : null };
    if (i >= 5) { S.dis = { cov: 1, phase: 'done', cells: {}, cellT: {}, dryT: 0, done: true, cur: null }; for (var k = 0; k < 32; k++) S.dis.cells[k] = 2; }
    else S.dis = { cov: 0, phase: 'scrub', cells: {}, cellT: {}, dryT: 0, done: false, cur: null };
    S.punc.fixed = i >= 6;
    S.punc.angle = i >= 7 ? 90 : 45; S.punc.depth = i >= 7 ? 0.9 : 0; S.punc.sub = i >= 7 ? 'done' : 'insert'; S.punc.done = i >= 7;
    S.asp = i >= 8 ? { pull: ASP_DONE, done: true } : { pull: 0, done: false };
    S.inj = i >= 9 ? { ml: 0, injected: 100, done: true, fastAt: 0, sT: 0, sM: 0 } : { ml: 2.0, injected: 0, done: false, fastAt: 0, sT: 0, sM: 2.0 };
    S.wd = i >= 10 ? { out: true, sub: 'done', pull: 1, press: PRESS_HOLD, down: false, rubWarned: false } : { out: false, sub: 'pull', pull: 0, press: 0, down: false, rubWarned: false };
    S.skf = { hold: 0 };
    enterStep(i);
    paintAll();
  }

  window.NS_IMSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 3; } catch (e) { return true; }
    },
    active: function () { return !!M && !M.dead; },
    mount: mount, unmount: unmount,
    debugInfo: debugInfo, jump: jump,
    api: { state: function () { return S; }, open: function (mode) { openHyg(mode || 'main', 'gel'); }, finishToRecord: function () { if (!S || S.done) return; S.waste.sorted = { needle: true, swab: true, gloves: true }; S.waste.done = true; S.hyg2.done = true; paintAll(); openRecord(); } }
  };
})();
