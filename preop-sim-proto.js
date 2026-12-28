/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.40.0 — 12번 수술 전 간호 「2D 벡터 황금 엔진」(NS_PREOPSIM)
   ─ 01~11번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 인센티브 스파이로미터·전기 클리퍼·제모크림(제모제)·항균 비누·소독액·수술 전 체크리스트·수술복(환의)·손소독제·간호기록지·일회용 장갑·거즈·휴지·종이수건·담요·베개·스크린(커튼)·탄력 압박스타킹 + 함정: 일반 일회용 면도날·지용성 바셀린·Foley 유치도뇨관·수술 후 배액관(JP·Hemovac)·PCA 진통펌프)
      → 2) 손위생(파란 원 6단계) + 대상자 확인(개방형 질문·팔찌↔처방지 대조) + 수술 동의서·수술 부위 마킹·수술 이해/불안 사정
      → 3) 금식(NPO) 및 알레르기·과거력 확인 — 전날 의사 지시 시간부터 물 포함 경구섭취 금지·장준비 교육 (금식 위반(물/식사 섭취) → 즉시 의사·수술실 보고·수술 지연 재확인 분기)
      → 4) 기저 활력징후(V/S) 측정·확인 및 임상 검사(혈액·혈당·응고·흉부X선) 확인 (발열 케이스 → 담당 의사 보고·일정 재확인)
      → 5) 수술 전 제거 물품 점검 — 의치(틀니)·보청기·안경·콘택트렌즈·장신구(반지·목걸이·피어싱)·매니큐어(네일아트)·가발·속옷·화장 제거 + 흔들리는 치아 확인 + 귀중품 보관 안내 (하나라도 방치 시 화상/기도폐쇄/SpO2 오차 −2 · 매니큐어 아세톤 없이 방치 −2)
      → 6) 수술 부위 피부 준비 — 제모제 손목 안쪽 민감성 반응검사(패치 테스트) 후 문지르지 않고 복부 전체(유두선~서혜부 위) 도포·제품 설명서 시간 엄수 후 제거 · 항균 비누/소독액 세정(주름·배꼽 포함) (일반 면도날 −2 · 문지르기 −2 · 시간 미준수 −2)
      → 7) 심호흡·기침·체위변경·다리운동 교육 — 복식호흡 · 수술 부위 지지(Splinting)하며 기침 · 2시간마다 체위변경/조기이상 · 발목 펌핑 · 이해도 확인
      → 8) 인센티브 스파이로미터(강화폐활량계) 사용법 교육 — 최대한 내쉬고 호스를 물고 천천히 깊게 들이마시기(들숨) → 지표 기준선 3~5초 유지 → 천천히 내쉬기 · 5~10회 반복·매회 휴지기 · 1시간에 10분 · 대상자 시범·최대 흡식량 indicator 표시 (불기(날숨) 선택 −2!)
      → 9) 배뇨 안내(수술 전 자연배뇨) · 정맥로/예방적 항생제/전투약 확인 · 수술복 착용 (배뇨 안내 누락 −2)
      → 10) 수술실 이동 전 최종 체크리스트 확인 · 낙상 예방(침대 난간 올리기·바퀴 고정) · 폐기물 분리배출(오분리 −2) · 마무리 손위생 (체크리스트·난간·폐기물·손위생 누락 −2)
      → 11) 간호기록지(주호소 c.c·~을 호소함·본명 0건·NPO 시작 시각·제거 물품·피부 준비·교육 이해도·V/S·scrollTop 보존) → 성적표
   ─ 모든 선택자 .preop-root 하위 스코프 격리 · html[data-preopsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var VERSION = '2.40.0';
  /* v2.40.0 — 전 술기 공용 효과음(NS_SFX) 래퍼: 미지원/차단 환경에서도 조용히 무시 */
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var NPO_HOURS = 8;                  /* 수술 전 금식 — 의사 지시 시간(자정)부터 물 포함 경구섭취 금지 */
  var HOLD_LO = 3, HOLD_HI = 5;       /* 인센티브 스파이로미터 — 지표 기준선 3~5초 유지 */
  var REP_LO = 5, REP_HI = 10;        /* 5~10회 반복 · 매회 휴지기 */
  var USE_MIN = 10;                   /* 1시간에 10분 사용 */
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'check', tag: '손위생·대상자 확인·동의서·마킹' },
    { id: 'npo', tag: '금식(NPO)·알레르기·과거력 확인' },
    { id: 'vitals', tag: '기저 활력징후·임상 검사 확인' },
    { id: 'remove', tag: '수술 전 제거 물품 점검' },
    { id: 'skin', tag: '수술 부위 피부 준비(제모·청결)' },
    { id: 'breathing', tag: '심호흡·기침·체위·다리운동 교육' },
    { id: 'spirometer', tag: '인센티브 스파이로미터 교육' },
    { id: 'voidiv', tag: '배뇨·정맥로·항생제·수술복' },
    { id: 'final', tag: '최종 체크리스트·난간·손위생·정리' },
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
  /* OSCE 12번 랜덤 케이스 분기 매핑 — 템플릿 id 앞부분으로 판정 (사이트 data-3.js·osce-data.js 표준) */
  var NPOBREAK = { 'preop-gallbladder': 1, 'preop-appendicitis': 1 };   /* 금식 위반(물 섭취) → 즉시 의사·수술실 보고·일정 재확인 */
  var PEDS = { 'preop-tonsillectomy-child': 1 };                        /* 소아 편도수술 · 보호자 동반 */
  var ANX = { 'preop-anxiety': 1, 'preop-mastectomy': 1, 'preop-cardiac-elderly': 1, 'preop-thyroid': 1, 'preop-cesarean': 1, 'preop-ortho-elderly': 1, 'preop-prostate': 1 };
  var PREP_REQ = ['인센티브 스파이로미터', '전기 클리퍼', '제모크림(제모제)', '항균 비누·소독액', '수술 전 체크리스트', '수술복(환의)', '손소독제', '간호기록지', '일회용 장갑', '거즈·휴지', '종이수건', '담요·베개', '스크린(커튼)', '탄력 압박스타킹'];
  var PREP_TRAPS = [
    ['일반 일회용 면도날', '일반 일회용 면도날은 피부에 미세손상을 내 수술 부위 감염(SSI) 위험을 높여요 — 전기 클리퍼/제모제를 쓰세요 (−2)'],
    ['지용성 바셀린', '지용성 바셀린은 피부를 막아 항균 세정·소독 효과를 떨어뜨려요 — 항균 비누·소독액을 쓰세요 (−2)'],
    ['Foley 유치도뇨관(처방 없음)', '처방 없는 유치도뇨관은 수술 전 간호에 필요하지 않아요 — 수술 전 간호는 심호흡·피부준비·주의사항 교육이 중심입니다 (−2)'],
    ['수술 후 배액관(JP·Hemovac)', '배액관은 수술 후 간호 물품이에요 — 수술 전 준비 물품이 아닙니다 (−2)'],
    ['PCA 진통펌프', 'IV PCA는 수술 후 통증 관리에 쓰는 기구예요 — 수술 전 간호와 무관합니다 (−2)']
  ];
  var PREP_SLOTS = [
    [0.292, 0.225], [0.365, 0.225], [0.438, 0.225], [0.511, 0.225], [0.584, 0.225], [0.657, 0.225], [0.730, 0.225],
    [0.292, 0.660], [0.365, 0.660], [0.438, 0.660], [0.511, 0.660], [0.584, 0.660], [0.657, 0.660], [0.730, 0.660]
  ];
  var REMOVE_ITEMS = [
    { k: 'denture', n: '의치(틀니)', x: 0.345, y: 0.450, s: '기도폐쇄·흡인 예방 · 의치통에 보관', icon: 'denture' },
    { k: 'hearing', n: '보청기', x: 0.460, y: 0.430, s: '수술실 전기기구·화상 예방', icon: 'hearing' },
    { k: 'glasses', n: '안경', x: 0.225, y: 0.270, s: '각막 손상·압박 예방', icon: 'glasses' },
    { k: 'contact', n: '콘택트렌즈', x: 0.440, y: 0.240, s: '각막 건조·손상 예방', icon: 'contact' },
    { k: 'jewelry', n: '장신구(반지·목걸이·피어싱)', x: 0.575, y: 0.570, s: '화상·부종 시 압박·분실 예방', icon: 'jewelry' },
    { k: 'manicure', n: '매니큐어(네일아트)', x: 0.600, y: 0.750, s: '아세톤 리무버로 제거 · SpO₂ 정확도·피부색 관찰', icon: 'manicure' },
    { k: 'wig', n: '가발·헤어핀', x: 0.333, y: 0.160, s: '화상·감염 예방', icon: 'wig' },
    { k: 'underwear', n: '속옷', x: 0.430, y: 0.735, s: '수술복으로 갈아입음', icon: 'underwear' },
    { k: 'makeup', n: '화장(립·페디큐어)', x: 0.260, y: 0.620, s: '피부·혈액순환 관찰 방해 예방', icon: 'makeup' }
  ];
  /* v2.40.0 — 직접 조작 좌표(프레임 uv 0..1) · rx·ry 는 프레임 가로/세로 대비 반경 */
  var POS = {
    chart: { x: 0.611, y: 0.479, rx: 0.085, ry: 0.135 },
    wrist: { x: 0.495, y: 0.570 }, consent: { x: 0.760, y: 0.635 }, mark: { x: 0.385, y: 0.700 },
    qOpen: { x: 0.400, y: 0.110 }, qClosed: { x: 0.550, y: 0.110 }, explain: { x: 0.800, y: 0.130 },
    headboard: { x: 0.100, y: 0.550, rx: 0.075, ry: 0.110 },
    cup: { x: 0.680, y: 0.665 }, meal: { x: 0.885, y: 0.665 }, outbin: { x: 0.500, y: 0.840, rx: 0.100, ry: 0.085 },
    ask: { x: 0.400, y: 0.115 }, chartHot: { x: 0.600, y: 0.400 },
    cuffT: { x: 0.432, y: 0.535, rx: 0.050, ry: 0.070 }, tempT: { x: 0.365, y: 0.565, rx: 0.045, ry: 0.065 },
    teeth: { x: 0.130, y: 0.800 }, valuables: { x: 0.880, y: 0.480 },
    wristPatch: { x: 0.860, y: 0.260, rx: 0.085, ry: 0.160 },
    abdomen: { x: 0.425, y: 0.645, rx: 0.100, ry: 0.135 },
    pillow: { x: 0.500, y: 0.785, rx: 0.120, ry: 0.090 },
    cough: { x: 0.470, y: 0.600 }, position: { x: 0.130, y: 0.800 }, leg: { x: 0.720, y: 0.820 }, teach: { x: 0.620, y: 0.100 },
    mouthpiece: { x: 0.440, y: 0.470 },
    gownZ: { x: 0.420, y: 0.500, rx: 0.080, ry: 0.105 }, blanketZ: { x: 0.500, y: 0.760, rx: 0.105, ry: 0.085 },
    ivHot: { x: 0.550, y: 0.520 }, drainHot: { x: 0.330, y: 0.720 }, abxHot: { x: 0.760, y: 0.280 }, voidHot: { x: 0.360, y: 0.100 },
    rail: { x: 0.500, top: 0.160, bot: 0.760 }
  };
  var BR_HOLD = 2.4;         /* 심호흡 가이드 홀드(초) — 3초 홀드 호흡 가이드 */
  var SP_EXH = 1.1;          /* 스파이로미터 내쉬기 홀드(초) */
  var SP_RISE = 2.2;         /* 공이 기준선까지 올라가는 시간(초) */
  var SP_ZONE = 0.85;        /* 기준선(목표 구역) 진입 공 높이 0..1 */
  var SP_HOLD = 3.0;         /* 기준선 3~5초 유지 */
  var SKIN_T = 3.0;          /* 제모크림 제품 설명서 제시 시간(초) */
  var SKIN_NEED = 0.85;      /* 커버리지 목표 85% */
  var SKIN_COLS = 6, SKIN_ROWS = 5;
  var LAB_NAMES = { bt: '체온(BT)', bp: '혈압(BP)', spo2: 'SpO₂', lab: 'CBC·응고·혈당', cxr: '흉부 X선', meds: '복용약' };

  /* ── SVG 아이콘 (48×48, 통일 외곽선 · 일러스트는 assets/vs·en 재사용) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'dset': return '<svg viewBox="0 0 48 48"><rect x="6" y="10" width="36" height="28" rx="4" ' + f('#eef5fb') + o + '/><path d="M6 20 h36 M24 10 v-4 M18 10 v4 M30 10 v4" ' + o + '/><path d="M12 30 c6 -1 10 -4 12 -8" fill="none" ' + o + '/><circle cx="34" cy="30" r="4" ' + f('#9fd0f5') + o + '/></svg>';
      case 'nelaton': return '<svg viewBox="0 0 48 48"><path d="M8 38 c10 -2 16 -10 18 -18 c1.4 -5 5.4 -8 10 -6" fill="none" ' + o + '/><rect x="6" y="32" width="11" height="9" rx="2.4" ' + f('#eaf6ff') + o + '/><circle cx="37" cy="13" r="3.4" ' + f('#cfe5f8') + o + '/><path d="M14 30 c5 -2 9 -6 11 -11" fill="none" stroke="#7fb4e8" stroke-width="1.8"/></svg>';
      case 'gloves': return '<svg viewBox="0 0 48 48"><path d="M17 40 v-12 l-4 -8 a2.4 2.4 0 0 1 4.4 -1.8 l3.6 6 v-14 a2.4 2.4 0 0 1 4.8 0 v11 v-13 a2.4 2.4 0 0 1 4.8 0 v13 v-9 a2.4 2.4 0 0 1 4.8 0 v11 l2 -3 a2.2 2.2 0 0 1 4 2 l-5 9 v9 z" ' + f('#e3f1fb') + o + '/></svg>';
      case 'boxglv': return '<svg viewBox="0 0 48 48"><rect x="9" y="20" width="30" height="20" rx="3" ' + f('#fdf1d8') + o + '/><path d="M15 20 v-6 a3 3 0 0 1 3 -3 h12 a3 3 0 0 1 3 3 v6" fill="none" ' + o + '/><path d="M18 28 h12 M18 33 h8" stroke="#b08a4a" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'swab': return '<img src="assets/vs/swab.webp" alt="" draggable="false">';
      case 'antiseptic': return '<svg viewBox="0 0 48 48"><rect x="15" y="16" width="18" height="25" rx="4" ' + f('#f2c27a') + o + '/><rect x="18" y="22" width="12" height="11" rx="2" ' + f('#fff4dd') + o + '/><path d="M20 16 v-5 h8 v5" fill="none" ' + o + '/><path d="M24 9 v-3" ' + o + '/></svg>';
      case 'lubri': return '<svg viewBox="0 0 48 48"><path d="M14 34 h20 a3 3 0 0 0 3 -3 v-8 l-4 -5 h-18 l-4 5 v8 a3 3 0 0 0 3 3 z" ' + f('#dff3ff') + o + '/><path d="M15 18 l-4 -6 h26 l-4 6" ' + f('#ffffff') + o + '/><rect x="19" y="24" width="10" height="6" rx="1.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'bowl': return '<svg viewBox="0 0 48 48"><path d="M7 22 h34 a17 12 0 0 1 -34 0 z" ' + f('#e6eef4') + o + '/><path d="M7 22 h34" ' + o + '/><path d="M14 22 c3 4 5 6 10 7" fill="none" stroke="#7fb4e8" stroke-width="1.8"/></svg>';
      case 'drape': return '<svg viewBox="0 0 48 48"><rect x="6" y="12" width="36" height="24" rx="4" ' + f('#cfe5f8') + o + '/><path d="M6 22 h36 M18 12 v24 M30 12 v24" stroke="#7fa9c9" stroke-width="1.8" fill="none"/></svg>';
      case 'holetowel': return '<svg viewBox="0 0 48 48"><rect x="6" y="12" width="36" height="24" rx="4" ' + f('#f6fbff') + o + '/><ellipse cx="24" cy="24" rx="6.5" ry="7.5" ' + f('#dceefc') + o + '/><path d="M6 20 h36 M6 28 h36" stroke="#9fc0dc" stroke-width="1.6" fill="none"/></svg>';
      case 'specimen': return '<svg viewBox="0 0 48 48"><path d="M14 16 h20 l-2 24 a3 3 0 0 1 -3 2.6 h-10 a3 3 0 0 1 -3 -2.6 z" ' + f('#ffffff') + o + '/><rect x="13" y="11" width="22" height="5" rx="2" ' + f('#e4574f') + o + '/><path d="M15 26 h18 l-1.4 13 h-15.2 z" ' + f('#f6d67a') + ' stroke="none"/><rect x="18" y="29" width="12" height="7" rx="1.4" ' + f('#ffffff') + ' stroke="#b08a4a" stroke-width="1.6"/></svg>';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="17" y="18" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="23" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 18 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'urinal': return '<svg viewBox="0 0 48 48"><path d="M13 14 h22 v18 a6 6 0 0 1 -6 6 h-10 a6 6 0 0 1 -6 -6 z" ' + f('#eaf6ff') + o + '/><path d="M13 14 l4 -7 h14 l4 7" fill="none" ' + o + '/><path d="M15 26 h18 v6 a4 4 0 0 1 -4 4 h-10 a4 4 0 0 1 -4 -4 z" ' + f('#f1c96d') + ' stroke="none"/><path d="M19 16 v6 M24 16 v8 M29 16 v5" stroke="#7fa3c2" stroke-width="1.6"/></svg>';
      case 'foley': return '<svg viewBox="0 0 48 48"><path d="M8 38 c10 -2 16 -9 18 -17 c1.6 -5 5 -8 9 -6" fill="none" ' + o + '/><circle cx="36" cy="13" r="6" ' + f('#f9d5d0') + o + '/><rect x="6" y="32" width="11" height="9" rx="2.4" ' + f('#eaf6ff') + o + '/><path d="M35 6 v-3 M40 6 l3 -3" ' + o + '/></svg>';
      case 'syringe': return '<svg viewBox="0 0 48 48"><path d="M9 39 L15 33" ' + o + '/><rect x="13" y="17" width="22" height="12" rx="2.4" transform="rotate(-45 24 24)" ' + f('#ffffff') + o + '/><path d="M17 20 l14 10 M40 8 l-5 5" ' + o + '/><path d="M36 12 l6 6" ' + o + '/><path d="M20 22 l8 8" stroke="#7fb4e8" stroke-width="1.8" fill="none"/></svg>';
      case 'urinebag': return '<svg viewBox="0 0 48 48"><rect x="14" y="14" width="20" height="26" rx="5" ' + f('#eaf6ff') + o + '/><path d="M24 14 v-6 M18 14 h12" ' + o + '/><path d="M16 30 h16 v6 a4 4 0 0 1 -4 4 h-8 a4 4 0 0 1 -4 -4 z" ' + f('#f1c96d') + ' stroke="none"/></svg>';
      case 'vaseline': return '<svg viewBox="0 0 48 48"><rect x="12" y="18" width="24" height="20" rx="4" ' + f('#f3e2c0') + o + '/><rect x="12" y="12" width="24" height="7" rx="2.4" ' + f('#ffffff') + o + '/><path d="M18 28 h12 M18 33 h8" stroke="#b08a4a" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'pillcard': return '<svg viewBox="0 0 48 48"><rect x="10" y="9" width="28" height="30" rx="4" ' + f('#ffffff') + o + '/><rect x="15" y="14" width="18" height="7" rx="1.6" ' + f('#dceefc') + o + '/><path d="M15 27 h18 M15 32 h11" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'catheter': return '<svg viewBox="0 0 48 48"><path d="M10 36 c8 -2 12 -8 14 -16 c1.6 -6 6 -8 10 -6" fill="none" ' + o + '/><rect x="8" y="32" width="10" height="8" rx="2.4" ' + f('#eaf6ff') + o + '/><circle cx="36" cy="14" r="4" ' + f('#cfe5f8') + o + '/></svg>';
      case 'biohazard': return '<svg viewBox="0 0 48 48"><rect x="13" y="8" width="22" height="6" rx="2" ' + f('#f3a19c') + o + '/><path d="M11 14 h26 l-3 27 a3 3 0 0 1 -3 3 h-14 a3 3 0 0 1 -3 -3 z" ' + f('#e4574f') + o + '/><rect x="18" y="22" width="12" height="10" rx="1.6" ' + f('#ffffff') + ' stroke="#9c252c" stroke-width="1.8"/></svg>';
      case 'pack': return '<svg viewBox="0 0 48 48"><rect x="9" y="12" width="30" height="26" rx="4" ' + f('#eef5fb') + o + '/><path d="M9 20 h30 M18 12 v-3 h12 v3" ' + o + '/><path d="M18 30 h12" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'tape': return '<svg viewBox="0 0 48 48"><rect x="7" y="16" width="34" height="16" rx="4" ' + f('#fff3d6') + o + '/><path d="M15 20 v8 M22 20 v8 M29 20 v8" stroke="#c9a45c" stroke-width="1.8" stroke-linecap="round"/><path d="M7 24 h34" stroke="#c9a45c" stroke-width="1.4" stroke-dasharray="2 3"/></svg>';
      case 'nssyr': return '<svg viewBox="0 0 48 48"><path d="M9 39 L15 33" ' + o + '/><rect x="13" y="17" width="22" height="12" rx="2.4" transform="rotate(-45 24 24)" ' + f('#e6f7ee') + o + '/><path d="M17 20 l14 10 M40 8 l-5 5" ' + o + '/><path d="M36 12 l6 6" ' + o + '/><circle cx="24" cy="24" r="2" fill="#4fae7f"/><circle cx="28" cy="21" r="1.4" fill="#4fae7f"/><circle cx="21" cy="27" r="1.4" fill="#4fae7f"/></svg>';
      case 'glycerin': return '<svg viewBox="0 0 48 48"><rect x="16" y="16" width="16" height="25" rx="4" ' + f('#f4d58b') + o + '/><rect x="19" y="8" width="10" height="8" rx="2" ' + f('#ffffff') + o + '/><rect x="19" y="23" width="10" height="9" rx="2" ' + f('#ffffff') + o + '/><path d="M21 27 h6 M21 30 h4" stroke="#b08a4a" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'glyconc': return '<svg viewBox="0 0 48 48"><rect x="16" y="16" width="16" height="25" rx="4" ' + f('#f2c27a') + o + '/><rect x="19" y="8" width="10" height="8" rx="2" ' + f('#ffffff') + o + '/><path d="M24 23 v9 M24 36 v1.6" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/></svg>';
      case 'warmwater': return '<svg viewBox="0 0 48 48"><path d="M8 24 h32 a16 11 0 0 1 -32 0 z" ' + f('#dff0fb') + o + '/><path d="M8 24 h32" ' + o + '/><path d="M17 18 c-2 -3 2 -5 0 -8 M24 17 c-2 -3 2 -5 0 -8 M31 18 c-2 -3 2 -5 0 -8" fill="none" stroke="#7fb4e8" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'coldwater': return '<svg viewBox="0 0 48 48"><path d="M8 24 h32 a16 11 0 0 1 -32 0 z" ' + f('#bfe1fa') + o + '/><path d="M8 24 h32" ' + o + '/><path d="M24 10 v12 M19 13 l10 6 M29 13 l-10 6" stroke="#3f86c9" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'hotwater': return '<svg viewBox="0 0 48 48"><path d="M8 24 h32 a16 11 0 0 1 -32 0 z" ' + f('#f8c9b8') + o + '/><path d="M8 24 h32" ' + o + '/><path d="M17 18 c-2 -3 2 -5 0 -8 M31 18 c-2 -3 2 -5 0 -8" fill="none" stroke="#d9644a" stroke-width="2.2" stroke-linecap="round"/><path d="M24 17 c-2 -3 2 -5 0 -8" fill="none" stroke="#d9644a" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'tissue': return '<svg viewBox="0 0 48 48"><rect x="8" y="22" width="32" height="16" rx="4" ' + f('#eef5fb') + o + '/><path d="M17 22 c1 -8 5 -11 12 -10 c-2 3 -4 6 -4 10" ' + f('#ffffff') + o + '/><path d="M13 30 h22" stroke="#9fc0dc" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'bedpan': return '<svg viewBox="0 0 48 48"><path d="M9 20 c0 -4 6 -6 15 -6 s15 2 15 6 l-3 11 c-2 5 -7 7 -12 7 s-10 -2 -12 -7 z" ' + f('#dfe8ee') + o + '/><ellipse cx="24" cy="20" rx="14" ry="4.4" ' + f('#f6fbfe') + o + '/><path d="M15 36 h18" ' + o + '/></svg>';
      case 'thermo': return '<svg viewBox="0 0 48 48"><path d="M22 10 a4 4 0 0 1 8 0 v18 a8 8 0 1 1 -8 0 z" ' + f('#ffffff') + o + '/><circle cx="26" cy="34" r="4.6" fill="#e4574f"/><path d="M26 34 v-18" stroke="#e4574f" stroke-width="3" stroke-linecap="round"/><path d="M31 14 h5 M31 19 h4 M31 24 h5" stroke="#7fa3c2" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'tray': return '<svg viewBox="0 0 48 48"><rect x="6" y="18" width="36" height="18" rx="4" ' + f('#e6eef4') + o + '/><path d="M10 22 h28" stroke="#9fc0dc" stroke-width="1.8" stroke-linecap="round"/><path d="M14 30 h20" stroke="#9fc0dc" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'tube': return '<svg viewBox="0 0 48 48"><path d="M10 36 c10 -2 16 -9 19 -17 c1.8 -5 5.4 -8 10 -6" fill="none" ' + o + '/><circle cx="39" cy="13" r="3.2" ' + f('#cfe5f8') + o + '/><path d="M11 30 l8 8" ' + o + '/><path d="M22 24 c4 -2 7 -5 9 -9" fill="none" stroke="#7fb4e8" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'spirometer': return '<svg viewBox="0 0 48 48"><rect x="15" y="6" width="18" height="30" rx="5" ' + f('#eaf6ff') + o + '/><path d="M15 13 h18 M15 19 h18 M15 25 h18" fill="none" stroke="#8fb8d6" stroke-width="2"/><circle cx="21" cy="23" r="2.4" ' + f('#f2c27a') + o + '/><circle cx="27" cy="20" r="2.4" ' + f('#f2c27a') + o + '/><circle cx="24" cy="16.6" r="2.4" ' + f('#f2c27a') + o + '/><path d="M24 36 v4 h9 v4" fill="none" ' + o + '/></svg>';
      case 'clipper': return '<svg viewBox="0 0 48 48"><rect x="14" y="16" width="20" height="26" rx="5" ' + f('#dfe8f2') + o + '/><path d="M17 16 v-6 h14 v6" ' + f('#c9d8e6') + o + '/><path d="M18 10 v-5 M22 10 v-6 M26 10 v-6 M30 10 v-5" ' + o + '/><circle cx="24" cy="29" r="3.4" ' + f('#9fd0f5') + o + '/><path d="M20 37 h8" ' + o + '/></svg>';
      case 'cream': return '<svg viewBox="0 0 48 48"><path d="M15 18 h18 l-3 24 a3 3 0 0 1 -3 2.6 h-6 a3 3 0 0 1 -3 -2.6 z" ' + f('#ffffff') + o + '/><rect x="18" y="10" width="12" height="8" rx="2" ' + f('#cfe5f8') + o + '/><rect x="18" y="26" width="12" height="8" rx="1.6" ' + f('#d9f1e6') + ' stroke="#4fae7f" stroke-width="1.8"/><path d="M20 30 h8" stroke="#4fae7f" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'soap': return '<svg viewBox="0 0 48 48"><rect x="16" y="20" width="16" height="21" rx="4" ' + f('#e6f7ee') + o + '/><path d="M21 20 v-5 h12 v4" fill="none" ' + o + '/><circle cx="34" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/><path d="M20 28 c3 2 6 2 8 0" stroke="#4fae7f" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
      case 'checklist': return '<svg viewBox="0 0 48 48"><rect x="11" y="8" width="26" height="33" rx="4" ' + f('#ffffff') + o + '/><rect x="18" y="5" width="12" height="6" rx="2" ' + f('#cfe5f8') + o + '/><path d="M15 18 l2.4 2.4 l4 -4.4 M15 27 l2.4 2.4 l4 -4.4 M15 36 l2.4 2.4 l4 -4.4" fill="none" stroke="#12906c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 19 h8 M24 28 h8 M24 37 h5" stroke="#7fa3c2" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'gown': return '<svg viewBox="0 0 48 48"><path d="M17 10 l7 5 l7 -5 l6 5 l-2 8 l-3 -1 v19 h-16 v-19 l-3 1 l-2 -8 z" ' + f('#dff0fb') + o + '/><path d="M24 15 v14" stroke="#7fb4e8" stroke-width="1.8" stroke-dasharray="3 3"/></svg>';
      case 'pillow': return '<svg viewBox="0 0 48 48"><path d="M8 18 c0 -3 3 -5 6 -5 h20 c3 0 6 2 6 5 v12 c0 3 -3 5 -6 5 h-20 c-3 0 -6 -2 -6 -5 z" ' + f('#f4f9ff') + o + '/><path d="M14 22 c5 2 15 2 20 0 M14 27 c5 2 15 2 20 0" fill="none" stroke="#b9d0e2" stroke-width="1.8"/></svg>';
      case 'curtain': return '<svg viewBox="0 0 48 48"><path d="M7 10 h34" ' + o + '/><path d="M10 10 c2 10 0 20 2 30 M18 10 c2 10 0 20 2 30 M26 10 c2 10 0 20 2 30 M34 10 c2 10 0 20 2 30" fill="none" ' + o + '/><rect x="7" y="9" width="34" height="5" rx="2" ' + f('#cfe5f8') + o + '/></svg>';
      case 'stockings': return '<svg viewBox="0 0 48 48"><path d="M16 8 h12 v16 c0 4 5 7 6 11 c1 4 -3 8 -8 7 c-5 -1 -10 -5 -10 -10 z" ' + f('#dfe8f2') + o + '/><path d="M16 13 h12 M17 30 c4 2 8 4 15 6" fill="none" stroke="#7fa3c2" stroke-width="1.8"/></svg>';
      case 'razor': return '<svg viewBox="0 0 48 48"><path d="M12 14 h20 l4 10 h-28 z" ' + f('#eef5fb') + o + '/><path d="M14 24 v14 M30 24 v14" ' + o + '/><path d="M14 38 h16" ' + o + '/><path d="M10 10 l28 28 M38 10 l-28 28" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'drain': return '<svg viewBox="0 0 48 48"><rect x="14" y="14" width="16" height="20" rx="6" ' + f('#eaf6ff') + o + '/><path d="M22 14 v-6 M18 34 l-6 8" fill="none" ' + o + '/><path d="M17 26 h10 v5 a3 3 0 0 1 -3 3 h-4 a3 3 0 0 1 -3 -3 z" ' + f('#f1c96d') + ' stroke="none"/></svg>';
      case 'pca': return '<svg viewBox="0 0 48 48"><rect x="11" y="12" width="26" height="28" rx="5" ' + f('#ffffff') + o + '/><rect x="15" y="16" width="18" height="8" rx="2" ' + f('#dceefc') + o + '/><circle cx="24" cy="31" r="4.4" ' + f('#9fd0f5') + o + '/><path d="M24 8 v4" ' + o + '/></svg>';
      case 'papertowel': return '<svg viewBox="0 0 48 48"><rect x="10" y="16" width="28" height="22" rx="4" ' + f('#f6fbff') + o + '/><path d="M10 22 h28 M17 16 v22 M24 16 v22 M31 16 v22" fill="none" stroke="#b9d0e2" stroke-width="1.6"/><path d="M10 16 c4 -6 24 -6 28 0" fill="none" ' + o + '/></svg>';
      case 'denture': return '<svg viewBox="0 0 48 48"><path d="M10 18 c2 -5 6 -8 14 -8 s12 3 14 8 c1 4 -1 6 -2 10 c-1 5 -2 8 -4 8 c-3 0 -3 -6 -8 -6 s-5 6 -8 6 c-2 0 -3 -3 -4 -8 c-1 -4 -3 -6 -2 -10 z" ' + f('#ffffff') + o + '/><path d="M14 19 h20 M17 25 h14" fill="none" stroke="#8fb8d6" stroke-width="1.8"/></svg>';
      case 'hearing': return '<svg viewBox="0 0 48 48"><path d="M15 30 c0 -10 5 -16 11 -16 c5 0 9 4 9 9 c0 4 -3 6 -5 9 c-1 2 -1 5 -4 6 c-3 1 -7 -1 -8 -5 z" ' + f('#e6f0f8') + o + '/><circle cx="26" cy="23" r="4" ' + f('#cfe5f8') + o + '/><path d="M13 36 c2 4 6 6 10 6" fill="none" stroke="#7fb4e8" stroke-width="2"/></svg>';
      case 'glasses': return '<svg viewBox="0 0 48 48"><circle cx="16" cy="26" r="7" ' + f('#eaf6ff') + o + '/><circle cx="32" cy="26" r="7" ' + f('#eaf6ff') + o + '/><path d="M23 26 h2 M9 24 l-4 -3 M39 24 l4 -3" ' + o + '/></svg>';
      case 'contact': return '<svg viewBox="0 0 48 48"><rect x="10" y="22" width="28" height="12" rx="4" ' + f('#eaf6ff') + o + '/><ellipse cx="17" cy="22" rx="6" ry="3" ' + f('#cfe5f8') + o + '/><ellipse cx="31" cy="22" rx="6" ry="3" ' + f('#cfe5f8') + o + '/><path d="M24 34 v4" ' + o + '/></svg>';
      case 'jewelry': return '<svg viewBox="0 0 48 48"><circle cx="24" cy="31" r="8" ' + f('#f6e6b8') + o + '/><circle cx="24" cy="31" r="4" ' + f('#eaf6ff') + o + '/><path d="M12 14 c4 6 20 6 24 0" fill="none" ' + o + '/><circle cx="24" cy="18" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'manicure': return '<svg viewBox="0 0 48 48"><rect x="15" y="22" width="18" height="16" rx="4" ' + f('#f4c7d4') + o + '/><rect x="20" y="10" width="8" height="12" rx="2" ' + f('#ffffff') + o + '/><path d="M20 10 v-4 h8 v4" ' + f('#e4574f') + o + '/><path d="M19 30 h10" stroke="#b0647c" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'wig': return '<svg viewBox="0 0 48 48"><path d="M10 30 c0 -14 6 -22 14 -22 s14 8 14 22 c0 5 -3 8 -6 8 c-2 0 -3 -2 -3 -5 c0 -4 -1 -9 -5 -9 s-5 5 -5 9 c0 3 -1 5 -3 5 c-3 0 -6 -3 -6 -8 z" ' + f('#c9a06a') + o + '/><path d="M18 22 c3 2 9 2 12 0" fill="none" stroke="#8c6a3c" stroke-width="1.8"/></svg>';
      case 'underwear': return '<svg viewBox="0 0 48 48"><path d="M10 16 h28 l-3 10 c-1 5 -5 10 -11 10 c-6 0 -10 -5 -11 -10 z" ' + f('#eef5fb') + o + '/><path d="M10 16 c3 4 25 4 28 0" fill="none" ' + o + '/></svg>';
      case 'makeup': return '<svg viewBox="0 0 48 48"><rect x="19" y="20" width="10" height="20" rx="2" ' + f('#f6d67a') + o + '/><path d="M21 20 l1 -7 h4 l1 7" ' + f('#e4574f') + o + '/><path d="M19 28 h10" ' + o + '/></svg>';
      case 'teeth': return '<svg viewBox="0 0 48 48"><path d="M16 12 c4 -4 12 -4 16 0 c3 4 1 10 0 16 c-1 6 -2 10 -5 10 c-2 0 -2 -6 -3 -6 s-1 6 -3 6 c-3 0 -4 -4 -5 -10 c-1 -6 -3 -12 0 -16 z" ' + f('#ffffff') + o + '/><path d="M21 24 l-2 4" stroke="#d8435f" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'valuables': return '<svg viewBox="0 0 48 48"><rect x="9" y="16" width="30" height="22" rx="4" ' + f('#e6eef4') + o + '/><path d="M14 16 v-4 a10 10 0 0 1 20 0 v4" fill="none" ' + o + '/><circle cx="24" cy="26" r="3.4" ' + f('#f2c27a') + o + '/><path d="M24 29 v4" ' + o + '/></svg>';
      case 'band': return '<svg viewBox="0 0 48 48"><rect x="6" y="18" width="36" height="14" rx="7" fill="#eaf6ff" stroke="' + OUT + '" stroke-width="2.6"/><rect x="15" y="21" width="18" height="8" rx="2" fill="#ffffff" stroke="#7fa3c2" stroke-width="2"/><path d="M20 25 h8" stroke="#5b7a90" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'consent': return '<svg viewBox="0 0 48 48"><rect x="10" y="6" width="28" height="36" rx="4" fill="#ffffff" stroke="' + OUT + '" stroke-width="2.6"/><path d="M16 14 h16 M16 20 h16 M16 26 h8" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/><path d="M17 35 c3 -4 5 1 8 -3 c2 -2 4 0 7 -2" fill="none" stroke="#1f5f9e" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'cup': return '<svg viewBox="0 0 48 48"><path d="M13 12 h22 l-2 28 a4 4 0 0 1 -4 3.4 h-10 a4 4 0 0 1 -4 -3.4 z" fill="#eaf6ff" stroke="' + OUT + '" stroke-width="2.6"/><path d="M15 22 h18 l-1.4 18 h-15.2 z" fill="#bfe1fa" stroke="none"/><path d="M17 8 c-2 3 2 5 0 8 M24 7 c-2 3 2 5 0 8 M31 8 c-2 3 2 5 0 8" fill="none" stroke="#3f86c9" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'meal': return '<svg viewBox="0 0 48 48"><rect x="5" y="22" width="38" height="14" rx="5" fill="#e6eef4" stroke="' + OUT + '" stroke-width="2.6"/><path d="M11 22 c2 -8 24 -8 26 0" fill="#f6d67a" stroke="' + OUT + '" stroke-width="2.4"/><circle cx="16" cy="19" r="3" fill="#ffffff" stroke="' + OUT + '" stroke-width="1.8"/><circle cx="24" cy="18" r="3" fill="#9fd0f5" stroke="' + OUT + '" stroke-width="1.8"/><circle cx="32" cy="19" r="3" fill="#b7e4c7" stroke="' + OUT + '" stroke-width="1.8"/><path d="M10 29 h28" stroke="#9fc0dc" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'sign': return '<svg viewBox="0 0 48 48"><rect x="6" y="8" width="36" height="26" rx="4" fill="#ffffff" stroke="' + OUT + '" stroke-width="2.6"/><path d="M6 12 a4 4 0 0 1 4 -4 h28 a4 4 0 0 1 4 4 v5 h-36 z" fill="#1f5f9e" stroke="' + OUT + '" stroke-width="2.4"/><text x="24" y="16" text-anchor="middle" font-size="7.4" font-weight="800" fill="#ffffff">NPO</text><path d="M12 24 h24 M12 29 h16" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/><path d="M24 34 v6 M20 40 h8" stroke="' + OUT + '" stroke-width="2.6" stroke-linecap="round"/></svg>';
      case 'cuff': return '<svg viewBox="0 0 48 48"><rect x="7" y="16" width="34" height="20" rx="6" fill="#dfe8f2" stroke="' + OUT + '" stroke-width="2.6"/><circle cx="33" cy="26" r="7" fill="#ffffff" stroke="' + OUT + '" stroke-width="2.2"/><path d="M33 26 l3 -3" stroke="#d8435f" stroke-width="2.2" stroke-linecap="round"/><path d="M7 22 h9 M7 30 h9" stroke="#7fa3c2" stroke-width="2" stroke-linecap="round"/><path d="M15 36 c2 6 8 7 12 4" fill="none" stroke="' + OUT + '" stroke-width="2.4" stroke-linecap="round"/></svg>';
      case 'gauze': return '<svg viewBox="0 0 48 48"><rect x="8" y="14" width="32" height="22" rx="4" fill="#f6fbff" stroke="' + OUT + '" stroke-width="2.6"/><path d="M8 21 h32 M8 29 h32 M18 14 v22 M30 14 v22" fill="none" stroke="#b9d0e2" stroke-width="1.8"/><path d="M13 17 l4 4 M30 26 l4 4" stroke="#7fb4e8" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'blanket': return '<svg viewBox="0 0 48 48"><rect x="7" y="12" width="34" height="26" rx="6" fill="#cfe5f8" stroke="' + OUT + '" stroke-width="2.6"/><path d="M7 20 c8 4 26 4 34 0 M7 28 c8 4 26 4 34 0" fill="none" stroke="#7fa9c9" stroke-width="2"/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    var n = String(name || '');
    if (/면도날|razor/i.test(n)) return 'razor';
    if (/클리퍼|전기면도/i.test(n)) return 'clipper';
    if (/제모크림|제모제/.test(n)) return 'cream';
    if (/스파이로|incentive/i.test(n)) return 'spirometer';
    if (/바셀린|지용성/.test(n)) return 'vaseline';
    if (/Foley|유치도뇨/.test(n)) return 'foley';
    if (/배액관|JP|Hemovac/i.test(n)) return 'drain';
    if (/PCA/i.test(n)) return 'pca';
    if (/항균|소독액|비누/.test(n)) return 'soap';
    if (/체크리스트/.test(n)) return 'checklist';
    if (/수술복|환의/.test(n)) return 'gown';
    if (/손소독/.test(n)) return 'gelbottle';
    if (/기록지/.test(n)) return 'record';
    if (/장갑/.test(n)) return 'gloves';
    if (/거즈|휴지/.test(n)) return 'tissue';
    if (/종이수건|수건/.test(n)) return 'papertowel';
    if (/담요|베개/.test(n)) return 'pillow';
    if (/스크린|커튼/.test(n)) return 'curtain';
    if (/스타킹|압박/.test(n)) return 'stockings';
    if (/의치|틀니/.test(n)) return 'denture';
    if (/보청기/.test(n)) return 'hearing';
    if (/안경/.test(n)) return 'glasses';
    if (/콘택트|렌즈/.test(n)) return 'contact';
    if (/장신구|반지|목걸이|피어싱/.test(n)) return 'jewelry';
    if (/매니큐어|네일/.test(n)) return 'manicure';
    if (/가발/.test(n)) return 'wig';
    if (/속옷/.test(n)) return 'underwear';
    if (/화장|립|페디/.test(n)) return 'makeup';
    if (/치아/.test(n)) return 'teeth';
    if (/귀중품/.test(n)) return 'valuables';
    if (/체온계|혈압/.test(n)) return 'thermo';
    if (/폐기물/.test(n)) return 'biohazard';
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
  function fmtVol(v) { return String(Math.round(Number(v) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* ═══════════════════════════════════════════════════════════════
     상태 · 세션
     ═══════════════════════════════════════════════════════════════ */
  var S = null, M = null;

  function parsePatient(rxText, boot) {
    var t = String(rxText || '');
    var p = { name: '정OO', sex: '남', age: 45, regNo: '20261212', birth: '1981-05-14', room: '외과 3병동 302호',
              dx: '담석증', allergy: '없음', cc: '수술이 처음이라 너무 긴장돼요… 뭘 준비해야 하죠?' };
    var m = /^([가-힣A-Za-z]{1,6})\s*\(([남여])\s*\/\s*(\d+)\)/.exec(t);
    if (m) {
      p.name = m[1]; p.sex = m[2]; p.age = Number(m[3]);
      p.birth = (2026 - p.age) + '-05-14';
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
    else if (p.dx === '담석증') {
      if (/충수/.test(t)) p.dx = '급성 충수염';
      else if (/편도/.test(t)) p.dx = '만성 편도염';
      else if (/갑상선/.test(t)) p.dx = '갑상선 결절';
      else if (/유방/.test(t)) p.dx = '유방암';
      else if (/전립선|TURP/.test(t)) p.dx = '전립선비대증';
      else if (/고관절/.test(t)) p.dx = '고관절 골절';
      else if (/CABG|관상동맥/.test(t)) p.dx = '관상동맥질환';
      else if (/제왕절개/.test(t)) p.dx = '임신 39주(제왕절개 예정)';
      else if (/복부 수술/.test(t)) p.dx = '복부 종양, 수술 예정';
    }
    if (!p.birth) p.birth = (2026 - p.age) + '-05-14';
    return p;
  }
  function parseVitals(boot) {
    var v = null;
    if (boot && boot.vitals && boot.vitals.sys != null) {
      var b = boot.vitals;
      v = { bt: Math.round(Number(b.bt) * 10) / 10, hr: Number(b.hr) || 0, rr: Number(b.rr) || 0, sys: Number(b.sys) || 0, dia: Number(b.dia) || 0, spo2: Number(b.spo2) || 0 };
    }
    if (!v || !v.hr) v = { bt: 36.8, hr: 78, rr: 18, sys: 124, dia: 78, spo2: 98 };
    return v;
  }
  function rxSummary() {
    var t = S;
    if (!t) return '';
    var ord = '';
    try { ord = String((t.emr && t.emr.order) || '').trim(); } catch (e) {}
    if (!ord) ord = '복강경 담낭절제술 예정';
    return '수술 전 간호 · ' + ord;
  }
  function npoText() {
    if (S && S.npoBreak && S.npo && S.npo.brokenDone) return '금식 중 물 섭취 확인 → 즉시 수술실·담당 의사 보고, 수술 일정·금식 상태 재확인';
    return '전날 의사 지시 시간(자정)부터 물 포함 경구섭취 금지(NPO) · 장준비 교육';
  }
  function skinMethodName() {
    var m = S && S.skin ? S.skin.method : '';
    return m === 'clipper' ? '전기 클리퍼' : m === 'cream' ? '제모제(제모크림)' : m === 'razor' ? '일반 면도날' : '제모';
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
  function newCheck() { return { openQ: '', matched: { name: false, reg: false }, consent: false, marking: false, explained: false }; }
  function newNpo() { return { asked: false, intakeOk: false, brokenShown: false, brokenDone: false, brokenAct: '', allergy: false, edu: false, signOn: false, cupOut: false, mealOut: false }; }
  function newVit() { return { measured: false, bp: false, temp: false, lab: false, febShown: false, febDone: false, febAct: '', caught: {} }; }
  function newRemove() { return { rm: { denture: false, hearing: false, glasses: false, contact: false, jewelry: false, manicure: false, wig: false, underwear: false, makeup: false }, teeth: false, valuables: false }; }
  function skinCellList() {
    var out = [];
    for (var r = 0; r < SKIN_ROWS; r++) for (var c = 0; c < SKIN_COLS; c++) {
      var nx = ((c + 0.5) / SKIN_COLS) * 2 - 1, ny = ((r + 0.5) / SKIN_ROWS) * 2 - 1;
      if (nx * nx + ny * ny > 1.0) continue;
      out.push({ u: POS.abdomen.x + nx * POS.abdomen.rx * 0.90, v: POS.abdomen.y + ny * POS.abdomen.ry * 0.90 });
    }
    return out;
  }
  var SKIN_CELLS = skinCellList();
  function newSkin() {
    var cov = [], wcov = [];
    for (var k = 0; k < SKIN_CELLS.length; k++) { cov.push(false); wcov.push(false); }
    return { method: '', patch: false, exposed: true, applied: false, wiped: false, cleansed: false, hygiene: false, shower: false, rubbed: false,
             phase: 'patch', waitT: 0, cov: cov, wcov: wcov, covN: 0, wcovN: 0, total: SKIN_CELLS.length, check: false };
  }
  function newBreath() { return { deep: false, cough: false, splint: false, position: false, leg: false, legTaps: 0, teachBack: false, hin: 0, hout: 0, inDone: false, outDone: false }; }
  function newSpiro() { return { exhaleFirst: false, mode: '', deepIn: false, hold: '', exhaleSlow: false, freq: false, practice: false, mark: false, mp: false, vol: 0, holdT: 0, hex: 0, holding: false }; }
  function newVoid() { return { voided: false, iv: false, abx: false, gown: false, blanket: false, drain: false }; }
  function newFinal() { return { checklist: false, rails: false, waste: { sorted: { gloves: false, pack: false }, done: false }, restored: false, railV: 0.76 }; }
  function labAbnKeys() {
    if (!S) return [];
    var v = S.vitals, out = ['meds'];
    if (S.vit && S.vit.temp && S.febrile) out.unshift('bt');
    if (S.vit && S.vit.bp && (v.sys >= 140 || v.dia >= 90)) out.unshift('bp');
    if (S.vit && S.vit.bp && v.spo2 < 95) out.push('spo2');
    return out;
  }
  function labRows() {
    var v = S.vitals, abn = labAbnKeys();
    function isA(k) { return abn.indexOf(k) >= 0; }
    return [
      { k: 'bt', v: (S.vit && S.vit.temp) ? fmt1(v.bt) + ' ℃' : '측정 전', abn: isA('bt') },
      { k: 'bp', v: (S.vit && S.vit.bp) ? v.sys + '/' + v.dia + ' mmHg' : '측정 전', abn: isA('bp') },
      { k: 'spo2', v: v.spo2 + ' %', abn: isA('spo2') },
      { k: 'lab', v: 'WBC 6.2K · Hb 13.5 · PLT 240K · INR 1.05 · Glu 98', abn: false },
      { k: 'cxr', v: '이상 없음', abn: false },
      { k: 'meds', v: '아스피린(항혈소판제) — 중단·유지 담당 의사 확인', abn: isA('meds') }
    ];
  }
  function skinCovPct() { return S.skin.total ? S.skin.covN / S.skin.total : 0; }
  function skinWipePct() { return S.skin.total ? S.skin.wcovN / S.skin.total : 0; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }
  function recordChecks() {
    return [
      '수행 전 물과 비누로 손위생을 실시하고 처방·필요 물품을 준비했다',
      '대상자에게 개방형으로 이름을 확인하고 입원팔찌와 처방지를 대조했으며 수술 동의서·수술 부위 마킹을 확인했다',
      '전날 의사 지시 시간부터 물을 포함한 경구섭취 금지(NPO)와 장준비를 교육하고 알레르기·과거력·복용약을 확인했다',
      '기저 활력징후를 측정하고 혈액검사·혈당·응고검사 등 임상 검사를 확인했으며 이상 소견 시 담당 의사에게 보고했다',
      '의치·보청기·안경·콘택트렌즈·장신구·매니큐어·가발·속옷·화장을 제거하고 흔들리는 치아·귀중품을 확인했다',
      '손목 안쪽 제모제 피부 민감성 반응검사 후 문지르지 않고 도포·제품 설명서 시간 엄수 후 제거하고 수술 부위를 항균 세정했다',
      '심호흡·효과적인 기침(수술 부위 지지)·체위변경·다리운동을 교육하고 이해를 확인했다',
      '인센티브 스파이로미터 사용법(최대 내쉬기→깊게 들이마시기→3~5초 유지, 5~10회 반복·휴지기)을 교육하고 시범을 확인했다',
      '수술 전 배뇨·정맥로·항생제·전투약·수술복을 확인하고 최종 체크리스트·낙상 예방·폐기물 정리·마무리 손위생 후 기록했다'
    ];
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '정OO(남/45) 복강경 담낭절제술 예정. 수술 전 간호(심호흡 격려·피부준비·주의사항 교육)를 시행하세요.';
    var pt = parsePatient(rxText, boot);
    var v = parseVitals(boot);
    var caseId = '';
    try { caseId = String((boot && boot.osceCase && boot.osceCase.id) || '').split('|')[0]; } catch (e) {}
    var emr = (boot && boot.osceCase && boot.osceCase.emr) || null;
    var st = {
      id: 12, name: '12 수술 전 간호', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 600, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }), stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; }),
      patient: pt, rxText: rxText, vitals: v, emr: emr,
      caseId: caseId, peds: !!PEDS[caseId], anxCase: !!ANX[caseId],
      npoBreak: !!NPOBREAK[caseId], febrile: Math.round(Number(v.bt) * 10) / 10 >= 37.5,
      items: buildItems(),
      prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false,
      hyg: newHyg(), hyg3: newHygDone(),
      check: newCheck(), npo: newNpo(), vit: newVit(), remove: newRemove(), skin: newSkin(), breath: newBreath(), spiro: newSpiro(), voidiv: newVoid(), fin: newFinal(),
      record: newRecord(),
      armed: null, drag: null, hold: null, done: false, result: null, lastStepAt: Date.now(), _once: {},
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
    var d = document.createElement('div'); d.className = 'preop-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.preop-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (assets/preop/*.webp + assets/iv 재사용)
     ═══════════════════════════════════════════════════════════════ */
  function preopimg(href, x, y, w, h, fit) {
    return '<image href="assets/preop/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"' + (fit ? ' preserveAspectRatio="xMidYMid meet"' : ' preserveAspectRatio="none"') + '/>';
  }
  function vsimg(href, x, y, w, h) {
    return '<image href="assets/vs/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function preopSceneImg(file) {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + preopimg(file, 0, 0, 990, 605);
  }
  function svgDefs() {
    return '<defs>' +
      '<linearGradient id="preopCardG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e3f0fb"/><stop offset="1" stop-color="#cfe5f8"/></linearGradient>' +
      '</defs>';
  }
  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }
  function suppliesScene() { return preopSceneImg('preop_supplies.webp'); }
  function checklistScene() { return preopSceneImg('preop_checklist.webp'); }
  function skinScene() { return preopSceneImg('preop_skin_prep.webp'); }
  function spiroScene() { return preopSceneImg('preop_spirometer.webp'); }
  function wasteScene() {
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('waste_scene.webp', 0, 0, 990, 605);
    h += '<text x="305" y="550" text-anchor="middle" font-size="16" font-weight="800" fill="#7a5a0d">일반 폐기물함</text>' +
         '<text x="305" y="570" text-anchor="middle" font-size="12" font-weight="700" fill="#8f6b12">겉포장·포장재</text>';
    h += '<text x="682" y="550" text-anchor="middle" font-size="16" font-weight="800" fill="#8c2a2a">의료폐기물 전용 용기</text>' +
         '<text x="682" y="570" text-anchor="middle" font-size="12" font-weight="700" fill="#a84848">사용한 장갑·제모제 묻은 종이수건</text>';
    return h;
  }

  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    var HOME_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg>';
    var CHART_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg>';
    return '<div class="preop-root" id="preop-root">' +
      '<header class="preop-top">' +
        '<button type="button" class="preop-home" data-act="preop-home" aria-label="술기 목록으로">' + HOME_IC + '</button>' +
        '<div class="preop-ttl"><small>핵심기본간호술 4.1판 · 평가항목 12</small><b>수술 전 간호 · 심호흡·피부준비</b></div>' +
        '<div class="preop-hudsp"></div>' +
        '<div class="preop-hudright">' +
          '<button type="button" class="preop-pill" id="preop-hyg-soap" data-act="preop-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="preop-pill" id="preop-hyg-gel" data-act="preop-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="preop-clock">⏱ <span id="preop-elapsed">00:00</span><em>/ 10:00</em></div>' +
          '<div class="preop-score" id="preop-score">100<small>점</small><em id="preop-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="preop-chartbtn" data-act="preop-emr" aria-label="EMR 전자 의무기록 열기">' + CHART_IC + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="preop-stepbar"><b id="preop-steplabel">1/11 물품 준비</b><button type="button" class="preop-rxchip" id="preop-rxchip" aria-label="현재 처방"></button><div class="preop-prog" id="preop-prog"></div></div>' +
      '<div class="preop-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="preop-inst-tx"></p><div class="preop-ctawrap" id="preop-cta"></div></div>' +
      '<div class="preop-body">' +
        '<main class="preop-stage" id="preop-stage">' +
          '<div class="preop-frame" id="preop-frame">' +
            '<svg class="preop-svg" id="preop-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="preop-ov" id="preop-ov"></div>' +
          '</div>' +
          '<div class="preop-toasts" id="preop-toasts"></div>' +
        '</main>' +
        '<aside class="preop-tray" id="preop-tray">' +
          '<div class="preop-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="preop-traytitle">필요한 물품</span></b><small id="preop-traysub">눌러서 선택하거나 무대로 끌어다 놓으세요</small></div>' +
          '<div class="preop-tray-list" id="preop-tray-list"></div>' +
          '<div class="preop-tray-ind" id="preop-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="preop-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--preop-vh', h + 'px');
      M.root.style.setProperty('--preop-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#preop-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#preop-elapsed'), score: host.querySelector('#preop-score'), delta: host.querySelector('#preop-delta'),
      hygSoap: host.querySelector('#preop-hyg-soap'), hygGel: host.querySelector('#preop-hyg-gel'),
      steplabel: host.querySelector('#preop-steplabel'), prog: host.querySelector('#preop-prog'), instTx: host.querySelector('#preop-inst-tx'),
      stage: host.querySelector('#preop-stage'), frame: host.querySelector('#preop-frame'), svg: host.querySelector('#preop-svg'), ov: host.querySelector('#preop-ov'),
      cta: host.querySelector('#preop-cta'), toasts: host.querySelector('#preop-toasts'), tray: host.querySelector('#preop-tray'), trayList: host.querySelector('#preop-tray-list'),
      trayInd: host.querySelector('#preop-tray-ind'), trayTitle: host.querySelector('#preop-traytitle'), traySub: host.querySelector('#preop-traysub'), fx: host.querySelector('#preop-fx'),
      rxchip: host.querySelector('#preop-rxchip')
    };
    if (isFloatingBarEnv()) M.root.classList.add('preop-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '12preop|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__PREOP2_SESSION && window.__PREOP2_SESSION.key === sessionKey && window.__PREOP2_SESSION.S && !window.__PREOP2_SESSION.S.done) {
      S = window.__PREOP2_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(12);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__PREOP2_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    try { ['preop_supplies.webp', 'preop_skin_prep.webp', 'preop_spirometer.webp', 'preop_checklist.webp'].forEach(function (f) { var im = new Image(); im.src = 'assets/preop/' + f; }); } catch (ePre) {}
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-preopsim', '1');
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
    document.documentElement.removeAttribute('data-preopsim');
    M = null;
    if (!keepSession) { window.__PREOP2_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ preopsimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__PREOP2_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-preopsim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('preop-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    M.root.style.setProperty('--preop-fw', w + 'px');
    M.root.style.setProperty('--preop-fl', fl + 'px');
    M.root.style.setProperty('--preop-ft', ft + 'px');
    M.root.style.setProperty('--preop-fh', h + 'px');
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
    if (id === 'final') return 'hyg3';
    return '';
  }
  function hygDoneAt() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'check') return S.hyg.count > 0;
    if (id === 'final') return !!S.hyg3.done;
    if (id === 'prep') return false;
    if (i >= 2) return S.hyg.count > 0;
    return false;
  }
  function paintHud() {
    if (!M) return;
    var sc = M.refs.score;
    sc.className = 'preop-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="preop-delta"></em>';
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
    var rc = M.refs.rxchip || document.getElementById('preop-rxchip');
    if (rc && S) {
      rc.innerHTML = '처방 · <i class="tp tp-tab">PREOP</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
      rc.setAttribute('data-mode', 'preop');
    }
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') {
      var okN = S.items.filter(function (x) { return x.ok; }).length;
      return '처방(' + rxSummary() + ')을 확인하세요 — 필요 물품 ' + okN + '개를 눌러 카트에 담으세요. 일반 일회용 면도날·지용성 바셀린·Foley 유치도뇨관·수술 후 배액관·PCA는 함정 −2!';
    }
    if (step === 'check') {
      var ch = S.check;
      if (S.hyg.count < 1) return '① 상단 [손소독제]·[물과 비누]로 손위생 6단계(문지르기)를 수행하세요.';
      if (ch.openQ !== 'open') return '② 대상자에게 개방형으로 질문 — 말풍선 “성함이 어떻게 되세요?”를 누르세요 (폐쇄형은 −2).';
      if (!ch.matched.name || !ch.matched.reg) return '③ 입원팔찌를 차트(처방지) 위로 끌어다 놓아 성명·등록번호를 대조하세요.';
      if (!ch.consent) return '④ 수술 동의서를 차트 위로 끌어다 놓아 작성을 확인하세요 (누락 −2).';
      if (!ch.marking) return '⑤ 복부의 수술 부위 마킹 표시를 눌러 확인하세요 (누락 −2).';
      if (!ch.explained) return '⑥ 간호사 말풍선을 눌러 수술 설명·불안 사정을 하세요.';
      return '대상자 확인·동의서·마킹·설명 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'npo') {
      var np = S.npo;
      if (!np.signOn) return '① 금식(NPO) 안내판을 침상 헤드보드 위로 끌어다 붙이세요 — 물 포함 경구섭취 금지·장준비.';
      if (!np.cupOut || !np.mealOut) return '② 침상 옆 물컵·식판을 식기 반납함으로 끌어다 치우세요' + (np.cupOut ? '' : ' — 물컵') + (np.mealOut ? '' : ' — 식판') + '.';
      if (!np.asked) return '③ 대상자 말풍선을 눌러 마지막 경구섭취(물·음식)를 확인하세요.';
      if (S.npoBreak && np.brokenShown && !np.brokenDone) return '⚠ 금식 위반 — “아까 물을 마셨어요” → 즉시 수술실·담당 의사에게 보고하고 일정·금식을 재확인하세요!';
      if (!np.allergy) return '④ 차트를 눌러 알레르기·과거력·복용 약(항응고제·당뇨약 등)을 확인하세요.';
      return '금식(NPO)·알레르기·과거력 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'vitals') {
      var vt = S.vit;
      if (!vt.bp) return '① 우측 트레이의 혈압 커프를 환자 상완 위로 끌어다 놓아 측정하세요.';
      if (!vt.temp) return '② 전자 체온계를 환자 겨드랑이 위로 끌어다 놓아 측정하세요.';
      if (S.febrile && vt.febShown && !vt.febDone) return '⚠ 발열(BT ' + fmt1(S.vitals.bt) + '℃) — 담당 의사에게 보고하고 수술 일정·검사를 재확인하세요!';
      var caut = labAbnKeys().filter(function (k) { return !vt.caught[k]; });
      if (caut.length) return '③ 검사표에서 주의·이상 항목을 눌러 확인하세요 — 남음 ' + caut.length + '개 (' + caut.map(function (k) { return LAB_NAMES[k] || k; }).join('·') + ').';
      return '기저 V/S·임상 검사 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'remove') {
      var rm = S.remove.rm;
      var left = REMOVE_ITEMS.filter(function (it) { return !rm[it.k]; });
      if (left.length) return '몸에 붙은 제거 물품 ' + left.length + '개 — ' + left.slice(0, 3).map(function (x) { return x.n; }).join('·') + (left.length > 3 ? ' 등' : '') + '을 눌러 벗기거나 보관함으로 끌어다 놓으세요.';
      if (!S.remove.teeth) return '흔들리는 치아가 있는지 확인하세요 — 기도 삽관 시 치아 손상·흡인 예방.';
      if (!S.remove.valuables) return '귀중품은 병원 보관함에 잠그거나 가족이 보관하도록 안내하세요.';
      return '제거 물품·흔들리는 치아·귀중품 확인 완료 — [제거 완료 →]를 누르세요.';
    }
    if (step === 'skin') {
      var sk = S.skin;
      if (sk.phase === 'patch') return '① 제모크림을 손목 안쪽(패치 테스트) 위로 끌어다 놓아 민감성 반응을 확인하세요.';
      if (sk.phase === 'apply') return '② 제모크림을 수술 부위(복부: 유두선~서혜부 위) 위에서 문질러 전체를 덮으세요 — 커버리지 ' + Math.round(skinCovPct() * 100) + '%.';
      if (sk.phase === 'wait') return '③ 제품 설명서 제시 시간 대기 — ' + Math.ceil(sk.waitT) + '초 뒤에 닦아내세요 (조기 제거 −2).';
      if (sk.phase === 'wipe') return '④ 거즈로 복부를 문질러 제모크림을 닦아내세요 — 닦기 ' + Math.round(skinWipePct() * 100) + '% (주름·배꼽 포함).';
      if (!sk.check) return '⑤ 복부의 피부 상태 표시를 눌러 발적·상처 없음을 확인하세요.';
      return '수술 부위 피부 준비 완료 — [피부 준비 완료 →]를 누르세요.';
    }
    if (step === 'breathing') {
      var br = S.breath;
      if (!br.inDone) return '① [코로 들이마시기]를 3초 동안 꾹 누르고 계세요.';
      if (!br.outDone) return '② [입으로 천천히 내쉬기]를 3초 동안 꾹 누르고 계세요.';
      if (!br.splint) return '③ 베개를 절개 부위(복부) 위로 끌어다 놓아 지지(Splinting)를 준비하세요.';
      if (!br.cough) return '④ 가슴의 [효과적인 기침] 표시를 눌러 “하” 소리내어 기침하도록 교육하세요.';
      if (!br.position) return '⑤ [체위 변경] 표시를 눌러 2시간마다 체위 변경·조기이상을 확인하세요.';
      if (!br.leg) return '⑥ [발목 펌핑]을 2회 눌러 굽혔다 펴기 다리운동을 확인하세요 (' + br.legTaps + '/2).';
      if (!br.teachBack) return '⑦ 말풍선을 눌러 대상자 시범·이해도 확인(되묻기)을 하세요.';
      return '심호흡·기침·체위변경·다리운동 교육 완료 — [교육 완료 →]를 누르세요.';
    }
    if (step === 'spirometer') {
      var sp = S.spiro;
      if (!sp.mp) return '① 환자 입의 [마우스피스]를 눌러 물리게 하세요 — 입술로 꽉 물고 앉아 어깨 편하게.';
      if (!sp.exhaleFirst) return '② [숨 내쉬기]를 꾹 눌러 최대한 숨을 내쉬도록 지도하세요.';
      if (sp.hold !== '35') return '③ [들이마시기]를 꾹 눌러 공을 기준선까지 올리고 3~5초 유지하세요 — 현재 ' + (sp.holdT || 0).toFixed(1) + '초.';
      if (!sp.exhaleSlow) return '④ [천천히 내쉬기]를 꾹 눌러 숨을 내쉬도록 지도하세요.';
      return '인센티브 스파이로미터 사용법 실습 완료 — [교육 완료 →]를 누르세요.';
    }
    if (step === 'voidiv') {
      var vd = S.voidiv;
      if (!vd.gown) return '① 수술복(환의)을 환자 위로 끌어다 놓으세요.';
      if (!vd.blanket) return '② 담요를 환자 다리 위로 끌어다 놓아 정돈하세요.';
      if (!vd.iv) return '③ 팔의 [IV 라인] 표시를 눌러 정맥로 개방성을 확인하세요.';
      if (!vd.drain) return '④ 복부의 [배액관 여부] 표시를 눌러 배액관이 없음을 확인하세요.';
      if (!vd.abx) return '⑤ 링거대의 [항생제·전투약] 라벨을 눌러 확인하세요.';
      if (!vd.voided) return '⑥ 말풍선을 눌러 수술 전 화장실 다녀오기(자연배뇨)를 안내하세요.';
      return '배뇨·정맥로·항생제·전투약·수술복 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'final') {
      var fn = S.fin;
      if (!fn.checklist) return '① 수술 전 체크리스트를 최종 확인하세요 — 동의서·마킹·NPO·제거 물품·V/S·검사.';
      if (!fn.rails) return '② 침대 난간 손잡이를 위로 끌어 올리세요 (낙상 예방·바퀴 고정, 누락 −2).';
      if (!fn.waste.done) return '③ 사용한 장갑·종이수건(의료폐기물)과 겉포장(일반)을 알맞은 용기로 끌어다 버리세요.';
      if (!S.hyg3.done) return '④ [마무리 손위생 →]을 눌러 6단계 손위생을 수행하세요.';
      return '최종 확인 완료 — [이동 준비 완료 →]를 누르세요.';
    }
    if (step === 'recordstep') return '간호기록지에 교육 내용·이해도, 피부 준비 수행 내용, 수술 부위 상태, NPO 시작 시각, 제거 물품, V/S를 기록하세요.';
    return '';
  }
  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="preop-cd-in"><span class="preop-cd-ring"><i id="preop-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="preop-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="preop-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('preop-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('preop-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }
  function instRefresh() { if (M && S && !S.complete) M.refs.instTx.textContent = curInstruction(); }

  /* ── 단계별 카드 HTML ── */
  function drugCardHTML() {
    var p = S.patient;
    return '<div class="preop-card preop-drugcard" id="preop-drugcard">' +
      '<div class="lb">수술 전 간호 처방 · 대상자</div>' +
      '<div class="nm">' + esc(p.name) + ' <small>' + esc(p.sex) + '/' + esc(p.age) + ' · ' + esc(p.regNo) + ' · ' + esc(p.room) + '</small></div>' +
      '<div class="rx">' + esc(p.dx) + ' <b>' + esc(rxSummary()) + '</b></div>' +
      '</div>';
  }
  /* ── v2.40.0 직접 조작 공통 HTML ── */
  function dhot(act, k, x, y, inner, cls, aria) {
    var c2 = (cls || '') + (y > 0.70 ? ' lbl-top' : '');
    return '<button type="button" class="preop-dhot ' + c2 + '" data-act="' + act + '"' + (k ? ' data-k="' + k + '"' : '') + ' style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;"' + (aria ? ' aria-label="' + esc(aria) + '"' : '') + '>' + inner + '</button>';
  }
  function dzone(x, y, rx, ry, label, cls) {
    return '<div class="preop-dzone ' + (cls || '') + '" style="left:' + ((x - rx) * 100).toFixed(2) + '%;top:' + ((y - ry) * 100).toFixed(2) + '%;width:' + (rx * 200).toFixed(2) + '%;height:' + (ry * 200).toFixed(2) + '%;">' + (label ? '<span>' + label + '</span>' : '') + '</div>';
  }
  function ditem(attr, key, x, y, inner, lb, cls) {
    return '<button type="button" class="preop-ditem ' + (cls || '') + '" ' + attr + '="' + esc(key) + '" style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;">' +
      '<span class="di-ic">' + inner + '</span>' + (lb ? '<span class="di-lb">' + esc(lb) + '</span>' : '') + '</button>';
  }
  function inZone(x, y, z) { var dx = (x - z.x) / z.rx, dy = (y - z.y) / z.ry; return dx * dx + dy * dy <= 1.0; }
  function holdBtnHTML(key, b, small, pct) {
    return '<button type="button" class="preop-holdbtn" data-hold="' + key + '" id="preop-hold-btn"><b>' + b + '</b><small>' + small + '</small><span class="hbar"><i id="preop-hold-bar" style="width:' + Math.round(Math.max(0, Math.min(1, pct || 0)) * 100) + '%;"></i></span></button>';
  }
  function bubInner(icn, title, sub) { return '<span class="preop-bic">' + icn + '</span><span class="preop-blb"><b>' + title + '</b><small>' + sub + '</small></span>'; }
  function npoEventHTML() {
    return '<div class="preop-eventcard" id="preop-npo-event"><div class="t">⚠ 금식 위반 — “아까 목이 말라서 물을 마셨어요”</div>' +
      '<div class="sub">물도 금식(NPO)에 포함! 즉시 보고·재확인하세요.</div>' +
      '<div class="preop-optrow">' +
        '<button type="button" class="preop-optbtn" data-act="preop-npo-act" data-k="report"><b>즉시 수술실·담당 의사에게 알리고 수술 일정·금식 상태를 재확인한다</b><small>정답 — 흡인 위험·수술 지연 확인</small></button>' +
        '<button type="button" class="preop-optbtn" data-act="preop-npo-act" data-k="ignore"><b>물은 금식에 해당하지 않으니 그대로 둔다</b><small>함정 — 물도 금식 포함 −2</small></button>' +
        '<button type="button" class="preop-optbtn" data-act="preop-npo-act" data-k="scold"><b>환자를 꾸짖고 기록하지 않는다</b><small>함정 — 보고 누락 −2</small></button>' +
      '</div></div>';
  }
  function febEventHTML() {
    return '<div class="preop-eventcard" id="preop-feb-event"><div class="t">⚠ 발열 — BT ' + fmt1(S.vitals.bt) + '℃</div>' +
      '<div class="sub">수술 전 발열은 감염·흡인 위험 신호!</div>' +
      '<div class="preop-optrow">' +
        '<button type="button" class="preop-optbtn" data-act="preop-vs-feb" data-k="report"><b>담당 의사에게 보고하고 수술 일정·검사를 재확인한다</b><small>정답</small></button>' +
        '<button type="button" class="preop-optbtn" data-act="preop-vs-feb" data-k="treat"><b>해열제를 임의로 먹이고 수술을 진행한다</b><small>함정 — 처방 없는 투약 −2</small></button>' +
        '<button type="button" class="preop-optbtn" data-act="preop-vs-feb" data-k="ignore"><b>발열은 무시하고 준비를 계속한다</b><small>함정 — 보고 누락 −2</small></button>' +
      '</div></div>';
  }
  function overlayCheck() {
    var c = S.check, h = '';
    h += drugCardHTML();
    h += dzone(POS.chart.x, POS.chart.y, POS.chart.rx, POS.chart.ry, '처방지·차트', 'preop-zone-chart' + ((c.matched.name && c.matched.reg && c.consent) ? ' done' : ''));
    h += dhot('preop-cq', 'open', POS.qOpen.x, POS.qOpen.y, bubInner('💬', '개방형 질문', '“성함이 어떻게 되세요?”'), 'preop-bub' + (c.openQ === 'open' ? ' on' : ''), '개방형 질문');
    h += dhot('preop-cq', 'closed', POS.qClosed.x, POS.qClosed.y, bubInner('💬', '폐쇄형 질문', '“' + esc(S.patient.name) + ' 님 맞으세요?”'), 'preop-bub preop-bub-bad' + (c.openQ === 'closed' ? ' bad' : ''), '폐쇄형 질문');
    h += dhot('preop-ccheck', 'explained', POS.explain.x, POS.explain.y, bubInner('🩺', '설명·불안 사정', c.explained ? '확인 ✓' : '눌러서 확인'), 'preop-bub' + (c.explained ? ' on' : ''), '수술 설명·불안 사정');
    if (!c.matched.name || !c.matched.reg) h += ditem('data-drag', 'band', POS.wrist.x, POS.wrist.y, ic('band'), '입원팔찌 → 차트로', 'preop-di-band');
    if (!c.consent) h += ditem('data-drag', 'consent', POS.consent.x, POS.consent.y, ic('consent'), '수술 동의서 → 차트로', 'preop-di-consent');
    h += dhot('preop-ccheck', 'marking', POS.mark.x, POS.mark.y, bubInner('✎', '수술 부위 마킹', c.marking ? '확인 ✓' : '눌러서 확인'), 'preop-bub preop-mini' + (c.marking ? ' on' : ''), '수술 부위 마킹');
    h += '<div class="preop-chip preop-vchip">' + (S.hyg.count > 0 ? '손위생 ✓' : '손위생 ✗') + ' · ' + (c.openQ === 'open' ? '질문 ✓' : '질문 ✗') + ' · ' + ((c.matched.name && c.matched.reg) ? '팔찌 ✓' : '팔찌 ✗') + (c.consent ? ' · 동의서 ✓' : '') + (c.marking ? ' · 마킹 ✓' : '') + '</div>';
    return h;
  }
  function overlayNpo() {
    var n = S.npo, h = '';
    if (!n.signOn) h += dzone(POS.headboard.x, POS.headboard.y, POS.headboard.rx, POS.headboard.ry, '금식 안내판 부착', 'preop-zone-sign');
    else h += '<div class="preop-signon" style="left:' + (POS.headboard.x * 100) + '%;top:' + (POS.headboard.y * 100) + '%;"><b>NPO</b><span>금식 — 물 포함<br>자정부터</span></div>';
    var outDone = n.cupOut && n.mealOut;
    h += dzone(POS.outbin.x, POS.outbin.y, POS.outbin.rx, POS.outbin.ry, outDone ? '식기 반납함 ✓' : '식기 반납함 — 여기로 끌어다 치우기', 'preop-zone-out' + (outDone ? ' done' : ''));
    if (!n.cupOut) h += ditem('data-drag', 'cup', POS.cup.x, POS.cup.y, ic('cup'), '물컵', 'preop-di-cup');
    if (!n.mealOut) h += ditem('data-drag', 'meal', POS.meal.x, POS.meal.y, ic('meal'), '식판', 'preop-di-meal');
    h += dhot('preop-npo-ask', '', POS.ask.x, POS.ask.y, bubInner('💬', '경구섭취 확인', n.asked ? '확인 ✓' : '마지막으로 드신 게 언제예요?'), 'preop-bub' + (n.asked ? ' on' : ''), '마지막 경구섭취 확인');
    h += dhot('preop-npo-allergy', '', POS.chartHot.x, POS.chartHot.y, bubInner('📋', '알레르기 확인', n.allergy ? '확인 ✓' : '차트로 확인'), 'preop-bub preop-mini' + (n.allergy ? ' on' : ''), '알레르기·과거력 확인');
    h += '<div class="preop-notechip">NPO: 전날 의사 지시 시간(자정)부터 <b>물 포함</b> 경구섭취 금지(최소 ' + NPO_HOURS + '시간) · 장준비</div>';
    h += '<div class="preop-chip preop-vchip">' + (n.signOn ? '안내판 ✓' : '안내판 ✗') + ' · ' + ((n.cupOut && n.mealOut) ? '식기 ✓' : '식기 ✗') + ' · ' + (n.asked ? '섭취 ✓' : '섭취 ✗') + (n.allergy ? ' · 알레르기 ✓' : '') + '</div>';
    if (S.npoBreak && n.brokenShown && !n.brokenDone) h += npoEventHTML();
    return h;
  }
  function overlayVitals() {
    var vt = S.vit, h = '';
    if (!vt.bp) h += dzone(POS.cuffT.x, POS.cuffT.y, POS.cuffT.rx, POS.cuffT.ry, '커프', 'preop-zone-arm');
    if (!vt.temp) h += dzone(POS.tempT.x, POS.tempT.y, POS.tempT.rx, POS.tempT.ry, '체온계', 'preop-zone-arm2');
    var rows = labRows();
    h += '<div class="preop-card preop-labcard" id="preop-labcard"><div class="t">🩺 수술 전 검사표 — 주의·이상 항목을 눌러 확인</div><div class="preop-labgrid">';
    rows.forEach(function (r) {
      var caught = !!vt.caught[r.k];
      var cls = caught ? ' on' : (r.abn ? ' abn' : ' norm');
      h += '<button type="button" class="preop-labrow' + cls + '" data-act="preop-lab-row" data-k="' + r.k + '"><small>' + esc(LAB_NAMES[r.k] || r.k) + (r.abn && !caught ? ' ⚠' : caught ? ' ✓' : '') + '</small><b>' + esc(r.v) + '</b></button>';
    });
    h += '</div><div class="preop-labnote">우측 트레이의 <b>혈압 커프</b>·<b>전자 체온계</b>를 환자에게 끌어다 놓아 측정하세요 — 결과는 수술 전 기준값입니다.</div></div>';
    h += '<div class="preop-chip preop-vchip preop-vchip-left">' + (vt.bp ? 'BP ' + S.vitals.sys + '/' + S.vitals.dia + ' ✓' : 'BP ✗') + ' · ' + (vt.temp ? 'BT ' + fmt1(S.vitals.bt) + '℃ ✓' : 'BT ✗') + (S.febrile ? ' · ⚠ 발열' : '') + '</div>';
    if (S.febrile && vt.febShown && !vt.febDone) h += febEventHTML();
    return h;
  }
  function overlayRemove() {
    var r = S.remove, h = '';
    var left = REMOVE_ITEMS.filter(function (it) { return !r.rm[it.k]; });
    h += '<div class="preop-card preop-rmcard" id="preop-rmcard"><div class="t">💍 제거 물품 — 몸에 붙은 것을 눌러/보관함으로 끌어다 벗기기</div>' +
      '<div class="v"><span>' + left.length + '</span><small>/ ' + REMOVE_ITEMS.length + ' 남음</small></div>' +
      '<div class="note">' + (left.length ? '남음: ' + esc(left.map(function (x) { return x.n; }).join(' · ')) : '모두 제거 ✓') + '</div>' +
      '<div class="note preop-rmnote2">방치 시 −2 · 매니큐어는 아세톤 리무버(SpO₂·피부색 관찰) · 의치통 보관</div></div>';
    REMOVE_ITEMS.forEach(function (it) {
      if (r.rm[it.k]) return;
      h += ditem('data-rmk', it.k, it.x, it.y, ic(it.icon), null, 'preop-ritem');
    });
    h += dhot('preop-rm-teeth', '', POS.teeth.x, POS.teeth.y, bubInner('🦷', '흔들리는 치아', r.teeth ? '확인 ✓' : '눌러서 확인'), 'preop-bub preop-mini lbl-top' + (r.teeth ? ' on' : ''), '흔들리는 치아 확인');
    h += dhot('preop-rm-valuables', '', POS.valuables.x, POS.valuables.y, bubInner('💰', '귀중품 보관', r.valuables ? '안내 ✓' : '눌러서 안내'), 'preop-bub preop-mini' + (r.valuables ? ' on' : ''), '귀중품 보관 안내');
    return h;
  }
  function skinPhaseLabel() {
    var sk = S.skin;
    if (sk.phase === 'patch') return '① 손목 안쪽 패치 테스트 — 제모크림을 손목 안쪽(패치) 위로 끌어다 놓기';
    if (sk.phase === 'apply') return '② 복부(유두선~서혜부 위)에 제모크림을 고르게 펴 바르기 — 드래그로 문지르기 ' + Math.round(skinCovPct() * 100) + '%';
    if (sk.phase === 'wait') return '③ 제품 설명서 제시 시간 대기 — ' + Math.ceil(sk.waitT) + '초';
    if (sk.phase === 'wipe') return '④ 거즈로 복부를 문질러 닦아내기 — ' + Math.round(skinWipePct() * 100) + '% (주름·배꼽 포함)';
    if (!sk.check) return '⑤ 복부 피부 상태(발적·상처 없음) 확인';
    return '피부 준비 완료 ✓ — 항균 세정·손위생 완료';
  }
  function skinPhaseChip() {
    var sk = S.skin;
    if (sk.phase === 'patch') return '패치 테스트 전';
    if (sk.phase === 'apply') return '도포 ' + Math.round(skinCovPct() * 100) + '%';
    if (sk.phase === 'wait') return '대기 ' + Math.ceil(sk.waitT) + '초';
    if (sk.phase === 'wipe') return '닦기 ' + Math.round(skinWipePct() * 100) + '%';
    if (!sk.check) return '피부 확인 전';
    return '발적·상처 없음 ✓';
  }
  function overlaySkin() {
    var sk = S.skin, h = '';
    if (sk.phase === 'patch') h += dzone(POS.wristPatch.x, POS.wristPatch.y, POS.wristPatch.rx, POS.wristPatch.ry, '손목 안쪽 — 제모크림 패치 테스트', 'preop-zone-wrist');
    if (sk.phase === 'apply' || sk.phase === 'wait' || sk.phase === 'wipe' || sk.phase === 'check') {
      h += '<div class="preop-skinmask" id="preop-skinmask">';
      for (var i = 0; i < SKIN_CELLS.length; i++) {
        var c = SKIN_CELLS[i];
        var onA = sk.cov[i] && !sk.wcov[i];
        h += '<i class="' + (onA ? 'on' : '') + '" data-ci="' + i + '" style="left:' + (c.u * 100).toFixed(2) + '%;top:' + (c.v * 100).toFixed(2) + '%;"></i>';
      }
      h += '</div>';
    }
    if (sk.phase === 'check' && !sk.check) h += dhot('preop-skin-check', '', POS.abdomen.x, POS.abdomen.y, bubInner('👁', '피부 상태 확인', '발적·상처 없음'), 'preop-bub', '피부 상태 확인');
    if (sk.phase === 'check' && sk.check) h += '<div class="preop-badge on" style="left:' + (POS.abdomen.x * 100) + '%;top:' + (POS.abdomen.y * 100) + '%;">👁 발적·상처 없음 ✓</div>';
    h += '<div class="preop-card preop-skincard" id="preop-skincard"><div class="t">🧴 수술 부위 피부 준비 — 제모·청결</div>' +
      '<div class="preop-brph" id="preop-skinph">' + skinPhaseLabel() + '</div>' +
      '<div class="preop-skinbar"><i id="preop-skinbar" style="width:' + Math.round((sk.phase === 'wipe' || sk.phase === 'check' ? skinWipePct() : skinCovPct()) * 100) + '%;"></i></div>' +
      '<div class="note">제모는 면도날 대신 제모크림(손목 안쪽 패치 테스트) · 문지르지 말고 덮어 바르기 · 설명서 시간 엄수 · 항균 세정(주름·배꼽 포함)</div></div>';
    h += '<div class="preop-chip preop-vchip">' + skinPhaseChip() + '</div>';
    return h;
  }
  function overlayBreath() {
    var br = S.breath, h = '';
    var holdKey = !br.inDone ? 'brin' : !br.outDone ? 'brout' : '';
    if (holdKey) {
      var pct = !br.inDone ? br.hin / BR_HOLD : br.hout / BR_HOLD;
      h += '<div class="preop-card preop-brguide" id="preop-brguide"><div class="t">🫁 심호흡 가이드</div>' +
        '<div class="preop-brph" id="preop-brph">' + (!br.inDone ? '① 코로 깊게 들이마시기' : '② 입으로 천천히 내쉬기') + '</div>' +
        holdBtnHTML(holdKey, !br.inDone ? '코로 들이마시기' : '입으로 천천히 내쉬기', '3초 동안 꾹 누르기', pct) +
        '<div class="note">들이마시고 <b>잠시 멈춤</b> → 입으로 천천히 내쉬기 · 복식호흡</div></div>';
    } else {
      h += '<div class="preop-card preop-brguide" id="preop-brguide"><div class="t">🫁 심호흡 가이드</div><div class="preop-brph ok">복식호흡 완료 ✓</div><div class="note">베개로 절개 부위를 지지하며 기침 → 2시간마다 체위 변경 · 발목 펌핑</div></div>';
    }
    if (!br.splint) h += dzone(POS.pillow.x, POS.pillow.y, POS.pillow.rx, POS.pillow.ry, '절개 부위 — 베개 지지', 'preop-zone-pillow');
    else h += '<div class="preop-badge on" style="left:' + (POS.pillow.x * 100) + '%;top:' + (POS.pillow.y * 100) + '%;">🛏 절개 부위 지지 ✓</div>';
    h += dhot('preop-br-hot', 'cough', POS.cough.x, POS.cough.y, bubInner(br.cough ? '✓' : '💨', '효과적인 기침', br.cough ? '완료 ✓' : (br.splint ? '지지한 채 “하”' : '먼저 베개 지지')), 'preop-bub' + (br.cough ? ' on' : ''), '효과적인 기침');
    h += dhot('preop-br-hot', 'position', POS.position.x, POS.position.y, bubInner(br.position ? '✓' : '🛏', '체위 변경', br.position ? '완료 ✓' : '2시간마다·조기이상'), 'preop-bub preop-mini' + (br.position ? ' on' : ''), '체위 변경');
    h += dhot('preop-br-hot', 'leg', POS.leg.x, POS.leg.y, bubInner(br.leg ? '✓' : '🦶', '발목 펌핑', br.leg ? '완료 ✓' : br.legTaps + '/2회'), 'preop-bub' + (br.leg ? ' on' : ''), '발목 펌핑');
    h += dhot('preop-br-hot', 'teach', POS.teach.x, POS.teach.y, bubInner(br.teachBack ? '✓' : '💬', '시범·이해도', br.teachBack ? '완료 ✓' : '되묻기'), 'preop-bub' + (br.teachBack ? ' on' : ''), '시범·이해도 확인');
    h += dhot('preop-br-nocough', '', 0.88, 0.78, bubInner('🚫', '기침 참으라 교육', '함정 −2'), 'preop-bub preop-bub-bad', '기침을 참으라고만 교육');
    h += '<div class="preop-chip preop-vchip">호흡 ' + (br.deep ? '✓' : '…') + ' · 지지 ' + (br.splint ? '✓' : '…') + ' · 기침 ' + (br.cough ? '✓' : '…') + ' · 체위 ' + (br.position ? '✓' : '…') + ' · 다리 ' + (br.leg ? '✓' : '…') + '</div>';
    return h;
  }
  function overlaySpiro() {
    var sp = S.spiro, h = '';
    var pct = Math.max(0, Math.min(1, sp.vol || 0));
    var tube = '<div class="preop-spitube" id="preop-spitube">' +
      '<div class="preop-spizone" style="bottom:' + Math.round(SP_ZONE * 100) + '%;"><span>기준선<br>3~5초</span></div>' +
      '<div class="preop-spiball" id="preop-spiball" style="bottom:' + Math.round(6 + pct * 76) + '%;"></div>' +
      '<div class="preop-spitick">0</div></div>';
    var phase, btn = '', barPct = 0;
    if (!sp.mp) { phase = '① 마우스피스를 입에 물리세요 (환자 입 표시를 누르기) · 앉아서 어깨를 편하게'; }
    else if (!sp.exhaleFirst) { phase = '② 먼저 최대한 숨을 내쉬세요'; btn = holdBtnHTML('sphex', '숨 내쉬기', '꾹 누르기', sp.hex / SP_EXH); barPct = sp.hex / SP_EXH; }
    else if (sp.hold !== '35') { phase = '③ [들이마시기]를 꾹 눌러 공을 기준선에 올리고 3~5초 유지'; btn = holdBtnHTML('spinh', '들이마시기', '꾹 누르기 · 기준선 3~5초 유지', sp.holdT / SP_HOLD); barPct = sp.holdT / SP_HOLD; }
    else if (!sp.exhaleSlow) { phase = '④ 숨을 참은 뒤 천천히 내쉬세요'; btn = holdBtnHTML('sphex', '천천히 내쉬기', '꾹 누르기', sp.hex / SP_EXH); barPct = sp.hex / SP_EXH; }
    else { phase = '실습 완료 ✓ — 5~10회 반복 · 매회 휴지기 · 1시간에 10분'; }
    h += '<div class="preop-card preop-spiwidget" id="preop-spiwidget"><div class="t">🌬️ 인센티브 스파이로미터 실습</div>' +
      '<div class="preop-spiwrap">' + tube +
      '<div class="preop-spiside"><div class="preop-brph" id="preop-spiph">' + phase + '</div>' +
      '<div class="preop-spiholdbar"><i id="preop-spi-holdbar" style="width:' + Math.round(Math.max(0, Math.min(1, barPct || 0)) * 100) + '%;"></i></div>' +
      '<div class="note">' + (sp.hold === '35' ? '기준선 유지 ✓ · 최대 흡식량 indicator 표시' : '최대한 내쉬기 → 호스를 물고 천천히 깊게 들이마시기(들숨!) → 기준선 3~5초 유지 → 천천히 내쉬기 · 최대 흡식량을 indicator로 지정') + '</div></div></div>' +
      (btn || '') + '</div>';
    h += dhot('preop-sp-mp', '', POS.mouthpiece.x, POS.mouthpiece.y, bubInner(sp.mp ? '✓' : '👄', '마우스피스', sp.mp ? '물림 ✓' : '눌러서 물리기'), 'preop-bub' + (sp.mp ? ' on' : ''), '마우스피스 물기');
    h += dhot('preop-sp-blow', '', 0.88, 0.78, bubInner('🚫', '불어서 올리기', '날숨 · 함정 −2'), 'preop-bub preop-bub-bad', '불어서(날숨) 올리기');
    h += '<div class="preop-chip preop-vchip">' + (sp.mode === 'inhale' ? '들숨 ✓' : sp.mode === 'blow' ? '불기(함정)' : '들숨 사용') + ' · ' + (sp.hold === '35' ? '3~5초 유지 ✓' : '유지 ' + (sp.holdT || 0).toFixed(1) + '초') + '</div>';
    return h;
  }
  function overlayVoidiv() {
    var vd = S.voidiv, h = '';
    if (!vd.gown) h += dzone(POS.gownZ.x, POS.gownZ.y, POS.gownZ.rx, POS.gownZ.ry, '수술복(환의) — 여기로', 'preop-zone-gown');
    else h += '<div class="preop-badge on" style="left:' + (POS.gownZ.x * 100) + '%;top:' + (POS.gownZ.y * 100) + '%;">👕 수술복 착용 ✓</div>';
    if (!vd.blanket) h += dzone(POS.blanketZ.x, POS.blanketZ.y, POS.blanketZ.rx, POS.blanketZ.ry, '담요 — 다리 위로', 'preop-zone-blanket');
    else h += '<div class="preop-badge on" style="left:' + (POS.blanketZ.x * 100) + '%;top:' + (POS.blanketZ.y * 100) + '%;">🛌 담요 정돈 ✓</div>';
    h += dhot('preop-vd-hot', 'iv', POS.ivHot.x, POS.ivHot.y, bubInner(vd.iv ? '✓' : '💉', 'IV 라인', vd.iv ? '개방성 ✓' : '정맥로 확인'), 'preop-bub' + (vd.iv ? ' on' : ''), 'IV 라인 확인');
    h += dhot('preop-vd-hot', 'drain', POS.drainHot.x, POS.drainHot.y, bubInner(vd.drain ? '✓' : '🔍', '배액관 여부', vd.drain ? '배액관 없음 ✓' : '복부 확인'), 'preop-bub preop-mini' + (vd.drain ? ' on' : ''), '배액관 여부 확인');
    h += dhot('preop-vd-hot', 'abx', POS.abxHot.x, POS.abxHot.y, bubInner(vd.abx ? '✓' : '💊', '항생제·전투약', vd.abx ? '확인 ✓' : '라벨 확인'), 'preop-bub' + (vd.abx ? ' on' : ''), '예방적 항생제·전투약 확인');
    h += dhot('preop-vd-hot', 'voided', POS.voidHot.x, POS.voidHot.y, bubInner(vd.voided ? '✓' : '💬', '화장실 다녀오기', vd.voided ? '자연배뇨 ✓' : '배뇨 안내'), 'preop-bub' + (vd.voided ? ' on' : ''), '수술 전 자연배뇨 안내');
    h += '<div class="preop-chip preop-vchip">' + (vd.gown ? '수술복 ✓' : '수술복 ✗') + ' · ' + (vd.blanket ? '담요 ✓' : '담요 ✗') + ' · ' + (vd.iv ? 'IV ✓' : 'IV ✗') + ' · ' + (vd.drain ? '배액관 ✓' : '배액 ✗') + ' · ' + (vd.abx ? '항생제 ✓' : '항생제 ✗') + '</div>';
    return h;
  }
  function overlayFinal() {
    var fn = S.fin, w = fn.waste, h = '';
    var top = POS.rail.top, bot = POS.rail.bot;
    var kv = fn.railV == null ? bot : Math.max(top, Math.min(bot, fn.railV));
    if (!fn.rails && S.drag && S.drag.mode === 'rail') kv = S.drag.v;
    h += '<div class="preop-railtrack" id="preop-railtrack" style="left:' + (POS.rail.x * 100) + '%;top:' + (top * 100) + '%;height:' + ((bot - top) * 100) + '%;">' +
      '<div class="preop-railzone" style="top:0;height:' + Math.round((0.34 - top) / (bot - top) * 100) + '%;"><span>올림 ✓</span></div>' +
      '<div class="preop-railbar' + (fn.rails ? ' up' : '') + '"></div>' +
      '<button type="button" class="preop-railknob" id="preop-railknob" data-rail="1" style="top:' + ((kv - top) / (bot - top) * 100).toFixed(1) + '%;" aria-label="침대 난간 손잡이 — 위로 끌어 올리기"><span>' + (fn.rails ? '난간 올림 ✓' : '끌어 올리기') + '</span></button>' +
      '<div class="preop-railcap">' + (fn.rails ? '난간 올림 ✓ · 바퀴 고정' : '침대 난간') + '</div></div>';
    if (w.sorted.pack) h += '<div class="preop-binitem" style="left:20%;top:34%;"><span class="preop-bin-ic">' + ic('pack') + '</span></div>';
    if (w.sorted.gloves) h += '<div class="preop-binitem" style="left:74%;top:30%;"><span class="preop-bin-ic">' + ic('gloves') + '</span></div>';
    h += finalCardHTML();
    return h;
  }
  function finalCardHTML() {
    var fn = S.fin, w = fn.waste;
    function rrow(k, ok, tx) {
      return '<div class="preop-rrow' + (ok ? ' on' : '') + '"><span><small>' + esc(tx) + '</small></span></div>';
    }
    return '<div class="preop-card preop-aftercard preop-endcard" id="preop-endcard">' +
      '<div class="t">🏁 최종 체크리스트 · 낙상 예방 · 정리</div>' +
      '<button type="button" class="preop-lrow' + (fn.checklist ? ' on' : '') + '" data-act="preop-fin-check"><span>' + (fn.checklist ? '✓ ' : '') + '① 체크리스트 최종 확인</span></button>' +
      '<div class="preop-rrow' + (fn.rails ? ' on' : '') + '"><span><small>② 난간 올리기 (손잡이를 위로 드래그)</small></span></div>' +
      '<button type="button" class="preop-lrow' + (fn.restored ? ' on' : '') + '" data-act="preop-fin-restore"><span>' + (fn.restored ? '✓ ' : '') + '③ 이불 정리·호출벨·이동 안내</span></button>' +
      '<div class="preop-vitsub">④ 폐기물 분리배출 (트레이에서 끌어다 놓기)</div>' +
      rrow('gloves', w.sorted.gloves, '장갑·종이수건 → 의료폐기물 용기') +
      rrow('pack', w.sorted.pack, '겉포장·포장재 → 일반 폐기물함') +
      rrow('hyg3', S.hyg3.done, '⑤ 마무리 손위생') +
      '<button type="button" class="preop-cta preop-cardbtn" data-act="preop-fin-hyg" style="margin-top:4px;width:100%;justify-content:center;">' + (S.hyg3.done ? '마무리 손위생 완료 ✓' : '마무리 손위생 →') + '</button>' +
      '<div class="preop-note">' + (fn.checklist && fn.rails && w.done && S.hyg3.done ? '최종 확인·난간·폐기물·손위생 ✓ — [이동 준비 완료 →]' : '체크리스트·난간·폐기물·손위생 누락 −2!') + '</div></div>';
  }
  function recordStepCardHTML() {
    return '<div class="preop-card preop-stepcard preop-recstep" id="preop-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="preop-vitsub">교육 내용·이해도, 피부 준비 수행 내용, 수술 부위 상태, NPO 시작 시각, 제거 물품, V/S를 기록하세요.</div>' +
      '<button type="button" class="preop-cta preop-cardbtn" data-act="preop-open-record">간호기록지 작성 →</button></div>';
  }
  function sceneForStep() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep') return cartScene();
    if (id === 'skin') return skinScene();
    if (id === 'breathing' || id === 'spirometer') return spiroScene();
    if (id === 'final') return wasteScene();
    return checklistScene();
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
      h += '<div class="preop-card preop-rxcard" id="preop-rxcard">' +
        '<div class="t">📋 수술 전 간호 처방 · <span class="preop-rxtp">PREOP</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.regNo) + '</div>' +
        '<div class="rxsub rxneed">인센티브 스파이로미터 · 제모크림(제모제) · 전기 클리퍼 · 항균 비누·소독액 · 수술 전 체크리스트 · 수술복 · 탄력 압박스타킹 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="preop-chip preop-countchip">🧺 담은 물품 <b id="preop-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[13];
        h += '<div class="preop-slot sm" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b></div>';
      });
    } else if (id === 'check') {
      h += overlayCheck();
    } else if (id === 'npo') {
      h += overlayNpo();
    } else if (id === 'vitals') {
      h += overlayVitals();
    } else if (id === 'remove') {
      h += overlayRemove();
    } else if (id === 'skin') {
      h += overlaySkin();
    } else if (id === 'breathing') {
      h += overlayBreath();
    } else if (id === 'spirometer') {
      h += overlaySpiro();
    } else if (id === 'voidiv') {
      h += overlayVoidiv();
    } else if (id === 'final') {
      h += overlayFinal();
    } else if (id === 'recordstep') {
      h += recordStepCardHTML();
      h += '<div class="preop-chip preop-vchip">수술 전 간호 완료 · ' + esc(S.patient.name) + ' (' + esc(S.patient.dx) + ')</div>';
    }
    M.refs.ov.innerHTML = h;
  }
  function toolsOf(id) {
    if (id === 'npo') return [{ key: 'nposign', name: '금식(NPO) 안내판', sub: '헤드보드로 끌기', kind: 'sign' }];
    if (id === 'vitals') return [
      { key: 'cuff', name: '혈압 커프', sub: '상완으로 끌기', kind: 'cuff' },
      { key: 'thermo', name: '전자 체온계', sub: '겨드랑이로 끌기', kind: 'thermo' }
    ];
    if (id === 'skin') {
      var sk = S.skin, tl = [];
      if (sk.phase === 'patch' || sk.phase === 'apply') tl.push({ key: 'cream', name: '제모크림', sub: sk.phase === 'patch' ? '손목 안쪽으로' : '복부에 도포', kind: 'cream' });
      if (sk.phase === 'wipe') tl.push({ key: 'gauze', name: '거즈(닦기)', sub: '복부를 문지르기', kind: 'gauze' });
      tl.push({ key: 'razor', name: '일반 면도날', sub: '함정 −2', kind: 'razor' });
      return tl;
    }
    if (id === 'breathing') return [{ key: 'pillow', name: '베개', sub: '절개 부위로 끌기', kind: 'pillow' }];
    if (id === 'voidiv') return [
      { key: 'gown', name: '수술복(환의)', sub: '환자 위로 끌기', kind: 'gown' },
      { key: 'blanket', name: '담요', sub: '다리 위로 끌기', kind: 'blanket' }
    ];
    if (id === 'final') return [
      { key: 'gloves', name: '사용한 장갑·오염 종이수건', sub: '의료폐기물 전용 용기', kind: 'gloves' },
      { key: 'pack', name: '겉포장·포장재', sub: '일반 폐기물함', kind: 'pack' }
    ];
    return null;
  }
  function toolDone(key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'final') return !!S.fin.waste.sorted[key];
    if (id === 'vitals') return key === 'cuff' ? !!S.vit.bp : key === 'thermo' ? !!S.vit.temp : false;
    if (id === 'breathing') return key === 'pillow' && !!S.breath.splint;
    if (id === 'voidiv') return key === 'gown' ? !!S.voidiv.gown : key === 'blanket' ? !!S.voidiv.blanket : false;
    if (id === 'npo') return key === 'nposign' && !!S.npo.signOn;
    if (id === 'skin') {
      if (key === 'cream') return S.skin.phase === 'wait' || S.skin.phase === 'wipe' || S.skin.phase === 'check';
      if (key === 'gauze') return S.skin.phase === 'check';
      return false;
    }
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="preop-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else if (id === 'remove') {
      M.refs.tray.classList.remove('hidden'); list.classList.add('single');
      var left = REMOVE_ITEMS.filter(function (it) { return !S.remove.rm[it.k]; });
      M.refs.trayTitle.textContent = '제거 물품 보관함'; M.refs.traySub.textContent = '벗긴 물품이 여기 모입니다 — 남은 ' + left.length + ' / ' + REMOVE_ITEMS.length;
      var any = false;
      REMOVE_ITEMS.forEach(function (it) {
        if (!S.remove.rm[it.k]) return; any = true;
        list.insertAdjacentHTML('beforeend', '<div class="preop-tray-item sel preop-storeitem"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.n) + '</b><small>보관 ✓</small></div>');
      });
      if (!any) list.insertAdjacentHTML('beforeend', '<div class="preop-storeempty">아직 비었어요<br><small>몸에 붙은 물품을 눌러 벗기거나<br>이 보관함으로 끌어다 놓으세요</small></div>');
    } else if (toolsOf(id) && toolsOf(id).length) {
      M.refs.tray.classList.remove('hidden'); list.classList.add('single');
      M.refs.trayTitle.textContent = '이번 단계 도구'; M.refs.traySub.textContent = '도구를 무대로 끌어다 놓으세요 (누르기 아님)';
      toolsOf(id).forEach(function (tl) {
        var done = toolDone(tl.key);
        list.insertAdjacentHTML('beforeend', '<button type="button" class="preop-tray-item' + (done ? ' sel' : '') + '" data-tool="' + tl.key + '"' + (done ? ' disabled' : '') + '><span class="tic">' + ic(tl.kind) + '</span><b>' + esc(tl.name) + '</b><small>' + (done ? '완료 ✓' : esc(tl.sub)) + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function checkReady() { var c = S.check; return S.hyg.count > 0 && c.openQ === 'open' && c.matched.name && c.matched.reg && c.consent && c.marking && c.explained; }
  function npoReady() { var n = S.npo; return n.signOn && n.cupOut && n.mealOut && n.asked && (S.npoBreak ? n.brokenDone : n.intakeOk) && n.allergy && n.edu; }
  function vitReady() { var v = S.vit; return v.measured && v.lab && (!S.febrile || v.febDone); }
  function removeReady() { var r = S.remove; return REMOVE_ITEMS.every(function (it) { return !!r.rm[it.k]; }) && r.teeth && r.valuables; }
  function skinReady() { var k = S.skin; return k.method === 'cream' && k.patch && k.applied && k.wiped && k.cleansed && k.hygiene && k.check; }
  function breathReady() { var b = S.breath; return b.deep && b.cough && b.splint && b.position && b.leg && b.teachBack; }
  function spiroReady() { var p = S.spiro; return p.mp && p.exhaleFirst && p.mode === 'inhale' && p.deepIn && p.hold === '35' && p.exhaleSlow && p.freq && p.practice && p.mark; }
  function voidReady() { var v = S.voidiv; return v.voided && v.iv && v.abx && v.gown && v.blanket && v.drain; }
  function finalBase() { var f = S.fin; return f.checklist && f.rails && f.waste.done; }
  function finalReady() { return finalBase() && S.hyg3.done; }
  function paintCta() {
    if (!M) return;
    var i = curStepIdx(), id = STEPS[i].id, h = '';
    if (S.complete) {
      h = '<button type="button" class="preop-cta sub" data-act="preop-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var ready = S.prep.sel.length >= okN;
      h = '<button type="button" class="preop-cta" data-act="preop-prep-done"' + (ready ? '' : ' disabled') + '>준비 완료 →</button>';
    } else if (id === 'check') {
      h = '<button type="button" class="preop-cta" data-act="preop-check-done"' + ((S.hyg.count > 0 && S.check.openQ === 'open' && S.check.matched.name && S.check.matched.reg && S.check.explained) ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'npo') {
      h = '<button type="button" class="preop-cta" data-act="preop-npo-done"' + (S.npo.asked ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'vitals') {
      h = '<button type="button" class="preop-cta" data-act="preop-vs-done"' + (S.vit.measured ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'remove') {
      h = '<button type="button" class="preop-cta" data-act="preop-remove-done">제거 완료 →</button>';
    } else if (id === 'skin') {
      if (S.skin.phase === 'wait') h = '<button type="button" class="preop-cta sub" data-act="preop-skin-skip">시간 스킵 →</button>';
      h += '<button type="button" class="preop-cta" data-act="preop-skin-done"' + ((S.skin.applied && S.skin.phase !== 'wait') ? '' : ' disabled') + '>피부 준비 완료 →</button>';
    } else if (id === 'breathing') {
      h = '<button type="button" class="preop-cta" data-act="preop-br-done">교육 완료 →</button>';
    } else if (id === 'spirometer') {
      h = '<button type="button" class="preop-cta" data-act="preop-sp-done"' + (S.spiro.exhaleFirst ? '' : ' disabled') + '>교육 완료 →</button>';
    } else if (id === 'voidiv') {
      h = '<button type="button" class="preop-cta" data-act="preop-vd-done">확인 완료 →</button>';
    } else if (id === 'final') {
      h = '<button type="button" class="preop-cta" data-act="preop-final-done">이동 준비 완료 →</button>';
    } else if (id === 'recordstep') {
      h = '<button type="button" class="preop-cta" data-act="preop-open-record">간호기록지 작성 →</button>';
    }
    M.refs.cta.innerHTML = h;
  }
  function holdRelease(silent) {
    if (!S || !S.hold) return;
    var hk = S.hold.k; S.hold = null;
    if (hk === 'brin' && !S.breath.inDone) {
      S.breath.hin = 0;
      if (!silent) toast('끝까지 3초 동안 꾹 누르고 있어야 해요 — 코로 들이마시기', 'info');
    } else if (hk === 'brout' && !S.breath.outDone) {
      S.breath.hout = 0;
      if (!silent) toast('끝까지 3초 동안 꾹 누르고 있어야 해요 — 입으로 천천히 내쉬기', 'info');
    } else if (hk === 'sphex') {
      S.spiro.hex = 0;
    } else if (hk === 'spinh') {
      S.spiro.holding = false;
      if (S.spiro.hold !== '35') {
        if (S.spiro.holdT >= 0.5) toast('너무 짧아요 — 흡기구를 꾹 누르고 기준선(3~5초)에서 3초 이상 유지하세요', 'warn');
        S.spiro.holdT = 0;
      }
    }
    var hb = document.getElementById('preop-hold-btn'); if (hb) hb.classList.remove('holding');
  }
  function updateLive(dt) {
    if (!S || !M) return;
    dt = dt || 0;
    var i = curStepIdx(), id = STEPS[i].id;
    if (S.hold) {
      var hk = S.hold.k;
      if (hk === 'brin') {
        S.breath.hin = Math.min(BR_HOLD, S.breath.hin + dt);
        var b1 = document.getElementById('preop-hold-bar'); if (b1) b1.style.width = Math.round(S.breath.hin / BR_HOLD * 100) + '%';
        if (S.breath.hin >= BR_HOLD) {
          S.hold = null; S.breath.inDone = true; fx('ok');
          toast('코로 깊게 들이마시기 ✓ — 잠시 멈췄다가 입으로 천천히 내쉬세요', 'ok');
          paintOverlay(); paintCta(); instRefresh();
        }
      } else if (hk === 'brout') {
        S.breath.hout = Math.min(BR_HOLD, S.breath.hout + dt);
        var b2 = document.getElementById('preop-hold-bar'); if (b2) b2.style.width = Math.round(S.breath.hout / BR_HOLD * 100) + '%';
        if (S.breath.hout >= BR_HOLD) {
          S.hold = null; S.breath.outDone = true; S.breath.deep = true; fx('ok');
          toast('입으로 천천히 내쉬기 ✓ — 복식호흡 완료! 이제 베개로 절개 부위를 지지하세요', 'ok');
          paintOverlay(); paintCta(); instRefresh();
        }
      } else if (hk === 'sphex') {
        S.spiro.hex = Math.min(SP_EXH, S.spiro.hex + dt);
        var b3 = document.getElementById('preop-hold-bar'); if (b3) b3.style.width = Math.round(S.spiro.hex / SP_EXH * 100) + '%';
        if (S.spiro.hex >= SP_EXH) {
          S.hold = null; S.spiro.hex = 0;
          if (!S.spiro.exhaleFirst) {
            S.spiro.exhaleFirst = true; fx('ok');
            toast('최대한 숨을 내쉬기 ✓ — 이제 [들이마시기]로 공을 기준선까지 올리세요', 'ok');
          } else if (S.spiro.hold === '35' && !S.spiro.exhaleSlow) {
            S.spiro.exhaleSlow = true; S.spiro.freq = true; S.spiro.practice = true; S.spiro.mark = true;
            fx('ok');
            toast('천천히 내쉬기 ✓ — 5~10회 반복·매회 휴지기·1시간에 10분 · 최대 흡식량 indicator 지정 ✓', 'ok');
          }
          paintOverlay(); paintCta(); instRefresh();
        }
      } else if (hk === 'spinh') {
        var sp = S.spiro;
        sp.holding = true; sp.mode = 'inhale'; sp.deepIn = true;
        sp.vol = Math.min(1, sp.vol + dt / SP_RISE);
        if (sp.vol >= SP_ZONE) sp.holdT = Math.min(SP_HOLD, sp.holdT + dt);
        var sb = document.getElementById('preop-spiball'); if (sb) sb.style.bottom = Math.round(6 + sp.vol * 76) + '%';
        var hb2 = document.getElementById('preop-hold-bar'); if (hb2) hb2.style.width = Math.round(sp.holdT / SP_HOLD * 100) + '%';
        var hb3 = document.getElementById('preop-spi-holdbar'); if (hb3) hb3.style.width = Math.round(sp.holdT / SP_HOLD * 100) + '%';
        if (sp.holdT >= SP_HOLD) {
          S.hold = null; sp.holding = false; sp.hold = '35'; sp.deepIn = true; sp.vol = 0.92; fx('ok');
          toast('기준선 3~5초 유지 ✓ — 이제 천천히 내쉬기 · 최대 흡식량 indicator 표시', 'ok');
          paintOverlay(); paintCta(); instRefresh();
        }
      }
    } else if (id === 'spirometer' && S.spiro.vol > 0 && S.spiro.hold !== '35') {
      S.spiro.vol = Math.max(0, S.spiro.vol - dt * 1.6);
      var sb2 = document.getElementById('preop-spiball'); if (sb2) sb2.style.bottom = Math.round(6 + S.spiro.vol * 76) + '%';
    } else if (id === 'skin' && S.skin.phase === 'wait') {
      S.skin.waitT = Math.max(0, S.skin.waitT - dt);
      var lp = document.getElementById('preop-skinph'); if (lp) lp.textContent = skinPhaseLabel();
      var ch = document.querySelector('#preop-ov .preop-vchip'); if (ch) ch.textContent = skinPhaseChip();
      if (S.skin.waitT <= 0) {
        S.skin.phase = 'wipe'; fx('ok');
        toast('제품 설명서 제시 시간 경과 ✓ — 이제 거즈로 복부를 문질러 닦아내세요', 'ok');
        paintOverlay(); paintTray(); paintCta();
      }
    }
  }

  function loop(ts) {
    if (!M || M.dead) return;
    var dt = Math.min(0.08, Math.max(0, (ts - M.last) / 1000)); M.last = ts;
    var el = Math.floor((Date.now() - S.startAt) / 1000);
    if (el !== M.lastClock) { M.lastClock = el; if (M.refs.elapsed) M.refs.elapsed.textContent = mmss(Math.min(el, 999)); }
    if (S.complete) {
      var c = S.complete; c.t -= dt;
      if (c.t <= 0) finishCountdown(); else updateCountdownUI();
    }
    updateLive(dt);
    M.raf = requestAnimationFrame(loop);
  }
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
    var f = document.querySelector('.preop-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.preop-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('preop-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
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
    var h = '<div class="preop-cover" id="preop-hyg-cover"><div class="preop-hygcard">' +
      '<div class="preop-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="preop-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="preop-hyg-body">' +
        '<div class="preop-hyg-frame" id="preop-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
          '<svg class="preop-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="preop-hyg-img" id="preop-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="preop-hyg-ring" id="preop-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="preop-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="preop-hyg-step">' + methodName + '</div><div class="preop-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="preop-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="preop-hyg-cta"><button type="button" data-act="preop-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="preop-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="preop-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="preop-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="preop-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="preop-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="preop-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, e = S.emr || {};
    return '<div class="preop-emr" id="preop-emr"><div class="preop-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="preop-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="preop-emr-sec"><div class="h">대상자</div>' +
        '<div class="preop-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="preop-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="preop-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="preop-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="preop-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="preop-emr-row"><span>알레르기</span><b>' + esc(p.allergy || '없음') + '</b></div>' +
        '<div class="preop-emr-row"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div>' +
        '<div class="preop-emr-row"><span>활력징후</span><b>BT ' + fmt1(S.vitals.bt) + '℃ · PR ' + S.vitals.hr + ' · RR ' + S.vitals.rr + ' · BP ' + S.vitals.sys + '/' + S.vitals.dia + ' · SpO₂ ' + S.vitals.spo2 + '%</b></div></div>' +
      '<div class="preop-emr-sec"><div class="h">수술 전 간호 처방</div>' +
        '<div class="preop-emr-rx">' + esc(S.rxText) + '</div>' +
        (e.order ? '<div class="preop-emr-row" style="margin-top:4px;"><span>처방</span><b>' + esc(e.order) + '</b></div>' : '') +
        (e.note ? '<div class="preop-emr-row"><span>주의</span><b>' + esc(e.note) + '</b></div>' : '') +
        '<div class="preop-emr-row"><span>금식(NPO)</span><b>전날 의사 지시 시간(자정)부터 물 포함 경구섭취 금지 · 장준비 · 최소 ' + NPO_HOURS + '시간</b></div>' +
        '<div class="preop-emr-row"><span>피부 준비</span><b>제모제 손목 안쪽 민감성 반응검사 → 복부(유두선~서혜부 위) 도포(문지르지 않음) → 제품 설명서 시간 후 제거 → 항균 세정(주름·배꼽 포함)</b></div>' +
        '<div class="preop-emr-row"><span>호흡 훈련</span><b>심호흡·기침(수술 부위 지지)·체위변경·다리운동 · 인센티브 스파이로미터: 최대 내쉬기→깊게 들이마시기(들숨)→' + HOLD_LO + '~' + HOLD_HI + '초 유지 · ' + REP_LO + '~' + REP_HI + '회 반복·휴지기 · 1시간에 ' + USE_MIN + '분</b></div>' +
        '<div class="preop-emr-row"><span>제거 물품</span><b>의치·보청기·안경·콘택트렌즈·장신구·매니큐어·가발·속옷·화장 · 흔들리는 치아 확인 · 귀중품 보관 · 수술 전 배뇨</b></div>' +
        '<div class="preop-emr-row"><span>원칙</span><b>수술 동의서·수술 부위 마킹 확인 · 개방형 대상자 확인 · 금식 위반 시 즉시 보고·일정 재확인 · 낙상 예방(난간)</b></div></div>' +
      '</div>';
  }
  function respTextOf() {
    if (S.npoBreak && S.npo.brokenDone && S.febrile && S.vit.febDone) return '금식 중 물을 마신 것과 수술 전 발열(BT ' + fmt1(S.vitals.bt) + '℃)을 호소함 — 즉시 담당 의사에게 보고하고 수술 일정·금식·검사를 재확인함';
    if (S.npoBreak && S.npo.brokenDone) return '금식 중 물을 마신 것을 호소함 — 즉시 수술실·담당 의사에게 보고하고 수술 일정·금식 상태를 재확인함';
    if (S.febrile && S.vit.febDone) return '수술 전 발열(BT ' + fmt1(S.vitals.bt) + '℃)을 호소함 — 담당 의사에게 보고하고 수술 일정·검사를 재확인함';
    if (S.peds) return '보호자가 “물 한 모금만”이라고 요청함 — 금식 이유와 흡인 위험을 설명하고 담당 의료진과 금식 시간을 확인함';
    if (S.anxCase) return '수술에 대한 불안을 호소함 — 설명하고 안정 간호를 시행함';
    return '이상 반응 없음 — 수술 전 교육·피부 준비를 이해하고 협조함 (수술 긴장감을 호소함)';
  }
  function vitalsLine(v) { return v ? ('BT ' + fmt1(v.bt) + '℃ · PR ' + v.hr + ' · RR ' + v.rr + ' · BP ' + v.sys + '/' + v.dia) : '—'; }
  function recordHTML() {
    var r = S.record, p = S.patient, v = S.vitals;
    var RCHECKS = recordChecks();
    var doneN = r.checks.filter(Boolean).length;
    var h = '<div class="preop-cover" id="preop-rec-cover"><div class="preop-record">' +
      '<div class="preop-rec-hd"><b>🗒 간호기록지 · 수술 전 간호</b><span class="stamp">' + stampText() + '</span><button type="button" class="x" data-act="preop-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;color:#24383c;">×</button></div>' +
      '<div class="preop-rec-body">' +
        '<div class="preop-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="preop-rec-cc"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div>' +
        '<div class="preop-rec-sec"><div class="lb">수술 전 간호 기록 <em>직접 확인·수행한 내용</em></div><div class="preop-rec-grid">' +
          '<div class="preop-rec-field"><span>처방 · 진단</span><b>' + esc(rxSummary()) + ' · ' + esc(p.dx) + '</b></div>' +
          '<div class="preop-rec-field"><span>수술 전 확인</span><b>수술 동의서 작성 ✓ · 수술 부위 마킹 ✓ · 개방형 확인·입원팔찌↔처방지 대조</b></div>' +
          '<div class="preop-rec-field"><span>금식(NPO) 시작 시각</span><b>' + esc(npoText()) + '</b></div>' +
          '<div class="preop-rec-field"><span>제거 물품</span><b>의치·보청기·안경·콘택트렌즈·장신구·매니큐어·가발·속옷·화장 제거 · 흔들리는 치아 확인 · 귀중품 보관 안내</b></div>' +
          '<div class="preop-rec-field"><span>피부 준비</span><b>' + esc(skinMethodName()) + (S.skin.method === 'cream' ? ' (손목 안쪽 반응검사 발진 없음)' : '') + ' · 복부(유두선~서혜부 위)' + (S.skin.method === 'clipper' ? ' 필요 부위 제모' : ' 도포·시간 엄수 제거') + ' · 항균 세정(주름·배꼽 포함)</b></div>' +
          '<div class="preop-rec-field"><span>교육 내용 · 이해도</span><b>심호흡·기침(수술 부위 지지)·체위변경·다리운동 · 인센티브 스파이로미터: 최대 내쉬기→깊게 들이마시기(들숨)→' + HOLD_LO + '~' + HOLD_HI + '초 유지, ' + REP_LO + '~' + REP_HI + '회 반복·휴지기, 1시간에 ' + USE_MIN + '분 · 이해도 확인 ✓</b></div>' +
          '<div class="preop-rec-field"><span>배뇨 · 정맥로 · 수술복</span><b>수술 전 자연배뇨 안내 · 정맥로 확인 · 예방적 항생제·전투약 확인 · 수술복 착용</b></div>' +
          '<div class="preop-rec-field"><span>V/S</span><b>' + esc(vitalsLine(v)) + ' · SpO₂ ' + v.spo2 + '%</b></div>' +
          '<div class="preop-rec-field"><span>대상자 반응</span><b>' + esc(respTextOf()) + '</b></div>' +
          '<div class="preop-rec-field"><span>최종 확인</span><b>최종 체크리스트 ✓ · 침대 난간 올리기(낙상 예방) ✓ · 폐기물 분리배출 ✓ · 마무리 손위생 ✓' + (S.fin.restored ? ' · 호출벨·이동 안내 ✓' : '') + '</b></div>' +
        '</div></div>' +
        '<div class="preop-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RCHECKS.length + '</em></div><div class="preop-rec-checks">';
    RCHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="preop-rec-check' + (on ? ' on' : '') + '" data-act="preop-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="preop-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="preop-rec-resps">';
    RECORD_RESPS_UI.forEach(function (t) { h += '<button type="button" class="preop-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="preop-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="preop-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="preop-rec-note" id="preop-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="preop-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="preop-rec-submit"' + (doneN === RCHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  var RECORD_RESPS_UI = ['이상 반응 없음', '수술 전 불안을 호소함 — 설명·안정 간호 시행', '금식 위반(물 섭취)을 호소함 — 즉시 보고·일정 재확인', '발열을 호소함 — 담당 의사에게 보고'];
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var h = '<div class="preop-cover" id="preop-res-cover"><div class="preop-result">' +
      '<div class="preop-res-top">' +
        '<div class="preop-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="preop-res-title"><div class="k">핵심기본간호술 4.1판 · 평가항목 12</div><h2>12 수술 전 간호</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="preop-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="preop-res-body">' +
        '<div class="preop-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="preop-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="preop-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="preop-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="preop-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="preop-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      '<div class="preop-res-ft"><button type="button" class="retry" data-act="preop-retry">다시 연습하기</button><button type="button" class="exit" data-act="preop-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="preop-cover preop-exitcover" id="preop-exitcover"><div class="preop-exitcard" role="dialog" aria-modal="true" aria-labelledby="preop-exit-title">' +
      '<div class="preop-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="preop-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="preop-exit-actions"><button type="button" class="stay" data-act="preop-exit-stay">계속 연습</button><button type="button" class="leave" data-act="preop-exit-leave">나가기</button></div>' +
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
    var __hi = M.refs.fx.querySelector('#preop-hyg-img');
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
    S.stepIdx = i; S.phase = i === 0 ? 'prep' : 'run'; S.armed = null; S.drag = null; S.hold = null; S.emrOpen = false; S.complete = null;
    var id = STEPS[i].id;
    if (id === 'npo') S.npo = newNpo();
    if (id === 'vitals') S.vit = newVit();
    if (id === 'remove') S.remove = newRemove();
    if (id === 'skin') S.skin = newSkin();
    if (id === 'breathing') S.breath = newBreath();
    if (id === 'spirometer') S.spiro = newSpiro();
    if (id === 'voidiv') S.voidiv = newVoid();
    if (id === 'final') S.fin = newFinal();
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(12, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(),
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(12, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__PREOP2_SESSION = { key: (window.__PREOP2_SESSION && window.__PREOP2_SESSION.key) || '12preop|practice', S: S };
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
    M.homeBtn = M.root.querySelector('.preop-home');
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
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'preop-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
  function toolKind(key) { var id = STEPS[curStepIdx()].id, tl = toolsOf(id) || []; for (var k = 0; k < tl.length; k++) if (tl[k].key === key) return tl[k].kind; return 'box'; }
  function toolName(key) { var id = STEPS[curStepIdx()].id, tl = toolsOf(id) || []; for (var k = 0; k < tl.length; k++) if (tl[k].key === key) return tl[k].name; return key; }
  function removeIcon(k) { for (var i = 0; i < REMOVE_ITEMS.length; i++) if (REMOVE_ITEMS[i].k === k) return REMOVE_ITEMS[i].icon; return 'box'; }
  function dragIcon(k) { return k === 'band' ? 'band' : k === 'consent' ? 'consent' : k === 'cup' ? 'cup' : k === 'meal' ? 'meal' : 'box'; }
  function overTray(cx, cy) {
    try {
      if (!M || !M.refs.tray || M.refs.tray.classList.contains('hidden')) return false;
      var r = M.refs.tray.getBoundingClientRect();
      return cx >= r.left - 6 && cx <= r.right + 6 && cy >= r.top - 6 && cy <= r.bottom + 6;
    } catch (e) { return false; }
  }
  function rmRemove(k) {
    if (!S || STEPS[curStepIdx()].id !== 'remove') return;
    var it = null; for (var i = 0; i < REMOVE_ITEMS.length; i++) if (REMOVE_ITEMS[i].k === k) it = REMOVE_ITEMS[i];
    if (!it || S.remove.rm[k]) return;
    S.remove.rm[k] = true; fx('pick');
    toast(it.n + ' 제거 ✓ — ' + it.s, 'ok');
    paintTray(); paintOverlay(); paintCta(); instRefresh();
  }
  function dropDitem(uv, k) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'check') {
      if (k === 'band') {
        if (inZone(uv.u, uv.v, POS.chart)) {
          S.check.matched.name = true; S.check.matched.reg = true; fx('drop');
          toast('입원팔찌 ↔ 처방지 대조 ✓ — 성명 ' + S.patient.name + ' · 등록번호 ' + S.patient.regNo + ' 일치', 'ok');
          paintOverlay(); paintCta(); instRefresh();
        } else toast('입원팔찌는 처방지·차트(간호사 손) 위로 끌어다 놓으세요', 'info');
      } else if (k === 'consent') {
        if (inZone(uv.u, uv.v, POS.chart)) {
          S.check.consent = true; fx('drop');
          toast('수술 동의서 작성 확인 ✓ — 수술 전 필수 확인', 'ok');
          paintOverlay(); paintCta(); instRefresh();
        } else toast('수술 동의서는 차트 위로 끌어다 놓으세요', 'info');
      }
      return;
    }
    if (id === 'npo') {
      if (k === 'cup' || k === 'meal') {
        if (inZone(uv.u, uv.v, POS.outbin)) {
          if (k === 'cup') S.npo.cupOut = true; else S.npo.mealOut = true;
          fx('waste');
          toast((k === 'cup' ? '물컵 치움 ✓' : '식판 치움 ✓') + ' — 금식(NPO) 중 물 포함 경구섭취 금지', 'ok');
          paintOverlay(); paintCta(); instRefresh();
        } else toast('식기 반납함(아래쪽 점선 구역)으로 끌어다 놓으세요', 'info');
      }
      return;
    }
  }
  function skinRubAt(u, v) {
    var sk = S.skin; if (sk.phase !== 'apply') return;
    var cells = SKIN_CELLS, hit = 0, els = document.querySelectorAll('#preop-skinmask i');
    for (var i = 0; i < cells.length; i++) {
      var c = cells[i];
      var dx = (c.u - u) / 0.055, dy = (c.v - v) / 0.075;
      if (dx * dx + dy * dy > 1.0) continue;
      if (sk.cov[i]) continue;
      sk.cov[i] = true; sk.covN++; hit++;
      if (els[i]) els[i].classList.add('on');
    }
    if (hit) {
      fx('swab');
      var bar = document.getElementById('preop-skinbar'); if (bar) bar.style.width = Math.round(skinCovPct() * 100) + '%';
      var ph = document.getElementById('preop-skinph'); if (ph) ph.textContent = skinPhaseLabel();
      var ch = document.querySelector('#preop-ov .preop-vchip'); if (ch) ch.textContent = skinPhaseChip();
      if (sk.covN / sk.total >= SKIN_NEED) skinApplyDone();
    }
  }
  function skinApplyDone() {
    var sk = S.skin; sk.applied = true; sk.method = 'cream'; sk.phase = 'wait'; sk.waitT = SKIN_T;
    fx('ok'); toast('제모크림 도포 ✓ — 제품 설명서 제시 시간(3초)을 기다리세요 (조기 제거 −2)', 'ok');
    paintOverlay(); paintTray(); paintCta(); instRefresh();
  }
  function skinWipeAt(u, v) {
    var sk = S.skin; if (sk.phase !== 'wipe') return;
    var cells = SKIN_CELLS, hit = 0, els = document.querySelectorAll('#preop-skinmask i');
    for (var i = 0; i < cells.length; i++) {
      var c = cells[i];
      var dx = (c.u - u) / 0.055, dy = (c.v - v) / 0.075;
      if (dx * dx + dy * dy > 1.0) continue;
      if (sk.wcov[i]) continue;
      sk.wcov[i] = true; sk.wcovN++; hit++;
      if (els[i]) els[i].classList.remove('on');
    }
    if (hit) {
      fx('swab');
      var bar = document.getElementById('preop-skinbar'); if (bar) bar.style.width = Math.round(skinWipePct() * 100) + '%';
      var ph = document.getElementById('preop-skinph'); if (ph) ph.textContent = skinPhaseLabel();
      var ch = document.querySelector('#preop-ov .preop-vchip'); if (ch) ch.textContent = skinPhaseChip();
      if (sk.wcovN / sk.total >= SKIN_NEED) skinWipeDone();
    }
  }
  function skinWipeDone() {
    var sk = S.skin; sk.wiped = true; sk.cleansed = true; sk.hygiene = true; sk.phase = 'check';
    fx('ok'); toast('제모크림 닦아냄 ✓ · 항균 세정(주름·배꼽 포함) ✓ · 장갑 벗고 손위생 ✓ — 복부 피부 상태를 확인하세요', 'ok');
    paintOverlay(); paintTray(); paintCta(); instRefresh();
  }
  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'preop-hyg-cover') { closeHyg(); return; }
    if (t.id === 'preop-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.preop-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.preop-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#preop-fx')) return;
    if (S.complete && t.closest && t.closest('#preop-frame')) return;
    if (S.done) return;
    /* ── 홀드 버튼 (심호흡 · 스파이로미터) ── */
    var hb = t.closest && t.closest('.preop-holdbtn');
    if (hb) {
      var hk = hb.getAttribute('data-hold');
      if (hk === 'sphex' && !S.spiro.mp) { toast('먼저 마우스피스를 입에 물리세요 (환자 입 표시를 누르기)', 'info'); return; }
      if (hk === 'brout' && !S.breath.inDone) return;
      if (hk === 'brin' && S.breath.inDone) return;
      if (hk === 'brin' && S.breath.outDone) return;
      if (hk === 'brout' && S.breath.outDone) return;
      try { e.preventDefault(); } catch (erH) {}
      S.hold = { k: hk, id: e.pointerId == null ? 1 : e.pointerId };
      hb.classList.add('holding');
      fx(hk === 'spinh' ? 'syringe_pull' : 'tap');
      return;
    }
    var i = curStepIdx(), id = STEPS[i].id;
    /* ── 무대 드래그 아이템 (제거 물품 · 팔찌 · 동의서 · 물컵 · 식판) ── */
    var di = t.closest && t.closest('.preop-ditem');
    if (di) {
      if (S.complete) return;
      var rk = di.getAttribute('data-rmk'), dk = di.getAttribute('data-drag');
      if (rk) {
        S.drag = { mode: 'ritem', k: rk, x0: e.clientX, y0: e.clientY, moved: false, icon: removeIcon(rk) };
        try { e.preventDefault(); } catch (erI) {}
        return;
      }
      if (dk) {
        S.drag = { mode: 'ditem', k: dk, x0: e.clientX, y0: e.clientY, moved: false, icon: dragIcon(dk) };
        try { e.preventDefault(); } catch (erJ) {}
        return;
      }
    }
    /* ── 난간 손잡이 드래그 ── */
    var rl = t.closest && t.closest('.preop-railknob');
    if (rl) {
      if (id !== 'final' || S.fin.rails) return;
      S.drag = { mode: 'rail', v: S.fin.railV == null ? POS.rail.bot : S.fin.railV, lastY: e.clientY };
      try { e.preventDefault(); } catch (erR) {}
      return;
    }
    /* ── 피부 준비: 복부 문지르기 시작 ── */
    if (id === 'skin' && (S.skin.phase === 'apply' || S.skin.phase === 'wipe' || S.skin.phase === 'wait')) {
      var uvS = uvFromClient(e.clientX, e.clientY);
      if (uvS && inZone(uvS.u, uvS.v, POS.abdomen)) {
        if (S.skin.phase === 'wait') {
          addErr('skin-early', '제모제는 제품 설명서에 제시된 시간(3초)을 지켜야 해요 — 일찍 닦으면 제모가 안 되고 피부 손상 위험 (−2)', 'skin-early', 2);
          return;
        }
        S.drag = { mode: 'rub', lastX: e.clientX, lastY: e.clientY };
        try { e.preventDefault(); } catch (erS) {}
        if (S.skin.phase === 'apply') skinRubAt(uvS.u, uvS.v); else skinWipeAt(uvS.u, uvS.v);
        return;
      }
    }
    /* ── 트레이 도구 ── */
    var trIt = t.closest && t.closest('.preop-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key0 = trIt.getAttribute('data-tool');
      if (key0 === 'item' || !key0) return;
      if (trIt.disabled || toolDone(key0)) return;
      S.drag = { mode: 'tray', key: key0, x0: e.clientX, y0: e.clientY, moved: false, kind: toolKind(key0) };
      return;
    }
    /* ── 일반 탭 [data-act] ── */
    if (t.closest && t.closest('[data-act]')) {
      var tapEl = t.closest('[data-act]');
      if (S && e.pointerType && e.pointerType !== 'mouse') S._tapAct = { el: tapEl, x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
      return;
    }
  }
  function onPointerMoveWin(e) {
    if (!M || !S) return;
    if (S.drag && S.drag.mode === 'hyg') { hygMove(e.clientX, e.clientY); return; }
    if (S.drag && S.drag.mode === 'rub') {
      var uvR = uvFromClient(e.clientX, e.clientY);
      if (uvR && inZone(uvR.u, uvR.v, POS.abdomen)) {
        if (S.skin.phase === 'apply') skinRubAt(uvR.u, uvR.v); else if (S.skin.phase === 'wipe') skinWipeAt(uvR.u, uvR.v);
      }
      return;
    }
    if (S.drag && S.drag.mode === 'rail') {
      var dR = S.drag; var dy = e.clientY - dR.lastY; dR.lastY = e.clientY;
      var fR = frameBox();
      if (fR && fR.h) dR.v = Math.max(POS.rail.top, Math.min(POS.rail.bot, dR.v + dy / fR.h));
      var kn = document.getElementById('preop-railknob');
      if (kn) kn.style.top = ((dR.v - POS.rail.top) / (POS.rail.bot - POS.rail.top) * 100).toFixed(1) + '%';
      return;
    }
    if (!S.drag) return;
    var d = S.drag;
    if (d.mode === 'tray') {
      if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) { d.moved = true; ghostShow(d.kind, e.clientX, e.clientY); }
      if (d.moved) ghostShow(d.kind, e.clientX, e.clientY);
      return;
    }
    if (d.mode === 'ritem' || d.mode === 'ditem') {
      if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) { d.moved = true; ghostShow(d.icon, e.clientX, e.clientY); }
      if (d.moved) ghostShow(d.icon, e.clientX, e.clientY);
      return;
    }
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
    if (S.hold) {
      if (e.type === 'pointercancel' || S.hold.id == null || e.pointerId === S.hold.id) holdRelease(false);
    }
    var d = S.drag; if (!d) return;
    var uv = uvFromClient(e.clientX, e.clientY);
    if (d.mode === 'rail') {
      S.drag = null;
      if (d.v <= 0.34) {
        S.fin.railV = d.v; S.fin.rails = true; fx('snap');
        toast('침대 난간 올림 ✓ — 바퀴 고정 · 낙상 예방', 'ok');
        paintOverlay(); instRefresh();
      } else {
        S.fin.railV = POS.rail.bot; fx('tap');
        toast('난간 손잡이를 맨 위 구간까지 끌어 올려야 해요', 'info');
        paintOverlay();
      }
      return;
    }
    if (d.mode === 'rub') { S.drag = null; return; }
    if (d.mode === 'tray') {
      S.drag = null; ghostHide();
      if (d.moved) {
        M._supUntil = performance.now() + 240;
        if (uv && inFrame(uv, 0.03)) dropAt(uv, d.key);
      }
      return;
    }
    if (d.mode === 'ritem') {
      S.drag = null; ghostHide();
      M._supUntil = performance.now() + 240;
      if (!d.moved) { rmRemove(d.k); return; }
      if (overTray(e.clientX, e.clientY)) { rmRemove(d.k); return; }
      if (e.type !== 'pointercancel') toast('제거 물품 보관함(오른쪽)으로 끌어다 놓거나, 물품을 눌러 벗기세요', 'info');
      return;
    }
    if (d.mode === 'ditem') {
      S.drag = null; ghostHide();
      M._supUntil = performance.now() + 240;
      if (d.moved && uv) dropDitem(uv, d.k);
      return;
    }
  }
  function onInputRoot(e) {
    var t = e.target; if (!t) return;
    if (t.id === 'preop-rec-note' && S.record) { S.record.note = t.value; return; }
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'preop-exitcover' || (tgtC.classList && tgtC.classList.contains('preop-cover')))) return;
    }
    if (e.target && e.target.id === 'preop-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#preop-emr') && !e.target.closest("[data-act='preop-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#preop-emr') && !e.target.closest("[data-act='preop-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var trIt = e.target.closest && e.target.closest('.preop-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key = trIt.getAttribute('data-tool');
      if (key === 'item') {
        var idx = Number(trIt.getAttribute('data-i')); var it = S.items[idx]; if (!it) return;
        if (!it.ok) {
          if (S.prep.wrong.indexOf(idx) < 0) {
            S.prep.wrong.push(idx);
            addErr('wrong-item', it.err || ('불필요한 물품: ' + it.name + ' — 수술 전 간호에 필요하지 않아요'), 'prep-' + idx);
          }
          paintTray(); paintOverlay(); paintCta(); return;
        }
        if (S.prep.selMap[idx]) { delete S.prep.selMap[idx]; S.prep.sel = S.prep.sel.filter(function (x) { return x !== idx; }); fx('tap'); }
        else { if (S.prep.sel.length >= 14) { toast('카트 선반이 가득 찼어요 (최대 14개)', 'info'); return; } S.prep.selMap[idx] = true; S.prep.sel.push(idx); fx('pick'); }
        paintTray(); paintOverlay(); paintCta(); return;
      }
      if (key) {
        if (trIt.disabled || toolDone(key)) return;
        toast('도구는 누르기가 아니라 무대로 끌어다 놓아 사용합니다', 'info');
        return;
      }
    }
  }
  function handleAct(act, el) {
    var i = curStepIdx(), id = STEPS[i].id;
    if (!act) return;
    if (act === 'preop-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'preop-exit-stay') { stayInSim(); return; }
    if (act === 'preop-exit-leave') { exitToHome(); return; }
    if (act === 'preop-count-skip') { skipCountdown(); return; }
    if (act === 'preop-retry') { retry(); return; }
    if (act === 'preop-exit') { exitToHome(); return; }
    if (act === 'preop-hyg') {
      var mode = id === 'final' ? 'final' : 'main';
      openHyg(mode, el ? el.getAttribute('data-m') : 'gel'); return;
    }
    if (act === 'preop-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'preop-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'preop-hyg-close') { closeHyg(); return; }
    if (act === 'preop-hyg-start') { hygStart(); return; }
    if (S.complete) return;

    /* ── 1/11 물품 준비 ── */
    if (act === 'preop-prep-done') {
      if (id !== 'prep') return;
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      if (S.prep.sel.length < okN) return;
      completeStep('물품 준비 완료'); return;
    }
    /* ── 2/11 손위생·대상자 확인·동의서·마킹 ── */
    if (act === 'preop-cq') {
      if (id !== 'check') return;
      var qk = el.getAttribute('data-k');
      if (qk === 'closed') {
        S.check.openQ = 'closed';
        addErr('closed-q', '폐쇄형 질문은 잘못된 확인을 막지 못해요 — “성함이 어떻게 되세요?”라고 개방형으로 질문하세요 (−2)', 'closed-q', 2);
        paintOverlay(); instRefresh(); return;
      }
      if (S.hyg.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [손소독제]·[물과 비누]', 'info'); return; }
      S.check.openQ = 'open'; fx('tap');
      toast('개방형 질문 ✓ — 대상자가 스스로 이름을 말하게 했어요', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-ccheck') {
      if (id !== 'check') return;
      var ck = el.getAttribute('data-k');
      if (ck === 'explained' && S.check.openQ !== 'open') { toast('먼저 개방형 질문으로 대상자를 확인하세요', 'info'); return; }
      if (ck === 'marking' && S.check.openQ !== 'open') { toast('먼저 개방형 질문으로 대상자를 확인하세요', 'info'); return; }
      S.check[ck] = !S.check[ck]; fx('tap');
      if (S.check[ck]) toast(ck === 'consent' ? '수술 동의서 작성 확인 ✓' : ck === 'marking' ? '수술 부위 마킹(표시) 확인 ✓ — 수술 부위 오류 예방' : '수술 이해 확인·불안 사정·설명 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-check-done') {
      if (id !== 'check') return;
      if (S.hyg.count < 1) { addErr('hygiene', '환자 접촉 전 손위생을 먼저 수행하세요', 'check-hyg', 2); return; }
      if (S.check.openQ !== 'open' || !S.check.matched.name || !S.check.matched.reg || !S.check.explained) { toast('대상자 확인·설명을 완료하세요', 'info'); return; }
      if (!S.check.consent) { addErr('consent', '수술 동의서 작성 여부 확인 누락 — 수술 전 필수 확인 (−2)', 'consent-miss', 2); return; }
      if (!S.check.marking) { addErr('marking', '수술 부위 마킹(표시) 확인 누락 — 수술 부위 오류 예방 (−2)', 'marking-miss', 2); return; }
      completeStep('손위생·대상자 확인·수술 동의서·마킹·설명 완료'); return;
    }
    /* ── 3/11 금식(NPO)·알레르기·과거력 ── */
    if (act === 'preop-npo-ask') {
      if (id !== 'npo' || S.npo.asked) return;
      if (!S.npo.signOn) { toast('먼저 금식(NPO) 안내판을 헤드보드에 붙이고 물컵·식판을 치우세요', 'info'); return; }
      S.npo.asked = true; fx('tap');
      if (S.npoBreak) {
        S.npo.brokenShown = true; fx('warn');
        toast('⚠ “아까 목이 말라서 물을 마셨어요” — 물도 금식에 포함! 즉시 수술실·담당 의사에게 보고하세요', 'warn');
      } else {
        S.npo.intakeOk = true;
        toast('마지막 경구섭취 확인 ✓ — 자정부터 금식(물 포함) 중', 'ok');
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-npo-act') {
      if (id !== 'npo' || !S.npo.brokenShown || S.npo.brokenDone) return;
      var nk = el.getAttribute('data-k');
      if (nk === 'report') { S.npo.brokenAct = 'report'; S.npo.brokenDone = true; fx('tap'); toast('즉시 수술실·담당 의사에게 보고하고 수술 일정·금식 상태를 재확인했어요 ✓', 'ok'); }
      else if (nk === 'ignore') { S.npo.brokenAct = 'ignore'; addErr('npo-ignore', '물은 금식에 해당하지 않는다며 그대로 두면 흡인 위험 — 수술 전 금식에는 물도 포함됩니다. 즉시 보고·일정 재확인 (−2)', 'npo-ignore', 2); }
      else { S.npo.brokenAct = 'scold'; addErr('npo-scold', '환자를 꾸짖기만 하고 보고하지 않으면 환자 안전이 위험해요 — 즉시 수술실·담당 의사에게 보고하고 일정·금식 상태를 재확인하세요 (−2)', 'npo-scold', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-npo-allergy') {
      if (id !== 'npo') return;
      if (!S.npo.signOn) { toast('먼저 금식 안내판 부착과 식기 치우기를 완료하세요', 'info'); return; }
      S.npo.allergy = !S.npo.allergy; fx('tap');
      if (S.npo.allergy) toast('알레르기·과거력·복용 약 확인 ✓ — 항응고제·당뇨약은 수술 전 복용 지시를 의사에게 확인', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-npo-done') {
      if (id !== 'npo' || !S.npo.asked) return;
      if (!S.npo.signOn) { addErr('npo-sign', '금식(NPO) 안내판 부착 누락 — 침상 헤드보드에 붙여야 해요 (−2)', 'npo-sign-miss', 2); return; }
      if (!S.npo.cupOut || !S.npo.mealOut) { addErr('npo-food', '침상 옆 물컵·식판이 남아 있어요 — 물 포함 경구섭취 금지(NPO)를 위해 치워야 합니다 (−2)', 'npo-food-miss', 2); return; }
      if (S.npoBreak && !S.npo.brokenDone) { addErr('npo-noreport', '금식 위반(물 섭취)을 확인하고도 그대로 두었어요 — 즉시 수술실·담당 의사에게 보고하고 수술 일정·금식을 재확인하세요 (미보고 −2)', 'npo-noreport', 2); return; }
      if (!S.npo.allergy) { addErr('npo-allergy', '알레르기·과거력·복용 약 확인이 누락됐어요 (−2)', 'npo-allergy-miss', 2); return; }
      if (!S.npo.edu) { S.npo.edu = true; }
      completeStep(S.npoBreak ? '금식 위반 → 즉시 보고·일정 재확인 완료' : '금식(NPO)·알레르기·과거력 확인 완료'); return;
    }
    /* ── 4/11 기저 V/S·임상 검사 ── */
    if (act === 'preop-lab-row') {
      if (id !== 'vitals') return;
      var lk = el.getAttribute('data-k');
      if (lk === 'bt' && !S.vit.temp) { toast('먼저 전자 체온계를 환자 겨드랑이 위로 끌어다 측정하세요', 'info'); return; }
      if (lk === 'bp' && !S.vit.bp) { toast('먼저 혈압 커프를 환자 상완 위로 끌어다 측정하세요', 'info'); return; }
      var abn = labAbnKeys().indexOf(lk) >= 0;
      if (!abn) { fx('tap'); toast(LAB_NAMES[lk] + ' — 정상 범위 ✓ (눌러서 확인)', 'info'); return; }
      S.vit.caught[lk] = true; fx('tap');
      if (lk === 'bt') { S.vit.febShown = true; fx('warn'); toast('⚠ 발열 BT ' + fmt1(S.vitals.bt) + '℃ — 담당 의사에게 보고하고 수술 일정·검사를 재확인하세요', 'warn'); }
      else if (lk === 'bp') toast('혈압 상승 소견 ✓ — 담당 의사에게 보고·재확인', 'ok');
      else if (lk === 'spo2') toast('SpO₂ 저하 소견 ✓ — 담당 의사에게 보고·재확인', 'ok');
      else toast('복용약: 아스피린(항혈소판제) ✓ — 중단·유지 여부 담당 의사에게 확인', 'ok');
      if (labAbnKeys().every(function (k) { return !!S.vit.caught[k]; })) { S.vit.lab = true; toast('임상 검사 확인 ✓ — CBC·혈당·응고검사(PT/aPTT)·흉부 X선', 'ok'); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-vs-feb') {
      if (id !== 'vitals' || !S.vit.febShown || S.vit.febDone) return;
      var fk = el.getAttribute('data-k');
      if (fk === 'report') { S.vit.febAct = 'report'; S.vit.febDone = true; fx('tap'); toast('발열 소견을 담당 의사에게 보고하고 수술 일정·검사를 재확인했어요 ✓', 'ok'); }
      else if (fk === 'treat') { S.vit.febAct = 'treat'; addErr('feb-treat', '처방 없는 해열제 투약은 금지 — 발열 소견은 담당 의사에게 보고하고 수술 일정·검사를 재확인하세요 (−2)', 'feb-treat', 2); }
      else { S.vit.febAct = 'ignore'; addErr('feb-ignore', '수술 전 발열은 감염·흡인 위험 신호 — 무시하지 말고 담당 의사에게 보고·재확인하세요 (−2)', 'feb-ignore', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-vs-done') {
      if (id !== 'vitals' || !S.vit.measured) return;
      if (S.febrile && !S.vit.febDone) { addErr('feb-noreport', '발열(BT ' + fmt1(S.vitals.bt) + '℃)을 확인하고도 보고하지 않았어요 — 담당 의사에게 보고·일정 재확인 (−2)', 'feb-noreport', 2); return; }
      if (!S.vit.lab) { addErr('lab-miss', '임상 검사(CBC·혈당·응고검사·흉부 X선)와 주의 항목 확인 누락 (−2)', 'lab-miss', 2); return; }
      completeStep('기저 V/S·임상 검사 확인 완료'); return;
    }
    /* ── 5/11 수술 전 제거 물품 ── */
    if (act === 'preop-rm-teeth') {
      if (id !== 'remove') return;
      S.remove.teeth = !S.remove.teeth; fx('tap');
      if (S.remove.teeth) toast('흔들리는 치아 확인 ✓ — 기도 삽관 시 치아 손상·흡인 예방', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-rm-valuables') {
      if (id !== 'remove') return;
      S.remove.valuables = !S.remove.valuables; fx('tap');
      if (S.remove.valuables) toast('귀중품 안내 ✓ — 병원 보관함에 잠그거나 가족이 보관하도록 안내', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-remove-done') {
      if (id !== 'remove') return;
      var rmiss = REMOVE_ITEMS.filter(function (it) { return !S.remove.rm[it.k]; });
      if (rmiss.length) {
        var rmTxt = rmiss.slice(0, 3).map(function (x) { return x.n; }).join('·') + (rmiss.length > 3 ? ' 등' : '');
        addErr('remove-miss', rmTxt + ' 제거가 남아 있어요 — 하나라도 방치 시 화상·기도폐쇄·SpO₂ 오차 위험 (−2)', 'remove-miss', 2); return;
      }
      if (!S.remove.teeth) { addErr('loose-teeth', '흔들리는 치아 확인 누락 — 기도 삽관 시 치아 손상·흡인 위험 (−2)', 'loose-teeth', 2); return; }
      if (!S.remove.valuables) { addErr('valuables', '귀중품 보관 안내 누락 — 병원 보관함에 잠그거나 가족에게 보관하도록 안내하세요 (−2)', 'valuables', 2); return; }
      completeStep('수술 전 제거 물품·흔들리는 치아·귀중품 확인 완료'); return;
    }
    /* ── 6/11 수술 부위 피부 준비 ── */
    if (act === 'preop-skin-check') {
      if (id !== 'skin' || S.skin.phase !== 'check') return;
      S.skin.check = true; fx('tap');
      toast('피부 상태 확인 ✓ — 발적·상처 없음 · 건조한 피부', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-skin-skip') {
      if (id !== 'skin' || S.skin.phase !== 'wait') return;
      S.skin.waitT = 0; S.skin.phase = 'wipe'; fx('ok');
      toast('제품 설명서 제시 시간 경과 ✓ — 이제 거즈로 복부를 문질러 닦아내세요', 'ok');
      paintOverlay(); paintTray(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-skin-done') {
      if (id !== 'skin') return;
      var sk0 = S.skin;
      if (!sk0.patch) return;
      if (!sk0.applied) { addErr('skin-apply', '수술 부위 제모·피부 확인 누락 (−2)', 'skin-apply-miss', 2); return; }
      if (!sk0.wiped) { addErr('skin-wipe', '제품 설명서 시간 경과 후 제모크림 제거 누락 — 시간 엄수 (−2)', 'skin-wipe-miss', 2); return; }
      if (!sk0.check) { addErr('skin-check', '수술 부위 피부 상태(발적·상처 없음) 확인 누락 (−2)', 'skin-check-miss', 2); return; }
      completeStep('수술 부위 피부 준비 완료 — 제모제(제모크림)'); return;
    }
    /* ── 7/11 심호흡·기침·체위변경·다리운동 교육 ── */
    if (act === 'preop-br-hot') {
      if (id !== 'breathing') return;
      var bk = el.getAttribute('data-k');
      if (bk === 'cough') {
        if (!S.breath.splint) { toast('먼저 베개로 절개 부위를 지지(Splinting)하세요', 'info'); return; }
        if (S.breath.cough) return;
        S.breath.cough = true; fx('ok');
        toast('효과적인 기침 ✓ — 베개로 절개 부위를 지지한 채 입으로 “하” 소리내어 기침', 'ok');
      } else if (bk === 'position') {
        if (S.breath.position) return;
        S.breath.position = true; fx('tap');
        toast('체위 변경·조기이상 ✓ — 2시간마다 체위 변경, 수술 후 조기 이상', 'ok');
      } else if (bk === 'leg') {
        if (S.breath.leg) return;
        S.breath.legTaps = Math.min(2, (S.breath.legTaps || 0) + 1); fx('tap');
        if (S.breath.legTaps >= 2) { S.breath.leg = true; toast('발목 펌핑 2회 ✓ — 굽혔다 펴기 다리운동으로 혈전 예방', 'ok'); }
        else toast('발목 펌핑 ' + S.breath.legTaps + '/2 — 한 번 더 굽혔다 펴세요', 'info');
      } else if (bk === 'teach') {
        if (S.breath.teachBack) return;
        if (!(S.breath.deep && S.breath.splint && S.breath.cough)) { toast('먼저 심호흡·지지·기침을 마친 뒤 대상자 시범을 확인하세요', 'info'); return; }
        S.breath.teachBack = true; fx('ok');
        toast('대상자 시범·이해도 확인(되묻기) ✓ — 수술 후에도 같은 방법으로 반복하도록 교육', 'ok');
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-br-nocough') {
      if (id !== 'breathing') return;
      addErr('br-nocough', '기침을 참으라고만 하면 무기폐·폐렴 위험이 커져요 — 수술 부위를 지지하며 효과적으로 기침하도록 격려하세요 (−2)', 'br-nocough', 2);
      return;
    }
    if (act === 'preop-br-done') {
      if (id !== 'breathing') return;
      var b0 = S.breath;
      if (!b0.deep || !b0.cough || !b0.splint || !b0.position || !b0.leg) { addErr('br-miss', '심호흡·기침·체위변경·다리운동 교육이 일부 빠졌어요 — 수술 부위 지지(Splinting)하며 기침 포함 모두 교육 (−2)', 'br-miss', 2); return; }
      if (!b0.teachBack) { addErr('br-teach', '대상자 시범·이해도 확인(되묻기) 누락 (−2)', 'br-teach', 2); return; }
      completeStep('심호흡·기침·체위변경·다리운동 교육 완료'); return;
    }
    /* ── 8/11 인센티브 스파이로미터 교육 ── */
    if (act === 'preop-sp-mp') {
      if (id !== 'spirometer' || S.spiro.mp) return;
      S.spiro.mp = true; fx('tap');
      toast('마우스피스 물림 ✓ — 입술로 꽉 물고 앉아서 어깨를 편하게', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-sp-blow') {
      if (id !== 'spirometer' || S.spiro.hold === '35') return;
      S.spiro.mode = 'blow';
      addErr('spiro-blow', '인센티브 스파이로미터는 불어서(날숨)가 아니라 최대한 내쉰 뒤 깊게 들이마시며(들숨) 사용해요 — 불기 선택은 −2', 'spiro-blow', 2);
      paintOverlay(); return;
    }
    if (act === 'preop-sp-done') {
      if (id !== 'spirometer') return;
      var p0 = S.spiro;
      if (!p0.exhaleFirst) return;
      if (p0.mode !== 'inhale' || !p0.deepIn || p0.hold !== '35' || !p0.exhaleSlow || !p0.freq || !p0.practice || !p0.mark) { addErr('spiro-miss', '스파이로미터 사용법 실습이 일부 빠졌어요 — 최대 내쉬기→깊게 들이마시기→3~5초 유지→천천히 내쉬기·5~10회 반복·휴지기·1시간에 10분·최대 흡식량 indicator (−2)', 'spiro-miss', 2); return; }
      completeStep('인센티브 스파이로미터 사용법 교육 완료'); return;
    }
    /* ── 9/11 배뇨·정맥로·항생제·수술복 ── */
    if (act === 'preop-vd-hot') {
      if (id !== 'voidiv') return;
      var vk = el.getAttribute('data-k');
      if (S.voidiv[vk]) return;
      S.voidiv[vk] = true; fx('tap');
      if (vk === 'iv') toast('정맥로(IV line) 확보·개방성 확인 ✓', 'ok');
      else if (vk === 'drain') toast('복부 확인 ✓ — 수술 전 배액관·배액 없음 (수술 후 배액관은 수술 전 준비 물품 아님)', 'ok');
      else if (vk === 'abx') toast('예방적 항생제·전투약 처방 확인 ✓ — 약명·용량·투약 시간 확인', 'ok');
      else if (vk === 'voided') toast('수술 전 화장실 다녀오기(자연배뇨) 안내 ✓ — 수술 후 소변 정체 예방', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-vd-done') {
      if (id !== 'voidiv') return;
      if (!S.voidiv.voided) { addErr('void-miss', '수술 전 화장실 다녀오기(자연배뇨) 안내 누락 — 수술 후 소변 정체 예방을 위해 확인하세요 (−2)', 'void-miss', 2); return; }
      if (!S.voidiv.iv) { addErr('iv-miss', '정맥로(IV line) 확보·개방성 확인 누락 (−2)', 'iv-miss', 2); return; }
      if (!S.voidiv.abx) { addErr('abx-miss', '예방적 항생제·전투약 처방 확인 누락 — 약명·용량·투약 시간 확인 (−2)', 'abx-miss', 2); return; }
      if (!S.voidiv.gown) { addErr('gown-miss', '수술복 착용 확인 누락 (−2)', 'gown-miss', 2); return; }
      if (!S.voidiv.blanket) { addErr('blanket-miss', '담요 정돈 누락 — 다리 위로 담요를 정돈 (−2)', 'blanket-miss', 2); return; }
      if (!S.voidiv.drain) { addErr('drain-miss', '배액관·배액 여부 확인 누락 (−2)', 'drain-miss', 2); return; }
      completeStep('배뇨·정맥로·항생제·전투약·수술복 확인 완료'); return;
    }
    /* ── 10/11 최종 체크리스트·난간·손위생·정리 ── */
    if (act === 'preop-fin-check') {
      if (id !== 'final') return;
      S.fin.checklist = !S.fin.checklist; fx('tap');
      if (S.fin.checklist) toast('수술 전 체크리스트 최종 확인 ✓ — 동의서·부위 마킹·NPO·제거 물품·V/S·검사', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-fin-restore') {
      if (id !== 'final') return;
      S.fin.restored = !S.fin.restored; fx('tap');
      if (S.fin.restored) toast('이불 정리·호출벨 제공·수술실 이동 안내 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-fin-hyg') { if (id !== 'final') return; openHyg('final', 'gel'); return; }
    if (act === 'preop-final-done') {
      if (id !== 'final') return;
      if (!S.fin.checklist) { addErr('final-check', '수술 전 체크리스트 최종 확인 누락 — 동의서·부위 마킹·NPO·제거 물품·V/S·검사 (−2)', 'final-check', 2); return; }
      if (!S.fin.rails) { addErr('final-rails', '침대 난간을 올리지 않아 낙상 위험 — 난간 손잡이를 위로 끌어 올리고 바퀴를 고정하세요 (−2)', 'final-rails', 2); return; }
      if (!S.fin.waste.done) { addErr('final-waste', '사용한 물품 정리·폐기물 분리배출 누락 — 의료폐기물/일반 폐기물함 구분 (−2)', 'final-waste', 2); return; }
      if (!S.hyg3.done) { addErr('final-hyg', '마무리 손위생 누락 — [마무리 손위생 →] (−2)', 'final-hyg', 2); return; }
      completeStep('최종 체크리스트·난간·폐기물 정리·마무리 손위생 완료'); return;
    }
    /* ── 11/11 간호기록지 ── */
    if (act === 'preop-open-record') { if (id !== 'final' && id !== 'recordstep') return; fx('tap'); openRecord(); return; }
    if (act === 'preop-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'preop-rec-check') {
      var ci = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.preop-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci] = !S.record.checks[ci]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.preop-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'preop-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.preop-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.preop-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'preop-rec-submit') {
      var doneN = S.record.checks.filter(Boolean).length;
      if (doneN < recordChecks().length || !S.record.resp) return;
      finish(); return;
    }
  }

  function dropAt(uv, key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'final') {
      var w = S.fin.waste; if (w.sorted[key]) return;
      var inLeft = uv.u < 0.50 && uv.v > 0.12;
      var inRight = uv.u >= 0.50 && uv.u < 0.96 && uv.v > 0.12;
      if (!inLeft && !inRight) { toast('폐기물함 위로 끌어다 놓으세요', 'info'); return; }
      var expectLeft = (key === 'pack');
      if ((expectLeft && inLeft) || (!expectLeft && inRight)) {
        w.sorted[key] = true; fx('waste');
        toast(toolName(key) + ' → ' + (inLeft ? '일반 폐기물함' : '의료폐기물 전용 용기') + ' ✓', 'ok');
        if (w.sorted.gloves && w.sorted.pack) {
          w.done = true;
          toast('분리배출 완료 — 마무리 손위생 후 [이동 준비 완료 →]', 'ok');
        }
        paintOverlay(); paintTray(); paintCta(); instRefresh();
      } else {
        addErr('waste', expectLeft ? '겉포장·포장재는 일반 폐기물함에 버리세요' : '사용한 장갑·제모제 묻은 종이수건은 의료폐기물 전용 용기에 버리세요', 'waste-' + key, 2);
      }
      return;
    }
    if (id === 'npo' && key === 'nposign') {
      if (S.npo.signOn) return;
      if (inZone(uv.u, uv.v, POS.headboard)) {
        S.npo.signOn = true; S.npo.edu = true; fx('drop');
        toast('금식(NPO) 안내판 부착 ✓ — 전날 의사 지시 시간(자정)부터 물 포함 경구섭취 금지(최소 ' + NPO_HOURS + '시간) · 장준비 교육', 'ok');
        paintOverlay(); paintTray(); paintCta(); instRefresh();
      } else toast('침상 헤드보드(왼쪽 머리맡 점선 구역)로 끌어다 놓으세요', 'info');
      return;
    }
    if (id === 'vitals') {
      if (key === 'cuff') {
        if (S.vit.bp) return;
        if (inZone(uv.u, uv.v, POS.cuffT)) {
          S.vit.bp = true; fx('drop');
          toast('혈압 측정 ✓ — ' + S.vitals.sys + '/' + S.vitals.dia + ' mmHg (기준값)', 'ok');
          if (S.vit.bp && S.vit.temp) {
            S.vit.measured = true;
            toast('기저 활력징후 측정 완료 ✓ — BT ' + fmt1(S.vitals.bt) + '℃ · PR ' + S.vitals.hr + ' · RR ' + S.vitals.rr + ' · BP ' + S.vitals.sys + '/' + S.vitals.dia + ' · SpO₂ ' + S.vitals.spo2 + '%', 'ok');
          }
          paintOverlay(); paintTray(); paintCta(); instRefresh();
        } else toast('혈압 커프는 환자 상완(팔 윗부분 점선 구역) 위로 끌어다 놓으세요', 'info');
        return;
      }
      if (key === 'thermo') {
        if (S.vit.temp) return;
        if (inZone(uv.u, uv.v, POS.tempT)) {
          S.vit.temp = true; fx('drop');
          toast('체온 측정 ✓ — BT ' + fmt1(S.vitals.bt) + '℃' + (S.febrile ? ' ⚠ 발열' : ''), S.febrile ? 'warn' : 'ok');
          if (S.vit.bp && S.vit.temp) {
            S.vit.measured = true;
            toast('기저 활력징후 측정 완료 ✓ — BT ' + fmt1(S.vitals.bt) + '℃ · PR ' + S.vitals.hr + ' · RR ' + S.vitals.rr + ' · BP ' + S.vitals.sys + '/' + S.vitals.dia + ' · SpO₂ ' + S.vitals.spo2 + '%', 'ok');
          }
          paintOverlay(); paintTray(); paintCta(); instRefresh();
        } else toast('전자 체온계는 환자 겨드랑이(점선 구역) 위로 끌어다 놓으세요', 'info');
        return;
      }
      return;
    }
    if (id === 'skin') {
      if (key === 'razor') {
        addErr('skin-razor', '일반 면도날(면도기)은 피부에 미세손상을 내 수술 부위 감염(SSI) 위험을 높여요 — 전기 클리퍼/제모크림을 쓰세요 (−2)', 'skin-razor', 2);
        return;
      }
      if (key === 'cream') {
        if (S.skin.phase === 'patch') {
          if (inZone(uv.u, uv.v, POS.wristPatch)) {
            S.skin.method = 'cream'; S.skin.patch = true; S.skin.phase = 'apply'; fx('drop');
            toast('손목 안쪽 패치 테스트 ✓ — 민감성 반응(발진) 없음 · 이제 복부에 제모크림을 펴 바르세요', 'ok');
            paintOverlay(); paintTray(); paintCta(); instRefresh();
          } else toast('제모크림은 먼저 손목 안쪽(오른쪽 위 패치 테스트 그림) 위로 끌어다 놓으세요', 'info');
          return;
        }
        if (S.skin.phase === 'apply') { toast('복부 위에서 직접 드래그해 문질러 펴 바르세요 — 커버리지 85% 이상', 'info'); return; }
        return;
      }
      if (key === 'gauze') {
        if (S.skin.phase === 'wipe') toast('복부 위에서 직접 드래그해 문질러 닦아내세요 — 닦기 85% 이상 (주름·배꼽 포함)', 'info');
        return;
      }
      return;
    }
    if (id === 'breathing' && key === 'pillow') {
      if (S.breath.splint) return;
      if (!S.breath.deep) { toast('먼저 심호흡 가이드(들이마시기 → 내쉬기 홀드)를 완료하세요', 'info'); return; }
      if (inZone(uv.u, uv.v, POS.pillow)) {
        S.breath.splint = true; fx('drop');
        toast('베개로 절개 부위 지지(Splinting) ✓ — 기침할 때 절개 부위를 눌러 지지합니다', 'ok');
        paintOverlay(); paintTray(); paintCta(); instRefresh();
      } else toast('베개를 절개 부위(복부 점선 구역) 위로 끌어다 놓으세요', 'info');
      return;
    }
    if (id === 'voidiv') {
      if (key === 'gown') {
        if (S.voidiv.gown) return;
        if (inZone(uv.u, uv.v, POS.gownZ)) {
          S.voidiv.gown = true; fx('drop');
          toast('수술복(환의) 착용 ✓ — 속옷·장신구 제거 후 갈아입기', 'ok');
          paintOverlay(); paintTray(); paintCta(); instRefresh();
        } else toast('수술복을 환자 몸통 위로 끌어다 놓으세요', 'info');
        return;
      }
      if (key === 'blanket') {
        if (S.voidiv.blanket) return;
        if (inZone(uv.u, uv.v, POS.blanketZ)) {
          S.voidiv.blanket = true; fx('drop');
          toast('담요 정돈 ✓ — 다리 위로 담요를 정돈', 'ok');
          paintOverlay(); paintTray(); paintCta(); instRefresh();
        } else toast('담요를 환자 다리 위로 끌어다 놓으세요', 'info');
        return;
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
    var c = S.check, n = S.npo, vt = S.vit, r = S.remove, sk = S.skin, br = S.breath, sp = S.spiro, vd = S.voidiv, fn = S.fin;
    return {
      engine: 'preopsim2', version: VERSION, id: 12, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, vitals: S.vitals, caseId: S.caseId, emr: S.emr, rxText: S.rxText, records: S.record.note,
      npoBreak: !!S.npoBreak, peds: !!S.peds, anxCase: !!S.anxCase, febrile: !!S.febrile,
      npoHours: NPO_HOURS, holdLo: HOLD_LO, holdHi: HOLD_HI, repLo: REP_LO, repHi: REP_HI, useMin: USE_MIN,
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hyg.count > 0, count: S.hyg.count, open: hyAct.open, phase: hyAct.phase, step: hyAct.step, prog: hyAct.prog, moved: hyAct.moved || 0, need: hyAct.need || 0, method: hyAct.method || S.hyg.method || null, mode: S._hygMode || null },
      hyg3: { done: !!S.hyg3.done },
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { openQ: c.openQ, matched: Object.assign({}, c.matched), consent: !!c.consent, marking: !!c.marking, explained: !!c.explained, ready: checkReady() },
      npo: { asked: !!n.asked, intakeOk: !!n.intakeOk, brokenShown: !!n.brokenShown, brokenDone: !!n.brokenDone, brokenAct: n.brokenAct || '', allergy: !!n.allergy, edu: !!n.edu, signOn: !!n.signOn, cupOut: !!n.cupOut, mealOut: !!n.mealOut, ready: npoReady() },
      vit: { measured: !!vt.measured, bp: !!vt.bp, temp: !!vt.temp, lab: !!vt.lab, febShown: !!vt.febShown, febDone: !!vt.febDone, febAct: vt.febAct || '', caught: Object.assign({}, vt.caught), abn: labAbnKeys(), ready: vitReady() },
      remove: { rm: Object.assign({}, r.rm), teeth: !!r.teeth, valuables: !!r.valuables, left: REMOVE_ITEMS.filter(function (it) { return !r.rm[it.k]; }).length, ready: removeReady() },
      skin: { method: sk.method || '', patch: !!sk.patch, exposed: !!sk.exposed, applied: !!sk.applied, wiped: !!sk.wiped, cleansed: !!sk.cleansed, hygiene: !!sk.hygiene, shower: !!sk.shower, rubbed: !!sk.rubbed, phase: sk.phase, waitT: Math.round(sk.waitT * 100) / 100, cov: Math.round(skinCovPct() * 100) / 100, covN: sk.covN, wcov: Math.round(skinWipePct() * 100) / 100, wcovN: sk.wcovN, total: sk.total, check: !!sk.check, ready: skinReady() },
      breath: { deep: !!br.deep, cough: !!br.cough, splint: !!br.splint, position: !!br.position, leg: !!br.leg, legTaps: br.legTaps || 0, teachBack: !!br.teachBack, inDone: !!br.inDone, outDone: !!br.outDone, hin: Math.round(br.hin * 100) / 100, hout: Math.round(br.hout * 100) / 100, ready: breathReady() },
      spiro: { mp: !!sp.mp, exhaleFirst: !!sp.exhaleFirst, mode: sp.mode || '', deepIn: !!sp.deepIn, hold: sp.hold || '', exhaleSlow: !!sp.exhaleSlow, freq: !!sp.freq, practice: !!sp.practice, mark: !!sp.mark, vol: Math.round(sp.vol * 100) / 100, holdT: Math.round(sp.holdT * 100) / 100, holding: !!sp.holding, ready: spiroReady() },
      voidiv: { voided: !!vd.voided, iv: !!vd.iv, abx: !!vd.abx, gown: !!vd.gown, blanket: !!vd.blanket, drain: !!vd.drain, ready: voidReady() },
      fin: { checklist: !!fn.checklist, rails: !!fn.rails, railV: fn.railV == null ? null : Math.round(fn.railV * 100) / 100, restored: !!fn.restored, waste: { sorted: Object.assign({}, fn.waste.sorted), done: !!fn.waste.done }, ready: finalReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed, holding: S.hold ? S.hold.k : null,
      html: S.record.open ? 'record' : S._hygMode ? 'hyg' : S.done ? 'result' : null
    };
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygMode = null; S.emrOpen = false; S.armed = null; S.drag = null; S.complete = null; S.hold = null;
    S.hyg = newHyg(); S.hyg3 = newHygDone();
    S.check = newCheck(); S.npo = newNpo(); S.vit = newVit(); S.remove = newRemove(); S.skin = newSkin(); S.breath = newBreath(); S.spiro = newSpiro(); S.voidiv = newVoid(); S.fin = newFinal(); S.record = newRecord();
    S.held = false; S.holdReason = '';
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < 14) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    enterStep(i);
    if (i >= 1) { S.hyg.count = 1; }
    if (i >= 2) { S.hyg.count = 1; S.check = { openQ: 'open', matched: { name: true, reg: true }, consent: true, marking: true, explained: true }; }
    if (i >= 3) { S.npo.asked = true; S.npo.intakeOk = !S.npoBreak; S.npo.brokenShown = !!S.npoBreak; S.npo.brokenDone = !!S.npoBreak; S.npo.brokenAct = S.npoBreak ? 'report' : ''; S.npo.allergy = true; S.npo.edu = true; S.npo.signOn = true; S.npo.cupOut = true; S.npo.mealOut = true; }
    if (i >= 4) { S.vit.bp = true; S.vit.temp = true; S.vit.measured = true; S.vit.lab = true; S.vit.febShown = !!S.febrile; S.vit.febDone = !!S.febrile; S.vit.febAct = S.febrile ? 'report' : ''; labAbnKeys().forEach(function (k) { S.vit.caught[k] = true; }); }
    if (i >= 5) { REMOVE_ITEMS.forEach(function (it) { S.remove.rm[it.k] = true; }); S.remove.teeth = true; S.remove.valuables = true; }
    if (i >= 6) { S.skin.method = 'cream'; S.skin.patch = true; S.skin.exposed = true; S.skin.applied = true; S.skin.wiped = true; S.skin.cleansed = true; S.skin.hygiene = true; S.skin.check = true; S.skin.phase = 'check'; for (var sc = 0; sc < S.skin.total; sc++) { S.skin.cov[sc] = true; S.skin.wcov[sc] = true; } S.skin.covN = S.skin.total; S.skin.wcovN = S.skin.total; }
    if (i >= 7) { S.breath = { deep: true, cough: true, splint: true, position: true, leg: true, legTaps: 2, teachBack: true, hin: BR_HOLD, hout: BR_HOLD, inDone: true, outDone: true }; }
    if (i >= 8) { S.spiro = { exhaleFirst: true, mode: 'inhale', deepIn: true, hold: '35', exhaleSlow: true, freq: true, practice: true, mark: true, mp: true, vol: 0.92, holdT: SP_HOLD, hex: 0, holding: false }; }
    if (i >= 9) { S.voidiv = { voided: true, iv: true, abx: true, gown: true, blanket: true, drain: true }; }
    if (i >= 10) { S.fin = { checklist: true, rails: true, railV: POS.rail.top, waste: { sorted: { gloves: true, pack: true }, done: true }, restored: true }; S.hyg3.done = true; }
    paintAll();
  }

  window.NS_PREOPSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 12; } catch (e) { return true; }
    },
    active: function () { return !!M && !M.dead; },
    mount: mount, unmount: unmount,
    debugInfo: debugInfo, jump: jump,
    api: {
      state: function () { return S; },
      open: function (mode) { openHyg(mode || 'main', 'gel'); },
      finishToRecord: function () {
        if (!S || S.done) return;
        jump(10);
        openRecord();
      }
    }
  };
})();