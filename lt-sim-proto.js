/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.60.0 — 24번 비위관(L-tube) 삽입·고정·확인 「2D 벡터 황금 엔진」(NS_LTSIM) — 직접 조작형 전면 개편
   ─ 01~23번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 비위관(L-tube 14~16Fr Levin)·수용성 윤활제(젤리)·50mL 주사기(관장용/Toomey)·청진기·pH 시험지·고정 테이프(Y자·나비)·곡반·방수포·수건·청결 장갑·컵과 빨대(물)·펠라이트·설압자·생리식염수·소독솜·의료폐기물통·손소독제·간호기록지 + 함정: 유성(바셀린) 윤활제·22Fr 굵은 카테터·비멸균/개봉 방치 카테터 −2)
      → 2) 손위생(6단계 문지름) · 개방형/폐쇄형 질문 핫스팟 · 입원팔찌→처방 대조 드래그 · 설명·알레르기·금기·비강 개통성 핫스팟 · 두개저 골절 금기/불안·거부 분기(함정 −2)
      → 3) 커튼·스크린→대상자 드래그 · 고파울러 체위 핫스팟 3(평평·뒤로 젖힘 −2) · 방수포·수건 드래그 · 곡반 드래그 · 청결 장갑 드래그
      → 4) 측정 줄자를 코끝→귓불→검상돌기 순서로 드래그 · NEX 길이(cm) 슬라이더 · 테이프(표시) 드래그로 표시선 표시 (배꼽까지 측정 −2)
      → 5) 수용성 윤활제→관 끝 드래그(유성 윤활제 −2) · 삽입 방향 핫스팟(코 위쪽·억지 삽입 −2) · 비위관→비공 드래그로 삽입 시작
      → 6) 턱을 가슴 쪽 굴곡 핫스팟(고개 젖힘·벌컥 −2) · 문지름 구역에서 아래로 천천히 밀며 삼키기 진행 · 관찰 핫스팟 · 기도 오삽입/구토 분기(함정 −2)
      → 7) 비위관→표시선 구역 드래그 · 펜라이트·설압자→입 드래그로 구강 내 꼬임 확인 · 목·인두 꺾임 확인 핫스팟 (확인 없이 고정 −2)
      → 8) 50mL 주사기→관 입구 드래그로 흡인 · pH 시험지→흡인액 드래그 · pH 슬라이더 판정(1.0~8.0) · 청진기→검상돌기 아래 드래그(보조) · X-ray 의뢰 핫스팟 · pH>5.5 재확인 분기 · 청진만 확진 −2
      → 9) Y자/나비 테이프(또는 접착제 알레르기 시 저자극 실리콘)를 코등→볼 드래그 고정 · 압박 확인·꺾임 확인 핫스팟 · 삽입 길이 라벨 드래그 (이마까지 팽팽히·거즈만 −2)
      → 10) 클램프·마개→관 끝 드래그 · 체위 정리 핫스팟 · 오염 물품·사용한 장갑→의료폐기물통 드래그(일반 쓰레기통 −2) · 교육 핫스팟 · 치매/소아 분기 · 마무리 손위생(6단계)
      → 11) 간호기록지(주호소 c.c·본명 0건·튜브 종류/Fr·삽입 비공·삽입 길이 cm·흡인액 성상/pH·위치 확인/X-ray·고정 상태·환자 반응/합병증·scrollTop 보존) → 성적표(다시 연습하기·확인·나가기)
   ─ 모든 선택자 .lt-root 하위 스코프 격리 · html[data-ltsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  var VERSION = '2.60.0';
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var NEX_MIN = 30, NEX_MAX = 70;          /* NEX 길이 슬라이더 30~70 cm (1cm) */
  var PH_MIN = 1.0, PH_MAX = 8.0;          /* 흡인액 pH 슬라이더 1.0~8.0 (0.1) */
  var ADV_NEED = 0.12;                     /* 삼키기 진행 문지름(아래로 12%p) */
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'check', tag: '손위생·대상자 확인·설명·금기 사정' },
    { id: 'protect', tag: '프라이버시·고파울러 체위·방수포·곡반' },
    { id: 'measure', tag: 'NEX 길이 측정·테이프 표시' },
    { id: 'lube', tag: '수용성 윤활제 도포·삽입 시작' },
    { id: 'advance', tag: '인두 도달·목 굴곡·삼키기 유도' },
    { id: 'insertdone', tag: '표시선까지 삽입 완료·구강 내 꼬임 확인' },
    { id: 'verify', tag: '위치 확인(흡인·pH·청진·X-ray)' },
    { id: 'fix', tag: '코등·볼 고정·삽입 길이 기록' },
    { id: 'finish', tag: '클램핑·체위 정리·분리배출·교육·마무리 손위생' },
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
  /* OSCE 24번 10케이스 — 사이트 osce-extra-data.js 24번 케이스와 상황 일치
     tube=튜브 종류/Fr · nostril=삽입 비공 · nex=NEX 측정 길이(cm) · pH=흡인액 pH(≤5.5 위 내)
     aspRisk=삽입 중 기도 오삽입 의심(기침·호흡곤란·청색증 → 즉시 중단·발관) · vomit=삽입 중 구토
     contra=두개저 골절 등 금기(시술하지 않고 보고) · refuse=불안·삽입 거부 · tapeAllergy=접착 테이프 알레르기
     peds=소아(잔여량 확인) · residual=잔여량 mL · intubated=기관삽관(X-ray 필수) · dementia=치매(관 당김) */
  var CASE_MAP = {
    'ng-stroke-dysphagia':     { tube: 'Levin tube 16Fr', nostril: '우측 비공', nex: 55, pH: 4.0, aspRisk: true, note: '뇌졸중 후 연하곤란 — 삽입 중 기침·얼굴 붉어짐: 기도 오삽입 의심, 즉시 중단·발관·호흡 사정·보고' },
    'ng-peds-feeding':         { tube: 'Levin tube 10Fr', nostril: '우측 비공', nex: 38, pH: 4.5, peds: true, residual: 40, weight: 18, note: '학령기 소아 위관영양 — 투여 전 잔여량 40mL(체중 18kg): 기준·복부 상태 사정 후 초과 시 보류·보고' },
    'ng-postop-decompression': { tube: 'Levin tube 16Fr', nostril: '좌측 비공', nex: 58, pH: 3.8, vomit: true, note: '복부수술 후 팽만·구토·위 감압 — 삽입 중 구토: 머리를 옆으로 돌려 흡인 방지·흡인기 준비 후 안정되면 재시도' },
    'ng-icu-intubated':        { tube: 'Levin tube 16Fr', nostril: '우측 비공', nex: 56, pH: 5.0, intubated: true, note: '기관삽관·진정 중(구역 반사 저하) — 흡인액 pH와 흉부 X-ray로 관 끝이 횡격막 아래에 있는지 확인' },
    'ng-base-skull-contra':    { tube: 'Levin tube 16Fr', nostril: '우측 비공', nex: 55, pH: 4.0, contra: true, note: '두개저 골절 의심(안경 모양 멍·맑은 콧물) — 비위관 삽입 금기: 시행하지 않고 담당 의료진에게 즉시 보고' },
    'ng-elderly-dementia':     { tube: 'Levin tube 16Fr', nostril: '우측 비공', nex: 54, pH: 4.2, dementia: true, note: '고령 치매 — 관을 잡아당김: 고정 상태 확인·장갑 등 대안은 담당과 상의·보호자에게 관의 중요성 설명' },
    'ng-lube-allergy':         { tube: 'Levin tube 16Fr', nostril: '우측 비공', nex: 55, pH: 4.0, tapeAllergy: true, note: '접착 테이프 알레르기(발진·부종 병력) — 저자극 실리콘 고정·거즈 등 대체 방법을 담당에게 확인' },
    'ng-anxious-refuse':       { tube: 'Levin tube 16Fr', nostril: '우측 비공', nex: 55, pH: 4.0, refuse: true, note: '불안·삽입 거부 — 목적·과정·협조 방법을 설명하고 불안 완화 후 동의·의료진 판단 확인' },
    'ng-pH-recheck':           { tube: 'Levin tube 16Fr', nostril: '우측 비공', nex: 55, pH: 7.3, note: '흡인액 pH 7.3(중성·알칼리성) — 위액 아님 의심: 투여하지 말고 흉부 X-ray로 위치 재확인·보고' },
    'ng-cough-resp-distress':  { tube: 'Levin tube 16Fr', nostril: '우측 비공', nex: 55, pH: 4.0, aspRisk: true, spo2: 90, note: '삽입 20cm 중 지속 기침·발성 불가·SpO2 90% — 즉시 중단·발관·산소·기도 확보·호흡 사정·보고' }
  };
  var PRACTICE_CASE = { tube: 'Levin tube 16Fr', nostril: '우측 비공', nex: 55, pH: 4.0, note: '연습 — 신경과 68세 남성 최OO 님, 연하곤란으로 비위관(L-tube) 삽입 처방 · NEX 55 cm · 흡인액 pH 4.0 · 코등·볼 고정' };
  var PREP_REQ = ['비위관(L-tube 14~16Fr Levin)', '수용성 윤활제(젤리)', '50mL 주사기(관장용·Toomey)', '청진기', 'pH 시험지', '고정 테이프(Y자·나비)', '곡반(emesis basin)', '방수포·수건', '청결 장갑', '컵과 빨대(물)', '펜라이트·설압자', '생리식염수·소독솜', '의료폐기물통', '손소독제', '간호기록지'];
  var PREP_SHORT = ['비위관 14~16Fr', '수용성 윤활제', '50mL 주사기', '청진기', 'pH 시험지', '고정 테이프', '곡반', '방수포·수건', '청결 장갑', '컵·빨대', '펜라이트·설압자', '생리식염수·소독솜', '의료폐기물통', '손소독제', '간호기록지'];
  var PREP_TRAP_SHORT = ['유성 윤활제', '22Fr 굵은 관', '개봉 방치 관'];
  var PREP_TRAPS = [
    ['유성(바셀린) 윤활제', '유성 윤활제(바셀린)는 기도로 들어가면 폐 흡인·화학적 폐렴을 일으킵니다 — 반드시 수용성 윤활제를 관 끝부분 10~15cm에 도포합니다 (−2)'],
    ['너무 굵은 카테터(22Fr E-tube)', '성인 비위관은 보통 14~16Fr Levin tube를 사용합니다 — 22Fr E-tube처럼 너무 굵거나 부적절한 카테터는 비공·식도 점막 손상을 일으킵니다 (−2)'],
    ['비멸균·개봉 방치 카테터', '개봉 후 방치되었거나 비멸균인 카테터는 오염·감염 위험이 있습니다 — 포장·유효기간을 확인한 멸균 카테터를 사용합니다 (−2)']
  ];
  /* 카트 위에 담은 물품이 놓이는 자리 (3줄: 5 + 5 + 5 = 15) */
  var PREP_SLOTS = [
    [0.28, 0.250], [0.39, 0.250], [0.50, 0.250], [0.61, 0.250], [0.72, 0.250],
    [0.28, 0.468], [0.39, 0.468], [0.50, 0.468], [0.61, 0.468], [0.72, 0.468],
    [0.28, 0.680], [0.39, 0.680], [0.50, 0.680], [0.61, 0.680], [0.72, 0.680]
  ];
  var ASK_OPTS = [
    ['open', '“성함이 어떻게 되세요?”라고 개방형으로 물어 대상자 성명을 확인한다', '정답 — 개방형 질문'],
    ['closed', '“OOO 님이세요?”라고 폐쇄형으로 물어 확인한다', '함정 −2 (폐쇄형 질문)']
  ];
  var CHECK_HOTS = [
    ['explain', '목적·절차 설명', '손 들기 수신호 약속', '📢'],
    ['allergy', '알레르기 사정', '윤활제·테이프 병력', '⚠️'],
    ['contra', '금기 확인', '두개저 골절·식도정맥류', '🚫'],
    ['nostril', '비강 개통성', '좌·우 비공·비출혈', '👃']
  ];
  /* 두개저 골절 등 금기 — STEP 2 분기 (시술하지 않고 보고) : [key, 제목, 판정, 전문] */
  var CONTRA_OPTS = [
    ['hold', '시술하지 않고 즉시 보고', '정답 — 금기·보고', '두개저 골절 의심 — 비위관 삽입은 금기이므로 시행하지 않고 담당 의료진에게 즉시 보고한다 (구강 위관 등 대체 경로 상의)'],
    ['gentle', '부드럽게 넣어 본다', '함정 −2 (뇌손상 위험)', '비위관을 부드럽게 넣어 본다'],
    ['nose', '콧물을 멈추려고 넣는다', '함정 −2 (뇌손상 위험)', '콧물을 멈추려고 관을 넣는다'],
    ['oral', '구강관으로 바꿔 바로 넣는다', '함정 −2 (의료진 평가 필요)', '구강관으로 바꾸면 되니 바로 넣는다']
  ];
  /* 불안·삽입 거부 — STEP 2 분기 */
  var REFUSE_OPTS = [
    ['explain', '설명·불안 완화 후 동의 확인', '정답 — 설명·동의', '목적·과정·협조 방법을 설명하고 불안을 완화한 뒤 동의와 의료진 판단을 확인한다'],
    ['force', '설득 없이 강제로 넣는다', '함정 −2 (거부·손상 위험)', '환자를 설득하지 않고 강제로 넣는다'],
    ['leave', '“알아서 하세요” 나간다', '함정 −2 (설명·지지 필요)', '“알아서 하세요”라고 나간다'],
    ['drug', '마취제를 임의로 투여한다', '함정 −2 (처방 필요)', '마취제를 임의로 투여한다']
  ];
  var PROTECT_POS = [
    ['good', '고파울러 체위 60~90°', '상체 세움 · 흡인 예방'],
    ['flat', '평평하게 눕힘', '함정 −2 (흡인·구역 위험)'],
    ['trend', '상체를 뒤로 젖힘', '함정 −2 (흡인 위험)']
  ];
  /* 삽입 중 기도 오삽입 의심 — STEP 6 분기 (즉시 중단·발관) */
  var ASP_OPTS = [
    ['stop', '즉시 중단·발관·사정·보고', '정답 — 중단·보고', '즉시 삽입을 중단하고 관을 빼낸 뒤 호흡·발성·SpO2를 사정하고 담당에게 보고한다'],
    ['push', '빨리 밀어 넣어 진행', '함정 −2 (기도·폐 손상)', '빨리 밀어 넣어 끝까지 진행한다'],
    ['water', '그대로 두고 물을 마시게', '함정 −2 (흡인·천공 위험)', '그대로 두고 물을 마시게 한다'],
    ['fix', '고정하고 청진만 해 본다', '함정 −2 (중단·제거가 우선)', '고정하고 청진만 해 본다']
  ];
  /* 삽입 중 구토 — STEP 6 분기 */
  var VOMIT_OPTS = [
    ['turn', '머리를 옆으로 흡인 예방', '정답 — 흡인 예방·기도 확보', '반좌위로 머리를 옆으로 돌려 흡인을 막고 흡인기·토기 준비 후 안정되면 다시 시행한다'],
    ['lie', '눕히고 계속 삽입한다', '함정 −2 (흡인·기도 폐색)', '환자를 눕히고 계속 삽입한다'],
    ['swallow', '구토를 삼키게 한다', '함정 −2 (흡인 위험)', '구토를 삼키게 한다'],
    ['feed', '그대로 두고 영양액 투여', '함정 −2 (위치 확인 전 금지)', '관을 그대로 두고 영양액을 투여한다']
  ];
  /* pH > 5.5 (위액 아님 의심) — STEP 8 분기 */
  var PH_OPTS = [
    ['recheck', '투여 보류·X-ray 재확인·보고', '정답 — 보류·재확인', '중성·알칼리성으로 위액이 아닐 수 있어 투여하지 말고 흉부 X-ray 등으로 위치를 재확인한다'],
    ['give', 'pH 7은 정상이라며 투여', '함정 −2 (위액 아님 의심)', 'pH 7은 정상이라며 투여한다'],
    ['wet', 'pH 시험지를 물에 적신다', '함정 −2 (흡인액으로 판정)', 'pH 시험지를 물에 적신다'],
    ['deep', '더 깊이 밀어 넣고 투여', '함정 −2 (위치 재확인 우선)', '관을 더 깊이 밀어 넣고 투여한다']
  ];
  var FIX_LABEL = { ytape: 'Y자/나비 테이프 코등·볼 고정', silicone: '저자극 실리콘 고정(접착제 알레르기)' };
  /* 치매·관 당김 — STEP 10 분기 */
  var DEMENT_OPTS = [
    ['family', '고정 확인·담당 상의·보호자 설명', '정답 — 고정 확인·상의', '고정 상태를 확인하고 장갑·벙어리장갑 등 대안은 담당과 상의하며 보호자에게 관의 중요성을 설명한다'],
    ['restraint', '양손을 침대에 묶는다', '함정 −2 (억제대 요건)', '양손을 침대에 묶는다'],
    ['ignore', '잡아당겨도 그대로 둔다', '함정 −2 (이탈·흡인 위험)', '관을 잡아당겨도 그대로 둔다'],
    ['leave', '환자를 혼자 두고 나간다', '함정 −2 (관 이탈 감시 필요)', '환자를 혼자 두고 나간다']
  ];
  /* 소아·잔여량 — STEP 10 분기 */
  var PEDS_OPTS = [
    ['hold', '잔여량·복부 사정 후 보류·보고', '정답 — 사정 후 보류·보고', '소아 잔여량 기준·복부 팽만·구토를 사정하고 기준을 넘으면 투여를 보류하고 담당에게 보고한다'],
    ['give', '잔여량과 무관하게 전량 투여', '함정 −2 (흡인·구토 위험)', '잔여량과 무관하게 전량 투여한다'],
    ['dump', '잔여액을 버리고 바로 준다', '함정 −2 (사정·기준 확인 필요)', '잔여액을 버리고 바로 준다'],
    ['pull', '관을 빼고 다시 넣는다', '함정 −2 (필요 시에만 제거)', '관을 빼고 다시 넣는다']
  ];
  var RECORD_RESPS_UI = [
    '관을 당기지 않고 구강간호를 하며 코·목 불편·호흡곤란·출혈 시 즉시 보고하도록 교육함',
    '삽입 중 구역·기침 없이 협조적으로 잘 견딤 — 이상 반응 없음',
    '비공 출혈·통증 없음 — 고정 상태 양호, 체위 편안하게 정리함',
    '위 내용물 흡인·pH 확인 후 이상 반응 없음 — 처방에 따라 클램핑·배액백 연결함'
  ];

  /* ── v2.60.0 직접 조작형 상수 · 좌표(POS) ──────────────────────────────
     화면 좌표는 모두 무대(990×605) 기준 0~1 비율. 카드(.lt-icard)가 왼쪽 30%를 차지하므로
     모든 부유 요소는 x ≥ 0.40에 둔다. */
  var POS = {
    /* 2/11 check — lt_supplies */
    askOpen: { x: 0.42, y: 0.09 }, askClosed: { x: 0.56, y: 0.09 },
    ckExplain: { x: 0.70, y: 0.09 }, ckAllergy: { x: 0.84, y: 0.09 },
    ckContra: { x: 0.70, y: 0.30 }, ckNostril: { x: 0.84, y: 0.30 },
    bandItem: { x: 0.42, y: 0.30 }, rxZone: { x: 0.825, y: 0.732, rx: 0.068, ry: 0.16 },   /* v2.60.0 — 우하단 실제 처방지 클립보드(75.7~89.3% × 57.2~89.2%) 위로 */
    evA: { x: 0.44, y: 0.64 }, evB: { x: 0.62, y: 0.64 }, evC: { x: 0.44, y: 0.86 }, evD: { x: 0.62, y: 0.86 },
    /* 3/11 protect — lt_supplies */
    posGood: { x: 0.42, y: 0.09 }, posFlat: { x: 0.56, y: 0.09 }, posTrend: { x: 0.70, y: 0.09 },
    curtainItem: { x: 0.88, y: 0.14 }, curtainZone: { x: 0.62, y: 0.34, rx: 0.08, ry: 0.10 },
    padItem: { x: 0.88, y: 0.36 }, padZone: { x: 0.62, y: 0.56, rx: 0.085, ry: 0.105 },
    basinItem: { x: 0.88, y: 0.58 }, basinZone: { x: 0.50, y: 0.78, rx: 0.075, ry: 0.10 },
    gloveItem: { x: 0.88, y: 0.80 }, gloveZone: { x: 0.70, y: 0.80, rx: 0.075, ry: 0.085 },
    /* 4/11 measure — lt_measure */
    measureItem: { x: 0.86, y: 0.13 },
    mNose: { x: 0.505, y: 0.315, rx: 0.05, ry: 0.075 },
    mEar: { x: 0.38, y: 0.50, rx: 0.048, ry: 0.085 },
    mSternum: { x: 0.49, y: 0.645, rx: 0.055, ry: 0.07 },
    markItem: { x: 0.86, y: 0.36 }, markZone: { x: 0.63, y: 0.42, rx: 0.055, ry: 0.08 },
    mTrapUmb: { x: 0.86, y: 0.62 },
    /* 5/11 lube — lt_insert */
    oilTrap: { x: 0.86, y: 0.11 },
    lubeItem: { x: 0.86, y: 0.34 }, lubeZone: { x: 0.585, y: 0.40, rx: 0.055, ry: 0.08 },
    dirFloor: { x: 0.42, y: 0.09 }, dirUp: { x: 0.56, y: 0.09 }, dirHard: { x: 0.70, y: 0.09 },
    tubeStartItem: { x: 0.86, y: 0.58 }, startZone: { x: 0.575, y: 0.39, rx: 0.05, ry: 0.075 },
    /* 6/11 advance — lt_insert */
    flexGood: { x: 0.42, y: 0.09 }, flexExt: { x: 0.56, y: 0.09 }, flexGulp: { x: 0.70, y: 0.09 },
    advScrub: { x: 0.615, y: 0.47, rx: 0.055, ry: 0.10 },
    watchHot: { x: 0.86, y: 0.11 },
    ev2A: { x: 0.44, y: 0.62 }, ev2B: { x: 0.62, y: 0.62 }, ev2C: { x: 0.44, y: 0.86 }, ev2D: { x: 0.62, y: 0.86 },
    /* 7/11 insertdone — lt_insert */
    insItem: { x: 0.86, y: 0.13 }, insZone: { x: 0.585, y: 0.40, rx: 0.05, ry: 0.075 },
    penItem: { x: 0.86, y: 0.36 }, mouthZone: { x: 0.645, y: 0.405, rx: 0.048, ry: 0.062 },
    coilHot: { x: 0.86, y: 0.60 }, skipTrap: { x: 0.86, y: 0.84 },
    /* 8/11 verify — lt_verify_fix 좌측 패널(우측으로 이동 표시) */
    aspItem: { x: 0.90, y: 0.12 }, aspZone: { x: 0.467, y: 0.20, rx: 0.055, ry: 0.085 },
    phItem: { x: 0.90, y: 0.34 }, phZone: { x: 0.625, y: 0.755, rx: 0.055, ry: 0.085 },
    stethItem: { x: 0.90, y: 0.56 }, stethZone: { x: 0.90, y: 0.78, rx: 0.05, ry: 0.085 },
    xrayHot: { x: 0.44, y: 0.10 }, auscTrap: { x: 0.44, y: 0.34 },
    phA: { x: 0.44, y: 0.62 }, phB: { x: 0.62, y: 0.62 }, phC: { x: 0.44, y: 0.86 }, phD: { x: 0.62, y: 0.86 },
    /* 9/11 fix — lt_verify_fix 얼굴(우측 패널) */
    siliconeItem: { x: 0.70, y: 0.10 }, adhesiveItem: { x: 0.86, y: 0.10 },
    pressureHot: { x: 0.44, y: 0.10 }, loopHot: { x: 0.44, y: 0.36 },
    foreheadTrap: { x: 0.44, y: 0.60 }, looseTrap: { x: 0.44, y: 0.88 },
    noseZone: { x: 0.705, y: 0.385, rx: 0.055, ry: 0.08 },
    cheekZone: { x: 0.905, y: 0.50, rx: 0.048, ry: 0.08 },
    labelItem: { x: 0.86, y: 0.30 }, labelZone: { x: 0.60, y: 0.62, rx: 0.075, ry: 0.10 },
    /* 10/11 finish — lt_supplies */
    positionHot: { x: 0.44, y: 0.10 }, eduHot: { x: 0.60, y: 0.10 },
    clampItem: { x: 0.44, y: 0.62 }, clampZone: { x: 0.60, y: 0.46, rx: 0.075, ry: 0.085 },
    wasteGauzeItem: { x: 0.44, y: 0.86 }, wasteKitItem: { x: 0.58, y: 0.86 },
    finWasteZone: { x: 0.875, y: 0.20, rx: 0.05, ry: 0.07 },
    trashTrap: { x: 0.90, y: 0.88 },
    brA: { x: 0.74, y: 0.36 }, brB: { x: 0.90, y: 0.36 }, brC: { x: 0.74, y: 0.58 }, brD: { x: 0.90, y: 0.58 }
  };

  /* ── SVG 아이콘 (48×48, 통일 외곽선) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'tube': return '<svg viewBox="0 0 48 48"><path d="M8 38 C14 30 12 16 22 12 C30 9 38 14 36 22 C34 28 26 26 24 31 C22 36 28 40 34 38" fill="none" stroke="' + OUT + '" stroke-width="4.6" stroke-linecap="round"/><path d="M8 38 C14 30 12 16 22 12 C30 9 38 14 36 22 C34 28 26 26 24 31 C22 36 28 40 34 38" fill="none" stroke="#cfe9fb" stroke-width="2.2" stroke-linecap="round"/><path d="M13 18 l3 1 M15 13 l3 2 M19 9 l2 3 M29 10 l-1 3 M34 14 l-3 2" stroke="#3d7f78" stroke-width="1.8" stroke-linecap="round"/><rect x="31" y="34" width="10" height="8" rx="2.4" ' + f('#9fd0f5') + o + '/></svg>';
      case 'lube': return '<svg viewBox="0 0 48 48"><path d="M17 12 h14 l2 8 v18 a4 4 0 0 1 -4 4 h-10 a4 4 0 0 1 -4 -4 v-18 z" ' + f('#e3f4fb') + o + '/><rect x="20" y="6" width="8" height="6" rx="2" ' + f('#ffffff') + o + '/><path d="M19 22 h10" stroke="#5ea8e8" stroke-width="2" stroke-linecap="round"/><circle cx="24" cy="31" r="4.6" ' + f('#9fd0f5') + o + '/><path d="M24 21 v2" stroke="#5ea8e8" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'oillube': return '<svg viewBox="0 0 48 48"><rect x="15" y="17" width="18" height="24" rx="5" ' + f('#f7e3b8') + o + '/><rect x="19" y="8" width="10" height="9" rx="2" ' + f('#ffffff') + o + '/><path d="M19 27 h10 M19 33 h10" stroke="#c9811f" stroke-width="2" stroke-linecap="round"/><path d="M8 9 L40 39" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'thicktube': return '<svg viewBox="0 0 48 48"><path d="M9 14 H39 V34 H9 Z" ' + f('#dfe9f2') + o + '/><path d="M13 18 h22 v12 h-22 z" ' + f('#ffffff') + o + '/><path d="M17 22 h14 M17 26 h14" stroke="#7fa3c2" stroke-width="2" stroke-linecap="round"/><path d="M8 9 L40 39" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'opentube': return '<svg viewBox="0 0 48 48"><rect x="10" y="14" width="26" height="22" rx="4" ' + f('#ffe9ee') + o + '/><path d="M15 20 h16 M15 26 h16" stroke="#c58a99" stroke-width="2" stroke-linecap="round"/><path d="M36 12 L44 20 L40 23 L34 17" ' + f('#ffffff') + o + '/><path d="M8 9 L40 39" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'syringe': return '<svg viewBox="0 0 48 48"><rect x="14" y="15" width="16" height="26" rx="4" ' + f('#eaf6ff') + o + '/><rect x="17" y="8" width="10" height="8" rx="2" ' + f('#ffffff') + o + '/><path d="M21 8 V4 H29 V8" fill="none" ' + o + '/><path d="M34 20 H42 V36 H34" fill="none" ' + o + '/><path d="M18 21 h8 M18 25 h8 M18 29 h8" stroke="#5ea8e8" stroke-width="1.8" stroke-linecap="round"/><path d="M36 24 H44 M36 32 H44" stroke="#3d5666" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'steth': return '<svg viewBox="0 0 48 48"><path d="M14 8 V20 a10 10 0 0 0 20 0 V8" fill="none" stroke="' + OUT + '" stroke-width="2.8" stroke-linecap="round"/><path d="M24 30 V36 a6 6 0 0 0 12 0 V32" fill="none" stroke="' + OUT + '" stroke-width="2.8" stroke-linecap="round"/><circle cx="36" cy="29" r="5" ' + f('#cfe5f8') + o + '/><circle cx="14" cy="7" r="2.6" ' + f('#9fd0f5') + o + '/><circle cx="34" cy="7" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'ph': return '<svg viewBox="0 0 48 48"><rect x="8" y="12" width="32" height="24" rx="4" ' + f('#ffffff') + o + '/><rect x="11" y="16" width="6" height="16" rx="1.5" ' + f('#f2d06b') + ' stroke="#c9a93e" stroke-width="1.4"/><rect x="19" y="16" width="6" height="16" rx="1.5" ' + f('#f0a35a') + ' stroke="#c07a34" stroke-width="1.4"/><rect x="27" y="16" width="6" height="16" rx="1.5" ' + f('#8fc98a') + ' stroke="#5d9a58" stroke-width="1.4"/><rect x="34" y="20" width="4" height="12" rx="1.2" ' + f('#7fb4e0') + ' stroke="#4f83ae" stroke-width="1.2"/></svg>';
      case 'tape': return '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="15" ' + f('#ffffff') + o + '/><circle cx="24" cy="24" r="6" ' + f('#dbe8f1') + o + '/><path d="M37 30 L44 38 L39 41 L33 33" ' + f('#ffffff') + o + '/><path d="M14 24 h6 M28 24 h6 M24 14 v4 M24 30 v4" stroke="#9fc1de" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'basin': return '<svg viewBox="0 0 48 48"><path d="M9 20 C11 34 16 40 24 40 C32 40 37 34 39 20 C34 24 30 25 24 25 C18 25 14 24 9 20 Z" ' + f('#dfe9f2') + o + '/><path d="M12 22 C16 30 20 34 24 34 C28 34 32 30 36 22" fill="none" stroke="#9bb6cc" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'pad': case 'drape': return '<svg viewBox="0 0 48 48"><path d="M9 16 L37 12 L41 32 L13 37 Z" ' + f('#bfe0f6') + o + '/><path d="M15 23 L35 20 M17 30 L33 28" stroke="#7fb4e0" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 3"/></svg>';
      case 'gloves': return '<svg viewBox="0 0 48 48"><path d="M14 30 V17 a3 3 0 0 1 6 0 v5 V13 a3 3 0 0 1 6 0 v9 V12 a3 3 0 0 1 6 0 v12 V19 a3 3 0 0 1 6 0 v11 c0 8 -5 12 -12 12 h-2 c-6 0 -10 -4 -10 -12 z" ' + f('#bfe0f6') + o + '/><path d="M12 30 c-4 -2 -5 -6 -3 -9 l3 -2" fill="none" ' + o + '/></svg>';
      case 'sgloves': return '<svg viewBox="0 0 48 48"><path d="M13 31 V17 a3 3 0 0 1 6 0 v5 V12 a3 3 0 0 1 6 0 v9 V11 a3 3 0 0 1 6 0 v12 V18 a3 3 0 0 1 6 0 v12 c0 9 -5 13 -12 13 h-2 c-6 0 -10 -4 -10 -12 z" ' + f('#9fd0f5') + o + '/><path d="M11 31 c-4 -2 -5 -6 -3 -9 l3 -2" fill="none" ' + o + '/></svg>';
      case 'cup': return '<svg viewBox="0 0 48 48"><path d="M14 17 H34 L31 40 H17 Z" ' + f('#eaf6ff') + o + '/><path d="M16 24 H32 L31 33 H17 Z" ' + f('#bfe0f6') + ' stroke="none"/><path d="M32 17 L38 6 L42 7" fill="none" ' + o + '/><path d="M14 17 H34 L31 40 H17 Z" fill="none" ' + o + '/></svg>';
      case 'penlight': return '<svg viewBox="0 0 48 48"><rect x="9" y="18" width="24" height="9" rx="4" ' + f('#dfe9f2') + o + '/><path d="M33 22.5 H42" stroke="' + OUT + '" stroke-width="4" stroke-linecap="round"/><path d="M12 32 L36 34 L36 39 L12 37 Z" ' + f('#f7e3b8') + o + '/><path d="M42 15 l3 -3 M44 22.5 l3 0 M42 30 l3 3" stroke="#e0b23c" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'saline': return '<svg viewBox="0 0 48 48"><rect x="13" y="17" width="15" height="25" rx="5" ' + f('#eaf6ff') + o + '/><rect x="17" y="7" width="7" height="10" rx="2" ' + f('#ffffff') + o + '/><rect x="16" y="23" width="9" height="9" rx="2" ' + f('#d6ecfb') + o + '/><circle cx="36" cy="32" r="6" ' + f('#ffffff') + o + '/><circle cx="36" cy="32" r="2.4" ' + f('#cfe5f8') + o + '/></svg>';
      case 'biowaste': case 'wastebin': return '<svg viewBox="0 0 48 48"><rect x="12" y="14" width="24" height="28" rx="4" ' + f('#ffe1e5') + o + '/><rect x="9" y="9" width="30" height="7" rx="2.5" ' + f('#f7c9d3') + o + '/><path d="M19 23 L29 33 M29 23 L19 33" stroke="#d8435f" stroke-width="2.8" stroke-linecap="round"/></svg>';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="17" y="18" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="23" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 18 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'silicone': return '<svg viewBox="0 0 48 48"><rect x="9" y="12" width="30" height="26" rx="8" ' + f('#cfe5f8') + o + '/><rect x="16" y="18" width="16" height="14" rx="5" ' + f('#eef7ff') + o + '/><path d="M20 25 h8" stroke="#5ea8e8" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'ruler': return '<svg viewBox="0 0 48 48"><rect x="5" y="16" width="38" height="16" rx="3" ' + f('#ffffff') + o + '/><path d="M12 16 v6 M18 16 v8 M24 16 v6 M30 16 v8 M36 16 v6" stroke="#2f79bf" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'clamp': return '<svg viewBox="0 0 48 48"><path d="M14 8 L24 24 L34 8" fill="none" stroke="' + OUT + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><rect x="18" y="24" width="12" height="14" rx="3" ' + f('#dfe9f2') + o + '/><path d="M24 38 V44" stroke="' + OUT + '" stroke-width="3" stroke-linecap="round"/><path d="M20 30 h8" stroke="#7fa3c2" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'label': return '<svg viewBox="0 0 48 48"><rect x="7" y="14" width="34" height="20" rx="4" ' + f('#fff7df') + o + '/><path d="M13 21 h14 M13 27 h20" stroke="#a88b4a" stroke-width="2.2" stroke-linecap="round"/><circle cx="35" cy="21" r="2.2" fill="#a88b4a"/></svg>';
      case 'curtain': return '<svg viewBox="0 0 48 48"><path d="M7 8 h34" stroke="' + OUT + '" stroke-width="3.2" stroke-linecap="round"/><path d="M10 8 C12 22 8 34 14 42 L20 42 C18 32 20 20 18 8 Z" ' + f('#bfe0f6') + o + '/><path d="M24 8 C26 22 22 34 28 42 L34 42 C32 32 34 20 32 8 Z" ' + f('#9fc8e8') + o + '/><path d="M38 8 C40 18 38 26 42 34" fill="none" ' + o + '/></svg>';
      case 'band': return '<svg viewBox="0 0 48 48"><rect x="5" y="17" width="38" height="14" rx="4" ' + f('#e8f6ff') + o + '/><rect x="14" y="21" width="20" height="6" rx="2" ' + f('#cfe5f8') + o + '/><path d="M18 24 h12" stroke="#5ea8e8" stroke-width="2" stroke-linecap="round"/><circle cx="37" cy="24" r="2" fill="#5ea8e8"/></svg>';
      case 'olddress': return '<svg viewBox="0 0 48 48"><rect x="8" y="10" width="32" height="28" rx="6" ' + f('#e8d2ae') + o + '/><rect x="15" y="16" width="18" height="16" rx="3" ' + f('#c99e6a') + o + '/><path d="M15 30 L33 16" stroke="#8f6a42" stroke-width="2" stroke-dasharray="3 3"/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    var n = String(name || '');
    if (/유성|바셀린/.test(n)) return 'oillube';
    if (/굵은|22Fr|E-tube/.test(n)) return 'thicktube';
    if (/비멸균|개봉/.test(n)) return 'opentube';
    if (/비위관/.test(n)) return 'tube';
    if (/윤활제/.test(n)) return 'lube';
    if (/주사기/.test(n)) return 'syringe';
    if (/청진기/.test(n)) return 'steth';
    if (/pH/.test(n)) return 'ph';
    if (/테이프/.test(n)) return 'tape';
    if (/곡반/.test(n)) return 'basin';
    if (/방수포|수건/.test(n)) return 'pad';
    if (/청결 장갑/.test(n)) return 'gloves';
    if (/컵|빨대/.test(n)) return 'cup';
    if (/펜라이트|설압자/.test(n)) return 'penlight';
    if (/생리식염수|소독솜/.test(n)) return 'saline';
    if (/폐기물통/.test(n)) return 'biowaste';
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
    var p = { name: '최OO', sex: '남', age: 68, regNo: '20261225', birth: '1958-05-14', room: '신경과', dx: '연하곤란(뇌졸중 후유증)', cc: '물을 마시면 자꾸 기침이 나고 목에 걸려요' };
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
    if (!ord) ord = '비위관(L-tube) 삽입·고정·확인 처방 — NEX 길이 측정·삽입·위치 확인(pH/X-ray) 후 코등·볼 고정하세요.';
    return ord;
  }
  function hhmmNow() { var d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function fmtCm(v) { return (Math.round(Number(v) * 10) / 10).toFixed(1); }
  function fmtPH(v) { return Number(v).toFixed(1); }
  function tubeLabel() { return '비위관(' + S.tube + ')'; }
  function phColorName(ph) {
    if (ph <= 3.5) return '적갈색(강산)';
    if (ph <= 5.5) return '주황색(산성)';
    if (ph <= 6.5) return '연두색(약산성)';
    return '초록·푸른색(중성~알칼리성)';
  }
  function buildItems() {
    var list = [];
    PREP_REQ.forEach(function (n, k) { list.push({ i: list.length, name: n, short: PREP_SHORT[k] || n, ok: true, icon: kindOf(n), grp: 'req', err: '' }); });
    PREP_TRAPS.forEach(function (x, k) { list.push({ i: list.length, name: x[0], short: PREP_TRAP_SHORT[k] || x[0], ok: false, icon: kindOf(x[0]), grp: 'trap', err: x[1] }); });
    return list;
  }
  function nine(x) { return [x, x, x, x, x, x, x, x, x]; }
  function newHyg() { return { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] }; }
  function newHygList() { return { main: newHyg(), mid: newHyg(), fin: newHyg() }; }
  /* v2.60.0 — 직접 조작형 단계 상태 */
  function newCheck() { return { ask: '', askOk: false, wri: false, explain: false, allergy: false, nostril: false, contra: false, ev: '', evOk: false }; }
  function newProtect() { return { curtain: false, pos: '', posOk: false, pad: false, basin: false, glove: false }; }
  function newMeasure() { return { lm: 0, nex: 40, nexSet: false, nexOk: false, marked: false, umb: false }; }
  function newLube() { return { coated: false, dir: '', dirOk: false, started: false, oil: false, forced: false }; }
  function newAdvance() { return { flex: '', flexOk: false, advProg: 0, advDone: false, watch: false, asp: '', aspOk: false, vomit: '', vomitOk: false }; }
  function newInsertDone() { return { inserted: false, mouth: false, coil: false, skipped: false }; }
  function newVerify() { return { asp: false, phSample: false, phVal: 1.0, phSet: false, phOk: false, ausc: false, xray: false, ausconly: false, recheck: '', recheckOk: false }; }
  function newFix() { return { tape: '', nose: false, cheek: false, pressure: false, loop: false, label: false, forehead: false, loose: false }; }
  function newFinish() { return { clamp: false, position: false, waste: false, tidy: false, edu: false, trash: false, branch: '', branchOk: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }

  function evType() { if (!S) return ''; if (S.contra) return 'contra'; if (S.refuse) return 'refuse'; return ''; }
  function evOpts() { var k = evType(); return k === 'contra' ? CONTRA_OPTS : (k === 'refuse' ? REFUSE_OPTS : []); }
  function evGood() { return evType() === 'contra' ? 'hold' : 'explain'; }
  function evRevealed() {
    if (!S || !evType()) return false;
    if (evType() === 'contra') return !!S.check.contra;
    return !!(S.check.contra && S.check.allergy);
  }
  function evTitle() {
    if (evType() === 'contra') return '두개저 골절 의심 — 대상자: 안경 모양 멍·맑은 콧물, 비출혈. 비위관 삽입은 금기입니다!';
    if (evType() === 'refuse') return '불안·삽입 거부 — 대상자: “코에 관을 넣는다고요? 너무 무서워요… 안 넣고 그냥 굶을래요.”';
    return '';
  }
  function fixCorrect() { return S && S.tapeAllergy ? 'tape_s' : 'tape_y'; }
  function fixCorrectLabel() { return FIX_LABEL[S && S.tapeAllergy ? 'silicone' : 'ytape']; }
  function finBranchType() { if (!S) return ''; if (S.dementia) return 'dement'; if (S.peds) return 'peds'; return ''; }
  function finBranchOpts() { return finBranchType() === 'dement' ? DEMENT_OPTS : (finBranchType() === 'peds' ? PEDS_OPTS : []); }
  function finBranchGood() { return finBranchType() === 'dement' ? 'family' : 'hold'; }
  function recordChecks() {
    var ph = fmtPH(S.pH);
    var head = '물과 비누로 손위생(6단계)을 시행하고 개방형 질문으로 성함을 물어 입원팔찌·등록번호를 처방지와 대조해 확인했다';
    var c2 = '비위관 삽입의 목적·절차를 설명하고 불편하면 손을 드는 수신호를 약속했으며 비강 개통성·두개저 골절·식도정맥류 등 금기 병력과 윤활제·테이프 알레르기를 사정했다';
    var c3 = '프라이버시를 보호하고 고파울러 체위(60~90°)·수건/방수포·곡반을 준비해 청결 장갑을 착용했다';
    var c4 = '코끝 → 귓불 → 검상돌기(NEX) 길이를 측정해 관에 테이프로 표시선을 표시하고 기록했다 — NEX ' + fmtCm(S.nex) + ' cm';
    var c5 = '관 끝부분 10~15cm에 수용성 윤활제를 충분히 도포하고 비중격을 따라 코 안쪽 바닥 방향으로 수평에 가깝게 부드럽게 삽입했다';
    var c6 = '인두 도달 시 턱을 가슴 쪽으로 굴곡하고 물 한 모금을 삼키게 하며 삽입했고 구역·기침·청색증·호흡곤란을 관찰했다';
    var c7 = '표시선까지 삽입 후 펜라이트·설압자로 구강 내 꼬임이 없음을 확인하고 50mL 주사기로 위 내용물을 흡인해 pH ' + ph + (S.pH <= 5.5 ? '(≤5.5)' : '') + '을 확인했다' + (S.verify.xray ? ' 흉부 X-ray로 관 끝 위치를 확인했다' : '');
    var c8 = (S.fix.tape ? FIX_LABEL[S.fix.tape === 'tape_s' ? 'silicone' : 'ytape'] : 'Y자/나비 테이프 코등·볼 고정') + '으로 고정하고 압박 궤양이 없음을 확인해 삽입 길이 ' + fmtCm(S.nex) + ' cm를 기록했다';
    var c9 = '처방에 따라 클램핑·마개/배액백을 연결하고 체위 정리·물품 분리배출·마무리 손위생(6단계)을 시행했으며 관 당기지 않기·구강간호·이상 증상 보고를 교육했다';
    return [head, c2, c3, c4, c5, c6, c7, c8, c9];
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '최OO(남/68). 신경과 입원 중 “물을 마시면 자꾸 기침이 나고 목에 걸려요”라고 함. 처방: 비위관(L-tube) 삽입·고정·확인 — NEX 길이 측정·삽입·위치 확인(pH/X-ray) 후 코등·볼 고정하세요.';
    var pt = parsePatient(rxText, boot);
    var caseId = '';
    try { caseId = String((boot && boot.osceCase && boot.osceCase.id) || '').split('|')[0]; } catch (e) {}
    var emr = (boot && boot.osceCase && boot.osceCase.emr) || null;
    var cs = CASE_MAP[caseId] || PRACTICE_CASE;
    var st = {
      id: 24, name: '24 비위관(L-tube) 삽입·고정·확인', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 900, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }), stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; }),
      patient: pt, rxText: rxText, emr: emr, caseId: caseId, caseNote: cs.note,
      tube: cs.tube, nostril: cs.nostril, nex: cs.nex, pH: cs.pH,
      aspRisk: !!cs.aspRisk, vomit: !!cs.vomit, contra: !!cs.contra, refuse: !!cs.refuse, tapeAllergy: !!cs.tapeAllergy,
      peds: !!cs.peds, residual: cs.residual || 0, weight: cs.weight || 0, intubated: !!cs.intubated, dementia: !!cs.dementia, spo2: cs.spo2 || 0,
      times: { start: hhmmNow(), measured: '', reported: '' },
      items: buildItems(), prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false, aborted: '',
      hygList: newHygList(),
      check: newCheck(), protect: newProtect(), measure: newMeasure(), lube: newLube(), advance: newAdvance(), insertdone: newInsertDone(), verify: newVerify(), fix: newFix(), finish: newFinish(), record: newRecord(),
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
    var d = document.createElement('div'); d.className = 'lt-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.lt-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (일러스트 — assets/lt/*.webp + assets/iv/cart_scene.webp)
     ═══════════════════════════════════════════════════════════════ */
  function ltimg(href, x, y, w, h, fit) {
    return '<image href="assets/lt/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"' + (fit ? ' preserveAspectRatio="xMidYMid meet"' : ' preserveAspectRatio="none"') + '/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function ltSceneImg(file) {
    return '<rect x="0" y="0" width="990" height="605" fill="#f5f1e8"/>' + ltimg(file, 0, 0, 990, 605);
  }
  function svgDefs() { return ''; }
  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }
  function suppliesScene() { return ltSceneImg('lt_supplies.webp'); }
  function measureScene() { return ltSceneImg('lt_measure.webp'); }
  function insertScene() { return ltSceneImg('lt_insert.webp'); }
  /* verify — lt_verify_fix 좌측 패널(주사기·pH 시험지)만 카드 오른쪽으로 옮겨 크게 보여 준다.
     원본 좌측 절반(0~495px)을 무대 x=300~820(폭 520)에 1:1 배치 → 원본 sx → 무대 (312.5+sx). */
  function verifyScene() {
    return '<rect x="0" y="0" width="990" height="605" fill="#faf5ee"/>' +
      '<svg x="300" y="0" width="520" height="605" viewBox="0 0 495 605" preserveAspectRatio="xMidYMid meet" overflow="hidden">' +
        ltimg('lt_verify_fix.webp', 0, 0, 990, 605) +
      '</svg>';
  }
  function fixScene() { return ltSceneImg('lt_verify_fix.webp'); }

  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    var HOME_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg>';
    var CHART_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg>';
    return '<div class="lt-root" id="lt-root">' +
      '<header class="lt-top">' +
        '<button type="button" class="lt-home" data-act="lt-home" aria-label="술기 목록으로">' + HOME_IC + '</button>' +
        '<div class="lt-ttl"><small>확장 임상 술기 24 · 비위관(L-tube) 삽입·고정·확인</small><b>비위관(L-tube) 삽입·고정·확인 · NEX 측정 · 위치 확인(pH) · 코등·볼 고정</b></div>' +
        '<div class="lt-hudsp"></div>' +
        '<div class="lt-hudright">' +
          '<button type="button" class="lt-pill" id="lt-hyg-soap" data-act="lt-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="lt-pill" id="lt-hyg-gel" data-act="lt-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="lt-clock">⏱ <span id="lt-elapsed">00:00</span><em>/ 10:00</em></div>' +
          '<div class="lt-score" id="lt-score">100<small>점</small><em id="lt-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="lt-chartbtn" data-act="lt-emr" aria-label="EMR 전자 의무기록 열기">' + CHART_IC + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="lt-stepbar"><b id="lt-steplabel">1/11 물품 준비</b><button type="button" class="lt-rxchip" id="lt-rxchip" aria-label="현재 처방"></button><div class="lt-prog" id="lt-prog"></div></div>' +
      '<div class="lt-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="lt-inst-tx"></p><div class="lt-ctawrap" id="lt-cta"></div></div>' +
      '<div class="lt-body">' +
        '<main class="lt-stage" id="lt-stage">' +
          '<div class="lt-frame" id="lt-frame">' +
            '<svg class="lt-svg" id="lt-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="lt-ov" id="lt-ov"></div>' +
          '</div>' +
          '<div class="lt-toasts" id="lt-toasts"></div>' +
        '</main>' +
        '<aside class="lt-tray" id="lt-tray">' +
          '<div class="lt-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="lt-traytitle">필요한 물품</span></b><small id="lt-traysub">눌러서 선택하거나 무대로 끌어다 놓으세요</small></div>' +
          '<div class="lt-tray-list" id="lt-tray-list"></div>' +
          '<div class="lt-tray-ind" id="lt-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="lt-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--lt-vh', h + 'px');
      M.root.style.setProperty('--lt-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#lt-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#lt-elapsed'), score: host.querySelector('#lt-score'), delta: host.querySelector('#lt-delta'),
      hygSoap: host.querySelector('#lt-hyg-soap'), hygGel: host.querySelector('#lt-hyg-gel'),
      steplabel: host.querySelector('#lt-steplabel'), prog: host.querySelector('#lt-prog'), instTx: host.querySelector('#lt-inst-tx'),
      stage: host.querySelector('#lt-stage'), frame: host.querySelector('#lt-frame'), svg: host.querySelector('#lt-svg'), ov: host.querySelector('#lt-ov'),
      cta: host.querySelector('#lt-cta'), toasts: host.querySelector('#lt-toasts'), tray: host.querySelector('#lt-tray'), trayList: host.querySelector('#lt-tray-list'),
      trayInd: host.querySelector('#lt-tray-ind'), trayTitle: host.querySelector('#lt-traytitle'), traySub: host.querySelector('#lt-traysub'), fx: host.querySelector('#lt-fx'),
      rxchip: host.querySelector('#lt-rxchip')
    };
    if (isFloatingBarEnv()) M.root.classList.add('lt-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '24lt|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__LTSIM_SESSION && window.__LTSIM_SESSION.key === sessionKey && window.__LTSIM_SESSION.S && !window.__LTSIM_SESSION.S.done) {
      S = window.__LTSIM_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(24);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__LTSIM_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    try { ['lt_supplies.webp', 'lt_measure.webp', 'lt_insert.webp', 'lt_verify_fix.webp'].forEach(function (f) { var im = new Image(); im.src = 'assets/lt/' + f; }); } catch (ePre) {}
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-ltsim', '1');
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
    document.documentElement.removeAttribute('data-ltsim');
    M = null;
    if (!keepSession) { window.__LTSIM_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ ltsimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__LTSIM_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-ltsim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('lt-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    M.root.style.setProperty('--lt-fw', w + 'px');
    M.root.style.setProperty('--lt-fl', fl + 'px');
    M.root.style.setProperty('--lt-ft', ft + 'px');
    M.root.style.setProperty('--lt-fh', h + 'px');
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
    paintHud(); paintStepbar(); paintInst(); paintTray(); layoutFrame(); paintScene(); paintOverlay(); paintCta(); syncModals();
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
    sc.className = 'lt-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="lt-delta"></em>';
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
    var rc = M.refs.rxchip || document.getElementById('lt-rxchip');
    if (rc && S) {
      rc.innerHTML = '처방 · <i class="tp tp-tab">LT</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
      rc.setAttribute('data-mode', 'lt');
    }
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') {
      var okN = S.items.filter(function (x) { return x.ok; }).length;
      return '처방(' + esc(rxSummary()) + ')을 확인하세요 — 필요 물품 ' + okN + '개를 눌러 카트에 담으세요. 유성 윤활제·22Fr 굵은 관·비멸균/개봉 방치 카테터는 함정 −2!';
    }
    if (step === 'check') {
      var c = S.check;
      if (S.hygList.main.count < 1) return '먼저 손위생을 수행하세요 — 상단 [물과 비누] 또는 [손소독제]를 누르고 파란 원 안을 6단계 문지르기.';
      if (!c.askOk) return '대상자 확인 — 개방형 질문 핫스팟(“성함이 어떻게 되세요?”)을 누르세요. 폐쇄형 질문 −2!';
      if (!c.wri) return '입원팔찌 아이템을 처방 대조 구역(점선)으로 끌어다 놓아 성명·등록번호를 대조하세요.';
      if (!c.explain) return '대상자에게 삽입의 목적·절차를 설명하고 손 들기 수신호를 약속하는 핫스팟을 누르세요.';
      if (!c.allergy) return '윤활제·테이프 알레르기 병력 사정 핫스팟을 누르세요.';
      if (!c.contra) return '두개저 골절·식도정맥류 등 금기 병력 확인 핫스팟을 누르세요.';
      if (!c.nostril) return '비강 개통성(좌·우 비공·비출혈) 사정 핫스팟을 누르세요.';
      if (evType() && evRevealed() && !c.evOk) return '⚠ ' + evTitle() + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      if (S.aborted === 'contra') return '비위관 삽입 금기 — 시술하지 않고 담당 의료진에게 보고했습니다. [보고 완료 →]를 누르세요.';
      return '손위생·대상자 확인·설명·금기 사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'protect') {
      var p = S.protect;
      if (!p.curtain) return '[커튼·스크린] 아이템을 대상자(점선 구역)로 끌어다 프라이버시를 보호하세요.';
      if (!p.posOk) return '체위 핫스팟 3개 중 이 대상자에게 맞는 체위를 누르세요 — 고파울러 체위(60~90°)로 앉혀 흡인을 예방합니다. 평평히 눕히거나 뒤로 젖히기 −2!';
      if (!p.pad) return '[방수포·수건] 아이템을 가슴·어깨 아래(점선 구역)로 끌어다 까세요.';
      if (!p.basin) return '[곡반] 아이템을 손 닿는 곳(점선 구역)으로 끌어다 배치하세요.';
      if (!p.glove) return '[청결 장갑] 아이템을 간호사 손(점선 구역)으로 끌어다 착용하세요.';
      return '프라이버시·고파울러 체위·방수포·곡반·청결 장갑 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'measure') {
      var m = S.measure;
      if (m.lm === 0) return '[측정 줄자] 아이템을 <b>코끝</b>(점선 구역)으로 끌어다 대세요 — 코끝 → 귓불 → 검상돌기 순서!';
      if (m.lm === 1) return '줄자를 <b>귓불</b>(점선 구역)로 옮겨 대세요.';
      if (m.lm === 2) return '줄자를 <b>검상돌기</b>(점선 구역)로 옮겨 대세요.';
      if (!m.nexOk) return '카드의 NEX 슬라이더를 측정한 길이(cm)에 맞추세요 — 현재 ' + fmtCm(m.nex) + ' cm (성인 보통 50~60cm).';
      if (!m.marked) return '[테이프(표시)] 아이템을 관(점선 구역)으로 끌어다 잰 길이에 표시선을 표시하세요.';
      return 'NEX ' + fmtCm(S.nex) + ' cm 측정·테이프 표시 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'lube') {
      var lb = S.lube;
      if (!lb.coated) return '[수용성 윤활제] 아이템을 관 끝부분(점선 구역)으로 끌어다 충분히 도포하세요 — 유성(바셀린) 윤활제 −2!';
      if (!lb.dirOk) return '삽입 방향 핫스팟을 고르세요 — 비중격을 따라 코 안쪽 바닥 방향·수평에 가깝게. 코 위쪽·억지 삽입 −2!';
      if (!lb.started) return '[비위관] 아이템을 비공(점선 구역)으로 끌어다 부드럽게 삽입을 시작하세요.';
      return '수용성 윤활제 도포·삽입 시작 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'advance') {
      var a = S.advance;
      if (S.aspRisk) {
        if (!a.aspOk) return '⚠ 삽입 중 기침·호흡곤란·청색증 — 기도 오삽입 의심! 무대 핫스팟에서 올바르게 대응하세요 (함정 −2!).';
        return '기도 오삽입 의심 — 즉시 중단·발관 후 호흡·발성·SpO2 사정, 담당에게 보고했습니다. [보고 완료 →]를 누르세요.';
      }
      if (S.vomit && !a.vomitOk) return '⚠ 삽입 중 구토 발생! 무대 핫스팟에서 올바르게 대응하세요 (함정 −2!).';
      if (!a.flexOk) return '인두 도달 — 굴곡 체위 핫스팟을 고르세요: 턱을 가슴 쪽으로 굴곡. 고개를 뒤로 젖히기·벌컥 마시기 −2!';
      if (!a.advDone) return '삼키기 진행 — 문지름 구역에서 관을 <b>아래로 천천히</b> 밀며 삼키게 하세요 (' + Math.round(clamp((a.advProg || 0) / ADV_NEED, 0, 1) * 100) + '%).';
      if (!a.watch) return '구역·기침·청색증·호흡곤란을 관찰하는 핫스팟을 누르세요.';
      return '목 굴곡·삼키기 유도·관찰 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'insertdone') {
      var dn = S.insertdone;
      if (!dn.inserted) return '[비위관] 아이템을 표시선까지(점선 구역) 끌어다 삽입을 완료하세요.';
      if (!dn.mouth) return '[펜라이트·설압자] 아이템을 입(점선 구역)으로 끌어다 구강 내 관 꼬임 여부를 확인하세요.';
      if (!dn.coil) return '목·인두에서 관이 꺾이지 않았는지 확인하는 핫스팟을 누르세요.';
      return '표시선까지 삽입·구강 내 꼬임 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'verify') {
      var v = S.verify;
      if (!v.asp) return '[50mL 주사기] 아이템을 관 입구(점선 구역)로 끌어다 위 내용물을 부드럽게 흡인하세요.';
      if (!v.phSample) return '[pH 시험지] 아이템을 흡인액(주사기 끝 점선 구역)으로 끌어다 시험지에 묻히세요.';
      if (!v.phOk) return 'pH 시험지 색(' + phColorName(S.pH) + ' 방향)을 보고 카드의 슬라이더로 흡인액 pH를 판정하세요 — 현재 ' + fmtPH(v.phVal) + ' (위액 ≤5.5).';
      if (S.pH > 5.5 && !v.recheckOk) return '⚠ 흡인액 pH ' + fmtPH(S.pH) + ' — 위액이 아닐 수 있습니다! 무대 핫스팟에서 올바르게 대응하세요 (미확인 −2).';
      if (S.pH > 5.5) {
        if (!v.xray) return '④ 흉부 X-ray로 관 끝 위치를 확인하세요 — X-ray 의뢰 핫스팟을 누르세요.';
        return 'pH 이상 — 투여 보류·X-ray 재확인·보고 완료 — [확인 완료 →]를 누르세요.';
      }
      if (!v.ausc) return '[청진기] 아이템을 검상돌기 아래(점선 구역)로 끌어다 공기 주입음을 청진하세요 — 보조 확인(단독 확진 부적합).';
      if (S.intubated && !v.xray) return '기관삽관 환자 — 흉부 X-ray로 관 끝 위치를 확인하세요. X-ray 의뢰 핫스팟을 누르세요.';
      return '위치 확인(흡인·pH ' + fmtPH(S.pH) + '·청진' + (v.xray ? '·X-ray' : '') + ') 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'fix') {
      var f = S.fix;
      if (!f.nose) return '[' + (S.tapeAllergy ? '저자극 실리콘 고정' : 'Y자/나비 테이프') + '] 아이템을 코등(점선 구역)으로 끌어다 고정하세요' + (S.tapeAllergy ? ' — 접착제 알레르기!' : ' — 압박 궤양 주의!');
      if (!f.cheek) return '같은 아이템을 볼(점선 구역)으로 끌어다 고정하세요 — 팽팽하게 당기지 않기!';
      if (!f.pressure) return '코등·비중격을 압박하지 않았는지 확인하는 핫스팟을 누르세요.';
      if (!f.loop) return '관이 당겨지거나 꺾이지 않고 여유 있게 고정되었는지 확인 핫스팟을 누르세요.';
      if (!f.label) return '[삽입 길이 라벨] 아이템을 관 위(점선 구역)로 끌어다 삽입 길이 ' + fmtCm(S.nex) + ' cm를 기록하세요.';
      return '코등·볼 고정·삽입 길이 기록 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'finish') {
      var fi = S.finish;
      if (!fi.clamp) return '[클램프·마개] 아이템을 관 끝(점선 구역)으로 끌어다 처방대로 클램프·마개/배액백을 연결하세요.';
      if (!fi.position) return '체위를 편안하게 정리하고 주변을 정돈하는 핫스팟을 누르세요.';
      if (!fi.waste) return '[오염 물품] 아이템을 의료폐기물통(점선 구역)으로 끌어다 분리배출하세요 — 일반 쓰레기통 −2!';
      if (!fi.tidy) return '[사용한 장갑·물품] 아이템을 의료폐기물통(점선 구역)으로 끌어다 분리배출하세요.';
      if (!fi.edu) return '관 당기지 않기·구강간호·코·목 불편·호흡곤란·출혈 시 즉시 보고 교육 핫스팟을 누르세요.';
      if (finBranchType() && !fi.branchOk) return ['치매 대상자 “관을 자꾸 잡아당겨요…” — 무대 핫스팟에서 올바르게 응대하세요.', '소아 — 영양액 투여 전 잔여량 ' + S.residual + 'mL(체중 ' + S.weight + 'kg). 무대 핫스팟에서 올바르게 대응하세요.'][finBranchType() === 'dement' ? 0 : 1];
      if (S.hygList.fin.count < 1) return '마무리 손위생을 수행하세요 — 카드의 [마무리 손위생 →] (물과 비누 6단계 문지름).';
      return '마무리 완료 — [간호 완료 →]를 누르세요.';
    }
    if (step === 'recordstep') return '간호기록지에 주호소(c.c)·튜브 종류/Fr·삽입 비공·삽입 길이 cm·흡인액 성상/pH·고정 상태·환자 반응/합병증·X-ray 확인 여부를 기록하세요.';
    return '';
  }
  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="lt-cd-in"><span class="lt-cd-ring"><i id="lt-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="lt-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="lt-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('lt-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('lt-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }
  function instRefresh() {
    if (!M || !S || S.complete) return;
    /* curInstruction()은 <b> 태그가 섞여 있으므로 HTML로 넣는다 */
    M.refs.instTx.innerHTML = curInstruction();
  }

  /* ═══════════════════════════════════════════════════════════════
     v2.60.0 직접 조작 공통 헬퍼 (핫스팟 · 드롭존 · 드래그 아이템 · 문지름 구역 · 슬라이더)
     ═══════════════════════════════════════════════════════════════ */
  function dhot(act, k, x, y, inner, cls, aria) {
    var c2 = (cls || '') + (y > 0.68 ? ' lbl-top' : '');
    return '<button type="button" class="lt-dhot ' + c2 + '" data-act="' + act + '"' + (k ? ' data-k="' + k + '"' : '') + ' style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;"' + (aria ? ' aria-label="' + esc(aria) + '"' : '') + '>' + inner + '</button>';
  }
  function dzone(x, y, rx, ry, label, cls) {
    return '<div class="lt-dzone ' + (cls || '') + '" style="left:' + ((x - rx) * 100).toFixed(2) + '%;top:' + ((y - ry) * 100).toFixed(2) + '%;width:' + (rx * 200).toFixed(2) + '%;height:' + (ry * 200).toFixed(2) + '%;">' + (label ? '<span>' + label + '</span>' : '') + '</div>';
  }
  function ditem(attr, key, x, y, inner, lb, cls) {
    return '<button type="button" class="lt-ditem ' + (cls || '') + '" ' + attr + '="' + esc(key) + '" style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;">' +
      '<span class="di-ic">' + inner + '</span>' + (lb ? '<span class="di-lb">' + esc(lb) + '</span>' : '') + '</button>';
  }
  function dscrub(id, x, y, rx, ry, inner, cls) {
    return '<div class="lt-scrubzone ' + (cls || '') + '" id="lt-scrub-' + id + '" data-scrub="' + id + '" style="left:' + ((x - rx) * 100).toFixed(2) + '%;top:' + ((y - ry) * 100).toFixed(2) + '%;width:' + (rx * 200).toFixed(2) + '%;height:' + (ry * 200).toFixed(2) + '%;">' + (inner || '') + '</div>';
  }
  function inZone(x, y, z) { var dx = (x - z.x) / z.rx, dy = (y - z.y) / z.ry; return dx * dx + dy * dy <= 1.0; }
  function bubInner(icn, title, sub) { return '<span class="lt-bic">' + icn + '</span><span class="lt-blb"><b>' + title + '</b><small>' + sub + '</small></span>'; }
  function placedMark(x, y, kind) { return '<div class="lt-signmark" style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;"><span class="lt-sign-ic">' + ic(kind) + '</span></div>'; }
  function pctBar(prog, need) { return Math.round(clamp((prog || 0) / (need || 1), 0, 1) * 100) + '%'; }
  /* 카드 슬라이더 (NEX cm · 흡인액 pH) */
  function sliderHTML(id, min, max, val, aria) {
    var pct = clamp((val - min) / (max - min), 0, 1) * 100;
    return '<div class="lt-vslider"><div class="lt-vtrack" id="lt-' + id + 'track"><div class="lt-vfill" id="lt-' + id + 'fill" style="width:' + pct.toFixed(1) + '%;"></div>' +
      '<button type="button" class="lt-vknob" id="lt-' + id + 'knob" data-sl="' + id + '" style="left:' + pct.toFixed(1) + '%;" aria-label="' + esc(aria || id) + '"></button></div></div>';
  }
  /* 카드 선택 칩 */
  function chipBtn(act, g, k, on, label, bad) {
    return '<button type="button" class="lt-chipbtn' + (on ? ' on' : '') + (bad ? ' bad' : '') + '" data-act="' + act + '" data-g="' + g + '" data-k="' + esc(k) + '">' + esc(label) + '</button>';
  }

  /* ── 2/11 손위생·대상자 확인·설명·금기/알레르기/비강 사정 ── */
  function overlayCheck() {
    var c = S.check, p = S.patient, h = '';
    var st = (S.hygList.main.count > 0 ? '✓' : '○') + '손위생 ' + (c.askOk ? '✓' : '○') + '개방형 ' + (c.wri ? '✓' : '○') + '팔찌대조 ' + (c.explain ? '✓' : '○') + '설명 ' + (c.allergy ? '✓' : '○') + '알레르기 ' + (c.contra ? '✓' : '○') + '금기 ' + (c.nostril ? '✓' : '○') + '비강' + (evType() ? ' ' + (c.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="lt-card lt-icard" id="lt-ckcard">' +
      '<div class="t">🩺 손위생 · 대상자 확인 · 설명·금기 사정</div>' +
      '<div class="lt-vitsub"><b>' + esc(p.name) + '</b> (' + esc(p.sex) + '/' + esc(p.age) + ' · ' + esc(p.regNo) + ' · ' + esc(p.room) + ') · ' + esc(p.dx) + '</div>' +
      '<div class="lt-vitsub">처방: <b>' + esc(rxSummary()) + '</b></div>' +
      '<div class="lt-vitsub">손위생(6단계) → <b>개방형 질문</b> → <b>입원팔찌↔처방 대조</b> → 설명·수신호 → 알레르기 → <b>금기</b> → 비강 개통성.</div>' +
      '<div class="lt-vitsub"><b>대상자</b> ' + esc(p.cc) + ' 호소 · ' + esc(S.nostril) + ' 삽입 예정 · ' + esc(S.tube) + '</div>';
    if (evType() && evRevealed()) {
      h += '<div class="lt-vitsub lt-warnline"><b>⚠ ' + esc(evTitle()) + '</b></div>';
    }
    h += '<div class="lt-brph' + (checkReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="lt-note">폐쇄형 질문 −2! · 손위생 누락 −2! · 비강 개통성·두개저 골절·식도정맥류 등 금기와 윤활제·테이프 알레르기를 빠뜨리지 마세요. 두개저 골절 의심 시 시술하지 않고 즉시 보고합니다.</div></div>';
    h += dhot('lt-ask', 'open', POS.askOpen.x, POS.askOpen.y, bubInner(c.ask === 'open' && c.askOk ? '✓' : '💬', '개방형 질문', '“성함이 어떻게 되세요?”'), 'lt-bub' + (c.ask === 'open' && c.askOk ? ' on' : ''), '개방형 질문 — 성함을 확인');
    h += dhot('lt-ask', 'closed', POS.askClosed.x, POS.askClosed.y, bubInner(c.ask === 'closed' ? '✗' : '🚫', '폐쇄형 질문', '“OO님 맞으시죠?” · 함정 −2'), 'lt-bub lt-bub-bad' + (c.ask === 'closed' ? ' bad' : ''), '폐쇄형 질문 — 함정');
    CHECK_HOTS.forEach(function (o, k) {
      if (k === 0) return; /* explain 은 아래 별도 */
      var pos = o[0] === 'allergy' ? POS.ckAllergy : (o[0] === 'contra' ? POS.ckContra : POS.ckNostril);
      h += dhot('lt-ck', o[0], pos.x, pos.y, bubInner(c[o[0]] ? '✓' : o[3], o[1], o[2]), 'lt-bub' + (c[o[0]] ? ' on' : ''), o[1] + ' — ' + o[2]);
    });
    h += dhot('lt-ck', 'explain', POS.ckExplain.x, POS.ckExplain.y, bubInner(c.explain ? '✓' : '📢', '설명·수신호', '목적·절차·손 들기 약속'), 'lt-bub' + (c.explain ? ' on' : ''), '목적·절차 설명·손 들기 수신호 약속');
    if (!c.wri) {
      h += dzone(POS.rxZone.x, POS.rxZone.y, POS.rxZone.rx, POS.rxZone.ry, '처방 대조 — 입원팔찌를 끌어다 놓기', 'lt-zone-rx');
      h += ditem('data-drag', 'band', POS.bandItem.x, POS.bandItem.y, ic('band'), '입원팔찌', 'lt-di-band');
    } else {
      h += placedMark(POS.rxZone.x, POS.rxZone.y, 'band');
    }
    if (evType() && evRevealed()) {
      var eo = evOpts(), eg = evGood(), evPos = [POS.evA, POS.evB, POS.evC, POS.evD];
      eo.forEach(function (o, k) {
        var good = o[0] === eg;
        var chosen = c.ev === o[0];
        var cls = 'lt-bub' + (good ? '' : ' lt-bub-bad') + (chosen && c.evOk ? ' on' : '') + (chosen && !c.evOk ? ' bad' : '');
        h += dhot('lt-ev', o[0], evPos[k].x, evPos[k].y, bubInner(good ? (c.evOk ? '✓' : '💡') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
      });
    }
    return h;
  }

  /* ── 3/11 프라이버시(커튼)·체위·방수포·곡반·청결 장갑 ── */
  function overlayProtect() {
    var p = S.protect, h = '';
    var st = (p.curtain ? '✓' : '○') + '프라이버시 ' + (p.posOk ? '✓' : '○') + '체위 ' + (p.pad ? '✓' : '○') + '방수포 ' + (p.basin ? '✓' : '○') + '곡반 ' + (p.glove ? '✓' : '○') + '청결 장갑';
    h += '<div class="lt-card lt-icard" id="lt-prcard"><div class="t">🛏 프라이버시 · 체위 · 방수포 · 곡반 · 청결 장갑</div>' +
      '<div class="lt-vitsub">[커튼·스크린]을 대상자(점선)로 드래그 → 체위 핫스팟(고파울러 60~90°) → [방수포·수건]을 아래로 → [곡반]을 손 닿는 곳으로 → [청결 장갑]을 손으로.</div>' +
      '<div class="lt-brph' + (protectReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="lt-note">평평히 눕히거나 상체를 뒤로 젖히는 자세 −2 (흡인·구역 위험)! · 고파울러 체위(60~90°)로 앉히면 기도 흡인을 줄입니다 · 곡반은 구역 시 대비 · 청결 장갑은 삽입 전에!</div></div>';
    PROTECT_POS.forEach(function (o, k) {
      var pos = k === 0 ? POS.posGood : (k === 1 ? POS.posFlat : POS.posTrend);
      var good = o[0] === 'good';
      var chosen = p.pos === o[0];
      var cls = 'lt-bub' + (good ? '' : ' lt-bub-bad') + (chosen && p.posOk ? ' on' : '') + (!good && chosen ? ' bad' : '');
      h += dhot('lt-pos', o[0], pos.x, pos.y, bubInner(good ? (p.posOk ? '✓' : '🛏') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
    });
    if (!p.curtain) {
      h += dzone(POS.curtainZone.x, POS.curtainZone.y, POS.curtainZone.rx, POS.curtainZone.ry, '커튼·스크린 — 프라이버시 보호', 'lt-zone-curtain');
      h += ditem('data-drag', 'curtain', POS.curtainItem.x, POS.curtainItem.y, ic('curtain'), '커튼·스크린', 'lt-di-curtain');
    } else h += placedMark(POS.curtainZone.x, POS.curtainZone.y, 'curtain');
    if (p.curtain && p.posOk) {
      if (!p.pad) {
        h += dzone(POS.padZone.x, POS.padZone.y, POS.padZone.rx, POS.padZone.ry, '방수포·수건 — 가슴·어깨 아래', 'lt-zone-pad');
        h += ditem('data-drag', 'pad', POS.padItem.x, POS.padItem.y, ic('pad'), '방수포·수건', 'lt-di-pad');
      } else h += placedMark(POS.padZone.x, POS.padZone.y, 'pad');
    }
    if (p.pad) {
      if (!p.basin) {
        h += dzone(POS.basinZone.x, POS.basinZone.y, POS.basinZone.rx, POS.basinZone.ry, '곡반 — 손 닿는 곳에 배치', 'lt-zone-basin');
        h += ditem('data-drag', 'basin', POS.basinItem.x, POS.basinItem.y, ic('basin'), '곡반', 'lt-di-basin');
      } else h += placedMark(POS.basinZone.x, POS.basinZone.y, 'basin');
    }
    if (p.basin) {
      if (!p.glove) {
        h += dzone(POS.gloveZone.x, POS.gloveZone.y, POS.gloveZone.rx, POS.gloveZone.ry, '청결 장갑 — 간호사 손', 'lt-zone-hand');
        h += ditem('data-drag', 'cleangloves', POS.gloveItem.x, POS.gloveItem.y, ic('gloves'), '청결 장갑', 'lt-di-cglove');
      } else h += placedMark(POS.gloveZone.x, POS.gloveZone.y, 'gloves');
    }
    return h;
  }

  /* ── 4/11 NEX 길이 측정(코끝→귓불→검상돌기 드래그 + cm 슬라이더)·테이프 표시 ── */
  function overlayMeasure() {
    var m = S.measure, h = '';
    var st = (m.lm >= 1 ? '✓' : '○') + '코끝 ' + (m.lm >= 2 ? '✓' : '○') + '귓불 ' + (m.lm >= 3 ? '✓' : '○') + '검상돌기 ' + (m.nexOk ? '✓' : '○') + 'NEX ' + (m.marked ? '✓' : '○') + '표시';
    h += '<div class="lt-card lt-icard" id="lt-mcard"><div class="t">📏 NEX 길이 측정 · 테이프 표시</div>' +
      '<div class="lt-wdisp"><small>NEX 길이</small><b id="lt-nex-val">' + (m.nexOk ? fmtCm(S.nex) : '—') + '<em> cm</em></b><span>코끝 → 귓불 → 검상돌기</span></div>' +
      '<div class="lt-vitsub">[측정 줄자]를 <b>코끝 → 귓불 → 검상돌기</b> 순서로 끌어다 대고, 측정한 길이(cm)를 슬라이더로 맞춘 뒤 [테이프(표시)]로 관에 표시선을 표시하세요.</div>';
    if (m.lm >= 3) {
      h += '<div class="lt-dialhead">NEX — <b id="lt-nexval">' + fmtCm(m.nex) + '</b> cm' + (m.nexOk ? ' ✓' : '') + '</div>' + sliderHTML('nex', NEX_MIN, NEX_MAX, m.nex, 'NEX 길이 슬라이더') +
        '<div class="lt-vticks"><span>30</span><span>50</span><span>70 cm</span></div>';
    }
    h += '<div class="lt-brph' + (measureReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="lt-note">오측정·미표시 −2! · 코끝 → 귓불 → 검상돌기(NEX) 길이를 측정해 관에 테이프로 표시선을 표시하고 기록합니다 (성인 보통 50~60cm). 코끝→배꼽·눈대중 금지!</div></div>';
    if (m.lm === 0) {
      h += dzone(POS.mNose.x, POS.mNose.y, POS.mNose.rx, POS.mNose.ry, '코끝 — 측정 줄자를 대기 (1/3)', 'lt-zone-mnose');
      h += ditem('data-drag', 'ruler', POS.measureItem.x, POS.measureItem.y, ic('ruler'), '측정 줄자', 'lt-di-ruler');
    } else if (m.lm === 1) {
      h += dzone(POS.mEar.x, POS.mEar.y, POS.mEar.rx, POS.mEar.ry, '귓불 — 측정 줄자를 대기 (2/3)', 'lt-zone-mear');
      h += ditem('data-drag', 'ruler', POS.measureItem.x, POS.measureItem.y, ic('ruler'), '측정 줄자', 'lt-di-ruler');
    } else if (m.lm === 2) {
      h += dzone(POS.mSternum.x, POS.mSternum.y, POS.mSternum.rx, POS.mSternum.ry, '검상돌기 — 측정 줄자를 대기 (3/3)', 'lt-zone-msternum');
      h += ditem('data-drag', 'ruler', POS.measureItem.x, POS.measureItem.y, ic('ruler'), '측정 줄자', 'lt-di-ruler');
    } else if (m.nexOk && !m.marked) {
      h += dzone(POS.markZone.x, POS.markZone.y, POS.markZone.rx, POS.markZone.ry, '관 — 잰 길이에 테이프로 표시선 표시', 'lt-zone-mark');
      h += ditem('data-drag', 'marktape', POS.markItem.x, POS.markItem.y, ic('tape'), '테이프(표시)', 'lt-di-marktape');
    } else if (m.marked) {
      h += placedMark(POS.markZone.x, POS.markZone.y, 'tape');
    }
    if (!m.nexOk) h += dhot('lt-m-trap', 'umb', POS.mTrapUmb.x, POS.mTrapUmb.y, bubInner('🚫', '배꼽까지 측정', '함정 −2 (너무 김)'), 'lt-bub lt-bub-bad' + (m.umb ? ' bad' : ''), '코끝에서 배꼽까지 측정 — 함정');
    return h;
  }

  /* ── 5/11 수용성 윤활제 도포·삽입 방향·삽입 시작 ── */
  function overlayLube() {
    var lb = S.lube, h = '';
    var st = (lb.coated ? '✓' : '○') + '수용성 윤활제 ' + (lb.dirOk ? '✓' : '○') + '방향 ' + (lb.started ? '✓' : '○') + '삽입 시작';
    h += '<div class="lt-card lt-icard" id="lt-lbcard"><div class="t">🧴 수용성 윤활제 도포 · 삽입 시작</div>' +
      '<div class="lt-vitsub">[수용성 윤활제]를 관 끝부분 10~15cm(점선)로 드래그 → 삽입 방향 핫스팟 선택 → [비위관]을 비공(점선)으로 드래그해 삽입 시작.</div>' +
      '<div class="lt-brph' + (lubeReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="lt-note">유성(바셀린) 윤활제 −2 (폐 흡인·화학적 폐렴)! · 코 위쪽(콧대)으로 밀거나 저항이 있어도 힘껏 밀기 −2! · 비중격을 따라 코 안쪽 바닥 방향으로 수평에 가깝게 부드럽게 삽입합니다.</div></div>';
    h += dhot('lt-lube-trap', 'oil', POS.oilTrap.x, POS.oilTrap.y, bubInner('🚫', '유성 윤활제', '바셀린 · 함정 −2'), 'lt-bub lt-bub-bad' + (lb.oil ? ' bad' : ''), '유성(바셀린) 윤활제를 관에 바름 — 함정');
    if (!lb.coated) {
      h += dzone(POS.lubeZone.x, POS.lubeZone.y, POS.lubeZone.rx, POS.lubeZone.ry, '관 끝 10~15cm — 수용성 윤활제 도포', 'lt-zone-lube');
      h += ditem('data-drag', 'lubeitem', POS.lubeItem.x, POS.lubeItem.y, ic('lube'), '수용성 윤활제', 'lt-di-lube');
    } else if (!lb.dirOk) {
      var dirs = [
        ['floor', POS.dirFloor, '비중격 따라 코 바닥·수평', '정답 — 코 안쪽 바닥 방향', '👃'],
        ['up', POS.dirUp, '코 위쪽(콧대)으로 밀기', '함정 −2 (뇌·손상 위험)', '🚫'],
        ['hard', POS.dirHard, '저항 있어도 힘껏 밀기', '함정 −2 (점막 손상)', '🚫']
      ];
      dirs.forEach(function (d) {
        var good = d[0] === 'floor', chosen = lb.dir === d[0];
        var cls = 'lt-bub' + (good ? '' : ' lt-bub-bad') + (chosen && lb.dirOk ? ' on' : '') + (chosen && !lb.dirOk ? ' bad' : '');
        h += dhot('lt-lube-dir', d[0], d[1].x, d[1].y, bubInner(good ? (lb.dirOk ? '✓' : d[4]) : d[4], d[2], d[3]), cls, d[2] + ' — ' + d[3]);
      });
      h += placedMark(POS.lubeZone.x, POS.lubeZone.y, 'lube');
    } else if (!lb.started) {
      h += placedMark(POS.lubeZone.x, POS.lubeZone.y, 'lube');
      h += dzone(POS.startZone.x, POS.startZone.y, POS.startZone.rx, POS.startZone.ry, '비공 — 비중격 따라 수평에 가깝게 삽입 시작', 'lt-zone-start');
      h += ditem('data-drag', 'tubestart', POS.tubeStartItem.x, POS.tubeStartItem.y, ic('tube'), '비위관(삽입)', 'lt-di-tubestart');
    } else {
      h += placedMark(POS.startZone.x, POS.startZone.y, 'tube');
    }
    return h;
  }

  /* ── 6/11 인두 도달·목 굴곡·삼키기 유도(+ 기도 오삽입/구토 분기) ── */
  function overlayAdvance() {
    var a = S.advance, h = '';
    h += '<div class="lt-card lt-icard" id="lt-advcard"><div class="t">🔎 인두 도달 · 목 굴곡 · 삼키기 유도</div>';
    if (S.aspRisk) {
      h += '<div class="lt-vitsub lt-warnline"><b>⚠ 삽입 중 기침·숨참·청색증' + (S.spo2 ? '·SpO2 ' + S.spo2 + '%' : '') + ' — 기도 오삽입 의심! 무대 핫스팟에서 올바르게 대응하세요.</b></div>' +
        '<div class="lt-brph' + (a.aspOk ? ' ok' : '') + '">' + (a.aspOk ? '✓ 중단·발관·사정·보고' : '○ 대응 필요') + '</div>' +
        '<div class="lt-note">기도로 들어간 신호이므로 즉시 삽입을 중단하고 관을 빼낸 뒤 대상자 상태를 사정·보고합니다 · 빨리 밀어 넣거나 물을 마시게 하지 않습니다.</div></div>';
      var aspPos = [POS.ev2A, POS.ev2B, POS.ev2C, POS.ev2D], aspGood = 'stop';
      ASP_OPTS.forEach(function (o, k) {
        var good = o[0] === aspGood, chosen = a.asp === o[0];
        var cls = 'lt-bub' + (good ? '' : ' lt-bub-bad') + (chosen && a.aspOk ? ' on' : '') + (chosen && !a.aspOk ? ' bad' : '');
        h += dhot('lt-asp', o[0], aspPos[k].x, aspPos[k].y, bubInner(good ? (a.aspOk ? '✓' : '💡') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
      });
      return h;
    }
    if (S.vomit && !a.vomitOk) {
      h += '<div class="lt-vitsub lt-warnline"><b>⚠ 삽입 중 구토 발생! 흡인을 막고 기도 확보가 우선입니다 — 무대 핫스팟에서 올바르게 대응하세요.</b></div>' +
        '<div class="lt-brph">○ 구토 대응 필요</div>' +
        '<div class="lt-note">구토 시 반좌위로 머리를 옆으로 돌려 흡인을 막고 흡인기·토기 준비 후 안정되면 다시 시행합니다 · 눕힌 채 계속 삽입하거나 구토를 삼키게 하지 않습니다.</div></div>';
      var vomPos = [POS.ev2A, POS.ev2B, POS.ev2C, POS.ev2D], vomGood = 'turn';
      VOMIT_OPTS.forEach(function (o, k) {
        var good = o[0] === vomGood, chosen = a.vomit === o[0];
        var cls = 'lt-bub' + (good ? '' : ' lt-bub-bad') + (chosen && a.vomitOk ? ' on' : '') + (chosen && !a.vomitOk ? ' bad' : '');
        h += dhot('lt-vomit', o[0], vomPos[k].x, vomPos[k].y, bubInner(good ? (a.vomitOk ? '✓' : '💡') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
      });
      return h;
    }
    var st = (a.flexOk ? '✓' : '○') + '목 굴곡 ' + (a.advDone ? '✓' : '○') + '삼키기 진행 ' + (a.watch ? '✓' : '○') + '관찰';
    h += '<div class="lt-vitsub">① 굴곡 체위 핫스팟을 고르세요 — <b>턱을 가슴 쪽으로 굴곡 + 물 한 모금 삼키기</b>.<br>② 문지름 구역에서 관을 <b>아래로 천천히</b> 밀며 삼키게 하세요. ③ 구역·기침·청색증·호흡곤란 관찰 핫스팟.</div>';
    if (a.flexOk && !a.advDone) {
      h += '<div class="lt-dialhead">삼키기 진행 — <b id="lt-advval">' + pctBar(a.advProg, ADV_NEED) + '</b></div><div class="lt-hyg-bar"><i id="lt-adv-bar" style="width:' + pctBar(a.advProg, ADV_NEED) + '%;"></i></div>';
    }
    h += '<div class="lt-brph' + (advanceReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="lt-note">고개를 젖히게 하거나 삼키지 않게 하면 기도로 들어가기 쉽습니다 · 구역·기침·청색증·호흡곤란이 있으면 즉시 중단하고 관을 빼냅니다 · 구토 시 머리를 옆으로 돌려 흡인을 막습니다.</div></div>';
    var flx = [
      ['good', POS.flexGood, '턱을 가슴으로 굴곡', '정답 — 물 한 모금 삼키기', '🙇'],
      ['ext', POS.flexExt, '고개를 뒤로 젖히기', '함정 −2 (기도 진입)', '🚫'],
      ['gulp', POS.flexGulp, '물을 벌컥 마시게', '함정 −2 (흡인·오삽입)', '🚫']
    ];
    flx.forEach(function (d) {
      var good = d[0] === 'good', chosen = a.flex === d[0];
      var cls = 'lt-bub' + (good ? '' : ' lt-bub-bad') + (chosen && a.flexOk ? ' on' : '') + (chosen && !a.flexOk ? ' bad' : '');
      h += dhot('lt-flex', d[0], d[1].x, d[1].y, bubInner(good ? (a.flexOk ? '✓' : d[4]) : d[4], d[2], d[3]), cls, d[2] + ' — ' + d[3]);
    });
    if (a.flexOk && !a.advDone) {
      h += dscrub('adv', POS.advScrub.x, POS.advScrub.y, POS.advScrub.rx, POS.advScrub.ry, '<span>아래로 천천히 밀며 삼키게 하기</span>', 'lt-zone-adv-scrub');
    } else if (a.advDone) {
      h += placedMark(POS.advScrub.x, POS.advScrub.y, 'tube');
    }
    if (!a.watch) h += dhot('lt-adv', 'watch', POS.watchHot.x, POS.watchHot.y, bubInner('👀', '구역·기침·청색증 관찰', '호흡곤란 시 즉시 중단'), 'lt-bub', '구역·기침·청색증·호흡곤란 관찰');
    else h += placedMark(POS.watchHot.x, POS.watchHot.y, 'record');
    return h;
  }

  /* ── 7/11 표시선까지 삽입 완료·구강 내 꼬임 확인 ── */
  function overlayInsertDone() {
    var dn = S.insertdone, h = '';
    var st = (dn.inserted ? '✓' : '○') + '표시선 삽입 ' + (dn.mouth ? '✓' : '○') + '구강 내 확인 ' + (dn.coil ? '✓' : '○') + '꺾임 확인';
    h += '<div class="lt-card lt-icard" id="lt-dncard"><div class="t">✅ 표시선까지 삽입 완료 · 구강 내 꼬임 확인</div>' +
      '<div class="lt-wdisp"><small>표시선</small><b>' + fmtCm(S.nex) + '<em> cm</em></b><span>표시선까지 삽입되었는지 확인</span></div>' +
      '<div class="lt-vitsub">[비위관]을 표시선까지(점선) 드래그 → [펜라이트·설압자]를 입(점선)으로 드래그해 구강 내 꼬임 확인 → 목·인두 꺾임 확인 핫스팟.</div>' +
      '<div class="lt-brph' + (doneReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="lt-note">표시선까지 삽입되었는지 확인하고 펜라이트·설압자로 구강 안에 관이 말려 들어가거나 꼬이지 않았는지 반드시 확인합니다 · 확인 없이 그대로 고정 −2!</div></div>';
    if (!dn.inserted) {
      h += dzone(POS.insZone.x, POS.insZone.y, POS.insZone.rx, POS.insZone.ry, '표시선까지 삽입 — ' + fmtCm(S.nex) + ' cm', 'lt-zone-ins');
      h += ditem('data-drag', 'inscomplete', POS.insItem.x, POS.insItem.y, ic('tube'), '비위관', 'lt-di-ins');
    } else if (!dn.mouth) {
      h += placedMark(POS.insZone.x, POS.insZone.y, 'tube');
      h += dzone(POS.mouthZone.x, POS.mouthZone.y, POS.mouthZone.rx, POS.mouthZone.ry, '입 — 펜라이트·설압자로 구강 내 꼬임 확인', 'lt-zone-mouth');
      h += ditem('data-drag', 'penlight', POS.penItem.x, POS.penItem.y, ic('penlight'), '펜라이트·설압자', 'lt-di-pen');
    } else if (!dn.coil) {
      h += placedMark(POS.insZone.x, POS.insZone.y, 'tube');
      h += placedMark(POS.mouthZone.x, POS.mouthZone.y, 'penlight');
    } else {
      h += placedMark(POS.insZone.x, POS.insZone.y, 'tube');
      h += placedMark(POS.mouthZone.x, POS.mouthZone.y, 'penlight');
      h += placedMark(POS.coilHot.x, POS.coilHot.y, 'record');
    }
    if (!dn.coil) h += dhot('lt-dn', 'coil', POS.coilHot.x, POS.coilHot.y, bubInner('🔎', '목·인두 꺾임 확인', '관이 꺾이지 않았는지'), 'lt-bub', '목·인두에서 관이 꺾이지 않았는지 확인');
    h += dhot('lt-dn-trap', 'skip', POS.skipTrap.x, POS.skipTrap.y, bubInner('🚫', '확인 없이 고정', '함정 −2 (꼬임·이탈)'), 'lt-bub lt-bub-bad' + (dn.skipped ? ' bad' : ''), '구강 내 꼬임 확인 없이 그대로 고정 — 함정');
    return h;
  }

  /* ── 8/11 위치 확인 — 흡인·pH·청진·X-ray (+ pH > 5.5 분기) ── */
  function overlayVerify() {
    var v = S.verify, h = '';
    var phBad = S.pH > 5.5;
    var st = (v.asp ? '✓' : '○') + '흡인 ' + (v.phSample ? '✓' : '○') + '시험지 ' + (v.phOk ? '✓' : '○') + 'pH ' + (v.ausc ? '✓' : '○') + '청진 ' + (v.xray ? '✓' : '○') + 'X-ray' + (phBad ? ' ' + (v.recheckOk ? '✓' : '○') + '재확인' : '');
    h += '<div class="lt-card lt-icard" id="lt-vcard"><div class="t">🔬 위치 확인 — 흡인 · pH · 청진 · X-ray</div>' +
      '<div class="lt-wdisp"><small>흡인액 pH</small><b id="lt-ph-val">' + (v.phOk ? fmtPH(S.pH) : '—') + '</b><span>' + (v.phOk ? (phBad ? '5.5 초과 — 위액 아님 의심!' : '≤ 5.5 — 위 내 확인') : '위액 pH ≤ 5.5') + '</span></div>' +
      '<div class="lt-vitsub">[50mL 주사기]를 관 입구로 → [pH 시험지]를 흡인액으로 → 슬라이더로 pH 판정 → [청진기]를 검상돌기 아래로(보조 확인) → 필요 시 [흉부 X-ray 의뢰] 핫스팟.</div>';
    if (v.phSample && !v.phOk) {
      h += '<div class="lt-dialhead">pH 시험지 색: ' + esc(phColorName(S.pH)) + ' — <b id="lt-phval">' + fmtPH(v.phVal) + '</b></div>' + sliderHTML('ph', PH_MIN, PH_MAX, v.phVal, '흡인액 pH 슬라이더') +
        '<div class="lt-vticks"><span>1</span><span>4.5</span><span>8</span></div>';
    }
    if (phBad && v.phOk) {
      h += '<div class="lt-vitsub lt-warnline"><b>⚠ 흡인액 pH ' + fmtPH(S.pH) + ' — 중성·알칼리성: 위액이 아닐 수 있습니다! 투여하지 말고 재확인하세요.</b></div>';
    }
    h += '<div class="lt-brph' + (verifyReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="lt-note">미확인·부적합 −2! · 공기 주입음 청진은 보조 확인일 뿐 단독 확진은 부적합합니다 · pH ≤5.5면 위 내 · pH가 5.5를 넘거나 기관삽관·의식저하 시 흉부 X-ray로 확진합니다.</div></div>';
    if (!v.asp) {
      h += dzone(POS.aspZone.x, POS.aspZone.y, POS.aspZone.rx, POS.aspZone.ry, '관 입구 — 주사기 연결 후 위 내용물 흡인', 'lt-zone-asp');
      h += ditem('data-drag', 'syringe', POS.aspItem.x, POS.aspItem.y, ic('syringe'), '50mL 주사기', 'lt-di-syringe');
    } else if (!v.phSample) {
      h += placedMark(POS.aspZone.x, POS.aspZone.y, 'syringe');
      h += dzone(POS.phZone.x, POS.phZone.y, POS.phZone.rx, POS.phZone.ry, '흡인액 — pH 시험지에 묻히기', 'lt-zone-ph');
      h += ditem('data-drag', 'phstrip', POS.phItem.x, POS.phItem.y, ic('ph'), 'pH 시험지', 'lt-di-ph');
    } else if (v.phOk) {
      h += placedMark(POS.aspZone.x, POS.aspZone.y, 'syringe');
      h += placedMark(POS.phZone.x, POS.phZone.y, 'ph');
      if (v.xray) h += placedMark(POS.xrayHot.x, POS.xrayHot.y, 'record');
      else h += dhot('lt-v', 'xray', POS.xrayHot.x, POS.xrayHot.y, bubInner('🩻', '흉부 X-ray 의뢰', S.pH > 5.5 || S.intubated ? '필수 — 관 끝 위치 확인' : '보조 확인'), 'lt-bub', '흉부 X-ray로 관 끝 위치 의뢰');
      h += dhot('lt-v-trap', 'ausconly', POS.auscTrap.x, POS.auscTrap.y, bubInner('🚫', '청진만으로 확진', '함정 −2 (단독 부적합)'), 'lt-bub lt-bub-bad' + (v.ausconly ? ' bad' : ''), '청진만으로 위치가 확인됐다고 판단 — 함정');
      if (phBad && !v.recheckOk) {
        var phPos = [POS.phA, POS.phB, POS.phC, POS.phD];
        PH_OPTS.forEach(function (o, k) {
          var good = o[0] === 'recheck', chosen = v.recheck === o[0];
          var cls = 'lt-bub' + (good ? '' : ' lt-bub-bad') + (chosen && v.recheckOk ? ' on' : '') + (chosen && !v.recheckOk ? ' bad' : '');
          h += dhot('lt-ph-branch', o[0], phPos[k].x, phPos[k].y, bubInner(good ? (v.recheckOk ? '✓' : '💡') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
        });
      } else if (!phBad && !v.ausc) {
        h += dzone(POS.stethZone.x, POS.stethZone.y, POS.stethZone.rx, POS.stethZone.ry, '검상돌기 아래 — 공기 주입음 청진(보조)', 'lt-zone-steth');
        h += ditem('data-drag', 'steth', POS.stethItem.x, POS.stethItem.y, ic('steth'), '청진기', 'lt-di-steth');
      }
    }
    return h;
  }

  /* ── 9/11 코등·볼 고정·삽입 길이 기록 ── */
  function overlayFix() {
    var f = S.fix, h = '';
    var st = (f.nose ? '✓' : '○') + '코등 ' + (f.cheek ? '✓' : '○') + '볼 ' + (f.pressure ? '✓' : '○') + '압박 확인 ' + (f.loop ? '✓' : '○') + '꺾임 확인 ' + (f.label ? '✓' : '○') + '길이 기록';
    h += '<div class="lt-card lt-icard" id="lt-fxcard"><div class="t">🩹 코등·볼 고정 · 삽입 길이 기록</div>' +
      '<div class="lt-tuberes"><span>튜브</span><b>' + esc(S.tube) + ' · ' + esc(S.nostril) + ' · ' + fmtCm(S.nex) + ' cm</b></div>' +
      '<div class="lt-vitsub">' + (S.tapeAllergy ? '⚠ 접착제 알레르기 병력 — <b>저자극 실리콘 고정</b>을 코등 → 볼(점선)로 드래그하세요.' : '<b>Y자/나비 테이프</b>를 코등 → 볼(점선)로 드래그하세요.') + ' 압박·꺾임 확인 핫스팟 → [삽입 길이 라벨]을 관 위(점선)로.</div>' +
      '<div class="lt-brph' + (fixReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="lt-note">팽팽한 고정·이마/귀 쪽 당김 −2! · Y자/나비 테이프로 코등·볼에 고정하고 귀·이마 쪽까지 무리하게 당기지 않습니다 · 코등·비중격 압박 궤양을 피하고 삽입 길이(cm)를 기록합니다. 접착제 알레르기 시 실리콘·거즈 대체.</div></div>';
    h += ditem('data-drag', 'tape_s', POS.siliconeItem.x, POS.siliconeItem.y, ic('silicone'), '저자극 실리콘', 'lt-di-sil');
    h += ditem('data-drag', 'tape_y', POS.adhesiveItem.x, POS.adhesiveItem.y, ic('tape'), 'Y자/나비 테이프', 'lt-di-ytape');
    h += dhot('lt-fix', 'pressure', POS.pressureHot.x, POS.pressureHot.y, bubInner(f.pressure ? '✓' : '👇', '코등·비중격 압박 확인', '압박 궤양 주의'), 'lt-bub' + (f.pressure ? ' on' : ''), '코등·비중격을 압박하지 않았는지 확인');
    h += dhot('lt-fix', 'loop', POS.loopHot.x, POS.loopHot.y, bubInner(f.loop ? '✓' : '🔎', '꺾임·당김 없음 확인', '여유 있게 고정'), 'lt-bub' + (f.loop ? ' on' : ''), '관이 당겨지거나 꺾이지 않고 여유 있게 고정되었는지 확인');
    h += dhot('lt-fix-trap', 'forehead', POS.foreheadTrap.x, POS.foreheadTrap.y, bubInner('🚫', '이마까지 팽팽히 고정', '함정 −2 (압박 궤양)'), 'lt-bub lt-bub-bad' + (f.forehead ? ' bad' : ''), '관을 팽팽하게 당겨 이마 위까지 고정 — 함정');
    h += dhot('lt-fix-trap', 'loose', POS.looseTrap.x, POS.looseTrap.y, bubInner('🚫', '고정 없이 거즈만', '함정 −2 (관 이탈)'), 'lt-bub lt-bub-bad' + (f.loose ? ' bad' : ''), '고정하지 않고 거즈만 대어 둠 — 함정');
    if (!f.nose) {
      h += dzone(POS.noseZone.x, POS.noseZone.y, POS.noseZone.rx, POS.noseZone.ry, '코등 — 테이프 고정(1)', 'lt-zone-nose');
    } else {
      h += placedMark(POS.noseZone.x, POS.noseZone.y, f.tape === 'tape_s' ? 'silicone' : 'tape');
      if (!f.cheek) {
        h += dzone(POS.cheekZone.x, POS.cheekZone.y, POS.cheekZone.rx, POS.cheekZone.ry, '볼 — 테이프 고정(2)', 'lt-zone-cheek');
      } else {
        h += placedMark(POS.cheekZone.x, POS.cheekZone.y, f.tape === 'tape_s' ? 'silicone' : 'tape');
        if (!f.label) {
          h += dzone(POS.labelZone.x, POS.labelZone.y, POS.labelZone.rx, POS.labelZone.ry, '관 위 — 삽입 길이 라벨', 'lt-zone-label');
          h += ditem('data-drag', 'lengthlabel', POS.labelItem.x, POS.labelItem.y, ic('label'), '삽입 길이 · ' + fmtCm(S.nex) + ' cm', 'lt-di-label');
        } else {
          h += placedMark(POS.labelZone.x, POS.labelZone.y, 'label');
        }
      }
    }
    return h;
  }

  /* ── 10/11 클램핑·체위 정리·분리배출·교육·마무리 손위생 ── */
  function overlayFinish() {
    var fi = S.finish, h = '';
    var bt = finBranchType();
    var st = (fi.clamp ? '✓' : '○') + '클램프 ' + (fi.position ? '✓' : '○') + '체위 정리 ' + (fi.waste ? '✓' : '○') + '오염 물품 ' + (fi.tidy ? '✓' : '○') + '사용 물품 ' + (fi.edu ? '✓' : '○') + '교육 ' + (S.hygList.fin.count > 0 ? '✓' : '○') + '마무리 손위생' + (bt ? ' ' + (fi.branchOk ? '✓' : '○') + '대응' : '');
    h += '<div class="lt-card lt-icard" id="lt-fncard"><div class="t">🗑 클램핑 · 체위 정리 · 분리배출 · 교육 · 마무리 손위생</div>';
    if (bt === 'dement') {
      h += '<div class="lt-vitsub lt-warnline"><b>⚠ 치매 — 대상자: “관을 자꾸 잡아당겨요…” 무대 핫스팟에서 올바르게 응대하세요!</b></div>';
    } else if (bt === 'peds') {
      h += '<div class="lt-vitsub lt-warnline"><b>⚠ 소아 — 영양액 투여 전 잔여량 ' + S.residual + 'mL(체중 ' + S.weight + 'kg). 무대 핫스팟에서 올바르게 대응하세요!</b></div>';
    }
    h += '<div class="lt-vitsub">[클램프·마개]를 관 끝(점선)으로 → 체위 정리 핫스팟 → [오염 물품]·[사용한 장갑·물품]을 의료폐기물통(점선)으로 → 관 당기지 않기·구강간호·보고 교육 핫스팟 → 마무리 손위생(6단계).</div>' +
      '<button type="button" class="lt-cta lt-cardbtn" data-act="lt-hyg-fin" style="margin-top:4px;width:100%;justify-content:center;">' + (S.hygList.fin.count > 0 ? '마무리 손위생 완료 ✓' : '마무리 손위생 → (물과 비누 6단계)') + '</button>' +
      '<div class="lt-brph' + (finishReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="lt-note">일반 쓰레기통 오분리 −2! · 오염 물품은 의료폐기물통에 분리배출합니다 · 처방에 따라 관을 잠그거나 마개·배액백을 연결하고 체위를 정리합니다 · 관을 당기지 않기·구강간호·이상 증상 보고를 교육하고 마무리 손위생(6단계)을 시행합니다.</div></div>';
    h += dhot('lt-fin', 'position', POS.positionHot.x, POS.positionHot.y, bubInner(fi.position ? '✓' : '🛏', '체위 정리', '편안하게·주변 정돈'), 'lt-bub' + (fi.position ? ' on' : ''), '체위를 편안하게 정리하고 주변을 정돈');
    h += dhot('lt-fin', 'edu', POS.eduHot.x, POS.eduHot.y, bubInner(fi.edu ? '✓' : '📢', '교육', '관 당기지 않기·구강간호·보고'), 'lt-bub' + (fi.edu ? ' on' : ''), '관 당기지 않기·구강간호·이상 증상 보고 교육');
    if (!fi.clamp) {
      h += dzone(POS.clampZone.x, POS.clampZone.y, POS.clampZone.rx, POS.clampZone.ry, '관 끝 — 처방대로 클램프·마개/배액백 연결', 'lt-zone-clamp');
      h += ditem('data-drag', 'clamp', POS.clampItem.x, POS.clampItem.y, ic('clamp'), '클램프·마개', 'lt-di-clamp');
    } else h += placedMark(POS.clampZone.x, POS.clampZone.y, 'clamp');
    if (!fi.waste || !fi.tidy) {
      h += dzone(POS.finWasteZone.x, POS.finWasteZone.y, POS.finWasteZone.rx, POS.finWasteZone.ry, '의료폐기물통 — 분리배출', 'lt-zone-mwaste');
      if (!fi.waste) h += ditem('data-drag', 'wastegauze', POS.wasteGauzeItem.x, POS.wasteGauzeItem.y, ic('olddress'), '오염 물품', 'lt-di-wgauze');
      if (!fi.tidy) h += ditem('data-drag', 'wastekit', POS.wasteKitItem.x, POS.wasteKitItem.y, ic('biowaste'), '사용한 장갑·물품', 'lt-di-wkit');
    } else h += placedMark(POS.finWasteZone.x, POS.finWasteZone.y, 'biowaste');
    h += dhot('lt-fin-trap', 'trash', POS.trashTrap.x, POS.trashTrap.y, bubInner('🚫', '일반 쓰레기통에 버리기', '함정 −2'), 'lt-bub lt-bub-bad' + (fi.trash ? ' bad' : ''), '오염 물품을 일반 쓰레기통에 버리기 — 함정');
    if (bt && !fi.branchOk) {
      var bPos = [POS.brA, POS.brB, POS.brC, POS.brD], bGood = finBranchGood(), bOpts = finBranchOpts();
      bOpts.forEach(function (o, k) {
        var good = o[0] === bGood, chosen = fi.branch === o[0];
        var cls = 'lt-bub' + (good ? '' : ' lt-bub-bad') + (chosen && fi.branchOk ? ' on' : '') + (chosen && !fi.branchOk ? ' bad' : '');
        h += dhot('lt-fin-branch', o[0], bPos[k].x, bPos[k].y, bubInner(good ? (fi.branchOk ? '✓' : '💡') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
      });
    }
    return h;
  }

  function recordStepCardHTML() {
    return '<div class="lt-card lt-icard lt-recstep" id="lt-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="lt-vitsub">주호소(c.c)·튜브 종류/Fr·삽입 비공·삽입 길이 cm·흡인액 성상/pH·고정 상태·환자 반응/합병증·X-ray 확인 여부를 기록하세요.</div>' +
      '<button type="button" class="lt-cta lt-cardbtn" data-act="lt-open-record">간호기록지 작성 →</button></div>';
  }

  function sceneForStep() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep') return cartScene();
    if (id === 'check' || id === 'protect' || id === 'finish' || id === 'recordstep') return suppliesScene();
    if (id === 'measure') return measureScene();
    if (id === 'lube' || id === 'advance' || id === 'insertdone') return insertScene();
    if (id === 'verify') return verifyScene();
    if (id === 'fix') return fixScene();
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
      h += '<div class="lt-card lt-rxcard" id="lt-rxcard">' +
        '<div class="t">📋 처방 · <span class="lt-rxtp">LT</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.dx) + '</div>' +
        '<div class="rxsub rxneed">비위관 14~16Fr Levin·수용성 윤활제·50mL 주사기·청진기·pH 시험지·고정 테이프·곡반·방수포/수건·청결 장갑·컵과 빨대·펜라이트/설압자·생리식염수/소독솜·의료폐기물통·손소독제·간호기록지 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="lt-chip lt-countchip">🧺 담은 물품 <b id="lt-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[PREP_SLOTS.length - 1];
        h += '<div class="lt-slot sm" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.short || it.name) + '</b></div>';
      });
    } else if (id === 'check') h += overlayCheck();
    else if (id === 'protect') h += overlayProtect();
    else if (id === 'measure') h += overlayMeasure();
    else if (id === 'lube') h += overlayLube();
    else if (id === 'advance') h += overlayAdvance();
    else if (id === 'insertdone') h += overlayInsertDone();
    else if (id === 'verify') h += overlayVerify();
    else if (id === 'fix') h += overlayFix();
    else if (id === 'finish') h += overlayFinish();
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="lt-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function checkReady() {
    var c = S.check;
    return S.hygList.main.count > 0 && !!c.askOk && !!c.wri && !!c.explain && !!c.allergy && !!c.contra && !!c.nostril && (!evType() || !!c.evOk);
  }
  function protectReady() { var p = S.protect; return !!p.curtain && !!p.posOk && !!p.pad && !!p.basin && !!p.glove; }
  function measureReady() { var m = S.measure; return m.lm >= 3 && !!m.nexOk && !!m.marked; }
  function lubeReady() { var l = S.lube; return !!l.coated && !!l.dirOk && !!l.started; }
  function advanceReady() {
    var a = S.advance;
    if (S.aspRisk) return !!a.aspOk;
    if (S.vomit && !a.vomitOk) return false;
    return !!a.flexOk && !!a.advDone && !!a.watch;
  }
  function doneReady() { var d = S.insertdone; return !!d.inserted && !!d.mouth && !!d.coil; }
  function verifyReady() {
    var v = S.verify;
    if (!v.asp || !v.phOk) return false;
    if (S.pH > 5.5) return !!v.recheckOk && !!v.xray;
    if (!v.ausc) return false;
    if (S.intubated && !v.xray) return false;
    return true;
  }
  function fixReady() { var f = S.fix; return !!f.nose && !!f.cheek && !!f.pressure && !!f.loop && !!f.label && f.tape === fixCorrect(); }
  function finishReady() {
    var f = S.finish;
    if (!f.clamp || !f.position || !f.waste || !f.tidy || !f.edu) return false;
    if (S.hygList.fin.count < 1) return false;
    if (finBranchType() && !f.branchOk) return false;
    return true;
  }
  function paintCta() {
    if (!M) return;
    var i = curStepIdx(), id = STEPS[i].id, h = '';
    if (S.complete) {
      h = '<button type="button" class="lt-cta sub" data-act="lt-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      h = '<button type="button" class="lt-cta" data-act="lt-prep-done"' + (S.prep.sel.length >= okN ? '' : ' disabled') + '>준비 완료 →</button>';
    } else if (id === 'check') {
      if (S.aborted === 'contra') h = '<button type="button" class="lt-cta" data-act="lt-abort-done">보고 완료 →</button>';
      else h = '<button type="button" class="lt-cta' + (checkReady() ? '' : ' alt') + '" data-act="lt-check-done"' + (S.hygList.main.count > 0 ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'protect') h = '<button type="button" class="lt-cta' + (protectReady() ? '' : ' alt') + '" data-act="lt-protect-done">확인 완료 →</button>';
    else if (id === 'measure') h = '<button type="button" class="lt-cta' + (measureReady() ? '' : ' alt') + '" data-act="lt-measure-done">확인 완료 →</button>';
    else if (id === 'lube') h = '<button type="button" class="lt-cta' + (lubeReady() ? '' : ' alt') + '" data-act="lt-lube-done">확인 완료 →</button>';
    else if (id === 'advance') {
      if (S.aborted === 'asp') h = '<button type="button" class="lt-cta" data-act="lt-abort-done">보고 완료 →</button>';
      else h = '<button type="button" class="lt-cta' + (advanceReady() ? '' : ' alt') + '" data-act="lt-adv-done">확인 완료 →</button>';
    }
    else if (id === 'insertdone') h = '<button type="button" class="lt-cta' + (doneReady() ? '' : ' alt') + '" data-act="lt-dn-done">확인 완료 →</button>';
    else if (id === 'verify') h = '<button type="button" class="lt-cta' + (verifyReady() ? '' : ' alt') + '" data-act="lt-verify-done">확인 완료 →</button>';
    else if (id === 'fix') h = '<button type="button" class="lt-cta' + (fixReady() ? '' : ' alt') + '" data-act="lt-fix-done">확인 완료 →</button>';
    else if (id === 'finish') h = '<button type="button" class="lt-cta' + (finishReady() ? '' : ' alt') + '" data-act="lt-finish-done">간호 완료 →</button>';
    else if (id === 'recordstep') h = '<button type="button" class="lt-cta" data-act="lt-open-record">간호기록지 작성 →</button>';
    M.refs.cta.innerHTML = h;
  }

  /* ═══════════════════════════════════════════════════════════════
     v2.60.0 — 슬라이더(NEX cm · 흡인액 pH) · 문지름(삼키기 진행) · 루프
     ═══════════════════════════════════════════════════════════════ */
  function sliderFromClient(kind, cx) {
    if (!S) return;
    var tr = document.getElementById('lt-' + kind + 'track'); if (!tr) return;
    var r = tr.getBoundingClientRect(); if (r.width < 10) return;
    var f = Math.max(0, Math.min(1, (cx - r.left) / r.width));
    var val;
    if (kind === 'nex') {
      val = Math.round(NEX_MIN + f * (NEX_MAX - NEX_MIN));
      S.measure.nex = val; S.measure.nexSet = true;
      var nv = document.getElementById('lt-nexval'); if (nv) nv.textContent = fmtCm(val);
    } else {
      val = Math.round((PH_MIN + f * (PH_MAX - PH_MIN)) * 10) / 10;
      S.verify.phVal = val; S.verify.phSet = true;
      var pv = document.getElementById('lt-phval'); if (pv) pv.textContent = fmtPH(val);
    }
    var pct = ((kind === 'nex' ? (val - NEX_MIN) / (NEX_MAX - NEX_MIN) : (val - PH_MIN) / (PH_MAX - PH_MIN)) * 100);
    var kn = document.getElementById('lt-' + kind + 'knob'); if (kn) kn.style.left = pct.toFixed(1) + '%';
    var fl = document.getElementById('lt-' + kind + 'fill'); if (fl) fl.style.width = pct.toFixed(1) + '%';
  }
  function nexCheck() {
    if (!S || !S.measure || !S.measure.nexSet) return;
    var m = S.measure;
    var ok = Number(m.nex) === Number(S.nex);
    m.nexOk = ok;
    if (ok) { fx('tap'); toast('NEX ' + fmtCm(m.nex) + ' cm ✓ — 코끝 → 귓불 → 검상돌기 길이 일치', 'ok'); }
    else { fx('warn'); toast('측정한 NEX 길이와 다릅니다 — 줄자로 잰 길이(cm)를 다시 확인해 슬라이더를 맞추세요 (현재 ' + fmtCm(m.nex) + ' cm)', 'info'); }
    paintOverlay(); paintCta(); instRefresh();
  }
  function phCheck() {
    if (!S || !S.verify || !S.verify.phSet) return;
    var v = S.verify;
    var ok = Math.abs(Number(v.phVal) - Number(S.pH)) <= 0.05 + 1e-9;
    v.phOk = ok;
    if (ok) {
      if (S.pH > 5.5) { fx('warn'); toast('pH ' + fmtPH(v.phVal) + ' — 5.5 초과: 위액이 아닐 수 있습니다! 재확인하세요', 'warn'); }
      else { fx('tap'); toast('흡인액 pH ' + fmtPH(v.phVal) + ' ✓ — 위액(pH ≤5.5)으로 위 내 위치를 확인', 'ok'); }
    } else { fx('warn'); toast('시험지 색과 pH 판정이 다릅니다 — 흡인액 pH를 다시 판정하세요 (현재 ' + fmtPH(v.phVal) + ')', 'info'); }
    paintOverlay(); paintCta(); instRefresh();
  }
  function scrubAdvMove(uv) {
    var a = S.advance, d = S && S.drag;
    if (!a || !d || d.kind !== 'adv' || a.advDone || !a.flexOk) return;
    if (!inZone(uv.u, uv.v, POS.advScrub)) { d.lv = null; return; }
    if (d.lv == null) { d.lv = uv.v; return; }
    var dv = uv.v - d.lv;
    d.lv = uv.v;
    if (dv > 0.0005) {
      a.advProg = Math.min(ADV_NEED, (a.advProg || 0) + dv);
      var bar = document.getElementById('lt-adv-bar'); if (bar) bar.style.width = pctBar(a.advProg, ADV_NEED);
      var val = document.getElementById('lt-advval'); if (val) val.textContent = pctBar(a.advProg, ADV_NEED);
      if (a.advProg >= ADV_NEED - 1e-6) {
        a.advDone = true; fx('ok');
        toast('삼키기 유도·진행 완료 ✓ — 표시선까지 천천히 삽입', 'ok');
        paintOverlay(); paintCta(); instRefresh();
      }
    }
  }
  function scrubEnd() { /* 진행률은 advProg에 유지 */ }

  function loop(ts) {
    if (!M || M.dead) return;
    var dt = Math.min(0.08, Math.max(0, (ts - M.last) / 1000)); M.last = ts;
    var el = Math.floor((Date.now() - S.startAt) / 1000);
    if (el !== M.lastClock) { M.lastClock = el; if (M.refs.elapsed) M.refs.elapsed.textContent = mmss(Math.min(el, 999)); }
    if (S.complete) {
      var c = S.complete; c.t -= dt;
      if (c.t <= 0) finishCountdown(); else updateCountdownUI();
    }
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
    var f = document.querySelector('.lt-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.lt-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('lt-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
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
    var h = '<div class="lt-cover" id="lt-hyg-cover"><div class="lt-hygcard">' +
      '<div class="lt-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="lt-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="lt-hyg-body">' +
        '<div class="lt-hyg-frame" id="lt-hyg-frame" data-method="' + esc(hy.method || 'soap') + '">' +
          '<svg class="lt-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="lt-hyg-img" id="lt-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="lt-hyg-ring" id="lt-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="lt-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="lt-hyg-step">' + methodName + '</div><div class="lt-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="lt-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="lt-hyg-cta"><button type="button" data-act="lt-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="lt-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="lt-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="lt-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="lt-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="lt-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="lt-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, e = S.emr || {};
    return '<div class="lt-emr" id="lt-emr"><div class="lt-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="lt-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="lt-emr-sec"><div class="h">대상자</div>' +
        '<div class="lt-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="lt-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="lt-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="lt-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="lt-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="lt-emr-row"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div></div>' +
      '<div class="lt-emr-sec"><div class="h">처방 · 비위관(L-tube) 삽입 기준</div>' +
        '<div class="lt-emr-rx">' + esc(S.rxText) + '</div>' +
        (e.order ? '<div class="lt-emr-row" style="margin-top:4px;"><span>처방</span><b>' + esc(e.order) + '</b></div>' : '') +
        (e.note ? '<div class="lt-emr-row"><span>메모</span><b>' + esc(e.note) + '</b></div>' : '') +
        '<div class="lt-emr-row"><span>손위생·대상자 확인</span><b>물과 비누로 손위생 6단계 → “성함이 어떻게 되세요?” 개방형 질문 → 입원팔찌·등록번호를 처방지와 대조 → 목적·절차 설명, 불편하면 손 들기 수신호 약속, 비강 개통성·두개저 골절·식도정맥류 등 금기, 윤활제·테이프 알레르기 사정</b></div>' +
        '<div class="lt-emr-row"><span>물품 준비</span><b>비위관(L-tube 14~16Fr Levin)·수용성 윤활제(젤리)·50mL 주사기(관장용/Toomey)·청진기·pH 시험지·고정 테이프(Y자·나비)·곡반(emesis basin)·방수포·수건·청결 장갑·컵과 빨대(물)·펜라이트·설압자·생리식염수·소독솜·의료폐기물통·손소독제·간호기록지 (함정: 유성/바셀린 윤활제·너무 굵은 카테터·비멸균/개봉 방치 카테터)</b></div>' +
        '<div class="lt-emr-row"><span>체위·준비</span><b>프라이버시 보호(커튼·스크린) · 고파울러 체위(60~90°)로 앉히고 턱을 약간 들게 함 · 수건/방수포 · 곡반 배치 · 청결 장갑</b></div>' +
        '<div class="lt-emr-row"><span>길이 측정(NEX)</span><b>코끝 → 귓불 → 검상돌기까지 측정해 관에 테이프로 표시선을 표시(성인 보통 50~60cm) · 측정 길이(cm)를 기록 · 코끝→배꼽·눈대중 측정 금지</b></div>' +
        '<div class="lt-emr-row"><span>윤활·삽입</span><b>관 끝부분 10~15cm에 수용성 윤활제를 충분히 도포(유성 윤활제 금지) · 비중격을 따라 코 안쪽 바닥 방향으로 수평에 가깝게 부드럽게 삽입(코 위쪽으로 밀지 않음 · 억지 삽입 금지)</b></div>' +
        '<div class="lt-emr-row"><span>인두 도달</span><b>턱을 가슴 쪽으로 굴곡 · 물 한 모금을 삼키게 하며 삼킬 때 관을 1~2cm씩 진행 · 구역·기침·청색증·호흡곤란 시 즉시 중단·발관·호흡 사정·보고 · 구토 시 머리를 옆으로 돌려 흡인 방지</b></div>' +
        '<div class="lt-emr-row"><span>꼬임 확인·위치 확인</span><b>표시선까지 삽입 후 펜라이트·설압자로 구강 내 꼬임 확인 · 50mL 주사기로 위 내용물 흡인 → pH ≤5.5 확인(위액) · 청진(공기 주입음)은 보조 확인으로 단독 확진 부적합 · 기관삽관·의식저하·pH >5.5 시 흉부 X-ray로 확진</b></div>' +
        '<div class="lt-emr-row"><span>고정</span><b>코 주변 피부 건조·청결 · 코등·볼에 Y자/나비 테이프로 고정(압박 궤양·꺾임 주의, 귀·이마 쪽으로 팽팽하게 당기지 않음) · 접착제 알레르기 시 저자극 실리콘·거즈 대체를 담당에게 확인 · 삽입 길이(cm) 기록</b></div>' +
        '<div class="lt-emr-row"><span>마무리</span><b>처방에 따라 클램핑·마개·배액백 연결 · 체위 정리 · 물품 분리배출(오염 → 의료폐기물통, 일반 쓰레기통 금지) · 관 당기지 않기·구강간호·코·목 불편·연하 시 통증·호흡곤란·출혈 시 즉시 보고 교육 · 마무리 손위생 6단계 · 간호기록지</b></div></div>' +
      '</div>';
  }
  function ccLine() {
    var c = String((S.patient && S.patient.cc) || '').trim();
    if (/호소함/.test(c)) return c;
    return c + ' 호소함 — 비위관(L-tube) 삽입 후 위치 확인 시행';
  }
  function respTextOf() {
    if (S.aborted === 'contra' || S.contra) return '두개저 골절 의심 — 비위관 삽입 금기로 시술하지 않고 담당 의료진에게 즉시 보고';
    if (S.aborted === 'asp' || S.aspRisk) return '삽입 중 기침·호흡곤란·청색증(SpO2 저하) — 즉시 중단·발관 후 호흡·발성·SpO2 사정, 담당에게 보고';
    if (S.pH > 5.5) return '흡인액 pH ' + fmtPH(S.pH) + '(>5.5) — 위액 아님 의심: 투여 보류·흉부 X-ray 재확인·담당 보고';
    var fxL = S.fix.tape === 'tape_s' ? FIX_LABEL.silicone : (S.fix.tape === 'tape_y' ? FIX_LABEL.ytape : 'Y자/나비 테이프 코등·볼 고정');
    if (S.tapeAllergy) return '접착제(테이프) 알레르기 확인 — ' + fxL + '으로 대체 고정, 이상 반응 없음';
    if (S.dementia) return '고령 치매 — 관 당김: 고정 상태 확인·담당 상의·보호자 설명 후 이상 반응 없음';
    if (S.peds) return '소아 — 투여 전 잔여량 ' + S.residual + 'mL(체중 ' + S.weight + 'kg) 사정 후 보류·보고, 이상 반응 없음';
    if (S.refuse) return '불안·삽입 거부 — 목적·과정 설명·불안 완화 후 동의 하에 삽입, 이상 반응 없음';
    return tubeLabel() + ' ' + S.nostril + ' · NEX ' + fmtCm(S.nex) + ' cm 삽입, 위 내용물 흡인 pH ' + fmtPH(S.pH) + '(≤5.5) 확인 — 이상 반응 없음';
  }
  function recordRespList() {
    var first = respTextOf();
    var out = [first];
    RECORD_RESPS_UI.forEach(function (t) { if (t !== first && out.indexOf(t) < 0) out.push(t); });
    return out;
  }
  function verifyDesc() {
    var v = S.verify;
    if (S.pH > 5.5) return '흡인액 pH ' + fmtPH(S.pH) + '(>5.5) — 위액 아님 의심, 투여 보류·흉부 X-ray' + (v.xray ? ' 확인' : ' 재확인 필요');
    return '위 내용물 흡인 · pH ' + fmtPH(S.pH) + '(≤5.5, 위 내 확인) · 공기 주입음 청진(보조)' + (v.xray ? ' · 흉부 X-ray 확인' : ' · X-ray 미시행');
  }
  function fixDesc() {
    var l = S.fix.tape === 'tape_s' ? FIX_LABEL.silicone : (S.fix.tape === 'tape_y' ? FIX_LABEL.ytape : 'Y자/나비 테이프 코등·볼 고정');
    return l + ' — 코등·비중격 압박 궤양 없음, 삽입 길이 ' + fmtCm(S.nex) + ' cm 표시·기록';
  }
  function recordHTML() {
    var r = S.record, p = S.patient;
    var RCHECKS = recordChecks();
    var doneN = r.checks.filter(Boolean).length;
    var h = '<div class="lt-cover" id="lt-rec-cover"><div class="lt-record">' +
      '<div class="lt-rec-hd"><b>🗒 간호기록지 · 비위관(L-tube) 삽입·고정·확인</b><span class="stamp">' + stampText() + '</span><button type="button" class="x" data-act="lt-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;color:#24383c;">×</button></div>' +
      '<div class="lt-rec-body">' +
        '<div class="lt-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="lt-rec-cc"><span>주호소(c.c)</span><b>' + esc(ccLine()) + '</b></div>' +
        '<div class="lt-rec-sec"><div class="lb">비위관(L-tube) 삽입·고정·확인 기록 <em>직접 확인·수행한 내용</em></div><div class="lt-rec-grid">' +
          '<div class="lt-rec-field"><span>처방 · 진단</span><b>' + esc(rxSummary()) + ' · ' + esc(p.dx) + '</b></div>' +
          '<div class="lt-rec-field"><span>측정 시각</span><b>' + esc(S.times.measured || '—') + '</b></div>' +
          '<div class="lt-rec-field"><span>튜브 종류 · 굵기</span><b>' + esc(tubeLabel()) + '</b></div>' +
          '<div class="lt-rec-field"><span>삽입 비공</span><b>' + esc(S.nostril) + '</b></div>' +
          '<div class="lt-rec-field"><span>삽입 길이 (NEX)</span><b>' + fmtCm(S.nex) + ' cm</b></div>' +
          '<div class="lt-rec-field"><span>흡인액 성상 · pH</span><b>위 내용물 흡인 · pH ' + fmtPH(S.pH) + (S.pH <= 5.5 ? ' (≤5.5, 위 내)' : ' (>5.5, 재확인 필요)') + '</b></div>' +
          '<div class="lt-rec-field"><span>위치 확인 · X-ray</span><b>' + esc(verifyDesc()) + '</b></div>' +
          '<div class="lt-rec-field"><span>고정 상태</span><b>' + esc(fixDesc()) + '</b></div>' +
          '<div class="lt-rec-field"><span>환자 반응 · 합병증</span><b>' + esc(respTextOf()) + '</b></div>' +
          '<div class="lt-rec-field"><span>마무리</span><b>처방에 따라 클램핑·마개/배액백 연결 · 체위 정리 · 오염 물품 의료폐기물통 분리배출 · 마무리 손위생(6단계) · 관 당기지 않기·구강간호·이상 증상 보고 교육</b></div>' +
        '</div></div>' +
        '<div class="lt-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RCHECKS.length + '</em></div><div class="lt-rec-checks">';
    RCHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="lt-rec-check' + (on ? ' on' : '') + '" data-act="lt-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="lt-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="lt-rec-resps">';
    recordRespList().forEach(function (t) { h += '<button type="button" class="lt-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="lt-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="lt-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="lt-rec-note" id="lt-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="lt-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="lt-rec-submit"' + (doneN === RCHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var abortMsg = '';
    if (R.aborted === 'contra') abortMsg = '<div class="lt-tuberes bad"><span>금기</span><b>두개저 골절 의심 — 비위관 삽입 금기: 시술하지 않고 담당 의료진에게 즉시 보고했습니다.</b></div>';
    else if (R.aborted === 'asp') abortMsg = '<div class="lt-tuberes bad"><span>기도 의심</span><b>삽입 중 기도 오삽입 의심 — 즉시 중단·발관, 호흡·발성·SpO2 사정 후 담당에게 보고했습니다.</b></div>';
    var h = '<div class="lt-cover" id="lt-res-cover"><div class="lt-result">' +
      '<div class="lt-res-top">' +
        '<div class="lt-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="lt-res-title"><div class="k">확장 임상 술기 24번 · 비위관(L-tube) 삽입·고정·확인</div><h2>24 비위관(L-tube) 삽입·고정·확인</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="lt-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="lt-res-body">' + abortMsg +
        '<div class="lt-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="lt-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="lt-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="lt-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="lt-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="lt-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      '<div class="lt-res-ft"><button type="button" class="retry" data-act="lt-retry">다시 연습하기</button><button type="button" class="exit" data-act="lt-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="lt-cover lt-exitcover" id="lt-exitcover"><div class="lt-exitcard" role="dialog" aria-modal="true" aria-labelledby="lt-exit-title">' +
      '<div class="lt-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="lt-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="lt-exit-actions"><button type="button" class="stay" data-act="lt-exit-stay">계속 연습</button><button type="button" class="leave" data-act="lt-exit-leave">나가기</button></div>' +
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
    var __hi = M.refs.fx.querySelector('#lt-hyg-img');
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
    if (id === 'protect') S.protect = newProtect();
    if (id === 'measure') S.measure = newMeasure();
    if (id === 'lube') S.lube = newLube();
    if (id === 'advance') S.advance = newAdvance();
    if (id === 'insertdone') S.insertdone = newInsertDone();
    if (id === 'verify') S.verify = newVerify();
    if (id === 'fix') S.fix = newFix();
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
    if (i === 3 && !S.times.measured) S.times.measured = hhmmNow();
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(24, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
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
    if (S.aborted !== 'contra' && S.aborted !== 'asp') return;
    fx('fanfare');
    S.record.open = false; S.emrOpen = false; S._hygKey = null;
    var elapsed = Math.max(1, Math.floor((Date.now() - S.startAt) / 1000));
    var pass = S.score >= 80;
    var saved = null;
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(24, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(), aborted: S.aborted,
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(24, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__LTSIM_SESSION = { key: (window.__LTSIM_SESSION && window.__LTSIM_SESSION.key) || '24lt|practice', S: S };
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
    M.homeBtn = M.root.querySelector('.lt-home');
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
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'lt-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
  function dragIcon(k) {
    if (k === 'band') return 'band';
    if (k === 'curtain') return 'curtain';
    if (k === 'pad') return 'pad';
    if (k === 'basin') return 'basin';
    if (k === 'cleangloves') return 'gloves';
    if (k === 'ruler') return 'ruler';
    if (k === 'marktape') return 'tape';
    if (k === 'lubeitem') return 'lube';
    if (k === 'tubestart' || k === 'inscomplete') return 'tube';
    if (k === 'penlight') return 'penlight';
    if (k === 'syringe') return 'syringe';
    if (k === 'phstrip') return 'ph';
    if (k === 'steth') return 'steth';
    if (k === 'tape_y') return 'tape';
    if (k === 'tape_s') return 'silicone';
    if (k === 'lengthlabel') return 'label';
    if (k === 'clamp') return 'clamp';
    if (k === 'wastegauze') return 'olddress';
    if (k === 'wastekit') return 'biowaste';
    return 'box';
  }
  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'lt-hyg-cover') { closeHyg(); return; }
    if (t.id === 'lt-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.lt-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.lt-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#lt-fx')) return;
    if (S.complete && t.closest && t.closest('#lt-frame')) return;
    if (S.done) return;
    if (t.closest && t.closest('.lt-tray-item')) return;
    var i = curStepIdx(), id = STEPS[i].id;
    /* ── 무대 드래그 아이템 ── */
    var di = t.closest && t.closest('.lt-ditem');
    if (di) {
      if (S.complete) return;
      var dk = di.getAttribute('data-drag');
      if (dk) { S.drag = { mode: 'ditem', k: dk, x0: e.clientX, y0: e.clientY, moved: false, icon: dragIcon(dk) }; try { e.preventDefault(); } catch (erJ) {} return; }
    }
    /* ── 슬라이더 (NEX cm · 흡인액 pH) ── */
    var slEl = t.closest && t.closest('.lt-vknob, .lt-vtrack');
    if (slEl) {
      var m0 = /^lt-([a-z]+)track$/.exec(slEl.id || '');
      var kind = slEl.getAttribute('data-sl') || (m0 ? m0[1] : '');
      if (kind === 'nex') {
        if (id !== 'measure' || S.measure.lm < 3 || S.measure.nexOk) return;
        S.drag = { mode: 'nex', id: e.pointerId == null ? 1 : e.pointerId };
        sliderFromClient('nex', e.clientX);
        try { e.preventDefault(); } catch (erN) {}
        return;
      }
      if (kind === 'ph') {
        if (id !== 'verify' || !S.verify.phSample || S.verify.phOk) return;
        S.drag = { mode: 'ph', id: e.pointerId == null ? 1 : e.pointerId };
        sliderFromClient('ph', e.clientX);
        try { e.preventDefault(); } catch (erP) {}
        return;
      }
    }
    /* ── 문지름 구역 (삼키기 진행) ── */
    var scz = t.closest && t.closest('.lt-scrubzone');
    if (scz) {
      var sk = scz.getAttribute('data-scrub');
      if (sk === 'adv') {
        if (S.aspRisk || (S.vomit && !S.advance.vomitOk)) return;
        if (!S.advance.flexOk) { toast('먼저 굴곡 체위 핫스팟(턱을 가슴으로 굴곡)을 고르세요', 'info'); return; }
        if (S.advance.advDone) return;
        var uvS0 = uvFromClient(e.clientX, e.clientY);
        S.drag = { mode: 'scrub', kind: 'adv', lv: uvS0 ? uvS0.v : null };
        try { e.preventDefault(); } catch (erS) {}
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
    if (S.drag && S.drag.mode === 'nex') { sliderFromClient('nex', e.clientX); return; }
    if (S.drag && S.drag.mode === 'ph') { sliderFromClient('ph', e.clientX); return; }
    if (S.drag && S.drag.mode === 'scrub') {
      var uvS = uvFromClient(e.clientX, e.clientY); if (!uvS) return;
      if (S.drag.kind === 'adv') scrubAdvMove(uvS);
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
    var d = S.drag; if (!d) return;
    if (d.mode === 'nex') { S.drag = null; nexCheck(); return; }
    if (d.mode === 'ph') { S.drag = null; phCheck(); return; }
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
    if (t.id === 'lt-rec-note' && S.record) { S.record.note = t.value; return; }
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'lt-exitcover' || (tgtC.classList && tgtC.classList.contains('lt-cover')))) return;
    }
    if (e.target && e.target.id === 'lt-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#lt-emr') && !e.target.closest("[data-act='lt-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#lt-emr') && !e.target.closest("[data-act='lt-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var trIt = e.target.closest && e.target.closest('.lt-tray-item');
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
    if (act === 'lt-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'lt-exit-stay') { stayInSim(); return; }
    if (act === 'lt-exit-leave') { exitToHome(); return; }
    if (act === 'lt-count-skip') { skipCountdown(); return; }
    if (act === 'lt-retry') { retry(); return; }
    if (act === 'lt-exit') { exitToHome(); return; }
    if (act === 'lt-hyg') {
      var mth = el ? el.getAttribute('data-m') : 'soap';
      if (id === 'check') openHyg('main', mth);
      else if (id === 'finish') openHyg('fin', mth);
      else toast('이 단계에서는 상단 손위생 버튼이 필요하지 않아요', 'info');
      return;
    }
    if (act === 'lt-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'lt-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'lt-hyg-close') { closeHyg(); return; }
    if (act === 'lt-hyg-start') { hygStart(); return; }
    if (S.complete) return;

    /* ── 1/11 물품 준비 ── */
    if (act === 'lt-prep-done') {
      if (id !== 'prep') return;
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var missP = S.items.filter(function (it) { return it.ok && !S.prep.selMap[it.i]; });
      if (S.prep.sel.length < okN) { addErr('prep-miss', '물품 준비 누락 — ' + (missP[0] ? missP[0].name : '필수 물품') + ' 등 ' + missP.length + '개가 빠졌어요 (−2)', 'prep-miss', 2); return; }
      completeStep('물품 준비 완료'); return;
    }
    /* ── 2/11 손위생·대상자 확인·설명·금기 사정 ── */
    if (act === 'lt-ask') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
      var ak = el.getAttribute('data-k'); S.check.ask = ak;
      if (ak === 'open') { S.check.askOk = true; fx('tap'); toast('개방형 질문 ✓ — “성함이 어떻게 되세요?”', 'ok'); }
      else { S.check.askOk = false; addErr('ask-closed', '폐쇄형 질문 — “OOO 님이세요?”라고 물으면 동명이인·대상자 오인을 막을 수 없습니다. 개방형 질문으로 성함을 확인합니다 (−2)', 'ask-closed', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-ck') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
      var ck = el.getAttribute('data-k');
      if (S.check[ck]) return;
      S.check[ck] = true; fx('tap');
      if (ck === 'explain') toast('목적·절차·손 들기 수신호 약속 ✓ — 불편하면 손을 들도록 안내', 'ok');
      else if (ck === 'allergy') {
        if (S.tapeAllergy) toast('⚠ 윤활제·테이프 알레르기 병력 확인 — 접착제(테이프) 알레르기! 저자극 실리콘 고정을 담당에게 확인', 'warn');
        else toast('윤활제·테이프 알레르기 없음 ✓', 'ok');
      } else if (ck === 'contra') {
        if (S.contra) toast('⚠ 두개저 골절 의심(안경 모양 멍·맑은 콧물) — 비위관 삽입 금기! 시술하지 말고 보고하세요', 'warn');
        else toast('두개저 골절·식도정맥류 등 금기 병력 없음 ✓', 'ok');
      } else if (ck === 'nostril') toast('비강 개통성 확인 ✓ — ' + S.nostril + ' 개통, 비출혈·비중격 손상 없음', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-ev') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
      if (!evRevealed()) return;
      var ek = el.getAttribute('data-k'); S.check.ev = ek;
      var et = evType();
      if (ek === evGood()) {
        S.check.evOk = true; fx('ok');
        if (et === 'contra') { S.aborted = 'contra'; S.times.reported = hhmmNow(); toast('두개저 골절 의심 — 시술하지 않고 담당 의료진에게 즉시 보고 ✓', 'ok'); }
        else toast('목적·과정 설명·불안 완화·동의 확인 ✓', 'ok');
      } else {
        S.check.evOk = false;
        var emsg;
        if (et === 'contra') {
          if (ek === 'gentle') emsg = '비위관을 부드럽게 넣어 봄 — 두개저 골절 의심 시 비위관은 뇌로 관이 들어갈 수 있어 금기입니다. 시행하지 않고 담당 의료진에게 즉시 보고합니다 (−2)';
          else if (ek === 'nose') emsg = '콧물을 멈추려고 관을 넣음 — 뇌손상 위험이 있습니다. 두개저 골절 의심 시 비위관 삽입은 금기이므로 보고합니다 (−2)';
          else emsg = '구강관으로 바꾸면 되니 바로 넣음 — 구강관도 의료진 평가가 필요합니다. 금기 시 시술하지 않고 보고합니다 (−2)';
        } else {
          if (ek === 'force') emsg = '환자를 설득하지 않고 강제로 삽입 — 거부·손상 위험이 큽니다. 목적·과정·협조 방법을 설명하고 불안을 완화한 뒤 동의를 얻습니다 (−2)';
          else if (ek === 'leave') emsg = '“알아서 하세요”라고 나감 — 설명과 지지가 필요합니다. 목적·과정을 설명하고 불안을 완화합니다 (−2)';
          else emsg = '마취제를 임의로 투여 — 처방이 필요합니다. 설명·불안 완화·의료진 판단이 우선입니다 (−2)';
        }
        addErr('ev-wrong', emsg, 'ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '손위생 누락 — 대상자 확인 전 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'check-hyg', 2); return; }
      var cmiss = [];
      if (!S.check.askOk) cmiss.push('개방형 질문'); if (!S.check.wri) cmiss.push('입원팔찌↔처방 대조');
      if (!S.check.explain) cmiss.push('설명·수신호'); if (!S.check.allergy) cmiss.push('알레르기 사정');
      if (!S.check.contra) cmiss.push('금기 확인'); if (!S.check.nostril) cmiss.push('비강 개통성');
      if (cmiss.length) { addErr('check-miss', '대상자 확인·사정 누락 — ' + cmiss.join(' · ') + ' (−2)', 'check-miss', 2); return; }
      if (evType() && !S.check.evOk) { addErr('check-ev', (evType() === 'contra' ? '두개저 골절 의심 — 비위관 삽입 금기입니다. 시술하지 않고 담당 의료진에게 즉시 보고해야 합니다' : '불안·삽입 거부 대응 누락 — 목적·과정을 설명하고 불안을 완화한 뒤 동의·의료진 판단을 확인해야 합니다') + ' (−2)', 'check-ev', 2); return; }
      completeStep('손위생·대상자 확인·설명·금기 사정 완료'); return;
    }
    if (act === 'lt-abort-done') { finishAborted(); return; }
    /* ── 3/11 프라이버시·체위·방수포·곡반·청결 장갑 ── */
    if (act === 'lt-pos') {
      if (id !== 'protect') return;
      var pk = el.getAttribute('data-k'); S.protect.pos = pk;
      if (pk === 'good') { S.protect.posOk = true; fx('tap'); toast('고파울러 체위 60~90° ✓ — 상체를 세워 흡인 예방', 'ok'); }
      else if (pk === 'flat') { S.protect.posOk = false; addErr('pos-flat', '평평하게 눕힘 — 구역·흡인 위험이 커집니다. 고파울러 체위(60~90°)로 앉혀 기도를 보호합니다 (−2)', 'pos-flat', 2); }
      else { S.protect.posOk = false; addErr('pos-trend', '상체를 뒤로 젖힘 — 위 내용물 흡인 위험이 커집니다. 고파울러 체위(60~90°)로 앉힙니다 (−2)', 'pos-trend', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-protect-done') {
      if (id !== 'protect') return;
      var pm = [];
      if (!S.protect.curtain) pm.push('프라이버시(커튼·스크린)'); if (!S.protect.posOk) pm.push('고파울러 체위');
      if (!S.protect.pad) pm.push('방수포·수건'); if (!S.protect.basin) pm.push('곡반'); if (!S.protect.glove) pm.push('청결 장갑');
      if (pm.length) { addErr('protect-miss', '프라이버시·체위·방수포·곡반·청결 장갑 누락 — ' + pm.join(' · ') + ' (−2)', 'protect-miss', 2); return; }
      completeStep('프라이버시·고파울러 체위·방수포·곡반·청결 장갑 완료'); return;
    }
    /* ── 4/11 NEX 길이 측정·테이프 표시 ── */
    if (act === 'lt-m-trap') {
      if (id !== 'measure') return;
      S.measure.umb = true;
      addErr('measure-umb', '코끝 → 배꼽까지 측정 — 너무 길어 위·십이지장 손상·기도 진입 위험이 있습니다. 코끝 → 귓불 → 검상돌기(NEX)로 측정합니다 (−2)', 'measure-umb', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-measure-done') {
      if (id !== 'measure') return;
      var mm = [];
      if (S.measure.lm < 3) mm.push('코끝→귓불→검상돌기 측정'); if (!S.measure.nexOk) mm.push('NEX 길이(cm) 슬라이더'); if (!S.measure.marked) mm.push('테이프 표시선');
      if (mm.length) { addErr('measure-miss', 'NEX 측정·표시 누락 — ' + mm.join(' · ') + ' (−2)', 'measure-miss', 2); return; }
      completeStep('NEX ' + fmtCm(S.nex) + ' cm 측정·테이프 표시 완료'); return;
    }
    /* ── 5/11 수용성 윤활제 도포·삽입 시작 ── */
    if (act === 'lt-lube-trap') {
      if (id !== 'lube') return;
      S.lube.oil = true;
      addErr('lube-oil', '유성(바셀린) 윤활제 — 기도로 들어가면 폐 흡인·화학적 폐렴을 일으킵니다. 수용성 윤활제를 관 끝 10~15cm에 충분히 도포합니다 (−2)', 'lube-oil', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-lube-dir') {
      if (id !== 'lube') return;
      if (!S.lube.coated) { toast('먼저 수용성 윤활제를 관 끝부분에 도포하세요', 'info'); return; }
      var dk = el.getAttribute('data-k'); S.lube.dir = dk;
      if (dk === 'floor') { S.lube.dirOk = true; fx('tap'); toast('비중격을 따라 코 안쪽 바닥 방향·수평에 가깝게 ✓', 'ok'); }
      else if (dk === 'up') { S.lube.dirOk = false; addErr('lube-up', '코 위쪽(콧대)으로 밀기 — 비중격·비강 점막 손상과 뇌 쪽 진입 위험이 있습니다. 비중격을 따라 코 안쪽 바닥 방향으로 수평에 가깝게 삽입합니다 (−2)', 'lube-up', 2); }
      else { S.lube.dirOk = false; addErr('lube-hard', '저항이 있어도 힘껏 밀어 넣기 — 점막 손상·출혈·천공 위험이 있습니다. 저항·통증이 있으면 멈추고 사정합니다 (−2)', 'lube-hard', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-lube-done') {
      if (id !== 'lube') return;
      var lm = [];
      if (!S.lube.coated) lm.push('수용성 윤활제 도포'); if (!S.lube.dirOk) lm.push('삽입 방향'); if (!S.lube.started) lm.push('삽입 시작');
      if (lm.length) { addErr('lube-miss', '윤활제 도포·삽입 시작 누락 — ' + lm.join(' · ') + ' (−2)', 'lube-miss', 2); return; }
      completeStep('수용성 윤활제 도포·삽입 시작 완료'); return;
    }
    /* ── 6/11 인두 도달·목 굴곡·삼키기 유도 ── */
    if (act === 'lt-asp') {
      if (id !== 'advance' || !S.aspRisk) return;
      var ask = el.getAttribute('data-k'); S.advance.asp = ask;
      if (ask === 'stop') { S.advance.aspOk = true; S.aborted = 'asp'; S.times.reported = hhmmNow(); fx('ok'); toast('즉시 삽입 중단·발관·호흡 사정·담당 보고 ✓', 'ok'); }
      else {
        S.advance.aspOk = false;
        if (ask === 'push') addErr('asp-wrong', '빨리 밀어 넣어 끝까지 진행 — 기도·폐 손상 위험이 큽니다. 즉시 삽입을 중단하고 관을 빼낸 뒤 사정·보고합니다 (−2)', 'asp-wrong', 2);
        else if (ask === 'water') addErr('asp-wrong', '그대로 두고 물을 마시게 함 — 흡인·천공 위험이 있습니다. 즉시 중단·발관·사정·보고합니다 (−2)', 'asp-wrong', 2);
        else addErr('asp-wrong', '고정하고 청진만 해 봄 — 기도에 들어간 관은 즉시 중단·제거·사정이 우선입니다 (−2)', 'asp-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-vomit') {
      if (id !== 'advance' || !S.vomit) return;
      var vk = el.getAttribute('data-k'); S.advance.vomit = vk;
      if (vk === 'turn') { S.advance.vomitOk = true; fx('tap'); toast('반좌위로 머리를 옆으로 돌려 흡인 방지·흡인기 준비 ✓', 'ok'); }
      else {
        S.advance.vomitOk = false;
        if (vk === 'lie') addErr('vomit-wrong', '환자를 눕히고 계속 삽입 — 흡인·기도 폐색 위험이 큽니다. 반좌위로 머리를 옆으로 돌리고 흡인을 막습니다 (−2)', 'vomit-wrong', 2);
        else if (vk === 'swallow') addErr('vomit-wrong', '구토를 삼키게 함 — 흡인 위험이 있습니다. 머리를 옆으로 돌려 배출하고 흡인기·토기를 준비합니다 (−2)', 'vomit-wrong', 2);
        else addErr('vomit-wrong', '관을 그대로 두고 영양액 투여 — 위치 확인 전 투여는 금지입니다 (−2)', 'vomit-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-flex') {
      if (id !== 'advance' || S.aspRisk || (S.vomit && !S.advance.vomitOk)) return;
      var fk = el.getAttribute('data-k'); S.advance.flex = fk;
      if (fk === 'good') { S.advance.flexOk = true; fx('tap'); toast('턱을 가슴 쪽으로 굴곡 ✓ — 물 한 모금을 삼키게 하며 진행', 'ok'); }
      else if (fk === 'ext') { S.advance.flexOk = false; addErr('flex-ext', '고개를 뒤로 젖히기 — 기도로 들어가기 쉽습니다. 턱을 가슴 쪽으로 굴곡합니다 (−2)', 'flex-ext', 2); }
      else { S.advance.flexOk = false; addErr('flex-gulp', '물을 벌컥 마시게 하며 한 번에 밀어 넣기 — 흡인·기도 오삽입 위험이 있습니다. 물 한 모금을 삼킬 때 1~2cm씩 진행합니다 (−2)', 'flex-gulp', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-adv') {
      if (id !== 'advance' || S.aspRisk || (S.vomit && !S.advance.vomitOk)) return;
      if (S.advance.watch) return;
      S.advance.watch = true; fx('tap'); toast('구역·기침·청색증·호흡곤란 관찰 ✓ — 이상 없음', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-adv-done') {
      if (id !== 'advance') return;
      if (S.aspRisk && !S.advance.aspOk) { addErr('asp-miss', '기도 오삽입 의심 — 즉시 삽입을 중단하고 관을 빼낸 뒤 호흡·발성·SpO2를 사정하고 보고해야 합니다 (−2)', 'asp-miss', 2); return; }
      if (S.vomit && !S.advance.vomitOk) { addErr('vomit-miss', '구토 대응 누락 — 머리를 옆으로 돌려 흡인을 막고 흡인기·토기 준비 후 안정되면 다시 시행해야 합니다 (−2)', 'vomit-miss', 2); return; }
      var am = [];
      if (!S.advance.flexOk) am.push('턱을 가슴 쪽으로 굴곡'); if (!S.advance.advDone) am.push('삼키기 유도·진행'); if (!S.advance.watch) am.push('구역·기침·청색증 관찰');
      if (am.length) { addErr('adv-miss', '목 굴곡·삼키기·관찰 누락 — ' + am.join(' · ') + ' (−2)', 'adv-miss', 2); return; }
      completeStep('인두 도달·목 굴곡·삼키기 유도 완료'); return;
    }
    /* ── 7/11 표시선까지 삽입 완료·구강 내 꼬임 확인 ── */
    if (act === 'lt-dn') {
      if (id !== 'insertdone') return;
      if (!S.insertdone.mouth) { toast('먼저 펜라이트·설압자로 구강 내 꼬임을 확인하세요', 'info'); return; }
      if (S.insertdone.coil) return;
      S.insertdone.coil = true; fx('tap'); toast('목·인두 꺾임 없음 확인 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-dn-trap') {
      if (id !== 'insertdone') return;
      S.insertdone.skipped = true;
      addErr('done-skip', '구강 내 꼬임 확인 없이 고정 — 관이 말려 들어가거나 꺾인 채 고정되면 이탈·흡인·점막 손상 위험이 있습니다. 펜라이트·설압자로 반드시 확인합니다 (−2)', 'done-skip', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-dn-done') {
      if (id !== 'insertdone') return;
      var dm = [];
      if (!S.insertdone.inserted) dm.push('표시선까지 삽입'); if (!S.insertdone.mouth) dm.push('구강 내 꼬임 확인'); if (!S.insertdone.coil) dm.push('목·인두 꺾임 확인');
      if (dm.length) { addErr('done-miss', '표시선 삽입·꼬임 확인 누락 — ' + dm.join(' · ') + ' (−2)', 'done-miss', 2); return; }
      completeStep('표시선까지 삽입·구강 내 꼬임 확인 완료'); return;
    }
    /* ── 8/11 위치 확인 — 흡인·pH·청진·X-ray ── */
    if (act === 'lt-v') {
      if (id !== 'verify') return;
      if (!S.verify.phOk) { toast('먼저 흡인액 pH를 확인하세요', 'info'); return; }
      if (S.verify.xray) return;
      S.verify.xray = true; fx('snap'); toast('흉부 X-ray 의뢰 ✓ — 관 끝이 횡격막 아래(위 내)에 있는지 확인', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-v-trap') {
      if (id !== 'verify') return;
      S.verify.ausconly = true;
      addErr('verify-ausconly', '공기 주입음 청진만으로 위치 확인 — 청진은 보조 확인일 뿐 단독 확진은 부적합합니다. 흡인액 pH(≤5.5) 확인·필요 시 흉부 X-ray로 확진합니다 (−2)', 'verify-ausconly', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-ph-branch') {
      if (id !== 'verify' || S.pH <= 5.5) return;
      var pk2 = el.getAttribute('data-k'); S.verify.recheck = pk2;
      if (pk2 === 'recheck') { S.verify.recheckOk = true; fx('ok'); toast('투여 보류·흉부 X-ray 재확인·담당 보고 ✓', 'ok'); }
      else {
        S.verify.recheckOk = false;
        if (pk2 === 'give') addErr('ph-wrong', 'pH 7은 정상이라며 투여 — 중성·알칼리성은 위액이 아닐 수 있습니다. 투여하지 말고 흉부 X-ray로 위치를 재확인합니다 (−2)', 'ph-wrong', 2);
        else if (pk2 === 'wet') addErr('ph-wrong', 'pH 시험지를 물에 적신 뒤 판정 — 흡인액을 시험지에 그대로 묻혀 판정해야 합니다 (−2)', 'ph-wrong', 2);
        else addErr('ph-wrong', '관을 더 깊이 밀어 넣고 투여 — 위치 재확인이 우선입니다. 위벽·식도 손상 위험이 있습니다 (−2)', 'ph-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-verify-done') {
      if (id !== 'verify') return;
      var v0 = S.verify;
      if (!v0.asp) { addErr('v-asp', '위 내용물 흡인 누락 — 50mL 주사기로 위 내용물을 부드럽게 흡인해야 합니다 (−2)', 'v-asp', 2); return; }
      if (!v0.phSample) { addErr('v-phtest', 'pH 시험지 확인 누락 — 흡인액을 pH 시험지에 묻혀 pH를 확인해야 합니다 (−2)', 'v-phtest', 2); return; }
      if (!v0.phOk) { addErr('v-ph', v0.phSet ? 'pH 판정 오류 — 시험지 색에 맞는 pH로 다시 판정해야 합니다 (−2)' : 'pH 판정 누락 — 흡인액 pH를 판정해야 합니다 (−2)', 'v-ph', 2); return; }
      if (S.pH > 5.5) {
        if (!v0.recheckOk) { addErr('v-recheck', 'pH ' + fmtPH(S.pH) + ' — 위액이 아닐 수 있어 투여하지 말고 흉부 X-ray 등으로 위치를 재확인해야 합니다 (−2)', 'v-recheck', 2); return; }
        if (!v0.xray) { addErr('v-xray-miss', '흉부 X-ray 확인 누락 — pH 이상 시 흉부 X-ray로 위치를 재확인해야 합니다 (−2)', 'v-xray-miss', 2); return; }
        completeStep('위치 확인(pH ' + fmtPH(S.pH) + ' 재확인·X-ray) 완료'); return;
      }
      if (!v0.ausc) { addErr('v-ausc', '공기 주입음 청진(보조 확인) 누락 — 청진기로 검상돌기 아래에서 공기 주입음을 확인합니다 (−2)', 'v-ausc', 2); return; }
      if (S.intubated && !v0.xray) { addErr('v-xray-miss', '흡인액 pH 확인 누락 — 기관삽관·구역 반사 저하 환자는 흉부 X-ray 확진이 표준입니다 (−2)', 'v-xray-miss', 2); return; }
      completeStep('위치 확인 완료 — pH ' + fmtPH(S.pH) + ' · 청진' + (v0.xray ? ' · X-ray' : '')); return;
    }
    /* ── 9/11 코등·볼 고정·삽입 길이 기록 ── */
    if (act === 'lt-fix') {
      if (id !== 'fix') return;
      var fk2 = el.getAttribute('data-k');
      if (S.fix[fk2]) return;
      S.fix[fk2] = true; fx('tap');
      toast(fk2 === 'pressure' ? '코등·비중격 압박 없음 확인 ✓ — 압박 궤양 주의' : '관 꺾임·당김 없음 확인 ✓ — 여유 있게 고정', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-fix-trap') {
      if (id !== 'fix') return;
      var tfk = el.getAttribute('data-k');
      if (tfk === 'forehead') { S.fix.forehead = true; addErr('fix-forehead', '관을 팽팽하게 당겨 이마 위까지 고정 — 압박 궤양·관 빠짐·꺾임 위험이 있습니다. 코등·볼에 여유 있게 고정합니다 (−2)', 'fix-forehead', 2); }
      else { S.fix.loose = true; addErr('fix-loose', '고정하지 않고 거즈만 대어 둠 — 관 이탈·이동으로 흡인 위험이 있습니다. Y자/나비 테이프로 고정합니다 (−2)', 'fix-loose', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-fix-done') {
      if (id !== 'fix') return;
      var fm = [];
      if (!S.fix.nose) fm.push('코등 고정'); if (!S.fix.cheek) fm.push('볼 고정'); if (!S.fix.pressure) fm.push('코등·비중격 압박 확인'); if (!S.fix.loop) fm.push('꺾임·당김 확인'); if (!S.fix.label) fm.push('삽입 길이 기록');
      if (fm.length) { addErr('fix-miss', '코등·볼 고정·길이 기록 누락 — ' + fm.join(' · ') + ' (−2)', 'fix-miss', 2); return; }
      if (S.fix.tape !== fixCorrect()) { addErr('fix-tape-miss', S.tapeAllergy ? '접착제 알레르기 — 저자극 실리콘 고정으로 대체해야 합니다 (−2)' : '고정 테이프 누락 — Y자/나비 테이프로 고정해야 합니다 (−2)', 'fix-tape-miss', 2); return; }
      completeStep('코등·볼 고정·삽입 길이 기록 완료'); return;
    }
    /* ── 10/11 클램핑·체위 정리·분리배출·교육·마무리 손위생 ── */
    if (act === 'lt-fin') {
      if (id !== 'finish') return;
      var ffk = el.getAttribute('data-k');
      if (S.finish[ffk]) return;
      S.finish[ffk] = true; fx('tap');
      toast(ffk === 'position' ? '체위 편안하게 정리·주변 정돈 ✓' : '관 당기지 않기·구강간호·코·목 불편·호흡곤란·출혈 시 즉시 보고 교육 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-fin-trap') {
      if (id !== 'finish') return;
      S.finish.trash = true;
      addErr('fin-trash', '오염 물품 일반 쓰레기통 오분리 — 오염 물품·사용한 장갑은 의료폐기물통에 분리배출합니다 (−2)', 'fin-trash', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-fin-branch') {
      if (id !== 'finish' || !finBranchType()) return;
      var bdk = el.getAttribute('data-k'); S.finish.branch = bdk;
      if (bdk === finBranchGood()) {
        S.finish.branchOk = true; fx('tap');
        toast(finBranchType() === 'dement' ? '고정 확인·담당 상의·보호자 설명 ✓' : '잔여량·복부 사정 후 보류·보고 ✓', 'ok');
      } else {
        S.finish.branchOk = false;
        var bt0 = finBranchType();
        if (bt0 === 'dement') {
          if (bdk === 'restraint') addErr('fin-branch-wrong', '양손을 침대에 묶음 — 억제대는 최후 수단으로 의료진 판단이 필요합니다. 고정 상태를 확인하고 대안은 담당과 상의하며 보호자에게 설명합니다 (−2)', 'fin-branch-wrong', 2);
          else if (bdk === 'ignore') addErr('fin-branch-wrong', '관을 잡아당겨도 그대로 둠 — 관 이탈·흡인 위험이 큽니다. 고정 상태를 확인하고 대응합니다 (−2)', 'fin-branch-wrong', 2);
          else addErr('fin-branch-wrong', '환자를 혼자 두고 나감 — 관 이탈 감시가 필요합니다. 고정 확인·보호자 설명 후 곁을 지킵니다 (−2)', 'fin-branch-wrong', 2);
        } else {
          if (bdk === 'give') addErr('fin-branch-wrong', '잔여량과 무관하게 전량 투여 — 흡인·구토 위험이 있습니다. 잔여량 기준·복부 상태를 사정해 기준 초과 시 보류·보고합니다 (−2)', 'fin-branch-wrong', 2);
          else if (bdk === 'dump') addErr('fin-branch-wrong', '잔여액을 버리고 바로 줌 — 잔여액 양·성상을 사정하고 기준을 확인해야 합니다 (−2)', 'fin-branch-wrong', 2);
          else addErr('fin-branch-wrong', '관을 빼고 다시 넣음 — 위치 확인 후 필요 시에만 제거·재삽입합니다 (−2)', 'fin-branch-wrong', 2);
        }
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-hyg-fin') { if (id !== 'finish') return; openHyg('fin', 'soap'); return; }
    if (act === 'lt-finish-done') {
      if (id !== 'finish') return;
      var fim = [];
      if (!S.finish.clamp) fim.push('클램프·마개/배액백 연결'); if (!S.finish.position) fim.push('체위 정리');
      if (!S.finish.waste) fim.push('오염 물품 폐기'); if (!S.finish.tidy) fim.push('사용한 장갑·물품 폐기'); if (!S.finish.edu) fim.push('교육');
      if (S.hygList.fin.count < 1) fim.push('마무리 손위생');
      if (fim.length) { addErr('finish-miss', '클램핑·폐기·교육·마무리 누락 — ' + fim.join(' · ') + ' (−2)', 'finish-miss', 2); return; }
      if (finBranchType() && !S.finish.branchOk) {
        addErr('fin-branch', finBranchType() === 'dement' ? '관 당김 대응 누락 — 고정 상태를 확인하고 대안은 담당과 상의하며 보호자에게 설명해야 합니다 (−2)' : '소아 잔여량 대응 누락 — 잔여량 기준·복부 상태를 사정해 기준 초과 시 투여를 보류·보고해야 합니다 (−2)', 'fin-branch', 2);
        return;
      }
      completeStep('클램핑·체위 정리·분리배출·교육·마무리 손위생 완료'); return;
    }
    /* ── 11/11 간호기록지 ── */
    if (act === 'lt-open-record') { if (id !== 'finish' && id !== 'recordstep') return; fx('tap'); openRecord(); return; }
    if (act === 'lt-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'lt-rec-check') {
      var ci2 = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.lt-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci2] = !S.record.checks[ci2]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.lt-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'lt-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.lt-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.lt-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'lt-rec-submit') {
      var doneN = S.record.checks.filter(Boolean).length;
      if (doneN < recordChecks().length || !S.record.resp) return;
      finish(); return;
    }
  }

  function dropDitem(uv, k) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'check') {
      if (k !== 'band' || S.check.wri) return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
      if (inZone(uv.u, uv.v, POS.rxZone)) { S.check.wri = true; fx('drop'); toast('입원팔찌 ↔ 처방 대조 ✓ — 성명·등록번호 일치 (' + S.patient.name + ' · ' + S.patient.regNo + ')', 'ok'); paintOverlay(); paintCta(); instRefresh(); }
      else toast('처방 대조 구역(점선)으로 입원팔찌를 끌어다 놓으세요', 'info');
      return;
    }
    if (id === 'protect') {
      var p = S.protect;
      if (k === 'curtain') {
        if (p.curtain) return;
        if (!inZone(uv.u, uv.v, POS.curtainZone)) { toast('커튼·스크린은 대상자(점선 구역)로 끌어다 프라이버시를 보호하세요', 'info'); return; }
        p.curtain = true; fx('drop'); toast('커튼·스크린으로 프라이버시 보호 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'pad') {
        if (p.pad) return;
        if (!p.curtain) { toast('먼저 커튼·스크린으로 프라이버시를 보호하세요', 'info'); return; }
        if (!p.posOk) { toast('먼저 고파울러 체위(60~90°) 핫스팟을 고르세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.padZone)) { toast('방수포·수건은 가슴·어깨 아래(점선 구역)로 끌어다 까세요', 'info'); return; }
        p.pad = true; fx('drop'); toast('방수포·수건 깔기 ✓ — 가슴·어깨 아래', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'basin') {
        if (p.basin) return;
        if (!p.pad) { toast('먼저 방수포·수건을 까세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.basinZone)) { toast('곡반은 손 닿는 곳(점선 구역)으로 끌어다 배치하세요', 'info'); return; }
        p.basin = true; fx('drop'); toast('곡반 배치 ✓ — 구역 시 대비', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'cleangloves') {
        if (p.glove) return;
        if (!p.basin) { toast('먼저 곡반을 배치하세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.gloveZone)) { toast('청결 장갑은 간호사 손(점선 구역)으로 끌어다 착용하세요', 'info'); return; }
        p.glove = true; fx('drop'); toast('청결 장갑 착용 ✓ — 삽입 준비', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'measure') {
      var m = S.measure;
      if (k === 'ruler') {
        if (m.lm >= 3) return;
        if (m.lm === 0) {
          if (inZone(uv.u, uv.v, POS.mNose)) { m.lm = 1; fx('drop'); toast('코끝 ✓ (1/3) — 이제 귓불로 줄자를 옮기세요', 'ok'); paintOverlay(); paintCta(); instRefresh(); }
          else if (inZone(uv.u, uv.v, POS.mEar) || inZone(uv.u, uv.v, POS.mSternum)) toast('코끝 → 귓불 → 검상돌기 순서로! 먼저 코끝(점선 구역)부터', 'info');
          else toast('측정 줄자를 코끝(점선 구역)으로 끌어다 대세요', 'info');
          return;
        }
        if (m.lm === 1) {
          if (inZone(uv.u, uv.v, POS.mEar)) { m.lm = 2; fx('drop'); toast('귓불 ✓ (2/3) — 이제 검상돌기로 줄자를 옮기세요', 'ok'); paintOverlay(); paintCta(); instRefresh(); }
          else toast('줄자를 귓불(점선 구역)로 옮겨 대세요', 'info');
          return;
        }
        if (m.lm === 2) {
          if (inZone(uv.u, uv.v, POS.mSternum)) { m.lm = 3; fx('drop'); toast('검상돌기 ✓ (3/3) — 측정한 NEX 길이(cm)를 슬라이더로 맞추세요', 'ok'); paintOverlay(); paintCta(); instRefresh(); }
          else toast('줄자를 검상돌기(점선 구역)로 옮겨 대세요', 'info');
          return;
        }
        return;
      }
      if (k === 'marktape') {
        if (m.marked) return;
        if (m.lm < 3 || !m.nexOk) { toast('먼저 NEX 길이를 측정해 슬라이더를 맞추세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.markZone)) { toast('테이프를 관(점선 구역)으로 끌어다 표시선을 표시하세요', 'info'); return; }
        m.marked = true; fx('snap'); toast('테이프로 표시선 표시 ✓ — NEX ' + fmtCm(S.nex) + ' cm', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'lube') {
      var lb = S.lube;
      if (k === 'lubeitem') {
        if (lb.coated) return;
        if (!inZone(uv.u, uv.v, POS.lubeZone)) { toast('수용성 윤활제를 관 끝부분(점선 구역)으로 끌어다 도포하세요', 'info'); return; }
        lb.coated = true; fx('drop'); toast('수용성 윤활제 도포 ✓ — 관 끝 10~15cm에 충분히', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'tubestart') {
        if (lb.started) return;
        if (!lb.coated) { toast('먼저 수용성 윤활제를 관 끝에 도포하세요', 'info'); return; }
        if (!lb.dirOk) { toast('먼저 삽입 방향 핫스팟을 고르세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.startZone)) { toast('비위관을 비공(점선 구역)으로 끌어다 삽입을 시작하세요', 'info'); return; }
        lb.started = true; fx('drop'); toast('비위관 삽입 시작 ✓ — 비중격 따라 코 안쪽 바닥 방향·수평에 가깝게', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'insertdone') {
      var dn = S.insertdone;
      if (k === 'inscomplete') {
        if (dn.inserted) return;
        if (!inZone(uv.u, uv.v, POS.insZone)) { toast('비위관을 표시선까지(점선 구역) 끌어다 삽입을 완료하세요', 'info'); return; }
        dn.inserted = true; fx('drop'); toast('표시선까지 삽입 완료 ✓ — ' + fmtCm(S.nex) + ' cm', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'penlight') {
        if (dn.mouth) return;
        if (!dn.inserted) { toast('먼저 표시선까지 삽입을 완료하세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.mouthZone)) { toast('펜라이트·설압자를 입(점선 구역)으로 끌어다 구강 내 꼬임을 확인하세요', 'info'); return; }
        dn.mouth = true; fx('drop'); toast('구강 내 관 꼬임 없음 확인 ✓ — 펜라이트·설압자', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'verify') {
      var v = S.verify;
      if (k === 'syringe') {
        if (v.asp) return;
        if (!inZone(uv.u, uv.v, POS.aspZone)) { toast('50mL 주사기를 관 입구(점선 구역)로 끌어다 위 내용물을 흡인하세요', 'info'); return; }
        v.asp = true; fx('drop'); toast('위 내용물 흡인 ✓ — 50mL 주사기로 부드럽게', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'phstrip') {
        if (v.phSample) return;
        if (!v.asp) { toast('먼저 50mL 주사기로 위 내용물을 흡인하세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.phZone)) { toast('pH 시험지를 흡인액(점선 구역)으로 끌어다 묻히세요', 'info'); return; }
        v.phSample = true; fx('drop'); toast('pH 시험지에 흡인액 묻힘 ✓ — 시험지 색을 보고 pH를 판정하세요', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'steth') {
        if (v.ausc) return;
        if (!v.phOk) { toast('먼저 흡인액 pH를 확인하세요', 'info'); return; }
        if (S.pH > 5.5) { toast('pH 5.5 초과 — 투여 보류·흉부 X-ray로 재확인하세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.stethZone)) { toast('청진기를 검상돌기 아래(점선 구역)로 끌어다 공기 주입음을 들으세요', 'info'); return; }
        v.ausc = true; fx('drop'); toast('공기 주입음 청진 ✓ — 보조 확인(단독 확진 부적합)', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'fix') {
      var f = S.fix;
      if (k === 'tape_y' || k === 'tape_s') {
        var good = fixCorrect();
        if (!f.nose) {
          if (!inZone(uv.u, uv.v, POS.noseZone)) { toast('테이프를 코등(점선 구역)으로 끌어다 고정하세요', 'info'); return; }
          if (k !== good) {
            addErr('fix-wrong-tape', S.tapeAllergy ? '접착제 알레르기 — 같은 접착 테이프를 다시 붙이면 발진·물집이 악화됩니다. 저자극 실리콘 고정·거즈로 대체 고정합니다 (−2)' : '이 대상자는 접착제 알레르기가 없어 Y자/나비 테이프로 고정합니다 — 실리콘은 알레르기·민감 피부에 사용합니다 (−2)', 'fix-wrong-tape', 2);
            paintOverlay(); paintCta(); instRefresh(); return;
          }
          f.tape = k; f.nose = true; fx('drop'); toast((k === 'tape_s' ? '저자극 실리콘 고정' : 'Y자/나비 테이프') + ' 코등 고정 ✓ — 이제 볼 고정', 'ok');
          paintOverlay(); paintCta(); instRefresh(); return;
        }
        if (!f.cheek) {
          if (!inZone(uv.u, uv.v, POS.cheekZone)) { toast('같은 테이프를 볼(점선 구역)으로 끌어다 고정하세요', 'info'); return; }
          if (k !== f.tape) {
            addErr('fix-wrong-tape', S.tapeAllergy ? '접착제 알레르기 — 저자극 실리콘 고정으로 대체해야 합니다 (−2)' : '코등과 같은 Y자/나비 테이프로 고정합니다 (−2)', 'fix-wrong-tape', 2);
            paintOverlay(); paintCta(); instRefresh(); return;
          }
          f.cheek = true; fx('drop'); toast('볼 고정 ✓ — 팽팽하게 당기지 않고 여유 있게', 'ok');
          paintOverlay(); paintCta(); instRefresh(); return;
        }
        return;
      }
      if (k === 'lengthlabel') {
        if (f.label) return;
        if (!f.nose || !f.cheek) { toast('먼저 코등·볼 고정을 완료하세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.labelZone)) { toast('삽입 길이 라벨을 관 위(점선 구역)로 끌어다 기록하세요', 'info'); return; }
        f.label = true; fx('snap'); toast('삽입 길이 ' + fmtCm(S.nex) + ' cm 기록 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'finish') {
      var fi = S.finish;
      if (k === 'clamp') {
        if (fi.clamp) return;
        if (!inZone(uv.u, uv.v, POS.clampZone)) { toast('클램프·마개를 관 끝(점선 구역)으로 끌어다 처방대로 연결하세요', 'info'); return; }
        fi.clamp = true; fx('drop'); toast('처방대로 클램프·마개/배액백 연결 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'wastegauze') {
        if (fi.waste) return;
        if (!inZone(uv.u, uv.v, POS.finWasteZone)) { toast('오염 물품은 의료폐기물통(점선 구역)으로 끌어다 버리세요', 'info'); return; }
        fi.waste = true; fx('drop'); toast('오염 물품 의료폐기물통 분리배출 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'wastekit') {
        if (fi.tidy) return;
        if (!inZone(uv.u, uv.v, POS.finWasteZone)) { toast('사용한 장갑·물품은 의료폐기물통(점선 구역)으로 끌어다 분리배출하세요', 'info'); return; }
        fi.tidy = true; fx('drop'); toast('사용한 장갑·물품 의료폐기물통 분리배출 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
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
  function debugInfo() {
    if (!S) return null;
    var i = curStepIdx();
    var hyAct = hygState();
    var c = S.check, pt = S.protect, ms = S.measure, lb = S.lube, ad = S.advance, dn = S.insertdone, v = S.verify, fxx = S.fix, fn = S.finish;
    return {
      engine: 'ltsim2', version: VERSION, id: 24, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, caseId: S.caseId, caseNote: S.caseNote, emr: S.emr, rxText: S.rxText, records: S.record.note,
      tube: S.tube, tubeLabel: tubeLabel(), nostril: S.nostril, nex: S.nex, pH: S.pH,
      aspRisk: !!S.aspRisk, vomit: !!S.vomit, contra: !!S.contra, refuse: !!S.refuse, tapeAllergy: !!S.tapeAllergy, peds: !!S.peds, residual: S.residual || 0, weight: S.weight || 0, intubated: !!S.intubated, dementia: !!S.dementia, spo2: S.spo2 || 0,
      evType: evType(), aborted: S.aborted || '',
      times: Object.assign({}, S.times),
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, key: S._hygKey || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { ask: c.ask, askOk: !!c.askOk, wri: !!c.wri, explain: !!c.explain, allergy: !!c.allergy, contra: !!c.contra, nostril: !!c.nostril, ev: c.ev, evOk: !!c.evOk, evType: evType(), evRevealed: evRevealed(), ready: checkReady() },
      protect: { curtain: !!pt.curtain, pos: pt.pos, posOk: !!pt.posOk, pad: !!pt.pad, basin: !!pt.basin, glove: !!pt.glove, ready: protectReady() },
      measure: { lm: ms.lm, nex: Number(ms.nex), nexSet: !!ms.nexSet, nexOk: !!ms.nexOk, marked: !!ms.marked, umb: !!ms.umb, ready: measureReady() },
      lube: { coated: !!lb.coated, dir: lb.dir, dirOk: !!lb.dirOk, started: !!lb.started, oil: !!lb.oil, forced: !!lb.forced, ready: lubeReady() },
      advance: { flex: ad.flex, flexOk: !!ad.flexOk, advProg: Math.round((ad.advProg || 0) * 1000) / 1000, advDone: !!ad.advDone, watch: !!ad.watch, asp: ad.asp, aspOk: !!ad.aspOk, vomit: ad.vomit, vomitOk: !!ad.vomitOk, ready: advanceReady() },
      insertdone: { inserted: !!dn.inserted, mouth: !!dn.mouth, coil: !!dn.coil, skipped: !!dn.skipped, ready: doneReady() },
      verify: { asp: !!v.asp, phSample: !!v.phSample, phVal: Number(v.phVal), phSet: !!v.phSet, phOk: !!v.phOk, ausc: !!v.ausc, xray: !!v.xray, ausconly: !!v.ausconly, recheck: v.recheck, recheckOk: !!v.recheckOk, ready: verifyReady() },
      fix: { tape: fxx.tape, nose: !!fxx.nose, cheek: !!fxx.cheek, pressure: !!fxx.pressure, loop: !!fxx.loop, label: !!fxx.label, forehead: !!fxx.forehead, loose: !!fxx.loose, correct: fixCorrect(), correctLabel: fixCorrectLabel(), ready: fixReady() },
      finish: { clamp: !!fn.clamp, position: !!fn.position, waste: !!fn.waste, tidy: !!fn.tidy, edu: !!fn.edu, trash: !!fn.trash, branch: fn.branch, branchOk: !!fn.branchOk, branchType: finBranchType(), fin: S.hygList.fin.count > 0, ready: finishReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, totalChecks: recordChecks().length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      hold: S.hold ? S.hold.k : '',
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function checkFull() { return { ask: 'open', askOk: true, wri: true, explain: true, allergy: true, contra: true, nostril: true, ev: evType() ? evGood() : '', evOk: !!evType() }; }
  function protectFull() { return { curtain: true, pos: 'good', posOk: true, pad: true, basin: true, glove: true }; }
  function measureFull() { return { lm: 3, nex: S.nex, nexSet: true, nexOk: true, marked: true, umb: false }; }
  function lubeFull() { return { coated: true, dir: 'floor', dirOk: true, started: true, oil: false, forced: false }; }
  function advanceFull() { return { flex: 'good', flexOk: true, advProg: ADV_NEED, advDone: true, watch: true, asp: S.aspRisk ? 'stop' : '', aspOk: !!S.aspRisk, vomit: S.vomit ? 'turn' : '', vomitOk: !!S.vomit }; }
  function doneFull() { return { inserted: true, mouth: true, coil: true, skipped: false }; }
  function verifyFull() { return { asp: true, phSample: true, phVal: S.pH, phSet: true, phOk: true, ausc: true, xray: (S.pH > 5.5 || S.intubated), ausconly: false, recheck: S.pH > 5.5 ? 'recheck' : '', recheckOk: S.pH > 5.5 }; }
  function fixFull() { return { tape: fixCorrect(), nose: true, cheek: true, pressure: true, loop: true, label: true, forehead: false, loose: false }; }
  function finishFull() { return { clamp: true, position: true, waste: true, tidy: true, edu: true, trash: false, branch: finBranchType() ? finBranchGood() : '', branchOk: !!finBranchType() }; }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.hold = null; S.complete = null; S.aborted = '';
    S.hygList = newHygList();
    S.check = newCheck(); S.protect = newProtect(); S.measure = newMeasure(); S.lube = newLube(); S.advance = newAdvance(); S.insertdone = newInsertDone(); S.verify = newVerify(); S.fix = newFix(); S.finish = newFinish(); S.record = newRecord();
    S.times = { start: hhmmNow(), measured: '', reported: '' };
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      var cap = S.items.filter(function (it) { return it.ok; }).length;
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < cap) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    enterStep(i);
    if (i >= 2) {
      S.check = checkFull(); S.hygList.main.count = Math.max(1, S.hygList.main.count);
      if (evType() === 'contra') { S.aborted = 'contra'; if (!S.times.reported) S.times.reported = hhmmNow(); }
    }
    if (i >= 3) S.protect = protectFull();
    if (i >= 4) { S.measure = measureFull(); if (!S.times.measured) S.times.measured = hhmmNow(); }
    if (i >= 5) S.lube = lubeFull();
    if (i >= 6) {
      S.advance = advanceFull();
      if (S.aspRisk) { S.aborted = 'asp'; if (!S.times.reported) S.times.reported = hhmmNow(); }
    }
    if (i >= 7) S.insertdone = doneFull();
    if (i >= 8) S.verify = verifyFull();
    if (i >= 9) S.fix = fixFull();
    if (i >= 10) { S.finish = finishFull(); S.hygList.fin.count = Math.max(1, S.hygList.fin.count); }
    paintAll();
  }

  window.NS_LTSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 24; } catch (e) { return false; }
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
        S.check = checkFull(); S.protect = protectFull(); S.measure = measureFull(); S.lube = lubeFull();
        S.advance = advanceFull(); S.insertdone = doneFull(); S.verify = verifyFull(); S.fix = fixFull(); S.finish = finishFull();
        if (!S.times.measured) S.times.measured = hhmmNow();
        if (S.aspRisk && !S.times.reported) S.times.reported = hhmmNow();
        S.record = newRecord();
        S.complete = null; S.armed = null; S.drag = null; S.hold = null; S._hygKey = null;
        S.stepIdx = 10;
        paintAll();
        openRecord();
      }
    }
  };
})();
