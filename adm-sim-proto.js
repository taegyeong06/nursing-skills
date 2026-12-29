/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.57.0 — 14번 입원관리하기 「2D 벡터 황금 엔진」(NS_ADMSIM) — 직접 조작형 전면 개편
   ─ 01~13번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 입원팔찌·알레르기 표시 밴드/스티커·입원생활 안내서·간호정보조사지·혈압계·체온계·청진기·SpO₂ 측정기·신장·체중계·환의·호출벨·손소독제·간호기록지·병실·침대 이름표 + 함정: Foley 유치도뇨관·일반 일회용 면도날·제모크림·JP drain 배액관)
      → 2) 손위생(파란 원 6단계 문지름) + 개방형 질문 말풍선 핫스팟 + 입원팔찌→차트 드래그 대조·부착 + 병동 안내·이름표 / 병상 안내 / 입원 절차·환의 핫스팟 (폐쇄형 질문 함정 −2)
      → 3) 신장계 막대(세로 슬라이더) 드래그로 키 측정 + 체중계 눈금(가로 슬라이더)으로 체중 측정 + 혈압 커프 드래그→커프 팽창 홀드 + 체온계 드래그 + SpO₂ 센서 드래그 + 맥박·호흡수 핫스팟 + 기록지 반영 확인 핫스팟 (이상 V/S → 담당 의사 보고 분기, 미보고 −2)
      → 4) 입원 간호정보조사 — 주호소·과거력·복용약·수술력·사회력·가족력 대화 말풍선 핫스팟 + 복용 중인 약 봉투→간호정보조사지 드래그 대조
      → 5) 알레르기 사정 — 약물·음식·조영제·라텍스 질문 핫스팟 + (알레르기 확인 시) 붉은 알레르기 밴드 손목 드래그 착용·EMR 등록·담당 의사 보고 핫스팟 (확인 없이 진행/그냥 진행 함정 −2)
      → 6) 통증 사정(NRS) — 0~10 슬라이더 드래그 + 환자 몸 위 통증 부위 직접 탭(머리·복부·허리) + 양상·지속시간·악화·완화 요인 질문 핫스팟
      → 7) 욕창 위험도(Braden) — 환자 신체 부위 6곳 핫스팟 점검 + 6영역(감각·습기·활동·기동·영양·마찰/전단력) 미니 슬라이더(1~4점) 산정 → 위험군 자동 판정(≤12점) → 예방 간호 안내 핫스팟 4개
      → 8) 낙상 위험도(Morse) — 병실·환자 6곳 핫스팟 점검(낙상력·이차진단·보조기구·정맥수액·보행·정신상태) + 옵션 슬라이더 점수 산정 → 고위험(≥45점) 시 노란 낙상 주의 표지판 드래그 부착
      → 9) 병실 환경·입원 생활 안내 — 호출벨 눌러 시연(꾹 누르기 홀드) + 침상 난간 올리기 드래그 + 화장실/비상벨/사물함/식사·면회/낙상 예방 슬리퍼/조명/권리와 의무/안내문 핫스팟
      → 10) 입원 마무리 — 마무리 질문 말풍선 + 침상 난간 올리기 드래그 + 바퀴 잠금 페달 드래그 + 호출벨·침대 높이·물품 정리·바닥 점검 핫스팟 + 마무리 손위생 6단계 문지름
      → 11) 간호기록지(주호소 c.c·~을 호소함·본명 0건·입원 경로/시각·V/S·신장/체중·알레르기·NRS·Braden·Morse·교육 내용·scrollTop 보존) → 성적표
   ─ 모든 선택자 .adm-root 하위 스코프 격리 · html[data-admsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var VERSION = '2.57.0';
  /* v2.57.0 — 전 술기 공용 효과음(NS_SFX) 래퍼: 미지원/차단 환경에서도 조용히 무시 */
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var BRADEN_HIGH = 12;               /* Braden 12점 이하 → 고위험: 체위변경·피부 관찰 안내 필수 */
  var MORSE_HIGH = 45;                /* Morse 45점 이상 → 고위험: 침상 난간·바퀴·호출벨·표지판 필수 */
  var HT_MIN = 100, HT_MAX = 200;     /* 신장계 막대 범위 cm */
  var WT_MIN = 30, WT_MAX = 100;      /* 체중계 눈금 범위 kg */
  var BP_HOLD = 2.0;                  /* 혈압 커프 팽창 홀드(초) */
  var BELL_HOLD = 1.0;                /* 호출벨 누르기 시연 홀드(초) */
  var NRS_MAX = 10;                   /* NRS 통증 척도 0~10 */
  var RAIL_TOP = 0.14, RAIL_BOT = 0.74; /* 침대 난간 트랙(세로) 상·하단 */
  var RAIL_ZONE = 0.30;               /* 난간 트랙 위쪽 30% 구간까지 올리면 잠금 */
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'check', tag: '손위생·대상자 확인·입원팔찌 대조' },
    { id: 'vitals', tag: '신장·체중 측정·기저 V/S 사정' },
    { id: 'history', tag: '입원 간호정보조사' },
    { id: 'allergy', tag: '알레르기 사정' },
    { id: 'pain', tag: '통증 사정(NRS)' },
    { id: 'braden', tag: '욕창 위험도 사정(Braden)' },
    { id: 'morse', tag: '낙상 위험도 사정(Morse)' },
    { id: 'orient', tag: '병실 환경·입원 생활 안내' },
    { id: 'final', tag: '입원 마무리 점검·침대 안전·마무리 손위생' },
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
  /* OSCE 14번 랜덤 케이스 분기 매핑 — osce-data.js 14번 10케이스 표준 */
  var PEDS = { 'admission-peds': 1 };   /* 소아·보호자 동반 */
  var FALL_CASE = { 'admission-fall': 1, 'admission-fall-female': 1 };
  var PREP_REQ = ['입원팔찌(환자 이름표)', '알레르기 표시 밴드·스티커', '입원생활 안내서', '입원 간호정보조사지', '혈압계', '체온계', '청진기', 'SpO₂ 측정기', '신장·체중계', '환의', '호출벨', '손소독제', '간호기록지', '병실·침대 이름표'];
  var PREP_TRAPS = [
    ['Foley 유치도뇨관(처방 없음)', '처방 없는 유치도뇨관은 입원관리 물품이 아니에요 — 이번 처방은 입원 사정·위험도 평가·오리엔테이션입니다 (−2)'],
    ['일반 일회용 면도날', '일반 일회용 면도날은 제모용이에요 — 입원관리 물품이 아니고 피부 미세손상 위험이 있어요 (−2)'],
    ['제모크림(제모제)', '제모크림은 수술 전 피부 준비 물품이에요 — 입원관리와 무관합니다 (−2)'],
    ['JP drain 배액관(처방 없음)', '처방 없는 JP 배액관은 수술 후 간호 물품이에요 — 신규 입원 관리와 무관합니다 (−2)']
  ];
  var PREP_SLOTS = [
    [0.292, 0.225], [0.365, 0.225], [0.438, 0.225], [0.511, 0.225], [0.584, 0.225], [0.657, 0.225], [0.730, 0.225],
    [0.292, 0.660], [0.365, 0.660], [0.438, 0.660], [0.511, 0.660], [0.584, 0.660], [0.657, 0.660], [0.730, 0.660]
  ];
  var VS_ROWS = [
    ['bt', '체온(BT)'], ['pr', '맥박(PR)'], ['rr', '호흡(RR)'], ['bp', '혈압(BP)'], ['spo2', 'SpO₂']
  ];
  var HIST_ROWS = [
    ['cc', '주호소(c.c)'], ['past', '과거력'], ['meds', '복용약'], ['surg', '수술력'], ['social', '사회력'], ['family', '가족력']
  ];
  var ALG_ROWS = [
    ['drug', '약물 알레르기'], ['food', '음식 알레르기'], ['contrast', '조영제 알레르기'], ['latex', '라텍스 알레르기']
  ];
  /* v2.57.0 — 직접 조작형: 통증 부위는 환자 몸 위 핫스팟으로 직접 탭 */
  var PAIN_SITES = [
    ['머리', '머리가 지끈거림'],
    ['복부', '배 전체가 아픔'],
    ['허리(요부)', '요추 주위가 뻐근함']
  ];
  var BRADEN_ITEMS = [
    ['sense', '① 감각 인지'],
    ['moist', '② 습기'],
    ['act', '③ 활동'],
    ['mob', '④ 기동'],
    ['nutr', '⑤ 영양'],
    ['fric', '⑥ 마찰·전단력']
  ];
  var BRADEN_SHORT = { sense: '① 감각', moist: '② 습기', act: '③ 활동', mob: '④ 기동', nutr: '⑤ 영양', fric: '⑥ 마찰' };
  var MORSE_ITEMS = [
    ['fall', '① 낙상력 — 최근 3개월 내 낙상 경험', [['0', '없음'], ['25', '있음']]],
    ['dx', '② 이차진단 — 2개 이상의 의학적 진단', [['0', '없음/1개'], ['15', '2개 이상']]],
    ['aid', '③ 보행보조기구', [['0', '없음·간호사 도움'], ['15', '지팡이·보행기'], ['30', '휠체어']]],
    ['iv', '④ 정맥수액·헤파린 치료', [['0', '없음'], ['20', '있음']]],
    ['gait', '⑤ 보행 — 약함·비틀거림', [['0', '정상·침상 안정'], ['10', '약함·비틀거림'], ['20', '손상(기울어짐)']]],
    ['mental', '⑥ 정신 상태 — 자신의 능력 인지', [['0', '자신의 능력을 인지'], ['15', '과소평가·망각']]]
  ];
  var ORIENT_KEYS = ['bell', 'rail', 'toilet', 'emerg', 'locker', 'meal', 'slip', 'light', 'rights', 'book'];
  var FINAL_KEYS = ['ask', 'bell', 'lowbed', 'tidy', 'floor', 'rail', 'wheel'];

  /* ── v2.57.0 직접 조작형 상수 · 좌표(POS) ──────────────────────────────
     화면 좌표는 모두 무대(990×605) 기준 0~1 비율. 장면별 일러스트 위에
     핫스팟(.adm-dhot)·드래그 아이템(.adm-ditem)·드롭존(.adm-dzone)을 배치한다. */
  var POS = {
    /* 2/11 대상자 확인 — adm_supplies 장면 */
    chart: { x: 0.485, y: 0.64, rx: 0.085, ry: 0.135 },
    qOpen: { x: 0.40, y: 0.095 }, qClosed: { x: 0.545, y: 0.095 },
    cOrient: { x: 0.69, y: 0.095 }, cExplained: { x: 0.85, y: 0.095 },
    cWard: { x: 0.15, y: 0.62 },
    band: { x: 0.33, y: 0.50 },
    /* 3/11 신장·체중·V/S — adm_assessment 장면 */
    htTrack: { x: 0.945, top: 0.10, bot: 0.62 },
    /* v2.57.0 — 체온계(겨드랑이)·커프(상완) 존을 실제 부위로 분리 정렬(종전 45% 겹침) · RR 버블을 무릎 위에서 가슴 위(66.5%,45%)로(라벨은 위쪽 lbl-top) */
    cuff: { x: 0.74, y: 0.625 }, cuffZone: { x: 0.57, y: 0.435, rx: 0.038, ry: 0.045 },
    thermo: { x: 0.85, y: 0.625 }, thermoZone: { x: 0.57, y: 0.52, rx: 0.04, ry: 0.04 },
    spo2: { x: 0.74, y: 0.84 }, spo2Zone: { x: 0.585, y: 0.62, rx: 0.045, ry: 0.05 },
    prHot: { x: 0.475, y: 0.54 }, rrHot: { x: 0.665, y: 0.45 },
    vtChart: { x: 0.80, y: 0.13 },
    vtRptOk: { x: 0.45, y: 0.095 }, vtRptBad: { x: 0.60, y: 0.095 },
    /* 4/11 간호정보조사 — adm_assessment 장면 */
    hCC: { x: 0.40, y: 0.095 }, hPast: { x: 0.535, y: 0.095 }, hSurg: { x: 0.67, y: 0.095 },
    hSocial: { x: 0.805, y: 0.095 }, hFamily: { x: 0.93, y: 0.095 },
    hMeds: { x: 0.78, y: 0.32 },
    histChart: { x: 0.50, y: 0.45, rx: 0.05, ry: 0.06 },
    /* 5/11 알레르기 — adm_braden_morse 장면 */
    algDrug: { x: 0.40, y: 0.095 }, algFood: { x: 0.535, y: 0.095 },
    algContrast: { x: 0.67, y: 0.095 }, algLatex: { x: 0.805, y: 0.095 },
    wrist: { x: 0.485, y: 0.64, rx: 0.045, ry: 0.055 },
    algEmr: { x: 0.14, y: 0.55 }, algReport: { x: 0.14, y: 0.78 }, algNone: { x: 0.14, y: 0.55 },
    algTrap: { x: 0.31, y: 0.52 },
    /* 6/11 통증(NRS) — adm_braden_morse 장면 */
    /* v2.57.0 — 허리(요부) 버블을 베드레일 위에서 환자 허리(요부) 위(29.5%, 64.5%)로 */
    pnHead: { x: 0.35, y: 0.42 }, pnAbd: { x: 0.40, y: 0.62 }, pnBack: { x: 0.295, y: 0.665 },
    qQual: { x: 0.42, y: 0.095 }, qDur: { x: 0.56, y: 0.095 }, qAgg: { x: 0.70, y: 0.095 }, qRel: { x: 0.84, y: 0.095 },
    /* 7/11 Braden — adm_braden_morse 장면 */
    br: { sense: { x: 0.37, y: 0.42 }, nutr: { x: 0.475, y: 0.46 }, mob: { x: 0.345, y: 0.70 }, moist: { x: 0.475, y: 0.70 }, act: { x: 0.605, y: 0.62 }, fric: { x: 0.735, y: 0.78 } },
    brGuide: { turn: { x: 0.54, y: 0.13 }, skin: { x: 0.67, y: 0.13 }, fric: { x: 0.80, y: 0.13 }, edu: { x: 0.93, y: 0.13 } },
    /* 8/11 Morse — adm_room_orient 장면 */
    msFall: { x: 0.47, y: 0.12 }, msDx: { x: 0.61, y: 0.12 }, msAid: { x: 0.295, y: 0.68 },
    msIv: { x: 0.93, y: 0.42 }, msGait: { x: 0.33, y: 0.86 }, msMental: { x: 0.70, y: 0.34 },
    signZone: { x: 0.70, y: 0.56, rx: 0.06, ry: 0.08 },
    /* 9/11 병실 안내 — adm_room_orient 장면 */
    rail: { x: 0.845 },
    oBell: { x: 0.48, y: 0.48 },
    oToilet: { x: 0.125, y: 0.62 }, oEmerg: { x: 0.62, y: 0.27 }, oLocker: { x: 0.27, y: 0.62 },
    oMeal: { x: 0.61, y: 0.54 }, oSlip: { x: 0.16, y: 0.88 }, oLight: { x: 0.37, y: 0.90 },
    oRights: { x: 0.78, y: 0.90 }, oBook: { x: 0.42, y: 0.10 },
    /* 10/11 마무리 — adm_room_orient 장면 */
    fAsk: { x: 0.61, y: 0.50 }, fBell: { x: 0.47, y: 0.44 }, fLowbed: { x: 0.33, y: 0.88 },
    fTidy: { x: 0.27, y: 0.66 }, fFloor: { x: 0.16, y: 0.88 },
    wheelZone: { x: 0.50, y: 0.90, rx: 0.055, ry: 0.045 }
  };

  /* ── SVG 아이콘 (48×48, 통일 외곽선) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'band': return '<svg viewBox="0 0 48 48"><rect x="7" y="19" width="34" height="12" rx="6" ' + f('#ffffff') + o + '/><rect x="15" y="22" width="14" height="6" rx="2" ' + f('#dceefc') + o + '/><circle cx="36" cy="25" r="2" fill="' + OUT + '"/><path d="M19 25 h6 M22 22 v6" stroke="#7fa3c2" stroke-width="1.6" stroke-linecap="round"/></svg>';
      case 'allergy': return '<svg viewBox="0 0 48 48"><rect x="7" y="19" width="34" height="12" rx="6" ' + f('#f9c9d0') + o + '/><rect x="17" y="22" width="14" height="6" rx="2" ' + f('#ffffff') + o + '/><path d="M24 22.6 v4.8 M21.4 25 h5.2" stroke="#c43c57" stroke-width="2.2" stroke-linecap="round"/><circle cx="36" cy="25" r="2" fill="#c43c57"/></svg>';
      case 'booklet': return '<svg viewBox="0 0 48 48"><rect x="10" y="8" width="28" height="32" rx="3" ' + f('#ffffff') + o + '/><path d="M16 8 v32" ' + o + '/><path d="M20 15 h12 M20 20 h12 M20 25 h8 M20 30 h10" stroke="#7fa3c2" stroke-width="2" stroke-linecap="round"/><rect x="21" y="33" width="10" height="4" rx="1" fill="#9fd0f5" stroke="none"/></svg>';
      case 'bpm': return '<svg viewBox="0 0 48 48"><rect x="8" y="13" width="24" height="20" rx="3" ' + f('#eef5fb') + o + '/><rect x="12" y="17" width="16" height="7" rx="1.6" ' + f('#cfe5f8') + o + '/><circle cx="17" cy="28" r="2" fill="#7fa3c2"/><circle cx="23" cy="28" r="2" fill="#7fa3c2"/><path d="M32 22 c6 -2 10 2 9 8 c-1 4 -6 6 -9 4" fill="none" ' + o + '/><path d="M32 26 h9" ' + o + '/></svg>';
      case 'steth': return '<svg viewBox="0 0 48 48"><path d="M12 10 v10 a8 8 0 0 0 16 0 v-10" fill="none" ' + o + '/><path d="M20 28 v6 a8 8 0 0 0 16 0 v-4" fill="none" ' + o + '/><circle cx="36" cy="27" r="4" ' + f('#cfe5f8') + o + '/><path d="M12 10 h4 M24 10 h4" ' + o + '/></svg>';
      case 'spo2': return '<svg viewBox="0 0 48 48"><path d="M14 16 h20 a4 4 0 0 1 4 4 v14 a4 4 0 0 1 -4 4 h-20 a4 4 0 0 1 -4 -4 v-14 a4 4 0 0 1 4 -4 z" ' + f('#ffffff') + o + '/><rect x="14" y="20" width="14" height="9" rx="2" ' + f('#17364d') + ' stroke="none"/><text x="21" y="27.4" text-anchor="middle" font-size="8" font-weight="800" fill="#ff6b81">98</text><circle cx="34" cy="33" r="3" ' + f('#9fd0f5') + o + '/><path d="M8 14 h4 M18 12 v4" ' + o + '/></svg>';
      case 'scale': return '<svg viewBox="0 0 48 48"><rect x="8" y="32" width="32" height="8" rx="3" ' + f('#eef5fb') + o + '/><rect x="20" y="8" width="8" height="26" rx="2" ' + f('#cfe5f8') + o + '/><path d="M23 12 h6 M23 17 h4 M23 22 h6" stroke="#7fa3c2" stroke-width="1.8" stroke-linecap="round"/><rect x="20" y="30" width="8" height="4" rx="1" ' + f('#9fd0f5') + o + '/></svg>';
      case 'callbell': return '<svg viewBox="0 0 48 48"><path d="M10 30 a14 14 0 0 1 28 0 z" ' + f('#f3f8fc') + o + '/><rect x="8" y="30" width="32" height="6" rx="3" ' + f('#cfe5f8') + o + '/><path d="M24 16 v-5" ' + o + '/><circle cx="24" cy="10" r="2.6" ' + f('#e4574f') + o + '/><path d="M14 40 h20" ' + o + '/></svg>';
      case 'bedtag': return '<svg viewBox="0 0 48 48"><rect x="8" y="12" width="32" height="18" rx="3" ' + f('#ffffff') + o + '/><path d="M14 18 h14 M14 23 h20" stroke="#7fa3c2" stroke-width="2" stroke-linecap="round"/><path d="M14 30 v8 M34 30 v8" ' + o + '/><rect x="26" y="17" width="9" height="6" rx="1.4" ' + f('#9fd0f5') + o + '/></svg>';
      case 'bed': return '<svg viewBox="0 0 48 48"><path d="M8 20 v18 M40 20 v18 M8 30 h32" ' + o + '/><path d="M8 22 h10 v8" ' + f('#dff0fb') + o + '/><rect x="18" y="24" width="22" height="6" rx="2" ' + f('#cfe5f8') + o + '/><path d="M10 38 v4 M38 38 v4" ' + o + '/></svg>';
      case 'gloves': return '<svg viewBox="0 0 48 48"><path d="M17 40 v-12 l-4 -8 a2.4 2.4 0 0 1 4.4 -1.8 l3.6 6 v-14 a2.4 2.4 0 0 1 4.8 0 v11 v-13 a2.4 2.4 0 0 1 4.8 0 v13 v-9 a2.4 2.4 0 0 1 4.8 0 v11 l2 -3 a2.2 2.2 0 0 1 4 2 l-5 9 v9 z" ' + f('#e3f1fb') + o + '/></svg>';
      case 'swab': return '<img src="assets/vs/swab.webp" alt="" draggable="false">';
      case 'bowl': return '<svg viewBox="0 0 48 48"><path d="M7 22 h34 a17 12 0 0 1 -34 0 z" ' + f('#e6eef4') + o + '/><path d="M7 22 h34" ' + o + '/><path d="M14 22 c3 4 5 6 10 7" fill="none" stroke="#7fb4e8" stroke-width="1.8"/></svg>';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="17" y="18" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="23" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 18 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'foley': return '<svg viewBox="0 0 48 48"><path d="M8 38 c10 -2 16 -9 18 -17 c1.6 -5 5 -8 9 -6" fill="none" ' + o + '/><circle cx="36" cy="13" r="6" ' + f('#f9d5d0') + o + '/><rect x="6" y="32" width="11" height="9" rx="2.4" ' + f('#eaf6ff') + o + '/><path d="M35 6 v-3 M40 6 l3 -3" ' + o + '/></svg>';
      case 'drain': return '<svg viewBox="0 0 48 48"><rect x="14" y="14" width="16" height="20" rx="6" ' + f('#eaf6ff') + o + '/><path d="M22 14 v-6 M18 34 l-6 8" fill="none" ' + o + '/><path d="M17 26 h10 v5 a3 3 0 0 1 -3 3 h-4 a3 3 0 0 1 -3 -3 z" ' + f('#f1c96d') + ' stroke="none"/></svg>';
      case 'thermo': return '<svg viewBox="0 0 48 48"><path d="M22 10 a4 4 0 0 1 8 0 v18 a8 8 0 1 1 -8 0 z" ' + f('#ffffff') + o + '/><circle cx="26" cy="34" r="4.6" fill="#e4574f"/><path d="M26 34 v-18" stroke="#e4574f" stroke-width="3" stroke-linecap="round"/><path d="M31 14 h5 M31 19 h4 M31 24 h5" stroke="#7fa3c2" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'tray': return '<svg viewBox="0 0 48 48"><rect x="6" y="18" width="36" height="18" rx="4" ' + f('#e6eef4') + o + '/><path d="M10 22 h28" stroke="#9fc0dc" stroke-width="1.8" stroke-linecap="round"/><path d="M14 30 h20" stroke="#9fc0dc" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'spirometer': return '<svg viewBox="0 0 48 48"><rect x="15" y="6" width="18" height="30" rx="5" ' + f('#eaf6ff') + o + '/><path d="M15 13 h18 M15 19 h18 M15 25 h18" fill="none" stroke="#8fb8d6" stroke-width="2"/><circle cx="21" cy="23" r="2.4" ' + f('#f2c27a') + o + '/><circle cx="27" cy="20" r="2.4" ' + f('#f2c27a') + o + '/><circle cx="24" cy="16.6" r="2.4" ' + f('#f2c27a') + o + '/><path d="M24 36 v4 h9 v4" fill="none" ' + o + '/></svg>';
      case 'clipper': return '<svg viewBox="0 0 48 48"><rect x="14" y="16" width="20" height="26" rx="5" ' + f('#dfe8f2') + o + '/><path d="M17 16 v-6 h14 v6" ' + f('#c9d8e6') + o + '/><path d="M18 10 v-5 M22 10 v-6 M26 10 v-6 M30 10 v-5" ' + o + '/><circle cx="24" cy="29" r="3.4" ' + f('#9fd0f5') + o + '/><path d="M20 37 h8" ' + o + '/></svg>';
      case 'cream': return '<svg viewBox="0 0 48 48"><path d="M15 18 h18 l-3 24 a3 3 0 0 1 -3 2.6 h-6 a3 3 0 0 1 -3 -2.6 z" ' + f('#ffffff') + o + '/><rect x="18" y="10" width="12" height="8" rx="2" ' + f('#cfe5f8') + o + '/><rect x="18" y="26" width="12" height="8" rx="1.6" ' + f('#d9f1e6') + ' stroke="#4fae7f" stroke-width="1.8"/><path d="M20 30 h8" stroke="#4fae7f" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'soap': return '<svg viewBox="0 0 48 48"><rect x="16" y="20" width="16" height="21" rx="4" ' + f('#e6f7ee') + o + '/><path d="M21 20 v-5 h12 v4" fill="none" ' + o + '/><circle cx="34" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/><path d="M20 28 c3 2 6 2 8 0" stroke="#4fae7f" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
      case 'checklist': return '<svg viewBox="0 0 48 48"><rect x="11" y="8" width="26" height="33" rx="4" ' + f('#ffffff') + o + '/><rect x="18" y="5" width="12" height="6" rx="2" ' + f('#cfe5f8') + o + '/><path d="M15 18 l2.4 2.4 l4 -4.4 M15 27 l2.4 2.4 l4 -4.4 M15 36 l2.4 2.4 l4 -4.4" fill="none" stroke="#0b6b52" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 19 h8 M24 28 h8 M24 37 h5" stroke="#7fa3c2" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'gown': return '<svg viewBox="0 0 48 48"><path d="M17 10 l7 5 l7 -5 l6 5 l-2 8 l-3 -1 v19 h-16 v-19 l-3 1 l-2 -8 z" ' + f('#dff0fb') + o + '/><path d="M24 15 v14" stroke="#7fb4e8" stroke-width="1.8" stroke-dasharray="3 3"/></svg>';
      case 'razor': return '<svg viewBox="0 0 48 48"><path d="M12 14 h20 l4 10 h-28 z" ' + f('#eef5fb') + o + '/><path d="M14 24 v14 M30 24 v14" ' + o + '/><path d="M14 38 h16" ' + o + '/><path d="M10 10 l28 28 M38 10 l-28 28" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'cuff': return '<svg viewBox="0 0 48 48"><rect x="6" y="16" width="30" height="18" rx="6" ' + f('#5b7fa6') + o + '/><path d="M11 22 h20 M11 28 h14" stroke="#cfe5f8" stroke-width="2.2" stroke-linecap="round"/><path d="M36 21 c5 2 7 9 3 14" fill="none" ' + o + '/><rect x="14" y="34" width="14" height="5" rx="2" ' + f('#cfe5f8') + o + '/></svg>';
      case 'medbag': return '<svg viewBox="0 0 48 48"><path d="M11 17 h26 l-2 23 a3 3 0 0 1 -3 2.6 h-16 a3 3 0 0 1 -3 -2.6 z" ' + f('#ffffff') + o + '/><path d="M18 17 c0 -6 3 -9 6 -9 c3 0 6 3 6 9" fill="none" ' + o + '/><rect x="17" y="23" width="14" height="11" rx="2" ' + f('#e6f3fb') + o + '/><path d="M20 28.5 h8 M24 24.5 v8" stroke="#2f79bf" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'fallsign': return '<svg viewBox="0 0 48 48"><path d="M24 5 L44 41 H4 Z" ' + f('#ffd84d') + ' stroke="#8a5a00" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="20" r="3.2" fill="#3a2a00"/><path d="M24 24 v8 M24 27 l-5 5 M24 27 l5 4 M18 21 h11" stroke="#3a2a00" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>';
      case 'wheel': return '<svg viewBox="0 0 48 48"><circle cx="22" cy="24" r="12" ' + f('#eef5fb') + o + '/><circle cx="22" cy="24" r="3.4" fill="#5b7fa6"/><path d="M22 12 v6 M22 30 v6 M10 24 h6 M28 24 h6" stroke="' + OUT + '" stroke-width="2.2"/><rect x="29" y="34" width="13" height="7" rx="2.4" ' + f('#d8435f') + o + '/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    var n = String(name || '');
    if (/알레르기/.test(n)) return 'allergy';
    if (/낙상.*표지판|주의 표지판|표지판/.test(n)) return 'fallsign';
    if (/바퀴|페달/.test(n)) return 'wheel';
    if (/약 봉투|약봉투/.test(n)) return 'medbag';
    if (/입원팔찌|이름표/.test(n) && !/병실/.test(n)) return 'band';
    if (/병실·침대 이름표/.test(n)) return 'bedtag';
    if (/안내서/.test(n)) return 'booklet';
    if (/간호정보조사지/.test(n)) return 'checklist';
    if (/혈압계/.test(n)) return 'bpm';
    if (/청진기/.test(n)) return 'steth';
    if (/SpO|산소포화/.test(n)) return 'spo2';
    if (/신장·체중계|체중계|신장계/.test(n)) return 'scale';
    if (/체온계/.test(n)) return 'thermo';
    if (/환의/.test(n)) return 'gown';
    if (/호출벨/.test(n)) return 'callbell';
    if (/손소독/.test(n)) return 'gelbottle';
    if (/간호기록지/.test(n)) return 'record';
    if (/소독솜|스왑/.test(n)) return 'swab';
    if (/장갑/.test(n)) return 'gloves';
    if (/곡반|쟁반/.test(n)) return 'bowl';
    if (/면도날|razor/i.test(n)) return 'razor';
    if (/Foley|유치도뇨/.test(n)) return 'foley';
    if (/JP|배액관|배액통/i.test(n)) return 'drain';
    if (/제모크림|제모제/.test(n)) return 'cream';
    if (/스파이로|incentive/i.test(n)) return 'spirometer';
    return 'box';
  }

  /* ── 유틸 ── */
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function mmss(sec) { sec = Math.max(0, Math.floor(sec)); return pad2(Math.floor(sec / 60)) + ':' + pad2(sec % 60); }
  function stampText() { var d = new Date(); return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function fmt1(n) { return (Math.round(Number(n) * 10) / 10).toFixed(1); }

  /* ═══════════════════════════════════════════════════════════════
     상태 · 세션
     ═══════════════════════════════════════════════════════════════ */
  var S = null, M = null;

  function parsePatient(rxText, boot) {
    var t = String(rxText || '');
    var p = { name: '이OO', sex: '여', age: 68, regNo: '20261224', birth: '1958-05-14', room: '내과 3병동 302호',
              dx: '신규 입원', allergy: '없음', cc: '오늘 새로 입원했는데 침대도 낯설고 허리가 뻐근해요…' };
    var m = /([가-힣A-Za-z]{1,5})\s*\(([남여])\s*\/\s*(\d+)\)/.exec(t);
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
    if (p.allergy == null || p.allergy === '') p.allergy = '없음';
    if (!p.birth) p.birth = (2026 - p.age) + '-05-14';
    return p;
  }
  function parseVitals(boot) {
    var v = null;
    if (boot && boot.vitals && boot.vitals.sys != null) {
      var b = boot.vitals;
      v = { bt: Math.round(Number(b.bt) * 10) / 10, hr: Number(b.hr) || 0, rr: Number(b.rr) || 0, sys: Number(b.sys) || 0, dia: Number(b.dia) || 0, spo2: Number(b.spo2) || 0 };
    }
    if (!v || !v.hr) v = { bt: 36.9, hr: 84, rr: 18, sys: 126, dia: 80, spo2: 97 };
    return v;
  }
  function parseHW(rxText) {
    var m = /키\s*(\d+)\s*cm\s*[·,\s]*\s*체중\s*(\d+)\s*kg/.exec(String(rxText || ''));
    var h = m ? Number(m[1]) : 160, w = m ? Number(m[2]) : 48;
    var bmi = Math.round((w / Math.pow(h / 100, 2)) * 10 + 1e-6) / 10;
    return { h: h, w: w, bmi: bmi };
  }
  function bmiCat(b) { return b < 18.5 ? '저체중' : b < 23 ? '정상' : b < 25 ? '과체중' : '비만'; }
  function vsAbnormal(v, peds) {
    var f = [];
    var btHi = peds ? 38.0 : 37.5;
    if (v.bt >= btHi) f.push('발열(BT ' + fmt1(v.bt) + '℃)');
    if (peds) {
      if (v.sys < 80 || v.sys > 120) f.push((v.sys < 80 ? '저혈압' : '고혈압') + '(BP ' + v.sys + '/' + v.dia + ' mmHg)');
      if (v.hr > 140 || v.hr < 70) f.push((v.hr > 140 ? '빈맥' : '서맥') + '(PR ' + v.hr + '회/분)');
      if (v.rr > 30 || v.rr < 14) f.push((v.rr > 30 ? '빈호흡' : '호흡저하') + '(RR ' + v.rr + '회/분)');
    } else {
      if (v.sys >= 140 || v.dia >= 90) f.push('고혈압(BP ' + v.sys + '/' + v.dia + ' mmHg)');
      if (v.sys < 90 || v.dia < 60) f.push('저혈압(BP ' + v.sys + '/' + v.dia + ' mmHg)');
      if (v.hr > 100 || v.hr < 60) f.push((v.hr > 100 ? '빈맥' : '서맥') + '(PR ' + v.hr + '회/분)');
      if (v.rr > 20 || v.rr < 12) f.push((v.rr > 20 ? '빈호흡' : '호흡저하') + '(RR ' + v.rr + '회/분)');
    }
    if (v.spo2 < 95) f.push('저산소포화도(SpO₂ ' + v.spo2 + '%)');
    return f;
  }
  function rxSummary() {
    var t = S;
    if (!t) return '';
    var ord = '';
    try { ord = String((t.emr && t.emr.order) || '').trim(); } catch (e) {}
    if (!ord) ord = '입원관리 · 낙상/욕창 위험도 사정 · 오리엔테이션';
    return '입원관리하기 · ' + ord;
  }
  function painCfgOf(peds) {
    return { n: peds ? 3 : 5, site: '허리(요부)', qual: '둔한 통증(뻐근함)', dur: '지속적(쉬지 않고 계속)', agg: '움직일 때·오래 앉아 있을 때', rel: '안정 시·체위 변경 시' };
  }
  function bradenCfgOf(p, caseId) {
    var high = (p.age >= 65) || caseId === 'admission-postop-transfer' || caseId === 'admission-elderly-pneumonia' || caseId === 'admission-copd' || caseId === 'admission-hyperglycemia';
    if (high) return { sense: 3, moist: 2, act: 1, mob: 2, nutr: 2, fric: 2, high: true };
    return { sense: 4, moist: 3, act: 2, mob: 3, nutr: 3, fric: 3, high: false };
  }
  function bradenSum(picks) { var t = 0; BRADEN_ITEMS.forEach(function (it) { t += Number(picks[it[0]] || 0); }); return t; }
  function bradenRisk(t) { return t <= 9 ? '매우 고위험' : t <= 12 ? '고위험' : t <= 14 ? '중등도 위험' : t <= 18 ? '경도 위험' : '위험 낮음'; }
  function morseCfgOf(p, caseId) {
    var peds = (p.age <= 12) || !!PEDS[caseId];
    var fall = (!peds && (FALL_CASE[caseId] || p.age >= 75)) ? 25 : 0;
    var dx = peds ? 0 : 15;
    var aid = (caseId === 'admission-fall-female') ? 15 : 0;
    var iv = (peds || caseId === 'admission-psych' || caseId === 'admission-pregnant-preterm') ? 0 : 20;
    var gait = peds ? 0 : ((FALL_CASE[caseId] || p.age >= 65) ? 10 : 0);
    var mental = peds ? 0 : ((caseId === 'admission-psych' || p.age >= 75) ? 15 : 0);
    return { fall: fall, dx: dx, aid: aid, iv: iv, gait: gait, mental: mental };
  }
  function morseSum(picks) { var t = 0; ['fall', 'dx', 'aid', 'iv', 'gait', 'mental'].forEach(function (k) { t += Number(picks[k] || 0); }); return t; }
  function morseRisk(t) { return t >= 45 ? '고위험' : t >= 25 ? '중등도 위험' : '저위험'; }
  function histData() {
    var p = S.patient, peds = S.peds;
    if (peds) return { cc: p.cc, past: '특이 과거력 없음 · 예방접종 완료', meds: '복용 중인 약 없음', surg: '수술력 없음', social: '해당 없음(소아) · 보호자 동반', family: '가족력 특이 사항 없음' };
    return { cc: p.cc, past: '고혈압(10년 전 진단) · 이상지질혈증', meds: '암로디핀 5mg 1일 1회 · 아스피린 100mg 1일 1회', surg: '10년 전 담낭절제술', social: '비흡연 · 음주 주 1회 소량 · 독거 · 수면 6시간', family: '부친 고혈압 · 모친 당뇨' };
  }
  function algResult(key) {
    var a = String(S.patient.allergy || '없음');
    if (a === '없음') return { hit: false, text: '없음' };
    if (key === 'drug' && (a === '페니실린' || a === '아스피린')) return { hit: true, text: a + ' 알레르기' };
    if (key === 'contrast' && a === '요오드 조영제') return { hit: true, text: '요오드 조영제 알레르기' };
    if (key === 'latex' && a === '라텍스') return { hit: true, text: '라텍스 알레르기' };
    return { hit: false, text: '없음' };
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
  /* v2.57.0 — 직접 조작형 단계 상태 */
  function newCheck() { return { openQ: '', matched: { name: false, reg: false }, band: false, orient: false, explained: false, ward: false }; }
  function newVitals() { return { h: HT_MAX, hSet: false, hOk: false, w: WT_MIN, wSet: false, wOk: false, cuff: false, bp: false, bpHold: 0, thermo: false, bt: false, pr: false, rr: false, spo2: false, chart: false, act: '' }; }
  function newHistory() { return { asked: { cc: false, past: false, meds: false, surg: false, social: false, family: false }, medBag: false }; }
  function newAllergy() { return { asked: { drug: false, food: false, contrast: false, latex: false }, band: false, emr: false, report: false, noneConfirmed: false, trap: '' }; }
  function newPain() { return { n: -1, nSet: false, nOk: false, site: '', siteOk: false, qual: '', qualOk: false, dur: '', durOk: false, agg: '', aggOk: false, rel: '', relOk: false }; }
  function newBraden() { return { checked: { sense: false, moist: false, act: false, mob: false, nutr: false, fric: false }, active: '', picks: { sense: '', moist: '', act: '', mob: '', nutr: '', fric: '' }, guide: { turn: false, skin: false, fric: false, edu: false } }; }
  function newMorse() { return { checked: { fall: false, dx: false, aid: false, iv: false, gait: false, mental: false }, active: '', picks: { fall: '', dx: '', aid: '', iv: '', gait: '', mental: '' }, sign: false }; }
  function newOrient() { return { bell: false, bellT: 0, rail: false, railV: RAIL_BOT, toilet: false, emerg: false, locker: false, meal: false, slip: false, light: false, rights: false, book: false }; }
  function newFinal() { return { ask: false, bell: false, lowbed: false, tidy: false, floor: false, rail: false, railV: RAIL_BOT, wheel: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }
  function recordChecks() {
    return [
      '입원 전 손위생 후 대상자에게 개방형으로 질문하고 입원팔찌 ↔ 입원지시서를 대조해 입원팔찌를 부착했다',
      '병동 안내·병실·침대 이름표를 확인하고 병상 안내(호출벨·침대·화장실)와 입원 절차·환의 착용을 설명했다',
      '신장계 막대·체중계 눈금으로 신장·체중을 측정해 BMI를 확인하고 기저 활력징후(BT·PR·RR·BP·SpO₂)를 측정했다 (이상 V/S 시 담당 의사 보고)',
      '입원 간호정보조사지로 주호소·과거력·복용약·수술력·사회력·가족력을 사정하고 복용 중인 약 봉투를 조사지에 대조했다',
      '알레르기(약물·음식·조영제·라텍스)를 사정하고 알레르기 확인 시 붉은 알레르기 밴드 착용·EMR 등록 후 담당 의사에게 보고했다',
      '통증을 NRS(0~10) 슬라이더로 사정하고 몸의 통증 부위·양상·지속시간·악화/완화요인을 확인했다',
      '욕창 위험도를 Braden 척도(감각·습기·활동·기동·영양·마찰/전단력)로 사정하고 고위험 시 체위변경·피부 관찰을 안내했다',
      '낙상 위험도를 Morse 척도로 사정하고 고위험 시 노란 낙상 주의 표지판을 부착하고 침대 최하단·양쪽 난간·바퀴 잠금·호출벨·미끄럼 방지 안내를 시행했다',
      '병실 환경·입원 생활 안내(호출벨 시연·난간·화장실·비상벨·사물함·식사·면회·회진·낙상·감염 예방·권리와 의무·안내문) 후 침대 안전·마무리 질문·마무리 손위생을 시행했다'
    ];
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '이OO(여/68), 키 160cm·체중 48kg. 신규 입원 대상자 입원관리하기(활력징후·간호정보조사·위험도 사정·오리엔테이션).';
    var pt = parsePatient(rxText, boot);
    var v = parseVitals(boot);
    var caseId = '';
    try { caseId = String((boot && boot.osceCase && boot.osceCase.id) || '').split('|')[0]; } catch (e) {}
    var emr = (boot && boot.osceCase && boot.osceCase.emr) || null;
    var peds = !!PEDS[caseId] || pt.age <= 12;
    var hw = parseHW(rxText);
    var vsFlags = vsAbnormal(v, peds);
    var bcfg = bradenCfgOf(pt, caseId);
    var mcfg = morseCfgOf(pt, caseId);
    var allergyFound = String(pt.allergy || '없음') !== '없음';
    var st = {
      id: 14, name: '14 입원관리하기', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 900, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }), stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; }),
      patient: pt, rxText: rxText, vitals: v, emr: emr,
      caseId: caseId, peds: peds, hw: hw, vsFlags: vsFlags,
      bradenCfg: bcfg, morseCfg: mcfg, painCfg: painCfgOf(peds),
      allergyFound: allergyFound,
      items: buildItems(),
      prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false,
      hyg: newHyg(), hyg3: newHygDone(),
      check: newCheck(), vitalsSt: newVitals(), hist: newHistory(), allergy: newAllergy(), pain: newPain(),
      braden: newBraden(), morse: newMorse(), orient: newOrient(), fin: newFinal(),
      record: newRecord(),
      armed: null, drag: null, hold: null, dialVal: null, done: false, result: null, lastStepAt: Date.now(), _once: {}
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
    var d = document.createElement('div'); d.className = 'adm-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.adm-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }
  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (assets/adm/*.webp + assets/iv 재사용)
     ═══════════════════════════════════════════════════════════════ */
  function admimg(href, x, y, w, h, fit) {
    return '<image href="assets/adm/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"' + (fit ? ' preserveAspectRatio="xMidYMid meet"' : ' preserveAspectRatio="none"') + '/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function admSceneImg(file) {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + admimg(file, 0, 0, 990, 605);
  }
  function svgDefs() {
    return '<defs>' +
      '<linearGradient id="admCardG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e3f0fb"/><stop offset="1" stop-color="#cfe5f8"/></linearGradient>' +
      '</defs>';
  }
  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }
  function suppliesScene() { return admSceneImg('adm_supplies.webp'); }
  function assessScene() { return admSceneImg('adm_assessment.webp'); }
  function bradenScene() { return admSceneImg('adm_braden_morse.webp'); }
  function orientScene() { return admSceneImg('adm_room_orient.webp'); }

  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    var HOME_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg>';
    var CHART_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg>';
    return '<div class="adm-root" id="adm-root">' +
      '<header class="adm-top">' +
        '<button type="button" class="adm-home" data-act="adm-home" aria-label="술기 목록으로">' + HOME_IC + '</button>' +
        '<div class="adm-ttl"><small>핵심기본간호술 4.1판 · 평가항목 14</small><b>입원관리하기 · 입원 사정·위험도·오리엔테이션</b></div>' +
        '<div class="adm-hudsp"></div>' +
        '<div class="adm-hudright">' +
          '<button type="button" class="adm-pill" id="adm-hyg-soap" data-act="adm-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="adm-pill" id="adm-hyg-gel" data-act="adm-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="adm-clock">⏱ <span id="adm-elapsed">00:00</span><em>/ 15:00</em></div>' +
          '<div class="adm-score" id="adm-score">100<small>점</small><em id="adm-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="adm-chartbtn" data-act="adm-emr" aria-label="EMR 전자 의무기록 열기">' + CHART_IC + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="adm-stepbar"><b id="adm-steplabel">1/11 물품 준비</b><button type="button" class="adm-rxchip" id="adm-rxchip" aria-label="현재 처방"></button><div class="adm-prog" id="adm-prog"></div></div>' +
      '<div class="adm-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="adm-inst-tx"></p><div class="adm-ctawrap" id="adm-cta"></div></div>' +
      '<div class="adm-body">' +
        '<main class="adm-stage" id="adm-stage">' +
          '<div class="adm-frame" id="adm-frame">' +
            '<svg class="adm-svg" id="adm-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="adm-ov" id="adm-ov"></div>' +
          '</div>' +
          '<div class="adm-toasts" id="adm-toasts"></div>' +
        '</main>' +
        '<aside class="adm-tray" id="adm-tray">' +
          '<div class="adm-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="adm-traytitle">필요한 물품</span></b><small id="adm-traysub">눌러서 선택하거나 무대로 끌어다 놓으세요</small></div>' +
          '<div class="adm-tray-list" id="adm-tray-list"></div>' +
          '<div class="adm-tray-ind" id="adm-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="adm-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--adm-vh', h + 'px');
      M.root.style.setProperty('--adm-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#adm-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#adm-elapsed'), score: host.querySelector('#adm-score'), delta: host.querySelector('#adm-delta'),
      hygSoap: host.querySelector('#adm-hyg-soap'), hygGel: host.querySelector('#adm-hyg-gel'),
      steplabel: host.querySelector('#adm-steplabel'), prog: host.querySelector('#adm-prog'), instTx: host.querySelector('#adm-inst-tx'),
      stage: host.querySelector('#adm-stage'), frame: host.querySelector('#adm-frame'), svg: host.querySelector('#adm-svg'), ov: host.querySelector('#adm-ov'),
      cta: host.querySelector('#adm-cta'), toasts: host.querySelector('#adm-toasts'), tray: host.querySelector('#adm-tray'), trayList: host.querySelector('#adm-tray-list'),
      trayInd: host.querySelector('#adm-tray-ind'), trayTitle: host.querySelector('#adm-traytitle'), traySub: host.querySelector('#adm-traysub'), fx: host.querySelector('#adm-fx'),
      rxchip: host.querySelector('#adm-rxchip')
    };
    if (isFloatingBarEnv()) M.root.classList.add('adm-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '14adm|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__ADM2_SESSION && window.__ADM2_SESSION.key === sessionKey && window.__ADM2_SESSION.S && !window.__ADM2_SESSION.S.done) {
      S = window.__ADM2_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(14);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__ADM2_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    try { ['adm_supplies.webp', 'adm_room_orient.webp', 'adm_assessment.webp', 'adm_braden_morse.webp'].forEach(function (f) { var im = new Image(); im.src = 'assets/adm/' + f; }); } catch (ePre) {}
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-admsim', '1');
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
    document.documentElement.removeAttribute('data-admsim');
    M = null;
    if (!keepSession) { window.__ADM2_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ admsimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__ADM2_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-admsim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('adm-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    M.root.style.setProperty('--adm-fw', w + 'px');
    M.root.style.setProperty('--adm-fl', fl + 'px');
    M.root.style.setProperty('--adm-ft', ft + 'px');
    M.root.style.setProperty('--adm-fh', h + 'px');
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
    paintHud(); paintStepbar(); paintInst(); paintTray(); layoutFrame(); paintScene(); paintOverlay(); paintCta(); updateLive(0); syncModals();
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
    sc.className = 'adm-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="adm-delta"></em>';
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
    var rc = M.refs.rxchip || document.getElementById('adm-rxchip');
    if (rc && S) {
      rc.innerHTML = '처방 · <i class="tp tp-tab">ADMIT</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
      rc.setAttribute('data-mode', 'admit');
    }
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') {
      var okN = S.items.filter(function (x) { return x.ok; }).length;
      return '처방(' + rxSummary() + ')을 확인하세요 — 필요 물품 ' + okN + '개를 눌러 카트에 담으세요. Foley 유치도뇨관·일반 면도날·제모크림·JP drain 배액관은 함정 −2!';
    }
    if (step === 'check') {
      var ch = S.check;
      if (S.hyg.count < 1) return '먼저 손위생을 수행하세요 — 상단 [손소독제] 또는 [물과 비누]를 누르고 파란 원 안을 6단계 문지르기.';
      if (ch.openQ !== 'open') return '대상자에게 개방형으로 질문하세요 — 핫스팟 [개방형 질문] “성함·등록번호가 어떻게 되세요?” (폐쇄형은 −2)';
      if (!(ch.matched.name && ch.matched.reg)) return '입원팔찌를 입원지시서·차트(점선 구역)로 끌어다 대조하고 부착하세요.';
      var miss = [];
      if (!ch.ward) miss.push('병동 안내·이름표');
      if (!ch.orient) miss.push('병상 안내');
      if (!ch.explained) miss.push('입원 절차·환의');
      if (miss.length) return '핫스팟을 눌러 확인하세요 — ' + miss.join(' · ');
      return '손위생·대상자 확인·입원팔찌 대조·병동/병상 안내 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'vitals') {
      var vs = S.vitalsSt, missV = [];
      if (!vs.hOk) missV.push('오른쪽 신장계 막대를 끌어 키 맞추기');
      if (!vs.wOk) missV.push('카드의 체중계 눈금을 끌어 체중 맞추기');
      if (!vs.cuff) missV.push('혈압 커프를 환자 팔로 끌기');
      else if (!vs.bp) missV.push('[혈압 측정]을 꾹 누르고 있기');
      if (!vs.bt) missV.push('체온계를 겨드랑이로 끌기');
      if (!vs.pr) missV.push('맥박(PR) 핫스팟');
      if (!vs.rr) missV.push('호흡수(RR) 핫스팟');
      if (!vs.spo2) missV.push('SpO₂ 센서를 손가락으로 끌기');
      if (!vs.chart) missV.push('기록지 반영 확인 핫스팟');
      if (missV.length) return '신장·체중·기저 V/S 측정 — ' + missV[0] + (missV.length > 1 ? ' 외 ' + (missV.length - 1) + '개' : '') + ' (' + (8 - missV.length) + '/8)';
      if (S.vsFlags.length && vs.act !== 'ok') return '⚠ 이상 활력징후: ' + S.vsFlags.join(' · ') + ' — 담당 의사에게 즉시 보고하세요!';
      return '신장·체중·BMI·기저 V/S 사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'history') {
      var hs = S.hist.asked, missH = HIST_ROWS.filter(function (r) { return !hs[r[0]]; });
      if (missH.length) return '입원 간호정보조사 ' + (6 - missH.length) + '/6 — 남은 항목 말풍선: ' + missH.map(function (r) { return r[1]; }).join(' · ');
      if (!S.hist.medBag) return '복용 중인 약 봉투를 간호정보조사지(점선 구역)로 끌어다 대조하세요.';
      return '입원 간호정보조사 완료 — [조사 완료 →]를 누르세요.';
    }
    if (step === 'allergy') {
      var ag = S.allergy, missA = ALG_ROWS.filter(function (r) { return !ag.asked[r[0]]; });
      if (missA.length) return '알레르기 4항목을 질문하세요 — 남은 말풍선: ' + missA.map(function (r) { return r[1]; }).join(' · ');
      if (S.allergyFound) {
        if (!ag.band) return '⚠ 알레르기 확인(' + esc(S.patient.allergy) + ') — 붉은 알레르기 밴드를 환자 손목으로 끌어 착용하세요.';
        if (!ag.emr) return 'EMR 등록 핫스팟 — 알레르기 항목에 등록·표시하세요.';
        if (!ag.report) return '담당 의사·약사 보고 핫스팟 — 알레르기를 즉시 보고하세요.';
        return '알레르기 표시·보고 완료 — [확인 완료 →]를 누르세요.';
      }
      if (!ag.noneConfirmed) return '4항목 모두 “없음” — 핫스팟 [알레르기 없음 확인]을 누르세요.';
      return '알레르기 사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'pain') {
      var pn = S.pain, cf = S.painCfg;
      if (!pn.nOk) return '① 카드의 NRS 슬라이더를 끌어 대상자가 말한 점수(0~10)를 맞추세요.';
      if (!pn.siteOk) return '② 환자 몸 위에서 통증 부위를 직접 누르세요 (머리·복부·허리).';
      var missP = [];
      if (!pn.qualOk) missP.push('양상');
      if (!pn.durOk) missP.push('지속시간');
      if (!pn.aggOk) missP.push('악화요인');
      if (!pn.relOk) missP.push('완화요인');
      if (missP.length) return '③ 말풍선 핫스팟을 눌러 확인 — ' + missP.join(' · ');
      return '통증 사정 완료 — NRS ' + cf.n + '점 · [확인 완료 →]를 누르세요.';
    }
    if (step === 'braden') {
      var br = S.braden;
      var chkN = BRADEN_ITEMS.filter(function (it) { return br.checked[it[0]]; }).length;
      var pickN = BRADEN_ITEMS.filter(function (it) { return !!br.picks[it[0]]; }).length;
      if (!br.active && pickN < 6) return '환자 몸의 6개 부위(① 감각 ② 습기 ③ 활동 ④ 기동 ⑤ 영양 ⑥ 마찰)를 눌러 점검하세요 (' + chkN + '/6).';
      if (br.active && !br.picks[br.active]) return '소견에 맞는 ' + BRADEN_SHORT[br.active] + ' 점수를 슬라이더(1~4점)로 맞추고 손을 떼세요.';
      if (pickN < 6) return 'Braden 척도 ' + pickN + '/6 — 아직 점검하지 않은 부위를 환자 몸에서 누르세요.';
      var bt = bradenSum(br.picks);
      if (bt <= BRADEN_HIGH) {
        var gd = br.guide, missG = ['turn', 'skin', 'fric', 'edu'].filter(function (k) { return !gd[k]; });
        if (missG.length) return '⚠ Braden ' + bt + '점(고위험) — 욕창 예방 간호 안내 핫스팟 4개를 누르세요 (' + (4 - missG.length) + '/4, 누락 −2).';
      }
      return '욕창 위험도 사정 완료 — Braden ' + bt + '점(' + bradenRisk(bt) + ') · [확인 완료 →]를 누르세요.';
    }
    if (step === 'morse') {
      var ms = S.morse;
      var mchk = MORSE_ITEMS.filter(function (it) { return ms.checked[it[0]]; }).length;
      var mpick = MORSE_ITEMS.filter(function (it) { return ms.picks[it[0]] !== ''; }).length;
      if (!ms.active && mpick < 6) return '병실·환자 6곳(① 낙상력 ② 이차진단 ③ 보조기구 ④ 정맥수액 ⑤ 보행 ⑥ 정신상태)을 눌러 점검하세요 (' + mchk + '/6).';
      if (ms.active && ms.picks[ms.active] === '') return '소견에 맞는 점수를 슬라이더로 고르고 손을 떼세요 — ' + (MORSE_ITEMS.filter(function (it) { return it[0] === ms.active; })[0][1].split(' — ')[0]);
      if (mpick < 6) return 'Morse 척도 ' + mpick + '/6 — 아직 점검하지 않은 곳을 누르세요.';
      var mt = morseSum(ms.picks);
      if (mt >= MORSE_HIGH && !ms.sign) return '⚠ Morse ' + mt + '점(고위험) — 트레이의 노란 낙상 주의 표지판을 침대 머리맡(점선 구역)으로 끌어 부착하세요.';
      return '낙상 위험도 사정 완료 — Morse ' + mt + '점(' + morseRisk(mt) + ') · [확인 완료 →]를 누르세요.';
    }
    if (step === 'orient') {
      var or = S.orient, missO = [];
      if (!or.bell) missO.push('호출벨 꾹 눌러 시연');
      if (!or.rail) missO.push('침상 난간 위로 끌어 올리기');
      var ON = [['toilet', '화장실'], ['emerg', '비상벨'], ['locker', '사물함'], ['meal', '식사·면회'], ['slip', '낙상 예방 슬리퍼'], ['light', '조명'], ['rights', '권리와 의무'], ['book', '안내문']];
      ON.forEach(function (x) { if (!or[x[0]]) missO.push(x[1]); });
      if (missO.length) return '병실 환경·입원 생활 안내 (' + (10 - missO.length) + '/10) — ' + missO[0] + (missO.length > 1 ? ' 외 ' + (missO.length - 1) + '개' : '');
      return '병실 환경·입원 생활 안내 완료 — [안내 완료 →]를 누르세요.';
    }
    if (step === 'final') {
      var fn = S.fin, missF = [];
      if (!fn.ask) missF.push('마무리 질문 말풍선');
      if (!fn.rail) missF.push('침상 난간 올리기');
      if (!fn.wheel) missF.push('바퀴 잠금 페달');
      if (!fn.bell) missF.push('호출벨 위치');
      if (!fn.lowbed) missF.push('침대 높이 최하단');
      if (!fn.tidy) missF.push('물품 정리');
      if (!fn.floor) missF.push('바닥 환경');
      if (missF.length) return '입원 마무리 (' + (7 - missF.length) + '/7) — ' + missF[0] + (missF.length > 1 ? ' 외 ' + (missF.length - 1) + '개' : '');
      if (!S.hyg3.done) return '마무리 손위생(6단계 문지름)을 수행하세요 — [마무리 손위생 →] 버튼.';
      return '입원 마무리 완료 — [간호 완료 →]를 누르세요.';
    }
    if (step === 'recordstep') return '간호기록지에 입원 경로·시각, V/S, 신장/체중·BMI, 알레르기, NRS·Braden·Morse 점수, 교육 내용을 기록하세요.';
    return '';
  }
  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="adm-cd-in"><span class="adm-cd-ring"><i id="adm-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="adm-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="adm-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('adm-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('adm-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }
  function instRefresh() { if (M && S && !S.complete) M.refs.instTx.textContent = curInstruction(); }
  /* ═══════════════════════════════════════════════════════════════
     v2.57.0 직접 조작 공통 헬퍼 (핫스팟 · 드롭존 · 드래그 아이템 · 홀드 · 슬라이더)
     ═══════════════════════════════════════════════════════════════ */
  function dhot(act, k, x, y, inner, cls, aria, hold) {
    var c2 = (cls || '') + (y > 0.68 ? ' lbl-top' : '');
    return '<button type="button" class="adm-dhot ' + c2 + '" data-act="' + act + '"' + (k ? ' data-k="' + k + '"' : '') + (hold ? ' data-hold="' + hold + '"' : '') + ' style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;"' + (aria ? ' aria-label="' + esc(aria) + '"' : '') + '>' + inner + '</button>';
  }
  function dzone(x, y, rx, ry, label, cls) {
    return '<div class="adm-dzone ' + (cls || '') + '" style="left:' + ((x - rx) * 100).toFixed(2) + '%;top:' + ((y - ry) * 100).toFixed(2) + '%;width:' + (rx * 200).toFixed(2) + '%;height:' + (ry * 200).toFixed(2) + '%;">' + (label ? '<span>' + label + '</span>' : '') + '</div>';
  }
  function ditem(attr, key, x, y, inner, lb, cls) {
    return '<button type="button" class="adm-ditem ' + (cls || '') + '" ' + attr + '="' + esc(key) + '" style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;">' +
      '<span class="di-ic">' + inner + '</span>' + (lb ? '<span class="di-lb">' + esc(lb) + '</span>' : '') + '</button>';
  }
  function inZone(x, y, z) { var dx = (x - z.x) / z.rx, dy = (y - z.y) / z.ry; return dx * dx + dy * dy <= 1.0; }
  function holdBtnHTML(key, b, small, pct) {
    return '<button type="button" class="adm-holdbtn" data-hold="' + key + '" id="adm-hold-btn"><b>' + b + '</b><small>' + small + '</small><span class="hbar"><i id="adm-hold-bar" style="width:' + Math.round(Math.max(0, Math.min(1, pct || 0)) * 100) + '%;"></i></span></button>';
  }
  function bubInner(icn, title, sub) { return '<span class="adm-bic">' + icn + '</span><span class="adm-blb"><b>' + title + '</b><small>' + sub + '</small></span>'; }
  function chipTop(tx) { return '<div class="adm-chip adm-bpchip" style="left:auto;right:2%;top:2%;">' + tx + '</div>'; }
  function chipBot(tx) { return '<div class="adm-chip adm-bpchip" style="left:auto;right:2%;bottom:2%;top:auto;">' + tx + '</div>'; }

  /* ── 침대 난간 세로 트랙 (9번 orient · 10번 final 공용) ── */
  function railTrackHTML(which) {
    var isOr = which === 'or';
    var isUp = isOr ? S.orient.rail : S.fin.rail;
    var valV = isOr ? S.orient.railV : S.fin.railV;
    var kv = valV == null ? RAIL_BOT : Math.max(RAIL_TOP, Math.min(RAIL_BOT, valV));
    if (!isUp && S.drag && S.drag.mode === 'rail' && S.drag.which === which) kv = S.drag.v;
    var zoneEnd = RAIL_TOP + (RAIL_BOT - RAIL_TOP) * RAIL_ZONE;
    var zonePct = Math.round((zoneEnd - RAIL_TOP) / (RAIL_BOT - RAIL_TOP) * 100);
    return '<div class="adm-railtrack" id="adm-railtrack" style="left:' + (POS.rail.x * 100).toFixed(2) + '%;top:' + (RAIL_TOP * 100).toFixed(2) + '%;height:' + ((RAIL_BOT - RAIL_TOP) * 100).toFixed(2) + '%;">' +
      '<div class="adm-railzone" style="top:0;height:' + zonePct + '%;"><span>올림 ✓</span></div>' +
      '<div class="adm-railbar' + (isUp ? ' up' : '') + '"></div>' +
      '<button type="button" class="adm-railknob" id="adm-railknob" data-rail="' + which + '" style="top:' + ((kv - RAIL_TOP) / (RAIL_BOT - RAIL_TOP) * 100).toFixed(1) + '%;" aria-label="침대 난간 손잡이 — 위로 끌어 올리기"><span>' + (isUp ? '난간 올림 ✓' : '끌어 올리기') + '</span></button>' +
      '<div class="adm-railcap">' + (isUp ? '난간 올림 ✓ · 낙상 예방' : '침대 난간') + '</div></div>';
  }

  /* ── 2/11 손위생·대상자 확인·입원팔찌 대조 ── */
  function drugCardHTML() {
    var p = S.patient;
    return '<div class="adm-card adm-drugcard adm-noptr">' +
      '<div class="lb">입원관리 처방 · 대상자</div>' +
      '<div class="nm">' + esc(p.name) + ' <small>' + esc(p.sex) + '/' + esc(p.age) + ' · ' + esc(p.regNo) + ' · ' + esc(p.room) + '</small></div>' +
      '<div class="rx">' + esc(p.dx) + '<br><b>' + esc(rxSummary()) + '</b></div>' +
      '</div>';
  }
  function overlayCheck() {
    var c = S.check, h = '';
    h += drugCardHTML();
    var matched = c.matched.name && c.matched.reg;
    h += dzone(POS.chart.x, POS.chart.y, POS.chart.rx, POS.chart.ry, matched ? '입원지시서·차트 대조 ✓' : '입원지시서·차트 — 입원팔찌를 끌어다 대조', 'adm-zone-chart' + (matched ? ' done' : ''));
    h += dhot('adm-cq', 'open', POS.qOpen.x, POS.qOpen.y, bubInner('💬', '개방형 질문', '“성함·등록번호가 어떻게 되세요?”'), 'adm-bub' + (c.openQ === 'open' ? ' on' : ''), '개방형 질문');
    h += dhot('adm-cq', 'closed', POS.qClosed.x, POS.qClosed.y, bubInner('💬', '폐쇄형 질문', '“' + esc(S.patient.name) + ' 님 맞으세요?”'), 'adm-bub adm-bub-bad' + (c.openQ === 'closed' ? ' bad' : ''), '폐쇄형 질문');
    h += dhot('adm-ccheck', 'orient', POS.cOrient.x, POS.cOrient.y, bubInner(c.orient ? '✓' : '🛏', '병상 안내', c.orient ? '완료 ✓' : '호출벨·침대·화장실'), 'adm-bub' + (c.orient ? ' on' : ''), '병상 안내');
    h += dhot('adm-ccheck', 'explained', POS.cExplained.x, POS.cExplained.y, bubInner(c.explained ? '✓' : '🗣', '입원 절차·환의', c.explained ? '완료 ✓' : '입원 절차·환의 착용'), 'adm-bub' + (c.explained ? ' on' : ''), '입원 절차·환의 착용 설명');
    h += dhot('adm-ccheck', 'ward', POS.cWard.x, POS.cWard.y, bubInner(c.ward ? '✓' : '🏥', '병동 안내·이름표', c.ward ? '확인 ✓' : '병실·침대 이름표'), 'adm-bub' + (c.ward ? ' on' : ''), '병동 안내·이름표 확인');
    if (!matched) h += ditem('data-drag', 'band', POS.band.x, POS.band.y, ic('band'), '입원팔찌 → 차트로', 'adm-di-band');
    var cn = [c.openQ === 'open', matched, c.orient, c.explained, c.ward].filter(Boolean).length;
    h += chipBot('확인 ' + cn + '/5' + (S.hyg.count > 0 ? ' · 손위생 ✓' : ''));
    return h;
  }

  /* ── 3/11 신장·체중 측정 · 기저 활력징후(V/S) ── */
  function vitalsCardHTML() {
    var vs = S.vitalsSt, hw = S.hw;
    var wv = vs.wSet ? vs.w : WT_MIN;
    var wpct = clamp((wv - WT_MIN) / (WT_MAX - WT_MIN), 0, 1) * 100;
    var h = '<div class="adm-card adm-icard" id="adm-vtcard"><div class="t">📏 신장·체중 측정 · 기저 활력징후(V/S)</div>' +
      '<div class="adm-vitsub">오른쪽 <b>신장계 막대</b>와 아래 <b>체중계 눈금</b>을 끌어 처방·차트의 키·체중에 맞추고, 커프·체온계·센서를 환자에게 끌어다 측정하세요.</div>';
    if (!vs.wOk) {
      h += '<div class="adm-dialhead">체중계 눈금 — <b id="adm-wval">' + wv + ' kg</b></div>' +
        '<div class="adm-vslider"><div class="adm-vtrack" id="adm-wtrack"><div class="adm-vfill" id="adm-wfill" style="width:' + wpct.toFixed(1) + '%;"></div>' +
        '<button type="button" class="adm-vknob" id="adm-wknob" data-wslide="1" style="left:' + wpct.toFixed(1) + '%;" aria-label="체중계 눈금 맞추기"></button></div>' +
        '<div class="adm-vticks"><span>30</span><span>50</span><span>70</span><span>100</span></div></div>';
    } else {
      h += '<div class="adm-brph ok">체중계 눈금 ' + hw.w + ' kg ✓</div>';
    }
    if (vs.cuff && !vs.bp) h += holdBtnHTML('bp', '혈압 측정', '커프를 꾹 눌러 팽창 · 수축기/이완기 읽기', (vs.bpHold || 0) / BP_HOLD);
    var done = [vs.hOk ? '키' : '', vs.wOk ? '체중' : '', vs.bt ? 'BT' : '', vs.pr ? 'PR' : '', vs.rr ? 'RR' : '', vs.bp ? 'BP' : '', vs.spo2 ? 'SpO₂' : '', vs.chart ? '기록' : ''].filter(Boolean);
    h += '<div class="adm-brph' + (done.length === 8 ? ' ok' : '') + '">측정: ' + (done.length ? done.join(' · ') : '아직 없음') + ' (' + done.length + '/8)</div>';
    h += '<div class="adm-note">이상 V/S(발열·고혈압·저혈압·빈맥·빈호흡·저산소포화도)는 담당 의사에게 즉시 보고 — 미보고 −2!</div></div>';
    return h;
  }
  function overlayVitals() {
    var vs = S.vitalsSt, v = S.vitals, h = '';
    h += vitalsCardHTML();
    /* 신장계 막대 (오른쪽 세로 슬라이더) */
    if (!vs.hOk) {
      var hv = vs.hSet ? vs.h : HT_MAX;
      var hf = clamp((HT_MAX - hv) / (HT_MAX - HT_MIN), 0, 1);
      var tt = POS.htTrack.top, tb = POS.htTrack.bot;
      h += '<div class="adm-htrack" id="adm-htrack" style="left:' + (POS.htTrack.x * 100).toFixed(2) + '%;top:' + (tt * 100).toFixed(2) + '%;height:' + ((tb - tt) * 100).toFixed(2) + '%;">' +
        '<div class="trk"></div>' +
        '<div class="tick" style="top:0%;">200</div><div class="tick" style="top:40%;">160</div><div class="tick" style="top:100%;">100</div>' +
        '<button type="button" class="adm-htknob" id="adm-htknob" data-ht="1" style="top:' + (hf * 100).toFixed(1) + '%;" aria-label="신장계 막대 — 위아래로 끌어 키 맞추기"><span id="adm-htval">' + hv + ' cm</span></button>' +
        '<div class="adm-htcap">신장계 막대</div></div>';
    }
    /* 혈압 커프 · 체온계 · SpO₂ 센서 드래그 */
    if (!vs.cuff) {
      h += dzone(POS.cuffZone.x, POS.cuffZone.y, POS.cuffZone.rx, POS.cuffZone.ry, '혈압 커프 → 환자 팔', 'adm-zone-cuff');
      h += ditem('data-drag', 'cuff', POS.cuff.x, POS.cuff.y, ic('cuff'), '혈압 커프', 'adm-di-cuff');
    }
    if (!vs.thermo) {
      h += dzone(POS.thermoZone.x, POS.thermoZone.y, POS.thermoZone.rx, POS.thermoZone.ry, '체온계 → 겨드랑이', 'adm-zone-thermo');
      h += ditem('data-drag', 'thermo', POS.thermo.x, POS.thermo.y, ic('thermo'), '체온계', 'adm-di-thermo');
    }
    if (!vs.spo2) {
      h += dzone(POS.spo2Zone.x, POS.spo2Zone.y, POS.spo2Zone.rx, POS.spo2Zone.ry, 'SpO₂ 센서 → 손가락', 'adm-zone-spo2');
      h += ditem('data-drag', 'spo2', POS.spo2.x, POS.spo2.y, ic('spo2'), 'SpO₂ 센서', 'adm-di-spo2');
    }
    h += dhot('adm-vt', 'pr', POS.prHot.x, POS.prHot.y, bubInner(vs.pr ? '✓' : '💓', '맥박(PR) 확인', vs.pr ? (v.hr + '회/분 ✓') : '요골맥박 세기'), 'adm-bub' + (vs.pr ? ' on' : ''), '맥박 확인');
    h += dhot('adm-vt', 'rr', POS.rrHot.x, POS.rrHot.y, bubInner(vs.rr ? '✓' : '🫁', '호흡수(RR) 세기', vs.rr ? (v.rr + '회/분 ✓') : '가슴 상승 세기'), 'adm-bub lbl-top' + (vs.rr ? ' on' : ''), '호흡수 확인');
    h += dhot('adm-vt-chart', '', POS.vtChart.x, POS.vtChart.y, bubInner(vs.chart ? '✓' : '📋', '기록지 반영', vs.chart ? '확인 ✓' : '측정값 기록 확인'), 'adm-bub' + (vs.chart ? ' on' : ''), '기록지 반영 확인');
    if (vitalsAll() && S.vsFlags.length && vs.act !== 'ok') {
      h += dhot('adm-vt-act', 'ok', POS.vtRptOk.x, POS.vtRptOk.y, bubInner('⚠', '담당 의사에게 즉시 보고', S.vsFlags[0] + ' 등'), 'adm-bub', '이상 활력징후 담당 의사에게 보고');
      h += dhot('adm-vt-act', 'normal', POS.vtRptBad.x, POS.vtRptBad.y, bubInner('🚫', '정상으로 기록·관찰', '함정 −2'), 'adm-bub adm-bub-bad', '정상으로 기록하고 경과 관찰');
    }
    var n = [vs.hOk, vs.wOk, vs.bt, vs.pr, vs.rr, vs.bp, vs.spo2, vs.chart].filter(Boolean).length;
    h += chipBot('측정 ' + n + '/8' + (vs.hOk ? ' · 키 ' + S.hw.h + 'cm' : '') + (vs.wOk ? ' · ' + S.hw.w + 'kg' : ''));
    return h;
  }

  /* ── 4/11 입원 간호정보조사 ── */
  function historyCardHTML() {
    var hs = S.hist.asked;
    var n = HIST_ROWS.filter(function (r) { return hs[r[0]]; }).length;
    var st = HIST_ROWS.map(function (r) { return (hs[r[0]] ? '✓' : '○') + r[1].replace('(c.c)', ''); }).join(' ');
    return '<div class="adm-card adm-icard" id="adm-hscard"><div class="t">📋 입원 간호정보조사</div>' +
      '<div class="adm-vitsub">대상자에게 질문해 <b>주호소·과거력·복용약·수술력·사회력·가족력</b>을 말풍선으로 확인하고, 복용 중인 약 봉투를 조사지로 끌어다 대조하세요.</div>' +
      '<div class="adm-brph' + (histReady() ? ' ok' : '') + '">' + esc(st) + ' (' + n + '/6)' + (S.hist.medBag ? ' · 약 봉투 ✓' : '') + '</div>' +
      '<div class="adm-note">주호소(c.c)·과거력·복용약·수술력·사회력·가족력을 빠짐없이 사정 — 누락 −2.</div></div>';
  }
  function overlayHistory() {
    var hs = S.hist.asked, h = '';
    h += historyCardHTML();
    var items = [
      ['cc', POS.hCC, '💬', '주호소', '어디가·언제부터 불편한지'],
      ['past', POS.hPast, '📚', '과거력', '앓았던 질환·진단'],
      ['surg', POS.hSurg, '🏥', '수술력', '수술받은 적·시기'],
      ['social', POS.hSocial, '🚬', '사회력', '흡연·음주·생활'],
      ['family', POS.hFamily, '👪', '가족력', '가족 중 질환'],
      ['meds', POS.hMeds, '💊', '복용약', '복용 중인 약 종류·횟수']
    ];
    items.forEach(function (it) {
      var on = hs[it[0]];
      h += dhot('adm-hist', it[0], it[1].x, it[1].y, bubInner(on ? '✓' : it[2], it[3], on ? '확인 ✓' : it[4]), 'adm-bub' + (on ? ' on' : ''), it[3] + ' 질문');
    });
    var mdx = S.hist.medBag;
    h += dzone(POS.histChart.x, POS.histChart.y, POS.histChart.rx, POS.histChart.ry, mdx ? '간호정보조사지 대조 ✓' : '간호정보조사지 — 약 봉투를 끌어다 대조', 'adm-zone-hist' + (mdx ? ' done' : ''));
    var n = HIST_ROWS.filter(function (r) { return hs[r[0]]; }).length;
    h += chipBot('조사 ' + n + '/6' + (mdx ? ' · 약 봉투 ✓' : ''));
    return h;
  }

  /* ── 5/11 알레르기 사정 ── */
  function allergyCardHTML() {
    var ag = S.allergy;
    var n = ALG_ROWS.filter(function (r) { return ag.asked[r[0]]; }).length;
    var stat;
    if (n < 4) stat = '질문 ' + n + '/4 — 약물·음식·조영제·라텍스';
    else if (S.allergyFound) stat = '질문 4/4 · 밴드 ' + (ag.band ? '✓' : '✗') + ' · EMR ' + (ag.emr ? '✓' : '✗') + ' · 보고 ' + (ag.report ? '✓' : '✗');
    else stat = '질문 4/4 · 알레르기 없음 확인 ' + (ag.noneConfirmed ? '✓' : '✗');
    return '<div class="adm-card adm-icard" id="adm-algcard"><div class="t">⚠️ 알레르기 사정 — 약물·음식·조영제·라텍스</div>' +
      '<div class="adm-vitsub">4항목을 말풍선으로 질문합니다. 알레르기가 있으면 <b>붉은 알레르기 밴드</b>를 손목에 끌어 착용하고 EMR 등록·담당 의사 보고 핫스팟을 누르세요 (누락 −2).</div>' +
      '<div class="adm-brph' + (algReady() ? ' ok' : '') + '">' + esc(stat) + '</div>' +
      '<div class="adm-note">알레르기 확인 시 붉은 알레르기 밴드·EMR 표시·의사 보고 — 어느 하나라도 누락하면 −2!</div></div>';
  }
  function overlayAllergy() {
    var ag = S.allergy, h = '';
    h += allergyCardHTML();
    var qs = [
      ['drug', POS.algDrug, '💊', '약물 알레르기'],
      ['food', POS.algFood, '🍎', '음식 알레르기'],
      ['contrast', POS.algContrast, '🧪', '조영제 알레르기'],
      ['latex', POS.algLatex, '🧤', '라텍스 알레르기']
    ];
    qs.forEach(function (q) {
      var on = ag.asked[q[0]], res = on ? algResult(q[0]) : null;
      h += dhot('adm-alg-q', q[0], q[1].x, q[1].y, bubInner(on ? (res.hit ? '⚠' : '✓') : q[2], q[3], on ? (res.hit ? res.text : '없음 ✓') : '눌러서 질문'), 'adm-bub' + (on ? (res.hit ? ' adm-bub-alert' : ' on') : ''), q[3] + ' 질문');
    });
    var allAsked = algAskedAll();
    if (allAsked && S.allergyFound) {
      if (!ag.band) h += dzone(POS.wrist.x, POS.wrist.y, POS.wrist.rx, POS.wrist.ry, '붉은 알레르기 밴드 → 환자 손목', 'adm-zone-wrist');
      else h += dzone(POS.wrist.x, POS.wrist.y, POS.wrist.rx, POS.wrist.ry, '붉은 알레르기 밴드 착용 ✓', 'adm-zone-wrist done');
      h += dhot('adm-alg', 'emr', POS.algEmr.x, POS.algEmr.y, bubInner(ag.emr ? '✓' : '🗂', 'EMR 등록', ag.emr ? '등록 ✓' : '알레르기 항목 표시'), 'adm-bub' + (ag.emr ? ' on' : ''), 'EMR 알레르기 등록');
      h += dhot('adm-alg', 'report', POS.algReport.x, POS.algReport.y, bubInner(ag.report ? '✓' : '📣', '담당 의사·약사 보고', ag.report ? '보고 ✓' : '알레르기 즉시 보고'), 'adm-bub' + (ag.report ? ' on' : ''), '담당 의사·약사에게 알레르기 보고');
    } else if (allAsked && !S.allergyFound) {
      h += dhot('adm-alg-none', '', POS.algNone.x, POS.algNone.y, bubInner(ag.noneConfirmed ? '✓' : '👌', '알레르기 없음 확인', ag.noneConfirmed ? '확인 ✓' : '4항목 모두 “없음”'), 'adm-bub' + (ag.noneConfirmed ? ' on' : ''), '알레르기 없음 확인');
    }
    h += dhot('adm-alg-trap', '', POS.algTrap.x, POS.algTrap.y, bubInner('🚫', '그냥 진행', '확인 없이 다음 단계 — 함정 −2'), 'adm-bub adm-bub-bad', '확인 없이 그대로 진행');
    var n = ALG_ROWS.filter(function (r) { return ag.asked[r[0]]; }).length;
    h += chipBot('알레르기 ' + n + '/4' + (allAsked ? (S.allergyFound ? (ag.band && ag.emr && ag.report ? ' · 표시·보고 ✓' : ' · ⚠ ' + esc(S.patient.allergy)) : (ag.noneConfirmed ? ' · 없음 ✓' : ' · 확인 필요')) : ''));
    return h;
  }

  /* ── 6/11 통증 사정(NRS) ── */
  function painCardHTML() {
    var pn = S.pain, cf = S.painCfg;
    var nv = pn.nSet ? pn.n : 0;
    var pct = clamp(nv / NRS_MAX, 0, 1) * 100;
    return '<div class="adm-card adm-icard" id="adm-pncard"><div class="t">🩹 통증 사정 (NRS 0~10)</div>' +
      '<div class="adm-vitsub">대상자: “허리가 조금 뻐근해요. 0~10점 중 <b>' + cf.n + '점</b> 정도예요.” — 슬라이더를 끌어 점수를 맞추세요.</div>' +
      '<div class="adm-dialhead">NRS 통증 점수 — <b id="adm-nval">' + nv + ' 점</b></div>' +
      '<div class="adm-vslider"><div class="adm-vtrack" id="adm-ntrack"><div class="adm-vfill" id="adm-nfill" style="width:' + pct.toFixed(1) + '%;"></div>' +
      '<button type="button" class="adm-vknob" id="adm-nknob" data-nslide="1" style="left:' + pct.toFixed(1) + '%;" aria-label="NRS 통증 점수 슬라이더"></button></div>' +
      '<div class="adm-vticks"><span>0</span><span>2</span><span>4</span><span>6</span><span>8</span><span>10</span></div></div>' +
      '<div class="adm-brph' + (painReady() ? ' ok' : '') + '">점수 ' + (pn.nOk ? '✓' : '✗') + ' · 부위 ' + (pn.siteOk ? '✓' : '✗') + ' · 양상 ' + (pn.qualOk ? '✓' : '✗') + ' · 지속시간 ' + (pn.durOk ? '✓' : '✗') + ' · 악화 ' + (pn.aggOk ? '✓' : '✗') + ' · 완화 ' + (pn.relOk ? '✓' : '✗') + '</div>' +
      '<div class="adm-note">통증은 0~10 NRS로 사정하고 부위·양상·지속시간·악화/완화요인을 모두 확인 — 누락 −2!</div></div>';
  }
  function overlayPain() {
    var pn = S.pain, h = '';
    h += painCardHTML();
    var sites = [
      ['머리', POS.pnHead, '🤕', '머리'],
      ['복부', POS.pnAbd, '🫃', '복부'],
      ['허리(요부)', POS.pnBack, '🧍', '허리(요부)']
    ];
    sites.forEach(function (s) {
      var on = pn.siteOk && pn.site === s[0];
      h += dhot('adm-pn-site', s[0], s[1].x, s[1].y, bubInner(on ? '✓' : s[2], s[3], on ? '통증 부위 ✓' : '눌러서 부위 확인'), 'adm-bub' + (on ? ' on' : ''), '통증 부위 ' + s[3]);
    });
    var qs = [
      ['qual', POS.qQual, '💬', '통증 양상', pn.qualOk ? pn.qual + ' ✓' : '어떤 느낌인지 질문'],
      ['dur', POS.qDur, '⏱', '지속시간', pn.durOk ? pn.dur + ' ✓' : '언제부터·계속 아픈지'],
      ['agg', POS.qAgg, '📈', '악화요인', pn.aggOk ? pn.agg + ' ✓' : '어떨 때 더 아픈지'],
      ['rel', POS.qRel, '📉', '완화요인', pn.relOk ? pn.rel + ' ✓' : '어떻게 하면 나은지']
    ];
    qs.forEach(function (q) {
      var on = !!pn[q[0] + 'Ok'];
      h += dhot('adm-pn-ask', q[0], q[1].x, q[1].y, bubInner(on ? '✓' : q[2], q[3], on ? q[4] : q[4]), 'adm-bub' + (on ? ' on' : ''), q[3] + ' 질문');
    });
    var n = [pn.nOk, pn.siteOk, pn.qualOk, pn.durOk, pn.aggOk, pn.relOk].filter(Boolean).length;
    h += chipBot('통증 ' + n + '/6' + (pn.nOk ? ' · NRS ' + pn.n + '점' : '') + (pn.siteOk ? ' · ' + esc(pn.site) : ''));
    return h;
  }

  /* ── 7/11 욕창 위험도(Braden) ── */
  function bradenFinding(key) {
    var high = S.bradenCfg.high;
    var map = high ? {
      sense: '통증·불편은 말로 표현하나 사지 저림으로 약간 제한',
      moist: '땀·소변으로 가끔 젖음 — 교대 시 시트 교환 필요',
      act: '침상 생활 위주 — 스스로 걷기·자리 이동 어려움',
      mob: '체위변경 시 도움 필요, 스스로는 미세 조정만 가능',
      nutr: '식사 섭취량 1/2 이하 — 수액으로 일부 보충',
      fric: '체위 변경 시 시트에 몸이 미끄러짐 — 협조적이나 도움 필요'
    } : {
      sense: '통증·불편 없이 말로 표현 가능, 감각 제한 없음',
      moist: '가끔 젖지만 자주는 아님',
      act: '보조 후 걸을 수 있으나 침상에서 자주 지냄',
      mob: '체위변경·미세 조정 스스로 가능',
      nutr: '식사 대부분 섭취 — 영양 보충 필요 없음',
      fric: '체위 변경 시 대체로 협조·미끄러짐 거의 없음'
    };
    return map[key] || '';
  }
  function bradenCardHTML() {
    var br = S.braden;
    var chkN = BRADEN_ITEMS.filter(function (it) { return br.checked[it[0]]; }).length;
    var pickN = BRADEN_ITEMS.filter(function (it) { return !!br.picks[it[0]]; }).length;
    var h = '<div class="adm-card adm-icard" id="adm-brcard"><div class="t">🛏️ 욕창 위험도 — Braden 척도</div>' +
      '<div class="adm-vitsub">환자 몸의 6개 부위를 눌러 점검하고, 소견에 맞는 점수(1~4)를 슬라이더로 맞추세요. 12점 이하 고위험!</div>';
    if (br.active) {
      var k = br.active;
      var lb = BRADEN_ITEMS.filter(function (it) { return it[0] === k; })[0][1];
      var cur = Number(br.picks[k] || 1) - 1;
      var idx = clamp(S.dialVal == null ? cur : Number(S.dialVal), 0, 3);
      var pct = idx / 3 * 100;
      h += '<div class="adm-dialrow"><b>' + esc(lb) + '</b><small>' + esc(bradenFinding(k)) + '</small></div>' +
        '<div class="adm-vslider"><div class="adm-vtrack" id="adm-dialtrack"><div class="adm-vfill" id="adm-dialfill" style="width:' + pct.toFixed(1) + '%;"></div>' +
        '<button type="button" class="adm-vknob" id="adm-dialknob" data-dial="1" style="left:' + pct.toFixed(1) + '%;" aria-label="Braden 점수 맞추기"></button></div>' +
        '<div class="adm-vticks"><span>1</span><span>2</span><span>3</span><span>4</span></div></div>' +
        '<div class="adm-dialval">선택: <b id="adm-dialval">' + (idx + 1) + '점</b> — 손을 떼면 기록' + (br.picks[k] ? ' ✓' : '') + '</div>';
    } else {
      h += '<div class="adm-brph">' + (pickN < 6 ? '아직 점검하지 않은 부위를 환자 몸에서 누르세요 (' + chkN + '/6)' : '모든 부위 점검 완료') + '</div>';
    }
    h += '<div class="adm-brph' + (bradenReady() ? ' ok' : '') + '">점검 ' + chkN + '/6 · 점수 ' + pickN + '/6' + (pickN === 6 ? ' · 합계 ' + bradenSum(br.picks) + '점(' + bradenRisk(bradenSum(br.picks)) + ')' : '') + '</div>';
    if (pickN === 6) {
      var total = bradenSum(br.picks);
      h += '<div class="adm-scorebar">Braden 총점 <b>' + total + '점</b> · ' + bradenRisk(total) + '</div>';
    }
    h += '<div class="adm-note">Braden 12점 이하 고위험 → 체위변경·피부 관찰·마찰 최소화·욕창 예방 교육 안내를 모두 시행 — 누락 −2!</div></div>';
    return h;
  }
  function overlayBraden() {
    var br = S.braden, h = '';
    h += bradenCardHTML();
    var subs = { sense: '머리·의식 확인', moist: '피부·시트 습기', act: '침상 활동', mob: '체위변경·기동', nutr: '식사 섭취량', fric: '천골·뒤꿈치' };
    var icon = { sense: '🧠', moist: '💧', act: '🛌', mob: '🦵', nutr: '🍽', fric: '🦶' };
    BRADEN_ITEMS.forEach(function (it) {
      var k = it[0], p = POS.br[k];
      h += dhot('adm-br', k, p.x, p.y, bubInner(br.picks[k] ? '✓' : (br.checked[k] ? '👁' : icon[k]), BRADEN_SHORT[k], br.picks[k] ? (br.picks[k] + '점 ✓') : (br.checked[k] ? '소견 확인' : subs[k])), 'adm-bub' + (br.picks[k] ? ' on' : '') + (br.active === k ? ' adm-bub-sel' : ''), it[1] + ' 점검');
    });
    var pickN = BRADEN_ITEMS.filter(function (it) { return !!br.picks[it[0]]; }).length;
    var total = bradenSum(br.picks);
    if (pickN === 6 && total <= BRADEN_HIGH) {
      var gd = br.guide;
      var guides = [
        ['turn', POS.brGuide.turn, '🔄', '2시간마다 체위변경', gd.turn ? '안내 ✓' : '좌·우·앙와위'],
        ['skin', POS.brGuide.skin, '👁', '피부 관찰', gd.skin ? '안내 ✓' : '천골·발뒤꿈치 발적'],
        ['fric', POS.brGuide.fric, '🛏', '마찰·전단력 최소화', gd.fric ? '안내 ✓' : '시트로 끌지 않기'],
        ['edu', POS.brGuide.edu, '🗣', '욕창 예방 교육', gd.edu ? '안내 ✓' : '보습·영양·수분']
      ];
      guides.forEach(function (g) {
        h += dhot('adm-br-guide', g[0], g[1].x, g[1].y, bubInner(gd[g[0]] ? '✓' : g[2], g[3], g[4]), 'adm-bub' + (gd[g[0]] ? ' on' : ''), g[3] + ' 안내');
      });
    }
    var chkN = BRADEN_ITEMS.filter(function (it) { return br.checked[it[0]]; }).length;
    h += chipBot('점검 ' + chkN + '/6 · 점수 ' + pickN + '/6' + (pickN === 6 ? ' · ' + total + '점 ' + bradenRisk(total) : ''));
    return h;
  }

  /* ── 8/11 낙상 위험도(Morse) ── */
  function morseFinding(key) {
    var c = S.morseCfg;
    if (key === 'fall') return c.fall ? '최근 3개월 내 낙상 경험 있음' : '최근 3개월 내 낙상 없음';
    if (key === 'dx') return c.dx ? '2개 이상 진단(고혈압·당뇨 등)' : '1개 진단';
    if (key === 'aid') return c.aid === 30 ? '휠체어 이용' : c.aid === 15 ? '지팡이·보행기 사용' : '보행보조기구 없음';
    if (key === 'iv') return c.iv ? '정맥수액 유지 중' : '정맥수액 없음';
    if (key === 'gait') return c.gait === 20 ? '보행 손상(기울어짐)' : c.gait === 10 ? '보행 약함·비틀거림' : '보행 정상(또는 침상 안정)';
    if (key === 'mental') return c.mental ? '자신의 능력을 과소평가·망각' : '자신의 능력을 인지';
    return '';
  }
  function morseCardHTML() {
    var ms = S.morse;
    var chkN = MORSE_ITEMS.filter(function (it) { return ms.checked[it[0]]; }).length;
    var pickN = MORSE_ITEMS.filter(function (it) { return ms.picks[it[0]] !== ''; }).length;
    var h = '<div class="adm-card adm-icard" id="adm-mscard"><div class="t">🚶 낙상 위험도 — Morse 척도</div>' +
      '<div class="adm-vitsub">병실·환자 6곳을 눌러 점검하고, 소견에 맞는 점수를 슬라이더로 고르세요. 45점 이상 고위험!</div>';
    if (ms.active) {
      var it = MORSE_ITEMS.filter(function (x) { return x[0] === ms.active; })[0];
      var opts = it[2];
      var cur = 0; for (var ci = 0; ci < opts.length; ci++) if (opts[ci][0] === ms.picks[ms.active]) cur = ci;
      var idx = clamp(S.dialVal == null ? cur : Number(S.dialVal), 0, opts.length - 1);
      var pct = opts.length > 1 ? idx / (opts.length - 1) * 100 : 0;
      var ticks = opts.map(function (o) { return '<span>' + o[0] + '점</span>'; }).join('');
      h += '<div class="adm-dialrow"><b>' + esc(it[1]) + '</b><small>' + esc(morseFinding(ms.active)) + '</small></div>' +
        '<div class="adm-vslider"><div class="adm-vtrack" id="adm-dialtrack"><div class="adm-vfill" id="adm-dialfill" style="width:' + pct.toFixed(1) + '%;"></div>' +
        '<button type="button" class="adm-vknob" id="adm-dialknob" data-dial="1" style="left:' + pct.toFixed(1) + '%;" aria-label="Morse 점수 고르기"></button></div>' +
        '<div class="adm-vticks">' + ticks + '</div></div>' +
        '<div class="adm-dialval">선택: <b id="adm-dialval">' + opts[idx][0] + '점 · ' + esc(opts[idx][1]) + '</b> — 손을 떼면 기록' + (ms.picks[ms.active] !== '' ? ' ✓' : '') + '</div>';
    } else {
      h += '<div class="adm-brph">' + (pickN < 6 ? '아직 점검하지 않은 곳을 병실에서 누르세요 (' + chkN + '/6)' : '모든 항목 점검 완료') + '</div>';
    }
    h += '<div class="adm-brph' + (morseReady() ? ' ok' : '') + '">점검 ' + chkN + '/6 · 점수 ' + pickN + '/6' + (pickN === 6 ? ' · 합계 ' + morseSum(ms.picks) + '점(' + morseRisk(morseSum(ms.picks)) + ')' : '') + '</div>';
    if (pickN === 6) {
      var total = morseSum(ms.picks);
      h += '<div class="adm-scorebar">Morse 총점 <b>' + total + '점</b> · ' + morseRisk(total) + '</div>';
    }
    h += '<div class="adm-note">Morse 45점 이상 고위험 → 노란 낙상 주의 표지판 부착 · 침대 최하단·양쪽 난간·바퀴 잠금·호출벨·미끄럼 방지 안내 — 누락 −2!</div></div>';
    return h;
  }
  function overlayMorse() {
    var ms = S.morse, h = '';
    h += morseCardHTML();
    var spots = [
      ['fall', POS.msFall, '🤕', '낙상력(3개월)', '최근 낙상 경험?'],
      ['dx', POS.msDx, '📋', '이차진단', '진단 2개 이상?'],
      ['aid', POS.msAid, '🦯', '보행보조기구', '지팡이·보행기·휠체어?'],
      ['iv', POS.msIv, '💧', '정맥수액·항응고제', '수액·헤파린 치료?'],
      ['gait', POS.msGait, '🚶', '보행 상태', '정상·약함·손상?'],
      ['mental', POS.msMental, '🧠', '정신 상태', '자기 능력 인지?']
    ];
    spots.forEach(function (s) {
      var k = s[0], on = ms.picks[k] !== '';
      h += dhot('adm-ms', k, s[1].x, s[1].y, bubInner(on ? '✓' : s[2], s[3], on ? (ms.picks[k] + '점 ✓') : s[4]), 'adm-bub' + (on ? ' on' : '') + (ms.active === k ? ' adm-bub-sel' : ''), s[3] + ' 점검');
    });
    var pickN = MORSE_ITEMS.filter(function (it) { return ms.picks[it[0]] !== ''; }).length;
    var total = morseSum(ms.picks);
    if (pickN === 6 && total >= MORSE_HIGH) {
      if (!ms.sign) h += dzone(POS.signZone.x, POS.signZone.y, POS.signZone.rx, POS.signZone.ry, '노란 낙상 주의 표지판 → 침대 머리맡', 'adm-zone-sign');
      else h += dzone(POS.signZone.x, POS.signZone.y, POS.signZone.rx, POS.signZone.ry, '낙상 주의 표지판 부착 ✓', 'adm-zone-sign done');
      if (ms.sign) h += '<div class="adm-signmark" style="left:' + (POS.signZone.x * 100).toFixed(2) + '%;top:' + ((POS.signZone.y - 0.02) * 100).toFixed(2) + '%;"><span class="adm-sign-ic">' + ic('fallsign') + '</span></div>';
    }
    var chkN = MORSE_ITEMS.filter(function (it) { return ms.checked[it[0]]; }).length;
    h += chipBot('점검 ' + chkN + '/6 · 점수 ' + pickN + '/6' + (pickN === 6 ? ' · ' + total + '점 ' + morseRisk(total) : '') + (total >= MORSE_HIGH && pickN === 6 ? (ms.sign ? ' · 표지판 ✓' : ' · ⚠ 표지판 필요') : ''));
    return h;
  }

  /* ── 9/11 병실 환경·입원 생활 안내 ── */
  function orientCardHTML() {
    var or = S.orient;
    var n = ORIENT_KEYS.filter(function (k) { return !!or[k]; }).length;
    var st = [['bell', '호출벨'], ['rail', '난간'], ['toilet', '화장실'], ['emerg', '비상벨'], ['locker', '사물함'], ['meal', '식사·면회'], ['slip', '슬리퍼'], ['light', '조명'], ['rights', '권리·의무'], ['book', '안내문']]
      .map(function (x) { return (or[x[0]] ? '✓' : '○') + x[1]; }).join(' ');
    return '<div class="adm-card adm-icard" id="adm-orcard"><div class="t">🏥 병실 환경 · 입원 생활 안내</div>' +
      '<div class="adm-vitsub"><b>호출벨을 꾹 눌러 시연</b>하고, <b>침상 난간 손잡이를 위로 끌어 올린</b> 뒤, 병실 곳곳의 핫스팟을 눌러 대상자에게 안내하세요.</div>' +
      '<div class="adm-brph' + (orientReady() ? ' ok' : '') + '">' + esc(st) + ' (' + n + '/10)</div>' +
      '<div class="adm-note">호출벨·난간·화장실/비상벨·사물함·식사/면회/회진·낙상(슬리퍼)·조명·권리와 의무·안내문 — 누락 −2!</div></div>';
  }
  function overlayOrient() {
    var or = S.orient, h = '';
    h += orientCardHTML();
    /* 호출벨: 꾹 눌러 시연 (홀드) */
    var bpct = Math.round(Math.min(1, (or.bellT || 0) / BELL_HOLD) * 100);
    h += dhot('adm-or-bellhold', '', POS.oBell.x, POS.oBell.y, bubInner(or.bell ? '✓' : '🔔', '호출벨 누르기 시연', or.bell ? '작동 확인 ✓' : '꾹 눌러 벨 울림 확인') + '<span class="adm-hmini"><i id="adm-hold-bar" style="width:' + bpct + '%;"></i></span>', 'adm-bub' + (or.bell ? ' on' : ''), '호출벨 꾹 눌러 시연', 'bell');
    /* 침상 난간 올리기 (세로 드래그) */
    h += railTrackHTML('or');
    var spots = [
      ['toilet', POS.oToilet, '🚻', '화장실 위치', '병실 문·화장실 안내'],
      ['emerg', POS.oEmerg, '🆘', '비상벨·호출 시스템', '병상 머리 비상벨 사용법'],
      ['locker', POS.oLocker, '🔐', '사물함·귀중품', '귀중품 보관·도난 주의'],
      ['meal', POS.oMeal, '🍚', '식사·면회·회진', '시간·면회 제한 안내'],
      ['slip', POS.oSlip, '🩴', '낙상 예방 슬리퍼', '미끄럼 방지·바닥 액체'],
      ['light', POS.oLight, '💡', '야간 조명·침대등', '호출벨 손 닿는 곳·조명'],
      ['rights', POS.oRights, '📜', '환자의 권리와 의무', '존엄·정보·선택 / 협조'],
      ['book', POS.oBook, '📖', '입원생활 안내문', '책자·준비물(물컵·세면도구)']
    ];
    spots.forEach(function (s) {
      var on = !!or[s[0]];
      h += dhot('adm-or', s[0], s[1].x, s[1].y, bubInner(on ? '✓' : s[2], s[3], on ? '안내 ✓' : s[4]), 'adm-bub' + (on ? ' on' : ''), s[3] + ' 안내');
    });
    var n = ORIENT_KEYS.filter(function (k) { return !!or[k]; }).length;
    h += chipBot('안내 ' + n + '/10' + (or.rail ? ' · 난간 ✓' : ''));
    return h;
  }

  /* ── 10/11 입원 마무리 점검 · 침대 안전 · 손위생 ── */
  function finalCardHTML() {
    var fn = S.fin;
    var n = FINAL_KEYS.filter(function (k) { return !!fn[k]; }).length + (S.hyg3.done ? 1 : 0);
    var st = [['ask', '질문'], ['rail', '난간'], ['wheel', '바퀴'], ['bell', '호출벨'], ['lowbed', '최하단'], ['tidy', '정리'], ['floor', '바닥']]
      .map(function (x) { return (fn[x[0]] ? '✓' : '○') + x[1]; }).join(' ') + ' ' + (S.hyg3.done ? '✓' : '○') + '손위생';
    return '<div class="adm-card adm-icard" id="adm-endcard"><div class="t">🏁 입원 마무리 점검 · 침대 안전 · 손위생</div>' +
      '<div class="adm-vitsub">말풍선으로 <b>마무리 질문</b> → <b>난간 올리기·바퀴 잠금</b> 드래그 → 호출벨·침대 높이·물품 정리·바닥 점검 → <b>마무리 손위생(6단계 문지름)</b>.</div>' +
      '<div class="adm-brph' + (finalReady() ? ' ok' : '') + '">' + esc(st) + ' (' + n + '/8)</div>' +
      '<button type="button" class="adm-cta adm-cardbtn" data-act="adm-fin-hyg" style="margin-top:4px;width:100%;justify-content:center;">' + (S.hyg3.done ? '마무리 손위생 완료 ✓' : '마무리 손위생 →') + '</button>' +
      '<div class="adm-note">' + (finalReady() ? '침대 안전·환경·마무리 손위생 ✓ — [간호 완료 →]' : '마무리 질문·난간·바퀴 잠금·호출벨·침대 최하단·물품 정리·바닥 점검·손위생을 모두 마쳐야 해요 — 누락 −2!') + '</div></div>';
  }
  function overlayFinal() {
    var fn = S.fin, h = '';
    h += finalCardHTML();
    h += railTrackHTML('fin');
    h += dhot('adm-fin', 'ask', POS.fAsk.x, POS.fAsk.y, bubInner(fn.ask ? '✓' : '💬', '마무리 질문', fn.ask ? '확인 ✓' : '“더 필요한 것 없으세요?”'), 'adm-bub' + (fn.ask ? ' on' : ''), '마무리 질문');
    h += dhot('adm-fin', 'bell', POS.fBell.x, POS.fBell.y, bubInner(fn.bell ? '✓' : '🔔', '호출벨 위치', fn.bell ? '손 닿는 곳 ✓' : '손 닿는 곳에 두기'), 'adm-bub' + (fn.bell ? ' on' : ''), '호출벨을 손 닿는 곳에 두기');
    h += dhot('adm-fin', 'lowbed', POS.fLowbed.x, POS.fLowbed.y, bubInner(fn.lowbed ? '✓' : '⬇', '침대 높이 최하단', fn.lowbed ? '확인 ✓' : '가장 낮게'), 'adm-bub' + (fn.lowbed ? ' on' : ''), '침대 높이 최하단으로 낮추기');
    h += dhot('adm-fin', 'tidy', POS.fTidy.x, POS.fTidy.y, bubInner(fn.tidy ? '✓' : '🧺', '사용 물품 정리', fn.tidy ? '정리 ✓' : '물품·이름표 확인'), 'adm-bub' + (fn.tidy ? ' on' : ''), '사용한 물품 정리·이름표 확인');
    h += dhot('adm-fin', 'floor', POS.fFloor.x, POS.fFloor.y, bubInner(fn.floor ? '✓' : '🧹', '바닥 환경 점검', fn.floor ? '이상 없음 ✓' : '액체·장애물 확인'), 'adm-bub' + (fn.floor ? ' on' : ''), '바닥 액체·장애물 점검');
    if (!fn.wheel) h += dzone(POS.wheelZone.x, POS.wheelZone.y, POS.wheelZone.rx, POS.wheelZone.ry, '바퀴 잠금 페달 → 침대 바퀴', 'adm-zone-wheel');
    else h += dzone(POS.wheelZone.x, POS.wheelZone.y, POS.wheelZone.rx, POS.wheelZone.ry, '바퀴 잠금 ✓', 'adm-zone-wheel done');
    if (fn.wheel) h += '<div class="adm-signmark" style="left:' + (POS.wheelZone.x * 100).toFixed(2) + '%;top:' + ((POS.wheelZone.y - 0.02) * 100).toFixed(2) + '%;"><span class="adm-sign-ic">' + ic('wheel') + '</span></div>';
    var n = FINAL_KEYS.filter(function (k) { return !!fn[k]; }).length;
    h += chipBot('마무리 ' + n + '/7' + (S.hyg3.done ? ' · 손위생 ✓' : ''));
    return h;
  }

  function recordStepCardHTML() {
    return '<div class="adm-card adm-icard adm-recstep" id="adm-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="adm-vitsub">입원 경로·시각, V/S, 신장/체중·BMI, 알레르기, NRS·Braden·Morse 점수, 교육 내용을 기록하세요.</div>' +
      '<button type="button" class="adm-cta adm-cardbtn" data-act="adm-open-record">간호기록지 작성 →</button></div>';
  }
  function sceneForStep() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep') return cartScene();
    if (id === 'check') return suppliesScene();
    if (id === 'vitals' || id === 'history') return assessScene();
    if (id === 'allergy' || id === 'pain' || id === 'braden') return bradenScene();
    if (id === 'morse' || id === 'orient' || id === 'final') return orientScene();
    if (id === 'recordstep') return suppliesScene();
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
      h += '<div class="adm-card adm-rxcard" id="adm-rxcard">' +
        '<div class="t">📋 입원관리 처방 · <span class="adm-rxtp">ADMIT</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.regNo) + '</div>' +
        '<div class="rxsub rxneed">입원팔찌 · 알레르기 밴드/스티커 · 입원생활 안내서 · 간호정보조사지 · 혈압계·체온계·청진기·SpO₂ · 신장·체중계 · 환의 · 호출벨 · 손소독제 · 간호기록지 · 이름표 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="adm-chip adm-countchip">🧺 담은 물품 <b id="adm-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[13];
        h += '<div class="adm-slot sm" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b></div>';
      });
    } else if (id === 'check') {
      h += overlayCheck();
    } else if (id === 'vitals') {
      h += overlayVitals();
    } else if (id === 'history') {
      h += overlayHistory();
    } else if (id === 'allergy') {
      h += overlayAllergy();
    } else if (id === 'pain') {
      h += overlayPain();
    } else if (id === 'braden') {
      h += overlayBraden();
    } else if (id === 'morse') {
      h += overlayMorse();
    } else if (id === 'orient') {
      h += overlayOrient();
    } else if (id === 'final') {
      h += overlayFinal();
    } else if (id === 'recordstep') {
      h += recordStepCardHTML();
      h += chipTop('입원관리 완료 · ' + esc(S.patient.name) + ' (' + esc(S.patient.dx) + ')');
    }
    M.refs.ov.innerHTML = h;
  }
  function toolsOf(id) {
    if (id === 'history' && S && S.hist && !S.hist.medBag) return [
      { key: 'medbag', name: '복용 중인 약 봉투', sub: '간호정보조사지로 끌어 대조', kind: 'medbag' }
    ];
    if (id === 'allergy' && S && S.allergyFound && algAskedAll() && !S.allergy.band) return [
      { key: 'allergyband', name: '붉은 알레르기 밴드', sub: '환자 손목으로 끌어 착용', kind: 'allergy' }
    ];
    if (id === 'morse' && morseAllPicked() && morseSum(S.morse.picks) >= MORSE_HIGH && !S.morse.sign) return [
      { key: 'fallsign', name: '노란 낙상 주의 표지판', sub: '침대 머리맡으로 끌어 부착', kind: 'fallsign' }
    ];
    if (id === 'final' && S && S.fin && !S.fin.wheel) return [
      { key: 'wheel', name: '바퀴 잠금 페달', sub: '침대 바퀴에 끌어 잠그기', kind: 'wheel' }
    ];
    return null;
  }
  function toolDone(key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'history') return key === 'medbag' && !!S.hist.medBag;
    if (id === 'allergy') return key === 'allergyband' && !!S.allergy.band;
    if (id === 'morse') return key === 'fallsign' && !!S.morse.sign;
    if (id === 'final') return key === 'wheel' && !!S.fin.wheel;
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="adm-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else if (toolsOf(id) && toolsOf(id).length) {
      M.refs.tray.classList.remove('hidden'); list.classList.add('single');
      M.refs.trayTitle.textContent = '이번 단계 도구'; M.refs.traySub.textContent = '도구를 무대로 끌어다 놓으세요 (누르기 아님)';
      toolsOf(id).forEach(function (tl) {
        var done = toolDone(tl.key);
        list.insertAdjacentHTML('beforeend', '<button type="button" class="adm-tray-item' + (done ? ' sel' : '') + '" data-tool="' + tl.key + '"' + (done ? ' disabled' : '') + '><span class="tic">' + ic(tl.kind) + '</span><b>' + esc(tl.name) + '</b><small>' + (done ? '완료 ✓' : esc(tl.sub)) + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function checkReady() { var c = S.check; return S.hyg.count > 0 && c.openQ === 'open' && c.matched.name && c.matched.reg && c.band && c.orient && c.explained && c.ward; }
  function vitalsAll() { var vs = S.vitalsSt; return !!(vs.bt && vs.pr && vs.rr && vs.bp && vs.spo2); }
  function vitalsReady() { var v = S.vitalsSt; return !!(v.hOk && v.wOk && vitalsAll() && v.chart && (!S.vsFlags.length || v.act === 'ok')); }
  function histReady() { var h = S.hist; return HIST_ROWS.every(function (r) { return h.asked[r[0]]; }) && !!h.medBag; }
  function algAskedAll() { return ALG_ROWS.every(function (r) { return S.allergy.asked[r[0]]; }); }
  function algReady() { var a = S.allergy; if (!algAskedAll()) return false; return S.allergyFound ? (a.band && a.emr && a.report) : a.noneConfirmed; }
  function painReady() { var p = S.pain; return !!(p.nOk && p.siteOk && p.qualOk && p.durOk && p.aggOk && p.relOk); }
  function bradenReady() {
    var b = S.braden;
    if (!BRADEN_ITEMS.every(function (it) { return !!b.picks[it[0]]; })) return false;
    var t = bradenSum(b.picks);
    if (t <= BRADEN_HIGH) return b.guide.turn && b.guide.skin && b.guide.fric && b.guide.edu;
    return true;
  }
  function morseAllPicked() { return MORSE_ITEMS.every(function (it) { return S.morse.picks[it[0]] !== ''; }); }
  function morseReady() {
    var m = S.morse;
    if (!morseAllPicked()) return false;
    var t = morseSum(m.picks);
    if (t >= MORSE_HIGH) return !!m.sign;
    return true;
  }
  function orientReady() { var o = S.orient; return ORIENT_KEYS.every(function (k) { return !!o[k]; }); }
  function finalReady() { var f = S.fin; return FINAL_KEYS.every(function (k) { return !!f[k]; }) && !!S.hyg3.done; }
  function paintCta() {
    if (!M) return;
    var i = curStepIdx(), id = STEPS[i].id, h = '';
    if (S.complete) {
      h = '<button type="button" class="adm-cta sub" data-act="adm-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var ready = S.prep.sel.length >= okN;
      h = '<button type="button" class="adm-cta" data-act="adm-prep-done"' + (ready ? '' : ' disabled') + '>준비 완료 →</button>';
    } else if (id === 'check') {
      h = '<button type="button" class="adm-cta" data-act="adm-check-done"' + ((S.hyg.count > 0 && S.check.openQ === 'open' && S.check.matched.name && S.check.matched.reg) ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'vitals') {
      var vs = S.vitalsSt;
      h = '<button type="button" class="adm-cta" data-act="adm-vt-done"' + ((vs.hOk && vs.wOk && vitalsAll()) ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'history') {
      h = '<button type="button" class="adm-cta" data-act="adm-hist-done">조사 완료 →</button>';
    } else if (id === 'allergy') {
      h = '<button type="button" class="adm-cta" data-act="adm-alg-done"' + (algAskedAll() ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'pain') {
      h = '<button type="button" class="adm-cta" data-act="adm-pn-done">확인 완료 →</button>';
    } else if (id === 'braden') {
      h = '<button type="button" class="adm-cta" data-act="adm-br-done">확인 완료 →</button>';
    } else if (id === 'morse') {
      h = '<button type="button" class="adm-cta" data-act="adm-ms-done">확인 완료 →</button>';
    } else if (id === 'orient') {
      h = '<button type="button" class="adm-cta" data-act="adm-or-done">안내 완료 →</button>';
    } else if (id === 'final') {
      h = '<button type="button" class="adm-cta" data-act="adm-final-done">간호 완료 →</button>';
    } else if (id === 'recordstep') {
      h = '<button type="button" class="adm-cta" data-act="adm-open-record">간호기록지 작성 →</button>';
    }
    M.refs.cta.innerHTML = h;
  }

  /* ═══════════════════════════════════════════════════════════════
     v2.57.0 — 홀드 · 슬라이더 · 실시간 렌더(updateLive) · 루프
     ═══════════════════════════════════════════════════════════════ */
  function holdRelease(silent) {
    if (!S || !S.hold) return;
    var hk = S.hold.k; S.hold = null;
    var reset = false;
    if (hk === 'bp' && !S.vitalsSt.bp) { S.vitalsSt.bpHold = 0; reset = true; if (!silent) toast('커프가 팽창할 때까지 꾹 누르고 있어야 혈압이 측정돼요', 'info'); }
    else if (hk === 'bell' && !S.orient.bell) { S.orient.bellT = 0; reset = true; if (!silent) toast('호출벨은 꾹 누르고 있어야 벨이 울려요', 'info'); }
    var hb = document.getElementById('adm-hold-btn'); if (hb) hb.classList.remove('holding');
    var dhb = document.querySelector('.adm-dhot.holding'); if (dhb) dhb.classList.remove('holding');
    if (reset) { paintOverlay(); instRefresh(); }
  }
  function updateLive(dt) {
    if (!S || !M) return;
    dt = dt || 0;
    if (!S.hold) return;
    var hk = S.hold.k, sid = STEPS[curStepIdx()].id;
    if (hk === 'bp') {
      if (sid !== 'vitals') return;
      S.vitalsSt.bpHold = Math.min(BP_HOLD, (S.vitalsSt.bpHold || 0) + dt);
      var b = document.getElementById('adm-hold-bar'); if (b) b.style.width = Math.round(S.vitalsSt.bpHold / BP_HOLD * 100) + '%';
      if (S.vitalsSt.bpHold >= BP_HOLD) {
        S.hold = null; S.vitalsSt.bp = true; fx('korotkoff');
        toast('혈압 측정 ✓ — ' + S.vitals.sys + '/' + S.vitals.dia + ' mmHg', 'ok');
        if (vitalsAll() && S.vsFlags.length && S.vitalsSt.act !== 'ok') { fx('warn'); toast('⚠ 이상 활력징후: ' + S.vsFlags.join(' · ') + ' — 담당 의사에게 즉시 보고하세요', 'warn'); }
        paintOverlay(); paintCta(); instRefresh();
      }
    } else if (hk === 'bell') {
      if (sid !== 'orient') return;
      S.orient.bellT = Math.min(BELL_HOLD, (S.orient.bellT || 0) + dt);
      var b2 = document.getElementById('adm-hold-bar'); if (b2) b2.style.width = Math.round(S.orient.bellT / BELL_HOLD * 100) + '%';
      if (S.orient.bellT >= BELL_HOLD) {
        S.hold = null; S.orient.bell = true; fx('tap');
        toast('호출벨 작동 시범 ✓ — 벨 울림 확인 · 호출벨을 손 닿는 곳에 두세요', 'ok');
        paintOverlay(); paintCta(); instRefresh();
      }
    }
  }
  /* 신장계 막대(세로) */
  function htFromClient(cy) {
    var t = document.getElementById('adm-htrack'); if (!t || !S) return;
    var r = t.getBoundingClientRect(); if (r.height < 10) return;
    var f = Math.max(0, Math.min(1, (cy - r.top) / r.height));
    var val = Math.round(HT_MAX - f * (HT_MAX - HT_MIN));
    S.vitalsSt.h = val; S.vitalsSt.hSet = true;
    var kn = document.getElementById('adm-htknob'); if (kn) kn.style.top = (f * 100).toFixed(1) + '%';
    var lb = document.getElementById('adm-htval'); if (lb) lb.textContent = val + ' cm';
  }
  function htCheck() {
    if (!S || !S.vitalsSt) return;
    if (!S.vitalsSt.hSet) return;
    var ok = Math.abs(S.vitalsSt.h - S.hw.h) <= 2;
    S.vitalsSt.hOk = ok;
    if (ok) { fx('tap'); toast('신장 측정 ✓ — ' + S.hw.h + ' cm', 'ok'); }
    else { fx('warn'); toast('신장계 막대를 다시 맞추세요 — 처방·차트의 키와 비교해 보세요', 'info'); }
    paintOverlay(); paintCta(); instRefresh();
  }
  /* 체중계 눈금(가로) */
  function wFromClient(cx) {
    var tr = document.getElementById('adm-wtrack'); if (!tr || !S) return;
    var r = tr.getBoundingClientRect(); if (r.width < 10) return;
    var f = Math.max(0, Math.min(1, (cx - r.left) / r.width));
    var val = Math.round(WT_MIN + f * (WT_MAX - WT_MIN));
    S.vitalsSt.w = val; S.vitalsSt.wSet = true;
    var pct = val / 1; pct = clamp((val - WT_MIN) / (WT_MAX - WT_MIN), 0, 1) * 100;
    var kn = document.getElementById('adm-wknob'); if (kn) kn.style.left = pct.toFixed(1) + '%';
    var fl = document.getElementById('adm-wfill'); if (fl) fl.style.width = pct.toFixed(1) + '%';
    var vv = document.getElementById('adm-wval'); if (vv) vv.textContent = val + ' kg';
  }
  function wCheck() {
    if (!S || !S.vitalsSt) return;
    if (!S.vitalsSt.wSet) return;
    var ok = Math.abs(S.vitalsSt.w - S.hw.w) <= 1;
    S.vitalsSt.wOk = ok;
    if (ok) { fx('tap'); toast('체중 측정 ✓ — ' + S.hw.w + ' kg', 'ok'); }
    else { fx('warn'); toast('체중계 눈금을 다시 맞추세요 — 처방·차트의 체중과 비교해 보세요', 'info'); }
    paintOverlay(); paintCta(); instRefresh();
  }
  /* NRS 슬라이더(0~10) */
  function nFromClient(cx) {
    var tr = document.getElementById('adm-ntrack'); if (!tr || !S) return;
    var r = tr.getBoundingClientRect(); if (r.width < 10) return;
    var f = Math.max(0, Math.min(1, (cx - r.left) / r.width));
    var val = Math.round(f * NRS_MAX);
    S.pain.n = val; S.pain.nSet = true;
    var pct = val / NRS_MAX * 100;
    var kn = document.getElementById('adm-nknob'); if (kn) kn.style.left = pct.toFixed(1) + '%';
    var fl = document.getElementById('adm-nfill'); if (fl) fl.style.width = pct.toFixed(1) + '%';
    var vv = document.getElementById('adm-nval'); if (vv) vv.textContent = val + ' 점';
  }
  function nCheck() {
    if (!S || !S.pain) return;
    if (!S.pain.nSet) return;
    var ok = Number(S.pain.n) === Number(S.painCfg.n);
    S.pain.nOk = ok;
    if (ok) { fx('tap'); toast('NRS 통증 점수 확인 ✓ — ' + S.painCfg.n + '점/10', 'ok'); }
    else { fx('warn'); toast('대상자가 말한 점수와 달라요 — 슬라이더를 다시 맞추세요', 'info'); }
    paintOverlay(); paintCta(); instRefresh();
  }
  /* Braden 1~4점 · Morse 옵션 점수 슬라이더 */
  function dialCount() {
    var id = STEPS[curStepIdx()].id;
    if (id === 'braden') return 4;
    if (id === 'morse' && S.morse.active) {
      var it = MORSE_ITEMS.filter(function (x) { return x[0] === S.morse.active; })[0];
      return it ? it[2].length : 2;
    }
    return 4;
  }
  function dialFromClient(cx) {
    var tr = document.getElementById('adm-dialtrack'); if (!tr || !S) return;
    var r = tr.getBoundingClientRect(); if (r.width < 10) return;
    var n = dialCount();
    var f = Math.max(0, Math.min(1, (cx - r.left) / r.width));
    var idx = Math.round(f * (n - 1));
    S.dialVal = idx;
    var pct = n > 1 ? idx / (n - 1) * 100 : 0;
    var kn = document.getElementById('adm-dialknob'); if (kn) kn.style.left = pct.toFixed(1) + '%';
    var fl = document.getElementById('adm-dialfill'); if (fl) fl.style.width = pct.toFixed(1) + '%';
    var dv = document.getElementById('adm-dialval');
    if (dv) {
      if (STEPS[curStepIdx()].id === 'braden') dv.textContent = (idx + 1) + '점';
      else {
        var it = MORSE_ITEMS.filter(function (x) { return x[0] === S.morse.active; })[0];
        if (it) dv.textContent = it[2][idx][0] + '점 · ' + it[2][idx][1];
      }
    }
  }
  function dialCheck() {
    if (!S) return;
    var id = STEPS[curStepIdx()].id;
    if (id === 'braden') {
      var br = S.braden; if (!br.active) return;
      var idx = clamp(Number(S.dialVal) || 0, 0, 3), val = idx + 1;
      var cfgV = Number(S.bradenCfg[br.active]);
      var lb = BRADEN_ITEMS.filter(function (it) { return it[0] === br.active; })[0][1];
      if (val === cfgV) { br.picks[br.active] = String(val); fx('tap'); toast(lb + ' ' + val + '점 ✓ — ' + bradenFinding(br.active), 'ok'); }
      else { fx('warn'); toast('소견과 맞지 않아요 — ' + lb + ' 소견을 다시 확인하세요', 'info'); }
      S.dialVal = null;
      paintTray(); paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (id === 'morse') {
      var ms = S.morse; if (!ms.active) return;
      var it = MORSE_ITEMS.filter(function (x) { return x[0] === ms.active; })[0];
      var i2 = clamp(Number(S.dialVal) || 0, 0, it[2].length - 1);
      var chosen = it[2][i2];
      if (String(chosen[0]) === String(S.morseCfg[ms.active])) { ms.picks[ms.active] = String(chosen[0]); fx('tap'); toast(it[1].split(' — ')[0] + ' ' + chosen[0] + '점 ✓ — ' + morseFinding(ms.active), 'ok'); }
      else { fx('warn'); toast('소견과 맞지 않아요 — ' + it[1].split(' — ')[0] + ' 소견을 다시 확인하세요', 'info'); }
      S.dialVal = null;
      paintTray(); paintOverlay(); paintCta(); instRefresh(); return;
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
    var f = document.querySelector('.adm-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.adm-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('adm-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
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
    var h = '<div class="adm-cover" id="adm-hyg-cover"><div class="adm-hygcard">' +
      '<div class="adm-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="adm-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="adm-hyg-body">' +
        '<div class="adm-hyg-frame" id="adm-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
          '<svg class="adm-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="adm-hyg-img" id="adm-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="adm-hyg-ring" id="adm-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="adm-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="adm-hyg-step">' + methodName + '</div><div class="adm-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="adm-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="adm-hyg-cta"><button type="button" data-act="adm-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="adm-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="adm-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="adm-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="adm-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="adm-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="adm-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, e = S.emr || {}, v = S.vitals, hw = S.hw;
    return '<div class="adm-emr" id="adm-emr"><div class="adm-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="adm-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="adm-emr-sec"><div class="h">대상자</div>' +
        '<div class="adm-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="adm-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="adm-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="adm-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="adm-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="adm-emr-row"><span>알레르기</span><b>' + esc(p.allergy || '없음') + '</b></div>' +
        '<div class="adm-emr-row"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div>' +
        '<div class="adm-emr-row"><span>활력징후</span><b>BT ' + fmt1(v.bt) + '℃ · PR ' + v.hr + ' · RR ' + v.rr + ' · BP ' + v.sys + '/' + v.dia + ' · SpO₂ ' + v.spo2 + '%</b></div>' +
        '<div class="adm-emr-row"><span>신장·체중</span><b>' + hw.h + 'cm · ' + hw.w + 'kg · BMI ' + fmt1(hw.bmi) + ' kg/m² (' + bmiCat(hw.bmi) + ')</b></div></div>' +
      '<div class="adm-emr-sec"><div class="h">입원관리 처방</div>' +
        '<div class="adm-emr-rx">' + esc(S.rxText) + '</div>' +
        (e.order ? '<div class="adm-emr-row" style="margin-top:4px;"><span>처방</span><b>' + esc(e.order) + '</b></div>' : '') +
        (e.note ? '<div class="adm-emr-row"><span>메모</span><b>' + esc(e.note) + '</b></div>' : '') +
        '<div class="adm-emr-row"><span>입원 관리</span><b>손위생 → 개방형 질문·입원팔찌↔입원지시서 대조·부착 → 신장계·체중계·V/S → 간호정보조사 → 알레르기 → NRS 통증 → Braden 욕창 → Morse 낙상 → 병실·입원 생활 안내 → 침대 안전·마무리 손위생 → 기록</b></div>' +
        '<div class="adm-emr-row"><span>이상 V/S</span><b>발열(BT ≥ ' + (S.peds ? '38.0' : '37.5') + '℃) · 고혈압(≥140/90) · 저혈압(<90/60) · 빈맥(>100)·서맥(<60) · 빈호흡(>20)·호흡저하(<12) · SpO₂ <95% → 담당 의사에게 즉시 보고</b></div>' +
        '<div class="adm-emr-row"><span>알레르기</span><b>' + (S.allergyFound ? '환자 알레르기: ' + esc(p.allergy) + ' — 붉은 알레르기 밴드 착용 · EMR 등록 · 담당 의사 보고' : '알레르기 4항목(약물·음식·조영제·라텍스) 질문 — 확인 시 붉은 밴드·EMR·보고') + '</b></div>' +
        '<div class="adm-emr-row"><span>Braden 척도</span><b>감각·습기·활동·기동·영양·마찰/전단력 각 1~4점(6~23점) · ' + BRADEN_HIGH + '점 이하 고위험 → 2시간마다 체위변경·피부 관찰·마찰 최소화·예방 교육</b></div>' +
        '<div class="adm-emr-row"><span>Morse 척도</span><b>낙상력 25 · 이차진단 15 · 보조기구 0/15/30 · 정맥수액 20 · 보행 0/10/20 · 정신상태 0/15 · ' + MORSE_HIGH + '점 이상 고위험 → 노란 낙상 주의 표지판·침대 최하단·양쪽 난간·바퀴 잠금·호출벨 손 닿는 곳·미끄럼 방지 안내</b></div>' +
        '<div class="adm-emr-row"><span>원칙</span><b>개방형 대상자 확인 · 환자의 권리와 의무 안내 · 귀중품 보관·도난 주의 · 낙상·감염 예방 · 침대 안전(최하단·난간·바퀴·호출벨)</b></div></div>' +
      '</div>';
  }
  function ccLine() {
    var c = String((S.patient && S.patient.cc) || '').trim();
    if (/호소함/.test(c)) return c;
    return c + ' — 입원 시 ' + (S.patient.dx || '증상') + ' 관련 불편을 호소함';
  }
  function vitalsLine(v) { return v ? ('BT ' + fmt1(v.bt) + '℃ · PR ' + v.hr + ' · RR ' + v.rr + ' · BP ' + v.sys + '/' + v.dia) : '—'; }
  function admitVia() {
    if (S.caseId === 'admission-observe' || S.caseId === 'admission-fall-female') return '응급실 경유 신규 입원';
    return '외래 경유 신규 입원';
  }
  function respTextOf() {
    if (S.allergyFound && S.allergy.report) return '알레르기(' + S.patient.allergy + ') 확인 — 붉은 알레르기 밴드 부착·EMR 등록 후 담당 의사에게 보고함';
    if (S.vsFlags.length && S.vitalsSt.act === 'ok') return '이상 활력징후(' + S.vsFlags[0] + ' 등) 확인 — 담당 의사에게 즉시 보고하고 재사정함';
    if (S.caseId === 'admission-fall' || S.caseId === 'admission-fall-female') return '입원 안내 중 혼자 화장실에 가려고 하여 곁에서 지지해 안전하게 앉히고 호출벨·낮은 침대·동행 필요성을 안내함';
    if (S.caseId === 'admission-copd') return '입원 안내 중 호흡곤란 악화(SpO₂ 저하) — 기좌위·산소 공급 준비 후 담당 의사에게 보고함';
    if (S.caseId === 'admission-elderly-pneumonia') return '입원 안내 중 휘청거림 — 곁에서 지지해 앉히고 낙상 위험 사정·호출벨·보호자 연락 안내 후 담당 의사에게 보고함';
    if (S.caseId === 'admission-observe') return '입원 정보조사 중 얼굴 창백·식은땀 — 조사 중단·눕혀 활력징후 측정 후 담당 의사에게 보고함';
    if (S.caseId === 'admission-pregnant-preterm') return '입원 정보조사 중 복부 뭉침·통증 호소 — 자궁수축·태아 움직임 사정 후 담당 의사에게 보고함';
    if (S.caseId === 'admission-peds') return '보호자 동반 소아 — 병실 환경·호출벨·화장실 위치를 보호자와 함께 설명하고 아이 안정 도모함';
    if (S.caseId === 'admission-postop-transfer') return '전동 직후 호흡 곤란·어지럼 호소 — 침상에서 활력징후·SpO₂·출혈 사정 후 담당 의사에게 보고함';
    if (S.caseId === 'admission-psych') return '병동 규칙·휴대폰 보관 문의에 차분히 설명하고 불안을 공감하며 담당에게 알림';
    if (S.caseId === 'admission-hyperglycemia') return '어지럼·메스꺼움 호소(혈당 420 mg/dL) — 눕혀 활력징후·탈수 사정 후 담당 의사에게 보고함';
    return '입원 사정·안내 전반에 협조적으로 응함 — “설명을 잘 이해했어요”라고 말함';
  }
  function recordHTML() {
    var r = S.record, p = S.patient, v = S.vitals, hw = S.hw;
    var RCHECKS = recordChecks();
    var doneN = r.checks.filter(Boolean).length;
    var hd = histData();
    var vsTxt = vitalsLine(v) + ' · SpO₂ ' + v.spo2 + '%' + (S.vsFlags.length ? ' · 이상 소견: ' + S.vsFlags.join(' · ') + ' → 담당 의사에게 보고' : ' · 정상 범위');
    var algTxt = S.allergyFound ? (S.patient.allergy + ' 알레르기 — 붉은 알레르기 밴드 착용 · EMR 알레르기 등록 · 담당 의사·약사 보고') : '약물·음식·조영제·라텍스 4항목 질문 — 알레르기 없음 확인';
    var bT = bradenSum(S.braden.picks), mT = morseSum(S.morse.picks);
    var bTxt = 'Braden ' + bT + '점(' + bradenRisk(bT) + ')' + (bT <= BRADEN_HIGH ? ' · 2시간마다 체위변경 · 피부(천골·발뒤꿈치) 관찰 · 마찰·전단력 최소화 · 욕창 예방 교육 안내' : ' · 고위험 아님 — 기본 피부 관찰·체위변경 교육');
    var mTxt = 'Morse ' + mT + '점(' + morseRisk(mT) + ')' + (mT >= MORSE_HIGH ? ' · 노란 낙상 주의 표지판 부착 · 침대 최하단 · 양쪽 난간 올리기 · 바퀴 잠금 · 호출벨 손 닿는 곳 · 미끄럼 방지 안내' : ' · 고위험 아님 — 기본 낙상 예방 안내');
    var pTxt = 'NRS ' + S.painCfg.n + '점/10 · 부위 ' + S.painCfg.site + ' · 양상 ' + S.painCfg.qual + ' · ' + S.painCfg.dur + ' · 악화 ' + S.painCfg.agg + ' · 완화 ' + S.painCfg.rel;
    var h = '<div class="adm-cover" id="adm-rec-cover"><div class="adm-record">' +
      '<div class="adm-rec-hd"><b>🗒 간호기록지 · 입원관리하기</b><span class="stamp">' + stampText() + '</span><button type="button" class="x" data-act="adm-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;color:#24383c;">×</button></div>' +
      '<div class="adm-rec-body">' +
        '<div class="adm-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="adm-rec-cc"><span>주호소(c.c)</span><b>' + esc(ccLine()) + '</b></div>' +
        '<div class="adm-rec-sec"><div class="lb">입원관리 기록 <em>직접 확인·수행한 내용</em></div><div class="adm-rec-grid">' +
          '<div class="adm-rec-field"><span>처방 · 진단</span><b>' + esc(rxSummary()) + ' · ' + esc(p.dx) + '</b></div>' +
          '<div class="adm-rec-field"><span>입원 경로 · 시각</span><b>' + esc(admitVia()) + ' · 입원일시 ' + stampText() + ' · ' + esc(p.room) + '</b></div>' +
          '<div class="adm-rec-field"><span>대상자 확인 · 병상 안내</span><b>개방형 확인 · 입원팔찌↔입원지시서 대조·부착 ✓ · 병동 안내·이름표 ✓ · 병상 안내(호출벨·침대·화장실) ✓ · 입원 절차·환의 설명 ✓</b></div>' +
          '<div class="adm-rec-field"><span>신장 · 체중 · BMI</span><b>키 ' + hw.h + 'cm · 체중 ' + hw.w + 'kg · BMI ' + fmt1(hw.bmi) + ' kg/m² (' + bmiCat(hw.bmi) + ') · 신장계 막대·체중계 눈금으로 측정</b></div>' +
          '<div class="adm-rec-field"><span>활력징후(V/S)</span><b>' + esc(vsTxt) + '</b></div>' +
          '<div class="adm-rec-field"><span>간호정보조사</span><b>주호소: ' + esc(ccLine()) + ' · 과거력: ' + esc(hd.past) + ' · 복용약: ' + esc(hd.meds) + ' · 수술력: ' + esc(hd.surg) + ' · 사회력: ' + esc(hd.social) + ' · 가족력: ' + esc(hd.family) + '</b></div>' +
          '<div class="adm-rec-field"><span>알레르기</span><b>' + esc(algTxt) + '</b></div>' +
          '<div class="adm-rec-field"><span>통증 사정(NRS)</span><b>' + esc(pTxt) + '</b></div>' +
          '<div class="adm-rec-field"><span>욕창 위험도(Braden)</span><b>' + esc(bTxt) + '</b></div>' +
          '<div class="adm-rec-field"><span>낙상 위험도(Morse)</span><b>' + esc(mTxt) + '</b></div>' +
          '<div class="adm-rec-field"><span>교육 내용</span><b>병실 환경·입원 생활 안내 — 호출벨 작동 시범 · 침상 난간 · 화장실·비상벨 위치 · 사물함·귀중품 보관 · 식사·면회·회진 시간 · 낙상 예방(미끄럼 방지 슬리퍼·조명) · 환자의 권리와 의무 · 입원생활 안내문(책자) 제공 · 준비 물품(물컵·세면도구) 안내</b></div>' +
          '<div class="adm-rec-field"><span>대상자 반응</span><b>' + esc(respTextOf()) + '</b></div>' +
          '<div class="adm-rec-field"><span>마무리</span><b>마무리 질문 ✓ · 물품·이름표 정리 ✓ · 침대 최하단·양쪽 난간·바퀴 잠금·호출벨 ✓ · 바닥 환경 점검 ✓ · 마무리 손위생 ✓</b></div>' +
        '</div></div>' +
        '<div class="adm-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RCHECKS.length + '</em></div><div class="adm-rec-checks">';
    RCHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="adm-rec-check' + (on ? ' on' : '') + '" data-act="adm-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="adm-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="adm-rec-resps">';
    RECORD_RESPS_UI.forEach(function (t) { h += '<button type="button" class="adm-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="adm-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="adm-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="adm-rec-note" id="adm-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="adm-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="adm-rec-submit"' + (doneN === RCHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  var RECORD_RESPS_UI = [
    '이상 반응 없음 — 입원 사정·안내에 협조적으로 응함',
    '알레르기 확인 — 붉은 알레르기 밴드 부착·EMR 등록 후 담당 의사에게 보고',
    '이상 활력징후 확인 — 담당 의사에게 즉시 보고하고 재사정',
    '입원 안내 중 어지럼·휘청 — 안전하게 지지 후 낙상 예방 조치·보고',
    '입원 안내 중 호흡곤란 악화 — 기좌위·산소 공급 준비 후 보고',
    '입원 정보조사 중 창백·식은땀 — 조사 중단·활력징후 측정 후 보고',
    '입원 정보조사 중 복부 뭉침·통증 — 수축·태아 움직임 사정 후 보고',
    '소아·보호자 동반 — 보호자와 함께 병실 안내·아이 안정 도모',
    '휴대폰·병동 규칙 문의 — 차분히 설명하고 불안 공감'
  ];
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var h = '<div class="adm-cover" id="adm-res-cover"><div class="adm-result">' +
      '<div class="adm-res-top">' +
        '<div class="adm-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="adm-res-title"><div class="k">핵심기본간호술 4.1판 · 평가항목 14</div><h2>14 입원관리하기</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="adm-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="adm-res-body">' +
        '<div class="adm-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="adm-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="adm-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="adm-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="adm-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="adm-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      '<div class="adm-res-ft"><button type="button" class="retry" data-act="adm-retry">다시 연습하기</button><button type="button" class="exit" data-act="adm-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="adm-cover adm-exitcover" id="adm-exitcover"><div class="adm-exitcard" role="dialog" aria-modal="true" aria-labelledby="adm-exit-title">' +
      '<div class="adm-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="adm-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="adm-exit-actions"><button type="button" class="stay" data-act="adm-exit-stay">계속 연습</button><button type="button" class="leave" data-act="adm-exit-leave">나가기</button></div>' +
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
    var __hi = M.refs.fx.querySelector('#adm-hyg-img');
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
    S.stepIdx = i; S.phase = i === 0 ? 'prep' : 'run'; S.armed = null; S.drag = null; S.hold = null; S.dialVal = null; S.emrOpen = false; S.complete = null;
    var id = STEPS[i].id;
    if (id === 'check') S.check = newCheck();
    if (id === 'vitals') S.vitalsSt = newVitals();
    if (id === 'history') S.hist = newHistory();
    if (id === 'allergy') S.allergy = newAllergy();
    if (id === 'pain') S.pain = newPain();
    if (id === 'braden') S.braden = newBraden();
    if (id === 'morse') S.morse = newMorse();
    if (id === 'orient') S.orient = newOrient();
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(14, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(),
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(14, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__ADM2_SESSION = { key: (window.__ADM2_SESSION && window.__ADM2_SESSION.key) || '14adm|practice', S: S };
    try { M.refs.toasts.innerHTML = ''; } catch (eT) {}
    ghostHide();
    S.emrOpen = false; S._hygMode = null; S.drag = null; S.hold = null; S.dialVal = null; S.armed = null;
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
    M.homeBtn = M.root.querySelector('.adm-home');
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
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'adm-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
  function toolKind(key) { var id = STEPS[curStepIdx()].id, tl = toolsOf(id) || []; for (var k = 0; k < tl.length; k++) if (tl[k].key === key) return tl[k].kind; return 'box'; }
  function toolName(key) { var id = STEPS[curStepIdx()].id, tl = toolsOf(id) || []; for (var k = 0; k < tl.length; k++) if (tl[k].key === key) return tl[k].name; return key; }
  function dragIcon(k) { return k === 'band' ? 'band' : k === 'cuff' ? 'cuff' : k === 'thermo' ? 'thermo' : k === 'spo2' ? 'spo2' : 'box'; }
  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'adm-hyg-cover') { closeHyg(); return; }
    if (t.id === 'adm-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.adm-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.adm-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#adm-fx')) return;
    if (S.complete && t.closest && t.closest('#adm-frame')) return;
    if (S.done) return;
    /* ── 홀드 버튼 (혈압 커프 팽창) ── */
    var hb = t.closest && t.closest('.adm-holdbtn');
    if (hb) {
      try { e.preventDefault(); } catch (erH) {}
      S.hold = { k: hb.getAttribute('data-hold'), id: e.pointerId == null ? 1 : e.pointerId };
      hb.classList.add('holding');
      fx('tap');
      return;
    }
    /* ── 홀드 핫스팟 (호출벨 꾹 누르기) ── */
    var dhb = t.closest && t.closest('.adm-dhot[data-hold]');
    if (dhb) {
      try { e.preventDefault(); } catch (erD) {}
      S.hold = { k: dhb.getAttribute('data-hold'), id: e.pointerId == null ? 1 : e.pointerId };
      dhb.classList.add('holding');
      fx('tap');
      return;
    }
    var i = curStepIdx(), id = STEPS[i].id;
    /* ── 무대 드래그 아이템 (입원팔찌 · 혈압 커프 · 체온계 · SpO₂ 센서) ── */
    var di = t.closest && t.closest('.adm-ditem');
    if (di) {
      if (S.complete) return;
      var dk = di.getAttribute('data-drag');
      if (dk) { S.drag = { mode: 'ditem', k: dk, x0: e.clientX, y0: e.clientY, moved: false, icon: dragIcon(dk) }; try { e.preventDefault(); } catch (erJ) {} return; }
    }
    /* ── 침대 난간 손잡이 드래그 ── */
    var rl = t.closest && t.closest('.adm-railknob');
    if (rl) {
      if (id === 'orient') {
        if (S.orient.rail) return;
        S.drag = { mode: 'rail', which: 'or', v: S.orient.railV == null ? RAIL_BOT : S.orient.railV, lastY: e.clientY };
      } else if (id === 'final') {
        if (S.fin.rail) return;
        S.drag = { mode: 'rail', which: 'fin', v: S.fin.railV == null ? RAIL_BOT : S.fin.railV, lastY: e.clientY };
      } else return;
      try { e.preventDefault(); } catch (erR) {}
      return;
    }
    /* ── 신장계 막대 (세로 슬라이더) ── */
    var htk = t.closest && t.closest('.adm-htknob, .adm-htrack .trk');
    if (htk) {
      if (id !== 'vitals' || S.vitalsSt.hOk) return;
      S.drag = { mode: 'htslide', id: e.pointerId == null ? 1 : e.pointerId };
      htFromClient(e.clientY);
      try { e.preventDefault(); } catch (erHt) {}
      return;
    }
    /* ── 체중계 눈금 (가로 슬라이더) ── */
    var wsk = t.closest && t.closest('#adm-wknob, #adm-wtrack');
    if (wsk) {
      if (id !== 'vitals' || S.vitalsSt.wOk) return;
      S.drag = { mode: 'wslide', id: e.pointerId == null ? 1 : e.pointerId };
      wFromClient(e.clientX);
      try { e.preventDefault(); } catch (erW) {}
      return;
    }
    /* ── NRS 통증 슬라이더 ── */
    var nsk = t.closest && t.closest('#adm-nknob, #adm-ntrack');
    if (nsk) {
      if (id !== 'pain' || S.pain.nOk) return;
      S.drag = { mode: 'nslide', id: e.pointerId == null ? 1 : e.pointerId };
      nFromClient(e.clientX);
      try { e.preventDefault(); } catch (erN) {}
      return;
    }
    /* ── Braden / Morse 점수 슬라이더 ── */
    var dsk = t.closest && t.closest('#adm-dialknob, #adm-dialtrack');
    if (dsk) {
      if (id !== 'braden' && id !== 'morse') return;
      S.drag = { mode: 'dial', id: e.pointerId == null ? 1 : e.pointerId };
      dialFromClient(e.clientX);
      try { e.preventDefault(); } catch (erDl) {}
      return;
    }
    /* ── 트레이 도구 (끌어다 놓기 전용) ── */
    var trIt = t.closest && t.closest('.adm-tray-item');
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
    if (S.drag && S.drag.mode === 'htslide') { htFromClient(e.clientY); return; }
    if (S.drag && S.drag.mode === 'wslide') { wFromClient(e.clientX); return; }
    if (S.drag && S.drag.mode === 'nslide') { nFromClient(e.clientX); return; }
    if (S.drag && S.drag.mode === 'dial') { dialFromClient(e.clientX); return; }
    if (S.drag && S.drag.mode === 'rail') {
      var dR = S.drag; var dy = e.clientY - dR.lastY; dR.lastY = e.clientY;
      var fR = frameBox();
      if (fR && fR.h) dR.v = Math.max(RAIL_TOP, Math.min(RAIL_BOT, dR.v + dy / fR.h));
      var kn = document.getElementById('adm-railknob');
      if (kn) kn.style.top = ((dR.v - RAIL_TOP) / (RAIL_BOT - RAIL_TOP) * 100).toFixed(1) + '%';
      return;
    }
    if (!S.drag) return;
    var d = S.drag;
    if (d.mode === 'tray') {
      if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) { d.moved = true; ghostShow(d.kind, e.clientX, e.clientY); }
      if (d.moved) ghostShow(d.kind, e.clientX, e.clientY);
      return;
    }
    if (d.mode === 'ditem') {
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
      } else if (ta.el) {
        S._tapAct = null;
      }
    }
    if (S.hold) {
      if (e.type === 'pointercancel' || S.hold.id == null || e.pointerId === S.hold.id) holdRelease(false);
    }
    var d = S.drag; if (!d) return;
    var uv = uvFromClient(e.clientX, e.clientY);
    if (d.mode === 'rail') {
      S.drag = null;
      var zoneEnd = RAIL_TOP + (RAIL_BOT - RAIL_TOP) * RAIL_ZONE;
      var isOr = d.which === 'or';
      if (d.v <= zoneEnd) {
        if (isOr) { S.orient.railV = RAIL_TOP; S.orient.rail = true; } else { S.fin.railV = RAIL_TOP; S.fin.rail = true; }
        fx('snap'); toast('침대 난간 올림 ✓ — 낙상 예방', 'ok');
        paintOverlay(); paintCta(); instRefresh();
      } else {
        if (isOr) S.orient.railV = RAIL_BOT; else S.fin.railV = RAIL_BOT;
        fx('tap'); toast('난간 손잡이를 맨 위 구간까지 끌어 올려야 해요', 'info');
        paintOverlay();
      }
      return;
    }
    if (d.mode === 'htslide') { S.drag = null; htCheck(); return; }
    if (d.mode === 'wslide') { S.drag = null; wCheck(); return; }
    if (d.mode === 'nslide') { S.drag = null; nCheck(); return; }
    if (d.mode === 'dial') { S.drag = null; dialCheck(); return; }
    if (d.mode === 'tray') {
      S.drag = null; ghostHide();
      if (d.moved) {
        M._supUntil = performance.now() + 240;
        if (uv && inFrame(uv, 0.03)) dropAt(uv, d.key);
      }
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
    if (t.id === 'adm-rec-note' && S.record) { S.record.note = t.value; return; }
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'adm-exitcover' || (tgtC.classList && tgtC.classList.contains('adm-cover')))) return;
    }
    if (e.target && e.target.id === 'adm-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#adm-emr') && !e.target.closest("[data-act='adm-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#adm-emr') && !e.target.closest("[data-act='adm-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var trIt = e.target.closest && e.target.closest('.adm-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key = trIt.getAttribute('data-tool');
      if (key === 'item') {
        var idx = Number(trIt.getAttribute('data-i')); var it = S.items[idx]; if (!it) return;
        if (!it.ok) {
          if (S.prep.wrong.indexOf(idx) < 0) {
            S.prep.wrong.push(idx);
            addErr('wrong-item', it.err || ('불필요한 물품: ' + it.name + ' — 입원관리에 필요하지 않아요'), 'prep-' + idx);
          }
          paintTray(); paintOverlay(); paintCta(); return;
        }
        if (S.prep.selMap[idx]) { delete S.prep.selMap[idx]; S.prep.sel = S.prep.sel.filter(function (x) { return x !== idx; }); fx('tap'); }
        else { if (S.prep.sel.length >= 14) { toast('카트 선반이 가득 찼어요 (최대 14개)', 'info'); return; } S.prep.selMap[idx] = true; S.prep.sel.push(idx); fx('pick'); }
        paintTray(); paintOverlay(); paintCta(); return;
      }
      if (key) {
        if (trIt.disabled || toolDone(key)) return;
        toast('도구는 무대로 끌어다 놓아 사용합니다', 'info');
        return;
      }
    }
  }

  function handleAct(act, el) {
    var i = curStepIdx(), id = STEPS[i].id;
    if (!act) return;
    if (act === 'adm-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'adm-exit-stay') { stayInSim(); return; }
    if (act === 'adm-exit-leave') { exitToHome(); return; }
    if (act === 'adm-count-skip') { skipCountdown(); return; }
    if (act === 'adm-retry') { retry(); return; }
    if (act === 'adm-exit') { exitToHome(); return; }
    if (act === 'adm-hyg') {
      var mode = id === 'final' ? 'final' : 'main';
      openHyg(mode, el ? el.getAttribute('data-m') : 'gel'); return;
    }
    if (act === 'adm-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'adm-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'adm-hyg-close') { closeHyg(); return; }
    if (act === 'adm-hyg-start') { hygStart(); return; }
    if (S.complete) return;

    /* ── 1/11 물품 준비 ── */
    if (act === 'adm-prep-done') {
      if (id !== 'prep') return;
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      if (S.prep.sel.length < okN) return;
      completeStep('물품 준비 완료'); return;
    }
    /* ── 2/11 손위생·대상자 확인·입원팔찌 대조 ── */
    if (act === 'adm-cq') {
      if (id !== 'check') return;
      var qk = el.getAttribute('data-k');
      if (qk === 'closed') {
        S.check.openQ = 'closed';
        addErr('closed-q', '폐쇄형 질문은 잘못된 확인을 막지 못해요 — “성함·등록번호가 어떻게 되세요?”라고 개방형으로 질문하세요 (−2)', 'closed-q', 2);
        paintOverlay(); instRefresh(); return;
      }
      if (S.hyg.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [손소독제]·[물과 비누]', 'info'); return; }
      S.check.openQ = 'open'; fx('tap');
      toast('개방형 질문 ✓ — 대상자가 스스로 이름과 등록번호를 말하게 했어요', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'adm-ccheck') {
      if (id !== 'check') return;
      var ck = el.getAttribute('data-k');
      if (S.hyg.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [손소독제]·[물과 비누]', 'info'); return; }
      if (S.check.openQ !== 'open') { toast('먼저 개방형 질문으로 대상자를 확인하세요', 'info'); return; }
      if (S.check[ck]) return;
      S.check[ck] = true; fx('tap');
      toast(ck === 'orient' ? '병상 안내 ✓ — 호출벨·침대 위치·화장실 위치' : ck === 'explained' ? '입원 절차·환의 착용 설명 ✓' : '병동 안내·병실·침대 이름표 확인 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'adm-check-done') {
      if (id !== 'check') return;
      if (S.hyg.count < 1) { addErr('hygiene', '환자 접촉 전 손위생을 먼저 수행하세요', 'check-hyg', 2); return; }
      if (S.check.openQ !== 'open' || !S.check.matched.name || !S.check.matched.reg) { toast('대상자 확인을 완료하세요', 'info'); return; }
      if (!S.check.band) { addErr('band-miss', '입원팔찌 대조·부착 누락 — 입원팔찌를 입원지시서로 끌어다 대조하고 손목에 부착해야 합니다 (−2)', 'band-miss', 2); return; }
      if (!S.check.ward) { addErr('ward-miss', '병동 안내·이름표 확인 누락 — 병실·침대 이름표 확인과 병동 안내 (−2)', 'ward-miss', 2); return; }
      if (!S.check.orient) { addErr('orient-miss', '병상 안내 누락 — 호출벨·침대 위치·화장실 위치 안내 (−2)', 'orient-miss', 2); return; }
      if (!S.check.explained) { addErr('explain-miss', '입원 절차·환의 착용 설명 누락 (−2)', 'explain-miss', 2); return; }
      completeStep('손위생·대상자 확인·입원팔찌 대조·병동/병상 안내 완료'); return;
    }
    /* ── 3/11 신장·체중·기저 V/S ── */
    if (act === 'adm-vt') {
      if (id !== 'vitals') return;
      var vk = el.getAttribute('data-k'), vs1 = S.vitalsSt, v = S.vitals;
      if (vk === 'pr') {
        if (vs1.pr) return;
        vs1.pr = true; fx('pulse_tick'); toast('맥박(PR) 확인 ✓ — ' + v.hr + '회/분 (규칙적)', 'ok');
      } else if (vk === 'rr') {
        if (vs1.rr) return;
        vs1.rr = true; fx('tap'); toast('호흡수(RR) 확인 ✓ — ' + v.rr + '회/분 (규칙적)', 'ok');
      }
      if (vitalsAll() && S.vsFlags.length && vs1.act !== 'ok') { fx('warn'); toast('⚠ 이상 활력징후: ' + S.vsFlags.join(' · ') + ' — 담당 의사에게 즉시 보고하세요', 'warn'); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'adm-vt-act') {
      if (id !== 'vitals') return;
      var vak = el.getAttribute('data-k'), vs2 = S.vitalsSt;
      if (vak === 'ok') { vs2.act = 'ok'; fx('tap'); toast('이상 활력징후를 담당 의사에게 즉시 보고하고 재측정·필요 조치를 준비했어요 ✓', 'ok'); }
      else {
        vs2.act = 'bad';
        addErr('vs-noreport', '이상 활력징후(' + S.vsFlags.join(' · ') + ')를 정상으로 기록하거나 그대로 두면 위험해요 — 담당 의사에게 즉시 보고해야 합니다 (−2)', 'vs-noreport', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'adm-vt-chart') {
      if (id !== 'vitals') return;
      if (!(S.vitalsSt.hOk && S.vitalsSt.wOk && vitalsAll())) { toast('모든 활력징후를 측정한 뒤 기록지에 반영하세요', 'info'); return; }
      if (S.vitalsSt.chart) return;
      S.vitalsSt.chart = true; fx('tap');
      toast('기록지 반영 ✓ — 키 ' + S.hw.h + 'cm · 체중 ' + S.hw.w + 'kg · BMI ' + fmt1(S.hw.bmi) + ' · V/S 5항목 기록 확인', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'adm-vt-done') {
      if (id !== 'vitals') return;
      var vs5 = S.vitalsSt;
      if (!vs5.hOk) { addErr('vt-h', '신장 측정 누락 — 신장계 막대를 끌어 키를 맞추세요 (−2)', 'vt-h-miss', 2); return; }
      if (!vs5.wOk) { addErr('vt-w', '체중 측정 누락 — 체중계 눈금을 끌어 체중을 맞추세요 (−2)', 'vt-w-miss', 2); return; }
      if (!vs5.cuff || !vs5.bp) { addErr('vt-bp', '혈압 측정 누락 — 혈압 커프를 환자 팔로 끌어 [혈압 측정]을 꾹 누르세요 (−2)', 'vt-bp-miss', 2); return; }
      if (!vs5.bt) { addErr('vt-bt', '체온 측정 누락 — 체온계를 겨드랑이로 끌어다 측정 (−2)', 'vt-bt-miss', 2); return; }
      if (!vs5.pr) { addErr('vt-pr', '맥박(PR) 사정 누락 — 요골맥박 핫스팟 (−2)', 'vt-pr-miss', 2); return; }
      if (!vs5.rr) { addErr('vt-rr', '호흡수(RR) 사정 누락 — 호흡수 핫스팟 (−2)', 'vt-rr-miss', 2); return; }
      if (!vs5.spo2) { addErr('vt-spo2', 'SpO₂ 측정 누락 — SpO₂ 센서를 손가락으로 끌어다 측정 (−2)', 'vt-spo2-miss', 2); return; }
      if (!vs5.chart) { addErr('vt-chart', '기록지 반영 확인 누락 — 측정값을 기록지에 반영하세요 (−2)', 'vt-chart-miss', 2); return; }
      if (S.vsFlags.length && vs5.act !== 'ok') { addErr('vs-miss', '이상 활력징후(' + S.vsFlags.join(' · ') + ')를 확인하고도 담당 의사에게 보고하지 않았어요. 즉시 보고 (−2)', 'vs-miss', 2); return; }
      completeStep('신장·체중·BMI·기저 V/S 사정 완료 — BMI ' + fmt1(S.hw.bmi)); return;
    }
    /* ── 4/11 입원 간호정보조사 ── */
    if (act === 'adm-hist') {
      if (id !== 'history') return;
      var hk = el.getAttribute('data-k');
      if (S.hist.asked[hk]) return;
      S.hist.asked[hk] = true; fx('tap');
      var hd = histData(); var hl = HIST_ROWS.filter(function (r) { return r[0] === hk; })[0];
      toast(hl[1] + ' ✓ — ' + String(hd[hk]).slice(0, 40), 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'adm-hist-done') {
      if (id !== 'history') return;
      var ha2 = S.hist.asked, missH = HIST_ROWS.filter(function (r) { return !ha2[r[0]]; });
      if (missH.length) { addErr('hist-miss', '입원 간호정보조사 누락 — ' + missH[0][1] + ' 등 ' + missH.length + '항목 질문 필요 (−2)', 'hist-miss', 2); return; }
      if (!S.hist.medBag) { addErr('hist-med', '복용 중인 약 봉투 대조 누락 — 약 봉투를 간호정보조사지로 끌어다 대조 (−2)', 'hist-med-miss', 2); return; }
      completeStep('입원 간호정보조사 완료'); return;
    }
    /* ── 5/11 알레르기 사정 ── */
    if (act === 'adm-alg-q') {
      if (id !== 'allergy') return;
      var ak = el.getAttribute('data-k');
      if (S.allergy.asked[ak]) return;
      S.allergy.asked[ak] = true;
      var res = algResult(ak);
      if (res.hit) { S.allergy.found = true; fx('warn'); toast('⚠ 알레르기 확인 — ' + res.text + '! 붉은 알레르기 밴드 착용·EMR 등록·담당 의사 보고 필요', 'warn'); }
      else { fx('tap'); toast('알레르기 질문 ✓ — ' + ALG_ROWS.filter(function (r) { return r[0] === ak; })[0][1] + ': 없음', 'ok'); }
      paintTray(); paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'adm-alg') {
      if (id !== 'allergy' || !S.allergyFound) return;
      var agk = el.getAttribute('data-k'); if (S.allergy[agk]) return;
      S.allergy[agk] = true; fx('tap');
      toast(agk === 'emr' ? 'EMR 알레르기 등록·표시 ✓' : '담당 의사·약사에게 알레르기 보고 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'adm-alg-trap') {
      if (id !== 'allergy') return;
      addErr('alg-trap', '알레르기 확인 없이 그대로 진행하는 판단은 위험해요 — 확인 후 붉은 알레르기 밴드 착용·EMR 등록·담당 의사 보고 (−2)', 'alg-trap', 2);
      return;
    }
    if (act === 'adm-alg-none') {
      if (id !== 'allergy' || S.allergyFound) return;
      S.allergy.noneConfirmed = !S.allergy.noneConfirmed; fx('tap');
      if (S.allergy.noneConfirmed) toast('알레르기 없음 확인 ✓ — 4항목 모두 “없음”', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'adm-alg-done') {
      if (id !== 'allergy') return;
      if (!algAskedAll()) { toast('알레르기 4항목을 먼저 질문하세요', 'info'); return; }
      var al = S.allergy;
      if (S.allergyFound) {
        if (!al.band) { addErr('alg-band', '알레르기 확인 후 붉은 알레르기 밴드 착용 누락 — 붉은 밴드를 환자 손목으로 끌어다 착용 (−2)', 'alg-band-miss', 2); return; }
        if (!al.emr) { addErr('alg-emr', 'EMR 알레르기 등록·표시 누락 (−2)', 'alg-emr-miss', 2); return; }
        if (!al.report) { addErr('alg-report', '알레르기 담당 의사 보고 누락 (−2)', 'alg-report-miss', 2); return; }
        completeStep('알레르기 사정·표시·보고 완료 — ' + S.patient.allergy); return;
      }
      if (!al.noneConfirmed) { addErr('alg-none', '알레르기 사정 후 “알레르기 없음 확인” 누락 (−2)', 'alg-none-miss', 2); return; }
      completeStep('알레르기 사정 완료 — 알레르기 없음'); return;
    }
    /* ── 6/11 통증 사정(NRS) ── */
    if (act === 'adm-pn-site') {
      if (id !== 'pain') return;
      var sv = el.getAttribute('data-k'), pn1 = S.pain;
      if (sv === S.painCfg.site) { pn1.site = sv; pn1.siteOk = true; fx('tap'); toast('통증 부위 확인 ✓ — ' + sv, 'ok'); }
      else { fx('warn'); toast('통증 부위를 다시 확인하세요 — 대상자는 “' + S.painCfg.site + '”라고 말해요', 'info'); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'adm-pn-ask') {
      if (id !== 'pain') return;
      var aq = el.getAttribute('data-k'), pn2 = S.pain, cf = S.painCfg;
      var mapK = { qual: 'qual', dur: 'dur', agg: 'agg', rel: 'rel' };
      if (!mapK[aq] || pn2[aq + 'Ok']) return;
      pn2[aq] = cf[aq]; pn2[aq + 'Ok'] = true; fx('tap');
      toast((aq === 'qual' ? '통증 양상' : aq === 'dur' ? '지속시간' : aq === 'agg' ? '악화요인' : '완화요인') + ' ✓ — ' + cf[aq], 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'adm-pn-done') {
      if (id !== 'pain') return;
      var pn3 = S.pain, cf3 = S.painCfg;
      if (!pn3.nOk) { addErr('pn-n', '통증(NRS) 사정 누락 — 슬라이더로 0~10 점수 확인 (−2)', 'pn-n-miss', 2); return; }
      if (!pn3.siteOk) { addErr('pn-site', '통증 부위 사정 누락 — 환자 몸의 통증 부위 직접 탭 (−2)', 'pn-site-miss', 2); return; }
      if (!pn3.qualOk) { addErr('pn-qual', '통증 양상 사정 누락 (−2)', 'pn-qual-miss', 2); return; }
      if (!pn3.durOk) { addErr('pn-dur', '통증 지속시간 사정 누락 (−2)', 'pn-dur-miss', 2); return; }
      if (!pn3.aggOk || !pn3.relOk) { addErr('pn-mod', '통증 악화·완화요인 확인 누락 (−2)', 'pn-mod-miss', 2); return; }
      completeStep('통증 사정 완료 — NRS ' + cf3.n + '점'); return;
    }
    /* ── 7/11 욕창 위험도(Braden) ── */
    if (act === 'adm-br') {
      if (id !== 'braden') return;
      var bk = el.getAttribute('data-k'), br0 = S.braden;
      if (!BRADEN_ITEMS.filter(function (it) { return it[0] === bk; })[0]) return;
      var first = !br0.checked[bk];
      br0.checked[bk] = true; br0.active = bk; S.dialVal = null; fx('tap');
      if (first) toast(BRADEN_ITEMS.filter(function (it) { return it[0] === bk; })[0][1] + ' 소견 — ' + bradenFinding(bk), 'info');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'adm-br-guide') {
      if (id !== 'braden') return;
      var bgk = el.getAttribute('data-k'); S.braden.guide[bgk] = !S.braden.guide[bgk]; fx('tap');
      if (S.braden.guide[bgk]) toast(bgk === 'turn' ? '2시간마다 체위변경 안내 ✓' : bgk === 'skin' ? '피부 관찰(천골·발뒤꿈치) 안내 ✓' : bgk === 'fric' ? '마찰·전단력 최소화 안내 ✓' : '욕창 예방 교육 안내 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'adm-br-done') {
      if (id !== 'braden') return;
      var brP = S.braden.picks;
      if (!BRADEN_ITEMS.every(function (it) { return !!brP[it[0]]; })) { addErr('br-miss', '욕창 위험도(Braden 척도) 사정 누락 — 6부위 점검·점수 산정 (−2)', 'br-miss', 2); return; }
      var bT = bradenSum(brP);
      if (bT <= BRADEN_HIGH) {
        var g = S.braden.guide;
        if (!(g.turn && g.skin && g.fric && g.edu)) { addErr('br-guide', 'Braden ' + bT + '점(고위험) 욕창 예방 간호 안내 누락 — 2시간마다 체위변경·피부 관찰·마찰 최소화·욕창 예방 교육 (−2)', 'br-guide-miss', 2); return; }
      }
      completeStep('욕창 위험도 사정 완료 — Braden ' + bT + '점(' + bradenRisk(bT) + ')'); return;
    }
    /* ── 8/11 낙상 위험도(Morse) ── */
    if (act === 'adm-ms') {
      if (id !== 'morse') return;
      var mk2 = el.getAttribute('data-k'), ms0 = S.morse;
      if (!MORSE_ITEMS.filter(function (it) { return it[0] === mk2; })[0]) return;
      var mfirst = !ms0.checked[mk2];
      ms0.checked[mk2] = true; ms0.active = mk2; S.dialVal = null; fx('tap');
      if (mfirst) toast(MORSE_ITEMS.filter(function (it) { return it[0] === mk2; })[0][1].split(' — ')[0] + ' 소견 — ' + morseFinding(mk2), 'info');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'adm-ms-done') {
      if (id !== 'morse') return;
      var msP = S.morse.picks;
      if (!morseAllPicked()) { addErr('ms-miss', '낙상 위험도(Morse 척도) 사정 누락 — 6곳 점검·점수 산정 (−2)', 'ms-miss', 2); return; }
      var mT = morseSum(msP);
      if (mT >= MORSE_HIGH && !S.morse.sign) { addErr('ms-sign', 'Morse ' + mT + '점(고위험) — 노란 낙상 주의 표지판을 침대 머리맡으로 끌어 부착해야 합니다 (−2)', 'ms-sign-miss', 2); return; }
      completeStep('낙상 위험도 사정 완료 — Morse ' + mT + '점(' + morseRisk(mT) + ')'); return;
    }
    /* ── 9/11 병실 환경·입원 생활 안내 ── */
    if (act === 'adm-or-bellhold') { return; }
    if (act === 'adm-or') {
      if (id !== 'orient') return;
      var ok2 = el.getAttribute('data-k');
      if (S.orient[ok2]) return;
      S.orient[ok2] = true; fx('tap');
      var ot = { toilet: '화장실 위치 안내 ✓', emerg: '비상벨·호출 시스템 사용법 안내 ✓', locker: '사물함·귀중품 보관·도난 주의 안내 ✓', meal: '식사·면회·회진 시간 안내 ✓', slip: '낙상 예방 — 미끄럼 방지 슬리퍼·바닥 액체 즉시 닦기 안내 ✓', light: '야간 조명·침대등·호출벨 손 닿는 곳 안내 ✓', rights: '환자의 권리와 의무 안내 ✓', book: '입원생활 안내문(책자)·준비물 안내 ✓' };
      toast(ot[ok2] || '안내 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'adm-or-done') {
      if (id !== 'orient') return;
      if (!S.orient.bell) { addErr('or-bell', '호출벨 작동 시범 누락 — 호출벨을 꾹 눌러 벨 울림을 확인하고 손 닿는 곳에 두세요 (−2)', 'or-bell-miss', 2); return; }
      if (!S.orient.rail) { addErr('or-rail', '침상 난간 올리기 누락 — 난간 손잡이를 위로 끌어 올려 고정 (−2)', 'or-rail-miss', 2); return; }
      var orp = S.orient, ON2 = [['toilet', '화장실 위치'], ['emerg', '비상벨·호출 시스템'], ['locker', '사물함·귀중품 보관'], ['meal', '식사·면회·회진'], ['slip', '낙상 예방 슬리퍼'], ['light', '조명·호출벨 위치'], ['rights', '환자의 권리와 의무'], ['book', '입원생활 안내문·준비물']];
      var missO = ON2.filter(function (x) { return !orp[x[0]]; });
      if (missO.length) {
        addErr('or-' + missO[0][0], '병실 환경·입원 생활 안내 누락 — ' + missO[0][1] + ' 등 ' + missO.length + '항목 (−2)', 'or-miss-' + missO[0][0], 2);
        return;
      }
      completeStep('병실 환경·입원 생활 안내 완료'); return;
    }
    /* ── 10/11 입원 마무리 점검·침대 안전·마무리 손위생 ── */
    if (act === 'adm-fin') {
      if (id !== 'final') return;
      var fk = el.getAttribute('data-k');
      if (S.fin[fk]) return;
      S.fin[fk] = true; fx('tap');
      var ft = { ask: '마무리 질문 ✓ — “더 필요하신 것 없으세요? 호출벨로 불러 주세요”', bell: '호출벨 손 닿는 곳에 두기 ✓', lowbed: '침대 높이 최하단 확인 ✓', tidy: '사용한 물품 정리·이름표 확인 ✓', floor: '바닥 액체·장애물 없음 확인 ✓' };
      toast(ft[fk] || '확인 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'adm-fin-hyg') { if (id !== 'final') return; openHyg('final', 'gel'); return; }
    if (act === 'adm-final-done') {
      if (id !== 'final') return;
      var fnp = S.fin;
      if (!fnp.ask) { addErr('final-ask', '마무리 질문 누락 — “더 필요하신 것 없으세요?” 말풍선 (−2)', 'final-ask', 2); return; }
      if (!fnp.rail) { addErr('final-rails', '침대 난간 올리기 누락 — 난간 손잡이를 위로 끌어 올리기 (−2)', 'final-rails', 2); return; }
      if (!fnp.wheel) { addErr('final-wheel', '침대 바퀴 잠금 누락 — 바퀴 잠금 페달을 침대 바퀴로 끌어다 잠그기 (−2)', 'final-wheel', 2); return; }
      if (!fnp.bell) { addErr('final-bell', '호출벨을 손 닿는 곳에 두기 누락 (−2)', 'final-bell', 2); return; }
      if (!fnp.lowbed) { addErr('final-lowbed', '침대 높이 최하단 확인 누락 (−2)', 'final-lowbed', 2); return; }
      if (!fnp.tidy) { addErr('final-tidy', '사용한 물품 정리·이름표 확인 누락 (−2)', 'final-tidy', 2); return; }
      if (!fnp.floor) { addErr('final-floor', '바닥 환경 점검(액체·장애물) 누락 (−2)', 'final-floor', 2); return; }
      if (!S.hyg3.done) { addErr('final-hyg', '마무리 손위생 누락 — [마무리 손위생 →] (−2)', 'final-hyg', 2); return; }
      completeStep('입원 마무리 점검·침대 안전·마무리 손위생 완료'); return;
    }
    if (act === 'adm-open-record') { if (id !== 'final' && id !== 'recordstep') return; fx('tap'); openRecord(); return; }
    if (act === 'adm-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'adm-rec-check') {
      var ci = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.adm-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci] = !S.record.checks[ci]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.adm-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'adm-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.adm-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.adm-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'adm-rec-submit') {
      var doneN = S.record.checks.filter(Boolean).length;
      if (doneN < recordChecks().length || !S.record.resp) return;
      finish(); return;
    }
  }

  function dropAt(uv, key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'history') {
      if (key !== 'medbag' || S.hist.medBag) return;
      if (!inZone(uv.u, uv.v, POS.histChart)) { toast('복용 중인 약 봉투는 간호정보조사지(점선 구역)로 끌어다 대조하세요', 'info'); return; }
      S.hist.medBag = true; if (!S.hist.asked.meds) S.hist.asked.meds = true; fx('drop');
      toast('복용 중인 약 봉투 ↔ 간호정보조사지 대조 ✓ — ' + histData().meds, 'ok');
      paintTray(); paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (id === 'allergy') {
      if (key !== 'allergyband' || S.allergy.band || !S.allergyFound) return;
      if (!inZone(uv.u, uv.v, POS.wrist)) { toast('붉은 알레르기 밴드는 환자 손목(점선 구역)으로 끌어다 착용하세요', 'info'); return; }
      S.allergy.band = true; fx('drop');
      toast('붉은 알레르기 밴드 착용 ✓ — ' + S.patient.allergy + ' 알레르기 식별', 'ok');
      paintTray(); paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (id === 'morse') {
      if (key !== 'fallsign' || S.morse.sign) return;
      if (!inZone(uv.u, uv.v, POS.signZone)) { toast('노란 낙상 주의 표지판은 침대 머리맡(점선 구역)으로 끌어다 부착하세요', 'info'); return; }
      S.morse.sign = true; fx('drop');
      toast('노란 낙상 주의 표지판 부착 ✓ — 침대 머리맡·병실 입구에 낙상 고위험 표시', 'ok');
      paintTray(); paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (id === 'final') {
      if (key !== 'wheel' || S.fin.wheel) return;
      if (!inZone(uv.u, uv.v, POS.wheelZone)) { toast('바퀴 잠금 페달은 침대 바퀴(점선 구역)로 끌어다 잠그세요', 'info'); return; }
      S.fin.wheel = true; fx('snap');
      toast('침대 바퀴 잠금(고정) ✓ — 낙상 예방', 'ok');
      paintTray(); paintOverlay(); paintCta(); instRefresh(); return;
    }
  }
  function dropDitem(uv, k) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'check') {
      if (k !== 'band') return;
      if (inZone(uv.u, uv.v, POS.chart)) {
        S.check.matched.name = true; S.check.matched.reg = true; S.check.band = true; fx('drop');
        toast('입원팔찌 ↔ 입원지시서 대조·부착 ✓ — 성명 ' + S.patient.name + ' · 등록번호 ' + S.patient.regNo + ' 일치', 'ok');
        paintOverlay(); paintCta(); instRefresh();
      } else toast('입원팔찌는 입원지시서·차트(점선 구역)로 끌어다 대조하세요', 'info');
      return;
    }
    if (id === 'vitals') {
      var vs = S.vitalsSt;
      if (k === 'cuff') {
        if (vs.cuff) return;
        if (!inZone(uv.u, uv.v, POS.cuffZone)) { toast('혈압 커프는 환자 팔(점선 구역)로 끌어다 감으세요', 'info'); return; }
        vs.cuff = true; fx('drop');
        toast('혈압 커프 장착 ✓ — 카드의 [혈압 측정]을 꾹 눌러 커프를 팽창하세요', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'thermo') {
        if (vs.thermo) return;
        if (!inZone(uv.u, uv.v, POS.thermoZone)) { toast('체온계는 환자 겨드랑이(점선 구역)로 끌어다 대세요', 'info'); return; }
        vs.thermo = true; vs.bt = true; fx('beep_temp');
        toast('체온 측정 ✓ — BT ' + fmt1(S.vitals.bt) + '℃', 'ok');
        if (vitalsAll() && S.vsFlags.length && vs.act !== 'ok') { fx('warn'); toast('⚠ 이상 활력징후: ' + S.vsFlags.join(' · ') + ' — 담당 의사에게 즉시 보고하세요', 'warn'); }
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'spo2') {
        if (vs.spo2) return;
        if (!inZone(uv.u, uv.v, POS.spo2Zone)) { toast('SpO₂ 센서는 환자 손가락(점선 구역)으로 끌어다 끼우세요', 'info'); return; }
        vs.spo2 = true; fx('tap');
        toast('SpO₂ 측정 ✓ — ' + S.vitals.spo2 + '%', 'ok');
        if (vitalsAll() && S.vsFlags.length && vs.act !== 'ok') { fx('warn'); toast('⚠ 이상 활력징후: ' + S.vsFlags.join(' · ') + ' — 담당 의사에게 즉시 보고하세요', 'warn'); }
        paintOverlay(); paintCta(); instRefresh(); return;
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
    var c = S.check, vt = S.vitalsSt, hi = S.hist, ag = S.allergy, pn = S.pain, br = S.braden, ms = S.morse, or2 = S.orient, fn = S.fin;
    var bTot = bradenSum(br.picks), mTot = morseSum(ms.picks);
    return {
      engine: 'admsim2', version: VERSION, id: 14, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, vitals: S.vitals, caseId: S.caseId, emr: S.emr, rxText: S.rxText, records: S.record.note,
      peds: !!S.peds, vsFlags: S.vsFlags.slice(), hw: Object.assign({}, S.hw), allergyFound: !!S.allergyFound,
      bradenCfg: Object.assign({}, S.bradenCfg), morseCfg: Object.assign({}, S.morseCfg), painCfg: Object.assign({}, S.painCfg),
      bradenHigh: BRADEN_HIGH, morseHigh: MORSE_HIGH,
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hyg.count > 0, count: S.hyg.count, open: hyAct.open, phase: hyAct.phase, step: hyAct.step, prog: hyAct.prog, moved: hyAct.moved || 0, need: hyAct.need || 0, method: hyAct.method || S.hyg.method || null, mode: S._hygMode || null },
      hyg3: { done: !!S.hyg3.done },
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { openQ: c.openQ, matched: Object.assign({}, c.matched), band: !!c.band, orient: !!c.orient, explained: !!c.explained, ward: !!c.ward, ready: checkReady() },
      vitalsSt: { h: vt.h, hSet: !!vt.hSet, hOk: !!vt.hOk, w: vt.w, wSet: !!vt.wSet, wOk: !!vt.wOk, cuff: !!vt.cuff, bp: !!vt.bp, bpHold: Math.round((vt.bpHold || 0) * 100) / 100, thermo: !!vt.thermo, bt: !!vt.bt, pr: !!vt.pr, rr: !!vt.rr, spo2: !!vt.spo2, chart: !!vt.chart, all: vitalsAll(), act: vt.act || '', ready: vitalsReady() },
      history: { asked: Object.assign({}, hi.asked), medBag: !!hi.medBag, ready: histReady() },
      allergy: { asked: Object.assign({}, ag.asked), found: !!ag.found, band: !!ag.band, emr: !!ag.emr, report: !!ag.report, noneConfirmed: !!ag.noneConfirmed, ready: algReady() },
      pain: { n: pn.nSet ? pn.n : '', nSet: !!pn.nSet, nOk: !!pn.nOk, site: pn.site || '', siteOk: !!pn.siteOk, qual: pn.qual || '', qualOk: !!pn.qualOk, dur: pn.dur || '', durOk: !!pn.durOk, agg: pn.agg || '', aggOk: !!pn.aggOk, rel: pn.rel || '', relOk: !!pn.relOk, ready: painReady() },
      braden: { checked: Object.assign({}, br.checked), active: br.active || '', picks: Object.assign({}, br.picks), guide: Object.assign({}, br.guide), total: bTot, risk: bradenRisk(bTot), ready: bradenReady() },
      morse: { checked: Object.assign({}, ms.checked), active: ms.active || '', picks: Object.assign({}, ms.picks), sign: !!ms.sign, total: mTot, risk: morseRisk(mTot), ready: morseReady() },
      orient: { bell: !!or2.bell, bellT: Math.round((or2.bellT || 0) * 100) / 100, rail: !!or2.rail, railV: or2.railV == null ? RAIL_BOT : Math.round(or2.railV * 1000) / 1000, toilet: !!or2.toilet, emerg: !!or2.emerg, locker: !!or2.locker, meal: !!or2.meal, slip: !!or2.slip, light: !!or2.light, rights: !!or2.rights, book: !!or2.book, ready: orientReady() },
      fin: { ask: !!fn.ask, bell: !!fn.bell, lowbed: !!fn.lowbed, tidy: !!fn.tidy, floor: !!fn.floor, rail: !!fn.rail, railV: fn.railV == null ? RAIL_BOT : Math.round(fn.railV * 1000) / 1000, wheel: !!fn.wheel, ready: finalReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      hold: S.hold ? S.hold.k : '',
      dialVal: S.dialVal,
      html: S.record.open ? 'record' : S._hygMode ? 'hyg' : S.done ? 'result' : null
    };
  }
  function checkFull() { return { openQ: 'open', matched: { name: true, reg: true }, band: true, orient: true, explained: true, ward: true }; }
  function vitalsFull() {
    return { h: S.hw.h, hSet: true, hOk: true, w: S.hw.w, wSet: true, wOk: true, cuff: true, bp: true, bpHold: BP_HOLD, thermo: true, bt: true, pr: true, rr: true, spo2: true, chart: true, act: S.vsFlags.length ? 'ok' : '' };
  }
  function histFull() { return { asked: { cc: true, past: true, meds: true, surg: true, social: true, family: true }, medBag: true }; }
  function algFull() { var a = {}; ALG_ROWS.forEach(function (r) { a[r[0]] = true; }); return { asked: a, found: S.allergyFound, band: S.allergyFound, emr: S.allergyFound, report: S.allergyFound, noneConfirmed: !S.allergyFound, trap: '' }; }
  function painFull() { var c = S.painCfg; return { n: c.n, nSet: true, nOk: true, site: c.site, siteOk: true, qual: c.qual, qualOk: true, dur: c.dur, durOk: true, agg: c.agg, aggOk: true, rel: c.rel, relOk: true }; }
  function bradenFull() {
    var c = S.bradenCfg, chk = {};
    BRADEN_ITEMS.forEach(function (it) { chk[it[0]] = true; });
    return { checked: chk, active: '', picks: { sense: String(c.sense), moist: String(c.moist), act: String(c.act), mob: String(c.mob), nutr: String(c.nutr), fric: String(c.fric) }, guide: { turn: true, skin: true, fric: true, edu: true } };
  }
  function morseFull() {
    var c = S.morseCfg, chk = {};
    MORSE_ITEMS.forEach(function (it) { chk[it[0]] = true; });
    return { checked: chk, active: '', picks: { fall: String(c.fall), dx: String(c.dx), aid: String(c.aid), iv: String(c.iv), gait: String(c.gait), mental: String(c.mental) }, sign: true };
  }
  function orientFull() { return { bell: true, bellT: BELL_HOLD, rail: true, railV: RAIL_TOP, toilet: true, emerg: true, locker: true, meal: true, slip: true, light: true, rights: true, book: true }; }
  function finFull() { return { ask: true, bell: true, lowbed: true, tidy: true, floor: true, rail: true, railV: RAIL_TOP, wheel: true }; }

  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygMode = null; S.emrOpen = false; S.armed = null; S.drag = null; S.hold = null; S.dialVal = null; S.complete = null;
    S.hyg = newHyg(); S.hyg3 = newHygDone();
    S.check = newCheck(); S.vitalsSt = newVitals(); S.hist = newHistory(); S.allergy = newAllergy(); S.pain = newPain();
    S.braden = newBraden(); S.morse = newMorse(); S.orient = newOrient(); S.fin = newFinal(); S.record = newRecord();
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < 14) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    enterStep(i);
    if (i >= 1) { S.hyg.count = 1; }
    if (i >= 2) { S.check = checkFull(); }
    if (i >= 3) { S.vitalsSt = vitalsFull(); }
    if (i >= 4) { S.hist = histFull(); }
    if (i >= 5) { S.allergy = algFull(); }
    if (i >= 6) { S.pain = painFull(); }
    if (i >= 7) { S.braden = bradenFull(); }
    if (i >= 8) { S.morse = morseFull(); }
    if (i >= 9) { S.orient = orientFull(); }
    if (i >= 10) { S.fin = finFull(); S.hyg3.done = true; }
    paintAll();
  }

  window.NS_ADMSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 14; } catch (e) { return true; }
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
        S.check = checkFull();
        S.vitalsSt = vitalsFull();
        S.hist = histFull();
        S.allergy = algFull();
        S.pain = painFull();
        S.braden = bradenFull();
        S.morse = morseFull();
        S.orient = orientFull();
        S.fin = finFull();
        S.hyg3.done = true;
        S.record = newRecord();
        S.complete = null; S.armed = null; S.drag = null; S.hold = null; S.dialVal = null;
        S.stepIdx = 10;
        paintAll();
        openRecord();
      }
    }
  };
})();
