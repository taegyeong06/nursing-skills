/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.36.0 — 30번 말초정맥관(PIV) 삽입·유지관리 「2D 벡터 황금 엔진」(NS_PIVSIM)
   ─ 01~29번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 말초정맥 카테터(18~24G)·지혈대·CHG 소독솜·멸균 투명 드레싱·연장관/수액세트·NS 플러싱 주사기·반창고·방수 패드·손상성 폐기물함·청결 장갑·손소독제·간호기록지 + 함정: 유효기간 지난 카테터·부적절 게이지(26G)·비멸균 거즈, −2)
      → 2) 손위생 6단계 · 대상자 확인(개방형+입원팔찌 대조) · 처방·목적·설명 · 알레르기(라텍스/CHG/테이프)·항응고제·수술측(유방절제·동정맥루) 금기 확인
      → 3) 정맥 선택(비우세 팔·전완 직선 정맥·원위부→근위부·관절/판막 회피·금기 팔 회피) · 편안한 체위·방수 패드 (분기: 주사 공포·미주신경 반응 / 고령 취약 정맥 / 소아 보호자 동반 / 임신 30주 측위)
      → 4) 지혈대(천자 부위 10~15cm 위·1~2분 초과 금지) · 청결 장갑 · 정맥 촉진 · 소독(중심→바깥 나선형/격자 CHG) · 완전 자연 건조(입으로 불기·손 부채질 금지) · 카테터 게이지·유효기간·손상 확인·priming (분기: 클로르헥시딘 알레르기)
      → 5) 정맥 고정(피부 아래로 당김) · 베벨 위로 15~30° 천자 → 혈액 역류(flashback) 확인 → 각도 낮춰 2~3mm 전진(관통 주의) (분기: 빠른 수액·18G 굵은 카테터)
      → 6) 카테터(외관)만 혈관 내 전진 · 지혈대 해제(플러싱/수액 전 반드시) · 정맥 상부 압박하며 스타일렛 제거 즉시 손상성 폐기물함 직폐기(리캡핑 금지)
      → 7) 연장관·헤파린캡 연결 · 0.9% 생리식염수(NS) 10mL 맥동 플러싱으로 개통성·부종/통증 확인(저항·부종 시 억지 주입 금지) (분기: 침윤·혈관외유출)
      → 8) 멸균 투명 필름 드레싱(삽입부 육안 확인 가능) · J-loop 고정 · 날짜/시각/게이지/시술자 이니셜 라벨(본명 금지)
      → 9) 합병증 사정·대응(정맥염·침윤·혈관외유출·혈종·폐쇄·감염·신경 자극·2회 천자 실패 시 상급자 요청) (분기: 정맥염)
      → 10) 삽입부 관찰 교육(통증·부종·발적·냉감·새는 증상 시 즉시 호출) · 수액/연결 상태 재확인(점적수 계산) · 손상성/감염성 폐기물 분리 · 마무리 손위생 6단계(누락 −2) (분기: 점적수 계산 42gtt/분)
      → 11) 간호기록지(삽입 시각·부위(좌/우·혈관)·카테터 게이지·시도 횟수·역류/개통성·고정/드레싱 상태·합병증 유무·대상자 반응·교육 내용·본명 0건·scrollTop 보존) → 성적표(다시 연습하기·확인·나가기)
   ─ 모든 선택자 .piv-root 하위 스코프 격리 · html[data-pivsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';
  var VERSION = '2.36.0';
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비(유효기간·게이지·멸균 확인)' },
    { id: 'check', tag: '손위생 6단계·대상자 확인(개방형+팔찌)·처방·알레르기·금기 확인' },
    { id: 'vein', tag: '적절한 정맥 선택(비우세 팔·원위부→근위부·관절 회피)·체위·방수 패드' },
    { id: 'site', tag: '지혈대(10~15cm 위)·청결 장갑·소독(중심→바깥 나선형)·완전 건조' },
    { id: 'insert', tag: '정맥 고정·베벨 위로 15~30° 천자 → 혈액 역류(flashback) → 2~3mm 전진' },
    { id: 'advance', tag: '카테터만 전진·지혈대 해제·스타일렛 즉시 직폐기(리캡핑 금지)' },
    { id: 'flush', tag: '연장관·헤파린캡 연결·생리식염수 플러싱(개통성·부종/통증 확인)' },
    { id: 'secure', tag: '멸균 투명 드레싱·J-loop 고정·날짜/시각/게이지/이니셜 라벨' },
    { id: 'assess', tag: '합병증 사정·대응(정맥염·침윤·혈관외유출·혈종·폐쇄·감염·신경 자극)' },
    { id: 'teach', tag: '삽입부 관찰 교육·수액/연결 재확인·폐기물 분리·마무리 손위생 6단계' },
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
  /* OSCE 30번 10케이스 — 사이트 osce-extra-data.js 30번 케이스와 상황 일치
     peds=소아(보호자 동반·고정) · elderly=고령 취약 정맥 · rapid=빠른 수액(18G) · pregnant=임신 30주(측위)
     phlebitis=정맥염(발적·온기·압통) · infiltration=침윤·혈관외유출(창백·부종·차가움) · chgAllergy=클로르헥시딘 알레르기
     anxious=주사 공포·미주신경 반응 · flowCalc=점적수 계산(42gtt/분) */
  var CASE_MAP = {
    'piv-outpatient-iv':          { note: '외래 성인 탈수 — 비우세 팔 전완 직선 정맥·20~24G 카테터, 중심→바깥 나선형 소독·완전 건조 후 15~30° 베벨 위로 천자' },
    'piv-peds-iv':                { peds: true, note: '학령기 소아 탈수·보호자 동반 — 보호자와 안정·짧은 설명·고정, 24G 소아용 카테터로 무균 삽입' },
    'piv-elderly-frail':          { elderly: true, note: '고령·피부 얇고 정맥 취약 — 전완의 곧고 탄력 있는 정맥을 24~22G로 부드럽게 천자하고 출혈 시 충분히 압박' },
    'piv-er-rapid-fluid':         { rapid: true, note: '저혈량 의심·빠른 수액 — 18G 굵은 카테터로 큰 정맥에 삽입하고 수액 속도·활력징후 확인' },
    'piv-pregnant':               { pregnant: true, note: '임신 30주 탈수 — 측위(하대정맥 압박 회피), 수액 종류·양·속도와 산모 호흡·부종·체중 변화 확인' },
    'piv-phlebitis':              { phlebitis: true, note: '말초정맥관 3일째 — 삽입 부위 발적·온기·압통·정맥을 따라 붉게 번짐: 정맥염 의심 → 즉시 카테터 제거·보고·기록·냉찜질' },
    'piv-infiltration':           { infiltration: true, note: '수액 주입 중 삽입 부위 창백·부종·차가움 — 침윤·혈관외유출: 즉시 수액 중단·카테터 제거·부위 올리기·보고·누출 약물/해독제 확인' },
    'piv-chlorhexidine-allergy':  { chgAllergy: true, note: '클로르헥시딘 접촉 피부염 병력 — 소독 부위 발적·가려움: 즉시 닦아내고 알레르기 보고, 대체 소독제·부위를 담당에게 확인' },
    'piv-anxious-refuse':         { anxious: true, note: '주사 공포·혈관미주신경 반응 병력 — 눕힌 자세에서 설명 후 시행, 어지럼·창백 시 즉시 중단·다리 올리기·상태 사정' },
    'piv-flow-rate-calc':         { flowCalc: true, note: '수액 500mL/4시간·20gtt/mL 세트 — 분당 약 42gtt(500×20÷240=41.7)로 계산하고 유량계로 조절' }
  };
  var PRACTICE_CASE = { note: '연습 — 내과 58세 여성 김OO, 수액 주입을 위한 말초정맥관(PIV) 삽입 처방 · 비우세 팔 전완 직선 정맥·20~24G·중심→바깥 소독·15~30° 베벨 위로 천자' };
  var PREP_REQ = ['말초정맥 카테터(18G·20G·22G·24G)', '지혈대', '클로르헥시딘·알코올 소독솜', '멸균 투명 필름 드레싱(테가덤)', '연장관·수액세트·3-way', '0.9% 생리식염수 프리필드 플러싱 주사기', '고정용 반창고·테이프', '방수 패드', '손상성 폐기물함', '청결 장갑', '손소독제', '간호기록지'];
  var PREP_SHORT = ['IV 카테터', '지혈대', 'CHG 소독솜', '투명 드레싱', '연장관·수액세트', 'NS 플러싱', '반창고·테이프', '방수 패드', '손상성 폐기물함', '청결 장갑', '손소독제', '간호기록지'];
  var PREP_TRAP_SHORT = ['유효기간 지난 카테터', '부적절 게이지(26G)', '비멸균 거즈'];
  var PREP_TRAPS = [
    ['유효기간 지난 카테터', '유효기간이 지난 카테터입니다 — 삽입 전 포장·유효기간·손상 여부를 반드시 확인합니다 (−2)'],
    ['부적절한 게이지 카테터(26G 소아용)', '수액 주입에는 20~24G(빠른 수액·수혈은 18~20G)가 적절합니다 — 부적절한 게이지는 유속 부족·정맥염 위험을 높입니다 (−2)'],
    ['비멸균 거즈(개봉 방치)', '비멸균 거즈는 삽입부 드레싱으로 부적절합니다 — 멸균 투명 필름 드레싱을 사용합니다 (−2)']
  ];
  /* 카트 위에 담은 물품이 놓이는 자리 (3줄: 4 + 4 + 4 = 12) */
  var PREP_SLOTS = [
    [0.23, 0.250], [0.38, 0.250], [0.53, 0.250], [0.68, 0.250],
    [0.23, 0.468], [0.38, 0.468], [0.53, 0.468], [0.68, 0.468],
    [0.23, 0.680], [0.38, 0.680], [0.53, 0.680], [0.68, 0.680]
  ];
  /* 2/11 손위생·대상자 확인·처방/알레르기·금기 확인 */
  var CHECK_OPTS = [
    ['open', '개방형으로 성함을 묻고 입원팔찌의 이름·등록번호와 대조한 뒤 처방·목적·알레르기(라텍스·CHG·테이프)·항응고제·수술측(유방절제·동정맥루) 금기를 확인한다', '정답 — 개방형+팔찌 대조·처방·알레르기·항응고제·수술측 금기 확인'],
    ['nameonly', '이름만 불러 대답하면 확인된 것으로 본다', '함정 −2 (개방형 질문+팔찌 대조 필요)'],
    ['rxonly', '처방지만 보고 대상자 확인 없이 물품을 준비한다', '함정 −2 (대상자 확인 누락)'],
    ['noallergy', '알레르기·항응고제·수술측 병력은 확인하지 않는다', '함정 −2 (알레르기·금기 확인 필요)']
  ];
  var CHECK_ROWS = [
    ['id', '① 개방형으로 “성함이 어떻게 되세요?”라고 묻고 입원팔찌의 이름·등록번호와 대조한다'],
    ['order', '② 처방지와 입원팔찌로 처방(수액 종류·속도)·목적을 확인하고 삽입 목적·절차를 설명해 협조를 구한다'],
    ['allergy', '③ 라텍스·클로르헥시딘·테이프 알레르기와 항응고제 복용 여부를 확인한다'],
    ['contra', '④ 유방절제술·동정맥루(투석 루프)·마비 사지 등 천자 금기 팔이 있는지 확인한다'],
    ['site', '⑤ 천자 부위 피부(정맥염·손상·부종·발적)와 비우세 팔(오른손잡이=왼팔) 여부를 확인한다']
  ];
  /* 3/11 정맥 선택·체위 */
  var VEIN_OPTS = [
    ['forearm', '비우세 팔의 전완(또는 손등)에 있는 곧고 탄력 있는 정맥을 원위부에서 근위부 순으로 선택하고, 편안한 체위에서 팔 아래에 방수 패드를 깐다', '정답 — 비우세 팔·전완 직선 정맥·원위부→근위부·편안한 체위·방수 패드'],
    ['wrist', '손목 관절 바로 위의 구불구불한 정맥을 고른다', '함정 −2 (관절 부위·구불구불한 정맥 회피)'],
    ['phlebitic', '정맥염·손상·부종이 있는 부위의 정맥을 고른다', '함정 −2 (정맥염·손상 부위 천자 금지)'],
    ['contra', '유방절제술·동정맥루가 있는 팔의 정맥을 고른다', '함정 −2 (임파부종·혈류 이상으로 금기 팔)']
  ];
  var VEIN_ROWS = [
    ['arm', '① 비우세 팔(오른손잡이는 왼팔)을 사용하고 유방절제술·동정맥루·마비 사지는 피한다'],
    ['distal', '② 원위부(손등·전완 하부)에서 근위부 순으로 선택하고 관절·판막 부위는 피한다'],
    ['palp', '③ 직선이고 탄력 있는 정맥을 촉진으로 확인해 선택한다 (정맥판막·구불구불·취약 정맥 회피)'],
    ['position', '④ 대상자를 편안한 체위(팔을 받쳐 팔꿈치·손목이 편안한 위치)로 하고 팔 아래 방수 패드를 깐다'],
    ['explain', '⑤ 삽입 목적과 절차를 설명하고 협조를 구한다 (소아는 보호자와 함께 안정·고정)']
  ];
  /* 주사 공포·미주신경 반응 — STEP 3 분기 (piv-anxious-refuse) */
  var ANXIOUS_OPTS = [
    ['anxiousok', '눕힌 자세에서 절차를 설명한 뒤 시행하고, 어지럼·창백 시 즉시 중단해 다리를 올리고 상태를 사정한다', '정답 — 눕힌 자세·설명·어지럼 시 즉시 중단·다리 올리기·상태 사정'],
    ['stand', '서 있는 채로 바로 찌른다', '함정 −2 (실신·낙상 위험)'],
    ['silent', '설명 없이 진행한다', '함정 −2 (공포·거부가 커짐)'],
    ['leave', '기절하면 그냥 두고 나간다', '함정 −2 (상태 확인·다리 올리기 필요)']
  ];
  /* 고령·쇠약 환자 — STEP 3 분기 (piv-elderly-frail) */
  var ELDERLY_OPTS = [
    ['elderlyok', '전완의 곧고 탄력 있는 정맥을 확인해 24~22G로 부드럽게 천자하고 출혈 시 충분히 압박한다', '정답 — 전완 직선 정맥·24~22G 부드럽게·충분한 압박'],
    ['force', '손목의 구부러진 정맥을 힘껏 찌른다', '함정 −2 (손상·정맥염 위험)'],
    ['repeat', '같은 부위를 여러 번 찌른다', '함정 −2 (혈종·손상 위험)'],
    ['tourn5', '지혈대를 5분간 조여 둔다', '함정 −2 (울혈·정맥 손상 위험)']
  ];
  /* 소아·말초정맥관 — STEP 3 분기 (piv-peds-iv) */
  var PEDS_OPTS = [
    ['pedsok', '보호자와 함께 안정시키고 시행 전 절차를 짧게 설명하며 고정하여 무균적으로 삽입한다', '정답 — 보호자와 안정·짧은 설명·고정·무균 삽입'],
    ['force', '강제로 누르고 빠르게 시행한다', '함정 −2 (손상·거부 위험이 큼)'],
    ['giveup', '울면 포기한다', '함정 −2 (안정 후 시행)'],
    ['nofix', '고정 없이 삽입한다', '함정 −2 (카테터 이탈·손상 위험)']
  ];
  /* 임신·수액 — STEP 3 분기 (piv-pregnant) */
  var PREGNANT_OPTS = [
    ['pregok', '측위(옆으로 누운 자세)로 하대정맥 압박을 피하고 수액 종류·양·속도와 호흡·부종·체중 변화를 확인한다', '정답 — 측위·수액 종류/양/속도·호흡/부종/체중 확인'],
    ['supine', '앙와위로 눕혀 하대정맥을 압박한 채 시행한다', '함정 −2 (측위로 하대정맥 압박 회피)'],
    ['fast', '처방과 무관하게 빠르게 수액을 준다', '함정 −2 (수액 과다·폐부종 위험)'],
    ['urine', '소변량은 보지 않는다', '함정 −2 (배설·부종 확인 필요)']
  ];
  /* 4/11 지혈대·장갑·소독·건조 */
  var SITE_OPTS = [
    ['scrubok', '천자 부위 10~15cm 위에 지혈대를 적용해 정맥을 충혈시키고, 청결 장갑을 낀 뒤 클로르헥시딘으로 중심→바깥 나선형(또는 격자)으로 넓게 소독하고 완전히 건조시킨다', '정답 — 지혈대 10~15cm 위·중심→바깥 나선형 소독·완전 건조'],
    ['close', '지혈대를 천자 부위 바로 위(2cm)에 감는다', '함정 −2 (천자 부위 10~15cm 위)'],
    ['wet', '소독제가 마르기 전에 젖은 상태로 천자한다', '함정 −2 (완전 건조 필요)'],
    ['dot', '소독솜으로 천자점만 콕 찍어 소독한다', '함정 −2 (중심→바깥 나선형으로 넓게)']
  ];
  var SITE_ROWS = [
    ['tourn', '① 천자 부위 10~15cm 위에 지혈대를 적용해 정맥을 충혈시킨다 (1~2분을 넘기지 않는다)'],
    ['glove', '② 청결 장갑을 착용하고 정맥을 촉진해 다시 확인한다'],
    ['scrub', '③ 클로르헥시딘(또는 70% 알코올)으로 중심에서 바깥으로 나선형/격자로 넓게 소독한다 (30초 이상 문지르기)'],
    ['dry', '④ 소독제를 완전히 자연 건조시킨다 (입으로 불거나 손으로 부채질하지 않는다)'],
    ['catheter', '⑤ 카테터 크기(20~24G·빠른 수액/수혈 18~20G)·유효기간·손상 여부를 확인하고 생리식염수로 priming한다']
  ];
  /* 클로르헥시딘 알레르기 — STEP 4 분기 (piv-chlorhexidine-allergy) */
  var CHG_OPTS = [
    ['chgok', '즉시 소독제를 닦아내고 알레르기를 담당에게 보고한 뒤 대체 소독제(예: 70% 알코올·포비돈)와 부위를 확인받는다', '정답 — 즉시 닦아내기·알레르기 보고·대체 소독제/부위 확인'],
    ['again', '같은 소독제로 다시 닦는다', '함정 −2 (알레르기 악화)'],
    ['rub', '문지르고 그대로 진행한다', '함정 −2 (자극이 커짐)'],
    ['ignore', '보고 없이 넘어간다', '함정 −2 (알레르기 기록·보고 필요)']
  ];
  /* 5/11 정맥 고정·천자 */
  var INSERT_OPTS = [
    ['angle', '피부를 아래쪽으로 당겨 정맥을 고정하고, 베벨을 위로 향하게 15~30°로 천자해 혈액 역류(flashback)를 확인한 뒤 각도를 낮춰 2~3mm 더 전진한다', '정답 — 피부 고정·베벨 위로 15~30°·역류 확인·각도 낮춰 2~3mm'],
    ['flat', '베벨을 아래로 향하게 하고 5°로 얕게 긁듯이 천자한다', '함정 −2 (베벨 위로·15~30°)'],
    ['deep', '90°로 세게 찌른다', '함정 −2 (정맥 관통·손상 위험)'],
    ['push', '혈액 역류 확인 없이 카테터를 끝까지 밀어 넣는다', '함정 −2 (역류 확인 후 각도 낮춰 진행)']
  ];
  var INSERT_ROWS = [
    ['stretch', '① 비우세 손으로 피부를 아래쪽으로 당겨 정맥을 고정한다'],
    ['bevel', '② 카테터 베벨을 위로 향하게 하고 15~30° 각도로 정맥을 천자한다 (카테터 priming 확인)'],
    ['flash', '③ 카테터 허브에 혈액 역류(flashback)가 차오르는 것을 확인한다'],
    ['lower', '④ 각도를 낮추고 2~3mm 더 전진해 카테터 끝이 정맥 내에 위치하도록 한다 (관통 주의)']
  ];
  /* 빠른 수액·굵은 카테터 — STEP 5 분기 (piv-er-rapid-fluid) */
  var RAPID_OPTS = [
    ['rapidok', '빠른 수액에는 18G(또는 16G) 굵은 카테터로 큰 정맥에 삽입하고 수액 속도·활력징후를 확인한다', '정답 — 18G 굵은 카테터·큰 정맥·수액 속도/활력징후 확인'],
    ['g26', '26G 소아용 카테터를 사용한다', '함정 −2 (속도가 충분하지 않음)'],
    ['nodress', '투명 드레싱 없이 고정한다', '함정 −2 (감염·이탈 위험)'],
    ['waitbp', '혈압이 오를 때까지 기다렸다가 수액을 시작한다', '함정 −2 (수액이 우선)']
  ];
  /* 6/11 카테터 전진·지혈대 해제·스타일렛 폐기 */
  var ADV_OPTS = [
    ['advok', '바늘(스타일렛)을 고정한 채 카테터(외관)만 혈관 내로 전진시키고, 지혈대를 풀고, 정맥 상부를 압박하며 스타일렛을 제거한 즉시 손상성 폐기물함에 직폐기한다', '정답 — 카테터만 전진·지혈대 해제·스타일렛 즉시 직폐기'],
    ['together', '바늘과 카테터를 함께 밀어 넣는다', '함정 −2 (카테터만 전진)'],
    ['leave', '지혈대를 푼 채로 플러싱·수액을 연결한다', '함정 −2 (지혈대는 카테터 전진 후 반드시 해제)'],
    ['recap', '스타일렛을 손으로 리캡핑해 재사용한다', '함정 −2 (리캡핑 금지 — 즉시 손상성 폐기물함 직폐기)']
  ];
  var ADV_ROWS = [
    ['stylet', '① 바늘(스타일렛)을 고정한 채 카테터 외관만 혈관 내로 전진시킨다 (바늘을 다시 밀어 넣지 않는다)'],
    ['tourn', '② 지혈대를 푼다 (플러싱·수액 연결 전 반드시 해제)'],
    ['pressure', '③ 카테터 끝 위 정맥을 손가락으로 압박하며 스타일렛을 뽑는다'],
    ['sharps', '④ 스타일렛을 리캡핑하지 않고 즉시 손상성 폐기물함에 버린다']
  ];
  /* 7/11 연장관·헤파린캡·생리식염수 플러싱 */
  var FLUSH_OPTS = [
    ['pulse', '연장관·헤파린캡을 연결하고 0.9% 생리식염수 10mL 프리필드 주사기로 맥동(밀고-멈춤)하며 부드럽게 플러싱해 개통성을 확인하고, 부종·통증·저항이 없으면 양압을 유지하며 잠근다', '정답 — 연장관 연결·생리식염수 맥동 플러싱·개통성/부종/통증 확인'],
    ['force', '저항이 있는데도 힘껏 밀어 넣어 플러싱한다', '함정 −2 (저항 시 억지 주입 금지)'],
    ['air', '공기만 주사기에 넣어 플러싱한다', '함정 −2 (생리식염수로 플러싱)'],
    ['nocap', '헤파린캡 없이 연장관을 열어 둔다', '함정 −2 (헤파린캡·양압 잠금)']
  ];
  var FLUSH_ROWS = [
    ['connect', '① 연장관·헤파린캡(무침 캡)을 무균적으로 연결한다'],
    ['ns', '② 0.9% 생리식염수 10mL 프리필드 주사기로 부드럽게 플러싱한다 (맥동법·억지 주입 금지)'],
    ['patent', '③ 삽입부 부종·창백·통증 없이 저항 없이 개통되는지 확인한다'],
    ['clamp', '④ 양압을 유지하며 클램프·헤파린캡을 잠그고 연결부 누출이 없는지 확인한다']
  ];
  /* 침윤·혈관외유출 — STEP 7 분기 (piv-infiltration) */
  var INFIL_OPTS = [
    ['infilok', '즉시 수액을 멈추고 카테터를 제거한 뒤 부위를 올리고 담당에게 보고하며 누출 약물·해독제 여부를 확인한다', '정답 — 즉시 수액 중단·카테터 제거·부위 올림·보고·누출 약물/해독제 확인'],
    ['continue', '수액을 계속 넣는다', '함정 −2 (조직 손상이 커짐)'],
    ['massage', '부위를 주물러 마사지한다', '함정 −2 (약물 확산·손상 위험)'],
    ['watch', '그냥 관찰한다', '함정 −2 (보고·처치 필요)']
  ];
  /* 8/11 드레싱·라벨·J-loop 고정 */
  var SECURE_OPTS = [
    ['dress', '삽입부를 멸균 투명 필름 드레싱으로 덮어 고정하고(삽입부 육안 확인 가능), 연장관을 J-loop(루프)로 고정한 뒤 날짜·시각·게이지·시술자 이니셜 라벨을 붙인다', '정답 — 투명 드레싱(삽입부 관찰 가능)·J-loop 고정·날짜/시각/게이지/이니셜 라벨'],
    ['gauze', '불투명 거즈를 겹쳐 덮어 테이프로 고정한다', '함정 −2 (삽입부 육안 관찰 불가)'],
    ['nolabel', '날짜·게이지 라벨 없이 테이프만 붙인다', '함정 −2 (날짜·시각·게이지·이니셜 라벨 필요)'],
    ['straight', '연장관을 팽팽하게 당겨 고정한다', '함정 −2 (J-loop로 여유를 두고 고정)']
  ];
  var SECURE_ROWS = [
    ['film', '① 멸균 투명 필름 드레싱을 삽입부 중심에 붙이고 공기를 빼며 피부에 밀착시킨다 (삽입부 육안 확인 가능)'],
    ['label', '② 드레싱 가장자리에 날짜·시각·카테터 게이지·시술자 이니셜을 적은 라벨을 붙인다 (본명 금지)'],
    ['loop', '③ 연장관을 J-loop(루프)로 부드럽게 말아 테이프로 고정한다'],
    ['check', '④ 드레싱·고정 상태와 삽입부(발적·부종·누출 없음)를 확인한다']
  ];
  /* 9/11 합병증 사정·대응 */
  var ASSESS_OPTS = [
    ['normal', '삽입부에 발적·부종·통증·냉감·누출이 없고 저항 없이 개통되며, 정맥염·침윤·혈관외유출·혈종·감염·신경 자극 징후가 없음을 확인·기록한다', '정답 — 합병증 없음: 삽입부 깨끗·부종/발적/통증 없음·개통 양호'],
    ['mild', '삽입부가 약간 붉어도 계속 수액을 주입한다', '함정 −2 (발적·통증은 즉시 사정·보고)'],
    ['later', '합병증 사정은 다음 교대 때 한다', '함정 −2 (삽입 직후·매 교대마다 사정)'],
    ['painok', '통증을 호소해도 정상으로 본다', '함정 −2 (통증·부종·발적은 합병증 징후)']
  ];
  var ASSESS_ROWS = [
    ['site', '① 삽입부 피부를 사정한다 — 발적·부종·통증·열감·냉감·창백·누출·혈종 여부'],
    ['signs', '② 정맥염(통증·발적·부종·열감·정맥을 따라 붉은 선)·침윤(부종·창백·차갑고 촉촉)·혈관외유출·감염·신경 자극(저림·감각 이상) 징후를 확인한다'],
    ['patent', '③ 카테터 개통성(플러싱 저항 없음)과 수액 주입 상태·연결부 누출 여부를 확인한다'],
    ['report', '④ 이상 징후가 있으면 즉시 보고·기록하고, 2회 이상 천자에 실패하면 반복 시도를 멈추고 상급자에게 요청한다'],
    ['prevent', '⑤ 매 근무조·교대마다 삽입부를 사정하고 드레싱 오염·느슨함·카테터 이동 여부를 확인한다']
  ];
  /* 정맥염 — STEP 9 분기 (piv-phlebitis) */
  var PHLEB_OPTS = [
    ['phlebok', '정맥염을 의심해 즉시 카테터를 제거하고 담당에게 보고·기록하며 냉찜질을 적용한다', '정답 — 정맥염 의심: 즉시 카테터 제거·보고·기록·냉찜질'],
    ['coldonly', '그대로 두고 냉찜질만 한다', '함정 −2 (카테터를 제거해야 함)'],
    ['faster', '수액을 더 빠르게 넣는다', '함정 −2 (손상을 키움)'],
    ['tapemore', '테이프를 더 감는다', '함정 −2 (원인 카테터를 제거해야 함)']
  ];
  /* 10/11 관찰 교육·수액 확인·마무리 */
  var TEACH_OPTS = [
    ['teachok', '삽입 부위의 통증·부종·발적·냉감·새는 증상이 있으면 즉시 호출하도록 교육하고, 수액 종류·속도·연결 상태를 재확인한 뒤 폐기물을 분리하고 장갑을 벗어 마무리 손위생 6단계를 시행한다', '정답 — 관찰 교육·수액/연결 상태 재확인·폐기물 분리·마무리 손위생 6단계'],
    ['silent', '교육은 나중에 하고 물품만 정리한다', '함정 −2 (관찰 교육 누락)'],
    ['reuse', '사용한 바늘·거즈를 일반 폐기물에 버린다', '함정 −2 (손상성·감염성 폐기물 분리)'],
    ['nosoap', '장갑만 벗고 손위생 없이 마무리한다', '함정 −2 (마무리 손위생 6단계)']
  ];
  var TEACH_ROWS = [
    ['edu', '① 삽입 부위의 통증·부종·발적·냉감·새는 증상이 있으면 즉시 간호사에게 알리도록 교육한다'],
    ['line', '② 수액 종류·속도(점적수)·연결 상태와 카테터 고정을 재확인한다'],
    ['waste', '③ 바늘·스타일렛은 손상성 폐기물함, 거즈·장갑·소독솜은 감염성 폐기물로 분리해 정리한다'],
    ['soap', '④ 장갑을 벗어 감염성 폐기물에 버리고 물과 비누로 손위생 6단계를 시행한다']
  ];
  /* 점적수 계산 — STEP 10 분기 (piv-flow-rate-calc) */
  var FLOW_OPTS = [
    ['flowok', '약 42gtt/분(500×20÷240=41.7)으로 계산하고 유량계로 조절한다', '정답 — 42gtt/분 (500mL×20gtt/mL ÷ 240분 = 41.7)'],
    ['g21', '21gtt/분', '함정 −2 (시간 계산이 다릅니다 — 8시간일 때)'],
    ['g125', '125gtt/분', '함정 −2 (단위·시간 계산 오류)'],
    ['g10', '10gtt/분', '함정 −2 (너무 느립니다)']
  ];
  var RECORD_RESPS = [
    '삽입 부위 통증·부종·발적·냉감 없음을 확인하고 즉시 호출하도록 교육함 — 대상자 “알겠습니다”라고 함',
    '수액 종류·속도·연결 상태를 재확인하고 이상 없음',
    '마무리 손위생(6단계)을 시행하고 폐기물을 분리 정리함',
    '이상 반응 관찰 중 — 삽입부 사정·활력징후 재확인함'
  ];
  /* ── SVG 아이콘 (48×48, 통일 외곽선) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'catheter': return '<svg viewBox="0 0 48 48"><rect x="20" y="8" width="12" height="10" rx="2.5" ' + f('#ffd6e2') + o + '/><path d="M26 18 v10" stroke="' + OUT + '" stroke-width="3" stroke-linecap="round"/><path d="M40 6 L26 30" stroke="' + OUT + '" stroke-width="2" stroke-linecap="round"/><path d="M22 30 h12 l-3 10 h-6 z" ' + f('#ffffff') + o + '/><circle cx="28" cy="12" r="1.8" ' + f('#ffffff') + '/></svg>';
      case 'tourniquet': return '<svg viewBox="0 0 48 48"><ellipse cx="24" cy="24" rx="15" ry="10" fill="none" stroke="#2f79bf" stroke-width="6"/><path d="M34 18 c3 2 5 2 7 0" stroke="' + OUT + '" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M12 28 c-2 3 -3 5 -2 8" stroke="#2f79bf" stroke-width="4" stroke-linecap="round" fill="none"/></svg>';
      case 'swab': return '<svg viewBox="0 0 48 48"><rect x="8" y="14" width="22" height="20" rx="3" ' + f('#eef5fb') + o + '/><path d="M11 20 h16 M11 26 h10" stroke="#7fa3c2" stroke-width="2" stroke-linecap="round"/><rect x="28" y="16" width="13" height="16" rx="3" ' + f('#ffffff') + o + '/><circle cx="34.5" cy="24" r="4" ' + f('#d8f1e4') + o + '/></svg>';
      case 'dressing': return '<svg viewBox="0 0 48 48"><rect x="8" y="8" width="32" height="32" rx="5" ' + f('#e8f6fb') + o + '/><rect x="15" y="15" width="18" height="18" rx="3" fill="none" stroke="#7fb4e8" stroke-width="2" stroke-dasharray="3 3"/><path d="M32 32 l6 6" stroke="' + OUT + '" stroke-width="2.4" stroke-linecap="round"/></svg>';
      case 'extline': return '<svg viewBox="0 0 48 48"><path d="M8 18 c8 -8 24 -8 30 0 c5 7 -2 14 -10 14 c-8 0 -16 6 -16 10" fill="none" stroke="#7fb4e8" stroke-width="5" stroke-linecap="round"/><path d="M8 18 c8 -8 24 -8 30 0 c5 7 -2 14 -10 14 c-8 0 -16 6 -16 10" fill="none" stroke="' + OUT + '" stroke-width="2" stroke-linecap="round" opacity=".55"/><rect x="30" y="26" width="12" height="9" rx="2.5" ' + f('#ffffff') + o + '/><path d="M36 30 h4" stroke="#2f79bf" stroke-width="2.4" stroke-linecap="round"/></svg>';
      case 'syringe': return '<svg viewBox="0 0 48 48"><rect x="12" y="18" width="24" height="12" rx="3" ' + f('#e6f6fb') + o + '/><path d="M8 24 h4 M36 24 h4 M40 24 v6" stroke="' + OUT + '" stroke-width="2.6" stroke-linecap="round"/><path d="M18 21 v6 M23 21 v6 M28 21 v6" stroke="#7fb4e8" stroke-width="2" stroke-linecap="round"/><path d="M36 18 v12" stroke="' + OUT + '" stroke-width="2.4"/></svg>';
      case 'tape': return '<svg viewBox="0 0 48 48"><circle cx="22" cy="24" r="13" ' + f('#ffffff') + o + '/><circle cx="22" cy="24" r="5.5" ' + f('#e3f0fb') + o + '/><path d="M35 24 h8 M35 18 h6" stroke="' + OUT + '" stroke-width="2.6" stroke-linecap="round"/></svg>';
      case 'pad': return '<svg viewBox="0 0 48 48"><path d="M8 14 L30 8 L40 22 L18 30 Z" ' + f('#bfe0f6') + o + '/><path d="M13 19 L29 14 M17 24 L33 19" stroke="#5b9bd5" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'sharps': return '<svg viewBox="0 0 48 48"><rect x="12" y="14" width="24" height="28" rx="3" ' + f('#ffd9d9') + o + '/><rect x="10" y="8" width="28" height="8" rx="3" ' + f('#d8435f') + o + '/><path d="M22 22 l4 4 l-4 4 M26 26 h-6" stroke="#d8435f" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>';
      case 'gloves': return '<svg viewBox="0 0 48 48"><path d="M14 42 v-14 l-3 -8 c-1 -3 2 -4 3 -2 l4 6 v-14 c0 -3 4 -3 4 0 v10 c0 -3 4 -3 4 0 v1 c0 -3 4 -3 4 0 v2 c0 -2 4 -2 4 1 v8 c0 6 -4 10 -8 10 z" ' + f('#9fd0f5') + o + '/></svg>';
      case 'sanitizer': return '<svg viewBox="0 0 48 48"><rect x="17" y="19" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="24" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 19 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="14" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="16" y="18" width="16" height="23" rx="4" ' + f('#ffffff') + o + '/><path d="M24 18 v-6 h8 v4" fill="none" ' + o + '/><circle cx="33" cy="12" r="2.6" ' + f('#9fd0f5') + o + '/><rect x="20" y="25" width="8" height="8" rx="1.5" ' + f('#dceefc') + o + '/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'expired': return '<svg viewBox="0 0 48 48"><rect x="8" y="14" width="32" height="20" rx="4" ' + f('#f1e4c4') + o + '/><rect x="14" y="19" width="10" height="10" rx="2" ' + f('#ffffff') + o + '/><path d="M8 8 L40 40" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'badgauge': return '<svg viewBox="0 0 48 48"><rect x="18" y="12" width="8" height="8" rx="2" ' + f('#ffe7a8') + o + '/><path d="M22 20 v16" stroke="' + OUT + '" stroke-width="2.6" stroke-linecap="round"/><path d="M17 36 h10" stroke="' + OUT + '" stroke-width="2.6" stroke-linecap="round"/><path d="M8 8 L40 40" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'nogauze': return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="24" rx="4" ' + f('#f6f1e4') + o + '/><path d="M14 18 h20 M14 24 h20 M14 30 h14" stroke="#c9b989" stroke-width="1.8" stroke-linecap="round"/><path d="M8 8 L40 40" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    var n = String(name || '');
    if (/유효기간/.test(n)) return 'expired';
    if (/게이지/.test(n)) return 'badgauge';
    if (/거즈/.test(n)) return 'nogauze';
    if (/카테터/.test(n)) return 'catheter';
    if (/지혈대/.test(n)) return 'tourniquet';
    if (/소독솜/.test(n)) return 'swab';
    if (/드레싱/.test(n)) return 'dressing';
    if (/연장관|수액세트/.test(n)) return 'extline';
    if (/생리식염수|주사기/.test(n)) return 'syringe';
    if (/반창고|테이프/.test(n)) return 'tape';
    if (/방수 패드/.test(n)) return 'pad';
    if (/폐기물/.test(n)) return 'sharps';
    if (/장갑/.test(n)) return 'gloves';
    if (/손소독/.test(n)) return 'sanitizer';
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
    var p = { name: '김OO', sex: '여', age: 58, regNo: '20261225', birth: '1968-05-12', room: '내과 병실', dx: '탈수·수액 치료', cc: '어지럽고 물을 잘 못 마셔서 수액을 맞아야 한대요.' };
    var m = /([가-힣A-Za-z]{1,5})\s*\(([남여])\s*\/\s*(\d+)\)/.exec(t);
    if (m) { p.name = m[1]; p.sex = m[2]; p.age = Number(m[3]); }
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
    p.age = Number(p.age) || 58;
    return p;
  }
  function rxSummary() {
    var t = S; if (!t) return '';
    var ord = ''; try { ord = String((t.emr && t.emr.order) || '').trim(); } catch (e) {}
    if (!ord) ord = '말초정맥관(PIV) 삽입·유지관리 처방 — 무균적으로 천자·고정·flush 후 합병증 증상을 교육하세요.';
    return ord;
  }
  function hhmmNow() { var d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function sexTxt() { return S && S.patient && S.patient.sex === '여' ? '여' : '남'; }
  function gaugeOf() {
    if (!S) return '22G';
    if (S.rapid) return '18G';
    if (S.peds) return '24G';
    if (S.elderly) return '24~22G';
    return '22G';
  }
  function veinSiteDesc() { return '좌측 전완 · 전완 직선 정맥(요측피정맥)'; }
  function pivLabel() { return gaugeOf() + ' · 좌측 전완 · ' + S.patient.age + '세'; }
  function buildItems() {
    var list = [];
    PREP_REQ.forEach(function (n, k) { list.push({ i: list.length, name: n, short: PREP_SHORT[k] || n, ok: true, icon: kindOf(n), grp: 'req', err: '' }); });
    PREP_TRAPS.forEach(function (x, k) { list.push({ i: list.length, name: x[0], short: PREP_TRAP_SHORT[k] || x[0], ok: false, icon: kindOf(x[0]), grp: 'trap', err: x[1] }); });
    return list;
  }
  function nine(x) { return [x, x, x, x, x, x, x, x, x]; }
  function newHyg() { return { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] }; }
  function newCheck() { return { opt: '', optOk: false, rows: { id: false, order: false, allergy: false, contra: false, site: false } }; }
  function newVein() { return { opt: '', optOk: false, ev: '', evOk: false, rows: { arm: false, distal: false, palp: false, position: false, explain: false } }; }
  function newSite() { return { opt: '', optOk: false, ev: '', evOk: false, rows: { tourn: false, glove: false, scrub: false, dry: false, catheter: false }, trap: false }; }
  function newInsert() { return { opt: '', optOk: false, ev: '', evOk: false, rows: { stretch: false, bevel: false, flash: false, lower: false }, trap: false }; }
  function newAdv() { return { opt: '', optOk: false, rows: { stylet: false, tourn: false, pressure: false, sharps: false }, trap: false }; }
  function newFlush() { return { opt: '', optOk: false, ev: '', evOk: false, rows: { connect: false, ns: false, patent: false, clamp: false }, trap: false }; }
  function newSecure() { return { opt: '', optOk: false, rows: { film: false, label: false, loop: false, check: false }, trap: false }; }
  function newAssess() { return { opt: '', optOk: false, ev: '', evOk: false, rows: { site: false, signs: false, patent: false, report: false, prevent: false }, trap: false }; }
  function newTeach() { return { opt: '', optOk: false, ev: '', evOk: false, rows: { edu: false, line: false, waste: false, soap: false }, trap: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }

  /* ── 분기 판정 ── */
  function veinEvType() {
    if (!S) return '';
    if (S.anxious) return 'anxious';
    if (S.elderly) return 'elderly';
    if (S.peds) return 'peds';
    if (S.pregnant) return 'pregnant';
    return '';
  }
  function veinEvOpts() {
    var k = veinEvType();
    if (k === 'anxious') return ANXIOUS_OPTS;
    if (k === 'elderly') return ELDERLY_OPTS;
    if (k === 'peds') return PEDS_OPTS;
    if (k === 'pregnant') return PREGNANT_OPTS;
    return [];
  }
  function veinEvGood() {
    var k = veinEvType();
    if (k === 'anxious') return 'anxiousok';
    if (k === 'elderly') return 'elderlyok';
    if (k === 'peds') return 'pedsok';
    return 'pregok';
  }
  function veinEvTitle() {
    var k = veinEvType();
    if (k === 'anxious') return '환자: “주사 맞다가 기절한 적이 있어요” — 주사 공포·혈관미주신경 반응 병력이 있습니다!';
    if (k === 'elderly') return '팔이 얇고 멍이 많으며 혈관이 잘 보이지 않는 고령 환자입니다 — 취약 정맥에 맞는 선택이 필요합니다!';
    if (k === 'peds') return '학령기 소아가 바늘을 보고 울며 팔을 빼려 합니다 — 보호자와 함께 안정·고정이 필요합니다!';
    if (k === 'pregnant') return '임신 30주 산모입니다 — 앙와위는 하대정맥을 압박하니 체위와 수액 속도를 확인해야 합니다!';
    return '';
  }
  function siteEvType() { if (!S) return ''; if (S.chgAllergy) return 'chg'; return ''; }
  function siteEvOpts() { return siteEvType() === 'chg' ? CHG_OPTS : []; }
  function siteEvGood() { return 'chgok'; }
  function siteEvTitle() {
    if (siteEvType() === 'chg') return '소독 부위가 붉어지고 가렵습니다 — 클로르헥시딘 접촉 피부염(알레르기) 병력이 있습니다!';
    return '';
  }
  function insertEvType() { if (!S) return ''; if (S.rapid) return 'rapid'; return ''; }
  function insertEvOpts() { return insertEvType() === 'rapid' ? RAPID_OPTS : []; }
  function insertEvGood() { return 'rapidok'; }
  function insertEvTitle() {
    if (insertEvType() === 'rapid') return '저혈량 의심·혈압 저하로 빠른 수액이 필요합니다 — 굵은 카테터 선택이 필요합니다!';
    return '';
  }
  function flushEvType() { if (!S) return ''; if (S.infiltration) return 'infil'; return ''; }
  function flushEvOpts() { return flushEvType() === 'infil' ? INFIL_OPTS : []; }
  function flushEvGood() { return 'infilok'; }
  function flushEvTitle() {
    if (flushEvType() === 'infil') return '삽입 부위가 창백하고 부어오르며 차갑습니다 — 침윤·혈관외유출이 의심됩니다!';
    return '';
  }
  function assessEvType() { if (!S) return ''; if (S.phlebitis) return 'phleb'; return ''; }
  function assessEvOpts() { return assessEvType() === 'phleb' ? PHLEB_OPTS : []; }
  function assessEvGood() { return 'phlebok'; }
  function assessEvTitle() {
    if (assessEvType() === 'phleb') return '삽입 부위에 발적·온기·압통이 있고 정맥을 따라 빨갛게 번집니다 — 말초정맥관 3일째, 정맥염이 의심됩니다!';
    return '';
  }
  function teachEvType() { if (!S) return ''; if (S.flowCalc) return 'flow'; return ''; }
  function teachEvOpts() { return teachEvType() === 'flow' ? FLOW_OPTS : []; }
  function teachEvGood() { return 'flowok'; }
  function teachEvTitle() {
    if (teachEvType() === 'flow') return '수액 500mL을 4시간 동안 20gtt/mL 세트로 주입합니다 — 분당 점적수는?';
    return '';
  }

  function checkReady() {
    if (!S) return false;
    var c = S.check;
    return c.optOk && c.rows.id && c.rows.order && c.rows.allergy && c.rows.contra && c.rows.site;
  }
  function veinReady() {
    if (!S) return false;
    var v = S.vein;
    if (veinEvType()) { if (!v.evOk) return false; }
    else if (!v.optOk) return false;
    return v.rows.arm && v.rows.distal && v.rows.palp && v.rows.position && v.rows.explain;
  }
  function siteReady() {
    if (!S) return false;
    var s = S.site;
    if (siteEvType()) { if (!s.evOk) return false; }
    else if (!s.optOk) return false;
    return s.rows.tourn && s.rows.glove && s.rows.scrub && s.rows.dry && s.rows.catheter;
  }
  function insertReady() {
    if (!S) return false;
    var n = S.insert;
    if (insertEvType()) { if (!n.evOk) return false; }
    else if (!n.optOk) return false;
    return n.rows.stretch && n.rows.bevel && n.rows.flash && n.rows.lower;
  }
  function advanceReady() {
    if (!S) return false;
    var a = S.advance;
    return a.optOk && a.rows.stylet && a.rows.tourn && a.rows.pressure && a.rows.sharps;
  }
  function flushReady() {
    if (!S) return false;
    var f = S.flush;
    if (flushEvType()) { if (!f.evOk) return false; }
    else if (!f.optOk) return false;
    return f.rows.connect && f.rows.ns && f.rows.patent && f.rows.clamp;
  }
  function secureReady() {
    if (!S) return false;
    var s = S.secure;
    return s.optOk && s.rows.film && s.rows.label && s.rows.loop && s.rows.check;
  }
  function assessReady() {
    if (!S) return false;
    var a = S.assess;
    if (assessEvType()) { if (!a.evOk) return false; }
    else if (!a.optOk) return false;
    return a.rows.site && a.rows.signs && a.rows.patent && a.rows.report && a.rows.prevent;
  }
  function teachReady() {
    if (!S) return false;
    var t = S.teach;
    if (teachEvType()) { if (!t.evOk) return false; }
    else if (!t.optOk) return false;
    if (!(t.rows.edu && t.rows.line && t.rows.waste && t.rows.soap)) return false;
    if (S.hygList.fin.count < 1) return false;
    return true;
  }
  function recordChecks() {
    var c1 = '삽입 시각·부위(좌/우·혈관)·카테터 게이지(' + gaugeOf() + ')·시도 횟수(1회)를 기록했다';
    var c2 = '개방형으로 성함을 묻고 입원팔찌의 이름·등록번호와 대조해 대상자를 확인하고 처방·목적·알레르기(라텍스·CHG·테이프)·항응고제·수술측(유방절제·동정맥루) 금기를 확인했다';
    var c3 = '비우세 팔의 전완 직선 정맥을 원위부→근위부로 선택하고 관절·정맥염·손상·금기 부위를 피했으며 편안한 체위·방수 패드를 준비했다';
    var c4 = '천자 부위 10~15cm 위에 지혈대를 적용하고 청결 장갑 착용 후 클로르헥시딘으로 중심→바깥 나선형 소독·완전 건조했으며 카테터 게이지·유효기간·손상 확인·NS priming을 시행했다';
    var c5 = '피부를 아래로 당겨 정맥을 고정하고 베벨 위로 15~30° 천자해 혈액 역류(flashback) 확인 후 각도를 낮춰 2~3mm 전진했다';
    var c6 = '카테터 외관만 전진시키고 지혈대를 해제한 뒤 정맥 상부 압박하며 스타일렛을 제거해 즉시 손상성 폐기물함에 직폐기했다(리캡핑 금지)';
    var c7 = '연장관·헤파린캡을 연결하고 0.9% 생리식염수로 저항·부종·통증 없이 개통을 확인했으며 멸균 투명 드레싱·J-loop 고정·날짜/시각/게이지/이니셜 라벨을 붙였다';
    var c8 = '합병증(정맥염·침윤·혈관외유출·혈종·폐쇄·감염·신경 자극) 징후를 사정하고 이상 시 즉시 보고·대응했으며 2회 이상 천자 실패 시 상급자에게 요청했다';
    var c9 = '삽입 부위 관찰·즉시 호출 교육, 수액/연결 상태 재확인, 폐기물 분리, 마무리 손위생(6단계)을 시행했다';
    return [c1, c2, c3, c4, c5, c6, c7, c8, c9];
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '김OO(여/58). 내과 병실 · “어지럽고 물을 잘 못 마셔서 수액을 맞아야 한대요.”라고 함. 처방: 말초정맥관(PIV) 삽입·유지관리 처방 — 무균적으로 천자·고정·flush 후 합병증 증상을 교육하세요.';
    var pt = parsePatient(rxText, boot);
    var caseId = '';
    try { caseId = String((boot && boot.osceCase && boot.osceCase.id) || '').split('|')[0]; } catch (e) {}
    var emr = (boot && boot.osceCase && boot.osceCase.emr) || null;
    var cs = CASE_MAP[caseId] || PRACTICE_CASE;
    var st = {
      id: 30, name: '30 말초정맥관(PIV) 삽입·유지관리', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 600, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }), stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; }),
      patient: pt, rxText: rxText, emr: emr, caseId: caseId, caseNote: cs.note,
      peds: !!cs.peds, elderly: !!cs.elderly, rapid: !!cs.rapid, pregnant: !!cs.pregnant,
      phlebitis: !!cs.phlebitis, infiltration: !!cs.infiltration, chgAllergy: !!cs.chgAllergy,
      anxious: !!cs.anxious, flowCalc: !!cs.flowCalc,
      times: { start: hhmmNow(), insert: '', flush: '', secure: '' },
      items: buildItems(), prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false, aborted: '',
      hygList: { main: newHyg(), mid: newHyg(), fin: newHyg() },
      check: newCheck(), vein: newVein(), site: newSite(), insert: newInsert(), advance: newAdv(), flush: newFlush(), secure: newSecure(), assess: newAssess(), teach: newTeach(), record: newRecord(),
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
    var d = document.createElement('div'); d.className = 'piv-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.piv-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (일러스트 — piv_*.webp + 카트)
     ═══════════════════════════════════════════════════════════════ */
  function pivimg(href, x, y, w, h, fit) {
    return '<image href="assets/piv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"' + (fit ? ' preserveAspectRatio="xMidYMid meet"' : ' preserveAspectRatio="none"') + '/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function pivSceneImg(file) {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + pivimg(file, 0, 0, 990, 605);
  }
  function svgDefs() { return ''; }
  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }
  function suppliesScene() { return pivSceneImg('piv_supplies.webp'); }
  function veinScene() { return pivSceneImg('piv_vein_prep.webp'); }
  function insertScene() { return pivSceneImg('piv_insert.webp'); }
  function secureScene() { return pivSceneImg('piv_secure.webp'); }
  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    var HOME_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg>';
    var CHART_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg>';
    return '<div class="piv-root" id="piv-root">' +
      '<header class="piv-top">' +
        '<button type="button" class="piv-home" data-act="piv-home" aria-label="술기 목록으로">' + HOME_IC + '</button>' +
        '<div class="piv-ttl"><small>확장 임상 술기 30 · 말초정맥관(PIV) 삽입·유지관리</small><b>말초정맥관(PIV) 삽입·유지관리 · 정맥 선택 · 천자 · 고정 · 합병증 예방</b></div>' +
        '<div class="piv-hudsp"></div>' +
        '<div class="piv-hudright">' +
          '<button type="button" class="piv-pill" id="piv-hyg-soap" data-act="piv-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="piv-pill" id="piv-hyg-gel" data-act="piv-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="piv-clock">⏱ <span id="piv-elapsed">00:00</span><em>/ 15:00</em></div>' +
          '<div class="piv-score" id="piv-score">100<small>점</small><em id="piv-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="piv-chartbtn" data-act="piv-emr" aria-label="EMR 전자 의무기록 열기">' + CHART_IC + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="piv-stepbar"><b id="piv-steplabel">1/11 물품 준비</b><button type="button" class="piv-rxchip" id="piv-rxchip" aria-label="현재 처방"></button><div class="piv-prog" id="piv-prog"></div></div>' +
      '<div class="piv-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="piv-inst-tx"></p><div class="piv-ctawrap" id="piv-cta"></div></div>' +
      '<div class="piv-body">' +
        '<main class="piv-stage" id="piv-stage">' +
          '<div class="piv-frame" id="piv-frame">' +
            '<svg class="piv-svg" id="piv-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="piv-ov" id="piv-ov"></div>' +
          '</div>' +
          '<div class="piv-toasts" id="piv-toasts"></div>' +
        '</main>' +
        '<aside class="piv-tray" id="piv-tray">' +
          '<div class="piv-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="piv-traytitle">필요한 물품</span></b><small id="piv-traysub">눌러서 선택하세요 (함정 주의)</small></div>' +
          '<div class="piv-tray-list" id="piv-tray-list"></div>' +
          '<div class="piv-tray-ind" id="piv-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="piv-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--piv-vh', h + 'px');
      M.root.style.setProperty('--piv-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#piv-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#piv-elapsed'), score: host.querySelector('#piv-score'), delta: host.querySelector('#piv-delta'),
      hygSoap: host.querySelector('#piv-hyg-soap'), hygGel: host.querySelector('#piv-hyg-gel'),
      steplabel: host.querySelector('#piv-steplabel'), prog: host.querySelector('#piv-prog'), instTx: host.querySelector('#piv-inst-tx'),
      stage: host.querySelector('#piv-stage'), frame: host.querySelector('#piv-frame'), svg: host.querySelector('#piv-svg'), ov: host.querySelector('#piv-ov'),
      cta: host.querySelector('#piv-cta'), toasts: host.querySelector('#piv-toasts'), tray: host.querySelector('#piv-tray'), trayList: host.querySelector('#piv-tray-list'),
      trayInd: host.querySelector('#piv-tray-ind'), trayTitle: host.querySelector('#piv-traytitle'), traySub: host.querySelector('#piv-traysub'), fx: host.querySelector('#piv-fx'),
      rxchip: host.querySelector('#piv-rxchip')
    };
    if (isFloatingBarEnv()) M.root.classList.add('piv-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '30piv|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__PIVSIM_SESSION && window.__PIVSIM_SESSION.key === sessionKey && window.__PIVSIM_SESSION.S && !window.__PIVSIM_SESSION.S.done) {
      S = window.__PIVSIM_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(30);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__PIVSIM_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    try { ['piv_supplies.webp', 'piv_vein_prep.webp', 'piv_insert.webp', 'piv_secure.webp'].forEach(function (f) { var im = new Image(); im.src = 'assets/piv/' + f; }); } catch (ePre) {}
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-pivsim', '1');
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
    document.documentElement.removeAttribute('data-pivsim');
    M = null;
    if (!keepSession) { window.__PIVSIM_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ pivsimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__PIVSIM_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-pivsim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('piv-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    M.root.style.setProperty('--piv-fw', w + 'px');
    M.root.style.setProperty('--piv-fl', fl + 'px');
    M.root.style.setProperty('--piv-ft', ft + 'px');
    M.root.style.setProperty('--piv-fh', h + 'px');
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
    if (id === 'teach') return S.hygList.fin.count > 0 ? '' : 'fin';
    return '';
  }
  function hygDoneAt() {
    var id = curStep().id;
    if (id === 'check') return S.hygList.main.count > 0;
    if (id === 'teach') return S.hygList.fin.count > 0;
    return false;
  }
  function paintHud() {
    if (!M) return;
    var sc = M.refs.score;
    sc.className = 'piv-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="piv-delta"></em>';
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
    var rc = M.refs.rxchip || document.getElementById('piv-rxchip');
    if (rc && S) {
      rc.innerHTML = '처방 · <i class="tp tp-tab">주사</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
      rc.setAttribute('data-mode', 'piv');
    }
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') {
      var okN = S.items.filter(function (x) { return x.ok; }).length;
      return '처방을 확인하고 필요 물품 ' + okN + '개를 카트에 담으세요 — 유효기간 지난 카테터·부적절 게이지(26G)·비멸균 거즈는 함정 −2!';
    }
    if (step === 'check') {
      var c = S.check;
      if (S.hygList.main.count < 1) return '① 물과 비누로 손위생(6단계) 후 대상자를 확인하세요 — 상단 [물과 비누] 버튼 (누락 −2!).';
      if (!c.optOk) return c.opt ? '확인 방법이 올바르지 않습니다 — 개방형+팔찌 대조·처방·알레르기·항응고제·수술측 금기 확인 (−2).' : '① 대상자 확인·처방·알레르기·금기 확인 방법을 고르세요 — 개방형 질문+팔찌 대조!';
      var cr = [['id', '개방형 성함+입원팔찌 대조'], ['order', '처방·목적 확인·설명'], ['allergy', '라텍스·CHG·테이프 알레르기·항응고제'], ['contra', '유방절제·동정맥루·마비 사지 금기 팔'], ['site', '피부 상태·비우세 팔 확인']];
      var missC = cr.filter(function (r) { return !c.rows[r[0]]; });
      if (missC.length) return '대상자 확인·금기 확인 ' + (cr.length - missC.length) + '/' + cr.length + ' — ' + missC[0][1];
      return '대상자 확인·처방·알레르기·금기 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'vein') {
      var v = S.vein;
      if (veinEvType() && !v.evOk) return '⚠ ' + veinEvTitle() + ' 알맞게 대응하세요.';
      if (!veinEvType() && !v.optOk) return v.opt ? '정맥 선택이 올바르지 않습니다 — 비우세 팔·전완 직선 정맥·원위부→근위부·관절 회피 (−2).' : '① 천자에 적합한 정맥 선택과 체위를 고르세요 — 비우세 팔·전완 직선 정맥!';
      var vr = [['arm', '비우세 팔·금기 팔 회피'], ['distal', '원위부→근위부·관절 회피'], ['palp', '직선·탄력 정맥 촉진'], ['position', '편안한 체위·방수 패드'], ['explain', '설명·협조 구하기']];
      var missV = vr.filter(function (r) { return !v.rows[r[0]]; });
      if (missV.length) return '정맥 선택·체위 ' + (vr.length - missV.length) + '/' + vr.length + ' — ' + missV[0][1];
      return '정맥 선택·체위 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'site') {
      var st = S.site;
      if (siteEvType() && !st.evOk) return '⚠ ' + siteEvTitle() + ' 알맞게 대응하세요.';
      if (!siteEvType() && !st.optOk) return st.opt ? '지혈대·소독 방법이 올바르지 않습니다 — 10~15cm 위·중심→바깥 나선형·완전 건조 (−2).' : '① 지혈대·장갑·소독·건조 방법을 고르세요 — 중심→바깥 나선형·완전 건조!';
      var sr = [['tourn', '지혈대 10~15cm 위(1~2분 이내)'], ['glove', '청결 장갑·정맥 촉진'], ['scrub', '중심→바깥 나선형/격자 소독'], ['dry', '완전 자연 건조'], ['catheter', '게이지·유효기간·손상 확인·priming']];
      var missS = sr.filter(function (r) { return !st.rows[r[0]]; });
      if (missS.length) return '지혈대·소독·건조 ' + (sr.length - missS.length) + '/' + sr.length + ' — ' + missS[0][1];
      return '지혈대·소독·건조 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'insert') {
      var ns = S.insert;
      if (insertEvType() && !ns.evOk) return '⚠ ' + insertEvTitle() + ' 알맞게 대응하세요.';
      if (!insertEvType() && !ns.optOk) return ns.opt ? '천자 방법이 올바르지 않습니다 — 베벨 위로 15~30°·역류 확인·각도 낮춰 2~3mm (−2).' : '① 정맥 고정·천자 방법을 고르세요 — 베벨 위로 15~30° → 역류 확인 → 2~3mm 전진!';
      var ir = [['stretch', '피부 아래로 당겨 정맥 고정'], ['bevel', '베벨 위로 15~30° 천자'], ['flash', '혈액 역류(flashback) 확인'], ['lower', '각도 낮춰 2~3mm 전진']];
      var missI = ir.filter(function (r) { return !ns.rows[r[0]]; });
      if (missI.length) return '천자 ' + (ir.length - missI.length) + '/' + ir.length + ' — ' + missI[0][1];
      return '천자·역류 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'advance') {
      var ad = S.advance;
      if (!ad.optOk) return ad.opt ? '카테터 전진·지혈대 해제·스타일렛 폐기 방법이 올바르지 않습니다 — 카테터만 전진·지혈대 해제·직폐기 (−2).' : '① 카테터 전진·지혈대 해제·스타일렛 폐기 방법을 고르세요 — 리캡핑 금지!';
      var ar = [['stylet', '카테터 외관만 전진'], ['tourn', '지혈대 해제'], ['pressure', '정맥 상부 압박·스타일렛 제거'], ['sharps', '손상성 폐기물함 즉시 직폐기']];
      var missA = ar.filter(function (r) { return !ad.rows[r[0]]; });
      if (missA.length) return '카테터 전진·스타일렛 폐기 ' + (ar.length - missA.length) + '/' + ar.length + ' — ' + missA[0][1];
      return '카테터 전진·지혈대 해제·스타일렛 폐기 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'flush') {
      var fl = S.flush;
      if (flushEvType() && !fl.evOk) return '⚠ ' + flushEvTitle() + ' 알맞게 대응하세요.';
      if (!flushEvType() && !fl.optOk) return fl.opt ? '플러싱 방법이 올바르지 않습니다 — 연장관 연결·생리식염수 맥동 플러싱·억지 주입 금지 (−2).' : '① 연장관·헤파린캡 연결·플러싱 방법을 고르세요 — 생리식염수로 부드럽게!';
      var fr = [['connect', '연장관·헤파린캡 연결'], ['ns', '생리식염수 부드럽게 플러싱'], ['patent', '개통성·부종/통증 확인'], ['clamp', '양압 유지·잠금·누출 확인']];
      var missF = fr.filter(function (r) { return !fl.rows[r[0]]; });
      if (missF.length) return '연장관·플러싱 ' + (fr.length - missF.length) + '/' + fr.length + ' — ' + missF[0][1];
      return '연장관·플러싱 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'secure') {
      var se = S.secure;
      if (!se.optOk) return se.opt ? '고정·라벨 방법이 올바르지 않습니다 — 멸균 투명 드레싱·J-loop·날짜/시각/게이지/이니셜 (−2).' : '① 고정·드레싱·라벨 방법을 고르세요 — 투명 드레싱으로 삽입부 확인 가능하게!';
      var srr = [['film', '멸균 투명 필름 드레싱'], ['label', '날짜·시각·게이지·이니셜 라벨'], ['loop', 'J-loop 고정'], ['check', '고정·삽입부 확인']];
      var missSe = srr.filter(function (r) { return !se.rows[r[0]]; });
      if (missSe.length) return '고정·라벨 ' + (srr.length - missSe.length) + '/' + srr.length + ' — ' + missSe[0][1];
      return '고정·라벨 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'assess') {
      var as = S.assess;
      if (assessEvType() && !as.evOk) return '⚠ ' + assessEvTitle() + ' 알맞게 대응하세요.';
      if (!assessEvType() && !as.optOk) return as.opt ? '합병증 사정이 올바르지 않습니다 — 삽입부 발적·부종·통증·냉감·누출 확인 (−2).' : '① 삽입부 합병증 사정·대응을 고르세요 — 정맥염·침윤·혈관외유출·감염·신경 자극!';
      var asr = [['site', '삽입부 피부 사정'], ['signs', '정맥염·침윤·혈관외유출·감염·신경 자극'], ['patent', '개통성·수액·연결부 확인'], ['report', '이상 시 보고 / 2회 실패 시 상급자'], ['prevent', '교대마다 사정·드레싱 확인']];
      var missAs = asr.filter(function (r) { return !as.rows[r[0]]; });
      if (missAs.length) return '합병증 사정 ' + (asr.length - missAs.length) + '/' + asr.length + ' — ' + missAs[0][1];
      return '합병증 사정·대응 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'teach') {
      var te = S.teach;
      if (teachEvType() && !te.evOk) return '⚠ ' + teachEvTitle() + ' 알맞게 대응하세요.';
      if (!teachEvType() && !te.optOk) return te.opt ? '교육·마무리 방법이 올바르지 않습니다 — 관찰 교육·수액 재확인·폐기물 분리·마무리 손위생 (−2).' : '① 관찰 교육·수액 재확인·폐기물 분리·마무리 방법을 고르세요!';
      var ter = [['edu', '통증·부종·발적·냉감·새는 증상 시 즉시 호출 교육'], ['line', '수액·연결 상태 재확인'], ['waste', '손상성·감염성 폐기물 분리'], ['soap', '장갑 벗고 마무리 손위생']];
      var missTe = ter.filter(function (r) { return !te.rows[r[0]]; });
      if (missTe.length) return '관찰 교육·마무리 ' + (ter.length - missTe.length) + '/' + ter.length + ' — ' + missTe[0][1];
      if (S.hygList.fin.count < 1) return '마무리 손위생 — [물과 비누로 손위생(6단계)]을 시행하세요 (누락 −2!).';
      return '관찰 교육·마무리 완료 — [간호 완료 →]를 누르세요.';
    }
    if (step === 'recordstep') return '간호기록지에 삽입 시각·부위(좌/우·혈관)·카테터 게이지·시도 횟수·역류/개통성·고정/드레싱 상태·합병증 유무·대상자 반응·교육 내용을 기록하세요.';
    return '';
  }
  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="piv-cd-in"><span class="piv-cd-ring"><i id="piv-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="piv-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="piv-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('piv-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('piv-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }
  function instRefresh() { if (M && S && !S.complete) M.refs.instTx.textContent = curInstruction(); }
  /* ═══════════════════════════════════════════════════════════════
     단계별 카드 · 오버레이
     ═══════════════════════════════════════════════════════════════ */
  function lrow(act, k, on, text) {
    return '<button type="button" class="piv-lrow' + (on ? ' on' : '') + '" data-act="' + act + '" data-k="' + k + '"><span>' + (on ? '✓ ' : '') + esc(text) + '</span></button>';
  }
  function srow(act, k, on, text) {
    return '<div class="piv-lrow' + (on ? ' on' : '') + '" data-k="' + k + '"><span>' + (on ? '✓ ' : '○ ') + esc(text) + '</span></div>';
  }
  function optbtn(act, k, cls, b, small) {
    return '<button type="button" class="piv-optbtn' + (cls || '') + '" data-act="' + act + '" data-k="' + k + '"><b>' + b + '</b><small>' + small + '</small></button>';
  }
  function rxCardHTML() {
    var p = S.patient;
    return '<div class="piv-card piv-rxcard" id="piv-rxcard">' +
      '<div class="t">📋 처방 · <span class="piv-rxtp">주사</span></div>' +
      '<div class="rxline">' + esc(rxSummary()) + '</div>' +
      '<div class="rxsub">' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ') · ' + esc(p.room) + ' · ' + esc(p.dx) + '</div>' +
      '</div>';
  }
  function checkCardHTML() {
    var c = S.check, hygDone = S.hygList.main.count > 0;
    var h = '<div class="piv-card piv-stepcard piv-linecard" id="piv-ckcard"><div class="t">🪪 손위생 · 대상자 확인(개방형+팔찌) · 처방/알레르기·금기 확인</div>' +
      '<div class="piv-wdisp"><small>확인</small><b id="piv-ck-val">' + esc(S.patient.name) + ' (' + sexTxt() + '·' + S.patient.age + '세)</b><span>개방형 질문 + 입원팔찌 대조 · 처방·알레르기(라텍스/CHG/테이프)·항응고제·수술측 금기</span></div>' +
      '<div class="piv-vitsub">① 물과 비누로 <b>손위생 6단계</b>를 시행합니다 (상단 [물과 비누] 버튼) ' + (hygDone ? '<b class="piv-okmark">✓ 완료</b>' : '<b class="piv-needmark">미시행 — 누락 −2!</b>') + '</div>' +
      '<div class="piv-vitsub">② 대상자 확인·처방·알레르기·금기 확인 방법을 고르세요 — <b>개방형 질문 + 입원팔찌(이름·등록번호) 대조</b>!</div>' +
      '<div class="piv-optrow">' +
      CHECK_OPTS.map(function (o) {
        var cls = c.opt === o[0] ? (c.optOk ? ' on' : ' bad') : '';
        return optbtn('piv-check-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>' +
      CHECK_ROWS.map(function (r) { return lrow('piv-check-row', r[0], c.rows[r[0]], r[1]); }).join('') +
      '<div class="piv-tuberes"><span>대상자</span><b>' + esc(S.patient.name) + ' (' + sexTxt() + ') · ' + S.patient.age + '세 · ' + esc(S.patient.room) + ' · ' + esc(S.patient.dx) + '</b></div>' +
      '<div class="piv-tuberes"><span>주호소</span><b>' + esc(ccLine()) + '</b></div>' +
      '<div class="piv-note">손위생 누락 −2! · 이름만 부르는 것은 확인이 아닙니다 — “성함이 어떻게 되세요?” 개방형 질문 후 팔찌의 이름·등록번호와 대조합니다 · 라텍스·클로르헥시딘·테이프 알레르기, 항응고제 복용, 유방절제술·동정맥루·마비 사지 금기 팔을 확인합니다 · 처방(수액 종류·속도)과 목적을 확인하고 설명해 협조를 구합니다.</div></div>';
    return h;
  }
  function veinCardHTML() {
    var v = S.vein, ev = veinEvType();
    var h = '<div class="piv-card piv-stepcard piv-linecard" id="piv-vncard"><div class="t">🩸 적절한 정맥 선택 · 편안한 체위 · 방수 패드</div>' +
      '<div class="piv-wdisp"><small>정맥</small><b id="piv-vn-val">' + (v.optOk || v.evOk ? '좌측 전완 · 직선 정맥' : '비우세 팔 · 전완 직선') + '</b><span>원위부→근위부 · 관절/판막 회피 · 금기 팔(유방절제·동정맥루) 회피</span></div>';
    if (ev) {
      var lb = ev === 'anxious' ? '주사 공포·미주신경 반응' : ev === 'elderly' ? '고령·취약 정맥' : ev === 'peds' ? '소아·보호자 동반' : '임신 30주';
      h += '<div class="piv-tuberes bad"><span>' + lb + '</span><b>' + esc(veinEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="piv-optrow">' +
        veinEvOpts().map(function (o) {
          var cls = v.ev === o[0] ? (v.evOk ? ' on' : ' bad') : '';
          return optbtn('piv-vein-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    } else {
      h += '<div class="piv-vitsub">① 천자에 적합한 정맥 선택과 체위를 고르세요 — <b>비우세 팔 · 전완 직선 정맥 · 원위부→근위부 · 관절 회피</b>!</div>' +
        '<div class="piv-optrow">' +
        VEIN_OPTS.map(function (o) {
          var cls = v.opt === o[0] ? (v.optOk ? ' on' : ' bad') : '';
          return optbtn('piv-vein-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += VEIN_ROWS.map(function (r) { return lrow('piv-vein-row', r[0], v.rows[r[0]], r[1]); }).join('') +
      '<div class="piv-note">전완·손등의 직선 정맥이 안정적이고 합병증이 적습니다 · 관절 부위는 카테터가 꺾이고 정맥염 위험이 커 피합니다 · 이전 정맥염·손상·부종 부위와 유방절제술·동정맥루·마비 사지는 천자 금기입니다 · 원위부에서 근위부 순으로 선택합니다 · 팔 아래 방수 패드를 깔고 편안한 체위로 합니다.</div></div>';
    return h;
  }
  function siteCardHTML() {
    var st = S.site, ev = siteEvType();
    var h = '<div class="piv-card piv-stepcard piv-linecard" id="piv-stcard"><div class="t">🧴 지혈대(10~15cm 위) · 청결 장갑 · 소독(중심→바깥 나선형) · 완전 건조</div>' +
      '<div class="piv-wdisp"><small>소독</small><b id="piv-st-val">10~15cm <em>위</em> · 나선형 소독</b><span>지혈대 1~2분 이내 · 청결 장갑 · CHG 중심→바깥 · 완전 자연 건조 · 게이지/유효기간 확인</span></div>';
    if (ev) {
      h += '<div class="piv-tuberes bad"><span>클로르헥시딘 알레르기</span><b>' + esc(siteEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="piv-optrow">' +
        siteEvOpts().map(function (o) {
          var cls = st.ev === o[0] ? (st.evOk ? ' on' : ' bad') : '';
          return optbtn('piv-site-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    } else {
      h += '<div class="piv-vitsub">① 지혈대·장갑·소독·건조 방법을 고르세요 — <b>지혈대 10~15cm 위 · 중심→바깥 나선형 · 완전 건조</b>!</div>' +
        '<div class="piv-optrow">' +
        SITE_OPTS.map(function (o) {
          var cls = st.opt === o[0] ? (st.optOk ? ' on' : ' bad') : '';
          return optbtn('piv-site-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += SITE_ROWS.map(function (r) { return lrow('piv-site-row', r[0], st.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="piv-cta piv-cardbtn piv-dangerbtn" data-act="piv-site-trap1">지혈대를 3분 이상 오래 조여 둔다</button>' +
      '<button type="button" class="piv-cta piv-cardbtn piv-dangerbtn" data-act="piv-site-trap2">소독 후 입으로 불거나 손으로 부채질해 빨리 말린다</button>' +
      '<div class="piv-note">지혈대 1~2분 초과 −2! · 소독 후 입으로 불기·손 부채질 −2! · 지혈대는 천자 부위 10~15cm 위에 적용해 정맥을 충혈시키고 1~2분을 넘기지 않습니다 · 청결 장갑을 끼고 정맥을 촉진합니다 · 클로르헥시딘으로 중심에서 바깥으로 나선형(또는 격자)으로 넓게 문지르고 완전히 자연 건조합니다 · 카테터 크기·유효기간·손상 여부를 확인하고 생리식염수로 priming합니다.</div></div>';
    return h;
  }
  function insertCardHTML() {
    var ns = S.insert, ev = insertEvType();
    var h = '<div class="piv-card piv-stepcard piv-linecard" id="piv-incard"><div class="t">💉 정맥 고정 · 베벨 위로 15~30° 천자 → 혈액 역류(flashback) → 2~3mm 전진</div>' +
      '<div class="piv-wdisp"><small>천자</small><b id="piv-in-val">15~30<em>°</em> · 베벨 위로</b><span>피부 아래로 당겨 고정 · 역류 확인 · 각도 낮춰 2~3mm 전진(관통 주의)</span></div>';
    if (ev) {
      h += '<div class="piv-tuberes bad"><span>빠른 수액·굵은 카테터</span><b>' + esc(insertEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="piv-optrow">' +
        insertEvOpts().map(function (o) {
          var cls = ns.ev === o[0] ? (ns.evOk ? ' on' : ' bad') : '';
          return optbtn('piv-insert-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    } else {
      h += '<div class="piv-vitsub">① 정맥 고정·천자 방법을 고르세요 — <b>베벨 위로 15~30° → 혈액 역류 확인 → 각도 낮춰 2~3mm</b>!</div>' +
        '<div class="piv-optrow">' +
        INSERT_OPTS.map(function (o) {
          var cls = ns.opt === o[0] ? (ns.optOk ? ' on' : ' bad') : '';
          return optbtn('piv-insert-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += INSERT_ROWS.map(function (r) { return lrow('piv-insert-row', r[0], ns.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="piv-cta piv-cardbtn piv-dangerbtn" data-act="piv-insert-trap1">각도를 낮추지 않고 45°로 계속 밀어 정맥을 관통한다</button>' +
      '<div class="piv-note">카테터 베벨을 위로 향하게 하고 15~30°로 천자합니다 · 카테터 허브에 혈액 역류(flashback)가 차오르는 것을 확인한 뒤 각도를 낮추고 2~3mm 더 전진합니다 · 각도를 낮추지 않으면 정맥 뒷벽을 관통할 수 있습니다 · 빠른 수액·수혈은 18~20G 굵은 카테터로 큰 정맥에 삽입합니다.</div></div>';
    return h;
  }
  function advanceCardHTML() {
    var ad = S.advance;
    var h = '<div class="piv-card piv-stepcard piv-linecard" id="piv-adcard"><div class="t">🧵 카테터만 전진 · 지혈대 해제 · 스타일렛 즉시 직폐기(리캡핑 금지)</div>' +
      '<div class="piv-wdisp"><small>진행</small><b id="piv-ad-val">카테터만 전진 · 직폐기</b><span>바늘 고정 · 지혈대 해제(플러싱 전) · 정맥 상부 압박 · 손상성 폐기물함</span></div>' +
      '<div class="piv-vitsub">① 카테터 전진·지혈대 해제·스타일렛 폐기 방법을 고르세요 — <b>카테터(외관)만 전진 · 지혈대 해제 · 리캡핑 금지</b>!</div>' +
      '<div class="piv-optrow">' +
      ADV_OPTS.map(function (o) {
        var cls = ad.opt === o[0] ? (ad.optOk ? ' on' : ' bad') : '';
        return optbtn('piv-adv-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>' +
      ADV_ROWS.map(function (r) { return lrow('piv-adv-row', r[0], ad.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="piv-cta piv-cardbtn piv-dangerbtn" data-act="piv-adv-trap1">스타일렛을 리캡핑해 재사용한다</button>' +
      '<button type="button" class="piv-cta piv-cardbtn piv-dangerbtn" data-act="piv-adv-trap2">지혈대를 풀지 않은 채 플러싱·수액 연결을 진행한다</button>' +
      '<div class="piv-note">리캡핑 −2! · 바늘은 고정한 채 카테터 외관만 혈관 내로 전진시킵니다(바늘을 다시 밀어 넣지 않음) · 지혈대는 플러싱·수액 연결 전 반드시 해제합니다 · 카테터 끝 위 정맥을 압박하며 스타일렛을 뽑고 즉시 손상성 폐기물함에 직폐기합니다.</div></div>';
    return h;
  }
  function flushCardHTML() {
    var fl = S.flush, ev = flushEvType();
    var h = '<div class="piv-card piv-stepcard piv-linecard" id="piv-flcard"><div class="t">💧 연장관·헤파린캡 연결 · 생리식염수 플러싱(개통성·부종/통증 확인)</div>' +
      '<div class="piv-wdisp"><small>플러싱</small><b id="piv-fl-val">0.9% NS · 10mL</b><span>연장관·헤파린캡 · 맥동 플러싱 · 저항/부종 시 억지 주입 금지</span></div>';
    if (ev) {
      h += '<div class="piv-tuberes bad"><span>침윤·혈관외유출</span><b>' + esc(flushEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="piv-optrow">' +
        flushEvOpts().map(function (o) {
          var cls = fl.ev === o[0] ? (fl.evOk ? ' on' : ' bad') : '';
          return optbtn('piv-flush-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    } else {
      h += '<div class="piv-vitsub">① 연장관·헤파린캡 연결과 플러싱 방법을 고르세요 — <b>생리식염수 맥동 플러싱 · 억지 주입 금지</b>!</div>' +
        '<div class="piv-optrow">' +
        FLUSH_OPTS.map(function (o) {
          var cls = fl.opt === o[0] ? (fl.optOk ? ' on' : ' bad') : '';
          return optbtn('piv-flush-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += FLUSH_ROWS.map(function (r) { return lrow('piv-flush-row', r[0], fl.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="piv-cta piv-cardbtn piv-dangerbtn" data-act="piv-flush-trap">저항·부종이 있는데도 억지로 힘껏 주입한다</button>' +
      '<div class="piv-note">저항·부종 시 억지 주입 금지 −2! · 연장관·헤파린캡을 무균적으로 연결하고 0.9% 생리식염수 10mL 프리필드 주사기로 부드럽게 플러싱합니다 · 삽입부 부종·창백·통증 없이 저항 없이 개통되는지 확인합니다 · 양압을 유지하며 잠급니다 · 침윤·혈관외유출 시 즉시 수액 중단·카테터 제거·부위 올리기·보고.</div></div>';
    return h;
  }
  function secureCardHTML() {
    var se = S.secure;
    var h = '<div class="piv-card piv-stepcard piv-linecard" id="piv-secard"><div class="t">🩹 멸균 투명 드레싱 · J-loop 고정 · 날짜/시각/게이지/이니셜 라벨</div>' +
      '<div class="piv-wdisp"><small>고정</small><b id="piv-se-val">투명 드레싱 · J-loop</b><span>삽입부 육안 확인 가능 · 날짜/시각/게이지/시술자 이니셜(본명 금지)</span></div>' +
      '<div class="piv-vitsub">① 고정·드레싱·라벨 방법을 고르세요 — <b>멸균 투명 필름 드레싱으로 삽입부 관찰 가능하게 · J-loop 고정 · 라벨</b>!</div>' +
      '<div class="piv-optrow">' +
      SECURE_OPTS.map(function (o) {
        var cls = se.opt === o[0] ? (se.optOk ? ' on' : ' bad') : '';
        return optbtn('piv-secure-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>' +
      SECURE_ROWS.map(function (r) { return lrow('piv-secure-row', r[0], se.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="piv-cta piv-cardbtn piv-dangerbtn" data-act="piv-sec-trap">투명 드레싱 없이 테이프로만 고정한다</button>' +
      '<div class="piv-note">멸균 투명 필름 드레싱으로 삽입부를 덮어 육안으로 관찰할 수 있게 합니다 · 날짜·시각·카테터 게이지·시술자 이니셜 라벨을 붙입니다(본명 금지) · 연장관은 J-loop로 부드럽게 말아 고정합니다 · 드레싱·고정 상태와 삽입부를 확인합니다.</div></div>';
    return h;
  }
  function assessCardHTML() {
    var as = S.assess, ev = assessEvType();
    var h = '<div class="piv-card piv-stepcard piv-linecard" id="piv-ascard"><div class="t">🔎 합병증 사정·대응 — 정맥염·침윤·혈관외유출·혈종·폐쇄·감염·신경 자극</div>' +
      '<div class="piv-wdisp"><small>사정</small><b id="piv-as-val">' + (ev ? '정맥염 의심!' : '합병증 없음 확인') + '</b><span>발적·부종·통증·냉감·누출 · 2회 천자 실패 시 상급자 요청</span></div>';
    if (ev) {
      h += '<div class="piv-tuberes bad"><span>정맥염 증상</span><b>' + esc(assessEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="piv-optrow">' +
        assessEvOpts().map(function (o) {
          var cls = as.ev === o[0] ? (as.evOk ? ' on' : ' bad') : '';
          return optbtn('piv-assess-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    } else {
      h += '<div class="piv-vitsub">① 삽입부 합병증 사정·대응을 고르세요 — <b>삽입부 깨끗·부종/발적/통증 없음·개통 양호</b>!</div>' +
        '<div class="piv-optrow">' +
        ASSESS_OPTS.map(function (o) {
          var cls = as.opt === o[0] ? (as.optOk ? ' on' : ' bad') : '';
          return optbtn('piv-assess-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += ASSESS_ROWS.map(function (r) { return lrow('piv-assess-row', r[0], as.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="piv-cta piv-cardbtn piv-dangerbtn" data-act="piv-assess-trap">2회 천자에 실패했는데 같은 부위를 계속 찌른다</button>' +
      '<div class="piv-note">정맥염: 삽입부 통증·발적·부종·열감·정맥을 따라 붉은 선 → 즉시 카테터 제거·보고·냉찜질 · 침윤: 국소 부종·창백·차갑고 촉촉·통증 → 즉시 수액 중단·카테터 제거·부위 올림·보고 · 혈종·폐쇄·감염·신경 자극(저림·감각 이상) 징후도 사정합니다 · 2회 이상 천자에 실패하면 반복 시도를 멈추고 상급자에게 요청합니다.</div></div>';
    return h;
  }
  function teachCardHTML() {
    var te = S.teach, ev = teachEvType();
    var hyDone = S.hygList.fin.count > 0;
    var h = '<div class="piv-card piv-stepcard piv-linecard" id="piv-tecard"><div class="t">📢 삽입부 관찰 교육 · 수액/연결 재확인 · 폐기물 분리 · 마무리 손위생 6단계</div>' +
      '<div class="piv-wdisp"><small>교육</small><b id="piv-te-val">즉시 호출 교육 · 손위생</b><span>통증·부종·발적·냉감·새는 증상 시 즉시 호출 · 폐기물 분리 · 마무리 손위생 6단계</span></div>';
    if (ev) {
      h += '<div class="piv-tuberes bad"><span>점적수 계산</span><b>' + esc(teachEvTitle()) + '</b></div>' +
        '<div class="piv-optrow">' +
        teachEvOpts().map(function (o) {
          var cls = te.ev === o[0] ? (te.evOk ? ' on' : ' bad') : '';
          return optbtn('piv-teach-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    } else {
      h += '<div class="piv-vitsub">① 관찰 교육·수액 재확인·폐기물 분리·마무리 방법을 고르세요!</div>' +
        '<div class="piv-optrow">' +
        TEACH_OPTS.map(function (o) {
          var cls = te.opt === o[0] ? (te.optOk ? ' on' : ' bad') : '';
          return optbtn('piv-teach-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += TEACH_ROWS.map(function (r) { return lrow('piv-teach-row', r[0], te.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="piv-cta piv-cardbtn piv-dangerbtn" data-act="piv-teach-trap">장갑만 벗고 손위생 없이 마무리한다</button>' +
      '<button type="button" class="piv-cta piv-cardbtn' + (hyDone ? ' done' : '') + '" data-act="piv-hyg-fin">' + (hyDone ? '물과 비누로 손위생 완료 ✓' : '물과 비누로 손위생 → (6단계)') + '</button>' +
      '<div class="piv-note">마무리 손위생 누락 −2! · 삽입 부위의 통증·부종·발적·냉감·새는 증상이 있으면 즉시 간호사에게 알리도록 교육합니다 · 수액 종류·속도(점적수 = 총mL×gtt/mL÷분)·연결 상태를 재확인합니다 · 바늘·스타일렛은 손상성 폐기물함, 거즈·장갑·소독솜은 감염성 폐기물로 분리합니다 · 장갑을 벗고 물과 비누로 손위생 6단계를 시행합니다.</div></div>';
    return h;
  }
  function recordStepCardHTML() {
    return '<div class="piv-card piv-stepcard piv-recstep" id="piv-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="piv-vitsub">삽입 시각·부위(좌/우·혈관)·게이지(' + esc(gaugeOf()) + ')·시도 횟수·역류/개통성·고정/드레싱 상태·합병증 유무·대상자 반응·교육 내용을 기록하세요.</div>' +
      '<button type="button" class="piv-cta piv-cardbtn" data-act="piv-open-record">간호기록지 작성 →</button></div>';
  }
  function sceneForStep() {
    var id = curStep().id;
    if (id === 'prep') return cartScene();
    if (id === 'check') return suppliesScene();
    if (id === 'vein') return veinScene();
    if (id === 'site') return veinScene();
    if (id === 'insert') return insertScene();
    if (id === 'advance') return insertScene();
    if (id === 'flush') return insertScene();
    if (id === 'secure') return secureScene();
    if (id === 'assess') return secureScene();
    if (id === 'teach') return secureScene();
    if (id === 'recordstep') return suppliesScene();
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
      h += '<div class="piv-card piv-rxcard" id="piv-rxcard">' +
        '<div class="t">📋 처방 · <span class="piv-rxtp">주사</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + sexTxt() + ') · ' + S.patient.age + '세 · ' + esc(S.patient.room) + ' · ' + esc(S.patient.dx) + '</div>' +
        '<div class="rxsub rxneed">말초정맥 카테터(18~24G)·지혈대·CHG 소독솜·투명 드레싱·연장관/수액세트·NS 플러싱 주사기·반창고·방수 패드·손상성 폐기물함·청결 장갑·손소독제·간호기록지 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="piv-chip piv-countchip">🧺 담은 물품 <b id="piv-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[PREP_SLOTS.length - 1];
        h += '<div class="piv-slot sm" style="left:' + (sl[0] * 100).toFixed(1) + '%;top:' + (sl[1] * 100).toFixed(1) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.short || it.name) + '</b></div>';
      });
    } else if (id === 'check') {
      h += checkCardHTML();
      h += '<div class="piv-chip piv-bpchip" style="left:auto;right:2%;top:2%;">' + (S.hygList.main.count > 0 ? '손위생 ✓' : '손위생 필요') + ' · ' + (S.check.optOk ? '확인 방법 ✓' : '대상자 확인') + ' · ' + (S.check.rows.allergy ? '알레르기 ✓' : '알레르기 전') + '</div>';
    } else if (id === 'vein') {
      h += veinCardHTML();
      var vnd = VEIN_ROWS.filter(function (r) { return S.vein.rows[r[0]]; }).length;
      var vnLb = veinEvType() ? (S.vein.evOk ? '분기 대응 ✓' : ({ anxious: '주사 공포!', elderly: '취약 정맥!', peds: '소아!', pregnant: '임신 30주!' })[veinEvType()]) : (S.vein.optOk ? '정맥 선택 ✓' : '정맥 선택');
      h += '<div class="piv-chip piv-bpchip" style="left:auto;right:2%;top:2%;">' + vnLb + ' · ' + vnd + '/5</div>';
    } else if (id === 'site') {
      h += siteCardHTML();
      var std = SITE_ROWS.filter(function (r) { return S.site.rows[r[0]]; }).length;
      var stLb = siteEvType() ? (S.site.evOk ? '분기 대응 ✓' : 'CHG 알레르기!') : (S.site.optOk ? '소독·건조 ✓' : '지혈대·소독');
      h += '<div class="piv-chip piv-bpchip" style="left:auto;right:2%;top:2%;">' + stLb + ' · ' + std + '/5</div>';
    } else if (id === 'insert') {
      h += insertCardHTML();
      var ind = INSERT_ROWS.filter(function (r) { return S.insert.rows[r[0]]; }).length;
      var inLb = insertEvType() ? (S.insert.evOk ? '분기 대응 ✓' : '빠른 수액 18G!') : (S.insert.optOk ? '15~30°·역류 ✓' : '천자');
      h += '<div class="piv-chip piv-bpchip" style="left:auto;right:2%;top:2%;">' + inLb + ' · ' + ind + '/4</div>';
    } else if (id === 'advance') {
      h += advanceCardHTML();
      var adn = ADV_ROWS.filter(function (r) { return S.advance.rows[r[0]]; }).length;
      h += '<div class="piv-chip piv-bpchip" style="left:auto;right:2%;top:2%;">' + (S.advance.optOk ? '전진·해제·직폐기 ✓' : '카테터 전진') + ' · ' + adn + '/4</div>';
    } else if (id === 'flush') {
      h += flushCardHTML();
      var fln = FLUSH_ROWS.filter(function (r) { return S.flush.rows[r[0]]; }).length;
      var flLb = flushEvType() ? (S.flush.evOk ? '분기 대응 ✓' : '침윤·혈관외유출!') : (S.flush.optOk ? 'NS 플러싱 ✓' : '연장관·플러싱');
      h += '<div class="piv-chip piv-bpchip" style="left:auto;right:2%;top:2%;">' + flLb + ' · ' + fln + '/4</div>';
    } else if (id === 'secure') {
      h += secureCardHTML();
      var sen = SECURE_ROWS.filter(function (r) { return S.secure.rows[r[0]]; }).length;
      h += '<div class="piv-chip piv-bpchip" style="left:auto;right:2%;top:2%;">' + (S.secure.optOk ? '투명 드레싱·라벨 ✓' : '고정·라벨') + ' · ' + sen + '/4</div>';
    } else if (id === 'assess') {
      h += assessCardHTML();
      var asn = ASSESS_ROWS.filter(function (r) { return S.assess.rows[r[0]]; }).length;
      var asLb = assessEvType() ? (S.assess.evOk ? '분기 대응 ✓' : '정맥염 의심!') : (S.assess.optOk ? '합병증 없음 ✓' : '합병증 사정');
      h += '<div class="piv-chip piv-bpchip" style="left:auto;right:2%;top:2%;">' + asLb + ' · ' + asn + '/5</div>';
    } else if (id === 'teach') {
      h += teachCardHTML();
      var ten = TEACH_ROWS.filter(function (r) { return S.teach.rows[r[0]]; }).length;
      var teLb = teachEvType() ? (S.teach.evOk ? '분기 대응 ✓' : '점적수 계산!') : (S.teach.optOk ? '교육·마무리 ✓' : '관찰 교육·마무리');
      h += '<div class="piv-chip piv-bpchip" style="left:auto;right:2%;top:2%;">' + teLb + ' · ' + ten + '/4' + (S.hygList.fin.count ? ' · 손위생 ✓' : ' · 손위생 필요') + '</div>';
    } else if (id === 'recordstep') {
      h += recordStepCardHTML();
      h += '<div class="piv-chip piv-bpchip" style="left:auto;right:2%;top:2%;">' + esc(pivLabel()) + ' · ' + (S.phlebitis ? '정맥염 의심' : S.infiltration ? '침윤·혈관외유출' : '합병증 없음') + '</div>';
    }
    var __scV = null; try { if (M._lastOvStep === id) { var __pv = M.refs.ov.querySelector('.piv-linecard'); if (__pv) __scV = __pv.scrollTop; } } catch (ePv) {}
    M.refs.ov.innerHTML = h;
    M._lastOvStep = id;
    if (__scV != null) { try { var __pv2 = M.refs.ov.querySelector('.piv-linecard'); if (__pv2) __pv2.scrollTop = __scV; } catch (ePv2) {} }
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="piv-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.short || it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function paintCta() {
    if (!M) return;
    var id = curStep().id, h = '';
    if (S.complete) {
      h = '<button type="button" class="piv-cta sub" data-act="piv-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') h = '<button type="button" class="piv-cta" data-act="piv-prep-done">준비 완료 →</button>';
    else if (id === 'check') h = '<button type="button" class="piv-cta' + (checkReady() ? '' : ' alt') + '" data-act="piv-check-done">확인 완료 →</button>';
    else if (id === 'vein') h = '<button type="button" class="piv-cta' + (veinReady() ? '' : ' alt') + '" data-act="piv-vein-done">확인 완료 →</button>';
    else if (id === 'site') h = '<button type="button" class="piv-cta' + (siteReady() ? '' : ' alt') + '" data-act="piv-site-done">확인 완료 →</button>';
    else if (id === 'insert') h = '<button type="button" class="piv-cta' + (insertReady() ? '' : ' alt') + '" data-act="piv-insert-done">확인 완료 →</button>';
    else if (id === 'advance') h = '<button type="button" class="piv-cta' + (advanceReady() ? '' : ' alt') + '" data-act="piv-advance-done">확인 완료 →</button>';
    else if (id === 'flush') h = '<button type="button" class="piv-cta' + (flushReady() ? '' : ' alt') + '" data-act="piv-flush-done">확인 완료 →</button>';
    else if (id === 'secure') h = '<button type="button" class="piv-cta' + (secureReady() ? '' : ' alt') + '" data-act="piv-secure-done">확인 완료 →</button>';
    else if (id === 'assess') h = '<button type="button" class="piv-cta' + (assessReady() ? '' : ' alt') + '" data-act="piv-assess-done">확인 완료 →</button>';
    else if (id === 'teach') h = '<button type="button" class="piv-cta' + (teachReady() ? '' : ' alt') + '" data-act="piv-teach-done">간호 완료 →</button>';
    else if (id === 'recordstep') h = '<button type="button" class="piv-cta" data-act="piv-open-record">간호기록지 작성 →</button>';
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
    var f = document.querySelector('.piv-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.piv-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('piv-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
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
    var msg = key === 'fin' ? '마무리 손위생 완료 ✓' : '손위생 완료 ✓ (6단계)';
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
    var h = '<div class="piv-cover" id="piv-hyg-cover"><div class="piv-hygcard">' +
      '<div class="piv-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="piv-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="piv-hyg-body">' +
        '<div class="piv-hyg-frame" id="piv-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
          '<svg class="piv-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="piv-hyg-img" id="piv-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="piv-hyg-ring" id="piv-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="piv-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="piv-hyg-step">' + methodName + '</div><div class="piv-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="piv-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="piv-hyg-cta"><button type="button" data-act="piv-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="piv-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="piv-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="piv-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="piv-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="piv-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="piv-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, e = S.emr || {};
    return '<div class="piv-emr" id="piv-emr"><div class="piv-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="piv-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="piv-emr-sec"><div class="h">대상자</div>' +
        '<div class="piv-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + sexTxt() + ')</b></div>' +
        '<div class="piv-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="piv-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="piv-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="piv-emr-row"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div>' +
        (S.peds ? '<div class="piv-emr-row"><span>대상 구분</span><b>학령기 소아 — 보호자 동반(안정·짧은 설명·고정), 24G 소아용 카테터</b></div>' : '') +
        (S.elderly ? '<div class="piv-emr-row"><span>특이 사항</span><b>고령·피부 얇고 정맥 취약 — 24~22G로 부드럽게 천자·출혈 시 충분한 압박</b></div>' : '') +
        (S.rapid ? '<div class="piv-emr-row"><span>특이 사항</span><b>저혈량 의심·빠른 수액 — 18G 굵은 카테터로 큰 정맥에 삽입, 수액 속도·활력징후 확인</b></div>' : '') +
        (S.pregnant ? '<div class="piv-emr-row"><span>특이 사항</span><b>임신 30주 — 측위(하대정맥 압박 회피), 수액 종류·양·속도와 호흡·부종·체중 확인</b></div>' : '') +
        (S.phlebitis ? '<div class="piv-emr-row"><span>특이 사항</span><b>말초정맥관 3일째 — 발적·온기·압통·정맥을 따라 붉게 번짐: 정맥염 의심 → 즉시 제거·보고·냉찜질</b></div>' : '') +
        (S.infiltration ? '<div class="piv-emr-row"><span>특이 사항</span><b>수액 주입 중 삽입 부위 창백·부종·차가움 — 침윤·혈관외유출: 수액 중단·제거·부위 올림·보고·누출 약물 확인</b></div>' : '') +
        (S.chgAllergy ? '<div class="piv-emr-row"><span>특이 사항</span><b>클로르헥시딘 접촉 피부염 병력 — 소독 부위 발적·가려움: 닦아내고 보고·대체 소독제 확인</b></div>' : '') +
        (S.anxious ? '<div class="piv-emr-row"><span>특이 사항</span><b>주사 공포·혈관미주신경 반응 병력 — 눕힌 자세·설명 후 시행, 어지럼 시 중단·다리 올리기</b></div>' : '') +
        (S.flowCalc ? '<div class="piv-emr-row"><span>특이 사항</span><b>수액 500mL / 4시간 · 20gtt/mL — 분당 약 42gtt(500×20÷240)</b></div>' : '') + '</div>' +
      '<div class="piv-emr-sec"><div class="h">처방 · 말초정맥관(PIV) 기준</div>' +
        '<div class="piv-emr-rx">' + esc(S.rxText) + '</div>' +
        (e.order ? '<div class="piv-emr-row" style="margin-top:4px;"><span>처방</span><b>' + esc(e.order) + '</b></div>' : '') +
        (e.note ? '<div class="piv-emr-row"><span>메모</span><b>' + esc(e.note) + '</b></div>' : '') +
        '<div class="piv-emr-row"><span>물품 준비</span><b>말초정맥 카테터(18G·20G·22G·24G)·지혈대·클로르헥시딘/알코올 소독솜·멸균 투명 필름 드레싱(테가덤)·연장관/수액세트/3-way·0.9% 생리식염수 프리필드 플러싱 주사기·고정 반창고·방수 패드·손상성 폐기물함·청결 장갑·손소독제·간호기록지 (함정: 유효기간 지난 카테터·부적절 게이지·비멸균 거즈)</b></div>' +
        '<div class="piv-emr-row"><span>대상자 확인</span><b>손위생 6단계 → 개방형 성함+입원팔찌 이름·등록번호 대조 → 처방·목적·설명 → 알레르기(라텍스·CHG·테이프)·항응고제·수술측(유방절제·동정맥루) 금기 확인</b></div>' +
        '<div class="piv-emr-row"><span>정맥 선택</span><b>비우세 팔 · 전완·손등의 직선 정맥 · 원위부→근위부 · 관절·판막·정맥염·손상 부위 회피 · 편안한 체위·방수 패드</b></div>' +
        '<div class="piv-emr-row"><span>지혈대·소독</span><b>천자 부위 10~15cm 위 지혈대(1~2분 초과 금지) · 청결 장갑 · 클로르헥시딘 중심→바깥 나선형/격자 소독 · 완전 자연 건조(입으로 불기·손 부채질 금지) · 카테터 게이지·유효기간·손상 확인·NS priming</b></div>' +
        '<div class="piv-emr-row"><span>천자</span><b>피부를 아래로 당겨 정맥 고정 · 베벨 위로 15~30° 천자 → 혈액 역류(flashback) 확인 → 각도 낮춰 2~3mm 전진(관통 주의) · 빠른 수액/수혈 18~20G</b></div>' +
        '<div class="piv-emr-row"><span>카테터 전진·폐기</span><b>카테터(외관)만 혈관 내 전진 · 지혈대 해제(플러싱/수액 전 반드시) · 정맥 상부 압박하며 스타일렛 제거 즉시 손상성 폐기물함 직폐기(리캡핑 금지)</b></div>' +
        '<div class="piv-emr-row"><span>연장관·플러싱</span><b>연장관·헤파린캡 연결 · 0.9% 생리식염수 10mL 프리필드 주사기로 맥동 플러싱 · 개통성·부종/통증 확인 · 저항·부종 시 억지 주입 금지 · 양압 잠금</b></div>' +
        '<div class="piv-emr-row"><span>고정·라벨</span><b>멸균 투명 필름 드레싱(삽입부 육안 확인 가능) · J-loop 고정 · 날짜/시각/게이지/시술자 이니셜 라벨(본명 금지)</b></div>' +
        '<div class="piv-emr-row"><span>합병증 사정</span><b>정맥염(통증·발적·부종·열감·붉은 선 → 즉시 제거·보고·냉찜질) · 침윤/혈관외유출(부종·창백·차가움 → 수액 중단·제거·부위 올림·보고·누출 약물/해독제) · 혈종·폐쇄·감염·신경 자극 · 2회 천자 실패 시 상급자 요청 · 교대마다 사정</b></div>' +
        '<div class="piv-emr-row"><span>관찰 교육·마무리</span><b>통증·부종·발적·냉감·새는 증상 시 즉시 호출 교육 · 수액 종류·속도·연결 재확인 · 손상성/감염성 폐기물 분리 · 장갑 벗고 마무리 손위생 6단계 · 간호기록지</b></div></div>' +
      '</div>';
  }
  function ccLine() {
    var c = String((S.patient && S.patient.cc) || '').trim();
    if (/호소함/.test(c)) return c;
    var inner = c.replace(/^[…\.\s]+/, '').replace(/^\(/, '').replace(/\)$/, '').trim();
    if (!inner) inner = '수액 주입을 위한 말초정맥관 삽입 필요';
    return inner + ' 상태로 내원하여 말초정맥관(PIV) 삽입 시행함';
  }
  function complicationDesc() {
    if (S.phlebitis) return '정맥염 의심 — 삽입부 발적·온기·압통, 정맥을 따라 붉게 번짐 → 즉시 카테터 제거·담당 보고·기록·냉찜질 적용';
    if (S.infiltration) return '침윤·혈관외유출 — 삽입부 창백·부종·차가움 → 즉시 수액 중단·카테터 제거·부위 올림·담당 보고·누출 약물/해독제 확인';
    if (S.chgAllergy) return '클로르헥시딘 접촉 피부염(알레르기) — 즉시 닦아내고 담당 보고, 대체 소독제로 시행';
    return '없음 — 삽입부 깨끗하고 부종·발적·통증·냉감·누출 없으며 저항 없이 개통됨';
  }
  function insertDesc() {
    return '시술 시작 ' + (S.times.start || '—') + ' · 삽입 완료 ' + (S.times.insert || '—') + ' · 1회 천자 성공';
  }
  function siteGaugeDesc() {
    return veinSiteDesc() + ' · ' + gaugeOf() + ' 카테터';
  }
  function patentDesc() {
    return '혈액 역류(flashback) 확인 · 0.9% 생리식염수 10mL 맥동 플러싱 — 저항·부종·통증 없이 개통됨' + (S.times.flush ? ' (' + S.times.flush + ')' : '');
  }
  function secureDesc() {
    return '멸균 투명 필름 드레싱(삽입부 육안 확인 가능) · J-loop 고정 · 날짜/시각/게이지/시술자 이니셜 라벨' + (S.times.secure ? ' (' + S.times.secure + ')' : '');
  }
  function respTextOf() {
    if (S.phlebitis) return '말초정맥관 3일째 삽입부 발적·온기·압통 — 정맥염 의심으로 즉시 카테터 제거·담당 보고·기록·냉찜질 적용, 대상자 통증 완화됨';
    if (S.infiltration) return '수액 주입 중 삽입부 창백·부종·차가움 — 즉시 수액 중단·카테터 제거·부위 올림·담당 보고, 누출 약물·해독제 여부 확인함';
    if (S.chgAllergy) return '소독 부위 발적·가려움 — 클로르헥시딘 알레르기 의심으로 즉시 닦아내고 담당 보고, 대체 소독제로 시행함';
    if (S.anxious) return '주사 공포·혈관미주신경 반응 병력 — 눕힌 자세에서 설명 후 시행, 어지럼·창백 없이 완료함';
    if (S.peds) return '학령기 소아·보호자 동반 — 보호자와 함께 안정시키고 짧게 설명한 뒤 고정하여 24G로 삽입함 — 보호자 “고맙습니다”라고 함';
    if (S.elderly) return '고령·취약 정맥 — 전완의 곧고 탄력 있는 정맥을 24~22G로 부드럽게 천자하고 출혈 시 충분히 압박함';
    if (S.rapid) return '저혈량 의심·빠른 수액 — 18G 굵은 카테터로 큰 정맥에 삽입하고 수액 속도·활력징후를 확인함';
    if (S.pregnant) return '임신 30주 — 측위로 시행하고 수액 종류·양·속도와 호흡·부종·체중 변화를 확인함';
    if (S.flowCalc) return '수액 500mL/4시간·20gtt/mL — 약 42gtt/분으로 계산해 유량계로 조절함';
    return '삽입 부위 통증·부종·발적·냉감 없음을 확인하고 즉시 호출하도록 교육함 — 대상자 “알겠습니다”라고 함';
  }
  function recordRespList() {
    var first = respTextOf();
    var out = [first];
    RECORD_RESPS.forEach(function (t) { if (t !== first && out.indexOf(t) < 0) out.push(t); });
    return out;
  }
  function recordHTML() {
    var r = S.record, p = S.patient;
    var RCHECKS = recordChecks();
    var doneN = r.checks.filter(Boolean).length;
    var h = '<div class="piv-cover" id="piv-rec-cover"><div class="piv-record">' +
      '<div class="piv-rec-hd"><b>🗒 간호기록지 · 말초정맥관(PIV) 삽입·유지관리</b><span class="stamp">' + stampText() + '</span><button type="button" class="x" data-act="piv-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;color:#24383c;">×</button></div>' +
      '<div class="piv-rec-body">' +
        '<div class="piv-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(sexTxt()) + ' · ' + p.age + '세)</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="piv-rec-cc"><span>주호소(c.c)</span><b>' + esc(ccLine()) + '</b></div>' +
        '<div class="piv-rec-sec"><div class="lb">말초정맥관(PIV) 간호기록 <em>직접 확인·수행한 내용</em></div><div class="piv-rec-grid">' +
          '<div class="piv-rec-field"><span>처방 · 진단</span><b>' + esc(rxSummary()) + ' · ' + esc(p.dx) + '</b></div>' +
          '<div class="piv-rec-field"><span>삽입 시각 · 시도 횟수</span><b>' + esc(insertDesc()) + '</b></div>' +
          '<div class="piv-rec-field"><span>부위(좌/우 · 혈관) · 카테터 게이지</span><b>' + esc(siteGaugeDesc()) + '</b></div>' +
          '<div class="piv-rec-field"><span>역류 · 개통성</span><b>' + esc(patentDesc()) + '</b></div>' +
          '<div class="piv-rec-field"><span>고정 · 드레싱 상태</span><b>' + esc(secureDesc()) + '</b></div>' +
          '<div class="piv-rec-field"><span>합병증 유무</span><b>' + esc(complicationDesc()) + '</b></div>' +
          '<div class="piv-rec-field"><span>대상자 반응</span><b>' + esc(respTextOf()) + '</b></div>' +
          '<div class="piv-rec-field"><span>교육 내용</span><b>삽입 부위 통증·부종·발적·냉감·새는 증상이 있으면 즉시 호출하도록 교육 · 수액 종류·속도·연결 상태 재확인</b></div>' +
          '<div class="piv-rec-field"><span>마무리</span><b>마무리 손위생(6단계) · 손상성/감염성 폐기물 분리 · 담당 보고</b></div>' +
        '</div></div>' +
        '<div class="piv-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RCHECKS.length + '</em></div><div class="piv-rec-checks">';
    RCHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="piv-rec-check' + (on ? ' on' : '') + '" data-act="piv-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="piv-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="piv-rec-resps">';
    recordRespList().forEach(function (t) { h += '<button type="button" class="piv-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="piv-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="piv-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="piv-rec-note" id="piv-rec-note" rows="2" placeholder="특이사항·인수인계 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="piv-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="piv-rec-submit"' + (doneN === RCHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var abortMsg = '';
    var h = '<div class="piv-cover" id="piv-res-cover"><div class="piv-result">' +
      '<div class="piv-res-top">' +
        '<div class="piv-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="piv-res-title"><div class="k">확장 임상 술기 30번 · 말초정맥관(PIV) 삽입·유지관리</div><h2>30 말초정맥관(PIV) 삽입·유지관리</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="piv-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="piv-res-body">' + abortMsg +
        '<div class="piv-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="piv-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="piv-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="piv-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="piv-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="piv-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      '<div class="piv-res-ft"><button type="button" class="retry" data-act="piv-retry">다시 연습하기</button><button type="button" class="exit" data-act="piv-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="piv-cover piv-exitcover" id="piv-exitcover"><div class="piv-exitcard" role="dialog" aria-modal="true" aria-labelledby="piv-exit-title">' +
      '<div class="piv-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="piv-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="piv-exit-actions"><button type="button" class="stay" data-act="piv-exit-stay">계속 연습</button><button type="button" class="leave" data-act="piv-exit-leave">나가기</button></div>' +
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
    var __hi = M.refs.fx.querySelector('#piv-hyg-img');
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
    if (id === 'vein') S.vein = newVein();
    if (id === 'site') S.site = newSite();
    if (id === 'insert') S.insert = newInsert();
    if (id === 'advance') S.advance = newAdv();
    if (id === 'flush') S.flush = newFlush();
    if (id === 'secure') S.secure = newSecure();
    if (id === 'assess') S.assess = newAssess();
    if (id === 'teach') S.teach = newTeach();
    if (id === 'recordstep') S.record = newRecord();
    S.lastStepAt = Date.now();
    try { if (M && M.refs && M.refs.toasts) M.refs.toasts.innerHTML = ''; } catch (eT) {}
    paintAll();
  }
  function completeStep(msg) {
    if (!S || S.done || S.complete) return;
    fx('ok');
    var i = curStepIdx();
    if (i === 4 && !S.times.insert) S.times.insert = hhmmNow();
    if (i === 6 && !S.times.flush) S.times.flush = hhmmNow();
    if (i === 7 && !S.times.secure) S.times.secure = hhmmNow();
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(30, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(), aborted: '',
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function finishAborted() {
    if (!S || S.done) return;
    if (S.aborted !== 'air') return;
    fx('fanfare');
    S.record.open = false; S.emrOpen = false; S._hygKey = null;
    var elapsed = Math.max(1, Math.floor((Date.now() - S.startAt) / 1000));
    var pass = S.score >= 80;
    var saved = null;
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(30, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(), aborted: S.aborted,
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(30, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__PIVSIM_SESSION = { key: (window.__PIVSIM_SESSION && window.__PIVSIM_SESSION.key) || '30piv|practice', S: S };
    try { M.refs.toasts.innerHTML = ''; } catch (eT) {}
    ghostHide();
    S.emrOpen = false; S._hygKey = null; S.drag = null; S.armed = null;
    M.guardArmed = true; S._guardArmed = true; pushHistoryGuard();
    paintAll();
  }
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
    M.homeBtn = M.root.querySelector('.piv-home');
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
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'piv-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'piv-hyg-cover') { closeHyg(); return; }
    if (t.id === 'piv-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.piv-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.piv-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#piv-fx')) return;
    if (S.complete && t.closest && t.closest('#piv-frame')) return;
    if (t.closest && t.closest('.piv-tray-item')) return;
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
    if (t.id === 'piv-rec-note' && S.record) { S.record.note = t.value; return; }
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'piv-exitcover' || (tgtC.classList && tgtC.classList.contains('piv-cover')))) return;
    }
    if (e.target && e.target.id === 'piv-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#piv-emr') && !e.target.closest("[data-act='piv-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#piv-emr') && !e.target.closest("[data-act='piv-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var trIt = e.target.closest && e.target.closest('.piv-tray-item');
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

  function veinEvWrongMsg(k) {
    var t = veinEvType();
    if (t === 'anxious') {
      if (k === 'stand') return '서 있는 채로 바로 찌름 — 실신·낙상 위험이 있습니다. 눕힌 자세에서 설명 후 시행합니다 (−2)';
      if (k === 'silent') return '설명 없이 진행함 — 공포·거부가 커집니다. 설명 후 시행합니다 (−2)';
      return '기절하면 그냥 두고 나감 — 즉시 중단·다리 올리기·상태 사정이 필요합니다 (−2)';
    }
    if (t === 'elderly') {
      if (k === 'force') return '손목의 구부러진 정맥을 힘껏 찌름 — 손상·정맥염 위험이 큽니다. 전완의 곧고 탄력 있는 정맥을 24~22G로 부드럽게 천자합니다 (−2)';
      if (k === 'repeat') return '같은 부위를 여러 번 찌름 — 혈종·손상 위험이 있습니다 (−2)';
      return '지혈대를 5분간 조여 둠 — 울혈·정맥 손상 위험이 있습니다. 1~2분을 넘기지 않습니다 (−2)';
    }
    if (t === 'peds') {
      if (k === 'force') return '소아에게 강제로 누르고 빠르게 시행함 — 손상·거부 위험이 큽니다. 보호자와 안정·설명·고정 후 시행합니다 (−2)';
      if (k === 'giveup') return '울면 포기함 — 보호자와 함께 안정시킨 후 시행합니다 (−2)';
      return '고정 없이 삽입함 — 카테터 이탈·손상 위험이 있습니다 (−2)';
    }
    if (k === 'supine') return '앙와위로 눕혀 하대정맥을 압박함 — 측위로 하대정맥 압박을 피합니다 (−2)';
    if (k === 'fast') return '처방과 무관하게 빠르게 수액을 줌 — 수액 과다·폐부종 위험이 있습니다. 수액 종류·양·속도를 확인합니다 (−2)';
    return '소변량은 보지 않으려 함 — 배설·부종 확인이 필요합니다 (−2)';
  }
  function siteEvWrongMsg(k) {
    if (k === 'again') return '같은 소독제로 다시 닦음 — 알레르기가 악화됩니다. 즉시 닦아내고 대체 소독제를 확인합니다 (−2)';
    if (k === 'rub') return '문지르고 그대로 진행함 — 자극이 커집니다. 닦아내고 보고·대체 소독제 확인 (−2)';
    return '보고 없이 넘어감 — 알레르기 기록·보고가 필요합니다 (−2)';
  }
  function insertEvWrongMsg(k) {
    if (k === 'g26') return '26G 소아용 카테터를 사용함 — 빠른 수액에는 속도가 충분하지 않습니다. 18G(또는 16G) 굵은 카테터를 사용합니다 (−2)';
    if (k === 'nodress') return '투명 드레싱 없이 고정하려 함 — 감염·이탈 위험이 있습니다 (−2)';
    return '혈압이 오를 때까지 기다렸다가 시작하려 함 — 수액이 우선입니다 (−2)';
  }
  function flushEvWrongMsg(k) {
    if (k === 'continue') return '수액을 계속 넣음 — 조직 손상이 커집니다. 즉시 수액 중단·카테터 제거·부위 올림·보고 (−2)';
    if (k === 'massage') return '부위를 주물러 마사지함 — 약물 확산·손상 위험이 있습니다 (−2)';
    return '그냥 관찰함 — 즉시 제거·부위 올림·보고가 필요합니다 (−2)';
  }
  function assessEvWrongMsg(k) {
    if (k === 'coldonly') return '그대로 두고 냉찜질만 함 — 정맥염은 즉시 카테터를 제거해야 합니다 (−2)';
    if (k === 'faster') return '수액을 더 빠르게 넣음 — 손상을 키웁니다. 즉시 카테터 제거·보고 (−2)';
    return '테이프를 더 감음 — 원인 카테터를 제거하고 보고해야 합니다 (−2)';
  }
  function handleAct(act, el) {
    var i = curStepIdx(), id = curStep().id;
    if (!act) return;
    if (act === 'piv-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'piv-exit-stay') { stayInSim(); return; }
    if (act === 'piv-exit-leave') { exitToHome(); return; }
    if (act === 'piv-count-skip') { skipCountdown(); return; }
    if (act === 'piv-retry') { retry(); return; }
    if (act === 'piv-exit') { exitToHome(); return; }
    if (act === 'piv-abort-done') { finishAborted(); return; }
    if (act === 'piv-hyg') {
      var mth = el ? el.getAttribute('data-m') : 'soap';
      if (id === 'teach') openHyg('fin', mth);
      else openHyg('main', mth);
      return;
    }
    if (act === 'piv-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'piv-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'piv-hyg-close') { closeHyg(); return; }
    if (act === 'piv-hyg-start') { hygStart(); return; }
    if (S.complete) return;

    /* ── 1/11 물품 준비 ── */
    if (act === 'piv-prep-done') {
      if (id !== 'prep') return;
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var missP = S.items.filter(function (it) { return it.ok && !S.prep.selMap[it.i]; });
      if (S.prep.sel.length < okN) { addErr('prep-miss', '물품 준비 누락 — ' + (missP[0] ? missP[0].name : '필수 물품') + ' 등 ' + missP.length + '개가 빠졌어요 (−2)', 'prep-miss', 2); return; }
      completeStep('물품 준비 완료'); return;
    }
    /* ── 2/11 손위생·대상자 확인·처방/알레르기·금기 확인 ── */
    if (act === 'piv-check-opt') {
      if (id !== 'check') return;
      var ck = el.getAttribute('data-k'); S.check.opt = ck;
      if (ck === 'open') { S.check.optOk = true; fx('tap'); toast('개방형 질문+입원팔찌 대조 · 처방·알레르기·항응고제·수술측 금기 확인 ✓', 'ok'); }
      else {
        S.check.optOk = false;
        var ckm;
        if (ck === 'nameonly') ckm = '이름만 불러 대답하면 확인된 것으로 봄 — 개방형 질문 후 입원팔찌의 이름·등록번호와 대조합니다 (−2)';
        else if (ck === 'rxonly') ckm = '처방지만 보고 대상자 확인 없이 준비함 — 대상자 확인이 먼저입니다 (−2)';
        else ckm = '알레르기·항응고제·수술측 병력을 확인하지 않음 — 라텍스·CHG·테이프 알레르기, 항응고제, 금기 팔을 확인합니다 (−2)';
        addErr('check-wrong', ckm, 'check-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-check-row') {
      if (id !== 'check') return;
      var ck0 = el.getAttribute('data-k'); S.check.rows[ck0] = !S.check.rows[ck0]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '손위생 누락 — 환자 접촉 전 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'check-hyg', 2); return; }
      if (!S.check.optOk) {
        if (S.check.opt) addErr('check-miss', '대상자 확인 방법 오류 — 개방형 질문+입원팔찌 대조·처방·알레르기·금기 확인 (−2)', 'check-miss', 2);
        else addErr('check-none', '대상자 확인 방법 선택 누락 — 개방형 질문+팔찌 대조 (−2)', 'check-none', 2);
        return;
      }
      var missC = CHECK_ROWS.filter(function (r) { return !S.check.rows[r[0]]; });
      if (missC.length) { addErr('check-rows', '대상자 확인·금기 확인 누락 — ' + missC[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'check-rows-' + missC[0][0], 2); return; }
      completeStep('손위생·대상자 확인·처방/알레르기·금기 확인 완료'); return;
    }
    /* ── 3/11 정맥 선택·체위 ── */
    if (act === 'piv-vein-opt') {
      if (id !== 'vein' || veinEvType()) return;
      var vok = el.getAttribute('data-k'); S.vein.opt = vok;
      if (vok === 'forearm') { S.vein.optOk = true; fx('tap'); toast('비우세 팔·전완 직선 정맥·원위부→근위부·방수 패드 ✓', 'ok'); }
      else {
        S.vein.optOk = false;
        var vom;
        if (vok === 'wrist') vom = '손목 관절 바로 위의 구불구불한 정맥을 고름 — 관절 부위는 카테터가 꺾이고 정맥염 위험이 커 피합니다 (−2)';
        else if (vok === 'phlebitic') vom = '정맥염·손상·부종 부위의 정맥을 고름 — 염증·손상 부위는 절대 천자하지 않습니다 (−2)';
        else vom = '유방절제술·동정맥루가 있는 팔을 고름 — 임파부종·혈류 이상으로 금기 팔입니다 (−2)';
        addErr('vein-wrong', vom, 'vein-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-vein-ev-opt') {
      if (id !== 'vein') return;
      var vek = el.getAttribute('data-k'); S.vein.ev = vek;
      if (vek === veinEvGood()) {
        S.vein.evOk = true; fx('ok');
        var vet = veinEvType();
        if (vet === 'anxious') toast('주사 공포 — 눕힌 자세·설명·어지럼 시 즉시 중단·다리 올리기 ✓', 'ok');
        else if (vet === 'elderly') toast('고령 — 전완 직선 정맥·24~22G 부드럽게·충분한 압박 ✓', 'ok');
        else if (vet === 'peds') toast('소아 — 보호자와 안정·짧은 설명·고정·무균 삽입 ✓', 'ok');
        else toast('임신 30주 — 측위·수액 종류/양/속도·호흡/부종/체중 확인 ✓', 'ok');
      } else {
        S.vein.evOk = false;
        addErr('vein-ev-wrong', veinEvWrongMsg(vek), 'vein-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-vein-row') {
      if (id !== 'vein') return;
      var vnk = el.getAttribute('data-k'); S.vein.rows[vnk] = !S.vein.rows[vnk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-vein-done') {
      if (id !== 'vein') return;
      if (veinEvType() && !S.vein.evOk) { addErr('vein-ev-miss', '정맥 선택 분기 대응 누락 — ' + veinEvTitle() + ' 알맞게 대응해야 합니다 (−2)', 'vein-ev-miss', 2); return; }
      if (!veinEvType() && !S.vein.optOk) {
        if (S.vein.opt) addErr('vein-miss', '정맥 선택 오류 — 비우세 팔·전완 직선 정맥·원위부→근위부·관절 회피 (−2)', 'vein-miss', 2);
        else addErr('vein-none', '정맥 선택 누락 — 비우세 팔·전완 직선 정맥 (−2)', 'vein-none', 2);
        return;
      }
      var missV = VEIN_ROWS.filter(function (r) { return !S.vein.rows[r[0]]; });
      if (missV.length) { addErr('vein-rows', '정맥 선택·체위 누락 — ' + missV[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'vein-rows-' + missV[0][0], 2); return; }
      completeStep('정맥 선택·체위 완료'); return;
    }
    /* ── 4/11 지혈대·장갑·소독·건조 ── */
    if (act === 'piv-site-opt') {
      if (id !== 'site' || siteEvType()) return;
      var sok = el.getAttribute('data-k'); S.site.opt = sok;
      if (sok === 'scrubok') { S.site.optOk = true; fx('tap'); toast('지혈대 10~15cm 위·중심→바깥 나선형 소독·완전 건조 ✓', 'ok'); }
      else {
        S.site.optOk = false;
        var som;
        if (sok === 'close') som = '지혈대를 천자 부위 바로 위(2cm)에 감음 — 천자 부위 10~15cm 위에 적용합니다 (−2)';
        else if (sok === 'wet') som = '소독제가 마르기 전 젖은 상태로 천자하려 함 — 소독제가 마른 뒤 천자해야 감염·통증 위험을 줄입니다 (−2)';
        else som = '소독솜으로 천자점만 콕 찍어 소독함 — 중심에서 바깥으로 나선형으로 넓게 소독합니다 (−2)';
        addErr('site-wrong', som, 'site-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-site-ev-opt') {
      if (id !== 'site') return;
      var sek = el.getAttribute('data-k'); S.site.ev = sek;
      if (sek === 'chgok') { S.site.evOk = true; fx('ok'); toast('클로르헥시딘 알레르기 — 즉시 닦아내고 보고·대체 소독제/부위 확인 ✓', 'ok'); }
      else {
        S.site.evOk = false;
        addErr('site-ev-wrong', siteEvWrongMsg(sek), 'site-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-site-row') {
      if (id !== 'site') return;
      var srk = el.getAttribute('data-k'); S.site.rows[srk] = !S.site.rows[srk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-site-trap1') {
      if (id !== 'site') return;
      S.site.trap = true;
      addErr('site-trap1', '지혈대를 3분 이상 오래 조여 둠 — 지혈대는 1~2분을 넘기지 않습니다(울혈·정맥 손상 위험) (−2)', 'site-trap1', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-site-trap2') {
      if (id !== 'site') return;
      S.site.trap = true;
      addErr('site-trap2', '소독 후 입으로 불거나 손으로 부채질해 빨리 말림 — 소독제는 완전히 자연 건조시켜야 합니다 (−2)', 'site-trap2', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-site-done') {
      if (id !== 'site') return;
      if (siteEvType() && !S.site.evOk) { addErr('site-ev-miss', '클로르헥시딘 알레르기 대응 누락 — ' + siteEvTitle() + ' 알맞게 대응해야 합니다 (−2)', 'site-ev-miss', 2); return; }
      if (!siteEvType() && !S.site.optOk) {
        if (S.site.opt) addErr('site-miss', '지혈대·소독 방법 오류 — 지혈대 10~15cm 위·중심→바깥 나선형·완전 건조 (−2)', 'site-miss', 2);
        else addErr('site-none', '지혈대·소독 방법 선택 누락 — 중심→바깥 나선형·완전 건조 (−2)', 'site-none', 2);
        return;
      }
      var missS = SITE_ROWS.filter(function (r) { return !S.site.rows[r[0]]; });
      if (missS.length) { addErr('site-rows', '지혈대·소독·건조 누락 — ' + missS[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'site-rows-' + missS[0][0], 2); return; }
      completeStep('지혈대·소독·건조 완료'); return;
    }
    /* ── 5/11 정맥 고정·천자 ── */
    if (act === 'piv-insert-opt') {
      if (id !== 'insert' || insertEvType()) return;
      var iok = el.getAttribute('data-k'); S.insert.opt = iok;
      if (iok === 'angle') { S.insert.optOk = true; fx('tap'); toast('피부 고정·베벨 위로 15~30°·역류 확인·각도 낮춰 2~3mm ✓', 'ok'); }
      else {
        S.insert.optOk = false;
        var iom;
        if (iok === 'flat') iom = '베벨을 아래로 향하게 하고 5°로 긁듯이 천자함 — 베벨 위로 15~30° 각도로 천자합니다 (−2)';
        else if (iok === 'deep') iom = '90°로 세게 찌름 — 정맥을 관통할 수 있습니다. 베벨 위로 15~30°로 천자합니다 (−2)';
        else iom = '혈액 역류 확인 없이 카테터를 끝까지 밀어 넣음 — 역류를 확인하고 각도를 낮춰 2~3mm 전진합니다 (−2)';
        addErr('insert-wrong', iom, 'insert-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-insert-ev-opt') {
      if (id !== 'insert') return;
      var iek = el.getAttribute('data-k'); S.insert.ev = iek;
      if (iek === 'rapidok') { S.insert.evOk = true; fx('ok'); toast('빠른 수액 — 18G 굵은 카테터·큰 정맥·수액 속도/활력징후 확인 ✓', 'ok'); }
      else {
        S.insert.evOk = false;
        addErr('insert-ev-wrong', insertEvWrongMsg(iek), 'insert-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-insert-row') {
      if (id !== 'insert') return;
      var irk = el.getAttribute('data-k'); S.insert.rows[irk] = !S.insert.rows[irk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-insert-trap1') {
      if (id !== 'insert') return;
      S.insert.trap = true;
      addErr('insert-trap', '각도를 낮추지 않고 45°로 계속 밀어 정맥을 관통함 — 역류 확인 후 각도를 낮추고 2~3mm만 전진합니다 (−2)', 'insert-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-insert-done') {
      if (id !== 'insert') return;
      if (insertEvType() && !S.insert.evOk) { addErr('insert-ev-miss', '빠른 수액 분기 대응 누락 — ' + insertEvTitle() + ' 알맞게 대응해야 합니다 (−2)', 'insert-ev-miss', 2); return; }
      if (!insertEvType() && !S.insert.optOk) {
        if (S.insert.opt) addErr('insert-miss', '천자 방법 오류 — 베벨 위로 15~30°·역류 확인·2~3mm 전진 (−2)', 'insert-miss', 2);
        else addErr('insert-none', '천자 방법 선택 누락 — 베벨 위로 15~30° (−2)', 'insert-none', 2);
        return;
      }
      var missI = INSERT_ROWS.filter(function (r) { return !S.insert.rows[r[0]]; });
      if (missI.length) { addErr('insert-rows', '천자 절차 누락 — ' + missI[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'insert-rows-' + missI[0][0], 2); return; }
      completeStep('천자·혈액 역류 확인 완료'); return;
    }
    /* ── 6/11 카테터 전진·지혈대 해제·스타일렛 폐기 ── */
    if (act === 'piv-adv-opt') {
      if (id !== 'advance') return;
      var aok = el.getAttribute('data-k'); S.advance.opt = aok;
      if (aok === 'advok') { S.advance.optOk = true; fx('tap'); toast('카테터만 전진·지혈대 해제·스타일렛 즉시 직폐기 ✓', 'ok'); }
      else {
        S.advance.optOk = false;
        var aom;
        if (aok === 'together') aom = '바늘과 카테터를 함께 밀어 넣음 — 바늘은 고정한 채 카테터 외관만 전진시킵니다 (−2)';
        else if (aok === 'leave') aom = '지혈대를 푼 채로 플러싱·수액을 연결하려 함 — 지혈대는 카테터 전진 후 반드시 해제합니다 (−2)';
        else aom = '스타일렛을 리캡핑해 재사용하려 함 — 리캡핑 금지, 즉시 손상성 폐기물함에 직폐기합니다 (−2)';
        addErr('adv-wrong', aom, 'adv-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-adv-row') {
      if (id !== 'advance') return;
      var ark = el.getAttribute('data-k'); S.advance.rows[ark] = !S.advance.rows[ark]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-adv-trap1') {
      if (id !== 'advance') return;
      S.advance.trap = true;
      addErr('adv-trap1', '스타일렛을 리캡핑해 재사용함 — 리캡핑은 바늘 찔림 위험이 있습니다. 제거 즉시 손상성 폐기물함에 직폐기합니다 (−2)', 'adv-trap1', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-adv-trap2') {
      if (id !== 'advance') return;
      S.advance.trap = true;
      addErr('adv-trap2', '지혈대를 풀지 않은 채 플러싱·수액 연결을 진행함 — 지혈대는 플러싱·수액 전 반드시 해제합니다 (−2)', 'adv-trap2', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-advance-done') {
      if (id !== 'advance') return;
      if (!S.advance.optOk) {
        if (S.advance.opt) addErr('adv-miss', '카테터 전진·폐기 방법 오류 — 카테터만 전진·지혈대 해제·스타일렛 즉시 직폐기 (−2)', 'adv-miss', 2);
        else addErr('adv-none', '카테터 전진·폐기 방법 선택 누락 — 리캡핑 금지 (−2)', 'adv-none', 2);
        return;
      }
      var missA = ADV_ROWS.filter(function (r) { return !S.advance.rows[r[0]]; });
      if (missA.length) { addErr('adv-rows', '카테터 전진·스타일렛 폐기 누락 — ' + missA[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'adv-rows-' + missA[0][0], 2); return; }
      completeStep('카테터 전진·지혈대 해제·스타일렛 폐기 완료'); return;
    }
    /* ── 7/11 연장관·헤파린캡·플러싱 ── */
    if (act === 'piv-flush-opt') {
      if (id !== 'flush' || flushEvType()) return;
      var fok = el.getAttribute('data-k'); S.flush.opt = fok;
      if (fok === 'pulse') { S.flush.optOk = true; fx('tap'); toast('연장관·헤파린캡 연결·생리식염수 맥동 플러싱·개통성 확인 ✓', 'ok'); }
      else {
        S.flush.optOk = false;
        var fom;
        if (fok === 'force') fom = '저항이 있는데도 힘껏 밀어 넣어 플러싱함 — 저항·부종 시 억지 주입 금지, 즉시 중단·확인합니다 (−2)';
        else if (fok === 'air') fom = '공기만 주사기에 넣어 플러싱함 — 0.9% 생리식염수로 플러싱합니다 (−2)';
        else fom = '헤파린캡 없이 연장관을 열어 둠 — 헤파린캡으로 양압을 유지하며 잠급니다 (−2)';
        addErr('flush-wrong', fom, 'flush-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-flush-ev-opt') {
      if (id !== 'flush') return;
      var fek = el.getAttribute('data-k'); S.flush.ev = fek;
      if (fek === 'infilok') { S.flush.evOk = true; fx('ok'); toast('침윤·혈관외유출 — 즉시 수액 중단·카테터 제거·부위 올림·보고·누출 약물/해독제 확인 ✓', 'ok'); }
      else {
        S.flush.evOk = false;
        addErr('flush-ev-wrong', flushEvWrongMsg(fek), 'flush-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-flush-row') {
      if (id !== 'flush') return;
      var frk = el.getAttribute('data-k'); S.flush.rows[frk] = !S.flush.rows[frk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-flush-trap') {
      if (id !== 'flush') return;
      S.flush.trap = true;
      addErr('flush-trap', '저항·부종이 있는데도 억지로 힘껏 주입함 — 저항·부종 시 억지 주입 금지, 즉시 중단·카테터 확인 (−2)', 'flush-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-flush-done') {
      if (id !== 'flush') return;
      if (flushEvType() && !S.flush.evOk) { addErr('flush-ev-miss', '침윤·혈관외유출 대응 누락 — ' + flushEvTitle() + ' 알맞게 대응해야 합니다 (−2)', 'flush-ev-miss', 2); return; }
      if (!flushEvType() && !S.flush.optOk) {
        if (S.flush.opt) addErr('flush-miss', '플러싱 방법 오류 — 연장관 연결·생리식염수 맥동 플러싱·억지 주입 금지 (−2)', 'flush-miss', 2);
        else addErr('flush-none', '플러싱 방법 선택 누락 — 생리식염수로 부드럽게 (−2)', 'flush-none', 2);
        return;
      }
      var missF = FLUSH_ROWS.filter(function (r) { return !S.flush.rows[r[0]]; });
      if (missF.length) { addErr('flush-rows', '연장관·플러싱 절차 누락 — ' + missF[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'flush-rows-' + missF[0][0], 2); return; }
      completeStep('연장관 연결·생리식염수 플러싱 완료'); return;
    }
    /* ── 8/11 고정·드레싱·라벨 ── */
    if (act === 'piv-secure-opt') {
      if (id !== 'secure') return;
      var s2ok = el.getAttribute('data-k'); S.secure.opt = s2ok;
      if (s2ok === 'dress') { S.secure.optOk = true; fx('tap'); toast('멸균 투명 드레싱·J-loop 고정·날짜/시각/게이지/이니셜 라벨 ✓', 'ok'); }
      else {
        S.secure.optOk = false;
        var s2om;
        if (s2ok === 'gauze') s2om = '불투명 거즈를 겹쳐 덮어 고정함 — 삽입부를 육안으로 관찰할 수 없습니다. 멸균 투명 필름 드레싱을 사용합니다 (−2)';
        else if (s2ok === 'nolabel') s2om = '날짜·게이지 라벨 없이 테이프만 붙임 — 날짜·시각·게이지·시술자 이니셜 라벨이 필요합니다 (−2)';
        else s2om = '연장관을 팽팽하게 당겨 고정함 — J-loop로 여유를 두고 고정합니다 (−2)';
        addErr('secure-wrong', s2om, 'secure-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-secure-row') {
      if (id !== 'secure') return;
      var s2rk = el.getAttribute('data-k'); S.secure.rows[s2rk] = !S.secure.rows[s2rk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-sec-trap') {
      if (id !== 'secure') return;
      S.secure.trap = true;
      addErr('sec-trap', '투명 드레싱 없이 테이프로만 고정함 — 감염·이탈 위험이 있고 삽입부를 관찰할 수 없습니다. 멸균 투명 필름 드레싱으로 고정합니다 (−2)', 'sec-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-secure-done') {
      if (id !== 'secure') return;
      if (!S.secure.optOk) {
        if (S.secure.opt) addErr('secure-miss', '고정·라벨 방법 오류 — 멸균 투명 드레싱·J-loop·날짜/시각/게이지/이니셜 라벨 (−2)', 'secure-miss', 2);
        else addErr('secure-none', '고정·라벨 방법 선택 누락 — 멸균 투명 드레싱·라벨 (−2)', 'secure-none', 2);
        return;
      }
      var missSe = SECURE_ROWS.filter(function (r) { return !S.secure.rows[r[0]]; });
      if (missSe.length) { addErr('secure-rows', '고정·라벨 절차 누락 — ' + missSe[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'secure-rows-' + missSe[0][0], 2); return; }
      completeStep('멸균 투명 드레싱·J-loop 고정·라벨 완료'); return;
    }
    /* ── 9/11 합병증 사정·대응 ── */
    if (act === 'piv-assess-opt') {
      if (id !== 'assess' || assessEvType()) return;
      var asok = el.getAttribute('data-k'); S.assess.opt = asok;
      if (asok === 'normal') { S.assess.optOk = true; fx('tap'); toast('합병증 없음 — 삽입부 깨끗·부종/발적/통증 없음·개통 양호 ✓', 'ok'); }
      else {
        S.assess.optOk = false;
        var asom;
        if (asok === 'mild') asom = '삽입부가 약간 붉어도 계속 수액을 주입하려 함 — 발적·통증은 즉시 사정·보고합니다 (−2)';
        else if (asok === 'later') asom = '합병증 사정을 다음 교대 때 하려 함 — 삽입 직후·매 교대마다 사정합니다 (−2)';
        else asom = '통증을 호소해도 정상으로 봄 — 통증·부종·발적은 합병증 징후입니다 (−2)';
        addErr('assess-wrong', asom, 'assess-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-assess-ev-opt') {
      if (id !== 'assess') return;
      var asek = el.getAttribute('data-k'); S.assess.ev = asek;
      if (asek === 'phlebok') { S.assess.evOk = true; fx('ok'); toast('정맥염 의심 — 즉시 카테터 제거·담당 보고·기록·냉찜질 ✓', 'ok'); }
      else {
        S.assess.evOk = false;
        addErr('assess-ev-wrong', assessEvWrongMsg(asek), 'assess-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-assess-row') {
      if (id !== 'assess') return;
      var asrk = el.getAttribute('data-k'); S.assess.rows[asrk] = !S.assess.rows[asrk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-assess-trap') {
      if (id !== 'assess') return;
      S.assess.trap = true;
      addErr('assess-trap', '2회 천자에 실패했는데 같은 부위를 계속 찌름 — 2회 이상 실패하면 반복 시도를 멈추고 상급자에게 요청합니다 (−2)', 'assess-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-assess-done') {
      if (id !== 'assess') return;
      if (assessEvType() && !S.assess.evOk) { addErr('assess-ev-miss', '정맥염 대응 누락 — ' + assessEvTitle() + ' 알맞게 대응해야 합니다 (−2)', 'assess-ev-miss', 2); return; }
      if (!assessEvType() && !S.assess.optOk) {
        if (S.assess.opt) addErr('assess-miss', '합병증 사정 오류 — 삽입부 발적·부종·통증·냉감·누출 확인 (−2)', 'assess-miss', 2);
        else addErr('assess-none', '합병증 사정 선택 누락 — 삽입부 사정·보고 (−2)', 'assess-none', 2);
        return;
      }
      var missAs = ASSESS_ROWS.filter(function (r) { return !S.assess.rows[r[0]]; });
      if (missAs.length) { addErr('assess-rows', '합병증 사정·대응 누락 — ' + missAs[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'assess-rows-' + missAs[0][0], 2); return; }
      completeStep('합병증 사정·대응 완료'); return;
    }
    /* ── 10/11 관찰 교육·수액 재확인·마무리 ── */
    if (act === 'piv-teach-opt') {
      if (id !== 'teach' || teachEvType()) return;
      var t2ok = el.getAttribute('data-k'); S.teach.opt = t2ok;
      if (t2ok === 'teachok') { S.teach.optOk = true; fx('tap'); toast('관찰 교육·수액/연결 재확인·폐기물 분리·마무리 손위생 6단계 ✓', 'ok'); }
      else {
        S.teach.optOk = false;
        var t2om;
        if (t2ok === 'silent') t2om = '교육은 나중에 하고 물품만 정리하려 함 — 통증·부종·발적·냉감·새는 증상 시 즉시 호출하도록 교육합니다 (−2)';
        else if (t2ok === 'reuse') t2om = '사용한 바늘·거즈를 일반 폐기물에 버리려 함 — 손상성·감염성 폐기물로 분리합니다 (−2)';
        else t2om = '장갑만 벗고 손위생 없이 마무리하려 함 — 물과 비누로 손위생 6단계를 시행합니다 (−2)';
        addErr('teach-wrong', t2om, 'teach-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-teach-ev-opt') {
      if (id !== 'teach') return;
      var tek = el.getAttribute('data-k'); S.teach.ev = tek;
      if (tek === 'flowok') { S.teach.evOk = true; fx('ok'); toast('점적수 계산 — 500×20÷240 ≈ 42gtt/분 ✓', 'ok'); }
      else {
        S.teach.evOk = false;
        var tem;
        if (tek === 'g21') tem = '21gtt/분 — 8시간일 때의 계산입니다. 500mL×20gtt/mL÷240분 = 약 42gtt/분입니다 (−2)';
        else if (tek === 'g125') tem = '125gtt/분 — 단위·시간 계산 오류입니다. 500×20÷240 ≈ 42gtt/분입니다 (−2)';
        else tem = '10gtt/분 — 너무 느립니다. 500×20÷240 ≈ 42gtt/분으로 계산합니다 (−2)';
        addErr('teach-ev-wrong', tem, 'teach-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-teach-row') {
      if (id !== 'teach') return;
      var trk = el.getAttribute('data-k'); S.teach.rows[trk] = !S.teach.rows[trk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-teach-trap') {
      if (id !== 'teach') return;
      S.teach.trap = true;
      addErr('teach-trap', '장갑만 벗고 손위생 없이 마무리함 — 장갑을 벗고 물과 비누로 손위생 6단계를 시행해야 합니다 (−2)', 'teach-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-hyg-fin') { if (id !== 'teach') return; openHyg('fin', 'soap'); return; }
    if (act === 'piv-teach-done') {
      if (id !== 'teach') return;
      if (teachEvType() && !S.teach.evOk) { addErr('teach-ev-miss', '점적수 계산 분기 대응 누락 — 500×20÷240 ≈ 42gtt/분으로 계산합니다 (−2)', 'teach-ev-miss', 2); return; }
      if (!teachEvType() && !S.teach.optOk) {
        if (S.teach.opt) addErr('teach-miss', '교육·마무리 방법 오류 — 관찰 교육·수액 재확인·폐기물 분리·마무리 손위생 (−2)', 'teach-miss', 2);
        else addErr('teach-none', '교육·마무리 방법 선택 누락 — 관찰 교육·폐기물 분리·마무리 손위생 (−2)', 'teach-none', 2);
        return;
      }
      var missTe = TEACH_ROWS.filter(function (r) { return !S.teach.rows[r[0]]; });
      if (missTe.length) { addErr('teach-rows', '관찰 교육·마무리 누락 — ' + missTe[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'teach-rows-' + missTe[0][0], 2); return; }
      if (S.hygList.fin.count < 1) { addErr('fin-hyg', '마무리 손위생 누락 — 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'fin-hyg', 2); return; }
      completeStep('관찰 교육·수액 재확인·마무리 손위생 완료'); return;
    }
    /* ── 11/11 간호기록지 ── */
    if (act === 'piv-open-record') { if (id !== 'teach' && id !== 'recordstep') return; fx('tap'); openRecord(); return; }
    if (act === 'piv-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'piv-rec-check') {
      var ci2 = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.piv-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci2] = !S.record.checks[ci2]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.piv-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'piv-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.piv-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.piv-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'piv-rec-submit') {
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
    return { main: hl.main.count, mid: hl.mid.count, fin: hl.fin.count };
  }
  function debugInfo() {
    if (!S) return null;
    var i = curStepIdx();
    var hyAct = hygState();
    var c = S.check, vn = S.vein, st = S.site, ins = S.insert, adv = S.advance, fl = S.flush, se = S.secure, as = S.assess, te = S.teach;
    return {
      engine: 'pivsim2', version: VERSION, id: 30, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, caseId: S.caseId, caseNote: S.caseNote, emr: S.emr, rxText: S.rxText, records: S.record.note,
      gauge: gaugeOf(), siteLabel: veinSiteDesc(),
      peds: !!S.peds, elderly: !!S.elderly, rapid: !!S.rapid, pregnant: !!S.pregnant, phlebitis: !!S.phlebitis,
      infiltration: !!S.infiltration, chgAllergy: !!S.chgAllergy, anxious: !!S.anxious, flowCalc: !!S.flowCalc,
      times: Object.assign({}, S.times),
      items: S.items.map(function (x) { return { name: x.name, short: x.short, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { opt: c.opt, optOk: !!c.optOk, ev: c.ev, evOk: !!c.evOk, evType: '', rows: Object.assign({}, c.rows), ready: checkReady() },
      vein: { opt: vn.opt, optOk: !!vn.optOk, ev: vn.ev, evOk: !!vn.evOk, evType: veinEvType(), rows: Object.assign({}, vn.rows), ready: veinReady() },
      site: { opt: st.opt, optOk: !!st.optOk, ev: st.ev, evOk: !!st.evOk, evType: siteEvType(), rows: Object.assign({}, st.rows), trap: !!st.trap, ready: siteReady() },
      insert: { opt: ins.opt, optOk: !!ins.optOk, ev: ins.ev, evOk: !!ins.evOk, evType: insertEvType(), rows: Object.assign({}, ins.rows), trap: !!ins.trap, ready: insertReady() },
      advance: { opt: adv.opt, optOk: !!adv.optOk, rows: Object.assign({}, adv.rows), trap: !!adv.trap, ready: advanceReady() },
      flush: { opt: fl.opt, optOk: !!fl.optOk, ev: fl.ev, evOk: !!fl.evOk, evType: flushEvType(), rows: Object.assign({}, fl.rows), trap: !!fl.trap, ready: flushReady() },
      secure: { opt: se.opt, optOk: !!se.optOk, rows: Object.assign({}, se.rows), trap: !!se.trap, ready: secureReady() },
      assess: { opt: as.opt, optOk: !!as.optOk, ev: as.ev, evOk: !!as.evOk, evType: assessEvType(), rows: Object.assign({}, as.rows), trap: !!as.trap, ready: assessReady() },
      teach: { opt: te.opt, optOk: !!te.optOk, ev: te.ev, evOk: !!te.evOk, evType: teachEvType(), rows: Object.assign({}, te.rows), trap: !!te.trap, ready: teachReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, totalChecks: recordChecks().length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function prefillThrough(n) {
    if (n >= 1) {
      S.check = { opt: 'open', optOk: true, rows: { id: true, order: true, allergy: true, contra: true, site: true } };
      S.hygList.main.count = Math.max(1, S.hygList.main.count);
    }
    if (n >= 2) {
      var vev = veinEvType();
      S.vein = { opt: vev ? '' : 'forearm', optOk: !vev, ev: vev ? veinEvGood() : '', evOk: !!vev, rows: { arm: true, distal: true, palp: true, position: true, explain: true } };
    }
    if (n >= 3) {
      var sev = siteEvType();
      S.site = { opt: sev ? '' : 'scrubok', optOk: !sev, ev: sev ? siteEvGood() : '', evOk: !!sev, rows: { tourn: true, glove: true, scrub: true, dry: true, catheter: true }, trap: false };
    }
    if (n >= 4) {
      var iev = insertEvType();
      S.insert = { opt: iev ? '' : 'angle', optOk: !iev, ev: iev ? insertEvGood() : '', evOk: !!iev, rows: { stretch: true, bevel: true, flash: true, lower: true }, trap: false };
      if (!S.times.insert) S.times.insert = hhmmNow();
    }
    if (n >= 5) {
      S.advance = { opt: 'advok', optOk: true, rows: { stylet: true, tourn: true, pressure: true, sharps: true }, trap: false };
    }
    if (n >= 6) {
      var fev = flushEvType();
      S.flush = { opt: fev ? '' : 'pulse', optOk: !fev, ev: fev ? flushEvGood() : '', evOk: !!fev, rows: { connect: true, ns: true, patent: true, clamp: true }, trap: false };
      if (!S.times.flush) S.times.flush = hhmmNow();
    }
    if (n >= 7) {
      S.secure = { opt: 'dress', optOk: true, rows: { film: true, label: true, loop: true, check: true }, trap: false };
      if (!S.times.secure) S.times.secure = hhmmNow();
    }
    if (n >= 8) {
      var aev = assessEvType();
      S.assess = { opt: aev ? '' : 'normal', optOk: !aev, ev: aev ? assessEvGood() : '', evOk: !!aev, rows: { site: true, signs: true, patent: true, report: true, prevent: true }, trap: false };
    }
    if (n >= 9) {
      var tev = teachEvType();
      S.teach = { opt: tev ? '' : 'teachok', optOk: !tev, ev: tev ? teachEvGood() : '', evOk: !!tev, rows: { edu: true, line: true, waste: true, soap: true }, trap: false };
      S.hygList.fin.count = Math.max(1, S.hygList.fin.count);
    }
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.complete = null; S.aborted = '';
    S._once = {};
    S.hygList = { main: newHyg(), mid: newHyg(), fin: newHyg() };
    S.check = newCheck(); S.vein = newVein(); S.site = newSite(); S.insert = newInsert(); S.advance = newAdv(); S.flush = newFlush(); S.secure = newSecure(); S.assess = newAssess(); S.teach = newTeach(); S.record = newRecord();
    S.times = { start: hhmmNow(), insert: '', flush: '', secure: '' };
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
    if (!S.times.insert) S.times.insert = hhmmNow();
  }

  window.NS_PIVSIM = {
    version: VERSION,
    handles: function (id) {
      try {
        var sid = (id != null) ? id : (window.NS_APP_SIM && window.NS_APP_SIM.skillId ? window.NS_APP_SIM.skillId() : NaN);
        return Number(sid) === 30;
      } catch (eS) { return false; }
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
