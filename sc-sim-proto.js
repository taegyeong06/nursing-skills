/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.8.1 → v2.9.0 — 04번 피하주사(간이 혈당측정 포함) 「2D 벡터 황금 엔진」(NS_SCSIM)
   ─ 06번 정맥 수액(v2.6.5)·03번 근육주사(v2.7.0)와 동일한 화풍·HUD·11단계 흐름·페이싱.
   ─ 상단 1줄 HUD · 11단계 진행 바 · 1줄 안내 바(우측 인라인 CTA)
   ─ 1) 물품 준비 → 2) 손위생·대상자 확인·손가락 측면 소독 → 3) 간이 혈당 측정(란셋 천자·측정기 끌기)
      → 4) R-I Scale·인슐린 주사기 준비 → 5) 복부 윤번 부위 선정 → 6) 피부 소독·건조
      → 7) 피부 집어 올리기 → 8) 45~90° 피하 천자(좌상단 실시간 단면 인셋)
      → 9) 약물 천천히 주입(흡인 생략) → 10) 발침·거즈 지혈 → 11) 폐기물 분리·손위생·기록
   ─ 모든 선택자 .sc-root 하위 스코프 격리 · html[data-scsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var VERSION = '2.37.0';
  /* v2.37.0 — 전 술기 공용 효과음(NS_SFX) 래퍼: 미지원/차단 환경에서도 조용히 무시 */
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var SUB_LOCK = 0.9;
  var PINCH_HOLD = 0.8;
  var PRESS_HOLD = 1.2;
  var LANCET_HOLD = 0.3;           /* 란셋 꾹 눌러 천자 유지 시간 */
  var GLU_READ = 248;              /* 측정 혈당값 mg/dL */
  var INS_UNITS = 8;               /* 처방 인슐린 8 단위 */
  var DRAW_LO = 7.0, DRAW_HI = 9.0;   /* 8 U 허용 범위(안에 들면 0.35초 유지 시 8.0으로 스냅) */
  var DRAW_UNIT_PX = 7.0;          /* 뽑기 드래그: 1 U 당 7 stage px (8 U = 56 px) — 플런저 T자 손잡이 이동(≈52 px)과 1:1 */
  var INJ_SPAN = 140;              /* 주입 드래그: 8 U 전체 = 140 stage px */
  var INJ_MAX_RATE = 4.5;          /* U/s — 이보다 빠르면 통증 경고 */
  var INJ_WAIT = 3.0;              /* 주입 완료 후 흡수 대기(단축 3초 카운트) */
  var GLU_MEAS = 1.6;              /* 측정기 카운트 시간(초) */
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
    { id: 'verify', tag: '손위생·확인·채혈 부위 소독' },
    { id: 'glucose', tag: '간이 혈당 측정' },
    { id: 'insulin', tag: 'R-I Scale·인슐린 준비' },
    { id: 'site', tag: '복부 주사 부위 선정' },
    { id: 'dis', tag: '피부 소독·건조' },
    { id: 'skinfix', tag: '피부 집어 올리기' },
    { id: 'puncture', tag: '45~90° 피하 천자' },
    { id: 'inject', tag: '약물 천천히 주입' },
    { id: 'withdraw', tag: '발침·거즈 지혈' },
    { id: 'record', tag: '폐기물 정리·손위생·기록' }
  ];
  var RECORD_CHECKS = [
    '의료진·대상자 확인 후 손위생을 수행했다',
    '투약카드로 5 Rights(대상자·약물·용량·경로·시간)와 인슐린 라벨을 대조했다',
    '손가락 끝 측면을 소독·건조한 뒤 채혈침으로 천자해 혈당을 측정하고(248 mg/dL) 설명했다',
    'R-I Scale로 인슐린 8단위를 확정하고 바이알 고무마개를 소독해 기포 없이 흡입했다',
    '복부 주사 부위를 사정하고 이전 주사부위와 교대(윤번)해 선택했다',
    '소독솜으로 중심→바깥 원형 소독·자연 건조 후 피부를 집어 올려 45~90°로 피하조직에 천자했다',
    '인슐린을 천천히 주입한 뒤 거즈로 압박하며 발침하고, 주사 부위를 문지르지 않았다',
    '채혈침·바늘은 손상성 폐기물함에, 검사지·소독솜·거즈는 의료폐기물함에 분리배출하고 마무리 손위생을 했다',
    '간호기록지·혈당기록지에 혈당치·인슐린 투여량·대상자 반응을 기록했다'
  ];
  var RECORD_RESPS = ['이상 반응 없음', '주사 부위 경미한 통증 호소', '채혈 부위 미세 출혈 관찰', '어지럼·식은땀 호소 (저혈당 의심)'];
  var HYG_STEPS = [
    { n: '손바닥', d: '손바닥과 손바닥을 마주 대고 문지릅니다', s: '손바닥 → 손바닥', cx: 0.40, cy: 0.54 },
    { n: '손등', d: '손바닥으로 반대편 손등을 감싸 문지릅니다', s: '손등 → 손바닥', cx: 0.56, cy: 0.50 },
    { n: '손가락 사이', d: '손가락을 깍지 끼어 손가락 사이를 문지릅니다', s: '손가락 사이', cx: 0.44, cy: 0.42 },
    { n: '손가락 관절', d: '손가락 관절을 반대편 손바닥에 대고 문지릅니다', s: '손가락 관절', cx: 0.50, cy: 0.62 },
    { n: '엄지손가락', d: '엄지손가락을 감싸 쥐고 회전하며 문지릅니다', s: '엄지손가락', cx: 0.30, cy: 0.48 },
    { n: '손끝·손목', d: '반대편 손바닥에 손끝을 대고 회전한 뒤 손목까지 문지릅니다', s: '손끝 → 손목', cx: 0.55, cy: 0.72 }
  ];

  /* ── 무대 좌표 상수 (990×605) ── */
  var SITE = { x: 470, y: 330 };                 /* abdomen_field.webp 주사 부위 */
  var PUNC = { tipX: SITE.x, tipY: SITE.y, s: 0.85 };  /* 천자·주입·발침 주사기 배율 */
  var DRAW = { tipX: 640, tipY: 560, s: 0.85 };        /* 4/11 약물 흡입 주사기 배율 */
  var SYR = { W: 55.67, H: 300, liquidBottom: 207, liqTop0: 198, pxPerUnit: 7.0, maxUnits: 16, plugH: 200, plugW: 46.46, thumbC: 10 };  /* v2.9.0: 1 U=7 px 시각 스트로크 확장(8 U=56 px) · 플런저 200 px(비율 유지) · thumbC=T자 손잡이 중심 */
  var INSET_Y = 140;                             /* 인셋 단면: 표피(0) → 근육층 하단(149) */
  var LAY = { epi: 8, derm: 58, fat: 125, goodMin: 62, goodMax: 122 };
  var FINGER = { x: 798, y: 346 };               /* finger_scene.webp 손가락 끝 측면 살(채혈 부위) */
  var NAILS = [
    { x: 800, y: 322, r: 17, label: '손톱·끝 중앙 ⚠' },
    { x: 738, y: 221, r: 17, label: '손톱 ⚠' }
  ];
  var MET_REST = [852, 452];                     /* 혈당측정기 대기 위치(중심) */
  var MET_TIP = 96;                              /* 측정기 중심 → 검사지 끝 오프셋(stage px) */
  var UMB = { x: 495, y: 300, r: 92 };           /* abdomen_scene.webp 배꼽 + 반경 5cm 위험 구역 */
  var SAFE = { x: 335, y: 430 };                 /* 우하복부(화면 왼쪽 아래) — 오늘 주사 부위 */
  var PREV = { x: 655, y: 430 };                 /* 전 주사 부위(좌하복부, 화면 오른쪽 아래) */
  var VIAL_CAP = { x: 248, y: 218 };             /* prep_sc_scene.webp 인슐린 바이알 고무마개 */
  var VIAL_WORK = { cx: 620, cy: 235, vh: 170, tipX: 620, tipY: 330, s: 0.68 };   /* v2.9.0: 거꾸로 든 바이알(고무마개 아래로) + 뒤집힌 주사기(바늘 위, 꽂힘) */
  var VIAL_REST = { x: 350, y: 380 };            /* 꽂기 전 주사기 대기 위치(바늘 끝) */
  var FINGER_IMG = { w: 330, h: 270, tipX: 0.9608, tipY: 0.0297 };
  var PINCH_TARGET = [SITE.x - 12, SITE.y + 58];
  var PINCH_REST = [230, 560];
  var PREP_SLOTS = [
    [0.286, 0.238], [0.393, 0.238], [0.500, 0.238], [0.607, 0.238], [0.714, 0.238],
    [0.286, 0.640], [0.393, 0.640], [0.500, 0.640], [0.607, 0.640], [0.714, 0.640]
  ];

  /* ── SVG 아이콘 (48×48, 통일 외곽선) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'vial': return '<svg viewBox="0 0 48 48"><rect x="18" y="5" width="12" height="7" rx="1.8" ' + f('#c9d3da') + o + '/><rect x="16" y="12" width="16" height="30" rx="4" ' + f('#eaf6fd') + o + '/><rect x="17.2" y="21" width="13.6" height="8" ' + f('#3d8fd6') + o + '/><path d="M20 33 h8" stroke="#9db6c9" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'glucometer': return '<svg viewBox="0 0 48 48"><rect x="13" y="12" width="22" height="30" rx="6" ' + f('#eef5fb') + o + '/><rect x="17" y="17" width="14" height="10" rx="2" ' + f('#2c4658') + o + '/><rect x="21" y="3.5" width="6" height="9.5" rx="1.2" ' + f('#ffffff') + o + '/><path d="M24 5.5 v3.4" stroke="#cf3d43" stroke-width="2.6" stroke-linecap="round"/><circle cx="24" cy="34.5" r="3.4" ' + f('#dceefc') + o + '/></svg>';
      case 'strip': return '<svg viewBox="0 0 48 48"><rect x="17" y="6" width="14" height="36" rx="3" ' + f('#ffffff') + o + '/><rect x="19.2" y="8" width="9.6" height="8" rx="1.6" ' + f('#cf3d43') + o + '/><path d="M20 24 h8 M20 30 h8" stroke="#9db6c9" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'lancet': return '<svg viewBox="0 0 48 48"><path d="M4 24 h9 v-5 h9 l6 4 h11 a3 3 0 0 1 3 3 v0 a3 3 0 0 1 -3 3 h-11 l-6 4 h-9 v-5 h-9 z" ' + f('#e8f4fc') + o + '/><rect x="15" y="21" width="8" height="6" rx="1.4" ' + f('#3d8fd6') + o + '/><path d="M8 24 h4" stroke="#cf3d43" stroke-width="2.4" stroke-linecap="round"/></svg>';
      case 'syringe': return '<svg viewBox="0 0 48 48"><path d="M10 38 L36 12" stroke="' + OUT + '" stroke-width="7" stroke-linecap="round"/><path d="M10 38 L36 12" stroke="#e8f4fc" stroke-width="3.6" stroke-linecap="round"/><path d="M31 8 l9 9 M35 4 l9 9" ' + o + '/><path d="M8 34 l6 6 M6 40 l2 2" ' + o + '/><path d="M15 28 l5 5 M19 24 l5 5 M23 20 l5 5" stroke="#4b93cf" stroke-width="1.8"/></svg>';
      case 'needle': return '<svg viewBox="0 0 48 48"><path d="M8 40 L38 10" stroke="' + OUT + '" stroke-width="6" stroke-linecap="round"/><path d="M8 40 L38 10" stroke="#cfdde6" stroke-width="2.6" stroke-linecap="round"/><rect x="27" y="16" width="12" height="8" rx="2" transform="rotate(-45 33 20)" ' + f('#e88a3a') + o + '/><path d="M8 40 l4 -1 l-3 -3 z" ' + f('#ffffff') + o + '/></svg>';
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
    if (/혈당측정기|혈당기/.test(name)) return 'glucometer';
    if (/검사지|스트립/.test(name)) return 'strip';
    if (/채혈침|란셋|채혈기/.test(name)) return 'lancet';
    if (/인슐린 약병|인슐린 바이알|약병|바이알|인슐린/.test(name)) return 'vial';
    if (/주사기|주사바늘|바늘/.test(name)) return 'syringe';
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
    if (forTool === 'lancet') return 'lancet';
    if (forTool === 'strip') return 'strip';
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
    var p = { name: '김OO', sex: '여', age: 58, regNo: '20241102', birth: '1967-05-24', room: '내분비내과 5병동 502호', dx: '제2형 당뇨 · 식전 고혈당', allergy: '없음' };
    var m = /^([가-힣]{1,3})\(([남여])\/(\d+)\)\s*([^.]*)\.?/.exec(rxText || '');
    if (m) { p.name = m[1]; p.sex = m[2]; p.age = Number(m[3]); if (m[4]) p.dx = m[4].trim(); }
    return p;
  }
  function nine(x) { return [x, x, x, x, x, x, x, x, x]; }
  function newHyg(resetDone) {
    return { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] };
  }
  function newGlu() {
    return { sub: 'lancet', drop: false, meter: [MET_REST[0], MET_REST[1]], measT: 0, reading: GLU_READ, hold: 0, wrongNail: 0 };
  }
  function newIns() {
    return { sub: 'rg', confirmed: false, swabbed: false, inserted: false, tipX: VIAL_REST.x, tipY: VIAL_REST.y, units: 0, bubbles: 0, lockT: 0, holdT: 0 };
  }
  function newDis() {
    return { cov: 0, phase: 'idle', cells: {}, cellT: {}, dryT: 0, done: false, cur: null };
  }
  function newInj() {
    return { units: INS_UNITS, left: INS_UNITS, injected: 0, done: false, phase: 'inject', waitT: 0, fastAt: 0, rate: 0, dtS: 0 };
  }
  function newWd() {
    return { out: false, sub: 'pull', pull: 0, press: 0, down: false, rubWarned: false };
  }
  function newWaste() {
    return { sorted: { lancet: false, needle: false, strip: false, swab: false }, wrong: {}, done: false };
  }
  function newRecord() {
    return { open: false, checks: nine(false), resp: '', note: '', submitted: false };
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '김OO(여/58) 당뇨. 식전 간이 혈당 측정 후 인슐린 8단위 피하주사(SC) 처방.';
    var pt = defaultPatient(rxText);
    if (boot && boot.patient) {
      Object.keys(boot.patient).forEach(function (k) { if (boot.patient[k] != null && boot.patient[k] !== '') pt[k] = boot.patient[k]; });
    }
    var items = ((boot && boot.items) || []).map(function (it, i) { return { i: i, name: it.name, ok: !!it.ok, icon: kindOf(it.name) }; });
    var st = {
      id: 4, name: '04 피하주사(간이 혈당측정 포함)', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 600, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }),
      tempId: 'tmp-' + Math.random().toString(36).slice(2, 8),
      patient: pt, rxText: rxText,
      vitals: (boot && boot.vitals) || { bp: '126/78', hr: '84', rr: '18', bt: '36.6', spo2: '98' },
      rx: { drug: 'Regular Insulin 100 U/mL', units: INS_UNITS, route: 'SC · 복부 피하', time: '07:00' },
      items: items,
      prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false,
      hyg: newHyg(), hyg2: newHyg(),
      verify: { matched: { name: false, reg: false, birth: false }, explained: false, sub: 'verify' },
      fdis: { phase: 'idle', cells: {}, cellT: {}, cov: 0, dryT: 0, cur: null },
      glu: newGlu(),
      ins: newIns(),
      site: { pick: null },
      dis: newDis(),
      skf: { hold: 0 },
      punc: { angle: 90, depth: 0, sub: 'insert', fixed: false, done: false },
      inj: newInj(),
      wd: newWd(),
      waste: newWaste(),
      record: newRecord(),
      armed: null, drag: null, done: false, result: null, lastStepAt: Date.now(), _once: {},
      stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; })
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
    try { var __tid = STEPS[curStepIdx()].id; if ((__tid === 'verify' || __tid === 'site') && M.refs.toasts.children.length) M.refs.toasts.innerHTML = ''; if (__tid === 'insulin' && S.ins && (S.ins.sub === 'draw' || S.ins.sub === 'bubble')) __cap = 2; } catch (eT) {}
    var d = document.createElement('div'); d.className = 'sc-toast ' + (kind || ''); d.textContent = text;
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > __cap) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (assets/sc/*.webp + assets/iv/*.webp 재사용 + 최소 UI 오버레이)
     ═══════════════════════════════════════════════════════════════ */
  function img(href, x, y, w, h) {
    return '<image href="assets/sc/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function svgDefs() {
    return '<defs>' +
      '<clipPath id="sc-skinclip"><rect x="0" y="0" width="990" height="' + SITE.y + '"/></clipPath>' +
      '<clipPath id="sc-barclip"><rect x="-13.4" y="36" width="26.8" height="172" rx="3"/></clipPath>' +
      '<linearGradient id="scRedG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f3b9b6"/><stop offset=".4" stop-color="#cf3d43"/><stop offset="1" stop-color="#9c252c"/></linearGradient>' +
      '</defs>';
  }
  function cartScene() {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605);
  }
  function fingerScene(focus) {
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + img('finger_scene.webp', 0, 0, 990, 605);
    if (focus) h += '<g id="sc-focusg">' + focus + '</g>';
    return h;
  }
  function abdomenScene(o) {
    o = o || {};
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + img('abdomen_scene.webp', 0, 0, 990, 605);
    /* 이전 주사 부위 흉터 표시(전 주사 부위) */
    h += '<ellipse cx="' + PREV.x + '" cy="' + PREV.y + '" rx="15" ry="10" fill="rgba(176,108,86,.30)"/>';
    h += '<ellipse cx="' + PREV.x + '" cy="' + PREV.y + '" rx="6" ry="4" fill="rgba(150,80,66,.42)"/>';
    if (o.safeRing) {
      h += '<circle cx="' + SAFE.x + '" cy="' + SAFE.y + '" r="56" fill="rgba(18,144,108,.10)" stroke="#12906c" stroke-width="2.4" stroke-dasharray="9 7"/>';
    }
    return h;
  }
  function abdomenField(focus) {
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + img('abdomen_field.webp', 0, 0, 990, 605);
    if (focus) h += '<g id="sc-focusg">' + focus + '</g>';
    h += '<g id="sc-fingerg"></g>';
    h += '<g clip-path="url(#sc-skinclip)"><g id="sc-syrg"></g></g>';
    return h;
  }
  function prepScene() {
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + img('prep_sc_scene.webp', 0, 0, 990, 605);
    return h;
  }
  /* v2.9.0 — 바이알 삽입·흡입 씬: 거꾸로 든 인슐린 바이알(고무마개 아래) + 뒤집힌 주사기(바늘 위로 꽂힘) */
  function vialWorkScene() {
    var p = S.ins;
    var h = prepScene();
    h += '<rect x="0" y="0" width="990" height="605" fill="#ffffff" opacity=".34"/>';
    var vw = VIAL_WORK.vh * 183 / 420;
    h += '<g transform="translate(' + VIAL_WORK.cx + ' ' + VIAL_WORK.cy + ') rotate(180)"><image href="assets/sc/insulin_vial.webp" x="' + (-vw / 2).toFixed(1) + '" y="' + (-VIAL_WORK.vh / 2) + '" width="' + vw.toFixed(1) + '" height="' + VIAL_WORK.vh + '"/></g>';
    h += '<text x="' + VIAL_WORK.cx + '" y="' + (VIAL_WORK.cy - VIAL_WORK.vh / 2 - 14) + '" text-anchor="middle" font-size="15" font-weight="800" fill="#1f5f9e">Regular Insulin 100 U/mL · 거꾸로 든 바이알</text>';
    var tx = p.inserted ? VIAL_WORK.tipX : p.tipX, ty = p.inserted ? VIAL_WORK.tipY : p.tipY;
    h += '<g id="sc-syrg" transform="translate(' + tx.toFixed(1) + ' ' + ty.toFixed(1) + ') rotate(180) scale(' + VIAL_WORK.s + ') translate(0 -300)">' + syringeInner(p.units, { bubbles: p.bubbles }) + '</g>';
    return h;
  }
  function drawScene() { return vialWorkScene(); }
  function vialKnobPoint(units) { return { x: VIAL_WORK.tipX, y: VIAL_WORK.tipY + VIAL_WORK.s * (300 - thumbInternalY(units)) }; }
  function wasteScene() {
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('waste_scene.webp', 0, 0, 990, 605);
    h += '<text x="237" y="330" text-anchor="middle" font-size="16" font-weight="800" fill="#7a4a05">손상성</text>' +
         '<text x="237" y="352" text-anchor="middle" font-size="16" font-weight="800" fill="#7a4a05">폐기물함</text>';
    h += '<text x="768" y="330" text-anchor="middle" font-size="17" font-weight="800" fill="#8c2a2a">의료폐기물</text>' +
         '<text x="768" y="352" text-anchor="middle" font-size="14" font-weight="800" fill="#8c2a2a">전용 용기</text>';
    return h;
  }
  function liqTopOf(units) { return clamp(SYR.liqTop0 - clamp(units, 0, SYR.maxUnits) * SYR.pxPerUnit, 86, 199); }
  function syringeInner(units, o) {
    o = o || {};
    var top = liqTopOf(units);
    var h = '';
    var pw = SYR.plugW, ph = SYR.plugH;
    /* 플런저(피스톤) — 액체 높이에 맞춰 이동 */
    h += '<image href="assets/sc/plunger_sc.webp" x="' + (-pw / 2).toFixed(1) + '" y="' + (top - ph + 1).toFixed(1) + '" width="' + pw.toFixed(1) + '" height="' + ph.toFixed(1) + '"/>';
    /* 액체 — 배럴 안쪽 (인슐린: 연한 호박색) */
    h += '<rect x="-13.2" y="' + top.toFixed(1) + '" width="26.4" height="' + Math.max(0, SYR.liquidBottom - top).toFixed(1) + '" fill="rgba(250,204,104,.62)" clip-path="url(#sc-barclip)"/>';
    h += '<line x1="-12.6" y1="' + (top + 1.2).toFixed(1) + '" x2="12.6" y2="' + (top + 1.2).toFixed(1) + '" stroke="#d99a2b" stroke-width="1.5" opacity="' + (units > 0.05 ? 0.85 : 0) + '" clip-path="url(#sc-barclip)"/>';
    if (o.bubbles) {
      var bs = [[-5, 10, 2.3], [3, 20, 1.9], [-2, 30, 1.6], [2, 6, 1.3]];
      for (var k = 0; k < Math.min(o.bubbles, bs.length); k++) {
        var b = bs[k];
        h += '<circle cx="' + b[0] + '" cy="' + (top + b[1]).toFixed(1) + '" r="' + b[2] + '" fill="rgba(255,255,255,.92)" stroke="#d99a2b" stroke-width=".9"/>';
      }
    }
    /* 배럴 + 바늘 */
    h += '<image href="assets/sc/syringe_sc.webp" x="' + (-SYR.W / 2).toFixed(2) + '" y="0" width="' + SYR.W.toFixed(2) + '" height="' + SYR.H + '"/>';
    if (o.unitLabel) h += '<text x="0" y="150" text-anchor="middle" font-size="15" font-weight="900" fill="#8a5a10" paint-order="stroke" stroke="#ffffff" stroke-width="3">' + o.unitLabel + '</text>';
    return h;
  }
  function disFocusSVG(cx, cy, r, ring1, ring2, cellR) {
    var h = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="rgba(47,121,191,.10)" stroke="#2f79bf" stroke-width="2.6" stroke-dasharray="9 7"/>';
    for (var k = 0; k < 32; k++) {
      var ang = (k % 16) / 16 * Math.PI * 2, ring = k < 16 ? ring1 : ring2;
      var x = cx + Math.cos(ang) * ring, y = cy + Math.sin(ang) * ring;
      h += '<circle class="sc-dcell" data-k="' + k + '" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + cellR + '" fill="rgba(255,255,255,.78)" stroke="#7fb4e8" stroke-width="2.2"/>';
    }
    h += '<path d="M ' + (cx - 8) + ' ' + cy + ' h 16 M ' + cx + ' ' + (cy - 8) + ' v 16" stroke="#2f79bf" stroke-width="2.4" stroke-linecap="round"/>';
    return h;
  }
  function gauzeSVG() {
    return '<svg viewBox="0 0 84 84"><rect x="6" y="10" width="72" height="64" rx="10" fill="#ffffff" stroke="' + OUT + '" stroke-width="3"/><rect x="14" y="18" width="56" height="48" rx="6" fill="#f6fbfe" stroke="#b7cfe0" stroke-width="1.6"/><path d="M20 26 h44 M20 34 h44 M20 42 h44 M20 50 h44 M20 58 h44 M30 20 v44 M42 20 v44 M54 20 v44" stroke="#cfe0ec" stroke-width="1.2"/></svg>';
  }

  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    return '<div class="sc-root" id="sc-root">' +
      '<header class="sc-top">' +
        '<button type="button" class="sc-home" data-act="sc-home" aria-label="술기 목록으로"><svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg></button>' +
        '<div class="sc-ttl"><small>핵심기본간호술 4.1판 · 평가항목 4</small><b>피하주사 · 간이 혈당측정</b></div>' +
        '<div class="sc-hudsp"></div>' +
        '<div class="sc-hudright">' +
          '<button type="button" class="sc-pill" id="sc-hyg-soap" data-act="sc-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="sc-pill" id="sc-hyg-gel" data-act="sc-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="sc-clock">⏱ <span id="sc-elapsed">00:00</span><em>/ 10:00</em></div>' +
          '<div class="sc-score" id="sc-score">100<small>점</small><em id="sc-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="sc-chartbtn" data-act="sc-emr" aria-label="EMR 전자 의무기록 열기"><svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg></button>' +
        '</div>' +
      '</header>' +
      '<div class="sc-stepbar"><b id="sc-steplabel">1/11 물품 준비</b><div class="sc-prog" id="sc-prog"></div></div>' +
      '<div class="sc-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="sc-inst-tx"></p><div class="sc-ctawrap" id="sc-cta"></div></div>' +
      '<div class="sc-body">' +
        '<main class="sc-stage" id="sc-stage">' +
          '<div class="sc-frame" id="sc-frame">' +
            '<svg class="sc-svg" id="sc-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="sc-ov" id="sc-ov"></div>' +
          '</div>' +
          '<div class="sc-toasts" id="sc-toasts"></div>' +
        '</main>' +
        '<aside class="sc-tray" id="sc-tray">' +
          '<div class="sc-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="sc-traytitle">필요한 물품</span></b><small id="sc-traysub">눌러서 선택하거나 무대로 끌어다 놓으세요</small></div>' +
          '<div class="sc-tray-list" id="sc-tray-list"></div>' +
          '<div class="sc-tray-ind" id="sc-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="sc-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--sc-vh', h + 'px');
      M.root.style.setProperty('--sc-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, lastSyrKey: '', resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#sc-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#sc-elapsed'), score: host.querySelector('#sc-score'), delta: host.querySelector('#sc-delta'),
      hygSoap: host.querySelector('#sc-hyg-soap'), hygGel: host.querySelector('#sc-hyg-gel'),
      steplabel: host.querySelector('#sc-steplabel'), prog: host.querySelector('#sc-prog'), instTx: host.querySelector('#sc-inst-tx'),
      stage: host.querySelector('#sc-stage'), frame: host.querySelector('#sc-frame'), svg: host.querySelector('#sc-svg'), ov: host.querySelector('#sc-ov'),
      cta: host.querySelector('#sc-cta'), toasts: host.querySelector('#sc-toasts'), tray: host.querySelector('#sc-tray'), trayList: host.querySelector('#sc-tray-list'),
      trayInd: host.querySelector('#sc-tray-ind'), trayTitle: host.querySelector('#sc-traytitle'), traySub: host.querySelector('#sc-traysub'), fx: host.querySelector('#sc-fx')
    };
    if (isFloatingBarEnv()) M.root.classList.add('sc-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '4sc|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__SC2_SESSION && window.__SC2_SESSION.key === sessionKey && window.__SC2_SESSION.S && !window.__SC2_SESSION.S.done) {
      S = window.__SC2_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(4);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__SC2_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-scsim', '1');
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
    document.documentElement.removeAttribute('data-scsim');
    M = null;
    if (!keepSession) { window.__SC2_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ scsimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__SC2_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-scsim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('sc-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    M.root.style.setProperty('--sc-fw', w + 'px');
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
    sc.className = 'sc-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="sc-delta"></em>';
    var hs = M.refs.hygSoap, hg = M.refs.hygGel;
    var needVerify = (curStepIdx() === 1 && S.verify.sub === 'verify' && S.hyg.count < 1);
    var hygNeed = needVerify || (curStepIdx() === 10 && S.waste.done && !S.hyg2.done);
    var hygDone = (curStepIdx() > 1 && curStepIdx() < 10) || (curStepIdx() === 10 && S.hyg2.done);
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
    if (step === 'prep') return '물품 보관함에서 피하주사·간이 혈당측정에 필요한 물품을 눌러 카트에 담으세요. 불필요한 물품은 −2점';
    if (step === 'verify') {
      if (S.verify.sub === 'fdis') {
        if (S.fdis.phase === 'dry' || S.fdis.phase === 'done') return '자연 건조 중… 문지르거나 불지 마세요.';
        if (S.armed !== 'swab') return '오른쪽에서 소독솜을 선택한 뒤 손가락 끝 측면 살을 소독하세요.';
        return '손가락 끝 측면 살(손톱 아님)을 누른 채 원을 그려 소독하세요. (32칸 · 2회씩)';
      }
      return '손위생 후 입원팔찌의 성명·등록번호·생년월일을 EMR과 대조하고 환자에게 목적을 설명하세요.';
    }
    if (step === 'glucose') {
      if (S.glu.sub === 'lancet') return '란셋(채혈기)을 손가락 끝 측면 살 위에 대고 꾹 눌러 천자하세요. — 손톱·끝 중앙은 피해야 해요!';
      if (S.glu.sub === 'drop') return '혈당측정기(검사지 끝)를 끌어 혈액 방울에 묻히세요.';
      if (S.glu.sub === 'measuring') return '측정 중… 잠시 기다리세요.';
      return '간이 혈당 측정 완료 — 다음 단계로.';
    }
    if (step === 'insulin') {
      var p = S.ins;
      if (p.sub === 'rg') return 'R-I Scale에서 오늘 혈당 248 mg/dL에 해당하는 인슐린 용량을 확인하고 처방(8 U)을 확정하세요.';
      if (p.sub === 'swab') return S.armed === 'swab' ? '바이알 고무마개(점선 원)를 눌러 알코올 솜으로 소독하세요.' : '오른쪽에서 알코올 솜을 먼저 선택한 뒤 바이알 고무마개를 소독하세요.';
      if (p.sub === 'insert') return '주사기를 끌어 바이알 고무마개(점선 원)에 꽂으세요 — 꽂힌 상태에서만 약물을 흡입할 수 있어요.';
      if (p.sub === 'draw') return '주사기가 바이알 고무마개에 꽂힌 상태입니다 — 피스톤 손잡이를 아래로 천천히 당겨 8 U를 정확히 뽑으세요.';
      if (p.sub === 'bubble') return '주사기 벽을 톡톡 두드려 기포를 제거하세요. (남은 기포 ' + p.bubbles + '개)';
      return '약물 준비 완료 — 다음 단계로.';
    }
    if (step === 'site') return '배꼽 반경 5cm 이내는 위험! 지난번 주사한 부위(화면 오른쪽)를 피해 반대쪽 우하복부(화면 왼쪽 아래)를 누르세요.';
    if (step === 'dis') {
      if (S.dis.phase === 'dry' || S.dis.phase === 'done') return '자연 건조 중… 문지르거나 불지 마세요.';
      if (S.armed !== 'swab') return '먼저 오른쪽에서 소독솜(알코올 솜)을 선택한 뒤 피부를 원형으로 소독하세요.';
      return '소독솜을 누른 채 중심에서 바깥으로 원을 그려 소독하세요. (32칸 · 2회씩)';
    }
    if (step === 'skinfix') return S.punc.fixed ? '피부 집어 올리기 완료 — 다음 단계로.' : '왼손(비우세손) 엄지·검지로 복부 피부를 집어 올려 0.8초 유지하세요.';
    if (step === 'puncture') {
      if (S.punc.sub === 'done') return '피하조직 천자 완료 — 다음 단계로.';
      return '오른손 패드를 위아래로 끌어 각도를 45~90°로 맞추고, 오른쪽으로 밀어 피하조직(노란 지방층)에 바늘 끝을 둔 뒤 손을 떼세요.';
    }
    if (step === 'inject') {
      if (S.inj.phase === 'wait') return '주입 완료 — 약물 흡수 대기 중…';
      if (S.inj.done) return '약물 주입 완료 — 다음 단계로.';
      return '피스톤 손잡이를 아래로 천천히 끌어 8 U를 주입하세요. (인슐린 피하주사는 흡인하지 않아요)';
    }
    if (step === 'withdraw') {
      if (!S.wd.out) return (S.armed === 'gauze' || S.armed === 'swab') ? '주사기 허브를 잡고 위로(↑) 끌어 발침하세요.' : '먼저 오른쪽에서 거즈(또는 소독솜)를 선택하세요 — 미선택 시 발침이 차단돼요.';
      return '거즈로 주사 부위를 가볍게 누르고 1.2초 유지하세요. 문지르지 마세요!';
    }
    if (step === 'record') {
      var n = (S.waste.sorted.lancet ? 1 : 0) + (S.waste.sorted.needle ? 1 : 0) + (S.waste.sorted.strip ? 1 : 0) + (S.waste.sorted.swab ? 1 : 0);
      if (n < 4) return '폐기물을 알맞은 용기로 끌어다 버리세요. 채혈침·주사기·바늘은 손상성 폐기물함, 검사지·소독솜·거즈는 의료폐기물함!';
      if (!S.hyg2.done) return '마무리 손위생을 수행하세요. (손소독제 펌프 또는 물과 비누)';
      return '간호기록지를 작성하고 서명하세요.';
    }
    return '';
  }
  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="sc-cd-in"><span class="sc-cd-ring"><i id="sc-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="sc-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="sc-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('sc-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('sc-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }

  function drugCardHTML() {
    var p = S.patient, rx = S.rx;
    return '<div class="sc-card sc-drugcard sc-noptr">' +
      '<div class="lb">처방 · 대상자</div>' +
      '<div class="nm">' + esc(p.name) + ' <small>' + esc(p.sex) + '/' + esc(p.age) + ' · ' + esc(p.regNo) + '</small></div>' +
      '<div class="rx">' + esc(p.dx) + '<br><b>Regular Insulin ' + rx.units + ' U ' + esc(rx.route) + ' · ' + esc(rx.time) + '</b></div>' +
      '</div>';
  }
  function wristCardHTML() {
    var v = S.verify, p = S.patient;
    function row(k, lb, val) {
      return '<button type="button" class="sc-wrow' + (v.matched[k] ? ' on' : '') + '" data-act="sc-match" data-k="' + k + '"><span><small>' + lb + '</small><br>' + esc(val) + '</span></button>';
    }
    return '<div class="sc-card sc-wristcard">' +
      '<div class="hd">📋 입원팔찌 ↔ EMR 대조</div>' +
      row('name', '성명', p.name) + row('reg', '등록번호', p.regNo) + row('birth', '생년월일', p.birth) +
      '<button type="button" class="sc-wrow' + (v.explained ? ' on' : '') + '" data-act="sc-explain"><span><small>환자 설명</small><br>혈당측정·인슐린 주사 목적 안내</span></button>' +
      '</div>';
  }
  function insetCardHTML() {
    return '<div class="sc-inset sc-inset-wide" id="sc-inset"><b>옆에서 본 모습</b>' +
      '<svg viewBox="0 0 260 150" id="sc-inset-svg">' +
        '<image href="assets/sc/inset_sc_layers.webp" x="0" y="0" width="260" height="149" preserveAspectRatio="none"/>' +
        '<text x="255" y="13" text-anchor="end" class="lb">표피</text>' +
        '<text x="255" y="37" text-anchor="end" class="lb">진피</text>' +
        '<text x="255" y="92" text-anchor="end" class="lb">피하조직(지방)</text>' +
        '<text x="255" y="140" text-anchor="end" class="lb">근육층</text>' +
        '<g id="sc-in-hub" transform="translate(42 4) rotate(0)"><rect x="-11" y="-22" width="22" height="18" rx="4" fill="#f6c79a" stroke="#9c5a1c" stroke-width="1.6"/><rect x="-4" y="-17" width="8" height="15" rx="1.5" fill="#e88a3a" stroke="#9c5a1c" stroke-width="1"/></g>' +
        '<line id="sc-in-needle" x1="42" y1="4" x2="42" y2="4" stroke="#4f6473" stroke-width="2.4" stroke-linecap="round"/>' +
        '<line id="sc-in-needle-hi" x1="42" y1="4" x2="42" y2="4" stroke="#eef6fb" stroke-width="0.9" stroke-linecap="round" opacity=".85"/>' +
        '<circle id="sc-in-tip" cx="42" cy="4" r="2.2" fill="#cf3d43"/>' +
        '<circle cx="42" cy="4" r="2.2" fill="#17364d" opacity=".55"/>' +
        '<rect class="sc-inset-cur-bg" x="2" y="131" width="56" height="15" rx="5"/>' +
        '<text id="sc-in-layer" x="30" y="142" text-anchor="middle" class="cur">표피</text>' +
      '</svg></div>';
  }
  function hotHTML(u, v, r, label, data, cls) {
    var wPct = (r * 2) / FW * 100, hPct = (r * 2) / FH * 100;
    return '<button type="button" class="sc-hot ' + (cls || '') + '" style="left:' + (u / FW * 100).toFixed(2) + '%;top:' + (v / FH * 100).toFixed(2) + '%;width:' + wPct.toFixed(2) + '%;height:' + hPct.toFixed(2) + '%;" ' + data + '><span>' + esc(label) + '</span></button>';
  }
  function steps2HTML(items, cls) {
    var h = '<div class="sc-steps2 sc-noptr ' + (cls || '') + '">';
    items.forEach(function (it) { h += '<span class="' + (it.ok ? 'ok' : '') + (it.now && !it.ok ? ' now' : '') + '">' + esc(it.t) + '</span>'; });
    return h + '</div>';
  }
  function padHTML() {
    return '<div class="sc-pad" id="sc-pad" role="slider" aria-label="오른손 조작 패드: 위아래로 각도, 오른쪽으로 밀기">' +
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
    return '<div class="sc-card sc-punchcard" id="sc-punchcard"><div class="t">천자 각도</div><div class="v" id="sc-pc-ang">90°</div>' +
      '<div class="bar"><span class="good" style="left:35.7%;width:64.3%;"></span><i id="sc-pc-needle" style="left:100%"></i></div>' +
      '<div class="note" id="sc-pc-note">목표 45~90° · 깊이 0%</div></div>';
  }
  function drawCardHTML() {
    var p = S.ins;
    return '<div class="sc-card sc-drawcard" id="sc-drawcard"><div class="t">💉 약물 흡입 · Regular Insulin 100 U/mL</div>' +
      '<div class="v"><span id="sc-ml">' + p.units.toFixed(1) + '</span><small>/ 8 U</small></div>' +
      '<div class="bar"><span class="good" style="left:58.3%;width:16.7%;"></span><i id="sc-ml-needle" style="left:' + clamp(p.units / 12 * 100, 0, 100).toFixed(1) + '%;"></i></div>' +
      '<div class="note" id="sc-draw-note">처방 8 U → <b>정확히 8.0 U</b>를 뽑으세요</div></div>';
  }
  function thumbInternalY(units) { return liqTopOf(Math.max(0, units)) - SYR.plugH + 1 + SYR.thumbC; }   /* 플런저 T자 손잡이(가장 넓은 T 끝단) 중심 */
  function knobStagePoint(units, cfg) {
    var internalY = thumbInternalY(units);
    return { x: cfg.tipX, y: cfg.tipY + cfg.s * (internalY - 300) };
  }
  /* v2.9.0 — 천자 확정 각도(θ)로 회전한 주사기 위 실제 플런저 T자 끝단 좌표(1:1 추적) */
  function puncKnobPoint(units) {
    var ang = (S.punc && S.punc.angle != null) ? S.punc.angle : 90;
    var rot = (90 - ang) * Math.PI / 180;
    var ly = thumbInternalY(units) - 300;
    var rx = -ly * Math.sin(rot), ry = ly * Math.cos(rot);
    return { x: SITE.x + PUNC.s * rx, y: SITE.y + PUNC.s * ry };
  }
  function drawPoint(ix, iy) { return [DRAW.tipX + DRAW.s * ix, DRAW.tipY + DRAW.s * (iy - 300)]; }

  function sceneForStep() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep') return cartScene();
    if (id === 'verify') return S.verify.sub === 'fdis' ? fingerScene(disFocusSVG(FINGER.x, FINGER.y, 46, 18, 34, 5.4)) : fingerScene('');
    if (id === 'glucose') return fingerScene('');
    if (id === 'insulin') return (S.ins.sub === 'insert' || S.ins.sub === 'draw' || S.ins.sub === 'bubble') ? vialWorkScene() : prepScene();
    if (id === 'site') return abdomenScene({});
    if (id === 'dis') return abdomenField(disFocusSVG(SITE.x, SITE.y, 74, 27, 55, 6.4));
    if (id === 'skinfix' || id === 'puncture' || id === 'inject' || id === 'withdraw') return abdomenField('');
    if (id === 'record') return wasteScene();
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>';
  }
  function paintScene() {
    if (!M) return;
    M.lastSyrKey = '';
    M.refs.svg.innerHTML = svgDefs() + sceneForStep();
  }
  function dropSVG() {
    return '<svg viewBox="0 0 44 52" aria-hidden="true"><path d="M22 4 C 30 16 38 24 38 34 A 16 16 0 0 1 6 34 C 6 24 14 16 22 4 Z" fill="#cf3d43" stroke="#8f1f26" stroke-width="2.4"/><ellipse cx="16" cy="30" rx="4.2" ry="6" fill="rgba(255,255,255,.62)"/></svg>';
  }
  function meterHTML() {
    var g = S.glu;
    var x = g.meter[0], y = g.meter[1];
    var val = g.sub === 'done' ? String(GLU_READ) : (g.sub === 'measuring' ? (Math.max(1, Math.ceil(g.measT * 3)) + '') : '');
    return '<div class="sc-meter' + (g.sub === 'drop' ? ' drag' : '') + '" id="sc-meter" style="left:' + (x / FW * 100).toFixed(2) + '%;top:' + (y / FH * 100).toFixed(2) + '%;" role="img" aria-label="혈당측정기 — 검사지 끝을 혈액 방울에 묻히세요">' +
      '<img src="assets/sc/glucometer.webp" alt="" draggable="false">' +
      '<b class="sc-mval' + (val ? ' on' : '') + '" id="sc-mval">' + val + '</b>' +
      '<span class="sc-mtag">검사지</span></div>';
  }
  function paintOverlay() {
    if (!M) return;
    var i = curStepIdx(), id = STEPS[i].id, h = '';
    /* v2.10.1 — 4/11 약물 흡입(insulin) 단계의 서브상태를 속성으로 노출(토스트 위치 CSS 분기용) */
    try { M.root.setAttribute('data-sub', (id === 'insulin' && S.ins) ? (S.ins.sub || '') : ''); } catch (eSb) {}
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      h += '<div class="sc-chip sc-countchip">🧺 담은 물품 <b id="sc-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[9];
        h += '<div class="sc-slot" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b></div>';
      });
    } else if (id === 'verify') {
      if (S.verify.sub === 'fdis') {
        h += '<div class="sc-card sc-discard" id="sc-discard"><div class="t">🧴 손가락 측면 소독</div><div class="v">' + Math.round(S.fdis.cov * 100) + '<small>%</small></div><div class="bar"><i style="width:' + Math.round(S.fdis.cov * 100) + '%"></i></div><div class="note" id="sc-disnote">측면 살 중심 → 바깥 원형 · 자연 건조</div></div>';
        h += '<div class="sc-hint">손가락 끝 측면 살(손톱 아님!)을 소독하세요</div>';
        h += '<div class="sc-swabcur" id="sc-swabcur">' + ic('swab') + '</div>';
      } else {
        h += '<div class="sc-verifypanel" id="sc-verifypanel">' + drugCardHTML() + wristCardHTML() + '</div>';
      }
    } else if (id === 'glucose') {
      var g = S.glu;
      if (g.sub === 'lancet') {
        NAILS.forEach(function (n, k) {
          h += hotHTML(n.x, n.y, n.r, n.label, 'data-act="sc-glu-nail"', 'warnhot nailhot');
        });
        h += '<div class="sc-hint">손가락 끝 <b>측면 살</b>에서 채혈 — 손톱·끝 중앙은 신경이 많아요</div>';
        var kp = { x: FINGER.x, y: FINGER.y + 4 };
        h += '<button type="button" class="sc-knob sc-lancetknob k-left" id="sc-lancetknob" style="left:' + (kp.x / FW * 100).toFixed(2) + '%;top:' + (kp.y / FH * 100).toFixed(2) + '%;" aria-label="란셋을 손가락 끝 측면 살에 대고 꾹 눌러 천자"><span class="lbl">란셋 꾹 눌러 천자</span></button>';
        h += '<div class="sc-holdtag" id="sc-lanhold" style="left:' + ((FINGER.x - 58) / FW * 100).toFixed(2) + '%;top:' + ((FINGER.y + 34) / FH * 100).toFixed(2) + '%;display:none;">천자 압력 <b id="sc-lanpct">0%</b><span class="hbar"><i id="sc-lanbar"></i></span></div>';
      } else {
        h += '<div class="sc-drop" id="sc-drop" style="left:' + (FINGER.x / FW * 100).toFixed(2) + '%;top:' + (FINGER.y / FH * 100).toFixed(2) + '%;">' + dropSVG() + '</div>';
        if (g.sub === 'drop') {
          h += '<div class="sc-droptgt" id="sc-droptgt" style="left:' + (FINGER.x / FW * 100).toFixed(2) + '%;top:' + (FINGER.y / FH * 100).toFixed(2) + '%;"></div>';
          h += '<div class="sc-hint">혈당측정기를 끌어 <b>검사지 끝</b>을 혈액 방울에 묻히세요</div>';
        } else if (g.sub === 'measuring') {
          h += '<div class="sc-hint">측정 중… <b id="sc-glu-cnt">' + Math.max(1, Math.ceil(g.measT * 3)) + '</b></div>';
        } else {
          h += '<div class="sc-hint">측정 결과 <b>248 mg/dL</b> — 고혈당 · R-I Scale 확인</div>';
        }
        h += meterHTML();
      }
    } else if (id === 'insulin') {
      var p = S.ins;
      if (p.sub === 'rg') {
        h += '<div class="sc-card sc-rgcard" id="sc-rgcard"><div class="t">📋 R-I Scale · Regular Insulin Sliding Scale</div>' +
          '<div class="rgrow">≤ 150 mg/dL · 0 U</div>' +
          '<div class="rgrow">151–200 mg/dL · 4 U</div>' +
          '<div class="rgrow on">201–250 mg/dL · <b>8 U</b> ← 오늘 248 mg/dL</div>' +
          '<div class="rgrow">251–300 mg/dL · 10 U</div>' +
          '<div class="rgrow">≥ 301 mg/dL · 보고 후 지시</div>' +
          '<div class="note">5 Rights 확인 — 대상자 ' + esc(S.patient.name) + ' · Regular Insulin · <b>8 U</b> · SC · ' + esc(S.rx.time) + '</div>' +
          '<button type="button" class="sc-cta sc-rgbtn" data-act="sc-rg-confirm">248 → 8 U 용량 확정 →</button></div>';
      } else if (p.sub === 'swab') {
        if (p.lockT <= 0) h += '<button type="button" class="sc-tgt sc-tgt-port" data-act="sc-vial-swab" style="left:' + (VIAL_CAP.x / FW * 100).toFixed(2) + '%;top:' + (VIAL_CAP.y / FH * 100).toFixed(2) + '%;" aria-label="인슐린 바이알 고무마개를 알코올 솜으로 소독"><span class="sc-tgt-ring"></span><span class="sc-tgt-lb"><b>바이알 고무마개</b><em>알코올 솜으로 닦아 소독</em></span></button>';
        h += '<div class="sc-hint">' + (S.armed === 'swab' ? '바이알 고무마개(점선 원)를 눌러 소독하세요' : '오른쪽에서 알코올 솜을 먼저 선택하세요') + '</div>';
      } else if (p.sub === 'insert') {
        var vgX = p.tipX, vgY = p.tipY + VIAL_WORK.s * 150;
        h += '<div class="sc-card sc-stepcard" style="left:1.4%;top:2.2%;min-width:206px;"><div class="t">💉 바이알 삽입</div><div class="note" id="sc-ins-note">주사기를 끌어 <b>바이알 고무마개</b>에 꽂으세요 — 꽂힌 상태에서만 8 U를 뽑을 수 있어요</div></div>';
        h += '<div class="sc-stretchtgt" style="left:' + (VIAL_WORK.tipX / FW * 100).toFixed(2) + '%;top:' + (VIAL_WORK.tipY / FH * 100).toFixed(2) + '%;"><span>고무마개</span></div>';
        h += '<button type="button" class="sc-guide sc-insguide" id="sc-insguide" data-act="sc-ins-tap" style="left:' + (vgX / FW * 100).toFixed(2) + '%;top:' + (vgY / FH * 100).toFixed(2) + '%;"><span class="g-ring"></span><span class="g-lb"><b>주사기</b><em>바이알 고무마개로 끌어 꽂기</em></span></button>';
      } else if (p.sub === 'draw' || p.sub === 'bubble') {
        h += drawCardHTML();
        if (p.sub === 'bubble') {
          var bpx = VIAL_WORK.tipX, bpy = VIAL_WORK.tipY + VIAL_WORK.s * 150;
          h += '<button type="button" class="sc-tgt sc-tgt-check" data-act="sc-bubble-tap" style="left:' + (bpx / FW * 100).toFixed(2) + '%;top:' + (bpy / FH * 100).toFixed(2) + '%;" aria-label="주사기 벽을 톡톡 두드려 기포 제거"><span class="sc-tgt-ring"></span><span class="sc-tgt-lb"><b>기포 제거</b><em>톡톡 두드리기 (' + p.bubbles + '회)</em></span></button>';
        } else if (p.lockT <= 0) {
          var kp2 = vialKnobPoint(p.units);
          h += '<button type="button" class="sc-knob" id="sc-knob" style="left:' + (kp2.x / FW * 100).toFixed(2) + '%;top:' + (kp2.y / FH * 100).toFixed(2) + '%;" aria-label="피스톤 손잡이를 아래로 당겨 인슐린 8 U 흡입"><span class="lbl">피스톤 ↓ 아래로 당겨 8 U 흡입</span></button>';
        }
      }
    } else if (id === 'site') {
      h += drugCardHTML();
      h += '<div class="sc-hint">배꼽 반경 5cm 이내는 위험 — 지난번 주사 부위를 피해 윤번하세요</div>';
      h += '<button type="button" class="sc-safehot" data-act="sc-site-safe" style="left:' + (SAFE.x / FW * 100).toFixed(2) + '%;top:' + (SAFE.y / FH * 100).toFixed(2) + '%;"><span>우하복부 · 오늘 주사</span></button>';
      h += hotHTML(PREV.x, PREV.y, 46, '전 주사 부위 (좌하복부)', 'data-act="sc-site-prev"', 'warnhot prevhot');
      h += hotHTML(UMB.x, UMB.y, UMB.r, '배꼽 반경 5cm ⚠', 'data-act="sc-site-umb"', 'warnhot umbhot');
    } else if (id === 'dis') {
      h += '<div class="sc-card sc-discard" id="sc-discard"><div class="t">🧴 피부 소독</div><div class="v">' + Math.round(S.dis.cov * 100) + '<small>%</small></div><div class="bar"><i style="width:' + Math.round(S.dis.cov * 100) + '%"></i></div><div class="note" id="sc-disnote">중심 → 바깥 원형 · 자연 건조</div></div>';
      h += '<div class="sc-swabcur" id="sc-swabcur">' + ic('swab') + '</div>';
    } else if (id === 'skinfix') {
      h += '<div class="sc-fixedtag" id="sc-fixedtag" style="left:' + ((SITE.x + 16) / FW * 100) + '%;top:' + ((SITE.y + 98) / FH * 100) + '%;display:none;">피부 집어 올림</div>';
      h += '<div class="sc-holdtag" id="sc-holdtag" style="left:' + ((SITE.x - 10) / FW * 100) + '%;top:' + ((SITE.y + 112) / FH * 100) + '%;display:none;">피부 집어 올리기 <b id="sc-holdpct">0%</b><span class="hbar"><i id="sc-holdbar"></i></span></div>';
    } else if (id === 'puncture') {
      h += insetCardHTML() + padHTML();
      h += '<div class="sc-angbig" id="sc-angbig">90°</div>';
      h += '<div class="sc-fixedtag" style="left:' + ((SITE.x + 16) / FW * 100) + '%;top:' + ((SITE.y + 101) / FH * 100) + '%;">피부 집어 올림</div>';
      h += punchCardHTML();
      h += '<div class="sc-flashbadge" id="sc-depthbadge">✓ 피하조직 도달!</div>';
    } else if (id === 'inject') {
      h += insetCardHTML();
      h += '<div class="sc-card sc-stepcard sc-injcard" style="left:1.4%;top:31%;min-width:190px;"><div class="t">💉 약물 주입</div><div class="v"><span id="sc-inj-pct">0</span><small>% 주입</small></div><div class="bar"><i id="sc-inj-bar" style="width:0%"></i></div><div class="note" id="sc-inj-note">피스톤을 아래로 천천히 — 흡인 생략(인슐린 피하주사)</div></div>';
      if (S.inj && !S.inj.done && S.inj.phase === 'inject') {
        var kb = puncKnobPoint(S.inj.left);
        h += '<button type="button" class="sc-knob" id="sc-knob" style="left:' + (kb.x / FW * 100).toFixed(2) + '%;top:' + (kb.y / FH * 100).toFixed(2) + '%;" aria-label="피스톤 손잡이를 아래로 천천히 밀어 주입"><span class="lbl">피스톤 ↓ 천천히 주입</span></button>';
      }
    } else if (id === 'withdraw') {
      var wd = S.wd;
      var armedG = (S.armed === 'gauze' || S.armed === 'swab');
      if (!wd.out) {
        h += '<div class="sc-hint">' + (armedG ? '주사기 허브를 잡고 위로(↑) 끌어 빼세요' : '먼저 오른쪽에서 거즈(또는 소독솜)를 선택하세요') + '</div>';
        if (armedG) {
          var hubY = SITE.y + PUNC.s * (233 - 300);
          h += '<button type="button" class="sc-guide sc-hubguide" data-act="sc-pull-tap" style="left:' + (SITE.x / FW * 100).toFixed(2) + '%;top:' + (hubY / FH * 100).toFixed(2) + '%;" aria-label="주사기를 잡고 위로 끌어 발침"><span class="g-ring wide"></span><span class="g-lb"><b>주사기</b><em>잡고 위로(↑) 빼기</em></span></button>';
        }
      } else {
        h += '<div class="sc-gauze" id="sc-gauze" style="left:' + (SITE.x / FW * 100) + '%;top:' + (SITE.y / FH * 100) + '%;">' + gauzeSVG() + '</div>';
        h += '<div class="sc-hint">거즈로 주사 부위를 가볍게 누르고 1.2초 유지 — 문지르지 마세요!</div>';
        h += '<div class="sc-holdtag" id="sc-pressholdtag" style="left:' + ((SITE.x - 8) / FW * 100) + '%;top:' + ((SITE.y + 62) / FH * 100) + '%;">지혈 압박 <b id="sc-presspct">0%</b><span class="hbar"><i id="sc-pressbar"></i></span></div>';
      }
      h += steps2HTML([
        { t: '① 거즈·소독솜 준비', ok: armedG || wd.out, now: !wd.out && !armedG },
        { t: '② 주사기 발침', ok: wd.out, now: !wd.out && armedG },
        { t: '③ 부드럽게 지혈 압박', ok: wd.out && wd.sub === 'done', now: wd.out && wd.sub === 'press' }
      ], 'top-right');
    } else if (id === 'record') {
      var w = S.waste;
      var n = (w.sorted.lancet ? 1 : 0) + (w.sorted.needle ? 1 : 0) + (w.sorted.strip ? 1 : 0) + (w.sorted.swab ? 1 : 0);
      if (w.sorted.lancet) h += '<div class="sc-binitem" style="left:16%;top:29%;">' + ic('lancet') + '</div>';
      if (w.sorted.needle) h += '<div class="sc-binitem" style="left:21%;top:35%;">' + ic('syringe') + '</div>';
      if (w.sorted.strip) h += '<div class="sc-binitem" style="left:72%;top:29%;">' + ic('strip') + '</div>';
      if (w.sorted.swab) h += '<div class="sc-binitem" style="left:79%;top:35%;">' + ic('swab') + '</div>';
      h += '<div class="sc-card sc-stepcard sc-wstcard" style="left:1.2%;top:2%;"><div class="t">♻️ 폐기물 분리</div>' +
        '<span class="' + (w.sorted.lancet ? 'ok' : '') + '">채혈침·란셋 → 손상성 폐기물함</span>' +
        '<span class="' + (w.sorted.needle ? 'ok' : '') + '">주사기·바늘 → 손상성 (뚜껑 X)</span>' +
        '<span class="' + (w.sorted.strip ? 'ok' : '') + '">검사지 → 의료폐기물함</span>' +
        '<span class="' + (w.sorted.swab ? 'ok' : '') + '">소독솜·거즈 → 의료폐기물함</span>' +
        '<span class="' + (S.hyg2.done ? 'ok' : '') + '">마무리 손위생</span>' +
        '<span class="' + (S.record.submitted ? 'ok' : '') + '">간호기록지 작성·서명</span>' +
        '<div class="note" style="margin-top:4px;">분리배출 ' + n + '/4</div></div>';
    }
    M.refs.ov.innerHTML = h;
  }
  var TOOLS = {
    verify: [{ key: 'swab', name: '소독솜', sub: '손가락 측면 소독', kind: 'swab' }],
    insulin: [{ key: 'swab', name: '알코올 솜', sub: '바이알 고무마개 소독', kind: 'swab' }],
    dis: [{ key: 'swab', name: '소독솜', sub: '누른 채 원형 소독', kind: 'swab' }],
    withdraw: [{ key: 'gauze', name: '거즈', sub: '지혈 압박용', kind: 'gauze' }, { key: 'swab', name: '소독솜', sub: '지혈용', kind: 'swab' }],
    record: [
      { key: 'lancet', name: '채혈침·란셋', sub: '손상성 폐기물', kind: 'lancet' },
      { key: 'needle', name: '주사기·바늘', sub: '손상성 · 뚜껑 X', kind: 'syringe' },
      { key: 'strip', name: '검사지', sub: '의료폐기물', kind: 'strip' },
      { key: 'swab', name: '소독솜·거즈', sub: '의료폐기물', kind: 'swab' }
    ]
  };
  function toolDone(key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'verify') return key === 'swab' && (S.fdis.phase === 'dry' || S.fdis.phase === 'done');
    if (id === 'insulin') return key === 'swab' && S.ins.swabbed;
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="sc-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + (bad ? '불필요' : on ? '담음' : '') + '</small></button>');
      });
    } else if (TOOLS[id] && !(id === 'verify' && S.verify.sub === 'verify')) {
      M.refs.tray.classList.remove('hidden'); list.classList.add('single');
      M.refs.trayTitle.textContent = '이번 단계 도구'; M.refs.traySub.textContent = '눌러서 고른 뒤 무대를 누르거나, 그대로 끌어다 놓으세요';
      TOOLS[id].forEach(function (tl) {
        var done = toolDone(tl.key), armed = S.armed === tl.key;
        list.insertAdjacentHTML('beforeend', '<button type="button" class="sc-tray-item' + (armed ? ' armed' : '') + (done ? ' sel' : '') + '" data-tool="' + tl.key + '"><span class="tic">' + ic(tl.kind) + '</span><b>' + esc(tl.name) + '</b><small>' + (done ? '완료 ✓' : armed ? '무대를 누르세요' : esc(tl.sub)) + '</small></button>');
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
      h = '<button type="button" class="sc-cta sub" data-act="sc-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var ready = S.prep.sel.length >= okN;
      h = '<button type="button" class="sc-cta" data-act="sc-prep-done"' + (ready ? '' : ' disabled') + '>준비 완료 →</button>';
    } else if (id === 'verify' && S.verify.sub === 'verify') {
      var v = S.verify; var ok = v.matched.name && v.matched.reg && v.matched.birth && v.explained;
      h = '<button type="button" class="sc-cta" data-act="sc-verify-done"' + (ok ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'record') {
      if (S.waste.done && !S.hyg2.done) h = '<button type="button" class="sc-cta" data-act="sc-final-hyg">마무리 손위생</button>';
      else if (S.waste.done && S.hyg2.done && !S.record.open && !S.done) h = '<button type="button" class="sc-cta" data-act="sc-open-record">간호기록지 작성 →</button>';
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
    var p = fixed ? PINCH_TARGET : PINCH_REST;
    if (S && S.drag && S.drag.mode === 'finger' && S.drag.cur) p = S.drag.cur;
    return { x: p[0], y: p[1] };
  }
  function paintDisCells(dis) {
    var cells = M.refs.svg.querySelectorAll('.sc-dcell');
    for (var k = 0; k < cells.length; k++) {
      var cnt = dis.cells[k] || 0;
      cells[k].setAttribute('fill', cnt >= 2 ? '#3d8fd6' : cnt === 1 ? '#9cc8f0' : 'rgba(255,255,255,.78)');
      cells[k].setAttribute('stroke', cnt >= 2 ? '#22598f' : cnt === 1 ? '#4b93cf' : '#7fb4e8');
    }
  }
  function paintDisCard(dis, dryTxt, dryNote) {
    var sw = $('sc-swabcur');
    if (sw) {
      var uv = dis.cur;
      if (uv && dis.phase === 'scrub' && S.armed === 'swab') { sw.style.display = 'block'; sw.style.left = (uv.u * 100) + '%'; sw.style.top = (uv.v * 100) + '%'; }
      else sw.style.display = 'none';
    }
    var dc = $('sc-discard');
    if (dc) {
      var v = dc.querySelector('.v'); if (v) v.innerHTML = (dis.phase === 'dry' ? Math.max(0, Math.ceil(dis.dryT)) : Math.round(dis.cov * 100)) + '<small>' + (dis.phase === 'dry' ? '초 건조' : '%') + '</small>';
      var bi = dc.querySelector('.bar i'); if (bi) bi.style.width = (dis.phase === 'dry' ? (dis.dryT / COUNTDOWN_DUR * 100) : dis.cov * 100) + '%';
      dc.classList.toggle('dry', dis.phase === 'dry');
      var dn2 = $('sc-disnote'); if (dn2) dn2.textContent = dis.phase === 'dry' ? dryTxt : dryNote;
    }
  }
  function updateLive() {
    if (!M || !S || !M.refs.svg) return;
    var i = curStepIdx(), id = STEPS[i].id;
    /* 2/11 손가락 측면 소독 */
    if (id === 'verify' && S.verify.sub === 'fdis') {
      paintDisCells(S.fdis);
      paintDisCard(S.fdis, '자연 건조 중… 문지르지 마세요', '측면 살 중심 → 바깥 원형 2회 (32칸) · 자연 건조');
    }
    /* 3/11 간이 혈당 측정 */
    if (id === 'glucose') {
      var g = S.glu;
      var mEl = $('sc-meter');
      if (mEl) { mEl.style.left = (g.meter[0] / FW * 100).toFixed(2) + '%'; mEl.style.top = (g.meter[1] / FH * 100).toFixed(2) + '%'; }
      var mv = $('sc-mval');
      if (mv) {
        if (g.sub === 'done') { if (mv.textContent !== String(GLU_READ)) mv.textContent = String(GLU_READ); mv.classList.add('on'); }
        else if (g.sub === 'measuring') { var cc = String(Math.max(1, Math.ceil(g.measT * 3))); if (mv.textContent !== cc) mv.textContent = cc; mv.classList.add('on'); }
        else { mv.classList.remove('on'); }
      }
      var gc = $('sc-glu-cnt'); if (gc) { var cx = String(Math.max(1, Math.ceil(g.measT * 3))); if (gc.textContent !== cx) gc.textContent = cx; }
      var lh = $('sc-lanhold');
      if (lh) {
        var showH = !!(S.drag && S.drag.mode === 'lancet');
        lh.style.display = showH ? 'inline-flex' : 'none';
        var pctL = Math.round(Math.min(1, (g.hold || 0) / LANCET_HOLD) * 100);
        var lp = $('sc-lanpct'); if (lp) lp.textContent = pctL + '%';
        var lb = $('sc-lanbar'); if (lb) lb.style.width = pctL + '%';
      }
      var lk = $('sc-lancetknob');
      if (lk) lk.classList.toggle('dragging', !!(S.drag && S.drag.mode === 'lancet'));
    }
    /* 4/11 인슐린 준비 — 거꾸로 든 바이알 + 뒤집힌 주사기 */
    if (id === 'insulin') {
      var p = S.ins;
      var sg0 = $('sc-syrg');
      if (sg0 && (p.sub === 'insert' || p.sub === 'draw' || p.sub === 'bubble')) {
        var tx = p.inserted ? VIAL_WORK.tipX : p.tipX, ty = p.inserted ? VIAL_WORK.tipY : p.tipY;
        var key0 = 'd|' + p.units.toFixed(3) + '|' + p.bubbles + '|' + tx.toFixed(1) + '|' + ty.toFixed(1);
        if (sg0.getAttribute('data-key') !== key0) {
          sg0.setAttribute('data-key', key0);
          sg0.setAttribute('transform', 'translate(' + tx.toFixed(1) + ' ' + ty.toFixed(1) + ') rotate(180) scale(' + VIAL_WORK.s + ') translate(0 -300)');
          sg0.innerHTML = syringeInner(p.units, { bubbles: p.bubbles });
        }
      }
      var ig = $('sc-insguide');
      if (ig) { ig.style.left = (p.tipX / FW * 100).toFixed(2) + '%'; ig.style.top = ((p.tipY + VIAL_WORK.s * 150) / FH * 100).toFixed(2) + '%'; }
      var mEl2 = $('sc-ml'); if (mEl2) mEl2.textContent = p.units.toFixed(1);
      var mn = $('sc-ml-needle'); if (mn) mn.style.left = clamp(p.units / 12 * 100, 0, 100) + '%';
      var dn = $('sc-draw-note');
      if (dn) {
        if (p.sub === 'draw') {
          if (p.units > DRAW_HI) dn.innerHTML = '너무 많이 뽑았어요 — 피스톤을 다시 밀어 <b>8.0 U</b>로 맞추세요';
          else if (p.units >= DRAW_LO) dn.innerHTML = '<b>8 U</b> 범위예요 — 잠시 그대로 유지하세요';
          else dn.innerHTML = '처방 8 U → <b>정확히 8.0 U</b>를 뽑으세요';
        } else if (p.sub === 'bubble') dn.innerHTML = '기포 <b>' + p.bubbles + '개</b> — 주사기 벽을 톡톡 두드려 제거하세요';
        else dn.innerHTML = '8 U 흡입 · 기포 제거 완료 ✓';
      }
      var kn = $('sc-knob');
      if (kn) { var kp = vialKnobPoint(p.units); kn.style.left = (kp.x / FW * 100).toFixed(2) + '%'; kn.style.top = (kp.y / FH * 100).toFixed(2) + '%'; }
    }
    /* 6/11 피부 소독 */
    if (id === 'dis') {
      paintDisCells(S.dis);
      paintDisCard(S.dis, '자연 건조 중… 문지르지 마세요', '중심 → 바깥 원형 2회 (32칸) · 자연 건조');
    }
    /* 7/11 피부 집어 올리기 — 왼손 검지·엄지 + 유지 게이지 */
    var fg = $('sc-fingerg');
    if (fg) {
      if (id === 'skinfix') {
        var tf = fingerTip();
        var near = S.drag && S.drag.mode === 'finger' && Math.hypot(tf.x - PINCH_TARGET[0], tf.y - PINCH_TARGET[1]) < 42;
        var fk = tf.x.toFixed(1) + '|' + tf.y.toFixed(1) + '|' + ((S.punc.fixed ? 1 : 0) + (near ? 2 : 0));
        if (fg.getAttribute('data-key') !== fk) {
          fg.setAttribute('data-key', fk);
          fg.innerHTML = ivimg('finger_vec.webp', tf.x - FINGER_IMG.tipX * FINGER_IMG.w, tf.y - FINGER_IMG.tipY * FINGER_IMG.h, FINGER_IMG.w, FINGER_IMG.h) + ((S.punc.fixed || near) ? pullArcsSVG(tf) : '');
        }
      } else if (fg.innerHTML) { fg.innerHTML = ''; fg.setAttribute('data-key', ''); }
    }
    if (id === 'skinfix') {
      var ht = $('sc-holdtag');
      if (ht) {
        var showH = !!S.drag && S.drag.mode === 'finger' && !S.punc.fixed;
        ht.style.display = showH ? 'inline-flex' : 'none';
        var pctH = Math.round(Math.min(1, (S.skf.hold || 0) / PINCH_HOLD) * 100);
        var hpct = $('sc-holdpct'); if (hpct) hpct.textContent = pctH + '%';
        var hbar = $('sc-holdbar'); if (hbar) hbar.style.width = pctH + '%';
      }
      var ft0 = $('sc-fixedtag'); if (ft0) ft0.style.display = S.punc.fixed ? 'block' : 'none';
    }
    /* 8~10/11 주사기 복합 + 단면 인셋 */
    if (id === 'puncture' || id === 'inject' || id === 'withdraw') {
      var ang = S.punc.angle;
      var dep = S.punc.depth;
      var unitsShow = id === 'puncture' ? INS_UNITS : (id === 'inject' ? S.inj.left : 0);
      if (id === 'withdraw' && S.wd && S.wd.out) unitsShow = 0;
      var sg = $('sc-syrg');
      if (sg) {
        var gone = (id === 'withdraw' && S.wd && S.wd.out);
        var key = id + '|' + ang.toFixed(2) + '|' + dep.toFixed(3) + '|' + unitsShow.toFixed(3) + '|' + (gone ? 1 : 0);
        if (sg.getAttribute('data-key') !== key) {
          sg.setAttribute('data-key', key);
          if (gone) { sg.innerHTML = ''; }
          else {
            var rot = 90 - ang;
            sg.setAttribute('transform', 'translate(' + SITE.x + ' ' + SITE.y + ') rotate(' + rot.toFixed(2) + ') scale(' + PUNC.s + ') translate(0 -300)');
            sg.innerHTML = syringeInner(unitsShow, {});
          }
        }
      }
      /* 인셋 실시간 */
      var ins = $('sc-in-needle');
      if (ins) {
        var rad = ang * Math.PI / 180;
        var d2 = clamp(dep, 0, 1);
        var tipx = 42 + Math.cos(rad) * d2 * INSET_Y, tipy = 4 + Math.sin(rad) * d2 * INSET_Y;
        ins.setAttribute('x2', tipx.toFixed(1)); ins.setAttribute('y2', tipy.toFixed(1));
        var hi2 = $('sc-in-needle-hi'); if (hi2) { hi2.setAttribute('x2', tipx.toFixed(1)); hi2.setAttribute('y2', tipy.toFixed(1)); }
        var hub = $('sc-in-hub'); if (hub) hub.setAttribute('transform', 'translate(42 4) rotate(' + (ang - 90).toFixed(1) + ')');
        var tp = $('sc-in-tip'); if (tp) { tp.setAttribute('cx', tipx.toFixed(1)); tp.setAttribute('cy', tipy.toFixed(1)); }
        var lay = $('sc-in-layer');
        if (lay) lay.textContent = tipy < LAY.epi ? '표피' : tipy < LAY.derm ? '진피' : tipy < LAY.fat ? '피하조직 ✓' : '근육층 ⚠';
      }
    }
    if (id === 'puncture') {
      var a = S.punc.angle, rad2 = a * Math.PI / 180, d = S.punc.depth;
      var big = $('sc-angbig');
      if (big) {
        var hubD = PUNC.s * 95; var hx = SITE.x - Math.cos(rad2) * hubD - 44, hy = SITE.y - Math.sin(rad2) * hubD - 4;
        big.style.left = clamp(hx / FW * 100, 4, 90) + '%'; big.style.top = clamp(hy / FH * 100, 6, 92) + '%';
        big.textContent = Math.round(a) + '°';
        big.style.display = (S.punc.sub === 'done' || S.complete) ? 'none' : 'block';
      }
      var pca = $('sc-pc-ang'); if (pca) pca.textContent = Math.round(a) + '°';
      var pcn = $('sc-pc-needle'); if (pcn) pcn.style.left = clamp((a - 20) / 70 * 100, 0, 100) + '%';
      var pct = $('sc-pc-note'); if (pct) pct.textContent = '목표 45~90° · 깊이 ' + Math.round(d * 100) + '%' + (S.punc.sub === 'done' ? ' · 피하조직 도달 ✓' : (puncValid() ? ' · 손을 떼면 확정' : ''));
      var db = $('sc-depthbadge'); if (db) { db.style.left = ((SITE.x - 10) / FW * 100) + '%'; db.style.top = ((SITE.y - 56) / FH * 100) + '%'; db.classList.toggle('on', S.punc.sub === 'done'); }
    }
    if (id === 'inject') {
      var inj = S.inj || { left: INS_UNITS, units: INS_UNITS };
      var pctI = Math.round(clamp((INS_UNITS - inj.left) / INS_UNITS, 0, 1) * 100);
      var pe2 = $('sc-inj-pct'); if (pe2) pe2.textContent = pctI;
      var pb2 = $('sc-inj-bar'); if (pb2) pb2.style.width = pctI + '%';
      var pn2 = $('sc-inj-note');
      if (pn2) {
        if (inj.phase === 'wait') pn2.innerHTML = '<b style="color:#1f5f9e;">주입 완료 ✓</b> — 흡수 대기 <b id="sc-waitn">' + Math.max(1, Math.ceil(inj.waitT)) + '</b>초…';
        else if (inj.done) pn2.innerHTML = '8 U 전량 주입 완료 ✓ (흡인 생략)';
        else if (performance.now() - (inj.fastAt || 0) < 1400) pn2.innerHTML = '<b style="color:#c43c57;">천천히!</b> 너무 빨리 밀면 통증과 조직 손상이 생겨요';
        else pn2.innerHTML = '피스톤을 아래로 천천히 — 흡인 생략(인슐린 피하주사)';
      }
      var kni = $('sc-knob'); if (kni) { var kpi = puncKnobPoint(inj.left); kni.style.left = (kpi.x / FW * 100).toFixed(2) + '%'; kni.style.top = (kpi.y / FH * 100).toFixed(2) + '%'; }
    }
    if (id === 'withdraw') {
      if (S.wd && S.wd.out && S.wd.sub === 'press') {
        var pctP = Math.round(Math.min(1, (S.wd.press || 0) / PRESS_HOLD) * 100);
        var pp = $('sc-presspct'); if (pp) pp.textContent = pctP + '%';
        var pbar = $('sc-pressbar'); if (pbar) pbar.style.width = pctP + '%';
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
      if (id === 'verify' && S.verify.sub === 'fdis') S.fdis.dryT = Math.max(0, c.t);
      if (c.t <= 0) finishCountdown(); else updateCountdownUI();
    } else {
      if (id === 'glucose') tickGlucose(dt);
      if (id === 'insulin') tickIns(dt);
      if (id === 'skinfix') tickSkinfix(dt);
      if (id === 'inject') tickInject(dt);
      if (id === 'withdraw') tickPress(dt);
      tickSubLocks(dt);
    }
    updateLive();
    M.raf = requestAnimationFrame(loop);
  }
  function tickSubLocks(dt) {
    var changed = false;
    if (S.ins && S.ins.lockT > 0) { S.ins.lockT = Math.max(0, S.ins.lockT - dt); if (S.ins.lockT === 0) changed = true; }
    if (changed) { paintOverlay(); paintInst(); }
  }
  function stickFinger() {
    var g = S.glu; if (g.sub !== 'lancet') return;
    g.sub = 'drop'; g.drop = true; g.hold = 0; S.drag = null; fx('click_sharp');
    toast('천자 완료 ✓ — 혈액 방울이 맺혔어요. 혈당측정기를 끌어 묻히세요', 'ok');
    paintOverlay(); paintInst(); updateLive();
  }
  function tickGlucose(dt) {
    var g = S.glu;
    if (g.sub === 'lancet') {
      if (S.drag && S.drag.mode === 'lancet') {
        g.hold = Math.min(LANCET_HOLD, (g.hold || 0) + dt);
        if (g.hold >= LANCET_HOLD) stickFinger();
      } else g.hold = 0;
      return;
    }
    if (g.sub === 'measuring') {
      g.measT = Math.max(0, g.measT - dt);
      if (g.measT <= 0) {
        g.sub = 'done'; g.reading = GLU_READ;
        fx('beep_temp');
        toast('측정 결과 ' + GLU_READ + ' mg/dL — 고혈당 (R-I Scale 적용)', 'ok');
        updateLive(); paintOverlay();
        completeStep('간이 혈당 측정 완료 — ' + GLU_READ + ' mg/dL');
      }
    }
  }
  function tickIns(dt) {
    var p = S.ins;
    if (p.sub !== 'draw' || p.lockT > 0) return;
    if (p.units >= DRAW_LO && p.units <= DRAW_HI) {
      p.holdT = (p.holdT || 0) + dt;
      if (p.holdT >= 0.35) finishDraw();
    } else p.holdT = 0;
  }
  function finishDraw() {
    var p = S.ins; if (p.sub !== 'draw') return;
    p.units = INS_UNITS; p.holdT = 0; p.sub = 'bubble'; p.bubbles = 3; p.lockT = SUB_LOCK; S.drag = null; fx('syringe_pull');
    toast('8 U 정확히 흡입 ✓ — 기포를 제거하세요', 'ok');
    updateLive(); paintOverlay(); paintTray(); paintInst();
  }
  function tickSkinfix(dt) {
    if (!S.drag || S.drag.mode !== 'finger' || S.punc.fixed) return;
    var tf = fingerTip();
    var near = Math.hypot(tf.x - PINCH_TARGET[0], tf.y - PINCH_TARGET[1]) < 44;
    if (near) S.skf.hold = Math.min(PINCH_HOLD, (S.skf.hold || 0) + dt);
    else S.skf.hold = 0;
  }
  function tickInject(dt) {
    var inj = S.inj; if (!inj || inj.phase !== 'wait') return;
    inj.waitT = Math.max(0, inj.waitT - dt);
    if (inj.waitT <= 0) {
      inj.phase = 'done'; inj.done = true;
      completeStep('약물 ' + INS_UNITS + ' U 천천히 주입 완료');
      paintOverlay();
    }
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
    var f = document.querySelector('.sc-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.sc-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('sc-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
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
      '<path d="M 0 470 C 240 430 520 520 760 470 C 860 448 930 460 990 456 L 990 605 L 0 605 Z" fill="#d6e9f7"/>' +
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
    var h = '<div class="sc-cover" id="sc-hyg-cover"><div class="sc-hygcard">' +
      '<div class="sc-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="sc-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="sc-hyg-body">' +
        '<div class="sc-hyg-frame" id="sc-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
          '<svg class="sc-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="sc-hyg-img" id="sc-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="sc-hyg-ring" id="sc-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="sc-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="sc-hyg-step">' + methodName + '</div><div class="sc-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="sc-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="sc-hyg-cta"><button type="button" data-act="sc-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="sc-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="sc-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="sc-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="sc-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="sc-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="sc-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, v = S.vitals, rx = S.rx;
    return '<div class="sc-emr" id="sc-emr"><div class="sc-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="sc-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="sc-emr-sec"><div class="h">대상자</div>' +
        '<div class="sc-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="sc-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="sc-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="sc-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="sc-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="sc-emr-row"><span>알레르기</span><b>' + esc(p.allergy || '없음') + '</b></div></div>' +
      '<div class="sc-emr-sec"><div class="h">활력징후</div><div class="sc-emr-vitals">' +
        '<span><em>BP</em>' + esc(v.bp) + '</span><span><em>HR</em>' + esc(v.hr) + '</span><span><em>RR</em>' + esc(v.rr) + '</span><span><em>BT</em>' + esc(v.bt) + '℃</span><span><em>SpO₂</em>' + esc(v.spo2) + '%</span></div></div>' +
      '<div class="sc-emr-sec"><div class="h">처방 (약물 · 용량 · 경로 · 시간)</div>' +
        '<div class="sc-emr-rx">' + esc(S.rxText) + '</div>' +
        '<div class="sc-emr-row" style="margin-top:4px;"><span>약물·용량</span><b>Regular Insulin 100 U/mL · ' + rx.units + ' U</b></div>' +
        '<div class="sc-emr-row"><span>투여 경로</span><b>SC (피하) · 복부 · 45~90°</b></div>' +
        '<div class="sc-emr-row"><span>투여 시간</span><b>' + esc(rx.time) + ' (식전)</b></div>' +
        '<div class="sc-emr-row"><span>혈당</span><b>식전 간이 혈당 측정 후 R-I Scale 적용</b></div>' +
        '<div class="sc-emr-row"><span>주사 부위</span><b>복부 — 이전 주사부위와 윤번(배꼽 5cm 외)</b></div></div>' +
      '</div>';
  }
  function recordHTML() {
    var r = S.record, p = S.patient, rx = S.rx;
    var doneN = r.checks.filter(Boolean).length;
    var angTxt = Math.round(S.punc.angle) + '° · 피하조직';
    var h = '<div class="sc-cover" id="sc-rec-cover"><div class="sc-record">' +
      '<div class="sc-rec-hd"><b>🗒 간호기록지 · 혈당기록지</b><span class="stamp">' + stampText() + '</span><button type="button" class="x sc-hyg-hd x" data-act="sc-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;">×</button></div>' +
      '<div class="sc-rec-body">' +
        '<div class="sc-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="sc-rec-sec"><div class="lb">수행 기록 <em>자동 기록값을 확인하세요</em></div><div class="sc-rec-grid">' +
          '<div class="sc-rec-field"><span>간이 혈당</span><b>' + GLU_READ + ' mg/dL (손끝 측면)</b></div>' +
          '<div class="sc-rec-field"><span>약물</span><b>Regular Insulin ' + INS_UNITS + ' U (SC)</b></div>' +
          '<div class="sc-rec-field"><span>투여 시간</span><b>' + esc(rx.time) + '</b></div>' +
          '<div class="sc-rec-field"><span>주사 부위</span><b>복부 우하복부 (윤번)</b></div>' +
          '<div class="sc-rec-field"><span>천자 각도</span><b>' + angTxt + '</b></div>' +
          '<div class="sc-rec-field"><span>흡인</span><b>생략 (피하주사)</b></div>' +
          '<div class="sc-rec-field"><span>주입량</span><b>' + INS_UNITS + ' U 천천히</b></div>' +
          '<div class="sc-rec-field"><span>발침·지혈</span><b>거즈 압박 · 마사지 안 함</b></div>' +
        '</div></div>' +
        '<div class="sc-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RECORD_CHECKS.length + '</em></div><div class="sc-rec-checks">';
    RECORD_CHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="sc-rec-check' + (on ? ' on' : '') + '" data-act="sc-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="sc-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="sc-rec-resps">';
    RECORD_RESPS.forEach(function (t) { h += '<button type="button" class="sc-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="sc-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="sc-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="sc-rec-note" id="sc-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="sc-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="sc-rec-submit"' + (doneN === RECORD_CHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var h = '<div class="sc-cover" id="sc-res-cover"><div class="sc-result">' +
      '<div class="sc-res-top">' +
        '<div class="sc-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="sc-res-title"><div class="k">핵심기본간호술 4.1판 · 평가항목 4</div><h2>04 피하주사 (간이 혈당측정 포함)</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="sc-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="sc-res-body">' +
        '<div class="sc-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="sc-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="sc-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="sc-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="sc-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="sc-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      (window.NS_CLINICAL_TIPS ? NS_CLINICAL_TIPS.simResultHTML(4) : '') +
      '<div class="sc-res-ft"><button type="button" class="retry" data-act="sc-retry">다시 연습하기</button><button type="button" class="exit" data-act="sc-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="sc-cover sc-exitcover" id="sc-exitcover"><div class="sc-exitcard" role="dialog" aria-modal="true" aria-labelledby="sc-exit-title">' +
      '<div class="sc-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="sc-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="sc-exit-actions"><button type="button" class="stay" data-act="sc-exit-stay">계속 연습</button><button type="button" class="leave" data-act="sc-exit-leave">나가기</button></div>' +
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
    var __hi = M.refs.fx.querySelector('#sc-hyg-img');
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
    if (id === 'glucose') { S.glu = newGlu(); }
    if (id === 'insulin') { S.ins = newIns(); }
    if (id === 'site') { S.site = { pick: null }; }
    if (id === 'dis') { S.dis = newDis(); S.dis.phase = 'scrub'; }
    if (id === 'skinfix') { S.punc.fixed = false; S.skf = { hold: 0 }; }
    if (id === 'puncture') { S.punc = { angle: 90, depth: 0, sub: 'insert', fixed: true, done: false }; }
    if (id === 'inject') { S.punc.sub = 'done'; S.punc.done = true; S.punc.fixed = true; S.inj = newInj(); }
    if (id === 'withdraw') { S.punc.sub = 'done'; S.punc.done = true; S.punc.fixed = true; S.inj.left = 0; S.inj.phase = 'done'; S.inj.done = true; S.wd = newWd(); }
    if (id === 'record') {
      S.waste = newWaste();
      S.hyg2 = newHyg();
      S.record = newRecord();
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
    if (curId === 'verify' && S.verify.sub === 'fdis') { S.fdis.phase = 'done'; S.fdis.cur = null; S.fdis.dryT = 0; }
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(4, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(),
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: STEPS[k].tag, ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(4, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__SC2_SESSION = { key: window.__SC2_SESSION.key, S: S };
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
    M.homeBtn = M.root.querySelector('.sc-home');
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
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'sc-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
  function toolKind(key) { var id = STEPS[curStepIdx()].id; if (TOOLS[id]) { for (var k = 0; k < TOOLS[id].length; k++) if (TOOLS[id][k].key === key) return TOOLS[id][k].kind; } return trayList(key); }
  function toolName(key) { var id = STEPS[curStepIdx()].id; if (TOOLS[id]) { for (var k = 0; k < TOOLS[id].length; k++) if (TOOLS[id][k].key === key) return TOOLS[id][k].name; } return key; }
  function nudgeTray(key) {
    if (!M || !M.root) return;
    var el = M.root.querySelector(".sc-tray-item[data-tool='" + key + "']");
    if (!el) return;
    el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge');
    setTimeout(function () { if (el && el.classList) el.classList.remove('nudge'); }, 680);
  }

  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'sc-hyg-cover') { closeHyg(); return; }
    if (t.id === 'sc-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.sc-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.sc-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#sc-fx')) return;
    if (S.complete && t.closest && t.closest('#sc-frame')) {
      var cid0 = STEPS[curStepIdx()].id;
      if (cid0 === 'dis' || (cid0 === 'verify' && S.verify.sub === 'fdis')) toast('아직 자연 건조 중이에요 — ' + Math.max(1, Math.ceil(S.complete.t)) + '초만 기다려 주세요', 'info');
      return;
    }
    var i = curStepIdx(), id = STEPS[i].id;
    /* 혈당측정기 직접 드래그 */
    if (t.closest && t.closest('.sc-meter')) {
      if (id === 'glucose' && S.glu.sub === 'drop') {
        var uvm = uvFromClient(e.clientX, e.clientY);
        if (uvm) { S.drag = { mode: 'meter', ox: uvm.u * FW - S.glu.meter[0], oy: uvm.v * FH - S.glu.meter[1] }; try { e.preventDefault(); } catch (erM) {} }
      }
      return;
    }
    /* 4/11 바이알 고무마개로 주사기 끌어 꽂기 */
    if (id === 'insulin' && S.ins.sub === 'insert' && t.closest && t.closest('.sc-insguide')) {
      S.drag = { mode: 'ins', x0: e.clientX, y0: e.clientY, tx0: S.ins.tipX, ty0: S.ins.tipY };
      try { e.preventDefault(); } catch (erIns) {}
      return;
    }
    /* 주사기 피스톤 손잡이 · 란셋 손잡이 직접 드래그/꾹 누르기 */
    if (t.closest && t.closest('.sc-knob')) {
      if (t.closest('.sc-lancetknob')) {
        if (id === 'glucose' && S.glu.sub === 'lancet') { S.glu.hold = 0; S.drag = { mode: 'lancet' }; try { e.preventDefault(); } catch (erL) {} }
        return;
      }
      if (id === 'insulin' && S.ins.sub === 'draw' && S.ins.inserted && S.ins.lockT <= 0) S.drag = { mode: 'draw', x0: e.clientX, y0: e.clientY, u0: S.ins.units };
      else if (id === 'inject' && S.inj && !S.inj.done && S.inj.phase === 'inject') { S.inj.fastAt = 0; S.drag = { mode: 'inj', x0: e.clientX, y0: e.clientY, u0: S.inj.left, samT: performance.now(), samU: S.inj.left }; }
      try { e.preventDefault(); } catch (er2) {}
      return;
    }
    /* 10/11 주사기 발침 가이드: armed 전에는 차단 */
    if (id === 'withdraw' && !S.wd.out && t.closest && t.closest('.sc-hubguide')) {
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
    var trIt = t.closest && t.closest('.sc-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key = trIt.getAttribute('data-tool');
      if (key === 'item' || !key) return;
      if (toolDone(key)) return;
      S.drag = { mode: 'tray', key: key, x0: e.clientX, y0: e.clientY, moved: false, kind: toolKind(key) };
      return;
    }
    if (!t.closest || !t.closest('#sc-frame')) return;
    var uv = uvFromClient(e.clientX, e.clientY); if (!uv) return;
    if (id === 'prep' || id === 'glucose' || id === 'insulin') return;
    if (id === 'site') return;
    if (id === 'verify') {
      if (S.verify.sub !== 'fdis') return;
      if (S.fdis.phase === 'dry' || S.fdis.phase === 'done') { if (!S._once['fdis-wipe']) { S._once['fdis-wipe'] = true; addErr('skill', '건조 중에는 문지르거나 불지 마세요'); } return; }
      if (S.fdis.phase !== 'scrub') return;
      if (S.armed !== 'swab') { toast('먼저 오른쪽에서 소독솜을 선택하세요', 'info'); nudgeTray('swab'); return; }
      S.drag = { mode: 'fdis' }; scrubAtFdis(uv); return;
    }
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
      if (t.closest && t.closest('.sc-card')) return;
      S.drag = { mode: 'pad', x0: e.clientX, y0: e.clientY, a0: S.punc.angle, d0: S.punc.depth, told: false, told2: false };
      return;
    }
    if (id === 'withdraw') {
      var wd = S.wd;
      if (!wd.out) {
        if (S.armed !== 'gauze' && S.armed !== 'swab') { toast('먼저 오른쪽에서 거즈(또는 소독솜)를 선택하세요', 'info'); nudgeTray('gauze'); return; }
        var hubStg = SITE.y + PUNC.s * (233 - 300);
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
    if (d.mode === 'meter') {
      if (!uv) return;
      S.glu.meter = [clamp(uv.u * FW - d.ox, 30, 960), clamp(uv.v * FH - d.oy, 30, 578)];
      updateLive();
      return;
    }
    if (d.mode === 'ins') {
      var fI = frameBox(); if (!fI) return;
      var ksI = FH / fI.h;
      var nx = clamp(d.tx0 + (e.clientX - d.x0) * ksI, 40, 940);
      var ny = clamp(d.ty0 + (e.clientY - d.y0) * ksI, 60, 560);
      if (Math.abs(nx - S.ins.tipX) > 0.2 || Math.abs(ny - S.ins.tipY) > 0.2) { S.ins.tipX = nx; S.ins.tipY = ny; updateLive(); }
      return;
    }
    if (d.mode === 'draw' || d.mode === 'inj') {
      var f0 = frameBox(); if (!f0) return;
      var ksc = FH / f0.h;
      var dy = e.clientY - d.y0;
      if (d.mode === 'draw') {
        /* 뒤집힌 주사기(바늘 위) — 피스톤을 아래로 당기면 흡입 */
        var dv = dy * ksc;
        var uN = clamp(d.u0 + dv / DRAW_UNIT_PX, 0, SYR.maxUnits);
        if (Math.abs(uN - S.ins.units) > 0.0005) { S.ins.units = Math.round(uN * 100) / 100; updateLive(); if (performance.now() - (S.ins._fxT || 0) > 260) { S.ins._fxT = performance.now(); fx('syringe_pull'); } }
        return;
      }
      if (d.mode === 'inj') {
        /* v2.9.0 — 천자 각도(θ)로 회전한 주사기 축 방향 내적(dot product): 45°·65°·90° 어느 각도든 축을 따라 밀면 전진 */
        var angP = (S.punc && S.punc.angle != null) ? S.punc.angle : 90;
        var rotP = (90 - angP) * Math.PI / 180;
        var axP = -Math.sin(rotP), ayP = Math.cos(rotP);   /* 플런저 → 바늘 끝(주입) 방향 */
        var along = ((e.clientX - d.x0) * axP + (e.clientY - d.y0) * ayP) * ksc;
        var leftN = clamp(d.u0 - along / (INJ_SPAN / INS_UNITS), 0, INS_UNITS);
        var nowT = performance.now();
        if (nowT - d.samT >= 120) {
          var dtS = (nowT - d.samT) / 1000;
          var rate = (d.samU - leftN) / dtS;
          d.samT = nowT; d.samU = leftN;
          S.inj.rate = Math.round(rate * 100) / 100; S.inj.dtS = Math.round(dtS * 1000) / 1000;
          if (dtS > 0.9) rate = 0;
          if (rate > INJ_MAX_RATE && d.u0 - leftN > 0.04) {
            S.inj.fastAt = nowT;
            if (!S._once['inj-fast']) addErr('skill', '너무 빨리 밀면 통증과 조직 손상이 생겨요 — 천천히 주입하세요', 'inj-fast', 2);
            else if (nowT - (S._injToastAt || 0) > 1600) { S._injToastAt = nowT; toast('천천히! 너무 빨리 밀면 통증이 심해요', 'warn'); }
            updateLive();
          }
        }
        if (Math.abs(leftN - S.inj.left) > 0.0005) {
          if (performance.now() - (S.inj._fxT || 0) > 240) { S.inj._fxT = performance.now(); fx('syringe_push'); }
          S.inj.left = Math.round(leftN * 1000) / 1000;
          S.inj.injected = Math.round((INS_UNITS - S.inj.left) / INS_UNITS * 100);
          updateLive();
        }
        if (S.inj.left <= 0.05 && !S.inj.done) {
          S.inj.left = 0; S.inj.injected = 100; S.inj.done = true; S.inj.phase = 'wait'; S.inj.waitT = INJ_WAIT; S.drag = null; fx('syringe_push');
          toast(INS_UNITS + ' U 전량 주입 완료 ✓ — 약물 흡수를 잠시 기다리세요', 'ok');
          paintOverlay(); paintInst(); updateLive();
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
        if (!S.wd.rubWarned) { S.wd.rubWarned = true; addErr('skill', '주사 후에는 문지르지 말고 가볍게 압박만 하세요 — 마사지하면 인슐린 흡수가 변해요', 'wd-rub', 2); }
        S.wd.press = 0;
      }
      return;
    }
    if (d.mode === 'pad') {
      var f = frameBox(); if (!f) return;
      var dyp = d.y0 - e.clientY, dxp = e.clientX - d.x0;
      var a = clamp(d.a0 + dyp * 70 / (0.55 * f.h), 20, 90);
      var dd = d.d0 + dxp / (0.32 * f.w);
      puncSet(a, dd, d);
      return;
    }
    if (d.mode === 'finger') { if (uv) { d.cur = [uv.u * FW, uv.v * FH - 24]; } return; }
    if (d.mode === 'scrub') { if (uv) scrubAt(uv); return; }
    if (d.mode === 'fdis') { if (uv) scrubAtFdis(uv); return; }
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
    if (d.mode === 'lancet') {
      if (S.glu && S.glu.sub === 'lancet') {
        if ((S.glu.hold || 0) > 0.04) toast('란셋을 꾹 눌러 천자하세요 (0.3초 유지)', 'info');
        S.glu.hold = 0;
      }
      return;
    }
    if (d.mode === 'pad') {
      if (S.punc && S.punc.sub === 'insert') {
        if (puncValid()) {
          S.punc.sub = 'done'; S.punc.done = true; fx('drop');
          completeStep('피하조직 천자 완료 — ' + Math.round(S.punc.angle) + '°');
        } else if (S.punc.depth > 0.02) {
          toast('아직 피하지방층이 아니에요 — 각도 45~90°로 노란 지방층에 바늘 끝을 맞추세요', 'info');
        }
      }
      updateLive();
      return;
    }
    if (d.mode === 'meter') {
      var g = S.glu;
      if (g && g.sub === 'drop') {
        var dist = Math.hypot(g.meter[0] - FINGER.x, (g.meter[1] - MET_TIP) - FINGER.y);
        if (dist < 62) {
          g.sub = 'measuring'; g.measT = GLU_MEAS; fx('tap');
          toast('검사지에 혈액을 묻혔어요 — 측정 중…', 'info');
          paintOverlay(); paintInst(); updateLive();
        } else {
          toast('검사지 끝(맨 위)을 혈액 방울에 가깝게 묻히세요', 'info');
        }
      }
      return;
    }
    if (d.mode === 'tray') {
      ghostHide();
      if (d.moved) {
        M._supUntil = performance.now() + 240;
        if (uv && inFrame(uv, 0.03)) dropAt(uv, d.key);
      }
      return;
    }
    if (d.mode === 'ins') {
      if (Math.hypot(S.ins.tipX - VIAL_WORK.tipX, S.ins.tipY - VIAL_WORK.tipY) < 46) doVialInsert();
      else {
        S.ins.tipX = VIAL_REST.x; S.ins.tipY = VIAL_REST.y; updateLive();
        toast('바이알 고무마개(점선 원)까지 주사기를 끌어 꽂으세요', 'info');
      }
      return;
    }
    if (d.mode === 'draw') {
      var p = S.ins;
      if (p.sub === 'draw' && p.units >= DRAW_LO && p.units <= DRAW_HI) { finishDraw(); }
      else if (p.sub === 'draw' && p.units > 0) toast('처방 용량은 8 U예요 — 피스톤을 다시 조절하세요', 'info');
      return;
    }
    if (d.mode === 'inj') {
      if (S.inj && !S.inj.done && S.inj.phase === 'inject' && S.inj.left > 0.05) toast('피스톤을 아래로 끝까지 천천히 밀어 8 U를 주입하세요', 'info');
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
      var nearF = Math.hypot(cur[0] - PINCH_TARGET[0], cur[1] - PINCH_TARGET[1]) < 46;
      if (nearF && (S.skf.hold || 0) >= PINCH_HOLD - 0.03) {
        S.punc.fixed = true; updateLive(); completeStep('피부 집어 올리기 완료');
      } else if (nearF) { S.skf.hold = 0; toast('피부를 집어 올린 채 ' + PINCH_HOLD + '초 유지해 주세요', 'info'); updateLive(); }
      else { S.skf.hold = 0; toast('주사 부위 위 피부 지점으로 더 가까이 끌어 주세요', 'info'); updateLive(); }
      return;
    }
  }
  function onInputRoot(e) {
    if (e.target && e.target.id === 'sc-rec-note') S.record.note = e.target.value;
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'sc-exitcover' || (tgtC.classList && tgtC.classList.contains('sc-cover')))) return;
    }
    if (e.target && e.target.id === 'sc-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#sc-emr') && !e.target.closest("[data-act='sc-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#sc-emr') && !e.target.closest("[data-act='sc-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var trIt = e.target.closest && e.target.closest('.sc-tray-item');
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
  function vialSwabDone() {
    var p = S.ins; if (p.sub !== 'swab' || p.lockT > 0 || p.swabbed) return;
    p.swabbed = true; p.sub = 'insert'; p.lockT = 0; p.inserted = false; p.tipX = VIAL_REST.x; p.tipY = VIAL_REST.y; p.units = 0; p.holdT = 0; S.armed = null; fx('swab');
    toast('고무마개 소독 완료 ✓ — 주사기를 끌어 바이알 고무마개에 꽂으세요', 'ok');
    paintScene(); paintOverlay(); paintTray(); paintInst(); updateLive();
  }
  function doVialInsert() {
    var p = S && S.ins; if (!p || p.sub !== 'insert') return;
    p.tipX = VIAL_WORK.tipX; p.tipY = VIAL_WORK.tipY; p.inserted = true; p.sub = 'draw'; p.units = 0; p.holdT = 0; S.drag = null; S.armed = null; fx('drop');
    toast('주사기 바늘이 바이알 고무마개에 꽂힘 ✓ — 피스톤을 아래로 당겨 8 U를 흡입하세요', 'ok');
    paintScene(); paintOverlay(); paintTray(); paintInst(); updateLive();
  }
  function handleAct(act, el) {
    var i = curStepIdx(), id = STEPS[i].id;
    if (act === 'sc-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'sc-exit-stay') { stayInSim(); return; }
    if (act === 'sc-exit-leave') { exitToHome(); return; }
    if (act === 'sc-count-skip') { skipCountdown(); return; }
    if (S.complete) return;
    if (act === 'sc-rg-confirm') {
      if (id !== 'insulin' || S.ins.sub !== 'rg') return;
      S.ins.confirmed = true; S.ins.sub = 'swab'; S.ins.lockT = 0.6; fx('tap');
      toast('R-I Scale 확정 ✓ — 248 mg/dL → 8 U · 5 Rights 확인', 'ok');
      paintScene(); paintOverlay(); paintTray(); paintInst();
      return;
    }
    if (act === 'sc-vial-swab') {
      if (id !== 'insulin' || S.ins.sub !== 'swab' || S.ins.lockT > 0) return;
      if (S.armed !== 'swab') { toast('먼저 오른쪽에서 알코올 솜을 선택하세요', 'info'); nudgeTray('swab'); return; }
      vialSwabDone();
      return;
    }
    if (act === 'sc-ins-tap') {
      if (id !== 'insulin' || S.ins.sub !== 'insert') return;
      doVialInsert(); return;
    }
    if (act === 'sc-bubble-tap') {
      if (id !== 'insulin' || S.ins.sub !== 'bubble' || S.ins.lockT > 0) return;
      S.ins.bubbles = Math.max(0, S.ins.bubbles - 1); fx('tap');
      updateLive();
      if (S.ins.bubbles > 0) toast('톡! 기포 ' + S.ins.bubbles + '개 남음', 'info');
      if (S.ins.bubbles === 0) { completeStep('약물 흡입·기포 제거 완료'); paintOverlay(); }
      else paintOverlay();
      return;
    }
    if (act === 'sc-glu-nail') {
      if (id !== 'glucose' || S.glu.sub !== 'lancet') return;
      addErr('skill', '손톱·손가락 끝 중앙은 신경 말단이 많고 감염 위험이 있어요 — 손가락 끝 측면 살에서 채혈하세요', 'glu-nail', 2);
      return;
    }
    if (act === 'sc-hyg') { openHyg(i === 10 ? 'final' : 'main', el.getAttribute('data-m')); return; }
    if (act === 'sc-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'sc-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'sc-hyg-close') { closeHyg(); return; }
    if (act === 'sc-hyg-start') { hygStart(); return; }
    if (act === 'sc-match') {
      if (id !== 'verify' || S.verify.sub !== 'verify') return;
      var k = el.getAttribute('data-k'); S.verify.matched[k] = !S.verify.matched[k]; fx('tap');
      if (S.verify.matched[k]) toast('입원팔찌 ↔ EMR 대조 일치 ✓', 'ok');
      paintOverlay(); paintCta(); return;
    }
    if (act === 'sc-explain') { if (id !== 'verify' || S.verify.sub !== 'verify') return; S.verify.explained = !S.verify.explained; fx('tap'); paintOverlay(); paintCta(); return; }
    if (act === 'sc-prep-done') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      if (S.prep.sel.length < okN) return;
      completeStep('물품 준비 완료'); return;
    }
    if (act === 'sc-verify-done') {
      if (id !== 'verify' || S.verify.sub !== 'verify') return;
      var v = S.verify;
      if (!(v.matched.name && v.matched.reg && v.matched.birth && v.explained)) return;
      if (S.hyg.count < 1) { addErr('hygiene', '환자 접촉 전 손위생을 먼저 수행하세요', 'verify-hyg'); return; }
      S.verify.sub = 'fdis'; S.fdis = { phase: 'scrub', cells: {}, cellT: {}, cov: 0, dryT: 0, cur: null };
      toast('이제 손가락 끝 측면 소독 — 오른쪽에서 소독솜을 고르세요', 'info');
      paintScene(); paintOverlay(); paintInst(); paintTray(); paintCta(); paintHud();
      return;
    }
    if (act === 'sc-site-umb') {
      if (id !== 'site') return;
      addErr('site', '배꼽 반경 5 cm 이내는 피부가 얇고 흡수가 불규칙해 피해야 해요 — 바깥쪽 복부를 고르세요', 'site-umb', 4);
      return;
    }
    if (act === 'sc-site-prev') {
      if (id !== 'site') return;
      addErr('site', '지난번 주사한 부위예요 — 같은 부위 반복 주사는 지방비대·경결을 일으켜요. 반대쪽으로 윤번하세요', 'site-prev', 2);
      return;
    }
    if (act === 'sc-site-safe') {
      if (id !== 'site') return;
      S.site.pick = 'safe'; toast('우하복부(배꼽 5cm 외) 윤번 선정 ✓ — 지난번 주사 부위를 피했어요', 'ok');
      completeStep('주사 부위 선정 완료 — 우하복부 윤번'); return;
    }
    if (act === 'sc-pull-tap') {
      if (id !== 'withdraw' || S.wd.out) return;
      if (S.armed !== 'gauze' && S.armed !== 'swab') { toast('먼저 오른쪽에서 거즈(또는 소독솜)를 선택하세요', 'info'); nudgeTray('gauze'); return; }
      finishPull(); return;
    }
    if (act === 'sc-final-hyg') { openHyg('final', 'gel'); return; }
    if (act === 'sc-open-record') { fx('tap'); openRecord(); return; }
    if (act === 'sc-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'sc-rec-check') {
      var ci = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.sc-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci] = !S.record.checks[ci]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.sc-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'sc-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.sc-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.sc-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'sc-rec-submit') {
      var doneN = S.record.checks.filter(Boolean).length;
      if (doneN < RECORD_CHECKS.length || !S.record.resp) return;
      finish(); return;
    }
    if (act === 'sc-retry') { retry(); return; }
    if (act === 'sc-exit') { exitToHome(); return; }
  }

  /* ── 단계별 핵심 상호작용 ── */
  function scrubCore(dis, cx, cy, ring1, ring2, hitR, uv, doneCb) {
    if (!dis || dis.phase !== 'scrub') return;
    if (S.armed !== 'swab') return;
    dis.cur = uv;
    var px = uv.u * FW, py = uv.v * FH, nowT = performance.now();
    for (var k = 0; k < 32; k++) {
      if ((dis.cells[k] || 0) >= 2) continue;
      var ang = (k % 16) / 16 * Math.PI * 2, ring = k < 16 ? ring1 : ring2;
      var x = cx + Math.cos(ang) * ring, y = cy + Math.sin(ang) * ring;
      if (Math.hypot(px - x, py - y) < hitR) {
        if (nowT - (dis.cellT[k] || 0) > 300) { dis.cells[k] = Math.min(2, (dis.cells[k] || 0) + 1); dis.cellT[k] = nowT; }
      }
    }
    var n = 0; for (var k2 = 0; k2 < 32; k2++) if ((dis.cells[k2] || 0) >= 2) n++;
    dis.cov = n / 32;
    if (dis.cov >= 0.88) { dis.phase = 'dry'; dis.dryT = COUNTDOWN_DUR; dis.cur = null; doneCb(); }
  }
  function scrubAt(uv) {
    scrubCore(S.dis, SITE.x, SITE.y, 27, 55, 13, uv, function () {
      completeStep('피부 소독 완료 — 자연 건조'); paintInst();
    });
  }
  function scrubAtFdis(uv) {
    scrubCore(S.fdis, FINGER.x, FINGER.y, 18, 34, 12, uv, function () {
      completeStep('손가락 측면 소독 완료 — 자연 건조'); paintInst();
    });
  }
  function puncTipY(a, dd) { return 4 + Math.sin(clamp(a, 20, 90) * Math.PI / 180) * clamp(dd, 0, 1) * INSET_Y; }
  function puncValid() {
    if (!S || !S.punc) return false;
    var p = S.punc; var ty = puncTipY(p.angle, p.depth);
    return p.angle >= 45 && ty >= LAY.goodMin && ty <= LAY.goodMax;
  }
  function puncSet(a, dd, d) {
    var p = S.punc; if (p.sub !== 'insert') return;
    a = clamp(a, 20, 90);
    dd = clamp(dd, 0, 1);
    var rad = a * Math.PI / 180, sn = Math.sin(rad);
    var tipy = 4 + sn * dd * INSET_Y;
    if (a < 45) {
      /* 너무 얕은 각도 → 진피 밖으로 못 들어감 */
      var ddMax = Math.max(0, (LAY.derm - 6 - 4) / (sn * INSET_Y));
      if (dd > ddMax) {
        dd = ddMax;
        if (d && !d.told) { d.told = true; toast('각도가 얕아요 — 45~90°로 맞춰야 피하조직까지 들어가요', 'warn'); }
        addErr('skill', '피하주사 각도(45~90°)보다 얕아 바늘이 진피에 머물렀어요', 'p-shallow', 3);
        tipy = 4 + sn * dd * INSET_Y;
      }
    } else {
      if (tipy > LAY.fat) {
        var ddMax2 = Math.max(0, (LAY.fat - 4 - 4) / (sn * INSET_Y));
        dd = Math.min(dd, ddMax2);
        if (d && !d.told2) { d.told2 = true; toast('너무 깊어요 — 피하조직까지만 넣으세요 (근육층 위험)', 'warn'); }
        addErr('skill', '피하조직을 지나 근육층까지 찔렀어요 — 인슐린 흡수가 빨라져 저혈당 위험이 있어요', 'p-deep', 3);
        tipy = 4 + sn * dd * INSET_Y;
      }
    }
    p.angle = Math.round(a * 10) / 10; p.depth = Math.round(dd * 1000) / 1000;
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
    if (id === 'insulin') {
      if (key === 'swab') {
        if (S.ins.sub === 'swab' && S.ins.lockT <= 0 && Math.hypot(uv.u * FW - VIAL_CAP.x, uv.v * FH - VIAL_CAP.y) < 75) vialSwabDone();
        else if (S.ins.sub === 'swab') toast('바이알 고무마개(점선 원) 위로 알코올 솜을 가져다 놓으세요', 'info');
      }
      return;
    }
    if (id === 'verify') {
      if (key === 'swab' && S.verify.sub === 'fdis') {
        if (S.fdis.phase === 'dry') { toast('자연 건조 중… 문지르지 마세요', 'info'); return; }
        S.armed = 'swab'; fx('swab');
        toast('소독솜을 잡았어요 — 손가락 끝 측면 살을 눌러 원형으로 소독하세요', 'info');
        paintTray(); paintInst();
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
        toast((key === 'gauze' ? '거즈' : '소독솜') + '을 잡았어요 — 주사기 허브를 잡고 위로(↑) 빼세요', 'info');
        paintTray(); paintInst(); paintOverlay();
      }
      return;
    }
    if (id === 'record') {
      var w = S.waste; if (w.sorted[key]) return;
      var inSharps = uv.u < 0.37 && uv.v > 0.17;
      var inMedical = uv.u > 0.62 && uv.u < 0.97 && uv.v > 0.17;
      if (!inSharps && !inMedical) { toast('폐기물함 위로 끌어다 놓으세요', 'info'); return; }
      var expectSharps = (key === 'lancet' || key === 'needle');
      if ((expectSharps && inSharps) || (!expectSharps && inMedical)) {
        w.sorted[key] = true; S.armed = null; fx('waste');
        toast(toolName(key) + ' → ' + (inSharps ? '손상성 폐기물함' : '의료폐기물함') + ' ✓', 'ok');
        var all = w.sorted.lancet && w.sorted.needle && w.sorted.strip && w.sorted.swab;
        if (all) { w.done = true; toast('분리배출 완료 — 마무리 손위생을 수행하세요', 'ok'); }
        paintScene(); paintOverlay(); paintTray(); paintCta(); paintInst();
      } else {
        addErr('waste', expectSharps ? '채혈침·주사기·바늘은 손상성 폐기물함에(뚜껑 X) 버리세요' : '검사지·소독솜·거즈는 의료폐기물함에 버리세요', 'waste-' + key, 2);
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
      engine: 'scsim2', version: VERSION, id: 4, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: STEPS[i].tag,
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hyg.count > 0, count: S.hyg.count, open: hyAct.open, phase: hyAct.phase, step: hyAct.step, prog: hyAct.prog, moved: hyAct.moved || 0, need: hyAct.need || 0, method: hyAct.method || S.hyg.method || null, mode: S._hygMode || null },
      hyg2: { done: S.hyg2.done },
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      verify: { matched: Object.assign({}, S.verify.matched), explained: S.verify.explained, sub: S.verify.sub },
      fdis: { phase: S.fdis.phase, cov: S.fdis.cov, dryT: S.fdis.dryT },
      glu: { sub: S.glu.sub, drop: !!S.glu.drop, meter: S.glu.meter.slice(), measT: S.glu.measT, reading: S.glu.reading, hold: S.glu.hold || 0 },
      ins: { sub: S.ins.sub, confirmed: !!S.ins.confirmed, swabbed: !!S.ins.swabbed, inserted: !!S.ins.inserted, tipX: Math.round(S.ins.tipX * 10) / 10, tipY: Math.round(S.ins.tipY * 10) / 10, units: S.ins.units, bubbles: S.ins.bubbles, lockT: S.ins.lockT || 0, holdT: S.ins.holdT || 0 },
      site: { pick: S.site.pick },
      dis: { cov: S.dis.cov, phase: S.dis.phase, done: S.dis.done, dryT: S.dis.dryT },
      punc: { angle: S.punc.angle, depth: S.punc.depth, sub: S.punc.sub, fixed: S.punc.fixed, done: S.punc.done },
      inj: { units: S.inj.units, left: S.inj.left, injected: S.inj.injected, done: !!S.inj.done, phase: S.inj.phase, waitT: S.inj.waitT || 0, rate: S.inj.rate || 0, dtS: S.inj.dtS || 0 },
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
    S.hyg = newHyg(); S.hyg2 = newHyg();
    S.verify = { matched: { name: false, reg: false, birth: false }, explained: false, sub: 'verify' };
    S.fdis = { phase: 'idle', cells: {}, cellT: {}, cov: 0, dryT: 0, cur: null };
    S.glu = newGlu(); S.ins = newIns(); S.site = { pick: null };
    S.dis = newDis(); S.skf = { hold: 0 };
    S.punc = { angle: 90, depth: 0, sub: 'insert', fixed: false, done: false };
    S.inj = newInj(); S.wd = newWd(); S.waste = newWaste(); S.record = newRecord();
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.phase = 'prep'; S.stepIdx = 0; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < 10) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    S.phase = 'run';
    if (i >= 2) {
      S.hyg.count = 1; S.verify.matched = { name: true, reg: true, birth: true }; S.verify.explained = true; S.verify.sub = 'fdis';
      S.fdis = { phase: 'done', cells: {}, cellT: {}, cov: 1, dryT: 0, cur: null };
      for (var k = 0; k < 32; k++) S.fdis.cells[k] = 2;
    }
    if (i >= 3) { S.glu = { sub: 'done', drop: true, meter: [FINGER.x, FINGER.y + MET_TIP], measT: 0, reading: GLU_READ, hold: 0, wrongNail: 0 }; }
    if (i >= 4) { S.ins = { sub: 'done', confirmed: true, swabbed: true, inserted: true, tipX: VIAL_WORK.tipX, tipY: VIAL_WORK.tipY, units: INS_UNITS, bubbles: 0, lockT: 0, holdT: 0 }; }
    if (i >= 5) {
      S.site.pick = 'safe';
      S.dis = { cov: 1, phase: 'done', cells: {}, cellT: {}, dryT: 0, done: true, cur: null };
      for (var k2 = 0; k2 < 32; k2++) S.dis.cells[k2] = 2;
    }
    if (i >= 6) S.skf.hold = PINCH_HOLD;
    if (i >= 7) { S.punc = { angle: 90, depth: 0.55, sub: 'done', fixed: true, done: true }; }
    if (i >= 8) { S.inj = { units: INS_UNITS, left: 0, injected: 100, done: true, phase: 'done', waitT: 0, fastAt: 0, rate: 0, dtS: 0 }; }
    if (i >= 9) { S.wd = { out: true, sub: 'done', pull: 1, press: PRESS_HOLD, down: false, rubWarned: false }; }
    enterStep(i);
    paintAll();
  }

  window.NS_SCSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 4; } catch (e) { return true; }
    },
    active: function () { return !!M && !M.dead; },
    mount: mount, unmount: unmount,
    debugInfo: debugInfo, jump: jump,
    api: { state: function () { return S; }, open: function (mode) { openHyg(mode || 'main', 'gel'); }, finishToRecord: function () { if (!S || S.done) return; S.waste.sorted = { lancet: true, needle: true, strip: true, swab: true }; S.waste.done = true; S.hyg2.done = true; paintAll(); openRecord(); } }
  };
})();
