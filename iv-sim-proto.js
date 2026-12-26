/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.6.5 — 06번 정맥 수액 주입 「2D 벡터 황금 엔진」(NS_IVSIM)
   ─ IMG_0318 레퍼런스: 100% 통일된 깔끔한 2D 선·셀 셰이딩 SVG 화풍
   ─ 상단 1줄 미니멀 HUD · 11단계 파란 진행 바(X/11) · 1줄 안내 바
   ─ 메인 팔 무대 직접 조작(왼손 검지 피부 고정 + 오른손 패드 ↕ 각도 · → 넣기)
   ─ 좌상단 '옆에서 본 모습' 실시간 단면 인셋 · 11단계 풀 시퀀스
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var VERSION = '2.37.0';
  /* v2.37.0 — 전 술기 공용 효과음(NS_SFX) 래퍼: 미지원/차단 환경에서도 조용히 무시 */
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  /* v2.6.5 — 전체 호흡·조작 페이싱 상수 */
  var COUNTDOWN_DUR = 3.0;      /* 단계 완료 후 3초 카운트다운 → 자동 전환 */
  var SUB_LOCK = 0.9;           /* 소단계(2/11·8/11) 완료 직후 0.9초 확인 여유 */
  var SKINFIX_HOLD = 0.8;       /* 6/11 피부 고정 유지 시간(초) */
  var RATE_HOLD = 2.5;          /* 10/11 점적 안정화 유지 시간(초) */
  var THREAD_ADV_SCENE = 38;    /* 8/11 카테터 전진 시각 이동(무대 px, 정맥 점선 방향) */
  var THREAD_VEIN_DEG = -7;     /* 요측피정맥 점선 접선 방향(도) */
  var THREAD_ADV_DRAG = 100;    /* 8/11 허브 전진에 필요한 드래그(client px) */
  var THREAD_PULL_DRAG = 100;   /* 8/11 탐침 빼기 드래그(client px) */
  var THREAD_PULL_SCENE = 118;  /* 8/11 탐침이 빠져나오는 시각 이동(무대 px) */
  var OUT = '#3d5666', OUT2 = '#2c4658';
  var C = {
    skin: '#f8d7c2', skinSh: '#ecb59d', skinHi: '#fdece1', nail: '#fce9dc',
    vein: '#8fa5bf', veinDk: '#6f86a4', veinHi: '#d3e0ec',
    blue: '#3d8fd6', blueDk: '#22598f', blueL: '#9fd0f5', bluePale: '#dceefc', blueDeep: '#1b4c7c',
    red: '#cf3d43', redDk: '#9c252c', redL: '#f3b9b6',
    drape: '#e3f1fa', drapeSh: '#c9e1f2', white: '#ffffff', grey: '#e9f0f5', line: '#c9dbe9',
    teal: '#128f84', amber: '#e0a04a', amberDk: '#b9741f'
  };
  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'prepare', tag: '수액 준비' },
    { id: 'verify', tag: '손위생·환자 확인' },
    { id: 'tour', tag: '지혈대 결찰·정맥 선정' },
    { id: 'dis', tag: '피부 소독·건조' },
    { id: 'skinfix', tag: '피부 고정' },
    { id: 'puncture', tag: '정맥 천자' },
    { id: 'thread', tag: '지혈대 해제·카테터 전진' },
    { id: 'secure', tag: '수액 연결·고정' },
    { id: 'rate', tag: '점적속도 조절' },
    { id: 'record', tag: '폐기물 분리·간호기록' }
  ];
  var RECORD_CHECKS = [
    '의료진·환자 확인 후 손위생을 수행했다',
    '처방(5% DW 500 mL, 8시간, 20 gtt/mL)을 확인하고 수액백 라벨을 부착했다',
    '수액세트를 연결하고 점적통 1/3~1/2 채우기·프라이밍 후 클램프를 잠갔다',
    '지혈대를 손목 위 12~15 cm에 적용하고 요측피정맥을 선정했다',
    '소독솜으로 중심→바깥 원형 소독 후 자연 건조했고, 왼손으로 피부를 고정했다',
    '15~30°로 천자해 역혈을 확인한 뒤 각도를 낮춰 2~3 mm 전진, 지혈대를 먼저 풀고 카테터를 전진했다',
    '수액세트를 연결하고 투명 필름 드레싱·부위 라벨을 부착했다',
    '처방 점적속도(21 gtt/min)로 조절하고 부종·침윤이 없음을 확인했다',
    '날카로운 바늘은 손상성 폐기물함, 소독솜·장갑은 의료폐기물함에 분리배출하고 마무리 손위생을 했다'
  ];
  var RECORD_RESPS = ['이상 반응 없음', '주입 부위 경미한 통증 호소', '주입 부위 부종·발적 관찰', '어지럼·오한 호소'];

  /* ── 기하 상수 (무대 좌표 990×605) ── */
  var WRIST_X = 460, ELBOW_X = 900, CM_PX = 14.67;           /* 일러스트 기준: 손목 주름 460px, 1cm = 14.67px (12~15cm = 636~680) */
  var SITE = { u: 560, v: 302 };                             /* 일러스트 요측피정맥 위 천자 부위 */
  var VEINS = [
    { key: 'cephalic', label: '요측피정맥', short: '요측피정맥', pt: [560, 302], ok: true,
      d: 'M 468,320 C 500,313 530,306 560,302 C 600,297 640,292 690,294 C 730,297 762,302 800,290 C 840,279 880,264 940,250' },
    { key: 'cubital', label: '팔오금 정중주피정맥', short: '정중주피정맥', pt: [784, 338], ok: false,
      d: 'M 742,300 C 756,314 768,326 784,338 C 806,354 826,372 846,394' },
    { key: 'basilic', label: '척측피정맥', short: '척측피정맥', pt: [620, 381], ok: false,
      d: 'M 470,418 C 520,404 570,388 620,381 C 660,376 700,380 742,376 C 780,372 810,360 846,394' },
    { key: 'wrist', label: '손목 부근 정맥', short: '손목 정맥', pt: [445, 402], ok: false,
      d: 'M 420,394 C 432,398 442,402 452,410' }
  ];
  var HYG_STEPS = [
    { n: '손바닥', d: '손바닥과 손바닥을 마주 대고 문지릅니다', s: '손바닥 → 손바닥', cx: 0.40, cy: 0.54 },
    { n: '손등', d: '손바닥으로 반대편 손등을 감싸 문지릅니다', s: '손등 → 손바닥', cx: 0.56, cy: 0.50 },
    { n: '손가락 사이', d: '손가락을 깍지 끼어 손가락 사이를 문지릅니다', s: '손가락 사이', cx: 0.44, cy: 0.42 },
    { n: '손가락 관절', d: '손가락 관절을 반대편 손바닥에 대고 문지릅니다', s: '손가락 관절', cx: 0.50, cy: 0.62 },
    { n: '엄지손가락', d: '엄지손가락을 감싸 쥐고 회전하며 문지릅니다', s: '엄지손가락', cx: 0.30, cy: 0.48 },
    { n: '손끝·손목', d: '반대편 손바닥에 손끝을 대고 회전한 뒤 손목까지 문지릅니다', s: '손끝 → 손목', cx: 0.55, cy: 0.72 }
  ];

  /* ── SVG 아이콘 (48×48, 통일 외곽선) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'ivbag': return '<svg viewBox="0 0 48 48"><path d="M20 8 h8 v5 h-8 z" ' + f('#e3f0fb') + o + '/><path d="M13 13 h22 a5 5 0 0 1 5 5 v17 a5 5 0 0 1 -5 5 h-22 a5 5 0 0 1 -5 -5 v-17 a5 5 0 0 1 5 -5 z" ' + f('#ffffff') + o + '/><path d="M8 26 h32 v9 a5 5 0 0 1 -5 5 h-22 a5 5 0 0 1 -5 -5 z" ' + f('#bfe0f6') + o + '/><path d="M15 18 h18 M15 22 h12" stroke="#7fa3c2" stroke-width="2" stroke-linecap="round"/><path d="M24 40 v4" ' + o + '/><rect x="17" y="15" width="14" height="7" rx="2" ' + f('#ffffff') + ' stroke="#7fa3c2" stroke-width="1.8"/></svg>';
      case 'catheter': return '<svg viewBox="0 0 48 48"><path d="M24 40 L44 14" stroke="#b7c7d2" stroke-width="4" stroke-linecap="round"/><path d="M24 40 L44 14" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round"/><path d="M12 20 L26 26 L22 34 L10 32 Z" ' + f('#5ea8e8') + o + '/><path d="M8 24 L18 22 L20 30 L10 32 Z" ' + f('#3d8fd6') + o + '/><path d="M26 30 L32 22 L36 24 L30 32 Z" ' + f('#8ec6f2') + o + '/><path d="M14 26 L40 16" stroke="#22598f" stroke-width="2" stroke-linecap="round" opacity=".5"/></svg>';
      case 'tubing': return '<svg viewBox="0 0 48 48"><path d="M10 8 h12 a4 4 0 0 1 4 4 v6 h-6 v-5 h-10 z" ' + f('#ffffff') + o + '/><path d="M17 18 h6 v8 a6 6 0 0 1 -6 0 z" ' + f('#dceefc') + o + '/><path d="M20 26 C 20 34 34 32 34 40" fill="none" stroke="' + OUT + '" stroke-width="2.6" stroke-linecap="round"/><path d="M20 26 C 20 34 34 32 34 40" fill="none" stroke="#8ec6f2" stroke-width="1.4" stroke-linecap="round"/><rect x="11" y="29" width="7" height="10" rx="2" ' + f('#5ea8e8') + o + '/></svg>';
      case 'swab': return '<svg viewBox="0 0 48 48"><rect x="22" y="20" width="4" height="20" rx="2" ' + f('#ffffff') + o + '/><circle cx="15" cy="16" r="5" ' + f('#ffffff') + o + '/><circle cx="24" cy="11" r="6" ' + f('#ffffff') + o + '/><circle cx="17" cy="8" r="4.6" ' + f('#f2f7fb') + o + '/><circle cx="32" cy="15" r="5.4" ' + f('#ffffff') + o + '/><circle cx="23" cy="19" r="5" ' + f('#f2f7fb') + o + '/></svg>';
      case 'bottle': return '<svg viewBox="0 0 48 48"><rect x="18" y="6" width="12" height="7" rx="2" ' + f('#cfe3f5') + o + '/><path d="M15 16 a6 6 0 0 1 4 -3 h10 a6 6 0 0 1 4 3 v22 a4 4 0 0 1 -4 4 h-10 a4 4 0 0 1 -4 -4 z" ' + f('#ffffff') + o + '/><rect x="17" y="24" width="14" height="10" rx="2" ' + f('#dceefc') + o + '/><path d="M20 26 v6 M24 26 v6 M28 26 v6" stroke="#7fa3c2" stroke-width="1.6"/></svg>';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="17" y="18" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="23" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 18 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/><path d="M24 34 c-1.6 -2.4 -1.6 -3.4 0 -5 c1.6 1.6 1.6 2.6 0 5 z" ' + f('#5ea8e8') + ' stroke="none"/></svg>';
      case 'tourniquet': return '<svg viewBox="0 0 48 48"><rect x="9" y="15" width="30" height="9" rx="4.5" ' + f('#5ea8e8') + o + '/><rect x="9" y="25" width="30" height="9" rx="4.5" ' + f('#3d8fd6') + o + '/><path d="M15 19.5 h18 M15 29.5 h18" stroke="#cfe7fb" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'dressing': return '<svg viewBox="0 0 48 48"><rect x="8" y="10" width="32" height="28" rx="5" ' + f('#e8f5fd') + o + '/><path d="M14 16 l10 -2 M30 30 l6 -1" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/><rect x="15" y="16" width="18" height="16" rx="3" fill="none" stroke="#9cc8ea" stroke-width="1.8" stroke-dasharray="3 3"/></svg>';
      case 'card': return '<svg viewBox="0 0 48 48"><rect x="8" y="10" width="32" height="28" rx="4" ' + f('#ffffff') + o + '/><rect x="8" y="10" width="32" height="8" rx="4" ' + f('#dceefc') + o + '/><path d="M14 24 h20 M14 29 h14" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/><path d="M14 34 h9" stroke="#b7c9d6" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'basin': return '<svg viewBox="0 0 48 48"><path d="M6 18 C 10 32 16 38 24 38 C 32 38 38 32 42 18 C 34 22 14 22 6 18 Z" ' + f('#e8f0f6') + o + '/><path d="M6 18 C 14 14 34 14 42 18" fill="none" ' + o + '/></svg>';
      case 'o2': return '<svg viewBox="0 0 48 48"><path d="M10 30 C 16 22 20 20 24 20 C 28 20 32 22 38 30" fill="none" ' + o + '/><path d="M20 20 v-7 M28 20 v-7" ' + o + '/><path d="M14 34 C 20 40 28 40 34 34" fill="none" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'aed': return '<svg viewBox="0 0 48 48"><rect x="9" y="12" width="30" height="26" rx="5" ' + f('#ffe3e6') + o + '/><path d="M25 17 l-6 9 h5 l-2 8 7 -10 h-5 z" ' + f('#e05a6a') + ' stroke="' + OUT + '" stroke-width="1.8" stroke-linejoin="round"/></svg>';
      case 'razor': return '<svg viewBox="0 0 48 48"><rect x="8" y="22" width="24" height="9" rx="3" ' + f('#dceefc') + o + '/><path d="M32 26 h10 M34 22 v8" ' + o + '/></svg>';
      case 'pulse': return '<svg viewBox="0 0 48 48"><rect x="14" y="8" width="20" height="24" rx="6" ' + f('#ffffff') + o + '/><path d="M18 24 l3 -5 l3 6 l3 -4" fill="none" stroke="#3d8fd6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 36 c0 4 -2 5 -2 2 M26 36 c0 4 2 5 2 2" fill="none" stroke="#7fa3c2" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'gloves': return '<svg viewBox="0 0 48 48"><path d="M17 40 v-12 l-4 -8 a2.4 2.4 0 0 1 4.4 -1.8 l3.6 6 v-14 a2.4 2.4 0 0 1 4.8 0 v11 v-13 a2.4 2.4 0 0 1 4.8 0 v13 v-9 a2.4 2.4 0 0 1 4.8 0 v11 l2 -3 a2.2 2.2 0 0 1 4 2 l-5 9 v9 z" ' + f('#e3f1fb') + o + '/></svg>';
      case 'tissue': return '<svg viewBox="0 0 48 48"><rect x="9" y="22" width="30" height="16" rx="3" ' + f('#eaf3fa') + o + '/><path d="M20 22 c0 -8 2 -10 6 -12 c1 4 0 8 -2 12" ' + f('#ffffff') + o + '/></svg>';
      case 'cup': return '<svg viewBox="0 0 48 48"><path d="M14 14 h20 l-3 26 h-14 z" ' + f('#eaf5fd') + o + '/><path d="M16 28 h16 l-1.4 12 h-13.2 z" ' + f('#bfe0f6') + ' stroke="none"/><path d="M14 14 h20 l-3 26 h-14 z" fill="none" ' + o + '/></svg>';
      default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    if (/카테터|캐뉼라\(22|22G|24G/.test(name)) return 'catheter';
    if (/수액백 라벨|부위 라벨|투약카드|라벨/.test(name)) return 'card';
    if (/수액세트|튜빙/.test(name)) return 'tubing';
    if (/수액백|DW|N\/S|생리식염|포도당/.test(name)) return 'ivbag';
    if (/소독솜/.test(name)) return 'swab';
    if (/손소독제/.test(name)) return 'gelbottle';
    if (/지혈대/.test(name)) return 'tourniquet';
    if (/드레싱|필름|거즈/.test(name)) return 'dressing';
    if (/곡반|신장/ .test(name)) return 'basin';
    if (/기도기|OPA|비강|캐뉼라|산소|마스크/.test(name)) return 'o2';
    if (/AED/.test(name)) return 'aed';
    if (/제모/.test(name)) return 'razor';
    if (/Pulse|oxi/i.test(name)) return 'pulse';
    if (/장갑/.test(name)) return 'gloves';
    if (/휴지/.test(name)) return 'tissue';
    if (/컵|음료|물/.test(name)) return 'cup';
    if (/주사바늘|스타일렛|바늘/.test(name)) return 'catheter';
    return 'box';
  }
  function trayList(forTool) { /* 트레이 도구 아이콘 */
    if (forTool === 'needle') return 'catheter';
    if (forTool === 'gloves') return 'gloves';
    if (forTool === 'swab') return 'swab';
    if (forTool === 'label') return 'card';
    if (forTool === 'dressing') return 'dressing';
    if (forTool === 'tubing') return 'tubing';
    if (forTool === 'tourniquet') return 'tourniquet';
    return 'box';
  }

  /* ── 유틸 ── */
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function mmss(sec) { sec = Math.max(0, Math.floor(sec)); return pad2(Math.floor(sec / 60)) + ':' + pad2(sec % 60); }
  function nowHHMM() { var d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function stampText() { var d = new Date(); return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }

  /* ═══════════════════════════════════════════════════════════════
     상태 · 세션
     ═══════════════════════════════════════════════════════════════ */
  var S = null, M = null;

  function defaultPatient(rxText) {
    var p = { name: '강OO', sex: '여', age: 52, regNo: '20240618', birth: '1974-04-02', room: '내과 3병동 302호', dx: '급성 위장염 · 탈수', allergy: '없음' };
    var m = /^([가-힣]{1,3})\(([남여])\/(\d+)\)\s*([^.]*)\.?/.exec(rxText || '');
    if (m) { p.name = m[1]; p.sex = m[2]; p.age = Number(m[3]); if (m[4]) p.dx = m[4].trim(); }
    return p;
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '강OO(여/52) 급성 위장염·탈수. 5% DW 500mL IV 10:00~18:00(8시간), 20gtt/mL 수액세트.';
    var pt = defaultPatient(rxText);
    if (boot && boot.patient) {
      Object.keys(boot.patient).forEach(function (k) { if (boot.patient[k] != null && boot.patient[k] !== '') pt[k] = boot.patient[k]; });
    }
    var items = ((boot && boot.items) || []).map(function (it, i) { return { i: i, name: it.name, ok: !!it.ok, icon: kindOf(it.name) }; });
    var st = {
      id: 6, name: '06 정맥 수액 주입', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 600, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }),
      tempId: 'tmp-' + Math.random().toString(36).slice(2, 8),
      patient: pt, rxText: rxText,
      vitals: (boot && boot.vitals) || { bp: '106/68', hr: '98', rr: '20', bt: '37.8', spo2: '98' },
      rx: { fluid: '5% DW 500 mL', vol: 500, hrs: 8, fac: 20, start: '10:00', end: '18:00', rangeText: '10:00 ~ 18:00 (8시간)', targetGtt: 21, lo: 20, hi: 22 },
      items: items,
      prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false,
      hyg: { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] },
      hyg2: { done: false, open: false, step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, phase: 'idle' },
      verify: { matched: { name: false, reg: false, birth: false }, explained: false, explainN: 0 },
      prep2: { sub: 'check', checked: false, label: false, spiked: false, level: 0, filling: false, clampOpen: false, prime: 0, priming: false, closed: false, overPen: false, openPen: false, lockT: 0 },
      tour: { placed: false, cm: 0, dragging: false, vein: null, released: false },
      dis: { cov: 0, phase: 'idle', cells: {}, cellT: {}, dryT: 0, done: false, swipes: 0, wipingPen: false },
      punc: { angle: 45, depth: 0, sub: 'insert', flash: false, fixed: false, dragMode: null, done: false },
      thread: { sub: 't0', released: false, threaded: false, needleOut: false, adv: 0, pull: 0, lockT: 0 },
      skf: { hold: 0 }, complete: null,
      secure: { conn: false, dressing: false, smooth: 0, label: false, wiping: false, wipePen: false, dragging: null },
      rate: { gtt: 0, holdT: 0, done: false, dropAcc: 0, siteChecked: false, drag: false, y0: 0, g0: 0 },
      waste: { sorted: { needle: false, swab: false, gloves: false }, wrong: {}, done: false },
      record: { open: false, checks: [], resp: '', note: '', submitted: false },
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
    /* v2.6.2 — 3/11 대조 단계에서는 토스트를 하나만 표시(여러 개가 쌓여 카드·EMR과 겹치지 않게) */
    try { if (STEPS[curStepIdx()].id === 'verify' && M.refs.toasts.children.length) M.refs.toasts.innerHTML = ''; } catch (eT) {}
    var d = document.createElement('div'); d.className = 'v2-toast ' + (kind || ''); d.textContent = text;
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 3) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     2D 벡터 씬 빌더 (990×605, 모든 파츠 동일 외곽선·색면)
     ═══════════════════════════════════════════════════════════════ */
  function svgDefs() {
    return '<defs>' +
      '<linearGradient id="v2TourG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7fbcf0"/><stop offset=".45" stop-color="#3d8fd6"/><stop offset="1" stop-color="#2b6aa8"/></linearGradient>' +
      '<linearGradient id="v2BagG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#eef8ff"/><stop offset="1" stop-color="#cfe9fb"/></linearGradient>' +
      '<linearGradient id="v2TubeG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset="1" stop-color="#9fd0f5" stop-opacity=".85"/></linearGradient>' +
      '<linearGradient id="v2RedG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f3b9b6"/><stop offset=".4" stop-color="#cf3d43"/><stop offset="1" stop-color="#9c252c"/></linearGradient>' +
      '<linearGradient id="v2SkinG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe3d3"/><stop offset=".55" stop-color="#f8d7c2"/><stop offset="1" stop-color="#eebba3"/></linearGradient>' +
      '<linearGradient id="v2GlassG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset=".3" stop-color="#ffffff" stop-opacity=".06"/><stop offset=".75" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#ffffff" stop-opacity=".45"/></linearGradient>' +
      '<pattern id="v2Stripes" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="#f3b34a"/><rect width="7" height="14" fill="#e59a2c"/></pattern>' +
      '<clipPath id="v2ChamberClip"><rect x="305" y="383" width="36" height="66" rx="7"/></clipPath>' +
      '<clipPath id="v2BagClip"><rect x="92" y="58" width="140" height="216" rx="20"/></clipPath>' +
      '<clipPath id="v2CathClip"><rect x="-460" y="-190" width="460" height="380"/></clipPath>' +
      '</defs>';
  }
  function capsule(x1, y1, x2, y2, w, fill, ow) {
    var sw = w + (ow == null ? 6 : ow);
    return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="' + OUT + '" stroke-width="' + sw + '" stroke-linecap="round" fill="none"/>' +
           '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="' + fill + '" stroke-width="' + w + '" stroke-linecap="round" fill="none"/>';
  }
  var ASSET = 'assets/iv/';
  function bgDrape() {
    return '<image href="' + ASSET + 'arm_scene.webp" x="0" y="0" width="990" height="605" preserveAspectRatio="none"/>';
  }
  function img(href, x, y, w, h) {
    return '<image href="' + ASSET + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function tourniquetInner(tx) {
    /* 투명 배경 지혈대 일러스트(70×363 logical) — 팔 위에 세로로 걸침 */
    return img('tourniquet_vec.webp', tx - 35, 160, 70, 363);
  }
  function armScene(o) {
    o = o || {};
    var h = '';
    h += '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>';
    h += img('arm_scene.webp', 0, 0, 990, 605);
    if (o.highlightVein) {
      var hv = VEINS.filter(function (v) { return v.key === o.highlightVein; })[0];
      if (hv) h += '<path d="' + hv.d + '" fill="none" stroke="#ffffff" stroke-width="13" stroke-linecap="round" opacity=".5"/><path d="' + hv.d + '" fill="none" stroke="#2f79bf" stroke-width="4" stroke-dasharray="11 9" stroke-linecap="round"/>';
    }
    h += wristbandSVG();
    h += '<g id="v2-tourg"></g>';
    h += '<g id="v2-dressingg"></g>'; /* v2.6.3 — 투명 필름 드레싱을 밀착률(smooth)에 따라 실시간 갱신(updateLive) */
    if (o.label) h += siteLabelSVG(o.label);
    if (o.tube) h += tubeToHubSVG(o.tube);
    if (o.focus) h += '<g id="v2-focusg">' + o.focus + '</g>';
    h += '<g id="v2-fingerg"></g>';
    if (o.cath) h += '<g id="v2-angleg"></g><g id="v2-cathg"></g>';
    return h;
  }
  function wristbandSVG() {
    var p = S.patient;
    var label = (p.name || '강OO') + '  ' + (p.regNo || '20240618');
    return '<g>' +
      '<rect x="432" y="278" width="54" height="150" rx="12" fill="#ffffff" stroke="' + OUT + '" stroke-width="3"/>' +
      '<rect x="441" y="296" width="36" height="114" rx="6" fill="#f2f8fd" stroke="#b7cfe0" stroke-width="1.4"/>' +
      '<text x="0" y="0" font-size="11.5" font-weight="800" fill="#1c3f5c" letter-spacing=".4" transform="translate(467 353) rotate(-90)" text-anchor="middle">' + esc(label) + '</text>' +
      '<rect x="446" y="284" width="26" height="10" rx="3" fill="#dceefc" stroke="#8fb6d6" stroke-width="1.2"/>' +
      '</g>';
  }
  function dressingSVG(t) {
    /* v2.6.3 — 투명 필름 드레싱: 밀착률 t(0~1)에 따라
       0%: 들리운 점선 테두리 + 반투명 흰 기포·주름 + 들리운 그림자(모서리 말림)
       중간: 진행률에 따라 기포·주름·그림자가 하나씩 사라지고 맑게
       100%: 들리움 0, 얇은 광택 하이라이트 + 깔끔한 고정 테두리 + ✓ 배지 */
    t = clamp(t == null ? 0 : t, 0, 1);
    var lift = 1 - t;
    var x = SITE.u - 62, y = SITE.v - 46, w = 124, h = 92, rx = 14;
    var g = '<g>';
    /* 1) 들리운 그림자 — lift가 클수록 아래·오른쪽으로 떠서 진하게 */
    if (lift > 0.01) {
      g += '<rect x="' + (x + 5 * lift).toFixed(1) + '" y="' + (y + 8 * lift).toFixed(1) + '" width="' + w + '" height="' + h + '" rx="' + rx + '" fill="rgba(16,54,84,' + (0.20 * lift).toFixed(3) + ')"/>';
      g += '<rect x="' + (x + 2.5 * lift).toFixed(1) + '" y="' + (y + 4 * lift).toFixed(1) + '" width="' + w + '" height="' + h + '" rx="' + rx + '" fill="rgba(16,54,84,' + (0.16 * lift).toFixed(3) + ')"/>';
    }
    /* 2) 필름 몸체 — 들리울 때는 뿌옇고 두껍게, 밀착되면 얇고 맑게 */
    g += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '" fill="rgba(238,249,255,' + (0.30 + 0.44 * lift).toFixed(3) + ')"/>';
    /* 3) 들리운 테두리 (점선·두껍게, 바깥으로 살짝 뜸) → 밀착되면 사라짐 */
    if (lift > 0.01) {
      var e = 2.6 * lift;
      g += '<rect x="' + (x - e).toFixed(1) + '" y="' + (y - e).toFixed(1) + '" width="' + (w + 2 * e).toFixed(1) + '" height="' + (h + 2 * e).toFixed(1) + '" rx="' + (rx + e).toFixed(1) + '" fill="none" stroke="#4b93cf" stroke-width="' + (1.2 + 2.2 * lift).toFixed(2) + '" stroke-dasharray="' + (3 + 5 * lift).toFixed(1) + ' ' + (2.5 + 4 * lift).toFixed(1) + '" opacity="' + (0.12 + 0.88 * lift).toFixed(3) + '"/>';
    }
    /* 4) 들리운 모서리 (필름 두 모서리가 살짝 말려 올라간 모습) */
    if (lift > 0.04) {
      var co = (0.9 * lift).toFixed(3);
      g += '<path d="M ' + x + ' ' + (y + 30) + ' Q ' + (x + 2) + ' ' + (y + 8) + ' ' + (x + 30) + ' ' + y + ' L ' + (x + 24) + ' ' + (y + 22) + ' Q ' + (x + 10) + ' ' + (y + 14) + ' ' + x + ' ' + (y + 30) + ' Z" fill="#ffffff" stroke="#4b93cf" stroke-width="1.8" opacity="' + co + '"/>';
      g += '<path d="M ' + (x + w) + ' ' + (y + h - 30) + ' Q ' + (x + w - 2) + ' ' + (y + h - 8) + ' ' + (x + w - 30) + ' ' + (y + h) + ' L ' + (x + w - 24) + ' ' + (y + h - 22) + ' Q ' + (x + w - 10) + ' ' + (y + h - 14) + ' ' + (x + w) + ' ' + (y + h - 30) + ' Z" fill="#ffffff" stroke="#4b93cf" stroke-width="1.8" opacity="' + co + '"/>';
    }
    /* 5) 기포 — 밀착률이 오를수록 하나씩 사라짐 */
    var bubbles = [
      [22, 22, 7.5, 0.28], [46, 15, 5.2, 0.12], [94, 20, 8.4, 0.20], [104, 44, 5.6, 0.42],
      [26, 52, 6.4, 0.55], [74, 60, 7.8, 0.34], [50, 74, 5.4, 0.68], [100, 74, 6.6, 0.50],
      [66, 34, 4.6, 0.80], [36, 38, 3.8, 0.90], [84, 46, 3.4, 0.96]
    ];
    bubbles.forEach(function (b) {
      var op = clamp((b[3] - t) / 0.14, 0, 1);
      if (op <= 0.01) return;
      var cx = x + b[0], cy = y + b[1], r = b[2];
      g += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="rgba(255,255,255,' + (0.72 * op).toFixed(3) + ')" stroke="rgba(96,150,196,' + (0.8 * op).toFixed(3) + ')" stroke-width="1.4"/>';
      g += '<circle cx="' + (cx - r * 0.32).toFixed(1) + '" cy="' + (cy - r * 0.32).toFixed(1) + '" r="' + (r * 0.24).toFixed(1) + '" fill="rgba(255,255,255,' + (0.95 * op).toFixed(3) + ')"/>';
    });
    /* 6) 주름 — 밀착률이 오를수록 사라짐 */
    var wrinkles = [
      ['M ' + (x + 16) + ' ' + (y + 64) + ' C ' + (x + 34) + ' ' + (y + 54) + ', ' + (x + 44) + ' ' + (y + 66) + ', ' + (x + 62) + ' ' + (y + 56), 0.46],
      ['M ' + (x + 58) + ' ' + (y + 28) + ' C ' + (x + 72) + ' ' + (y + 20) + ', ' + (x + 84) + ' ' + (y + 30) + ', ' + (x + 102) + ' ' + (y + 18), 0.30],
      ['M ' + (x + 24) + ' ' + (y + 32) + ' C ' + (x + 36) + ' ' + (y + 26) + ', ' + (x + 44) + ' ' + (y + 38) + ', ' + (x + 56) + ' ' + (y + 32), 0.66]
    ];
    wrinkles.forEach(function (wr) {
      var op = clamp((wr[1] - t) / 0.16, 0, 1);
      if (op <= 0.01) return;
      g += '<path d="' + wr[0] + '" fill="none" stroke="rgba(255,255,255,' + (0.9 * op).toFixed(3) + ')" stroke-width="3.2" stroke-linecap="round"/>';
      g += '<path d="' + wr[0] + '" fill="none" stroke="rgba(96,150,196,' + (0.55 * op).toFixed(3) + ')" stroke-width="1.1" stroke-linecap="round" transform="translate(0 2.4)"/>';
    });
    /* 7) 밀착 고정 테두리 + 얇은 광택 하이라이트 (밀착될수록 선명) */
    var edgeOp = clamp((t - 0.25) / 0.55, 0, 1);
    if (edgeOp > 0.01) {
      g += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '" fill="none" stroke="#2f79b8" stroke-width="2.4" opacity="' + (0.92 * edgeOp).toFixed(3) + '"/>';
      g += '<rect x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + (w - 8) + '" height="' + (h - 8) + '" rx="' + (rx - 4) + '" fill="none" stroke="rgba(255,255,255,' + (0.9 * edgeOp).toFixed(3) + ')" stroke-width="1.5"/>';
    }
    var gloss = clamp((t - 0.30) / 0.45, 0, 1);
    if (gloss > 0.01) {
      g += '<path d="M ' + (x + 22) + ' ' + (y + 72) + ' L ' + (x + 58) + ' ' + (y + 18) + '" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity="' + (0.60 * gloss).toFixed(3) + '"/>';
      g += '<path d="M ' + (x + 38) + ' ' + (y + 78) + ' L ' + (x + 66) + ' ' + (y + 34) + '" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" opacity="' + (0.55 * gloss).toFixed(3) + '"/>';
      g += '<path d="M ' + (x + 86) + ' ' + (y + 74) + ' L ' + (x + 102) + ' ' + (y + 52) + '" stroke="#ffffff" stroke-width="4.4" stroke-linecap="round" opacity="' + (0.5 * gloss).toFixed(3) + '"/>';
    }
    if (t >= 0.999) {
      g += '<g><circle cx="' + (x + w - 20) + '" cy="' + (y + 20) + '" r="13" fill="#12906c" stroke="#ffffff" stroke-width="2.6"/>' +
        '<path d="M ' + (x + w - 27) + ' ' + (y + 20) + ' l 4.6 5 l 9.2 -10" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>';
    }
    g += '</g>';
    return g;
  }
  function siteLabelSVG() {
    return '<g><rect x="' + (SITE.u + 58) + '" y="' + (SITE.v + 40) + '" width="112" height="30" rx="8" fill="#ffffff" stroke="#4b93cf" stroke-width="2.2"/>' +
      '<text x="' + (SITE.u + 114) + '" y="' + (SITE.v + 60) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#22598f">10:00 · 22G</text></g>';
  }
  /* v2.6.5 — thread/secure 단계 카테터 배치: shift(바늘끝 로컬 x)·각도·스타일렛 제거·전진(adv)·탐침 빼기(pull) */
  function cathLocalOffset(adv) {
    /* 정맥 점선 방향(THREAD_VEIN_DEG)으로 adv×THREAD_ADV_SCENE 만큼 이동한 양을 카테터 회전(15°) 로컬 좌표로 변환 */
    var a = clamp(adv || 0, 0, 1);
    var wr = THREAD_VEIN_DEG * Math.PI / 180;
    var wx = a * THREAD_ADV_SCENE * Math.cos(wr), wy = a * THREAD_ADV_SCENE * Math.sin(wr);
    var ar = 15 * Math.PI / 180, c = Math.cos(ar), sn = Math.sin(ar);
    return [wx * c + wy * sn, -wx * sn + wy * c];
  }
  function cathGeom() {
    var id = (S && STEPS) ? STEPS[curStepIdx()].id : '';
    if (id === 'thread') {
      var t = S.thread;
      var adv = t.sub === 't0' ? 0 : (t.sub === 't1' ? (t.adv || 0) : 1);
      var pull = t.sub === 't2' ? (t.pull || 0) : (t.sub === 'done' || t.needleOut ? 1 : 0);
      return { shift: 84, ang: 15, noStylet: t.sub === 't2' || t.sub === 'done' || !!t.needleOut, adv: adv, pull: pull };
    }
    return { shift: 84, ang: 15, noStylet: true, adv: 1, pull: 1 };
  }
  function cathPoint(px, py, g) {
    /* v2.6.5 — cath_vec.webp(900×205) 스프라이트의 (px,py) 픽셀을 무대 좌표로 변환 */
    g = g || cathGeom();
    var W2 = 310, Hs2 = W2 * 205 / 900, s2 = W2 / 900;
    var lx = (g.shift - 0.9978 * W2) + (px || 0) * s2, ly = -0.439 * Hs2 + (py || 0) * s2;
    var off = cathLocalOffset(g.adv || 0); lx += off[0]; ly += off[1];
    var rad = g.ang * Math.PI / 180, c = Math.cos(rad), sn = Math.sin(rad);
    return { x: SITE.u + lx * c - ly * sn, y: SITE.v + lx * sn + ly * c };
  }
  function styletCapPoint(g) {
    g = g || cathGeom();
    var pullLx = clamp(g.pull || 0, 0, 1) * THREAD_PULL_SCENE;
    var p = cathPoint(42, 88, g);
    var rad = g.ang * Math.PI / 180;
    return { x: p.x - pullLx * Math.cos(rad), y: p.y - pullLx * Math.sin(rad) };
  }
  function cathPortPoint(g) {
    /* v2.6.3 — 카테터 허브 뒤쪽(왼손 방향) 루어락 포트 중심: cath_vec.webp(900×205) px(318, 88) */
    g = g || cathGeom();
    var p = cathPoint(318, 88, g);
    return { x: p.x, y: p.y, ang: g.ang };
  }
  function hubPoint() { return cathPortPoint(); }
  function catheterDist(px, py) {
    /* v2.6.3 — 수액세트 드롭 허용 영역: 허브 뒤쪽 포트 ↔ 천자 부위(SITE) 카테터 선분 */
    var hp = hubPoint();
    var vx = SITE.u - hp.x, vy = SITE.v - hp.y; var L2 = vx * vx + vy * vy || 1;
    var t = clamp(((px - hp.x) * vx + (py - hp.y) * vy) / L2, 0, 1);
    return Math.hypot(px - (hp.x + vx * t), py - (hp.y + vy * t));
  }
  function tubeToHubSVG() {
    /* v2.6.3 — 수액 줄: 카테터 앞쪽(바늘/천자 방향)이 아니라 뒤쪽(왼쪽) 허브의 루어락 포트에 연결.
       줄은 화면 오른쪽 아래 → 아래로 → 손목 왼편을 돌아 올라가 루어락 커넥터 꽁무니에 꽂힌다. */
    var hp = cathPortPoint();
    var a = hp.ang * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a);
    var L = 46;
    var tx = hp.x - ux * L * 0.72, ty = hp.y - uy * L * 0.72;   /* 줄 끝은 커넥터 안에 가려짐 */
    var d = 'M 990 466 C 902 468 846 540 728 554 C 600 570 486 562 420 518 C 376 486 346 430 344 370 C 342 330 336 286 312 252 C 304 238 326 232 344 246 C 350 250 356 254 ' + tx.toFixed(1) + ' ' + ty.toFixed(1);
    var g = '<g><path d="' + d + '" fill="none" stroke="' + OUT + '" stroke-width="12" stroke-linecap="round"/>' +
      '<path d="' + d + '" fill="none" stroke="#e6f4fd" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="' + d + '" fill="none" stroke="#8ec6f2" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>';
    /* 루어락 커넥터: 포트(+x=0)를 향해 뒤쪽(-x)에서 꽂히는 흰색/파란 커넥터 */
    g += '<g transform="translate(' + hp.x.toFixed(1) + ' ' + hp.y.toFixed(1) + ') rotate(' + hp.ang + ')">' +
      '<rect x="' + (-L) + '" y="-13" width="' + (L + 4) + '" height="26" rx="5" fill="#eef7fd" stroke="' + OUT + '" stroke-width="2.6"/>' +
      '<rect x="' + (-L + 9) + '" y="-17" width="11" height="34" rx="4" fill="#cfe7f8" stroke="' + OUT + '" stroke-width="2.4"/>' +
      '<rect x="-16" y="-15" width="12" height="30" rx="4" fill="#bfe0f5" stroke="' + OUT + '" stroke-width="2.4"/>' +
      '<rect x="' + (-L - 16) + '" y="-8" width="18" height="16" rx="6" fill="#dceffb" stroke="' + OUT + '" stroke-width="2.4"/>' +
      '</g></g>';
    return g;
  }
  var FINGER_IMG = { w: 330, h: 270, tipX: 0.9608, tipY: 0.0297 };
  function fingerTip() {
    var fixed = S && ((S.punc && S.punc.fixed) || curStepIdx() >= 6);
    var p = fixed ? FINGER_TARGET : FINGER_REST;
    if (S && S.drag && S.drag.mode === 'finger' && S.drag.cur) p = S.drag.cur;
    return { x: p[0], y: p[1] };
  }
  var FINGER_TARGET = [SITE.u - 36, SITE.v + 70];
  /* v2.6.2 — 피부 고정 단계에서 왼손 검지가 화면 아래에 완전히 빠져 안 보이던 문제: 프레임 안(하단 왼쪽)에 보이도록 이동 */
  var FINGER_REST = [360, 570];

  /* ── 처치실 카트(물품 준비) — 일러스트 배경 + HTML 물품 타일 ── */
  function cartScene() {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + img('cart_scene.webp', 0, 0, 990, 605);
  }
  var PREP_SLOTS = [
    [0.286, 0.238], [0.393, 0.238], [0.500, 0.238], [0.607, 0.238], [0.714, 0.238],
    [0.286, 0.640], [0.393, 0.640], [0.500, 0.640], [0.607, 0.640], [0.714, 0.640]
  ];

  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    return '<div class="v2-root" id="v2-root">' +
      '<header class="v2-top">' +
        '<button type="button" class="v2-home" data-act="v2-home" aria-label="술기 목록으로"><svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg></button>' +
        '<div class="v2-ttl"><small>핵심기본간호술 4.1판 · 평가항목 6</small><b>정맥 수액 주입</b></div>' +
        '<div class="v2-hudsp"></div>' +
        '<div class="v2-hudright">' +
          '<button type="button" class="v2-pill" id="v2-hyg-soap" data-act="v2-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="v2-pill" id="v2-hyg-gel" data-act="v2-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="v2-clock">⏱ <span id="v2-elapsed">00:00</span><em>/ 10:00</em></div>' +
          '<div class="v2-score" id="v2-score">100<small>점</small><em id="v2-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="v2-chartbtn" data-act="v2-emr" aria-label="EMR 전자 의무기록 열기"><svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg></button>' +
        '</div>' +
      '</header>' +
      '<div class="v2-stepbar"><b id="v2-steplabel">1/11 물품 준비</b><div class="v2-prog" id="v2-prog"></div></div>' +
      '<div class="v2-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="v2-inst-tx"></p><div class="v2-ctawrap" id="v2-cta"></div></div>' +
      '<div class="v2-body">' +
        '<main class="v2-stage" id="v2-stage">' +
          '<div class="v2-frame" id="v2-frame">' +
            '<svg class="v2-svg" id="v2-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="v2-ov" id="v2-ov"></div>' +
          '</div>' +
          '<div class="v2-toasts" id="v2-toasts"></div>' +
        '</main>' +
        '<aside class="v2-tray" id="v2-tray">' +
          '<div class="v2-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="v2-traytitle">필요한 물품</span></b><small id="v2-traysub">눌러서 선택하거나 무대로 끌어다 놓으세요</small></div>' +
          '<div class="v2-tray-list" id="v2-tray-list"></div>' +
          '<div class="v2-tray-ind" id="v2-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="v2-fx"></div>' +
    '</div>';
  }

  function isFloatingBarEnv() {
    /* v2.6.2 — Google 앱(GSA/ UA) 전용: 하단 플로팅 툴바가 웹뷰를 가리므로 하단 예약 여백을 둔다.
       Safari·Chrome 등 일반 모바일 브라우저와 PC 데스크톱은 여백 0으로 기존 꽉 찬 화면 그대로 유지한다. */
    try { return /GSA\//i.test(navigator.userAgent || ''); } catch (e) { return false; }
  }
  function syncViewport() {
    if (!M || !M.root) return;
    try {
      var vv = window.visualViewport;
      var h = vv && vv.height ? Math.round(vv.height) : window.innerHeight;
      var t = vv && vv.offsetTop ? Math.round(vv.offsetTop) : 0;
      if (h > 0) M.root.style.setProperty('--v2-vh', h + 'px');
      M.root.style.setProperty('--v2-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, lastStepKey: '', lastCathKey: '', resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#v2-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#v2-elapsed'), score: host.querySelector('#v2-score'), delta: host.querySelector('#v2-delta'),
      hygSoap: host.querySelector('#v2-hyg-soap'), hygGel: host.querySelector('#v2-hyg-gel'),
      steplabel: host.querySelector('#v2-steplabel'), prog: host.querySelector('#v2-prog'), instTx: host.querySelector('#v2-inst-tx'),
      stage: host.querySelector('#v2-stage'), frame: host.querySelector('#v2-frame'), svg: host.querySelector('#v2-svg'), ov: host.querySelector('#v2-ov'),
      cta: host.querySelector('#v2-cta'), toasts: host.querySelector('#v2-toasts'), tray: host.querySelector('#v2-tray'), trayList: host.querySelector('#v2-tray-list'),
      trayInd: host.querySelector('#v2-tray-ind'), trayTitle: host.querySelector('#v2-traytitle'), traySub: host.querySelector('#v2-traysub'), fx: host.querySelector('#v2-fx')
    };
    if (isFloatingBarEnv()) M.root.classList.add('v2-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '6v2|' + (isOsceNow ? 'osce' : 'practice');
    /* v2.6.2 — 경로를 벗어났다가 다시 들어오면 무조건 새로 시작(1/11 · 100점 · 00:00 · 빈 카트).
       같은 경로에서 내부 재렌더로 재마운트된 경우에만 세션을 이어받는다. */
    if (window.__IV2_SESSION && window.__IV2_SESSION.key === sessionKey && window.__IV2_SESSION.S && !window.__IV2_SESSION.S.done) {
      S = window.__IV2_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(6);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__IV2_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-ivsim', '1');
    syncViewport();
    bindEvents();
    layoutFrame();
    paintAll();
    /* v2.6.2 — 뒤로가기 가드: 현재 히스토리 위에 같은 URL 상태를 하나 쌓아 두고 popstate에서 확인 모달을 띄운다. */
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
    document.documentElement.removeAttribute('data-ivsim');
    M = null;
    if (!keepSession) { window.__IV2_SESSION = null; S = null; }
  }
  /* ── v2.6.2 뒤로가기/이탈 가드 ── */
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ v2ivsimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
  }
  function onPopStateWin() {
    if (!M || M.dead || !S || M.leaving || M._exiting) return;
    var onSim = ((location.hash || '#/') === M.simHash);
    if (!onSim) return; /* 다른 경로로 이동한 뒤로가기 → 앱 라우터가 언마운트 */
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
    /* 계속 연습: 가드 pushState를 다시 넣어 다음 뒤로가기 때도 팝업이 뜨게 한다. 진행 상태 유지 */
    if (M.guardArmed) pushHistoryGuard();
    syncModals();
  }
  function exitToHome() {
    if (!M) return;
    var br = M.bridge; var isO = !!(br && br.isOsce && br.isOsce());
    /* v2.6.3 — 나가기 확정: _exiting 플래그 선점 → popstate 재인터셉트·beforeunload 차단 → 가드·리스너·DOM·세션 완전 정리 */
    M._exiting = true; M.leaving = true; M.exitAsk = false;
    try { window.removeEventListener('popstate', M._onPop); } catch (eP) {}
    try { window.removeEventListener('beforeunload', M._onBeforeUnload); } catch (eB) {}
    try { unmount(false); } catch (e) {}
    try { window.__IV2_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-ivsim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
    /* v2.6.4 — OSCE(#/osce) 경로에서 [홈]→나가기 / 뒤로가기→나가기 / 성적표 [확인 · 나가기] 확정:
       앱 확인 모달(requestExit('osce'))을 다시 띄우지 않는다. 그 render()가 osce.stage==='sim'인 06번을
       즉시 다시 mount해 1/11·100점·00:00으로 재시작시키고, 기존 #exit-modal은 #v2-root(z-index 900) 뒤에 가려졌던 버그.
       br.exit(true)(= app.exitOsce)가 OSCE 세션을 정리하고 OSCE 목록(#/osce)으로 즉시 복귀한다. */
    if (isO) {
      if (br && br.exit) { try { br.exit(true); } catch (eO) {} return; }
      if (br && br.exitOsce) { try { br.exitOsce('#/osce'); } catch (eO2) {} return; }
    }
    try { location.replace('#/'); } catch (e2) { try { location.hash = '#/'; } catch (e2b) {} }
    /* 같은 문서 해시 이동이라 hashchange가 확실히 동작하지만, 인앱 웹뷰에서 해시 이동이 무시·지연되는 경우를 위해 홈 렌더를 강제 보정한다 */
    var forceHome = function () {
      try {
        if ((location.hash || '#/') !== '#/') { try { location.replace('#/'); } catch (e4) { try { location.hash = '#/'; } catch (e4b) {} } }
      } catch (e5) {}
      try {
        if (!document.getElementById('v2-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    M.root.style.setProperty('--v2-fw', w + 'px');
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
  function pxToPct(x, y) { return { left: (x / FW * 100), top: (y / FH * 100) }; }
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
    sc.className = 'v2-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="v2-delta"></em>';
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
    if (step === 'prep') return '물품 보관함에서 처치에 필요한 물품을 눌러 카트에 담으세요. 불필요한 물품은 −2점';
    if (step === 'prepare') {
      var p2 = S.prep2;
      if (p2.sub === 'check') return '수액백을 육안으로 점검하세요 — 유통기한과 혼탁·부유물 여부를 확인하고 탭하세요.';
      if (p2.sub === 'label') return '수액백 라벨을 수액백의 라벨 자리로 끌어다 붙이세요. (성명·약물·속도·시작시간)';
      if (p2.sub === 'spike') return '수액세트 스파이크를 수액백 주입구에 꽂아 연결하세요.';
      if (p2.sub === 'prime') return p2.level < 0.28 ? '점적통을 누르고 있어 1/3~1/2 채우세요.' : '클램프를 눌러 열어 수액 줄 끝까지 공기를 빼세요.';
      return '수액 준비 완료 — 다음 단계로.';
    }
    if (step === 'verify') return '손위생 후 입원팔찌의 성명·등록번호·생년월일을 EMR과 대조하고 환자에게 목적을 설명하세요.';
    if (step === 'tour') {
      if (S.tour.placed) return '정맥을 촉진해 천자할 정맥(요측피정맥)을 누르세요.';
      if (S.armed !== 'tourniquet') return '먼저 오른쪽에서 지혈대를 선택한 뒤 손목 위 12~15 cm에 결찰하세요.';
      return '손목 위 12~15 cm 위치를 누르거나 끌어 지혈대를 결찰하세요.';
    }
    if (step === 'dis') {
      /* v2.6.3 — 소독솜(swab)을 먼저 선택·드래그해야만 피부 소독이 진행된다 */
      if (S.dis.phase === 'dry' || S.dis.phase === 'done') return '자연 건조 중… 문지르거나 불지 마세요.';
      if (S.armed !== 'swab') return '먼저 오른쪽에서 알코올 솜(소독솜)을 선택한 뒤 팔 위를 원형으로 소독하세요.';
      return '소독솜을 누른 채 중심에서 바깥으로 두 바퀴 원을 그려 소독하세요. (32칸 · 2회씩)';
    }
    if (step === 'skinfix') return S.punc.fixed ? '피부 고정 완료 — 다음 단계로.' : '왼손(비우세손) 검지를 끌어 정맥 아래 피부를 누른 채 0.8초 유지하세요.';
    if (step === 'puncture') {
      if (S.punc.sub === 'insert') return '오른손 손가락을 위아래로 끌어 각도를 맞추고(15~30°), 앞으로 밀어 바늘을 넣으세요.';
      if (S.punc.sub === 'flat') return '역혈(Flashback) 확인! 각도를 15° 이하로 낮추고 2~3 mm 더 천천히 전진하세요.';
      return '정맥 천자 완료 — 다음 단계로.';
    }
    if (step === 'thread') {
      if (S.thread.sub === 't0') return '파란 지혈대의 흰색 버클을 눌러(또는 바깥으로 당겨) 먼저 지혈대를 푸세요. 먼저 카테터를 밀면 혈종이 생겨요.';
      if (S.thread.sub === 't1') return '파란 카테터 허브(날개)를 잡고 정맥 방향(→)으로 끌어 카테터를 끝까지 전진시키세요.';
      if (S.thread.sub === 't2') return '뒤쪽 투명·금속 탐침(스타일렛) 마개를 잡고 왼쪽(←)으로 끌어 빼내세요.';
      return '카테터 거치 완료 — 다음 단계로.';
    }
    if (step === 'secure') {
      var sc = S.secure;
      if (!sc.conn) return '수액세트를 카테터 허브에 끌어다 연결하세요.';
      if (!sc.dressing) return '투명 필름 드레싱을 천자 부위에 끌어다 덮으세요.';
      if (sc.smooth < 1) return '가장자리를 쓸어 투명 필름 드레싱을 피부에 밀착시키세요.';
      if (!sc.label) return '부위 라벨(삽입일시·게이지)을 드레싱 위에 끌어다 붙이세요.';
      return '수액 연결·고정 완료 — 다음 단계로.';
    }
    if (step === 'rate') {
      if (S.rate.done && !S.rate.siteChecked) return '주입 부위를 눌러 발적·부종·통증(침윤)이 없는지 확인하세요.';
      return '롤러클램프를 위아래로 끌어 처방 점적속도(21 gtt/min)에 맞추세요.';
    }
    if (step === 'record') {
      var n = (S.waste.sorted.needle ? 1 : 0) + (S.waste.sorted.swab ? 1 : 0) + (S.waste.sorted.gloves ? 1 : 0);
      if (n < 3) return '폐기물을 알맞은 용기로 끌어다 버리세요. 바늘은 손상성 폐기물함, 소독솜·장갑은 의료폐기물함!';
      if (!S.hyg2.done) return '마무리 손위생을 수행하세요. (손소독제 펌프 또는 물과 비누)';
      return '간호기록지를 작성하고 서명하세요.';
    }
    return '';
  }
  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      /* v2.6.5 — 단계 완료 후 3초 카운트다운(3→2→1) 표시 */
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="v2-cd-in"><span class="v2-cd-ring"><i id="v2-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="v2-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="v2-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('v2-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('v2-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }
  function paintHudScore() { paintHud(); }

  function rxCardHTML() {
    var p = S.patient, rx = S.rx;
    return '<div class="v2-card v2-rxcard v2-noptr">' +
      '<div class="lb">처방 · 대상자</div>' +
      '<div class="nm">' + esc(p.name) + ' <small>' + esc(p.sex) + '/' + esc(p.age) + ' · ' + esc(p.regNo) + '</small></div>' +
      '<div class="rx">' + esc(p.dx) + '<br><b>5% DW 500 mL IV ' + rx.rangeText + ' · ' + rx.fac + ' gtt/mL</b></div>' +
      '</div>';
  }
  function insetCardHTML() {
    return '<div class="v2-inset" id="v2-inset"><b>옆에서 본 모습</b>' +
      '<svg viewBox="0 0 260 150" id="v2-inset-svg">' +
        '<rect x="0" y="0" width="260" height="150" rx="8" fill="#f2f9fd"/>' +
        '<rect x="8" y="50" width="244" height="9" fill="#f0c4a6"/>' +
        '<rect x="8" y="59" width="244" height="22" fill="#f9dcc8"/>' +
        '<rect x="8" y="81" width="244" height="60" fill="#fde9da"/>' +
        '<path d="M 8 50 h 244" stroke="' + OUT + '" stroke-width="2.4"/>' +
        '<rect x="52" y="76" width="190" height="27" rx="13" fill="#f3b9b6" stroke="#a83c3c" stroke-width="2.4"/>' +
        '<rect id="v2-inset-blood" x="52" y="78" width="0" height="23" rx="11" fill="url(#v2RedG)" opacity="0"/>' +
        '<path d="M 52 90 h 190" stroke="#e7a3a3" stroke-width="2" stroke-dasharray="5 5" opacity=".7"/>' +
        '<text x="250" y="66" text-anchor="end" font-size="9" font-weight="800" fill="#a06a4a">피부</text>' +
        '<text x="250" y="95" text-anchor="end" font-size="9" font-weight="800" fill="#8f2f2f">정맥</text>' +
        '<text x="12" y="143" font-size="9" font-weight="800" fill="#6c8497">← 손</text>' +
        '<text x="250" y="143" text-anchor="end" font-size="9" font-weight="800" fill="#6c8497">심장 →</text>' +
        '<line id="v2-inset-needle" x1="46" y1="54" x2="46" y2="54" stroke="#7d8f9c" stroke-width="3.2" stroke-linecap="round"/>' +
        '<line id="v2-inset-needle2" x1="46" y1="54" x2="46" y2="54" stroke="#f3b9b6" stroke-width="1.4" stroke-linecap="round" opacity="0"/>' +
        '<rect id="v2-inset-hub" x="26" y="46" width="22" height="12" rx="4" fill="#5ea8e8" stroke="#22598f" stroke-width="2" transform="rotate(0 46 54)"/>' +
        '<circle id="v2-inset-tip" cx="46" cy="54" r="2.6" fill="#cf3d43" opacity="0"/>' +
      '</svg></div>';
  }
  function wristCardHTML() {
    var v = S.verify, p = S.patient;
    function row(k, lb, val) {
      return '<button type="button" class="v2-wrow' + (v.matched[k] ? ' on' : '') + '" data-act="v2-match" data-k="' + k + '"><span><small>' + lb + '</small><br>' + esc(val) + '</span></button>';
    }
    return '<div class="v2-card v2-wristcard">' +
      '<div class="hd">📋 입원팔찌 ↔ EMR 대조</div>' +
      row('name', '성명', p.name) + row('reg', '등록번호', p.regNo) + row('birth', '생년월일', p.birth) +
      '<button type="button" class="v2-wrow' + (v.explained ? ' on' : '') + '" data-act="v2-explain"><span><small>환자 설명</small><br>목적·과정 안내 & 동의 확인</span></button>' +
      '</div>';
  }
  function hotHTML(u, v, r, label, data, cls) {
    var f = frameBox() || { w: 990, h: 605 };
    /* 퍼센트 기반(프레임 리사이즈에도 유지) */
    var wPct = (r * 2) / FW * 100, hPct = (r * 2) / FH * 100;
    return '<button type="button" class="v2-hot ' + (cls || '') + '" style="left:' + (u / FW * 100) + '%;top:' + (v / FH * 100) + '%;width:' + wPct + '%;height:' + hPct + '%;" ' + data + '><span>' + esc(label) + '</span></button>';
  }
  function steps2HTML(items, cls) {
    var h = '<div class="v2-steps2 v2-noptr ' + (cls || '') + '">';
    items.forEach(function (it) { h += '<span class="' + (it.ok ? 'ok' : '') + (it.now && !it.ok ? ' now' : '') + '">' + esc(it.t) + '</span>'; });
    return h + '</div>';
  }
  function padHTML() {
    return '<div class="v2-pad" id="v2-pad" role="slider" aria-label="오른손 조작 패드: 위아래로 각도, 오른쪽으로 넣기">' +
      '<div class="ring"></div>' +
      '<svg class="arrows" viewBox="0 0 100 100">' +
        '<path d="M50 8 V56 M50 8 L42 17 M50 8 L58 17" fill="none" stroke="#2f79bf" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M50 92 V60 M50 92 L42 83 M50 92 L58 83" fill="none" stroke="#2f79bf" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M56 42 H90 M90 42 L81 34 M90 42 L81 50" fill="none" stroke="#2f79bf" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>' +
      '<div class="knob"></div>' +
      '<div class="lbl">오른손: ↕ 각도 · → 넣기</div>' +
      '</div>';
  }

  function disinfectFocusSVG() {
    var h = '<circle cx="' + SITE.u + '" cy="' + SITE.v + '" r="74" fill="rgba(47,121,191,.10)" stroke="#2f79bf" stroke-width="2.6" stroke-dasharray="9 7"/>';
    for (var k = 0; k < 32; k++) {
      var ang = (k % 16) / 16 * Math.PI * 2, ring = k < 16 ? 27 : 55;
      var x = SITE.u + Math.cos(ang) * ring, y = SITE.v + Math.sin(ang) * ring;
      h += '<circle class="v2-dcell" data-k="' + k + '" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="6.4" fill="rgba(255,255,255,.75)" stroke="#7fb4e8" stroke-width="2.2"/>';
    }
    h += '<path d="M ' + (SITE.u - 8) + ' ' + SITE.v + ' h 16 M ' + SITE.u + ' ' + (SITE.v - 8) + ' v 16" stroke="#2f79bf" stroke-width="2.4" stroke-linecap="round"/>';
    return h;
  }
  function rulerFocusSVG() {
    var h = '<g id="v2-ruler"><rect x="' + (WRIST_X + 12 * CM_PX) + '" y="498" width="' + (3 * CM_PX) + '" height="22" rx="6" fill="rgba(18,144,108,.18)" stroke="#128f68" stroke-width="2"/>' +
      '<text x="' + (WRIST_X + 13.5 * CM_PX) + '" y="536" text-anchor="middle" font-size="12" font-weight="800" fill="#0e7a5a">12~15 cm</text>';
    for (var cm = 0; cm <= 30; cm++) {
      var x = WRIST_X + cm * CM_PX, big = cm % 5 === 0;
      h += '<line x1="' + x + '" y1="494" x2="' + x + '" y2="' + (big ? 514 : 504) + '" stroke="#6f93b0" stroke-width="' + (big ? 2.6 : 1.6) + '" stroke-linecap="round"/>';
      if (big) h += '<text x="' + x + '" y="530" text-anchor="middle" font-size="10.5" font-weight="800" fill="#4d7190">' + cm + '</text>';
    }
    h += '</g>';
    return h;
  }
  function sceneForStep() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep') return cartScene();
    if (id === 'prepare') return prepareScene();
    if (id === 'verify') return armScene({ highlightVein: null });
    if (id === 'tour') return armScene({ highlightVein: S.tour.vein, focus: rulerFocusSVG() });
    if (id === 'dis') return armScene({ highlightVein: 'cephalic', focus: disinfectFocusSVG() });
    if (id === 'skinfix') return armScene({ highlightVein: 'cephalic' });
    if (id === 'puncture') return armScene({ highlightVein: 'cephalic', cath: true });
    if (id === 'thread') return armScene({ highlightVein: 'cephalic', cath: true });
    if (id === 'secure') return armScene({ highlightVein: null, cath: true, dressing: S.secure.dressing, label: S.secure.label, tube: S.secure.conn });
    if (id === 'rate') return infuseScene();
    if (id === 'record') return wasteScene();
    return bgDrape();
  }
  function paintScene() {
    if (!M) return;
    M.lastCathKey = '';
    M.refs.svg.innerHTML = svgDefs() + sceneForStep();
  }
  function bagLabelHTML(cls) {
    var p = S.patient;
    return '<div class="v2-baglabel ' + cls + '"><b>' + esc(p.name) + '</b><span>5% DW 500mL</span><span>21 gtt/min</span><span>10:00 시작</span></div>';
  }
  function paintOverlay() {
    if (!M) return;
    var i = curStepIdx(), id = STEPS[i].id, h = '';
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      h += '<div class="v2-chip v2-countchip">🧺 담은 물품 <b id="v2-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[9];
        h += '<div class="v2-slot" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b></div>';
      });
    } else if (id === 'prepare') {
      var p2 = S.prep2;
      if (p2.label) h += bagLabelHTML('label-prep');
      h += '<div class="v2-card v2-primecard"><div class="t">💧 수액 준비</div>' +
        '<div class="v" style="font-size:15px;"><span id="v2-p2lbl">' + (p2.sub === 'check' ? '① 유통기한·외관 점검' : p2.sub === 'label' ? '② 라벨 부착' : p2.sub === 'spike' ? '③ 스파이크 연결' : p2.sub === 'prime' ? '④ 점적통·프라이밍' : '⑤ 준비 완료') + '</span></div>' +
        '<div class="note">점적통 <b id="v2-lvl">' + Math.round(p2.level * 100) + '%</b> · 프라이밍 <b id="v2-primepct">' + Math.round(p2.prime * 100) + '%</b></div>' +
        '<div class="bar"><span class="good" style="left:30%;width:25%;"></span><i id="v2-prime-needle" style="left:' + Math.round(clamp(p2.level, 0, 1) * 100) + '%;"></i></div></div>';
      /* v2.6.5 — 라벨 부착 전 수액백 육안 점검(유통기한·혼탁/부유물) 확인 타겟 */
      if (p2.sub === 'check' && p2.lockT <= 0) {
        h += '<button type="button" class="v2-tgt v2-tgt-check" data-act="v2-check-tap" style="left:31%;top:45%;" aria-label="수액백 유통기한·혼탁·부유물 육안 점검"><span class="v2-tgt-ring"></span><span class="v2-tgt-lb"><b>수액백 육안 점검</b><em>유통기한 · 혼탁/부유물 확인 →</em></span></button>';
      }
      /* v2.6.2 — 스파이크 연결 서브스텝: 수액백 주입구(고무마개)와 스파이크 끝을 깜박이는 링+라벨로 표시 */
      if (p2.sub === 'spike' && p2.lockT <= 0) {
        h += '<button type="button" class="v2-tgt v2-tgt-port" data-act="v2-spike-tap" style="left:32.6%;top:53.9%;" aria-label="수액백 주입구에 스파이크 연결"><span class="v2-tgt-ring"></span><span class="v2-tgt-lb"><b>수액백 주입구(고무마개)</b><em>여기를 눌러 연결</em></span></button>';
        h += '<button type="button" class="v2-tgt v2-tgt-spike" data-act="v2-spike-tap" style="left:32.6%;top:59.2%;" aria-label="스파이크 끝을 주입구로 연결"><span class="v2-tgt-ring sm"></span><span class="v2-tgt-lb"><b>스파이크 끝</b><em>주입구로 꽂기 →</em></span></button>';
      }
    } else if (id === 'verify') {
      h += '<div class="v2-verifypanel" id="v2-verifypanel">' + rxCardHTML() + wristCardHTML() + '</div>';
    } else if (id === 'tour') {
      h += rxCardHTML();
      if (!S.tour.placed) h += '<div class="v2-hint">' + (S.armed === 'tourniquet' ? '손목 위 12~15 cm 위치를 눌러 지혈대를 결찰하세요' : '오른쪽에서 지혈대를 먼저 선택하세요') + '</div>';
      else if (!S.tour.vein) {
        VEINS.forEach(function (v) { h += hotHTML(v.pt[0], v.pt[1], 44, v.short, 'data-act="v2-vein" data-k="' + v.key + '"', v.ok ? '' : 'warnhot'); });
      }
    } else if (id === 'dis') {
      h += '<div class="v2-card v2-discard" id="v2-discard"><div class="t">🧴 피부 소독</div><div class="v">' + Math.round(S.dis.cov * 100) + '<small>%</small></div><div class="bar"><i style="width:' + Math.round(S.dis.cov * 100) + '%"></i></div><div class="note" id="v2-disnote">중심 → 바깥 원형 · 자연 건조</div></div>';
      h += '<div class="v2-swabcur" id="v2-swabcur">' + ic('swab') + '</div>';
    } else if (id === 'skinfix') {
      h += '<div class="v2-fixedtag" id="v2-fixedtag" style="left:' + ((SITE.u + 16) / FW * 100) + '%;top:' + ((SITE.v + 98) / FH * 100) + '%;display:none;">피부 고정됨</div>';
      h += '<div class="v2-holdtag" id="v2-holdtag" style="left:' + ((SITE.u - 10) / FW * 100) + '%;top:' + ((SITE.v + 106) / FH * 100) + '%;display:none;">피부 고정 유지 <b id="v2-holdpct">0%</b><span class="hbar"><i id="v2-holdbar"></i></span></div>';
    } else if (id === 'puncture') {
      h += insetCardHTML();
      h += padHTML();
      h += '<div class="v2-angbig" id="v2-angbig">45°</div>';
      h += '<div class="v2-flashbadge" id="v2-flashbadge">🩸 역혈(Flashback) 확인!</div>';
      h += '<div class="v2-fixedtag" style="left:' + ((SITE.u + 16) / FW * 100) + '%;top:' + ((SITE.v + 98) / FH * 100) + '%;">피부 고정됨</div>';
      h += '<div class="v2-card v2-stepcard" id="v2-punchcard" style="left:1.2%;top:33%;width:22%;"><div class="t">천자 각도</div><div class="v" id="v2-pc-ang">45°</div><div class="bar"><span class="good" style="left:18.2%;width:27.3%;"></span><i id="v2-pc-needle" style="left:73%"></i></div><div class="note" id="v2-pc-note">목표 15~30° · 깊이 0%</div></div>';
    } else if (id === 'thread') {
      /* v2.6.5 — 상단 CTA 버튼 제거: 무대에서 직접 3동작(버클 풀기 → 허브 오른쪽 전진 → 탐침 왼쪽 빼기) */
      var th = S.thread;
      h += steps2HTML([
        { t: '① 지혈대 풀기', ok: th.released, now: !th.released },
        { t: '② 허브 고정 · 카테터 전진', ok: th.threaded, now: th.released && !th.threaded },
        { t: '③ 바늘 빼기 · 손상성 폐기', ok: th.needleOut, now: th.threaded && !th.needleOut }
      ], 'top-right');
      h += insetCardHTML();
      if (!th.released) {
        var tqx = WRIST_X + S.tour.cm * CM_PX;
        if (th.lockT <= 0) {
          h += '<button type="button" class="v2-guide v2-buckle" style="left:' + (tqx / FW * 100).toFixed(2) + '%;top:' + (196 / FH * 100).toFixed(2) + '%;" aria-label="지혈대 버클을 눌러 풀기"><span class="g-ring"></span><span class="g-lb"><b>지혈대 버클</b><em>눌러서 풀기</em></span></button>';
          h += '<div class="v2-hint">흰색 버클을 누르거나 바깥으로 당겨 지혈대를 푸세요</div>';
        }
      } else if (th.sub === 't1') {
        if (th.lockT <= 0) {
          var hpt = cathPoint(475, 100);
          h += '<button type="button" class="v2-guide v2-hubguide" style="left:' + (hpt.x / FW * 100).toFixed(2) + '%;top:' + (hpt.y / FH * 100).toFixed(2) + '%;" aria-label="파란 카테터 허브를 오른쪽으로 밀기"><span class="g-ring wide"></span><span class="g-lb"><b>파란 허브</b><em>잡고 오른쪽으로 밀기 →</em></span></button>';
          h += '<div class="v2-card v2-thcard" id="v2-thcard"><div class="t">카테터 전진</div><div class="v"><span id="v2-th-pct">' + Math.round((th.adv || 0) * 100) + '</span><small>%</small></div><div class="bar"><i id="v2-th-bar" style="width:' + Math.round((th.adv || 0) * 100) + '%"></i></div><div class="note">허브를 잡고 → 정맥 방향으로</div></div>';
        }
      } else if (th.sub === 't2') {
        if (th.lockT <= 0) {
          var cpt = styletCapPoint();
          h += '<button type="button" class="v2-guide v2-styletguide" style="left:' + (cpt.x / FW * 100).toFixed(2) + '%;top:' + (cpt.y / FH * 100).toFixed(2) + '%;" aria-label="탐침 마개를 왼쪽으로 빼기"><span class="g-ring"></span><span class="g-lb"><b>탐침(스타일렛) 마개</b><em>잡고 왼쪽으로 빼기 ←</em></span></button>';
          h += '<div class="v2-card v2-thcard" id="v2-thcard"><div class="t">탐침 빼기</div><div class="v"><span id="v2-th-pct">' + Math.round((th.pull || 0) * 100) + '</span><small>%</small></div><div class="bar"><i id="v2-th-bar" style="width:' + Math.round((th.pull || 0) * 100) + '%"></i></div><div class="note">마개를 잡고 ← 왼쪽으로</div></div>';
        }
      }
    } else if (id === 'secure') {
      var sc = S.secure;
      h += steps2HTML([
        { t: '수액세트 연결', ok: sc.conn },
        { t: '투명 필름 드레싱 밀착', ok: sc.dressing && sc.smooth >= 1 },
        { t: '부위 라벨 부착', ok: sc.label }
      ], 'top-right');
      if (sc.dressing && sc.smooth < 1) {
        h += '<div class="v2-card v2-stepcard" style="left:1.2%;top:2%;min-width:150px;"><div class="t">드레싱 밀착</div><div class="v"><span id="v2-dres-pct">' + Math.round(sc.smooth * 100) + '</span><small>%</small></div><div class="bar"><i id="v2-dres-bar" style="width:' + Math.round(sc.smooth * 100) + '%"></i></div><div class="note">가장자리를 쓸어 밀착하세요</div></div>';
      } else if (sc.dressing && sc.smooth >= 1) {
        h += '<div class="v2-card v2-stepcard" style="left:1.2%;top:2%;min-width:150px;"><div class="t">투명 필름 드레싱</div><div class="v" style="font-size:14px;color:#12906c;">밀착 완료 ✓</div><div class="note">기포·들뜸 없이 피부에 밀착됨</div></div>';
      }
    } else if (id === 'rate') {
      var r = S.rate;
      h += '<div class="v2-card v2-ratecard" id="v2-ratecard"><div class="t">💧 점적속도</div><div class="v"><span id="v2-gtt">' + Math.round(r.gtt) + '</span><small>gtt/min</small></div>' +
        '<div class="bar"><span class="good" style="left:33.3%;width:3.4%;"></span><i id="v2-gtt-needle" style="left:' + clamp(r.gtt / 60 * 100, 0, 100) + '%;"></i></div>' +
        '<div class="note" id="v2-rate-note">처방: (500 mL × 20 gtt/mL) ÷ (8시간 × 60분) = 20.8 → <b>21 gtt/min</b> (20~22)</div></div>';
      h += bagLabelHTML('label-infuse');
      h += steps2HTML([{ t: '처방 속도 21 gtt/min로 조절', ok: r.done }, { t: '발적·부종·통증 없음 확인', ok: r.siteChecked }], 'top');
      if (r.done && !r.siteChecked) h += hotHTML(708, 492, 74, '발적·부종·통증 확인', 'data-act="v2-sitecheck"', 'hit');
    } else if (id === 'record') {
      var w = S.waste;
      var n = (w.sorted.needle ? 1 : 0) + (w.sorted.swab ? 1 : 0) + (w.sorted.gloves ? 1 : 0);
      if (w.sorted.needle) h += '<div class="v2-binitem" style="left:19%;top:31%;">' + ic('catheter') + '</div>';
      if (w.sorted.swab) h += '<div class="v2-binitem" style="left:73%;top:31%;">' + ic('swab') + '</div>';
      if (w.sorted.gloves) h += '<div class="v2-binitem" style="left:81%;top:31%;">' + ic('gloves') + '</div>';
      h += '<div class="v2-card v2-stepcard" style="left:1.2%;top:2%;min-width:176px;"><div class="t">♻️ 폐기물 분리</div>' +
        '<span class="' + (w.sorted.needle ? 'ok' : '') + '">주사바늘 → 손상성 폐기물함</span>' +
        '<span class="' + (w.sorted.swab ? 'ok' : '') + '">소독솜 → 의료폐기물함</span>' +
        '<span class="' + (w.sorted.gloves ? 'ok' : '') + '">장갑 → 의료폐기물함</span>' +
        '<span class="' + (S.hyg2.done ? 'ok' : '') + '">마무리 손위생</span>' +
        '<span class="' + (S.record.submitted ? 'ok' : '') + '">간호기록지 작성·서명</span>' +
        '<div class="note" style="margin-top:4px;">분리배출 ' + n + '/3</div></div>';
    }
    if (id !== 'puncture' && id !== 'thread') { /* 안내 힌트는 펀처 단계에서 하단 표시 */ }
    M.refs.ov.innerHTML = h;
  }
  var TOOLS = {
    prepare: [{ key: 'label', name: '수액백 라벨', sub: '끌거나 눌러 부착', kind: 'card' }, { key: 'tubing', name: '수액세트', sub: '스파이크 연결', kind: 'tubing' }],
    tour: [{ key: 'tourniquet', name: '지혈대', sub: '팔 위로 끌기', kind: 'tourniquet' }],
    dis: [{ key: 'swab', name: '소독솜', sub: '누른 채 원형 소독', kind: 'swab' }],
    secure: [{ key: 'tubing', name: '수액세트', sub: '허브에 연결', kind: 'tubing' }, { key: 'dressing', name: '투명 필름 드레싱', sub: '부위에 덮기', kind: 'dressing' }, { key: 'label', name: '부위 라벨', sub: '10:00 · 22G', kind: 'card' }],
    record: [{ key: 'needle', name: '주사바늘(스타일렛)', sub: '손상성 폐기물', kind: 'catheter' }, { key: 'swab', name: '소독솜', sub: '의료폐기물', kind: 'swab' }, { key: 'gloves', name: '장갑', sub: '의료폐기물', kind: 'gloves' }]
  };
  function toolDone(key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'prepare') return (key === 'label' && S.prep2.label) || (key === 'tubing' && S.prep2.spiked);
    if (id === 'tour') return S.tour.placed;
    if (id === 'secure') return (key === 'tubing' && S.secure.conn) || (key === 'dressing' && S.secure.dressing) || (key === 'label' && S.secure.label);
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="v2-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + (bad ? '불필요' : on ? '담음' : '') + '</small></button>');
      });
    } else if (TOOLS[id]) {
      M.refs.tray.classList.remove('hidden'); list.classList.add('single');
      M.refs.trayTitle.textContent = '이번 단계 도구'; M.refs.traySub.textContent = '눌러서 고른 뒤 무대를 누르거나, 그대로 끌어다 놓으세요';
      TOOLS[id].forEach(function (tl) {
        var done = toolDone(tl.key), armed = S.armed === tl.key;
        list.insertAdjacentHTML('beforeend', '<button type="button" class="v2-tray-item' + (armed ? ' armed' : '') + (done ? ' sel' : '') + '" data-tool="' + tl.key + '"><span class="tic">' + ic(tl.kind) + '</span><b>' + esc(tl.name) + '</b><small>' + (done ? '완료 ✓' : armed ? '무대를 누르세요' : esc(tl.sub)) + '</small></button>');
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
      /* v2.6.5 — 카운트다운 중에는 [바로 다음 →] 스킵 버튼만 */
      h = '<button type="button" class="v2-cta sub" data-act="v2-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var ready = S.prep.sel.length >= okN;
      h = '<button type="button" class="v2-cta" data-act="v2-prep-done"' + (ready ? '' : ' disabled') + '>준비 완료 →</button>';
    } else if (id === 'verify') {
      var v = S.verify; var ok = v.matched.name && v.matched.reg && v.matched.birth && v.explained;
      h = '<button type="button" class="v2-cta" data-act="v2-verify-done"' + (ok ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'thread') {
      /* v2.6.5 — 8/11은 상단 CTA 버튼 없이 무대에서 직접 3동작 */
      h = '';
    } else if (id === 'rate') {
      /* v2.6.5 — 점적 속도는 목표 범위에서 2.5초 안정화 유지 후 자동 완료(적용 버튼 없음) */
      h = '';
    } else if (id === 'record') {
      if (S.waste.done && !S.hyg2.done) h = '<button type="button" class="v2-cta" data-act="v2-final-hyg">마무리 손위생</button>';
      else if (S.waste.done && S.hyg2.done && !S.record.open && !S.done) h = '<button type="button" class="v2-cta" data-act="v2-open-record">간호기록지 작성 →</button>';
    }
    M.refs.cta.innerHTML = h;
  }

  /* ═══════════════════════════════════════════════════════════════
     실시간 렌더(updateLive) · 루프
     ═══════════════════════════════════════════════════════════════ */
  /* ── 수액 준비(2단계): 수액백 일러스트 + 라벨/클램프/점적통 액면 오버레이 ── */
  /* v2.6.2 — prep_scene.webp(990×605) 실측 좌표: 라벨 [273,140,93,75] · 점적통 [305,383,36,66] · 롤러클램프 중심 (329.5,520) 14° */
  /* v2.6.5 — 클램프 정렬 보정: 수액 줄(회색 곡선)이 위→아래로 오른쪽('\\')으로 휘므로 SVG 회전각은 음수(-)여야 한다
     실측 최적값 — 2/11: 중심(326.1,497) · -7.5° · 28×84 / 10/11: 중심(277.5,483) · -7.0° · 28×84 */
  var PREP_UI = { label: [273, 140, 93, 75], chamber: [305, 383, 36, 66], drop: [322.5, 387], clamp: { cx: 326.1, cy: 497.0, w: 28, h: 84, angle: -7.5 } };
  /* v2.6.2 — 수액 줄 중심선을 일러스트 실제 픽셀에 맞춰 재보정:
     (322,452) 점적통 하단 → (322,480) → (329,520) → (343,560) → (374,600) → 화면 아래로 빠짐 →
     (613,604) 재진입 → (660,586.5) → (700,572.5) → (760,556.5) → (820,549.5) → (850,549.5) → (900,556.5) → (950,571) → (990,587) */
  var PRIME_PATH = 'M 322 452 L 322.5 480 C 323 492 323.8 498 325.5 505 C 327.8 514 330.8 527 335 540 C 338.5 552 347 566 355 578 C 361.5 587 371 597 383.5 610 C 430 636 540 644 590 616 C 598 610 605 605 614 602 C 634 595 650 590 670 582.5 C 700 572 730 563.5 760 556.5 C 790 552 820 549.5 850 549.5 C 880 552 920 561 950 571 C 966 576 980 582.5 990 587';
  function clampKnobKf(gtt) { return 0.10 + (1 - clamp(gtt / 60, 0, 1)) * 0.74; }
  function clampSprite(cx, cy, w, h, gtt, angle) {
    var kf = clampKnobKf(gtt);
    var kh = h * 0.14;
    var ky = -h / 2 + kf * h - kh / 2;
    return '<g transform="translate(' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ') rotate(' + (angle || 0) + ')">' +
      img('clamp_vec.webp', -w / 2, -h / 2, w, h) +
      '<rect id="v2-knob" x="' + (-w * 0.34).toFixed(1) + '" y="' + ky.toFixed(1) + '" width="' + (w * 0.68).toFixed(1) + '" height="' + kh.toFixed(1) + '" rx="' + (kh * 0.42).toFixed(1) + '" fill="#4a9be0" stroke="#1d4f80" stroke-width="2" data-kf="' + kf.toFixed(3) + '"/>' +
      '<path d="M ' + (-w * 0.18).toFixed(1) + ' ' + (-h / 2 + kf * h).toFixed(1) + ' h ' + (w * 0.36).toFixed(1) + '" stroke="#cfe7fb" stroke-width="2" stroke-linecap="round"/></g>';
  }
  function prepareScene() {
    var p2 = S.prep2, pu = PREP_UI;
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + img('prep_scene.webp', 0, 0, 990, 605);
    /* 점적통 액면 오버레이 (실측 점적통 305..341 × 383..449) */
    var lh = clamp(p2.level, 0, 1) * pu.chamber[3];
    h += '<rect id="v2-chlv" x="' + pu.chamber[0] + '" y="' + (pu.chamber[1] + pu.chamber[3] - lh).toFixed(1) + '" width="' + pu.chamber[2] + '" height="' + lh.toFixed(1) + '" rx="7" fill="rgba(126,192,240,.78)" clip-path="url(#v2ChamberClip)"/>';
    h += '<path id="v2-chlvline" d="M ' + pu.chamber[0] + ' ' + (pu.chamber[1] + pu.chamber[3] - lh).toFixed(1) + ' h ' + pu.chamber[2] + '" stroke="#4c95d6" stroke-width="2.4" opacity="' + (p2.level > 0.01 ? 0.9 : 0) + '"/>';
    h += '<circle id="v2-drop" cx="' + pu.drop[0] + '" cy="' + pu.drop[1] + '" r="4.6" fill="#6fb6ee" stroke="#22598f" stroke-width="1.4" opacity="0"/>';
    /* 프라이밍 액체(수액 줄) — 일러스트 회색 수액 줄 중심선 PRIME_PATH 위에 정확히 겹침 */
    h += '<path id="v2-primebase" d="' + PRIME_PATH + '" fill="none" stroke="rgba(238,250,255,.55)" stroke-width="6.5" stroke-linecap="round"/>';
    h += '<path id="v2-primefill" d="' + PRIME_PATH + '" fill="none" stroke="#6fb6ee" stroke-width="5" stroke-linecap="round" pathLength="100" stroke-dasharray="100 100" stroke-dashoffset="' + (100 - clamp(p2.prime, 0, 1) * 100).toFixed(1) + '" opacity="' + (p2.prime > 0.01 ? 0.95 : 0) + '"/>';
    /* 롤러클램프(투명 일러스트) — 실제 수액 줄을 따라 14° 기울여 배치 */
    if (p2.spiked) h += clampSprite(pu.clamp.cx, pu.clamp.cy, pu.clamp.w, pu.clamp.h, p2.clampOpen ? 60 : 0, pu.clamp.angle);
    return h;
  }
  /* ── 점적속도(10단계): 수액 세트 + 연결된 팔 일러스트 ── */
  /* v2.6.2 — infuse_scene.webp 실측: 라벨 [221,177,80,72] · 점적통 [263,372,24,66] · 클램프 중심 (286,500) 13.5° */
  var INF_UI = { label: [221, 177, 80, 72], chamber: [263, 372, 24, 66], drop: [275.5, 380], clamp: { cx: 277.5, cy: 483.0, w: 28, h: 84, angle: -7.0 } };
  function infuseScene() {
    var r = S.rate, iu = INF_UI;
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + img('infuse_scene.webp', 0, 0, 990, 605);
    var lv = clamp(S.prep2.level || 0.45, 0.25, 0.6);
    var lh = lv * iu.chamber[3];
    h += '<rect x="' + iu.chamber[0] + '" y="' + (iu.chamber[1] + iu.chamber[3] - lh).toFixed(1) + '" width="' + iu.chamber[2] + '" height="' + lh.toFixed(1) + '" rx="5" fill="rgba(126,192,240,.78)"/>';
    h += '<circle id="v2-drop" cx="' + iu.drop[0] + '" cy="' + iu.drop[1] + '" r="4.6" fill="#6fb6ee" stroke="#22598f" stroke-width="1.4" opacity="0"/>';
    h += clampSprite(iu.clamp.cx, iu.clamp.cy, iu.clamp.w, iu.clamp.h, S.rate.gtt, iu.clamp.angle);
    h += '<text x="314" y="462" font-size="12.5" font-weight="800" fill="#22598f">클램프</text>';
    return h;
  }
  /* ── 폐기물 분리(11단계): 폐기물함 일러스트 ── */
  function wasteScene() {
    var w = S.waste;
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + img('waste_scene.webp', 0, 0, 990, 605);
    /* 라벨 플레이트 글자 */
    h += '<text x="237" y="330" text-anchor="middle" font-size="16" font-weight="800" fill="#7a4a05">손상성</text>' +
         '<text x="237" y="352" text-anchor="middle" font-size="16" font-weight="800" fill="#7a4a05">폐기물함</text>';
    h += '<text x="768" y="330" text-anchor="middle" font-size="17" font-weight="800" fill="#8c2a2a">의료폐기물</text>' +
         '<text x="768" y="352" text-anchor="middle" font-size="14" font-weight="800" fill="#8c2a2a">전용 용기</text>';
    return h;
  }
  function pullArcsSVG(tf) {
    var h = '<g opacity=".9" pointer-events="none">';
    for (var k = 0; k < 3; k++) h += '<ellipse cx="' + tf.x.toFixed(1) + '" cy="' + (tf.y - 4).toFixed(1) + '" rx="' + (24 + k * 13) + '" ry="' + (9 + k * 5) + '" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="' + (16 + k * 4) + ' 8" opacity="' + (0.95 - k * 0.22) + '"/>';
    h += '</g>';
    return h;
  }
  function catheterInner(shift, o) {
    o = o || {};
    var W = 310, Hs = W * 205 / 900, sc = W / 900;
    var off = o.off || [0, 0];
    var x = shift - 0.9978 * W + off[0], y = -0.439 * Hs + off[1];
    var h = '<g clip-path="url(#v2CathClip)">';   /* v2.6.5 — 클립 경계는 천자 부위(SITE)에 고정, 내용만 정맥 방향으로 전진 */
    if (o.noStylet) {
      /* v2.6.3 — 바늘(스타일렛) 분리 후: 뒷마개·플래시 챔버(px 0~297)를 잘라내고 허브(플랜지·날개·포트)와 카테터 몸통만 남긴다.
         카테터 튜브(px 598~790) 안의 금속 바늘도 맑은 튜브로 덮어 제거하고, 허브 뒤쪽(왼쪽)에 루어락 포트 입구를 그린다. */
      var cutLx = x + 297 * sc;
      h += '<defs><clipPath id="v2CathNoStyletClip"><rect x="' + cutLx.toFixed(1) + '" y="-190" width="' + Math.max(0, -cutLx).toFixed(1) + '" height="380"/></clipPath></defs>';
      h += '<g clip-path="url(#v2CathNoStyletClip)">' + img('cath_vec.webp', x, y, W, Hs) + '</g>';
      var tx1 = x + 598 * sc, tx2 = x + 790 * sc, ty1 = y + 73 * sc, ty2 = y + 103 * sc;
      h += '<rect x="' + tx1.toFixed(1) + '" y="' + ty1.toFixed(1) + '" width="' + (tx2 - tx1).toFixed(1) + '" height="' + (ty2 - ty1).toFixed(1) + '" rx="3" fill="#dff4f2" stroke="' + OUT + '" stroke-width="1.6"/>';
      h += '<path d="M ' + (tx1 + 2).toFixed(1) + ' ' + (ty1 + 3).toFixed(1) + ' H ' + (tx2 - 4).toFixed(1) + '" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>';
      /* 허브 뒤쪽(왼쪽) 루어락 포트 입구 */
      var pcx = x + 318 * sc, pcy = y + 88 * sc;
      h += '<ellipse cx="' + pcx.toFixed(1) + '" cy="' + pcy.toFixed(1) + '" rx="8.3" ry="11.2" fill="#173b56" stroke="' + OUT + '" stroke-width="2"/>';
      h += '<ellipse cx="' + (pcx + 0.5).toFixed(1) + '" cy="' + pcy.toFixed(1) + '" rx="5.4" ry="7.4" fill="#2b6ea3" opacity=".9"/>';
      h += '<ellipse cx="' + (pcx + 1.0).toFixed(1) + '" cy="' + pcy.toFixed(1) + '" rx="2.8" ry="4.2" fill="#12293d"/>';
      /* v2.6.5 — 스타일렛(뒷마개·플래시 챔버)을 왼쪽으로 빼는 중: 캡 부분만 잘라 왼쪽으로 이동·마무리 페이드 */
      if (o.pull != null && o.pull < 1) {
        var pullLx = clamp(o.pull, 0, 1) * THREAD_PULL_SCENE;
        var fade = o.pull > 0.84 ? Math.max(0, (1 - o.pull) / 0.16) : 1;
        var sx = x - pullLx;
        var styClipX = sx - 4, styClipW = 300 * sc + 8;
        h += '<defs><clipPath id="v2CathStyletClip"><rect x="' + styClipX.toFixed(1) + '" y="-190" width="' + styClipW.toFixed(1) + '" height="380"/></clipPath></defs>';
        h += '<g opacity="' + fade.toFixed(3) + '"><g clip-path="url(#v2CathStyletClip)">' + img('cath_vec.webp', sx, y, W, Hs) + '</g></g>';
      }
    } else {
      h += img('cath_vec.webp', x, y, W, Hs);
      if (o.flash) {
        h += '<rect x="' + (x + 0.545 * W).toFixed(1) + '" y="' + (y + 0.30 * Hs).toFixed(1) + '" width="' + (0.062 * W).toFixed(1) + '" height="' + (0.28 * Hs).toFixed(1) + '" rx="3" fill="rgba(214,54,60,.88)"/>';
        h += '<rect x="' + (x + 0.30 * W).toFixed(1) + '" y="' + (y + 0.335 * Hs).toFixed(1) + '" width="' + (0.17 * W).toFixed(1) + '" height="' + (0.20 * Hs).toFixed(1) + '" rx="4" fill="rgba(214,54,60,.5)"/>';
      }
    }
    h += '</g>';
    return h;
  }
  function puncTipY(angle, depth) { return 54 + 0.8 * depth * Math.sin(angle * Math.PI / 180); }
  function puncDepthPx() { return S.punc.depth; }
  function updateLive() {
    if (!M || !S || !M.refs.svg) return;
    var i = curStepIdx(), id = STEPS[i].id;
    var f = frameBox(); if (!f) return;
    /* 지혈대 그룹 */
    var tg = $('v2-tourg');
    if (tg) {
      var showT = (S.tour.placed || S.tour.dragging) && id !== 'record' && id !== 'rate' && id !== 'prepare' && id !== 'prep';
      var tkey = leShow(showT, S.tour.cm, S.tour.released);
      if (tg.getAttribute('data-key') !== tkey) {
        tg.setAttribute('data-key', tkey);
        tg.innerHTML = showT ? (S.tour.released ? '<g opacity=".3" transform="translate(40 0)">' + tourniquetInner(WRIST_X + S.tour.cm * CM_PX) + '</g>' : tourniquetInner(WRIST_X + S.tour.cm * CM_PX)) : '';
      }
    }
    /* 손가락(피부 고정) 그룹 */
    var fg = $('v2-fingerg');
    if (fg) {
      if (id === 'skinfix' || id === 'puncture' || id === 'thread') {
        var tf = fingerTip();
        var near = S.drag && S.drag.mode === 'finger' && Math.hypot(tf.x - FINGER_TARGET[0], tf.y - FINGER_TARGET[1]) < 42;
        var fk = tf.x.toFixed(1) + '|' + tf.y.toFixed(1) + '|' + ((S.punc.fixed ? 1 : 0) + (near ? 2 : 0));
        if (fg.getAttribute('data-key') !== fk) {
          fg.setAttribute('data-key', fk);
          fg.innerHTML = img('finger_vec.webp', tf.x - FINGER_IMG.tipX * FINGER_IMG.w, tf.y - FINGER_IMG.tipY * FINGER_IMG.h, FINGER_IMG.w, FINGER_IMG.h) + ((S.punc.fixed || near) ? pullArcsSVG(tf) : '');
        }
      } else if (fg.innerHTML) { fg.innerHTML = ''; fg.setAttribute('data-key', ''); }
    }
    if (id === 'prepare') {
      var p2 = S.prep2;
      var lyh = clamp(p2.level, 0, 1) * PREP_UI.chamber[3];
      var lv = $('v2-chlv'); if (lv) { lv.setAttribute('y', (PREP_UI.chamber[1] + PREP_UI.chamber[3] - lyh).toFixed(1)); lv.setAttribute('height', Math.max(0, lyh).toFixed(1)); }
      var lln = $('v2-chlvline'); if (lln) { lln.setAttribute('d', 'M ' + PREP_UI.chamber[0] + ' ' + (PREP_UI.chamber[1] + PREP_UI.chamber[3] - lyh).toFixed(1) + ' h ' + PREP_UI.chamber[2]); lln.setAttribute('opacity', p2.level > 0.01 ? '0.9' : '0'); }
      var pf = $('v2-primefill'); if (pf) { pf.setAttribute('stroke-dashoffset', (100 - clamp(p2.prime, 0, 1) * 100).toFixed(1)); pf.setAttribute('opacity', p2.prime > 0.01 ? '0.95' : '0'); }
      var kn2 = $('v2-knob');
      if (kn2) { var kf2 = clampKnobKf(p2.clampOpen ? 60 : 0); var kh2 = PREP_UI.clamp.h * 0.14; kn2.setAttribute('y', (-PREP_UI.clamp.h / 2 + kf2 * PREP_UI.clamp.h - kh2 / 2).toFixed(1)); kn2.setAttribute('data-kf', kf2.toFixed(3)); }
      var ll = $('v2-lvl'); if (ll) ll.textContent = Math.round(p2.level * 100) + '%';
      var pp = $('v2-primepct'); if (pp) pp.textContent = Math.round(p2.prime * 100) + '%';
      var pn = $('v2-prime-needle'); if (pn) pn.style.left = Math.round(clamp(p2.level, 0, 1) * 100) + '%';
    }
    if (id === 'dis') {
      var cells = M.refs.svg.querySelectorAll('.v2-dcell');
      for (var k = 0; k < cells.length; k++) {
        var cnt = S.dis.cells[k] || 0;
        /* v2.6.5 — 칸당 2회 문지름: 0 미소독(흰색) → 1회 옅은 파랑 → 2회 진한 파랑 */
        cells[k].setAttribute('fill', cnt >= 2 ? '#3d8fd6' : cnt === 1 ? '#9cc8f0' : 'rgba(255,255,255,.75)');
        cells[k].setAttribute('stroke', cnt >= 2 ? '#22598f' : cnt === 1 ? '#4b93cf' : '#7fb4e8');
      }
      var sw = $('v2-swabcur');
      if (sw) {
        var uv = S.dis.cur;
        if (uv && (S.dis.phase === 'scrub')) { sw.style.display = 'block'; sw.style.left = (uv.u * 100) + '%'; sw.style.top = (uv.v * 100) + '%'; }
        else sw.style.display = 'none';
      }
      var dc = $('v2-discard');
      if (dc) {
        var v = dc.querySelector('.v'); if (v) v.innerHTML = (S.dis.phase === 'dry' ? Math.max(0, Math.ceil(S.dis.dryT)) : Math.round(S.dis.cov * 100)) + '<small>' + (S.dis.phase === 'dry' ? '초 건조' : '%') + '</small>';
        var bi = dc.querySelector('.bar i'); if (bi) bi.style.width = (S.dis.phase === 'dry' ? (S.dis.dryT / COUNTDOWN_DUR * 100) : S.dis.cov * 100) + '%';
        dc.classList.toggle('dry', S.dis.phase === 'dry');
        var dn = $('v2-disnote'); if (dn) dn.textContent = S.dis.phase === 'dry' ? '자연 건조 중… 문지르지 마세요' : '중심 → 바깥 원형 2회 (32칸) · 자연 건조';
      }
    }
    if (id === 'puncture') {
      var pn2 = S.punc, a = pn2.angle, rad = a * Math.PI / 180;
      var shift = pn2.depth * 0.62;
      var ck = 'p|' + a + '|' + pn2.depth.toFixed(1) + '|' + (pn2.flash ? 1 : 0) + '|' + pn2.sub;
      var cg = $('v2-cathg');
      if (cg && cg.getAttribute('data-key') !== ck) {
        cg.setAttribute('data-key', ck);
        cg.setAttribute('transform', 'translate(' + SITE.u + ' ' + SITE.v + ') rotate(' + a + ')');
        cg.innerHTML = catheterInner(shift, { flash: pn2.flash });
      }
      var ag = $('v2-angleg');
      if (ag && ag.getAttribute('data-key') !== ck) {
        ag.setAttribute('data-key', ck);
        var bx = -150 * Math.cos(rad), by = -150 * Math.sin(rad);
        ag.innerHTML = '<g transform="translate(' + SITE.u + ' ' + SITE.v + ')">' +
          '<line x1="-150" y1="0" x2="26" y2="0" stroke="#2f79bf" stroke-width="2.4" stroke-dasharray="7 6" opacity=".75"/>' +
          '<path d="M -150 0 A 150 150 0 0 1 ' + bx.toFixed(1) + ' ' + by.toFixed(1) + '" fill="none" stroke="#2f79bf" stroke-width="3.4" stroke-linecap="round"/>' +
          '<circle cx="' + bx.toFixed(1) + '" cy="' + by.toFixed(1) + '" r="5" fill="#2f79bf"/></g>';
      }
      var big = $('v2-angbig');
      if (big) {
        var hubLx = shift - 150;
        var hx = SITE.u + hubLx * Math.cos(rad) + 18, hy = SITE.v + hubLx * Math.sin(rad) + 44;
        big.style.left = (hx / FW * 100) + '%'; big.style.top = (hy / FH * 100) + '%';
        big.textContent = Math.round(a) + '°';
      }
      var fb = $('v2-flashbadge');
      if (fb) {
        var fbx = SITE.u + (shift - 230) * Math.cos(rad), fy = SITE.v + (shift - 230) * Math.sin(rad) - 30;
        fb.style.left = clamp(fbx / FW * 100, 8, 86) + '%'; fb.style.top = clamp(fy / FH * 100, 8, 90) + '%';
        fb.classList.toggle('on', !!pn2.flash);
      }
      var pca = $('v2-pc-ang'); if (pca) pca.textContent = Math.round(a) + '°';
      var pcn = $('v2-pc-needle'); if (pcn) pcn.style.left = clamp((a - 5) / 55 * 100, 0, 100) + '%';
      var pct = $('v2-pc-note'); if (pct) pct.textContent = '목표 15~30° · 깊이 ' + Math.round(pn2.depth / 150 * 100) + '%' + (pn2.sub === 'insert' ? '' : pn2.sub === 'flat' ? ' · 역혈 확인' : ' · 천자 완료');
      /* 인셋(옆에서 본 모습) 실시간 동기화 */
      var nx = 46 + pn2.depth * 0.8 * Math.cos(rad), ny = 54 + pn2.depth * 0.8 * Math.sin(rad);
      var n1 = $('v2-inset-needle'), n2 = $('v2-inset-needle2'), hub = $('v2-inset-hub'), tip = $('v2-inset-tip'), bl = $('v2-inset-blood');
      if (n1) { n1.setAttribute('x2', nx.toFixed(1)); n1.setAttribute('y2', ny.toFixed(1)); }
      if (n2) { n2.setAttribute('x2', nx.toFixed(1)); n2.setAttribute('y2', ny.toFixed(1)); n2.setAttribute('opacity', pn2.flash ? '1' : '0'); }
      if (hub) hub.setAttribute('transform', 'rotate(' + a + ' 46 54)');
      if (tip) { tip.setAttribute('cx', nx.toFixed(1)); tip.setAttribute('cy', ny.toFixed(1)); tip.setAttribute('opacity', pn2.flash ? '1' : '0'); }
      if (bl) {
        if (pn2.flash) { var bx2 = Math.max(52, Math.min(240, nx - 14)); bl.setAttribute('x', bx2.toFixed(1)); bl.setAttribute('width', (246 - bx2).toFixed(1)); bl.setAttribute('opacity', '1'); }
        else bl.setAttribute('opacity', '0');
      }
      var tfx = $('v2-fixedtag'); if (tfx) tfx.style.display = 'block';
    }
    if (id === 'thread' || id === 'secure') {
      var thr = S.thread, sec = S.secure;
      var needle = id === 'thread' && thr.sub !== 't2' && thr.sub !== 'done';
      var cg0 = cathGeom();
      var shiftT = cg0.shift;
      var ang = cg0.ang;
      var offT = cathLocalOffset(cg0.adv || 0);
      var advK = Math.round((cg0.adv || 0) * 200);
      var pullK = id === 'thread' && thr.sub === 't2' ? Math.round((thr.pull || 0) * 100) : 0;
      var tk = id + '|' + (id === 'thread' ? thr.sub + (thr.threaded ? 'T' : '') + pullK : 'sec' + sec.conn) + '|' + (cg0.noStylet ? 'ns' : 'st') + '|' + advK;
      var cg2 = $('v2-cathg');
      if (cg2 && cg2.getAttribute('data-key') !== tk) {
        cg2.setAttribute('data-key', tk);
        cg2.setAttribute('transform', 'translate(' + SITE.u + ' ' + SITE.v + ') rotate(' + ang + ')');
        cg2.innerHTML = catheterInner(shiftT, { flash: needle, noStylet: cg0.noStylet, pull: cg0.pull, off: offT });
      }
      if (id === 'thread') {
        /* v2.6.5 — 8/11 진행률 카드 + 탐침 가이드 위치 실시간 추적 */
        var prog = thr.sub === 't1' ? (thr.adv || 0) : (thr.sub === 't2' ? (thr.pull || 0) : 0);
        var tpct = $('v2-th-pct'); if (tpct) tpct.textContent = String(Math.round(prog * 100));
        var tbar = $('v2-th-bar'); if (tbar) tbar.style.width = Math.round(prog * 100) + '%';
        var hgEl = document.querySelector('.v2-hubguide');
        if (hgEl) { var hp0 = cathPoint(475, 100); hgEl.style.left = (hp0.x / FW * 100).toFixed(2) + '%'; hgEl.style.top = (hp0.y / FH * 100).toFixed(2) + '%'; }
        var sgEl = document.querySelector('.v2-styletguide');
        if (sgEl) { var cp0 = styletCapPoint(); sgEl.style.left = (cp0.x / FW * 100).toFixed(2) + '%'; sgEl.style.top = (cp0.y / FH * 100).toFixed(2) + '%'; }
      }
      if (id === 'skinfix' || id === 'skinfix2') { /* noop */ }
      if (id === 'secure') {
        /* v2.6.3 — 투명 필름 드레싱을 밀착률에 따라 실시간 갱신(들뜸→기포·주름 소멸→광택 밀착) */
        var dg = $('v2-dressingg');
        if (dg) {
          var dk = (sec.dressing ? 1 : 0) + '|' + Math.round(sec.smooth * 100);
          if (dg.getAttribute('data-key') !== dk) {
            dg.setAttribute('data-key', dk);
            dg.innerHTML = sec.dressing ? dressingSVG(sec.smooth) : '';
          }
        }
        var dp = $('v2-dres-pct'); if (dp) dp.textContent = String(Math.round(sec.smooth * 100));
        var db = $('v2-dres-bar'); if (db) db.style.width = Math.round(sec.smooth * 100) + '%';
      }
      var ag2 = $('v2-angleg'); if (ag2 && ag2.innerHTML) ag2.innerHTML = '';
      /* 인셋(스레드 단계) */
      var n1b = $('v2-inset-needle'), n2b = $('v2-inset-needle2'), tipb = $('v2-inset-tip'), blb = $('v2-inset-blood'), hubb = $('v2-inset-hub');
      if (n1b) {
        var rad2 = ang * Math.PI / 180; var dd = id === 'thread' ? (thr.sub === 't0' ? 130 : needle ? 132 : 96) : 60;
        var nx2 = 46 + dd * 0.8 * Math.cos(rad2), ny2 = 54 + dd * 0.8 * Math.sin(rad2);
        n1b.setAttribute('x2', nx2.toFixed(1)); n1b.setAttribute('y2', ny2.toFixed(1)); n1b.setAttribute('opacity', needle || id === 'secure' ? '0' : '1');
        if (n2b) { n2b.setAttribute('x2', nx2.toFixed(1)); n2b.setAttribute('y2', ny2.toFixed(1)); n2b.setAttribute('opacity', '0'); }
        if (hubb) hubb.setAttribute('transform', 'rotate(' + ang + ' 46 54)');
        if (tipb) { tipb.setAttribute('cx', nx2.toFixed(1)); tipb.setAttribute('cy', ny2.toFixed(1)); tipb.setAttribute('opacity', '1'); }
        if (blb) { var bx3 = Math.max(52, Math.min(240, nx2 - 14)); blb.setAttribute('x', bx3.toFixed(1)); blb.setAttribute('width', (246 - bx3).toFixed(1)); blb.setAttribute('opacity', '1'); }
      }
    }
    if (id === 'rate') {
      var r = S.rate;
      var ge = $('v2-gtt'); if (ge) ge.textContent = String(Math.round(r.gtt));
      var gn = $('v2-gtt-needle'); if (gn) gn.style.left = clamp(r.gtt / 60 * 100, 0, 100) + '%';
      var kn = $('v2-knob');
      if (kn) { var kf3 = clampKnobKf(r.gtt); var kh3 = INF_UI.clamp.h * 0.14; kn.setAttribute('y', (-INF_UI.clamp.h / 2 + kf3 * INF_UI.clamp.h - kh3 / 2).toFixed(1)); kn.setAttribute('data-kf', kf3.toFixed(3)); }
      var rn = $('v2-rate-note');
      if (rn) {
        if (!r.done && r.gtt >= 20 && r.gtt <= 22) rn.innerHTML = '점적 안정화 유지 중… <b>' + Math.max(0, RATE_HOLD - r.holdT).toFixed(1) + '초</b> / ' + RATE_HOLD + '초 (그대로 두세요)';
        else if (!r.done) rn.innerHTML = '처방: (500 mL × 20 gtt/mL) ÷ (8시간 × 60분) = 20.8 → <b>21 gtt/min</b> (20~22)';
        else if (!r.siteChecked) rn.innerHTML = '처방 속도 21 gtt/min 안정화 확인 ✓ — 주입 부위를 확인하세요';
      }
    }
    if (id === 'skinfix') {
      /* v2.6.5 — 피부 고정 유지 게이지 */
      var ht = $('v2-holdtag');
      if (ht) {
        var showH = !!S.drag && S.drag.mode === 'finger' && !S.punc.fixed;
        ht.style.display = showH ? 'inline-flex' : 'none';
        var hpct = $('v2-holdpct'); if (hpct) hpct.textContent = Math.round(Math.min(1, (S.skf.hold || 0) / SKINFIX_HOLD) * 100) + '%';
        var hbar = $('v2-holdbar'); if (hbar) hbar.style.width = Math.round(Math.min(1, (S.skf.hold || 0) / SKINFIX_HOLD) * 100) + '%';
      }
    }
    if (id === 'record') {
      var cr = $('v2-countchip'); /* 없음 */
    }
  }
  function leShow(show, cm, rel) { return show ? ('t|' + cm.toFixed(2) + '|' + (rel ? 1 : 0)) : 'none'; }

  function loop(ts) {
    if (!M || M.dead) return;
    var dt = Math.min(0.08, Math.max(0, (ts - M.last) / 1000)); M.last = ts;
    var el = Math.floor((Date.now() - S.startAt) / 1000);
    if (el !== M.lastClock) { M.lastClock = el; if (M.refs.elapsed) M.refs.elapsed.textContent = mmss(Math.min(el, 999)); }
    tickHyg(dt);
    var id = STEPS[curStepIdx()].id;
    if (S.complete) {
      /* v2.6.5 — 단계 완료 3초 카운트다운 */
      var c = S.complete; c.t -= dt;
      if (id === 'dis') S.dis.dryT = Math.max(0, c.t);
      if (c.t <= 0) finishCountdown(); else updateCountdownUI();
    } else {
      if (id === 'prepare') tickPrepare(dt);
      if (id === 'dis') tickDis(dt);
      if (id === 'rate') tickRate(dt);
      if (id === 'skinfix') tickSkinfix(dt);
      tickSubLocks(dt);
    }
    updateLive();
    M.raf = requestAnimationFrame(loop);
  }
  function tickSubLocks(dt) {
    var changed = false;
    if (S.prep2 && S.prep2.lockT > 0) { S.prep2.lockT = Math.max(0, S.prep2.lockT - dt); if (S.prep2.lockT === 0) changed = true; }
    if (S.thread && S.thread.lockT > 0) { S.thread.lockT = Math.max(0, S.thread.lockT - dt); if (S.thread.lockT === 0) changed = true; }
    if (changed) { paintOverlay(); paintInst(); }
  }
  function tickSkinfix(dt) {
    if (!S.drag || S.drag.mode !== 'finger' || S.punc.fixed) return;
    var tf = fingerTip();
    var near = Math.hypot(tf.x - FINGER_TARGET[0], tf.y - FINGER_TARGET[1]) < 44;
    if (near) S.skf.hold = Math.min(SKINFIX_HOLD, (S.skf.hold || 0) + dt);
    else S.skf.hold = 0;
  }

  /* ── 단계 타이머 ── */
  function tickPrepare(dt) {
    var p = S.prep2;
    if (p.sub !== 'prime' || p.lockT > 0) return;
    if (p.filling) {
      p.level = clamp(p.level + dt * 0.26, 0, 1);   /* v2.6.5 — 0.42 → 0.26/s (천천히 차오름) */
      if (p.level > 0.64) {
        addErr('skill', '점적통이 너무 많이 찼어요 — 1/3~1/2만 채우세요', 'p2-over');
        p.level = 0.5; p.filling = false;
      }
      paintInst();
    }
    if (p.priming) {
      p.prime = clamp(p.prime + dt / 4.5, 0, 1);     /* v2.6.5 — 2.2s → 4.5s 프라이밍 */
      if (p.prime >= 1) { p.priming = false; p.clampOpen = false; p.closed = true; p.sub = 'done'; fx('drip'); toast('프라이밍 완료 — 클램프를 잠갔어요', 'ok'); completeStep('수액 준비 완료'); }
    }
  }
  function tickDis(dt) { /* v2.6.5 — 자연 건조 3초 카운트다운은 S.complete가 담당 */ }
  function tickRate(dt) {
    var r = S.rate;
    if (!r.done) {
      if (r.gtt >= 20 && r.gtt <= 22) {
        r.holdT += dt;
        if (r.holdT >= RATE_HOLD) { r.done = true; r.holdT = 0; fx('tap'); toast('처방 속도 21 gtt/min 안정화 확인 ✓', 'ok'); paintOverlay(); paintCta(); paintInst(); }
      } else r.holdT = 0;
    } else if (!r.siteChecked) {
      /* 방울 낙하 */
      if (r.gtt > 0.5) {
        r.dropAcc += dt;
        var iv = 60 / r.gtt;
        if (r.dropAcc >= iv) {
          r.dropAcc -= iv; fx('drip');
          var dp = $('v2-drop');
          if (dp) { dp.style.transition = 'none'; dp.style.transform = 'translateY(0px)'; dp.style.opacity = '1'; void dp.getBoundingClientRect(); dp.style.transition = 'transform .34s linear, opacity .34s'; dp.style.transform = 'translateY(48px)'; dp.style.opacity = '0'; }
        }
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
  /* v2.6.2 — 꾹 누르기만으로는 절대 진행되지 않는다. 실제 문지름 이동(hygMove)에서만 진행 */
  function tickHyg() {}
  function hygInRing(hy, px, py, w, h) {
    var cur = HYG_STEPS[Math.min(5, hy.step)]; if (!cur) return false;
    var cx = cur.cx * w, cy = cur.cy * h;
    /* v2.6.3 — 보이는 파란 원(.v2-hyg-ring: 프레임 폭 30%·높이 48%의 타원) 내부만 문지름으로 인정 */
    var nx = (px - cx) / (w * 0.15), ny = (py - cy) / (h * 0.24);
    return (nx * nx + ny * ny) <= 1.0;
  }
  function hygMove(cx, cy) {
    var hy = hygState(); var d = S && S.drag;
    if (!M || !hy || hy.phase !== 'step' || !d || d.mode !== 'hyg') return;
    var f = document.querySelector('.v2-hyg-frame'); if (!f) return;
    var r = f.getBoundingClientRect(); if (r.width < 20 || r.height < 20) return;
    var px = cx - r.left, py = cy - r.top;
    var dx = cx - d.lastX, dy = cy - d.lastY; var dist = Math.sqrt(dx * dx + dy * dy);
    d.lastX = cx; d.lastY = cy;
    /* v2.6.3 — 매 pointermove마다 현재 좌표가 현재 단계의 파란 원 안일 때만 이동 거리를 누적. 원 밖은 0% 증가 + 안내 */
    if (!hygInRing(hy, px, py, r.width, r.height)) {
      if (dist > 2.5 && performance.now() - (hy._outHintAt || 0) > 1600) {
        hy._outHintAt = performance.now();
        toast('파란 원(현재 부위) 안을 문지르세요', 'info');
      }
      return;
    }
    /* v2.6.2 — 손가락 미세 떨림(수 px)이나 꾹 누르기는 이동으로 인정하지 않는다(이벤트당 2.5px 이상 실제 문지름만 누적) */
    if (dist < 2.5) return;
    /* v2.6.3 — 게이지 속도 하향: 기존 프레임 폭 0.30(≈130px) → 0.75(약 2.5배, ≈340~390px). 실기기 손가락으로 1단계당 약 1.5~2초 문지름 */
    var need = Math.max(120, r.width * 0.75);
    hy.need = need;
    hy.moved = Math.min(need, (hy.moved || 0) + Math.min(dist, 36));
    hy.prog = hy.moved / need;
    var bar = document.querySelector('.v2-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('v2-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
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
    /* 2D 벡터 손(두 손) + 거품 */
    var h = '<rect x="0" y="0" width="990" height="605" fill="#e9f4fb"/>' +
      '<path d="M 0 470 C 240 430 520 520 760 470 C 860 448 930 470 990 456 L 990 605 L 0 605 Z" fill="#d6e9f7"/>' +
      '<rect x="60" y="40" width="870" height="530" rx="30" fill="#f6fbfe" stroke="' + OUT + '" stroke-width="3"/>';
    /* 왼손(뒤) */
    function hand(cx, cy, flip, rot) {
      var s = '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + rot + ') scale(' + (flip ? -1 : 1) + ' 1)">';
      s += capsule(-70, -60, 20, -150, 40, C.skin) + capsule(-40, -40, 105, -105, 40, C.skin) + capsule(-6, -10, 140, -40, 40, C.skin) + capsule(20, 26, 150, 30, 40, C.skin) + capsule(-80, 30, -40, 120, 44, C.skin);
      s += '<rect x="-120" y="-110" width="230" height="230" rx="70" fill="' + C.skin + '" stroke="' + OUT + '" stroke-width="3"/>';
      s += '<path d="M -60 -20 C -10 20 60 30 100 10" fill="none" stroke="' + C.skinSh + '" stroke-width="4" stroke-linecap="round" opacity=".8"/>';
      return s + '</g>';
    }
    h += hand(420, 330, false, -24) + hand(585, 300, true, 24);
    /* 거품 */
    var b = [[470, 170, 16], [440, 120, 10], [520, 120, 12], [560, 170, 15], [600, 120, 9], [380, 200, 9], [640, 230, 11], [540, 90, 8], [420, 250, 7], [610, 90, 6]];
    b.forEach(function (x) { h += '<circle cx="' + x[0] + '" cy="' + x[1] + '" r="' + x[2] + '" fill="#ffffff" stroke="#7fb4e8" stroke-width="2.2"/><circle cx="' + (x[0] - x[2] * 0.3) + '" cy="' + (x[1] - x[2] * 0.3) + '" r="' + (x[2] * 0.28) + '" fill="#bfe0f6"/>'; });
    /* 손소독제 펌프 */
    h += '<g transform="translate(820 380)"><rect x="0" y="40" width="86" height="140" rx="18" fill="#ffffff" stroke="' + OUT + '" stroke-width="3"/><rect x="16" y="80" width="54" height="52" rx="8" fill="#dceefc" stroke="#7fa3c2" stroke-width="2.4"/><path d="M 26 40 v-28 h 46 v 20" fill="none" stroke="' + OUT + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="76" cy="24" r="12" fill="#9fd0f5" stroke="' + OUT + '" stroke-width="2.6"/></g>';
    return h;
  }
  function hygHTML() {
    var hy = hygState(); if (!hy) return '';
    var methodName = hy.method === 'soap' ? '물과 비누 6단계 손위생' : '손소독제 6단계 손위생';
    var cur = hy.phase === 'step' ? HYG_STEPS[Math.min(5, hy.step)] : null;
    var h = '<div class="v2-cover" id="v2-hyg-cover"><div class="v2-hygcard">' +
      '<div class="v2-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="v2-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="v2-hyg-body">' +
        '<div class="v2-hyg-frame" id="v2-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
          '<svg class="v2-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="v2-hyg-img" id="v2-hyg-img" src="' + ASSET + 'hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="v2-hyg-ring" id="v2-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="v2-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="v2-hyg-step">' + methodName + '</div><div class="v2-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="v2-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="v2-hyg-cta"><button type="button" data-act="v2-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="v2-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="v2-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="v2-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="v2-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="v2-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="v2-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, v = S.vitals, rx = S.rx;
    return '<div class="v2-emr" id="v2-emr"><div class="v2-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="v2-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="v2-emr-sec"><div class="h">대상자</div>' +
        '<div class="v2-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="v2-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="v2-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="v2-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="v2-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="v2-emr-row"><span>알레르기</span><b>' + esc(p.allergy || '없음') + '</b></div></div>' +
      '<div class="v2-emr-sec"><div class="h">활력징후</div><div class="v2-emr-vitals">' +
        '<span><em>BP</em>' + esc(v.bp) + '</span><span><em>HR</em>' + esc(v.hr) + '</span><span><em>RR</em>' + esc(v.rr) + '</span><span><em>BT</em>' + esc(v.bt) + '℃</span><span><em>SpO₂</em>' + esc(v.spo2) + '%</span></div></div>' +
      '<div class="v2-emr-sec"><div class="h">처방 (약물 · 용량 · 경로 · 시간)</div>' +
        '<div class="v2-emr-rx">' + esc(S.rxText) + '</div>' +
        '<div class="v2-emr-row" style="margin-top:4px;"><span>점적계수</span><b>' + rx.fac + ' gtt/mL (일반 수액세트)</b></div>' +
        '<div class="v2-emr-row"><span>처방 점적속도</span><b>' + rx.targetGtt + ' gtt/min (20~22)</b></div>' +
        '<div class="v2-emr-row"><span>주입 부위</span><b>우측 전완 요측피정맥 · 22G</b></div></div>' +
      '</div>';
  }
  function recordHTML() {
    var r = S.record, p = S.patient, rx = S.rx;
    var doneN = r.checks.filter(Boolean).length;
    var h = '<div class="v2-cover" id="v2-rec-cover"><div class="v2-record">' +
      '<div class="v2-rec-hd"><b>🗒 간호기록지</b><span class="stamp">' + stampText() + '</span><button type="button" class="x v2-hyg-hd x" data-act="v2-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;">×</button></div>' +
      '<div class="v2-rec-body">' +
        '<div class="v2-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="v2-rec-sec"><div class="lb">수행 기록 <em>자동 기록값을 확인하세요</em></div><div class="v2-rec-grid">' +
          '<div class="v2-rec-field"><span>수액</span><b>5% DW 500 mL (IV)</b></div>' +
          '<div class="v2-rec-field"><span>처방 시간</span><b>' + rx.rangeText + '</b></div>' +
          '<div class="v2-rec-field"><span>점적계수</span><b>' + rx.fac + ' gtt/mL</b></div>' +
          '<div class="v2-rec-field"><span>점적속도</span><b>' + rx.targetGtt + ' gtt/min</b></div>' +
          '<div class="v2-rec-field"><span>천자 부위</span><b>우측 전완 요측피정맥</b></div>' +
          '<div class="v2-rec-field"><span>카테터</span><b>22G · 역혈 확인</b></div>' +
          '<div class="v2-rec-field"><span>지혈대</span><b>' + (S.tour.cm || 13.4).toFixed(1) + ' cm</b></div>' +
          '<div class="v2-rec-field"><span>주입 시작</span><b>10:00</b></div>' +
        '</div></div>' +
        '<div class="v2-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RECORD_CHECKS.length + '</em></div><div class="v2-rec-checks">';
    RECORD_CHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="v2-rec-check' + (on ? ' on' : '') + '" data-act="v2-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="v2-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="v2-rec-resps">';
    RECORD_RESPS.forEach(function (t) { h += '<button type="button" class="v2-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="v2-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="v2-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="v2-rec-note" id="v2-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="v2-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="v2-rec-submit"' + (doneN === RECORD_CHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var h = '<div class="v2-cover" id="v2-res-cover"><div class="v2-result">' +
      '<div class="v2-res-top">' +
        '<div class="v2-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="v2-res-title"><div class="k">핵심기본간호술 4.1판 · 평가항목 6</div><h2>06 정맥 수액 주입</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="v2-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="v2-res-body">' +
        '<div class="v2-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="v2-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="v2-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="v2-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="v2-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="v2-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      (window.NS_CLINICAL_TIPS ? NS_CLINICAL_TIPS.simResultHTML(6) : '') +
      '<div class="v2-res-ft"><button type="button" class="retry" data-act="v2-retry">다시 연습하기</button><button type="button" class="exit" data-act="v2-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="v2-cover v2-exitcover" id="v2-exitcover"><div class="v2-exitcard" role="dialog" aria-modal="true" aria-labelledby="v2-exit-title">' +
      '<div class="v2-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="v2-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="v2-exit-actions"><button type="button" class="stay" data-act="v2-exit-stay">계속 연습</button><button type="button" class="leave" data-act="v2-exit-leave">나가기</button></div>' +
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
    var __hi = M.refs.fx.querySelector('#v2-hyg-img');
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
    if (id === 'prepare') { S.prep2.sub = S.prep2.label ? (S.prep2.spiked ? (S.prep2.prime >= 1 ? 'done' : 'prime') : 'spike') : (S.prep2.checked ? 'label' : 'check'); S.prep2.filling = false; S.prep2.priming = false; S.prep2.lockT = 0; }
    if (id === 'dis') { S.dis = { cov: 0, phase: 'scrub', cells: {}, cellT: {}, dryT: 0, done: false, cur: null }; }
    if (id === 'skinfix') { S.punc.fixed = false; S.punc.dragMode = null; S.skf = { hold: 0 }; }
    if (id === 'puncture') { S.punc.angle = 45; S.punc.depth = 0; S.punc.sub = 'insert'; S.punc.flash = false; S.punc.done = false; }
    if (id === 'thread') { S.thread = { sub: 't0', released: false, threaded: false, needleOut: false, adv: 0, pull: 0, lockT: 0 }; }
    if (id === 'secure') { S.secure.conn = false; S.secure.dressing = false; S.secure.smooth = 0; S.secure.label = false; }
    if (id === 'rate') { S.rate.gtt = 0; S.rate.holdT = 0; S.rate.done = false; S.rate.siteChecked = false; S.rate.dropAcc = 0; if (!S.prep2.level) S.prep2.level = 0.45; }
    if (id === 'record') {
      S.waste = { sorted: { needle: false, swab: false, gloves: false }, wrong: {}, done: false };
      S.hyg2 = { done: false, open: false, step: 0, prog: 0, down: false, phase: 'idle' };
      S.record = { open: false, checks: [false, false, false, false, false, false, false, false, false], resp: '', note: '', submitted: false };
      S.hyg2.done = false;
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
    /* v2.6.5 — 바로 튕기지 않고 3초 카운트다운(3→2→1) 후 자동 전환 */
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(6, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(),
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: STEPS[k].tag, ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(6, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__IV2_SESSION = { key: window.__IV2_SESSION.key, S: S };
    M.lastStepKey = ''; M.lastCathKey = '';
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
    M.homeBtn = M.root.querySelector('.v2-home');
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
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'v2-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
  function toolKind(key) { var id = STEPS[curStepIdx()].id; if (TOOLS[id]) { for (var k = 0; k < TOOLS[id].length; k++) if (TOOLS[id][k].key === key) return TOOLS[id][k].kind; } return trayList(key); }
  function toolName(key) { var id = STEPS[curStepIdx()].id; if (TOOLS[id]) { for (var k = 0; k < TOOLS[id].length; k++) if (TOOLS[id][k].key === key) return TOOLS[id][k].name; } return key; }

  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    /* 손위생 모달 바깥(어두운 배경) 클릭 → 닫기 */
    if (t.id === 'v2-hyg-cover') { closeHyg(); return; }
    /* v2.6.3 — 이탈 확인 모달 배경은 '실제로 눌렀다가 뗐을 때'만 닫히도록 pointerdown 시각을 기록 */
    if (t.id === 'v2-exitcover') { M._exitBgAt = performance.now(); return; }
    /* 손위생 모달 프레임: 파란 원 안에서만 시작 — 실제로 문질러 움직여야 진행된다(꾹 누르기 무효) */
    if (t.closest && t.closest('.v2-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.v2-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#v2-fx')) return;
    if (S.complete && t.closest && t.closest('#v2-frame')) {
      /* v2.6.5 — 카운트다운 중 무대 터치: 진행 차단 + (5/11) 자연 건조 대기 안내 */
      if (STEPS[curStepIdx()].id === 'dis') toast('아직 자연 건조 중이에요 — ' + Math.max(1, Math.ceil(S.complete.t)) + '초만 기다려 주세요', 'info');
      return;
    }
    if (t.closest && t.closest('[data-act]')) {
      /* v2.6.2 — touch-action:none 무대 안의 [data-act] 버튼(스파이크 타겟·핫스팟 등)은 터치 탭에서 click이 합성되지 않을 수 있어 pointerup에서 직접 처리한다 */
      var tapEl = t.closest('[data-act]');
      if (S && e.pointerType && e.pointerType !== 'mouse') S._tapAct = { el: tapEl, x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
      return;
    }
    var trIt = t.closest && t.closest('.v2-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key = trIt.getAttribute('data-tool');
      if (key === 'item' || !key) return;
      if (toolDone(key)) return;
      S.drag = { mode: 'tray', key: key, x0: e.clientX, y0: e.clientY, moved: false, kind: toolKind(key) };
      return;
    }
    if (!t.closest || !t.closest('#v2-frame')) return;
    var uv = uvFromClient(e.clientX, e.clientY); if (!uv) return;
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep' || id === 'verify') return;
    if (id === 'prepare') {
      if (S.prep2.lockT > 0) return;
      if (S.prep2.sub === 'prime') {
        if (uv.u > 0.28 && uv.u < 0.38 && uv.v > 0.60 && uv.v < 0.745) { S.prep2.filling = true; S.drag = { mode: 'pfill' }; return; }
        if (uv.u > 0.295 && uv.u < 0.37 && uv.v > 0.745 && uv.v < 0.90) { toggleClamp(); return; }
      }
      if (S.armed === 'label' || S.armed === 'tubing') { dropAt(uv, S.armed); return; }
      return;
    }
    if (id === 'tour') {
      /* v2.6.5 — 오른쪽 트레이에서 지혈대를 먼저 선택(armed==='tourniquet')해야만 무대 탭/드래그로 결찰된다 */
      if (!S.tour.placed) {
        if (S.armed !== 'tourniquet') { toast('먼저 오른쪽에서 지혈대를 선택하세요', 'info'); nudgeTray('tourniquet'); return; }
        S.tour.dragging = true; S.tour.cm = clamp(Math.round(((uv.u * FW - WRIST_X) / CM_PX) * 2) / 2, 0, 30);
        S.drag = { mode: 'tour' }; return;
      }
      if (Math.abs(uv.u * FW - (WRIST_X + S.tour.cm * CM_PX)) < 0.06 * FW) {
        S.tour.dragging = true; S.tour.cm = clamp(Math.round(((uv.u * FW - WRIST_X) / CM_PX) * 2) / 2, 0, 30);
        S.drag = { mode: 'tour' };
      }
      return;
    }
    if (id === 'dis') {
      if (S.dis.phase === 'dry' || S.dis.phase === 'done') { if (!S._once['dis-wipe']) { S._once['dis-wipe'] = true; addErr('skill', '건조 중에는 문지르거나 불지 마세요'); } return; }
      if (S.dis.phase !== 'scrub') return;
      /* v2.6.3 — 알코올 솜(swab) 미선택 상태에서 팔을 만지면 진행 0% · 안내 토스트 + 트레이 소독솜 강조 펄스만 */
      if (S.armed !== 'swab') { toast('먼저 오른쪽에서 알코올 솜을 선택하세요', 'info'); nudgeTray('swab'); return; }
      S.drag = { mode: 'scrub' }; scrubAt(uv); return;
    }
    if (id === 'skinfix') {
      S.skf.hold = 0;
      S.drag = { mode: 'finger', cur: [uv.u * FW, uv.v * FH - 24], hold: 0 }; updateLive(); return;
    }
    if (id === 'thread') { threadPointerDown(e, t, uv); return; }
    if (id === 'puncture') {
      if (t.closest && t.closest('.v2-card')) return;
      S.drag = { mode: 'pad', x0: e.clientX, y0: e.clientY, a0: S.punc.angle, d0: S.punc.depth, told: false, tried: false };
      return;
    }
    if (id === 'secure') {
      if (S.armed) { dropAt(uv, S.armed); return; }
      if (S.secure.dressing && S.secure.smooth < 1 && Math.hypot((uv.u - SITE.u / FW) * FW, (uv.v - SITE.v / FH) * FH) < 110) { S.drag = { mode: 'wipe', lastX: e.clientX }; return; }
      return;
    }
    if (id === 'rate') {
      if (uv.u > 0.22 && uv.u < 0.36 && uv.v > 0.68 && uv.v < 0.92) { S.drag = { mode: 'clamp' }; updateRateFromUV(uv); }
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
    if (d.mode === 'tray') {
      if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) { d.moved = true; S.armed = d.key; ghostShow(d.kind, e.clientX, e.clientY); paintTray(); }
      if (d.moved) { ghostShow(d.kind, e.clientX, e.clientY); if (STEPS[curStepIdx()].id === 'tour' && uv) { S.tour.cm = clamp(Math.round(((uv.u * FW - WRIST_X) / CM_PX) * 2) / 2, 0, 30); S.tour.dragging = inFrame(uv, 0.08); } }
      return;
    }
    if (d.mode === 'tour') {
      if (!uv) return;
      S.tour.cm = clamp(Math.round(((uv.u * FW - WRIST_X) / CM_PX) * 2) / 2, 0, 30);
      return;
    }
    if (d.mode === 'pfill') { return; }
    if (d.mode === 'scrub') { if (uv) scrubAt(uv); return; }
    if (d.mode === 'finger') { if (uv) { d.cur = [uv.u * FW, uv.v * FH - 24]; } return; }
    if (d.mode === 'buckle') {
      d.moved = Math.hypot(e.clientX - d.x0, e.clientY - d.y0);
      if (d.moved > 16) releaseTourniquet();   /* 바깥으로 살짝 당기기/슬라이드 → 해제 */
      return;
    }
    if (d.mode === 'early') {
      if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 14) {
        S.drag = null;
        addErr('order', '지혈대를 먼저 풀지 않으면 혈종이 생겨요 — 지혈대를 먼저 푸세요', 'th-order');
      }
      return;
    }
    if (d.mode === 'hub') {
      if (S.thread.sub !== 't1' || S.thread.lockT > 0) return;
      var advN = clamp((d.a0 || 0) + (e.clientX - d.x0) / THREAD_ADV_DRAG, 0, 1);
      if (advN !== S.thread.adv) { S.thread.adv = advN; updateLive(); }
      if (advN >= 1) completeThread();
      return;
    }
    if (d.mode === 'stylet') {
      if (S.thread.sub !== 't2' || S.thread.lockT > 0) return;
      var pullN = clamp((d.p0 || 0) + (d.x0 - e.clientX) / THREAD_PULL_DRAG, 0, 1);
      if (pullN !== S.thread.pull) { S.thread.pull = pullN; updateLive(); }
      if (pullN >= 1) completeStylet();
      return;
    }
    if (d.mode === 'pad') {
      var f = frameBox(); if (!f) return;
      var dy = d.y0 - e.clientY, dx = e.clientX - d.x0;
      /* v2.6.5 — 천자 각도/삽입을 더 세밀하게(같은 드래그 거리로 변화량 축소: 0.35→0.46 / 0.30→0.42) */
      var a = clamp(d.a0 + dy * 55 / (0.46 * f.h), 5, 60);
      var dd = d.d0 + dx * 150 / (0.42 * f.w);
      puncSet(a, dd, d);
      return;
    }
    if (d.mode === 'wipe') {
      if (!uv) return;
      var near = Math.hypot((uv.u - SITE.u / FW) * FW, (uv.v - SITE.v / FH) * FH) < 110;
      if (near) {
        var w = frameBox().w;
        /* v2.6.5 — 드레싱 밀착을 2.3배 더 천천히(여러 번 쓸어야 기포가 하나씩 사라짐) */
        S.secure.smooth = clamp(S.secure.smooth + Math.abs(e.clientX - d.lastX) / (0.55 * w), 0, 1);
        if (S.secure.smooth >= 1) { S.secure.smooth = 1; fx('swab'); toast('투명 필름 드레싱 밀착 완료 ✓', 'ok'); S.drag = null; paintOverlay(); paintTray(); paintInst(); }
      }
      d.lastX = e.clientX; return;
    }
    if (d.mode === 'clamp') { if (uv) updateRateFromUV(uv); return; }
  }
  function onPointerUpWin(e) {
    if (!M || !S) return;
    var hy = hygState(); if (hy && hy.down) hy.down = false;
    /* v2.6.2 — 터치 탭으로 누른 [data-act] 버튼을 pointerup에서 직접 실행(click 중복은 _lastAct로 무시) */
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
    S.drag = null;
    if (d.mode === 'tray') {
      ghostHide();
      if (d.moved) {
        M._supUntil = performance.now() + 240;
        if (uv && inFrame(uv, 0.03)) dropAt(uv, d.key);
        if (STEPS[curStepIdx()].id === 'tour') { S.tour.dragging = false; }
      }
      return;
    }
    if (d.mode === 'pfill') { S.prep2.filling = false; return; }
    if (d.mode === 'tour') {
      S.tour.dragging = false;
      if (uv && inFrame(uv, 0.03)) placeTourFromUV(uv);
      else S.tour.placed = false;
      return;
    }
    if (d.mode === 'buckle') {
      if (S.thread.sub === 't0' && S.thread.lockT <= 0 && (d.moved || 0) <= 16) releaseTourniquet();   /* 탭으로도 해제 */
      return;
    }
    if (d.mode === 'hub') {
      if (S.thread.sub === 't1' && (S.thread.adv || 0) > 0 && (S.thread.adv || 0) < 1) toast('허브를 잡고 오른쪽으로 끝까지(→) 밀어 주세요', 'info');
      return;
    }
    if (d.mode === 'stylet') {
      if (S.thread.sub === 't2' && (S.thread.pull || 0) > 0 && (S.thread.pull || 0) < 1) toast('탐침 마개를 왼쪽으로 끝까지(←) 빼 주세요', 'info');
      return;
    }
    if (d.mode === 'finger') {
      var cur = d.cur || fingerTip();
      var nearF = Math.hypot(cur[0] - FINGER_TARGET[0], cur[1] - FINGER_TARGET[1]) < 46;
      if (nearF && (S.skf.hold || 0) >= SKINFIX_HOLD - 0.03) {
        S.punc.fixed = true; updateLive(); completeStep('피부 고정 완료');
      } else if (nearF) { S.skf.hold = 0; toast('피부를 누른 채 ' + SKINFIX_HOLD + '초 유지해 주세요', 'info'); updateLive(); }
      else { S.skf.hold = 0; toast('정맥 아래 지점으로 더 가까이 끌어 주세요', 'info'); updateLive(); }
      return;
    }
  }
  function onInputRoot(e) {
    if (e.target && e.target.id === 'v2-rec-note') S.record.note = e.target.value;
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    /* v2.6.3 — 터치 pointerup에서 이미 처리한 탭의 지연 합성 click(같은 좌표)이 바뀐 버튼·모달 배경에 오인 도달하는 것 차단
       (예: [지혈대 풀기] 탭 직후 같은 자리의 [카테터 전진]이 또 눌리는 이중 동작, [홈] 탭 클릭이 새 모달 배경에 떨어져 팝업만 닫히는 문제) */
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    /* v2.6.2 — pointerup에서 직접 처리한 터치 탭 직후 합성 click이 새로 뜬 모달 배경 등에 오인 도달하지 않도록 1회 무시 */
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'v2-exitcover' || (tgtC.classList && tgtC.classList.contains('v2-cover')))) return;
    }
    if (e.target && e.target.id === 'v2-exitcover') {
      /* v2.6.3 — [홈] 탭 뒤 지연된 합성 click이 새 모달의 배경(#v2-exitcover)에 떨어져 stayInSim()으로 팝업만 닫히던 문제 방지: 배경을 직접 눌렀을 때만 닫는다 */
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    /* v2.6.2 — [data-act] 버튼(홈·모달·스파이크 타겟·CTA 등)은 직전 드래그 억제(_supUntil)에 가로채이지 않는다 */
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#v2-emr') && !e.target.closest("[data-act='v2-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#v2-emr') && !e.target.closest("[data-act='v2-emr']")) {
      S.emrOpen = false; syncModals();
      /* EMR 바깥 클릭은 닫기만 하고 이후 처리는 계속 */
    }
    var actEl = e.target.closest && e.target.closest('[data-act]');
    if (actEl) { handleAct(actEl.getAttribute('data-act'), actEl); return; }
    var trIt = e.target.closest && e.target.closest('.v2-tray-item');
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
        paintTray(); paintInst();
        return;
      }
    }
  }
  function handleAct(act, el) {
    var i = curStepIdx(), id = STEPS[i].id;
    if (act === 'v2-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'v2-exit-stay') { stayInSim(); return; }
    if (act === 'v2-exit-leave') { exitToHome(); return; }
    if (act === 'v2-count-skip') { skipCountdown(); return; }
    if (S.complete) return;   /* v2.6.5 — 카운트다운 중에는 스킵·홈·EMR 외의 조작 차단 */
    if (act === 'v2-check-tap') {
      /* v2.6.5 — 2/11 수액백 육안 점검(유통기한·혼탁/부유물) */
      if (id !== 'prepare' || S.prep2.sub !== 'check' || S.prep2.lockT > 0) return;
      S.prep2.checked = true; S.prep2.sub = 'label'; S.prep2.lockT = 0.8; fx('tap');
      toast('육안 점검 완료 ✓ — 유통기한 정상 · 혼탁·부유물 없음', 'ok');
      paintScene(); paintOverlay(); paintTray(); paintInst();
      return;
    }
    if (act === 'v2-spike-tap') {
      if (id !== 'prepare' || S.prep2.sub !== 'spike' || S.prep2.lockT > 0) return;
      S.prep2.spiked = true; S.prep2.sub = 'prime'; S.prep2.level = 0; S.prep2.lockT = SUB_LOCK; S.armed = null; fx('snap');
      toast('스파이크 연결 ✓ — 점적통을 눌러 1/3~1/2 채우세요', 'ok');
      paintScene(); paintOverlay(); paintTray(); paintInst();
      return;
    }
    if (act === 'v2-hyg') { openHyg(i === 10 ? 'final' : 'main', el.getAttribute('data-m')); return; }
    if (act === 'v2-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'v2-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'v2-hyg-close') { closeHyg(); return; }
    if (act === 'v2-hyg-start') { hygStart(); return; }
    if (act === 'v2-match') {
      if (id !== 'verify') return;
      var k = el.getAttribute('data-k'); S.verify.matched[k] = !S.verify.matched[k]; fx('tap');
      if (S.verify.matched[k]) toast('입원팔찌 ↔ EMR 대조 일치 ✓', 'ok');
      paintOverlay(); paintCta(); return;
    }
    if (act === 'v2-explain') { S.verify.explained = !S.verify.explained; fx('tap'); paintOverlay(); paintCta(); return; }
    if (act === 'v2-prep-done') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      if (S.prep.sel.length < okN) return;
      completeStep('물품 준비 완료'); return;
    }
    if (act === 'v2-verify-done') {
      var v = S.verify;
      if (!(v.matched.name && v.matched.reg && v.matched.birth && v.explained)) return;
      if (S.hyg.count < 1) { addErr('hygiene', '환자 접촉 전 손위생을 먼저 수행하세요', 'verify-hyg'); return; }
      completeStep('손위생·환자 확인 완료');
      return;
    }
    if (act === 'v2-vein') {
      var vk = el.getAttribute('data-k'); var vv = VEINS.filter(function (x) { return x.key === vk; })[0];
      if (!vv) return;
      if (vv.ok) { S.tour.vein = vk; fx('tap'); toast('요측피정맥 선정 ✓', 'ok'); completeStep('정맥 선정 완료'); }
      else { addErr('tour', vv.label + '은(는) 천자에 적절하지 않아요 — 요측피정맥을 고르세요', 'vein-' + vk); }
      return;
    }
    if (act === 'v2-sitecheck') {
      if (!S.rate.done) return;
      S.rate.siteChecked = true; toast('발적·부종·통증 없음 확인 ✓', 'ok');
      completeStep('점적속도 조절·부위 확인 완료'); return;
    }
    if (act === 'v2-final-hyg') { openHyg('final', 'gel'); return; }
    if (act === 'v2-open-record') { fx('tap'); openRecord(); return; }
    if (act === 'v2-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'v2-rec-check') {
      var ci = Number(el.getAttribute('data-i'));
      /* v2.6.3 — 체크 시 전체 모달을 다시 그려도 스크롤이 맨 위로 튀지 않게 기록지 스크롤 위치를 보존·복원 */
      var scb0 = M.refs.fx.querySelector('.v2-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci] = !S.record.checks[ci]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.v2-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'v2-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.v2-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.v2-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'v2-rec-submit') {
      var doneN = S.record.checks.filter(Boolean).length;
      if (doneN < RECORD_CHECKS.length || !S.record.resp) return;
      finish(); return;
    }
    if (act === 'v2-retry') { retry(); return; }
    if (act === 'v2-exit') { exitToHome(); return; }
  }

  /* ── 단계별 핵심 상호작용 ── */
  function toggleClamp() {
    var p = S.prep2; if (p.sub !== 'prime' || p.lockT > 0) return;
    if (p.level < 0.28) { if (!S._once['p2-open']) { S._once['p2-open'] = true; addErr('skill', '점적통을 먼저 1/3~1/2 채운 뒤 클램프를 여세요'); } return; }
    if (p.level > 0.56) { p.level = 0.48; }
    p.clampOpen = true; p.priming = true; fx('tap');
    toast('클램프 열림 — 수액 줄 끝까지 공기를 빼고 있어요', 'ok');
    paintScene(); paintInst(); paintTray();
  }
  function nudgeTray(key) {
    /* v2.6.3 — 도구 미선택 시 우측 트레이의 해당 버튼을 부드럽게 펄스 (v2.6.5 — 지혈대·소독솜 공용) */
    if (!M || !M.root) return;
    var el = M.root.querySelector(".v2-tray-item[data-tool='" + key + "']");
    if (!el) return;
    el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge');
    setTimeout(function () { if (el && el.classList) el.classList.remove('nudge'); }, 680);
  }
  function scrubAt(uv) {
    var d = S.dis; if (d.phase !== 'scrub') return;
    if (S.armed !== 'swab') return; /* v2.6.3 — 소독솜 미선택 시 어떤 경로로도 소독 칸이 칠해지지 않는다 */
    d.cur = uv;
    var px = uv.u * FW, py = uv.v * FH, nowT = performance.now();
    /* v2.6.5 — 브러시 반경 19→13, 칸당 2회 문지름(0.3초 간격)이어야 완전 소독: 한 번 쓱 그어지지 않는다 */
    for (var k = 0; k < 32; k++) {
      if ((d.cells[k] || 0) >= 2) continue;
      var ang = (k % 16) / 16 * Math.PI * 2, ring = k < 16 ? 27 : 55;
      var cx = SITE.u + Math.cos(ang) * ring, cy = SITE.v + Math.sin(ang) * ring;
      if (Math.hypot(px - cx, py - cy) < 13) {
        if (nowT - (d.cellT[k] || 0) > 300) { d.cells[k] = Math.min(2, (d.cells[k] || 0) + 1); d.cellT[k] = nowT; }
      }
    }
    var n = 0; for (var k2 = 0; k2 < 32; k2++) if ((d.cells[k2] || 0) >= 2) n++;
    d.cov = n / 32;
    if (d.cov >= 0.88) { d.phase = 'dry'; d.dryT = COUNTDOWN_DUR; d.cur = null; completeStep('피부 소독 완료 — 자연 건조'); paintInst(); }
  }
  function puncSet(a, dd, d) {
    var p = S.punc; if (p.sub === 'advance' || p.sub === 'done') return;
    a = clamp(a, 5, 60);
    var sin = Math.sin(a * Math.PI / 180);
    if (p.sub === 'insert' && a > 30.5 && dd > 1.5 && p.depth <= 1.5) {
      if (d && !d.told) { d.told = true; toast('천자 각도는 15~30°로 맞춘 뒤 삽입하세요', 'info'); }
      return;
    }
    var maxD;
    if (p.sub === 'insert') maxD = Math.min(150, (101 - 54) / (0.8 * Math.max(0.18, sin)));
    else maxD = 150;
    var want = dd;
    dd = clamp(dd, 0, maxD);
    if (want > maxD + 1.5 && d && !d.tried) { d.tried = true; toast(p.sub === 'flat' ? '각도를 15° 이하로 낮추면 정맥 안으로 더 전진할 수 있어요' : '각도를 15° 이하로 낮춘 뒤 계속 전진하세요', 'info'); }
    p.angle = Math.round(a * 10) / 10; p.depth = dd;
    var tipY = puncTipY(p.angle, p.depth);
    if (p.sub === 'insert' && tipY >= 76 && p.depth > 6) {
      p.flash = true; p.sub = 'flat'; fx('tap');
      toast('역혈(Flashback) 확인! 각도를 15° 이하로 낮추고 2~3 mm 더 전진하세요', 'ok');
      paintInst();
    }
    if (p.sub === 'flat') {
      if (p.angle <= 15.4 && p.depth >= 122 && tipY >= 76 && tipY <= 103.5) {
        p.sub = 'advance'; p.done = true; fx('drop');
        completeStep('정맥 천자 완료 — 역혈 확인 · 각도 낮춰 전진');
        return;
      }
      if (p.angle < 11.4 && p.depth >= 100 && !S._once['p-shallow']) { S._once['p-shallow'] = true; toast('각도가 너무 얕아 바늘이 정맥 위로 지나요 — 11~15°로 유지하세요', 'warn'); }
    }
  }
  function updateRateFromUV(uv) {
    var r = S.rate; if (r.done) return;
    /* v2.6.5 — 새 클램프(28×84, 7°)의 세로 범위에 맞춘 위치 매핑 + 목표(20~22) 부근 마그넷 스냅 */
    var c = INF_UI.clamp, rad = c.angle * Math.PI / 180;
    var top = c.cy - (c.h / 2) * Math.cos(rad), bot = c.cy + (c.h / 2) * Math.cos(rad);
    var frac = clamp((uv.v * FH - top) / (bot - top), 0, 1);
    var g = (1 - frac) * 60;
    if (g >= 18 && g <= 24) g = 21;
    r.gtt = Math.round(g);
  }
  function placeTourFromUV(uv) {
    var cm = clamp(Math.round(((uv.u * FW - WRIST_X) / CM_PX) * 2) / 2, 0, 30);
    S.tour.cm = cm; S.tour.dragging = false;
    if (cm >= 12 && cm <= 15) { S.tour.placed = true; S.tour.vein = null; S.armed = null; fx('snap'); toast('지혈대 결찰 완료 (' + cm.toFixed(1) + ' cm) — 정맥을 고르세요', 'ok'); paintScene(); paintOverlay(); paintTray(); paintInst(); }
    else { S.tour.placed = false; addErr('tour', '지혈대는 손목 위 12~15 cm에 결찰하세요 (현재 ' + cm.toFixed(1) + ' cm)', 'tour-cm'); paintScene(); paintOverlay(); paintInst(); }
  }
  /* ── v2.6.5 — 8/11 직접 실습 3동작(버클 풀기 → 허브 오른쪽 전진 → 탐침 왼쪽 빼기) ── */
  function threadPointerDown(e, t, uv) {
    var th = S.thread;
    if (S.complete || !th || th.lockT > 0) return;
    if (t.closest && t.closest('.v2-card')) return;
    var px = uv.u * FW, py = uv.v * FH;
    if (th.sub === 't0') {
      var tqx = WRIST_X + S.tour.cm * CM_PX;
      if (Math.hypot(px - tqx, py - 196) < 50) { S.drag = { mode: 'buckle', x0: e.clientX, y0: e.clientY, moved: 0 }; return; }
      var hub0 = cathPoint(475, 100), cap0 = styletCapPoint();
      if (Math.hypot(px - hub0.x, py - hub0.y) < 74 || Math.hypot(px - cap0.x, py - cap0.y) < 58) {
        /* 지혈대를 풀기 전에 카테터를 밀려는 시도 → 이동하면 혈종 경고·감점 */
        S.drag = { mode: 'early', x0: e.clientX, y0: e.clientY };
      }
      return;
    }
    if (th.sub === 't1') {
      var hub1 = cathPoint(475, 100);
      if (Math.hypot(px - hub1.x, py - hub1.y) < 78) S.drag = { mode: 'hub', x0: e.clientX, a0: th.adv || 0 };
      return;
    }
    if (th.sub === 't2') {
      var cap1 = styletCapPoint();
      if (Math.hypot(px - cap1.x, py - cap1.y) < 66) S.drag = { mode: 'stylet', x0: e.clientX, p0: th.pull || 0 };
      return;
    }
  }
  function releaseTourniquet() {
    if (!S || S.thread.sub !== 't0') return;
    S.tour.released = true; S.thread.released = true; S.thread.sub = 't1'; S.thread.lockT = SUB_LOCK; S.drag = null; fx('snap');
    toast('지혈대 해제 ✓ — 이제 파란 허브를 잡고 오른쪽(→)으로 밀어 카테터를 전진하세요', 'ok');
    paintOverlay(); paintCta(); paintInst(); updateLive();
  }
  function completeThread() {
    if (!S || S.thread.sub !== 't1') return;
    S.thread.adv = 1; S.thread.threaded = true; S.thread.sub = 't2'; S.thread.pull = 0; S.thread.lockT = SUB_LOCK; S.drag = null; fx('drop');
    toast('허브 고정 · 카테터 전진 완료 ✓ — 이제 뒤쪽 탐침 마개를 왼쪽(←)으로 빼세요', 'ok');
    paintOverlay(); paintCta(); paintInst(); updateLive();
  }
  function completeStylet() {
    if (!S || S.thread.sub !== 't2') return;
    S.thread.pull = 1; S.thread.needleOut = true; S.thread.sub = 'done'; S.drag = null; fx('snap');
    completeStep('지혈대 해제·카테터 전진·바늘 분리 완료');
    paintScene(); paintOverlay(); paintCta(); paintInst(); updateLive();
  }
  function dropAt(uv, key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'prepare') {
      var p2 = S.prep2;
      if (p2.lockT > 0) return;
      if (key === 'label') {
        if (p2.sub !== 'label') return;
        if (uv.u > 0.22 && uv.u < 0.43 && uv.v > 0.11 && uv.v < 0.47) {
          p2.label = true; p2.sub = 'spike'; p2.lockT = SUB_LOCK; S.armed = null; fx('drop');
          toast('수액백 라벨 부착 ✓ — 성명·약물·21 gtt/min·10:00 확인', 'ok');
          paintScene(); paintOverlay(); paintTray(); paintInst();
        } else toast('수액백의 라벨 자리(왼쪽 위)로 끌어다 놓으세요', 'info');
        return;
      }
      if (key === 'tubing') {
        if (!p2.label) { toast('먼저 수액백 라벨을 부착하세요', 'info'); return; }
        if (p2.sub !== 'spike') return;
        if (uv.u > 0.26 && uv.u < 0.39 && uv.v > 0.46 && uv.v < 0.63) {
          p2.spiked = true; p2.sub = 'prime'; S.armed = null; S.prep2.level = 0; p2.lockT = SUB_LOCK; fx('snap');
          toast('스파이크 연결 ✓ — 점적통을 눌러 1/3~1/2 채우세요', 'ok');
          paintScene(); paintOverlay(); paintTray(); paintInst();
        } else toast('수액백 아래 주입구에 스파이크를 꽂으세요', 'info');
        return;
      }
      return;
    }
    if (id === 'tour') {
      if (key === 'tourniquet') { S.armed = null; placeTourFromUV(uv); }
      return;
    }
    if (id === 'dis') {
      /* v2.6.3 — 소독솜을 트레이에서 팔 위로 끌어다 놓으면 선택(armed) 상태가 된다 */
      if (key === 'swab') {
        if (S.dis.phase === 'dry') { toast('자연 건조 중… 문지르지 마세요', 'info'); return; }
        S.armed = 'swab'; fx('swab');
        toast('소독솜을 잡았어요 — 팔 위를 눌러 원형으로 소독하세요', 'info');
        paintTray(); paintInst();
      }
      return;
    }
    if (id === 'secure') {
      var sc = S.secure;
      var dSite = Math.hypot((uv.u - SITE.u / FW) * FW, (uv.v - SITE.v / FH) * FH);
      var dHub = catheterDist(uv.u * FW, uv.v * FH); /* v2.6.3 — 카테터 허브(뒤쪽 포트~천자 부위) 위에 놓으면 연결 */
      if (key === 'tubing') {
        if (sc.conn) return;
        if (dHub < 78) { sc.conn = true; S.armed = null; fx('drop'); toast('수액세트 연결 ✓', 'ok'); paintScene(); paintOverlay(); paintTray(); paintInst(); }
        else toast('카테터 허브 위로 수액세트를 가져다 놓으세요', 'info');
      } else if (key === 'dressing') {
        if (!sc.conn) { toast('수액세트를 먼저 허브에 연결하세요', 'info'); return; }
        if (sc.dressing) return;
        if (dSite < 96) { sc.dressing = true; sc.smooth = 0; S.armed = null; fx('drop'); toast('투명 필름 드레싱을 덮었어요 — 쓸어서 밀착하세요', 'ok'); paintScene(); paintOverlay(); paintTray(); paintInst(); }
        else toast('천자 부위 위로 드레싱을 끌어다 놓으세요', 'info');
      } else if (key === 'label') {
        if (!sc.dressing) { toast('투명 필름 드레싱을 먼저 덮으세요', 'info'); return; }
        if (sc.smooth < 1) { toast('드레싱을 먼저 쓸어 밀착시키세요', 'info'); return; }
        if (sc.label) return;
        if (dSite < 96) {
          sc.label = true; S.armed = null; fx('tap'); toast('부위 라벨 부착 ✓ (10:00 · 22G)', 'ok');
          paintScene(); paintOverlay(); paintTray(); paintInst();
          completeStep('수액 연결·고정·부위 라벨 완료');
        } else toast('드레싱 위로 부위 라벨을 끌어다 놓으세요', 'info');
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
        addErr('waste', expectSharps ? '주사바늘은 손상성 폐기물함에 버리세요' : '소독솜·장갑은 의료폐기물함에 버리세요', 'waste-' + key);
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
      engine: 'ivsim2', version: VERSION, id: 6, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: STEPS[i].tag,
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hyg.count > 0, count: S.hyg.count, open: hyAct.open, phase: hyAct.phase, step: hyAct.step, prog: hyAct.prog, moved: hyAct.moved || 0, need: hyAct.need || 0, method: hyAct.method || S.hyg.method || null, mode: S._hygMode || null },
      hyg2: { done: S.hyg2.done },
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      verify: { matched: Object.assign({}, S.verify.matched), explained: S.verify.explained },
      prep2: { sub: S.prep2.sub, checked: !!S.prep2.checked, label: S.prep2.label, spiked: S.prep2.spiked, level: S.prep2.level, filling: S.prep2.filling, clampOpen: S.prep2.clampOpen, prime: S.prep2.prime, priming: S.prep2.priming, closed: S.prep2.closed, lockT: S.prep2.lockT || 0 },
      tour: { placed: S.tour.placed, cm: S.tour.cm, vein: S.tour.vein, released: S.tour.released, dragging: S.tour.dragging },
      dis: { cov: S.dis.cov, phase: S.dis.phase, done: S.dis.done, dryT: S.dis.dryT },
      punc: { angle: S.punc.angle, depth: S.punc.depth, sub: S.punc.sub, flash: S.punc.flash, fixed: S.punc.fixed, done: S.punc.done },
      thread: (function () {
        var hub = cathPoint(475, 100), cap = styletCapPoint(), tqx = WRIST_X + (S.tour.cm || 13.4) * CM_PX;
        return { sub: S.thread.sub, released: S.thread.released, threaded: S.thread.threaded, needleOut: S.thread.needleOut, adv: S.thread.adv || 0, pull: S.thread.pull || 0, lockT: S.thread.lockT || 0,
          points: { hub: [Math.round(hub.x * 10) / 10, Math.round(hub.y * 10) / 10], cap: [Math.round(cap.x * 10) / 10, Math.round(cap.y * 10) / 10], buckle: [Math.round(tqx * 10) / 10, 196] } };
      })(),
      secure: { conn: S.secure.conn, dressing: S.secure.dressing, smooth: S.secure.smooth, label: S.secure.label },
      rate: { gtt: S.rate.gtt, holdT: S.rate.holdT, done: S.rate.done, siteChecked: S.rate.siteChecked },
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
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.phase = 'prep'; S.stepIdx = 0; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < 10) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    S.phase = 'run';
    S.prep2.checked = i >= 2; S.prep2.label = i >= 2; S.prep2.spiked = i >= 2; S.prep2.level = 0.45; S.prep2.prime = i >= 2 ? 1 : 0; S.prep2.closed = i >= 2; S.prep2.clampOpen = false; S.prep2.filling = false; S.prep2.priming = false; S.prep2.lockT = 0;
    S.hyg.count = i >= 3 ? 1 : 0; S.hyg.open = false; S.hyg.phase = 'idle';
    S.verify.matched = { name: i >= 3, reg: i >= 3, birth: i >= 3 }; S.verify.explained = i >= 3;
    S.tour.placed = i >= 4; if (!S.tour.cm) S.tour.cm = 13.4;
    S.tour.vein = i >= 4 ? 'cephalic' : null; S.tour.released = i >= 8;
    if (i >= 5) { S.dis.done = true; S.dis.cov = 1; S.dis.phase = 'done'; for (var k = 0; k < 32; k++) S.dis.cells[k] = 2; } else { S.dis.cells = {}; S.dis.cellT = {}; S.dis.cov = 0; S.dis.phase = 'scrub'; S.dis.done = false; }
    S.punc.fixed = i >= 6;
    S.punc.angle = i >= 7 ? 15 : 45; S.punc.depth = i >= 7 ? 132 : 0; S.punc.sub = i >= 7 ? 'advance' : 'insert'; S.punc.flash = i >= 7; S.punc.done = i >= 7;
    S.thread = i >= 8 ? { sub: 'done', released: true, threaded: true, needleOut: true, adv: 1, pull: 1, lockT: 0 } : { sub: 't0', released: false, threaded: false, needleOut: false, adv: 0, pull: 0, lockT: 0 };
    S.secure = i >= 9 ? { conn: true, dressing: true, smooth: 1, label: true } : { conn: false, dressing: false, smooth: 0, label: false };
    S.rate = i >= 10 ? { gtt: 21, holdT: 0, done: true, dropAcc: 0, siteChecked: true } : { gtt: 0, holdT: 0, done: false, dropAcc: 0, siteChecked: false };
    S.skf = { hold: 0 };
    /* 대상 단계의 로컬 상태 초기화 후 진입 */
    var save = { tour: S.tour, punc: S.punc };
    enterStep(i);
    /* enterStep이 초기화하는 단계별 상태 보정 */
    if (STEPS[i].id === 'skinfix') { S.punc.fixed = false; }
    if (STEPS[i].id === 'puncture') { S.punc.angle = 45; S.punc.depth = 0; S.punc.sub = 'insert'; S.punc.flash = false; S.punc.done = false; }
    paintAll();
  }

  window.NS_IVSIM = {
    version: VERSION,
    handles: function () {
      try { return !!(window.NS_APP_SIM && Number(window.NS_APP_SIM.skillId() || 0) === 6); } catch (e) { return false; }
    },
    active: function () { return !!M && !M.dead; },
    mount: mount, unmount: unmount,
    debugInfo: debugInfo, jump: jump,
    api: { state: function () { return S; }, open: function (mode) { openHyg(mode || 'main', 'gel'); } }
  };
})();
