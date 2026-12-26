/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.37.0 — 01번 활력징후 측정 「2D 벡터 황금 엔진」(NS_VSSIM)
   ─ 02번 경구투약(v2.10.x)·06 정맥수액·03 근육주사·04 피하주사·05 피내주사와 동일한 화풍·HUD·11단계 흐름·페이싱.
   ─ 상단 1줄 HUD · 11단계 진행 바 · 1줄 안내 바(우측 인라인 CTA)
   ─ 1) 물품 준비 → 2) 손위생·입원팔찌↔EMR 대조·안정 확인·설명
      → 3) 액와 체온 측정(전원 → 소독솜 → 탐침 덮개 → 겨드랑이 중앙 삽입 → 3초 지지 → 판독)
      → 4) 요골동맥 맥박 측정(검지·중지 촉진, 엄지 금지 → 1분 측정 → 분당 맥박수 입력)
      → 5) 호흡수 측정(맥박 짚은 척 흉곽 관찰, “호흡 잴게요” 금지 → 30초 관찰 ×2 입력)
      → 6) 혈압 커프 착용(소매 걷고 팔 노출 → 상완동맥 촉진 → 팔오금 2~3cm 위 드래그 → 손가락 1개 여유)
      → 7) 청진기 소독(귀꽂이·판) & 상완동맥 위(오금 안쪽) 배치(커프 안 금지)
      → 8) 혈압 측정(밸브 잠금 → 펌프 가압 → 천천히 감압 → 첫 소리 수축기·소실음 이완기 포착 ±4 mmHg)
      → 9) 정리(공기 배출·커프 제거·체온계 전원 끄기·재소독·난간/의복 정돈·편안한 체위)
      → 10) 비정상 수치 판단(현재 환자 수치 기준) 및 3초 관찰·보고 → 11) 폐기물 분리·마무리 손위생·간호기록지·성적표
   ─ 모든 선택자 .vs-root 하위 스코프 격리 · html[data-vssim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var VERSION = '2.37.0';
  /* v2.37.0 — 전 술기 공용 효과음(NS_SFX) 래퍼: 미지원/차단 환경에서도 조용히 무시 */
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var TEMP_HOLD = 3.0;             /* 체온계 액와 지지 대기(압축) */
  var MEASURE_PULSE = 3.6;         /* 1분 맥박 측정 압축 시간 */
  var MEASURE_RESP = 3.6;          /* 30초 호흡 관찰 압축 시간 */
  var OBS_HOLD = 3.0;              /* 3초 관찰·보고 */
  var BP_STEP = 15;                /* 펌프 1회 가압 mmHg */
  var BP_TICK = 0.12;              /* 감압 틱 간격(초) */
  var BP_TICK_MMHG = 2.0;          /* 틱당 감압 mmHg (2~3 mmHg/초 기준) */
  var BP_MAX = 220;                /* 가압 상한 */
  var BP_OVER = 210;               /* 과도 가압 기준 */
  var BP_TOL = 4;                  /* 청취 오차 ±4 mmHg */
  var FIT_LO = 0.62, FIT_HI = 0.80, FIT_MID = 0.71; /* 커프 여유(손가락 1개) 구간 */
  var OUT = '#3d5666', OUT2 = '#2c4658';
  var C = {
    skin: '#f8d7c2', skinSh: '#ecb59d', skinHi: '#fdece1',
    blue: '#3d8fd6', blueDk: '#22598f', blueL: '#9fd0f5', bluePale: '#dceefc', blueDeep: '#1b4c7c',
    amber: '#e0a04a', amberDk: '#b9741f', teal: '#128f84', white: '#ffffff', grey: '#e9f0f5', line: '#c9dbe9'
  };
  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'verify', tag: '손위생·대상자 확인·설명' },
    { id: 'temp', tag: '액와 체온 측정(BT)' },
    { id: 'pulse', tag: '요골동맥 맥박 측정(PR)' },
    { id: 'resp', tag: '호흡수 측정(RR)' },
    { id: 'cuff', tag: '혈압 커프 착용' },
    { id: 'steth', tag: '청진기 소독·상완동맥 배치' },
    { id: 'bp', tag: '혈압 측정(코로트코프음)' },
    { id: 'aftercare', tag: '정리·대상자 편안한 체위' },
    { id: 'observe', tag: '비정상 수치 판단·보고' },
    { id: 'record', tag: '폐기물 분리·손위생·기록' }
  ];
  var HYG_STEPS = [
    { n: '손바닥', d: '손바닥과 손바닥을 마주 대고 문지릅니다', s: '손바닥 → 손바닥', cx: 0.40, cy: 0.54 },
    { n: '손등', d: '손바닥으로 반대편 손등을 감싸 문지릅니다', s: '손등 → 손바닥', cx: 0.56, cy: 0.50 },
    { n: '손가락 사이', d: '손가락을 깍지 끼어 손가락 사이를 문지릅니다', s: '손가락 사이', cx: 0.44, cy: 0.42 },
    { n: '손가락 관절', d: '손가락 관절을 반대편 손바닥에 대고 문지릅니다', s: '손가락 관절', cx: 0.50, cy: 0.62 },
    { n: '엄지손가락', d: '엄지손가락을 감싸 쥐고 회전하며 문지릅니다', s: '엄지손가락', cx: 0.30, cy: 0.48 },
    { n: '손끝·손목', d: '반대편 손바닥에 손끝을 대고 회전한 뒤 손목까지 문지릅니다', s: '손끝 → 손목', cx: 0.55, cy: 0.72 }
  ];
  var RECORD_RESPS = ['이상 반응 없음', '발열·오한을 호소함', '어지럼을 호소함 (보고)', '호흡곤란을 호소함 (즉시 보고)'];
  var OBS_ORDER = ['fever', 'lowTemp', 'tachy', 'brady', 'tachypnea', 'bradypnea', 'htn', 'hypoT', 'normal'];
  var OBS_LABELS = {
    fever: '발열 ≥37.5℃', lowTemp: '저체온 <36.0℃', tachy: '빈맥 >100회/분', brady: '서맥 <60회/분',
    tachypnea: '빈호흡 >20회/분', bradypnea: '서호흡 <12회/분', htn: '고혈압 ≥140/90', hypoT: '저혈압 <90/60', normal: '정상 범위'
  };
  var FINDING_NAMES = { fever: '발열', lowTemp: '저체온', tachy: '빈맥', brady: '서맥', tachypnea: '빈호흡', bradypnea: '서호흡', htn: '고혈압', hypoT: '저혈압' };

  /* ── 무대 좌표 상수 (990×605) ── */
  var AXILLA = { x: 350, y: 356, r: 58 };            /* bed_axilla.webp — 겨드랑이 중앙 */
  var THERMO_REST = { x: 848, y: 498, w: 150, h: 136 }; /* 전자 체온계 쉼 자리 */
  var RADIAL = { x: 490, y: 330, r: 52 };            /* wrist_pulse.webp — 요골동맥(엄지쪽 손목) */
  var CHEST = { x: 420, y: 332, w: 168, h: 104 };    /* bed_resp.webp — 흉곽 */
  var ARM = { antecu: { x: 580, y: 290 }, cuffX: 430, cuffY: 252, cuffW: 190, cuffH: 128, rot: 12, tolX: 46, tolY: 58,
              brachial: { x: 576, y: 296, r: 46 }, steth: { x: 556, y: 262, r: 52 } }; /* arm_bp_cuffed / arm_bp_cuff_stetho.webp 기준 */
  var CUFF_BAND = { x0: 318, x1: 545, y0: 170, y1: 335 }; /* 커프가 감긴 밴드(청진기 오배치 판정) */
  var CUFF_REST = { x: 185, y: 505 };                /* 커프 쉼 자리(베드시트 위) */
  var STETH_REST = { x: 872, y: 150, w: 112, h: 162 }; /* 청진기 쉼 자리(오른쪽 위) */
  var FITTRACK = { x: 948, yTop: 190, yBottom: 470 }; /* 커프 여유 트랙: 위=꽉 조임 · 아래=헐거움 */
  var PREP_SLOTS = [
    [0.286, 0.238], [0.393, 0.238], [0.500, 0.238], [0.607, 0.238], [0.714, 0.238],
    [0.286, 0.640], [0.393, 0.640], [0.500, 0.640], [0.607, 0.640], [0.714, 0.640]
  ];
  var REQ_ITEMS = ['전자 체온계', '1회용 탐침 덮개', '혈압계(아네로이드)', '청진기', '초침 시계', '소독솜', '손소독제', '간호기록지', '쟁반'];
  var EXTRA_TRAPS = ['수은 체온계', '유치도뇨관(16Fr)', '혈당측정기', '수혈 세트', '채혈침', '투약컵'];

  /* ── SVG 아이콘 (48×48, 통일 외곽선) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'thermo': return '<img src="assets/vs/thermo.webp" alt="" draggable="false">';
      case 'swab': return '<img src="assets/vs/swab.webp" alt="" draggable="false">';
      case 'stetho': return '<img src="assets/vs/stetho.webp" alt="" draggable="false">';
      case 'cuff': return '<img src="assets/vs/cuff.webp" alt="" draggable="false">';
      case 'bulb': return '<img src="assets/vs/bulb.webp" alt="" draggable="false">';
      case 'cover': return '<svg viewBox="0 0 48 48"><path d="M19 6 h10 l2 6 h-14 z" ' + f('#dceefc') + o + '/><path d="M15 12 h18 l-4 28 a2 2 0 0 1 -2 1.6 h-6 a2 2 0 0 1 -2 -1.6 z" ' + f('#eef7fd') + o + '/><path d="M18 22 h12 M19 28 h10" stroke="#7fa3c2" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'sphygmo': return '<svg viewBox="0 0 48 48"><rect x="6" y="9" width="18" height="14" rx="3" ' + f('#e8f1f8') + o + '/><circle cx="15" cy="16" r="5.4" ' + f('#ffffff') + o + '/><path d="M15 16 L18 13" ' + o + '/><path d="M24 16 c8 0 6 10 12 10" fill="none" ' + o + '/><circle cx="37" cy="30" r="5" ' + f('#5d7d92') + o + '/><path d="M30 22 c-4 2 -2 6 -4 8" fill="none" ' + o + '/><rect x="10" y="30" width="19" height="11" rx="3" ' + f('#9fc0dc') + o + '/></svg>';
      case 'watch': return '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="13" ' + f('#ffffff') + o + '/><circle cx="24" cy="24" r="9.4" fill="none" stroke="#9fb8cc" stroke-width="1.6"/><path d="M24 17 v7 l5 3" fill="none" ' + o + '/><path d="M17 11 l3 -5 h8 l3 5 M17 37 l3 5 h8 l3 -5" ' + f('#bfe0f6') + o + '/><path d="M24 24 l0 -6" stroke="#d8435f" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="17" y="18" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="23" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 18 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/><path d="M24 34 c-1.6 -2.4 -1.6 -3.4 0 -5 c1.6 1.6 1.6 2.6 0 5 z" ' + f('#5ea8e8') + ' stroke="none"/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'tray': return '<svg viewBox="0 0 48 48"><path d="M5 16 h38 l-4 22 a4 4 0 0 1 -4 3 h-22 a4 4 0 0 1 -4 -3 z" ' + f('#e6eef4') + o + '/><path d="M5 16 h38" ' + o + '/></svg>';
      case 'mercury': return '<svg viewBox="0 0 48 48"><path d="M21 6 h6 v24 a7 7 0 1 1 -6 0 z" ' + f('#eef4f8') + o + '/><path d="M24 34 v-16" stroke="#c2363f" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="38" r="4.4" ' + f('#d8435f') + o + '/><path d="M17 10 h14 M17 14 h6" stroke="#7fa3c2" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'fingers': return '<svg viewBox="0 0 48 48"><path d="M14 42 v-16 l-3 -8 a2.4 2.4 0 0 1 4.4 -1.8 l3.6 6 v-15 a2.4 2.4 0 0 1 4.8 0 v14 v-9 a2.4 2.4 0 0 1 4.8 0 v11 l2.4 -3 a2.3 2.3 0 0 1 4 2.2 l-4.4 8 v12 z" ' + f('#f8d7c2') + o + '/><path d="M30 22 c2 1 3 3 4 5" fill="none" ' + o + '/></svg>';
      case 'thumb': return '<svg viewBox="0 0 48 48"><path d="M16 42 v-14 c-3 -5 -5 -10 -3 -14 a3 3 0 0 1 5.4 -0.4 l3 6 v-12 a2.6 2.6 0 0 1 5.2 0 v14 v-3 a2.4 2.4 0 0 1 4.8 0 v13 l2 -2 a2.3 2.3 0 0 1 4 2.4 l-4 7 v3 z" ' + f('#f8d7c2') + o + '/><path d="M25 20 c1.6 0 3 1.4 3 3" fill="none" ' + o + '/></svg>';
      case 'pack': return '<svg viewBox="0 0 48 48"><rect x="9" y="12" width="30" height="26" rx="4" ' + f('#eef5fb') + o + '/><path d="M9 20 h30 M18 12 v-3 h12 v3" ' + o + '/><path d="M18 30 h12" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'sharps': return '<svg viewBox="0 0 48 48"><rect x="13" y="8" width="22" height="6" rx="2" ' + f('#ffe08a') + o + '/><path d="M11 14 h26 l-3 27 a3 3 0 0 1 -3 3 h-14 a3 3 0 0 1 -3 -3 z" ' + f('#ffd24a') + o + '/><rect x="18" y="22" width="12" height="10" rx="1.6" ' + f('#ffffff') + ' stroke="#c99a1f" stroke-width="1.8"/></svg>';
      case 'biohazard': return '<svg viewBox="0 0 48 48"><rect x="13" y="8" width="22" height="6" rx="2" ' + f('#f3a19c') + o + '/><path d="M11 14 h26 l-3 27 a3 3 0 0 1 -3 3 h-14 a3 3 0 0 1 -3 -3 z" ' + f('#e4574f') + o + '/><rect x="18" y="22" width="12" height="10" rx="1.6" ' + f('#ffffff') + ' stroke="#9c252c" stroke-width="1.8"/></svg>';
      case 'gloves': return '<svg viewBox="0 0 48 48"><path d="M17 40 v-12 l-4 -8 a2.4 2.4 0 0 1 4.4 -1.8 l3.6 6 v-14 a2.4 2.4 0 0 1 4.8 0 v11 v-13 a2.4 2.4 0 0 1 4.8 0 v13 v-9 a2.4 2.4 0 0 1 4.8 0 v11 l2 -3 a2.2 2.2 0 0 1 4 2 l-5 9 v9 z" ' + f('#e3f1fb') + o + '/></svg>';
      case 'syringe': return '<svg viewBox="0 0 48 48"><path d="M10 38 L36 12" stroke="' + OUT + '" stroke-width="7" stroke-linecap="round"/><path d="M10 38 L36 12" stroke="#e8f4fc" stroke-width="3.6" stroke-linecap="round"/><path d="M31 8 l9 9 M35 4 l9 9" ' + o + '/><path d="M8 34 l6 6 M6 40 l2 2" ' + o + '/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    var n = String(name || '');
    if (/수은\s*체온계/.test(n)) return 'mercury';
    if (/체온계/.test(n)) return 'thermo';
    if (/탐침|덮개|커버/.test(n)) return 'cover';
    if (/혈압계|커프/.test(n)) return 'sphygmo';
    if (/청진/.test(n)) return 'stetho';
    if (/시계|타이머/.test(n)) return 'watch';
    if (/소독솜|알코올|솜/.test(n)) return 'swab';
    if (/손소독/.test(n)) return 'gelbottle';
    if (/간호기록지|기록지/.test(n)) return 'record';
    if (/쟁반|트레이|곡반/.test(n)) return 'tray';
    if (/손상성/.test(n)) return 'sharps';
    if (/의료폐기물|폐기물/.test(n)) return 'biohazard';
    if (/장갑/.test(n)) return 'gloves';
    if (/주사기|주사바늘|바늘|카테터|채혈침/.test(n)) return 'syringe';
    if (/포장|봉지|포장재/.test(n)) return 'pack';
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
  function fmt1(n) { return (Math.round(Number(n) * 10) / 10).toFixed(1); }
  function normName(s) { return String(s == null ? '' : s).replace(/\s+/g, ''); }

  /* ═══════════════════════════════════════════════════════════════
     상태 · 세션
     ═══════════════════════════════════════════════════════════════ */
  var S = null, M = null;

  function parsePatient(rxText, boot) {
    var t = String(rxText || '');
    var p = { name: '이OO', sex: '여', age: 45, regNo: '4021837', birth: '1981-03-12', room: '내과 병동 305호',
              dx: '내과 입원', allergy: '없음', cc: '몸이 뜨겁고 숨이 조금 가쁘다고 호소함' };
    var m = /^([가-힣]{1,3})\s*\(([남여])\s*\/\s*(\d+)\)\s*([^.]*)/.exec(t);
    if (m) {
      p.name = m[1]; p.sex = m[2]; p.age = Number(m[3]);
      if (m[4] && m[4].trim()) p.dx = m[4].trim();
      p.birth = (2026 - p.age) + '-03-12';
    }
    var mr = /등록\s*(\d{4,})/.exec(t); if (mr) p.regNo = mr[1];
    if (boot && boot.patient) {
      Object.keys(boot.patient).forEach(function (k) {
        if (boot.patient[k] == null || boot.patient[k] === '') return;
        if (k === 'sex') p.sex = (boot.patient.sex === 'F' || boot.patient.sex === '여') ? '여' : '남';
        else if (k === 'ageGroup') return;
        else p[k] = boot.patient[k];
      });
    }
    if (boot && boot.osceCase && boot.osceCase.complaint) p.cc = boot.osceCase.complaint;
    if (boot && boot.osceCase && boot.osceCase.emr && boot.osceCase.emr.dx) p.dx = boot.osceCase.emr.dx;
    if (!p.birth) p.birth = (2026 - p.age) + '-03-12';
    return p;
  }
  function parseVitals(boot) {
    var v = null;
    if (boot && boot.vitals && boot.vitals.sys != null) {
      var b = boot.vitals;
      v = { bt: Math.round(Number(b.bt) * 10) / 10, hr: Number(b.hr) || 0, rr: Number(b.rr) || 0, sys: Number(b.sys) || 0, dia: Number(b.dia) || 0, spo2: Number(b.spo2) || 0 };
    }
    if (!v || !v.hr) v = { bt: 38.1, hr: 96, rr: 22, sys: 138, dia: 86, spo2: 97 };
    return v;
  }
  function calcFindings(v) {
    var f = [];
    if (v.bt >= 37.5) f.push('fever');
    if (v.bt < 36.0) f.push('lowTemp');
    if (v.hr > 100) f.push('tachy');
    if (v.hr < 60) f.push('brady');
    if (v.rr > 20) f.push('tachypnea');
    if (v.rr < 12) f.push('bradypnea');
    if (v.sys >= 140 || v.dia >= 90) f.push('htn');
    if (v.sys < 90 || v.dia < 60) f.push('hypoT');
    return f;
  }
  function findingsText(f) {
    if (!f || !f.length) return '정상 범위';
    return f.map(function (k) { return FINDING_NAMES[k] || k; }).join('·');
  }
  /* v2.37.0 — 처방 요약(활력징후) */
  function rxSummary() {
    var t = String(S && S.rxText || '');
    var freq = /q\s*(\d+)\s*h/i.exec(t);
    var first = /첫\s*입원/.test(t) ? ' · 첫 입원' : '';
    return 'V/S' + (freq ? ' q' + freq[1] + 'h' : ' 측정') + first + ' — 액와 체온·맥박·호흡·혈압';
  }
  function buildItems(bootItems) {
    var list = [];
    function add(name, ok, grp, err) { list.push({ i: list.length, name: name, ok: !!ok, icon: kindOf(name), grp: grp || '', err: err || '' }); }
    REQ_ITEMS.forEach(function (n) { add(n, true, 'req', ''); });
    var used = {}; REQ_ITEMS.forEach(function (n) { used[normName(n)] = 1; });
    var traps = [];
    function addTrap(name) {
      var nn = normName(name); if (used[nn]) return;
      if (/수은\s*체온계/.test(nn)) { used[nn] = 1; traps.push([name, '수은 체온계는 파손 시 수은 노출 위험이 있어요 — 전자 체온계를 준비하세요']); return; }
      if (/소독솜|알코올|체온계|탐침|덮개|혈압계|커프|청진|시계|타이머|손소독|기록지|쟁반|트레이/.test(nn)) return; /* 필수 품목 유사 중복 방지 */
      used[nn] = 1;
      var err = /수은\s*체온계/.test(name) ? '수은 체온계는 파손 시 수은 노출 위험이 있어요 — 전자 체온계를 준비하세요' : '불필요한 물품: ' + name + ' — 활력징후 측정에 필요하지 않아요';
      traps.push([name, err]);
    }
    addTrap('수은 체온계');
    (bootItems || []).filter(function (it) { return !it.ok; }).forEach(function (it) { if (traps.length < 6) addTrap(it.name); });
    EXTRA_TRAPS.forEach(function (n) { if (traps.length < 6) addTrap(n); });
    traps.slice(0, 6).forEach(function (x) { add(x[0], false, 'trap', x[1]); });
    return list;
  }
  function nine(x) { return [x, x, x, x, x, x, x, x, x]; }
  function newHyg() { return { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] }; }
  function newHygDone() { var h = newHyg(); return h; }
  function newTemp() { return { sub: 'power', powered: false, cleaned: false, covered: false, inserted: false, hold: 0, measured: false, reading: null, x: THERMO_REST.x, y: THERMO_REST.y }; }
  function newPulse() { return { sub: 'place', hand: 'none', placed: false, measuring: false, t: 0, beats: 0, counted: false, input: '', measured: false, val: null }; }
  function newResp() { return { sub: 'ready', observing: false, t: 0, breaths: 0, counted: false, input: '', measured: false, val: null, leaked: 0 }; }
  function newCuff() { return { sub: 'expose', exposed: false, located: false, placed: false, x: CUFF_REST.x, y: CUFF_REST.y, fit: 0.42, fitted: false }; }
  function newSteth() { return { sub: 'clean', ear: false, dia: false, placed: false, x: STETH_REST.x, y: STETH_REST.y }; }
  function newBp() { return { sub: 'lock', locked: false, gauge: 0, deflating: false, tick: 0, sysCap: null, diaCap: null, attempts: 0, sound: false, notified: false }; }
  function newAfter() { return { air: false, cuffOff: false, thermoOff: false, stethClean: false, thermoClean: false, bed: false }; }
  function newObs() { return { sel: {}, checked: false, hold: 0, holding: false, observed: false, reported: false, wrongN: 0 }; }
  function newWaste() { return { sorted: { swab: false, pack: false }, done: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }
  function recordChecks() {
    return [
      '대상자에게 활력징후 측정의 목적과 절차를 설명하고 손위생을 수행했다',
      '입원팔찌와 EMR로 대상자(성명·등록번호·생년월일)를 대조하고 측정 전 안정 상태를 확인했다',
      '전자 체온계 탐침을 소독솜으로 닦고 1회용 탐침 덮개를 끼워 겨드랑이 중앙에 밀착해 측정했다',
      '검지·중지 손가락으로 요골동맥을 촉진해 맥박을 1분간 측정하고 리듬을 확인했다',
      '맥박을 짚은 채로 흉곽 오르내림을 관찰해 호흡수를 측정했다(대상자에게 호흡을 잰다고 말하지 않음)',
      '팔오금 상완동맥 2~3cm 위에 손가락 하나가 들어갈 여유로 커프를 착용했다',
      '청진기 귀꽂이·판을 소독솜으로 소독해 상완동맥 위(오금 안쪽)에 대고 2~3mmHg/초로 감압하며 수축기·이완기를 청취했다',
      '커프 공기를 완전히 빼고 제거한 뒤 체온계·청진기를 재소독하고 대상자를 편안한 자세로 도왔다',
      '비정상 소견을 판단해 보고하고 알코올 솜·탐침 덮개를 의료폐기물로 분리배출하며 마무리 손위생·간호기록지를 마쳤다'
    ];
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '이OO(여/45) 내과 입원. 오전 10시 활력징후 측정 처방 — 액와 체온·맥박·호흡·혈압을 측정하세요.';
    var pt = parsePatient(rxText, boot);
    var v = parseVitals(boot);
    var items = buildItems((boot && boot.items) || []);
    var st = {
      id: 1, name: '01 활력징후 측정', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 600, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }),
      tempId: 'tmp-' + Math.random().toString(36).slice(2, 8),
      patient: pt, rxText: rxText, vitals: v, findings: calcFindings(v),
      emr: (boot && boot.osceCase && boot.osceCase.emr) || null,
      items: items,
      prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false,
      hyg: newHyg(), hyg2: newHygDone(), hyg3: newHygDone(),
      verify: { matched: { name: false, reg: false, birth: false }, rest: false, explained: false },
      temp: newTemp(), pulse: newPulse(), resp: newResp(), cuff: newCuff(), steth: newSteth(), bp: newBp(),
      after: newAfter(), obs: newObs(), waste: newWaste(), record: newRecord(),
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
    var d = document.createElement('div'); d.className = 'vs-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.vs-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (assets/vs/*.webp + assets/iv/*.webp 재사용 + 최소 UI 오버레이)
     ═══════════════════════════════════════════════════════════════ */
  function img(href, x, y, w, h) {
    return '<image href="assets/vs/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function sceneImg(file) {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + img(file, 0, 0, 990, 605);
  }
  function svgDefs() {
    return '<defs>' +
      '<radialGradient id="vsChestG" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#3d8fd6" stop-opacity=".34"/><stop offset="1" stop-color="#3d8fd6" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="vsCuffG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a8fc4"/><stop offset="1" stop-color="#35659a"/></linearGradient>' +
      '</defs>';
  }
  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }
  function prepScene() { return sceneImg('prep_tray.webp'); }
  function tempScene() {
    var t = S.temp;
    var h = sceneImg('bed_axilla.webp');
    /* 겨드랑이 표시(삽입 후에는 체크) */
    if (t.inserted) {
      var tx = AXILLA.x + 6, ty = AXILLA.y - 38;
      h += '<g transform="translate(' + tx + ' ' + ty + ') rotate(58)"><image href="assets/vs/thermo.webp" x="-75" y="-68" width="150" height="136"/></g>';
      h += '<rect id="vs-lcdbox" x="' + (tx + 58) + '" y="' + (ty - 70) + '" width="66" height="30" rx="8" fill="#0f2f45" opacity=".92"/>';
      h += '<text id="vs-lcdtx" x="' + (tx + 91) + '" y="' + (ty - 50) + '" text-anchor="middle" font-size="15" font-weight="900" fill="#7fe3b6">' + (t.measured ? fmt1(S.vitals.bt) + '℃' : (t.sub === 'measure' ? '...' : '---')) + '</text>';
    }
    return h;
  }
  function pulseScene() {
    return sceneImg('wrist_pulse.webp');
  }
  function respScene() {
    var r = S.resp;
    var h = sceneImg('bed_resp.webp');
    /* 흉곽 오르내림 표시(관찰 중일 때만) */
    if (r.observing) h += '<ellipse id="vs-chestglow" cx="' + CHEST.x + '" cy="' + CHEST.y + '" rx="' + (CHEST.w / 2) + '" ry="' + (CHEST.h / 2) + '" fill="url(#vsChestG)"/>';
    return h;
  }
  function armScene(which) {
    var f = which === 'cuffed' ? 'arm_bp_cuffed.webp' : which === 'stetho' ? 'arm_bp_cuff_stetho.webp' : 'arm_bp.webp';
    return sceneImg(f);
  }
  function wasteScene() {
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('waste_scene.webp', 0, 0, 990, 605);
    h += '<text x="305" y="556" text-anchor="middle" font-size="16" font-weight="800" fill="#7a5a0d">일반 폐기물함</text>' +
         '<text x="305" y="576" text-anchor="middle" font-size="12" font-weight="700" fill="#8f6b12">포장재 · 덮개 봉지</text>';
    h += '<text x="682" y="556" text-anchor="middle" font-size="16" font-weight="800" fill="#8c2a2a">의료폐기물 전용 용기</text>' +
         '<text x="682" y="576" text-anchor="middle" font-size="12" font-weight="700" fill="#a84848">알코올 솜 · 탐침 덮개</text>';
    return h;
  }
  function svgDial(needleAng, gval) {
    var cx = 60, cy = 60, r = 52;
    var h = '<svg viewBox="0 0 120 120" class="vs-dials" aria-hidden="true">';
    h += '<circle cx="60" cy="60" r="56" fill="#f3f8fc" stroke="#3d5666" stroke-width="3"/>';
    h += '<circle cx="60" cy="60" r="50" fill="none" stroke="#bcd4e6" stroke-width="1.4"/>';
    for (var k = 0; k <= 300; k += 20) {
      var a = (-120 + (k / 300) * 240) * Math.PI / 180;
      var r0 = (k % 60 === 0) ? 38 : 43, r1 = 48;
      var x0 = cx + Math.sin(a) * r0, y0 = cy - Math.cos(a) * r0;
      var x1 = cx + Math.sin(a) * r1, y1 = cy - Math.cos(a) * r1;
      h += '<line x1="' + x0.toFixed(1) + '" y1="' + y0.toFixed(1) + '" x2="' + x1.toFixed(1) + '" y2="' + y1.toFixed(1) + '" stroke="' + (k % 60 === 0 ? '#1f5f9e' : '#7fa3c2') + '" stroke-width="' + (k % 60 === 0 ? '2.4' : '1.4') + '"/>';
      if (k % 60 === 0) {
        var tx = cx + Math.sin(a) * 30, ty = cy - Math.cos(a) * 30;
        h += '<text x="' + tx.toFixed(1) + '" y="' + (ty + 3).toFixed(1) + '" text-anchor="middle" font-size="8.4" font-weight="800" fill="#1f5f9e">' + k + '</text>';
      }
    }
    h += '<text x="60" y="96" text-anchor="middle" font-size="8" font-weight="800" fill="#5b7a90">mmHg</text>';
    h += '<g id="vs-needle" transform="rotate(' + needleAng.toFixed(1) + ' 60 60)"><path d="M60 60 L60 18" stroke="#d8435f" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="60" r="4.4" fill="#17364d"/></g>';
    h += '</svg>';
    return h;
  }
  function needleAngle(g) { return -120 + clamp(g, 0, 300) / 300 * 240; }

  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    var HOME_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg>';
    var CHART_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg>';
    return '<div class="vs-root" id="vs-root">' +
      '<header class="vs-top">' +
        '<button type="button" class="vs-home" data-act="vs-home" aria-label="술기 목록으로">' + HOME_IC + '</button>' +
        '<div class="vs-ttl"><small>핵심기본간호술 4.1판 · 평가항목 1</small><b>활력징후 측정 · 액와 체온·맥박·호흡·혈압</b></div>' +
        '<div class="vs-hudsp"></div>' +
        '<div class="vs-hudright">' +
          '<button type="button" class="vs-pill" id="vs-hyg-soap" data-act="vs-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="vs-pill" id="vs-hyg-gel" data-act="vs-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="vs-clock">⏱ <span id="vs-elapsed">00:00</span><em>/ 10:00</em></div>' +
          '<div class="vs-score" id="vs-score">100<small>점</small><em id="vs-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="vs-chartbtn" data-act="vs-emr" aria-label="EMR 전자 의무기록 열기">' + CHART_IC + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="vs-stepbar"><b id="vs-steplabel">1/11 물품 준비</b><button type="button" class="vs-rxchip" id="vs-rxchip" aria-label="현재 처방"></button><div class="vs-prog" id="vs-prog"></div></div>' +
      '<div class="vs-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="vs-inst-tx"></p><div class="vs-ctawrap" id="vs-cta"></div></div>' +
      '<div class="vs-body">' +
        '<main class="vs-stage" id="vs-stage">' +
          '<div class="vs-frame" id="vs-frame">' +
            '<svg class="vs-svg" id="vs-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="vs-ov" id="vs-ov"></div>' +
          '</div>' +
          '<div class="vs-toasts" id="vs-toasts"></div>' +
        '</main>' +
        '<aside class="vs-tray" id="vs-tray">' +
          '<div class="vs-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="vs-traytitle">필요한 물품</span></b><small id="vs-traysub">눌러서 선택하거나 무대로 끌어다 놓으세요</small></div>' +
          '<div class="vs-tray-list" id="vs-tray-list"></div>' +
          '<div class="vs-tray-ind" id="vs-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="vs-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--vs-vh', h + 'px');
      M.root.style.setProperty('--vs-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#vs-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#vs-elapsed'), score: host.querySelector('#vs-score'), delta: host.querySelector('#vs-delta'),
      hygSoap: host.querySelector('#vs-hyg-soap'), hygGel: host.querySelector('#vs-hyg-gel'),
      steplabel: host.querySelector('#vs-steplabel'), prog: host.querySelector('#vs-prog'), instTx: host.querySelector('#vs-inst-tx'),
      stage: host.querySelector('#vs-stage'), frame: host.querySelector('#vs-frame'), svg: host.querySelector('#vs-svg'), ov: host.querySelector('#vs-ov'),
      cta: host.querySelector('#vs-cta'), toasts: host.querySelector('#vs-toasts'), tray: host.querySelector('#vs-tray'), trayList: host.querySelector('#vs-tray-list'),
      trayInd: host.querySelector('#vs-tray-ind'), trayTitle: host.querySelector('#vs-traytitle'), traySub: host.querySelector('#vs-traysub'), fx: host.querySelector('#vs-fx'),
      rxchip: host.querySelector('#vs-rxchip')
    };
    if (isFloatingBarEnv()) M.root.classList.add('vs-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '1vs|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__VS2_SESSION && window.__VS2_SESSION.key === sessionKey && window.__VS2_SESSION.S && !window.__VS2_SESSION.S.done) {
      S = window.__VS2_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(1);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__VS2_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    try { ['bed_axilla.webp', 'wrist_pulse.webp', 'bed_resp.webp', 'arm_bp.webp', 'arm_bp_cuffed.webp', 'arm_bp_cuff_stetho.webp', 'prep_tray.webp'].forEach(function (f) { var im = new Image(); im.src = 'assets/vs/' + f; }); } catch (ePre) {}
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-vssim', '1');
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
    document.documentElement.removeAttribute('data-vssim');
    M = null;
    if (!keepSession) { window.__VS2_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ vssimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__VS2_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-vssim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('vs-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    var fl = Math.floor((aw - w) / 2), ft = Math.floor((ah - h) / 2);
    fr.style.width = w + 'px'; fr.style.height = h + 'px';
    fr.style.left = fl + 'px';
    fr.style.top = ft + 'px';
    M.root.style.setProperty('--vs-fw', w + 'px');
    M.root.style.setProperty('--vs-fl', fl + 'px');
    M.root.style.setProperty('--vs-ft', ft + 'px');
    M.root.style.setProperty('--vs-fh', h + 'px');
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
  function stageXY(uv) { return { x: uv.u * FW, y: uv.v * FH }; }
  function pctX(x) { return (x / FW * 100).toFixed(2) + '%'; }
  function pctY(y) { return (y / FH * 100).toFixed(2) + '%'; }
  /* ═══════════════════════════════════════════════════════════════
     페인트 (HUD · 단계바 · 안내 · 무대 · 오버레이 · 트레이 · CTA)
     ═══════════════════════════════════════════════════════════════ */
  function paintAll() {
    paintHud(); paintStepbar(); paintInst(); paintTray(); layoutFrame(); paintScene(); paintOverlay(); paintCta(); updateLive(); syncModals();
  }
  function hygNeedAt() {
    var i = curStepIdx();
    if (i === 1) return 'hyg';
    if (i === 10) return 'hyg3';
    return '';
  }
  function hygDoneAt() {
    var i = curStepIdx();
    if (i === 1) return S.hyg.count > 0;
    if (i === 10) return !!S.hyg3.done;
    if (i === 0) return false;
    if (i >= 2) return S.hyg.count > 0;
    return false;
  }
  function paintHud() {
    if (!M) return;
    var sc = M.refs.score;
    sc.className = 'vs-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="vs-delta"></em>';
    var hs = M.refs.hygSoap, hg = M.refs.hygGel;
    var need = hygNeedAt(), done = hygDoneAt();
    [hs, hg].forEach(function (el) {
      if (!el) return;
      el.classList.toggle('done', !!done);
      el.classList.toggle('need', !!need && !done);
    });
    var hsS = hs && hs.querySelector('small'); if (hsS) hsS.textContent = done ? '완료 ✓' : '손위생';
    var hgS = hg && hg.querySelector('small'); if (hgS) hgS.textContent = done ? '완료 ✓' : '펌프';
  }
  function stepTag(i) { return STEPS[i].tag; }
  function paintStepbar() {
    if (!M) return;
    var i = curStepIdx();
    try { M.root.setAttribute('data-step', STEPS[i].id); } catch (eSt) {}
    M.refs.steplabel.textContent = (i + 1) + '/11 ' + stepTag(i);
    var rc = M.refs.rxchip || document.getElementById('vs-rxchip');
    if (rc && S) {
      rc.innerHTML = '처방 · <i class="tp tp-vs">순서</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
      rc.setAttribute('data-mode', 'vs');
    }
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') {
      var okN = S.items.filter(function (x) { return x.ok; }).length;
      return '처방(' + rxSummary() + ')을 확인하세요 — 필요 물품 ' + okN + '개를 눌러 카트에 담으세요. 불필요한 물품은 −2점';
    }
    if (step === 'verify') return '손위생 후 입원팔찌↔EMR(성명·등록번호·생년월일) 3항목을 대조하고, 측정 전 안정 상태 확인·대상자 설명을 마치세요.';
    if (step === 'temp') {
      var t = S.temp;
      if (t.sub === 'power') return '전자 체온계를 꺼내 전원을 켜세요(작동 확인) — 오른쪽 아래 체온계를 누르세요.';
      if (t.sub === 'clean') return '오른쪽 트레이에서 소독솜을 고른 뒤 체온계 탐침 끝을 닦아 소독하세요.';
      if (t.sub === 'cover') return '1회용 탐침 덮개를 골라 체온계 탐침에 끼우세요.';
      if (t.sub === 'insert') return '체온계를 끌어 겨드랑이 중앙(점선 원)에 밀착시켜 삽입하세요 — 빠지지 않게 지지합니다.';
      if (t.sub === 'measure') return '체온계가 빠지지 않게 지지하며 측정을 기다리세요… (' + Math.max(0, Math.ceil(TEMP_HOLD - (t.hold || 0))) + '초)';
      return '측정값을 확인하고 [확인]을 누르세요 — 액와 체온 ' + fmt1(S.vitals.bt) + '℃.';
    }
    if (step === 'pulse') {
      var p = S.pulse;
      if (p.sub === 'place') return '트레이에서 검지·중지 손가락을 골라 요골동맥(손목 엄지쪽 표시)에 대세요 — 엄지로 짚으면 −2점!';
      if (p.sub === 'measure') return '[맥박 재기 시작]을 누르고 1분간 맥박을 세세요 — 규칙적인지도 함께 봅니다.';
      if (p.sub === 'input') return '1분간 센 맥박수를 숫자판으로 입력하세요 (회/분).';
      return '요골동맥 맥박 측정 완료 — 다음 단계로.';
    }
    if (step === 'resp') {
      var r = S.resp;
      if (r.sub === 'ready') return '맥박을 짚은 채로 흉곽 오르내림을 몰래 관찰하세요 — “호흡 재겠습니다”라고 말하면 −2점!';
      if (r.sub === 'count') return '맥박 짚은 척하며 30초간 흉곽 오르내림을 세세요… (' + Math.max(0, Math.ceil(MEASURE_RESP - (r.t || 0))) + '초)';
      if (r.sub === 'input') return '30초 동안 센 호흡수 × 2 = 분당 호흡수(회/분)를 입력하세요.';
      return '호흡수 측정 완료 — 다음 단계로.';
    }
    if (step === 'cuff') {
      var c = S.cuff;
      if (c.sub === 'expose') return '소매를 걷고 팔을 심장 같은 높이에 편하게 놓으세요 — 옷 위에 커프를 감으면 안 됩니다.';
      if (c.sub === 'locate') return '팔오금 안쪽(내측)에서 상완동맥을 촉진해 위치를 확인하세요.';
      if (c.sub === 'place') return '커프를 끌어 팔오금 2~3cm 위(점선 밴드)에 감으세요 — 너무 위/아래는 거부됩니다.';
      if (c.sub === 'fit') return '오른쪽 슬라이더로 커프 여유를 맞추세요 — 손가락 하나가 들어갈 정도(초록 구간).';
      return '혈압 커프 착용 완료 — 다음 단계로.';
    }
    if (step === 'steth') {
      var st = S.steth;
      if (st.sub === 'clean') return '트레이에서 소독솜을 골라 청진기 귀꽂이와 판(diaphragm)을 각각 닦아 소독하세요.';
      if (st.sub === 'place') return '청진기 판을 커프 아래 팔오금 안쪽 상완동맥 위(점선 원)에 대세요 — 커프 안은 금지!';
      return '청진기 소독·배치 완료 — 다음 단계로.';
    }
    if (step === 'bp') {
      var b = S.bp;
      var tmin = S.vitals.sys + 30;
      if (b.sub === 'lock') return '조절 밸브를 잠그세요 — 촉진법으로 추정한 수축기 ' + S.vitals.sys + ' + 30 = ' + tmin + ' mmHg 이상 올린 뒤 감압합니다.';
      if (b.sub === 'pump') return '[압력 펌프]를 눌러 ' + tmin + ' mmHg 이상 가압하세요 (현재 ' + Math.round(b.gauge) + ' mmHg · 210 초과 시 −2점).';
      if (b.sub === 'deflate') {
        if (!b.deflating) return '[감압 시작]을 눌러 천천히 내리세요 — 첫 소리가 들리면 [수축기 포착], 소리가 사라지면 [이완기 포착].';
        if (b.sysCap == null) return '천천히 감압 중… 첫 코로트코프음이 들리는 순간 [수축기 포착]을 누르세요.';
        return '계속 감압 중… 소리가 완전히 사라지는 순간 [이완기 포착]을 누르세요.';
      }
      return '혈압 측정 완료 — BP ' + S.vitals.sys + '/' + S.vitals.dia + ' mmHg.';
    }
    if (step === 'aftercare') {
      var a = S.after;
      if (!a.air) return '조절 밸브를 완전히 열어 커프의 공기를 완전히 빼세요.';
      if (!a.cuffOff) return '커프를 풀어 팔에서 제거하세요.';
      if (!a.thermoOff) return '체온계 전원을 끄고 용기에 넣으세요.';
      if (!a.stethClean || !a.thermoClean) return '소독솜으로 청진기(귀꽂이·판)와 체온계 탐침을 재소독하세요.';
      if (!a.bed) return '침상 난간을 올리고 의복·이불을 정돈해 대상자가 편안한 자세를 취하도록 도우세요.';
      return '정리·재소독 완료 — 다음 단계로.';
    }
    if (step === 'observe') {
      var o = S.obs;
      if (!o.checked) return '측정값을 정상 범위와 비교해 이상 소견을 모두 고르고 [판단 완료]를 누르세요. (' + (S.findings.length ? '이상 소견 있음' : '정상 범위') + ')';
      if (!o.observed) return (S.findings.length ? '이상 소견을 담당 간호사에게 보고하세요 — 버튼을 3초간 누르고 있어야 보고가 완료됩니다.' : '이상 소견이 없습니다 — [3초 관찰 확인] 버튼을 3초간 누르세요.');
      return '판단·보고 완료 — 다음 단계로.';
    }
    if (step === 'record') {
      var w = S.waste;
      var n = (w.sorted.swab ? 1 : 0) + (w.sorted.pack ? 1 : 0);
      if (n < 2) return '폐기물을 알맞은 용기로 끌어다 버리세요 — 알코올 솜·탐침 덮개는 의료폐기물, 포장재(봉지)는 일반 폐기물!';
      if (!S.hyg3.done) return '마무리 손위생을 수행하세요. (손소독제 펌프 또는 물과 비누)';
      return '간호기록지를 작성하고 서명하세요.';
    }
    return '';
  }
  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="vs-cd-in"><span class="vs-cd-ring"><i id="vs-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="vs-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="vs-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('vs-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('vs-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }
  function instRefresh() { if (M && S && !S.complete) M.refs.instTx.textContent = curInstruction(); }

  /* ── 단계별 카드 · 패널 ── */
  function drugCardHTML() {
    var p = S.patient;
    return '<div class="vs-card vs-drugcard vs-noptr">' +
      '<div class="lb">처방 · 대상자</div>' +
      '<div class="nm">' + esc(p.name) + ' <small>' + esc(p.sex) + '/' + esc(p.age) + ' · ' + esc(p.regNo) + ' · ' + esc(p.room) + '</small></div>' +
      '<div class="rx">' + esc(p.dx) + '<br><b>' + esc(rxSummary()) + '</b></div>' +
      '</div>';
  }
  function verifyPanelHTML() {
    var v = S.verify, p = S.patient;
    function mrow(k, lb, val) {
      return '<button type="button" class="vs-wrow' + (v.matched[k] ? ' on' : '') + '" data-act="vs-match" data-k="' + k + '"><span><small>' + lb + '</small><br>' + esc(val) + '</span></button>';
    }
    return '<div class="vs-verifypanel" id="vs-verifypanel">' +
      drugCardHTML() +
      '<div class="vs-card vs-wristcard" id="vs-wristcard">' +
        '<div class="hd">📋 입원팔찌 ↔ EMR 대조</div>' +
        mrow('name', '성명', p.name) + mrow('reg', '등록번호', p.regNo) + mrow('birth', '생년월일', p.birth) +
        '<button type="button" class="vs-wrow' + (v.rest ? ' on' : '') + '" data-act="vs-rest"><span><small>측정 전 안정 확인</small><br>운동·흡연·카페인 후 15~30분 경과</span></button>' +
        '<button type="button" class="vs-wrow' + (v.explained ? ' on' : '') + '" data-act="vs-explain"><span><small>환자 설명</small><br>측정 목적·절차·자세 안내</span></button>' +
      '</div>' +
    '</div>';
  }
  function tempCardHTML() {
    var t = S.temp;
    function row(ok, tx) { return '<span class="' + (ok ? 'ok' : '') + '">' + tx + '</span>'; }
    return '<div class="vs-card vs-stepcard vs-tempcard" id="vs-tempcard">' +
      '<div class="t">🌡 액와 체온 측정(BT)</div>' +
      '<div class="v"><span id="vs-btval">' + (t.measured ? fmt1(S.vitals.bt) : '--.-') + '</span><small>℃</small></div>' +
      row(t.powered, '① 전원 켜기·작동 확인') + row(t.cleaned, '② 소독솜으로 탐침 끝 소독') + row(t.covered, '③ 1회용 탐침 덮개 끼우기') +
      row(t.inserted, '④ 겨드랑이 중앙 삽입·지지') + row(t.measured, '⑤ 3초 측정 후 판독') +
      '<div class="note" id="vs-tempnote">' + (t.measured ? '액와 체온 ' + fmt1(S.vitals.bt) + '℃ — 대상자에게 결과를 알려주세요' : '겨드랑이 중앙에 밀착시켜야 정확한 액와 체온이 측정됩니다') + '</div>' +
      (t.sub === 'read' ? '<button type="button" class="vs-cta vs-cardbtn" data-act="vs-temp-done">체온 확인 완료 →</button>' : '') +
      '</div>';
  }
  function keypadHTML(kind) {
    var inp = kind === 'pulse' ? (S.pulse.input || '') : (S.resp.input || '');
    var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '✓'];
    var h = '<div class="vs-keypad" id="vs-keypad">' +
      '<div class="vs-kpdisp"><b id="vs-kpdisp">' + (inp || '—') + '</b><small>' + (kind === 'pulse' ? '회/분' : '회/분') + '</small></div>' +
      '<div class="vs-kpkeys">';
    keys.forEach(function (k) {
      var cls = k === '✓' ? ' ok' : (k === 'C' ? ' clr' : '');
      h += '<button type="button" class="vs-kpkey' + cls + '" data-act="vs-key" data-k="' + k + '" data-for="' + kind + '">' + k + '</button>';
    });
    h += '</div></div>';
    return h;
  }
  function pulseCardHTML() {
    var p = S.pulse, tg = S.vitals.hr;
    function row(ok, tx) { return '<span class="' + (ok ? 'ok' : '') + '">' + tx + '</span>'; }
    var h = '<div class="vs-card vs-stepcard vs-pulsecard" id="vs-pulsecard">' +
      '<div class="t">💓 요골동맥 맥박 측정(PR)</div>' +
      '<div class="v"><span id="vs-prval">' + (p.measured ? p.val : '--') + '</span><small>회/분</small></div>' +
      row(p.placed, '① 검지·중지로 요골동맥 촉진') +
      row(p.counted || p.measured, '② 1분간 맥박 세기 <em id="vs-beatn">' + (p.counted || p.measured ? tg : (p.measuring ? p.beats : 0)) + '</em>회') +
      row(p.measured, '③ 분당 맥박수 입력·확인');
    if (p.sub === 'measure') h += '<button type="button" class="vs-cta vs-cardbtn" data-act="vs-pulse-start"' + (p.measuring ? ' disabled' : '') + '>' + (p.measuring ? '측정 중… ' + Math.max(0, Math.ceil(MEASURE_PULSE - p.t)) + '초' : '맥박 재기 시작 (1분)') + '</button>';
    if (p.sub === 'input') { h += keypadHTML('pulse'); h += '<button type="button" class="vs-cta alt vs-cardbtn" data-act="vs-pulse-restart">다시 측정</button>'; }
    h += '<div class="note" id="vs-pulsenote">' + (p.measured ? 'PR ' + p.val + '회/분 · 규칙적' : '엄지로 짚으면 엄지 자신의 맥박이 전달되어 부정확합니다') + '</div></div>';
    return h;
  }
  function respCardHTML() {
    var r = S.resp, half = Math.round(S.vitals.rr / 2);
    function row(ok, tx) { return '<span class="' + (ok ? 'ok' : '') + '">' + tx + '</span>'; }
    var h = '<div class="vs-card vs-stepcard vs-respcard" id="vs-respcard">' +
      '<div class="t">🫁 호흡수 측정(RR)</div>' +
      '<div class="v"><span id="vs-rrval">' + (r.measured ? r.val : '--') + '</span><small>회/분</small></div>' +
      row(false, '① 맥박을 짚은 척 유지(손 떼지 않음)') +
      row(r.counted || r.measured, '② 30초간 흉곽 오르내림 관찰 <em id="vs-breathn">' + (r.counted || r.measured ? half : (r.observing ? r.breaths : 0)) + '</em>회');
    if (r.sub === 'ready') {
      h += '<button type="button" class="vs-cta vs-cardbtn" data-act="vs-resp-start">맥박 짚은 채로 관찰 시작</button>' +
           '<button type="button" class="vs-cta alt vs-cardbtn vs-dangerbtn" data-act="vs-resp-say">“호흡 재겠습니다”라고 말한다</button>';
    }
    if (r.sub === 'count') h += '<div class="vs-observing"><i></i> 흉곽 오르내림 관찰 중… ' + Math.max(0, Math.ceil(MEASURE_RESP - r.t)) + '초</div>';
    if (r.sub === 'input') { h += keypadHTML('resp'); h += '<button type="button" class="vs-cta alt vs-cardbtn" data-act="vs-resp-restart">다시 관찰</button>'; }
    h += '<div class="note" id="vs-respnote">' + (r.measured ? 'RR ' + r.val + '회/분' : '대상자가 호흡을 의식하면 호흡수가 변합니다 — 맥박 보던 손을 그대로 둔 채 측정') + '</div></div>';
    return h;
  }
  function cuffCardHTML() {
    var c = S.cuff;
    function row(ok, tx) { return '<span class="' + (ok ? 'ok' : '') + '">' + esc(tx) + '</span>'; }
    var h = '<div class="vs-card vs-stepcard vs-cuffcard" id="vs-cuffcard">' +
      '<div class="t">🩸 혈압 커프 착용</div>' +
      row(c.exposed, '① 소매 걷고 팔 심장 높이로') +
      row(c.located, '② 팔오금 안쪽 상완동맥 촉진') +
      row(c.placed, '③ 팔오금 2~3cm 위에 커프 감기') +
      row(c.fitted, '④ 손가락 1개 여유로 고정');
    if (c.sub === 'expose') h += '<button type="button" class="vs-cta vs-cardbtn" data-act="vs-arm-expose">소매 걷고 팔을 심장 높이로</button>';
    if (c.sub === 'fit') {
      h += '<div class="vs-fitval">커프 여유 <b id="vs-fitlbl">' + Math.round((c.fit || 0) * 100) + '%</b> <small>· 목표 ' + Math.round(FIT_LO * 100) + '~' + Math.round(FIT_HI * 100) + '%</small></div>';
    }
    h += '<div class="note" id="vs-cuffnote">' + (c.fitted ? '커프 위치·여유 확인 ✓ — 팔오금 2~3cm 위 · 손가락 1개 여유' : '커프의 bulb 줄이 상완동맥과 평행이 되게 감습니다') + '</div></div>';
    return h;
  }
  function stethCardHTML() {
    var st = S.steth;
    function row(ok, tx) { return '<span class="' + (ok ? 'ok' : '') + '">' + esc(tx) + '</span>'; }
    return '<div class="vs-card vs-stepcard vs-stethcard" id="vs-stethcard">' +
      '<div class="t">🩺 청진기 소독 · 상완동맥 배치</div>' +
      row(st.ear, '① 귀꽂이(ear piece) 소독솜 닦기') +
      row(st.dia, '② 판(diaphragm) 소독솜 닦기') +
      row(st.placed, '③ 커프 아래 오금 안쪽 상완동맥 위 배치') +
      '<div class="note" id="vs-stethnote">' + (st.placed ? '청진기 판을 상완동맥 위에 고정 ✓' : '청진기를 커프 안에 넣으면 마찰음이 생겨 측정이 부정확해요') + '</div></div>';
  }
  function bpCardHTML() {
    var b = S.bp, v = S.vitals, tmin = v.sys + 30;
    var note;
    if (b.sub === 'lock') note = '조절 밸브를 먼저 잠그세요';
    else if (b.sub === 'pump') note = '목표 가압: ' + tmin + ' mmHg 이상 (수축기 추정 ' + v.sys + ' + 30)';
    else if (b.sub === 'deflate') note = b.deflating ? (b.sysCap == null ? '감압 중 — 첫 소리가 들리는 순간 [수축기 포착]' : '감압 중 — 소리가 사라지는 순간 [이완기 포착]') : '감압 대기 — [감압 시작]을 누르세요';
    else note = '측정 완료 — ' + v.sys + '/' + v.dia + ' mmHg';
    var h = '<div class="vs-card vs-bpcard' + (b.sub === 'done' ? ' ok' : '') + '" id="vs-bpcard">' +
      '<div class="t">🩺 혈압 측정 · 코로트코프음</div>' +
      '<div class="vs-bptop"><div class="vs-dialwrap">' + svgDial(needleAngle(b.gauge), b.gauge) + '</div>' +
      '<div class="vs-bpnums"><div class="vs-gnum"><b id="vs-gval">' + Math.round(b.gauge) + '</b><small>mmHg</small></div>' +
      '<div class="vs-sysdia"><span>수축기 <b id="vs-syscap">' + (b.sysCap != null ? b.sysCap : '--') + '</b></span><span>이완기 <b id="vs-diacap">' + (b.diaCap != null ? b.diaCap : '--') + '</b></span></div></div></div>' +
      '<div class="vs-bprow">' +
        (b.sub === 'lock' ? '<button type="button" class="vs-cta vs-cardbtn" data-act="vs-bp-lock">① 조절 밸브 잠그기</button>' : '') +
        (b.sub !== 'lock' && b.sub !== 'done' ? '<button type="button" class="vs-cta vs-cardbtn" data-act="vs-bp-pump">② 압력 펌프 (+' + BP_STEP + ')</button>' : '') +
        (b.sub === 'deflate' ? '<button type="button" class="vs-cta vs-cardbtn' + (b.deflating ? ' alt' : '') + '" data-act="vs-bp-deflate">' + (b.deflating ? '감압 멈춤' : '③ 감압 시작') + '</button>' : '') +
        (b.sub !== 'done' ? '<button type="button" class="vs-cta alt vs-cardbtn vs-dangerbtn" data-act="vs-bp-fast">밸브 완전히 열기</button>' : '') +
      '</div>' +
      (b.sub === 'deflate' ? '<div class="vs-bprow">' +
        '<button type="button" class="vs-cta vs-cardbtn vs-capbtn' + (b.sysCap != null ? ' done' : '') + '" data-act="vs-bp-sys">♪ 수축기 포착!</button>' +
        '<button type="button" class="vs-cta vs-cardbtn vs-capbtn' + (b.diaCap != null ? ' done' : '') + '" data-act="vs-bp-dia">♪ 이완기 포착!</button>' +
      '</div>' : '') +
      (b.sub === 'done' ? '<button type="button" class="vs-cta alt vs-cardbtn" data-act="vs-bp-reset">다시 측정</button>' : '') +
      '<div class="vs-koro" id="vs-koro">♪ 코로트코프음</div>' +
      '<div class="note" id="vs-bpnote">' + esc(note) + '</div></div>';
    return h;
  }
  function afterCardHTML() {
    var a = S.after;
    function row(k, ok, tx) {
      return '<button type="button" class="vs-rrow' + (ok ? ' on' : '') + '" data-act="vs-after" data-k="' + k + '"><span><small>' + esc(tx) + '</small></span></button>';
    }
    return '<div class="vs-card vs-aftercard" id="vs-aftercard">' +
      '<div class="t">🧹 정리 · 대상자 편안한 체위</div>' +
      row('air', a.air, '① 커프 공기를 완전히 뺀다') +
      row('cuffOff', a.cuffOff, '② 커프를 풀어 제거한다') +
      row('thermoOff', a.thermoOff, '③ 체온계 전원을 끄고 용기에 넣는다') +
      row('stethClean', a.stethClean, '④ 소독솜으로 청진기 귀꽂이·판 재소독') +
      row('thermoClean', a.thermoClean, '⑤ 소독솜으로 체온계 탐침 재소독') +
      row('bed', a.bed, '⑥ 침상 난간 올리고 의복·이불 정돈·편안한 자세') +
      '</div>';
  }
  function obsCardHTML() {
    var o = S.obs, v = S.vitals;
    var h = '<div class="vs-card vs-obscard" id="vs-obscard">' +
      '<div class="t">📊 비정상 수치 판단 · 보고</div>' +
      '<div class="vs-obsval"><span><small>BT</small>' + fmt1(v.bt) + '℃</span><span><small>PR</small>' + v.hr + '</span><span><small>RR</small>' + v.rr + '</span><span><small>BP</small>' + v.sys + '/' + v.dia + '</span></div>' +
      '<div class="vs-obsnorm">정상 범위 · BT 36.0~37.4℃ · PR 60~100 · RR 12~20 · BP 90~139/60~89</div>' +
      '<div class="vs-obschips" id="vs-obschips">';
    OBS_ORDER.forEach(function (k) {
      var on = !!o.sel[k];
      h += '<button type="button" class="vs-obschip' + (on ? ' on' : '') + '" data-act="vs-obs-chip" data-k="' + k + '">' + esc(OBS_LABELS[k]) + '</button>';
    });
    h += '</div>';
    if (!o.checked) h += '<button type="button" class="vs-cta vs-cardbtn" data-act="vs-obs-check">이상 소견 판단 완료 →</button>';
    else {
      var pct = Math.round(Math.min(1, (o.hold || 0) / OBS_HOLD) * 100);
      h += '<button type="button" class="vs-obsbtn' + (o.observed ? ' on' : '') + '" id="vs-obsbtn"><span>' + (S.findings.length ? '담당 간호사에게 보고 · 3초 누르기' : '이상 소견 없음 · 3초 관찰 확인') + '</span><span class="hbar"><i id="vs-obsbar" style="width:' + pct + '%;"></i></span></button>' +
           '<div class="note" id="vs-obsnote">' + (o.observed ? '보고·확인 완료 ✓' : '버튼을 3초 동안 누르고 있으면 완료됩니다') + '</div>';
    }
    h += '</div>';
    return h;
  }

  function hotHTML(x, y, r, label, data, cls) {
    var wPct = (r * 2) / FW * 100, hPct = (r * 2) / FH * 100;
    return '<button type="button" class="vs-hot ' + (cls || '') + '" style="left:' + (x / FW * 100).toFixed(2) + '%;top:' + (y / FH * 100).toFixed(2) + '%;width:' + wPct.toFixed(2) + '%;height:' + hPct.toFixed(2) + '%;" ' + data + '><span>' + esc(label) + '</span></button>';
  }
  function tgtHTML(x, y, r, title, sub, data, cls) {
    var wPct = (r * 2) / FW * 100, hPct = (r * 2) / FH * 100;
    return '<button type="button" class="vs-tgt ' + (cls || '') + '" style="left:' + (x / FW * 100).toFixed(2) + '%;top:' + (y / FH * 100).toFixed(2) + '%;width:' + wPct.toFixed(2) + '%;height:' + hPct.toFixed(2) + '%;" ' + data + '><span class="vs-tgt-ring"></span><span class="vs-tgt-lb"><b>' + esc(title) + '</b><em>' + esc(sub) + '</em></span></button>';
  }
  function steps2HTML(items, cls) {
    var h = '<div class="vs-steps2 vs-noptr ' + (cls || '') + '">';
    items.forEach(function (it) { h += '<span class="' + (it.ok ? 'ok' : '') + (it.now && !it.ok ? ' now' : '') + '">' + esc(it.t) + '</span>'; });
    return h + '</div>';
  }
  function cuffOnArmHTML() {
    if (!S.cuff.placed) return '';
    if (S.after && S.after.cuffOff) return '';
    return '<div class="vs-onarm-cuff" style="left:' + pctX(ARM.cuffX) + ';top:' + pctY(ARM.cuffY) + ';"><img src="assets/vs/cuff.webp" alt="" draggable="false"></div>';
  }
  function stethOnArmHTML() {
    if (!S.steth.placed) return '';
    var sx = ARM.steth.x - 1, sy = ARM.steth.y - 72;
    return '<div class="vs-onarm-steth" style="left:' + pctX(sx) + ';top:' + pctY(sy) + ';"><img src="assets/vs/stetho.webp" alt="" draggable="false"></div>';
  }
  function fitTrackHTML() {
    var fit = clamp(S.cuff.fit || 0, 0, 1);
    var y = FITTRACK.yBottom - fit * (FITTRACK.yBottom - FITTRACK.yTop);
    var zoneTop = FITTRACK.yBottom - FIT_HI * (FITTRACK.yBottom - FITTRACK.yTop) - FITTRACK.yTop;
    var zoneH = (FIT_HI - FIT_LO) * (FITTRACK.yBottom - FITTRACK.yTop);
    var span = FITTRACK.yBottom - FITTRACK.yTop;
    return '<div class="vs-fittrack" id="vs-fittrack" role="slider" aria-label="커프 여유 조절">' +
      '<div class="trk"><span class="zone" style="top:' + (zoneTop / span * 100).toFixed(1) + '%;height:' + (zoneH / span * 100).toFixed(1) + '%;"></span></div>' +
      '<button type="button" class="vs-fitknob" id="vs-fitknob" style="top:' + ((y - FITTRACK.yTop) / span * 100).toFixed(2) + '%;"><span class="lbl">여유 <b id="vs-fitlbl2">' + Math.round(fit * 100) + '%</b></span></button>' +
      '<span class="tick tT">꽉 조임</span><span class="tick tM">손가락 1개</span><span class="tick tL">헐거움</span>' +
      '</div>';
  }

  function sceneForStep() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep') return cartScene();
    if (id === 'verify') return prepScene();
    if (id === 'temp') return tempScene();
    if (id === 'pulse') return pulseScene();
    if (id === 'resp') return respScene();
    if (id === 'cuff') return armScene(S.cuff.placed ? 'cuffed' : 'plain');
    if (id === 'steth') return armScene(S.steth.placed ? 'stetho' : 'cuffed');
    if (id === 'bp') return armScene('stetho');
    if (id === 'aftercare') return armScene(S.after.cuffOff ? 'plain' : 'stetho');
    if (id === 'observe') return sceneImg('bed_axilla.webp');
    if (id === 'record') return wasteScene();
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>';
  }
  function paintScene() {
    if (!M) return;
    M.refs.svg.innerHTML = svgDefs() + sceneForStep();
  }
  function paintOverlay() {
    if (!M) return;
    var i = curStepIdx(), id = STEPS[i].id, h = '';
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      h += '<div class="vs-card vs-rxcard" id="vs-rxcard">' +
        '<div class="t">📋 처방 확인 · <span class="vs-rxtp">활력징후</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.regNo) + '</div>' +
        '<div class="rxsub rxneed">액와 체온 · 요골동맥 맥박 · 호흡수 · 혈압 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="vs-chip vs-countchip">🧺 담은 물품 <b id="vs-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[9];
        h += '<div class="vs-slot" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b></div>';
      });
    } else if (id === 'verify') {
      h += verifyPanelHTML();
    } else if (id === 'temp') {
      var t = S.temp;
      h += tempCardHTML();
      var tx = t.x, ty = t.y;
      if (t.inserted) { tx = AXILLA.x + 30; ty = AXILLA.y - 12; }
      var armedT = S.armed === 'swab' || S.armed === 'cover';
      if (!t.inserted) h += '<button type="button" class="vs-thermo-drag' + (t.sub === 'insert' ? ' grab' : '') + (armedT ? ' armhit' : '') + '" id="vs-thermo-drag" data-act="vs-temp-tap" style="left:' + pctX(tx) + ';top:' + pctY(ty) + ';" aria-label="전자 체온계"><img src="assets/vs/thermo.webp" alt="" draggable="false"><span class="vs-draglbl">' + (t.sub === 'power' ? '체온계 · 눌러서 전원 켜기' : t.sub === 'insert' ? '체온계 — 끌어서 겨드랑이에' : '체온계') + '</span></button>';
      if (t.sub === 'insert') h += tgtHTML(AXILLA.x, AXILLA.y, AXILLA.r, '겨드랑이 중앙', '체온계를 밀착 삽입', '', 'vs-axilla-tgt');
      if (t.inserted) h += '<div class="vs-chip vs-bedchip" style="left:' + pctX(AXILLA.x + 8) + ';top:' + pctY(AXILLA.y + 78) + ';">겨드랑이 중앙 삽입 ✓ ' + (t.measured ? fmt1(S.vitals.bt) + '℃' : '측정 중…') + '</div>';
    } else if (id === 'pulse') {
      var p = S.pulse;
      h += pulseCardHTML();
      if (p.sub === 'place') h += tgtHTML(RADIAL.x, RADIAL.y, RADIAL.r, '요골동맥', '손목 엄지쪽 · 검지·중지로 촉진', 'data-act="vs-radial-tap"', 'vs-radial-tgt');
      if (p.placed) {
        h += '<div class="vs-chip vs-handchip" style="left:' + pctX(RADIAL.x) + ';top:' + pctY(RADIAL.y + 76) + ';">검지·중지 촉진 ✓</div>';
        h += '<div class="vs-pulsebeat' + (p.measuring ? ' on' : '') + '" id="vs-pulsebeat" style="left:' + pctX(RADIAL.x) + ';top:' + pctY(RADIAL.y + 8) + ';"></div>';
      }
    } else if (id === 'resp') {
      var r = S.resp;
      h += respCardHTML();
      if (r.sub === 'ready') h += '<div class="vs-chip vs-bedchip" style="left:' + pctX(RADIAL.x) + ';top:' + pctY(RADIAL.y + 76) + ';">맥박 짚은 채 유지</div>';
      if (r.observing || r.sub === 'input' || r.sub === 'done') h += '<div class="vs-chip vs-bedchip" style="left:47%;top:14%;">흉곽 오르내림 관찰 <b id="vs-breathchip">' + (r.observing ? r.breaths : Math.round(S.vitals.rr / 2)) + '</b>회</div>';
    } else if (id === 'cuff') {
      var c = S.cuff;
      h += cuffCardHTML();
      if (!c.placed) {
        h += '<button type="button" class="vs-cuff-drag' + (c.sub === 'place' ? ' grab' : '') + '" id="vs-cuff-drag" style="left:' + pctX(c.x) + ';top:' + pctY(c.y) + ';" aria-label="혈압 커프"><img src="assets/vs/cuff.webp" alt="" draggable="false"><span class="vs-draglbl">' + (c.sub === 'expose' ? '커프' : '커프 — 끌어서 팔에') + '</span></button>';
        if (c.sub === 'locate') h += tgtHTML(ARM.brachial.x, ARM.brachial.y, ARM.brachial.r, '상완동맥', '팔오금 안쪽 · 촉진', 'data-act="vs-brachial-tap"', 'vs-brachial-tgt');
        if (c.sub === 'place') {
          h += '<div class="vs-cuffz" id="vs-cuffz" style="left:' + pctX(ARM.cuffX) + ';top:' + pctY(ARM.cuffY) + ';"><span>팔오금 2~3cm 위</span></div>';
        }
      }
      if (c.sub === 'fit') h += fitTrackHTML();
    } else if (id === 'steth') {
      var st = S.steth;
      h += stethCardHTML();
      if (!st.placed) {
        var armedS = S.armed === 'swab';
        h += '<button type="button" class="vs-steth-drag' + (st.sub === 'place' ? ' grab' : '') + '" id="vs-steth-drag" style="left:' + pctX(st.x) + ';top:' + pctY(st.y) + ';" aria-label="청진기"><img src="assets/vs/stetho.webp" alt="" draggable="false"><span class="vs-draglbl">' + (st.sub === 'place' ? '청진기 — 끌어서 상완동맥 위로' : '청진기') + '</span></button>';
        if (!st.ear) h += '<button type="button" class="vs-part vs-part-ear' + (armedS ? ' armhit' : '') + '" data-act="vs-steth-ear" style="left:' + pctX(st.x - 14) + ';top:' + pctY(st.y - 52) + ';"><span>귀꽂이</span></button>';
        if (!st.dia) h += '<button type="button" class="vs-part vs-part-dia' + (armedS ? ' armhit' : '') + '" data-act="vs-steth-dia" style="left:' + pctX(st.x + 2) + ';top:' + pctY(st.y + 62) + ';"><span>판</span></button>';
        if (st.sub === 'clean' && !armedS) h += '<div class="vs-chip vs-armedhint" style="left:52%;top:82%;">트레이에서 <b>소독솜</b>을 먼저 고르세요</div>';
        if (st.sub === 'place') h += tgtHTML(ARM.steth.x, ARM.steth.y, ARM.steth.r, '상완동맥 위', '커프 아래 팔오금 안쪽', '', 'vs-brachial-tgt vs-stethtgt');
      }
    } else if (id === 'bp') {
      var b = S.bp;
      h += bpCardHTML();
      h += '<div class="vs-chip vs-bpchip" style="left:auto;right:2%;top:2%;">' + (b.sub === 'done' ? 'BP ' + S.vitals.sys + '/' + S.vitals.dia + ' mmHg ✓' : (b.sound ? '♪ 코로트코프음 들리는 중' : '청진 중…')) + '</div>';
      if (b.sub === 'pump' || b.sub === 'deflate') {
        h += '<button type="button" class="vs-bulb' + (b.sub === 'pump' ? ' pulse' : '') + '" data-act="vs-bp-pump" aria-label="압력 펌프"><img src="assets/vs/bulb.webp" alt="" draggable="false"><span>' + (b.sub === 'pump' ? '누르면 +' + BP_STEP + ' mmHg' : '가압 완료') + '</span></button>';
      }
    } else if (id === 'aftercare') {
      h += afterCardHTML();
    } else if (id === 'observe') {
      var o = S.obs;
      h += obsCardHTML();
      h += '<div class="vs-chip vs-bedchip" style="left:auto;right:2%;top:2%;">촉정 완료 — BT ' + fmt1(S.vitals.bt) + '℃ · PR ' + S.vitals.hr + ' · RR ' + S.vitals.rr + ' · BP ' + S.vitals.sys + '/' + S.vitals.dia + '</div>';
    } else if (id === 'record') {
      var w = S.waste;
      var n = (w.sorted.swab ? 1 : 0) + (w.sorted.pack ? 1 : 0);
      if (w.sorted.pack) h += '<div class="vs-binitem" style="left:20%;top:34%;"><span class="vs-bin-ic">' + ic('pack') + '</span></div>';
      if (w.sorted.swab) h += '<div class="vs-binitem" style="left:78%;top:34%;"><span class="vs-bin-ic">' + ic('swab') + '</span></div>';
      h += '<div class="vs-card vs-stepcard vs-wstcard" style="left:1.2%;top:2%;"><div class="t">♻️ 폐기물 분리</div>' +
        '<span class="' + (w.sorted.pack ? 'ok' : '') + '">포장재(봉지) → 일반 폐기물함</span>' +
        '<span class="' + (w.sorted.swab ? 'ok' : '') + '">알코올 솜·탐침 덮개 → 의료폐기물 전용 용기</span>' +
        '<span class="' + (S.hyg3.done ? 'ok' : '') + '">마무리 손위생</span>' +
        '<span class="' + (S.record.submitted ? 'ok' : '') + '">간호기록지 작성·서명</span>' +
        '<div class="note" style="margin-top:4px;">분리배출 ' + n + '/2</div></div>';
    }
    var __scV = null; try { var __pv = M.refs.ov.querySelector('#vs-verifypanel'); if (__pv) __scV = __pv.scrollTop; } catch (ePv) {}
    M.refs.ov.innerHTML = h;
    if (__scV != null) { try { var __pv2 = M.refs.ov.querySelector('#vs-verifypanel'); if (__pv2) __pv2.scrollTop = __scV; } catch (ePv2) {} }
  }
  var TOOLS = {};
  function toolsOf(id) {
    if (id === 'temp') return [
      { key: 'swab', name: '소독솜', sub: '탐침 끝 닦기', kind: 'swab' },
      { key: 'cover', name: '1회용 탐침 덮개', sub: '탐침에 끼우기', kind: 'cover' }
    ];
    if (id === 'pulse') return [
      { key: 'fingers', name: '검지·중지 손가락', sub: '요골동맥 촉진', kind: 'fingers' },
      { key: 'thumb', name: '엄지손가락', sub: '맥박 촉진(주의)', kind: 'thumb' }
    ];
    if (id === 'steth') return [{ key: 'swab', name: '소독솜', sub: '귀꽂이·판 소독', kind: 'swab' }];
    if (id === 'record') return [
      { key: 'pack', name: '포장재(봉지)', sub: '일반 폐기물', kind: 'pack' },
      { key: 'swab', name: '알코올 솜·탐침 덮개', sub: '의료폐기물', kind: 'swab' }
    ];
    return TOOLS[id] || null;
  }
  function toolDone(key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'temp') return key === 'swab' ? !!S.temp.cleaned : (key === 'cover' ? !!S.temp.covered : false);
    if (id === 'pulse') return key === 'fingers' ? (S.pulse.placed && S.pulse.hand === 'fingers') : false;
    if (id === 'steth') return key === 'swab' ? !!(S.steth.ear && S.steth.dia) : false;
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
        var badTxt = bad ? '불필요' : (on ? '담음' : '');
        list.insertAdjacentHTML('beforeend', '<button type="button" class="vs-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else if (toolsOf(id) && toolsOf(id).length) {
      M.refs.tray.classList.remove('hidden'); list.classList.add('single');
      M.refs.trayTitle.textContent = '이번 단계 도구'; M.refs.traySub.textContent = '눌러서 고른 뒤 무대를 누르거나, 그대로 끌어다 놓으세요';
      toolsOf(id).forEach(function (tl) {
        var done = toolDone(tl.key), armed = S.armed === tl.key;
        list.insertAdjacentHTML('beforeend', '<button type="button" class="vs-tray-item' + (armed ? ' armed' : '') + (done ? ' sel' : '') + '" data-tool="' + tl.key + '"><span class="tic">' + ic(tl.kind) + '</span><b>' + esc(tl.name) + '</b><small>' + (done ? '완료 ✓' : armed ? '무대를 누르세요' : esc(tl.sub)) + '</small></button>');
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
      h = '<button type="button" class="vs-cta sub" data-act="vs-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var ready = S.prep.sel.length >= okN;
      h = '<button type="button" class="vs-cta" data-act="vs-prep-done"' + (ready ? '' : ' disabled') + '>준비 완료 →</button>';
    } else if (id === 'verify') {
      var v = S.verify;
      var ok = v.matched.name && v.matched.reg && v.matched.birth && v.rest && v.explained;
      h = '<button type="button" class="vs-cta" data-act="vs-verify-done"' + (ok ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'record') {
      if (S.waste.done && !S.hyg3.done) h = '<button type="button" class="vs-cta" data-act="vs-final-hyg">마무리 손위생</button>';
      else if (S.waste.done && S.hyg3.done && !S.record.open && !S.done) h = '<button type="button" class="vs-cta" data-act="vs-open-record">간호기록지 작성 →</button>';
    }
    M.refs.cta.innerHTML = h;
  }

  /* ═══════════════════════════════════════════════════════════════
     실시간 렌더(updateLive) · 루프
     ═══════════════════════════════════════════════════════════════ */
  function updateLive() {
    if (!M || !S || !M.refs.svg) return;
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'temp') {
      var t = S.temp;
      if (!t.inserted && !S.drag) {
        var th = $('vs-thermo-drag');
        if (th) { th.style.left = pctX(t.x); th.style.top = pctY(t.y); }
      }
      var lcd = $('vs-lcdtx');
      if (lcd) lcd.textContent = t.measured ? fmt1(S.vitals.bt) + '℃' : (t.sub === 'measure' ? String(Math.max(1, Math.ceil(TEMP_HOLD - (t.hold || 0)))) : '---');
      var bt = $('vs-btval'); if (bt && t.measured) bt.textContent = fmt1(S.vitals.bt);
    }
    if (id === 'pulse') {
      var p = S.pulse;
      var bn = $('vs-beatn'); if (bn && !p.counted && !p.measured) bn.textContent = String(p.measuring ? p.beats : 0);
      var pb = $('vs-pulsebeat'); if (pb) pb.classList.toggle('on', p.measuring);
      var pd = $('vs-kpdisp'); if (pd && p.sub === 'input') pd.textContent = p.input || '—';
      var prn = $('vs-pulsenote');
      if (prn && p.measuring) prn.textContent = '맥박 세는 중… ' + p.beats + '회 · 남은 시간 ' + Math.max(0, Math.ceil(MEASURE_PULSE - p.t)) + '초';
    }
    if (id === 'resp') {
      var r = S.resp;
      var gl = $('vs-chestglow');
      if (gl) {
        if (r.observing) {
          var ph = (performance.now() / 1000) * (S.vitals.rr / 60) * 2 * Math.PI * 2.2;
          var s = 1 + Math.sin(ph) * 0.06;
          gl.setAttribute('transform', 'translate(' + CHEST.x + ' ' + CHEST.y + ') scale(1 ' + s.toFixed(3) + ') translate(' + (-CHEST.x) + ' ' + (-CHEST.y) + ')');
          gl.setAttribute('opacity', (0.55 + 0.45 * Math.sin(ph)).toFixed(2));
        }
      }
      var brn = $('vs-breathn'); if (brn && !r.counted && !r.measured) brn.textContent = String(r.observing ? r.breaths : 0);
      var bch = $('vs-breathchip'); if (bch && r.observing) bch.textContent = String(r.breaths);
      var pd2 = $('vs-kpdisp'); if (pd2 && r.sub === 'input') pd2.textContent = r.input || '—';
      var rpn = $('vs-respnote');
      if (rpn && r.observing) rpn.textContent = '흉곽 오르내림 ' + r.breaths + '회 · 남은 시간 ' + Math.max(0, Math.ceil(MEASURE_RESP - r.t)) + '초';
    }
    if (id === 'cuff') {
      var c = S.cuff;
      if (!c.placed && !S.drag) {
        var cd = $('vs-cuff-drag');
        if (cd) { cd.style.left = pctX(c.x); cd.style.top = pctY(c.y); }
      }
      var fk = $('vs-fitknob');
      if (fk) {
        var span = FITTRACK.yBottom - FITTRACK.yTop;
        var y = FITTRACK.yBottom - clamp(c.fit || 0, 0, 1) * span;
        fk.style.top = ((y - FITTRACK.yTop) / span * 100).toFixed(2) + '%';
        var fl = $('vs-fitlbl'), fl2 = $('vs-fitlbl2'); if (fl) fl.textContent = Math.round(c.fit * 100) + '%'; if (fl2) fl2.textContent = Math.round(c.fit * 100) + '%';
        fk.classList.toggle('good', c.fit >= FIT_LO && c.fit <= FIT_HI);
      }
    }
    if (id === 'steth') {
      var st = S.steth;
      if (!st.placed && !S.drag) {
        var sd = $('vs-steth-drag');
        if (sd) { sd.style.left = pctX(st.x); sd.style.top = pctY(st.y); }
      }
    }
    if (id === 'bp') {
      var b = S.bp;
      var gv = $('vs-gval'); if (gv) gv.textContent = String(Math.round(b.gauge));
      var nd = $('vs-needle'); if (nd) nd.setAttribute('transform', 'rotate(' + needleAngle(b.gauge).toFixed(1) + ' 60 60)');
      var sc = $('vs-syscap'); if (sc) sc.textContent = b.sysCap != null ? String(b.sysCap) : '--';
      var dc = $('vs-diacap'); if (dc) dc.textContent = b.diaCap != null ? String(b.diaCap) : '--';
      var koro = $('vs-koro'); if (koro) koro.classList.toggle('on', !!b.sound);
      var bpn = $('vs-bpnote');
      if (bpn) {
        var tmin = S.vitals.sys + 30, msg;
        if (b.sub === 'lock') msg = '조절 밸브를 먼저 잠그세요';
        else if (b.sub === 'pump') msg = '목표 가압: ' + tmin + ' mmHg 이상 (수축기 추정 ' + S.vitals.sys + ' + 30) · 현재 ' + Math.round(b.gauge) + ' mmHg';
        else if (b.sub === 'deflate') msg = b.deflating ? (b.sysCap == null ? '감압 중… 첫 소리가 들리면 [수축기 포착]' : '감압 중… 소리가 사라지면 [이완기 포착]') : '감압 대기 — [감압 시작]을 누르세요';
        else msg = '측정 완료 — ' + S.vitals.sys + '/' + S.vitals.dia + ' mmHg';
        bpn.textContent = msg;
      }
      var bpc = document.querySelector('.vs-bpchip');
      if (bpc) bpc.textContent = b.sub === 'done' ? 'BP ' + S.vitals.sys + '/' + S.vitals.dia + ' mmHg ✓' : (b.sound ? '♪ 코로트코프음 들리는 중' : '청진 중…');
      var bbtn = document.querySelector("[data-act='vs-bp-deflate']"); if (bbtn) bbtn.textContent = b.deflating ? '감압 멈춤' : '③ 감압 시작';
    }
    if (id === 'observe') {
      var ob = $('vs-obsbar'); if (ob) ob.style.width = Math.round(Math.min(1, (S.obs.hold || 0) / OBS_HOLD) * 100) + '%';
    }
  }

  function loop(ts) {
    if (!M || M.dead) return;
    var dt = Math.min(0.08, Math.max(0, (ts - M.last) / 1000)); M.last = ts;
    var el = Math.floor((Date.now() - S.startAt) / 1000);
    if (el !== M.lastClock) { M.lastClock = el; if (M.refs.elapsed) M.refs.elapsed.textContent = mmss(Math.min(el, 999)); }
    var id = STEPS[curStepIdx()].id;
    if (S.complete) {
      var c = S.complete; c.t -= dt;
      if (c.t <= 0) finishCountdown(); else updateCountdownUI();
    } else {
      if (id === 'temp') tickTemp(dt);
      if (id === 'pulse') tickPulse(dt);
      if (id === 'resp') tickResp(dt);
      if (id === 'bp') tickBp(dt);
      if (id === 'observe') tickObs(dt);
    }
    updateLive();
    M.raf = requestAnimationFrame(loop);
  }
  function tickTemp(dt) {
    var t = S.temp; if (!t || t.sub !== 'measure' || t.measured) return;
    t.hold = (t.hold || 0) + dt;
    var n = Math.max(1, Math.ceil(TEMP_HOLD - t.hold));
    var lcd = $('vs-lcdtx'); if (lcd) lcd.textContent = String(n);
    if (t.hold >= TEMP_HOLD) {
      t.measured = true; t.reading = S.vitals.bt; t.sub = 'read';
      fx('beep_temp');
      toast('액와 체온 측정 완료 — BT ' + fmt1(S.vitals.bt) + '℃', 'ok');
      paintScene(); paintOverlay(); instRefresh();
    }
  }
  function tickPulse(dt) {
    var p = S.pulse; if (!p || !p.measuring) return;
    p.t += dt;
    var tg = S.vitals.hr;
    p.beats = Math.min(tg, Math.floor(p.t / MEASURE_PULSE * tg));
    if (p.t - (p._fxT || 0) >= 0.42) { p._fxT = p.t; fx('pulse_tick'); }
    if (p.t >= MEASURE_PULSE) {
      p.measuring = false; p.t = MEASURE_PULSE; p.beats = tg; p.counted = true; p.sub = 'input'; p.input = '';
      toast('1분 측정 완료 — 맥박 ' + tg + '회/분. 숫자판으로 분당 맥박수를 입력하세요', 'ok');
      paintOverlay(); instRefresh();
    }
  }
  function tickResp(dt) {
    var r = S.resp; if (!r || !r.observing) return;
    r.t += dt;
    var half = Math.round(S.vitals.rr / 2);
    r.breaths = Math.min(half, Math.floor(r.t / MEASURE_RESP * half));
    if (r.t - (r._fxT || 0) >= 0.42) { r._fxT = r.t; fx('pulse_tick'); }
    if (r.t >= MEASURE_RESP) {
      r.observing = false; r.t = MEASURE_RESP; r.breaths = half; r.counted = true; r.sub = 'input'; r.input = '';
      toast('30초 관찰 완료 — 흉곽 오르내림 ' + half + '회. 분당 호흡수(×2)를 입력하세요', 'ok');
      paintScene(); paintOverlay(); instRefresh();
    }
  }
  function tickBp(dt) {
    var b = S.bp; if (!b || b.sub !== 'deflate') return;
    var v = S.vitals;
    b.sound = b.deflating && b.gauge <= v.sys + 0.01 && b.gauge > v.dia;
    if (b.sound) {
      b.koroT = (b.koroT == null ? 0 : b.koroT) - dt;
      if (b.koroT <= 0) { fx('korotkoff'); b.koroT = 60 / Math.max(40, v.hr || 80); }
    } else b.koroT = 0;
    if (!b.deflating) return;
    b.tick += dt;
    while (b.tick >= BP_TICK) {
      b.tick -= BP_TICK;
      b.gauge = Math.max(0, b.gauge - BP_TICK_MMHG);
      if (b.sysCap == null && b.gauge < v.sys - BP_TOL) { bpMissed('수축기를 놓쳤어요 — 조금 더 높게 가압한 뒤 다시 측정하세요'); return; }
      if (b.sysCap != null && b.diaCap == null && b.gauge < v.dia - BP_TOL) { bpMissed('이완기를 놓쳤어요 — 다시 가압해 측정하세요'); return; }
      if (b.gauge <= 0) { bpMissed('소리가 사라진 뒤에도 포착하지 못했어요 — 다시 측정하세요'); return; }
    }
  }
  function bpMissed(msg) {
    var b = S.bp; if (!b) return;
    b.deflating = false; b.gauge = 0; b.sysCap = null; b.diaCap = null; b.sound = false; b.sub = 'pump'; b.attempts = (b.attempts || 0) + 1; b.tick = 0;
    toast(msg, 'info');
    paintScene(); paintOverlay(); instRefresh();
  }
  function tickObs(dt) {
    var o = S.obs; if (!o) return;
    if (o.holding && !o.observed && o.checked) {
      o.hold = Math.min(OBS_HOLD, (o.hold || 0) + dt);
      if (o.hold >= OBS_HOLD) {
        o.observed = true; o.holding = false; S.drag = null;
        o.reported = S.findings.length > 0;
        if (S.findings.length) toast('보고 완료 ✓ — ' + findingsText(S.findings) + ' 소견을 담당 간호사에게 보고', 'ok');
        else toast('3초 관찰 완료 ✓ — 이상 소견 없음, 경과 관찰', 'ok');
        completeStep(S.findings.length ? ('이상 소견 판단·보고 완료 — ' + findingsText(S.findings)) : '이상 소견 없음 — 관찰 완료');
      }
    }
  }
  /* ═══════════════════════════════════════════════════════════════
     모달: 손위생 · EMR · 간호기록지 · 성적표 · 나가기 확인
     ═══════════════════════════════════════════════════════════════ */
  function hygState() {
    if (!S) return null;
    if (S._hygMode === 'final') return S.hyg3;
    return S.hyg;
  }
  function openHyg(mode, method) { S._hygMode = mode; S._hygMethod = method || 'gel'; var hy = hygState(); hy.open = true; hy.phase = 'idle'; hy.method = method || 'gel'; hy.step = 0; hy.prog = 0; hy.moved = 0; hy.need = 0; hy.down = false; hy.doneSteps = []; if (S.drag && S.drag.mode === 'hyg') S.drag = null; syncModals(); }
  function closeHyg() { var hy = hygState(); if (hy) { hy.open = false; hy.phase = 'idle'; hy.down = false; hy.moved = 0; } S._hygMode = null; if (S.drag && S.drag.mode === 'hyg') S.drag = null; syncModals(); }
  function hygStart() { var hy = hygState(); if (!hy) return; hy.phase = 'step'; hy.step = 0; hy.prog = 0; hy.moved = 0; hy.need = 0; hy.down = false; hy.doneSteps = []; fx(hy.method === 'gel' ? 'hyg_pump' : 'tap'); syncModals(); }
  function hygInRing(hy, px, py, w, h) {
    var cur = HYG_STEPS[Math.min(5, hy.step)]; if (!cur) return false;
    var cx = cur.cx * w, cy = cur.cy * h;
    var nx = (px - cx) / (w * 0.15), ny = (py - cy) / (h * 0.24);
    return (nx * nx + ny * ny) <= 1.0;
  }
  function hygMove(cx, cy) {
    var hy = hygState(); var d = S && S.drag;
    if (!M || !hy || hy.phase !== 'step' || !d || d.mode !== 'hyg') return;
    var f = document.querySelector('.vs-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.vs-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('vs-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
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
    if (mode === 'final') S.hyg3.done = true;
    else S.hyg.count = (S.hyg.count || 0) + 1;
    S._hygMode = null;
    syncModals(); paintHud(); paintCta(); instRefresh(); paintOverlay();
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
    var h = '<div class="vs-cover" id="vs-hyg-cover"><div class="vs-hygcard">' +
      '<div class="vs-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="vs-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="vs-hyg-body">' +
        '<div class="vs-hyg-frame" id="vs-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
          '<svg class="vs-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="vs-hyg-img" id="vs-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="vs-hyg-ring" id="vs-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="vs-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="vs-hyg-step">' + methodName + '</div><div class="vs-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="vs-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="vs-hyg-cta"><button type="button" data-act="vs-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="vs-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="vs-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="vs-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="vs-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="vs-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="vs-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, e = S.emr || {};
    return '<div class="vs-emr" id="vs-emr"><div class="vs-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="vs-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="vs-emr-sec"><div class="h">대상자</div>' +
        '<div class="vs-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="vs-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="vs-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="vs-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="vs-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="vs-emr-row"><span>알레르기</span><b>' + esc(p.allergy || '없음') + '</b></div>' +
        '<div class="vs-emr-row"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div></div>' +
      '<div class="vs-emr-sec"><div class="h">처방 (활력징후)</div>' +
        '<div class="vs-emr-rx">' + esc(S.rxText) + '</div>' +
        (e.order ? '<div class="vs-emr-row" style="margin-top:4px;"><span>처방</span><b>' + esc(e.order) + '</b></div>' : '') +
        (e.note ? '<div class="vs-emr-row"><span>주의</span><b>' + esc(e.note) + '</b></div>' : '') +
        '<div class="vs-emr-row"><span>측정 항목</span><b>액와 체온 · 요골동맥 맥박 · 호흡수 · 혈압</b></div>' +
        '<div class="vs-emr-row"><span>원칙</span><b>손위생 → 대상자 확인(개방형 질문+팔찌↔EMR) → 15~30분 안정 확인</b></div></div>' +
      '</div>';
  }
  function recordHTML() {
    var r = S.record, p = S.patient, v = S.vitals;
    var RCHECKS = recordChecks();
    var doneN = r.checks.filter(Boolean).length;
    var h = '<div class="vs-cover" id="vs-rec-cover"><div class="vs-record">' +
      '<div class="vs-rec-hd"><b>🗒 간호기록지 · 활력징후 측정</b><span class="stamp">' + stampText() + '</span><button type="button" class="x" data-act="vs-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;color:#24383c;">×</button></div>' +
      '<div class="vs-rec-body">' +
        '<div class="vs-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="vs-rec-cc"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div>' +
        '<div class="vs-rec-sec"><div class="lb">측정 결과 <em>직접 측정·확인한 값</em></div><div class="vs-rec-grid">' +
          '<div class="vs-rec-field"><span>체온(BT)</span><b>' + fmt1(v.bt) + '℃ (액와)</b></div>' +
          '<div class="vs-rec-field"><span>맥박(PR)</span><b>' + v.hr + '회/분 (요골동맥 · 규칙적)</b></div>' +
          '<div class="vs-rec-field"><span>호흡(RR)</span><b>' + v.rr + '회/분 (맥박 짚은 채 관찰)</b></div>' +
          '<div class="vs-rec-field"><span>혈압(BP)</span><b>' + v.sys + '/' + v.dia + ' mmHg</b></div>' +
          '<div class="vs-rec-field"><span>체온 측정</span><b>탐침 소독·1회용 덮개 · 겨드랑이 중앙 3초</b></div>' +
          '<div class="vs-rec-field"><span>혈압 측정</span><b>팔오금 2~3cm 위 · 손가락 1개 여유 · 2~3mmHg/초 감압</b></div>' +
          '<div class="vs-rec-field"><span>판단·보고</span><b>' + (S.findings.length ? esc(findingsText(S.findings)) + ' — 담당 간호사에게 보고' : '정상 범위 — 경과 관찰') + '</b></div>' +
          '<div class="vs-rec-field"><span>폐기물</span><b>알코올 솜·탐침 덮개→의료폐기물 · 포장재→일반</b></div>' +
        '</div></div>' +
        '<div class="vs-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RCHECKS.length + '</em></div><div class="vs-rec-checks">';
    RCHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="vs-rec-check' + (on ? ' on' : '') + '" data-act="vs-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="vs-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="vs-rec-resps">';
    RECORD_RESPS.forEach(function (t) { h += '<button type="button" class="vs-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="vs-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="vs-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="vs-rec-note" id="vs-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="vs-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="vs-rec-submit"' + (doneN === RCHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var h = '<div class="vs-cover" id="vs-res-cover"><div class="vs-result">' +
      '<div class="vs-res-top">' +
        '<div class="vs-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="vs-res-title"><div class="k">핵심기본간호술 4.1판 · 평가항목 1</div><h2>01 활력징후 측정</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="vs-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="vs-res-body">' +
        '<div class="vs-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="vs-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="vs-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="vs-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="vs-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="vs-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      (window.NS_CLINICAL_TIPS ? NS_CLINICAL_TIPS.simResultHTML(1) : '') +
      '<div class="vs-res-ft"><button type="button" class="retry" data-act="vs-retry">다시 연습하기</button><button type="button" class="exit" data-act="vs-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="vs-cover vs-exitcover" id="vs-exitcover"><div class="vs-exitcard" role="dialog" aria-modal="true" aria-labelledby="vs-exit-title">' +
      '<div class="vs-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="vs-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="vs-exit-actions"><button type="button" class="stay" data-act="vs-exit-stay">계속 연습</button><button type="button" class="leave" data-act="vs-exit-leave">나가기</button></div>' +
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
    var __hi = M.refs.fx.querySelector('#vs-hyg-img');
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
    if (id === 'verify') { S.verify = { matched: { name: false, reg: false, birth: false }, rest: false, explained: false }; }
    if (id === 'temp') { S.temp = newTemp(); }
    if (id === 'pulse') { S.pulse = newPulse(); }
    if (id === 'resp') { S.resp = newResp(); }
    if (id === 'cuff') { S.cuff = newCuff(); }
    if (id === 'steth') { S.steth = newSteth(); }
    if (id === 'bp') { S.bp = newBp(); }
    if (id === 'aftercare') { S.after = newAfter(); S.bp.sound = false; }
    if (id === 'observe') { S.obs = newObs(); }
    if (id === 'record') { S.waste = newWaste(); S.hyg3 = newHygDone(); S.record = newRecord(); }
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(1, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(),
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(1, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__VS2_SESSION = { key: window.__VS2_SESSION.key, S: S };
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
    M.homeBtn = M.root.querySelector('.vs-home');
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
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'vs-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
  function toolKind(key) { var id = STEPS[curStepIdx()].id, tl = toolsOf(id) || []; for (var k = 0; k < tl.length; k++) if (tl[k].key === key) return tl[k].kind; return 'box'; }
  function toolName(key) { var id = STEPS[curStepIdx()].id, tl = toolsOf(id) || []; for (var k = 0; k < tl.length; k++) if (tl[k].key === key) return tl[k].name; return key; }
  function nudgeTray(key) {
    if (!M || !M.root) return;
    var el = M.root.querySelector(".vs-tray-item[data-tool='" + key + "']");
    if (!el) return;
    el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge');
    setTimeout(function () { if (el && el.classList) el.classList.remove('nudge'); }, 680);
  }

  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'vs-hyg-cover') { closeHyg(); return; }
    if (t.id === 'vs-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.vs-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.vs-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#vs-fx')) return;
    if (S.complete && t.closest && t.closest('#vs-frame')) return;
    var i = curStepIdx(), id = STEPS[i].id;
    /* ── 트레이 항목 ── */
    var trIt = t.closest && t.closest('.vs-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key0 = trIt.getAttribute('data-tool');
      if (key0 === 'item' || !key0) return;
      if (toolDone(key0)) return;
      S.drag = { mode: 'tray', key: key0, x0: e.clientX, y0: e.clientY, moved: false, kind: toolKind(key0) };
      return;
    }
    /* ── 3/11 체온계 드래그(삽입 단계) ── */
    if (t.closest && t.closest('#vs-thermo-drag') && id === 'temp' && S.temp.sub === 'insert') {
      S.drag = { mode: 'thermo', x0: e.clientX, y0: e.clientY, tx0: S.temp.x, ty0: S.temp.y, moved: false };
      try { e.preventDefault(); } catch (erT) {}
      return;
    }
    /* ── 6/11 커프 드래그 ── */
    if (t.closest && t.closest('#vs-cuff-drag') && id === 'cuff' && (S.cuff.sub === 'expose' || S.cuff.sub === 'place')) {
      S.drag = { mode: 'cuff', x0: e.clientX, y0: e.clientY, cx0: S.cuff.x, cy0: S.cuff.y, moved: false };
      try { e.preventDefault(); } catch (erC) {}
      return;
    }
    /* ── 6/11 커프 여유 슬라이더 ── */
    if (t.closest && t.closest('#vs-fitknob, #vs-fittrack') && id === 'cuff' && S.cuff.sub === 'fit') {
      S.drag = { mode: 'fit', y0: e.clientY, fit0: S.cuff.fit };
      try { e.preventDefault(); } catch (erF) {}
      return;
    }
    /* ── 7/11 청진기 드래그 ── */
    if (t.closest && t.closest('#vs-steth-drag') && id === 'steth' && !S.steth.placed) {
      S.drag = { mode: 'steth', x0: e.clientX, y0: e.clientY, sx0: S.steth.x, sy0: S.steth.y, moved: false };
      try { e.preventDefault(); } catch (erS) {}
      return;
    }
    /* ── 10/11 3초 관찰·보고 누르기 ── */
    if (t.closest && t.closest('#vs-obsbtn') && id === 'observe' && S.obs.checked && !S.obs.observed) {
      S.obs.holding = true; S.obs.hold = 0; S.drag = { mode: 'obs' };
      try { e.preventDefault(); } catch (erO) {}
      return;
    }
    if (t.closest && t.closest('[data-act]')) {
      var tapEl = t.closest('[data-act]');
      if (S && e.pointerType && e.pointerType !== 'mouse') S._tapAct = { el: tapEl, x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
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
    if (d.mode === 'thermo') {
      var f0 = frameBox(); if (!f0) return;
      var kx = FW / f0.w, ky = FH / f0.h;
      var nx = clamp(d.tx0 + (e.clientX - d.x0) * kx, 80, 930);
      var ny = clamp(d.ty0 + (e.clientY - d.y0) * ky, 70, 560);
      if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 4) d.moved = true;
      S.temp.x = nx; S.temp.y = ny;
      var th = $('vs-thermo-drag'); if (th) { th.style.left = pctX(nx); th.style.top = pctY(ny); }
      return;
    }
    if (d.mode === 'cuff') {
      var f1 = frameBox(); if (!f1) return;
      var kx1 = FW / f1.w, ky1 = FH / f1.h;
      var cx = clamp(d.cx0 + (e.clientX - d.x0) * kx1, 120, 900);
      var cy = clamp(d.cy0 + (e.clientY - d.y0) * ky1, 90, 560);
      if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 4) d.moved = true;
      S.cuff.x = cx; S.cuff.y = cy;
      var cd = $('vs-cuff-drag'); if (cd) { cd.style.left = pctX(cx); cd.style.top = pctY(cy); }
      return;
    }
    if (d.mode === 'fit') {
      var f2 = frameBox(); if (!f2) return;
      var span = FITTRACK.yBottom - FITTRACK.yTop;
      var dy = (e.clientY - d.y0) * (FH / f2.h);
      var fit = clamp(d.fit0 - dy / span, 0, 1);
      S.cuff.fit = Math.round(fit * 100) / 100;
      return;
    }
    if (d.mode === 'steth') {
      var f3 = frameBox(); if (!f3) return;
      var kx3 = FW / f3.w, ky3 = FH / f3.h;
      var sx = clamp(d.sx0 + (e.clientX - d.x0) * kx3, 60, 930);
      var sy = clamp(d.sy0 + (e.clientY - d.y0) * ky3, 60, 560);
      if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 4) d.moved = true;
      S.steth.x = sx; S.steth.y = sy;
      var sd = $('vs-steth-drag'); if (sd) { sd.style.left = pctX(sx); sd.style.top = pctY(sy); }
      var pe = document.querySelector('.vs-part-ear'); if (pe) { pe.style.left = pctX(sx - 14); pe.style.top = pctY(sy - 52); }
      var pdd = document.querySelector('.vs-part-dia'); if (pdd) { pdd.style.left = pctX(sx + 2); pdd.style.top = pctY(sy + 62); }
      return;
    }
    if (d.mode === 'obs') return;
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
    var id = STEPS[curStepIdx()].id;
    S.drag = null;
    if (d.mode === 'thermo') {
      if (id === 'temp' && S.temp.sub === 'insert' && uv) {
        var sp = stageXY(uv);
        var dist = Math.hypot(sp.x - AXILLA.x, sp.y - AXILLA.y);
        if (dist <= AXILLA.r + 12) {
          if (!S.temp.cleaned) { addErr('temp-clean', '소독하지 않은 체온계를 사용하면 감염 위험이 있어요 — 소독솜으로 탐침 끝을 먼저 닦으세요', 'temp-clean', 2); resetThermoRest(); return; }
          if (!S.temp.covered) { addErr('temp-cover', '1회용 탐침 덮개를 끼우지 않았어요 — 탐침에 덮개를 끼운 뒤 삽입하세요', 'temp-cover', 2); resetThermoRest(); return; }
          doTempInsert();
        } else {
          resetThermoRest();
          if (d.moved) toast('체온계를 겨드랑이 중앙(점선 원)에 밀착시켜 삽입하세요', 'info');
        }
      }
      return;
    }
    if (d.mode === 'cuff') {
      if (id === 'cuff' && (S.cuff.sub === 'expose' || S.cuff.sub === 'place') && uv) {
        var sp2 = stageXY(uv);
        doCuffDrop(sp2.x, sp2.y, d.moved);
      }
      return;
    }
    if (d.mode === 'fit') {
      if (id === 'cuff' && S.cuff.sub === 'fit') {
        var c = S.cuff;
        if (c.fit >= FIT_LO && c.fit <= FIT_HI) {
          c.fit = FIT_MID; c.fitted = true; c.sub = 'done'; fx('snap');
          toast('커프 고정 ✓ — 팔오금 2~3cm 위 · 손가락 1개 여유', 'ok');
          completeStep('혈압 커프 착용 완료 — 팔오금 2~3cm 위 · 손가락 1개 여유');
          paintScene(); paintOverlay(); instRefresh();
        } else if (c.fit < FIT_LO) {
          addErr('fit-loose', '커프가 너무 헐거워요 — 손가락 하나가 들어갈 정도의 여유로 감으세요', 'fit-loose', 2);
        } else {
          addErr('fit-tight', '너무 꽉 조이면 혈류가 막혀 측정이 부정확해요 — 손가락 하나 들어갈 여유를 두세요', 'fit-tight', 2);
        }
      }
      return;
    }
    if (d.mode === 'steth') {
      if (id === 'steth' && !S.steth.placed && uv) {
        var sp3 = stageXY(uv);
        doStethDrop(sp3.x, sp3.y, d.moved);
      }
      return;
    }
    if (d.mode === 'obs') {
      if (id === 'observe' && !S.obs.observed) {
        S.obs.holding = false; S.obs.hold = 0;
        if (S.obs.checked) toast('3초 동안 계속 누르고 있어야 완료돼요', 'info');
        updateLive();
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
  }
  function onInputRoot(e) {
    var t = e.target; if (!t) return;
    if (t.id === 'vs-rec-note' && S.record) { S.record.note = t.value; return; }
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'vs-exitcover' || (tgtC.classList && tgtC.classList.contains('vs-cover')))) return;
    }
    if (e.target && e.target.id === 'vs-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#vs-emr') && !e.target.closest("[data-act='vs-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#vs-emr') && !e.target.closest("[data-act='vs-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var trIt = e.target.closest && e.target.closest('.vs-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key = trIt.getAttribute('data-tool');
      if (key === 'item') {
        var idx = Number(trIt.getAttribute('data-i')); var it = S.items[idx]; if (!it) return;
        if (!it.ok) {
          if (S.prep.wrong.indexOf(idx) < 0) {
            S.prep.wrong.push(idx);
            addErr('wrong-item', it.err || ('불필요한 물품: ' + it.name + ' — 이 처치에 필요하지 않아요'), 'prep-' + idx);
          }
          paintTray(); paintOverlay(); paintCta(); return;
        }
        if (S.prep.selMap[idx]) { delete S.prep.selMap[idx]; S.prep.sel = S.prep.sel.filter(function (x) { return x !== idx; }); fx('tap'); }
        else { if (S.prep.sel.length >= 12) { toast('카트 선반이 가득 찼어요 (최대 12개)', 'info'); return; } S.prep.selMap[idx] = true; S.prep.sel.push(idx); fx('pick'); }
        paintTray(); paintOverlay(); paintCta(); return;
      }
      if (key) {
        if (toolDone(key)) return;
        S.armed = (S.armed === key) ? null : key;
        fx('tap');
        paintTray(); instRefresh(); paintOverlay();
        return;
      }
    }
  }
  function handleAct(act, el) {
    var i = curStepIdx(), id = STEPS[i].id;
    if (act === 'vs-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'vs-exit-stay') { stayInSim(); return; }
    if (act === 'vs-exit-leave') { exitToHome(); return; }
    if (act === 'vs-count-skip') { skipCountdown(); return; }
    if (act === 'vs-retry') { retry(); return; }
    if (act === 'vs-exit') { exitToHome(); return; }
    if (act === 'vs-hyg') {
      var mode = i === 10 ? 'final' : 'main';
      openHyg(mode, el ? el.getAttribute('data-m') : 'gel'); return;
    }
    if (act === 'vs-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'vs-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'vs-hyg-close') { closeHyg(); return; }
    if (act === 'vs-hyg-start') { hygStart(); return; }
    if (S.complete) return;

    if (act === 'vs-match') {
      if (id !== 'verify') return;
      var mk = el.getAttribute('data-k'); S.verify.matched[mk] = !S.verify.matched[mk]; fx('tap');
      if (S.verify.matched[mk]) toast('입원팔찌 ↔ EMR 대조 일치 ✓', 'ok');
      paintOverlay(); paintCta(); return;
    }
    if (act === 'vs-rest') {
      if (id !== 'verify') return;
      S.verify.rest = !S.verify.rest; fx('tap');
      if (S.verify.rest) toast('측정 전 안정 확인 ✓ — 운동·흡연·카페인 후 15~30분 경과', 'ok');
      paintOverlay(); paintCta(); return;
    }
    if (act === 'vs-explain') {
      if (id !== 'verify') return;
      S.verify.explained = !S.verify.explained; fx('tap');
      if (S.verify.explained) toast('대상자에게 측정 목적·절차·자세를 설명 ✓', 'ok');
      paintOverlay(); paintCta(); return;
    }
    if (act === 'vs-verify-done') {
      if (id !== 'verify') return;
      var v = S.verify;
      if (!(v.matched.name && v.matched.reg && v.matched.birth && v.rest && v.explained)) return;
      if (S.hyg.count < 1) { addErr('hygiene', '환자 접촉 전 손위생을 먼저 수행하세요', 'verify-hyg', 2); return; }
      completeStep('손위생·입원팔찌↔EMR 대조·안정 확인·설명 완료'); return;
    }
    if (act === 'vs-prep-done') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      if (S.prep.sel.length < okN) return;
      completeStep('물품 준비 완료'); return;
    }
    /* ── 3/11 액와 체온 ── */
    if (act === 'vs-temp-tap') {
      if (id !== 'temp') return;
      var t = S.temp;
      if (t.inserted) return;
      if (t.sub === 'power') {
        t.powered = true; t.sub = 'clean'; fx('tap');
        toast("체온계 전원 켜짐 ✓ — LCD '---' 표시·삐 소리 확인. 소독솜으로 탐침 끝을 소독하세요", 'ok');
        paintScene(); paintOverlay(); paintTray(); instRefresh(); return;
      }
      if (S.armed === 'swab' || S.armed === 'cover') { applyTempTool(S.armed); return; }
      toast('트레이에서 소독솜·1회용 탐침 덮개를 고른 뒤 체온계를 누르세요', 'info'); return;
    }
    if (act === 'vs-temp-done') {
      if (id !== 'temp' || S.temp.sub !== 'read') return;
      completeStep('액와 체온 측정 완료 — BT ' + fmt1(S.vitals.bt) + '℃'); return;
    }
    /* ── 4/11 요골동맥 맥박 ── */
    if (act === 'vs-radial-tap') {
      if (id !== 'pulse' || S.pulse.sub !== 'place') return;
      if (S.armed === 'fingers') placeFingers();
      else if (S.armed === 'thumb') useThumb();
      else toast('트레이에서 검지·중지 손가락을 골라 요골동맥에 대세요', 'info');
      return;
    }
    if (act === 'vs-pulse-start') {
      if (id !== 'pulse' || S.pulse.sub !== 'measure' || S.pulse.measuring) return;
      S.pulse.measuring = true; S.pulse.t = 0; S.pulse.beats = 0; fx('tap');
      toast('맥박 세기 시작 — 1분간 규칙성과 횟수를 세세요', 'info');
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'vs-pulse-restart') {
      if (id !== 'pulse') return;
      S.pulse.sub = 'measure'; S.pulse.counted = false; S.pulse.measuring = false; S.pulse.t = 0; S.pulse.beats = 0; S.pulse.input = '';
      paintOverlay(); instRefresh(); return;
    }
    /* ── 5/11 호흡수 ── */
    if (act === 'vs-resp-start') {
      if (id !== 'resp' || S.resp.sub !== 'ready') return;
      S.resp.observing = true; S.resp.sub = 'count'; S.resp.t = 0; S.resp.breaths = 0; fx('tap');
      toast('맥박 짚은 채로 흉곽 오르내림 관찰 시작… 30초', 'info');
      paintScene(); paintOverlay(); instRefresh(); return;
    }
    if (act === 'vs-resp-say') {
      if (id !== 'resp' || S.resp.sub !== 'ready') return;
      S.resp.leaked = (S.resp.leaked || 0) + 1;
      addErr('resp-say', '대상자에게 “호흡 재겠습니다”라고 말하면 호흡이 의식적으로 변해요 — 맥박을 짚는 척하며 몰래 관찰하세요', 'resp-say', 2);
      return;
    }
    if (act === 'vs-resp-restart') {
      if (id !== 'resp') return;
      S.resp.sub = 'ready'; S.resp.observing = false; S.resp.counted = false; S.resp.t = 0; S.resp.breaths = 0; S.resp.input = '';
      paintScene(); paintOverlay(); instRefresh(); return;
    }
    /* ── 6/11 커프 ── */
    if (act === 'vs-arm-expose') {
      if (id !== 'cuff' || S.cuff.sub !== 'expose') return;
      S.cuff.exposed = true; S.cuff.sub = 'locate'; fx('tap');
      toast('소매를 걷고 팔을 심장 같은 높이로 ✓ — 팔오금 안쪽 상완동맥을 촉진하세요', 'ok');
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'vs-brachial-tap') {
      if (id !== 'cuff' || S.cuff.sub !== 'locate') return;
      S.cuff.located = true; S.cuff.sub = 'place'; fx('tap');
      toast('상완동맥 촉진 ✓ — 수축기 추정 ' + S.vitals.sys + ' mmHg · 가압 목표는 +30 = ' + (S.vitals.sys + 30) + ' mmHg', 'ok');
      paintOverlay(); instRefresh(); return;
    }
    /* ── 7/11 청진기 ── */
    if (act === 'vs-steth-ear' || act === 'vs-steth-dia') {
      if (id !== 'steth') return;
      if (S.armed !== 'swab') { toast('트레이에서 소독솜을 먼저 고르세요', 'info'); return; }
      var stt = S.steth;
      if (act === 'vs-steth-ear') {
        if (stt.ear) return;
        stt.ear = true; fx('swab'); toast('청진기 귀꽂이(ear piece) 소독 ✓', 'ok');
      } else {
        if (stt.dia) return;
        stt.dia = true; fx('swab'); toast('청진기 판(diaphragm) 소독 ✓', 'ok');
      }
      if (stt.ear && stt.dia && stt.sub === 'clean') {
        stt.sub = 'place'; S.armed = null;
        toast('청진기 소독 완료 ✓ — 청진기를 끌어 커프 아래 팔오금 안쪽 상완동맥 위에 대세요', 'ok');
      }
      paintTray(); paintOverlay(); instRefresh(); return;
    }
    /* ── 8/11 혈압 ── */
    if (act === 'vs-bp-lock') {
      if (id !== 'bp' || S.bp.sub !== 'lock') return;
      S.bp.locked = true; S.bp.sub = 'pump'; fx('click_sharp');
      toast('조절 밸브 잠김 ✓ — [압력 펌프]를 눌러 ' + (S.vitals.sys + 30) + ' mmHg 이상 가압하세요', 'ok');
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'vs-bp-pump') {
      if (id !== 'bp' || !S.bp.locked || S.bp.sub === 'done' || S.bp.sub === 'lock') return;
      var b = S.bp, tmin = S.vitals.sys + 30;
      b.gauge = Math.min(BP_MAX, b.gauge + BP_STEP); fx('hyg_pump');
      if (b.gauge > BP_OVER) { addErr('bp-over', '과도한 가압 — 200 mmHg 이상 올리면 환자에게 불편·손상을 줍니다', 'bp-over', 2); b.gauge = 205; }
      if (b.gauge >= tmin && b.sub === 'pump') {
        b.sub = 'deflate'; b.notified = true; b.tick = 0;
        toast('가압 완료 ' + Math.round(b.gauge) + ' mmHg ✓ — [감압 시작]으로 2~3 mmHg/초로 천천히 내리세요', 'ok');
      }
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'vs-bp-deflate') {
      if (id !== 'bp') return;
      var bd = S.bp, tm = S.vitals.sys + 30;
      if (bd.sub === 'pump') { toast('부족 가압 — 먼저 ' + tm + ' mmHg 이상 올리세요', 'info'); return; }
      if (bd.sub !== 'deflate') return;
      bd.deflating = !bd.deflating; bd.tick = 0; if (bd.deflating) fx('tap');
      if (bd.deflating) toast('감압 시작 — 천천히 내려갑니다. 첫 소리가 들리면 [수축기 포착]', 'info');
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'vs-bp-fast') {
      if (id !== 'bp' || S.bp.sub === 'done' || S.bp.sub === 'lock') return;
      var bf = S.bp, tmf = S.vitals.sys + 30;
      if (bf.sub === 'pump') {
        addErr('bp-under', '부족 가압 — 수축기 추정 + 30 = ' + tmf + ' mmHg 이상 올린 뒤 감압하세요', 'bp-under', 2);
        bf.gauge = 0; paintOverlay(); instRefresh(); return;
      }
      addErr('bp-fast', '감압이 너무 빨라요 — 1초에 2~3 mmHg로 천천히 내리세요', 'bp-fast', 2);
      bf.deflating = false; bf.gauge = 0; bf.sysCap = null; bf.diaCap = null; bf.sound = false; bf.sub = 'pump'; bf.notified = false; bf.attempts = (bf.attempts || 0) + 1;
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'vs-bp-sys') {
      if (id !== 'bp' || S.bp.sub !== 'deflate') return;
      var bs = S.bp, sys = S.vitals.sys;
      if (!bs.deflating) { toast('먼저 [감압 시작]을 누르세요', 'info'); return; }
      if (bs.sysCap != null) { toast('수축기는 이미 포착했어요', 'info'); return; }
      if (bs.gauge > sys + BP_TOL) { toast('아직 첫 소리가 들리지 않았어요 — 첫 소리가 들리는 순간 누르세요', 'info'); return; }
      if (bs.gauge < sys - BP_TOL) { bpMissed('수축기를 놓쳤어요 — 조금 더 높게 가압한 뒤 다시 측정하세요'); return; }
      bs.sysCap = sys; fx('tap');
      toast('수축기 포착 ✓ ' + sys + ' mmHg — 계속 감압하며 소리가 사라질 때 [이완기 포착]', 'ok');
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'vs-bp-dia') {
      if (id !== 'bp' || S.bp.sub !== 'deflate') return;
      var bdia = S.bp, dia = S.vitals.dia;
      if (bdia.sysCap == null) { toast('먼저 수축기(첫 소리)를 포착하세요', 'info'); return; }
      if (!bdia.deflating) { toast('먼저 [감압 시작]을 누르세요', 'info'); return; }
      if (bdia.gauge > dia + BP_TOL) { toast('아직 소리가 들려요 — 소리가 완전히 사라지는 순간 누르세요', 'info'); return; }
      if (bdia.gauge < dia - BP_TOL) { bpMissed('이완기를 놓쳤어요 — 다시 가압해 측정하세요'); return; }
      bdia.diaCap = dia; bdia.deflating = false; bdia.sound = false; bdia.gauge = dia; bdia.sub = 'done';
      toast('혈압 측정 완료 — ' + S.vitals.sys + '/' + S.vitals.dia + ' mmHg', 'ok');
      completeStep('혈압 측정 완료 — BP ' + S.vitals.sys + '/' + S.vitals.dia + ' mmHg');
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'vs-bp-reset') {
      if (id !== 'bp' || S.bp.sub !== 'done') return;
      S.bp.sub = 'pump'; S.bp.gauge = 0; S.bp.deflating = false; S.bp.sysCap = null; S.bp.diaCap = null; S.bp.sound = false; S.bp.notified = false; S.bp.locked = true;
      toast('다시 가압하세요 — 목표 ' + (S.vitals.sys + 30) + ' mmHg', 'info');
      paintOverlay(); instRefresh(); return;
    }
    /* ── 9/11 정리 ── */
    if (act === 'vs-after') {
      if (id !== 'aftercare') return;
      var k = el.getAttribute('data-k'), a = S.after;
      if (a[k]) return;
      if (k === 'air') { S.bp.gauge = 0; a.air = true; toast('커프 공기를 완전히 뺐어요 ✓', 'ok'); }
      else if (k === 'cuffOff') { if (!a.air) { toast('먼저 커프 공기를 완전히 빼세요', 'info'); return; } a.cuffOff = true; toast('커프 제거 ✓', 'ok'); }
      else if (k === 'thermoOff') { a.thermoOff = true; toast('체온계 전원을 끄고 용기에 넣음 ✓', 'ok'); }
      else if (k === 'stethClean') { a.stethClean = true; toast('소독솜으로 청진기 귀꽂이·판 재소독 ✓', 'ok'); }
      else if (k === 'thermoClean') { a.thermoClean = true; toast('소독솜으로 체온계 탐침 재소독 ✓', 'ok'); }
      else if (k === 'bed') {
        if (!(a.air && a.cuffOff && a.thermoOff && a.stethClean && a.thermoClean)) { toast('먼저 커프·체온계·청진기 정리와 재소독을 마치세요', 'info'); return; }
        a.bed = true; toast('침상 난간 올리고 의복·이불 정돈 — 편안한 자세 ✓', 'ok');
      }
      fx('tap');
      paintScene(); paintOverlay(); instRefresh();
      if (a.air && a.cuffOff && a.thermoOff && a.stethClean && a.thermoClean && a.bed && !S.complete) completeStep('정리·재소독·대상자 편안한 자세 완료');
      return;
    }
    /* ── 10/11 판단·보고 ── */
    if (act === 'vs-obs-chip') {
      if (id !== 'observe' || S.obs.checked) return;
      var kk = el.getAttribute('data-k'); S.obs.sel[kk] = !S.obs.sel[kk]; fx('tap');
      paintOverlay(); return;
    }
    if (act === 'vs-obs-check') {
      if (id !== 'observe' || S.obs.checked) return;
      var sel = OBS_ORDER.filter(function (k2) { return S.obs.sel[k2]; });
      var req = S.findings.length ? S.findings.slice() : ['normal'];
      var same = sel.length === req.length && sel.every(function (k3) { return req.indexOf(k3) >= 0; });
      if (!same) {
        S.obs.wrongN = (S.obs.wrongN || 0) + 1;
        if (S.obs.wrongN === 1) addErr('obs-judge', '이상 소견 판단이 달라요 — 측정값을 정상 범위와 다시 비교하세요', 'obs-judge', 2);
        else toast('아직 판단이 달라요 — 정상 범위와 다시 비교해 보세요', 'info');
        paintOverlay(); return;
      }
      S.obs.checked = true;
      fx('ok');
      toast('판단 완료 ✓ — ' + (S.findings.length ? findingsText(S.findings) + ' 소견! 3초간 눌러 보고하세요' : '정상 범위 — 3초 관찰 확인'), 'ok');
      paintOverlay(); instRefresh(); return;
    }
    /* ── 11/11 폐기물·기록 ── */
    if (act === 'vs-final-hyg') { openHyg('final', 'gel'); return; }
    if (act === 'vs-open-record') { fx('tap'); openRecord(); return; }
    if (act === 'vs-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'vs-rec-check') {
      var ci = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.vs-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci] = !S.record.checks[ci]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.vs-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'vs-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.vs-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.vs-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'vs-rec-submit') {
      var doneN = S.record.checks.filter(Boolean).length;
      if (doneN < recordChecks().length || !S.record.resp) return;
      finish(); return;
    }
    /* ── 숫자판 ── */
    if (act === 'vs-key') {
      var kk2 = el.getAttribute('data-k'), forKind = el.getAttribute('data-for');
      var target = null;
      if (forKind === 'pulse' && id === 'pulse' && S.pulse.sub === 'input') target = S.pulse;
      if (forKind === 'resp' && id === 'resp' && S.resp.sub === 'input') target = S.resp;
      if (!target) return;
      if (kk2 === 'C') { target.input = ''; paintOverlay(); return; }
      if (kk2 === '✓') { if (forKind === 'pulse') submitPulse(); else submitResp(); return; }
      if (/^\d$/.test(kk2)) {
        target.input = String(target.input || '') + kk2; fx('tap');
        if (target.input.length > 3) target.input = target.input.slice(0, 3);
        if (target.input.length > 1 && target.input.charAt(0) === '0') target.input = target.input.replace(/^0+/, '') || '0';
        paintOverlay();
      }
      return;
    }
  }

  /* ── 단계별 핵심 상호작용 ── */
  function applyTempTool(key) {
    var t = S.temp; if (!t || t.inserted) return;
    if (t.sub === 'power') { toast('먼저 체온계 전원을 켜세요', 'info'); return; }
    if (key === 'swab') {
      if (t.cleaned) { toast('이미 소독했어요 — 1회용 탐침 덮개를 끼우세요', 'info'); return; }
      t.cleaned = true; S.armed = null; fx('swab');
      if (!t.covered) t.sub = 'cover';
      toast('소독솜으로 탐침 끝 소독 ✓ — 위에서 아래로 닦았어요', 'ok');
    } else if (key === 'cover') {
      if (!t.cleaned) { S.armed = null; toast('먼저 소독솜으로 탐침 끝을 소독하세요', 'info'); paintTray(); paintOverlay(); return; }
      if (t.covered) return;
      t.covered = true; S.armed = null; t.sub = 'insert'; fx('drop');
      toast('1회용 탐침 덮개 장착 ✓ — 체온계를 끌어 겨드랑이 중앙에 삽입하세요', 'ok');
    }
    paintTray(); paintScene(); paintOverlay(); instRefresh();
  }
  function resetThermoRest() {
    S.temp.x = THERMO_REST.x; S.temp.y = THERMO_REST.y;
    paintOverlay();
  }
  function doTempInsert() {
    var t = S.temp;
    t.inserted = true; t.sub = 'measure'; t.hold = 0; t.x = AXILLA.x + 30; t.y = AXILLA.y - 12; fx('drop');
    toast('겨드랑이 중앙 삽입 ✓ — 체온계가 빠지지 않게 지지하며 3초 기다리세요', 'ok');
    paintScene(); paintOverlay(); paintTray(); instRefresh();
  }
  function useThumb() {
    S.armed = null;
    addErr('thumb', '엄지로 맥박을 재면 엄지 자신의 맥박이 전달되어 부정확해요 — 검지·중지 손가락으로 촉진하세요', 'thumb', 2);
    paintTray(); paintOverlay();
  }
  function placeFingers() {
    var p = S.pulse; if (!p || p.placed) return;
    p.placed = true; p.hand = 'fingers'; p.sub = 'measure'; S.armed = null; fx('tap');
    toast('요골동맥 촉진 ✓ — 검지·중지 손가락을 요골동맥(손목 엄지쪽)에 댔어요', 'ok');
    paintTray(); paintOverlay(); instRefresh();
  }
  function submitPulse() {
    var p = S.pulse; if (!p || p.sub !== 'input') return;
    if (!String(p.input || '').length) { toast('숫자를 입력하세요', 'info'); return; }
    var val = Number(p.input);
    if (val === S.vitals.hr) {
      p.val = val; p.measured = true; p.sub = 'done';
      completeStep('요골동맥 맥박 측정 완료 — PR ' + val + '회/분 (규칙적)');
      paintOverlay(); paintTray(); instRefresh();
    } else {
      p.input = '';
      toast('다시 세어 보세요 — 정확한 분당 맥박수를 입력하세요', 'info');
      paintOverlay();
    }
  }
  function submitResp() {
    var r = S.resp; if (!r || r.sub !== 'input') return;
    if (!String(r.input || '').length) { toast('숫자를 입력하세요', 'info'); return; }
    var val = Number(r.input);
    if (val === S.vitals.rr) {
      r.val = val; r.measured = true; r.sub = 'done';
      completeStep('호흡수 측정 완료 — RR ' + val + '회/분');
      paintOverlay(); paintTray(); instRefresh();
    } else {
      r.input = '';
      toast('다시 관찰해 보세요 — 30초 동안 센 호흡수 × 2를 입력하세요', 'info');
      paintOverlay();
    }
  }
  function resetCuffRest() { S.cuff.x = CUFF_REST.x; S.cuff.y = CUFF_REST.y; paintOverlay(); }
  function doCuffDrop(x, y, moved) {
    var c = S.cuff;
    if (!c.exposed) {
      addErr('cuff-sleeve', '옷(소매) 위에 커프를 감으면 혈압이 부정확해요 — 소매를 걷고 맨살에 감으세요', 'cuff-sleeve', 2);
      resetCuffRest(); return;
    }
    var inArmZone = x >= 280 && x <= 720 && y >= 150 && y <= 400;
    if (!inArmZone) { if (moved) toast('커프를 팔(상완) 위로 끌어다 놓으세요', 'info'); resetCuffRest(); return; }
    if (c.sub !== 'place') { toast('먼저 팔오금 안쪽에서 상완동맥을 촉진하세요', 'info'); resetCuffRest(); return; }
    if (x > ARM.cuffX + ARM.tolX) { addErr('cuff-low', '커프가 팔오금에 너무 가깝거나 아래예요 — 팔오금 2~3cm 위에 감아야 해요', 'cuff-low', 2); resetCuffRest(); return; }
    if (x < ARM.cuffX - ARM.tolX) { addErr('cuff-high', '커프가 너무 위(어깨 쪽)예요 — 팔오금 2~3cm 위에 감으세요', 'cuff-high', 2); resetCuffRest(); return; }
    if (Math.abs(y - ARM.cuffY) > ARM.tolY) { if (moved) toast('커프를 팔 위(점선 밴드)에 맞춰 놓으세요', 'info'); resetCuffRest(); return; }
    c.placed = true; c.x = ARM.cuffX; c.y = ARM.cuffY; c.sub = 'fit'; c.fit = 0.42; fx('drop');
    toast('커프 위치 ✓ — 오른쪽 슬라이더로 손가락 1개 여유에 맞추세요', 'ok');
    paintScene(); paintOverlay(); instRefresh();
  }
  function resetStethRest() { S.steth.x = STETH_REST.x; S.steth.y = STETH_REST.y; paintOverlay(); }
  function doStethDrop(x, y, moved) {
    var st = S.steth;
    if (!(st.ear && st.dia)) {
      addErr('steth-unclean', '청진기 귀꽂이·판을 알코올 솜으로 소독한 뒤 사용하세요', 'steth-unclean', 2);
      resetStethRest(); return;
    }
    if (st.sub !== 'place') { resetStethRest(); return; }
    var dist = Math.hypot(x - ARM.steth.x, y - ARM.steth.y);
    if (dist <= ARM.steth.r + 10) {
      st.placed = true; st.sub = 'done'; st.x = ARM.steth.x; st.y = ARM.steth.y - 60; fx('drop');
      toast('청진기 판을 상완동맥 위(오금 안쪽)에 배치 ✓', 'ok');
      completeStep('청진기 소독·상완동맥 배치 완료');
      paintScene(); paintOverlay(); return;
    }
    if (x >= CUFF_BAND.x0 && x <= CUFF_BAND.x1 && y >= CUFF_BAND.y0 && y <= CUFF_BAND.y1) {
      addErr('steth-cuff', '청진기를 커프 안(밑)에 넣으면 마찰음이 생겨요 — 커프 아래 팔오금 안쪽 상완동맥 위에 대세요', 'steth-cuff', 2);
      resetStethRest(); return;
    }
    if (moved) toast('커프 바로 아래 팔오금 안쪽(상완동맥 위 점선 원)에 대세요', 'info');
    resetStethRest();
  }
  function dropAt(uv, key) {
    var id = STEPS[curStepIdx()].id;
    var sp = stageXY(uv);
    if (id === 'temp') {
      if (Math.hypot(sp.x - S.temp.x, sp.y - S.temp.y) <= 95) { S.armed = key; applyTempTool(key); }
      else toast('소독솜·탐침 덮개를 체온계 위에 가져다 대세요', 'info');
      return;
    }
    if (id === 'pulse') {
      if (Math.hypot(sp.x - RADIAL.x, sp.y - RADIAL.y) <= RADIAL.r + 34) {
        S.armed = key;
        if (key === 'fingers') placeFingers(); else useThumb();
      } else toast('요골동맥(손목 엄지쪽 점선 원) 위에 손가락을 대세요', 'info');
      return;
    }
    if (id === 'steth') {
      if (Math.hypot(sp.x - S.steth.x, sp.y - S.steth.y) <= 130) {
        S.armed = 'swab';
        if (!S.steth.ear) handleAct('vs-steth-ear', null);
        else if (!S.steth.dia) handleAct('vs-steth-dia', null);
        else toast('청진기 소독은 이미 마쳤어요 — 청진기를 팔오금 안쪽으로 끌어다 놓으세요', 'info');
      } else toast('청진기(귀꽂이·판) 위에 소독솜을 가져다 대세요', 'info');
      return;
    }
    if (id === 'record') {
      var w = S.waste; if (w.sorted[key]) return;
      var inLeft = uv.u < 0.50 && uv.v > 0.12;
      var inRight = uv.u >= 0.50 && uv.u < 0.94 && uv.v > 0.12;
      if (!inLeft && !inRight) { toast('폐기물함 위로 끌어다 놓으세요', 'info'); return; }
      var expectLeft = (key === 'pack');
      if ((expectLeft && inLeft) || (!expectLeft && inRight)) {
        w.sorted[key] = true; S.armed = null; fx('waste');
        toast(toolName(key) + ' → ' + (inLeft ? '일반 폐기물함' : '의료폐기물 전용 용기') + ' ✓', 'ok');
        if (w.sorted.swab && w.sorted.pack) { w.done = true; toast('분리배출 완료 — 마무리 손위생을 수행하세요', 'ok'); }
        paintScene(); paintOverlay(); paintTray(); paintCta(); instRefresh();
      } else {
        addErr('waste', expectLeft ? '포장재(봉지)는 일반 폐기물함에 버리세요' : '알코올 솜·탐침 덮개는 의료폐기물 전용 용기에 버리세요', 'waste-' + key, 2);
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
    var hyAct = S._hygMode === 'final' ? S.hyg3 : S.hyg;
    return {
      engine: 'vssim2', version: VERSION, id: 1, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, vitals: S.vitals, findings: S.findings.slice(), emr: S.emr, rxText: S.rxText,
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hyg.count > 0, count: S.hyg.count, open: hyAct.open, phase: hyAct.phase, step: hyAct.step, prog: hyAct.prog, moved: hyAct.moved || 0, need: hyAct.need || 0, method: hyAct.method || S.hyg.method || null, mode: S._hygMode || null },
      hyg3: { done: !!S.hyg3.done },
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      verify: { matched: Object.assign({}, S.verify.matched), rest: !!S.verify.rest, explained: !!S.verify.explained },
      temp: { sub: S.temp.sub, powered: !!S.temp.powered, cleaned: !!S.temp.cleaned, covered: !!S.temp.covered, inserted: !!S.temp.inserted, hold: Math.round((S.temp.hold || 0) * 100) / 100, measured: !!S.temp.measured, reading: S.temp.reading, x: Math.round(S.temp.x), y: Math.round(S.temp.y), target: S.vitals.bt },
      pulse: { sub: S.pulse.sub, hand: S.pulse.hand, placed: !!S.pulse.placed, measuring: !!S.pulse.measuring, t: Math.round((S.pulse.t || 0) * 100) / 100, beats: S.pulse.beats || 0, counted: !!S.pulse.counted, input: S.pulse.input || '', measured: !!S.pulse.measured, val: S.pulse.val, target: S.vitals.hr },
      resp: { sub: S.resp.sub, observing: !!S.resp.observing, t: Math.round((S.resp.t || 0) * 100) / 100, breaths: S.resp.breaths || 0, counted: !!S.resp.counted, input: S.resp.input || '', measured: !!S.resp.measured, val: S.resp.val, target: S.vitals.rr, leaked: S.resp.leaked || 0 },
      cuff: { sub: S.cuff.sub, exposed: !!S.cuff.exposed, located: !!S.cuff.located, placed: !!S.cuff.placed, fit: S.cuff.fit, fitted: !!S.cuff.fitted, x: Math.round(S.cuff.x), y: Math.round(S.cuff.y) },
      steth: { sub: S.steth.sub, ear: !!S.steth.ear, dia: !!S.steth.dia, placed: !!S.steth.placed, x: S.steth.x, y: S.steth.y },
      bp: { sub: S.bp.sub, locked: !!S.bp.locked, gauge: Math.round(S.bp.gauge * 10) / 10, deflating: !!S.bp.deflating, sysCap: S.bp.sysCap, diaCap: S.bp.diaCap, targetMin: S.vitals.sys + 30, targetMax: 200, tol: BP_TOL, attempts: S.bp.attempts || 0, sound: !!S.bp.sound },
      after: Object.assign({}, S.after),
      observe: { sel: Object.assign({}, S.obs.sel), checked: !!S.obs.checked, hold: Math.round((S.obs.hold || 0) * 100) / 100, holding: !!S.obs.holding, observed: !!S.obs.observed, reported: !!S.obs.reported, wrongN: S.obs.wrongN || 0, required: (S.findings.length ? S.findings.slice() : ['normal']) },
      compact: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      waste: { sorted: Object.assign({}, S.waste.sorted), done: !!S.waste.done },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      armed: S.armed,
      html: S.record.open ? 'record' : S._hygMode ? 'hyg' : S.done ? 'result' : null
    };
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygMode = null; S.emrOpen = false; S.armed = null; S.drag = null; S.complete = null;
    S.hyg = newHyg(); S.hyg3 = newHygDone();
    S.verify = { matched: { name: false, reg: false, birth: false }, rest: false, explained: false };
    S.temp = newTemp(); S.pulse = newPulse(); S.resp = newResp(); S.cuff = newCuff(); S.steth = newSteth(); S.bp = newBp();
    S.after = newAfter(); S.obs = newObs(); S.waste = newWaste(); S.record = newRecord();
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.phase = 'prep'; S.stepIdx = 0; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < 12) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    S.phase = 'run';
    if (i >= 2) { S.hyg.count = 1; S.verify = { matched: { name: true, reg: true, birth: true }, rest: true, explained: true }; }
    if (i >= 3) { S.temp = { sub: 'read', powered: true, cleaned: true, covered: true, inserted: true, hold: TEMP_HOLD, measured: true, reading: S.vitals.bt, x: AXILLA.x + 30, y: AXILLA.y - 12 }; }
    if (i >= 4) { S.pulse = { hand: 'fingers', placed: true, measuring: false, t: MEASURE_PULSE, beats: S.vitals.hr, counted: true, input: '', measured: true, val: S.vitals.hr }; }
    if (i >= 5) { S.resp = { observing: false, t: MEASURE_RESP, breaths: Math.round(S.vitals.rr / 2), counted: true, input: '', measured: true, val: S.vitals.rr, leaked: 0 }; }
    if (i >= 6) { S.cuff = { sub: 'done', exposed: true, located: true, placed: true, x: ARM.cuffX, y: ARM.cuffY, fit: FIT_MID, fitted: true }; }
    if (i >= 7) { S.steth = { sub: 'done', ear: true, dia: true, placed: true, x: ARM.steth.x, y: ARM.steth.y - 60 }; }
    if (i >= 8) { S.bp = { sub: 'done', locked: true, gauge: S.vitals.dia, deflating: false, tick: 0, sysCap: S.vitals.sys, diaCap: S.vitals.dia, attempts: 0, sound: false, notified: true }; }
    if (i >= 9) { S.after = { air: true, cuffOff: true, thermoOff: true, stethClean: true, thermoClean: true, bed: true }; }
    if (i >= 10) {
      var req = S.findings.length ? S.findings.slice() : ['normal'];
      var sel = {}; req.forEach(function (k) { sel[k] = true; });
      S.obs = { sel: sel, checked: true, hold: OBS_HOLD, holding: false, observed: true, reported: S.findings.length > 0, wrongN: 0 };
    }
    enterStep(i);
    paintAll();
  }

  window.NS_VSSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 1; } catch (e) { return true; }
    },
    active: function () { return !!M && !M.dead; },
    mount: mount, unmount: unmount,
    debugInfo: debugInfo, jump: jump,
    api: { state: function () { return S; }, open: function (mode) { openHyg(mode || 'main', 'gel'); }, finishToRecord: function () { if (!S || S.done) return; S.waste.sorted = { swab: true, pack: true }; S.waste.done = true; S.hyg3.done = true; paintAll(); openRecord(); } }
  };
})();
