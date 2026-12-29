/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.56.0 — 30번 말초정맥관(PIV) 삽입·유지관리 「2D 벡터 황금 엔진」(NS_PIVSIM) — 직접 조작형 전면 개편
   ─ 01~29번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 말초정맥 카테터(18~24G)·지혈대·CHG 소독솜·멸균 투명 드레싱·연장관/수액세트·NS 플러싱 주사기·반창고·방수 패드·손상성 폐기물함·청결 장갑·손소독제·간호기록지 + 함정: 유효기간 지난 카테터·부적절 게이지(26G)·비멸균 거즈, −2)
      → 2) 손위생 6단계 문지름 · [성함 확인] 핫스팟(개방형) · [입원팔찌]→팔목 대조 드래그 · [처방 확인]·[알레르기 확인]·[금기 팔 확인] 핫스팟 · 함정(이름만 부름·처방지만 −2)
      → 3) [비우세 팔]·[원위→근위]·[직선 정맥]·[설명·협조] 핫스팟 + [방수 패드]→팔 아래 드래그 · 함정(손목 정맥·금기 팔 −2) · 분기(주사 공포·고령 쇠약·소아 보호자·임신 30주, 오답 −2)
      → 4) [지혈대]→천자 부위 10~15cm 위 드래그 · [청결 장갑] 핫스팟 · CHG 소독 구역 문지름(data-scrub) · [자연 건조 대기] 1초 홀드 · 카테터 게이지 슬라이더(18~26G) · [유효·손상·주입] 핫스팟 · 함정(지혈대 2cm·입으로 불기 −2) · 분기(클로르헥시딘 알레르기, 오답 −2)
      → 5) [피부 고정] 핫스팟 · 천자 각도 슬라이더(0~45°·15~30°) · [혈액 역류 확인] 1초 홀드 · [각도 낮춰 전진] 핫스팟 · 함정(베벨 아래·90° 세게 −2) · 분기(빠른 수액 18G, 오답 −2)
      → 6) [카테터 전진]·[지혈대 해제]·[상부 압박] 핫스팟 · [스타일렛]→손상성 폐기물함 드래그 · 함정(함께 밀기·리캡핑 −2)
      → 7) [연장관 연결] 핫스팟 · [NS 주사기]→허브 드래그 · [맥동 플러싱] 1초 홀드 · [양압 잠금] 핫스팟 · 함정(억지 주입·공기만 −2) · 분기(침윤·혈관외유출, 오답 −2)
      → 8) [투명 드레싱]→삽입부 드래그 · [라벨]→드레싱 가장자리 드래그 · [J-loop 고정]·[삽입부 확인] 핫스팟 · 함정(거즈로 덮기·라벨 없이 −2)
      → 9) [삽입부 사정]·[징후 확인]·[개통성]·[보고·기록]·[교대 사정] 핫스팟 · 함정(발적도 정상·다음 교대에 −2) · 분기(정맥염, 오답 −2)
      → 10) [관찰 교육]·[수액 재확인]·[폐기물 분리] 핫스팟 · 점적수 슬라이더(0~80·42gtt/분) · 마무리 손위생 6단계 문지름 · 함정(일반 폐기물·손위생 없이 −2) · 분기(점적수 계산, 오답 −2)
      → 11) 간호기록지(삽입 시각·부위·게이지·시도 횟수·역류/개통성·고정/드레싱 상태·합병증 유무·대상자 반응·교육 내용·9체크·scrollTop 보존) → 성적표(다시 연습하기·확인·나가기)
   ─ 모든 선택자 .piv-root 하위 스코프 격리 · html[data-pivsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  var VERSION = '2.56.0';
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var HOLD_DUR = 1.0;                                                  /* 자연 건조 대기 · 혈액 역류 확인 · 맥동 플러싱 */
  var ANG_MIN = 0, ANG_MAX = 45, ANG_LO = 15, ANG_HI = 30;             /* 천자 각도(°) — 베벨 위로 15~30° */
  var GAUGE_MIN = 18, GAUGE_MAX = 26;                                  /* 카테터 게이지(18~26G) */
  var DRIP_MIN = 0, DRIP_MAX = 80, DRIP_TGT = 42, DRIP_TOL = 2;        /* 점적수(gtt/분) — 500mL/4h · 20gtt/mL ≈ 42 */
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
  /* 주사 공포·미주신경 반응 — STEP 3 정맥 선택 분기 (piv-anxious-refuse) */
  var ANXIOUS_OPTS = [
    ['anxiousok', '눕힌 자세·설명 후 시행', '눕힌 자세에서 절차를 설명한 뒤 시행하고, 어지럼·창백 시 즉시 중단해 다리를 올리고 상태를 사정한다'],
    ['stand', '서 있는 채로 바로 천자', '서 있는 채로 바로 찌른다 — 실신·낙상 위험 (−2)'],
    ['silent', '설명 없이 진행', '설명 없이 진행한다 — 공포·거부가 커짐 (−2)'],
    ['leave', '기절하면 그냥 둠', '기절하면 그냥 두고 나간다 — 상태 확인·다리 올리기 필요 (−2)']
  ];
  /* 고령·쇠약 환자 — STEP 3 분기 (piv-elderly-frail) */
  var ELDERLY_OPTS = [
    ['elderlyok', '전완 직선 정맥·24~22G 부드럽게', '전완의 곧고 탄력 있는 정맥을 확인해 24~22G로 부드럽게 천자하고 출혈 시 충분히 압박한다'],
    ['force', '손목 구부러진 정맥 힘껏', '손목의 구부러진 정맥을 힘껏 찌른다 — 손상·정맥염 위험 (−2)'],
    ['repeat', '같은 부위 여러 번 천자', '같은 부위를 여러 번 찌른다 — 혈종·손상 위험 (−2)'],
    ['tourn5', '지혈대 5분간 결찰', '지혈대를 5분간 조여 둔다 — 울혈·정맥 손상 위험 (−2)']
  ];
  /* 소아·말초정맥관 — STEP 3 분기 (piv-peds-iv) */
  var PEDS_OPTS = [
    ['pedsok', '보호자와 안정·짧은 설명·고정', '보호자와 함께 안정시키고 시행 전 절차를 짧게 설명하며 고정하여 무균적으로 삽입한다'],
    ['force', '강제로 누르고 빠르게', '강제로 누르고 빠르게 시행한다 — 손상·거부 위험이 큼 (−2)'],
    ['giveup', '울면 포기', '울면 포기한다 — 안정 후 시행해야 합니다 (−2)'],
    ['nofix', '고정 없이 삽입', '고정 없이 삽입한다 — 카테터 이탈·손상 위험 (−2)']
  ];
  /* 임신·수액 — STEP 3 분기 (piv-pregnant) */
  var PREGNANT_OPTS = [
    ['pregok', '측위·수액 종류/양/속도 확인', '측위(옆으로 누운 자세)로 하대정맥 압박을 피하고 수액 종류·양·속도와 호흡·부종·체중 변화를 확인한다'],
    ['supine', '앙와위로 눕혀 시행', '앙와위로 눕혀 하대정맥을 압박한 채 시행한다 — 측위로 하대정맥 압박 회피 (−2)'],
    ['fast', '처방 무관하게 빠르게', '처방과 무관하게 빠르게 수액을 준다 — 수액 과다·폐부종 위험 (−2)'],
    ['urine', '소변량은 보지 않음', '소변량은 보지 않는다 — 배설·부종 확인 필요 (−2)']
  ];
  /* 클로르헥시딘 알레르기 — STEP 4 소독 분기 (piv-chlorhexidine-allergy) */
  var CHG_OPTS = [
    ['chgok', '즉시 닦아내고 보고·대체 소독제', '즉시 소독제를 닦아내고 알레르기를 담당에게 보고한 뒤 대체 소독제(예: 70% 알코올·포비돈)와 부위를 확인받는다'],
    ['again', '같은 소독제로 다시 닦기', '같은 소독제로 다시 닦는다 — 알레르기 악화 (−2)'],
    ['rub', '문지르고 그대로 진행', '문지르고 그대로 진행한다 — 자극이 커짐 (−2)'],
    ['ignore', '보고 없이 넘어감', '보고 없이 넘어간다 — 알레르기 기록·보고 필요 (−2)']
  ];
  /* 빠른 수액·굵은 카테터 — STEP 5 천자 분기 (piv-er-rapid-fluid) */
  var RAPID_OPTS = [
    ['rapidok', '18G 굵은 카테터·큰 정맥', '빠른 수액에는 18G(또는 16G) 굵은 카테터로 큰 정맥에 삽입하고 수액 속도·활력징후를 확인한다'],
    ['g26', '26G 소아용 카테터 사용', '26G 소아용 카테터를 사용한다 — 속도가 충분하지 않음 (−2)'],
    ['nodress', '투명 드레싱 없이 고정', '투명 드레싱 없이 고정한다 — 감염·이탈 위험 (−2)'],
    ['waitbp', '혈압 오를 때까지 대기', '혈압이 오를 때까지 기다렸다가 수액을 시작한다 — 수액이 우선 (−2)']
  ];
  /* 침윤·혈관외유출 — STEP 7 플러싱 분기 (piv-infiltration) */
  var INFIL_OPTS = [
    ['infilok', '수액 중단·카테터 제거·부위 올림·보고', '즉시 수액을 멈추고 카테터를 제거한 뒤 부위를 올리고 담당에게 보고하며 누출 약물·해독제 여부를 확인한다'],
    ['continue', '수액 계속 주입', '수액을 계속 넣는다 — 조직 손상이 커짐 (−2)'],
    ['massage', '부위 주물러 마사지', '부위를 주물러 마사지한다 — 약물 확산·손상 위험 (−2)'],
    ['watch', '그냥 관찰', '그냥 관찰한다 — 보고·처치 필요 (−2)']
  ];
  /* 정맥염 — STEP 9 합병증 사정 분기 (piv-phlebitis) */
  var PHLEB_OPTS = [
    ['phlebok', '즉시 카테터 제거·보고·냉찜질', '정맥염을 의심해 즉시 카테터를 제거하고 담당에게 보고·기록하며 냉찜질을 적용한다'],
    ['coldonly', '그대로 두고 냉찜질만', '그대로 두고 냉찜질만 한다 — 카테터를 제거해야 함 (−2)'],
    ['faster', '수액을 더 빠르게', '수액을 더 빠르게 넣는다 — 손상을 키움 (−2)'],
    ['tapemore', '테이프를 더 감기', '테이프를 더 감는다 — 원인 카테터를 제거해야 함 (−2)']
  ];
  /* 점적수 계산 — STEP 10 교육·재확인 분기 (piv-flow-rate-calc) */
  var FLOW_OPTS = [
    ['flowok', '약 42gtt/분으로 조절', '약 42gtt/분(500×20÷240=41.7)으로 계산하고 유량계로 조절한다'],
    ['g21', '21gtt/분', '21gtt/분 — 시간 계산이 다릅니다(8시간일 때) (−2)'],
    ['g125', '125gtt/분', '125gtt/분 — 단위·시간 계산 오류 (−2)'],
    ['g10', '10gtt/분', '10gtt/분 — 너무 느립니다 (−2)']
  ];
  var RECORD_RESPS = [
    '삽입 부위 통증·부종·발적·냉감 없음을 확인하고 즉시 호출하도록 교육함 — 대상자 “알겠습니다”라고 함',
    '수액 종류·속도·연결 상태를 재확인하고 이상 없음',
    '마무리 손위생(6단계)을 시행하고 폐기물을 분리 정리함',
    '이상 반응 관찰 중 — 삽입부 사정·활력징후 재확인함'
  ];

  /* ── v2.56.0 직접 조작형 좌표(POS) ──────────────────────────────────────
     화면 좌표는 모두 무대(990×605) 기준 0~1 비율. 카드(.piv-icard)가 왼쪽 30%를 차지하므로
     모든 부유 요소(핫스팟·드래그 아이템)는 x ≥ 0.42에 둔다.
     핫스팟 박스는 가로 0.10·세로 0.164 비율이므로 중심 간격 ≥ 0.14(가로)·0.20(세로).
     분기 선택지 evA~evD 는 2×2 (0.42/0.64 × 0.56/0.89). */
  var POS = {
    /* 2/11 check */
    ckOpen: { x: 0.44, y: 0.10 }, ckRx: { x: 0.58, y: 0.10 }, ckAllergy: { x: 0.72, y: 0.10 }, ckContra: { x: 0.86, y: 0.10 },
    ckTrap1: { x: 0.44, y: 0.36 }, ckTrap2: { x: 0.58, y: 0.36 },
    bandItem: { x: 0.90, y: 0.36 }, wristZone: { x: 0.70, y: 0.60, rx: 0.085, ry: 0.11 },
    /* 3/11 vein */
    vArm: { x: 0.44, y: 0.10 }, vDistal: { x: 0.58, y: 0.10 }, vPalp: { x: 0.72, y: 0.10 }, vExplain: { x: 0.86, y: 0.10 },
    vTrap1: { x: 0.44, y: 0.36 }, vTrap2: { x: 0.58, y: 0.36 },
    padItem: { x: 0.90, y: 0.36 }, padZone: { x: 0.66, y: 0.58, rx: 0.11, ry: 0.105 },
    /* 4/11 site */
    sTrap1: { x: 0.44, y: 0.10 }, sTrap2: { x: 0.58, y: 0.10 }, sMain: { x: 0.44, y: 0.36 },
    tournItem: { x: 0.90, y: 0.36 }, tournZone: { x: 0.64, y: 0.20, rx: 0.085, ry: 0.075 },
    scrubZone: { x: 0.63, y: 0.50, rx: 0.075, ry: 0.095 },
    /* 5/11 insert */
    iTrap1: { x: 0.44, y: 0.10 }, iTrap2: { x: 0.58, y: 0.10 }, iMain: { x: 0.44, y: 0.36 },
    /* 6/11 advance */
    aTrap1: { x: 0.44, y: 0.10 }, aTrap2: { x: 0.58, y: 0.10 }, aMain: { x: 0.44, y: 0.36 },
    styletItem: { x: 0.90, y: 0.36 }, sharpsZone: { x: 0.68, y: 0.62, rx: 0.085, ry: 0.10 },
    /* 7/11 flush */
    fTrap1: { x: 0.44, y: 0.10 }, fTrap2: { x: 0.58, y: 0.10 }, fMain: { x: 0.44, y: 0.36 },
    nsItem: { x: 0.90, y: 0.36 }, hubZone: { x: 0.62, y: 0.42, rx: 0.08, ry: 0.095 },
    /* 8/11 secure */
    cTrap1: { x: 0.44, y: 0.10 }, cTrap2: { x: 0.58, y: 0.10 }, cMain: { x: 0.44, y: 0.36 },
    filmItem: { x: 0.90, y: 0.36 }, filmZone: { x: 0.62, y: 0.40, rx: 0.08, ry: 0.09 },
    labelItem: { x: 0.90, y: 0.36 }, labelZone: { x: 0.62, y: 0.56, rx: 0.08, ry: 0.085 },
    /* 9/11 assess */
    asTrap1: { x: 0.44, y: 0.10 }, asTrap2: { x: 0.58, y: 0.10 },
    asSite: { x: 0.44, y: 0.36 }, asSigns: { x: 0.58, y: 0.36 }, asPatent: { x: 0.72, y: 0.36 }, asReport: { x: 0.86, y: 0.36 },
    asPrevent: { x: 0.44, y: 0.62 },
    /* 10/11 teach */
    tTrap1: { x: 0.44, y: 0.10 }, tTrap2: { x: 0.58, y: 0.10 },
    tEdu: { x: 0.44, y: 0.36 }, tLine: { x: 0.58, y: 0.36 }, tWaste: { x: 0.72, y: 0.36 },
    /* 분기 선택지 2×2 */
    evA: { x: 0.42, y: 0.56 }, evB: { x: 0.64, y: 0.56 }, evC: { x: 0.42, y: 0.89 }, evD: { x: 0.64, y: 0.89 }
  };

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
      case 'idband': return '<svg viewBox="0 0 48 48"><rect x="8" y="17" width="32" height="14" rx="7" ' + f('#ffffff') + o + '/><rect x="13" y="21" width="20" height="6" rx="2" ' + f('#e6f6fb') + o + '/><path d="M17 24 h4 M24 24 h6" stroke="#2f79bf" stroke-width="2" stroke-linecap="round"/><circle cx="37" cy="24" r="2.6" ' + f('#bfe0f6') + o + '/></svg>';
      case 'stylet': return '<svg viewBox="0 0 48 48"><path d="M8 40 L34 14" stroke="' + OUT + '" stroke-width="3.2" stroke-linecap="round"/><path d="M34 14 L41 7" stroke="#9aa8b4" stroke-width="2.4" stroke-linecap="round"/><rect x="28" y="12" width="9" height="12" rx="2.5" ' + f('#ffd6e2') + o + ' transform="rotate(45 32 18)"/><circle cx="41" cy="7" r="2.2" ' + f('#ffd7dd') + o + '/></svg>';
      case 'label': return '<svg viewBox="0 0 48 48"><rect x="8" y="14" width="32" height="20" rx="3" ' + f('#ffffff') + o + '/><path d="M13 20 h22 M13 25 h14 M13 30 h9" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/><path d="M34 14 v-4 l4 4" fill="none" stroke="' + OUT + '" stroke-width="2.2" stroke-linejoin="round"/></svg>';
      case 'draftchk': return '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="17" ' + f('#dff5ec') + 'stroke="#128a68" stroke-width="3"/><path d="M15 24 l6 7 l12 -14" fill="none" stroke="#0d7a5c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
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
  function dragIcon(k) {
    if (k === 'band') return 'idband';
    if (k === 'pad') return 'pad';
    if (k === 'tourn') return 'tourniquet';
    if (k === 'stylet') return 'stylet';
    if (k === 'ns') return 'syringe';
    if (k === 'film') return 'dressing';
    if (k === 'label') return 'label';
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
     상태 · 세션 · 분기 판정
     ═══════════════════════════════════════════════════════════════ */
  var S = null, M = null;

  function parsePatient(rxText, boot) {
    var t = String(rxText || '');
    var p = { name: '김OO', sex: '여', age: 58, regNo: '20261229', birth: '1968-03-14', room: '내과 병실', dx: '탈수 — 말초정맥관(PIV) 삽입·유지관리', cc: '어지럽고 물을 잘 못 마셔서 수액을 맞아야 한대요.' };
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
    p.age = Number(p.age) || 0;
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
    if (S && S.site && S.site.gaugeSet) return S.site.gaugeVal + 'G';
    if (S && S.rapid) return '18G';
    if (S && S.peds) return '24G';
    if (S && S.elderly) return '24~22G';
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
  function newHygList() { return { main: newHyg(), mid: newHyg(), fin: newHyg() }; }
  /* v2.56.0 — 직접 조작형 단계 상태 */
  function newCheck() { return { openAsk: false, band: false, rx: false, allergy: false, contra: false, trapName: false, trapRx: false }; }
  function newVein() { return { arm: false, distal: false, palp: false, explain: false, pad: false, trapWrist: false, trapContra: false, ev: '', evOk: false }; }
  function newSite() { return { sub: 'tourn', tourn: false, glove: false, scrub: 0, dry: false, dryHold: 0, gaugeVal: 22, gaugeSet: false, gaugeOk: false, prime: false, trapClose: false, trapBlow: false, ev: '', evOk: false }; }
  function newInsert() { return { stretch: false, angleVal: 5, angleSet: false, angleOk: false, flashHold: 0, flash: false, lower: false, trapDown: false, trapDeep: false, ev: '', evOk: false }; }
  function newAdvance() { return { cath: false, tournOff: false, press: false, stylet: false, trapTogether: false, trapRecap: false }; }
  function newFlush() { return { conn: false, ns: false, flushHold: 0, pulse: false, lock: false, trapForce: false, trapAir: false, ev: '', evOk: false }; }
  function newSecure() { return { film: false, label: false, loop: false, check: false, trapGauze: false, trapNoLabel: false }; }
  function newAssess() { return { site: false, signs: false, patent: false, report: false, prevent: false, trapNormal: false, trapLater: false, ev: '', evOk: false }; }
  function newTeach() { return { edu: false, line: false, dripVal: 20, dripSet: false, dripOk: false, waste: false, trapReuse: false, trapNoSoap: false, ev: '', evOk: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }

  /* ── 목표값 판정 ── */
  function angleOkOf(v) { return v >= ANG_LO && v <= ANG_HI; }
  function gaugeOkOf(v) {
    if (S && S.rapid) return Number(v) === 18;
    if (S && S.peds) return Number(v) === 24;
    if (S && S.elderly) return Number(v) >= 22 && Number(v) <= 24;
    return Number(v) >= 20 && Number(v) <= 24;
  }
  function dripOkOf(v) { return Math.abs(Number(v) - DRIP_TGT) <= DRIP_TOL; }

  /* ── STEP 3 정맥 선택 분기: anxious / elderly / peds / pregnant ── */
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
  function veinCoreDone() { var v = S && S.vein; return !!(v && v.arm && v.distal && v.palp && v.explain && v.pad); }
  function veinEvRevealed() { return !!(S && veinEvType() && veinCoreDone()); }
  function veinEvTitle() {
    var k = veinEvType();
    if (k === 'anxious') return '환자: “주사 맞다가 기절한 적이 있어요” — 주사 공포·혈관미주신경 반응 병력이 있습니다!';
    if (k === 'elderly') return '팔이 얇고 멍이 많으며 혈관이 잘 보이지 않는 고령 환자입니다 — 취약 정맥에 맞는 선택이 필요합니다!';
    if (k === 'peds') return '학령기 소아가 바늘을 보고 울며 팔을 빼려 합니다 — 보호자와 함께 안정·고정이 필요합니다!';
    if (k === 'pregnant') return '임신 30주 산모입니다 — 앙와위는 하대정맥을 압박하니 체위와 수액 속도를 확인해야 합니다!';
    return '';
  }
  /* ── STEP 4 소독 분기: 클로르헥시딘 알레르기 ── */
  function siteEvType() { if (!S) return ''; if (S.chgAllergy) return 'chg'; return ''; }
  function siteEvOpts() { return siteEvType() === 'chg' ? CHG_OPTS : []; }
  function siteEvGood() { return 'chgok'; }
  function siteCoreDone() { var s = S && S.site; return !!(s && s.tourn && s.glove && s.dry && s.gaugeOk && s.prime); }
  function siteEvRevealed() { return !!(S && siteEvType() && siteCoreDone()); }
  function siteEvTitle() {
    if (siteEvType() === 'chg') return '소독 부위가 붉어지고 가렵습니다 — 클로르헥시딘 접촉 피부염(알레르기) 병력이 있습니다!';
    return '';
  }
  /* ── STEP 5 천자 분기: 빠른 수액 ── */
  function insertEvType() { if (!S) return ''; if (S.rapid) return 'rapid'; return ''; }
  function insertEvOpts() { return insertEvType() === 'rapid' ? RAPID_OPTS : []; }
  function insertEvGood() { return 'rapidok'; }
  function insertCoreDone() { var n = S && S.insert; return !!(n && n.stretch && n.angleOk && n.flash && n.lower); }
  function insertEvRevealed() { return !!(S && insertEvType() && insertCoreDone()); }
  function insertEvTitle() {
    if (insertEvType() === 'rapid') return '저혈량 의심·혈압 저하로 빠른 수액이 필요합니다 — 굵은 카테터 선택이 필요합니다!';
    return '';
  }
  /* ── STEP 7 플러싱 분기: 침윤·혈관외유출 ── */
  function flushEvType() { if (!S) return ''; if (S.infiltration) return 'infil'; return ''; }
  function flushEvOpts() { return flushEvType() === 'infil' ? INFIL_OPTS : []; }
  function flushEvGood() { return 'infilok'; }
  function flushCoreDone() { var f = S && S.flush; return !!(f && f.conn && f.ns && f.pulse && f.lock); }
  function flushEvRevealed() { return !!(S && flushEvType() && flushCoreDone()); }
  function flushEvTitle() {
    if (flushEvType() === 'infil') return '삽입 부위가 창백하고 부어오르며 차갑습니다 — 침윤·혈관외유출이 의심됩니다!';
    return '';
  }
  /* ── STEP 9 합병증 사정 분기: 정맥염 ── */
  function assessEvType() { if (!S) return ''; if (S.phlebitis) return 'phleb'; return ''; }
  function assessEvOpts() { return assessEvType() === 'phleb' ? PHLEB_OPTS : []; }
  function assessEvGood() { return 'phlebok'; }
  function assessCoreDone() { var a = S && S.assess; return !!(a && a.site && a.signs && a.patent && a.report && a.prevent); }
  function assessEvRevealed() { return !!(S && assessEvType() && assessCoreDone()); }
  function assessEvTitle() {
    if (assessEvType() === 'phleb') return '삽입 부위에 발적·온기·압통이 있고 정맥을 따라 빨갛게 번집니다 — 말초정맥관 3일째, 정맥염이 의심됩니다!';
    return '';
  }
  /* ── STEP 10 교육·재확인 분기: 점적수 계산 ── */
  function teachEvType() { if (!S) return ''; if (S.flowCalc) return 'flow'; return ''; }
  function teachEvOpts() { return teachEvType() === 'flow' ? FLOW_OPTS : []; }
  function teachEvGood() { return 'flowok'; }
  function teachCoreDone() { var t = S && S.teach; return !!(t && t.edu && t.line && t.dripOk && t.waste); }
  function teachEvRevealed() { return !!(S && teachEvType() && teachCoreDone()); }
  function teachEvTitle() {
    if (teachEvType() === 'flow') return '수액 500mL을 4시간 동안 20gtt/mL 세트로 주입합니다 — 분당 점적수는?';
    return '';
  }

  /* ── 단계 준비 완료 판정 ── */
  function checkReady() {
    var c = S.check;
    if (S.hygList.main.count < 1) return false;
    return !!(c.openAsk && c.band && c.rx && c.allergy && c.contra);
  }
  function veinReady() {
    if (!veinCoreDone()) return false;
    if (veinEvType() && !S.vein.evOk) return false;
    return true;
  }
  function siteReady() {
    if (!siteCoreDone()) return false;
    if (siteEvType() && !S.site.evOk) return false;
    return true;
  }
  function insertReady() {
    if (!insertCoreDone()) return false;
    if (insertEvType() && !S.insert.evOk) return false;
    return true;
  }
  function advanceReady() { var a = S.advance; return !!(a.cath && a.tournOff && a.press && a.stylet); }
  function flushReady() {
    if (!flushCoreDone()) return false;
    if (flushEvType() && !S.flush.evOk) return false;
    return true;
  }
  function secureReady() { var s = S.secure; return !!(s.film && s.label && s.loop && s.check); }
  function assessReady() {
    if (!assessCoreDone()) return false;
    if (assessEvType() && !S.assess.evOk) return false;
    return true;
  }
  function teachReady() {
    if (!teachCoreDone()) return false;
    if (teachEvType() && !S.teach.evOk) return false;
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
      hygList: newHygList(),
      check: newCheck(), vein: newVein(), site: newSite(), insert: newInsert(), advance: newAdvance(), flush: newFlush(), secure: newSecure(), assess: newAssess(), teach: newTeach(), record: newRecord(),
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
    var d = document.createElement('div'); d.className = 'piv-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.piv-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     v2.56.0 직접 조작 공통 헬퍼 (핫스팟 · 드롭존 · 드래그 아이템 · 슬라이더 · 문지름/홀드)
     ═══════════════════════════════════════════════════════════════ */
  function dhot(act, k, x, y, inner, cls, aria, hold) {
    var c2 = (cls || '') + (y > 0.68 ? ' lbl-top' : '');
    return '<button type="button" class="piv-dhot ' + c2 + '" data-act="' + act + '"' + (k ? ' data-k="' + k + '"' : '') + (hold ? ' data-hold="' + hold + '"' : '') + ' style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;"' + (aria ? ' aria-label="' + esc(aria) + '"' : '') + '>' + inner + '</button>';
  }
  function dzone(x, y, rx, ry, label, cls) {
    return '<div class="piv-dzone ' + (cls || '') + '" style="left:' + ((x - rx) * 100).toFixed(2) + '%;top:' + ((y - ry) * 100).toFixed(2) + '%;width:' + (rx * 200).toFixed(2) + '%;height:' + (ry * 200).toFixed(2) + '%;">' + (label ? '<span>' + label + '</span>' : '') + '</div>';
  }
  function ditem(attr, key, x, y, inner, lb, cls) {
    return '<button type="button" class="piv-ditem ' + (cls || '') + '" ' + attr + '="' + esc(key) + '" style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;">' +
      '<span class="di-ic">' + inner + '</span>' + (lb ? '<span class="di-lb">' + esc(lb) + '</span>' : '') + '</button>';
  }
  function dscrub(id, x, y, rx, ry, inner, cls) {
    return '<div class="piv-scrubzone ' + (cls || '') + '" id="piv-scrub-' + id + '" data-scrub="' + id + '" style="left:' + ((x - rx) * 100).toFixed(2) + '%;top:' + ((y - ry) * 100).toFixed(2) + '%;width:' + (rx * 200).toFixed(2) + '%;height:' + (ry * 200).toFixed(2) + '%;">' + (inner || '') + '</div>';
  }
  function inZone(x, y, z) { var dx = (x - z.x) / z.rx, dy = (y - z.y) / z.ry; return dx * dx + dy * dy <= 1.0; }
  function bubInner(icn, title, sub) { return '<span class="piv-bic">' + icn + '</span><span class="piv-blb"><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>'; }
  function placedMark(x, y, kind) { return '<div class="piv-signmark" style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;"><span class="piv-sign-ic">' + ic(kind) + '</span></div>'; }
  function pctBar(prog, need) { return Math.round(clamp((prog || 0) / (need || 1), 0, 1) * 100) + '%'; }
  /* 카드 슬라이더 (천자 각도 · 카테터 게이지 · 점적수) */
  function sliderHTML(id, min, max, val, aria) {
    var pct = clamp((val - min) / (max - min), 0, 1) * 100;
    return '<div class="piv-vslider"><div class="piv-vtrack" id="piv-' + id + 'track"><div class="piv-vfill" id="piv-' + id + 'fill" style="width:' + pct.toFixed(1) + '%;"></div>' +
      '<button type="button" class="piv-vknob" id="piv-' + id + 'knob" data-sl="' + id + '" style="left:' + pct.toFixed(1) + '%;" aria-label="' + esc(aria || id) + '"></button></div></div>';
  }
  /* 홀드 버튼 (자연 건조 대기 · 혈액 역류 확인 · 맥동 플러싱) */
  function holdBtnHTML(key, b, small, pct, idSuffix) {
    var suf = idSuffix || key;
    return '<button type="button" class="piv-holdbtn" data-hold="' + key + '" id="piv-hold-' + suf + '"><b>' + b + '</b><small>' + small + '</small><span class="hbar"><i id="piv-hold-' + suf + '-bar" style="width:' + Math.round(Math.max(0, Math.min(1, pct || 0)) * 100) + '%;"></i></span></button>';
  }
  /* 분기 선택지 핫스팟 4개 (evA~evD) */
  function evHotHTML(act, opts, good, cur, ok, posArr) {
    var h = '';
    opts.forEach(function (o, k) {
      var goodOne = o[0] === good, chosen = cur === o[0];
      var cls = 'piv-bub' + (goodOne ? '' : ' piv-bub-bad') + (chosen && ok ? ' on' : '') + (chosen && !ok ? ' bad' : '');
      h += dhot(act, o[0], posArr[k].x, posArr[k].y, bubInner(goodOne ? (ok ? '✓' : '💡') : '🚫', o[1], ''), cls, o[1] + ' — ' + o[2]);
    });
    return h;
  }
  function evPos() { return [POS.evA, POS.evB, POS.evC, POS.evD]; }
  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (일러스트 — assets/piv/*.webp + assets/iv/cart_scene.webp)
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
  function veinPrepScene() { return pivSceneImg('piv_vein_prep.webp'); }
  function insertScene() { return pivSceneImg('piv_insert.webp'); }
  function secureScene() { return pivSceneImg('piv_secure.webp'); }
  function suppliesScene() { return pivSceneImg('piv_supplies.webp'); }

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
          '<div class="piv-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="piv-traytitle">필요한 물품</span></b><small id="piv-traysub">눌러서 선택하거나 무대로 끌어다 놓으세요</small></div>' +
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
     페인트 (HUD · 단계바 · 안내 · 씬 · 오버레이 · CTA)
     ═══════════════════════════════════════════════════════════════ */
  function paintAll() {
    paintHud(); paintStepbar(); paintInst(); paintTray(); layoutFrame(); paintScene(); paintOverlay(); paintCta(); syncModals();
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
      rc.innerHTML = '처방 · <i class="tp tp-tab">수액</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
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
      return '처방을 확인하고 필요 물품 ' + okN + '개를 눌러 카트에 담으세요 — 유효기간 지난 카테터·부적절 게이지(26G)·비멸균 거즈는 함정 −2!';
    }
    if (step === 'check') {
      var c = S.check;
      if (S.hygList.main.count < 1) return '먼저 손위생을 수행하세요 — 상단 [물과 비누] 또는 [손소독제]를 누르고 파란 원 안을 6단계 문지르기.';
      if (!c.openAsk) return '[성함 확인] 핫스팟을 눌러 개방형으로 “성함이 어떻게 되세요?”라고 묻고 입원팔찌와 대조하세요.';
      if (!c.band) return '[입원팔찌] 아이템을 팔목(점선)으로 끌어다 이름·등록번호를 대조하세요.';
      if (!c.rx) return '[처방 확인] 핫스팟을 눌러 처방(수액 종류·속도)·목적을 확인하고 절차를 설명하세요.';
      if (!c.allergy) return '[알레르기 확인] 핫스팟 — 라텍스·CHG·테이프 알레르기와 항응고제 복용 여부를 확인하세요.';
      if (!c.contra) return '[금기 팔 확인] 핫스팟 — 유방절제술·동정맥루·마비 사지(금기 팔)가 있는지 확인하세요.';
      return '대상자 확인(개방형+팔찌)·처방·알레르기·금기 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'vein') {
      var v = S.vein;
      if (!v.arm) return '[비우세 팔] 핫스팟을 눌러 비우세 팔(오른손잡이는 왼팔)을 선택하세요 — 유방절제·동정맥루·마비 사지 제외.';
      if (!v.distal) return '[원위→근위] 핫스팟 — 손등·전완 하부에서 근위부 순으로 선택하고 관절·판막을 피하세요.';
      if (!v.palp) return '[직선 정맥] 핫스팟 — 직선이고 탄력 있는 정맥을 촉진으로 확인해 선택하세요.';
      if (!v.explain) return '[설명·협조] 핫스팟 — 삽입 목적·절차를 설명하고 협조를 구하세요.';
      if (!v.pad) return '[방수 패드] 아이템을 팔 아래(점선)로 끌어다 깔고 편안한 체위를 만드세요.';
      if (veinEvType() && veinEvRevealed() && !v.evOk) return '⚠ ' + esc(veinEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      return '정맥 선택·체위·방수 패드 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'site') {
      var s = S.site;
      if (s.sub === 'tourn') return '[지혈대] 아이템을 천자 부위 10~15cm 위(점선)로 끌어다 결찰하세요 (1~2분 초과 금지).';
      if (s.sub === 'glove') return '[청결 장갑] 핫스팟을 눌러 청결 장갑을 착용하고 정맥을 다시 촉진하세요.';
      if (s.sub === 'scrub') { var scd = Math.round(clamp((s.scrub || 0) / 0.25, 0, 1) * 100); return '무대의 소독 부위(초록 점선) 안을 손가락으로 중심→바깥 나선형으로 문질러 소독하세요 — 문지르기 ' + scd + '%.'; }
      if (s.sub === 'dry') return '카드의 [자연 건조 대기] 버튼을 1초 이상 꾹 눌러 소독제를 완전히 건조하세요 (입으로 불기·손 부채질 금지).';
      if (s.sub === 'gauge') return '슬라이더를 움직여 카테터 게이지를 맞추세요 — 성인 20~24G · 빠른 수액 18G · 소아 24G (현재 ' + s.gaugeVal + 'G).';
      if (s.sub === 'prime') return '[유효·손상·주입] 핫스팟 — 카테터 유효기간·손상 여부를 확인하고 생리식염수로 priming하세요.';
      if (siteEvType() && siteEvRevealed() && !s.evOk) return '⚠ ' + esc(siteEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      return '지혈대·장갑·소독·건조·게이지·priming 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'insert') {
      var n = S.insert;
      if (!n.stretch) return '[피부 고정] 핫스팟 — 비우세 손으로 피부를 아래로 당겨 정맥을 고정하세요.';
      if (!n.angleOk) return '슬라이더를 움직여 천자 각도를 맞추세요 — 베벨 위로 15~30° (현재 ' + n.angleVal + '°).';
      if (!n.flash) return '카드의 [혈액 역류 확인] 버튼을 1초 이상 꾹 눌러 역류(flashback)를 확인하세요.';
      if (!n.lower) return '[각도 낮춰 전진] 핫스팟 — 각도를 낮추고 2~3mm 전진하세요 (관통 주의).';
      if (insertEvType() && insertEvRevealed() && !n.evOk) return '⚠ ' + esc(insertEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      return '정맥 고정·15~30° 천자·역류 확인·2~3mm 전진 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'advance') {
      var a = S.advance;
      if (!a.cath) return '[카테터 전진] 핫스팟 — 바늘(스타일렛)을 고정한 채 카테터 외관만 혈관 내로 전진시키세요.';
      if (!a.tournOff) return '[지혈대 해제] 핫스팟 — 지혈대를 풉니다 (플러싱·수액 연결 전 반드시).';
      if (!a.press) return '[상부 압박] 핫스팟 — 카테터 끝 위 정맥을 손가락으로 압박하세요.';
      if (!a.stylet) return '[스타일렛] 아이템을 손상성 폐기물함(점선)으로 끌어다 즉시 직폐기하세요 (리캡핑 금지).';
      return '카테터 전진·지혈대 해제·스타일렛 직폐기 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'flush') {
      var f = S.flush;
      if (!f.conn) return '[연장관 연결] 핫스팟 — 연장관·헤파린캡을 무균적으로 연결하세요.';
      if (!f.ns) return '[NS 주사기] 아이템을 허브(점선)로 끌어다 0.9% 생리식염수 10mL 프리필드 주사기를 연결하세요.';
      if (!f.pulse) return '카드의 [맥동 플러싱] 버튼을 1초 이상 꾹 눌러 부드럽게 맥동 플러싱하세요 (저항 시 억지 주입 금지).';
      if (!f.lock) return '[양압 잠금] 핫스팟 — 양압을 유지하며 클램프·헤파린캡을 잠그고 누출이 없는지 확인하세요.';
      if (flushEvType() && flushEvRevealed() && !f.evOk) return '⚠ ' + esc(flushEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      return '연장관·헤파린캡·맥동 플러싱·양압 잠금 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'secure') {
      var sc2 = S.secure;
      if (!sc2.film) return '[투명 드레싱] 아이템을 삽입부(점선)로 끌어다 멸균 투명 필름 드레싱을 붙이세요 (삽입부 육안 확인 가능).';
      if (!sc2.label) return '[라벨] 아이템을 드레싱 가장자리(점선)로 끌어다 날짜·시각·게이지·시술자 이니셜을 붙이세요 (본명 금지).';
      if (!sc2.loop) return '[J-loop 고정] 핫스팟 — 연장관을 J-loop로 부드럽게 말아 테이프로 고정하세요.';
      if (!sc2.check) return '[삽입부 확인] 핫스팟 — 드레싱·고정 상태와 삽입부(발적·부종·누출 없음)를 확인하세요.';
      return '투명 드레싱·라벨·J-loop 고정·삽입부 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'assess') {
      var as = S.assess, am = [];
      if (!as.site) am.push('삽입부 사정'); if (!as.signs) am.push('징후 확인'); if (!as.patent) am.push('개통성 확인'); if (!as.report) am.push('보고·기록'); if (!as.prevent) am.push('교대 사정·예방');
      if (am.length) return '무대의 핫스팟을 눌러 합병증을 사정하세요 — ' + am.join(' · ') + '.';
      if (assessEvType() && assessEvRevealed() && !as.evOk) return '⚠ ' + esc(assessEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      return '합병증 사정·대응 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'teach') {
      var te = S.teach, tm = [];
      if (!te.edu) tm.push('관찰 교육'); if (!te.line) tm.push('수액 재확인'); if (!te.waste) tm.push('폐기물 분리');
      if (tm.length) return '무대의 핫스팟을 눌러 확인하세요 — ' + tm.join(' · ') + '.';
      if (te.line && !te.dripOk) return '슬라이더로 점적수를 맞추세요 — 500mL/4시간·20gtt/mL ≈ 42gtt/분 (현재 ' + te.dripVal + 'gtt/분).';
      if (teachEvType() && teachEvRevealed() && !te.evOk) return '⚠ ' + esc(teachEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      if (S.hygList.fin.count < 1) return '마무리 손위생을 수행하세요 — 카드의 [마무리 손위생 →] (물과 비누 6단계 문지름).';
      return '교육·재확인·폐기물 분리·마무리 손위생 완료 — [간호 완료 →]를 누르세요.';
    }
    if (step === 'recordstep') return '말초정맥관(PIV) 간호기록지에 삽입 시각·부위·게이지·시도 횟수·역류/개통성·고정/드레싱 상태·합병증 유무·대상자 반응·교육 내용을 기록하세요.';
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
  function instRefresh() {
    if (!M || !S || S.complete) return;
    M.refs.instTx.innerHTML = curInstruction();
  }
  function sceneForStep() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep') return cartScene();
    if (id === 'check' || id === 'vein' || id === 'site') return veinPrepScene();
    if (id === 'insert' || id === 'advance' || id === 'flush') return insertScene();
    if (id === 'secure' || id === 'assess' || id === 'teach') return secureScene();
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
      h += '<div class="piv-card piv-rxcard" id="piv-rxcard">' +
        '<div class="t">📋 처방 · <span class="piv-rxtp">말초정맥관(PIV)</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(sexTxt()) + ' · ' + S.patient.age + '세) · ' + esc(S.patient.room) + ' · ' + esc(S.patient.dx) + '</div>' +
        '<div class="rxsub rxneed">말초정맥 카테터(18~24G)·지혈대·CHG 소독솜·투명 필름 드레싱·연장관/수액세트·NS 플러싱 주사기·반창고·방수 패드·손상성 폐기물함·청결 장갑·손소독제·간호기록지 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="piv-chip piv-countchip">🧺 담은 물품 <b id="piv-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[PREP_SLOTS.length - 1];
        h += '<div class="piv-slot sm" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.short || it.name) + '</b></div>';
      });
    } else if (id === 'check') h += overlayCheck();
    else if (id === 'vein') h += overlayVein();
    else if (id === 'site') h += overlaySite();
    else if (id === 'insert') h += overlayInsert();
    else if (id === 'advance') h += overlayAdvance();
    else if (id === 'flush') h += overlayFlush();
    else if (id === 'secure') h += overlaySecure();
    else if (id === 'assess') h += overlayAssess();
    else if (id === 'teach') h += overlayTeach();
    else if (id === 'recordstep') h += recordStepCardHTML();
    M.refs.ov.innerHTML = h;
  }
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="piv-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function paintCta() {
    if (!M) return;
    var i = curStepIdx(), id = STEPS[i].id, h = '';
    if (S.complete) {
      h = '<button type="button" class="piv-cta sub" data-act="piv-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      h = '<button type="button" class="piv-cta" data-act="piv-prep-done"' + (S.prep.sel.length >= okN ? '' : ' disabled') + '>준비 완료 →</button>';
    } else if (id === 'check') {
      h = '<button type="button" class="piv-cta' + (checkReady() ? '' : ' alt') + '" data-act="piv-check-done"' + (S.hygList.main.count > 0 ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'vein') h = '<button type="button" class="piv-cta' + (veinReady() ? '' : ' alt') + '" data-act="piv-vein-done">확인 완료 →</button>';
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

  /* ── 2/11 손위생·대상자 확인(개방형+팔찌)·처방·알레르기·금기 확인 ── */
  function overlayCheck() {
    var c = S.check, p = S.patient, h = '';
    var hy = S.hygList.main.count > 0;
    var st = (hy ? '✓' : '○') + '손위생 ' + (c.openAsk ? '✓' : '○') + '성함 ' + (c.band ? '✓' : '○') + '팔찌대조 ' + (c.rx ? '✓' : '○') + '처방 ' + (c.allergy ? '✓' : '○') + '알레르기 ' + (c.contra ? '✓' : '○') + '금기팔';
    h += '<div class="piv-card piv-icard" id="piv-ckcard">' +
      '<div class="t">🩺 손위생·대상자 확인(개방형+팔찌)·처방·알레르기·금기 확인</div>' +
      '<div class="piv-vitsub"><b>' + esc(p.name) + '</b> (' + esc(sexTxt()) + ' · ' + p.age + '세) · ' + esc(p.regNo) + ' · ' + esc(p.room) + ' · ' + esc(p.dx) + '</div>' +
      '<div class="piv-vitsub">환자: <b>' + esc(p.cc) + '</b></div>' +
      '<div class="piv-vitsub">처방: <b>' + esc(rxSummary()) + '</b></div>' +
      '<div class="piv-vitsub">손위생(6단계) → <b>개방형 성함 확인</b> + <b>입원팔찌 대조</b> → 처방 확인·설명 → 알레르기(라텍스·CHG·테이프)·항응고제 → 금기 팔(유방절제·동정맥루·마비) 확인.</div>' +
      '<div class="piv-brph' + (checkReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="piv-note">손위생 6단계 → <b>개방형</b>으로 “성함이 어떻게 되세요?”라고 묻고 입원팔찌의 이름·등록번호와 대조 → 처방지와 대조해 처방(수액 종류·속도)·목적 확인·절차 설명 → 라텍스·클로르헥시딘·테이프 알레르기·항응고제 확인 → 유방절제술·동정맥루(투석 루프)·마비 사지 확인. 이름만 부르거나 처방지만 보고 넘어가면 함정 −2!</div></div>';
    if (!hy) return h;
    if (!c.openAsk) h += dhot('piv-ck', 'openAsk', POS.ckOpen.x, POS.ckOpen.y, bubInner('🙋', '성함 확인', '개방형 질문'), 'piv-bub', '개방형으로 성함을 묻기');
    else h += placedMark(POS.ckOpen.x, POS.ckOpen.y, 'draftchk');
    if (!c.band) {
      h += dzone(POS.wristZone.x, POS.wristZone.y, POS.wristZone.rx, POS.wristZone.ry, '팔목 대조', 'piv-zone-band');
      h += ditem('data-drag', 'band', POS.bandItem.x, POS.bandItem.y, ic('idband'), '입원팔찌', 'piv-di-band');
    } else h += placedMark(POS.wristZone.x, POS.wristZone.y, 'idband');
    if (!c.rx) h += dhot('piv-ck', 'rx', POS.ckRx.x, POS.ckRx.y, bubInner('📋', '처방 확인', '처방·목적 대조'), 'piv-bub', '처방과 목적을 확인하고 설명');
    else h += placedMark(POS.ckRx.x, POS.ckRx.y, 'record');
    if (!c.allergy) h += dhot('piv-ck', 'allergy', POS.ckAllergy.x, POS.ckAllergy.y, bubInner('⚠', '알레르기 확인', '라텍스·CHG·항응고제'), 'piv-bub', '알레르기와 항응고제 복용 확인');
    else h += placedMark(POS.ckAllergy.x, POS.ckAllergy.y, 'draftchk');
    if (!c.contra) h += dhot('piv-ck', 'contra', POS.ckContra.x, POS.ckContra.y, bubInner('🚫', '금기 팔 확인', '유방절제·동정맥루'), 'piv-bub', '금기 팔(유방절제·동정맥루·마비) 확인');
    else h += placedMark(POS.ckContra.x, POS.ckContra.y, 'draftchk');
    h += dhot('piv-ck-trap', 'nameonly', POS.ckTrap1.x, POS.ckTrap1.y, bubInner('🚫', '이름만 부름', '개방형 아님 −2'), 'piv-bub piv-bub-bad' + (c.trapName ? ' bad' : ''), '이름만 불러 확인 — 함정');
    h += dhot('piv-ck-trap', 'rxonly', POS.ckTrap2.x, POS.ckTrap2.y, bubInner('🚫', '처방지만', '대상자 확인 누락 −2'), 'piv-bub piv-bub-bad' + (c.trapRx ? ' bad' : ''), '처방지만 보고 진행 — 함정');
    return h;
  }

  /* ── 3/11 정맥 선택·체위·방수 패드 ── */
  function overlayVein() {
    var v = S.vein, h = '';
    var st = (v.arm ? '✓' : '○') + '비우세팔 ' + (v.distal ? '✓' : '○') + '원위→근위 ' + (v.palp ? '✓' : '○') + '직선정맥 ' + (v.explain ? '✓' : '○') + '설명 ' + (v.pad ? '✓' : '○') + '패드' + (veinEvType() ? ' ' + (v.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="piv-card piv-icard" id="piv-vncard">' +
      '<div class="t">🩸 적절한 정맥 선택 — 비우세 팔 · 원위→근위 · 관절 회피</div>' +
      '<div class="piv-vitsub">무대의 <b>핫스팟 4개</b>(비우세 팔·원위→근위·직선 정맥·설명)를 누르고, <b>[방수 패드]</b> 아이템을 팔 아래(점선)로 끌어다 놓으세요.</div>';
    if (veinEvType() && veinEvRevealed()) {
      h += '<div class="piv-vitsub piv-warnline"><b>⚠ ' + esc(veinEvTitle()) + '</b></div>';
    }
    h += '<div class="piv-brph' + (veinReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="piv-note">비우세 팔(오른손잡이는 왼팔) · 유방절제술·동정맥루·마비 사지 회피 · 원위부(손등·전완 하부)→근위부 순 · 관절·판막·구불구불 회피 · 곧고 탄력 있는 정맥 촉진 · 편안한 체위·방수 패드 · 목적·절차 설명. 소아는 보호자와 안정·고정, 임신부는 측위, 고령은 24~22G로 부드럽게.</div></div>';
    if (veinEvRevealed()) {
      h += placedMark(POS.vArm.x, POS.vArm.y, 'draftchk');
      h += placedMark(POS.vDistal.x, POS.vDistal.y, 'draftchk');
      h += placedMark(POS.vPalp.x, POS.vPalp.y, 'draftchk');
      h += placedMark(POS.vExplain.x, POS.vExplain.y, 'draftchk');
      h += placedMark(POS.padZone.x, POS.padZone.y, 'pad');
      if (!v.evOk) h += evHotHTML('piv-vein-ev', veinEvOpts(), veinEvGood(), v.ev, v.evOk, evPos());
      return h;
    }
    if (!v.arm) h += dhot('piv-vein', 'arm', POS.vArm.x, POS.vArm.y, bubInner('💪', '비우세 팔', '오른손잡이=왼팔'), 'piv-bub', '비우세 팔 선택');
    else h += placedMark(POS.vArm.x, POS.vArm.y, 'draftchk');
    if (!v.distal) h += dhot('piv-vein', 'distal', POS.vDistal.x, POS.vDistal.y, bubInner('⬅', '원위→근위', '손등·전완부터'), 'piv-bub', '원위부에서 근위부 순으로 선택');
    else h += placedMark(POS.vDistal.x, POS.vDistal.y, 'draftchk');
    if (!v.palp) h += dhot('piv-vein', 'palp', POS.vPalp.x, POS.vPalp.y, bubInner('☝', '직선 정맥', '곧고 탄력 있는 정맥'), 'piv-bub', '직선이고 탄력 있는 정맥 촉진');
    else h += placedMark(POS.vPalp.x, POS.vPalp.y, 'draftchk');
    if (!v.explain) h += dhot('piv-vein', 'explain', POS.vExplain.x, POS.vExplain.y, bubInner('💬', '설명·협조', '목적·절차 설명'), 'piv-bub', '목적·절차 설명하고 협조 구하기');
    else h += placedMark(POS.vExplain.x, POS.vExplain.y, 'draftchk');
    if (!v.pad) {
      h += dzone(POS.padZone.x, POS.padZone.y, POS.padZone.rx, POS.padZone.ry, '팔 아래·패드', 'piv-zone-pad');
      h += ditem('data-drag', 'pad', POS.padItem.x, POS.padItem.y, ic('pad'), '방수 패드', 'piv-di-pad');
    } else h += placedMark(POS.padZone.x, POS.padZone.y, 'pad');
    h += dhot('piv-vein-trap', 'wrist', POS.vTrap1.x, POS.vTrap1.y, bubInner('🚫', '손목 정맥', '구불구불·관절 −2'), 'piv-bub piv-bub-bad' + (v.trapWrist ? ' bad' : ''), '손목 관절 부위 정맥 선택 — 함정');
    h += dhot('piv-vein-trap', 'contra', POS.vTrap2.x, POS.vTrap2.y, bubInner('🚫', '금기 팔', '유방절제·동정맥루 −2'), 'piv-bub piv-bub-bad' + (v.trapContra ? ' bad' : ''), '유방절제·동정맥루 팔 정맥 선택 — 함정');
    return h;
  }

  /* ── 4/11 지혈대·청결 장갑·소독·완전 건조·게이지·priming ── */
  function overlaySite() {
    var s = S.site, h = '';
    var st = (s.tourn ? '✓' : '○') + '지혈대 ' + (s.glove ? '✓' : '○') + '장갑 ' + (s.dry ? '✓' : '○') + '건조 ' + (s.gaugeOk ? '✓' : '○') + '게이지 ' + (s.prime ? '✓' : '○') + 'priming' + (siteEvType() ? ' ' + (s.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="piv-card piv-icard" id="piv-stcard">' +
      '<div class="t">🧴 지혈대(10~15cm 위)·청결 장갑·소독·완전 건조·게이지·priming</div>' +
      '<div class="piv-wdisp"><small>게이지</small><b id="piv-stval">' + (s.gaugeOk ? s.gaugeVal + 'G' : '—') + '</b><span>카테터 게이지' + (S.rapid ? ' · 빠른 수액 18G' : S.peds ? ' · 소아 24G' : S.elderly ? ' · 고령 22~24G' : ' · 20~24G') + '</span></div>';
    if (s.sub === 'tourn') h += '<div class="piv-vitsub">[지혈대] 아이템을 천자 부위 <b>10~15cm 위</b>(점선)로 끌어다 결찰하세요 — 1~2분 초과 금지.</div>';
    else if (s.sub === 'glove') h += '<div class="piv-vitsub">지혈대 결찰 ✓ — 무대의 <b>[청결 장갑]</b> 핫스팟을 눌러 청결 장갑을 착용하고 정맥을 다시 촉진하세요.</div>';
    else if (s.sub === 'scrub') { var pcd = Math.round(clamp((s.scrub || 0) / 0.25, 0, 1) * 100); h += '<div class="piv-vitsub">무대의 소독 부위(초록 점선) 안을 손가락으로 <b>중심→바깥 나선형</b>으로 문질러 소독하세요 — 30초 이상 · 문지르기 <b>' + pcd + '%</b>.</div>'; }
    else if (s.sub === 'dry') h += holdBtnHTML('dry', '자연 건조 대기', '입으로 불기·손 부채질 금지 — 꾹 누르기', s.dryHold / HOLD_DUR, 'dry');
    else if (s.sub === 'gauge') h += sliderHTML('gauge', GAUGE_MIN, GAUGE_MAX, s.gaugeVal, '카테터 게이지 슬라이더') +
      '<div class="piv-vticks"><span>18G</span><span>20G</span><span>24G</span><span>26G</span></div>' +
      '<div class="piv-vitsub">슬라이더로 <b>카테터 게이지</b>를 맞추세요 — 성인 20~24G · 빠른 수액 18G · 소아 24G · 현재 <b id="piv-gaugecur">' + s.gaugeVal + 'G</b>.</div>';
    else if (s.sub === 'prime') h += '<div class="piv-vitsub">게이지 <b>' + s.gaugeVal + 'G</b> ✓ — 무대의 <b>[유효·손상·주입]</b> 핫스팟을 눌러 유효기간·손상 확인 후 0.9% 생리식염수로 priming하세요.</div>';
    else h += '<div class="piv-vitsub">지혈대·청결 장갑·소독·완전 건조·게이지·priming 완료.</div>';
    if (siteEvType() && siteEvRevealed()) {
      h += '<div class="piv-vitsub piv-warnline"><b>⚠ ' + esc(siteEvTitle()) + '</b></div>';
    }
    h += '<div class="piv-brph' + (siteReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="piv-note">천자 부위 <b>10~15cm 위</b> 지혈대(1~2분 초과 금지) · 청결 장갑 착용·정맥 재촉진 · 클로르헥시딘을 천자점에 대고 <b>중심→바깥 나선형·격자</b>로 넓게 30초 이상 소독 · <b>완전 자연 건조</b>(입으로 불기·부채질 금지) · 카테터 게이지(18~24G)·유효기간·손상 확인 · 0.9% 생리식염수 priming.</div></div>';
    if (siteEvRevealed()) {
      h += placedMark(POS.tournZone.x, POS.tournZone.y, 'tourniquet');
      h += placedMark(POS.scrubZone.x, POS.scrubZone.y, 'swab');
      h += placedMark(POS.sMain.x, POS.sMain.y, 'draftchk');
      if (!s.evOk) h += evHotHTML('piv-site-ev', siteEvOpts(), siteEvGood(), s.ev, s.evOk, evPos());
      return h;
    }
    h += dhot('piv-site-trap', 'close', POS.sTrap1.x, POS.sTrap1.y, bubInner('🚫', '지혈대 2cm', '바로 위 2cm −2'), 'piv-bub piv-bub-bad' + (s.trapClose ? ' bad' : ''), '지혈대를 천자 부위 2cm 위에 — 함정');
    h += dhot('piv-site-trap', 'blow', POS.sTrap2.x, POS.sTrap2.y, bubInner('🚫', '입으로 불기', '자연 건조 아님 −2'), 'piv-bub piv-bub-bad' + (s.trapBlow ? ' bad' : ''), '입으로 불어 건조 — 함정');
    if (s.sub === 'tourn') {
      h += dzone(POS.tournZone.x, POS.tournZone.y, POS.tournZone.rx, POS.tournZone.ry, '10~15cm 위', 'piv-zone-tourn');
      h += ditem('data-drag', 'tourn', POS.tournItem.x, POS.tournItem.y, ic('tourniquet'), '지혈대', 'piv-di-tourn');
    } else h += placedMark(POS.tournZone.x, POS.tournZone.y, 'tourniquet');
    if (s.sub === 'glove') h += dhot('piv-site', 'glove', POS.sMain.x, POS.sMain.y, bubInner('🧤', '청결 장갑', '장갑 착용·재촉진'), 'piv-bub', '청결 장갑 착용하고 정맥 다시 촉진');
    else if (s.sub === 'scrub') {
      var sp = Math.round(clamp((s.scrub || 0) / 0.25, 0, 1) * 100);
      h += dscrub('chg', POS.scrubZone.x, POS.scrubZone.y, POS.scrubZone.rx, POS.scrubZone.ry, '<span id="piv-rubspan-chg">CHG 소독 문지르기 ' + sp + '%</span>', 'piv-zone-chg');
    } else if (s.sub === 'prime') h += dhot('piv-site', 'prime', POS.sMain.x, POS.sMain.y, bubInner('💧', '유효·손상·주입', '유효기간·priming'), 'piv-bub', '유효기간·손상 확인 후 생리식염수 priming');
    else h += placedMark(POS.sMain.x, POS.sMain.y, 'draftchk');
    return h;
  }

  /* ── 5/11 정맥 고정·15~30° 천자·혈액 역류·2~3mm 전진 ── */
  function overlayInsert() {
    var n = S.insert, h = '';
    var st = (n.stretch ? '✓' : '○') + '피부고정 ' + (n.angleOk ? '✓' : '○') + '각도 ' + (n.flash ? '✓' : '○') + '역류 ' + (n.lower ? '✓' : '○') + '전진' + (insertEvType() ? ' ' + (n.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="piv-card piv-icard" id="piv-incard">' +
      '<div class="t">💉 정맥 고정·베벨 위로 15~30° 천자 → 혈액 역류 → 2~3mm 전진</div>' +
      '<div class="piv-wdisp"><small>각도</small><b id="piv-inval">' + (n.angleOk ? n.angleVal + '°' : '—') + '</b><span>베벨 위로 15~30° · 관통 주의</span></div>';
    if (!n.stretch) h += '<div class="piv-vitsub">무대의 <b>[피부 고정]</b> 핫스팟을 눌러 비우세 손으로 피부를 아래로 당겨 정맥을 고정하세요.</div>';
    else if (!n.angleOk) h += sliderHTML('angle', ANG_MIN, ANG_MAX, n.angleVal, '천자 각도 슬라이더') +
      '<div class="piv-vticks"><span>0°</span><span>15°</span><span>30°</span><span>45°</span></div>' +
      '<div class="piv-vitsub">슬라이더로 <b>천자 각도</b>를 맞추세요 — 베벨을 위로 하고 15~30° · 현재 <b id="piv-anglecur">' + n.angleVal + '°</b>.</div>';
    else if (!n.flash) h += holdBtnHTML('flash', '혈액 역류 확인', '꾹 눌러 역류(flashback) 확인', n.flashHold / HOLD_DUR, 'flash');
    else if (!n.lower) h += '<div class="piv-vitsub">혈액 역류 ✓ — 무대의 <b>[각도 낮춰 전진]</b> 핫스팟을 눌러 각도를 낮추고 2~3mm 전진하세요.</div>';
    else h += '<div class="piv-vitsub">정맥 고정·천자(' + n.angleVal + '°)·역류 확인·2~3mm 전진 완료 — 카테터 priming 유지.</div>';
    if (insertEvType() && insertEvRevealed()) {
      h += '<div class="piv-vitsub piv-warnline"><b>⚠ ' + esc(insertEvTitle()) + '</b></div>';
    }
    h += '<div class="piv-brph' + (insertReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="piv-note">비우세 손으로 피부를 아래로 당겨 정맥 고정 · 베벨(사면)을 <b>위로</b> 향하게 하고 <b>15~30°</b>로 천자 · 카테터 허브에 <b>혈액 역류(flashback)</b> 확인 · 각도를 낮춰 <b>2~3mm</b> 더 전진(관통 주의) · 90°로 세게 찌르거나 베벨을 아래로 향하면 함정 −2!</div></div>';
    if (insertEvRevealed()) {
      h += placedMark(POS.iMain.x, POS.iMain.y, 'catheter');
      if (!n.evOk) h += evHotHTML('piv-insert-ev', insertEvOpts(), insertEvGood(), n.ev, n.evOk, evPos());
      return h;
    }
    h += dhot('piv-insert-trap', 'down', POS.iTrap1.x, POS.iTrap1.y, bubInner('🚫', '베벨 아래', '5° 얕게 긁듯 −2'), 'piv-bub piv-bub-bad' + (n.trapDown ? ' bad' : ''), '베벨 아래로 얕게 천자 — 함정');
    h += dhot('piv-insert-trap', 'deep', POS.iTrap2.x, POS.iTrap2.y, bubInner('🚫', '90° 세게', '정맥 관통·손상 −2'), 'piv-bub piv-bub-bad' + (n.trapDeep ? ' bad' : ''), '90°로 세게 천자 — 함정');
    if (!n.stretch) h += dhot('piv-insert', 'stretch', POS.iMain.x, POS.iMain.y, bubInner('🤏', '피부 고정', '피부를 아래로 당김'), 'piv-bub', '피부를 아래로 당겨 정맥 고정');
    else if (!n.angleOk || !n.flash) h += placedMark(POS.iMain.x, POS.iMain.y, 'draftchk');
    else if (!n.lower) h += dhot('piv-insert', 'lower', POS.iMain.x, POS.iMain.y, bubInner('↘', '각도 낮춰 전진', '2~3mm 전진'), 'piv-bub', '각도를 낮추고 2~3mm 전진');
    else h += placedMark(POS.iMain.x, POS.iMain.y, 'catheter');
    return h;
  }

  /* ── 6/11 카테터 전진·지혈대 해제·스타일렛 직폐기 ── */
  function overlayAdvance() {
    var a = S.advance, h = '';
    var st = (a.cath ? '✓' : '○') + '카테터 ' + (a.tournOff ? '✓' : '○') + '지혈대해제 ' + (a.press ? '✓' : '○') + '상부압박 ' + (a.stylet ? '✓' : '○') + '직폐기';
    h += '<div class="piv-card piv-icard" id="piv-avcard">' +
      '<div class="t">🧷 카테터(외관)만 전진 · 지혈대 해제 · 스타일렛 즉시 직폐기</div>';
    if (!a.cath) h += '<div class="piv-vitsub">무대의 <b>[카테터 전진]</b> 핫스팟을 눌러 바늘(스타일렛)을 고정한 채 카테터 외관만 혈관 내로 전진시키세요.</div>';
    else if (!a.tournOff) h += '<div class="piv-vitsub">카테터 전진 ✓ — 무대의 <b>[지혈대 해제]</b> 핫스팟을 눌러 지혈대를 푸세요(플러싱·수액 전 반드시).</div>';
    else if (!a.press) h += '<div class="piv-vitsub">지혈대 해제 ✓ — 무대의 <b>[상부 압박]</b> 핫스팟을 눌러 카테터 끝 위 정맥을 손가락으로 압박하세요.</div>';
    else if (!a.stylet) h += '<div class="piv-vitsub">상부 압박 ✓ — <b>[스타일렛]</b> 아이템을 손상성 폐기물함(점선)으로 끌어다 즉시 직폐기하세요(리캡핑 금지).</div>';
    else h += '<div class="piv-vitsub">카테터 전진·지혈대 해제·상부 압박·스타일렛 직폐기 완료.</div>';
    h += '<div class="piv-brph' + (advanceReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="piv-note">바늘(스타일렛)을 고정한 채 <b>카테터 외관만</b> 혈관 내로 전진(바늘을 다시 밀어 넣지 않음) · <b>지혈대를 풂</b>(플러싱·수액 연결 전 반드시) · 카테터 끝 위 정맥을 손가락으로 압박하며 스타일렛 제거 → <b>리캡핑 금지</b>, 즉시 손상성 폐기물함에 직폐기. 함께 밀거나 리캡핑하면 함정 −2!</div></div>';
    h += dhot('piv-advance-trap', 'together', POS.aTrap1.x, POS.aTrap1.y, bubInner('🚫', '함께 밀기', '바늘·카테터 동시 −2'), 'piv-bub piv-bub-bad' + (a.trapTogether ? ' bad' : ''), '바늘과 카테터를 함께 전진 — 함정');
    h += dhot('piv-advance-trap', 'recap', POS.aTrap2.x, POS.aTrap2.y, bubInner('🚫', '리캡핑', '손상성 직폐기 −2'), 'piv-bub piv-bub-bad' + (a.trapRecap ? ' bad' : ''), '스타일렛 리캡핑 — 함정');
    if (!a.cath) h += dhot('piv-advance', 'cath', POS.aMain.x, POS.aMain.y, bubInner('⬆', '카테터 전진', '외관만 전진'), 'piv-bub', '카테터 외관만 혈관 내로 전진');
    else if (!a.tournOff) h += dhot('piv-advance', 'tournOff', POS.aMain.x, POS.aMain.y, bubInner('🩸', '지혈대 해제', '플러싱 전 반드시'), 'piv-bub', '지혈대 해제');
    else if (!a.press) h += dhot('piv-advance', 'press', POS.aMain.x, POS.aMain.y, bubInner('👆', '상부 압박', '카테터 끝 위 압박'), 'piv-bub', '카테터 끝 위 정맥 압박');
    else if (!a.stylet) {
      h += placedMark(POS.aMain.x, POS.aMain.y, 'catheter');
      h += dzone(POS.sharpsZone.x, POS.sharpsZone.y, POS.sharpsZone.rx, POS.sharpsZone.ry, '손상성 폐기물함', 'piv-zone-sharps');
      h += ditem('data-drag', 'stylet', POS.styletItem.x, POS.styletItem.y, ic('stylet'), '스타일렛', 'piv-di-stylet');
    } else {
      h += placedMark(POS.aMain.x, POS.aMain.y, 'catheter');
      h += placedMark(POS.sharpsZone.x, POS.sharpsZone.y, 'sharps');
    }
    return h;
  }

  /* ── 7/11 연장관·헤파린캡·생리식염수 맥동 플러싱·양압 잠금 ── */
  function overlayFlush() {
    var f = S.flush, h = '';
    var st = (f.conn ? '✓' : '○') + '연장관 ' + (f.ns ? '✓' : '○') + 'NS연결 ' + (f.pulse ? '✓' : '○') + '플러싱 ' + (f.lock ? '✓' : '○') + '양압잠금' + (flushEvType() ? ' ' + (f.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="piv-card piv-icard" id="piv-flcard">' +
      '<div class="t">💧 연장관·헤파린캡 연결 · 0.9% NS 10mL 맥동 플러싱 · 양압 잠금</div>' +
      '<div class="piv-wdisp"><small>플러싱</small><b id="piv-flval">' + (f.pulse ? '10mL NS' : '—') + '</b><span>0.9% 생리식염수 · 맥동 · 양압 잠금</span></div>';
    if (!f.conn) h += '<div class="piv-vitsub">무대의 <b>[연장관 연결]</b> 핫스팟을 눌러 연장관·헤파린캡을 무균적으로 연결하세요.</div>';
    else if (!f.ns) h += '<div class="piv-vitsub">연장관 연결 ✓ — <b>[NS 주사기]</b> 아이템을 허브(점선)로 끌어다 0.9% 생리식염수 10mL 프리필드 주사기를 연결하세요.</div>';
    else if (!f.pulse) h += holdBtnHTML('flush', '맥동 플러싱', '밀고-멈춤 부드럽게 — 꾹 누르기', f.flushHold / HOLD_DUR, 'flush');
    else if (!f.lock) h += '<div class="piv-vitsub">맥동 플러싱 ✓ — 무대의 <b>[양압 잠금]</b> 핫스팟을 눌러 양압을 유지하며 클램프·헤파린캡을 잠그세요.</div>';
    else h += '<div class="piv-vitsub">연장관·헤파린캡·맥동 플러싱·양압 잠금 완료 — 누출 없음.</div>';
    if (flushEvType() && flushEvRevealed()) {
      h += '<div class="piv-vitsub piv-warnline"><b>⚠ ' + esc(flushEvTitle()) + '</b></div>';
    }
    h += '<div class="piv-brph' + (flushReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="piv-note">연장관·헤파린캡(무침 캡)을 무균적으로 연결 · 0.9% 생리식염수 10mL 프리필드 주사기로 <b>맥동(밀고-멈춤)하며 부드럽게</b> 플러싱 · <b>저항·부종·통증</b> 없이 개통되는지 확인(저항 시 억지 주입 금지) · 양압을 유지하며 클램프·헤파린캡을 잠그고 누출 확인. 억지 주입·공기만 주입은 함정 −2!</div></div>';
    if (flushEvRevealed()) {
      h += placedMark(POS.fMain.x, POS.fMain.y, 'extline');
      h += placedMark(POS.hubZone.x, POS.hubZone.y, 'syringe');
      if (!f.evOk) h += evHotHTML('piv-flush-ev', flushEvOpts(), flushEvGood(), f.ev, f.evOk, evPos());
      return h;
    }
    h += dhot('piv-flush-trap', 'force', POS.fTrap1.x, POS.fTrap1.y, bubInner('🚫', '억지 주입', '저항 시 억지 주입 −2'), 'piv-bub piv-bub-bad' + (f.trapForce ? ' bad' : ''), '저항 시 억지 주입 — 함정');
    h += dhot('piv-flush-trap', 'air', POS.fTrap2.x, POS.fTrap2.y, bubInner('🚫', '공기만 주입', '생리식염수로 −2'), 'piv-bub piv-bub-bad' + (f.trapAir ? ' bad' : ''), '공기만으로 플러싱 — 함정');
    if (!f.conn) h += dhot('piv-flush', 'conn', POS.fMain.x, POS.fMain.y, bubInner('🔗', '연장관 연결', '헤파린캡 연결'), 'piv-bub', '연장관·헤파린캡 연결');
    else if (!f.ns) {
      h += placedMark(POS.fMain.x, POS.fMain.y, 'extline');
      h += dzone(POS.hubZone.x, POS.hubZone.y, POS.hubZone.rx, POS.hubZone.ry, '허브 연결', 'piv-zone-hub');
      h += ditem('data-drag', 'ns', POS.nsItem.x, POS.nsItem.y, ic('syringe'), 'NS 10mL', 'piv-di-ns');
    } else if (!f.pulse) h += placedMark(POS.hubZone.x, POS.hubZone.y, 'syringe');
    else if (!f.lock) h += dhot('piv-flush', 'lock', POS.fMain.x, POS.fMain.y, bubInner('🔒', '양압 잠금', '양압 유지·잠금'), 'piv-bub', '양압 유지하며 잠그기');
    else { h += placedMark(POS.fMain.x, POS.fMain.y, 'extline'); h += placedMark(POS.hubZone.x, POS.hubZone.y, 'syringe'); }
    return h;
  }

  /* ── 8/11 멸균 투명 필름 드레싱·J-loop 고정·라벨 ── */
  function overlaySecure() {
    var s = S.secure, h = '';
    var st = (s.film ? '✓' : '○') + '드레싱 ' + (s.label ? '✓' : '○') + '라벨 ' + (s.loop ? '✓' : '○') + 'J-loop ' + (s.check ? '✓' : '○') + '삽입부확인';
    h += '<div class="piv-card piv-icard" id="piv-secard">' +
      '<div class="t">🩹 멸균 투명 필름 드레싱 · J-loop 고정 · 날짜/시각/게이지/이니셜 라벨</div>' +
      '<div class="piv-wdisp"><small>라벨</small><b id="piv-seval">' + (s.film ? esc(pivLabel()) : '—') + '</b><span>날짜·시각 · 게이지 · 이니셜(본명 금지)</span></div>';
    if (!s.film) h += '<div class="piv-vitsub">[투명 드레싱] 아이템을 <b>삽입부</b>(점선)로 끌어다 멸균 투명 필름 드레싱을 붙이세요(삽입부 육안 확인 가능).</div>';
    else if (!s.label) h += '<div class="piv-vitsub">투명 드레싱 ✓ — [라벨] 아이템을 드레싱 가장자리(점선)로 끌어다 <b>날짜·시각·게이지·시술자 이니셜</b> 라벨을 붙이세요(본명 금지).</div>';
    else if (!s.loop) h += '<div class="piv-vitsub">라벨 ✓ — 무대의 <b>[J-loop 고정]</b> 핫스팟을 눌러 연장관을 J-loop로 부드럽게 말아 테이프로 고정하세요.</div>';
    else if (!s.check) h += '<div class="piv-vitsub">J-loop 고정 ✓ — 무대의 <b>[삽입부 확인]</b> 핫스팟을 눌러 드레싱·고정 상태와 삽입부(발적·부종·누출 없음)를 확인하세요.</div>';
    else h += '<div class="piv-vitsub">투명 드레싱·라벨·J-loop 고정·삽입부 확인 완료.</div>';
    h += '<div class="piv-brph' + (secureReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="piv-note">멸균 <b>투명 필름 드레싱</b>으로 삽입부를 덮어 고정(삽입부 육안 확인 가능 — 불투명 거즈 금지) · 연장관을 <b>J-loop</b>로 부드럽게 말아 테이프로 고정 · 드레싱 가장자리에 <b>날짜·시각·게이지·시술자 이니셜</b> 라벨(본명 금지) · 드레싱·고정 상태와 삽입부 사정. 거즈로 덮거나 라벨 없이 테이프만 붙이면 함정 −2!</div></div>';
    h += dhot('piv-secure-trap', 'gauze', POS.cTrap1.x, POS.cTrap1.y, bubInner('🚫', '거즈로 덮기', '삽입부 관찰 불가 −2'), 'piv-bub piv-bub-bad' + (s.trapGauze ? ' bad' : ''), '불투명 거즈로 덮기 — 함정');
    h += dhot('piv-secure-trap', 'nolabel', POS.cTrap2.x, POS.cTrap2.y, bubInner('🚫', '라벨 없이', '날짜·게이지·이니셜 −2'), 'piv-bub piv-bub-bad' + (s.trapNoLabel ? ' bad' : ''), '라벨 없이 테이프만 — 함정');
    if (!s.film) {
      h += dzone(POS.filmZone.x, POS.filmZone.y, POS.filmZone.rx, POS.filmZone.ry, '삽입부', 'piv-zone-film');
      h += ditem('data-drag', 'film', POS.filmItem.x, POS.filmItem.y, ic('dressing'), '투명 드레싱', 'piv-di-film');
    } else if (!s.label) {
      h += placedMark(POS.filmZone.x, POS.filmZone.y, 'dressing');
      h += dzone(POS.labelZone.x, POS.labelZone.y, POS.labelZone.rx, POS.labelZone.ry, '라벨', 'piv-zone-label');
      h += ditem('data-drag', 'label', POS.labelItem.x, POS.labelItem.y, ic('label'), '라벨', 'piv-di-label');
    } else if (!s.loop) {
      h += placedMark(POS.filmZone.x, POS.filmZone.y, 'dressing');
      h += placedMark(POS.labelZone.x, POS.labelZone.y, 'label');
      h += dhot('piv-secure', 'loop', POS.cMain.x, POS.cMain.y, bubInner('➰', 'J-loop 고정', '루프로 말아 고정'), 'piv-bub', '연장관 J-loop 고정');
    } else if (!s.check) {
      h += placedMark(POS.filmZone.x, POS.filmZone.y, 'dressing');
      h += placedMark(POS.labelZone.x, POS.labelZone.y, 'label');
      h += dhot('piv-secure', 'check', POS.cMain.x, POS.cMain.y, bubInner('👁', '삽입부 확인', '발적·부종·누출 없음'), 'piv-bub', '삽입부와 드레싱 상태 확인');
    } else {
      h += placedMark(POS.filmZone.x, POS.filmZone.y, 'dressing');
      h += placedMark(POS.labelZone.x, POS.labelZone.y, 'label');
      h += placedMark(POS.cMain.x, POS.cMain.y, 'draftchk');
    }
    return h;
  }

  /* ── 9/11 합병증 사정·대응 ── */
  function overlayAssess() {
    var a = S.assess, h = '';
    var st = (a.site ? '✓' : '○') + '삽입부 ' + (a.signs ? '✓' : '○') + '징후 ' + (a.patent ? '✓' : '○') + '개통성 ' + (a.report ? '✓' : '○') + '보고·기록 ' + (a.prevent ? '✓' : '○') + '교대사정' + (assessEvType() ? ' ' + (a.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="piv-card piv-icard" id="piv-ascard">' +
      '<div class="t">🔍 합병증 사정·대응 — 정맥염·침윤·혈관외유출·혈종·폐쇄·감염·신경 자극</div>' +
      '<div class="piv-vitsub">무대의 <b>핫스팟 5개</b>를 눌러 삽입부 피부·징후·개통성·보고·교대 사정을 확인하세요.</div>';
    if (assessEvType() && assessEvRevealed()) {
      h += '<div class="piv-vitsub piv-warnline"><b>⚠ ' + esc(assessEvTitle()) + '</b></div>';
    }
    h += '<div class="piv-brph' + (assessReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="piv-note">삽입부 피부 사정(발적·부종·통증·열감·냉감·창백·누출·혈종) · 정맥염(통증·발적·부종·열감·정맥을 따라 붉은 선 → 즉시 제거·보고·냉찜질) · 침윤·혈관외유출(부종·창백·차가움 → 즉시 수액 중단·제거·부위 올림·보고) · 감염·신경 자극(저림·감각 이상) · 개통성(플러싱 저항·연결부 누출) · 이상 시 즉시 보고·기록, 2회 이상 천자 실패 시 상급자 요청 · 매 근무조·교대마다 사정. 발적·통증을 정상이라 하거나 다음 교대에 사정하면 함정 −2!</div></div>';
    if (assessEvRevealed()) {
      h += placedMark(POS.asSite.x, POS.asSite.y, 'draftchk');
      h += placedMark(POS.asSigns.x, POS.asSigns.y, 'draftchk');
      h += placedMark(POS.asPatent.x, POS.asPatent.y, 'draftchk');
      h += placedMark(POS.asReport.x, POS.asReport.y, 'record');
      h += placedMark(POS.asPrevent.x, POS.asPrevent.y, 'draftchk');
      if (!a.evOk) h += evHotHTML('piv-assess-ev', assessEvOpts(), assessEvGood(), a.ev, a.evOk, evPos());
      return h;
    }
    h += dhot('piv-assess-trap', 'normal', POS.asTrap1.x, POS.asTrap1.y, bubInner('🚫', '발적도 정상', '발적·통증은 즉시 사정 −2'), 'piv-bub piv-bub-bad' + (a.trapNormal ? ' bad' : ''), '발적·통증을 정상으로 보고 계속 주입 — 함정');
    h += dhot('piv-assess-trap', 'later', POS.asTrap2.x, POS.asTrap2.y, bubInner('🚫', '다음 교대에', '매 교대 사정 −2'), 'piv-bub piv-bub-bad' + (a.trapLater ? ' bad' : ''), '합병증 사정을 다음 교대에 — 함정');
    if (!a.site) h += dhot('piv-assess', 'site', POS.asSite.x, POS.asSite.y, bubInner('🔍', '삽입부 사정', '발적·부종·통증·냉감'), 'piv-bub', '삽입부 피부 사정');
    else h += placedMark(POS.asSite.x, POS.asSite.y, 'draftchk');
    if (!a.signs) h += dhot('piv-assess', 'signs', POS.asSigns.x, POS.asSigns.y, bubInner('⚠', '징후 확인', '정맥염·침윤·감염'), 'piv-bub', '정맥염·침윤·감염·신경 자극 징후 확인');
    else h += placedMark(POS.asSigns.x, POS.asSigns.y, 'draftchk');
    if (!a.patent) h += dhot('piv-assess', 'patent', POS.asPatent.x, POS.asPatent.y, bubInner('💧', '개통성', '저항·누출 확인'), 'piv-bub', '카테터 개통성과 연결부 누출 확인');
    else h += placedMark(POS.asPatent.x, POS.asPatent.y, 'draftchk');
    if (!a.report) h += dhot('piv-assess', 'report', POS.asReport.x, POS.asReport.y, bubInner('📞', '보고·기록', '이상 시 즉시 보고'), 'piv-bub', '이상 시 즉시 보고·기록, 2회 실패 시 상급자 요청');
    else h += placedMark(POS.asReport.x, POS.asReport.y, 'record');
    if (!a.prevent) h += dhot('piv-assess', 'prevent', POS.asPrevent.x, POS.asPrevent.y, bubInner('🔄', '교대 사정', '매 근무조 확인'), 'piv-bub', '매 근무조·교대마다 삽입부 사정');
    else h += placedMark(POS.asPrevent.x, POS.asPrevent.y, 'draftchk');
    return h;
  }

  /* ── 10/11 관찰 교육·수액 재확인·점적수·폐기물 분리·마무리 손위생 ── */
  function overlayTeach() {
    var t = S.teach, h = '', hyDone = S.hygList.fin.count > 0;
    var st = (t.edu ? '✓' : '○') + '교육 ' + (t.line ? '✓' : '○') + '수액재확인 ' + (t.dripOk ? '✓' : '○') + '점적수 ' + (t.waste ? '✓' : '○') + '폐기물 ' + (hyDone ? '✓' : '○') + '마무리손위생' + (teachEvType() ? ' ' + (t.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="piv-card piv-icard" id="piv-tecard">' +
      '<div class="t">🧼 관찰 교육·수액/연결 재확인·폐기물 분리·마무리 손위생 6단계</div>' +
      '<div class="piv-wdisp"><small>점적수</small><b id="piv-teval">' + (t.dripOk ? t.dripVal + ' gtt/분' : '—') + '</b><span>500mL/4시간 · 20gtt/mL ≈ 42gtt/분</span></div>';
    if (!t.edu && !t.line && !t.waste) h += '<div class="piv-vitsub">무대의 <b>[관찰 교육]·[수액 재확인]·[폐기물 분리]</b> 핫스팟을 누르고, 점적수 슬라이더와 마무리 손위생을 완료하세요.</div>';
    else if (t.line && !t.dripOk) {
      h += sliderHTML('drip', DRIP_MIN, DRIP_MAX, t.dripVal, '점적수 슬라이더') +
        '<div class="piv-vticks"><span>0</span><span>20</span><span>42</span><span>80</span></div>' +
        '<div class="piv-vitsub">슬라이더로 <b>점적수</b>를 맞추세요 — 500mL×20gtt/mL÷240분 ≈ <b>42gtt/분</b> · 현재 <b id="piv-dripcur">' + t.dripVal + 'gtt/분</b>.</div>';
    } else if (t.edu && t.line && t.dripOk && t.waste) h += '<div class="piv-vitsub">교육·수액 재확인·점적수(' + t.dripVal + 'gtt/분)·폐기물 분리 완료 — 마무리 손위생(6단계)을 수행하세요.</div>';
    if (teachEvType() && teachEvRevealed()) {
      h += '<div class="piv-vitsub piv-warnline"><b>⚠ ' + esc(teachEvTitle()) + '</b></div>';
    }
    h += '<button type="button" class="piv-cta piv-cardbtn' + (hyDone ? ' done' : '') + '" data-act="piv-hyg-fin" style="margin-top:4px;width:100%;justify-content:center;">' + (hyDone ? '마무리 손위생 완료 ✓' : '마무리 손위생 → (물과 비누 6단계)') + '</button>' +
      '<div class="piv-brph' + (teachReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="piv-note">삽입 부위 <b>통증·부종·발적·냉감·새는 증상</b>이 있으면 즉시 간호사에게 알리도록 교육 · 수액 종류·속도(점적수)·연결 상태·카테터 고정 재확인 · 바늘·스타일렛은 <b>손상성 폐기물함</b>, 거즈·장갑·소독솜은 <b>감염성 폐기물</b>로 분리 · 장갑을 벗어 감염성 폐기물에 버리고 <b>물과 비누로 손위생 6단계</b>. 일반 폐기물에 버리거나 손위생 없이 마무리하면 함정 −2!</div></div>';
    if (teachEvRevealed()) {
      h += placedMark(POS.tEdu.x, POS.tEdu.y, 'draftchk');
      h += placedMark(POS.tLine.x, POS.tLine.y, 'draftchk');
      h += placedMark(POS.tWaste.x, POS.tWaste.y, 'sharps');
      if (!t.evOk) h += evHotHTML('piv-teach-ev', teachEvOpts(), teachEvGood(), t.ev, t.evOk, evPos());
      return h;
    }
    h += dhot('piv-teach-trap', 'reuse', POS.tTrap1.x, POS.tTrap1.y, bubInner('🚫', '일반 폐기물', '손상성·감염성 분리 −2'), 'piv-bub piv-bub-bad' + (t.trapReuse ? ' bad' : ''), '손상성·감염성 폐기물을 일반 폐기물에 버리기 — 함정');
    h += dhot('piv-teach-trap', 'nosoap', POS.tTrap2.x, POS.tTrap2.y, bubInner('🚫', '손위생 없이', '손위생 6단계 −2'), 'piv-bub piv-bub-bad' + (t.trapNoSoap ? ' bad' : ''), '손위생 없이 마무리 — 함정');
    if (!t.edu) h += dhot('piv-teach', 'edu', POS.tEdu.x, POS.tEdu.y, bubInner('🗣', '관찰 교육', '즉시 호출 교육'), 'piv-bub', '삽입 부위 관찰·즉시 호출 교육');
    else h += placedMark(POS.tEdu.x, POS.tEdu.y, 'draftchk');
    if (!t.line) h += dhot('piv-teach', 'line', POS.tLine.x, POS.tLine.y, bubInner('💧', '수액 재확인', '종류·속도·연결'), 'piv-bub', '수액 종류·속도·연결 상태·고정 재확인');
    else h += placedMark(POS.tLine.x, POS.tLine.y, 'draftchk');
    if (!t.waste) h += dhot('piv-teach', 'waste', POS.tWaste.x, POS.tWaste.y, bubInner('🗑', '폐기물 분리', '손상성·감염성 분리'), 'piv-bub', '손상성·감염성 폐기물 분리 정리');
    else h += placedMark(POS.tWaste.x, POS.tWaste.y, 'sharps');
    return h;
  }

  function recordStepCardHTML() {
    return '<div class="piv-card piv-icard piv-recstep" id="piv-recstep">' +
      '<div class="t">🗒 말초정맥관(PIV) 간호기록지 작성</div>' +
      '<div class="piv-vitsub">삽입 시각·부위(좌/우·혈관)·카테터 게이지(' + esc(gaugeOf()) + ')·시도 횟수·역류/개통성·고정/드레싱 상태·합병증 유무·대상자 반응·교육 내용을 기록하세요.</div>' +
      '<button type="button" class="piv-cta piv-cardbtn" data-act="piv-open-record">간호기록지 작성 →</button></div>';
  }

  /* ═══════════════════════════════════════════════════════════════
     v2.56.0 — 슬라이더(천자 각도 · 카테터 게이지 · 점적수) · 홀드(자연 건조 · 혈액 역류 · 맥동 플러싱) · 루프
     ═══════════════════════════════════════════════════════════════ */
  function sliderFromClient(kind, cx) {
    if (!S) return;
    var tr = document.getElementById('piv-' + kind + 'track'); if (!tr) return;
    var r = tr.getBoundingClientRect(); if (r.width < 10) return;
    var f = clamp((cx - r.left) / r.width, 0, 1);
    var kn = document.getElementById('piv-' + kind + 'knob'); if (kn) kn.style.left = (f * 100).toFixed(1) + '%';
    var fl = document.getElementById('piv-' + kind + 'fill'); if (fl) fl.style.width = (f * 100).toFixed(1) + '%';
    if (kind === 'angle') {
      var v1 = Math.round(ANG_MIN + f * (ANG_MAX - ANG_MIN));
      S.insert.angleVal = v1; S.insert.angleSet = true;
      var e1 = document.getElementById('piv-anglecur'); if (e1) e1.textContent = v1 + '°';
    } else if (kind === 'gauge') {
      var v2 = Math.round(GAUGE_MIN + f * (GAUGE_MAX - GAUGE_MIN));
      S.site.gaugeVal = v2; S.site.gaugeSet = true;
      var e2 = document.getElementById('piv-gaugecur'); if (e2) e2.textContent = v2 + 'G';
    } else if (kind === 'drip') {
      var v3 = Math.round(DRIP_MIN + f * (DRIP_MAX - DRIP_MIN));
      S.teach.dripVal = v3; S.teach.dripSet = true;
      var e3 = document.getElementById('piv-dripcur'); if (e3) e3.textContent = v3 + 'gtt/분';
    }
  }
  function sliderCheck(kind) {
    if (!S) return;
    if (kind === 'angle') {
      var n = S.insert; if (!n.angleSet) return;
      var ok1 = angleOkOf(Number(n.angleVal)); n.angleOk = ok1;
      if (ok1) { fx('tap'); toast('천자 각도 ' + n.angleVal + '° ✓ — 베벨 위로 15~30°로 정맥을 천자하세요', 'ok'); }
      else { fx('warn'); toast('각도가 맞지 않습니다 — 베벨을 위로 하고 15~30°로 천자합니다 (현재 ' + n.angleVal + '°)', 'info'); }
    } else if (kind === 'gauge') {
      var s = S.site; if (!s.gaugeSet) return;
      var ok2 = gaugeOkOf(Number(s.gaugeVal)); s.gaugeOk = ok2;
      if (ok2) { fx('tap'); toast('카테터 게이지 ' + s.gaugeVal + 'G ✓ — 이제 카테터 유효기간·손상 확인·priming을 하세요', 'ok'); s.sub = 'prime'; }
      else {
        fx('warn');
        var want = S.rapid ? '18G' : S.peds ? '24G' : S.elderly ? '22~24G' : '20~24G';
        toast('게이지가 맞지 않습니다 — ' + want + ' 카테터를 선택하세요 (현재 ' + s.gaugeVal + 'G)', 'info');
      }
    } else if (kind === 'drip') {
      var t = S.teach; if (!t.dripSet) return;
      var ok3 = dripOkOf(Number(t.dripVal)); t.dripOk = ok3;
      if (ok3) { fx('tap'); toast('점적수 ' + t.dripVal + 'gtt/분 ✓ — 500mL×20gtt/mL÷240분 ≈ 41.7gtt/분', 'ok'); }
      else { fx('warn'); toast('점적수를 다시 계산하세요 — 500mL×20gtt/mL ÷ 240분 ≈ 42gtt/분 (현재 ' + t.dripVal + 'gtt/분)', 'info'); }
    }
    paintOverlay(); paintCta(); instRefresh();
  }
  function holdRelease(silent) {
    if (!S || !S.hold) return;
    var hk = S.hold.k; S.hold = null;
    var reset = false, msg = '';
    if (hk === 'dry' && S.site && !S.site.dry) { S.site.dryHold = 0; reset = true; msg = '꾹 누르고 있어야 소독제가 자연 건조됩니다 — 입으로 불거나 손으로 부채질하지 않습니다'; }
    if (hk === 'flash' && S.insert && !S.insert.flash) { S.insert.flashHold = 0; reset = true; msg = '꾹 누르고 있어야 혈액 역류(flashback)를 확인합니다'; }
    if (hk === 'flush' && S.flush && !S.flush.pulse) { S.flush.flushHold = 0; reset = true; msg = '꾹 누르고 있어야 맥동 플러싱이 유지됩니다'; }
    var hb = document.querySelector('.piv-holdbtn.holding'); if (hb) hb.classList.remove('holding');
    if (reset) { if (!silent) toast(msg, 'info'); paintOverlay(); instRefresh(); }
  }
  function holdDoneFx(k) {
    if (k === 'dry') {
      S.site.dry = true; S.site.sub = 'gauge'; fx('tap');
      toast('소독제 완전 건조 ✓ — 이제 카테터 게이지를 맞추세요 (20~24G·빠른 수액 18G)', 'ok');
    } else if (k === 'flash') {
      S.insert.flash = true; fx('tap');
      toast('혈액 역류(flashback) 확인 ✓ — 이제 각도를 낮춰 2~3mm 전진하세요', 'ok');
    } else if (k === 'flush') {
      S.flush.pulse = true; fx('tap');
      toast('맥동 플러싱 ✓ — 저항·부종·통증 없이 개통됨. 이제 양압을 유지하며 잠그세요', 'ok');
    }
    paintOverlay(); paintCta(); instRefresh();
  }
  function updateLive(dt) {
    if (!S || !M) return;
    dt = dt || 0;
    if (!S.hold) return;
    var hk = S.hold.k, sid = STEPS[curStepIdx()].id;
    var cur = 0, fin = false, bar = null;
    if (hk === 'dry') {
      if (sid !== 'site' || S.site.dry) { S.hold = null; return; }
      S.site.dryHold = Math.min(HOLD_DUR, (S.site.dryHold || 0) + dt); cur = S.site.dryHold; fin = cur >= HOLD_DUR;
      bar = document.getElementById('piv-hold-dry-bar'); if (bar) bar.style.width = Math.round(cur / HOLD_DUR * 100) + '%';
    } else if (hk === 'flash') {
      if (sid !== 'insert' || S.insert.flash) { S.hold = null; return; }
      S.insert.flashHold = Math.min(HOLD_DUR, (S.insert.flashHold || 0) + dt); cur = S.insert.flashHold; fin = cur >= HOLD_DUR;
      bar = document.getElementById('piv-hold-flash-bar'); if (bar) bar.style.width = Math.round(cur / HOLD_DUR * 100) + '%';
    } else if (hk === 'flush') {
      if (sid !== 'flush' || S.flush.pulse) { S.hold = null; return; }
      S.flush.flushHold = Math.min(HOLD_DUR, (S.flush.flushHold || 0) + dt); cur = S.flush.flushHold; fin = cur >= HOLD_DUR;
      bar = document.getElementById('piv-hold-flush-bar'); if (bar) bar.style.width = Math.round(cur / HOLD_DUR * 100) + '%';
    } else { S.hold = null; return; }
    if (fin) { S.hold = null; holdDoneFx(hk); }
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
    S._hygKey = key; S._hygMethod = method || 'soap';
    var hy = S.hygList[key]; hy.open = true; hy.phase = 'idle'; hy.method = method || 'soap'; hy.step = 0; hy.prog = 0; hy.moved = 0; hy.need = 0; hy.down = false; hy.doneSteps = [];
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
        '<div class="piv-hyg-frame" id="piv-hyg-frame" data-method="' + esc(hy.method || 'soap') + '">' +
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
      (window.NS_CLINICAL_TIPS ? NS_CLINICAL_TIPS.simResultHTML(30) : '') +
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

  /* ═══════════════════════════════════════════════════════════════
     단계 전환 · 완료 · 결과
     ═══════════════════════════════════════════════════════════════ */
  function enterStep(i) {
    i = clamp(Number(i) || 0, 0, 10);
    S.stepIdx = i; S.phase = i === 0 ? 'prep' : 'run'; S.armed = null; S.drag = null; S.hold = null; S.emrOpen = false; S.complete = null;
    var id = STEPS[i].id;
    if (id === 'check') S.check = newCheck();
    if (id === 'vein') S.vein = newVein();
    if (id === 'site') S.site = newSite();
    if (id === 'insert') S.insert = newInsert();
    if (id === 'advance') S.advance = newAdvance();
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(30, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(), aborted: '',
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
    if (S.done) return;
    if (t.closest && t.closest('.piv-tray-item')) return;
    /* ── 무대 드래그 아이템 ── */
    var di = t.closest && t.closest('.piv-ditem');
    if (di) {
      if (S.complete) return;
      var dk = di.getAttribute('data-drag');
      if (dk) { S.drag = { mode: 'ditem', k: dk, x0: e.clientX, y0: e.clientY, moved: false, icon: dragIcon(dk) }; try { e.preventDefault(); } catch (erJ) {} return; }
    }
    /* ── 문지름 구역 (CHG 중심→바깥 나선형 소독) ── */
    var scz = t.closest && t.closest('.piv-scrubzone');
    if (scz) {
      var sk = scz.getAttribute('data-scrub');
      var okScrub = (sk === 'chg' && id0() === 'site' && S.site.sub === 'scrub' && !S.site.dry);
      if (okScrub) {
        var uvS0 = uvFromClient(e.clientX, e.clientY);
        S.drag = { mode: 'scrub', kind: sk, lu: uvS0 ? uvS0.u : null, lv: uvS0 ? uvS0.v : null };
        try { e.preventDefault(); } catch (erS) {}
      }
      return;
    }
    /* ── 홀드 버튼 (자연 건조·혈액 역류·맥동 플러싱) ── */
    var hb = t.closest && t.closest('.piv-holdbtn, .piv-dhot[data-hold]');
    if (hb) {
      if (S.complete) return;
      var hk = hb.getAttribute('data-hold');
      if (hk === 'dry' && (id0() !== 'site' || S.site.sub !== 'dry')) return;
      if (hk === 'flash' && (id0() !== 'insert' || !S.insert.angleOk || S.insert.flash)) return;
      if (hk === 'flush' && (id0() !== 'flush' || !S.flush.ns || S.flush.pulse)) return;
      S.hold = { k: hk, id: e.pointerId == null ? 1 : e.pointerId };
      hb.classList.add('holding');
      try { e.preventDefault(); } catch (erH) {}
      return;
    }
    /* ── 슬라이더 (천자 각도 · 카테터 게이지 · 점적수) ── */
    var slEl = t.closest && t.closest('.piv-vknob, .piv-vtrack');
    if (slEl) {
      var m0 = /^piv-([a-z0-9]+)track$/.exec(slEl.id || '');
      var kind = slEl.getAttribute('data-sl') || (m0 ? m0[1] : '');
      var allow = false;
      if (kind === 'angle') allow = id0() === 'insert' && S.insert.stretch && !S.insert.angleOk;
      else if (kind === 'gauge') allow = id0() === 'site' && S.site.sub === 'gauge' && !S.site.gaugeOk;
      else if (kind === 'drip') allow = id0() === 'teach' && S.teach.line && !S.teach.dripOk;
      if (allow) {
        S.drag = { mode: 'sl', kind: kind };
        sliderFromClient(kind, e.clientX);
        try { e.preventDefault(); } catch (erN) {}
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
  function id0() { return STEPS[curStepIdx()].id; }
  function scrubMove(uv) {
    var d = S && S.drag; if (!d || d.kind !== 'chg') return;
    if (S.site.dry) return;
    var need = 0.25, z = POS.scrubZone, cur = S.site.scrub || 0;
    if (!inZone(uv.u, uv.v, z)) { d.lu = null; return; }
    if (d.lu == null) { d.lu = uv.u; d.lv = uv.v; return; }
    var dist = Math.hypot(uv.u - d.lu, uv.v - d.lv);
    d.lu = uv.u; d.lv = uv.v;
    if (dist < 0.002) return;
    cur = Math.min(need, cur + dist);
    var pc = Math.round(clamp(cur / need, 0, 1) * 100);
    var bar = document.getElementById('piv-rubspan-chg');
    S.site.scrub = cur;
    if (bar) bar.textContent = 'CHG 소독 문지르기 ' + pc + '%';
    if (cur >= need - 1e-6) {
      S.site.scrub = 0; S.site.sub = 'dry'; fx('hyg_scrub');
      toast('소독 완료 ✓ (30초 이상) — 이제 [자연 건조 대기]를 길게 눌러 완전히 건조하세요', 'ok');
      paintOverlay(); paintCta(); instRefresh();
    }
  }
  function onPointerMoveWin(e) {
    if (!M || !S) return;
    if (S.drag && S.drag.mode === 'hyg') { hygMove(e.clientX, e.clientY); return; }
    if (S.drag && S.drag.mode === 'scrub') { var uvS = uvFromClient(e.clientX, e.clientY); if (uvS) scrubMove(uvS); return; }
    if (S.drag && S.drag.mode === 'sl') { sliderFromClient(S.drag.kind, e.clientX); return; }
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
    if (d.mode === 'sl') { S.drag = null; sliderCheck(d.kind); return; }
    if (d.mode === 'scrub') { S.drag = null; return; }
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
        else {
          var okN0 = S.items.filter(function (x) { return x.ok; }).length;
          if (S.prep.sel.length >= okN0) { toast('카트 선반이 가득 찼어요', 'info'); return; }
          S.prep.selMap[idx] = true; S.prep.sel.push(idx); fx('pick');
        }
        paintTray(); paintOverlay(); paintCta(); return;
      }
    }
  }
  function evOptOf(opts, k) { for (var i = 0; i < opts.length; i++) { if (opts[i][0] === k) return opts[i]; } return null; }
  function evWrongMsg(opts, k) { var o = evOptOf(opts, k); return o ? (o[1] + ' — ' + o[2]) : ('오답 (' + k + ')'); }

  function handleAct(act, el) {
    var i = curStepIdx(), id = curStep().id;
    if (!act) return;
    if (act === 'piv-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'piv-exit-stay') { stayInSim(); return; }
    if (act === 'piv-exit-leave') { exitToHome(); return; }
    if (act === 'piv-count-skip') { skipCountdown(); return; }
    if (act === 'piv-retry') { retry(); return; }
    if (act === 'piv-exit') { exitToHome(); return; }
    if (act === 'piv-hyg') {
      var mth = el ? el.getAttribute('data-m') : 'soap';
      if (id === 'check') openHyg('main', mth);
      else if (id === 'teach') openHyg('fin', mth);
      else toast('이 단계에서는 상단 손위생 버튼이 필요하지 않아요', 'info');
      return;
    }
    if (act === 'piv-hyg-fin') { if (id !== 'teach') return; openHyg('fin', 'soap'); return; }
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
    /* ── 2/11 손위생·대상자 확인·처방·알레르기·금기 ── */
    if (act === 'piv-ck') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
      var ck = el.getAttribute('data-k');
      if (S.check[ck]) return;
      S.check[ck] = true; fx('tap');
      if (ck === 'openAsk') toast('개방형으로 “성함이 어떻게 되세요?”라고 물음 ✓ — 입원팔찌로 대조하세요', 'ok');
      else if (ck === 'rx') toast('처방지 대조 ✓ — 수액 종류·속도·목적 확인, 절차를 설명함', 'ok');
      else if (ck === 'allergy') toast('알레르기(라텍스·CHG·테이프)·항응고제 확인 ✓', 'ok');
      else if (ck === 'contra') toast('금기 팔 확인 ✓ — 유방절제·동정맥루·마비 사지 없음', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-ck-trap') {
      if (id !== 'check') return;
      var ctk = el.getAttribute('data-k');
      if (ctk === 'nameonly') { S.check.trapName = true; addErr('check-trap-name', '이름만 불러 대답하면 확인된 것으로 봄 — 개방형 질문과 입원팔찌 이름·등록번호 대조가 필요합니다 (−2)', 'check-trap-name', 2); }
      else { S.check.trapRx = true; addErr('check-trap-rx', '처방지만 보고 대상자 확인 없이 진행함 — 개방형 성함 확인+입원팔찌 대조가 먼저입니다 (−2)', 'check-trap-rx', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '손위생 누락 — 대상자 확인 전 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'check-hyg', 2); return; }
      if (!S.check.openAsk) { addErr('check-open', '개방형 성함 확인 누락 — “성함이 어떻게 되세요?”라고 묻고 입원팔찌와 대조해야 합니다 (−2)', 'check-open', 2); return; }
      if (!S.check.band) { addErr('check-band', '입원팔찌 대조 누락 — 입원팔찌의 이름·등록번호를 대조해야 합니다 (−2)', 'check-band', 2); return; }
      if (!S.check.rx) { addErr('check-rx', '처방 확인 누락 — 처방(수액 종류·속도)·목적을 확인하고 설명해야 합니다 (−2)', 'check-rx', 2); return; }
      if (!S.check.allergy) { addErr('check-allergy', '알레르기·항응고제 확인 누락 — 라텍스·CHG·테이프 알레르기와 항응고제 복용을 확인해야 합니다 (−2)', 'check-allergy', 2); return; }
      if (!S.check.contra) { addErr('check-contra', '금기 팔 확인 누락 — 유방절제술·동정맥루·마비 사지를 확인해야 합니다 (−2)', 'check-contra', 2); return; }
      completeStep('대상자·처방·알레르기·금기 확인 완료'); return;
    }
    /* ── 3/11 정맥 선택·체위·방수 패드 ── */
    if (act === 'piv-vein') {
      if (id !== 'vein') return;
      var vk = el.getAttribute('data-k'); var vo = S.vein;
      if (vo[vk]) return;
      vo[vk] = true; fx('tap');
      if (vk === 'arm') toast('비우세 팔(오른손잡이=왼팔) 선택 ✓ — 유방절제·동정맥루·마비 사지 제외', 'ok');
      else if (vk === 'distal') toast('원위부→근위부 선택 ✓ — 관절·판막 회피', 'ok');
      else if (vk === 'palp') toast('직선이고 탄력 있는 정맥 촉진 ✓', 'ok');
      else toast('목적·절차 설명·협조 구하기 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-vein-trap') {
      if (id !== 'vein') return;
      var vtk = el.getAttribute('data-k');
      if (vtk === 'wrist') { S.vein.trapWrist = true; addErr('vein-trap-wrist', '손목 관절 바로 위의 구불구불한 정맥을 고름 — 관절 부위·구불구불한 정맥은 피하고 전완의 직선 정맥을 선택합니다 (−2)', 'vein-trap-wrist', 2); }
      else { S.vein.trapContra = true; addErr('vein-trap-contra', '유방절제술·동정맥루가 있는 팔의 정맥을 고름 — 임파부종·혈류 이상으로 금기인 팔입니다 (−2)', 'vein-trap-contra', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-vein-ev') {
      if (id !== 'vein' || !veinEvType() || !veinEvRevealed()) return;
      var vek = el.getAttribute('data-k'); S.vein.ev = vek;
      if (vek === veinEvGood()) {
        S.vein.evOk = true; fx('ok');
        var vvt = veinEvType();
        if (vvt === 'anxious') toast('주사 공포 — 눕힌 자세·설명 후 시행, 어지럼 시 즉시 중단·다리 올리기·상태 사정 ✓', 'ok');
        else if (vvt === 'elderly') toast('고령 — 전완 직선 정맥·24~22G 부드럽게·충분한 압박 ✓', 'ok');
        else if (vvt === 'peds') toast('소아 — 보호자와 안정·짧은 설명·고정·무균 삽입 ✓', 'ok');
        else toast('임신 30주 — 측위·수액 종류/양/속도·호흡/부종/체중 확인 ✓', 'ok');
      } else {
        S.vein.evOk = false;
        addErr('vein-ev-wrong', '분기 대응 오류 — ' + evWrongMsg(veinEvOpts(), vek), 'vein-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-vein-done') {
      if (id !== 'vein') return;
      var vm = [];
      if (!S.vein.arm) vm.push('비우세 팔'); if (!S.vein.distal) vm.push('원위→근위'); if (!S.vein.palp) vm.push('직선 정맥'); if (!S.vein.explain) vm.push('설명·협조'); if (!S.vein.pad) vm.push('방수 패드');
      if (vm.length) { addErr('vein-miss', '정맥 선택 누락 — ' + vm.join(' · ') + ' (−2)', 'vein-miss', 2); return; }
      if (veinEvType() && !S.vein.evOk) { addErr('vein-ev-miss', '분기 대응 누락 — ' + veinEvTitle() + ' 알맞게 대응해야 합니다 (−2)', 'vein-ev-miss', 2); return; }
      completeStep('정맥 선택·체위·방수 패드 완료'); return;
    }
    /* ── 4/11 지혈대·장갑·소독·건조·게이지·priming ── */
    if (act === 'piv-site') {
      if (id !== 'site') return;
      var sk1 = el.getAttribute('data-k'); var so = S.site;
      if (sk1 === 'glove') {
        if (so.sub !== 'glove' || so.glove) return;
        so.glove = true; so.sub = 'scrub'; fx('tap');
        toast('청결 장갑 착용·정맥 재촉진 ✓ — 이제 소독 부위를 중심→바깥 나선형으로 문질러 소독하세요', 'ok');
      } else if (sk1 === 'prime') {
        if (so.sub !== 'prime' || so.prime) return;
        so.prime = true; so.sub = 'done'; fx('tap');
        toast('유효기간·손상 확인 · 0.9% 생리식염수 priming ✓', 'ok');
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-site-trap') {
      if (id !== 'site') return;
      var stk = el.getAttribute('data-k');
      if (stk === 'close') { S.site.trapClose = true; addErr('site-trap-close', '지혈대를 천자 부위 바로 위(2cm)에 결찰함 — 천자 부위 10~15cm 위에 적용해 정맥을 충혈시킵니다 (−2)', 'site-trap-close', 2); }
      else { S.site.trapBlow = true; addErr('site-trap-blow', '입으로 불거나 손으로 부채질해 소독제를 말림 — 소독제는 완전히 자연 건조시켜야 합니다 (−2)', 'site-trap-blow', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-site-ev') {
      if (id !== 'site' || !siteEvType() || !siteEvRevealed()) return;
      var sek = el.getAttribute('data-k'); S.site.ev = sek;
      if (sek === siteEvGood()) { S.site.evOk = true; fx('ok'); toast('클로르헥시딘 알레르기 — 즉시 닦아내고 보고, 대체 소독제(70% 알코올·포비돈) 확인 ✓', 'ok'); }
      else { S.site.evOk = false; addErr('site-ev-wrong', '분기 대응 오류 — ' + evWrongMsg(siteEvOpts(), sek), 'site-ev-wrong', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-site-done') {
      if (id !== 'site') return;
      var sm = [];
      if (!S.site.tourn) sm.push('지혈대(10~15cm 위)'); if (!S.site.glove) sm.push('청결 장갑'); if (!S.site.dry) sm.push('중심→바깥 소독·완전 건조'); if (!S.site.gaugeOk) sm.push('카테터 게이지'); if (!S.site.prime) sm.push('유효기간·손상 확인·priming');
      if (sm.length) { addErr('site-miss', '소독·준비 누락 — ' + sm.join(' · ') + ' (−2)', 'site-miss', 2); return; }
      if (siteEvType() && !S.site.evOk) { addErr('site-ev-miss', '분기 대응 누락 — ' + siteEvTitle() + ' 알맞게 대응해야 합니다 (−2)', 'site-ev-miss', 2); return; }
      completeStep('지혈대·소독·건조·게이지·priming 완료'); return;
    }
    /* ── 5/11 정맥 고정·천자·역류·전진 ── */
    if (act === 'piv-insert') {
      if (id !== 'insert') return;
      var ik = el.getAttribute('data-k'); var io = S.insert;
      if (ik === 'stretch') {
        if (io.stretch) return;
        io.stretch = true; fx('tap');
        toast('피부를 아래로 당겨 정맥 고정 ✓ — 이제 천자 각도를 15~30°로 맞추세요', 'ok');
      } else if (ik === 'lower') {
        if (io.lower || !io.angleOk || !io.flash) return;
        io.lower = true; fx('tap');
        toast('각도를 낮추고 2~3mm 전진 ✓ — 카테터 끝이 정맥 내에 위치합니다', 'ok');
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-insert-trap') {
      if (id !== 'insert') return;
      var itk = el.getAttribute('data-k');
      if (itk === 'down') { S.insert.trapDown = true; addErr('insert-trap-down', '베벨을 아래로 향하게 하고 5°로 얕게 긁듯이 천자함 — 베벨은 위로, 15~30° 각도로 천자합니다 (−2)', 'insert-trap-down', 2); }
      else { S.insert.trapDeep = true; addErr('insert-trap-deep', '90°로 세게 찌름 — 정맥 관통·손상 위험. 베벨 위로 15~30°로 천자합니다 (−2)', 'insert-trap-deep', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-insert-ev') {
      if (id !== 'insert' || !insertEvType() || !insertEvRevealed()) return;
      var iek = el.getAttribute('data-k'); S.insert.ev = iek;
      if (iek === insertEvGood()) { S.insert.evOk = true; fx('ok'); toast('빠른 수액 — 18G 굵은 카테터·큰 정맥·수액 속도/활력징후 확인 ✓', 'ok'); }
      else { S.insert.evOk = false; addErr('insert-ev-wrong', '분기 대응 오류 — ' + evWrongMsg(insertEvOpts(), iek), 'insert-ev-wrong', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-insert-done') {
      if (id !== 'insert') return;
      var im = [];
      if (!S.insert.stretch) im.push('피부 고정'); if (!S.insert.angleOk) im.push('천자 각도(15~30°)'); if (!S.insert.flash) im.push('혈액 역류(flashback) 확인'); if (!S.insert.lower) im.push('각도 낮춰 2~3mm 전진');
      if (im.length) { addErr('insert-miss', '천자 절차 누락 — ' + im.join(' · ') + ' (−2)', 'insert-miss', 2); return; }
      if (insertEvType() && !S.insert.evOk) { addErr('insert-ev-miss', '분기 대응 누락 — ' + insertEvTitle() + ' 알맞게 대응해야 합니다 (−2)', 'insert-ev-miss', 2); return; }
      completeStep('천자·혈액 역류·2~3mm 전진 완료'); return;
    }
    /* ── 6/11 카테터 전진·지혈대 해제·스타일렛 직폐기 ── */
    if (act === 'piv-advance') {
      if (id !== 'advance') return;
      var ak = el.getAttribute('data-k'); var ao = S.advance;
      if (ak === 'cath') {
        if (ao.cath) return;
        ao.cath = true; fx('tap'); toast('바늘 고정·카테터 외관만 혈관 내로 전진 ✓ — 이제 지혈대를 푸세요', 'ok');
      } else if (ak === 'tournOff') {
        if (ao.tournOff || !ao.cath) return;
        ao.tournOff = true; fx('tap'); toast('지혈대 해제 ✓ — 플러싱·수액 연결 전 반드시 해제합니다', 'ok');
      } else if (ak === 'press') {
        if (ao.press || !ao.tournOff) return;
        ao.press = true; fx('tap'); toast('카테터 끝 위 정맥 압박 ✓ — 이제 스타일렛을 손상성 폐기물함으로 직폐기하세요', 'ok');
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-advance-trap') {
      if (id !== 'advance') return;
      var atk = el.getAttribute('data-k');
      if (atk === 'together') { S.advance.trapTogether = true; addErr('advance-trap-together', '바늘과 카테터를 함께 밀어 넣음 — 바늘(스타일렛)을 고정한 채 카테터 외관만 전진시킵니다 (−2)', 'advance-trap-together', 2); }
      else { S.advance.trapRecap = true; addErr('advance-trap-recap', '스타일렛을 손으로 리캡핑해 재사용함 — 리캡핑 금지, 즉시 손상성 폐기물함에 직폐기합니다 (−2)', 'advance-trap-recap', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-advance-done') {
      if (id !== 'advance') return;
      var am = [];
      if (!S.advance.cath) am.push('카테터 외관 전진'); if (!S.advance.tournOff) am.push('지혈대 해제'); if (!S.advance.press) am.push('정맥 상부 압박'); if (!S.advance.stylet) am.push('스타일렛 손상성 폐기물함 직폐기');
      if (am.length) { addErr('advance-miss', '카테터 전진·폐기 누락 — ' + am.join(' · ') + ' (−2)', 'advance-miss', 2); return; }
      completeStep('카테터 전진·지혈대 해제·스타일렛 직폐기 완료'); return;
    }
    /* ── 7/11 연장관·헤파린캡·NS 플러싱·양압 잠금 ── */
    if (act === 'piv-flush') {
      if (id !== 'flush') return;
      var fk = el.getAttribute('data-k'); var fo = S.flush;
      if (fk === 'conn') {
        if (fo.conn) return;
        fo.conn = true; fx('tap'); toast('연장관·헤파린캡 무균 연결 ✓ — 이제 NS 10mL 주사기를 허브로 끌어다 연결하세요', 'ok');
      } else if (fk === 'lock') {
        if (fo.lock || !fo.pulse) return;
        fo.lock = true; fx('tap'); toast('양압 유지·클램프·헤파린캡 잠금 ✓ — 연결부 누출 없음', 'ok');
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-flush-trap') {
      if (id !== 'flush') return;
      var ftk = el.getAttribute('data-k');
      if (ftk === 'force') { S.flush.trapForce = true; addErr('flush-trap-force', '저항이 있는데도 힘껏 밀어 넣어 플러싱함 — 저항·부종·통증 시 억지 주입을 멈추고 확인합니다 (−2)', 'flush-trap-force', 2); }
      else { S.flush.trapAir = true; addErr('flush-trap-air', '공기만 주사기에 넣어 플러싱함 — 0.9% 생리식염수 10mL로 플러싱합니다 (−2)', 'flush-trap-air', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-flush-ev') {
      if (id !== 'flush' || !flushEvType() || !flushEvRevealed()) return;
      var fek = el.getAttribute('data-k'); S.flush.ev = fek;
      if (fek === flushEvGood()) { S.flush.evOk = true; fx('ok'); toast('침윤·혈관외유출 — 즉시 수액 중단·카테터 제거·부위 올림·보고·누출 약물/해독제 확인 ✓', 'ok'); }
      else { S.flush.evOk = false; addErr('flush-ev-wrong', '분기 대응 오류 — ' + evWrongMsg(flushEvOpts(), fek), 'flush-ev-wrong', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-flush-done') {
      if (id !== 'flush') return;
      var fm = [];
      if (!S.flush.conn) fm.push('연장관·헤파린캡 연결'); if (!S.flush.ns) fm.push('NS 10mL 주사기 연결'); if (!S.flush.pulse) fm.push('맥동 플러싱'); if (!S.flush.lock) fm.push('양압 잠금');
      if (fm.length) { addErr('flush-miss', '플러싱 절차 누락 — ' + fm.join(' · ') + ' (−2)', 'flush-miss', 2); return; }
      if (flushEvType() && !S.flush.evOk) { addErr('flush-ev-miss', '분기 대응 누락 — ' + flushEvTitle() + ' 알맞게 대응해야 합니다 (−2)', 'flush-ev-miss', 2); return; }
      completeStep('연장관·맥동 플러싱·양압 잠금 완료'); return;
    }
    /* ── 8/11 투명 드레싱·라벨·J-loop 고정 ── */
    if (act === 'piv-secure') {
      if (id !== 'secure') return;
      var ck2 = el.getAttribute('data-k'); var co = S.secure;
      if (ck2 === 'loop') {
        if (co.loop || !co.label) return;
        co.loop = true; fx('tap'); toast('연장관 J-loop 고정 ✓ — 이제 삽입부와 드레싱 상태를 확인하세요', 'ok');
      } else if (ck2 === 'check') {
        if (co.check || !co.loop) return;
        co.check = true; fx('tap'); toast('드레싱·고정 상태·삽입부 확인 ✓ — 발적·부종·누출 없음', 'ok');
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-secure-trap') {
      if (id !== 'secure') return;
      var ctk2 = el.getAttribute('data-k');
      if (ctk2 === 'gauze') { S.secure.trapGauze = true; addErr('secure-trap-gauze', '불투명 거즈를 겹쳐 덮어 테이프로 고정함 — 삽입부 육안 관찰이 불가합니다. 멸균 투명 필름 드레싱을 사용합니다 (−2)', 'secure-trap-gauze', 2); }
      else { S.secure.trapNoLabel = true; addErr('secure-trap-label', '날짜·게이지 라벨 없이 테이프만 붙임 — 날짜·시각·게이지·시술자 이니셜 라벨이 필요합니다 (−2)', 'secure-trap-label', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-secure-done') {
      if (id !== 'secure') return;
      var cm = [];
      if (!S.secure.film) cm.push('멸균 투명 필름 드레싱'); if (!S.secure.label) cm.push('날짜·시각·게이지·이니셜 라벨'); if (!S.secure.loop) cm.push('J-loop 고정'); if (!S.secure.check) cm.push('삽입부 확인');
      if (cm.length) { addErr('secure-miss', '드레싱·고정 누락 — ' + cm.join(' · ') + ' (−2)', 'secure-miss', 2); return; }
      completeStep('투명 드레싱·라벨·J-loop 고정 완료'); return;
    }
    /* ── 9/11 합병증 사정·대응 ── */
    if (act === 'piv-assess') {
      if (id !== 'assess') return;
      var ask = el.getAttribute('data-k'); var aso = S.assess;
      if (aso[ask]) return;
      aso[ask] = true; fx('tap');
      if (ask === 'site') toast('삽입부 피부 사정 ✓ — 발적·부종·통증·열감·냉감·창백·누출·혈종 없음', 'ok');
      else if (ask === 'signs') toast('정맥염·침윤·혈관외유출·감염·신경 자극 징후 확인 ✓', 'ok');
      else if (ask === 'patent') toast('개통성 확인 ✓ — 플러싱 저항 없음·연결부 누출 없음', 'ok');
      else if (ask === 'report') toast('이상 징후 없음 — 기록 완료, 2회 이상 천자 실패 시 상급자에게 요청 ✓', 'ok');
      else toast('매 근무조·교대마다 삽입부·드레싱 확인 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-assess-trap') {
      if (id !== 'assess') return;
      var astk = el.getAttribute('data-k');
      if (astk === 'normal') { S.assess.trapNormal = true; addErr('assess-trap-normal', '삽입부가 약간 붉어도 계속 수액을 주입함 — 발적·통증은 합병증 징후로 즉시 사정·보고합니다 (−2)', 'assess-trap-normal', 2); }
      else { S.assess.trapLater = true; addErr('assess-trap-later', '합병증 사정을 다음 교대에 함 — 삽입 직후와 매 근무조·교대마다 사정합니다 (−2)', 'assess-trap-later', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-assess-ev') {
      if (id !== 'assess' || !assessEvType() || !assessEvRevealed()) return;
      var asek = el.getAttribute('data-k'); S.assess.ev = asek;
      if (asek === assessEvGood()) { S.assess.evOk = true; fx('ok'); toast('정맥염 의심 — 즉시 카테터 제거·담당 보고·기록·냉찜질 ✓', 'ok'); }
      else { S.assess.evOk = false; addErr('assess-ev-wrong', '분기 대응 오류 — ' + evWrongMsg(assessEvOpts(), asek), 'assess-ev-wrong', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-assess-done') {
      if (id !== 'assess') return;
      var asm = [];
      if (!S.assess.site) asm.push('삽입부 사정'); if (!S.assess.signs) asm.push('징후 확인'); if (!S.assess.patent) asm.push('개통성 확인'); if (!S.assess.report) asm.push('보고·기록'); if (!S.assess.prevent) asm.push('교대 사정');
      if (asm.length) { addErr('assess-miss', '합병증 사정 누락 — ' + asm.join(' · ') + ' (−2)', 'assess-miss', 2); return; }
      if (assessEvType() && !S.assess.evOk) { addErr('assess-ev-miss', '분기 대응 누락 — ' + assessEvTitle() + ' 알맞게 대응해야 합니다 (−2)', 'assess-ev-miss', 2); return; }
      completeStep('합병증 사정·대응 완료'); return;
    }
    /* ── 10/11 관찰 교육·수액 재확인·폐기물 분리·마무리 손위생 ── */
    if (act === 'piv-teach') {
      if (id !== 'teach') return;
      var tk = el.getAttribute('data-k'); var to = S.teach;
      if (to[tk]) return;
      to[tk] = true; fx('tap');
      if (tk === 'edu') toast('관찰 교육 ✓ — 통증·부종·발적·냉감·새는 증상 시 즉시 호출', 'ok');
      else if (tk === 'line') toast('수액 종류·속도·연결 상태·고정 재확인 ✓ — 이제 점적수를 맞추세요', 'ok');
      else toast('손상성/감염성 폐기물 분리 정리 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-teach-trap') {
      if (id !== 'teach') return;
      var ttk = el.getAttribute('data-k');
      if (ttk === 'reuse') { S.teach.trapReuse = true; addErr('teach-trap-reuse', '사용한 바늘·거즈를 일반 폐기물에 버림 — 바늘·스타일렛은 손상성 폐기물함, 거즈·장갑·소독솜은 감염성 폐기물로 분리합니다 (−2)', 'teach-trap-reuse', 2); }
      else { S.teach.trapNoSoap = true; addErr('teach-trap-nosoap', '장갑만 벗고 손위생 없이 마무리함 — 장갑을 벗고 물과 비누로 손위생 6단계를 시행해야 합니다 (−2)', 'teach-trap-nosoap', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-teach-ev') {
      if (id !== 'teach' || !teachEvType() || !teachEvRevealed()) return;
      var tek = el.getAttribute('data-k'); S.teach.ev = tek;
      if (tek === teachEvGood()) { S.teach.evOk = true; fx('ok'); toast('점적수 계산 — 약 42gtt/분(500×20÷240=41.7) · 유량계로 조절 ✓', 'ok'); }
      else { S.teach.evOk = false; addErr('teach-ev-wrong', '분기 대응 오류 — ' + evWrongMsg(teachEvOpts(), tek), 'teach-ev-wrong', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'piv-teach-done') {
      if (id !== 'teach') return;
      var tm = [];
      if (!S.teach.edu) tm.push('관찰 교육'); if (!S.teach.line) tm.push('수액 재확인'); if (!S.teach.dripOk) tm.push('점적수 42gtt/분'); if (!S.teach.waste) tm.push('폐기물 분리');
      if (tm.length) { addErr('teach-miss', '교육·재확인 누락 — ' + tm.join(' · ') + ' (−2)', 'teach-miss', 2); return; }
      if (teachEvType() && !S.teach.evOk) { addErr('teach-ev-miss', '분기 대응 누락 — ' + teachEvTitle() + ' 알맞게 대응해야 합니다 (−2)', 'teach-ev-miss', 2); return; }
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

  function dropDitem(uv, k) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'check') {
      if (k !== 'band' || S.check.band) return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
      if (inZone(uv.u, uv.v, POS.wristZone)) { S.check.band = true; fx('drop'); toast('입원팔찌 대조 ✓ — 이름·등록번호 일치', 'ok'); paintOverlay(); paintCta(); instRefresh(); }
      else toast('팔목(팔찌 대조) 구역(점선)으로 입원팔찌를 끌어다 놓으세요', 'info');
      return;
    }
    if (id === 'vein') {
      if (k !== 'pad' || S.vein.pad) return;
      if (inZone(uv.u, uv.v, POS.padZone)) { S.vein.pad = true; fx('drop'); toast('방수 패드 설치·편안한 체위 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); }
      else toast('팔 아래(방수 패드) 구역(점선)으로 패드를 끌어다 놓으세요', 'info');
      return;
    }
    if (id === 'site') {
      var s = S.site;
      if (k !== 'tourn' || s.tourn || s.sub !== 'tourn') return;
      if (inZone(uv.u, uv.v, POS.tournZone)) { s.tourn = true; s.sub = 'glove'; fx('drop'); toast('지혈대 결찰 ✓ (천자 부위 10~15cm 위) — 이제 청결 장갑을 착용하세요', 'ok'); paintOverlay(); paintCta(); instRefresh(); }
      else toast('천자 부위 10~15cm 위 구역(점선)으로 지혈대를 끌어다 놓으세요', 'info');
      return;
    }
    if (id === 'advance') {
      var a = S.advance;
      if (k !== 'stylet' || a.stylet || !a.press) return;
      if (inZone(uv.u, uv.v, POS.sharpsZone)) { a.stylet = true; fx('drop'); toast('스타일렛 즉시 직폐기 ✓ — 리캡핑하지 않음', 'ok'); paintOverlay(); paintCta(); instRefresh(); }
      else toast('손상성 폐기물함 구역(점선)으로 스타일렛을 끌어다 놓으세요', 'info');
      return;
    }
    if (id === 'flush') {
      var f = S.flush;
      if (k !== 'ns' || f.ns || !f.conn) return;
      if (inZone(uv.u, uv.v, POS.hubZone)) { f.ns = true; fx('drop'); toast('0.9% 생리식염수 10mL 프리필드 주사기 연결 ✓ — 이제 맥동 플러싱', 'ok'); paintOverlay(); paintCta(); instRefresh(); }
      else toast('허브 연결 구역(점선)으로 NS 주사기를 끌어다 놓으세요', 'info');
      return;
    }
    if (id === 'secure') {
      var c = S.secure;
      if (k === 'film') {
        if (c.film) return;
        if (!inZone(uv.u, uv.v, POS.filmZone)) { toast('삽입부 구역(점선)으로 투명 드레싱을 끌어다 붙이세요', 'info'); return; }
        c.film = true; fx('drop'); toast('멸균 투명 필름 드레싱 부착 ✓ (삽입부 육안 확인 가능) — 이제 라벨을 붙이세요', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'label') {
        if (c.label || !c.film) return;
        if (!inZone(uv.u, uv.v, POS.labelZone)) { toast('드레싱 가장자리(라벨) 구역(점선)으로 라벨을 끌어다 붙이세요', 'info'); return; }
        c.label = true; fx('drop'); toast('날짜·시각·게이지·시술자 이니셜 라벨 부착 ✓ (본명 금지)', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
  }

  /* ═══════════════════════════════════════════════════════════════
     디버그 · 외부 API
     ═══════════════════════════════════════════════════════════════ */
  function hygSum() {
    var hl = S.hygList;
    return { main: hl.main.count, mid: hl.mid.count, fin: hl.fin.count };
  }
  function gaugeTargetVal() {
    if (S.rapid) return 18;
    if (S.peds) return 24;
    if (S.elderly) return 22;
    return 22;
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
      evType: veinEvType(), veinEvType: veinEvType(), siteEvType: siteEvType(), insertEvType: insertEvType(), flushEvType: flushEvType(),
      assessEvType: assessEvType(), teachEvType: teachEvType(),
      times: Object.assign({}, S.times),
      items: S.items.map(function (x) { return { name: x.name, short: x.short, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { openAsk: !!c.openAsk, band: !!c.band, rx: !!c.rx, allergy: !!c.allergy, contra: !!c.contra, trapName: !!c.trapName, trapRx: !!c.trapRx, ready: checkReady() },
      vein: { arm: !!vn.arm, distal: !!vn.distal, palp: !!vn.palp, explain: !!vn.explain, pad: !!vn.pad, trapWrist: !!vn.trapWrist, trapContra: !!vn.trapContra, ev: vn.ev, evOk: !!vn.evOk, evType: veinEvType(), evRevealed: veinEvRevealed(), ready: veinReady() },
      site: { sub: st.sub, tourn: !!st.tourn, glove: !!st.glove, scrub: Math.round((st.scrub || 0) * 1000) / 1000, dry: !!st.dry, dryHold: Math.round((st.dryHold || 0) * 100) / 100, gaugeVal: Number(st.gaugeVal), gaugeSet: !!st.gaugeSet, gaugeOk: !!st.gaugeOk, prime: !!st.prime, trapClose: !!st.trapClose, trapBlow: !!st.trapBlow, ev: st.ev, evOk: !!st.evOk, evType: siteEvType(), evRevealed: siteEvRevealed(), ready: siteReady() },
      insert: { stretch: !!ins.stretch, angleVal: Number(ins.angleVal), angleSet: !!ins.angleSet, angleOk: !!ins.angleOk, flashHold: Math.round((ins.flashHold || 0) * 100) / 100, flash: !!ins.flash, lower: !!ins.lower, trapDown: !!ins.trapDown, trapDeep: !!ins.trapDeep, ev: ins.ev, evOk: !!ins.evOk, evType: insertEvType(), evRevealed: insertEvRevealed(), ready: insertReady() },
      advance: { cath: !!adv.cath, tournOff: !!adv.tournOff, press: !!adv.press, stylet: !!adv.stylet, trapTogether: !!adv.trapTogether, trapRecap: !!adv.trapRecap, ready: advanceReady() },
      flush: { conn: !!fl.conn, ns: !!fl.ns, flushHold: Math.round((fl.flushHold || 0) * 100) / 100, pulse: !!fl.pulse, lock: !!fl.lock, trapForce: !!fl.trapForce, trapAir: !!fl.trapAir, ev: fl.ev, evOk: !!fl.evOk, evType: flushEvType(), evRevealed: flushEvRevealed(), ready: flushReady() },
      secure: { film: !!se.film, label: !!se.label, loop: !!se.loop, check: !!se.check, trapGauze: !!se.trapGauze, trapNoLabel: !!se.trapNoLabel, ready: secureReady() },
      assess: { site: !!as.site, signs: !!as.signs, patent: !!as.patent, report: !!as.report, prevent: !!as.prevent, trapNormal: !!as.trapNormal, trapLater: !!as.trapLater, ev: as.ev, evOk: !!as.evOk, evType: assessEvType(), evRevealed: assessEvRevealed(), ready: assessReady() },
      teach: { edu: !!te.edu, line: !!te.line, dripVal: Number(te.dripVal), dripSet: !!te.dripSet, dripOk: !!te.dripOk, waste: !!te.waste, trapReuse: !!te.trapReuse, trapNoSoap: !!te.trapNoSoap, ev: te.ev, evOk: !!te.evOk, evType: teachEvType(), evRevealed: teachEvRevealed(), ready: teachReady(), fin: S.hygList.fin.count > 0 },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, totalChecks: recordChecks().length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed, hold: S.hold ? S.hold.k : '',
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function checkFull() { return { openAsk: true, band: true, rx: true, allergy: true, contra: true, trapName: false, trapRx: false }; }
  function veinFull() { var t = veinEvType(); return { arm: true, distal: true, palp: true, explain: true, pad: true, trapWrist: false, trapContra: false, ev: t ? veinEvGood() : '', evOk: !!t }; }
  function siteFull() { var t = siteEvType(); return { sub: 'done', tourn: true, glove: true, scrub: 0, dry: true, dryHold: HOLD_DUR, gaugeVal: gaugeTargetVal(), gaugeSet: true, gaugeOk: true, prime: true, trapClose: false, trapBlow: false, ev: t ? siteEvGood() : '', evOk: !!t }; }
  function insertFull() { var t = insertEvType(); return { stretch: true, angleVal: 22, angleSet: true, angleOk: true, flashHold: HOLD_DUR, flash: true, lower: true, trapDown: false, trapDeep: false, ev: t ? insertEvGood() : '', evOk: !!t }; }
  function advanceFull() { return { cath: true, tournOff: true, press: true, stylet: true, trapTogether: false, trapRecap: false }; }
  function flushFull() { var t = flushEvType(); return { conn: true, ns: true, flushHold: HOLD_DUR, pulse: true, lock: true, trapForce: false, trapAir: false, ev: t ? flushEvGood() : '', evOk: !!t }; }
  function secureFull() { return { film: true, label: true, loop: true, check: true, trapGauze: false, trapNoLabel: false }; }
  function assessFull() { var t = assessEvType(); return { site: true, signs: true, patent: true, report: true, prevent: true, trapNormal: false, trapLater: false, ev: t ? assessEvGood() : '', evOk: !!t }; }
  function teachFull() { var t = teachEvType(); return { edu: true, line: true, dripVal: DRIP_TGT, dripSet: true, dripOk: true, waste: true, trapReuse: false, trapNoSoap: false, ev: t ? teachEvGood() : '', evOk: !!t }; }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.hold = null; S.complete = null; S.aborted = ''; S._once = {};
    S.hygList = newHygList();
    S.check = newCheck(); S.vein = newVein(); S.site = newSite(); S.insert = newInsert(); S.advance = newAdvance(); S.flush = newFlush(); S.secure = newSecure(); S.assess = newAssess(); S.teach = newTeach(); S.record = newRecord();
    S.times = { start: hhmmNow(), insert: '', flush: '', secure: '' };
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      var cap = S.items.filter(function (it) { return it.ok; }).length;
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < cap) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    enterStep(i);
    if (i >= 2) { S.check = checkFull(); S.hygList.main.count = Math.max(1, S.hygList.main.count); }
    if (i >= 3) S.vein = veinFull();
    if (i >= 4) S.site = siteFull();
    if (i >= 5) { S.insert = insertFull(); if (!S.times.insert) S.times.insert = hhmmNow(); }
    if (i >= 6) S.advance = advanceFull();
    if (i >= 7) { S.flush = flushFull(); if (!S.times.flush) S.times.flush = hhmmNow(); }
    if (i >= 8) { S.secure = secureFull(); if (!S.times.secure) S.times.secure = hhmmNow(); }
    if (i >= 9) S.assess = assessFull();
    if (i >= 10) { S.teach = teachFull(); S.hygList.fin.count = Math.max(1, S.hygList.fin.count); }
    paintAll();
  }

  window.NS_PIVSIM = {
    version: VERSION,
    handles: function (id) {
      try {
        var sid = (id != null) ? id : (window.NS_APP_SIM && window.NS_APP_SIM.skillId ? window.NS_APP_SIM.skillId() : NaN);
        return Number(sid) === 30;
      } catch (e) { return false; }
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
        S.hygList.main.count = Math.max(1, S.hygList.main.count); S.hygList.fin.count = Math.max(1, S.hygList.fin.count);
        S.check = checkFull(); S.vein = veinFull(); S.site = siteFull(); S.insert = insertFull(); S.advance = advanceFull(); S.flush = flushFull(); S.secure = secureFull(); S.assess = assessFull(); S.teach = teachFull();
        if (!S.times.insert) S.times.insert = hhmmNow();
        if (!S.times.flush) S.times.flush = hhmmNow();
        if (!S.times.secure) S.times.secure = hhmmNow();
        S.record = newRecord();
        S.complete = null; S.armed = null; S.drag = null; S.hold = null; S._hygKey = null;
        S.stepIdx = 10;
        paintAll();
        openRecord();
      }
    }
  };
})();
