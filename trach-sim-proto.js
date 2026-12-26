/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.35.2 — 19번 기관절개관 관리(Tracheostomy care) 「2D 벡터 황금 엔진」(NS_TRACHSIM)
   ─ 01~18번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 멸균 기관절개관 관리 세트·소독된 새 내관·흡인기·흡인 카테터·Ambu bag·산소·멸균 장갑·청결 장갑·멸균 생리식염수·과산화수소수(H₂O₂)·멸균 면봉·소독솜·멸균 4×4 거즈·Y거즈(전용)·파이프클리너·브러쉬·고정끈(새 타이)·가위·보호구(마스크·보안경)·방수포·손소독제·의료폐기물통·간호기록지 + 함정: 일반 거즈를 가위로 잘라 사용·수돗물·알코올 솜)
      → 2) 손위생(파란 원 6단계) + 대상자 확인(개방형 질문·입원팔찌↔처방 대조) + 설명 & 호흡 상태·분비물·SpO₂·활력징후·기관절개관(위치·커프·고정) 사정 (폐쇄형 질문 −2)
      → 3) 체위(반좌위 — 평평한 앙와위·트렌델렌버그 −2) · 보호구(마스크·보안경) · 멸균 영역 세팅(H₂O₂:생리식염수=1:2 배합·생리식염수 붓기·방수포·세트 무균적으로 열기)
      → 4) 청결 장갑 · 헌 드레싱(Y거즈) 제거 · 절개 부위 발적/삼출물/부종/악취 관찰 (감염 징후 케이스 → 보고, 미보고 −2)
      → 5) 멸균 장갑 착용 · 한 손으로 외관 고정하며 잠금장치 열고 내관 분리 (외관 안 잡고 당기기/우발 발관 위험 −2 · 분비물 양·색·냄새 확인)
      → 6) 내관 세척 — H₂O₂:생리식염수=1:2 용액에 분비물 용해 → 파이프클리너 세척 → 멸균 생리식염수 헹굼 → 건조 (수돗물 −2 · H₂O₂ 거품·미헹굼 재삽입 −2)
      → 7) 내관 재삽입 & 잠금 확인 — 잠금장치 “딸깍” 확인 (잠금 누락 −2)
      → 8) 절개 부위 소독 — 절개 부위(안쪽)→바깥쪽, 소독솜 1회 1개(바깥→안쪽·재사용 −2) · 마른 거즈로 건조 · 전용 새 Y거즈 (일반 거즈 가위 절단 −2)
      → 9) 고정끈(Tie) 교체 — 새 고정끈 먼저 연결 후 헌 끈 제거(헌 끈 먼저 −2 · 가위 끝 바깥으로) · 목과 끈 사이 손가락 1~2개 여유(꽉 조임·헐거움 −2)
      → 10) 케이스별 이상 반응 대처(감염·내관 막힘·저산소·출혈·커프 누출·소아 불안) · 우발 발관 대처(스토마 막지 않음·의료진 호출·응급 세트·Ambu bag) · 폐기물 분리배출(오분리 −2) · 마무리 손위생
      → 11) 간호기록지(주호소 c.c·~을 호소함·본명 0건·내관 상태·분비물 양/색/점도·절개부위 피부·Y거즈/고정끈 교체·SpO₂·대상자 반응·scrollTop 보존) → 성적표
   ─ 모든 선택자 .trach-root 하위 스코프 격리 · html[data-trachsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';
  var VERSION = '2.35.2';
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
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
    [0.265, 0.470], [0.405, 0.470], [0.535, 0.470], [0.660, 0.470], [0.760, 0.470],
    [0.240, 0.690], [0.345, 0.690], [0.450, 0.690], [0.555, 0.690], [0.660, 0.690], [0.760, 0.690]
  ];
  var CHECK_ROWS = [
    ['explain', '③ 대상자에게 기관절개관 관리의 목적·절차를 설명한다'],
    ['rxcheck', '④ 처방(Tracheostomy care·내관 교환·주변 소독·드레싱)을 확인한다'],
    ['breath', '⑤ 호흡 상태·호흡음·분비물 양상을 사정한다(그르렁거림·가래 끼는 소리)'],
    ['spo2chk', '⑥ SpO₂를 측정해 기준값으로 확인한다'],
    ['vschk', '⑦ 활력징후(HR·RR·BP·BT)와 기관절개관 위치·커프 압력·고정 상태를 확인한다']
  ];
  var POS_OPTS = [
    ['fowler', '반좌위 (상체 30~45°)', '정답 — 기관절개관 관리 기본 체위'],
    ['supine', '평평한 앙와위', '함정 −2'],
    ['tren', '트렌델렌버그 (머리 낮춤)', '함정 −2']
  ];
  var PPE_ROWS = [
    ['mask', '① 마스크 착용'],
    ['goggles', '② 보안경(고글) 착용']
  ];
  var SETUP_RATIO_OPTS = [
    ['r12', 'H₂O₂ : 생리식염수 = 1 : 2', '정답 — 표준 세척액'],
    ['r11', 'H₂O₂ : 생리식염수 = 1 : 1', '함정 −2 (농도 과다)'],
    ['r13', 'H₂O₂ : 생리식염수 = 1 : 3', '함정 −2 (비율 오류)']
  ];
  var SETUP_ROWS = [
    ['drape', '① 대상자 가슴 위에 방수포를 깐다'],
    ['open', '② 드레싱 세트를 무균적으로 열어 멸균 영역을 만든다'],
    ['pour', '③ 종지에 과산화수소수(H₂O₂)와 멸균 생리식염수를 1 : 2로 붓는다'],
    ['pour_ns', '④ 다른 종지에 멸균 생리식염수를 붓는다 (헹굼용)'],
    ['arrange', '⑤ 새 내관·Y거즈·소독솜·거즈·파이프클리너를 멸균 영역에 준비한다']
  ];
  var REMOVE_ROWS = [
    ['glove', '① 청결 장갑을 착용한다'],
    ['takeoff', '② 헌 Y거즈를 아래쪽으로 조심스럽게 당겨 제거한다'],
    ['observe', '③ 절개 부위의 발적·삼출물·부종·악취를 관찰한다'],
    ['secretion', '④ 분비물의 양·색·냄새·점도를 확인한다']
  ];
  var INNER_OPTS = [
    ['hold', '한 손으로 외관을 단단히 잡고, 다른 손으로 잠금장치를 열어 내관을 조심스럽게 뺀다', '정답 — 우발 발관 예방'],
    ['pull', '외관은 잡지 않고 내관만 잡아당겨 빼낸다', '함정 −2 (우발 발관 위험)']
  ];
  var INNER_ROWS = [
    ['glove', '① 멸균 장갑을 새로 착용한다'],
    ['lock', '② 잠금장치를 눌러(회전) 열림 상태로 한다'],
    ['hold', '③ 한 손으로 외관을 빠지지 않도록 단단히 잡는다'],
    ['remove', '④ 다른 손으로 내관을 조심스럽게 분리한다'],
    ['observe', '⑤ 내관 주변 분비물의 양·색·냄새를 확인한다'],
    ['exsuc', '⑥ 외관 주변에 있는 분비물을 흡인·제거한다']
  ];
  var CLEAN_OPTS = [
    ['ratio12', 'H₂O₂ : 생리식염수 = 1 : 2 용액에 담가 분비물을 용해한다', '정답 — 표준 비율'],
    ['tap', '수돗물에 담가 분비물을 씻어낸다', '함정 −2 (세균·불순물)'],
    ['ratio11', 'H₂O₂ : 생리식염수 = 1 : 1 용액에 담가 분비물을 용해한다', '함정 −2 (농도 과다)']
  ];
  var CLEAN_RINSE_OPTS = [
    ['rinse_dry', '멸균 생리식염수로 충분히 헹군 뒤 마른 멸균 거즈로 물기를 제거하고 건조한다', '정답'],
    ['foam', 'H₂O₂ 거품이 남은 채 바로 재삽입한다', '함정 −2 (점막 자극·기도 손상)'],
    ['tapwater', '수돗물로 헹군 뒤 그대로 쓴다', '함정 −2 (세균·불순물)']
  ];
  var CLEAN_ROWS = [
    ['soak', '① 내관을 H₂O₂ : 생리식염수 = 1 : 2 용액에 담가 분비물을 불려 용해한다'],
    ['brush', '② 파이프클리너·세척솔로 내관 안쪽과 구멍을 깨끗이 닦는다'],
    ['rinse', '③ 멸균 생리식염수로 충분히 헹군다'],
    ['dry', '④ 마른 멸균 거즈로 물기를 제거하고 공기 중에 건조한다']
  ];
  var REINSERT_OPTS = [
    ['lock_ok', '내관을 끝을 잡고 부드럽게 삽입한 뒤 잠금장치를 눌러 “딸깍” 소리가 나게 잠그고 빠지지 않는지 확인한다', '정답'],
    ['no_lock', '내관만 밀어 넣고 잠금장치는 확인하지 않는다', '함정 −2 (잠금 누락)']
  ];
  var REINSERT_ROWS = [
    ['insert', '① 세척·건조한 내관의 끝을 잡고 외관 안으로 부드럽게 삽입한다'],
    ['lock', '② 잠금장치를 눌러(회전) “딸깍” 잠금 상태를 확인한다'],
    ['tug', '③ 내관을 가볍게 당겨 빠지지 않는지 확인한다'],
    ['assess', '④ 내관·외관 연결 상태와 대상자 호흡 상태를 확인한다']
  ];
  var STOMA_DIR_OPTS = [
    ['in_out', '절개 부위(안쪽)에서 바깥쪽으로 원형·방사형으로 닦는다', '정답 — 안 → 밖'],
    ['out_in', '바깥쪽에서 절개 부위(안쪽)로 닦는다', '함정 −2 (감염 확산)']
  ];
  var STOMA_SWAB_OPTS = [
    ['new', '소독솜은 한 번에 한 개씩 새로 바꿔가며 사용한다', '정답'],
    ['reuse', '한 소독솜으로 여러 번 문질러 닦는다', '함정 −2 (재사용)']
  ];
  var STOMA_ROWS = [
    ['swab', '① 겸자로 소독솜을 잡아 절개 부위(안쪽)에서 바깥쪽으로 닦는다'],
    ['newswab', '② 소독솜은 한 번에 한 개씩 새로 바꿔 주변 피부까지 닦는다'],
    ['pat', '③ 멸균 마른 거즈로 가볍게 두드려 습기를 제거하고 건조한다'],
    ['ygauze', '④ 새 전용 Y거즈를 절개 부위에 맞춰 끼운다 (자르지 않는다)']
  ];
  var TIE_ORDER_OPTS = [
    ['new_first', '새 고정끈을 먼저 고정구에 연결해 고정한 뒤, 헌 끈을 제거한다', '정답 — 우발 발관 예방'],
    ['old_first', '헌 끈을 먼저 풀어 제거한 뒤 새 끈을 묶는다', '함정 −2 (우발 발관 위험)']
  ];
  var TIE_SLACK_OPTS = [
    ['finger12', '목과 끈 사이에 손가락 1~2개가 들어갈 정도로 조정한다', '정답'],
    ['tight', '손가락이 들어가지 않을 정도로 꽉 조인다', '함정 −2 (피부 손상·압박)'],
    ['loose', '손가락 3개 이상 들어갈 정도로 헐겁게 묶는다', '함정 −2 (우발 발관 위험)']
  ];
  var TIE_ROWS = [
    ['hold', '① 한 손으로 기관절개관이 빠지지 않도록 잡는다'],
    ['thread', '② 새 고정끈을 고정구에 넣어 목을 두른다'],
    ['cut', '③ 가위 끝이 대상자 쪽으로 향하지 않게 하며 헌 끈을 조심스럽게 자른다'],
    ['check', '④ 목과 끈 사이 손가락 1~2개 여유를 확인한다']
  ];
  var MANAGE_ROWS = [
    ['glove', '① 사용한 장갑을 안쪽으로 말아 벗는다'],
    ['waste', '② 사용한 물품·세척액을 의료폐기물통에 분리배출하고 주변을 정리한다'],
    ['monitor', '③ 절개 부위·고정 상태·호흡음·SpO₂를 최종 확인한다 (케이스별 이상 반응 확인)'],
    ['position', '④ 체위를 편안히 하고 호출벨을 손 닿는 곳에 둔다']
  ];
  var DECANN_OPTS = [
    ['ok', '스토마를 멸균 거즈로 덮고(막지 않음) 즉시 의료진 호출·응급 기관절개 세트 준비·Ambu bag으로 환기한다', '정답 — 우발 발관 대처'],
    ['block', '스토마(절개 부위)를 손으로 막아 공기가 새지 않게 한다', '함정 −2 (질식 위험)'],
    ['wait', '환자가 진정될 때까지 기다린다', '함정 −2']
  ];
  var RECORD_RESP_BY_BRANCH = {
    normal: '관리 후 SpO₂ 유지·호흡음 깨끗·절개 부위 양호, 편안해함 — 처방 유지',
    infection: '절개 부위 발적·누런 삼출물 확인 — 소독·드레싱 후 담당 의료진에게 감염 징후 보고함',
    obstruction: '내관 막힘으로 호흡곤란·청색증 발생 — 즉시 내관 제거·응급 세트 준비·의료진 호출·고유량 산소 적용 후 SpO₂ 회복 확인함',
    desat: '조작 중 SpO₂ 급락·서맥 — 즉시 중단·100% 산소 재산소화·담당 의료진 보고, HR·SpO₂ 회복 확인함',
    bleed: '선홍색 혈성 분비물 확인 — 자극 최소화·산소화 후 출혈 양 확인, 담당 의료진에게 즉시 보고함',
    cuffleak: '커프 주변 공기 누출 소리·SpO₂ 저하 — 커프 압력·관 위치 확인·흡인·산소 공급 후 담당 의료진에게 보고함',
    agitation: '소아 울음·고개 움직임 — 보호자와 협력해 안정·고개 중립 유지·관 고정 강화 후 천천히 시행함'
  };
  var RECORD_RESPS_UI = [
    '관리 후 SpO₂ 유지·호흡음 깨끗·절개 부위 양호, 편안해함 — 처방 유지',
    '절개 부위 발적·누런 삼출물 확인 — 소독·드레싱 후 담당 의료진에게 감염 징후 보고함',
    '내관 막힘으로 호흡곤란·청색증 발생 — 즉시 내관 제거·응급 세트 준비·의료진 호출·고유량 산소 적용 후 SpO₂ 회복 확인함',
    '조작 중 SpO₂ 급락·서맥 — 즉시 중단·100% 산소 재산소화·담당 의료진 보고, HR·SpO₂ 회복 확인함',
    '선홍색 혈성 분비물 확인 — 자극 최소화·산소화 후 출혈 양 확인, 담당 의료진에게 즉시 보고함',
    '커프 주변 공기 누출 소리·SpO₂ 저하 — 커프 압력·관 위치 확인·흡인·산소 공급 후 담당 의료진에게 보고함',
    '소아 울음·고개 움직임 — 보호자와 협력해 안정·고개 중립 유지·관 고정 강화 후 천천히 시행함'
  ];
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
  function flowText(v) { v = Number(v) || 0; return (Math.abs(v - Math.round(v)) < 1e-9) ? String(Math.round(v)) : String(v); }
  function rxSummary() {
    var t = S; if (!t) return '';
    var ord = ''; try { ord = String((t.emr && t.emr.order) || '').trim(); } catch (e) {}
    if (!ord) ord = '내관 교환 · 절개 주변 소독·드레싱 (H₂O₂:생리식염수=1:2)';
    return ord;
  }
  function secText(v) { v = Math.max(0, Number(v) || 0); return (Math.floor(v * 10) / 10).toFixed(1); }
  function buildItems() {
    var list = [];
    PREP_REQ.forEach(function (n) { list.push({ i: list.length, name: n, ok: true, icon: kindOf(n), grp: 'req', err: '' }); });
    PREP_TRAPS.forEach(function (x) { list.push({ i: list.length, name: x[0], ok: false, icon: kindOf(x[0]), grp: 'trap', err: x[1] }); });
    return list;
  }
  function nine(x) { return [x, x, x, x, x, x, x, x, x]; }
  function newHyg() { return { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] }; }
  function newCheck() { return { ask: '', askOk: false, wri: { name: false, reg: false }, explain: false, rxcheck: false, breath: false, spo2chk: false, vschk: false }; }
  function newSetup() { return { pos: '', posOk: false, ppe: { mask: false, goggles: false }, ratio: '', ratioOk: false, rows: { drape: false, open: false, pour: false, pour_ns: false, arrange: false } }; }
  function newRemove() { return { rows: { glove: false, takeoff: false, observe: false, secretion: false }, report: false }; }
  function newInner() { return { mode: '', modeOk: false, rows: { glove: false, lock: false, hold: false, remove: false, observe: false, exsuc: false } }; }
  function newClean() { return { mode: '', modeOk: false, rinse: '', rinseOk: false, rows: { soak: false, brush: false, rinse: false, dry: false } }; }
  function newReinsert() { return { mode: '', modeOk: false, rows: { insert: false, lock: false, tug: false, assess: false } }; }
  function newStoma() { return { dir: '', dirOk: false, swab: '', swabOk: false, rows: { swab: false, newswab: false, pat: false, ygauze: false }, cutTrap: false }; }
  function newTie() { return { order: '', orderOk: false, slack: '', slackOk: false, rows: { hold: false, thread: false, cut: false, check: false } }; }
  function newManage() { return { rows: { glove: false, waste: false, monitor: false, position: false }, decann: '', decannOk: false, act: {}, trap: false, noreport: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }
  function recordChecks() {
    return [
      '손위생(6단계) 후 개방형 질문과 입원팔찌↔처방 대조로 대상자를 확인하고 목적·절차를 설명한 뒤 호흡 상태·분비물·SpO₂·활력징후를 사정했다',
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
      patientGroup: pGroup, tubeSize: tubeSize, cuffRange: '20~25 cmH₂O',
      items: buildItems(), prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false,
      hygList: { main: newHyg(), fin: newHyg() },
      check: newCheck(), setup: newSetup(), remove: newRemove(), inner: newInner(), clean: newClean(), reinsert: newReinsert(), stoma: newStoma(), tie: newTie(), manage: newManage(), record: newRecord(),
      armed: null, drag: null, done: false, result: null, lastStepAt: Date.now(), _once: {}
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
          '<div class="trach-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="trach-traytitle">필요한 물품</span></b><small id="trach-traysub">눌러서 선택하세요 (함정 주의)</small></div>' +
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
     파형 SVG (Pleth · Lead II ECG)
     ═══════════════════════════════════════════════════════════════ */
  function plethPath(w, h) {
    var pts = [], cy = h * 0.55, amp = h * 0.32, per = w / 4.2;
    for (var x = 0; x <= w; x += 2) {
      var t = (x % per) / per;
      var v;
      if (t < 0.10) v = 0;
      else if (t < 0.22) v = Math.sin((t - 0.10) / 0.12 * Math.PI) * 0.55;
      else if (t < 0.40) v = 1.0 - (t - 0.22) / 0.18 * 0.75;
      else if (t < 0.52) v = 0.25;
      else if (t < 0.64) v = 0.25 + Math.sin((t - 0.52) / 0.12 * Math.PI) * 0.22;
      else v = 0;
      pts.push((x).toFixed(1) + ',' + (cy - v * amp).toFixed(1));
    }
    return pts.join(' ');
  }
  function ecgValue(kind, beatIdx, t) {
    // t in [0,1) over one beat
    var stElev = kind === 'st_elev';
    if (kind === 'vf') {
      var s = Math.sin(t * Math.PI * 2 * 3.1 + beatIdx) * Math.sin(t * Math.PI + 0.4);
      return s * 0.85;
    }
    var v = 0;
    if (kind === 'afib') {
      if (t > 0.06 && t < 0.22) v += Math.sin(t / 0.16 * Math.PI) * 0.10;
    } else {
      if (t > 0.10 && t < 0.22) v += Math.sin((t - 0.10) / 0.12 * Math.PI) * 0.22;
    }
    if (t >= 0.27 && t < 0.30) v += -0.14;
    else if (t >= 0.30 && t < 0.37) v += 1.0 * Math.sin((t - 0.30) / 0.07 * Math.PI * 0.5 + 0) * Math.sin((t - 0.30) / 0.07 * Math.PI);
    else if (t >= 0.37 && t < 0.43) v += -0.32;
    else if (t >= 0.43 && t < 0.52) v += stElev ? 0.42 : 0;
    else if (t >= 0.52 && t < 0.74) v += Math.sin((t - 0.52) / 0.22 * Math.PI) * (stElev ? 0.42 : 0.30);
    return v;
  }
  function ecgPoints(kind, w, h) {
    var cy = h * 0.62, amp = h * 0.36, pts = [];
    var baseRR = kind === 'sinus_brady' ? 0.26 * w : kind === 'sinus_tachy' ? 0.105 * w : kind === 'afib' ? 0.15 * w : 0.175 * w;
    var rng = 987654321;
    function rnd() { rng = (rng * 1103515245 + 12345) & 0x7fffffff; return rng / 0x7fffffff; }
    var bx = 0, bidx = 0;
    var rrList = [];
    while (bx < w + baseRR) {
      var rr = baseRR;
      if (kind === 'afib') rr = baseRR * (0.58 + rnd() * 0.85);
      rrList.push(rr); bx += rr; bidx++;
    }
    var x = 0, bi = 0, start = 0;
    var stepX = 1.6;
    for (var px = 0; px <= w; px += stepX) {
      while (px >= start + rrList[bi] && bi < rrList.length - 1) { start += rrList[bi]; bi++; }
      var t = (px - start) / rrList[bi];
      var v = ecgValue(kind, bi, clamp(t, 0, 1));
      pts.push(px.toFixed(1) + ',' + (cy - v * amp).toFixed(1));
    }
    return pts.join(' ');
  }

  /* ═══════════════════════════════════════════════════════════════
     페인트 (HUD · 단계바 · 안내 · 무대 · 오버레이 · 트레이 · CTA)
     ═══════════════════════════════════════════════════════════════ */
  function paintAll() {
    paintHud(); paintStepbar(); paintInst(); paintTray(); layoutFrame(); paintScene(); paintOverlay(); paintCta(); updateLive(); syncModals();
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
      if (S.hygList.main.count < 1) return '먼저 손위생을 수행하세요 — 상단 [손소독제] 또는 [물과 비누]를 누르세요(파란 원 6단계).';
      if (!c.askOk) return '대상자 확인 — 이름을 개방형으로 질문하세요(폐쇄형 질문 “OO님 맞으시죠?”는 −2!).';
      if (!(c.wri.name && c.wri.reg)) return '입원팔찌와 처방(EMR)을 대조하세요 — 성명·등록번호 ' + ((c.wri.name ? 1 : 0) + (c.wri.reg ? 1 : 0)) + '/2.';
      if (!c.explain) return '대상자에게 기관절개관 관리의 목적·절차를 설명하세요.';
      if (!c.rxcheck) return '처방(Tracheostomy care·내관 교환·주변 소독·드레싱)을 확인하세요 — ' + rxSummary();
      if (!c.breath) return '호흡 상태·호흡음·분비물 양상을 사정하세요(그르렁거림·가래 끼는 소리·호흡양상).';
      if (!c.spo2chk) return 'SpO₂를 측정해 기준값으로 확인하세요 — SpO₂ ' + S.spo2Init + '% · HR ' + S.hrInit + '회/분 · RR ' + S.rrInit + '회/분.';
      if (!c.vschk) return '활력징후(HR·RR·BP·BT)와 기관절개관 위치·커프 압력(' + S.cuffRange + ')·고정 상태를 확인하세요.';
      return '손위생·대상자 확인·처방 확인·사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'setup') {
      var p = S.setup;
      if (!p.posOk) return '체위를 고르세요 — 기관절개관 관리는 반좌위(상체 30~45°)로 돕습니다. 평평한 앙와위·트렌델렌버그 −2!';
      var missPpe = PPE_ROWS.filter(function (r) { return !p.ppe[r[0]]; });
      if (missPpe.length) return '보호구 ' + (2 - missPpe.length) + '/2 — ' + missPpe[0][1].replace(/^[①②③]\\s*/, '') + '.';
      if (!p.ratioOk) return p.ratio ? '세척액 비율이 틀렸습니다 — H₂O₂ : 생리식염수 = 1 : 2로 다시 선택하세요 (−2).' : '세척액 비율을 고르세요 — H₂O₂ : 생리식염수 = 1 : 2 용액을 종지에 붓습니다(1:1·1:3 −2!).';
      var missSu = SETUP_ROWS.filter(function (r) { return !p.rows[r[0]]; });
      if (missSu.length) return '멸균 영역 세팅 ' + (5 - missSu.length) + '/5 — ' + missSu[0][1].replace(/^[①②③④⑤]\\s*/, '');
      return '체위·보호구·멸균 영역 세팅 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'remove') {
      var rm = S.remove;
      var missRm = REMOVE_ROWS.filter(function (r) { return !rm.rows[r[0]]; });
      if (missRm.length) return '헌 드레싱 제거·관찰 ' + (4 - missRm.length) + '/4 — ' + missRm[0][1].replace(/^[①②③④]\\s*/, '');
      if (S.branch === 'infection' && !rm.report) return '⚠ 절개 부위 발적·누런 삼출물·부종 — 감염 징후를 담당 의료진에게 보고하세요 (미보고 −2!)';
      return '헌 드레싱 제거·절개 부위 관찰 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'inner') {
      var inn = S.inner;
      if (!inn.modeOk) return inn.mode ? '외관을 잡지 않으면 우발 발관 위험! 다시 선택하세요 (−2).' : '내관 분리 방법을 고르세요 — 한 손으로 외관을 단단히 잡고 다른 손으로 잠금장치를 열어 내관을 조심스럽게 뺍니다(외관 안 잡고 당기기 −2).';
      var missIn = INNER_ROWS.filter(function (r) { return !inn.rows[r[0]]; });
      if (missIn.length) return '멸균 장갑·내관 분리 ' + (6 - missIn.length) + '/6 — ' + missIn[0][1].replace(/^[①②③④⑤⑥]\\s*/, '');
      return '내관 분리 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'clean') {
      var cl = S.clean;
      if (!cl.modeOk) return cl.mode ? '세척액이 올바르지 않습니다 — H₂O₂ : 생리식염수 = 1 : 2 용액으로 다시 선택하세요 (−2).' : '세척액을 고르세요 — H₂O₂ : 생리식염수 = 1 : 2 용액에 담가 분비물을 용해합니다(수돗물·1:1 −2!).';
      if (!cl.rinseOk) return cl.rinse ? '헹굼·건조가 부족합니다 — H₂O₂ 거품이 남으면 점막을 자극합니다. 다시 선택하세요 (−2).' : '헹굼·건조 방법을 고르세요 — 멸균 생리식염수로 충분히 헹군 뒤 마른 멸균 거즈로 물기를 제거·건조합니다(H₂O₂ 미헹굼·수돗물 −2!).';
      var missCl = CLEAN_ROWS.filter(function (r) { return !cl.rows[r[0]]; });
      if (missCl.length) return '내관 세척 ' + (4 - missCl.length) + '/4 — ' + missCl[0][1].replace(/^[①②③④]\\s*/, '');
      return '내관 세척 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'reinsert') {
      var re = S.reinsert;
      if (!re.modeOk) return re.mode ? '잠금장치를 확인해야 합니다 — 잠금 누락은 내관 이탈·기도 폐색 위험 −2!' : '내관 재삽입 방법을 고르세요 — 삽입 후 잠금장치를 눌러 “딸깍” 잠그고 빠지지 않는지 확인합니다.';
      var missRe = REINSERT_ROWS.filter(function (r) { return !re.rows[r[0]]; });
      if (missRe.length) return '내관 재삽입·잠금 확인 ' + (4 - missRe.length) + '/4 — ' + missRe[0][1].replace(/^[①②③④]\\s*/, '');
      return '내관 재삽입·잠금 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'stoma') {
      var st = S.stoma;
      if (!st.dirOk) return st.dir ? '소독 방향이 틀렸습니다 — 절개 부위(안쪽)에서 바깥쪽으로 닦아야 합니다 (−2).' : '소독 방향을 고르세요 — 절개 부위(안쪽)에서 바깥쪽으로 원형·방사형으로 닦습니다(바깥→안쪽 −2!).';
      if (!st.swabOk) return st.swab ? '소독솜은 한 번에 한 개씩 새로 사용합니다 — 다시 선택하세요 (−2).' : '소독솜 사용법을 고르세요 — 한 번에 한 개씩 새로 바꿔가며 사용합니다(재사용 −2!).';
      var missSt = STOMA_ROWS.filter(function (r) { return !st.rows[r[0]]; });
      if (missSt.length) return '절개 부위 소독·Y거즈 ' + (4 - missSt.length) + '/4 — ' + missSt[0][1].replace(/^[①②③④]\\s*/, '');
      return '절개 부위 소독·건조·새 Y거즈 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'tie') {
      var ti = S.tie;
      if (!ti.orderOk) return ti.order ? '헌 끈을 먼저 제거하면 우발 발관 위험! 새 고정끈을 먼저 연결·고정한 뒤 헌 끈을 제거하세요 (−2).' : '고정끈 교체 순서를 고르세요 — 새 고정끈을 먼저 연결한 뒤 헌 끈을 제거합니다(헌 끈 먼저 제거 −2!).';
      if (!ti.slackOk) return ti.slack ? '여유가 적절하지 않습니다 — 목과 끈 사이에 손가락 1~2개가 들어갈 정도로 조정하세요 (−2).' : '고정끈 여유를 고르세요 — 목과 끈 사이 손가락 1~2개가 들어갈 정도입니다(꽉 조임·헐거움 −2!).';
      var missTi = TIE_ROWS.filter(function (r) { return !ti.rows[r[0]]; });
      if (missTi.length) return '고정끈 교체 ' + (4 - missTi.length) + '/4 — ' + missTi[0][1].replace(/^[①②③④]\\s*/, '');
      return '고정끈 교체·여유 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'manage') {
      var mg = S.manage, missMg = MANAGE_ROWS.filter(function (r) { return !mg.rows[r[0]]; });
      if (missMg.length) return '마무리 ' + (4 - missMg.length) + '/4 — ' + missMg[0][1].replace(/^[①②③④]\\s*/, '');
      if (!mg.decannOk) return mg.decann ? '우발 발관 대처가 올바르지 않습니다 — 스토마를 막지 말고 즉시 의료진 호출·응급 세트·Ambu bag 환기를 준비합니다 (−2).' : '우발 발관 대처를 고르세요 — 스토마를 멸균 거즈로 덮고(막지 않음) 즉시 의료진 호출·응급 세트·Ambu bag 환기입니다.';
      if (S.branch !== 'normal') {
        var acts = BRANCH_ACT[S.branch], missAc = acts.filter(function (r) { return !mg.act[r[0]]; });
        if (missAc.length) return '⚠ ' + BRANCH_LABEL[S.branch] + ' — 대응 ' + (acts.length - missAc.length) + '/' + acts.length + ': ' + missAc[0][1] + ' (미대응·미보고 −2!)';
      }
      if (S.hygList.fin.count < 1) return '마무리 손위생을 수행하세요 — 카드의 [마무리 손위생 →] (손소독제 6단계).';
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
     단계별 카드 · 오버레이
     ═══════════════════════════════════════════════════════════════ */
  function lrow(act, k, on, text) {
    return '<button type="button" class="trach-lrow' + (on ? ' on' : '') + '" data-act="' + act + '" data-k="' + k + '"><span>' + (on ? '✓ ' : '') + esc(text) + '</span></button>';
  }
  function optbtn(act, k, cls, b, small) {
    return '<button type="button" class="trach-optbtn' + (cls || '') + '" data-act="' + act + '" data-k="' + k + '"><b>' + b + '</b><small>' + small + '</small></button>';
  }
  function rxCardHTML() {
    var p = S.patient;
    return '<div class="trach-card trach-rxcard" id="trach-rxcard">' +
      '<div class="t">📋 처방 · <span class="trach-rxtp">TR</span></div>' +
      '<div class="rxline">' + esc(rxSummary()) + '</div>' +
      '<div class="rxsub">' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ') · ' + esc(p.room) + ' · ' + esc(p.dx) + '</div>' +
      '</div>';
  }
  function checkCardHTML() {
    var c = S.check, p = S.patient;
    return rxCardHTML() +
      '<div class="trach-card trach-stepcard trach-linecard" id="trach-ckcard"><div class="t">🧼 손위생 · 대상자 확인 · 처방 확인 · 호흡 상태 사정</div>' +
      '<div class="trach-vitsub">손위생(6단계) 후 <b>개방형 질문</b>과 <b>입원팔찌↔처방 대조</b>로 대상자를 확인합니다. 폐쇄형 질문 −2!</div>' +
      '<div class="trach-vitsub" style="margin-top:3px;">① 대상자 확인 질문 — ' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ', ' + esc(p.room) + ')</div>' +
      '<div class="trach-optrow trach-row2">' +
        optbtn('trach-ask', 'open', c.ask === 'open' ? (c.askOk ? ' on' : ' bad') : '', '“성함을 말씀해 주세요”', '개방형 질문 — 정답') +
        optbtn('trach-ask', 'closed', c.ask === 'closed' ? ' bad' : '', '“' + esc(p.name) + '님 맞으시죠?”', '폐쇄형 질문 — 함정 −2') +
      '</div>' +
      '<div class="trach-vitsub" style="margin-top:4px;">② 입원팔찌 ↔ 처방(EMR) 대조 — 누르면 대조합니다</div>' +
      lrow('trach-wri', 'name', c.wri.name, '성명 대조 — ' + p.name) +
      lrow('trach-wri', 'reg', c.wri.reg, '등록번호 대조 — ' + p.regNo) +
      CHECK_ROWS.map(function (r) { return lrow('trach-check-row', r[0], c[r[0]], r[1]); }).join('') +
      '<div class="trach-tuberes"><span>사정</span><b>SpO₂ ' + S.spo2Init + '% · HR ' + S.hrInit + '회/분 · RR ' + S.rrInit + '회/분 · BT ' + S.btInit + '℃ · 기관절개관 ' + S.tubeSize + ' · 커프 ' + S.cuffRange + '</b></div>' +
      '<div class="trach-note">손위생(6단계) → 개방형 질문 → 입원팔찌↔처방 대조 → 목적·절차 설명 → 처방 확인 → 호흡 상태·분비물·SpO₂·활력징후·기관절개관 확인 — 누락·폐쇄형 질문 −2!</div></div>';
  }
  function setupCardHTML() {
    var p = S.setup;
    return '<div class="trach-card trach-stepcard trach-linecard" id="trach-setcard"><div class="t">🛏 체위(반좌위) · 보호구 · 멸균 영역 세팅</div>' +
      '<div class="trach-vitsub">① 체위 — 기관절개관 관리는 <b>반좌위</b>(상체 30~45°)로 돕습니다. 평평한 앙와위·트렌델렌버그 −2!</div>' +
      '<div class="trach-optrow trach-row3">' +
      POS_OPTS.map(function (o) {
        var cls = p.pos === o[0] ? (p.posOk ? ' on' : ' bad') : '';
        return optbtn('trach-setup-pos', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>' +
      '<div class="trach-vitsub" style="margin-top:4px;">② 개인보호구(마스크·보안경) 착용</div>' +
      PPE_ROWS.map(function (r) { return lrow('trach-ppe-row', r[0], p.ppe[r[0]], r[1]); }).join('') +
      '<div class="trach-vitsub" style="margin-top:4px;">③ 세척액 배합 — 종지에 H₂O₂와 멸균 생리식염수를 붓습니다</div>' +
      '<div class="trach-optrow">' +
      SETUP_RATIO_OPTS.map(function (o) {
        var cls = p.ratio === o[0] ? (p.ratioOk ? ' on' : ' bad') : '';
        return optbtn('trach-ratio-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>' +
      '<div class="trach-vitsub" style="margin-top:4px;">④ 멸균 영역 세팅 순서</div>' +
      SETUP_ROWS.map(function (r) { return lrow('trach-setup-row', r[0], p.rows[r[0]], r[1]); }).join('') +
      '<div class="trach-note">평평한 앙와위·트렌델렌버그 −2! · 보호구 누락 −2! · H₂O₂:생리식염수 = 1:2 (1:1·1:3 −2!) · 드레싱 세트는 무균적으로 열기!</div></div>';
  }
  function removeCardHTML() {
    var rm = S.remove;
    var h = '<div class="trach-card trach-stepcard trach-linecard" id="trach-rmcard"><div class="t">🩹 청결 장갑 · 헌 드레싱(Y거즈) 제거 · 절개 부위 관찰</div>' +
      '<div class="trach-vitsub">청결 장갑을 끼고 헌 Y거즈를 제거한 뒤, 절개 부위의 <b>발적·삼출물·부종·악취</b>와 분비물의 양·색·냄새를 관찰합니다.</div>' +
      REMOVE_ROWS.map(function (r) { return lrow('trach-remove-row', r[0], rm.rows[r[0]], r[1]); }).join('');
    if (rm.rows.observe) {
      if (S.branch === 'infection') {
        h += '<div class="trach-tuberes bad"><span>⚠ 감염 징후</span><b>절개 부위 주위가 붉어지고 부종·누런 농성 삼출물과 악취가 있습니다 — 감염 징후!</b></div>' +
          lrow('trach-remove-report', 'report', rm.report, '발적·삼출물·부종·악취를 담당 의료진에게 보고한다') +
          '<button type="button" class="trach-dangerbtn trach-cardbtn" data-act="trach-remove-trap">감염 징후가 보이지만 보고하지 않고 그대로 덮는다</button>';
      } else {
        h += '<div class="trach-tuberes ok"><span>정상</span><b>발적·삼출물·부종·악취 없음 — 절개 부위 깨끗함, 분비물 담황색·점도 중등도</b></div>';
      }
    }
    h += '<div class="trach-note">감염·피부 손상 징후가 있으면 소독·드레싱 후 <b>담당 의료진에게 보고</b> −2! · 헌 Y거즈는 아래쪽으로 조심히 제거!</div></div>';
    return h;
  }
  function innerCardHTML() {
    var inn = S.inner;
    return '<div class="trach-card trach-stepcard trach-linecard" id="trach-incard"><div class="t">🧤 멸균 장갑 착용 · 외관 고정하며 내관 분리</div>' +
      '<div class="trach-vitsub">① 내관 분리 방법 — <b>한 손으로 외관을 단단히 잡고</b>, 다른 손으로 잠금장치를 열어 내관을 조심스럽게 뺍니다.</div>' +
      '<div class="trach-optrow">' +
      INNER_OPTS.map(function (o) {
        var cls = inn.mode === o[0] ? (inn.modeOk ? ' on' : ' bad') : '';
        return optbtn('trach-inner-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>' +
      '<div class="trach-vitsub" style="margin-top:4px;">② 분리 순서 — 직접 눌러 진행하세요</div>' +
      INNER_ROWS.map(function (r) { return lrow('trach-inner-row', r[0], inn.rows[r[0]], r[1]); }).join('') +
      '<div class="trach-note">외관을 잡지 않고 내관만 당기면 우발 발관 −2! · 내관 주변 분비물 양·색·냄새 확인! · 외관 분비물 흡인!</div></div>';
  }
  function cleanCardHTML() {
    var cl = S.clean;
    return '<div class="trach-card trach-stepcard trach-linecard" id="trach-clcard"><div class="t">💧 내관 세척 — H₂O₂ 1:2 → 생리식염수 헹굼 → 건조</div>' +
      '<div class="trach-vitsub">① 세척액 — 내관을 <b>H₂O₂ : 생리식염수 = 1 : 2</b> 용액에 담가 분비물을 용해합니다.</div>' +
      '<div class="trach-optrow">' +
      CLEAN_OPTS.map(function (o) {
        var cls = cl.mode === o[0] ? (cl.modeOk ? ' on' : ' bad') : '';
        return optbtn('trach-clean-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>' +
      '<div class="trach-vitsub" style="margin-top:4px;">② 헹굼·건조 — H₂O₂ 거품이 남은 채 재삽입하면 점막을 자극합니다!</div>' +
      '<div class="trach-optrow">' +
      CLEAN_RINSE_OPTS.map(function (o) {
        var cls = cl.rinse === o[0] ? (cl.rinseOk ? ' on' : ' bad') : '';
        return optbtn('trach-clean-rinse', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>' +
      '<div class="trach-vitsub" style="margin-top:4px;">③ 세척 순서 — 직접 눌러 진행하세요</div>' +
      CLEAN_ROWS.map(function (r) { return lrow('trach-clean-row', r[0], cl.rows[r[0]], r[1]); }).join('') +
      '<div class="trach-note">수돗물 −2! · H₂O₂ 거품·용액 남은 채 재삽입 −2! · 파이프클리너로 안쪽·구멍까지 닦고 충분히 헹구고 완전히 건조!</div></div>';
  }
  function reinsertCardHTML() {
    var re = S.reinsert;
    return '<div class="trach-card trach-stepcard trach-linecard" id="trach-recard"><div class="t">↘ 내관 재삽입 · 잠금 확인</div>' +
      '<div class="trach-vitsub">① 재삽입 방법 — 세척·건조한 내관을 끝을 잡고 부드럽게 넣은 뒤 <b>잠금장치를 눌러 “딸깍” 잠금</b>을 확인합니다.</div>' +
      '<div class="trach-optrow">' +
      REINSERT_OPTS.map(function (o) {
        var cls = re.mode === o[0] ? (re.modeOk ? ' on' : ' bad') : '';
        return optbtn('trach-reinsert-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>' +
      '<div class="trach-vitsub" style="margin-top:4px;">② 재삽입 순서 — 직접 눌러 진행하세요</div>' +
      REINSERT_ROWS.map(function (r) { return lrow('trach-reinsert-row', r[0], re.rows[r[0]], r[1]); }).join('') +
      '<div class="trach-note">잠금 누락 −2 (내관 이탈·기도 폐색)! · 삽입 후 가볍게 당겨 빠지지 않는지 확인! · 환자 호흡 상태 확인!</div></div>';
  }
  function stomaCardHTML() {
    var st = S.stoma;
    return '<div class="trach-card trach-stepcard trach-linecard" id="trach-stcard"><div class="t">🧴 절개 부위 소독 · 건조 · 새 Y거즈</div>' +
      '<div class="trach-vitsub">① 소독 방향 — <b>절개 부위(안쪽)에서 바깥쪽</b>으로 원형·방사형으로 닦습니다.</div>' +
      '<div class="trach-optrow">' +
      STOMA_DIR_OPTS.map(function (o) {
        var cls = st.dir === o[0] ? (st.dirOk ? ' on' : ' bad') : '';
        return optbtn('trach-stoma-dir', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>' +
      '<div class="trach-vitsub" style="margin-top:4px;">② 소독솜 — 한 번에 한 개씩 새로 바꿔가며 사용합니다.</div>' +
      '<div class="trach-optrow">' +
      STOMA_SWAB_OPTS.map(function (o) {
        var cls = st.swab === o[0] ? (st.swabOk ? ' on' : ' bad') : '';
        return optbtn('trach-stoma-swab-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>' +
      '<div class="trach-vitsub" style="margin-top:4px;">③ 소독·건조·Y거즈 순서 — 직접 눌러 진행하세요</div>' +
      STOMA_ROWS.map(function (r) { return lrow('trach-stoma-row', r[0], st.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="trach-dangerbtn trach-cardbtn" data-act="trach-stoma-trap">일반 거즈를 가위로 잘라 Y자로 만들어 끼운다</button>' +
      '<div class="trach-note">바깥→안쪽 소독 −2! · 소독솜 재사용 −2! · 일반 거즈를 잘라 사용하면 보풀 기도 흡인 −2 — 반드시 전용 Y거즈!</div></div>';
  }
  function tieCardHTML() {
    var ti = S.tie;
    return '<div class="trach-card trach-stepcard trach-linecard" id="trach-tiecard"><div class="t">🎗 고정끈(Tie) 교체 · 손가락 1~2개 여유</div>' +
      '<div class="trach-vitsub">① 교체 순서 — <b>새 고정끈을 먼저 연결·고정</b>한 뒤 헌 끈을 제거합니다.</div>' +
      '<div class="trach-optrow">' +
      TIE_ORDER_OPTS.map(function (o) {
        var cls = ti.order === o[0] ? (ti.orderOk ? ' on' : ' bad') : '';
        return optbtn('trach-tie-order', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>' +
      '<div class="trach-vitsub" style="margin-top:4px;">② 여유 — 목과 끈 사이에 손가락 1~2개가 들어갈 정도로 조정합니다.</div>' +
      '<div class="trach-optrow">' +
      TIE_SLACK_OPTS.map(function (o) {
        var cls = ti.slack === o[0] ? (ti.slackOk ? ' on' : ' bad') : '';
        return optbtn('trach-tie-slack', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>' +
      '<div class="trach-vitsub" style="margin-top:4px;">③ 교체 순서 — 직접 눌러 진행하세요</div>' +
      TIE_ROWS.map(function (r) { return lrow('trach-tie-row', r[0], ti.rows[r[0]], r[1]); }).join('') +
      '<div class="trach-note">헌 끈 먼저 제거 −2 (우발 발관)! · 가위 끝은 대상자 쪽이 아닌 바깥으로! · 꽉 조임·헐거움 −2 — 손가락 1~2개 여유!</div></div>';
  }
  function manageCardHTML() {
    var mg = S.manage;
    var h = '<div class="trach-card trach-stepcard trach-linecard" id="trach-mgcard"><div class="t">🧺 이상 반응 대처 · 폐기물 정리 · 마무리 손위생</div>';
    h += MANAGE_ROWS.map(function (r) { return lrow('trach-manage-row', r[0], mg.rows[r[0]], r[1]); }).join('');
    if (mg.rows.monitor) {
      if (S.branch !== 'normal') {
        h += '<div class="trach-tuberes bad"><span>⚠ ' + esc(BRANCH_LABEL[S.branch]) + '</span><b>' + esc(BRANCH_TEXT[S.branch]) + '</b></div>' +
          BRANCH_ACT[S.branch].map(function (r) { return lrow('trach-manage-act', r[0], mg.act[r[0]], r[1]); }).join('') +
          '<button type="button" class="trach-dangerbtn trach-cardbtn" data-act="trach-manage-noreport">이상 반응이 있지만 보고하지 않고 그대로 마무리한다</button>';
      } else {
        h += '<div class="trach-tuberes ok"><span>정상 반응</span><b>SpO₂ ' + S.spo2Post + '% · HR ' + S.hrPost + '회/분 · 호흡음 깨끗·절개 부위 양호, 청색증 없음 — 처방 유지</b></div>' +
          '<button type="button" class="trach-dangerbtn trach-cardbtn" data-act="trach-manage-trap">호흡음·SpO₂·피부 상태를 확인하지 않고 끝낸다</button>';
      }
    }
    h += '<div class="trach-vitsub" style="margin-top:4px;">⑤ 우발 발관(관이 완전히 빠짐) 시 대처 — 모든 케이스 공통</div>' +
      '<div class="trach-optrow">' +
      DECANN_OPTS.map(function (o) {
        var cls = mg.decann === o[0] ? (mg.decannOk ? ' on' : ' bad') : '';
        return optbtn('trach-decann-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>' +
      '<button type="button" class="trach-dangerbtn trach-cardbtn" data-act="trach-waste-trap">사용한 물품·장갑을 일반 쓰레기통에 버린다</button>' +
      '<button type="button" class="trach-cta trach-cardbtn" data-act="trach-manage-hyg">' + (S.hygList.fin.count > 0 ? '마무리 손위생 완료 ✓' : '마무리 손위생 → (손소독제 6단계)') + '</button>' +
      '<div class="trach-note">미대응·미보고 −2! · 오분리 −2! · 우발 발관 시 스토마를 막으면 질식 위험 −2 (멸균 거즈로 덮고 막지 않음, 의료진 호출·응급 세트·Ambu bag 환기)! · 마무리 손위생 누락 −2!</div></div>';
    return h;
  }
  function recordStepCardHTML() {
    return '<div class="trach-card trach-stepcard trach-recstep" id="trach-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="trach-vitsub">주호소(c.c)·내관 상태·분비물 양/색/점도·절개 부위 피부·Y거즈/고정끈 교체·SpO₂·대상자 반응을 기록하세요.</div>' +
      '<button type="button" class="trach-cta trach-cardbtn" data-act="trach-open-record">간호기록지 작성 →</button></div>';
  }
  function sceneForStep() {
    var id = curStep().id;
    if (id === 'prep') return cartScene();
    if (id === 'check' || id === 'setup' || id === 'manage' || id === 'recordstep') return suppliesScene();
    if (id === 'remove' || id === 'stoma') return stomaScene();
    if (id === 'inner' || id === 'clean' || id === 'reinsert') return innerScene();
    if (id === 'tie') return tieScene();
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>';
  }
  function paintScene() {
    if (!M) return;
    M.refs.svg.innerHTML = svgDefs() + sceneForStep();
  }
  function elecSpotsHTML() { return ''; }
  function placedPadsHTML() { return ''; }
  function paintOverlay() {

    if (!M) return;
    var id = curStep().id, h = '';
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
      h += checkCardHTML();
      h += '<div class="trach-chip trach-bpchip" style="left:auto;right:2%;top:2%;">' + (S.hygList.main.count > 0 ? '손위생 완료 ✓' : '손위생 필요 — 상단 버튼') + ' · ' + (S.check.askOk ? '개방형 ✓' : '대상자 확인 필요') + '</div>';
    } else if (id === 'setup') {
      h += setupCardHTML();
      h += '<div class="trach-chip trach-bpchip" style="left:auto;right:2%;top:2%;">' + (S.setup.posOk ? '반좌위 ✓' : '체위 선택') + ' · ' + (S.setup.ratioOk ? 'H₂O₂ 1:2 ✓' : '배합 선택') + ' · ' + SETUP_ROWS.filter(function (r) { return S.setup.rows[r[0]]; }).length + '/5</div>';
    } else if (id === 'remove') {
      h += removeCardHTML();
      h += '<div class="trach-chip trach-bpchip" style="left:auto;right:2%;top:2%;">' + (S.remove.rows.observe ? (S.branch === 'infection' ? '⚠ 감염 징후' : '발적·삼출물 없음') : '절개 부위 관찰') + ' · ' + REMOVE_ROWS.filter(function (r) { return S.remove.rows[r[0]]; }).length + '/4</div>';
    } else if (id === 'inner') {
      h += innerCardHTML();
      h += '<div class="trach-chip trach-bpchip" style="left:auto;right:2%;top:2%;">' + (S.inner.modeOk ? '외관 고정 ✓' : '내관 분리 방법 선택') + ' · ' + INNER_ROWS.filter(function (r) { return S.inner.rows[r[0]]; }).length + '/6</div>';
    } else if (id === 'clean') {
      h += cleanCardHTML();
      h += '<div class="trach-chip trach-bpchip" style="left:auto;right:2%;top:2%;">' + (S.clean.modeOk ? 'H₂O₂ 1:2 ✓' : '세척액 선택') + ' · ' + (S.clean.rinseOk ? '헹굼·건조 ✓' : '헹굼 선택') + ' · ' + CLEAN_ROWS.filter(function (r) { return S.clean.rows[r[0]]; }).length + '/4</div>';
    } else if (id === 'reinsert') {
      h += reinsertCardHTML();
      h += '<div class="trach-chip trach-bpchip" style="left:auto;right:2%;top:2%;">' + (S.reinsert.modeOk ? '잠금 확인 ✓' : '재삽입 방법 선택') + ' · ' + REINSERT_ROWS.filter(function (r) { return S.reinsert.rows[r[0]]; }).length + '/4</div>';
    } else if (id === 'stoma') {
      h += stomaCardHTML();
      h += '<div class="trach-chip trach-bpchip" style="left:auto;right:2%;top:2%;">' + (S.stoma.dirOk ? '안→밖 ✓' : '소독 방향 선택') + ' · ' + (S.stoma.swabOk ? '새 솜 ✓' : '소독솜 선택') + ' · ' + STOMA_ROWS.filter(function (r) { return S.stoma.rows[r[0]]; }).length + '/4</div>';
    } else if (id === 'tie') {
      h += tieCardHTML();
      h += '<div class="trach-chip trach-bpchip" style="left:auto;right:2%;top:2%;">' + (S.tie.orderOk ? '새 끈 먼저 ✓' : '순서 선택') + ' · ' + (S.tie.slackOk ? '손가락 1~2개 ✓' : '여유 선택') + ' · ' + TIE_ROWS.filter(function (r) { return S.tie.rows[r[0]]; }).length + '/4</div>';
    } else if (id === 'manage') {
      h += manageCardHTML();
      h += '<div class="trach-chip trach-bpchip" style="left:auto;right:2%;top:2%;">마무리 ' + MANAGE_ROWS.filter(function (r) { return S.manage.rows[r[0]]; }).length + '/4' + (S.hygList.fin.count > 0 ? ' · 손위생 ✓' : '') + ' · SpO₂ ' + S.spo2Init + '→' + S.spo2Post + '%</div>';
    } else if (id === 'recordstep') {
      h += recordStepCardHTML();
      h += '<div class="trach-chip trach-bpchip" style="left:auto;right:2%;top:2%;">SpO₂ ' + S.spo2Init + '→' + S.spo2Post + '% · ' + esc(S.tubeSize) + ' · H₂O₂ 1:2</div>';
    }
    var __scV = null; try { var __pv = M.refs.ov.querySelector('.trach-linecard'); if (__pv) __scV = __pv.scrollTop; } catch (ePv) {}
    M.refs.ov.innerHTML = h;
    if (__scV != null) { try { var __pv2 = M.refs.ov.querySelector('.trach-linecard'); if (__pv2) __pv2.scrollTop = __scV; } catch (ePv2) {} }
  }
  function paintTray() {
    if (!M) return;
    var id = curStep().id;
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
  function checkReady() { var c = S.check; return S.hygList.main.count > 0 && c.askOk && c.wri.name && c.wri.reg && c.explain && c.rxcheck && c.breath && c.spo2chk && c.vschk; }
  function setupReady() { var p = S.setup; return p.posOk && p.ppe.mask && p.ppe.goggles && p.ratioOk && SETUP_ROWS.every(function (r) { return p.rows[r[0]]; }); }
  function removeReady() { var rm = S.remove; return REMOVE_ROWS.every(function (r) { return rm.rows[r[0]]; }) && (S.branch !== 'infection' || rm.report); }
  function innerReady() { var inn = S.inner; return inn.modeOk && INNER_ROWS.every(function (r) { return inn.rows[r[0]]; }); }
  function cleanReady() { var cl = S.clean; return cl.modeOk && cl.rinseOk && CLEAN_ROWS.every(function (r) { return cl.rows[r[0]]; }); }
  function reinsertReady() { var re = S.reinsert; return re.modeOk && REINSERT_ROWS.every(function (r) { return re.rows[r[0]]; }); }
  function stomaReady() { var st = S.stoma; return st.dirOk && st.swabOk && STOMA_ROWS.every(function (r) { return st.rows[r[0]]; }); }
  function tieReady() { var ti = S.tie; return ti.orderOk && ti.slackOk && TIE_ROWS.every(function (r) { return ti.rows[r[0]]; }); }
  function manageReady() {
    var mg = S.manage;
    if (!MANAGE_ROWS.every(function (r) { return mg.rows[r[0]]; })) return false;
    if (!mg.decannOk) return false;
    if (S.branch !== 'normal') { if (!BRANCH_ACT[S.branch].every(function (r) { return mg.act[r[0]]; })) return false; }
    return S.hygList.fin.count > 0;
  }
  function paintCta() {
    if (!M) return;
    var id = curStep().id, h = '';
    if (S.complete) {
      h = '<button type="button" class="trach-cta sub" data-act="trach-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') h = '<button type="button" class="trach-cta" data-act="trach-prep-done">준비 완료 →</button>';
    else if (id === 'check') h = '<button type="button" class="trach-cta" data-act="trach-check-done">확인 완료 →</button>';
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
  function recordRespList() {
    var first = RECORD_RESP_BY_BRANCH[S.branch] || RECORD_RESP_BY_BRANCH.normal;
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
    S.stepIdx = i; S.phase = i === 0 ? 'prep' : 'run'; S.armed = null; S.drag = null; S.emrOpen = false; S.complete = null;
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
    S.emrOpen = false; S._hygKey = null; S.drag = null; S.armed = null;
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
    if (t.closest && t.closest('.trach-tray-item')) return;
    if (t.closest && t.closest('[data-act]')) {
      var tapEl = t.closest('[data-act]');
      if (S && e.pointerType && e.pointerType !== 'mouse') S._tapAct = { el: tapEl, x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
      return;
    }
  }
  function onPointerMoveWin(e) {
    if (!M || !S) return;
    if (S.drag && S.drag.mode === 'hyg') { hygMove(e.clientX, e.clientY); return; }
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
    if (S.drag) S.drag = null;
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
        else { if (S.prep.sel.length >= S.items.filter(function (it) { return it.ok; }).length) { toast('카트 선반이 가득 찼어요', 'info'); return; } S.prep.selMap[idx] = true; S.prep.sel.push(idx); fx('pick'); }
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
      else openHyg('main', mth);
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
    /* ── 2/11 손위생·대상자 확인·처방 확인·호흡 상태 사정 ── */
    if (act === 'trach-ask') {
      if (id !== 'check') return;
      var ak = el.getAttribute('data-k'); S.check.ask = ak;
      if (ak === 'open') { S.check.askOk = true; fx('tap'); toast('개방형 질문 ✓ — “성함을 말씀해 주세요”', 'ok'); }
      else { S.check.askOk = false; addErr('ask-closed', '폐쇄형 질문은 대상자 확인 오류를 줄 수 있습니다 — “성함을 말씀해 주세요”로 개방형 질문을 하세요 (−2)', 'ask-closed', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-wri') {
      if (id !== 'check') return;
      var wk = el.getAttribute('data-k'); S.check.wri[wk] = !S.check.wri[wk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-check-row') {
      if (id !== 'check') return;
      var ck0 = el.getAttribute('data-k'); S.check[ck0] = !S.check[ck0]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '손위생(6단계)을 먼저 수행하세요 (−2)', 'check-hyg', 2); return; }
      if (!S.check.askOk) { addErr('check-ask', '대상자 확인 누락 — 이름을 개방형으로 질문하고 입원팔찌↔처방을 대조해야 합니다 (−2)', 'check-ask', 2); return; }
      if (!(S.check.wri.name && S.check.wri.reg)) { addErr('check-wri', '입원팔찌↔처방(EMR) 대조 누락 — 성명·등록번호를 대조해야 합니다 (−2)', 'check-wri', 2); return; }
      var missC = CHECK_ROWS.filter(function (r) { return !S.check[r[0]]; });
      if (missC.length) { addErr('check-row', '단계 누락 — ' + missC[0][1].replace(/^[③④⑤⑥⑦]\s*/, '') + ' (−2)', 'check-row-' + missC[0][0], 2); return; }
      completeStep('손위생·대상자 확인·처방 확인·호흡 상태 사정 완료'); return;
    }
    /* ── 3/11 체위(반좌위)·보호구·멸균 영역 세팅 ── */
    if (act === 'trach-setup-pos') {
      if (id !== 'setup') return;
      var pk = el.getAttribute('data-k'); S.setup.pos = pk;
      if (pk === 'fowler') { S.setup.posOk = true; fx('tap'); toast('반좌위(상체 30~45°) ✓ — 기관절개관 관리 기본 체위', 'ok'); }
      else if (pk === 'supine') { S.setup.posOk = false; addErr('pos-supine', '평평한 앙와위는 분비물 흡인·호흡 불편을 높입니다 — 반좌위(상체 30~45°)로 돕습니다 (−2)', 'pos-supine', 2); }
      else { S.setup.posOk = false; addErr('pos-tren', '트렌델렌버그(머리 낮춤)는 기관절개관 관리 체위로 적절하지 않습니다 — 반좌위로 돕습니다 (−2)', 'pos-tren', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-ppe-row') {
      if (id !== 'setup') return;
      var pek = el.getAttribute('data-k'); S.setup.ppe[pek] = !S.setup.ppe[pek]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-ratio-opt') {
      if (id !== 'setup') return;
      var rk = el.getAttribute('data-k'); S.setup.ratio = rk;
      if (rk === 'r12') { S.setup.ratioOk = true; fx('tap'); toast('H₂O₂ : 생리식염수 = 1 : 2 ✓ — 표준 세척액', 'ok'); }
      else if (rk === 'r11') { S.setup.ratioOk = false; addErr('ratio-11', 'H₂O₂ 농도 과다 — 내관 세척액은 H₂O₂ : 생리식염수 = 1 : 2로 배합합니다 (−2)', 'ratio-11', 2); }
      else { S.setup.ratioOk = false; addErr('ratio-13', '세척액 비율 오류 — H₂O₂ : 생리식염수 = 1 : 2로 배합합니다 (−2)', 'ratio-13', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-setup-row') {
      if (id !== 'setup') return;
      var sur = el.getAttribute('data-k'); S.setup.rows[sur] = !S.setup.rows[sur]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-setup-done') {
      if (id !== 'setup') return;
      if (!S.setup.posOk) { addErr('pos-miss', '체위 취하기 누락 — 반좌위(상체 30~45°)로 돕습니다 (−2)', 'pos-miss', 2); return; }
      var missPpe = PPE_ROWS.filter(function (r) { return !S.setup.ppe[r[0]]; });
      if (missPpe.length) { addErr('ppe-miss', '보호구 착용 누락 — ' + missPpe[0][1].replace(/^[①②③]\s*/, '') + ' (−2)', 'ppe-miss', 2); return; }
      if (!S.setup.ratioOk || S.setup.ratio !== 'r12') { addErr('ratio-miss', '세척액 배합 누락·오류 — H₂O₂ : 생리식염수 = 1 : 2로 배합해야 합니다 (−2)', 'ratio-miss', 2); return; }
      var missSu = SETUP_ROWS.filter(function (r) { return !S.setup.rows[r[0]]; });
      if (missSu.length) { addErr('setup-rows', '멸균 영역 세팅 누락 — ' + missSu[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'setup-rows', 2); return; }
      completeStep('체위·보호구·멸균 영역 세팅 완료 — 반좌위 · H₂O₂:생리식염수=1:2'); return;
    }
    /* ── 4/11 헌 드레싱 제거·절개 부위 관찰 ── */
    if (act === 'trach-remove-row') {
      if (id !== 'remove') return;
      var rmk0 = el.getAttribute('data-k'); S.remove.rows[rmk0] = !S.remove.rows[rmk0]; fx('tap');
      if (rmk0 === 'observe' && S.remove.rows.observe) {
        if (S.branch === 'infection') toast('⚠ 절개 부위 발적·부종·누런 삼출물·악취 — 감염 징후! 담당 의료진에게 보고하세요', 'warn');
        else toast('발적·삼출물·부종 없음 — 절개 부위 깨끗함', 'ok');
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-remove-report') {
      if (id !== 'remove') return;
      S.remove.report = !S.remove.report; fx('tap');
      if (S.remove.report) toast('감염 징후(발적·삼출물·부종·악취) 담당 의료진 보고 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-remove-trap') {
      if (id !== 'remove') return;
      addErr('remove-noreport', '감염 징후 미보고 — 절개 부위 발적·누런 삼출물·부종·악취를 확인했으면 담당 의료진에게 보고해야 합니다 (−2)', 'remove-noreport', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-remove-done') {
      if (id !== 'remove') return;
      var missRm = REMOVE_ROWS.filter(function (r) { return !S.remove.rows[r[0]]; });
      if (missRm.length) { addErr('remove-rows', '헌 드레싱 제거·관찰 누락 — ' + missRm[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'remove-rows', 2); return; }
      if (S.branch === 'infection' && !S.remove.report) { addErr('remove-report-miss', '감염 징후 보고 누락 — 발적·삼출물·부종·악취를 담당 의료진에게 보고해야 합니다 (−2)', 'remove-report-miss', 2); return; }
      completeStep('헌 드레싱 제거·절개 부위 관찰 완료' + (S.branch === 'infection' ? ' — 감염 징후 보고 ✓' : '')); return;
    }
    /* ── 5/11 멸균 장갑·외관 고정·내관 분리 ── */
    if (act === 'trach-inner-opt') {
      if (id !== 'inner') return;
      var ink = el.getAttribute('data-k'); S.inner.mode = ink;
      if (ink === 'hold') { S.inner.modeOk = true; fx('tap'); toast('외관 고정 후 내관 분리 ✓ — 우발 발관 예방', 'ok'); }
      else { S.inner.modeOk = false; addErr('inner-pull', '외관을 잡지 않고 내관만 당기면 기관절개관 전체가 빠질 수 있습니다(우발 발관) — 한 손으로 외관을 단단히 잡고 잠금장치를 열어 내관을 빼냅니다 (−2)', 'inner-pull', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-inner-row') {
      if (id !== 'inner') return;
      var inr = el.getAttribute('data-k'); S.inner.rows[inr] = !S.inner.rows[inr]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-inner-done') {
      if (id !== 'inner') return;
      if (!S.inner.modeOk) {
        if (!S.inner.mode) addErr('inner-miss', '내관 분리 방법 선택 누락 — 외관을 고정한 채 잠금장치를 열어 분리해야 합니다 (−2)', 'inner-miss', 2);
        else { toast('외관을 잡지 않으면 우발 발관 위험 — 다시 선택하세요', 'warn'); instRefresh(); }
        return;
      }
      var missIn = INNER_ROWS.filter(function (r) { return !S.inner.rows[r[0]]; });
      if (missIn.length) { addErr('inner-rows', '내관 분리 누락 — ' + missIn[0][1].replace(/^[①②③④⑤⑥]\s*/, '') + ' (−2)', 'inner-rows', 2); return; }
      completeStep('멸균 장갑·외관 고정·내관 분리 완료 — 분비물 양·색·냄새 확인'); return;
    }
    /* ── 6/11 내관 세척 ── */
    if (act === 'trach-clean-opt') {
      if (id !== 'clean') return;
      var clk = el.getAttribute('data-k'); S.clean.mode = clk;
      if (clk === 'ratio12') { S.clean.modeOk = true; fx('tap'); toast('H₂O₂ : 생리식염수 = 1 : 2 ✓ — 분비물 용해', 'ok'); }
      else if (clk === 'tap') { S.clean.modeOk = false; addErr('clean-tap', '수돗물 세척 금지 — 수돗물은 세균·불순물로 기도 감염 위험이 있습니다. 멸균 생리식염수와 H₂O₂:생리식염수=1:2 용액을 사용합니다 (−2)', 'clean-tap', 2); }
      else { S.clean.modeOk = false; addErr('clean-ratio11', 'H₂O₂ 농도 과다 — 내관 세척액은 H₂O₂ : 생리식염수 = 1 : 2입니다 (−2)', 'clean-ratio11', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-clean-rinse') {
      if (id !== 'clean') return;
      var crk = el.getAttribute('data-k'); S.clean.rinse = crk;
      if (crk === 'rinse_dry') { S.clean.rinseOk = true; fx('tap'); toast('생리식염수 헹굼 → 마른 거즈로 건조 ✓', 'ok'); }
      else if (crk === 'foam') { S.clean.rinseOk = false; addErr('clean-foam', 'H₂O₂ 미헹굼 — 거품·과산화수소가 남은 채 내관을 재삽입하면 기관 점막을 자극하고 손상시킵니다. 멸균 생리식염수로 헹구고 건조 후 삽입합니다 (−2)', 'clean-foam', 2); }
      else { S.clean.rinseOk = false; addErr('clean-tapwater', '수돗물 헹굼 금지 — 멸균 생리식염수로 헹궈야 합니다 (−2)', 'clean-tapwater', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-clean-row') {
      if (id !== 'clean') return;
      var clr = el.getAttribute('data-k'); S.clean.rows[clr] = !S.clean.rows[clr]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-clean-done') {
      if (id !== 'clean') return;
      if (!S.clean.modeOk) {
        if (!S.clean.mode) addErr('clean-miss', '세척액 선택 누락 — H₂O₂ : 생리식염수 = 1 : 2 용액에 담가 분비물을 용해합니다 (−2)', 'clean-miss', 2);
        else { toast('세척액이 올바르지 않습니다 — H₂O₂ : 생리식염수 = 1 : 2로 다시 선택하세요', 'warn'); instRefresh(); }
        return;
      }
      if (!S.clean.rinseOk) {
        if (!S.clean.rinse) addErr('clean-rinse-miss', '헹굼·건조 선택 누락 — 멸균 생리식염수로 헹군 뒤 건조해야 합니다 (−2)', 'clean-rinse-miss', 2);
        else { toast('헹굼·건조가 부족합니다 — 다시 선택하세요', 'warn'); instRefresh(); }
        return;
      }
      var missCl = CLEAN_ROWS.filter(function (r) { return !S.clean.rows[r[0]]; });
      if (missCl.length) { addErr('clean-rows', '내관 세척 누락 — ' + missCl[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'clean-rows', 2); return; }
      completeStep('내관 세척 완료 — H₂O₂ 1:2 용해 → 생리식염수 헹굼 → 건조'); return;
    }
    /* ── 7/11 내관 재삽입·잠금 확인 ── */
    if (act === 'trach-reinsert-opt') {
      if (id !== 'reinsert') return;
      var rek = el.getAttribute('data-k'); S.reinsert.mode = rek;
      if (rek === 'lock_ok') { S.reinsert.modeOk = true; fx('tap'); toast('재삽입 후 잠금장치 “딸깍” 확인 ✓', 'ok'); }
      else { S.reinsert.modeOk = false; addErr('reinsert-nolock', '내관 잠금 누락 — 잠금장치를 확인하지 않으면 내관이 이탈하거나 기도가 막힐 수 있습니다. 삽입 후 “딸깍” 잠금을 확인합니다 (−2)', 'reinsert-nolock', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-reinsert-row') {
      if (id !== 'reinsert') return;
      var rer = el.getAttribute('data-k'); S.reinsert.rows[rer] = !S.reinsert.rows[rer]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-reinsert-done') {
      if (id !== 'reinsert') return;
      if (!S.reinsert.modeOk) {
        if (!S.reinsert.mode) addErr('reinsert-miss', '재삽입 방법 선택 누락 — 삽입 후 잠금장치를 확인해야 합니다 (−2)', 'reinsert-miss', 2);
        else { toast('잠금장치를 확인해야 합니다 — 다시 선택하세요', 'warn'); instRefresh(); }
        return;
      }
      var missRe = REINSERT_ROWS.filter(function (r) { return !S.reinsert.rows[r[0]]; });
      if (missRe.length) { addErr('reinsert-rows', '내관 재삽입·잠금 확인 누락 — ' + missRe[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'reinsert-rows', 2); return; }
      completeStep('내관 재삽입·잠금 확인 완료 — “딸깍” 잠금 · 빠지지 않음 확인'); return;
    }
    /* ── 8/11 절개 부위 소독·건조·새 Y거즈 ── */
    if (act === 'trach-stoma-dir') {
      if (id !== 'stoma') return;
      var sdk = el.getAttribute('data-k'); S.stoma.dir = sdk;
      if (sdk === 'in_out') { S.stoma.dirOk = true; fx('tap'); toast('절개 부위(안쪽) → 바깥쪽 소독 ✓', 'ok'); }
      else { S.stoma.dirOk = false; addErr('stoma-outin', '소독 방향 오류 — 바깥쪽에서 절개 부위(안쪽)로 닦으면 감염이 절개 부위로 퍼집니다. 절개 부위(안쪽)에서 바깥쪽으로 원형·방사형으로 닦습니다 (−2)', 'stoma-outin', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-stoma-swab-opt') {
      if (id !== 'stoma') return;
      var ssk = el.getAttribute('data-k'); S.stoma.swab = ssk;
      if (ssk === 'new') { S.stoma.swabOk = true; fx('tap'); toast('소독솜은 한 번에 한 개씩 새로 ✓', 'ok'); }
      else { S.stoma.swabOk = false; addErr('stoma-reuse', '소독솜 재사용 — 한 소독솜으로 여러 번 닦으면 오염을 옮깁니다. 소독솜은 한 번에 한 개씩 새로 바꿔 사용합니다 (−2)', 'stoma-reuse', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-stoma-row') {
      if (id !== 'stoma') return;
      var str = el.getAttribute('data-k'); S.stoma.rows[str] = !S.stoma.rows[str]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-stoma-trap') {
      if (id !== 'stoma') return;
      S.stoma.cutTrap = true;
      addErr('stoma-cutgauze', '일반 거즈를 가위로 잘라 사용 — 보풀·실밥이 기도로 흡인되어 기도 자극·감염을 일으킬 수 있습니다. 자르지 않은 전용 Y거즈를 사용합니다 (−2)', 'stoma-cutgauze', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-stoma-done') {
      if (id !== 'stoma') return;
      if (!S.stoma.dirOk) {
        if (!S.stoma.dir) addErr('stoma-dir-miss', '소독 방향 선택 누락 — 절개 부위(안쪽)에서 바깥쪽으로 닦습니다 (−2)', 'stoma-dir-miss', 2);
        else { toast('소독 방향이 틀렸습니다 — 다시 선택하세요', 'warn'); instRefresh(); }
        return;
      }
      if (!S.stoma.swabOk) {
        if (!S.stoma.swab) addErr('stoma-swab-miss', '소독솜 사용법 선택 누락 — 한 번에 한 개씩 새로 사용합니다 (−2)', 'stoma-swab-miss', 2);
        else { toast('소독솜은 한 번에 한 개씩 새로 사용합니다 — 다시 선택하세요', 'warn'); instRefresh(); }
        return;
      }
      var missSt = STOMA_ROWS.filter(function (r) { return !S.stoma.rows[r[0]]; });
      if (missSt.length) { addErr('stoma-rows', '절개 부위 소독·Y거즈 누락 — ' + missSt[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'stoma-rows', 2); return; }
      completeStep('절개 부위 소독·건조·새 Y거즈 적용 완료 — 안→밖 · 새 솜 1개씩'); return;
    }
    /* ── 9/11 고정끈 교체·여유 확인 ── */
    if (act === 'trach-tie-order') {
      if (id !== 'tie') return;
      var tok = el.getAttribute('data-k'); S.tie.order = tok;
      if (tok === 'new_first') { S.tie.orderOk = true; fx('tap'); toast('새 고정끈 먼저 연결·고정 후 헌 끈 제거 ✓', 'ok'); }
      else { S.tie.orderOk = false; addErr('tie-oldfirst', '헌 고정끈 먼저 제거 — 관을 고정할 새 끈 없이 헌 끈부터 풀면 우발 발관 위험이 있습니다. 새 고정끈을 먼저 연결·고정한 뒤 헌 끈을 제거합니다 (−2)', 'tie-oldfirst', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-tie-slack') {
      if (id !== 'tie') return;
      var tsk = el.getAttribute('data-k'); S.tie.slack = tsk;
      if (tsk === 'finger12') { S.tie.slackOk = true; fx('tap'); toast('목과 끈 사이 손가락 1~2개 여유 ✓', 'ok'); }
      else if (tsk === 'tight') { S.tie.slackOk = false; addErr('tie-tight', '고정끈 너무 꽉 조임 — 목 피부 압박·손상과 기침·호흡 불편을 유발합니다. 목과 끈 사이 손가락 1~2개가 들어갈 정도로 조정합니다 (−2)', 'tie-tight', 2); }
      else { S.tie.slackOk = false; addErr('tie-loose', '고정끈 너무 헐거움 — 손가락 3개 이상 들어가면 우발 발관 위험이 큽니다. 손가락 1~2개 여유로 조정합니다 (−2)', 'tie-loose', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-tie-row') {
      if (id !== 'tie') return;
      var tir = el.getAttribute('data-k'); S.tie.rows[tir] = !S.tie.rows[tir]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-tie-done') {
      if (id !== 'tie') return;
      if (!S.tie.orderOk) {
        if (!S.tie.order) addErr('tie-order-miss', '고정끈 교체 순서 선택 누락 — 새 고정끈을 먼저 연결한 뒤 헌 끈을 제거합니다 (−2)', 'tie-order-miss', 2);
        else { toast('헌 끈을 먼저 제거하면 우발 발관 위험 — 다시 선택하세요', 'warn'); instRefresh(); }
        return;
      }
      if (!S.tie.slackOk) {
        if (!S.tie.slack) addErr('tie-slack-miss', '고정끈 여유 선택 누락 — 손가락 1~2개 여유를 확인해야 합니다 (−2)', 'tie-slack-miss', 2);
        else { toast('여유가 적절하지 않습니다 — 다시 선택하세요', 'warn'); instRefresh(); }
        return;
      }
      var missTi = TIE_ROWS.filter(function (r) { return !S.tie.rows[r[0]]; });
      if (missTi.length) { addErr('tie-rows', '고정끈 교체 누락 — ' + missTi[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'tie-rows', 2); return; }
      completeStep('고정끈 교체·여유 확인 완료 — 새 끈 먼저 · 손가락 1~2개'); return;
    }
    /* ── 10/11 이상 반응 대처·폐기물·마무리 손위생 ── */
    if (act === 'trach-manage-row') {
      if (id !== 'manage') return;
      var mgk = el.getAttribute('data-k'); S.manage.rows[mgk] = !S.manage.rows[mgk]; fx('tap');
      if (mgk === 'monitor' && S.manage.rows.monitor) {
        if (S.branch === 'normal') toast('정상 반응 — SpO₂ ' + S.spo2Post + '% · HR ' + S.hrPost + '회/분 · 호흡음 깨끗', 'ok');
        else toast('⚠ ' + BRANCH_LABEL[S.branch] + ' — ' + BRANCH_TEXT[S.branch], 'warn');
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-decann-opt') {
      if (id !== 'manage') return;
      var dek = el.getAttribute('data-k'); S.manage.decann = dek;
      if (dek === 'ok') { S.manage.decannOk = true; fx('tap'); toast('우발 발관 대처 ✓ — 멸균 거즈로 덮고(막지 않음) 의료진 호출·응급 세트·Ambu bag 환기', 'ok'); }
      else if (dek === 'block') { S.manage.decannOk = false; addErr('decann-block', '우발 발관 시 스토마를 손으로 막으면 공기 통로가 막혀 질식·저산소가 악화됩니다 — 멸균 거즈로 덮고(막지 않음) 즉시 의료진 호출·응급 기관절개 세트 준비·Ambu bag으로 환기합니다 (−2)', 'decann-block', 2); }
      else { S.manage.decannOk = false; addErr('decann-wait', '우발 발관 시 기다리면 치명적 저산소로 진행합니다 — 즉시 의료진 호출·응급 세트·Ambu bag 환기를 준비합니다 (−2)', 'decann-wait', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-manage-act') {
      if (id !== 'manage') return;
      var mak = el.getAttribute('data-k'); S.manage.act[mak] = !S.manage.act[mak]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-manage-trap') {
      if (id !== 'manage') return;
      S.manage.trap = true;
      addErr('manage-trap', '호흡음·SpO₂·피부 상태 확인 없이 마무리하면 이상 반응을 놓칩니다 (−2)', 'manage-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-manage-noreport') {
      if (id !== 'manage') return;
      S.manage.noreport = true;
      addErr('manage-noreport', '이상 반응(' + BRANCH_LABEL[S.branch] + ') 미보고 — 즉시 대처하고 담당 의료진에게 보고해야 합니다 (−2)', 'manage-noreport', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-waste-trap') {
      if (id !== 'manage') return;
      addErr('manage-waste', '의료폐기물 오분리 — 사용한 물품·장갑·세척액은 의료폐기물통에 분리배출해야 합니다. 일반 쓰레기통에 버리면 감염·오분리 (−2)', 'manage-waste', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'trach-manage-hyg') { if (id !== 'manage') return; openHyg('fin', 'gel'); return; }
    if (act === 'trach-manage-done') {
      if (id !== 'manage') return;
      var missMg = MANAGE_ROWS.filter(function (r) { return !S.manage.rows[r[0]]; });
      if (missMg.length) { addErr('manage-rows', '마무리 누락 — ' + missMg[0][1].replace(/^[①②③④]\s*/, '').split(' — ')[0].split(' (')[0] + ' (−2)', 'manage-rows', 2); return; }
      if (!S.manage.decannOk) { addErr('decann-miss', '우발 발관 대처 선택 누락·오류 — 스토마는 막지 말고 멸균 거즈로 덮어 의료진 호출·응급 세트·Ambu bag 환기를 준비합니다 (−2)', 'decann-miss', 2); return; }
      if (S.branch !== 'normal') {
        var acts0 = BRANCH_ACT[S.branch], missAc = acts0.filter(function (r) { return !S.manage.act[r[0]]; });
        if (missAc.length) { addErr('manage-act-miss', '이상 반응(' + BRANCH_LABEL[S.branch] + ') 대응·보고 누락 — ' + missAc[0][1] + ' (−2)', 'manage-act-miss', 2); return; }
      }
      if (S.hygList.fin.count < 1) { addErr('manage-hyg', '마무리 손위생 누락 — 대상자 간호 후 손소독제 6단계 손위생 (−2)', 'manage-hyg', 2); return; }
      completeStep('이상 반응 대처·폐기물 분리배출·마무리 손위생 완료' + (S.branch !== 'normal' ? ' · ' + BRANCH_LABEL[S.branch] + ' 대응·보고 ✓' : '')); return;
    }
    if (act === 'trach-open-record') { if (id !== 'manage' && id !== 'recordstep') return; fx('tap'); openRecord(); return; }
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
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { ask: c.ask, askOk: !!c.askOk, wri: Object.assign({}, c.wri), explain: !!c.explain, rxcheck: !!c.rxcheck, breath: !!c.breath, spo2chk: !!c.spo2chk, vschk: !!c.vschk, ready: checkReady() },
      setup: { pos: su.pos, posOk: !!su.posOk, ppe: Object.assign({}, su.ppe), ratio: su.ratio, ratioOk: !!su.ratioOk, rows: Object.assign({}, su.rows), ready: setupReady() },
      remove: { rows: Object.assign({}, rm.rows), report: !!rm.report, ready: removeReady() },
      inner: { mode: inn.mode, modeOk: !!inn.modeOk, rows: Object.assign({}, inn.rows), ready: innerReady() },
      clean: { mode: cl.mode, modeOk: !!cl.modeOk, rinse: cl.rinse, rinseOk: !!cl.rinseOk, rows: Object.assign({}, cl.rows), ready: cleanReady() },
      reinsert: { mode: re.mode, modeOk: !!re.modeOk, rows: Object.assign({}, re.rows), ready: reinsertReady() },
      stoma: { dir: st.dir, dirOk: !!st.dirOk, swab: st.swab, swabOk: !!st.swabOk, rows: Object.assign({}, st.rows), cutTrap: !!st.cutTrap, ready: stomaReady() },
      tie: { order: ti.order, orderOk: !!ti.orderOk, slack: ti.slack, slackOk: !!ti.slackOk, rows: Object.assign({}, ti.rows), ready: tieReady() },
      manage: { rows: Object.assign({}, mg.rows), decann: mg.decann, decannOk: !!mg.decannOk, act: Object.assign({}, mg.act), trap: !!mg.trap, noreport: !!mg.noreport, fin: S.hygList.fin.count > 0, ready: manageReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function fillAllActs(c) {
    var acts = BRANCH_ACT[S.branch] || [];
    acts.forEach(function (r) { c.act[r[0]] = true; });
    return c;
  }
  function prefillThrough(n) {
    if (n >= 1) { S.hygList.main.count = 1; S.check = { ask: 'open', askOk: true, wri: { name: true, reg: true }, explain: true, rxcheck: true, breath: true, spo2chk: true, vschk: true }; }
    if (n >= 2) S.setup = { pos: 'fowler', posOk: true, ppe: { mask: true, goggles: true }, ratio: 'r12', ratioOk: true, rows: { drape: true, open: true, pour: true, pour_ns: true, arrange: true } };
    if (n >= 3) S.remove = { rows: { glove: true, takeoff: true, observe: true, secretion: true }, report: true };
    if (n >= 4) S.inner = { mode: 'hold', modeOk: true, rows: { glove: true, lock: true, hold: true, remove: true, observe: true, exsuc: true } };
    if (n >= 5) S.clean = { mode: 'ratio12', modeOk: true, rinse: 'rinse_dry', rinseOk: true, rows: { soak: true, brush: true, rinse: true, dry: true } };
    if (n >= 6) S.reinsert = { mode: 'lock_ok', modeOk: true, rows: { insert: true, lock: true, tug: true, assess: true } };
    if (n >= 7) S.stoma = { dir: 'in_out', dirOk: true, swab: 'new', swabOk: true, rows: { swab: true, newswab: true, pat: true, ygauze: true }, cutTrap: false };
    if (n >= 8) S.tie = { order: 'new_first', orderOk: true, slack: 'finger12', slackOk: true, rows: { hold: true, thread: true, cut: true, check: true } };
    if (n >= 9) { S.manage = fillAllActs({ rows: { glove: true, waste: true, monitor: true, position: true }, decann: 'ok', decannOk: true, act: {}, trap: false, noreport: false }); S.hygList.fin.count = 1; }
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.complete = null;
    S.hygList = { main: newHyg(), fin: newHyg() };
    S.check = newCheck(); S.setup = newSetup(); S.remove = newRemove(); S.inner = newInner(); S.clean = newClean(); S.reinsert = newReinsert(); S.stoma = newStoma(); S.tie = newTie(); S.manage = newManage(); S.record = newRecord();
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      var cap = S.items.filter(function (it) { return it.ok; }).length;
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < cap) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    enterStep(i);
    prefillThrough(i);
    paintAll();
  }
  function prefillAll() {
    S.hygList.main.count = 1; S.hygList.fin.count = 1;
    prefillThrough(9);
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
        prefillAll();
        S.record = newRecord();
        S.complete = null; S.armed = null; S.drag = null; S._hygKey = null;
        S.stepIdx = 10;
        paintAll();
        openRecord();
      }
    }
  };
})();
