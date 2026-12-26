/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.9.0 — 05번 피내주사(AST 피부반응검사) 「2D 벡터 황금 엔진」(NS_IDSIM)
   ─ 06번 정맥 수액(v2.6.5)·03번 근육주사(v2.7.0)·04번 피하주사(v2.8.0)와 동일한 화풍·HUD·11단계 흐름·페이싱.
   ─ 상단 1줄 HUD · 11단계 진행 바 · 1줄 안내 바(우측 인라인 CTA)
   ─ 1) 물품 준비 → 2) 손위생·입원팔찌↔EMR 대조·목적/절차 설명 → 3) AST 약물 준비(5 Rights·시약/생리식염수 육안 점검·피스톤으로 0.1 mL 흡입·기포 제거)
      → 4) 전완 내측 주사 부위 선정(흉터·혈관·털·정맥류 회피) → 5) 피부 소독·3초 자연 건조
      → 6) 왼손으로 피부 팽팽히 당겨 고정 → 7) 5~15° 피내 천자(좌상단 실시간 단면 인셋 · 사면 위)
      → 8) 0.1 mL 천천히 주입 → 3~6 mm 창백한 수포(bleb/wheal) 실시간 생성(흡인 생략)
      → 9) 발침(문지르기·압박 금지) · 볼펜 원 마킹 · 시각·약물명 기재 → 10) 15분 후 판독용 자로 팽진/발적 측정·양성 판독(의사 보고·투약 보류)
      → 11) 폐기물 분리·마무리 손위생·간호기록지·성적표
   ─ 모든 선택자 .id-root 하위 스코프 격리 · html[data-idsim]은 마운트 중에만 존재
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
  var PINCH_HOLD = 0.8;            /* 피부 팽팽히 당겨 고정 유지 시간 */
  var DOSE_ML = 0.1;               /* 처방 AST 시약 0.1 mL */
  var DRAW_LO = 0.093, DRAW_HI = 0.107;   /* 0.1 mL 허용 범위(안에 들면 0.35초 유지 시 0.100으로 스냅) */
  var DRAW_ML_PX = 480;            /* 뽑기 드래그: 1 mL 당 480 stage px (0.1 mL = 48 px) — 플런저 T자 손잡이 이동(≈36 px)과 근접 */
  var INJ_SPAN = 160;              /* 주입 드래그: 0.1 mL 전체 = 160 stage px */
  var INJ_MAX_RATE = 0.06;         /* mL/s — 이보다 빠르면(0.1mL를 2초 미만) 통증·수포 손상 경고 */
  var MM_PX = 8.0;                 /* 무대 1 mm = 8 stage px (수포·판독용 자) */
  var BLEB_MM = 5.6;               /* 0.1 mL 주입 시 완성되는 수포 직경(5~6 mm) */
  var WHEAL_MM = 9.9;              /* 15분 후 팽진 직경(음성 기준 미만) */
  var FLARE_MM = 26.0;             /* 15분 후 발적 직경(≥15 mm → 양성) */
  var REACT_PX = 210;              /* reaction.webp 무대 표시 지름(발적 ≈ 208 px = 26 mm) */
  var READ_TOL = 1.8;              /* 판독용 자 측정 허용 오차(mm) */
  var RULER_W = 240;               /* 판독용 자 30 mm 구간 = 240 stage px */
  var RULER_H = Math.round(RULER_W * 150 / 1137 * 10) / 10;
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
    { id: 'verify', tag: '손위생·대상자 확인·설명' },
    { id: 'med', tag: 'AST 시약·0.1 mL 준비' },
    { id: 'site', tag: '전완 내측 주사 부위 선정' },
    { id: 'dis', tag: '피부 소독·자연 건조' },
    { id: 'skinfix', tag: '피부 팽팽히 당겨 고정' },
    { id: 'puncture', tag: '5~15° 피내 천자' },
    { id: 'inject', tag: '0.1 mL 천천히 주입' },
    { id: 'withdraw', tag: '발침·수포 마킹·기재' },
    { id: 'read', tag: '15분 후 판독' },
    { id: 'record', tag: '폐기물 정리·손위생·기록' }
  ];
  var RIGHT_KEYS = ['pt', 'drug', 'dose', 'route', 'time'];
  var RIGHT_LABELS = { pt: '대상자', drug: '약물', dose: '용량', route: '경로', time: '시간' };
  var RECORD_CHECKS = [
    '대상자에게 피내주사(AST 피부반응검사)의 목적과 절차를 설명하고 손위생을 수행했다',
    '투약카드·입원팔찌·EMR로 대상자(성명·등록번호·생년월일)를 대조하고 5 Rights를 확인했다',
    'AST 시약·생리식염수의 유효기간과 상태를 육안 점검하고 1mL 주사기로 0.1 mL를 정확히 흡입해 기포를 제거했다',
    '전완 내측 중앙부를 선택해 소독솜으로 중심→바깥 원형 소독한 뒤 자연 건조했다',
    '왼손으로 피부를 팽팽히 당겨 고정하고 사면을 위로 하여 5~15°로 진피층에 천자했다',
    '0.1 mL를 천천히 주입해 5~6 mm 창백한 수포(팽진)가 형성됨을 확인했다(흡인 생략)',
    '발침 후 문지르거나 압박하지 않고 볼펜으로 수포 둘레를 표시하고 시각·약물명을 기재했다',
    '15분 후 판독용 자로 팽진·발적을 측정해 양성(팽진 ≥ 10 mm 또는 발적 ≥ 15 mm)을 판독하고 의사에게 보고·투약 보류했다',
    '주사기·바늘은 손상성 폐기물함에, 소독솜은 의료폐기물함에 분리배출하고 마무리 손위생 후 간호기록지에 기록했다'
  ];
  var RECORD_RESPS = ['이상 반응 없음', '주사 부위 경미한 통증을 호소함', '주사 부위 가려움을 호소함', '전신 두드러기와 호흡곤란을 호소함 (즉시 보고)'];
  var HYG_STEPS = [
    { n: '손바닥', d: '손바닥과 손바닥을 마주 대고 문지릅니다', s: '손바닥 → 손바닥', cx: 0.40, cy: 0.54 },
    { n: '손등', d: '손바닥으로 반대편 손등을 감싸 문지릅니다', s: '손등 → 손바닥', cx: 0.56, cy: 0.50 },
    { n: '손가락 사이', d: '손가락을 깍지 끼어 손가락 사이를 문지릅니다', s: '손가락 사이', cx: 0.44, cy: 0.42 },
    { n: '손가락 관절', d: '손가락 관절을 반대편 손바닥에 대고 문지릅니다', s: '손가락 관절', cx: 0.50, cy: 0.62 },
    { n: '엄지손가락', d: '엄지손가락을 감싸 쥐고 회전하며 문지릅니다', s: '엄지손가락', cx: 0.30, cy: 0.48 },
    { n: '손끝·손목', d: '반대편 손바닥에 손끝을 대고 회전한 뒤 손목까지 문지릅니다', s: '손끝 → 손목', cx: 0.55, cy: 0.72 }
  ];

  /* ── 무대 좌표 상수 (990×605) ── */
  var SITE = { x: 490, y: 300 };                     /* forearm_field.webp 주사 부위(전완 내측 중앙) */
  var PUNC = { tipX: SITE.x, tipY: SITE.y, s: 0.78 }; /* 천자·주입·발침 주사기 배율 */
  var DRAW = { tipX: 700, tipY: 525, s: 0.75 };       /* 3/11 약물 흡입 주사기 배율(레거시) */
  var AMP_PREP = { cx: 300, cy: 320, len: 260 };     /* 3/11 앰플 원형(세로, 목 위) */
  var AMP_WORK = { cx: 620, cy: 205, len: 200, tipX: 620, tipY: 237, s: 0.70 };   /* 거꾸로 든 앰플 + 뒤집힌 주사기(바늘 위, 앰플 입구에 꽂힘) */
  var AMP_REST = { x: 390, y: 300 };                 /* 꽂기 전 주사기 대기 위치(바늘 끝) */
  var SYR = { W: 63, H: 300, liquidBottom: 200, liqTop0: 194, pxPerMl: 500, maxMl: 0.25, plugH: 200, plugW: 44.04, thumbC: 10 };  /* v2.9.0: 0.1 mL=50 px 시각 스트로크(확대 눈금) · 플런저 200 px · thumbC=T자 손잡이 중심 */
  var INSET = { W: 260, H: 150, MM_PX: 30, x0: 20, y0: 4 };   /* 인셋 안: 1 mm = 30 px */
  var LAY = { epi: 9, derm: 46, fat: 127 };          /* 인셋 표시 px 경계: 표피 0~9 · 진피 9~46 · 피하조직 46~127 · 근육층 127~149 */
  var SKIN = { x: 480, y: 328, r: 43 };              /* forearm_scene.webp 안전 주사 부위(전완 내측 중앙) */
  var DANGER = [
    { k: 'var', x: 145, y: 300, r: 58, label: '정맥류 부위 ⚠', act: 'id-site-var' },
    { k: 'hair', x: 340, y: 228, r: 44, label: '털 많은 부위 ⚠', act: 'id-site-hair' },
    { k: 'vein', x: 300, y: 325, r: 46, label: '혈관 부위 ⚠', act: 'id-site-vein' },
    { k: 'scar', x: 588, y: 318, r: 33, label: '흉터 부위 ⚠', act: 'id-site-scar' }
  ];
  var VIAL = { x: 255, y: 215 };                     /* prep_id_scene.webp AST 시약 바이알 */
  var AMP = { x: 420, y: 245 };                      /* prep_id_scene.webp 생리식염수 앰플 */
  var PINCH_TARGET = [SITE.x - 132, SITE.y + 2];     /* 피부를 팽팽히 당기는 왼손 검지 목표점 */
  var PINCH_REST = [230, 560];
  var FINGER_IMG = { w: 330, h: 270, tipX: 0.9608, tipY: 0.0297 };
  var PREP_SLOTS = [
    [0.286, 0.238], [0.393, 0.238], [0.500, 0.238], [0.607, 0.238], [0.714, 0.238],
    [0.286, 0.640], [0.393, 0.640], [0.500, 0.640], [0.607, 0.640], [0.714, 0.640]
  ];
  var MARK_R1 = 34, MARK_R2 = 46, MARK_CELL_R = 7, MARK_HIT = 15;  /* 9/11 볼펜 원 마킹 32칸 */

  /* ── SVG 아이콘 (48×48, 통일 외곽선) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'pen': return '<img src="assets/id/pen.webp" alt="" draggable="false">';
      case 'ruler': return '<img src="assets/id/ruler.webp" alt="" draggable="false">';
      case 'vial': return '<img src="assets/id/ast_vial.webp" alt="" draggable="false">';
      case 'ampoule': return '<img src="assets/id/ast_ampoule.webp" alt="" draggable="false">';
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
    var n = String(name || '');
    if (/증류수|앰플|생리식염수/.test(n)) return 'ampoule';
    if (/바이알|약병|시약/.test(n)) return 'vial';
    if (/주사기|주사바늘|바늘/.test(n)) return 'syringe';
    if (/투약카드|라벨/.test(n)) return 'card';
    if (/소독솜|알코올/.test(n)) return 'swab';
    if (/손소독제/.test(n)) return 'gelbottle';
    if (/손상성/.test(n)) return 'sharps';
    if (/의료폐기물|폐기물/.test(n)) return 'biohazard';
    if (/모형/.test(n)) return 'model';
    if (/쟁반|트레이/.test(n)) return 'tray';
    if (/기록지/.test(n)) return 'record';
    if (/장갑/.test(n)) return 'gloves';
    if (/거즈/.test(n)) return 'gauze';
    if (/볼펜|펜\b/.test(n)) return 'pen';
    if (/자\b|판독용/.test(n)) return 'ruler';
    return 'box';
  }
  function trayList(forTool) {
    if (forTool === 'needle') return 'needle';
    if (forTool === 'gloves') return 'gloves';
    if (forTool === 'swab') return 'swab';
    if (forTool === 'gauze') return 'gauze';
    if (forTool === 'pen') return 'pen';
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

  function drugOf(rxText) {
    var t = String(rxText || '');
    if (/페니실린|항생제|시험액|리도카인/.test(t)) return '페니실린 시험액(AST)';
    if (/PPD|투베르쿨린|결핵/i.test(t)) return 'PPD(투베르쿨린)';
    return 'AST 시약';
  }
  function timeOf(rxText) {
    var m = /(\d{1,2}:\d{2})/.exec(String(rxText || ''));
    return m ? m[1] : '10:00';
  }
  function defaultPatient(rxText) {
    var p = { name: '김OO', sex: '여', age: 45, regNo: '20241205', birth: '1980-03-12', room: '호흡기내과 3병동 305호', dx: '결핵 접촉자 선별검사', allergy: '없음' };
    var m = /^([가-힣]{1,3})\(([남여])\/(\d+)\)\s*([^.]*)\.?/.exec(rxText || '');
    if (m) { p.name = m[1]; p.sex = m[2]; p.age = Number(m[3]); if (m[4]) p.dx = m[4].trim(); }
    return p;
  }
  function nine(x) { return [x, x, x, x, x, x, x, x, x]; }
  function newHyg(resetDone) {
    return { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] };
  }
  function newMed() {
    return { sub: 'rights', checked: { pt: false, drug: false, dose: false, route: false, time: false }, inspected: { vial: false, amp: false },
      ampSwabbed: false, snapped: false, filter: false, needleSwapped: false, inserted: false, tipX: AMP_REST.x, tipY: AMP_REST.y,
      ml: 0, bubbles: 0, lockT: 0, holdT: 0 };
  }
  function newDis() {
    return { cov: 0, phase: 'idle', cells: {}, cellT: {}, dryT: 0, done: false, cur: null };
  }
  function newInj() {
    return { ml: DOSE_ML, left: DOSE_ML, injected: 0, done: false, phase: 'inject', fastAt: 0, rate: 0, dtS: 0 };
  }
  function newWd() {
    return { out: false, pull: 0, down: false, rubWarned: false, cells: {}, cellT: {}, cov: 0, penDone: false, time: '', drug: '', labeled: false };
  }
  function newRead() {
    return { sub: 'wheal', lx: SITE.x - 24, rx: SITE.x + 24, whealMm: null, flareMm: null, judge: null };
  }
  function newWaste() {
    return { sorted: { needle: false, swab: false }, wrong: {}, done: false };
  }
  function newRecord() {
    return { open: false, checks: nine(false), resp: '', note: '', submitted: false };
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '김OO(여/45) 결핵 접촉자 선별검사. 전완 내측면 피내주사(ID) — PPD 0.1mL.';
    var pt = defaultPatient(rxText);
    if (boot && boot.patient) {
      Object.keys(boot.patient).forEach(function (k) { if (boot.patient[k] != null && boot.patient[k] !== '') pt[k] = boot.patient[k]; });
    }
    var items = ((boot && boot.items) || []).map(function (it, i) { return { i: i, name: it.name, ok: !!it.ok, icon: kindOf(it.name) }; });
    var drug = drugOf(rxText), rxTime = timeOf(rxText);
    var st = {
      id: 5, name: '05 피내주사(AST 피부반응검사)', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 600, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }),
      tempId: 'tmp-' + Math.random().toString(36).slice(2, 8),
      patient: pt, rxText: rxText,
      vitals: (boot && boot.vitals) || { bp: '120/76', hr: '78', rr: '18', bt: '36.6', spo2: '98' },
      rx: { drug: drug, dose: '0.1 mL', route: 'ID · 전완 내측', time: rxTime },
      items: items,
      prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false,
      hyg: newHyg(), hyg2: newHyg(),
      verify: { matched: { name: false, reg: false, birth: false }, explained: false, sub: 'verify' },
      med: newMed(),
      site: { pick: null },
      dis: newDis(),
      skf: { hold: 0 },
      punc: { angle: 10, depth: 0, sub: 'insert', fixed: false, done: false },
      inj: newInj(),
      wd: newWd(),
      read: newRead(),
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
    try { var __tid = STEPS[curStepIdx()].id; if ((__tid === 'verify' || __tid === 'site') && M.refs.toasts.children.length) M.refs.toasts.innerHTML = ''; } catch (eT) {}
    var d = document.createElement('div'); d.className = 'id-toast ' + (kind || ''); d.textContent = text;
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 3) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (assets/id/*.webp + assets/iv/*.webp 재사용 + 최소 UI 오버레이)
     ═══════════════════════════════════════════════════════════════ */
  function img(href, x, y, w, h) {
    return '<image href="assets/id/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function svgDefs() {
    return '<defs>' +
      '<clipPath id="id-skinclip"><rect x="0" y="0" width="990" height="' + SITE.y + '"/></clipPath>' +
      '<clipPath id="id-barclip"><rect x="-13.8" y="30" width="27.6" height="172" rx="3"/></clipPath>' +
      '<linearGradient id="idRedG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f3b9b6"/><stop offset=".4" stop-color="#cf3d43"/><stop offset="1" stop-color="#9c252c"/></linearGradient>' +
      '</defs>';
  }
  function cartScene() {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605);
  }
  function forearmScene(focus) {
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + img('forearm_scene.webp', 0, 0, 990, 605);
    if (focus) h += '<g id="id-focusg">' + focus + '</g>';
    return h;
  }
  function forearmField(focus) {
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + img('forearm_field.webp', 0, 0, 990, 605);
    if (focus) h += '<g id="id-focusg">' + focus + '</g>';
    h += '<g id="id-fingerg"></g>';
    h += '<g clip-path="url(#id-skinclip)"><g id="id-syrg"></g></g>';
    return h;
  }
  function prepScene() {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + img('prep_id_scene.webp', 0, 0, 990, 605);
  }
  function drawScene() {
    var p = S.med;
    var h = prepScene();
    h += '<path d="M 470 285 C 540 300 580 350 640 410" fill="none" stroke="#4b93cf" stroke-width="3" stroke-dasharray="9 8" stroke-linecap="round" opacity=".6"/>';
    h += '<path d="M 640 410 l -16 -3 l 7 -12" fill="none" stroke="#4b93cf" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/>';
    h += '<g id="id-syrg" transform="translate(' + DRAW.tipX + ' ' + DRAW.tipY + ') scale(' + DRAW.s + ') translate(0 -300)">' + syringeInner(p.ml, { bubbles: p.bubbles }) + '</g>';
    return h;
  }
  /* v2.9.0 — 앰플 일러스트(가로 이미지)를 길이·각도로 배치. mode: whole | open(목 분리) | top(분리된 목) */
  function ampSVG(cx, cy, len, rot, mode) {
    var thick = len * 210 / 974;
    var cut = -len / 2 + (330 / 974) * len;
    var h = '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + rot + ')">';
    var im = '<image href="assets/id/ast_ampoule.webp" x="' + (-len / 2).toFixed(1) + '" y="' + (-thick / 2).toFixed(1) + '" width="' + len.toFixed(1) + '" height="' + thick.toFixed(1) + '"/>';
    if (mode === 'whole') { h += im; }
    else if (mode === 'open') {
      var cid = 'id-ampclip-o' + Math.round(cx);
      h += '<clipPath id="' + cid + '"><rect x="' + cut.toFixed(1) + '" y="' + (-thick).toFixed(1) + '" width="' + (len - cut + 6).toFixed(1) + '" height="' + (thick * 2).toFixed(1) + '"/></clipPath>';
      h += im.replace('/>', ' clip-path="url(#' + cid + ')"/>');
      h += '<path d="M ' + cut.toFixed(1) + ' ' + (-thick / 2 + 2).toFixed(1) + ' l 6 -4 l -5 -4 l 7 -3 l -6 -4 l 5 -4" fill="none" stroke="#5b7fa6" stroke-width="2.4" stroke-linejoin="round"/>';
    } else if (mode === 'top') {
      var cid2 = 'id-ampclip-t' + Math.round(cx);
      h += '<clipPath id="' + cid2 + '"><rect x="' + (-len / 2 - 4).toFixed(1) + '" y="' + (-thick).toFixed(1) + '" width="' + (cut + len / 2 + 8).toFixed(1) + '" height="' + (thick * 2).toFixed(1) + '"/></clipPath>';
      h += im.replace('/>', ' clip-path="url(#' + cid2 + ')"/>');
    }
    return h + '</g>';
  }
  /* 앰플 세로(목 위) 준비 씬 — 소독·꺾기(스냅) */
  function ampPrepScene() {
    var p = S.med;
    var h = prepScene();
    h += '<rect x="0" y="0" width="990" height="605" fill="#ffffff" opacity=".34"/>';
    h += ampSVG(AMP_PREP.cx, AMP_PREP.cy, AMP_PREP.len, 90, p.snapped ? 'open' : 'whole');
    h += '<text x="' + AMP_PREP.cx + '" y="' + (AMP_PREP.cy + AMP_PREP.len / 2 + 34) + '" text-anchor="middle" font-size="15" font-weight="800" fill="#1f5f9e">생리식염수 앰플 · 0.1 mL 흡입용</text>';
    if (p.snapped) {
      h += ampSVG(790, 430, 140, 64, 'top');
      h += '<text x="790" y="500" text-anchor="middle" font-size="13" font-weight="800" fill="#6b7f92">분리된 앰플 목</text>';
    }
    return h;
  }
  /* 거꾸로 든 앰플 + 뒤집힌 주사기(바늘 위) — 필터 니들 · 꽂기 · 흡입 · 바늘 교체 · 기포 제거 */
  function ampWorkScene() {
    var p = S.med;
    var h = prepScene();
    h += '<rect x="0" y="0" width="990" height="605" fill="#ffffff" opacity=".34"/>';
    h += ampSVG(AMP_WORK.cx, AMP_WORK.cy, AMP_WORK.len, -90, 'open');
    h += ampSVG(830, 120, 130, 24, 'top');
    var tx = p.inserted ? AMP_WORK.tipX : p.tipX, ty = p.inserted ? AMP_WORK.tipY : p.tipY;
    var hy = ty + AMP_WORK.s * (300 - 225);
    if (p.filter && !p.needleSwapped) {
      /* 필터 니들 디테일: 유리 미세 파편이 필터에 걸러지는 시각 표현 */
      h += '<g class="id-filtervis">' +
        '<circle cx="' + (tx - 17) + '" cy="' + (hy - 8) + '" r="4.4" fill="#9aa7b5"/><circle cx="' + (tx + 16) + '" cy="' + (hy - 2) + '" r="3.6" fill="#9aa7b5"/><circle cx="' + (tx - 7) + '" cy="' + (hy + 10) + '" r="3.2" fill="#9aa7b5"/><circle cx="' + (tx + 9) + '" cy="' + (hy + 12) + '" r="2.6" fill="#9aa7b5"/>' +
        '<path d="M ' + (tx - 30) + ' ' + (hy + 20) + ' l 60 0" stroke="#e07a2b" stroke-width="2.6" stroke-dasharray="6 4" stroke-linecap="round"/>' +
        '<text x="' + (tx + 38) + '" y="' + (hy + 6) + '" font-size="15" font-weight="900" fill="#c65a12" paint-order="stroke" stroke="#ffffff" stroke-width="4">필터 니들 · 유리 파편 차단</text>' +
        '</g>';
    }
    h += '<g id="id-syrg" transform="translate(' + tx.toFixed(1) + ' ' + ty.toFixed(1) + ') rotate(180) scale(' + AMP_WORK.s + ') translate(0 -300)">' + syringeInner(p.ml, { bubbles: p.bubbles }) + '</g>';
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
  function liqTopOf(ml) { return clamp(SYR.liqTop0 - clamp(ml, 0, SYR.maxMl) * SYR.pxPerMl, 60, 199); }
  function syringeInner(ml, o) {
    o = o || {};
    var top = liqTopOf(ml);
    var h = '';
    var pw = SYR.plugW, ph = SYR.plugH;
    /* 플런저(피스톤) — 액체 높이에 맞춰 이동 */
    h += '<image href="assets/id/plunger_id.webp" x="' + (-pw / 2).toFixed(1) + '" y="' + (top - ph + 1).toFixed(1) + '" width="' + pw.toFixed(1) + '" height="' + ph.toFixed(1) + '"/>';
    /* 액체 — 배럴 안쪽 (맑은 무색 AST 시약) */
    h += '<rect x="-13.6" y="' + top.toFixed(1) + '" width="27.2" height="' + Math.max(0, SYR.liquidBottom - top).toFixed(1) + '" fill="rgba(120,190,240,.55)" clip-path="url(#id-barclip)"/>';
    h += '<line x1="-13" y1="' + (top + 1.2).toFixed(1) + '" x2="13" y2="' + (top + 1.2).toFixed(1) + '" stroke="#4b93cf" stroke-width="1.5" opacity="' + (ml > 0.005 ? 0.85 : 0) + '" clip-path="url(#id-barclip)"/>';
    if (o.bubbles) {
      var bs = [[-5, 9, 2.2], [3, 16, 1.8], [-2, 24, 1.5], [2, 5, 1.2]];
      for (var k = 0; k < Math.min(o.bubbles, bs.length); k++) {
        var b = bs[k];
        h += '<circle cx="' + b[0] + '" cy="' + (top + b[1]).toFixed(1) + '" r="' + b[2] + '" fill="rgba(255,255,255,.92)" stroke="#4b93cf" stroke-width=".9"/>';
      }
    }
    /* 배럴 + 바늘 */
    h += '<image href="assets/id/syringe_id.webp" x="' + (-SYR.W / 2).toFixed(2) + '" y="0" width="' + SYR.W.toFixed(2) + '" height="' + SYR.H + '"/>';
    if (o.unitLabel) h += '<text x="0" y="150" text-anchor="middle" font-size="15" font-weight="900" fill="#1f5f9e" paint-order="stroke" stroke="#ffffff" stroke-width="3">' + o.unitLabel + '</text>';
    return h;
  }
  function disFocusSVG(cx, cy, r, ring1, ring2, cellR) {
    var h = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="rgba(47,121,191,.10)" stroke="#2f79bf" stroke-width="2.6" stroke-dasharray="9 7"/>';
    for (var k = 0; k < 32; k++) {
      var ang = (k % 16) / 16 * Math.PI * 2, ring = k < 16 ? ring1 : ring2;
      var x = cx + Math.cos(ang) * ring, y = cy + Math.sin(ang) * ring;
      h += '<circle class="id-dcell" data-k="' + k + '" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + cellR + '" fill="rgba(255,255,255,.78)" stroke="#7fb4e8" stroke-width="2.2"/>';
    }
    h += '<path d="M ' + (cx - 8) + ' ' + cy + ' h 16 M ' + cx + ' ' + (cy - 8) + ' v 16" stroke="#2f79bf" stroke-width="2.4" stroke-linecap="round"/>';
    return h;
  }
  function markCellsSVG() {
    var h = '<circle cx="' + SITE.x + '" cy="' + SITE.y + '" r="58" fill="rgba(47,121,191,.06)" stroke="#2f79bf" stroke-width="2.2" stroke-dasharray="8 6"/>';
    for (var k = 0; k < 32; k++) {
      var ang = (k % 16) / 16 * Math.PI * 2, ring = k < 16 ? MARK_R1 : MARK_R2;
      var x = SITE.x + Math.cos(ang) * ring, y = SITE.y + Math.sin(ang) * ring;
      h += '<circle class="id-mcell" data-k="' + k + '" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + MARK_CELL_R + '" fill="rgba(255,255,255,.55)" stroke="#7fb4e8" stroke-width="2"/>';
    }
    return h;
  }

  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    return '<div class="id-root" id="id-root">' +
      '<header class="id-top">' +
        '<button type="button" class="id-home" data-act="id-home" aria-label="술기 목록으로"><svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg></button>' +
        '<div class="id-ttl"><small>핵심기본간호술 4.1판 · 평가항목 5</small><b>피내주사 · AST 피부반응검사</b></div>' +
        '<div class="id-hudsp"></div>' +
        '<div class="id-hudright">' +
          '<button type="button" class="id-pill" id="id-hyg-soap" data-act="id-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="id-pill" id="id-hyg-gel" data-act="id-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="id-clock">⏱ <span id="id-elapsed">00:00</span><em>/ 10:00</em></div>' +
          '<div class="id-score" id="id-score">100<small>점</small><em id="id-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="id-chartbtn" data-act="id-emr" aria-label="EMR 전자 의무기록 열기"><svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg></button>' +
        '</div>' +
      '</header>' +
      '<div class="id-stepbar"><b id="id-steplabel">1/11 물품 준비</b><div class="id-prog" id="id-prog"></div></div>' +
      '<div class="id-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="id-inst-tx"></p><div class="id-ctawrap" id="id-cta"></div></div>' +
      '<div class="id-body">' +
        '<main class="id-stage" id="id-stage">' +
          '<div class="id-frame" id="id-frame">' +
            '<svg class="id-svg" id="id-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="id-ov" id="id-ov"></div>' +
          '</div>' +
          '<div class="id-toasts" id="id-toasts"></div>' +
        '</main>' +
        '<aside class="id-tray" id="id-tray">' +
          '<div class="id-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="id-traytitle">필요한 물품</span></b><small id="id-traysub">눌러서 선택하거나 무대로 끌어다 놓으세요</small></div>' +
          '<div class="id-tray-list" id="id-tray-list"></div>' +
          '<div class="id-tray-ind" id="id-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="id-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--id-vh', h + 'px');
      M.root.style.setProperty('--id-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, lastSyrKey: '', resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#id-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#id-elapsed'), score: host.querySelector('#id-score'), delta: host.querySelector('#id-delta'),
      hygSoap: host.querySelector('#id-hyg-soap'), hygGel: host.querySelector('#id-hyg-gel'),
      steplabel: host.querySelector('#id-steplabel'), prog: host.querySelector('#id-prog'), instTx: host.querySelector('#id-inst-tx'),
      stage: host.querySelector('#id-stage'), frame: host.querySelector('#id-frame'), svg: host.querySelector('#id-svg'), ov: host.querySelector('#id-ov'),
      cta: host.querySelector('#id-cta'), toasts: host.querySelector('#id-toasts'), tray: host.querySelector('#id-tray'), trayList: host.querySelector('#id-tray-list'),
      trayInd: host.querySelector('#id-tray-ind'), trayTitle: host.querySelector('#id-traytitle'), traySub: host.querySelector('#id-traysub'), fx: host.querySelector('#id-fx')
    };
    if (isFloatingBarEnv()) M.root.classList.add('id-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '5id|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__ID2_SESSION && window.__ID2_SESSION.key === sessionKey && window.__ID2_SESSION.S && !window.__ID2_SESSION.S.done) {
      S = window.__ID2_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(5);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__ID2_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-idsim', '1');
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
    document.documentElement.removeAttribute('data-idsim');
    M = null;
    if (!keepSession) { window.__ID2_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ idsimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__ID2_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-idsim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('id-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    M.root.style.setProperty('--id-fw', w + 'px');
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
    sc.className = 'id-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="id-delta"></em>';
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
    if (step === 'prep') return '물품 보관함에서 피내주사(AST 피부반응검사)에 필요한 물품 10개를 눌러 카트에 담으세요. 불필요한 물품은 −2점';
    if (step === 'verify') return '손위생 후 입원팔찌의 성명·등록번호·생년월일을 EMR과 대조하고 환자에게 목적·절차를 설명하세요.';
    if (step === 'med') {
      var p = S.med;
      if (p.sub === 'rights') return '처방(투약카드)과 5 Rights(대상자·약물·용량·경로·시간)를 확인하세요.';
      if (p.sub === 'inspect') return 'AST 시약 바이알과 생리식염수 앰플의 유효기간·상태를 육안으로 점검하세요.';
      if (p.sub === 'ampSwab') return '오른쪽에서 소독솜을 선택한 뒤 앰플 목을 눌러 닦아 소독하세요.';
      if (p.sub === 'snap') return '거즈로 앰플 목을 감싸고 눌러 꺾어(스냅) 개봉하세요 — 유리 파편이 생길 수 있어요.';
      if (p.sub === 'filter') return '필터 니들(5μm)을 장착하세요 — 앰플의 유리 미세 파편을 걸러 주사기로 들어가지 않게 합니다.';
      if (p.sub === 'insert') return '주사기를 끌어 앰플 입구(점선 원)에 꽂으세요 — 꽂힌 상태에서만 약물을 흡입할 수 있어요.';
      if (p.sub === 'draw') return '주사기가 앰플 입구에 꽂힌 상태입니다 — 피스톤 손잡이를 아래로 천천히 당겨 0.1 mL를 정확히 흡입하세요.';
      if (p.sub === 'swap') return '0.10 mL 흡입 완료 — 필터 니들을 떼고 일반 주사바늘(ID)로 교체하세요.';
      if (p.sub === 'bubble') return '주사기 벽을 톡톡 두드려 기포를 제거하세요. (남은 기포 ' + p.bubbles + '개)';
      return '약물 준비 완료 — 다음 단계로.';
    }
    if (step === 'site') return '전완 내측 중앙부를 누르세요. 흉터·혈관·털 많은 부위·정맥류 부위는 피해야 해요!';
    if (step === 'dis') {
      if (S.dis.phase === 'dry' || S.dis.phase === 'done') return '자연 건조 중… 문지르거나 불지 마세요.';
      if (S.armed !== 'swab') return '먼저 오른쪽에서 소독솜(알코올 솜)을 선택한 뒤 피부를 원형으로 소독하세요.';
      return '소독솜을 누른 채 중심에서 바깥으로 원을 그려 소독하세요. (32칸 · 2회씩)';
    }
    if (step === 'skinfix') return S.punc.fixed ? '피부 팽팽히 당기기 완료 — 다음 단계로.' : '왼손(비우세손) 검지로 주사 부위 옆 2~3cm 피부를 팽팽히 당겨 0.8초 유지하세요.';
    if (step === 'puncture') {
      if (S.punc.sub === 'done') return '진피층 천자 완료 — 다음 단계로.';
      return '오른손 패드를 위아래로 끌어 각도를 5~15°로 맞추고, 오른쪽으로 밀어 진피층(3~5 mm)에 바늘 끝을 둔 뒤 손을 떼세요. 사면이 위(Bevel up)!';
    }
    if (step === 'inject') {
      if (S.inj.done) return '약물 주입 완료 — 다음 단계로.';
      return '피스톤 손잡이를 주사기 축 방향(→)으로 천천히 끌어 0.1 mL를 주입하세요. (피내주사는 흡인하지 않아요)';
    }
    if (step === 'withdraw') {
      var w = S.wd;
      if (!w.out) return '주사기 허브를 잡고 왼쪽(←)으로 끌어 발침하세요. 수포는 문지르거나 누르지 마세요!';
      if (!w.penDone) return S.armed === 'pen' ? '수포 둘레를 따라 볼펜으로 동그랗게 원을 그리세요.' : '오른쪽에서 볼펜을 선택한 뒤 수포 둘레를 표시하세요. (누르거나 문지르지 말 것!)';
      if (!w.labeled) return '수포 옆에 시각과 약물명을 기재하세요.';
      return '발침·수포 마킹·기재 완료 — 다음 단계로.';
    }
    if (step === 'read') {
      var r = S.read;
      if (r.sub === 'wheal') return '15분 후 판독 — 손잡이를 끌어 판독용 자로 팽진(단단한 융기)의 양쪽 끝을 맞추고 측정을 확정하세요.';
      if (r.sub === 'flare') return '이제 발적(붉은 홍반)의 양쪽 끝에 손잡이를 맞춰 측정하세요.';
      if (r.sub === 'judge') return '측정값을 기준과 비교해 양성/음성을 판정하세요. (양성: 팽진 ≥ 10 mm 또는 발적 ≥ 15 mm)';
      if (r.sub === 'report') return '양성 반응 — 즉시 의사에게 보고하고 투약을 보류하세요.';
      return '판독 완료 — 다음 단계로.';
    }
    if (step === 'record') {
      var n = (S.waste.sorted.needle ? 1 : 0) + (S.waste.sorted.swab ? 1 : 0);
      if (n < 2) return '폐기물을 알맞은 용기로 끌어다 버리세요. 주사기·바늘은 손상성 폐기물함, 소독솜은 의료폐기물함!';
      if (!S.hyg2.done) return '마무리 손위생을 수행하세요. (손소독제 펌프 또는 물과 비누)';
      return '간호기록지를 작성하고 서명하세요.';
    }
    return '';
  }
  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="id-cd-in"><span class="id-cd-ring"><i id="id-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="id-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="id-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('id-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('id-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }

  function drugCardHTML() {
    var p = S.patient, rx = S.rx;
    return '<div class="id-card id-drugcard id-noptr">' +
      '<div class="lb">처방 · 대상자</div>' +
      '<div class="nm">' + esc(p.name) + ' <small>' + esc(p.sex) + '/' + esc(p.age) + ' · ' + esc(p.regNo) + '</small></div>' +
      '<div class="rx">' + esc(p.dx) + '<br><b>' + esc(rx.drug) + ' ' + esc(rx.dose) + ' ' + esc(rx.route) + ' · ' + esc(rx.time) + '</b></div>' +
      '</div>';
  }
  function wristCardHTML() {
    var v = S.verify, p = S.patient;
    function row(k, lb, val) {
      return '<button type="button" class="id-wrow' + (v.matched[k] ? ' on' : '') + '" data-act="id-match" data-k="' + k + '"><span><small>' + lb + '</small><br>' + esc(val) + '</span></button>';
    }
    return '<div class="id-card id-wristcard">' +
      '<div class="hd">📋 입원팔찌 ↔ EMR 대조</div>' +
      row('name', '성명', p.name) + row('reg', '등록번호', p.regNo) + row('birth', '생년월일', p.birth) +
      '<button type="button" class="id-wrow' + (v.explained ? ' on' : '') + '" data-act="id-explain"><span><small>환자 설명</small><br>피내주사(AST) 목적·절차 안내</span></button>' +
      '</div>';
  }
  function rightsCardHTML() {
    var m = S.med, p = S.patient, rx = S.rx;
    function row(k, val) {
      return '<button type="button" class="id-rrow' + (m.checked[k] ? ' on' : '') + '" data-act="id-right" data-k="' + k + '"><span><small>' + RIGHT_LABELS[k] + '</small> · ' + esc(val) + '</span></button>';
    }
    var all = RIGHT_KEYS.every(function (k) { return m.checked[k]; });
    return '<div class="id-card id-rights" id="id-rights">' +
      '<div class="t">📋 투약카드 · 5 Rights 확인</div>' +
      '<div class="note" style="margin-top:2px;">' + esc(S.rxText) + '</div>' +
      row('pt', p.name + ' (' + p.sex + '/' + p.age + ') · ' + p.regNo) +
      row('drug', rx.drug) +
      row('dose', rx.dose + ' (1mL 주사기)') +
      row('route', rx.route) +
      row('time', rx.time) +
      '<button type="button" class="id-cta id-rightbtn" data-act="id-rights-done"' + (all ? '' : ' disabled') + '>5 Rights 확인 완료 →</button></div>';
  }
  function insetCardHTML() {
    return '<div class="id-inset id-inset-wide" id="id-inset"><b>옆에서 본 모습</b><span class="bev">사면 ↑ 위</span>' +
      '<svg viewBox="0 0 260 150" id="id-inset-svg">' +
        '<image href="assets/id/inset_id_layers.webp" x="0" y="0" width="260" height="149" preserveAspectRatio="none"/>' +
        '<text x="256" y="11" text-anchor="end" class="lb">표피</text>' +
        '<text x="256" y="33" text-anchor="end" class="lb">진피</text>' +
        '<text x="256" y="90" text-anchor="end" class="lb">피하조직(지방)</text>' +
        '<text x="256" y="142" text-anchor="end" class="lb">근육층</text>' +
        '<g id="id-in-hub" transform="translate(20 4) rotate(0)"><rect x="-20" y="-7" width="20" height="14" rx="3.5" fill="#f6c79a" stroke="#9c5a1c" stroke-width="1.5"/><rect x="-17" y="-4" width="12" height="8" rx="1.5" fill="#e88a3a" stroke="#9c5a1c" stroke-width=".9"/></g>' +
        '<line id="id-in-needle" x1="20" y1="4" x2="20" y2="4" stroke="#4f6473" stroke-width="2.4" stroke-linecap="round"/>' +
        '<line id="id-in-needle-hi" x1="20" y1="4" x2="20" y2="4" stroke="#eef6fb" stroke-width="0.9" stroke-linecap="round" opacity=".85"/>' +
        '<polygon id="id-in-bevel" points="20,4 20,4 20,4" fill="#9fd0f5" stroke="#22598f" stroke-width=".7"/>' +
        '<circle id="id-in-tip" cx="20" cy="4" r="2.2" fill="#cf3d43"/>' +
        '<rect class="id-inset-cur-bg" x="2" y="131" width="66" height="15" rx="5"/>' +
        '<text id="id-in-layer" x="35" y="142" text-anchor="middle" class="cur">표피</text>' +
      '</svg></div>';
  }
  function hotHTML(u, v, r, label, data, cls) {
    var wPct = (r * 2) / FW * 100, hPct = (r * 2) / FH * 100;
    return '<button type="button" class="id-hot ' + (cls || '') + '" style="left:' + (u / FW * 100).toFixed(2) + '%;top:' + (v / FH * 100).toFixed(2) + '%;width:' + wPct.toFixed(2) + '%;height:' + hPct.toFixed(2) + '%;" ' + data + '><span>' + esc(label) + '</span></button>';
  }
  function steps2HTML(items, cls) {
    var h = '<div class="id-steps2 id-noptr ' + (cls || '') + '">';
    items.forEach(function (it) { h += '<span class="' + (it.ok ? 'ok' : '') + (it.now && !it.ok ? ' now' : '') + '">' + esc(it.t) + '</span>'; });
    return h + '</div>';
  }
  function padHTML() {
    return '<div class="id-pad" id="id-pad" role="slider" aria-label="오른손 조작 패드: 위아래로 각도, 오른쪽으로 밀어 깊이">' +
      '<div class="ring"></div>' +
      '<svg class="arrows" viewBox="0 0 100 100">' +
        '<path d="M50 8 V56 M50 8 L42 17 M50 8 L58 17" fill="none" stroke="#2f79bf" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M50 92 V60 M50 92 L42 83 M50 92 L58 83" fill="none" stroke="#2f79bf" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M56 42 H90 M90 42 L81 34 M90 42 L81 50" fill="none" stroke="#2f79bf" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>' +
      '<div class="knob"></div>' +
      '<div class="lbl">오른손: ↕ 각도 · → 깊이</div>' +
      '</div>';
  }
  function punchCardHTML() {
    return '<div class="id-card id-punchcard" id="id-punchcard"><div class="t">천자 각도 · 깊이</div><div class="v" id="id-pc-ang">10°</div>' +
      '<div class="bar"><span class="good" style="left:12.5%;width:25%;"></span><i id="id-pc-needle" style="left:25%;"></i></div>' +
      '<div class="note" id="id-pc-note">목표 5~15° · 깊이 0.0 mm</div></div>';
  }
  function drawCardHTML() {
    var p = S.med;
    return '<div class="id-card id-drawcard" id="id-drawcard"><div class="t">💉 약물 흡입 · AST 시약 · 1mL 주사기(26~27G)</div>' +
      '<div class="v"><span id="id-ml">' + p.ml.toFixed(2) + '</span><small>/ 0.10 mL</small></div>' +
      '<div class="bar"><span class="good" style="left:46.5%;width:7%;"></span><i id="id-ml-needle" style="left:' + clamp(p.ml / 0.2 * 100, 0, 100).toFixed(1) + '%;"></i></div>' +
      '<div class="note" id="id-draw-note">처방 0.1 mL → <b>정확히 0.10 mL</b>를 뽑으세요</div></div>';
  }
  function thumbInternalY(ml) { return liqTopOf(Math.max(0, ml)) - SYR.plugH + 1 + SYR.thumbC; }   /* 플런저 T자 손잡이(가장 넓은 T 끝단) 중심 */
  function knobStagePoint(ml, cfg) {
    var internalY = thumbInternalY(ml);
    return { x: cfg.tipX, y: cfg.tipY + cfg.s * (internalY - 300) };
  }
  function ampWorkKnobPoint(ml) { return { x: AMP_WORK.tipX, y: AMP_WORK.tipY + AMP_WORK.s * (300 - thumbInternalY(ml)) }; }
  function puncKnobPoint(ml) {
    /* v2.9.0 — 천자 확정 각도(θ)로 회전한 주사기 위 실제 플런저 T자 끝단 좌표(1:1 추적) */
    var ang = (S.punc && S.punc.angle != null) ? S.punc.angle : 10;
    var rot = (ang - 90) * Math.PI / 180;
    var ly = thumbInternalY(ml) - 300;
    var rx = -ly * Math.sin(rot), ry = ly * Math.cos(rot);
    return { x: SITE.x + PUNC.s * rx, y: SITE.y + PUNC.s * ry };
  }
  function drawPoint(ix, iy) { return [DRAW.tipX + DRAW.s * ix, DRAW.tipY + DRAW.s * (iy - 300)]; }
  function hubStagePoint() {
    var ang = (S.punc && S.punc.angle != null) ? S.punc.angle : 10;
    var rot = (ang - 90) * Math.PI / 180;
    var lx = 0, ly = 229 - 300;  /* 주사기 허브(오렌지) 중심 = internal y 229 */
    var rx = lx * Math.cos(rot) - ly * Math.sin(rot), ry = lx * Math.sin(rot) + ly * Math.cos(rot);
    return { x: SITE.x + PUNC.s * rx, y: SITE.y + PUNC.s * ry };
  }
  function blebSizePx() {
    var frac = S.inj ? clamp((DOSE_ML - S.inj.left) / DOSE_ML, 0, 1) : (S.wd && S.wd.out ? 1 : 0);
    if (S.inj && S.inj.done) frac = 1;
    if (STEPS[curStepIdx()].id === 'withdraw' || STEPS[curStepIdx()].id === 'read') frac = 1;
    return BLEB_MM * MM_PX * frac;
  }
  function blebHTML() {
    return '<div class="id-bleb" id="id-bleb" style="left:' + (SITE.x / FW * 100).toFixed(2) + '%;top:' + (SITE.y / FH * 100).toFixed(2) + '%;"><img src="assets/id/bleb.webp" alt=""></div>';
  }

  function sceneForStep() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep') return cartScene();
    if (id === 'verify') return forearmScene('');
    if (id === 'med') {
      var ms = S.med.sub;
      if (ms === 'ampSwab' || ms === 'snap') return ampPrepScene();
      if (ms === 'filter' || ms === 'insert' || ms === 'draw' || ms === 'swap' || ms === 'bubble') return ampWorkScene();
      return prepScene();
    }
    if (id === 'site') return forearmScene('');
    if (id === 'dis') return forearmField(disFocusSVG(SITE.x, SITE.y, 74, 27, 55, 6.4));
    if (id === 'skinfix') return forearmField('');
    if (id === 'puncture' || id === 'inject') return forearmField('');
    if (id === 'withdraw') return forearmField(S.wd && S.wd.out ? markCellsSVG() : '');
    if (id === 'read') return forearmField('<image href="assets/id/reaction.webp" x="' + (SITE.x - REACT_PX / 2).toFixed(1) + '" y="' + (SITE.y - REACT_PX / 2).toFixed(1) + '" width="' + REACT_PX + '" height="' + (REACT_PX * 600 / 602).toFixed(1) + '" preserveAspectRatio="none"/>');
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
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      h += '<div class="id-chip id-countchip">🧺 담은 물품 <b id="id-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[9];
        h += '<div class="id-slot" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b></div>';
      });
    } else if (id === 'verify') {
      h += '<div class="id-verifypanel" id="id-verifypanel">' + drugCardHTML() + wristCardHTML() + '</div>';
    } else if (id === 'med') {
      var p = S.med;
      if (p.sub === 'rights') {
        h += rightsCardHTML();
      } else if (p.sub === 'inspect') {
        h += drugCardHTML();
        h += '<button type="button" class="id-tgt id-tgt-vial" data-act="id-inspect" data-k="vial" style="left:' + (VIAL.x / FW * 100).toFixed(2) + '%;top:' + (VIAL.y / FH * 100).toFixed(2) + '%;" aria-label="AST 시약 바이알 육안 점검"><span class="id-tgt-ring"></span><span class="id-tgt-lb"><b>AST 시약 바이알</b><em>' + (p.inspected.vial ? '점검 완료 ✓' : '유효기간·분말 상태 육안 점검') + '</em></span></button>';
        h += '<button type="button" class="id-tgt id-tgt-amp" data-act="id-inspect" data-k="amp" style="left:' + (AMP.x / FW * 100).toFixed(2) + '%;top:' + (AMP.y / FH * 100).toFixed(2) + '%;" aria-label="생리식염수 앰플 육안 점검"><span class="id-tgt-ring"></span><span class="id-tgt-lb"><b>생리식염수 앰플</b><em>' + (p.inspected.amp ? '점검 완료 ✓' : '유효기간·혼탁 여부 육안 점검') + '</em></span></button>';
        h += '<div class="id-hint">바이알(분말)과 앰플(생리식염수)을 눌러 육안 점검하세요</div>';
      } else if (p.sub === 'ampSwab' || p.sub === 'snap') {
        var stepNoA = p.sub === 'ampSwab' ? '1' : '2';
        h += '<div class="id-card id-stepcard" style="left:1.4%;top:2.2%;min-width:190px;"><div class="t">💊 앰플 준비 ' + stepNoA + '/4</div><div class="note" id="id-amp-note">' + (p.sub === 'ampSwab' ? '소독솜으로 앰플 목을 닦아 <b>소독</b>하세요' : '거즈로 감싸 앰플 목을 <b>꺾어(스냅)</b> 개봉하세요') + '</div></div>';
        var neckY = AMP_PREP.cy - AMP_PREP.len / 2 + AMP_PREP.len * 0.30;
        var nlb = p.sub === 'ampSwab'
          ? '<b>앰플 목 · 소독솜 소독</b><em>' + (S.armed === 'swab' ? '눌러서 닦아 소독' : '오른쪽에서 소독솜 선택') + '</em>'
          : '<b>앰플 목 · 거즈로 감싸 꺾기</b><em>' + (S.armed === 'gauze' ? '눌러서 스냅!' : '오른쪽에서 거즈 선택') + '</em>';
        h += '<button type="button" class="id-tgt id-tgt-neck" data-act="' + (p.sub === 'ampSwab' ? 'id-med-neck' : 'id-med-snap') + '" style="left:' + (AMP_PREP.cx / FW * 100).toFixed(2) + '%;top:' + (neckY / FH * 100).toFixed(2) + '%;" aria-label="앰플 목"><span class="id-tgt-ring"></span><span class="id-tgt-lb">' + nlb + '</span></button>';
        if (p.snapped) h += '<div class="id-chip" style="left:60%;top:80%;transform:none;">목 분리(스냅) 완료 ✓</div>';
      } else if (p.sub === 'filter') {
        var hubFY = AMP_REST.y + AMP_WORK.s * (300 - 225);
        h += '<div class="id-card id-stepcard" style="left:1.4%;top:2.2%;min-width:200px;"><div class="t">💊 앰플 준비 3/4</div><div class="note" id="id-amp-note">필터 니들(5μm)을 장착하세요 — 앰플의 <b>유리 미세 파편</b>을 걸러 주사기로 들어가지 않게 합니다</div></div>';
        h += '<button type="button" class="id-tgt id-tgt-filter" data-act="id-med-filter" style="left:' + (AMP_REST.x / FW * 100).toFixed(2) + '%;top:' + (hubFY / FH * 100).toFixed(2) + '%;" aria-label="필터 니들 장착"><span class="id-tgt-ring"></span><span class="id-tgt-lb"><b>필터 니들 장착</b><em>유리 파편 여과 · 5 μm</em></span></button>';
        h += '<div class="id-chip" id="id-filterchip" style="left:50%;top:86%;transform:translateX(-50%);">🛡 필터 니들 = 유리 미세 파편 여과</div>';
      } else if (p.sub === 'insert') {
        var gtX = p.tipX, gtY = p.tipY + AMP_WORK.s * (300 - 150);
        h += '<div class="id-card id-stepcard" style="left:1.4%;top:2.2%;min-width:200px;"><div class="t">💊 앰플 준비 4/4</div><div class="note" id="id-amp-note">주사기를 끌어 <b>앰플 입구</b>에 꽂으세요 — 꽂힌 상태에서만 흡입할 수 있어요</div></div>';
        h += '<div class="id-stretchtgt" style="left:' + (AMP_WORK.tipX / FW * 100).toFixed(2) + '%;top:' + (AMP_WORK.tipY / FH * 100).toFixed(2) + '%;"><span>앰플 입구</span></div>';
        h += '<button type="button" class="id-guide id-insguide" id="id-insguide" data-act="id-ins-tap" style="left:' + (gtX / FW * 100).toFixed(2) + '%;top:' + (gtY / FH * 100).toFixed(2) + '%;"><span class="g-ring"></span><span class="g-lb"><b>주사기</b><em>앰플 입구로 끌어 꽂기</em></span></button>';
      } else if (p.sub === 'draw') {
        h += drugCardHTML();
        h += drawCardHTML();
        h += '<div class="id-chip" id="id-filterchip" style="left:47%;top:52%;transform:none;">🛡 필터 니들 — 유리 파편 여과 중</div>';
        if (p.lockT <= 0) {
          var kp2 = ampWorkKnobPoint(p.ml);
          h += '<button type="button" class="id-knob" id="id-knob" style="left:' + (kp2.x / FW * 100).toFixed(2) + '%;top:' + (kp2.y / FH * 100).toFixed(2) + '%;" aria-label="피스톤 손잡이를 아래로 당겨 0.1 mL 흡입"><span class="lbl">피스톤 ↓ 아래로 당겨 0.10 mL 흡입</span></button>';
        }
      } else if (p.sub === 'swap') {
        h += drugCardHTML();
        h += drawCardHTML();
        h += '<div class="id-chip" style="left:1.4%;top:30%;transform:none;">0.10 mL 흡입 ✓ — 바늘 교체</div>';
        if (p.lockT <= 0) {
          var swY = AMP_WORK.tipY + AMP_WORK.s * (300 - 225);
          h += '<button type="button" class="id-tgt id-tgt-swap" data-act="id-med-swap" style="left:' + (AMP_WORK.tipX / FW * 100).toFixed(2) + '%;top:' + (swY / FH * 100).toFixed(2) + '%;" aria-label="일반 주사바늘로 교체"><span class="id-tgt-ring"></span><span class="id-tgt-lb"><b>일반 주사바늘(ID)로 교체</b><em>필터 니들 → 주사용 바늘</em></span></button>';
        }
      } else if (p.sub === 'bubble') {
        h += drugCardHTML();
        h += drawCardHTML();
        var bpx = AMP_WORK.tipX, bpy = AMP_WORK.tipY + AMP_WORK.s * (300 - 155);
        h += '<div class="id-chip" style="left:52%;top:44%;transform:none;">🩹 일반 주사바늘(ID) 교체 ✓</div>';
        h += '<button type="button" class="id-tgt id-tgt-check" data-act="id-bubble-tap" style="left:' + (bpx / FW * 100).toFixed(2) + '%;top:' + (bpy / FH * 100).toFixed(2) + '%;" aria-label="주사기 벽을 톡톡 두드려 기포 제거"><span class="id-tgt-ring"></span><span class="id-tgt-lb"><b>기포 제거</b><em>톡톡 두드리기 (' + p.bubbles + '회)</em></span></button>';
      }
    } else if (id === 'site') {
      h += drugCardHTML();
      h += '<button type="button" class="id-safehot" data-act="id-site-safe" style="left:' + (SKIN.x / FW * 100).toFixed(2) + '%;top:' + (SKIN.y / FH * 100).toFixed(2) + '%;"><span>전완 내측 중앙</span></button>';
      DANGER.forEach(function (d) {
        h += hotHTML(d.x, d.y, d.r, d.label, 'data-act="' + d.act + '"', 'warnhot ' + d.k + 'hot');
      });
    } else if (id === 'dis') {
      h += '<div class="id-card id-discard" id="id-discard"><div class="t">🧴 피부 소독</div><div class="v">' + Math.round(S.dis.cov * 100) + '<small>%</small></div><div class="bar"><i style="width:' + Math.round(S.dis.cov * 100) + '%"></i></div><div class="note" id="id-disnote">중심 → 바깥 원형 · 자연 건조</div></div>';
      h += '<div class="id-swabcur" id="id-swabcur">' + ic('swab') + '</div>';
    } else if (id === 'skinfix') {
      if (!S.punc.fixed) h += '<div class="id-stretchtgt" style="left:' + (PINCH_TARGET[0] / FW * 100).toFixed(2) + '%;top:' + ((PINCH_TARGET[1] + 26) / FH * 100).toFixed(2) + '%;"><span>여기를 당겨 고정</span></div>';
      h += '<div class="id-fixedtag" id="id-fixedtag" style="left:' + ((SITE.x + 10) / FW * 100) + '%;top:' + ((SITE.y + 96) / FH * 100) + '%;display:none;">피부 팽팽히 당김</div>';
      h += '<div class="id-holdtag" id="id-holdtag" style="left:' + ((PINCH_TARGET[0] + 6) / FW * 100) + '%;top:' + ((PINCH_TARGET[1] + 88) / FH * 100) + '%;display:none;">피부 당겨 고정 <b id="id-holdpct">0%</b><span class="hbar"><i id="id-holdbar"></i></span></div>';
    } else if (id === 'puncture') {
      h += insetCardHTML() + padHTML();
      h += '<div class="id-angbig" id="id-angbig">10°</div>';
      h += '<div class="id-fixedtag" style="left:' + ((SITE.x + 10) / FW * 100) + '%;top:' + ((SITE.y + 98) / FH * 100) + '%;">피부 팽팽히 당김</div>';
      h += punchCardHTML();
      h += '<div class="id-flashbadge" id="id-depthbadge">✓ 진피층 도달!</div>';
    } else if (id === 'inject') {
      h += insetCardHTML();
      h += '<div class="id-card id-stepcard id-injcard" style="left:auto;right:1.6%;top:2.2%;min-width:172px;"><div class="t">💉 약물 주입</div><div class="v"><span id="id-inj-pct">0</span><small>% 주입</small></div><div class="bar"><i id="id-inj-bar" style="width:0%"></i></div><div class="note" id="id-inj-note">피스톤을 바늘 방향(→)으로 천천히 — 흡인 생략(피내주사)</div></div>';
      h += blebHTML();
      h += '<div class="id-chip id-blebchip" style="left:' + ((SITE.x + 84) / FW * 100).toFixed(1) + '%;top:' + ((SITE.y - 74) / FH * 100).toFixed(1) + '%;transform:none;">수포 <b id="id-blebmm">0.0</b> mm</div>';
      if (S.inj && !S.inj.done && S.inj.phase === 'inject') {
        var kb = puncKnobPoint(S.inj.left);
        h += '<button type="button" class="id-knob" id="id-knob" style="left:' + (kb.x / FW * 100).toFixed(2) + '%;top:' + (kb.y / FH * 100).toFixed(2) + '%;" aria-label="피스톤 손잡이를 아래로 천천히 밀어 0.1 mL 주입"><span class="lbl">피스톤 → 천천히 주입</span></button>';
      }
    } else if (id === 'withdraw') {
      var wd = S.wd;
      if (!wd.out) {
        var hub = hubStagePoint();
        h += insetCardHTML();
        h += '<div class="id-hint">주사기 허브를 잡고 왼쪽(←)으로 끌어 발침 — 수포는 건드리지 마세요!</div>';
        h += '<button type="button" class="id-guide id-hubguide" data-act="id-pull-tap" style="left:' + (hub.x / FW * 100).toFixed(2) + '%;top:' + (hub.y / FH * 100).toFixed(2) + '%;" aria-label="주사기를 잡고 왼쪽으로 끌어 발침"><span class="g-ring wide"></span><span class="g-lb"><b>주사기</b><em>잡고 왼쪽(←) 빼기</em></span></button>';
        h += blebHTML();
      } else {
        h += blebHTML();
        if (!wd.penDone) {
          h += '<div class="id-hint">' + (S.armed === 'pen' ? '수포 둘레를 따라 볼펜으로 원을 그리세요' : '오른쪽에서 볼펜을 선택한 뒤 수포 둘레를 표시하세요 (누르거나 문지르지 말 것!)') + '</div>';
        } else if (!wd.labeled) {
          h += '<div class="id-card id-penform" id="id-penform"><div class="t">🖊 수포 표시 기재</div>' +
            '<label class="id-penrow"><span>시각</span><input id="id-pen-time" type="text" inputmode="numeric" autocomplete="off" placeholder="예: 14:30" value="' + esc(wd.time) + '"></label>' +
            '<label class="id-penrow"><span>약물명</span><input id="id-pen-drug" type="text" autocomplete="off" placeholder="예: PPD" value="' + esc(wd.drug) + '"></label>' +
            '<button type="button" class="id-cta" data-act="id-pen-confirm"' + ((wd.time || '').trim() && (wd.drug || '').trim() ? '' : ' disabled') + '>기재 완료 →</button></div>';
        } else {
          h += '<div class="id-penlabel" style="left:' + ((SITE.x + 96) / FW * 100).toFixed(2) + '%;top:' + ((SITE.y + 18) / FH * 100).toFixed(2) + '%;">✦ ' + esc(wd.drug) + ' · ' + esc(wd.time) + '</div>';
        }
      }
      h += steps2HTML([
        { t: '① 주사기 발침', ok: wd.out, now: !wd.out },
        { t: '② 수포 보호(문지르지 않음)', ok: wd.out, now: !wd.out },
        { t: '③ 볼펜 원 마킹', ok: wd.penDone, now: wd.out && !wd.penDone },
        { t: '④ 시각·약물명 기재', ok: wd.labeled, now: wd.out && wd.penDone && !wd.labeled }
      ], 'top-right');
    } else if (id === 'read') {
      var r = S.read;
      h += '<div class="id-chip id-readchip" id="id-readchip">⏱ 15분 후 판독</div>';
      if (S.wd && S.wd.labeled) {
        h += '<div class="id-penlabel" style="left:' + ((SITE.x + 110) / FW * 100).toFixed(2) + '%;top:' + ((SITE.y - 76) / FH * 100).toFixed(2) + '%;">✦ ' + esc(S.wd.drug) + ' · ' + esc(S.wd.time) + '</div>';
      }
      if (r.sub === 'wheal' || r.sub === 'flare') {
        var rleft = (SITE.x - RULER_W / 2) / FW * 100, rtop = (SITE.y - RULER_H / 2) / FH * 100;
        h += '<div class="id-rulerwrap" style="left:' + rleft.toFixed(2) + '%;top:' + rtop.toFixed(2) + '%;width:' + (RULER_W / FW * 100).toFixed(2) + '%;"><img src="assets/id/ruler.webp" alt="판독용 자(mm)"><span class="id-rul0">0</span><span class="id-ruln">30 mm</span></div>';
        h += '<div class="id-calbar" id="id-calbar"></div>';
        h += '<button type="button" class="id-calh l" id="id-cal-l" data-side="l" style="left:' + (r.lx / FW * 100).toFixed(2) + '%;top:' + (SITE.y / FH * 100).toFixed(2) + '%;" aria-label="측정 왼쪽 손잡이"></button>';
        h += '<button type="button" class="id-calh r" id="id-cal-r" data-side="r" style="left:' + (r.rx / FW * 100).toFixed(2) + '%;top:' + (SITE.y / FH * 100).toFixed(2) + '%;" aria-label="측정 오른쪽 손잡이"></button>';
        h += '<div class="id-card id-readcard" id="id-readcard"><div class="t">📏 판독용 자로 측정</div><div class="v"><span id="id-readval">' + ((Math.abs(r.rx - r.lx)) / MM_PX).toFixed(1) + '</span><small>mm · <b id="id-readwhat">' + (r.sub === 'wheal' ? '팽진' : '발적') + '</b></small></div>' +
          '<div class="note" id="id-readnote">' + (r.sub === 'wheal' ? '손잡이를 끌어 <b>팽진(단단한 융기)</b>의 양쪽 끝에 맞추세요' : '손잡이를 끌어 <b>발적(붉은 홍반)</b>의 양쪽 끝에 맞추세요') + '</div>' +
          '<button type="button" class="id-cta" data-act="id-read-confirm" style="margin-top:6px;width:100%;justify-content:center;">' + (r.sub === 'wheal' ? '팽진 측정 확정 →' : '발적 측정 확정 →') + '</button></div>';
      } else if (r.sub === 'judge') {
        h += '<div class="id-card id-readcard" id="id-readcard"><div class="t">📋 피부반응 판독 기준</div>' +
          '<div class="id-crit"><span>음성: 팽진 &lt; 10 mm <b>이고</b> 발적 &lt; 15 mm</span><span class="pos">양성: 팽진 ≥ 10 mm <b>또는</b> 발적 ≥ 15 mm</span></div>' +
          '<div class="note" style="margin-top:5px;">측정: 팽진 <b>' + r.whealMm.toFixed(1) + ' mm</b> · 발적 <b>' + r.flareMm.toFixed(1) + ' mm</b></div>' +
          '<div class="id-judgebtns"><button type="button" class="pos" data-act="id-judge" data-v="pos">양성</button><button type="button" class="neg" data-act="id-judge" data-v="neg">음성</button></div></div>';
      } else if (r.sub === 'report') {
        h += '<div class="id-card id-reportcard" id="id-reportcard"><div class="t">🚨 양성 반응 — 즉시 보고</div>' +
          '<div class="note">팽진 <b>' + r.whealMm.toFixed(1) + ' mm</b> · 발적 <b>' + r.flareMm.toFixed(1) + ' mm</b> → <b>양성</b><br>즉시 의사에게 보고하고 처방된 약물 투약을 보류합니다.</div>' +
          '<button type="button" class="id-cta" data-act="id-report-done">의사 보고 · 투약 보류 →</button></div>';
      }
    } else if (id === 'record') {
      var w = S.waste;
      var n = (w.sorted.needle ? 1 : 0) + (w.sorted.swab ? 1 : 0);
      if (w.sorted.needle) h += '<div class="id-binitem" style="left:18%;top:35%;">' + ic('syringe') + '</div>';
      if (w.sorted.swab) h += '<div class="id-binitem" style="left:77%;top:35%;">' + ic('swab') + '</div>';
      h += '<div class="id-card id-stepcard id-wstcard" style="left:1.2%;top:2%;"><div class="t">♻️ 폐기물 분리</div>' +
        '<span class="' + (w.sorted.needle ? 'ok' : '') + '">주사기·바늘 → 손상성 폐기물함</span>' +
        '<span class="' + (w.sorted.swab ? 'ok' : '') + '">소독솜 → 의료폐기물함</span>' +
        '<span class="' + (S.hyg2.done ? 'ok' : '') + '">마무리 손위생</span>' +
        '<span class="' + (S.record.submitted ? 'ok' : '') + '">간호기록지 작성·서명</span>' +
        '<div class="note" style="margin-top:4px;">분리배출 ' + n + '/2</div></div>';
    }
    M.refs.ov.innerHTML = h;
    updateReadHandles();
  }
  var TOOLS = {
    med: [
      { key: 'swab', name: '소독솜', sub: '앰플 목 소독', kind: 'swab' },
      { key: 'gauze', name: '거즈', sub: '앰플 목 감싸 꺾기', kind: 'gauze' }
    ],
    dis: [{ key: 'swab', name: '소독솜', sub: '누른 채 원형 소독', kind: 'swab' }],
    withdraw: [{ key: 'pen', name: '볼펜', sub: '수포 둘레 표시', kind: 'pen' }],
    record: [
      { key: 'needle', name: '주사기·바늘', sub: '손상성 · 뚜껑 X', kind: 'syringe' },
      { key: 'swab', name: '소독솜', sub: '의료폐기물', kind: 'swab' }
    ]
  };
  function toolDone(key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'med') return key === 'swab' ? !!S.med.ampSwabbed : (key === 'gauze' ? !!S.med.snapped : false);
    if (id === 'withdraw') return key === 'pen' && !!S.wd.penDone;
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="id-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + (bad ? '불필요' : on ? '담음' : '') + '</small></button>');
      });
    } else if (id === 'med' && !(S.med.sub === 'ampSwab' || S.med.sub === 'snap')) {
      M.refs.tray.classList.add('hidden');
    } else if (TOOLS[id] && TOOLS[id].length) {
      M.refs.tray.classList.remove('hidden'); list.classList.add('single');
      M.refs.trayTitle.textContent = '이번 단계 도구'; M.refs.traySub.textContent = '눌러서 고른 뒤 무대를 누르거나, 그대로 끌어다 놓으세요';
      TOOLS[id].forEach(function (tl) {
        var done = toolDone(tl.key), armed = S.armed === tl.key;
        list.insertAdjacentHTML('beforeend', '<button type="button" class="id-tray-item' + (armed ? ' armed' : '') + (done ? ' sel' : '') + '" data-tool="' + tl.key + '"><span class="tic">' + ic(tl.kind) + '</span><b>' + esc(tl.name) + '</b><small>' + (done ? '완료 ✓' : armed ? '무대를 누르세요' : esc(tl.sub)) + '</small></button>');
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
      h = '<button type="button" class="id-cta sub" data-act="id-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var ready = S.prep.sel.length >= okN;
      h = '<button type="button" class="id-cta" data-act="id-prep-done"' + (ready ? '' : ' disabled') + '>준비 완료 →</button>';
    } else if (id === 'verify' && S.verify.sub === 'verify') {
      var v = S.verify; var ok = v.matched.name && v.matched.reg && v.matched.birth && v.explained;
      h = '<button type="button" class="id-cta" data-act="id-verify-done"' + (ok ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'record') {
      if (S.waste.done && !S.hyg2.done) h = '<button type="button" class="id-cta" data-act="id-final-hyg">마무리 손위생</button>';
      else if (S.waste.done && S.hyg2.done && !S.record.open && !S.done) h = '<button type="button" class="id-cta" data-act="id-open-record">간호기록지 작성 →</button>';
    }
    M.refs.cta.innerHTML = h;
  }

  /* ═══════════════════════════════════════════════════════════════
     실시간 렌더(updateLive) · 루프
     ═══════════════════════════════════════════════════════════════ */
  function fingerTip() {
    var fixed = S && (S.punc && S.punc.fixed);
    var p = fixed ? PINCH_TARGET : PINCH_REST;
    if (S && S.drag && S.drag.mode === 'finger' && S.drag.cur) p = S.drag.cur;
    return { x: p[0], y: p[1] };
  }
  function paintDisCells(dis) {
    var cells = M.refs.svg.querySelectorAll('.id-dcell');
    for (var k = 0; k < cells.length; k++) {
      var cnt = dis.cells[k] || 0;
      cells[k].setAttribute('fill', cnt >= 2 ? '#3d8fd6' : cnt === 1 ? '#9cc8f0' : 'rgba(255,255,255,.78)');
      cells[k].setAttribute('stroke', cnt >= 2 ? '#22598f' : cnt === 1 ? '#4b93cf' : '#7fb4e8');
    }
  }
  function paintMarkCells(wd) {
    if (!M || !M.refs.svg) return;
    var cells = M.refs.svg.querySelectorAll('.id-mcell');
    for (var k = 0; k < cells.length; k++) {
      var cnt = (wd && wd.cells[k]) || 0;
      cells[k].setAttribute('fill', cnt >= 1 ? '#3d8fd6' : 'rgba(255,255,255,.55)');
      cells[k].setAttribute('stroke', cnt >= 1 ? '#22598f' : '#7fb4e8');
    }
  }
  function paintDisCard(dis, dryTxt, dryNote) {
    var sw = $('id-swabcur');
    if (sw) {
      var uv = dis.cur;
      if (uv && dis.phase === 'scrub' && S.armed === 'swab') { sw.style.display = 'block'; sw.style.left = (uv.u * 100) + '%'; sw.style.top = (uv.v * 100) + '%'; }
      else sw.style.display = 'none';
    }
    var dc = $('id-discard');
    if (dc) {
      var v = dc.querySelector('.v'); if (v) v.innerHTML = (dis.phase === 'dry' ? Math.max(0, Math.ceil(dis.dryT)) : Math.round(dis.cov * 100)) + '<small>' + (dis.phase === 'dry' ? '초 건조' : '%') + '</small>';
      var bi = dc.querySelector('.bar i'); if (bi) bi.style.width = (dis.phase === 'dry' ? (dis.dryT / COUNTDOWN_DUR * 100) : dis.cov * 100) + '%';
      dc.classList.toggle('dry', dis.phase === 'dry');
      var dn2 = $('id-disnote'); if (dn2) dn2.textContent = dis.phase === 'dry' ? dryTxt : dryNote;
    }
  }
  function updateReadHandles() {
    if (!M || !S) return;
    var r = S.read; if (!r) return;
    var cl = $('id-cal-l'), cr = $('id-cal-r'), bar = $('id-calbar');
    if (!cl || !cr || !bar) return;
    var xl = Math.min(r.lx, r.rx), xr = Math.max(r.lx, r.rx);
    cl.style.left = (r.lx / FW * 100).toFixed(2) + '%';
    cr.style.left = (r.rx / FW * 100).toFixed(2) + '%';
    bar.style.left = (xl / FW * 100).toFixed(2) + '%';
    bar.style.width = ((xr - xl) / FW * 100).toFixed(2) + '%';
    bar.style.top = (SITE.y / FH * 100).toFixed(2) + '%';
    var rv = $('id-readval'); if (rv) rv.textContent = (Math.abs(r.rx - r.lx) / MM_PX).toFixed(1);
  }
  function updateLive() {
    if (!M || !S || !M.refs.svg) return;
    var i = curStepIdx(), id = STEPS[i].id;
    /* 3/11 약물 준비 — 앰플 역상 씬(거꾸로 든 앰플 + 뒤집힌 주사기) */
    if (id === 'med') {
      var p = S.med;
      var sg0 = $('id-syrg');
      if (sg0 && (p.sub === 'filter' || p.sub === 'insert' || p.sub === 'draw' || p.sub === 'swap' || p.sub === 'bubble')) {
        var tx = p.inserted ? AMP_WORK.tipX : p.tipX, ty = p.inserted ? AMP_WORK.tipY : p.tipY;
        var key0 = 'd|' + p.ml.toFixed(4) + '|' + p.bubbles + '|' + tx.toFixed(1) + '|' + ty.toFixed(1);
        if (sg0.getAttribute('data-key') !== key0) {
          sg0.setAttribute('data-key', key0);
          sg0.setAttribute('transform', 'translate(' + tx.toFixed(1) + ' ' + ty.toFixed(1) + ') rotate(180) scale(' + AMP_WORK.s + ') translate(0 -300)');
          sg0.innerHTML = syringeInner(p.ml, { bubbles: p.bubbles });
        }
      }
      var ig = $('id-insguide');
      if (ig) { ig.style.left = (p.tipX / FW * 100).toFixed(2) + '%'; ig.style.top = ((p.tipY + AMP_WORK.s * 150) / FH * 100).toFixed(2) + '%'; }
      var mEl2 = $('id-ml'); if (mEl2) mEl2.textContent = p.ml.toFixed(2);
      var mn = $('id-ml-needle'); if (mn) mn.style.left = clamp(p.ml / 0.2 * 100, 0, 100) + '%';
      var dn = $('id-draw-note');
      if (dn) {
        if (p.sub === 'draw') {
          if (p.ml > DRAW_HI) dn.innerHTML = '너무 많이 뽑았어요 — 피스톤을 다시 밀어 <b>0.10 mL</b>로 맞추세요';
          else if (p.ml >= DRAW_LO) dn.innerHTML = '<b>0.10 mL</b> 범위예요 — 잠시 그대로 유지하세요';
          else dn.innerHTML = '처방 0.1 mL → <b>정확히 0.10 mL</b>를 뽑으세요';
        } else if (p.sub === 'swap') dn.innerHTML = '0.10 mL 흡입 완료 ✓ — 필터 니들을 일반 주사바늘(ID)로 교체하세요';
        else if (p.sub === 'bubble') dn.innerHTML = '기포 <b>' + p.bubbles + '개</b> — 주사기 벽을 톡톡 두드려 제거하세요';
        else dn.innerHTML = '0.10 mL 흡입 · 기포 제거 완료 ✓';
      }
      var kn = $('id-knob');
      if (kn) { var kp = ampWorkKnobPoint(p.ml); kn.style.left = (kp.x / FW * 100).toFixed(2) + '%'; kn.style.top = (kp.y / FH * 100).toFixed(2) + '%'; }
    }
    /* 5/11 피부 소독 */
    if (id === 'dis') {
      paintDisCells(S.dis);
      paintDisCard(S.dis, '자연 건조 중… 문지르지 마세요', '중심 → 바깥 원형 2회 (32칸) · 자연 건조');
    }
    /* 6/11 피부 팽팽히 당기기 — 왼손 검지 + 유지 게이지 */
    var fg = $('id-fingerg');
    if (fg) {
      if (id === 'skinfix') {
        var tf = fingerTip();
        var near = S.drag && S.drag.mode === 'finger' && Math.hypot(tf.x - PINCH_TARGET[0], tf.y - PINCH_TARGET[1]) < 42;
        var fk = tf.x.toFixed(1) + '|' + tf.y.toFixed(1) + '|' + ((S.punc.fixed ? 1 : 0) + (near ? 2 : 0));
        if (fg.getAttribute('data-key') !== fk) {
          fg.setAttribute('data-key', fk);
          fg.innerHTML = ivimg('finger_vec.webp', tf.x - FINGER_IMG.tipX * FINGER_IMG.w, tf.y - FINGER_IMG.tipY * FINGER_IMG.h, FINGER_IMG.w, FINGER_IMG.h);
        }
      } else if (fg.innerHTML) { fg.innerHTML = ''; fg.setAttribute('data-key', ''); }
    }
    if (id === 'skinfix') {
      var ht = $('id-holdtag');
      if (ht) {
        var showH = !!S.drag && S.drag.mode === 'finger' && !S.punc.fixed;
        ht.style.display = showH ? 'inline-flex' : 'none';
        var pctH = Math.round(Math.min(1, (S.skf.hold || 0) / PINCH_HOLD) * 100);
        var hpct = $('id-holdpct'); if (hpct) hpct.textContent = pctH + '%';
        var hbar = $('id-holdbar'); if (hbar) hbar.style.width = pctH + '%';
      }
      var ft0 = $('id-fixedtag'); if (ft0) ft0.style.display = S.punc.fixed ? 'block' : 'none';
    }
    /* 7~9/11 주사기 복합 + 단면 인셋 */
    if (id === 'puncture' || id === 'inject' || id === 'withdraw') {
      var ang = S.punc.angle;
      var dep = S.punc.depth;
      var unitsShow = id === 'puncture' ? DOSE_ML : (id === 'inject' ? S.inj.left : 0);
      if (id === 'withdraw' && S.wd && S.wd.out) unitsShow = 0;
      var sg = $('id-syrg');
      if (sg) {
        var gone = (id === 'withdraw' && S.wd && S.wd.out);
        var key = id + '|' + ang.toFixed(2) + '|' + dep.toFixed(3) + '|' + unitsShow.toFixed(4) + '|' + (gone ? 1 : 0);
        if (sg.getAttribute('data-key') !== key) {
          sg.setAttribute('data-key', key);
          if (gone) { sg.innerHTML = ''; }
          else {
            var rot = ang - 90;
            sg.setAttribute('transform', 'translate(' + SITE.x + ' ' + SITE.y + ') rotate(' + rot.toFixed(2) + ') scale(' + PUNC.s + ') translate(0 -300)');
            sg.innerHTML = syringeInner(unitsShow, {});
          }
        }
      }
      /* 인셋 실시간 — 사면 위(Bevel up) */
      var ins = $('id-in-needle');
      if (ins) {
        var rad = ang * Math.PI / 180;
        var len = clamp(dep, 0, 6) * INSET.MM_PX;
        var tipx = INSET.x0 + Math.cos(rad) * len, tipy = INSET.y0 + Math.sin(rad) * len;
        ins.setAttribute('x2', tipx.toFixed(1)); ins.setAttribute('y2', tipy.toFixed(1));
        var hi2 = $('id-in-needle-hi'); if (hi2) { hi2.setAttribute('x2', tipx.toFixed(1)); hi2.setAttribute('y2', tipy.toFixed(1)); }
        var hub = $('id-in-hub'); if (hub) hub.setAttribute('transform', 'translate(' + INSET.x0 + ' ' + INSET.y0 + ') rotate(' + ang.toFixed(1) + ')');
        var bv = $('id-in-bevel');
        if (bv) bv.setAttribute('points', tipx.toFixed(1) + ',' + tipy.toFixed(1) + ' ' + (tipx - 3.8).toFixed(1) + ',' + (tipy - 2.8).toFixed(1) + ' ' + (tipx + 1.4).toFixed(1) + ',' + (tipy - 4.2).toFixed(1));
        var tp = $('id-in-tip'); if (tp) { tp.setAttribute('cx', tipx.toFixed(1)); tp.setAttribute('cy', tipy.toFixed(1)); }
        var lay = $('id-in-layer');
        if (lay) {
          var lt = tipy < LAY.epi ? '표피' : tipy < LAY.derm ? '진피 ✓' : tipy < LAY.fat ? '피하조직 ⚠' : '근육층 ⚠';
          if (lay.textContent !== lt) lay.textContent = lt;
        }
        if (dep > 0.01) {
          /* 주사기 침 끝을 무대의 주사 부위와 일치시키기 위해 depth를 따라 tip을 옮기지는 않고 SITE 고정 */
        }
      }
    }
    if (id === 'puncture') {
      var a = S.punc.angle, rad2 = a * Math.PI / 180, dmm = S.punc.depth;
      var big = $('id-angbig');
      if (big) {
        var hubD = PUNC.s * 88; var hx = SITE.x - Math.cos(rad2) * hubD - 44, hy = SITE.y - Math.sin(rad2) * hubD - 30;
        big.style.left = clamp(hx / FW * 100, 4, 90) + '%'; big.style.top = clamp(hy / FH * 100, 6, 92) + '%';
        big.textContent = Math.round(a) + '°';
        big.style.display = (S.punc.sub === 'done' || S.complete) ? 'none' : 'block';
      }
      var pca = $('id-pc-ang'); if (pca) pca.textContent = Math.round(a) + '°';
      var pcn = $('id-pc-needle'); if (pcn) pcn.style.left = clamp(a / 40 * 100, 0, 100) + '%';
      var pct = $('id-pc-note'); if (pct) pct.textContent = '목표 5~15° · 깊이 ' + dmm.toFixed(1) + ' mm' + (S.punc.sub === 'done' ? ' · 진피층 도달 ✓' : (puncValid() ? ' · 손을 떼면 확정' : ''));
      var db = $('id-depthbadge'); if (db) { db.style.left = ((SITE.x - 10) / FW * 100) + '%'; db.style.top = ((SITE.y - 56) / FH * 100) + '%'; db.classList.toggle('on', S.punc.sub === 'done'); }
    }
    if (id === 'inject') {
      var inj = S.inj || { left: DOSE_ML, ml: DOSE_ML };
      var pctI = Math.round(clamp((DOSE_ML - inj.left) / DOSE_ML, 0, 1) * 100);
      var pe2 = $('id-inj-pct'); if (pe2) pe2.textContent = pctI;
      var pb2 = $('id-inj-bar'); if (pb2) pb2.style.width = pctI + '%';
      var pn2 = $('id-inj-note');
      if (pn2) {
        if (inj.done) pn2.innerHTML = '0.1 mL 전량 주입 완료 ✓ (흡인 생략)';
        else if (performance.now() - (inj.fastAt || 0) < 1400) pn2.innerHTML = '<b style="color:#c43c57;">천천히!</b> 너무 빨리 밀면 통증과 수포가 터질 수 있어요';
        else pn2.innerHTML = '피스톤을 바늘 방향(→)으로 천천히 — 흡인 생략(피내주사)';
      }
      var kni = $('id-knob'); if (kni) { var kpi = puncKnobPoint(inj.left); kni.style.left = (kpi.x / FW * 100).toFixed(2) + '%'; kni.style.top = (kpi.y / FH * 100).toFixed(2) + '%'; }
    }
    /* 8~10/11 수포 크기·표시 */
    var bl = $('id-bleb');
    if (bl) {
      var diaPx = blebSizePx();
      if (diaPx > 1) { bl.style.display = 'block'; bl.style.width = (diaPx / FW * 100).toFixed(2) + '%'; }
      else bl.style.display = 'none';
    }
    var bmm = $('id-blebmm'); if (bmm) bmm.textContent = (blebSizePx() / MM_PX).toFixed(1);
    /* 9/11 볼펜 마킹 칸 */
    if (id === 'withdraw') {
      paintMarkCells(S.wd);
    }
    /* 10/11 판독 캘리퍼 */
    if (id === 'read') updateReadHandles();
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
      if (id === 'med') tickMed(dt);
      if (id === 'skinfix') tickSkinfix(dt);
      if (id === 'inject') tickInject(dt);
      tickSubLocks(dt);
    }
    updateLive();
    M.raf = requestAnimationFrame(loop);
  }
  function tickSubLocks(dt) {
    var changed = false;
    if (S.med && S.med.lockT > 0) { S.med.lockT = Math.max(0, S.med.lockT - dt); if (S.med.lockT === 0) changed = true; }
    if (changed) { paintOverlay(); paintInst(); }
  }
  function tickMed(dt) {
    var p = S.med;
    if (p.sub !== 'draw' || p.lockT > 0) return;
    if (p.ml >= DRAW_LO && p.ml <= DRAW_HI) {
      p.holdT = (p.holdT || 0) + dt;
      if (p.holdT >= 0.35) finishDraw();
    } else p.holdT = 0;
  }
  function finishDraw() {
    var p = S.med; if (p.sub !== 'draw') return;
    p.ml = DOSE_ML; p.holdT = 0; p.sub = 'swap'; p.bubbles = 3; p.lockT = SUB_LOCK; S.drag = null; fx('syringe_pull');
    toast('0.10 mL 정확히 흡입 ✓ — 필터 니들을 일반 주사바늘(ID)로 교체하세요', 'ok');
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
    var inj = S.inj; if (!inj || !inj.done) return;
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
    var f = document.querySelector('.id-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.id-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('id-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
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
    var h = '<div class="id-cover" id="id-hyg-cover"><div class="id-hygcard">' +
      '<div class="id-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="id-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="id-hyg-body">' +
        '<div class="id-hyg-frame" id="id-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
          '<svg class="id-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="id-hyg-img" id="id-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="id-hyg-ring" id="id-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="id-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="id-hyg-step">' + methodName + '</div><div class="id-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="id-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="id-hyg-cta"><button type="button" data-act="id-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="id-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="id-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="id-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="id-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="id-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="id-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, v = S.vitals, rx = S.rx;
    return '<div class="id-emr" id="id-emr"><div class="id-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="id-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="id-emr-sec"><div class="h">대상자</div>' +
        '<div class="id-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="id-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="id-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="id-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="id-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="id-emr-row"><span>알레르기</span><b>' + esc(p.allergy || '없음') + '</b></div></div>' +
      '<div class="id-emr-sec"><div class="h">활력징후</div><div class="id-emr-vitals">' +
        '<span><em>BP</em>' + esc(v.bp) + '</span><span><em>HR</em>' + esc(v.hr) + '</span><span><em>RR</em>' + esc(v.rr) + '</span><span><em>BT</em>' + esc(v.bt) + '℃</span><span><em>SpO₂</em>' + esc(v.spo2) + '%</span></div></div>' +
      '<div class="id-emr-sec"><div class="h">처방 (약물 · 용량 · 경로 · 시간)</div>' +
        '<div class="id-emr-rx">' + esc(S.rxText) + '</div>' +
        '<div class="id-emr-row" style="margin-top:4px;"><span>약물·용량</span><b>' + esc(rx.drug) + ' · ' + esc(rx.dose) + '</b></div>' +
        '<div class="id-emr-row"><span>투여 경로</span><b>ID (피내) · 전완 내측면</b></div>' +
        '<div class="id-emr-row"><span>투여 시간</span><b>' + esc(rx.time) + '</b></div>' +
        '<div class="id-emr-row"><span>주사 방법</span><b>사면 위 · 5~15° · 진피층 · 5~6 mm 수포</b></div>' +
        '<div class="id-emr-row"><span>판독</span><b>15분 후 판독 — 양성 시 보고·투약 보류</b></div></div>' +
      '</div>';
  }
  function recordHTML() {
    var r = S.record, p = S.patient, rx = S.rx;
    var doneN = r.checks.filter(Boolean).length;
    var angTxt = Math.round(S.punc.angle) + '° · ' + S.punc.depth.toFixed(1) + ' mm 진피';
    var penTxt = '문지르지 않음 · 볼펜 원 표시' + (S.wd && S.wd.labeled ? ' (' + S.wd.drug + ' ' + S.wd.time + ')' : '');
    var h = '<div class="id-cover" id="id-rec-cover"><div class="id-record">' +
      '<div class="id-rec-hd"><b>🗒 간호기록지 · 피내주사(AST)</b><span class="stamp">' + stampText() + '</span><button type="button" class="x id-hyg-hd x" data-act="id-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;">×</button></div>' +
      '<div class="id-rec-body">' +
        '<div class="id-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="id-rec-sec"><div class="lb">수행 기록 <em>자동 기록값을 확인하세요</em></div><div class="id-rec-grid">' +
          '<div class="id-rec-field"><span>약물</span><b>' + esc(rx.drug) + ' 0.1 mL (ID)</b></div>' +
          '<div class="id-rec-field"><span>주사 부위</span><b>전완 내측 중앙</b></div>' +
          '<div class="id-rec-field"><span>천자</span><b>' + angTxt + '</b></div>' +
          '<div class="id-rec-field"><span>수포</span><b>5~6 mm · 흡인 생략</b></div>' +
          '<div class="id-rec-field"><span>발침·마킹</span><b>' + esc(penTxt) + '</b></div>' +
          '<div class="id-rec-field"><span>판독 (15분)</span><b>양성 — 팽진 ' + WHEAL_MM.toFixed(1) + ' mm · 발적 ' + FLARE_MM.toFixed(1) + ' mm</b></div>' +
          '<div class="id-rec-field"><span>조치</span><b>의사 보고 · 투약 보류</b></div>' +
          '<div class="id-rec-field"><span>폐기물</span><b>바늘→손상성 · 소독솜→의료폐기물</b></div>' +
        '</div></div>' +
        '<div class="id-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RECORD_CHECKS.length + '</em></div><div class="id-rec-checks">';
    RECORD_CHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="id-rec-check' + (on ? ' on' : '') + '" data-act="id-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="id-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="id-rec-resps">';
    RECORD_RESPS.forEach(function (t) { h += '<button type="button" class="id-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="id-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="id-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="id-rec-note" id="id-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="id-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="id-rec-submit"' + (doneN === RECORD_CHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var h = '<div class="id-cover" id="id-res-cover"><div class="id-result">' +
      '<div class="id-res-top">' +
        '<div class="id-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="id-res-title"><div class="k">핵심기본간호술 4.1판 · 평가항목 5</div><h2>05 피내주사 (AST 피부반응검사)</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="id-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="id-res-body">' +
        '<div class="id-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="id-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="id-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="id-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="id-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="id-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      (window.NS_CLINICAL_TIPS ? NS_CLINICAL_TIPS.simResultHTML(5) : '') +
      '<div class="id-res-ft"><button type="button" class="retry" data-act="id-retry">다시 연습하기</button><button type="button" class="exit" data-act="id-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="id-cover id-exitcover" id="id-exitcover"><div class="id-exitcard" role="dialog" aria-modal="true" aria-labelledby="id-exit-title">' +
      '<div class="id-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="id-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="id-exit-actions"><button type="button" class="stay" data-act="id-exit-stay">계속 연습</button><button type="button" class="leave" data-act="id-exit-leave">나가기</button></div>' +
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
    var __hi = M.refs.fx.querySelector('#id-hyg-img');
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
    if (id === 'med') { S.med = newMed(); }
    if (id === 'site') { S.site = { pick: null }; }
    if (id === 'dis') { S.dis = newDis(); S.dis.phase = 'scrub'; }
    if (id === 'skinfix') { S.punc.fixed = false; S.skf = { hold: 0 }; }
    if (id === 'puncture') { S.punc = { angle: 10, depth: 0, sub: 'insert', fixed: true, done: false }; }
    if (id === 'inject') { S.punc.sub = 'done'; S.punc.done = true; S.punc.fixed = true; S.inj = newInj(); }
    if (id === 'withdraw') { S.punc.sub = 'done'; S.punc.done = true; S.punc.fixed = true; S.inj.left = 0; S.inj.done = true; S.inj.injected = 100; S.inj.phase = 'done'; S.wd = newWd(); }
    if (id === 'read') { S.read = newRead(); }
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(5, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(),
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: STEPS[k].tag, ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(5, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__ID2_SESSION = { key: window.__ID2_SESSION.key, S: S };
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
    M.homeBtn = M.root.querySelector('.id-home');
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
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'id-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
  function toolKind(key) { var id = STEPS[curStepIdx()].id; if (TOOLS[id]) { for (var k = 0; k < TOOLS[id].length; k++) if (TOOLS[id][k].key === key) return TOOLS[id][k].kind; } return trayList(key); }
  function toolName(key) { var id = STEPS[curStepIdx()].id; if (TOOLS[id]) { for (var k = 0; k < TOOLS[id].length; k++) if (TOOLS[id][k].key === key) return TOOLS[id][k].name; } return key; }
  function nudgeTray(key) {
    if (!M || !M.root) return;
    var el = M.root.querySelector(".id-tray-item[data-tool='" + key + "']");
    if (!el) return;
    el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge');
    setTimeout(function () { if (el && el.classList) el.classList.remove('nudge'); }, 680);
  }

  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'id-hyg-cover') { closeHyg(); return; }
    if (t.id === 'id-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.id-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.id-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#id-fx')) return;
    if (S.complete && t.closest && t.closest('#id-frame')) {
      var cid0 = STEPS[curStepIdx()].id;
      if (cid0 === 'dis') toast('아직 자연 건조 중이에요 — ' + Math.max(1, Math.ceil(S.complete.t)) + '초만 기다려 주세요', 'info');
      return;
    }
    var i = curStepIdx(), id = STEPS[i].id;
    /* 10/11 판독 캘리퍼 손잡이 */
    if (t.closest && t.closest('.id-calh')) {
      if (id === 'read' && (S.read.sub === 'wheal' || S.read.sub === 'flare')) {
        S.drag = { mode: 'cal', side: t.closest('.id-calh').getAttribute('data-side') };
        try { e.preventDefault(); } catch (erC) {}
      }
      return;
    }
    /* 3/11 앰플 입구로 주사기 끌어 꽂기 */
    if (id === 'med' && S.med.sub === 'insert' && t.closest && t.closest('.id-insguide')) {
      S.drag = { mode: 'ins', x0: e.clientX, y0: e.clientY, tx0: S.med.tipX, ty0: S.med.tipY };
      try { e.preventDefault(); } catch (erIns) {}
      return;
    }
    /* 3/11·8/11 피스톤 손잡이 직접 드래그 */
    if (t.closest && t.closest('.id-knob')) {
      if (id === 'med' && S.med.sub === 'draw' && S.med.inserted && S.med.lockT <= 0) S.drag = { mode: 'draw', x0: e.clientX, y0: e.clientY, ml0: S.med.ml };
      else if (id === 'inject' && S.inj && !S.inj.done && S.inj.phase === 'inject') { S.inj.fastAt = 0; S.drag = { mode: 'inj', x0: e.clientX, y0: e.clientY, u0: S.inj.left, t0: performance.now() }; }
      try { e.preventDefault(); } catch (er2) {}
      return;
    }
    /* 9/11 주사기 발침 가이드 */
    if (id === 'withdraw' && !S.wd.out && t.closest && t.closest('.id-hubguide')) {
      S.drag = { mode: 'pull', x0: e.clientX, y0: e.clientY, p0: S.wd.pull, moved: 0 };
      try { e.preventDefault(); } catch (er3) {}
      return;
    }
    if (t.closest && t.closest('[data-act]')) {
      var tapEl = t.closest('[data-act]');
      if (S && e.pointerType && e.pointerType !== 'mouse') S._tapAct = { el: tapEl, x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
      return;
    }
    var trIt = t.closest && t.closest('.id-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key = trIt.getAttribute('data-tool');
      if (key === 'item' || !key) return;
      if (toolDone(key)) return;
      S.drag = { mode: 'tray', key: key, x0: e.clientX, y0: e.clientY, moved: false, kind: toolKind(key) };
      return;
    }
    if (!t.closest || !t.closest('#id-frame')) return;
    var uv = uvFromClient(e.clientX, e.clientY); if (!uv) return;
    if (id === 'prep' || id === 'verify' || id === 'med' || id === 'site' || id === 'inject' || id === 'read') return;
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
      if (t.closest && t.closest('.id-card')) return;
      S.drag = { mode: 'pad', x0: e.clientX, y0: e.clientY, a0: S.punc.angle, m0: S.punc.depth, told: false, told2: false };
      return;
    }
    if (id === 'withdraw') {
      var wd = S.wd;
      if (!wd.out) {
        var hubStg = hubStagePoint();
        if (Math.hypot(uv.u * FW - hubStg.x, uv.v * FH - hubStg.y) < 92) S.drag = { mode: 'pull', x0: e.clientX, y0: e.clientY, p0: wd.pull, moved: 0 };
        else toast('주사기 허브(점선 원)를 잡고 왼쪽(←)으로 끌어 빼세요', 'info');
        return;
      }
      if (wd.labeled) return;
      if (S.armed === 'pen') {
        if (wd.penDone) return;
        S.drag = { mode: 'pen' }; penAt(uv); return;
      }
      if (Math.hypot(uv.u * FW - SITE.x, uv.v * FH - SITE.y) < 66) {
        if (!S._once['wd-press']) addErr('skill', '수포를 누르거나 문지르면 터지거나 약물 흡수가 방해돼요 — 수포는 건드리지 마세요', 'wd-press', 2);
        else toast('수포는 누르거나 문지르지 마세요!', 'info');
      } else { toast('먼저 오른쪽에서 볼펜을 선택하세요', 'info'); nudgeTray('pen'); }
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
    if (d.mode === 'cal') {
      if (!uv) return;
      var cx0 = clamp(uv.u * FW, SITE.x - 150, SITE.x + 150);
      if (d.side === 'l') S.read.lx = Math.min(cx0, S.read.rx - 4);
      else S.read.rx = Math.max(cx0, S.read.lx + 4);
      updateReadHandles();
      return;
    }
    if (d.mode === 'ins') {
      var fI = frameBox(); if (!fI) return;
      var ksI = FH / fI.h;
      var nx = clamp(d.tx0 + (e.clientX - d.x0) * ksI, 40, 940);
      var ny = clamp(d.ty0 + (e.clientY - d.y0) * ksI, 60, 545);
      if (Math.abs(nx - S.med.tipX) > 0.2 || Math.abs(ny - S.med.tipY) > 0.2) { S.med.tipX = nx; S.med.tipY = ny; updateLive(); }
      return;
    }
    if (d.mode === 'draw' || d.mode === 'inj') {
      var f0 = frameBox(); if (!f0) return;
      var ksc = FH / f0.h;
      var dy = e.clientY - d.y0;
      if (d.mode === 'draw') {
        /* 뒤집힌 주사기(바늘 위) — 피스톤을 아래로 당기면 흡입 */
        var dv = dy * ksc;
        var mlN = clamp(d.ml0 + dv / DRAW_ML_PX, 0, SYR.maxMl);
        if (Math.abs(mlN - S.med.ml) > 0.0004) { S.med.ml = Math.round(mlN * 1000) / 1000; updateLive(); if (performance.now() - (S.med._fxT || 0) > 260) { S.med._fxT = performance.now(); fx('syringe_pull'); } }
        return;
      }
      if (d.mode === 'inj') {
        /* v2.9.0 — 천자 각도(θ)로 회전한 주사기 축 방향 내적(dot product): 5~15° 어느 각도든 축을 따라 밀면 전진 */
        var angP = (S.punc && S.punc.angle != null) ? S.punc.angle : 10;
        var rotP = (angP - 90) * Math.PI / 180;
        var axP = -Math.sin(rotP), ayP = Math.cos(rotP);   /* 플런저 → 바늘 끝(주입) 방향 */
        var along = ((e.clientX - d.x0) * axP + (e.clientY - d.y0) * ayP) * ksc;
        var leftN = clamp(d.u0 - along / (INJ_SPAN / DOSE_ML), 0, DOSE_ML);
        var nowT = performance.now();
        var dtAll = (nowT - d.t0) / 1000;
        if (dtAll > 0.08) {
          /* 평균 주입 속도(처음 누른 뒤 경과 시간 기준) — 이벤트 묶임에 흔들리지 않게 */
          var rate = (d.u0 - leftN) / dtAll;
          S.inj.rate = Math.round(rate * 1000) / 1000; S.inj.dtS = Math.round(dtAll * 1000) / 1000;
          if (rate > INJ_MAX_RATE && d.u0 - leftN > 0.002) {
            S.inj.fastAt = nowT;
            if (!S._once['inj-fast']) addErr('skill', '너무 빨리 밀면 통증과 수포가 터질 수 있어요 — 천천히 주입하세요', 'inj-fast', 2);
            else if (nowT - (S._injToastAt || 0) > 1600) { S._injToastAt = nowT; toast('천천히! 너무 빨리 밀면 통증이 심해요', 'warn'); }
            updateLive();
          }
        }
        if (Math.abs(leftN - S.inj.left) > 0.0004) {
          if (performance.now() - (S.inj._fxT || 0) > 240) { S.inj._fxT = performance.now(); fx('syringe_push'); }
          S.inj.left = Math.round(leftN * 10000) / 10000;
          S.inj.injected = Math.round((DOSE_ML - S.inj.left) / DOSE_ML * 100);
          updateLive();
        }
        if (S.inj.left <= 0.0005 && !S.inj.done) {
          S.inj.left = 0; S.inj.injected = 100; S.inj.done = true; S.inj.phase = 'done'; S.drag = null; fx('syringe_push');
          toast('0.1 mL 전량 주입 완료 ✓ — 5~6 mm 수포가 형성됐어요', 'ok');
          completeStep('약물 0.1 mL 천천히 주입 완료 — 수포 5~6 mm');
          paintOverlay(); updateLive();
        }
        return;
      }
    }
    if (d.mode === 'pull') {
      d.moved = Math.hypot(e.clientX - d.x0, e.clientY - d.y0);
      var f1 = frameBox(); if (!f1) return;
      var pl = clamp(d.p0 + (d.x0 - e.clientX) / (0.22 * f1.w), 0, 1);
      if (pl !== S.wd.pull) { S.wd.pull = pl; updateLive(); }
      if (pl >= 1) finishPull();
      return;
    }
    if (d.mode === 'pad') {
      var f = frameBox(); if (!f) return;
      var dyp = d.y0 - e.clientY, dxp = e.clientX - d.x0;
      var a = clamp(d.a0 + dyp * 40 / (0.55 * f.h), 0, 40);
      var mm = clamp(d.m0 + dxp * 6 / (0.32 * f.w), 0, 6);
      puncSet(a, mm, d);
      return;
    }
    if (d.mode === 'finger') { if (uv) { d.cur = [uv.u * FW, uv.v * FH - 24]; } return; }
    if (d.mode === 'scrub') { if (uv) scrubAt(uv); return; }
    if (d.mode === 'pen') { if (uv) penAt(uv); return; }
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
    S.drag = null;
    if (d.mode === 'cal' || d.mode === 'pen' || d.mode === 'scrub') { updateLive(); return; }
    if (d.mode === 'pad') {
      if (S.punc && S.punc.sub === 'insert') {
        if (puncValid()) {
          S.punc.sub = 'done'; S.punc.done = true; fx('drop');
          completeStep('진피층 천자 완료 — ' + Math.round(S.punc.angle) + '° · ' + S.punc.depth.toFixed(1) + ' mm');
        } else if (S.punc.depth > 0.05) {
          if (S.punc.angle > 15) toast('각도가 15°를 넘었어요 — 5~15°로 낮춘 뒤 다시 천자하세요', 'info');
          else if (S.punc.angle < 5) toast('각도가 너무 얕아요 — 5~15°로 맞추세요', 'info');
          else if (S.punc.depth < 3) toast('조금 더 밀어 진피층(3~5 mm)까지 바늘 끝을 넣으세요', 'info');
          else toast('5~15° 범위에서 3~5 mm 진피층에 맞춘 뒤 손을 떼세요', 'info');
        }
      }
      updateLive();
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
      if (Math.hypot(S.med.tipX - AMP_WORK.tipX, S.med.tipY - AMP_WORK.tipY) < 46) doAmpInsert();
      else {
        S.med.tipX = AMP_REST.x; S.med.tipY = AMP_REST.y; updateLive();
        toast('앰플 입구(점선 원)까지 주사기를 끌어 꽂으세요', 'info');
      }
      return;
    }
    if (d.mode === 'draw') {
      var p = S.med;
      if (p.sub === 'draw' && p.ml >= DRAW_LO && p.ml <= DRAW_HI) { finishDraw(); }
      else if (p.sub === 'draw' && p.ml > 0) toast('처방 용량은 0.1 mL예요 — 피스톤을 다시 조절하세요', 'info');
      return;
    }
    if (d.mode === 'inj') {
      if (S.inj && !S.inj.done && S.inj.phase === 'inject' && S.inj.left > 0.001) toast('피스톤을 아래로 끝까지 천천히 밀어 0.1 mL를 주입하세요', 'info');
      return;
    }
    if (d.mode === 'pull') {
      if (!S.wd.out) {
        if ((d.moved || 0) <= 12) { finishPull(); }
        else if (S.wd.pull > 0.05) toast('왼쪽(←) 끝까지 끌어 주사기를 빼세요', 'info');
      }
      return;
    }
    if (d.mode === 'finger') {
      var cur = d.cur || fingerTip();
      var nearF = Math.hypot(cur[0] - PINCH_TARGET[0], cur[1] - PINCH_TARGET[1]) < 46;
      if (nearF && (S.skf.hold || 0) >= PINCH_HOLD - 0.03) {
        S.punc.fixed = true; updateLive(); completeStep('피부 팽팽히 당기기 완료');
      } else if (nearF) { S.skf.hold = 0; toast('피부를 당긴 채 ' + PINCH_HOLD + '초 유지해 주세요', 'info'); updateLive(); }
      else { S.skf.hold = 0; toast('주사 부위 옆(2~3cm) 목표 지점으로 더 가까이 끌어 주세요', 'info'); updateLive(); }
      return;
    }
  }
  function onInputRoot(e) {
    var t = e.target; if (!t) return;
    if (t.id === 'id-rec-note' && S.record) { S.record.note = t.value; return; }
    if (t.id === 'id-pen-time' && S.wd) { S.wd.time = t.value; syncPenBtn(); return; }
    if (t.id === 'id-pen-drug' && S.wd) { S.wd.drug = t.value; syncPenBtn(); return; }
  }
  function syncPenBtn() {
    if (!M || !S || !S.wd) return;
    var btn = M.refs.ov.querySelector("[data-act='id-pen-confirm']");
    if (!btn) return;
    var ok = (S.wd.time || '').trim().length > 0 && (S.wd.drug || '').trim().length > 0;
    btn.disabled = !ok;
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'id-exitcover' || (tgtC.classList && tgtC.classList.contains('id-cover')))) return;
    }
    if (e.target && e.target.id === 'id-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#id-emr') && !e.target.closest("[data-act='id-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#id-emr') && !e.target.closest("[data-act='id-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var trIt = e.target.closest && e.target.closest('.id-tray-item');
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
  function inspectDone() {
    var p = S.med;
    if (p.sub !== 'inspect' || p.lockT > 0) return;
    if (p.inspected.vial && p.inspected.amp) {
      p.lockT = SUB_LOCK; p.sub = 'ampSwab'; p.ampSwabbed = false; p.snapped = false; p.filter = false; p.needleSwapped = false; p.inserted = false;
      p.tipX = AMP_REST.x; p.tipY = AMP_REST.y; p.ml = 0; p.bubbles = 0;
      toast('육안 점검 완료 ✓ — 앰플 목을 소독솜으로 소독하세요', 'ok');
      paintScene(); paintOverlay(); paintTray(); paintInst();
    }
  }
  function handleAct(act, el) {
    var i = curStepIdx(), id = STEPS[i].id;
    if (act === 'id-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'id-exit-stay') { stayInSim(); return; }
    if (act === 'id-exit-leave') { exitToHome(); return; }
    if (act === 'id-count-skip') { skipCountdown(); return; }
    if (S.complete) return;
    if (act === 'id-right') {
      if (id !== 'med' || S.med.sub !== 'rights') return;
      var k = el.getAttribute('data-k'); S.med.checked[k] = !S.med.checked[k]; fx('tap');
      paintOverlay(); paintCta(); return;
    }
    if (act === 'id-rights-done') {
      if (id !== 'med' || S.med.sub !== 'rights') return;
      if (!RIGHT_KEYS.every(function (kk) { return S.med.checked[kk]; })) return;
      S.med.sub = 'inspect';
      toast('5 Rights 확인 ✓ — AST 시약과 생리식염수를 육안 점검하세요', 'ok');
      paintScene(); paintOverlay(); paintInst(); paintTray();
      return;
    }
    if (act === 'id-inspect') {
      if (id !== 'med' || S.med.sub !== 'inspect' || S.med.lockT > 0) return;
      var ik = el.getAttribute('data-k');
      if (S.med.inspected[ik]) return;
      S.med.inspected[ik] = true; fx('tap');
      toast((ik === 'vial' ? 'AST 시약 바이알' : '생리식염수 앰플') + ' 육안 점검 ✓ — 유효기간·상태 이상 없음', 'ok');
      paintOverlay(); paintInst();
      inspectDone();
      return;
    }
    if (act === 'id-med-neck') {
      if (id !== 'med' || S.med.sub !== 'ampSwab') return;
      if (S.armed !== 'swab') { toast('먼저 오른쪽에서 소독솜을 선택하세요', 'info'); nudgeTray('swab'); return; }
      S.med.ampSwabbed = true; S.med.sub = 'snap'; S.armed = null; fx('swab');
      toast('앰플 목 소독 완료 ✓ — 거즈를 선택해 목을 감싸고 꺾어(스냅) 개봉하세요', 'ok');
      paintTray(); paintOverlay(); paintInst(); return;
    }
    if (act === 'id-med-snap') {
      if (id !== 'med' || S.med.sub !== 'snap') return;
      if (S.armed !== 'gauze') { toast('먼저 오른쪽에서 거즈를 선택하세요', 'info'); nudgeTray('gauze'); return; }
      S.med.snapped = true; S.med.sub = 'filter'; S.armed = null; fx('snap');
      toast('앰플 목 꺾기(스냅) 완료 ✓ — 유리 파편이 생길 수 있어 필터 니들을 장착하세요', 'ok');
      paintScene(); paintTray(); paintOverlay(); paintInst(); return;
    }
    if (act === 'id-med-filter') {
      if (id !== 'med' || S.med.sub !== 'filter' || S.med.lockT > 0) return;
      S.med.filter = true; S.med.sub = 'insert'; S.med.tipX = AMP_REST.x; S.med.tipY = AMP_REST.y; S.med.inserted = false; S.med.ml = 0; fx('click_sharp');
      toast('필터 니들 장착 ✓ — 주사기를 끌어 앰플 입구에 꽂으세요', 'ok');
      paintScene(); paintOverlay(); paintTray(); paintInst(); updateLive(); return;
    }
    if (act === 'id-ins-tap') {
      if (id !== 'med' || S.med.sub !== 'insert') return;
      doAmpInsert(); return;
    }
    if (act === 'id-med-swap') {
      if (id !== 'med' || S.med.sub !== 'swap' || S.med.lockT > 0) return;
      S.med.needleSwapped = true; S.med.sub = 'bubble'; S.med.bubbles = 3; S.armed = null; fx('click_sharp');
      toast('일반 주사바늘(ID) 교체 ✓ — 주사기 벽을 톡톡 두드려 기포를 제거하세요', 'ok');
      paintScene(); paintOverlay(); paintTray(); paintInst(); updateLive(); return;
    }
    if (act === 'id-bubble-tap') {
      if (id !== 'med' || S.med.sub !== 'bubble' || S.med.lockT > 0) return;
      S.med.bubbles = Math.max(0, S.med.bubbles - 1); fx('tap');
      updateLive();
      if (S.med.bubbles > 0) toast('톡! 기포 ' + S.med.bubbles + '개 남음', 'info');
      if (S.med.bubbles === 0) { completeStep('약물 흡입·필터 니들 교체·기포 제거 완료'); paintOverlay(); }
      else paintOverlay();
      return;
    }
    if (act === 'id-hyg') { openHyg(i === 10 ? 'final' : 'main', el.getAttribute('data-m')); return; }
    if (act === 'id-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'id-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'id-hyg-close') { closeHyg(); return; }
    if (act === 'id-hyg-start') { hygStart(); return; }
    if (act === 'id-match') {
      if (id !== 'verify' || S.verify.sub !== 'verify') return;
      var mk = el.getAttribute('data-k'); S.verify.matched[mk] = !S.verify.matched[mk]; fx('tap');
      if (S.verify.matched[mk]) toast('입원팔찌 ↔ EMR 대조 일치 ✓', 'ok');
      paintOverlay(); paintCta(); return;
    }
    if (act === 'id-explain') { if (id !== 'verify' || S.verify.sub !== 'verify') return; S.verify.explained = !S.verify.explained; fx('tap'); paintOverlay(); paintCta(); return; }
    if (act === 'id-prep-done') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      if (S.prep.sel.length < okN) return;
      completeStep('물품 준비 완료'); return;
    }
    if (act === 'id-verify-done') {
      if (id !== 'verify' || S.verify.sub !== 'verify') return;
      var v = S.verify;
      if (!(v.matched.name && v.matched.reg && v.matched.birth && v.explained)) return;
      if (S.hyg.count < 1) { addErr('hygiene', '환자 접촉 전 손위생을 먼저 수행하세요', 'verify-hyg'); return; }
      completeStep('대상자 확인·설명 완료'); return;
    }
    if (act === 'id-site-var') { if (id !== 'site') return; addErr('site', '정맥류(굵고 꼬인 혈관) 부위는 피해야 해요 — 전완 내측 중앙부를 고르세요', 'site-var', 2); return; }
    if (act === 'id-site-hair') { if (id !== 'site') return; addErr('site', '털이 많은 부위는 소독·관찰이 어려워 피해야 해요 — 전완 내측 중앙부를 고르세요', 'site-hair', 2); return; }
    if (act === 'id-site-vein') { if (id !== 'site') return; addErr('site', '굵은 혈관 위는 출혈·흡수 위험이 있어 피해야 해요 — 전완 내측 중앙부를 고르세요', 'site-vein', 2); return; }
    if (act === 'id-site-scar') { if (id !== 'site') return; addErr('site', '흉터 부위는 피부가 두껍고 흡수가 불규칙해 피해야 해요 — 전완 내측 중앙부를 고르세요', 'site-scar', 2); return; }
    if (act === 'id-site-safe') {
      if (id !== 'site') return;
      S.site.pick = 'safe'; fx('tap'); toast('전완 내측 중앙부 선정 ✓ — 흉터·혈관·털·정맥류를 피했어요', 'ok');
      completeStep('전완 내측 중앙부 주사 부위 선정 완료'); return;
    }
    if (act === 'id-pull-tap') {
      if (id !== 'withdraw' || S.wd.out) return;
      finishPull(); return;
    }
    if (act === 'id-pen-confirm') {
      if (id !== 'withdraw' || !S.wd.out || !S.wd.penDone || S.wd.labeled) return;
      var tm = (S.wd.time || '').trim(), dr = (S.wd.drug || '').trim();
      if (!tm || !dr) { toast('시각과 약물명을 모두 입력하세요', 'info'); return; }
      S.wd.time = tm; S.wd.drug = dr; S.wd.labeled = true;
      completeStep('발침·수포 마킹·약물명 기재 완료'); paintOverlay(); paintInst(); return;
    }
    if (act === 'id-read-confirm') {
      if (id !== 'read') return;
      var r = S.read; if (r.sub !== 'wheal' && r.sub !== 'flare') return;
      var mm = Math.abs(r.rx - r.lx) / MM_PX;
      var truth = r.sub === 'wheal' ? WHEAL_MM : FLARE_MM;
      if (Math.abs(mm - truth) > READ_TOL) { toast((r.sub === 'wheal' ? '팽진' : '발적') + '의 양쪽 끝에 손잡이를 맞춰 다시 측정하세요', 'info'); return; }
      if (r.sub === 'wheal') {
        r.whealMm = Math.round(mm * 10) / 10; r.sub = 'flare'; r.lx = SITE.x - 24; r.rx = SITE.x + 24; fx('tap');
        toast('팽진 ' + r.whealMm.toFixed(1) + ' mm 측정 ✓ — 이제 발적을 측정하세요', 'ok');
      } else {
        r.flareMm = Math.round(mm * 10) / 10; r.sub = 'judge'; fx('tap');
        toast('발적 ' + r.flareMm.toFixed(1) + ' mm 측정 ✓ — 양성/음성을 판정하세요', 'ok');
      }
      paintOverlay(); paintInst(); updateLive(); return;
    }
    if (act === 'id-judge') {
      if (id !== 'read' || S.read.sub !== 'judge') return;
      if (el.getAttribute('data-v') === 'neg') {
        addErr('read', '양성 기준(팽진 ≥ 10 mm 또는 발적 ≥ 15 mm)에 해당해요 — 측정값을 다시 확인하세요', 'read-neg', 2);
        return;
      }
      S.read.judge = '양성'; S.read.sub = 'report'; fx('tap'); paintOverlay(); paintInst(); return;
    }
    if (act === 'id-report-done') {
      if (id !== 'read' || S.read.sub !== 'report') return;
      S.read.sub = 'done'; completeStep('피부반응 양성 판독 — 의사 보고·투약 보류'); paintOverlay(); paintInst(); return;
    }
    if (act === 'id-final-hyg') { openHyg('final', 'gel'); return; }
    if (act === 'id-open-record') { fx('tap'); openRecord(); return; }
    if (act === 'id-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'id-rec-check') {
      var ci = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.id-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci] = !S.record.checks[ci]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.id-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'id-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.id-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.id-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'id-rec-submit') {
      var doneN = S.record.checks.filter(Boolean).length;
      if (doneN < RECORD_CHECKS.length || !S.record.resp) return;
      finish(); return;
    }
    if (act === 'id-retry') { retry(); return; }
    if (act === 'id-exit') { exitToHome(); return; }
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
  function penAt(uv) {
    var wd = S.wd; if (!wd || !wd.out || wd.penDone || S.armed !== 'pen') return;
    var px = uv.u * FW, py = uv.v * FH, nowT = performance.now();
    for (var k = 0; k < 32; k++) {
      if (wd.cells[k]) continue;
      var ang = (k % 16) / 16 * Math.PI * 2, ring = k < 16 ? MARK_R1 : MARK_R2;
      var x = SITE.x + Math.cos(ang) * ring, y = SITE.y + Math.sin(ang) * ring;
      if (Math.hypot(px - x, py - y) < MARK_HIT) {
        if (nowT - (wd.cellT[k] || 0) > 90) { wd.cells[k] = 1; wd.cellT[k] = nowT; }
      }
    }
    var n = 0; for (var k2 = 0; k2 < 32; k2++) if (wd.cells[k2]) n++;
    wd.cov = n / 32;
    if (wd.cov >= 0.88) {
      wd.penDone = true; S.drag = null; fx('tap');
      toast('수포 둘레 마킹 완료 ✓ — 시각과 약물명을 기재하세요', 'ok');
      paintOverlay(); paintInst();
    }
  }
  function puncTipY(a, mm) { return INSET.y0 + Math.sin(clamp(a, 0, 40) * Math.PI / 180) * clamp(mm, 0, 6) * INSET.MM_PX; }
  function puncValid() {
    if (!S || !S.punc) return false;
    var p = S.punc; var ty = puncTipY(p.angle, p.depth);
    return p.angle >= 5 && p.angle <= 15 && p.depth >= 3 && p.depth <= 5 && ty >= LAY.epi && ty <= LAY.derm;
  }
  function puncSet(a, mm, d) {
    var p = S.punc; if (p.sub !== 'insert') return;
    a = clamp(a, 0, 40);
    mm = clamp(mm, 0, 6);
    var rad = a * Math.PI / 180, sn = Math.sin(rad);
    if (a > 15 && mm > 0.4) {
      /* 15° 초과 → 피하조직 침범 방지: 진피 하단(LAY.derm)까지만 허용하고 감점 */
      var maxMm = Math.max(0, (LAY.derm - INSET.y0) / (sn * INSET.MM_PX));
      if (mm > maxMm) mm = maxMm;
      if (d && !d.told) { d.told = true; toast('각도가 15°를 넘어 피하조직까지 들어가요 — 5~15°로 낮추세요', 'warn'); }
      addErr('skill', '피내주사 각도(5~15°)를 넘어 피하조직까지 찔렀어요 — 15° 초과는 감점', 'p-deep', 3);
    }
    p.angle = Math.round(a * 10) / 10; p.depth = Math.round(mm * 100) / 100;
    updateLive();
  }
  function finishPull() {
    if (!S || S.wd.out) return;
    S.wd.out = true; S.wd.pull = 1; S.wd.down = false; S.armed = null; S.drag = null; fx('tap');
    toast('발침 완료 ✓ — 수포를 누르지 말고 오른쪽에서 볼펜을 선택해 둘레를 표시하세요', 'ok');
    paintScene(); paintOverlay(); paintTray(); paintInst(); updateLive();
  }
  function doAmpInsert() {
    var p = S && S.med; if (!p || p.sub !== 'insert') return;
    p.tipX = AMP_WORK.tipX; p.tipY = AMP_WORK.tipY; p.inserted = true; p.sub = 'draw'; p.ml = 0; p.holdT = 0; S.drag = null; S.armed = null; fx('drop');
    toast('주사기 바늘을 앰플 입구에 꽂음 ✓ — 피스톤을 아래로 당겨 0.1 mL를 흡입하세요', 'ok');
    paintScene(); paintOverlay(); paintTray(); paintInst(); updateLive();
  }
  function dropAt(uv, key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'med') {
      if (key === 'swab' && S.med.sub === 'ampSwab') { S.armed = 'swab'; fx('swab'); toast('소독솜을 잡았어요 — 앰플 목을 눌러 소독하세요', 'info'); paintTray(); paintOverlay(); }
      else if (key === 'gauze' && S.med.sub === 'snap') { S.armed = 'gauze'; toast('거즈를 잡았어요 — 앰플 목을 눌러 꺾어(스냅) 개봉하세요', 'info'); paintTray(); paintOverlay(); }
      return;
    }
    if (id === 'dis') {
      if (key === 'swab') {
        if (S.dis.phase === 'dry') { toast('자연 건조 중… 문지르지 마세요', 'info'); return; }
        S.armed = 'swab'; fx('swab');
        toast('소독솜을 잡았어요 — 피부 위를 눌러 원형으로 소독하세요', 'info');
        paintTray(); paintInst(); paintOverlay();
      }
      return;
    }
    if (id === 'withdraw') {
      if (key === 'pen') {
        if (!S.wd.out) { toast('먼저 주사기 허브를 잡고 왼쪽(←)으로 끌어 빼세요', 'info'); return; }
        S.armed = 'pen';
        toast('볼펜을 잡았어요 — 수포 둘레를 따라 원을 그리세요', 'info');
        paintTray(); paintInst(); paintOverlay();
      }
      return;
    }
    if (id === 'record') {
      var w = S.waste; if (w.sorted[key]) return;
      var inSharps = uv.u < 0.37 && uv.v > 0.17;
      var inMedical = uv.u > 0.62 && uv.u < 0.97 && uv.v > 0.17;
      if (!inSharps && !inMedical) { toast('폐기물함 위로 끌어다 놓으세요', 'info'); return; }
      var expectSharps = (key === 'needle');
      if ((expectSharps && inSharps) || (!expectSharps && inMedical)) {
        w.sorted[key] = true; S.armed = null; fx('waste');
        toast(toolName(key) + ' → ' + (inSharps ? '손상성 폐기물함' : '의료폐기물함') + ' ✓', 'ok');
        var all = w.sorted.needle && w.sorted.swab;
        if (all) { w.done = true; toast('분리배출 완료 — 마무리 손위생을 수행하세요', 'ok'); }
        paintScene(); paintOverlay(); paintTray(); paintCta(); paintInst();
      } else {
        addErr('waste', expectSharps ? '주사기·바늘은 손상성 폐기물함에(뚜껑 X) 버리세요' : '소독솜은 의료폐기물함에 버리세요', 'waste-' + key, 2);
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
      engine: 'idsim2', version: VERSION, id: 5, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: STEPS[i].tag,
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hyg.count > 0, count: S.hyg.count, open: hyAct.open, phase: hyAct.phase, step: hyAct.step, prog: hyAct.prog, moved: hyAct.moved || 0, need: hyAct.need || 0, method: hyAct.method || S.hyg.method || null, mode: S._hygMode || null },
      hyg2: { done: S.hyg2.done },
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      verify: { matched: Object.assign({}, S.verify.matched), explained: S.verify.explained, sub: S.verify.sub },
      med: { sub: S.med.sub, checked: Object.assign({}, S.med.checked), inspected: Object.assign({}, S.med.inspected), ampSwabbed: !!S.med.ampSwabbed, snapped: !!S.med.snapped, filter: !!S.med.filter, needleSwapped: !!S.med.needleSwapped, inserted: !!S.med.inserted, tipX: Math.round(S.med.tipX * 10) / 10, tipY: Math.round(S.med.tipY * 10) / 10, ml: S.med.ml, bubbles: S.med.bubbles, lockT: S.med.lockT || 0, holdT: S.med.holdT || 0 },
      site: { pick: S.site.pick },
      dis: { cov: S.dis.cov, phase: S.dis.phase, done: S.dis.done, dryT: S.dis.dryT },
      skf: { hold: S.skf ? (S.skf.hold || 0) : 0 },
      punc: { angle: S.punc.angle, depth: S.punc.depth, sub: S.punc.sub, fixed: S.punc.fixed, done: S.punc.done, tipY: Math.round(puncTipY(S.punc.angle, S.punc.depth) * 10) / 10 },
      inj: { ml: S.inj.ml, left: S.inj.left, injected: S.inj.injected, done: !!S.inj.done, phase: S.inj.phase, rate: S.inj.rate || 0, dtS: S.inj.dtS || 0 },
      wd: { out: !!(S.wd && S.wd.out), pull: S.wd ? S.wd.pull : 0, rubWarned: !!(S.wd && S.wd.rubWarned), penDone: !!(S.wd && S.wd.penDone), cov: S.wd ? (S.wd.cov || 0) : 0, time: S.wd ? S.wd.time : '', drug: S.wd ? S.wd.drug : '', labeled: !!(S.wd && S.wd.labeled) },
      read: { sub: S.read.sub, lx: S.read.lx, rx: S.read.rx, whealMm: S.read.whealMm, flareMm: S.read.flareMm, judge: S.read.judge },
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
    S.med = newMed(); S.site = { pick: null }; S.dis = newDis(); S.skf = { hold: 0 };
    S.punc = { angle: 10, depth: 0, sub: 'insert', fixed: false, done: false };
    S.inj = newInj(); S.wd = newWd(); S.read = newRead(); S.waste = newWaste(); S.record = newRecord();
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.phase = 'prep'; S.stepIdx = 0; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < 10) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    S.phase = 'run';
    if (i >= 2) {
      S.hyg.count = 1; S.verify.matched = { name: true, reg: true, birth: true }; S.verify.explained = true;
    }
    if (i >= 3) { S.med = { sub: 'done', checked: { pt: true, drug: true, dose: true, route: true, time: true }, inspected: { vial: true, amp: true }, ampSwabbed: true, snapped: true, filter: false, needleSwapped: true, inserted: true, tipX: AMP_WORK.tipX, tipY: AMP_WORK.tipY, ml: DOSE_ML, bubbles: 0, lockT: 0, holdT: 0 }; }
    if (i >= 4) {
      S.site.pick = 'safe';
      S.dis = { cov: 1, phase: 'done', cells: {}, cellT: {}, dryT: 0, done: true, cur: null };
      for (var k2 = 0; k2 < 32; k2++) S.dis.cells[k2] = 2;
    }
    if (i >= 5) S.skf.hold = PINCH_HOLD;
    if (i >= 6) { S.punc = { angle: 10, depth: 4, sub: 'done', fixed: true, done: true }; }
    if (i >= 7) { S.inj = { ml: DOSE_ML, left: 0, injected: 100, done: true, phase: 'done', fastAt: 0, rate: 0, dtS: 0 }; }
    if (i >= 8) { S.wd = { out: true, pull: 1, down: false, rubWarned: false, cells: {}, cellT: {}, cov: 1, penDone: true, time: '14:30', drug: 'PPD', labeled: true }; }
    if (i >= 9) { S.read = { sub: 'done', lx: SITE.x - 40, rx: SITE.x + 40, whealMm: WHEAL_MM, flareMm: FLARE_MM, judge: '양성' }; }
    enterStep(i);
    paintAll();
  }

  window.NS_IDSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 5; } catch (e) { return true; }
    },
    active: function () { return !!M && !M.dead; },
    mount: mount, unmount: unmount,
    debugInfo: debugInfo, jump: jump,
    api: { state: function () { return S; }, open: function (mode) { openHyg(mode || 'main', 'gel'); }, finishToRecord: function () { if (!S || S.done) return; S.waste.sorted = { needle: true, swab: true }; S.waste.done = true; S.hyg2.done = true; if (S.read) { S.read.sub = 'done'; S.read.whealMm = WHEAL_MM; S.read.flareMm = FLARE_MM; S.read.judge = '양성'; } paintAll(); openRecord(); } }
  };
})();
