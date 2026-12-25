/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.34.0 — 11번 배출관장 「2D 벡터 황금 엔진」(NS_ENSIM)
   ─ 01~10번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 글리세린·온수(37.7~40.5℃)·관장용 주사기(50mL)·직장튜브(14~20Fr)·수용성 윤활제·방수포·1회용 장갑·휴지·대변기·검온계·곡반·쟁반·손소독제·간호기록지 + 함정: 차가운 물·뜨거운 물(43℃ 이상)·지용성 바셀린·Foley 카테터·글리세린 원액)
      → 2) 손위생(파란 원 6단계) + 대상자 확인(개방형 질문·팔찌↔처방지 대조) + 설명 + 커튼(프라이버시)
      → 3) 관장액 준비 & 온도·비율 확인(글리세린:온수 = 1:1 총 50mL · 온수 37.7~40.5℃ · 검온계 확인 — 저온 경련/과온 화상 −2)
      → 4) 체위 취하기(좌측위 Left Sims' — 왼쪽으로 눕고 오른쪽 무릎 굽힘) + 방수포 + 노출 최소화(우측위·앙와위 −2 · 편마비 케이스 베개 지지)
      → 5) 1회용 장갑 · 주사기 내관을 빼고 앞부분을 막은 채 글리세린 25mL + 온수 25mL 흡인 → 내관 꽂고 공기 빼기(공기 미제거 −2)
      → 6) 직장튜브(14~20Fr)/카테터(10Fr) 연결 + 수용성 윤활제 끝 10~15cm(누락·바셀린 −2 · Foley −2)
      → 7) 직장관 삽입(배꼽 방향 · 5~10cm · “아~ 숨을 크게 내쉬세요” 이완 — 방향 오류·과삽입 −2 · 저항/통증 시 즉시 중단·보고)
      → 8) 관장액 천천히 주입(피스톤 드래그 50mL — 급속 주입 −2 · 주입 중 복통/미주신경 반응 → 즉시 중단·사정·보고)
      → 9) 직장관 부드럽게 발침(장갑으로 감싸 곡반) & 10~15분 참기·대변 결과 알리기·방수포 1시간 유지 안내("바로 화장실" −2)
      → 10) 배변 결과 확인(양·색·양상) · 회음부/항문 앞→뒤 세척 · 원상복귀 · 폐기물 분리배출 · 마무리 손위생(어지럼 케이스 대응)
      → 11) 간호기록지(주호소 c.c·관장액 종류/비율/온도/용량·삽입 방향·깊이·유지 시간 안내·배변 결과·대상자 반응·~을 호소함·scrollTop 보존) → 성적표
   ─ 모든 선택자 .en-root 하위 스코프 격리 · html[data-ensim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var VERSION = '2.34.0';
  /* v2.34.0 — 전 술기 공용 효과음(NS_SFX) 래퍼: 미지원/차단 환경에서도 조용히 무시 */
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var GLY_ML = 25, WAT_ML = 25, PRESC_ML = 50;     /* 글리세린:온수 = 1:1, 총 50mL */
  var TEMP_MIN = 30, TEMP_MAX = 50, TEMP_STEP = 0.5;  /* 온도 슬라이더 30.0~50.0℃ */
  var TEMP_LO = 37.7, TEMP_HI = 40.5;              /* 적정 온수 온도(data-3.js 표준) */
  var TEMP_IDX_MAX = Math.round((TEMP_MAX - TEMP_MIN) / TEMP_STEP);
  var TEMP_IDX_LO = Math.ceil((TEMP_LO - TEMP_MIN) / TEMP_STEP);   /* 16 → 38.0℃ */
  var TEMP_IDX_HI = Math.floor((TEMP_HI - TEMP_MIN) / TEMP_STEP);  /* 21 → 40.5℃ */
  var LUB_LO = 10, LUB_HI = 15, LUB_MAX = 20;      /* 수용성 윤활제 — 직장관 끝 10~15cm */
  var INS_LO = 5, INS_HI = 10, INS_MAX = 15;       /* 배꼽 방향 5~10cm */
  var HOLD_MIN = 10, HOLD_MAX = 15;                /* 관장 후 참기 10~15분 */
  var FAST_ML_S = 30;                              /* 급속 주입 기준(mL/s) */
  var OUT = '#3d5666', OUT2 = '#2c4658';
  function tempOf(idx) { return Math.round((TEMP_MIN + Number(idx) * TEMP_STEP) * 10) / 10; }
  function tempStr(tt) { return (Math.round(Number(tt) * 10) / 10).toFixed(1) + '℃'; }

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'check', tag: '손위생·대상자 확인·설명·프라이버시' },
    { id: 'solution', tag: '관장액 준비·온도·비율' },
    { id: 'position', tag: '좌측위(Left Sims)·방수포' },
    { id: 'syringe', tag: '장갑·관장액 흡인·공기 빼기' },
    { id: 'catheter', tag: '직장관 연결·윤활' },
    { id: 'insert', tag: '직장관 삽입(배꼽 방향 5~10cm)' },
    { id: 'inject', tag: '관장액 천천히 주입' },
    { id: 'remove', tag: '직장관 발침·참기 안내' },
    { id: 'aftercare', tag: '배변 확인·세척·원상복귀·폐기물' },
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
  /* OSCE 11번 랜덤 케이스 분기 매핑 — 템플릿 id 앞부분으로 판정 (사이트 data-3.js·osce-data.js 표준) */
  var RESIST = { 'enema-elderly-impaction': 1 };                                   /* 삽입 중 저항·통증 → 즉시 중단·사정·보고 */
  var PAININJ = { 'enema-3d': 1, 'enema-peds': 1, 'enema-elderly-impaction': 1 };  /* 주입 중 심한 복통 → 즉시 중단·사정·보고 */
  var VAGAL = { 'enema-icu': 1 };                                                  /* 주입 중 맥박 저하·창백 → 즉시 중단·활력징후·호출 */
  var BEDRID = { 'enema-bedridden': 1 };                                           /* 편마비 쪽 베개 지지 */
  var DIZZY = { 'enema-5d': 1, 'enema-postpartum': 1 };                            /* 배변 후 어지럼 → 눕혀 사정·보고 */
  var RATIOS = [
    { k: 'mix11', n: '글리세린 25mL + 온수 25mL', d: '1:1 · 총 50mL — 정답' },
    { k: 'glyonly', n: '글리세린 50mL만', d: '원액 희석 없음 — 함정' },
    { k: 'wateronly', n: '온수 50mL만', d: '글리세린 없음 — 함정' }
  ];
  var PREP_REQ = ['글리세린', '온수(37.7~40.5℃)', '관장용 주사기(50mL)', '직장튜브(14~20Fr)', '수용성 윤활제', '방수포(일회용)', '1회용 장갑', '휴지', '대변기', '검온계', '곡반', '쟁반(tray)', '손소독제', '간호기록지'];
  var PREP_TRAPS = [
    ['차가운 물', '찬물은 장을 자극해 복부 경련·불편을 유발해요 — 온수(37.7~40.5℃)를 쓰세요 (저온 경련 −2)'],
    ['뜨거운 물(43℃ 이상)', '43℃ 이상 뜨거운 물은 직장 점막에 화상을 입혀요 — 온수는 37.7~40.5℃! (화상 위험 −2)'],
    ['지용성 바셀린', '지용성 바셀린 대신 수용성 윤활제를 쓰세요 — 점막 자극·감염 위험 −2'],
    ['Foley 카테터(풍선)', '풍선이 달린 Foley 카테터는 관장에 쓰지 않아요 — 직장튜브(14~20Fr) 또는 카테터(10Fr)를 쓰세요 −2'],
    ['글리세린 원액(희석 없이)', '글리세린은 온수와 1:1로 희석해 사용해요 — 원액 그대로는 자극이 강해요 −2']
  ];
  var PREP_SLOTS = [
    [0.292, 0.225], [0.365, 0.225], [0.438, 0.225], [0.511, 0.225], [0.584, 0.225], [0.657, 0.225], [0.730, 0.225],
    [0.292, 0.660], [0.365, 0.660], [0.438, 0.660], [0.511, 0.660], [0.584, 0.660], [0.657, 0.660], [0.730, 0.660]
  ];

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
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    var n = String(name || '');
    if (/차가운|찬\s*물/.test(n)) return 'coldwater';
    if (/뜨거운/.test(n)) return 'hotwater';
    if (/원액/.test(n)) return 'glyconc';
    if (/글리세린/.test(n)) return 'glycerin';
    if (/온수/.test(n)) return 'warmwater';
    if (/Foley|풍선/.test(n)) return 'foley';
    if (/직장튜브|직장관|카테터/.test(n)) return 'tube';
    if (/주사기/.test(n)) return 'syringe';
    if (/바셀린|지용성/.test(n)) return 'vaseline';
    if (/윤활/.test(n)) return 'lubri';
    if (/방수포|고무포/.test(n)) return 'drape';
    if (/장갑/.test(n)) return 'gloves';
    if (/휴지|물티슈/.test(n)) return 'tissue';
    if (/대변기|변기/.test(n)) return 'bedpan';
    if (/검온계|온도계/.test(n)) return 'thermo';
    if (/곡반/.test(n)) return 'bowl';
    if (/쟁반|tray/i.test(n)) return 'tray';
    if (/손소독/.test(n)) return 'gelbottle';
    if (/기록지/.test(n)) return 'record';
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
    var p = { name: '김OO', sex: '여', age: 60, regNo: '20261210', birth: '1966-05-14', room: '내과 3병동 302호',
              dx: '변비(5일)', allergy: '없음', cc: '5일째 변을 못 봤어요… 배가 빵빵하고 불편해요.' };
    var m = /^([가-힣A-Za-z]{1,6})\s*\(([남여])\s*\/\s*(\d+)\)/.exec(t);
    if (m) {
      p.name = m[1]; p.sex = m[2]; p.age = Number(m[3]);
      p.birth = (2026 - p.age) + '-05-14';
      var rest = t.slice(m[0].length).replace(/^[\s·.]+/, '');
      var di = rest.indexOf('.');
      var dxGuess = (di >= 0 ? rest.slice(0, di) : rest).replace(/^[\s·.]+/, '').trim();
      if (dxGuess && !/배출관장|관장|글리세린|시행/i.test(dxGuess)) p.dx = dxGuess;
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
  function rxSummary() {
    var t = S;
    if (!t) return '';
    var ord = '';
    try { ord = String((t.emr && t.emr.order) || '').split('·').slice(1).join('·').trim(); } catch (e) {}
    if (!ord) ord = '글리세린 관장액(글리세린:온수 1:1, 총 50mL) · 온수 37.7~40.5℃';
    return '배출관장 · ' + ord;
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
  function newCheck() { return { openQ: '', matched: { name: false, reg: false }, explained: false, curtain: false }; }
  function newSol() { return { ratio: '', temp: 0, checked: false }; }
  function newPos() { return { posture: '', drape: false, cover: false, support: '' }; }
  function newSyr() { return { glove: false, poured: false, plunged: false, air: false }; }
  function newCat() { return { tube: '', connected: false, lub: 0 }; }
  function newIns() { return { relax: false, dir: '', depth: 0, phase: 'a', resistShown: false, resistDone: false, inserted: false }; }
  function newInj() { return { vol: 0, fastErr: false, evShown: false, evDone: false, evKind: '', comfort: false, done: false, lastV: 0, lastT: 0 }; }
  function newRem() { return { removed: false, wrapped: false, wiped: false, instr: '' }; }
  function newAft() { return { measured: false, clean: false, restored: false, waste: { sorted: { gloves: false, tissue: false, pack: false }, done: false }, dizzyShown: false, dizzyDone: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }
  function recordChecks() {
    var depth = S ? S.ins.depth : 7;
    return [
      '수행 전 물과 비누로 손위생을 실시하고 처방·필요 물품을 준비했다',
      '대상자에게 개방형으로 이름을 확인하고 입원팔찌와 처방지를 대조했으며 목적·절차를 설명하고 커튼으로 프라이버시를 보호했다',
      '글리세린과 온수를 1:1(총 50mL)로 준비하고 온도(37.7~40.5℃)를 검온계로 확인했다',
      '둔부가 간호사 쪽을 향하는 좌측위(Left Sims)를 취하고 둔부 밑에 방수포를 깔아 노출을 최소화했다',
      '1회용 장갑을 착용하고 주사기 내관을 빼 앞부분을 막은 채 관장액을 흡인한 뒤 내관을 꽂아 공기를 뺐다',
      '직장튜브(또는 카테터)를 주사기에 연결하고 끝 10~15cm에 수용성 윤활제를 발랐다',
      '직장관을 배꼽 방향으로 5~10cm 삽입하고 저항·통증 시 즉시 중단·보고했으며 관장액 50mL를 천천히 주입했다',
      '휴지로 항문을 막으며 직장관을 부드럽게 빼고 10~15분 참기·대변 결과 알리기·방수포 1시간 유지를 설명했다',
      '배변 결과를 확인하고 회음부·항문을 앞→뒤로 세척한 뒤 원상복귀·폐기물 분리배출·마무리 손위생 후 기록했다'
    ];
  }
  function stoolOf(caseId, peds) {
    if (caseId === 'enema-elderly-impaction') return '딱딱한 덩어리 변 + 묽은 변 다량(약 350mL) · 악취';
    if (caseId === 'enema-preop') return '맑은 황갈색 묽은 변 다량(약 400mL) — 장정결 양호';
    if (peds) return '묽은 황갈색 변 다량(약 150mL)';
    return '황갈색 묽은 변 다량(약 300mL) · 가스 배출';
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '김OO(여/60) 5일 변비. 글리세린 관장액으로 배출관장을 시행하세요.';
    var pt = parsePatient(rxText, boot);
    var v = parseVitals(boot);
    var caseId = '';
    try { caseId = String((boot && boot.osceCase && boot.osceCase.id) || '').split('|')[0]; } catch (e) {}
    var peds = pt.age <= 12;
    var injKind = VAGAL[caseId] ? 'vagal' : (PAININJ[caseId] ? 'pain' : '');
    var emr = (boot && boot.osceCase && boot.osceCase.emr) || null;
    var st = {
      id: 11, name: '11 배출관장', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 600, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }), stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; }),
      patient: pt, rxText: rxText, vitals: v, emr: emr,
      caseId: caseId, peds: peds,
      resistCase: !!RESIST[caseId], injKind: injKind, painInj: injKind === 'pain', vagal: injKind === 'vagal',
      bedrid: !!BEDRID[caseId], dizzyCase: !!DIZZY[caseId],
      stoolText: stoolOf(caseId, peds), stoolAt: '',
      items: buildItems(),
      prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false,
      hyg: newHyg(), hyg3: newHygDone(),
      check: newCheck(), sol: newSol(), pos: newPos(), syr: newSyr(), cat: newCat(), ins: newIns(), inj: newInj(), rem: newRem(), aft: newAft(),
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
    var d = document.createElement('div'); d.className = 'en-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.en-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (assets/en/*.webp + assets/iv·vs 재사용)
     ═══════════════════════════════════════════════════════════════ */
  function enimg(href, x, y, w, h, fit) {
    return '<image href="assets/en/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"' + (fit ? ' preserveAspectRatio="xMidYMid meet"' : ' preserveAspectRatio="none"') + '/>';
  }
  function vsimg(href, x, y, w, h) {
    return '<image href="assets/vs/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function enSceneImg(file) {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + enimg(file, 0, 0, 990, 605);
  }
  function svgDefs() {
    return '<defs>' +
      '<linearGradient id="enGlyG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f8e3a6"/><stop offset="1" stop-color="#e2b85a"/></linearGradient>' +
      '</defs>';
  }
  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }
  function suppliesScene() { return enSceneImg('en_supplies.webp'); }
  function simsScene() { return enSceneImg('en_sims_pos.webp'); }
  function rectalScene() { return enSceneImg('en_rectal_inset.webp'); }
  function holdScene() { return enSceneImg('en_hold_bedpan.webp'); }
  function wasteScene() {
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('waste_scene.webp', 0, 0, 990, 605);
    h += '<text x="305" y="550" text-anchor="middle" font-size="16" font-weight="800" fill="#7a5a0d">일반 폐기물함</text>' +
         '<text x="305" y="570" text-anchor="middle" font-size="12" font-weight="700" fill="#8f6b12">주사기 포장·겉포장</text>';
    h += '<text x="682" y="550" text-anchor="middle" font-size="16" font-weight="800" fill="#8c2a2a">의료폐기물 전용 용기</text>' +
         '<text x="682" y="570" text-anchor="middle" font-size="12" font-weight="700" fill="#a84848">사용한 휴지·장갑·대변 묻은 방수포(대변 접촉)</text>';
    return h;
  }

  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    var HOME_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg>';
    var CHART_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg>';
    return '<div class="en-root" id="en-root">' +
      '<header class="en-top">' +
        '<button type="button" class="en-home" data-act="en-home" aria-label="술기 목록으로">' + HOME_IC + '</button>' +
        '<div class="en-ttl"><small>핵심기본간호술 4.1판 · 평가항목 11</small><b>배출관장 · 글리세린 1:1</b></div>' +
        '<div class="en-hudsp"></div>' +
        '<div class="en-hudright">' +
          '<button type="button" class="en-pill" id="en-hyg-soap" data-act="en-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="en-pill" id="en-hyg-gel" data-act="en-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="en-clock">⏱ <span id="en-elapsed">00:00</span><em>/ 10:00</em></div>' +
          '<div class="en-score" id="en-score">100<small>점</small><em id="en-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="en-chartbtn" data-act="en-emr" aria-label="EMR 전자 의무기록 열기">' + CHART_IC + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="en-stepbar"><b id="en-steplabel">1/11 물품 준비</b><button type="button" class="en-rxchip" id="en-rxchip" aria-label="현재 처방"></button><div class="en-prog" id="en-prog"></div></div>' +
      '<div class="en-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="en-inst-tx"></p><div class="en-ctawrap" id="en-cta"></div></div>' +
      '<div class="en-body">' +
        '<main class="en-stage" id="en-stage">' +
          '<div class="en-frame" id="en-frame">' +
            '<svg class="en-svg" id="en-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="en-ov" id="en-ov"></div>' +
          '</div>' +
          '<div class="en-toasts" id="en-toasts"></div>' +
        '</main>' +
        '<aside class="en-tray" id="en-tray">' +
          '<div class="en-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="en-traytitle">필요한 물품</span></b><small id="en-traysub">눌러서 선택하거나 무대로 끌어다 놓으세요</small></div>' +
          '<div class="en-tray-list" id="en-tray-list"></div>' +
          '<div class="en-tray-ind" id="en-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="en-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--en-vh', h + 'px');
      M.root.style.setProperty('--en-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#en-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#en-elapsed'), score: host.querySelector('#en-score'), delta: host.querySelector('#en-delta'),
      hygSoap: host.querySelector('#en-hyg-soap'), hygGel: host.querySelector('#en-hyg-gel'),
      steplabel: host.querySelector('#en-steplabel'), prog: host.querySelector('#en-prog'), instTx: host.querySelector('#en-inst-tx'),
      stage: host.querySelector('#en-stage'), frame: host.querySelector('#en-frame'), svg: host.querySelector('#en-svg'), ov: host.querySelector('#en-ov'),
      cta: host.querySelector('#en-cta'), toasts: host.querySelector('#en-toasts'), tray: host.querySelector('#en-tray'), trayList: host.querySelector('#en-tray-list'),
      trayInd: host.querySelector('#en-tray-ind'), trayTitle: host.querySelector('#en-traytitle'), traySub: host.querySelector('#en-traysub'), fx: host.querySelector('#en-fx'),
      rxchip: host.querySelector('#en-rxchip')
    };
    if (isFloatingBarEnv()) M.root.classList.add('en-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '11en|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__EN2_SESSION && window.__EN2_SESSION.key === sessionKey && window.__EN2_SESSION.S && !window.__EN2_SESSION.S.done) {
      S = window.__EN2_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(11);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__EN2_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    try { ['en_supplies.webp', 'en_sims_pos.webp', 'en_rectal_inset.webp', 'en_hold_bedpan.webp'].forEach(function (f) { var im = new Image(); im.src = 'assets/en/' + f; }); } catch (ePre) {}
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-ensim', '1');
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
    document.documentElement.removeAttribute('data-ensim');
    M = null;
    if (!keepSession) { window.__EN2_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ ensimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__EN2_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-ensim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('en-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    M.root.style.setProperty('--en-fw', w + 'px');
    M.root.style.setProperty('--en-fl', fl + 'px');
    M.root.style.setProperty('--en-ft', ft + 'px');
    M.root.style.setProperty('--en-fh', h + 'px');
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
    sc.className = 'en-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="en-delta"></em>';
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
    var rc = M.refs.rxchip || document.getElementById('en-rxchip');
    if (rc && S) {
      rc.innerHTML = '처방 · <i class="tp tp-en">EN</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
      rc.setAttribute('data-mode', 'en');
    }
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') {
      var okN = S.items.filter(function (x) { return x.ok; }).length;
      return '처방(' + rxSummary() + ')을 확인하세요 — 필요 물품 ' + okN + '개를 눌러 카트에 담으세요. 차가운 물·뜨거운 물(43℃ 이상)·지용성 바셀린·Foley 카테터·글리세린 원액은 함정 −2!';
    }
    if (step === 'check') {
      var ch = S.check;
      if (S.hyg.count < 1) return '먼저 손위생을 수행하세요 — 상단 [손소독제] 또는 [물과 비누]를 누르세요(파란 원 6단계).';
      if (ch.openQ !== 'open') return '대상자에게 개방형으로 이름을 질문하세요 — “성함이 어떻게 되세요?” (폐쇄형 질문은 −2)';
      var m = ['name', 'reg'].filter(function (k) { return ch.matched[k]; }).length;
      if (m < 2) return '입원팔찌 ↔ 처방지 대조(' + m + '/2): 성명·등록번호를 확인하세요.';
      if (!ch.explained) return '배출관장의 목적·절차(주입 중 불편감·주입 후 팽만감은 정상, 참는 시간, 대변 결과 알리기)를 설명하세요.';
      if (!ch.curtain) return '커튼(스크린)을 닫아 대상자의 프라이버시를 보호하세요 — 누락 시 −2!';
      return '대상자 확인·설명·프라이버시 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'solution') {
      var so = S.sol, goodT = so.temp >= TEMP_IDX_LO && so.temp <= TEMP_IDX_HI;
      if (so.ratio !== 'mix11') return '① 관장액 비율을 고르세요 — 글리세린과 온수를 1:1로 섞습니다(글리세린 25mL + 온수 25mL, 총 ' + PRESC_ML + 'mL).';
      if (!goodT) return '② 온수 온도를 37.7~40.5℃에 맞추고 [검온계로 온도 확인]을 누르세요 — 차가우면 복부 경련, 뜨거우면(43℃ 이상) 직장 점막 화상 −2!';
      if (!so.checked) return '② 검온계로 온도를 확인하세요 (' + tempStr(tempOf(so.temp)) + ').';
      return '관장액 준비 완료 — 글리세린:온수 1:1(총 ' + PRESC_ML + 'mL) · ' + tempStr(tempOf(so.temp)) + ' · [관장액 준비 완료 →]를 누르세요.';
    }
    if (step === 'position') {
      var p = S.pos;
      if (!S.check.curtain) return '커튼이 열려 있어요 — [커튼 닫기]로 프라이버시를 먼저 보호하세요(누락 시 −2).';
      if (p.posture !== 'left') return '둔부가 간호사 쪽을 향하는 좌측위(Left Sims — 왼쪽으로 눕고 오른쪽 무릎을 굽힘)로 체위를 취하세요. 우측위·앙와위는 −2!';
      if (S.bedrid && p.support !== 'pillow') return '편마비 쪽이 아파해요 — 베개로 편마비 쪽을 지지해 편안한 좌측위를 잡아 주세요.';
      if (!p.drape) return '방수포를 대상자 둔부 밑에 까세요 — 트레이의 방수포를 끌어다 놓거나 [방수포 깔기]를 누르세요.';
      if (!p.cover) return '둔부만 최소로 노출하고 홑이불로 가려 주세요 — 다리를 움직이지 말라고 설명합니다.';
      return '체위·방수포·노출 최소화 완료 — [체위 완료 →]를 누르세요.';
    }
    if (step === 'syringe') {
      var sy = S.syr;
      if (!sy.glove) return '① 1회용 장갑을 착용하세요.';
      if (!sy.poured) return '② 주사기 내관을 빼고 앞부분을 손으로 막은 채 글리세린 25mL + 온수 25mL를 붓습니다.';
      if (!sy.plunged) return '③ 주사기에 내관을 꽂으세요.';
      if (!sy.air) return '④ 주사기를 세워 공기를 빼세요 — 공기가 장으로 들어가면 복부 팽만·가스통 −2!';
      return '장갑·관장액 흡인·공기 빼기 완료 — [장갑·흡인 완료 →]를 누르세요.';
    }
    if (step === 'catheter') {
      var ct = S.cat;
      if (!ct.tube) return '① 직장관을 선택하세요 — 성인 직장튜브(14~20Fr) 또는 카테터(10Fr)! Foley(풍선)는 −2!';
      if (!ct.connected) return '② 주사기에 직장관을 연결하고 공기를 한 번 더 뺍니다.';
      if (ct.lub <= 0) return '③ 수용성 윤활제를 직장관 끝 10~15cm 부위에 바르세요 — 누락·바셀린 −2!';
      if (ct.lub < LUB_LO || ct.lub > LUB_HI) return '윤활제 도포 길이를 끝 10~15cm에 맞추세요 (현재 ' + ct.lub + 'cm).';
      return '직장관 연결·윤활 완료 — [직장관 준비 완료 →]를 누르세요.';
    }
    if (step === 'insert') {
      var ins = S.ins;
      if (ins.phase === 'resist') return '⚠ 저항·통증 호소 — 힘껏 밀지 말고 즉시 중단·복부 사정·담당에게 보고하세요!';
      if (ins.phase === 'c') return '직장관 삽입 완료 — [다음: 관장액 주입 →]를 누르세요.';
      if (!ins.relax) return '① “아~ 숨을 크게 내쉬세요”라고 이완을 안내하세요.';
      if (ins.dir !== 'navel') return '② 직장관 끝을 배꼽 방향으로 향하게 하세요 — 머리(위) 방향·아래 방향은 −2!';
      if (ins.depth < INS_LO) return '③ 배꼽 방향으로 ' + INS_LO + '~' + INS_HI + 'cm 삽입 깊이를 맞추세요 (현재 ' + ins.depth + 'cm).';
      if (ins.depth > INS_HI) return '깊이가 너무 깊어요 — ' + INS_LO + '~' + INS_HI + 'cm로 맞추세요 (현재 ' + ins.depth + 'cm).';
      return '배꼽 방향 · ' + ins.depth + 'cm — [직장관 삽입]을 누르세요.';
    }
    if (step === 'inject') {
      var ij = S.inj;
      if (ij.evShown && !ij.evDone) return ij.evKind === 'vagal' ? '⚠ 맥박 저하·창백 — 주입을 즉시 중단하고 활력징후 확인·담당 의료진을 호출하세요!' : '⚠ 심한 복통 호소 — 주입을 즉시 중단하고 활력징후·복부를 사정한 뒤 담당에게 보고하세요!';
      if (ij.vol < PRESC_ML) return '피스톤을 천천히 끌어 관장액 ' + PRESC_ML + 'mL를 주입하세요 (' + ij.vol + '/' + PRESC_ML + 'mL). 빠르게 밀면 복통·경련 −2!';
      if (!ij.comfort) return '주입 중 불편감·팽만감을 확인하고 “주입 후 팽만감은 정상이에요”라고 설명하세요.';
      return '관장액 ' + PRESC_ML + 'mL 주입 완료.';
    }
    if (step === 'remove') {
      var rm = S.rem;
      if (!rm.removed) return '① 휴지로 항문을 막으면서 직장관을 부드럽게 빼내세요 — 세게 당기면 −2!';
      if (!rm.wrapped) return '② 직장튜브를 말아 쥐고, 쥔 손의 장갑을 벗어 직장관을 감싼 후 곡반에 놓으세요.';
      if (!rm.wiped) return '③ 휴지로 항문을 막아주고 나머지 장갑을 벗으세요.';
      if (rm.instr !== 'hold') return '④ 참는 시간을 안내하세요 — 10~15분 참은 뒤 화장실, 대변 본 후 결과 알리기, 방수포 1시간 유지! “바로 화장실”은 −2!';
      return '발침·참기 안내 완료 — [발침·안내 완료 →]를 누르세요.';
    }
    if (step === 'aftercare') {
      var af = S.aft;
      if (!af.measured) return '① 배변 결과를 확인하세요 — 대변의 양·색·양상과 시간을 관찰합니다.';
      if (S.dizzyCase && !af.dizzyDone) return '⚠ “어지러워요” — 이동을 멈추고 즉시 눕혀 낙상 예방·활력징후 확인 후 담당에게 보고하세요!';
      if (!af.clean) return '② 회음부·항문을 앞→뒤로 닦아 세척하고 장갑을 교체하세요 — 뒤→앞은 −2!';
      if (!af.restored) return '③ 이불 덮기·호출벨 제공·커튼 열기로 원상복귀하고, 방수포는 대변 본 후 1시간 유지함을 설명하세요.';
      var n2 = ['gloves', 'tissue', 'pack'].filter(function (k) { return af.waste.sorted[k]; }).length;
      if (n2 < 3) return '④ 폐기물을 알맞은 용기로 끌어다 버리세요(' + n2 + '/3) — 사용한 휴지·장갑·대변 묻은 방수포는 의료폐기물, 주사기 포장·겉포장은 일반!';
      if (!S.hyg3.done) return '⑤ 마무리 손위생을 수행하세요.';
      return '정리 완료 — 다음은 간호기록지.';
    }
    if (step === 'recordstep') return '간호기록지에 관장액 종류·비율·온도·용량, 삽입 방향·깊이, 배변 결과(양·색·양상), 대상자 반응을 기록하세요.';
    return '';
  }
  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="en-cd-in"><span class="en-cd-ring"><i id="en-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="en-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="en-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('en-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('en-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }
  function instRefresh() { if (M && S && !S.complete) M.refs.instTx.textContent = curInstruction(); }

  /* ── 단계별 카드 HTML ── */
  function drugCardHTML() {
    var p = S.patient;
    return '<div class="en-card en-drugcard en-noptr">' +
      '<div class="lb">배출관장 처방 · 대상자</div>' +
      '<div class="nm">' + esc(p.name) + ' <small>' + esc(p.sex) + '/' + esc(p.age) + ' · ' + esc(p.regNo) + ' · ' + esc(p.room) + '</small></div>' +
      '<div class="rx">' + esc(p.dx) + '<br><b>' + esc(rxSummary()) + '</b></div>' +
      '</div>';
  }
  function checkPanelHTML() {
    var c = S.check, p = S.patient;
    function mrow(k, lb, val) {
      return '<button type="button" class="en-wrow' + (c.matched[k] ? ' on' : '') + '" data-act="en-cmatch" data-k="' + k + '"><span><small>' + lb + '</small><br>' + esc(val) + '</span></button>';
    }
    return '<div class="en-verifypanel" id="en-verifypanel">' + drugCardHTML() +
      '<div class="en-card en-wristcard" id="en-wristcard">' +
        '<div class="hd">🪪 대상자 확인 · 입원팔찌 ↔ 처방지</div>' +
        '<div class="en-qrow">' +
          '<button type="button" class="en-qbtn' + (c.openQ === 'open' ? ' on' : '') + '" data-act="en-cq" data-k="open"><small>개방형 질문</small><b>“성함이 어떻게 되세요?”</b></button>' +
          '<button type="button" class="en-qbtn' + (c.openQ === 'closed' ? ' bad' : '') + '" data-act="en-cq" data-k="closed"><small>폐쇄형 질문</small><b>“' + esc(p.name) + ' 님 맞으세요?”</b></button>' +
        '</div>' +
        mrow('name', '성명', p.name + ' ↔ 입원팔찌 ↔ 처방지') +
        mrow('reg', '등록번호', p.regNo + ' ↔ 처방지 ↔ EMR') +
        '<button type="button" class="en-wrow' + (c.explained ? ' on' : '') + '" data-act="en-cexplain"><span><small>배출관장 설명</small><br>목적·절차 · 주입 중 불편감·팽만감은 정상 · 참는 시간(10~15분) · 대변 결과 알리기</span></button>' +
        '<button type="button" class="en-wrow' + (c.curtain ? ' on' : '') + '" data-act="en-curtain"><span><small>프라이버시 보호</small><br>커튼(스크린) 닫기</span></button>' +
      '</div></div>';
  }
  function posCardHTML() {
    var p = S.pos;
    var h = '<div class="en-card en-stepcard en-vitcard en-poscard" id="en-poscard">' +
      '<div class="t">🛏️ 체위 취하기 · 방수포 · 노출 최소화</div>' +
      '<div class="en-vitsub">둔부가 간호사 쪽을 향하는 좌측위(Left Sims\' position) — 왼쪽으로 눕고 오른쪽 무릎은 굽혀 앞으로</div>' +
      '<div class="en-optrow en-row3">' +
        '<button type="button" class="en-optbtn' + (p.posture === 'left' ? ' on' : '') + '" data-act="en-posture" data-k="left"><b>좌측위(Left Sims)</b><small>왼쪽으로 눕고 오른쪽 무릎 굽힘 — 정답</small></button>' +
        '<button type="button" class="en-optbtn' + (p.posture === 'right' ? ' bad' : '') + '" data-act="en-posture" data-k="right"><b>우측위(Right Sims)</b><small>결장 주행과 반대 — 함정 −2</small></button>' +
        '<button type="button" class="en-optbtn' + (p.posture === 'supine' ? ' bad' : '') + '" data-act="en-posture" data-k="supine"><b>앙와위</b><small>똑바로 눕기 — 함정 −2</small></button>' +
      '</div>';
    if (S.bedrid && p.posture === 'left') {
      h += '<div class="en-tuberes bad" style="margin-top:4px;"><span>⚠ 편마비</span><b>편마비 쪽이 아파하고 자세가 무너집니다</b></div>' +
        '<div class="en-optrow">' +
          '<button type="button" class="en-optbtn' + (p.support === 'pillow' ? ' on' : '') + '" data-act="en-pos-support" data-k="pillow"><b>베개로 편마비 쪽을 지지해 편안하게 좌측 심스 자세</b><small>정답</small></button>' +
          '<button type="button" class="en-optbtn' + (p.support === 'arm' ? ' bad' : '') + '" data-act="en-pos-support" data-k="arm"><b>편마비 팔을 깔고 눕힌다</b><small>함정 — 압박·손상 −2</small></button>' +
          '<button type="button" class="en-optbtn' + (p.support === 'supine' ? ' bad' : '') + '" data-act="en-pos-support" data-k="supine"><b>바로 앙와위로 주입한다</b><small>함정 — 좌측 심스 자세가 원칙 −2</small></button>' +
        '</div>';
    }
    h += '<button type="button" class="en-lrow' + (p.drape ? ' on' : '') + '" data-act="en-pos-drape" style="margin-top:4px;"><span>' + (p.drape ? '✓ ' : '') + '① 둔부 밑에 방수포(일회용) 깔기</span></button>' +
      '<button type="button" class="en-lrow' + (p.cover ? ' on' : '') + '" data-act="en-pos-cover"><span>' + (p.cover ? '✓ ' : '') + '② 둔부만 최소로 노출 · 홑이불로 가리고 다리를 움직이지 말라고 설명</span></button>' +
      '<button type="button" class="en-lrow' + (S.check.curtain ? ' on' : '') + '" data-act="en-curtain"><span>' + (S.check.curtain ? '✓ ' : '') + '커튼(스크린) 닫아 프라이버시 보호</span></button>' +
      '<div class="en-note">' + (p.posture === 'left' ? '좌측위 ✓' : '좌측위(Left Sims) 필요') + (p.drape ? ' · 방수포 ✓' : ' · 방수포 필요') + (p.cover ? ' · 노출 최소화 ✓' : ' · 홑이불 정리 필요') + (S.check.curtain ? ' · 커튼 닫힘 ✓' : ' · 커튼 열림(−2)') + '</div>' +
      '</div>';
    return h;
  }
  function tempBoxHTML() {
    var so = S.sol;
    var max = TEMP_IDX_MAX, val = so.temp;
    var pct = clamp(val / max, 0, 1) * 100;
    var zl = TEMP_IDX_LO / max * 100, zh = TEMP_IDX_HI / max * 100;
    var good = val >= TEMP_IDX_LO && val <= TEMP_IDX_HI;
    return '<div class="en-ratebox" id="en-tempbox">' +
      '<div class="en-rateval"><b id="en-tempval">' + tempStr(tempOf(val)) + '</b><small>℃</small><em id="en-temphint">37.7~40.5℃</em></div>' +
      '<div class="en-ratetrack" id="en-temptrack" role="slider" aria-label="관장액 온도" aria-valuemin="30" aria-valuemax="50" aria-valuenow="' + tempOf(val) + '">' +
        '<div class="trk"><span class="zone" style="left:' + zl.toFixed(1) + '%;width:' + (zh - zl).toFixed(1) + '%;"></span></div>' +
        '<button type="button" class="en-rateknob' + (good ? ' good' : '') + '" id="en-tempknob" style="left:' + pct.toFixed(1) + '%;"><span class="lbl">' + tempStr(tempOf(val)) + '</span></button>' +
      '</div>' +
      '<div class="en-ratebtns">' +
        '<button type="button" data-act="en-temp-amt" data-k="-4">−2℃</button>' +
        '<button type="button" data-act="en-temp-amt" data-k="-1">−0.5</button>' +
        '<button type="button" data-act="en-temp-amt" data-k="1">+0.5</button>' +
        '<button type="button" data-act="en-temp-amt" data-k="4">+2℃</button>' +
      '</div></div>';
  }
  function solCardHTML() {
    var so = S.sol;
    var h = '<div class="en-card en-stepcard en-linecard" id="en-solcard">' +
      '<div class="t">🧴 관장액 준비 · 온도·비율</div>' +
      '<div class="en-vitsub">① 관장액 비율 — 글리세린:온수 = 1:1 (총 ' + PRESC_ML + 'mL)</div><div class="en-optrow en-row3">';
    RATIOS.forEach(function (r) {
      var cls = so.ratio === r.k ? (r.k === 'mix11' ? ' on' : ' bad') : '';
      h += '<button type="button" class="en-optbtn' + cls + '" data-act="en-sol-ratio" data-k="' + r.k + '"><b>' + esc(r.n) + '</b><small>' + esc(r.d) + '</small></button>';
    });
    h += '</div>' +
      '<div class="en-vitsub" style="margin-top:4px;">② 온수 온도 — 37.7~40.5℃ (현재 <b id="en-tempnow">' + tempStr(tempOf(so.temp)) + '</b>)</div>' +
      tempBoxHTML() +
      '<button type="button" class="en-lrow' + (so.checked ? ' on' : '') + '" data-act="en-sol-check" style="margin-top:3px;"><span>' + (so.checked ? '✓ ' : '') + '검온계로 온도 확인 (' + tempStr(tempOf(so.temp)) + ')</span></button>' +
      '<div class="en-note">글리세린:온수 = 1:1 · 온수 37.7~40.5℃ — 차가운 관장액은 복부 경련, 뜨거운 관장액(43℃ 이상)은 직장 점막 화상 −2!</div></div>';
    return h;
  }
  function syrCardHTML() {
    var sy = S.syr;
    var h = '<div class="en-card en-stepcard en-linecard" id="en-syrcard">' +
      '<div class="t">💉 1회용 장갑 · 관장액 흡인 · 공기 빼기</div>' +
      '<button type="button" class="en-lrow' + (sy.glove ? ' on' : '') + '" data-act="en-syr-glove"><span>' + (sy.glove ? '✓ ' : '') + '① 1회용 장갑 착용</span></button>' +
      '<button type="button" class="en-lrow' + (sy.poured ? ' on' : '') + '" data-act="en-syr-pour"><span>' + (sy.poured ? '✓ ' : '') + '② 내관을 빼고 앞부분을 막은 채 글리세린 25mL + 온수 25mL 붓기</span></button>' +
      '<button type="button" class="en-cta alt en-cardbtn en-dangerbtn" data-act="en-syr-plunger" style="margin-top:3px;">내관을 꽂은 채로 붓는다</button>' +
      '<button type="button" class="en-lrow' + (sy.plunged ? ' on' : '') + '" data-act="en-syr-plungin"><span>' + (sy.plunged ? '✓ ' : '') + '③ 주사기에 내관을 꽂는다</span></button>' +
      '<button type="button" class="en-lrow' + (sy.air ? ' on' : '') + '" data-act="en-syr-air" style="margin-top:3px;"><span>' + (sy.air ? '✓ ' : '') + '④ 주사기를 세워 공기를 뺀다</span></button>' +
      '<div class="en-note">공기를 빼지 않으면 공기가 장으로 들어가 복부 팽만·가스통·경련을 유발해요 −2!</div></div>';
    return h;
  }
  function catCardHTML() {
    var c = S.cat;
    var opts = [
      { k: 'rectal', n: '직장튜브 14~20Fr', d: '성인 관장용 — 정답' },
      { k: 'cath10', n: '카테터 10Fr', d: '가는 관장 카테터 — 정답' },
      { k: 'foley', n: 'Foley 16Fr(풍선)', d: '풍선 달린 유치도뇨관 — 함정' }
    ];
    var h = '<div class="en-card en-stepcard en-linecard" id="en-catcard">' +
      '<div class="t">🧪 직장관 연결 · 윤활</div>' +
      '<div class="en-vitsub">① 직장관 선택 — 직장튜브 14~20Fr 또는 카테터 10Fr</div><div class="en-optrow en-row3">';
    opts.forEach(function (o) {
      var cls = c.tube === o.k ? (o.k === 'foley' ? ' bad' : ' on') : '';
      h += '<button type="button" class="en-optbtn' + cls + '" data-act="en-cat-tube" data-k="' + o.k + '"><b>' + esc(o.n) + '</b><small>' + esc(o.d) + '</small></button>';
    });
    h += '</div>' +
      '<button type="button" class="en-lrow' + (c.connected ? ' on' : '') + '" data-act="en-cat-connect" style="margin-top:4px;"><span>' + (c.connected ? '✓ ' : '') + '② 주사기에 직장관을 연결하고 공기를 한 번 더 뺀다</span></button>' +
      '<button type="button" class="en-cta alt en-cardbtn en-dangerbtn" data-act="en-cat-vaseline" style="margin-top:3px;">지용성 바셀린으로 윤활한다</button>' +
      '<div class="en-vitsub" style="margin-top:4px;">③ 수용성 윤활제 — 직장관 끝 10~15cm (' + LUB_LO + '~' + LUB_HI + 'cm)</div>' +
      qtyBoxHTML('en-lub', c.lub, LUB_MAX, LUB_LO, LUB_HI, 'cm', '끝 10~15cm', 'en-lub-amt', 1, '윤활제 도포 길이') +
      '<div class="en-note">윤활 누락·과소 −2 · 지용성 바셀린 −2! 직장 점막 손상을 막기 위해 끝 10~15cm 부위에 충분히 바릅니다.</div></div>';
    return h;
  }
  function insCardHTML() {
    var ins = S.ins;
    var h = '<div class="en-card en-stepcard en-linecard" id="en-inscard">' +
      '<div class="t">🧭 직장관 삽입 · 배꼽 방향 ' + INS_LO + '~' + INS_HI + 'cm</div>';
    if (ins.phase === 'resist') {
      h += '<div class="en-tuberes bad"><span>⚠ 저항·통증</span><b>삽입 중 저항감·통증을 호소하며 배를 움츠립니다!</b></div>' +
        '<div class="en-optrow">' +
          '<button type="button" class="en-optbtn" data-act="en-ins-resist" data-k="stop"><b>즉시 중단하고 복부를 사정한 뒤 담당에게 보고 → 부드럽게 재시도</b><small>정답 — 강제 삽입 금지</small></button>' +
          '<button type="button" class="en-optbtn" data-act="en-ins-resist" data-k="push"><b>힘껏 더 밀어 넣는다</b><small>함정 — 직장 점막 손상·천공 −2</small></button>' +
          '<button type="button" class="en-optbtn" data-act="en-ins-resist" data-k="hold"><b>참으라고 하고 계속 민다</b><small>함정 — 손상 위험 −2</small></button>' +
        '</div>';
    } else if (ins.phase === 'c') {
      h += '<div class="en-tuberes ok"><span>삽입 완료</span><b>배꼽 방향 · ' + ins.depth + 'cm 삽입 ✓</b></div>';
    } else {
      h += '<button type="button" class="en-lrow' + (ins.relax ? ' on' : '') + '" data-act="en-ins-relax"><span>' + (ins.relax ? '✓ ' : '') + '① “아~ 숨을 크게 내쉬세요” 이완 안내</span></button>' +
        '<div class="en-vitsub" style="margin-top:4px;">② 직장관 끝 방향</div><div class="en-optrow en-row3">' +
          '<button type="button" class="en-optbtn' + (ins.dir === 'navel' ? ' on' : '') + '" data-act="en-ins-dir" data-k="navel"><b>배꼽 방향</b><small>정답 — 직장 점막 손상 예방</small></button>' +
          '<button type="button" class="en-optbtn' + (ins.dir === 'head' ? ' bad' : '') + '" data-act="en-ins-dir" data-k="head"><b>머리(위) 방향</b><small>함정 — 점막 손상 −2</small></button>' +
          '<button type="button" class="en-optbtn' + (ins.dir === 'down' ? ' bad' : '') + '" data-act="en-ins-dir" data-k="down"><b>아래 방향</b><small>함정 — 잘못된 각도 −2</small></button>' +
        '</div>' +
        '<div class="en-vitsub" style="margin-top:4px;">③ 삽입 깊이 — ' + INS_LO + '~' + INS_HI + 'cm</div>' +
        qtyBoxHTML('en-dep', ins.depth, INS_MAX, INS_LO, INS_HI, 'cm', INS_LO + '~' + INS_HI + ' cm', 'en-dep-amt', 1, '삽입 깊이') +
        '<button type="button" class="en-cta en-cardbtn" data-act="en-ins-go" style="margin-top:4px;width:100%;justify-content:center;">직장관 삽입 →</button>' +
        '<div class="en-note">배꼽 방향으로 5~10cm — 10cm 넘게 삽입하거나 잘못된 방향으로 밀면 −2! 저항·통증 시 즉시 중단·보고!</div>';
    }
    h += '</div>';
    return h;
  }
  function injectCardHTML() {
    var ij = S.inj;
    var pct = Math.round(clamp(ij.vol / PRESC_ML, 0, 1) * 100);
    var h = '<div class="en-card en-stepcard en-linecard" id="en-injcard">' +
      '<div class="t">💧 관장액 천천히 주입 · ' + PRESC_ML + 'mL</div>';
    if (ij.evShown && !ij.evDone) {
      if (ij.evKind === 'vagal') {
        h += '<div class="en-tuberes bad"><span>⚠ 맥박 저하·창백</span><b>맥박 46회/분 · 얼굴이 창백해집니다 — 미주신경 반응!</b></div>' +
          '<div class="en-optrow">' +
            '<button type="button" class="en-optbtn" data-act="en-inj-ev" data-k="stop"><b>주입을 즉시 중단하고 활력징후 확인·담당 의료진을 호출한다</b><small>정답 — 실신·쇼크 예방</small></button>' +
            '<button type="button" class="en-optbtn" data-act="en-inj-ev" data-k="continue"><b>계속 주입하며 냉수로 자극한다</b><small>함정 — 미주신경 반응 악화 −2</small></button>' +
            '<button type="button" class="en-optbtn" data-act="en-inj-ev" data-k="sit"><b>환자를 앉힌다</b><small>함정 — 저혈압·실신 위험 −2</small></button>' +
          '</div>';
      } else {
        h += '<div class="en-tuberes bad"><span>⚠ 심한 복통</span><b>주입 중 갑자기 복통을 호소하며 배를 움츠립니다!</b></div>' +
          '<div class="en-optrow">' +
            '<button type="button" class="en-optbtn" data-act="en-inj-ev" data-k="stop"><b>주입을 즉시 중단하고 활력징후·복부를 사정한 뒤 담당에게 보고한다</b><small>정답 — 천공·경련 위험 신호</small></button>' +
            '<button type="button" class="en-optbtn" data-act="en-inj-ev" data-k="faster"><b>참으라고 하고 더 빨리 주입한다</b><small>함정 — 복통 악화 −2</small></button>' +
            '<button type="button" class="en-optbtn" data-act="en-inj-ev" data-k="double"><b>관장액을 두 배로 넣는다</b><small>함정 — 금기 −2</small></button>' +
          '</div>';
      }
    } else {
      h += '<div class="en-ratebox" id="en-pistbox">' +
        '<div class="en-rateval"><b id="en-pistval">' + ij.vol + '</b><small>mL / ' + PRESC_ML + 'mL</small><em id="en-pisthint">천천히!</em></div>' +
        '<div class="en-ratetrack" id="en-pisttrack" role="slider" aria-label="피스톤 주입량" aria-valuemin="0" aria-valuemax="' + PRESC_ML + '" aria-valuenow="' + ij.vol + '">' +
          '<div class="trk"><span class="zone" style="left:0%;width:100%;"></span></div>' +
          '<button type="button" class="en-rateknob good" id="en-pistknob" style="left:' + pct.toFixed(1) + '%;"><span class="lbl">' + ij.vol + '</span></button>' +
        '</div>' +
        '<div class="en-note" style="margin-top:3px;">피스톤 손잡이를 잡고 <b>천천히</b> 끌어 주입하세요 — 빠르게 밀면 복통·경련 −2!</div>' +
      '</div>' +
      '<button type="button" class="en-lrow' + (ij.comfort ? ' on' : '') + '" data-act="en-inj-comfort" style="margin-top:4px;"><span>' + (ij.comfort ? '✓ ' : '') + '주입 중 불편감·팽만감 확인 — “주입 후 팽만감은 정상이에요” 설명</span></button>';
      if (ij.evDone) h += '<div class="en-note">⚠ 반응 대응 완료 ✓ — 담당에게 보고했고, 상태 확인 후 남은 관장액을 천천히 주입합니다.</div>';
    }
    h += '<div class="en-observing" style="margin-top:4px;"><i></i> 주입량 ' + ij.vol + ' / ' + PRESC_ML + ' mL <b style="display:inline;margin-left:auto;">' + pct + '%</b></div>' +
      '<div class="en-holdbar"><i id="en-injbar" style="width:' + pct + '%;"></i></div>' +
      '<div class="en-note">' + PRESC_ML + 'mL를 천천히 주입합니다. 주입 중 불편감은 있을 수 있고 주입 후 팽만감은 정상임을 설명합니다.</div></div>';
    return h;
  }
  function remCardHTML() {
    var rm = S.rem;
    var h = '<div class="en-card en-stepcard en-linecard" id="en-remcard">' +
      '<div class="t">🧻 직장관 발침 · 참기 안내</div>' +
      '<button type="button" class="en-lrow' + (rm.removed ? ' on' : '') + '" data-act="en-rem-take" data-k="ok"><span>' + (rm.removed ? '✓ ' : '') + '① 휴지로 항문을 막으면서 직장관을 부드럽게 빼낸다</span></button>' +
      '<button type="button" class="en-cta alt en-cardbtn en-dangerbtn" data-act="en-rem-take" data-k="yank" style="margin-top:3px;">세게 잡아당겨 한 번에 뺀다</button>' +
      '<button type="button" class="en-lrow' + (rm.wrapped ? ' on' : '') + '" data-act="en-rem-wrap" style="margin-top:3px;"><span>' + (rm.wrapped ? '✓ ' : '') + '② 직장튜브를 말아 쥐고, 쥔 손의 장갑을 벗어 감싼 후 곡반에 놓는다</span></button>' +
      '<button type="button" class="en-lrow' + (rm.wiped ? ' on' : '') + '" data-act="en-rem-wipe"><span>' + (rm.wiped ? '✓ ' : '') + '③ 휴지로 항문을 막아주고 나머지 장갑을 벗는다</span></button>' +
      '<div class="en-vitsub" style="margin-top:4px;">④ 대상자에게 참는 시간 안내</div><div class="en-optrow">' +
        '<button type="button" class="en-optbtn' + (rm.instr === 'hold' ? ' on' : '') + '" data-act="en-rem-instr" data-k="hold"><b>10~15분 정도 참은 뒤 화장실 · 대변 본 후 결과 알리기 · 방수포 1시간 유지</b><small>정답 — 참는 시간과 결과 보고 설명</small></button>' +
        '<button type="button" class="en-optbtn' + (rm.instr === 'now' ? ' bad' : '') + '" data-act="en-rem-instr" data-k="now"><b>“바로 화장실에 가셔도 됩니다”</b><small>함정 — 관장 효과 떨어짐 −2</small></button>' +
        '<button type="button" class="en-optbtn' + (rm.instr === 'never' ? ' bad' : '') + '" data-act="en-rem-instr" data-k="never"><b>참는 시간은 설명하지 않는다</b><small>함정 — 참기 안내 누락 −2</small></button>' +
      '</div></div>';
    return h;
  }
  function qtyBoxHTML(prefix, val, max, lo, hi, unit, hint, act, stepSmall, label) {
    var pct = clamp(val / max, 0, 1) * 100;
    var zl = lo / max * 100, zh = hi / max * 100;
    var good = val >= lo && val <= hi;
    return '<div class="en-ratebox" id="' + prefix + 'box">' +
      '<div class="en-rateval"><b id="' + prefix + 'val">' + val + '</b><small>' + esc(unit) + '</small><em id="' + prefix + 'hint">' + esc(hint) + '</em></div>' +
      '<div class="en-ratetrack" id="' + prefix + 'track" role="slider" aria-label="' + esc(label) + '" aria-valuemin="0" aria-valuemax="' + max + '" aria-valuenow="' + val + '">' +
        '<div class="trk"><span class="zone" style="left:' + zl.toFixed(1) + '%;width:' + (zh - zl).toFixed(1) + '%;"></span></div>' +
        '<button type="button" class="en-rateknob' + (good ? ' good' : '') + '" id="' + prefix + 'knob" style="left:' + pct.toFixed(1) + '%;"><span class="lbl">' + val + '</span></button>' +
      '</div>' +
      '<div class="en-ratebtns">' +
        (stepSmall > 1 ? '<button type="button" data-act="' + act + '" data-k="-' + stepSmall + '">−' + stepSmall + '</button>' : '') +
        '<button type="button" data-act="' + act + '" data-k="-1">−1</button>' +
        '<button type="button" data-act="' + act + '" data-k="1">+1</button>' +
        (stepSmall > 1 ? '<button type="button" data-act="' + act + '" data-k="' + stepSmall + '">+' + stepSmall + '</button>' : '') +
      '</div></div>';
  }
  function afterCardHTML() {
    var a = S.aft, w = a.waste;
    function rrow(k, ok, tx) {
      return '<div class="en-rrow' + (ok ? ' on' : '') + '"><span><small>' + esc(tx) + '</small></span></div>';
    }
    var h = '<div class="en-card en-aftercard en-endcard" id="en-endcard">' +
      '<div class="t">🧹 배변 확인 · 회음부 세척 · 정리</div>' +
      '<button type="button" class="en-lrow' + (a.measured ? ' on' : '') + '" data-act="en-aft-measure"><span>' + (a.measured ? '✓ ' : '') + '① 배변 결과 확인 — 대변의 양·색·양상 관찰</span></button>';
    if (a.measured) h += '<div class="en-tuberes ok"><span>배변 결과</span><b>' + esc(S.stoolText) + (S.stoolAt ? ' · ' + esc(S.stoolAt) : '') + ' ✓</b></div>';
    if (S.dizzyCase && a.dizzyShown && !a.dizzyDone) {
      h += '<div class="en-tuberes bad"><span>⚠ 어지럼</span><b>“어지러워요” — 화장실 이동을 돕던 중</b></div>' +
        '<div class="en-optrow">' +
          '<button type="button" class="en-optbtn" data-act="en-aft-dizzy" data-k="lie"><b>이동을 멈추고 즉시 눕혀 낙상 예방·활력징후 확인 후 담당에게 보고한다</b><small>정답</small></button>' +
          '<button type="button" class="en-optbtn" data-act="en-aft-dizzy" data-k="walk"><b>빨리 걷도록 더 걷게 한다</b><small>함정 — 실신·낙상 −2</small></button>' +
          '<button type="button" class="en-optbtn" data-act="en-aft-dizzy" data-k="alone"><b>물을 마시게 하고 혼자 두고 나온다</b><small>함정 — 관찰 필요 −2</small></button>' +
        '</div>';
    }
    h += '<button type="button" class="en-lrow' + (a.clean ? ' on' : '') + '" data-act="en-aft-clean" data-k="ok" style="margin-top:3px;"><span>' + (a.clean ? '✓ ' : '') + '② 회음부·항문을 앞→뒤로 닦아 세척하고 장갑을 교체한다</span></button>' +
      '<button type="button" class="en-cta alt en-cardbtn en-dangerbtn" data-act="en-aft-clean" data-k="back" style="margin-top:3px;">뒤→앞으로 닦는다</button>' +
      '<button type="button" class="en-lrow' + (a.restored ? ' on' : '') + '" data-act="en-aft-restore" data-k="ok" style="margin-top:3px;"><span>' + (a.restored ? '✓ ' : '') + '③ 이불 덮기·호출벨 제공·커튼 열기·원상복귀 · 방수포 1시간 유지 설명</span></button>' +
      '<button type="button" class="en-cta alt en-cardbtn en-dangerbtn" data-act="en-aft-restore" data-k="no" style="margin-top:3px;">원상복귀 없이 그대로 둔다</button>' +
      '<div class="en-vitsub" style="margin-top:4px;">④ 폐기물 분리배출 (트레이에서 끌어다 놓기)</div>' +
      rrow('gloves', w.sorted.gloves, '벗은 장갑 → 의료폐기물') +
      rrow('tissue', w.sorted.tissue, '사용한 휴지·대변 묻은 방수포 → 의료폐기물') +
      rrow('pack', w.sorted.pack, '주사기 포장·겉포장 → 일반 폐기물함') +
      rrow('hyg3', S.hyg3.done, '⑤ 마무리 손위생') +
      '<div class="en-note">' + (a.restored ? '프라이버시·체위 원상복귀 ✓ · 호출벨 제공 ✓ · 방수포 1시간 유지 설명 ✓' : '이불 덮기·호출벨 제공·커튼 열기로 원상복귀하세요 — 누락 −2') + '</div></div>';
    return h;
  }
  function recordStepCardHTML() {
    return '<div class="en-card en-stepcard en-recstep" id="en-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="en-vitsub">관장액 종류(글리세린:온수 1:1)·온도·용량, 삽입 방향·깊이, 배변 결과(양·색·양상·시간), 대상자 반응을 기록하세요.</div>' +
      '<button type="button" class="en-cta en-cardbtn" data-act="en-open-record">간호기록지 작성 →</button>' +
      '</div>';
  }
  function hotHTML(x, y, r, label, data, cls) {
    var wPct = (r * 2) / FW * 100, hPct = (r * 2) / FH * 100;
    return '<button type="button" class="en-hot ' + (cls || '') + '" style="left:' + (x / FW * 100).toFixed(2) + '%;top:' + (y / FH * 100).toFixed(2) + '%;width:' + wPct.toFixed(2) + '%;height:' + hPct.toFixed(2) + '%;" ' + data + '><span>' + esc(label) + '</span></button>';
  }
  function tgtHTML(x, y, r, title, sub, data, cls) {
    var wPct = (r * 2) / FW * 100, hPct = (r * 2) / FH * 100;
    return '<button type="button" class="en-tgt ' + (cls || '') + '" style="left:' + (x / FW * 100).toFixed(2) + '%;top:' + (y / FH * 100).toFixed(2) + '%;width:' + wPct.toFixed(2) + '%;height:' + hPct.toFixed(2) + '%;" ' + data + '><span class="en-tgt-ring"></span><span class="en-tgt-lb"><b>' + esc(title) + '</b><em>' + esc(sub) + '</em></span></button>';
  }

  function sceneForStep() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep') return cartScene();
    if (id === 'check' || id === 'position') return simsScene();
    if (id === 'solution' || id === 'syringe' || id === 'catheter') return suppliesScene();
    if (id === 'insert' || id === 'inject') return rectalScene();
    if (id === 'remove' || id === 'recordstep') return holdScene();
    if (id === 'aftercare') return wasteScene();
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
      h += '<div class="en-card en-rxcard" id="en-rxcard">' +
        '<div class="t">📋 배출관장 처방 · <span class="en-rxtp">EN</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.regNo) + '</div>' +
        '<div class="rxsub rxneed">글리세린 · 온수(37.7~40.5℃) · 관장용 주사기(50mL) · 직장튜브(14~20Fr) · 수용성 윤활제 · 방수포 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="en-chip en-countchip">🧺 담은 물품 <b id="en-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[13];
        h += '<div class="en-slot sm" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b></div>';
      });
    } else if (id === 'check') {
      h += checkPanelHTML();
      h += '<div class="en-chip en-bpchip" style="left:auto;right:2%;top:2%;">' + (S.hyg.count > 0 ? '손위생 완료 ✓' : '손위생 필요 — 상단 버튼') + (S.check.curtain ? ' · 커튼 닫힘' : '') + '</div>';
    } else if (id === 'solution') {
      h += solCardHTML();
      var goodT0 = S.sol.temp >= TEMP_IDX_LO && S.sol.temp <= TEMP_IDX_HI;
      h += '<div class="en-chip en-bpchip" style="left:auto;right:2%;top:2%;">' + (S.sol.ratio === 'mix11' ? '1:1 · 50mL ✓' : '비율 선택 필요') + ' · ' + tempStr(tempOf(S.sol.temp)) + (goodT0 ? ' ✓' : ' 범위 밖') + (S.sol.checked ? ' · 검온계 ✓' : '') + '</div>';
    } else if (id === 'position') {
      h += posCardHTML();
      h += '<div class="en-chip en-bpchip" style="left:auto;right:2%;top:2%;">' + (S.pos.posture === 'left' ? '좌측위(Left Sims) ✓' : '체위 확인 필요') + (S.check.curtain ? ' · 커튼 닫힘 ✓' : ' · 커튼 열림!') + '</div>';
    } else if (id === 'syringe') {
      h += syrCardHTML();
      h += '<div class="en-chip en-bpchip" style="left:auto;right:2%;top:2%;">' + (S.syr.glove ? '장갑 ✓ · ' : '장갑 필요 · ') + (S.syr.poured ? '흡인 ✓ · ' : '흡인 전 · ') + (S.syr.air ? '공기 제거 ✓' : '공기 빼기 필요') + '</div>';
    } else if (id === 'catheter') {
      h += catCardHTML();
      h += '<div class="en-chip en-bpchip" style="left:auto;right:2%;top:2%;">' + (S.cat.tube === 'rectal' ? '직장튜브 14~20Fr' : S.cat.tube === 'cath10' ? '카테터 10Fr' : S.cat.tube === 'foley' ? 'Foley(함정)' : '직장관 선택 필요') + ' · 윤활 ' + S.cat.lub + 'cm' + (S.cat.connected ? ' · 연결 ✓' : '') + '</div>';
    } else if (id === 'insert') {
      h += insCardHTML();
      var insChip = S.ins.phase === 'c' ? '삽입 완료 ✓ — 배꼽 방향 ' + S.ins.depth + 'cm' : S.ins.phase === 'resist' ? '⚠ 저항·통증 — 즉시 중단·보고!' : (S.ins.dir === 'navel' ? '배꼽 방향 ✓' : '방향 선택 필요') + ' · ' + S.ins.depth + 'cm';
      h += '<div class="en-chip en-bpchip" style="left:auto;right:2%;top:2%;">' + insChip + '</div>';
    } else if (id === 'inject') {
      h += injectCardHTML();
      var ichip = S.inj.evShown && !S.inj.evDone ? (S.inj.evKind === 'vagal' ? '⚠ 맥박 저하 — 즉시 중단·호출!' : '⚠ 심한 복통 — 즉시 중단·보고!') : '주입 ' + S.inj.vol + ' / ' + PRESC_ML + 'mL';
      h += '<div class="en-chip en-bpchip" style="left:auto;right:2%;top:2%;">' + ichip + '</div>';
    } else if (id === 'remove') {
      h += remCardHTML();
      h += '<div class="en-chip en-bpchip" style="left:auto;right:2%;top:2%;">' + (S.rem.instr === 'hold' ? '참기 10~15분 안내 ✓' : '참기 안내 필요') + (S.rem.removed ? ' · 발침 ✓' : '') + '</div>';
    } else if (id === 'aftercare') {
      var a = S.aft, w = a.waste;
      if (w.sorted.pack) h += '<div class="en-binitem" style="left:20%;top:34%;"><span class="en-bin-ic">' + ic('pack') + '</span></div>';
      if (w.sorted.gloves) h += '<div class="en-binitem" style="left:74%;top:30%;"><span class="en-bin-ic">' + ic('gloves') + '</span></div>';
      if (w.sorted.tissue) h += '<div class="en-binitem" style="left:80%;top:30%;"><span class="en-bin-ic">' + ic('tissue') + '</span></div>';
      h += afterCardHTML();
    } else if (id === 'recordstep') {
      h += recordStepCardHTML();
      h += '<div class="en-chip en-bpchip" style="left:auto;right:2%;top:2%;">배출관장 완료 · ' + esc(S.stoolText.split('·')[0].trim()) + '</div>';
    }
    var __scV = null; try { var __pv = M.refs.ov.querySelector('#en-verifypanel'); if (__pv) __scV = __pv.scrollTop; } catch (ePv) {}
    M.refs.ov.innerHTML = h;
    if (__scV != null) { try { var __pv2 = M.refs.ov.querySelector('#en-verifypanel'); if (__pv2) __pv2.scrollTop = __scV; } catch (ePv2) {} }
  }
  function toolsOf(id) {
    if (id === 'position') return [{ key: 'drape', name: '방수포(일회용)', sub: '둔부 밑에 깔기', kind: 'drape' }];
    if (id === 'aftercare') return [
      { key: 'gloves', name: '벗은 장갑', sub: '의료폐기물(대변 접촉)', kind: 'gloves' },
      { key: 'tissue', name: '사용한 휴지·오염 방수포', sub: '의료폐기물(대변 접촉)', kind: 'tissue' },
      { key: 'pack', name: '주사기 포장·겉포장', sub: '일반 폐기물함', kind: 'pack' }
    ];
    return null;
  }
  function toolDone(key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'position') return key === 'drape' ? !!S.pos.drape : false;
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="en-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else if (toolsOf(id) && toolsOf(id).length) {
      M.refs.tray.classList.remove('hidden'); list.classList.add('single');
      M.refs.trayTitle.textContent = '이번 단계 도구'; M.refs.traySub.textContent = '눌러서 고른 뒤 무대를 누르거나, 그대로 끌어다 놓으세요';
      toolsOf(id).forEach(function (tl) {
        var done = toolDone(tl.key), armed = S.armed === tl.key;
        list.insertAdjacentHTML('beforeend', '<button type="button" class="en-tray-item' + (armed ? ' armed' : '') + (done ? ' sel' : '') + '" data-tool="' + tl.key + '"><span class="tic">' + ic(tl.kind) + '</span><b>' + esc(tl.name) + '</b><small>' + (done ? '완료 ✓' : armed ? '무대를 누르세요' : esc(tl.sub)) + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function checkReady() {
    var c = S.check;
    return S.hyg.count > 0 && c.openQ === 'open' && c.matched.name && c.matched.reg && c.explained && c.curtain;
  }
  function solReady() { var so = S.sol; return so.ratio === 'mix11' && so.checked && so.temp >= TEMP_IDX_LO && so.temp <= TEMP_IDX_HI; }
  function posReady() { var p = S.pos; return S.check.curtain && p.posture === 'left' && p.drape && p.cover && (!S.bedrid || p.support === 'pillow'); }
  function syrReady() { var y = S.syr; return y.glove && y.poured && y.plunged && y.air; }
  function catReady() { var c = S.cat; return !!c.tube && c.tube !== 'foley' && c.connected && c.lub >= LUB_LO && c.lub <= LUB_HI; }
  function insReady() { return !!(S.ins && S.ins.phase === 'c'); }
  function injReady() { return !!(S.inj && S.inj.done); }
  function remReady() { var r = S.rem; return r.removed && r.wrapped && r.wiped && r.instr === 'hold'; }
  function aftReady() { var a = S.aft; return a.measured && a.clean && a.restored && a.waste.done && (!S.dizzyCase || a.dizzyDone) && S.hyg3.done; }
  function paintCta() {
    if (!M) return;
    var i = curStepIdx(), id = STEPS[i].id, h = '';
    if (S.complete) {
      h = '<button type="button" class="en-cta sub" data-act="en-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var ready = S.prep.sel.length >= okN;
      h = '<button type="button" class="en-cta" data-act="en-prep-done"' + (ready ? '' : ' disabled') + '>준비 완료 →</button>';
    } else if (id === 'check') {
      h = '<button type="button" class="en-cta" data-act="en-check-done"' + ((S.hyg.count > 0 && S.check.openQ === 'open' && S.check.matched.name && S.check.matched.reg && S.check.explained) ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'solution') {
      h = '<button type="button" class="en-cta" data-act="en-sol-done"' + (solReady() ? '' : ' disabled') + '>관장액 준비 완료 →</button>';
    } else if (id === 'position') {
      h = '<button type="button" class="en-cta" data-act="en-pos-done">체위 완료 →</button>';
    } else if (id === 'syringe') {
      var sy0 = S.syr;
      h = '<button type="button" class="en-cta" data-act="en-syr-done"' + ((sy0.glove && sy0.poured && sy0.plunged) ? '' : ' disabled') + '>장갑·흡인 완료 →</button>';
    } else if (id === 'catheter') {
      var ct0 = S.cat;
      h = '<button type="button" class="en-cta" data-act="en-cat-done"' + ((ct0.tube && ct0.tube !== 'foley' && ct0.connected) ? '' : ' disabled') + '>직장관 준비 완료 →</button>';
    } else if (id === 'insert') {
      if (S.ins.phase === 'c') h = '<button type="button" class="en-cta sub" data-act="en-ins-to-inj">다음: 관장액 주입 →</button>';
    } else if (id === 'inject') {
      if (injReady()) h = '<button type="button" class="en-cta sub" data-act="en-ins-to-rem">다음: 직장관 발침 →</button>';
    } else if (id === 'remove') {
      h = '<button type="button" class="en-cta" data-act="en-rem-done"' + (remReady() ? '' : ' disabled') + '>발침·안내 완료 →</button>';
    } else if (id === 'aftercare') {
      var a = S.aft;
      var baseOk = a.measured && a.clean && a.restored && a.waste.done && (!S.dizzyCase || a.dizzyDone);
      if (baseOk && !S.hyg3.done) h = '<button type="button" class="en-cta" data-act="en-final-hyg">마무리 손위생</button>';
      else if (baseOk && S.hyg3.done && !S.record.open && !S.done) h = '<button type="button" class="en-cta" data-act="en-open-record">간호기록지 작성 →</button>';
    } else if (id === 'recordstep') {
      h = '<button type="button" class="en-cta" data-act="en-open-record">간호기록지 작성 →</button>';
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
  function setTempUI() {
    var so = S.sol, max = TEMP_IDX_MAX, val = so.temp;
    var tv = $('en-tempval'); if (tv) tv.textContent = tempStr(tempOf(val));
    var tn = $('en-tempnow'); if (tn) tn.textContent = tempStr(tempOf(val));
    var kn = $('en-tempknob'); if (kn) { kn.style.left = (clamp(val / max, 0, 1) * 100).toFixed(1) + '%'; var lbl = kn.querySelector('.lbl'); if (lbl) lbl.textContent = tempStr(tempOf(val)); kn.classList.toggle('good', val >= TEMP_IDX_LO && val <= TEMP_IDX_HI); }
    var tr = $('en-temptrack'); if (tr) tr.setAttribute('aria-valuenow', String(tempOf(val)));
  }
  function setPistUI() {
    var ij = S.inj, pct = clamp(ij.vol / PRESC_ML, 0, 1) * 100;
    var v = $('en-pistval'); if (v) v.textContent = String(ij.vol);
    var kn = $('en-pistknob'); if (kn) { kn.style.left = pct.toFixed(1) + '%'; var lbl = kn.querySelector('.lbl'); if (lbl) lbl.textContent = String(ij.vol); }
    var tr = $('en-pisttrack'); if (tr) tr.setAttribute('aria-valuenow', String(ij.vol));
    var bar = $('en-injbar'); if (bar) bar.style.width = pct.toFixed(1) + '%';
  }
  function updateLive() {
    if (!M || !S || !M.refs.svg) return;
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'solution') setTempUI();
    if (id === 'catheter') setSliderUI('en-lub', S.cat.lub, LUB_MAX, LUB_LO, LUB_HI);
    if (id === 'insert' && S.ins.phase === 'a') setSliderUI('en-dep', S.ins.depth, INS_MAX, INS_LO, INS_HI);
    if (id === 'inject') setPistUI();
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
    var f = document.querySelector('.en-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.en-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('en-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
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
    var h = '<div class="en-cover" id="en-hyg-cover"><div class="en-hygcard">' +
      '<div class="en-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="en-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="en-hyg-body">' +
        '<div class="en-hyg-frame" id="en-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
          '<svg class="en-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="en-hyg-img" id="en-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="en-hyg-ring" id="en-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="en-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="en-hyg-step">' + methodName + '</div><div class="en-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="en-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="en-hyg-cta"><button type="button" data-act="en-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="en-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="en-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="en-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="en-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="en-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="en-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, e = S.emr || {};
    return '<div class="en-emr" id="en-emr"><div class="en-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="en-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="en-emr-sec"><div class="h">대상자</div>' +
        '<div class="en-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="en-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="en-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="en-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="en-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="en-emr-row"><span>알레르기</span><b>' + esc(p.allergy || '없음') + '</b></div>' +
        '<div class="en-emr-row"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div>' +
        '<div class="en-emr-row"><span>활력징후</span><b>BT ' + fmt1(S.vitals.bt) + '℃ · PR ' + S.vitals.hr + ' · RR ' + S.vitals.rr + ' · BP ' + S.vitals.sys + '/' + S.vitals.dia + ' · SpO₂ ' + S.vitals.spo2 + '%</b></div></div>' +
      '<div class="en-emr-sec"><div class="h">배출관장 처방</div>' +
        '<div class="en-emr-rx">' + esc(S.rxText) + '</div>' +
        (e.order ? '<div class="en-emr-row" style="margin-top:4px;"><span>처방</span><b>' + esc(e.order) + '</b></div>' : '') +
        (e.note ? '<div class="en-emr-row"><span>주의</span><b>' + esc(e.note) + '</b></div>' : '') +
        '<div class="en-emr-row"><span>관장액</span><b>글리세린:온수 1:1 (25mL + 25mL, 총 ' + PRESC_ML + 'mL) · 온수 37.7~40.5℃</b></div>' +
        '<div class="en-emr-row"><span>삽입</span><b>직장튜브 14~20Fr(또는 카테터 10Fr) · 배꼽 방향 5~10cm · 천천히 주입</b></div>' +
        '<div class="en-emr-row"><span>원칙</span><b>좌측위(Left Sims) · 커튼 프라이버시 · 10~15분 참기 · 대변 본 후 1시간 방수포 유지</b></div></div>' +
      '</div>';
  }
  function respTextOf() {
    if (S.injKind === 'vagal' && S.inj.evDone) return '관장 중 맥박 저하·창백을 보여 즉시 중단·활력징후 확인 후 담당에게 호출함';
    if (S.injKind === 'pain' && S.inj.evDone) return '관장액 주입 중 복통을 호소함 — 즉시 중단·복부 사정 후 담당에게 보고함';
    if (S.resistCase && S.ins.resistDone) return '삽입 중 저항·통증을 호소함 — 즉시 중단·사정 후 보고, 의료진 지시로 부드럽게 재시도함';
    if (S.dizzyCase && S.aft.dizzyDone) return '관장 후 어지럼을 호소함 — 이동 중단·눕혀 낙상 예방·활력징후 확인 후 보고함';
    return '이상 반응 없음 — 주입 중 팽만감을 호소함 (정상 범위로 안내함)';
  }
  function vitalsLine(v) { return v ? ('BT ' + fmt1(v.bt) + '℃ · PR ' + v.hr + ' · RR ' + v.rr + ' · BP ' + v.sys + '/' + v.dia) : '—'; }
  function recordHTML() {
    var r = S.record, p = S.patient, v = S.vitals;
    var RCHECKS = recordChecks();
    var doneN = r.checks.filter(Boolean).length;
    var tubeName = S.cat.tube === 'cath10' ? '카테터 10Fr' : '직장튜브 14~20Fr';
    var h = '<div class="en-cover" id="en-rec-cover"><div class="en-record">' +
      '<div class="en-rec-hd"><b>🗒 간호기록지 · 배출관장</b><span class="stamp">' + stampText() + '</span><button type="button" class="x" data-act="en-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;color:#24383c;">×</button></div>' +
      '<div class="en-rec-body">' +
        '<div class="en-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="en-rec-cc"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div>' +
        '<div class="en-rec-sec"><div class="lb">배출관장 기록 <em>직접 확인·수행한 내용</em></div><div class="en-rec-grid">' +
          '<div class="en-rec-field"><span>처방 · 목적</span><b>' + esc(rxSummary()) + ' · ' + esc(p.dx) + '</b></div>' +
          '<div class="en-rec-field"><span>관장액 · 비율 · 온도 · 용량</span><b>글리세린:온수 1:1 (25mL + 25mL) · ' + tempStr(tempOf(S.sol.temp)) + ' · ' + PRESC_ML + 'mL</b></div>' +
          '<div class="en-rec-field"><span>삽입 방향 · 깊이 · 직장관</span><b>배꼽 방향 · ' + S.ins.depth + 'cm · ' + tubeName + (S.ins.resistDone ? ' (저항 시 중단·보고 후 재시도)' : '') + '</b></div>' +
          '<div class="en-rec-field"><span>주입</span><b>' + (S.injKind === 'vagal' ? '주입 중 맥박 저하·창백 → 즉시 중단·호출 후 재개' : S.injKind === 'pain' ? '주입 중 복통 → 즉시 중단·사정·보고 후 재개' : '천천히 ' + PRESC_ML + 'mL 주입 완료') + '</b></div>' +
          '<div class="en-rec-field"><span>참기 · 유지 안내</span><b>10~15분 참은 뒤 화장실 · 대변 본 후 결과 알리기 · 방수포 1시간 유지</b></div>' +
          '<div class="en-rec-field"><span>배변 결과(양 · 색 · 양상)</span><b>' + esc(S.stoolText) + (S.stoolAt ? ' · ' + esc(S.stoolAt) : '') + '</b></div>' +
          '<div class="en-rec-field"><span>체위 · 프라이버시</span><b>좌측위(Left Sims) · 방수포 · 커튼 닫음' + (S.aft.restored ? ' · 원상복귀 ✓' : '') + '</b></div>' +
          '<div class="en-rec-field"><span>V/S</span><b>' + esc(vitalsLine(v)) + '</b></div>' +
          '<div class="en-rec-field"><span>대상자 반응</span><b>' + esc(respTextOf()) + '</b></div>' +
          '<div class="en-rec-field"><span>폐기물</span><b>사용한 휴지·장갑·대변 묻은 방수포 → 의료폐기물 · 주사기 포장·겉포장 → 일반 폐기물함</b></div>' +
        '</div></div>' +
        '<div class="en-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RCHECKS.length + '</em></div><div class="en-rec-checks">';
    RCHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="en-rec-check' + (on ? ' on' : '') + '" data-act="en-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="en-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="en-rec-resps">';
    RECORD_RESPS_UI.forEach(function (t) { h += '<button type="button" class="en-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="en-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="en-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="en-rec-note" id="en-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="en-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="en-rec-submit"' + (doneN === RCHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  var RECORD_RESPS_UI = ['이상 반응 없음', '주입 중 팽만감을 호소함 — 정상 범위 안내', '주입 중 복통을 호소함 — 중단·사정 후 보고', '관장 후 어지럼을 호소함 — 눕혀 사정·보고'];
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var h = '<div class="en-cover" id="en-res-cover"><div class="en-result">' +
      '<div class="en-res-top">' +
        '<div class="en-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="en-res-title"><div class="k">핵심기본간호술 4.1판 · 평가항목 11</div><h2>11 배출관장</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="en-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="en-res-body">' +
        '<div class="en-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="en-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="en-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="en-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="en-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="en-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      '<div class="en-res-ft"><button type="button" class="retry" data-act="en-retry">다시 연습하기</button><button type="button" class="exit" data-act="en-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="en-cover en-exitcover" id="en-exitcover"><div class="en-exitcard" role="dialog" aria-modal="true" aria-labelledby="en-exit-title">' +
      '<div class="en-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="en-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="en-exit-actions"><button type="button" class="stay" data-act="en-exit-stay">계속 연습</button><button type="button" class="leave" data-act="en-exit-leave">나가기</button></div>' +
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
    var __hi = M.refs.fx.querySelector('#en-hyg-img');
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
    if (id === 'solution') S.sol = newSol();
    if (id === 'position') S.pos = newPos();
    if (id === 'syringe') S.syr = newSyr();
    if (id === 'catheter') S.cat = newCat();
    if (id === 'insert') S.ins = newIns();
    if (id === 'inject') S.inj = newInj();
    if (id === 'remove') S.rem = newRem();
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(11, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(),
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(11, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__EN2_SESSION = { key: (window.__EN2_SESSION && window.__EN2_SESSION.key) || '11en|practice', S: S };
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
    M.homeBtn = M.root.querySelector('.en-home');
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
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'en-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
  function toolKind(key) { var id = STEPS[curStepIdx()].id, tl = toolsOf(id) || []; for (var k = 0; k < tl.length; k++) if (tl[k].key === key) return tl[k].kind; return 'box'; }
  function toolName(key) { var id = STEPS[curStepIdx()].id, tl = toolsOf(id) || []; for (var k = 0; k < tl.length; k++) if (tl[k].key === key) return tl[k].name; return key; }
  function setSliderFromClient(prefix, max, cy, cx, vertical) {
    var tr = document.getElementById(prefix + 'track'); if (!tr) return;
    var r = tr.getBoundingClientRect();
    var u = vertical ? clamp((r.bottom - cy) / r.height, 0, 1) : clamp((cx - r.left) / r.width, 0, 1);
    var val = Math.round(u * max);
    if (prefix === 'en-lub') S.cat.lub = val;
    else if (prefix === 'en-dep') S.ins.depth = val;
    updateLive(); paintOverlay(); paintCta(); instRefresh();
  }

  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'en-hyg-cover') { closeHyg(); return; }
    if (t.id === 'en-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.en-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.en-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#en-fx')) return;
    if (S.complete && t.closest && t.closest('#en-frame')) return;
    var i = curStepIdx(), id = STEPS[i].id;
    /* ── 트레이 항목 ── */
    var trIt = t.closest && t.closest('.en-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key0 = trIt.getAttribute('data-tool');
      if (key0 === 'item' || !key0) return;
      if (toolDone(key0)) return;
      S.drag = { mode: 'tray', key: key0, x0: e.clientX, y0: e.clientY, moved: false, kind: toolKind(key0) };
      return;
    }
    /* ── 슬라이더 ── */
    if (t.closest && t.closest('#en-lubtrack') && id === 'catheter') { S.drag = { mode: 'lub' }; setSliderFromClient('en-lub', LUB_MAX, e.clientY, e.clientX, false); try { e.preventDefault(); } catch (erA) {} return; }
    if (t.closest && t.closest('#en-deptrack') && id === 'insert' && S.ins.phase === 'a') { S.drag = { mode: 'dep' }; setSliderFromClient('en-dep', INS_MAX, e.clientY, e.clientX, false); try { e.preventDefault(); } catch (e1) {} return; }
    if (t.closest && t.closest('#en-temptrack') && id === 'solution') { S.drag = { mode: 'temp' }; setTempFromClient(e.clientX); try { e.preventDefault(); } catch (erT) {} return; }
    if (t.closest && t.closest('#en-pisttrack') && id === 'inject') { if (S.inj.evShown && !S.inj.evDone) return; if (S.inj.done) return; S.drag = { mode: 'pist' }; S.inj.lastT = performance.now(); S.inj.skipFirst = true; try { e.preventDefault(); } catch (erP) {} return; }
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
    if (d.mode === 'lub') { setSliderFromClient('en-lub', LUB_MAX, e.clientY, e.clientX, false); return; }
    if (d.mode === 'dep') { setSliderFromClient('en-dep', INS_MAX, e.clientY, e.clientX, false); return; }
    if (d.mode === 'temp') { setTempFromClient(e.clientX); return; }
    if (d.mode === 'pist') { setPistFromClient(e.clientX); return; }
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
    if (d.mode === 'lub' || d.mode === 'dep' || d.mode === 'temp' || d.mode === 'pist') { paintOverlay(); paintCta(); instRefresh(); return; }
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
    if (t.id === 'en-rec-note' && S.record) { S.record.note = t.value; return; }
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'en-exitcover' || (tgtC.classList && tgtC.classList.contains('en-cover')))) return;
    }
    if (e.target && e.target.id === 'en-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#en-emr') && !e.target.closest("[data-act='en-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#en-emr') && !e.target.closest("[data-act='en-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var trIt = e.target.closest && e.target.closest('.en-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key = trIt.getAttribute('data-tool');
      if (key === 'item') {
        var idx = Number(trIt.getAttribute('data-i')); var it = S.items[idx]; if (!it) return;
        if (!it.ok) {
          if (S.prep.wrong.indexOf(idx) < 0) {
            S.prep.wrong.push(idx);
            addErr('wrong-item', it.err || ('불필요한 물품: ' + it.name + ' — 배출관장에 필요하지 않아요'), 'prep-' + idx);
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
    if (S.armed && e.target.closest && e.target.closest('#en-frame')) {
      var uv = uvFromClient(e.clientX, e.clientY);
      if (uv) { dropAt(uv, S.armed); return; }
    }
  }
  function setTempFromClient(cx) {
    var tr = $('en-temptrack'); if (!tr) return;
    var r = tr.getBoundingClientRect();
    var u = clamp((cx - r.left) / r.width, 0, 1);
    var idx = Math.round(u * TEMP_IDX_MAX);
    if (idx === S.sol.temp) return;
    S.sol.temp = idx; S.sol.checked = false;
    updateLive(); paintOverlay(); paintCta(); instRefresh();
  }
  function setPistFromClient(cx) {
    var tr = $('en-pisttrack'); if (!tr) return;
    var ij = S.inj; if (!ij || ij.done) return;
    if (ij.evShown && !ij.evDone) return;
    var r = tr.getBoundingClientRect();
    var u = clamp((cx - r.left) / r.width, 0, 1);
    var nv = Math.round(u * PRESC_ML);
    var now = performance.now();
    if (nv <= ij.vol) return;
    var dv = nv - ij.vol;
    var dt = Math.max(8, now - (ij.lastT || now));
    var rate = dv / (dt / 1000);
    var skip = !!ij.skipFirst; ij.skipFirst = false;
    if (!ij.fastErr && ((!skip && (rate > FAST_ML_S || dv >= 8)) || (skip && dv >= 20))) {
      ij.fastErr = true;
      addErr('inj-fast', '관장액을 한 번에 빠르게 주입하면 복통·경련을 유발해요 — 피스톤을 천천히 밀어 주입하세요', 'inj-fast', 2);
    }
    ij.vol = nv; ij.lastT = now; ij.lastV = nv;
    if (S.injKind && !ij.evShown && ij.vol >= 20) {
      ij.evShown = true; ij.evKind = S.injKind; fx('warn');
      toast(S.injKind === 'vagal' ? '⚠ 갑자기 맥박이 46회/분으로 떨어지고 얼굴이 창백해집니다 — 즉시 중단·활력징후·의료진 호출!' : '⚠ 갑자기 배가 심하게 아프다며 배를 움츠립니다 — 즉시 중단·사정·보고!', 'warn');
    }
    updateLive(); paintOverlay(); paintCta(); instRefresh(); maybeFinishInj();
  }
  function maybeFinishInj() {
    if (!S || STEPS[curStepIdx()].id !== 'inject' || S.inj.done) return;
    if (S.inj.vol < PRESC_ML) return;
    if (S.inj.evShown && !S.inj.evDone) return;
    if (!S.inj.comfort) { toast('주입 중 불편감·팽만감 확인 — “팽만감은 정상이에요” 설명을 남겨 주세요', 'info'); return; }
    S.inj.done = true; fx('ok');
    completeStep('관장액 ' + PRESC_ML + 'mL 천천히 주입 완료');
  }
  function handleAct(act, el) {
    var i = curStepIdx(), id = STEPS[i].id;
    if (!act) return;
    if (act === 'en-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'en-exit-stay') { stayInSim(); return; }
    if (act === 'en-exit-leave') { exitToHome(); return; }
    if (act === 'en-count-skip') { skipCountdown(); return; }
    if (act === 'en-retry') { retry(); return; }
    if (act === 'en-exit') { exitToHome(); return; }
    if (act === 'en-hyg') {
      var mode = id === 'aftercare' ? 'final' : 'main';
      openHyg(mode, el ? el.getAttribute('data-m') : 'gel'); return;
    }
    if (act === 'en-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'en-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'en-hyg-close') { closeHyg(); return; }
    if (act === 'en-hyg-start') { hygStart(); return; }
    if (S.complete) return;

    /* ── 1/11 물품 준비 ── */
    if (act === 'en-prep-done') {
      if (id !== 'prep') return;
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      if (S.prep.sel.length < okN) return;
      completeStep('물품 준비 완료'); return;
    }
    /* ── 2/11 손위생·대상자 확인·설명·프라이버시 ── */
    if (act === 'en-cq') {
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
    if (act === 'en-cmatch') {
      if (id !== 'check') return;
      var mk = el.getAttribute('data-k'); S.check.matched[mk] = !S.check.matched[mk]; fx('tap');
      if (S.check.matched[mk]) toast('입원팔찌 ↔ 처방지 ↔ EMR 대조 일치 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-cexplain') {
      if (id !== 'check') return;
      S.check.explained = !S.check.explained; fx('tap');
      if (S.check.explained) toast('배출관장 목적·절차·참는 시간·대변 결과 알리기 안내 설명 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-curtain') {
      if (id !== 'check' && id !== 'position') return;
      S.check.curtain = !S.check.curtain; fx('tap');
      toast(S.check.curtain ? '커튼(스크린)을 닫아 프라이버시를 보호했어요 ✓' : '커튼을 열었어요 — 프라이버시 보호가 필요합니다', S.check.curtain ? 'ok' : 'info');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-check-done') {
      if (id !== 'check') return;
      if (S.hyg.count < 1) { addErr('hygiene', '환자 접촉 전 손위생을 먼저 수행하세요', 'check-hyg', 2); return; }
      if (S.check.openQ !== 'open' || !S.check.matched.name || !S.check.matched.reg || !S.check.explained) { toast('대상자 확인·설명을 완료하세요', 'info'); return; }
      if (!S.check.curtain) { addErr('privacy', '커튼(스크린)을 닫지 않아 프라이버시를 보호하지 못했어요 — 커튼을 닫으세요', 'privacy-check', 2); return; }
      completeStep('손위생·대상자 확인·설명·프라이버시 완료'); return;
    }
    /* ── 3/11 관장액 준비·온도·비율 ── */
    if (act === 'en-sol-ratio') {
      if (id !== 'solution') return;
      var rk = el.getAttribute('data-k');
      if (rk === 'mix11') { S.sol.ratio = 'mix11'; fx('tap'); toast('글리세린 25mL + 온수 25mL = 1:1 (총 ' + PRESC_ML + 'mL) ✓', 'ok'); }
      else if (rk === 'glyonly') { S.sol.ratio = 'glyonly'; addErr('ratio', '글리세린은 온수와 1:1로 희석해야 해요 — 원액만 쓰면 자극이 강해요 (비율 미준수 −2)', 'sol-glyonly', 2); }
      else { S.sol.ratio = 'wateronly'; addErr('ratio', '온수만으로는 배출관장 효과가 없어요 — 글리세린과 온수를 1:1로 섞으세요', 'sol-wateronly', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-temp-amt') {
      if (id !== 'solution') return;
      S.sol.temp = clamp(S.sol.temp + Number(el.getAttribute('data-k')), 0, TEMP_IDX_MAX); S.sol.checked = false; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-sol-check') {
      if (id !== 'solution') return;
      var t0 = S.sol.temp, tv = tempOf(t0);
      if (tv < TEMP_LO) { S.sol.checked = false; addErr('cold', '차가운 관장액(' + tempStr(tv) + ')은 복부 경련·통증을 유발해요 — 온수는 37.7~40.5℃로 준비하세요 (저온 −2)', 'sol-cold', 2); paintOverlay(); return; }
      if (tv > TEMP_HI) { S.sol.checked = false; addErr('hot', '뜨거운 관장액(' + tempStr(tv) + ')은 직장 점막에 화상을 입혀요 — 온수는 37.7~40.5℃(43℃ 이상 금지)! (과온 −2)', 'sol-hot', 2); paintOverlay(); return; }
      S.sol.checked = true; fx('tap');
      toast('검온계 확인 ✓ — ' + tempStr(tv) + ' (적정 37.7~40.5℃)', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-sol-done') {
      if (id !== 'solution' || !solReady()) return;
      completeStep('관장액 준비 완료 — 글리세린:온수 1:1 · ' + tempStr(tempOf(S.sol.temp)) + ' · ' + PRESC_ML + 'mL'); return;
    }
    /* ── 4/11 좌측위(Left Sims)·방수포 ── */
    if (act === 'en-posture') {
      if (id !== 'position') return;
      var pk0 = el.getAttribute('data-k');
      if (pk0 === 'left') { S.pos.posture = 'left'; fx('tap'); toast('좌측위(Left Sims — 왼쪽으로 눕고 오른쪽 무릎 굽힘) ✓', 'ok'); }
      else if (pk0 === 'right') { S.pos.posture = 'right'; addErr('posture', '우측위는 결장의 해부학적 주행과 반대예요 — 좌측위(Left Sims)로 체위를 취하세요 (우측위 −2)', 'pos-right', 2); }
      else { S.pos.posture = 'supine'; addErr('posture', '앙와위는 관장에 적절하지 않아요 — 둔부가 간호사 쪽을 향하는 좌측위(Left Sims)로 체위를 취하세요', 'pos-supine', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-pos-support') {
      if (id !== 'position') return;
      var spk = el.getAttribute('data-k');
      if (spk === 'pillow') { S.pos.support = 'pillow'; fx('tap'); toast('베개로 편마비 쪽을 지지해 편안하게 좌측 심스 자세를 잡았어요 ✓', 'ok'); }
      else if (spk === 'arm') { S.pos.support = 'arm'; addErr('bedrid', '편마비 팔을 깔고 눕히면 압박·통증·손상 위험 — 베개로 편마비 쪽을 지지하세요', 'bedrid-arm', 2); }
      else { S.pos.support = 'supine'; addErr('bedrid', '직장 해부 위치상 좌측 심스 자세가 적절해요 — 앙와위로 주입하면 안 됩니다', 'bedrid-supine', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-pos-drape') {
      if (id !== 'position') return;
      S.pos.drape = !S.pos.drape; fx('tap');
      if (S.pos.drape) toast('둔부 밑에 방수포를 깔았어요 ✓', 'ok');
      paintOverlay(); paintTray(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-pos-cover') {
      if (id !== 'position') return;
      S.pos.cover = !S.pos.cover; fx('tap');
      if (S.pos.cover) toast('둔부만 최소로 노출하고 홑이불로 가렸어요 — 다리를 움직이지 말라고 설명 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-pos-done') {
      if (id !== 'position') return;
      if (!S.check.curtain) { addErr('privacy', '커튼이 열린 채 체위를 취하면 프라이버시가 침해돼요 — 커튼(스크린)을 닫으세요', 'privacy-pos', 2); return; }
      if (S.pos.posture !== 'left') { addErr('posture', '둔부가 간호사 쪽을 향하는 좌측위(Left Sims)로 체위를 취해야 해요', 'posture-wrong', 2); return; }
      if (S.bedrid && S.pos.support !== 'pillow') { toast('베개로 편마비 쪽을 지지해 주세요', 'info'); return; }
      if (!S.pos.drape) { toast('방수포를 둔부 밑에 깔아 주세요', 'info'); return; }
      if (!S.pos.cover) { toast('둔부만 최소로 노출하고 홑이불로 가려 주세요', 'info'); return; }
      completeStep('좌측위(Left Sims)·방수포·노출 최소화 완료'); return;
    }
    /* ── 5/11 1회용 장갑·관장액 흡인·공기 빼기 ── */
    if (act === 'en-syr-glove') {
      if (id !== 'syringe') return;
      S.syr.glove = !S.syr.glove; fx('tap');
      if (S.syr.glove) toast('1회용 장갑 착용 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-syr-pour') {
      if (id !== 'syringe') return;
      if (!S.syr.glove) { toast('먼저 1회용 장갑을 착용하세요', 'info'); return; }
      if (!S.syr.poured) { S.syr.poured = true; fx('pour'); toast('내관을 빼고 앞부분을 막은 채 글리세린 25mL + 온수 25mL를 부었어요 ✓ (1:1)', 'ok'); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-syr-plunger') {
      if (id !== 'syringe') return;
      addErr('plunger', '내관을 꽂은 채로 부으면 관장액이 넘치고 공기가 섞여요 — 내관을 빼고 앞부분을 막은 상태에서 붓습니다', 'syr-plunger', 2);
      return;
    }
    if (act === 'en-syr-plungin') {
      if (id !== 'syringe') return;
      if (!S.syr.poured) { toast('먼저 관장액을 붓고 내관을 꽂으세요', 'info'); return; }
      S.syr.plunged = !S.syr.plunged; fx('tap');
      if (S.syr.plunged) toast('주사기에 내관을 꽂았어요 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-syr-air') {
      if (id !== 'syringe') return;
      if (!S.syr.plunged) { toast('내관을 꽂은 뒤 공기를 빼세요', 'info'); return; }
      S.syr.air = !S.syr.air; fx('tap');
      if (S.syr.air) toast('주사기를 세워 공기를 뺐어요 ✓ — 복부 팽만·가스통 예방', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-syr-done') {
      if (id !== 'syringe') return;
      var sy0 = S.syr;
      if (!(sy0.glove && sy0.poured && sy0.plunged)) return;
      if (!sy0.air) { addErr('air', '주사기 안 공기를 빼지 않으면 공기가 장으로 들어가 복부 팽만·가스통·경련을 유발해요 — 공기를 빼세요 (공기 미제거 −2)', 'syr-air', 2); return; }
      completeStep('1회용 장갑·관장액 ' + PRESC_ML + 'mL 흡인·공기 빼기 완료'); return;
    }
    /* ── 6/11 직장관 연결·윤활 ── */
    if (act === 'en-cat-tube') {
      if (id !== 'catheter') return;
      var tk = el.getAttribute('data-k');
      if (tk === 'rectal') { S.cat.tube = 'rectal'; fx('tap'); toast('직장튜브 14~20Fr 선택 ✓', 'ok'); }
      else if (tk === 'cath10') { S.cat.tube = 'cath10'; fx('tap'); toast('카테터 10Fr 선택 ✓', 'ok'); }
      else { S.cat.tube = 'foley'; addErr('cat-foley', '풍선이 달린 Foley 카테터는 관장에 쓰지 않아요 — 직장튜브(14~20Fr) 또는 카테터(10Fr)를 쓰세요 (Foley −2)', 'cat-foley', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-cat-connect') {
      if (id !== 'catheter') return;
      if (!S.cat.tube || S.cat.tube === 'foley') { toast('직장관을 먼저 선택하세요', 'info'); return; }
      S.cat.connected = !S.cat.connected; fx('tap');
      if (S.cat.connected) toast('주사기에 직장관을 연결하고 공기를 한 번 더 뺐어요 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-cat-vaseline') {
      if (id !== 'catheter') return;
      addErr('vaseline', '지용성 바셀린은 물에 씻기지 않아 직장 점막을 자극하고 감염 위험을 높여요 — 수용성 윤활제를 쓰세요 (바셀린 −2)', 'vaseline', 2);
      return;
    }
    if (act === 'en-lub-amt') {
      if (id !== 'catheter') return;
      S.cat.lub = clamp(S.cat.lub + Number(el.getAttribute('data-k')), 0, LUB_MAX); fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-cat-done') {
      if (id !== 'catheter') return;
      var c0 = S.cat;
      if (!c0.tube || c0.tube === 'foley' || !c0.connected) return;
      if (c0.lub <= 0) { addErr('lub-miss', '윤활제 없이 삽입하면 직장 점막이 손상되고 통증이 심해요 — 직장관 끝 10~15cm에 수용성 윤활제를 바르세요', 'lub-miss', 2); return; }
      if (c0.lub < LUB_LO || c0.lub > LUB_HI) { addErr('lub-amt', '윤활제는 직장관 끝 10~15cm 부위에 발라야 해요 — 현재 ' + c0.lub + 'cm', 'lub-bad', 2); return; }
      var tNm = c0.tube === 'cath10' ? '카테터 10Fr' : '직장튜브 14~20Fr';
      completeStep(tNm + ' 연결·수용성 윤활제 ' + c0.lub + 'cm 도포 완료'); return;
    }
    /* ── 7/11 직장관 삽입(배꼽 방향 5~10cm) ── */
    if (act === 'en-ins-relax') {
      if (id !== 'insert' || S.ins.phase !== 'a') return;
      S.ins.relax = !S.ins.relax; fx('tap');
      if (S.ins.relax) toast('“아~ 숨을 크게 내쉬세요” 이완 안내 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-ins-dir') {
      if (id !== 'insert' || S.ins.phase !== 'a') return;
      var dk0 = el.getAttribute('data-k');
      if (dk0 === 'navel') { S.ins.dir = 'navel'; fx('tap'); toast('직장관 끝을 배꼽 방향으로 향하게 했어요 ✓', 'ok'); }
      else if (dk0 === 'head') { S.ins.dir = 'head'; addErr('ins-dir', '머리(위) 방향으로 밀면 직장 점막에 닿아 손상을 일으켜요 — 배꼽 방향으로 향하게 하세요 (방향 오류 −2)', 'ins-dir-head', 2); }
      else { S.ins.dir = 'down'; addErr('ins-dir', '잘못된 각도 — 직장관 끝은 배꼽 방향으로 향하게 해 5~10cm 삽입하세요 (방향 오류 −2)', 'ins-dir-down', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-dep-amt') {
      if (id !== 'insert' || S.ins.phase !== 'a') return;
      S.ins.depth = clamp(S.ins.depth + Number(el.getAttribute('data-k')), 0, INS_MAX); fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-ins-go') {
      if (id !== 'insert' || S.ins.phase !== 'a') return;
      if (!S.ins.relax) { toast('먼저 “아~ 숨을 크게 내쉬세요”라고 이완을 안내하세요', 'info'); return; }
      if (S.ins.dir !== 'navel') { toast('직장관 끝을 배꼽 방향으로 향하게 하세요', 'info'); return; }
      if (S.ins.depth < INS_LO) { toast('삽입 깊이가 부족해요 — 배꼽 방향 ' + INS_LO + '~' + INS_HI + 'cm로 삽입하세요', 'info'); return; }
      if (S.ins.depth > INS_HI) { addErr('ins-over', '5~10cm 넘게 삽입하면 직장 손상 위험이 있어요 — 배꼽 방향 5~10cm로 맞추세요 (과삽입 −2)', 'ins-over', 2); return; }
      if (S.resistCase && !S.ins.resistDone) {
        S.ins.phase = 'resist'; S.ins.resistShown = true; fx('warn');
        toast('⚠ 삽입 중 저항감·통증을 호소해요 — 힘껏 밀지 말고 즉시 중단·사정·보고하세요', 'warn');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      S.ins.inserted = true; S.ins.phase = 'c'; S.insertTime = stampText();
      completeStep('직장관 삽입 완료 — 배꼽 방향 ' + S.ins.depth + 'cm'); return;
    }
    if (act === 'en-ins-resist') {
      if (id !== 'insert' || S.ins.phase !== 'resist') return;
      var rk2 = el.getAttribute('data-k');
      if (rk2 === 'stop') {
        S.ins.resistDone = true; S.ins.inserted = true; S.ins.phase = 'c'; S.insertTime = stampText(); fx('tap');
        toast('삽입을 즉시 중단하고 복부를 사정한 뒤 담당에게 보고했어요 ✓ — 의료진 지시 하에 부드럽게 재시도', 'ok');
        completeStep('저항 시 중단·보고 후 배꼽 방향 ' + S.ins.depth + 'cm 삽입 완료'); return;
      }
      if (rk2 === 'push') { addErr('resist-push', '저항·통증이 있는데 힘껏 밀면 직장 점막 손상·천공 위험 — 즉시 중단하고 사정·보고하세요', 'resist-push', 2); return; }
      addErr('resist-hold', '저항·통증을 참으라고 하고 계속 밀면 손상 위험 — 즉시 중단·복부 사정·담당에게 보고하세요', 'resist-hold', 2); return;
    }
    if (act === 'en-ins-to-inj') { if (id !== 'insert') return; enterStep(7); return; }
    /* ── 8/11 관장액 천천히 주입 ── */
    if (act === 'en-inj-comfort') {
      if (id !== 'inject') return;
      S.inj.comfort = !S.inj.comfort; fx('tap');
      if (S.inj.comfort) toast('주입 중 불편감·팽만감 확인 — “주입 후 팽만감은 정상이에요” 설명 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); maybeFinishInj(); return;
    }
    if (act === 'en-inj-ev') {
      if (id !== 'inject' || !S.inj.evShown || S.inj.evDone) return;
      var ek = el.getAttribute('data-k');
      if (ek === 'stop') {
        S.inj.evDone = true; fx('tap');
        toast(S.inj.evKind === 'vagal' ? '주입을 즉시 중단하고 활력징후 확인·담당 의료진을 호출했어요 ✓ — 회복 후 지시에 따라 남은 양을 천천히 주입' : '주입을 중단하고 활력징후·복부를 사정한 뒤 담당에게 보고했어요 ✓ — 상태 확인 후 남은 양을 천천히 주입', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (S.inj.evKind === 'vagal') {
        if (ek === 'continue') addErr('vagal-cont', '맥박 저하·창백은 미주신경 반응 — 계속 주입하면 실신·쇼크 위험, 즉시 중단·활력징후 확인·의료진 호출', 'vagal-cont', 2);
        else addErr('vagal-sit', '저혈압·실신 위험 — 눕힌 채로 활력징후를 확인하고 담당 의료진을 호출하세요', 'vagal-sit', 2);
      } else {
        if (ek === 'faster') addErr('pain-faster', '복통을 호소하는데 더 빨리 주입하면 경련·손상 위험 — 즉시 중단·복부 사정·보고하세요', 'pain-faster', 2);
        else addErr('pain-double', '복통 시 관장액을 더 넣는 것은 금기 — 즉시 중단하고 활력징후·복부를 사정·보고하세요', 'pain-double', 2);
      }
      return;
    }
    if (act === 'en-ins-to-rem') { if (id !== 'inject' || !injReady()) return; enterStep(8); return; }
    /* ── 9/11 직장관 발침·참기 안내 ── */
    if (act === 'en-rem-take') {
      if (id !== 'remove') return;
      var tk2 = el.getAttribute('data-k');
      if (tk2 === 'ok') { S.rem.removed = true; fx('tap'); toast('휴지로 항문을 막으면서 직장관을 부드럽게 빼냈어요 ✓', 'ok'); }
      else { addErr('rem-yank', '직장관을 세게 잡아당기면 직장 점막이 손상돼요 — 휴지로 항문을 막으면서 부드럽게 빼냅니다', 'rem-yank', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-rem-wrap') {
      if (id !== 'remove') return;
      if (!S.rem.removed) { toast('먼저 직장관을 빼세요', 'info'); return; }
      S.rem.wrapped = !S.rem.wrapped; fx('tap');
      if (S.rem.wrapped) toast('직장튜브를 말아 쥔 손의 장갑으로 감싸 곡반에 놓았어요 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-rem-wipe') {
      if (id !== 'remove') return;
      if (!S.rem.wrapped) { toast('직장튜브를 감싼 뒤 나머지 장갑을 벗으세요', 'info'); return; }
      S.rem.wiped = !S.rem.wiped; fx('tap');
      if (S.rem.wiped) toast('휴지로 항문을 막아주고 나머지 장갑을 벗었어요 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-rem-instr') {
      if (id !== 'remove') return;
      var ik2 = el.getAttribute('data-k');
      if (ik2 === 'hold') { S.rem.instr = 'hold'; fx('tap'); toast('10~15분 정도 참은 뒤 화장실 · 대변 본 후 결과 알리기 · 방수포 1시간 유지 안내 ✓', 'ok'); }
      else if (ik2 === 'now') { S.rem.instr = 'now'; addErr('hold-now', '“바로 화장실에 가셔도 됩니다”는 잘못된 안내 — 10~15분 정도 참은 뒤 화장실에 가야 관장 효과가 있어요 (참기 안내 오류 −2)', 'hold-now', 2); }
      else { S.rem.instr = 'never'; addErr('hold-none', '참는 시간(10~15분)을 설명하지 않으면 관장 효과가 떨어져요 — 참는 시간과 결과 보고를 설명하세요 (참기 안내 누락 −2)', 'hold-none', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-rem-done') {
      if (id !== 'remove' || !remReady()) return;
      completeStep('직장관 발침·10~15분 참기 안내 완료'); return;
    }
    /* ── 10/11 배변 확인·세척·원상복귀·폐기물 ── */
    if (act === 'en-aft-measure') {
      if (id !== 'aftercare') return;
      if (S.aft.measured) return;
      S.aft.measured = true; S.stoolAt = stampText(); fx('tap');
      toast('배변 결과 확인 ✓ — ' + S.stoolText + ' · ' + S.stoolAt, 'ok');
      if (S.dizzyCase) { S.aft.dizzyShown = true; fx('warn'); toast('⚠ 화장실 이동을 돕던 중 “어지러워요” — 이동을 멈추고 눕혀 낙상 예방·활력징후 확인 후 보고하세요', 'warn'); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-aft-dizzy') {
      if (id !== 'aftercare' || !S.aft.dizzyShown || S.aft.dizzyDone) return;
      var dzk = el.getAttribute('data-k');
      if (dzk === 'lie') { S.aft.dizzyDone = true; fx('tap'); toast('이동을 멈추고 즉시 눕혀 낙상 예방·활력징후 확인 후 담당에게 보고했어요 ✓', 'ok'); }
      else if (dzk === 'walk') addErr('dizzy-walk', '어지럼 시 더 걷게 하면 실신·낙상 위험 — 이동을 멈추고 눕혀 사정·보고하세요', 'dizzy-walk', 2);
      else addErr('dizzy-alone', '혼자 두지 말고 눕혀 낙상 예방·활력징후 확인 후 담당에게 보고하세요', 'dizzy-alone', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-aft-clean') {
      if (id !== 'aftercare') return;
      var ck2 = el.getAttribute('data-k');
      if (ck2 === 'ok') { S.aft.clean = true; fx('tap'); toast('회음부·항문을 앞→뒤로 닦아 세척하고 장갑을 교체했어요 ✓', 'ok'); }
      else addErr('clean-back', '뒤→앞으로 닦으면 항문 쪽 세균이 요도로 옮아요 — 앞→뒤로 닦으세요', 'clean-back', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-aft-restore') {
      if (id !== 'aftercare') return;
      var ark = el.getAttribute('data-k');
      if (ark === 'ok') { S.aft.restored = true; fx('tap'); toast('이불 덮기·호출벨 제공·커튼 열기·원상복귀 · 방수포 1시간 유지 설명 ✓', 'ok'); }
      else addErr('no-restore', '원상복귀 없이 두면 프라이버시·안전 문제 — 이불 덮기·호출벨 제공·커튼 열기를 챙기세요', 'aft-no-restore', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'en-final-hyg') { if (id !== 'aftercare') return; openHyg('final', 'gel'); return; }
    if (act === 'en-open-record') { if (id !== 'aftercare' && id !== 'recordstep') return; fx('tap'); openRecord(); return; }
    if (act === 'en-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'en-rec-check') {
      var ci = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.en-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci] = !S.record.checks[ci]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.en-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'en-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.en-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.en-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'en-rec-submit') {
      var doneN = S.record.checks.filter(Boolean).length;
      if (doneN < recordChecks().length || !S.record.resp) return;
      finish(); return;
    }
  }

  function dropAt(uv, key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'position') {
      if (key !== 'drape') return;
      var inHip = uv.u >= 0.30 && uv.u <= 0.78 && uv.v >= 0.42 && uv.v <= 0.95;
      if (!inHip) { toast('방수포를 대상자 둔부 밑으로 끌어다 놓으세요', 'info'); return; }
      S.pos.drape = true; S.armed = null; fx('drop');
      toast('방수포를 둔부 밑에 깔았어요 ✓', 'ok');
      paintScene(); paintOverlay(); paintTray(); paintCta(); instRefresh();
      return;
    }
    if (id === 'aftercare') {
      var w = S.aft.waste; if (w.sorted[key]) return;
      var inLeft = uv.u < 0.50 && uv.v > 0.12;
      var inRight = uv.u >= 0.50 && uv.u < 0.96 && uv.v > 0.12;
      if (!inLeft && !inRight) { toast('폐기물함 위로 끌어다 놓으세요', 'info'); return; }
      var expectLeft = (key === 'pack');
      if ((expectLeft && inLeft) || (!expectLeft && inRight)) {
        w.sorted[key] = true; S.armed = null; fx('waste');
        toast(toolName(key) + ' → ' + (inLeft ? '일반 폐기물함' : '의료폐기물 전용 용기') + ' ✓', 'ok');
        if (w.sorted.gloves && w.sorted.tissue && w.sorted.pack) {
          w.done = true;
          toast('분리배출 완료 — 마무리 손위생 후 간호기록지를 작성하세요', 'ok');
        }
        paintOverlay(); paintTray(); paintCta(); instRefresh();
      } else {
        addErr('waste', expectLeft ? '주사기 포장·겉포장은 일반 폐기물함에 버리세요' : (key === 'tissue' ? '사용한 휴지·대변 묻은 방수포는 대변 접촉 — 의료폐기물 전용 용기에 버리세요' : '벗은 장갑은 대변 접촉 — 의료폐기물 전용 용기에 버리세요'), 'waste-' + key, 2);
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
    var c = S.check, so = S.sol, p = S.pos, sy = S.syr, ct = S.cat, ins = S.ins, ij = S.inj, rm = S.rem, af = S.aft;
    return {
      engine: 'ensim2', version: VERSION, id: 11, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, vitals: S.vitals, caseId: S.caseId, emr: S.emr, rxText: S.rxText, records: S.record.note,
      resistCase: !!S.resistCase, injKind: S.injKind, painInj: !!S.painInj, vagal: !!S.vagal, bedrid: !!S.bedrid, dizzyCase: !!S.dizzyCase,
      stoolText: S.stoolText, stoolAt: S.stoolAt || '', insertTime: S.insertTime || '',
      prescMl: PRESC_ML, tempLo: TEMP_LO, tempHi: TEMP_HI, insLo: INS_LO, insHi: INS_HI, lubLo: LUB_LO, lubHi: LUB_HI, holdMin: HOLD_MIN, holdMax: HOLD_MAX,
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hyg.count > 0, count: S.hyg.count, open: hyAct.open, phase: hyAct.phase, step: hyAct.step, prog: hyAct.prog, moved: hyAct.moved || 0, need: hyAct.need || 0, method: hyAct.method || S.hyg.method || null, mode: S._hygMode || null },
      hyg3: { done: !!S.hyg3.done },
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { openQ: c.openQ, matched: Object.assign({}, c.matched), explained: !!c.explained, curtain: !!c.curtain, ready: checkReady() },
      sol: { ratio: so.ratio, tempIdx: so.temp, temp: tempOf(so.temp), checked: !!so.checked, ready: solReady() },
      pos: { posture: p.posture, drape: !!p.drape, cover: !!p.cover, support: p.support || '', curtain: !!S.check.curtain, ready: posReady() },
      syr: { glove: !!sy.glove, poured: !!sy.poured, plunged: !!sy.plunged, air: !!sy.air, ready: syrReady() },
      cat: { tube: ct.tube, connected: !!ct.connected, lub: ct.lub, ready: catReady() },
      ins: { relax: !!ins.relax, dir: ins.dir, depth: ins.depth, phase: ins.phase, resistShown: !!ins.resistShown, resistDone: !!ins.resistDone, inserted: !!ins.inserted, ready: insReady() },
      inj: { vol: ij.vol, fastErr: !!ij.fastErr, evShown: !!ij.evShown, evDone: !!ij.evDone, evKind: ij.evKind || '', comfort: !!ij.comfort, done: !!ij.done, ready: injReady() },
      rem: { removed: !!rm.removed, wrapped: !!rm.wrapped, wiped: !!rm.wiped, instr: rm.instr, ready: remReady() },
      aft: { measured: !!af.measured, clean: !!af.clean, restored: !!af.restored, waste: { sorted: Object.assign({}, af.waste.sorted), done: !!af.waste.done }, dizzyShown: !!af.dizzyShown, dizzyDone: !!af.dizzyDone, ready: aftReady() },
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
    S.check = newCheck(); S.sol = newSol(); S.pos = newPos(); S.syr = newSyr(); S.cat = newCat(); S.ins = newIns(); S.inj = newInj(); S.rem = newRem(); S.aft = newAft(); S.record = newRecord();
    S.held = false; S.holdReason = ''; S.insertTime = ''; S.stoolAt = '';
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < 14) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    enterStep(i);
    if (i >= 1) { S.hyg.count = 1; }
    if (i >= 2) { S.hyg.count = 1; S.check = { openQ: 'open', matched: { name: true, reg: true }, explained: true, curtain: true }; }
    if (i >= 3) { S.sol = { ratio: 'mix11', temp: 20, checked: true }; }
    if (i >= 4) { S.pos = { posture: 'left', drape: true, cover: true, support: S.bedrid ? 'pillow' : '' }; }
    if (i >= 5) { S.syr = { glove: true, poured: true, plunged: true, air: true }; }
    if (i >= 6) { S.cat = { tube: 'rectal', connected: true, lub: 12 }; }
    if (i >= 7) { S.ins = { relax: true, dir: 'navel', depth: 7, phase: 'c', resistShown: true, resistDone: !!S.resistCase, inserted: true }; S.insertTime = stampText(); }
    if (i >= 8) { S.inj = { vol: PRESC_ML, fastErr: false, evShown: !!S.injKind, evDone: !!S.injKind, evKind: S.injKind, comfort: true, done: true, lastV: PRESC_ML, lastT: 0 }; }
    if (i >= 9) { S.rem = { removed: true, wrapped: true, wiped: true, instr: 'hold' }; }
    if (i >= 10) { S.aft = { measured: true, clean: true, restored: true, waste: { sorted: { gloves: true, tissue: true, pack: true }, done: true }, dizzyShown: !!S.dizzyCase, dizzyDone: !!S.dizzyCase }; S.hyg3.done = true; if (!S.stoolAt) S.stoolAt = stampText(); }
    paintAll();
  }

  window.NS_ENSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 11; } catch (e) { return true; }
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
        S.check = { openQ: 'open', matched: { name: true, reg: true }, explained: true, curtain: true };
        S.sol = { ratio: 'mix11', temp: 20, checked: true };
        S.pos = { posture: 'left', drape: true, cover: true, support: S.bedrid ? 'pillow' : '' };
        S.syr = { glove: true, poured: true, plunged: true, air: true };
        S.cat = { tube: 'rectal', connected: true, lub: 12 };
        S.ins = { relax: true, dir: 'navel', depth: 7, phase: 'c', resistShown: true, resistDone: !!S.resistCase, inserted: true };
        if (!S.insertTime) S.insertTime = stampText();
        S.inj = { vol: PRESC_ML, fastErr: false, evShown: !!S.injKind, evDone: !!S.injKind, evKind: S.injKind, comfort: true, done: true, lastV: PRESC_ML, lastT: 0 };
        S.rem = { removed: true, wrapped: true, wiped: true, instr: 'hold' };
        S.aft = { measured: true, clean: true, restored: true, waste: { sorted: { gloves: true, tissue: true, pack: true }, done: true }, dizzyShown: !!S.dizzyCase, dizzyDone: !!S.dizzyCase };
        S.hyg3.done = true;
        if (!S.stoolAt) S.stoolAt = stampText();
        S.record = newRecord();
        S.complete = null; S.armed = null; S.drag = null;
        S.stepIdx = 10;
        paintAll();
        openRecord();
      }
    }
  };
})();
