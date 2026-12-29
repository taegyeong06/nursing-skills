/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.58.0 — 19번 기관절개관 관리(Tracheostomy care) 「2D 벡터 황금 엔진」(NS_TRACHSIM) — 직접 조작형 전면 개편
   ─ 01~18번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 멸균 기관절개관 관리 세트·소독된 새 내관·흡인기·흡인 카테터·Ambu bag·산소·멸균 장갑·청결 장갑·멸균 생리식염수·과산화수소수(H₂O₂)·멸균 면봉·소독솜·멸균 4×4 거즈·Y거즈(전용)·파이프클리너·브러쉬·고정끈(새 타이)·가위·보호구(마스크·보안경)·방수포·손소독제·의료폐기물통·간호기록지 + 함정: 일반 거즈를 가위로 잘라 사용·수돗물·알코올 솜)
      → 2) 손위생(6단계 문지름) + 개방형/폐쇄형 질문 핫스팟 + 입원팔찌→처방 대조 드래그 + 설명·처방 확인·호흡 사정·SpO₂·활력징후 핫스팟 + 커프 압력 슬라이더(20~30 cmH₂O)
      → 3) 체위(반좌위) 핫스팟 3(앙와위·트렌델렌버그 −2) · 마스크/보안경 드래그 착용 · 방수포→가슴 드래그 · 드레싱 세트 열기 핫스팟 · H₂O₂ 1컵 + 생리식염수 2컵 종지 드래그(1:2, 1:1·1:3 −2)
      → 4) 청결 장갑 드래그 · 헌 Y거즈→폐기 구역 드래그 · 절개 부위 관찰 핫스팟 · 분비물 확인 핫스팟 (감염 징후 보고 핫스팟/미보고 −2)
      → 5) 멸균 장갑 드래그 · 외관 고정 핫스팟 · 잠금장치 열기 핫스팟 · 내관→세척 종지 드래그 분리 · 분비물 확인 · 흡인 카테터→외관 분비물 흡인 드래그 (외관 안 잡고 당기기 −2)
      → 6) 내관→H₂O₂ 1:2 종지 드래그 · [담가 불리기] 1.5초 홀드(짧은 홀드 리셋) · 세척 구역 문지름(솔질) · 내관→생리식염수 드래그 헹굼 · 마른 거즈→건조 구역 드래그 (수돗물·거품 미헹굼 −2)
      → 7) 세척한 내관→외관 드래그 삽입 · 잠금 “딸깍” 핫스팟 · 당겨 확인 핫스팟 · 호흡·연결 확인 핫스팟 (잠금 누락 −2)
      → 8) 소독솜→절개 부위 드래그 · 안쪽→바깥쪽 문지름(방사 진행, 바깥→안쪽 −2) · 새 소독솜 교체 후 재문지름(재사용 −2) · 마른 거즈 건조 드래그 · 새 Y거즈 드래그 (일반 거즈 절단 −2)
      → 9) 새 고정끈→고정구 드래그(먼저!) · 가위→헌 끈 드래그(헌 끈 먼저 −2) · 손가락→목·끈 사이 드래그 1~2개 여유 확인(3개 이상 헐거움 −2 · 꽉 조임·가위 방향 −2)
      → 10) 사용한 장갑·물품→의료폐기물통 드래그 · 최종 확인 핫스팟 · 케이스별 이상 반응 대응·보고 행 · 우발 발관 대처 핫스팟 3(스토마 막기·기다리기 −2) · 체위·호출벨 핫스팟 · 마무리 손위생(6단계 문지름) (일반 쓰레기통 −2)
      → 11) 간호기록지(주호소 c.c·~을 호소함·본명 0건·내관 상태·분비물 양/색/점도·절개부위 피부·Y거즈/고정끈 교체·SpO₂·대상자 반응·scrollTop 보존) → 성적표
   ─ 모든 선택자 .trach-root 하위 스코프 격리 · html[data-trachsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  var VERSION = '2.58.0';
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var SOAK_HOLD = 1.5;               /* H₂O₂ 1:2 용액에 담가 분비물 불리기 시연 홀드(초) */
  var CUFF_MIN = 10, CUFF_MAX = 40, CUFF_LO = 20, CUFF_HI = 30, CUFF_TARGET = 25; /* 커프 압력 20~30 cmH₂O (적정 25) */
  var SWAB_NEED = 0.80;              /* 소독솜 1개당 안→밖 문지름(방사 진행)량 */
  var BRUSH_NEED = 0.55;             /* 솔질 문지름 커버리지(프레임 폭 대비) */
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'check', tag: '손위생·대상자 확인·호흡 상태 사정' },
    { id: 'setup', tag: '체위(반좌위)·보호구·멸균 영역 세팅' },
    { id: 'remove', tag: '헌 드레싱 제거·절개 부위 관찰' },
    { id: 'inner', tag: '멸균 장갑·외관 고정·내관 분리' },
    { id: 'clean', tag: '내관 세척 (H₂O₂ 1:2 → 헹굼 → 건조)' },
    { id: 'reinsert', tag: '내관 재삽입·잠금 확인' },
    { id: 'stoma', tag: '절개 부위 소독·건조·새 Y거즈' },
    { id: 'tie', tag: '고정끈 교체·여유 확인' },
    { id: 'manage', tag: '이상 반응 대처·폐기물·마무리 손위생' },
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
  /* OSCE 19번 10케이스 — 사이트 osce-data.js 19번 케이스와 분기 일치
     normal=정상 · infection=감염 징후(발적·삼출물) · obstruction=내관 막힘·호흡곤란 · desat=저산소(SpO₂ 급락·서맥)
     bleed=출혈(혈성 분비물) · cuffleak=커프 공기 누출 · agitation=소아 불안·관 당김(우발 발관 위험) */
  var CASE_MAP = {
    'trach-routine':         { branch: 'normal', note: '기관절개관·정기 관리 — 안정·협조' },
    'trach-obstruction':     { branch: 'obstruction', note: '분비물로 내관 막힘 의심 — 호흡곤란·청색증 주의' },
    'trach-stroke-elderly':  { branch: 'infection', note: '고령 뇌졸중 — 절개 부위 발적·누런 삼출물(감염 징후) 주의' },
    'trach-icu-postop':      { branch: 'obstruction', note: '수술 후 중환자실 — 내관 막힘·청색증 주의' },
    'trach-peds':            { branch: 'agitation', note: '소아(보호자 동반) — 울음·고개 움직임으로 우발 발관 위험' },
    'trach-aspiration-care': { branch: 'desat', note: '분비물 흡인 필요 — SpO₂ 저하·서맥 주의' },
    'trach-humidification':  { branch: 'obstruction', note: '점성 객담·가습 부족 — 내관 막힘 주의' },
    'trach-cuff-leak':       { branch: 'cuffleak', note: '커프 공기 누출 — 공기 새는 소리·SpO₂ 저하 주의' },
    'trach-home-education':  { branch: 'normal', note: '퇴원 전 자가관리 교육 — 정상 반응' },
    'trach-bleeding':        { branch: 'bleed', note: '기관 출혈 — 혈성 분비물 주의' }
  };
  var BRANCH_LABEL = { normal: '정상 반응', infection: '감염 징후(발적·삼출물)', obstruction: '내관 막힘·호흡곤란', desat: '저산소(SpO₂ 급락·서맥)', bleed: '출혈(혈성 분비물)', cuffleak: '커프 공기 누출', agitation: '소아 불안·관 당김(우발 발관 위험)' };
  var BRANCH_TEXT = {
    normal: '',
    infection: '절개 부위가 붉어지고 누런 삼출물·악취가 보입니다 — 감염 징후!',
    obstruction: '숨이 차고 흡인 시 카테터가 들어가지 않으며 SpO₂ 86%·청색증 — 내관 막힘!',
    desat: 'SpO₂가 84%로 급락하고 맥박이 느려집니다 — 저산소·미주신경 자극!',
    bleed: '선홍색 혈성 분비물이 다량 나옵니다 — 기관 출혈!',
    cuffleak: '커프 주변에서 “쌕쌕” 공기 새는 소리와 SpO₂ 저하 — 커프 공기 누출!',
    agitation: '아이가 울며 고개를 움직여 관이 당겨집니다 — 우발 발관 위험!'
  };
  var BRANCH_ACT = {
    normal: [],
    infection: [
      ['a1', '절개 부위 발적·삼출물·부종·악취를 사정하고 배양 검사 필요 여부를 확인한다'],
      ['a2', '멸균 생리식염수로 부드럽게 세척·소독하고 멸균 드레싱으로 교환한다'],
      ['a3', '담당 의료진에게 감염 징후(발적·농성 삼출물)를 즉시 보고한다'],
      ['a4', '체온·SpO₂를 재확인하고 시간대별 피부 상태 변화를 기록·인계한다']
    ],
    obstruction: [
      ['a1', '즉시 흡인을 시도하고 내관을 제거해 기도를 확보한다'],
      ['a2', '커프 공기를 감압하고 응급 기관절개 세트·새 내관을 준비한다'],
      ['a3', '담당 의료진을 호출하고 고유량 산소·Ambu bag 환기를 준비한다'],
      ['a4', '발생 시각·SpO₂·청색증·처치·회복 경과를 시간대별로 기록·보고한다']
    ],
    desat: [
      ['a1', '내관 조작·흡인을 즉시 중단한다'],
      ['a2', '100% 산소(Ambu bag·산소 마스크)로 재산소화한다'],
      ['a3', '담당 의료진에게 즉시 보고하고 HR·SpO₂·호흡음을 재확인한다'],
      ['a4', 'SpO₂·의식·청색증 회복을 확인하며 원인(분비물·막힘·커프)을 사정한다']
    ],
    bleed: [
      ['a1', '흡인·자극을 최소화하고 출혈 양·색을 확인한다'],
      ['a2', '100% 산소로 산소화하고 기도 확보를 준비한다'],
      ['a3', '담당 의료진에게 즉시 보고하고 출혈·항응고제 복용 여부를 알린다'],
      ['a4', '혈성 분비물 양상·활력징후·처치 경과를 시간대별로 기록한다']
    ],
    cuffleak: [
      ['a1', '커프 압력을 측정해 20~25 cmH₂O 범위인지 확인한다'],
      ['a2', '관 위치·고정 상태를 확인하고 흡인으로 분비물을 제거한다'],
      ['a3', '산소를 공급하고 담당 의료진에게 공기 누출·SpO₂ 저하를 보고한다'],
      ['a4', '커프 압력·SpO₂·호흡음을 재확인하고 기록한다']
    ],
    agitation: [
      ['a1', '보호자와 함께 아이를 안정시키고 고개를 중립으로 유지하도록 돕는다'],
      ['a2', '관을 한 손으로 단단히 고정해 우발 발관을 예방한다'],
      ['a3', '우발 발관에 대비해 응급 기관절개 세트·Ambu bag을 가까이 준비한다'],
      ['a4', '울음이 진정된 뒤 천천히 시행하고 보호자에게 안정 유도·상태 변화 시 알리도록 교육한다']
    ]
  };
  var PREP_REQ = ['멸균 기관절개관 관리 세트', '소독된 새 내관', '흡인기·흡인 카테터', 'Ambu bag·산소', '멸균 장갑', '청결 장갑', '멸균 생리식염수', '과산화수소수(H₂O₂)', '멸균 면봉·소독솜', '멸균 4×4 거즈', 'Y거즈(전용)', '파이프클리너·브러쉬', '고정끈(새 타이)', '가위', '보호구(마스크·보안경)', '방수포', '손소독제', '의료폐기물통', '간호기록지'];
  var PREP_TRAPS = [
    ['일반 거즈를 가위로 잘라 사용', '일반 거즈를 가위로 잘라 Y자로 만들어 쓰면 보풀·실밥이 기도로 흡인될 수 있습니다 — 반드시 전용 Y거즈를 사용합니다 (−2)'],
    ['수돗물', '수돗물은 세균·불순물이 있어 내관 세척·헹굼에 사용하지 않습니다 — 반드시 멸균 생리식염수를 사용합니다 (−2)'],
    ['알코올 솜', '알코올 솜은 절개 부위 점막·피부를 자극하고 건조·손상시킵니다 — 멸균 생리식염수에 적신 소독솜으로 소독합니다 (−2)']
  ];
  /* 카트 위에 담은 물품이 놓이는 자리 (3줄: 7 + 6 + 6 = 19) */
  var PREP_SLOTS = [
    [0.220, 0.245], [0.313, 0.245], [0.407, 0.245], [0.500, 0.245], [0.593, 0.245], [0.687, 0.245], [0.780, 0.245],
    [0.240, 0.470], [0.345, 0.470], [0.450, 0.470], [0.555, 0.470], [0.660, 0.470], [0.765, 0.470],
    [0.240, 0.690], [0.345, 0.690], [0.450, 0.690], [0.555, 0.690], [0.660, 0.690], [0.765, 0.690]
  ];

  /* ── v2.58.0 직접 조작형 상수 · 좌표(POS) ──────────────────────────────
     화면 좌표는 모두 무대(990×605) 기준 0~1 비율. 장면별 일러스트 위에
     핫스팟(.trach-dhot)·드래그 아이템(.trach-ditem)·드롭존(.trach-dzone)·문지름 구역(.trach-scrubzone)을 배치한다.
     카드(.trach-icard)가 왼쪽 30%를 차지하므로 모든 부유 요소는 x ≥ 0.39에 둔다. */
  var POS = {
    /* 2/11 check — trach_inner_cannula */
    askOpen: { x: 0.40, y: 0.10 }, askClosed: { x: 0.52, y: 0.10 },
    ckExplain: { x: 0.76, y: 0.10 }, ckRx: { x: 0.88, y: 0.10 },
    ckBreath: { x: 0.40, y: 0.30 }, ckVitals: { x: 0.76, y: 0.32 }, ckSpo2: { x: 0.88, y: 0.32 },
    bandItem: { x: 0.42, y: 0.60 },
    rxZone: { x: 0.42, y: 0.84, rx: 0.07, ry: 0.08 },
    /* 3/11 setup — trach_inner_cannula */
    posFowler: { x: 0.40, y: 0.10 }, posSupine: { x: 0.52, y: 0.10 }, posTrend: { x: 0.625, y: 0.34 },   /* v2.58.0 — 트렌델렌버그 버블을 마스크 존(58~68% × 0.5~12.5%)에서 분리해 아래·간호사 몸쪽으로 */
    maskItem: { x: 0.86, y: 0.10 }, goggleItem: { x: 0.86, y: 0.30 },
    maskZone: { x: 0.63, y: 0.065, rx: 0.05, ry: 0.06 }, goggleZone: { x: 0.75, y: 0.065, rx: 0.05, ry: 0.06 },
    drapeItem: { x: 0.40, y: 0.44 },
    drapeZone: { x: 0.42, y: 0.62, rx: 0.06, ry: 0.07 },
    openHot: { x: 0.74, y: 0.44 },
    h2o2Item: { x: 0.86, y: 0.60 }, nsItem: { x: 0.86, y: 0.80 },
    cupZone: { x: 0.715, y: 0.695, rx: 0.055, ry: 0.075 },
    /* 4/11 remove — trach_stoma_care */
    cleanGloveItem: { x: 0.86, y: 0.10 },
    handZone: { x: 0.58, y: 0.44, rx: 0.07, ry: 0.10 },
    oldGauzeItem: { x: 0.40, y: 0.51 },
    wasteZone: { x: 0.50, y: 0.90, rx: 0.06, ry: 0.07 },
    observeHot: { x: 0.40, y: 0.51 }, secretionHot: { x: 0.54, y: 0.51 },
    reportHot: { x: 0.74, y: 0.30 }, removeTrapHot: { x: 0.86, y: 0.30 },
    /* 5/11 inner — trach_inner_cannula */
    sterGloveItem: { x: 0.86, y: 0.10 }, innerPullTrap: { x: 0.74, y: 0.10 },
    holdHot: { x: 0.39, y: 0.44 }, lockHot: { x: 0.51, y: 0.44 },
    innerItem: { x: 0.66, y: 0.60 },
    innerCupZone: { x: 0.715, y: 0.695, rx: 0.055, ry: 0.075 },
    innerObserveHot: { x: 0.40, y: 0.30 }, suctionItem: { x: 0.86, y: 0.30 },
    suctionZone: { x: 0.42, y: 0.52, rx: 0.055, ry: 0.07 },
    /* 6/11 clean — trach_inner_cannula */
    cleanInnerItem: { x: 0.86, y: 0.10 }, tapTrapHot: { x: 0.74, y: 0.10 }, foamTrapHot: { x: 0.62, y: 0.10 },
    soakZone: { x: 0.715, y: 0.695, rx: 0.055, ry: 0.075 },
    brushZone: { x: 0.82, y: 0.66, rx: 0.07, ry: 0.085 },
    salineZone: { x: 0.915, y: 0.60, rx: 0.05, ry: 0.065 },
    dryGauzeItem: { x: 0.86, y: 0.30 },
    dryZone: { x: 0.83, y: 0.75, rx: 0.06, ry: 0.07 },
    /* 7/11 reinsert — trach_inner_cannula */
    reinItem: { x: 0.86, y: 0.10 }, trachZone: { x: 0.38, y: 0.51, rx: 0.06, ry: 0.075 },
    reinLockHot: { x: 0.51, y: 0.44 }, reinTrapHot: { x: 0.88, y: 0.30 },
    reinTugHot: { x: 0.66, y: 0.44 }, reinAssessHot: { x: 0.80, y: 0.30 },
    /* 8/11 stoma — trach_stoma_care */
    swabItem: { x: 0.68, y: 0.87 }, dryGauze2Item: { x: 0.88, y: 0.87 }, newYgauzeItem: { x: 0.57, y: 0.87 },
    stomaZone: { x: 0.37, y: 0.51, rx: 0.11, ry: 0.16 },
    stomaCutTrap: { x: 0.80, y: 0.10 },
    /* 9/11 tie — trach_tie_check */
    newTieItem: { x: 0.40, y: 0.10 }, scissorsItem: { x: 0.52, y: 0.10 },
    tieZone: { x: 0.55, y: 0.54, rx: 0.06, ry: 0.075 },
    tieFingerItem: { x: 0.81, y: 0.69 },
    tieScissorTrap: { x: 0.65, y: 0.30 }, tieTightTrap: { x: 0.78, y: 0.30 },
    /* 10/11 manage — trach_inner_cannula */
    decannOk: { x: 0.68, y: 0.09 }, decannBlock: { x: 0.86, y: 0.10 }, decannWait: { x: 0.86, y: 0.27 },
    monitorHot: { x: 0.40, y: 0.30 }, usedGloveItem: { x: 0.52, y: 0.30 }, usedKitItem: { x: 0.64, y: 0.30 },
    manageWasteZone: { x: 0.90, y: 0.90, rx: 0.055, ry: 0.07 },
    positionHot: { x: 0.88, y: 0.46 },
    wasteTrapHot: { x: 0.64, y: 0.80 }, mgNoReportTrap: { x: 0.52, y: 0.80 }
  };

  /* ── SVG 아이콘 (48×48, 통일 외곽선) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'trachset': return '<svg viewBox="0 0 48 48"><rect x="5" y="22" width="38" height="17" rx="4" ' + f('#eaf6ff') + o + '/><circle cx="14" cy="18" r="5.5" ' + f('#ffffff') + o + '/><circle cx="24" cy="18" r="5.5" ' + f('#e3f0fb') + o + '/><circle cx="34" cy="18" r="5.5" ' + f('#ffffff') + o + '/><path d="M10 30 h20 M10 35 h13" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'innercannula': return '<svg viewBox="0 0 48 48"><path d="M8 20 C14 20 16 30 24 33 C31 35 37 32 41 26" fill="none" ' + o + '/><path d="M10 16 h14 a3 3 0 0 1 0 6 h-14 a3 3 0 0 1 0 -6 z" ' + f('#cfe5f8') + o + '/><circle cx="41" cy="25" r="4" ' + f('#9fd0f5') + o + '/><path d="M20 16 v-4 M14 16 v-4" fill="none" ' + o + '/></svg>';
      case 'suction': return '<svg viewBox="0 0 48 48"><rect x="7" y="10" width="18" height="17" rx="4" ' + f('#ffffff') + o + '/><circle cx="16" cy="18" r="5.2" ' + f('#eaf6ff') + o + '/><path d="M16 18 l3 -3" stroke="#d8435f" stroke-width="2.2" stroke-linecap="round"/><rect x="11" y="29" width="17" height="11" rx="3" ' + f('#cfe5f8') + o + '/><path d="M26 18 h5 v9" fill="none" ' + o + '/><path d="M31 27 C40 30 42 36 34 40" fill="none" ' + o + '/><circle cx="33" cy="41" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'ambu': return '<svg viewBox="0 0 48 48"><ellipse cx="22" cy="21" rx="11" ry="13" ' + f('#cfe5f8') + o + '/><path d="M22 34 v5" fill="none" ' + o + '/><rect x="17" y="39" width="10" height="5" rx="2" ' + f('#ffffff') + o + '/><path d="M14 17 C18 14 26 14 30 17" fill="none" stroke="#7fa3c2" stroke-width="2"/><circle cx="36" cy="20" r="4" ' + f('#9fd0f5') + o + '/><path d="M36 24 v9" fill="none" ' + o + '/></svg>';
      case 'gloves': return '<svg viewBox="0 0 48 48"><path d="M15 42 V22 a3 3 0 0 1 6 0 v-8 a3 3 0 0 1 6 0 v6 a3 3 0 0 1 6 0 v12 a8 8 0 0 1 -8 10 z" ' + f('#ffffff') + o + '/><path d="M15 30 h18" stroke="#bcd4e6" stroke-width="2"/><path d="M21 22 v-8 M27 20 v-6" fill="none" ' + o + '/></svg>';
      case 'cleangloves': return '<svg viewBox="0 0 48 48"><path d="M14 42 V22 a3 3 0 0 1 6 0 v-8 a3 3 0 0 1 6 0 v6 a3 3 0 0 1 6 0 v12 a8 8 0 0 1 -8 10 z" ' + f('#e6f1fa') + o + '/><path d="M14 30 h19" stroke="#7fa3c2" stroke-width="2" stroke-dasharray="2 3"/><path d="M20 22 v-8 M26 20 v-6" fill="none" ' + o + '/></svg>';
      case 'saline': return '<svg viewBox="0 0 48 48"><rect x="13" y="12" width="22" height="29" rx="5" ' + f('#e3f0fb') + o + '/><rect x="19" y="6" width="10" height="7" rx="2" ' + f('#c9d6e2') + o + '/><path d="M18 27 h12 M24 21 v12" stroke="#5ea8e8" stroke-width="2.6" stroke-linecap="round"/><path d="M14 33 h20" stroke="#9fd0f5" stroke-width="2"/></svg>';
      case 'h2o2': return '<svg viewBox="0 0 48 48"><rect x="13" y="13" width="22" height="28" rx="5" ' + f('#d9c2a4') + o + '/><rect x="19" y="7" width="10" height="7" rx="2" ' + f('#b79d7f') + o + '/><path d="M17 24 h14" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/><circle cx="22" cy="31" r="2.4" fill="#ffffff"/><circle cx="28" cy="34" r="1.8" fill="#ffffff"/><circle cx="26" cy="28" r="1.5" fill="#ffffff"/></svg>';
      case 'swab': return '<svg viewBox="0 0 48 48"><path d="M9 39 L31 17" stroke="' + OUT + '" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M9 39 L31 17" stroke="#dbe8f1" stroke-width="3.4" stroke-linecap="round" fill="none"/><ellipse cx="35" cy="13" rx="6.5" ry="5" transform="rotate(-45 35 13)" ' + f('#ffffff') + o + '/></svg>';
      case 'gauze': return '<svg viewBox="0 0 48 48"><rect x="8" y="10" width="32" height="28" rx="4" ' + f('#ffffff') + o + '/><path d="M14 16 h20 M14 22 h20 M14 28 h20 M14 33 h20" stroke="#b9d2e6" stroke-width="1.8" stroke-linecap="round"/><path d="M8 19 h32 M8 27 h32" stroke="#dbe8f1" stroke-width="1.6"/></svg>';
      case 'ygauze': return '<svg viewBox="0 0 48 48"><rect x="8" y="10" width="32" height="28" rx="4" ' + f('#ffffff') + o + '/><path d="M24 10 v8 M24 18 C20 23 24 30 24 38" fill="none" stroke="#7fa3c2" stroke-width="2.4" stroke-linecap="round"/><path d="M14 16 h6 M28 16 h6 M14 28 h10 M28 28 h6" stroke="#b9d2e6" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'brush': return '<svg viewBox="0 0 48 48"><path d="M8 38 C14 26 28 18 40 12" fill="none" ' + o + '/><path d="M8 38 C16 34 22 36 26 40" fill="none" stroke="#5ea8e8" stroke-width="2.4" stroke-linecap="round"/><path d="M30 16 l4 -3 M34 20 l4 -3 M26 13 l3 -4" stroke="' + OUT + '" stroke-width="2.2" stroke-linecap="round"/><circle cx="9" cy="38" r="3.2" ' + f('#9fd0f5') + o + '/></svg>';
      case 'tie': return '<svg viewBox="0 0 48 48"><path d="M5 24 C10 12 38 12 43 24 C38 36 10 36 5 24 Z" fill="none" ' + o + '/><rect x="17" y="19" width="14" height="10" rx="3" ' + f('#cfe5f8') + o + '/><path d="M21 24 h6" stroke="#2f79bf" stroke-width="2.2" stroke-linecap="round"/><path d="M42 22 l4 -2 v8 l-4 -2" ' + f('#9fd0f5') + o + '/></svg>';
      case 'scissors': return '<svg viewBox="0 0 48 48"><circle cx="12" cy="34" r="5.4" fill="none" ' + o + '/><circle cx="12" cy="15" r="5.4" fill="none" ' + o + '/><path d="M16 31 L40 12 M16 18 L40 38" fill="none" ' + o + '/><circle cx="24" cy="25" r="1.8" fill="' + OUT + '"/></svg>';
      case 'ppe': return '<svg viewBox="0 0 48 48"><path d="M10 22 a14 14 0 0 1 28 0 v8 a5 5 0 0 1 -5 5 h-18 a5 5 0 0 1 -5 -5 z" ' + f('#ffffff') + o + '/><rect x="14" y="21" width="9" height="6" rx="2.4" ' + f('#9fd0f5') + o + '/><rect x="25" y="21" width="9" height="6" rx="2.4" ' + f('#9fd0f5') + o + '/><path d="M10 31 c-4 0 -6 2 -6 5 M38 31 c4 0 6 2 6 5" fill="none" ' + o + '/></svg>';
      case 'drape': return '<svg viewBox="0 0 48 48"><path d="M7 14 h34 v20 a4 4 0 0 1 -4 4 h-26 a4 4 0 0 1 -4 -4 z" ' + f('#cfe5f8') + o + '/><path d="M12 20 h24 M12 26 h24 M12 32 h16" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/><path d="M7 14 c6 -5 28 -5 34 0" fill="none" ' + o + '/></svg>';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="17" y="18" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="23" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 18 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'wastebin': return '<svg viewBox="0 0 48 48"><path d="M13 16 h22 l-2 24 a4 4 0 0 1 -4 3 h-10 a4 4 0 0 1 -4 -3 z" ' + f('#ffe9ec') + o + '/><path d="M10 16 h28 M19 13 v-4 h10 v4" fill="none" ' + o + '/><path d="M20 22 v14 M28 22 v14" stroke="#d8435f" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'tap': return '<svg viewBox="0 0 48 48"><path d="M8 17 h22 a5 5 0 0 1 0 10 h-4" fill="none" ' + o + '/><path d="M26 27 v6" fill="none" ' + o + '/><rect x="16" y="33" width="20" height="9" rx="3" ' + f('#dcefff') + o + '/><path d="M28 9 v3 M22 11 l2 2 M34 11 l-2 2" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'gauzecut': return '<svg viewBox="0 0 48 48"><rect x="6" y="12" width="26" height="22" rx="3" ' + f('#ffffff') + o + '/><path d="M6 20 h26 M6 27 h26" stroke="#b9d2e6" stroke-width="1.8"/><path d="M24 5 L42 43" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/><path d="M24 43 L42 5" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round" opacity=".35"/></svg>';
      case 'alcohol': return '<svg viewBox="0 0 48 48"><rect x="13" y="14" width="22" height="27" rx="5" ' + f('#e8f4f0') + o + '/><rect x="19" y="8" width="10" height="7" rx="2" ' + f('#9fd0c8') + o + '/><path d="M20 30 c4 -6 8 -6 12 0" fill="none" stroke="#12906c" stroke-width="2.4" stroke-linecap="round"/><path d="M13 26 h22" stroke="#12906c" stroke-width="2.2"/></svg>';
      case 'band': return '<svg viewBox="0 0 48 48"><rect x="5" y="17" width="38" height="14" rx="4" ' + f('#e8f6ff') + o + '/><rect x="14" y="21" width="20" height="6" rx="2" ' + f('#cfe5f8') + o + '/><path d="M18 24 h12" stroke="#5ea8e8" stroke-width="2" stroke-linecap="round"/><circle cx="37" cy="24" r="2" fill="#5ea8e8"/></svg>';
      case 'finger': return '<svg viewBox="0 0 48 48"><path d="M18 42 V22 a4 4 0 0 1 8 0 v6 a4 4 0 0 1 8 0 v10 a8 8 0 0 1 -8 8 h-4 a8 8 0 0 1 -8 -8 z" ' + f('#f8d7c2') + o + '/><path d="M26 28 v-8 M22 30 v-4" fill="none" ' + o + '/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    var n = String(name || '');
    if (/거즈.*(자르|절단)|가위로 잘라|잘라 사용/.test(n)) return 'gauzecut';
    if (/알코올/.test(n)) return 'alcohol';
    if (/수돗물/.test(n)) return 'tap';
    if (/Y\s*거즈/.test(n)) return 'ygauze';
    if (/기관절개관 관리 세트|드레싱\s*세트/.test(n)) return 'trachset';
    if (/내관/.test(n)) return 'innercannula';
    if (/흡인기|흡인 카테터/.test(n)) return 'suction';
    if (/Ambu|산소/.test(n)) return 'ambu';
    if (/청결 장갑/.test(n)) return 'cleangloves';
    if (/장갑/.test(n)) return 'gloves';
    if (/과산화수소|H₂O₂|H2O2/.test(n)) return 'h2o2';
    if (/생리식염수/.test(n)) return 'saline';
    if (/면봉|소독솜/.test(n)) return 'swab';
    if (/거즈/.test(n)) return 'gauze';
    if (/파이프|브러쉬|세척솔/.test(n)) return 'brush';
    if (/고정끈|타이/.test(n)) return 'tie';
    if (/가위/.test(n)) return 'scissors';
    if (/마스크|보안경|보호구/.test(n)) return 'ppe';
    if (/방수포/.test(n)) return 'drape';
    if (/손소독/.test(n)) return 'gelbottle';
    if (/폐기물/.test(n)) return 'wastebin';
    if (/기록지/.test(n)) return 'record';
    return 'box';
  }
  /* ── 유틸 ── */
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function mmss(sec) { sec = Math.max(0, Math.floor(sec)); return pad2(Math.floor(sec / 60)) + ':' + pad2(sec % 60); }
  function stampText() { var d = new Date(); return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }

  /* ═══════════════════════════════════════════════════════════════
     상태 · 세션
     ═══════════════════════════════════════════════════════════════ */
  var S = null, M = null;

  function parsePatient(rxText, boot) {
    var t = String(rxText || '');
    var p = { name: '김OO', sex: '남', age: 68, regNo: '20261224', birth: '1958-05-14', room: '호흡기내과 503호', dx: '장기 기관절개관 유치', cc: '목 주위가 축축하고 답답해요… 드레싱을 갈아야 하나요?' };
    var m = /([가-힣A-Za-z]{1,5})\s*\(([남여])\s*\/\s*(\d+)\)/.exec(t);
    if (m) { p.name = m[1]; p.sex = m[2]; p.age = Number(m[3]); p.birth = (2026 - p.age) + '-05-14'; }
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
  function rxSummary() {
    var t = S; if (!t) return '';
    var ord = ''; try { ord = String((t.emr && t.emr.order) || '').trim(); } catch (e) {}
    if (!ord) ord = '내관 교환 · 절개 주변 소독·드레싱 (H₂O₂:생리식염수=1:2)';
    return ord;
  }
  function buildItems() {
    var list = [];
    PREP_REQ.forEach(function (n) { list.push({ i: list.length, name: n, ok: true, icon: kindOf(n), grp: 'req', err: '' }); });
    PREP_TRAPS.forEach(function (x) { list.push({ i: list.length, name: x[0], ok: false, icon: kindOf(x[0]), grp: 'trap', err: x[1] }); });
    return list;
  }
  function nine(x) { return [x, x, x, x, x, x, x, x, x]; }
  function newHyg() { return { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] }; }
  function newHygList() { return { main: newHyg(), fin: newHyg() }; }
  /* v2.58.0 — 직접 조작형 단계 상태 */
  function newCheck() { return { ask: '', askOk: false, wri: false, explain: false, rx: false, breath: false, spo2: false, cuff: CUFF_TARGET, cuffSet: false, cuffOk: false, vitals: false }; }
  function newSetup() { return { pos: '', posOk: false, ppe: { mask: false, goggles: false }, drape: false, open: false, mixH: 0, mixNs: 0, mixOk: false }; }
  function newRemove() { return { glove: false, gauzeOff: false, observe: false, secretion: false, report: false, trap: false }; }
  function newInner() { return { glove: false, hold: false, lock: false, pulled: false, observe: false, suction: false }; }
  function newClean() { return { dipped: false, soakT: 0, soakDone: false, brushed: false, brushProg: 0, brushPx: 0, rinsed: false, dried: false }; }
  function newReinsert() { return { inserted: false, locked: false, tug: false, assessed: false }; }
  function newStoma() { return { swabs: 0, scrubProg: 0, swabDone: false, cleaned: false, dried: false, ygauze: false }; }
  function newTie() { return { newTie: false, oldCut: false, finger: 0, slackOk: false }; }
  function newManage() { return { glove: false, kit: false, monitor: false, position: false, decann: '', decannOk: false, act: {}, trap: false, noreport: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }
  function recordChecks() {
    return [
      '손위생(6단계) 후 개방형 질문과 입원팔찌↔처방 대조로 대상자를 확인하고 목적·절차를 설명한 뒤 호흡 상태·분비물·SpO₂·활력징후·커프 압력(20~30 cmH₂O)을 사정했다',
      '반좌위로 체위를 돕고 마스크·보안경을 착용한 뒤 방수포를 깔고 드레싱 세트를 무균적으로 열어 H₂O₂:생리식염수=1:2 세척액과 생리식염수를 부어 멸균 영역을 세팅했다',
      '청결 장갑으로 헌 Y거즈를 제거하고 절개 부위의 발적·삼출물·부종·악취와 분비물의 양·색·냄새를 관찰했다 (감염 징후 시 담당 의료진에게 보고)',
      '새 멸균 장갑을 끼고 한 손으로 외관을 고정한 채 잠금장치를 열어 내관을 조심스럽게 분리하고 분비물의 양·색·냄새를 확인했다',
      '내관을 H₂O₂:생리식염수=1:2 용액에 담가 분비물을 용해한 뒤 파이프클리너로 닦고, 멸균 생리식염수로 헹궈 마른 멸균 거즈로 물기를 제거·건조했다',
      '세척·건조한 내관을 끝을 잡고 부드럽게 삽입한 뒤 잠금장치를 눌러 “딸깍” 잠금을 확인하고 빠지지 않는지 확인했다',
      '소독솜을 한 번에 한 개씩 새로 사용하며 절개 부위(안쪽)에서 바깥쪽으로 소독하고, 멸균 마른 거즈로 두드려 건조한 뒤 전용 새 Y거즈를 끼웠다',
      '새 고정끈을 먼저 연결·고정한 뒤 가위 끝이 대상자 쪽으로 향하지 않게 헌 끈을 제거하고 목과 끈 사이 손가락 1~2개 여유를 확인했다',
      '케이스별 이상 반응(감염·내관 막힘·저산소·출혈·커프 누출·소아 불안)과 우발 발관에 적절히 대처·보고하고, 의료폐기물통 분리배출·마무리 손위생(6단계)·최종 확인을 시행했다'
    ];
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || 'OO(남/68). 장기 기관절개관 유치 중. 내관 교환과 기관절개 주변 소독·드레싱을 시행하세요.';
    var pt = parsePatient(rxText, boot);
    var caseId = '';
    try { caseId = String((boot && boot.osceCase && boot.osceCase.id) || '').split('|')[0]; } catch (e) {}
    var emr = (boot && boot.osceCase && boot.osceCase.emr) || null;
    var cs = CASE_MAP[caseId] || null;
    var v = (boot && boot.vitals) || null;
    var spo2i = v && Number(v.spo2) ? Math.round(Number(v.spo2)) : 94;
    var hri = v && Number(v.hr) ? Math.round(Number(v.hr)) : 92;
    var rri = v && Number(v.rr) ? Math.round(Number(v.rr)) : 22;
    var sysi = v && Number(v.sys) ? Math.round(Number(v.sys)) : 136;
    var diai = v && Number(v.dia) ? Math.round(Number(v.dia)) : 82;
    var bti = v && Number(v.bt) ? (Math.round(Number(v.bt) * 10) / 10) : 37.4;
    var age = Number(pt.age) || 68;
    var pGroup = age < 18 ? '소아' : '성인';
    var tubeSize = age < 18 ? '4.5 mm' : '7.5 mm';
    var branch = cs ? cs.branch : 'normal';
    var spo2Post, hrPost, rrPost;
    if (branch === 'normal') { spo2Post = Math.min(98, spo2i + 4); if (spo2Post < 95) spo2Post = Math.min(98, spo2i + 6); hrPost = hri; rrPost = Math.max(16, rri - 2); }
    else if (branch === 'infection') { spo2Post = Math.min(95, spo2i); hrPost = hri + 4; rrPost = rri; }
    else if (branch === 'obstruction') { spo2Post = 86; hrPost = hri + 14; rrPost = rri + 6; }
    else if (branch === 'desat') { spo2Post = 84; hrPost = 48; rrPost = rri + 4; }
    else if (branch === 'bleed') { spo2Post = Math.min(94, spo2i); hrPost = hri + 8; rrPost = rri + 2; }
    else if (branch === 'cuffleak') { spo2Post = Math.max(88, spo2i - 4); hrPost = hri + 6; rrPost = rri + 2; }
    else { spo2Post = Math.min(96, spo2i); hrPost = hri + 10; rrPost = rri + 4; }
    var st = {
      id: 19, name: '19 기관절개관 관리(Tracheostomy care)', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 900, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }), stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; }),
      patient: pt, rxText: rxText, emr: emr, caseId: caseId, caseNote: cs ? cs.note : '',
      branch: branch, spo2Init: spo2i, hrInit: hri, rrInit: rri, sysInit: sysi, diaInit: diai, btInit: bti,
      spo2Post: spo2Post, hrPost: hrPost, rrPost: rrPost,
      patientGroup: pGroup, tubeSize: tubeSize, cuffRange: '20~30 cmH₂O',
      items: buildItems(), prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false,
      hygList: newHygList(),
      check: newCheck(), setup: newSetup(), remove: newRemove(), inner: newInner(), clean: newClean(), reinsert: newReinsert(), stoma: newStoma(), tie: newTie(), manage: newManage(), record: newRecord(),
      armed: null, drag: null, hold: null, done: false, result: null, lastStepAt: Date.now(), _once: {}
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
    var d = document.createElement('div'); d.className = 'trach-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.trach-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (assets/trach/*.webp + assets/iv/cart_scene.webp)
     ═══════════════════════════════════════════════════════════════ */
  function trachimg(href, x, y, w, h, fit) {
    return '<image href="assets/trach/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"' + (fit ? ' preserveAspectRatio="xMidYMid meet"' : ' preserveAspectRatio="none"') + '/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function trachSceneImg(file) {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + trachimg(file, 0, 0, 990, 605);
  }
  function svgDefs() {
    return '<defs>' +
      '<linearGradient id="trachCardG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e3f0fb"/><stop offset="1" stop-color="#cfe5f8"/></linearGradient>' +
      '</defs>';
  }
  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }
  function suppliesScene() { return trachSceneImg('trach_supplies.webp'); }
  function innerScene() { return trachSceneImg('trach_inner_cannula.webp'); }
  function stomaScene() { return trachSceneImg('trach_stoma_care.webp'); }
  function tieScene() { return trachSceneImg('trach_tie_check.webp'); }

  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    var HOME_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg>';
    var CHART_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg>';
    return '<div class="trach-root" id="trach-root">' +
      '<header class="trach-top">' +
        '<button type="button" class="trach-home" data-act="trach-home" aria-label="술기 목록으로">' + HOME_IC + '</button>' +
        '<div class="trach-ttl"><small>핵심기본간호술 4.1판 · 평가항목 19</small><b>기관절개관 관리 · H₂O₂ 1:2 · 안→밖 소독 · 고정끈 1~2손가락</b></div>' +
        '<div class="trach-hudsp"></div>' +
        '<div class="trach-hudright">' +
          '<button type="button" class="trach-pill" id="trach-hyg-soap" data-act="trach-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="trach-pill" id="trach-hyg-gel" data-act="trach-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="trach-clock">⏱ <span id="trach-elapsed">00:00</span><em>/ 10:00</em></div>' +
          '<div class="trach-score" id="trach-score">100<small>점</small><em id="trach-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="trach-chartbtn" data-act="trach-emr" aria-label="EMR 전자 의무기록 열기">' + CHART_IC + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="trach-stepbar"><b id="trach-steplabel">1/11 물품 준비</b><button type="button" class="trach-rxchip" id="trach-rxchip" aria-label="현재 처방"></button><div class="trach-prog" id="trach-prog"></div></div>' +
      '<div class="trach-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="trach-inst-tx"></p><div class="trach-ctawrap" id="trach-cta"></div></div>' +
      '<div class="trach-body">' +
        '<main class="trach-stage" id="trach-stage">' +
          '<div class="trach-frame" id="trach-frame">' +
            '<svg class="trach-svg" id="trach-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="trach-ov" id="trach-ov"></div>' +
          '</div>' +
          '<div class="trach-toasts" id="trach-toasts"></div>' +
        '</main>' +
        '<aside class="trach-tray" id="trach-tray">' +
          '<div class="trach-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="trach-traytitle">필요한 물품</span></b><small id="trach-traysub">눌러서 선택하거나 무대로 끌어다 놓으세요</small></div>' +
          '<div class="trach-tray-list" id="trach-tray-list"></div>' +
          '<div class="trach-tray-ind" id="trach-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="trach-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--trach-vh', h + 'px');
      M.root.style.setProperty('--trach-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#trach-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#trach-elapsed'), score: host.querySelector('#trach-score'), delta: host.querySelector('#trach-delta'),
      hygSoap: host.querySelector('#trach-hyg-soap'), hygGel: host.querySelector('#trach-hyg-gel'),
      steplabel: host.querySelector('#trach-steplabel'), prog: host.querySelector('#trach-prog'), instTx: host.querySelector('#trach-inst-tx'),
      stage: host.querySelector('#trach-stage'), frame: host.querySelector('#trach-frame'), svg: host.querySelector('#trach-svg'), ov: host.querySelector('#trach-ov'),
      cta: host.querySelector('#trach-cta'), toasts: host.querySelector('#trach-toasts'), tray: host.querySelector('#trach-tray'), trayList: host.querySelector('#trach-tray-list'),
      trayInd: host.querySelector('#trach-tray-ind'), trayTitle: host.querySelector('#trach-traytitle'), traySub: host.querySelector('#trach-traysub'), fx: host.querySelector('#trach-fx'),
      rxchip: host.querySelector('#trach-rxchip')
    };
    if (isFloatingBarEnv()) M.root.classList.add('trach-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '19trach|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__TRACHSIM_SESSION && window.__TRACHSIM_SESSION.key === sessionKey && window.__TRACHSIM_SESSION.S && !window.__TRACHSIM_SESSION.S.done) {
      S = window.__TRACHSIM_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(19);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__TRACHSIM_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    try { ['trach_supplies.webp', 'trach_inner_cannula.webp', 'trach_stoma_care.webp', 'trach_tie_check.webp'].forEach(function (f) { var im = new Image(); im.src = 'assets/trach/' + f; }); } catch (ePre) {}
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-trachsim', '1');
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
    document.documentElement.removeAttribute('data-trachsim');
    M = null;
    if (!keepSession) { window.__TRACHSIM_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ trachsimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__TRACHSIM_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-trachsim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('trach-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    M.root.style.setProperty('--trach-fw', w + 'px');
    M.root.style.setProperty('--trach-fl', fl + 'px');
    M.root.style.setProperty('--trach-ft', ft + 'px');
    M.root.style.setProperty('--trach-fh', h + 'px');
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
     페인트 (HUD · 단계바 · 안내)
     ═══════════════════════════════════════════════════════════════ */
  function paintAll() {
    paintHud(); paintStepbar(); paintInst(); paintTray(); layoutFrame(); paintScene(); paintOverlay(); paintCta(); updateLive(0); syncModals();
  }
  function hygNeedAt() {
    var id = curStep().id;
    if (id === 'check') return S.hygList.main.count > 0 ? '' : 'main';
    if (id === 'manage') return S.hygList.fin.count > 0 ? '' : 'fin';
    return '';
  }
  function hygDoneAt() {
    var id = curStep().id;
    if (id === 'check') return S.hygList.main.count > 0;
    if (id === 'manage') return S.hygList.fin.count > 0;
    return false;
  }
  function paintHud() {
    if (!M) return;
    var sc = M.refs.score;
    sc.className = 'trach-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="trach-delta"></em>';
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
    var rc = M.refs.rxchip || document.getElementById('trach-rxchip');
    if (rc && S) {
      rc.innerHTML = '처방 · <i class="tp tp-tab">TR</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
      rc.setAttribute('data-mode', 'trach');
    }
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') {
      var okN = S.items.filter(function (x) { return x.ok; }).length;
      return '처방(' + rxSummary() + ')을 확인하세요 — 필요 물품 ' + okN + '개를 눌러 카트에 담으세요. 일반 거즈 가위 절단·수돗물·알코올 솜은 함정 −2!';
    }
    if (step === 'check') {
      var c = S.check;
      if (S.hygList.main.count < 1) return '먼저 손위생을 수행하세요 — 상단 [손소독제] 또는 [물과 비누]를 누르고 파란 원 안을 6단계 문지르기.';
      if (!c.askOk) return '대상자 확인 — 개방형 질문 핫스팟(“성함을 말씀해 주세요”)을 누르세요. 폐쇄형 질문 −2!';
      if (!c.wri) return '입원팔찌 아이템을 처방 대조 구역(점선)으로 끌어다 놓아 성명·등록번호를 대조하세요.';
      if (!c.explain) return '대상자에게 기관절개관 관리의 목적·절차를 설명하는 핫스팟을 누르세요.';
      if (!c.rx) return '처방(Tracheostomy care·내관 교환·주변 소독·드레싱) 확인 핫스팟을 누르세요.';
      if (!c.breath) return '호흡 상태·호흡음·분비물 양상 사정 핫스팟을 누르세요(그르렁거림·가래 끼는 소리).';
      if (!c.spo2) return 'SpO₂ 측정 핫스팟을 누르세요 — 기준값 SpO₂ ' + S.spo2Init + '% 기준 확인.';
      if (!c.vitals) return '활력징후(HR·RR·BP·BT)와 기관절개관 위치·고정 상태 확인 핫스팟을 누르세요.';
      if (!c.cuffOk) return '커프 압력계 슬라이더를 20~30 cmH₂O(적정 25)에 맞춰 커프 압력을 확인하세요 — 현재 ' + c.cuff + ' cmH₂O.';
      return '손위생·대상자 확인·처방 확인·사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'setup') {
      var p = S.setup;
      if (!p.posOk) return '체위 핫스팟 3개 중 이 대상자에게 맞는 체위를 누르세요 — 기관절개관 관리는 반좌위(상체 30~45°). 평평한 앙와위·트렌델렌버그 −2!';
      if (!p.ppe.mask) return '트레이의 [마스크] 아이템을 간호사 얼굴(점선 구역)로 끌어다 착용하세요.';
      if (!p.ppe.goggles) return '트레이의 [보안경] 아이템을 눈(점선 구역)으로 끌어다 착용하세요.';
      if (!p.drape) return '[방수포] 아이템을 대상자 가슴 위(점선 구역)로 끌어다 까세요.';
      if (!p.open) return '드레싱 세트를 무균적으로 열어 멸균 영역을 만드는 핫스팟을 누르세요.';
      if (!p.mixOk) return '세척액 배합 — [과산화수소수(H₂O₂)] 1컵 → [생리식염수] 2컵을 종지(점선 구역)에 끌어다 넣으세요 (H₂O₂:생리식염수=1:2). 현재 H₂O₂ ' + p.mixH + '컵 · 생리식염수 ' + p.mixNs + '컵.';
      return '체위·보호구·멸균 영역 세팅 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'remove') {
      var rm = S.remove;
      if (!rm.glove) return '트레이의 [청결 장갑] 아이템을 간호사 손(점선 구역)으로 끌어다 착용하세요.';
      if (!rm.gauzeOff) return '절개 부위 위 헌 Y거즈를 아래 폐기 구역(점선)으로 끌어다 제거하세요.';
      if (!rm.observe) return '절개 부위 관찰 핫스팟을 누르세요 — 발적·삼출물·부종·악취 확인.';
      if (!rm.secretion) return '분비물의 양·색·냄새·점도 확인 핫스팟을 누르세요.';
      if (S.branch === 'infection' && !rm.report) return '⚠ 절개 부위 발적·누런 삼출물·부종·악취 — 담당 의료진에게 보고 핫스팟을 누르세요 (미보고 −2!).';
      return '헌 드레싱 제거·절개 부위 관찰 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'inner') {
      var inn = S.inner;
      if (!inn.glove) return '트레이의 [멸균 장갑] 아이템을 간호사 양손(점선 구역)으로 끌어다 착용하세요.';
      if (!inn.hold) return '외관 고정 핫스팟을 누르세요 — 한 손으로 외관을 빠지지 않게 단단히 잡습니다(외관 안 잡고 내관만 당기기 −2!).';
      if (!inn.lock) return '잠금장치 열기 핫스팟을 누르세요 — 회전시켜 열림 상태로.';
      if (!inn.pulled) return '내관 아이템을 세척 종지(점선 구역)로 끌어다 분리하세요.';
      if (!inn.observe) return '내관 분비물 양·색·냄새 확인 핫스팟을 누르세요.';
      if (!inn.suction) return '[흡인 카테터] 아이템을 외관 주변(점선 구역)으로 끌어다 분비물을 흡인·제거하세요.';
      return '멸균 장갑·외관 고정·내관 분리 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'clean') {
      var cl = S.clean;
      if (!cl.dipped) return '내관 아이템을 H₂O₂ : 생리식염수 = 1 : 2 종지(점선 구역)로 끌어다 담그세요.';
      if (!cl.soakDone) return 'H₂O₂ 1:2 용액에 담가 분비물 불리기 — 카드의 [담가 불리기] 버튼을 꾹 누르세요.';
      if (!cl.brushed) return '세척솔·파이프클리너로 내관 닦기 — 밑그림의 세척 구역(점선) 안을 좌우·위아래로 문지르세요 (' + Math.round(clamp((cl.brushProg || 0) / BRUSH_NEED, 0, 1) * 100) + '%).';
      if (!cl.rinsed) return '헹굴 내관 아이템을 멸균 생리식염수(점선 구역)로 끌어다 충분히 헹구세요 — 수돗물 금지 −2!';
      if (!cl.dried) return '[마른 거즈] 아이템을 건조 구역(점선)으로 끌어다 물기를 제거·건조하세요 — H₂O₂ 거품 남은 재삽입 −2!';
      return '내관 세척 완료 — H₂O₂ 1:2 용해 → 솔질 → 생리식염수 헹굼 → 건조 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'reinsert') {
      var re = S.reinsert;
      if (!re.inserted) return '세척·건조한 내관 아이템을 기관절개관 외관(점선 구역)으로 끌어다 부드럽게 삽입하세요.';
      if (!re.locked) return '잠금 확인 핫스팟을 누르세요 — 잠금장치를 눌러 “딸깍” 잠그고 빠지지 않게! (잠금 누락 −2)';
      if (!re.tug) return '내관을 가볍게 당겨 빠지지 않는지 확인하는 핫스팟을 누르세요.';
      if (!re.assessed) return '내관·외관 연결 상태와 대상자 호흡 상태 확인 핫스팟을 누르세요.';
      return '내관 재삽입·잠금 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'stoma') {
      var st = S.stoma;
      if (!st.cleaned) {
        if (st.swabs === 0) return '소독솜 아이템을 절개 부위(문지름 구역)로 끌어다 놓으세요 — 소독솜은 한 번에 1개씩 새로!';
        if (!st.swabDone) return '소독솜으로 절개 부위(안쪽)에서 바깥쪽으로 원형·방사형으로 문지르세요 — ' + Math.round(clamp((st.scrubProg || 0) / SWAB_NEED, 0, 1) * 100) + '%. (바깥→안쪽 −2!)';
        return '소독솜 1개 사용 완료 — 새 소독솜 아이템을 절개 부위로 끌어다 교체하세요(재사용 −2!). ' + st.swabs + '/2';
      }
      if (!st.dried) return '[마른 거즈] 아이템을 절개 부위로 끌어다 가볍게 두드려 습기를 제거·건조하세요.';
      if (!st.ygauze) return '[새 Y거즈] 아이템을 절개 부위로 끌어다 끼우세요 — 자르지 않은 전용 Y거즈(일반 거즈 절단 −2!).';
      return '절개 부위 소독·건조·새 Y거즈 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'tie') {
      var ti = S.tie;
      if (!ti.newTie) return '새 고정끈 아이템을 기관절개관 고정구(점선 구역)로 끌어다 먼저 연결하세요 — 헌 끈 먼저 제거 −2!';
      if (!ti.oldCut) return '가위 아이템을 헌 고정끈(점선 구역)으로 끌어다 제거하세요 — 가위 끝은 대상자 쪽이 아닌 바깥으로!';
      if (ti.finger < 1) return '손가락 아이템을 목과 고정끈 사이(점선 구역)로 끌어다 넣어 손가락 1~2개 여유를 확인하세요 (꽉 조임·3개 이상 헐거움 −2!).';
      return '고정끈 교체·여유 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'manage') {
      var mg = S.manage;
      if (!mg.glove) return '사용한 장갑 아이템을 의료폐기물통(점선 구역)으로 끌어다 버리세요 — 일반 쓰레기통 −2!';
      if (!mg.kit) return '사용한 물품·세척액 아이템을 의료폐기물통(점선 구역)으로 끌어다 분리배출하세요.';
      if (!mg.monitor) return '최종 확인 핫스팟을 누르세요 — 절개 부위·고정 상태·호흡음·SpO₂ 확인' + (S.branch !== 'normal' ? ' (이상 반응 확인!)' : '');
      if (S.branch !== 'normal') {
        var acts = BRANCH_ACT[S.branch], missAc = acts.filter(function (r) { return !mg.act[r[0]]; });
        if (missAc.length) return '⚠ ' + BRANCH_LABEL[S.branch] + ' — 카드의 대응·보고 ' + (acts.length - missAc.length) + '/' + acts.length + ': ' + missAc[0][1] + ' (−2!)';
      }
      if (!mg.decannOk) return '우발 발관 대처 — 핫스팟 중 올바른 대처를 누르세요(스토마를 막거나 기다리면 −2!).';
      if (!mg.position) return '체위를 편안히 하고 호출벨을 손 닿는 곳에 두는 핫스팟을 누르세요.';
      if (S.hygList.fin.count < 1) return '마무리 손위생을 수행하세요 — 카드의 [마무리 손위생 →] (손소독제 6단계 문지름).';
      return '마무리 완료 — [간호 완료 →]를 누르세요.';
    }
    if (step === 'recordstep') return '간호기록지에 주호소(c.c)·내관 상태·분비물 양·색·점도·절개 부위 피부·Y거즈/고정끈 교체·SpO₂·대상자 반응을 기록하세요.';
    return '';
  }
  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="trach-cd-in"><span class="trach-cd-ring"><i id="trach-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="trach-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="trach-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('trach-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('trach-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }
  function instRefresh() { if (M && S && !S.complete) M.refs.instTx.textContent = curInstruction(); }

  /* ═══════════════════════════════════════════════════════════════
     v2.58.0 직접 조작 공통 헬퍼 (핫스팟 · 드롭존 · 드래그 아이템 · 홀드 · 문지름 구역)
     ═══════════════════════════════════════════════════════════════ */
  function dhot(act, k, x, y, inner, cls, aria, hold) {
    var c2 = (cls || '') + (y > 0.68 ? ' lbl-top' : '');
    return '<button type="button" class="trach-dhot ' + c2 + '" data-act="' + act + '"' + (k ? ' data-k="' + k + '"' : '') + (hold ? ' data-hold="' + hold + '"' : '') + ' style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;"' + (aria ? ' aria-label="' + esc(aria) + '"' : '') + '>' + inner + '</button>';
  }
  function dzone(x, y, rx, ry, label, cls) {
    return '<div class="trach-dzone ' + (cls || '') + '" style="left:' + ((x - rx) * 100).toFixed(2) + '%;top:' + ((y - ry) * 100).toFixed(2) + '%;width:' + (rx * 200).toFixed(2) + '%;height:' + (ry * 200).toFixed(2) + '%;">' + (label ? '<span>' + label + '</span>' : '') + '</div>';
  }
  function ditem(attr, key, x, y, inner, lb, cls) {
    return '<button type="button" class="trach-ditem ' + (cls || '') + '" ' + attr + '="' + esc(key) + '" style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;">' +
      '<span class="di-ic">' + inner + '</span>' + (lb ? '<span class="di-lb">' + esc(lb) + '</span>' : '') + '</button>';
  }
  function dscrub(id, x, y, rx, ry, inner, cls) {
    return '<div class="trach-scrubzone ' + (cls || '') + '" id="trach-scrub-' + id + '" data-scrub="' + id + '" style="left:' + ((x - rx) * 100).toFixed(2) + '%;top:' + ((y - ry) * 100).toFixed(2) + '%;width:' + (rx * 200).toFixed(2) + '%;height:' + (ry * 200).toFixed(2) + '%;">' + (inner || '') + '</div>';
  }
  function inZone(x, y, z) { var dx = (x - z.x) / z.rx, dy = (y - z.y) / z.ry; return dx * dx + dy * dy <= 1.0; }
  function holdBtnHTML(key, b, small, pct) {
    return '<button type="button" class="trach-holdbtn" data-hold="' + key + '" id="trach-hold-btn"><b>' + b + '</b><small>' + small + '</small><span class="hbar"><i id="trach-hold-bar" style="width:' + Math.round(Math.max(0, Math.min(1, pct || 0)) * 100) + '%;"></i></span></button>';
  }
  function bubInner(icn, title, sub) { return '<span class="trach-bic">' + icn + '</span><span class="trach-blb"><b>' + title + '</b><small>' + sub + '</small></span>'; }
  function placedMark(x, y, kind) { return '<div class="trach-signmark" style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;"><span class="trach-sign-ic">' + ic(kind) + '</span></div>'; }
  function pctBar(prog, need) { return Math.round(clamp((prog || 0) / (need || 1), 0, 1) * 100) + '%'; }

  /* ── 2/11 손위생·대상자 확인·처방 대조·호흡 상태 사정 ── */
  function overlayCheck() {
    var c = S.check, p = S.patient, h = '';
    var st = (c.askOk ? '✓' : '○') + '개방형 질문 ' + (c.wri ? '✓' : '○') + '팔찌대조 ' + (c.explain ? '✓' : '○') + '설명 ' + (c.rx ? '✓' : '○') + '처방 ' + (c.breath ? '✓' : '○') + '호흡사정 ' + (c.spo2 ? '✓' : '○') + 'SpO₂ ' + (c.vitals ? '✓' : '○') + '활력·관확인 ' + (c.cuffOk ? '✓' : '○') + '커프압력';
    h += '<div class="trach-card trach-icard" id="trach-ckcard">' +
      '<div class="t">🩺 손위생 · 대상자 확인 · 사정</div>' +
      '<div class="trach-vitsub"><b>' + esc(p.name) + '</b> (' + esc(p.sex) + '/' + esc(p.age) + ' · ' + esc(p.regNo) + ' · ' + esc(p.room) + ') · ' + esc(p.dx) + '</div>' +
      '<div class="trach-vitsub">처방: <b>' + esc(rxSummary()) + '</b></div>' +
      '<div class="trach-vitsub">손위생(6단계) 후 <b>개방형 질문</b>·<b>입원팔찌↔처방 대조</b>·설명·처방 확인·호흡 사정·SpO₂·활력징후·커프 압력(20~30 cmH₂O)을 직접 수행하세요. 폐쇄형 질문 −2!</div>' +
      '<div class="trach-vitsub"><b>사정값</b> SpO₂ ' + S.spo2Init + '% · HR ' + S.hrInit + '회/분 · RR ' + S.rrInit + '회/분 · BT ' + S.btInit + '℃ · ' + esc(S.tubeSize) + ' · 커프 ' + esc(S.cuffRange) + '</div>';
    if (!c.cuffOk) {
      var pct = clamp((c.cuff - CUFF_MIN) / (CUFF_MAX - CUFF_MIN), 0, 1) * 100;
      h += '<div class="trach-dialhead">커프 압력계 — <b id="trach-cuffval">' + c.cuff + ' cmH₂O</b></div>' +
        '<div class="trach-vslider"><div class="trach-vtrack" id="trach-cufftrack"><div class="trach-vfill" id="trach-cufffill" style="width:' + pct.toFixed(1) + '%;"></div>' +
        '<button type="button" class="trach-vknob" id="trach-cuffknob" data-cuff="1" style="left:' + pct.toFixed(1) + '%;" aria-label="커프 압력 슬라이더"></button></div>' +
        '<div class="trach-vticks"><span>10</span><span>20~30</span><span>40</span></div></div>';
    } else {
      h += '<div class="trach-brph ok">커프 압력 ' + c.cuff + ' cmH₂O ✓ (20~30 유지)</div>';
    }
    h += '<div class="trach-brph' + (checkReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="trach-note">개방형 질문 → 입원팔찌↔처방 대조 → 설명 → 처방 확인 → 호흡 상태·분비물·SpO₂·활력징후·관 위치·커프 압력 — 누락 −2!</div></div>';
    h += dhot('trach-ask', 'open', POS.askOpen.x, POS.askOpen.y, bubInner(c.ask === 'open' && c.askOk ? '✓' : '💬', '개방형 질문', '“성함을 말씀해 주세요”'), 'trach-bub' + (c.ask === 'open' && c.askOk ? ' on' : ''), '개방형 질문 — 성함을 말씀해 주세요');
    h += dhot('trach-ask', 'closed', POS.askClosed.x, POS.askClosed.y, bubInner(c.ask === 'closed' ? '✗' : '🚫', '폐쇄형 질문', '“OO님 맞으시죠?” · 함정 −2'), 'trach-bub trach-bub-bad' + (c.ask === 'closed' ? ' bad' : ''), '폐쇄형 질문 — 함정');
    h += dhot('trach-ck', 'explain', POS.ckExplain.x, POS.ckExplain.y, bubInner(c.explain ? '✓' : '📢', '설명', '목적·절차 설명'), 'trach-bub' + (c.explain ? ' on' : ''), '목적·절차 설명');
    h += dhot('trach-ck', 'rx', POS.ckRx.x, POS.ckRx.y, bubInner(c.rx ? '✓' : '📋', '처방 확인', 'Tracheostomy care'), 'trach-bub' + (c.rx ? ' on' : ''), '처방 확인');
    h += dhot('trach-ck', 'breath', POS.ckBreath.x, POS.ckBreath.y, bubInner(c.breath ? '✓' : '🫁', '호흡 사정', '호흡음·분비물'), 'trach-bub' + (c.breath ? ' on' : ''), '호흡 상태·호흡음·분비물 사정');
    h += dhot('trach-ck', 'vitals', POS.ckVitals.x, POS.ckVitals.y, bubInner(c.vitals ? '✓' : '❤️', '활력징후·관 위치', 'HR·RR·BP·BT·고정'), 'trach-bub' + (c.vitals ? ' on' : ''), '활력징후와 관 위치·고정 상태 확인');
    h += dhot('trach-ck', 'spo2', POS.ckSpo2.x, POS.ckSpo2.y, bubInner(c.spo2 ? '✓' : '🩸', 'SpO₂ 측정', '기준값 ' + S.spo2Init + '%'), 'trach-bub' + (c.spo2 ? ' on' : ''), 'SpO₂ 측정');
    if (!c.wri) {
      h += dzone(POS.rxZone.x, POS.rxZone.y, POS.rxZone.rx, POS.rxZone.ry, '처방 대조 — 입원팔찌를 끌어다 놓기', 'trach-zone-rx');
      h += ditem('data-drag', 'band', POS.bandItem.x, POS.bandItem.y, ic('band'), '입원팔찌', 'trach-di-band');
    } else {
      h += placedMark(POS.rxZone.x, POS.rxZone.y, 'band');
    }
    return h;
  }

  /* ── 3/11 체위(반좌위)·보호구·멸균 영역 세팅 ── */
  function overlaySetup() {
    var p = S.setup, h = '';
    var st = (p.posOk ? '✓' : '○') + '반좌위 ' + (p.ppe.mask ? '✓' : '○') + '마스크 ' + (p.ppe.goggles ? '✓' : '○') + '보안경 ' + (p.drape ? '✓' : '○') + '방수포 ' + (p.open ? '✓' : '○') + '세트 열기 ' + (p.mixOk ? '✓' : '○') + 'H₂O₂ 1:2 (H₂O₂ ' + p.mixH + '컵·생리식염수 ' + p.mixNs + '컵)';
    h += '<div class="trach-card trach-icard" id="trach-stcard2"><div class="t">🛏 체위(반좌위) · 보호구 · 멸균 영역 세팅</div>' +
      '<div class="trach-vitsub">체위 핫스팟(반좌위 — 상체 30~45°) → [마스크]·[보안경]을 간호사 얼굴·눈(점선)으로 드래그 → [방수포]를 가슴 위로 드래그 → 드레싱 세트 열기 핫스팟 → [과산화수소수] 1컵 + [생리식염수] 2컵을 종지로 드래그.</div>' +
      '<div class="trach-brph' + (setupReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="trach-note">평평한 앙와위·트렌델렌버그 −2 · 보호구 누락 −2 · H₂O₂:생리식염수=1:2 (농도 과다 1:1 −2) · 드레싱 세트는 무균적으로!</div></div>';
    var posOpts = [
      ['fowler', '반좌위', '상체 30~45° · 정답', POS.posFowler, p.pos === 'fowler' && p.posOk, p.pos === 'fowler' && !p.posOk],
      ['supine', '평평한 앙와위', '함정 −2', POS.posSupine, false, p.pos === 'supine'],
      ['tren', '트렌델렌버그', '머리 낮춤 · 함정 −2', POS.posTrend, false, p.pos === 'tren']
    ];
    posOpts.forEach(function (o) {
      h += dhot('trach-pos', o[0], o[3].x, o[3].y, bubInner(o[4] ? '✓' : (o[0] === 'fowler' ? '🛏' : '🚫'), o[1], o[5] ? '함정 −2' : o[2]), 'trach-bub' + (o[4] ? ' on' : '') + (o[5] ? ' trach-bub-bad bad' : ''), o[1] + ' 체위');
    });
    if (!p.ppe.mask) {
      h += dzone(POS.maskZone.x, POS.maskZone.y, POS.maskZone.rx, POS.maskZone.ry, '마스크 → 얼굴', 'trach-zone-mask');
      h += ditem('data-drag', 'mask', POS.maskItem.x, POS.maskItem.y, ic('ppe'), '마스크', 'trach-di-mask');
    } else h += placedMark(POS.maskZone.x, POS.maskZone.y, 'ppe');
    if (!p.ppe.goggles) {
      h += dzone(POS.goggleZone.x, POS.goggleZone.y, POS.goggleZone.rx, POS.goggleZone.ry, '보안경 → 눈', 'trach-zone-goggles');
      h += ditem('data-drag', 'goggles', POS.goggleItem.x, POS.goggleItem.y, ic('ppe'), '보안경', 'trach-di-goggles');
    } else h += placedMark(POS.goggleZone.x, POS.goggleZone.y, 'ppe');
    if (!p.drape) {
      h += dzone(POS.drapeZone.x, POS.drapeZone.y, POS.drapeZone.rx, POS.drapeZone.ry, '방수포 — 대상자 가슴 위', 'trach-zone-drape');
      h += ditem('data-drag', 'drape', POS.drapeItem.x, POS.drapeItem.y, ic('drape'), '방수포', 'trach-di-drape');
    } else h += placedMark(POS.drapeZone.x, POS.drapeZone.y, 'drape');
    if (!p.open) h += dhot('trach-setup', 'open', POS.openHot.x, POS.openHot.y, bubInner('🩹', '드레싱 세트 열기', '무균적으로 열어 멸균 영역'), 'trach-bub', '드레싱 세트를 무균적으로 열기');
    else h += placedMark(POS.openHot.x, POS.openHot.y, 'trachset');
    if (!p.mixOk) {
      h += dzone(POS.cupZone.x, POS.cupZone.y, POS.cupZone.rx, POS.cupZone.ry, '종지 — H₂O₂ 1 : 생리식염수 2', 'trach-zone-cup');
      h += ditem('data-drag', 'h2o2', POS.h2o2Item.x, POS.h2o2Item.y, ic('h2o2'), '과산화수소수(H₂O₂)', 'trach-di-h2o2');
      h += ditem('data-drag', 'saline', POS.nsItem.x, POS.nsItem.y, ic('saline'), '생리식염수', 'trach-di-saline');
    } else {
      h += placedMark(POS.cupZone.x, POS.cupZone.y, 'trachset');
    }
    return h;
  }

  /* ── 4/11 청결 장갑·헌 드레싱(Y거즈) 제거·절개 부위 관찰 ── */
  function overlayRemove() {
    var rm = S.remove, h = '';
    var st = (rm.glove ? '✓' : '○') + '청결 장갑 ' + (rm.gauzeOff ? '✓' : '○') + '헌 Y거즈 제거 ' + (rm.observe ? '✓' : '○') + '절개 부위 관찰 ' + (rm.secretion ? '✓' : '○') + '분비물 확인' + (S.branch === 'infection' ? ' ' + (rm.report ? '✓' : '○') + '감염 징후 보고' : '');
    h += '<div class="trach-card trach-icard" id="trach-rmcard"><div class="t">🩹 청결 장갑 · 헌 드레싱(Y거즈) 제거 · 절개 부위 관찰</div>' +
      '<div class="trach-vitsub">청결 장갑을 착용 → 헌 Y거즈를 아래 폐기 구역으로 끌어다 제거 → 절개 부위 관찰 핫스팟(발적·삼출물·부종·악취) → 분비물 양·색·냄새 확인' + (S.branch === 'infection' ? ' → <b>감염 징후는 담당 의료진에게 보고!</b>' : '') + '</div>' +
      '<div class="trach-brph' + (removeReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="trach-note">헌 Y거즈는 아래쪽으로 조심히 제거 · 감염 징후 미보고 −2 · 분비물 양·색·냄새 확인!</div></div>';
    if (!rm.glove) {
      h += dzone(POS.handZone.x, POS.handZone.y, POS.handZone.rx, POS.handZone.ry, '청결 장갑 — 간호사 손', 'trach-zone-hand');
      h += ditem('data-drag', 'cleangloves', POS.cleanGloveItem.x, POS.cleanGloveItem.y, ic('cleangloves'), '청결 장갑', 'trach-di-cglove');
    } else h += placedMark(POS.handZone.x, POS.handZone.y, 'cleangloves');
    if (rm.glove && !rm.gauzeOff) {
      h += ditem('data-drag', 'oldgauze', POS.oldGauzeItem.x, POS.oldGauzeItem.y, ic('ygauze'), '헌 Y거즈', 'trach-di-oldgauze');
      h += dzone(POS.wasteZone.x, POS.wasteZone.y, POS.wasteZone.rx, POS.wasteZone.ry, '헌 Y거즈 → 폐기 (아래로 당겨 제거)', 'trach-zone-waste');
    }
    if (rm.gauzeOff) {
      h += dhot('trach-rm', 'observe', POS.observeHot.x, POS.observeHot.y, bubInner(rm.observe ? '✓' : '🔍', '절개 부위 관찰', rm.observe ? (S.branch === 'infection' ? '발적·삼출물 확인!' : '정상 — 깨끗함') : '발적·삼출물·부종·악취'), 'trach-bub' + (rm.observe ? ' on' : ''), '절개 부위 관찰');
      if (!rm.secretion) h += dhot('trach-rm', 'secretion', POS.secretionHot.x, POS.secretionHot.y, bubInner('💧', '분비물 확인', '양·색·냄새·점도'), 'trach-bub', '분비물 양·색·냄새·점도 확인');
      else h += placedMark(POS.secretionHot.x, POS.secretionHot.y, 'swab');
      if (S.branch === 'infection' && rm.observe) {
        if (!rm.report) h += dhot('trach-rm-report', 'report', POS.reportHot.x, POS.reportHot.y, bubInner('📞', '감염 징후 보고', '담당 의료진에게'), 'trach-bub', '감염 징후를 담당 의료진에게 보고');
        else h += placedMark(POS.reportHot.x, POS.reportHot.y, 'record');
        h += dhot('trach-rm-trap', 'trap', POS.removeTrapHot.x, POS.removeTrapHot.y, bubInner('🚫', '보고 없이 그대로 덮기', '함정 −2'), 'trach-bub trach-bub-bad' + (rm.trap ? ' bad' : ''), '보고하지 않고 그대로 덮기 — 함정');
      }
    }
    return h;
  }

  /* ── 5/11 멸균 장갑·외관 고정·내관 분리·분비물 확인·외관 흡인 ── */
  function overlayInner() {
    var inn = S.inner, h = '';
    var st = (inn.glove ? '✓' : '○') + '멸균 장갑 ' + (inn.hold ? '✓' : '○') + '외관 고정 ' + (inn.lock ? '✓' : '○') + '잠금 열기 ' + (inn.pulled ? '✓' : '○') + '내관 분리 ' + (inn.observe ? '✓' : '○') + '분비물 확인 ' + (inn.suction ? '✓' : '○') + '외관 흡인';
    h += '<div class="trach-card trach-icard" id="trach-incard"><div class="t">🧤 멸균 장갑 · 외관 고정 · 내관 분리</div>' +
      '<div class="trach-vitsub">새 멸균 장갑 착용 → <b>한 손으로 외관 고정</b> → 잠금장치 열기 → 내관을 세척 종지(점선)로 끌어다 분리 → 분비물 양·색·냄새 확인 → 흡인 카테터로 외관 주변 분비물 흡인.</div>' +
      '<div class="trach-brph' + (innerReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="trach-note">외관을 잡지 않고 내관만 당기면 우발 발관 −2! · 내관 주변 분비물 양·색·냄새 확인 · 외관 분비물 흡인!</div></div>';
    h += dhot('trach-in-trap', 'pull', POS.innerPullTrap.x, POS.innerPullTrap.y, bubInner('🚫', '외관 안 잡고 내관만 당기기', '함정 −2'), 'trach-bub trach-bub-bad', '외관을 잡지 않고 내관만 당기기 — 함정');
    if (!inn.glove) {
      h += dzone(POS.handZone.x, POS.handZone.y, POS.handZone.rx, POS.handZone.ry, '멸균 장갑 — 간호사 양손', 'trach-zone-hand2');
      h += ditem('data-drag', 'sterilegloves', POS.sterGloveItem.x, POS.sterGloveItem.y, ic('gloves'), '멸균 장갑', 'trach-di-sglove');
    } else h += placedMark(POS.handZone.x, POS.handZone.y, 'gloves');
    if (!inn.hold) h += dhot('trach-in', 'hold', POS.holdHot.x, POS.holdHot.y, bubInner('✋', '외관 고정', '한 손으로 단단히'), 'trach-bub', '한 손으로 외관을 단단히 잡기');
    else h += placedMark(POS.holdHot.x, POS.holdHot.y, 'gloves');
    if (inn.hold && !inn.lock) h += dhot('trach-in', 'lock', POS.lockHot.x, POS.lockHot.y, bubInner('🔓', '잠금장치 열기', '회전시켜 열림'), 'trach-bub', '잠금장치를 회전시켜 열기');
    else if (inn.lock) h += placedMark(POS.lockHot.x, POS.lockHot.y, 'tie');
    if (inn.glove && inn.lock && !inn.pulled) {
      h += ditem('data-drag', 'innercannula', POS.innerItem.x, POS.innerItem.y, ic('innercannula'), '내관 분리', 'trach-di-inner');
      h += dzone(POS.innerCupZone.x, POS.innerCupZone.y, POS.innerCupZone.rx, POS.innerCupZone.ry, '내관 → 세척 종지', 'trach-zone-innercup');
    }
    if (inn.pulled) {
      if (!inn.observe) h += dhot('trach-in', 'observe', POS.innerObserveHot.x, POS.innerObserveHot.y, bubInner('🔍', '분비물 확인', '양·색·냄새'), 'trach-bub', '내관 주변 분비물 양·색·냄새 확인');
      else h += placedMark(POS.innerObserveHot.x, POS.innerObserveHot.y, 'swab');
      if (!inn.suction) {
        h += ditem('data-drag', 'suction', POS.suctionItem.x, POS.suctionItem.y, ic('suction'), '흡인 카테터', 'trach-di-suction');
        h += dzone(POS.suctionZone.x, POS.suctionZone.y, POS.suctionZone.rx, POS.suctionZone.ry, '외관 주변 분비물 흡인', 'trach-zone-suction');
      } else h += placedMark(POS.suctionZone.x, POS.suctionZone.y, 'suction');
    }
    return h;
  }

  /* ── 6/11 내관 세척 — H₂O₂ 1:2 담그기·불리기(홀드)·솔질(문지름)·헹굼·건조 ── */
  function overlayClean() {
    var cl = S.clean, h = '';
    var st = (cl.dipped ? '✓' : '○') + '1:2 용액 담그기 ' + (cl.soakDone ? '✓' : '○') + '불리기 ' + (cl.brushed ? '✓' : '○') + '솔질 ' + (cl.rinsed ? '✓' : '○') + '헹굼 ' + (cl.dried ? '✓' : '○') + '건조';
    h += '<div class="trach-card trach-icard" id="trach-clcard"><div class="t">💧 내관 세척 — H₂O₂ 1:2 → 솔질 → 헹굼 → 건조</div>' +
      '<div class="trach-vitsub">① 내관을 <b>H₂O₂ : 생리식염수 = 1 : 2</b> 종지로 드래그 → ② [담가 불리기] 꾹 누르기 → ③ 세척 구역 안을 <b>문지르기</b> → ④ 내관을 <b>멸균 생리식염수</b>로 드래그 → ⑤ [마른 거즈]를 건조 구역으로 드래그.</div>';
    if (cl.dipped && !cl.soakDone) h += holdBtnHTML('soak15', 'H₂O₂ 1:2 용액에 담가 불리기', '꾹 누르고 있어야 분비물이 용해돼요', (cl.soakT || 0) / SOAK_HOLD);
    if (cl.dipped && cl.soakDone && !cl.brushed) h += '<div class="trach-dialhead">솔질 진행 — <b id="trach-brushval">' + pctBar(cl.brushProg, BRUSH_NEED) + '</b></div><div class="trach-hyg-bar"><i id="trach-brush-bar" style="width:' + pctBar(cl.brushProg, BRUSH_NEED) + '%;"></i></div>';
    h += '<div class="trach-brph' + (cleanReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="trach-note">수돗물 −2! · H₂O₂ 거품 남은 재삽입 −2! · 파이프클리너로 안쪽·구멍까지 닦고 충분히 헹구고 완전히 건조!</div></div>';
    h += dhot('trach-cl-trap', 'tap', POS.tapTrapHot.x, POS.tapTrapHot.y, bubInner('🚫', '수돗물로 헹구기', '함정 −2'), 'trach-bub trach-bub-bad', '수돗물로 헹구기 — 함정');
    h += dhot('trach-cl-trap', 'foam', POS.foamTrapHot.x, POS.foamTrapHot.y, bubInner('🚫', 'H₂O₂ 거품 남은 채 재삽입', '함정 −2'), 'trach-bub trach-bub-bad', 'H₂O₂ 거품이 남은 채 재삽입 — 함정');
    if (!cl.dipped) {
      h += dzone(POS.soakZone.x, POS.soakZone.y, POS.soakZone.rx, POS.soakZone.ry, 'H₂O₂:생리식염수 = 1:2 종지', 'trach-zone-soak');
      h += ditem('data-drag', 'cleaninner', POS.cleanInnerItem.x, POS.cleanInnerItem.y, ic('innercannula'), '내관', 'trach-di-cinner');
    } else if (!cl.soakDone) {
      h += placedMark(POS.soakZone.x, POS.soakZone.y, 'innercannula');
    } else if (!cl.brushed) {
      h += placedMark(POS.soakZone.x, POS.soakZone.y, 'innercannula');
      h += dscrub('brush', POS.brushZone.x, POS.brushZone.y, POS.brushZone.rx, POS.brushZone.ry, '<span>세척솔로 문지르기</span>', 'trach-zone-brush');
    } else if (!cl.rinsed) {
      h += placedMark(POS.brushZone.x, POS.brushZone.y, 'brush');
      h += dzone(POS.salineZone.x, POS.salineZone.y, POS.salineZone.rx, POS.salineZone.ry, '멸균 생리식염수 — 헹굼', 'trach-zone-saline');
      h += ditem('data-drag', 'cleaninner', POS.cleanInnerItem.x, POS.cleanInnerItem.y, ic('innercannula'), '내관 헹굼', 'trach-di-rinse');
    } else if (!cl.dried) {
      h += placedMark(POS.salineZone.x, POS.salineZone.y, 'saline');
      h += dzone(POS.dryZone.x, POS.dryZone.y, POS.dryZone.rx, POS.dryZone.ry, '마른 거즈로 물기 제거·건조', 'trach-zone-dry');
      h += ditem('data-drag', 'drygauze', POS.dryGauzeItem.x, POS.dryGauzeItem.y, ic('gauze'), '마른 거즈', 'trach-di-drygauze');
    } else {
      h += placedMark(POS.dryZone.x, POS.dryZone.y, 'gauze');
    }
    return h;
  }

  /* ── 7/11 내관 재삽입·잠금 확인·당겨 확인·호흡 확인 ── */
  function overlayReinsert() {
    var re = S.reinsert, h = '';
    var st = (re.inserted ? '✓' : '○') + '내관 삽입 ' + (re.locked ? '✓' : '○') + '잠금 “딸깍” ' + (re.tug ? '✓' : '○') + '당겨 확인 ' + (re.assessed ? '✓' : '○') + '호흡·연결 확인';
    h += '<div class="trach-card trach-icard" id="trach-recard"><div class="t">↘ 내관 재삽입 · 잠금 확인</div>' +
      '<div class="trach-vitsub">세척·건조한 내관을 외관(점선)으로 드래그 → 잠금 확인 핫스팟(“딸깍”) → 가볍게 당겨 빠지지 않는지 확인 → 호흡 상태·연결 확인.</div>' +
      '<div class="trach-brph' + (reinsertReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="trach-note">잠금 누락 −2 (내관 이탈·기도 폐색)! · 삽입 후 가볍게 당겨 빠지지 않는지 확인! · 대상자 호흡 상태 확인!</div></div>';
    if (!re.inserted) {
      h += dzone(POS.trachZone.x, POS.trachZone.y, POS.trachZone.rx, POS.trachZone.ry, '기관절개관 외관 — 내관 삽입', 'trach-zone-trach');
      h += ditem('data-drag', 'reininner', POS.reinItem.x, POS.reinItem.y, ic('innercannula'), '세척한 내관', 'trach-di-rein');
    } else {
      h += placedMark(POS.trachZone.x, POS.trachZone.y, 'innercannula');
      if (!re.locked) {
        h += dhot('trach-re', 'lock', POS.reinLockHot.x, POS.reinLockHot.y, bubInner('🔒', '잠금 “딸깍” 확인', '눌러서 잠그기'), 'trach-bub', '잠금장치를 눌러 “딸깍” 잠금 확인');
        h += dhot('trach-re-trap', 'nolock', POS.reinTrapHot.x, POS.reinTrapHot.y, bubInner('🚫', '잠금 확인 없이 넘어가기', '함정 −2'), 'trach-bub trach-bub-bad', '잠금장치 확인 없이 넘어가기 — 함정');
      } else {
        h += placedMark(POS.reinLockHot.x, POS.reinLockHot.y, 'tie');
        if (!re.tug) h += dhot('trach-re', 'tug', POS.reinTugHot.x, POS.reinTugHot.y, bubInner('👆', '당겨 확인', '가볍게 당겨 빠지지 않는지'), 'trach-bub', '내관을 가볍게 당겨 빠지지 않는지 확인');
        else h += placedMark(POS.reinTugHot.x, POS.reinTugHot.y, 'finger');
        if (!re.assessed) h += dhot('trach-re', 'assess', POS.reinAssessHot.x, POS.reinAssessHot.y, bubInner('🫁', '호흡·연결 확인', '내관·외관 연결 상태'), 'trach-bub', '내관·외관 연결 상태와 호흡 상태 확인');
        else h += placedMark(POS.reinAssessHot.x, POS.reinAssessHot.y, 'ambu');
      }
    }
    return h;
  }

  /* ── 8/11 절개 부위 소독(안→밖 문지름·새 소독솜)·건조·새 Y거즈 ── */
  function overlayStoma() {
    var st = S.stoma, h = '';
    var stTxt = (st.swabs >= 1 ? '✓' : '○') + '소독솜 1 ' + (st.swabs >= 2 ? '✓' : '○') + '새 소독솜 2 ' + (st.cleaned ? '✓' : '○') + '안→밖 소독 ' + (st.dried ? '✓' : '○') + '건조 ' + (st.ygauze ? '✓' : '○') + '새 Y거즈';
    h += '<div class="trach-card trach-icard" id="trach-stcard"><div class="t">🧴 절개 부위 소독 · 건조 · 새 Y거즈</div>' +
      '<div class="trach-vitsub">소독솜을 절개 부위(문지름 구역)로 드래그 → <b>안쪽에서 바깥쪽으로</b> 문지르기 → 새 소독솜으로 교체(1개씩 새로!) → 다시 문지르기 → [마른 거즈]로 두드려 건조 → [새 Y거즈] 끼우기.</div>';
    if (!st.cleaned && st.swabs >= 1 && !st.swabDone) h += '<div class="trach-dialhead">소독솜 ' + st.swabs + '/2 문지름 — <b id="trach-swabval">' + pctBar(st.scrubProg, SWAB_NEED) + '</b></div><div class="trach-hyg-bar"><i id="trach-swab-bar" style="width:' + pctBar(st.scrubProg, SWAB_NEED) + '%;"></i></div>';
    h += '<div class="trach-brph' + (stomaReady() ? ' ok' : '') + '">' + esc(stTxt) + '</div>' +
      '<div class="trach-note">바깥→안쪽 소독 −2! · 소독솜 재사용 −2! · 일반 거즈를 잘라 사용하면 보풀 기도 흡인 −2 — 반드시 전용 Y거즈!</div></div>';
    h += dhot('trach-st-trap', 'cutgauze', POS.stomaCutTrap.x, POS.stomaCutTrap.y, bubInner('🚫', '일반 거즈를 가위로 잘라 Y자로', '함정 −2'), 'trach-bub trach-bub-bad', '일반 거즈를 가위로 잘라 Y자로 만들기 — 함정');
    if (!st.cleaned) {
      if (st.swabs === 0 || st.swabDone) {
        h += dzone(POS.stomaZone.x, POS.stomaZone.y, POS.stomaZone.rx, POS.stomaZone.ry, st.swabDone ? '새 소독솜으로 교체 → 문지름 구역' : '소독솜 → 절개 부위(문지름 구역)', 'trach-zone-stoma');
        h += ditem('data-drag', 'swab', POS.swabItem.x, POS.swabItem.y, ic('swab'), st.swabDone ? '새 소독솜 2' : '소독솜 1', 'trach-di-swab');
      }
      if (st.swabs >= 1 && !st.swabDone) {
        h += dscrub('stoma', POS.stomaZone.x, POS.stomaZone.y, POS.stomaZone.rx, POS.stomaZone.ry, '<span>안쪽 → 바깥쪽으로 문지르기</span>', 'trach-zone-stoma-scrub');
      } else if (st.swabs >= 1 && st.swabDone) {
        h += dscrub('stoma', POS.stomaZone.x, POS.stomaZone.y, POS.stomaZone.rx, POS.stomaZone.ry, '', 'trach-soft');
      }
    }
    if (st.cleaned && !st.dried) {
      h += dzone(POS.stomaZone.x, POS.stomaZone.y, POS.stomaZone.rx, POS.stomaZone.ry, '마른 거즈로 두드려 건조', 'trach-zone-stoma');
      h += ditem('data-drag', 'drygauze', POS.dryGauze2Item.x, POS.dryGauze2Item.y, ic('gauze'), '마른 거즈', 'trach-di-drygauze2');
    }
    if (st.dried && !st.ygauze) {
      h += dzone(POS.stomaZone.x, POS.stomaZone.y, POS.stomaZone.rx, POS.stomaZone.ry, '새 전용 Y거즈 끼우기', 'trach-zone-stoma');
      h += ditem('data-drag', 'newygauze', POS.newYgauzeItem.x, POS.newYgauzeItem.y, ic('ygauze'), '새 Y거즈', 'trach-di-newygauze');
    }
    if (st.ygauze) h += placedMark(POS.stomaZone.x, POS.stomaZone.y, 'ygauze');
    return h;
  }

  /* ── 9/11 고정끈 교체(새 끈 먼저 → 헌 끈 제거)·손가락 1~2개 여유 ── */
  function overlayTie() {
    var ti = S.tie, h = '';
    var st = (ti.newTie ? '✓' : '○') + '새 고정끈 먼저 ' + (ti.oldCut ? '✓' : '○') + '헌 끈 제거 ' + (ti.finger >= 1 ? '✓' : '○') + '손가락 1~2개 여유' + (ti.finger ? ' (' + ti.finger + '개)' : '');
    h += '<div class="trach-card trach-icard" id="trach-tiecard"><div class="t">🎗 고정끈(Tie) 교체 · 손가락 1~2개 여유</div>' +
      '<div class="trach-vitsub">① [새 고정끈]을 고정구(점선)로 드래그 → ② [가위]를 헌 끈(점선)으로 드래그 → ③ [손가락]을 목과 끈 사이(점선)로 드래그해 <b>손가락 1~2개</b> 여유를 확인하세요.</div>' +
      '<div class="trach-brph' + (tieReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="trach-note">헌 끈 먼저 제거 −2 (우발 발관)! · 가위 끝은 대상자 쪽이 아닌 바깥으로! · 꽉 조임·3개 이상 헐거움 −2 — 손가락 1~2개!</div></div>';
    var zl = !ti.newTie ? '고정구 — 새 고정끈 먼저' : (!ti.oldCut ? '헌 고정끈 — 가위로 제거' : (ti.finger < 1 ? '목과 끈 사이 — 손가락 1~2개 확인' : '고정끈 교체·여유 확인 ✓'));
    h += dzone(POS.tieZone.x, POS.tieZone.y, POS.tieZone.rx, POS.tieZone.ry, zl, 'trach-zone-tie');
    if (!ti.newTie) h += ditem('data-drag', 'newtie', POS.newTieItem.x, POS.newTieItem.y, ic('tie'), '새 고정끈', 'trach-di-newtie');
    else h += placedMark(POS.newTieItem.x, POS.newTieItem.y, 'tie');
    if (!ti.oldCut) h += ditem('data-drag', 'scissors', POS.scissorsItem.x, POS.scissorsItem.y, ic('scissors'), '가위', 'trach-di-scissors');
    else h += placedMark(POS.scissorsItem.x, POS.scissorsItem.y, 'scissors');
    if (ti.newTie && ti.oldCut && ti.finger < 3) h += ditem('data-drag', 'finger', POS.tieFingerItem.x, POS.tieFingerItem.y, ic('finger'), '손가락', 'trach-di-finger');
    h += dhot('trach-tie-trap', 'scissor', POS.tieScissorTrap.x, POS.tieScissorTrap.y, bubInner('🚫', '가위 끝을 목 쪽으로 향하게', '함정 −2'), 'trach-bub trach-bub-bad', '가위 끝을 대상자 목 쪽으로 향하게 자르기 — 함정');
    h += dhot('trach-tie-trap', 'tight', POS.tieTightTrap.x, POS.tieTightTrap.y, bubInner('🚫', '꽉 조여 손가락 안 들어가게', '함정 −2'), 'trach-bub trach-bub-bad', '고정끈을 손가락이 안 들어가게 꽉 조이기 — 함정');
    return h;
  }

  /* ── 10/11 이상 반응 대처·우발 발관·폐기물·마무리 손위생 ── */
  function overlayManage() {
    var mg = S.manage, h = '';
    var st = (mg.glove ? '✓' : '○') + '장갑 폐기 ' + (mg.kit ? '✓' : '○') + '물품 폐기 ' + (mg.monitor ? '✓' : '○') + '최종 확인 ' + (mg.decannOk ? '✓' : '○') + '우발 발관 대처 ' + (mg.position ? '✓' : '○') + '체위·호출벨 ' + (S.hygList.fin.count > 0 ? '✓' : '○') + '마무리 손위생';
    h += '<div class="trach-card trach-icard" id="trach-mgcard"><div class="t">🧺 이상 반응 대처 · 폐기물 · 마무리 손위생</div>' +
      '<div class="trach-vitsub">사용한 장갑·물품을 의료폐기물통(점선)으로 드래그 → 최종 확인 핫스팟 → 우발 발관 대처 핫스팟 → 체위·호출벨 핫스팟 → 마무리 손위생(6단계).</div>';
    if (mg.monitor) {
      if (S.branch !== 'normal') {
        h += '<div class="trach-vitsub" style="color:#b22c46;"><b>⚠ ' + esc(BRANCH_LABEL[S.branch]) + '</b> — ' + esc(BRANCH_TEXT[S.branch]) + '</div>';
        h += BRANCH_ACT[S.branch].map(function (r) {
          var on = !!mg.act[r[0]];
          return '<div class="trach-hygrow' + (on ? ' on' : '') + '"><div><b>' + (on ? '✓ ' : '○ ') + esc(r[1]) + '</b></div>' + (on ? '<span class="done">완료 ✓</span>' : '<button type="button" class="trach-hbtn" data-act="trach-manage-act" data-k="' + r[0] + '">수행 →</button>') + '</div>';
        }).join('');
      } else {
        h += '<div class="trach-brph ok">정상 반응 — SpO₂ ' + S.spo2Post + '% · HR ' + S.hrPost + '회/분 · 호흡음 깨끗·절개 부위 양호, 청색증 없음 — 처방 유지</div>';
      }
    }
    h += '<button type="button" class="trach-cta trach-cardbtn" data-act="trach-manage-hyg" style="margin-top:4px;width:100%;justify-content:center;">' + (S.hygList.fin.count > 0 ? '마무리 손위생 완료 ✓' : '마무리 손위생 → (손소독제 6단계)') + '</button>' +
      '<div class="trach-brph' + (manageReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="trach-note">미대응·미보고 −2! · 오분리 −2! · 우발 발관 시 스토마를 막으면 질식 위험 −2 (멸균 거즈로 덮고 막지 않음, 의료진 호출·응급 세트·Ambu bag 환기)! · 마무리 손위생 누락 −2!</div></div>';
    h += dhot('trach-decann', 'ok', POS.decannOk.x, POS.decannOk.y, bubInner(mg.decannOk ? '✓' : '🚨', '멸균 거즈로 덮기', '호출·응급 세트·Ambu bag'), 'trach-bub' + (mg.decannOk ? ' on' : ''), '우발 발관 시 스토마를 멸균 거즈로 덮고 의료진 호출·응급 세트·Ambu bag 환기');
    h += dhot('trach-decann', 'block', POS.decannBlock.x, POS.decannBlock.y, bubInner('🚫', '스토마를 손으로 막기', '함정 −2'), 'trach-bub trach-bub-bad' + (mg.decann === 'block' ? ' bad' : ''), '스토마를 손으로 막아 공기가 새지 않게 하기 — 함정');
    h += dhot('trach-decann', 'wait', POS.decannWait.x, POS.decannWait.y, bubInner('🚫', '진정될 때까지 기다리기', '함정 −2'), 'trach-bub trach-bub-bad' + (mg.decann === 'wait' ? ' bad' : ''), '진정될 때까지 기다리기 — 함정');
    if (!mg.monitor) h += dhot('trach-mg', 'monitor', POS.monitorHot.x, POS.monitorHot.y, bubInner('🔍', '최종 확인', '절개 부위·고정·호흡음·SpO₂'), 'trach-bub', '최종 확인 — 절개 부위·고정 상태·호흡음·SpO₂');
    else h += placedMark(POS.monitorHot.x, POS.monitorHot.y, 'record');
    h += dzone(POS.manageWasteZone.x, POS.manageWasteZone.y, POS.manageWasteZone.rx, POS.manageWasteZone.ry, '의료폐기물통 — 분리배출', 'trach-zone-mwaste');
    if (!mg.glove) h += ditem('data-drag', 'usedglove', POS.usedGloveItem.x, POS.usedGloveItem.y, ic('gloves'), '사용한 장갑', 'trach-di-usedglove');
    if (!mg.kit) h += ditem('data-drag', 'usedkit', POS.usedKitItem.x, POS.usedKitItem.y, ic('wastebin'), '사용한 물품·세척액', 'trach-di-usedkit');
    h += dhot('trach-mg-trap', 'waste', POS.wasteTrapHot.x, POS.wasteTrapHot.y, bubInner('🚫', '일반 쓰레기통에 버리기', '함정 −2'), 'trach-bub trach-bub-bad', '사용한 물품·장갑을 일반 쓰레기통에 버리기 — 함정');
    if (S.branch !== 'normal' && mg.monitor) h += dhot('trach-mg-trap', 'noreport', POS.mgNoReportTrap.x, POS.mgNoReportTrap.y, bubInner('🚫', '보고하지 않고 그대로 마무리', '함정 −2'), 'trach-bub trach-bub-bad', '이상 반응을 보고하지 않고 그대로 마무리 — 함정');
    if (!mg.position) h += dhot('trach-mg', 'position', POS.positionHot.x, POS.positionHot.y, bubInner('🛏', '체위·호출벨', '편안한 체위 · 손 닿는 곳에 호출벨'), 'trach-bub', '체위를 편안히 하고 호출벨을 손 닿는 곳에 두기');
    else h += placedMark(POS.positionHot.x, POS.positionHot.y, 'record');
    return h;
  }

  function recordStepCardHTML() {
    return '<div class="trach-card trach-icard trach-recstep" id="trach-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="trach-vitsub">주호소(c.c), 내관 상태, 분비물 양·색·점도, 절개 부위 피부, Y거즈·고정끈 교체, SpO₂, 대상자 반응을 기록하세요.</div>' +
      '<button type="button" class="trach-cta trach-cardbtn" data-act="trach-open-record">간호기록지 작성 →</button></div>';
  }

  function sceneForStep() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep') return cartScene();
    if (id === 'remove' || id === 'stoma') return stomaScene();
    if (id === 'tie') return tieScene();
    if (id === 'recordstep') return suppliesScene();
    if (id === 'check' || id === 'setup' || id === 'inner' || id === 'clean' || id === 'reinsert' || id === 'manage') return innerScene();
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
      h += '<div class="trach-card trach-rxcard" id="trach-rxcard">' +
        '<div class="t">📋 처방 · <span class="trach-rxtp">TR</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.dx) + '</div>' +
        '<div class="rxsub rxneed">기관절개관 관리 세트·새 내관·흡인기·Ambu bag·멸균/청결 장갑·생리식염수·H₂O₂·면봉·거즈·Y거즈·파이프클리너·고정끈·가위·보호구·방수포·손소독제·의료폐기물통·간호기록지 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="trach-chip trach-countchip">🧺 담은 물품 <b id="trach-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[PREP_SLOTS.length - 1];
        h += '<div class="trach-slot sm" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b></div>';
      });
    } else if (id === 'check') {
      h += overlayCheck();
    } else if (id === 'setup') {
      h += overlaySetup();
    } else if (id === 'remove') {
      h += overlayRemove();
    } else if (id === 'inner') {
      h += overlayInner();
    } else if (id === 'clean') {
      h += overlayClean();
    } else if (id === 'reinsert') {
      h += overlayReinsert();
    } else if (id === 'stoma') {
      h += overlayStoma();
    } else if (id === 'tie') {
      h += overlayTie();
    } else if (id === 'manage') {
      h += overlayManage();
    } else if (id === 'recordstep') {
      h += recordStepCardHTML();
    }
    M.refs.ov.innerHTML = h;
  }
  function toolsOf(id) { return null; }
  function toolDone(key) { return false; }
  function paintTray() {
    if (!M) return;
    var id = STEPS[curStepIdx()].id;
    var list = M.refs.trayList; list.innerHTML = '';
    if (id === 'prep') {
      M.refs.tray.classList.remove('hidden'); list.classList.remove('single');
      M.refs.trayTitle.textContent = '필요한 물품'; M.refs.traySub.textContent = '눌러서 선택하세요 (함정 주의)';
      S.items.forEach(function (it) {
        var on = !!S.prep.selMap[it.i], bad = S.prep.wrong.indexOf(it.i) >= 0;
        var badTxt = bad ? '불필요' : (on ? '담음' : '');
        list.insertAdjacentHTML('beforeend', '<button type="button" class="trach-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function checkReady() { var c = S.check; return S.hygList.main.count > 0 && !!c.askOk && !!c.wri && !!c.explain && !!c.rx && !!c.breath && !!c.spo2 && !!c.vitals && !!c.cuffOk; }
  function setupReady() { var p = S.setup; return !!p.posOk && !!p.ppe.mask && !!p.ppe.goggles && !!p.drape && !!p.open && !!p.mixOk; }
  function removeReady() { var rm = S.remove; return !!rm.glove && !!rm.gauzeOff && !!rm.observe && !!rm.secretion && (S.branch !== 'infection' || !!rm.report); }
  function innerReady() { var x = S.inner; return !!x.glove && !!x.hold && !!x.lock && !!x.pulled && !!x.observe && !!x.suction; }
  function cleanReady() { var x = S.clean; return !!x.dipped && !!x.soakDone && !!x.brushed && !!x.rinsed && !!x.dried; }
  function reinsertReady() { var x = S.reinsert; return !!x.inserted && !!x.locked && !!x.tug && !!x.assessed; }
  function stomaReady() { var x = S.stoma; return !!x.cleaned && !!x.dried && !!x.ygauze; }
  function tieReady() { var x = S.tie; return !!x.newTie && !!x.oldCut && x.finger >= 1; }
  function manageReady() {
    var mg = S.manage;
    if (!(mg.glove && mg.kit && mg.monitor && mg.position && mg.decannOk)) return false;
    if (S.branch !== 'normal') { if (!BRANCH_ACT[S.branch].every(function (r) { return mg.act[r[0]]; })) return false; }
    return S.hygList.fin.count > 0;
  }
  function paintCta() {
    if (!M) return;
    var i = curStepIdx(), id = STEPS[i].id, h = '';
    if (S.complete) {
      h = '<button type="button" class="trach-cta sub" data-act="trach-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      h = '<button type="button" class="trach-cta" data-act="trach-prep-done"' + (S.prep.sel.length >= okN ? '' : ' disabled') + '>준비 완료 →</button>';
    } else if (id === 'check') h = '<button type="button" class="trach-cta" data-act="trach-check-done"' + (S.hygList.main.count > 0 ? '' : ' disabled') + '>확인 완료 →</button>';
    else if (id === 'setup') h = '<button type="button" class="trach-cta" data-act="trach-setup-done">확인 완료 →</button>';
    else if (id === 'remove') h = '<button type="button" class="trach-cta" data-act="trach-remove-done">확인 완료 →</button>';
    else if (id === 'inner') h = '<button type="button" class="trach-cta" data-act="trach-inner-done">확인 완료 →</button>';
    else if (id === 'clean') h = '<button type="button" class="trach-cta" data-act="trach-clean-done">확인 완료 →</button>';
    else if (id === 'reinsert') h = '<button type="button" class="trach-cta" data-act="trach-reinsert-done">확인 완료 →</button>';
    else if (id === 'stoma') h = '<button type="button" class="trach-cta" data-act="trach-stoma-done">확인 완료 →</button>';
    else if (id === 'tie') h = '<button type="button" class="trach-cta" data-act="trach-tie-done">확인 완료 →</button>';
    else if (id === 'manage') h = '<button type="button" class="trach-cta" data-act="trach-manage-done">간호 완료 →</button>';
    else if (id === 'recordstep') h = '<button type="button" class="trach-cta" data-act="trach-open-record">간호기록지 작성 →</button>';
    M.refs.cta.innerHTML = h;
  }

  /* ═══════════════════════════════════════════════════════════════
     v2.58.0 — 홀드 · 커프 슬라이더 · 문지름(솔질·절개 부위 소독) · 루프
     ═══════════════════════════════════════════════════════════════ */
  function holdRelease(silent) {
    if (!S || !S.hold) return;
    var hk = S.hold.k; S.hold = null;
    var reset = false;
    if (hk === 'soak15' && S.clean && !S.clean.soakDone) { S.clean.soakT = 0; reset = true; if (!silent) toast('꾹 누르고 있어야 분비물이 용해돼요 — 1.5초 이상 유지', 'info'); }
    var hb = document.getElementById('trach-hold-btn'); if (hb) hb.classList.remove('holding');
    var dhb = document.querySelector('.trach-dhot.holding'); if (dhb) dhb.classList.remove('holding');
    if (reset) { paintOverlay(); instRefresh(); }
  }
  function updateLive(dt) {
    if (!S || !M) return;
    dt = dt || 0;
    if (!S.hold) return;
    var hk = S.hold.k, sid = STEPS[curStepIdx()].id;
    if (hk === 'soak15') {
      if (sid !== 'clean' || !S.clean.dipped || S.clean.soakDone) { S.hold = null; return; }
      S.clean.soakT = Math.min(SOAK_HOLD, (S.clean.soakT || 0) + dt);
      var b = document.getElementById('trach-hold-bar'); if (b) b.style.width = Math.round(S.clean.soakT / SOAK_HOLD * 100) + '%';
      if (S.clean.soakT >= SOAK_HOLD) {
        S.hold = null; S.clean.soakDone = true; fx('tap');
        toast('H₂O₂ 1:2 용액에 담가 불리기 ✓ — 이제 세척 구역을 문질러 솔질하세요', 'ok');
        paintOverlay(); paintCta(); instRefresh();
      }
    }
  }
  /* 커프 압력 슬라이더 (10~40 cmH₂O, 적정 20~30 · 25) */
  function cuffFromClient(cx) {
    var tr = document.getElementById('trach-cufftrack'); if (!tr || !S || !S.check) return;
    var r = tr.getBoundingClientRect(); if (r.width < 10) return;
    var f = Math.max(0, Math.min(1, (cx - r.left) / r.width));
    var val = Math.round(CUFF_MIN + f * (CUFF_MAX - CUFF_MIN));
    S.check.cuff = val; S.check.cuffSet = true;
    var pct = clamp((val - CUFF_MIN) / (CUFF_MAX - CUFF_MIN), 0, 1) * 100;
    var kn = document.getElementById('trach-cuffknob'); if (kn) kn.style.left = pct.toFixed(1) + '%';
    var fl = document.getElementById('trach-cufffill'); if (fl) fl.style.width = pct.toFixed(1) + '%';
    var vv = document.getElementById('trach-cuffval'); if (vv) vv.textContent = val + ' cmH₂O';
  }
  function cuffCheck() {
    if (!S || !S.check) return;
    if (!S.check.cuffSet) return;
    var v = S.check.cuff;
    var ok = v >= CUFF_LO && v <= CUFF_HI;
    S.check.cuffOk = ok;
    if (ok) { fx('tap'); toast('커프 압력 ' + v + ' cmH₂O ✓ — 20~30 cmH₂O 유지 확인', 'ok'); }
    else { fx('warn'); toast('커프 압력 ' + v + ' cmH₂O — 20~30 cmH₂O(적정 25) 범위로 슬라이더를 맞추세요', 'info'); }
    paintOverlay(); paintCta(); instRefresh();
  }
  /* 문지름 — 6/11 솔질(거리 누적) · 8/11 절개 부위 소독(안쪽→바깥쪽 방사 진행) */
  function scrubBrushMove(uv) {
    var cl = S.clean, d = S && S.drag;
    if (!cl || !d || d.kind !== 'brush' || cl.brushed) return;
    if (!cl.dipped || !cl.soakDone) return;
    if (!inZone(uv.u, uv.v, POS.brushZone)) { d.bp = null; return; }
    if (!d.bp) { d.bp = { x: uv.x, y: uv.y }; return; }
    var dist = Math.sqrt((uv.x - d.bp.x) * (uv.x - d.bp.x) + (uv.y - d.bp.y) * (uv.y - d.bp.y));
    d.bp = { x: uv.x, y: uv.y };
    if (dist < 0.5) return;
    var f = frameBox(); if (!f || !f.w) return;
    cl.brushPx = (cl.brushPx || 0) + Math.min(dist, 36);
    cl.brushProg = clamp(cl.brushPx / f.w, 0, BRUSH_NEED);
    var bar = document.getElementById('trach-brush-bar'); if (bar) bar.style.width = pctBar(cl.brushProg, BRUSH_NEED);
    var val = document.getElementById('trach-brushval'); if (val) val.textContent = pctBar(cl.brushProg, BRUSH_NEED);
    if (cl.brushProg >= BRUSH_NEED) {
      cl.brushed = true; fx('hyg_scrub');
      toast('솔질 완료 ✓ — 파이프클리너로 안쪽·구멍까지 깨끗하게 닦음', 'ok');
      paintOverlay(); paintCta(); instRefresh();
    }
  }
  function stomaRadius(uv) {
    var nx = (uv.u - POS.stomaZone.x) / POS.stomaZone.rx;
    var ny = (uv.v - POS.stomaZone.y) / POS.stomaZone.ry;
    return Math.sqrt(nx * nx + ny * ny);
  }
  function scrubStomaMove(uv) {
    var st = S.stoma, d = S && S.drag;
    if (!st || !d || d.kind !== 'stoma' || st.cleaned) return;
    if (st.swabDone) return;
    var r = stomaRadius(uv);
    if (r > 1.05) { d.sr = null; return; }
    var pr = d.sr == null ? r : d.sr;
    d.sr = r;
    var dr = r - pr;
    if (dr > 0.001) {
      st.scrubProg = Math.min(SWAB_NEED, (st.scrubProg || 0) + dr);
      var bar = document.getElementById('trach-swab-bar'); if (bar) bar.style.width = pctBar(st.scrubProg, SWAB_NEED);
      var val = document.getElementById('trach-swabval'); if (val) val.textContent = pctBar(st.scrubProg, SWAB_NEED);
      if (st.scrubProg >= SWAB_NEED - 1e-6) {
        if (st.swabs === 1) {
          st.swabDone = true; fx('hyg_scrub');
          toast('소독솜 1개 사용 완료 — 새 소독솜으로 교체하세요 (한 번에 1개씩 새로!)', 'ok');
          paintOverlay(); paintCta(); instRefresh();
        } else {
          st.cleaned = true; fx('ok');
          toast('안→밖 소독 완료 ✓ — 절개 부위 깨끗하게 소독됨', 'ok');
          paintOverlay(); paintCta(); instRefresh();
        }
      }
    } else if (dr < -0.001) {
      if ((st.scrubProg || 0) <= 0.01) {
        d.inward = (d.inward || 0) + (-dr);
        if (d.inward > 0.35) {
          d.inward = 0;
          addErr('stoma-outin', '소독 방향 오류 — 바깥쪽에서 절개 부위(안쪽)로 닦으면 감염이 절개 부위로 퍼집니다. 절개 부위(안쪽)에서 바깥쪽으로 원형·방사형으로 닦습니다 (−2)', 'stoma-outin', 2);
        }
      }
    }
  }
  function scrubEnd() {
    var d = S && S.drag; if (d && d.kind === 'brush' && d.acc != null) { /* 진행률은 brushProg에 유지 */ }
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

  /* ═══════════════════════════════════════════════════════════════
     모달: 손위생 · EMR · 간호기록지 · 성적표 · 나가기 확인
     ═══════════════════════════════════════════════════════════════ */
  function hygState() {
    if (!S) return null;
    if (S._hygKey && S.hygList[S._hygKey]) return S.hygList[S._hygKey];
    return null;
  }
  function openHyg(key, method) {
    if (!S || !S.hygList[key]) return;
    S._hygKey = key; S._hygMethod = method || 'gel';
    var hy = S.hygList[key]; hy.open = true; hy.phase = 'idle'; hy.method = method || 'gel'; hy.step = 0; hy.prog = 0; hy.moved = 0; hy.need = 0; hy.down = false; hy.doneSteps = [];
    if (S.drag && S.drag.mode === 'hyg') S.drag = null; syncModals();
  }
  function closeHyg() {
    var hy = hygState();
    if (hy) { hy.open = false; hy.phase = 'idle'; hy.down = false; hy.moved = 0; }
    S._hygKey = null; if (S.drag && S.drag.mode === 'hyg') S.drag = null; syncModals();
  }
  function hygStart() {
    var hy = hygState(); if (!hy) return;
    hy.phase = 'step'; hy.step = 0; hy.prog = 0; hy.moved = 0; hy.need = 0; hy.down = false; hy.doneSteps = [];
    fx(hy.method === 'gel' ? 'hyg_pump' : 'tap'); syncModals();
  }
  function hygInRing(hy, px, py, w, h) {
    var cur = HYG_STEPS[Math.min(5, hy.step)]; if (!cur) return false;
    var cx = cur.cx * w, cy = cur.cy * h;
    var nx = (px - cx) / (w * 0.15), ny = (py - cy) / (h * 0.24);
    return (nx * nx + ny * ny) <= 1.0;
  }
  function hygMove(cx, cy) {
    var hy = hygState(); var d = S && S.drag;
    if (!M || !hy || hy.phase !== 'step' || !d || d.mode !== 'hyg') return;
    var f = document.querySelector('.trach-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.trach-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('trach-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
    if (hy.moved >= need) {
      fx('hyg_scrub');
      hy.doneSteps.push(hy.step); hy.moved = 0; hy.prog = 0; hy.step++;
      if (hy.step >= 6) { finishHyg(); return; }
      syncModals();
    }
  }
  function finishHyg() {
    var key = S._hygKey, hy = hygState();
    hy.phase = 'done'; hy.open = false; hy.down = false; hy.moved = 0; hy.prog = 0;
    if (S.drag && S.drag.mode === 'hyg') S.drag = null;
    fx('ok');
    hy.count = (hy.count || 0) + 1;
    S._hygKey = null;
    syncModals(); paintHud(); paintCta(); instRefresh(); paintOverlay();
    var msg = key === 'main' ? '손위생 완료 ✓ (6단계)' : '마무리 손위생 완료 ✓';
    toast(msg, 'ok');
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
    var h = '<div class="trach-cover" id="trach-hyg-cover"><div class="trach-hygcard">' +
      '<div class="trach-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="trach-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="trach-hyg-body">' +
        '<div class="trach-hyg-frame" id="trach-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
          '<svg class="trach-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="trach-hyg-img" id="trach-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="trach-hyg-ring" id="trach-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="trach-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="trach-hyg-step">' + methodName + '</div><div class="trach-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="trach-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="trach-hyg-cta"><button type="button" data-act="trach-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="trach-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="trach-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="trach-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="trach-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="trach-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="trach-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, e = S.emr || {};
    return '<div class="trach-emr" id="trach-emr"><div class="trach-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="trach-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="trach-emr-sec"><div class="h">대상자</div>' +
        '<div class="trach-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="trach-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="trach-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="trach-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="trach-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="trach-emr-row"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div></div>' +
      '<div class="trach-emr-sec"><div class="h">처방 · 기관절개관 관리 기준</div>' +
        '<div class="trach-emr-rx">' + esc(S.rxText) + '</div>' +
        (e.order ? '<div class="trach-emr-row" style="margin-top:4px;"><span>처방</span><b>' + esc(e.order) + '</b></div>' : '') +
        (e.note ? '<div class="trach-emr-row"><span>메모</span><b>' + esc(e.note) + '</b></div>' : '') +
        '<div class="trach-emr-row"><span>기관절개관</span><b>' + esc(S.patientGroup) + ' · ' + esc(S.tubeSize) + ' · 커프 압력 ' + esc(S.cuffRange) + ' 유지 · 우발 발관 대비 응급 세트 확인</b></div>' +
        '<div class="trach-emr-row"><span>체위·보호구</span><b>반좌위(상체 30~45°) · 마스크·보안경 착용 · 가슴 위 방수포 · 드레싱 세트 무균적으로 열기</b></div>' +
        '<div class="trach-emr-row"><span>세척액·내관 세척</span><b>H₂O₂ : 생리식염수 = 1 : 2 용액에 담가 분비물 용해 → 파이프클리너·세척솔로 닦기 → 멸균 생리식염수로 헹굼 → 마른 멸균 거즈로 물기 제거·건조 · 수돗물·거품 남은 재삽입 금지</b></div>' +
        '<div class="trach-emr-row"><span>내관 분리·재삽입</span><b>한 손으로 외관 고정 → 다른 손으로 잠금장치를 열어 내관 분리(주변 분비물 양·색·냄새 확인) → 삽입 후 잠금장치 “딸깍” 확인 · 외관 안 잡고 당기기 금지</b></div>' +
        '<div class="trach-emr-row"><span>절개 부위 소독</span><b>절개 부위(안쪽) → 바깥쪽 원형·방사형 · 소독솜은 한 번에 한 개씩 새로 · 마른 거즈로 가볍게 두드려 건조 · 전용 Y거즈(일반 거즈 자르지 않음) · 알코올 솜 금지</b></div>' +
        '<div class="trach-emr-row"><span>고정끈(Tie)</span><b>새 고정끈을 먼저 연결·고정한 뒤 헌 끈 제거(가위 끝은 대상자 쪽이 아닌 바깥으로) · 목과 끈 사이 손가락 1~2개 여유</b></div>' +
        '<div class="trach-emr-row"><span>이상 반응</span><b>감염 징후(발적·삼출물·부종·악취) · 내관 막힘(호흡곤란·청색증) · 저산소(SpO₂ 급락·서맥) · 출혈(선홍색 혈성 분비물) · 커프 공기 누출 · 소아 불안 → 즉시 대처·담당 의료진 보고</b></div>' +
        '<div class="trach-emr-row"><span>우발 발관</span><b>스토마를 멸균 거즈로 덮고(손으로 막지 않음) 즉시 의료진 호출·응급 기관절개 세트 준비·Ambu bag으로 환기</b></div>' +
        '<div class="trach-emr-row"><span>마무리</span><b>사용 물품 의료폐기물통 분리배출 · 장갑 말아 벗기 · 절개 부위·고정·호흡음·SpO₂ 최종 확인 · 체위·호출벨 · 마무리 손위생(6단계)</b></div></div>' +
      '</div>';
  }
  function ccLine() {
    var c = String((S.patient && S.patient.cc) || '').trim();
    if (/호소함/.test(c)) return c;
    return c + ' — 기관절개관 관리(Tracheostomy care) 필요를 호소함';
  }
  function secDescOf() {
    if (S.branch === 'infection') return '누런 농성 삼출물·점도 높음 · 다량, 악취';
    if (S.branch === 'obstruction') return '점도 매우 높은 가피·담황색 점액 · 내관 막힘';
    if (S.branch === 'desat') return '담황색·점도 있는 분비물 · 다량';
    if (S.branch === 'bleed') return '선홍색 혈성 분비물 · 다량';
    if (S.branch === 'cuffleak') return '흰 거품 섞인 담황색 분비물 · 중등도';
    if (S.branch === 'agitation') return '맑은 점액성 분비물 · 소량';
    return '담황색·점도 중등도 · 소량~중등도, 냄새 없음';
  }
  function skinDescOf() {
    if (S.branch === 'infection') return '발적·부종·누런 농성 삼출물·악취 있음 — 담당 의료진에게 보고함';
    return '발적·삼출물·부종 없음 — 건조·깨끗함';
  }
  function respTextOf() {
    if (S.branch === 'infection') return '절개 부위 발적·누런 삼출물 확인 — 소독·드레싱 후 담당 의료진에게 감염 징후 보고함';
    if (S.branch === 'obstruction') return '내관 막힘으로 호흡곤란·청색증(SpO₂ ' + S.spo2Post + '%) — 즉시 내관 제거·응급 기관절개 세트 준비·의료진 호출·고유량 산소 적용, 회복 경과 기록함';
    if (S.branch === 'desat') return 'SpO₂ ' + S.spo2Post + '% 급락·서맥(HR ' + S.hrPost + '회/분) — 즉시 중단·100% 산소 재산소화·담당 의료진 보고, 회복 확인함';
    if (S.branch === 'bleed') return '선홍색 혈성 분비물 다량 — 자극 최소화·산소화 후 출혈 양 확인, 담당 의료진에게 즉시 보고함';
    if (S.branch === 'cuffleak') return '커프 주변 공기 누출음·SpO₂ ' + S.spo2Post + '% 저하 — 커프 압력·관 위치 확인·흡인·산소 공급 후 담당 의료진에게 보고함';
    if (S.branch === 'agitation') return '소아 울음·고개 움직임으로 관이 당겨짐 — 보호자와 협력해 안정·고개 중립 유지·관 고정 강화 후 천천히 시행함';
    return '관리 후 SpO₂ ' + S.spo2Post + '% 유지·호흡음 깨끗·절개 부위 양호, 편안해함 — 처방 유지';
  }
  var RECORD_RESPS_UI = [
    '관리 후 SpO₂ 유지·호흡음 깨끗·절개 부위 양호, 편안해함 — 처방 유지',
    '절개 부위 발적·누런 삼출물 확인 — 소독·드레싱 후 담당 의료진에게 감염 징후 보고함',
    '내관 막힘으로 호흡곤란·청색증 발생 — 즉시 내관 제거·응급 세트 준비·의료진 호출·고유량 산소 적용 후 SpO₂ 회복 확인함',
    '조작 중 SpO₂ 급락·서맥 — 즉시 중단·100% 산소 재산소화·담당 의료진 보고, HR·SpO₂ 회복 확인함',
    '선홍색 혈성 분비물 확인 — 자극 최소화·산소화 후 출혈 양 확인, 담당 의료진에게 즉시 보고함',
    '커프 주변 공기 누출 소리·SpO₂ 저하 — 커프 압력·관 위치 확인·흡인·산소 공급 후 담당 의료진에게 보고함',
    '소아 울음·고개 움직임 — 보호자와 협력해 안정·고개 중립 유지·관 고정 강화 후 천천히 시행함'
  ];
  function recordRespList() {
    var first = RECORD_RESPS_UI[0];
    if (S.branch === 'infection') first = RECORD_RESPS_UI[1];
    else if (S.branch === 'obstruction') first = RECORD_RESPS_UI[2];
    else if (S.branch === 'desat') first = RECORD_RESPS_UI[3];
    else if (S.branch === 'bleed') first = RECORD_RESPS_UI[4];
    else if (S.branch === 'cuffleak') first = RECORD_RESPS_UI[5];
    else if (S.branch === 'agitation') first = RECORD_RESPS_UI[6];
    var out = [first];
    RECORD_RESPS_UI.forEach(function (t) { if (t !== first) out.push(t); });
    return out;
  }
  function recordHTML() {
    var r = S.record, p = S.patient;
    var RCHECKS = recordChecks();
    var doneN = r.checks.filter(Boolean).length;
    var h = '<div class="trach-cover" id="trach-rec-cover"><div class="trach-record">' +
      '<div class="trach-rec-hd"><b>🗒 간호기록지 · 기관절개관 관리(Tracheostomy care)</b><span class="stamp">' + stampText() + '</span><button type="button" class="x" data-act="trach-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;color:#24383c;">×</button></div>' +
      '<div class="trach-rec-body">' +
        '<div class="trach-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="trach-rec-cc"><span>주호소(c.c)</span><b>' + esc(ccLine()) + '</b></div>' +
        '<div class="trach-rec-sec"><div class="lb">기관절개관 관리 기록 <em>직접 확인·수행한 내용</em></div><div class="trach-rec-grid">' +
          '<div class="trach-rec-field"><span>처방 · 진단</span><b>' + esc(rxSummary()) + ' · ' + esc(p.dx) + '</b></div>' +
          '<div class="trach-rec-field"><span>체위 · 보호구 · 세척액</span><b>반좌위(30~45°) · 마스크·보안경 · 방수포 · H₂O₂:생리식염수=1:2</b></div>' +
          '<div class="trach-rec-field"><span>내관 상태</span><b>외관 고정 후 잠금장치 열고 분리 → H₂O₂ 1:2 용해·세척 → 생리식염수 헹굼·건조 → 재삽입 후 잠금 “딸깍” 확인 · ' + esc(S.tubeSize) + '</b></div>' +
          '<div class="trach-rec-field"><span>분비물 양 · 색 · 점도 · 냄새</span><b>' + esc(secDescOf()) + '</b></div>' +
          '<div class="trach-rec-field"><span>절개 부위 피부</span><b>' + esc(skinDescOf()) + '</b></div>' +
          '<div class="trach-rec-field"><span>Y거즈 · 고정끈</span><b>새 전용 Y거즈(자르지 않음) · 새 고정끈 먼저 연결 후 헌 끈 제거 · 손가락 1~2개 여유</b></div>' +
          '<div class="trach-rec-field"><span>SpO₂ · HR · 호흡음</span><b>관리 전 SpO₂ ' + S.spo2Init + '% · HR ' + S.hrInit + '회/분 → 관리 후 SpO₂ ' + S.spo2Post + '% · HR ' + S.hrPost + '회/분 · ' + esc(BRANCH_LABEL[S.branch]) + '</b></div>' +
          '<div class="trach-rec-field"><span>대상자 반응</span><b>' + esc(respTextOf()) + '</b></div>' +
          '<div class="trach-rec-field"><span>마무리</span><b>의료폐기물통 분리배출 · 마무리 손위생(6단계) · 최종 확인 · 체위·호출벨</b></div>' +
        '</div></div>' +
        '<div class="trach-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RCHECKS.length + '</em></div><div class="trach-rec-checks">';
    RCHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="trach-rec-check' + (on ? ' on' : '') + '" data-act="trach-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="trach-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="trach-rec-resps">';
    recordRespList().forEach(function (t) { h += '<button type="button" class="trach-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="trach-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="trach-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="trach-rec-note" id="trach-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="trach-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="trach-rec-submit"' + (doneN === RCHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var h = '<div class="trach-cover" id="trach-res-cover"><div class="trach-result">' +
      '<div class="trach-res-top">' +
        '<div class="trach-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="trach-res-title"><div class="k">핵심기본간호술 4.1판 · 평가항목 19</div><h2>19 기관절개관 관리(Tracheostomy care)</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="trach-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="trach-res-body">' +
        '<div class="trach-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="trach-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="trach-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="trach-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="trach-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="trach-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      '<div class="trach-res-ft"><button type="button" class="retry" data-act="trach-retry">다시 연습하기</button><button type="button" class="exit" data-act="trach-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="trach-cover trach-exitcover" id="trach-exitcover"><div class="trach-exitcard" role="dialog" aria-modal="true" aria-labelledby="trach-exit-title">' +
      '<div class="trach-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="trach-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="trach-exit-actions"><button type="button" class="stay" data-act="trach-exit-stay">계속 연습</button><button type="button" class="leave" data-act="trach-exit-leave">나가기</button></div>' +
      '</div></div>';
  }
  function syncModals() {
    if (!M) return;
    var h = '';
    if (S.done && S.result) h = resultHTML();
    else if (S.record.open) h = recordHTML();
    else if (S._hygKey) h = hygHTML();
    if (S.emrOpen && !(S.done && S.result)) h += emrHTML();
    if (M.exitAsk) h += exitAskHTML();
    try { M.root.setAttribute('data-emr', S.emrOpen ? '1' : '0'); } catch (eEm) {}
    M.refs.fx.innerHTML = h;
    var __hi = M.refs.fx.querySelector('#trach-hyg-img');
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
    if (id === 'check') S.check = newCheck();
    if (id === 'setup') S.setup = newSetup();
    if (id === 'remove') S.remove = newRemove();
    if (id === 'inner') S.inner = newInner();
    if (id === 'clean') S.clean = newClean();
    if (id === 'reinsert') S.reinsert = newReinsert();
    if (id === 'stoma') S.stoma = newStoma();
    if (id === 'tie') S.tie = newTie();
    if (id === 'manage') S.manage = newManage();
    if (id === 'recordstep') S.record = newRecord();
    S.lastStepAt = Date.now();
    paintAll();
  }
  function completeStep(msg) {
    if (!S || S.done || S.complete) return;
    fx('ok');
    var i = curStepIdx();
    if (msg) toast(msg + ' ✓', 'ok');
    S.drag = null; S.armed = null; S.hold = null;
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(19, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(),
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(19, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__TRACHSIM_SESSION = { key: (window.__TRACHSIM_SESSION && window.__TRACHSIM_SESSION.key) || '19trach|practice', S: S };
    try { M.refs.toasts.innerHTML = ''; } catch (eT) {}
    ghostHide();
    S.emrOpen = false; S._hygKey = null; S.drag = null; S.hold = null; S.armed = null;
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
    M.homeBtn = M.root.querySelector('.trach-home');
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
      if (S._hygKey) { closeHyg(); try { e.preventDefault(); } catch (er2) {} return; }
      if (S.record.open && !S.record.submitted) { S.record.open = false; syncModals(); paintCta(); try { e.preventDefault(); } catch (er3) {} return; }
    }
  }
  function ghostShow(kind, x, y) {
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'trach-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
  function dragIcon(k) {
    if (k === 'band') return 'band';
    if (k === 'mask' || k === 'goggles') return 'ppe';
    if (k === 'drape') return 'drape';
    if (k === 'h2o2') return 'h2o2';
    if (k === 'saline') return 'saline';
    if (k === 'cleangloves') return 'cleangloves';
    if (k === 'oldgauze') return 'ygauze';
    if (k === 'sterilegloves') return 'gloves';
    if (k === 'innercannula' || k === 'cleaninner' || k === 'reininner') return 'innercannula';
    if (k === 'suction') return 'suction';
    if (k === 'drygauze') return 'gauze';
    if (k === 'swab') return 'swab';
    if (k === 'newygauze') return 'ygauze';
    if (k === 'newtie') return 'tie';
    if (k === 'scissors') return 'scissors';
    if (k === 'finger') return 'finger';
    if (k === 'usedglove') return 'gloves';
    if (k === 'usedkit') return 'wastebin';
    return 'box';
  }
  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'trach-hyg-cover') { closeHyg(); return; }
    if (t.id === 'trach-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.trach-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.trach-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#trach-fx')) return;
    if (S.complete && t.closest && t.closest('#trach-frame')) return;
    if (S.done) return;
    /* ── 홀드 버튼 (H₂O₂ 1:2 용액에 담가 불리기) ── */
    var hb = t.closest && t.closest('.trach-holdbtn');
    if (hb) {
      try { e.preventDefault(); } catch (erH) {}
      S.hold = { k: hb.getAttribute('data-hold'), id: e.pointerId == null ? 1 : e.pointerId };
      hb.classList.add('holding');
      fx('tap');
      return;
    }
    var dhb = t.closest && t.closest('.trach-dhot[data-hold]');
    if (dhb) {
      try { e.preventDefault(); } catch (erD) {}
      S.hold = { k: dhb.getAttribute('data-hold'), id: e.pointerId == null ? 1 : e.pointerId };
      dhb.classList.add('holding');
      fx('tap');
      return;
    }
    var i = curStepIdx(), id = STEPS[i].id;
    /* ── 무대 드래그 아이템 ── */
    var di = t.closest && t.closest('.trach-ditem');
    if (di) {
      if (S.complete) return;
      var dk = di.getAttribute('data-drag');
      if (dk) { S.drag = { mode: 'ditem', k: dk, x0: e.clientX, y0: e.clientY, moved: false, icon: dragIcon(dk) }; try { e.preventDefault(); } catch (erJ) {} return; }
    }
    /* ── 커프 압력 슬라이더 ── */
    var cuffEl = t.closest && t.closest('#trach-cuffknob, #trach-cufftrack');
    if (cuffEl) {
      if (id !== 'check' || S.check.cuffOk) return;
      S.drag = { mode: 'cuffslide', id: e.pointerId == null ? 1 : e.pointerId };
      cuffFromClient(e.clientX);
      try { e.preventDefault(); } catch (erL) {}
      return;
    }
    /* ── 문지름 구역 (솔질 · 절개 부위 소독) ── */
    var scz = t.closest && t.closest('.trach-scrubzone');
    if (scz) {
      var kind = scz.getAttribute('data-scrub');
      if (kind === 'brush') {
        if (!S.clean.dipped || !S.clean.soakDone) { toast('먼저 내관을 H₂O₂ 1:2 용액에 담그고 불리세요', 'info'); return; }
        if (S.clean.brushed) return;
        S.drag = { mode: 'scrub', kind: 'brush', bp: null, acc: 0 };
        try { e.preventDefault(); } catch (erS) {}
        return;
      }
      if (kind === 'stoma') {
        if (S.stoma.swabs === 0) { toast('소독솜을 절개 부위(문지름 구역)로 끌어다 놓으세요', 'info'); return; }
        if (S.stoma.swabDone) {
          addErr('stoma-reuse', '소독솜 재사용 — 한 소독솜으로 여러 번 닦으면 오염을 옮깁니다. 소독솜은 한 번에 한 개씩 새로 바꿔 사용합니다 (−2)', 'stoma-reuse', 2);
          return;
        }
        var uvS0 = uvFromClient(e.clientX, e.clientY);
        S.drag = { mode: 'scrub', kind: 'stoma', sr: uvS0 ? stomaRadius(uvS0) : 0, inward: 0 };
        try { e.preventDefault(); } catch (erS2) {}
        return;
      }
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
    if (S.drag && S.drag.mode === 'cuffslide') { cuffFromClient(e.clientX); return; }
    if (S.drag && S.drag.mode === 'scrub') {
      var uvS = uvFromClient(e.clientX, e.clientY); if (!uvS) return;
      if (S.drag.kind === 'brush') scrubBrushMove(uvS); else scrubStomaMove(uvS);
      return;
    }
    if (!S.drag || S.drag.mode !== 'ditem') return;
    var d = S.drag;
    if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) { d.moved = true; ghostShow(d.icon, e.clientX, e.clientY); }
    if (d.moved) ghostShow(d.icon, e.clientX, e.clientY);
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
      if (e.type === 'pointercancel' || S.hold.id == null || e.pointerId === S.hold.id) holdRelease(false);
    }
    var d = S.drag; if (!d) return;
    if (d.mode === 'cuffslide') { S.drag = null; cuffCheck(); return; }
    if (d.mode === 'scrub') { S.drag = null; scrubEnd(); return; }
    if (d.mode === 'ditem') {
      var uv = uvFromClient(e.clientX, e.clientY);
      S.drag = null; ghostHide();
      M._supUntil = performance.now() + 240;
      if (d.moved && uv) dropDitem(uv, d.k);
      return;
    }
  }
  function onInputRoot(e) {
    var t = e.target; if (!t) return;
    if (t.id === 'trach-rec-note' && S.record) { S.record.note = t.value; return; }
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'trach-exitcover' || (tgtC.classList && tgtC.classList.contains('trach-cover')))) return;
    }
    if (e.target && e.target.id === 'trach-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#trach-emr') && !e.target.closest("[data-act='trach-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#trach-emr') && !e.target.closest("[data-act='trach-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var trIt = e.target.closest && e.target.closest('.trach-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key = trIt.getAttribute('data-tool');
      if (key === 'item') {
        var idx = Number(trIt.getAttribute('data-i')); var it = S.items[idx]; if (!it) return;
        if (!it.ok) {
          if (S.prep.wrong.indexOf(idx) < 0) {
            S.prep.wrong.push(idx);
            addErr('wrong-item', it.err || ('불필요한 물품: ' + it.name), 'prep-' + idx);
          }
          paintTray(); paintOverlay(); paintCta(); return;
        }
        if (S.prep.selMap[idx]) { delete S.prep.selMap[idx]; S.prep.sel = S.prep.sel.filter(function (x) { return x !== idx; }); fx('tap'); }
        else {
          var okN0 = S.items.filter(function (x) { return x.ok; }).length;
          if (S.prep.sel.length >= okN0) { toast('카트 선반이 가득 찼어요', 'info'); return; }
          S.prep.selMap[idx] = true; S.prep.sel.push(idx); fx('pick');
        }
        paintTray(); paintOverlay(); paintCta(); return;
      }
    }
  }

  function handleAct(act, el) {
    var i = curStepIdx(), id = curStep().id;
    if (!act) return;
    if (act === 'trach-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'trach-exit-stay') { stayInSim(); return; }
    if (act === 'trach-exit-leave') { exitToHome(); return; }
    if (act === 'trach-count-skip') { skipCountdown(); return; }
    if (act === 'trach-retry') { retry(); return; }
    if (act === 'trach-exit') { exitToHome(); return; }
    if (act === 'trach-hyg') {
      var mth = el ? el.getAttribute('data-m') : 'gel';
      if (id === 'check') openHyg('main', mth);
      else if (id === 'manage') openHyg('fin', mth);
      else toast('이 단계에서는 상단 손위생 버튼이 필요하지 않아요', 'info');
      return;
    }
    if (act === 'trach-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'trach-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'trach-hyg-close') { closeHyg(); return; }
    if (act === 'trach-hyg-start') { hygStart(); return; }
    if (S.complete) return;

    /* ── 1/11 물품 준비 ── */
    if (act === 'trach-prep-done') {
      if (id !== 'prep') return;
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var missP = S.items.filter(function (it) { return it.ok && !S.prep.selMap[it.i]; });
      if (S.prep.sel.length < okN) { addErr('prep-miss', '물품 준비 누락 — ' + missP[0].name + ' 등 ' + missP.length + '개가 빠졌어요 (−2)', 'prep-miss', 2); return; }
      completeStep('물품 준비 완료'); return;
    }
    /* ── 2/11 손위생·대상자 확인·처방 대조·호흡 상태 사정 ── */
    if (act === 'trach-ask') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [손소독제]·[물과 비누]', 'info'); return; }
      var ak = el.getAttribute('data-k'); S.check.ask = ak;
      if (ak === 'open') { S.check.askOk = true; fx('tap'); toast('개방형 질문 ✓ — “성함을 말씀해 주세요”', 'ok'); }
      else { S.check.askOk = false; addErr('ask-closed', '폐쇄형 질문은 대상자 확인 오류를 줄 수 있습니다 — “성함을 말씀해 주세요”로 개방형 질문을 하세요 (−2)', 'ask-closed', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-ck') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [손소독제]·[물과 비누]', 'info'); return; }
      var ck = el.getAttribute('data-k');
      if (S.check[ck]) return;
      S.check[ck] = true; fx('tap');
      if (ck === 'explain') toast('목적·절차 설명 ✓ — 기관절개관 관리의 목적과 절차 안내', 'ok');
      else if (ck === 'rx') toast('처방 확인 ✓ — ' + rxSummary(), 'ok');
      else if (ck === 'breath') toast('호흡 상태·호흡음·분비물 사정 ✓ — 그르렁거림·가래 끼는 소리 확인', 'ok');
      else if (ck === 'vitals') toast('활력징후·관 위치·고정 상태 확인 ✓ — HR ' + S.hrInit + ' · RR ' + S.rrInit + ' · BP ' + S.sysInit + '/' + S.diaInit + ' · BT ' + S.btInit + '℃ · ' + S.tubeSize + ' · 커프 ' + S.cuffRange, 'ok');
      else if (ck === 'spo2') toast('SpO₂ 측정 ✓ — 기준값 SpO₂ ' + S.spo2Init + '%', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '손위생(6단계)을 먼저 수행하세요 (−2)', 'check-hyg', 2); return; }
      var cmiss = [];
      if (!S.check.askOk) cmiss.push('개방형 질문'); if (!S.check.wri) cmiss.push('입원팔찌↔처방 대조');
      if (!S.check.explain) cmiss.push('설명'); if (!S.check.rx) cmiss.push('처방 확인');
      if (!S.check.breath) cmiss.push('호흡 사정'); if (!S.check.spo2) cmiss.push('SpO₂ 측정');
      if (!S.check.vitals) cmiss.push('활력징후·관 위치 확인'); if (!S.check.cuffOk) cmiss.push('커프 압력 20~30 cmH₂O');
      if (cmiss.length) { addErr('check-miss', '확인·사정 누락 — ' + cmiss.join(' · ') + ' (−2)', 'check-miss', 2); return; }
      completeStep('손위생·대상자 확인·처방 확인·호흡 상태 사정 완료 — 커프 압력 ' + S.check.cuff + ' cmH₂O'); return;
    }
    /* ── 3/11 체위(반좌위)·보호구·멸균 영역 세팅 ── */
    if (act === 'trach-pos') {
      if (id !== 'setup') return;
      var pk = el.getAttribute('data-k'); S.setup.pos = pk;
      if (pk === 'fowler') { S.setup.posOk = true; fx('tap'); toast('반좌위(상체 30~45°) ✓ — 기관절개관 관리 기본 체위', 'ok'); }
      else if (pk === 'supine') { S.setup.posOk = false; addErr('pos-supine', '평평한 앙와위는 분비물 흡인·호흡 불편을 높입니다 — 반좌위(상체 30~45°)로 돕습니다 (−2)', 'pos-supine', 2); }
      else { S.setup.posOk = false; addErr('pos-tren', '트렌델렌버그(머리 낮춤)는 기관절개관 관리 체위로 적절하지 않습니다 — 반좌위로 돕습니다 (−2)', 'pos-tren', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-setup') {
      if (id !== 'setup') return;
      var sk0 = el.getAttribute('data-k');
      if (sk0 === 'open' && !S.setup.open) {
        S.setup.open = true; fx('drop'); toast('드레싱 세트를 무균적으로 열어 멸균 영역 세팅 ✓', 'ok');
        paintOverlay(); paintCta(); instRefresh();
      }
      return;
    }
    if (act === 'trach-setup-done') {
      if (id !== 'setup') return;
      var pm = [];
      if (!S.setup.posOk) pm.push('반좌위 체위'); if (!S.setup.ppe.mask) pm.push('마스크'); if (!S.setup.ppe.goggles) pm.push('보안경');
      if (!S.setup.drape) pm.push('방수포'); if (!S.setup.open) pm.push('드레싱 세트 열기'); if (!S.setup.mixOk) pm.push('H₂O₂:생리식염수=1:2 배합');
      if (pm.length) { addErr('setup-miss', '체위·보호구·멸균 영역 세팅 누락 — ' + pm.join(' · ') + ' (−2)', 'setup-miss', 2); return; }
      completeStep('체위·보호구·멸균 영역 세팅 완료 — 반좌위 · H₂O₂:생리식염수=1:2'); return;
    }
    /* ── 4/11 헌 드레싱 제거·절개 부위 관찰 ── */
    if (act === 'trach-rm') {
      if (id !== 'remove') return;
      var rk = el.getAttribute('data-k');
      if (rk === 'observe' && !S.remove.observe) {
        S.remove.observe = true; fx('tap');
        if (S.branch === 'infection') toast('⚠ 절개 부위 발적·부종·누런 삼출물·악취 — 감염 징후! 담당 의료진에게 보고하세요', 'warn');
        else toast('발적·삼출물·부종 없음 — 절개 부위 깨끗함 · 분비물 담황색·점도 중등도', 'ok');
      } else if (rk === 'secretion' && !S.remove.secretion) {
        S.remove.secretion = true; fx('tap'); toast('분비물 양·색·냄새·점도 확인 ✓ — ' + secDescOf(), 'ok');
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-rm-report') {
      if (id !== 'remove') return;
      S.remove.report = true; fx('tap'); toast('감염 징후(발적·삼출물·부종·악취) 담당 의료진 보고 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-rm-trap') {
      if (id !== 'remove') return;
      S.remove.trap = true;
      addErr('remove-noreport', '감염 징후 미보고 — 절개 부위 발적·누런 삼출물·부종·악취를 확인했으면 담당 의료진에게 보고해야 합니다 (−2)', 'remove-noreport', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-remove-done') {
      if (id !== 'remove') return;
      var rm2 = [];
      if (!S.remove.glove) rm2.push('청결 장갑'); if (!S.remove.gauzeOff) rm2.push('헌 Y거즈 제거'); if (!S.remove.observe) rm2.push('절개 부위 관찰'); if (!S.remove.secretion) rm2.push('분비물 확인');
      if (S.branch === 'infection' && !S.remove.report) rm2.push('감염 징후 보고');
      if (rm2.length) { addErr('remove-miss', '헌 드레싱 제거·관찰 누락 — ' + rm2.join(' · ') + ' (−2)', 'remove-miss', 2); return; }
      completeStep('헌 드레싱 제거·절개 부위 관찰 완료' + (S.branch === 'infection' ? ' — 감염 징후 보고 ✓' : '')); return;
    }
    /* ── 5/11 멸균 장갑·외관 고정·내관 분리 ── */
    if (act === 'trach-in') {
      if (id !== 'inner') return;
      var ik = el.getAttribute('data-k');
      if (ik === 'hold') {
        if (!S.inner.glove) { toast('먼저 멸균 장갑을 착용하세요', 'info'); return; }
        if (S.inner.hold) return;
        S.inner.hold = true; fx('tap'); toast('한 손으로 외관 고정 ✓ — 우발 발관 예방', 'ok');
      } else if (ik === 'lock') {
        if (!S.inner.hold) { toast('먼저 외관을 단단히 고정하세요', 'info'); return; }
        if (S.inner.lock) return;
        S.inner.lock = true; fx('tap'); toast('잠금장치 열기 ✓ — 회전시켜 열림 상태', 'ok');
      } else if (ik === 'observe') {
        if (!S.inner.pulled || S.inner.observe) return;
        S.inner.observe = true; fx('tap'); toast('내관 주변 분비물 확인 ✓ — ' + secDescOf(), 'ok');
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-in-trap') {
      if (id !== 'inner') return;
      addErr('inner-pull', '외관을 잡지 않고 내관만 당기면 기관절개관 전체가 빠질 수 있습니다(우발 발관) — 한 손으로 외관을 단단히 잡고 잠금장치를 열어 내관을 빼냅니다 (−2)', 'inner-pull', 2);
      return;
    }
    if (act === 'trach-inner-done') {
      if (id !== 'inner') return;
      var im = [];
      if (!S.inner.glove) im.push('멸균 장갑'); if (!S.inner.hold) im.push('외관 고정'); if (!S.inner.lock) im.push('잠금장치 열기');
      if (!S.inner.pulled) im.push('내관 분리'); if (!S.inner.observe) im.push('분비물 확인'); if (!S.inner.suction) im.push('외관 분비물 흡인');
      if (im.length) { addErr('inner-miss', '내관 분리 절차 누락 — ' + im.join(' · ') + ' (−2)', 'inner-miss', 2); return; }
      completeStep('멸균 장갑·외관 고정·내관 분리 완료 — 분비물 양·색·냄새 확인'); return;
    }
    /* ── 6/11 내관 세척 ── */
    if (act === 'trach-cl-trap') {
      if (id !== 'clean') return;
      var clt = el.getAttribute('data-k');
      if (clt === 'tap') addErr('clean-tapwater', '수돗물 헹굼 금지 — 수돗물은 세균·불순물로 기도 감염 위험이 있습니다. 멸균 생리식염수로 헹궈야 합니다 (−2)', 'clean-tapwater', 2);
      else addErr('clean-foam', 'H₂O₂ 미헹굼 — 거품·과산화수소가 남은 채 내관을 재삽입하면 기관 점막을 자극하고 손상시킵니다. 멸균 생리식염수로 헹구고 건조 후 삽입합니다 (−2)', 'clean-foam', 2);
      return;
    }
    if (act === 'trach-clean-done') {
      if (id !== 'clean') return;
      var cm = [];
      if (!S.clean.dipped) cm.push('H₂O₂ 1:2 담그기'); if (!S.clean.soakDone) cm.push('분비물 불리기'); if (!S.clean.brushed) cm.push('솔질');
      if (!S.clean.rinsed) cm.push('생리식염수 헹굼'); if (!S.clean.dried) cm.push('건조');
      if (cm.length) { addErr('clean-miss', '내관 세척 누락 — ' + cm.join(' · ') + ' (−2)', 'clean-miss', 2); return; }
      completeStep('내관 세척 완료 — H₂O₂ 1:2 용해 → 솔질 → 생리식염수 헹굼 → 건조'); return;
    }
    /* ── 7/11 내관 재삽입·잠금 확인 ── */
    if (act === 'trach-re') {
      if (id !== 'reinsert') return;
      var rek = el.getAttribute('data-k');
      if (rek === 'lock') { if (!S.reinsert.inserted || S.reinsert.locked) return; S.reinsert.locked = true; fx('tap'); toast('잠금장치 “딸깍” 잠금 확인 ✓', 'ok'); }
      else if (rek === 'tug') { if (!S.reinsert.locked || S.reinsert.tug) return; S.reinsert.tug = true; fx('tap'); toast('내관을 가볍게 당겨 빠지지 않음 확인 ✓', 'ok'); }
      else if (rek === 'assess') { if (!S.reinsert.tug || S.reinsert.assessed) return; S.reinsert.assessed = true; fx('tap'); toast('내관·외관 연결 상태와 대상자 호흡 상태 확인 ✓', 'ok'); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-re-trap') {
      if (id !== 'reinsert') return;
      addErr('reinsert-nolock', '내관 잠금 누락 — 잠금장치를 확인하지 않으면 내관이 이탈하거나 기도가 막힐 수 있습니다. 삽입 후 “딸깍” 잠금을 확인합니다 (−2)', 'reinsert-nolock', 2);
      return;
    }
    if (act === 'trach-reinsert-done') {
      if (id !== 'reinsert') return;
      var rem = [];
      if (!S.reinsert.inserted) rem.push('내관 삽입'); if (!S.reinsert.locked) rem.push('잠금 “딸깍” 확인'); if (!S.reinsert.tug) rem.push('당겨 확인'); if (!S.reinsert.assessed) rem.push('호흡·연결 확인');
      if (rem.length) { addErr('reinsert-miss', '내관 재삽입·잠금 확인 누락 — ' + rem.join(' · ') + ' (−2)', 'reinsert-miss', 2); return; }
      completeStep('내관 재삽입·잠금 확인 완료 — “딸깍” 잠금 · 빠지지 않음 확인'); return;
    }
    /* ── 8/11 절개 부위 소독·건조·새 Y거즈 ── */
    if (act === 'trach-st-trap') {
      if (id !== 'stoma') return;
      addErr('stoma-cutgauze', '일반 거즈를 가위로 잘라 사용 — 보풀·실밥이 기도로 흡인되어 기도 자극·감염을 일으킬 수 있습니다. 자르지 않은 전용 Y거즈를 사용합니다 (−2)', 'stoma-cutgauze', 2);
      return;
    }
    if (act === 'trach-stoma-done') {
      if (id !== 'stoma') return;
      var sm = [];
      if (!S.stoma.cleaned) sm.push('안→밖 소독(새 소독솜 2개)'); if (!S.stoma.dried) sm.push('건조'); if (!S.stoma.ygauze) sm.push('새 Y거즈');
      if (sm.length) { addErr('stoma-miss', '절개 부위 소독·건조·Y거즈 누락 — ' + sm.join(' · ') + ' (−2)', 'stoma-miss', 2); return; }
      completeStep('절개 부위 소독·건조·새 Y거즈 적용 완료 — 안→밖 · 새 솜 1개씩'); return;
    }
    /* ── 9/11 고정끈 교체·여유 확인 ── */
    if (act === 'trach-tie-trap') {
      if (id !== 'tie') return;
      var tt = el.getAttribute('data-k');
      if (tt === 'scissor') addErr('tie-scissor', '가위 끝을 대상자(목) 쪽으로 향하게 자르면 목 피부·관을 다칠 수 있습니다 — 가위 끝은 대상자 쪽이 아닌 바깥으로 향하게 합니다 (−2)', 'tie-scissor', 2);
      else addErr('tie-tight', '고정끈 너무 꽉 조임 — 목 피부 압박·손상과 기침·호흡 불편을 유발합니다. 목과 끈 사이 손가락 1~2개가 들어갈 정도로 조정합니다 (−2)', 'tie-tight', 2);
      return;
    }
    if (act === 'trach-tie-done') {
      if (id !== 'tie') return;
      var tm = [];
      if (!S.tie.newTie) tm.push('새 고정끈 먼저 연결'); if (!S.tie.oldCut) tm.push('헌 끈 제거'); if (S.tie.finger < 1) tm.push('손가락 1~2개 여유 확인');
      if (tm.length) { addErr('tie-miss', '고정끈 교체·여유 확인 누락 — ' + tm.join(' · ') + ' (−2)', 'tie-miss', 2); return; }
      completeStep('고정끈 교체·여유 확인 완료 — 새 끈 먼저 · 손가락 ' + S.tie.finger + '개'); return;
    }
    /* ── 10/11 이상 반응 대처·우발 발관·폐기물·마무리 손위생 ── */
    if (act === 'trach-decann') {
      if (id !== 'manage') return;
      var dk = el.getAttribute('data-k');
      S.manage.decann = dk;
      if (dk === 'ok') { S.manage.decannOk = true; fx('tap'); toast('우발 발관 대처 ✓ — 멸균 거즈로 덮고(막지 않음) 의료진 호출·응급 세트·Ambu bag 환기', 'ok'); }
      else if (dk === 'block') { S.manage.decannOk = false; addErr('decann-block', '우발 발관 시 스토마를 손으로 막으면 공기 통로가 막혀 질식·저산소가 악화됩니다 — 멸균 거즈로 덮고(막지 않음) 즉시 의료진 호출·응급 기관절개 세트 준비·Ambu bag으로 환기합니다 (−2)', 'decann-block', 2); }
      else { S.manage.decannOk = false; addErr('decann-wait', '우발 발관 시 기다리면 치명적 저산소로 진행합니다 — 즉시 의료진 호출·응급 세트·Ambu bag 환기를 준비합니다 (−2)', 'decann-wait', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-mg') {
      if (id !== 'manage') return;
      var mk = el.getAttribute('data-k');
      if (mk === 'monitor' && !S.manage.monitor) {
        S.manage.monitor = true; fx('tap');
        if (S.branch === 'normal') toast('최종 확인 ✓ — SpO₂ ' + S.spo2Post + '% · HR ' + S.hrPost + '회/분 · 호흡음 깨끗 · 절개 부위 양호', 'ok');
        else toast('⚠ ' + BRANCH_LABEL[S.branch] + ' — ' + BRANCH_TEXT[S.branch], 'warn');
      } else if (mk === 'position' && !S.manage.position) {
        S.manage.position = true; fx('tap'); toast('체위 편안히 · 호출벨 손 닿는 곳에 배치 ✓', 'ok');
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-manage-act') {
      if (id !== 'manage') return;
      var mak = el.getAttribute('data-k');
      if (S.manage.act[mak]) return;
      S.manage.act[mak] = true; fx('tap');
      toast('이상 반응 대응·보고 수행 ✓ (' + BRANCH_LABEL[S.branch] + ')', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-mg-trap') {
      if (id !== 'manage') return;
      var tk = el.getAttribute('data-k');
      if (tk === 'waste') addErr('manage-waste', '의료폐기물 오분리 — 사용한 물품·장갑·세척액은 의료폐기물통에 분리배출해야 합니다. 일반 쓰레기통에 버리면 감염·오분리 (−2)', 'manage-waste', 2);
      else addErr('manage-noreport', '이상 반응(' + BRANCH_LABEL[S.branch] + ') 미보고 — 즉시 대처하고 담당 의료진에게 보고해야 합니다 (−2)', 'manage-noreport', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-manage-hyg') { if (id !== 'manage') return; openHyg('fin', 'gel'); return; }
    if (act === 'trach-manage-done') {
      if (id !== 'manage') return;
      var gm = [];
      if (!S.manage.glove) gm.push('사용한 장갑 폐기'); if (!S.manage.kit) gm.push('사용한 물품 폐기'); if (!S.manage.monitor) gm.push('최종 확인');
      if (S.branch !== 'normal') { var am = BRANCH_ACT[S.branch].filter(function (r) { return !S.manage.act[r[0]]; }); if (am.length) gm.push('이상 반응 대응·보고'); }
      if (!S.manage.decannOk) gm.push('우발 발관 대처'); if (!S.manage.position) gm.push('체위·호출벨'); if (S.hygList.fin.count < 1) gm.push('마무리 손위생');
      if (gm.length) { addErr('manage-miss', '마무리 누락 — ' + gm.join(' · ') + ' (−2)', 'manage-miss', 2); return; }
      completeStep('이상 반응 대처·폐기물 분리배출·마무리 손위생 완료' + (S.branch !== 'normal' ? ' · ' + BRANCH_LABEL[S.branch] + ' 대응·보고 ✓' : '')); return;
    }
    /* ── 11/11 간호기록지 ── */
    if (act === 'trach-open-record') { if (id !== 'recordstep') return; fx('tap'); openRecord(); return; }
    if (act === 'trach-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'trach-rec-check') {
      var ci2 = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.trach-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci2] = !S.record.checks[ci2]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.trach-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'trach-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.trach-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.trach-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'trach-rec-submit') {
      var doneN = S.record.checks.filter(Boolean).length;
      if (doneN < recordChecks().length || !S.record.resp) return;
      finish(); return;
    }
  }

  function dropAt(uv, key) { /* v2.58.0 — 트레이 드래그 도구 없음(모든 드래그는 무대 위 .trach-ditem) */ }

  function dropDitem(uv, k) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'check') {
      if (k !== 'band' || S.check.wri) return;
      if (inZone(uv.u, uv.v, POS.rxZone)) { S.check.wri = true; fx('drop'); toast('입원팔찌 ↔ 처방 대조 ✓ — 성명·등록번호 일치 (' + S.patient.name + ' · ' + S.patient.regNo + ')', 'ok'); paintOverlay(); paintCta(); instRefresh(); }
      else toast('처방 대조 구역(점선)으로 입원팔찌를 끌어다 놓으세요', 'info');
      return;
    }
    if (id === 'setup') {
      var p = S.setup;
      if (k === 'mask') {
        if (p.ppe.mask) return;
        if (!inZone(uv.u, uv.v, POS.maskZone)) { toast('마스크는 간호사 얼굴(점선 구역)로 끌어다 착용하세요', 'info'); return; }
        p.ppe.mask = true; fx('drop'); toast('마스크 착용 ✓ — 코·입 완전히 덮음', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'goggles') {
        if (p.ppe.goggles) return;
        if (!inZone(uv.u, uv.v, POS.goggleZone)) { toast('보안경은 눈(점선 구역)으로 끌어다 착용하세요', 'info'); return; }
        p.ppe.goggles = true; fx('drop'); toast('보안경 착용 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'drape') {
        if (p.drape) return;
        if (!inZone(uv.u, uv.v, POS.drapeZone)) { toast('방수포는 대상자 가슴 위(점선 구역)로 끌어다 까세요', 'info'); return; }
        p.drape = true; fx('drop'); toast('방수포 깔기 ✓ — 가슴 위 방수포', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'h2o2') {
        if (p.mixOk) return;
        if (!inZone(uv.u, uv.v, POS.cupZone)) { toast('종지(점선 구역) 위로 끌어다 붓으세요', 'info'); return; }
        if (p.mixH >= 1) { p.mixH = 0; p.mixNs = 0; addErr('ratio-11', 'H₂O₂ 농도 과다(1:1) — 내관 세척액은 H₂O₂ : 생리식염수 = 1 : 2로 배합합니다 (−2)', 'ratio-11', 2); paintOverlay(); paintCta(); instRefresh(); return; }
        p.mixH = 1; fx('drop'); toast('과산화수소수 1컵 ✓ — 이제 생리식염수 2컵을 넣으세요', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'saline') {
        if (p.mixOk) return;
        if (!inZone(uv.u, uv.v, POS.cupZone)) { toast('종지(점선 구역) 위로 끌어다 붓으세요', 'info'); return; }
        if (p.mixH < 1) { toast('먼저 과산화수소수(H₂O₂)를 1컵 붓고 생리식염수를 2컵 넣으세요', 'info'); return; }
        if (p.mixNs >= 2) { toast('생리식염수는 2컵까지 — 종지가 가득 찼어요', 'info'); return; }
        p.mixNs += 1; fx('drop');
        if (p.mixH === 1 && p.mixNs === 2) { p.mixOk = true; fx('snap'); toast('H₂O₂ : 생리식염수 = 1 : 2 ✓ — 표준 세척액', 'ok'); }
        else toast('생리식염수 ' + p.mixNs + '/2컵 ✓ — 한 컵 더 넣으세요', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'remove') {
      var rm = S.remove;
      if (k === 'cleangloves') {
        if (rm.glove) return;
        if (!inZone(uv.u, uv.v, POS.handZone)) { toast('청결 장갑은 간호사 손(점선 구역)으로 끌어다 착용하세요', 'info'); return; }
        rm.glove = true; fx('drop'); toast('청결 장갑 착용 ✓ — 헌 Y거즈 제거 준비', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'oldgauze') {
        if (rm.gauzeOff) return;
        if (!rm.glove) { toast('먼저 청결 장갑을 착용하세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.wasteZone)) { toast('헌 Y거즈는 아래 폐기 구역(점선)으로 끌어다 제거하세요', 'info'); return; }
        rm.gauzeOff = true; fx('drop'); toast('헌 Y거즈 제거 ✓ — 아래쪽으로 조심스럽게 제거', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'inner') {
      var inn = S.inner;
      if (k === 'sterilegloves') {
        if (inn.glove) return;
        if (!inZone(uv.u, uv.v, POS.handZone)) { toast('멸균 장갑은 간호사 양손(점선 구역)으로 끌어다 착용하세요', 'info'); return; }
        inn.glove = true; fx('drop'); toast('멸균 장갑 착용 ✓ — 새 멸균 장갑', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'innercannula') {
        if (inn.pulled) return;
        if (!(inn.glove && inn.lock)) { toast('멸균 장갑 착용 후 외관을 고정하고 잠금장치를 연 다음 내관을 분리하세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.innerCupZone)) { toast('내관은 세척 종지(점선 구역)로 끌어다 분리하세요', 'info'); return; }
        inn.pulled = true; fx('drop'); toast('내관 분리 ✓ — 세척 종지에 담김 · 분비물 양·색·냄새 확인', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'suction') {
        if (inn.suction) return;
        if (!inn.pulled) return;
        if (!inZone(uv.u, uv.v, POS.suctionZone)) { toast('흡인 카테터는 외관 주변(점선 구역)으로 끌어다 분비물을 흡인하세요', 'info'); return; }
        inn.suction = true; fx('drop'); toast('외관 주변 분비물 흡인·제거 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'clean') {
      var cl = S.clean;
      if (k === 'cleaninner') {
        if (!cl.dipped) {
          if (!inZone(uv.u, uv.v, POS.soakZone)) { toast('내관을 H₂O₂ : 생리식염수 = 1 : 2 종지(점선 구역)로 끌어다 담그세요', 'info'); return; }
          cl.dipped = true; fx('drop'); toast('H₂O₂ : 생리식염수 = 1 : 2 용액에 담그기 ✓ — 이제 [담가 불리기]를 꾹 누르세요', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
        }
        if (cl.dipped && cl.soakDone && cl.brushed && !cl.rinsed) {
          if (!inZone(uv.u, uv.v, POS.salineZone)) { toast('내관을 멸균 생리식염수(점선 구역)로 끌어다 충분히 헹구세요', 'info'); return; }
          cl.rinsed = true; fx('drop'); toast('멸균 생리식염수로 헹굼 ✓ — H₂O₂ 거품 완전히 제거', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
        }
        return;
      }
      if (k === 'drygauze') {
        if (cl.dried) return;
        if (!cl.rinsed) { toast('먼저 생리식염수로 헹구세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.dryZone)) { toast('마른 거즈는 건조 구역(점선)으로 끌어다 물기를 제거·건조하세요', 'info'); return; }
        cl.dried = true; fx('drop'); toast('마른 거즈로 물기 제거·건조 ✓ — 완전히 건조', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'reinsert') {
      var re = S.reinsert;
      if (k === 'reininner') {
        if (re.inserted) return;
        if (!inZone(uv.u, uv.v, POS.trachZone)) { toast('내관은 기관절개관 외관(점선 구역)으로 끌어다 부드럽게 삽입하세요', 'info'); return; }
        re.inserted = true; fx('drop'); toast('내관 삽입 ✓ — 끝을 잡고 부드럽게 · 이제 잠금 확인', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'stoma') {
      var st = S.stoma;
      if (k === 'swab') {
        if (!inZone(uv.u, uv.v, POS.stomaZone)) { toast('소독솜은 절개 부위(문지름 구역)로 끌어다 놓으세요', 'info'); return; }
        if (st.swabs === 0) { st.swabs = 1; st.scrubProg = 0; st.swabDone = false; fx('drop'); toast('소독솜 1개 ✓ — 절개 부위(안쪽)에서 바깥쪽으로 문지르세요', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
        if (st.swabDone && st.swabs === 1) { st.swabs = 2; st.scrubProg = 0; st.swabDone = false; fx('drop'); toast('새 소독솜으로 교체 ✓ — 안쪽에서 바깥쪽으로 다시 문지르세요', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
        toast('지금 소독솜으로 먼저 절개 부위를 문지르세요', 'info'); return;
      }
      if (k === 'drygauze') {
        if (st.dried) return;
        if (!st.cleaned) { toast('먼저 소독을 마치세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.stomaZone)) { toast('마른 거즈는 절개 부위(점선 구역)로 끌어다 두드려 건조하세요', 'info'); return; }
        st.dried = true; fx('drop'); toast('마른 거즈로 두드려 습기 제거·건조 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'newygauze') {
        if (st.ygauze) return;
        if (!st.dried) { toast('먼저 마른 거즈로 건조하세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.stomaZone)) { toast('새 Y거즈는 절개 부위(점선 구역)로 끌어다 끼우세요', 'info'); return; }
        st.ygauze = true; fx('snap'); toast('새 전용 Y거즈 적용 ✓ — 자르지 않은 Y거즈', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'tie') {
      var ti = S.tie;
      if (k === 'newtie') {
        if (ti.newTie) return;
        if (!inZone(uv.u, uv.v, POS.tieZone)) { toast('새 고정끈은 기관절개관 고정구(점선 구역)로 끌어다 연결하세요', 'info'); return; }
        ti.newTie = true; fx('drop'); toast('새 고정끈 먼저 연결 ✓ — 이제 헌 끈을 제거하세요', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'scissors') {
        if (ti.oldCut) return;
        if (!ti.newTie) { addErr('tie-oldfirst', '헌 고정끈 먼저 제거 — 관을 고정할 새 끈 없이 헌 끈부터 풀면 우발 발관 위험이 있습니다. 새 고정끈을 먼저 연결·고정한 뒤 헌 끈을 제거합니다 (−2)', 'tie-oldfirst', 2); paintOverlay(); paintCta(); instRefresh(); return; }
        if (!inZone(uv.u, uv.v, POS.tieZone)) { toast('가위는 헌 고정끈(점선 구역)으로 끌어다 제거하세요', 'info'); return; }
        ti.oldCut = true; fx('drop'); toast('헌 고정끈 제거 ✓ — 가위 끝은 바깥으로', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'finger') {
        if (!(ti.newTie && ti.oldCut)) return;
        if (!inZone(uv.u, uv.v, POS.tieZone)) { toast('손가락은 목과 고정끈 사이(점선 구역)로 끌어다 넣으세요', 'info'); return; }
        if (ti.finger >= 2) {
          if (ti.finger === 2) { ti.finger = 3; addErr('tie-loose', '고정끈 너무 헐거움 — 손가락 3개 이상 들어가면 우발 발관 위험이 큽니다. 손가락 1~2개 여유로 조정합니다 (−2)', 'tie-loose', 2); paintOverlay(); paintCta(); instRefresh(); }
          return;
        }
        ti.finger += 1; fx('drop'); ti.slackOk = true;
        if (ti.finger === 1) toast('손가락 1개 들어감 — 여유 적절 ✓', 'ok');
        else toast('손가락 2개 들어감 ✓ — 적절한 여유 (3개 이상은 헐거움 −2)', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'manage') {
      var mg = S.manage;
      if (k === 'usedglove') {
        if (mg.glove) return;
        if (!inZone(uv.u, uv.v, POS.manageWasteZone)) { toast('사용한 장갑은 의료폐기물통(점선 구역)으로 끌어다 버리세요', 'info'); return; }
        mg.glove = true; fx('drop'); toast('사용한 장갑 폐기 ✓ — 안쪽으로 말아 벗어 의료폐기물통에', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'usedkit') {
        if (mg.kit) return;
        if (!inZone(uv.u, uv.v, POS.manageWasteZone)) { toast('사용한 물품·세척액은 의료폐기물통(점선 구역)으로 끌어다 분리배출하세요', 'info'); return; }
        mg.kit = true; fx('drop'); toast('사용한 물품·세척액 분리배출 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
  }

  /* ═══════════════════════════════════════════════════════════════
     디버그 · 외부 API
     ═══════════════════════════════════════════════════════════════ */
  function hygSum() {
    var hl = S.hygList;
    return { main: hl.main.count, fin: hl.fin.count };
  }
  function debugInfo() {
    if (!S) return null;
    var i = curStepIdx();
    var hyAct = hygState();
    var c = S.check, su = S.setup, rm = S.remove, inn = S.inner, cl = S.clean, re = S.reinsert, st = S.stoma, ti = S.tie, mg = S.manage;
    return {
      engine: 'trachsim2', version: VERSION, id: 19, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, caseId: S.caseId, caseNote: S.caseNote, emr: S.emr, rxText: S.rxText, records: S.record.note,
      branch: S.branch, branchLabel: BRANCH_LABEL[S.branch], spo2Init: S.spo2Init, hrInit: S.hrInit, rrInit: S.rrInit, btInit: S.btInit, spo2Post: S.spo2Post, hrPost: S.hrPost, rrPost: S.rrPost,
      patientGroup: S.patientGroup, tubeSize: S.tubeSize, cuffRange: S.cuffRange, respDefault: respTextOf(),
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, key: S._hygKey || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { ask: c.ask, askOk: !!c.askOk, wri: !!c.wri, explain: !!c.explain, rx: !!c.rx, breath: !!c.breath, spo2: !!c.spo2, cuff: c.cuff, cuffSet: !!c.cuffSet, cuffOk: !!c.cuffOk, vitals: !!c.vitals, ready: checkReady() },
      setup: { pos: su.pos, posOk: !!su.posOk, ppe: Object.assign({}, su.ppe), drape: !!su.drape, open: !!su.open, mixH: su.mixH, mixNs: su.mixNs, mixOk: !!su.mixOk, ready: setupReady() },
      remove: { glove: !!rm.glove, gauzeOff: !!rm.gauzeOff, observe: !!rm.observe, secretion: !!rm.secretion, report: !!rm.report, trap: !!rm.trap, ready: removeReady() },
      inner: { glove: !!inn.glove, hold: !!inn.hold, lock: !!inn.lock, pulled: !!inn.pulled, observe: !!inn.observe, suction: !!inn.suction, ready: innerReady() },
      clean: { dipped: !!cl.dipped, soakT: Math.round((cl.soakT || 0) * 100) / 100, soakDone: !!cl.soakDone, brushed: !!cl.brushed, brushProg: Math.round((cl.brushProg || 0) * 1000) / 1000, rinsed: !!cl.rinsed, dried: !!cl.dried, ready: cleanReady() },
      reinsert: { inserted: !!re.inserted, locked: !!re.locked, tug: !!re.tug, assessed: !!re.assessed, ready: reinsertReady() },
      stoma: { swabs: st.swabs, scrubProg: Math.round((st.scrubProg || 0) * 1000) / 1000, swabDone: !!st.swabDone, cleaned: !!st.cleaned, dried: !!st.dried, ygauze: !!st.ygauze, ready: stomaReady() },
      tie: { newTie: !!ti.newTie, oldCut: !!ti.oldCut, finger: ti.finger, slackOk: !!ti.slackOk, ready: tieReady() },
      manage: { glove: !!mg.glove, kit: !!mg.kit, monitor: !!mg.monitor, position: !!mg.position, decann: mg.decann || '', decannOk: !!mg.decannOk, act: Object.assign({}, mg.act), trap: !!mg.trap, noreport: !!mg.noreport, fin: S.hygList.fin.count > 0, ready: manageReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      hold: S.hold ? S.hold.k : '',
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function checkFull() { return { ask: 'open', askOk: true, wri: true, explain: true, rx: true, breath: true, spo2: true, cuff: CUFF_TARGET, cuffSet: true, cuffOk: true, vitals: true }; }
  function setupFull() { return { pos: 'fowler', posOk: true, ppe: { mask: true, goggles: true }, drape: true, open: true, mixH: 1, mixNs: 2, mixOk: true }; }
  function removeFull() { return { glove: true, gauzeOff: true, observe: true, secretion: true, report: true, trap: false }; }
  function innerFull() { return { glove: true, hold: true, lock: true, pulled: true, observe: true, suction: true }; }
  function cleanFull() { return { dipped: true, soakT: SOAK_HOLD, soakDone: true, brushed: true, brushProg: BRUSH_NEED, brushPx: 9999, rinsed: true, dried: true }; }
  function reinsertFull() { return { inserted: true, locked: true, tug: true, assessed: true }; }
  function stomaFull() { return { swabs: 2, scrubProg: SWAB_NEED, swabDone: false, cleaned: true, dried: true, ygauze: true }; }
  function tieFull() { return { newTie: true, oldCut: true, finger: 2, slackOk: true }; }
  function manageFull() {
    var acts = {};
    (BRANCH_ACT[S.branch] || []).forEach(function (r) { acts[r[0]] = true; });
    return { glove: true, kit: true, monitor: true, position: true, decann: 'ok', decannOk: true, act: acts, trap: false, noreport: false };
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.hold = null; S.complete = null;
    S.hygList = newHygList();
    S.check = newCheck(); S.setup = newSetup(); S.remove = newRemove(); S.inner = newInner(); S.clean = newClean(); S.reinsert = newReinsert(); S.stoma = newStoma(); S.tie = newTie(); S.manage = newManage(); S.record = newRecord();
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      var cap = S.items.filter(function (it) { return it.ok; }).length;
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < cap) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    enterStep(i);
    if (i >= 2) { S.hygList.main.count = 1; S.check = checkFull(); }
    if (i >= 3) S.setup = setupFull();
    if (i >= 4) S.remove = removeFull();
    if (i >= 5) S.inner = innerFull();
    if (i >= 6) S.clean = cleanFull();
    if (i >= 7) S.reinsert = reinsertFull();
    if (i >= 8) S.stoma = stomaFull();
    if (i >= 9) S.tie = tieFull();
    if (i >= 10) { S.manage = manageFull(); S.hygList.fin.count = 1; }
    paintAll();
  }

  window.NS_TRACHSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 19; } catch (e) { return true; }
    },
    active: function () { return !!M && !M.dead; },
    mount: mount, unmount: unmount,
    debugInfo: debugInfo, jump: jump,
    api: {
      state: function () { return S; },
      refresh: function () { paintAll(); },
      open: function (key, method) { openHyg(key || 'main', method || 'gel'); },
      finishToRecord: function () {
        if (!S || S.done) return;
        S.hygList.main.count = Math.max(1, S.hygList.main.count); S.hygList.fin.count = 1;
        S.check = checkFull(); S.setup = setupFull(); S.remove = removeFull(); S.inner = innerFull(); S.clean = cleanFull();
        S.reinsert = reinsertFull(); S.stoma = stomaFull(); S.tie = tieFull(); S.manage = manageFull(); S.record = newRecord();
        S.complete = null; S.armed = null; S.drag = null; S.hold = null; S._hygKey = null;
        S.stepIdx = 10;
        paintAll();
        openRecord();
      }
    }
  };
})();
