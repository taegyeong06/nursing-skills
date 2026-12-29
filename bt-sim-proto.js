/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.50.0 — 07번 수혈요법 「2D 벡터 황금 엔진」(NS_BTSIM)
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
  var VERSION = '2.55.0';

  /* v2.50.0 — 전 술기 공용 효과음(NS_SFX) 래퍼: 미지원/차단 환경에서도 조용히 무시 */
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

  /* v2.55.0 — 직접 조작 2·3·4·9단계 상수 */
  var HOLD_DEFS = { bt: 0.9, rr: 0.9, spo2: 0.9, mag: 0.9, clamp: 0.7, prime: 0.9, midvs: 0.9, temp: 0.9, breath: 0.9, clampStop: 0.8, report: 3.0 };
  var SCRUB_NEED = { bag: 0.24, swab: 0.22 };
  var OBS_DEFS = [
    { k: 'temp', sxs: ['fever', 'chills'], hold: true, icon: '🌡', title: '체온·오한', sub: '1초 홀드' },
    { k: 'skin', sxs: ['urticaria'], hold: false, icon: '🩹', title: '피부 발진', sub: '눌러서 확인' },
    { k: 'breath', sxs: ['dyspnea'], hold: true, icon: '🫁', title: '호흡·가슴', sub: '1초 홀드' },
    { k: 'pain', sxs: ['backPain', 'nausea'], hold: false, icon: '🌀', title: '허리·오심', sub: '눌러서 확인' },
    { k: 'site', sxs: ['site'], hold: false, icon: '💉', title: '주사부위', sub: '눌러서 확인' }
  ];
  var OBS_POS = { temp: [355, 205], breath: [480, 315], skin: [480, 485], site: [350, 470], pain: [615, 330] };
  var CK_ZONES = { name: [515, 200], abo: [600, 380], cross: [595, 530], id: [740, 490] };
  var CK_POS = { open: [720, 90], hist: [900, 90], trapClosed: [460, 400], trapNameOnly: [900, 270], band: [880, 490] };
  /* v2.55.0 — 커프 → 상완(634,321): 좌측 팔 소매 끝·상완 위(종전 650,300은 베개/벽) · SpO₂ → 손끝(510,478): 손가락 위(종전 475,485는 시트). 요골맥박 버블(630,455)·흉곽 관찰 버블(500,300)과 겹침 0 유지 */
  var BS_POS = { axilla: [375, 345], chest: [500, 300], radial: [630, 455], finger: [510, 478], arm: [634, 321], consent: [900, 85], iv: [900, 268], trapConsent: [780, 85], trapIv: [780, 268] };
  var VF_POS = { solo: [365, 90], warm: [365, 270], bag: [545, 185], label: [700, 250], sign: [700, 460], chamber: [900, 115], mag: [900, 340], badge: [700, 90], pen: [900, 510] };
  var LN_POS = { spike: [568, 232], scrub: [760, 500] };
  var JG_POS = { clamp: [178, 300], ns: [168, 125] };

  var CH_LO = 0.66, CH_MID = 0.70, CH_HI = 0.80; /* 필터 챔버 2/3~3/4 */
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'check', tag: '대상자·혈액 확인' },
    { id: 'baseline', tag: '기저 활력징후·동의서' },
    { id: 'verify', tag: '수혈 전 최종 확인·세팅' },
    { id: 'line', tag: '0.9% NS 라인 연결·프라이밍' },
    { id: 'connect', tag: '혈액백 연결·정맥 라인 개통' },
    { id: 'start', tag: '수혈 시작·초기 속도 조절' },
    { id: 'observe15', tag: '초기 15분 관찰·V/S 재측정' },
    { id: 'judge', tag: '15분 경과 관찰·이상반응 대처' },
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
      case 'idband': return '<svg viewBox="0 0 48 48"><path d="M6 18 h36 v12 a4 4 0 0 1 -4 4 h-28 a4 4 0 0 1 -4 -4 z" ' + f('#ffffff') + o + '/><path d="M31 18 v16" stroke="#9fb8cc" stroke-width="2"/><path d="M11 24 v4 M14 24 v4 M17 24 v4 M20 24 v4 M23 24 v4" stroke="' + OUT + '" stroke-width="1.8"/><circle cx="37" cy="25" r="3" ' + f('#cfe5f8') + o + '/></svg>';
      case 'badge': return '<svg viewBox="0 0 48 48"><rect x="11" y="10" width="26" height="32" rx="4" ' + f('#ffffff') + o + '/><rect x="17" y="6" width="14" height="7" rx="2" ' + f('#9fd0f5') + o + '/><circle cx="24" cy="21" r="4" ' + f('#cfe5f8') + o + '/><path d="M17 32 h14 M19 36 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'pen': return '<svg viewBox="0 0 48 48"><path d="M12 36 l3 -9 l16 -16 l6 6 l-16 16 z" ' + f('#ffe9cc') + o + '/><path d="M30 12 l6 6" ' + o + '/><path d="M12 36 l2 -6 l4 4 z" ' + f('#17364d') + o + '/></svg>';
      case 'spo2': return '<svg viewBox="0 0 48 48"><rect x="10" y="17" width="28" height="17" rx="6" ' + f('#cfe5f8') + o + '/><rect x="18" y="12" width="12" height="8" rx="3" ' + f('#9fd0f5') + o + '/><circle cx="19" cy="26" r="2.4" ' + f('#d8435f') + ' stroke="none"/><path d="M17 38 c4 3 10 3 14 0" fill="none" ' + o + '/></svg>';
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

  function newVerify() { return { badge: false, signed: false, scrub: 0, gross: false, level: 0, squeezing: false, chamber: false, trapSolo: false, trapWarm: false, held: false }; }

  function newCheck() { return { openAsk: false, hist: false, matched: { name: false, abo: false, cross: false, id: false }, mismatchFound: false, trapClosed: false, trapNameOnly: false, held: false }; }

  function newBase() { return { bt: 'idle', pr: 'idle', rr: 'idle', bp: 'idle', spo2: 'idle', cuffVal: 0, cuffSet: false, cuffOk: false, consent: false, iv: false, trapConsent: false, trapIv: false, done: false }; }

  function newLine() { return { sub: 'clamp', fluid: '', clampLocked: false, spiked: false, scrub: 0, swab: false, primed: false }; }

  function newConn() { return { catheter: '', spiked: false, nsClamp: 'open', bloodClamp: 'closed', threeway: 'ns', bagX: 500, bagY: 440, bagDone: false }; }

  function newObs15() { return { sub: 'ready', t: 0, observed: false, measuring: false, mt: 0, mid: false }; }

  function newJudge() { return { obs: {}, found: {}, obsDone: false, hasSign: false, stopped: false, swapped: false, reported: false, decided: false, wrongN: 0 }; }

  function newFin() { return { flush: false, postVs: false, postMeasuring: false, postT: 0, waste: { sorted: { bloodset: false, swab: false, pack: false }, done: false } }; }

  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }

  function recordChecks() {
    return [
      '수혈 처방과 서명된 수혈 동의서를 확인하고 손위생을 수행했다',
      '대상자에게 개방형으로 이름을 확인하고 입원팔찌·혈액백·검사지를 대조(이름·등록번호·혈액형·교차시험·고유번호·유효기간)했으며 과거 수혈·부작용 경험을 확인했다',
      '수혈 전 기저 활력징후(BT·PR·RR·BP·SpO₂)를 직접 측정하고 정맥로 개통성을 확인했다',
      '의료인 2인이 혈액백 라벨과 성상을 최종 대조하고 서명했으며 Y자 수혈세트 필터 챔버를 2/3~3/4 채웠다',
      '0.9% 생리식염수만 사용해 3-way를 소독하고 조절기를 잠근 뒤 연결·프라이밍해 공기를 완전히 제거했다',
      '18~20G 굵은 카테터를 확인하고 혈액백을 연결해 3-way·클램프를 혈액 쪽으로 돌렸다',
      '수혈 시작 시각을 기록하고 첫 15분간 15~20 gtt/min으로 저속 주입했다',
      '첫 15분간 주의 깊게 관찰하고 활력징후를 재측정했으며, 부작용 시 즉시 중단·0.9% NS 유지·보고, 이상 없으면 처방 유지 속도로 증속했다',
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
      check: newCheck(), base: newBase(), verify: newVerify(), line: newLine(), conn: newConn(),
      rate: maintenance, rateDrag: null,
      run: { startRecorded: false, started: false },
      obs15: newObs15(), midVs: null, postVs: null,
      judge: newJudge(), fin: newFin(),
      record: newRecord(),
      hold: null, holdP: {},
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

  function axillaScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + vsimg('bed_axilla.webp', 0, 0, 990, 605); }

  function lineScene2() {
    var l = S.line;
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>';
    if (l.spiked) {
      h += '<g id="bt-nsbag2"><rect x="118" y="86" width="112" height="172" rx="18" fill="#eaf6ff" stroke="' + OUT + '" stroke-width="3.5"/>' +
        '<rect x="126" y="106" width="96" height="70" rx="10" fill="#ffffff" stroke="#9fc0dc" stroke-width="2"/>' +
        '<text x="174" y="134" text-anchor="middle" font-size="14" font-weight="900" fill="#1f5f9e">0.9% NS</text>' +
        '<text x="174" y="154" text-anchor="middle" font-size="10" font-weight="800" fill="#5b7a90">500 mL</text>' +
        '<rect x="132" y="188" width="84" height="54" rx="10" fill="#bfe0f6" opacity=".7"/>' +
        '<path d="M174 86 v-22 M150 86 v-12 M198 86 v-12" stroke="' + OUT + '" stroke-width="3" fill="none"/>' +
        '<path d="M174 258 v38 C 174 320 360 290 505 248" stroke="' + OUT + '" stroke-width="5" fill="none"/>' +
        '<path d="M174 258 v38 C 174 320 360 290 505 248" stroke="#cfe5f8" stroke-width="2.4" fill="none"/></g>';
    }
    h += btimg('y_set.webp', 520, 230, 270, 400, true);
    if (l.primed) h += '<ellipse cx="617" cy="407" rx="15.5" ry="27" transform="rotate(-25 617 407)" fill="#bfe0f6" opacity=".85"/>';
    return h;
  }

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
    if (i >= 1) return S.hyg.count > 0;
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
    if (step === 'check') {
      var c = S.check;
      if (S.hyg.count < 1) return '먼저 손위생을 수행하세요 — 상단 [손소독제] 또는 [물과 비누]로 6단계 문지르기!';
      if (S.mismatch && c.mismatchFound) return '⚠ 라벨 불일치 발견 — [수혈 보류 · 2인 재확인 요청]을 눌러 수혈을 시작하지 마세요.';
      if (!c.openAsk) return '대상자에게 개방형으로 성함을 확인하세요 — 무대의 [성함 확인] 핫스팟(폐쇄형 질문은 −2).';
      var m = ['name', 'abo', 'cross', 'id'].filter(function (k) { return c.matched[k]; }).length;
      if (m < 4) return '입원팔찌를 끌어 혈액백·검사지 4곳에 대조하세요 (' + m + '/4) — 이름·등록번호 / 혈액형 / 교차검사 / 고유번호·유효기간.';
      if (!c.hist) return '과거 수혈·부작용 경험을 확인하고 수혈의 목적·부작용 증상을 설명하세요.';
      if (S.mismatch) return '⚠ 불일치 확인 완료 — [수혈 보류 · 2인 재확인 요청]을 누르세요.';
      return '대상자·혈액 대조 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'baseline') {
      var b = S.base;
      if (!b.consent) return '수혈 동의서(서명)를 확인하세요 — 무대의 [동의서 확인] 핫스팟.';
      if (!b.iv) return '정맥로 개통성(부종·발적·저항 없음)을 확인하세요 — [정맥로 개통성] 핫스팟.';
      var got = ['bt', 'pr', 'rr', 'bp', 'spo2'].filter(function (k) { return b[k] === 'done'; }).length;
      if (got < 5) return '수혈 전 기저 활력징후를 직접 측정하세요 (' + got + '/5) — 트레이의 체온계·커프·SpO₂ 센서를 부위로 끌어다 놓고, 홀드·슬라이더로 측정!';
      return '기저 활력징후·동의서·정맥로 확인 완료.';
    }
    if (step === 'verify') {
      var v = S.verify;
      if (!v.badge) return '간호사 2인 확인 배지를 혈액백 라벨로 끌어다 놓아 2인 대조를 확인하세요.';
      if (!v.signed) return '서명펜을 확인 서명란으로 끌어다 놓아 2인 확인에 서명하세요.';
      if (!v.gross) {
        if ((v.scrub || 0) < SCRUB_NEED.bag) return '혈액백(무대 점선 구역)을 손가락으로 문질러 용혈·응고·변색·공기방울을 육안 점검하세요 — 문지르기 ' + Math.round(clamp((v.scrub || 0) / SCRUB_NEED.bag, 0, 1) * 100) + '%';
        return '혈액백 육안 점검 완료 — [돋보기 확인]을 1초간 눌러 최종 확인하세요.';
      }
      if (!v.chamber) return 'Y자 수혈세트 필터 챔버(무대 오른쪽)를 누르고 있어 2/3~3/4(66~80%) 채우세요 — 지금 ' + Math.round((v.level || 0) * 100) + '%.';
      return '수혈 전 최종 확인·세팅 완료 — [수혈 전 최종 확인 완료 →]를 누르세요.';
    }
    if (step === 'line') {
      var l = S.line;
      if (l.sub === 'clamp') return '수혈세트 조절기(clamp)를 완전히 잠그세요 — 카드의 [조절기 완전히 잠그기]를 0.7초간 누르고 있기.';
      if (l.sub === 'spike') return '트레이에서 0.9% 생리식염수 백을 골라 Y자 세트 스파이크(점선 원)로 끌어다 연결하세요 — 5% DW·하트만은 −2!';
      if (l.sub === 'swab') return '무대의 3-way 연결부위(점선 구역)를 손가락으로 문질러 소독솜으로 소독하세요 — ' + Math.round(clamp((l.scrub || 0) / SCRUB_NEED.swab, 0, 1) * 100) + '%';
      if (l.sub === 'prime') return '클램프를 열고 공기를 완전히 빼세요 — 카드의 [클램프 열고 공기 빼기]를 1초간 누르고 있기.';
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
      if (o.sub === 'vs') return '15분 경과 — [15분 후 활력징후 재측정]을 1초간 누르고 있어 다시 측정하세요.';
      return '15분 관찰·재측정 완료.';
    }
    if (step === 'judge') {
      var j = S.judge;
      if (!j.obsDone) {
        var n = OBS_DEFS.filter(function (d) { return j.obs[d.k]; }).length;
        return '무대의 대상자 5곳을 직접 확인하세요 (' + n + '/5) — 체온·호흡은 1초 홀드, 피부·허리·주사부위는 눌러서 확인.';
      }
      if (j.hasSign) {
        if (!j.stopped) return '⚠ 이상 반응이 관찰됐어요 — 무대의 [클램프 잠그기]를 1초간 눌러 즉시 수혈을 중단하세요.';
        if (!j.swapped) return '트레이의 0.9% 생리식염수 백을 무대의 [0.9% NS 교체] 구역으로 끌어다 놓으세요.';
        if (!j.reported) return '0.9% NS로 유지 선을 바꿨어요 — 카드의 [의사에게 보고]를 3초간 눌러 보고하세요.';
        return '부작용 대응 완료.';
      }
      return '이상 반응이 없습니다 — 처방 유지 속도(' + S.maintenance + ' gtt/min)로 증속하세요(현재 ' + S.rate + ').';
    }
    if (step === 'end') {
      var f = S.fin;
      if (!f.flush) return '0.9% NS로 라인을 플러싱하세요.';
      if (!f.postVs) return '수혈 후 활력징후를 측정하세요.';
      var n2 = ['bloodset', 'swab', 'pack'].filter(function (k) { return f.waste.sorted[k]; }).length;
      if (n2 < 3) return '폐기물을 알맞은 용기로 끌어다 버리세요 — 혈액백·수혈세트·소독솜은 의료폐기물(혈액오염), 포장재는 일반 폐기물!';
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

  function cmpRows() {
    var p = S.patient, mis = S.mismatch;
    return [
      { k: 'name', lb: '이름·등록번호', bag: S.bloodName + ' / ' + S.bloodReg, pat: p.name + ' / ' + p.regNo, bad: !!mis },
      { k: 'abo', lb: 'ABO/Rh 혈액형', bag: S.bloodType, pat: S.bloodType },
      { k: 'cross', lb: '교차적합시험', bag: '적합 (Major·Minor)', pat: '적합' },
      { k: 'id', lb: '고유번호·유효기간', bag: S.bloodBagId + ' · ' + S.expiry, pat: S.bloodBagId + ' · ' + S.expiry }
    ];
  }

  function checkCardHTML() {
    var p = S.patient, c = S.check, mis = S.mismatch, hyOk = S.hyg.count > 0;
    var rows = cmpRows();
    var h = '<div class="bt-card bt-dock bt-ckcard" id="bt-ckcard">' +
      '<div class="t">🩸 대상자·혈액 대조</div>' +
      '<div class="bt-ptline">' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ') · ' + esc(p.regNo) + ' · ' + esc(p.room) + '</div>';
    if (!hyOk) h += '<div class="bt-vitsub bt-warnline">먼저 손위생 6단계 문지름(상단 🧼 손소독제/물과 비누)을 수행하세요.</div>';
    rows.forEach(function (r) {
      var on = !!c.matched[r.k], bad = on && r.k === 'name' && mis && c.mismatchFound;
      h += '<div class="bt-cmrow' + (on ? (bad ? ' bad' : ' on') : '') + '" id="bt-cm-' + r.k + '"><span class="lb">' + esc(r.lb) + '</span><b class="st">' +
        (on ? (bad ? '⚠ 불일치' : '일치 ✓') : '대조 전') + '</b></div>';
    });
    h += '<div class="bt-cmrow' + (c.openAsk ? ' on' : '') + '"><span class="lb">개방형 성함 확인</span><b class="st">' + (c.openAsk ? '확인 ✓' : '전') + '</b></div>';
    h += '<div class="bt-cmrow' + (c.hist ? ' on' : '') + '"><span class="lb">과거 수혈·부작용 경험 · 설명</span><b class="st">' + (c.hist ? '확인 ✓' : '전') + '</b></div>';
    h += '<div class="note">입원팔찌(무대 오른쪽)를 끌어 혈액백 라벨·검사지 4곳에 대조 · 이름만 부름·폐쇄형 질문은 −2</div></div>';
    return h;
  }

  function bpSliderHTML() {
    var b = S.base, v = S.vitals;
    var lo = v.sys + 20, hi = v.sys + 40, max = 220;
    var zl = lo / max * 100, zh = hi / max * 100;
    var val = b.cuffVal || 0;
    return '<div class="bt-vslider" id="bt-cuffslider">' +
      '<div class="bt-vshd"><span>커프 팽창 압력</span><b><span id="bt-cuffval">' + val + '</span> mmHg</b></div>' +
      '<div class="bt-vtrack" id="bt-cufftrack" data-sl="cuff"><span class="bt-vfill" id="bt-cufffill" style="width:' + (val / max * 100).toFixed(1) + '%;"></span><span class="bt-vzone" style="left:' + zl.toFixed(1) + '%;width:' + (zh - zl).toFixed(1) + '%;"></span><button type="button" class="bt-vknob" id="bt-cuffknob" style="left:' + (val / max * 100).toFixed(1) + '%;" aria-label="커프 압력 조절"></button></div>' +
      '<div class="bt-vticks"><span>0</span><span>목표 ' + lo + '~' + hi + ' mmHg</span><span>' + max + '</span></div></div>';
  }
  function verifyCardHTML() {
    var v = S.verify;
    var pct = Math.round(clamp((v.scrub || 0) / SCRUB_NEED.bag, 0, 1) * 100);
    var h = '<div class="bt-card bt-dock bt-vfcard" id="bt-vfcard">' +
      '<div class="t">🧾 수혈 전 최종 2인 확인 · 세팅</div>' +
      '<div class="bt-vitsub">2인 대조·서명 → 혈액백 성상 → 필터 챔버 2/3~3/4</div>' +
      '<div class="bt-cmrow' + (v.badge ? ' on' : '') + '"><span class="lb">① 2인 대조 (배지 → 라벨)</span><b class="st">' + (v.badge ? '완료 ✓' : '전') + '</b></div>' +
      '<div class="bt-cmrow' + (v.signed ? ' on' : '') + '"><span class="lb">② 2인 확인 서명 (펜 → 서명란)</span><b class="st">' + (v.signed ? '완료 ✓' : '전') + '</b></div>' +
      '<div class="bt-cmrow' + (v.gross ? ' on' : '') + '"><span class="lb">③ 혈액백 성상 (문지름→돋보기)</span><b class="st">' + (v.gross ? '완료 ✓' : (pct > 0 && !v.gross ? '문지름 ' + pct + '%' : '전')) + '</b></div>' +
      '<div class="bt-cmrow' + (v.chamber ? ' on' : '') + '"><span class="lb">④ 필터 챔버 2/3~3/4</span><b class="st">' + (v.chamber ? '완료 ✓' : Math.round((v.level || 0) * 100) + '%') + '</b></div>';
    if (v.badge && v.signed && (v.scrub || 0) >= SCRUB_NEED.bag && !v.gross) h += holdBtn('mag', '🔍 돋보기로 1초 확인', '용혈·응고·변색·공기방울 없음');
    if (v.gross && !v.chamber) h += '<div class="bt-vitsub">무대 오른쪽 <b>필터 챔버</b>를 누르고 있어 66~80%에서 떼세요 (지금 ' + Math.round((v.level || 0) * 100) + '%)</div>';
    h += '<div class="note">2인 대조·서명·성상 점검 후 챔버를 채웁니다 · 혼자 확인·전자레인지 가온은 −2</div></div>';
    return h;
  }

  function baseCardHTML() {
    var b = S.base, v = S.vitals;
    var defs = [
      { k: 'bt', lb: '체온(BT)', val: b.bt === 'done' ? fmt1(v.bt) + '℃' : '--.-℃', wait: '트레이 체온계→겨드랑이' },
      { k: 'pr', lb: '맥박(PR)', val: b.pr === 'done' ? v.hr + '회/분' : '--회', wait: '요골맥박 1초 홀드' },
      { k: 'rr', lb: '호흡(RR)', val: b.rr === 'done' ? v.rr + '회/분' : '--회', wait: '흉곽 관찰 1초 홀드' },
      { k: 'bp', lb: '혈압(BP)', val: b.bp === 'done' ? v.sys + '/' + v.dia + ' mmHg' : '--/--', wait: '트레이 커프→상완' },
      { k: 'spo2', lb: 'SpO₂', val: b.spo2 === 'done' ? (v.spo2 || 97) + '%' : '--%', wait: '트레이 센서→손끝' }
    ];
    var h = '<div class="bt-card bt-dock bt-bscard" id="bt-bscard">' +
      '<div class="t">🩺 기저 활력징후 · 동의서 확인</div>' +
      '<div class="bt-vitsub">수혈 직전 기준값 — 직접 측정(홀드·슬라이더)</div>';
    defs.forEach(function (d) {
      var done = b[d.k] === 'done';
      h += '<div class="bt-v3row' + (done ? ' done' : '') + '" data-vk="' + d.k + '"><span class="lb">' + d.lb + '</span><span class="vl">' + d.val + '</span>' + (done ? '<span class="ok">✓</span>' : '<span class="hint">' + esc(d.wait) + '</span>') + '</div>';
      if (d.k === 'bt' && b.bt === 'placed' && !done) h += holdBtn('bt', '🌡 체온계 지지 1초', '겨드랑이에 댄 채 누르고 있기');
      if (d.k === 'spo2' && b.spo2 === 'placed' && !done) h += holdBtn('spo2', '🫁 SpO₂ 1초 측정', '손끝 센서 유지');
      if (d.k === 'bp' && b.bp === 'placed' && !done) h += bpSliderHTML();
    });
    h += '<div class="bt-cmrow' + (b.consent ? ' on' : '') + '"><span class="lb">수혈 동의서(서명) 확인</span><b class="st">' + (b.consent ? '확인 ✓' : '전') + '</b></div>';
    h += '<div class="bt-cmrow' + (b.iv ? ' on' : '') + '"><span class="lb">정맥로 개통성 확인</span><b class="st">' + (b.iv ? '확인 ✓' : '전') + '</b></div>';
    h += '<div class="note">체온계·커프·SpO₂ 센서는 트레이에서 부위로 끌어다 놓으세요 · 커프는 목표 압력까지 팽창</div></div>';
    return h;
  }

  function lineCardHTML() {
    var l = S.line;
    function row(ok, tx) { return '<div class="bt-lrow' + (ok ? ' on' : '') + '"><span>' + (ok ? '✓ ' : '') + tx + '</span></div>'; }
    var swPct = Math.round(clamp((l.scrub || 0) / SCRUB_NEED.swab, 0, 1) * 100);
    var h = '<div class="bt-card bt-stepcard bt-linecard" id="bt-linecard">' +
      '<div class="t">💧 0.9% NS 라인 연결 · 프라이밍</div>' +
      row(l.clampLocked, '① 수혈세트 조절기(clamp) 완전히 잠금') +
      row(l.spiked, '② 0.9% 생리식염수 백 → Y자 스파이크 연결') +
      row(!!l.swab, '③ 3-way 보호덮개 열고 소독솜으로 문질러 소독' + (l.sub === 'swab' ? ' · ' + swPct + '%' : '')) +
      row(!!l.primed, '④ 클램프 열고 공기 빼기(프라이밍)');
    if (l.sub === 'clamp') h += holdBtn('clamp', '🔒 조절기 완전히 잠그기', '0.7초 홀드');
    if (l.sub === 'prime') h += holdBtn('prime', '💨 클램프 열고 공기 빼기', '1초 홀드 · 공기 완전 제거');
    h += '<div class="note">수혈 라인에는 0.9% NS만 사용 · 5% DW·하트만은 −2 · 필터 챔버는 2/3~3/4</div></div>';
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
    if (o.sub === 'vs') h += '<div class="bt-vitsub">' + (S.reaction ? '⚠ 이상 증상이 관찰됐어요 — ' : '특이 증상 없음 — ') + '15분 후 활력징후를 재측정하세요.</div>' + holdBtn('midvs', '15분 후 활력징후 재측정', '1초 홀드 · BT·PR·RR·BP');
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
    var h = '<div class="bt-card bt-dock right bt-jgcard" id="bt-jgcard">' +
      '<div class="t">⚠ 15분 경과 관찰 · 이상반응 대처</div>';
    if (S.midVs) {
      h += '<div class="bt-obsval"><span><small>BT</small>' + fmt1(S.midVs.bt) + '℃</span><span><small>PR</small>' + S.midVs.hr + '</span><span><small>RR</small>' + S.midVs.rr + '</span><span><small>BP</small>' + S.midVs.sys + '/' + S.midVs.dia + '</span></div>';
    }
    OBS_DEFS.forEach(function (d) {
      var seen = !!j.obs[d.k];
      var found = d.sxs.filter(function (s) { return j.found[s]; }).map(function (s) { return SX_NAMES[s] || s; });
      h += '<div class="bt-cmrow' + (seen ? (found.length ? ' bad' : ' on') : '') + '" data-ob="' + d.k + '"><span class="lb">' + d.icon + ' ' + d.title + '</span><b class="st">' + (seen ? (found.length ? '발견: ' + esc(found.join('·')) : '이상 없음') : '미확인') + '</b></div>';
    });
    if (!j.obsDone) {
      h += '<div class="note">무대의 대상자 5곳을 직접 확인하세요 · 🌡 체온·오한 / 🫁 호흡·가슴은 1초 홀드</div>';
    } else if (j.hasSign) {
      h += '<div class="bt-vitsub bt-warnline">급성 수혈 반응이 의심됩니다 — ① 즉시 중단(클램프 잠금) ② 0.9% NS 교체 ③ 의사 보고</div>';
      h += '<div class="bt-cmrow' + (j.stopped ? ' on' : '') + '"><span class="lb">① 즉시 수혈 중단 · 클램프 잠금</span><b class="st">' + (j.stopped ? '완료 ✓' : '무대에서') + '</b></div>';
      h += '<div class="bt-cmrow' + (j.swapped ? ' on' : '') + '"><span class="lb">② 0.9% NS 교체 (트레이 → 무대)</span><b class="st">' + (j.swapped ? '완료 ✓' : '전') + '</b></div>';
      if (j.stopped && j.swapped && !j.reported) h += holdBtn('report', '📞 의사에게 보고', '3초 홀드');
      if (!j.stopped) h += '<div class="bt-actrow"><button type="button" class="bt-cta alt bt-cardbtn bt-dangerbtn" data-act="bt-jg-continue">증속하여 계속 수혈한다</button></div>';
    } else {
      h += '<div class="bt-vitsub" style="margin-top:3px;">이상 반응이 없습니다 — 처방 유지 속도(' + S.maintenance + ' gtt/min)로 증속하세요.</div>' +
        rateBoxHTML({ hint: '처방 유지 ' + S.maintenance + ' gtt', zone: [Math.max(0, S.maintenance - 2), S.maintenance + 2], good: function (r) { return Math.abs(r - S.maintenance) <= 2; } }) +
        '<div class="bt-actrow">' +
          '<button type="button" class="bt-cta bt-cardbtn" data-act="bt-jg-goup">처방 유지 속도로 증속 · 계속 관찰</button>' +
          '<button type="button" class="bt-cta alt bt-cardbtn bt-dangerbtn" data-act="bt-jg-holdlow">그대로 저속 유지</button>' +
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

  /* ═══════════════════════════════════════════════════════════════
     v2.55.0 — 직접 조작 프리미티브 (핫스팟 버블 · 드래그 아이템 · 드롭존 · 문지름 · 홀드 · 슬라이더)
     ═══════════════════════════════════════════════════════════════ */
  function bubInner(icn, title, sub) { return '<span class="bt-bic">' + icn + '</span><span class="bt-blb"><b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>'; }
  function dhot(act, k, x, y, inner, cls, aria, hold) {
    var st = 'left:' + (x / FW * 100).toFixed(2) + '%;top:' + (y / FH * 100).toFixed(2) + '%;';
    var attrs = (act ? ' data-act="' + act + '"' : '') + (k != null ? ' data-k="' + k + '"' : '') + (hold ? ' data-hold="' + hold + '"' : '');
    return '<button type="button" class="bt-dhot ' + (cls || '') + '" style="' + st + '"' + attrs + ' aria-label="' + esc(aria || '') + '">' + inner + (hold ? '<span class="bt-hmini"><i id="bt-hm-' + hold + '"></i></span>' : '') + '</button>';
  }
  function ditem(k, x, y, inner, lb, cls) {
    var st = 'left:' + (x / FW * 100).toFixed(2) + '%;top:' + (y / FH * 100).toFixed(2) + '%;';
    return '<button type="button" class="bt-ditem ' + (cls || '') + '" style="' + st + '" data-drag="' + k + '">' + inner + '<span class="di-lb">' + esc(lb) + '</span></button>';
  }
  function dzone(x, y, r, inner, cls, attrs) {
    var st = 'left:' + ((x - r) / FW * 100).toFixed(2) + '%;top:' + ((y - r) / FH * 100).toFixed(2) + '%;width:' + (r * 2 / FW * 100).toFixed(2) + '%;height:' + (r * 2 / FH * 100).toFixed(2) + '%;';
    return '<button type="button" class="bt-dzone ' + (cls || '') + '" style="' + st + '"' + (attrs || '') + '>' + inner + '</button>';
  }
  function dscrub(kind, x, y, rx, ry, inner, cls) {
    var st = 'left:' + ((x - rx) / FW * 100).toFixed(2) + '%;top:' + ((y - ry) / FH * 100).toFixed(2) + '%;width:' + (rx * 2 / FW * 100).toFixed(2) + '%;height:' + (ry * 2 / FH * 100).toFixed(2) + '%;';
    return '<div class="bt-scrubzone ' + (cls || '') + '" id="bt-scrub-' + kind + '" data-scrub="' + kind + '" style="' + st + '">' + inner + '</div>';
  }
  function holdBtn(key, label, small) {
    return '<button type="button" class="bt-holdbtn" data-hold="' + key + '" id="bt-hb-' + key + '"><b>' + esc(label) + '</b>' + (small ? '<small>' + esc(small) + '</small>' : '') + '<span class="hbar"><i id="bt-hb-' + key + '-bar"></i></span></button>';
  }

  var YSPIKE = { x: 568, y: 232, r: 68 };

  var BAG_ON = { x: 566, y: 128 };

  function sceneForStep() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep') return cartScene();
    if (id === 'check') return verifyScene();
    if (id === 'baseline') return axillaScene();
    if (id === 'verify') return verifyScene();
    if (id === 'line') return lineScene2();
    if (id === 'connect') return connectScene();
    if (id === 'start') return infuseScene();
    if (id === 'observe15') return reactScene();
    if (id === 'judge') return reactScene();
    if (id === 'end') return wasteScene();
    if (id === 'recordstep') return (S.judge.stopped || S.judge.hasSign) ? reactScene() : infuseScene();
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
    } else if (id === 'check') {
      var c = S.check, hyOk = S.hyg.count > 0;
      h += checkCardHTML();
      if (hyOk) {
        if (!c.mismatchFound) {
          h += dhot('bt-ck-open', null, CK_POS.open[0], CK_POS.open[1], bubInner('🙋', '성함 확인', '개방형 질문'), 'bt-bub' + (c.openAsk ? ' on' : ''), '대상자에게 개방형으로 성함 확인');
          h += dhot('bt-ck-trap', 'closed', CK_POS.trapClosed[0], CK_POS.trapClosed[1], bubInner('🚫', '폐쇄형 질문', '"OOO 님 맞으세요?" −2'), 'bt-bub bt-bub-bad' + (c.trapClosed ? ' bad' : ''), '폐쇄형 질문으로 확인 — 함정');
          h += dhot('bt-ck-trap', 'nameonly', CK_POS.trapNameOnly[0], CK_POS.trapNameOnly[1], bubInner('🚫', '이름만 부름', '팔찌 대조 생략 −2'), 'bt-bub bt-bub-bad' + (c.trapNameOnly ? ' bad' : ''), '이름만 부르고 팔찌 대조 생략 — 함정');
          cmpRows().forEach(function (r) {
            var pz = CK_ZONES[r.k]; if (!pz) return;
            var on = !!c.matched[r.k];
            h += dzone(pz[0], pz[1], 58, '<span class="lbt">' + (on ? '✓ ' : '') + esc(r.lb) + '</span>', 'bt-ckz' + (on ? ' done' : ''), on ? '' : ' data-act="bt-ck-zone" data-k="' + r.k + '"');
          });
          h += ditem('band', CK_POS.band[0], CK_POS.band[1], ic('idband'), '입원팔찌', 'bt-di-band');
        } else { /* 불일치 상태는 카드·CTA·토스트로 표시(무대 상단 칩은 hist 핫스팟과 겹쳐 제거) */ }
        if (!c.mismatchFound) h += dhot('bt-ck-hist', null, CK_POS.hist[0], CK_POS.hist[1], bubInner('🗣', '과거력·설명', '수혈 경험·부작용'), 'bt-bub' + (c.hist ? ' on' : ''), '과거 수혈·부작용 경험 확인 및 설명');
        else h += dhot('bt-ck-hist', null, CK_POS.hist[0], CK_POS.hist[1], bubInner('🗣', '과거력·설명', '확인 ✓'), 'bt-bub' + (c.hist ? ' on' : ''), '과거 수혈·부작용 경험 확인 및 설명');
      }
    } else if (id === 'baseline') {
      var b = S.base;
      h += baseCardHTML();
      h += dzone(BS_POS.axilla[0], BS_POS.axilla[1], 58, '<span class="lbt">' + (b.bt !== 'idle' ? '✓ ' : '') + '체온계 → 겨드랑이</span>', 'bt-bsz' + (b.bt !== 'idle' ? ' done' : ''), b.bt === 'idle' ? ' data-act="bt-bs-zone" data-k="axilla"' : '');
      h += dzone(BS_POS.arm[0], BS_POS.arm[1], 58, '<span class="lbt">' + (b.bp !== 'idle' ? '✓ ' : '') + '커프 → 상완</span>', 'bt-bsz' + (b.bp !== 'idle' ? ' done' : ''), b.bp === 'idle' ? ' data-act="bt-bs-zone" data-k="arm"' : '');
      h += dzone(BS_POS.finger[0], BS_POS.finger[1], 58, '<span class="lbt">' + (b.spo2 !== 'idle' ? '✓ ' : '') + 'SpO₂ → 손끝</span>', 'bt-bsz' + (b.spo2 !== 'idle' ? ' done' : ''), b.spo2 === 'idle' ? ' data-act="bt-bs-zone" data-k="finger"' : '');
      if (b.rr !== 'done') h += dhot(null, null, BS_POS.chest[0], BS_POS.chest[1], bubInner('🫁', '흉곽 관찰', '1초 홀드'), 'bt-bub', '흉곽 상승·하강 1초 홀드', 'rr');
      else h += dhot(null, null, BS_POS.chest[0], BS_POS.chest[1], bubInner('🫁', '흉곽 관찰', '완료 ✓'), 'bt-bub on', '흉곽 관찰 완료');
      if (b.pr !== 'done') h += dhot(null, null, BS_POS.radial[0], BS_POS.radial[1], bubInner('💓', '요골맥박', '1초 홀드'), 'bt-bub', '요골동맥 촉지 1초 홀드', 'pr');
      else h += dhot(null, null, BS_POS.radial[0], BS_POS.radial[1], bubInner('💓', '요골맥박', '완료 ✓'), 'bt-bub on', '요골동맥 촉지 완료');
      h += dhot('bt-bs-consent', null, BS_POS.consent[0], BS_POS.consent[1], bubInner('📝', '동의서 확인', '서명된 수혈 동의서'), 'bt-bub' + (b.consent ? ' on' : ''), '수혈 동의서 확인');
      h += dhot('bt-bs-iv', null, BS_POS.iv[0], BS_POS.iv[1], bubInner('💧', '정맥로 개통성', '부종·발적·저항 없음'), 'bt-bub' + (b.iv ? ' on' : ''), '정맥로 개통성 확인');
      h += dhot('bt-bs-trap', 'consent', BS_POS.trapConsent[0], BS_POS.trapConsent[1], bubInner('🚫', '동의서 생략', '구두 동의만 −2'), 'bt-bub bt-bub-bad' + (b.trapConsent ? ' bad' : ''), '동의서 확인 생략 — 함정');
      h += dhot('bt-bs-trap', 'ivblind', BS_POS.trapIv[0], BS_POS.trapIv[1], bubInner('🚫', '개통성 생략', '바로 수혈 −2'), 'bt-bub bt-bub-bad' + (b.trapIv ? ' bad' : ''), '정맥로 개통성 확인 없이 진행 — 함정');
    } else if (id === 'verify') {
      var v = S.verify;
      h += verifyCardHTML();
      h += dscrub('bag', VF_POS.bag[0], VF_POS.bag[1], 86, 116, '<span id="bt-rubspan-bag">' + ((v.scrub || 0) >= SCRUB_NEED.bag ? '✓ 혈액백 육안 점검 완료' : '혈액백 문질러 육안 점검 ' + Math.round(clamp((v.scrub || 0) / SCRUB_NEED.bag, 0, 1) * 100) + '%') + '</span>', 'bt-bagzone' + ((v.scrub || 0) >= SCRUB_NEED.bag ? ' done' : ''));
      if (!v.badge) h += ditem('badge', VF_POS.badge[0], VF_POS.badge[1], ic('badge'), '2인 배지', 'bt-di-badge');
      if (!v.badge) h += dzone(VF_POS.label[0], VF_POS.label[1], 58, '<span class="lbt">혈액백 라벨 · 2인 대조</span>', 'bt-vfz', ' data-act="bt-vf-zone" data-k="label"');
      else h += dzone(VF_POS.label[0], VF_POS.label[1], 58, '<span class="lbt">✓ 2인 대조 완료</span>', 'bt-vfz done');
      if (!v.signed) h += ditem('pen', VF_POS.pen[0], VF_POS.pen[1], ic('pen'), '서명펜', 'bt-di-pen');
      if (!v.signed) h += dzone(VF_POS.sign[0], VF_POS.sign[1], 58, '<span class="lbt">2인 확인 서명란</span>', 'bt-vfz', ' data-act="bt-vf-zone" data-k="sign"');
      else h += dzone(VF_POS.sign[0], VF_POS.sign[1], 58, '<span class="lbt">✓ 2인 서명 완료</span>', 'bt-vfz done');
      var lvl = v.chamber ? 0.70 : (v.level || 0);
      h += '<button type="button" class="bt-chamberbtn' + (v.chamber ? ' done' : '') + (v.gross && !v.chamber ? ' ready' : '') + '" id="bt-chamberbtn" style="left:' + pctX(VF_POS.chamber[0]) + ';top:' + pctY(VF_POS.chamber[1]) + ';" aria-label="필터 챔버 누르고 채우기">' +
        '<span class="glass"><i id="bt-chamberfill" style="height:' + Math.round(lvl * 100) + '%;"></i></span><span class="clb" id="bt-chamberlb">' + (v.chamber ? '✓ 필터 챔버 70%' : '필터 챔버 ' + Math.round(lvl * 100) + '%') + '</span></button>';
      if (v.badge && v.signed && (v.scrub || 0) >= SCRUB_NEED.bag && !v.gross) h += dhot(null, null, VF_POS.mag[0], VF_POS.mag[1], bubInner('🔍', '돋보기 확인', '용혈·응고·변색 없음 · 1초 홀드'), 'bt-bub', '돋보기로 혈액백 성상 최종 확인 1초 홀드', 'mag');
      else if (v.gross) h += dhot(null, null, VF_POS.mag[0], VF_POS.mag[1], bubInner('🔍', '성상 확인', '완료 ✓'), 'bt-bub on', '혈액백 성상 확인 완료');
      h += dhot('bt-vf-trap', 'solo', VF_POS.solo[0], VF_POS.solo[1], bubInner('🚫', '혼자 확인', '1인 서명 −2'), 'bt-bub bt-bub-bad' + (v.trapSolo ? ' bad' : ''), '혼자만 확인·서명 — 함정');
      h += dhot('bt-vf-trap', 'warm', VF_POS.warm[0], VF_POS.warm[1], bubInner('🚫', '전자레인지 가온', '혈액 손상 −2'), 'bt-bub bt-bub-bad' + (v.trapWarm ? ' bad' : ''), '전자레인지로 혈액 가온 — 함정');
    } else if (id === 'line') {
      var l = S.line;
      h += lineCardHTML();
      if (l.sub === 'clamp' || l.sub === 'spike' || l.sub === 'swab' || l.sub === 'prime') {
        if (!l.spiked) h += dzone(LN_POS.spike[0], LN_POS.spike[1], 58, '<span class="lbt">Y자 스파이크 · 0.9% NS 백</span>', 'bt-lnz', l.sub === 'spike' ? ' data-act="bt-line-spike"' : '');
        else h += dzone(LN_POS.spike[0], LN_POS.spike[1], 58, '<span class="lbt">✓ 0.9% NS 연결</span>', 'bt-lnz done');
      }
      if (l.sub === 'swab' || (l.spiked && l.swab && l.sub === 'prime')) {
        h += dscrub('swab', LN_POS.scrub[0], LN_POS.scrub[1], 68, 78, '<span id="bt-rubspan-swab">' + (l.swab ? '✓ 3-way 소독 완료' : '3-way 소독솜 문지르기 ' + Math.round(clamp((l.scrub || 0) / SCRUB_NEED.swab, 0, 1) * 100) + '%') + '</span>', 'bt-swabzone' + (l.swab ? ' done' : ''));
      }
    } else if (id === 'connect') {
      var c2 = S.conn;
      h += connCardHTML();
      if (!c2.spiked) {
        h += '<button type="button" class="bt-bag-drag' + (c2.catheter ? ' grab' : '') + '" id="bt-bag-drag" style="left:' + pctX(c2.bagX) + ';top:' + pctY(c2.bagY) + ';" aria-label="혈액백"><img src="assets/bt/blood_bag.webp" alt="" draggable="false"><span class="bt-draglbl">혈액백 — 끌어서 Y자 스파이크로</span></button>';
        if (c2.catheter) h += tgtHTML(YSPIKE.x, YSPIKE.y, YSPIKE.r, 'Y자 스파이크', '혈액백을 여기에 연결', '', 'bt-spiketgt');
      }
      h += '<div class="bt-chip bt-bpchip" style="left:auto;right:2%;top:2%;">' + (c2.spiked ? '혈액백 연결 ✓' : '18~20G 카테터 확인 후 연결') + ' · NS ' + (c2.nsClamp === 'closed' ? '잠금' : '열림') + ' · 혈액 ' + (c2.bloodClamp === 'open' ? '개방' : '잠금') + '</div>';
    } else if (id === 'start') {
      h += startCardHTML();
      h += '<div class="bt-chip bt-bpchip" style="left:auto;right:2%;top:2%;">수혈 시작 ' + esc(S.startTimeStr) + ' · ' + (S.rate >= RATE_LO && S.rate <= RATE_HI ? '저속 ' + S.rate + ' gtt/min ✓' : '현재 ' + S.rate + ' gtt/min') + '</div>';
    } else if (id === 'observe15') {
      var o = S.obs15;
      h += obs15CardHTML();
      if (o.sub === 'obs' && o.t >= 0.8 && S.reaction) {
        h += '<div class="bt-card bt-saycard" style="left:auto;right:2%;top:6%;width:27%;"><div class="t">🙋 대상자 호소</div><div class="bt-saytx">“' + esc(S.reaction.say) + '”</div></div>';
      } else if (o.sub === 'obs' || o.sub === 'vs' || o.sub === 'measuring' || o.sub === 'done') {
        h += '<div class="bt-chip bt-bpchip" style="left:auto;right:2%;top:2%;">' + (o.sub === 'obs' ? '첫 15분 관찰 중…' : o.sub === 'measuring' ? '15분 후 V/S 재측정 중…' : o.sub === 'vs' ? '15분 경과 — V/S 재측정 홀드' : '15분 관찰 완료') + '</div>';
      }
    } else if (id === 'judge') {
      var j = S.judge;
      h += judgeCardHTML();
      OBS_DEFS.forEach(function (d) {
        var pz = OBS_POS[d.k], seen = !!j.obs[d.k];
        var found = d.sxs.filter(function (s) { return j.found[s]; }).map(function (s) { return SX_NAMES[s] || s; });
        var sub = seen ? (found.length ? '발견: ' + found.join('·') : '이상 없음') : d.sub;
        var icn = (seen && found.length) ? '⚠' : d.icon;
        var cls = 'bt-bub' + (seen ? (found.length ? ' bad' : ' on') : '');
        if (d.hold && !seen) h += dhot(null, null, pz[0], pz[1], bubInner(icn, d.title, sub), cls, d.title + ' 확인 1초 홀드', d.k);
        else if (!seen) h += dhot('bt-jg-obs', d.k, pz[0], pz[1], bubInner(icn, d.title, sub), cls, d.title + ' 확인');
        else h += dhot(null, null, pz[0], pz[1], bubInner(icn, d.title, sub), cls, d.title + ' 확인 완료');
      });
      if (j.obsDone && j.hasSign) {
        if (!j.stopped) h += dhot(null, null, JG_POS.clamp[0], JG_POS.clamp[1], bubInner('🔒', '클램프 잠그기', '즉시 중단 · 1초 홀드'), 'bt-bub bt-bub-alert', '수혈 즉시 중단 클램프 잠그기 1초 홀드', 'clampStop');
        else h += dhot(null, null, JG_POS.clamp[0], JG_POS.clamp[1], bubInner('🔒', '수혈 중단됨', '완료 ✓'), 'bt-bub on', '클램프 잠금 완료');
        if (j.stopped && !j.swapped) h += dzone(JG_POS.ns[0], JG_POS.ns[1], 58, '<span class="lbt">0.9% NS 교체</span>', 'bt-jgz', ' data-act="bt-jg-nszone"');
        else if (j.swapped) h += dzone(JG_POS.ns[0], JG_POS.ns[1], 58, '<span class="lbt">✓ 0.9% NS</span>', 'bt-jgz done');
      }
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
    var __scV = null; try { var __pv = M.refs.ov.querySelector('#bt-ckcard'); if (__pv) __scV = __pv.scrollTop; } catch (ePv) {}
    M.refs.ov.innerHTML = h;
    if (__scV != null) { try { var __pv2 = M.refs.ov.querySelector('#bt-ckcard'); if (__pv2) __pv2.scrollTop = __scV; } catch (ePv2) {} }
  }

  function toolsOf(id) {
    if (id === 'baseline') return [
      { key: 'thermo', name: '체온계', sub: '겨드랑이로 드래그', kind: 'thermo' },
      { key: 'cuff', name: '혈압 커프', sub: '상완으로 드래그', kind: 'bp' },
      { key: 'spo2', name: 'SpO₂ 센서', sub: '손끝으로 드래그', kind: 'spo2' }
    ];
    if (id === 'line' && S.line.sub === 'spike') return [
      { key: 'ns', name: '0.9% NS 500mL', sub: '수혈 라인용', kind: 'nsbag' },
      { key: 'dw', name: '5% DW 500mL', sub: '함정 주의', kind: 'dwbag' },
      { key: 'lac', name: '하트만 500mL', sub: '함정 주의', kind: 'lactate' }
    ];
    if (id === 'judge' && S.judge.obsDone && S.judge.hasSign && S.judge.stopped && !S.judge.swapped) return [
      { key: 'ns', name: '0.9% NS 500mL', sub: '생리식염수 교체', kind: 'nsbag' }
    ];
    if (id === 'end') return [
      { key: 'bloodset', name: '혈액백·수혈세트', sub: '의료폐기물(혈액오염)', kind: 'bloodbag' },
      { key: 'swab', name: '소독솜·알코올 솜', sub: '의료폐기물', kind: 'swab' },
      { key: 'pack', name: '포장재(봉지)', sub: '일반 폐기물', kind: 'pack' }
    ];
    return null;
  }

  function toolDone(key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'baseline') {
      if (key === 'thermo') return S.base.bt !== 'idle';
      if (key === 'cuff') return S.base.bp !== 'idle';
      if (key === 'spo2') return S.base.spo2 !== 'idle';
      return false;
    }
    if (id === 'line') return key === 'ns' ? !!S.line.spiked : false;
    if (id === 'judge') return key === 'ns' ? !!S.judge.swapped : false;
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
    return !!(v.badge && v.signed && v.gross && v.chamber);
  }

  function checkReady() {
    var c = S.check;
    if (S.hyg.count < 1) return false;
    if (S.mismatch) return !!(c.mismatchFound && c.openAsk && c.hist);
    return !!(c.openAsk && c.hist && c.matched.name && c.matched.abo && c.matched.cross && c.matched.id);
  }
  function baseReady() {
    var b = S.base;
    return !!(b.consent && b.iv && b.bt === 'done' && b.pr === 'done' && b.rr === 'done' && b.bp === 'done' && b.spo2 === 'done');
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
    } else if (id === 'check') {
      if (S.mismatch) h = '<button type="button" class="bt-cta" data-act="bt-check-hold"' + (checkReady() ? '' : ' disabled') + '>수혈 보류 · 2인 재확인 요청</button>';
      else h = '<button type="button" class="bt-cta" data-act="bt-check-done"' + (checkReady() ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'verify') {
      h = '<button type="button" class="bt-cta" data-act="bt-verify-done"' + (verifyReady() ? '' : ' disabled') + '>수혈 전 최종 확인 완료 →</button>';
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

  function updateLive(dt) {
    if (!M || !S || !M.refs.svg) return;
    dt = dt || 0;
    var i = curStepIdx(), id = STEPS[i].id;
    if (S.hold) {
      var hk = S.hold.k, hp = S.holdP[hk] || 0, hd = HOLD_DEFS[hk] || 1;
      var pc = Math.round(clamp(hp / hd, 0, 1) * 100) + '%';
      var b1 = document.getElementById('bt-hb-' + hk + '-bar'); if (b1) b1.style.width = pc;
      var b2 = document.getElementById('bt-hm-' + hk); if (b2) b2.style.width = pc;
    }
    if (id === 'verify') {
      var v = S.verify, lvl = v.chamber ? 0.70 : (v.level || 0);
      var cf = document.getElementById('bt-chamberfill'); if (cf) cf.style.height = Math.round(lvl * 100) + '%';
      var cl = document.getElementById('bt-chamberlb'); if (cl) cl.textContent = v.chamber ? '✓ 필터 챔버 70%' : '필터 챔버 ' + Math.round(lvl * 100) + '%';
      var rs = document.getElementById('bt-rubspan-bag'); if (rs) rs.textContent = (v.scrub || 0) >= SCRUB_NEED.bag ? '✓ 혈액백 육안 점검 완료' : '혈액백 문질러 육안 점검 ' + Math.round(clamp((v.scrub || 0) / SCRUB_NEED.bag, 0, 1) * 100) + '%';
    }
    if (id === 'line') {
      var l = S.line;
      var rs2 = document.getElementById('bt-rubspan-swab'); if (rs2) rs2.textContent = l.swab ? '✓ 3-way 소독 완료' : '3-way 소독솜 문지르기 ' + Math.round(clamp((l.scrub || 0) / SCRUB_NEED.swab, 0, 1) * 100) + '%';
    }
    if (id === 'baseline') {
      var cv = document.getElementById('bt-cuffval'); if (cv) cv.textContent = String(S.base.cuffVal || 0);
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
      if (S.hold) tickHold(dt);
      if (id === 'verify') tickVerifySet(dt);
      if (id === 'observe15') tickObs15(dt);
      if (id === 'end') tickEnd(dt);
    }
    updateLive(dt);
    M.raf = requestAnimationFrame(loop);
  }

  function tickHold(dt) {
    if (!S || !S.hold) return;
    var k = S.hold.k, dur = HOLD_DEFS[k] || 1;
    S.holdP[k] = Math.min(dur, (S.holdP[k] || 0) + dt);
    if (S.holdP[k] >= dur) {
      S.hold = null;
      var els = document.querySelectorAll('.bt-holdbtn.holding, .bt-dhot.holding');
      for (var ei = 0; ei < els.length; ei++) els[ei].classList.remove('holding');
      holdComplete(k);
    }
  }

  function tickVerifySet(dt) {
    var v = S.verify; if (!v || !v.squeezing) return;
    v.level = clamp((v.level || 0) + dt * 0.55, 0, 1);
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

  /* v2.55.0 — tickJudge 는 홀드 시스템(tickHold/holdComplete)이 대체 */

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
    if (r) {
      var sp = v.spo2 || 97;
      if (r.sxs.indexOf('dyspnea') >= 0) sp = Math.max(86, sp - 5);
      return { bt: Math.round((v.bt + r.bt) * 10) / 10, hr: v.hr + r.hr, rr: Math.min(32, v.rr + 4), sys: v.sys, dia: v.dia, spo2: sp };
    }
    return { bt: v.bt, hr: v.hr + 2, rr: v.rr, sys: v.sys, dia: v.dia, spo2: v.spo2 || 97 };
  }

  function computePostVs() {
    if (S.reaction) return S.midVs ? Object.assign({}, S.midVs) : computeMidVs();
    var v = S.vitals;
    return { bt: v.bt, hr: v.hr + 1, rr: v.rr, sys: v.sys, dia: v.dia, spo2: v.spo2 || 97 };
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

  function vitalsLine(v) { return v ? ('BT ' + fmt1(v.bt) + '℃ · PR ' + v.hr + ' · RR ' + v.rr + ' · BP ' + v.sys + '/' + v.dia + ' · SpO₂ ' + (v.spo2 || 97) + '%') : '—'; }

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

  function enterStep(i) {
    i = clamp(Number(i) || 0, 0, 10);
    S.stepIdx = i; S.phase = i === 0 ? 'prep' : 'run'; S.armed = null; S.drag = null; S.hold = null; S.holdP = {}; S.emrOpen = false; S.complete = null; S._squeezeKey = false;
    var id = STEPS[i].id;
    if (id === 'check') S.check = newCheck();
    if (id === 'baseline') S.base = newBase();
    if (id === 'verify') S.verify = newVerify();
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
    if (S.done) return;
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
    /* ── 문지름 구역 (혈액백 성상 점검 · 3-way 소독) ── */
    var scz = t.closest && t.closest('.bt-scrubzone');
    if (scz) {
      var sk = scz.getAttribute('data-scrub');
      var okS = (sk === 'bag' && id === 'verify' && !S.verify.gross) || (sk === 'swab' && id === 'line' && S.line.sub === 'swab' && !S.line.swab);
      if (okS) {
        var uv0 = uvFromClient(e.clientX, e.clientY);
        S.drag = { mode: 'scrub', kind: sk, lu: uv0 ? uv0.u : null, lv: uv0 ? uv0.v : null };
        try { e.preventDefault(); } catch (erS) {}
      }
      return;
    }
    /* ── 필터 챔버 누르고 채우기 ── */
    if (t.closest && t.closest('#bt-chamberbtn') && id === 'verify') {
      if (S.verify.chamber) return;
      if (!S.verify.gross) { toast('먼저 2인 대조·서명·성상 점검을 마치세요', 'info'); return; }
      S.verify.squeezing = true; S.verify.level = 0; S.drag = { mode: 'squeeze' };
      try { e.preventDefault(); } catch (erC) {}
      return;
    }
    /* ── 무대 드래그 아이템 (입원팔찌 · 배지 · 서명펜) ── */
    var di = t.closest && t.closest('.bt-ditem');
    if (di) {
      if (S.complete) return;
      var dk = di.getAttribute('data-drag');
      if (dk) { S.drag = { mode: 'ditem', k: dk, icon: itemIcon(dk), x0: e.clientX, y0: e.clientY, moved: false }; try { e.preventDefault(); } catch (erD) {} return; }
    }
    /* ── 홀드 (카드 홀드 버튼 · 무대 홀드 핫스팟) ── */
    var hb = t.closest && t.closest('[data-hold]');
    if (hb) {
      if (S.complete) return;
      var hk = hb.getAttribute('data-hold');
      if (!holdAllowed(hk)) return;
      S.hold = { k: hk, id: e.pointerId == null ? 1 : e.pointerId };
      S.holdP[hk] = 0;
      hb.classList.add('holding');
      try { e.preventDefault(); } catch (erH) {}
      return;
    }
    /* ── 속도 슬라이더 ── */
    if (t.closest && t.closest('#bt-ratetrack') && (id === 'start' || id === 'judge')) {
      if (id === 'judge' && (!S.judge.obsDone || S.judge.hasSign)) return;
      S.drag = { mode: 'rate' };
      setRateFromClientX(e.clientX);
      try { e.preventDefault(); } catch (erR) {}
      return;
    }
    /* ── 커프 팽창 슬라이더 ── */
    if (t.closest && t.closest('#bt-cufftrack') && id === 'baseline' && S.base.bp === 'placed') {
      S.drag = { mode: 'sl', kind: 'cuff' };
      sliderCuffFromClientX(e.clientX);
      try { e.preventDefault(); } catch (erC2) {}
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
    if (S.drag && S.drag.mode === 'scrub') { var uvS = uvFromClient(e.clientX, e.clientY); if (uvS) scrubMove(uvS); return; }
    if (S.drag && S.drag.mode === 'sl') { sliderCuffFromClientX(e.clientX); return; }
    if (!S.drag) return;
    var d = S.drag;
    if (d.mode === 'tray') {
      if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) { d.moved = true; S.armed = d.key; ghostShow(d.kind, e.clientX, e.clientY); paintTray(); paintOverlay(); }
      if (d.moved) ghostShow(d.kind, e.clientX, e.clientY);
      return;
    }
    if (d.mode === 'ditem') {
      if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) { d.moved = true; ghostShow(d.icon, e.clientX, e.clientY); }
      if (d.moved) ghostShow(d.icon, e.clientX, e.clientY);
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
    if (S.hold) {
      if (e.type === 'pointercancel' || S.hold.id == null || e.pointerId === S.hold.id) holdRelease(e.type === 'pointercancel');
    }
    var d = S.drag; if (!d) return;
    var uv = uvFromClient(e.clientX, e.clientY);
    var id = STEPS[curStepIdx()].id;
    S.drag = null;
    if (d.mode === 'rate') return;
    if (d.mode === 'sl') { sliderCuffCheck(); return; }
    if (d.mode === 'scrub') return;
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
          S.conn.bagX = 500; S.conn.bagY = 440;
          if (d.moved) { toast('혈액백을 Y자 세트 위쪽 스파이크(점선 원)에 꽂으세요', 'info'); paintOverlay(); }
        }
      }
      return;
    }
    if (d.mode === 'squeeze') {
      if (id === 'verify' && !S.verify.chamber) {
        var v = S.verify, lvl = v.level || 0; v.squeezing = false;
        if (lvl >= CH_LO && lvl <= CH_HI) {
          v.level = CH_MID; v.chamber = true; fx('ok');
          toast('필터 챔버 ' + Math.round(lvl * 100) + '% ✓ — 2/3~3/4를 채웠어요', 'ok');
        } else if (lvl > CH_HI) {
          v.level = 0;
          addErr('chamber-over', '필터 챔버를 너무 가득 채웠어요 — 2/3~3/4(66~80%)만 채우세요', 'chamber-over', 2);
        } else {
          v.level = 0;
          toast('조금 더 채우세요 — 2/3~3/4(66~80%)까지 누르고 있어야 해요', 'info');
        }
        paintOverlay(); paintCta(); instRefresh();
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
    if (d.mode === 'ditem') {
      ghostHide();
      if (d.moved) {
        M._supUntil = performance.now() + 240;
        if (uv && inFrame(uv, 0.03)) dropItemAt(uv, d.k);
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
    var dEl = e.target.closest && e.target.closest('.bt-ditem');
    if (dEl) {
      if (S.complete) return;
      var dk0 = dEl.getAttribute('data-drag');
      if (dk0) {
        S.armed = (S.armed === dk0) ? null : dk0; fx('tap');
        toast(S.armed ? '무대의 대조 구역(점선 원)을 눌러 대조하세요 — 또는 끌어다 놓으세요' : '선택 해제', 'info');
        paintOverlay(); paintTray();
      }
      return;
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
    /* ── 2/11 대상자·혈액 확인 ── */
    if (id === 'check') {
      if (S.hyg.count < 1) return;
      var c = S.check;
      if (act === 'bt-ck-open') {
        if (c.openAsk) return;
        c.openAsk = true; fx('ok');
        toast('개방형 질문 ✓ — ' + S.patient.name + ' 님 “' + S.bloodType + '이에요” — 입원팔찌 대조로 이어가세요', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (act === 'bt-ck-hist') {
        if (c.hist) return;
        c.hist = true; fx('ok');
        toast('과거 수혈·부작용 경험 없음 확인 · 목적·부작용 증상 설명 ✓', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (act === 'bt-ck-trap') {
        var tk = el.getAttribute('data-k');
        if (tk === 'closed') { if (c.trapClosed) return; c.trapClosed = true; addErr('closed-q', '폐쇄형 질문은 잘못된 확인을 막지 못해요 — “성함이 어떻게 되세요?”라고 개방형으로 질문하세요', 'closed-q', 2); }
        else if (tk === 'nameonly') { if (c.trapNameOnly) return; c.trapNameOnly = true; addErr('check-nameonly', '이름만 듣고 입원팔찌·혈액백 대조를 생략하면 동명이인·라벨 오류를 막을 수 없어요', 'check-nameonly', 2); }
        paintOverlay(); return;
      }
      if (act === 'bt-ck-zone') {
        var zk = el.getAttribute('data-k');
        if (S.armed !== 'band') { toast('입원팔찌를 끌어다(또는 눌러 선택 후) 이 구역에 대조하세요', 'info'); return; }
        applyBandZone(zk); return;
      }
      if (act === 'bt-check-done') {
        if (S.mismatch || !checkReady()) { if (!checkReady()) toast('손위생·개방형 확인·대조·병력 확인을 모두 마치세요', 'info'); return; }
        completeStep('대상자 확인·혈액 대조 완료'); return;
      }
      if (act === 'bt-check-hold') {
        if (!S.mismatch || !checkReady()) return;
        c.held = true;
        completeStep('혈액백 라벨 불일치 확인 — 수혈 보류 후 2인 재확인 완료'); return;
      }
      return;
    }
    /* ── 3/11 기저 활력징후·동의서 ── */
    if (id === 'baseline') {
      var b = S.base;
      if (act === 'bt-bs-consent') { if (b.consent) return; b.consent = true; fx('ok'); toast('수혈 처방·서명된 동의서 확인 ✓', 'ok'); paintOverlay(); instRefresh(); checkBaseDone(); return; }
      if (act === 'bt-bs-iv') { if (b.iv) return; b.iv = true; fx('ok'); toast('정맥로 개통성 확인 ✓ — 부종·발적·저항 없음', 'ok'); paintOverlay(); instRefresh(); checkBaseDone(); return; }
      if (act === 'bt-bs-trap') {
        var bk = el.getAttribute('data-k');
        if (bk === 'consent') { if (b.trapConsent) return; b.trapConsent = true; addErr('consent-skip', '구두 동의만으로는 부족해요 — 서명된 수혈 동의서를 확인해야 합니다', 'consent-skip', 2); }
        else { if (b.trapIv) return; b.trapIv = true; addErr('iv-blind', '정맥로 개통성(부종·발적·저항·통증)을 확인하지 않으면 침윤·누출을 놓칩니다', 'iv-blind', 2); }
        paintOverlay(); return;
      }
      if (act === 'bt-bs-zone') {
        var zk2 = el.getAttribute('data-k');
        var needKey = zk2 === 'axilla' ? 'thermo' : zk2 === 'arm' ? 'cuff' : 'spo2';
        if (S.armed !== needKey) { toast('트레이에서 ' + toolName(needKey) + '를 끌어다 이 부위에 놓으세요', 'info'); return; }
        S.armed = null; placeTool(needKey); paintTray(); return;
      }
      return;
    }
    /* ── 4/11 수혈 전 최종 2인 확인·세팅 ── */
    if (id === 'verify') {
      var v = S.verify;
      if (act === 'bt-vf-trap') {
        var vk = el.getAttribute('data-k');
        if (vk === 'solo') { if (v.trapSolo) return; v.trapSolo = true; addErr('vf-solo', '혈액 확인은 반드시 의료인 2인이 함께 직접 확인·서명해야 합니다', 'vf-solo', 2); }
        else { if (v.trapWarm) return; v.trapWarm = true; addErr('vf-warm', '혈액제제는 전자레인지·뜨거운 물로 가온하지 않습니다 — 적혈구 용혈 위험(필요 시 승인된 혈액가온기)', 'vf-warm', 2); }
        paintOverlay(); return;
      }
      if (act === 'bt-vf-zone') {
        var vz = el.getAttribute('data-k');
        if (vz === 'label') { if (S.armed !== 'badge') { toast('2인 확인 배지를 끌어다(또는 눌러 선택 후) 라벨에 대조하세요', 'info'); return; } applyBadgeZone(vz); }
        else if (vz === 'sign') { if (S.armed !== 'pen') { toast('서명펜을 끌어다(또는 눌러 선택 후) 서명란에 서명하세요', 'info'); return; } applyPenZone(vz); }
        return;
      }
      if (act === 'bt-verify-done') {
        if (!verifyReady()) { toast('2인 대조·서명·성상 점검·필터 챔버 2/3~3/4를 모두 마치세요', 'info'); return; }
        completeStep('수혈 전 최종 2인 확인·세팅 완료 — 필터 챔버 2/3~3/4'); return;
      }
      return;
    }
    /* ── 5/11 0.9% NS 라인 연결·프라이밍 ── */
    if (id === 'line') {
      var l = S.line;
      if (act === 'bt-line-spike') {
        if (l.sub !== 'spike') return;
        if (!S.armed) { toast('트레이에서 수액 백을 골라 이 스파이크로 끌어다 놓으세요', 'info'); return; }
        applyFluidDrop(S.armed); S.armed = null; paintTray(); return;
      }
      return;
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
      if (id === 'judge' && (!S.judge.obsDone || S.judge.hasSign)) return;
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
    /* ── 9/11 15분 경과 관찰·이상반응 대처 ── */
    if (id === 'judge') {
      var j = S.judge;
      if (act === 'bt-jg-obs') {
        var okk = el.getAttribute('data-k'); if (j.obs[okk] || j.obsDone) return; obsResult(okk); return;
      }
      if (act === 'bt-jg-nszone') {
        if (S.armed !== 'ns') { toast('트레이의 0.9% NS 백을 이 구역으로 끌어다 놓으세요', 'info'); return; }
        S.armed = null; applyNsSwap(); paintTray(); return;
      }
      if (act === 'bt-jg-continue') {
        if (!j.obsDone || !j.hasSign || j.stopped) return;
        addErr('react-continue', '급성 수혈 반응이 의심돼요 — 계속 수혈하면 안 됩니다. 즉시 중단하고 0.9% NS로 유지하며 보고하세요', 'react-continue', 2);
        return;
      }
      if (act === 'bt-jg-goup') {
        if (!j.obsDone || j.hasSign) return;
        if (Math.abs(S.rate - S.maintenance) <= 2) {
          j.decided = true;
          completeStep('이상 반응 없음 — 처방 유지 속도 ' + S.maintenance + ' gtt/min으로 증속 후 계속 관찰');
        } else toast('처방 유지 속도는 ' + S.maintenance + ' gtt/min이에요 — 지금 ' + S.rate + ' gtt/min', 'info');
        return;
      }
      if (act === 'bt-jg-holdlow') {
        if (!j.obsDone || j.hasSign) return;
        addErr('no-increase', '첫 15분 이후에는 처방 유지 속도로 증속해요 — 계속 저속으로 두면 수혈 시간이 길어집니다', 'no-increase', 2);
        return;
      }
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
    var id = STEPS[curStepIdx()].id; var sp = stageXY(uv);
    function near(px, py) { return Math.hypot(sp.x - px, sp.y - py) <= 66; }
    if (id === 'baseline') {
      var b = S.base;
      if (key === 'thermo') { if (b.bt === 'idle') { if (near(BS_POS.axilla[0], BS_POS.axilla[1])) { S.armed = null; placeTool('thermo'); } else toast('체온계를 겨드랑이(점선 원)로 끌어다 놓으세요', 'info'); } S.armed = null; paintTray(); return; }
      if (key === 'cuff') { if (b.bp === 'idle') { if (near(BS_POS.arm[0], BS_POS.arm[1])) { S.armed = null; placeTool('cuff'); } else toast('커프를 상완(점선 원)으로 끌어다 놓으세요', 'info'); } S.armed = null; paintTray(); return; }
      if (key === 'spo2') { if (b.spo2 === 'idle') { if (near(BS_POS.finger[0], BS_POS.finger[1])) { S.armed = null; placeTool('spo2'); } else toast('SpO₂ 센서를 손끝(점선 원)으로 끌어다 놓으세요', 'info'); } S.armed = null; paintTray(); return; }
      return;
    }
    if (id === 'line') {
      if (S.line.sub !== 'spike') return;
      if (key !== 'ns' && key !== 'dw' && key !== 'lac') return;
      if (near(LN_POS.spike[0], LN_POS.spike[1])) { S.armed = null; applyFluidDrop(key); paintTray(); }
      else { toast('수액 백을 Y자 스파이크(점선 원)로 끌어다 놓으세요', 'info'); S.armed = null; paintTray(); }
      return;
    }
    if (id === 'judge') {
      if (key !== 'ns') return;
      if (S.judge.stopped && !S.judge.swapped && near(JG_POS.ns[0], JG_POS.ns[1])) { S.armed = null; applyNsSwap(); paintTray(); }
      else { toast('0.9% NS 백을 [0.9% NS 교체] 구역으로 끌어다 놓으세요', 'info'); S.armed = null; paintTray(); }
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
     v2.55.0 — 직접 조작 헬퍼 (홀드 · 문지름 · 슬라이더 · 대조/교체 드롭)
     ═══════════════════════════════════════════════════════════════ */
  function itemIcon(k) { return k === 'band' ? 'idband' : k === 'badge' ? 'badge' : k === 'pen' ? 'pen' : 'box'; }
  function holdAllowed(k) {
    if (!S) return false;
    var id = STEPS[curStepIdx()].id, b = S.base, v = S.verify, l = S.line, o = S.obs15, j = S.judge;
    if (k === 'bt') return id === 'baseline' && b.bt === 'placed';
    if (k === 'spo2') return id === 'baseline' && b.spo2 === 'placed';
    if (k === 'pr') return id === 'baseline' && b.pr === 'idle';
    if (k === 'rr') return id === 'baseline' && b.rr === 'idle';
    if (k === 'mag') return id === 'verify' && v.badge && v.signed && (v.scrub || 0) >= SCRUB_NEED.bag && !v.gross;
    if (k === 'clamp') return id === 'line' && l.sub === 'clamp';
    if (k === 'prime') return id === 'line' && l.sub === 'prime';
    if (k === 'midvs') return id === 'observe15' && o.sub === 'vs';
    if (k === 'temp') return id === 'judge' && !j.obsDone && !j.obs.temp;
    if (k === 'breath') return id === 'judge' && !j.obsDone && !j.obs.breath;
    if (k === 'clampStop') return id === 'judge' && j.obsDone && j.hasSign && !j.stopped;
    if (k === 'report') return id === 'judge' && j.obsDone && j.hasSign && j.stopped && j.swapped && !j.reported;
    return false;
  }
  var HOLD_FAIL_MSG = {
    bt: '겨드랑이에 댄 체온계를 0.9초 이상 지지해야 측정돼요',
    spo2: '손끝 센서를 0.9초 이상 유지해야 측정돼요',
    pr: '요골동맥을 0.9초 이상 눌러 맥박을 세야 해요',
    rr: '흉곽을 0.9초 이상 관찰해야 해요',
    mag: '돋보기를 0.9초 이상 유지해야 확인돼요',
    clamp: '조절기를 0.7초 이상 눌러 잠가야 해요',
    prime: '1초 이상 눌러 공기를 완전히 빼세요',
    midvs: '1초 이상 눌러 활력징후를 재측정하세요',
    temp: '체온·오한은 0.9초 이상 눌러 확인하세요',
    breath: '호흡·가슴은 0.9초 이상 눌러 확인하세요',
    clampStop: '클램프를 0.8초 이상 눌러 잠가야 즉시 중단돼요',
    report: '3초 동안 계속 누르고 있어야 보고가 완료돼요'
  };
  function holdRelease(silent) {
    if (!S || !S.hold) return;
    var k = S.hold.k; S.hold = null; S.holdP[k] = 0;
    var els = document.querySelectorAll('.bt-holdbtn.holding, .bt-dhot.holding');
    for (var ei = 0; ei < els.length; ei++) els[ei].classList.remove('holding');
    if (!silent) toast(HOLD_FAIL_MSG[k] || '꾹 누르고 있어야 진행돼요', 'info');
    updateLive(0);
    instRefresh();
  }
  function holdComplete(k) {
    var b = S.base, v = S.verify, l = S.line, o = S.obs15, j = S.judge;
    S.holdP[k] = 0;
    if (k === 'bt') { b.bt = 'done'; fx('beep_temp'); toast('체온(BT) ' + fmt1(S.vitals.bt) + '℃ 측정 ✓', 'ok'); paintOverlay(); instRefresh(); checkBaseDone(); return; }
    if (k === 'spo2') { b.spo2 = 'done'; fx('beep_temp'); toast('SpO₂ ' + (S.vitals.spo2 || 97) + '% 측정 ✓', 'ok'); paintOverlay(); instRefresh(); checkBaseDone(); return; }
    if (k === 'pr') { b.pr = 'done'; fx('pulse_tick'); toast('맥박(PR) ' + S.vitals.hr + '회/분 측정 ✓', 'ok'); paintOverlay(); instRefresh(); checkBaseDone(); return; }
    if (k === 'rr') { b.rr = 'done'; fx('pulse_tick'); toast('호흡(RR) ' + S.vitals.rr + '회/분 측정 ✓', 'ok'); paintOverlay(); instRefresh(); checkBaseDone(); return; }
    if (k === 'mag') { v.gross = true; fx('ok'); toast('혈액백 성상 확인 ✓ — 공기방울·혼탁·변색·응고 없음. 이제 필터 챔버를 2/3~3/4 채우세요', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'clamp') { l.clampLocked = true; l.sub = 'spike'; fx('click_sharp'); toast('수혈세트 조절기(clamp) 완전히 잠금 ✓ — 0.9% NS 백을 스파이크로 끌어다 연결하세요', 'ok'); paintTray(); paintOverlay(); instRefresh(); return; }
    if (k === 'prime') { l.primed = true; l.sub = 'done'; fx('drip'); completeStep('0.9% NS 라인 연결·프라이밍 완료 — 공기 완전 제거'); paintOverlay(); return; }
    if (k === 'midvs') { o.sub = 'measuring'; o.mt = 0; fx('tap'); toast('15분 후 활력징후 재측정 시작…', 'info'); paintOverlay(); instRefresh(); return; }
    if (k === 'temp' || k === 'breath') { obsResult(k); return; }
    if (k === 'clampStop') { j.stopped = true; fx('click_sharp'); toast('수혈 즉시 중단 ✓ — 클램프를 잠갔어요. 이제 0.9% 생리식염수로 교체하세요', 'ok'); paintOverlay(); paintTray(); instRefresh(); return; }
    if (k === 'report') { j.reported = true; j.decided = true; fx('ok'); toast('보고 완료 ✓ — 의사에게 즉시 수혈 반응을 보고했습니다', 'ok'); completeStep('수혈 부작용 판단 — 즉시 중단·0.9% NS 유지·의사 보고 완료'); paintOverlay(); return; }
  }
  function scrubMove(uv) {
    var d = S && S.drag; if (!d || d.mode !== 'scrub') return;
    var id = STEPS[curStepIdx()].id, kind = d.kind, cur = 0, need = SCRUB_NEED[kind] || 0.24;
    if (kind === 'bag') { if (id !== 'verify' || S.verify.gross) return; cur = S.verify.scrub || 0; }
    else if (kind === 'swab') { if (id !== 'line' || S.line.sub !== 'swab' || S.line.swab) return; cur = S.line.scrub || 0; }
    else return;
    if (d.lu == null) { d.lu = uv.u; d.lv = uv.v; return; }
    var dist = Math.hypot(uv.u - d.lu, uv.v - d.lv);
    d.lu = uv.u; d.lv = uv.v;
    if (dist < 0.002) return;
    cur = Math.min(need, cur + dist);
    if (kind === 'bag') S.verify.scrub = cur; else S.line.scrub = cur;
    if (cur >= need - 1e-6) {
      if (kind === 'bag') {
        S.verify.scrub = need; fx('hyg_scrub');
        toast('혈액백 육안 점검 문지름 완료 ✓ — 이제 [돋보기 확인]을 1초간 누르세요', 'ok');
        paintOverlay(); instRefresh();
      } else {
        S.line.swab = true; S.line.sub = 'prime'; fx('hyg_scrub');
        toast('3-way 소독솜 소독 ✓ — 이제 [클램프 열고 공기 빼기]를 1초간 누르세요', 'ok');
        paintOverlay(); instRefresh();
      }
    }
  }
  function sliderCuffFromClientX(cx) {
    var tr = document.getElementById('bt-cufftrack'); if (!tr) return;
    var r = tr.getBoundingClientRect(); if (r.width < 10) return;
    var f = clamp((cx - r.left) / r.width, 0, 1);
    var val = Math.round(f * 220);
    S.base.cuffVal = val; S.base.cuffSet = true;
    var kn = document.getElementById('bt-cuffknob'); if (kn) kn.style.left = (f * 100).toFixed(1) + '%';
    var fl = document.getElementById('bt-cufffill'); if (fl) fl.style.width = (f * 100).toFixed(1) + '%';
    var vl = document.getElementById('bt-cuffval'); if (vl) vl.textContent = String(val);
  }
  function sliderCuffCheck() {
    if (!S || !S.base.cuffSet) return;
    var v = S.vitals, lo = v.sys + 20, hi = v.sys + 40, val = S.base.cuffVal;
    if (val >= lo && val <= hi) {
      S.base.cuffOk = true; S.base.bp = 'done'; fx('korotkoff');
      toast('혈압(BP) ' + v.sys + '/' + v.dia + ' mmHg 측정 ✓ (' + val + ' mmHg까지 팽창 후 서서히 감압)', 'ok');
    } else {
      S.base.cuffOk = false; fx('warn');
      toast('팽창 압력이 목표(' + lo + '~' + hi + ' mmHg)가 아니에요 — 수축기보다 20~40 높게 (현재 ' + val + ')', 'info');
    }
    paintOverlay(); paintCta(); instRefresh(); checkBaseDone();
  }
  function checkBaseDone() {
    if (STEPS[curStepIdx()].id !== 'baseline' || S.complete) return;
    if (!baseReady()) return;
    var b = S.base; b.done = true; var v = S.vitals;
    completeStep('기저 활력징후·동의서·정맥로 확인 완료 — BT ' + fmt1(v.bt) + '℃ · PR ' + v.hr + ' · RR ' + v.rr + ' · BP ' + v.sys + '/' + v.dia + ' · SpO₂ ' + (v.spo2 || 97) + '%');
  }
  function applyBandZone(zk) {
    var c = S.check; S.armed = null;
    if (c.matched[zk]) return;
    if (zk === 'name' && S.mismatch) {
      c.matched.name = true; c.mismatchFound = true; fx('warn');
      toast('⚠ 불일치! 혈액백 라벨의 ' + (S.mismatch === 'name' ? '이름' : '등록번호') + '가 대상자와 달라요 — 수혈 보류!', 'warn');
      paintOverlay(); paintCta(); paintTray(); instRefresh(); return;
    }
    c.matched[zk] = true; fx('ok');
    var lb = { name: '이름·등록번호', abo: 'ABO/Rh 혈액형', cross: '교차적합시험', id: '고유번호·유효기간' }[zk];
    toast(lb + ' 대조 일치 ✓', 'ok');
    paintOverlay(); paintCta(); paintTray(); instRefresh();
  }
  function applyBadgeZone(vz) {
    S.armed = null;
    if (vz !== 'label' || S.verify.badge) return;
    S.verify.badge = true; fx('ok'); toast('2인 대조 ✓ — 담당 간호사와 함께 라벨을 확인했어요', 'ok');
    paintOverlay(); paintCta(); paintTray(); instRefresh();
  }
  function applyPenZone(vz) {
    S.armed = null;
    if (vz !== 'sign' || S.verify.signed) return;
    S.verify.signed = true; fx('ok'); toast('2인 확인 서명 ✓ — 두 사람이 함께 확인하고 서명했어요', 'ok');
    paintOverlay(); paintCta(); paintTray(); instRefresh();
  }
  function applyFluidDrop(key) {
    var l = S.line; if (l.sub !== 'spike') return;
    if (key === 'ns') {
      l.fluid = 'ns'; l.spiked = true; l.sub = 'swab'; l.scrub = 0; fx('snap');
      toast('0.9% 생리식염수 백 연결 ✓ — 3-way 보호덮개를 열고 소독솜으로 문질러 소독하세요', 'ok');
      paintTray(); paintOverlay(); paintScene(); instRefresh();
    } else if (key === 'dw') {
      addErr('fluid-dw', '5% 포도당액은 적혈구 용혈을 일으켜요 — 수혈 라인은 0.9% 생리식염수만 사용합니다', 'fluid-dw', 2);
      paintOverlay();
    } else if (key === 'lac') {
      addErr('fluid-lact', '하트만 용액은 칼슘으로 혈액 응고를 일으킬 수 있어요 — 0.9% 생리식염수만 사용합니다', 'fluid-lact', 2);
      paintOverlay();
    }
  }
  function applyNsSwap() {
    var j = S.judge; if (!j.stopped || j.swapped) return;
    j.swapped = true; fx('ok'); toast('0.9% 생리식염수로 교체 ✓ — 혈액 라인을 잠그고 NS 유지로 전환했어요', 'ok');
    paintOverlay(); paintTray(); instRefresh();
  }
  function obsResult(ok) {
    var j = S.judge, d = null;
    for (var k = 0; k < OBS_DEFS.length; k++) if (OBS_DEFS[k].k === ok) d = OBS_DEFS[k];
    if (!d || j.obs[ok] || j.obsDone) return;
    j.obs[ok] = true;
    var req = S.reaction ? S.reaction.sxs : [];
    var hit = [];
    d.sxs.forEach(function (s) { if (req.indexOf(s) >= 0) { j.found[s] = true; hit.push(SX_NAMES[s] || s); } });
    fx(hit.length ? 'warn' : 'ok');
    toast(hit.length ? ('발견: ' + hit.join('·') + ' — 5곳을 모두 확인한 뒤 대응을 결정하세요') : (d.title + ' — 이상 없음'), hit.length ? 'warn' : 'ok');
    var all = OBS_DEFS.every(function (x) { return !!j.obs[x.k]; });
    if (all) {
      j.obsDone = true;
      j.hasSign = Object.keys(j.found).some(function (kk) { return j.found[kk]; });
      fx(j.hasSign ? 'warn' : 'ok');
      toast(j.hasSign ? '⚠ 이상 반응이 확인됐습니다 — 즉시 중단·0.9% NS 교체·보고!' : '이상 반응 없음 — 처방 유지 속도로 증속하세요', j.hasSign ? 'warn' : 'ok');
    }
    paintOverlay(); paintTray(); instRefresh();
  }
  function placeTool(key) {
    var b = S.base, id = STEPS[curStepIdx()].id; if (id !== 'baseline') return;
    if (key === 'thermo' && b.bt === 'idle') { b.bt = 'placed'; fx('tap'); toast('체온계를 겨드랑이에 댔어요 — [체온계 지지 1초] 홀드로 측정하세요', 'ok'); }
    else if (key === 'cuff' && b.bp === 'idle') { b.bp = 'placed'; fx('tap'); toast('커프를 상완에 감았어요 — 슬라이더로 목표 압력까지 팽창하세요', 'ok'); }
    else if (key === 'spo2' && b.spo2 === 'idle') { b.spo2 = 'placed'; fx('tap'); toast('SpO₂ 센서를 손끝에 끼웠어요 — [SpO₂ 1초 측정] 홀드로 측정하세요', 'ok'); }
    paintOverlay(); paintTray(); instRefresh();
  }
  function dropItemAt(uv, k) {
    var id = STEPS[curStepIdx()].id; var sp = stageXY(uv);
    function near(px, py) { return Math.hypot(sp.x - px, sp.y - py) <= 66; }
    if (id === 'check' && k === 'band') {
      var keys = ['name', 'abo', 'cross', 'id'];
      for (var z = 0; z < keys.length; z++) { var p = CK_ZONES[keys[z]]; if (near(p[0], p[1])) { applyBandZone(keys[z]); return; } }
      toast('입원팔찌를 혈액백 라벨·검사지의 대조 구역(점선 원) 위로 끌어다 놓으세요', 'info');
      return;
    }
    if (id === 'verify' && k === 'badge') {
      if (near(VF_POS.label[0], VF_POS.label[1])) applyBadgeZone('label');
      else toast('2인 확인 배지를 [혈액백 라벨 · 2인 대조] 구역으로 끌어다 놓으세요', 'info');
      return;
    }
    if (id === 'verify' && k === 'pen') {
      if (near(VF_POS.sign[0], VF_POS.sign[1])) applyPenZone('sign');
      else toast('서명펜을 [2인 확인 서명란] 구역으로 끌어다 놓으세요', 'info');
      return;
    }
  }

  function debugInfo() {
    if (!S) return null;
    var i = curStepIdx();
    var hyAct = S._hygMode === 'final' ? S.hyg3 : S.hyg;
    var v = S.verify, c = S.check, b = S.base, l = S.line, cn = S.conn, o = S.obs15, j = S.judge, f = S.fin;
    return {
      engine: 'btsim2', version: VERSION, id: 7, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), stepPts: S.stepPts.slice(), done: S.done, result: S.result,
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
      check: { openAsk: !!c.openAsk, hist: !!c.hist, matched: Object.assign({}, c.matched), mismatchFound: !!c.mismatchFound, trapClosed: !!c.trapClosed, trapNameOnly: !!c.trapNameOnly, held: !!c.held, ready: checkReady() },
      base: { bt: b.bt, pr: b.pr, rr: b.rr, bp: b.bp, spo2: b.spo2, cuffVal: b.cuffVal || 0, cuffSet: !!b.cuffSet, cuffOk: !!b.cuffOk, consent: !!b.consent, iv: !!b.iv, trapConsent: !!b.trapConsent, trapIv: !!b.trapIv, done: !!b.done, measured: ['bt', 'pr', 'rr', 'bp', 'spo2'].filter(function (k) { return b[k] === 'done'; }).length },
      verify: { badge: !!v.badge, signed: !!v.signed, scrub: Math.round((v.scrub || 0) * 1000) / 1000, gross: !!v.gross, level: Math.round((v.level || 0) * 1000) / 1000, squeezing: !!v.squeezing, chamber: !!v.chamber, trapSolo: !!v.trapSolo, trapWarm: !!v.trapWarm, ready: verifyReady() },
      line: { sub: l.sub, fluid: l.fluid, clampLocked: !!l.clampLocked, spiked: !!l.spiked, scrub: Math.round((l.scrub || 0) * 1000) / 1000, swab: !!l.swab, primed: !!l.primed, ready: l.sub === 'done' },
      conn: { catheter: cn.catheter, spiked: !!cn.spiked, nsClamp: cn.nsClamp, bloodClamp: cn.bloodClamp, threeway: cn.threeway, bagX: Math.round(cn.bagX), bagY: Math.round(cn.bagY) },
      run: { startRecorded: !!S.run.startRecorded, started: !!S.run.started },
      obs15: { sub: o.sub, t: Math.round((o.t || 0) * 100) / 100, mt: Math.round((o.mt || 0) * 100) / 100, observed: !!o.observed, mid: !!o.mid, midVs: S.midVs ? Object.assign({}, S.midVs) : null },
      judge: { obs: Object.assign({}, j.obs), found: Object.assign({}, j.found), obsDone: !!j.obsDone, hasSign: !!j.hasSign, stopped: !!j.stopped, swapped: !!j.swapped, reported: !!j.reported, decided: !!j.decided, wrongN: j.wrongN || 0, required: S.reaction ? S.reaction.sxs.slice() : [] },
      hold: S.hold ? { k: S.hold.k, p: Math.round((S.holdP[S.hold.k] || 0) * 100) / 100 } : null,
      holdP: Object.assign({}, S.holdP),
      fin: { flush: !!f.flush, postVs: !!f.postVs, postMeasuring: !!f.postMeasuring, postT: Math.round((f.postT || 0) * 100) / 100, postVsVals: S.postVs ? Object.assign({}, S.postVs) : null, waste: { sorted: Object.assign({}, f.waste.sorted), done: !!f.waste.done } },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      html: S.record.open ? 'record' : S._hygMode ? 'hyg' : S.done ? 'result' : null
    };
  }

  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygMode = null; S.emrOpen = false; S.armed = null; S.drag = null; S.hold = null; S.holdP = {}; S.complete = null;
    S.hyg = newHyg(); S.hyg3 = newHygDone();
    S.check = newCheck(); S.base = newBase(); S.verify = newVerify(); S.line = newLine(); S.conn = newConn();
    S.obs15 = newObs15(); S.judge = newJudge(); S.fin = newFin(); S.record = newRecord();
    S.rate = S.maintenance; S.run = { startRecorded: false, started: false };
    S.midVs = null; S.postVs = null;
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < 14) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    enterStep(i);
    if (i >= 2) { S.hyg.count = 1; S.check = { openAsk: true, hist: true, matched: { name: true, abo: true, cross: true, id: true }, mismatchFound: !!S.mismatch, trapClosed: false, trapNameOnly: false, held: false }; }
    if (i >= 3) { var vv = S.vitals; S.base = { bt: 'done', pr: 'done', rr: 'done', bp: 'done', spo2: 'done', cuffVal: vv.sys + 30, cuffSet: true, cuffOk: true, consent: true, iv: true, trapConsent: false, trapIv: false, done: true }; }
    if (i >= 4) { S.verify = { badge: true, signed: true, scrub: SCRUB_NEED.bag, gross: true, level: CH_MID, squeezing: false, chamber: true, trapSolo: false, trapWarm: false, held: false }; }
    if (i >= 5) { S.line = { sub: 'done', fluid: 'ns', clampLocked: true, spiked: true, scrub: SCRUB_NEED.swab, swab: true, primed: true }; }
    if (i >= 6) { S.conn = { catheter: '18g', spiked: true, nsClamp: 'closed', bloodClamp: 'open', threeway: 'blood', bagX: BAG_ON.x, bagY: BAG_ON.y, bagDone: true }; }
    if (i >= 7) { S.run = { startRecorded: true, started: true }; S.rate = 18; }
    if (i >= 8) {
      S.midVs = computeMidVs();
      S.obs15 = { sub: 'done', t: OBSERVE_TIME, observed: true, measuring: false, mt: MID_MEASURE_T, mid: true };
    }
    if (i >= 9) {
      var oo = {}, ff = {}; OBS_DEFS.forEach(function (d) { oo[d.k] = true; });
      (S.reaction ? S.reaction.sxs : []).forEach(function (s) { ff[s] = true; });
      S.judge = { obs: oo, found: ff, obsDone: true, hasSign: !!(S.reaction && S.reaction.sxs.length), stopped: !!S.reaction, swapped: !!S.reaction, reported: !!S.reaction, decided: true, wrongN: 0 };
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
      refresh: function () { paintAll(); },
      open: function (mode) { openHyg(mode || 'main', 'gel'); },
      finishToRecord: function () {
        if (!S || S.done) return;
        if (!S.reaction) S.rate = S.maintenance;
        S.hyg.count = Math.max(1, S.hyg.count);
        S.check = { openAsk: true, hist: true, matched: { name: true, abo: true, cross: true, id: true }, mismatchFound: !!S.mismatch, trapClosed: false, trapNameOnly: false, held: false };
        var vv = S.vitals;
        S.base = { bt: 'done', pr: 'done', rr: 'done', bp: 'done', spo2: 'done', cuffVal: vv.sys + 30, cuffSet: true, cuffOk: true, consent: true, iv: true, trapConsent: false, trapIv: false, done: true };
        S.verify = { badge: true, signed: true, scrub: SCRUB_NEED.bag, gross: true, level: CH_MID, squeezing: false, chamber: true, trapSolo: false, trapWarm: false, held: false };
        S.line = { sub: 'done', fluid: 'ns', clampLocked: true, spiked: true, scrub: SCRUB_NEED.swab, swab: true, primed: true };
        S.conn = { catheter: '18g', spiked: true, nsClamp: 'closed', bloodClamp: 'open', threeway: 'blood', bagX: BAG_ON.x, bagY: BAG_ON.y, bagDone: true };
        S.run = { startRecorded: true, started: true };
        S.midVs = computeMidVs(); S.postVs = computePostVs();
        S.obs15 = { sub: 'done', t: OBSERVE_TIME, observed: true, measuring: false, mt: MID_MEASURE_T, mid: true };
        var oo = {}, ff = {}; OBS_DEFS.forEach(function (d) { oo[d.k] = true; });
        (S.reaction ? S.reaction.sxs : []).forEach(function (s) { ff[s] = true; });
        S.judge = { obs: oo, found: ff, obsDone: true, hasSign: !!(S.reaction && S.reaction.sxs.length), stopped: !!S.reaction, swapped: !!S.reaction, reported: !!S.reaction, decided: true, wrongN: 0 };
        S.fin = { flush: true, postVs: true, postMeasuring: false, postT: POST_MEASURE_T, waste: { sorted: { bloodset: true, swab: true, pack: true }, done: true } };
        S.hyg3.done = true;
        S.record = newRecord();
        S.complete = null; S.armed = null; S.drag = null; S.hold = null; S.holdP = {};
        paintAll();
        openRecord();
      }
    }
  };
})();
