/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.36.0 — 24번 비위관(L-tube) 삽입·고정·확인 「2D 벡터 황금 엔진」(NS_LTSIM)
   ─ 01~23번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 비위관(L-tube 14~16Fr Levin)·수용성 윤활제(젤리)·50mL 주사기(관장용/Toomey)·청진기·pH 시험지·고정 테이프(Y자·나비)·곡반·방수포·수건·청결 장갑·컵과 빨대(물)·펠라이트·설압자·생리식염수·소독솜·의료폐기물통·손소독제·간호기록지 + 함정: 유성(바셀린) 윤활제·22Fr 굵은 카테터·비멸균/개봉 방치 카테터, −2)
      → 2) 손위생(물과 비누 6단계) + 대상자 확인(개방형 질문·입원팔찌↔처방 대조) + 목적·절차 설명·손 들기 수신호 약속 + 비강 개통성·금기(두개저 골절·식도정맥류·비출혈)·윤활제/테이프 알레르기 사정 (폐쇄형 질문 −2 · 두개저 골절 금기 시 시술하지 않고 즉시 보고 · 불안·삽입 거부 응대)
      → 3) 프라이버시 보호 · 고파울러 체위(60~90°) · 수건/방수포 · 곡반 배치 · 청결 장갑
      → 4) NEX 길이 측정(코끝 → 귓불 → 검상돌기) 및 테이프로 표시선 표시·기록 (오측정/미표시 −2)
      → 5) 관 끝부분 10~15cm에 수용성 윤활제 도포 · 비중격을 따라 코 안쪽 바닥 방향으로 수평에 가깝게 부드럽게 삽입 (유성 윤활제 −2 · 억지 삽입 −2)
      → 6) 인두 도달 시 턱을 가슴 쪽으로 굴곡 + 물 한 모금 삼키기 유도 · 구역/기침/청색증 등 기도 의심 시 즉시 중단·발관·호흡 사정·보고 (기도 의심·구토 분기)
      → 7) 표시선까지 삽입 완료 · 펠라이트·설압자로 구강 내 꼬임 여부 확인 (미확인 −2)
      → 8) 위치 확인 — 50mL 주사기로 위 내용물 흡인 → pH ≤5.5 확인 · 공기 주입음 청진은 보조 확인(단독 확진 부적합) · 기관삽관·의식저하·pH >5.5 시 흉부 X-ray로 확진 (미확인·부적합 −2)
      → 9) 코등·볼 고정(Y자/나비 테이프 · 압박 궤양·꺾임 주의 · 귀/이마 쪽 팽팽한 고정 금지 · 접착제 알레르기 시 실리콘·거즈 대체) · 삽입 길이(cm) 기록
      → 10) 클램핑/마개·배액백 연결 · 체위 정리 · 물품 분리배출(오염 → 의료폐기물통, 일반 쓰레기통 −2) · 관 당기지 않기·구강간호·이상 증상 보고 교육 · 마무리 손위생(6단계)
      → 11) 간호기록지(주호소 c.c·~을 호소함·본명 0건·튜브 종류/Fr·삽입 비공·삽입 길이 cm·흡인액 성상/pH·고정 상태·환자 반응/합병증·X-ray 확인 여부·scrollTop 보존) → 성적표(다시 연습하기·확인·나가기)
   ─ 모든 선택자 .lt-root 하위 스코프 격리 · html[data-ltsim]은 마운트 중에만 존재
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
  var CHECK_ROWS = [
    ['band', '① 처방지와 입원팔찌·등록번호를 대조해 대상자를 확인한다'],
    ['explain', '② 삽입의 목적·절차를 설명하고 불편하면 손을 드는 수신호를 약속한다'],
    ['nostril', '③ 비강 개통성(좌·우 비공)·비출혈·비중격 손상 여부를 사정한다'],
    ['contra', '④ 두개저 골절·식도정맥류·최근 비수술 등 금기 병력을 확인한다'],
    ['allergy', '⑤ 윤활제·테이프 알레르기와 연하곤란·의치를 확인한다']
  ];
  /* 두개저 골절 등 금기 — STEP 2 분기 (시술하지 않고 보고) */
  var CONTRA_OPTS = [
    ['hold', '두개저 골절 의심 — 비위관 삽입은 금기이므로 시행하지 않고 담당 의료진에게 즉시 보고한다 (구강 위관 등 대체 경로 상의)', '정답 — 시술하지 않고 즉시 보고'],
    ['gentle', '비위관을 부드럽게 넣어 본다', '함정 −2 (뇌손상 위험)'],
    ['nose', '콧물을 멈추려고 관을 넣는다', '함정 −2 (뇌손상 위험)'],
    ['oral', '구강관으로 바꾸면 되니 바로 넣는다', '함정 −2 (의료진 평가 필요)']
  ];
  /* 불안·삽입 거부 — STEP 2 분기 */
  var REFUSE_OPTS = [
    ['explain', '목적·과정·협조 방법을 설명하고 불안을 완화한 뒤 동의와 의료진 판단을 확인한다', '정답 — 설명·불안 완화·동의 확인'],
    ['force', '환자를 설득하지 않고 강제로 넣는다', '함정 −2 (거부·손상 위험)'],
    ['leave', '“알아서 하세요”라고 나간다', '함정 −2 (설명·지지 필요)'],
    ['drug', '마취제를 임의로 투여한다', '함정 −2 (처방 필요)']
  ];
  var PROTECT_ROWS = [
    ['privacy', '① 커튼·스크린으로 프라이버시를 보호한다'],
    ['position', '② 고파울러 체위(60~90°)로 앉히고 턱을 약간 들게 한다'],
    ['towel', '③ 수건·방수포를 가슴과 어깨 아래에 깐다'],
    ['basin', '④ 곡반(emesis basin)을 손 닿는 곳에 배치한다'],
    ['gloves', '⑤ 청결 장갑을 착용한다']
  ];
  var MEASURE_OPTS = [
    ['nex', '코끝 → 귓불 → 검상돌기(NEX)까지 측정해 관에 표시한다', '정답 — NEX 길이 측정'],
    ['umbilicus', '코끝 → 배꼽까지 측정한다', '함정 −2 (너무 길어 위·십이지장 손상·기도 진입 위험)'],
    ['tip10', '관 끝에서 10cm만 표시한다', '함정 −2 (개인차 미반영)'],
    ['guess', '측정하지 않고 눈대중으로 넣는다', '함정 −2 (위치 확인 불가)']
  ];
  var MEASURE_ROWS = [
    ['landmark', '① 코끝 → 귓불 → 검상돌기(NEX) 순서로 길이를 측정한다'],
    ['mark', '② 잰 길이를 관에 테이프로 표시선을 표시한다'],
    ['record', '③ 측정한 길이(cm)를 기록한다']
  ];
  var LUBE_OPTS = [
    ['water', '관 끝부분 10~15cm에 수용성 윤활제를 충분히 도포한다', '정답 — 수용성 윤활제 10~15cm'],
    ['oil', '바셀린(유성) 윤활제를 듬뿍 바른다', '함정 −2 (유성 윤활제 → 폐 흡인·화학적 폐렴 위험)'],
    ['none', '윤활제 없이 그대로 삽입한다', '함정 −2 (점막 손상·통증)']
  ];
  var LUBE_ROWS = [
    ['floor', '① 비중격을 따라 코 안쪽 바닥 방향으로 수평에 가깝게 부드럽게 삽입한다'],
    ['slow', '② 코 위쪽으로 밀지 않고 천천히 진행하며 환자 반응을 살핀다'],
    ['signal', '③ 불편하면 손을 들 수신호를 확인하며 진행한다']
  ];
  var ADV_OPTS = [
    ['swallow', '고개를 숙여 턱을 가슴 쪽으로 굴곡하고 물 한 모금을 삼키게 하며 삼킬 때 관을 함께 진행한다', '정답 — 목 굴곡·삼키기 유도'],
    ['extend', '고개를 뒤로 젖히게 하고 삼키지 않게 하며 밀어 넣는다', '함정 −2 (기도 진입 위험)'],
    ['gulp', '물을 벌컥 마시게 하며 한 번에 밀어 넣는다', '함정 −2 (흡인·기도 오삽입)']
  ];
  var ADV_ROWS = [
    ['flex', '① 턱을 가슴 쪽으로 굴곡시킨다'],
    ['sip', '② 물 한 모금을 삼키게 하며 삼킬 때 관을 1~2cm씩 진행한다'],
    ['watch', '③ 구역·기침·청색증·호흡곤란을 관찰한다']
  ];
  /* 삽입 중 기도 오삽입 의심 — STEP 6 분기 (즉시 중단·발관) */
  var ASP_OPTS = [
    ['stop', '즉시 삽입을 중단하고 관을 빼낸 뒤 호흡·발성·SpO2를 사정하고 담당에게 보고한다', '정답 — 즉시 중단·발관·사정·보고'],
    ['push', '빨리 밀어 넣어 끝까지 진행한다', '함정 −2 (기도·폐 손상 위험)'],
    ['water', '그대로 두고 물을 마시게 한다', '함정 −2 (흡인·천공 위험)'],
    ['fix', '고정하고 청진만 해 본다', '함정 −2 (중단·제거가 우선)']
  ];
  /* 삽입 중 구토 — STEP 6 분기 */
  var VOMIT_OPTS = [
    ['turn', '반좌위로 머리를 옆으로 돌려 흡인을 막고 흡인기·토기 준비 후 안정되면 다시 시행한다', '정답 — 흡인 예방·기도 확보'],
    ['lie', '환자를 눕히고 계속 삽입한다', '함정 −2 (흡인·기도 폐색 위험)'],
    ['swallow', '구토를 삼키게 한다', '함정 −2 (흡인 위험)'],
    ['feed', '관을 그대로 두고 영양액을 투여한다', '함정 −2 (위치 확인 전 투여 금지)']
  ];
  var DONE_ROWS = [
    ['toMark', '① 표시선까지 삽입되었는지 확인한다'],
    ['mouth', '② 펜라이트·설압자로 구강 내 관이 말려 들어가거나 꼬이지 않았는지 확인한다'],
    ['coil', '③ 목·인두에서 관이 꺾이지 않았는지 확인한다']
  ];
  var VERIFY_ROWS = [
    ['asp', '① 50mL 주사기로 위 내용물을 부드럽게 흡인한다'],
    ['ph', '② 흡인액을 pH 시험지에 묻혀 pH를 확인한다 (위액 pH ≤5.5)'],
    ['ausc', '③ 청진기로 검상돌기 아래에서 공기 주입음을 듣는다 — 보조 확인(단독 확진 부적합)'],
    ['xray', '④ 흉부 X-ray로 관 끝 위치를 확인한다 (기관삽관·의식저하·pH 이상 시 확진)']
  ];
  /* pH > 5.5 (위액 아님 의심) — STEP 8 분기 */
  var PH_OPTS = [
    ['recheck', '중성·알칼리성으로 위액이 아닐 수 있어 투여하지 말고 흉부 X-ray 등으로 위치를 재확인한다', '정답 — 투여 보류·X-ray 재확인·보고'],
    ['give', 'pH 7은 정상이라며 투여한다', '함정 −2 (위액 아님 의심)'],
    ['wet', 'pH 시험지를 물에 적신다', '함정 −2 (흡인액으로 바로 판정)'],
    ['deep', '관을 더 깊이 밀어 넣고 투여한다', '함정 −2 (위치 재확인 우선)']
  ];
  var FIX_OPTS = [
    ['ytape', 'Y자/나비 테이프로 코등·볼에 고정 — 관을 당기지 않고 귀·이마 쪽까지 무리하게 고정하지 않는다', '정답 — Y자/나비 테이프 코등·볼 고정'],
    ['silicone', '접착제 알레르기 병력 — 저자극 실리콘 고정·거즈 등 대체 방법을 담당에게 확인해 고정한다', '접착제 알레르기 시 정답 — 실리콘·거즈 대체 고정'],
    ['forehead', '관을 팽팽하게 당겨 이마 위까지 테이프로 고정한다', '함정 −2 (압박 궤양·관 빠짐)'],
    ['ear', '귀·이마 쪽으로 팽팽히 당겨 고정한다', '함정 −2 (꺾임·압박 궤양·비공 손상)'],
    ['loose', '고정하지 않고 거즈만 대어 둔다', '함정 −2 (관 이탈·이동)']
  ];
  var FIX_ROWS = [
    ['skin', '① 코 주변 피부를 건조·청결하게 한다'],
    ['pressure', '② 코등·비중격을 압박하지 않도록 고정 위치를 확인한다'],
    ['length', '③ 삽입 길이(cm)를 표시·기록하고 고정 후 길이 변화가 없는지 확인한다'],
    ['loop', '④ 관이 당겨지거나 꺾이지 않고 여유 있게 고정되었는지 확인한다']
  ];
  var FIN_ROWS = [
    ['clamp', '① 처방에 따라 관을 잠그거나(클램프) 마개·배액백을 연결한다'],
    ['position', '② 체위를 편안하게 정리하고 주변을 정돈한다'],
    ['waste', '③ 사용한 물품을 분리배출한다 — 오염 물품은 의료폐기물통'],
    ['edu', '④ 관을 당기지 않기·구강간호·코·목 불편과 호흡곤란·출혈 시 즉시 보고를 교육한다']
  ];
  /* 치매·관 당김 — STEP 10 분기 */
  var DEMENT_OPTS = [
    ['family', '고정 상태를 확인하고 장갑·벙어리장갑 등 대안은 담당과 상의하며 보호자에게 관의 중요성을 설명한다', '정답 — 고정 확인·담당 상의·보호자 설명'],
    ['restraint', '양손을 침대에 묶는다', '함정 −2 (억제대는 최후 수단·의료진 판단 필요)'],
    ['ignore', '관을 잡아당겨도 그대로 둔다', '함정 −2 (이탈·흡인 위험)'],
    ['leave', '환자를 혼자 두고 나간다', '함정 −2 (관 이탈 감시 필요)']
  ];
  /* 소아·잔여량 — STEP 10 분기 */
  var PEDS_OPTS = [
    ['hold', '소아 잔여량 기준·복부 팽만·구토를 사정하고 기준을 넘으면 투여를 보류하고 담당에게 보고한다', '정답 — 잔여량·복부 사정 후 보류·보고'],
    ['give', '잔여량과 무관하게 전량 투여한다', '함정 −2 (흡인·구토 위험)'],
    ['dump', '잔여액을 버리고 바로 준다', '함정 −2 (사정·기준 확인 필요)'],
    ['pull', '관을 빼고 다시 넣는다', '함정 −2 (필요 시에만 제거·확인)']
  ];
  var RECORD_RESPS_UI = [
    '관을 당기지 않고 구강간호를 하며 코·목 불편·호흡곤란·출혈 시 즉시 보고하도록 교육함',
    '삽입 중 구역·기침 없이 협조적으로 잘 견딤 — 이상 반응 없음',
    '비공 출혈·통증 없음 — 고정 상태 양호, 체위 편안하게 정리함',
    '위 내용물 흡인·pH 확인 후 이상 반응 없음 — 처방에 따라 클램핑·배액백 연결함'
  ];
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
      case 'pad': return '<svg viewBox="0 0 48 48"><path d="M9 16 L37 12 L41 32 L13 37 Z" ' + f('#bfe0f6') + o + '/><path d="M15 23 L35 20 M17 30 L33 28" stroke="#7fb4e0" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 3"/></svg>';
      case 'gloves': return '<svg viewBox="0 0 48 48"><path d="M14 30 V17 a3 3 0 0 1 6 0 v5 V13 a3 3 0 0 1 6 0 v9 V12 a3 3 0 0 1 6 0 v12 V19 a3 3 0 0 1 6 0 v11 c0 8 -5 12 -12 12 h-2 c-6 0 -10 -4 -10 -12 z" ' + f('#bfe0f6') + o + '/><path d="M12 30 c-4 -2 -5 -6 -3 -9 l3 -2" fill="none" ' + o + '/></svg>';
      case 'sgloves': return '<svg viewBox="0 0 48 48"><path d="M13 31 V17 a3 3 0 0 1 6 0 v5 V12 a3 3 0 0 1 6 0 v9 V11 a3 3 0 0 1 6 0 v12 V18 a3 3 0 0 1 6 0 v12 c0 9 -5 13 -12 13 h-2 c-6 0 -10 -4 -10 -12 z" ' + f('#9fd0f5') + o + '/><path d="M11 31 c-4 -2 -5 -6 -3 -9 l3 -2" fill="none" ' + o + '/></svg>';
      case 'cup': return '<svg viewBox="0 0 48 48"><path d="M14 17 H34 L31 40 H17 Z" ' + f('#eaf6ff') + o + '/><path d="M16 24 H32 L31 33 H17 Z" ' + f('#bfe0f6') + ' stroke="none"/><path d="M32 17 L38 6 L42 7" fill="none" ' + o + '/><path d="M14 17 H34 L31 40 H17 Z" fill="none" ' + o + '/></svg>';
      case 'penlight': return '<svg viewBox="0 0 48 48"><rect x="9" y="18" width="24" height="9" rx="4" ' + f('#dfe9f2') + o + '/><path d="M33 22.5 H42" stroke="' + OUT + '" stroke-width="4" stroke-linecap="round"/><path d="M12 32 L36 34 L36 39 L12 37 Z" ' + f('#f7e3b8') + o + '/><path d="M42 15 l3 -3 M44 22.5 l3 0 M42 30 l3 3" stroke="#e0b23c" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'saline': return '<svg viewBox="0 0 48 48"><rect x="13" y="17" width="15" height="25" rx="5" ' + f('#eaf6ff') + o + '/><rect x="17" y="7" width="7" height="10" rx="2" ' + f('#ffffff') + o + '/><rect x="16" y="23" width="9" height="9" rx="2" ' + f('#d6ecfb') + o + '/><circle cx="36" cy="32" r="6" ' + f('#ffffff') + o + '/><circle cx="36" cy="32" r="2.4" ' + f('#cfe5f8') + o + '/></svg>';
      case 'biowaste': return '<svg viewBox="0 0 48 48"><rect x="12" y="14" width="24" height="28" rx="4" ' + f('#ffe1e5') + o + '/><rect x="9" y="9" width="30" height="7" rx="2.5" ' + f('#f7c9d3') + o + '/><path d="M19 23 L29 33 M29 23 L19 33" stroke="#d8435f" stroke-width="2.8" stroke-linecap="round"/></svg>';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="17" y="18" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="23" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 18 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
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
  var FIX_LABEL = { ytape: 'Y자/나비 테이프 코등·볼 고정', silicone: '실리콘(저자극)·거즈 대체 고정', forehead: '이마까지 팽팽히 고정', ear: '귀·이마 쪽 팽팽히 고정', loose: '거즈만 대어 둠' };

  function parsePatient(rxText, boot) {
    var t = String(rxText || '');
    var p = { name: '김OO', sex: '남', age: 68, regNo: '20261225', birth: '1958-05-14', room: '신경과', dx: '연하곤란 — 비위관 삽입', cc: '물을 마시면 자꾸 기침이 나고 목에 걸려요' };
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
  function buildItems() {
    var list = [];
    PREP_REQ.forEach(function (n, k) { list.push({ i: list.length, name: n, short: PREP_SHORT[k] || n, ok: true, icon: kindOf(n), grp: 'req', err: '' }); });
    PREP_TRAPS.forEach(function (x, k) { list.push({ i: list.length, name: x[0], short: PREP_TRAP_SHORT[k] || x[0], ok: false, icon: kindOf(x[0]), grp: 'trap', err: x[1] }); });
    return list;
  }
  function nine(x) { return [x, x, x, x, x, x, x, x, x]; }
  function newHyg() { return { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] }; }
  function newCheck() { return { ask: '', askOk: false, rows: { band: false, explain: false, nostril: false, contra: false, allergy: false }, ev: '', evOk: false }; }
  function newProtect() { return { rows: { privacy: false, position: false, towel: false, basin: false, gloves: false } }; }
  function newMeasure() { return { opt: '', optOk: false, rows: { landmark: false, mark: false, record: false } }; }
  function newLube() { return { opt: '', optOk: false, rows: { floor: false, slow: false, signal: false }, forced: false }; }
  function newAdvance() { return { opt: '', optOk: false, rows: { flex: false, sip: false, watch: false }, asp: '', aspOk: false, vomit: '', vomitOk: false }; }
  function newInsertDone() { return { rows: { toMark: false, mouth: false, coil: false }, skipped: false }; }
  function newVerify() { return { rows: { asp: false, ph: false, ausc: false, xray: false }, ausconly: false, recheck: '', recheckOk: false }; }
  function newFix() { return { opt: '', optOk: false, rows: { skin: false, pressure: false, length: false, loop: false } }; }
  function newFinish() { return { rows: {}, trash: false, branch: '', branchOk: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }
  function evType() { if (!S) return ''; if (S.contra) return 'contra'; if (S.refuse) return 'refuse'; return ''; }
  function evOpts() { var k = evType(); return k === 'contra' ? CONTRA_OPTS : (k === 'refuse' ? REFUSE_OPTS : []); }
  function evGood() { return evType() === 'contra' ? 'hold' : 'explain'; }
  function evTitle() {
    if (evType() === 'contra') return '두개저 골절 의심 — 대상자: 안경 모양 멍·맑은 콧물, 비출혈. 비위관 삽입은 금기입니다!';
    if (evType() === 'refuse') return '불안·삽입 거부 — 대상자: “코에 관을 넣는다고요? 너무 무서워요… 안 넣고 그냥 굶을래요.”';
    return '';
  }
  function fixCorrect() { return S && S.tapeAllergy ? 'silicone' : 'ytape'; }
  function finBranchType() { if (!S) return ''; if (S.dementia) return 'dement'; if (S.peds) return 'peds'; return ''; }
  function finBranchOpts() { return finBranchType() === 'dement' ? DEMENT_OPTS : (finBranchType() === 'peds' ? PEDS_OPTS : []); }
  function finBranchGood() { return finBranchType() === 'dement' ? 'family' : 'hold'; }
  function finRows() { return FIN_ROWS; }
  function checkReady() {
    if (!S) return false;
    var c = S.check;
    return S.hygList.main.count > 0 && c.askOk && (!evType() || c.evOk) && CHECK_ROWS.every(function (r) { return c.rows[r[0]]; });
  }
  function protectReady() { return !!S && PROTECT_ROWS.every(function (r) { return S.protect.rows[r[0]]; }); }
  function measureReady() { return !!S && S.measure.optOk && MEASURE_ROWS.every(function (r) { return S.measure.rows[r[0]]; }); }
  function lubeReady() { return !!S && S.lube.optOk && LUBE_ROWS.every(function (r) { return S.lube.rows[r[0]]; }); }
  function advanceReady() {
    if (!S) return false;
    var a = S.advance;
    if (S.aspRisk) return a.aspOk;
    if (S.vomit && !a.vomitOk) return false;
    return a.optOk && ADV_ROWS.every(function (r) { return a.rows[r[0]]; });
  }
  function doneReady() { return !!S && DONE_ROWS.every(function (r) { return S.insertdone.rows[r[0]]; }); }
  function verifyReady() {
    if (!S) return false;
    var v = S.verify;
    if (!v.rows.asp || !v.rows.ph) return false;
    if (S.pH > 5.5) return !!v.recheckOk && v.rows.xray;
    if (!v.rows.ausc) return false;
    if (S.intubated && !v.rows.xray) return false;
    return true;
  }
  function fixReady() { return !!S && S.fix.optOk && FIX_ROWS.every(function (r) { return S.fix.rows[r[0]]; }); }
  function finishReady() {
    if (!S) return false;
    var f = S.finish;
    if (!FIN_ROWS.every(function (r) { return !!f.rows[r[0]]; })) return false;
    if (S.hygList.fin.count < 1) return false;
    if (finBranchType() && !f.branchOk) return false;
    return true;
  }
  function recordChecks() {
    var ph = fmtPH(S.pH);
    var head = '물과 비누로 손위생(6단계)을 시행하고 개방형 질문으로 성함을 물어 입원팔찌·등록번호를 처방지와 대조해 확인했다';
    var c2 = '비위관 삽입의 목적·절차를 설명하고 불편하면 손을 드는 수신호를 약속했으며 비강 개통성·두개저 골절·식도정맥류 등 금기 병력과 윤활제·테이프 알레르기를 사정했다';
    var c3 = '프라이버시를 보호하고 고파울러 체위(60~90°)·수건/방수포·곡반을 준비해 청결 장갑을 착용했다';
    var c4 = '코끝 → 귓불 → 검상돌기(NEX) 길이를 측정해 관에 테이프로 표시선을 표시하고 기록했다 — NEX ' + fmtCm(S.nex) + ' cm';
    var c5 = '관 끝부분 10~15cm에 수용성 윤활제를 충분히 도포하고 비중격을 따라 코 안쪽 바닥 방향으로 수평에 가깝게 부드럽게 삽입했다';
    var c6 = '인두 도달 시 턱을 가슴 쪽으로 굴곡하고 물 한 모금을 삼키게 하며 삽입했고 구역·기침·청색증·호흡곤란을 관찰했다';
    var c7 = '표시선까지 삽입 후 펜라이트·설압자로 구강 내 꼬임이 없음을 확인하고 50mL 주사기로 위 내용물을 흡인해 pH ' + ph + (S.pH <= 5.5 ? '(≤5.5)' : '') + '을 확인했다' + (S.verify.rows.xray ? ' 흉부 X-ray로 관 끝 위치를 확인했다' : '');
    var c8 = (S.fix.optOk ? FIX_LABEL[S.fix.opt] : 'Y자/나비 테이프 코등·볼 고정') + '으로 고정하고 압박 궤양이 없음을 확인해 삽입 길이 ' + fmtCm(S.nex) + ' cm를 기록했다';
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
      hygList: { main: newHyg(), mid: newHyg(), fin: newHyg() },
      check: newCheck(), protect: newProtect(), measure: newMeasure(), lube: newLube(), advance: newAdvance(), insertdone: newInsertDone(), verify: newVerify(), fix: newFix(), finish: newFinish(), record: newRecord(),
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
    var d = document.createElement('div'); d.className = 'lt-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.lt-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (일러스트 — lt_*.webp + 카트)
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
  function verifyScene() { return ltSceneImg('lt_verify_fix.webp'); }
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
          '<div class="lt-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="lt-traytitle">필요한 물품</span></b><small id="lt-traysub">눌러서 선택하세요 (함정 주의)</small></div>' +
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
      return '처방을 확인하고 필요 물품 ' + okN + '개를 카트에 담으세요 — 유성(바셀린) 윤활제·22Fr 굵은 카테터·비멸균/개봉 방치 카테터는 함정 −2!';
    }
    if (step === 'check') {
      var c = S.check;
      if (S.hygList.main.count < 1) return '① 물과 비누로 손위생(6단계)을 먼저 시행하세요 — 상단 [물과 비누] 버튼 (누락 −2!).';
      if (!c.askOk) return c.ask === 'closed' ? '폐쇄형 질문은 대상자 확인 오류를 부릅니다 — 개방형 질문으로 다시 확인하세요 (−2).' : '② “성함이 어떻게 되세요?”라고 개방형 질문으로 대상자 성명을 확인하세요.';
      if (evType() && !c.evOk) return evTitle() + ' 알맞게 응대하세요.';
      var missC = CHECK_ROWS.filter(function (r) { return !c.rows[r[0]]; });
      if (missC.length) return '대상자 확인·설명·사정 ' + (CHECK_ROWS.length - missC.length) + '/' + CHECK_ROWS.length + ' — ' + missC[0][1].replace(/^[①②③④⑤]\s*/, '');
      if (S.aborted === 'contra') return '비위관 삽입 금기 — 시술하지 않고 담당 의료진에게 보고했습니다. [보고 완료 →]를 누르세요.';
      return '손위생·대상자 확인·설명·금기 사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'protect') {
      var pr2 = S.protect;
      var missPr = PROTECT_ROWS.filter(function (r) { return !pr2.rows[r[0]]; });
      if (missPr.length) return '프라이버시·고파울러 체위·방수포·곡반·청결 장갑 ' + (PROTECT_ROWS.length - missPr.length) + '/' + PROTECT_ROWS.length + ' — ' + missPr[0][1].replace(/^[①②③④⑤]\s*/, '');
      return '프라이버시·고파울러 체위·방수포·곡반·청결 장갑 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'measure') {
      var m = S.measure;
      if (!m.optOk) return m.opt ? '측정 방법이 올바르지 않습니다 — 코끝 → 귓불 → 검상돌기(NEX)로 다시 측정하세요 (−2).' : '① NEX 측정 방법을 고르세요 — 코끝 → 귓불 → 검상돌기(NEX)!';
      var missM = MEASURE_ROWS.filter(function (r) { return !m.rows[r[0]]; });
      if (missM.length) return 'NEX 길이 측정·표시 ' + (MEASURE_ROWS.length - missM.length) + '/' + MEASURE_ROWS.length + ' — ' + missM[0][1].replace(/^[①②③]\s*/, '');
      return 'NEX 길이 ' + fmtCm(S.nex) + ' cm 측정·테이프 표시·기록 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'lube') {
      var l = S.lube;
      if (!l.optOk) return l.opt ? '윤활제 선택이 올바르지 않습니다 — 수용성 윤활제를 관 끝부분 10~15cm에 도포하세요 (−2).' : '① 윤활제와 도포 방법을 고르세요 — 끝부분 10~15cm에 수용성 윤활제!';
      var missL = LUBE_ROWS.filter(function (r) { return !l.rows[r[0]]; });
      if (missL.length) return '윤활제 도포·삽입 ' + (LUBE_ROWS.length - missL.length) + '/' + LUBE_ROWS.length + ' — ' + missL[0][1].replace(/^[①②③]\s*/, '');
      return '수용성 윤활제 도포·삽입 시작 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'advance') {
      var a = S.advance;
      if (S.aspRisk && !a.aspOk) return '⚠ 삽입 중 기침·호흡곤란·청색증 — 기도 오삽입 의심! 즉시 삽입을 중단하고 관을 빼낸 뒤 사정·보고하세요.';
      if (S.vomit && !a.vomitOk) return '⚠ 삽입 중 구토 발생! 머리를 옆으로 돌려 흡인을 막고 흡인기·토기 준비 후 안정되면 다시 시행하세요.';
      if (S.aborted === 'asp') return '기도 오삽입 의심 — 즉시 중단·발관 후 호흡·발성·SpO2를 사정하고 담당에게 보고했습니다. [보고 완료 →]를 누르세요.';
      if (!a.optOk) return a.opt ? '협조 방법이 올바르지 않습니다 — 턱을 가슴 쪽으로 굴곡하고 물 한 모금을 삼키게 하며 진행하세요 (−2).' : '① 인두 도달 시 협조 방법을 고르세요 — 목 굴곡(턱을 가슴 쪽) + 물 한 모금 삼키기!';
      var missA = ADV_ROWS.filter(function (r) { return !a.rows[r[0]]; });
      if (missA.length) return '목 굴곡·삼키기 유도 ' + (ADV_ROWS.length - missA.length) + '/' + ADV_ROWS.length + ' — ' + missA[0][1].replace(/^[①②③]\s*/, '');
      return '인두 도달·목 굴곡·삼키기 유도 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'insertdone') {
      var dn = S.insertdone;
      var missD = DONE_ROWS.filter(function (r) { return !dn.rows[r[0]]; });
      if (missD.length) return '표시선까지 삽입·구강 내 꼬임 확인 ' + (DONE_ROWS.length - missD.length) + '/' + DONE_ROWS.length + ' — ' + missD[0][1].replace(/^[①②③]\s*/, '');
      return '표시선까지 삽입 완료·구강 내 꼬임 없음 확인 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'verify') {
      var v = S.verify;
      if (!v.rows.asp || !v.rows.ph) return '① 50mL 주사기로 위 내용물을 흡인하고 pH 시험지로 pH를 확인하세요 (' + (v.rows.asp ? 1 : 0) + (v.rows.ph ? 1 : 0) + '/2).';
      if (S.pH > 5.5 && !v.recheckOk) return '⚠ 흡인액 pH ' + fmtPH(S.pH) + ' — 위액이 아닐 수 있습니다! 투여하지 말고 X-ray 등으로 위치를 재확인하세요 (미확인 −2).';
      if (!v.rows.ausc) return '③ 청진기로 검상돌기 아래 공기 주입음을 듣습니다 — 보조 확인(단독 확진 부적합).';
      if ((S.intubated || S.pH > 5.5) && !v.rows.xray) return '④ 흉부 X-ray로 관 끝 위치를 확인하세요 — ' + (S.intubated ? '기관삽관 환자는 X-ray 확진이 표준입니다.' : 'pH 이상 시 X-ray 재확인이 필요합니다.');
      return '위치 확인 완료 — pH ' + fmtPH(S.pH) + (S.pH <= 5.5 ? ' (≤5.5 위 내)' : ' 재확인') + (v.rows.xray ? ' · 흉부 X-ray ✓' : '') + ' — [확인 완료 →]를 누르세요.';
    }
    if (step === 'fix') {
      var fx2 = S.fix;
      if (!fx2.optOk) return fx2.opt ? '고정 방법이 올바르지 않습니다 — 코등·볼에 Y자/나비 테이프로 압박 없이 고정하세요 (−2).' : '① 고정 방법을 고르세요 — 코등·볼 고정(압박 궤양·꺾임 주의)!';
      var missF = FIX_ROWS.filter(function (r) { return !fx2.rows[r[0]]; });
      if (missF.length) return '코등·볼 고정·삽입 길이 기록 ' + (FIX_ROWS.length - missF.length) + '/' + FIX_ROWS.length + ' — ' + missF[0][1].replace(/^[①②③④]\s*/, '');
      return '코등·볼 고정·삽입 길이 기록 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'finish') {
      var fr = finRows();
      var bt = finBranchType();
      if (bt && !S.finish.branchOk) return bt === 'dement' ? '대상자가 관을 자꾸 잡아당깁니다 — 알맞게 응대하세요.' : '영양액 투여 전 잔여량 ' + S.residual + 'mL(체중 ' + S.weight + 'kg) — 올바르게 대응하세요.';
      var missFr = fr.filter(function (r) { return !S.finish.rows[r[0]]; });
      if (missFr.length) return '클램핑·체위 정리·분리배출·교육 ' + (fr.length - missFr.length) + '/' + fr.length + ' — ' + missFr[0][1].replace(/^[①②③④]\s*/, '');
      if (S.hygList.fin.count < 1) return '마무리 손위생 — [물과 비누로 손위생(6단계)]을 시행하세요 (누락 −2!).';
      return '클램핑·체위 정리·분리배출·교육·마무리 손위생 완료 — [간호 완료 →]를 누르세요.';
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
  function instRefresh() { if (M && S && !S.complete) M.refs.instTx.textContent = curInstruction(); }
  /* ═══════════════════════════════════════════════════════════════
     단계별 카드 · 오버레이
     ═══════════════════════════════════════════════════════════════ */
  function lrow(act, k, on, text) {
    return '<button type="button" class="lt-lrow' + (on ? ' on' : '') + '" data-act="' + act + '" data-k="' + k + '"><span>' + (on ? '✓ ' : '') + esc(text) + '</span></button>';
  }
  function srow(act, k, on, text) {
    return '<div class="lt-lrow' + (on ? ' on' : '') + '"><span>' + (on ? '✓ ' : '○ ') + esc(text) + '</span></div>';
  }
  function optbtn(act, k, cls, b, small) {
    return '<button type="button" class="lt-optbtn' + (cls || '') + '" data-act="' + act + '" data-k="' + k + '"><b>' + b + '</b><small>' + small + '</small></button>';
  }
  function rxCardHTML() {
    var p = S.patient;
    return '<div class="lt-card lt-rxcard" id="lt-rxcard">' +
      '<div class="t">📋 처방 · <span class="lt-rxtp">LT</span></div>' +
      '<div class="rxline">' + esc(rxSummary()) + '</div>' +
      '<div class="rxsub">' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ') · ' + esc(p.room) + ' · ' + esc(p.dx) + '</div>' +
      '</div>';
  }
  function checkCardHTML() {
    var c = S.check, hygDone = S.hygList.main.count > 0;
    var ev = evType();
    var h = rxCardHTML() +
      '<div class="lt-card lt-stepcard lt-linecard" id="lt-ckcard"><div class="t">🧼 손위생 · 대상자 확인 · 설명 &amp; 금기 사정</div>' +
      '<div class="lt-vitsub">① 물과 비누로 <b>손위생 6단계</b>를 시행합니다 (상단 [물과 비누] 버튼) ' + (hygDone ? '<b class="lt-okmark">✓ 완료</b>' : '<b class="lt-needmark">미시행 — 누락 −2!</b>') + '</div>' +
      '<div class="lt-vitsub" style="margin-top:3px;">② 대상자 확인 — 개방형 질문으로 성함을 묻고 입원팔찌·등록번호를 처방지와 대조합니다.</div>' +
      '<div class="lt-optrow">' +
      ASK_OPTS.map(function (o) {
        var cls = c.ask === o[0] ? (c.askOk ? ' on' : ' bad') : '';
        return optbtn('lt-ask-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>';
    if (ev) {
      h += '<div class="lt-tuberes bad"><span>' + (ev === 'contra' ? '금기' : '불안·거부') + '</span><b>' + esc(evTitle()) + ' — 알맞게 응대하세요!</b></div>' +
        '<div class="lt-optrow">' +
        evOpts().map(function (o) {
          var cls = c.ev === o[0] ? (c.evOk ? ' on' : ' bad') : '';
          return optbtn('lt-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += CHECK_ROWS.map(function (r) { return lrow('lt-check-row', r[0], c.rows[r[0]], r[1]); }).join('') +
      '<div class="lt-tuberes"><span>대상자</span><b>' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.cc) + '</b></div>' +
      '<div class="lt-note">폐쇄형 질문 −2! · 손위생 누락 −2! · 비강 개통성·두개저 골절·식도정맥류 등 금기와 윤활제·테이프 알레르기를 빠뜨리지 마세요. 두개저 골절 의심 시 시술하지 않고 즉시 보고합니다.</div></div>';
    return h;
  }
  function protectCardHTML() {
    var p = S.protect;
    var h = '<div class="lt-card lt-stepcard lt-linecard" id="lt-ptcard"><div class="t">🛏 프라이버시 · 고파울러 체위 · 방수포 · 곡반 · 청결 장갑</div>' +
      '<div class="lt-vitsub">비위관 삽입 전 대상자를 안전하게 준비합니다 — 순서대로 누르세요.</div>' +
      PROTECT_ROWS.map(function (r) { return lrow('lt-protect-row', r[0], p.rows[r[0]], r[1]); }).join('') +
      '<div class="lt-note">고파울러 체위(60~90°)로 앉히면 기도 흡인 위험이 줄어듭니다 · 수건·방수포를 깔고 곡반을 손 닿는 곳에 두며 청결 장갑을 착용합니다.</div></div>';
    return h;
  }
  function measureCardHTML() {
    var m = S.measure;
    var h = '<div class="lt-card lt-stepcard lt-linecard" id="lt-mcard"><div class="t">📏 NEX 길이 측정 · 테이프 표시</div>' +
      '<div class="lt-wdisp"><small>NEX 길이</small><b id="lt-nex-val">' + (m.optOk ? fmtCm(S.nex) : '—') + '<em> cm</em></b><span>코끝 → 귓불 → 검상돌기</span></div>' +
      '<div class="lt-vitsub">① 측정 방법을 고르세요 — <b>코끝 → 귓불 → 검상돌기(NEX)</b>!</div>' +
      '<div class="lt-optrow">' +
      MEASURE_OPTS.map(function (o) {
        var cls = m.opt === o[0] ? (m.optOk ? ' on' : ' bad') : '';
        return optbtn('lt-measure-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>' +
      MEASURE_ROWS.map(function (r) { return lrow('lt-measure-row', r[0], m.rows[r[0]], r[1]); }).join('') +
      '<div class="lt-note">오측정·미표시 −2! · 코끝 → 귓불 → 검상돌기(NEX) 길이를 측정해 관에 테이프로 표시선을 표시하고 기록합니다 (성인 보통 50~60cm). 측정 없이 눈대중으로 넣지 않습니다.</div></div>';
    return h;
  }
  function lubeCardHTML() {
    var l = S.lube;
    var h = '<div class="lt-card lt-stepcard lt-linecard" id="lt-lbcard"><div class="t">🧴 수용성 윤활제 도포 · 삽입 시작</div>' +
      '<div class="lt-vitsub">① 윤활제와 도포 방법을 고르세요 — <b>관 끝부분 10~15cm에 수용성 윤활제</b>!</div>' +
      '<div class="lt-optrow">' +
      LUBE_OPTS.map(function (o) {
        var cls = l.opt === o[0] ? (l.optOk ? ' on' : ' bad') : '';
        return optbtn('lt-lube-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>' +
      LUBE_ROWS.map(function (r) { return lrow('lt-lube-row', r[0], l.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="lt-cta lt-cardbtn lt-dangerbtn" data-act="lt-lube-force">저항이 있어도 힘껏 밀어 넣는다</button>' +
      '<div class="lt-note">유성 윤활제 −2! · 억지 삽입 −2! · 관 끝부분 10~15cm에 수용성 윤활제를 충분히 도포하고 비중격을 따라 코 안쪽 바닥 방향으로 수평에 가깝게 부드럽게 삽입합니다.</div></div>';
    return h;
  }
  function advanceCardHTML() {
    var a = S.advance;
    var h = '<div class="lt-card lt-stepcard lt-linecard" id="lt-advcard"><div class="t">🔎 인두 도달 · 목 굴곡 · 삼키기 유도</div>';
    if (S.aspRisk) {
      h += '<div class="lt-tuberes bad"><span>기도 의심</span><b>삽입 중 기침·숨참·청색증·SpO2 저하 — 기도 오삽입이 의심됩니다! 즉시 중단·발관·사정·보고!</b></div>' +
        '<div class="lt-optrow">' +
        ASP_OPTS.map(function (o) {
          var cls = a.asp === o[0] ? (a.aspOk ? ' on' : ' bad') : '';
          return optbtn('lt-asp-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
      if (a.aspOk) h += '<div class="lt-tuberes ok"><span>대응</span><b>즉시 삽입 중단·관 제거 후 호흡·발성·SpO2 사정, 담당에게 보고 ✓</b></div>';
      h += '<div class="lt-note">기도로 들어간 신호이므로 즉시 삽입을 중단하고 관을 빼낸 뒤 대상자 상태를 사정·보고합니다 · 빨리 밀어 넣거나 물을 마시게 하지 않습니다.</div></div>';
      return h;
    }
    if (S.vomit && !a.vomitOk) {
      h += '<div class="lt-tuberes bad"><span>구토</span><b>삽입 중 구토 발생! 흡인을 막고 기도 확보가 우선입니다.</b></div>' +
        '<div class="lt-optrow">' +
        VOMIT_OPTS.map(function (o) {
          var cls = a.vomit === o[0] ? (a.vomitOk ? ' on' : ' bad') : '';
          return optbtn('lt-vomit-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>' +
        '<div class="lt-note">구토 시 반좌위로 머리를 옆으로 돌려 흡인을 막고 흡인기·토기 준비 후 안정되면 다시 시행합니다 · 눕힌 채 계속 삽입하거나 구토를 삼키게 하지 않습니다.</div></div>';
      return h;
    }
    h += '<div class="lt-vitsub">① 인두 도달 시 협조 방법을 고르세요 — <b>턱을 가슴 쪽으로 굴곡 + 물 한 모금 삼키기</b>!</div>' +
      '<div class="lt-optrow">' +
      ADV_OPTS.map(function (o) {
        var cls = a.opt === o[0] ? (a.optOk ? ' on' : ' bad') : '';
        return optbtn('lt-adv-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>' +
      ADV_ROWS.map(function (r) { return lrow('lt-adv-row', r[0], a.rows[r[0]], r[1]); }).join('') +
      '<div class="lt-note">고개를 젖히게 하거나 삼키지 않게 하면 기도로 들어가기 쉽습니다 · 구역·기침·청색증·호흡곤란이 있으면 즉시 중단하고 관을 빼냅니다.</div></div>';
    return h;
  }
  function insertDoneCardHTML() {
    var dn = S.insertdone;
    var h = '<div class="lt-card lt-stepcard lt-linecard" id="lt-dncard"><div class="t">✅ 표시선까지 삽입 완료 · 구강 내 꼬임 확인</div>' +
      '<div class="lt-wdisp"><small>표시선</small><b>' + fmtCm(S.nex) + '<em> cm</em></b><span>표시선까지 삽입되었는지 확인</span></div>' +
      DONE_ROWS.map(function (r) { return lrow('lt-done-row', r[0], dn.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="lt-cta lt-cardbtn lt-dangerbtn" data-act="lt-done-skip">구강 내 꼬임 확인 없이 그대로 고정한다</button>' +
      '<div class="lt-note">표시선까지 삽입되었는지 확인하고 펜라이트·설압자로 구강 안에 관이 말려 들어가거나 꼬이지 않았는지 반드시 확인합니다.</div></div>';
    return h;
  }
  function verifyCardHTML() {
    var v = S.verify;
    var phBad = S.pH > 5.5;
    var h = '<div class="lt-card lt-stepcard lt-linecard" id="lt-vcard"><div class="t">🔬 위치 확인 — 흡인 · pH · 청진 · X-ray</div>' +
      '<div class="lt-wdisp"><small>흡인액 pH</small><b id="lt-ph-val">' + (v.rows.ph ? fmtPH(S.pH) : '—') + '</b><span>' + (v.rows.ph ? (phBad ? '5.5 초과 — 위액 아님 의심!' : '≤ 5.5 — 위 내 확인') : '위액 pH ≤ 5.5') + '</span></div>' +
      '<div class="lt-vitsub">① 50mL 주사기로 위 내용물을 흡인해 pH를 확인하세요 — <b>위액 pH ≤5.5</b>.</div>' +
      VERIFY_ROWS.map(function (r) { return lrow('lt-v-row', r[0], v.rows[r[0]], r[1]); }).join('');
    if (phBad) {
      h += '<div class="lt-tuberes bad"><span>pH ' + fmtPH(S.pH) + '</span><b>중성·알칼리성 — 위액이 아닐 수 있습니다! 투여하지 말고 위치를 재확인하세요.</b></div>' +
        '<div class="lt-optrow">' +
        PH_OPTS.map(function (o) {
          var cls = v.recheck === o[0] ? (v.recheckOk ? ' on' : ' bad') : '';
          return optbtn('lt-ph-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
      if (v.recheckOk) h += '<div class="lt-tuberes ok"><span>재확인</span><b>투여 보류·흉부 X-ray로 위치 재확인·담당 보고 ✓</b></div>';
    } else if (v.rows.ph) {
      h += '<div class="lt-tuberes ok"><span>pH</span><b>' + fmtPH(S.pH) + ' — 위액(pH ≤5.5)으로 위 내 위치를 확인했습니다</b></div>';
    }
    h += '<button type="button" class="lt-cta lt-cardbtn lt-dangerbtn" data-act="lt-v-ausc">청진만으로 위치가 확인됐다고 판단해 고정한다</button>' +
      '<div class="lt-note">미확인·부적합 −2! · 공기 주입음 청진은 보조 확인일 뿐 단독 확진은 부적합합니다 · pH ≤5.5면 위 내 · pH가 5.5를 넘거나 기관삽관·의식저하 시 흉부 X-ray로 확진합니다.</div></div>';
    return h;
  }
  function fixCardHTML() {
    var fx2 = S.fix;
    var h = '<div class="lt-card lt-stepcard lt-linecard" id="lt-fxcard"><div class="t">🩹 코등·볼 고정 · 삽입 길이 기록</div>' +
      '<div class="lt-tuberes"><span>튜브</span><b>' + esc(tubeLabel()) + ' · ' + esc(S.nostril) + ' · ' + fmtCm(S.nex) + ' cm</b></div>' +
      '<div class="lt-vitsub">① 고정 방법을 고르세요 — <b>코등·볼 고정(압박 궤양·꺾임 주의)</b>!</div>' +
      '<div class="lt-optrow">' +
      FIX_OPTS.map(function (o) {
        var cls = fx2.opt === o[0] ? (fx2.optOk ? ' on' : ' bad') : '';
        return optbtn('lt-fix-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>' +
      FIX_ROWS.map(function (r) { return lrow('lt-fix-row', r[0], fx2.rows[r[0]], r[1]); }).join('') +
      '<div class="lt-note">팽팽한 고정·이마/귀 쪽 당김 −2! · Y자/나비 테이프로 코등·볼에 고정하고 귀·이마 쪽까지 무리하게 당기지 않습니다 · 코등·비중격 압박 궤양을 피하고 삽입 길이(cm)를 기록합니다. 접착제 알레르기 시 실리콘·거즈 대체.</div></div>';
    return h;
  }
  function finishCardHTML() {
    var fr = finRows();
    var hyDone = S.hygList.fin.count > 0;
    var bt = finBranchType();
    var h = '<div class="lt-card lt-stepcard lt-linecard" id="lt-fncard"><div class="t">🗑 클램핑 · 체위 정리 · 분리배출 · 교육 · 마무리 손위생</div>';
    if (bt === 'dement') {
      h += '<div class="lt-tuberes bad"><span>치매</span><b>대상자: “관을 자꾸 잡아당겨요…” — 알맞게 응대하세요!</b></div>' +
        '<div class="lt-optrow">' +
        DEMENT_OPTS.map(function (o) {
          var cls = S.finish.branch === o[0] ? (S.finish.branchOk ? ' on' : ' bad') : '';
          return optbtn('lt-dem-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    } else if (bt === 'peds') {
      h += '<div class="lt-tuberes bad"><span>소아</span><b>영양액 투여 전 잔여량 ' + S.residual + 'mL(체중 ' + S.weight + 'kg) — 알맞게 대응하세요!</b></div>' +
        '<div class="lt-optrow">' +
        PEDS_OPTS.map(function (o) {
          var cls = S.finish.branch === o[0] ? (S.finish.branchOk ? ' on' : ' bad') : '';
          return optbtn('lt-peds-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += fr.map(function (r) { return lrow('lt-fin-row', r[0], !!S.finish.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="lt-cta lt-cardbtn lt-dangerbtn" data-act="lt-fin-trash">사용한 장갑·오염 물품을 일반 쓰레기통에 버린다</button>' +
      '<button type="button" class="lt-cta lt-cardbtn' + (hyDone ? ' done' : '') + '" data-act="lt-hyg-fin">' + (hyDone ? '물과 비누로 손위생 완료 ✓' : '물과 비누로 손위생 → (6단계)') + '</button>' +
      '<div class="lt-note">일반 쓰레기통 오분리 −2! · 오염 물품은 의료폐기물통에 분리배출합니다 · 처방에 따라 관을 잠그거나 마개·배액백을 연결하고 체위를 정리합니다 · 관을 당기지 않기·구강간호·이상 증상 보고를 교육하고 마무리 손위생(6단계)을 시행합니다.</div></div>';
    return h;
  }
  function recordStepCardHTML() {
    return '<div class="lt-card lt-stepcard lt-recstep" id="lt-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="lt-vitsub">주호소(c.c)·튜브 종류/Fr·삽입 비공·삽입 길이 cm·흡인액 성상/pH·고정 상태·환자 반응/합병증·X-ray 확인 여부를 기록하세요.</div>' +
      '<button type="button" class="lt-cta lt-cardbtn" data-act="lt-open-record">간호기록지 작성 →</button></div>';
  }
  function sceneForStep() {
    var id = curStep().id;
    if (id === 'prep') return cartScene();
    if (id === 'check') return suppliesScene();
    if (id === 'protect') return suppliesScene();
    if (id === 'measure') return measureScene();
    if (id === 'lube') return insertScene();
    if (id === 'advance') return insertScene();
    if (id === 'insertdone') return insertScene();
    if (id === 'verify') return verifyScene();
    if (id === 'fix') return verifyScene();
    if (id === 'finish') return suppliesScene();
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
      h += '<div class="lt-card lt-rxcard" id="lt-rxcard">' +
        '<div class="t">📋 처방 · <span class="lt-rxtp">LT</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.dx) + '</div>' +
        '<div class="rxsub rxneed">비위관 14~16Fr·수용성 윤활제·50mL 주사기·청진기·pH 시험지·고정 테이프·곡반·방수포·청결 장갑·컵/빨대·펜라이트/설압자·생리식염수·의료폐기물통·손소독제·간호기록지 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="lt-chip lt-countchip">🧺 담은 물품 <b id="lt-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[PREP_SLOTS.length - 1];
        h += '<div class="lt-slot sm" style="left:' + (sl[0] * 100).toFixed(1) + '%;top:' + (sl[1] * 100).toFixed(1) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.short || it.name) + '</b></div>';
      });
    } else if (id === 'check') {
      h += checkCardHTML();
      var ckDone = CHECK_ROWS.every(function (r) { return S.check.rows[r[0]]; });
      h += '<div class="lt-chip lt-bpchip" style="left:auto;right:2%;top:2%;">' + (S.hygList.main.count > 0 ? '손위생 ✓' : '손위생 필요') + ' · ' + (S.check.askOk ? '대상자 확인 ✓' : '대상자 확인') + ' · ' + (ckDone ? '설명·사정 ✓' : '설명·사정') + (S.aborted === 'contra' ? ' · 금기 보고 ✓' : '') + '</div>';
    } else if (id === 'protect') {
      h += protectCardHTML();
      var prd = PROTECT_ROWS.filter(function (r) { return S.protect.rows[r[0]]; }).length;
      h += '<div class="lt-chip lt-bpchip" style="left:auto;right:2%;top:2%;">보호·준비 ' + prd + '/5</div>';
    } else if (id === 'measure') {
      h += measureCardHTML();
      var md = MEASURE_ROWS.filter(function (r) { return S.measure.rows[r[0]]; }).length;
      h += '<div class="lt-chip lt-bpchip" style="left:auto;right:2%;top:2%;">' + (S.measure.optOk ? 'NEX ' + fmtCm(S.nex) + ' cm ✓' : '측정 방법') + ' · 표시 ' + md + '/3</div>';
    } else if (id === 'lube') {
      h += lubeCardHTML();
      var ld = LUBE_ROWS.filter(function (r) { return S.lube.rows[r[0]]; }).length;
      h += '<div class="lt-chip lt-bpchip" style="left:auto;right:2%;top:2%;">' + (S.lube.optOk ? '수용성 윤활제 ✓' : '윤활제') + ' · 삽입 ' + ld + '/3' + (S.lube.forced ? ' · 억지 삽입!' : '') + '</div>';
    } else if (id === 'advance') {
      h += advanceCardHTML();
      var ad = ADV_ROWS.filter(function (r) { return S.advance.rows[r[0]]; }).length;
      var ach = S.aspRisk ? (S.advance.aspOk ? '중단·발관 ✓' : '기도 오삽입 의심!') : (S.vomit && !S.advance.vomitOk ? '구토 발생!' : (S.advance.optOk ? '목 굴곡·삼키기 ✓' : '협조 방법') + ' · 진행 ' + ad + '/3');
      h += '<div class="lt-chip lt-bpchip" style="left:auto;right:2%;top:2%;">' + ach + '</div>';
    } else if (id === 'insertdone') {
      h += insertDoneCardHTML();
      var dd = DONE_ROWS.filter(function (r) { return S.insertdone.rows[r[0]]; }).length;
      h += '<div class="lt-chip lt-bpchip" style="left:auto;right:2%;top:2%;">표시선 ' + fmtCm(S.nex) + ' cm · 꼬임 확인 ' + dd + '/3' + (S.insertdone.skipped ? ' · 미확인!' : '') + '</div>';
    } else if (id === 'verify') {
      h += verifyCardHTML();
      var v = S.verify;
      h += '<div class="lt-chip lt-bpchip" style="left:auto;right:2%;top:2%;">' + (v.rows.ph ? 'pH ' + fmtPH(S.pH) + (S.pH <= 5.5 ? ' ✓' : ' 재확인 필요') : '흡인·pH') + ' · X-ray ' + (v.rows.xray ? '✓' : (S.intubated ? '필수!' : '미시행')) + '</div>';
    } else if (id === 'fix') {
      h += fixCardHTML();
      var fd = FIX_ROWS.filter(function (r) { return S.fix.rows[r[0]]; }).length;
      h += '<div class="lt-chip lt-bpchip" style="left:auto;right:2%;top:2%;">' + (S.fix.optOk ? esc(FIX_LABEL[S.fix.opt].split(' ')[0]) + ' ✓' : '고정 방법') + ' · 고정 ' + fd + '/4</div>';
    } else if (id === 'finish') {
      h += finishCardHTML();
      var frd = finRows().filter(function (r) { return !!S.finish.rows[r[0]]; }).length;
      h += '<div class="lt-chip lt-bpchip" style="left:auto;right:2%;top:2%;">폐기·교육 ' + frd + '/' + finRows().length + (S.hygList.fin.count ? ' · 손위생 ✓' : ' · 손위생 필요') + '</div>';
    } else if (id === 'recordstep') {
      h += recordStepCardHTML();
      h += '<div class="lt-chip lt-bpchip" style="left:auto;right:2%;top:2%;">' + esc(tubeLabel()) + ' · ' + esc(S.nostril) + ' · ' + fmtCm(S.nex) + ' cm · pH ' + fmtPH(S.pH) + '</div>';
    }
    var __scV = null; try { var __pv = M.refs.ov.querySelector('.lt-linecard'); if (__pv) __scV = __pv.scrollTop; } catch (ePv) {}
    M.refs.ov.innerHTML = h;
    if (__scV != null) { try { var __pv2 = M.refs.ov.querySelector('.lt-linecard'); if (__pv2) __pv2.scrollTop = __scV; } catch (ePv2) {} }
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="lt-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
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
      h = '<button type="button" class="lt-cta sub" data-act="lt-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') h = '<button type="button" class="lt-cta" data-act="lt-prep-done">준비 완료 →</button>';
    else if (id === 'check') h = S.aborted === 'contra' ? '<button type="button" class="lt-cta" data-act="lt-abort-done">보고 완료 →</button>' : '<button type="button" class="lt-cta' + (checkReady() ? '' : ' alt') + '" data-act="lt-check-done">확인 완료 →</button>';
    else if (id === 'protect') h = '<button type="button" class="lt-cta' + (protectReady() ? '' : ' alt') + '" data-act="lt-protect-done">확인 완료 →</button>';
    else if (id === 'measure') h = '<button type="button" class="lt-cta' + (measureReady() ? '' : ' alt') + '" data-act="lt-measure-done">확인 완료 →</button>';
    else if (id === 'lube') h = '<button type="button" class="lt-cta' + (lubeReady() ? '' : ' alt') + '" data-act="lt-lube-done">확인 완료 →</button>';
    else if (id === 'advance') h = S.aborted === 'asp' ? '<button type="button" class="lt-cta" data-act="lt-abort-done">보고 완료 →</button>' : '<button type="button" class="lt-cta' + (advanceReady() ? '' : ' alt') + '" data-act="lt-adv-done">확인 완료 →</button>';
    else if (id === 'insertdone') h = '<button type="button" class="lt-cta' + (doneReady() ? '' : ' alt') + '" data-act="lt-done-done">확인 완료 →</button>';
    else if (id === 'verify') h = '<button type="button" class="lt-cta' + (verifyReady() ? '' : ' alt') + '" data-act="lt-verify-done">확인 완료 →</button>';
    else if (id === 'fix') h = '<button type="button" class="lt-cta' + (fixReady() ? '' : ' alt') + '" data-act="lt-fix-done">확인 완료 →</button>';
    else if (id === 'finish') h = '<button type="button" class="lt-cta' + (finishReady() ? '' : ' alt') + '" data-act="lt-finish-done">간호 완료 →</button>';
    else if (id === 'recordstep') h = '<button type="button" class="lt-cta" data-act="lt-open-record">간호기록지 작성 →</button>';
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
        '<div class="lt-hyg-frame" id="lt-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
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
    var fxL = S.fix.optOk ? FIX_LABEL[S.fix.opt] : 'Y자/나비 테이프 코등·볼 고정';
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
    if (S.pH > 5.5) return '흡인액 pH ' + fmtPH(S.pH) + '(>5.5) — 위액 아님 의심, 투여 보류·흉부 X-ray' + (v.rows.xray ? ' 확인' : ' 재확인 필요');
    var s = '위 내용물 흡인 · pH ' + fmtPH(S.pH) + '(≤5.5, 위 내 확인) · 공기 주입음 청진(보조)' + (v.rows.xray ? ' · 흉부 X-ray 확인' : ' · X-ray 미시행');
    return s;
  }
  function fixDesc() {
    var l = S.fix.optOk ? FIX_LABEL[S.fix.opt] : 'Y자/나비 테이프 코등·볼 고정';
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

  function enterStep(i) {
    i = clamp(Number(i) || 0, 0, 10);
    S.stepIdx = i; S.phase = i === 0 ? 'prep' : 'run'; S.armed = null; S.drag = null; S.emrOpen = false; S.complete = null;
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
    if (t.closest && t.closest('.lt-tray-item')) return;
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
        else { if (S.prep.sel.length >= S.items.filter(function (it) { return it.ok; }).length) { toast('카트 선반이 가득 찼어요', 'info'); return; } S.prep.selMap[idx] = true; S.prep.sel.push(idx); fx('pick'); }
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
    if (act === 'lt-abort-done') { finishAborted(); return; }
    if (act === 'lt-hyg') {
      var mth = el ? el.getAttribute('data-m') : 'soap';
      if (id === 'finish') openHyg('fin', mth);
      else openHyg('main', mth);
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
    if (act === 'lt-ask-opt') {
      if (id !== 'check') return;
      var ak = el.getAttribute('data-k'); S.check.ask = ak;
      if (ak === 'open') { S.check.askOk = true; fx('tap'); toast('개방형 질문 ✓ — “성함이 어떻게 되세요?”', 'ok'); }
      else { S.check.askOk = false; addErr('ask-closed', '폐쇄형 질문 — “OOO 님이세요?”라고 물으면 동명이인·대상자 오인을 막을 수 없습니다. 개방형 질문으로 성함을 확인합니다 (−2)', 'ask-closed', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-ev-opt') {
      if (id !== 'check') return;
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
    if (act === 'lt-check-row') {
      if (id !== 'check') return;
      var ck0 = el.getAttribute('data-k'); S.check.rows[ck0] = !S.check.rows[ck0]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '손위생 누락 — 대상자 확인 전 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'check-hyg', 2); return; }
      if (!S.check.askOk) { addErr('check-ask', '대상자 확인(개방형 질문) 누락 — “성함이 어떻게 되세요?”라고 개방형으로 물어 입원팔찌·등록번호를 대조해야 합니다 (−2)', 'check-ask', 2); return; }
      if (evType() && !S.check.evOk) { addErr('check-ev', (evType() === 'contra' ? '두개저 골절 의심 — 비위관 삽입 금기입니다. 시술하지 않고 담당 의료진에게 즉시 보고해야 합니다' : '불안·삽입 거부 대응 누락 — 목적·과정을 설명하고 불안을 완화한 뒤 동의·의료진 판단을 확인해야 합니다') + ' (−2)', 'check-ev', 2); return; }
      var missC = CHECK_ROWS.filter(function (r) { return !S.check.rows[r[0]]; });
      if (missC.length) { addErr('check-rows', '대상자 확인·설명·사정 누락 — ' + missC[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'check-rows-' + missC[0][0], 2); return; }
      completeStep('손위생·대상자 확인·설명·금기 사정 완료'); return;
    }
    /* ── 3/11 프라이버시·고파울러 체위·방수포·곡반·청결 장갑 ── */
    if (act === 'lt-protect-row') {
      if (id !== 'protect') return;
      var pk = el.getAttribute('data-k'); S.protect.rows[pk] = !S.protect.rows[pk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-protect-done') {
      if (id !== 'protect') return;
      var missPr = PROTECT_ROWS.filter(function (r) { return !S.protect.rows[r[0]]; });
      if (missPr.length) { addErr('protect-rows', '프라이버시·고파울러 체위·방수포·곡반·청결 장갑 누락 — ' + missPr[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'protect-rows-' + missPr[0][0], 2); return; }
      completeStep('프라이버시·고파울러 체위·방수포·곡반·청결 장갑 완료'); return;
    }
    /* ── 4/11 NEX 길이 측정·테이프 표시 ── */
    if (act === 'lt-measure-opt') {
      if (id !== 'measure') return;
      var mk = el.getAttribute('data-k'); S.measure.opt = mk;
      if (mk === 'nex') { S.measure.optOk = true; fx('tap'); toast('코끝 → 귓불 → 검상돌기(NEX) 길이 측정 ✓ — ' + fmtCm(S.nex) + ' cm', 'ok'); }
      else {
        S.measure.optOk = false;
        var mmsg;
        if (mk === 'umbilicus') mmsg = '코끝 → 배꼽까지 측정 — 너무 길어 위·십이지장 손상이나 기도 진입 위험이 있습니다. 코끝 → 귓불 → 검상돌기(NEX)로 측정합니다 (−2)';
        else if (mk === 'tip10') mmsg = '관 끝에서 10cm만 표시 — 개인차를 반영하지 못합니다. 코끝 → 귓불 → 검상돌기(NEX)로 측정합니다 (−2)';
        else mmsg = '측정하지 않고 눈대중으로 삽입 — 정확한 위치 확인이 어렵습니다. 코끝 → 귓불 → 검상돌기(NEX)로 측정해 표시합니다 (−2)';
        addErr('measure-wrong', mmsg, 'measure-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-measure-row') {
      if (id !== 'measure') return;
      var mrk = el.getAttribute('data-k'); S.measure.rows[mrk] = !S.measure.rows[mrk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-measure-done') {
      if (id !== 'measure') return;
      if (!S.measure.optOk) {
        if (S.measure.opt) addErr('measure-miss', 'NEX 측정 방법 오류 — 코끝 → 귓불 → 검상돌기(NEX)로 측정해야 합니다 (−2)', 'measure-miss', 2);
        else addErr('measure-none', 'NEX 길이 측정 누락 — 코끝 → 귓불 → 검상돌기(NEX)로 측정해 관에 표시해야 합니다 (−2)', 'measure-none', 2);
        return;
      }
      var missM = MEASURE_ROWS.filter(function (r) { return !S.measure.rows[r[0]]; });
      if (missM.length) { addErr('measure-rows', 'NEX 길이 측정·표시 누락 — ' + missM[0][1].replace(/^[①②③]\s*/, '') + ' (−2)', 'measure-rows-' + missM[0][0], 2); return; }
      completeStep('NEX 길이 ' + fmtCm(S.nex) + ' cm 측정·테이프 표시 완료'); return;
    }
    /* ── 5/11 수용성 윤활제 도포·삽입 시작 ── */
    if (act === 'lt-lube-opt') {
      if (id !== 'lube') return;
      var lk = el.getAttribute('data-k'); S.lube.opt = lk;
      if (lk === 'water') { S.lube.optOk = true; fx('tap'); toast('수용성 윤활제 도포 ✓ — 관 끝부분 10~15cm', 'ok'); }
      else {
        S.lube.optOk = false;
        if (lk === 'oil') addErr('lube-oil', '유성 윤활제(바셀린) — 기도로 들어가면 폐 흡인·화학적 폐렴을 일으킵니다. 반드시 수용성 윤활제를 관 끝부분 10~15cm에 도포합니다 (−2)', 'lube-wrong', 2);
        else addErr('lube-none', '윤활제 없이 삽입 — 점막 손상·통증·출혈 위험이 커집니다. 수용성 윤활제를 관 끝부분 10~15cm에 충분히 도포합니다 (−2)', 'lube-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-lube-row') {
      if (id !== 'lube') return;
      var lrk = el.getAttribute('data-k'); S.lube.rows[lrk] = !S.lube.rows[lrk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-lube-force') {
      if (id !== 'lube') return;
      S.lube.forced = true;
      addErr('lube-force', '억지 삽입 — 저항이 있어도 힘껏 밀어 넣으면 비공·식도 점막 손상·천공 위험이 있습니다. 멈추고 환자 반응을 확인하며 부드럽게 삽입합니다 (−2)', 'lube-force', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-lube-done') {
      if (id !== 'lube') return;
      if (!S.lube.optOk) {
        if (S.lube.opt) addErr('lube-miss', '윤활제 선택 오류 — 수용성 윤활제를 관 끝부분 10~15cm에 도포해야 합니다 (−2)', 'lube-miss', 2);
        else addErr('lube-none-miss', '윤활제 도포 누락 — 수용성 윤활제를 관 끝부분 10~15cm에 충분히 도포해야 합니다 (−2)', 'lube-none-miss', 2);
        return;
      }
      var missL = LUBE_ROWS.filter(function (r) { return !S.lube.rows[r[0]]; });
      if (missL.length) { addErr('lube-rows', '윤활제 도포·삽입 누락 — ' + missL[0][1].replace(/^[①②③]\s*/, '') + ' (−2)', 'lube-rows-' + missL[0][0], 2); return; }
      completeStep('수용성 윤활제 도포·삽입 시작 완료'); return;
    }
    /* ── 6/11 인두 도달·목 굴곡·삼키기 유도 ── */
    if (act === 'lt-asp-opt') {
      if (id !== 'advance' || !S.aspRisk) return;
      var ask = el.getAttribute('data-k'); S.advance.asp = ask;
      if (ask === 'stop') { S.advance.aspOk = true; S.aborted = 'asp'; S.times.reported = hhmmNow(); fx('ok'); toast('즉시 삽입 중단·발관·호흡 사정·담당 보고 ✓', 'ok'); }
      else {
        S.advance.aspOk = false;
        if (ask === 'push') addErr('asp-push', '빨리 밀어 넣어 끝까지 진행 — 기도·폐 손상 위험이 큽니다. 즉시 중단하고 관을 빼냅니다 (−2)', 'asp-wrong', 2);
        else if (ask === 'water') addErr('asp-water', '그대로 두고 물을 마시게 함 — 흡인·천공 위험이 있습니다. 즉시 중단·발관 후 사정합니다 (−2)', 'asp-wrong', 2);
        else addErr('asp-fix', '고정하고 청진만 해 봄 — 즉시 중단·제거와 호흡 사정이 우선입니다 (−2)', 'asp-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-vomit-opt') {
      if (id !== 'advance' || !S.vomit) return;
      var vk = el.getAttribute('data-k'); S.advance.vomit = vk;
      if (vk === 'turn') { S.advance.vomitOk = true; fx('tap'); toast('머리를 옆으로 돌려 흡인 방지·흡인기 준비 ✓', 'ok'); }
      else {
        S.advance.vomitOk = false;
        if (vk === 'lie') addErr('vomit-lie', '환자를 눕히고 계속 삽입 — 흡인·기도 폐색 위험이 큽니다. 반좌위로 머리를 옆으로 돌리고 흡인을 막습니다 (−2)', 'vomit-wrong', 2);
        else if (vk === 'swallow') addErr('vomit-swallow', '구토를 삼키게 함 — 흡인 위험이 있습니다. 머리를 옆으로 돌려 배출하고 흡인기·토기를 준비합니다 (−2)', 'vomit-wrong', 2);
        else addErr('vomit-feed', '관을 그대로 두고 영양액 투여 — 위치 확인 전 투여는 금지입니다 (−2)', 'vomit-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-adv-opt') {
      if (id !== 'advance') return;
      var ak2 = el.getAttribute('data-k'); S.advance.opt = ak2;
      if (ak2 === 'swallow') { S.advance.optOk = true; fx('tap'); toast('턱을 가슴 쪽으로 굴곡·물 한 모금 삼키기 ✓', 'ok'); }
      else {
        S.advance.optOk = false;
        if (ak2 === 'extend') addErr('adv-extend', '고개를 젖히게 하고 밀어 넣음 — 기도로 들어가기 쉽습니다. 턱을 가슴 쪽으로 굴곡하고 물 한 모금을 삼키게 하며 진행합니다 (−2)', 'adv-wrong', 2);
        else addErr('adv-gulp', '물을 벌컥 마시게 하며 한 번에 밀어 넣음 — 흡인·기도 오삽입 위험이 큽니다. 한 모금씩 삼키게 하며 천천히 진행합니다 (−2)', 'adv-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-adv-row') {
      if (id !== 'advance') return;
      var ark = el.getAttribute('data-k'); S.advance.rows[ark] = !S.advance.rows[ark]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-adv-done') {
      if (id !== 'advance') return;
      if (S.aspRisk && !S.advance.aspOk) { addErr('asp-miss', '기도 오삽입 의심 — 즉시 삽입을 중단하고 관을 빼낸 뒤 호흡·발성·SpO2를 사정하고 보고해야 합니다 (−2)', 'asp-miss', 2); return; }
      if (S.vomit && !S.advance.vomitOk) { addErr('vomit-miss', '구토 대응 누락 — 머리를 옆으로 돌려 흡인을 막고 흡인기·토기 준비 후 안정되면 다시 시행해야 합니다 (−2)', 'vomit-miss', 2); return; }
      if (!S.advance.optOk) {
        if (S.advance.opt) addErr('adv-miss', '협조 방법 오류 — 턱을 가슴 쪽으로 굴곡하고 물 한 모금을 삼키게 하며 진행해야 합니다 (−2)', 'adv-miss', 2);
        else addErr('adv-none', '협조 방법 선택 누락 — 턱을 가슴 쪽으로 굴곡하고 물 한 모금을 삼키게 하며 진행해야 합니다 (−2)', 'adv-none', 2);
        return;
      }
      var missA = ADV_ROWS.filter(function (r) { return !S.advance.rows[r[0]]; });
      if (missA.length) { addErr('adv-rows', '목 굴곡·삼키기 유도 누락 — ' + missA[0][1].replace(/^[①②③]\s*/, '') + ' (−2)', 'adv-rows-' + missA[0][0], 2); return; }
      completeStep('인두 도달·목 굴곡·삼키기 유도 완료'); return;
    }
    /* ── 7/11 표시선까지 삽입 완료·구강 내 꼬임 확인 ── */
    if (act === 'lt-done-row') {
      if (id !== 'insertdone') return;
      var dk = el.getAttribute('data-k'); S.insertdone.rows[dk] = !S.insertdone.rows[dk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-done-skip') {
      if (id !== 'insertdone') return;
      S.insertdone.skipped = true;
      addErr('done-skip', '구강 내 꼬임 확인 누락 — 펜라이트·설압자로 구강 안에 관이 말려 들어가거나 꼬이지 않았는지 확인해야 합니다 (−2)', 'done-skip', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-done-done') {
      if (id !== 'insertdone') return;
      var missD = DONE_ROWS.filter(function (r) { return !S.insertdone.rows[r[0]]; });
      if (missD.length) { addErr('done-rows', '표시선까지 삽입·구강 내 꼬임 확인 누락 — ' + missD[0][1].replace(/^[①②③]\s*/, '') + ' (−2)', 'done-rows-' + missD[0][0], 2); return; }
      completeStep('표시선까지 삽입 완료·구강 내 꼬임 없음 확인'); return;
    }
    /* ── 8/11 위치 확인 ── */
    if (act === 'lt-v-row') {
      if (id !== 'verify') return;
      var vrk = el.getAttribute('data-k'); S.verify.rows[vrk] = !S.verify.rows[vrk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-v-ausc') {
      if (id !== 'verify') return;
      S.verify.ausconly = true;
      addErr('v-ausc', '청진 단독 확진 부적합 — 공기 주입음 청진은 보조 확인일 뿐입니다. 흡인액 pH(≤5.5) 확인과 필요 시 흉부 X-ray로 확진합니다 (−2)', 'v-ausc', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-ph-opt') {
      if (id !== 'verify' || S.pH <= 5.5) return;
      var phk = el.getAttribute('data-k'); S.verify.recheck = phk;
      if (phk === 'recheck') { S.verify.recheckOk = true; fx('tap'); toast('투여 보류·흉부 X-ray 재확인·담당 보고 ✓', 'ok'); }
      else {
        S.verify.recheckOk = false;
        if (phk === 'give') addErr('ph-give', 'pH 7을 정상이라며 투여 — 위액은 산성(pH 5.5 이하)이므로 pH 7.3은 기도 오삽입·위액 아님을 의심합니다. 투여하지 말고 X-ray로 재확인합니다 (−2)', 'ph-wrong', 2);
        else if (phk === 'wet') addErr('ph-wet', 'pH 시험지를 물에 적심 — 흡인액으로 바로 판정해야 합니다 (−2)', 'ph-wrong', 2);
        else addErr('ph-deep', '관을 더 깊이 밀어 넣고 투여 — 위치 재확인이 먼저입니다 (−2)', 'ph-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-verify-done') {
      if (id !== 'verify') return;
      var v0 = S.verify;
      if (!v0.rows.asp || !v0.rows.ph) { addErr('v-miss', '위치 확인 누락 — 50mL 주사기로 위 내용물을 흡인해 pH(≤5.5)를 확인해야 합니다 (−2)', 'v-miss', 2); return; }
      if (S.pH > 5.5 && !v0.recheckOk) { addErr('v-recheck', 'pH ' + fmtPH(S.pH) + ' — 위액이 아닐 수 있어 투여하지 말고 흉부 X-ray 등으로 위치를 재확인해야 합니다 (−2)', 'v-recheck', 2); return; }
      if (!v0.rows.ausc) { addErr('v-ausc-miss', '청진 보조 확인 누락 — 검상돌기 아래에서 공기 주입음을 듣는 보조 확인을 시행해야 합니다 (−2)', 'v-ausc-miss', 2); return; }
      if ((S.intubated || S.pH > 5.5) && !v0.rows.xray) { addErr('v-xray-miss', '흉부 X-ray 확인 누락 — ' + (S.intubated ? '기관삽관·구역 반사 저하 환자는 X-ray 확진이 표준입니다' : 'pH 이상 시 흉부 X-ray로 위치를 재확인해야 합니다') + ' (−2)', 'v-xray-miss', 2); return; }
      completeStep('위치 확인 완료 — pH ' + fmtPH(S.pH)); return;
    }
    /* ── 9/11 코등·볼 고정·삽입 길이 기록 ── */
    if (act === 'lt-fix-opt') {
      if (id !== 'fix') return;
      var fk = el.getAttribute('data-k'); S.fix.opt = fk;
      var corr = fixCorrect();
      if (fk === corr) { S.fix.optOk = true; fx('tap'); toast(corr === 'silicone' ? '접착제 알레르기 — 저자극 실리콘·거즈 대체 고정 ✓' : 'Y자/나비 테이프 코등·볼 고정 ✓', 'ok'); }
      else {
        S.fix.optOk = false;
        var fmsg;
        if (S.tapeAllergy && fk === 'ytape') fmsg = '접착제(테이프) 알레르기 — 같은 테이프를 붙이면 발진·물집이 악화됩니다. 저자극 실리콘·거즈 등 대체 방법을 담당에게 확인해 고정합니다 (−2)';
        else if (!S.tapeAllergy && fk === 'silicone') fmsg = '알레르기 병력이 없어 실리콘 대체 고정은 적절하지 않습니다. Y자/나비 테이프로 코등·볼에 고정합니다 (−2)';
        else if (fk === 'forehead') fmsg = '관을 팽팽하게 당겨 이마까지 고정 — 비공 주변 압박 궤양과 관 빠짐을 일으킵니다. 코등·볼에 여유 있게 고정합니다 (−2)';
        else if (fk === 'ear') fmsg = '귀·이마 쪽으로 팽팽히 고정 — 관 꺾임·압박 궤양·비공 손상 위험이 있습니다. 코등·볼에 여유 있게 고정합니다 (−2)';
        else fmsg = '고정하지 않고 거즈만 대어 둠 — 관이 빠지거나 이동합니다. 코등·볼에 테이프로 고정합니다 (−2)';
        addErr('fix-wrong', fmsg, 'fix-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-fix-row') {
      if (id !== 'fix') return;
      var frk2 = el.getAttribute('data-k'); S.fix.rows[frk2] = !S.fix.rows[frk2]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-fix-done') {
      if (id !== 'fix') return;
      if (!S.fix.optOk) {
        if (S.fix.opt) addErr('fix-miss', '고정 방법 오류 — 코등·볼에 Y자/나비 테이프로(접착제 알레르기 시 실리콘·거즈) 압박 없이 고정해야 합니다 (−2)', 'fix-miss', 2);
        else addErr('fix-none', '고정 방법 선택 누락 — 코등·볼 고정 방법을 골라야 합니다 (−2)', 'fix-none', 2);
        return;
      }
      var missF = FIX_ROWS.filter(function (r) { return !S.fix.rows[r[0]]; });
      if (missF.length) { addErr('fix-rows', '코등·볼 고정·삽입 길이 기록 누락 — ' + missF[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'fix-rows-' + missF[0][0], 2); return; }
      completeStep('코등·볼 고정·삽입 길이 기록 완료'); return;
    }
    /* ── 10/11 클램핑·체위 정리·분리배출·교육·마무리 손위생 ── */
    if (act === 'lt-dem-opt') {
      if (id !== 'finish' || !S.dementia) return;
      var dk2 = el.getAttribute('data-k'); S.finish.branch = dk2;
      if (dk2 === 'family') { S.finish.branchOk = true; fx('tap'); toast('고정 확인·담당 상의·보호자 설명 ✓', 'ok'); }
      else {
        S.finish.branchOk = false;
        if (dk2 === 'restraint') addErr('dem-restraint', '양손을 침대에 묶음 — 억제대는 최후 수단이며 의료진 판단·규정이 필요합니다. 고정 상태 확인·담당과 대안 상의·보호자 설명이 먼저입니다 (−2)', 'dem-wrong', 2);
        else if (dk2 === 'ignore') addErr('dem-ignore', '관을 잡아당겨도 그대로 둠 — 관 이탈·흡인 위험이 큽니다. 고정 상태를 확인하고 담당과 대안을 상의합니다 (−2)', 'dem-wrong', 2);
        else addErr('dem-leave', '환자를 혼자 두고 나감 — 관 이탈 감시가 필요합니다. 보호자에게 관의 중요성을 설명하고 고정을 확인합니다 (−2)', 'dem-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-peds-opt') {
      if (id !== 'finish' || !S.peds) return;
      var pdk = el.getAttribute('data-k'); S.finish.branch = pdk;
      if (pdk === 'hold') { S.finish.branchOk = true; fx('tap'); toast('잔여량·복부 사정 후 보류·보고 ✓', 'ok'); }
      else {
        S.finish.branchOk = false;
        if (pdk === 'give') addErr('peds-give', '잔여량과 무관하게 전량 투여 — 흡인·구토 위험이 있습니다. 소아 잔여량 기준·복부 팽만·구토를 사정해 기준을 넘으면 보류·보고합니다 (−2)', 'peds-wrong', 2);
        else if (pdk === 'dump') addErr('peds-dump', '잔여액을 버리고 바로 줌 — 사정·기준 확인이 필요합니다. 잔여량·복부 상태를 사정해 기준을 넘으면 보류·보고합니다 (−2)', 'peds-wrong', 2);
        else addErr('peds-pull', '관을 빼고 다시 넣음 — 필요 시에만 제거·확인합니다. 잔여량·복부 상태 사정 후 담당과 상의합니다 (−2)', 'peds-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-fin-row') {
      if (id !== 'finish') return;
      var frk = el.getAttribute('data-k'); S.finish.rows[frk] = !S.finish.rows[frk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-fin-trash') {
      if (id !== 'finish') return;
      S.finish.trash = true;
      addErr('fin-trash', '일반 쓰레기통 오분리 — 사용한 장갑·오염 물품은 감염성 의료폐기물입니다. 의료폐기물통에 분리배출합니다 (−2)', 'fin-trash', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'lt-hyg-fin') { if (id !== 'finish') return; openHyg('fin', 'soap'); return; }
    if (act === 'lt-finish-done') {
      if (id !== 'finish') return;
      var bt = finBranchType();
      if (bt && !S.finish.branchOk) {
        addErr('fin-branch', bt === 'dement' ? '관 당김 대응 누락 — 고정 상태를 확인하고 대안은 담당과 상의하며 보호자에게 설명해야 합니다 (−2)' : '소아 잔여량 대응 누락 — 잔여량 기준·복부 상태를 사정해 기준 초과 시 투여를 보류·보고해야 합니다 (−2)', 'fin-branch', 2);
        return;
      }
      var missFr = finRows().filter(function (r) { return !S.finish.rows[r[0]]; });
      if (missFr.length) { addErr('fin-rows', '클램핑·체위 정리·분리배출·교육 누락 — ' + missFr[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'fin-rows-' + missFr[0][0], 2); return; }
      if (S.hygList.fin.count < 1) { addErr('fin-hyg', '마무리 손위생 누락 — 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'fin-hyg', 2); return; }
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
  /* ═══════════════════════════════════════════════════════════════
     디버그 · 외부 API
     ═══════════════════════════════════════════════════════════════ */
  function hygSum() {
    var hl = S.hygList;
    return { main: hl.main.count, mid: hl.mid.count, fin: hl.fin.count };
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
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { ask: c.ask, askOk: !!c.askOk, rows: Object.assign({}, c.rows), ev: c.ev, evOk: !!c.evOk, evType: evType(), ready: checkReady() },
      protect: { rows: Object.assign({}, pt.rows), ready: protectReady() },
      measure: { opt: ms.opt, optOk: !!ms.optOk, rows: Object.assign({}, ms.rows), ready: measureReady() },
      lube: { opt: lb.opt, optOk: !!lb.optOk, rows: Object.assign({}, lb.rows), forced: !!lb.forced, ready: lubeReady() },
      advance: { opt: ad.opt, optOk: !!ad.optOk, rows: Object.assign({}, ad.rows), asp: ad.asp, aspOk: !!ad.aspOk, vomit: ad.vomit, vomitOk: !!ad.vomitOk, ready: advanceReady() },
      insertdone: { rows: Object.assign({}, dn.rows), skipped: !!dn.skipped, ready: doneReady() },
      verify: { rows: Object.assign({}, v.rows), ausconly: !!v.ausconly, recheck: v.recheck, recheckOk: !!v.recheckOk, ready: verifyReady() },
      fix: { opt: fxx.opt, optOk: !!fxx.optOk, correct: fixCorrect(), correctLabel: FIX_LABEL[fixCorrect()], rows: Object.assign({}, fxx.rows), ready: fixReady() },
      finish: { rows: finRowsState(), rowKeys: finRows().map(function (r) { return r[0]; }), trash: !!fn.trash, branch: fn.branch, branchOk: !!fn.branchOk, branchType: finBranchType(), ready: finishReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, totalChecks: recordChecks().length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function prefillThrough(n) {
    if (n >= 1) {
      S.check = { ask: 'open', askOk: true, rows: { band: true, explain: true, nostril: true, contra: true, allergy: true }, ev: evType() ? evGood() : '', evOk: !!evType() };
      S.hygList.main.count = Math.max(1, S.hygList.main.count);
      if (evType() === 'contra') { S.aborted = 'contra'; if (!S.times.reported) S.times.reported = hhmmNow(); }
    }
    if (n >= 2) {
      S.protect = { rows: { privacy: true, position: true, towel: true, basin: true, gloves: true } };
    }
    if (n >= 3) {
      S.measure = { opt: 'nex', optOk: true, rows: { landmark: true, mark: true, record: true } };
      if (!S.times.measured) S.times.measured = hhmmNow();
    }
    if (n >= 4) {
      S.lube = { opt: 'water', optOk: true, rows: { floor: true, slow: true, signal: true }, forced: false };
    }
    if (n >= 5) {
      S.advance = { opt: 'swallow', optOk: true, rows: { flex: true, sip: true, watch: true }, asp: S.aspRisk ? 'stop' : '', aspOk: !!S.aspRisk, vomit: S.vomit ? 'turn' : '', vomitOk: !!S.vomit };
      if (S.aspRisk) { S.aborted = 'asp'; if (!S.times.reported) S.times.reported = hhmmNow(); }
    }
    if (n >= 6) {
      S.insertdone = { rows: { toMark: true, mouth: true, coil: true }, skipped: false };
    }
    if (n >= 7) {
      S.verify = { rows: { asp: true, ph: true, ausc: true, xray: (S.pH > 5.5 || S.intubated) }, ausconly: false, recheck: S.pH > 5.5 ? 'recheck' : '', recheckOk: S.pH > 5.5 };
    }
    if (n >= 8) {
      S.fix = { opt: fixCorrect(), optOk: true, rows: { skin: true, pressure: true, length: true, loop: true } };
    }
    if (n >= 9) {
      S.finish = { rows: {}, trash: false, branch: '', branchOk: false };
      finRows().forEach(function (r) { S.finish.rows[r[0]] = true; });
      var bt = finBranchType();
      if (bt) { S.finish.branch = finBranchGood(); S.finish.branchOk = true; }
      S.hygList.fin.count = Math.max(1, S.hygList.fin.count);
    }
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.complete = null; S.aborted = '';
    S.hygList = { main: newHyg(), mid: newHyg(), fin: newHyg() };
    S.check = newCheck(); S.protect = newProtect(); S.measure = newMeasure(); S.lube = newLube(); S.advance = newAdvance(); S.insertdone = newInsertDone(); S.verify = newVerify(); S.fix = newFix(); S.finish = newFinish(); S.record = newRecord();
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
