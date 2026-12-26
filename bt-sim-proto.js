/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.37.0 — 07번 수혈요법 「2D 벡터 황금 엔진」(NS_BTSIM)
   ─ 01~06번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 0.9% NS·5% DW·하트만 함정) → 2) 수혈 전 혈액·동의서 확인(의료인 2인 대조·불일치 시 보류)
      → 3) 손위생·대상자 확인(개방형 질문·3중 대조)·과거 수혈/부작용 이력·설명
      → 4) 기저 활력징후(BT·PR·RR·BP) 측정·기록
      → 5) 0.9% NS 라인 연결·프라이밍(5% DW 차단 −2 → 3-way 소독 → 클램프 잠금 → 스파이크 → 필터 챔버 2/3 → 공기 빼기)
      → 6) 혈액백 연결·정맥 라인 개통(18~20G 확인 → 혈액백 스파이크 → NS 잠금·혈액 개방·3-way 혈액)
      → 7) 수혈 시작·초기 속도 조절(첫 15분 15~20 gtt/min 저속)
      → 8) 초기 15분 관찰·활력징후 재측정
      → 9) 부작용 판단·증속/중단(반응 시 즉시 중단·0.9% NS 유지·3초 보고)
      → 10) 수혈 종료·정리(NS 플러싱·수혈 후 V/S·혈액오염 폐기물 분리·마무리 손위생)
      → 11) 간호기록지(주호소 c.c·전/중/후 V/S·~을 호소함·scrollTop 보존) → 성적표
   ─ 모든 선택자 .bt-root 하위 스코프 격리 · html[data-btsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var VERSION = '2.37.0';
  /* v2.37.0 — 전 술기 공용 효과음(NS_SFX) 래퍼: 미지원/차단 환경에서도 조용히 무시 */
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var OBSERVE_TIME = 3.0;          /* 첫 15분 관찰 압축(3초) */
  var MEASURE_T = 1.2;             /* 기저 활력징후 1항목 측정 */
  var MID_MEASURE_T = 1.6;         /* 15분 후 활력징후 재측정 */
  var PRIME_T = 1.6;               /* 생리식염수 프라이밍 */
  var POST_MEASURE_T = 1.2;        /* 수혈 후 활력징후 */
  var REPORT_HOLD = 3.0;           /* 의사 보고 3초 */
  var RATE_MAX = 60;
  var RATE_LO = 15, RATE_HI = 20;  /* 첫 15분 저속 구간 */
  var CH_LO = 0.66, CH_MID = 0.70, CH_HI = 0.80; /* 필터 챔버 2/3~3/4 */
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'verify', tag: '수혈 전 혈액·동의서 확인(2인)' },
    { id: 'check', tag: '손위생·대상자 확인·병력' },
    { id: 'baseline', tag: '기저 활력징후 측정' },
    { id: 'line', tag: '0.9% NS 라인 연결·프라이밍' },
    { id: 'connect', tag: '혈액백 연결·정맥 라인 개통' },
    { id: 'start', tag: '수혈 시작·초기 속도 조절' },
    { id: 'observe15', tag: '초기 15분 관찰·V/S 재측정' },
    { id: 'judge', tag: '부작용 판단·증속/중단' },
    { id: 'end', tag: '수혈 종료·정리' },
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
  var SX_ORDER = ['fever', 'chills', 'urticaria', 'dyspnea', 'backPain', 'nausea', 'site', 'none'];
  var SX_LABELS = {
    fever: '발열 ≥38.0℃', chills: '오한·떨림', urticaria: '두드러기·가려움', dyspnea: '호흡곤란·가슴 답답',
    backPain: '허리통증(요통)', nausea: '오심·구토', site: '주사부위 부종·통증', none: '이상 없음'
  };
  var SX_NAMES = { fever: '발열', chills: '오한', urticaria: '두드러기', dyspnea: '호흡곤란', backPain: '요통', nausea: '오심·구토', site: '주사부위 이상', none: '이상 없음' };
  /* OSCE 7번 랜덤 케이스 반응 매핑 — id 앞부분으로 판정 */
  var REACTIONS = {
    'transfusion-anemia': { sxs: ['chills', 'dyspnea', 'urticaria'], say: '오한이 나고 가슴이 답답해요… 팔에 뭐가 났어요.', rec: '오한·발진을 호소함 (수혈 중단·보고)', bt: 0.9, hr: 14 },
    'transfusion-pph': { sxs: ['chills', 'fever'], say: '가슴이 답답하고 오한이 나요… 체온이 오르는 것 같아요.', rec: '오한·발열을 호소함 (수혈 중단·보고)', bt: 1.4, hr: 16 },
    'transfusion-peds-anemia': { sxs: ['chills', 'fever'], say: '아이가 오한을 호소하며 체온이 38.6℃로 올라요.', rec: '오한·발열을 호소함 (수혈 중단·보고)', bt: 1.5, hr: 14 },
    'transfusion-chemo': { sxs: ['backPain', 'nausea'], say: '허리가 아프고 속이 이상해요…', rec: '요통·오심을 호소함 (수혈 중단·보고)', bt: 0.4, hr: 10 },
    'transfusion-ckd': { sxs: ['urticaria'], say: '얼굴과 팔에 두드러기가 나고 가려워요.', rec: '두드러기·가려움을 호소함 (수혈 중단·보고)', bt: 0.3, hr: 8 },
    'transfusion-er-rapid': { sxs: ['chills'], say: '추워요… 몸이 부르르 떨려요.', rec: '오한을 호소함 (수혈 중단·보고)', bt: 0.5, hr: 12 }
  };
  var MISMATCH = { 'transfusion-postop': 'name', 'transfusion-gi-bleed': 'reg' };
  var SX_REC = '오한·발열을 호소함 (수혈 중단·보고)';

  var PREP_REQ = ['혈액제제 백(PRBC)', '수혈세트(필터)', '0.9% NS 500mL', '3-way stopcock', '수혈 동의서', '수혈 라벨', '혈압계', '체온계', '청진기', '소독솜', '손소독제', '청결장갑', '간호기록지', '쟁반'];
  var PREP_TRAPS = [
    ['5% 포도당액(5% DW)', '5% 포도당액은 적혈구 용혈을 일으켜요 — 수혈 라인은 0.9% 생리식염수만 사용합니다'],
    ['하트만 용액', '하트만 용액(젖산링거)은 칼슘으로 혈액 응고를 일으킬 수 있어요 — 0.9% 생리식염수만 사용합니다'],
    ['일반 수액세트', '수혈은 필터(170~260μm)가 있는 전용 수혈세트를 사용해야 해요 — 일반 수액세트는 금지'],
    ['투약카드', '수혈에는 투약카드 대신 수혈 동의서·수혈 라벨을 사용합니다'],
    ['도뇨세트', '불필요한 물품: 도뇨세트 — 수혈요법에 필요하지 않아요'],
    ['채혈침', '불필요한 물품: 채혈침 — 수혈요법에 필요하지 않아요'],
    ['신생아 모자·담요', '불필요한 물품: 신생아 모자·담요 — 수혈요법에 필요하지 않아요']
  ];
  var PREP_SLOTS = [
    [0.292, 0.225], [0.365, 0.225], [0.438, 0.225], [0.511, 0.225], [0.584, 0.225], [0.657, 0.225], [0.730, 0.225],
    [0.292, 0.660], [0.365, 0.660], [0.438, 0.660], [0.511, 0.660], [0.584, 0.660], [0.657, 0.660], [0.730, 0.660]
  ];

  /* ── SVG 아이콘 (48×48, 통일 외곽선 · 일러스트는 assets/vs·bt 재사용) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'bloodbag': return '<img src="assets/bt/blood_bag.webp" alt="" draggable="false">';
      case 'yset': return '<img src="assets/bt/y_set.webp" alt="" draggable="false">';
      case 'thermo': return '<img src="assets/vs/thermo.webp" alt="" draggable="false">';
      case 'swab': return '<img src="assets/vs/swab.webp" alt="" draggable="false">';
      case 'stetho': return '<img src="assets/vs/stetho.webp" alt="" draggable="false">';
      case 'bp': return '<img src="assets/vs/cuff.webp" alt="" draggable="false">';
      case 'nsbag': return '<svg viewBox="0 0 48 48"><rect x="12" y="9" width="24" height="31" rx="7" ' + f('#eaf6ff') + o + '/><path d="M12 22 h24" stroke="#7fb4e8" stroke-width="2"/><rect x="17" y="26" width="14" height="8" rx="2" ' + f('#9fd0f5') + o + '/><path d="M20 9 v-3 h8 v3 M24 40 v4" fill="none" ' + o + '/></svg>';
      case 'dwbag': return '<svg viewBox="0 0 48 48"><rect x="12" y="9" width="24" height="31" rx="7" ' + f('#fff4d6') + o + '/><rect x="17" y="24" width="14" height="9" rx="2" ' + f('#ffd166') + o + '/><path d="M20 9 v-3 h8 v3 M24 40 v4" fill="none" ' + o + '/><path d="M24 26 l-2 4 h4 l-2 4" fill="none" stroke="#c9811f" stroke-width="2"/></svg>';
      case 'lactate': return '<svg viewBox="0 0 48 48"><rect x="12" y="9" width="24" height="31" rx="7" ' + f('#f1e8ff') + o + '/><rect x="17" y="24" width="14" height="9" rx="2" ' + f('#cdb2f5') + o + '/><path d="M20 9 v-3 h8 v3 M24 40 v4" fill="none" ' + o + '/></svg>';
      case 'normal_set': return '<svg viewBox="0 0 48 48"><path d="M24 6 v14" fill="none" ' + o + '/><rect x="18" y="18" width="12" height="14" rx="4" ' + f('#eaf6ff') + o + '/><path d="M24 32 c0 7 8 5 8 12" fill="none" ' + o + '/><circle cx="18" cy="10" r="3" ' + f('#9fd0f5') + o + '/></svg>';
      case 'stopcock': return '<svg viewBox="0 0 48 48"><path d="M6 24 h12 M30 24 h12 M24 24 v14" fill="none" ' + o + '/><circle cx="24" cy="24" r="7" ' + f('#eaf6ff') + o + '/><path d="M24 24 l9 -9" ' + o + '/><circle cx="35" cy="13" r="4" ' + f('#ffd166') + o + '/></svg>';
      case 'consent': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 15 h16 M16 21 h16 M16 27 h9" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/><path d="M20 34 c3 -4 6 2 9 -2" fill="none" stroke="#1f5f9e" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'label': return '<svg viewBox="0 0 48 48"><path d="M9 14 h22 l8 10 l-8 10 h-22 a3 3 0 0 1 -3 -3 v-14 a3 3 0 0 1 3 -3 z" ' + f('#ffffff') + o + '/><path d="M14 20 h12 M14 26 h8" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/><circle cx="33" cy="24" r="2.2" ' + f('#d8435f') + ' stroke="none"/></svg>';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="17" y="18" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="23" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 18 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'gloves': return '<svg viewBox="0 0 48 48"><path d="M17 40 v-12 l-4 -8 a2.4 2.4 0 0 1 4.4 -1.8 l3.6 6 v-14 a2.4 2.4 0 0 1 4.8 0 v11 v-13 a2.4 2.4 0 0 1 4.8 0 v13 v-9 a2.4 2.4 0 0 1 4.8 0 v11 l2 -3 a2.2 2.2 0 0 1 4 2 l-5 9 v9 z" ' + f('#e3f1fb') + o + '/></svg>';
      case 'watch': return '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="13" ' + f('#ffffff') + o + '/><circle cx="24" cy="24" r="9.4" fill="none" stroke="#9fb8cc" stroke-width="1.6"/><path d="M24 17 v7 l5 3" fill="none" ' + o + '/><path d="M17 11 l3 -5 h8 l3 5 M17 37 l3 5 h8 l3 -5" ' + f('#bfe0f6') + o + '/><path d="M24 24 l0 -6" stroke="#d8435f" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'tray': return '<svg viewBox="0 0 48 48"><path d="M5 16 h38 l-4 22 a4 4 0 0 1 -4 3 h-22 a4 4 0 0 1 -4 -3 z" ' + f('#e6eef4') + o + '/><path d="M5 16 h38" ' + o + '/></svg>';
      case 'pack': return '<svg viewBox="0 0 48 48"><rect x="9" y="12" width="30" height="26" rx="4" ' + f('#eef5fb') + o + '/><path d="M9 20 h30 M18 12 v-3 h12 v3" ' + o + '/><path d="M18 30 h12" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'pillcard': return '<svg viewBox="0 0 48 48"><rect x="10" y="9" width="28" height="30" rx="4" ' + f('#ffffff') + o + '/><rect x="15" y="14" width="18" height="7" rx="1.6" ' + f('#dceefc') + o + '/><path d="M15 27 h18 M15 32 h11" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'catheter': return '<svg viewBox="0 0 48 48"><path d="M10 36 c8 -2 12 -8 14 -16 c1.6 -6 6 -8 10 -6" fill="none" ' + o + '/><rect x="8" y="32" width="10" height="8" rx="2.4" ' + f('#eaf6ff') + o + '/><circle cx="36" cy="14" r="4" ' + f('#cfe5f8') + o + '/></svg>';
      case 'sharps': return '<svg viewBox="0 0 48 48"><path d="M10 38 L36 12" stroke="' + OUT + '" stroke-width="7" stroke-linecap="round"/><path d="M10 38 L36 12" stroke="#e8f4fc" stroke-width="3.6" stroke-linecap="round"/><path d="M31 8 l9 9" ' + o + '/></svg>';
      case 'baby': return '<svg viewBox="0 0 48 48"><path d="M14 28 a10 10 0 0 1 20 0 v6 h-20 z" ' + f('#cfe5f8') + o + '/><path d="M24 18 v-8 M18 12 h12" ' + o + '/><circle cx="24" cy="8" r="3" ' + f('#ffffff') + o + '/></svg>';
      case 'biohazard': return '<svg viewBox="0 0 48 48"><rect x="13" y="8" width="22" height="6" rx="2" ' + f('#f3a19c') + o + '/><path d="M11 14 h26 l-3 27 a3 3 0 0 1 -3 3 h-14 a3 3 0 0 1 -3 -3 z" ' + f('#e4574f') + o + '/><rect x="18" y="22" width="12" height="10" rx="1.6" ' + f('#ffffff') + ' stroke="#9c252c" stroke-width="1.8"/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    var n = String(name || '');
    if (/신생아|모자/.test(n)) return 'baby';
    if (/5%\s*포도당|포도당|DW/i.test(n)) return 'dwbag';
    if (/하트만|젖산/.test(n)) return 'lactate';
    if (/0\.9%\s*NS|생리식염수|\bNS\b/i.test(n)) return 'nsbag';
    if (/혈액제제|혈액백|PRBC|농축적혈구/.test(n)) return 'bloodbag';
    if (/수혈세트|Y자/.test(n)) return 'yset';
    if (/수액세트/.test(n)) return 'normal_set';
    if (/3-way|stopcock/i.test(n)) return 'stopcock';
    if (/동의서/.test(n)) return 'consent';
    if (/라벨/.test(n)) return 'label';
    if (/혈압계|커프/.test(n)) return 'bp';
    if (/체온계/.test(n)) return 'thermo';
    if (/청진/.test(n)) return 'stetho';
    if (/소독솜|알코올|솜/.test(n)) return 'swab';
    if (/손소독/.test(n)) return 'gelbottle';
    if (/장갑/.test(n)) return 'gloves';
    if (/시계|타이머/.test(n)) return 'watch';
    if (/기록지/.test(n)) return 'record';
    if (/쟁반|트레이|곡반/.test(n)) return 'tray';
    if (/투약카드|투약 카드/.test(n)) return 'pillcard';
    if (/도뇨/.test(n)) return 'catheter';
    if (/채혈침|주사바늘|바늘|카테터/.test(n)) return 'sharps';
    if (/의료폐기물|폐기물/.test(n)) return 'biohazard';
    if (/포장|봉지/.test(n)) return 'pack';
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
    var p = { name: '한OO', sex: '남', age: 67, regNo: '20263157', birth: '1959-05-14', room: '내과 병동 305호',
              dx: '빈혈', allergy: '없음', cc: '어지럽고 기운이 없어요…' };
    var m = /^([가-힣]{1,4})\s*\(([남여])\s*\/\s*(\d+)\)/.exec(t);
    if (m) {
      p.name = m[1]; p.sex = m[2]; p.age = Number(m[3]);
      p.birth = (2026 - p.age) + '-05-14';
      var rest = t.slice(m[0].length).replace(/^[\s·.]+/, '');
      var di = rest.indexOf('.');
      var dxGuess = (di >= 0 ? rest.slice(di + 1) : rest).replace(/^[\s·.]+/, '').split('.')[0].trim();
      if (dxGuess && !/농축적혈구|PRC|수혈/.test(dxGuess)) p.dx = dxGuess;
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
    if (/빈혈/.test(p.dx)) p.cc = p.cc && !/어지럽고 기운이/.test(p.cc) ? p.cc : '어지럽고 기운이 없어요… 피를 받아야 한다고 들었어요.';
    if (!p.birth) p.birth = (2026 - p.age) + '-05-14';
    return p;
  }
  function parseVitals(boot) {
    var v = null;
    if (boot && boot.vitals && boot.vitals.sys != null) {
      var b = boot.vitals;
      v = { bt: Math.round(Number(b.bt) * 10) / 10, hr: Number(b.hr) || 0, rr: Number(b.rr) || 0, sys: Number(b.sys) || 0, dia: Number(b.dia) || 0, spo2: Number(b.spo2) || 0 };
    }
    if (!v || !v.hr) v = { bt: 36.8, hr: 84, rr: 18, sys: 122, dia: 76, spo2: 97 };
    return v;
  }
  function parseVol(rx) {
    var m = /\((\d{2,4})\s*mL\)/.exec(String(rx || '')) || /(\d{2,4})\s*mL/.exec(String(rx || ''));
    return m ? Number(m[1]) : 250;
  }
  function parseHours(rx) {
    var m = /(\d+)\s*시간/.exec(String(rx || ''));
    return m ? Number(m[1]) : 4;
  }
  function parseStart(rx, boot) {
    var fields = (boot && boot.osceCase && boot.osceCase.rxFields) || [];
    for (var i = 0; i < fields.length; i++) { var m = /(\d{1,2}:\d{2})/.exec(String(fields[i])); if (m) return pad2h(m[1]); }
    var m2 = /(\d{1,2}:\d{2})/.exec(String(rx || '')); if (m2) return pad2h(m2[1]);
    return '10:00';
  }
  function pad2h(hm) { var a = hm.split(':'); return pad2(Number(a[0])) + ':' + pad2(Number(a[1])); }
  function addHours(hm, h) { var a = hm.split(':'); var t = (Number(a[0]) * 60 + Number(a[1]) + h * 60) % (24 * 60); return pad2(Math.floor(t / 60)) + ':' + pad2(t % 60); }
  function deriveBloodType(seed) {
    var s = String(seed || ''); var sum = 0; for (var i = 0; i < s.length; i++) sum += s.charCodeAt(i);
    var codes = ['A형 Rh(+)', 'B형 Rh(+)', 'O형 Rh(+)', 'AB형 Rh(+)'];
    return codes[sum % codes.length];
  }
  function altName(name) {
    var n = String(name || '');
    if (n.length < 2) return '이' + n;
    var first = ['김', '이', '박', '최']; var c = n.charAt(0);
    var pick = first[0]; for (var i = 0; i < first.length; i++) if (first[i] !== c) { pick = first[i]; break; }
    return pick + n.slice(1);
  }
  function altReg(reg) { var s = String(reg || ''); if (!s.length) return '20260000'; var d = (Number(s.charAt(s.length - 1)) + 1) % 10; return s.slice(0, -1) + d; }
  function rxSummary() {
    var t = S;
    if (!t) return '';
    return 'PRBC 1unit(' + t.vol + 'mL) · ' + t.hours + '시간 · ' + t.startTimeStr + ' 시작';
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
  function newVerify() { return { consent: false, fields: {}, two: false, found: false, held: false }; }
  function newCheck() { return { openQ: '', matched: { name: false, reg: false, blood: false }, past: false, side: false, explained: false }; }
  function newBase() { return { bt: { st: 'idle', t: 0 }, hr: { st: 'idle', t: 0 }, rr: { st: 'idle', t: 0 }, bp: { st: 'idle', t: 0 }, done: false }; }
  function newLine() { return { sub: 'choose', fluid: '', swab: false, clampLocked: false, spiked: false, level: 0, squeezing: false, priming: false, primeT: 0, primed: false }; }
  function newConn() { return { catheter: '', spiked: false, nsClamp: 'open', bloodClamp: 'closed', threeway: 'ns', bagX: 380, bagY: 400, bagDone: false }; }
  function newObs15() { return { sub: 'ready', t: 0, observed: false, measuring: false, mt: 0, mid: false }; }
  function newJudge() { return { sel: {}, checked: false, hold: 0, holding: false, reported: false, decided: false, stopped: false, wrongN: 0 }; }
  function newFin() { return { flush: false, postVs: false, postMeasuring: false, postT: 0, waste: { sorted: { bloodset: false, swab: false, pack: false }, done: false } }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }
  function recordChecks() {
    return [
      '수혈 처방과 수혈 동의서를 확인하고 손위생을 수행했다',
      '의료인 2인이 혈액백 라벨(성명·등록번호·혈액형·교차시험·유효기간·Irradiation·육안 상태)을 대조하고 서명했다',
      '대상자에게 개방형으로 이름을 확인하고 입원팔찌·혈액백·EMR을 대조했으며 과거 수혈·부작용 경험을 확인했다',
      '수혈 전 기저 활력징후(BT·PR·RR·BP)를 측정해 기준값을 확보했다',
      '0.9% 생리식염수로 Y자 수혈세트 필터 챔버를 2/3~3/4 채우고 공기를 완전히 제거했다',
      '18~20G 굵은 카테터를 확인하고 혈액백을 연결해 3-way·클램프를 혈액 쪽으로 돌렸다',
      '수혈 시작 시각을 기록하고 첫 15분간 15~20 gtt/min으로 저속 주입했다',
      '첫 15분간 주의 깊게 관찰하고 활력징후를 재측정했으며 부작용 여부에 따라 증속 또는 즉시 중단·0.9% NS 유지·보고했다',
      '빈 혈액백·수혈세트를 혈액오염 의료폐기물로 분리배출하고 마무리 손위생·간호기록지를 완료했다'
    ];
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '한OO(남/67) 빈혈. 농축적혈구(PRC) 1unit 수혈 처방 — 수혈세트로 4시간 동안.';
    var pt = parsePatient(rxText, boot);
    var v = parseVitals(boot);
    var caseId = '';
    try { caseId = String((boot && boot.osceCase && boot.osceCase.id) || '').split('|')[0]; } catch (e) {}
    var reaction = REACTIONS[caseId] || null;
    var mismatch = MISMATCH[caseId] || null;
    var vol = parseVol(rxText), hours = parseHours(rxText);
    var startStr = parseStart(rxText, boot);
    var maintenance = Math.max(5, Math.round(vol * 20 / (hours * 60)));
    var btType = deriveBloodType(pt.name + pt.regNo);
    var expiry = (boot && boot.osceCase && boot.osceCase.fluid && boot.osceCase.fluid.expiry) || '2026.12.28';
    var bloodBagId = 'PRBC-261223-' + String(pt.regNo).slice(-4);
    var bloodName = mismatch === 'name' ? altName(pt.name) : pt.name;
    var bloodReg = mismatch === 'reg' ? altReg(pt.regNo) : pt.regNo;
    var st = {
      id: 7, name: '07 수혈요법', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 600, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }), stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; }),
      patient: pt, rxText: rxText, vitals: v, bloodType: btType,
      caseId: caseId, reaction: reaction, mismatch: mismatch,
      vol: vol, hours: hours, startTimeStr: startStr, endTimeStr: addHours(startStr, hours),
      maintenance: maintenance, factor: 20,
      expiry: expiry, bloodBagId: bloodBagId, bloodName: bloodName, bloodReg: bloodReg,
      emr: (boot && boot.osceCase && boot.osceCase.emr) || null,
      items: buildItems(),
      prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false,
      hyg: newHyg(), hyg2: newHygDone(), hyg3: newHygDone(),
      verify: newVerify(), check: newCheck(), base: newBase(), line: newLine(), conn: newConn(),
      rate: maintenance, rateDrag: null,
      run: { startRecorded: false, started: false },
      obs15: newObs15(), midVs: null, postVs: null,
      judge: newJudge(), fin: newFin(),
      record: newRecord(),
      armed: null, drag: null, done: false, result: null, lastStepAt: Date.now(), _once: {}, _squeezeKey: false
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
    var d = document.createElement('div'); d.className = 'bt-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.bt-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (assets/bt/*.webp + assets/iv·vs 재사용)
     ═══════════════════════════════════════════════════════════════ */
  function btimg(href, x, y, w, h, fit) {
    return '<image href="assets/bt/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"' + (fit ? ' preserveAspectRatio="xMidYMid meet"' : ' preserveAspectRatio="none"') + '/>';
  }
  function vsimg(href, x, y, w, h) {
    return '<image href="assets/vs/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function sceneImg(file) {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + btimg(file, 0, 0, 990, 605);
  }
  function svgDefs() {
    return '<defs>' +
      '<linearGradient id="btChamberG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9534f"/><stop offset="1" stop-color="#9c252c"/></linearGradient>' +
      '</defs>';
  }
  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }
  function verifyScene() { return sceneImg('blood_verify.webp'); }
  function baselineScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + vsimg('prep_tray.webp', 0, 0, 990, 605); }
  function lineScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('prep_scene.webp', 0, 0, 990, 605); }
  function infuseScene() { return sceneImg('bt_infuse.webp'); }
  function reactScene() { return sceneImg('bt_react.webp'); }
  function connectScene() {
    var c = S.conn;
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>';
    /* 왼쪽 위 생리식염수 백(0.9% NS) — Y자 세트의 다른 스파이크로 연결된 모습 */
    h += '<g id="bt-nsbag"><rect x="118" y="86" width="112" height="172" rx="18" fill="#eaf6ff" stroke="' + OUT + '" stroke-width="3.5"/>' +
         '<rect x="126" y="106" width="96" height="70" rx="10" fill="#ffffff" stroke="#9fc0dc" stroke-width="2"/>' +
         '<text x="174" y="134" text-anchor="middle" font-size="14" font-weight="900" fill="#1f5f9e">0.9% NS</text>' +
         '<text x="174" y="154" text-anchor="middle" font-size="10" font-weight="800" fill="#5b7a90">500 mL</text>' +
         '<rect x="132" y="188" width="84" height="54" rx="10" fill="#bfe0f6" opacity=".7"/>' +
         '<path d="M174 86 v-22 M150 86 v-12 M198 86 v-12" stroke="' + OUT + '" stroke-width="3" fill="none"/>' +
         '<path d="M174 258 v38 C 174 320 360 290 505 248" stroke="' + OUT + '" stroke-width="5" fill="none"/>' +
         '<path d="M174 258 v38 C 174 320 360 290 505 248" stroke="#cfe5f8" stroke-width="2.4" fill="none"/></g>';
    /* Y자 수혈세트 일러스트 — 우측 스파이크 팁 (568, 232) · 필터 챔버 (617, 375) [y_set.webp 97,177] */
    h += btimg('y_set.webp', 520, 230, 270, 400, true);
    /* 챔버에 채워진 혈액(연결 후) */
    if (c.spiked) {
      h += '<ellipse cx="617" cy="407" rx="15.5" ry="27" transform="rotate(-25 617 407)" fill="url(#btChamberG)" opacity=".82"/>';
    }
    /* 연결된 혈액백(스파이크에 꽂힌 모습 — 아래 포트가 스파이크 팁에 닿음) */
    if (c.spiked) h += btimg('blood_bag.webp', 509, 24, 118, 208, true);
    return h;
  }
  function wasteScene() {
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('waste_scene.webp', 0, 0, 990, 605);
    h += '<text x="305" y="550" text-anchor="middle" font-size="16" font-weight="800" fill="#7a5a0d">일반 폐기물함</text>' +
         '<text x="305" y="570" text-anchor="middle" font-size="12" font-weight="700" fill="#8f6b12">포장재(봉지)</text>';
    h += '<text x="682" y="550" text-anchor="middle" font-size="16" font-weight="800" fill="#8c2a2a">의료폐기물 전용 용기</text>' +
         '<text x="682" y="570" text-anchor="middle" font-size="12" font-weight="700" fill="#a84848">혈액오염 — 혈액백·수혈세트 · 소독솜</text>';
    return h;
  }

  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    var HOME_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg>';
    var CHART_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg>';
    return '<div class="bt-root" id="bt-root">' +
      '<header class="bt-top">' +
        '<button type="button" class="bt-home" data-act="bt-home" aria-label="술기 목록으로">' + HOME_IC + '</button>' +
        '<div class="bt-ttl"><small>핵심기본간호술 4.1판 · 평가항목 7</small><b>수혈요법 · 2인 대조·첫 15분 저속</b></div>' +
        '<div class="bt-hudsp"></div>' +
        '<div class="bt-hudright">' +
          '<button type="button" class="bt-pill" id="bt-hyg-soap" data-act="bt-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="bt-pill" id="bt-hyg-gel" data-act="bt-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="bt-clock">⏱ <span id="bt-elapsed">00:00</span><em>/ 10:00</em></div>' +
          '<div class="bt-score" id="bt-score">100<small>점</small><em id="bt-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="bt-chartbtn" data-act="bt-emr" aria-label="EMR 전자 의무기록 열기">' + CHART_IC + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="bt-stepbar"><b id="bt-steplabel">1/11 물품 준비</b><button type="button" class="bt-rxchip" id="bt-rxchip" aria-label="현재 처방"></button><div class="bt-prog" id="bt-prog"></div></div>' +
      '<div class="bt-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="bt-inst-tx"></p><div class="bt-ctawrap" id="bt-cta"></div></div>' +
      '<div class="bt-body">' +
        '<main class="bt-stage" id="bt-stage">' +
          '<div class="bt-frame" id="bt-frame">' +
            '<svg class="bt-svg" id="bt-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="bt-ov" id="bt-ov"></div>' +
          '</div>' +
          '<div class="bt-toasts" id="bt-toasts"></div>' +
        '</main>' +
        '<aside class="bt-tray" id="bt-tray">' +
          '<div class="bt-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="bt-traytitle">필요한 물품</span></b><small id="bt-traysub">눌러서 선택하거나 무대로 끌어다 놓으세요</small></div>' +
          '<div class="bt-tray-list" id="bt-tray-list"></div>' +
          '<div class="bt-tray-ind" id="bt-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="bt-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--bt-vh', h + 'px');
      M.root.style.setProperty('--bt-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#bt-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#bt-elapsed'), score: host.querySelector('#bt-score'), delta: host.querySelector('#bt-delta'),
      hygSoap: host.querySelector('#bt-hyg-soap'), hygGel: host.querySelector('#bt-hyg-gel'),
      steplabel: host.querySelector('#bt-steplabel'), prog: host.querySelector('#bt-prog'), instTx: host.querySelector('#bt-inst-tx'),
      stage: host.querySelector('#bt-stage'), frame: host.querySelector('#bt-frame'), svg: host.querySelector('#bt-svg'), ov: host.querySelector('#bt-ov'),
      cta: host.querySelector('#bt-cta'), toasts: host.querySelector('#bt-toasts'), tray: host.querySelector('#bt-tray'), trayList: host.querySelector('#bt-tray-list'),
      trayInd: host.querySelector('#bt-tray-ind'), trayTitle: host.querySelector('#bt-traytitle'), traySub: host.querySelector('#bt-traysub'), fx: host.querySelector('#bt-fx'),
      rxchip: host.querySelector('#bt-rxchip')
    };
    if (isFloatingBarEnv()) M.root.classList.add('bt-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '7bt|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__BT2_SESSION && window.__BT2_SESSION.key === sessionKey && window.__BT2_SESSION.S && !window.__BT2_SESSION.S.done) {
      S = window.__BT2_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(7);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__BT2_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    try { ['blood_verify.webp', 'bt_infuse.webp', 'bt_react.webp', 'blood_bag.webp', 'y_set.webp'].forEach(function (f) { var im = new Image(); im.src = 'assets/bt/' + f; }); } catch (ePre) {}
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-btsim', '1');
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
    document.documentElement.removeAttribute('data-btsim');
    M = null;
    if (!keepSession) { window.__BT2_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ btsimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__BT2_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-btsim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('bt-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    M.root.style.setProperty('--bt-fw', w + 'px');
    M.root.style.setProperty('--bt-fl', fl + 'px');
    M.root.style.setProperty('--bt-ft', ft + 'px');
    M.root.style.setProperty('--bt-fh', h + 'px');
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
    if (id === 'end') return 'hyg3';
    return '';
  }
  function hygDoneAt() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'check') return S.hyg.count > 0;
    if (id === 'end') return !!S.hyg3.done;
    if (id === 'prep') return false;
    if (id === 'verify') return S.hyg.count > 0;
    if (i >= 3) return S.hyg.count > 0;
    return false;
  }
  function paintHud() {
    if (!M) return;
    var sc = M.refs.score;
    sc.className = 'bt-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="bt-delta"></em>';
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
    var rc = M.refs.rxchip || document.getElementById('bt-rxchip');
    if (rc && S) {
      rc.innerHTML = '처방 · <i class="tp tp-bt">PRBC</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
      rc.setAttribute('data-mode', 'bt');
    }
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') {
      var okN = S.items.filter(function (x) { return x.ok; }).length;
      return '처방(PRBC ' + S.vol + 'mL · ' + S.hours + '시간)을 확인하세요 — 필요 물품 ' + okN + '개를 눌러 카트에 담으세요. 5% DW·하트만은 함정 −2!';
    }
    if (step === 'verify') {
      if (S.mismatch && !S.verify.found) return '혈액백 라벨과 처방·대상자를 의료인 2인이 대조하세요 — 이름·등록번호·혈액형·교차시험·유효기간·Irradiation·육안 상태를 하나씩 확인!';
      if (S.mismatch) return '⚠ 불일치 발견 — [수혈 보류 · 2인 재확인 요청]을 눌러 수혈을 시작하지 마세요.';
      if (!S.verify.consent) return '먼저 수혈 처방과 수혈 동의서를 확인하세요.';
      var f = S.verify.fields;
      var n = ['name', 'abo', 'cross', 'id', 'irr', 'gross'].filter(function (k) { return f[k]; }).length;
      if (n < 6) return '혈액백 라벨 ' + n + '/6 항목을 2인이 대조하세요(항목을 눌러 확인).';
      if (!S.verify.two) return '의료인 2인 확인 서명란을 눌러 서명하세요.';
      return '대조·서명 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'check') {
      var c = S.check;
      if (S.hyg.count < 1) return '먼저 손위생을 수행하세요 — 상단 [손소독제] 또는 [물과 비누]를 누르세요.';
      if (!c.openQ) return '대상자에게 개방형으로 이름을 질문하세요 — “성함이 어떻게 되세요?” (폐쇄형 질문은 −2)';
      var m = ['name', 'reg', 'blood'].filter(function (k) { return c.matched[k]; }).length;
      if (m < 3) return '입원팔찌 ↔ 혈액백 ↔ EMR 3중 대조(' + m + '/3): 이름·등록번호·혈액형을 확인하세요.';
      if (!c.past || !c.side) return '과거 수혈 경험과 부작용 경험 유무를 확인하세요.';
      if (!c.explained) return '수혈의 목적·절차·부작용 증상을 대상자에게 설명하세요.';
      return '대상자 확인·병력 확인·설명 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'baseline') {
      var b = S.base;
      var got = ['bt', 'hr', 'rr', 'bp'].filter(function (k) { return b[k].st === 'done'; }).length;
      if (got < 4) return '수혈 직전 기저 활력징후를 측정하세요 (' + got + '/4) — 각 항목의 [측정]을 누르세요. 측정 없이 진행하면 −2!';
      return '기저 활력징후 4항목 측정 완료.';
    }
    if (step === 'line') {
      var l = S.line;
      if (l.sub === 'choose') return '수혈 라인에 사용할 수액을 고르세요 — 0.9% 생리식염수만 사용 가능(5% DW·하트만은 −2)!';
      if (l.sub === 'swab') return '트레이에서 소독솜을 고른 뒤 [3-way 보호덮개 열고 연결부위 소독]을 누르세요.';
      if (l.sub === 'clamp') return '수혈세트 조절기(clamp)를 완전히 잠그세요.';
      if (l.sub === 'spike') return 'Y자 수혈세트 스파이크를 0.9% NS 백에 연결하세요.';
      if (l.sub === 'squeeze') return '필터 챔버를 눌러 2/3~3/4(66~80%)만 채우세요 — 너무 적거나 가득 차면 안 돼요.';
      if (l.sub === 'priming') return '클램프를 열고 공기를 완전히 빼세요(프라이밍)…';
      return '0.9% NS 라인 연결·프라이밍 완료.';
    }
    if (step === 'connect') {
      var cn = S.conn;
      if (!cn.catheter) return '18~20G 굵은 카테터인지 확인하세요 — 24G는 부적절(−2).';
      if (!cn.spiked) return '혈액백을 끌어 Y자 수혈세트의 스파이크에 연결하세요.';
      if (cn.nsClamp !== 'closed') return 'NS 클램프를 잠그세요(NS 잠금).';
      if (cn.bloodClamp !== 'open') return '혈액 클램프를 여세요(혈액 개방).';
      if (cn.threeway !== 'blood') return '3-way stopcock을 혈액 쪽으로 돌리세요 — NS가 함께 들어가면 안 돼요.';
      return '라인 개통 완료 — [라인 개통 완료 →]를 누르세요.';
    }
    if (step === 'start') {
      if (!S.run.startRecorded) return '수혈 시작 시각을 기록하세요 — ' + S.startTimeStr + '.';
      if (S.rate > RATE_HI) return '처음 15분은 15~20 gtt/min 저속 주입! 지금 ' + S.rate + ' gtt/min — 속도를 낮추세요.';
      if (S.rate < RATE_LO) return '첫 15분 속도가 너무 느려요 — 15~20 gtt/min으로 맞추세요(현재 ' + S.rate + ').';
      return '첫 15분 속도 ' + S.rate + ' gtt/min — [수혈 시작]을 누르세요.';
    }
    if (step === 'observe15') {
      var o = S.obs15;
      if (o.sub === 'ready') return '수혈 시작 직후 — [15분 관찰 시작]을 눌러 발열·오한·두드러기·호흡곤란·허리통증 등 부작용을 주의 깊게 관찰하세요.';
      if (o.sub === 'obs') return '첫 15분 주의 깊게 관찰 중… (' + Math.max(0, Math.ceil(OBSERVE_TIME - o.t)) + '초) 대상자의 호소를 보세요.';
      if (o.sub === 'vs') return '[15분 후 활력징후 재측정]을 눌러 BT·PR·RR·BP를 다시 측정하세요.';
      return '15분 관찰·재측정 완료.';
    }
    if (step === 'judge') {
      var j = S.judge;
      if (!j.checked) return '15분 관찰에서 확인한 증상을 모두 고르고 [판단 완료]를 누르세요.';
      if (S.reaction) {
        if (!j.stopped) return '급성 수혈 반응이 의심됩니다 — 어떻게 해야 할까요?';
        if (!j.reported) return '수혈을 중단하고 0.9% NS로 유지했습니다 — [의사에게 보고]를 3초간 눌러 보고하세요.';
        return '부작용 대응 완료.';
      }
      return '이상 반응이 없습니다 — 처방 유지 속도(' + S.maintenance + ' gtt/min)로 증속하세요(현재 ' + S.rate + ').';
    }
    if (step === 'end') {
      var f = S.fin;
      if (!f.flush) return '0.9% NS로 라인을 플러싱하세요.';
      if (!f.postVs) return '수혈 후 활력징후를 측정하세요.';
      var n = ['bloodset', 'swab', 'pack'].filter(function (k) { return f.waste.sorted[k]; }).length;
      if (n < 3) return '폐기물을 알맞은 용기로 끌어다 버리세요 — 혈액백·수혈세트·소독솜은 의료폐기물(혈액오염), 포장재는 일반 폐기물!';
      if (!S.hyg3.done) return '마무리 손위생을 수행하세요.';
      return '정리 완료 — 다음은 간호기록지.';
    }
    if (step === 'recordstep') return '간호기록지에 혈액제제·혈액형·시작/종료 시각·전/중/후 V/S·반응을 기록하세요.';
    return '';
  }
  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="bt-cd-in"><span class="bt-cd-ring"><i id="bt-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="bt-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="bt-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('bt-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('bt-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }
  function instRefresh() { if (M && S && !S.complete) M.refs.instTx.textContent = curInstruction(); }

  /* ── 단계별 카드 HTML ── */
  function drugCardHTML() {
    var p = S.patient;
    return '<div class="bt-card bt-drugcard bt-noptr">' +
      '<div class="lb">수혈 처방 · 대상자</div>' +
      '<div class="nm">' + esc(p.name) + ' <small>' + esc(p.sex) + '/' + esc(p.age) + ' · ' + esc(p.regNo) + ' · ' + esc(p.room) + '</small></div>' +
      '<div class="rx">' + esc(p.dx) + '<br><b>농축적혈구(PRBC) 1unit(' + S.vol + 'mL) IV · ' + S.hours + '시간</b></div>' +
      '</div>';
  }
  function verifyRows() {
    var p = S.patient, mis = S.mismatch;
    var nameVal = p.name + ' / ' + p.regNo;
    var nameSub = '환자·혈액백 동일';
    if (mis) nameSub = '환자 ' + p.name + ' / ' + p.regNo + ' ↔ 라벨 ' + S.bloodName + ' / ' + S.bloodReg;
    return [
      { k: 'name', lb: '대상자 이름·등록번호', val: nameVal, sub: nameSub, bad: !!mis },
      { k: 'abo', lb: 'ABO/Rh 혈액형', val: S.bloodType, sub: '라벨·팔찌·EMR 동일' },
      { k: 'cross', lb: '교차적합시험 (Crossmatching)', val: '적합', sub: 'Major / Minor 모두 적합' },
      { k: 'id', lb: '혈액고유번호·유효기간', val: S.bloodBagId + ' · ' + S.expiry, sub: '유통기한 내 · 라벨 일치' },
      { k: 'irr', lb: 'Irradiation 유무', val: '비조사 (Irradiation: No)', sub: '처방·라벨 동일' },
      { k: 'gross', lb: '혈액 육안 점검', val: '공기방울·혼탁·변색 없음', sub: '누수·응고·용혈 소견 없음' }
    ];
  }
  function verifyPanelHTML() {
    var v = S.verify, p = S.patient, mis = S.mismatch;
    var rows = verifyRows();
    var h = '<div class="bt-verifypanel" id="bt-verifypanel">' + drugCardHTML() +
      '<div class="bt-card bt-wristcard" id="bt-bagcard">' +
        '<div class="hd">🩸 수혈 전 대조 · 의료인 2인 확인</div>' +
        '<button type="button" class="bt-wrow' + (v.consent ? ' on' : '') + '" data-act="bt-consent"><span><small>수혈 처방 · 동의서 확인</small><br>처방(PRBC ' + S.vol + 'mL · ' + S.hours + '시간) · 서명된 동의서</span></button>';
    rows.forEach(function (r) {
      var on = !!v.fields[r.k];
      var isBad = mis && r.k === 'name';
      var cls = 'bt-wrow' + (on ? ' on' : '') + (isBad && !v.found ? '' : (isBad && v.found ? ' bad' : ''));
      h += '<button type="button" class="' + cls + '" data-act="bt-bfield" data-k="' + r.k + '"><span><small>' + esc(r.lb) + '</small><br>' + esc(r.val) + '<br><em class="bt-bsub">' + esc(r.sub) + '</em></span></button>';
    });
    h += '<button type="button" class="bt-wrow' + (v.two ? ' on' : '') + '" data-act="bt-btwo"><span><small>의료인 2인 확인 서명</small><br>' + esc('1인: ' + '간호사(나)' + ' · 2인: 담당 간호사') + '</span></button>';
    h += '</div></div>';
    return h;
  }
  function checkPanelHTML() {
    var c = S.check, p = S.patient;
    function mrow(k, lb, val) {
      return '<button type="button" class="bt-wrow' + (c.matched[k] ? ' on' : '') + '" data-act="bt-cmatch" data-k="' + k + '"><span><small>' + lb + '</small><br>' + esc(val) + '</span></button>';
    }
    return '<div class="bt-verifypanel" id="bt-verifypanel">' + drugCardHTML() +
      '<div class="bt-card bt-wristcard" id="bt-wristcard">' +
        '<div class="hd">🪪 대상자 확인 · 입원팔찌 ↔ 혈액백 ↔ EMR</div>' +
        '<div class="bt-qrow">' +
          '<button type="button" class="bt-qbtn' + (c.openQ === 'open' ? ' on' : '') + '" data-act="bt-cq" data-k="open"><small>개방형 질문</small><b>“성함이 어떻게 되세요?”</b></button>' +
          '<button type="button" class="bt-qbtn' + (c.openQ === 'closed' ? ' bad' : '') + '" data-act="bt-cq" data-k="closed"><small>폐쇄형 질문</small><b>“' + esc(p.name) + ' 님 맞으세요?”</b></button>' +
        '</div>' +
        mrow('name', '성명', p.name + ' ↔ 입원팔찌 ↔ EMR') +
        mrow('reg', '등록번호', p.regNo + ' ↔ 혈액백 ↔ EMR') +
        mrow('blood', '혈액형 (대상자가 말하게 함)', '구두 ' + S.bloodType + ' ↔ 혈액백 ' + S.bloodType) +
        '<button type="button" class="bt-wrow' + (c.past ? ' on' : '') + '" data-act="bt-chist" data-k="past"><span><small>과거 수혈 경험</small><br>첫 수혈 · 과거 수혈 경험 확인</span></button>' +
        '<button type="button" class="bt-wrow' + (c.side ? ' on' : '') + '" data-act="bt-chist" data-k="side"><span><small>과거 부작용 경험</small><br>오한·발열·발진 등 부작용 경험 없음 확인</span></button>' +
        '<button type="button" class="bt-wrow' + (c.explained ? ' on' : '') + '" data-act="bt-cexplain"><span><small>수혈 설명</small><br>목적·절차·부작용 증상(오한·발열·가려움·호흡곤란) 안내</span></button>' +
      '</div></div>';
  }
  function baseCardHTML() {
    var b = S.base, v = S.vitals;
    var defs = [
      ['bt', '체온(BT)', b.bt.st === 'done' ? fmt1(v.bt) + '℃' : '--.-℃'],
      ['hr', '맥박(PR)', b.hr.st === 'done' ? v.hr + '회/분' : '--회'],
      ['rr', '호흡(RR)', b.rr.st === 'done' ? v.rr + '회/분' : '--회'],
      ['bp', '혈압(BP)', b.bp.st === 'done' ? v.sys + '/' + v.dia + ' mmHg' : '--/--']
    ];
    var h = '<div class="bt-card bt-stepcard bt-vitcard" id="bt-basecard">' +
      '<div class="t">🩺 수혈 전 기저 활력징후</div>' +
      '<div class="bt-vitsub">수혈 직전 기준값 — 수혈 중·후 반응 비교의 기준</div>';
    defs.forEach(function (d) {
      var st = b[d[0]].st;
      h += '<div class="bt-vrow' + (st === 'done' ? ' done' : '') + (st === 'measuring' ? ' measuring' : '') + '" data-vk="' + d[0] + '">' +
        '<span class="lb">' + d[1] + '</span><span class="vl">' + d[2] + '</span>' +
        (st === 'done' ? '<span class="ok">✓</span>' : '<button type="button" class="ms" data-act="bt-vmeasure" data-k="' + d[0] + '">' + (st === 'measuring' ? '측정 중…' : '측정') + '</button>') +
        '</div>';
    });
    h += '<div class="note">' + (b.done ? '기저 V/S 확보 ✓ — BT ' + fmt1(v.bt) + '℃ · PR ' + v.hr + ' · RR ' + v.rr + ' · BP ' + v.sys + '/' + v.dia : '측정 전에는 진행할 수 없어요. 측정 없이 진행 시 −2점') + '</div></div>';
    return h;
  }
  function lineCardHTML() {
    var l = S.line;
    function row(ok, tx, act, extra) {
      return '<button type="button" class="bt-lrow' + (ok ? ' on' : '') + '"' + (act ? ' data-act="' + act + '"' : '') + '><span>' + (ok ? '✓ ' : '') + tx + '</span>' + (extra || '') + '</button>';
    }
    var h = '<div class="bt-card bt-stepcard bt-linecard" id="bt-linecard">' +
      '<div class="t">💧 0.9% NS 라인 연결 · 프라이밍</div>';
    if (l.sub === 'choose') {
      h += '<div class="bt-vitsub">수혈 라인에 사용할 수액을 고르세요</div>' +
        '<div class="bt-optrow">' +
        '<button type="button" class="bt-optbtn" data-act="bt-fluid" data-k="ns"><b>0.9% 생리식염수 500mL</b><small>수혈 시 유일하게 사용 가능한 수액</small></button>' +
        '<button type="button" class="bt-optbtn" data-act="bt-fluid" data-k="dw"><b>5% 포도당액 500mL (5% DW)</b><small>함정 — 적혈구 용혈 위험</small></button>' +
        '<button type="button" class="bt-optbtn" data-act="bt-fluid" data-k="lactate"><b>하트만 용액 500mL</b><small>함정 — 칼슘으로 응고 위험</small></button>' +
        '</div>';
    } else {
      h += row(l.fluid === 'ns', '0.9% 생리식염수 500mL 선택');
      h += row(l.swab, '3-way 보호덮개 열고 연결부위 소독', l.sub === 'swab' ? 'bt-line-swab' : null);
      h += row(l.clampLocked, '수혈세트 조절기(clamp) 완전히 잠금', l.sub === 'clamp' ? 'bt-line-clamp' : null);
      h += row(l.spiked, 'Y자 세트 스파이크 → 0.9% NS 백 연결', l.sub === 'spike' ? 'bt-line-spike' : null);
      h += row(l.primed, '필터 챔버 2/3~3/4 채우기 · 공기 빼기', null);
      if (l.sub === 'squeeze') {
        h += '<button type="button" class="bt-squeeze" id="bt-squeezebtn" data-act="bt-squeeze"><span id="bt-squeezetx">챔버를 누르고 있어 채우기 · ' + Math.round((l.level || 0) * 100) + '%</span><i class="hbar" id="bt-squeezebar" style="width:' + Math.round((l.level || 0) * 100) + '%"></i></button>';
      }
      if (l.sub === 'priming') h += '<div class="bt-observing"><i></i> 프라이밍 중… 공기 제거 ' + Math.max(0, Math.ceil(PRIME_T - l.primeT)) + '초</div>';
      if (l.sub === 'priming' || l.sub === 'prime') {
        if (l.sub === 'prime') h += '<button type="button" class="bt-cta bt-cardbtn" data-act="bt-line-prime">클램프 열고 공기 빼기(프라이밍)</button>';
      }
      h += '<div class="note">필터 챔버는 2/3~3/4만 채워야 공기색전증을 막을 수 있어요 · 0.9% NS만 사용</div>';
    }
    h += '</div>';
    return h;
  }
  function connCardHTML() {
    var c = S.conn;
    function row(ok, tx) { return '<span class="' + (ok ? 'ok' : '') + '">' + esc(tx) + '</span>'; }
    var h = '<div class="bt-card bt-stepcard bt-conncard" id="bt-conncard">' +
      '<div class="t">🩸 혈액백 연결 · 정맥 라인 개통</div>' +
      '<div class="bt-vitsub">① 카테터 굵기를 확인하세요</div>' +
      '<div class="bt-clamprow">' +
        '<button type="button" class="bt-clampbtn' + (c.catheter === '18g' ? ' on' : '') + '" data-act="bt-catheter" data-k="18g">18G 굵은 카테터 ✓</button>' +
        '<button type="button" class="bt-clampbtn' + (c.catheter === 'bad' ? ' bad' : '') + '" data-act="bt-catheter" data-k="24g">24G 가는 카테터</button>' +
      '</div>' +
      row(c.spiked, '② 혈액백 → Y자 스파이크 연결') +
      '<div class="bt-vitsub" style="margin-top:4px;">③ Y자 클램프·3-way 조작</div>' +
      '<div class="bt-clamprow">' +
        '<button type="button" class="bt-clampbtn' + (c.nsClamp === 'closed' ? ' on' : '') + '" data-act="bt-clamp" data-k="ns">NS 클램프: ' + (c.nsClamp === 'closed' ? '잠금' : '열림') + '</button>' +
        '<button type="button" class="bt-clampbtn' + (c.bloodClamp === 'open' ? ' on' : '') + '" data-act="bt-clamp" data-k="blood">혈액 클램프: ' + (c.bloodClamp === 'open' ? '열림' : '잠금') + '</button>' +
        '<button type="button" class="bt-clampbtn' + (c.threeway === 'blood' ? ' on' : '') + '" data-act="bt-clamp" data-k="3way">3-way: ' + (c.threeway === 'blood' ? '혈액' : 'NS') + '</button>' +
      '</div>' +
      '<div class="note">' + (c.spiked ? '혈액백 연결 ✓ — NS 잠금 · 혈액 개방 · 3-way 혈액이면 개통 완료' : '혈액백을 끌어 오른쪽 Y자 세트 위쪽 스파이크에 꽂으세요') + '</div></div>';
    return h;
  }
  function rateBoxHTML(opts) {
    opts = opts || {};
    var rate = S.rate;
    var pct = clamp(rate / RATE_MAX, 0, 1) * 100;
    var zlo = RATE_LO / RATE_MAX * 100, zhi = RATE_HI / RATE_MAX * 100;
    var zone = opts.zone || [RATE_LO, RATE_HI];
    var zl = zone[0] / RATE_MAX * 100, zh = zone[1] / RATE_MAX * 100;
    var good = opts.good ? opts.good(rate) : (rate >= RATE_LO && rate <= RATE_HI);
    return '<div class="bt-ratebox" id="bt-ratebox">' +
      '<div class="bt-rateval"><b id="bt-rateval">' + rate + '</b><small>gtt/min</small><em id="bt-ratehint">' + esc(opts.hint || ('첫 15분 ' + RATE_LO + '~' + RATE_HI)) + '</em></div>' +
      '<div class="bt-ratetrack" id="bt-ratetrack" role="slider" aria-label="수혈 속도 조절" aria-valuemin="0" aria-valuemax="' + RATE_MAX + '" aria-valuenow="' + rate + '">' +
        '<div class="trk"><span class="zone" style="left:' + zl.toFixed(1) + '%;width:' + (zh - zl).toFixed(1) + '%;"></span></div>' +
        '<button type="button" class="bt-rateknob' + (good ? ' good' : '') + '" id="bt-rateknob" style="left:' + pct.toFixed(1) + '%;"><span class="lbl">' + rate + '</span></button>' +
      '</div>' +
      '<div class="bt-ratebtns">' +
        '<button type="button" data-act="bt-rate" data-k="-5">−5</button>' +
        '<button type="button" data-act="bt-rate" data-k="-1">−1</button>' +
        '<button type="button" data-act="bt-rate" data-k="1">+1</button>' +
        '<button type="button" data-act="bt-rate" data-k="5">+5</button>' +
      '</div></div>';
  }
  function startCardHTML() {
    var r = S.run;
    var h = '<div class="bt-card bt-stepcard bt-startcard" id="bt-startcard">' +
      '<div class="t">⏱ 수혈 시작 · 초기 속도 조절</div>' +
      '<button type="button" class="bt-lrow' + (r.startRecorded ? ' on' : '') + '" data-act="bt-starttime"><span>' + (r.startRecorded ? '✓ ' : '') + '수혈 시작 시각 기록 · ' + esc(S.startTimeStr) + '</span></button>' +
      rateBoxHTML({ hint: '첫 15분 15~20 gtt/min' }) +
      '<button type="button" class="bt-cta bt-cardbtn" data-act="bt-startgo">수혈 시작 — 첫 15분 저속 주입</button>' +
      '<div class="note">처방 유지 속도는 ' + S.maintenance + ' gtt/min (' + S.vol + 'mL × 20 ÷ ' + (S.hours * 60) + '분) — 첫 15분만 15~20 gtt/min으로 천천히!</div>' +
      '</div>';
    return h;
  }
  function obs15CardHTML() {
    var o = S.obs15;
    var h = '<div class="bt-card bt-stepcard bt-obs15card" id="bt-obs15card">' +
      '<div class="t">👀 첫 15분 관찰 · 활력징후 재측정</div>';
    if (o.sub === 'ready') h += '<div class="bt-vitsub">수혈 시작 직후 15분간 주의 깊게 관찰합니다.</div><button type="button" class="bt-cta bt-cardbtn" data-act="bt-obs-start">15분 관찰 시작</button>';
    if (o.sub === 'obs') {
      var pct = Math.round(clamp(o.t / OBSERVE_TIME, 0, 1) * 100);
      h += '<div class="bt-observing"><i></i> 15분 관찰 중… ' + Math.max(0, Math.ceil(OBSERVE_TIME - o.t)) + '초 <b style="display:inline;margin-left:auto;">' + pct + '%</b></div>' +
        '<div class="bt-holdbar"><i id="bt-obsbar" style="width:' + pct + '%;"></i></div>';
    }
    if (o.sub === 'vs') h += '<div class="bt-vitsub">' + (S.reaction ? '⚠ 이상 증상이 관찰됐어요 — ' : '특이 증상 없음 — ') + '15분 후 활력징후를 재측정하세요.</div><button type="button" class="bt-cta bt-cardbtn" data-act="bt-obs-vs">15분 후 활력징후 재측정 (BT·PR·RR·BP)</button>';
    if (o.sub === 'measuring') {
      var pct2 = Math.round(clamp(o.mt / MID_MEASURE_T, 0, 1) * 100);
      h += '<div class="bt-observing"><i></i> 활력징후 재측정 중… ' + Math.max(0, Math.ceil(MID_MEASURE_T - o.mt)) + '초</div><div class="bt-holdbar"><i style="width:' + pct2 + '%;"></i></div>';
    }
    if (o.sub === 'done' && S.midVs) {
      h += '<div class="bt-obsval"><span><small>BT</small>' + fmt1(S.midVs.bt) + '℃</span><span><small>PR</small>' + S.midVs.hr + '</span><span><small>RR</small>' + S.midVs.rr + '</span><span><small>BP</small>' + S.midVs.sys + '/' + S.midVs.dia + '</span></div>' +
        '<div class="note">15분 후 V/S · 기저(수혈 전) BT ' + fmt1(S.vitals.bt) + '℃ · PR ' + S.vitals.hr + ' 와 비교하세요</div>';
    }
    h += '</div>';
    return h;
  }
  function judgeCardHTML() {
    var j = S.judge;
    var req = S.reaction ? S.reaction.sxs : ['none'];
    var h = '<div class="bt-card bt-judgecard bt-obscard" id="bt-judgecard">' +
      '<div class="t">⚠️ 수혈 부작용 판단 · 대응</div>';
    if (S.midVs) {
      h += '<div class="bt-obsval"><span><small>BT</small>' + fmt1(S.midVs.bt) + '℃</span><span><small>PR</small>' + S.midVs.hr + '</span><span><small>RR</small>' + S.midVs.rr + '</span><span><small>BP</small>' + S.midVs.sys + '/' + S.midVs.dia + '</span></div>';
    }
    h += '<div class="bt-obschips" id="bt-sxchips">';
    SX_ORDER.forEach(function (k) {
      var on = !!j.sel[k];
      h += '<button type="button" class="bt-obschip' + (on ? ' on' : '') + '" data-act="bt-sxchip" data-k="' + k + '">' + esc(SX_LABELS[k]) + '</button>';
    });
    h += '</div>';
    if (!j.checked) {
      h += '<button type="button" class="bt-cta bt-cardbtn" data-act="bt-judge-check">관찰한 증상 판단 완료 →</button>';
    } else if (S.reaction) {
      if (!j.stopped) {
        h += '<div class="bt-actrow">' +
          '<button type="button" class="bt-cta bt-cardbtn" data-act="bt-judge-stop">즉시 수혈 중단 · 0.9% NS 유지</button>' +
          '<button type="button" class="bt-cta alt bt-cardbtn bt-dangerbtn" data-act="bt-judge-continue">증속하여 계속 수혈한다</button>' +
          '</div>';
      } else if (!j.reported) {
        var pct = Math.round(Math.min(1, (j.hold || 0) / REPORT_HOLD) * 100);
        h += '<button type="button" class="bt-obsbtn" id="bt-reportbtn"><span>의사에게 보고 · 3초 누르기</span><span class="hbar"><i id="bt-reportbar" style="width:' + pct + '%;"></i></span></button>' +
          '<div class="note">수혈은 중단됐고 0.9% NS 유지 라인으로 전환했습니다.</div>';
      } else {
        h += '<div class="note">중단·보고 완료 ✓ — 혈액백·세트는 보관 후 혈액은행 검사 의뢰</div>';
      }
    } else {
      h += '<div class="bt-vitsub" style="margin-top:4px;">이상 반응이 없습니다 — 처방 유지 속도(' + S.maintenance + ' gtt/min)로 증속하세요.</div>' +
        rateBoxHTML({ hint: '처방 유지 ' + S.maintenance + ' gtt', zone: [Math.max(0, S.maintenance - 2), S.maintenance + 2], good: function (r) { return Math.abs(r - S.maintenance) <= 2; } }) +
        '<div class="bt-actrow">' +
          '<button type="button" class="bt-cta bt-cardbtn" data-act="bt-judge-goup">처방 유지 속도로 증속 · 계속 관찰</button>' +
          '<button type="button" class="bt-cta alt bt-cardbtn bt-dangerbtn" data-act="bt-judge-holdlow">그대로 저속 유지</button>' +
        '</div>';
    }
    h += '</div>';
    return h;
  }
  function endCardHTML() {
    var f = S.fin;
    var lost = S.reaction ? '중단(0.9% NS 유지)' : S.endTimeStr;
    function rrow(k, ok, tx, act) {
      return '<button type="button" class="bt-rrow' + (ok ? ' on' : '') + '"' + (act ? ' data-act="' + act + '"' : '') + '><span><small>' + esc(tx) + '</small></span></button>';
    }
    var h = '<div class="bt-card bt-aftercard bt-endcard" id="bt-endcard">' +
      '<div class="t">🧹 수혈 종료 · 정리</div>' +
      rrow('flush', f.flush, '① 0.9% NS로 라인 플러싱', 'bt-fin-flush') +
      rrow('postVs', f.postVs, f.postMeasuring ? '② 수혈 후 활력징후 측정 중…' : '② 수혈 후 활력징후 측정', 'bt-fin-vs') +
      '<div class="bt-vitsub">③ 폐기물 분리배출 (트레이에서 끌어다 놓기)</div>' +
      rrow('bloodset', f.waste.sorted.bloodset, '혈액백·수혈세트 → 의료폐기물(혈액오염)') +
      rrow('swab', f.waste.sorted.swab, '소독솜·알코올 솜 → 의료폐기물') +
      rrow('pack', f.waste.sorted.pack, '포장재(봉지) → 일반 폐기물함') +
      rrow('hyg3', S.hyg3.done, '④ 마무리 손위생') +
      (f.postVs && S.postVs ? '<div class="note">수혈 후 V/S · BT ' + fmt1(S.postVs.bt) + '℃ · PR ' + S.postVs.hr + ' · RR ' + S.postVs.rr + ' · BP ' + S.postVs.sys + '/' + S.postVs.dia + ' · 종료 ' + esc(lost) + '</div>' : '<div class="note">수혈 종료 시각 ' + esc(lost) + ' · 수혈 후 활력징후를 측정해 기록하세요</div>') +
      '</div>';
    return h;
  }
  function recordStepCardHTML() {
    return '<div class="bt-card bt-stepcard bt-recstep" id="bt-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="bt-vitsub">혈액제제 종류·혈액형·Irradiation·수혈량·시작/종료 시각·속도·전/중/후 V/S·부작용 유무를 기록하세요.</div>' +
      '<button type="button" class="bt-cta bt-cardbtn" data-act="bt-open-record">간호기록지 작성 →</button>' +
      '</div>';
  }
  function hotHTML(x, y, r, label, data, cls) {
    var wPct = (r * 2) / FW * 100, hPct = (r * 2) / FH * 100;
    return '<button type="button" class="bt-hot ' + (cls || '') + '" style="left:' + (x / FW * 100).toFixed(2) + '%;top:' + (y / FH * 100).toFixed(2) + '%;width:' + wPct.toFixed(2) + '%;height:' + hPct.toFixed(2) + '%;" ' + data + '><span>' + esc(label) + '</span></button>';
  }
  function tgtHTML(x, y, r, title, sub, data, cls) {
    var wPct = (r * 2) / FW * 100, hPct = (r * 2) / FH * 100;
    return '<button type="button" class="bt-tgt ' + (cls || '') + '" style="left:' + (x / FW * 100).toFixed(2) + '%;top:' + (y / FH * 100).toFixed(2) + '%;width:' + wPct.toFixed(2) + '%;height:' + hPct.toFixed(2) + '%;" ' + data + '><span class="bt-tgt-ring"></span><span class="bt-tgt-lb"><b>' + esc(title) + '</b><em>' + esc(sub) + '</em></span></button>';
  }
  var YSPIKE = { x: 568, y: 232, r: 68 };
  var BAG_ON = { x: 566, y: 128 };

  function sceneForStep() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep') return cartScene();
    if (id === 'verify') return verifyScene();
    if (id === 'check') return verifyScene();
    if (id === 'baseline') return baselineScene();
    if (id === 'line') return lineScene();
    if (id === 'connect') return connectScene();
    if (id === 'start') return infuseScene();
    if (id === 'observe15') return reactScene();
    if (id === 'judge') return reactScene();
    if (id === 'end') return wasteScene();
    if (id === 'recordstep') return (S.reaction || S.judge.stopped) ? reactScene() : infuseScene();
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
      h += '<div class="bt-card bt-rxcard" id="bt-rxcard">' +
        '<div class="t">📋 수혈 처방 · <span class="bt-rxtp">PRBC</span></div>' +
        '<div class="rxline">농축적혈구(PRBC) 1unit (' + S.vol + 'mL) · ' + S.hours + '시간</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.regNo) + '</div>' +
        '<div class="rxsub rxneed">0.9% NS · 수혈세트(필터) · 동의서 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="bt-chip bt-countchip">🧺 담은 물품 <b id="bt-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[13];
        h += '<div class="bt-slot sm" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b></div>';
      });
    } else if (id === 'verify') {
      h += verifyPanelHTML();
    } else if (id === 'check') {
      h += checkPanelHTML();
    } else if (id === 'baseline') {
      h += baseCardHTML();
      h += '<div class="bt-chip bt-bpchip" style="left:auto;right:2%;top:2%;">수혈 전 기준 V/S — 4항목 측정</div>';
    } else if (id === 'line') {
      var l = S.line;
      h += lineCardHTML();
      if (l.sub !== 'choose') {
        var lvl = l.primed ? 0.70 : (l.level || 0);
        h += '<div class="bt-chamber" id="bt-chamber" style="left:31.2%;top:61.2%;width:3.9%;height:13.5%;"><i style="height:' + Math.round(lvl * 100) + '%;"></i><span>필터 챔버 ' + Math.round(lvl * 100) + '%</span></div>';
      }
    } else if (id === 'connect') {
      var c = S.conn;
      h += connCardHTML();
      if (!c.spiked) {
        h += '<button type="button" class="bt-bag-drag' + (c.catheter ? ' grab' : '') + '" id="bt-bag-drag" style="left:' + pctX(c.bagX) + ';top:' + pctY(c.bagY) + ';" aria-label="혈액백"><img src="assets/bt/blood_bag.webp" alt="" draggable="false"><span class="bt-draglbl">혈액백 — 끌어서 Y자 스파이크로</span></button>';
        if (c.catheter) h += tgtHTML(YSPIKE.x, YSPIKE.y, YSPIKE.r, 'Y자 스파이크', '혈액백을 여기에 연결', '', 'bt-spiketgt');
      }
      h += '<div class="bt-chip bt-bpchip" style="left:auto;right:2%;top:2%;">' + (c.spiked ? '혈액백 연결 ✓' : '18~20G 카테터 확인 후 연결') + ' · NS ' + (c.nsClamp === 'closed' ? '잠금' : '열림') + ' · 혈액 ' + (c.bloodClamp === 'open' ? '개방' : '잠금') + '</div>';
    } else if (id === 'start') {
      h += startCardHTML();
      h += '<div class="bt-chip bt-bpchip" style="left:auto;right:2%;top:2%;">수혈 시작 ' + esc(S.startTimeStr) + ' · ' + (S.rate >= RATE_LO && S.rate <= RATE_HI ? '저속 ' + S.rate + ' gtt/min ✓' : '현재 ' + S.rate + ' gtt/min') + '</div>';
    } else if (id === 'observe15') {
      var o = S.obs15;
      h += obs15CardHTML();
      if (o.sub === 'obs' && o.t >= 0.8 && S.reaction) {
        h += '<div class="bt-card bt-saycard" style="left:auto;right:2%;top:6%;width:27%;"><div class="t">🙋 대상자 호소</div><div class="bt-saytx">“' + esc(S.reaction.say) + '”</div></div>';
      } else if (o.sub === 'obs' || o.sub === 'vs' || o.sub === 'measuring' || o.sub === 'done') {
        h += '<div class="bt-chip bt-bpchip" style="left:auto;right:2%;top:2%;">' + (o.sub === 'obs' ? '첫 15분 관찰 중…' : o.sub === 'measuring' ? '15분 후 V/S 재측정 중…' : '15분 관찰 완료') + '</div>';
      }
    } else if (id === 'judge') {
      h += judgeCardHTML();
      if (S.judge.stopped) h += '<div class="bt-chip bt-stopchip" style="left:auto;right:2%;top:2%;">수혈 중단 · 0.9% NS 유지 중</div>';
      else h += '<div class="bt-chip bt-bpchip" style="left:auto;right:2%;top:2%;">' + (S.reaction ? '이상 증상 관찰 — 대응을 결정하세요' : '15분 경과 — 속도 조절 판단') + '</div>';
    } else if (id === 'end') {
      var f = S.fin, w = f.waste;
      if (w.sorted.pack) h += '<div class="bt-binitem" style="left:20%;top:34%;"><span class="bt-bin-ic">' + ic('pack') + '</span></div>';
      if (w.sorted.swab) h += '<div class="bt-binitem" style="left:74%;top:30%;"><span class="bt-bin-ic">' + ic('swab') + '</span></div>';
      if (w.sorted.bloodset) h += '<div class="bt-binitem" style="left:80%;top:30%;"><span class="bt-bin-ic">' + ic('bloodbag') + '</span></div>';
      h += endCardHTML();
    } else if (id === 'recordstep') {
      h += recordStepCardHTML();
      h += '<div class="bt-chip bt-bpchip" style="left:auto;right:2%;top:2%;">' + (S.judge.stopped ? '수혈 중단 · 0.9% NS 유지' : '수혈 완료 ' + esc(S.startTimeStr) + '~' + esc(S.endTimeStr)) + '</div>';
    }
    var __scV = null; try { var __pv = M.refs.ov.querySelector('#bt-verifypanel'); if (__pv) __scV = __pv.scrollTop; } catch (ePv) {}
    M.refs.ov.innerHTML = h;
    if (__scV != null) { try { var __pv2 = M.refs.ov.querySelector('#bt-verifypanel'); if (__pv2) __pv2.scrollTop = __scV; } catch (ePv2) {} }
  }
  function toolsOf(id) {
    if (id === 'line') return [{ key: 'swab', name: '소독솜', sub: '3-way 연결부위 소독', kind: 'swab' }];
    if (id === 'end') return [
      { key: 'bloodset', name: '혈액백·수혈세트', sub: '의료폐기물(혈액오염)', kind: 'bloodbag' },
      { key: 'swab', name: '소독솜·알코올 솜', sub: '의료폐기물', kind: 'swab' },
      { key: 'pack', name: '포장재(봉지)', sub: '일반 폐기물', kind: 'pack' }
    ];
    return null;
  }
  function toolDone(key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'line') return key === 'swab' ? !!S.line.swab : false;
    if (id === 'end') return !!S.fin.waste.sorted[key];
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="bt-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else if (toolsOf(id) && toolsOf(id).length) {
      M.refs.tray.classList.remove('hidden'); list.classList.add('single');
      M.refs.trayTitle.textContent = '이번 단계 도구'; M.refs.traySub.textContent = '눌러서 고른 뒤 무대를 누르거나, 그대로 끌어다 놓으세요';
      toolsOf(id).forEach(function (tl) {
        var done = toolDone(tl.key), armed = S.armed === tl.key;
        list.insertAdjacentHTML('beforeend', '<button type="button" class="bt-tray-item' + (armed ? ' armed' : '') + (done ? ' sel' : '') + '" data-tool="' + tl.key + '"><span class="tic">' + ic(tl.kind) + '</span><b>' + esc(tl.name) + '</b><small>' + (done ? '완료 ✓' : armed ? '무대를 누르세요' : esc(tl.sub)) + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function verifyReady() {
    var v = S.verify;
    if (S.mismatch) return v.consent && v.found;
    return v.consent && v.two && ['name', 'abo', 'cross', 'id', 'irr', 'gross'].every(function (k) { return v.fields[k]; });
  }
  function checkReady() {
    var c = S.check;
    return S.hyg.count > 0 && c.openQ === 'open' && c.matched.name && c.matched.reg && c.matched.blood && c.past && c.side && c.explained;
  }
  function paintCta() {
    if (!M) return;
    var i = curStepIdx(), id = STEPS[i].id, h = '';
    if (S.complete) {
      h = '<button type="button" class="bt-cta sub" data-act="bt-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var ready = S.prep.sel.length >= okN;
      h = '<button type="button" class="bt-cta" data-act="bt-prep-done"' + (ready ? '' : ' disabled') + '>준비 완료 →</button>';
    } else if (id === 'verify') {
      if (S.mismatch) h = '<button type="button" class="bt-cta" data-act="bt-verify-hold"' + (verifyReady() ? '' : ' disabled') + '>수혈 보류 · 2인 재확인 요청</button>';
      else h = '<button type="button" class="bt-cta" data-act="bt-verify-done"' + (verifyReady() ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'check') {
      h = '<button type="button" class="bt-cta" data-act="bt-check-done"' + (checkReady() ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'baseline') {
      h = '<button type="button" class="bt-cta alt bt-dangerbtn" data-act="bt-base-skip">측정 없이 진행</button>';
    } else if (id === 'connect') {
      var cn = S.conn;
      h = '<button type="button" class="bt-cta" data-act="bt-conn-done"' + (cn.catheter && cn.spiked ? '' : ' disabled') + '>라인 개통 완료 →</button>';
    } else if (id === 'end') {
      var f = S.fin;
      if (f.flush && f.postVs && f.waste.done && !S.hyg3.done) h = '<button type="button" class="bt-cta" data-act="bt-final-hyg">마무리 손위생</button>';
      else if (f.flush && f.postVs && f.waste.done && S.hyg3.done && !S.record.open && !S.done) h = '<button type="button" class="bt-cta" data-act="bt-open-record">간호기록지 작성 →</button>';
    } else if (id === 'recordstep') {
      h = '<button type="button" class="bt-cta" data-act="bt-open-record">간호기록지 작성 →</button>';
    }
    M.refs.cta.innerHTML = h;
  }

  /* ═══════════════════════════════════════════════════════════════
     실시간 렌더(updateLive) · 루프 · 틱
     ═══════════════════════════════════════════════════════════════ */
  function updateRateUI() {
    var rv = $('bt-rateval'); if (rv) rv.textContent = String(S.rate);
    var kn = $('bt-rateknob'); if (kn) { kn.style.left = (clamp(S.rate / RATE_MAX, 0, 1) * 100).toFixed(1) + '%'; var lbl = kn.querySelector('.lbl'); if (lbl) lbl.textContent = String(S.rate); }
    var tr = $('bt-ratetrack'); if (tr) tr.setAttribute('aria-valuenow', String(S.rate));
    var id = STEPS[curStepIdx()].id;
    var good;
    if (id === 'judge') good = Math.abs(S.rate - S.maintenance) <= 2;
    else good = S.rate >= RATE_LO && S.rate <= RATE_HI;
    if (kn) kn.classList.toggle('good', good);
  }
  function updateLive() {
    if (!M || !S || !M.refs.svg) return;
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'line') {
      var l = S.line;
      if (l.squeezing || l.sub === 'squeeze') {
        var tx = $('bt-squeezetx'); if (tx) tx.textContent = '챔버를 누르고 있어 채우기 · ' + Math.round((l.level || 0) * 100) + '%';
        var sb = $('bt-squeezebar'); if (sb) sb.style.width = Math.round((l.level || 0) * 100) + '%';
      }
      var ch = $('bt-chamber'); if (ch) {
        var lvl = l.primed ? 0.70 : (l.level || 0);
        var fill = ch.querySelector('i'); if (fill) fill.style.height = Math.round(lvl * 100) + '%';
        var sp = ch.querySelector('span'); if (sp) sp.textContent = '필터 챔버 ' + Math.round(lvl * 100) + '%';
      }
    }
    if (id === 'connect') {
      var cd = $('bt-bag-drag');
      if (cd && !S_conn_spiked()) { cd.style.left = pctX(S.conn.bagX); cd.style.top = pctY(S.conn.bagY); }
    }
    if ((id === 'start' || id === 'judge') && $('bt-rateval')) updateRateUI();
    if (id === 'observe15') {
      var ob = $('bt-obsbar');
      if (ob) ob.style.width = Math.round(clamp(S.obs15.t / OBSERVE_TIME, 0, 1) * 100) + '%';
    }
    if (id === 'judge') {
      var rb = $('bt-reportbar'); if (rb) rb.style.width = Math.round(Math.min(1, (S.judge.hold || 0) / REPORT_HOLD) * 100) + '%';
    }
  }
  function S_conn_spiked() { return !!(S.conn && S.conn.spiked); }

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
      if (id === 'baseline') tickBase(dt);
      if (id === 'line') tickLine(dt);
      if (id === 'observe15') tickObs15(dt);
      if (id === 'judge') tickJudge(dt);
      if (id === 'end') tickEnd(dt);
    }
    updateLive();
    M.raf = requestAnimationFrame(loop);
  }
  function tickBase(dt) {
    var b = S.base; if (!b || b.done) return;
    var changed = false, doneN = 0;
    ['bt', 'hr', 'rr', 'bp'].forEach(function (k) {
      var it = b[k];
      if (it.st === 'measuring') {
        it.t += dt;
        if (it.t >= MEASURE_T) {
          it.st = 'done'; it.t = MEASURE_T; changed = true;
          if (k === 'bt') fx('beep_temp'); else if (k === 'bp') fx('korotkoff'); else fx('pulse_tick');
        }
      }
      if (it.st === 'done') doneN++;
    });
    if (changed) {
      if (doneN >= 4) {
        b.done = true;
        var v = S.vitals;
        toast('기저 활력징후 측정 완료 — BT ' + fmt1(v.bt) + '℃ · PR ' + v.hr + ' · RR ' + v.rr + ' · BP ' + v.sys + '/' + v.dia, 'ok');
        completeStep('기저 활력징후 측정 완료 — BT ' + fmt1(v.bt) + '℃ · PR ' + v.hr + ' · RR ' + v.rr + ' · BP ' + v.sys + '/' + v.dia);
      }
      paintOverlay(); instRefresh();
    }
  }
  function tickLine(dt) {
    var l = S.line; if (!l) return;
    if (l.squeezing) l.level = clamp((l.level || 0) + dt * 0.55, 0, 1);
    if (l.priming) {
      l.primeT += dt;
      l._fx = (l._fx == null ? 0 : l._fx) - dt;
      if (l._fx <= 0) { fx('drip'); l._fx = 0.22; }
      if (l.primeT >= PRIME_T) {
        l.priming = false; l.primed = true; l.sub = 'done';
        toast('프라이밍 완료 ✓ — 라인 안 공기를 완전히 뺐어요', 'ok');
        completeStep('0.9% NS 라인 연결·프라이밍 완료');
      }
    }
  }
  function tickObs15(dt) {
    var o = S.obs15; if (!o) return;
    if (o.sub === 'obs') {
      o.t += dt;
      if (!o._said && o.t >= 0.8) {
        o._said = true;
        if (S.reaction) { fx('warn'); paintOverlay(); }
      }
      if (o.t >= OBSERVE_TIME) {
        o.t = OBSERVE_TIME; o.observed = true; o.sub = 'vs'; fx('ok');
        toast(S.reaction ? '⚠ 이상 증상 관찰 — 15분 후 활력징후를 재측정하세요' : '15분 관찰 완료 — 15분 후 활력징후를 재측정하세요', S.reaction ? 'warn' : 'ok');
        paintOverlay(); instRefresh();
      }
      return;
    }
    if (o.sub === 'measuring') {
      o.mt += dt;
      if (o.mt >= MID_MEASURE_T) {
        o.mt = MID_MEASURE_T; o.measuring = false; o.mid = true; o.sub = 'done';
        S.midVs = computeMidVs();
        fx('ok');
        toast('15분 후 활력징후 재측정 완료 — BT ' + fmt1(S.midVs.bt) + '℃ · PR ' + S.midVs.hr + ' · RR ' + S.midVs.rr + ' · BP ' + S.midVs.sys + '/' + S.midVs.dia, 'ok');
        completeStep('15분 관찰·활력징후 재측정 완료 — BT ' + fmt1(S.midVs.bt) + '℃ · PR ' + S.midVs.hr);
        paintOverlay(); instRefresh();
      }
    }
  }
  function tickJudge(dt) {
    var j = S.judge; if (!j) return;
    if (j.holding && j.checked && j.stopped && !j.reported) {
      j.hold = Math.min(REPORT_HOLD, (j.hold || 0) + dt);
      if (j.hold >= REPORT_HOLD) {
        j.reported = true; j.holding = false; S.drag = null;
        fx('ok');
        toast('보고 완료 ✓ — 의사에게 즉시 수혈 반응을 보고했습니다', 'ok');
        completeStep('수혈 부작용 판단 — 즉시 중단·0.9% NS 유지·의사 보고 완료');
      }
    }
  }
  function tickEnd(dt) {
    var f = S.fin; if (!f || !f.postMeasuring) return;
    f.postT += dt;
    if (f.postT >= POST_MEASURE_T) {
      f.postMeasuring = false; f.postVs = true;
      S.postVs = computePostVs();
      fx('pulse_tick');
      toast('수혈 후 활력징후 측정 완료 — BT ' + fmt1(S.postVs.bt) + '℃ · PR ' + S.postVs.hr + ' · RR ' + S.postVs.rr + ' · BP ' + S.postVs.sys + '/' + S.postVs.dia, 'ok');
      paintOverlay(); paintCta(); instRefresh();
    }
  }
  function computeMidVs() {
    var v = S.vitals, r = S.reaction;
    if (r) return { bt: Math.round((v.bt + r.bt) * 10) / 10, hr: v.hr + r.hr, rr: Math.min(32, v.rr + 4), sys: v.sys, dia: v.dia };
    return { bt: v.bt, hr: v.hr + 2, rr: v.rr, sys: v.sys, dia: v.dia };
  }
  function computePostVs() {
    if (S.reaction) return S.midVs ? { bt: S.midVs.bt, hr: S.midVs.hr, rr: S.midVs.rr, sys: S.midVs.sys, dia: S.midVs.dia } : computeMidVs();
    var v = S.vitals;
    return { bt: v.bt, hr: v.hr + 1, rr: v.rr, sys: v.sys, dia: v.dia };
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
    var f = document.querySelector('.bt-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.bt-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('bt-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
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
    var h = '<div class="bt-cover" id="bt-hyg-cover"><div class="bt-hygcard">' +
      '<div class="bt-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="bt-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="bt-hyg-body">' +
        '<div class="bt-hyg-frame" id="bt-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
          '<svg class="bt-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="bt-hyg-img" id="bt-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="bt-hyg-ring" id="bt-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="bt-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="bt-hyg-step">' + methodName + '</div><div class="bt-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="bt-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="bt-hyg-cta"><button type="button" data-act="bt-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="bt-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="bt-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="bt-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="bt-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="bt-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="bt-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, e = S.emr || {};
    return '<div class="bt-emr" id="bt-emr"><div class="bt-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="bt-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="bt-emr-sec"><div class="h">대상자</div>' +
        '<div class="bt-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="bt-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="bt-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="bt-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="bt-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="bt-emr-row"><span>알레르기</span><b>' + esc(p.allergy || '없음') + '</b></div>' +
        '<div class="bt-emr-row"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div></div>' +
      '<div class="bt-emr-sec"><div class="h">수혈 처방</div>' +
        '<div class="bt-emr-rx">' + esc(S.rxText) + '</div>' +
        (e.order ? '<div class="bt-emr-row" style="margin-top:4px;"><span>처방</span><b>' + esc(e.order) + '</b></div>' : '') +
        (e.note ? '<div class="bt-emr-row"><span>주의</span><b>' + esc(e.note) + '</b></div>' : '') +
        '<div class="bt-emr-row"><span>혈액형</span><b>' + esc(S.bloodType) + '</b></div>' +
        '<div class="bt-emr-row"><span>혈액백</span><b>' + esc(S.bloodBagId) + ' · 유효 ' + esc(S.expiry) + '</b></div>' +
        '<div class="bt-emr-row"><span>처방 용량</span><b>농축적혈구(PRBC) 1unit ' + S.vol + 'mL · ' + S.hours + '시간</b></div>' +
        '<div class="bt-emr-row"><span>원칙</span><b>0.9% NS만 사용 · 첫 15분 15~20 gtt/min · 2인 대조</b></div></div>' +
      '</div>';
  }
  function vitalsLine(v) { return v ? ('BT ' + fmt1(v.bt) + '℃ · PR ' + v.hr + ' · RR ' + v.rr + ' · BP ' + v.sys + '/' + v.dia) : '—'; }
  function recordHTML() {
    var r = S.record, p = S.patient, v = S.vitals;
    var RCHECKS = recordChecks();
    var doneN = r.checks.filter(Boolean).length;
    var mid = S.midVs || computeMidVs(), post = S.postVs || computePostVs();
    var endStr = S.judge.stopped ? S.startTimeStr + ' 수혈 중단(0.9% NS 유지)' : S.endTimeStr;
    var respText = S.reaction ? S.reaction.rec : '이상 반응 없음';
    var h = '<div class="bt-cover" id="bt-rec-cover"><div class="bt-record">' +
      '<div class="bt-rec-hd"><b>🗒 간호기록지 · 수혈요법</b><span class="stamp">' + stampText() + '</span><button type="button" class="x" data-act="bt-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;color:#24383c;">×</button></div>' +
      '<div class="bt-rec-body">' +
        '<div class="bt-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="bt-rec-cc"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div>' +
        '<div class="bt-rec-sec"><div class="lb">수혈 기록 <em>직접 확인·수행한 내용</em></div><div class="bt-rec-grid">' +
          '<div class="bt-rec-field"><span>혈액제제</span><b>농축적혈구(PRBC) 1unit (' + S.vol + 'mL)</b></div>' +
          '<div class="bt-rec-field"><span>혈액형 · Irradiation</span><b>' + esc(S.bloodType) + ' · 비조사(Irradiation No)</b></div>' +
          '<div class="bt-rec-field"><span>혈액고유번호 · 유효기간</span><b>' + esc(S.bloodBagId) + ' · ' + esc(S.expiry) + '</b></div>' +
          '<div class="bt-rec-field"><span>수혈 시작 · 종료</span><b>' + esc(S.startTimeStr) + ' ~ ' + esc(endStr) + '</b></div>' +
          '<div class="bt-rec-field"><span>수혈 속도</span><b>' + (S.judge.stopped ? '첫 15분 15~20 gtt/min → 부작용으로 중단' : '첫 15분 15~20 gtt/min → 유지 ' + S.maintenance + ' gtt/min') + '</b></div>' +
          '<div class="bt-rec-field"><span>2인 대조 · 동의서</span><b>' + (S.mismatch ? '불일치 확인 — 수혈 보류·2인 재확인 후 시행' : '의료인 2인 대조·서명 · 동의서 확인') + '</b></div>' +
          '<div class="bt-rec-field"><span>V/S 수혈 전(기저)</span><b>' + esc(vitalsLine(v)) + '</b></div>' +
          '<div class="bt-rec-field"><span>V/S 15분 후(중)</span><b>' + esc(vitalsLine(mid)) + '</b></div>' +
          '<div class="bt-rec-field"><span>V/S 수혈 후</span><b>' + esc(vitalsLine(post)) + '</b></div>' +
          '<div class="bt-rec-field"><span>부작용 · 반응</span><b>' + esc(S.reaction ? respText : '이상 반응 없음') + '</b></div>' +
          '<div class="bt-rec-field"><span>폐기물</span><b>혈액백·수혈세트·소독솜 → 의료폐기물(혈액오염)</b></div>' +
          '<div class="bt-rec-field"><span>0.9% NS 라인</span><b>Y자 수혈세트 · 필터 챔버 2/3~3/4 · 0.9% NS만 사용</b></div>' +
        '</div></div>' +
        '<div class="bt-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RCHECKS.length + '</em></div><div class="bt-rec-checks">';
    RCHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="bt-rec-check' + (on ? ' on' : '') + '" data-act="bt-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="bt-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="bt-rec-resps">';
    RECORD_RESPS_UI.forEach(function (t) { h += '<button type="button" class="bt-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="bt-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="bt-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="bt-rec-note" id="bt-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="bt-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="bt-rec-submit"' + (doneN === RCHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  var RECORD_RESPS_UI = ['이상 반응 없음', '오한·발열을 호소함 (수혈 중단·보고)', '두드러기·가려움을 호소함 (수혈 중단·보고)', '요통·오심을 호소함 (수혈 중단·보고)'];
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var h = '<div class="bt-cover" id="bt-res-cover"><div class="bt-result">' +
      '<div class="bt-res-top">' +
        '<div class="bt-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="bt-res-title"><div class="k">핵심기본간호술 4.1판 · 평가항목 7</div><h2>07 수혈요법</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="bt-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="bt-res-body">' +
        '<div class="bt-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="bt-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="bt-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="bt-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="bt-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="bt-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      (window.NS_CLINICAL_TIPS ? NS_CLINICAL_TIPS.simResultHTML(7) : '') +
      '<div class="bt-res-ft"><button type="button" class="retry" data-act="bt-retry">다시 연습하기</button><button type="button" class="exit" data-act="bt-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="bt-cover bt-exitcover" id="bt-exitcover"><div class="bt-exitcard" role="dialog" aria-modal="true" aria-labelledby="bt-exit-title">' +
      '<div class="bt-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="bt-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="bt-exit-actions"><button type="button" class="stay" data-act="bt-exit-stay">계속 연습</button><button type="button" class="leave" data-act="bt-exit-leave">나가기</button></div>' +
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
    var __hi = M.refs.fx.querySelector('#bt-hyg-img');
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
    S.stepIdx = i; S.phase = i === 0 ? 'prep' : 'run'; S.armed = null; S.drag = null; S.emrOpen = false; S.complete = null; S._squeezeKey = false;
    var id = STEPS[i].id;
    if (id === 'verify') S.verify = newVerify();
    if (id === 'check') S.check = newCheck();
    if (id === 'baseline') S.base = newBase();
    if (id === 'line') S.line = newLine();
    if (id === 'connect') S.conn = newConn();
    if (id === 'start') { S.run = { startRecorded: false, started: false }; S.rate = S.maintenance; }
    if (id === 'observe15') S.obs15 = newObs15();
    if (id === 'judge') S.judge = newJudge();
    if (id === 'end') S.fin = newFin();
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(7, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(),
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(7, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__BT2_SESSION = { key: (window.__BT2_SESSION && window.__BT2_SESSION.key) || '7bt|practice', S: S };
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
    M.homeBtn = M.root.querySelector('.bt-home');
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
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'bt-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
  function toolKind(key) { var id = STEPS[curStepIdx()].id, tl = toolsOf(id) || []; for (var k = 0; k < tl.length; k++) if (tl[k].key === key) return tl[k].kind; return 'box'; }
  function toolName(key) { var id = STEPS[curStepIdx()].id, tl = toolsOf(id) || []; for (var k = 0; k < tl.length; k++) if (tl[k].key === key) return tl[k].name; return key; }
  function setRateFromClientX(cx) {
    var tr = document.getElementById('bt-ratetrack'); if (!tr) return;
    var r = tr.getBoundingClientRect(); if (r.width < 4) return;
    var u = clamp((cx - r.left) / r.width, 0, 1);
    S.rate = Math.round(u * RATE_MAX);
    updateLive();
  }

  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'bt-hyg-cover') { closeHyg(); return; }
    if (t.id === 'bt-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.bt-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.bt-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#bt-fx')) return;
    if (S.complete && t.closest && t.closest('#bt-frame')) return;
    var i = curStepIdx(), id = STEPS[i].id;
    /* ── 트레이 항목 ── */
    var trIt = t.closest && t.closest('.bt-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key0 = trIt.getAttribute('data-tool');
      if (key0 === 'item' || !key0) return;
      if (toolDone(key0)) return;
      S.drag = { mode: 'tray', key: key0, x0: e.clientX, y0: e.clientY, moved: false, kind: toolKind(key0) };
      return;
    }
    /* ── 속도 슬라이더 ── */
    if (t.closest && t.closest('#bt-ratetrack') && (id === 'start' || id === 'judge')) {
      if (id === 'judge' && (!S.judge.checked || S.reaction)) return;
      S.drag = { mode: 'rate' };
      setRateFromClientX(e.clientX);
      try { e.preventDefault(); } catch (erR) {}
      return;
    }
    /* ── 필터 챔버 짜기(누르고 있기) ── */
    if (t.closest && t.closest('#bt-squeezebtn') && id === 'line' && S.line.sub === 'squeeze') {
      S.line.squeezing = true; S.line.level = 0; S.drag = { mode: 'squeeze' };
      try { e.preventDefault(); } catch (erS) {}
      return;
    }
    /* ── 의사 보고 3초 누르기 ── */
    if (t.closest && t.closest('#bt-reportbtn') && id === 'judge' && S.judge.checked && S.judge.stopped && !S.judge.reported) {
      S.judge.holding = true; S.judge.hold = 0; S.drag = { mode: 'report' };
      try { e.preventDefault(); } catch (erP) {}
      return;
    }
    /* ── 혈액백 드래그(6/11) ── */
    if (t.closest && t.closest('#bt-bag-drag') && id === 'connect' && !S.conn.spiked) {
      S.drag = { mode: 'bag', x0: e.clientX, y0: e.clientY, bx0: S.conn.bagX, by0: S.conn.bagY, moved: false };
      try { e.preventDefault(); } catch (erB) {}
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
    if (d.mode === 'rate') { setRateFromClientX(e.clientX); return; }
    if (d.mode === 'bag') {
      var f0 = frameBox(); if (!f0) return;
      var kx = FW / f0.w, ky = FH / f0.h;
      var nx = clamp(d.bx0 + (e.clientX - d.x0) * kx, 80, 930);
      var ny = clamp(d.by0 + (e.clientY - d.y0) * ky, 70, 560);
      if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 4) d.moved = true;
      S.conn.bagX = nx; S.conn.bagY = ny;
      var bd = $('bt-bag-drag'); if (bd) { bd.style.left = pctX(nx); bd.style.top = pctY(ny); }
      return;
    }
    if (d.mode === 'squeeze') return;
    if (d.mode === 'report') return;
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
    if (d.mode === 'rate') return;
    if (d.mode === 'bag') {
      if (id === 'connect' && !S.conn.spiked && uv) {
        var sp = stageXY(uv);
        var dist = Math.hypot(sp.x - YSPIKE.x, sp.y - YSPIKE.y);
        if (dist <= YSPIKE.r + 10) {
          S.conn.spiked = true; S.conn.bagX = BAG_ON.x; S.conn.bagY = BAG_ON.y; S.conn.bagDone = true;
          fx('drop');
          toast('혈액백 연결 ✓ — Y자 수혈세트 스파이크에 꽂았어요', 'ok');
          paintScene(); paintOverlay(); paintCta(); instRefresh();
        } else {
          S.conn.bagX = 380; S.conn.bagY = 400;
          if (d.moved) { toast('혈액백을 Y자 세트 위쪽 스파이크(점선 원)에 꽂으세요', 'info'); paintOverlay(); }
        }
      }
      return;
    }
    if (d.mode === 'squeeze') {
      if (id === 'line' && S.line.sub === 'squeeze') {
        var lvl = S.line.level || 0;
        S.line.squeezing = false;
        if (lvl >= CH_LO && lvl <= CH_HI) {
          S.line.level = CH_MID; S.line.sub = 'prime';
          fx('ok');
          toast('필터 챔버 ' + Math.round(lvl * 100) + '% ✓ — 클램프를 열고 공기를 빼세요', 'ok');
          paintOverlay(); instRefresh();
        } else if (lvl > CH_HI) {
          S.line.level = 0;
          addErr('chamber-over', '필터 챔버를 너무 가득 채웠어요 — 2/3~3/4(66~80%)만 채우세요', 'chamber-over', 2);
          paintOverlay();
        } else {
          S.line.level = 0;
          toast('조금 더 채우세요 — 2/3~3/4(66~80%)까지 누르고 있어야 해요', 'info');
          paintOverlay();
        }
      }
      return;
    }
    if (d.mode === 'report') {
      if (id === 'judge' && !S.judge.reported) {
        S.judge.holding = false; S.judge.hold = 0;
        if (S.judge.checked && S.judge.stopped) toast('3초 동안 계속 누르고 있어야 보고가 완료돼요', 'info');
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
    if (t.id === 'bt-rec-note' && S.record) { S.record.note = t.value; return; }
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'bt-exitcover' || (tgtC.classList && tgtC.classList.contains('bt-cover')))) return;
    }
    if (e.target && e.target.id === 'bt-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#bt-emr') && !e.target.closest("[data-act='bt-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#bt-emr') && !e.target.closest("[data-act='bt-emr']")) {
      S.emrOpen = false; syncModals();
    }
    if (e.target.closest && e.target.closest('#bt-bag-drag')) { toast('혈액백을 끌어 Y자 스파이크에 꽂으세요', 'info'); return; }
    var trIt = e.target.closest && e.target.closest('.bt-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key = trIt.getAttribute('data-tool');
      if (key === 'item') {
        var idx = Number(trIt.getAttribute('data-i')); var it = S.items[idx]; if (!it) return;
        if (!it.ok) {
          if (S.prep.wrong.indexOf(idx) < 0) {
            S.prep.wrong.push(idx);
            addErr('wrong-item', it.err || ('불필요한 물품: ' + it.name + ' — 수혈요법에 필요하지 않아요'), 'prep-' + idx);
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
  }
  function handleAct(act, el) {
    var i = curStepIdx(), id = STEPS[i].id;
    if (act === 'bt-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'bt-exit-stay') { stayInSim(); return; }
    if (act === 'bt-exit-leave') { exitToHome(); return; }
    if (act === 'bt-count-skip') { skipCountdown(); return; }
    if (act === 'bt-retry') { retry(); return; }
    if (act === 'bt-exit') { exitToHome(); return; }
    if (act === 'bt-hyg') {
      var mode = id === 'end' ? 'final' : 'main';
      openHyg(mode, el ? el.getAttribute('data-m') : 'gel'); return;
    }
    if (act === 'bt-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'bt-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'bt-hyg-close') { closeHyg(); return; }
    if (act === 'bt-hyg-start') { hygStart(); return; }
    if (S.complete) return;

    /* ── 1/11 물품 준비 ── */
    if (act === 'bt-prep-done') {
      if (id !== 'prep') return;
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      if (S.prep.sel.length < okN) return;
      completeStep('물품 준비 완료'); return;
    }
    /* ── 2/11 수혈 전 혈액·동의서 확인(2인) ── */
    if (act === 'bt-consent') {
      if (id !== 'verify') return;
      S.verify.consent = !S.verify.consent; fx('tap');
      if (S.verify.consent) toast('수혈 처방 · 서명된 동의서 확인 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bt-bfield') {
      if (id !== 'verify') return;
      var k = el.getAttribute('data-k'), v = S.verify;
      if (k === 'name' && S.mismatch) {
        if (v.found) { toast('이미 불일치를 확인했어요 — [수혈 보류 · 2인 재확인 요청]을 누르세요', 'info'); return; }
        v.found = true; fx('warn');
        toast('⚠ 불일치! 혈액백 라벨의 ' + (S.mismatch === 'name' ? '이름' : '등록번호') + '가 대상자와 달라요 — 수혈 보류!', 'warn');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      v.fields[k] = !v.fields[k]; fx('tap');
      if (v.fields[k]) toast('혈액백 라벨 대조 일치 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bt-btwo') {
      if (id !== 'verify') return;
      if (S.mismatch && !S.verify.found) {
        addErr('verify-miss', '혈액백 라벨 불일치를 확인하지 않고 2인 서명 — 수혈 전 모든 항목을 2인이 대조해야 합니다', 'verify-miss', 2);
        S.verify.found = true; fx('warn');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      S.verify.two = !S.verify.two; fx('tap');
      if (S.verify.two) toast('의료인 2인 확인 서명 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bt-verify-done') {
      if (id !== 'verify' || S.mismatch || !verifyReady()) return;
      completeStep('수혈 전 혈액·동의서 2인 대조 완료'); return;
    }
    if (act === 'bt-verify-hold') {
      if (id !== 'verify' || !S.mismatch || !verifyReady()) return;
      S.verify.held = true;
      completeStep('혈액백 라벨 불일치 확인 — 수혈 보류 후 2인 재확인 완료'); return;
    }
    /* ── 3/11 대상자 확인·병력·설명 ── */
    if (act === 'bt-cq') {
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
    if (act === 'bt-cmatch') {
      if (id !== 'check') return;
      var mk = el.getAttribute('data-k'); S.check.matched[mk] = !S.check.matched[mk]; fx('tap');
      if (S.check.matched[mk]) toast('입원팔찌 ↔ 혈액백 ↔ EMR 대조 일치 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bt-chist') {
      if (id !== 'check') return;
      var hk = el.getAttribute('data-k');
      if (hk === 'past') S.check.past = !S.check.past; else S.check.side = !S.check.side;
      fx('tap');
      if ((hk === 'past' && S.check.past) || (hk === 'side' && S.check.side)) toast(hk === 'past' ? '과거 수혈 경험 확인 ✓' : '과거 수혈 부작용 경험 없음 확인 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bt-cexplain') {
      if (id !== 'check') return;
      S.check.explained = !S.check.explained; fx('tap');
      if (S.check.explained) toast('수혈 목적·절차·부작용 증상 설명 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bt-check-done') {
      if (id !== 'check') return;
      if (S.hyg.count < 1) { addErr('hygiene', '환자 접촉 전 손위생을 먼저 수행하세요', 'check-hyg', 2); return; }
      if (!checkReady()) return;
      completeStep('손위생·대상자 확인·병력 확인·설명 완료'); return;
    }
    /* ── 4/11 기저 활력징후 ── */
    if (act === 'bt-vmeasure') {
      if (id !== 'baseline') return;
      var vk = el.getAttribute('data-k'); var vi = S.base[vk]; if (!vi || vi.st !== 'idle') return;
      vi.st = 'measuring'; vi.t = 0; fx('tap');
      toast(({ bt: '체온(BT)', hr: '맥박(PR)', rr: '호흡(RR)', bp: '혈압(BP)' }[vk]) + ' 측정 중…', 'info');
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'bt-base-skip') {
      if (id !== 'baseline') return;
      addErr('base-skip', '수혈 전 기저 활력징후를 측정하지 않고 진행했어요 — 기준값이 없으면 수혈 반응을 비교할 수 없습니다', 'base-skip', 2);
      paintOverlay(); return;
    }
    /* ── 5/11 0.9% NS 라인 ── */
    if (act === 'bt-fluid') {
      if (id !== 'line' || S.line.sub !== 'choose') return;
      var fk = el.getAttribute('data-k');
      if (fk === 'ns') { S.line.fluid = 'ns'; S.line.sub = 'swab'; fx('tap'); toast('0.9% 생리식염수 선택 ✓ — 수혈에는 0.9% NS만 사용합니다', 'ok'); paintOverlay(); instRefresh(); }
      else if (fk === 'dw') addErr('fluid-dw', '5% 포도당액은 적혈구 용혈을 일으켜요 — 수혈 라인은 0.9% 생리식염수만 사용합니다', 'fluid-dw', 2);
      else if (fk === 'lactate') addErr('fluid-lact', '하트만 용액은 칼슘으로 혈액 응고를 일으킬 수 있어요 — 0.9% 생리식염수만 사용합니다', 'fluid-lact', 2);
      return;
    }
    if (act === 'bt-line-swab') {
      if (id !== 'line' || S.line.sub !== 'swab') return;
      if (S.armed !== 'swab') { toast('트레이에서 소독솜을 먼저 고르세요', 'info'); return; }
      S.line.swab = true; S.line.sub = 'clamp'; S.armed = null; fx('swab');
      toast('3-way 보호덮개 열고 연결부위 소독 ✓', 'ok');
      paintTray(); paintOverlay(); instRefresh(); return;
    }
    if (act === 'bt-line-clamp') {
      if (id !== 'line' || S.line.sub !== 'clamp') return;
      S.line.clampLocked = true; S.line.sub = 'spike'; fx('click_sharp');
      toast('수혈세트 조절기(clamp) 완전히 잠금 ✓', 'ok');
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'bt-line-spike') {
      if (id !== 'line' || S.line.sub !== 'spike') return;
      S.line.spiked = true; S.line.sub = 'squeeze'; fx('snap');
      toast('스파이크를 0.9% NS 백에 연결 ✓ — 필터 챔버를 2/3~3/4 채우세요', 'ok');
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'bt-squeeze') { return; }
    if (act === 'bt-line-prime') {
      if (id !== 'line' || S.line.sub !== 'prime') return;
      S.line.sub = 'priming'; S.line.priming = true; S.line.primeT = 0; S.line._fx = 0; fx('tap');
      toast('클램프를 열고 공기를 빼는 중…', 'info');
      paintOverlay(); instRefresh(); return;
    }
    /* ── 6/11 혈액백 연결·라인 개통 ── */
    if (act === 'bt-catheter') {
      if (id !== 'connect') return;
      var ck = el.getAttribute('data-k');
      if (ck === '18g') { S.conn.catheter = '18g'; fx('tap'); toast('18G 굵은 카테터 확인 ✓ — 수혈은 18~20G 카테터로 시행합니다', 'ok'); paintScene(); }
      else { S.conn.catheter = 'bad'; addErr('catheter', '수혈은 18~20G 굵은 카테터로 시행해요 — 24G는 혈류량이 부족해 용혈·막힘 위험이 있어요', 'catheter', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bt-clamp') {
      if (id !== 'connect') return;
      var clk = el.getAttribute('data-k'), cn = S.conn;
      if (clk === 'ns') cn.nsClamp = cn.nsClamp === 'open' ? 'closed' : 'open';
      if (clk === 'blood') cn.bloodClamp = cn.bloodClamp === 'closed' ? 'open' : 'closed';
      if (clk === '3way') cn.threeway = cn.threeway === 'ns' ? 'blood' : 'ns';
      fx('click_sharp');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bt-conn-done') {
      if (id !== 'connect') return;
      var c2 = S.conn; if (!c2.catheter || !c2.spiked) return;
      var bad = false;
      if (c2.threeway !== 'blood') { addErr('threeway', '3-way를 혈액 쪽으로 돌리지 않으면 다른 수액이 함께 들어가요', 'conn-threeway', 2); bad = true; }
      if (c2.nsClamp !== 'closed') { addErr('nsclamp', 'NS 클램프를 잠그지 않으면 생리식염수가 함께 주입돼요', 'conn-ns', 2); bad = true; }
      if (c2.bloodClamp !== 'open') { addErr('bloodclamp', '혈액 클램프를 열어야 수혈이 시작돼요 — 혈액 클램프를 여세요', 'conn-blood', 2); bad = true; }
      if (bad) { paintOverlay(); instRefresh(); return; }
      completeStep('혈액백 연결·정맥 라인 개통 완료 — NS 잠금 · 혈액 개방 · 3-way 혈액'); return;
    }
    /* ── 7/11 수혈 시작·초기 속도 ── */
    if (act === 'bt-starttime') {
      if (id !== 'start') return;
      S.run.startRecorded = true; fx('tap');
      toast('수혈 시작 시각 ' + S.startTimeStr + ' 기록 ✓', 'ok');
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'bt-rate') {
      if (id !== 'start' && id !== 'judge') return;
      if (id === 'judge' && (!S.judge.checked || S.reaction)) return;
      var dk = Number(el.getAttribute('data-k'));
      S.rate = clamp(S.rate + dk, 0, RATE_MAX); fx('tap');
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'bt-startgo') {
      if (id !== 'start') return;
      if (!S.run.startRecorded) { toast('먼저 수혈 시작 시각을 기록하세요', 'info'); return; }
      if (S.rate > RATE_HI) { addErr('rate-fast', '처음부터 급속 주입! 첫 15분은 15~20 gtt/min으로 천천히 시작해야 급성 수혈 부작용을 조기 발견할 수 있어요', 'rate-init', 2); return; }
      if (S.rate < RATE_LO) { addErr('rate-slow', '첫 15분 속도가 너무 느려요 — 15~20 gtt/min으로 맞추세요', 'rate-slow', 2); return; }
      S.run.started = true;
      completeStep('수혈 시작 — 첫 15분 15~20 gtt/min (' + S.rate + ' gtt/min) 저속 주입'); return;
    }
    /* ── 8/11 초기 15분 관찰 ── */
    if (act === 'bt-obs-start') {
      if (id !== 'observe15' || S.obs15.sub !== 'ready') return;
      S.obs15.sub = 'obs'; S.obs15.t = 0; S.obs15._said = false; fx('tap');
      toast('15분간 주의 깊게 관찰하세요…', 'info');
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'bt-obs-vs') {
      if (id !== 'observe15' || S.obs15.sub !== 'vs') return;
      S.obs15.sub = 'measuring'; S.obs15.mt = 0; fx('tap');
      toast('15분 후 활력징후 재측정 시작…', 'info');
      paintOverlay(); instRefresh(); return;
    }
    /* ── 9/11 부작용 판단 ── */
    if (act === 'bt-sxchip') {
      if (id !== 'judge' || S.judge.checked) return;
      var sk = el.getAttribute('data-k'); S.judge.sel[sk] = !S.judge.sel[sk]; fx('tap');
      paintOverlay(); return;
    }
    if (act === 'bt-judge-check') {
      if (id !== 'judge' || S.judge.checked) return;
      var sel = SX_ORDER.filter(function (k2) { return S.judge.sel[k2]; });
      var req = S.reaction ? S.reaction.sxs.slice() : ['none'];
      var same = sel.length === req.length && sel.every(function (k3) { return req.indexOf(k3) >= 0; });
      if (!same) {
        S.judge.wrongN = (S.judge.wrongN || 0) + 1;
        if (S.judge.wrongN === 1) addErr('judge', '관찰한 증상과 판단이 달라요 — 15분 관찰에서 확인한 증상을 다시 고르세요', 'judge', 2);
        else toast('아직 판단이 달라요 — 관찰한 증상을 다시 확인하세요', 'info');
        paintOverlay(); return;
      }
      S.judge.checked = true; fx('ok');
      toast(S.reaction ? '판단 완료 ✓ — 급성 수혈 반응이 의심됩니다' : '판단 완료 ✓ — 이상 반응 없음', 'ok');
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'bt-judge-stop') {
      if (id !== 'judge' || !S.judge.checked || !S.reaction || S.judge.stopped) return;
      S.judge.stopped = true; S.judge.decided = true; fx('click_sharp');
      toast('수혈 즉시 중단 ✓ — 0.9% NS 유지 라인으로 전환. 의사에게 보고하세요', 'ok');
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'bt-judge-continue') {
      if (id !== 'judge' || !S.judge.checked || !S.reaction || S.judge.stopped) return;
      addErr('react-continue', '급성 수혈 반응이 의심돼요 — 계속 수혈하면 안 됩니다. 즉시 중단하고 0.9% NS로 유지하며 보고하세요', 'react-continue', 2);
      return;
    }
    if (act === 'bt-judge-goup') {
      if (id !== 'judge' || !S.judge.checked || S.reaction) return;
      if (Math.abs(S.rate - S.maintenance) <= 2) {
        S.judge.decided = true;
        completeStep('이상 반응 없음 — 처방 유지 속도 ' + S.maintenance + ' gtt/min으로 증속 후 계속 관찰');
      } else {
        toast('처방 유지 속도는 ' + S.maintenance + ' gtt/min이에요 — 지금 ' + S.rate + ' gtt/min', 'info');
      }
      return;
    }
    if (act === 'bt-judge-holdlow') {
      if (id !== 'judge' || !S.judge.checked || S.reaction) return;
      addErr('no-increase', '첫 15분 이후에는 처방 유지 속도로 증속해요 — 계속 저속으로 두면 수혈 시간이 길어집니다', 'no-increase', 2);
      return;
    }
    /* ── 10/11 수혈 종료·정리 ── */
    if (act === 'bt-fin-flush') {
      if (id !== 'end' || S.fin.flush) return;
      S.fin.flush = true; fx('tap');
      toast('0.9% NS로 라인 플러싱 ✓ — 혈액 잔여를 밀어냈어요', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bt-fin-vs') {
      if (id !== 'end' || S.fin.postVs || S.fin.postMeasuring) return;
      S.fin.postMeasuring = true; S.fin.postT = 0; fx('tap');
      toast('수혈 후 활력징후 측정 시작…', 'info');
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'bt-final-hyg') { if (id !== 'end') return; openHyg('final', 'gel'); return; }
    if (act === 'bt-open-record') { if (id !== 'end' && id !== 'recordstep') return; fx('tap'); openRecord(); return; }
    if (act === 'bt-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'bt-rec-check') {
      var ci = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.bt-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci] = !S.record.checks[ci]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.bt-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'bt-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.bt-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.bt-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'bt-rec-submit') {
      var doneN = S.record.checks.filter(Boolean).length;
      if (doneN < recordChecks().length || !S.record.resp) return;
      finish(); return;
    }
  }

  function dropAt(uv, key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'line') {
      if (key !== 'swab') return;
      S.armed = 'swab';
      if (S.line.sub === 'swab') handleAct('bt-line-swab', null);
      else { paintTray(); toast('소독솜을 골랐어요', 'info'); }
      return;
    }
    if (id === 'end') {
      var w = S.fin.waste; if (w.sorted[key]) return;
      var inLeft = uv.u < 0.50 && uv.v > 0.12;
      var inRight = uv.u >= 0.50 && uv.u < 0.96 && uv.v > 0.12;
      if (!inLeft && !inRight) { toast('폐기물함 위로 끌어다 놓으세요', 'info'); return; }
      var expectLeft = (key === 'pack');
      if ((expectLeft && inLeft) || (!expectLeft && inRight)) {
        w.sorted[key] = true; S.armed = null; fx('waste');
        toast(toolName(key) + ' → ' + (inLeft ? '일반 폐기물함' : '의료폐기물 전용 용기(혈액오염)') + ' ✓', 'ok');
        if (w.sorted.bloodset && w.sorted.swab && w.sorted.pack) {
          w.done = true;
          toast('분리배출 완료 — 마무리 손위생 후 간호기록지를 작성하세요', 'ok');
        }
        paintOverlay(); paintTray(); paintCta(); instRefresh();
      } else {
        addErr('waste', expectLeft ? '포장재(봉지)는 일반 폐기물함에 버리세요' : (key === 'bloodset' ? '혈액백·수혈세트는 혈액오염 의료폐기물 전용 용기에 버리세요' : '소독솜·알코올 솜은 의료폐기물 전용 용기에 버리세요'), 'waste-' + key, 2);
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
    var v = S.verify, c = S.check, l = S.line, cn = S.conn, o = S.obs15, j = S.judge, f = S.fin;
    return {
      engine: 'btsim2', version: VERSION, id: 7, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, vitals: S.vitals, bloodType: S.bloodType, caseId: S.caseId,
      reaction: S.reaction ? { has: true, sxs: S.reaction.sxs.slice(), rec: S.reaction.rec, say: S.reaction.say } : { has: false, sxs: [], rec: null, say: null },
      mismatch: S.mismatch || null, emr: S.emr, rxText: S.rxText,
      vol: S.vol, hours: S.hours, startTime: S.startTimeStr, endTime: S.endTimeStr, maintenance: S.maintenance, rate: S.rate,
      bloodName: S.bloodName, bloodReg: S.bloodReg, bloodBagId: S.bloodBagId, expiry: S.expiry, records: S.record.note,
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hyg.count > 0, count: S.hyg.count, open: hyAct.open, phase: hyAct.phase, step: hyAct.step, prog: hyAct.prog, moved: hyAct.moved || 0, need: hyAct.need || 0, method: hyAct.method || S.hyg.method || null, mode: S._hygMode || null },
      hyg3: { done: !!S.hyg3.done },
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      verify: { consent: !!v.consent, fields: Object.assign({}, v.fields), two: !!v.two, found: !!v.found, held: !!v.held, ready: verifyReady() },
      check: { openQ: c.openQ, matched: Object.assign({}, c.matched), past: !!c.past, side: !!c.side, explained: !!c.explained, ready: checkReady() },
      base: { bt: S.base.bt.st, hr: S.base.hr.st, rr: S.base.rr.st, bp: S.base.bp.st, done: !!S.base.done, measured: ['bt', 'hr', 'rr', 'bp'].filter(function (k) { return S.base[k].st === 'done'; }).length },
      line: { sub: l.sub, fluid: l.fluid, swab: !!l.swab, clampLocked: !!l.clampLocked, spiked: !!l.spiked, level: Math.round((l.level || 0) * 1000) / 1000, squeezing: !!l.squeezing, priming: !!l.priming, primeT: Math.round((l.primeT || 0) * 100) / 100, primed: !!l.primed },
      conn: { catheter: cn.catheter, spiked: !!cn.spiked, nsClamp: cn.nsClamp, bloodClamp: cn.bloodClamp, threeway: cn.threeway, bagX: Math.round(cn.bagX), bagY: Math.round(cn.bagY) },
      run: { startRecorded: !!S.run.startRecorded, started: !!S.run.started },
      obs15: { sub: o.sub, t: Math.round((o.t || 0) * 100) / 100, mt: Math.round((o.mt || 0) * 100) / 100, observed: !!o.observed, mid: !!o.mid, midVs: S.midVs ? Object.assign({}, S.midVs) : null },
      judge: { sel: Object.assign({}, j.sel), checked: !!j.checked, hold: Math.round((j.hold || 0) * 100) / 100, holding: !!j.holding, reported: !!j.reported, decided: !!j.decided, stopped: !!j.stopped, wrongN: j.wrongN || 0, required: S.reaction ? S.reaction.sxs.slice() : ['none'] },
      fin: { flush: !!f.flush, postVs: !!f.postVs, postMeasuring: !!f.postMeasuring, postT: Math.round((f.postT || 0) * 100) / 100, postVsVals: S.postVs ? Object.assign({}, S.postVs) : null, waste: { sorted: Object.assign({}, f.waste.sorted), done: !!f.waste.done } },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      compact: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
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
    S.verify = newVerify(); S.check = newCheck(); S.base = newBase(); S.line = newLine(); S.conn = newConn();
    S.obs15 = newObs15(); S.judge = newJudge(); S.fin = newFin(); S.record = newRecord();
    S.rate = S.maintenance; S.run = { startRecorded: false, started: false };
    S.midVs = null; S.postVs = null;
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < 14) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    enterStep(i);
    if (i >= 2) {
      S.verify.consent = true; S.verify.fields = { name: true, abo: true, cross: true, id: true, irr: true, gross: true }; S.verify.two = true; S.verify.found = !!S.mismatch; S.verify.held = !!S.mismatch;
    }
    if (i >= 3) {
      S.hyg.count = 1; S.check = { openQ: 'open', matched: { name: true, reg: true, blood: true }, past: true, side: true, explained: true };
    }
    if (i >= 4) { S.base = { bt: { st: 'done', t: MEASURE_T }, hr: { st: 'done', t: MEASURE_T }, rr: { st: 'done', t: MEASURE_T }, bp: { st: 'done', t: MEASURE_T }, done: true }; }
    if (i >= 5) { S.line = { sub: 'done', fluid: 'ns', swab: true, clampLocked: true, spiked: true, level: CH_MID, squeezing: false, priming: false, primeT: PRIME_T, primed: true }; }
    if (i >= 6) { S.conn = { catheter: '18g', spiked: true, nsClamp: 'closed', bloodClamp: 'open', threeway: 'blood', bagX: BAG_ON.x, bagY: BAG_ON.y, bagDone: true }; }
    if (i >= 7) { S.run = { startRecorded: true, started: true }; S.rate = 18; }
    if (i >= 8) {
      S.midVs = computeMidVs();
      S.obs15 = { sub: 'done', t: OBSERVE_TIME, observed: true, measuring: false, mt: MID_MEASURE_T, mid: true };
    }
    if (i >= 9) {
      var req9 = S.reaction ? S.reaction.sxs.slice() : ['none']; var sel9 = {}; req9.forEach(function (k) { sel9[k] = true; });
      S.judge = { sel: sel9, checked: true, hold: 0, holding: false, reported: !!S.reaction, decided: true, stopped: !!S.reaction, wrongN: 0 };
      if (!S.reaction) S.rate = S.maintenance;
    }
    if (i >= 10) {
      S.postVs = computePostVs();
      S.fin = { flush: true, postVs: true, postMeasuring: false, postT: POST_MEASURE_T, waste: { sorted: { bloodset: true, swab: true, pack: true }, done: true } };
      S.hyg3.done = true;
    }
    paintAll();
  }

  window.NS_BTSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 7; } catch (e) { return true; }
    },
    active: function () { return !!M && !M.dead; },
    mount: mount, unmount: unmount,
    debugInfo: debugInfo, jump: jump,
    api: {
      state: function () { return S; },
      open: function (mode) { openHyg(mode || 'main', 'gel'); },
      finishToRecord: function () {
        if (!S || S.done) return;
        if (!S.reaction) S.rate = S.maintenance;
        S.hyg.count = Math.max(1, S.hyg.count);
        S.base = { bt: { st: 'done', t: MEASURE_T }, hr: { st: 'done', t: MEASURE_T }, rr: { st: 'done', t: MEASURE_T }, bp: { st: 'done', t: MEASURE_T }, done: true };
        S.line = { sub: 'done', fluid: 'ns', swab: true, clampLocked: true, spiked: true, level: CH_MID, squeezing: false, priming: false, primeT: PRIME_T, primed: true };
        S.conn = { catheter: '18g', spiked: true, nsClamp: 'closed', bloodClamp: 'open', threeway: 'blood', bagX: BAG_ON.x, bagY: BAG_ON.y, bagDone: true };
        S.run = { startRecorded: true, started: true };
        S.midVs = computeMidVs(); S.postVs = computePostVs();
        S.obs15 = { sub: 'done', t: OBSERVE_TIME, observed: true, measuring: false, mt: MID_MEASURE_T, mid: true };
        var req = S.reaction ? S.reaction.sxs.slice() : ['none']; var sel = {}; req.forEach(function (k) { sel[k] = true; });
        S.judge = { sel: sel, checked: true, hold: REPORT_HOLD, holding: false, reported: !!S.reaction, decided: true, stopped: !!S.reaction, wrongN: 0 };
        S.fin = { flush: true, postVs: true, postMeasuring: false, postT: POST_MEASURE_T, waste: { sorted: { bloodset: true, swab: true, pack: true }, done: true } };
        S.hyg3.done = true;
        S.record = newRecord();
        S.complete = null; S.armed = null; S.drag = null;
        paintAll();
        openRecord();
      }
    }
  };
})();
