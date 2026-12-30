/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.61.0 — 22번 혈당측정(BST) & 인슐린 펜 「2D 벡터 황금 엔진」(NS_BSTSIM)
   ─ v2.61.0 직접 조작형 전면 개편 — 본 실습 2~10단계 9/9 직접 조작 (선택지 버튼 0):
     1) 물품 준비(카트 — 혈당측정기·검사지(유효기간)·채혈기·일회용 란셋·알코올 솜·마른 거즈·청결 장갑·인슐린 펜·새 펜 니들·손상성 폐기물통·손소독제·간호기록지 + 함정: 만료·개봉 검사지·재사용 펜 니들·지용성 연고)
     2) 손위생 6단계 문지름 → 개방형 질문 버블(폐쇄형 −2) → 입원팔찌→처방지 드래그 대조 → 목적·절차 설명 0.9초 홀드 → 처방 확인·공복·식사 시간·이전 주사 부위·윤번제·저혈당 증상 사정 버블 4 (불안·거부 대응 버블)
     3) 손가락 피부 상태 확인·청결 장갑 버블 → 손가락 측면 핫스팟 선택(끝 중앙 −2) → 알코올 솜을 손가락 측면으로 드래그해 문질러 소독 → 마른 거즈로 문질러 완전 건조 (젖은 채 채혈 −2 · 알코올 접촉 피부염 대응 버블)
     4) 시험지 유효기간 확인 핫스팟 → 검사지를 혈당측정기 삽입구로 드래그 삽입 → [란셋 채혈] 0.9초 홀드 → 마른 거즈를 손가락 끝으로 드래그해 첫 방울 닦기 → 두 번째 방울을 검사지 흡입구로 드래그 점적 → 혈당 판독 (쥐어짜기·검사지 흔들기 −2)
     5) 측정기 화면에 트레이 해석 라벨(저혈당·정상·고혈당) 드래그 판독(오답 −2) → 분기 대응 버블 순차 확인 (GDM 케이스는 기준·목표 설명 버블)
     6) 인슐린 펜 5R 버블 6(대상자·약물·용량·경로·시간·유효기간·보관·약액) → 혼탁형(NPH)은 펜을 손바닥 사이로 굴려 혼합 문지름(세게 흔들기 −2) / 맑은 용액은 그대로 사용 버블 (펜 바늘 교육 케이스는 교육 버블)
     7) 새 펜 니들을 펜 끝으로 드래그 체결 → 프라이밍 다이얼 슬라이더 2단위 + [프라이밍] 0.9초 홀드(바늘 끝 물방울) → 처방 용량 다이얼 슬라이더 (생략·오설정 −2)
     8) 복부 일러스트에서 주사 부위 핫스팟 선택(이전 우측 상복부·배꼽 옆·경결 −2 · 상완·허벅지 −2) → 알코올 솜 드래그 문지름 소독 → 마른 거즈로 완전 건조
     9) [피부 집기] 0.8초 홀드 → 주사 각도 슬라이더 90°(45°는 마른 사람만 · 15° −2) → 인슐린 펜을 천자 부위로 드래그 → [주입 + 10초 유지] 5초 홀드(조기 발거 −2) → 바늘 빼기·가볍게 압박
    10) 사용한 란셋·펜 니들을 손상성 폐기물통으로 드래그 폐기(리캡·일반 쓰레기통 −2) → 부위 확인·지혈 → 저혈당 교육 버블(15-15 법칙) → 물품 정리 → 물과 비누로 마무리 손위생 6단계 문지름
    11) 간호기록지(주호소 c.c·~을 호소함·본명 0건·혈당 수치/식사 연관·인슐린 종류/단위·주사 부위·프라이밍/10초 유지·이상 반응·대상자 반응·scrollTop 보존) → 성적표
   ─ 모든 선택자 .bst-root 하위 스코프 격리 · html[data-bstsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';
  var VERSION = '2.61.0';
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'check', tag: '손위생·대상자 확인·설명·사정' },
    { id: 'finger', tag: '손가락 측면 소독·건조·측면 선택' },
    { id: 'lancing', tag: '시험지·채혈·첫 방울 닦기·둘째 방울 측정' },
    { id: 'interpret', tag: '혈당 수치 해석·분기 대응' },
    { id: 'pen', tag: '인슐린 펜 5R·유효기간·혼합 확인' },
    { id: 'prime', tag: '새 니들·프라이밍 2단위·용량 다이얼' },
    { id: 'site', tag: '주사 부위 회전 선택·소독·건조' },
    { id: 'inject', tag: '피부 집기·90° 주입·10초 유지' },
    { id: 'finish', tag: '손상성 폐기·마무리 손위생·저혈당 교육' },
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
    ['low', '저혈당 — 70 mg/dL 미만'],
    ['normal', '정상 범위 — 70~180 mg/dL'],
    ['high', '고혈당 — 180 mg/dL 초과']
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
  var CHECK_ROWS = [
    ['band', '① 처방지와 입원팔찌·등록번호를 대조해 대상자를 확인한다'],
    ['explain', '② 혈당 측정과 인슐린 펜 주입의 목적·절차를 대상자에게 설명한다'],
    ['fasting', '③ 공복 여부·마지막 식사 시간(식전/식후)을 확인한다'],
    ['prevsite', '④ 이전 주사 부위와 부위 순환(윤번제) 계획을 확인한다'],
    ['hypo', '⑤ 식은땀·손 떨림·어지럼 등 저혈당 증상을 사정한다']
  ];
  var REFUSE_OPTS = [
    ['explain', '주사가 필요한 이유와 통증을 줄이는 방법을 설명하고 처방 변경은 담당 의사와 상의하도록 안내한다', '정답 — 설명·지지 후 담당 상의'],
    ['force', '환자를 강제로 눌러 주사한다', '함정 −2'],
    ['dismiss', '“알아서 하세요”라고 말하고 나간다', '함정 −2'],
    ['switch_po', '인슐린을 경구약으로 바꿔 준다', '함정 −2']
  ];
  var FINGER_ROWS = [
    ['inspect', '① 채혈할 손가락(측면)의 피부 상태를 확인한다 (부종·상처·경결·자주 찌른 자리 피함)'],
    ['gloves', '② 청결 장갑을 착용한다'],
    ['alcohol', '③ 알코올 솜으로 채혈 부위를 소독한다'],
    ['dry', '④ 마른 거즈로 완전히 건조시킨다 — 알코올이 완전히 마른 뒤 채혈']
  ];
  var ALLERGY_OPTS = [
    ['alt', '비누와 물로 세정하거나 다른 소독제를 담당에게 확인해 사용하고 발진 부위를 기록·보고한다', '정답 — 대체 소독·보고'],
    ['same', '같은 알코올 솜으로 계속 소독한다', '함정 −2'],
    ['rub', '가렵다는 말을 무시하고 문지른다', '함정 −2'],
    ['antihist', '항히스타민제를 임의로 먹인다', '함정 −2']
  ];
  /* 손가락 채혈 부위 핫스팟 — handScene SVG 실측 [key, u, v, 이름, 측면 여부] */
  var FINGER_SPOTS = [
    ['idx_center', 0.402, 0.322, '검지 끝 중앙', false],
    ['idx_side',   0.384, 0.505, '검지 측면', true]
  ];
  var GDM_OPTS = [
    ['explain', '임신성 당뇨 기준(식후 2시간 153 mg/dL)과 병원 목표를 설명하고 식이·재측정 계획 안내', '정답 — 기준·목표 설명'],
    ['reassure', '정상이니 신경 쓰지 말라고 한다', '함정 −2'],
    ['insulin', '바로 인슐린을 주사한다', '함정 −2'],
    ['skip', '혈당 측정은 필요 없다고 한다', '함정 −2']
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
    ['week', '“일주일 정도는 쓸 수 있어요”라고 말한다', '함정 −2'],
    ['only', '설명만 하고 끝낸다', '함정 −2'],
    ['anywhere', '복부 아무 곳이나 찌르라고 한다', '함정 −2']
  ];
  var FINISH_EDU_OPTS = [
    ['ok', '저혈당 증상(식은땀·손 떨림·어지럼) 시 즉시 알리도록 교육하고 15g 당질·15분 후 재측정 규칙을 설명한다', '정답 — 즉시 알림·15-15 법칙'],
    ['endure', '저혈당은 참으면 낫는다고 설명한다', '함정 −2'],
    ['double', '증상이 있으면 인슐린을 두 배로 맞으라고 설명한다', '함정 −2'],
    ['skip', '증상이 없으면 혈당을 잴 필요가 없다고 설명한다', '함정 −2']
  ];
  /* 복부 주사 부위 핫스팟 — bst_pen_inject.webp 실측(990×605) · [key, x, y, 이름, 유효 여부]
     배꼽 (492,317) · 점선 원(배꼽 2~5cm 제외) 반지름 80 · 이전 주사 부위 = 우측 상복부(화면 왼쪽 위) */
  var SITE_SPOTS = [
    ['lu',   615, 175, '좌측 상복부 (배꼽 5cm 이상)', true],
    ['ll',   630, 440, '좌측 하복부 (배꼽 5cm 이상)', true],
    ['prev', 360, 185, '이전 주사 부위 — 우측 상복부', false],
    ['umb',  535, 290, '배꼽 옆 (2~5cm 이내)', false],
    ['lip',  665, 300, '경결(딱딱한 혹) 부위', false]
  ];
  var SITE_REGION_OPTS = [
    ['arm', '상완 바깥쪽', '함정 −2 (이번 처방 부위 아님)'],
    ['thigh', '허벅지 앞·바깥쪽', '함정 −2 (이번 처방 부위 아님)']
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

  /* ═══════════════════════════════════════════════════════════════
     배경 일러스트 1:1 실측 좌표 (990×605 viewBox 단위)
     · bst_supplies.webp     : 혈당측정기(268,290) · 채혈기(345,325) · 검사지 통(350,220) · 란셋 상자(405,215)
                               · 알코올 솜(395,385) · 마른 거즈(455,310) · 청결 장갑(530,420) · 인슐린 펜(520,250)
                               · 손상성 폐기물통(560,175 — 입구 568,145) · 손소독제(640,180)
                               · 처방지 클립보드(672,322) · 흰 상자(465,155)
     · bst_lancing.webp     : 검지 끝·혈액 방울(535,285) · 채혈기(495,165) · 거즈(560,295)
                               · 혈당측정기 화면(597~693 × 442~513, 중심 645,478) · 검사지 삽입부(575,438)
                               · 검사지 포장(770,440) · 란셋(845,455) · 거즈 스택(810,510)
     · bst_pen_prime.webp   : 니들 끝(497,95) · 니들 허브(497,125) · 카트리지 창(475~515 × 144~248, 중심 495,200)
                               · 용량 창(479~512 × 360~414, 중심 495,388) · 다이얼(495,455)
                               · 거즈(705,478) · 새 펜 니들(800,510) · 작은 캡(733,536)
     · bst_pen_inject.webp  : 배꼽(492,317) · 점선 원 r80 · 피부 집기(340,312) · 천자 지점(378,335)
                               · 펜 몸통(350,420) · 펜 버튼(370,525) · 알코올 포장(850,400) · 거즈(810,415)
                               · 시계(800,110) · 트레이(745~900 × 385~470)
     ═══════════════════════════════════════════════════════════════ */
  var ZS = {
    check: { open: [520, 62], closed: [780, 62], band: [910, 505], rx: [672, 322], act: [530, 535], ev: [[250, 444], [700, 444], [250, 553], [700, 553]] },
    finger: { act: [700, 100], inspect: [700, 100], ev: [[760, 120], [760, 225], [760, 330], [760, 435]], alcohol: [830, 200], wet: [800, 330] },
    lancing: { strip: [770, 442], port: [590, 442], lancet: [540, 165], finger: [535, 285], gauze: [450, 470], drop: [543, 281], squeeze: [520, 62], shake: [880, 90] },
    interpret: { meter: [645, 478], act: [600, 140], ev: [[760, 120], [760, 225], [760, 330], [760, 435]] },
    pen: { act: [700, 140], mix: [760, 130], scrub: [495, 200], ev: [[760, 120], [760, 225], [760, 330], [760, 435]] },
    prime: { needle: [800, 512], tip: [497, 108], skip: [720, 300], dial: [495, 388] },
    site: { arm: [850, 360], thigh: [850, 500], alcohol: [850, 400], gauze: [810, 415] },
    inject: { pinch: [340, 312], pen: [440, 480], ins: [378, 335], hold: [620, 500], early: [700, 380], pull: [700, 380] },
    finish: { sharps: [565, 140], lancet: [900, 420], needle: [900, 520], act: [720, 490], recap: [170, 520], trash: [420, 520], ev: [[760, 120], [760, 225], [760, 330], [760, 435]] }
  };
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
      case 'band': return '<svg viewBox="0 0 48 48"><rect x="6" y="15" width="36" height="18" rx="6" ' + f('#eef7ff') + o + '/><circle cx="14" cy="24" r="3.2" ' + f('#9fd0f5') + o + '/><path d="M21 21 h16 M21 27 h10" fill="none" ' + o + '/></svg>';
      case 'drop': return '<svg viewBox="0 0 48 48"><path d="M24 5 C18 14 12 21 12 29 a12 12 0 0 0 24 0 C36 21 30 14 24 5 Z" ' + f('#e8556f') + 'stroke="#b02a45" stroke-width="2.6" stroke-linejoin="round"/><path d="M18 29 a6 6 0 0 0 5 6" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity=".8"/></svg>';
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
  function hhmmNow() { var d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function pct(v, total) { return (v / total * 100).toFixed(2) + '%'; }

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
  function flowText(v) { v = Number(v) || 0; return (Math.abs(v - Math.round(v)) < 1e-9) ? String(Math.round(v)) : String(v); }
  function bgLevelOf(bg) { bg = Number(bg) || 0; return bg < 70 ? 'low' : (bg > 180 ? 'high' : 'normal'); }
  function slidingOf(bg) {
    bg = Number(bg) || 0;
    for (var i = 0; i < SLIDING.length; i++) if (bg <= SLIDING[i][0]) return SLIDING[i][1];
    return 8;
  }
  function penShort(name) {
    var n = String(name || '');
    return n.split('(')[0].trim();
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
  function newCheck() { return { openQ: '', trapClosed: false, matched: false, explained: false, rxcheck: false, fasting: false, prevsite: false, hypo: false, ev: '', evOk: false }; }
  function newFinger() { return { inspect: false, gloves: false, alcoholOk: false, dryOk: false, alProg: 0, dryProg: 0, site: '', siteOk: false, wetPen: false, ev: '', evOk: false }; }
  function newLance() { return { stripOk: false, inserted: false, punctured: false, firstDrop: false, apply: false, read: false, squeeze: false, expTrap: false, shakeTrap: false }; }
  function newInterp() { return { pick: '', ok: false, rows: {}, ev: '', evOk: false }; }
  function newPen() { return { rows: { r_patient: false, r_drug: false, r_dose: false, r_route: false, r_time: false, exp: false }, mix: '', mixOk: false, mixProg: 0, ev: '', evOk: false, shakeTrap: false }; }
  function newPrime() { return { needle: false, dial: 0, primed: false, drop: false, dose: 0, doseSet: false, skipPen: false }; }
  function newSite() { return { region: '', regionOk: false, spot: '', spotOk: false, inspect: false, alcoholOk: false, dryOk: false, alProg: 0, dryProg: 0, wetTrap: false }; }
  function newInject() { return { pinch: false, angle: 45, angleOk: false, insert: false, press: false, holdDone: false, pull: false, earlyPen: false }; }
  function newFinish() { return { rows: {}, ev: '', evOk: false, recap: false, trash: false }; }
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
    var c3 = '청결 장갑을 착용하고 손가락 측면을 알코올 솜으로 소독·완전 건조해 채혈했으며, 검사지 유효기간을 확인·삽입하고 첫 방울은 닦은 뒤 두 번째 방울로 혈당 ' + S.bg + ' mg/dL를 판독했다';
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
      '이전 주사 부위(우측 상복부)와 겹치지 않게 윤번제로 복부(배꼽 2~5cm 제외)를 선택하고 알코올 소독·완전 건조 후 피부를 잡아 90° 수직 천자로 주입 버튼을 끝까지 눌러 10초 이상 유지한 뒤 바늘을 뽑았다',
      '사용한 채혈침·펜 니들을 리캡 없이 손상성 폐기물통에 즉시 폐기하고 마무리 손위생(6단계)을 시행했다',
      '저혈당 증상 시 즉시 알리도록 교육하고 주사 부위 출혈·반응을 확인한 뒤 간호기록지에 기록했다'];
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '이OO(여/62). 내분비내과 입원 중 “식전 혈당 측정 후 인슐린 펜 주사 맞으러 왔어요”라고 함. 처방 혈당측정(BST) 및 인슐린 펜 10단위 피하주사 — 5R·대상자 확인 후 채혈·투약하고 저혈당/고혈당 시 보고하세요.';
    var pt = parsePatient(rxText, boot);
    var caseId = '';
    try { caseId = String((boot && boot.osceCase && boot.osceCase.id) || '').split('|')[0]; } catch (e) {}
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
      check: newCheck(), finger: newFinger(), lance: newLance(), interp: newInterp(), pen: newPen(),
      prime: newPrime(), site: newSite(), inject: newInject(), finish: newFinish(), record: newRecord(),
      armed: null, drag: null, hold: null, holdP: {}, done: false, result: null, lastStepAt: Date.now(), _once: {}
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
     씬 빌더 (assets/bst/*.webp + 손가락 도식 SVG + 혈당측정기 표시)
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

  /* 혈당측정기 LCD — bst_lancing.webp 화면(597~693 × 442~513) 위에 덮어 표시 */
  function meterScreenHTML() {
    var id = curStep().id, on = false, txt = '', sub = '';
    if (id === 'lancing') {
      if (S.lance.read) { on = true; txt = String(S.bg); sub = 'mg/dL'; }
      else if (S.lance.apply) { on = true; txt = '···'; sub = '판독 중'; }
      else if (S.lance.inserted) { on = true; txt = '💧'; sub = '혈액 점적'; }
      else { on = true; txt = '---'; sub = '검사지'; }
    } else if (id === 'interpret' || id === 'recordstep') {
      on = true; txt = String(S.bg); sub = 'mg/dL';
    }
    if (!on) return '';
    return '<div class="bst-screenov" id="bst-screenov"><div class="sc-tx"><b>' + esc(txt) + '</b><small>' + esc(sub) + '</small></div></div>';
  }

  /* ═══════════════════════════════════════════════════════════════
     직접 조작 프리미티브 — 핫스팟 · 드래그 아이템 · 드롭존 · 문지름 · 홀드 · 슬라이더 · 함정
     ═══════════════════════════════════════════════════════════════ */
  function bubInner(icn, title, sub) { return '<span class="bst-bic">' + icn + '</span><span class="bst-blb"><b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>'; }
  function dhot(act, k, x, y, inner, cls, aria, hold) {
    var st = 'left:' + pct(x, FW) + ';top:' + pct(y, FH) + ';';
    var attrs = (act ? ' data-act="' + act + '"' : '') + (k != null ? ' data-k="' + k + '"' : '') + (hold ? ' data-hold="' + hold + '"' : '');
    return '<button type="button" class="bst-dhot ' + (cls || '') + '" style="' + st + '"' + attrs + ' aria-label="' + esc(aria || '') + '">' + inner + (hold ? '<span class="bst-hmini"><i id="bst-hm-' + hold + '"></i></span>' : '') + '</button>';
  }
  function spot(act, k, x, y, label, sub, cls, aria, hold) {
    var inner = '<span class="bst-spotring"></span><span class="bst-spotlb"><b>' + esc(label) + '</b>' + (sub ? '<em>' + esc(sub) + '</em>' : '') + '</span>';
    return dhot(act, k, x, y, inner, 'bst-spot ' + (cls || ''), aria || label, hold);
  }
  function ditem(k, x, y, icon, lb, cls) {
    var st = 'left:' + pct(x, FW) + ';top:' + pct(y, FH) + ';';
    return '<button type="button" class="bst-ditem ' + (cls || '') + '" style="' + st + '" data-drag="' + k + '">' + '<span class="di-ic">' + ic(icon) + '</span>' + '<span class="di-lb">' + esc(lb) + '</span></button>';
  }
  function dzone(act, k, x, y, r, lbt, cls) {
    var st = 'left:' + pct(x, FW) + ';top:' + pct(y, FH) + ';width:' + pct(r * 2, FW) + ';height:' + pct(r * 2, FH) + ';';
    return '<button type="button" class="bst-dzone ' + (cls || '') + '" style="' + st + '" data-act="' + act + '" data-k="' + k + '"><span class="lbt">' + lbt + '</span></button>';
  }
  function dscrub(x, y, rx, ry, key, inner, cls) {
    var st = 'left:' + pct(x, FW) + ';top:' + pct(y, FH) + ';width:' + pct(rx * 2, FW) + ';height:' + pct(ry * 2, FH) + ';';
    return '<div class="bst-scrubzone ' + (cls || '') + '" data-scrub="' + key + '" style="' + st + '"><span class="bst-scrub-lb">' + inner + '</span></div>';
  }
  function holdBtn(key, label, small, id, cls) {
    return '<button type="button" class="bst-holdbtn ' + (cls || '') + '" data-hold="' + key + '"' + (id ? ' id="' + id + '"' : '') + '><b>' + esc(label) + '</b>' + (small ? '<small>' + esc(small) + '</small>' : '') + '<span class="hbar"><i id="bst-hb-' + key + '-bar"></i></span></button>';
  }
  function sliderHTML(key, label, min, max, step, val, unit, ok, hint) {
    var t = (max > min) ? (val - min) / (max - min) * 100 : 0;
    return '<div class="bst-slider' + (ok ? ' ok' : '') + '" id="bst-sl-' + key + '" data-slider="' + key + '">' +
      '<div class="sl-hd"><b>' + esc(label) + '</b><em class="sl-val"><i id="bst-slv-' + key + '">' + esc(flowText(val)) + '</i>' + esc(unit) + (ok ? ' ✓' : '') + '</em></div>' +
      '<div class="sl-track" id="bst-sltrack-' + key + '" data-min="' + min + '" data-max="' + max + '" data-step="' + step + '" data-key="' + key + '"><i class="sl-fill" style="width:' + t.toFixed(1) + '%"></i><span class="sl-knob" style="left:' + t.toFixed(1) + '%"></span></div>' +
      (hint ? '<div class="sl-hint">' + esc(hint) + '</div>' : '') + '</div>';
  }

  /* ── 홀드 엔진 ── */
  var HOLD_NEED = { checkExplain: 0.9, lanceHold: 0.9, primeHold: 0.9, pinchHold: 0.8, injectHold: 5.0 };
  var HOLD_FAIL_MSG = { checkExplain: '0.9초 이상 누르고 있어야 설명이 완료돼요', lanceHold: '0.9초 이상 누르고 있어야 채혈이 완료돼요', primeHold: '0.9초 이상 누르고 있어야 프라이밍이 완료돼요', pinchHold: '0.8초 이상 피부를 잡고 있어야 해요', injectHold: '끝까지 꾹 누르고 있어야 주입·10초 유지가 완료돼요' };
  var HOLD_LOCK_MSG = {
    checkExplain: '먼저 손위생·개방형 질문·입원팔찌 대조를 마치세요',
    lanceHold: '먼저 검사지 유효기간 확인·검사지 삽입을 마치세요',
    primeHold: '먼저 새 펜 니들 체결·다이얼 2단위를 맞추세요',
    pinchHold: '지금은 피부를 집을 수 없어요',
    injectHold: '먼저 피부 집기·90° 각도·천자를 마치세요'
  };
  function holdNeed(k) { return HOLD_NEED[k] || 0.9; }
  function holdAllowed(k) {
    if (!S) return false;
    var id = curStep().id, c = S.check, l = S.lance, pr = S.prime, j = S.inject;
    if (k === 'checkExplain') return id === 'check' && c.openQ === 'open' && c.matched && !c.explained;
    if (k === 'lanceHold') return id === 'lancing' && l.stripOk && l.inserted && !l.punctured;
    if (k === 'primeHold') return id === 'prime' && !S.held && pr.needle && pr.dial === 2 && !pr.primed;
    if (k === 'pinchHold') return id === 'inject' && !S.held && !j.pinch;
    if (k === 'injectHold') return id === 'inject' && !S.held && j.pinch && j.angleOk && j.insert && !j.holdDone;
    return false;
  }
  function holdDenied(k) { toast(HOLD_LOCK_MSG[k] || '지금은 누를 수 없어요', 'info'); }
  function holdRelease(silent) {
    if (!S || !S.hold) return;
    var k = S.hold.k; S.hold = null; S.holdP[k] = 0;
    var els = document.querySelectorAll('.bst-holdbtn.holding, .bst-dhot.holding');
    for (var ei = 0; ei < els.length; ei++) els[ei].classList.remove('holding');
    if (!silent) toast(HOLD_FAIL_MSG[k] || '꾹 누르고 있어야 진행돼요', 'info');
    instRefresh();
  }
  function updateHoldBars(k, frac) {
    var p = Math.round(clamp(frac, 0, 1) * 100);
    var b = document.getElementById('bst-hb-' + k + '-bar'); if (b) b.style.width = p + '%';
    var m = document.getElementById('bst-hm-' + k); if (m) m.style.width = p + '%';
  }
  function tickHold(dt) {
    if (!S || !S.hold) return;
    var k = S.hold.k, need = holdNeed(k);
    S.holdP[k] = Math.min(need, (S.holdP[k] || 0) + dt);
    updateHoldBars(k, S.holdP[k] / need);
    if (S.holdP[k] >= need - 1e-6) {
      if (!holdAllowed(k)) { holdRelease(true); return; }
      holdComplete(k);
    }
  }
  function holdComplete(k) {
    var c = S.check, l = S.lance, pr = S.prime, j = S.inject;
    S.hold = null; S.holdP[k] = 0;
    var els = document.querySelectorAll('.bst-holdbtn.holding, .bst-dhot.holding');
    for (var ei = 0; ei < els.length; ei++) els[ei].classList.remove('holding');
    if (k === 'checkExplain') { c.explained = true; fx('ok'); toast('대상자에게 혈당 측정·인슐린 펜 주입의 목적·절차를 설명 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'lanceHold') {
      l.punctured = true; fx('snap');
      toast('란셋 채혈 완료 — 손가락 측면에 혈액 한 방울 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (k === 'primeHold') {
      if (pr.dial !== 2) { holdRelease(true); return; }
      pr.primed = true; pr.drop = true; fx('syringe_push');
      toast('2단위 프라이밍 완료 — 바늘 끝 약액 방울 확인 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (k === 'pinchHold') {
      j.pinch = true; fx('tap'); toast('피부 주름 잡기 ✓ — 피부를 잡아올려 천자합니다', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (k === 'injectHold') {
      j.press = true; j.holdDone = true; fx('ok');
      toast('주입 완료 — 10초 이상 유지 ✓ 이제 바늘을 뽑습니다', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
  }
  /* ── 슬라이더 ── */
  function sliderState(key) {
    if (key === 'primeDial') return { min: 0, max: 10, step: 1, val: S.prime.dial };
    if (key === 'doseDial') return { min: 0, max: Math.max(20, S.dose + 6), step: 1, val: S.prime.dose };
    return { min: 15, max: 90, step: 15, val: S.inject.angle };
  }
  function sliderOk(key, v) {
    if (key === 'primeDial') return v === 2;
    if (key === 'doseDial') return !!S.prime.doseSet;
    return !!S.inject.angleOk;
  }
  function setSliderVal(key, val) {
    if (key === 'primeDial') {
      var pr = S.prime, v = clamp(Math.round(Number(val) || 0), 0, 10);
      pr.dial = v;
      if (v === 2 && !pr.primed) { if (pr._d2 !== true) { pr._d2 = true; fx('tap'); toast('다이얼 2단위 ✓ — [프라이밍]을 꾹 눌러 공기를 빼세요', 'ok'); } }
      else if (v !== 2) pr._d2 = false;
      return;
    }
    if (key === 'doseDial') {
      var p2 = S.prime, d = clamp(Math.round(Number(val) || 0), 0, Math.max(20, S.dose + 6));
      p2.dose = d;
      p2.doseSet = (d === S.dose);
      if (p2.doseSet && p2._ds !== true) { p2._ds = true; fx('tap'); toast('처방 용량 ' + S.dose + '단위 ✓ — 용량 창을 소리 내어 확인', 'ok'); }
      else if (!p2.doseSet) p2._ds = false;
      return;
    }
    var j = S.inject, a = clamp(Math.round(Number(val) || 0), 15, 90);
    j.angle = a; j.angleOk = (a === 90);
    if (a === 90 && j._a90 !== true) { j._a90 = true; fx('tap'); toast('90° 수직 천자 ✓ — 피부를 잡아올려 수직으로', 'ok'); }
    else if (a !== 90) { j._a90 = false; if (a === 45 && j._a45 !== true) { j._a45 = true; toast('45°는 마른 사람(피부 얇은 경우)에만 — 이 대상자는 90° 수직', 'info'); } }
  }
  function setSliderFromClient(key, cx) {
    var tr = document.getElementById('bst-sltrack-' + key); if (!tr) return;
    var r = tr.getBoundingClientRect(); if (r.width < 4) return;
    var st = sliderState(key);
    var t = clamp((cx - r.left) / r.width, 0, 1);
    var raw = st.min + t * (st.max - st.min);
    var v = Math.round(raw / st.step) * st.step;
    v = clamp(v, st.min, st.max);
    setSliderVal(key, v);
    var cur = sliderState(key);
    var p = ((cur.val - st.min) / (st.max - st.min) * 100).toFixed(1);
    var kb = tr.querySelector('.sl-knob'); if (kb) kb.style.left = p + '%';
    var fl = tr.querySelector('.sl-fill'); if (fl) fl.style.width = p + '%';
    var vv = document.getElementById('bst-slv-' + key); if (vv) vv.textContent = flowText(cur.val);
    var box = document.getElementById('bst-sl-' + key); if (box) box.classList.toggle('ok', sliderOk(key, cur.val));
    var dn = document.getElementById('bst-dialnum'); if (dn && key === 'primeDial') dn.textContent = flowText(v);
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
  function stageXY(uv) { return { x: uv.u * FW, y: uv.v * FH }; }

  /* ═══════════════════════════════════════════════════════════════
     페인트 (HUD · 단계바 · 안내 · 무대 · 오버레이 · 트레이 · CTA)
     ═══════════════════════════════════════════════════════════════ */
  function paintAll() {
    paintHud(); paintStepbar(); paintInst(); paintTray(); layoutFrame(); paintScene(); paintOverlay(); paintCta(); syncModals();
  }
  function isHeldStep() {
    var id = curStep().id;
    return !!(S && S.held && (id === 'pen' || id === 'prime' || id === 'site' || id === 'inject'));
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
      return '처방(' + rxSummary() + ')을 확인하고 필요 물품 ' + okN + '개를 카트에 담으세요 — 만료·개봉 방치 검사지·재사용 펜 니들·지용성 연고는 함정 −2!';
    }
    if (step === 'check') {
      var c = S.check;
      if (S.hygList.main.count < 1) return '① 먼저 손위생 — 상단 [물과 비누]를 누르고 파란 원 안을 문지르세요(6단계).';
      if (c.openQ !== 'open') return '② 대상자 확인 — 화면의 [성함 질문] 버블을 눌러 개방형 질문하세요(폐쇄형 질문 −2!).';
      if (!c.matched) return '③ 입원팔찌를 처방지(점선 원)로 끌어다 성명·등록번호를 대조하세요.';
      if (!c.explained) return '④ 왼쪽 [목적·절차 설명 0.9초 꾹]을 누르고 있어 설명하세요.';
      if (S.refuse && !c.evOk) return c.ev ? '거부·불안 대응이 올바르지 않습니다 — 다시 확인하세요 (−2).' : '대상자가 “주사 안 맞고 약으로 안 되나요?”라고 말합니다 — 불안·거부에 알맞게 응대하세요.';
      var seqC = [['rxcheck', '처방 확인'], ['fasting', '공복·식사 시간 확인'], ['prevsite', '이전 주사 부위·윤번제 확인'], ['hypo', '저혈당 증상 사정']];
      for (var ci = 0; ci < seqC.length; ci++) if (!c[seqC[ci][0]]) return '⑤ ' + seqC[ci][1] + ' — 화면의 버블을 누르세요 (' + (ci + 1) + '/4).';
      return '손위생·대상자 확인·설명·사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'finger') {
      var f = S.finger;
      if (S.allergy && !f.evOk) return f.ev ? '알레르기 병력 대응이 올바르지 않습니다 — 다시 확인하세요 (−2).' : '알코올 솜 접촉 피부염 병력이 확인됩니다 — 알맞은 대응을 선택하세요.';
      if (!f.inspect) return '① [손가락 피부 상태 확인] 버블을 눌러 부종·상처·경결을 확인하세요.';
      if (!f.gloves) return '② [청결 장갑 착용] 버블을 누르세요.';
      if (!f.siteOk) return '③ 손가락 그림에서 채혈 부위(측면 핫스팟)를 누르세요 — 끝 중앙 −2!';
      if (!f.alcoholOk) return '④ 알코올 솜을 손가락 측면(점선 원)으로 끌어다 대고 문질러 소독하세요' + (f.alProg > 0 ? ' (' + Math.round(clamp(f.alProg / 60, 0, 1) * 100) + '%)' : '') + '.';
      if (!f.dryOk) return '⑤ 마른 거즈를 손가락 측면으로 끌어다 대고 문질러 완전히 건조하세요' + (f.dryProg > 0 ? ' (' + Math.round(clamp(f.dryProg / 45, 0, 1) * 100) + '%)' : '') + '.';
      return '손가락 측면 소독·완전 건조 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'lancing') {
      var l = S.lance;
      if (!l.stripOk) return '① 검사지 포장의 [시험지 유효기간 확인] 핫스팟을 눌러 유효기간·개봉 후 사용기한을 확인하세요.';
      if (!l.inserted) return '② [검사지]를 혈당측정기 삽입구(점선 원)로 끌어다 삽입하세요.';
      if (!l.punctured) return '③ 채혈기의 [란셋 채혈 0.9초 꾹] 버블을 누르고 있어 손가락 측면을 천자하세요.';
      if (!l.firstDrop) return '④ 마른 거즈를 손가락 끝(혈액 방울)으로 끌어다 첫 방울을 닦아내세요 (첫 방울 측정 −2!).';
      if (!l.apply) return '⑤ 손가락의 [두 번째 방울]을 검사지 삽입구(점선 원)로 끌어다 점적하세요 (쥐어짜기 −2!).';
      return '혈당 판독 완료 — ' + S.bg + ' mg/dL! [측정 완료 →]를 누르세요.';
    }
    if (step === 'interpret') {
      var it = S.interp;
      if (!it.ok) return it.pick ? '혈당 수치 해석이 올바르지 않습니다 — 기준(저혈당 <70 · 정상 70~180 · 고혈당 >180)을 다시 확인하세요 (−2).' : '혈당 ' + S.bg + ' mg/dL — 트레이의 해석 라벨을 측정기 화면(점선 원)으로 끌어다 놓으세요.';
      if (S.gdm && !it.evOk) return it.ev ? '임신성 당뇨 기준·목표 설명이 올바르지 않습니다 — 다시 고르세요 (−2).' : '임신성 당뇨 기준·목표 설명이 필요합니다 — 알맞은 대응 버블을 누르세요.';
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
      if (!pn.mixOk) return (S.penType === 'nph' ? '혼탁형(NPH) — 펜을 손바닥 사이로 부드럽게 굴려 혼합하세요 (세게 흔들기 −2!).' : '맑은 용액 — [맑은 용액 그대로 사용] 버블을 누르세요 (세게 흔들기 −2!).');
      return '인슐린 펜 5R·유효기간·약액 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'prime') {
      if (S.held) return heldInstruction();
      var pr = S.prime;
      if (!pr.needle) return '① 트레이의 [새 펜 니들]을 펜 끝(점선 원)으로 끌어다 체결하세요.';
      if (!pr.primed) return '② 왼쪽 [프라이밍 다이얼] 슬라이더를 2단위로 맞추고 [프라이밍 0.9초 꾹]을 누르세요 (생략 −2!).';
      if (!pr.doseSet) return '③ [처방 용량 다이얼] 슬라이더를 처방 ' + S.dose + '단위로 맞추세요 (현재 ' + pr.dose + '단위 · 오설정 −2!).';
      return '프라이밍 2단위·용량 ' + S.dose + '단위 설정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'site') {
      if (S.held) return heldInstruction();
      var st = S.site;
      if (!st.spotOk) return '① 복부 그림에서 주사 부위 핫스팟을 누르세요 — 이전 우측 상복부와 겹치지 않게 윤번제 · 배꼽 2~5cm 이내·경결 −2!';
      if (!st.alcoholOk) return '② 알코올 솜을 주사 부위(점선 원)로 끌어다 대고 문질러 소독하세요' + (st.alProg > 0 ? ' (' + Math.round(clamp(st.alProg / 60, 0, 1) * 100) + '%)' : '') + '.';
      if (!st.dryOk) return '③ 마른 거즈를 주사 부위(점선 원)로 끌어다 대고 문질러 완전히 건조하세요' + (st.dryProg > 0 ? ' (' + Math.round(clamp(st.dryProg / 45, 0, 1) * 100) + '%)' : '') + '.';
      return '주사 부위 선택·소독·건조 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'inject') {
      if (S.held) return heldInstruction();
      var j = S.inject;
      if (!j.pinch) return '① [피부 집기 0.8초 꾹] 버블을 누르고 있어 피부를 잡아올리세요.';
      if (!j.angleOk) return '② 왼쪽 [주사 각도] 슬라이더를 90°로 맞추세요 (45°는 마른 사람만 · 15° −2!).';
      if (!j.insert) return '③ [인슐린 펜]을 천자 부위(점선 원)로 끌어다 90° 수직으로 찌르세요.';
      if (!j.holdDone) return '④ [주입 + 10초 유지] 버블을 5초 꾹 눌러 주입 버튼을 끝까지 누르고 유지하세요 (조기 발거 −2!).';
      if (!j.pull) return '⑤ [바늘 빼기·가볍게 압박] 버블을 누르세요.';
      return '90° 주입·10초 이상 유지 완료 — [주입 완료 →]를 누르세요.';
    }
    if (step === 'finish') {
      var fr = finRows();
      var missF2 = fr.filter(function (r) { return !S.finish.rows[r[0]]; });
      if (missF2.length) return '폐기·교육 ' + (fr.length - missF2.length) + '/' + fr.length + ' — ' + missF2[0][1].replace(/^[①②③④⑤]\s*/, '');
      if (S.hygList.fin.count < 1) return '마무리 손위생 — 상단 [물과 비누]로 손위생(6단계)을 시행하세요 (누락 −2!).';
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
     단계별 무대 오버레이 · 도크(상태·홀드·슬라이더)
     ═══════════════════════════════════════════════════════════════ */
  function dockHTML(title, rows, extra) {
    var h = '<div class="bst-card bst-dock" id="bst-dock"><div class="t">' + title + '</div>';
    rows.forEach(function (r) {
      if (!r) return;
      h += '<div class="dk-row' + (r[0] ? ' ok' : '') + '"><span>' + (r[0] ? '✓' : '○') + '</span>' + r[1] + '</div>';
    });
    if (extra) h += extra;
    return h + '</div>';
  }
  function sightSpot(k) { return SITE_SPOTS.filter(function (x) { return x[0] === k; })[0]; }
  function fnSpot(k) { return FINGER_SPOTS.filter(function (x) { return x[0] === k; })[0]; }
  function sceneForStep() {
    var id = curStep().id;
    if (id === 'prep') return cartScene();
    if (id === 'check') return suppliesScene();
    if (id === 'finger') return handScene();
    if (id === 'lancing' || id === 'interpret') return lancingScene();
    if (id === 'pen' || id === 'prime') return primeScene();
    if (id === 'site' || id === 'inject') return injectScene();
    if (id === 'finish' || id === 'recordstep') return suppliesScene();
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>';
  }
  function paintScene() {
    if (!M) return;
    M.refs.svg.innerHTML = svgDefs() + sceneForStep();
  }
  function paintOverlay() {
    if (!M) return;
    var id = curStep().id, h = '';
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      h += '<div class="bst-card bst-rxcard" id="bst-rxcard">' +
        '<div class="t">📋 처방 · <span class="bst-rxtp">BST</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.dx) + '</div>' +
        '<div class="rxsub rxneed">혈당측정기·검사지(유효기간)·채혈기·일회용 란셋·알코올 솜·마른 거즈·청결 장갑·인슐린 펜·새 펜 니들·손상성 폐기물통·손소독제·간호기록지 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="bst-chip bst-countchip">🧺 담은 물품 <b id="bst-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[11];
        h += '<div class="bst-slot sm" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b></div>';
      });
    } else if (id === 'check') {
      var c = S.check;
      h += dockHTML('🧼 손위생 · 대상자 확인 · 설명 &amp; 사정', [
        [S.hygList.main.count > 0, '손위생 (상단 물과 비누·손소독제)'],
        [c.openQ === 'open', '개방형 질문'],
        [c.matched, '입원팔찌 ↔ 처방지 대조'],
        [c.explained, '목적·절차 설명'],
        [c.rxcheck, '처방 확인 (BST · 인슐린 펜 10단위 SC)'],
        [c.fasting, '공복·식사 시간 확인'],
        [c.prevsite, '이전 주사 부위·윤번제 확인'],
        [c.hypo, '저혈당 증상 사정']
      ], c.explained ? '' : holdBtn('checkExplain', '목적·절차 설명 (0.9초 꾹)', '누르고 있기'));
      if (c.openQ !== 'open') h += dhot('bst-cq', 'open', ZS.check.open[0], ZS.check.open[1], bubInner('💬', '성함 질문', '“성함이 어떻게 되세요?”'), 'bst-bub', '개방형 질문');
      h += dhot('bst-cq', 'closed', ZS.check.closed[0], ZS.check.closed[1], bubInner('🚫', '폐쇄형 질문', '“OO님 맞으시죠?” −2'), 'bst-bub bst-bub-bad' + (c.trapClosed ? ' bad' : ''), '폐쇄형 질문 함정');
      if (!c.matched) {
        h += ditem('band', ZS.check.band[0], ZS.check.band[1], 'band', '입원팔찌');
        h += dzone('bst-zone', 'rx', ZS.check.rx[0], ZS.check.rx[1], 48, '처방지<br>성명·등록번호 대조', '');
      }
      if (c.openQ === 'open' && c.matched && c.explained) {
        if (S.refuse && !c.evOk) {
          REFUSE_OPTS.forEach(function (o, oi) {
            var pp = ZS.check.ev[oi];
            var good = o[0] === 'explain';
            h += dhot('bst-refuse', o[0], pp[0], pp[1], bubInner(good ? '✅' : '🚫', o[0] === 'explain' ? '설명·지지 후 담당 상의' : (o[0] === 'force' ? '강제로 눌러 주사' : (o[0] === 'dismiss' ? '“알아서 하세요”' : '경구약으로 바꿔 줌')), o[0] === 'explain' ? '통증 완화법 설명·처방 변경은 의사' : '−2'), 'bst-bub' + (good ? '' : ' bst-bub-bad'), o[1]);
          });
        } else {
          var seq = [
            ['rx', 'rxcheck', '📋', '처방 확인', '혈당측정(BST) · 인슐린 펜 10단위 SC'],
            ['fasting', 'fasting', '🍽', '공복·식사 시간 확인', '마지막 식사·식전/식후'],
            ['prevsite', 'prevsite', '🔄', '이전 주사 부위·윤번제 확인', '우측 상복부 이전 → 다른 부위'],
            ['hypo', 'hypo', '🩸', '저혈당 증상 사정', '식은땀·손 떨림·어지럼']
          ];
          var nx = seq.filter(function (x) { return !c[x[1]]; })[0];
          if (nx) h += dhot('bst-check-act', nx[0], ZS.check.act[0], ZS.check.act[1], bubInner(nx[2], nx[3], nx[4]), 'bst-bub', nx[3]);
        }
      }
    } else if (id === 'finger') {
      var f = S.finger;
      h += dockHTML('🧼 손가락 측면 소독 · 완전 건조 · 측면 선택', [
        [f.inspect, '피부 상태 확인 (부종·상처·경결)'],
        [f.gloves, '청결 장갑 착용'],
        [f.alcoholOk, '알코올 솜 소독 ' + Math.round(clamp(f.alProg / 60, 0, 1) * 100) + '%'],
        [f.dryOk, '마른 거즈 완전 건조 ' + Math.round(clamp(f.dryProg / 45, 0, 1) * 100) + '%'],
        [f.siteOk, '손가락 측면 선택' + (f.siteOk && f.site ? ' — ' + fnSpot(f.site)[3] : '')]
      ]);
      if (S.allergy && !f.evOk) {
        var alShort = [['alt', '대체 소독·발진 보고', '비누와 물·다른 소독제 담당 확인'], ['same', '같은 알코올 솜 계속', '−2'], ['rub', '가렵다고 무시하고 문지름', '−2'], ['antihist', '항히스타민제 임의 투약', '−2']];
        alShort.forEach(function (o, oi) {
          var pp = ZS.finger.ev[oi], good = o[0] === 'alt';
          h += dhot('bst-allergy', o[0], pp[0], pp[1], bubInner(good ? '✅' : '🚫', o[1], o[2]), 'bst-bub' + (good ? '' : ' bst-bub-bad'), o[1]);
        });
      } else if (!f.inspect) {
        h += dhot('bst-finger-act', 'inspect', ZS.finger.inspect[0], ZS.finger.inspect[1], bubInner('🔍', '손가락 피부 상태 확인', '부종·상처·경결·반복 천자 자리'), 'bst-bub', '손가락 피부 상태 확인');
      } else if (!f.gloves) {
        h += dhot('bst-finger-act', 'gloves', ZS.finger.act[0], ZS.finger.act[1], bubInner('🧤', '청결 장갑 착용', '눌러서 착용'), 'bst-bub', '청결 장갑 착용');
      } else if (!f.siteOk) {
        FINGER_SPOTS.forEach(function (sp) {
          var x = sp[1] * FW, y = sp[2] * FH, isSide = sp[4];
          var bad = (f.site === sp[0] && !f.siteOk);
          h += spot('bst-finger-site', sp[0], x, y, sp[3], isSide ? '측면 ✓' : '끝 중앙 ✗', (isSide ? '' : 'warnspot ') + (bad ? 'on' : ''));
        });
      } else if (!f.alcoholOk) {
        var fsp = fnSpot(f.site);
        var zx = fsp[1] * FW, zy = fsp[2] * FH;
        h += dscrub(zx, zy, 46, 50, 'finger', '<b>손가락 측면</b><br>' + (S.armed === 'alcohol' ? '알코올 솜 문지름 ' + Math.round(clamp(f.alProg / 60, 0, 1) * 100) + '%' : '알코올 솜을 끌어다 대세요'), '');
        h += ditem('alcohol', ZS.finger.alcohol[0], ZS.finger.alcohol[1], 'alcohol', '알코올 솜', S.armed === 'alcohol' ? 'armed' : '');
      } else if (!f.dryOk) {
        var fsp2 = fnSpot(f.site);
        var zx2 = fsp2[1] * FW, zy2 = fsp2[2] * FH;
        h += dscrub(zx2, zy2, 46, 50, 'finger', '<b>손가락 측면</b><br>' + (S.armed === 'gauze' ? '거즈로 건조 ' + Math.round(clamp(f.dryProg / 45, 0, 1) * 100) + '%' : '마른 거즈를 끌어다 대세요'), 'dry');
        h += ditem('gauze', ZS.finger.alcohol[0], ZS.finger.alcohol[1], 'gauze', '마른 거즈', S.armed === 'gauze' ? 'armed' : '');
      }
      if (!S.allergy && f.alcoholOk && !f.dryOk) {
        h += dhot('bst-finger-wet', null, ZS.finger.wet[0], ZS.finger.wet[1], bubInner('🚫', '젖은 채 채혈', '−2'), 'bst-bub bst-bub-bad' + (f.wetPen ? ' bad' : ''), '젖은 채 채혈 함정');
      }
    } else if (id === 'lancing') {
      var l = S.lance;
      h += dockHTML('🩸 시험지 · 란셋 채혈 · 첫 방울 닦기 · 둘째 방울 측정', [
        [l.stripOk, '검사지 유효기간 확인'],
        [l.inserted, '검사지 삽입 (혈당측정기)'],
        [l.punctured, '란셋 채혈 (손가락 측면)'],
        [l.firstDrop, '첫 방울 닦기 (마른 거즈)'],
        [l.apply, '두 번째 방울 검사지 점적'],
        [l.read, '혈당 판독' + (l.read ? ' — ' + S.bg + ' mg/dL' : '')]
      ]);
      if (!l.stripOk) {
        h += spot('bst-strip-chk', null, ZS.lancing.strip[0], ZS.lancing.strip[1], '시험지 유효기간 확인', '눌러서 확인');
      } else if (!l.inserted) {
        h += ditem('strip', ZS.lancing.strip[0], ZS.lancing.strip[1], 'teststrip', '검사지', S.armed === 'strip' ? 'armed' : '');
        h += dzone('bst-zone', 'strip', ZS.lancing.port[0], ZS.lancing.port[1], 52, '검사지<br>삽입구', '');
      } else if (!l.punctured) {
        h += dhot('bst-lance-punct', null, ZS.lancing.lancet[0], ZS.lancing.lancet[1], bubInner('🩸', '란셋 채혈', '0.9초 꾹 누르고 있기'), 'bst-bub', '란셋 채혈', 'lanceHold');
      } else if (!l.firstDrop) {
        h += ditem('gauze', ZS.lancing.gauze[0], ZS.lancing.gauze[1], 'gauze', '마른 거즈', S.armed === 'gauze' ? 'armed' : '');
        h += dzone('bst-zone', 'wipe', ZS.lancing.finger[0], ZS.lancing.finger[1], 46, '첫 방울<br>닦기', '');
      } else if (!l.apply) {
        h += ditem('drop', ZS.lancing.drop[0], ZS.lancing.drop[1], 'drop', '두 번째 방울', S.armed === 'drop' ? 'armed' : '');
        h += dzone('bst-zone', 'apply', ZS.lancing.port[0], ZS.lancing.port[1], 52, '검사지<br>흡입구', '');
      }
      h += dhot('bst-lance-squeeze', null, ZS.lancing.squeeze[0], ZS.lancing.squeeze[1], bubInner('🚫', '손가락 쥐어짜기', '−2'), 'bst-bub bst-bub-bad' + (l.squeeze ? ' bad' : ''), '손가락 쥐어짜기 함정');
      h += dhot('bst-lance-shake', null, ZS.lancing.shake[0], ZS.lancing.shake[1], bubInner('🚫', '검사지 흔들기', '−2'), 'bst-bub bst-bub-bad' + (l.shakeTrap ? ' bad' : ''), '검사지 흔들기 함정');
      h += meterScreenHTML();
    } else if (id === 'interpret') {
      var it = S.interp;
      var irows = [[it.ok, '혈당 해석' + (it.ok ? ' — ' + BG_LEVEL_LABEL[S.bgLevel] : '')]];
      if (it.ok) interpRows().forEach(function (r) { irows.push([it.rows[r[0]], r[1].replace(/^[①②③④]\s*/, '').split(' — ')[0].split('(')[0]]); });
      if (S.gdm) irows.push([it.evOk, '임신성 당뇨 기준·병원 목표 설명']);
      h += dockHTML('🩸 혈당 수치 해석 · 분기 대응', irows);
      h += meterScreenHTML();
      h += '<div class="bst-chip bst-bpchip" style="left:auto;right:2%;top:2%;">' + S.bg + ' mg/dL · ' + (it.ok ? esc(BG_LEVEL_LABEL[S.bgLevel].split('(')[0]) : '해석 전') + (S.held ? ' · 인슐린 보류' : '') + '</div>';
      if (!it.ok) {
        h += dzone('bst-zone', 'meter', ZS.interpret.meter[0], ZS.interpret.meter[1], 70, '측정기 화면<br>해석 라벨 놓기', '');
      } else if (S.gdm && !it.evOk) {
        var gShort = [['explain', '기준·목표 설명·재측정 계획', '153 mg/dL·병원 목표 안내'], ['reassure', '정상이니 신경 쓰지 말라고', '함정 −2'], ['insulin', '바로 인슐린 주사', '함정 −2'], ['skip', '혈당 측정 필요 없다고', '함정 −2']];
        gShort.forEach(function (o, oi) {
          var pp = ZS.interpret.ev[oi], good = o[0] === 'explain';
          h += dhot('bst-gdm', o[0], pp[0], pp[1], bubInner(good ? '✅' : '🚫', o[1], o[2]), 'bst-bub' + (good ? '' : ' bst-bub-bad'), o[1]);
        });
      } else {
        var missI = interpRows().filter(function (r) { return !it.rows[r[0]]; })[0];
        if (missI) {
          var shortI = interpShort(missI[0]);
          h += dhot('bst-interp-act', missI[0], ZS.interpret.act[0], ZS.interpret.act[1], bubInner('🩺', shortI, '눌러서 확인'), 'bst-bub', missI[1]);
        }
      }
    } else if (id === 'pen') {
      if (S.held) {
        h += heldCardHTML();
      } else {
        var pn = S.pen;
        var prs = [[pn.rows.r_patient, '① Right patient — 대상자 확인'], [pn.rows.r_drug, '② Right drug — 약물·종류 대조'], [pn.rows.r_dose, '③ Right dose — 용량·슬라이딩 스케일'], [pn.rows.r_route, '④ Right route — 피하주사(SC)'], [pn.rows.r_time, '⑤ Right time — 투여 시각'], [pn.rows.exp, '⑥ 유효기간·보관 상태·약액 확인']];
        h += dockHTML('💉 인슐린 펜 5R · 유효기간 · 약액 확인', prs);
        var shortP = { r_patient: ['👤', 'Right patient', '처방지·입원팔찌 대조'], r_drug: ['💊', 'Right drug', '펜 라벨 약물·종류 대조'], r_dose: ['🔢', 'Right dose', '처방 ' + S.dose + '단위 확인'], r_route: ['💉', 'Right route', '피하주사(SC)'], r_time: ['🕒', 'Right time', '식전 식사 시각 확인'], exp: ['📅', '유효기간·보관·약액', '변색·결정·이물 확인'] };
        var missP = PEN_ROWS.filter(function (r) { return !pn.rows[r[0]]; })[0];
        if (missP) {
          var sp = shortP[missP[0]];
          h += dhot('bst-pen-act', missP[0], ZS.pen.act[0], ZS.pen.act[1], bubInner(sp[0], sp[1], sp[2]), 'bst-bub', missP[1]);
        } else if (S.edu && !pn.evOk) {
          var eShort = [['one', '1회용·매번 새 바늘·직접 시행 확인', '정답'], ['week', '“일주일 정도는 쓸 수 있어요”', '함정 −2'], ['only', '설명만 하고 끝낸다', '함정 −2'], ['anywhere', '복부 아무 곳이나 찌르라고', '함정 −2']];
          eShort.forEach(function (o, oi) {
            var pp = ZS.pen.ev[oi], good = o[0] === 'one';
            h += dhot('bst-edu', o[0], pp[0], pp[1], bubInner(good ? '✅' : '🚫', o[1], o[2]), 'bst-bub' + (good ? '' : ' bst-bub-bad'), o[1]);
          });
        } else if (!pn.mixOk) {
          if (S.penType === 'nph') {
            h += dscrub(ZS.pen.scrub[0], ZS.pen.scrub[1], 46, 74, 'pen', '<b>인슐린 펜</b><br>' + (pn.mixProg > 0 ? '손바닥 사이로 굴려 혼합 ' + Math.round(clamp(pn.mixProg / 60, 0, 1) * 100) + '%' : '손바닥 사이로 부드럽게 굴리기'), '');
            h += dhot('bst-mix', 'shake', 760, 130, bubInner('🚫', '세게 흔들어 섞기', '−2'), 'bst-bub bst-bub-bad' + (pn.shakeTrap ? ' bad' : ''), '세게 흔들기 함정');
            h += dhot('bst-mix', 'none', 760, 235, bubInner('🚫', '혼탁해도 섞지 않기', '−2'), 'bst-bub bst-bub-bad', '혼탁해도 섞지 않기 함정');
          } else {
            h += dhot('bst-mix', 'clear', 760, 130, bubInner('✅', '맑은 용액 — 그대로 사용', '혼합 불필요'), 'bst-bub', '맑은 용액 그대로 사용');
            h += dhot('bst-mix', 'shake', 760, 235, bubInner('🚫', '세게 흔들어 섞기', '−2'), 'bst-bub bst-bub-bad' + (pn.shakeTrap ? ' bad' : ''), '세게 흔들기 함정');
            h += dhot('bst-mix', 'roll', 760, 340, bubInner('🚫', '펜을 굴려 혼합', '−2'), 'bst-bub bst-bub-bad', '맑은 용액 굴려 혼합 함정');
          }
        }
        h += '<div class="bst-chip bst-bpchip" style="left:auto;right:2%;top:2%;">5R·유효기간 ' + PEN_ROWS.filter(function (r) { return pn.rows[r[0]]; }).length + '/' + PEN_ROWS.length + ' · ' + esc(penShort(S.penName)) + '</div>';
      }
    } else if (id === 'prime') {
      if (S.held) {
        h += heldCardHTML();
      } else {
        var pr = S.prime;
        var pRows = [[pr.needle, '새 펜 니들 체결 (외캡·내캡 제거)'], [pr.primed && pr.drop, '프라이밍 2단위 · 바늘 끝 물방울 확인'], [pr.doseSet, '처방 용량 다이얼 — ' + pr.dose + ' / ' + S.dose + '단위']];
        var extra = sliderHTML('primeDial', '프라이밍 다이얼 (2단위)', 0, 10, 1, pr.dial, '단위', pr.dial === 2, '2단위로 맞추고 [프라이밍] 꾹') +
          (pr.needle && pr.dial === 2 && !pr.primed ? holdBtn('primeHold', '프라이밍 — 공기 빼기 (0.9초 꾹)', '누르고 있으면 약액 방울이 맺힙니다') : '') +
          sliderHTML('doseDial', '처방 용량 다이얼', 0, Math.max(20, S.dose + 6), 1, pr.dose, '단위', pr.doseSet, '처방 ' + S.dose + '단위 — 다르면 −2!');
        h += dockHTML('💉 새 펜 니들 · 프라이밍 · 용량 다이얼', pRows, extra);
        if (!pr.needle) {
          h += ditem('penneedle', ZS.prime.needle[0], ZS.prime.needle[1], 'penneedle', '새 펜 니들', S.armed === 'penneedle' ? 'armed' : '');
          h += dzone('bst-zone', 'needle', ZS.prime.tip[0], ZS.prime.tip[1], 46, '펜 끝<br>니들 체결', '');
        }
        if (pr.needle && !pr.primed) {
          h += dhot('bst-prime-skip', null, ZS.prime.skip[0], ZS.prime.skip[1], bubInner('🚫', '프라이밍 생략', '−2'), 'bst-bub bst-bub-bad' + (pr.skipPen ? ' bad' : ''), '프라이밍 생략 함정');
        }
        h += '<div class="bst-dialnum" id="bst-dialnum" aria-hidden="true">' + esc(String(pr.primed ? pr.dose : pr.dial)) + '</div>';
        h += '<div class="bst-chip bst-bpchip" style="left:auto;right:2%;top:2%;">' + (pr.primed ? '프라이밍 ✓' : '프라이밍 전') + ' · 다이얼 ' + (pr.primed ? pr.dose : pr.dial) + '/' + S.dose + '단위' + (pr.drop ? ' · 💧 물방울 확인' : '') + '</div>';
      }
    } else if (id === 'site') {
      if (S.held) {
        h += heldCardHTML();
      } else {
        var st2 = S.site;
        h += dockHTML('💉 주사 부위 회전 선택 · 소독 · 건조', [
          [st2.spotOk, '주사 부위 선택' + (st2.spotOk && st2.spot ? ' — ' + sightSpot(st2.spot)[3] : '')],
          [st2.inspect, '피부 사정 (경결·멍·염증 피함)'],
          [st2.alcoholOk, '알코올 솜 소독 ' + Math.round(clamp(st2.alProg / 60, 0, 1) * 100) + '%'],
          [st2.dryOk, '마른 거즈 완전 건조 ' + Math.round(clamp(st2.dryProg / 45, 0, 1) * 100) + '%']
        ]);
        if (!st2.spotOk) {
          SITE_SPOTS.forEach(function (sp) {
            var lbl = sp[0] === 'lu' ? '좌측 상복부' : sp[0] === 'll' ? '좌측 하복부' : sp[0] === 'prev' ? '우측 상복부 (이전 부위)' : sp[0] === 'umb' ? '배꼽 옆' : '경결(혹)';
            var sub = sp[4] ? '윤번제 가능 ✓' : (sp[0] === 'prev' ? '이전 주사 부위 ✗' : (sp[0] === 'umb' ? '2~5cm 이내 ✗' : '경결 부위 ✗'));
            var lblLeft = (sp[0] !== 'umb');
            h += spot('bst-site-spot', sp[0], sp[1], sp[2], lbl, sub, (sp[4] ? '' : 'warnspot ') + (lblLeft ? 'lbl-left ' : ''), lbl + ' ' + sub);
          });
          h += dhot('bst-site-region', 'arm', ZS.site.arm[0], ZS.site.arm[1], bubInner('🚫', '상완 바깥쪽에 주사', '−2 · 이번 처방은 복부'), 'bst-bub bst-bub-bad', '상완 부위 함정');
          h += dhot('bst-site-region', 'thigh', ZS.site.thigh[0], ZS.site.thigh[1], bubInner('🚫', '허벅지에 주사', '−2 · 이번 처방은 복부'), 'bst-bub bst-bub-bad', '허벅지 부위 함정');
        } else {
          var ssp = sightSpot(st2.spot);
          var sx = ssp[1], sy = ssp[2];
          if (!st2.alcoholOk) {
            h += dscrub(sx, sy, 46, 46, 'site', '<b>' + esc(ssp[3].split(' (')[0]) + '</b><br>' + (S.armed === 'alcohol' ? '알코올 솜 문지름 ' + Math.round(clamp(st2.alProg / 60, 0, 1) * 100) + '%' : '알코올 솜을 끌어다 대세요'), '');
            h += ditem('alcohol', ZS.site.alcohol[0], ZS.site.alcohol[1], 'alcohol', '알코올 솜', S.armed === 'alcohol' ? 'armed' : '');
          } else if (!st2.dryOk) {
            h += dscrub(sx, sy, 46, 46, 'site', '<b>' + esc(ssp[3].split(' (')[0]) + '</b><br>' + (S.armed === 'gauze' ? '거즈로 건조 ' + Math.round(clamp(st2.dryProg / 45, 0, 1) * 100) + '%' : '마른 거즈를 끌어다 대세요'), 'dry');
            h += ditem('gauze', ZS.site.gauze[0], ZS.site.gauze[1], 'gauze', '마른 거즈', S.armed === 'gauze' ? 'armed' : '');
          }
        }
      }
    } else if (id === 'inject') {
      if (S.held) {
        h += heldCardHTML();
      } else {
        var j = S.inject;
        h += dockHTML('💉 피부 집기 · 90° 천자 · 주입 · 10초 유지', [
          [j.pinch, '피부 집기 (주름 잡아올리기)'],
          [j.angleOk, '주사 각도 90° 수직' + (j.angleOk ? '' : ' — 현재 ' + j.angle + '°')],
          [j.insert, '90° 수직 천자'],
          [j.holdDone, '주입 버튼 끝까지 · 10초 이상 유지'],
          [j.pull, '바늘 빼기 · 가볍게 압박']
        ]);
        if (!j.angleOk) h += '<div class="bst-oslider" id="bst-oslider">' + sliderHTML('angle', '주사 각도', 15, 90, 15, j.angle, '°', j.angleOk, '90° 수직 — 45°는 마른 사람만') + '</div>';
        if (!j.pinch) {
          h += dhot('bst-inj-pinch', null, ZS.inject.pinch[0], ZS.inject.pinch[1], bubInner('🤏', '피부 집기', '0.8초 꾹 누르고 있기'), 'bst-bub', '피부 집기', 'pinchHold');
        } else if (j.angleOk && !j.insert) {
          h += ditem('pen', ZS.inject.pen[0], ZS.inject.pen[1], 'pen', '인슐린 펜', S.armed === 'pen' ? 'armed' : '');
          h += dzone('bst-zone', 'inj', ZS.inject.ins[0], ZS.inject.ins[1], 48, '천자 부위<br>90° 수직', '');
        }
        if (j.insert && !j.holdDone) {
          h += dhot('bst-inj-hold', null, ZS.inject.hold[0], ZS.inject.hold[1], bubInner('💉', '주입 + 10초 유지', '5초 꾹 누르고 있기'), 'bst-bub', '주입·10초 유지', 'injectHold');
          h += dhot('bst-inj-early', null, ZS.inject.early[0], ZS.inject.early[1], bubInner('🚫', '일찍 바늘 빼기', '−2 · 10초 미만'), 'bst-bub bst-bub-bad' + (j.earlyPen ? ' bad' : ''), '조기 발거 함정');
        }
        if (j.holdDone && !j.pull) {
          h += dhot('bst-inj-pull', null, ZS.inject.pull[0], ZS.inject.pull[1], bubInner('🩹', '바늘 빼기 · 가볍게 압박', '눌러서 진행'), 'bst-bub', '바늘 빼기·가볍게 압박');
        }
        h += '<div class="bst-chip bst-bpchip" style="left:auto;right:2%;top:2%;">' + (j.holdDone ? '10초 유지 ✓' : (j.insert ? '천자 ✓ · 주입 대기' : (j.pinch ? '피부 집기 ✓' : '주입 ' + S.dose + '단위'))) + ' · ' + esc(penShort(S.penName)) + '</div>';
      }
    } else if (id === 'finish') {
      var frr = finRows();
      var frows = frr.map(function (r) { return [S.finish.rows[r[0]], r[1].replace(/^[①②③④⑤]\s*/, '')]; });
      frows.push([S.hygList.fin.count > 0, '마무리 손위생 (상단 물과 비누)']);
      h += dockHTML('🧹 손상성 폐기 · 마무리 손위생 · 저혈당 교육', frows);
      var needSharps = !S.finish.rows.lancet || (!S.held && !S.finish.rows.needle);
      if (needSharps) {
        h += dzone('bst-zone', 'sharps', ZS.finish.sharps[0], ZS.finish.sharps[1], 50, '손상성<br>폐기물통', '');
        if (!S.finish.rows.lancet) h += ditem('lancet', ZS.finish.lancet[0], ZS.finish.lancet[1], 'lancet', '사용한 란셋', S.armed === 'lancet' ? 'armed' : '');
        if (!S.held && !S.finish.rows.needle) h += ditem('needle', ZS.finish.needle[0], ZS.finish.needle[1], 'penneedle', '사용한 펜 니들', S.armed === 'needle' ? 'armed' : '');
      }
      if (S.finish.rows.lancet && (S.held || S.finish.rows.needle)) {
        if (!S.finish.rows.site) {
          h += dhot('bst-fin-act', 'site', ZS.finish.act[0], ZS.finish.act[1], bubInner('🩹', '채혈·주사 부위 확인 · 지혈', '마른 거즈로 가볍게 누름'), 'bst-bub', '채혈·주사 부위 확인·지혈');
        } else if (!S.finish.evOk) {
          var fShort = [['ok', '즉시 알림 · 15g 당질 · 15분 재측정', '저혈당 교육 — 정답'], ['endure', '“저혈당은 참으면 낫는다”', '함정 −2'], ['double', '“인슐린을 두 배로 맞으라”', '함정 −2'], ['skip', '“증상 없으면 측정 불필요”', '함정 −2']];
          fShort.forEach(function (o, oi) {
            var pp = ZS.finish.ev[oi], good = o[0] === 'ok';
            h += dhot('bst-fin-edu', o[0], pp[0], pp[1], bubInner(good ? '✅' : '🚫', o[1], o[2]), 'bst-bub' + (good ? '' : ' bst-bub-bad'), o[1]);
          });
        } else if (!S.finish.rows.tidy) {
          h += dhot('bst-fin-act', 'tidy', ZS.finish.act[0], ZS.finish.act[1], bubInner('🧺', '물품 정리 · 폐기물 분리', '눌러서 진행'), 'bst-bub', '물품 정리·폐기물 분리');
        }
      }
      if (!S.held) h += dhot('bst-fin-recap', null, ZS.finish.recap[0], ZS.finish.recap[1], bubInner('🚫', '펜 니들 리캡', '−2 · 찔림 위험'), 'bst-bub bst-bub-bad' + (S.finish.recap ? ' bad' : ''), '펜 니들 리캡 함정');
      h += dhot('bst-fin-trash', null, ZS.finish.trash[0], ZS.finish.trash[1], bubInner('🚫', '일반 쓰레기통에 버리기', '−2'), 'bst-bub bst-bub-bad' + (S.finish.trash ? ' bad' : ''), '손상성 폐기물 오분리 함정');
      h += '<div class="bst-chip bst-bpchip" style="left:auto;right:2%;top:2%;">폐기·교육 ' + frr.filter(function (r) { return S.finish.rows[r[0]]; }).length + '/' + frr.length + (S.hygList.fin.count ? ' · 손위생 ✓' : ' · 손위생 필요') + '</div>';
    } else if (id === 'recordstep') {
      h += dockHTML('🗒 간호기록지 작성', [[false, '기록지 열어 작성하기']]);
      h += '<div class="bst-chip bst-bpchip" style="left:auto;right:2%;top:2%;">혈당 ' + S.bg + ' mg/dL · ' + esc(penShort(S.penName)) + (S.held ? ' · 투여 보류' : ' · ' + S.dose + '단위') + '</div>';
    }
    M.refs.ov.innerHTML = h;
  }
  function interpShort(k) {
    if (k === 'sugar') return '15g 당질 즉시 제공';
    if (k === 'recheck') return '15분 후 재측정 (15-15)';
    if (k === 'report') return '담당에게 즉시 보고';
    if (k === 'hold') return '인슐린 투여 보류';
    if (k === 'labs') return '케톤·ABGA·전해질 검사 준비';
    if (k === 'assess') return '탈수·의식·호흡 사정';
    if (k === 'sliding') return '슬라이딩 스케일 적용';
    if (k === 'meal') return '식사·투약 시각 확인';
    if (k === 'normal') return '정상 — 특이 소견 없음 설명';
    if (k === 'gdm') return '기준·목표·재측정 계획 설명';
    return k;
  }
  function heldCardHTML() {
    var why = S.heldReason === 'low'
      ? '혈당 ' + S.bg + ' mg/dL — 저혈당(&lt;70 mg/dL): 인슐린 투여 금지! 15g 당질 제공·15분 후 재측정·담당 즉시 보고 완료'
      : (S.heldReason === 'dka'
        ? '혈당 ' + S.bg + ' mg/dL — DKA 의심: 즉시 보고·케톤/ABGA/전해질 검사·수액 준비, 인슐린 펜 단독 투여 보류'
        : '혈당 ' + S.bg + ' mg/dL — 임신성 당뇨 기준(식후 2시간 153 mg/dL)·병원 목표 설명·식이·재측정 계획, 인슐린 보류');
    return '<div class="bst-card bst-dock bst-heldcard" id="bst-heldcard"><div class="t">⏸ 인슐린 투여 보류 — ' + esc(heldLabel()) + '</div>' +
      '<div class="heldwhy">' + why + '</div>' +
      '<div class="dk-row">○ 이 단계(<b>' + esc(stepTag(curStepIdx())) + '</b>)는 인슐린을 투여하지 않으므로 생략합니다.</div>' +
      '<div class="dk-row">○ 처방·상태를 다시 확인한 뒤 투여 여부를 결정합니다. [보류 확인 →]로 다음 단계로 진행하세요.</div></div>';
  }
  function paintTray() {
    if (!M) return;
    var id = curStep().id;
    var list = M.refs.trayList; list.innerHTML = ''; list.classList.remove('single');
    if (id === 'prep') {
      M.refs.tray.classList.remove('hidden');
      M.refs.trayTitle.textContent = '필요한 물품'; M.refs.traySub.textContent = '눌러서 선택하세요 (함정 주의)';
      S.items.forEach(function (it) {
        var on = !!S.prep.selMap[it.i], bad = S.prep.wrong.indexOf(it.i) >= 0;
        var badTxt = bad ? '불필요' : (on ? '담음' : '');
        list.insertAdjacentHTML('beforeend', '<button type="button" class="bst-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else if (id === 'interpret') {
      M.refs.tray.classList.remove('hidden'); list.classList.add('single');
      M.refs.trayTitle.textContent = '혈당 해석 라벨'; M.refs.traySub.textContent = '측정기 화면으로 끌어다 놓으세요';
      LEVEL_OPTS.forEach(function (o) {
        var on = S.interp.ok && S.interp.pick === o[0];
        list.insertAdjacentHTML('beforeend', '<button type="button" class="bst-tray-item' + (on ? ' sel' : '') + '" data-tool="level" data-k="' + o[0] + '"><span class="tic">' + ic('glucometer') + '</span><b>' + esc(o[1]) + '</b><small>' + (on ? '해석 ✓' : '') + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function checkReady() { var c = S.check; return S.hygList.main.count > 0 && c.openQ === 'open' && c.matched && c.explained && c.rxcheck && c.fasting && c.prevsite && c.hypo && (!S.refuse || c.evOk); }
  function fingerReady() { var f = S.finger; return f.inspect && f.gloves && f.alcoholOk && f.dryOk && f.siteOk && (!S.allergy || f.evOk); }
  function lanceReady() { var l = S.lance; return l.stripOk && l.inserted && l.punctured && l.firstDrop && l.apply && l.read; }
  function interpReady() { var it = S.interp; return it.ok && interpRowsAllOn() && (!S.gdm || it.evOk); }
  function penReady() { if (S.held) return true; var p = S.pen; return PEN_ROWS.every(function (r) { return p.rows[r[0]]; }) && p.mixOk && (!S.edu || p.evOk); }
  function primeReady() { if (S.held) return true; var p = S.prime; return p.needle && p.primed && p.drop && p.doseSet; }
  function siteReady() { if (S.held) return true; var st = S.site; return st.spotOk && st.alcoholOk && st.dryOk; }
  function injectReady() { if (S.held) return true; var j = S.inject; return j.pinch && j.angleOk && j.insert && j.holdDone && j.pull; }
  function finishReady() { var fr = finRows(); return fr.every(function (r) { return S.finish.rows[r[0]]; }) && S.hygList.fin.count > 0; }
  function paintCta() {
    if (!M) return;
    var id = curStep().id, h = '';
    if (S.complete) {
      h = '<button type="button" class="bst-cta sub" data-act="bst-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (isHeldStep()) h = '<button type="button" class="bst-cta" data-act="bst-held-next">보류 확인 →</button>';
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
    if (S.hold) tickHold(dt);
    M.raf = requestAnimationFrame(loop);
  }

  /* ═══════════════════════════════════════════════════════════════
     단계 전환 · 완료 · 결과
     ═══════════════════════════════════════════════════════════════ */
  function enterStep(i) {
    i = clamp(Number(i) || 0, 0, 10);
    S.stepIdx = i; S.phase = i === 0 ? 'prep' : 'run'; S.armed = null; S.drag = null; S.hold = null; S.holdP = {}; S.emrOpen = false; S.complete = null;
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
    S.emrOpen = false; S._hygKey = null; S.drag = null; S.armed = null; S.hold = null;
    M.guardArmed = true; S._guardArmed = true; pushHistoryGuard();
    paintAll();
  }

  /* ═══════════════════════════════════════════════════════════════
     직접 조작 — 드롭 · 구역 탭 · 문지름 · 홀드 · 슬라이더
     ═══════════════════════════════════════════════════════════════ */
  function near(x, y, px, py, r) { return Math.hypot(x - px, y - py) <= r; }
  function scrubLabel(key, html) {
    var el = document.querySelector('.bst-scrubzone[data-scrub="' + key + '"] .bst-scrub-lb');
    if (el) el.innerHTML = html;
  }
  /* ── 2/11 check ── */
  function applyCheckRx() {
    var c = S.check;
    if (c.matched) return;
    c.matched = true; S.armed = null; fx('drop');
    toast('입원팔찌 ↔ 처방지 성명·등록번호 대조 일치 ✓', 'ok');
    paintOverlay(); paintTray(); paintCta(); instRefresh();
  }
  function applyCheckAct(k) {
    var c = S.check;
    if (k === 'rx') { if (c.rxcheck) return; c.rxcheck = true; fx('tap'); toast('처방 확인 ✓ — ' + rxSummary(), 'ok'); }
    else if (k === 'fasting') { if (c.fasting) return; c.fasting = true; fx('tap'); toast('공복·식사 시간 확인 ✓ — 식전(공복) 혈당, 마지막 식사 확인', 'ok'); }
    else if (k === 'prevsite') { if (c.prevsite) return; c.prevsite = true; fx('tap'); toast('이전 주사 부위·윤번제 확인 ✓ — 이전 우측 상복부 → 다른 복부 부위', 'ok'); }
    else if (k === 'hypo') { if (c.hypo) return; c.hypo = true; fx('tap'); toast('저혈당 증상 사정 ✓ — 식은땀·손 떨림·어지럼·의식 확인', 'ok'); }
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyRefuse(k) {
    var c = S.check; if (S.refuse && c.evOk) return;
    c.ev = k;
    if (k === 'explain') { c.evOk = true; fx('tap'); toast('설명·지지 후 처방 변경은 담당 의사와 상의하도록 안내 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'force') addErr('refuse-force', '거부하는 환자를 강제로 눌러 주사 — 환자의 권리를 존중하고 불안을 완화할 설명이 먼저입니다 (−2)', 'refuse-wrong', 2);
    else if (k === 'dismiss') addErr('refuse-dismiss', '“알아서 하세요” — 지지·설명이 필요합니다. 주사 이유와 통증 완화법을 설명하고 담당과 상의하도록 안내합니다 (−2)', 'refuse-wrong', 2);
    else addErr('refuse-switch', '임의로 경구약으로 변경 — 처방 변경은 의사만 할 수 있습니다. 담당 의사와 상의하도록 안내합니다 (−2)', 'refuse-wrong', 2);
    paintOverlay(); instRefresh();
  }
  /* ── 3/11 finger ── */
  function applyFingerAct(k) {
    var f = S.finger;
    if (k === 'inspect') { if (f.inspect) return; f.inspect = true; fx('tap'); toast('손가락 피부 상태 확인 ✓ — 부종·상처·경결·반복 천자 자리 확인', 'ok'); }
    else if (k === 'gloves') { if (f.gloves) return; f.gloves = true; fx('tap'); toast('청결 장갑 착용 ✓', 'ok'); }
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyFingerSite(k) {
    var f = S.finger, sp = fnSpot(k); if (!sp) return;
    f.site = k;
    if (sp[4]) { f.siteOk = true; fx('tap'); toast(sp[3] + ' 선택 ✓ — 손가락 끝 중앙이 아닌 측면에서 채혈합니다', 'ok'); }
    else { f.siteOk = false; addErr('finger-center', '손가락 끝 중앙 채혈 — 끝 중앙은 신경말단이 많아 통증이 크고 혈류가 적습니다. 손가락 측면(옆면)에서 채혈합니다 (−2)', 'finger-center', 2); }
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyAllergy(k) {
    var f = S.finger; if (S.allergy && f.evOk) return;
    f.ev = k;
    if (k === 'alt') { f.evOk = true; fx('tap'); toast('대체 소독(비누와 물·다른 소독제 담당 확인)·발진 보고 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'same') addErr('allergy-same', '알코올 접촉 피부염 병력 — 같은 알코올 솜을 계속 쓰면 피부염이 악화됩니다. 다른 소독제·비누와 물 세정을 담당에게 확인해 사용하고 보고합니다 (−2)', 'allergy-wrong', 2);
    else if (k === 'rub') addErr('allergy-rub', '가렵다는 말을 무시하고 문지름 — 접촉 피부염을 사정하고 대체 소독·보고가 필요합니다 (−2)', 'allergy-wrong', 2);
    else addErr('allergy-antihist', '항히스타민제를 임의로 먹임 — 처방 없는 투약은 금지입니다. 대체 소독제를 담당에게 확인하고 발진 부위를 기록·보고합니다 (−2)', 'allergy-wrong', 2);
    paintOverlay(); instRefresh();
  }
  function applyFingerWet() {
    S.finger.wetPen = true;
    addErr('finger-wet', '알코올이 젖은 채 채혈 — 알코올이 혈액을 희석해 혈당이 실제보다 낮게 측정되고 통증도 커집니다. 마른 거즈로 완전히 건조한 뒤 채혈합니다 (−2)', 'finger-wet', 2);
    paintOverlay(); instRefresh();
  }
  /* ── 4/11 lancing ── */
  function applyStripChk() {
    var l = S.lance; if (l.stripOk) return;
    l.stripOk = true; fx('tap');
    toast('검사지 유효기간·개봉 후 사용기한 확인 ✓ — 습기·변색 없는 밀폐 보관 검사지', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyStripInsert() {
    var l = S.lance; if (!l.stripOk || l.inserted) return;
    l.inserted = true; S.armed = null; fx('drop');
    toast('검사지 삽입 ✓ — 삽입구에 혈액을 흡입할 준비', 'ok');
    paintOverlay(); paintTray(); paintCta(); instRefresh();
  }
  function applyWipe() {
    var l = S.lance; if (!l.punctured || l.firstDrop) return;
    l.firstDrop = true; S.armed = null; fx('swab');
    toast('첫 번째 혈액 방울을 마른 거즈로 닦아냄 ✓ — 두 번째 방울로 측정', 'ok');
    paintOverlay(); paintTray(); paintCta(); instRefresh();
  }
  function applyApply() {
    var l = S.lance; if (!l.firstDrop || l.apply) return;
    l.apply = true; l.read = true; S.armed = null; fx('beep_temp');
    if (!S.times.measured) S.times.measured = hhmmNow();
    toast('두 번째 방울 검사지 흡입 ✓ — 혈당 ' + S.bg + ' mg/dL (' + BG_LEVEL_LABEL[S.bgLevel] + ')', 'ok');
    paintOverlay(); paintTray(); paintCta(); instRefresh();
  }
  function applyLanceTrap(kind) {
    var l = S.lance;
    if (kind === 'squeeze') { l.squeeze = true; addErr('lance-squeeze', '손가락을 세게 쥐어짜기 — 조직액이 섞여 혈당이 희석·오차가 생기고 멍이 듭니다. 손가락을 아래로 향한 채 가볍게 마사지합니다 (−2)', 'lance-squeeze', 2); }
    else { l.shakeTrap = true; addErr('lance-shake', '검사지를 흔들거나 만지기 — 결과가 표시되기 전 검사지를 흔들면 오류가 납니다. 혈액을 충분히 흡입한 뒤 그대로 둡니다 (−2)', 'lance-shake', 2); }
    paintOverlay(); instRefresh();
  }
  /* ── 5/11 interpret ── */
  function applyLevel(k) {
    var it = S.interp; if (it.ok) return;
    it.pick = k;
    if (k === S.bgLevel) { it.ok = true; S.armed = null; fx('ok'); toast(BG_LEVEL_LABEL[S.bgLevel] + ' ✓ — 수치 해석 정확', 'ok'); paintTray(); paintOverlay(); paintCta(); instRefresh(); return; }
    addErr('level-wrong', '혈당 수치 해석 오류 — ' + S.bg + ' mg/dL는 ' + BG_LEVEL_LABEL[S.bgLevel] + '입니다. 기준(저혈당 <70 · 정상 70~180 · 고혈당 >180)을 확인하세요 (−2)', 'level-wrong', 2);
    paintTray(); paintOverlay(); instRefresh();
  }
  function applyGdm(k) {
    var it = S.interp; if (S.gdm && it.evOk) return;
    it.ev = k;
    if (k === 'explain') { it.evOk = true; fx('tap'); toast('임신성 당뇨 기준(153 mg/dL)·병원 목표 설명·재측정 계획 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'reassure') addErr('gdm-reassure', '정상이니 신경 쓰지 말라고 함 — 임신성 당뇨 기준(식후 2시간 153 mg/dL)과 병원 목표 설명이 필요합니다 (−2)', 'gdm-wrong', 2);
    else if (k === 'insulin') addErr('gdm-insulin', '바로 인슐린 주사 — 처방·목표 확인 없이 투약할 수 없습니다. 기준 설명·식이·재측정 계획과 담당 상의가 먼저입니다 (−2)', 'gdm-wrong', 2);
    else addErr('gdm-skip', '혈당 측정 불필요 — 임신성 당뇨는 정기 추적·재측정이 필요합니다 (−2)', 'gdm-wrong', 2);
    paintOverlay(); instRefresh();
  }
  function applyInterpAct(k) {
    var it = S.interp; if (!it.ok || it.rows[k]) return;
    it.rows[k] = true; fx('tap');
    if (k === 'report' && (S.bgLevel !== 'normal' || S.gdm) && !S.times.reported) S.times.reported = hhmmNow();
    var row = interpRows().filter(function (r) { return r[0] === k; })[0];
    toast((row ? row[1].replace(/^[①②③④]\s*/, '') : k) + ' ✓', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  /* ── 6/11 pen ── */
  function applyPenAct(k) {
    var p = S.pen; if (S.held || p.rows[k]) return;
    p.rows[k] = true; fx('tap');
    var msgs = {
      r_patient: 'Right patient ✓ — 처방지·입원팔찌로 대상자 재확인',
      r_drug: 'Right drug ✓ — ' + S.penName + ' 라벨 대조',
      r_dose: 'Right dose ✓ — ' + (S.bgLevel === 'high' && !S.dka ? '기본 ' + S.baseDose + ' + 슬라이딩 ' + S.slidingExtra + ' = ' + S.dose + '단위' : S.dose + '단위'),
      r_route: 'Right route ✓ — 피하주사(SC) 인슐린 펜',
      r_time: 'Right time ✓ — 식전 투여 시각 확인',
      exp: '유효기간·보관 상태·약액 확인 ✓ — 변색·결정·이물 없음'
    };
    toast(msgs[k] || (k + ' ✓'), 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyEdu(k) {
    var p = S.pen; if (S.held) return;
    p.ev = k;
    if (k === 'one') { p.evOk = true; fx('tap'); toast('1회용·매번 새 바늘 교체 설명 + 시범 후 직접 시행 확인 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'week') addErr('edu-week', '“일주일 정도는 쓸 수 있어요” — 바늘 재사용은 감염·경결·용량 오류를 일으킵니다. 1회용이며 매번 새 바늘로 교체해야 한다고 설명합니다 (−2)', 'edu-wrong', 2);
    else if (k === 'only') addErr('edu-only', '설명만 하고 끝냄 — 시범 후 환자가 직접 시행하도록 확인해야 합니다 (−2)', 'edu-wrong', 2);
    else addErr('edu-anywhere', '복부 아무 곳이나 찌르라고 함 — 배꼽 5cm 이상 이격·윤번제를 교육해야 합니다 (−2)', 'edu-wrong', 2);
    paintOverlay(); instRefresh();
  }
  function applyMix(k) {
    var p = S.pen; if (S.held) return;
    p.mix = k;
    if (k === 'clear' && S.penType !== 'nph') { p.mixOk = true; fx('tap'); toast('맑은 용액 — 혼합하지 않고 그대로 사용 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'shake') { p.shakeTrap = true; addErr('mix-shake', '펜을 세게 흔들기 — 거품·기포로 용량 오류와 단백 변성을 일으킵니다. 혼탁형(NPH)은 손바닥 사이로 부드럽게 굴려 혼합합니다 (−2)', 'mix-shake', 2); }
    else if (k === 'none') addErr('mix-none', '혼탁형(NPH)을 섞지 않고 그대로 사용 — 농도가 불균일해 혈당 조절이 안 됩니다. 부드럽게 굴려 충분히 혼합합니다 (−2)', 'mix-none', 2);
    else if (k === 'roll') addErr('mix-roll', '맑은 용액을 굴려 혼합 — 맑은 용액은 혼합이 필요 없습니다. 세게 흔들면 기포로 용량 오류가 생깁니다 (−2)', 'mix-roll', 2);
    paintOverlay(); instRefresh();
  }
  /* ── 7/11 prime ── */
  function applyNeedle() {
    var p = S.prime; if (p.needle || S.held) return;
    p.needle = true; S.armed = null; fx('snap');
    toast('새 펜 니들 체결 ✓ — 외캡·내캡 제거, 1회용', 'ok');
    paintOverlay(); paintTray(); paintCta(); instRefresh();
  }
  function applyPrimeSkip() {
    S.prime.skipPen = true;
    addErr('prime-skip', '프라이밍 생략 — 공기 빼기(2단위) 없이 주입하면 바늘 안 공기 때문에 실제 투여량이 부족하고 약액 배출도 확인할 수 없습니다 (−2)', 'prime-skip', 2);
    paintOverlay(); instRefresh();
  }
  /* ── 8/11 site ── */
  function applySiteSpot(k) {
    var st = S.site; if (S.held) return;
    var sp = sightSpot(k); if (!sp) return;
    if (st.spotOk) { toast('이미 주사 부위를 선택했어요', 'info'); return; }
    st.spot = k;
    if (sp[4]) {
      st.spotOk = true; st.region = 'abdomen'; st.regionOk = true; st.inspect = true; fx('tap');
      toast(sp[3] + ' 선택 ✓ — 이전 우측 상복부와 윤번제 · 피부 사정 완료', 'ok');
    } else {
      st.spotOk = false;
      var smsg;
      if (k === 'prev') smsg = '이전 주사 부위 반복 — 같은 부위 반복은 지방비대(경결)를 일으킵니다. 윤번제로 다른 부위를 선택합니다 (−2)';
      else if (k === 'umb') smsg = '배꼽 바로 옆 주사 — 배꼽에서 2~5cm 이내는 피해 5cm 이상 떨어진 부위에 주사합니다 (−2)';
      else smsg = '경결(딱딱한 혹) 부위 — 흡수가 불규칙하고 통증이 있어 피합니다. 다른 부위를 선택합니다 (−2)';
      addErr('site-spot-' + k, smsg, 'site-spot-' + k, 2);
    }
    paintOverlay(); paintCta(); instRefresh();
  }
  function applySiteRegion(k) {
    if (S.held) return;
    var msg = k === 'arm'
      ? '상완 바깥쪽 — 이번 처방은 복부 피하주사입니다. 처방 부위를 확인하고 이전 부위와 다른 복부 지점을 선택합니다 (−2)'
      : '허벅지 앞·바깥쪽 — 이번 처방은 복부 피하주사입니다. 처방 부위를 확인하고 이전 부위와 다른 복부 지점을 선택합니다 (−2)';
    addErr('region-wrong', msg, 'region-wrong-' + k, 2);
    paintOverlay(); instRefresh();
  }
  /* ── 9/11 inject ── */
  function applyInjInsert() {
    var j = S.inject; if (S.held || j.insert) return;
    if (!j.angleOk) { toast('먼저 주사 각도를 90° 수직으로 맞추세요', 'info'); return; }
    j.insert = true; S.armed = null; fx('tap');
    toast('90° 수직 천자 완료 — 주입 버튼을 끝까지 누르고 유지하세요', 'ok');
    paintOverlay(); paintTray(); paintCta(); instRefresh();
  }
  function applyInjEarly() {
    var j = S.inject; if (S.held || j.holdDone) return;
    j.earlyPen = true;
    addErr('inj-early', '10초 미만 조기 발거 — 주입 후 10초 유지하지 않고 바늘을 빼면 약액이 누출되어 실제 투여량이 부족합니다. 10초간 바늘을 꽂은 채 유지합니다 (−2)', 'inj-early', 2);
    paintOverlay(); instRefresh();
  }
  function applyInjPull() {
    var j = S.inject; if (S.held || !j.holdDone || j.pull) return;
    j.pull = true; fx('swab');
    toast('바늘을 뽑고 마른 거즈로 가볍게 눌러 지혈 ✓', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  /* ── 10/11 finish ── */
  function applyFinDrop(k) {
    var f = S.finish; if (f.rows[k]) return;
    f.rows[k] = true; S.armed = null; fx('drop');
    toast((k === 'lancet' ? '사용한 란셋·채혈침' : '사용한 펜 니들') + ' → 손상성 폐기물통 즉시 폐기 ✓ (리캡 금지)', 'ok');
    paintOverlay(); paintTray(); paintCta(); instRefresh();
  }
  function applyFinAct(k) {
    var f = S.finish; if (f.rows[k]) return;
    if (k === 'site' && !f.rows.lancet) { toast('먼저 사용한 란셋·채혈침을 손상성 폐기물통에 폐기하세요', 'info'); return; }
    f.rows[k] = true; fx('tap');
    if (k === 'site') toast('채혈·주사 부위 출혈·반응 확인·지혈 ✓ — 이상 없음', 'ok');
    else toast('사용한 물품 정리·폐기물 분리 ✓', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyFinEdu(k) {
    var f = S.finish;
    f.ev = k;
    if (k === 'ok') { f.evOk = true; f.rows.educ = true; fx('tap'); toast('저혈당 증상 시 즉시 알림·15g 당질·15분 후 재측정 교육 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'endure') addErr('edu-endure', '저혈당은 참으면 낫는다고 설명 — 저혈당은 즉시 당질 보충이 필요하며 방치하면 의식 저하로 이어집니다. 15-15 법칙을 교육합니다 (−2)', 'edu2-wrong', 2);
    else if (k === 'double') addErr('edu-double', '인슐린 두 배 투여 — 임의 증량은 치명적 저혈당을 일으킵니다. 저혈당에서는 인슐린을 투여하지 않고 15g 당질·15분 후 재측정을 교육합니다 (−2)', 'edu2-wrong', 2);
    else addErr('edu-skip', '증상이 없으면 측정 불필요 — 무증상 저혈당도 있어 규칙적 측정과 15g 당질·15분 후 재측정 교육이 필요합니다 (−2)', 'edu2-wrong', 2);
    paintOverlay(); instRefresh();
  }
  function applyRecap() {
    S.finish.recap = true;
    addErr('fin-recap', '펜 니들 리캡 — 사용한 바늘에 캡을 다시 씌우면 찔림·감염 위험이 있습니다. 안전하게 분리해 손상성 폐기물통에 즉시 버립니다 (−2)', 'fin-recap', 2);
    paintOverlay(); instRefresh();
  }
  function applyTrash() {
    S.finish.trash = true;
    addErr('fin-trash', '손상성 폐기물 오분리 — 주사바늘·채혈침은 일반 쓰레기통이 아닌 손상성(날카로운) 폐기물통에 즉시 버립니다 (−2)', 'fin-trash', 2);
    paintOverlay(); instRefresh();
  }
  /* ── 드롭 판정 ── */
  function dropAt(uv, key) {
    var id = curStep().id, sp = stageXY(uv);
    if (id === 'check' && key === 'band') {
      if (near(sp.x, sp.y, ZS.check.rx[0], ZS.check.rx[1], 58)) { applyCheckRx(); return; }
      toast('입원팔찌를 처방지의 [성명·등록번호 대조] 칸으로 끌어다 대조하세요', 'info'); return;
    }
    if (id === 'finger') {
      var f = S.finger;
      if (!f.siteOk) { toast('먼저 손가락 측면을 선택하세요', 'info'); return; }
      var fsp = fnSpot(f.site), fx0 = fsp[1] * FW, fy0 = fsp[2] * FH;
      if (key === 'alcohol' && f.inspect && !f.alcoholOk) {
        if (Math.abs(sp.x - fx0) <= 46 + 30 && Math.abs(sp.y - fy0) <= 50 + 30) { S.armed = 'alcohol'; fx('pick'); toast('알코올 솜을 손가락 측면에 대었습니다 — 측면을 문질러 소독하세요', 'ok'); paintOverlay(); return; }
        toast('알코올 솜을 손가락 측면(점선 원)으로 끌어다 놓으세요', 'info'); return;
      }
      if (key === 'gauze' && f.alcoholOk && !f.dryOk) {
        if (Math.abs(sp.x - fx0) <= 46 + 30 && Math.abs(sp.y - fy0) <= 50 + 30) { S.armed = 'gauze'; fx('pick'); toast('마른 거즈를 손가락 측면에 대었습니다 — 문질러 완전히 건조하세요', 'ok'); paintOverlay(); return; }
        toast('마른 거즈를 손가락 측면(점선 원)으로 끌어다 놓으세요', 'info'); return;
      }
    }
    if (id === 'lancing') {
      var l = S.lance;
      if (key === 'strip' && l.stripOk && !l.inserted) {
        if (near(sp.x, sp.y, ZS.lancing.port[0], ZS.lancing.port[1], 60)) { applyStripInsert(); return; }
        toast('검사지를 혈당측정기 삽입구(점선 원)로 끌어다 놓으세요', 'info'); return;
      }
      if (key === 'gauze' && l.punctured && !l.firstDrop) {
        if (near(sp.x, sp.y, ZS.lancing.finger[0], ZS.lancing.finger[1], 60)) { applyWipe(); return; }
        toast('마른 거즈를 손가락 끝의 혈액 방울(점선 원)로 끌어다 첫 방울을 닦으세요', 'info'); return;
      }
      if (key === 'drop' && l.firstDrop && !l.apply) {
        if (near(sp.x, sp.y, ZS.lancing.port[0], ZS.lancing.port[1], 60)) { applyApply(); return; }
        toast('두 번째 방울을 검사지 흡입구(점선 원)로 끌어다 점적하세요', 'info'); return;
      }
    }
    if (id === 'interpret' && key.indexOf('lv:') === 0) {
      if (!(near(sp.x, sp.y, ZS.interpret.meter[0], ZS.interpret.meter[1], 86) || (sp.x >= 560 && sp.x <= 760 && sp.y >= 400 && sp.y <= 580))) { toast('해석 라벨을 측정기 화면(점선 원)으로 끌어다 놓으세요', 'info'); return; }
      applyLevel(key.slice(3)); return;
    }
    if (id === 'prime' && key === 'penneedle') {
      if (near(sp.x, sp.y, ZS.prime.tip[0], ZS.prime.tip[1], 60)) { applyNeedle(); return; }
      toast('새 펜 니들을 펜 끝(점선 원)으로 끌어다 체결하세요', 'info'); return;
    }
    if (id === 'site') {
      var st = S.site;
      if (!st.spotOk) { toast('먼저 주사 부위를 선택하세요', 'info'); return; }
      var ssp = sightSpot(st.spot), sx0 = ssp[1], sy0 = ssp[2];
      if (key === 'alcohol' && !st.alcoholOk) {
        if (Math.abs(sp.x - sx0) <= 46 + 30 && Math.abs(sp.y - sy0) <= 46 + 30) { S.armed = 'alcohol'; fx('pick'); toast('알코올 솜을 주사 부위에 대었습니다 — 안쪽에서 바깥쪽으로 문질러 소독하세요', 'ok'); paintOverlay(); return; }
        toast('알코올 솜을 주사 부위(점선 원)로 끌어다 놓으세요', 'info'); return;
      }
      if (key === 'gauze' && st.alcoholOk && !st.dryOk) {
        if (Math.abs(sp.x - sx0) <= 46 + 30 && Math.abs(sp.y - sy0) <= 46 + 30) { S.armed = 'gauze'; fx('pick'); toast('마른 거즈를 주사 부위에 대었습니다 — 문질러 완전히 건조하세요', 'ok'); paintOverlay(); return; }
        toast('마른 거즈를 주사 부위(점선 원)로 끌어다 놓으세요', 'info'); return;
      }
    }
    if (id === 'inject' && key === 'pen') {
      if (!S.inject.pinch) { toast('먼저 피부를 잡아올리세요', 'info'); return; }
      if (near(sp.x, sp.y, ZS.inject.ins[0], ZS.inject.ins[1], 60)) { applyInjInsert(); return; }
      toast('인슐린 펜을 천자 부위(점선 원)로 끌어다 90° 수직으로 찌르세요', 'info'); return;
    }
    if (id === 'finish' && (key === 'lancet' || key === 'needle')) {
      if (near(sp.x, sp.y, ZS.finish.sharps[0], ZS.finish.sharps[1], 62)) { applyFinDrop(key); return; }
      toast('사용한 ' + (key === 'lancet' ? '란셋·채혈침' : '펜 니들') + '을 손상성 폐기물통(점선 원)으로 끌어다 즉시 폐기하세요', 'info'); return;
    }
  }
  function handleZoneTap(zk) {
    var id = curStep().id, armed = S.armed;
    if (id === 'check' && zk === 'rx') {
      if (S.check.matched) return;
      if (armed !== 'band') { toast('입원팔찌를 끌어다(또는 눌러 선택 후) 이 칸에 대조하세요', 'info'); return; }
      applyCheckRx(); return;
    }
    if (id === 'lancing' && zk === 'strip') {
      if (S.lance.inserted) return;
      if (armed !== 'strip') { toast('검사지를 끌어다(또는 눌러 선택 후) 삽입구를 누르세요', 'info'); return; }
      applyStripInsert(); return;
    }
    if (id === 'lancing' && zk === 'wipe') {
      if (S.lance.firstDrop) return;
      if (armed !== 'gauze') { toast('마른 거즈를 끌어다(또는 눌러 선택 후) 손가락 끝을 누르세요', 'info'); return; }
      applyWipe(); return;
    }
    if (id === 'lancing' && zk === 'apply') {
      if (S.lance.apply) return;
      if (armed !== 'drop') { toast('두 번째 방울을 끌어다(또는 눌러 선택 후) 흡입구를 누르세요', 'info'); return; }
      applyApply(); return;
    }
    if (id === 'interpret' && zk === 'meter') {
      if (S.interp.ok) return;
      if (!armed || armed.indexOf('lv:') !== 0) { toast('트레이의 해석 라벨을 끌어다(또는 눌러 선택 후) 측정기 화면을 누르세요', 'info'); return; }
      applyLevel(armed.slice(3)); return;
    }
    if (id === 'prime' && zk === 'needle') {
      if (S.prime.needle) return;
      if (armed !== 'penneedle') { toast('새 펜 니들을 끌어다(또는 눌러 선택 후) 펜 끝을 누르세요', 'info'); return; }
      applyNeedle(); return;
    }
    if (id === 'inject' && zk === 'inj') {
      if (S.inject.insert) return;
      if (armed !== 'pen') { toast('인슐린 펜을 끌어다(또는 눌러 선택 후) 천자 부위를 누르세요', 'info'); return; }
      applyInjInsert(); return;
    }
    if (id === 'finish' && zk === 'sharps') {
      if (armed !== 'lancet' && armed !== 'needle') { toast('사용한 란셋·펜 니들을 끌어다(또는 눌러 선택 후) 폐기물통을 누르세요', 'info'); return; }
      applyFinDrop(armed); return;
    }
  }
  function scrubMove(uv) {
    var d = S && S.drag; if (!d || d.mode !== 'scrub') return;
    var id = curStep().id, sp = stageXY(uv);
    if (d.lu == null) { d.lu = uv.u; d.lv = uv.v; return; }
    var dx = (uv.u - d.lu) * FW, dy = (uv.v - d.lv) * FH;
    var dist = Math.hypot(dx, dy);
    d.lu = uv.u; d.lv = uv.v;
    if (dist < 0.5) return;
    if (id === 'finger') {
      var f = S.finger; if (!f.siteOk) return;
      var fsp = fnSpot(f.site), zx = fsp[1] * FW, zy = fsp[2] * FH;
      if (Math.abs(sp.x - zx) > 46 + 16 || Math.abs(sp.y - zy) > 50 + 16) return;
      if (!f.alcoholOk) {
        if (S.armed !== 'alcohol') return;
        f.alProg = Math.min(60, (f.alProg || 0) + Math.min(dist, 16));
        scrubLabel('finger', '<b>손가락 측면</b><br>알코올 솜 문지름 ' + Math.round(clamp(f.alProg / 60, 0, 1) * 100) + '%');
        if (f.alProg >= 60) {
          f.alcoholOk = true; S.armed = null; fx('hyg_scrub');
          toast('알코올 솜으로 손가락 측면 소독 완료 ✓ — 이제 마른 거즈로 완전히 건조하세요', 'ok');
          paintOverlay(); paintCta(); instRefresh();
        }
        return;
      }
      if (!f.dryOk) {
        if (S.armed !== 'gauze') return;
        f.dryProg = Math.min(45, (f.dryProg || 0) + Math.min(dist, 14));
        scrubLabel('finger', '<b>손가락 측면</b><br>거즈로 건조 ' + Math.round(clamp(f.dryProg / 45, 0, 1) * 100) + '%');
        if (f.dryProg >= 45) {
          f.dryOk = true; S.armed = null; fx('hyg_scrub');
          toast('마른 거즈로 완전 건조 완료 ✓ — 알코올이 마른 뒤 채혈합니다', 'ok');
          paintOverlay(); paintCta(); instRefresh();
        }
      }
      return;
    }
    if (id === 'site') {
      var st = S.site; if (!st.spotOk) return;
      var ssp = sightSpot(st.spot), sx = ssp[1], sy = ssp[2];
      if (Math.abs(sp.x - sx) > 46 + 16 || Math.abs(sp.y - sy) > 46 + 16) return;
      if (!st.alcoholOk) {
        if (S.armed !== 'alcohol') return;
        st.alProg = Math.min(60, (st.alProg || 0) + Math.min(dist, 16));
        scrubLabel('site', '<b>' + esc(ssp[3].split(' (')[0]) + '</b><br>알코올 솜 문지름 ' + Math.round(clamp(st.alProg / 60, 0, 1) * 100) + '%');
        if (st.alProg >= 60) {
          st.alcoholOk = true; S.armed = null; fx('hyg_scrub');
          toast('알코올 솜으로 주사 부위 소독 완료 ✓ — 이제 마른 거즈로 완전히 건조하세요', 'ok');
          paintOverlay(); paintCta(); instRefresh();
        }
        return;
      }
      if (!st.dryOk) {
        if (S.armed !== 'gauze') return;
        st.dryProg = Math.min(45, (st.dryProg || 0) + Math.min(dist, 14));
        scrubLabel('site', '<b>' + esc(ssp[3].split(' (')[0]) + '</b><br>거즈로 건조 ' + Math.round(clamp(st.dryProg / 45, 0, 1) * 100) + '%');
        if (st.dryProg >= 45) {
          st.dryOk = true; S.armed = null; fx('hyg_scrub');
          toast('마른 거즈로 완전 건조 완료 ✓ — 알코올이 마른 뒤 주사합니다', 'ok');
          paintOverlay(); paintCta(); instRefresh();
        }
      }
      return;
    }
    if (id === 'pen' && S.penType === 'nph' && !S.pen.mixOk) {
      var z2 = ZS.pen.scrub;
      if (Math.abs(sp.x - z2[0]) > 46 + 16 || Math.abs(sp.y - z2[1]) > 74 + 16) return;
      S.pen.mixProg = Math.min(60, (S.pen.mixProg || 0) + Math.min(dist, 16));
      scrubLabel('pen', '<b>인슐린 펜</b><br>손바닥 사이로 굴려 혼합 ' + Math.round(clamp(S.pen.mixProg / 60, 0, 1) * 100) + '%');
      if (S.pen.mixProg >= 60) {
        S.pen.mixOk = true; S.pen.mix = 'roll'; fx('hyg_scrub');
        toast('부드럽게 굴려 혼합 완료 ✓ — 혼탁형(NPH) 균일 혼합', 'ok');
        paintOverlay(); paintCta(); instRefresh();
      }
    }
  }
  function ghostShow(kind, x, y) {
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'bst-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }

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
  function trayItemKey(trIt) {
    var tool = trIt.getAttribute('data-tool'), k = trIt.getAttribute('data-k');
    if (tool === 'level') return 'lv:' + k;
    return '';
  }
  function itemIconOf(k) {
    if (k === 'band') return 'band';
    if (k === 'alcohol') return 'alcohol';
    if (k === 'gauze') return 'gauze';
    if (k === 'strip') return 'teststrip';
    if (k === 'drop') return 'drop';
    if (k === 'penneedle' || k === 'needle') return 'penneedle';
    if (k === 'pen') return 'pen';
    if (k === 'lancet') return 'lancet';
    if (k === 'lv:low' || k === 'lv:normal' || k === 'lv:high') return 'glucometer';
    return 'box';
  }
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
    var id = curStep().id;
    /* ── 트레이 항목 (드래그 소스) ── */
    var trIt = t.closest && t.closest('.bst-tray-item');
    if (trIt) {
      if (S.complete) return;
      if (trIt.getAttribute('data-tool') === 'item') return;
      var tk = trayItemKey(trIt);
      if (!tk) return;
      S.drag = { mode: 'tray', key: tk, icon: itemIconOf(tk), x0: e.clientX, y0: e.clientY, moved: false };
      return;
    }
    /* ── 홀드 버튼 ── */
    var hb = t.closest && t.closest('[data-hold]');
    if (hb) {
      if (S.complete || S.hold) return;
      var hk = hb.getAttribute('data-hold');
      if (!holdAllowed(hk)) { holdDenied(hk); return; }
      S.hold = { k: hk }; S.holdP[hk] = 0; hb.classList.add('holding'); updateHoldBars(hk, 0);
      M._holdDown = { x: e.clientX, y: e.clientY, at: performance.now() };
      try { e.preventDefault(); } catch (erH) {}
      return;
    }
    /* ── 드래그 아이템 (무대) ── */
    var di = t.closest && t.closest('.bst-ditem');
    if (di) {
      if (S.complete) return;
      var dk = di.getAttribute('data-drag');
      S.drag = { mode: 'ditem', k: dk, icon: itemIconOf(dk), x0: e.clientX, y0: e.clientY, moved: false };
      try { e.preventDefault(); } catch (erD) {}
      return;
    }
    /* ── 문지름 구역 ── */
    var scz = t.closest && t.closest('.bst-scrubzone');
    if (scz) {
      if (S.complete) return;
      var skey = scz.getAttribute('data-scrub');
      if (id === 'finger') {
        if (!S.finger.alcoholOk && S.armed !== 'alcohol') { toast('먼저 [알코올 솜]을 손가락 측면으로 끌어다 놓거나 눌러 선택하세요', 'info'); return; }
        if (S.finger.alcoholOk && !S.finger.dryOk && S.armed !== 'gauze') { toast('먼저 [마른 거즈]를 손가락 측면으로 끌어다 놓거나 눌러 선택하세요', 'info'); return; }
      } else if (id === 'site') {
        if (!S.site.alcoholOk && S.armed !== 'alcohol') { toast('먼저 [알코올 솜]을 주사 부위로 끌어다 놓거나 눌러 선택하세요', 'info'); return; }
        if (S.site.alcoholOk && !S.site.dryOk && S.armed !== 'gauze') { toast('먼저 [마른 거즈]를 주사 부위로 끌어다 놓거나 눌러 선택하세요', 'info'); return; }
      } else if (id !== 'pen') return;
      var uv1 = uvFromClient(e.clientX, e.clientY);
      S.drag = { mode: 'scrub', key: skey, lu: uv1 ? uv1.u : null, lv: uv1 ? uv1.v : null };
      try { e.preventDefault(); } catch (erS2) {}
      return;
    }
    /* ── 슬라이더 ── */
    var trk = t.closest && t.closest('.sl-track');
    if (trk) {
      var slk = trk.getAttribute('data-key');
      S.drag = { mode: 'slider', key: slk };
      setSliderFromClient(slk, e.clientX);
      try { e.preventDefault(); } catch (erSl) {}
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
    if (d.mode === 'tray') {
      if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) { d.moved = true; ghostShow(d.icon, e.clientX, e.clientY); }
      if (d.moved) ghostShow(d.icon, e.clientX, e.clientY);
      return;
    }
    if (d.mode === 'ditem') {
      if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) { d.moved = true; ghostShow(d.icon, e.clientX, e.clientY); }
      if (d.moved) ghostShow(d.icon, e.clientX, e.clientY);
      return;
    }
    if (d.mode === 'scrub') { var uvS = uvFromClient(e.clientX, e.clientY); if (uvS) scrubMove(uvS); return; }
    if (d.mode === 'slider') { setSliderFromClient(d.key, e.clientX); return; }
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
      var hk0 = S.hold.k;
      if (holdAllowed(hk0)) holdRelease(false); else holdRelease(true);
    }
    if (M._holdDown) {
      var hd = M._holdDown; M._holdDown = null;
      M._lastTap = { x: hd.x, y: hd.y, at: performance.now() };
      M._supUntil = performance.now() + 450;
    }
    var d = S.drag; if (!d) return;
    var uv = uvFromClient(e.clientX, e.clientY);
    S.drag = null;
    if (d.mode === 'slider') { paintOverlay(); paintCta(); instRefresh(); return; }
    if (d.mode === 'scrub') { paintOverlay(); return; }
    if (d.mode === 'ditem') {
      ghostHide();
      if (d.moved) M._supUntil = performance.now() + 260;
      if (d.moved && uv && inFrame(uv, 0.03)) dropAt(uv, d.k);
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
    var di = e.target.closest && e.target.closest('.bst-ditem');
    if (di) {
      if (S.complete) return;
      var dk = di.getAttribute('data-drag');
      S.armed = (S.armed === dk) ? null : dk; fx('tap');
      paintTray(); paintOverlay(); instRefresh(); return;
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
        else { if (S.prep.sel.length >= 12) { toast('카트 선반이 가득 찼어요 (최대 12개)', 'info'); return; } S.prep.selMap[idx] = true; S.prep.sel.push(idx); fx('pick'); }
        paintTray(); paintOverlay(); paintCta(); return;
      }
      var tk = trayItemKey(trIt);
      if (tk) {
        if (curStep().id === 'interpret' && S.interp.ok) { toast('이미 혈당 해석을 완료했어요', 'info'); return; }
        S.armed = (S.armed === tk) ? null : tk; fx('tap');
        paintTray(); paintOverlay(); instRefresh();
        return;
      }
    }
    if (S.armed && e.target.closest && e.target.closest('#bst-frame')) {
      var uv = uvFromClient(e.clientX, e.clientY);
      if (uv) { dropAt(uv, S.armed); return; }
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
    /* ── 무대 구역 탭(드롭존) ── */
    if (act === 'bst-zone') { if (!S.done) handleZoneTap(el.getAttribute('data-k')); return; }

    /* ── 1/11 물품 준비 ── */
    if (act === 'bst-prep-done') {
      if (id !== 'prep') return;
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var missP = S.items.filter(function (it) { return it.ok && !S.prep.selMap[it.i]; });
      if (S.prep.sel.length < okN) { addErr('prep-miss', '물품 준비 누락 — ' + (missP[0] ? missP[0].name : '필수 물품') + ' 등 ' + missP.length + '개가 빠졌어요 (−2)', 'prep-miss', 2); return; }
      completeStep('물품 준비 완료'); return;
    }
    /* ── 2/11 손위생·대상자 확인·설명·사정 ── */
    if (act === 'bst-cq') {
      if (id !== 'check') return;
      var qk = el.getAttribute('data-k');
      if (qk === 'closed') {
        S.check.openQ = 'closed'; S.check.trapClosed = true;
        addErr('closed-q', '폐쇄형 질문 — “OOO 님이세요?”라고 물으면 동명이인·대상자 오인을 막을 수 없습니다. 개방형 질문으로 성함을 확인합니다 (−2)', 'closed-q', 2);
        paintOverlay(); instRefresh(); return;
      }
      S.check.openQ = 'open'; fx('tap');
      toast('개방형 질문 ✓ — “성함이 어떻게 되세요?”', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'bst-check-act') { if (id !== 'check') return; applyCheckAct(el.getAttribute('data-k')); return; }
    if (act === 'bst-refuse') { if (id !== 'check') return; applyRefuse(el.getAttribute('data-k')); return; }
    if (act === 'bst-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '손위생 누락 — 대상자 확인 전 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'check-hyg', 2); return; }
      if (S.check.openQ !== 'open') { addErr('check-ask', '대상자 확인(개방형 질문) 누락 — “성함이 어떻게 되세요?”라고 개방형으로 물어 입원팔찌·등록번호를 대조해야 합니다 (−2)', 'check-ask', 2); return; }
      if (!S.check.matched) { addErr('check-wri', '입원팔찌↔처방지 대조 누락 — 처방지 칸으로 팔찌를 끌어다 대조해야 합니다 (−2)', 'check-wri', 2); return; }
      if (!S.check.explained) { addErr('check-explain', '대상자에게 목적·절차 설명 누락 (−2)', 'check-explain', 2); return; }
      if (S.refuse && !S.check.evOk) { addErr('check-refuse', '주사 공포·거부 대응 누락 — 이유와 통증 완화법을 설명하고 처방 변경은 담당 의사와 상의하도록 안내해야 합니다 (−2)', 'check-refuse', 2); return; }
      if (!S.check.rxcheck) { addErr('check-rx', '혈당측정(BST)·인슐린 펜 처방 확인 누락 — 처방 확인 버블을 눌러야 합니다 (−2)', 'check-rx', 2); return; }
      if (!S.check.fasting) { addErr('check-fasting', '공복 여부·마지막 식사 시간(식전/식후) 확인 누락 (−2)', 'check-fasting', 2); return; }
      if (!S.check.prevsite) { addErr('check-prevsite', '이전 주사 부위·윤번제 계획 확인 누락 (−2)', 'check-prevsite', 2); return; }
      if (!S.check.hypo) { addErr('check-hypo', '저혈당 증상(식은땀·손 떨림·어지럼) 사정 누락 (−2)', 'check-hypo', 2); return; }
      completeStep('손위생·대상자 확인·설명·사정 완료'); return;
    }
    /* ── 3/11 손가락 소독·건조·측면 선택 ── */
    if (act === 'bst-finger-act') { if (id !== 'finger') return; applyFingerAct(el.getAttribute('data-k')); return; }
    if (act === 'bst-allergy') { if (id !== 'finger') return; applyAllergy(el.getAttribute('data-k')); return; }
    if (act === 'bst-finger-site') { if (id !== 'finger') return; applyFingerSite(el.getAttribute('data-k')); return; }
    if (act === 'bst-finger-wet') { if (id !== 'finger') return; applyFingerWet(); return; }
    if (act === 'bst-finger-done') {
      if (id !== 'finger') return;
      if (S.allergy && !S.finger.evOk) { addErr('allergy-miss', '알레르기 병력 대응 누락 — 대체 소독(비누와 물·다른 소독제 담당 확인)과 보고가 필요합니다 (−2)', 'allergy-miss', 2); return; }
      if (!S.finger.inspect) { addErr('finger-inspect', '손가락 피부 상태 확인 누락 — 부종·상처·경결을 확인해야 합니다 (−2)', 'finger-inspect', 2); return; }
      if (!S.finger.gloves) { addErr('finger-gloves', '청결 장갑 착용 누락 (−2)', 'finger-gloves', 2); return; }
      if (!S.finger.siteOk) { addErr('finger-site-miss', S.finger.site ? '채혈 부위 오류 — 손가락 끝 중앙이 아닌 측면에서 채혈해야 합니다 (−2)' : '채혈 부위 선택 누락 — 손가락 그림에서 측면을 선택해야 합니다 (−2)', 'finger-site-miss', 2); return; }
      if (!S.finger.alcoholOk) { addErr('finger-alcohol', '알코올 솜 소독 누락 — 채혈 부위를 알코올 솜으로 소독해야 합니다 (−2)', 'finger-alcohol', 2); return; }
      if (!S.finger.dryOk) { addErr('finger-dry', '완전 건조 누락 — 마른 거즈로 완전히 건조한 뒤 채혈합니다 (−2)', 'finger-dry', 2); return; }
      completeStep('손가락 측면 소독·완전 건조·측면 선택 완료'); return;
    }
    /* ── 4/11 시험지·채혈·첫 방울 닦기·둘째 방울 측정 ── */
    if (act === 'bst-strip-chk') { if (id !== 'lancing') return; applyStripChk(); return; }
    if (act === 'bst-lance-squeeze') { if (id !== 'lancing') return; applyLanceTrap('squeeze'); return; }
    if (act === 'bst-lance-shake') { if (id !== 'lancing') return; applyLanceTrap('shake'); return; }
    if (act === 'bst-lance-punct') { if (id !== 'lancing') return; return; }
    if (act === 'bst-lance-done') {
      if (id !== 'lancing') return;
      var l0 = S.lance;
      if (!l0.stripOk) { addErr('strip-miss', '검사지 유효기간 확인 누락 — 유효기간·개봉 후 사용기한을 확인해야 합니다 (−2)', 'strip-miss', 2); return; }
      if (!l0.inserted) { addErr('strip-ins', '검사지 삽입 누락 — 검사지를 혈당측정기에 삽입해야 합니다 (−2)', 'strip-ins', 2); return; }
      if (!l0.punctured) { addErr('lance-miss', '채혈 누락 — 채혈침으로 손가락 측면을 천자해야 합니다 (−2)', 'lance-miss', 2); return; }
      if (!l0.firstDrop) { addErr('lance-wipe-miss', '첫 방울 닦기 누락 — 첫 번째 방울은 마른 거즈로 닦아내고 두 번째 방울로 측정합니다 (−2)', 'lance-wipe-miss', 2); return; }
      if (!l0.apply) { addErr('lance-apply-miss', '검사지 흡입 누락 — 두 번째 방울을 검사지에 흡입시켜야 합니다 (−2)', 'lance-apply-miss', 2); return; }
      completeStep('채혈·혈당 판독 완료 — ' + S.bg + ' mg/dL'); return;
    }
    /* ── 5/11 혈당 수치 해석·분기 대응 ── */
    if (act === 'bst-gdm') { if (id !== 'interpret') return; applyGdm(el.getAttribute('data-k')); return; }
    if (act === 'bst-interp-act') { if (id !== 'interpret') return; applyInterpAct(el.getAttribute('data-k')); return; }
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
    if (act === 'bst-pen-act') { if (id !== 'pen' || S.held) return; applyPenAct(el.getAttribute('data-k')); return; }
    if (act === 'bst-edu') { if (id !== 'pen' || S.held) return; applyEdu(el.getAttribute('data-k')); return; }
    if (act === 'bst-mix') { if (id !== 'pen' || S.held) return; applyMix(el.getAttribute('data-k')); return; }
    if (act === 'bst-pen-done') {
      if (id !== 'pen') return;
      if (S.held) { completeStep('인슐린 투여 보류 (' + heldLabel() + ')'); return; }
      var missP2 = PEN_ROWS.filter(function (r) { return !S.pen.rows[r[0]]; });
      if (missP2.length) { addErr('pen-rows', '인슐린 펜 확인 누락 — ' + missP2[0][1].replace(/^[①②③④⑤⑥]\s*/, '') + ' (−2)', 'pen-rows-' + missP2[0][0], 2); return; }
      if (S.edu && !S.pen.evOk) { addErr('pen-edu-miss', '펜 바늘 교육 누락 — 바늘은 1회용·매번 교체, 시범 후 직접 시행 확인이 필요합니다 (−2)', 'pen-edu-miss', 2); return; }
      if (!S.pen.mixOk) { addErr('pen-mix-miss', '약액 확인 누락 — ' + (S.penType === 'nph' ? '혼탁형(NPH)은 부드럽게 굴려 혼합해야 합니다' : '맑은 용액은 혼합하지 않고 그대로 사용합니다') + ' (−2)', 'pen-mix-miss', 2); return; }
      completeStep('인슐린 펜 5R·유효기간·약액 확인 완료'); return;
    }
    /* ── 7/11 새 니들·프라이밍·다이얼 ── */
    if (act === 'bst-prime-skip') { if (id !== 'prime' || S.held) return; applyPrimeSkip(); return; }
    if (act === 'bst-prime-done') {
      if (id !== 'prime') return;
      if (S.held) { completeStep('인슐린 투여 보류 (' + heldLabel() + ')'); return; }
      if (!S.prime.needle) { addErr('prime-needle', '새 펜 니들 체결 누락 — 매번 새 1회용 펜 니들을 체결해야 합니다 (−2)', 'prime-needle', 2); return; }
      if (!S.prime.primed || !S.prime.drop) { addErr('prime-skip', '프라이밍 생략 — 2단위 공기 빼기와 바늘 끝 물방울 확인을 시행해야 합니다 (−2)', 'prime-skip', 2); return; }
      if (!S.prime.doseSet) { addErr('prime-dose', '인슐린 단위(다이얼) 오설정 — 처방은 ' + S.dose + '단위인데 다이얼이 ' + S.prime.dose + '단위입니다. 5R·용량 창을 소리 내어 확인합니다 (−2)', 'prime-dose', 2); return; }
      completeStep('프라이밍 2단위·용량 ' + S.dose + '단위 설정 완료'); return;
    }
    /* ── 8/11 주사 부위 선택·윤번제·소독·건조 ── */
    if (act === 'bst-site-spot') { if (id !== 'site' || S.held) return; applySiteSpot(el.getAttribute('data-k')); return; }
    if (act === 'bst-site-region') { if (id !== 'site' || S.held) return; applySiteRegion(el.getAttribute('data-k')); return; }
    if (act === 'bst-site-done') {
      if (id !== 'site') return;
      if (S.held) { completeStep('인슐린 투여 보류 (' + heldLabel() + ')'); return; }
      if (!S.site.spotOk) {
        if (S.site.spot === 'prev') addErr('site-spot-miss', '이전 주사 부위 반복 — 윤번제로 다른 부위를 선택해야 합니다 (−2)', 'site-spot-miss', 2);
        else if (S.site.spot === 'umb') addErr('site-spot-miss', '배꼽 바로 옆 주사 — 배꼽에서 2~5cm 이상 떨어진 부위에 주사해야 합니다 (−2)', 'site-spot-miss', 2);
        else if (S.site.spot === 'lip') addErr('site-spot-miss', '경결 부위 주사 — 경결·멍·출혈 부위는 피해야 합니다 (−2)', 'site-spot-miss', 2);
        else addErr('site-spot-miss', '주사 부위 선택 누락 — 복부 그림에서 올바른 지점을 선택해야 합니다 (−2)', 'site-spot-miss', 2);
        return;
      }
      if (!S.site.alcoholOk) { addErr('site-alcohol', '알코올 솜 소독 누락 — 주사 부위를 안쪽에서 바깥쪽으로 소독해야 합니다 (−2)', 'site-alcohol', 2); return; }
      if (!S.site.dryOk) { addErr('site-dry', '완전 건조 누락 — 알코올이 완전히 마른 뒤 주사합니다 (−2)', 'site-dry', 2); return; }
      completeStep('주사 부위 선택·소독·건조 완료'); return;
    }
    /* ── 9/11 90° 주입·10초 유지 ── */
    if (act === 'bst-inj-early') { if (id !== 'inject' || S.held) return; applyInjEarly(); return; }
    if (act === 'bst-inj-pull') { if (id !== 'inject' || S.held) return; applyInjPull(); return; }
    if (act === 'bst-inj-pinch' || act === 'bst-inj-hold') return;
    if (act === 'bst-inj-done') {
      if (id !== 'inject') return;
      if (S.held) { completeStep('인슐린 투여 보류 (' + heldLabel() + ')'); return; }
      if (!S.inject.pinch) { addErr('inj-pinch-miss', '피부 잡기 누락 — 피부를 잡아올려 천자해야 합니다 (−2)', 'inj-pinch-miss', 2); return; }
      if (!S.inject.angleOk) { addErr('inj-angle-miss', '주사 각도 누락·오류 — 피부를 잡아올려 90° 수직으로 천자해야 합니다 (−2)', 'inj-angle-miss', 2); return; }
      if (!S.inject.insert) { addErr('inj-insert-miss', '천자 누락 — 90° 수직으로 천자해야 합니다 (−2)', 'inj-insert-miss', 2); return; }
      if (!S.inject.holdDone) { addErr('inj-hold-miss', '주입·10초 유지 누락 — 주입 버튼을 끝까지 누르고 10초간 바늘을 꽂은 채 유지해야 합니다 (−2)', 'inj-hold-miss', 2); return; }
      if (!S.inject.pull) { addErr('inj-pull-miss', '바늘 빼기 누락 — 10초 유지 후 바늘을 뽑고 마른 거즈로 가볍게 눌러야 합니다 (−2)', 'inj-pull-miss', 2); return; }
      completeStep('90° 주입·10초 이상 유지 완료'); return;
    }
    /* ── 10/11 폐기·마무리 손위생·교육 ── */
    if (act === 'bst-fin-act') { if (id !== 'finish') return; applyFinAct(el.getAttribute('data-k')); return; }
    if (act === 'bst-fin-edu') { if (id !== 'finish') return; applyFinEdu(el.getAttribute('data-k')); return; }
    if (act === 'bst-fin-recap') { if (id !== 'finish') return; applyRecap(); return; }
    if (act === 'bst-fin-trash') { if (id !== 'finish') return; applyTrash(); return; }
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
      check: { openQ: c.openQ, trapClosed: !!c.trapClosed, matched: !!c.matched, explained: !!c.explained, rxcheck: !!c.rxcheck, fasting: !!c.fasting, prevsite: !!c.prevsite, hypo: !!c.hypo, ev: c.ev, evOk: !!c.evOk, ready: checkReady() },
      finger: { inspect: !!f.inspect, gloves: !!f.gloves, alcoholOk: !!f.alcoholOk, dryOk: !!f.dryOk, alProg: Math.round(f.alProg || 0), dryProg: Math.round(f.dryProg || 0), site: f.site, siteOk: !!f.siteOk, wetPen: !!f.wetPen, ev: f.ev, evOk: !!f.evOk, ready: fingerReady() },
      lance: { stripOk: !!l.stripOk, inserted: !!l.inserted, punctured: !!l.punctured, firstDrop: !!l.firstDrop, apply: !!l.apply, read: !!l.read, squeeze: !!l.squeeze, shakeTrap: !!l.shakeTrap, expTrap: !!l.expTrap, ready: lanceReady() },
      interp: { pick: it.pick, ok: !!it.ok, rows: Object.assign({}, it.rows), rowKeys: interpRows().map(function (r) { return r[0]; }), ev: it.ev, evOk: !!it.evOk, ready: interpReady() },
      pen: { rows: Object.assign({}, pn.rows), mix: pn.mix, mixOk: !!pn.mixOk, mixProg: Math.round(pn.mixProg || 0), ev: pn.ev, evOk: !!pn.evOk, shakeTrap: !!pn.shakeTrap, ready: penReady() },
      prime: { needle: !!pr.needle, dial: pr.dial, primed: !!pr.primed, drop: !!pr.drop, dose: pr.dose, doseSet: !!pr.doseSet, skipPen: !!pr.skipPen, target: S.dose, ready: primeReady() },
      site: { region: st.region, regionOk: !!st.regionOk, spot: st.spot, spotOk: !!st.spotOk, inspect: !!st.inspect, alcoholOk: !!st.alcoholOk, dryOk: !!st.dryOk, alProg: Math.round(st.alProg || 0), dryProg: Math.round(st.dryProg || 0), wetTrap: !!st.wetTrap, ready: siteReady() },
      inject: { pinch: !!j.pinch, angle: j.angle, angleOk: !!j.angleOk, insert: !!j.insert, press: !!j.press, holdDone: !!j.holdDone, pull: !!j.pull, earlyPen: !!j.earlyPen, ready: injectReady() },
      finish: { rows: Object.assign({}, S.finish.rows), rowKeys: finRows().map(function (r) { return r[0]; }), ev: S.finish.ev, evOk: !!S.finish.evOk, recap: !!S.finish.recap, trash: !!S.finish.trash, ready: finishReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, totalChecks: recordChecks().length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed, hold: S.hold ? S.hold.k : null, holdP: S.holdP ? (S.holdP[S.hold ? S.hold.k : ''] || 0) : 0,
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function markDoneBefore(i) {
    if (i >= 2) {
      S.hygList.main.count = Math.max(1, S.hygList.main.count);
      S.check = { openQ: 'open', trapClosed: false, matched: true, explained: true, rxcheck: true, fasting: true, prevsite: true, hypo: true, ev: S.refuse ? 'explain' : '', evOk: !!S.refuse };
    }
    if (i >= 3) S.finger = { inspect: true, gloves: true, alcoholOk: true, dryOk: true, alProg: 60, dryProg: 45, site: 'idx_side', siteOk: true, wetPen: false, ev: S.allergy ? 'alt' : '', evOk: !!S.allergy };
    if (i >= 4) {
      S.lance = { stripOk: true, inserted: true, punctured: true, firstDrop: true, apply: true, read: true, squeeze: false, expTrap: false, shakeTrap: false };
      if (!S.times.measured) S.times.measured = hhmmNow();
    }
    if (i >= 5) {
      S.interp = { pick: S.bgLevel, ok: true, rows: {}, ev: S.gdm ? 'explain' : '', evOk: !!S.gdm };
      interpRows().forEach(function (r) { S.interp.rows[r[0]] = true; });
      if ((S.bgLevel !== 'normal' || S.gdm) && !S.times.reported) S.times.reported = hhmmNow();
    }
    if (i >= 6 && !S.held) S.pen = { rows: { r_patient: true, r_drug: true, r_dose: true, r_route: true, r_time: true, exp: true }, mix: S.penType === 'nph' ? 'roll' : 'clear', mixOk: true, mixProg: 60, ev: S.edu ? 'one' : '', evOk: !!S.edu, shakeTrap: false };
    if (i >= 7 && !S.held) S.prime = { needle: true, dial: 2, primed: true, drop: true, dose: S.dose, doseSet: true, skipPen: false };
    if (i >= 8 && !S.held) S.site = { region: 'abdomen', regionOk: true, spot: 'lu', spotOk: true, inspect: true, alcoholOk: true, dryOk: true, alProg: 60, dryProg: 45, wetTrap: false };
    if (i >= 9 && !S.held) S.inject = { pinch: true, angle: 90, angleOk: true, insert: true, press: true, holdDone: true, pull: true, earlyPen: false };
    if (i >= 10) {
      S.finish = { rows: {}, ev: 'ok', evOk: true, recap: false, trash: false };
      finRows().forEach(function (r) { S.finish.rows[r[0]] = true; });
      S.hygList.fin.count = Math.max(1, S.hygList.fin.count);
    }
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.hold = null; S.holdP = {}; S.complete = null;
    S.hygList = { main: newHyg(), fin: newHyg() };
    S.check = newCheck(); S.finger = newFinger(); S.lance = newLance(); S.interp = newInterp(); S.pen = newPen();
    S.prime = newPrime(); S.site = newSite(); S.inject = newInject(); S.finish = newFinish(); S.record = newRecord();
    S.times = { start: hhmmNow(), measured: '', reported: '' };
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      var cap = S.items.filter(function (it) { return it.ok; }).length;
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < cap) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    markDoneBefore(i);
    enterStep(i);
    paintAll();
  }

  window.NS_BSTSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 22; } catch (e) { return true; }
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
        S.hygList.main.count = Math.max(1, S.hygList.main.count);
        S.hygList.fin.count = Math.max(1, S.hygList.fin.count);
        markDoneBefore(10);
        S.record = newRecord();
        S.complete = null; S.armed = null; S.drag = null; S.hold = null; S._hygKey = null;
        S.stepIdx = 10; S.phase = 'run';
        paintAll();
        openRecord();
      }
    }
  };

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
})();
