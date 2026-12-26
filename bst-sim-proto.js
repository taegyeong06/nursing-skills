/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.37.0 — 22번 혈당측정(BST) & 인슐린 펜 「2D 벡터 황금 엔진」(NS_BSTSIM)
   ─ 01~21번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 혈당측정기·혈당 검사지(유효기간 확인)·채혈기·일회용 란셋·알코올 솜·마른 거즈·청결 장갑·인슐린 펜(라벨 확인)·새 펜 니들·손상성 폐기물통·손소독제·간호기록지 + 함정: 만료·개봉 방치 검사지·재사용 펜 니들·지용성 연고, −2)
      → 2) 손위생(물과 비누 6단계) + 대상자 확인(개방형 질문·입원팔찌↔처방 대조) + 목적·절차 설명 & 공복/식사 시간·이전 주사 부위·저혈당 증상 사정 (폐쇄형 질문 −2 · 주사 공포·거부 시 설명·담당 상의)
      → 3) 손가락 소독·완전 건조 · 채혈 부위 선택 — 손가락 끝 중앙이 아닌 측면! (중앙부 채혈 −2 · 알코올 젖은 채 채혈 −2 · 알코올 접촉 피부염 시 비누와 물 세정·대체 소독제 담당 확인·보고)
      → 4) 채혈 → 첫 번째 혈액 방울 닦아내기 → 두 번째 방울 검사지 적용 · 혈당 판독 (첫 방울 측정 −2 · 쥐어짜기 조직액 희석 −2)
      → 5) 혈당 수치 해석 & 분기 대응 — 저혈당(<70 mg/dL): 인슐린 투여 금지! 15g 당질·15분 후 재측정·즉시 보고 / DKA 의심: 즉시 보고·검사·수액 준비 / 고혈당(180 초과): 처방 슬라이딩 스케일 계산 / 정상(70~180)
      → 6) 인슐린 펜 5 Rights 확인 · 유효기간/보관 상태·약액 확인 · 혼탁형(NPH)이면 부드럽게 굴려 혼합 (세게 흔들기 −2)
      → 7) 새 펜 니들 체결 → 안전 검사(프라이밍 2단위 배출, 바늘 끝 물방울 확인) → 처방 단위 다이얼 설정 (프라이밍 생략 −2 · 단위 오설정 −2)
      → 8) 주사 부위 선택(복부 — 배꼽 반경 2~5cm 제외 · 이전 주사 부위와 윤번제) · 알코올 소독 → 완전 건조 (배꼽 바로 옆·경결·이전 부위 −2)
      → 9) 피부 잡기 · 90° 수직 천자 → 주입 버튼 끝까지 누르기 → 10초 유지 타이머! (10초 미만 조기 발거 −2)
      → 10) 펜 니들 안전 분리 → 손상성 폐기물통 즉시 폐기(리캡 금지!) · 채혈침 폐기 · 주사 부위 확인 · 마무리 손위생(6단계) · 저혈당 교육 (리캡·일반 쓰레기통 오분리 −2)
      → 11) 간호기록지(주호소 c.c·~을 호소함·본명 0건·혈당 수치/식사 연관·인슐린 종류/단위·주사 부위·프라이밍/10초 유지·이상 반응·대상자 반응·scrollTop 보존) → 성적표(다시 연습하기·확인·나가기)
   ─ 모든 선택자 .bst-root 하위 스코프 격리 · html[data-bstsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';
  var VERSION = '2.37.0';
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'check', tag: '손위생·대상자 확인·설명·사정' },
    { id: 'finger', tag: '손가락 소독·건조·측면 부위 선택' },
    { id: 'lancing', tag: '채혈·첫 방울 닦기·둘째 방울 측정' },
    { id: 'interpret', tag: '혈당 수치 해석·분기 대응' },
    { id: 'pen', tag: '인슐린 펜 5R·유효기간·혼합 확인' },
    { id: 'prime', tag: '새 니들·프라이밍 2단위·용량 다이얼' },
    { id: 'site', tag: '주사 부위 선택·윤번제·소독·건조' },
    { id: 'inject', tag: '90° 주입·버튼 끝까지·10초 유지' },
    { id: 'finish', tag: '니들 폐기·마무리 손위생·저혈당 교육' },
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
  var HYG_LABEL = { low: '저혈당', dka: 'DKA 의심', gdm: '임신성 당뇨 기준 확인' };
  /* OSCE 22번 10케이스 — 사이트 osce-extra-data.js 22번 케이스와 혈당·상황 일치
     bg = 측정 혈당(mg/dL) · baseDose = 처방 기본 단위 · pen = clear(맑은 용액) / nph(혼탁형 NPH)
     dka=고혈당·DKA 징후(즉시 보고·인슐린 보류) · gdm=임신성 당뇨(기준 설명·보류) · peds=소아
     allergy=알코올 접촉 피부염 · refuse=주사 공포·거부 · edu=인슐린 펜 첫 교육 */
  var CASE_MAP = {
    'bst-peds-t1dm-hypo':         { bg: 48,  baseDose: 4,  pen: 'clear', penName: '인슐린 리스프로(맑은 용액)', peds: true,  note: '소아 제1형 당뇨·저혈당 — 혈당 48 mg/dL, 15g 당질·15분 후 재측정·담당 즉시 보고, 인슐린 투여 보류' },
    'bst-elderly-prebreakfast':   { bg: 214, baseDose: 10, pen: 'nph',   penName: '인슐린 NPH(혼탁 용액)',        note: '고령 제2형·식전 고혈당 — 214 mg/dL, 슬라이딩 스케일 +4단위, NPH는 부드럽게 굴려 혼합' },
    'bst-pregnant-gdm':           { bg: 138, baseDose: 6,  pen: 'clear', penName: '인슐린 리스프로(맑은 용액)', pregnant: true, gdm: true, note: '임신 28주·임신성 당뇨 — 식후 2시간 138 mg/dL, 기준(153 mg/dL) 설명·식이·재측정, 인슐린 보류' },
    'bst-postop-hyperglycemia':   { bg: 312, baseDose: 12, pen: 'clear', penName: '인슐린 리스프로(맑은 용액)', dka: true,  note: '수술 후 고혈당 — 312 mg/dL, 쿠스마울 호흡·케톤 냄새, DKA 의심 즉시 보고' },
    'bst-er-dka-young':           { bg: 486, baseDose: 12, pen: 'clear', penName: '인슐린 리스프로(맑은 용액)', dka: true,  note: '응급실 DKA 의심 — 486 mg/dL, 소변 케톤 양성, 즉시 보고·수액·검사 준비' },
    'bst-outpatient-pen-education': { bg: 132, baseDose: 10, pen: 'clear', penName: '인슐린 리스프로(맑은 용액)', edu: true, note: '외래 인슐린 펜 첫 교육 — 바늘은 1회용·매번 교체, 시범 후 환자가 직접 시행하도록 확인' },
    'bst-allergy-latex-alcohol':  { bg: 116, baseDose: 8,  pen: 'clear', penName: '인슐린 리스프로(맑은 용액)', allergy: true, note: '알코올 접촉 피부염 — 비누와 물 세정·대체 소독제 담당 확인·발진 기록·보고' },
    'bst-anxious-refuse':         { bg: 124, baseDose: 8,  pen: 'clear', penName: '인슐린 리스프로(맑은 용액)', refuse: true, note: '주사 공포·불안 — 이유·통증 완화법 설명, 처방 변경은 담당 의사와 상의' },
    'bst-nocturnal-elderly-hypo': { bg: 52,  baseDose: 8,  pen: 'clear', penName: '인슐린 리스프로(맑은 용액)', note: '고령·야간 저혈당 — 52 mg/dL, 의식·삼킴 확인 후 15g 당질·15분 후 재측정·즉시 보고' },
    'bst-dose-calc':              { bg: 128, baseDose: 8,  pen: 'clear', penName: '인슐린 리스프로(맑은 용액)', note: '수치 변형·인슐린 8단위 — 5R·용량 창(다이얼 8단위) 소리 내어 확인' }
  };
  var PRACTICE_CASE = { bg: 232, baseDose: 10, pen: 'clear', penName: '인슐린 리스프로(맑은 용액)', prevSite: 'ru', note: '연습 — 내분비내과 62세 여성, 식전 혈당 232 mg/dL · 인슐린 펜 10단위 + 슬라이딩 스케일(201~250 → +4단위) = 14단위 · 복부 좌측 윤번제(이전: 우측 상복부)' };
  var BG_LEVEL_LABEL = { low: '저혈당(70 mg/dL 미만)', normal: '정상 범위(70~180 mg/dL)', high: '고혈당(180 mg/dL 초과)' };
  var LEVEL_OPTS = [
    ['low', '저혈당 — 70 mg/dL 미만', '70 미만 — 인슐린 금지! 15-15 법칙'],
    ['normal', '정상 범위 — 70~180 mg/dL', '정상 — 처방대로 진행'],
    ['high', '고혈당 — 180 mg/dL 초과', '180 초과 — 슬라이딩 스케일·보고']
  ];
  /* 처방 슬라이딩 스케일 — [혈당 상한, 추가 단위] */
  var SLIDING = [[150, 0], [200, 2], [250, 4], [300, 6], [99999, 8]];
  var PREP_REQ = ['혈당측정기', '혈당 검사지(유효기간 확인)', '채혈기', '일회용 란셋', '알코올 솜', '마른 거즈', '청결 장갑', '인슐린 펜(라벨 확인)', '새 펜 니들', '손상성 폐기물통', '손소독제', '간호기록지'];
  var PREP_TRAPS = [
    ['만료·개봉 방치 검사지', '유효기간이 지났거나 개봉 후 오래 방치된 검사지 — 결과 오류·감염 위험이 있어 유효기간과 개봉 후 사용 기한을 확인합니다 (−2)'],
    ['재사용 펜 니들', '이미 사용한 펜 니들 — 바늘 재사용은 감염·경결·용량 오류를 일으킵니다. 매번 새 펜 니들을 사용합니다 (−2)'],
    ['지용성 연고', '지용성 연고는 혈당측정·인슐린 주입 물품이 아닙니다 — 피부를 미끄럽게 해 채혈·주사 부위를 오염시킵니다 (−2)']
  ];
  /* 카트 위에 담은 물품이 놓이는 자리 (3줄: 4 + 4 + 4 = 12) */
  var PREP_SLOTS = [
    [0.330, 0.255], [0.445, 0.255], [0.560, 0.255], [0.675, 0.255],
    [0.330, 0.470], [0.445, 0.470], [0.560, 0.470], [0.675, 0.470],
    [0.330, 0.680], [0.445, 0.680], [0.560, 0.680], [0.675, 0.680]
  ];
  var ASK_OPTS = [
    ['open', '“성함이 어떻게 되세요?”라고 개방형으로 물어 대상자 성명을 확인한다', '정답 — 개방형 질문'],
    ['closed', '“OOO 님이세요?”라고 폐쇄형으로 물어 확인한다', '함정 −2 (폐쇄형 질문)']
  ];
  var CHECK_ROWS = [
    ['band', '① 처방지와 입원팔찌·등록번호를 대조해 대상자를 확인한다'],
    ['explain', '② 혈당 측정과 인슐린 펜 주입의 목적·절차를 대상자에게 설명한다'],
    ['fasting', '③ 공복 여부·마지막 식사 시간(식전/식후)을 확인한다'],
    ['prevsite', '④ 이전 주사 부위와 부위 순환(윤번제) 계획을 확인한다'],
    ['hypo', '⑤ 식은땀·손 떨림·어지럼 등 저혈당 증상을 사정한다']
  ];
  var REFUSE_OPTS = [
    ['explain', '주사가 필요한 이유와 통증을 줄이는 방법(얇은 니들·측면 채혈·천천히 호흡)을 설명하고 처방 변경 여부는 담당 의사와 상의하도록 안내한다', '정답 — 설명·지지 후 담당 상의'],
    ['force', '환자를 강제로 눌러 주사한다', '함정 −2 (환자 권리·거부)'],
    ['dismiss', '“알아서 하세요”라고 말하고 나간다', '함정 −2 (지지·설명 누락)'],
    ['switch_po', '인슐린을 경구약으로 바꿔 준다', '함정 −2 (처방 변경은 의사)']
  ];
  var FINGER_ROWS = [
    ['inspect', '① 채혈할 손가락(측면)의 피부 상태를 확인한다 (부종·상처·경결·자주 찌른 자리 피함)'],
    ['gloves', '② 청결 장갑을 착용한다'],
    ['alcohol', '③ 알코올 솜으로 채혈 부위를 소독한다'],
    ['dry', '④ 마른 거즈로 완전히 건조시킨다 — 알코올이 완전히 마른 뒤 채혈']
  ];
  var ALLERGY_OPTS = [
    ['alt', '알코올 솜 접촉 피부염 병력 확인 — 비누와 물로 세정하거나 다른 소독제를 담당에게 확인해 사용하고 발진 부위를 기록·보고한다', '정답 — 대체 소독·보고'],
    ['same', '같은 알코올 솜으로 계속 소독한다', '함정 −2 (피부염 악화)'],
    ['rub', '가렵다는 말을 무시하고 문지른다', '함정 −2 (알레르기 사정·보고 누락)'],
    ['antihist', '항히스타민제를 임의로 먹인다', '함정 −2 (처방 없는 투약)']
  ];
  /* 손가락 채혈 부위 핫스팟 — [key, u, v, 이름, 측면 여부] */
  var FINGER_SPOTS = [
    ['idx_center', 0.402, 0.322, '검지 끝 중앙', false],
    ['idx_side',   0.384, 0.482, '검지 측면', true],
    ['mid_center', 0.462, 0.278, '중지 끝 중앙', false],
    ['mid_side',   0.470, 0.455, '중지 측면', true],
    ['ring_center', 0.517, 0.314, '약지 끝 중앙', false],
    ['ring_side',  0.545, 0.487, '약지 측면', true]
  ];
  var GDM_OPTS = [
    ['explain', '임신성 당뇨 기준(식후 2시간 153 mg/dL 이상)과 병원 목표를 설명하고 식이·재측정 계획을 함께 안내한다', '정답 — 기준·목표 설명·재측정'],
    ['reassure', '정상이니 아무것도 신경 쓰지 말라고 한다', '함정 −2 (기준·목표 설명 누락)'],
    ['insulin', '바로 인슐린을 주사한다', '함정 −2 (처방·목표 확인 없이 투약 금지)'],
    ['skip', '혈당 측정은 필요 없다고 한다', '함정 −2 (정기 추적 필요)']
  ];
  var PEN_ROWS = [
    ['r_patient', '① Right patient — 처방지·입원팔찌로 대상자를 다시 확인한다'],
    ['r_drug', '② Right drug — 인슐린 펜 라벨의 약물 이름·종류를 처방과 대조한다'],
    ['r_dose', '③ Right dose — 처방 용량·슬라이딩 스케일 적용 단위를 확인한다'],
    ['r_route', '④ Right route — 피하주사(SC) 인슐린 펜임을 확인한다'],
    ['r_time', '⑤ Right time — 식전/식후 등 처방된 투여 시각을 확인한다'],
    ['exp', '⑥ 유효기간·보관 상태·약액 확인 — 변색·결정·이물이 있거나 유효기간이 지났으면 사용하지 않는다']
  ];
  var MIX_OPTS_NPH = [
    ['roll', '손바닥 사이로 펜을 부드럽게 굴려 충분히 혼합한다 (10회 정도)', '정답 — 부드럽게 굴려 혼합'],
    ['shake', '펜을 세게 흔들어 섞는다', '함정 −2 (거품·단백 변성)'],
    ['none', '혼탁해도 섞지 않고 그대로 사용한다', '함정 −2 (농도 불균일)']
  ];
  var MIX_OPTS_CLEAR = [
    ['clear', '맑은 용액 — 혼합하지 않고 그대로 사용한다', '정답 — 맑은 용액은 혼합 불필요'],
    ['shake', '펜을 세게 흔들어 섞는다', '함정 −2 (거품·기포로 용량 오류)'],
    ['roll', '펜을 굴려 혼합한다', '함정 −2 (맑은 용액은 혼합 불필요)']
  ];
  var EDU_OPTS = [
    ['one', '바늘은 1회용이며 매번 새 바늘로 교체해야 한다고 설명하고 시범 후 환자가 직접 시행하도록 확인한다', '정답 — 1회용·매번 교체·직접 시행'],
    ['week', '“일주일 정도는 쓸 수 있어요”라고 말한다', '함정 −2 (바늘 재사용은 감염·경결)'],
    ['only', '설명만 하고 끝낸다', '함정 −2 (직접 시행 확인 필요)'],
    ['anywhere', '복부 아무 곳이나 찌르라고 한다', '함정 −2 (배꼽 2~5cm 제외·윤번제)']
  ];
  var ANGLE_OPTS = [
    ['90', '피부를 잡아올려 90° 수직으로 천자한다', '정답 — 90° 수직'],
    ['45', '45°로 기울여 천자한다', '마른 사람(피부 얇은 경우)에만 45° — 이 대상자는 90°'],
    ['15', '15°로 얕게 찌른다', '함정 −2 (각도 오류)']
  ];
  var SITE_REGION_OPTS = [
    ['abdomen', '복부 — 이전 주사 부위(우측 복부)와 다른 쪽, 배꼽 2~5cm 제외', '정답 — 복부 윤번제'],
    ['arm', '상완 바깥쪽 — 이번 처방 부위 아님', '함정 −2 (처방 부위 확인)'],
    ['thigh', '허벅지 앞·바깥쪽 — 이번 처방 부위 아님', '함정 −2 (처방 부위 확인)']
  ];
  /* 복부 주사 부위 핫스팟 — 화면 기준(환자 좌측 = 화면 오른쪽) · [key, u, v, 이름, 유효 여부] */
  var SITE_SPOTS = [
    ['lu',   0.625, 0.360, '좌측 상복부 (배꼽에서 5cm 이상)', true],
    ['ll',   0.625, 0.620, '좌측 하복부 (배꼽에서 5cm 이상)', true],
    ['rl',   0.415, 0.615, '우측 하복부 (배꼽에서 5cm 이상)', true],
    ['prev', 0.415, 0.365, '이전 주사 부위 — 우측 상복부', false],
    ['umb',  0.552, 0.545, '배꼽 바로 옆 (2~5cm 이내)', false],
    ['lip',  0.670, 0.490, '경결(딱딱한 혹) 부위', false]
  ];
  var SITE_ROWS = [
    ['inspect', '① 주사 부위 피부를 사정한다 — 경결·멍·출혈·염증 부위는 피한다'],
    ['alcohol', '② 알코올 솜으로 주사 부위를 안쪽에서 바깥쪽으로 소독한다'],
    ['dry', '③ 알코올이 완전히 마른 뒤 주사한다 (젖은 채 주사하면 통증·자극)']
  ];
  var RECORD_RESPS_UI = [
    '저혈당 확인 — 15g 당질 즉시 제공·15분 후 재측정·담당 즉시 보고, 인슐린 투여 보류',
    '고혈당·DKA 의심 — 담당 즉시 보고, 케톤·ABGA·전해질 검사와 수액·인슐린 처방 준비',
    '임신성 당뇨 기준·병원 목표 설명 — 식이·재측정 계획 안내, 인슐린 투여 보류',
    '주사 부위 통증·출혈·발적 없음 — 특이 반응 없음을 확인함',
    '혈당 측정과 인슐린 펜 주입 절차에 협조적으로 응함'
  ];
  /* ── SVG 아이콘 (48×48, 통일 외곽선) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'glucometer': return '<svg viewBox="0 0 48 48"><rect x="8" y="7" width="32" height="34" rx="8" ' + f('#eaf6ff') + o + '/><rect x="13" y="12" width="22" height="14" rx="3" ' + f('#ffffff') + o + '/><path d="M16 19 h4 l2 -4 l3 7 l2 -5 l2 2 h3" fill="none" stroke="#2f79bf" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="17" cy="33" r="3" ' + f('#bfe0f6') + o + '/><circle cx="26" cy="33" r="3" ' + f('#bfe0f6') + o + '/><circle cx="35" cy="33" r="3" ' + f('#bfe0f6') + o + '/></svg>';
      case 'teststrip': return '<svg viewBox="0 0 48 48"><rect x="17" y="6" width="14" height="36" rx="4" ' + f('#ffffff') + o + '/><rect x="19" y="28" width="10" height="9" rx="2" ' + f('#dceefc') + o + '/><path d="M20 36 h8" stroke="#2f79bf" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="15" r="2.2" fill="#d8435f"/><path d="M20 20 h8" stroke="#9fc1de" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'lancetdev': return '<svg viewBox="0 0 48 48"><rect x="15" y="9" width="18" height="30" rx="6" ' + f('#cfe9e4') + o + '/><rect x="19" y="34" width="10" height="7" rx="2" ' + f('#ffffff') + o + '/><path d="M24 9 v-3" stroke="' + OUT + '" stroke-width="2.6" stroke-linecap="round"/><path d="M20 17 h8 M20 22 h8 M20 27 h8" stroke="#3d7f78" stroke-width="2" stroke-linecap="round"/><circle cx="24" cy="10" r="2.2" fill="#ffffff" stroke="' + OUT + '" stroke-width="2"/></svg>';
      case 'lancet': return '<svg viewBox="0 0 48 48"><rect x="20" y="14" width="8" height="28" rx="3" ' + f('#eaf6ff') + o + '/><path d="M24 4 L29 14 H19 Z" ' + f('#ffffff') + o + '/><path d="M20 24 h8 M20 30 h8" stroke="#7fa3c2" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'alcohol': return '<svg viewBox="0 0 48 48"><rect x="7" y="14" width="34" height="20" rx="4" ' + f('#e3f0fb') + o + '/><rect x="13" y="18" width="22" height="12" rx="2" ' + f('#ffffff') + o + '/><path d="M18 24 c3 -4 6 4 9 0 c2 -3 4 2 5 0" fill="none" stroke="#5ea8e8" stroke-width="2" stroke-linecap="round"/><path d="M32 14 v-4 M36 14 v-4" stroke="' + OUT + '" stroke-width="2.2"/></svg>';
      case 'gauze': return '<svg viewBox="0 0 48 48"><rect x="9" y="10" width="30" height="28" rx="4" ' + f('#ffffff') + o + '/><path d="M15 16 h18 M15 22 h18 M15 28 h18 M15 34 h10" stroke="#b9d2e6" stroke-width="1.8"/><path d="M18 10 v28 M28 10 v28" stroke="#dbe8f1" stroke-width="1.6"/></svg>';
      case 'gloves': return '<svg viewBox="0 0 48 48"><path d="M14 30 V17 a3 3 0 0 1 6 0 v5 V13 a3 3 0 0 1 6 0 v9 V12 a3 3 0 0 1 6 0 v12 V19 a3 3 0 0 1 6 0 v11 c0 8 -5 12 -12 12 h-2 c-6 0 -10 -4 -10 -12 z" ' + f('#bfe0f6') + o + '/><path d="M12 30 c-4 -2 -5 -6 -3 -9 l3 -2" fill="none" ' + o + '/></svg>';
      case 'pen': return '<svg viewBox="0 0 48 48"><g transform="rotate(-32 24 24)"><rect x="19" y="10" width="10" height="28" rx="4" ' + f('#eaf6ff') + o + '/><rect x="21" y="22" width="6" height="9" rx="1.6" ' + f('#ffffff') + o + '/><path d="M22 25.5 h4 M22 28 h4" stroke="#5ea8e8" stroke-width="1.6" stroke-linecap="round"/><rect x="20" y="38" width="8" height="5" rx="2" ' + f('#cfe5f8') + o + '/><path d="M24 10 V5" stroke="' + OUT + '" stroke-width="2.6" stroke-linecap="round"/><path d="M17 17 h14" stroke="#2f79bf" stroke-width="2.4" stroke-linecap="round"/></g></svg>';
      case 'penneedle': return '<svg viewBox="0 0 48 48"><rect x="18" y="20" width="12" height="20" rx="3" ' + f('#dceefc') + o + '/><rect x="15" y="15" width="18" height="8" rx="2.5" ' + f('#ffffff') + o + '/><path d="M24 15 V4" stroke="' + OUT + '" stroke-width="2.4" stroke-linecap="round"/><path d="M21 30 h6" stroke="#7fa3c2" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'sharps': return '<svg viewBox="0 0 48 48"><rect x="11" y="14" width="26" height="28" rx="4" ' + f('#ffe1e5') + o + '/><rect x="8" y="10" width="32" height="7" rx="2.5" ' + f('#f7c9d3') + o + '/><path d="M24 21 v8 M20 25 h8" stroke="#d8435f" stroke-width="2.8" stroke-linecap="round"/><path d="M18 34 h12" stroke="#d8435f" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="17" y="18" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="23" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 18 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'expstrip': return '<svg viewBox="0 0 48 48"><rect x="17" y="6" width="14" height="36" rx="4" ' + f('#ffe9ee') + o + '/><circle cx="24" cy="15" r="2.2" fill="#d8435f"/><path d="M20 24 h8 M20 29 h8" stroke="#c58a99" stroke-width="1.8" stroke-linecap="round"/><path d="M9 9 L39 39" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'reuseneedle': return '<svg viewBox="0 0 48 48"><rect x="18" y="20" width="12" height="20" rx="3" ' + f('#ffe9ee') + o + '/><rect x="15" y="15" width="18" height="8" rx="2.5" ' + f('#ffffff') + o + '/><path d="M24 15 V4" stroke="' + OUT + '" stroke-width="2.4" stroke-linecap="round"/><path d="M9 9 L39 39" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'ointment': return '<svg viewBox="0 0 48 48"><rect x="12" y="18" width="24" height="22" rx="5" ' + f('#fff3dc') + o + '/><rect x="16" y="12" width="16" height="7" rx="2.5" ' + f('#ffffff') + o + '/><path d="M18 27 h12 M18 32 h8" stroke="#c9a15e" stroke-width="2.2" stroke-linecap="round"/><path d="M9 9 L39 39" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    var n = String(name || '');
    if (/만료|개봉/.test(n)) return 'expstrip';
    if (/재사용/.test(n)) return 'reuseneedle';
    if (/연고/.test(n)) return 'ointment';
    if (/혈당측정기/.test(n)) return 'glucometer';
    if (/검사지/.test(n)) return 'teststrip';
    if (/채혈기/.test(n)) return 'lancetdev';
    if (/란셋/.test(n)) return 'lancet';
    if (/알코올/.test(n)) return 'alcohol';
    if (/거즈/.test(n)) return 'gauze';
    if (/장갑/.test(n)) return 'gloves';
    if (/인슐린\s*펜/.test(n)) return 'pen';
    if (/펜\s*니들|주사바늘/.test(n)) return 'penneedle';
    if (/손상성/.test(n)) return 'sharps';
    if (/손소독/.test(n)) return 'gelbottle';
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
    var p = { name: '김OO', sex: '여', age: 62, regNo: '20261224', birth: '1964-05-14', room: '내분비내과', dx: '제2형 당뇨병', cc: '식전 혈당 측정 후 인슐린 펜 주사를 맞으러 왔어요' };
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
    if (boot && boot.osceCase && boot.osceCase.label) { if (!p.room) p.room = ''; }
    if (boot && boot.osceCase && boot.osceCase.ward) p.room = boot.osceCase.ward;
    if (!p.birth) p.birth = (2026 - p.age) + '-05-14';
    return p;
  }
  function rxSummary() {
    var t = S; if (!t) return '';
    var ord = ''; try { ord = String((t.emr && t.emr.order) || '').trim(); } catch (e) {}
    if (!ord) ord = '혈당측정(BST) 및 인슐린 펜 피하주사 — 식전 혈당 확인 후 처방 단위 투여';
    return ord;
  }
  function secText(v) { v = Math.max(0, Number(v) || 0); return (Math.floor(v * 10) / 10).toFixed(1); }
  function hhmmNow() { var d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function bgLevelOf(bg) { bg = Number(bg) || 0; return bg < 70 ? 'low' : (bg > 180 ? 'high' : 'normal'); }
  function slidingOf(bg) {
    bg = Number(bg) || 0;
    for (var i = 0; i < SLIDING.length; i++) if (bg <= SLIDING[i][0]) return SLIDING[i][1];
    return 8;
  }
  function penShort(name) {
    name = String(name || '');
    if (/NPH/.test(name)) return 'NPH';
    if (/리스프로/.test(name)) return '리스프로';
    return name.split('(')[0] || '인슐린';
  }
  function heldLabel() { return HYG_LABEL[S && S.heldReason] || '보류'; }
  function buildItems() {
    var list = [];
    PREP_REQ.forEach(function (n) { list.push({ i: list.length, name: n, ok: true, icon: kindOf(n), grp: 'req', err: '' }); });
    PREP_TRAPS.forEach(function (x) { list.push({ i: list.length, name: x[0], ok: false, icon: kindOf(x[0]), grp: 'trap', err: x[1] }); });
    return list;
  }
  function nine(x) { return [x, x, x, x, x, x, x, x, x]; }
  function newHyg() { return { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] }; }
  function newCheck() { return { ask: '', askOk: false, rows: { band: false, explain: false, fasting: false, prevsite: false, hypo: false }, ev: '', evOk: false }; }
  function newFinger() { return { rows: { inspect: false, gloves: false, alcohol: false, dry: false }, ev: '', evOk: false, site: '', siteOk: false, wetPen: false }; }
  function newLance() { return { lancet: false, wipe: false, apply: false, read: false, firstDrop: false, squeeze: false }; }
  function newInterp() { return { pick: '', ok: false, rows: {}, ev: '', evOk: false, lowInsulin: false, dkaRandom: false, highIgnore: false }; }
  function newPen() { return { rows: { r_patient: false, r_drug: false, r_dose: false, r_route: false, r_time: false, exp: false }, mix: '', mixOk: false, ev: '', evOk: false }; }
  function newPrime() { return { needle: false, dial: 0, primed: false, drop: false, skipPen: false }; }
  function newSite() { return { region: '', regionOk: false, spot: '', spotOk: false, rows: { inspect: false, alcohol: false, dry: false } }; }
  function newInject() { return { pinch: false, angle: '', angleOk: false, insert: false, press: false, holdRun: false, holdDone: false, holdStartAt: 0, holdRemain: 10.0, holdDur: 10.0, pull: false, earlyPen: false }; }
  function newFinish() { return { rows: {}, recap: false, trash: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }
  function mixOpts() { return (S && S.penType === 'nph') ? MIX_OPTS_NPH : MIX_OPTS_CLEAR; }
  function interpRows() {
    if (!S) return [];
    var bg = S.bg;
    if (S.bgLevel === 'low') return [
      ['sugar', '① 의식·삼킴을 확인하고 15g 당질(포도당·주스·설탕물 등)을 즉시 제공한다'],
      ['recheck', '② 15분 후 혈당을 재측정한다 (15-15 법칙 — 여전히 70 미만이면 반복)'],
      ['report', '③ 저혈당(70 mg/dL 미만)을 담당 의료진에게 즉시 보고한다'],
      ['hold', '④ 인슐린 투여를 보류한다 — 저혈당에서는 인슐린을 투여하지 않는다']
    ];
    if (S.bgLevel === 'high' && S.dka) return [
      ['report', '① 고혈당(' + bg + ' mg/dL)과 케톤 냄새·쿠스마울 호흡 등 DKA 징후 — 담당 의료진에게 즉시 보고한다'],
      ['labs', '② 혈액·소변 케톤, ABGA, 전해질 검사를 준비하고 수액·인슐린 처방을 확인한다'],
      ['hold', '③ 인슐린 펜 단독 투여는 보류하고 처방·검사 결과를 기다린다'],
      ['assess', '④ 탈수·의식·호흡 상태를 계속 사정하며 대상자를 안정시킨다']
    ];
    if (S.bgLevel === 'high') return [
      ['report', '① 고혈당(180 mg/dL 초과)을 담당 의료진에게 보고하고 처방을 확인한다'],
      ['sliding', '② 처방 슬라이딩 스케일 적용 — ' + bg + ' mg/dL → 기본 ' + S.baseDose + '단위 + ' + S.slidingExtra + '단위 = 총 ' + S.dose + '단위'],
      ['assess', '③ 탈수·다뇨·다갈·의식 변화 등 이상 징후를 사정하고 수분 섭취를 돕는다'],
      ['meal', '④ 식사 시간과 인슐린 투여 시각을 확인하고 투약 후 혈당 재측정 계획을 세운다']
    ];
    var rows = [['normal', '① 정상 범위(70~180 mg/dL) — 특이 소견 없음을 대상자에게 설명한다']];
    if (S.gdm) rows.push(['gdm', '② 임신성 당뇨 기준·병원 목표와 식이·재측정 계획을 설명하고 담당에게 보고한다']);
    else rows.push(['meal', '② 식사 시간과 처방된 인슐린 투여 시각을 확인한다']);
    return rows;
  }
  function interpRowsAllOn() {
    var rows = interpRows();
    if (!S || !rows.length) return false;
    for (var i = 0; i < rows.length; i++) if (!S.interp.rows[rows[i][0]]) return false;
    return true;
  }
  function finRows() {
    if (!S) return [];
    if (S.held) return [
      ['lancet', '① 사용한 채혈침·란셋을 손상성 폐기물통에 즉시 폐기한다 (리캡 금지)'],
      ['educ', '② 저혈당·고혈당 증상(식은땀·손 떨림·어지럼) 시 즉시 알리도록 교육하고 15g 당질·15분 후 재측정 규칙을 설명한다'],
      ['site', '③ 채혈 부위 출혈·반응을 확인하고 마른 거즈로 가볍게 눌러 지혈한다'],
      ['tidy', '④ 사용한 물품을 정리하고 폐기물을 분리한다']
    ];
    return [
      ['lancet', '① 사용한 채혈침·란셋을 손상성 폐기물통에 즉시 폐기한다 (리캡 금지)'],
      ['needle', '② 펜 니들을 안전하게 분리해 손상성 폐기물통에 즉시 폐기한다 (리캡·재사용 금지)'],
      ['site', '③ 주사 부위 출혈·반응을 확인하고 마른 거즈로 가볍게 눌러 지혈한다'],
      ['educ', '④ 저혈당 증상(식은땀·손 떨림·어지럼) 시 즉시 알리도록 교육하고 15g 당질·15분 후 재측정을 설명한다'],
      ['tidy', '⑤ 사용한 물품을 정리하고 폐기물을 분리한다']
    ];
  }
  function recordChecks() {
    var head = '물과 비누로 손위생(6단계)을 시행하고, 개방형 질문으로 성함을 물어 입원팔찌·등록번호를 처방지와 대조해 확인했다';
    var c2 = '혈당 측정·인슐린 펜 주입의 목적과 절차를 설명하고 공복·식사 시간, 이전 주사 부위, 저혈당 증상을 사정했다';
    var c3 = '청결 장갑을 착용하고 손가락 측면을 알코올 솜으로 소독·완전 건조해 채혈했으며 첫 방울은 닦고 두 번째 방울로 혈당 ' + S.bg + ' mg/dL를 판독했다';
    if (S.held) {
      var reason = S.heldReason === 'low'
        ? '저혈당(' + S.bg + ' mg/dL < 70) 확인 — 15g 당질 즉시 제공·15분 후 재측정·담당 즉시 보고, 인슐린 투여 보류'
        : (S.heldReason === 'dka'
          ? '고혈당(' + S.bg + ' mg/dL)과 DKA 징후 확인 — 담당 즉시 보고, 케톤·ABGA·전해질 검사와 수액·인슐린 처방 준비, 펜 단독 투여 보류'
          : '임신성 당뇨 기준(식후 2시간 153 mg/dL)과 병원 목표를 설명하고 식이·재측정 계획 안내, 인슐린 투여 보류');
      return [head, c2, c3, reason,
        '사용한 채혈침·란셋을 손상성 폐기물통에 즉시 폐기하고 마무리 손위생(6단계)을 시행했다',
        '대상자에게 저혈당·고혈당 증상 시 즉시 알리도록 교육하고 채혈 부위 출혈·반응을 확인했다',
        '혈당 수치·식사 연관·보류 사유·대상자 반응을 간호기록지에 기록했다'];
    }
    return [head, c2, c3,
      '혈당 수치를 정상 범위(70~180 mg/dL)와 비교해 해석하고 이상 시 담당에게 보고·처방에 따라 대응했다' + (S.bgLevel === 'high' ? ' (슬라이딩 스케일 +' + S.slidingExtra + '단위 적용)' : ''),
      '인슐린 펜 5R(대상자·약물·용량·경로·시간)와 유효기간·보관 상태·약액(' + (S.penType === 'nph' ? '혼탁형 NPH — 부드럽게 굴려 혼합' : '맑은 용액') + ')을 확인했다',
      '새 펜 니들을 체결하고 2단위 프라이밍(공기 빼기)으로 바늘 끝 물방울을 확인한 뒤 ' + S.dose + '단위로 다이얼을 맞췄다',
      '이전 주사 부위(우측 복부)와 겹치지 않게 윤번제로 복부(배꼽 2~5cm 제외)를 선택하고 알코올 소독·완전 건조 후 90° 수직 천자로 주입 버튼을 끝까지 눌러 10초 유지한 뒤 바늘을 뽑았다',
      '사용한 채혈침·펜 니들을 리캡 없이 손상성 폐기물통에 즉시 폐기하고 마무리 손위생(6단계)을 시행했다',
      '저혈당 증상 시 즉시 알리도록 교육하고 주사 부위 출혈·반응을 확인한 뒤 간호기록지에 기록했다'];
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '이OO(여/62). 내분비내과 입원 중 “식전 혈당 측정 후 인슐린 펜 주사 맞으러 왔어요”라고 함. 처방 혈당측정(BST) 및 인슐린 펜 10단위 피하주사 — 5R·대상자 확인 후 채혈·투약하고 저혈당/고혈당 시 보고하세요.';
    var pt = parsePatient(rxText, boot);
    var caseId = '';
    try { caseId = String((boot && boot.osceCase && boot.osceCase.id) || '').split('|')[0]; } catch (e) {}
    if (caseId && !CASE_MAP[caseId]) {
      /* build의 caseId는 순수 oc.id — osceCase.id가 이미 caseId인 경우 그대로 사용 */
    }
    var emr = (boot && boot.osceCase && boot.osceCase.emr) || null;
    var cs = CASE_MAP[caseId] || PRACTICE_CASE;
    var age = Number(pt.age) || 62;
    var peds = !!cs.peds || age < 14;
    var baseDose = cs.baseDose;
    if (!caseId) { var dm = /(\d+)\s*단위/.exec(rxText); if (dm) baseDose = Number(dm[1]); }
    var bg = Number(cs.bg) || 100;
    var level = bgLevelOf(bg);
    var slidingExtra = (level === 'high' && !cs.dka) ? slidingOf(bg) : 0;
    var dose = (level === 'high' && !cs.dka) ? (baseDose + slidingExtra) : baseDose;
    var heldReason = level === 'low' ? 'low' : (cs.dka ? 'dka' : (cs.gdm ? 'gdm' : ''));
    var st = {
      id: 22, name: '22 혈당측정(BST) & 인슐린 펜', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 600, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }), stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; }),
      patient: pt, rxText: rxText, emr: emr, caseId: caseId, caseNote: cs.note,
      bg: bg, bgLevel: level, baseDose: baseDose, slidingExtra: slidingExtra, dose: dose,
      held: !!heldReason, heldReason: heldReason,
      penType: cs.pen || 'clear', penName: cs.penName || '인슐린 리스프로(맑은 용액)',
      prevSite: cs.prevSite || 'ru',
      peds: peds, pregnant: !!cs.pregnant, allergy: !!cs.allergy, refuse: !!cs.refuse, dka: !!cs.dka, gdm: !!cs.gdm, edu: !!cs.edu,
      times: { start: hhmmNow(), measured: '', reported: '' },
      items: buildItems(), prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false,
      hygList: { main: newHyg(), fin: newHyg() },
      check: newCheck(), finger: newFinger(), lance: newLance(), interp: newInterp(), pen: newPen(), prime: newPrime(), site: newSite(), inject: newInject(), finish: newFinish(), record: newRecord(),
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
    var d = document.createElement('div'); d.className = 'bst-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.bst-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (일러스트 + 손가락·복부 도식 SVG)
     ═══════════════════════════════════════════════════════════════ */
  function bstimg(href, x, y, w, h, fit) {
    return '<image href="assets/bst/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"' + (fit ? ' preserveAspectRatio="xMidYMid meet"' : ' preserveAspectRatio="none"') + '/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function bstSceneImg(file) {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + bstimg(file, 0, 0, 990, 605);
  }
  function svgDefs() { return ''; }
  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }
  function suppliesScene() { return bstSceneImg('bst_supplies.webp'); }
  function lancingScene() { return bstSceneImg('bst_lancing.webp'); }
  function primeScene() { return bstSceneImg('bst_pen_prime.webp'); }
  function injectScene() { return bstSceneImg('bst_pen_inject.webp'); }

  function handScene() {
    var o = 'stroke="' + OUT + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>';
    h += '<path d="M396 605 C402 560 420 540 450 520 L540 520 C570 540 588 560 594 605 Z" fill="#f8d7c2" ' + o + '/>';
    h += '<rect x="540" y="210" width="48" height="190" rx="24" fill="#f8d7c2" ' + o + '/>';
    h += '<rect x="486" y="160" width="52" height="240" rx="26" fill="#f8d7c2" ' + o + '/>';
    h += '<rect x="430" y="140" width="54" height="260" rx="27" fill="#f8d7c2" ' + o + '/>';
    h += '<rect x="372" y="170" width="52" height="230" rx="26" fill="#f8d7c2" ' + o + '/>';
    h += '<path d="M380 470 C350 438 312 400 282 370 C262 350 272 322 296 330 C324 340 362 374 394 412 Z" fill="#f8d7c2" ' + o + '/>';
    h += '<rect x="355" y="330" width="270" height="250" rx="80" fill="#f8d7c2" ' + o + '/>';
    h += '<ellipse cx="398" cy="200" rx="13" ry="17" fill="#ffe9df" stroke="#e3a98f" stroke-width="2"/>';
    h += '<ellipse cx="457" cy="172" rx="13" ry="17" fill="#ffe9df" stroke="#e3a98f" stroke-width="2"/>';
    h += '<ellipse cx="512" cy="192" rx="13" ry="17" fill="#ffe9df" stroke="#e3a98f" stroke-width="2"/>';
    h += '<ellipse cx="564" cy="240" rx="11" ry="15" fill="#ffe9df" stroke="#e3a98f" stroke-width="2"/>';
    h += '<path d="M406 328 C432 350 472 360 512 352" fill="none" stroke="#ecb59d" stroke-width="3" opacity=".7"/>';
    h += '<text x="666" y="420" font-size="15" font-weight="800" fill="#0d6b64">측면 = 채혈 부위 ✓</text>';
    h += '<text x="666" y="448" font-size="15" font-weight="800" fill="#a02a43">끝 중앙 = 피함 ✗</text>';
    h += '<path d="M660 405 L640 360 M660 438 L620 380" stroke="#7fa3c2" stroke-width="2.4" stroke-dasharray="5 5" stroke-linecap="round"/>';
    return h;
  }

  function abdomenScene() {
    var o = 'stroke="' + OUT + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>';
    h += '<path d="M300 20 C330 120 320 260 288 420 C275 500 280 570 300 605 L690 605 C710 570 715 500 702 420 C670 260 660 120 690 20 Z" fill="#f8d7c2" ' + o + '/>';
    h += '<path d="M292 566 C400 592 590 592 698 566 L694 605 L296 605 Z" fill="#dcebf5" ' + o + '/>';
    h += '<path d="M380 110 C410 170 420 230 414 268 M610 110 C580 170 570 230 576 268" fill="none" stroke="#ecb9a2" stroke-width="3" opacity=".65"/>';
    h += '<path d="M495 96 V 196" stroke="#ecb9a2" stroke-width="3" opacity=".65"/>';
    h += '<circle cx="495" cy="300" r="92" fill="rgba(216,67,95,.08)" stroke="#d8435f" stroke-width="3" stroke-dasharray="8 8"/>';
    h += '<text x="518" y="452" font-size="14" font-weight="800" fill="#a02a43">배꼽 2~5cm 제외</text>';
    h += '<ellipse cx="495" cy="300" rx="13" ry="16" fill="#e6b49c" stroke="#c98a74" stroke-width="2.5"/>';
    h += '<circle cx="411" cy="221" r="21" fill="rgba(120,90,180,.10)" stroke="#6b5bb3" stroke-width="2.5" stroke-dasharray="5 4"/>';
    h += '<text x="438" y="174" font-size="14" font-weight="800" fill="#5b4a9e">이전 주사 부위</text>';
    h += '<ellipse cx="663" cy="296" rx="24" ry="18" fill="#eec3ae" stroke="#c98a74" stroke-width="2"/>';
    h += '<text x="630" y="342" font-size="13" font-weight="800" fill="#8a5a36">경결(혹)</text>';
    h += '<rect x="40" y="52" width="158" height="44" rx="12" fill="#ffffff" stroke="#c9dbe9" stroke-width="2"/>';
    h += '<text x="119" y="80" text-anchor="middle" font-size="18" font-weight="800" fill="#17364d">환자 우측</text>';
    h += '<rect x="792" y="52" width="158" height="44" rx="12" fill="#ffffff" stroke="#c9dbe9" stroke-width="2"/>';
    h += '<text x="871" y="80" text-anchor="middle" font-size="18" font-weight="800" fill="#17364d">환자 좌측</text>';
    h += '<text x="520" y="586" font-size="14" font-weight="800" fill="#17364d">복부 피하주사 — 배꼽에서 5cm 이상 · 윤번제</text>';
    return h;
  }
  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    var HOME_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg>';
    var CHART_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg>';
    return '<div class="bst-root" id="bst-root">' +
      '<header class="bst-top">' +
        '<button type="button" class="bst-home" data-act="bst-home" aria-label="술기 목록으로">' + HOME_IC + '</button>' +
        '<div class="bst-ttl"><small>확장 임상 술기 22 · 혈당측정(BST) &amp; 인슐린 펜</small><b>혈당측정(BST) &amp; 인슐린 펜 · 측면 채혈 · 2단위 프라이밍 · 10초 유지</b></div>' +
        '<div class="bst-hudsp"></div>' +
        '<div class="bst-hudright">' +
          '<button type="button" class="bst-pill" id="bst-hyg-soap" data-act="bst-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="bst-pill" id="bst-hyg-gel" data-act="bst-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="bst-clock">⏱ <span id="bst-elapsed">00:00</span><em>/ 10:00</em></div>' +
          '<div class="bst-score" id="bst-score">100<small>점</small><em id="bst-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="bst-chartbtn" data-act="bst-emr" aria-label="EMR 전자 의무기록 열기">' + CHART_IC + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="bst-stepbar"><b id="bst-steplabel">1/11 물품 준비</b><button type="button" class="bst-rxchip" id="bst-rxchip" aria-label="현재 처방"></button><div class="bst-prog" id="bst-prog"></div></div>' +
      '<div class="bst-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="bst-inst-tx"></p><div class="bst-ctawrap" id="bst-cta"></div></div>' +
      '<div class="bst-body">' +
        '<main class="bst-stage" id="bst-stage">' +
          '<div class="bst-frame" id="bst-frame">' +
            '<svg class="bst-svg" id="bst-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="bst-ov" id="bst-ov"></div>' +
          '</div>' +
          '<div class="bst-toasts" id="bst-toasts"></div>' +
        '</main>' +
        '<aside class="bst-tray" id="bst-tray">' +
          '<div class="bst-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="bst-traytitle">필요한 물품</span></b><small id="bst-traysub">눌러서 선택하세요 (함정 주의)</small></div>' +
          '<div class="bst-tray-list" id="bst-tray-list"></div>' +
          '<div class="bst-tray-ind" id="bst-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="bst-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--bst-vh', h + 'px');
      M.root.style.setProperty('--bst-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#bst-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#bst-elapsed'), score: host.querySelector('#bst-score'), delta: host.querySelector('#bst-delta'),
      hygSoap: host.querySelector('#bst-hyg-soap'), hygGel: host.querySelector('#bst-hyg-gel'),
      steplabel: host.querySelector('#bst-steplabel'), prog: host.querySelector('#bst-prog'), instTx: host.querySelector('#bst-inst-tx'),
      stage: host.querySelector('#bst-stage'), frame: host.querySelector('#bst-frame'), svg: host.querySelector('#bst-svg'), ov: host.querySelector('#bst-ov'),
      cta: host.querySelector('#bst-cta'), toasts: host.querySelector('#bst-toasts'), tray: host.querySelector('#bst-tray'), trayList: host.querySelector('#bst-tray-list'),
      trayInd: host.querySelector('#bst-tray-ind'), trayTitle: host.querySelector('#bst-traytitle'), traySub: host.querySelector('#bst-traysub'), fx: host.querySelector('#bst-fx'),
      rxchip: host.querySelector('#bst-rxchip')
    };
    if (isFloatingBarEnv()) M.root.classList.add('bst-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '22bst|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__BSTSIM_SESSION && window.__BSTSIM_SESSION.key === sessionKey && window.__BSTSIM_SESSION.S && !window.__BSTSIM_SESSION.S.done) {
      S = window.__BSTSIM_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(22);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__BSTSIM_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    try { ['bst_supplies.webp', 'bst_lancing.webp', 'bst_pen_prime.webp', 'bst_pen_inject.webp'].forEach(function (f) { var im = new Image(); im.src = 'assets/bst/' + f; }); } catch (ePre) {}
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-bstsim', '1');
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
    document.documentElement.removeAttribute('data-bstsim');
    M = null;
    if (!keepSession) { window.__BSTSIM_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ bstsimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__BSTSIM_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-bstsim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('bst-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    M.root.style.setProperty('--bst-fw', w + 'px');
    M.root.style.setProperty('--bst-fl', fl + 'px');
    M.root.style.setProperty('--bst-ft', ft + 'px');
    M.root.style.setProperty('--bst-fh', h + 'px');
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
    paintHud(); paintStepbar(); paintInst(); paintTray(); layoutFrame(); paintScene(); paintOverlay(); paintCta(); updateLive(); syncModals();
  }
  function hygNeedAt() {
    var id = curStep().id;
    if (id === 'check') return S.hygList.main.count > 0 ? '' : 'main';
    if (id === 'finish') return S.hygList.fin.count > 0 ? '' : 'fin';
    return '';
  }
  function hygDoneAt() {
    var id = curStep().id;
    if (id === 'check') return S.hygList.main.count > 0;
    if (id === 'finish') return S.hygList.fin.count > 0;
    return false;
  }
  function paintHud() {
    if (!M) return;
    var sc = M.refs.score;
    sc.className = 'bst-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="bst-delta"></em>';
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
    var rc = M.refs.rxchip || document.getElementById('bst-rxchip');
    if (rc && S) {
      rc.innerHTML = '처방 · <i class="tp tp-tab">BST</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
      rc.setAttribute('data-mode', 'bst');
    }
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') {
      var okN = S.items.filter(function (x) { return x.ok; }).length;
      return '처방을 확인하고 필요 물품 ' + okN + '개를 카트에 담으세요 — 만료·개봉 방치 검사지·재사용 펜 니들·지용성 연고는 함정 −2!';
    }
    if (step === 'check') {
      var c = S.check;
      if (S.hygList.main.count < 1) return '① 물과 비누로 손위생(6단계)을 먼저 시행하세요 — 상단 [물과 비누] 버튼 (누락 −2!).';
      if (!c.askOk) return c.ask === 'closed' ? '폐쇄형 질문은 대상자 확인 오류를 부릅니다 — 개방형 질문으로 다시 확인하세요 (−2).' : '② “성함이 어떻게 되세요?”라고 개방형 질문으로 대상자 성명을 확인하세요.';
      if (S.refuse && !c.evOk) return '대상자가 “주사 안 맞고 약으로 안 되나요?”라고 말합니다 — 불안·거부에 알맞게 응대하세요.';
      var missC = CHECK_ROWS.filter(function (r) { return !c.rows[r[0]]; });
      if (missC.length) return '대상자 확인·설명·사정 ' + (CHECK_ROWS.length - missC.length) + '/' + CHECK_ROWS.length + ' — ' + missC[0][1].replace(/^[①②③④⑤]\s*/, '');
      return '손위생·대상자 확인·설명·사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'finger') {
      var f = S.finger;
      if (S.allergy && !f.evOk) return f.ev ? '알레르기 병력 대응이 올바르지 않습니다 — 다시 선택하세요 (−2).' : '알코올 솜 접촉 피부염 병력이 확인됩니다 — 알맞은 대응을 선택하세요.';
      var missF = FINGER_ROWS.filter(function (r) { return !f.rows[r[0]]; });
      if (missF.length) return '손가락 소독·건조 ' + (FINGER_ROWS.length - missF.length) + '/' + FINGER_ROWS.length + ' — ' + missF[0][1].replace(/^[①②③④]\s*/, '');
      if (!f.siteOk) return f.site ? '채혈 부위가 올바르지 않습니다 — 손가락 끝 중앙이 아닌 측면을 고르세요 (−2).' : '손가락 그림에서 채혈 부위를 고르세요 — 끝 중앙이 아닌 측면! (중앙 −2)';
      return '손가락 소독·완전 건조·측면 선택 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'lancing') {
      var l = S.lance;
      if (!l.lancet) return '① 채혈침으로 손가락 측면을 천자하세요 (측면 유지).';
      if (!l.wipe) return '② 첫 번째 혈액 방울은 마른 거즈로 닦아냅니다 (첫 방울 측정 −2!).';
      if (!l.apply) return '③ 두 번째 혈액 방울을 검사지에 흡입시킵니다 (쥐어짜기 −2!).';
      if (!l.read) return '④ 혈당측정기에 판독된 수치를 확인하세요 — [혈당 판독] 버튼.';
      return '혈당 판독 완료 — ' + S.bg + ' mg/dL! [측정 완료 →]를 누르세요.';
    }
    if (step === 'interpret') {
      var it = S.interp;
      if (!it.ok) return it.pick ? '혈당 수치 해석이 올바르지 않습니다 — 기준(저혈당 <70 · 정상 70~180 · 고혈당 >180)을 다시 확인하세요 (−2).' : '혈당 ' + S.bg + ' mg/dL — 저혈당·정상·고혈당 중 올바른 해석을 고르세요.';
      if (S.gdm && !it.evOk) return '임신성 당뇨 기준·목표 설명이 필요합니다 — 알맞은 설명을 고르세요 (−2).';
      var rows = interpRows();
      var missI = rows.filter(function (r) { return !it.rows[r[0]]; });
      if (missI.length) return '분기 대응 ' + (rows.length - missI.length) + '/' + rows.length + ' — ' + missI[0][1].replace(/^[①②③④]\s*/, '');
      return '혈당 해석·분기 대응 완료 — [대응 완료 →]를 누르세요.';
    }
    if (step === 'pen') {
      if (S.held) return heldInstruction();
      var pn = S.pen;
      var missP = PEN_ROWS.filter(function (r) { return !pn.rows[r[0]]; });
      if (missP.length) return '인슐린 펜 확인 ' + (PEN_ROWS.length - missP.length) + '/' + PEN_ROWS.length + ' — ' + missP[0][1].replace(/^[①②③④⑤⑥]\s*/, '');
      if (S.edu && !pn.evOk) return '환자가 “바늘을 계속 쓸 수 있나요?”라고 묻습니다 — 알맞게 설명하세요.';
      if (!pn.mixOk) return (S.penType === 'nph' ? '혼탁형(NPH) — 부드럽게 굴려 혼합하세요 (세게 흔들기 −2!).' : '맑은 용액 — 혼합하지 않고 그대로 사용합니다 (세게 흔들기 −2!).');
      return '인슐린 펜 5R·유효기간·약액 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'prime') {
      if (S.held) return heldInstruction();
      var pr = S.prime;
      if (!pr.needle) return '① 새 펜 니들을 체결하세요 (외캡·내캡 제거 — 1회용).';
      if (!pr.primed) return '② 다이얼을 2단위로 맞추고 주입 버튼을 눌러 프라이밍(공기 빼기)하세요 (생략 −2!).';
      if (pr.dial !== S.dose) return '③ 다이얼을 처방 단위 ' + S.dose + '단위로 맞추세요 (현재 ' + pr.dial + '단위 · 오설정 −2!).';
      return '프라이밍 2단위·용량 ' + S.dose + '단위 설정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'site') {
      if (S.held) return heldInstruction();
      var st = S.site;
      if (!st.regionOk) return st.region ? '주사 부위 선택이 올바르지 않습니다 — 이번 처방은 복부 피하주사입니다 (−2).' : '① 주사 부위(복부 — 이전 우측 복부와 다른 쪽)를 고르세요.';
      if (!st.spotOk) return st.spot ? '주사 지점이 올바르지 않습니다 — 배꼽 2~5cm 이내·경결·이전 부위는 피합니다 (−2).' : '② 복부 그림에서 주사 지점을 고르세요 — 배꼽 2~5cm 제외·경결·이전 부위 −2!';
      var missS = SITE_ROWS.filter(function (r) { return !st.rows[r[0]]; });
      if (missS.length) return '주사 부위 준비 ' + (SITE_ROWS.length - missS.length) + '/' + SITE_ROWS.length + ' — ' + missS[0][1].replace(/^[①②③]\s*/, '');
      return '주사 부위 선택·소독·건조 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'inject') {
      if (S.held) return heldInstruction();
      var j = S.inject;
      if (!j.pinch) return '① 피부를 잡아올리세요 — 피부 주름 잡기 (필요 시).';
      if (!j.angleOk) return j.angle ? '주사 각도가 올바르지 않습니다 — 피부를 잡아올려 90° 수직으로 천자합니다 (−2).' : '② 주사 각도를 고르세요 — 90° 수직 (마른 사람만 45°).';
      if (!j.insert) return '③ 90° 수직으로 천자하세요.';
      if (!j.press) return '④ 주입 버튼을 끝까지 누르세요 — 10초 유지가 시작됩니다.';
      if (j.holdRun) return '💉 주입 후 10초 유지 중… ' + Math.max(0, j.holdRemain).toFixed(1) + '초 남음 — 바늘을 꽂은 채 유지하세요!';
      if (!j.holdDone) return '10초 유지를 완료해야 바늘을 뺄 수 있습니다 (조기 발거 −2!).';
      if (!j.pull) return '⑤ 10초 유지 완료 — 바늘을 뽑고 마른 거즈로 가볍게 누르세요.';
      return '90° 주입·10초 유지 완료 — [주입 완료 →]를 누르세요.';
    }
    if (step === 'finish') {
      var fr = finRows();
      var missF2 = fr.filter(function (r) { return !S.finish.rows[r[0]]; });
      if (missF2.length) return '폐기·교육 ' + (fr.length - missF2.length) + '/' + fr.length + ' — ' + missF2[0][1].replace(/^[①②③④⑤]\s*/, '');
      if (S.hygList.fin.count < 1) return '마무리 손위생 — [물과 비누로 손위생(6단계)]을 시행하세요 (누락 −2!).';
      return '폐기·마무리 손위생·저혈당 교육 완료 — [간호 완료 →]를 누르세요.';
    }
    if (step === 'recordstep') return '간호기록지에 주호소(c.c)·혈당 수치/식사 연관·인슐린 종류/단위·주사 부위·프라이밍/10초 유지·이상 반응·대상자 반응을 기록하세요.';
    return '';
  }
  function heldInstruction() {
    if (S.heldReason === 'low') return '저혈당 대응 완료 — 인슐린 투여 보류 상태입니다. [보류 확인 →]를 눌러 다음으로 진행하세요.';
    if (S.heldReason === 'dka') return 'DKA 의심 — 즉시 보고·처방 대기 상태입니다. 인슐린 펜 단독 투여는 보류합니다. [보류 확인 →]';
    return '임신성 당뇨 기준·목표 확인 후 재측정 상태입니다. 인슐린 투여는 보류합니다. [보류 확인 →]';
  }
  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="bst-cd-in"><span class="bst-cd-ring"><i id="bst-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="bst-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="bst-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('bst-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('bst-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }
  function instRefresh() { if (M && S && !S.complete) M.refs.instTx.textContent = curInstruction(); }
  /* ═══════════════════════════════════════════════════════════════
     단계별 카드 · 오버레이
     ═══════════════════════════════════════════════════════════════ */
  function lrow(act, k, on, text) {
    return '<button type="button" class="bst-lrow' + (on ? ' on' : '') + '" data-act="' + act + '" data-k="' + k + '"><span>' + (on ? '✓ ' : '') + esc(text) + '</span></button>';
  }
  function srow(act, k, on, text) {
    return '<div class="bst-lrow' + (on ? ' on' : '') + '"><span>' + (on ? '✓ ' : '○ ') + esc(text) + '</span></div>';
  }
  function optbtn(act, k, cls, b, small) {
    return '<button type="button" class="bst-optbtn' + (cls || '') + '" data-act="' + act + '" data-k="' + k + '"><b>' + b + '</b><small>' + small + '</small></button>';
  }
  function rxCardHTML() {
    var p = S.patient;
    return '<div class="bst-card bst-rxcard" id="bst-rxcard">' +
      '<div class="t">📋 처방 · <span class="bst-rxtp">BST</span></div>' +
      '<div class="rxline">' + esc(rxSummary()) + '</div>' +
      '<div class="rxsub">' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ') · ' + esc(p.room) + ' · ' + esc(p.dx) + '</div>' +
      '</div>';
  }
  function checkCardHTML() {
    var c = S.check, hygDone = S.hygList.main.count > 0;
    var h = rxCardHTML() +
      '<div class="bst-card bst-stepcard bst-linecard" id="bst-ckcard"><div class="t">🧼 손위생 · 대상자 확인 · 설명 &amp; 사정</div>' +
      '<div class="bst-vitsub">① 물과 비누로 <b>손위생 6단계</b>를 시행합니다 (상단 [물과 비누] 버튼) ' + (hygDone ? '<b class="bst-okmark">✓ 완료</b>' : '<b class="bst-needmark">미시행 — 누락 −2!</b>') + '</div>' +
      '<div class="bst-vitsub" style="margin-top:3px;">② 대상자 확인 — 개방형 질문으로 성함을 묻고 입원팔찌·등록번호를 처방지와 대조합니다.</div>' +
      '<div class="bst-optrow">' +
      ASK_OPTS.map(function (o) {
        var cls = c.ask === o[0] ? (c.askOk ? ' on' : ' bad') : '';
        return optbtn('bst-ask-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>';
    if (S.refuse) {
      h += '<div class="bst-tuberes bad"><span>불안·거부</span><b>대상자: “주사 안 맞고 약으로 못 하나요?” — 알맞게 응대하세요!</b></div>' +
        '<div class="bst-optrow">' +
        REFUSE_OPTS.map(function (o) {
          var cls = c.ev === o[0] ? (c.evOk ? ' on' : ' bad') : '';
          return optbtn('bst-refuse-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += CHECK_ROWS.map(function (r) { return lrow('bst-check-row', r[0], c.rows[r[0]], r[1]); }).join('') +
      '<div class="bst-tuberes"><span>대상자</span><b>' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.cc) + '</b></div>' +
      '<div class="bst-note">폐쇄형 질문 −2! · 손위생 누락 −2! · 공복/식사 시간·이전 주사 부위·저혈당 증상을 빠뜨리지 마세요.</div></div>';
    return h;
  }
  function fingerCardHTML() {
    var f = S.finger;
    var h = '<div class="bst-card bst-stepcard bst-linecard" id="bst-fgcard"><div class="t">🧴 손가락 소독·완전 건조 · 측면 선택</div>';
    if (S.allergy) {
      h += '<div class="bst-tuberes bad"><span>병력</span><b>알코올 솜에 피부가 빨갛게 붓고 가려운 적이 있습니다 — 알맞게 대응하세요!</b></div>' +
        '<div class="bst-optrow">' +
        ALLERGY_OPTS.map(function (o) {
          var cls = f.ev === o[0] ? (f.evOk ? ' on' : ' bad') : '';
          return optbtn('bst-allergy-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += '<div class="bst-vitsub">① 피부 확인 → ② 청결 장갑 → ③ 알코올 솜 소독 → ④ 완전 건조 순서로 직접 누르세요.</div>' +
      FINGER_ROWS.map(function (r) { return lrow('bst-finger-row', r[0], f.rows[r[0]], r[1]); }).join('') +
      '<div class="bst-vitsub" style="margin-top:3px;">⑤ 오른쪽 손가락 그림에서 채혈 부위를 고르세요 — <b>끝 중앙이 아닌 측면</b>!</div>' +
      '<button type="button" class="bst-dangerbtn bst-cardbtn" data-act="bst-finger-wet">알코올이 젖은 채로 바로 채혈한다</button>' +
      '<div class="bst-note">손가락 끝 중앙 채혈 −2! · 알코올 젖은 채 채혈 −2! · 측면은 신경말단이 적어 통증이 덜하고 혈류가 풍부합니다.</div></div>';
    return h;
  }
  function lanceCardHTML() {
    var l = S.lance;
    var h = '<div class="bst-card bst-stepcard bst-linecard" id="bst-lncard"><div class="t">🩸 채혈 → 첫 방울 닦기 → 둘째 방울 측정</div>' +
      '<div class="bst-bgdisp"><small>혈당측정기</small><b id="bst-bg-val">' + (l.read ? S.bg : '---') + '<em> mg/dL</em></b><span>' + (l.read ? BG_LEVEL_LABEL[S.bgLevel] : '측정 전') + '</span></div>' +
      lrow('bst-lance-prick', 'prick', l.lancet, '① 채혈침으로 손가락 측면을 천자한다') +
      lrow('bst-lance-wipe', 'wipe', l.wipe, '② 첫 번째 혈액 방울을 마른 거즈로 닦아낸다') +
      lrow('bst-lance-apply', 'apply', l.apply, '③ 두 번째 방울을 검사지에 흡입시킨다') +
      lrow('bst-lance-read', 'read', l.read, '④ 혈당측정기 판독 — 수치를 확인한다') +
      '<button type="button" class="bst-dangerbtn bst-cardbtn" data-act="bst-lance-first">첫 번째 방울을 그대로 검사지에 묻힌다</button>' +
      '<button type="button" class="bst-dangerbtn bst-cardbtn" data-act="bst-lance-squeeze">손가락을 세게 쥐어짜서 혈액을 짠다</button>' +
      '<div class="bst-note">첫 방울 측정 −2! · 쥐어짜기(조직액 희석) −2! · 첫 방울은 닦아내고 두 번째 방울로 측정합니다.</div></div>';
    return h;
  }
  function interpCardHTML() {
    var it = S.interp;
    var h = '<div class="bst-card bst-stepcard bst-linecard" id="bst-itcard"><div class="t">🩺 혈당 수치 해석 · 분기 대응</div>' +
      '<div class="bst-bgdisp"><small>측정 혈당</small><b>' + S.bg + '<em> mg/dL</em></b><span>기준 — 저혈당 &lt;70 · 정상 70~180 · 고혈당 &gt;180</span></div>' +
      '<div class="bst-vitsub">① 이 수치를 어떻게 해석하는지 고르세요.</div>' +
      '<div class="bst-optrow">' +
      LEVEL_OPTS.map(function (o) {
        var cls = it.pick === o[0] ? (it.ok ? ' on' : ' bad') : '';
        return optbtn('bst-level-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>';
    if (it.ok) {
      h += '<div class="bst-tuberes ' + (S.bgLevel === 'normal' ? 'ok' : 'bad') + '"><span>해석</span><b>' + esc(BG_LEVEL_LABEL[S.bgLevel]) + (S.bgLevel === 'normal' ? ' — 정상 범위' : ' — 이상! 즉시 대응·보고 필요') + '</b></div>';
      if (S.gdm) {
        h += '<div class="bst-vitsub" style="margin-top:3px;">임신성 당뇨 — 대상자에게 올바르게 설명하세요.</div>' +
          '<div class="bst-optrow">' +
          GDM_OPTS.map(function (o) {
            var cls = it.ev === o[0] ? (it.evOk ? ' on' : ' bad') : '';
            return optbtn('bst-gdm-opt', o[0], cls, esc(o[1]), esc(o[2]));
          }).join('') + '</div>';
      }
      h += '<div class="bst-vitsub" style="margin-top:3px;">② 이 혈당에 맞는 대응을 모두 선택하세요.</div>' +
        interpRows().map(function (r) { return lrow('bst-interp-row', r[0], !!it.rows[r[0]], r[1]); }).join('');
      if (S.bgLevel === 'low') {
        h += '<button type="button" class="bst-dangerbtn bst-cardbtn" data-act="bst-low-insulin">저혈당이지만 예정대로 인슐린을 투여한다</button>' +
          '<div class="bst-note">저혈당(&lt;70 mg/dL)에서는 인슐린 투여 금지! · 15g 당질 → 15분 후 재측정 → 담당 즉시 보고 (−2!).</div>';
      } else if (S.bgLevel === 'high' && S.dka) {
        h += '<button type="button" class="bst-dangerbtn bst-cardbtn" data-act="bst-dka-random">인슐린을 임의로 추가 주사하고 경과를 본다</button>' +
          '<div class="bst-note">DKA 의심(고혈당 + 쿠스마울 호흡·케톤 냄새) — 처방 없는 증량·추가는 금지! 즉시 보고·검사·수액 준비 (−2!).</div>';
      } else if (S.bgLevel === 'high') {
        h += '<button type="button" class="bst-dangerbtn bst-cardbtn" data-act="bst-high-ignore">처방 용량 그대로 슬라이딩 스케일을 무시한다</button>' +
          '<div class="bst-note">고혈당(180 초과) — 처방 슬라이딩 스케일로 추가 단위를 계산합니다: ' + S.bg + ' mg/dL → +' + S.slidingExtra + '단위, 총 ' + S.dose + '단위.</div>';
      } else {
        h += '<div class="bst-note">정상 범위(70~180 mg/dL) — 처방된 인슐린 투여 시간·식사 시간을 확인합니다.</div>';
      }
    } else {
      h += '<div class="bst-note">저혈당(&lt;70): 인슐린 투여 금지 · 15-15 법칙 · 즉시 보고 / 고혈당(180 초과): 처방 슬라이딩 스케일 계산 · 이상 징후 사정 / 정상(70~180): 설명·식사 시간 확인.</div>';
    }
    h += '</div>';
    return h;
  }
  function penCardHTML() {
    var pn = S.pen;
    var h = '<div class="bst-card bst-stepcard bst-linecard" id="bst-pncard"><div class="t">💉 인슐린 펜 5 Rights · 유효기간·보관·약액</div>' +
      '<div class="bst-tuberes"><span>처방</span><b>' + esc(S.penName) + ' · ' + S.dose + '단위 피하주사(SC) · ' + (S.penType === 'nph' ? '혼탁형(NPH)' : '맑은 용액') + '</b></div>';
    PEN_ROWS.forEach(function (r) {
      var label = r[1];
      if (r[0] === 'r_drug') label += ' (' + S.penName + ')';
      if (r[0] === 'r_dose') label += ' (처방 ' + S.dose + '단위' + (S.bgLevel === 'high' ? ' = 기본 ' + S.baseDose + ' + 슬라이딩 ' + S.slidingExtra : '') + ')';
      h += lrow('bst-pen-row', r[0], pn.rows[r[0]], label);
    });
    if (S.edu) {
      h += '<div class="bst-tuberes bad"><span>교육</span><b>환자: “바늘을 계속 쓸 수 있나요?” — 알맞게 설명하세요!</b></div>' +
        '<div class="bst-optrow">' +
        EDU_OPTS.map(function (o) {
          var cls = pn.ev === o[0] ? (pn.evOk ? ' on' : ' bad') : '';
          return optbtn('bst-edu-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += '<div class="bst-vitsub" style="margin-top:3px;">약액 상태 — ' + (S.penType === 'nph' ? '<b>혼탁형(NPH)입니다. 올바른 혼합 방법을 고르세요.</b>' : '<b>맑은 용액입니다. 올바른 사용 방법을 고르세요.</b>') + '</div>' +
      '<div class="bst-optrow">' +
      mixOpts().map(function (o) {
        var cls = pn.mix === o[0] ? (pn.mixOk ? ' on' : ' bad') : '';
        return optbtn('bst-mix-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>' +
      '<div class="bst-note">5 Right(대상자·약물·용량·경로·시간) 확인! · 유효기간·보관 상태·변색/결정 확인! · 혼탁형 NPH는 부드럽게 굴려 혼합, <b>세게 흔들기 −2!</b></div></div>';
    return h;
  }
  function primeCardHTML() {
    var pr = S.prime;
    var dialOk = pr.dial === S.dose;
    var h = '<div class="bst-card bst-stepcard bst-linecard" id="bst-prcard"><div class="t">💉 새 펜 니들 · 프라이밍 2단위 · 용량 다이얼</div>' +
      lrow('bst-pr-needle', 'needle', pr.needle, '① 새 펜 니들 체결 — 외캡·내캡 제거 (1회용)') +
      '<div class="bst-dialbox"><div class="bst-dialval" id="bst-dial-val">' + pr.dial + '<small>단위</small></div>' +
      '<div class="bst-dialside"><div class="bst-dialbtns"><button type="button" data-act="bst-dial-minus">−1</button><button type="button" data-act="bst-dial-plus">+1</button><button type="button" data-act="bst-dial-plus5">+5</button></div>' +
      '<small class="bst-dialtgt">처방 목표 <b>' + S.dose + '단위</b></small></div></div>' +
      '<button type="button" class="bst-cta bst-cardbtn' + (pr.primed ? ' done' : '') + '" data-act="bst-prime-press">' + (pr.primed ? '프라이밍 완료 ✓ — 바늘 끝 약액 한 방울 확인' : '② 2단위로 맞추고 주입 버튼을 눌러 프라이밍 →') + '</button>' +
      srow('bst-pr-drop', 'drop', pr.drop, '바늘 끝에 약액 한 방울이 맺히는지 확인한다') +
      srow('bst-pr-dial', 'dial', dialOk, '③ 다이얼을 처방 단위로 맞춘다 — 현재 ' + pr.dial + '단위 / 목표 ' + S.dose + '단위') +
      '<button type="button" class="bst-dangerbtn bst-cardbtn" data-act="bst-prime-skip">프라이밍을 생략하고 바로 주입 단계로 넘어간다</button>' +
      '<div class="bst-note">프라이밍 생략 −2! · 단위 오설정 −2! · 공기 빼기 2단위로 바늘 안 공기를 제거하고 약액 배출을 확인합니다.</div></div>';
    return h;
  }
  function siteCardHTML() {
    var st = S.site;
    var prevLabel = '우측 상복부';
    var h = '<div class="bst-card bst-stepcard bst-linecard" id="bst-stcard"><div class="t">📍 주사 부위 선택 · 윤번제 · 소독·건조</div>' +
      '<div class="bst-tuberes"><span>이전</span><b>이전 주사 부위: ' + prevLabel + ' — 이번에는 다른 부위로 윤번제!</b></div>' +
      '<div class="bst-vitsub">① 주사 부위(부위 선택)를 고르세요.</div>' +
      '<div class="bst-optrow">' +
      SITE_REGION_OPTS.map(function (o) {
        var cls = st.region === o[0] ? (st.regionOk ? ' on' : ' bad') : '';
        return optbtn('bst-region-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>' +
      '<div class="bst-vitsub" style="margin-top:3px;">② 복부 그림에서 주사 지점을 누르세요 — 배꼽 2~5cm 제외·경결·이전 부위 피함!</div>' +
      SITE_ROWS.map(function (r) { return lrow('bst-site-row', r[0], st.rows[r[0]], r[1]); }).join('') +
      '<div class="bst-note">배꼽 바로 옆(2~5cm 이내)·경결 부위·이전 주사 부위 −2! · 복부는 배꼽에서 2~5cm 이상 떨어진 곳에 주사하고 알코올이 완전히 마른 뒤 주입합니다.</div></div>';
    return h;
  }
  function injectCardHTML() {
    var j = S.inject;
    var pct = Math.round(clamp(1 - (j.holdRemain || 0) / (j.holdDur || 10), 0, 1) * 100);
    var h = '<div class="bst-card bst-stepcard bst-linecard" id="bst-injcard"><div class="t">💉 90° 천자 · 주입 버튼 · 10초 유지</div>' +
      '<div class="bst-tuberes"><span>주입</span><b>' + esc(S.penName) + ' · ' + S.dose + '단위 · 복부 피하주사(SC)</b></div>' +
      lrow('bst-inj-pinch', 'pinch', j.pinch, '① 피부를 잡아올린다 (피부 주름 잡기 — 필요 시)') +
      '<div class="bst-vitsub">② 주사 각도를 고르세요 — 마른 사람은 45°, 이 대상자는 90° 수직!</div>' +
      '<div class="bst-optrow bst-optrow3">' +
      ANGLE_OPTS.map(function (o) {
        var cls = j.angle === o[0] ? (j.angleOk ? ' on' : ' bad') : '';
        return optbtn('bst-angle-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>' +
      lrow('bst-inj-insert', 'insert', j.insert, '③ 90° 수직으로 천자한다') +
      lrow('bst-inj-press', 'press', j.press, '④ 주입 버튼을 끝까지 누른다 — 10초 유지 시작') +
      (j.press ? (j.holdDone
        ? '<div class="bst-tuberes ok"><span>유지</span><b>10초 유지 완료 ✓ — 약액 누출 없이 바늘을 뽑을 수 있습니다</b></div>'
        : '<div class="bst-anbox"><div class="bst-anbar"><i id="bst-hold-bar" style="width:' + pct + '%;"></i></div><b id="bst-hold-tx">💉 유지 중… <span id="bst-hold-sec">' + Math.max(0, j.holdRemain).toFixed(1) + '</span>초 남음</b></div>') : '') +
      lrow('bst-inj-pull', 'pull', j.pull, '⑤ 10초 유지 후 바늘을 뽑고 마른 거즈로 가볍게 누른다') +
      (j.press && !j.holdDone ? '<button type="button" class="bst-dangerbtn bst-cardbtn" data-act="bst-inj-early">10초 전에 바늘을 뽑는다</button>' : '') +
      '<div class="bst-note">10초 미만 바로 빼기(약액 누출) −2! · 주입 버튼은 끝까지 누르고 10초간 바늘을 꽂은 채 유지합니다.</div></div>';
    return h;
  }
  function finishCardHTML() {
    var fr = finRows();
    var hyDone = S.hygList.fin.count > 0;
    var h = '<div class="bst-card bst-stepcard bst-linecard" id="bst-fncard"><div class="t">🧤 니들 폐기 · 마무리 손위생 · 저혈당 교육</div>' +
      fr.map(function (r) { return lrow('bst-fin-row', r[0], !!S.finish.rows[r[0]], r[1]); }).join('');
    if (!S.held) {
      h += '<button type="button" class="bst-dangerbtn bst-cardbtn" data-act="bst-fin-recap">펜 니들에 캡을 다시 씌운다</button>' +
        '<button type="button" class="bst-dangerbtn bst-cardbtn" data-act="bst-fin-trash">니들을 일반 쓰레기통에 버린다</button>';
    } else {
      h += '<button type="button" class="bst-dangerbtn bst-cardbtn" data-act="bst-fin-trash">사용한 채혈침을 일반 쓰레기통에 버린다</button>';
    }
    h += '<button type="button" class="bst-cta bst-cardbtn' + (hyDone ? ' done' : '') + '" data-act="bst-hyg-fin">' + (hyDone ? '물과 비누로 손위생 완료 ✓' : '물과 비누로 손위생 → (6단계)') + '</button>' +
      '<div class="bst-note">니들 리캡·일반 쓰레기통 오분리 −2! · 손상성 폐기물통에 즉시 폐기! · 저혈당 증상 시 즉시 알리도록 교육합니다.</div></div>';
    return h;
  }
  function heldCardHTML(stepId) {
    var why = S.heldReason === 'low'
      ? '혈당 ' + S.bg + ' mg/dL — 저혈당(&lt;70 mg/dL): 인슐린 투여 금지! 15g 당질 제공·15분 후 재측정·담당 즉시 보고 완료'
      : (S.heldReason === 'dka'
        ? '혈당 ' + S.bg + ' mg/dL — DKA 의심: 즉시 보고·케톤/ABGA/전해질 검사·수액 준비, 인슐린 펜 단독 투여 보류'
        : '혈당 ' + S.bg + ' mg/dL — 임신성 당뇨 기준(식후 2시간 153 mg/dL)·병원 목표 설명·식이·재측정 계획, 인슐린 보류');
    var stepName = stepTag(curStepIdx());
    return '<div class="bst-card bst-stepcard bst-linecard" id="bst-heldcard"><div class="t">⏸ 인슐린 투여 보류 — ' + esc(heldLabel()) + '</div>' +
      '<div class="bst-tuberes bad"><span>보류</span><b>' + why + '</b></div>' +
      '<div class="bst-vitsub" style="margin-top:3px;">이 단계(<b>' + esc(stepName) + '</b>)는 인슐린을 투여하지 않으므로 생략합니다. 처방·상태를 다시 확인한 뒤 투여 여부를 결정합니다.</div>' +
      '<div class="bst-note">저혈당·DKA 의심·기준 확인 상태에서는 인슐린 펜을 그대로 주입하지 않습니다. [보류 확인 →]로 다음 단계로 진행하세요.</div></div>';
  }
  function recordStepCardHTML() {
    return '<div class="bst-card bst-stepcard bst-recstep" id="bst-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="bst-vitsub">주호소(c.c)·혈당 수치/식사 연관·인슐린 종류/단위·주사 부위·프라이밍/10초 유지·이상 반응·대상자 반응을 기록하세요.</div>' +
      '<button type="button" class="bst-cta bst-cardbtn" data-act="bst-open-record">간호기록지 작성 →</button></div>';
  }
  function sceneForStep() {
    var id = curStep().id;
    if (id === 'prep') return cartScene();
    if (id === 'check') return suppliesScene();
    if (id === 'finger') return handScene();
    if (id === 'lancing' || id === 'interpret') return lancingScene();
    if (id === 'pen' || id === 'prime') return primeScene();
    if (id === 'site') return abdomenScene();
    if (id === 'inject') return injectScene();
    if (id === 'finish') return suppliesScene();
    if (id === 'recordstep') return suppliesScene();
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>';
  }
  function paintScene() {
    if (!M) return;
    M.refs.svg.innerHTML = svgDefs() + sceneForStep();
  }
  function fingerSpotsHTML() {
    var f = S.finger, h = '';
    FINGER_SPOTS.forEach(function (sp) {
      var on = f.site === sp[0];
      var cls = 'bst-hotspot bst-hot-finger' + (on ? (f.siteOk ? ' placed' : ' bad') : '');
      var stl = 'left:' + (sp[1] * 100).toFixed(1) + '%;top:' + (sp[2] * 100).toFixed(1) + '%;';
      h += '<button type="button" class="' + cls + '" style="' + stl + '" data-act="bst-finger-site" data-k="' + sp[0] + '" aria-label="채혈 부위 ' + esc(sp[3]) + '"><span>' + (sp[4] ? '측' : '중') + '</span></button>';
    });
    return h;
  }
  function siteSpotsHTML() {
    var st = S.site, h = '';
    SITE_SPOTS.forEach(function (sp) {
      var on = st.spot === sp[0];
      var cls = 'bst-hotspot bst-hot-site' + (on ? (st.spotOk ? ' placed' : ' bad') : '');
      var stl = 'left:' + (sp[1] * 100).toFixed(1) + '%;top:' + (sp[2] * 100).toFixed(1) + '%;';
      h += '<button type="button" class="' + cls + '" style="' + stl + '" data-act="bst-site-spot" data-k="' + sp[0] + '" aria-label="주사 부위 ' + esc(sp[3]) + '"><span>' + (on ? (st.spotOk ? '✓' : '✗') : '') + '</span></button>';
    });
    return h;
  }
  function paintOverlay() {
    if (!M) return;
    var id = curStep().id, h = '';
    var heldStep = S.held && (id === 'pen' || id === 'prime' || id === 'site' || id === 'inject');
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      h += '<div class="bst-card bst-rxcard" id="bst-rxcard">' +
        '<div class="t">📋 처방 · <span class="bst-rxtp">BST</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.dx) + '</div>' +
        '<div class="rxsub rxneed">혈당측정기·검사지(유효기간)·채혈기·란셋·알코올 솜·마른 거즈·청결 장갑·인슐린 펜·새 펜 니들·손상성 폐기물통·손소독제·간호기록지 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="bst-chip bst-countchip">🧺 담은 물품 <b id="bst-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[PREP_SLOTS.length - 1];
        h += '<div class="bst-slot sm" style="left:' + (sl[0] * 100).toFixed(1) + '%;top:' + (sl[1] * 100).toFixed(1) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b></div>';
      });
    } else if (id === 'check') {
      h += checkCardHTML();
      var ckDone = CHECK_ROWS.every(function (r) { return S.check.rows[r[0]]; });
      h += '<div class="bst-chip bst-bpchip" style="left:auto;right:2%;top:2%;">' + (S.hygList.main.count > 0 ? '손위생 ✓' : '손위생 필요') + ' · ' + (S.check.askOk ? '대상자 확인 ✓' : '대상자 확인') + ' · ' + (ckDone ? '설명·사정 ✓' : '설명·사정') + '</div>';
    } else if (id === 'finger') {
      h += fingerCardHTML() + fingerSpotsHTML();
      var fd = FINGER_ROWS.filter(function (r) { return S.finger.rows[r[0]]; }).length;
      h += '<div class="bst-chip bst-bpchip" style="left:auto;right:2%;top:2%;">소독·건조 ' + fd + '/4 · ' + (S.finger.siteOk ? '측면 선택 ✓' : '측면 선택') + (S.finger.wetPen ? ' · 젖은 채 채혈!' : '') + '</div>';
    } else if (id === 'lancing') {
      h += lanceCardHTML();
      h += '<div class="bst-chip bst-bpchip" style="left:auto;right:2%;top:2%;">' + (S.lance.read ? '혈당 ' + S.bg + ' mg/dL ✓' : (S.lance.lancet ? (S.lance.wipe ? (S.lance.apply ? '검사지 흡입 ✓' : '둘째 방울 준비') : '첫 방울 닦기') : '채혈 전')) + '</div>';
    } else if (id === 'interpret') {
      h += interpCardHTML();
      h += '<div class="bst-chip bst-bpchip" style="left:auto;right:2%;top:2%;">' + S.bg + ' mg/dL · ' + (S.interp.ok ? esc(BG_LEVEL_LABEL[S.bgLevel].split(' — ')[0]) : '해석 전') + (S.held ? ' · 인슐린 보류' : '') + '</div>';
    } else if (id === 'pen') {
      if (heldStep) h += heldCardHTML(id);
      else {
        h += penCardHTML();
        var pnd = PEN_ROWS.filter(function (r) { return S.pen.rows[r[0]]; }).length;
        h += '<div class="bst-chip bst-bpchip" style="left:auto;right:2%;top:2%;">5R·유효기간 ' + pnd + '/' + PEN_ROWS.length + ' · ' + (S.pen.mixOk ? '약액 확인 ✓' : '약액 확인') + '</div>';
      }
    } else if (id === 'prime') {
      if (heldStep) h += heldCardHTML(id);
      else {
        h += primeCardHTML();
        h += '<div class="bst-chip bst-bpchip" style="left:auto;right:2%;top:2%;">' + (S.prime.primed ? '프라이밍 ✓' : '프라이밍 전') + ' · 다이얼 ' + S.prime.dial + '/' + S.dose + '단위</div>';
      }
    } else if (id === 'site') {
      if (heldStep) h += heldCardHTML(id);
      else {
        h += siteCardHTML() + siteSpotsHTML();
        var srd = SITE_ROWS.filter(function (r) { return S.site.rows[r[0]]; }).length;
        h += '<div class="bst-chip bst-bpchip" style="left:auto;right:2%;top:2%;">' + (S.site.regionOk ? '복부 ✓' : '부위 선택') + ' · ' + (S.site.spotOk ? '지점 ✓' : '지점 선택') + ' · 소독·건조 ' + srd + '/3</div>';
      }
    } else if (id === 'inject') {
      if (heldStep) h += heldCardHTML(id);
      else {
        h += injectCardHTML();
        h += '<div class="bst-chip bst-bpchip" style="left:auto;right:2%;top:2%;">' + (S.inject.holdDone ? '10초 유지 ✓' : (S.inject.holdRun ? '유지 ' + Math.max(0, S.inject.holdRemain).toFixed(1) + '초' : '주입 ' + S.dose + '단위')) + ' · ' + (S.inject.pull ? '바늘 뺌 ✓' : '90° 수직') + '</div>';
      }
    } else if (id === 'finish') {
      h += finishCardHTML();
      var frd = finRows().filter(function (r) { return S.finish.rows[r[0]]; }).length;
      h += '<div class="bst-chip bst-bpchip" style="left:auto;right:2%;top:2%;">폐기·교육 ' + frd + '/' + finRows().length + (S.hygList.fin.count ? ' · 손위생 ✓' : ' · 손위생 필요') + '</div>';
    } else if (id === 'recordstep') {
      h += recordStepCardHTML();
      h += '<div class="bst-chip bst-bpchip" style="left:auto;right:2%;top:2%;">혈당 ' + S.bg + ' mg/dL · ' + esc(S.penName.split('(')[0]) + (S.held ? ' · 투여 보류' : ' · ' + S.dose + '단위') + '</div>';
    }
    var __scV = null; try { var __pv = M.refs.ov.querySelector('.bst-linecard'); if (__pv) __scV = __pv.scrollTop; } catch (ePv) {}
    M.refs.ov.innerHTML = h;
    if (__scV != null) { try { var __pv2 = M.refs.ov.querySelector('.bst-linecard'); if (__pv2) __pv2.scrollTop = __scV; } catch (ePv2) {} }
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="bst-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function checkReady() {
    var c = S.check;
    return S.hygList.main.count > 0 && c.askOk && (!S.refuse || c.evOk) && CHECK_ROWS.every(function (r) { return c.rows[r[0]]; });
  }
  function fingerReady() {
    var f = S.finger;
    if (S.allergy && !f.evOk) return false;
    return FINGER_ROWS.every(function (r) { return f.rows[r[0]]; }) && f.siteOk;
  }
  function lanceReady() {
    var l = S.lance;
    return l.lancet && l.wipe && l.apply && l.read;
  }
  function interpReady() {
    var it = S.interp;
    if (!it.ok) return false;
    if (S.gdm && !it.evOk) return false;
    return interpRowsAllOn();
  }
  function penReady() {
    var pn = S.pen;
    if (!PEN_ROWS.every(function (r) { return pn.rows[r[0]]; })) return false;
    if (S.edu && !pn.evOk) return false;
    return !!pn.mixOk;
  }
  function primeReady() {
    var pr = S.prime;
    return pr.needle && pr.primed && pr.drop && pr.dial === S.dose;
  }
  function siteReady() {
    var st = S.site;
    return st.regionOk && st.spotOk && SITE_ROWS.every(function (r) { return st.rows[r[0]]; });
  }
  function injectReady() {
    var j = S.inject;
    return j.pinch && j.angleOk && j.insert && j.press && j.holdDone && j.pull;
  }
  function finishReady() {
    return finRows().every(function (r) { return !!S.finish.rows[r[0]]; }) && S.hygList.fin.count > 0;
  }
  function paintCta() {
    if (!M) return;
    var id = curStep().id, h = '', held = S.held && (id === 'pen' || id === 'prime' || id === 'site' || id === 'inject');
    if (S.complete) {
      h = '<button type="button" class="bst-cta sub" data-act="bst-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (held) h = '<button type="button" class="bst-cta" data-act="bst-held-next">보류 확인 →</button>';
    else if (id === 'prep') h = '<button type="button" class="bst-cta" data-act="bst-prep-done">준비 완료 →</button>';
    else if (id === 'check') h = '<button type="button" class="bst-cta' + (checkReady() ? '' : ' alt') + '" data-act="bst-check-done">확인 완료 →</button>';
    else if (id === 'finger') h = '<button type="button" class="bst-cta' + (fingerReady() ? '' : ' alt') + '" data-act="bst-finger-done">확인 완료 →</button>';
    else if (id === 'lancing') h = '<button type="button" class="bst-cta' + (lanceReady() ? '' : ' alt') + '" data-act="bst-lance-done">측정 완료 →</button>';
    else if (id === 'interpret') h = '<button type="button" class="bst-cta' + (interpReady() ? '' : ' alt') + '" data-act="bst-interp-done">대응 완료 →</button>';
    else if (id === 'pen') h = '<button type="button" class="bst-cta' + (penReady() ? '' : ' alt') + '" data-act="bst-pen-done">확인 완료 →</button>';
    else if (id === 'prime') h = '<button type="button" class="bst-cta' + (primeReady() ? '' : ' alt') + '" data-act="bst-prime-done">확인 완료 →</button>';
    else if (id === 'site') h = '<button type="button" class="bst-cta' + (siteReady() ? '' : ' alt') + '" data-act="bst-site-done">확인 완료 →</button>';
    else if (id === 'inject') h = '<button type="button" class="bst-cta' + (injectReady() ? '' : ' alt') + '" data-act="bst-inj-done">주입 완료 →</button>';
    else if (id === 'finish') h = '<button type="button" class="bst-cta' + (finishReady() ? '' : ' alt') + '" data-act="bst-finish-done">간호 완료 →</button>';
    else if (id === 'recordstep') h = '<button type="button" class="bst-cta" data-act="bst-open-record">간호기록지 작성 →</button>';
    M.refs.cta.innerHTML = h;
  }
  function startHold() {
    var j = S.inject;
    j.holdRun = true; j.holdDone = false; j.holdStartAt = performance.now(); j.holdDur = 10.0; j.holdRemain = 10.0;
    fx('tap'); toast('주입 버튼 끝까지 누름 — 10초간 바늘을 꽂은 채 유지하세요', 'info');
    paintOverlay(); paintCta(); instRefresh();
  }
  function finishHold() {
    var j = S && S.inject;
    if (!j || !j.holdRun) return;
    j.holdRun = false; j.holdDone = true; j.holdRemain = 0;
    fx('ok'); toast('10초 유지 완료 ✓ — 약액 누출 없이 바늘을 뽑을 수 있어요', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function updateLive() {
    if (!M || !S || S.done) return;
    var now = performance.now();
    var id = curStep().id;
    if (id === 'inject' && S.inject.holdRun) {
      var j = S.inject, el = Math.max(0, (now - j.holdStartAt) / 1000);
      j.holdRemain = Math.max(0, (j.holdDur || 10) - el);
      var secEl = document.getElementById('bst-hold-sec'); if (secEl) secEl.textContent = j.holdRemain.toFixed(1);
      var bar = document.getElementById('bst-hold-bar'); if (bar) bar.style.width = Math.round(clamp(1 - j.holdRemain / (j.holdDur || 10), 0, 1) * 100) + '%';
      if (j.holdRemain <= 0) finishHold();
      return;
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
    var f = document.querySelector('.bst-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.bst-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('bst-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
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
    var h = '<div class="bst-cover" id="bst-hyg-cover"><div class="bst-hygcard">' +
      '<div class="bst-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="bst-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="bst-hyg-body">' +
        '<div class="bst-hyg-frame" id="bst-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
          '<svg class="bst-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="bst-hyg-img" id="bst-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="bst-hyg-ring" id="bst-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="bst-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="bst-hyg-step">' + methodName + '</div><div class="bst-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="bst-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="bst-hyg-cta"><button type="button" data-act="bst-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="bst-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="bst-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="bst-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="bst-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="bst-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="bst-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, e = S.emr || {};
    return '<div class="bst-emr" id="bst-emr"><div class="bst-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="bst-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="bst-emr-sec"><div class="h">대상자</div>' +
        '<div class="bst-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="bst-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="bst-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="bst-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="bst-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="bst-emr-row"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div></div>' +
      '<div class="bst-emr-sec"><div class="h">처방 · 혈당측정(BST) &amp; 인슐린 펜 기준</div>' +
        '<div class="bst-emr-rx">' + esc(S.rxText) + '</div>' +
        (e.order ? '<div class="bst-emr-row" style="margin-top:4px;"><span>처방</span><b>' + esc(e.order) + '</b></div>' : '') +
        (e.note ? '<div class="bst-emr-row"><span>메모</span><b>' + esc(e.note) + '</b></div>' : '') +
        '<div class="bst-emr-row"><span>손위생·대상자 확인</span><b>물과 비누로 손위생 6단계 → “성함이 어떻게 되세요?” 개방형 질문 → 입원팔찌·등록번호를 처방지와 대조 → 목적·절차 설명, 공복/식사 시간·이전 주사 부위·저혈당 증상 사정</b></div>' +
        '<div class="bst-emr-row"><span>물품 준비</span><b>혈당측정기·검사지(유효기간)·채혈기·일회용 란셋·알코올 솜·마른 거즈·청결 장갑·인슐린 펜(라벨 확인)·새 펜 니들·손상성 폐기물통·손소독제·간호기록지 (만료·개봉 방치 검사지, 재사용 펜 니들, 지용성 연고 주의)</b></div>' +
        '<div class="bst-emr-row"><span>손가락 채혈</span><b>손가락 측면 확인 → 청결 장갑 → 알코올 솜 소독 → 완전 건조 → 측면 천자 → 첫 방울은 마른 거즈로 닦고 두 번째 방울로 검사지 흡입·판독 (끝 중앙·젖은 채 채혈·첫 방울 측정·쥐어짜기 금지)</b></div>' +
        '<div class="bst-emr-row"><span>혈당 해석·분기</span><b>저혈당(&lt;70 mg/dL): 인슐린 투여 금지 — 15g 당질·15분 후 재측정·당장 보고 / 고혈당(&gt;180 mg/dL): 처방 슬라이딩 스케일 계산·이상 징후 사정 / 정상(70~180): 설명·식사 시간 확인 / DKA 의심(쿠스마울 호흡·케톤 냄새): 즉시 보고·검사·수액 준비</b></div>' +
        '<div class="bst-emr-row"><span>인슐린 펜 5R</span><b>Right patient·drug·dose·route·time 확인 · 유효기간·보관 상태·변색/결정 확인 · 혼탁형(NPH)은 손바닥 사이로 부드럽게 굴려 혼합(세게 흔들기 금지) · 맑은 용액은 그대로 사용</b></div>' +
        '<div class="bst-emr-row"><span>펜 니들·프라이밍</span><b>새 펜 니들 체결(외캡·내캡 제거) → 다이얼 2단위 → 주입 버튼을 눌러 공기 빼기(프라이밍)로 바늘 끝 물방울 확인 → 처방 단위로 다이얼 설정</b></div>' +
        '<div class="bst-emr-row"><span>주사 부위</span><b>복부(배꼽 반경 2~5cm 제외) — 이전 주사 부위(우측 복부)와 겹치지 않게 윤번제 · 알코올 소독 → 완전 건조 · 상완 바깥쪽·허벅지 앞/바깥쪽도 윤번제 부위</b></div>' +
        '<div class="bst-emr-row"><span>주입</span><b>피부를 잡아올려 90° 수직 천자(마른 사람은 45°) → 주입 버튼을 끝까지 누르기 → 10초간 바늘을 꽂은 채 유지 → 바늘 빼고 마른 거즈로 가볍게 압박</b></div>' +
        '<div class="bst-emr-row"><span>마무리</span><b>펜 니들 안전 분리 → 리캡 없이 손상성 폐기물통에 즉시 폐기 · 채혈침·란셋도 손상성 폐기물통 · 주사 부위 출혈·반응 확인 · 물과 비누로 손위생(6단계) · 저혈당 증상 시 즉시 알리도록 교육 · 간호기록지</b></div></div>' +
      '</div>';
  }
  function ccLine() {
    var c = String((S.patient && S.patient.cc) || '').trim();
    if (/호소함/.test(c)) return c;
    return c + ' 호소함 — 혈당측정(BST) 및 ' + (S.held ? '인슐린 펜 투여 보류' : '인슐린 펜 피하주사') + ' 시행';
  }
  function respTextOf() {
    if (S.heldReason === 'low') return '혈당 ' + S.bg + ' mg/dL 저혈당 확인 — 15g 당질 즉시 제공·15분 후 재측정·담당 즉시 보고, 인슐린 투여 보류';
    if (S.heldReason === 'dka') return '혈당 ' + S.bg + ' mg/dL 고혈당·DKA 의심 — 담당 즉시 보고, 케톤·ABGA·전해질 검사·수액 준비, 인슐린 펜 단독 투여 보류';
    if (S.heldReason === 'gdm') return '식후 2시간 혈당 ' + S.bg + ' mg/dL — 임신성 당뇨 기준(153 mg/dL)·병원 목표 설명, 식이·재측정 안내, 인슐린 투여 보류';
    return '혈당 ' + S.bg + ' mg/dL(' + BG_LEVEL_LABEL[S.bgLevel] + ') 확인 — ' + (S.bgLevel === 'high' ? '처방 슬라이딩 스케일 적용 ' : '') + S.penName + ' ' + S.dose + '단위 복부 피하주사 후 10초 유지·이상 반응 없음';
  }
  function recordRespList() {
    var first = respTextOf();
    var out = [first];
    RECORD_RESPS_UI.forEach(function (t) { if (t !== first && out.indexOf(t) < 0) out.push(t); });
    return out;
  }
  function levelActionDesc() {
    if (S.heldReason === 'low') return '저혈당(<70 mg/dL) — 15g 당질 즉시 제공 · 15분 후 재측정 · 담당 즉시 보고 · 인슐린 투여 금지(보류)';
    if (S.heldReason === 'dka') return '고혈당 + DKA 징후(쿠스마울 호흡·케톤) — 담당 즉시 보고 · 케톤/ABGA/전해질 검사 · 수액·인슐린 처방 대기(펜 단독 투여 보류)';
    if (S.heldReason === 'gdm') return '임신성 당뇨 기준(식후 2시간 153 mg/dL)·병원 목표 설명 · 식이·재측정 계획 안내 · 인슐린 보류';
    if (S.bgLevel === 'high') return '고혈당(>180 mg/dL) — 담당 보고·처방 확인 · 슬라이딩 스케일 +' + S.slidingExtra + '단위 적용(총 ' + S.dose + '단위) · 탈수·이상 징후 사정';
    return '정상 범위(70~180 mg/dL) — 특이 소견 없음 설명 · 식사 시간·인슐린 투여 시각 확인';
  }
  function mealDesc() {
    if (S.gdm) return '식후 2시간 혈당(임신성 당뇨 추적)';
    if (S.heldReason === 'low') return '식전(공복) — 저혈당 발생, 즉시 당질 보충';
    return '식전(공복) 혈당 — 식사 전 측정';
  }
  function siteRecordDesc() {
    if (S.held) return '해당 없음 (인슐린 투여 보류)';
    var sp = SITE_SPOTS.filter(function (x) { return x[0] === S.site.spot; })[0];
    return '복부 — ' + (sp ? sp[3] : '좌측 복부') + ' (배꼽 2~5cm 제외 · 이전 우측 복부와 윤번제)';
  }
  function techDesc() {
    if (S.held) return '해당 없음 (인슐린 펜 투여 보류)';
    return '새 펜 니들 체결 · 2단위 프라이밍(바늘 끝 물방울 확인) · ' + S.dose + '단위 다이얼 · 90° 수직 천자 · 주입 버튼 끝까지 누름 · 10초 유지 후 발거';
  }
  function recordHTML() {
    var r = S.record, p = S.patient;
    var RCHECKS = recordChecks();
    var doneN = r.checks.filter(Boolean).length;
    var h = '<div class="bst-cover" id="bst-rec-cover"><div class="bst-record">' +
      '<div class="bst-rec-hd"><b>🗒 간호기록지 · 혈당측정(BST) &amp; 인슐린 펜</b><span class="stamp">' + stampText() + '</span><button type="button" class="x" data-act="bst-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;color:#24383c;">×</button></div>' +
      '<div class="bst-rec-body">' +
        '<div class="bst-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="bst-rec-cc"><span>주호소(c.c)</span><b>' + esc(ccLine()) + '</b></div>' +
        '<div class="bst-rec-sec"><div class="lb">혈당측정(BST) · 인슐린 펜 기록 <em>직접 확인·수행한 내용</em></div><div class="bst-rec-grid">' +
          '<div class="bst-rec-field"><span>처방 · 진단</span><b>' + esc(rxSummary()) + ' · ' + esc(p.dx) + '</b></div>' +
          '<div class="bst-rec-field"><span>측정 시각</span><b>' + esc(S.times.measured || '—') + '</b></div>' +
          '<div class="bst-rec-field"><span>공복 · 식사 연관</span><b>' + esc(mealDesc()) + '</b></div>' +
          '<div class="bst-rec-field"><span>혈당 수치 (mg/dL)</span><b>' + S.bg + ' mg/dL — ' + esc(BG_LEVEL_LABEL[S.bgLevel]) + '</b></div>' +
          '<div class="bst-rec-field"><span>혈당 해석 · 대응</span><b>' + esc(levelActionDesc()) + '</b></div>' +
          '<div class="bst-rec-field"><span>인슐린 종류 · 단위</span><b>' + (S.held ? esc(heldLabel()) + ' — 인슐린 투여 보류' : esc(S.penName) + ' · ' + S.dose + '단위' + (S.bgLevel === 'high' ? ' (기본 ' + S.baseDose + ' + 슬라이딩 ' + S.slidingExtra + ')' : '')) + '</b></div>' +
          '<div class="bst-rec-field"><span>주사 부위</span><b>' + esc(siteRecordDesc()) + '</b></div>' +
          '<div class="bst-rec-field"><span>프라이밍 · 10초 유지</span><b>' + esc(techDesc()) + '</b></div>' +
          '<div class="bst-rec-field"><span>이상 반응</span><b>' + (S.held ? '채혈 부위 출혈·발적·통증 없음 — 이상 반응 없음' : '주사 부위 출혈·발적·통증·경결 없음 — 이상 반응 없음') + '</b></div>' +
          '<div class="bst-rec-field"><span>대상자 반응</span><b>' + esc(respTextOf()) + '</b></div>' +
          '<div class="bst-rec-field"><span>마무리</span><b>' + (S.held ? '채혈침·란셋 손상성 폐기물통 폐기 · 물과 비누로 손위생(6단계) · 저혈당·고혈당 교육' : '펜 니들·채혈침 손상성 폐기물통 폐기 · 물과 비누로 손위생(6단계) · 저혈당 교육') + '</b></div>' +
        '</div></div>' +
        '<div class="bst-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RCHECKS.length + '</em></div><div class="bst-rec-checks">';
    RCHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="bst-rec-check' + (on ? ' on' : '') + '" data-act="bst-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="bst-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="bst-rec-resps">';
    recordRespList().forEach(function (t) { h += '<button type="button" class="bst-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="bst-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="bst-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="bst-rec-note" id="bst-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="bst-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="bst-rec-submit"' + (doneN === RCHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var h = '<div class="bst-cover" id="bst-res-cover"><div class="bst-result">' +
      '<div class="bst-res-top">' +
        '<div class="bst-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="bst-res-title"><div class="k">확장 임상 술기 22번 · 혈당측정(BST) &amp; 인슐린 펜</div><h2>22 혈당측정(BST) &amp; 인슐린 펜</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="bst-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="bst-res-body">' +
        '<div class="bst-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="bst-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="bst-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="bst-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="bst-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="bst-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      '<div class="bst-res-ft"><button type="button" class="retry" data-act="bst-retry">다시 연습하기</button><button type="button" class="exit" data-act="bst-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="bst-cover bst-exitcover" id="bst-exitcover"><div class="bst-exitcard" role="dialog" aria-modal="true" aria-labelledby="bst-exit-title">' +
      '<div class="bst-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="bst-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="bst-exit-actions"><button type="button" class="stay" data-act="bst-exit-stay">계속 연습</button><button type="button" class="leave" data-act="bst-exit-leave">나가기</button></div>' +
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
    var __hi = M.refs.fx.querySelector('#bst-hyg-img');
    if (__hi) {
      if (__hi.complete && __hi.naturalWidth === 0) { if (__hi.parentNode) __hi.parentNode.classList.add('hyg-img-failed'); }
      __hi.addEventListener('error', function () { if (__hi.parentNode) __hi.parentNode.classList.add('hyg-img-failed'); });
    }
  }

  function enterStep(i) {
    i = clamp(Number(i) || 0, 0, 10);
    S.stepIdx = i; S.phase = i === 0 ? 'prep' : 'run'; S.armed = null; S.drag = null; S.emrOpen = false; S.complete = null;
    var id = STEPS[i].id;
    if (id === 'check') S.check = newCheck();
    if (id === 'finger') S.finger = newFinger();
    if (id === 'lancing') S.lance = newLance();
    if (id === 'interpret') S.interp = newInterp();
    if (id === 'pen') S.pen = newPen();
    if (id === 'prime') S.prime = newPrime();
    if (id === 'site') S.site = newSite();
    if (id === 'inject') S.inject = newInject();
    if (id === 'finish') S.finish = newFinish();
    if (id === 'recordstep') S.record = newRecord();
    S.lastStepAt = Date.now();
    try { if (M && M.refs && M.refs.toasts) M.refs.toasts.innerHTML = ''; } catch (eT) {}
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(22, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(),
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(22, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__BSTSIM_SESSION = { key: (window.__BSTSIM_SESSION && window.__BSTSIM_SESSION.key) || '22bst|practice', S: S };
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
    M.homeBtn = M.root.querySelector('.bst-home');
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
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'bst-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'bst-hyg-cover') { closeHyg(); return; }
    if (t.id === 'bst-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.bst-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.bst-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#bst-fx')) return;
    if (S.complete && t.closest && t.closest('#bst-frame')) return;
    if (t.closest && t.closest('.bst-tray-item')) return;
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
    if (t.id === 'bst-rec-note' && S.record) { S.record.note = t.value; return; }
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'bst-exitcover' || (tgtC.classList && tgtC.classList.contains('bst-cover')))) return;
    }
    if (e.target && e.target.id === 'bst-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#bst-emr') && !e.target.closest("[data-act='bst-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#bst-emr') && !e.target.closest("[data-act='bst-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var trIt = e.target.closest && e.target.closest('.bst-tray-item');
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
    if (act === 'bst-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'bst-exit-stay') { stayInSim(); return; }
    if (act === 'bst-exit-leave') { exitToHome(); return; }
    if (act === 'bst-count-skip') { skipCountdown(); return; }
    if (act === 'bst-retry') { retry(); return; }
    if (act === 'bst-exit') { exitToHome(); return; }
    if (act === 'bst-hyg') {
      var mth = el ? el.getAttribute('data-m') : 'soap';
      if (id === 'finish') openHyg('fin', mth);
      else openHyg('main', mth);
      return;
    }
    if (act === 'bst-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'bst-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'bst-hyg-close') { closeHyg(); return; }
    if (act === 'bst-hyg-start') { hygStart(); return; }
    if (S.complete) return;

    /* ── 1/11 물품 준비 ── */
    if (act === 'bst-prep-done') {
      if (id !== 'prep') return;
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var missP = S.items.filter(function (it) { return it.ok && !S.prep.selMap[it.i]; });
      if (S.prep.sel.length < okN) { addErr('prep-miss', '물품 준비 누락 — ' + (missP[0] ? missP[0].name : '필수 물품') + ' 등 ' + missP.length + '개가 빠졌어요 (−2)', 'prep-miss', 2); return; }
      completeStep('물품 준비 완료'); return;
    }
    /* ── 2/11 손위생·대상자 확인·설명·사정 ── */
    if (act === 'bst-ask-opt') {
      if (id !== 'check') return;
      var ak = el.getAttribute('data-k'); S.check.ask = ak;
      if (ak === 'open') { S.check.askOk = true; fx('tap'); toast('개방형 질문 ✓ — “성함이 어떻게 되세요?”', 'ok'); }
      else { S.check.askOk = false; addErr('ask-closed', '폐쇄형 질문 — “OOO 님이세요?”라고 물으면 동명이인·대상자 오인을 막을 수 없습니다. 개방형 질문으로 성함을 확인합니다 (−2)', 'ask-closed', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-refuse-opt') {
      if (id !== 'check') return;
      var rk = el.getAttribute('data-k'); S.check.ev = rk;
      if (rk === 'explain') { S.check.evOk = true; fx('tap'); toast('설명·지지 후 처방 변경은 담당 의사와 상의하도록 안내 ✓', 'ok'); }
      else if (rk === 'force') { S.check.evOk = false; addErr('refuse-force', '거부하는 환자를 강제로 눌러 주사 — 환자의 권리를 존중하고 불안을 완화할 설명이 먼저입니다 (−2)', 'refuse-wrong', 2); }
      else if (rk === 'dismiss') { S.check.evOk = false; addErr('refuse-dismiss', '“알아서 하세요” — 지지·설명이 필요합니다. 주사 이유와 통증 완화법을 설명하고 담당과 상의하도록 안내합니다 (−2)', 'refuse-wrong', 2); }
      else { S.check.evOk = false; addErr('refuse-switch', '임의로 경구약으로 변경 — 처방 변경은 의사만 할 수 있습니다. 담당 의사와 상의하도록 안내합니다 (−2)', 'refuse-wrong', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-check-row') {
      if (id !== 'check') return;
      var ck0 = el.getAttribute('data-k'); S.check.rows[ck0] = !S.check.rows[ck0]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '손위생 누락 — 대상자 확인 전 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'check-hyg', 2); return; }
      if (!S.check.askOk) { addErr('check-ask', '대상자 확인(개방형 질문) 누락 — “성함이 어떻게 되세요?”라고 개방형으로 물어 입원팔찌·등록번호를 대조해야 합니다 (−2)', 'check-ask', 2); return; }
      if (S.refuse && !S.check.evOk) { addErr('check-refuse', '주사 공포·거부 대응 누락 — 이유와 통증 완화법을 설명하고 처방 변경은 담당 의사와 상의하도록 안내해야 합니다 (−2)', 'check-refuse', 2); return; }
      var missC = CHECK_ROWS.filter(function (r) { return !S.check.rows[r[0]]; });
      if (missC.length) { addErr('check-rows', '대상자 확인·설명·사정 누락 — ' + missC[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'check-rows-' + missC[0][0], 2); return; }
      completeStep('손위생·대상자 확인·설명·사정 완료'); return;
    }
    /* ── 3/11 손가락 소독·건조·측면 선택 ── */
    if (act === 'bst-allergy-opt') {
      if (id !== 'finger') return;
      var ek = el.getAttribute('data-k'); S.finger.ev = ek;
      if (ek === 'alt') { S.finger.evOk = true; fx('tap'); toast('대체 소독(비누와 물·다른 소독제 담당 확인)·발진 보고 ✓', 'ok'); }
      else if (ek === 'same') { S.finger.evOk = false; addErr('allergy-same', '알코올 접촉 피부염 병력 — 같은 알코올 솜을 계속 쓰면 피부염이 악화됩니다. 다른 소독제·비누와 물 세정을 담당에게 확인해 사용하고 보고합니다 (−2)', 'allergy-wrong', 2); }
      else if (ek === 'rub') { S.finger.evOk = false; addErr('allergy-rub', '가렵다는 말을 무시하고 문지름 — 접촉 피부염을 사정하고 대체 소독·보고가 필요합니다 (−2)', 'allergy-wrong', 2); }
      else { S.finger.evOk = false; addErr('allergy-antihist', '항히스타민제를 임의로 먹임 — 처방 없는 투약은 금지입니다. 대체 소독제를 담당에게 확인하고 발진 부위를 기록·보고합니다 (−2)', 'allergy-wrong', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-finger-row') {
      if (id !== 'finger') return;
      var fk = el.getAttribute('data-k');
      if (!S.finger.rows[fk]) {
        if (fk === 'gloves' && !S.finger.rows.inspect) { toast('먼저 채혈할 손가락의 피부 상태를 확인하세요', 'info'); return; }
        if (fk === 'alcohol' && !S.finger.rows.gloves) { toast('먼저 청결 장갑을 착용하세요', 'info'); return; }
        if (fk === 'dry' && !S.finger.rows.alcohol) { toast('먼저 알코올 솜으로 채혈 부위를 소독하세요', 'info'); return; }
      }
      S.finger.rows[fk] = !S.finger.rows[fk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-finger-site') {
      if (id !== 'finger') return;
      var fsk = el.getAttribute('data-k');
      var fsp = FINGER_SPOTS.filter(function (x) { return x[0] === fsk; })[0];
      if (!fsp) return;
      S.finger.site = fsk;
      if (fsp[4]) { S.finger.siteOk = true; fx('tap'); toast(fsp[3] + ' 선택 ✓ — 손가락 끝 중앙이 아닌 측면에서 채혈합니다', 'ok'); }
      else { S.finger.siteOk = false; addErr('finger-center', '손가락 끝 중앙 채혈 — 끝 중앙은 신경말단이 많아 통증이 크고 혈류가 적습니다. 손가락 측면(옆면)에서 채혈합니다 (−2)', 'finger-center', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-finger-wet') {
      if (id !== 'finger') return;
      S.finger.wetPen = true;
      addErr('finger-wet', '알코올이 젖은 채 채혈 — 알코올이 혈액을 희석해 혈당이 실제보다 낮게 측정되고 통증도 커집니다. 마른 거즈로 완전히 건조한 뒤 채혈합니다 (−2)', 'finger-wet', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-finger-done') {
      if (id !== 'finger') return;
      if (S.allergy && !S.finger.evOk) { addErr('allergy-miss', '알레르기 병력 대응 누락 — 대체 소독(비누와 물·다른 소독제 담당 확인)과 보고가 필요합니다 (−2)', 'allergy-miss', 2); return; }
      var missF = FINGER_ROWS.filter(function (r) { return !S.finger.rows[r[0]]; });
      if (missF.length) { addErr('finger-rows', '손가락 소독·건조 누락 — ' + missF[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'finger-rows-' + missF[0][0], 2); return; }
      if (!S.finger.siteOk) {
        if (S.finger.site) addErr('finger-site-miss', '채혈 부위 오류 — 손가락 끝 중앙이 아닌 측면에서 채혈해야 합니다 (−2)', 'finger-site-miss', 2);
        else addErr('finger-site-none', '채혈 부위 선택 누락 — 손가락 그림에서 측면을 선택해야 합니다 (−2)', 'finger-site-none', 2);
        return;
      }
      completeStep('손가락 소독·완전 건조·측면 선택 완료'); return;
    }
    /* ── 4/11 채혈·첫 방울 닦기·둘째 방울 측정 ── */
    if (act === 'bst-lance-prick') {
      if (id !== 'lancing') return;
      if (!S.lance.lancet) { S.lance.lancet = true; fx('snap'); toast('손가락 측면 천자 완료 — 혈액 한 방울', 'ok'); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-lance-wipe') {
      if (id !== 'lancing') return;
      if (!S.lance.lancet) { toast('먼저 채혈침으로 손가락 측면을 천자하세요', 'info'); return; }
      if (!S.lance.wipe) { S.lance.wipe = true; fx('swab'); toast('첫 번째 혈액 방울을 마른 거즈로 닦아냄 ✓', 'ok'); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-lance-apply') {
      if (id !== 'lancing') return;
      if (!S.lance.wipe) { toast('먼저 첫 번째 혈액 방울을 마른 거즈로 닦아내세요', 'info'); return; }
      if (!S.lance.apply) { S.lance.apply = true; fx('tap'); toast('두 번째 방울을 검사지에 흡입 ✓', 'ok'); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-lance-read') {
      if (id !== 'lancing') return;
      if (!S.lance.apply) { toast('먼저 두 번째 방울을 검사지에 흡입시키세요', 'info'); return; }
      if (!S.lance.read) { S.lance.read = true; S.times.measured = hhmmNow(); fx('beep_temp'); toast('혈당 판독 — ' + S.bg + ' mg/dL (' + BG_LEVEL_LABEL[S.bgLevel] + ')', 'ok'); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-lance-first') {
      if (id !== 'lancing') return;
      S.lance.firstDrop = true;
      addErr('lance-first', '첫 번째 혈액 방울을 그대로 측정 — 첫 방울은 피부 표면의 오염·조직액이 섞일 수 있어 마른 거즈로 닦아내고 두 번째 방울로 측정합니다 (−2)', 'lance-first', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-lance-squeeze') {
      if (id !== 'lancing') return;
      S.lance.squeeze = true;
      addErr('lance-squeeze', '손가락을 세게 쥐어짜기 — 조직액이 섞여 혈당이 희석·오차가 생기고 멍이 듭니다. 손가락을 아래로 향한 채 가볍게 마사지합니다 (−2)', 'lance-squeeze', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-lance-done') {
      if (id !== 'lancing') return;
      var l0 = S.lance;
      if (!l0.lancet) { addErr('lance-miss', '채혈 누락 — 채혈침으로 손가락 측면을 천자해야 합니다 (−2)', 'lance-miss', 2); return; }
      if (!l0.wipe) { addErr('lance-wipe-miss', '첫 방울 닦기 누락 — 첫 번째 방울은 마른 거즈로 닦아내고 두 번째 방울로 측정합니다 (−2)', 'lance-wipe-miss', 2); return; }
      if (!l0.apply) { addErr('lance-apply-miss', '검사지 흡입 누락 — 두 번째 방울을 검사지에 흡입시켜야 합니다 (−2)', 'lance-apply-miss', 2); return; }
      if (!l0.read) { addErr('lance-read-miss', '혈당 판독 누락 — 혈당측정기로 수치를 확인해야 합니다 (−2)', 'lance-read-miss', 2); return; }
      completeStep('채혈·혈당 판독 완료 — ' + S.bg + ' mg/dL'); return;
    }
    /* ── 5/11 혈당 수치 해석·분기 대응 ── */
    if (act === 'bst-level-opt') {
      if (id !== 'interpret') return;
      var lk = el.getAttribute('data-k'); S.interp.pick = lk;
      if (lk === S.bgLevel) { S.interp.ok = true; fx('tap'); toast(BG_LEVEL_LABEL[S.bgLevel] + ' ✓ — 수치 해석 정확', 'ok'); }
      else { S.interp.ok = false; addErr('level-wrong', '혈당 수치 해석 오류 — ' + S.bg + ' mg/dL는 ' + BG_LEVEL_LABEL[S.bgLevel] + '입니다. 기준(저혈당 <70 · 정상 70~180 · 고혈당 >180)을 확인하세요 (−2)', 'level-wrong', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-gdm-opt') {
      if (id !== 'interpret') return;
      var gk = el.getAttribute('data-k'); S.interp.ev = gk;
      if (gk === 'explain') { S.interp.evOk = true; fx('tap'); toast('임신성 당뇨 기준(153 mg/dL)·병원 목표 설명·재측정 계획 ✓', 'ok'); }
      else if (gk === 'reassure') { S.interp.evOk = false; addErr('gdm-reassure', '정상이니 신경 쓰지 말라고 함 — 임신성 당뇨 기준(식후 2시간 153 mg/dL)과 병원 목표 설명이 필요합니다 (−2)', 'gdm-wrong', 2); }
      else if (gk === 'insulin') { S.interp.evOk = false; addErr('gdm-insulin', '바로 인슐린 주사 — 처방·목표 확인 없이 투약할 수 없습니다. 기준 설명·식이·재측정 계획과 담당 상의가 먼저입니다 (−2)', 'gdm-wrong', 2); }
      else { S.interp.evOk = false; addErr('gdm-skip', '혈당 측정 불필요 — 임신성 당뇨는 정기 추적·재측정이 필요합니다 (−2)', 'gdm-wrong', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-interp-row') {
      if (id !== 'interpret') return;
      var ik = el.getAttribute('data-k'); S.interp.rows[ik] = !S.interp.rows[ik]; fx('tap');
      if (ik === 'report' && S.interp.rows[ik] && (S.bgLevel !== 'normal' || S.gdm) && !S.times.reported) S.times.reported = hhmmNow();
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-low-insulin') {
      if (id !== 'interpret') return;
      S.interp.lowInsulin = true;
      addErr('low-insulin', '저혈당 시 인슐린 강행 — 혈당 70 mg/dL 미만에서는 인슐린을 투여하지 않습니다. 15g 당질 제공·15분 후 재측정·담당에게 즉시 보고합니다 (−2)', 'low-insulin', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-dka-random') {
      if (id !== 'interpret') return;
      S.interp.dkaRandom = true;
      addErr('dka-random', 'DKA 의심 시 인슐린 임의 추가 주사 — 처방 없는 증량·추가는 금지입니다. 즉시 보고하고 케톤·ABGA·전해질 검사와 수액·인슐린 처방을 준비합니다 (−2)', 'dka-random', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-high-ignore') {
      if (id !== 'interpret') return;
      S.interp.highIgnore = true;
      addErr('high-ignore', '슬라이딩 스케일 무시 — 고혈당(180 mg/dL 초과)에서는 처방 슬라이딩 스케일로 추가 단위를 계산해 투여합니다. 계산 누락은 혈당 조절 실패를 부릅니다 (−2)', 'high-ignore', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-interp-done') {
      if (id !== 'interpret') return;
      if (!S.interp.ok) {
        if (!S.interp.pick) addErr('interp-level-miss', '혈당 해석 누락 — 측정 혈당 ' + S.bg + ' mg/dL를 기준에 따라 해석해야 합니다 (−2)', 'interp-level-miss', 2);
        else addErr('interp-level-miss', '혈당 해석 오류 — ' + S.bg + ' mg/dL는 ' + BG_LEVEL_LABEL[S.bgLevel] + '입니다 (−2)', 'interp-level-miss', 2);
        return;
      }
      if (S.gdm && !S.interp.evOk) { addErr('gdm-miss', '임신성 당뇨 기준·목표 설명 누락 — 기준과 병원 목표, 식이·재측정 계획을 설명해야 합니다 (−2)', 'gdm-miss', 2); return; }
      if (!interpRowsAllOn()) {
        var missI = interpRows().filter(function (r) { return !S.interp.rows[r[0]]; });
        addErr('interp-rows', '분기 대응 누락 — ' + missI[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'interp-rows-' + missI[0][0], 2);
        return;
      }
      completeStep('혈당 해석·분기 대응 완료 — ' + BG_LEVEL_LABEL[S.bgLevel] + (S.held ? ' · 인슐린 보류' : ' · ' + S.dose + '단위'));
      return;
    }
    /* ── 6/11 인슐린 펜 5R·유효기간·혼합 ── */
    if (act === 'bst-pen-row') {
      if (id !== 'pen' || S.held) return;
      var pk = el.getAttribute('data-k'); S.pen.rows[pk] = !S.pen.rows[pk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-edu-opt') {
      if (id !== 'pen' || S.held) return;
      var qk = el.getAttribute('data-k'); S.pen.ev = qk;
      if (qk === 'one') { S.pen.evOk = true; fx('tap'); toast('1회용·매번 새 바늘 교체 설명 + 시범 후 직접 시행 확인 ✓', 'ok'); }
      else if (qk === 'week') { S.pen.evOk = false; addErr('edu-week', '“일주일 정도는 쓸 수 있어요” — 바늘 재사용은 감염·경결·용량 오류를 일으킵니다. 1회용이며 매번 새 바늘로 교체해야 한다고 설명합니다 (−2)', 'edu-wrong', 2); }
      else if (qk === 'only') { S.pen.evOk = false; addErr('edu-only', '설명만 하고 끝냄 — 시범 후 환자가 직접 시행하도록 확인해야 합니다 (−2)', 'edu-wrong', 2); }
      else { S.pen.evOk = false; addErr('edu-anywhere', '복부 아무 곳이나 찌르라고 함 — 배꼽 5cm 이상 이격·윤번제를 교육해야 합니다 (−2)', 'edu-wrong', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-mix-opt') {
      if (id !== 'pen' || S.held) return;
      var mk = el.getAttribute('data-k'); S.pen.mix = mk;
      var good = (S.penType === 'nph') ? 'roll' : 'clear';
      if (mk === good) {
        S.pen.mixOk = true; fx('tap');
        toast(S.penType === 'nph' ? '부드럽게 굴려 혼합 ✓ — 혼탁형(NPH) 균일 혼합' : '맑은 용액 그대로 사용 ✓', 'ok');
      } else if (mk === 'shake') {
        S.pen.mixOk = false; addErr('mix-shake', '펜을 세게 흔들기 — 거품·기포로 용량 오류와 단백 변성을 일으킵니다. 혼탁형(NPH)은 손바닥 사이로 부드럽게 굴려 혼합합니다 (−2)', 'mix-shake', 2);
      } else if (mk === 'none') {
        S.pen.mixOk = false; addErr('mix-none', '혼탁형(NPH)을 섞지 않고 그대로 사용 — 농도가 불균일해 혈당 조절이 안 됩니다. 부드럽게 굴려 충분히 혼합합니다 (−2)', 'mix-none', 2);
      } else {
        S.pen.mixOk = false; addErr('mix-roll', '맑은 용액을 굴려 혼합 — 맑은 용액은 혼합이 필요 없습니다. 세게 흔들면 기포로 용량 오류가 생깁니다 (−2)', 'mix-roll', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-pen-done') {
      if (id !== 'pen') return;
      if (S.held) { completeStep('인슐린 투여 보류 (' + heldLabel() + ')'); return; }
      var missP = PEN_ROWS.filter(function (r) { return !S.pen.rows[r[0]]; });
      if (missP.length) { addErr('pen-rows', '인슐린 펜 확인 누락 — ' + missP[0][1].replace(/^[①②③④⑤⑥]\s*/, '') + ' (−2)', 'pen-rows-' + missP[0][0], 2); return; }
      if (S.edu && !S.pen.evOk) { addErr('pen-edu-miss', '펜 바늘 교육 누락 — 바늘은 1회용·매번 교체, 시범 후 직접 시행 확인이 필요합니다 (−2)', 'pen-edu-miss', 2); return; }
      if (!S.pen.mixOk) { addErr('pen-mix-miss', '약액 확인 누락 — ' + (S.penType === 'nph' ? '혼탁형(NPH)은 부드럽게 굴려 혼합해야 합니다' : '맑은 용액은 혼합하지 않고 그대로 사용합니다') + ' (−2)', 'pen-mix-miss', 2); return; }
      completeStep('인슐린 펜 5R·유효기간·약액 확인 완료'); return;
    }
    /* ── 7/11 새 니들·프라이밍·다이얼 ── */
    if (act === 'bst-pr-needle') {
      if (id !== 'prime' || S.held) return;
      S.prime.needle = !S.prime.needle; fx(S.prime.needle ? 'snap' : 'tap');
      if (S.prime.needle) toast('새 펜 니들 체결 ✓ — 외캡·내캡 제거', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-dial-minus' || act === 'bst-dial-plus' || act === 'bst-dial-plus5') {
      if (id !== 'prime' || S.held) return;
      var dd = act === 'bst-dial-plus' ? 1 : (act === 'bst-dial-plus5' ? 5 : -1);
      S.prime.dial = clamp((S.prime.dial || 0) + dd, 0, 30); fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-prime-press') {
      if (id !== 'prime' || S.held) return;
      var pr0 = S.prime;
      if (!pr0.needle) { toast('먼저 새 펜 니들을 체결하세요', 'info'); return; }
      if (pr0.dial === 2) {
        if (!pr0.primed) { pr0.primed = true; pr0.drop = true; fx('syringe_push'); toast('2단위 프라이밍 완료 — 바늘 끝에 약액 한 방울 확인 ✓', 'ok'); }
        else toast('이미 프라이밍을 완료했습니다 — 다이얼을 처방 단위로 맞추세요', 'info');
      } else if (pr0.dial === 0) { toast('다이얼이 0단위입니다 — 2단위로 맞춘 뒤 프라이밍하세요', 'info'); }
      else { toast('프라이밍은 2단위로 시행합니다 — 현재 ' + pr0.dial + '단위 (2단위로 맞추세요)', 'info'); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-prime-skip') {
      if (id !== 'prime' || S.held) return;
      S.prime.skipPen = true;
      addErr('prime-skip', '프라이밍 생략 — 공기 빼기(2단위) 없이 주입하면 바늘 안 공기 때문에 실제 투여량이 부족하고 약액 배출도 확인할 수 없습니다 (−2)', 'prime-skip', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-prime-done') {
      if (id !== 'prime') return;
      if (S.held) { completeStep('인슐린 투여 보류 (' + heldLabel() + ')'); return; }
      if (!S.prime.needle) { addErr('prime-needle', '새 펜 니들 체결 누락 — 매번 새 1회용 펜 니들을 체결해야 합니다 (−2)', 'prime-needle', 2); return; }
      if (!S.prime.primed || !S.prime.drop) { addErr('prime-skip', '프라이밍 생략 — 2단위 공기 빼기와 바늘 끝 물방울 확인을 시행해야 합니다 (−2)', 'prime-skip', 2); return; }
      if (S.prime.dial !== S.dose) { addErr('prime-dose', '인슐린 단위(다이얼) 오설정 — 처방은 ' + S.dose + '단위인데 다이얼이 ' + S.prime.dial + '단위입니다. 5R·용량 창을 소리 내어 확인합니다 (−2)', 'prime-dose', 2); return; }
      completeStep('프라이밍 2단위·용량 ' + S.dose + '단위 설정 완료'); return;
    }
    /* ── 8/11 주사 부위 선택·윤번제·소독·건조 ── */
    if (act === 'bst-region-opt') {
      if (id !== 'site' || S.held) return;
      var rgk = el.getAttribute('data-k'); S.site.region = rgk;
      if (rgk === 'abdomen') { S.site.regionOk = true; fx('tap'); toast('복부 피하주사 · 이전 우측 복부와 윤번제 ✓', 'ok'); }
      else if (rgk === 'arm') { S.site.regionOk = false; addErr('region-wrong', '상완 바깥쪽 — 이번 처방은 복부 피하주사입니다. 처방 부위를 확인하고 이전 부위와 다른 복부 지점을 선택합니다 (−2)', 'region-wrong', 2); }
      else { S.site.regionOk = false; addErr('region-wrong', '허벅지 앞·바깥쪽 — 이번 처방은 복부 피하주사입니다. 처방 부위를 확인하고 이전 부위와 다른 복부 지점을 선택합니다 (−2)', 'region-wrong', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-site-row') {
      if (id !== 'site' || S.held) return;
      var srk = el.getAttribute('data-k');
      if (!S.site.rows[srk]) {
        if (srk === 'alcohol' && !S.site.rows.inspect) { toast('먼저 주사 부위 피부를 사정하세요', 'info'); return; }
        if (srk === 'dry' && !S.site.rows.alcohol) { toast('먼저 알코올 솜으로 주사 부위를 소독하세요', 'info'); return; }
      }
      S.site.rows[srk] = !S.site.rows[srk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-site-spot') {
      if (id !== 'site' || S.held) return;
      var ssk = el.getAttribute('data-k');
      var ssp = SITE_SPOTS.filter(function (x) { return x[0] === ssk; })[0];
      if (!ssp) return;
      S.site.spot = ssk;
      if (ssp[4]) { S.site.spotOk = true; fx('tap'); toast(ssp[3] + ' 선택 ✓', 'ok'); }
      else {
        S.site.spotOk = false;
        var smsg;
        if (ssk === 'prev') smsg = '이전 주사 부위 반복 — 같은 부위 반복은 지방비대(경결)를 일으킵니다. 윤번제로 다른 부위를 선택합니다 (−2)';
        else if (ssk === 'umb') smsg = '배꼽 바로 옆 주사 — 배꼽에서 2~5cm 이내는 피해 5cm 이상 떨어진 부위에 주사합니다 (−2)';
        else smsg = '경결(딱딱한 혹) 부위 — 흡수가 불규칙하고 통증이 있어 피합니다. 다른 부위를 선택합니다 (−2)';
        addErr('site-spot-' + ssk, smsg, 'site-spot-' + ssk, 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-site-done') {
      if (id !== 'site') return;
      if (S.held) { completeStep('인슐린 투여 보류 (' + heldLabel() + ')'); return; }
      if (!S.site.regionOk) { addErr('site-region-miss', '주사 부위 선택 누락·오류 — 이번 처방은 복부 피하주사입니다 (−2)', 'site-region-miss', 2); return; }
      if (!S.site.spotOk) {
        if (S.site.spot === 'prev') addErr('site-spot-miss', '이전 주사 부위 반복 — 윤번제로 다른 부위를 선택해야 합니다 (−2)', 'site-spot-miss', 2);
        else if (S.site.spot === 'umb') addErr('site-spot-miss', '배꼽 바로 옆 주사 — 배꼽에서 2~5cm 이상 떨어진 부위에 주사해야 합니다 (−2)', 'site-spot-miss', 2);
        else if (S.site.spot === 'lip') addErr('site-spot-miss', '경결 부위 주사 — 경결·멍·출혈 부위는 피해야 합니다 (−2)', 'site-spot-miss', 2);
        else addErr('site-spot-miss', '주사 지점 선택 누락 — 복부 그림에서 올바른 지점을 선택해야 합니다 (−2)', 'site-spot-miss', 2);
        return;
      }
      var missS = SITE_ROWS.filter(function (r) { return !S.site.rows[r[0]]; });
      if (missS.length) { addErr('site-rows', '주사 부위 준비 누락 — ' + missS[0][1].replace(/^[①②③]\s*/, '') + ' (−2)', 'site-rows-' + missS[0][0], 2); return; }
      completeStep('주사 부위 선택·소독·건조 완료'); return;
    }
    /* ── 9/11 90° 주입·10초 유지 ── */
    if (act === 'bst-inj-pinch') {
      if (id !== 'inject' || S.held) return;
      S.inject.pinch = !S.inject.pinch; fx('tap');
      if (S.inject.pinch) toast('피부 주름 잡기 ✓ — 피부를 잡아올려 천자합니다', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-angle-opt') {
      if (id !== 'inject' || S.held) return;
      var ak2 = el.getAttribute('data-k'); S.inject.angle = ak2;
      if (ak2 === '90') { S.inject.angleOk = true; fx('tap'); toast('90° 수직 천자 ✓ — 피부를 잡아올려 수직으로', 'ok'); }
      else if (ak2 === '45') { S.inject.angleOk = false; addErr('angle-45', '45° 천자 — 45°는 마른 사람(피부가 얇은 경우)에만 사용합니다. 이 대상자는 피부를 잡아올려 90° 수직으로 천자합니다 (−2)', 'angle-wrong', 2); }
      else { S.inject.angleOk = false; addErr('angle-15', '15° 얕은 천자 — 인슐린이 피하층에 전달되지 않습니다. 90° 수직으로 천자합니다 (−2)', 'angle-wrong', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-inj-insert') {
      if (id !== 'inject' || S.held) return;
      if (!S.inject.angleOk) { toast('먼저 90° 수직 주사 각도를 선택하세요', 'info'); return; }
      if (!S.inject.insert) { S.inject.insert = true; fx('tap'); toast('90° 수직 천자 완료', 'ok'); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-inj-press') {
      if (id !== 'inject' || S.held) return;
      if (!S.inject.insert) { toast('먼저 90° 수직으로 천자하세요', 'info'); return; }
      if (!S.inject.press) { S.inject.press = true; startHold(); return; }
      toast('주입 버튼을 끝까지 누른 상태를 유지하세요', 'info');
      return;
    }
    if (act === 'bst-inj-early') {
      if (id !== 'inject' || S.held) return;
      if (S.inject.press && !S.inject.holdDone && S.inject.holdRun) {
        S.inject.holdRun = false; S.inject.earlyPen = true; S.inject.pull = true;
        addErr('inj-early', '10초 미만 조기 발거 — 주입 후 10초 유지하지 않고 바늘을 빼면 약액이 누출되어 실제 투여량이 부족합니다. 10초간 바늘을 꽂은 채 유지합니다 (−2)', 'inj-early', 2);
        paintOverlay(); paintCta(); instRefresh();
      }
      return;
    }
    if (act === 'bst-inj-pull') {
      if (id !== 'inject' || S.held) return;
      if (!S.inject.press) { toast('먼저 주입 버튼을 끝까지 누르세요', 'info'); return; }
      if (!S.inject.holdDone) { toast('아직 10초 유지 중입니다 — 10초가 지난 뒤 바늘을 빼세요', 'info'); return; }
      if (!S.inject.pull) { S.inject.pull = true; fx('swab'); toast('바늘을 뽑고 마른 거즈로 가볍게 눌러 지혈 ✓', 'ok'); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-inj-done') {
      if (id !== 'inject') return;
      if (S.held) { completeStep('인슐린 투여 보류 (' + heldLabel() + ')'); return; }
      if (!S.inject.pinch) { addErr('inj-pinch-miss', '피부 잡기 누락 — 피부를 잡아올려 천자해야 합니다 (필요 시) (−2)', 'inj-pinch-miss', 2); return; }
      if (!S.inject.angleOk) { addErr('inj-angle-miss', '주사 각도 누락·오류 — 피부를 잡아올려 90° 수직으로 천자해야 합니다 (−2)', 'inj-angle-miss', 2); return; }
      if (!S.inject.insert) { addErr('inj-insert-miss', '천자 누락 — 90° 수직으로 천자해야 합니다 (−2)', 'inj-insert-miss', 2); return; }
      if (!S.inject.press) { addErr('inj-press-miss', '주입 버튼 누름 누락 — 주입 버튼을 끝까지 눌러야 합니다 (−2)', 'inj-press-miss', 2); return; }
      if (!S.inject.holdDone) { addErr('inj-hold-miss', '10초 유지 누락 — 주입 후 10초간 바늘을 꽂은 채 유지해야 약액 누출을 막습니다 (−2)', 'inj-hold-miss', 2); return; }
      if (!S.inject.pull) { addErr('inj-pull-miss', '바늘 빼기 누락 — 10초 유지 후 바늘을 뽑고 마른 거즈로 가볍게 눌러야 합니다 (−2)', 'inj-pull-miss', 2); return; }
      completeStep('90° 주입·10초 유지 완료'); return;
    }
    /* ── 10/11 폐기·마무리 손위생·교육 ── */
    if (act === 'bst-fin-row') {
      if (id !== 'finish') return;
      var frk = el.getAttribute('data-k'); S.finish.rows[frk] = !S.finish.rows[frk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-fin-recap') {
      if (id !== 'finish') return;
      S.finish.recap = true;
      addErr('fin-recap', '펜 니들 리캡 — 사용한 바늘에 캡을 다시 씌우면 찔림·감염 위험이 있습니다. 안전하게 분리해 손상성 폐기물통에 즉시 버립니다 (−2)', 'fin-recap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-fin-trash') {
      if (id !== 'finish') return;
      S.finish.trash = true;
      addErr('fin-trash', '손상성 폐기물 오분리 — 주사바늘·채혈침은 일반 쓰레기통이 아닌 손상성(날카로운) 폐기물통에 즉시 버립니다 (−2)', 'fin-trash', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-hyg-fin') { if (id !== 'finish') return; openHyg('fin', 'soap'); return; }
    if (act === 'bst-finish-done') {
      if (id !== 'finish') return;
      var missFr = finRows().filter(function (r) { return !S.finish.rows[r[0]]; });
      if (missFr.length) { addErr('fin-rows', '폐기·교육 누락 — ' + missFr[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'fin-rows-' + missFr[0][0], 2); return; }
      if (S.hygList.fin.count < 1) { addErr('fin-hyg', '마무리 손위생 누락 — 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'fin-hyg', 2); return; }
      completeStep('폐기·마무리 손위생·저혈당 교육 완료'); return;
    }
    if (act === 'bst-held-next') {
      if (S.held && (id === 'pen' || id === 'prime' || id === 'site' || id === 'inject')) {
        completeStep('인슐린 투여 보류 (' + heldLabel() + ')');
      }
      return;
    }
    /* ── 11/11 간호기록지 ── */
    if (act === 'bst-open-record') { if (id !== 'finish' && id !== 'recordstep') return; fx('tap'); openRecord(); return; }
    if (act === 'bst-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'bst-rec-check') {
      var ci2 = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.bst-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci2] = !S.record.checks[ci2]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.bst-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'bst-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.bst-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.bst-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'bst-rec-submit') {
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
  function interpRowsState() {
    var o = {};
    interpRows().forEach(function (r) { o[r[0]] = !!S.interp.rows[r[0]]; });
    return o;
  }
  function finRowsState() {
    var o = {};
    finRows().forEach(function (r) { o[r[0]] = !!S.finish.rows[r[0]]; });
    return o;
  }
  function debugInfo() {
    if (!S) return null;
    var i = curStepIdx();
    var hyAct = hygState();
    var c = S.check, f = S.finger, l = S.lance, it = S.interp, pn = S.pen, pr = S.prime, st = S.site, j = S.inject;
    return {
      engine: 'bstsim2', version: VERSION, id: 22, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, caseId: S.caseId, caseNote: S.caseNote, emr: S.emr, rxText: S.rxText, records: S.record.note,
      bg: S.bg, bgLevel: S.bgLevel, bgLabel: BG_LEVEL_LABEL[S.bgLevel], baseDose: S.baseDose, slidingExtra: S.slidingExtra, dose: S.dose,
      held: !!S.held, heldReason: S.heldReason, heldLabel: S.held ? heldLabel() : '',
      penType: S.penType, penName: S.penName, prevSite: S.prevSite,
      peds: !!S.peds, pregnant: !!S.pregnant, allergy: !!S.allergy, refuse: !!S.refuse, dka: !!S.dka, gdm: !!S.gdm, edu: !!S.edu,
      times: Object.assign({}, S.times),
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { ask: c.ask, askOk: !!c.askOk, rows: Object.assign({}, c.rows), ev: c.ev, evOk: !!c.evOk, ready: checkReady() },
      finger: { rows: Object.assign({}, f.rows), ev: f.ev, evOk: !!f.evOk, site: f.site, siteOk: !!f.siteOk, wetPen: !!f.wetPen, ready: fingerReady() },
      lance: { lancet: !!l.lancet, wipe: !!l.wipe, apply: !!l.apply, read: !!l.read, firstDrop: !!l.firstDrop, squeeze: !!l.squeeze, ready: lanceReady() },
      interp: { pick: it.pick, ok: !!it.ok, rows: interpRowsState(), rowKeys: interpRows().map(function (r) { return r[0]; }), ev: it.ev, evOk: !!it.evOk, lowInsulin: !!it.lowInsulin, dkaRandom: !!it.dkaRandom, highIgnore: !!it.highIgnore, ready: interpReady() },
      pen: { rows: Object.assign({}, pn.rows), mix: pn.mix, mixOk: !!pn.mixOk, ev: pn.ev, evOk: !!pn.evOk, ready: penReady() },
      prime: { needle: !!pr.needle, dial: pr.dial, primed: !!pr.primed, drop: !!pr.drop, skipPen: !!pr.skipPen, target: S.dose, ready: primeReady() },
      site: { region: st.region, regionOk: !!st.regionOk, spot: st.spot, spotOk: !!st.spotOk, rows: Object.assign({}, st.rows), ready: siteReady() },
      inject: { pinch: !!j.pinch, angle: j.angle, angleOk: !!j.angleOk, insert: !!j.insert, press: !!j.press, holdRun: !!j.holdRun, holdDone: !!j.holdDone, holdRemain: Math.round((j.holdRemain || 0) * 100) / 100, pull: !!j.pull, earlyPen: !!j.earlyPen, ready: injectReady() },
      finish: { rows: finRowsState(), rowKeys: finRows().map(function (r) { return r[0]; }), recap: !!S.finish.recap, trash: !!S.finish.trash, ready: finishReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, totalChecks: recordChecks().length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function prefillThrough(n) {
    if (n >= 1) {
      S.check = { ask: 'open', askOk: true, rows: { band: true, explain: true, fasting: true, prevsite: true, hypo: true }, ev: S.refuse ? 'explain' : '', evOk: !!S.refuse };
      S.hygList.main.count = Math.max(1, S.hygList.main.count);
    }
    if (n >= 2) {
      S.finger = { rows: { inspect: true, gloves: true, alcohol: true, dry: true }, ev: S.allergy ? 'alt' : '', evOk: !!S.allergy, site: 'idx_side', siteOk: true, wetPen: false };
    }
    if (n >= 3) {
      S.lance = { lancet: true, wipe: true, apply: true, read: true, firstDrop: false, squeeze: false };
      if (!S.times.measured) S.times.measured = hhmmNow();
    }
    if (n >= 4) {
      S.interp = { pick: S.bgLevel, ok: true, rows: {}, ev: S.gdm ? 'explain' : '', evOk: !!S.gdm, lowInsulin: false, dkaRandom: false, highIgnore: false };
      interpRows().forEach(function (r) { S.interp.rows[r[0]] = true; });
      if ((S.bgLevel !== 'normal' || S.gdm) && !S.times.reported) S.times.reported = hhmmNow();
    }
    if (n >= 5) {
      S.pen = { rows: { r_patient: true, r_drug: true, r_dose: true, r_route: true, r_time: true, exp: true }, mix: S.penType === 'nph' ? 'roll' : 'clear', mixOk: true, ev: S.edu ? 'one' : '', evOk: !!S.edu };
    }
    if (n >= 6) {
      S.prime = { needle: true, dial: S.dose, primed: true, drop: true, skipPen: false };
    }
    if (n >= 7) {
      S.site = { region: 'abdomen', regionOk: true, spot: 'lu', spotOk: true, rows: { inspect: true, alcohol: true, dry: true } };
    }
    if (n >= 8) {
      S.inject = { pinch: true, angle: '90', angleOk: true, insert: true, press: true, holdRun: false, holdDone: true, holdStartAt: 0, holdRemain: 0, holdDur: 10.0, pull: true, earlyPen: false };
    }
    if (n >= 9) {
      S.finish = { rows: {}, recap: false, trash: false };
      finRows().forEach(function (r) { S.finish.rows[r[0]] = true; });
      S.hygList.fin.count = Math.max(1, S.hygList.fin.count);
    }
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.complete = null;
    S.hygList = { main: newHyg(), fin: newHyg() };
    S.check = newCheck(); S.finger = newFinger(); S.lance = newLance(); S.interp = newInterp(); S.pen = newPen(); S.prime = newPrime(); S.site = newSite(); S.inject = newInject(); S.finish = newFinish(); S.record = newRecord();
    S.times = { start: hhmmNow(), measured: '', reported: '' };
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
    S.hygList.main.count = Math.max(1, S.hygList.main.count); S.hygList.fin.count = Math.max(1, S.hygList.fin.count);
    prefillThrough(9);
  }

  window.NS_BSTSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 22; } catch (e) { return false; }
    },
    active: function () { return !!M && !M.dead; },
    mount: mount, unmount: unmount,
    debugInfo: debugInfo, jump: jump,
    api: {
      state: function () { return S; },
      refresh: function () { paintAll(); },
      open: function (key, method) { openHyg(key || 'fin', method || 'soap'); },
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
