/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.60.1 — 29번 BLS·제세동기 심화(팀 CPR) 「2D 벡터 황금 엔진」(NS_TCPRSIM) — 직접 조작형 전면 개편
   ─ 01~28번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 수동 제세동기·모니터·제세동 패드·BVM·산소 공급 라인·백보드·응급카트·OPA·흡인기·스톱워치·청결 장갑·손소독제·간호기록지 + 함정: 방전된 제세동기·백보드 누락·산소 미연결, −2)
      → 2) 손위생 6단계 문지름 · [반응 확인] 핫스팟 · [경동맥 맥박·호흡 동시 확인] 1초 홀드(10초 이내) · [코드블루 호출]·[제세동기 요청] 핫스팟 · [백보드]→환자 구역 드래그 · 함정(맥박 30초 관찰 −2) · DNR 분기(문서·의료진 확인 전 CPR 시작, 오답 −2)
      → 3) 팀 역할 5개(압박자·기도/환기·제세동기·기록자·약물/IV) 핫스팟 지명 · [지명·복창 확인(폐쇄루프)] 1초 홀드 · 함정(“누군가”에게 맡김·혼자 전부 −2) · 보호자 동반 소아 분기
      → 4) 고품질 가슴압박 — [흉골 하반부] 핫스팟 → 깊이 슬라이더(2.0~8.0cm·성인 5~6cm/소아 약 5cm) → 속도 슬라이더(60~160·100~120회/분) → [가슴압박 리듬 유지] 1초 홀드 → [완전 이완]·[2분 교대] 핫스팟 · 함정(얕게 압박 −2) · 임신/소아/저체온/익수 분기
      → 5) 기도 확보·BVM 환기 — [OPA]→입 구역 드래그 · [머리 젖힘·턱 들기]·[BVM E-C 클램프] 핫스팟 · [30:2]/[15:2] 비율 핫스팟 · 함정(과환기·전문기도기 전 6초마다 −2) · [1초 이상 호흡 유지] 1초 홀드 · 약물 과다복용 분기
      → 6) 수동 제세동기 패드 부착 — [우측 쇄골하 패드]→우상흉부 드래그 · [좌측 전겨드랑이 패드]→좌하흉부 드래그 · [물기·땀 닦기]·[약물 패치 제거]·[페이스메이커 확인]·[케이블·전원] 핫스팟 · 함정(압박 30초 중단 −2) · 페이스메이커/젖은 가슴/니트로 패치 분기
      → 7) 리듬 분석 — [압박 일시 중단·리듬 분석] 1초 홀드(≤10초) · 파형 핫스팟 4종(VF·무맥성 VT·Asystole·PEA) 판독 · [충격 가능]/[충격 불가] 분류 · 함정(접촉한 채 압박 −2)
      → 8) 안전 확인(Clear!)·제세동 — [산소 공급원 분리] 핫스팟 → 에너지 슬라이더(100~360J·200J 목표) → [충전 유지] 1초 홀드 → [모두 물러나세요] 핫스팟 → [충격 버튼] 핫스팟 · 함정(안전확인 없이 방전 −2) / 충격 불가 리듬은 충격 시도 함정 −2 + 즉시 압박 재개·에피 분기
      → 9) 즉시 압박 재개·2분 주기 재평가·에피네프린 — [즉시 압박 재개]·[2분 교대·재평가]·[EtCO₂·질 평가]·[5H·5T 원인] 핫스팟 · [에피네프린 1mg]→환자 구역 드래그 · 함정(에피 위해 15초 중단 −2) · EtCO₂/아나필락시스 분기
      → 10) ROSC 소생 후 간호 — [기도·산소]·[혈압·맥박]·[12유도 ECG]·[체온관리]·[보고·인수인계] 핫스팟 · SpO₂ 슬라이더(80~100·92~98% 목표) · 함정(과산소 100% −2) · 마무리 손위생 6단계 문지름 / 소생 중단(DNR) — [DNR 문서·확인]·[보호자 지지]·[장비 정리]·[사망 확인·보고]·[기록] 핫스팟 · 마무리 원칙 분기 · 함정(손위생 없이 마무리 −2)
      → 11) CPR 간호기록지(발견·호출·압박 시작 시각·리듬 변화·제세동 에너지/시각/횟수·투여 약물·ROSC 시각/경과·팀 구성·9체크) → 성적표(다시 연습하기·확인·나가기)
   ─ 모든 선택자 .tcpr-root 하위 스코프 격리 · html[data-tcprsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  var VERSION = '2.60.1';
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var HOLD_DUR = 1.0;                                                  /* 반응·맥박 10초 확인 유지 · 가슴압박 리듬 · 1초 이상 호흡 · 충전 · 리듬 분석 일시 중단 · 복창 확인 */
  var DEP_MIN = 20, DEP_MAX = 80;                                      /* 가슴압박 깊이 ×10 (2.0~8.0cm) */
  var RATE_MIN = 60, RATE_MAX = 160;                                   /* 가슴압박 속도(회/분) */
  var EN_MIN = 100, EN_MAX = 360, EN_TGT = 200, EN_TOL = 5;            /* 제세동 에너지(J) — 이상성 120~200J(200J 목표), 단상성 360J */
  var SPO_MIN = 80, SPO_MAX = 100;                                     /* ROSC 후 SpO₂(%) — 목표 92~98% */
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비·현장 안전 확인' },
    { id: 'check', tag: '반응·호흡·맥박 확인(≤10초)·코드블루·제세동기 요청' },
    { id: 'team', tag: '팀 역할 배분·폐쇄루프(Closed-loop) 의사소통' },
    { id: 'compress', tag: '고품질 가슴압박(5~6cm·100~120회/분·2분 교대)' },
    { id: 'vent', tag: '기도 확보·BVM 환기(30:2 / 전문기도기 후 10회/분)' },
    { id: 'pads', tag: '수동 제세동기 패드 부착(위치·물기·패치·페이스메이커)' },
    { id: 'rhythm', tag: '리듬 분석(압박 ≤10초 중단)·충격 가능/불가 판독' },
    { id: 'shock', tag: '안전 확인(Clear!)·제세동 충격(에너지 설정)' },
    { id: 'after', tag: '즉시 압박 재개·2분 주기 재평가·에피네프린 연계' },
    { id: 'post', tag: 'ROSC 판정·소생 후 간호 / 소생 중단·마무리 손위생' },
    { id: 'recordstep', tag: 'CPR 간호기록지 작성' }
  ];
  var HYG_STEPS = [
    { n: '손바닥', d: '손바닥과 손바닥을 마주 대고 문지릅니다', s: '손바닥 → 손바닥', cx: 0.40, cy: 0.54 },
    { n: '손등', d: '손바닥으로 반대편 손등을 감싸 문지릅니다', s: '손등 → 손바닥', cx: 0.56, cy: 0.50 },
    { n: '손가락 사이', d: '손가락을 깍지 끼어 손가락 사이를 문지릅니다', s: '손가락 사이', cx: 0.44, cy: 0.42 },
    { n: '손가락 관절', d: '손가락 관절을 반대편 손바닥에 대고 문지릅니다', s: '손가락 관절', cx: 0.50, cy: 0.62 },
    { n: '엄지손가락', d: '엄지손가락을 감싸 쥐고 회전하며 문지릅니다', s: '엄지손가락', cx: 0.30, cy: 0.48 },
    { n: '손끝·손목', d: '반대편 손바닥에 손끝을 대고 회전한 뒤 손목까지 문지릅니다', s: '손끝 → 손목', cx: 0.55, cy: 0.72 }
  ];
  /* OSCE 29번 10케이스 — 사이트 osce-extra-data.js 29번 케이스와 상황 일치
     rhythm: 'vf'(심실세동) · 'pvt'(무맥성 VT) · 'as'(무수축 Asystole) · 'pea'(무맥성 전기활동)
     nitroPatch=우측 쇄골하 니트로글리세린 패치 · pacemaker=영구 페이스메이커 · wetChest=젖은 가슴(익수) · peds=소아(15:2) · bystander=보호자 동반
     pregnant=임신 후기(자궁좌측이동) · overdose=약물 과다복용 · hypothermia=저체온(29℃) · drowning=익수 · anaphylaxis=아나필락시스 · dnr=DNR 문서 확인 · etco2=EtCO₂ 질 평가
     rosc: true=자발순환회복 / false=소생 중단(DNR 확인 후) · temp=체온 · bp=ROSC 후 혈압 */
  var CASE_MAP = {
    'bls-adult-ward-vf':    { rhythm: 'vf',  temp: 36.5, bp: '86/52',  rosc: true,  nitroPatch: true,  note: '병동 성인 심정지·VF — 우측 쇄골하 니트로글리세린 패치가 붙어 있음: 패치 제거·피부 닦기 후 패드 부착, 안전 확인 뒤 즉시 제세동' },
    'bls-child-arrest':     { rhythm: 'vf',  temp: 36.8, bp: '92/58',  rosc: true,  peds: true, bystander: true, note: '학령기 소아 심정지·VF — 보호자를 부드럽게 멈추고 역할 지정, 소아 가슴압박 약 5cm(흉곽 1/3)·2인 구조자 15:2, 즉시 제세동' },
    'bls-vf-early-defib':   { rhythm: 'pvt', temp: 36.6, bp: '104/64', rosc: true,  note: '응급실 심정지·무맥성 VT — 충격 가능 리듬: 이상성 200J 조기 제세동 후 즉시 가슴압박 재개, 2분 주기 리듬 확인' },
    'bls-pregnant':         { rhythm: 'vf',  temp: 36.7, bp: '88/54',  rosc: true,  pregnant: true, note: '임신 34주 심정지·VF — 가슴압박을 유지하며 자궁좌측이동, 응급팀·산부인과 호출, 임신부도 동일하게 제세동' },
    'bls-drug-overdose':    { rhythm: 'as',  temp: 36.4, bp: '90/56',  rosc: true,  overdose: true, note: '약물 과다복용 심정지·Asystole — 입가에 약 조각·거품: 머리를 옆으로 돌려 분비물을 배출시키고 기도 확인·CPR 유지·에피네프린' },
    'bls-hypothermia':      { rhythm: 'vf',  temp: 29.0, bp: '84/50',  rosc: true,  hypothermia: true, note: '저체온 심정지 29℃·VF — 가슴압박·제세동을 계속하며 젖은 옷 제거·보온·재가온 준비·보고' },
    'bls-drowning':         { rhythm: 'pea', temp: 34.5, bp: '88/52',  rosc: true,  drowning: true, wetChest: true, note: '익수 후 심정지·저체온·PEA — 젖은 옷 제거·보온, 젖은 가슴 물기를 닦은 뒤 패드 부착, 가슴압박·환기·제세동 판단 유지' },
    'bls-anaphylaxis':      { rhythm: 'pea', temp: 36.4, bp: '78/44',  rosc: true,  anaphylaxis: true, note: '아나필락시스 심정지·PEA — 즉시 CPR 시작, 에피네프린 IM·산소·수액 등 아나필락시스 처방 준비·보고' },
    'bls-dnr-family':       { rhythm: 'as',  temp: 36.2, bp: '0/0',    rosc: false, dnr: true, pacemaker: true, note: '고령 심정지·DNR 요청·영구 페이스메이커 — 문서·의료진 확인 전까지 CPR 시작, 확인 후 소생 중단·기록·보호자 지지·장비 정리' },
    'bls-etco2-quality':    { rhythm: 'pea', temp: 36.5, bp: '96/60',  rosc: true,  etco2: true, note: '중환자실 심정지·PEA·EtCO₂ 8mmHg 지속 — 압박 질·깊이·속도·환기·기도 위치를 점검하고 2분 교대를 확인' }
  };
  var PRACTICE_CASE = { rhythm: 'vf', temp: 36.5, bp: '88/54', rosc: true, nitroPatch: true, note: '연습 — 내과 67세 남성 심정지(VF), 우측 쇄골하 니트로글리세린 패치 부착 중 · 2인 구조자 팀 CPR·수동 제세동기' };
  var PREP_REQ = ['수동 제세동기·모니터', '제세동 패드(전극·패들)', 'BVM(백밸브마스크)', '산소 공급 라인', '백보드(단단한 판)', '응급카트', '구강인두 기도유지기(OPA)', '흡인기', '스톱워치·타이머', '청결 장갑', '손소독제', '간호기록지'];
  var PREP_SHORT = ['수동 제세동기', '제세동 패드', 'BVM 백', '산소 라인', '백보드', '응급카트', '구강인두(OPA)', '흡인기', '스톱워치', '청결 장갑', '손소독제', '간호기록지'];
  var PREP_TRAP_SHORT = ['방전된 제세동기', '백보드 누락', '산소 미연결'];
  var PREP_TRAPS = [
    ['방전된 제세동기·모니터', '배터리 방전·전원이 꺼진 제세동기입니다 — 사용 전 전원·배터리 충전 상태와 패드 유효기간을 확인합니다 (−2)'],
    ['백보드 누락(푹신한 침대)', '단단한 바닥이 없으면 압박 깊이가 떨어집니다 — 백보드를 깔아 단단한 바닥을 만듭니다 (−2)'],
    ['산소 미연결', 'BVM 환기에 산소가 연결되지 않았습니다 — 산소 공급 라인을 연결해 고농도 산소를 공급합니다 (−2)']
  ];
  /* 카트 위에 담은 물품이 놓이는 자리 (3줄: 4 + 4 + 4 = 12) */
  var PREP_SLOTS = [
    [0.23, 0.250], [0.38, 0.250], [0.53, 0.250], [0.68, 0.250],
    [0.23, 0.468], [0.38, 0.468], [0.53, 0.468], [0.68, 0.468],
    [0.23, 0.680], [0.38, 0.680], [0.53, 0.680], [0.68, 0.680]
  ];
  /* ── STEP 3 팀 역할 5개 ── */
  var TEAM_ROLES = [
    ['comp', '압박자', '압박자(1번 구조자) — 가슴압박 담당 지명·2분마다 교대 예고', '🫀'],
    ['air', '기도·환기', '기도·환기 담당(2번 구조자) — 기도 확보·BVM 환기', '🫁'],
    ['defib', '제세동기', '제세동기·리듬 분석 담당 — 패드 부착·리듬 분석·충격', '⚡'],
    ['rec', '기록자', '기록자 — 발견·호출·압박 시작·충격·약물·ROSC 시각 실시간 기록', '🗒'],
    ['drug', '약물·IV', '약물/IV 담당 — 정맥로 확보·에피네프린 준비·투여 시각 확인', '💉']
  ];
  /* ── STEP 7 리듬 4파형 ── */
  var RHYTHM_OPTS = [
    ['vf', 'VF', '심실세동(VF) — 충격 가능 리듬: 즉시 제세동'],
    ['pvt', '무맥성 VT', '무맥성 심실빈맥(pVT) — 충격 가능 리듬: 즉시 제세동'],
    ['as', 'Asystole', '무수축(Asystole) — 충격 불가 리듬: 즉시 압박 재개·에피네프린'],
    ['pea', 'PEA', '무맥성 전기활동(PEA) — 충격 불가 리듬: 즉시 압박 재개·원인 교정·에피네프린']
  ];
  /* ══ 분기 선택지 4개 (오답 −2 → 재도전 정답) ══ */
  /* DNR·가족 요청 — STEP 2 분기 (bls-dnr-family) */
  var DNR_OPTS = [
    ['dnrok', '확인 전 CPR 시작', 'DNR 문서·의료진 확인을 즉시 요청하고, 확인 전까지는 CPR을 시작하며 담당 의료진을 호출한다'],
    ['family', '가족 말만 듣고 대기', '가족 말만 듣고 아무 조치 없이 기다린다 — 문서·의료진 확인 전에는 CPR을 시작해야 합니다 (−2)'],
    ['stop', '확인 없이 중단', 'DNR 문서를 확인하지 않고 CPR을 영구 중단한다 — 확인 절차가 필요합니다 (−2)'],
    ['move', '다른 병실로 이동', '환자를 다른 병실로 옮긴다 — 응급 평가가 우선입니다 (−2)']
  ];
  /* 보호자 동반 소아 — STEP 3 분기 (bls-child-arrest) */
  var BYSTANDER_OPTS = [
    ['bystandok', '부드럽게 멈춤·역할', '보호자를 부드럽게 멈추고 도움을 요청할 사람을 지정하며 CPR을 중단하지 않는다'],
    ['hug', '안기고 CPR 중단', '아이를 안기고 CPR을 멈춘다 — 중단은 관류를 크게 떨어뜨립니다 (−2)'],
    ['push', '밀어내고 설명 없음', '보호자를 밀어내고 설명하지 않는다 — 설명·배려가 필요합니다 (−2)'],
    ['noaed', 'AED 붙이지 않음', '보호자가 있으니 AED를 붙이지 않는다 — 즉시 AED 적용이 필요합니다 (−2)']
  ];
  /* 임신 후기 심정지 — STEP 4 분기 (bls-pregnant) */
  var PREGNANT_OPTS = [
    ['pregok', '압박 유지·좌측이동', '가슴압박을 유지하면서 자궁좌측이동을 하고 즉시 응급팀·산부인과를 호출한다'],
    ['side', '옆으로 눕혀 압박', '옆으로 눕혀 압박한다 — 가슴압박은 앙와위에서 합니다 (−2)'],
    ['stop', '임신이라 CPR 중단', '임신이라며 CPR을 멈춘다 — CPR을 계속해야 합니다 (−2)'],
    ['nodefib', '제세동 안 함', '임신부에게는 제세동기를 쓰지 않는다 — 임신부도 동일하게 제세동합니다 (−2)']
  ];
  /* 소아 심정지 — STEP 4 분기 (bls-child-arrest) */
  var PEDS_OPTS = [
    ['pedsok', '약 5cm·15:2', '소아는 가슴압박 약 5cm(흉곽 전후지름의 1/3)로 압박하고 2인 구조자 환기는 15:2로 시행한다'],
    ['adult', '성인처럼 5~6cm·30:2', '성인과 똑같이 5~6cm 깊이·30:2로 환기한다 — 소아 2인 구조자는 15:2입니다 (−2)'],
    ['shallow', '2~3cm 얕게', '2~3cm로 얕게 압박한다 — 소아 깊이는 약 5cm입니다 (−2)'],
    ['rate', '60회/분 천천히', '60회/분으로 천천히 압박한다 — 100~120회/분입니다 (−2)']
  ];
  /* 저체온 심정지 — STEP 4 분기 (bls-hypothermia) */
  var HYPO_OPTS = [
    ['hypook', 'CPR 유지·보온·보고', '가슴압박·제세동을 계속하면서 젖은 옷을 제거하고 보온·재가온 준비를 하며 보고한다'],
    ['notarrest', '저체온은 심정지 아님', '체온이 낮으면 심정지가 아니라고 본다 — 저체온도 심정지 대상입니다 (−2)'],
    ['dryfirst', 'CPR 멈추고 말리기', 'CPR을 멈추고 말리기만 한다 — CPR을 계속해야 합니다 (−2)'],
    ['hotwater', '뜨거운 물에 담금', '뜨거운 물에 담근다 — 급성 재가온은 부정맥·화상 위험이 있습니다 (−2)']
  ];
  /* 익수 후 심정지 — STEP 4 분기 (bls-drowning) */
  var DROWN_OPTS = [
    ['drownok', '젖은 옷 제거·CPR 계속', '젖은 옷을 제거하고 보온하면서 가슴압박·인공호흡·제세동을 계속한다'],
    ['spit', '물 뱉게 2분 대기', '물을 뱉어내게 하느라 2분간 기다린다 — CPR 중단을 늘리면 안 됩니다 (−2)'],
    ['stopcold', '체온 낮아 CPR 중단', '체온이 낮으니 CPR을 멈춘다 — CPR을 유지해야 합니다 (−2)'],
    ['noaed', '제세동기 사용 안 함', '익수 환자에게는 제세동기를 사용하지 않는다 — AED 적용·리듬 확인이 필요합니다 (−2)']
  ];
  /* 약물 과다복용 — STEP 5 분기 (bls-drug-overdose) */
  var OVERDOSE_OPTS = [
    ['overdoseok', '머리 옆으로·기도 확인', '머리를 옆으로 돌려 분비물을 배출시키고 기도를 확인하며 CPR을 계속한다'],
    ['swallow', '약 억지로 삼키게', '약을 억지로 삼키게 한다 — 흡인·폐색 위험이 있습니다 (−2)'],
    ['fingers', '입에 손 깊숙이', '입에 손을 깊숙이 넣는다 — 손상·흡인 위험이 큽니다 (−2)'],
    ['stop', '약 때문이라 CPR 중단', '약 때문이라며 CPR을 멈춘다 — CPR을 유지해야 합니다 (−2)']
  ];
  /* 영구 페이스메이커 — STEP 6 분기 (bls-dnr-family) */
  var PACE_OPTS = [
    ['pacemakerok', '2.5cm 이상 회피', '페이스메이커 삽입 부위(흉벽 흉터)에서 2.5cm 이상 떨어뜨려 패드를 부착한다'],
    ['overpace', '기기 위에 그대로', '페이스메이커 위에 그대로 패드를 붙인다 — 기기 손상·충격 에너지 분산 (−2)'],
    ['nopad', '페이스메이커면 제세동 안 함', '페이스메이커가 있으면 제세동을 시행하지 않는다 — 위치를 옮겨 동일하게 제세동합니다 (−2)'],
    ['abd', '기기 위+복부 부착', '페이스메이커 위와 복부에 부착한다 — 페이스메이커 회피·좌측 전겨드랑이선 (−2)']
  ];
  /* 젖은 가슴(익수) — STEP 6 분기 (bls-drowning) */
  var WET_OPTS = [
    ['wetok', '물기 닦고 패드 부착', '가슴의 물기를 수건으로 닦아 건조시킨 뒤 패드를 부착한다'],
    ['wetpad', '젖은 가슴에 그대로', '젖은 가슴에 그대로 패드를 부착한다 — 전류 분산·화상 위험 (−2)'],
    ['nowipe', '닦지 않고 충전·방전', '물기를 닦지 않고 충전·방전한다 — 화상·접촉 위험 (−2)'],
    ['nopad', '젖었으니 제세동 안 함', '젖었으니 제세동을 하지 않는다 — 닦은 뒤 제세동합니다 (−2)']
  ];
  /* 니트로글리세린 패치 — STEP 6 분기 (bls-adult-ward-vf) */
  var NITRO_OPTS = [
    ['nitrook', '패치 제거·닦고 부착', '우측 쇄골하의 니트로글리세린 패치를 제거하고 피부를 닦아낸 뒤 패드를 부착한다'],
    ['overnitro', '패치 위에 그대로', '니트로 패치 위에 그대로 패드를 붙인다 — 화상·전류 차단 (−2)'],
    ['other', '패치 두고 좌측에만', '패치는 그대로 두고 좌측에만 패드를 붙인다 — 패치 제거가 필요합니다 (−2)'],
    ['nopad', '패치 때문에 제세동 안 함', '패치 때문에 제세동을 하지 않는다 — 패치 제거 후 제세동합니다 (−2)']
  ];
  /* 충격 불가 리듬 — STEP 8 분기 */
  var NOSHOCK_OPTS = [
    ['noshockok', '즉시 압박 재개·에피', '충격하지 않고 즉시 가슴압박을 재개하며 2분마다 리듬을 재분석하고 에피네프린을 3~5분마다 투여한다'],
    ['shockas', '무수축에 충전·방전', '무수축에서도 충전·방전을 시도한다 — 충격 불가 리듬입니다 (−2)'],
    ['wait', '모니터 보며 1분 관찰', '모니터를 보며 1분간 리듬을 관찰한다 — 즉시 압박 재개 (−2)'],
    ['stop', '리듬 안 좋아 소생 중단', '리듬이 안 좋으니 소생을 중단한다 — 소생술 지속·가역 원인 교정 (−2)']
  ];
  /* EtCO₂ 질 평가 — STEP 9 분기 (bls-etco2-quality) */
  var ETCO2_OPTS = [
    ['etco2ok', '압박 질·환기·기도 점검', '압박 질·깊이·속도와 환기·기도 위치를 점검하고 2분 교대를 확인한다'],
    ['ignore', 'EtCO₂ 무시', 'EtCO₂는 무시해도 된다 — EtCO₂는 CPR 질 지표입니다 (−2)'],
    ['hyper', '과다 환기', '과다 환기를 한다 — 정맥귀환을 감소시킵니다 (−2)'],
    ['stop', '압박 멈추고 대기', '압박을 멈추고 기다린다 — CPR을 유지해야 합니다 (−2)']
  ];
  /* 아나필락시스 심정지 — STEP 9 분기 (bls-anaphylaxis) */
  var ANAPH_OPTS = [
    ['anaphok', 'CPR+에피 IM·산소·수액', '즉시 CPR을 시작하고 에피네프린 IM·산소·수액 등 아나필락시스 처방을 준비해 보고한다'],
    ['antihist', '항히스타민만 먹이고 관찰', '항히스타민제만 먹이고 관찰한다 — 에피네프린·CPR이 우선입니다 (−2)'],
    ['wait', '알레르기 약 기다리며 지연', '알레르기 약을 기다리며 CPR을 늦춘다 — 즉시 CPR이 필요합니다 (−2)'],
    ['cause', '원인 약 계속 투여', '원인 약을 계속 투여한다 — 즉시 중단해야 합니다 (−2)']
  ];
  /* 소생 중단·마무리 — STEP 10 분기 (bls-dnr-family) */
  var POST_OPTS_TERM = [
    ['termok', '문서·확인 후 중단·지지', 'DNR 문서·의료진 확인 후 소생술을 중단하고 기록·보호자 지지·장비 정리를 한다'],
    ['never', '가족 요청만으로 중단', '가족이 요청하면 문서·의료진 확인 없이 바로 중단한다 — 문서·의료진 확인 필요 (−2)'],
    ['alone', '설명 없이 장비만 정리', '보호자에게 설명하지 않고 장비만 정리한다 — 보호자 지지·설명 필요 (−2)'],
    ['norecord', '기록 없이 장비 정리', '기록 없이 장비를 정리한다 — 기록이 필요합니다 (−2)']
  ];
  var RECORD_RESPS_ROSC = [
    '의식·호흡·맥박 회복(ROSC) 확인 — 담당 의료진에게 보고·인수인계함',
    '보호자에게 경과를 설명하고 안정을 취하도록 지지함',
    '마무리 손위생(6단계)을 시행하고 사용한 물품을 정리함',
    '이상 반응 관찰 중 — 활력징후·SpO₂ 재확인함'
  ];
  var RECORD_RESPS_TERM = [
    '소생술 중단 후 보호자에게 사정·경과를 설명하고 지지·애도 간호를 제공함',
    'DNR 문서·의료진 확인 후 소생을 중단하고 장비를 정리함',
    '마무리 손위생(6단계)을 시행하고 기록을 마침',
    '담당 의료진에게 사망 확인·기록·보고를 인계함'
  ];

  /* ── v2.60.1 직접 조작형 좌표(POS) ──────────────────────────────────────
     화면 좌표는 모두 무대(990×605) 기준 0~1 비율. 카드(.tcpr-icard)가 왼쪽 30%를 차지하므로
     모든 부유 요소(핫스팟·드래그 아이템)는 x ≥ 0.42에 둔다.
     핫스팟 박스는 가로 0.10·세로 0.164 비율이므로 중심 간격 ≥ 0.14(가로)·0.20(세로).
     분기 선택지 evA~evD 는 2×2 (0.42/0.64 × 0.56/0.89). */
  var POS = {
    /* 2/11 check — tcpr_team */
    ckResp: { x: 0.44, y: 0.10 }, ckCode: { x: 0.58, y: 0.10 }, ckDefib: { x: 0.72, y: 0.10 }, ckTrap: { x: 0.86, y: 0.10 },
    bkItem: { x: 0.90, y: 0.28 }, bkZone: { x: 0.46, y: 0.36, rx: 0.08, ry: 0.085 },
    /* 3/11 team — tcpr_team */
    tComp: { x: 0.44, y: 0.10 }, tAir: { x: 0.58, y: 0.10 }, tDefib: { x: 0.72, y: 0.10 }, tRec: { x: 0.86, y: 0.10 },
    tDrug: { x: 0.44, y: 0.36 }, tTrap: { x: 0.58, y: 0.36 }, tTrap2: { x: 0.72, y: 0.36 },
    /* 4/11 compress — tcpr_team */
    cPos: { x: 0.43, y: 0.665 }, cTrap: { x: 0.86, y: 0.30 },   /* v2.60.1 — 양유두 사이 흉골 하반부(압박자 손바닥 뒤꿈치 아래)로 이동 */
    cRecoil: { x: 0.58, y: 0.30 }, cRotate: { x: 0.72, y: 0.30 },
    /* 5/11 vent — tcpr_team */
    vTilt: { x: 0.42, y: 0.10 }, vBvm: { x: 0.60, y: 0.10 },
    v302: { x: 0.44, y: 0.10 }, v152: { x: 0.58, y: 0.10 }, vHyper: { x: 0.72, y: 0.10 }, vAdv: { x: 0.86, y: 0.10 },
    opaItem: { x: 0.90, y: 0.30 }, mouthZone: { x: 0.55, y: 0.60, rx: 0.065, ry: 0.07 },
    /* 6/11 pads — tcpr_shock */
    padAItem: { x: 0.90, y: 0.22 }, padAZone: { x: 0.43, y: 0.50, rx: 0.055, ry: 0.06 },
    padBItem: { x: 0.90, y: 0.32 }, padBZone: { x: 0.50, y: 0.65, rx: 0.055, ry: 0.06 },
    pDry: { x: 0.44, y: 0.10 }, pPatch: { x: 0.58, y: 0.10 }, pPace: { x: 0.72, y: 0.10 }, pConn: { x: 0.86, y: 0.10 },
    pTrap: { x: 0.86, y: 0.86 }, dryZone: { x: 0.45, y: 0.56, rx: 0.08, ry: 0.075 },
    /* 7/11 rhythm — tcpr_rhythm */
    rTrap: { x: 0.44, y: 0.30 },
    rVf: { x: 0.44, y: 0.10 }, rPvt: { x: 0.58, y: 0.10 }, rAs: { x: 0.72, y: 0.10 }, rPea: { x: 0.86, y: 0.10 },
    rShock: { x: 0.44, y: 0.10 }, rNoShock: { x: 0.58, y: 0.10 },
    /* 8/11 shock — tcpr_shock */
    sOxy: { x: 0.44, y: 0.10 }, sClear: { x: 0.44, y: 0.10 }, sFire: { x: 0.44, y: 0.10 }, sTrap: { x: 0.72, y: 0.30 },
    /* 9/11 after — tcpr_team */
    aImmediate: { x: 0.44, y: 0.10 }, aCycle: { x: 0.58, y: 0.10 }, aQuality: { x: 0.72, y: 0.10 }, aCause: { x: 0.86, y: 0.10 },
    epiItem: { x: 0.90, y: 0.30 }, epiZone: { x: 0.62, y: 0.36, rx: 0.08, ry: 0.09 }, aTrap: { x: 0.44, y: 0.36 },
    opaMark: { x: 0.44, y: 0.36 }, padAMark: { x: 0.42, y: 0.36 }, padBMark: { x: 0.58, y: 0.36 },
    /* 10/11 post — tcpr_shock */
    poAirway: { x: 0.44, y: 0.10 }, poVitals: { x: 0.58, y: 0.10 }, poEcg: { x: 0.72, y: 0.10 }, poTemp: { x: 0.86, y: 0.10 },
    poReport: { x: 0.44, y: 0.36 }, poTrap: { x: 0.58, y: 0.36 },
    ptDoc: { x: 0.44, y: 0.10 }, ptFamily: { x: 0.58, y: 0.10 }, ptCare: { x: 0.72, y: 0.10 }, ptReport: { x: 0.86, y: 0.10 },
    ptRecord: { x: 0.44, y: 0.36 }, ptTrap: { x: 0.58, y: 0.36 },
    /* 분기 선택지 2×2 */
    evA: { x: 0.42, y: 0.56 }, evB: { x: 0.64, y: 0.56 }, evC: { x: 0.42, y: 0.89 }, evD: { x: 0.64, y: 0.89 }
  };

  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'defib': return '<svg viewBox="0 0 48 48"><rect x="7" y="12" width="34" height="24" rx="5" ' + f('#ffffff') + o + '/><rect x="11" y="16" width="16" height="11" rx="2" ' + f('#d8f1e4') + o + '/><path d="M13 22 l3 -2 l2 3 l3 -4 l3 3" fill="none" stroke="#2f7f5f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="34" cy="20" r="2.6" ' + f('#ffd7dd') + o + '/><path d="M31 28 h6 M31 32 h4" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/><path d="M20 8 h8" stroke="' + OUT + '" stroke-width="2.8" stroke-linecap="round"/></svg>';
      case 'pads': return '<svg viewBox="0 0 48 48"><rect x="7" y="10" width="15" height="18" rx="3" ' + f('#ffffff') + o + '/><rect x="26" y="20" width="15" height="18" rx="3" ' + f('#ffffff') + o + '/><path d="M14.5 15 v8 M10.5 19 h8 M33.5 25 v8 M29.5 29 h8" stroke="#2f7f5f" stroke-width="2.4" stroke-linecap="round"/><path d="M22 28 c4 1 6 4 6 8 M7 30 c2 4 6 6 10 7" fill="none" ' + o + '/></svg>';
      case 'bvm': return '<svg viewBox="0 0 48 48"><ellipse cx="18" cy="24" rx="11" ry="9" ' + f('#dff2fb') + o + '/><path d="M29 24 h5 l3 -4 v8 l-3 -4" fill="none" ' + o + '/><path d="M36 24 c3 0 5 2 5 5 v3" fill="none" ' + o + '/><mask x="9" y="18" width="18" height="12" fill="#fff"/><circle cx="15" cy="24" r="2.2" ' + f('#ffffff') + o + '/><path d="M8 24 h20" stroke="#7fa3c2" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'oxyline': return '<svg viewBox="0 0 48 48"><rect x="14" y="8" width="20" height="32" rx="7" ' + f('#e6f6fb') + o + '/><rect x="19" y="14" width="10" height="14" rx="2" ' + f('#ffffff') + o + '/><path d="M24 8 v6 M29 20 c6 2 8 6 7 12" fill="none" ' + o + '/><circle cx="35" cy="35" r="3" ' + f('#9fd0f5') + o + '/></svg>';
      case 'backboard': return '<svg viewBox="0 0 48 48"><rect x="8" y="14" width="32" height="20" rx="4" ' + f('#fbe7a8') + o + '/><path d="M13 22 h22 M13 27 h22" stroke="#d6b85a" stroke-width="2.2" stroke-linecap="round"/><circle cx="14" cy="19" r="1.8" ' + f('#ffffff') + '/><circle cx="34" cy="19" r="1.8" ' + f('#ffffff') + '/><circle cx="24" cy="24" r="2.2" ' + f('#ffffff') + o + '/></svg>';
      case 'crashcart': return '<svg viewBox="0 0 48 48"><rect x="10" y="10" width="28" height="28" rx="4" ' + f('#ffd9d9') + o + '/><path d="M10 18 h28 M10 26 h28" stroke="' + OUT + '" stroke-width="2.2" stroke-linecap="round"/><path d="M16 22 h5 M27 22 h5 M16 30 h5 M27 30 h5" stroke="#c96b6b" stroke-width="2.2" stroke-linecap="round"/><circle cx="15" cy="40" r="2.4" ' + f('#ffffff') + o + '/><circle cx="33" cy="40" r="2.4" ' + f('#ffffff') + o + '/></svg>';
      case 'opa': return '<svg viewBox="0 0 48 48"><path d="M12 30 c0 -10 6 -16 12 -16 s12 6 12 16 c0 4 -3 6 -6 6 h-12 c-3 0 -6 -2 -6 -6 z" ' + f('#ffffff') + o + '/><rect x="19" y="18" width="10" height="14" rx="5" ' + f('#e6f6fb') + o + '/><path d="M36 18 c4 2 6 5 6 9" fill="none" ' + o + '/></svg>';
      case 'suction': return '<svg viewBox="0 0 48 48"><rect x="10" y="18" width="22" height="20" rx="4" ' + f('#eef5fb') + o + '/><rect x="15" y="23" width="12" height="8" rx="2" ' + f('#cfe9fb') + o + '/><path d="M32 22 c6 -2 8 -6 8 -10 M21 18 v-5 h8 v5" fill="none" ' + o + '/><circle cx="40" cy="10" r="3" ' + f('#9fd0f5') + o + '/></svg>';
      case 'timer': return '<svg viewBox="0 0 48 48"><circle cx="24" cy="26" r="14" ' + f('#ffffff') + o + '/><path d="M24 26 v-8 M24 26 l6 4" stroke="#d8435f" stroke-width="2.8" stroke-linecap="round"/><path d="M20 8 h8 M24 8 v4 M36 14 l3 -3" stroke="' + OUT + '" stroke-width="2.8" stroke-linecap="round"/></svg>';
      case 'gloves': return '<svg viewBox="0 0 48 48"><path d="M14 42 v-14 l-3 -8 c-1 -3 2 -4 3 -2 l4 6 v-14 c0 -3 4 -3 4 0 v10 c0 -3 4 -3 4 0 v1 c0 -3 4 -3 4 0 v2 c0 -2 4 -2 4 1 v8 c0 6 -4 10 -8 10 z" ' + f('#9fd0f5') + o + '/></svg>';
      case 'sanitizer': return '<svg viewBox="0 0 48 48"><rect x="17" y="19" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="24" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 19 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="14" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="16" y="18" width="16" height="23" rx="4" ' + f('#ffffff') + o + '/><path d="M24 18 v-6 h8 v4" fill="none" ' + o + '/><circle cx="33" cy="12" r="2.6" ' + f('#9fd0f5') + o + '/><rect x="20" y="25" width="8" height="8" rx="1.5" ' + f('#dceefc') + o + '/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'deadmonitor': return '<svg viewBox="0 0 48 48"><rect x="7" y="12" width="34" height="24" rx="5" ' + f('#e7e2e2') + o + '/><rect x="11" y="16" width="16" height="11" rx="2" ' + f('#c9c4c4') + o + '/><path d="M31 22 l6 0 M31 26 l6 0" stroke="#9a9494" stroke-width="2" stroke-linecap="round"/><path d="M8 8 L40 40" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'nobackboard': return '<svg viewBox="0 0 48 48"><rect x="8" y="14" width="32" height="20" rx="4" ' + f('#f1e4c4') + o + '/><path d="M14 20 c2 4 6 4 8 0 M26 24 c2 4 6 4 8 0" fill="none" stroke="#c9a85a" stroke-width="2" stroke-linecap="round"/><path d="M8 8 L40 40" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'noo2': return '<svg viewBox="0 0 48 48"><rect x="14" y="8" width="20" height="32" rx="7" ' + f('#e6f6fb') + o + '/><path d="M24 14 v18" stroke="#7fb4e8" stroke-width="2.6" stroke-linecap="round"/><path d="M29 24 c5 2 7 5 6 10" fill="none" ' + o + '/><path d="M8 8 L40 40" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'epi': return '<svg viewBox="0 0 48 48"><rect x="16" y="6" width="16" height="10" rx="3" ' + f('#ffffff') + o + '/><rect x="13" y="16" width="22" height="22" rx="4" ' + f('#eaf6ff') + o + '/><rect x="18" y="21" width="12" height="7" rx="2" ' + f('#ffd7dd') + o + '/><path d="M24 31 v5 M21.5 33.5 h5" stroke="#2f7f5f" stroke-width="2.4" stroke-linecap="round"/><path d="M24 16 v-6" stroke="' + OUT + '" stroke-width="2.6" stroke-linecap="round"/></svg>';
      case 'spark': return '<svg viewBox="0 0 48 48"><path d="M27 6 L13 27 H22 L19 42 L36 20 H26 Z" ' + f('#ffe58a') + o + '/></svg>';
      case 'cardiac': return '<svg viewBox="0 0 48 48"><path d="M24 40 C10 30 5 22 5 16 C5 10 10 7 15 7 C19 7 22 9 24 12 C26 9 29 7 33 7 C38 7 43 10 43 16 C43 22 38 30 24 40 Z" ' + f('#ffd7dd') + o + '/><path d="M10 21 H17 L20 15 L24 27 L27 21 H38" fill="none" stroke="#c43c57" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    var n = String(name || '');
    if (/방전|배터리/.test(n)) return 'deadmonitor';
    if (/백보드 누락/.test(n)) return 'nobackboard';
    if (/산소 미연결/.test(n)) return 'noo2';
    if (/제세동 패드|패드/.test(n)) return 'pads';
    if (/제세동기|모니터/.test(n)) return 'defib';
    if (/BVM|백밸브/.test(n)) return 'bvm';
    if (/산소/.test(n)) return 'oxyline';
    if (/백보드/.test(n)) return 'backboard';
    if (/응급카트/.test(n)) return 'crashcart';
    if (/기도유지기|OPA/.test(n)) return 'opa';
    if (/흡인/.test(n)) return 'suction';
    if (/스톱워치|타이머/.test(n)) return 'timer';
    if (/장갑/.test(n)) return 'gloves';
    if (/손소독/.test(n)) return 'sanitizer';
    if (/기록지/.test(n)) return 'record';
    return 'box';
  }
  
  function dragIcon(k) {
    if (k === 'backboard') return 'backboard';
    if (k === 'opa') return 'opa';
    if (k === 'padA' || k === 'padB') return 'pads';
    if (k === 'epi') return 'epi';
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
    var p = { name: '김OO', sex: '남', age: 67, regNo: '20261225', birth: '1959-04-12', room: '내과 병동', dx: '심정지 — BLS·제세동기 적용', cc: '……(의식 없음, 호흡 없음, 맥박 없음)' };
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
    if (!ord) ord = '심정지 — 기본 심폐소생술(BLS)과 제세동기(AED) 적용 처방. 즉시 고품질 CPR·리듬 확인·제세동을 시행하세요.';
    return ord;
  }
  function hhmmNow() { var d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function sexTxt() { return S && S.patient && S.patient.sex === '여' ? '여' : '남'; }
  function rhythmName() {
    var r = S && S.rhythm;
    if (r === 'vf') return '심실세동(VF)';
    if (r === 'pvt') return '무맥성 심실빈맥(pVT)';
    if (r === 'as') return '무수축(Asystole)';
    return '무맥성 전기활동(PEA)';
  }
  function rhythmShort() {
    var r = S && S.rhythm;
    if (r === 'vf') return 'VF';
    if (r === 'pvt') return '무맥성 VT';
    if (r === 'as') return 'Asystole';
    return 'PEA';
  }
  function rhythmDesc() {
    if (!S) return '';
    return rhythmName() + ' — ' + (S.shockable ? '충격 가능 리듬(VF/무맥성 VT): 즉시 제세동' : '충격 불가 리듬(Asystole/PEA): 즉시 압박 재개·에피네프린');
  }
  function cprLabel() { return rhythmShort() + ' · ' + (S.shockable ? '충격 가능' : '충격 불가') + ' · ' + S.patient.age + '세'; }
  function buildItems() {
    var list = [];
    PREP_REQ.forEach(function (n, k) { list.push({ i: list.length, name: n, short: PREP_SHORT[k] || n, ok: true, icon: kindOf(n), grp: 'req', err: '' }); });
    PREP_TRAPS.forEach(function (x, k) { list.push({ i: list.length, name: x[0], short: PREP_TRAP_SHORT[k] || x[0], ok: false, icon: kindOf(x[0]), grp: 'trap', err: x[1] }); });
    return list;
  }
  function nine(x) { return [x, x, x, x, x, x, x, x, x]; }
  function newHyg() { return { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] }; }
  function newHygList() { return { main: newHyg(), mid: newHyg(), fin: newHyg() }; }
  /* v2.60.1 — 직접 조작형 단계 상태 */
  function newCheck() { return { response: false, pulseHold: 0, pulse: false, codeblue: false, defib: false, board: false, trap: false, ev: '', evOk: false }; }
  function newTeam() { return { roles: { comp: false, air: false, defib: false, rec: false, drug: false }, loopHold: 0, loop: false, trap: false, trap2: false, ev: '', evOk: false }; }
  function newCompress() { return { sub: 'pos', pos: false, depthVal: 35, depthSet: false, depthOk: false, rateVal: 80, rateSet: false, rateOk: false, hold: 0, holdDone: false, recoil: false, rotate: false, trap: false, ev: '', evOk: false }; }
  function newVent() { return { sub: 'opa', opa: false, tilt: false, bvm: false, ratio: '', ratioOk: false, hold: 0, breath: false, trapHyper: false, trapAdv: false, ev: '', evOk: false }; }
  function newPads() { return { sub: 'padA', padA: false, padB: false, dry: false, scrub: 0, patch: false, pace: false, conn: false, trap: false, ev: '', evOk: false }; }
  function newRhythm() { return { sub: 'pause', pauseHold: 0, pause: false, wave: '', waveOk: false, cls: '', clsOk: false, trap: false }; }
  function newShock() { return { sub: 'oxy', oxy: false, energyVal: 150, energySet: false, energyOk: false, chargeHold: 0, charged: false, clear: false, fired: false, trap: false, ev: '', evOk: false }; }
  function newAfter() { return { immediate: false, cycle: false, quality: false, cause: false, epi: false, trap: false, ev: '', evOk: false }; }
  function newPost() { return { airway: false, vitals: false, ecg: false, temp: false, report: false, spo2Val: 90, spo2Set: false, spo2Ok: false, doc: false, fam: false, gear: false, rep: false, rec: false, trap: false, ev: '', evOk: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }

  /* ── 목표값 판정 ── */
  function depthRange() { return S && S.peds ? [45, 55] : [50, 60]; }
  function depthOkOf(v) { var r = depthRange(); return v >= r[0] && v <= r[1]; }
  function rateOkOf(v) { return v >= 100 && v <= 120; }
  function energyOkOf(v) { return Math.abs(Number(v) - EN_TGT) <= EN_TOL; }
  function spo2OkOf(v) { return v >= 92 && v <= 98; }

  /* ── STEP 2 분기: DNR·가족 요청 ── */
  function checkEvType() { if (!S) return ''; if (S.dnr) return 'dnr'; return ''; }
  function checkEvOpts() { return checkEvType() === 'dnr' ? DNR_OPTS : []; }
  function checkEvGood() { return 'dnrok'; }
  function checkEvRevealed() { return !!(S && checkEvType() && S.check.response && S.check.pulse && S.check.codeblue && S.check.defib && S.check.board); }
  function checkEvTitle() {
    if (checkEvType() === 'dnr') return '가족: “연명치료 안 하기로 했어요” — 사전연명의료의향서(DNR) 문서·의료진 확인이 필요합니다!';
    return '';
  }
  /* ── STEP 3 분기: 보호자 동반 소아 ── */
  function teamEvType() { if (!S) return ''; if (S.bystander) return 'bystander'; return ''; }
  function teamEvOpts() { return teamEvType() === 'bystander' ? BYSTANDER_OPTS : []; }
  function teamEvGood() { return 'bystandok'; }
  function teamRolesAll() { var r = S && S.team && S.team.roles; return !!(r && r.comp && r.air && r.defib && r.rec && r.drug); }
  function teamEvRevealed() { return !!(S && teamEvType() && teamRolesAll() && S.team.loop); }
  function teamEvTitle() {
    if (teamEvType() === 'bystander') return '보호자: “우리 아이 살려 주세요!” — 보호자가 아이를 안으려 합니다!';
    return '';
  }
  /* ── STEP 4 분기: 임신 후기 / 소아 / 저체온 / 익수 ── */
  function compEvType() {
    if (!S) return '';
    if (S.pregnant) return 'pregnant';
    if (S.peds) return 'peds';
    if (S.hypothermia) return 'hypothermia';
    if (S.drowning) return 'drowning';
    return '';
  }
  function compEvOpts() {
    var k = compEvType();
    if (k === 'pregnant') return PREGNANT_OPTS;
    if (k === 'peds') return PEDS_OPTS;
    if (k === 'hypothermia') return HYPO_OPTS;
    if (k === 'drowning') return DROWN_OPTS;
    return [];
  }
  function compEvGood() {
    var k = compEvType();
    if (k === 'pregnant') return 'pregok';
    if (k === 'peds') return 'pedsok';
    if (k === 'hypothermia') return 'hypook';
    return 'drownok';
  }
  function compCoreDone() { var c = S && S.compress; return !!(c && c.pos && c.depthOk && c.rateOk && c.holdDone && c.recoil && c.rotate); }
  function compEvRevealed() { return !!(S && compEvType() && compCoreDone()); }
  function compEvTitle() {
    var k = compEvType();
    if (k === 'pregnant') return '임신 34주 산모입니다 — 가슴압박을 유지하며 자궁좌측이동·응급팀/산부인과 호출이 필요합니다!';
    if (k === 'peds') return '학령기 소아 심정지입니다 — 소아 가슴압박 깊이(약 5cm·흉곽 1/3)와 2인 구조자 15:2가 필요합니다!';
    if (k === 'hypothermia') return '한파에 쓰러져 체온 ' + Number(S.temp).toFixed(1) + '℃·피부가 차갑고 반응·호흡이 없습니다 — 저체온 심정지입니다!';
    if (k === 'drowning') return '물에서 구조된 환자로 옷이 젖어 있고 체온 ' + Number(S.temp).toFixed(1) + '℃입니다 — 익수 후 심정지입니다!';
    return '';
  }
  /* ── STEP 5 분기: 약물 과다복용 ── */
  function ventEvType() { if (!S) return ''; if (S.overdose) return 'overdose'; return ''; }
  function ventEvOpts() { return ventEvType() === 'overdose' ? OVERDOSE_OPTS : []; }
  function ventEvGood() { return 'overdoseok'; }
  function ventCoreDone() { var v = S && S.vent; return !!(v && v.opa && v.tilt && v.bvm && v.ratioOk && v.breath); }
  function ventEvRevealed() { return !!(S && ventEvType() && ventCoreDone()); }
  function ventEvTitle() {
    if (ventEvType() === 'overdose') return '입가에 약 조각과 거품이 보입니다 — 약물 과다복용 의심, 기도 폐색·흡인을 예방해야 합니다!';
    return '';
  }
  function ventRatioGood() { return S && S.peds ? '152' : '302'; }
  /* ── STEP 6 분기: 영구 페이스메이커 / 젖은 가슴 / 니트로 패치 ── */
  function padsEvType() {
    if (!S) return '';
    if (S.pacemaker) return 'pacemaker';
    if (S.wetChest) return 'wet';
    if (S.nitroPatch) return 'nitro';
    return '';
  }
  function padsEvOpts() {
    var k = padsEvType();
    if (k === 'pacemaker') return PACE_OPTS;
    if (k === 'wet') return WET_OPTS;
    if (k === 'nitro') return NITRO_OPTS;
    return [];
  }
  function padsEvGood() {
    var k = padsEvType();
    if (k === 'pacemaker') return 'pacemakerok';
    if (k === 'wet') return 'wetok';
    return 'nitrook';
  }
  function padsCoreDone() { var p = S && S.pads; return !!(p && p.padA && p.padB && p.dry && p.patch && p.pace && p.conn); }
  function padsEvRevealed() { return !!(S && padsEvType() && padsCoreDone()); }
  function padsEvTitle() {
    var k = padsEvType();
    if (k === 'pacemaker') return '좌상흉부 흉벽에 영구 페이스메이커 삽입 흉터가 있습니다 — 패드 위치를 조정해야 합니다!';
    if (k === 'wet') return '가슴이 젖어 있습니다(익수) — 물기를 닦기 전에는 패드가 밀착되지 않습니다!';
    if (k === 'nitro') return '우측 쇄골하에 니트로글리세린 패치가 붙어 있습니다 — 패치를 제거해야 합니다!';
    return '';
  }
  /* ── STEP 7 리듬 ── */
  function rhythmGoodKey() { return (S && S.rhythm) || 'vf'; }
  /* ── STEP 8 분기: 충격 불가 리듬 ── */
  function shockEvType() { if (!S) return ''; return S.shockable ? '' : 'noshock'; }
  function shockEvOpts() { return shockEvType() === 'noshock' ? NOSHOCK_OPTS : []; }
  function shockEvGood() { return 'noshockok'; }
  function shockEvTitle() {
    if (shockEvType() === 'noshock') return rhythmName() + ' — 충격 불가 리듬입니다! 충격하지 말고 즉시 가슴압박을 재개하세요!';
    return '';
  }
  /* ── STEP 9 분기: EtCO₂ 질 평가 / 아나필락시스 ── */
  function afterEvType() {
    if (!S) return '';
    if (S.etco2) return 'etco2';
    if (S.anaphylaxis) return 'anaphylaxis';
    return '';
  }
  function afterEvOpts() {
    var k = afterEvType();
    if (k === 'etco2') return ETCO2_OPTS;
    if (k === 'anaphylaxis') return ANAPH_OPTS;
    return [];
  }
  function afterEvGood() { return afterEvType() === 'etco2' ? 'etco2ok' : 'anaphok'; }
  function afterCoreDone() { var a = S && S.after; return !!(a && a.immediate && a.cycle && a.quality && a.cause && a.epi); }
  function afterEvRevealed() { return !!(S && afterEvType() && afterCoreDone()); }
  function afterEvTitle() {
    var k = afterEvType();
    if (k === 'etco2') return 'EtCO₂가 ' + S.etco2v + 'mmHg로 낮게 지속됩니다 — 압박 질·깊이·속도·환기·기도 위치를 점검하세요!';
    if (k === 'anaphylaxis') return '주사 후 두드러기·호흡곤란 뒤 의식 소실 — 아나필락시스 심정지입니다! 에피네프린 IM·산소·수액 처방 준비가 필요합니다!';
    return '';
  }
  /* ── STEP 10 분기: 소생 중단·마무리 ── */
  function postEvType() { if (!S) return ''; return S.rosc ? 'rosc' : 'term'; }
  function postEvOpts() { return postEvType() === 'term' ? POST_OPTS_TERM : []; }
  function postEvGood() { return 'termok'; }
  function termCoreDone() { var p = S && S.post; return !!(p && p.doc && p.fam && p.gear && p.rep && p.rec); }
  function postEvRevealed() { return !!(S && postEvType() === 'term' && termCoreDone()); }
  function postEvTitle() {
    if (postEvType() === 'term') return 'DNR 문서·의료진 확인이 완료되었습니다 — 소생술을 중단하고 기록·보호자 지지·장비 정리가 필요합니다.';
    return '';
  }

  /* ── 단계 준비 완료 판정 ── */
  function checkReady() {
    var c = S.check;
    if (S.hygList.main.count < 1) return false;
    if (!(c.response && c.pulse && c.codeblue && c.defib && c.board)) return false;
    if (checkEvType() && !c.evOk) return false;
    return true;
  }
  function teamReady() {
    var t = S.team;
    if (!teamRolesAll() || !t.loop) return false;
    if (teamEvType() && !t.evOk) return false;
    return true;
  }
  function compressReady() {
    var c = S.compress;
    if (!compCoreDone()) return false;
    if (compEvType() && !c.evOk) return false;
    return true;
  }
  function ventReady() {
    var v = S.vent;
    if (!ventCoreDone()) return false;
    if (ventEvType() && !v.evOk) return false;
    return true;
  }
  function padsReady() {
    var p = S.pads;
    if (!padsCoreDone()) return false;
    if (padsEvType() && !p.evOk) return false;
    return true;
  }
  function rhythmReady() { var r = S.rhythmSt; return !!(r.pause && r.waveOk && r.clsOk); }
  function shockReady() {
    var s = S.shock;
    if (!S.shockable) return !!s.evOk;
    return !!(s.oxy && s.energyOk && s.charged && s.clear && s.fired);
  }
  function afterReady() {
    var a = S.after;
    if (!afterCoreDone()) return false;
    if (afterEvType() && !a.evOk) return false;
    return true;
  }
  function postReady() {
    var p = S.post;
    if (S.hygList.fin.count < 1) return false;
    if (S.rosc) return !!(p.airway && p.vitals && p.ecg && p.temp && p.report && p.spo2Ok);
    return !!(termCoreDone() && p.evOk);
  }

  function recordChecks() {
    var c1 = '발견 시각·호출 시각·압박 시작 시각을 기록했다';
    var c2 = '어깨를 두드려 반응을 확인하고 경동맥 맥박과 호흡을 동시에 10초 이내로 확인한 뒤 코드블루(응급팀)를 호출하고 수동 제세동기·응급카트를 요청했다';
    var c3 = '팀 역할(압박자·기도/환기·제세동기/리듬 분석·기록자·약물/IV 담당)을 배분하고 지명·복창(폐쇄루프)으로 확인했다';
    var c4 = '고품질 가슴압박(흉골 하반부·5~6cm·100~120회/분·완전 이완·중단 <10초)과 2분(5주기)마다 압박자 교대를 시행했다';
    var c5 = '기도 확보(OPA·머리 젖히기·턱 들기)와 BVM 환기(30:2, 소아 2인 15:2 / 전문기도기 후 6초마다 1회·과환기 금지)를 시행했다';
    var c6 = '수동 제세동기 패드를 우측 쇄골하·좌측 전겨드랑이선에 부착하고 가슴 물기 제거·니트로 패치 제거·페이스메이커 회피를 확인했다';
    var c7 = '리듬 분석(압박 10초 이내 일시 중단)으로 ' + rhythmName() + ' 리듬을 판독하고 ' + (S.shockable ? '충격 가능 리듬으로 분류해 기록했다' : '충격 불가 리듬으로 분류해 기록했다');
    var c8 = S.shockable ? '안전 확인(Clear!·산소 분리) 후 이상성 120~200J(단상성 360J)로 제세동하고 즉시 가슴압박을 재개했다' : '충격 불가 리듬으로 즉시 가슴압박을 재개하고 2분마다 리듬 재분석·에피네프린 3~5분마다 투여를 시행했다';
    var c9 = S.rosc ? 'ROSC를 판정하고 소생 후 간호(기도·산소 SpO₂ 92~98%·저혈압·12유도 ECG·체온관리·보고)와 마무리 손위생(6단계)을 시행했다' : 'DNR 문서·의료진 확인 후 소생을 중단하고 기록·보호자 지지·장비 정리·마무리 손위생(6단계)을 시행했다';
    return [c1, c2, c3, c4, c5, c6, c7, c8, c9];
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '김OO(남/67). 내과 병동 · “……(의식 없음, 호흡 없음, 맥박 없음)”이라고 함. 처방: 심정지 — 기본 심폐소생술(BLS)과 제세동기(AED) 적용 처방. 즉시 고품질 CPR·리듬 확인·제세동을 시행하세요.';
    var pt = parsePatient(rxText, boot);
    var caseId = '';
    try { caseId = String((boot && boot.osceCase && boot.osceCase.id) || '').split('|')[0]; } catch (e) {}
    var emr = (boot && boot.osceCase && boot.osceCase.emr) || null;
    var cs = CASE_MAP[caseId] || PRACTICE_CASE;
    var st = {
      id: 29, name: '29 BLS·제세동기 심화(팀 CPR)', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 900, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }), stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; }),
      patient: pt, rxText: rxText, emr: emr, caseId: caseId, caseNote: cs.note,
      rhythm: cs.rhythm || 'vf', temp: cs.temp != null ? cs.temp : 36.5, bp: cs.bp || '88/54', rosc: cs.rosc !== false,
      nitroPatch: !!cs.nitroPatch, pacemaker: !!cs.pacemaker, wetChest: !!cs.wetChest, peds: !!cs.peds, bystander: !!cs.bystander,
      pregnant: !!cs.pregnant, overdose: !!cs.overdose, hypothermia: !!cs.hypothermia, drowning: !!cs.drowning,
      anaphylaxis: !!cs.anaphylaxis, dnr: !!cs.dnr, etco2: !!cs.etco2,
      etco2v: cs.etco2 ? 8 : 34,
      shockable: (cs.rhythm === 'vf' || cs.rhythm === 'pvt'),
      times: { start: hhmmNow(), call: '', comp: '', shock: '', epi: '', rosc: '' },
      items: buildItems(), prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false, aborted: '',
      hygList: newHygList(),
      check: newCheck(), team: newTeam(), compress: newCompress(), vent: newVent(), pads: newPads(), rhythmSt: newRhythm(),
      shock: newShock(), after: newAfter(), post: newPost(), record: newRecord(),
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
    var d = document.createElement('div'); d.className = 'tcpr-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.tcpr-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     v2.60.1 직접 조작 공통 헬퍼 (핫스팟 · 드롭존 · 드래그 아이템 · 슬라이더 · 문지름/홀드)
     ═══════════════════════════════════════════════════════════════ */
  function dhot(act, k, x, y, inner, cls, aria, hold) {
    var c2 = (cls || '') + (y > 0.68 ? ' lbl-top' : '');
    return '<button type="button" class="tcpr-dhot ' + c2 + '" data-act="' + act + '"' + (k ? ' data-k="' + k + '"' : '') + (hold ? ' data-hold="' + hold + '"' : '') + ' style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;"' + (aria ? ' aria-label="' + esc(aria) + '"' : '') + '>' + inner + '</button>';
  }
  function dzone(x, y, rx, ry, label, cls) {
    return '<div class="tcpr-dzone ' + (cls || '') + '" style="left:' + ((x - rx) * 100).toFixed(2) + '%;top:' + ((y - ry) * 100).toFixed(2) + '%;width:' + (rx * 200).toFixed(2) + '%;height:' + (ry * 200).toFixed(2) + '%;">' + (label ? '<span>' + label + '</span>' : '') + '</div>';
  }
  function ditem(attr, key, x, y, inner, lb, cls) {
    return '<button type="button" class="tcpr-ditem ' + (cls || '') + '" ' + attr + '="' + esc(key) + '" style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;">' +
      '<span class="di-ic">' + inner + '</span>' + (lb ? '<span class="di-lb">' + esc(lb) + '</span>' : '') + '</button>';
  }
  function dscrub(id, x, y, rx, ry, inner, cls) {
    return '<div class="tcpr-scrubzone ' + (cls || '') + '" id="tcpr-scrub-' + id + '" data-scrub="' + id + '" style="left:' + ((x - rx) * 100).toFixed(2) + '%;top:' + ((y - ry) * 100).toFixed(2) + '%;width:' + (rx * 200).toFixed(2) + '%;height:' + (ry * 200).toFixed(2) + '%;">' + (inner || '') + '</div>';
  }
  function inZone(x, y, z) { var dx = (x - z.x) / z.rx, dy = (y - z.y) / z.ry; return dx * dx + dy * dy <= 1.0; }
  function bubInner(icn, title, sub) { return '<span class="tcpr-bic">' + icn + '</span><span class="tcpr-blb"><b>' + title + '</b><small>' + sub + '</small></span>'; }
  function placedMark(x, y, kind) { return '<div class="tcpr-signmark" style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;"><span class="tcpr-sign-ic">' + ic(kind) + '</span></div>'; }
  function pctBar(prog, need) { return Math.round(clamp((prog || 0) / (need || 1), 0, 1) * 100) + '%'; }
  /* 카드 슬라이더 (가슴압박 깊이·속도 · 제세동 에너지 · SpO₂) */
  function sliderHTML(id, min, max, val, aria) {
    var pct = clamp((val - min) / (max - min), 0, 1) * 100;
    return '<div class="tcpr-vslider"><div class="tcpr-vtrack" id="tcpr-' + id + 'track"><div class="tcpr-vfill" id="tcpr-' + id + 'fill" style="width:' + pct.toFixed(1) + '%;"></div>' +
      '<button type="button" class="tcpr-vknob" id="tcpr-' + id + 'knob" data-sl="' + id + '" style="left:' + pct.toFixed(1) + '%;" aria-label="' + esc(aria || id) + '"></button></div></div>';
  }
  /* 홀드 버튼 (반응·맥박 확인 유지 · 복창 확인 · 가슴압박 리듬 · 1초 이상 호흡 · 충전 · 리듬 분석 일시 중단) */
  function holdBtnHTML(key, b, small, pct, idSuffix) {
    var suf = idSuffix || key;
    return '<button type="button" class="tcpr-holdbtn" data-hold="' + key + '" id="tcpr-hold-' + suf + '"><b>' + b + '</b><small>' + small + '</small><span class="hbar"><i id="tcpr-hold-' + suf + '-bar" style="width:' + Math.round(Math.max(0, Math.min(1, pct || 0)) * 100) + '%;"></i></span></button>';
  }
  /* 분기 선택지 핫스팟 4개 (evA~evD) */
  function evHotHTML(act, opts, good, cur, ok, posArr) {
    var h = '';
    opts.forEach(function (o, k) {
      var goodOne = o[0] === good, chosen = cur === o[0];
      var cls = 'tcpr-bub' + (goodOne ? '' : ' tcpr-bub-bad') + (chosen && ok ? ' on' : '') + (chosen && !ok ? ' bad' : '');
      h += dhot(act, o[0], posArr[k].x, posArr[k].y, bubInner(goodOne ? (ok ? '✓' : '💡') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
    });
    return h;
  }
  function evPos() { return [POS.evA, POS.evB, POS.evC, POS.evD]; }
  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (일러스트 — assets/tcpr/*.webp + assets/iv/cart_scene.webp)
     ═══════════════════════════════════════════════════════════════ */
  function tcprimg(href, x, y, w, h, fit) {
    return '<image href="assets/tcpr/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"' + (fit ? ' preserveAspectRatio="xMidYMid meet"' : ' preserveAspectRatio="none"') + '/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function tcprSceneImg(file) {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + tcprimg(file, 0, 0, 990, 605);
  }
  /* 리듬 분석 씬 — 모니터 왼쪽 화면에 현재 케이스 파형을 덧그림(충격 가능/불가 판독용) */
  function wavePoints(kind) {
    var pts = [], x0 = 100, x1 = 452, cy = 284, N = 184, k, x, y;
    for (k = 0; k <= N; k++) {
      x = x0 + (x1 - x0) * k / N;
      var ph = k / N;
      if (kind === 'vf') {
        y = cy + 58 * Math.sin(ph * Math.PI * 2 * 15) * (0.45 + 0.55 * Math.abs(Math.sin(ph * Math.PI * 2 * 3.3 + 0.6))) + 16 * Math.sin(ph * Math.PI * 2 * 31 + 1.1);
      } else if (kind === 'pvt') {
        y = cy + 78 * Math.sin(ph * Math.PI * 2 * 9.5);
      } else if (kind === 'as') {
        y = cy + 2.2 * Math.sin(ph * Math.PI * 2 * 11) + (k % 23 === 0 ? 3 : 0);
      } else {
        var beat = (ph * 3.2) % 1;
        if (beat < 0.06) y = cy - 10 * Math.sin(beat / 0.06 * Math.PI);
        else if (beat < 0.10) y = cy + 28 * Math.sin((beat - 0.06) / 0.04 * Math.PI);
        else if (beat < 0.16) y = cy - 70 * Math.sin((beat - 0.10) / 0.06 * Math.PI);
        else if (beat < 0.22) y = cy + 34 * Math.sin((beat - 0.16) / 0.06 * Math.PI);
        else if (beat < 0.36) y = cy - 18 * Math.sin((beat - 0.22) / 0.14 * Math.PI);
        else y = cy + 1.2 * Math.sin(ph * Math.PI * 2 * 40);
      }
      pts.push(x.toFixed(1) + ',' + y.toFixed(1));
    }
    return pts.join(' ');
  }
  function rhythmWaveSVG() {
    if (!S) return '';
    var col = S.rhythm === 'as' ? '#8fe3b4' : '#7dffb2';
    return '<g id="tcpr-rhythm-wave" pointer-events="none">' +
      '<rect x="82" y="140" width="386" height="278" rx="10" fill="#1c3546"/>' +
      '<rect x="82" y="140" width="386" height="278" rx="10" fill="none" stroke="#3f6a86" stroke-width="2"/>' +
      '<polyline fill="none" stroke="' + col + '" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round" points="' + wavePoints(S.rhythm) + '"/>' +
      '<text x="92" y="404" font-size="17" font-weight="800" fill="#ffd77a">' + esc(rhythmShort()) + '</text>' +
      '</g>';
  }
  function svgDefs() { return ''; }
  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }
  function suppliesScene() { return tcprSceneImg('tcpr_supplies.webp'); }
  function teamScene() { return tcprSceneImg('tcpr_team.webp'); }
  function rhythmScene() { return tcprSceneImg('tcpr_rhythm.webp') + rhythmWaveSVG(); }
  function shockScene() { return tcprSceneImg('tcpr_shock.webp'); }

  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    var HOME_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg>';
    var CHART_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg>';
    return '<div class="tcpr-root" id="tcpr-root">' +
      '<header class="tcpr-top">' +
        '<button type="button" class="tcpr-home" data-act="tcpr-home" aria-label="술기 목록으로">' + HOME_IC + '</button>' +
        '<div class="tcpr-ttl"><small>확장 임상 술기 29 · BLS·제세동기 심화(팀 CPR)</small><b>BLS·제세동기 심화(팀 CPR) · 2인 구조자 · 수동 제세동기 · 리듬 분석</b></div>' +
        '<div class="tcpr-hudsp"></div>' +
        '<div class="tcpr-hudright">' +
          '<button type="button" class="tcpr-pill" id="tcpr-hyg-soap" data-act="tcpr-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="tcpr-pill" id="tcpr-hyg-gel" data-act="tcpr-hyg" data-m="gel"><span class="ic">' + ic('sanitizer') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="tcpr-clock">⏱ <span id="tcpr-elapsed">00:00</span><em>/ 15:00</em></div>' +
          '<div class="tcpr-score" id="tcpr-score">100<small>점</small><em id="tcpr-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="tcpr-chartbtn" data-act="tcpr-emr" aria-label="EMR 전자 의무기록 열기">' + CHART_IC + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="tcpr-stepbar"><b id="tcpr-steplabel">1/11 물품 준비</b><button type="button" class="tcpr-rxchip" id="tcpr-rxchip" aria-label="현재 처방"></button><div class="tcpr-prog" id="tcpr-prog"></div></div>' +
      '<div class="tcpr-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="tcpr-inst-tx"></p><div class="tcpr-ctawrap" id="tcpr-cta"></div></div>' +
      '<div class="tcpr-body">' +
        '<main class="tcpr-stage" id="tcpr-stage">' +
          '<div class="tcpr-frame" id="tcpr-frame">' +
            '<svg class="tcpr-svg" id="tcpr-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="tcpr-ov" id="tcpr-ov"></div>' +
          '</div>' +
          '<div class="tcpr-toasts" id="tcpr-toasts"></div>' +
        '</main>' +
        '<aside class="tcpr-tray" id="tcpr-tray">' +
          '<div class="tcpr-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="tcpr-traytitle">필요한 물품</span></b><small id="tcpr-traysub">눌러서 선택하거나 무대로 끌어다 놓으세요</small></div>' +
          '<div class="tcpr-tray-list" id="tcpr-tray-list"></div>' +
          '<div class="tcpr-tray-ind" id="tcpr-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="tcpr-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--tcpr-vh', h + 'px');
      M.root.style.setProperty('--tcpr-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#tcpr-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#tcpr-elapsed'), score: host.querySelector('#tcpr-score'), delta: host.querySelector('#tcpr-delta'),
      hygSoap: host.querySelector('#tcpr-hyg-soap'), hygGel: host.querySelector('#tcpr-hyg-gel'),
      steplabel: host.querySelector('#tcpr-steplabel'), prog: host.querySelector('#tcpr-prog'), instTx: host.querySelector('#tcpr-inst-tx'),
      stage: host.querySelector('#tcpr-stage'), frame: host.querySelector('#tcpr-frame'), svg: host.querySelector('#tcpr-svg'), ov: host.querySelector('#tcpr-ov'),
      cta: host.querySelector('#tcpr-cta'), toasts: host.querySelector('#tcpr-toasts'), tray: host.querySelector('#tcpr-tray'), trayList: host.querySelector('#tcpr-tray-list'),
      trayInd: host.querySelector('#tcpr-tray-ind'), trayTitle: host.querySelector('#tcpr-traytitle'), traySub: host.querySelector('#tcpr-traysub'), fx: host.querySelector('#tcpr-fx'),
      rxchip: host.querySelector('#tcpr-rxchip')
    };
    if (isFloatingBarEnv()) M.root.classList.add('tcpr-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '29tcpr|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__TCPRSIM_SESSION && window.__TCPRSIM_SESSION.key === sessionKey && window.__TCPRSIM_SESSION.S && !window.__TCPRSIM_SESSION.S.done) {
      S = window.__TCPRSIM_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(29);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__TCPRSIM_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    try { ['tcpr_supplies.webp', 'tcpr_team.webp', 'tcpr_rhythm.webp', 'tcpr_shock.webp'].forEach(function (f) { var im = new Image(); im.src = 'assets/tcpr/' + f; }); } catch (ePre) {}
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-tcprsim', '1');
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
    document.documentElement.removeAttribute('data-tcprsim');
    M = null;
    if (!keepSession) { window.__TCPRSIM_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ tcprsimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__TCPRSIM_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-tcprsim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('tcpr-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    M.root.style.setProperty('--tcpr-fw', w + 'px');
    M.root.style.setProperty('--tcpr-fl', fl + 'px');
    M.root.style.setProperty('--tcpr-ft', ft + 'px');
    M.root.style.setProperty('--tcpr-fh', h + 'px');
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
    if (id === 'post') return S.hygList.fin.count > 0 ? '' : 'fin';
    return '';
  }
  function hygDoneAt() {
    var id = curStep().id;
    if (id === 'check') return S.hygList.main.count > 0;
    if (id === 'post') return S.hygList.fin.count > 0;
    return false;
  }
  function paintHud() {
    if (!M) return;
    var sc = M.refs.score;
    sc.className = 'tcpr-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="tcpr-delta"></em>';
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
    var rc = M.refs.rxchip || document.getElementById('tcpr-rxchip');
    if (rc && S) {
      rc.innerHTML = '처방 · <i class="tp tp-tab">응급</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
      rc.setAttribute('data-mode', 'tcpr');
    }
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') {
      var okN = S.items.filter(function (x) { return x.ok; }).length;
      return '처방을 확인하고 필요 물품 ' + okN + '개를 눌러 카트에 담으세요 — 방전된 제세동기·백보드 누락·산소 미연결은 함정 −2!';
    }
    if (step === 'check') {
      var c = S.check;
      if (S.hygList.main.count < 1) return '먼저 손위생을 수행하세요 — 상단 [물과 비누] 또는 [손소독제]를 누르고 파란 원 안을 6단계 문지르기.';
      if (!c.response) return '[반응 확인] 핫스팟을 눌러 어깨를 두드리고 “괜찮으세요?”라고 불러 반응을 확인하세요.';
      if (!c.pulse) return '카드의 [경동맥 맥박·호흡 동시 확인] 버튼을 1초 이상 꾹 눌러 10초 이내로 확인하세요 — 30초 넘기면 함정 −2!';
      if (!c.codeblue) return '[코드블루 호출] 핫스팟을 눌러 응급팀을 부르세요 — “코드블루! ○○병실 심정지!”.';
      if (!c.defib) return '[제세동기 요청] 핫스팟을 눌러 수동 제세동기와 응급카트를 즉시 요청하세요.';
      if (!c.board) return '[백보드] 아이템을 환자 구역(점선)으로 끌어다 단단한 바닥에 앙와위로 눕히고 가슴을 노출하세요.';
      if (checkEvType() && checkEvRevealed() && !c.evOk) return '⚠ ' + esc(checkEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      return '반응·호흡·맥박 확인 · 코드블루 · 제세동기 요청 · 백보드 자세 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'team') {
      var t = S.team;
      var left = TEAM_ROLES.filter(function (r) { return !t.roles[r[0]]; });
      if (left.length) return '무대의 역할 핫스팟을 눌러 5개 역할을 지명하세요 — 남은 역할: ' + left.map(function (r) { return r[1]; }).join(' · ') + ' (' + (5 - left.length) + '/5).';
      if (!t.loop) return '카드의 [지명·복창 확인(폐쇄루프)] 버튼을 1초 이상 꾹 눌러 역할을 확인하세요.';
      if (teamEvType() && teamEvRevealed() && !t.evOk) return '⚠ ' + esc(teamEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      return '팀 역할 배분·폐쇄루프 의사소통 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'compress') {
      var cp = S.compress;
      if (cp.sub === 'pos') return '[흉골 하반부] 핫스팟을 눌러 압박 위치(양유두 사이 흉골 하반부)에 손바닥 뒤꿈치를 대세요.';
      if (cp.sub === 'depth') return '슬라이더를 움직여 가슴압박 깊이를 맞추세요 — 성인 5~6cm · 소아 약 5cm(현재 ' + (cp.depthVal / 10).toFixed(1) + 'cm).';
      if (cp.sub === 'rate') return '슬라이더를 움직여 가슴압박 속도를 맞추세요 — 100~120회/분(현재 ' + cp.rateVal + '회/분).';
      if (cp.sub === 'hold') return '카드의 [가슴압박 리듬 유지] 버튼을 1초 이상 꾹 눌러 일정한 리듬을 유지하세요.';
      if (cp.sub === 'recoil') return '[완전 이완] 핫스팟과 [2분 교대] 핫스팟을 눌러 매 압박 후 흉벽을 완전히 돌려놓고 2분(5주기)마다 교대하세요.';
      if (compEvType() && !cp.evOk) return '⚠ ' + esc(compEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      return '고품질 가슴압박(위치·깊이·속도·리듬·완전 이완·2분 교대) 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'vent') {
      var v = S.vent;
      if (v.sub === 'opa') return '[OPA(구강인두 기도유지기)] 아이템을 입(기도) 구역(점선)으로 끌어다 삽입하세요.';
      if (v.sub === 'open') { if (!v.tilt) return '[머리 젖히기·턱 들기] 핫스팟을 눌러 기도를 개방하세요.'; if (!v.bvm) return '[BVM E-C 클램프] 핫스팟을 눌러 코·입에 밀착하고 산소를 연결하세요.'; }
      if (v.sub === 'ratio') return '[30:2 환기](소아 2인 15:2) 핫스팟을 고르세요 — 과다 환기·전문기도기 전 6초마다 환기는 함정 −2!';
      if (v.sub === 'hold') return '카드의 [1초 이상 호흡 유지] 버튼을 1초 이상 꾹 눌러 가슴이 적당히 올라오게 환기하세요.';
      if (ventEvType() && ventEvRevealed() && !v.evOk) return '⚠ ' + esc(ventEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      return '기도 확보·BVM 환기(OPA·머리 젖힘·E-C 클램프·비율·1초 이상 호흡) 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'pads') {
      var pd = S.pads;
      if (pd.sub === 'padA') return '[우측 쇄골하 패드] 아이템을 오른쪽 빗장뼈 아래(우상흉부) 구역(점선)으로 끌어다 부착하세요.';
      if (pd.sub === 'padB') return '[좌측 전겨드랑이 패드] 아이템을 왼쪽 전겨드랑이선(좌하흉부) 구역(점선)으로 끌어다 부착하세요.';
      if (pd.sub === 'clean') {
        if (!pd.dry) { var pcd2 = Math.round(clamp((pd.scrub || 0) / 0.25, 0, 1) * 100); return '무대의 가슴 구역(초록 점선) 안을 손가락으로 문질러 물기·땀을 닦아 건조하세요 — 문지르기 ' + pcd2 + '%.'; }
        var pm = [];
        if (!pd.patch) pm.push('약물 패치 제거'); if (!pd.pace) pm.push('페이스메이커 확인'); if (!pd.conn) pm.push('케이블·전원 확인');
        return '무대의 핫스팟을 눌러 확인하세요 — ' + pm.join(' · ') + '.';
      }
      if (padsEvType() && padsEvRevealed() && !pd.evOk) return '⚠ ' + esc(padsEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      return '수동 제세동기 패드 부착(위치·물기·패치·페이스메이커·케이블) 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'rhythm') {
      var rh = S.rhythmSt;
      if (rh.sub === 'pause') return '카드의 [압박 일시 중단·리듬 분석] 버튼을 1초 이상 꾹 눌러 10초 이내로 압박을 멈추세요.';
      if (rh.sub === 'wave') return '모니터 파형을 보고 [VF]·[무맥성 VT]·[Asystole]·[PEA] 중 맞는 리듬을 고르세요.';
      if (rh.sub === 'cls') return '판독한 리듬이 [충격 가능]인지 [충격 불가]인지 고르세요.';
      return '리듬 분석(' + rhythmShort() + ') 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'shock') {
      var sh = S.shock;
      if (!S.shockable) {
        if (!sh.evOk) return '⚠ ' + esc(shockEvTitle()) + ' — 충격하지 말고 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (충격 시도는 함정 −2!).';
        return '충격 불가 리듬(' + rhythmShort() + ') 대응 완료 — [확인 완료 →]를 누르세요.';
      }
      if (sh.sub === 'oxy') return '[산소 공급원 분리] 핫스팟을 눌러 산소 마스크·산소관을 환자 몸에서 떼어내거나 멀리하세요.';
      if (sh.sub === 'energy') return '슬라이더를 움직여 제세동 에너지를 설정하세요 — 이상성 120~200J(200J 목표) · 단상성 360J (현재 ' + sh.energyVal + 'J).';
      if (sh.sub === 'charge') return '카드의 [충전 유지] 버튼을 1초 이상 꾹 눌러 충전하세요.';
      if (sh.sub === 'clear') return '[모두 물러나세요 (Clear)!] 핫스팟을 눌러 모든 사람이 환자·침대에서 떨어진 것을 육안으로 확인하세요.';
      if (sh.sub === 'fire') return '[충격 버튼] 핫스팟을 눌러 “모두 떨어졌습니다, 충격!” 구령과 함께 방전하세요.';
      return '안전 확인(Clear!)·제세동(' + sh.energyVal + 'J) 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'after') {
      var af = S.after, am = [];
      if (!af.immediate) am.push('즉시 압박 재개'); if (!af.cycle) am.push('2분 교대·재평가'); if (!af.quality) am.push('EtCO₂·질 평가'); if (!af.cause) am.push('5H·5T 원인');
      if (am.length) return '무대의 핫스팟을 눌러 확인하세요 — ' + am.join(' · ') + '.';
      if (!af.epi) return '[에피네프린 1mg] 아이템을 환자 구역(점선)으로 끌어다 투여하세요 — 3~5분마다 반복·시각 기록!';
      if (afterEvType() && afterEvRevealed() && !af.evOk) return '⚠ ' + esc(afterEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      return '즉시 압박 재개·2분 주기 재평가·에피네프린 연계 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'post') {
      var po = S.post;
      if (S.rosc) {
        var rm = [];
        if (!po.airway) rm.push('기도·산소'); if (!po.vitals) rm.push('혈압·맥박'); if (!po.ecg) rm.push('12유도 ECG'); if (!po.temp) rm.push('체온관리'); if (!po.report) rm.push('보고·인수인계');
        if (rm.length) return '소생 후 간호 핫스팟을 누르세요 — ' + rm.join(' · ') + '.';
        if (!po.spo2Ok) return '슬라이더를 움직여 SpO₂ 목표(92~98%)를 맞추세요 — 현재 ' + po.spo2Val + '%.';
        if (S.hygList.fin.count < 1) return '마무리 손위생을 수행하세요 — 카드의 [마무리 손위생 →] (물과 비누 6단계 문지름).';
        return 'ROSC 소생 후 간호·마무리 손위생 완료 — [간호 완료 →]를 누르세요.';
      }
      var tm = [];
      if (!po.doc) tm.push('DNR 문서·확인'); if (!po.fam) tm.push('보호자 지지'); if (!po.gear) tm.push('장비 정리'); if (!po.rep) tm.push('사망 확인·보고'); if (!po.rec) tm.push('기록');
      if (tm.length) return '소생 중단 후 마무리 핫스팟을 누르세요 — ' + tm.join(' · ') + '.';
      if (postEvRevealed() && !po.evOk) return '⚠ ' + esc(postEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      if (S.hygList.fin.count < 1) return '마무리 손위생을 수행하세요 — 카드의 [마무리 손위생 →] (물과 비누 6단계 문지름).';
      return '소생 중단·기록·보호자 지지·장비 정리·마무리 손위생 완료 — [간호 완료 →]를 누르세요.';
    }
    if (step === 'recordstep') return 'CPR 간호기록지에 발견·호출·압박 시작 시각·리듬 변화·제세동 에너지/시각/횟수·투여 약물·ROSC 시각/경과·팀 구성을 기록하세요.';
    return '';
  }
  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="tcpr-cd-in"><span class="tcpr-cd-ring"><i id="tcpr-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="tcpr-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="tcpr-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('tcpr-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('tcpr-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }
  function instRefresh() {
    if (!M || !S || S.complete) return;
    M.refs.instTx.innerHTML = curInstruction();
  }
  function sceneForStep() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep') return cartScene();
    if (id === 'check' || id === 'team' || id === 'compress' || id === 'vent' || id === 'after') return teamScene();
    if (id === 'pads' || id === 'shock' || id === 'post') return shockScene();
    if (id === 'rhythm') return rhythmScene();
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
      h += '<div class="tcpr-card tcpr-rxcard" id="tcpr-rxcard">' +
        '<div class="t">📋 처방 · <span class="tcpr-rxtp">BLS·제세동기(팀 CPR)</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(sexTxt()) + ' · ' + S.patient.age + '세) · ' + esc(S.patient.room) + ' · ' + esc(rhythmShort()) + '</div>' +
        '<div class="rxsub rxneed">수동 제세동기·모니터·제세동 패드·BVM·산소 공급 라인·백보드·응급카트·OPA·흡인기·스톱워치·청결 장갑·손소독제·간호기록지 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="tcpr-chip tcpr-countchip">🧺 담은 물품 <b id="tcpr-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[PREP_SLOTS.length - 1];
        h += '<div class="tcpr-slot sm" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.short || it.name) + '</b></div>';
      });
    } else if (id === 'check') h += overlayCheck();
    else if (id === 'team') h += overlayTeam();
    else if (id === 'compress') h += overlayCompress();
    else if (id === 'vent') h += overlayVent();
    else if (id === 'pads') h += overlayPads();
    else if (id === 'rhythm') h += overlayRhythm();
    else if (id === 'shock') h += overlayShock();
    else if (id === 'after') h += overlayAfter();
    else if (id === 'post') h += overlayPost();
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="tcpr-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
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
      h = '<button type="button" class="tcpr-cta sub" data-act="tcpr-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      h = '<button type="button" class="tcpr-cta" data-act="tcpr-prep-done"' + (S.prep.sel.length >= okN ? '' : ' disabled') + '>준비 완료 →</button>';
    } else if (id === 'check') {
      h = '<button type="button" class="tcpr-cta' + (checkReady() ? '' : ' alt') + '" data-act="tcpr-check-done"' + (S.hygList.main.count > 0 ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'team') h = '<button type="button" class="tcpr-cta' + (teamReady() ? '' : ' alt') + '" data-act="tcpr-team-done">확인 완료 →</button>';
    else if (id === 'compress') h = '<button type="button" class="tcpr-cta' + (compressReady() ? '' : ' alt') + '" data-act="tcpr-compress-done">확인 완료 →</button>';
    else if (id === 'vent') h = '<button type="button" class="tcpr-cta' + (ventReady() ? '' : ' alt') + '" data-act="tcpr-vent-done">확인 완료 →</button>';
    else if (id === 'pads') h = '<button type="button" class="tcpr-cta' + (padsReady() ? '' : ' alt') + '" data-act="tcpr-pads-done">확인 완료 →</button>';
    else if (id === 'rhythm') h = '<button type="button" class="tcpr-cta' + (rhythmReady() ? '' : ' alt') + '" data-act="tcpr-rhythm-done">확인 완료 →</button>';
    else if (id === 'shock') h = '<button type="button" class="tcpr-cta' + (shockReady() ? '' : ' alt') + '" data-act="tcpr-shock-done">확인 완료 →</button>';
    else if (id === 'after') h = '<button type="button" class="tcpr-cta' + (afterReady() ? '' : ' alt') + '" data-act="tcpr-after-done">확인 완료 →</button>';
    else if (id === 'post') h = '<button type="button" class="tcpr-cta' + (postReady() ? '' : ' alt') + '" data-act="tcpr-post-done">간호 완료 →</button>';
    else if (id === 'recordstep') h = '<button type="button" class="tcpr-cta" data-act="tcpr-open-record">간호기록지 작성 →</button>';
    M.refs.cta.innerHTML = h;
  }

  /* ── 2/11 반응·호흡·맥박 확인(≤10초) · 코드블루 · 제세동기 요청 ── */
  function overlayCheck() {
    var c = S.check, p = S.patient, h = '';
    var hy = S.hygList.main.count > 0;
    var st = (hy ? '✓' : '○') + '손위생 ' + (c.response ? '✓' : '○') + '반응 ' + (c.pulse ? '✓' : '○') + '맥박·호흡 ' + (c.codeblue ? '✓' : '○') + '코드블루 ' + (c.defib ? '✓' : '○') + '제세동기 ' + (c.board ? '✓' : '○') + '백보드' + (checkEvType() ? ' ' + (c.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="tcpr-card tcpr-icard" id="tcpr-ckcard">' +
      '<div class="t">🩺 반응·호흡·맥박 확인(≤10초) · 코드블루 · 제세동기 요청</div>' +
      '<div class="tcpr-vitsub"><b>' + esc(p.name) + '</b> (' + esc(sexTxt()) + ' · ' + p.age + '세) · ' + esc(p.regNo) + ' · ' + esc(p.room) + ' · ' + esc(p.dx) + '</div>' +
      '<div class="tcpr-vitsub">환자: <b>' + esc(p.cc) + '</b></div>' +
      '<div class="tcpr-vitsub">처방: <b>' + esc(rxSummary()) + '</b></div>' +
      '<div class="tcpr-vitsub">손위생(6단계) → <b>어깨 두드려 반응 확인</b> → <b>경동맥 맥박·호흡 동시 10초 이내</b> → 코드블루 → 제세동기·응급카트 요청 → 백보드 앙와위.</div>';
    if (hy && c.response && !c.pulse) {
      h += holdBtnHTML('pulse', '경동맥 맥박·호흡 동시 확인', '10초 이내 — 꾹 누르고 있기', c.pulseHold / HOLD_DUR, 'pulse');
    }
    if (checkEvType() && checkEvRevealed()) {
      h += '<div class="tcpr-vitsub tcpr-warnline"><b>⚠ ' + esc(checkEvTitle()) + '</b></div>';
    }
    h += '<div class="tcpr-brph' + (checkReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="tcpr-note">어깨를 두드리고 “괜찮으세요?”로 반응 확인 → 경동맥 맥박과 호흡을 동시에 <b>10초 이내</b>(30초 초과 −2) → “코드블루!” 응급팀 호출 → 수동 제세동기·응급카트 요청 → 단단한 바닥(백보드) 앙와위·가슴 노출.</div></div>';
    if (checkEvType() && checkEvRevealed()) {
      h += placedMark(POS.ckResp.x, POS.ckResp.y, 'cardiac');
      h += placedMark(POS.ckCode.x, POS.ckCode.y, 'phone');
      h += placedMark(POS.ckDefib.x, POS.ckDefib.y, 'defib');
      h += placedMark(POS.bkZone.x, POS.bkZone.y, 'backboard');
      if (!c.evOk) h += evHotHTML('tcpr-ck-ev', checkEvOpts(), checkEvGood(), c.ev, c.evOk, evPos());
      return h;
    }
    if (!hy) return h;
    if (!c.response) h += dhot('tcpr-ck', 'response', POS.ckResp.x, POS.ckResp.y, bubInner('👋', '반응 확인', '어깨 두드림 · “괜찮으세요?”'), 'tcpr-bub', '어깨를 두드려 반응 확인');
    else h += placedMark(POS.ckResp.x, POS.ckResp.y, 'cardiac');
    if (!c.codeblue) h += dhot('tcpr-ck', 'codeblue', POS.ckCode.x, POS.ckCode.y, bubInner('📞', '코드블루', '응급팀 호출 — “코드블루! ○○병실 심정지!”'), 'tcpr-bub', '코드블루 응급팀 호출');
    else h += placedMark(POS.ckCode.x, POS.ckCode.y, 'phone');
    if (!c.defib) h += dhot('tcpr-ck', 'defib', POS.ckDefib.x, POS.ckDefib.y, bubInner('⚡', '제세동기 요청', '수동 제세동기·응급카트 즉시 요청'), 'tcpr-bub', '수동 제세동기와 응급카트 요청');
    else h += placedMark(POS.ckDefib.x, POS.ckDefib.y, 'defib');
    h += dhot('tcpr-ck-trap', 'slow', POS.ckTrap.x, POS.ckTrap.y, bubInner('🚫', '맥박 30초 관찰', '맥박을 30초간 천천히 확인 — 함정 −2 (10초 초과)'), 'tcpr-bub tcpr-bub-bad' + (c.trap ? ' bad' : ''), '맥박을 30초간 확인 — 함정');
    if (!c.board) {
      h += dzone(POS.bkZone.x, POS.bkZone.y, POS.bkZone.rx, POS.bkZone.ry, '환자·백보드', 'tcpr-zone-bk');
      h += ditem('data-drag', 'backboard', POS.bkItem.x, POS.bkItem.y, ic('backboard'), '백보드', 'tcpr-di-bk');
    } else {
      h += placedMark(POS.bkZone.x, POS.bkZone.y, 'backboard');
    }
    return h;
  }

  /* ── 3/11 팀 역할 배분 · 폐쇄루프(Closed-loop) 의사소통 ── */
  function overlayTeam() {
    var t = S.team, h = '';
    var doneN = TEAM_ROLES.filter(function (r) { return t.roles[r[0]]; }).length;
    var st = '역할 ' + doneN + '/5 ' + (t.loop ? '✓' : '○') + '복창' + (teamEvType() ? ' ' + (t.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="tcpr-card tcpr-icard" id="tcpr-tmcard">' +
      '<div class="t">👥 팀 역할 배분 · 폐쇄루프(Closed-loop) 의사소통</div>' +
      '<div class="tcpr-vitsub">무대의 <b>역할 핫스팟 5개</b>를 눌러 압박자·기도/환기·제세동기·기록자·약물/IV 담당을 지명하고, 카드의 <b>[지명·복창 확인]</b>을 꾹 누르세요.</div>' +
      '<div class="tcpr-vitsub">리더가 역할을 지명하면 담당자가 “<b>확인했습니다</b>”라고 복창하는 <b>폐쇄루프 의사소통</b>으로 누락·중복을 막습니다.</div>';
    if (teamRolesAll() && !t.loop) {
      h += holdBtnHTML('loop', '지명·복창 확인(폐쇄루프)', '꾹 눌러 역할·복창을 확인', t.loopHold / HOLD_DUR, 'loop');
    }
    if (teamEvType() && teamEvRevealed()) {
      h += '<div class="tcpr-vitsub tcpr-warnline"><b>⚠ ' + esc(teamEvTitle()) + '</b></div>';
    }
    h += '<div class="tcpr-brph' + (teamReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="tcpr-note">역할: <b>압박자(1번 구조자)·기도/환기(2번 구조자)·제세동기/리듬 분석·기록자·약물/IV 담당</b>. “누군가”에게 맡기거나(함정 −2) 혼자 모두 하려 하면(함정 −2) 역할이 불명확해집니다 — 반드시 지명·복창(Closed-loop)으로 확인합니다.</div></div>';
    if (teamEvType() && teamEvRevealed()) {
      TEAM_ROLES.forEach(function (r) {
        var pz = POS[{ comp: 'tComp', air: 'tAir', defib: 'tDefib', rec: 'tRec', drug: 'tDrug' }[r[0]]];
        h += placedMark(pz.x, pz.y, 'draftchk');
      });
      if (!t.evOk) h += evHotHTML('tcpr-tm-ev', teamEvOpts(), teamEvGood(), t.ev, t.evOk, evPos());
      return h;
    }
    TEAM_ROLES.forEach(function (r) {
      var pz = POS[{ comp: 'tComp', air: 'tAir', defib: 'tDefib', rec: 'tRec', drug: 'tDrug' }[r[0]]];
      if (t.roles[r[0]]) h += placedMark(pz.x, pz.y, 'draftchk');
      else h += dhot('tcpr-tm', r[0], pz.x, pz.y, bubInner(r[3], r[1], r[2]), 'tcpr-bub', r[1] + ' — ' + r[2]);
    });
    h += dhot('tcpr-tm-trap', 'vague', POS.tTrap.x, POS.tTrap.y, bubInner('🚫', '“누군가”에게', '담당자를 정하지 않고 “누군가”에게 맡김 — 함정 −2'), 'tcpr-bub tcpr-bub-bad' + (t.trap ? ' bad' : ''), '누군가에게 맡기기 — 함정');
    h += dhot('tcpr-tm-trap', 'one', POS.tTrap2.x, POS.tTrap2.y, bubInner('🚫', '혼자 전부', '혼자서 압박·환기·제세동을 모두 하겠다고 함 — 함정 −2'), 'tcpr-bub tcpr-bub-bad' + (t.trap2 ? ' bad' : ''), '혼자 모두 시행 — 함정');
    return h;
  }

  /* ── 4/11 고품질 가슴압박 ── */
  function overlayCompress() {
    var cp = S.compress, h = '';
    var st = (cp.pos ? '✓' : '○') + '위치 ' + (cp.depthOk ? '✓' : '○') + '깊이 ' + (cp.rateOk ? '✓' : '○') + '속도 ' + (cp.holdDone ? '✓' : '○') + '리듬 ' + (cp.recoil ? '✓' : '○') + '완전이완 ' + (cp.rotate ? '✓' : '○') + '2분교대' + (compEvType() ? ' ' + (cp.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="tcpr-card tcpr-icard" id="tcpr-cpcard">' +
      '<div class="t">🫀 고품질 가슴압박 — 5~6cm · 100~120회/분 · 완전 이완 · 2분 교대</div>' +
      '<div class="tcpr-wdisp"><small>압박</small><b id="tcpr-cpval">' + (cp.depthOk ? (cp.depthVal / 10).toFixed(1) + 'cm' : '—') + ' · ' + (cp.rateOk ? cp.rateVal + '' : '—') + '</b><span>깊이 · 회/분' + (S.peds ? ' · 소아 약 5cm' : '') + '</span></div>';
    if (cp.sub === 'pos') {
      h += '<div class="tcpr-vitsub">무대의 <b>[흉골 하반부]</b> 핫스팟을 눌러 압박 위치에 손바닥 뒤꿈치를 대세요.</div>';
    } else if (cp.sub === 'depth') {
      h += sliderHTML('depth', DEP_MIN, DEP_MAX, cp.depthVal, '가슴압박 깊이 슬라이더') +
        '<div class="tcpr-vticks"><span>2.0</span><span>5</span><span>6</span><span>8.0cm</span></div>' +
        '<div class="tcpr-vitsub">슬라이더로 <b>가슴압박 깊이</b>(성인 5~6cm·소아 약 5cm)를 맞추세요 — 현재 <b id="tcpr-depthcur">' + (cp.depthVal / 10).toFixed(1) + 'cm</b>.</div>';
    } else if (cp.sub === 'rate') {
      h += sliderHTML('rate', RATE_MIN, RATE_MAX, cp.rateVal, '가슴압박 속도 슬라이더') +
        '<div class="tcpr-vticks"><span>60</span><span>100</span><span>120</span><span>160회/분</span></div>' +
        '<div class="tcpr-vitsub">슬라이더로 <b>가슴압박 속도</b>(100~120회/분)를 맞추세요 — 현재 <b id="tcpr-ratecur">' + cp.rateVal + '회/분</b>.</div>';
    } else if (cp.sub === 'hold') {
      h += holdBtnHTML('comp', '가슴압박 리듬 유지', '강하고 빠르게 · 꾹 누르고 있기', cp.hold / HOLD_DUR, 'comp');
    } else if (cp.sub === 'recoil') {
      h += '<div class="tcpr-vitsub">깊이·속도 <b>' + (cp.depthVal / 10).toFixed(1) + 'cm · ' + cp.rateVal + '회/분</b> ✓ — 무대의 [완전 이완]과 [2분 교대] 핫스팟을 누르세요.</div>';
    } else {
      h += '<div class="tcpr-vitsub">고품질 가슴압박(위치·깊이·속도·리듬·완전 이완·2분 교대) 완료.</div>';
    }
    if (compEvType() && compEvRevealed()) {
      h += '<div class="tcpr-vitsub tcpr-warnline"><b>⚠ ' + esc(compEvTitle()) + '</b></div>';
    }
    h += '<div class="tcpr-brph' + (compressReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="tcpr-note">흉골 하반부(양유두 사이)에 손바닥 뒤꿈치 · 성인 5~6cm(소아 약 5cm·흉곽 1/3) · 100~120회/분 · 매 압박 후 완전 이완(손을 떼지 않음) · 압박 중단 &lt;10초 · 2분(5주기)마다 교대(교대 5초 이내) · 팔꿈치를 펴고 수직으로.</div></div>';
    if (compEvType() && compEvRevealed()) {
      h += placedMark(POS.cPos.x, POS.cPos.y, 'cardiac');
      if (!cp.evOk) h += evHotHTML('tcpr-cp-ev', compEvOpts(), compEvGood(), cp.ev, cp.evOk, evPos());
      return h;
    }
    if (cp.sub === 'pos') h += dhot('tcpr-cp', 'pos', POS.cPos.x, POS.cPos.y, bubInner('🫀', '흉골 하반부', '양유두 사이 흉골 하반부 · 손바닥 뒤꿈치'), 'tcpr-bub', '흉골 하반부에 손바닥 뒤꿈치 대기');
    else h += placedMark(POS.cPos.x, POS.cPos.y, 'cardiac');
    if (cp.sub === 'recoil') {
      if (!cp.recoil) h += dhot('tcpr-cp', 'recoil', POS.cRecoil.x, POS.cRecoil.y, bubInner('↕', '완전 이완', '매 압박 후 흉벽이 완전히 돌아오게 — 손을 떼지 않음'), 'tcpr-bub', '완전 이완 확인');
      else h += placedMark(POS.cRecoil.x, POS.cRecoil.y, 'draftchk');
      if (!cp.rotate) h += dhot('tcpr-cp', 'rotate', POS.cRotate.x, POS.cRotate.y, bubInner('🔄', '2분 교대', '2분(5주기)마다 압박자 교대(5초 이내)'), 'tcpr-bub', '2분마다 압박자 교대');
      else h += placedMark(POS.cRotate.x, POS.cRotate.y, 'draftchk');
    }
    h += dhot('tcpr-cp-trap', 'shallow', POS.cTrap.x, POS.cTrap.y, bubInner('🚫', '얕게·빠르게만', '팔꿈치 굽혀 2~3cm 얕게 압박 — 함정 −2 (관류 감소)'), 'tcpr-bub tcpr-bub-bad' + (cp.trap ? ' bad' : ''), '얕게 압박 — 함정');
    return h;
  }

  /* ── 5/11 기도 확보 · BVM 환기 ── */
  function overlayVent() {
    var v = S.vent, h = '';
    var st = (v.opa ? '✓' : '○') + 'OPA ' + (v.tilt ? '✓' : '○') + '기도개방 ' + (v.bvm ? '✓' : '○') + 'BVM ' + (v.ratioOk ? '✓' : '○') + '비율 ' + (v.breath ? '✓' : '○') + '호흡' + (ventEvType() ? ' ' + (v.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="tcpr-card tcpr-icard" id="tcpr-vtcard">' +
      '<div class="t">🫁 기도 확보 · BVM 환기 — 30:2(소아 15:2) · 1초 이상 · 과환기 금지</div>' +
      '<div class="tcpr-wdisp"><small>환기</small><b id="tcpr-ventval">' + (S.peds ? '15:2' : '30:2') + '</b><span>' + (v.ratioOk ? '1초 이상 · 가슴이 적당히' : '전문기도기 전 압박:환기') + '</span></div>';
    if (v.sub === 'opa') h += '<div class="tcpr-vitsub">[OPA(구강인두 기도유지기)] 아이템을 <b>입(기도)</b> 구역(점선)으로 끌어다 삽입하세요.</div>';
    else if (v.sub === 'open') h += '<div class="tcpr-vitsub">OPA 삽입 ✓ — 무대의 <b>[머리 젖히기·턱 들기]</b>와 <b>[BVM E-C 클램프]</b> 핫스팟을 누르세요.</div>';
    else if (v.sub === 'ratio') h += '<div class="tcpr-vitsub">무대에서 <b>[30:2 환기]</b>(소아 2인 15:2)를 고르세요 — <b>과다 환기·전문기도기 전 6초마다 환기는 함정 −2!</b></div>';
    else if (v.sub === 'hold') h += holdBtnHTML('breath', '1초 이상 호흡 유지', '가슴이 적당히 올라오게 — 꾹 누르기', v.hold / HOLD_DUR, 'breath');
    else h += '<div class="tcpr-vitsub">기도 확보·BVM 환기 완료 — ' + (S.peds ? '소아 15:2' : '30:2') + ' · 1회 호흡 1초 이상.</div>';
    if (ventEvType() && ventEvRevealed()) {
      h += '<div class="tcpr-vitsub tcpr-warnline"><b>⚠ ' + esc(ventEvTitle()) + '</b></div>';
    }
    h += '<div class="tcpr-brph' + (ventReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="tcpr-note">OPA 크기 측정 후 삽입 · 머리 젖히기·턱 들기 · BVM을 코·입에 밀착하고 E-C 클램프·산소 라인 연결(고농도 산소) · 전문기도기 삽입 전 <b>30:2</b>(소아 2인 구조자 <b>15:2</b>) · 1회 호흡 1초 이상 나누어 가슴이 적당히 올라올 정도만(과환기 금지) · 전문기도기 삽입 후에는 압박을 멈추지 않고 6초마다 1회(분당 10회).</div></div>';
    if (ventEvType() && ventEvRevealed()) {
      h += placedMark(POS.opaMark.x, POS.opaMark.y, 'opa');
      h += placedMark(POS.vTilt.x, POS.vTilt.y, 'draftchk');
      h += placedMark(POS.vBvm.x, POS.vBvm.y, 'bvm');
      if (!v.evOk) h += evHotHTML('tcpr-vent-ev', ventEvOpts(), ventEvGood(), v.ev, v.evOk, evPos());
      return h;
    }
    if (v.sub === 'opa') {
      h += dzone(POS.mouthZone.x, POS.mouthZone.y, POS.mouthZone.rx, POS.mouthZone.ry, '입(기도)', 'tcpr-zone-mouth');
      h += ditem('data-drag', 'opa', POS.opaItem.x, POS.opaItem.y, ic('opa'), 'OPA', 'tcpr-di-opa');
    } else {
      h += placedMark(POS.mouthZone.x, POS.mouthZone.y, 'opa');
    }
    if (v.sub === 'open') {
      if (!v.tilt) h += dhot('tcpr-vent', 'tilt', POS.vTilt.x, POS.vTilt.y, bubInner('🙆', '머리 젖힘·턱', '머리 젖히기·턱 들기로 기도 개방'), 'tcpr-bub', '머리 젖히기·턱 들기');
      else h += placedMark(POS.vTilt.x, POS.vTilt.y, 'draftchk');
      if (!v.bvm) h += dhot('tcpr-vent', 'bvm', POS.vBvm.x, POS.vBvm.y, bubInner('🫁', 'BVM E-C 클램프', '코·입 밀착 · E-C 클램프 · 산소 연결'), 'tcpr-bub', 'BVM E-C 클램프·산소 연결');
      else h += placedMark(POS.vBvm.x, POS.vBvm.y, 'bvm');
    } else if (v.sub !== 'opa') {
      h += placedMark(POS.vTilt.x, POS.vTilt.y, 'draftchk');
      h += placedMark(POS.vBvm.x, POS.vBvm.y, 'bvm');
    }
    if (v.sub === 'ratio') {
      h += dhot('tcpr-vent-ratio', '302', POS.v302.x, POS.v302.y, bubInner('30', '30:2 환기', '전문기도기 전 — 압박 30회 : 환기 2회'), 'tcpr-bub' + (v.ratio === '302' && v.ratioOk ? ' on' : '') + (v.ratio === '302' && !v.ratioOk ? ' bad' : ''), '30:2 환기');
      h += dhot('tcpr-vent-ratio', '152', POS.v152.x, POS.v152.y, bubInner('15', '15:2 환기', '소아 2인 구조자 — 압박 15회 : 환기 2회'), 'tcpr-bub' + (v.ratio === '152' && v.ratioOk ? ' on' : '') + (v.ratio === '152' && !v.ratioOk ? ' bad' : ''), '15:2 환기 (소아 2인 구조자)');
      h += dhot('tcpr-vent-trap', 'hyper', POS.vHyper.x, POS.vHyper.y, bubInner('🚫', '과다 환기', '빠르고 크게 여러 번 환기 — 함정 −2 (정맥귀환 감소)'), 'tcpr-bub tcpr-bub-bad' + (v.trapHyper ? ' bad' : ''), '과다 환기 — 함정');
      h += dhot('tcpr-vent-trap', 'adv', POS.vAdv.x, POS.vAdv.y, bubInner('🚫', '전 6초마다 1회', '전문기도기 전부터 6초마다 환기 — 함정 −2 (삽입 후 10회/분)'), 'tcpr-bub tcpr-bub-bad' + (v.trapAdv ? ' bad' : ''), '전문기도기 삽입 전 6초마다 환기 — 함정');
    }
    return h;
  }

  /* ── 6/11 수동 제세동기 패드 부착 ── */
  function overlayPads() {
    var p = S.pads, h = '';
    var st = (p.padA ? '✓' : '○') + '우측패드 ' + (p.padB ? '✓' : '○') + '좌측패드 ' + (p.dry ? '✓' : '○') + '물기닦기 ' + (p.patch ? '✓' : '○') + '패치제거 ' + (p.pace ? '✓' : '○') + '기기확인 ' + (p.conn ? '✓' : '○') + '케이블' + (padsEvType() ? ' ' + (p.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="tcpr-card tcpr-icard" id="tcpr-pdcard">' +
      '<div class="t">⚡ 수동 제세동기 패드 부착 — 우측 쇄골하 · 좌측 전겨드랑이선</div>' +
      '<div class="tcpr-vitsub">[우측 쇄골하 패드]→우상흉부 → [좌측 전겨드랑이 패드]→좌하흉부 → 무대의 가슴 구역을 <b>문질러 물기·땀 닦기</b> → [약물 패치 제거] · [페이스메이커 확인] · [케이블·전원 확인].</div>';
    if (padsEvType() && padsEvRevealed()) {
      h += '<div class="tcpr-vitsub tcpr-warnline"><b>⚠ ' + esc(padsEvTitle()) + '</b></div>';
    }
    h += '<div class="tcpr-brph' + (padsReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="tcpr-note">패드 위치: 우측 쇄골하(우상흉부)·좌측 전겨드랑이선(좌하흉부) · 가슴 물기·땀을 수건으로 닦아 건조 · 니트로글리세린 패치 등 약물 패치 제거 후 닦기 · 영구 페이스메이커는 <b>2.5cm 이상</b> 떨어뜨려 부착 · 케이블을 제세동기에 연결하고 전원·패드 유효기간 확인 · 패드 부착 중 압박 중단은 10초 미만(30초 중단 −2).</div></div>';
    if (padsEvType() && padsEvRevealed()) {
      h += placedMark(POS.padAMark.x, POS.padAMark.y, 'pads');
      h += placedMark(POS.padBMark.x, POS.padBMark.y, 'pads');
      h += placedMark(POS.pDry.x, POS.pDry.y, 'draftchk');
      h += placedMark(POS.pPatch.x, POS.pPatch.y, 'draftchk');
      h += placedMark(POS.pPace.x, POS.pPace.y, 'draftchk');
      h += placedMark(POS.pConn.x, POS.pConn.y, 'defib');
      if (!p.evOk) h += evHotHTML('tcpr-pads-ev', padsEvOpts(), padsEvGood(), p.ev, p.evOk, evPos());
      return h;
    }
    if (p.sub === 'padA') {
      h += dzone(POS.padAZone.x, POS.padAZone.y, POS.padAZone.rx, POS.padAZone.ry, '우측 쇄골하', 'tcpr-zone-padA');
      h += ditem('data-drag', 'padA', POS.padAItem.x, POS.padAItem.y, ic('pads'), '우측 패드', 'tcpr-di-padA');
      return h;
    }
    if (p.sub === 'padB') {
      h += placedMark(POS.padAZone.x, POS.padAZone.y, 'pads');
      h += dzone(POS.padBZone.x, POS.padBZone.y, POS.padBZone.rx, POS.padBZone.ry, '좌측 전겨드랑이', 'tcpr-zone-padB');
      h += ditem('data-drag', 'padB', POS.padBItem.x, POS.padBItem.y, ic('pads'), '좌측 패드', 'tcpr-di-padB');
      return h;
    }
    if (p.sub === 'clean') {
      if (!p.dry) {
        var pcd = Math.round(clamp((p.scrub || 0) / 0.25, 0, 1) * 100);
        h += dscrub('padsdry', POS.dryZone.x, POS.dryZone.y, POS.dryZone.rx, POS.dryZone.ry, '<span id="tcpr-rubspan-padsdry">수건으로 가슴 물기·땀 닦기 — 문지르기 ' + pcd + '%</span>', 'tcpr-zone-pdry');
      } else {
        h += placedMark(POS.dryZone.x, POS.dryZone.y, 'draftchk');
      }
      if (!p.patch) h += dhot('tcpr-pads', 'patch', POS.pPatch.x, POS.pPatch.y, bubInner('🩹', '약물 패치 제거', '니트로글리세린 패치 제거 후 피부 닦기'), 'tcpr-bub', '니트로글리세린 패치 등 약물 패치 제거');
      else h += placedMark(POS.pPatch.x, POS.pPatch.y, 'draftchk');
      if (!p.pace) h += dhot('tcpr-pads', 'pace', POS.pPace.x, POS.pPace.y, bubInner('🔍', '페이스메이커 확인', '삽입 기기 있으면 2.5cm 이상 떨어뜨리기'), 'tcpr-bub', '영구 페이스메이커 등 삽입 기기 확인');
      else h += placedMark(POS.pPace.x, POS.pPace.y, 'draftchk');
      if (!p.conn) h += dhot('tcpr-pads', 'conn', POS.pConn.x, POS.pConn.y, bubInner('🔌', '케이블·전원', '제세동기 연결 · 전원·패드 유효기간 확인'), 'tcpr-bub', '케이블 연결·전원 및 패드 유효기간 확인');
      else h += placedMark(POS.pConn.x, POS.pConn.y, 'defib');
      h += dhot('tcpr-pads-trap', 'pause', POS.pTrap.x, POS.pTrap.y, bubInner('🚫', '압박 30초 중단', '패드를 붙이는 동안 30초간 압박 중단 — 함정 −2'), 'tcpr-bub tcpr-bub-bad' + (p.trap ? ' bad' : ''), '패드 부착 중 30초간 압박 중단 — 함정');
    }
    return h;
  }

  /* ── 7/11 리듬 분석 ── */
  function miniWave(kind) {
    var pts = [], k, x, y;
    for (k = 0; k <= 24; k++) {
      x = 4 + 32 * k / 24; var ph = k / 24;
      if (kind === 'vf') y = 12 + 7 * Math.sin(ph * Math.PI * 2 * 5.5) * (0.5 + 0.5 * Math.abs(Math.sin(ph * Math.PI * 2 * 2 + 0.4)));
      else if (kind === 'pvt') y = 12 + 8.5 * Math.sin(ph * Math.PI * 2 * 3.2);
      else if (kind === 'as') y = 12 + 0.6 * Math.sin(ph * Math.PI * 2 * 3);
      else { var b = (ph * 1.05) % 1; y = b < 0.10 ? 12 - 8 * Math.sin(b / 0.10 * Math.PI) : b < 0.16 ? 12 + 4 * Math.sin((b - 0.10) / 0.06 * Math.PI) : b < 0.26 ? 12 + 4 * Math.sin((b - 0.16) / 0.10 * Math.PI) : 12; }
      pts.push(x.toFixed(1) + ',' + y.toFixed(1));
    }
    return '<svg viewBox="0 0 40 24" aria-hidden="true"><polyline fill="none" stroke="#7dffb2" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" points="' + pts.join(' ') + '"/></svg>';
  }
  function overlayRhythm() {
    var r = S.rhythmSt, h = '';
    var st = (r.pause ? '✓' : '○') + '압박중단 ' + (r.waveOk ? '✓' : '○') + '파형판독 ' + (r.clsOk ? '✓' : '○') + '충격가능/불가';
    h += '<div class="tcpr-card tcpr-icard" id="tcpr-rcard">' +
      '<div class="t">📈 리듬 분석 — 압박 10초 이내 일시 중단 · 파형 판독</div>' +
      '<div class="tcpr-wdisp"><small>리듬</small><b id="tcpr-rhval">' + (r.waveOk ? esc(rhythmShort()) : '—') + '</b><span>' + (r.clsOk ? (S.shockable ? '충격 가능 리듬' : '충격 불가 리듬') : '모니터 파형을 판독') + '</span></div>';
    if (r.sub === 'pause') h += holdBtnHTML('pause', '압박 일시 중단·리듬 분석', '10초 이내로 꾹 누르고 있기', r.pauseHold / HOLD_DUR, 'pause');
    else if (r.sub === 'wave') h += '<div class="tcpr-vitsub">모니터 파형을 보고 무대의 <b>[VF]·[무맥성 VT]·[Asystole]·[PEA]</b> 중 맞는 리듬을 고르세요.</div>';
    else if (r.sub === 'cls') h += '<div class="tcpr-vitsub">판독한 리듬이 <b>[충격 가능]</b>인지 <b>[충격 불가]</b>인지 무대에서 고르세요.</div>';
    else h += '<div class="tcpr-vitsub">리듬 분석 완료 — <b>' + esc(rhythmName()) + '</b> · ' + (S.shockable ? '충격 가능 리듬: 즉시 제세동' : '충격 불가 리듬: 즉시 압박 재개·에피네프린') + '.</div>';
    h += '<div class="tcpr-brph' + (rhythmReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="tcpr-note">리듬 분석 전 가슴압박을 <b>10초 이내</b>로 일시 중단하고 아무도 환자와 접촉하지 않게 합니다 · 충격 가능 리듬: <b>심실세동(VF)·무맥성 심실빈맥(pVT)</b> → 즉시 제세동 · 충격 불가 리듬: <b>무수축(Asystole)·무맥성 전기활동(PEA)</b> → 즉시 압박 재개·에피네프린 3~5분마다·가역 원인 교정.</div></div>';
    if (r.sub === 'pause') {
      h += dhot('tcpr-rhythm-trap', 'touch', POS.rTrap.x, POS.rTrap.y, bubInner('🚫', '접촉한 채 압박', '환자 몸에 손을 대고 압박을 계속하며 리듬 분석 — 함정 −2'), 'tcpr-bub tcpr-bub-bad' + (r.trap ? ' bad' : ''), '접촉한 채 압박 계속 — 함정');
    } else if (r.sub === 'wave') {
      var wpos = [POS.rVf, POS.rPvt, POS.rAs, POS.rPea];
      RHYTHM_OPTS.forEach(function (o, k) {
        var cls = 'tcpr-bub' + (r.wave === o[0] ? (r.waveOk ? ' on' : ' bad') : '');
        h += dhot('tcpr-rhythm-wave', o[0], wpos[k].x, wpos[k].y, bubInner(miniWave(o[0]), o[1], o[2]), cls, o[1] + ' — ' + o[2]);
      });
    } else if (r.sub === 'cls') {
      h += dhot('tcpr-rhythm-cls', 'shock', POS.rShock.x, POS.rShock.y, bubInner('⚡', '충격 가능', 'VF · 무맥성 VT — 즉시 제세동'), 'tcpr-bub' + (r.cls === 'shock' ? (r.clsOk ? ' on' : ' bad') : ''), '충격 가능 리듬');
      h += dhot('tcpr-rhythm-cls', 'noshock', POS.rNoShock.x, POS.rNoShock.y, bubInner('🚫', '충격 불가', 'Asystole · PEA — 즉시 압박 재개·에피'), 'tcpr-bub' + (r.cls === 'noshock' ? (r.clsOk ? ' on' : ' bad') : ''), '충격 불가 리듬');
    } else {
      h += placedMark(POS.rVf.x, POS.rVf.y, 'record');
    }
    return h;
  }

  /* ── 8/11 안전 확인(Clear!) · 제세동 충격 ── */
  function overlayShock() {
    var sh = S.shock, h = '';
    if (!S.shockable) {
      h += '<div class="tcpr-card tcpr-icard" id="tcpr-shcard">' +
        '<div class="t">⚡ ' + esc(rhythmShort()) + ' — 충격 불가 리듬 대응</div>' +
        '<div class="tcpr-wdisp"><small>충격 불가</small><b id="tcpr-shval">' + esc(rhythmShort()) + '</b><span>충격하지 않고 즉시 압박 재개 · 에피네프린 3~5분마다</span></div>' +
        '<div class="tcpr-vitsub tcpr-warnline"><b>⚠ ' + esc(shockEvTitle()) + '</b></div>' +
        '<div class="tcpr-brph' + (shockReady() ? ' ok' : '') + '">충격 불가 리듬 ' + (sh.evOk ? '✓' : '○') + '대응</div>' +
        '<div class="tcpr-note">충격 불가 리듬(Asystole/PEA)에서는 충격하지 않고 즉시 가슴압박을 재개합니다 · 2분(5주기)마다 리듬 재분석(압박 중단 10초 이내) · 에피네프린 1mg IV 3~5분마다 투여·시각 기록 · 5H·5T 가역 원인 교정.</div></div>';
      if (!sh.evOk) {
        h += evHotHTML('tcpr-shock-ev', shockEvOpts(), shockEvGood(), sh.ev, sh.evOk, evPos());
        h += dhot('tcpr-shock-trap', 'shockas', POS.sTrap.x, POS.sTrap.y, bubInner('🚫', '무수축에 충격', '무수축에서도 충전·방전을 시도 — 함정 −2'), 'tcpr-bub tcpr-bub-bad' + (sh.trap ? ' bad' : ''), '무수축에서 충격 시도 — 함정');
      } else {
        h += placedMark(POS.evA.x, POS.evA.y, 'draftchk');
      }
      return h;
    }
    var st = (sh.oxy ? '✓' : '○') + '산소분리 ' + (sh.energyOk ? '✓' : '○') + '에너지 ' + (sh.charged ? '✓' : '○') + '충전 ' + (sh.clear ? '✓' : '○') + 'Clear! ' + (sh.fired ? '✓' : '○') + '충격';
    h += '<div class="tcpr-card tcpr-icard" id="tcpr-shcard">' +
      '<div class="t">⚡ 안전 확인(Clear!) · 제세동 — 이상성 120~200J / 단상성 360J</div>' +
      '<div class="tcpr-wdisp"><small>충격</small><b id="tcpr-shval">' + (sh.energyOk ? sh.energyVal + 'J' : '—') + '</b><span>' + (sh.fired ? '충격 전달 ✓ — 즉시 가슴압박 재개' : '「모두 물러나세요!」 · 산소 분리 · 육안 확인 · 충전·방전') + '</span></div>';
    if (sh.sub === 'oxy') h += '<div class="tcpr-vitsub">무대의 <b>[산소 공급원 분리]</b> 핫스팟을 눌러 산소 마스크·산소관을 환자 몸에서 떼어내거나 멀리하세요.</div>';
    else if (sh.sub === 'energy') h += sliderHTML('energy', EN_MIN, EN_MAX, sh.energyVal, '제세동 에너지 슬라이더') +
      '<div class="tcpr-vticks"><span>100</span><span>150</span><span>200</span><span>360J</span></div>' +
      '<div class="tcpr-vitsub">슬라이더로 <b>제세동 에너지</b>를 설정하세요 — 이상성 120~200J(200J 목표)·단상성 360J — 현재 <b id="tcpr-energycur">' + sh.energyVal + 'J</b>.</div>';
    else if (sh.sub === 'charge') h += holdBtnHTML('charge', '충전 유지', '꾹 누르고 있어야 충전됩니다', sh.chargeHold / HOLD_DUR, 'charge');
    else if (sh.sub === 'clear') h += '<div class="tcpr-vitsub">충전 ✓ — 무대의 <b>[모두 물러나세요 (Clear)!]</b> 핫스팟을 눌러 모든 사람이 환자·침대에서 떨어진 것을 육안으로 확인하세요.</div>';
    else if (sh.sub === 'fire') h += '<div class="tcpr-vitsub">Clear 확인 ✓ — 무대의 <b>[충격 버튼]</b> 핫스팟을 눌러 “모두 떨어졌습니다, 충격!” 구령과 함께 방전하세요.</div>';
    else h += '<div class="tcpr-vitsub">안전 확인·제세동(' + sh.energyVal + 'J) 완료 — 충격 직후 리듬 확인을 기다리지 말고 즉시 가슴압박을 재개합니다.</div>';
    h += '<div class="tcpr-brph' + (shockReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="tcpr-note">「모두 물러나세요(Clear)!」 구령 후 모든 사람이 <b>환자·침대에서 떨어진 것을 육안 확인</b> · 산소 공급원 분리 · 이상성 120~200J(보통 150~200J) / 단상성 360J 설정·충전 · 육안 확인 후 “모두 떨어졌습니다, 충격!”과 함께 방전 · 충격 직후 리듬 확인을 기다리지 말고 <b>즉시 가슴압박 재개</b>(안전 미확인 −2).</div></div>';
    if (sh.sub === 'oxy') {
      if (!sh.oxy) h += dhot('tcpr-shock', 'oxy', POS.sOxy.x, POS.sOxy.y, bubInner('🫧', '산소 분리', '산소 마스크·산소관을 환자 몸에서 떼어내기'), 'tcpr-bub', '산소 공급원을 환자 몸에서 분리');
      else h += placedMark(POS.sOxy.x, POS.sOxy.y, 'draftchk');
    } else if (sh.oxy) h += placedMark(POS.sOxy.x, POS.sOxy.y, 'draftchk');
    if (sh.sub === 'clear') {
      if (!sh.clear) h += dhot('tcpr-shock', 'clear', POS.sClear.x, POS.sClear.y, bubInner('✋', '모두 물러나세요', '“모두 떨어지세요!” 구령·육안 확인'), 'tcpr-bub', '모두 물러나세요(Clear!) 구령과 육안 확인');
      else h += placedMark(POS.sClear.x, POS.sClear.y, 'draftchk');
    } else if (sh.clear && sh.sub !== 'fire') h += placedMark(POS.sClear.x, POS.sClear.y, 'draftchk');
    if (sh.sub === 'fire') {
      if (!sh.fired) h += dhot('tcpr-shock', 'fire', POS.sFire.x, POS.sFire.y, bubInner('⚡', '충격 버튼', '“모두 떨어졌습니다, 충격!” — 방전'), 'tcpr-bub', '제세동 충격 버튼 누르기');
      else h += placedMark(POS.sFire.x, POS.sFire.y, 'spark');
    } else if (sh.fired) h += placedMark(POS.sFire.x, POS.sFire.y, 'spark');
    if (sh.sub !== 'done') {
      h += dhot('tcpr-shock-trap', 'live', POS.sTrap.x, POS.sTrap.y, bubInner('🚫', '안전확인 없이 방전', 'Clear 확인·산소 분리 없이 충전 즉시 방전 — 함정 −2'), 'tcpr-bub tcpr-bub-bad' + (sh.trap ? ' bad' : ''), '안전 확인 없이 방전 — 함정');
    }
    return h;
  }

  /* ── 9/11 즉시 압박 재개 · 2분 주기 재평가 · 에피네프린 ── */
  function overlayAfter() {
    var a = S.after, h = '';
    var st = (a.immediate ? '✓' : '○') + '즉시압박 ' + (a.cycle ? '✓' : '○') + '2분주기 ' + (a.quality ? '✓' : '○') + 'EtCO₂ ' + (a.cause ? '✓' : '○') + '5H·5T ' + (a.epi ? '✓' : '○') + '에피' + (afterEvType() ? ' ' + (a.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="tcpr-card tcpr-icard" id="tcpr-afcard">' +
      '<div class="t">🔄 즉시 압박 재개 · 2분 주기 재평가 · 에피네프린 연계</div>' +
      '<div class="tcpr-wdisp"><small>EtCO₂</small><b id="tcpr-afval">' + S.etco2v + '<em> mmHg</em></b><span>' + (S.etco2 ? 'CPR 질 <10mmHg 주의' : '정상 35~45mmHg · CPR 질 지표') + ' · 2분(5주기) 주기</span></div>';
    if (a.immediate && !a.cycle) h += '<div class="tcpr-vitsub">압박 재개 ✓ — 무대의 <b>[2분 교대·재평가]</b> 핫스팟을 누르세요.</div>';
    else if (a.cycle && !a.quality) h += '<div class="tcpr-vitsub">2분 주기 ✓ — 무대의 <b>[EtCO₂·질 평가]</b> 핫스팟을 누르세요.</div>';
    else if (a.quality && !a.cause) h += '<div class="tcpr-vitsub">질 평가 ✓ — 무대의 <b>[5H·5T 원인]</b> 핫스팟을 눌러 가역 원인을 확인하세요.</div>';
    else if (a.cause && !a.epi) h += '<div class="tcpr-vitsub">가역 원인 ✓ — <b>[에피네프린 1mg]</b> 아이템을 환자 구역(점선)으로 끌어다 투여하세요(3~5분마다·시각 기록).</div>';
    else h += '<div class="tcpr-vitsub">즉시 압박 재개·2분 주기 재평가·에피네프린 1mg IV 연계를 완료하세요.</div>';
    if (afterEvType() && afterEvRevealed()) {
      h += '<div class="tcpr-vitsub tcpr-warnline"><b>⚠ ' + esc(afterEvTitle()) + '</b></div>';
    }
    h += '<div class="tcpr-brph' + (afterReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="tcpr-note">충격 직후 리듬 확인을 기다리지 말고 <b>즉시 가슴압박 재개</b>(맥박 확인 위해 지체 금지 −2!) · 2분(5주기)마다 교대·리듬 재분석·맥박 확인(10초 이내) · 에피네프린 1mg IV를 3~5분마다 투여·시각 기록(압박 15초 중단 −2!) · EtCO₂ 정상 35~45mmHg, CPR 중 10mmHg 미만이면 압박 질·환기·기도 위치 점검 · 5H·5T(저산소·저혈량·저체온·전해질·약물 등) 가역 원인 확인.</div></div>';
    if (afterEvType() && afterEvRevealed()) {
      h += placedMark(POS.aImmediate.x, POS.aImmediate.y, 'cardiac');
      h += placedMark(POS.aCycle.x, POS.aCycle.y, 'draftchk');
      h += placedMark(POS.aQuality.x, POS.aQuality.y, 'draftchk');
      h += placedMark(POS.aCause.x, POS.aCause.y, 'record');
      h += placedMark(POS.epiZone.x, POS.epiZone.y, 'epi');
      if (!a.evOk) h += evHotHTML('tcpr-after-ev', afterEvOpts(), afterEvGood(), a.ev, a.evOk, evPos());
      return h;
    }
    if (!a.immediate) h += dhot('tcpr-after', 'immediate', POS.aImmediate.x, POS.aImmediate.y, bubInner('🫀', '즉시 압박 재개', '충격 직후 리듬 확인 없이 즉시 가슴압박 재개'), 'tcpr-bub', '즉시 가슴압박 재개');
    else h += placedMark(POS.aImmediate.x, POS.aImmediate.y, 'cardiac');
    if (a.immediate && !a.cycle) h += dhot('tcpr-after', 'cycle', POS.aCycle.x, POS.aCycle.y, bubInner('🔄', '2분 교대·재평가', '2분(5주기)마다 교대·리듬 재분석·맥박 확인(≤10초)'), 'tcpr-bub', '2분 주기 교대·재평가');
    else if (a.cycle) h += placedMark(POS.aCycle.x, POS.aCycle.y, 'draftchk');
    if (a.cycle && !a.quality) h += dhot('tcpr-after', 'quality', POS.aQuality.x, POS.aQuality.y, bubInner('📈', 'EtCO₂·질 평가', 'EtCO₂(정상 35~45)·파형으로 압박 질 점검·중단 최소화'), 'tcpr-bub', 'EtCO₂·파형으로 압박 질 점검');
    else if (a.quality) h += placedMark(POS.aQuality.x, POS.aQuality.y, 'draftchk');
    if (a.quality && !a.cause) h += dhot('tcpr-after', 'cause', POS.aCause.x, POS.aCause.y, bubInner('🔍', '5H·5T 원인', '저산소·저혈량·저체온·전해질·약물 등 가역 원인 확인'), 'tcpr-bub', '5H·5T 가역 원인 확인');
    else if (a.cause) h += placedMark(POS.aCause.x, POS.aCause.y, 'record');
    if (a.cause && !a.epi) {
      h += dzone(POS.epiZone.x, POS.epiZone.y, POS.epiZone.rx, POS.epiZone.ry, '에피 투여', 'tcpr-zone-epi');
      h += ditem('data-drag', 'epi', POS.epiItem.x, POS.epiItem.y, ic('epi'), '에피네프린 1mg', 'tcpr-di-epi');
    } else if (a.epi) h += placedMark(POS.epiZone.x, POS.epiZone.y, 'epi');
    h += dhot('tcpr-after-trap', 'pause15', POS.aTrap.x, POS.aTrap.y, bubInner('🚫', '에피 위해 15초 중단', '약물 투여를 위해 압박을 15초 멈춤 — 함정 −2'), 'tcpr-bub tcpr-bub-bad' + (a.trap ? ' bad' : ''), '에피네프린 투여를 위해 15초 압박 중단 — 함정');
    return h;
  }

  /* ── 10/11 ROSC 판정·소생 후 간호 / 소생 중단·마무리 손위생 ── */
  function overlayPost() {
    var p = S.post, h = '', hyDone = S.hygList.fin.count > 0;
    if (S.rosc) {
      var st = (p.airway ? '✓' : '○') + '기도·산소 ' + (p.vitals ? '✓' : '○') + '혈압·맥박 ' + (p.ecg ? '✓' : '○') + '12유도 ' + (p.temp ? '✓' : '○') + '체온 ' + (p.report ? '✓' : '○') + '보고 ' + (p.spo2Ok ? '✓' : '○') + 'SpO₂ ' + (hyDone ? '✓' : '○') + '마무리 손위생';
      h += '<div class="tcpr-card tcpr-icard" id="tcpr-pocard">' +
        '<div class="t">🫀 ROSC 판정 · 소생 후 간호 — 기도·산소·저혈압·12유도 ECG·체온관리</div>' +
        '<div class="tcpr-wdisp"><small>ROSC</small><b id="tcpr-poval">' + (p.spo2Ok ? 'SpO₂ ' + p.spo2Val + '%' : '자발순환회복') + '</b><span>BP ' + esc(S.bp) + ' mmHg · SpO₂ 92~98% · 12유도 ECG · 32~36℃</span></div>' +
        '<div class="tcpr-vitsub">생리적 징후와 맥박·호흡이 회복되었습니다 — 소생 후 간호 핫스팟 5개와 SpO₂ 슬라이더(92~98%), 마무리 손위생을 완료하세요.</div>';
      if (p.airway && !p.spo2Ok) {
        h += sliderHTML('spo2', SPO_MIN, SPO_MAX, p.spo2Val, 'SpO₂ 슬라이더') +
          '<div class="tcpr-vticks"><span>80</span><span>92</span><span>98</span><span>100%</span></div>' +
          '<div class="tcpr-vitsub">슬라이더로 <b>SpO₂ 목표(92~98%)</b>를 맞추세요 — 현재 <b id="tcpr-spo2cur">' + p.spo2Val + '%</b>.</div>';
      }
      h += '<button type="button" class="tcpr-cta tcpr-cardbtn' + (hyDone ? ' done' : '') + '" data-act="tcpr-hyg-fin" style="margin-top:4px;width:100%;justify-content:center;">' + (hyDone ? '마무리 손위생 완료 ✓' : '마무리 손위생 → (물과 비누 6단계)') + '</button>' +
        '<div class="tcpr-brph' + (postReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
        '<div class="tcpr-note">ROSC 후: 기도 확보·산소 공급(<b>SpO₂ 92~98%</b> 목표, 과산소증 주의) · 활력징후 사정·저혈압(수축기 &lt;90mmHg) 확인·수액·승압제 준비 · <b>12유도 ECG</b> · 체온관리(32~36℃)·혈당·신경학적 상태 확인 · 담당 의료진에게 ROSC 시각·경과 보고·인수인계 · 장갑을 벗고 물과 비누로 마무리 손위생 6단계.</div></div>';
      if (!p.airway) h += dhot('tcpr-post', 'airway', POS.poAirway.x, POS.poAirway.y, bubInner('🫁', '기도·산소', '기도 확보·산소 공급(SpO₂ 92~98% 목표)'), 'tcpr-bub', '기도 확보·산소 공급');
      else h += placedMark(POS.poAirway.x, POS.poAirway.y, 'bvm');
      if (p.airway && !p.vitals) h += dhot('tcpr-post', 'vitals', POS.poVitals.x, POS.poVitals.y, bubInner('🩺', '혈압·맥박', '활력징후 사정 · 저혈압(수축기 <90)·저관류 확인'), 'tcpr-bub', '활력징후 사정·저혈압 확인');
      else if (p.vitals) h += placedMark(POS.poVitals.x, POS.poVitals.y, 'cardiac');
      if (p.vitals && !p.ecg) h += dhot('tcpr-post', 'ecg', POS.poEcg.x, POS.poEcg.y, bubInner('📈', '12유도 ECG', '12유도 심전도 시행·ST분절·부정맥 확인·보고'), 'tcpr-bub', '12유도 심전도 시행');
      else if (p.ecg) h += placedMark(POS.poEcg.x, POS.poEcg.y, 'record');
      if (p.ecg && !p.temp) h += dhot('tcpr-post', 'temp', POS.poTemp.x, POS.poTemp.y, bubInner('🌡', '체온관리', '치료적 저체온 32~36℃ · 혈당·신경학적 상태 확인'), 'tcpr-bub', '체온관리 32~36℃·혈당·신경학적 상태');
      else if (p.temp) h += placedMark(POS.poTemp.x, POS.poTemp.y, 'thermo');
      if (p.temp && !p.report) h += dhot('tcpr-post', 'report', POS.poReport.x, POS.poReport.y, bubInner('📞', '보고·인수인계', '담당 의료진에게 ROSC 시각·경과·시행 내용 보고'), 'tcpr-bub', '담당 의료진에게 ROSC 보고·인수인계');
      else if (p.report) h += placedMark(POS.poReport.x, POS.poReport.y, 'phone');
      if (!p.spo2Ok) h += dhot('tcpr-post-trap', 'hyperoxia', POS.poTrap.x, POS.poTrap.y, bubInner('🚫', '과산소 100%', 'SpO₂ 100%로 최대한 높게 유지 — 함정 −2 (과산소증)'), 'tcpr-bub tcpr-bub-bad' + (p.trap ? ' bad' : ''), 'SpO₂ 100% 최대 유지 — 함정');
      return h;
    }
    var stt = (p.doc ? '✓' : '○') + 'DNR확인 ' + (p.fam ? '✓' : '○') + '보호자지지 ' + (p.gear ? '✓' : '○') + '장비정리 ' + (p.rep ? '✓' : '○') + '사망보고 ' + (p.rec ? '✓' : '○') + '기록' + (postEvType() ? ' ' + (p.evOk ? '✓' : '○') + '대응' : '') + ' ' + (hyDone ? '✓' : '○') + '마무리 손위생';
    h += '<div class="tcpr-card tcpr-icard" id="tcpr-pocard">' +
      '<div class="t">🕯 소생 중단 · 기록 · 보호자 지지 · 장비 정리 · 마무리 손위생</div>' +
      '<div class="tcpr-wdisp"><small>중단</small><b id="tcpr-poval">DNR 확인</b><span>문서·의료진 확인 · 기록 · 보호자 지지 · 장비 정리</span></div>' +
      '<div class="tcpr-vitsub">' + esc(postEvTitle()) + '</div>';
    if (postEvRevealed()) {
      h += '<div class="tcpr-vitsub tcpr-warnline"><b>⚠ ' + esc(postEvTitle()) + '</b></div>';
    }
    h += '<button type="button" class="tcpr-cta tcpr-cardbtn' + (hyDone ? ' done' : '') + '" data-act="tcpr-hyg-fin" style="margin-top:4px;width:100%;justify-content:center;">' + (hyDone ? '마무리 손위생 완료 ✓' : '마무리 손위생 → (물과 비누 6단계)') + '</button>' +
      '<div class="tcpr-brph' + (postReady() ? ' ok' : '') + '">' + esc(stt) + '</div>' +
      '<div class="tcpr-note">DNR 문서·의료진 확인 후 소생 중단: 중단 결정 시각 기록 · 보호자에게 사정·경과를 설명하고 지지·애도 간호 · 장비(패드·제세동기·산소) 제거·정리 · 담당 의료진에게 사망 확인·기록·보고 인계 · 장갑을 벗고 물과 비누로 마무리 손위생 6단계 · 모든 시행 내용과 중단 시각을 기록.</div></div>';
    if (postEvRevealed()) {
      h += placedMark(POS.ptDoc.x, POS.ptDoc.y, 'record');
      h += placedMark(POS.ptFamily.x, POS.ptFamily.y, 'phone');
      h += placedMark(POS.ptCare.x, POS.ptCare.y, 'draftchk');
      h += placedMark(POS.ptReport.x, POS.ptReport.y, 'phone');
      h += placedMark(POS.ptRecord.x, POS.ptRecord.y, 'record');
      if (!p.evOk) h += evHotHTML('tcpr-post-ev', postEvOpts(), postEvGood(), p.ev, p.evOk, evPos());
      return h;
    }
    if (!p.doc) h += dhot('tcpr-post-t', 'doc', POS.ptDoc.x, POS.ptDoc.y, bubInner('📄', 'DNR 문서·확인', '사전연명의료의향서·의료진 확인·중단 시각 기록'), 'tcpr-bub', 'DNR 문서·의료진 확인');
    else h += placedMark(POS.ptDoc.x, POS.ptDoc.y, 'record');
    if (p.doc && !p.fam) h += dhot('tcpr-post-t', 'fam', POS.ptFamily.x, POS.ptFamily.y, bubInner('🤝', '보호자 지지', '사정·경과 설명 · 지지·애도 간호'), 'tcpr-bub', '보호자에게 설명·지지·애도 간호');
    else if (p.fam) h += placedMark(POS.ptFamily.x, POS.ptFamily.y, 'phone');
    if (p.fam && !p.gear) h += dhot('tcpr-post-t', 'gear', POS.ptCare.x, POS.ptCare.y, bubInner('🧰', '장비 정리', '패드·제세동기·산소 제거·정리 · 존엄한 돌봄'), 'tcpr-bub', '장비 제거·정리');
    else if (p.gear) h += placedMark(POS.ptCare.x, POS.ptCare.y, 'draftchk');
    if (p.gear && !p.rep) h += dhot('tcpr-post-t', 'rep', POS.ptReport.x, POS.ptReport.y, bubInner('📞', '사망 확인·보고', '담당 의료진에게 사망 확인·기록·보고 인계'), 'tcpr-bub', '담당 의료진에게 사망 확인·보고');
    else if (p.rep) h += placedMark(POS.ptReport.x, POS.ptReport.y, 'phone');
    if (p.rep && !p.rec) h += dhot('tcpr-post-t', 'rec', POS.ptRecord.x, POS.ptRecord.y, bubInner('🗒', '기록', '모든 시행 내용과 중단 시각을 간호기록지에 기록'), 'tcpr-bub', '시행 내용·중단 시각 기록');
    else if (p.rec) h += placedMark(POS.ptRecord.x, POS.ptRecord.y, 'record');
    h += dhot('tcpr-post-ttrap', 'glove', POS.ptTrap.x, POS.ptTrap.y, bubInner('🚫', '손위생 없이 마무리', '장갑만 벗고 손위생 없이 마무리 — 함정 −2'), 'tcpr-bub tcpr-bub-bad' + (p.trap ? ' bad' : ''), '장갑만 벗고 손위생 없이 마무리 — 함정');
    return h;
  }

  function recordStepCardHTML() {
    return '<div class="tcpr-card tcpr-icard tcpr-recstep" id="tcpr-recstep">' +
      '<div class="t">🗒 CPR 간호기록지 작성</div>' +
      '<div class="tcpr-vitsub">발견 시각·호출 시각·압박 시작·리듬 변화(' + esc(rhythmShort()) + ')·제세동 에너지/시각/횟수·투여 약물·ROSC 시각/경과·팀 구성을 기록하세요.</div>' +
      '<button type="button" class="tcpr-cta tcpr-cardbtn" data-act="tcpr-open-record">간호기록지 작성 →</button></div>';
  }

  /* ═══════════════════════════════════════════════════════════════
     v2.60.1 — 슬라이더(가슴압박 깊이·속도 · 제세동 에너지 · SpO₂) · 홀드(맥박 확인·복창·압박 리듬·호흡·리듬 분석·충전) · 루프
     ═══════════════════════════════════════════════════════════════ */
  function sliderFromClient(kind, cx) {
    if (!S) return;
    var tr = document.getElementById('tcpr-' + kind + 'track'); if (!tr) return;
    var r = tr.getBoundingClientRect(); if (r.width < 10) return;
    var f = clamp((cx - r.left) / r.width, 0, 1);
    var kn = document.getElementById('tcpr-' + kind + 'knob'); if (kn) kn.style.left = (f * 100).toFixed(1) + '%';
    var fl = document.getElementById('tcpr-' + kind + 'fill'); if (fl) fl.style.width = (f * 100).toFixed(1) + '%';
    if (kind === 'depth') {
      var v1 = Math.round(DEP_MIN + f * (DEP_MAX - DEP_MIN));
      S.compress.depthVal = v1; S.compress.depthSet = true;
      var e1 = document.getElementById('tcpr-depthcur'); if (e1) e1.textContent = (v1 / 10).toFixed(1) + 'cm';
    } else if (kind === 'rate') {
      var v2 = Math.round(RATE_MIN + f * (RATE_MAX - RATE_MIN));
      S.compress.rateVal = v2; S.compress.rateSet = true;
      var e2 = document.getElementById('tcpr-ratecur'); if (e2) e2.textContent = v2 + '회/분';
    } else if (kind === 'energy') {
      var v3 = Math.round(EN_MIN + f * (EN_MAX - EN_MIN));
      S.shock.energyVal = v3; S.shock.energySet = true;
      var e3 = document.getElementById('tcpr-energycur'); if (e3) e3.textContent = v3 + 'J';
    } else if (kind === 'spo2') {
      var v4 = Math.round(SPO_MIN + f * (SPO_MAX - SPO_MIN));
      S.post.spo2Val = v4; S.post.spo2Set = true;
      var e4 = document.getElementById('tcpr-spo2cur'); if (e4) e4.textContent = v4 + '%';
    }
  }
  function sliderCheck(kind) {
    if (!S) return;
    if (kind === 'depth') {
      var c = S.compress; if (!c.depthSet) return;
      var ok1 = depthOkOf(Number(c.depthVal)); c.depthOk = ok1;
      if (ok1) { fx('tap'); toast('가슴압박 깊이 ' + (c.depthVal / 10).toFixed(1) + 'cm ✓ — 이제 속도를 맞추세요', 'ok'); c.sub = 'rate'; }
      else { fx('warn'); toast('깊이가 맞지 않습니다 — ' + (S.peds ? '소아 약 5cm' : '성인 5~6cm') + '로 맞추세요 (현재 ' + (c.depthVal / 10).toFixed(1) + 'cm)', 'info'); }
    } else if (kind === 'rate') {
      var c2 = S.compress; if (!c2.rateSet) return;
      var ok2 = rateOkOf(Number(c2.rateVal)); c2.rateOk = ok2;
      if (ok2) { fx('tap'); toast('가슴압박 속도 ' + c2.rateVal + '회/분 ✓ — 이제 리듬을 유지하세요', 'ok'); c2.sub = 'hold'; }
      else { fx('warn'); toast('속도가 맞지 않습니다 — 100~120회/분으로 맞추세요 (현재 ' + c2.rateVal + '회/분)', 'info'); }
    } else if (kind === 'energy') {
      var sh = S.shock; if (!sh.energySet) return;
      var ok3 = energyOkOf(Number(sh.energyVal)); sh.energyOk = ok3;
      if (ok3) { fx('tap'); toast('제세동 에너지 ' + sh.energyVal + 'J 설정 ✓ — 이제 충전하세요', 'ok'); sh.sub = 'charge'; }
      else { fx('warn'); toast('에너지가 맞지 않습니다 — 이상성 120~200J(200J 목표)·단상성 360J (현재 ' + sh.energyVal + 'J)', 'info'); }
    } else if (kind === 'spo2') {
      var p = S.post; if (!p.spo2Set) return;
      var ok4 = spo2OkOf(Number(p.spo2Val)); p.spo2Ok = ok4;
      if (ok4) { fx('tap'); toast('SpO₂ ' + p.spo2Val + '% ✓ — 목표 92~98% 유지', 'ok'); }
      else { fx('warn'); toast('SpO₂ 목표는 92~98%입니다 — 과산소증(100%)도 주의 (현재 ' + p.spo2Val + '%)', 'info'); }
    }
    paintOverlay(); paintCta(); instRefresh();
  }
  function holdRelease(silent) {
    if (!S || !S.hold) return;
    var hk = S.hold.k; S.hold = null;
    var reset = false, msg = '';
    if (hk === 'pulse' && S.check && !S.check.pulse) { S.check.pulseHold = 0; reset = true; msg = '꾹 누르고 있어야 경동맥 맥박·호흡을 확인합니다 — 1초 이상 유지(10초 이내)'; }
    if (hk === 'loop' && S.team && !S.team.loop) { S.team.loopHold = 0; reset = true; msg = '꾹 누르고 있어야 지명·복창(폐쇄루프) 확인이 완료됩니다 — 1초 이상 유지'; }
    if (hk === 'comp' && S.compress && !S.compress.holdDone) { S.compress.hold = 0; reset = true; msg = '꾹 누르고 있어야 가슴압박 리듬이 유지됩니다 — 1초 이상 유지'; }
    if (hk === 'breath' && S.vent && !S.vent.breath) { S.vent.hold = 0; reset = true; msg = '꾹 누르고 있어야 1초 이상 호흡이 유지됩니다 — 1초 이상 유지'; }
    if (hk === 'pause' && S.rhythmSt && !S.rhythmSt.pause) { S.rhythmSt.pauseHold = 0; reset = true; msg = '꾹 누르고 있어야 압박이 일시 중단되고 리듬 분석이 시작됩니다 — 1초 이상 유지'; }
    if (hk === 'charge' && S.shock && !S.shock.charged) { S.shock.chargeHold = 0; reset = true; msg = '꾹 누르고 있어야 충전됩니다 — 1초 이상 유지'; }
    var hb = document.querySelector('.tcpr-holdbtn.holding'); if (hb) hb.classList.remove('holding');
    if (reset) { if (!silent) toast(msg, 'info'); paintOverlay(); instRefresh(); }
  }
  function holdDoneFx(k) {
    if (k === 'pulse') {
      S.check.pulse = true; fx('tap');
      toast('경동맥 맥박·호흡 10초 이내 확인 ✓ — 맥박 없음·호흡 없음: 심정지! 코드블루를 호출하세요', 'warn');
    } else if (k === 'loop') {
      S.team.loop = true; fx('tap');
      toast('지명·복창(폐쇄루프) 확인 ✓ — 담당자 “확인했습니다”', 'ok');
    } else if (k === 'comp') {
      S.compress.holdDone = true; S.compress.sub = 'recoil'; fx('tap');
      toast('가슴압박 리듬 유지 ✓ — 이제 [완전 이완]·[2분 교대] 핫스팟을 누르세요', 'ok');
    } else if (k === 'breath') {
      S.vent.breath = true; S.vent.sub = 'done'; fx('tap');
      toast('1초 이상 호흡 유지 ✓ — 가슴이 적당히 올라오게 환기', 'ok');
    } else if (k === 'pause') {
      S.rhythmSt.pause = true; S.rhythmSt.sub = 'wave'; fx('tap');
      toast('압박 일시 중단 ✓ (10초 이내) — 이제 모니터 파형을 판독하세요', 'ok');
    } else if (k === 'charge') {
      S.shock.charged = true; S.shock.sub = 'clear'; fx('tap');
      toast('충전 완료 ✓ — 「모두 물러나세요(Clear)!」 확인 후 방전하세요', 'ok');
    }
    paintOverlay(); paintCta(); instRefresh();
  }
  function updateLive(dt) {
    if (!S || !M) return;
    dt = dt || 0;
    if (!S.hold) return;
    var hk = S.hold.k, sid = STEPS[curStepIdx()].id;
    var cur = 0, fin = false, bar = null;
    if (hk === 'pulse') {
      if (sid !== 'check' || S.check.pulse) { S.hold = null; return; }
      S.check.pulseHold = Math.min(HOLD_DUR, (S.check.pulseHold || 0) + dt); cur = S.check.pulseHold; fin = cur >= HOLD_DUR;
      bar = document.getElementById('tcpr-hold-pulse-bar'); if (bar) bar.style.width = Math.round(cur / HOLD_DUR * 100) + '%';
    } else if (hk === 'loop') {
      if (sid !== 'team' || S.team.loop) { S.hold = null; return; }
      S.team.loopHold = Math.min(HOLD_DUR, (S.team.loopHold || 0) + dt); cur = S.team.loopHold; fin = cur >= HOLD_DUR;
      bar = document.getElementById('tcpr-hold-loop-bar'); if (bar) bar.style.width = Math.round(cur / HOLD_DUR * 100) + '%';
    } else if (hk === 'comp') {
      if (sid !== 'compress' || S.compress.holdDone) { S.hold = null; return; }
      S.compress.hold = Math.min(HOLD_DUR, (S.compress.hold || 0) + dt); cur = S.compress.hold; fin = cur >= HOLD_DUR;
      bar = document.getElementById('tcpr-hold-comp-bar'); if (bar) bar.style.width = Math.round(cur / HOLD_DUR * 100) + '%';
    } else if (hk === 'breath') {
      if (sid !== 'vent' || S.vent.breath) { S.hold = null; return; }
      S.vent.hold = Math.min(HOLD_DUR, (S.vent.hold || 0) + dt); cur = S.vent.hold; fin = cur >= HOLD_DUR;
      bar = document.getElementById('tcpr-hold-breath-bar'); if (bar) bar.style.width = Math.round(cur / HOLD_DUR * 100) + '%';
    } else if (hk === 'pause') {
      if (sid !== 'rhythm' || S.rhythmSt.pause) { S.hold = null; return; }
      S.rhythmSt.pauseHold = Math.min(HOLD_DUR, (S.rhythmSt.pauseHold || 0) + dt); cur = S.rhythmSt.pauseHold; fin = cur >= HOLD_DUR;
      bar = document.getElementById('tcpr-hold-pause-bar'); if (bar) bar.style.width = Math.round(cur / HOLD_DUR * 100) + '%';
    } else if (hk === 'charge') {
      if (sid !== 'shock' || S.shock.charged) { S.hold = null; return; }
      S.shock.chargeHold = Math.min(HOLD_DUR, (S.shock.chargeHold || 0) + dt); cur = S.shock.chargeHold; fin = cur >= HOLD_DUR;
      bar = document.getElementById('tcpr-hold-charge-bar'); if (bar) bar.style.width = Math.round(cur / HOLD_DUR * 100) + '%';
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
    var f = document.querySelector('.tcpr-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.tcpr-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('tcpr-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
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
    var h = '<div class="tcpr-cover" id="tcpr-hyg-cover"><div class="tcpr-hygcard">' +
      '<div class="tcpr-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="tcpr-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="tcpr-hyg-body">' +
        '<div class="tcpr-hyg-frame" id="tcpr-hyg-frame" data-method="' + esc(hy.method || 'soap') + '">' +
          '<svg class="tcpr-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="tcpr-hyg-img" id="tcpr-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="tcpr-hyg-ring" id="tcpr-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="tcpr-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="tcpr-hyg-step">' + methodName + '</div><div class="tcpr-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="tcpr-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="tcpr-hyg-cta"><button type="button" data-act="tcpr-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="tcpr-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="tcpr-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="tcpr-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="tcpr-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="tcpr-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="tcpr-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, e = S.emr || {};
    return '<div class="tcpr-emr" id="tcpr-emr"><div class="tcpr-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="tcpr-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="tcpr-emr-sec"><div class="h">대상자</div>' +
        '<div class="tcpr-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + sexTxt() + ')</b></div>' +
        '<div class="tcpr-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="tcpr-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="tcpr-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="tcpr-emr-row"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div>' +
        '<div class="tcpr-emr-row"><span>모니터 리듬</span><b>' + esc(rhythmDesc()) + '</b></div>' +
        (S.pacemaker ? '<div class="tcpr-emr-row"><span>삽입 기기</span><b>좌상흉부 영구 페이스메이커 — 패드는 2.5cm 이상 떨어뜨려 부착</b></div>' : '') +
        (S.nitroPatch ? '<div class="tcpr-emr-row"><span>피부 패치</span><b>우측 쇄골하 니트로글리세린 패치 — 제거 후 피부를 닦고 패드 부착</b></div>' : '') +
        (S.dnr ? '<div class="tcpr-emr-row"><span>사전연명의료</span><b>가족 “연명치료 안 하기로 했어요” — DNR 문서·의료진 확인 필요(확인 전 CPR 시작)</b></div>' : '') +
        (S.peds ? '<div class="tcpr-emr-row"><span>대상 구분</span><b>학령기 소아 — 가슴압박 약 5cm(흉곽 1/3) · 2인 구조자 15:2</b></div>' : '') +
        (S.pregnant ? '<div class="tcpr-emr-row"><span>특이 사항</span><b>임신 34주 — 가슴압박 유지 + 자궁좌측이동 · 산부인과 호출</b></div>' : '') +
        (S.etco2 ? '<div class="tcpr-emr-row"><span>EtCO₂</span><b>8mmHg 지속(낮음) — 압박 질·깊이·속도·환기·기도 위치 점검</b></div>' : '') + '</div>' +
      '<div class="tcpr-emr-sec"><div class="h">처방 · 팀 CPR 기준</div>' +
        '<div class="tcpr-emr-rx">' + esc(S.rxText) + '</div>' +
        (e.order ? '<div class="tcpr-emr-row" style="margin-top:4px;"><span>처방</span><b>' + esc(e.order) + '</b></div>' : '') +
        (e.note ? '<div class="tcpr-emr-row"><span>메모</span><b>' + esc(e.note) + '</b></div>' : '') +
        '<div class="tcpr-emr-row"><span>물품 준비</span><b>수동 제세동기·모니터·제세동 패드(전극·패들)·BVM(백밸브마스크)·산소 공급 라인·백보드·응급카트·구강인두 기도유지기(OPA)·흡인기·스톱워치·청결 장갑·손소독제·간호기록지 (함정: 방전된 제세동기·백보드 누락·산소 미연결)</b></div>' +
        '<div class="tcpr-emr-row"><span>초기 사정·호출</span><b>현장 안전 확인 → 어깨 두드려 반응 확인 → 경동맥 맥박·호흡 동시 10초 이내 확인 → 코드블루(응급팀) 호출·수동 제세동기·응급카트 요청 → 단단한 바닥(백보드) 앙와위·가슴 노출</b></div>' +
        '<div class="tcpr-emr-row"><span>팀 역할</span><b>압박자(1번)·기도/환기(2번)·제세동기/리듬 분석·기록자·약물/IV 담당 — 지명·복창(폐쇄루프, Closed-loop) 의사소통</b></div>' +
        '<div class="tcpr-emr-row"><span>고품질 가슴압박</span><b>흉골 하반부(양유두 사이) · 성인 5~6cm · 100~120회/분 · 완전 이완 · 압박 중단 &lt;10초 · 2분(5주기)마다 교대 · 소아 약 5cm(흉곽 1/3) · 임신부 자궁좌측이동</b></div>' +
        '<div class="tcpr-emr-row"><span>기도·BVM 환기</span><b>OPA·머리 젖히기·턱 들기 · BVM E-C 클램프·산소 연결 · 전문기도기 삽입 전 30:2(소아 2인 15:2) · 1회 호흡 1초 이상 · 과환기 금지 · 전문기도기 삽입 후 6초마다 1회(분당 10회)</b></div>' +
        '<div class="tcpr-emr-row"><span>패드 부착</span><b>우측 쇄골하(우상흉부)·좌측 전겨드랑이선(좌하흉부) · 가슴 물기 제거 · 니트로글리세린 패치 제거 · 페이스메이커 2.5cm 회피 · 케이블 연결</b></div>' +
        '<div class="tcpr-emr-row"><span>리듬 분석</span><b>압박 10초 이내 일시 중단 · 충격 가능 리듬 심실세동(VF)/무맥성 심실빈맥(pVT) vs 충격 불가 리듬 무수축(Asystole)/무맥성 전기활동(PEA)</b></div>' +
        '<div class="tcpr-emr-row"><span>안전 확인·제세동</span><b>「모두 물러나세요(Clear)!」 구령·육안 확인 · 산소 공급원 분리 · 이상성 120~200J / 단상성 360J · 충격 직후 즉시 가슴압박 재개 · 충격 불가 리듬은 즉시 압박 재개·에피네프린 3~5분마다</b></div>' +
        '<div class="tcpr-emr-row"><span>재평가·질 관리</span><b>2분(5주기)마다 교대·리듬 재분석·맥박 확인(10초 이내) · 에피네프린 1mg IV 3~5분마다 · EtCO₂ 정상 35~45mmHg, CPR 중 &lt;10mmHg 시 압박 질·환기·기도 위치 점검 · 5H·5T 가역 원인</b></div>' +
        '<div class="tcpr-emr-row"><span>ROSC·소생 후 간호</span><b>생리적 징후·맥박/호흡 10초 이내 확인 → ROSC · 기도 확보·산소(SpO₂ 92~98%) · 저혈압(수축기 &lt;90mmHg)·12유도 ECG·체온관리(32~36℃)·혈당·신경학적 사정·보고</b></div>' +
        '<div class="tcpr-emr-row"><span>소생 중단·마무리</span><b>DNR 문서·의료진 확인 후 중단 · 중단 시각 기록 · 보호자 지지·애도 간호 · 장비 제거·정리 · 사망 확인·보고 · 장갑 벗고 마무리 손위생 6단계 · CPR 간호기록지</b></div></div>' +
      '</div>';
  }
  function ccLine() {
    var c = String((S.patient && S.patient.cc) || '').trim();
    if (/호소함/.test(c)) return c;
    var inner = c.replace(/^[…\.\s]+/, '').replace(/^\(/, '').replace(/\)$/, '').trim();
    if (!inner) inner = '의식 없음·호흡 없음·맥박 없음';
    return inner + ' 상태로 발견되어 심정지 팀 CPR 시행함';
  }
  function shockDesc() {
    if (!S.shockable) return '충격 불가 리듬(' + rhythmShort() + ') — 제세동 시행하지 않음 · 즉시 가슴압박 재개·에피네프린 3~5분마다';
    return '이상성 200J(120~200J) · 1회 · ' + (S.times.shock || '—') + ' — 충격 직후 즉시 가슴압박 재개';
  }
  function drugDesc() {
    var s = '에피네프린 1mg IV · ' + (S.times.epi || '—') + ' (3~5분마다 반복)';
    if (S.anaphylaxis) s += ' · 아나필락시스: 에피네프린 IM·산소·수액 병행';
    return s;
  }
  function roscDesc() {
    if (!S.rosc) return '소생 중단 — DNR 문서·의료진 확인 후 중단 · 중단 시각 기록 · 보호자 지지·장비 정리';
    var s = 'ROSC ' + (S.times.rosc || '—') + ' — 생리적 징후·맥박/호흡 10초 이내 확인, BP ' + S.bp + 'mmHg · 소생 후 간호(기도·산소 SpO₂ 92~98%·12유도 ECG·체온관리) 시행';
    if (S.hypothermia) s += ' · 저체온(' + Number(S.temp).toFixed(1) + '℃) 보온·재가온 준비';
    if (S.drowning) s += ' · 익수: 젖은 옷 제거·보온';
    if (S.pregnant) s += ' · 임신 34주: 자궁좌측이동·산부인과 협진';
    if (S.peds) s += ' · 소아: 약 5cm 압박·15:2 환기';
    return s;
  }
  function teamDesc() {
    return '압박자(1번)·기도/환기(2번)·제세동기/리듬 분석·기록자·약물/IV 담당 — 지명·복창(폐쇄루프) 의사소통';
  }
  function vitalsRowText() {
    if (!S.rosc) return '무맥박·무호흡(심정지) — DNR 문서·의료진 확인 후 소생 중단';
    return 'ROSC 후 BP ' + S.bp + 'mmHg · HR 96~112회/분 · RR 14~20회/분 · SpO₂ 94~97%(92~98% 목표) · BT ' + Number(S.temp).toFixed(1) + '℃';
  }
  function respTextOf() {
    if (!S.rosc) return 'DNR 문서·의료진 확인 후 소생술 중단 — 보호자에게 사정·경과 설명·지지·애도 간호, 장비 정리, 이상 반응 없음';
    var base = 'ROSC 확인(맥박·호흡 회복) — 기도 확보·산소 공급(SpO₂ 92~98%), BP ' + S.bp + 'mmHg(저혈압 확인), 12유도 ECG·체온관리 시행, 담당 의료진 보고·인수인계, 이상 반응 관찰 중';
    if (S.hypothermia) return '저체온 심정지(' + Number(S.temp).toFixed(1) + '℃) — CPR·제세동 유지하며 젖은 옷 제거·보온·재가온 후 ' + base;
    if (S.drowning) return '익수 후 심정지 — 젖은 옷 제거·보온·가슴 물기 제거 후 패드 부착·CPR 시행, ' + base;
    if (S.pregnant) return '임신 34주 — 가슴압박 유지·자궁좌측이동·산부인과 협진, ' + base;
    if (S.peds) return '학령기 소아 — 약 5cm 압박·2인 15:2 환기·제세동 적용, 보호자 배려·역할 지정, ' + base;
    if (S.anaphylaxis) return '아나필락시스 심정지 — 에피네프린 IM·산소·수액 처방 준비·보고, ' + base;
    if (S.overdose) return '약물 과다복용 — 머리 옆으로 분비물 배출·기도 확인하며 CPR 유지, ' + base;
    if (S.etco2) return 'EtCO₂ 8mmHg → 압박 질·환기·기도 위치 점검·2분 교대 후 EtCO₂ 상승, ' + base;
    return base;
  }
  function recordRespList() {
    var first = respTextOf();
    var out = [first];
    var extra = S.rosc ? RECORD_RESPS_ROSC : RECORD_RESPS_TERM;
    extra.forEach(function (t) { if (t !== first && out.indexOf(t) < 0) out.push(t); });
    return out;
  }
  function recordHTML() {
    var r = S.record, p = S.patient;
    var RCHECKS = recordChecks();
    var doneN = r.checks.filter(Boolean).length;
    var h = '<div class="tcpr-cover" id="tcpr-rec-cover"><div class="tcpr-record">' +
      '<div class="tcpr-rec-hd"><b>🗒 간호기록지 · BLS·제세동기 심화(팀 CPR)</b><span class="stamp">' + stampText() + '</span><button type="button" class="x" data-act="tcpr-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;color:#24383c;">×</button></div>' +
      '<div class="tcpr-rec-body">' +
        '<div class="tcpr-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(sexTxt()) + ' · ' + p.age + '세)</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="tcpr-rec-cc"><span>주호소(c.c)</span><b>' + esc(ccLine()) + '</b></div>' +
        '<div class="tcpr-rec-sec"><div class="lb">CPR 간호기록 <em>직접 확인·수행한 내용</em></div><div class="tcpr-rec-grid">' +
          '<div class="tcpr-rec-field"><span>처방 · 진단</span><b>' + esc(rxSummary()) + ' · ' + esc(p.dx) + '</b></div>' +
          '<div class="tcpr-rec-field"><span>발견 · 호출 · 압박 시작 시각</span><b>발견 ' + esc(S.times.start) + ' · 호출 ' + esc(S.times.call || '—') + ' · 압박 시작 ' + esc(S.times.comp || '—') + '</b></div>' +
          '<div class="tcpr-rec-field"><span>리듬 변화</span><b>' + esc(rhythmDesc()) + '</b></div>' +
          '<div class="tcpr-rec-field"><span>제세동 에너지 · 시각 · 횟수</span><b>' + esc(shockDesc()) + '</b></div>' +
          '<div class="tcpr-rec-field"><span>투여 약물</span><b>' + esc(drugDesc()) + '</b></div>' +
          '<div class="tcpr-rec-field"><span>ROSC 시각 · 경과</span><b>' + esc(roscDesc()) + '</b></div>' +
          '<div class="tcpr-rec-field"><span>팀 구성</span><b>' + esc(teamDesc()) + '</b></div>' +
          '<div class="tcpr-rec-field"><span>활력징후 · SpO₂</span><b>' + esc(vitalsRowText()) + '</b></div>' +
          '<div class="tcpr-rec-field"><span>보호자 반응 · 합병증</span><b>' + esc(respTextOf()) + '</b></div>' +
          '<div class="tcpr-rec-field"><span>마무리</span><b>마무리 손위생(6단계) · 장비 정리 · 담당 의료진 보고·인수인계</b></div>' +
        '</div></div>' +
        '<div class="tcpr-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RCHECKS.length + '</em></div><div class="tcpr-rec-checks">';
    RCHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="tcpr-rec-check' + (on ? ' on' : '') + '" data-act="tcpr-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="tcpr-rec-sec"><div class="lb">보호자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="tcpr-rec-resps">';
    recordRespList().forEach(function (t) { h += '<button type="button" class="tcpr-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="tcpr-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="tcpr-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="tcpr-rec-note" id="tcpr-rec-note" rows="2" placeholder="특이사항·인수인계 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="tcpr-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="tcpr-rec-submit"' + (doneN === RCHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var abortMsg = '';
    var h = '<div class="tcpr-cover" id="tcpr-res-cover"><div class="tcpr-result">' +
      '<div class="tcpr-res-top">' +
        '<div class="tcpr-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="tcpr-res-title"><div class="k">확장 임상 술기 29번 · BLS·제세동기 심화(팀 CPR)</div><h2>29 BLS·제세동기 심화(팀 CPR)</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="tcpr-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="tcpr-res-body">' + abortMsg +
        '<div class="tcpr-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="tcpr-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="tcpr-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="tcpr-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="tcpr-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="tcpr-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      (window.NS_CLINICAL_TIPS ? NS_CLINICAL_TIPS.simResultHTML(29) : '') +
      '<div class="tcpr-res-ft"><button type="button" class="retry" data-act="tcpr-retry">다시 연습하기</button><button type="button" class="exit" data-act="tcpr-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="tcpr-cover tcpr-exitcover" id="tcpr-exitcover"><div class="tcpr-exitcard" role="dialog" aria-modal="true" aria-labelledby="tcpr-exit-title">' +
      '<div class="tcpr-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="tcpr-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="tcpr-exit-actions"><button type="button" class="stay" data-act="tcpr-exit-stay">계속 연습</button><button type="button" class="leave" data-act="tcpr-exit-leave">나가기</button></div>' +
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
    var __hi = M.refs.fx.querySelector('#tcpr-hyg-img');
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
    if (id === 'team') S.team = newTeam();
    if (id === 'compress') S.compress = newCompress();
    if (id === 'vent') S.vent = newVent();
    if (id === 'pads') S.pads = newPads();
    if (id === 'rhythm') S.rhythmSt = newRhythm();
    if (id === 'shock') S.shock = newShock();
    if (id === 'after') S.after = newAfter();
    if (id === 'post') S.post = newPost();
    if (id === 'recordstep') S.record = newRecord();
    S.lastStepAt = Date.now();
    try { if (M && M.refs && M.refs.toasts) M.refs.toasts.innerHTML = ''; } catch (eT) {}
    paintAll();
  }
  function completeStep(msg) {
    if (!S || S.done || S.complete) return;
    fx('ok');
    var i = curStepIdx();
    if (i === 1 && !S.times.call) S.times.call = hhmmNow();
    if (i === 3 && !S.times.comp) S.times.comp = hhmmNow();
    if (i === 7 && S.shockable && !S.times.shock) S.times.shock = hhmmNow();
    if (i === 8 && !S.times.epi) S.times.epi = hhmmNow();
    if (i === 9 && S.rosc && !S.times.rosc) S.times.rosc = hhmmNow();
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(29, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(), aborted: '',
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(29, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__TCPRSIM_SESSION = { key: (window.__TCPRSIM_SESSION && window.__TCPRSIM_SESSION.key) || '29tcpr|practice', S: S };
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
    M.homeBtn = M.root.querySelector('.tcpr-home');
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
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'tcpr-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'tcpr-hyg-cover') { closeHyg(); return; }
    if (t.id === 'tcpr-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.tcpr-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.tcpr-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#tcpr-fx')) return;
    if (S.complete && t.closest && t.closest('#tcpr-frame')) return;
    if (S.done) return;
    if (t.closest && t.closest('.tcpr-tray-item')) return;
    /* ── 무대 드래그 아이템 ── */
    var di = t.closest && t.closest('.tcpr-ditem');
    if (di) {
      if (S.complete) return;
      var dk = di.getAttribute('data-drag');
      if (dk) { S.drag = { mode: 'ditem', k: dk, x0: e.clientX, y0: e.clientY, moved: false, icon: dragIcon(dk) }; try { e.preventDefault(); } catch (erJ) {} return; }
    }
    /* ── 문지름 구역 (패드 부착 전 가슴 물기·땀 닦기) ── */
    var scz = t.closest && t.closest('.tcpr-scrubzone');
    if (scz) {
      var sk = scz.getAttribute('data-scrub');
      var okScrub = (sk === 'padsdry' && id0() === 'pads' && S.pads.sub === 'clean' && !S.pads.dry);
      if (okScrub) {
        var uvS0 = uvFromClient(e.clientX, e.clientY);
        S.drag = { mode: 'scrub', kind: sk, lu: uvS0 ? uvS0.u : null, lv: uvS0 ? uvS0.v : null };
        try { e.preventDefault(); } catch (erS) {}
      }
      return;
    }
    /* ── 홀드 버튼 (맥박 확인·복창·압박 리듬·호흡·리듬 분석·충전) ── */
    var hb = t.closest && t.closest('.tcpr-holdbtn, .tcpr-dhot[data-hold]');
    if (hb) {
      if (S.complete) return;
      var hk = hb.getAttribute('data-hold');
      if (hk === 'pulse' && (S.hygList.main.count < 1 || !S.check.response)) return;
      S.hold = { k: hk, id: e.pointerId == null ? 1 : e.pointerId };
      hb.classList.add('holding');
      try { e.preventDefault(); } catch (erH) {}
      return;
    }
    /* ── 슬라이더 (가슴압박 깊이·속도 · 제세동 에너지 · SpO₂) ── */
    var slEl = t.closest && t.closest('.tcpr-vknob, .tcpr-vtrack');
    if (slEl) {
      var m0 = /^tcpr-([a-z0-9]+)track$/.exec(slEl.id || '');
      var kind = slEl.getAttribute('data-sl') || (m0 ? m0[1] : '');
      var allow = false;
      if (kind === 'depth') allow = id0() === 'compress' && S.compress.sub === 'depth' && !S.compress.depthOk;
      else if (kind === 'rate') allow = id0() === 'compress' && S.compress.sub === 'rate' && !S.compress.rateOk;
      else if (kind === 'energy') allow = id0() === 'shock' && S.shockable && S.shock.sub === 'energy' && !S.shock.energyOk;
      else if (kind === 'spo2') allow = id0() === 'post' && S.rosc && S.post.airway && !S.post.spo2Ok;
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
    var d = S && S.drag; if (!d || d.kind !== 'padsdry') return;
    if (S.pads.dry) return;
    var need = 0.25, z = POS.dryZone, cur = S.pads.scrub || 0;
    if (!inZone(uv.u, uv.v, z)) { d.lu = null; return; }
    if (d.lu == null) { d.lu = uv.u; d.lv = uv.v; return; }
    var dist = Math.hypot(uv.u - d.lu, uv.v - d.lv);
    d.lu = uv.u; d.lv = uv.v;
    if (dist < 0.002) return;
    cur = Math.min(need, cur + dist);
    var pc = Math.round(clamp(cur / need, 0, 1) * 100);
    var bar = document.getElementById('tcpr-rubspan-padsdry');
    S.pads.scrub = cur;
    if (bar) bar.textContent = '수건으로 가슴 물기·땀 닦기 — 문지르기 ' + pc + '%';
    if (cur >= need - 1e-6) {
      S.pads.dry = true; S.pads.scrub = 0; fx('hyg_scrub');
      toast('가슴 물기·땀 닦기 ✓ — 건조한 피부에 패드가 밀착됩니다', 'ok');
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
    if (t.id === 'tcpr-rec-note' && S.record) { S.record.note = t.value; return; }
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'tcpr-exitcover' || (tgtC.classList && tgtC.classList.contains('tcpr-cover')))) return;
    }
    if (e.target && e.target.id === 'tcpr-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#tcpr-emr') && !e.target.closest("[data-act='tcpr-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#tcpr-emr') && !e.target.closest("[data-act='tcpr-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var trIt = e.target.closest && e.target.closest('.tcpr-tray-item');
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
    if (act === 'tcpr-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'tcpr-exit-stay') { stayInSim(); return; }
    if (act === 'tcpr-exit-leave') { exitToHome(); return; }
    if (act === 'tcpr-count-skip') { skipCountdown(); return; }
    if (act === 'tcpr-retry') { retry(); return; }
    if (act === 'tcpr-exit') { exitToHome(); return; }
    if (act === 'tcpr-hyg') {
      var mth = el ? el.getAttribute('data-m') : 'soap';
      if (id === 'check') openHyg('main', mth);
      else if (id === 'post') openHyg('fin', mth);
      else toast('이 단계에서는 상단 손위생 버튼이 필요하지 않아요', 'info');
      return;
    }
    if (act === 'tcpr-hyg-fin') { if (id !== 'post') return; openHyg('fin', 'soap'); return; }
    if (act === 'tcpr-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'tcpr-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'tcpr-hyg-close') { closeHyg(); return; }
    if (act === 'tcpr-hyg-start') { hygStart(); return; }
    if (S.complete) return;

    /* ── 1/11 물품 준비 ── */
    if (act === 'tcpr-prep-done') {
      if (id !== 'prep') return;
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var missP = S.items.filter(function (it) { return it.ok && !S.prep.selMap[it.i]; });
      if (S.prep.sel.length < okN) { addErr('prep-miss', '물품 준비 누락 — ' + (missP[0] ? missP[0].name : '필수 물품') + ' 등 ' + missP.length + '개가 빠졌어요 (−2)', 'prep-miss', 2); return; }
      completeStep('물품 준비 완료'); return;
    }
    /* ── 2/11 반응·호흡·맥박 확인·코드블루·제세동기 요청 ── */
    if (act === 'tcpr-ck') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
      var ck = el.getAttribute('data-k');
      if (S.check[ck]) return;
      S.check[ck] = true; fx('tap');
      if (ck === 'response') toast('어깨를 두드려 반응 확인 ✓ — 반응 없음!', 'warn');
      else if (ck === 'codeblue') toast('코드블루 호출 ✓ — “코드블루! ○○병실 심정지!”', 'ok');
      else if (ck === 'defib') toast('수동 제세동기·응급카트 즉시 요청 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-ck-trap') {
      if (id !== 'check') return;
      S.check.trap = true;
      addErr('check-trap', '맥박을 30초간 천천히 확인함 — 경동맥 맥박과 호흡은 동시에 10초 이내로 확인합니다. 10초 초과는 함정입니다 (−2)', 'check-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-ck-ev') {
      if (id !== 'check' || !checkEvType() || !checkEvRevealed()) return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
      var ek = el.getAttribute('data-k'); S.check.ev = ek;
      if (ek === checkEvGood()) { S.check.evOk = true; S.times.call = S.times.call || hhmmNow(); fx('ok'); toast('DNR 문서·의료진 확인 요청 + 확인 전 CPR 시작·담당 의료진 호출 ✓', 'ok'); }
      else {
        S.check.evOk = false;
        var emsg;
        if (ek === 'family') emsg = '가족 말만 듣고 아무 조치 없이 기다림 — 문서·의료진 확인 전에는 CPR을 시작해야 합니다 (−2)';
        else if (ek === 'stop') emsg = 'DNR 문서를 확인하지 않고 CPR을 영구 중단함 — 확인 절차가 필요합니다 (−2)';
        else emsg = '환자를 다른 병실로 옮김 — 응급 평가가 우선입니다 (−2)';
        addErr('check-ev-wrong', emsg, 'check-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '손위생 누락 — 반응 확인 전 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'check-hyg', 2); return; }
      if (!S.check.response) { addErr('check-resp', '반응 확인 누락 — 어깨를 두드리고 “괜찮으세요?”로 반응을 확인해야 합니다 (−2)', 'check-resp', 2); return; }
      if (!S.check.pulse) { addErr('check-pulse', '맥박·호흡 확인 누락 — 경동맥 맥박과 호흡을 동시에 10초 이내로 확인해야 합니다 (−2)', 'check-pulse', 2); return; }
      if (!S.check.codeblue) { addErr('check-cb', '코드블루 호출 누락 — 응급팀을 호출해야 합니다 (−2)', 'check-cb', 2); return; }
      if (!S.check.defib) { addErr('check-defib', '제세동기 요청 누락 — 수동 제세동기와 응급카트를 즉시 요청해야 합니다 (−2)', 'check-defib', 2); return; }
      if (!S.check.board) { addErr('check-board', '백보드 자세 누락 — 단단한 바닥(백보드)에 앙와위로 눕히고 가슴을 노출해야 합니다 (−2)', 'check-board', 2); return; }
      if (checkEvType() && !S.check.evOk) { addErr('check-ev', 'DNR 대응 누락 — 문서·의료진 확인 요청, 확인 전 CPR 시작·담당 의료진 호출이 필요합니다 (−2)', 'check-ev', 2); return; }
      completeStep('반응·호흡·맥박 확인·코드블루·제세동기 요청 완료'); return;
    }
    /* ── 3/11 팀 역할 배분 ── */
    if (act === 'tcpr-tm') {
      if (id !== 'team') return;
      var tk = el.getAttribute('data-k'); var trole = null;
      TEAM_ROLES.forEach(function (r) { if (r[0] === tk) trole = r; });
      if (!trole || S.team.roles[tk]) return;
      S.team.roles[tk] = true; fx('tap');
      toast(trole[1] + ' 지명 ✓ — ' + trole[2], 'ok');
      if (teamRolesAll()) toast('5개 역할 지명 완료 ✓ — 카드의 [지명·복창 확인(폐쇄루프)]을 꾹 누르세요', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-tm-trap') {
      if (id !== 'team') return;
      var tt = el.getAttribute('data-k');
      if (tt === 'vague') { S.team.trap = true; addErr('team-trap', '“누군가”에게 맡기고 담당자를 확인하지 않음 — 역할이 불명확해집니다. 지명·복창(폐쇄루프)으로 확인합니다 (−2)', 'team-trap', 2); }
      else { S.team.trap2 = true; addErr('team-trap2', '혼자서 압박·환기·제세동을 모두 하려 함 — 팀 역할 분담이 필요합니다 (−2)', 'team-trap2', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-tm-ev') {
      if (id !== 'team' || !teamEvType() || !teamEvRevealed()) return;
      var tek = el.getAttribute('data-k'); S.team.ev = tek;
      if (tek === teamEvGood()) { S.team.evOk = true; fx('ok'); toast('보호자 배려·역할 지정·CPR 중단 금지 ✓', 'ok'); }
      else {
        S.team.evOk = false;
        var tmsg;
        if (tek === 'hug') tmsg = '아이를 안기고 CPR을 멈춤 — 중단은 관류를 크게 떨어뜨립니다. 보호자를 부드럽게 멈추고 역할을 지정하며 CPR을 계속합니다 (−2)';
        else if (tek === 'push') tmsg = '보호자를 밀어내고 설명하지 않음 — 설명·배려가 필요합니다. 부드럽게 멈추고 도움을 요청할 사람을 지정합니다 (−2)';
        else tmsg = '보호자가 있으니 AED를 붙이지 않음 — 즉시 AED 적용·리듬 확인이 필요합니다 (−2)';
        addErr('team-ev-wrong', tmsg, 'team-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-team-done') {
      if (id !== 'team') return;
      var tmiss = TEAM_ROLES.filter(function (r) { return !S.team.roles[r[0]]; });
      if (tmiss.length) { addErr('team-role', '팀 역할 배분 누락 — ' + tmiss.map(function (r) { return r[1]; }).join(' · ') + ' (−2)', 'team-role', 2); return; }
      if (!S.team.loop) { addErr('team-loop', '폐쇄루프(지명·복창) 확인 누락 — 지명·복창을 꾹 눌러 확인해야 합니다 (−2)', 'team-loop', 2); return; }
      if (teamEvType() && !S.team.evOk) { addErr('team-ev', '보호자 대응 누락 — 보호자를 부드럽게 멈추고 역할 지정, CPR 중단 금지가 필요합니다 (−2)', 'team-ev', 2); return; }
      completeStep('팀 역할 배분·폐쇄루프 의사소통 완료'); return;
    }
    /* ── 4/11 고품질 가슴압박 ── */
    if (act === 'tcpr-cp') {
      if (id !== 'compress') return;
      var cpk = el.getAttribute('data-k'); var cpo = S.compress;
      if (cpk === 'pos') {
        if (cpo.pos) return;
        cpo.pos = true; cpo.sub = 'depth'; fx('tap'); toast('흉골 하반부(양유두 사이) ✓ — 이제 깊이를 맞추세요', 'ok');
      } else if (cpk === 'recoil') {
        if (cpo.recoil) return;
        cpo.recoil = true; fx('tap'); toast('완전 이완 ✓ — 매 압박 후 흉벽이 완전히 돌아오게', 'ok');
        if (cpo.recoil && cpo.rotate) cpo.sub = 'done';
      } else if (cpk === 'rotate') {
        if (cpo.rotate) return;
        cpo.rotate = true; fx('tap'); toast('2분(5주기)마다 압박자 교대 ✓ — 교대 5초 이내', 'ok');
        if (cpo.recoil && cpo.rotate) cpo.sub = 'done';
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-cp-trap') {
      if (id !== 'compress') return;
      S.compress.trap = true;
      addErr('comp-trap', '팔꿈치를 굽혀 2~3cm 얕게 압박함 — 깊이가 부족하면 관류가 감소합니다. 팔꿈치를 펴고 수직으로 5~6cm 압박(소아 약 5cm)합니다 (−2)', 'comp-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-cp-ev') {
      if (id !== 'compress' || !compEvType() || !compEvRevealed()) return;
      var cek = el.getAttribute('data-k'); S.compress.ev = cek;
      var cvt = compEvType();
      if (cek === compEvGood()) {
        S.compress.evOk = true; fx('ok');
        if (cvt === 'pregnant') toast('임신 후기 — 압박 유지·자궁좌측이동·응급팀/산부인과 호출 ✓', 'ok');
        else if (cvt === 'peds') toast('소아 — 약 5cm(흉곽 1/3)·2인 구조자 15:2 ✓', 'ok');
        else if (cvt === 'hypothermia') toast('저체온 — CPR·제세동 유지·젖은 옷 제거·보온/재가온 준비·보고 ✓', 'ok');
        else toast('익수 — 젖은 옷 제거·보온·CPR/제세동 계속 ✓', 'ok');
      } else {
        S.compress.evOk = false;
        var cmsg;
        if (cvt === 'pregnant') {
          if (cek === 'side') cmsg = '옆으로 눕혀 압박함 — 가슴압박은 바로 누운 자세(앙와위)에서 합니다. 압박을 유지하며 자궁좌측이동·응급팀/산부인과 호출 (−2)';
          else if (cek === 'stop') cmsg = '임신이라며 CPR을 멈춤 — 임신부도 CPR을 계속해야 합니다 (−2)';
          else cmsg = '임신부에게 제세동기를 쓰지 않음 — 임신부도 동일하게 제세동합니다 (−2)';
        } else if (cvt === 'peds') {
          if (cek === 'adult') cmsg = '성인과 똑같이 5~6cm·30:2로 시행함 — 소아는 약 5cm(흉곽 전후지름 1/3), 2인 구조자 15:2입니다 (−2)';
          else if (cek === 'shallow') cmsg = '2~3cm로 얕게 압박함 — 소아 깊이는 약 5cm입니다 (−2)';
          else cmsg = '60회/분으로 천천히 압박함 — 100~120회/분으로 시행합니다 (−2)';
        } else if (cvt === 'hypothermia') {
          if (cek === 'notarrest') cmsg = '체온이 낮으면 심정지가 아니라고 봄 — 저체온도 심정지 대상입니다. CPR·제세동을 계속하며 보온·재가온 준비 (−2)';
          else if (cek === 'dryfirst') cmsg = 'CPR을 멈추고 말리기만 함 — CPR을 계속하면서 젖은 옷 제거·보온·재가온 준비를 합니다 (−2)';
          else cmsg = '뜨거운 물에 담금 — 급성 재가온은 부정맥·화상 위험이 있습니다. 보온·재가온 준비·보고 (−2)';
        } else {
          if (cek === 'spit') cmsg = '물을 뱉어내게 하느라 2분간 기다림 — CPR 중단을 늘리면 안 됩니다. 젖은 옷 제거·보온하며 CPR·제세동 계속 (−2)';
          else if (cek === 'stopcold') cmsg = '체온이 낮으니 CPR을 멈춤 — CPR을 유지해야 합니다 (−2)';
          else cmsg = '익수 환자에게 제세동기를 사용하지 않음 — AED 적용·리듬 확인이 필요합니다 (−2)';
        }
        addErr('comp-ev-wrong', cmsg, 'comp-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-compress-done') {
      if (id !== 'compress') return;
      var c2 = S.compress, cm = [];
      if (!c2.pos) cm.push('흉골 하반부 위치'); if (!c2.depthOk) cm.push('깊이'); if (!c2.rateOk) cm.push('속도(100~120회/분)'); if (!c2.holdDone) cm.push('가슴압박 리듬 유지'); if (!c2.recoil) cm.push('완전 이완'); if (!c2.rotate) cm.push('2분 교대');
      if (cm.length) { addErr('comp-miss', '고품질 가슴압박 누락 — ' + cm.join(' · ') + ' (−2)', 'comp-miss', 2); return; }
      if (compEvType() && !c2.evOk) { addErr('comp-ev-miss', '분기 대응 누락 — ' + compEvTitle() + ' 알맞게 대응해야 합니다 (−2)', 'comp-ev-miss', 2); return; }
      completeStep('고품질 가슴압박 완료'); return;
    }
    /* ── 5/11 기도 확보·BVM 환기 ── */
    if (act === 'tcpr-vent') {
      if (id !== 'vent' || S.vent.sub !== 'open') return;
      var vk = el.getAttribute('data-k'); var vo = S.vent;
      if (vo[vk]) return;
      vo[vk] = true; fx('tap');
      if (vk === 'tilt') toast('머리 젖히기·턱 들기 ✓ — 기도 개방', 'ok');
      else toast('BVM을 코·입에 밀착·E-C 클램프·산소 연결 ✓', 'ok');
      if (vo.tilt && vo.bvm) { vo.sub = 'ratio'; toast('기도 확보 ✓ — 이제 압박:환기 비율을 고르세요', 'ok'); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-vent-ratio') {
      if (id !== 'vent' || S.vent.sub !== 'ratio') return;
      var vrk = el.getAttribute('data-k'); S.vent.ratio = vrk;
      if (vrk === ventRatioGood()) {
        S.vent.ratioOk = true; S.vent.sub = 'hold'; fx('tap');
        toast((S.peds ? '소아 2인 구조자 15:2' : '30:2') + ' 환기 ✓ — 이제 1초 이상 호흡을 유지하세요', 'ok');
      } else {
        S.vent.ratioOk = false;
        addErr('vent-ratio-wrong', S.peds ? '소아 2인 구조자는 15:2입니다 — 성인 30:2로 환기하면 환기가 부족합니다 (−2)' : '전문기도기 삽입 전에는 30:2로 환기합니다 — 15:2는 소아 2인 구조자에서 사용합니다 (−2)', 'vent-ratio-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-vent-trap') {
      if (id !== 'vent') return;
      var vtk = el.getAttribute('data-k');
      if (vtk === 'hyper') { S.vent.trapHyper = true; addErr('vent-trap-hyper', '가슴이 크게 들릴 때까지 빠르고 크게 여러 번 환기함 — 과환기는 정맥귀환을 감소시킵니다. 1회 호흡 1초 이상, 가슴이 적당히 올라올 정도만 (−2)', 'vent-trap-hyper', 2); }
      else { S.vent.trapAdv = true; addErr('vent-trap-adv', '전문기도기 삽입 전부터 6초마다 1회 환기함 — 분당 10회(6초마다 1회)는 전문기도기 삽입 후에만 시행합니다. 삽입 전에는 30:2(소아 15:2) (−2)', 'vent-trap-adv', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-vent-ev') {
      if (id !== 'vent' || !ventEvType() || !ventEvRevealed()) return;
      var vek = el.getAttribute('data-k'); S.vent.ev = vek;
      if (vek === ventEvGood()) { S.vent.evOk = true; fx('ok'); toast('머리를 옆으로 돌려 분비물 배출·기도 확인·CPR 유지 ✓', 'ok'); }
      else {
        S.vent.evOk = false;
        var vmsg;
        if (vek === 'swallow') vmsg = '약을 억지로 삼키게 함 — 흡인·폐색 위험이 있습니다. 머리를 옆으로 돌려 분비물을 배출시키고 기도를 확인하며 CPR 유지 (−2)';
        else if (vek === 'fingers') vmsg = '입에 손을 깊숙이 넣음 — 손상·흡인 위험이 큽니다. 머리를 옆으로 돌려 분비물 배출·기도 확인·CPR 유지 (−2)';
        else vmsg = '약 때문이라며 CPR을 멈춤 — CPR을 유지해야 합니다. 머리를 옆으로 돌려 분비물 배출·기도 확인 (−2)';
        addErr('vent-ev-wrong', vmsg, 'vent-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-vent-done') {
      if (id !== 'vent') return;
      var vm = [];
      if (!S.vent.opa) vm.push('OPA 삽입'); if (!S.vent.tilt) vm.push('머리 젖힘·턱 들기'); if (!S.vent.bvm) vm.push('BVM E-C 클램프'); if (!S.vent.ratioOk) vm.push(S.peds ? '15:2 환기' : '30:2 환기'); if (!S.vent.breath) vm.push('1초 이상 호흡');
      if (vm.length) { addErr('vent-miss', '기도 확보·BVM 환기 누락 — ' + vm.join(' · ') + ' (−2)', 'vent-miss', 2); return; }
      if (ventEvType() && !S.vent.evOk) { addErr('vent-ev-miss', '분기 대응 누락 — ' + ventEvTitle() + ' 알맞게 대응해야 합니다 (−2)', 'vent-ev-miss', 2); return; }
      completeStep('기도 확보·BVM 환기 완료'); return;
    }
    /* ── 6/11 수동 제세동기 패드 부착 ── */
    if (act === 'tcpr-pads') {
      if (id !== 'pads' || S.pads.sub !== 'clean') return;
      var pk = el.getAttribute('data-k'); var po = S.pads;
      if (po[pk]) return;
      po[pk] = true; fx('tap');
      if (pk === 'dry') toast('가슴 물기·땀 닦기 ✓ — 건조한 피부에 패드가 밀착됩니다', 'ok');
      else if (pk === 'patch') toast('니트로글리세린 패치 제거·피부 닦기 ✓', 'ok');
      else if (pk === 'pace') toast('삽입 기기 확인 ✓ — 페이스메이커는 2.5cm 이상 떨어뜨려 부착', 'ok');
      else { toast('케이블 연결·전원·패드 유효기간 확인 ✓', 'ok'); po.sub = 'done'; }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-pads-trap') {
      if (id !== 'pads') return;
      S.pads.trap = true;
      addErr('pads-trap', '패드를 붙이는 동안 30초간 압박을 중단함 — 패드 부착 중 압박 중단은 10초 미만으로 최소화합니다 (−2)', 'pads-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-pads-ev') {
      if (id !== 'pads' || !padsEvType() || !padsEvRevealed()) return;
      var pdk = el.getAttribute('data-k'); S.pads.ev = pdk;
      var pvt = padsEvType();
      if (pdk === padsEvGood()) {
        S.pads.evOk = true; fx('ok');
        if (pvt === 'pacemaker') toast('페이스메이커 2.5cm 이상 회피해 패드 부착 ✓', 'ok');
        else if (pvt === 'wet') toast('가슴 물기를 닦아 건조 후 패드 부착 ✓', 'ok');
        else toast('니트로글리세린 패치 제거·피부 닦기 후 패드 부착 ✓', 'ok');
      } else {
        S.pads.evOk = false;
        var pmsg;
        if (pvt === 'pacemaker') {
          if (pdk === 'overpace') pmsg = '페이스메이커 위에 그대로 패드를 붙임 — 기기 손상·충격 에너지 분산 위험이 있습니다. 2.5cm 이상 떨어뜨려 부착 (−2)';
          else if (pdk === 'nopad') pmsg = '페이스메이커가 있으면 제세동을 시행하지 않음 — 위치를 옮겨 동일하게 제세동합니다 (−2)';
          else pmsg = '페이스메이커 위와 복부에 부착함 — 페이스메이커를 회피하고 좌측 전겨드랑이선에 부착합니다 (−2)';
        } else if (pvt === 'wet') {
          if (pdk === 'wetpad') pmsg = '젖은 가슴에 그대로 패드를 부착함 — 전류 분산·화상 위험이 있습니다. 물기를 닦아 건조 후 부착 (−2)';
          else if (pdk === 'nowipe') pmsg = '물기를 닦지 않고 충전·방전함 — 화상·접촉 위험이 있습니다. 먼저 닦아 건조 (−2)';
          else pmsg = '젖었으니 제세동을 하지 않음 — 물기를 닦은 뒤 패드를 붙여 제세동합니다 (−2)';
        } else {
          if (pdk === 'overnitro') pmsg = '니트로 패치 위에 그대로 패드를 붙임 — 화상·전류 차단 위험이 있습니다. 패치 제거·피부 닦기 후 부착 (−2)';
          else if (pdk === 'other') pmsg = '패치는 그대로 두고 좌측에만 패드를 붙임 — 패치를 제거하고 피부를 닦아야 합니다 (−2)';
          else pmsg = '패치 때문에 제세동을 하지 않음 — 패치 제거 후 제세동합니다 (−2)';
        }
        addErr('pads-ev-wrong', pmsg, 'pads-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-pads-done') {
      if (id !== 'pads') return;
      var pm2 = [];
      if (!S.pads.padA) pm2.push('우측 쇄골하 패드'); if (!S.pads.padB) pm2.push('좌측 전겨드랑이 패드'); if (!S.pads.dry) pm2.push('물기·땀 닦기'); if (!S.pads.patch) pm2.push('약물 패치 제거'); if (!S.pads.pace) pm2.push('페이스메이커 확인'); if (!S.pads.conn) pm2.push('케이블·전원 확인');
      if (pm2.length) { addErr('pads-miss', '패드 부착 누락 — ' + pm2.join(' · ') + ' (−2)', 'pads-miss', 2); return; }
      if (padsEvType() && !S.pads.evOk) { addErr('pads-ev-miss', '분기 대응 누락 — ' + padsEvTitle() + ' 알맞게 대응해야 합니다 (−2)', 'pads-ev-miss', 2); return; }
      completeStep('수동 제세동기 패드 부착 완료'); return;
    }
    /* ── 7/11 리듬 분석 ── */
    if (act === 'tcpr-rhythm-wave') {
      if (id !== 'rhythm' || S.rhythmSt.sub !== 'wave') return;
      var rwk = el.getAttribute('data-k'); S.rhythmSt.wave = rwk;
      if (rwk === rhythmGoodKey()) {
        S.rhythmSt.waveOk = true; S.rhythmSt.sub = 'cls'; fx('tap');
        toast('리듬 판독 ✓ — ' + rhythmName() + '. 이제 충격 가능/불가를 분류하세요', 'ok');
      } else {
        S.rhythmSt.waveOk = false;
        addErr('rhythm-wrong', '리듬 판독 오류 — 모니터 파형은 ' + rhythmName() + '입니다. ' + (S.shockable ? '충격 가능 리듬(VF/무맥성 VT)으로 즉시 제세동합니다' : '충격 불가 리듬(Asystole/PEA)으로 즉시 압박 재개·에피네프린을 시행합니다') + ' (−2)', 'rhythm-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-rhythm-cls') {
      if (id !== 'rhythm' || S.rhythmSt.sub !== 'cls') return;
      var rck = el.getAttribute('data-k'); S.rhythmSt.cls = rck;
      var rgood = S.shockable ? 'shock' : 'noshock';
      if (rck === rgood) {
        S.rhythmSt.clsOk = true; S.rhythmSt.sub = 'done'; fx('tap');
        toast(S.shockable ? '충격 가능 리듬 ✓ — 즉시 제세동 준비' : '충격 불가 리듬 ✓ — 즉시 압박 재개·에피네프린', S.shockable ? 'ok' : 'warn');
      } else {
        S.rhythmSt.clsOk = false;
        addErr('rhythm-cls-wrong', '분류 오류 — ' + rhythmName() + '은(는) ' + (S.shockable ? '충격 가능 리듬(VF/무맥성 VT)입니다: 즉시 제세동' : '충격 불가 리듬(Asystole/PEA)입니다: 즉시 압박 재개·에피네프린') + ' (−2)', 'rhythm-cls-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-rhythm-trap') {
      if (id !== 'rhythm') return;
      S.rhythmSt.trap = true;
      addErr('rhythm-trap', '리듬 분석 중 환자 몸에 손을 대고 압박을 계속함 — 리듬 분석 전 압박을 10초 이내로 일시 중단하고 아무도 환자와 접촉하지 않게 합니다 (−2)', 'rhythm-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-rhythm-done') {
      if (id !== 'rhythm') return;
      if (!S.rhythmSt.pause) { addErr('rhythm-pause', '압박 일시 중단·리듬 분석 누락 — 10초 이내로 압박을 멈추고 리듬을 분석해야 합니다 (−2)', 'rhythm-pause', 2); return; }
      if (!S.rhythmSt.waveOk) { addErr('rhythm-wrong2', '리듬 판독 누락 — 모니터 파형을 판독해야 합니다 (' + rhythmName() + ') (−2)', 'rhythm-wrong2', 2); return; }
      if (!S.rhythmSt.clsOk) { addErr('rhythm-cls', '충격 가능/불가 분류 누락 — ' + (S.shockable ? '충격 가능 리듬' : '충격 불가 리듬') + '으로 분류해야 합니다 (−2)', 'rhythm-cls', 2); return; }
      completeStep('리듬 분석 완료 — ' + rhythmShort()); return;
    }
    /* ── 8/11 안전 확인·제세동 ── */
    if (act === 'tcpr-shock') {
      if (id !== 'shock' || !S.shockable) return;
      var sk = el.getAttribute('data-k'); var sho = S.shock;
      if (sk === 'oxy') {
        if (sho.oxy) return;
        sho.oxy = true; sho.sub = 'energy'; fx('tap'); toast('산소 공급원 분리 ✓ — 이제 에너지를 설정하세요', 'ok');
      } else if (sk === 'clear') {
        if (sho.clear) return;
        sho.clear = true; sho.sub = 'fire'; fx('tap'); toast('「모두 물러나세요(Clear)!」 육안 확인 ✓ — 이제 충격 버튼!', 'ok');
      } else if (sk === 'fire') {
        if (sho.fired) return;
        sho.fired = true; sho.sub = 'done'; fx('ok'); toast('“모두 떨어졌습니다, 충격!” — 제세동 전달 ✓ (' + sho.energyVal + 'J) · 즉시 가슴압박 재개', 'ok');
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-shock-trap') {
      if (id !== 'shock') return;
      var stk = el.getAttribute('data-k');
      if (stk === 'shockas') { S.shock.trap = true; addErr('shock-as', '무수축에서도 충전·방전을 시도함 — 충격 불가 리듬입니다. 즉시 가슴압박을 재개하고 에피네프린을 3~5분마다 투여합니다 (−2)', 'shock-as', 2); }
      else { S.shock.trap = true; addErr('shock-trap', '안전 확인 없이 충전 즉시 방전함 — 「모두 물러나세요(Clear)!」 구령·육안 확인·산소 분리 없이 방전하면 감전·화재 위험이 있습니다 (−2)', 'shock-trap', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-shock-ev') {
      if (id !== 'shock' || !shockEvType()) return;
      var sek = el.getAttribute('data-k'); S.shock.ev = sek;
      if (sek === shockEvGood()) { S.shock.evOk = true; fx('ok'); toast('충격 불가 리듬 — 즉시 압박 재개·2분 주기 재분석·에피네프린 3~5분마다 ✓', 'ok'); }
      else {
        S.shock.evOk = false;
        var sem;
        if (sek === 'shockas') sem = '무수축에서도 충전·방전을 시도함 — 충격 불가 리듬입니다. 즉시 가슴압박을 재개하고 에피네프린을 3~5분마다 투여합니다 (−2)';
        else if (sek === 'wait') sem = '모니터를 보며 1분간 리듬을 관찰함 — 즉시 가슴압박을 재개하고 2분마다 재분석합니다 (−2)';
        else sem = '리듬이 안 좋으니 소생을 중단하려 함 — 소생술을 지속하며 가역 원인(5H·5T)을 교정합니다 (−2)';
        addErr('shock-ev-wrong', sem, 'shock-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-shock-done') {
      if (id !== 'shock') return;
      if (!S.shockable) {
        if (!S.shock.evOk) { addErr('shock-ev-miss', '충격 불가 리듬 대응 누락 — ' + (S.shock.ev ? '대응 오류: ' : '') + '충격하지 않고 즉시 가슴압박을 재개하며 2분마다 리듬 재분석·에피네프린 3~5분마다 투여 (−2)', 'shock-ev-miss', 2); return; }
        completeStep('충격 불가 리듬 대응 완료'); return;
      }
      var sm = [];
      if (!S.shock.oxy) sm.push('산소 공급원 분리'); if (!S.shock.energyOk) sm.push('에너지 설정(이상성 120~200J)'); if (!S.shock.charged) sm.push('충전'); if (!S.shock.clear) sm.push('모두 물러나세요(Clear!)'); if (!S.shock.fired) sm.push('충격 버튼');
      if (sm.length) { addErr('shock-miss', '안전 확인·제세동 절차 누락 — ' + sm.join(' · ') + ' (−2)', 'shock-miss', 2); return; }
      completeStep('안전 확인·제세동 완료'); return;
    }
    /* ── 9/11 즉시 압박 재개·2분 주기 재평가·에피네프린 ── */
    if (act === 'tcpr-after') {
      if (id !== 'after') return;
      var afk = el.getAttribute('data-k'); var afo = S.after;
      if (afo[afk]) return;
      afo[afk] = true; fx('tap');
      if (afk === 'immediate') toast('즉시 가슴압박 재개 ✓ — 리듬 확인·맥박 확인 위해 지체 금지', 'ok');
      else if (afk === 'cycle') toast('2분(5주기)마다 교대·리듬 재분석·맥박 확인(10초 이내) ✓', 'ok');
      else if (afk === 'quality') { if (S.etco2) toast('⚠ EtCO₂ ' + S.etco2v + 'mmHg — 낮음! 압박 질·깊이·속도·환기·기도 위치를 점검하세요', 'warn'); else toast('EtCO₂·파형으로 압박 질 점검 ✓ — 중단 최소화', 'ok'); }
      else toast('5H·5T 가역 원인 확인 ✓ — 저산소·저혈량·저체온·전해질·약물 등', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-after-trap') {
      if (id !== 'after') return;
      S.after.trap = true;
      addErr('after-trap', '에피네프린 투여를 위해 압박을 15초 멈춤 — 약물 투여는 압박 중단을 최소화하며 진행하고, 압박 중단은 10초 미만으로 합니다 (−2)', 'after-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-after-ev') {
      if (id !== 'after' || !afterEvType() || !afterEvRevealed()) return;
      var aek = el.getAttribute('data-k'); S.after.ev = aek;
      if (aek === afterEvGood()) {
        S.after.evOk = true; fx('ok');
        if (afterEvType() === 'etco2') toast('EtCO₂ 8mmHg — 압박 질·깊이·속도·환기·기도 위치 점검·2분 교대 확인 ✓', 'ok');
        else toast('아나필락시스 — 즉시 CPR·에피네프린 IM·산소·수액 준비·보고 ✓', 'ok');
      } else {
        S.after.evOk = false;
        var aem;
        if (afterEvType() === 'etco2') {
          if (aek === 'ignore') aem = 'EtCO₂는 무시해도 된다고 함 — EtCO₂는 CPR 질 지표입니다. 압박 질·깊이·속도·환기·기도 위치를 점검합니다 (−2)';
          else if (aek === 'hyper') aem = '과다 환기를 함 — 정맥귀환을 감소시킵니다. 압박 질·깊이·속도·기도 위치를 점검합니다 (−2)';
          else aem = '압박을 멈추고 기다림 — CPR을 유지하며 압박 질·환기·기도 위치를 점검합니다 (−2)';
        } else {
          if (aek === 'antihist') aem = '항히스타민제만 먹이고 관찰하려 함 — 아나필락시스 심정지는 에피네프린 IM·CPR이 우선입니다 (−2)';
          else if (aek === 'wait') aem = '알레르기 약을 기다리며 CPR을 늦춤 — 즉시 CPR을 시작합니다 (−2)';
          else aem = '원인 약을 계속 투여하려 함 — 즉시 중단해야 합니다 (−2)';
        }
        addErr('after-ev-wrong', aem, 'after-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-after-done') {
      if (id !== 'after') return;
      var am2 = [];
      if (!S.after.immediate) am2.push('즉시 압박 재개'); if (!S.after.cycle) am2.push('2분 교대·재평가'); if (!S.after.quality) am2.push('EtCO₂·질 평가'); if (!S.after.cause) am2.push('5H·5T 원인'); if (!S.after.epi) am2.push('에피네프린 1mg IV');
      if (am2.length) { addErr('after-miss', '재평가·질 관리 누락 — ' + am2.join(' · ') + ' (−2)', 'after-miss', 2); return; }
      if (afterEvType() && !S.after.evOk) { addErr('after-ev-miss', '분기 대응 누락 — ' + afterEvTitle() + ' 알맞게 대응해야 합니다 (−2)', 'after-ev-miss', 2); return; }
      completeStep('즉시 압박 재개·2분 주기 재평가·에피네프린 연계 완료'); return;
    }
    /* ── 10/11 ROSC·소생 후 간호 / 소생 중단·마무리 ── */
    if (act === 'tcpr-post') {
      if (id !== 'post' || !S.rosc) return;
      var pok = el.getAttribute('data-k'); var poo = S.post;
      if (poo[pok]) return;
      poo[pok] = true; fx('tap');
      if (pok === 'airway') toast('기도 확보·산소 공급 ✓ — SpO₂ 92~98% 목표(과산소증 주의)', 'ok');
      else if (pok === 'vitals') toast('활력징후 사정 ✓ — BP ' + S.bp + 'mmHg · 저혈압(수축기 <90)·저관류 확인', 'ok');
      else if (pok === 'ecg') toast('12유도 ECG ✓ — ST분절·부정맥 확인·보고', 'ok');
      else if (pok === 'temp') toast('체온관리 32~36℃ ✓ — 혈당·신경학적 상태 확인', 'ok');
      else toast('담당 의료진에게 ROSC 시각·경과·시행 내용 보고·인수인계 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-post-t') {
      if (id !== 'post' || S.rosc) return;
      var ptk = el.getAttribute('data-k'); var pto = S.post;
      if (pto[ptk]) return;
      pto[ptk] = true; fx('tap');
      if (ptk === 'doc') toast('DNR 문서·의료진 확인 ✓ — 중단 결정 시각 기록', 'ok');
      else if (ptk === 'fam') toast('보호자에게 사정·경과 설명·지지·애도 간호 ✓', 'ok');
      else if (ptk === 'gear') toast('패드·제세동기·산소 제거·정리 ✓ — 존엄한 돌봄', 'ok');
      else if (ptk === 'rep') toast('담당 의료진에게 사망 확인·기록·보고 인계 ✓', 'ok');
      else toast('모든 시행 내용과 중단 시각 기록 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-post-trap') {
      if (id !== 'post') return;
      S.post.trap = true;
      addErr('post-trap', 'SpO₂ 100%로 최대한 높게 유지함 — 과산소증 위험이 있습니다. 산소를 공급해 SpO₂ 92~98%를 목표로 유지합니다 (−2)', 'post-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-post-ttrap') {
      if (id !== 'post') return;
      S.post.trap = true;
      addErr('fin-trap', '장갑만 벗고 손위생 없이 마무리함 — 장갑을 벗고 물과 비누로 손위생 6단계를 시행해야 합니다 (−2)', 'fin-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-post-ev') {
      if (id !== 'post' || !postEvType() || !postEvRevealed()) return;
      var psk = el.getAttribute('data-k'); S.post.ev = psk;
      if (psk === postEvGood()) { S.post.evOk = true; fx('ok'); toast('DNR 문서·의료진 확인 후 소생 중단·기록·보호자 지지·장비 정리 ✓', 'ok'); }
      else {
        S.post.evOk = false;
        var ptm;
        if (psk === 'never') ptm = '가족이 요청하면 문서·의료진 확인 없이 바로 중단함 — DNR은 문서·의료진 확인 후 적용합니다 (−2)';
        else if (psk === 'alone') ptm = '보호자에게 설명하지 않고 장비만 정리함 — 보호자 지지·설명이 필요합니다 (−2)';
        else ptm = '기록 없이 장비를 정리함 — 시행 내용·중단 시각을 기록해야 합니다 (−2)';
        addErr('post-ev-wrong', ptm, 'post-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-post-done') {
      if (id !== 'post') return;
      if (S.rosc) {
        var pm3 = [];
        if (!S.post.airway) pm3.push('기도·산소'); if (!S.post.vitals) pm3.push('활력징후·저혈압 확인'); if (!S.post.ecg) pm3.push('12유도 ECG'); if (!S.post.temp) pm3.push('체온관리'); if (!S.post.report) pm3.push('보고·인수인계'); if (!S.post.spo2Ok) pm3.push('SpO₂ 92~98%');
        if (pm3.length) { addErr('post-miss', '소생 후 처치 누락 — ' + pm3.join(' · ') + ' (−2)', 'post-miss', 2); return; }
      } else {
        var pm4 = [];
        if (!S.post.doc) pm4.push('DNR 문서·의료진 확인'); if (!S.post.fam) pm4.push('보호자 지지'); if (!S.post.gear) pm4.push('장비 정리'); if (!S.post.rep) pm4.push('사망 확인·보고'); if (!S.post.rec) pm4.push('기록');
        if (pm4.length) { addErr('post-miss2', '소생 중단 후 마무리 누락 — ' + pm4.join(' · ') + ' (−2)', 'post-miss2', 2); return; }
        if (postEvType() && !S.post.evOk) { addErr('post-ev-miss', '분기 대응 누락 — ' + postEvTitle() + ' 알맞게 대응해야 합니다 (−2)', 'post-ev-miss', 2); return; }
      }
      if (S.hygList.fin.count < 1) { addErr('fin-hyg', '마무리 손위생 누락 — 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'fin-hyg', 2); return; }
      completeStep(S.rosc ? 'ROSC 소생 후 간호·마무리 손위생 완료' : '소생 중단·마무리 손위생 완료'); return;
    }
    /* ── 11/11 간호기록지 ── */
    if (act === 'tcpr-open-record') { if (id !== 'post' && id !== 'recordstep') return; fx('tap'); openRecord(); return; }
    if (act === 'tcpr-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'tcpr-rec-check') {
      var ci2 = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.tcpr-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci2] = !S.record.checks[ci2]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.tcpr-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'tcpr-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.tcpr-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.tcpr-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'tcpr-rec-submit') {
      var doneN = S.record.checks.filter(Boolean).length;
      if (doneN < recordChecks().length || !S.record.resp) return;
      finish(); return;
    }
  }

  function dropDitem(uv, k) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'check') {
      if (k !== 'backboard' || S.check.board) return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
      if (inZone(uv.u, uv.v, POS.bkZone)) { S.check.board = true; fx('drop'); toast('백보드 앙와위·가슴 노출 ✓ — 단단한 바닥에서 고품질 압박이 가능합니다', 'ok'); paintOverlay(); paintCta(); instRefresh(); }
      else toast('환자·백보드 구역(점선)으로 백보드를 끌어다 놓으세요', 'info');
      return;
    }
    if (id === 'vent') {
      var v = S.vent;
      if (k !== 'opa' || v.opa || v.sub !== 'opa') return;
      if (inZone(uv.u, uv.v, POS.mouthZone)) { v.opa = true; v.sub = 'open'; fx('drop'); toast('OPA 삽입 ✓ — 이제 머리 젖히기·턱 들기, BVM E-C 클램프', 'ok'); paintOverlay(); paintCta(); instRefresh(); }
      else toast('입(기도) 구역(점선)으로 OPA를 끌어다 삽입하세요', 'info');
      return;
    }
    if (id === 'pads') {
      var p = S.pads;
      if (k === 'padA') {
        if (p.padA || p.sub !== 'padA') return;
        if (!inZone(uv.u, uv.v, POS.padAZone)) { toast('우측 쇄골하(우상흉부) 구역(점선)으로 패드를 끌어다 부착하세요', 'info'); return; }
        p.padA = true; p.sub = 'padB'; fx('drop'); toast('우측 쇄골하(우상흉부) 패드 부착 ✓ — 이제 좌측 전겨드랑이선 패드', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'padB') {
        if (p.padB || p.sub !== 'padB') return;
        if (!inZone(uv.u, uv.v, POS.padBZone)) { toast('좌측 전겨드랑이선(좌하흉부) 구역(점선)으로 패드를 끌어다 부착하세요', 'info'); return; }
        p.padB = true; p.sub = 'clean'; fx('drop'); toast('좌측 전겨드랑이선(좌하흉부) 패드 부착 ✓ — 이제 물기·패치·기기·케이블을 확인하세요', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'after') {
      var a = S.after;
      if (k !== 'epi' || a.epi) return;
      if (!a.cause) { toast('먼저 즉시 압박 재개·2분 주기·EtCO₂ 질 평가·5H·5T 원인 확인을 완료하세요', 'info'); return; }
      if (inZone(uv.u, uv.v, POS.epiZone)) { a.epi = true; fx('drop'); toast('에피네프린 1mg IV 투여 ✓ — 3~5분마다 반복·시각 기록', 'ok'); paintOverlay(); paintCta(); instRefresh(); }
      else toast('환자(에피 투여) 구역(점선)으로 에피네프린을 끌어다 놓으세요', 'info');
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
    var c = S.check, tm = S.team, cp = S.compress, v = S.vent, pd = S.pads, rh = S.rhythmSt, sh = S.shock, af = S.after, po = S.post;
    return {
      engine: 'tcprsim2', version: VERSION, id: 29, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, caseId: S.caseId, caseNote: S.caseNote, emr: S.emr, rxText: S.rxText, records: S.record.note,
      rhythm: S.rhythm, rhythmShort: rhythmShort(), rhythmName: rhythmName(), shockable: !!S.shockable, temp: S.temp, bp: S.bp, rosc: !!S.rosc,
      nitroPatch: !!S.nitroPatch, pacemaker: !!S.pacemaker, wetChest: !!S.wetChest, peds: !!S.peds, bystander: !!S.bystander,
      pregnant: !!S.pregnant, overdose: !!S.overdose, hypothermia: !!S.hypothermia, drowning: !!S.drowning,
      anaphylaxis: !!S.anaphylaxis, dnr: !!S.dnr, etco2: !!S.etco2, etco2v: S.etco2v,
      evType: checkEvType(), checkEvType: checkEvType(), teamEvType: teamEvType(), compEvType: compEvType(), ventEvType: ventEvType(),
      padsEvType: padsEvType(), shockEvType: shockEvType(), afterEvType: afterEvType(), postEvType: postEvType(),
      times: Object.assign({}, S.times),
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { response: !!c.response, pulseHold: Math.round((c.pulseHold || 0) * 100) / 100, pulse: !!c.pulse, codeblue: !!c.codeblue, defib: !!c.defib, board: !!c.board, trap: !!c.trap, ev: c.ev, evOk: !!c.evOk, evType: checkEvType(), evRevealed: checkEvRevealed(), ready: checkReady() },
      team: { roles: Object.assign({}, tm.roles), loopHold: Math.round((tm.loopHold || 0) * 100) / 100, loop: !!tm.loop, trap: !!tm.trap, trap2: !!tm.trap2, ev: tm.ev, evOk: !!tm.evOk, evType: teamEvType(), evRevealed: teamEvRevealed(), ready: teamReady() },
      compress: { sub: cp.sub, pos: !!cp.pos, depthVal: Number(cp.depthVal), depthSet: !!cp.depthSet, depthOk: !!cp.depthOk, rateVal: Number(cp.rateVal), rateSet: !!cp.rateSet, rateOk: !!cp.rateOk, hold: Math.round((cp.hold || 0) * 100) / 100, holdDone: !!cp.holdDone, recoil: !!cp.recoil, rotate: !!cp.rotate, trap: !!cp.trap, ev: cp.ev, evOk: !!cp.evOk, evType: compEvType(), evRevealed: compEvRevealed(), ready: compressReady(), depthRange: depthRange() },
      vent: { sub: v.sub, opa: !!v.opa, tilt: !!v.tilt, bvm: !!v.bvm, ratio: v.ratio, ratioOk: !!v.ratioOk, ratioGood: ventRatioGood(), hold: Math.round((v.hold || 0) * 100) / 100, breath: !!v.breath, trapHyper: !!v.trapHyper, trapAdv: !!v.trapAdv, ev: v.ev, evOk: !!v.evOk, evType: ventEvType(), evRevealed: ventEvRevealed(), ready: ventReady() },
      pads: { sub: pd.sub, padA: !!pd.padA, padB: !!pd.padB, dry: !!pd.dry, scrub: Math.round((pd.scrub || 0) * 1000) / 1000, patch: !!pd.patch, pace: !!pd.pace, conn: !!pd.conn, trap: !!pd.trap, ev: pd.ev, evOk: !!pd.evOk, evType: padsEvType(), evRevealed: padsEvRevealed(), ready: padsReady() },
      rhythmSt: { sub: rh.sub, pauseHold: Math.round((rh.pauseHold || 0) * 100) / 100, pause: !!rh.pause, wave: rh.wave, waveOk: !!rh.waveOk, cls: rh.cls, clsOk: !!rh.clsOk, trap: !!rh.trap, good: rhythmGoodKey(), ready: rhythmReady() },
      shock: { sub: sh.sub, oxy: !!sh.oxy, energyVal: Number(sh.energyVal), energySet: !!sh.energySet, energyOk: !!sh.energyOk, chargeHold: Math.round((sh.chargeHold || 0) * 100) / 100, charged: !!sh.charged, clear: !!sh.clear, fired: !!sh.fired, trap: !!sh.trap, ev: sh.ev, evOk: !!sh.evOk, evType: shockEvType(), evRevealed: shockEvType() !== '', ready: shockReady() },
      after: { immediate: !!af.immediate, cycle: !!af.cycle, quality: !!af.quality, cause: !!af.cause, epi: !!af.epi, trap: !!af.trap, ev: af.ev, evOk: !!af.evOk, evType: afterEvType(), evRevealed: afterEvRevealed(), ready: afterReady() },
      post: { airway: !!po.airway, vitals: !!po.vitals, ecg: !!po.ecg, temp: !!po.temp, report: !!po.report, spo2Val: Number(po.spo2Val), spo2Set: !!po.spo2Set, spo2Ok: !!po.spo2Ok, doc: !!po.doc, fam: !!po.fam, gear: !!po.gear, rep: !!po.rep, rec: !!po.rec, trap: !!po.trap, ev: po.ev, evOk: !!po.evOk, evType: postEvType(), evRevealed: postEvRevealed(), ready: postReady(), fin: S.hygList.fin.count > 0 },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, totalChecks: recordChecks().length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed, hold: S.hold ? S.hold.k : '',
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function checkFull() { return { response: true, pulseHold: HOLD_DUR, pulse: true, codeblue: true, defib: true, board: true, trap: false, ev: checkEvType() ? checkEvGood() : '', evOk: !!checkEvType() }; }
  function teamFull() { return { roles: { comp: true, air: true, defib: true, rec: true, drug: true }, loopHold: HOLD_DUR, loop: true, trap: false, trap2: false, ev: teamEvType() ? teamEvGood() : '', evOk: !!teamEvType() }; }
  function compressFull() { return { sub: 'done', pos: true, depthVal: S.peds ? 50 : 55, depthSet: true, depthOk: true, rateVal: 110, rateSet: true, rateOk: true, hold: HOLD_DUR, holdDone: true, recoil: true, rotate: true, trap: false, ev: compEvType() ? compEvGood() : '', evOk: !!compEvType() }; }
  function ventFull() { return { sub: 'done', opa: true, tilt: true, bvm: true, ratio: ventRatioGood(), ratioOk: true, hold: HOLD_DUR, breath: true, trapHyper: false, trapAdv: false, ev: ventEvType() ? ventEvGood() : '', evOk: !!ventEvType() }; }
  function padsFull() { return { sub: 'done', padA: true, padB: true, dry: true, patch: true, pace: true, conn: true, trap: false, ev: padsEvType() ? padsEvGood() : '', evOk: !!padsEvType() }; }
  function rhythmFull() { return { sub: 'done', pauseHold: HOLD_DUR, pause: true, wave: rhythmGoodKey(), waveOk: true, cls: S.shockable ? 'shock' : 'noshock', clsOk: true, trap: false }; }
  function shockFull() {
    if (!S.shockable) return { sub: 'noshock', oxy: false, energyVal: 150, energySet: false, energyOk: false, chargeHold: 0, charged: false, clear: false, fired: false, trap: false, ev: shockEvGood(), evOk: true };
    return { sub: 'done', oxy: true, energyVal: EN_TGT, energySet: true, energyOk: true, chargeHold: HOLD_DUR, charged: true, clear: true, fired: true, trap: false, ev: '', evOk: false };
  }
  function afterFull() { return { immediate: true, cycle: true, quality: true, cause: true, epi: true, trap: false, ev: afterEvType() ? afterEvGood() : '', evOk: !!afterEvType() }; }
  function postFull() {
    if (S.rosc) return { airway: true, vitals: true, ecg: true, temp: true, report: true, spo2Val: 95, spo2Set: true, spo2Ok: true, doc: false, fam: false, gear: false, rep: false, rec: false, trap: false, ev: '', evOk: false };
    return { airway: false, vitals: false, ecg: false, temp: false, report: false, spo2Val: 90, spo2Set: false, spo2Ok: false, doc: true, fam: true, gear: true, rep: true, rec: true, trap: false, ev: postEvGood(), evOk: true };
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.hold = null; S.complete = null; S.aborted = ''; S._once = {};
    S.hygList = newHygList();
    S.check = newCheck(); S.team = newTeam(); S.compress = newCompress(); S.vent = newVent(); S.pads = newPads(); S.rhythmSt = newRhythm();
    S.shock = newShock(); S.after = newAfter(); S.post = newPost(); S.record = newRecord();
    S.times = { start: hhmmNow(), call: '', comp: '', shock: '', epi: '', rosc: '' };
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      var cap = S.items.filter(function (it) { return it.ok; }).length;
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < cap) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    enterStep(i);
    if (i >= 2) { S.check = checkFull(); S.hygList.main.count = Math.max(1, S.hygList.main.count); if (checkEvType() && !S.times.call) S.times.call = hhmmNow(); }
    if (i >= 3) S.team = teamFull();
    if (i >= 4) { S.compress = compressFull(); if (!S.times.comp) S.times.comp = hhmmNow(); }
    if (i >= 5) { S.vent = ventFull(); if (!S.times.comp) S.times.comp = hhmmNow(); }
    if (i >= 6) { S.pads = padsFull(); if (!S.times.comp) S.times.comp = hhmmNow(); }
    if (i >= 7) S.rhythmSt = rhythmFull();
    if (i >= 8) { S.shock = shockFull(); if (S.shockable && !S.times.shock) S.times.shock = hhmmNow(); }
    if (i >= 9) { S.after = afterFull(); if (!S.times.epi) S.times.epi = hhmmNow(); }
    if (i >= 10) { S.post = postFull(); S.hygList.fin.count = Math.max(1, S.hygList.fin.count); if (S.rosc && !S.times.rosc) S.times.rosc = hhmmNow(); }
    paintAll();
  }

  window.NS_TCPRSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 29; } catch (e) { return false; }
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
        S.check = checkFull(); S.team = teamFull(); S.compress = compressFull(); S.vent = ventFull(); S.pads = padsFull();
        S.rhythmSt = rhythmFull(); S.shock = shockFull(); S.after = afterFull(); S.post = postFull();
        if (!S.times.call) S.times.call = hhmmNow();
        if (!S.times.comp) S.times.comp = hhmmNow();
        if (S.shockable && !S.times.shock) S.times.shock = hhmmNow();
        if (!S.times.epi) S.times.epi = hhmmNow();
        if (S.rosc && !S.times.rosc) S.times.rosc = hhmmNow();
        S.record = newRecord();
        S.complete = null; S.armed = null; S.drag = null; S.hold = null; S._hygKey = null;
        S.stepIdx = 10;
        paintAll();
        openRecord();
      }
    }
  };
})();
