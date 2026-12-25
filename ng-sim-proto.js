/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.32.0 — 08번 간헐적 위관영양 「2D 벡터 황금 엔진」(NS_NGSIM)
   ─ 01~07번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 냉장 영양액·뜨거운 물·정맥수액세트 함정)
      → 2) 손위생(파란 원 6단계) + 대상자 확인(개방형 질문·팔찌↔처방 대조) + 설명
      → 3) 자세 취하기(침상 각도 30~45° 반좌위 + 수건·방수포)
      → 4) 영양액 확인·온도 점검(유효기간 · 체온 정도 미온)
      → 5) 위관 위치 확인(청결장갑 → 위관 꺾기 → 50mL 주사기 연결 → 흡인 → pH 시험지 대조 / pH ≥6.0이면 보류·보고)
      → 6) 위 잔여량(GRV) 측정·판단(250mL 미만 재주입 진행 / 250mL 이상 보류·의사 보고)
      → 7) 주입 전 관류(미온수 15~30mL · 공기 유입 차단)
      → 8) 처방 영양액 주입(걸대 높이 15~30cm · 30~60분 천천히 중력 주입)
      → 9) 주입 후 관류(미온수 30~60mL) · 위관 잠금
      → 10) 자세 유지(30~60분간 반좌위) · 폐기물 분리배출 · 마무리 손위생
      → 11) 간호기록지(주호소 c.c·위치/pH·잔여량·영양액·관류량·반응·~을 호소함·scrollTop 보존) → 성적표
   ─ 모든 선택자 .ng-root 하위 스코프 격리 · html[data-ngsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var VERSION = '2.32.0';
  /* v2.32.0 — 전 술기 공용 효과음(NS_SFX) 래퍼: 미지원/차단 환경에서도 조용히 무시 */
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var ASPIRATE_T = 1.4;            /* 위 내용물 흡인(압축) */
  var INFUSE_T = 2.6;              /* 중력 점적 주입(압축) */
  var REPORT_HOLD = 3.0;           /* 의사 보고 3초 누르기 */
  var ANG_LO = 30, ANG_HI = 45, ANG_MAX = 90;                 /* 반좌위 30~45° */
  var FL1_LO = 15, FL1_HI = 30, FL1_MAX = 60;                 /* 주입 전 관류 15~30mL */
  var FL2_LO = 30, FL2_HI = 60, FL2_MAX = 90;                 /* 주입 후 관류 30~60mL */
  var HT_LO = 15, HT_HI = 30, HT_MAX = 60;                    /* 걸대 높이 15~30cm */
  var DUR_LO = 30, DUR_HI = 60, DUR_MAX = 120;                /* 주입 시간 30~60분 */
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'check', tag: '손위생·대상자 확인·설명' },
    { id: 'position', tag: '반좌위 30~45° 자세' },
    { id: 'formula', tag: '영양액 확인·온도' },
    { id: 'tubeverify', tag: '위관 위치 확인(흡인·pH)' },
    { id: 'grv', tag: '위 잔여량 측정·판단' },
    { id: 'flush1', tag: '주입 전 관류(15~30mL)' },
    { id: 'infuse', tag: '처방 영양액 주입(중력)' },
    { id: 'flush2', tag: '주입 후 관류·위관 잠금' },
    { id: 'aftercare', tag: '자세 유지·정리' },
    { id: 'recordstep', tag: '간호기록지 작성' }
  ];
  var HYG_STEPS = [
    { n: '손바닥', d: '손바닥과 손바닥을 마주 대고 문지릅니다', s: '손바닥 → 손바닥', cx: 0.40, cy: 0.54 },
    { n: '손등', d: '손바닥으로 반대편 손등을 감싸 문지릅니다', s: '손등 → 손바닥', cx: 0.56, cy: 0.50 },
    { n: '손가락 사이', d: '손가락을 깍지 끼어 손가락 사이를 문지릅니다', s: '손가락 사이', cx: 0.44, cy: 0.42 },
    { n: '손가락 관절', d: '손가락 관절을 반대편 손바닥에 대고 문지릅니다', s: '손가락 관절', cx: 0.50, cy: 0.62 },
    { n: '엄지손가락', d: '엄지손가락을 감싸 쥐고 회전하며 문지릅니다', s: '엄지손가락', cx: 0.30, cy: 0.48 },
    { n: '손끝·손목', d: '반대편 손바닥에 손끝을 대고 회전한 뒤 손목까지 문지릅니다', s: '손끝 → 손목', cx: 0.55, cy: 0.72 }
  ];
  /* OSCE 8번 랜덤 케이스 분기 매핑 — 템플릿 id 앞부분으로 판정 */
  var PH_BAD = { 'ng-stroke': 7.2, 'ng-head-injury': 7.4 };           /* 위액 pH ≥6.0 — 폐/장 오삽입 의심 → 주입 보류·보고 */
  var GRV_HIGH = { 'ng-elderly-stroke': 280, 'ng-parkinson': 285 };   /* 잔여량 ≥250mL → 주입 보류·의사 보고 */
  var PH_REC = '위액 pH 7.2 확인 — 주입 보류·의사 보고';

  var PREP_REQ = ['처방 영양액', '미온수(관류용)', '50mL 관장용 주사기', '영양액 주입세트', 'pH 시험지', '청진기', '청결장갑', '수건·방수포', '손소독제', '간호기록지', '쟁반', '걸대(IV pole)', '곡반'];
  var PREP_TRAPS = [
    ['차가운 냉장 영양액', '차가운 냉장 영양액은 설사·복부 불편을 일으켜요 — 체온 정도로 데워서 주입하세요'],
    ['뜨거운 물', '뜨거운 물은 점막 화상을 일으켜요 — 관류는 실온의 미온수로 하세요'],
    ['정맥수액세트', '정맥 수액세트는 위관영양에 쓰지 않아요 — 영양액 주입세트를 사용하세요'],
    ['채혈침', '불필요한 물품: 채혈침 — 간헐적 위관영양에 필요하지 않아요'],
    ['도뇨세트', '불필요한 물품: 도뇨세트 — 간헐적 위관영양에 필요하지 않아요'],
    ['투약카드', '불필요한 물품: 투약카드 — 위관영양에는 처방지·영양액 라벨을 확인합니다']
  ];
  var PREP_SLOTS = [
    [0.292, 0.225], [0.365, 0.225], [0.438, 0.225], [0.511, 0.225], [0.584, 0.225], [0.657, 0.225], [0.730, 0.225],
    [0.292, 0.660], [0.365, 0.660], [0.438, 0.660], [0.511, 0.660], [0.584, 0.660], [0.657, 0.660], [0.730, 0.660]
  ];

  /* ── SVG 아이콘 (48×48, 통일 외곽선 · 일러스트는 assets/vs·ng 재사용) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'formula': return '<svg viewBox="0 0 48 48"><rect x="13" y="13" width="22" height="28" rx="3" ' + f('#f4ead6') + o + '/><ellipse cx="24" cy="13" rx="11" ry="3.4" ' + f('#d9c7a4') + o + '/><path d="M13 21 h22" ' + o + '/><rect x="18" y="25" width="12" height="10" rx="2" ' + f('#9fd0f5') + o + '/><path d="M19 13 c1 -3 9 -3 10 0" fill="none" ' + o + '/></svg>';
      case 'coldcan': return '<svg viewBox="0 0 48 48"><rect x="13" y="13" width="22" height="28" rx="3" ' + f('#dceefc') + o + '/><ellipse cx="24" cy="13" rx="11" ry="3.4" ' + f('#9fd0f5') + o + '/><path d="M13 21 h22 M24 24 v12 M18 27 l12 6 M30 27 l-12 6" stroke="#1f5f9e" stroke-width="2" fill="none"/></svg>';
      case 'water': return '<svg viewBox="0 0 48 48"><path d="M14 14 h20 l-2.4 26 a3 3 0 0 1 -3 2.6 h-9.2 a3 3 0 0 1 -3 -2.6 z" ' + f('#eaf6ff') + o + '/><path d="M15 25 h18 l-1.6 14 h-14.8 z" ' + f('#bfe0f6') + ' stroke="none"/><path d="M14 14 h20" ' + o + '/><path d="M20 9 c0 3 2 3 2 5 M27 8 c0 3 2 3 2 5" fill="none" stroke="#5ea8e8" stroke-width="2"/></svg>';
      case 'syringe': return '<svg viewBox="0 0 48 48"><path d="M9 39 L15 33" ' + o + '/><rect x="13" y="17" width="22" height="12" rx="2.4" transform="rotate(-45 24 24)" ' + f('#ffffff') + o + '/><path d="M17 20 l14 10 M40 8 l-5 5" ' + o + '/><path d="M36 12 l6 6" ' + o + '/><path d="M20 22 l8 8" stroke="#7fb4e8" stroke-width="1.8" fill="none"/></svg>';
      case 'feedset': return '<svg viewBox="0 0 48 48"><path d="M24 5 v6" ' + o + '/><rect x="14" y="11" width="20" height="24" rx="6" ' + f('#fdf2dc') + o + '/><path d="M14 22 h20" stroke="#c8a56a" stroke-width="1.8"/><path d="M24 35 v5 c0 3 6 2 6 6" fill="none" ' + o + '/><circle cx="24" cy="20" r="2.4" ' + f('#f0c96f') + ' stroke="none"/></svg>';
      case 'ph': return '<svg viewBox="0 0 48 48"><rect x="12" y="9" width="24" height="30" rx="3" ' + f('#ffffff') + o + '/><rect x="16" y="13" width="7" height="7" ' + f('#e4574f') + ' stroke="none"/><rect x="16" y="22" width="7" height="7" ' + f('#f0c96f') + ' stroke="none"/><rect x="25" y="13" width="7" height="7" ' + f('#7cc58f') + ' stroke="none"/><rect x="25" y="22" width="7" height="7" ' + f('#9fd0f5') + ' stroke="none"/><path d="M16 34 h16" stroke="#7fa3c2" stroke-width="2"/></svg>';
      case 'towel': return '<svg viewBox="0 0 48 48"><rect x="7" y="13" width="34" height="22" rx="3" ' + f('#f6fbff') + o + '/><path d="M7 22 h34 M20 13 v22 M30 13 v22" stroke="#9fc0dc" stroke-width="1.8" fill="none"/></svg>';
      case 'pole': return '<svg viewBox="0 0 48 48"><path d="M24 6 v30 M12 36 h24 M15 36 l-5 7 M33 36 l5 7 M10 10 h28" fill="none" ' + o + '/><circle cx="24" cy="6" r="2.6" ' + f('#9fd0f5') + o + '/><path d="M10 10 v5 M38 10 v5" ' + o + '/></svg>';
      case 'bowl': return '<svg viewBox="0 0 48 48"><path d="M7 22 h34 a17 12 0 0 1 -34 0 z" ' + f('#e6eef4') + o + '/><path d="M7 22 h34" ' + o + '/></svg>';
      case 'normal_set': return normalSetIcon();
      case 'stetho': return '<img src="assets/vs/stetho.webp" alt="" draggable="false">';
      case 'swab': return '<img src="assets/vs/swab.webp" alt="" draggable="false">';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="17" y="18" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="23" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 18 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'gloves': return '<svg viewBox="0 0 48 48"><path d="M17 40 v-12 l-4 -8 a2.4 2.4 0 0 1 4.4 -1.8 l3.6 6 v-14 a2.4 2.4 0 0 1 4.8 0 v11 v-13 a2.4 2.4 0 0 1 4.8 0 v13 v-9 a2.4 2.4 0 0 1 4.8 0 v11 l2 -3 a2.2 2.2 0 0 1 4 2 l-5 9 v9 z" ' + f('#e3f1fb') + o + '/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'tray': return '<svg viewBox="0 0 48 48"><path d="M5 16 h38 l-4 22 a4 4 0 0 1 -4 3 h-22 a4 4 0 0 1 -4 -3 z" ' + f('#e6eef4') + o + '/><path d="M5 16 h38" ' + o + '/></svg>';
      case 'pack': return '<svg viewBox="0 0 48 48"><rect x="9" y="12" width="30" height="26" rx="4" ' + f('#eef5fb') + o + '/><path d="M9 20 h30 M18 12 v-3 h12 v3" ' + o + '/><path d="M18 30 h12" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'can': return '<svg viewBox="0 0 48 48"><rect x="13" y="13" width="22" height="28" rx="3" ' + f('#f4ead6') + o + '/><ellipse cx="24" cy="13" rx="11" ry="3.4" ' + f('#d9c7a4') + o + '/><path d="M13 21 h22" ' + o + '/></svg>';
      case 'pillcard': return '<svg viewBox="0 0 48 48"><rect x="10" y="9" width="28" height="30" rx="4" ' + f('#ffffff') + o + '/><rect x="15" y="14" width="18" height="7" rx="1.6" ' + f('#dceefc') + o + '/><path d="M15 27 h18 M15 32 h11" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'catheter': return '<svg viewBox="0 0 48 48"><path d="M10 36 c8 -2 12 -8 14 -16 c1.6 -6 6 -8 10 -6" fill="none" ' + o + '/><rect x="8" y="32" width="10" height="8" rx="2.4" ' + f('#eaf6ff') + o + '/><circle cx="36" cy="14" r="4" ' + f('#cfe5f8') + o + '/></svg>';
      case 'sharps': return '<svg viewBox="0 0 48 48"><path d="M10 38 L36 12" stroke="' + OUT + '" stroke-width="7" stroke-linecap="round"/><path d="M10 38 L36 12" stroke="#e8f4fc" stroke-width="3.6" stroke-linecap="round"/><path d="M31 8 l9 9" ' + o + '/></svg>';
      case 'biohazard': return '<svg viewBox="0 0 48 48"><rect x="13" y="8" width="22" height="6" rx="2" ' + f('#f3a19c') + o + '/><path d="M11 14 h26 l-3 27 a3 3 0 0 1 -3 3 h-14 a3 3 0 0 1 -3 -3 z" ' + f('#e4574f') + o + '/><rect x="18" y="22" width="12" height="10" rx="1.6" ' + f('#ffffff') + ' stroke="#9c252c" stroke-width="1.8"/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    var n = String(name || '');
    if (/냉장/.test(n)) return 'coldcan';
    if (/영양액/.test(n)) return 'formula';
    if (/뜨거운|미온수|물/.test(n)) return 'water';
    if (/주사기/.test(n)) return 'syringe';
    if (/정맥\s*수액세트|수액세트/.test(n)) return 'normal_set';
    if (/주입세트|세트/.test(n)) return 'feedset';
    if (/pH/i.test(n)) return 'ph';
    if (/청진/.test(n)) return 'stetho';
    if (/장갑/.test(n)) return 'gloves';
    if (/수건|방수포/.test(n)) return 'towel';
    if (/손소독/.test(n)) return 'gelbottle';
    if (/기록지/.test(n)) return 'record';
    if (/쟁반/.test(n)) return 'tray';
    if (/걸대/.test(n)) return 'pole';
    if (/곡반/.test(n)) return 'bowl';
    if (/투약카드|투약 카드/.test(n)) return 'pillcard';
    if (/도뇨/.test(n)) return 'catheter';
    if (/채혈침|주사바늘|바늘/.test(n)) return 'sharps';
    if (/의료폐기물|폐기물/.test(n)) return 'biohazard';
    if (/포장|봉지/.test(n)) return 'pack';
    if (/캔/.test(n)) return 'can';
    return 'box';
  }
  function normalSetIcon() {
    return '<svg viewBox="0 0 48 48"><path d="M24 6 v14" fill="none" stroke="' + OUT + '" stroke-width="2.6" stroke-linecap="round"/><rect x="18" y="18" width="12" height="14" rx="4" fill="#eaf6ff" stroke="' + OUT + '" stroke-width="2.6"/><path d="M24 32 c0 7 8 5 8 12" fill="none" stroke="' + OUT + '" stroke-width="2.6" stroke-linecap="round"/><circle cx="18" cy="10" r="3" fill="#9fd0f5" stroke="' + OUT + '" stroke-width="2.6"/></svg>';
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
    var p = { name: '김OO', sex: '남', age: 70, regNo: '20261208', birth: '1956-05-14', room: '신경과 3병동 305호',
              dx: '뇌졸중·연하곤란', allergy: '없음', cc: '삼키기가 힘들어서 물도 잘 못 넘겨요…' };
    var m = /^([가-힣]{1,4})\s*\(([남여])\s*\/\s*(\d+)\)/.exec(t);
    if (m) {
      p.name = m[1]; p.sex = m[2]; p.age = Number(m[3]);
      p.birth = (2026 - p.age) + '-05-14';
      var rest = t.slice(m[0].length).replace(/^[\s·.]+/, '');
      var di = rest.indexOf('.');
      var dxGuess = (di >= 0 ? rest.slice(di + 1) : rest).replace(/^[\s·.]+/, '').split('.')[0].trim();
      if (dxGuess && !/위관영양|영양액|간헐|주입/.test(dxGuess)) p.dx = dxGuess;
    }
    var mr = /등록\s*(\d{5,})/.exec(t); if (mr) p.regNo = mr[1];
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
    if (!p.birth) p.birth = (2026 - p.age) + '-05-14';
    return p;
  }
  function parseVitals(boot) {
    var v = null;
    if (boot && boot.vitals && boot.vitals.sys != null) {
      var b = boot.vitals;
      v = { bt: Math.round(Number(b.bt) * 10) / 10, hr: Number(b.hr) || 0, rr: Number(b.rr) || 0, sys: Number(b.sys) || 0, dia: Number(b.dia) || 0, spo2: Number(b.spo2) || 0 };
    }
    if (!v || !v.hr) v = { bt: 36.8, hr: 80, rr: 18, sys: 128, dia: 78, spo2: 97 };
    return v;
  }
  function parseVol(rx) {
    var m = /(\d{2,4})\s*mL/.exec(String(rx || ''));
    return m ? Number(m[1]) : 250;
  }
  function parseMins(rx) {
    var m = /(\d+)\s*분/.exec(String(rx || ''));
    return m ? Number(m[1]) : 30;
  }
  function parseStart(rx, boot) {
    var fields = (boot && boot.osceCase && boot.osceCase.rxFields) || (boot && boot.med && boot.med.fields) || [];
    for (var i = 0; i < fields.length; i++) { var m = /(\d{1,2}:\d{2})/.exec(String(fields[i])); if (m) return pad2h(m[1]); }
    var m2 = /(\d{1,2}:\d{2})/.exec(String(rx || '')); if (m2) return pad2h(m2[1]);
    return '12:00';
  }
  function pad2h(hm) { var a = hm.split(':'); return pad2(Number(a[0])) + ':' + pad2(Number(a[1])); }
  function addMins(hm, m) { var a = hm.split(':'); var t = (Number(a[0]) * 60 + Number(a[1]) + m) % (24 * 60); return pad2(Math.floor(t / 60)) + ':' + pad2(t % 60); }
  function rxSummary() {
    var t = S;
    if (!t) return '';
    return '위관영양액 ' + t.vol + 'mL · ' + t.mins + '분 · ' + t.startTimeStr;
  }
  function buildItems() {
    var list = [];
    PREP_REQ.forEach(function (n) { list.push({ i: list.length, name: n, ok: true, icon: kindOf(n), grp: 'req', err: '' }); });
    PREP_TRAPS.forEach(function (x) { list.push({ i: list.length, name: x[0], ok: false, icon: kindOf(x[0]), grp: 'trap', err: x[1] }); });
    return list;
  }
  function nine(x) { return [x, x, x, x, x, x, x, x, x]; }
  function newHyg() { return { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] }; }
  function newHygDone() { return newHyg(); }
  function newCheck() { return { openQ: '', matched: { name: false, reg: false }, explained: false }; }
  function newPos() { return { angle: 0, towel: false }; }
  function newForm() { return { chk: { kind: false, exp: false, match: false }, temp: '' }; }
  function newTube() { return { gloves: false, clamped: false, connected: false, aspirating: false, aspT: 0, aspirated: false, phDone: false, hold: 0, holding: false, reported: false, wrongN: 0 }; }
  function newGrvS() { return { judged: '', hold: 0, holding: false, reported: false, wrongN: 0 }; }
  function newFl1() { return { amt: 0, clamped: false, given: false }; }
  function newInf() { return { height: 0, dur: 0, checked: false, started: false, t: 0 }; }
  function newFl2() { return { amt: 0, clamped: false, flushed: false, locked: false }; }
  function newAft() { return { posKeep: false, waste: { sorted: { syringe: false, feedbag: false, can: false }, done: false } }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }
  function recordChecks() {
    return [
      '수행 전 물과 비누로 손위생을 실시하고 처방된 영양액과 물품을 준비했다',
      '대상자에게 개방형으로 이름을 확인하고 입원팔찌와 처방지를 대조했으며 목적·절차를 설명했다',
      '상체를 30~45° 반좌위로 올리고 수건·방수포를 가슴 위에 깔았다',
      '영양액의 종류·유효기간을 확인하고 체온 정도(미온)로 데웠다',
      '청결장갑 착용 후 위관을 꺾어 공기 유입을 막고 50mL 주사기로 위 내용물을 흡인해 pH를 확인했다',
      '위 잔여량을 측정해 250mL 미만은 다시 위로 재주입하고 250mL 이상은 주입 보류·의사 보고했다',
      '주입 전 미온수 15~30mL로 관류한 뒤 15~30cm 높이에서 30~60분간 천천히 중력 주입했다',
      '주입 후 미온수 30~60mL로 관류하고 공기 유입 없이 위관을 잠가 30~60분간 반좌위를 유지하도록 안내했다',
      '폐기물을 분리배출하고 마무리 손위생 후 간호기록지에 기록했다'
    ];
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '김OO(남/70) 뇌졸중. 위관영양액 250mL를 30분 동안 간헐적으로 주입.';
    var pt = parsePatient(rxText, boot);
    var v = parseVitals(boot);
    var caseId = '';
    try { caseId = String((boot && boot.osceCase && boot.osceCase.id) || '').split('|')[0]; } catch (e) {}
    var phBad = PH_BAD[caseId] != null;
    var grvHigh = GRV_HIGH[caseId] != null;
    var tail = Math.abs(Number(String(pt.regNo).slice(-2)) || 17) % 5;
    var grv = GRV_HIGH[caseId] || (60 + tail * 25);
    var pH = PH_BAD[caseId] != null ? PH_BAD[caseId] : 4.0;
    var vol = parseVol(rxText), mins = parseMins(rxText);
    var startStr = parseStart(rxText, boot);
    var expiry = '2027.' + pad2(1 + (vol % 9)) + '.' + pad2(5 + (mins % 20));
    var st = {
      id: 8, name: '08 간헐적 위관영양', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 600, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }), stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; }),
      patient: pt, rxText: rxText, vitals: v,
      caseId: caseId, pH: pH, grv: grv, phBad: phBad, grvHigh: grvHigh,
      vol: vol, mins: mins, startTimeStr: startStr, endTimeStr: addMins(startStr, mins),
      expiry: expiry,
      emr: (boot && boot.osceCase && boot.osceCase.emr) || null,
      items: buildItems(),
      prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false,
      hyg: newHyg(), hyg3: newHygDone(),
      check: newCheck(), pos: newPos(), form: newForm(), tube: newTube(), grvS: newGrvS(),
      fl1: newFl1(), inf: newInf(), fl2: newFl2(), aft: newAft(),
      record: newRecord(),
      armed: null, drag: null, done: false, result: null, lastStepAt: Date.now(), _once: {},
      held: false, holdReason: ''
    };
    return st;
  }
  function curStepIdx() { return S ? S.stepIdx : 0; }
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
    var d = document.createElement('div'); d.className = 'ng-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.ng-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (assets/ng/*.webp + assets/iv·vs 재사용)
     ═══════════════════════════════════════════════════════════════ */
  function ngimg(href, x, y, w, h, fit) {
    return '<image href="assets/ng/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"' + (fit ? ' preserveAspectRatio="xMidYMid meet"' : ' preserveAspectRatio="none"') + '/>';
  }
  function vsimg(href, x, y, w, h) {
    return '<image href="assets/vs/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function sceneImg(file) {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ngimg(file, 0, 0, 990, 605);
  }
  function svgDefs() {
    return '<defs>' +
      '<linearGradient id="ngChamberG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9c97a"/><stop offset="1" stop-color="#c79a4b"/></linearGradient>' +
      '</defs>';
  }
  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }
  function bedScene() {
    var ang = S && S.pos ? S.pos.angle : 0;
    return sceneImg(ang >= ANG_LO ? 'ng_bed_30_45.webp' : 'ng_bed_flat.webp');
  }
  function formulaScene() { return sceneImg('ng_formula.webp'); }
  function tubeScene() { return sceneImg('ng_tube_verify.webp'); }
  function feedScene() { return sceneImg('ng_feed_gravity.webp'); }
  function wasteScene() {
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('waste_scene.webp', 0, 0, 990, 605);
    h += '<text x="305" y="550" text-anchor="middle" font-size="16" font-weight="800" fill="#7a5a0d">일반 폐기물함</text>' +
         '<text x="305" y="570" text-anchor="middle" font-size="12" font-weight="700" fill="#8f6b12">빈 영양액 캔·포장재</text>';
    h += '<text x="682" y="550" text-anchor="middle" font-size="16" font-weight="800" fill="#8c2a2a">의료폐기물 전용 용기</text>' +
         '<text x="682" y="570" text-anchor="middle" font-size="12" font-weight="700" fill="#a84848">체액 접촉 주사기·영양액 주입세트</text>';
    return h;
  }

  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    var HOME_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg>';
    var CHART_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg>';
    return '<div class="ng-root" id="ng-root">' +
      '<header class="ng-top">' +
        '<button type="button" class="ng-home" data-act="ng-home" aria-label="술기 목록으로">' + HOME_IC + '</button>' +
        '<div class="ng-ttl"><small>핵심기본간호술 4.1판 · 평가항목 8</small><b>간헐적 위관영양 · 반좌위 30~45°</b></div>' +
        '<div class="ng-hudsp"></div>' +
        '<div class="ng-hudright">' +
          '<button type="button" class="ng-pill" id="ng-hyg-soap" data-act="ng-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="ng-pill" id="ng-hyg-gel" data-act="ng-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="ng-clock">⏱ <span id="ng-elapsed">00:00</span><em>/ 10:00</em></div>' +
          '<div class="ng-score" id="ng-score">100<small>점</small><em id="ng-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="ng-chartbtn" data-act="ng-emr" aria-label="EMR 전자 의무기록 열기">' + CHART_IC + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="ng-stepbar"><b id="ng-steplabel">1/11 물품 준비</b><button type="button" class="ng-rxchip" id="ng-rxchip" aria-label="현재 처방"></button><div class="ng-prog" id="ng-prog"></div></div>' +
      '<div class="ng-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="ng-inst-tx"></p><div class="ng-ctawrap" id="ng-cta"></div></div>' +
      '<div class="ng-body">' +
        '<main class="ng-stage" id="ng-stage">' +
          '<div class="ng-frame" id="ng-frame">' +
            '<svg class="ng-svg" id="ng-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="ng-ov" id="ng-ov"></div>' +
          '</div>' +
          '<div class="ng-toasts" id="ng-toasts"></div>' +
        '</main>' +
        '<aside class="ng-tray" id="ng-tray">' +
          '<div class="ng-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="ng-traytitle">필요한 물품</span></b><small id="ng-traysub">눌러서 선택하거나 무대로 끌어다 놓으세요</small></div>' +
          '<div class="ng-tray-list" id="ng-tray-list"></div>' +
          '<div class="ng-tray-ind" id="ng-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="ng-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--ng-vh', h + 'px');
      M.root.style.setProperty('--ng-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#ng-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#ng-elapsed'), score: host.querySelector('#ng-score'), delta: host.querySelector('#ng-delta'),
      hygSoap: host.querySelector('#ng-hyg-soap'), hygGel: host.querySelector('#ng-hyg-gel'),
      steplabel: host.querySelector('#ng-steplabel'), prog: host.querySelector('#ng-prog'), instTx: host.querySelector('#ng-inst-tx'),
      stage: host.querySelector('#ng-stage'), frame: host.querySelector('#ng-frame'), svg: host.querySelector('#ng-svg'), ov: host.querySelector('#ng-ov'),
      cta: host.querySelector('#ng-cta'), toasts: host.querySelector('#ng-toasts'), tray: host.querySelector('#ng-tray'), trayList: host.querySelector('#ng-tray-list'),
      trayInd: host.querySelector('#ng-tray-ind'), trayTitle: host.querySelector('#ng-traytitle'), traySub: host.querySelector('#ng-traysub'), fx: host.querySelector('#ng-fx'),
      rxchip: host.querySelector('#ng-rxchip')
    };
    if (isFloatingBarEnv()) M.root.classList.add('ng-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '8ng|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__NG2_SESSION && window.__NG2_SESSION.key === sessionKey && window.__NG2_SESSION.S && !window.__NG2_SESSION.S.done) {
      S = window.__NG2_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(8);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__NG2_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    try { ['ng_bed_30_45.webp', 'ng_bed_flat.webp', 'ng_tube_verify.webp', 'ng_feed_gravity.webp', 'ng_formula.webp'].forEach(function (f) { var im = new Image(); im.src = 'assets/ng/' + f; }); } catch (ePre) {}
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-ngsim', '1');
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
    document.documentElement.removeAttribute('data-ngsim');
    M = null;
    if (!keepSession) { window.__NG2_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ ngsimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__NG2_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-ngsim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('ng-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    M.root.style.setProperty('--ng-fw', w + 'px');
    M.root.style.setProperty('--ng-fl', fl + 'px');
    M.root.style.setProperty('--ng-ft', ft + 'px');
    M.root.style.setProperty('--ng-fh', h + 'px');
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
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'check') return 'hyg';
    if (id === 'aftercare') return 'hyg3';
    return '';
  }
  function hygDoneAt() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'check') return S.hyg.count > 0;
    if (id === 'aftercare') return !!S.hyg3.done;
    if (id === 'prep') return false;
    if (i >= 2) return S.hyg.count > 0;
    return false;
  }
  function paintHud() {
    if (!M) return;
    var sc = M.refs.score;
    sc.className = 'ng-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="ng-delta"></em>';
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
    var rc = M.refs.rxchip || document.getElementById('ng-rxchip');
    if (rc && S) {
      rc.innerHTML = '처방 · <i class="tp tp-ng">NG</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
      rc.setAttribute('data-mode', 'ng');
    }
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') {
      var okN = S.items.filter(function (x) { return x.ok; }).length;
      return '처방(위관영양액 ' + S.vol + 'mL · ' + S.mins + '분)을 확인하세요 — 필요 물품 ' + okN + '개를 눌러 카트에 담으세요. 냉장 영양액·뜨거운 물·정맥수액세트는 함정 −2!';
    }
    if (step === 'check') {
      var ch = S.check;
      if (S.hyg.count < 1) return '먼저 손위생을 수행하세요 — 상단 [손소독제] 또는 [물과 비누]를 누르세요(파란 원 6단계).';
      if (!ch.openQ) return '대상자에게 개방형으로 이름을 질문하세요 — “성함이 어떻게 되세요?” (폐쇄형 질문은 −2)';
      var m = ['name', 'reg'].filter(function (k) { return ch.matched[k]; }).length;
      if (m < 2) return '입원팔찌 ↔ 처방지 대조(' + m + '/2): 성명·등록번호를 확인하세요.';
      if (!ch.explained) return '위관영양의 목적·절차와 불편감(구역·팽만·기침) 시 알리도록 설명하세요.';
      return '대상자 확인·설명 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'position') {
      var p = S.pos;
      if (p.angle < ANG_LO) return '침상 머리 각도를 30~45° 반좌위로 올리세요(현재 ' + p.angle + '°) — 평평한 자세로 진행하면 흡인 위험 −2!';
      if (p.angle > ANG_HI) return '각도가 너무 높아요 — 30~45°로 맞추세요(현재 ' + p.angle + '°).';
      if (!p.towel) return '수건·방수포를 가슴 위에 깔아 주세요 — 트레이에서 끌어다 놓거나 고른 뒤 무대를 누르세요.';
      return '반좌위 ' + p.angle + '° · 수건/방수포 완료 — [자세 완료 →]를 누르세요.';
    }
    if (step === 'formula') {
      var fo = S.form;
      var n = ['kind', 'exp', 'match'].filter(function (k) { return fo.chk[k]; }).length;
      if (n < 3) return '처방 영양액의 종류·유효기간·대상자 일치를 확인하세요 (' + n + '/3).';
      if (!fo.temp) return '영양액 온도를 고르세요 — 체온 정도(미온)가 정답, 냉장·뜨거움은 −2!';
      if (fo.temp !== 'warm') return '영양액은 체온 정도(미온)로 데워 주입하세요 — 너무 차갑거나 뜨거우면 안 돼요.';
      return '영양액 확인·온도 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'tubeverify') {
      var tb = S.tube;
      if (!tb.gloves) return '① 청결장갑을 착용하세요.';
      if (!tb.clamped) return '② 위관 끝을 꺾어 공기 유입을 막으세요(공기 들어가면 −2).';
      if (!tb.connected) return '③ 50mL 주사기를 위관에 연결하세요.';
      if (!tb.aspirated) return '④ 주사기로 위 내용물을 천천히 흡인하세요.';
      if (!tb.phDone) return '⑤ pH 시험지로 위액 pH를 확인하세요 — pH ≤5.0 정상, ≥6.0이면 오삽입 의심!';
      if (S.phBad && !tb.reported) return '⚠ pH ' + S.pH + ' — 위 내 위치를 확신할 수 없어요. 주입을 보류하고 의사에게 3초간 눌러 보고하세요!';
      if (S.phBad) return 'pH ' + S.pH + ' 이상 확인 — 주입 보류·의사 보고 완료.';
      return '위관 위치 확인 완료(pH ' + fmt1(S.pH) + ' · 위액 흡인) — [위치 확인 완료 →]를 누르세요.';
    }
    if (step === 'grv') {
      var g = S.grvS;
      if (!g.judged) return '흡인된 위 잔여량 ' + S.grv + 'mL를 확인하세요 — 250mL 미만은 다시 위로 재주입 후 진행, 250mL 이상은 보류·의사 보고!';
      if (S.grvHigh && !g.reported) return '잔여량 ' + S.grv + 'mL — 영양액 주입을 보류하고 [의사에게 보고]를 3초간 눌러 보고하세요.';
      if (S.grvHigh) return '잔여량 ' + S.grv + 'mL — 주입 보류·의사 보고 완료.';
      return '잔여량 ' + S.grv + 'mL — 다시 위로 재주입 후 진행합니다.';
    }
    if (step === 'flush1') {
      var f1 = S.fl1;
      if (!f1.clamped) return '① 위관을 꺾어 공기 유입을 차단하세요(공기 유입 시 −2).';
      if (f1.amt < FL1_LO) return '② 주입 전 관류 미온수 양을 15~30mL로 맞추세요 (현재 ' + f1.amt + 'mL).';
      if (f1.amt > FL1_HI) return '관류량이 너무 많아요 — 15~30mL로 맞추세요 (현재 ' + f1.amt + 'mL).';
      return '미온수 ' + f1.amt + 'mL — [관류 주입]을 누르세요.';
    }
    if (step === 'infuse') {
      var inf = S.inf;
      if (inf.height < HT_LO) return '걸대 높이를 15~30cm로 맞추세요(현재 ' + inf.height + 'cm) — 처방 영양액을 천천히 중력 주입합니다.';
      if (inf.height > HT_HI) return '높이가 너무 높아요 — 덤핑·설사 위험! 15~30cm로 맞추세요(현재 ' + inf.height + 'cm).';
      if (inf.dur < DUR_LO) return '주입 시간이 너무 짧아요 — 급속 주입! 30~60분으로 천천히 주입하세요(현재 ' + inf.dur + '분).';
      if (inf.dur > DUR_HI) return '주입 시간이 너무 길어요 — 30~60분으로 맞추세요(현재 ' + inf.dur + '분).';
      if (!inf.checked) return '주입 중 대상자 불편감(구역·복부팽만·기침) 확인에 체크하세요.';
      return '높이 ' + inf.height + 'cm · ' + inf.dur + '분 — [중력 주입 시작]을 누르세요.';
    }
    if (step === 'flush2') {
      var f2 = S.fl2;
      if (!f2.clamped) return '① 위관을 꺾어 공기 유입 없이 관류하세요.';
      if (!f2.flushed) {
        if (f2.amt < FL2_LO || f2.amt > FL2_HI) return '주입 후 관류 미온수 양을 30~60mL로 맞추세요 (현재 ' + f2.amt + 'mL).';
        return '미온수 ' + f2.amt + 'mL — [관류 후 위관 잠금]을 누르세요.';
      }
      return '관류·위관 잠금 완료.';
    }
    if (step === 'aftercare') {
      var af = S.aft;
      if (!af.posKeep) return '① 주입 후 30~60분간 반좌위(30~45°)를 유지하도록 안내하세요 — 바로 눕히면 −2!';
      var n2 = ['syringe', 'feedbag', 'can'].filter(function (k) { return af.waste.sorted[k]; }).length;
      if (n2 < 3) return '② 폐기물을 알맞은 용기로 끌어다 버리세요(' + n2 + '/3) — 체액 접촉 주사기·영양액 주입세트는 의료폐기물, 빈 캔·포장재는 일반!';
      if (!S.hyg3.done) return '③ 마무리 손위생을 수행하세요.';
      return '정리 완료 — 다음은 간호기록지.';
    }
    if (step === 'recordstep') return '간호기록지에 위관 위치·pH·잔여량·영양액 종류/용량·관류량·대상자 반응을 기록하세요.';
    return '';
  }
  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="ng-cd-in"><span class="ng-cd-ring"><i id="ng-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="ng-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="ng-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('ng-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('ng-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }
  function instRefresh() { if (M && S && !S.complete) M.refs.instTx.textContent = curInstruction(); }

  /* ── 단계별 카드 HTML ── */
  function drugCardHTML() {
    var p = S.patient;
    return '<div class="ng-card ng-drugcard ng-noptr">' +
      '<div class="lb">위관영양 처방 · 대상자</div>' +
      '<div class="nm">' + esc(p.name) + ' <small>' + esc(p.sex) + '/' + esc(p.age) + ' · ' + esc(p.regNo) + ' · ' + esc(p.room) + '</small></div>' +
      '<div class="rx">' + esc(p.dx) + '<br><b>위관영양액 ' + S.vol + 'mL · ' + S.mins + '분 · 위관(NG)</b></div>' +
      '</div>';
  }
  function checkPanelHTML() {
    var c = S.check, p = S.patient;
    function mrow(k, lb, val) {
      return '<button type="button" class="ng-wrow' + (c.matched[k] ? ' on' : '') + '" data-act="ng-cmatch" data-k="' + k + '"><span><small>' + lb + '</small><br>' + esc(val) + '</span></button>';
    }
    return '<div class="ng-verifypanel" id="ng-verifypanel">' + drugCardHTML() +
      '<div class="ng-card ng-wristcard" id="ng-wristcard">' +
        '<div class="hd">🪪 대상자 확인 · 입원팔찌 ↔ 처방지</div>' +
        '<div class="ng-qrow">' +
          '<button type="button" class="ng-qbtn' + (c.openQ === 'open' ? ' on' : '') + '" data-act="ng-cq" data-k="open"><small>개방형 질문</small><b>“성함이 어떻게 되세요?”</b></button>' +
          '<button type="button" class="ng-qbtn' + (c.openQ === 'closed' ? ' bad' : '') + '" data-act="ng-cq" data-k="closed"><small>폐쇄형 질문</small><b>“' + esc(p.name) + ' 님 맞으세요?”</b></button>' +
        '</div>' +
        mrow('name', '성명', p.name + ' ↔ 입원팔찌 ↔ EMR') +
        mrow('reg', '등록번호', p.regNo + ' ↔ 처방지 ↔ EMR') +
        '<button type="button" class="ng-wrow' + (c.explained ? ' on' : '') + '" data-act="ng-cexplain"><span><small>위관영양 설명</small><br>목적·절차·불편감(구역·팽만·기침) 시 알리도록 안내</span></button>' +
      '</div></div>';
  }
  function posCardHTML() {
    var p = S.pos;
    var h = '<div class="ng-card ng-stepcard ng-vitcard ng-poscard" id="ng-poscard">' +
      '<div class="t">🛏️ 반좌위 30~45° 자세 취하기</div>' +
      '<div class="ng-vitsub">침대 머리 각도를 30~45°로 올려 흡인을 예방합니다.</div>' +
      '<div class="ng-posrow"><span class="lb">현재 침상 각도</span><span class="vl" id="ng-angval">' + p.angle + '°</span>' +
        '<span class="ng-posbtns"><button type="button" class="ms" data-act="ng-ang" data-k="-5">−5°</button><button type="button" class="ms" data-act="ng-ang" data-k="5">+5°</button></span></div>' +
      '<div class="note">' + (p.angle >= ANG_LO && p.angle <= ANG_HI ? '30~45° 반좌위 ✓' : (p.angle > ANG_HI ? '너무 높아요 — 30~45°로 맞추세요' : '평평한 자세(0~15°)로 진행하면 흡인 위험 −2!')) +
      (p.towel ? ' · 수건·방수포 가슴 위에 깔림 ✓' : ' · 수건·방수포를 가슴 위에 깔아 주세요') + '</div>' +
      '</div>';
    return h;
  }
  function angTrackHTML() {
    var p = S.pos, pct = clamp(p.angle / ANG_MAX, 0, 1) * 100;
    var zt = (1 - ANG_HI / ANG_MAX) * 100, zh = (ANG_HI - ANG_LO) / ANG_MAX * 100;
    var good = p.angle >= ANG_LO && p.angle <= ANG_HI;
    return '<div class="ng-fittrack" id="ng-angtrack" role="slider" aria-label="침상 머리 각도" aria-valuemin="0" aria-valuemax="' + ANG_MAX + '" aria-valuenow="' + p.angle + '">' +
      '<div class="trk"><span class="zone" style="top:' + zt.toFixed(1) + '%;height:' + zh.toFixed(1) + '%;"></span></div>' +
      '<span class="tick tT">90°</span><span class="tick tM">30~45°</span><span class="tick tL">0°</span>' +
      '<button type="button" class="ng-fitknob' + (good ? ' good' : '') + '" id="ng-angknob" style="top:' + (100 - pct).toFixed(1) + '%;"><span class="lbl"><b id="ng-klbl">' + p.angle + '</b>°</span></button>' +
      '</div>';
  }
  function formCardHTML() {
    var f = S.form;
    var rows = [
      ['kind', '처방 영양액 종류·용량', '위관영양액(표준 1.0 kcal/mL) ' + S.vol + 'mL · ' + S.mins + '분'],
      ['exp', '유효기간', S.expiry + ' 까지 — 유통기한 내'],
      ['match', '처방·대상자 일치', S.patient.name + ' · ' + S.patient.regNo + ' · 위관(NG)']
    ];
    var h = '<div class="ng-card ng-stepcard ng-linecard" id="ng-formcard">' +
      '<div class="t">🥛 영양액 확인 · 온도 점검</div>';
    rows.forEach(function (r) {
      var on = !!f.chk[r[0]];
      h += '<button type="button" class="ng-lrow' + (on ? ' on' : '') + '" data-act="ng-formchk" data-k="' + r[0] + '"><span>' + (on ? '✓ ' : '') + '<small>' + esc(r[1]) + '</small><br>' + esc(r[2]) + '</span></button>';
    });
    h += '<div class="ng-vitsub" style="margin-top:4px;">영양액 온도</div><div class="ng-optrow">' +
      '<button type="button" class="ng-optbtn' + (f.temp === 'warm' ? ' on' : '') + '" data-act="ng-formtemp" data-k="warm"><b>체온 정도로 데운 미온 영양액</b><small>정답 — 위 자극·설사를 줄여요</small></button>' +
      '<button type="button" class="ng-optbtn' + (f.temp === 'cold' ? ' bad' : '') + '" data-act="ng-formtemp" data-k="cold"><b>냉장고에서 꺼낸 찬 영양액</b><small>함정 — 설사·복부 불편</small></button>' +
      '<button type="button" class="ng-optbtn' + (f.temp === 'hot' ? ' bad' : '') + '" data-act="ng-formtemp" data-k="hot"><b>뜨거운 물에 데운 영양액</b><small>함정 — 화상·점막 손상</small></button>' +
      '</div></div>';
    return h;
  }
  function tubeCardHTML() {
    var t = S.tube;
    function row(ok, tx, act, actId, dis) {
      return '<button type="button" class="ng-lrow' + (ok ? ' on' : '') + '"' + (act ? ' data-act="' + act + '"' : '') + (actId ? ' id="' + actId + '"' : '') + (dis ? ' disabled' : '') + '><span>' + (ok ? '✓ ' : '') + tx + '</span></button>';
    }
    var h = '<div class="ng-card ng-stepcard ng-linecard" id="ng-tubecard">' +
      '<div class="t">🗺️ 위관 위치 확인 · 흡인 · pH</div>';
    h += row(t.gloves, '① 청결장갑 착용', 'ng-tube-gloves');
    h += row(t.clamped, '② 위관 끝을 꺾어 공기 유입 차단', 'ng-tube-clamp');
    h += row(t.connected, '③ 50mL 관장용 주사기 연결', 'ng-tube-connect');
    h += row(t.aspirated, t.aspirating ? '④ 위 내용물 흡인 중… ' + Math.max(0, Math.ceil(ASPIRATE_T - t.aspT)) + '초' : '④ 위 내용물 흡인', 'ng-tube-aspir', 'ng-tube-aspirbtn', t.aspirating);
    h += row(t.phDone, '⑤ pH 시험지로 위액 pH 확인', 'ng-tube-ph', 'ng-tube-phbtn', !t.aspirated);
    if (t.aspirated) {
      h += '<div class="ng-tuberes" id="ng-tuberes"><span>흡인물</span><b>' + S.grv + ' mL · ' + (S.grvHigh ? '소화가 덜 된 내용물' : '담황색 위액') + '</b></div>';
    }
    if (t.phDone) {
      h += '<div class="ng-tuberes' + (S.phBad ? ' bad' : ' ok') + '" id="ng-phres"><span>pH 시험지</span><b>pH ' + fmt1(S.pH) + ' — ' + (S.phBad ? '⚠ 위 내 위치 확신 어려움 (폐·장 오삽입 의심)' : '위액(산성) 확인 ✓ 정상 위 내 위치') + '</b></div>';
    }
    if (t.phDone && S.phBad) {
      if (!t.reported) {
        var pct = Math.round(Math.min(1, (t.hold || 0) / REPORT_HOLD) * 100);
        h += '<button type="button" class="ng-obsbtn" id="ng-tuberptbtn"><span>주입 보류 · 의사에게 보고 · 3초 누르기</span><span class="hbar"><i id="ng-tuberptbar" style="width:' + pct + '%;"></i></span></button>' +
          '<button type="button" class="ng-cta alt ng-cardbtn ng-dangerbtn" data-act="ng-tube-ignore" style="margin-top:3px;">pH가 측정됐으니 그대로 주입한다</button>';
      } else {
        h += '<div class="note">보고 완료 ✓ — 영양액 주입 없이 후속 정리로 넘어갑니다</div>';
      }
    }
    h += '<div class="note">' + (S.phBad ? 'pH ' + fmt1(S.pH) + ' ≥ 6.0 — 위 내 위치를 확신할 수 없어요' : '위액 pH ≤5.0이면 정상 · 청진만으로 확정하지 않습니다') + '</div></div>';
    return h;
  }
  function grvCardHTML() {
    var g = S.grvS;
    var h = '<div class="ng-card ng-stepcard ng-vitcard" id="ng-grvcard">' +
      '<div class="t">📏 위 잔여량(GRV) 측정 · 판단</div>' +
      '<div class="ng-obsval" style="grid-template-columns:repeat(2,1fr);"><span><small>흡인 잔여량</small>' + S.grv + ' mL</span><span><small>성상</small>' + (S.grvHigh ? '소화 덜 된 내용물' : '소화된 담황색 위액') + '</span></div>';
    if (!g.judged) {
      h += '<div class="ng-optrow" style="flex-direction:column;align-items:stretch;">' +
        '<button type="button" class="ng-optbtn" data-act="ng-grvjudge" data-k="ok"><b>250mL 미만 — 내용물은 다시 위로 넣고 영양액 주입을 진행한다</b><small>정상 잔여량</small></button>' +
        '<button type="button" class="ng-optbtn" data-act="ng-grvjudge" data-k="hold"><b>250mL 이상 — 내용물은 다시 위로 넣되 주입은 보류하고 의사에게 보고한다</b><small>위 배출 지연 의심</small></button>' +
        '<button type="button" class="ng-optbtn" data-act="ng-grvjudge" data-k="push"><b>잔여량과 관계없이 예정량을 그대로 주입한다</b><small>함정 — 흡인·구토 위험</small></button>' +
        '<button type="button" class="ng-optbtn" data-act="ng-grvjudge" data-k="double"><b>내용물을 버리고 영양액을 두 배로 주입한다</b><small>함정 — 잘못된 처치</small></button>' +
        '</div>';
    } else if (S.grvHigh) {
      if (!g.reported) {
        var pct = Math.round(Math.min(1, (g.hold || 0) / REPORT_HOLD) * 100);
        h += '<div class="ng-vitsub">잔여량 ' + S.grv + 'mL ≥ 250mL — 영양액 주입을 보류했습니다.</div>' +
          '<button type="button" class="ng-obsbtn" id="ng-grvreportbtn"><span>의사에게 보고 · 3초 누르기</span><span class="hbar"><i id="ng-grvreportbar" style="width:' + pct + '%;"></i></span></button>';
      } else {
        h += '<div class="note">보고 완료 ✓ — 주입 보류 · 내용물 재주입 후 다음 처방 재평가</div>';
      }
    } else {
      h += '<div class="note">잔여량 ' + S.grv + 'mL &lt; 250mL ✓ — 흡인한 내용물을 다시 위로 주입하고 영양액 주입을 진행합니다</div>';
    }
    h += '</div>';
    return h;
  }
  function qtyBoxHTML(prefix, val, max, lo, hi, unit, hint, act, stepSmall, label) {
    var pct = clamp(val / max, 0, 1) * 100;
    var zl = lo / max * 100, zh = hi / max * 100;
    var good = val >= lo && val <= hi;
    return '<div class="ng-ratebox" id="' + prefix + 'box">' +
      '<div class="ng-rateval"><b id="' + prefix + 'val">' + val + '</b><small>' + esc(unit) + '</small><em id="' + prefix + 'hint">' + esc(hint) + '</em></div>' +
      '<div class="ng-ratetrack" id="' + prefix + 'track" role="slider" aria-label="' + esc(label) + '" aria-valuemin="0" aria-valuemax="' + max + '" aria-valuenow="' + val + '">' +
        '<div class="trk"><span class="zone" style="left:' + zl.toFixed(1) + '%;width:' + (zh - zl).toFixed(1) + '%;"></span></div>' +
        '<button type="button" class="ng-rateknob' + (good ? ' good' : '') + '" id="' + prefix + 'knob" style="left:' + pct.toFixed(1) + '%;"><span class="lbl">' + val + '</span></button>' +
      '</div>' +
      '<div class="ng-ratebtns">' +
        '<button type="button" data-act="' + act + '" data-k="-' + stepSmall + '">−' + stepSmall + '</button>' +
        '<button type="button" data-act="' + act + '" data-k="-1">−1</button>' +
        '<button type="button" data-act="' + act + '" data-k="1">+1</button>' +
        '<button type="button" data-act="' + act + '" data-k="' + stepSmall + '">+' + stepSmall + '</button>' +
      '</div></div>';
  }
  function fl1CardHTML() {
    var f = S.fl1;
    var h = '<div class="ng-card ng-stepcard ng-linecard" id="ng-fl1card">' +
      '<div class="t">💧 주입 전 관류 · 미온수 15~30mL</div>' +
      '<button type="button" class="ng-lrow' + (f.clamped ? ' on' : '') + '" data-act="ng-fl1-clamp"><span>' + (f.clamped ? '✓ ' : '') + '위관을 꺾어 공기 유입 차단</span></button>';
    h += qtyBoxHTML('ng-q1', f.amt, FL1_MAX, FL1_LO, FL1_HI, 'mL', '15~30 mL', 'ng-fl1-amt', 5, '주입 전 관류량');
    h += '<div class="note">주사기 외통·연결부로 공기가 들어가지 않게 위관을 꺾은 채 천천히 주입하세요.</div></div>';
    return h;
  }
  function infuseCardHTML() {
    var inf = S.inf;
    var h = '<div class="ng-card ng-stepcard ng-linecard" id="ng-infcard">' +
      '<div class="t">🥛 처방 영양액 주입 · 중력 점적</div>' +
      '<div class="ng-vitsub">걸대 높이 (15~30cm)</div>';
    h += qtyBoxHTML('ng-hgt', inf.height, HT_MAX, HT_LO, HT_HI, 'cm', '15~30 cm', 'ng-hgt', 5, '걸대 높이');
    h += '<div class="ng-vitsub" style="margin-top:4px;">주입 시간 (30~60분 · 처방 ' + S.mins + '분)</div>';
    h += qtyBoxHTML('ng-dur', inf.dur, DUR_MAX, DUR_LO, DUR_HI, '분', '30~60 분', 'ng-dur', 5, '주입 시간');
    h += '<button type="button" class="ng-lrow' + (inf.checked ? ' on' : '') + '" data-act="ng-inf-check"><span>' + (inf.checked ? '✓ ' : '') + '주입 중 불편감(구역·복부팽만·기침) 확인</span></button>';
    if (inf.started) {
      var pct = Math.round(clamp(inf.t / INFUSE_T, 0, 1) * 100);
      h += '<div class="ng-observing"><i></i> 중력 점적 주입 중… ' + Math.max(0, Math.ceil(INFUSE_T - inf.t)) + '초 <b style="display:inline;margin-left:auto;">' + pct + '%</b></div>' +
        '<div class="ng-holdbar"><i id="ng-infbar" style="width:' + pct + '%;"></i></div>';
    }
    h += '<div class="note">너무 빠르거나 너무 높으면 덤핑·설사 위험 −2! 천천히 30~60분간 주입합니다.</div></div>';
    return h;
  }
  function fl2CardHTML() {
    var f = S.fl2;
    var h = '<div class="ng-card ng-stepcard ng-linecard" id="ng-fl2card">' +
      '<div class="t">💧 주입 후 관류 · 위관 잠금</div>' +
      '<button type="button" class="ng-lrow' + (f.clamped ? ' on' : '') + '" data-act="ng-fl2-clamp"><span>' + (f.clamped ? '✓ ' : '') + '위관을 꺾어 공기 유입 차단</span></button>';
    h += qtyBoxHTML('ng-q2', f.amt, FL2_MAX, FL2_LO, FL2_HI, 'mL', '30~60 mL', 'ng-fl2-amt', 5, '주입 후 관류량');
    h += '<div class="note">관류 후 물이 다 들어가기 직전에 위관을 꺾어 공기 유입 없이 마개로 잠급니다.</div></div>';
    return h;
  }
  function afterCardHTML() {
    var a = S.aft, w = a.waste;
    function rrow(k, ok, tx) {
      return '<div class="ng-rrow' + (ok ? ' on' : '') + '"><span><small>' + esc(tx) + '</small></span></div>';
    }
    var h = '<div class="ng-card ng-aftercard ng-endcard" id="ng-endcard">' +
      '<div class="t">🧹 자세 유지 · 정리</div>' +
      '<button type="button" class="ng-lrow' + (a.posKeep ? ' on' : '') + '" data-act="ng-aft-pos" data-k="keep"><span>' + (a.posKeep ? '✓ ' : '') + '① 30~60분간 반좌위(30~45°) 유지 안내</span></button>' +
      '<button type="button" class="ng-lrow' + (a.posKeep ? ' on' : '') + '" data-act="ng-aft-pos" data-k="lie" style="opacity:.85;"><span>바로 눕혀 편히 쉬게 한다</span></button>' +
      '<div class="ng-vitsub">② 폐기물 분리배출 (트레이에서 끌어다 놓기)</div>' +
      rrow('syringe', w.sorted.syringe, '50mL 주사기·관장용 세트 → 의료폐기물') +
      rrow('feedbag', w.sorted.feedbag, '영양액 주입세트·백 → 의료폐기물') +
      rrow('can', w.sorted.can, '빈 영양액 캔·포장재 → 일반 폐기물함') +
      rrow('hyg3', S.hyg3.done, '③ 마무리 손위생') +
      '<div class="note">' + (a.posKeep ? '주입 후 30~60분간 반좌위 유지 — 역류·흡인 예방 ✓' : '주입 후 바로 눕히면 역류·흡인 위험 — 30분 이상 반좌위를 유지하세요') + '</div></div>';
    return h;
  }
  function recordStepCardHTML() {
    return '<div class="ng-card ng-stepcard ng-recstep" id="ng-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="ng-vitsub">위관 위치·pH·잔여량·영양액 종류/용량·관류량·대상자 반응을 기록하세요.</div>' +
      '<button type="button" class="ng-cta ng-cardbtn" data-act="ng-open-record">간호기록지 작성 →</button>' +
      '</div>';
  }
  function hotHTML(x, y, r, label, data, cls) {
    var wPct = (r * 2) / FW * 100, hPct = (r * 2) / FH * 100;
    return '<button type="button" class="ng-hot ' + (cls || '') + '" style="left:' + (x / FW * 100).toFixed(2) + '%;top:' + (y / FH * 100).toFixed(2) + '%;width:' + wPct.toFixed(2) + '%;height:' + hPct.toFixed(2) + '%;" ' + data + '><span>' + esc(label) + '</span></button>';
  }
  function tgtHTML(x, y, r, title, sub, data, cls) {
    var wPct = (r * 2) / FW * 100, hPct = (r * 2) / FH * 100;
    return '<button type="button" class="ng-tgt ' + (cls || '') + '" style="left:' + (x / FW * 100).toFixed(2) + '%;top:' + (y / FH * 100).toFixed(2) + '%;width:' + wPct.toFixed(2) + '%;height:' + hPct.toFixed(2) + '%;" ' + data + '><span class="ng-tgt-ring"></span><span class="ng-tgt-lb"><b>' + esc(title) + '</b><em>' + esc(sub) + '</em></span></button>';
  }

  function sceneForStep() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep') return cartScene();
    if (id === 'check') return bedScene();
    if (id === 'position') return bedScene();
    if (id === 'formula') return formulaScene();
    if (id === 'tubeverify' || id === 'grv' || id === 'flush1') return tubeScene();
    if (id === 'infuse' || id === 'flush2') return feedScene();
    if (id === 'aftercare') return wasteScene();
    if (id === 'recordstep') return S.held ? bedScene() : feedScene();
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
      h += '<div class="ng-card ng-rxcard" id="ng-rxcard">' +
        '<div class="t">📋 위관영양 처방 · <span class="ng-rxtp">NG</span></div>' +
        '<div class="rxline">위관영양액 ' + S.vol + 'mL · ' + S.mins + '분</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.regNo) + '</div>' +
        '<div class="rxsub rxneed">미온수 · 50mL 주사기 · pH 시험지 · 반좌위 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="ng-chip ng-countchip">🧺 담은 물품 <b id="ng-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[13];
        h += '<div class="ng-slot sm" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b></div>';
      });
    } else if (id === 'check') {
      h += checkPanelHTML();
      h += '<div class="ng-chip ng-bpchip" style="left:auto;right:2%;top:2%;">' + (S.hyg.count > 0 ? '손위생 완료 ✓' : '손위생 필요 — 상단 버튼') + '</div>';
    } else if (id === 'position') {
      h += posCardHTML();
      h += angTrackHTML();
      h += '<div class="ng-chip ng-bpchip" style="left:auto;right:2%;top:2%;">' + (S.pos.angle >= ANG_LO && S.pos.angle <= ANG_HI ? '반좌위 ' + S.pos.angle + '° ✓' : (S.pos.angle > ANG_HI ? '각도 높음 ' + S.pos.angle + '°' : '평평한 자세 ' + S.pos.angle + '°')) + '</div>';
    } else if (id === 'formula') {
      h += formCardHTML();
      h += '<div class="ng-chip ng-bpchip" style="left:auto;right:2%;top:2%;">' + (S.form.temp === 'warm' ? '체온 정도 미온 ✓' : '영양액 온도 확인 필요') + '</div>';
    } else if (id === 'tubeverify') {
      h += tubeCardHTML();
      h += '<div class="ng-chip ng-bpchip" style="left:auto;right:2%;top:2%;">' + (S.tube.phDone ? 'pH ' + fmt1(S.pH) + (S.phBad ? ' — 오삽입 의심!' : ' — 위액 산성 ✓') : '위 내용물 흡인 → pH 확인') + '</div>';
    } else if (id === 'grv') {
      h += grvCardHTML();
      h += '<div class="ng-chip ng-bpchip" style="left:auto;right:2%;top:2%;">잔여량 ' + S.grv + 'mL — ' + (S.grvHigh ? '250mL 이상' : '250mL 미만') + '</div>';
    } else if (id === 'flush1') {
      h += fl1CardHTML();
      h += '<div class="ng-chip ng-bpchip" style="left:auto;right:2%;top:2%;">주입 전 관류 ' + S.fl1.amt + ' mL</div>';
    } else if (id === 'infuse') {
      h += infuseCardHTML();
      h += '<div class="ng-chip ng-bpchip" style="left:auto;right:2%;top:2%;">' + (S.inf.started ? '중력 점적 주입 중…' : '높이 ' + S.inf.height + 'cm · ' + S.inf.dur + '분') + '</div>';
    } else if (id === 'flush2') {
      h += fl2CardHTML();
      h += '<div class="ng-chip ng-bpchip" style="left:auto;right:2%;top:2%;">주입 후 관류 ' + S.fl2.amt + ' mL' + (S.fl2.locked ? ' · 위관 잠금 ✓' : '') + '</div>';
    } else if (id === 'aftercare') {
      var a = S.aft, w = a.waste;
      if (w.sorted.can) h += '<div class="ng-binitem" style="left:20%;top:34%;"><span class="ng-bin-ic">' + ic('can') + '</span></div>';
      if (w.sorted.syringe) h += '<div class="ng-binitem" style="left:74%;top:30%;"><span class="ng-bin-ic">' + ic('syringe') + '</span></div>';
      if (w.sorted.feedbag) h += '<div class="ng-binitem" style="left:80%;top:30%;"><span class="ng-bin-ic">' + ic('feedset') + '</span></div>';
      h += afterCardHTML();
    } else if (id === 'recordstep') {
      h += recordStepCardHTML();
      h += '<div class="ng-chip ng-bpchip" style="left:auto;right:2%;top:2%;">' + (S.held ? '주입 보류 — ' + (S.phBad ? 'pH ' + fmt1(S.pH) + ' · 의사 보고' : '잔여량 ' + S.grv + 'mL · 의사 보고') : '위관영양 완료 ' + esc(S.startTimeStr) + '~' + esc(S.endTimeStr)) + '</div>';
    }
    var __scV = null; try { var __pv = M.refs.ov.querySelector('#ng-verifypanel'); if (__pv) __scV = __pv.scrollTop; } catch (ePv) {}
    M.refs.ov.innerHTML = h;
    if (__scV != null) { try { var __pv2 = M.refs.ov.querySelector('#ng-verifypanel'); if (__pv2) __pv2.scrollTop = __scV; } catch (ePv2) {} }
  }
  function toolsOf(id) {
    if (id === 'position') return [{ key: 'towel', name: '수건·방수포', sub: '가슴 위에 깔기', kind: 'towel' }];
    if (id === 'aftercare') return [
      { key: 'syringe', name: '50mL 주사기·세트', sub: '의료폐기물(체액 접촉)', kind: 'syringe' },
      { key: 'feedbag', name: '영양액 주입세트·백', sub: '의료폐기물(체액 접촉)', kind: 'feedset' },
      { key: 'can', name: '빈 영양액 캔·포장재', sub: '일반 폐기물함', kind: 'can' }
    ];
    return null;
  }
  function toolDone(key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'position') return key === 'towel' ? !!S.pos.towel : false;
    if (id === 'aftercare') return !!S.aft.waste.sorted[key];
    return false;
  }
  function paintTray() {
    if (!M) return;
    var id = STEPS[curStepIdx()].id;
    var list = M.refs.trayList; list.innerHTML = '';
    if (id === 'prep') {
      M.refs.tray.classList.remove('hidden'); list.classList.remove('single');
      M.refs.trayTitle.textContent = '필요한 물품'; M.refs.traySub.textContent = '눌러서 선택하거나 무대로 끌어다 놓으세요 (함정 주의)';
      S.items.forEach(function (it) {
        var on = !!S.prep.selMap[it.i], bad = S.prep.wrong.indexOf(it.i) >= 0;
        var badTxt = bad ? '불필요' : (on ? '담음' : '');
        list.insertAdjacentHTML('beforeend', '<button type="button" class="ng-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else if (toolsOf(id) && toolsOf(id).length) {
      M.refs.tray.classList.remove('hidden'); list.classList.add('single');
      M.refs.trayTitle.textContent = '이번 단계 도구'; M.refs.traySub.textContent = '눌러서 고른 뒤 무대를 누르거나, 그대로 끌어다 놓으세요';
      toolsOf(id).forEach(function (tl) {
        var done = toolDone(tl.key), armed = S.armed === tl.key;
        list.insertAdjacentHTML('beforeend', '<button type="button" class="ng-tray-item' + (armed ? ' armed' : '') + (done ? ' sel' : '') + '" data-tool="' + tl.key + '"><span class="tic">' + ic(tl.kind) + '</span><b>' + esc(tl.name) + '</b><small>' + (done ? '완료 ✓' : armed ? '무대를 누르세요' : esc(tl.sub)) + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function checkReady() {
    var c = S.check;
    return S.hyg.count > 0 && c.openQ === 'open' && c.matched.name && c.matched.reg && c.explained;
  }
  function posReady() { return S.pos.angle >= ANG_LO && S.pos.angle <= ANG_HI && S.pos.towel; }
  function formReady() { var f = S.form; return f.chk.kind && f.chk.exp && f.chk.match && f.temp === 'warm'; }
  function tubeReady() { var t = S.tube; return t.gloves && t.clamped && t.connected && t.aspirated && t.phDone && (!S.phBad || t.reported); }
  function paintCta() {
    if (!M) return;
    var i = curStepIdx(), id = STEPS[i].id, h = '';
    if (S.complete) {
      h = '<button type="button" class="ng-cta sub" data-act="ng-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var ready = S.prep.sel.length >= okN;
      h = '<button type="button" class="ng-cta" data-act="ng-prep-done"' + (ready ? '' : ' disabled') + '>준비 완료 →</button>';
    } else if (id === 'check') {
      h = '<button type="button" class="ng-cta" data-act="ng-check-done"' + (checkReady() ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'position') {
      h = '<button type="button" class="ng-cta" data-act="ng-pos-done">자세 완료 →</button>';
    } else if (id === 'formula') {
      h = '<button type="button" class="ng-cta" data-act="ng-form-done"' + (formReady() ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'tubeverify') {
      if (!S.phBad) h = '<button type="button" class="ng-cta" data-act="ng-tube-done"' + (tubeReady() ? '' : ' disabled') + '>위치 확인 완료 →</button>';
      else if (S.tube.reported) h = '<button type="button" class="ng-cta" data-act="ng-tube-done">주입 보류 · 다음 →</button>';
      else h = '';
    } else if (id === 'grv') {
      if (S.grvHigh) { if (S.grvS.reported) h = '<button type="button" class="ng-cta" data-act="ng-grv-done">주입 보류 · 다음 →</button>'; }
    } else if (id === 'flush1') {
      h = '<button type="button" class="ng-cta" data-act="ng-fl1-give">미온수 ' + S.fl1.amt + 'mL 관류 주입 →</button>';
    } else if (id === 'infuse') {
      if (!S.inf.started) h = '<button type="button" class="ng-cta" data-act="ng-inf-start">중력 주입 시작 →</button>';
    } else if (id === 'flush2') {
      h = '<button type="button" class="ng-cta" data-act="ng-fl2-go">관류 후 위관 잠금 →</button>';
    } else if (id === 'aftercare') {
      var a = S.aft;
      if (a.posKeep && a.waste.done && !S.hyg3.done) h = '<button type="button" class="ng-cta" data-act="ng-final-hyg">마무리 손위생</button>';
      else if (a.posKeep && a.waste.done && S.hyg3.done && !S.record.open && !S.done) h = '<button type="button" class="ng-cta" data-act="ng-open-record">간호기록지 작성 →</button>';
    } else if (id === 'recordstep') {
      h = '<button type="button" class="ng-cta" data-act="ng-open-record">간호기록지 작성 →</button>';
    }
    M.refs.cta.innerHTML = h;
  }

  /* ═══════════════════════════════════════════════════════════════
     실시간 렌더(updateLive) · 루프 · 틱
     ═══════════════════════════════════════════════════════════════ */
  function setSliderUI(prefix, val, max, lo, hi) {
    var v = $(prefix + 'val'); if (v) v.textContent = String(val);
    var kn = $(prefix + 'knob'); if (kn) { kn.style.left = (clamp(val / max, 0, 1) * 100).toFixed(1) + '%'; var lbl = kn.querySelector('.lbl'); if (lbl) lbl.textContent = String(val); kn.classList.toggle('good', val >= lo && val <= hi); }
    var tr = $(prefix + 'track'); if (tr) tr.setAttribute('aria-valuenow', String(val));
  }
  function updateAngUI() {
    var p = S.pos, good = p.angle >= ANG_LO && p.angle <= ANG_HI;
    var kn = $('ng-angknob'); if (kn) { kn.style.top = (100 - clamp(p.angle / ANG_MAX, 0, 1) * 100).toFixed(1) + '%'; kn.classList.toggle('good', good); var b = $('ng-klbl'); if (b) b.textContent = String(p.angle); }
    var tr = $('ng-angtrack'); if (tr) tr.setAttribute('aria-valuenow', String(p.angle));
    var v = $('ng-angval'); if (v) v.textContent = p.angle + '°';
  }
  function updateLive() {
    if (!M || !S || !M.refs.svg) return;
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'position') {
      updateAngUI();
      var av = $('ng-angval'); if (av) av.textContent = S.pos.angle + '°';
    }
    if (id === 'flush1') setSliderUI('ng-q1', S.fl1.amt, FL1_MAX, FL1_LO, FL1_HI);
    if (id === 'flush2') setSliderUI('ng-q2', S.fl2.amt, FL2_MAX, FL2_LO, FL2_HI);
    if (id === 'infuse') {
      setSliderUI('ng-hgt', S.inf.height, HT_MAX, HT_LO, HT_HI);
      setSliderUI('ng-dur', S.inf.dur, DUR_MAX, DUR_LO, DUR_HI);
      var ib = $('ng-infbar'); if (ib) ib.style.width = Math.round(clamp(S.inf.t / INFUSE_T, 0, 1) * 100) + '%';
    }
    if (id === 'tubeverify') {
      var tb = $('ng-tuberptbar'); if (tb) tb.style.width = Math.round(Math.min(1, (S.tube.hold || 0) / REPORT_HOLD) * 100) + '%';
    }
    if (id === 'grv') {
      var gb = $('ng-grvreportbar'); if (gb) gb.style.width = Math.round(Math.min(1, (S.grvS.hold || 0) / REPORT_HOLD) * 100) + '%';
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
      if (id === 'tubeverify') tickTube(dt);
      if (id === 'grv') tickGrv(dt);
      if (id === 'infuse') tickInfuse(dt);
    }
    updateLive();
    M.raf = requestAnimationFrame(loop);
  }
  function tickTube(dt) {
    var t = S.tube; if (!t) return;
    if (t.aspirating) {
      t.aspT += dt;
      if (t.aspT >= ASPIRATE_T) {
        t.aspirating = false; t.aspirated = true; t.aspT = ASPIRATE_T;
        fx('ok');
        toast('위 내용물 ' + S.grv + 'mL 흡인 ✓ — pH 시험지로 위액 pH를 확인하세요', 'ok');
        paintOverlay(); paintCta(); instRefresh();
      }
    }
    if (t.holding && t.phDone && S.phBad && !t.reported) {
      t.hold = Math.min(REPORT_HOLD, (t.hold || 0) + dt);
      if (t.hold >= REPORT_HOLD) {
        t.reported = true; t.holding = false; S.drag = null;
        fx('ok');
        toast('보고 완료 ✓ — 위액 pH ' + fmt1(S.pH) + ' 이상, 영양액 주입을 보류하고 의사에게 보고했습니다', 'ok');
        S.held = true; S.holdReason = 'pH';
        completeStep('위관 위치 이상(pH ' + fmt1(S.pH) + ') — 주입 보류·의사 보고 완료');
      }
    }
  }
  function tickGrv(dt) {
    var g = S.grvS; if (!g) return;
    if (g.holding && g.judged && S.grvHigh && !g.reported) {
      g.hold = Math.min(REPORT_HOLD, (g.hold || 0) + dt);
      if (g.hold >= REPORT_HOLD) {
        g.reported = true; g.holding = false; S.drag = null;
        fx('ok');
        toast('보고 완료 ✓ — 잔여량 ' + S.grv + 'mL, 영양액 주입 보류·의사 보고 완료', 'ok');
        S.held = true; S.holdReason = 'grv';
        completeStep('위 잔여량 ' + S.grv + 'mL(≥250mL) — 주입 보류·의사 보고 완료');
      }
    }
  }
  function tickInfuse(dt) {
    var inf = S.inf; if (!inf || !inf.started) return;
    inf.t += dt;
    if (inf.t >= INFUSE_T) {
      inf.t = INFUSE_T;
      fx('ok');
      completeStep('처방 영양액 ' + S.vol + 'mL — 높이 ' + inf.height + 'cm에서 ' + inf.dur + '분간 천천히 중력 주입 완료');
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
    var f = document.querySelector('.ng-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.ng-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('ng-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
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
      s += capsule(-70, -60, 20, -150, 40, '#f8d7c2') + capsule(-40, -40, 105, -105, 40, '#f8d7c2') + capsule(-6, -10, 140, -40, 40, '#f8d7c2') + capsule(20, 26, 150, 30, 40, '#f8d7c2') + capsule(-80, 30, -40, 120, 44, '#f8d7c2');
      s += '<rect x="-120" y="-110" width="230" height="230" rx="70" fill="#f8d7c2" stroke="' + OUT + '" stroke-width="3"/>';
      s += '<path d="M -60 -20 C -10 20 60 30 100 10" fill="none" stroke="#ecb59d" stroke-width="4" stroke-linecap="round" opacity=".8"/>';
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
    var h = '<div class="ng-cover" id="ng-hyg-cover"><div class="ng-hygcard">' +
      '<div class="ng-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="ng-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="ng-hyg-body">' +
        '<div class="ng-hyg-frame" id="ng-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
          '<svg class="ng-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="ng-hyg-img" id="ng-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="ng-hyg-ring" id="ng-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="ng-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="ng-hyg-step">' + methodName + '</div><div class="ng-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="ng-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="ng-hyg-cta"><button type="button" data-act="ng-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="ng-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="ng-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="ng-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="ng-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="ng-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="ng-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, e = S.emr || {};
    return '<div class="ng-emr" id="ng-emr"><div class="ng-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="ng-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="ng-emr-sec"><div class="h">대상자</div>' +
        '<div class="ng-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="ng-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="ng-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="ng-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="ng-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="ng-emr-row"><span>알레르기</span><b>' + esc(p.allergy || '없음') + '</b></div>' +
        '<div class="ng-emr-row"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div>' +
        '<div class="ng-emr-row"><span>활력징후</span><b>BT ' + fmt1(S.vitals.bt) + '℃ · PR ' + S.vitals.hr + ' · RR ' + S.vitals.rr + ' · BP ' + S.vitals.sys + '/' + S.vitals.dia + ' · SpO₂ ' + S.vitals.spo2 + '%</b></div></div>' +
      '<div class="ng-emr-sec"><div class="h">간헐적 위관영양 처방</div>' +
        '<div class="ng-emr-rx">' + esc(S.rxText) + '</div>' +
        (e.order ? '<div class="ng-emr-row" style="margin-top:4px;"><span>처방</span><b>' + esc(e.order) + '</b></div>' : '') +
        (e.note ? '<div class="ng-emr-row"><span>주의</span><b>' + esc(e.note) + '</b></div>' : '') +
        '<div class="ng-emr-row"><span>처방 용량</span><b>위관영양액 ' + S.vol + 'mL · ' + S.mins + '분 · 위관(NG)</b></div>' +
        '<div class="ng-emr-row"><span>유효기간</span><b>' + esc(S.expiry) + '</b></div>' +
        '<div class="ng-emr-row"><span>원칙</span><b>30~45° 반좌위 · 위치 확인(pH) · 잔여량 확인 · 1분 50mL 이하</b></div></div>' +
      '</div>';
  }
  function respTextOf() {
    if (S.phBad) return 'pH ' + fmt1(S.pH) + ' 이상 확인 — 주입 보류·의사 보고';
    if (S.grvHigh) return '잔여량 ' + S.grv + 'mL — 주입 보류·의사 보고';
    return '이상 반응 없음';
  }
  function vitalsLine(v) { return v ? ('BT ' + fmt1(v.bt) + '℃ · PR ' + v.hr + ' · RR ' + v.rr + ' · BP ' + v.sys + '/' + v.dia) : '—'; }
  function recordHTML() {
    var r = S.record, p = S.patient, v = S.vitals;
    var RCHECKS = recordChecks();
    var doneN = r.checks.filter(Boolean).length;
    var h = '<div class="ng-cover" id="ng-rec-cover"><div class="ng-record">' +
      '<div class="ng-rec-hd"><b>🗒 간호기록지 · 간헐적 위관영양</b><span class="stamp">' + stampText() + '</span><button type="button" class="x" data-act="ng-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;color:#24383c;">×</button></div>' +
      '<div class="ng-rec-body">' +
        '<div class="ng-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="ng-rec-cc"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div>' +
        '<div class="ng-rec-sec"><div class="lb">위관영양 기록 <em>직접 확인·수행한 내용</em></div><div class="ng-rec-grid">' +
          '<div class="ng-rec-field"><span>처방 영양액 · 용량</span><b>위관영양액 ' + S.vol + 'mL · ' + S.mins + '분 · ' + esc(S.expiry) + ' 유효</b></div>' +
          '<div class="ng-rec-field"><span>위관 위치 확인</span><b>' + (S.phBad ? '위액 pH ' + fmt1(S.pH) + ' — 위 내 위치 불확실(오삽입 의심)' : '위액 pH ' + fmt1(S.pH) + ' · 위 내용물 흡인 ✓') + '</b></div>' +
          '<div class="ng-rec-field"><span>위 잔여량(GRV)</span><b>' + S.grv + 'mL — ' + (S.grvHigh ? '250mL 이상: 주입 보류·의사 보고' : '250mL 미만: 다시 위로 재주입 후 진행') + '</b></div>' +
          '<div class="ng-rec-field"><span>관류 (미온수)</span><b>' + (S.held ? '— (주입 보류)' : '주입 전 ' + (S.fl1.given ? S.fl1.amt : '—') + 'mL · 주입 후 ' + (S.fl2.locked ? S.fl2.amt : '—') + 'mL') + '</b></div>' +
          '<div class="ng-rec-field"><span>주입 (높이·시간)</span><b>' + (S.held ? '— (주입 보류)' : (S.inf.started ? '걸대 ' + S.inf.height + 'cm · ' + S.inf.dur + '분 중력 점적' : '미시행')) + '</b></div>' +
          '<div class="ng-rec-field"><span>자세</span><b>반좌위 ' + S.pos.angle + '° · 주입 후 30~60분 유지' + (S.aft.posKeep ? ' 안내 ✓' : '') + '</b></div>' +
          '<div class="ng-rec-field"><span>V/S</span><b>' + esc(vitalsLine(v)) + '</b></div>' +
          '<div class="ng-rec-field"><span>대상자 반응</span><b>' + esc(respTextOf()) + '</b></div>' +
          '<div class="ng-rec-field"><span>폐기물</span><b>주사기·주입세트 → 의료폐기물 · 빈 캔·포장재 → 일반 폐기물함</b></div>' +
        '</div></div>' +
        '<div class="ng-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RCHECKS.length + '</em></div><div class="ng-rec-checks">';
    RCHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="ng-rec-check' + (on ? ' on' : '') + '" data-act="ng-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="ng-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="ng-rec-resps">';
    RECORD_RESPS_UI.forEach(function (t) { h += '<button type="button" class="ng-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="ng-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="ng-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="ng-rec-note" id="ng-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="ng-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="ng-rec-submit"' + (doneN === RCHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  var RECORD_RESPS_UI = ['이상 반응 없음', '구역·복부팽만을 호소함', '기침·호흡곤란을 호소함 (흡인 의심 — 중단·보고)', '위치 이상으로 주입을 보류하고 의사에게 보고함'];
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var h = '<div class="ng-cover" id="ng-res-cover"><div class="ng-result">' +
      '<div class="ng-res-top">' +
        '<div class="ng-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="ng-res-title"><div class="k">핵심기본간호술 4.1판 · 평가항목 8</div><h2>08 간헐적 위관영양</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="ng-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="ng-res-body">' +
        '<div class="ng-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="ng-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="ng-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="ng-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="ng-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="ng-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      '<div class="ng-res-ft"><button type="button" class="retry" data-act="ng-retry">다시 연습하기</button><button type="button" class="exit" data-act="ng-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="ng-cover ng-exitcover" id="ng-exitcover"><div class="ng-exitcard" role="dialog" aria-modal="true" aria-labelledby="ng-exit-title">' +
      '<div class="ng-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="ng-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="ng-exit-actions"><button type="button" class="stay" data-act="ng-exit-stay">계속 연습</button><button type="button" class="leave" data-act="ng-exit-leave">나가기</button></div>' +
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
    var __hi = M.refs.fx.querySelector('#ng-hyg-img');
    if (__hi) {
      if (__hi.complete && __hi.naturalWidth === 0) { if (__hi.parentNode) __hi.parentNode.classList.add('hyg-img-failed'); }
      __hi.addEventListener('error', function () { if (__hi.parentNode) __hi.parentNode.classList.add('hyg-img-failed'); });
    }
  }

  /* ═══════════════════════════════════════════════════════════════
     단계 전환 · 완료 · 결과
     ═══════════════════════════════════════════════════════════════ */
  function enterStep(i) {
    i = clamp(Number(i) || 0, 0, 10);
    S.stepIdx = i; S.phase = i === 0 ? 'prep' : 'run'; S.armed = null; S.drag = null; S.emrOpen = false; S.complete = null;
    var id = STEPS[i].id;
    if (id === 'check') S.check = newCheck();
    if (id === 'position') S.pos = newPos();
    if (id === 'formula') S.form = newForm();
    if (id === 'tubeverify') S.tube = newTube();
    if (id === 'grv') S.grvS = newGrvS();
    if (id === 'flush1') S.fl1 = newFl1();
    if (id === 'infuse') S.inf = newInf();
    if (id === 'flush2') S.fl2 = newFl2();
    if (id === 'aftercare') S.aft = newAft();
    if (id === 'recordstep') S.record = newRecord();
    S.lastStepAt = Date.now();
    paintAll();
  }
  function completeStep(msg) {
    if (!S || S.done || S.complete) return;
    fx('ok');
    var i = curStepIdx();
    if (msg) toast(msg + ' ✓', 'ok');
    S.drag = null; S.armed = null;
    if (i >= 10) { return; }
    S.complete = { t: COUNTDOWN_DUR, dur: COUNTDOWN_DUR, next: i + 1, msg: msg || (STEPS[i].tag + ' 완료') };
    paintInst(); paintCta(); paintOverlay();
  }
  function finishCountdown() {
    if (!M || !S || !S.complete) return;
    var c = S.complete; S.complete = null;
    var nx = c.next;
    if (S.held) {
      var nid = STEPS[nx].id;
      if (nid === 'grv' || nid === 'flush1' || nid === 'infuse' || nid === 'flush2') nx = 9;
    }
    enterStep(nx);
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(8, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(),
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(8, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__NG2_SESSION = { key: (window.__NG2_SESSION && window.__NG2_SESSION.key) || '8ng|practice', S: S };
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
    M.homeBtn = M.root.querySelector('.ng-home');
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
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'ng-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
  function toolKind(key) { var id = STEPS[curStepIdx()].id, tl = toolsOf(id) || []; for (var k = 0; k < tl.length; k++) if (tl[k].key === key) return tl[k].kind; return 'box'; }
  function toolName(key) { var id = STEPS[curStepIdx()].id, tl = toolsOf(id) || []; for (var k = 0; k < tl.length; k++) if (tl[k].key === key) return tl[k].name; return key; }
  function setAngFromClientY(cy) {
    var tr = document.getElementById('ng-angtrack'); if (!tr) return;
    var r = tr.getBoundingClientRect(); if (r.height < 4) return;
    var u = clamp((r.bottom - cy) / r.height, 0, 1);
    S.pos.angle = Math.round(u * ANG_MAX / 5) * 5;
    updateLive(); paintOverlay(); paintCta(); instRefresh();
  }
  function setSliderFromClient(prefix, max, cy, cx, vertical) {
    var tr = document.getElementById(prefix + 'track'); if (!tr) return;
    var r = tr.getBoundingClientRect();
    var u = vertical ? clamp((r.bottom - cy) / r.height, 0, 1) : clamp((cx - r.left) / r.width, 0, 1);
    var val = Math.round(u * max);
    if (prefix === 'ng-q1') S.fl1.amt = val;
    else if (prefix === 'ng-q2') S.fl2.amt = val;
    else if (prefix === 'ng-hgt') S.inf.height = val;
    else if (prefix === 'ng-dur') S.inf.dur = val;
    updateLive(); paintOverlay(); paintCta(); instRefresh();
  }

  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'ng-hyg-cover') { closeHyg(); return; }
    if (t.id === 'ng-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.ng-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.ng-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#ng-fx')) return;
    if (S.complete && t.closest && t.closest('#ng-frame')) return;
    var i = curStepIdx(), id = STEPS[i].id;
    /* ── 트레이 항목 ── */
    var trIt = t.closest && t.closest('.ng-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key0 = trIt.getAttribute('data-tool');
      if (key0 === 'item' || !key0) return;
      if (toolDone(key0)) return;
      S.drag = { mode: 'tray', key: key0, x0: e.clientX, y0: e.clientY, moved: false, kind: toolKind(key0) };
      return;
    }
    /* ── 각도·수량 슬라이더 ── */
    if (t.closest && t.closest('#ng-angtrack') && id === 'position') {
      S.drag = { mode: 'ang' }; setAngFromClientY(e.clientY);
      try { e.preventDefault(); } catch (erA) {}
      return;
    }
    if (t.closest && t.closest('#ng-q1track') && id === 'flush1') { S.drag = { mode: 'q1' }; setSliderFromClient('ng-q1', FL1_MAX, e.clientY, e.clientX, false); try { e.preventDefault(); } catch (e1) {} return; }
    if (t.closest && t.closest('#ng-q2track') && id === 'flush2') { S.drag = { mode: 'q2' }; setSliderFromClient('ng-q2', FL2_MAX, e.clientY, e.clientX, false); try { e.preventDefault(); } catch (e2) {} return; }
    if (t.closest && t.closest('#ng-hgttrack') && id === 'infuse') { S.drag = { mode: 'hgt' }; setSliderFromClient('ng-hgt', HT_MAX, e.clientY, e.clientX, false); try { e.preventDefault(); } catch (e3) {} return; }
    if (t.closest && t.closest('#ng-durtrack') && id === 'infuse') { S.drag = { mode: 'dur' }; setSliderFromClient('ng-dur', DUR_MAX, e.clientY, e.clientX, false); try { e.preventDefault(); } catch (e4) {} return; }
    /* ── 의사 보고 3초 누르기 (pH 이상) ── */
    if (t.closest && t.closest('#ng-tuberptbtn') && id === 'tubeverify' && S.tube.phDone && S.phBad && !S.tube.reported) {
      S.tube.holding = true; S.tube.hold = 0; S.drag = { mode: 'reporttube' };
      try { e.preventDefault(); } catch (erP) {}
      return;
    }
    /* ── 의사 보고 3초 누르기 (잔여량 과다) ── */
    if (t.closest && t.closest('#ng-grvreportbtn') && id === 'grv' && S.grvHigh && S.grvS.judged && !S.grvS.reported) {
      S.grvS.holding = true; S.grvS.hold = 0; S.drag = { mode: 'reportgrv' };
      try { e.preventDefault(); } catch (erP2) {}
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
    var d = S.drag;
    var id = STEPS[curStepIdx()].id;
    if (d.mode === 'tray') {
      if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) { d.moved = true; S.armed = d.key; ghostShow(d.kind, e.clientX, e.clientY); paintTray(); paintOverlay(); }
      if (d.moved) ghostShow(d.kind, e.clientX, e.clientY);
      return;
    }
    if (d.mode === 'ang') { setAngFromClientY(e.clientY); return; }
    if (d.mode === 'q1') { setSliderFromClient('ng-q1', FL1_MAX, e.clientY, e.clientX, false); return; }
    if (d.mode === 'q2') { setSliderFromClient('ng-q2', FL2_MAX, e.clientY, e.clientX, false); return; }
    if (d.mode === 'hgt') { setSliderFromClient('ng-hgt', HT_MAX, e.clientY, e.clientX, false); return; }
    if (d.mode === 'dur') { setSliderFromClient('ng-dur', DUR_MAX, e.clientY, e.clientX, false); return; }
    if (d.mode === 'reporttube' || d.mode === 'reportgrv') return;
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
      } else if (ta.el) {
        S._tapAct = null;
      }
    }
    var d = S.drag; if (!d) return;
    var uv = uvFromClient(e.clientX, e.clientY);
    var id = STEPS[curStepIdx()].id;
    S.drag = null;
    if (d.mode === 'ang' || d.mode === 'q1' || d.mode === 'q2' || d.mode === 'hgt' || d.mode === 'dur') { paintOverlay(); paintCta(); instRefresh(); return; }
    if (d.mode === 'reporttube') {
      if (id === 'tubeverify' && !S.tube.reported) {
        S.tube.holding = false; S.tube.hold = 0;
        if (S.tube.phDone && S.phBad) toast('3초 동안 계속 누르고 있어야 보고가 완료돼요', 'info');
        updateLive();
      }
      return;
    }
    if (d.mode === 'reportgrv') {
      if (id === 'grv' && !S.grvS.reported) {
        S.grvS.holding = false; S.grvS.hold = 0;
        if (S.grvHigh && S.grvS.judged) toast('3초 동안 계속 누르고 있어야 보고가 완료돼요', 'info');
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
    if (t.id === 'ng-rec-note' && S.record) { S.record.note = t.value; return; }
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'ng-exitcover' || (tgtC.classList && tgtC.classList.contains('ng-cover')))) return;
    }
    if (e.target && e.target.id === 'ng-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#ng-emr') && !e.target.closest("[data-act='ng-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#ng-emr') && !e.target.closest("[data-act='ng-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var trIt = e.target.closest && e.target.closest('.ng-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key = trIt.getAttribute('data-tool');
      if (key === 'item') {
        var idx = Number(trIt.getAttribute('data-i')); var it = S.items[idx]; if (!it) return;
        if (!it.ok) {
          if (S.prep.wrong.indexOf(idx) < 0) {
            S.prep.wrong.push(idx);
            addErr('wrong-item', it.err || ('불필요한 물품: ' + it.name + ' — 간헐적 위관영양에 필요하지 않아요'), 'prep-' + idx);
          }
          paintTray(); paintOverlay(); paintCta(); return;
        }
        if (S.prep.selMap[idx]) { delete S.prep.selMap[idx]; S.prep.sel = S.prep.sel.filter(function (x) { return x !== idx; }); fx('tap'); }
        else { if (S.prep.sel.length >= 14) { toast('카트 선반이 가득 찼어요 (최대 14개)', 'info'); return; } S.prep.selMap[idx] = true; S.prep.sel.push(idx); fx('pick'); }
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
    /* ── 무대 클릭: 고른 도구를 무대에 놓기 ── */
    if (S.armed && e.target.closest && e.target.closest('#ng-frame')) {
      var uv = uvFromClient(e.clientX, e.clientY);
      if (uv) { dropAt(uv, S.armed); return; }
    }
    if (e.target.closest && e.target.closest('#ng-frame') && STEPS[curStepIdx()].id === 'position' && S.armed === 'towel') {
      toast('수건·방수포를 가슴 위로 끌어다 놓으세요', 'info');
      return;
    }
  }
  function handleAct(act, el) {
    var i = curStepIdx(), id = STEPS[i].id;
    if (act === 'ng-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'ng-exit-stay') { stayInSim(); return; }
    if (act === 'ng-exit-leave') { exitToHome(); return; }
    if (act === 'ng-count-skip') { skipCountdown(); return; }
    if (act === 'ng-retry') { retry(); return; }
    if (act === 'ng-exit') { exitToHome(); return; }
    if (act === 'ng-hyg') {
      var mode = id === 'aftercare' ? 'final' : 'main';
      openHyg(mode, el ? el.getAttribute('data-m') : 'gel'); return;
    }
    if (act === 'ng-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'ng-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'ng-hyg-close') { closeHyg(); return; }
    if (act === 'ng-hyg-start') { hygStart(); return; }
    if (S.complete) return;

    /* ── 1/11 물품 준비 ── */
    if (act === 'ng-prep-done') {
      if (id !== 'prep') return;
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      if (S.prep.sel.length < okN) return;
      completeStep('물품 준비 완료'); return;
    }
    /* ── 2/11 손위생·대상자 확인·설명 ── */
    if (act === 'ng-cq') {
      if (id !== 'check') return;
      var qk = el.getAttribute('data-k');
      if (qk === 'closed') {
        S.check.openQ = 'closed';
        addErr('closed-q', '폐쇄형 질문은 잘못된 확인을 막지 못해요 — “성함이 어떻게 되세요?”라고 개방형으로 질문하세요', 'closed-q', 2);
        paintOverlay(); return;
      }
      S.check.openQ = 'open'; fx('tap');
      toast('개방형 질문 ✓ — 대상자가 스스로 이름을 말하게 했어요', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ng-cmatch') {
      if (id !== 'check') return;
      var mk = el.getAttribute('data-k'); S.check.matched[mk] = !S.check.matched[mk]; fx('tap');
      if (S.check.matched[mk]) toast('입원팔찌 ↔ 처방지 ↔ EMR 대조 일치 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ng-cexplain') {
      if (id !== 'check') return;
      S.check.explained = !S.check.explained; fx('tap');
      if (S.check.explained) toast('위관영양 목적·절차·불편감 안내 설명 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ng-check-done') {
      if (id !== 'check') return;
      if (S.hyg.count < 1) { addErr('hygiene', '환자 접촉 전 손위생을 먼저 수행하세요', 'check-hyg', 2); return; }
      if (!checkReady()) return;
      completeStep('손위생·대상자 확인·설명 완료'); return;
    }
    /* ── 3/11 반좌위 30~45° ── */
    if (act === 'ng-ang') {
      if (id !== 'position') return;
      var dk = Number(el.getAttribute('data-k'));
      S.pos.angle = clamp(S.pos.angle + dk, 0, ANG_MAX); fx('tap');
      updateLive(); paintScene(); paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ng-pos-done') {
      if (id !== 'position') return;
      var p = S.pos;
      if (p.angle < ANG_LO) {
        addErr('posture', '평평한 자세(0~15°)로 진행하면 역류·흡인 위험이 커요 — 30~45° 반좌위로 올리세요', 'posture-low', 2);
        return;
      }
      if (p.angle > ANG_HI) {
        addErr('posture', '침상 각도가 너무 높아요 — 30~45° 반좌위로 맞추세요', 'posture-high', 2);
        return;
      }
      if (!p.towel) { toast('수건·방수포를 가슴 위에 먼저 깔아 주세요', 'info'); return; }
      completeStep('반좌위 ' + p.angle + '° · 수건/방수포 완료'); return;
    }
    /* ── 4/11 영양액 확인·온도 ── */
    if (act === 'ng-formchk') {
      if (id !== 'formula') return;
      var fk = el.getAttribute('data-k'); S.form.chk[fk] = !S.form.chk[fk]; fx('tap');
      if (S.form.chk[fk]) toast('영양액 확인 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ng-formtemp') {
      if (id !== 'formula') return;
      var tk = el.getAttribute('data-k');
      if (tk === 'warm') { S.form.temp = 'warm'; fx('tap'); toast('체온 정도로 데운 미온 영양액 ✓', 'ok'); }
      else if (tk === 'cold') { S.form.temp = 'cold'; addErr('temp-cold', '차가운 영양액은 설사·복부 불편을 일으켜요 — 체온 정도로 데워 주입하세요', 'temp-cold', 2); }
      else { S.form.temp = 'hot'; addErr('temp-hot', '뜨거운 영양액은 점막·식도 화상을 일으켜요 — 체온 정도(미온)로 데우세요', 'temp-hot', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ng-form-done') {
      if (id !== 'formula' || !formReady()) return;
      completeStep('영양액 확인·온도 점검 완료 — 체온 정도 미온'); return;
    }
    /* ── 5/11 위관 위치 확인 ── */
    if (act === 'ng-tube-gloves') {
      if (id !== 'tubeverify') return;
      S.tube.gloves = !S.tube.gloves; fx('tap');
      if (S.tube.gloves) toast('청결장갑 착용 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ng-tube-clamp') {
      if (id !== 'tubeverify') return;
      S.tube.clamped = !S.tube.clamped; fx('tap');
      if (S.tube.clamped) toast('위관 끝을 꺾어 공기 유입 차단 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ng-tube-connect') {
      if (id !== 'tubeverify' || S.tube.connected) return;
      if (!S.tube.clamped) { addErr('air-in', '위관을 꺾기 전에 주사기를 연결하면 공기가 위로 들어가요 — 위관 끝을 먼저 꺾어 막으세요', 'tube-air', 2); return; }
      if (!S.tube.gloves) { toast('먼저 청결장갑을 착용하세요', 'info'); }
      S.tube.connected = true; fx('snap');
      toast('50mL 관장용 주사기 연결 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ng-tube-aspir') {
      if (id !== 'tubeverify' || !S.tube.connected || S.tube.aspirated || S.tube.aspirating) return;
      S.tube.aspirating = true; S.tube.aspT = 0; fx('tap');
      toast('위 내용물을 천천히 흡인하세요…', 'info');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ng-tube-ph') {
      if (id !== 'tubeverify' || !S.tube.aspirated || S.tube.phDone) return;
      S.tube.phDone = true; fx('swab');
      if (S.phBad) toast('⚠ pH ' + fmt1(S.pH) + ' — 위 내 위치를 확신할 수 없어요! 주입 보류·의사 보고!', 'warn');
      else toast('pH ' + fmt1(S.pH) + ' — 위액(산성) 확인 ✓ 정상 위 내 위치', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ng-tube-ignore') {
      if (id !== 'tubeverify' || !S.tube.phDone || !S.phBad) return;
      addErr('ignore-ph', 'pH ' + fmt1(S.pH) + '는 위 내 위치를 확신할 수 없어요 — 주입하면 위험합니다. 주입 보류·의사 보고!', 'ignore-ph', 2);
      return;
    }
    if (act === 'ng-tube-done') {
      if (id !== 'tubeverify') return;
      if (S.phBad) {
        if (!S.tube.reported) return;
        completeStep('위관 위치 이상(pH ' + fmt1(S.pH) + ') — 주입 보류·의사 보고 완료'); return;
      }
      if (!tubeReady()) return;
      completeStep('위관 위치 확인 완료 — 위액 pH ' + fmt1(S.pH) + ' · 흡인물 ' + S.grv + 'mL'); return;
    }
    /* ── 6/11 위 잔여량 판단 ── */
    if (act === 'ng-grvjudge') {
      if (id !== 'grv' || S.grvS.judged) return;
      var gk = el.getAttribute('data-k');
      if (gk === 'ok') {
        if (S.grvHigh) { addErr('grv-wrong', '잔여량 ' + S.grv + 'mL(≥250mL)는 소화가 덜 된 내용물 — 주입을 보류하고 의사에게 보고해야 해요', 'grv-wrong', 2); return; }
        S.grvS.judged = 'ok'; fx('tap');
        completeStep('위 잔여량 ' + S.grv + 'mL — 250mL 미만, 다시 위로 재주입 후 주입 진행'); return;
      }
      if (gk === 'hold') {
        if (!S.grvHigh) { addErr('grv-over', '잔여량 ' + S.grv + 'mL는 250mL 미만이에요 — 다시 위로 재주입하고 주입을 진행하세요', 'grv-over', 2); return; }
        S.grvS.judged = 'hold'; fx('tap');
        toast('영양액 주입 보류 — 의사에게 보고하세요', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (gk === 'push') { addErr('grv-push', '잔여량을 확인하지 않고 예정량을 그대로 주입하면 흡인·구토 위험이 커요', 'grv-push', 2); return; }
      if (gk === 'double') { addErr('grv-double', '잔류물을 버리고 영양액을 늘리는 것은 잘못된 처치예요', 'grv-double', 2); return; }
    }
    if (act === 'ng-grv-done') {
      if (id !== 'grv' || !S.grvHigh || !S.grvS.reported) return;
      completeStep('위 잔여량 ' + S.grv + 'mL(≥250mL) — 주입 보류·의사 보고 완료'); return;
    }
    /* ── 7/11 주입 전 관류 ── */
    if (act === 'ng-fl1-clamp') {
      if (id !== 'flush1') return;
      S.fl1.clamped = !S.fl1.clamped; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ng-fl1-amt') {
      if (id !== 'flush1') return;
      S.fl1.amt = clamp(S.fl1.amt + Number(el.getAttribute('data-k')), 0, FL1_MAX); fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ng-fl1-give') {
      if (id !== 'flush1') return;
      if (!S.fl1.clamped) { addErr('air-flush', '위관을 꺾지 않아 공기가 위로 유입됐어요 — 위관 끝을 꺾어 막은 채 미온수를 주입하세요', 'fl1-air', 2); return; }
      if (S.fl1.amt < FL1_LO) { toast('관류량이 부족해요 — 미온수 15~30mL를 선택하세요', 'info'); return; }
      if (S.fl1.amt > FL1_HI) { addErr('fl1-much', '주입 전 관류는 미온수 15~30mL가 적당해요 — 너무 많으면 구역·팽만을 일으켜요', 'fl1-over', 2); return; }
      S.fl1.given = true; fx('pour');
      completeStep('주입 전 관류 — 미온수 ' + S.fl1.amt + 'mL 주입 완료'); return;
    }
    /* ── 8/11 처방 영양액 중력 주입 ── */
    if (act === 'ng-hgt') {
      if (id !== 'infuse' || S.inf.started) return;
      S.inf.height = clamp(S.inf.height + Number(el.getAttribute('data-k')), 0, HT_MAX); fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ng-dur') {
      if (id !== 'infuse' || S.inf.started) return;
      S.inf.dur = clamp(S.inf.dur + Number(el.getAttribute('data-k')), 0, DUR_MAX); fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ng-inf-check') {
      if (id !== 'infuse' || S.inf.started) return;
      S.inf.checked = !S.inf.checked; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ng-inf-start') {
      if (id !== 'infuse' || S.inf.started) return;
      if (S.inf.height < HT_LO) { toast('걸대 높이가 낮아 주입이 잘 안 돼요 — 15~30cm로 맞추세요', 'info'); return; }
      if (S.inf.height > HT_HI) { addErr('dumping-h', '걸대 높이가 너무 높아요 — 덤핑·설사 위험! 15~30cm로 낮추세요', 'inf-height', 2); return; }
      if (S.inf.dur < DUR_LO) { addErr('fast-inf', '급속 주입! 30~60분간 천천히 주입해야 덤핑·설사·흡인을 예방해요', 'inf-fast', 2); return; }
      if (S.inf.dur > DUR_HI) { toast('주입 시간이 너무 길어요 — 30~60분으로 맞추세요', 'info'); return; }
      if (!S.inf.checked) { addErr('no-obs', '주입 중 대상자 불편감(구역·복부팽만·기침) 확인이 필요해요', 'inf-check', 2); return; }
      S.inf.started = true; S.inf.t = 0; fx('drip');
      toast('처방 영양액 중력 주입 시작 — 높이 ' + S.inf.height + 'cm · ' + S.inf.dur + '분', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    /* ── 9/11 주입 후 관류·위관 잠금 ── */
    if (act === 'ng-fl2-clamp') {
      if (id !== 'flush2') return;
      S.fl2.clamped = !S.fl2.clamped; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ng-fl2-amt') {
      if (id !== 'flush2') return;
      S.fl2.amt = clamp(S.fl2.amt + Number(el.getAttribute('data-k')), 0, FL2_MAX); fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ng-fl2-go') {
      if (id !== 'flush2') return;
      if (!S.fl2.clamped) { addErr('air-flush2', '위관을 꺾지 않아 공기가 유입돼요 — 공기 유입 없이 관류하고 마개로 잠그세요', 'fl2-air', 2); return; }
      if (S.fl2.amt < FL2_LO) { toast('관류량이 부족해요 — 미온수 30~60mL로 맞추세요', 'info'); return; }
      if (S.fl2.amt > FL2_HI) { toast('관류량이 너무 많아요 — 미온수 30~60mL로 맞추세요', 'info'); return; }
      S.fl2.flushed = true; S.fl2.locked = true; fx('pour');
      completeStep('주입 후 관류 — 미온수 ' + S.fl2.amt + 'mL · 위관 잠금 완료'); return;
    }
    /* ── 10/11 자세 유지·정리 ── */
    if (act === 'ng-aft-pos') {
      if (id !== 'aftercare') return;
      var ak = el.getAttribute('data-k');
      if (ak === 'keep') { S.aft.posKeep = true; fx('tap'); toast('주입 후 30~60분간 반좌위 유지 안내 ✓', 'ok'); }
      else { addErr('posture-lie', '주입 후 바로 눕히면 역류·흡인 위험! 30~60분간 반좌위(30~45°)를 유지하도록 안내하세요', 'aft-lie', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ng-final-hyg') { if (id !== 'aftercare') return; openHyg('final', 'gel'); return; }
    if (act === 'ng-open-record') { if (id !== 'aftercare' && id !== 'recordstep') return; fx('tap'); openRecord(); return; }
    if (act === 'ng-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'ng-rec-check') {
      var ci = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.ng-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci] = !S.record.checks[ci]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.ng-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'ng-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.ng-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.ng-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'ng-rec-submit') {
      var doneN = S.record.checks.filter(Boolean).length;
      if (doneN < recordChecks().length || !S.record.resp) return;
      finish(); return;
    }
  }

  function dropAt(uv, key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'position') {
      if (key !== 'towel') return;
      var inChest = uv.u >= 0.30 && uv.u <= 0.70 && uv.v >= 0.30 && uv.v <= 0.78;
      if (!inChest) { toast('수건·방수포를 가슴 위로 끌어다 놓으세요', 'info'); return; }
      S.pos.towel = true; S.armed = null; fx('drop');
      toast('수건·방수포를 가슴 위에 깔았어요 ✓', 'ok');
      paintScene(); paintOverlay(); paintTray(); paintCta(); instRefresh();
      return;
    }
    if (id === 'aftercare') {
      var w = S.aft.waste; if (w.sorted[key]) return;
      var inLeft = uv.u < 0.50 && uv.v > 0.12;
      var inRight = uv.u >= 0.50 && uv.u < 0.96 && uv.v > 0.12;
      if (!inLeft && !inRight) { toast('폐기물함 위로 끌어다 놓으세요', 'info'); return; }
      var expectLeft = (key === 'can');
      if ((expectLeft && inLeft) || (!expectLeft && inRight)) {
        w.sorted[key] = true; S.armed = null; fx('waste');
        toast(toolName(key) + ' → ' + (inLeft ? '일반 폐기물함' : '의료폐기물 전용 용기') + ' ✓', 'ok');
        if (w.sorted.syringe && w.sorted.feedbag && w.sorted.can) {
          w.done = true;
          toast('분리배출 완료 — 마무리 손위생 후 간호기록지를 작성하세요', 'ok');
        }
        paintOverlay(); paintTray(); paintCta(); instRefresh();
      } else {
        addErr('waste', expectLeft ? '빈 영양액 캔·포장재는 일반 폐기물함에 버리세요' : (key === 'syringe' ? '50mL 주사기·관장용 세트는 체액 접촉 — 의료폐기물 전용 용기에 버리세요' : '영양액 주입세트·백은 의료폐기물 전용 용기에 버리세요'), 'waste-' + key, 2);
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
    var c = S.check, p = S.pos, fo = S.form, tb = S.tube, g = S.grvS, f1 = S.fl1, inf = S.inf, f2 = S.fl2, af = S.aft;
    return {
      engine: 'ngsim2', version: VERSION, id: 8, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, vitals: S.vitals, caseId: S.caseId,
      pH: S.pH, grv: S.grv, phBad: !!S.phBad, grvHigh: !!S.grvHigh, held: !!S.held, holdReason: S.holdReason || '',
      emr: S.emr, rxText: S.rxText, vol: S.vol, mins: S.mins, startTime: S.startTimeStr, endTime: S.endTimeStr, expiry: S.expiry, records: S.record.note,
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hyg.count > 0, count: S.hyg.count, open: hyAct.open, phase: hyAct.phase, step: hyAct.step, prog: hyAct.prog, moved: hyAct.moved || 0, need: hyAct.need || 0, method: hyAct.method || S.hyg.method || null, mode: S._hygMode || null },
      hyg3: { done: !!S.hyg3.done },
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { openQ: c.openQ, matched: Object.assign({}, c.matched), explained: !!c.explained, ready: checkReady() },
      pos: { angle: p.angle, towel: !!p.towel, ready: posReady() },
      form: { chk: Object.assign({}, fo.chk), temp: fo.temp, ready: formReady() },
      tube: { gloves: !!tb.gloves, clamped: !!tb.clamped, connected: !!tb.connected, aspirating: !!tb.aspirating, aspT: Math.round((tb.aspT || 0) * 100) / 100, aspirated: !!tb.aspirated, phDone: !!tb.phDone, hold: Math.round((tb.hold || 0) * 100) / 100, holding: !!tb.holding, reported: !!tb.reported, wrongN: tb.wrongN || 0, ready: tubeReady() },
      grvS: { judged: g.judged, hold: Math.round((g.hold || 0) * 100) / 100, holding: !!g.holding, reported: !!g.reported, wrongN: g.wrongN || 0 },
      fl1: { amt: f1.amt, clamped: !!f1.clamped, given: !!f1.given },
      inf: { height: inf.height, dur: inf.dur, checked: !!inf.checked, started: !!inf.started, t: Math.round((inf.t || 0) * 100) / 100 },
      fl2: { amt: f2.amt, clamped: !!f2.clamped, flushed: !!f2.flushed, locked: !!f2.locked },
      aft: { posKeep: !!af.posKeep, waste: { sorted: Object.assign({}, af.waste.sorted), done: !!af.waste.done } },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      html: S.record.open ? 'record' : S._hygMode ? 'hyg' : S.done ? 'result' : null
    };
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygMode = null; S.emrOpen = false; S.armed = null; S.drag = null; S.complete = null;
    S.hyg = newHyg(); S.hyg3 = newHygDone();
    S.check = newCheck(); S.pos = newPos(); S.form = newForm(); S.tube = newTube(); S.grvS = newGrvS();
    S.fl1 = newFl1(); S.inf = newInf(); S.fl2 = newFl2(); S.aft = newAft(); S.record = newRecord();
    S.held = false; S.holdReason = '';
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < 14) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    enterStep(i);
    if (i >= 2) {
      S.hyg.count = 1; S.check = { openQ: 'open', matched: { name: true, reg: true }, explained: true };
    }
    if (i >= 3) { S.pos = { angle: 40, towel: true }; }
    if (i >= 4) { S.form = { chk: { kind: true, exp: true, match: true }, temp: 'warm' }; }
    if (i >= 5) { S.tube = { gloves: true, clamped: true, connected: true, aspirating: false, aspT: ASPIRATE_T, aspirated: true, phDone: true, hold: 0, holding: false, reported: !!S.phBad, wrongN: 0 }; if (S.phBad) { S.held = true; S.holdReason = 'pH'; } }
    if (i >= 6) { S.grvS = { judged: S.grvHigh ? 'hold' : 'ok', hold: 0, holding: false, reported: !!S.grvHigh, wrongN: 0 }; if (S.grvHigh) { S.held = true; S.holdReason = 'grv'; } }
    if (i >= 7) { S.fl1 = { amt: 20, clamped: true, given: true }; }
    if (i >= 8) { S.inf = { height: 20, dur: 40, checked: true, started: true, t: INFUSE_T }; }
    if (i >= 9) { S.fl2 = { amt: 40, clamped: true, flushed: true, locked: true }; }
    if (i >= 10) { S.aft = { posKeep: true, waste: { sorted: { syringe: true, feedbag: true, can: true }, done: true } }; S.hyg3.done = true; }
    paintAll();
  }

  window.NS_NGSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 8; } catch (e) { return true; }
    },
    active: function () { return !!M && !M.dead; },
    mount: mount, unmount: unmount,
    debugInfo: debugInfo, jump: jump,
    api: {
      state: function () { return S; },
      open: function (mode) { openHyg(mode || 'main', 'gel'); },
      finishToRecord: function () {
        if (!S || S.done) return;
        S.hyg.count = Math.max(1, S.hyg.count);
        S.check = { openQ: 'open', matched: { name: true, reg: true }, explained: true };
        S.pos = { angle: 40, towel: true };
        S.form = { chk: { kind: true, exp: true, match: true }, temp: 'warm' };
        S.tube = { gloves: true, clamped: true, connected: true, aspirating: false, aspT: ASPIRATE_T, aspirated: true, phDone: true, hold: REPORT_HOLD, holding: false, reported: !!S.phBad, wrongN: 0 };
        if (S.phBad) { S.held = true; S.holdReason = 'pH'; }
        S.grvS = { judged: S.grvHigh ? 'hold' : 'ok', hold: REPORT_HOLD, holding: false, reported: !!S.grvHigh, wrongN: 0 };
        if (S.grvHigh) { S.held = true; S.holdReason = 'grv'; }
        S.fl1 = { amt: 20, clamped: true, given: true };
        S.inf = { height: 20, dur: 40, checked: true, started: true, t: INFUSE_T };
        S.fl2 = { amt: 40, clamped: true, flushed: true, locked: true };
        S.aft = { posKeep: true, waste: { sorted: { syringe: true, feedbag: true, can: true }, done: true } };
        S.hyg3.done = true;
        S.record = newRecord();
        S.complete = null; S.armed = null; S.drag = null;
        paintAll();
        openRecord();
      }
    }
  };
})();
