/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.19.0 — 12번 수술 전 간호 「2D 벡터 황금 엔진」(NS_PREOPSIM)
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
  var VERSION = '2.19.0';
  /* v2.19.0 — 전 술기 공용 효과음(NS_SFX) 래퍼: 미지원/차단 환경에서도 조용히 무시 */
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
    { k: 'denture', n: '의치(틀니) 제거', s: '기도폐쇄·흡인 예방 · 의치통에 보관' },
    { k: 'hearing', n: '보청기 제거', s: '수술실 전기기구·화상 예방' },
    { k: 'glasses', n: '안경 제거', s: '각막 손상·압박 예방' },
    { k: 'contact', n: '콘택트렌즈 제거', s: '각막 건조·손상 예방' },
    { k: 'jewelry', n: '장신구(반지·목걸이·피어싱) 제거', s: '화상·부종 시 압박·분실 예방' },
    { k: 'manicure', n: '매니큐어(네일아트) 제거', s: '아세톤 리무버로 제거 · SpO₂ 오차·화상 예방' },
    { k: 'wig', n: '가발 제거', s: '화상·감염 예방' },
    { k: 'underwear', n: '속옷 제거', s: '수술복으로 갈아입음' },
    { k: 'makeup', n: '화장(립·페디큐어) 제거', s: '피부·혈액순환 관찰 방해 예방' }
  ];
  var SP_PREP = [['cream', '제모제(제모크림)', '손목 안쪽 패치 테스트 후 도포 — 정답'], ['clipper', '전기 클리퍼', '수술 부위만 필요 시 제모 — 정답'], ['razor', '일반 면도날(면도기)', '피부 미세손상·SSI 위험 — 함정 −2']];
  var SP_MODE = [['inhale', '들이마시기(들숨)', '최대한 내쉬고 깊게 들이마시기 — 정답'], ['blow', '불기(날숨)', '지표를 불어서 올림 — 함정 −2']];
  var SP_HOLD = [['1', '1초', '너무 짧음 — 함정 −2'], ['35', '3~5초', '기준선 유지 — 정답'], ['10', '10초 이상', '과대환기·어지럼 — 함정 −2']];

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
  function newNpo() { return { asked: false, intakeOk: false, brokenShown: false, brokenDone: false, brokenAct: '', allergy: false, edu: false }; }
  function newVit() { return { measured: false, lab: false, febShown: false, febDone: false, febAct: '' }; }
  function newRemove() { return { rm: { denture: false, hearing: false, glasses: false, contact: false, jewelry: false, manicure: false, wig: false, underwear: false, makeup: false }, teeth: false, valuables: false }; }
  function newSkin() { return { method: '', patch: false, exposed: false, applied: false, wiped: false, cleansed: false, hygiene: false, shower: false, rubbed: false }; }
  function newBreath() { return { deep: false, cough: false, splint: false, position: false, leg: false, teachBack: false }; }
  function newSpiro() { return { exhaleFirst: false, mode: '', deepIn: false, hold: '', exhaleSlow: false, freq: false, practice: false, mark: false }; }
  function newVoid() { return { voided: false, iv: false, abx: false, gown: false }; }
  function newFinal() { return { checklist: false, rails: false, waste: { sorted: { gloves: false, pack: false }, done: false }, restored: false }; }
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
      if (S.hyg.count < 1) return '먼저 손위생을 수행하세요 — 상단 [손소독제] 또는 [물과 비누]를 누르세요(파란 원 6단계).';
      if (ch.openQ !== 'open') return '대상자에게 개방형으로 이름을 질문하세요 — “성함이 어떻게 되세요?” (폐쇄형 질문은 −2)';
      var m = ['name', 'reg'].filter(function (k) { return ch.matched[k]; }).length;
      if (m < 2) return '입원팔찌 ↔ 처방지 대조(' + m + '/2): 성명·등록번호를 확인하세요.';
      if (!ch.consent) return '수술 동의서 작성 여부를 확인하세요 — 누락 시 −2!';
      if (!ch.marking) return '수술 부위 마킹(표시)을 확인하세요 — 누락 시 −2!';
      if (!ch.explained) return '수술에 대해 정확히 알고 있는지 확인하고 수술 전 간호의 목적·절차 설명과 불안 사정을 하세요.';
      return '대상자 확인·동의서·마킹·설명 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'npo') {
      var np = S.npo;
      if (!np.asked) return '① 대상자에게 마지막 경구섭취(물·음식)를 확인하세요 — 수술 전날 의사 지시 시간부터 물 포함 금지!';
      if (S.npoBreak && np.brokenShown && !np.brokenDone) return '⚠ 금식 위반 — “아까 목이 말라서 물을 마셨어요” → 즉시 수술실·담당 의사에게 보고하고 수술 일정·금식을 재확인하세요!';
      if (!np.allergy) return '② 알레르기·과거력·복용 중인 약(항응고제·당뇨약 등)을 확인하세요.';
      if (!np.edu) return '③ 전일 금식(NPO) 및 장준비를 교육하세요 — 의사 지시 시간부터 물을 포함한 어떠한 경구섭취도 하지 않습니다.';
      return '금식·알레르기·과거력 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'vitals') {
      var vt = S.vit;
      if (!vt.measured) return '① 기저 활력징후(V/S)를 측정·확인하세요 — 수술 전 기준값으로 기록합니다.';
      if (S.febrile && vt.febShown && !vt.febDone) return '⚠ 발열(BT ' + fmt1(S.vitals.bt) + '℃) — 담당 의사에게 보고하고 수술 일정·검사를 재확인하세요!';
      if (!vt.lab) return '② 임상 검사(혈액검사·혈당·응고검사·흉부 X선) 결과를 확인하세요.';
      return '기저 V/S·임상 검사 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'remove') {
      var rm = S.remove.rm;
      var left = REMOVE_ITEMS.filter(function (it) { return !rm[it.k]; });
      if (left.length) return '제거할 물품 ' + left.length + '개가 남아 있어요 — ' + left.slice(0, 3).map(function (x) { return x.n.replace(' 제거', ''); }).join('·') + (left.length > 3 ? ' 등' : '') + '. 하나라도 방치 시 화상·기도폐쇄·SpO₂ 오차 −2!';
      if (!S.remove.teeth) return '흔들리는 치아가 있는지 확인하세요 — 기도 삽관 시 치아 손상·흡인 예방.';
      if (!S.remove.valuables) return '귀중품은 병원 보관함에 잠그거나 가족이 보관하도록 안내하세요.';
      return '제거 물품·흔들리는 치아·귀중품 확인 완료 — [제거 완료 →]를 누르세요.';
    }
    if (step === 'skin') {
      var sk = S.skin;
      if (!sk.method) return '① 제모 방법을 고르세요 — 제모제(손목 안쪽 패치 테스트) 또는 전기 클리퍼. 일반 면도날은 −2!';
      if (sk.method === 'razor') return '일반 면도날은 피부 미세손상·감염 위험 −2! — 전기 클리퍼/제모제를 선택하세요.';
      if (sk.method === 'cream' && !sk.patch) return '② 손목 안쪽에 제모제 소량을 발라 제품 설명서 시간 후 발진(민감성 반응)이 없는지 확인하세요 — 패치 테스트 누락 −2!';
      if (!sk.exposed) return '③ 누운 자세에서 복부를 노출하세요(커튼으로 프라이버시 유지).';
      if (!sk.applied) return sk.method === 'clipper' ? '④ 전기 클리퍼로 수술 부위만 필요 시 제모하고 피부 손상·염증을 확인하세요.' : '④ 제모제를 수술 부위 전체(복부: 유두선~서혜부 위)에 문지르지 말고 붙여 바르세요.';
      if (!sk.wiped) return '⑤ 제품 설명서에 제시된 시간이 지난 뒤 닦아내세요 — 시간 엄수! (문지르기·조기 제거는 −2)';
      if (!sk.cleansed) return '⑥ 항균 비누·소독액으로 수술 부위를 세정하세요 — 주름·배꼽 포함!';
      if (!sk.hygiene) return '⑦ 장갑을 벗고 손소독제로 손위생을 실시하세요.';
      return '피부 준비 완료 — ' + skinMethodName() + ' · [완료 →]를 누르세요.';
    }
    if (step === 'breathing') {
      var br = S.breath;
      var miss = [];
      if (!br.deep) miss.push('복식호흡');
      if (!br.cough) miss.push('효과적인 기침');
      if (!br.splint) miss.push('수술 부위 지지(Splinting)');
      if (!br.position) miss.push('체위변경·조기이상');
      if (!br.leg) miss.push('다리운동(발목 펌핑)');
      if (miss.length) return '교육 항목: ' + miss.join(' · ') + ' — 모두 교육하세요.';
      if (!br.teachBack) return '대상자에게 시범을 보이게 하고 이해도를 확인하세요.';
      return '심호흡·기침·체위변경·다리운동 교육 완료 — [교육 완료 →]를 누르세요.';
    }
    if (step === 'spirometer') {
      var sp = S.spiro;
      if (!sp.exhaleFirst) return '① “먼저 최대한 숨을 내쉬세요” — 호스를 물기 전 준비 동작을 교육하세요.';
      if (!sp.mode) return '② 사용 방식 선택 — 천천히 깊게 들이마시기(들숨)! 불기(날숨)는 −2!';
      if (sp.mode === 'blow') return '스파이로미터는 불어서(날숨)가 아니라 최대한 내쉰 뒤 깊게 들이마시며(들숨) 사용해요 — 들이마시기를 선택하세요.';
      if (!sp.deepIn) return '③ 호스를 입에 물고 천천히 깊게 숨을 들이마시도록 교육하세요.';
      if (!sp.hold) return '④ 지표가 기준선에 3~5초 유지되도록 숨을 참으세요 (1초·10초 이상은 −2).';
      if (sp.hold !== '35') return '지표 유지 시간을 3~5초로 맞추세요 — 현재 ' + sp.hold + '초.';
      if (!sp.exhaleSlow) return '⑤ 숨을 참은 뒤 천천히 내쉬도록 교육하세요.';
      if (!sp.freq) return '⑥ 수술 후 사용 빈도를 설명하세요 — 5~10회 반복·매회 휴지기·1시간에 10분(과대환기는 두통·어지럼).';
      if (!sp.practice) return '⑦ 대상자가 직접 사용해 보도록 하세요.';
      if (!sp.mark) return '⑧ 최대 흡식량을 확인하고 indicator로 지정하세요.';
      return '인센티브 스파이로미터 교육 완료 — [교육 완료 →]를 누르세요.';
    }
    if (step === 'voidiv') {
      var vd = S.voidiv;
      var m9 = [];
      if (!vd.voided) m9.push('수술 전 화장실 다녀오기(자연배뇨)');
      if (!vd.iv) m9.push('정맥로 확인');
      if (!vd.abx) m9.push('예방적 항생제·전투약 확인');
      if (!vd.gown) m9.push('수술복 착용');
      if (m9.length) return '확인 필요: ' + m9.join(' · ') + ' — 모두 확인하세요. (배뇨 안내 누락 −2)';
      return '배뇨·정맥로·항생제·전투약·수술복 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'final') {
      var fn = S.fin;
      if (!fn.checklist) return '① 수술 전 체크리스트를 최종 확인하세요 — 수술동의서·부위 마킹·NPO·제거 물품·V/S·검사.';
      if (!fn.rails) return '② 낙상 예방 — 침대 난간 올리기·바퀴 고정을 확인하세요 (누락 −2!).';
      if (!fn.waste.done) return '③ 사용한 장갑·종이수건(의료폐기물)과 겉포장(일반)을 트레이에서 알맞은 용기로 끌어다 버리세요.';
      if (!S.hyg3.done) return '④ 마무리 손위생을 수행하세요 — [마무리 손위생 →] 버튼.';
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
    return '<div class="preop-card preop-drugcard preop-noptr">' +
      '<div class="lb">수술 전 간호 처방 · 대상자</div>' +
      '<div class="nm">' + esc(p.name) + ' <small>' + esc(p.sex) + '/' + esc(p.age) + ' · ' + esc(p.regNo) + ' · ' + esc(p.room) + '</small></div>' +
      '<div class="rx">' + esc(p.dx) + '<br><b>' + esc(rxSummary()) + '</b></div>' +
      '</div>';
  }
  function checkPanelHTML() {
    var c = S.check, p = S.patient;
    function mrow(k, lb, val) {
      return '<button type="button" class="preop-wrow' + (c.matched[k] ? ' on' : '') + '" data-act="preop-cmatch" data-k="' + k + '"><span><small>' + lb + '</small><br>' + esc(val) + '</span></button>';
    }
    function crow(key, lb, val) {
      return '<button type="button" class="preop-wrow' + (c[key] ? ' on' : '') + '" data-act="preop-ccheck" data-k="' + key + '"><span><small>' + lb + '</small><br>' + esc(val) + '</span></button>';
    }
    return '<div class="preop-verifypanel" id="preop-verifypanel">' + drugCardHTML() +
      '<div class="preop-card preop-wristcard" id="preop-wristcard">' +
        '<div class="hd">🪪 대상자 확인 · 입원팔찌 ↔ 처방지</div>' +
        '<div class="preop-qrow">' +
          '<button type="button" class="preop-qbtn' + (c.openQ === 'open' ? ' on' : '') + '" data-act="preop-cq" data-k="open"><small>개방형 질문</small><b>“성함이 어떻게 되세요?”</b></button>' +
          '<button type="button" class="preop-qbtn' + (c.openQ === 'closed' ? ' bad' : '') + '" data-act="preop-cq" data-k="closed"><small>폐쇄형 질문</small><b>“' + esc(p.name) + ' 님 맞으세요?”</b></button>' +
        '</div>' +
        mrow('name', '성명', p.name + ' ↔ 입원팔찌 ↔ 처방지') +
        mrow('reg', '등록번호', p.regNo + ' ↔ 처방지 ↔ EMR') +
        crow('consent', '수술 동의서', '수술 동의서 작성 여부 확인') +
        crow('marking', '수술 부위 마킹', '수술 부위 표시(마킹) 확인') +
        crow('explained', '수술 이해·불안 사정', '수술에 대해 정확히 알고 있는지 확인 · 목적·절차 설명 · 불안 사정') +
      '</div></div>';
  }
  function npoCardHTML() {
    var np = S.npo;
    var h = '<div class="preop-card preop-stepcard preop-linecard preop-npocard" id="preop-npocard">' +
      '<div class="t">🍽️ 금식(NPO) · 알레르기·과거력 확인</div>' +
      '<div class="preop-vitsub">수술 전날 의사가 지시한 시간부터는 <b>물을 포함한 어떠한 경구섭취도</b> 하지 않습니다(최소 ' + NPO_HOURS + '시간).</div>' +
      '<button type="button" class="preop-lrow' + (np.asked ? ' on' : '') + '" data-act="preop-npo-ask"><span>' + (np.asked ? '✓ ' : '') + '① 대상자에게 마지막 경구섭취 확인 — “마지막으로 드신 게 언제예요?”</span></button>';
    if (np.asked) {
      if (S.npoBreak && np.brokenShown && !np.brokenDone) {
        h += '<div class="preop-tuberes bad"><span>⚠ 금식 위반</span><b>“아까 목이 말라서 물을 마셨어요” — 물도 금식에 포함!</b></div>' +
          '<div class="preop-optrow">' +
            '<button type="button" class="preop-optbtn" data-act="preop-npo-act" data-k="report"><b>즉시 수술실·담당 의사에게 알리고 수술 일정·금식 상태를 재확인한다</b><small>정답 — 흡인 위험·수술 지연 확인</small></button>' +
            '<button type="button" class="preop-optbtn" data-act="preop-npo-act" data-k="ignore"><b>물은 금식에 해당하지 않으니 그대로 둔다</b><small>함정 — 물도 금식 포함 −2</small></button>' +
            '<button type="button" class="preop-optbtn" data-act="preop-npo-act" data-k="scold"><b>환자를 꾸짖고 기록하지 않는다</b><small>함정 — 보고 누락 −2</small></button>' +
          '</div>';
      } else if (S.npoBreak && np.brokenDone) {
        h += '<div class="preop-tuberes ok"><span>보고·재확인 완료</span><b>금식 위반(물 섭취) → 즉시 보고 · 수술 일정·금식 상태 재확인 ✓</b></div>';
      } else if (!S.npoBreak) {
        h += '<div class="preop-tuberes ok"><span>확인</span><b>마지막 경구섭취 — 자정부터 금식(물 포함) 중 ✓</b></div>';
      }
    }
    h += '<button type="button" class="preop-lrow' + (np.allergy ? ' on' : '') + '" data-act="preop-npo-allergy"><span>' + (np.allergy ? '✓ ' : '') + '② 알레르기·과거력·복용 약(항응고제·당뇨약 등) 확인</span></button>' +
      '<button type="button" class="preop-lrow' + (np.edu ? ' on' : '') + '" data-act="preop-npo-edu"><span>' + (np.edu ? '✓ ' : '') + '③ 전일 금식(NPO)·장준비 교육 — 의사 지시 시간부터 물 포함 경구섭취 금지</span></button>' +
      '<div class="preop-note">금식 위반(물·식사 섭취)을 확인하면 그대로 두지 말고 <b>즉시 의사·수술실에 보고</b>하고 수술 지연 여부를 확인합니다 — 미보고 −2!</div></div>';
    return h;
  }
  function vitalsCardHTML() {
    var vt = S.vit, v = S.vitals;
    var h = '<div class="preop-card preop-stepcard preop-linecard" id="preop-vitcard">' +
      '<div class="t">🩺 기저 활력징후 · 임상 검사 확인</div>' +
      '<div class="preop-vitsub">수술 전 기준값 — BT ' + fmt1(v.bt) + '℃ · PR ' + v.hr + ' · RR ' + v.rr + ' · BP ' + v.sys + '/' + v.dia + ' · SpO₂ ' + v.spo2 + '%</div>' +
      '<button type="button" class="preop-lrow' + (vt.measured ? ' on' : '') + '" data-act="preop-vs-measure"><span>' + (vt.measured ? '✓ ' : '') + '① 기저 활력징후(V/S) 측정·확인' + (S.febrile ? ' — BT ' + fmt1(v.bt) + '℃ 발열' : '') + '</span></button>';
    if (vt.measured && S.febrile && vt.febShown && !vt.febDone) {
      h += '<div class="preop-tuberes bad"><span>⚠ 발열</span><b>BT ' + fmt1(v.bt) + '℃ — 수술 전 발열은 감염·흡인 위험 신호!</b></div>' +
        '<div class="preop-optrow">' +
          '<button type="button" class="preop-optbtn" data-act="preop-vs-feb" data-k="report"><b>담당 의사에게 보고하고 수술 일정·검사를 재확인한다</b><small>정답</small></button>' +
          '<button type="button" class="preop-optbtn" data-act="preop-vs-feb" data-k="treat"><b>해열제를 임의로 먹이고 수술을 진행한다</b><small>함정 — 처방 없는 투약 −2</small></button>' +
          '<button type="button" class="preop-optbtn" data-act="preop-vs-feb" data-k="ignore"><b>발열은 무시하고 준비를 계속한다</b><small>함정 — 보고 누락 −2</small></button>' +
        '</div>';
    } else if (vt.measured && S.febrile && vt.febDone) {
      h += '<div class="preop-tuberes ok"><span>보고 완료</span><b>발열(BT ' + fmt1(v.bt) + '℃) → 담당 의사 보고 · 수술 일정·검사 재확인 ✓</b></div>';
    } else if (vt.measured && !S.febrile) {
      h += '<div class="preop-tuberes ok"><span>V/S 정상</span><b>BT ' + fmt1(v.bt) + '℃ · 정상 범위 — 기준값 기록 ✓</b></div>';
    }
    h += '<button type="button" class="preop-lrow' + (vt.lab ? ' on' : '') + '" data-act="preop-vs-lab"><span>' + (vt.lab ? '✓ ' : '') + '② 임상 검사 확인 — 혈액검사(CBC)·혈당·응고검사(PT/aPTT)·흉부 X선</span></button>' +
      '<div class="preop-note">기저 V/S와 검사 결과는 수술 전 기준값이에요 — 발열·이상 소견은 담당 의사에게 보고합니다.</div></div>';
    return h;
  }
  function removeCardHTML() {
    var r = S.remove, rm = r.rm;
    var h = '<div class="preop-card preop-stepcard preop-linecard preop-rmcard" id="preop-rmcard">' +
      '<div class="t">💍 수술 전 제거 물품 점검</div>' +
      '<div class="preop-vitsub">하나라도 방치하면 화상·기도폐쇄·SpO₂ 측정 오차 위험 −2!</div>';
    REMOVE_ITEMS.forEach(function (it) {
      h += '<button type="button" class="preop-lrow' + (rm[it.k] ? ' on' : '') + '" data-act="preop-rm" data-k="' + it.k + '"><span>' + (rm[it.k] ? '✓ ' : '') + esc(it.n) + ' <em style="font-style:normal;font-weight:600;opacity:.78;">— ' + esc(it.s) + '</em></span></button>';
    });
    h += '<button type="button" class="preop-cta alt preop-cardbtn preop-dangerbtn" data-act="preop-rm-nomani" style="margin-top:3px;">매니큐어는 아세톤 없이 그대로 둔다</button>' +
      '<button type="button" class="preop-lrow' + (r.teeth ? ' on' : '') + '" data-act="preop-rm-teeth" style="margin-top:3px;"><span>' + (r.teeth ? '✓ ' : '') + '흔들리는 치아 확인 — 기도 삽관 시 치아 손상·흡인 예방</span></button>' +
      '<button type="button" class="preop-lrow' + (r.valuables ? ' on' : '') + '" data-act="preop-rm-valuables"><span>' + (r.valuables ? '✓ ' : '') + '귀중품 — 병원 보관함에 잠그거나 가족이 보관하도록 안내</span></button>' +
      '<div class="preop-note">의치·보청기·안경·콘택트렌즈·장신구·매니큐어·가발·속옷·화장을 모두 제거하고, 흔들리는 치아와 귀중품 보관을 확인하세요.</div></div>';
    return h;
  }
  function skinCardHTML() {
    var sk = S.skin;
    var h = '<div class="preop-card preop-stepcard preop-linecard" id="preop-skincard">' +
      '<div class="t">🧴 수술 부위 피부 준비 · 제모·청결</div>' +
      '<div class="preop-vitsub">① 제모 방법 — 수술 부위만 필요 시 제모 · 피부 손상·염증 확인</div><div class="preop-optrow preop-row3">';
    SP_PREP.forEach(function (o) {
      var cls = sk.method === o[0] ? (o[0] === 'razor' ? ' bad' : ' on') : '';
      h += '<button type="button" class="preop-optbtn' + cls + '" data-act="preop-skin-method" data-k="' + o[0] + '"><b>' + esc(o[1]) + '</b><small>' + esc(o[2]) + '</small></button>';
    });
    h += '</div>';
    if (sk.method === 'cream') {
      h += '<button type="button" class="preop-lrow' + (sk.patch ? ' on' : '') + '" data-act="preop-skin-patch" style="margin-top:4px;"><span>' + (sk.patch ? '✓ ' : '') + '② 손목 안쪽 제모제 민감성 반응검사 — 제품 설명서 시간 후 발진 없음 확인</span></button>';
    }
    h += '<button type="button" class="preop-lrow' + (sk.exposed ? ' on' : '') + '" data-act="preop-skin-expose"><span>' + (sk.exposed ? '✓ ' : '') + '③ 누운 자세에서 복부 노출(커튼으로 프라이버시 유지)</span></button>' +
      '<button type="button" class="preop-lrow' + (sk.applied ? ' on' : '') + '" data-act="preop-skin-apply"><span>' + (sk.applied ? '✓ ' : '') + (sk.method === 'clipper' ? '④ 전기 클리퍼로 수술 부위만 필요 시 제모 — 피부 손상·염증 확인' : '④ 제모제를 수술 부위 전체(복부: 유두선~서혜부 위)에 문지르지 말고 바르기') + '</span></button>' +
      '<button type="button" class="preop-cta alt preop-cardbtn preop-dangerbtn" data-act="preop-skin-rub" style="margin-top:3px;">제모제를 문질러 바른다</button>' +
      '<button type="button" class="preop-lrow' + (sk.wiped ? ' on' : '') + '" data-act="preop-skin-wipe" style="margin-top:3px;"><span>' + (sk.wiped ? '✓ ' : '') + '⑤ 제품 설명서 제시 시간 경과 후 닦아내기(시간 엄수)</span></button>' +
      '<button type="button" class="preop-cta alt preop-cardbtn preop-dangerbtn" data-act="preop-skin-early" style="margin-top:3px;">바르자마자 바로 닦아낸다</button>' +
      '<button type="button" class="preop-lrow' + (sk.cleansed ? ' on' : '') + '" data-act="preop-skin-cleanse" style="margin-top:3px;"><span>' + (sk.cleansed ? '✓ ' : '') + '⑥ 항균 비누·소독액으로 수술 부위 세정 — 주름·배꼽 포함</span></button>' +
      '<button type="button" class="preop-lrow' + (sk.hygiene ? ' on' : '') + '" data-act="preop-skin-hyg"><span>' + (sk.hygiene ? '✓ ' : '') + '⑦ 장갑 벗고 손소독제로 손위생</span></button>' +
      '<button type="button" class="preop-lrow' + (sk.shower ? ' on' : '') + '" data-act="preop-skin-shower"><span>' + (sk.shower ? '✓ ' : '') + '필요 시 샤워하도록 설명(선택)</span></button>' +
      '<div class="preop-note">일반 면도날 −2 · 제모제 문지르기 −2 · 반응검사(손목 안쪽) 누락 −2 · 시간 미준수 −2 · 항균 세정 시 주름·배꼽 포함!</div></div>';
    return h;
  }
  function breathingCardHTML() {
    var br = S.breath;
    var rows = [
      ['deep', '① 복식호흡(심호흡) — 코로 깊게 들이마시고 입으로 천천히 내쉬기'],
      ['cough', '② 효과적인 기침 — 입으로 “하” 소리내어 깊게 기침'],
      ['splint', '③ 수술 부위 지지(Splinting) — 베개·손으로 수술 부위를 누르며 기침'],
      ['position', '④ 체위변경·조기이상 — 2시간마다 체위 변경, 수술 후 조기 이상'],
      ['leg', '⑤ 다리운동 — 발목 펌핑(굽혔다 펴기)·다리 굽혔다 펴기'],
      ['teachBack', '⑥ 대상자 시범·이해도 확인(되묻기)']
    ];
    var h = '<div class="preop-card preop-stepcard preop-linecard" id="preop-brcard">' +
      '<div class="t">🫁 심호흡·기침·체위변경·다리운동 교육</div>' +
      '<div class="preop-vitsub">수술 후 무기폐·폐렴·혈전 예방을 위해 수술 전에 미리 교육하고 연습합니다.</div>';
    rows.forEach(function (r) {
      h += '<button type="button" class="preop-lrow' + (br[r[0]] ? ' on' : '') + '" data-act="preop-br" data-k="' + r[0] + '"><span>' + (br[r[0]] ? '✓ ' : '') + esc(r[1]) + '</span></button>';
    });
    h += '<button type="button" class="preop-cta alt preop-cardbtn preop-dangerbtn" data-act="preop-br-nocough" style="margin-top:3px;">“기침은 참으세요”라고만 교육한다</button>' +
      '<div class="preop-note">수술 부위를 지지하며 기침하는 법을 꼭 교육하세요 — 기침을 참게 하면 무기폐·폐렴 위험 −2!</div></div>';
    return h;
  }
  function spiroCardHTML() {
    var sp = S.spiro;
    var h = '<div class="preop-card preop-stepcard preop-linecard" id="preop-spcard">' +
      '<div class="t">🌬️ 인센티브 스파이로미터(강화폐활량계)</div>' +
      '<button type="button" class="preop-lrow' + (sp.exhaleFirst ? ' on' : '') + '" data-act="preop-sp" data-k="exhaleFirst"><span>' + (sp.exhaleFirst ? '✓ ' : '') + '① 먼저 최대한 숨을 내쉰다</span></button>' +
      '<div class="preop-vitsub" style="margin-top:4px;">② 사용 방식 — 들숨으로 지표 올리기</div><div class="preop-optrow">';
    SP_MODE.forEach(function (o) {
      var cls = sp.mode === o[0] ? (o[0] === 'blow' ? ' bad' : ' on') : '';
      h += '<button type="button" class="preop-optbtn' + cls + '" data-act="preop-sp-mode" data-k="' + o[0] + '"><b>' + esc(o[1]) + '</b><small>' + esc(o[2]) + '</small></button>';
    });
    h += '</div>' +
      '<button type="button" class="preop-lrow' + (sp.deepIn ? ' on' : '') + '" data-act="preop-sp" data-k="deepIn" style="margin-top:4px;"><span>' + (sp.deepIn ? '✓ ' : '') + '③ 호스를 입에 물고 천천히 깊게 숨을 들이마신다</span></button>' +
      '<div class="preop-vitsub" style="margin-top:4px;">④ 지표가 기준선에 유지하는 시간</div><div class="preop-optrow preop-row3">';
    SP_HOLD.forEach(function (o) {
      var cls = sp.hold === o[0] ? (o[0] === '35' ? ' on' : ' bad') : '';
      h += '<button type="button" class="preop-optbtn' + cls + '" data-act="preop-sp-hold" data-k="' + o[0] + '"><b>' + esc(o[1]) + '</b><small>' + esc(o[2]) + '</small></button>';
    });
    h += '</div>' +
      '<button type="button" class="preop-lrow' + (sp.exhaleSlow ? ' on' : '') + '" data-act="preop-sp" data-k="exhaleSlow" style="margin-top:4px;"><span>' + (sp.exhaleSlow ? '✓ ' : '') + '⑤ 숨을 참은 뒤 천천히 내쉰다</span></button>' +
      '<button type="button" class="preop-lrow' + (sp.freq ? ' on' : '') + '" data-act="preop-sp" data-k="freq"><span>' + (sp.freq ? '✓ ' : '') + '⑥ 5~10회 반복 · 매회 휴지기 · 1시간에 10분 사용 교육</span></button>' +
      '<button type="button" class="preop-lrow' + (sp.practice ? ' on' : '') + '" data-act="preop-sp" data-k="practice"><span>' + (sp.practice ? '✓ ' : '') + '⑦ 대상자가 직접 사용해 보도록 함</span></button>' +
      '<button type="button" class="preop-lrow' + (sp.mark ? ' on' : '') + '" data-act="preop-sp" data-k="mark"><span>' + (sp.mark ? '✓ ' : '') + '⑧ 최대 흡식량 확인 후 indicator로 지정</span></button>' +
      '<div class="preop-note">최대한 내쉬기 → 호스를 물고 깊게 들이마시기(들숨!) → 기준선에 3~5초 유지 → 천천히 내쉬기 · 5~10회 반복·휴지기 · 1시간에 10분. 불기(날숨) 선택은 −2!</div></div>';
    return h;
  }
  function voidivCardHTML() {
    var vd = S.voidiv;
    var rows = [
      ['voided', '① 수술 전 화장실 다녀오기(자연배뇨) 안내 — 수술 후 소변 정체 예방'],
      ['iv', '② 정맥로(IV line) 확보·개방성 확인'],
      ['abx', '③ 예방적 항생제·전투약 처방 확인 — 약명·용량·투약 시간 확인'],
      ['gown', '④ 수술복(환의) 착용 — 속옷·장신구 제거 후 갈아입기']
    ];
    var h = '<div class="preop-card preop-stepcard preop-linecard" id="preop-vdcard">' +
      '<div class="t">🚻 배뇨·정맥로·항생제·수술복</div>';
    rows.forEach(function (r) {
      h += '<button type="button" class="preop-lrow' + (vd[r[0]] ? ' on' : '') + '" data-act="preop-vd" data-k="' + r[0] + '"><span>' + (vd[r[0]] ? '✓ ' : '') + esc(r[1]) + '</span></button>';
    });
    h += '<div class="preop-note">수술 전 자연배뇨를 안내하지 않으면 수술 후 소변 정체·불편이 생겨요 — 배뇨 안내 누락 −2!</div></div>';
    return h;
  }
  function finalCardHTML() {
    var fn = S.fin, w = fn.waste;
    function rrow(k, ok, tx) {
      return '<div class="preop-rrow' + (ok ? ' on' : '') + '"><span><small>' + esc(tx) + '</small></span></div>';
    }
    return '<div class="preop-card preop-aftercard preop-endcard" id="preop-endcard">' +
      '<div class="t">🏁 최종 체크리스트 · 낙상 예방 · 손위생 · 정리</div>' +
      '<button type="button" class="preop-lrow' + (fn.checklist ? ' on' : '') + '" data-act="preop-fin-check"><span>' + (fn.checklist ? '✓ ' : '') + '① 수술 전 체크리스트 최종 확인 — 동의서·부위 마킹·NPO·제거 물품·V/S·검사</span></button>' +
      '<button type="button" class="preop-lrow' + (fn.rails ? ' on' : '') + '" data-act="preop-fin-rails" style="margin-top:3px;"><span>' + (fn.rails ? '✓ ' : '') + '② 침대 난간 올리기·바퀴 고정 — 낙상 예방</span></button>' +
      '<button type="button" class="preop-lrow' + (fn.restored ? ' on' : '') + '" data-act="preop-fin-restore" style="margin-top:3px;"><span>' + (fn.restored ? '✓ ' : '') + '③ 이불 정리·호출벨 제공·수술실 이동 안내</span></button>' +
      '<div class="preop-vitsub" style="margin-top:4px;">④ 폐기물 분리배출 (트레이에서 끌어다 놓기)</div>' +
      rrow('gloves', w.sorted.gloves, '사용한 장갑·제모제 묻은 종이수건 → 의료폐기물 전용 용기') +
      rrow('pack', w.sorted.pack, '겉포장·포장재 → 일반 폐기물함') +
      rrow('hyg3', S.hyg3.done, '⑤ 마무리 손위생') +
      '<button type="button" class="preop-cta preop-cardbtn" data-act="preop-fin-hyg" style="margin-top:4px;width:100%;justify-content:center;">' + (S.hyg3.done ? '마무리 손위생 완료 ✓' : '마무리 손위생 →') + '</button>' +
      '<div class="preop-note">' + (fn.checklist && fn.rails && w.done && S.hyg3.done ? '최종 확인·난간·폐기물·손위생 ✓ — [이동 준비 완료 →]' : '체크리스트·난간·폐기물·마무리 손위생을 모두 마쳐야 해요 — 누락 −2!') + '</div></div>';
  }
  function recordStepCardHTML() {
    return '<div class="preop-card preop-stepcard preop-recstep" id="preop-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="preop-vitsub">교육 내용·이해도, 피부 준비 수행 내용, 수술 부위 상태, NPO 시작 시각, 제거 물품, V/S를 기록하세요.</div>' +
      '<button type="button" class="preop-cta preop-cardbtn" data-act="preop-open-record">간호기록지 작성 →</button></div>';
  }
  function hotHTML(x, y, r, label, data, cls) {
    var wPct = (r * 2) / FW * 100, hPct = (r * 2) / FH * 100;
    return '<button type="button" class="preop-hot ' + (cls || '') + '" style="left:' + (x / FW * 100).toFixed(2) + '%;top:' + (y / FH * 100).toFixed(2) + '%;width:' + wPct.toFixed(2) + '%;height:' + hPct.toFixed(2) + '%;" ' + data + '><span>' + esc(label) + '</span></button>';
  }
  function tgtHTML(x, y, r, title, sub, data, cls) {
    var wPct = (r * 2) / FW * 100, hPct = (r * 2) / FH * 100;
    return '<button type="button" class="preop-tgt ' + (cls || '') + '" style="left:' + (x / FW * 100).toFixed(2) + '%;top:' + (y / FH * 100).toFixed(2) + '%;width:' + wPct.toFixed(2) + '%;height:' + hPct.toFixed(2) + '%;" ' + data + '><span class="preop-tgt-ring"></span><span class="preop-tgt-lb"><b>' + esc(title) + '</b><em>' + esc(sub) + '</em></span></button>';
  }
  function sceneForStep() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep') return cartScene();
    if (id === 'check' || id === 'remove' || id === 'recordstep') return checklistScene();
    if (id === 'npo' || id === 'vitals' || id === 'voidiv') return suppliesScene();
    if (id === 'skin') return skinScene();
    if (id === 'breathing' || id === 'spirometer') return spiroScene();
    if (id === 'final') return wasteScene();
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
      h += checkPanelHTML();
      h += '<div class="preop-chip preop-bpchip" style="left:auto;right:2%;top:2%;">' + (S.hyg.count > 0 ? '손위생 완료 ✓' : '손위생 필요 — 상단 버튼') + (S.check.consent ? ' · 동의서 ✓' : '') + (S.check.marking ? ' · 마킹 ✓' : '') + '</div>';
    } else if (id === 'npo') {
      h += npoCardHTML();
      var nchip = !S.npo.asked ? '마지막 섭취 확인 필요' : (S.npoBreak && !S.npo.brokenDone ? '⚠ 금식 위반 — 즉시 보고·재확인!' : '금식(물 포함) 확인 ✓') + (S.npo.allergy ? ' · 알레르기·과거력 ✓' : '') + (S.npo.edu ? ' · NPO 교육 ✓' : '');
      h += '<div class="preop-chip preop-bpchip" style="left:auto;right:2%;top:2%;">' + nchip + '</div>';
    } else if (id === 'vitals') {
      h += vitalsCardHTML();
      h += '<div class="preop-chip preop-bpchip" style="left:auto;right:2%;top:2%;">' + (S.vit.measured ? 'V/S BT ' + fmt1(S.vitals.bt) + '℃ ✓' : 'V/S 측정 전') + (S.febrile ? (S.vit.febDone ? ' · 발열 보고 ✓' : ' · ⚠ 발열') : ' · 정상 범위') + (S.vit.lab ? ' · 검사 ✓' : '') + '</div>';
    } else if (id === 'remove') {
      h += removeCardHTML();
      var rleft = REMOVE_ITEMS.filter(function (it) { return !S.remove.rm[it.k]; }).length;
      h += '<div class="preop-chip preop-bpchip" style="left:auto;right:2%;top:2%;">' + (rleft ? '제거 필요 ' + rleft + '개' : '제거 물품 9/9 ✓') + (S.remove.teeth ? ' · 치아 ✓' : '') + (S.remove.valuables ? ' · 귀중품 ✓' : '') + '</div>';
    } else if (id === 'skin') {
      h += skinCardHTML();
      var schip = S.skin.method === 'cream' ? '제모제' + (S.skin.patch ? ' · 패치 ✓' : ' · 패치 필요') : S.skin.method === 'clipper' ? '전기 클리퍼 ✓' : S.skin.method === 'razor' ? '일반 면도날(함정)' : '제모 방법 선택 필요';
      schip += S.skin.applied ? ' · 도포 ✓' : ''; schip += S.skin.cleansed ? ' · 세정 ✓' : '';
      h += '<div class="preop-chip preop-bpchip" style="left:auto;right:2%;top:2%;">' + schip + '</div>';
    } else if (id === 'breathing') {
      h += breathingCardHTML();
      var bn = ['deep', 'cough', 'splint', 'position', 'leg', 'teachBack'].filter(function (k) { return S.breath[k]; }).length;
      h += '<div class="preop-chip preop-bpchip" style="left:auto;right:2%;top:2%;">교육 ' + bn + '/6' + (S.breath.splint ? ' · 지지 ✓' : '') + (S.breath.leg ? ' · 다리운동 ✓' : '') + '</div>';
    } else if (id === 'spirometer') {
      h += spiroCardHTML();
      var spc = S.spiro.mode === 'inhale' ? '들숨 ✓' : S.spiro.mode === 'blow' ? '불기(함정)' : '방식 선택 필요';
      spc += S.spiro.hold === '35' ? ' · 3~5초 ✓' : S.spiro.hold ? ' · ' + S.spiro.hold + '초' : ' · 유지 시간 필요';
      h += '<div class="preop-chip preop-bpchip" style="left:auto;right:2%;top:2%;">' + spc + '</div>';
    } else if (id === 'voidiv') {
      h += voidivCardHTML();
      var vn = ['voided', 'iv', 'abx', 'gown'].filter(function (k) { return S.voidiv[k]; }).length;
      h += '<div class="preop-chip preop-bpchip" style="left:auto;right:2%;top:2%;">' + (S.voidiv.voided ? '배뇨 안내 ✓' : '배뇨 안내 필요') + ' · ' + vn + '/4</div>';
    } else if (id === 'final') {
      var w = S.fin.waste;
      if (w.sorted.pack) h += '<div class="preop-binitem" style="left:20%;top:34%;"><span class="preop-bin-ic">' + ic('pack') + '</span></div>';
      if (w.sorted.gloves) h += '<div class="preop-binitem" style="left:74%;top:30%;"><span class="preop-bin-ic">' + ic('gloves') + '</span></div>';
      h += finalCardHTML();
    } else if (id === 'recordstep') {
      h += recordStepCardHTML();
      h += '<div class="preop-chip preop-bpchip" style="left:auto;right:2%;top:2%;">수술 전 간호 완료 · ' + esc(S.patient.name) + ' (' + esc(S.patient.dx) + ')</div>';
    }
    var __scV = null; try { var __pv = M.refs.ov.querySelector('#preop-verifypanel'); if (__pv) __scV = __pv.scrollTop; } catch (ePv) {}
    M.refs.ov.innerHTML = h;
    if (__scV != null) { try { var __pv2 = M.refs.ov.querySelector('#preop-verifypanel'); if (__pv2) __pv2.scrollTop = __scV; } catch (ePv2) {} }
  }
  function toolsOf(id) {
    if (id === 'final') return [
      { key: 'gloves', name: '사용한 장갑·오염 종이수건', sub: '의료폐기물 전용 용기', kind: 'gloves' },
      { key: 'pack', name: '겉포장·포장재', sub: '일반 폐기물함', kind: 'pack' }
    ];
    return null;
  }
  function toolDone(key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'final') return !!S.fin.waste.sorted[key];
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
    } else if (toolsOf(id) && toolsOf(id).length) {
      M.refs.tray.classList.remove('hidden'); list.classList.add('single');
      M.refs.trayTitle.textContent = '이번 단계 도구'; M.refs.traySub.textContent = '눌러서 고른 뒤 무대를 누르거나, 그대로 끌어다 놓으세요';
      toolsOf(id).forEach(function (tl) {
        var done = toolDone(tl.key), armed = S.armed === tl.key;
        list.insertAdjacentHTML('beforeend', '<button type="button" class="preop-tray-item' + (armed ? ' armed' : '') + (done ? ' sel' : '') + '" data-tool="' + tl.key + '"><span class="tic">' + ic(tl.kind) + '</span><b>' + esc(tl.name) + '</b><small>' + (done ? '완료 ✓' : armed ? '무대를 누르세요' : esc(tl.sub)) + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function checkReady() { var c = S.check; return S.hyg.count > 0 && c.openQ === 'open' && c.matched.name && c.matched.reg && c.consent && c.marking && c.explained; }
  function npoReady() { var n = S.npo; return n.asked && (S.npoBreak ? n.brokenDone : n.intakeOk) && n.allergy && n.edu; }
  function vitReady() { var v = S.vit; return v.measured && v.lab && (!S.febrile || v.febDone); }
  function removeReady() { var r = S.remove; return REMOVE_ITEMS.every(function (it) { return !!r.rm[it.k]; }) && r.teeth && r.valuables; }
  function skinReady() { var k = S.skin; return !!k.method && k.method !== 'razor' && (k.method !== 'cream' || k.patch) && k.exposed && k.applied && k.wiped && k.cleansed && k.hygiene; }
  function breathReady() { var b = S.breath; return b.deep && b.cough && b.splint && b.position && b.leg && b.teachBack; }
  function spiroReady() { var p = S.spiro; return p.exhaleFirst && p.mode === 'inhale' && p.deepIn && p.hold === '35' && p.exhaleSlow && p.freq && p.practice && p.mark; }
  function voidReady() { var v = S.voidiv; return v.voided && v.iv && v.abx && v.gown; }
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
      h = '<button type="button" class="preop-cta" data-act="preop-skin-done"' + ((S.skin.method && S.skin.method !== 'razor') ? '' : ' disabled') + '>피부 준비 완료 →</button>';
    } else if (id === 'breathing') {
      h = '<button type="button" class="preop-cta" data-act="preop-br-done">교육 완료 →</button>';
    } else if (id === 'spirometer') {
      h = '<button type="button" class="preop-cta" data-act="preop-sp-done"' + ((S.spiro.mode && S.spiro.mode !== 'blow') ? '' : ' disabled') + '>교육 완료 →</button>';
    } else if (id === 'voidiv') {
      h = '<button type="button" class="preop-cta" data-act="preop-vd-done">확인 완료 →</button>';
    } else if (id === 'final') {
      h = '<button type="button" class="preop-cta" data-act="preop-final-done">이동 준비 완료 →</button>';
    } else if (id === 'recordstep') {
      h = '<button type="button" class="preop-cta" data-act="preop-open-record">간호기록지 작성 →</button>';
    }
    M.refs.cta.innerHTML = h;
  }

  /* ═══════════════════════════════════════════════════════════════
     실시간 렌더(updateLive) · 루프 · 틱
     ═══════════════════════════════════════════════════════════════ */
  function updateLive() {}

  function loop(ts) {
    if (!M || M.dead) return;
    var dt = Math.min(0.08, Math.max(0, (ts - M.last) / 1000)); M.last = ts;
    var el = Math.floor((Date.now() - S.startAt) / 1000);
    if (el !== M.lastClock) { M.lastClock = el; if (M.refs.elapsed) M.refs.elapsed.textContent = mmss(Math.min(el, 999)); }
    if (S.complete) {
      var c = S.complete; c.t -= dt;
      if (c.t <= 0) finishCountdown(); else updateCountdownUI();
    }
    updateLive();
    M.raf = requestAnimationFrame(loop);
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
    S.stepIdx = i; S.phase = i === 0 ? 'prep' : 'run'; S.armed = null; S.drag = null; S.emrOpen = false; S.complete = null;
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
    var i = curStepIdx(), id = STEPS[i].id;
    /* ── 트레이 항목 ── */
    var trIt = t.closest && t.closest('.preop-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key0 = trIt.getAttribute('data-tool');
      if (key0 === 'item' || !key0) return;
      if (toolDone(key0)) return;
      S.drag = { mode: 'tray', key: key0, x0: e.clientX, y0: e.clientY, moved: false, kind: toolKind(key0) };
      return;
    }
    /* ── 슬라이더 ── */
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
        if (toolDone(key)) return;
        S.armed = (S.armed === key) ? null : key;
        fx('tap');
        paintTray(); instRefresh(); paintOverlay();
        return;
      }
    }
    /* ── 무대 클릭: 고른 도구를 무대에 놓기 ── */
    if (S.armed && e.target.closest && e.target.closest('#preop-frame')) {
      var uv = uvFromClient(e.clientX, e.clientY);
      if (uv) { dropAt(uv, S.armed); return; }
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
        addErr('closed-q', '폐쇄형 질문은 잘못된 확인을 막지 못해요 — “성함이 어떻게 되세요?”라고 개방형으로 질문하세요', 'closed-q', 2);
        paintOverlay(); return;
      }
      S.check.openQ = 'open'; fx('tap');
      toast('개방형 질문 ✓ — 대상자가 스스로 이름을 말하게 했어요', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-cmatch') {
      if (id !== 'check') return;
      var mk = el.getAttribute('data-k'); S.check.matched[mk] = !S.check.matched[mk]; fx('tap');
      if (S.check.matched[mk]) toast('입원팔찌 ↔ 처방지 ↔ EMR 대조 일치 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-ccheck') {
      if (id !== 'check') return;
      var ck = el.getAttribute('data-k'); S.check[ck] = !S.check[ck]; fx('tap');
      if (S.check[ck]) toast(ck === 'consent' ? '수술 동의서 작성 확인 ✓' : ck === 'marking' ? '수술 부위 마킹 확인 ✓' : '수술 이해 확인·불안 사정·설명 ✓', 'ok');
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
      S.npo.allergy = !S.npo.allergy; fx('tap');
      if (S.npo.allergy) toast('알레르기·과거력·복용 약 확인 ✓ — 항응고제·당뇨약은 수술 전 복용 지시를 의사에게 확인', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-npo-edu') {
      if (id !== 'npo') return;
      S.npo.edu = !S.npo.edu; fx('tap');
      if (S.npo.edu) toast('전일 금식(NPO)·장준비 교육 ✓ — 의사 지시 시간부터 물 포함 경구섭취 금지', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-npo-done') {
      if (id !== 'npo' || !S.npo.asked) return;
      if (S.npoBreak && !S.npo.brokenDone) { addErr('npo-noreport', '금식 위반(물 섭취)을 확인하고도 그대로 두었어요 — 즉시 수술실·담당 의사에게 보고하고 수술 일정·금식을 재확인하세요 (미보고 −2)', 'npo-noreport', 2); return; }
      if (!S.npo.allergy) { addErr('npo-allergy', '알레르기·과거력·복용 약 확인이 누락됐어요 (−2)', 'npo-allergy-miss', 2); return; }
      if (!S.npo.edu) { addErr('npo-edu', '전일 금식(NPO)·장준비 교육이 누락됐어요 — 물 포함 경구섭취 금지 안내 (−2)', 'npo-edu-miss', 2); return; }
      completeStep(S.npoBreak ? '금식 위반 → 즉시 보고·일정 재확인 완료' : '금식(NPO)·알레르기·과거력 확인 완료'); return;
    }
    /* ── 4/11 기저 V/S·임상 검사 ── */
    if (act === 'preop-vs-measure') {
      if (id !== 'vitals' || S.vit.measured) return;
      S.vit.measured = true; fx('tap');
      toast('기저 활력징후 측정·확인 ✓ — BT ' + fmt1(S.vitals.bt) + '℃ · PR ' + S.vitals.hr + ' · BP ' + S.vitals.sys + '/' + S.vitals.dia + ' · SpO₂ ' + S.vitals.spo2 + '%', 'ok');
      if (S.febrile) { S.vit.febShown = true; fx('warn'); toast('⚠ 발열 BT ' + fmt1(S.vitals.bt) + '℃ — 담당 의사에게 보고하고 수술 일정·검사를 재확인하세요', 'warn'); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-vs-lab') {
      if (id !== 'vitals') return;
      S.vit.lab = !S.vit.lab; fx('tap');
      if (S.vit.lab) toast('임상 검사 확인 ✓ — CBC·혈당·응고검사(PT/aPTT)·흉부 X선', 'ok');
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
      if (!S.vit.lab) { addErr('lab-miss', '임상 검사(CBC·혈당·응고검사·흉부 X선) 확인 누락 (−2)', 'lab-miss', 2); return; }
      completeStep('기저 V/S·임상 검사 확인 완료'); return;
    }
    /* ── 5/11 수술 전 제거 물품 점검 ── */
    if (act === 'preop-rm') {
      if (id !== 'remove') return;
      var rmk = el.getAttribute('data-k'); S.remove.rm[rmk] = !S.remove.rm[rmk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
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
    if (act === 'preop-rm-nomani') {
      if (id !== 'remove') return;
      addErr('rm-nomani', '매니큐어(네일아트)를 아세톤 없이 그대로 두면 SpO₂ 측정 오차·마취 중 화상·감염 위험 — 리무버로 제거하세요 (−2)', 'rm-nomani', 2);
      return;
    }
    if (act === 'preop-remove-done') {
      if (id !== 'remove') return;
      var rmiss = REMOVE_ITEMS.filter(function (it) { return !S.remove.rm[it.k]; });
      if (rmiss.length) { addErr('remove-miss', rmiss.slice(0, 3).map(function (x) { return x.n.replace(' 제거', ''); }).join('·') + (rmiss.length > 3 ? ' 등' : '') + ' 제거가 남아 있어요 — 하나라도 방치 시 화상·기도폐쇄·SpO₂ 오차 위험 (−2)', 'remove-miss', 2); return; }
      if (!S.remove.teeth) { addErr('loose-teeth', '흔들리는 치아 확인 누락 — 기도 삽관 시 치아 손상·흡인 위험 (−2)', 'loose-teeth', 2); return; }
      if (!S.remove.valuables) { addErr('valuables', '귀중품 보관 안내 누락 — 병원 보관함에 잠그거나 가족에게 보관하도록 안내하세요 (−2)', 'valuables', 2); return; }
      completeStep('수술 전 제거 물품·흔들리는 치아·귀중품 확인 완료'); return;
    }
    /* ── 6/11 수술 부위 피부 준비 ── */
    if (act === 'preop-skin-method') {
      if (id !== 'skin') return;
      var smk = el.getAttribute('data-k');
      if (smk === 'razor') { S.skin.method = 'razor'; addErr('skin-razor', '일반 면도날(면도기)은 피부에 미세손상을 내 수술 부위 감염(SSI) 위험을 높여요 — 전기 클리퍼/제모제를 쓰세요 (−2)', 'skin-razor', 2); paintOverlay(); paintCta(); instRefresh(); return; }
      S.skin.method = smk; fx('tap');
      toast(smk === 'cream' ? '제모제(제모크림) 선택 ✓ — 먼저 손목 안쪽 패치 테스트!' : '전기 클리퍼 선택 ✓ — 수술 부위만 필요 시 제모', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-skin-patch') {
      if (id !== 'skin' || S.skin.method !== 'cream') return;
      S.skin.patch = !S.skin.patch; fx('tap');
      if (S.skin.patch) toast('손목 안쪽 제모제 민감성 반응검사 ✓ — 제품 설명서 시간 후 발진 없음 확인', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-skin-expose') {
      if (id !== 'skin') return;
      S.skin.exposed = !S.skin.exposed; fx('tap');
      if (S.skin.exposed) toast('누운 자세에서 복부 노출 ✓ — 커튼으로 프라이버시 유지', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-skin-apply') {
      if (id !== 'skin') return;
      if (!S.skin.method) { toast('먼저 제모 방법을 선택하세요', 'info'); return; }
      if (!S.skin.exposed) { toast('먼저 누운 자세에서 복부를 노출하세요', 'info'); return; }
      S.skin.applied = !S.skin.applied; fx('tap');
      if (S.skin.applied) toast(S.skin.method === 'clipper' ? '전기 클리퍼로 수술 부위만 제모 ✓ — 피부 손상·염증 확인' : '제모제를 수술 부위 전체(유두선~서혜부 위)에 문지르지 않고 발랐어요 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-skin-rub') {
      if (id !== 'skin') return;
      S.skin.rubbed = true;
      addErr('skin-rub', '제모제를 문지르면 피부 자극·미세손상으로 감염 위험이 높아져요 — 문지르지 말고 그대로 발라야 합니다 (−2)', 'skin-rub', 2);
      return;
    }
    if (act === 'preop-skin-wipe') {
      if (id !== 'skin') return;
      if (!S.skin.applied) { toast('먼저 제모제를 발라 주세요', 'info'); return; }
      S.skin.wiped = !S.skin.wiped; fx('tap');
      if (S.skin.wiped) toast('제품 설명서 제시 시간 경과 후 닦아냈어요 ✓ (시간 엄수)', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-skin-early') {
      if (id !== 'skin') return;
      addErr('skin-early', '제모제는 제품 설명서에 제시된 시간을 지켜야 해요 — 일찍 닦으면 제모가 안 되고 시간 초과는 피부 손상 위험 (−2)', 'skin-early', 2);
      return;
    }
    if (act === 'preop-skin-cleanse') {
      if (id !== 'skin') return;
      S.skin.cleansed = !S.skin.cleansed; fx('tap');
      if (S.skin.cleansed) toast('항균 비누·소독액으로 수술 부위 세정 ✓ — 주름·배꼽 포함', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-skin-hyg') {
      if (id !== 'skin') return;
      S.skin.hygiene = !S.skin.hygiene; fx('tap');
      if (S.skin.hygiene) toast('장갑 벗고 손소독제로 손위생 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-skin-shower') {
      if (id !== 'skin') return;
      S.skin.shower = !S.skin.shower; fx('tap');
      if (S.skin.shower) toast('필요 시 샤워하도록 설명 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-skin-done') {
      if (id !== 'skin') return;
      var sk0 = S.skin;
      if (!sk0.method || sk0.method === 'razor') return;
      if (sk0.method === 'cream' && !sk0.patch) { addErr('skin-patch', '제모제 피부 민감성 반응검사(손목 안쪽) 누락 — 발진 확인 후 도포 (−2)', 'skin-patch-miss', 2); return; }
      if (!sk0.exposed) { toast('누운 자세에서 복부를 노출하세요', 'info'); return; }
      if (!sk0.applied) { addErr('skin-apply', '수술 부위 제모·피부 확인 누락 (−2)', 'skin-apply-miss', 2); return; }
      if (!sk0.wiped) { addErr('skin-wipe', '제품 설명서 시간 경과 후 제모제 제거 누락 — 시간 엄수 (−2)', 'skin-wipe-miss', 2); return; }
      if (!sk0.cleansed) { addErr('skin-cleanse', '항균 비누·소독액으로 수술 부위 세정 누락 — 주름·배꼽 포함 (−2)', 'skin-cleanse-miss', 2); return; }
      if (!sk0.hygiene) { addErr('skin-hyg', '장갑을 벗고 손소독제로 손위생 누락 (−2)', 'skin-hyg-miss', 2); return; }
      completeStep('수술 부위 피부 준비 완료 — ' + skinMethodName()); return;
    }
    /* ── 7/11 심호흡·기침·체위변경·다리운동 교육 ── */
    if (act === 'preop-br') {
      if (id !== 'breathing') return;
      var bk = el.getAttribute('data-k'); S.breath[bk] = !S.breath[bk]; fx('tap');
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
    if (act === 'preop-sp-mode') {
      if (id !== 'spirometer') return;
      var sm = el.getAttribute('data-k');
      if (sm === 'blow') { S.spiro.mode = 'blow'; addErr('spiro-blow', '인센티브 스파이로미터는 불어서(날숨)가 아니라 최대한 내쉰 뒤 깊게 들이마시며(들숨) 사용해요 — 불기 선택은 −2', 'spiro-blow', 2); paintOverlay(); paintCta(); instRefresh(); return; }
      S.spiro.mode = 'inhale'; fx('tap'); toast('들이마시기(들숨) 방식 선택 ✓ — 천천히 깊게 들이마시기', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-sp-hold') {
      if (id !== 'spirometer') return;
      var sh = el.getAttribute('data-k');
      if (sh === '35') { S.spiro.hold = '35'; fx('tap'); toast('지표 기준선 3~5초 유지 ✓', 'ok'); }
      else if (sh === '1') { S.spiro.hold = '1'; addErr('spiro-hold1', '1초는 너무 짧아요 — 지표가 기준선에 3~5초 유지되도록 해야 합니다 (−2)', 'spiro-hold1', 2); }
      else { S.spiro.hold = '10'; addErr('spiro-hold10', '10초 이상 숨을 참으면 과대환기로 두통·어지럼이 생겨요 — 3~5초 유지 (−2)', 'spiro-hold10', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-sp') {
      if (id !== 'spirometer') return;
      var spk2 = el.getAttribute('data-k'); S.spiro[spk2] = !S.spiro[spk2]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-sp-done') {
      if (id !== 'spirometer') return;
      var p0 = S.spiro;
      if (!p0.mode || p0.mode === 'blow') return;
      if (!p0.exhaleFirst || !p0.deepIn || p0.hold !== '35' || !p0.exhaleSlow || !p0.freq || !p0.practice || !p0.mark) { addErr('spiro-miss', '스파이로미터 사용법 교육이 일부 빠졌어요 — 최대 내쉬기→깊게 들이마시기→3~5초 유지→천천히 내쉬기·5~10회 반복·휴지기·1시간에 10분·시범·최대 흡식량 indicator (−2)', 'spiro-miss', 2); return; }
      completeStep('인센티브 스파이로미터 사용법 교육 완료'); return;
    }
    /* ── 9/11 배뇨·정맥로·항생제·수술복 ── */
    if (act === 'preop-vd') {
      if (id !== 'voidiv') return;
      var vk = el.getAttribute('data-k'); S.voidiv[vk] = !S.voidiv[vk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-vd-done') {
      if (id !== 'voidiv') return;
      if (!S.voidiv.voided) { addErr('void-miss', '수술 전 화장실 다녀오기(자연배뇨) 안내 누락 — 수술 후 소변 정체 예방을 위해 확인하세요 (−2)', 'void-miss', 2); return; }
      if (!S.voidiv.iv) { addErr('iv-miss', '정맥로(IV line) 확보·개방성 확인 누락 (−2)', 'iv-miss', 2); return; }
      if (!S.voidiv.abx) { addErr('abx-miss', '예방적 항생제·전투약 처방 확인 누락 — 약명·용량·투약 시간 확인 (−2)', 'abx-miss', 2); return; }
      if (!S.voidiv.gown) { addErr('gown-miss', '수술복 착용 확인 누락 (−2)', 'gown-miss', 2); return; }
      completeStep('배뇨·정맥로·항생제·전투약·수술복 확인 완료'); return;
    }
    /* ── 10/11 최종 체크리스트·난간·손위생·정리 ── */
    if (act === 'preop-fin-check') {
      if (id !== 'final') return;
      S.fin.checklist = !S.fin.checklist; fx('tap');
      if (S.fin.checklist) toast('수술 전 체크리스트 최종 확인 ✓ — 동의서·부위 마킹·NPO·제거 물품·V/S·검사', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'preop-fin-rails') {
      if (id !== 'final') return;
      S.fin.rails = !S.fin.rails; fx('tap');
      if (S.fin.rails) toast('침대 난간 올리기·바퀴 고정 ✓ — 낙상 예방', 'ok');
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
      if (!S.fin.rails) { addErr('final-rails', '침대 난간을 올리지 않아 낙상 위험 — 침대 난간 올리기·바퀴 고정 (−2)', 'final-rails', 2); return; }
      if (!S.fin.waste.done) { addErr('final-waste', '사용한 물품 정리·폐기물 분리배출 누락 — 의료폐기물/일반 폐기물함 구분 (−2)', 'final-waste', 2); return; }
      if (!S.hyg3.done) { addErr('final-hyg', '마무리 손위생 누락 — [마무리 손위생 →] (−2)', 'final-hyg', 2); return; }
      completeStep('최종 체크리스트·난간·폐기물 정리·마무리 손위생 완료'); return;
    }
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
        w.sorted[key] = true; S.armed = null; fx('waste');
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
      npo: { asked: !!n.asked, intakeOk: !!n.intakeOk, brokenShown: !!n.brokenShown, brokenDone: !!n.brokenDone, brokenAct: n.brokenAct || '', allergy: !!n.allergy, edu: !!n.edu, ready: npoReady() },
      vit: { measured: !!vt.measured, lab: !!vt.lab, febShown: !!vt.febShown, febDone: !!vt.febDone, febAct: vt.febAct || '', ready: vitReady() },
      remove: { rm: Object.assign({}, r.rm), teeth: !!r.teeth, valuables: !!r.valuables, ready: removeReady() },
      skin: { method: sk.method || '', patch: !!sk.patch, exposed: !!sk.exposed, applied: !!sk.applied, wiped: !!sk.wiped, cleansed: !!sk.cleansed, hygiene: !!sk.hygiene, shower: !!sk.shower, rubbed: !!sk.rubbed, ready: skinReady() },
      breath: { deep: !!br.deep, cough: !!br.cough, splint: !!br.splint, position: !!br.position, leg: !!br.leg, teachBack: !!br.teachBack, ready: breathReady() },
      spiro: { exhaleFirst: !!sp.exhaleFirst, mode: sp.mode || '', deepIn: !!sp.deepIn, hold: sp.hold || '', exhaleSlow: !!sp.exhaleSlow, freq: !!sp.freq, practice: !!sp.practice, mark: !!sp.mark, ready: spiroReady() },
      voidiv: { voided: !!vd.voided, iv: !!vd.iv, abx: !!vd.abx, gown: !!vd.gown, ready: voidReady() },
      fin: { checklist: !!fn.checklist, rails: !!fn.rails, restored: !!fn.restored, waste: { sorted: Object.assign({}, fn.waste.sorted), done: !!fn.waste.done }, ready: finalReady() },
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
    if (i >= 3) { S.npo = { asked: true, intakeOk: !S.npoBreak, brokenShown: !!S.npoBreak, brokenDone: !!S.npoBreak, brokenAct: S.npoBreak ? 'report' : '', allergy: true, edu: true }; }
    if (i >= 4) { S.vit = { measured: true, lab: true, febShown: !!S.febrile, febDone: !!S.febrile, febAct: S.febrile ? 'report' : '' }; }
    if (i >= 5) { S.remove = { rm: { denture: true, hearing: true, glasses: true, contact: true, jewelry: true, manicure: true, wig: true, underwear: true, makeup: true }, teeth: true, valuables: true }; }
    if (i >= 6) { S.skin = { method: 'cream', patch: true, exposed: true, applied: true, wiped: true, cleansed: true, hygiene: true, shower: false, rubbed: false }; }
    if (i >= 7) { S.breath = { deep: true, cough: true, splint: true, position: true, leg: true, teachBack: true }; }
    if (i >= 8) { S.spiro = { exhaleFirst: true, mode: 'inhale', deepIn: true, hold: '35', exhaleSlow: true, freq: true, practice: true, mark: true }; }
    if (i >= 9) { S.voidiv = { voided: true, iv: true, abx: true, gown: true }; }
    if (i >= 10) { S.fin = { checklist: true, rails: true, waste: { sorted: { gloves: true, pack: true }, done: true }, restored: true }; S.hyg3.done = true; }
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
        S.hyg.count = Math.max(1, S.hyg.count);
        S.check = { openQ: 'open', matched: { name: true, reg: true }, consent: true, marking: true, explained: true };
        S.npo = { asked: true, intakeOk: !S.npoBreak, brokenShown: !!S.npoBreak, brokenDone: !!S.npoBreak, brokenAct: S.npoBreak ? 'report' : '', allergy: true, edu: true };
        S.vit = { measured: true, lab: true, febShown: !!S.febrile, febDone: !!S.febrile, febAct: S.febrile ? 'report' : '' };
        S.remove = { rm: { denture: true, hearing: true, glasses: true, contact: true, jewelry: true, manicure: true, wig: true, underwear: true, makeup: true }, teeth: true, valuables: true };
        S.skin = { method: 'cream', patch: true, exposed: true, applied: true, wiped: true, cleansed: true, hygiene: true, shower: false, rubbed: false };
        S.breath = { deep: true, cough: true, splint: true, position: true, leg: true, teachBack: true };
        S.spiro = { exhaleFirst: true, mode: 'inhale', deepIn: true, hold: '35', exhaleSlow: true, freq: true, practice: true, mark: true };
        S.voidiv = { voided: true, iv: true, abx: true, gown: true };
        S.fin = { checklist: true, rails: true, waste: { sorted: { gloves: true, pack: true }, done: true }, restored: true };
        S.hyg3.done = true;
        S.record = newRecord();
        S.complete = null; S.armed = null; S.drag = null;
        S.stepIdx = 10;
        paintAll();
        openRecord();
      }
    }
  };
})();
