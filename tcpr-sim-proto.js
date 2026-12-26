/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.37.0 — 29번 BLS·제세동기 심화(팀 CPR) 「2D 벡터 황금 엔진」(NS_TCPRSIM)
   ─ 01~28번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비·현장 안전 확인(카트 — 수동 제세동기·모니터·제세동 패드·BVM·산소 공급 라인·백보드·응급카트·OPA·흡인기·스톱워치·청결 장갑·손소독제·간호기록지 + 함정: 방전된 제세동기·백보드 누락·산소 미연결, −2)
      → 2) 손위생 6단계·청결 장갑 · 반응 확인 · 경동맥 맥박/호흡 동시 10초 이내 확인 · 코드블루(응급팀) 호출·수동 제세동기 요청 · 백보드 앙와위 (10초 초과/맥박 미확인 −2 · DNR·가족 요청 분기: 문서·의료진 확인 전 CPR 시작)
      → 3) 팀 역할 배분(압박자·기도/환기·제세동기/리듬 분석·기록자·약물/IV 담당) · 지명·복창(폐쇄루프 Closed-loop) 의사소통 (보호자 동반 소아 분기: 부드럽게 멈추고 역할 지정·CPR 중단 금지)
      → 4) 고품질 가슴압박(2인 구조자) — 흉골 하반부·성인 5~6cm·100~120회/분·완전 이완·중단 <10초·2분(5주기)마다 교대 (임신 후기 자궁좌측이동 · 소아 약 5cm·15:2 · 저체온 · 익수 분기)
      → 5) 기도 확보·BVM 환기 — OPA·머리 젖히기·턱 들기·E-C 클램프·산소 연결·30:2(소아 2인 15:2)·1회 호흡 1초 이상·과환기 금지·전문기도기 후 6초마다 1회(분당 10회) (약물 과다복용 분기: 머리 옆으로·분비물 배출·기도 확인)
      → 6) 수동 제세동기 패드 부착 — 우측 쇄골하·좌측 전겨드랑이선·가슴 물기 제거·니트로글리세린 패치 제거·페이스메이커 2.5cm 회피·케이블 연결 (페이스메이커 · 젖은 가슴 · 니트로 패치 분기)
      → 7) 리듬 분석(압박 10초 이내 일시 중단) — 충격 가능 리듬(VF/무맥성 VT) vs 충격 불가 리듬(Asystole/PEA) 판독
      → 8) 안전 확인(「모두 물러나세요!」·산소 공급원 분리·육안 확인) 및 충격 전달(이상성 120~200J / 단상성 360J) · 충격 불가 리듬은 즉시 압박 재개·에피네프린 (안전 미확인 −2)
      → 9) 충격 직후 즉시 가슴압박 재개(맥박 확인 위해 지체 금지 −2) · 2분 주기 재평가 · 에피네프린 3~5분마다 · EtCO₂ 질 평가 · ROSC 판정 / DNR 확인 시 소생 중단 (EtCO₂ 8mmHg · 아나필락시스 분기)
      → 10) ROSC 판정·소생 후 간호(기도·산소 SpO₂ 92~98%·저혈압·12유도 ECG·체온관리 32~36℃·보고) / 소생 중단 시 기록·보호자 지지·장비 정리·마무리 손위생 6단계(누락 −2)
      → 11) CPR 간호기록지(발견·호출·압박 시작 시각·리듬 변화·제세동 에너지/시각/횟수·투여 약물·ROSC 시각/경과·팀 구성·본명 0건·scrollTop 보존) → 성적표(다시 연습하기·확인·나가기)
   ─ 모든 선택자 .tcpr-root 하위 스코프 격리 · html[data-tcprsim]은 마운트 중에만 존재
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
  /* 2/11 반응·호흡·경동맥 맥박 동시 확인(10초 이내) */
  var CHECK_OPTS = [
    ['fast', '어깨를 두드려 반응을 확인하고 경동맥 맥박과 호흡을 동시에 10초 이내로 확인한다', '정답 — 반응 확인·경동맥 맥박/호흡 동시 10초 이내'],
    ['slow', '맥박을 30초 동안 천천히 확인한 뒤 판단한다', '함정 −2 (10초 초과)'],
    ['nopulse', '맥박은 확인하지 않고 바로 가슴압박을 시작한다', '함정 −2 (맥박 미확인)'],
    ['nodefib', '반응이 없으면 호흡·맥박 확인 없이 바로 제세동기를 붙인다', '함정 −2 (호흡·맥박 확인 먼저)']
  ];
  var CHECK_ROWS = [
    ['response', '① 어깨를 두드리고 “괜찮으세요?”라고 불러 반응을 확인한 뒤 주변에 도움을 요청한다'],
    ['pulse', '② 경동맥 맥박과 호흡을 동시에 10초 이내로 확인한다(맥박 없음·호흡 없음 — 심정지)'],
    ['codeblue', '③ 코드블루(응급팀)를 호출한다 — “코드블루! ○○병실 심정지!”'],
    ['defib', '④ 수동 제세동기와 응급카트를 즉시 요청한다'],
    ['position', '⑤ 환자를 단단한 바닥(백보드)에 앙와위로 눕히고 가슴을 노출해 주변을 정리한다']
  ];
  /* DNR·가족 요청 — STEP 2 분기 (bls-dnr-family) */
  var DNR_OPTS = [
    ['dnrok', 'DNR 문서·의료진 확인을 즉시 확인하고, 확인 전까지는 CPR을 시작하며 담당 의료진을 호출한다', '정답 — 문서·의료진 확인 전 CPR 시작·담당 호출'],
    ['family', '가족 말만 듣고 아무 조치 없이 기다린다', '함정 −2 (확인 전에는 CPR 시작)'],
    ['stop', 'DNR 문서를 확인하지 않고 CPR을 영구 중단한다', '함정 −2 (확인 절차 필요)'],
    ['move', '환자를 다른 병실로 옮긴다', '함정 −2 (응급 평가가 우선)']
  ];
  /* 3/11 팀 역할 배분·폐쇄루프 의사소통 */
  var TEAM_OPTS = [
    ['loop', '리더가 역할을 지명하고 담당자가 “확인했습니다”라고 복창하는 폐쇄루프(Closed-loop) 의사소통으로 역할을 확인한다', '정답 — 지명·복창(폐쇄루프)'],
    ['vague', '“누군가”에게 기도와 약을 맡기고 담당자를 확인하지 않는다', '함정 −2 (역할 불명확)'],
    ['oneperson', '혼자서 압박·환기·제세동을 모두 하겠다고 한다', '함정 −2 (팀 역할 분담 필요)'],
    ['silent', '역할은 정했지만 구령·복창 없이 각자 진행한다', '함정 −2 (폐쇄루프 의사소통 필요)']
  ];
  var TEAM_ROWS = [
    ['comp', '① 압박자(1번 구조자) — 가슴압박 담당을 지명하고 2분마다 교대를 예고한다'],
    ['air', '② 기도·환기 담당(2번 구조자) — 기도 확보·BVM 환기를 맡긴다'],
    ['defib', '③ 제세동기·리듬 분석 담당 — 패드 부착·리듬 분석·충격을 맡긴다'],
    ['rec', '④ 기록자 — 발견·호출·압박 시작·충격·약물·ROSC 시각을 실시간 기록한다'],
    ['drug', '⑤ 약물/IV 담당 — 정맥로 확보·에피네프린 준비·투여 시각을 확인한다']
  ];
  /* 보호자 동반 소아 — STEP 3 분기 (bls-child-arrest) */
  var BYSTANDER_OPTS = [
    ['bystandok', '보호자를 부드럽게 멈추고 도움을 요청할 사람을 지정하며 CPR을 중단하지 않는다', '정답 — 보호자 배려·역할 지정·CPR 중단 금지'],
    ['hug', '아이를 안기고 CPR을 멈춘다', '함정 −2 (중단은 관류를 크게 떨어뜨림)'],
    ['push', '보호자를 밀어내고 설명하지 않는다', '함정 −2 (설명·배려 필요)'],
    ['noaed', '보호자가 있으니 AED를 붙이지 않는다', '함정 −2 (즉시 AED 적용)']
  ];
  /* 4/11 고품질 가슴압박 */
  var COMP_OPTS = [
    ['good', '흉골 하반부(양유두 사이)를 5~6cm 깊이, 100~120회/분 속도로 강하고 빠르게 압박하고 매번 완전히 이완한다', '정답 — 5~6cm · 100~120회/분 · 완전 이완'],
    ['shallow', '2~3cm 깊이로 빠르게만 압박한다', '함정 −2 (깊이 부족 — 관류 감소)'],
    ['norecoil', '압박 후 흉벽을 다시 올리지 않고 계속 누른다', '함정 −2 (완전 이완 없음)'],
    ['slow', '60회/분 속도로 천천히 압박한다', '함정 −2 (100~120회/분 미달)']
  ];
  var COMP_ROWS = [
    ['pos', '① 압박 위치 — 흉골 하반부(양유두 사이, 흉골 중앙 아래쪽)에 손바닥 뒤꿈치를 댄다'],
    ['depth', '② 깊이 — 성인 5~6cm로 강하고 빠르게 압박한다(소아는 약 5cm·흉곽 전후지름의 1/3)'],
    ['rate', '③ 속도 — 100~120회/분으로 일정하게 압박한다'],
    ['recoil', '④ 완전 이완 — 매 압박 후 흉벽이 완전히 돌아오게 하고 압박 중 손을 떼지 않는다'],
    ['rotate', '⑤ 압박 중단 <10초를 지키고 2분(5주기)마다 압박자를 교대한다(교대는 5초 이내)']
  ];
  /* 임신 후기 심정지 — STEP 4 분기 (bls-pregnant) */
  var PREGNANT_OPTS = [
    ['pregok', '가슴압박을 유지하면서 자궁좌측이동을 하고 즉시 응급팀·산부인과를 호출한다', '정답 — 압박 유지·자궁좌측이동·응급팀/산부인과 호출'],
    ['side', '옆으로 눕혀 압박한다', '함정 −2 (가슴압박은 앙와위에서)'],
    ['stop', '임신이라며 CPR을 멈춘다', '함정 −2 (CPR을 계속해야 함)'],
    ['nodefib', '임신부에게는 제세동기를 쓰지 않는다', '함정 −2 (임신부도 동일하게 제세동)']
  ];
  /* 소아 심정지 — STEP 4 분기 (bls-child-arrest) */
  var PEDS_OPTS = [
    ['pedsok', '소아는 가슴압박 약 5cm(흉곽 전후지름의 1/3)로 압박하고 2인 구조자 환기는 15:2로 시행한다', '정답 — 소아 약 5cm·2인 구조자 15:2'],
    ['adult', '성인과 똑같이 5~6cm 깊이·30:2로 환기한다', '함정 −2 (소아 2인 구조자는 15:2)'],
    ['shallow', '2~3cm로 얕게 압박한다', '함정 −2 (소아 깊이는 약 5cm)'],
    ['rate', '60회/분으로 천천히 압박한다', '함정 −2 (100~120회/분)']
  ];
  /* 저체온 심정지 — STEP 4 분기 (bls-hypothermia) */
  var HYPO_OPTS = [
    ['hypook', '가슴압박·제세동을 계속하면서 젖은 옷을 제거하고 보온·재가온 준비를 하며 보고한다', '정답 — 압박·제세동 유지·젖은 옷 제거·보온/재가온 준비·보고'],
    ['notarrest', '체온이 낮으면 심정지가 아니라고 본다', '함정 −2 (저체온도 심정지 대상)'],
    ['dryfirst', 'CPR을 멈추고 말리기만 한다', '함정 −2 (CPR을 계속해야 함)'],
    ['hotwater', '뜨거운 물에 담근다', '함정 −2 (급성 재가온은 부정맥·화상 위험)']
  ];
  /* 익수 후 심정지 — STEP 4 분기 (bls-drowning) */
  var DROWN_OPTS = [
    ['drownok', '젖은 옷을 제거하고 보온하면서 가슴압박·인공호흡·제세동을 계속한다', '정답 — 젖은 옷 제거·보온·CPR/제세동 계속'],
    ['spit', '물을 뱉어내게 하느라 2분간 기다린다', '함정 −2 (CPR 중단을 늘리면 안 됨)'],
    ['stopcold', '체온이 낮으니 CPR을 멈춘다', '함정 −2 (CPR을 유지해야 함)'],
    ['noaed', '익수 환자에게는 제세동기를 사용하지 않는다', '함정 −2 (AED 적용·리듬 확인 필요)']
  ];
  /* 5/11 기도 확보·BVM 환기 */
  var VENT_OPTS = [
    ['a302', '전문기도기 삽입 전에는 압박 30회 : 환기 2회(30:2)로 시행하고, 1회 호흡은 1초 이상 나누어 가슴이 적당히 올라올 정도만 환기한다', '정답 — 30:2 · 1초 이상 · 과환기 금지'],
    ['peds152', '소아(2인 구조자)는 압박 15회 : 환기 2회(15:2)로 시행하고, 1회 호흡은 1초 이상 나누어 과환기하지 않는다', '정답 — 소아 15:2 · 1초 이상 · 과환기 금지'],
    ['hyper', '가슴이 크게 들릴 때까지 빠르고 크게 여러 번 환기한다', '함정 −2 (과환기 — 정맥귀환 감소)'],
    ['a106', '전문기도기 삽입 전부터 6초마다 1회(분당 10회) 환기만 한다', '함정 −2 (10회/분은 전문기도기 삽입 후)'],
    ['notvent', '환기는 하지 않고 가슴압박만 계속한다', '함정 −2 (30:2 또는 15:2 환기 필요)']
  ];
  var VENT_ROWS = [
    ['opa', '① 구강인두 기도유지기(OPA)를 크기 측정 후 삽입하고 머리 젖히기·턱 들기로 기도를 개방한다'],
    ['bvm', '② BVM(백밸브마스크)을 코·입에 밀착하고 E-C 클램프로 고정한다(산소 라인 연결·고농도 산소)'],
    ['ratio', '③ 전문기도기 삽입 전에는 압박:환기 30:2(소아 2인 15:2)로 시행한다'],
    ['breath', '④ 1회 호흡은 1초 이상 나누어 가슴이 적당히 올라올 정도만 환기한다(과환기 금지)'],
    ['adv', '⑤ 전문기도기 삽입 후에는 압박을 멈추지 않고 6초마다 1회(분당 10회) 환기한다']
  ];
  /* 약물 과다복용 — STEP 5 분기 (bls-drug-overdose) */
  var OVERDOSE_OPTS = [
    ['overdoseok', '머리를 옆으로 돌려 분비물을 배출시키고 기도를 확인하며 CPR을 계속한다', '정답 — 머리 옆으로·분비물 배출·기도 확인·CPR 유지'],
    ['swallow', '약을 억지로 삼키게 한다', '함정 −2 (흡인·폐색 위험)'],
    ['fingers', '입에 손을 깊숙이 넣는다', '함정 −2 (손상·흡인 위험)'],
    ['stop', '약 때문이라며 CPR을 멈춘다', '함정 −2 (CPR을 유지해야 함)']
  ];
  /* 6/11 수동 제세동기 패드 부착 */
  var PADS_OPTS = [
    ['padsok', '우측 쇄골하(우상흉부)와 좌측 전겨드랑이선(좌하흉부)에 패드를 부착하고 케이블을 제세동기에 연결한다', '정답 — 우측 쇄골하·좌측 전겨드랑이선'],
    ['apex', '우측 쇄골하와 좌측 쇄골하에 나란히 부착한다', '함정 −2 (좌측은 전겨드랑이선)'],
    ['abdo', '우측 쇄골하와 복부(배꼽 아래)에 부착한다', '함정 −2 (좌하흉부·전겨드랑이선)'],
    ['back', '양쪽 어깨 뒤(등)에 부착한다', '함정 −2 (전-측면 부착)']
  ];
  /* 영구 페이스메이커 — STEP 6 분기 (bls-dnr-family) */
  var PACE_OPTS = [
    ['pacemakerok', '페이스메이커 삽입 부위(흉벽 흉터)에서 2.5cm 이상 떨어뜨려 패드를 부착한다', '정답 — 페이스메이커에서 2.5cm 이상 회피'],
    ['overpace', '페이스메이커 위에 그대로 패드를 붙인다', '함정 −2 (기기 손상·충격 에너지 분산)'],
    ['nopad', '페이스메이커가 있으면 제세동을 시행하지 않는다', '함정 −2 (위치를 옮겨 동일하게 제세동)'],
    ['abd', '페이스메이커 위와 복부에 부착한다', '함정 −2 (페이스메이커 회피·좌측 전겨드랑이선)']
  ];
  /* 젖은 가슴(익수) — STEP 6 분기 (bls-drowning) */
  var WET_OPTS = [
    ['wetok', '가슴의 물기를 수건으로 닦아 건조시킨 뒤 패드를 부착한다', '정답 — 물기 제거 후 패드 부착'],
    ['wetpad', '젖은 가슴에 그대로 패드를 부착한다', '함정 −2 (전류 분산·화상 위험)'],
    ['nowipe', '물기를 닦지 않고 충전·방전한다', '함정 −2 (화상·접촉 위험)'],
    ['nopad', '젖었으니 제세동을 하지 않는다', '함정 −2 (닦은 뒤 제세동)']
  ];
  /* 니트로글리세린 패치 — STEP 6 분기 (bls-adult-ward-vf) */
  var NITRO_OPTS = [
    ['nitrook', '우측 쇄골하의 니트로글리세린 패치를 제거하고 피부를 닦아낸 뒤 패드를 부착한다', '정답 — 니트로 패치 제거·피부 닦기·부착'],
    ['overnitro', '니트로 패치 위에 그대로 패드를 붙인다', '함정 −2 (화상·전류 차단)'],
    ['other', '패치는 그대로 두고 좌측에만 패드를 붙인다', '함정 −2 (패치 제거 필요)'],
    ['nopad', '패치 때문에 제세동을 하지 않는다', '함정 −2 (패치 제거 후 제세동)']
  ];
  var PADS_ROWS = [
    ['position', '① 우측 쇄골하(우상흉부)·좌측 전겨드랑이선(좌하흉부)에 패드를 부착한다'],
    ['dry', '② 가슴의 물기·땀을 수건으로 닦아 건조시킨다(젖은 가슴 — 전류 분산·화상 위험)'],
    ['patch', '③ 니트로글리세린 패치·약물 패치를 제거하고 피부를 닦는다'],
    ['pacemaker', '④ 페이스메이커 등 삽입 기기가 있으면 2.5cm 이상 떨어뜨려 부착한다'],
    ['connect', '⑤ 케이블을 수동 제세동기에 연결하고 전원·패드 유효기간을 확인한다']
  ];
  /* 7/11 리듬 분석 */
  var RHYTHM_OPTS = [
    ['vf', '심실세동(VF) — 충격 가능 리듬: 즉시 제세동', 'VF · 충격 가능'],
    ['pvt', '무맥성 심실빈맥(pVT) — 충격 가능 리듬: 즉시 제세동', '무맥성 VT · 충격 가능'],
    ['as', '무수축(Asystole) — 충격 불가 리듬: 즉시 압박 재개·에피네프린', 'Asystole · 충격 불가'],
    ['pea', '무맥성 전기활동(PEA) — 충격 불가 리듬: 즉시 압박 재개·원인 교정·에피네프린', 'PEA · 충격 불가']
  ];
  var RHYTHM_ROWS = [
    ['pause', '① 리듬 분석 전 가슴압박을 10초 이내로 일시 중단한다'],
    ['clear', '② 「모두 떨어지세요!」를 구령해 아무도 환자와 접촉하지 않게 한다'],
    ['wave', '③ 모니터 파형을 확인해 리듬을 판독한다'],
    ['branch', '④ 충격 가능 리듬(VF/무맥성 VT)과 충격 불가 리듬(Asystole/PEA)을 구분해 다음 행동을 결정한다']
  ];
  /* 8/11 안전 확인·제세동 (충격 가능 리듬) */
  var SHOCK_OPTS = [
    ['biphasic', '이상성(양방향파) 제세동기 — 120~200J(제조사 권장 에너지)로 설정한다', '정답 — 이상성 120~200J (단상성은 360J)'],
    ['mono360', '기기와 상관없이 단상성 기준 360J로 설정한다', '함정 −2 (360J는 단상성 기기에서만)'],
    ['low', '50J로 낮춰서 충격한다', '함정 −2 (에너지 부족)'],
    ['nocharge', '충전 없이 바로 방전한다', '함정 −2 (에너지 설정·충전 필요)']
  ];
  var SHOCK_ROWS = [
    ['clear', '① 「모두 물러나세요(Clear)!」를 구령하고 모든 사람이 환자·침대에서 떨어졌는지 육안으로 확인한다'],
    ['oxy', '② 산소 공급원(산소 마스크·산소관)을 환자 몸에서 떼어내거나 멀리한다'],
    ['energy', '③ 에너지를 설정(이상성 120~200J / 단상성 360J)하고 충전한다'],
    ['button', '④ 육안 확인 후 “모두 떨어졌습니다, 충격!” 구령과 함께 제세동 버튼을 누른다'],
    ['confirm', '⑤ 충격 전달을 확인하고 즉시 가슴압박을 재개한다']
  ];
  /* 충격 불가 리듬 — STEP 8 분기 */
  var NOSHOCK_OPTS = [
    ['noshockok', '충격하지 않고 즉시 가슴압박을 재개하며 2분마다 리듬을 재분석하고 에피네프린을 3~5분마다 투여한다', '정답 — 충격 없이 즉시 압박 재개·2분 주기 재분석·에피네프린 3~5분'],
    ['shockas', '무수축에서도 충전·방전을 시도한다', '함정 −2 (충격 불가 리듬)'],
    ['wait', '모니터를 보며 1분간 리듬을 관찰한다', '함정 −2 (즉시 압박 재개)'],
    ['stop', '리듬이 안 좋으니 소생을 중단한다', '함정 −2 (소생술 지속·가역 원인 교정)']
  ];
  var NOSHOCK_ROWS = [
    ['immediate', '① 충격하지 않고 즉시 가슴압박을 재개한다'],
    ['recheck', '② 2분(5주기)마다 리듬을 재분석한다(압박 중단 10초 이내)'],
    ['epi', '③ 에피네프린 1mg IV를 3~5분마다 투여하고 시각을 기록한다'],
    ['cause', '④ 가역적 원인(5H·5T — 저산소·저혈량·저체온·전해질·약물 등)을 확인·교정한다']
  ];
  /* 9/11 즉시 압박 재개·2분 주기 재평가 */
  var OUTCOME_OPTS = [
    ['rosc', '생리적 징후(움직임·호흡·헛기침)가 보이면 맥박·호흡을 10초 이내 확인해 ROSC를 판정한다', 'ROSC 판정 — 맥박·호흡 10초 이내 확인'],
    ['stop', 'DNR 문서·의료진 확인이 완료되어 소생술을 중단하고 기록·보호자 지지로 넘어간다', '소생 중단 — 문서·의료진 확인 후'],
    ['pause', '충격 직후 리듬 확인을 기다리며 30초간 압박을 멈춘다', '함정 −2 (충격 직후 즉시 압박 재개)'],
    ['pulse30', '충격 직후 맥박이 돌아왔는지 1분간 확인한다', '함정 −2 (즉시 압박 재개·2분 주기 확인)']
  ];
  /* EtCO₂ 질 평가 — STEP 9 분기 (bls-etco2-quality) */
  var ETCO2_OPTS = [
    ['etco2ok', '압박 질·깊이·속도와 환기·기도 위치를 점검하고 2분 교대를 확인한다', '정답 — 압박 질·환기·기도 위치 점검·2분 교대 확인'],
    ['ignore', 'EtCO₂는 무시해도 된다', '함정 −2 (CPR 질 지표)'],
    ['hyper', '과다 환기를 한다', '함정 −2 (정맥귀환 감소)'],
    ['stop', '압박을 멈추고 기다린다', '함정 −2 (CPR 유지)']
  ];
  /* 아나필락시스 심정지 — STEP 9 분기 (bls-anaphylaxis) */
  var ANAPH_OPTS = [
    ['anaphok', '즉시 CPR을 시작하고 에피네프린 IM·산소·수액 등 아나필락시스 처방을 준비해 보고한다', '정답 — 즉시 CPR + 에피네프린 IM·산소·수액 준비·보고'],
    ['antihist', '항히스타민제만 먹이고 관찰한다', '함정 −2 (에피네프린·CPR이 우선)'],
    ['wait', '알레르기 약을 기다리며 CPR을 늦춘다', '함정 −2 (즉시 CPR 필요)'],
    ['cause', '원인 약을 계속 투여한다', '함정 −2 (즉시 중단해야 함)']
  ];
  var AFTER_ROWS = [
    ['immediate', '① 충격 직후 리듬 확인을 기다리지 말고 즉시 가슴압박을 재개한다(맥박 확인 위해 지체 금지)'],
    ['cycle', '② 2분(5주기)마다 압박자 교대·리듬 재분석·맥박 확인(10초 이내)을 한다'],
    ['epi', '③ 충격 불가 리듬·소생술 지속 시 에피네프린 1mg IV를 3~5분마다 투여하고 시각을 기록한다'],
    ['quality', '④ EtCO₂(정상 35~45mmHg, CPR 질 <10mmHg 주의)·파형으로 압박 질을 점검하고 압박 중단을 최소화한다'],
    ['signs', '⑤ 생리적 징후(움직임·호흡·헛기침)나 ROSC가 보이면 10초 이내 맥박·호흡을 확인해 판정한다']
  ];
  /* 10/11 ROSC 판정·소생 후 간호 */
  var POST_OPTS_ROSC = [
    ['spo2ok', '산소를 공급해 SpO₂ 92~98%를 목표로 유지한다', '정답 — SpO₂ 92~98% 목표'],
    ['spo2100', 'SpO₂ 100%로 최대한 높게 유지한다', '함정 −2 (과산소증 — 92~98% 목표)'],
    ['roomair', '산소를 끄고 실내공기로 둔다', '함정 −2 (산소 공급 필요)'],
    ['noecg', '12유도 심전도는 시행하지 않는다', '함정 −2 (12유도 ECG 시행)']
  ];
  var ROSC_ROWS = [
    ['airway', '① 기도를 확보하고 산소를 공급해 SpO₂ 92~98%를 목표로 한다(과산소증 주의)'],
    ['vitals', '② 활력징후(혈압·맥박·호흡)를 사정하고 저혈압(수축기 <90mmHg)·저관류 징후를 확인한다'],
    ['ecg', '③ 12유도 심전도를 시행하고 ST분절·부정맥을 확인해 보고한다'],
    ['temp', '④ 체온관리(치료적 저체온 32~36℃ 유도)와 혈당·신경학적 상태를 확인한다'],
    ['report', '⑤ 담당 의료진에게 ROSC 시각·경과·시행 내용을 보고하고 인수인계한다']
  ];
  /* 10/11 소생 중단·마무리 */
  var POST_OPTS_TERM = [
    ['termok', 'DNR 문서·의료진 확인 후 소생술을 중단하고 기록·보호자 지지·장비 정리를 한다', '정답 — 문서·의료진 확인 후 중단·기록·보호자 지지'],
    ['never', '가족이 요청하면 문서·의료진 확인 없이 바로 중단한다', '함정 −2 (문서·의료진 확인 필요)'],
    ['alone', '보호자에게 설명하지 않고 장비만 정리한다', '함정 −2 (보호자 지지·설명 필요)'],
    ['norecord', '기록 없이 장비를 정리한다', '함정 −2 (기록 필요)']
  ];
  var TERM_ROWS = [
    ['doc', '① DNR 문서·의료진 확인과 소생 중단 결정 시각을 기록에 남긴다'],
    ['family', '② 보호자에게 사정·경과를 설명하고 지지·애도 간호를 제공한다'],
    ['care', '③ 환자를 존엄하게 돌보며 장비(패드·제세동기·산소)를 제거·정리한다'],
    ['report', '④ 담당 의료진에게 사망 확인·기록·보고를 인계한다'],
    ['record', '⑤ 모든 시행 내용과 중단 시각을 간호기록지에 기록한다']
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
  /* ── SVG 아이콘 (48×48, 통일 외곽선) ── */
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
    var p = { name: '김OO', sex: '남', age: 67, regNo: '20261225', birth: '1959-03-14', room: '내과 병동', dx: '심정지 — BLS·제세동기 심화(팀 CPR)', cc: '……(의식 없음, 호흡 없음, 맥박 없음)' };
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
    p.age = Number(p.age) || 67;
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
  function newCheck() { return { opt: '', optOk: false, ev: '', evOk: false, rows: { response: false, pulse: false, codeblue: false, defib: false, position: false } }; }
  function newTeam() { return { opt: '', optOk: false, ev: '', evOk: false, rows: { comp: false, air: false, defib: false, rec: false, drug: false } }; }
  function newComp() { return { opt: '', optOk: false, ev: '', evOk: false, rows: { pos: false, depth: false, rate: false, recoil: false, rotate: false }, trap: false }; }
  function newVent() { return { opt: '', optOk: false, ev: '', evOk: false, rows: { opa: false, bvm: false, ratio: false, breath: false, adv: false }, trap: false }; }
  function newPads() { return { opt: '', optOk: false, ev: '', evOk: false, rows: { position: false, dry: false, patch: false, pacemaker: false, connect: false }, trap: false }; }
  function newRhythm() { return { opt: '', optOk: false, rows: { pause: false, clear: false, wave: false, branch: false }, trap: false }; }
  function newShock() { return { opt: '', optOk: false, ev: '', evOk: false, rows: { clear: false, oxy: false, energy: false, button: false, confirm: false, immediate: false, recheck: false, epi: false, cause: false }, trap: false }; }
  function newAfter() { return { opt: '', optOk: false, ev: '', evOk: false, rows: { immediate: false, cycle: false, epi: false, quality: false, signs: false }, trap: false }; }
  function newPost() { return { opt: '', optOk: false, rows: { airway: false, vitals: false, ecg: false, temp: false, report: false }, trap: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }

  /* ── 분기 판정 ── */
  function checkEvType() { if (!S) return ''; if (S.dnr) return 'dnr'; return ''; }
  function checkEvOpts() { return checkEvType() === 'dnr' ? DNR_OPTS : []; }
  function checkEvGood() { return 'dnrok'; }
  function checkEvTitle() {
    if (checkEvType() === 'dnr') return '가족: “연명치료 안 하기로 했어요” — 사전연명의료의향서(DNR) 문서·의료진 확인이 필요합니다!';
    return '';
  }
  function teamEvType() { if (!S) return ''; if (S.bystander) return 'bystander'; return ''; }
  function teamEvOpts() { return teamEvType() === 'bystander' ? BYSTANDER_OPTS : []; }
  function teamEvGood() { return 'bystandok'; }
  function teamEvTitle() {
    if (teamEvType() === 'bystander') return '보호자: “우리 아이 살려 주세요!” — 보호자가 아이를 안으려 합니다!';
    return '';
  }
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
  function compEvTitle() {
    var k = compEvType();
    if (k === 'pregnant') return '임신 34주 산모입니다 — 가슴압박을 유지하며 자궁좌측이동·응급팀/산부인과 호출이 필요합니다!';
    if (k === 'peds') return '학령기 소아 심정지입니다 — 소아 가슴압박 깊이(약 5cm·흉곽 1/3)와 2인 구조자 15:2가 필요합니다!';
    if (k === 'hypothermia') return '한파에 쓰러져 체온 ' + Number(S.temp).toFixed(1) + '℃·피부가 차갑고 반응·호흡이 없습니다 — 저체온 심정지입니다!';
    if (k === 'drowning') return '물에서 구조된 환자로 옷이 젖어 있고 체온 ' + Number(S.temp).toFixed(1) + '℃입니다 — 익수 후 심정지입니다!';
    return '';
  }
  function ventEvType() { if (!S) return ''; if (S.overdose) return 'overdose'; return ''; }
  function ventEvOpts() { return ventEvType() === 'overdose' ? OVERDOSE_OPTS : []; }
  function ventEvGood() { return 'overdoseok'; }
  function ventEvTitle() {
    if (ventEvType() === 'overdose') return '입가에 약 조각과 거품이 보입니다 — 약물 과다복용 의심, 기도 폐색·흡인을 예방해야 합니다!';
    return '';
  }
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
  function padsEvTitle() {
    var k = padsEvType();
    if (k === 'pacemaker') return '좌상흉부 흉벽에 영구 페이스메이커 삽입 흉터가 있습니다 — 패드 위치를 조정해야 합니다!';
    if (k === 'wet') return '가슴이 젖어 있습니다(익수) — 물기를 닦기 전에는 패드가 밀착되지 않습니다!';
    if (k === 'nitro') return '우측 쇄골하에 니트로글리세린 패치가 붙어 있습니다 — 패치를 제거해야 합니다!';
    return '';
  }
  function ventGoodKey() { return (S && S.peds) ? 'peds152' : 'a302'; }
  function rhythmGoodKey() { return (S && S.rhythm) || 'vf'; }
  function shockEvType() { if (!S) return ''; return S.shockable ? '' : 'noshock'; }
  function shockEvOpts() { return shockEvType() === 'noshock' ? NOSHOCK_OPTS : []; }
  function shockEvGood() { return 'noshockok'; }
  function shockEvTitle() {
    if (shockEvType() === 'noshock') return rhythmName() + ' — 충격 불가 리듬입니다! 충격하지 말고 즉시 가슴압박을 재개하세요!';
    return '';
  }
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
  function afterEvGood() {
    return afterEvType() === 'etco2' ? 'etco2ok' : 'anaphok';
  }
  function afterEvTitle() {
    var k = afterEvType();
    if (k === 'etco2') return 'EtCO₂가 ' + S.etco2v + 'mmHg로 낮게 지속됩니다 — 압박 질·깊이·속도·환기·기도 위치를 점검하세요!';
    if (k === 'anaphylaxis') return '주사 후 두드러기·호흡곤란 뒤 의식 소실 — 아나필락시스 심정지입니다! 에피네프린 IM·산소·수액 처방 준비가 필요합니다!';
    return '';
  }
  function outcomeGoodKey() { return (S && S.rosc) ? 'rosc' : 'stop'; }
  function postEvType() { if (!S) return ''; return S.rosc ? 'rosc' : 'term'; }
  function postEvOpts() { return postEvType() === 'rosc' ? POST_OPTS_ROSC : POST_OPTS_TERM; }
  function postEvGood() { return postEvType() === 'rosc' ? 'spo2ok' : 'termok'; }
  function postEvTitle() {
    if (postEvType() === 'rosc') return '생리적 징후와 맥박·호흡이 회복되었습니다 — ROSC(자발순환회복)입니다! 소생 후 간호가 필요합니다.';
    return 'DNR 문서·의료진 확인이 완료되었습니다 — 소생술을 중단하고 기록·보호자 지지·장비 정리가 필요합니다.';
  }
  function postRows() { return postEvType() === 'rosc' ? ROSC_ROWS : TERM_ROWS; }

  function checkReady() {
    if (!S) return false;
    var c = S.check;
    if (checkEvType()) { if (!c.evOk) return false; }
    else if (!c.optOk) return false;
    return c.rows.response && c.rows.pulse && c.rows.codeblue && c.rows.defib && c.rows.position;
  }
  function teamReady() {
    if (!S) return false;
    var t = S.team;
    if (teamEvType()) { if (!t.evOk) return false; }
    else if (!t.optOk) return false;
    return t.rows.comp && t.rows.air && t.rows.defib && t.rows.rec && t.rows.drug;
  }
  function compressReady() {
    if (!S) return false;
    var c = S.compress;
    if (compEvType()) { if (!c.evOk) return false; }
    else if (!c.optOk) return false;
    return c.rows.pos && c.rows.depth && c.rows.rate && c.rows.recoil && c.rows.rotate;
  }
  function ventReady() {
    if (!S) return false;
    var v = S.vent;
    if (ventEvType()) { if (!v.evOk) return false; }
    else if (!v.optOk) return false;
    return v.rows.opa && v.rows.bvm && v.rows.ratio && v.rows.breath && v.rows.adv;
  }
  function padsReady() {
    if (!S) return false;
    var p = S.pads;
    if (padsEvType()) { if (!p.evOk) return false; }
    else if (!p.optOk) return false;
    return p.rows.position && p.rows.dry && p.rows.patch && p.rows.pacemaker && p.rows.connect;
  }
  function rhythmReady() {
    if (!S) return false;
    var r = S.rhythmSt;
    return r.optOk && r.rows.pause && r.rows.clear && r.rows.wave && r.rows.branch;
  }
  function shockReady() {
    if (!S) return false;
    var s = S.shock;
    if (shockEvType()) {
      if (!s.evOk) return false;
      return s.rows.immediate && s.rows.recheck && s.rows.epi && s.rows.cause;
    }
    if (!s.optOk) return false;
    return s.rows.clear && s.rows.oxy && s.rows.energy && s.rows.button && s.rows.confirm;
  }
  function afterReady() {
    if (!S) return false;
    var a = S.after;
    if (afterEvType()) { if (!a.evOk) return false; }
    else if (!a.optOk) return false;
    return a.rows.immediate && a.rows.cycle && a.rows.epi && a.rows.quality && a.rows.signs;
  }
  function postReady() {
    if (!S) return false;
    var p = S.post;
    if (!p.optOk) return false;
    var rr = postRows(); var okr = true;
    rr.forEach(function (r) { if (!p.rows[r[0]]) okr = false; });
    if (!okr) return false;
    if (S.hygList.fin.count < 1) return false;
    return true;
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
      hygList: { main: newHyg(), mid: newHyg(), fin: newHyg() },
      check: newCheck(), team: newTeam(), compress: newComp(), vent: newVent(), pads: newPads(), rhythmSt: newRhythm(), shock: newShock(), after: newAfter(), post: newPost(), record: newRecord(),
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
    var d = document.createElement('div'); d.className = 'tcpr-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.tcpr-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (일러스트 — tcpr_*.webp + 카트)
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
  function svgDefs() { return ''; }
  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }
  function suppliesScene() { return tcprSceneImg('tcpr_supplies.webp'); }
  function teamScene() { return tcprSceneImg('tcpr_team.webp'); }
  function rhythmScene() { return tcprSceneImg('tcpr_rhythm.webp'); }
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
          '<button type="button" class="tcpr-pill" id="tcpr-hyg-gel" data-act="tcpr-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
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
          '<div class="tcpr-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="tcpr-traytitle">필요한 물품</span></b><small id="tcpr-traysub">눌러서 선택하세요 (함정 주의)</small></div>' +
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
     페인트 (HUD · 단계바 · 안내 · 무대 · 오버레이 · 트레이 · CTA)
     ═══════════════════════════════════════════════════════════════ */
  function paintAll() {
    paintHud(); paintStepbar(); paintInst(); paintTray(); layoutFrame(); paintScene(); paintOverlay(); paintCta(); updateLive(); syncModals();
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
      return '처방을 확인하고 필요 물품 ' + okN + '개를 카트에 담으세요 — 방전된 제세동기·백보드 누락·산소 미연결은 함정 −2!';
    }
    if (step === 'check') {
      var c = S.check;
      if (checkEvType() && !c.evOk) return '⚠ ' + checkEvTitle() + ' 알맞게 대응하세요.';
      if (S.hygList.main.count < 1) return '① 물과 비누로 손위생(6단계) 후 청결 장갑을 착용하세요 — 상단 [물과 비누] 버튼 (누락 −2!).';
      if (!checkEvType() && !c.optOk) return c.opt ? '반응·호흡·맥박 확인이 올바르지 않습니다 — 10초 이내 동시 확인, 맥박 미확인 금지 (−2).' : '① 반응·호흡·경동맥 맥박 확인 방법을 고르세요 — 10초 이내 동시 확인!';
      var cr = [['response', '반응 확인·도움 요청'], ['pulse', '경동맥 맥박·호흡 동시 확인(≤10초)'], ['codeblue', '코드블루(응급팀) 호출'], ['defib', '제세동기·응급카트 요청'], ['position', '단단한 바닥·앙와위 자세']];
      var missC = cr.filter(function (r) { return !c.rows[r[0]]; });
      if (missC.length) return '반응·호흡·맥박 확인·호출 ' + (cr.length - missC.length) + '/' + cr.length + ' — ' + missC[0][1];
      return '반응·호흡·맥박 확인·코드블루·제세동기 요청 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'team') {
      var tm = S.team;
      if (teamEvType() && !tm.evOk) return '⚠ ' + teamEvTitle() + ' 알맞게 대응하세요.';
      if (!teamEvType() && !tm.optOk) return tm.opt ? '의사소통 방식이 올바르지 않습니다 — 지명과 복창(폐쇄루프)으로 역할을 확인합니다 (−2).' : '① 팀 의사소통 방식을 고르세요 — 지명·복창(폐쇄루프)!';
      var tr = [['comp', '압박자'], ['air', '기도·환기 담당'], ['defib', '제세동기·리듬 분석 담당'], ['rec', '기록자'], ['drug', '약물/IV 담당']];
      var missT = tr.filter(function (r) { return !tm.rows[r[0]]; });
      if (missT.length) return '팀 역할 배분 ' + (tr.length - missT.length) + '/' + tr.length + ' — ' + missT[0][1] + ' 담당을 지명하세요.';
      return '팀 역할 배분·폐쇄루프 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'compress') {
      var cp = S.compress;
      if (compEvType() && !cp.evOk) return '⚠ ' + compEvTitle() + ' 알맞게 대응하세요.';
      if (!compEvType() && !cp.optOk) return cp.opt ? '가슴압박 질이 올바르지 않습니다 — 5~6cm·100~120회/분·완전 이완 (−2).' : '① 고품질 가슴압박(깊이·속도·이완)을 고르세요!';
      var cpr = [['pos', '압박 위치(흉골 하반부)'], ['depth', '깊이 5~6cm'], ['rate', '속도 100~120회/분'], ['recoil', '완전 이완'], ['rotate', '2분(5주기)마다 교대·중단 <10초']];
      var missCp = cpr.filter(function (r) { return !cp.rows[r[0]]; });
      if (missCp.length) return '고품질 가슴압박 ' + (cpr.length - missCp.length) + '/' + cpr.length + ' — ' + missCp[0][1];
      return '고품질 가슴압박 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'vent') {
      var vt = S.vent;
      if (ventEvType() && !vt.evOk) return '⚠ ' + ventEvTitle() + ' 알맞게 대응하세요.';
      if (!ventEvType() && !vt.optOk) return vt.opt ? '환기 방법이 올바르지 않습니다 — 30:2(소아 2인 15:2)·1초 이상·과환기 금지 (−2).' : '① 압박:환기 비율·환기 방법을 고르세요 — 30:2 · 1초 이상 · 과환기 금지!';
      var vr = [['opa', 'OPA·머리 젖히기·턱 들기'], ['bvm', 'BVM 밀착·E-C 클램프·산소'], ['ratio', '30:2(소아 15:2)'], ['breath', '1초 이상·과환기 금지'], ['adv', '전문기도기 후 6초마다 1회']];
      var missV = vr.filter(function (r) { return !vt.rows[r[0]]; });
      if (missV.length) return '기도 확보·BVM 환기 ' + (vr.length - missV.length) + '/' + vr.length + ' — ' + missV[0][1];
      return '기도 확보·BVM 환기 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'pads') {
      var pd = S.pads;
      if (padsEvType() && !pd.evOk) return '⚠ ' + padsEvTitle() + ' 알맞게 대응하세요.';
      if (!padsEvType() && !pd.optOk) return pd.opt ? '패드 부착 위치가 올바르지 않습니다 — 우측 쇄골하·좌측 전겨드랑이선 (−2).' : '① 패드 부착 위치를 고르세요 — 우측 쇄골하·좌측 전겨드랑이선!';
      var pr = [['position', '우측 쇄골하·좌측 전겨드랑이선'], ['dry', '가슴 물기 제거'], ['patch', '니트로 패치 제거'], ['pacemaker', '페이스메이커 2.5cm 회피'], ['connect', '케이블 연결·전원 확인']];
      var missP = pr.filter(function (r) { return !pd.rows[r[0]]; });
      if (missP.length) return '수동 제세동기 패드 부착 ' + (pr.length - missP.length) + '/' + pr.length + ' — ' + missP[0][1];
      return '패드 부착 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'rhythm') {
      var rh = S.rhythmSt;
      if (!rh.optOk) return rh.opt ? '리듬 판독이 올바르지 않습니다 — 모니터 파형을 보고 충격 가능/불가를 판독하세요 (−2).' : '① 모니터 파형을 판독해 리듬을 고르세요 — VF/무맥성 VT(충격 가능) vs Asystole/PEA(충격 불가)!';
      var rr = [['pause', '압박 10초 이내 일시 중단'], ['clear', '「모두 떨어지세요!」 구령'], ['wave', '파형 확인'], ['branch', '충격 가능/불가 구분']];
      var missR = rr.filter(function (r) { return !rh.rows[r[0]]; });
      if (missR.length) return '리듬 분석 ' + (rr.length - missR.length) + '/' + rr.length + ' — ' + missR[0][1];
      return '리듬 분석 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'shock') {
      var sh = S.shock;
      if (shockEvType() === 'noshock') {
        if (!sh.evOk) return '⚠ ' + shockEvTitle() + ' 알맞게 대응하세요.';
      } else if (!sh.optOk) {
        return sh.opt ? '에너지 설정이 올바르지 않습니다 — 이상성 120~200J(단상성 360J) (−2).' : '① 수동 제세동기 에너지를 설정하세요 — 이상성 120~200J(단상성 360J)!';
      }
      var sr = shockEvType() === 'noshock'
        ? [['immediate', '충격 없이 즉시 압박 재개'], ['recheck', '2분마다 리듬 재분석'], ['epi', '에피네프린 3~5분마다'], ['cause', '가역 원인(5H·5T) 교정']]
        : [['clear', '「모두 물러나세요!」·육안 확인'], ['oxy', '산소 공급원 분리'], ['energy', '에너지 설정·충전'], ['button', '제세동 버튼'], ['confirm', '충격 확인·즉시 압박 재개']];
      var missS = sr.filter(function (r) { return !sh.rows[r[0]]; });
      if (missS.length) return (shockEvType() === 'noshock' ? '충격 불가 리듬 대응 ' : '안전 확인·제세동 ') + (sr.length - missS.length) + '/' + sr.length + ' — ' + missS[0][1];
      return shockEvType() === 'noshock' ? '충격 불가 리듬 대응 완료 — [확인 완료 →]를 누르세요.' : '안전 확인·제세동 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'after') {
      var af = S.after;
      if (afterEvType() && !af.evOk) return '⚠ ' + afterEvTitle() + ' 알맞게 대응하세요.';
      if (!afterEvType() && !af.optOk) return af.opt ? '다음 행동이 올바르지 않습니다 — 충격 직후 즉시 압박 재개·2분 주기 재평가·에피네프린 (−2).' : '① 충격 직후·2분 주기 재평가에서 다음 행동을 고르세요 — 즉시 압박 재개!';
      var ar = [['immediate', '즉시 압박 재개'], ['cycle', '2분 주기 교대·재분석'], ['epi', '에피네프린 3~5분마다'], ['quality', 'EtCO₂로 질 점검'], ['signs', '생리적 징후·ROSC 확인']];
      var missA = ar.filter(function (r) { return !af.rows[r[0]]; });
      if (missA.length) return '재평가·질 관리 ' + (ar.length - missA.length) + '/' + ar.length + ' — ' + missA[0][1];
      return '재평가·질 관리 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'post') {
      var ps = S.post;
      if (!ps.optOk) return ps.opt ? '소생 후 처치가 올바르지 않습니다 — SpO₂ 92~98%·저혈압 확인·12유도 ECG·체온관리·보고 (−2).' : (postEvType() === 'rosc' ? '① ROSC — 소생 후 간호 원칙을 고르세요!' : '① 소생 중단 후 마무리 원칙을 고르세요!');
      var pl = postRows();
      var missPo = pl.filter(function (r) { return !ps.rows[r[0]]; });
      if (missPo.length) return (postEvType() === 'rosc' ? '소생 후 간호 ' : '소생 중단·마무리 ') + (pl.length - missPo.length) + '/' + pl.length + ' — ' + missPo[0][1].replace(/^[①②③④⑤]\s*/, '');
      if (S.hygList.fin.count < 1) return '마무리 손위생 — [물과 비누로 손위생(6단계)]을 시행하세요 (누락 −2!).';
      return (postEvType() === 'rosc' ? 'ROSC 소생 후 간호' : '소생 중단·마무리') + ' 완료 — [간호 완료 →]를 누르세요.';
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
  function instRefresh() { if (M && S && !S.complete) M.refs.instTx.textContent = curInstruction(); }
  /* ═══════════════════════════════════════════════════════════════
     단계별 카드 · 오버레이
     ═══════════════════════════════════════════════════════════════ */
  function lrow(act, k, on, text) {
    return '<button type="button" class="tcpr-lrow' + (on ? ' on' : '') + '" data-act="' + act + '" data-k="' + k + '"><span>' + (on ? '✓ ' : '') + esc(text) + '</span></button>';
  }
  function srow(act, k, on, text) {
    return '<div class="tcpr-lrow' + (on ? ' on' : '') + '" data-k="' + k + '"><span>' + (on ? '✓ ' : '○ ') + esc(text) + '</span></div>';
  }
  function optbtn(act, k, cls, b, small) {
    return '<button type="button" class="tcpr-optbtn' + (cls || '') + '" data-act="' + act + '" data-k="' + k + '"><b>' + b + '</b><small>' + small + '</small></button>';
  }
  function rxCardHTML() {
    var p = S.patient;
    return '<div class="tcpr-card tcpr-rxcard" id="tcpr-rxcard">' +
      '<div class="t">📋 처방 · <span class="tcpr-rxtp">응급</span></div>' +
      '<div class="rxline">' + esc(rxSummary()) + '</div>' +
      '<div class="rxsub">' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ') · ' + esc(p.room) + ' · ' + esc(p.dx) + '</div>' +
      '</div>';
  }
  function checkCardHTML() {
    var c = S.check, ev = checkEvType(), hygDone = S.hygList.main.count > 0;
    var h = '<div class="tcpr-card tcpr-stepcard tcpr-linecard" id="tcpr-ckcard"><div class="t">🫀 반응·호흡·경동맥 맥박 확인(≤10초) · 코드블루 · 제세동기 요청</div>' +
      '<div class="tcpr-wdisp"><small>사정</small><b id="tcpr-ck-val">무의식 · 무호흡 · 무맥박</b><span>10초 이내 동시 확인 · 코드블루 호출 · 제세동기 요청</span></div>' +
      '<div class="tcpr-vitsub">① 물과 비누로 <b>손위생 6단계</b> 후 청결 장갑을 착용합니다 (상단 [물과 비누] 버튼) ' + (hygDone ? '<b class="tcpr-okmark">✓ 완료</b>' : '<b class="tcpr-needmark">미시행 — 누락 −2!</b>') + '</div>';
    if (ev) {
      h += '<div class="tcpr-tuberes bad"><span>DNR·가족 요청</span><b>' + esc(checkEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="tcpr-optrow">' +
        checkEvOpts().map(function (o) {
          var cls = c.ev === o[0] ? (c.evOk ? ' on' : ' bad') : '';
          return optbtn('tcpr-check-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    } else {
      h += '<div class="tcpr-vitsub" style="margin-top:3px;">② 어깨를 두드려 반응을 확인하고 <b>경동맥 맥박과 호흡을 동시에 10초 이내</b>로 확인합니다.</div>' +
        '<div class="tcpr-optrow">' +
        CHECK_OPTS.map(function (o) {
          var cls = c.opt === o[0] ? (c.optOk ? ' on' : ' bad') : '';
          return optbtn('tcpr-check-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += CHECK_ROWS.map(function (r) { return lrow('tcpr-check-row', r[0], c.rows[r[0]], r[1]); }).join('') +
      '<div class="tcpr-tuberes"><span>대상자</span><b>' + esc(S.patient.name) + ' (' + sexTxt() + ') · ' + S.patient.age + '세 · ' + esc(S.patient.room) + ' · ' + esc(S.patient.dx) + '</b></div>' +
      '<div class="tcpr-tuberes"><span>주호소</span><b>' + esc(ccLine()) + '</b></div>' +
      '<div class="tcpr-note">10초 초과 확인 −2! · 맥박 미확인 −2! · 개방형으로 성함을 묻고(있다면) 신원을 확인하며 반응·호흡·경동맥 맥박을 동시에 10초 이내로 확인 → 코드블루(응급팀) 호출 → 수동 제세동기·응급카트 요청 → 단단한 바닥(백보드)에 앙와위로 눕히고 가슴 노출.</div></div>';
    return h;
  }
  function teamCardHTML() {
    var tm = S.team, ev = teamEvType();
    var h = '<div class="tcpr-card tcpr-stepcard tcpr-linecard" id="tcpr-tmcard"><div class="t">👥 팀 역할 배분 · 폐쇄루프(Closed-loop) 의사소통</div>' +
      '<div class="tcpr-wdisp"><small>팀</small><b id="tcpr-tm-val">2인 이상 구조자</b><span>압박 · 기도/환기 · 제세동기/리듬 분석 · 기록 · 약물/IV</span></div>';
    if (ev) {
      h += '<div class="tcpr-tuberes bad"><span>보호자 동반</span><b>' + esc(teamEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="tcpr-optrow">' +
        teamEvOpts().map(function (o) {
          var cls = tm.ev === o[0] ? (tm.evOk ? ' on' : ' bad') : '';
          return optbtn('tcpr-team-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    } else {
      h += '<div class="tcpr-vitsub">① 팀 의사소통 방식을 고르세요 — <b>지명·복창(폐쇄루프, Closed-loop)</b>!</div>' +
        '<div class="tcpr-optrow">' +
        TEAM_OPTS.map(function (o) {
          var cls = tm.opt === o[0] ? (tm.optOk ? ' on' : ' bad') : '';
          return optbtn('tcpr-team-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += TEAM_ROWS.map(function (r) { return lrow('tcpr-team-row', r[0], tm.rows[r[0]], r[1]); }).join('') +
      '<div class="tcpr-note">리더가 구령(“○○님 압박 시작!”)하고 담당자가 “확인했습니다”라고 복창하는 폐쇄루프 의사소통이 필요합니다 · 압박자·기도/환기·제세동기/리듬 분석·기록자·약물/IV 담당을 명확히 분담합니다 · 2분마다 압박자 교대를 미리 예고합니다.</div></div>';
    return h;
  }
  function compressCardHTML() {
    var cp = S.compress, ev = compEvType();
    var h = '<div class="tcpr-card tcpr-stepcard tcpr-linecard" id="tcpr-cpcard"><div class="t">🫀 고품질 가슴압박(2인 구조자) — 5~6cm · 100~120회/분 · 2분 교대</div>' +
      '<div class="tcpr-wdisp"><small>압박</small><b id="tcpr-cp-val">5~6<em>cm</em> · 110<em>회/분</em></b><span>흉골 하반부 · 완전 이완 · 중단 &lt;10초 · 2분(5주기)마다 교대</span></div>';
    if (ev) {
      var lb = ev === 'pregnant' ? '임신 후기 심정지' : (ev === 'peds' ? '소아 심정지' : (ev === 'hypothermia' ? '저체온 심정지' : '익수 후 심정지'));
      h += '<div class="tcpr-tuberes bad"><span>' + lb + '</span><b>' + esc(compEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="tcpr-optrow">' +
        compEvOpts().map(function (o) {
          var cls = cp.ev === o[0] ? (cp.evOk ? ' on' : ' bad') : '';
          return optbtn('tcpr-compress-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    } else {
      h += '<div class="tcpr-vitsub">① 고품질 가슴압박(위치·깊이·속도·이완)을 고르세요 — <b>5~6cm · 100~120회/분 · 완전 이완</b>!</div>' +
        '<div class="tcpr-optrow">' +
        COMP_OPTS.map(function (o) {
          var cls = cp.opt === o[0] ? (cp.optOk ? ' on' : ' bad') : '';
          return optbtn('tcpr-compress-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += COMP_ROWS.map(function (r) { return lrow('tcpr-compress-row', r[0], cp.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="tcpr-cta tcpr-cardbtn tcpr-dangerbtn" data-act="tcpr-comp-trap1">압박 중단 20초간 맥박을 다시 확인한다</button>' +
      '<button type="button" class="tcpr-cta tcpr-cardbtn tcpr-dangerbtn" data-act="tcpr-comp-trap2">피로해질 때까지 교대 없이 계속 압박한다</button>' +
      '<div class="tcpr-note">흉골 하반부(양유두 사이) · 성인 5~6cm · 100~120회/분 · 매 압박 후 완전 이완 · 압박 중단 10초 미만 · <b>2분(5주기)마다 교대</b>(교대는 5초 이내) · 피로로 압박 깊이·속도가 떨어지는 것을 막습니다 · 소아는 약 5cm(흉곽 전후지름 1/3)·2인 15:2 · 임신부는 자궁좌측이동 · 저체온/익수는 CPR을 계속하며 보온·재가온 준비.</div></div>';
    return h;
  }
  function ventCardHTML() {
    var vt = S.vent, ev = ventEvType();
    var h = '<div class="tcpr-card tcpr-stepcard tcpr-linecard" id="tcpr-vtcard"><div class="t">🫁 기도 확보 · BVM 환기 — 30:2(소아 15:2) · 전문기도기 후 10회/분</div>' +
      '<div class="tcpr-wdisp"><small>환기</small><b id="tcpr-vt-val">' + (S.peds ? '15:2' : '30:2') + '</b><span>OPA · BVM(산소 연결) · 1회 호흡 1초 이상 · 과환기 금지 · 전문기도기 후 6초마다 1회</span></div>';
    if (ev) {
      h += '<div class="tcpr-tuberes bad"><span>약물 과다복용</span><b>' + esc(ventEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="tcpr-optrow">' +
        ventEvOpts().map(function (o) {
          var cls = vt.ev === o[0] ? (vt.evOk ? ' on' : ' bad') : '';
          return optbtn('tcpr-vent-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    } else {
      h += '<div class="tcpr-vitsub">① 압박:환기 비율·환기 방법을 고르세요 — <b>' + (S.peds ? '소아(2인) 15:2' : '성인 30:2') + ' · 1회 호흡 1초 이상 · 과환기 금지</b>!</div>' +
        '<div class="tcpr-optrow">' +
        VENT_OPTS.map(function (o) {
          var cls = vt.opt === o[0] ? (vt.optOk ? ' on' : ' bad') : '';
          return optbtn('tcpr-vent-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += VENT_ROWS.map(function (r) { return lrow('tcpr-vent-row', r[0], vt.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="tcpr-cta tcpr-cardbtn tcpr-dangerbtn" data-act="tcpr-vent-trap">빠르고 크게 반복 환기(과환기)를 시킨다</button>' +
      '<div class="tcpr-note">과환기 금지 −2! · 과환기는 흉강내압을 올려 정맥귀환·심박출량을 떨어뜨립니다 · OPA는 입꼬리~귀 뿌리 크기로 측정해 삽입하고 머리 젖히기·턱 들기로 기도를 개방합니다 · BVM을 코·입에 밀착(E-C 클램프)하고 산소 라인을 연결합니다 · 전문기도기 삽입 전에는 30:2(소아 2인 15:2), 1회 호흡 1초 이상 · 전문기도기 삽입 후에는 압박을 멈추지 않고 6초마다 1회(분당 10회) 환기합니다.</div></div>';
    return h;
  }
  function padsCardHTML() {
    var pd = S.pads, ev = padsEvType();
    var h = '<div class="tcpr-card tcpr-stepcard tcpr-linecard" id="tcpr-pdcard"><div class="t">⚡ 수동 제세동기 패드 부착 — 우측 쇄골하 · 좌측 전겨드랑이선</div>' +
      '<div class="tcpr-wdisp"><small>패드</small><b id="tcpr-pd-val">우측 쇄골하 · 좌측 겨드랑이선</b><span>물기 제거 · 니트로 패치 제거 · 페이스메이커 2.5cm 회피 · 케이블 연결</span></div>';
    if (ev) {
      var lb = ev === 'pacemaker' ? '영구 페이스메이커' : (ev === 'wet' ? '젖은 가슴(익수)' : '니트로글리세린 패치');
      h += '<div class="tcpr-tuberes bad"><span>' + lb + '</span><b>' + esc(padsEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="tcpr-optrow">' +
        padsEvOpts().map(function (o) {
          var cls = pd.ev === o[0] ? (pd.evOk ? ' on' : ' bad') : '';
          return optbtn('tcpr-pads-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    } else {
      h += '<div class="tcpr-vitsub">① 패드 부착 위치를 고르세요 — <b>우측 쇄골하(우상흉부)·좌측 전겨드랑이선(좌하흉부)</b>!</div>' +
        '<div class="tcpr-optrow">' +
        PADS_OPTS.map(function (o) {
          var cls = pd.opt === o[0] ? (pd.optOk ? ' on' : ' bad') : '';
          return optbtn('tcpr-pads-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += PADS_ROWS.map(function (r) { return lrow('tcpr-pads-row', r[0], pd.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="tcpr-cta tcpr-cardbtn tcpr-dangerbtn" data-act="tcpr-pads-trap">패드를 붙이는 동안 30초간 압박을 중단한다</button>' +
      '<div class="tcpr-note">패드 위치: 우측 쇄골하(우상흉부)와 좌측 전겨드랑이선(좌하흉부) · 젖은 가슴은 수건으로 닦아 건조(전류 분산·화상 위험) · 니트로글리세린 패치 등 약물 패치는 제거 후 피부를 닦습니다 · 페이스메이커 등 삽입 기기가 있으면 2.5cm 이상 떨어뜨려 부착합니다 · 케이블을 제세동기에 연결하고 전원·패드 유효기간을 확인합니다 · 패드 부착 중에도 압박 중단은 최소화(10초 미만)합니다.</div></div>';
    return h;
  }
  function rhythmCardHTML() {
    var rh = S.rhythmSt;
    var h = '<div class="tcpr-card tcpr-stepcard tcpr-linecard" id="tcpr-rmcard"><div class="t">📈 리듬 분석 — 압박 10초 이내 일시 중단 · 충격 가능/불가 판독</div>' +
      '<div class="tcpr-wdisp"><small>리듬</small><b id="tcpr-rm-val">' + (rh.optOk ? esc(rhythmShort()) : '판독 전') + '</b><span>' + (rh.optOk ? (S.shockable ? '충격 가능 리듬 — 즉시 제세동' : '충격 불가 리듬 — 즉시 압박 재개·에피네프린') : 'VF/무맥성 VT vs Asystole/PEA') + '</span></div>' +
      '<div class="tcpr-vitsub">① 모니터 파형을 판독해 리듬을 고르세요 — <b>충격 가능(VF/무맥성 VT) vs 충격 불가(Asystole/PEA)</b>!</div>' +
      '<div class="tcpr-optrow">' +
      RHYTHM_OPTS.map(function (o) {
        var cls = rh.opt === o[0] ? (rh.optOk ? ' on' : ' bad') : '';
        return optbtn('tcpr-rhythm-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>' +
      RHYTHM_ROWS.map(function (r) { return lrow('tcpr-rhythm-row', r[0], rh.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="tcpr-cta tcpr-cardbtn tcpr-dangerbtn" data-act="tcpr-rhythm-trap">리듬 분석 중 환자 몸에 손을 대고 압박을 계속한다</button>' +
      '<div class="tcpr-note">리듬 분석 전 가슴압박을 10초 이내로 일시 중단하고 「모두 떨어지세요!」를 구령해 아무도 환자와 접촉하지 않게 합니다 · <b>충격 가능 리듬</b>: 심실세동(VF)·무맥성 심실빈맥(pVT) — 즉시 제세동 · <b>충격 불가 리듬</b>: 무수축(Asystole)·무맥성 전기활동(PEA) — 즉시 가슴압박 재개·가역 원인 교정·에피네프린 3~5분마다.</div></div>';
    return h;
  }
  function shockCardHTML() {
    var sh = S.shock, ev = shockEvType();
    var h = '<div class="tcpr-card tcpr-stepcard tcpr-linecard" id="tcpr-shcard"><div class="t">⚡ 안전 확인(Clear!) · 제세동 — 이상성 120~200J / 단상성 360J</div>' +
      '<div class="tcpr-wdisp"><small>' + (ev ? '충격 불가' : '충격') + '</small><b id="tcpr-sh-val">' + (ev ? esc(rhythmShort()) : '200<em>J</em>') + '</b><span>' + (ev ? '충격하지 않고 즉시 압박 재개 · 에피네프린 3~5분마다' : '「모두 물러나세요!」 · 산소 분리 · 육안 확인 · 충전·방전') + '</span></div>';
    if (ev) {
      h += '<div class="tcpr-tuberes bad"><span>충격 불가 리듬</span><b>' + esc(shockEvTitle()) + '</b></div>' +
        '<div class="tcpr-optrow">' +
        shockEvOpts().map(function (o) {
          var cls = sh.ev === o[0] ? (sh.evOk ? ' on' : ' bad') : '';
          return optbtn('tcpr-shock-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>' +
        NOSHOCK_ROWS.map(function (r) { return lrow('tcpr-shock-row', r[0], sh.rows[r[0]], r[1]); }).join('') +
        '<div class="tcpr-note">충격 불가 리듬(Asystole/PEA)에서는 충격하지 않고 즉시 가슴압박을 재개합니다 · 2분(5주기)마다 리듬을 재분석하고 압박 중단은 10초 이내 · 에피네프린 1mg IV를 3~5분마다 투여하고 시각을 기록합니다 · 5H·5T(저산소·저혈량·저체온·전해질·약물 등) 가역 원인을 확인·교정합니다.</div></div>';
    } else {
      h += '<div class="tcpr-vitsub">① 수동 제세동기 에너지를 설정하세요 — <b>이상성 120~200J(제조사 권장) / 단상성 360J</b>!</div>' +
        '<div class="tcpr-optrow">' +
        SHOCK_OPTS.map(function (o) {
          var cls = sh.opt === o[0] ? (sh.optOk ? ' on' : ' bad') : '';
          return optbtn('tcpr-shock-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>' +
        SHOCK_ROWS.map(function (r) { return lrow('tcpr-shock-row', r[0], sh.rows[r[0]], r[1]); }).join('') +
        '<button type="button" class="tcpr-cta tcpr-cardbtn tcpr-dangerbtn" data-act="tcpr-shock-trap">안전 확인 없이 충전 즉시 방전한다</button>' +
        '<div class="tcpr-note">안전 미확인 −2! · 「모두 물러나세요(Clear)!」 구령 후 모든 사람이 환자·침대에서 떨어진 것을 육안으로 확인합니다 · 산소 공급원(마스크·산소관)은 환자 몸에서 떼어내거나 멀리합니다 · 충격 직후 리듬 확인을 기다리지 말고 즉시 가슴압박을 재개합니다 · 이상성 제세동기 120~200J(보통 150~200J), 단상성 제세동기는 360J.</div></div>';
    }
    return h;
  }
  function afterCardHTML() {
    var af = S.after, ev = afterEvType();
    var h = '<div class="tcpr-card tcpr-stepcard tcpr-linecard" id="tcpr-afcard"><div class="t">🔄 즉시 압박 재개 · 2분 주기 재평가 · 에피네프린 연계</div>' +
      '<div class="tcpr-wdisp"><small>EtCO₂</small><b id="tcpr-af-val">' + S.etco2v + '<em> mmHg</em></b><span>' + (S.etco2 ? 'CPR 질 <10mmHg 주의' : '정상 35~45mmHg · CPR 질 지표') + ' · 2분(5주기) 주기</span></div>';
    if (ev) {
      h += '<div class="tcpr-tuberes bad"><span>' + (ev === 'etco2' ? 'EtCO₂ 질 평가' : '아나필락시스 심정지') + '</span><b>' + esc(afterEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="tcpr-optrow">' +
        afterEvOpts().map(function (o) {
          var cls = af.ev === o[0] ? (af.evOk ? ' on' : ' bad') : '';
          return optbtn('tcpr-after-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    } else {
      h += '<div class="tcpr-vitsub">① 충격 직후·2분 주기 재평가에서 다음 행동을 고르세요 — <b>' + (S.rosc ? '생리적 징후 → ROSC 판정' : 'DNR 문서·의료진 확인 → 소생 중단') + '</b>!</div>' +
        '<div class="tcpr-optrow">' +
        OUTCOME_OPTS.map(function (o) {
          var cls = af.opt === o[0] ? (af.optOk ? ' on' : ' bad') : '';
          return optbtn('tcpr-after-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += AFTER_ROWS.map(function (r) { return lrow('tcpr-after-row', r[0], af.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="tcpr-cta tcpr-cardbtn tcpr-dangerbtn" data-act="tcpr-after-trap">에피네프린 투여를 위해 압박을 15초 멈춘다</button>' +
      '<div class="tcpr-note">충격 직후 리듬 확인을 기다리지 말고 즉시 가슴압박을 재개합니다(맥박 확인 위해 지체 금지 −2!) · 2분(5주기)마다 교대·리듬 재분석·맥박 확인(10초 이내) · 충격 불가 리듬이거나 소생술이 이어지면 에피네프린 1mg IV를 3~5분마다 투여하고 시각을 기록 · EtCO₂는 정상 35~45mmHg, CPR 중 10mmHg 미만이면 압박 질·환기·기도 위치를 점검합니다 · 생리적 징후(움직임·호흡·헛기침)가 보이면 10초 이내 맥박·호흡을 확인해 ROSC를 판정합니다.</div></div>';
    return h;
  }
  function postCardHTML() {
    var ps = S.post, ev = postEvType(), pl = postRows();
    var hyDone = S.hygList.fin.count > 0;
    var rosc = ev === 'rosc';
    var h = '<div class="tcpr-card tcpr-stepcard tcpr-linecard" id="tcpr-pocard"><div class="t">' + (rosc ? '🫀 ROSC 판정 · 소생 후 간호 — 기도·산소·저혈압·12유도 ECG·체온관리' : '🕯 소생 중단 · 기록 · 보호자 지지 · 장비 정리 · 마무리 손위생') + '</div>' +
      '<div class="tcpr-wdisp"><small>' + (rosc ? 'ROSC' : '중단') + '</small><b id="tcpr-po-val">' + (rosc ? '자발순환회복' : 'DNR 확인') + '</b><span>' + (rosc ? 'BP ' + esc(S.bp) + ' mmHg · SpO₂ 92~98% · 12유도 ECG · 32~36℃' : '문서·의료진 확인 · 기록 · 보호자 지지 · 장비 정리') + '</span></div>' +
      '<div class="tcpr-tuberes ' + (rosc ? 'ok' : '') + '"><span>' + (rosc ? 'ROSC' : '소생 중단') + '</span><b>' + esc(postEvTitle()) + '</b></div>' +
      '<div class="tcpr-vitsub">① ' + (rosc ? '소생 후 간호 원칙을 고르세요!' : '소생 중단 후 마무리 원칙을 고르세요!') + '</div>' +
      '<div class="tcpr-optrow">' +
      postEvOpts().map(function (o) {
        var cls = ps.opt === o[0] ? (ps.optOk ? ' on' : ' bad') : '';
        return optbtn('tcpr-post-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>' +
      pl.map(function (r) { return lrow('tcpr-post-row', r[0], !!ps.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="tcpr-cta tcpr-cardbtn tcpr-dangerbtn" data-act="tcpr-fin-trap">장갑만 벗고 손위생 없이 마무리한다</button>' +
      '<button type="button" class="tcpr-cta tcpr-cardbtn' + (hyDone ? ' done' : '') + '" data-act="tcpr-hyg-fin">' + (hyDone ? '물과 비누로 손위생 완료 ✓' : '물과 비누로 손위생 → (6단계)') + '</button>' +
      '<div class="tcpr-note">마무리 손위생 누락 −2! · ' + (rosc ? 'ROSC 후: 기도 확보·산소 공급(SpO₂ 92~98% 목표, 과산소증 주의) · 활력징후 사정·저혈압(수축기 <90mmHg) 확인·수액·승압제 준비 · 12유도 심전도 · 체온관리(치료적 저체온 32~36℃)·혈당·신경학적 상태 확인 · 담당 의료진에게 보고·인수인계.' : 'DNR 문서·의료진 확인 후 소생 중단: 중단 결정 시각 기록 · 보호자에게 사정·경과를 설명하고 지지·애도 간호 · 장비(패드·제세동기·산소) 제거·정리 · 담당 의료진에게 사망 확인·기록·보고 인계.') + ' 장갑을 벗고 물과 비누로 손위생 6단계를 시행합니다.</div></div>';
    return h;
  }
  function recordStepCardHTML() {
    return '<div class="tcpr-card tcpr-stepcard tcpr-recstep" id="tcpr-recstep">' +
      '<div class="t">🗒 CPR 간호기록지 작성</div>' +
      '<div class="tcpr-vitsub">발견 시각·호출 시각·압박 시작·리듬 변화(' + esc(rhythmShort()) + ')·제세동 에너지/시각/횟수·투여 약물·ROSC 시각/경과·팀 구성을 기록하세요.</div>' +
      '<button type="button" class="tcpr-cta tcpr-cardbtn" data-act="tcpr-open-record">간호기록지 작성 →</button></div>';
  }
  function sceneForStep() {
    var id = curStep().id;
    if (id === 'prep') return cartScene();
    if (id === 'check') return suppliesScene();
    if (id === 'team') return teamScene();
    if (id === 'compress') return teamScene();
    if (id === 'vent') return teamScene();
    if (id === 'pads') return shockScene();
    if (id === 'rhythm') return rhythmScene();
    if (id === 'shock') return shockScene();
    if (id === 'after') return teamScene();
    if (id === 'post') return teamScene();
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
      h += '<div class="tcpr-card tcpr-rxcard" id="tcpr-rxcard">' +
        '<div class="t">📋 처방 · <span class="tcpr-rxtp">응급</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + sexTxt() + ') · ' + S.patient.age + '세 · ' + esc(S.patient.room) + ' · ' + esc(S.patient.dx) + '</div>' +
        '<div class="rxsub rxneed">수동 제세동기·모니터·제세동 패드·BVM·산소 라인·백보드·응급카트·OPA·흡인기·스톱워치·청결 장갑·손소독제·간호기록지 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="tcpr-chip tcpr-countchip">🧺 담은 물품 <b id="tcpr-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[PREP_SLOTS.length - 1];
        h += '<div class="tcpr-slot sm" style="left:' + (sl[0] * 100).toFixed(1) + '%;top:' + (sl[1] * 100).toFixed(1) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.short || it.name) + '</b></div>';
      });
    } else if (id === 'check') {
      h += checkCardHTML();
      h += '<div class="tcpr-chip tcpr-bpchip" style="left:auto;right:2%;top:2%;">' + (S.hygList.main.count > 0 ? '손위생 ✓' : '손위생 필요') + ' · ' + (S.check.optOk || S.check.evOk ? '확인 ✓' : '반응·맥박 확인') + ' · ' + (S.check.rows.codeblue ? '코드블루 ✓' : '호출 전') + '</div>';
    } else if (id === 'team') {
      h += teamCardHTML();
      var tmd = TEAM_ROWS.filter(function (r) { return S.team.rows[r[0]]; }).length;
      h += '<div class="tcpr-chip tcpr-bpchip" style="left:auto;right:2%;top:2%;">' + (S.team.optOk || S.team.evOk ? '폐쇄루프 ✓' : '역할 배분') + ' · ' + tmd + '/5</div>';
    } else if (id === 'compress') {
      h += compressCardHTML();
      var cpd = COMP_ROWS.filter(function (r) { return S.compress.rows[r[0]]; }).length;
      var cpLb = compEvType() ? (S.compress.evOk ? '분기 대응 ✓' : ({ pregnant: '임신!', peds: '소아 15:2!', hypothermia: '저체온!', drowning: '익수!' })[compEvType()]) : (S.compress.optOk ? '5~6cm·100~120 ✓' : '가슴압박');
      h += '<div class="tcpr-chip tcpr-bpchip" style="left:auto;right:2%;top:2%;">' + cpLb + ' · ' + cpd + '/5</div>';
    } else if (id === 'vent') {
      h += ventCardHTML();
      var vtd = VENT_ROWS.filter(function (r) { return S.vent.rows[r[0]]; }).length;
      var vtLb = ventEvType() ? (S.vent.evOk ? '분기 대응 ✓' : '약물 과다복용!') : (S.vent.optOk ? (S.peds ? '소아 15:2 ✓' : '30:2 ✓') : 'BVM 환기');
      h += '<div class="tcpr-chip tcpr-bpchip" style="left:auto;right:2%;top:2%;">' + vtLb + ' · ' + vtd + '/5</div>';
    } else if (id === 'pads') {
      h += padsCardHTML();
      var pdd = PADS_ROWS.filter(function (r) { return S.pads.rows[r[0]]; }).length;
      var pdLb = padsEvType() ? (S.pads.evOk ? '분기 대응 ✓' : ({ pacemaker: '페이스메이커!', wet: '젖은 가슴!', nitro: '니트로 패치!' })[padsEvType()]) : (S.pads.optOk ? '패드 위치 ✓' : '패드 부착');
      h += '<div class="tcpr-chip tcpr-bpchip" style="left:auto;right:2%;top:2%;">' + pdLb + ' · ' + pdd + '/5</div>';
    } else if (id === 'rhythm') {
      h += rhythmCardHTML();
      var rhd = RHYTHM_ROWS.filter(function (r) { return S.rhythmSt.rows[r[0]]; }).length;
      h += '<div class="tcpr-chip tcpr-bpchip" style="left:auto;right:2%;top:2%;">' + (S.rhythmSt.optOk ? esc(rhythmShort()) + (S.shockable ? ' · 충격 가능 ✓' : ' · 충격 불가 ✓') : '리듬 분석') + ' · ' + rhd + '/4</div>';
    } else if (id === 'shock') {
      h += shockCardHTML();
      var shd = shockEvType() ? NOSHOCK_ROWS.filter(function (r) { return S.shock.rows[r[0]]; }).length : SHOCK_ROWS.filter(function (r) { return S.shock.rows[r[0]]; }).length;
      var shLb = shockEvType() ? (S.shock.evOk ? '충격 불가 대응 ✓' : '충격 불가!') : (S.shock.optOk ? '에너지 ✓' : '안전 확인·제세동');
      h += '<div class="tcpr-chip tcpr-bpchip" style="left:auto;right:2%;top:2%;">' + shLb + ' · ' + shd + '/' + (shockEvType() ? 4 : 5) + '</div>';
    } else if (id === 'after') {
      h += afterCardHTML();
      var afd = AFTER_ROWS.filter(function (r) { return S.after.rows[r[0]]; }).length;
      var afLb = afterEvType() ? (S.after.evOk ? '분기 대응 ✓' : ({ etco2: 'EtCO₂ 8!', anaphylaxis: '아나필락시스!' })[afterEvType()]) : (S.after.optOk ? (S.rosc ? 'ROSC ✓' : '소생 중단 ✓') : '재평가');
      h += '<div class="tcpr-chip tcpr-bpchip" style="left:auto;right:2%;top:2%;">' + afLb + ' · ' + afd + '/5</div>';
    } else if (id === 'post') {
      h += postCardHTML();
      var pl = postRows();
      var pod = pl.filter(function (r) { return !!S.post.rows[r[0]]; }).length;
      h += '<div class="tcpr-chip tcpr-bpchip" style="left:auto;right:2%;top:2%;">' + (postEvType() === 'rosc' ? (S.post.optOk ? 'ROSC 후 간호' : 'ROSC') : (S.post.optOk ? '소생 중단' : 'DNR')) + ' · ' + pod + '/' + pl.length + (S.hygList.fin.count ? ' · 손위생 ✓' : ' · 손위생 필요') + '</div>';
    } else if (id === 'recordstep') {
      h += recordStepCardHTML();
      h += '<div class="tcpr-chip tcpr-bpchip" style="left:auto;right:2%;top:2%;">' + esc(cprLabel()) + ' · ' + (S.rosc ? 'ROSC' : '소생 중단') + '</div>';
    }
    var __scV = null; try { if (M._lastOvStep === id) { var __pv = M.refs.ov.querySelector('.tcpr-linecard'); if (__pv) __scV = __pv.scrollTop; } } catch (ePv) {}
    M.refs.ov.innerHTML = h;
    M._lastOvStep = id;
    if (__scV != null) { try { var __pv2 = M.refs.ov.querySelector('.tcpr-linecard'); if (__pv2) __pv2.scrollTop = __scV; } catch (ePv2) {} }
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="tcpr-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.short || it.name) + '</b><small>' + badTxt + '</small></button>');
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
      h = '<button type="button" class="tcpr-cta sub" data-act="tcpr-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') h = '<button type="button" class="tcpr-cta" data-act="tcpr-prep-done">준비 완료 →</button>';
    else if (id === 'check') h = '<button type="button" class="tcpr-cta' + (checkReady() ? '' : ' alt') + '" data-act="tcpr-check-done">확인 완료 →</button>';
    else if (id === 'team') h = '<button type="button" class="tcpr-cta' + (teamReady() ? '' : ' alt') + '" data-act="tcpr-team-done">확인 완료 →</button>';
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
        '<div class="tcpr-hyg-frame" id="tcpr-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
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

  function enterStep(i) {
    i = clamp(Number(i) || 0, 0, 10);
    S.stepIdx = i; S.phase = i === 0 ? 'prep' : 'run'; S.armed = null; S.drag = null; S.emrOpen = false; S.complete = null;
    var id = STEPS[i].id;
    if (id === 'check') S.check = newCheck();
    if (id === 'team') S.team = newTeam();
    if (id === 'compress') S.compress = newComp();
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(29, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(29, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(), aborted: S.aborted,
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
    if (t.closest && t.closest('.tcpr-tray-item')) return;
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
        else { if (S.prep.sel.length >= S.items.filter(function (it) { return it.ok; }).length) { toast('카트 선반이 가득 찼어요', 'info'); return; } S.prep.selMap[idx] = true; S.prep.sel.push(idx); fx('pick'); }
        paintTray(); paintOverlay(); paintCta(); return;
      }
    }
  }

  function compEvWrongMsg(k) {
    var t = compEvType();
    if (t === 'pregnant') {
      if (k === 'side') return '옆으로 눕혀 압박함 — 가슴압박은 앙와위에서 유지하고 자궁좌측이동을 합니다 (−2)';
      if (k === 'stop') return '임신이라며 CPR을 멈춤 — 임신부도 동일하게 CPR·제세동을 시행합니다 (−2)';
      return '임신부에게 제세동기를 쓰지 않으려 함 — 임신부도 동일하게 제세동합니다 (−2)';
    }
    if (t === 'peds') {
      if (k === 'adult') return '성인과 똑같이 5~6cm·30:2로 하려 함 — 소아는 약 5cm(흉곽 1/3)·2인 구조자 15:2입니다 (−2)';
      if (k === 'shallow') return '2~3cm로 얕게 압박함 — 소아 깊이는 약 5cm(흉곽 전후지름 1/3)입니다 (−2)';
      return '60회/분으로 천천히 압박함 — 100~120회/분을 유지합니다 (−2)';
    }
    if (t === 'hypothermia') {
      if (k === 'notarrest') return '체온이 낮으면 심정지가 아니라고 봄 — 저체온도 심정지 대상으로 CPR·제세동을 계속합니다 (−2)';
      if (k === 'dryfirst') return 'CPR을 멈추고 말리기만 함 — CPR을 계속하며 젖은 옷 제거·보온·재가온 준비를 합니다 (−2)';
      return '뜨거운 물에 담금 — 급성 재가온은 부정맥·화상 위험이 있습니다. 보온·재가온 준비·보고 (−2)';
    }
    if (k === 'spit') return '물을 뱉어내게 하느라 2분간 기다림 — CPR 중단을 늘리면 안 됩니다. 젖은 옷 제거·보온하며 CPR을 계속합니다 (−2)';
    if (k === 'stopcold') return '체온이 낮으니 CPR을 멈춤 — 저체온에서도 CPR·제세동을 유지합니다 (−2)';
    return '익수 환자에게 제세동기를 쓰지 않으려 함 — AED 적용·리듬 확인이 필요합니다 (−2)';
  }
  function padsEvWrongMsg(k) {
    var t = padsEvType();
    if (t === 'pacemaker') {
      if (k === 'overpace') return '페이스메이커 위에 그대로 패드를 붙임 — 기기 손상·충격 에너지 분산 위험이 있습니다. 2.5cm 이상 떨어뜨려 부착합니다 (−2)';
      if (k === 'nopad') return '페이스메이커가 있으면 제세동을 시행하지 않으려 함 — 위치를 옮겨 동일하게 제세동합니다 (−2)';
      return '페이스메이커 위와 복부에 부착함 — 2.5cm 이상 회피하고 좌측 전겨드랑이선에 부착합니다 (−2)';
    }
    if (t === 'wet') {
      if (k === 'wetpad') return '젖은 가슴에 그대로 패드를 부착함 — 전류 분산·화상 위험이 있습니다. 수건으로 닦아 건조시킨 뒤 부착합니다 (−2)';
      if (k === 'nowipe') return '물기를 닦지 않고 충전·방전함 — 화상·접촉 위험이 있습니다. 물기를 닦은 뒤 부착·제세동합니다 (−2)';
      return '젖었으니 제세동을 하지 않으려 함 — 물기를 닦은 뒤 제세동을 시행합니다 (−2)';
    }
    if (k === 'overnitro') return '니트로 패치 위에 그대로 패드를 붙임 — 화상·전류 차단 위험이 있습니다. 패치 제거·피부 닦기 후 부착합니다 (−2)';
    if (k === 'other') return '패치를 그대로 두고 좌측에만 패드를 붙임 — 우측 쇄골하의 니트로 패치를 제거해야 합니다 (−2)';
    return '패치 때문에 제세동을 하지 않으려 함 — 패치 제거 후 제세동합니다 (−2)';
  }
  function postOptWrongMsg(k) {
    if (postEvType() === 'rosc') {
      if (k === 'spo2100') return 'SpO₂ 100%로 최대한 높게 유지하려 함 — 과산소증 위험이 있어 SpO₂ 92~98%를 목표로 합니다 (−2)';
      if (k === 'roomair') return '산소를 끄고 실내공기로 두려 함 — ROSC 후 산소를 공급해 SpO₂ 92~98%를 유지합니다 (−2)';
      return '12유도 심전도를 시행하지 않으려 함 — 12유도 ECG로 ST분절·부정맥을 확인해 보고합니다 (−2)';
    }
    if (k === 'never') return '가족이 요청하면 문서·의료진 확인 없이 바로 중단하려 함 — DNR은 문서·의료진 확인 후 적용합니다 (−2)';
    if (k === 'alone') return '보호자에게 설명하지 않고 장비만 정리하려 함 — 보호자에게 사정·경과를 설명하고 지지·애도 간호를 제공합니다 (−2)';
    return '기록 없이 장비만 정리하려 함 — 중단 시각·시행 내용을 간호기록지에 기록합니다 (−2)';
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
    if (act === 'tcpr-abort-done') { finishAborted(); return; }
    if (act === 'tcpr-hyg') {
      var mth = el ? el.getAttribute('data-m') : 'soap';
      if (id === 'post') openHyg('fin', mth);
      else openHyg('main', mth);
      return;
    }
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
    /* ── 2/11 반응·호흡·맥박 확인(≤10초)·코드블루·제세동기 요청 ── */
    if (act === 'tcpr-check-opt') {
      if (id !== 'check' || checkEvType()) return;
      var ck = el.getAttribute('data-k'); S.check.opt = ck;
      if (ck === 'fast') { S.check.optOk = true; fx('tap'); toast('반응 확인 · 경동맥 맥박/호흡 동시 10초 이내 확인 ✓', 'ok'); }
      else {
        S.check.optOk = false;
        var ckm;
        if (ck === 'slow') ckm = '맥박을 30초 동안 천천히 확인함 — 반응·호흡·경동맥 맥박은 동시에 10초 이내로 확인합니다 (10초 초과 −2)';
        else if (ck === 'nopulse') ckm = '맥박을 확인하지 않고 바로 압박을 시작함 — 경동맥 맥박·호흡을 10초 이내로 확인해야 합니다 (맥박 미확인 −2)';
        else ckm = '호흡·맥박 확인 없이 바로 제세동기를 붙임 — 반응·호흡·맥박 확인 후 즉시 압박·제세동을 시작합니다 (−2)';
        addErr('check-wrong', ckm, 'check-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-check-ev-opt') {
      if (id !== 'check') return;
      var cek = el.getAttribute('data-k'); S.check.ev = cek;
      if (cek === checkEvGood()) { S.check.evOk = true; S.times.call = hhmmNow(); fx('ok'); toast('DNR 문서·의료진 확인 전까지 CPR 시작·담당 의료진 호출 ✓', 'ok'); }
      else {
        S.check.evOk = false;
        var cem;
        if (cek === 'family') cem = '가족 말만 듣고 아무 조치 없이 기다림 — DNR은 문서·의료진 확인 후 적용하며 확인 전에는 CPR을 시작합니다 (−2)';
        else if (cek === 'stop') cem = 'DNR 문서를 확인하지 않고 CPR을 영구 중단함 — 문서·의료진 확인 절차가 필요합니다 (−2)';
        else cem = '환자를 다른 병실로 옮김 — 응급 평가·CPR이 우선입니다 (−2)';
        addErr('check-ev-wrong', cem, 'check-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-check-row') {
      if (id !== 'check') return;
      var ck0 = el.getAttribute('data-k'); S.check.rows[ck0] = !S.check.rows[ck0]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-check-done') {
      if (id !== 'check') return;
      if (checkEvType() && !S.check.evOk) { addErr('check-ev-miss', 'DNR·가족 요청 대응 누락 — DNR 문서·의료진 확인을 즉시 확인하고 확인 전까지는 CPR을 시작하며 담당 의료진을 호출해야 합니다 (−2)', 'check-ev-miss', 2); return; }
      if (S.hygList.main.count < 1) { addErr('check-hyg', '손위생 누락 — 환자 접촉 전 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'check-hyg', 2); return; }
      if (!checkEvType() && !S.check.optOk) {
        if (S.check.opt) addErr('check-miss', '반응·호흡·맥박 확인 오류 — 반응을 확인하고 경동맥 맥박과 호흡을 동시에 10초 이내로 확인합니다 (−2)', 'check-miss', 2);
        else addErr('check-none', '반응·호흡·맥박 확인 선택 누락 — 10초 이내 동시 확인 (−2)', 'check-none', 2);
        return;
      }
      var missC = CHECK_ROWS.filter(function (r) { return !S.check.rows[r[0]]; });
      if (missC.length) { addErr('check-rows', '반응·호흡·맥박 확인·호출 누락 — ' + missC[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'check-rows-' + missC[0][0], 2); return; }
      completeStep('반응·호흡·맥박 확인·코드블루·제세동기 요청 완료'); return;
    }
    /* ── 3/11 팀 역할 배분·폐쇄루프 의사소통 ── */
    if (act === 'tcpr-team-opt') {
      if (id !== 'team' || teamEvType()) return;
      var tmk = el.getAttribute('data-k'); S.team.opt = tmk;
      if (tmk === 'loop') { S.team.optOk = true; fx('tap'); toast('지명·복창(폐쇄루프) 의사소통 ✓ — 역할 배분 확인', 'ok'); }
      else {
        S.team.optOk = false;
        var tmm;
        if (tmk === 'vague') tmm = '“누군가”에게 맡기고 담당자를 확인하지 않음 — 역할을 지명하고 담당자가 복창하게 합니다 (−2)';
        else if (tmk === 'oneperson') tmm = '혼자서 압박·환기·제세동을 모두 하려 함 — 팀 역할 분담이 필요합니다 (−2)';
        else tmm = '구령·복창 없이 각자 진행함 — 폐쇄루프(Closed-loop) 의사소통이 필요합니다 (−2)';
        addErr('team-wrong', tmm, 'team-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-team-ev-opt') {
      if (id !== 'team') return;
      var tek = el.getAttribute('data-k'); S.team.ev = tek;
      if (tek === teamEvGood()) { S.team.evOk = true; fx('ok'); toast('보호자 부드럽게 멈춤·역할 지정·CPR 중단 금지 ✓', 'ok'); }
      else {
        S.team.evOk = false;
        var tem;
        if (tek === 'hug') tem = '아이를 안기고 CPR을 멈춤 — 중단은 관류를 크게 떨어뜨립니다. 보호자를 부드럽게 멈추고 역할을 지정하며 CPR을 계속합니다 (−2)';
        else if (tek === 'push') tem = '보호자를 밀어내고 설명하지 않음 — 부드럽게 설명하고 도움을 요청할 사람을 지정합니다 (−2)';
        else tem = '보호자가 있으니 AED를 붙이지 않음 — 즉시 AED를 적용합니다 (−2)';
        addErr('team-ev-wrong', tem, 'team-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-team-row') {
      if (id !== 'team') return;
      var tmrk = el.getAttribute('data-k'); S.team.rows[tmrk] = !S.team.rows[tmrk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-team-done') {
      if (id !== 'team') return;
      if (teamEvType() && !S.team.evOk) { addErr('team-ev-miss', '보호자 동반 대응 누락 — 보호자를 부드럽게 멈추고 도움을 요청할 사람을 지정하며 CPR을 중단하지 않아야 합니다 (−2)', 'team-ev-miss', 2); return; }
      if (!teamEvType() && !S.team.optOk) {
        if (S.team.opt) addErr('team-miss', '팀 의사소통 오류 — 역할을 지명하고 담당자가 복창하는 폐쇄루프 의사소통을 사용합니다 (−2)', 'team-miss', 2);
        else addErr('team-none', '팀 의사소통 방식 선택 누락 — 지명·복창(폐쇄루프) (−2)', 'team-none', 2);
        return;
      }
      var missT = TEAM_ROWS.filter(function (r) { return !S.team.rows[r[0]]; });
      if (missT.length) { addErr('team-rows', '팀 역할 배분 누락 — ' + missT[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'team-rows-' + missT[0][0], 2); return; }
      completeStep('팀 역할 배분·폐쇄루프 확인 완료'); return;
    }
    /* ── 4/11 고품질 가슴압박 ── */
    if (act === 'tcpr-compress-opt') {
      if (id !== 'compress' || compEvType()) return;
      var cok = el.getAttribute('data-k'); S.compress.opt = cok;
      if (cok === 'good') { S.compress.optOk = true; fx('tap'); toast('고품질 가슴압박 — 5~6cm·100~120회/분·완전 이완 ✓', 'ok'); }
      else {
        S.compress.optOk = false;
        var com;
        if (cok === 'shallow') com = '2~3cm 깊이로만 압박함 — 깊이가 부족하면 관류가 생기지 않습니다. 5~6cm로 강하고 빠르게 압박합니다 (−2)';
        else if (cok === 'norecoil') com = '압박 후 흉벽을 다시 올리지 않음 — 완전 이완이 없으면 심장으로 혈액이 돌아오지 못합니다 (−2)';
        else com = '60회/분으로 천천히 압박함 — 100~120회/분 속도를 유지합니다 (−2)';
        addErr('compress-wrong', com, 'compress-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-compress-ev-opt') {
      if (id !== 'compress') return;
      var cek2 = el.getAttribute('data-k'); S.compress.ev = cek2;
      if (cek2 === compEvGood()) {
        S.compress.evOk = true; fx('ok');
        var cet = compEvType();
        if (cet === 'pregnant') toast('임신부 — 가슴압박 유지·자궁좌측이동·응급팀/산부인과 호출 ✓', 'ok');
        else if (cet === 'peds') toast('소아 — 약 5cm·2인 구조자 15:2 ✓', 'ok');
        else if (cet === 'hypothermia') toast('저체온 심정지 — CPR·제세동 유지·젖은 옷 제거·보온/재가온 준비·보고 ✓', 'ok');
        else toast('익수 — 젖은 옷 제거·보온·가슴압박/인공호흡/제세동 계속 ✓', 'ok');
      } else {
        S.compress.evOk = false;
        addErr('compress-ev-wrong', compEvWrongMsg(cek2), 'compress-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-compress-row') {
      if (id !== 'compress') return;
      var crk = el.getAttribute('data-k'); S.compress.rows[crk] = !S.compress.rows[crk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-comp-trap1') {
      if (id !== 'compress') return;
      S.compress.trap = true;
      addErr('comp-trap1', '압박 중단 20초간 맥박을 다시 확인함 — 압박 중단은 10초 미만으로 최소화합니다. 맥박 확인은 2분 주기로 10초 이내에 합니다 (−2)', 'comp-trap1', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-comp-trap2') {
      if (id !== 'compress') return;
      S.compress.trap = true;
      addErr('comp-trap2', '피로해질 때까지 교대 없이 계속 압박함 — 2분(5주기)마다 압박자를 교대해야 압박 깊이·속도를 유지합니다 (−2)', 'comp-trap2', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-compress-done') {
      if (id !== 'compress') return;
      if (compEvType() && !S.compress.evOk) { addErr('compress-ev-miss', '심정지 분기 대응 누락 — ' + compEvTitle() + ' 알맞게 대응해야 합니다 (−2)', 'compress-ev-miss', 2); return; }
      if (!compEvType() && !S.compress.optOk) {
        if (S.compress.opt) addErr('compress-miss', '가슴압박 질 오류 — 5~6cm·100~120회/분·완전 이완으로 압박합니다 (−2)', 'compress-miss', 2);
        else addErr('compress-none', '고품질 가슴압박 선택 누락 — 5~6cm·100~120회/분·완전 이완 (−2)', 'compress-none', 2);
        return;
      }
      var missCp = COMP_ROWS.filter(function (r) { return !S.compress.rows[r[0]]; });
      if (missCp.length) { addErr('compress-rows', '고품질 가슴압박 요소 누락 — ' + missCp[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'compress-rows-' + missCp[0][0], 2); return; }
      completeStep('고품질 가슴압박 완료'); return;
    }
    /* ── 5/11 기도 확보·BVM 환기 ── */
    if (act === 'tcpr-vent-opt') {
      if (id !== 'vent' || ventEvType()) return;
      var vok = el.getAttribute('data-k'); S.vent.opt = vok;
      if (vok === ventGoodKey()) { S.vent.optOk = true; fx('tap'); toast((S.peds ? '소아 2인 15:2' : '성인 30:2') + ' · 1초 이상 · 과환기 금지 ✓', 'ok'); }
      else {
        S.vent.optOptOk = false; S.vent.optOk = false;
        var vom;
        if (vok === 'hyper') vom = '빠르고 크게 반복 환기(과환기)함 — 과환기는 정맥귀환·심박출량을 떨어뜨립니다. 1회 호흡은 1초 이상 나누어 가슴이 적당히 올라올 정도로 환기합니다 (−2)';
        else if (vok === 'a106') vom = '전문기도기 삽입 전부터 6초마다 1회(10회/분) 환기만 함 — 10회/분은 전문기도기 삽입 후이며, 삽입 전에는 30:2(소아 2인 15:2)로 시행합니다 (−2)';
        else if (vok === 'notvent') vom = '환기 없이 압박만 계속함 — 30:2(소아 2인 15:2)로 환기를 시행합니다 (−2)';
        else if (vok === 'peds152') vom = '성인에게 소아 15:2를 적용함 — 성인(2인 구조자, 전문기도기 삽입 전)은 30:2입니다 (−2)';
        else vom = '소아에게 30:2를 적용함 — 소아 2인 구조자는 15:2입니다 (−2)';
        addErr('vent-wrong', vom, 'vent-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-vent-ev-opt') {
      if (id !== 'vent') return;
      var vek = el.getAttribute('data-k'); S.vent.ev = vek;
      if (vek === ventEvGood()) { S.vent.evOk = true; fx('ok'); toast('약물 과다복용 — 머리 옆으로·분비물 배출·기도 확인·CPR 유지 ✓', 'ok'); }
      else {
        S.vent.evOk = false;
        var vem;
        if (vek === 'swallow') vem = '약을 억지로 삼키게 함 — 흡인·폐색 위험이 있습니다. 머리를 옆으로 돌려 분비물을 배출시키고 기도를 확인하며 CPR을 계속합니다 (−2)';
        else if (vek === 'fingers') vem = '입에 손을 깊숙이 넣음 — 손상·흡인 위험이 있습니다. 머리를 옆으로 돌려 분비물 배출·기도 확인 (−2)';
        else vem = '약 때문이라며 CPR을 멈춤 — CPR을 유지해야 합니다 (−2)';
        addErr('vent-ev-wrong', vem, 'vent-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-vent-row') {
      if (id !== 'vent') return;
      var vrk = el.getAttribute('data-k'); S.vent.rows[vrk] = !S.vent.rows[vrk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-vent-trap') {
      if (id !== 'vent') return;
      S.vent.trap = true;
      addErr('vent-trap', '빠르고 크게 반복 환기(과환기)를 시킴 — 과환기는 흉강내압을 올려 정맥귀환·심박출량을 떨어뜨립니다. 1회 호흡을 1초 이상 나누어 가슴이 적당히 올라올 정도로 환기합니다 (−2)', 'vent-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-vent-done') {
      if (id !== 'vent') return;
      if (ventEvType() && !S.vent.evOk) { addErr('vent-ev-miss', '약물 과다복용 대응 누락 — 머리를 옆으로 돌려 분비물을 배출시키고 기도를 확인하며 CPR을 계속해야 합니다 (−2)', 'vent-ev-miss', 2); return; }
      if (!ventEvType() && !S.vent.optOk) {
        if (S.vent.opt) addErr('vent-miss', '환기 방법 오류 — ' + (S.peds ? '소아 2인 15:2' : '성인 30:2') + '·1초 이상·과환기 금지 (−2)', 'vent-miss', 2);
        else addErr('vent-none', '환기 방법 선택 누락 — ' + (S.peds ? '소아 2인 15:2' : '성인 30:2') + '·1초 이상 (−2)', 'vent-none', 2);
        return;
      }
      var missV = VENT_ROWS.filter(function (r) { return !S.vent.rows[r[0]]; });
      if (missV.length) { addErr('vent-rows', '기도 확보·BVM 환기 누락 — ' + missV[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'vent-rows-' + missV[0][0], 2); return; }
      completeStep('기도 확보·BVM 환기 완료'); return;
    }
    /* ── 6/11 수동 제세동기 패드 부착 ── */
    if (act === 'tcpr-pads-opt') {
      if (id !== 'pads' || padsEvType()) return;
      var pok = el.getAttribute('data-k'); S.pads.opt = pok;
      if (pok === 'padsok') { S.pads.optOk = true; fx('tap'); toast('우측 쇄골하·좌측 전겨드랑이선 패드 부착 ✓', 'ok'); }
      else {
        S.pads.optOk = false;
        var pom;
        if (pok === 'apex') pom = '우측 쇄골하와 좌측 쇄골하에 나란히 붙임 — 좌측 패드는 좌측 전겨드랑이선(좌하흉부)에 부착합니다 (−2)';
        else if (pok === 'abdo') pom = '우측 쇄골하와 복부에 부착함 — 좌측 전겨드랑이선(좌하흉부)에 부착합니다 (−2)';
        else pom = '양쪽 어깨 뒤(등)에 부착함 — 전-측면(우측 쇄골하·좌측 전겨드랑이선)에 부착합니다 (−2)';
        addErr('pads-wrong', pom, 'pads-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-pads-ev-opt') {
      if (id !== 'pads') return;
      var pek = el.getAttribute('data-k'); S.pads.ev = pek;
      if (pek === padsEvGood()) {
        S.pads.evOk = true; fx('ok');
        var pet = padsEvType();
        if (pet === 'pacemaker') toast('페이스메이커에서 2.5cm 이상 떨어뜨려 패드 부착 ✓', 'ok');
        else if (pet === 'wet') toast('가슴 물기를 닦아 건조 후 패드 부착 ✓', 'ok');
        else toast('니트로글리세린 패치 제거·피부 닦기 후 패드 부착 ✓', 'ok');
      } else {
        S.pads.evOk = false;
        addErr('pads-ev-wrong', padsEvWrongMsg(pek), 'pads-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-pads-row') {
      if (id !== 'pads') return;
      var prk = el.getAttribute('data-k'); S.pads.rows[prk] = !S.pads.rows[prk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-pads-trap') {
      if (id !== 'pads') return;
      S.pads.trap = true;
      addErr('pads-trap', '패드를 붙이는 동안 30초간 압박을 중단함 — 패드 부착 중 압박 중단은 10초 미만으로 최소화합니다 (−2)', 'pads-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-pads-done') {
      if (id !== 'pads') return;
      if (padsEvType() && !S.pads.evOk) { addErr('pads-ev-miss', '패드 부착 분기 대응 누락 — ' + padsEvTitle() + ' 알맞게 대응해야 합니다 (−2)', 'pads-ev-miss', 2); return; }
      if (!padsEvType() && !S.pads.optOk) {
        if (S.pads.opt) addErr('pads-miss', '패드 부착 위치 오류 — 우측 쇄골하·좌측 전겨드랑이선에 부착합니다 (−2)', 'pads-miss', 2);
        else addErr('pads-none', '패드 부착 위치 선택 누락 — 우측 쇄골하·좌측 전겨드랑이선 (−2)', 'pads-none', 2);
        return;
      }
      var missP = PADS_ROWS.filter(function (r) { return !S.pads.rows[r[0]]; });
      if (missP.length) { addErr('pads-rows', '패드 부착 확인 누락 — ' + missP[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'pads-rows-' + missP[0][0], 2); return; }
      completeStep('수동 제세동기 패드 부착 완료'); return;
    }
    /* ── 7/11 리듬 분석 ── */
    if (act === 'tcpr-rhythm-opt') {
      if (id !== 'rhythm') return;
      var rok = el.getAttribute('data-k'); S.rhythmSt.opt = rok;
      if (rok === rhythmGoodKey()) {
        S.rhythmSt.optOk = true; fx('ok');
        toast(rhythmShort() + ' 판독 ✓ — ' + (S.shockable ? '충격 가능 리듬: 즉시 제세동' : '충격 불가 리듬: 즉시 압박 재개·에피네프린'), 'ok');
      } else {
        S.rhythmSt.optOk = false;
        addErr('rhythm-wrong', '리듬 판독 오류 — 모니터 파형은 ' + rhythmName() + '입니다. ' + (S.shockable ? '충격 가능 리듬(VF/무맥성 VT)으로 즉시 제세동합니다' : '충격 불가 리듬(Asystole/PEA)으로 즉시 압박 재개·에피네프린을 시행합니다') + ' (−2)', 'rhythm-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-rhythm-row') {
      if (id !== 'rhythm') return;
      var rrk = el.getAttribute('data-k'); S.rhythmSt.rows[rrk] = !S.rhythmSt.rows[rrk]; fx('tap');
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
      if (!S.rhythmSt.optOk) {
        if (S.rhythmSt.opt) addErr('rhythm-miss', '리듬 판독 오류 — ' + rhythmName() + '을(를) 정확히 판독합니다 (−2)', 'rhythm-miss', 2);
        else addErr('rhythm-none', '리듬 판독 선택 누락 — 모니터 파형을 보고 충격 가능/불가를 판독합니다 (−2)', 'rhythm-none', 2);
        return;
      }
      var missR = RHYTHM_ROWS.filter(function (r) { return !S.rhythmSt.rows[r[0]]; });
      if (missR.length) { addErr('rhythm-rows', '리듬 분석 절차 누락 — ' + missR[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'rhythm-rows-' + missR[0][0], 2); return; }
      completeStep('리듬 분석 완료 — ' + rhythmShort()); return;
    }
    /* ── 8/11 안전 확인·제세동 ── */
    if (act === 'tcpr-shock-opt') {
      if (id !== 'shock' || shockEvType()) return;
      var sok = el.getAttribute('data-k'); S.shock.opt = sok;
      if (sok === 'biphasic') { S.shock.optOk = true; fx('tap'); toast('이상성 120~200J 설정 ✓ (단상성은 360J)', 'ok'); }
      else {
        S.shock.optOk = false;
        var som;
        if (sok === 'mono360') som = '기기와 상관없이 단상성 기준 360J로 설정함 — 이상성 제세동기는 120~200J, 360J는 단상성 기기에서 사용합니다 (−2)';
        else if (sok === 'low') som = '50J로 낮춰 충격하려 함 — 에너지가 부족합니다. 이상성 120~200J로 설정합니다 (−2)';
        else som = '충전 없이 바로 방전하려 함 — 에너지 설정·충전 후 육안 확인·방전 순서로 시행합니다 (−2)';
        addErr('shock-wrong', som, 'shock-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-shock-ev-opt') {
      if (id !== 'shock') return;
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
    if (act === 'tcpr-shock-row') {
      if (id !== 'shock') return;
      var srk = el.getAttribute('data-k'); S.shock.rows[srk] = !S.shock.rows[srk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-shock-trap') {
      if (id !== 'shock') return;
      S.shock.trap = true;
      addErr('shock-trap', '안전 확인 없이 충전 즉시 방전함 — 「모두 물러나세요(Clear)!」 구령·육안 확인·산소 분리 없이 방전하면 감전·화재 위험이 있습니다 (−2)', 'shock-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-shock-done') {
      if (id !== 'shock') return;
      if (shockEvType() === 'noshock') {
        if (!S.shock.evOk) {
          if (S.shock.ev) addErr('shock-ev-miss', '충격 불가 리듬 대응 오류 — 충격하지 않고 즉시 가슴압박을 재개하며 2분마다 리듬 재분석·에피네프린 3~5분마다 투여 (−2)', 'shock-ev-miss', 2);
          else addErr('shock-ev-none', '충격 불가 리듬 대응 선택 누락 — 즉시 압박 재개·에피네프린 3~5분마다 (−2)', 'shock-ev-none', 2);
          return;
        }
        var missN = NOSHOCK_ROWS.filter(function (r) { return !S.shock.rows[r[0]]; });
        if (missN.length) { addErr('shock-rows', '충격 불가 리듬 대응 누락 — ' + missN[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'shock-rows-' + missN[0][0], 2); return; }
        completeStep('충격 불가 리듬 대응 완료');
        return;
      }
      if (!S.shock.optOk) {
        if (S.shock.opt) addErr('shock-miss', '에너지 설정 오류 — 이상성 120~200J(단상성 360J)로 설정합니다 (−2)', 'shock-miss', 2);
        else addErr('shock-none', '에너지 설정 선택 누락 — 이상성 120~200J(단상성 360J) (−2)', 'shock-none', 2);
        return;
      }
      var missS = SHOCK_ROWS.filter(function (r) { return !S.shock.rows[r[0]]; });
      if (missS.length) { addErr('shock-rows', '안전 확인·제세동 절차 누락 — ' + missS[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'shock-rows-' + missS[0][0], 2); return; }
      completeStep('안전 확인·제세동 완료');
      return;
    }
    /* ── 9/11 즉시 압박 재개·2분 주기 재평가 ── */
    if (act === 'tcpr-after-opt') {
      if (id !== 'after' || afterEvType()) return;
      var aok = el.getAttribute('data-k'); S.after.opt = aok;
      if (aok === outcomeGoodKey()) {
        S.after.optOk = true; fx('ok');
        if (S.rosc) { S.times.rosc = hhmmNow(); toast('생리적 징후 — 맥박·호흡 10초 이내 확인, ROSC 판정 ✓', 'ok'); }
        else toast('DNR 문서·의료진 확인 완료 — 소생 중단·기록·보호자 지지 ✓', 'ok');
      } else {
        S.after.optOk = false;
        var aom;
        if (aok === 'pause') aom = '충격 직후 리듬 확인을 기다리며 30초간 압박을 멈춤 — 충격 직후 리듬 확인을 기다리지 말고 즉시 가슴압박을 재개합니다 (−2)';
        else if (aok === 'pulse30') aom = '충격 직후 맥박이 돌아왔는지 1분간 확인함 — 즉시 압박을 재개하고 2분 주기로 확인합니다 (−2)';
        else if (aok === 'stop' && S.rosc) aom = '생리적 징후가 보이는데 소생을 중단하려 함 — 맥박·호흡을 10초 이내 확인해 ROSC를 판정합니다 (−2)';
        else aom = 'DNR 문서·의료진 확인이 완료된 상황에서 ROSC로 판정함 — 문서·의료진 확인 후 소생술을 중단하고 기록·보호자 지지로 넘어갑니다 (−2)';
        addErr('after-wrong', aom, 'after-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-after-ev-opt') {
      if (id !== 'after') return;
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
    if (act === 'tcpr-after-row') {
      if (id !== 'after') return;
      var ark = el.getAttribute('data-k'); S.after.rows[ark] = !S.after.rows[ark]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-after-trap') {
      if (id !== 'after') return;
      S.after.trap = true;
      addErr('after-trap', '에피네프린 투여를 위해 압박을 15초 멈춤 — 약물 투여는 압박 중단을 최소화하며 진행하고, 압박 중단은 10초 미만으로 합니다 (−2)', 'after-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-after-done') {
      if (id !== 'after') return;
      if (afterEvType() && !S.after.evOk) { addErr('after-ev-miss', '분기 대응 누락 — ' + afterEvTitle() + ' 알맞게 대응해야 합니다 (−2)', 'after-ev-miss', 2); return; }
      if (!afterEvType() && !S.after.optOk) {
        if (S.after.opt) addErr('after-miss', '다음 행동 오류 — ' + (S.rosc ? '생리적 징후 시 맥박·호흡 10초 이내 확인해 ROSC 판정' : 'DNR 문서·의료진 확인 후 소생 중단·기록·보호자 지지') + ' (−2)', 'after-miss', 2);
        else addErr('after-none', '다음 행동 선택 누락 — 즉시 압박 재개·2분 주기 재평가 (−2)', 'after-none', 2);
        return;
      }
      var missA = AFTER_ROWS.filter(function (r) { return !S.after.rows[r[0]]; });
      if (missA.length) { addErr('after-rows', '재평가·질 관리 누락 — ' + missA[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'after-rows-' + missA[0][0], 2); return; }
      completeStep('재평가·질 관리 완료'); return;
    }
    /* ── 10/11 ROSC·소생 후 간호 / 소생 중단·마무리 ── */
    if (act === 'tcpr-post-opt') {
      if (id !== 'post') return;
      var psk = el.getAttribute('data-k'); S.post.opt = psk;
      if (psk === postEvGood()) {
        S.post.optOk = true; fx('ok');
        if (postEvType() === 'rosc') toast('ROSC 후 간호 — SpO₂ 92~98% 목표·저혈압 확인·12유도 ECG·체온관리 ✓', 'ok');
        else toast('DNR 문서·의료진 확인 후 소생 중단·기록·보호자 지지·장비 정리 ✓', 'ok');
      } else {
        S.post.optOk = false;
        addErr('post-wrong', postOptWrongMsg(psk), 'post-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-post-row') {
      if (id !== 'post') return;
      var psrk = el.getAttribute('data-k'); S.post.rows[psrk] = !S.post.rows[psrk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-fin-trap') {
      if (id !== 'post') return;
      S.post.trap = true;
      addErr('fin-trap', '장갑만 벗고 손위생 없이 마무리함 — 장갑을 벗고 물과 비누로 손위생 6단계를 시행해야 합니다 (−2)', 'fin-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'tcpr-hyg-fin') { if (id !== 'post') return; openHyg('fin', 'soap'); return; }
    if (act === 'tcpr-post-done') {
      if (id !== 'post') return;
      if (!S.post.optOk) {
        if (S.post.opt) addErr('post-miss', '소생 후 처치 오류 — ' + postOptWrongMsg(S.post.opt), 'post-miss', 2);
        else addErr('post-none', '원칙 선택 누락 — ' + (postEvType() === 'rosc' ? 'SpO₂ 92~98%·저혈압 확인·12유도 ECG·체온관리·보고' : '문서·의료진 확인 후 중단·기록·보호자 지지·장비 정리') + ' (−2)', 'post-none', 2);
        return;
      }
      var missPo = postRows().filter(function (r) { return !S.post.rows[r[0]]; });
      if (missPo.length) { addErr('post-rows', '소생 후 처치 누락 — ' + missPo[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'post-rows-' + missPo[0][0], 2); return; }
      if (S.hygList.fin.count < 1) { addErr('fin-hyg', '마무리 손위생 누락 — 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'fin-hyg', 2); return; }
      completeStep(postEvType() === 'rosc' ? 'ROSC 소생 후 간호·마무리 손위생 완료' : '소생 중단·마무리 손위생 완료'); return;
    }
    /* ── 11/11 CPR 간호기록지 ── */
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
    var c = S.check, tm = S.team, cp = S.compress, vt = S.vent, pd = S.pads, rm = S.rhythmSt, sh = S.shock, af = S.after, ps = S.post;
    return {
      engine: 'tcprsim2', version: VERSION, id: 29, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, caseId: S.caseId, caseNote: S.caseNote, emr: S.emr, rxText: S.rxText, records: S.record.note,
      rhythm: S.rhythm, rhythmName: rhythmName(), rhythmShort: rhythmShort(), shockable: !!S.shockable, temp: S.temp, bp: S.bp, rosc: !!S.rosc, etco2v: S.etco2v,
      nitroPatch: !!S.nitroPatch, pacemaker: !!S.pacemaker, wetChest: !!S.wetChest, peds: !!S.peds, bystander: !!S.bystander, pregnant: !!S.pregnant,
      overdose: !!S.overdose, hypothermia: !!S.hypothermia, drowning: !!S.drowning, anaphylaxis: !!S.anaphylaxis, dnr: !!S.dnr, etco2: !!S.etco2,
      times: Object.assign({}, S.times),
      items: S.items.map(function (x) { return { name: x.name, short: x.short, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { opt: c.opt, optOk: !!c.optOk, ev: c.ev, evOk: !!c.evOk, evType: checkEvType(), rows: Object.assign({}, c.rows), ready: checkReady() },
      team: { opt: tm.opt, optOk: !!tm.optOk, ev: tm.ev, evOk: !!tm.evOk, evType: teamEvType(), rows: Object.assign({}, tm.rows), ready: teamReady() },
      compress: { opt: cp.opt, optOk: !!cp.optOk, ev: cp.ev, evOk: !!cp.evOk, evType: compEvType(), rows: Object.assign({}, cp.rows), trap: !!cp.trap, ready: compressReady() },
      vent: { opt: vt.opt, optOk: !!vt.optOk, ev: vt.ev, evOk: !!vt.evOk, evType: ventEvType(), rows: Object.assign({}, vt.rows), trap: !!vt.trap, ready: ventReady() },
      pads: { opt: pd.opt, optOk: !!pd.optOk, ev: pd.ev, evOk: !!pd.evOk, evType: padsEvType(), rows: Object.assign({}, pd.rows), trap: !!pd.trap, ready: padsReady() },
      rhythmSt: { opt: rm.opt, optOk: !!rm.optOk, rows: Object.assign({}, rm.rows), trap: !!rm.trap, ready: rhythmReady() },
      shock: { opt: sh.opt, optOk: !!sh.optOk, ev: sh.ev, evOk: !!sh.evOk, evType: shockEvType(), rows: Object.assign({}, sh.rows), trap: !!sh.trap, ready: shockReady() },
      after: { opt: af.opt, optOk: !!af.optOk, ev: af.ev, evOk: !!af.evOk, evType: afterEvType(), rows: Object.assign({}, af.rows), trap: !!af.trap, ready: afterReady() },
      post: { opt: ps.opt, optOk: !!ps.optOk, evType: postEvType(), rowKeys: postRows().map(function (r) { return r[0]; }), rows: Object.assign({}, ps.rows), trap: !!ps.trap, ready: postReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, totalChecks: recordChecks().length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function prefillThrough(n) {
    if (n >= 1) {
      var cev = checkEvType();
      S.check = { opt: cev ? '' : 'fast', optOk: !cev, ev: cev ? checkEvGood() : '', evOk: !!cev, rows: { response: true, pulse: true, codeblue: true, defib: true, position: true } };
      S.hygList.main.count = Math.max(1, S.hygList.main.count);
      if (!S.times.call) S.times.call = hhmmNow();
    }
    if (n >= 2) {
      var tev = teamEvType();
      S.team = { opt: tev ? '' : 'loop', optOk: !tev, ev: tev ? teamEvGood() : '', evOk: !!tev, rows: { comp: true, air: true, defib: true, rec: true, drug: true } };
    }
    if (n >= 3) {
      var cpev = compEvType();
      S.compress = { opt: cpev ? '' : 'good', optOk: !cpev, ev: cpev ? compEvGood() : '', evOk: !!cpev, rows: { pos: true, depth: true, rate: true, recoil: true, rotate: true }, trap: false };
      if (!S.times.comp) S.times.comp = hhmmNow();
    }
    if (n >= 4) {
      var vtev = ventEvType();
      S.vent = { opt: vtev ? '' : ventGoodKey(), optOk: !vtev, ev: vtev ? ventEvGood() : '', evOk: !!vtev, rows: { opa: true, bvm: true, ratio: true, breath: true, adv: true }, trap: false };
    }
    if (n >= 5) {
      var pdev = padsEvType();
      S.pads = { opt: pdev ? '' : 'padsok', optOk: !pdev, ev: pdev ? padsEvGood() : '', evOk: !!pdev, rows: { position: true, dry: true, patch: true, pacemaker: true, connect: true }, trap: false };
    }
    if (n >= 6) {
      S.rhythmSt = { opt: rhythmGoodKey(), optOk: true, rows: { pause: true, clear: true, wave: true, branch: true }, trap: false };
    }
    if (n >= 7) {
      var shEv = shockEvType();
      if (shEv) S.shock = { opt: '', optOk: false, ev: shockEvGood(), evOk: true, rows: { immediate: true, recheck: true, epi: true, cause: true }, trap: false };
      else { S.shock = { opt: 'biphasic', optOk: true, ev: '', evOk: false, rows: { clear: true, oxy: true, energy: true, button: true, confirm: true }, trap: false }; if (!S.times.shock) S.times.shock = hhmmNow(); }
    }
    if (n >= 8) {
      var aev2 = afterEvType();
      if (aev2) S.after = { opt: '', optOk: false, ev: afterEvGood(), evOk: true, rows: { immediate: true, cycle: true, epi: true, quality: true, signs: true }, trap: false };
      else {
        S.after = { opt: outcomeGoodKey(), optOk: true, ev: '', evOk: false, rows: { immediate: true, cycle: true, epi: true, quality: true, signs: true }, trap: false };
        if (!S.rosc) { /* 소생 중단 */ } else if (!S.times.rosc) S.times.rosc = hhmmNow();
      }
      if (!S.times.epi) S.times.epi = hhmmNow();
    }
    if (n >= 9) {
      var prow = {};
      postRows().forEach(function (r) { prow[r[0]] = true; });
      S.post = { opt: postEvGood(), optOk: true, rows: prow, trap: false };
      S.hygList.fin.count = Math.max(1, S.hygList.fin.count);
      if (S.rosc && !S.times.rosc) S.times.rosc = hhmmNow();
    }
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.complete = null; S.aborted = '';
    S._once = {};
    S.hygList = { main: newHyg(), mid: newHyg(), fin: newHyg() };
    S.check = newCheck(); S.team = newTeam(); S.compress = newComp(); S.vent = newVent(); S.pads = newPads(); S.rhythmSt = newRhythm(); S.shock = newShock(); S.after = newAfter(); S.post = newPost(); S.record = newRecord();
    S.times = { start: hhmmNow(), call: '', comp: '', shock: '', epi: '', rosc: '' };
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
    if (!S.times.comp) S.times.comp = hhmmNow();
  }

  window.NS_TCPRSIM = {
    version: VERSION,
    handles: function (id) {
      try {
        var sid = (id != null) ? id : (window.NS_APP_SIM && window.NS_APP_SIM.skillId ? window.NS_APP_SIM.skillId() : NaN);
        return Number(sid) === 29;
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
