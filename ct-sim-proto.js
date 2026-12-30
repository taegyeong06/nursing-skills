/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.62.0 — 26번 흉관 배액(Chest tube) 관리 「2D 벡터 황금 엔진」(NS_CTSIM) — 직접 조작형 전면 개편
   ─ 01~25번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 3챔버 밀폐 배액병·Kelly 겸자 2개(팁 고무 패드)·바셀린 거즈·멸균 거즈·넓은 반창고·고정 테이프·청결 장갑·멸균 장갑·멸균 생리식염수·청진기·SpO₂ 모니터·의료폐기물통·손소독제·간호기록지·벽 흡인 조절기·소독솜·클로르헥시딘 + 함정: 수돗물 배액병·고무 패드 없는 겸자·개봉 방치 거즈, −2)
      → 2) 손위생(물과 비누 6단계 문지름) · 개방형/폐쇄형 질문 핫스팟 · 입원팔찌→처방 대조 드래그 · 설명·호흡곤란/흉통·SpO₂·V/S·흉관 확인 핫스팟 · 고령 COPD 저산소(SpO₂ 88%) 분기(반좌위·저유량 산소·흉관 기능 확인·보고)
      → 3) 편안한 반좌위(30~45°) 핫스팟 · 커튼·스크린→대상자 드래그 · 청진기→흉부 드래그(호흡음) · SpO₂ 모니터→손가락 드래그 · 청결 장갑→손 드래그 · 소아 분기(보호자와 손 막기·고정 확인·자세 안정)
      → 4) 배액병 높이 슬라이더(가슴 아래 20~40cm) · 연결부 밀폐·꺾임/늘어짐·바닥 안정 핫스팟 · 함정 3(가슴 위로 올리기·흔들기·눕히기 −2)
      → 5) 수봉실(Water seal)에 멸균 증류수 드래그(2cm) · 수위·호흡성 변동(tidaling)·지속 기포 관찰 핫스팟 · 공기 누출 분기(연결·꺾임·흉관 위치 확인 후 즉시 보고) · 수돗물 드래그 함정·clamp/물 넘침 함정 −2
      → 6) 배액실 눈금 읽기 핫스팟 → 배액량(mL) 슬라이더 → 배액 색·양상 핫스팟 4 → 이전 누적과 비교·시간당 배액량·보고 기준 핫스팟 · 활동성 출혈(선홍색 200mL/h) 분기 / 3시간 330mL→110mL/h 계산 분기 · 배액통 비우기 함정 −2
      → 7) 흡인압 슬라이더(처방 −20cmH₂O) · 처방 확인·기포 정도·수위/밀폐 재확인 핫스팟 · 흡인압 최대 함정 −2
      → 8) 삽입 부위 사정 핫스팟 4(밀폐 드레싱·발적/삼출·피하기종 촉진·고정) · 밀폐 드레싱→삽입 부위 드래그 · 넓은 반창고→드레싱 가장자리 드래그(3면 고정) · 접착제 알레르기 분기(저자극·비접착 드레싱) · 임의 clamp 함정 −2
      → 9) 응급 상황 대비 — 흉관 이탈 분기(바셀린 거즈 3면 밀폐·바셀린 거즈→삽입구 드래그) · 정상 경로: 응급 유무·보고 체계 핫스팟 + 바셀린 거즈→삽입구 · 생리식염수 컵→튜브 끝 · 새 배액병→예비 자리 드래그 · clamp 함정 −2
      → 10) 체위 정리·교육·고정/위치 점검 핫스팟 · 오염 물품·사용한 장갑→의료폐기물통 드래그 · 일반 쓰레기통 함정 −2 · 통증·기침 거부 분기(통증 사정·진통제 확인·절개부 지지) · 마무리 손위생 6단계 문지름
      → 11) 간호기록지(주호소 c.c·흉관/삽입 부위·배액병·수봉실 파동/공기 누출·배액량/성상/누적·흡인압·삽입 부위/피하기종·V/S·SpO₂·응급 대응·보고 여부·대상자 반응·scrollTop 보존) → 성적표(다시 연습하기·확인·나가기)
   ─ 모든 선택자 .ct-root 하위 스코프 격리 · html[data-ctsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  var VERSION = '2.62.0';
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var HEIGHT_MIN = 0, HEIGHT_MAX = 60, HEIGHT_LO = 20, HEIGHT_HI = 40;   /* 배액병 높이: 가슴 높이(0)에서 아래로 몇 cm — 정답 20~40 cm 아래 */
  var DRAIN_MIN = 0, DRAIN_MAX = 400, DRAIN_TOL = 5;                      /* 배액실 눈금 슬라이더 0~400 mL (오차 ±5) */
  var PRES_MIN = -60, PRES_MAX = 0, PRES_TARGET = -20, PRES_TOL = 2.5;   /* 흡인압 슬라이더 −60~0 cmH₂O (처방 −20) */
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'check', tag: '손위생·대상자 확인·설명·호흡/통증·SpO₂·V/S 사정' },
    { id: 'protect', tag: '프라이버시·반좌위·청진·SpO₂·청결 장갑' },
    { id: 'system', tag: '배액 시스템 위치·높이·연결 점검' },
    { id: 'seal', tag: '수봉실(Water seal) 수위·호흡성 변동·공기 누출' },
    { id: 'drain', tag: '배액량 눈금·색·양상·배액 급증 보고' },
    { id: 'suction', tag: '흡인압(Suction control) 확인' },
    { id: 'site', tag: '삽입 부위 사정·밀폐 드레싱·고정' },
    { id: 'emerg', tag: '응급 상황 대비·우발 발관/분리 대응' },
    { id: 'finish', tag: '체위·교육·점검·분리배출·마무리 손위생' },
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
  /* OSCE 26번 10케이스 — 사이트 osce-extra-data.js 26번 케이스와 상황 일치
     tube=흉관 종류 · site=삽입 부위 · rate=시간당 배액량(mL/h) · color=성상 · total=누적(mL) · hours=측정 시간
     leak=지속 기포(공기 누출) · emphysema=피하기종 · bleed=선홍색 다량 배액(활동성 출혈) · calc=배액량 계산
     allergy=접착제 알레르기 · peds=소아(보호자 안정·고정) · dislodge=흉관 완전 이탈
     pain=통증·기침 거부 · copd=고령 COPD 저산소(SpO₂ 88%) */
  var CASE_MAP = {
    'chest-postop-lobectomy':   { tube: '우측 흉관 28Fr', site: '우측 5·6늑간', rate: 40, color: '장액혈성', total: 160, hours: 1, vitals: { sbp: 130, dbp: 78, hr: 90, rr: 23, bt: 37.0, spo2: 94 }, pain: true, note: '폐엽절제 후 흉관 — 기침 시 통증: 통증 정도를 사정해 진통제 처방을 확인하고 베개로 절개 부위를 지지하며 기침·심호흡을 돕는다' },
    'chest-trauma-pneumothorax': { tube: '우측 흉관 28Fr', site: '우측 4·5늑간', rate: 60, color: '혈성', total: 240, hours: 1, vitals: { sbp: 120, dbp: 72, hr: 108, rr: 28, bt: 36.8, spo2: 92 }, leak: true, note: '외상성 기흉·흉관 — 호기 시 지속 기포: 공기 누출을 시사하므로 시스템 연결·꺾임을 확인하고 담당에게 보고' },
    'chest-peds-effusion':      { tube: '소아 흉관 20Fr', site: '좌측 6·7늑간', rate: 15, color: '장액성', total: 45, hours: 1, vitals: { sbp: 99, dbp: 61, hr: 114, rr: 25, bt: 37.2, spo2: 94 }, peds: true, note: '학령기 소아 흉막삼출·흉관 — 보호자와 함께 손을 부드럽게 막고 튜브 고정·위치를 확인한 뒤 자세를 안정' },
    'chest-persistent-air-leak':{ tube: '우측 흉관 28Fr', site: '우측 4·5늑간', rate: 35, color: '장액혈성', total: 140, hours: 1, vitals: { sbp: 131, dbp: 78, hr: 96, rr: 25, bt: 37.0, spo2: 93 }, leak: true, emphysema: true, note: '기흉·지속 공기 누출 — 호기 시 지속 기포 + 흉부 피하공기: 피하공기 악화를 공기 누출로 보고하고 시스템 연결·수봉·흉관 위치를 확인해 즉시 보고' },
    'chest-hemothorax-bleed':   { tube: '우측 흉관 28Fr', site: '우측 5·6늑간', rate: 200, color: '선홍색 혈성', total: 300, hours: 1, vitals: { sbp: 100, dbp: 59, hr: 126, rr: 25, bt: 36.5, spo2: 94 }, bleed: true, note: '혈흉·활동성 출혈 — 선홍색 1시간 300mL 이상: 활력징후·수액·수혈 준비를 하며 즉시 의료진을 호출' },
    'chest-tube-disconnection': { tube: '우측 흉관 28Fr', site: '우측 5·6늑간', rate: 50, color: '혈성', total: 150, hours: 1, vitals: { sbp: 121, dbp: 72, hr: 112, rr: 29, bt: 36.8, spo2: 92 }, dislodge: true, note: '흉관 이탈 — 삽입부에서 공기가 드나듦: 즉시 밀폐 드레싱(바셀린 거즈 3면)으로 덮고 담당·응급팀을 호출' },
    'chest-dressing-allergy':   { tube: '우측 흉관 28Fr', site: '우측 5·6늑간', rate: 25, color: '장액혈성', total: 100, hours: 1, vitals: { sbp: 130, dbp: 78, hr: 86, rr: 20, bt: 36.8, spo2: 96 }, allergy: true, note: '흉관 삽입부 접착제 알레르기 — 저자극·비접착 드레싱으로 변경하고 감염과 감별해 보고' },
    'chest-cough-pain-refuse':  { tube: '우측 흉관 28Fr', site: '우측 5·6늑간', rate: 30, color: '장액혈성', total: 120, hours: 1, vitals: { sbp: 135, dbp: 80, hr: 94, rr: 23, bt: 37.0, spo2: 94 }, pain: true, note: '흉관·수술 후 통증으로 기침 거부 — 통증을 사정해 진통제를 적용하고 베개로 상처를 지지한 채 기침·심호흡을 돕는다' },
    'chest-elderly-copd':       { tube: '우측 흉관 24Fr', site: '우측 4·5늑간', rate: 20, color: '장액혈성', total: 90, hours: 1, vitals: { sbp: 141, dbp: 82, hr: 96, rr: 25, bt: 36.9, spo2: 88 }, copd: true, note: '고령 COPD·기흉 흉관 — SpO₂ 88%: 반좌위로 안정시키고 처방된 저유량 산소를 적용하며 흉관 기능·호흡음을 확인해 보고' },
    'chest-drainage-calc':      { tube: '우측 흉관 28Fr', site: '우측 5·6늑간', rate: 110, color: '장액혈성', total: 330, hours: 3, vitals: { sbp: 131, dbp: 78, hr: 86, rr: 20, bt: 36.8, spo2: 96 }, calc: true, note: '흉관 배액 3시간 동안 330mL(장액혈성) — 시간당 110mL로 계산하고 추세·색·활력징후를 확인해 선홍색 지속·100mL/h 이상이면 보고' }
  };
  var PRACTICE_CASE = { tube: '우측 흉관 28Fr', site: '우측 5·6늑간', rate: 30, color: '장액혈성', total: 120, hours: 1, vitals: { sbp: 124, dbp: 78, hr: 84, rr: 20, bt: 36.8, spo2: 96 }, note: '연습 — 흉부외과 52세 남성 한OO 님, 우측 흉관 삽입 후 3챔버 수봉식 배액병으로 배액 중 · 배액병은 침대 아래 · 처방 흡인압 −20cmH₂O' };
  var PREP_REQ = ['3챔버 밀폐 배액병', 'Kelly 겸자 2개(팁 고무 패드)', '바셀린 거즈', '멸균 거즈', '넓은 반창고·고정 테이프', '청결 장갑', '멸균 장갑', '멸균 생리식염수', '청진기', 'SpO₂ 모니터', '의료폐기물통', '손소독제', '간호기록지', '벽 흡인 조절기(연결관)', '소독솜·클로르헥시딘'];
  var PREP_SHORT = ['흉관 배액병', 'Kelly 겸자 2개', '바셀린 거즈', '멸균 거즈', '반창고·테이프', '청결 장갑', '멸균 장갑', '멸균 생리식염수', '청진기', 'SpO₂ 모니터', '의료폐기물통', '손소독제', '간호기록지', '벽 흡인 조절기', '소독솜·클로르헥시딘'];
  var PREP_TRAP_SHORT = ['수돗물 배액병', '고무 패드 없는 겸자', '개봉 방치 거즈'];
  var PREP_TRAPS = [
    ['배액병에 수돗물', '수봉실(Water seal)에는 반드시 멸균 증류수를 채웁니다 — 수돗물은 오염·감염 위험이 있습니다 (−2)'],
    ['날카로운 겸자 팁(고무 패드 없음)', '배액관을 잠글 때는 팁에 고무 패드가 있는 Kelly 겸자를 씁니다 — 맨 금속 팁은 배액관을 손상시킵니다 (−2)'],
    ['비멸균·개봉 방치 거즈', '개봉 후 방치되었거나 비멸균인 거즈는 감염 위험이 있습니다 — 포장·유효기간을 확인한 멸균 거즈를 사용합니다 (−2)']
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
    ['symptom', '호흡곤란·흉통 사정', '발열·어지럼 등 증상', '🫁'],
    ['vitals', 'SpO₂·V/S 측정', '혈압·맥박·호흡·체온', '🩺'],
    ['rx', '흉관·배액병 확인', '종류·삽입부위·흡인압', '📋']
  ];
  /* 고령 COPD·저산소(SpO₂ 88%) — STEP 2 분기 : [key, 제목, 판정, 전문] */
  var COPD_OPTS = [
    ['copdok', '반좌위·저유량 산소·흉관 기능 확인·보고', '정답 — 반좌위·저유량 산소·보고', '반좌위로 안정시키고 처방된 저유량 산소(1~2L/min)를 적용하며 흉관 기능·호흡음을 확인해 담당에게 보고한다'],
    ['higho2', '고농도 산소를 준다', '함정 −2 (COPD CO₂ 저류 위험)', '고농도 산소를 준다'],
    ['clamp', '흉관을 clamp한다', '함정 −2 (긴장성 기흉 위험)', '흉관을 clamp한다'],
    ['flat', '앙와위로 눕힌다', '함정 −2 (호흡곤란 악화)', '앙와위로 눕힌다']
  ];
  /* 소아·흉관 만지기 — STEP 3 분기 */
  var PEDS_OPTS = [
    ['soothe', '보호자와 손 막기·고정 확인·자세 안정', '정답 — 보호자와 손 막기·안정', '보호자와 함께 아이 손을 부드럽게 막고 흉관 고정·위치를 확인한 뒤 자세를 안정시킨다'],
    ['ignore', '아이를 그냥 두고 본다', '함정 −2 (관 이탈 위험)', '아이를 그냥 두고 본다'],
    ['hand', '튜브를 아이 손에 맡긴다', '함정 −2 (이탈·손상 위험)', '튜브를 아이 손에 맡긴다'],
    ['press', '억지로 세게 누른다', '함정 −2 (통증·손상 위험)', '억지로 세게 누른다']
  ];
  /* 배액병 위치·높이 함정 — STEP 4 */
  var SYS_TRAPS = [
    ['up', '배액병을 가슴 위로 올리기', '함정 −2 (역류·기흉)', '🚫'],
    ['shake', '배액병 흔들기', '함정 −2 (역류·통증)', '🚫'],
    ['lie', '배액병 눕히기', '함정 −2 (수봉실 밀폐·기포 판정 불가)', '🚫']
  ];
  /* 지속 기포(공기 누출) — STEP 5 분기 */
  var LEAK_OPTS = [
    ['report', '연결·꺾임·흉관 위치 확인 후 즉시 보고', '정답 — 시스템 연결·꺾임·흉관 위치 확인·즉시 보고', '지속 기포는 공기 누출을 시사하므로 배액 시스템 연결·꺾임·흉관 위치를 확인하고 담당에게 즉시 보고한다'],
    ['normal', '정상이므로 기록하지 않는다', '함정 −2 (지속 기포는 이상 소견)', '정상이므로 아무 기록도 하지 않는다'],
    ['clamp', '배액관을 clamp하여 기포를 멈춘다', '함정 −2 (긴장성 기흉·심정지 위험)', '배액관을 clamp하여 기포를 멈춘다'],
    ['full', '물을 더 부어 넘치게 한다', '함정 −2 (밀폐 시스템 오염·기포 판정 불가)', '물을 더 부어 넘치게 한다']
  ];
  /* 배액 색·양상 — STEP 6 [key, 제목, 설명, 아이콘] */
  var COLOR_OPTS = [
    ['blood', '혈성·선홍색', '출혈성 — 활동성 출혈 기준 확인', '🩸'],
    ['serosang', '장액혈성', '혈액+장액 혼합 — 수술 후 흔한 양상', '💧'],
    ['serous', '장액성', '맑은 장액 — 치유·삼출 과정', '💦'],
    ['purulent', '혼탁·농성', '혼탁·농성 — 감염(농흉) 의심·보고', '🟡']
  ];
  /* 활동성 출혈(선홍색 다량 배액) — STEP 6 분기 */
  var BLEED_OPTS = [
    ['report', '기록·V/S 확인·즉시 보고·수액/수혈 준비', '정답 — 기록·V/S 확인·즉시 보고', '배액량·색을 기록하고 활력징후를 확인한 뒤 즉시 담당 의료진에게 보고하며 수액·수혈 준비를 한다'],
    ['normal', '정상이라며 기록하지 않는다', '함정 −2 (활동성 출혈 간과)', '정상 회복 과정이라며 기록하지 않는다'],
    ['empty', '배액통을 비워 더 빠르게 빼낸다', '함정 −2 (출혈 악화·밀폐 깨짐)', '배액통을 비워 더 빠르게 빼낸다'],
    ['clamp', '배액관을 잠근다', '함정 −2 (혈흉·긴장성 기흉 악화)', '배액관을 잠근다']
  ];
  /* 배액량 계산(3시간 330mL) — STEP 6 분기 */
  var CALC_OPTS = [
    ['110', '시간당 110mL — 추세·색·V/S 확인·보고 기준', '정답 — 330 ÷ 3 = 110mL/h', '시간당 110mL — 추세·색·활력징후를 확인하고 선홍색 지속·100mL/h 이상이면 보고한다'],
    ['330', '3시간 값을 그대로 보고한다 (330mL/h)', '함정 −2 (시간당으로 계산해야 함)', '3시간 값을 그대로 보고한다'],
    ['none', '배액량은 계산하지 않는다', '함정 −2 (시간당 계산·추세 평가 필요)', '배액량은 계산하지 않는다'],
    ['ok', '정상이라며 기록하지 않는다', '함정 −2 (색·추세·V/S 확인 필요)', '정상이라며 기록하지 않는다']
  ];
  /* 밀폐 드레싱·고정 — STEP 8 */
  var SITE_HOTS = [
    ['dressing', '밀폐 드레싱 확인', '건조·밀폐 유지 확인', '🩹'],
    ['inflamed', '발적·삼출 확인', '공기 누출(거품) 여부', '🔴'],
    ['subq', '피하기종 촉진', '뽀드득거림 확인', '🫧'],
    ['fix', '흉관 고정 확인', '봉합사·테이프·당김', '🧵']
  ];
  /* 접착제 알레르기 — STEP 8 분기 */
  var ALLERGY_OPTS = [
    ['hypo', '저자극·비접착 드레싱 변경·보고', '정답 — 저자극·비접착 변경·감별·보고', '알레르기를 의심해 저자극·비접착(실리콘) 드레싱으로 변경하고 감염과 감별해 담당에게 보고한다'],
    ['wider', '같은 드레싱을 더 넓게 붙인다', '함정 −2 (알레르기 악화)', '같은 드레싱을 더 넓게 붙인다'],
    ['alcohol', '발진 부위를 알코올로 문지른다', '함정 −2 (자극 심해짐)', '발진 부위를 알코올로 문지른다'],
    ['air', '드레싱을 떼고 공기 중에 둔다', '함정 −2 (감염 위험)', '드레싱을 떼고 공기 중에 둔다']
  ];
  /* 흉관 완전 이탈 — STEP 9 분기 */
  var DISLODGE_OPTS = [
    ['seal', '바셀린 거즈 3면 밀폐·담당·응급팀 호출', '정답 — 3면 밀폐·즉시 보고', '즉시 바셀린 거즈로 삽입구를 3면 밀폐(테이프 3면 고정)하고 담당·응급팀을 호출한다'],
    ['leave', '개방부를 그대로 둔다', '함정 −2 (긴장성 기흉 위험)', '개방부를 그대로 둔다'],
    ['reinsert', '빠진 흉관을 다시 밀어 넣는다', '함정 −2 (감염·폐 손상 위험)', '빠진 흉관을 다시 밀어 넣는다'],
    ['walk', '환자를 앉혀 걷게 한다', '함정 −2 (저산소·쇼크 위험)', '환자를 앉혀 걷게 한다']
  ];
  /* 통증·기침 거부 — STEP 10 분기 */
  var COUGH_OPTS = [
    ['splint', '통증 사정·진통제 확인·베개로 절개부 지지', '정답 — 통증 사정·진통제 확인·절개부 지지', '통증 정도를 사정하고 진통제 처방을 확인한 뒤 베개로 절개 부위를 지지하며 기침·심호흡을 돕는다'],
    ['hold', '기침을 참으라고 한다', '함정 −2 (무기폐·폐렴 위험)', '기침을 참으라고 한다'],
    ['clamp', '배액관을 잠근다', '함정 −2 (긴장성 기흉 위험)', '배액관을 잠근다'],
    ['force', '진통제 없이 억지로 시킨다', '함정 −2 (통증·거부 심화)', '진통제 없이 억지로 시킨다']
  ];
  var RECORD_RESPS_UI = [
    '배액병을 가슴 아래에 두고 관을 당기거나 배액통을 스스로 만지지 않도록 교육함',
    '기침·심호흡을 격려하고 배액 증가·호흡곤란 시 즉시 알리도록 교육함',
    '흉관 관리 중 통증·출혈·이상 반응 없음 — 체위 편안하게 정리함',
    '삽입 부위 밀폐 드레싱 유지·고정 양호 — 피하기종 없음'
  ];
  var COLOR_LABEL = { blood: '혈성·선홍색', serosang: '장액혈성', serous: '장액성', purulent: '혼탁·농성' };

  /* ── v2.62.0 직접 조작형 좌표(POS) ──────────────────────────────────────
     화면 좌표는 모두 무대(990×605) 기준 0~1 비율. 카드(.ct-icard)가 왼쪽 30%를 차지하므로
     모든 부유 요소(핫스팟·드래그 아이템)는 x ≥ 0.37에 둔다.
     핫스팟/아이템 박스는 가로 0.10·세로 0.164 비율이므로 중심 간격 ≥ 0.14(가로)·0.18(세로). */
  var POS = {
    /* 2/11 check — ct_supplies */
    askOpen: { x: 0.42, y: 0.085 }, askClosed: { x: 0.56, y: 0.085 },
    ckExplain: { x: 0.70, y: 0.085 }, ckSymptom: { x: 0.84, y: 0.085 },
    ckVitals: { x: 0.70, y: 0.30 }, ckRx: { x: 0.84, y: 0.30 },
    bandItem: { x: 0.42, y: 0.30 }, rxZone: { x: 0.866, y: 0.667, rx: 0.09, ry: 0.21 },   /* v2.62.0 — 우측 실제 처방지 클립보드(77.6~95.6% × 45.7~87.7%) 위로 */
    evA: { x: 0.44, y: 0.64 }, evB: { x: 0.62, y: 0.64 }, evC: { x: 0.44, y: 0.86 }, evD: { x: 0.62, y: 0.86 },
    /* 3/11 protect — ct_system */
    posHot: { x: 0.42, y: 0.085 },
    curtainItem: { x: 0.90, y: 0.30 }, curtainZone: { x: 0.62, y: 0.34, rx: 0.08, ry: 0.10 },
    stethItem: { x: 0.90, y: 0.50 }, stethZone: { x: 0.52, y: 0.52, rx: 0.08, ry: 0.09 },
    spo2Item: { x: 0.90, y: 0.66 }, spo2Zone: { x: 0.44, y: 0.70, rx: 0.08, ry: 0.09 },
    gloveItem: { x: 0.90, y: 0.84 }, gloveZone: { x: 0.62, y: 0.78, rx: 0.08, ry: 0.09 },
    /* 4/11 system — ct_system */
    sysSeal: { x: 0.42, y: 0.085 }, sysKink: { x: 0.56, y: 0.085 }, sysSteady: { x: 0.70, y: 0.085 },
    sysUp: { x: 0.84, y: 0.085 }, sysShake: { x: 0.42, y: 0.30 }, sysLie: { x: 0.56, y: 0.30 },
    /* 5/11 seal — ct_system */
    sealLevel: { x: 0.42, y: 0.085 }, sealTidal: { x: 0.56, y: 0.085 }, sealBubble: { x: 0.70, y: 0.085 },
    sealClampT: { x: 0.84, y: 0.085 }, sealOver: { x: 0.42, y: 0.30 },
    distItem: { x: 0.90, y: 0.30 }, tapItem: { x: 0.90, y: 0.50 },
    sealZone: { x: 0.60, y: 0.80, rx: 0.085, ry: 0.10 },
    /* 6/11 drain — ct_system */
    colBlood: { x: 0.42, y: 0.085 }, colSerosang: { x: 0.56, y: 0.085 }, colSerous: { x: 0.70, y: 0.085 }, colPurulent: { x: 0.84, y: 0.085 },
    drainCompare: { x: 0.42, y: 0.30 }, drainRate: { x: 0.56, y: 0.30 }, drainRead: { x: 0.70, y: 0.30 }, drainEmptyT: { x: 0.84, y: 0.30 },
    /* 7/11 suction — ct_system */
    sucOrder: { x: 0.42, y: 0.085 }, sucBubble: { x: 0.56, y: 0.085 }, sucSeal: { x: 0.70, y: 0.085 }, sucOver: { x: 0.84, y: 0.085 },
    /* 8/11 site — ct_dressing */
    siDressing: { x: 0.42, y: 0.085 }, siInflamed: { x: 0.56, y: 0.085 }, siSubq: { x: 0.70, y: 0.085 }, siFix: { x: 0.84, y: 0.085 },
    siClampT: { x: 0.42, y: 0.30 },
    siteZone: { x: 0.50, y: 0.50, rx: 0.065, ry: 0.085 },
    tapeZone: { x: 0.64, y: 0.62, rx: 0.06, ry: 0.07 },
    occlItem: { x: 0.90, y: 0.32 }, tapeItem: { x: 0.90, y: 0.32 },
    /* 9/11 emerg — ct_emergency */
    emCheck: { x: 0.42, y: 0.085 }, emReport: { x: 0.56, y: 0.085 }, emClampT: { x: 0.70, y: 0.085 },
    vaselineItem: { x: 0.44, y: 0.30 }, salineItem: { x: 0.62, y: 0.30 }, bottleItem: { x: 0.80, y: 0.30 },
    insZone: { x: 0.38, y: 0.46, rx: 0.06, ry: 0.08 },
    tubeEndZone: { x: 0.79, y: 0.52, rx: 0.075, ry: 0.10 },
    bottleZone: { x: 0.79, y: 0.84, rx: 0.07, ry: 0.08 },
    /* 10/11 finish — ct_supplies */
    fiPosition: { x: 0.42, y: 0.085 }, fiEdu: { x: 0.56, y: 0.085 }, fiCheck: { x: 0.70, y: 0.085 }, trashTrap: { x: 0.84, y: 0.085 },
    wasteOldItem: { x: 0.90, y: 0.42 }, wasteGloveItem: { x: 0.90, y: 0.64 },
    finWasteZone: { x: 0.62, y: 0.64, rx: 0.06, ry: 0.085 }
  };

  /* ── SVG 아이콘 (48×48, 통일 외곽선) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'chestbottle': return '<svg viewBox="0 0 48 48"><rect x="7" y="11" width="34" height="30" rx="4" ' + f('#eaf6ff') + o + '/><path d="M18 11 V41 M30 11 V41" stroke="' + OUT + '" stroke-width="2"/><path d="M10 27 C13 23 16 31 18 27" fill="none" stroke="#5ea8e8" stroke-width="2"/><path d="M22 30 h6 M22 35 h6" stroke="#7fa3c2" stroke-width="1.8"/><circle cx="34" cy="22" r="2.4" ' + f('#bfe0f6') + ' stroke="#5ea8e8" stroke-width="1.6"/><path d="M12 11 V6 h8" fill="none" ' + o + '/></svg>';
      case 'clamp': return '<svg viewBox="0 0 48 48"><path d="M13 8 L24 30 M35 8 L24 30" fill="none" ' + o + '/><circle cx="12" cy="8" r="4.4" ' + f('#ffffff') + o + '/><circle cx="36" cy="8" r="4.4" ' + f('#ffffff') + o + '/><path d="M20 30 L18 40 M28 30 L30 40" fill="none" ' + o + '/><path d="M18 40 h4 M26 40 h4" stroke="#128f84" stroke-width="3.4" stroke-linecap="round"/></svg>';
      case 'clampbare': return '<svg viewBox="0 0 48 48"><path d="M13 8 L24 30 M35 8 L24 30" fill="none" ' + o + '/><circle cx="12" cy="8" r="4.4" ' + f('#ffffff') + o + '/><circle cx="36" cy="8" r="4.4" ' + f('#ffffff') + o + '/><path d="M20 30 L17 41 M28 30 L31 41" fill="none" stroke="#8c2a3c" stroke-width="2.8" stroke-linecap="round"/><path d="M8 9 L40 41" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'vaseline': return '<svg viewBox="0 0 48 48"><rect x="10" y="13" width="28" height="22" rx="4" ' + f('#fbf0c9') + o + '/><path d="M15 20 h18 M15 26 h18" stroke="#c9a93e" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 3"/><path d="M19 13 V10 h10 v3" fill="none" ' + o + '/></svg>';
      case 'tape': return '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="15" ' + f('#f7e9d3') + o + '/><circle cx="24" cy="24" r="6.6" ' + f('#ffffff') + o + '/><path d="M37 30 L44 36" stroke="' + OUT + '" stroke-width="4" stroke-linecap="round"/></svg>';
      case 'gauze': return '<svg viewBox="0 0 48 48"><path d="M10 15 L34 10 L40 32 L16 38 Z" ' + f('#ffffff') + o + '/><path d="M15 22 L35 18 M17 29 L37 25" stroke="#9fc1de" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="3 3"/></svg>';
      case 'opengauze': return '<svg viewBox="0 0 48 48"><path d="M10 15 L34 10 L40 32 L16 38 Z" ' + f('#ffe9ee') + o + '/><path d="M15 22 L35 18 M17 29 L37 25" stroke="#c58a99" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="3 3"/><path d="M8 9 L40 41" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'oldgauze': return '<svg viewBox="0 0 48 48"><path d="M10 15 L34 10 L40 32 L16 38 Z" ' + f('#e8d2ae') + o + '/><path d="M15 22 L35 18 M17 29 L37 25" stroke="#a78454" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="3 3"/></svg>';
      case 'gloves': return '<svg viewBox="0 0 48 48"><path d="M14 30 V17 a3 3 0 0 1 6 0 v5 V13 a3 3 0 0 1 6 0 v9 V12 a3 3 0 0 1 6 0 v12 V19 a3 3 0 0 1 6 0 v11 c0 8 -5 12 -12 12 h-2 c-6 0 -10 -4 -10 -12 z" ' + f('#bfe0f6') + o + '/><path d="M12 30 c-4 -2 -5 -6 -3 -9 l3 -2" fill="none" ' + o + '/></svg>';
      case 'sgloves': return '<svg viewBox="0 0 48 48"><path d="M13 31 V17 a3 3 0 0 1 6 0 v5 V12 a3 3 0 0 1 6 0 v9 V11 a3 3 0 0 1 6 0 v12 V18 a3 3 0 0 1 6 0 v12 c0 9 -5 13 -12 13 h-2 c-6 0 -10 -4 -10 -12 z" ' + f('#9fd0f5') + o + '/><path d="M11 31 c-4 -2 -5 -6 -3 -9 l3 -2" fill="none" ' + o + '/><path d="M19 37 h10" stroke="#3d7fb0" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'saline': return '<svg viewBox="0 0 48 48"><rect x="15" y="16" width="14" height="26" rx="5" ' + f('#eaf6ff') + o + '/><rect x="19" y="7" width="6" height="9" rx="2" ' + f('#ffffff') + o + '/><rect x="18" y="23" width="8" height="9" rx="2" ' + f('#d6ecfb') + o + '/><circle cx="37" cy="30" r="5" ' + f('#ffffff') + o + '/><path d="M36 34 c-2 3 -2 5 0 6 c2 -1 2 -3 0 -6 z" ' + f('#9fd0f5') + ' stroke="#5ea8e8" stroke-width="1.4"/></svg>';
      case 'distwater': return '<svg viewBox="0 0 48 48"><rect x="14" y="14" width="20" height="28" rx="5" ' + f('#eaf6ff') + o + '/><rect x="19" y="6" width="10" height="8" rx="2" ' + f('#ffffff') + o + '/><rect x="18" y="22" width="12" height="12" rx="2" ' + f('#d6ecfb') + o + '/><text x="24" y="31.5" text-anchor="middle" font-size="8" font-weight="800" fill="#1f5f9e">DW</text></svg>';
      case 'steth': return '<svg viewBox="0 0 48 48"><path d="M14 6 v14 c0 8 5 12 10 12 s10 -4 10 -12 V6" fill="none" ' + o + '/><path d="M24 32 v6 c0 4 3 6 7 6 c5 0 8 -4 8 -9" fill="none" ' + o + '/><circle cx="39" cy="31" r="4.4" ' + f('#cfe9fb') + o + '/><circle cx="14" cy="6" r="2.6" ' + f('#ffffff') + o + '/><circle cx="34" cy="6" r="2.6" ' + f('#ffffff') + o + '/></svg>';
      case 'spo2': return '<svg viewBox="0 0 48 48"><rect x="8" y="10" width="32" height="22" rx="5" ' + f('#eef5fb') + o + '/><path d="M13 22 h6 l3 -6 l4 11 l3 -5 h6" fill="none" stroke="#d8435f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 32 v4 c0 3 3 5 6 5" fill="none" ' + o + '/><rect x="30" y="38" width="10" height="6" rx="2.6" ' + f('#cfe9fb') + o + '/></svg>';
      case 'suction': return '<svg viewBox="0 0 48 48"><rect x="11" y="8" width="26" height="32" rx="5" ' + f('#eef5fb') + o + '/><circle cx="24" cy="21" r="8" ' + f('#ffffff') + o + '/><path d="M24 21 L29 16" stroke="' + OUT + '" stroke-width="2.2" stroke-linecap="round"/><path d="M17 34 h14" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/><path d="M24 8 V4" stroke="' + OUT + '" stroke-width="3" stroke-linecap="round"/></svg>';
      case 'tapbottle': return '<svg viewBox="0 0 48 48"><rect x="14" y="14" width="20" height="28" rx="5" ' + f('#e3f4fb') + o + '/><rect x="19" y="6" width="10" height="8" rx="2" ' + f('#ffffff') + o + '/><path d="M22 24 c-2 3 -2 5 0 6 c2 -1 2 -3 0 -6 z" ' + f('#9fd0f5') + ' stroke="#5ea8e8" stroke-width="1.4"/><path d="M8 9 L40 41" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'salinecup': return '<svg viewBox="0 0 48 48"><path d="M11 20 h26 l-3 20 h-20 z" ' + f('#eef8ff') + o + '/><path d="M13 27 h22" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round"/><path d="M30 6 C34 10 34 14 30 18" fill="none" stroke="' + OUT + '" stroke-width="3.4" stroke-linecap="round"/><circle cx="20" cy="33" r="2" ' + f('#bfe0f6') + ' stroke="#5ea8e8" stroke-width="1.4"/><circle cx="27" cy="36" r="1.6" ' + f('#bfe0f6') + ' stroke="#5ea8e8" stroke-width="1.4"/></svg>';
      case 'band': return '<svg viewBox="0 0 48 48"><rect x="5" y="17" width="38" height="14" rx="4" ' + f('#e8f6ff') + o + '/><rect x="14" y="21" width="20" height="6" rx="2" ' + f('#cfe5f8') + o + '/><path d="M18 24 h12" stroke="#5ea8e8" stroke-width="2" stroke-linecap="round"/><circle cx="37" cy="24" r="2" fill="#5ea8e8"/></svg>';
      case 'curtain': return '<svg viewBox="0 0 48 48"><path d="M7 8 h34" stroke="' + OUT + '" stroke-width="3.2" stroke-linecap="round"/><path d="M10 8 C12 22 8 34 14 42 L20 42 C18 32 20 20 18 8 Z" ' + f('#bfe0f6') + o + '/><path d="M24 8 C26 22 22 34 28 42 L34 42 C32 32 34 20 32 8 Z" ' + f('#9fc8e8') + o + '/><path d="M38 8 C40 18 38 26 42 34" fill="none" ' + o + '/></svg>';
      case 'biowaste': return '<svg viewBox="0 0 48 48"><rect x="12" y="14" width="24" height="28" rx="4" ' + f('#ffe1e5') + o + '/><rect x="9" y="9" width="30" height="7" rx="2.5" ' + f('#f7c9d3') + o + '/><path d="M19 23 L29 33 M29 23 L19 33" stroke="#d8435f" stroke-width="2.8" stroke-linecap="round"/></svg>';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="17" y="18" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="23" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 18 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'swab': return '<svg viewBox="0 0 48 48"><path d="M12 36 L30 12" stroke="' + OUT + '" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="10" r="5" ' + f('#ffffff') + o + '/><path d="M20 40 L38 16" stroke="' + OUT + '" stroke-width="3" stroke-linecap="round"/><circle cx="40" cy="14" r="5" ' + f('#ffffff') + o + '/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    var n = String(name || '');
    if (/개봉|비멸균|방치/.test(n)) return 'opengauze';
    if (/수돗물/.test(n)) return 'tapbottle';
    if (/고무 패드 없음|날카로운 겸자/.test(n)) return 'clampbare';
    if (/3챔버|배액병/.test(n)) return 'chestbottle';
    if (/Kelly|겸자/.test(n)) return 'clamp';
    if (/바셀린/.test(n)) return 'vaseline';
    if (/제자리 고정|넓은 반창고|테이프/.test(n)) return 'tape';
    if (/거즈/.test(n)) return 'gauze';
    if (/멸균 장갑/.test(n)) return 'sgloves';
    if (/청결 장갑/.test(n)) return 'gloves';
    if (/생리식염수/.test(n)) return 'saline';
    if (/청진기/.test(n)) return 'steth';
    if (/SpO₂|모니터/.test(n)) return 'spo2';
    if (/폐기물통/.test(n)) return 'biowaste';
    if (/손소독/.test(n)) return 'gelbottle';
    if (/기록지/.test(n)) return 'record';
    if (/흡인 조절기|흡인기/.test(n)) return 'suction';
    if (/소독솜|클로르헥시딘|솜/.test(n)) return 'swab';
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
    var p = { name: '김OO', sex: '남', age: 52, regNo: '20261225', birth: '1974-05-14', room: '흉부외과 병동', dx: '흉관 삽입 후 배액 관리 — 흉관 배액(Chest tube) 관리', cc: '기침하면 가슴이 아프고 배액통이 신경 쓰여요' };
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
    if (!ord) ord = '흉관 배액(Chest tube) 관리 처방 — 3챔버 수봉식 배액병으로 배액 중; 배액병은 가슴 아래 수직 유지, 수봉실 파동·기포·배액량·성상·흡인압(−20cmH₂O)·삽입 부위를 관찰하고 기록하세요.';
    return ord;
  }
  function hhmmNow() { var d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function fmtCm(v) { return (Math.round(Number(v) * 10) / 10).toFixed(1); }
  function fmtPres(v) { v = Math.round(Number(v) || 0); return (v < 0 ? '−' : '') + Math.abs(v); }
  function tubeLabel() { return '흉관(' + S.tube + ')'; }
  function bottleLabel() { return S.bottle || '3챔버 수봉식 배액병'; }
  function vitalsText() {
    var v = (S && S.vitals) || { sbp: 124, dbp: 78, hr: 84, rr: 20, bt: 36.8, spo2: 96 };
    return 'SpO₂ ' + v.spo2 + '% · BP ' + v.sbp + '/' + v.dbp + ' · HR ' + v.hr + ' · RR ' + v.rr + ' · BT ' + Number(v.bt).toFixed(1) + '℃';
  }
  function colorKeyOf(c) {
    c = String(c || '');
    if (/장액혈성/.test(c)) return 'serosang';
    if (/혈성|선홍/.test(c)) return 'blood';
    if (/장액성/.test(c)) return 'serous';
    if (/농|혼탁/.test(c)) return 'purulent';
    return 'serous';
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
  /* v2.62.0 — 직접 조작형 단계 상태 */
  function newCheck() { return { ask: '', askOk: false, wri: false, explain: false, symptom: false, vitals: false, rx: false, ev: '', evOk: false }; }
  function newProtect() { return { position: false, curtain: false, steth: false, spo2: false, glove: false, ev: '', evOk: false }; }
  function newSystem() { return { height: HEIGHT_MIN, heightSet: false, heightOk: false, seal: false, kink: false, steady: false, up: false, shake: false, lie: false }; }
  function newSeal() { return { filled: false, tap: false, level: false, tidal: false, bubble: false, ev: '', evOk: false, clampT: false, over: false }; }
  function newDrain() { return { vol: DRAIN_MIN, volSet: false, volOk: false, color: '', colorOk: false, compare: false, rate: false, ev: '', evOk: false, empty: false }; }
  function newSuction() { return { pres: 0, presSet: false, presOk: false, order: false, bubble: false, seal: false, over: false }; }
  function newSite() { return { dressing: false, inflamed: false, subq: false, fix: false, drag: false, tape: false, ev: '', evOk: false, clampT: false }; }
  function newEmerg() { return { check: false, report: false, vaseline: false, saline: false, bottle: false, ev: '', evOk: false, clampT: false }; }
  function newFinish() { return { position: false, edu: false, check: false, waste: false, tidy: false, trash: false, ev: '', evOk: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }

  /* ── STEP 2 분기: 고령 COPD·저산소 ── */
  function checkEvType() { return (S && S.copd) ? 'copd' : ''; }
  function checkEvOpts() { return checkEvType() === 'copd' ? COPD_OPTS : []; }
  function checkEvGood() { return 'copdok'; }
  function checkEvRevealed() { return !!(S && checkEvType() && S.check.symptom && S.check.vitals); }
  function checkEvTitle() {
    if (checkEvType() === 'copd') return '고령 COPD·SpO₂ 88% — 대상자: “숨이 차고 답답해요…” 처방된 저유량 산소와 흉관 기능 확인이 필요합니다!';
    return '';
  }
  /* ── STEP 3 분기: 소아 ── */
  function pedsActive() { return !!(S && S.peds); }
  function pedsOpts() { return pedsActive() ? PEDS_OPTS : []; }
  function pedsGood() { return 'soothe'; }
  function pedsRevealed() { return !!(S && pedsActive() && S.protect.position); }
  function pedsTitle() { return '소아 — 대상자(보호자 동반): “아이가 관을 만지려고 하고 울며 몸을 움직여요…”'; }
  /* ── STEP 5 분기: 지속 기포(공기 누출) ── */
  function sealEvType() { return (S && S.leak) ? 'leak' : ''; }
  function sealEvOpts() { return sealEvType() === 'leak' ? LEAK_OPTS : []; }
  function sealEvGood() { return 'report'; }
  function sealEvRevealed() { return !!(S && sealEvType() && S.seal.bubble); }
  function sealEvTitle() {
    if (sealEvType() === 'leak') return '기침·움직임 없이 수봉실에 지속 기포(continuous bubbling) — 공기 누출이 의심됩니다' + (S && S.emphysema ? ' · 흉부·목 피하기종 동반!' : '!');
    return '';
  }
  /* ── STEP 6 분기: 활동성 출혈 / 배액량 계산 ── */
  function drainEvType() { if (!S) return ''; if (S.bleed) return 'bleed'; if (S.calc) return 'calc'; return ''; }
  function drainEvOpts() { var t = drainEvType(); return t === 'bleed' ? BLEED_OPTS : (t === 'calc' ? CALC_OPTS : []); }
  function drainEvGood() { return drainEvType() === 'bleed' ? 'report' : '110'; }
  function drainEvRevealed() { return !!(S && drainEvType() && S.drain.rate); }
  function drainEvTitle() {
    if (drainEvType() === 'bleed') return '선홍색 혈성 1시간 ' + S.total + 'mL(≥200mL/h) — 활동성 출혈이 의심됩니다!';
    if (drainEvType() === 'calc') return '3시간 동안 ' + S.total + 'mL(장액혈성) — 시간당 배액량으로 계산해 확인하세요!';
    return '';
  }
  function drainColorCorrect() { return S ? colorKeyOf(S.color) : 'serosang'; }
  /* ── STEP 8 분기: 접착제 알레르기 ── */
  function siteEvType() { return (S && S.allergy) ? 'allergy' : ''; }
  function siteEvOpts() { return siteEvType() === 'allergy' ? ALLERGY_OPTS : []; }
  function siteEvGood() { return 'hypo'; }
  function siteEvRevealed() { return !!(S && siteEvType() && S.wound.inflamed); }
  function siteEvTitle() {
    if (siteEvType() === 'allergy') return '드레싱 주변 발진·물집 — 접착제 알레르기가 의심됩니다!';
    return '';
  }
  /* ── STEP 9 분기: 흉관 완전 이탈 ── */
  function emergEvType() { return (S && S.dislodge) ? 'dislodge' : ''; }
  function emergEvOpts() { return emergEvType() === 'dislodge' ? DISLODGE_OPTS : []; }
  function emergEvGood() { return 'seal'; }
  function emergEvRevealed() { return !!(S && emergEvType()); }
  function emergEvTitle() {
    if (emergEvType() === 'dislodge') return '삽입부에서 흉관이 빠져나와 공기가 드나듭니다 — 흉관 완전 이탈!';
    return '';
  }
  /* ── STEP 10 분기: 통증·기침 거부 ── */
  function finishEvType() { return (S && S.pain) ? 'pain' : ''; }
  function finishEvOpts() { return finishEvType() === 'pain' ? COUGH_OPTS : []; }
  function finishEvGood() { return 'splint'; }
  function finishEvRevealed() { return !!(S && finishEvType() && S.finish.edu); }
  function finishEvTitle() {
    if (finishEvType() === 'pain') return '대상자: “기침하면 너무 아파요… 기침을 못 하겠어요.” 통증으로 기침·심호흡을 거부합니다!';
    return '';
  }
  function recordChecks() {
    var head = '물과 비누로 손위생(6단계)을 시행하고 개방형 질문으로 성함을 물어 입원팔찌·등록번호를 처방지와 대조해 확인했다';
    var c2 = '흉관 관리의 목적·절차를 설명하고 손 들기 수신호를 약속했으며 호흡곤란·흉통·발열과 SpO₂·활력징후를 사정하고 흉관 종류·삽입 부위·처방 흡인압·이전 배액량을 확인했다';
    var c3 = '프라이버시를 보호하고 반좌위(30~45°)로 체위를 조정해 청진으로 호흡음을 확인하고 SpO₂를 측정한 뒤 청결 장갑을 착용했다';
    var c4 = '배액병이 환자 가슴 높이보다 20~40cm 낮은 곳에 수직으로 안정되게 있는지, 연결부 밀폐·꺾임·늘어짐(dependent loop)이 없는지 확인했다';
    var c5 = '수봉실 수위(멸균 증류수 2cm)와 호흡 시 수면 파동(tidaling)·지속 기포 여부를 관찰했다';
    var c6 = '배액실 눈금으로 배액량(mL)을 읽어 시간당 배액량을 확인하고 배액의 색·양상(혈성·장액혈성·장액성·혼탁/농성)과 누적 배액량 추세를 확인했다';
    var c7 = '처방된 흡인압(보통 −20cmH₂O)과 흡인압 조절실의 기포 정도를 확인했다';
    var c8 = '삽입 부위의 발적·삼출·공기 누출·피하기종(촉진)과 고정 상태를 확인하고 밀폐 드레싱·넓은 반창고로 고정했으며 임의로 clamp하지 않았다';
    var c9 = '흉관 이탈·연결 분리·배액병 전도/파손 등 응급 상황에 대비하고, 체위·활동·심호흡/기침 교육·분리배출·마무리 손위생(6단계)을 시행했다';
    return [head, c2, c3, c4, c5, c6, c7, c8, c9];
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '한OO(남/52). 흉부외과 입원 중 “기침하면 가슴이 아프고 배액통이 신경 쓰여요”라고 함. 처방: 흉관 배액(Chest tube) 관리 — 3챔버 수봉식 배액병으로 배액 중; 배액병은 가슴 아래 수직 유지, 수봉실 파동·기포·배액량·성상·흡인압(−20cmH₂O)·삽입 부위를 관찰하고 기록하세요.';
    var pt = parsePatient(rxText, boot);
    var caseId = '';
    try { caseId = String((boot && boot.osceCase && boot.osceCase.id) || '').split('|')[0]; } catch (e) {}
    var emr = (boot && boot.osceCase && boot.osceCase.emr) || null;
    var cs = CASE_MAP[caseId] || PRACTICE_CASE;
    var st = {
      id: 26, name: '26 흉관 배액(Chest tube) 관리', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 900, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }), stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; }),
      patient: pt, rxText: rxText, emr: emr, caseId: caseId, caseNote: cs.note,
      tube: cs.tube, site: cs.site, bottle: '3챔버 수봉식 배액병',
      rate: cs.rate, color: cs.color, total: cs.total, hours: cs.hours || 1,
      vitals: cs.vitals ? Object.assign({}, cs.vitals) : { sbp: 124, dbp: 78, hr: 84, rr: 20, bt: 36.8, spo2: 96 },
      leak: !!cs.leak, bleed: !!cs.bleed, calc: !!cs.calc, allergy: !!cs.allergy, emphysema: !!cs.emphysema, peds: !!cs.peds,
      dislodge: !!cs.dislodge, disconnect: !!cs.disconnect, tipped: !!cs.tipped, pain: !!cs.pain, copd: !!cs.copd,
      times: { start: hhmmNow(), measured: '', reported: '' },
      items: buildItems(), prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false, aborted: '',
      hygList: newHygList(),
      check: newCheck(), protect: newProtect(), system: newSystem(), seal: newSeal(), drain: newDrain(), suction: newSuction(), wound: newSite(), emerg: newEmerg(), finish: newFinish(), record: newRecord(),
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
    var d = document.createElement('div'); d.className = 'ct-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.ct-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (일러스트 — assets/ct/*.webp + assets/iv/cart_scene.webp)
     ═══════════════════════════════════════════════════════════════ */
  function ctimg(href, x, y, w, h, fit) {
    return '<image href="assets/ct/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"' + (fit ? ' preserveAspectRatio="xMidYMid meet"' : ' preserveAspectRatio="none"') + '/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function ctSceneImg(file) {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ctimg(file, 0, 0, 990, 605);
  }
  function svgDefs() { return ''; }
  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }
  function suppliesScene() { return ctSceneImg('ct_supplies.webp'); }
  function systemScene() { return ctSceneImg('ct_system.webp'); }
  function dressingScene() { return ctSceneImg('ct_dressing.webp'); }
  function emergencyScene() { return ctSceneImg('ct_emergency.webp'); }

  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    var HOME_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg>';
    var CHART_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg>';
    return '<div class="ct-root" id="ct-root">' +
      '<header class="ct-top">' +
        '<button type="button" class="ct-home" data-act="ct-home" aria-label="술기 목록으로">' + HOME_IC + '</button>' +
        '<div class="ct-ttl"><small>확장 임상 술기 26 · 흉관 배액(Chest tube) 관리</small><b>흉관 배액(Chest tube) 관리 · 배액병 높이·수봉실·배액량·흡인압·삽입 부위</b></div>' +
        '<div class="ct-hudsp"></div>' +
        '<div class="ct-hudright">' +
          '<button type="button" class="ct-pill" id="ct-hyg-soap" data-act="ct-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="ct-pill" id="ct-hyg-gel" data-act="ct-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="ct-clock">⏱ <span id="ct-elapsed">00:00</span><em>/ 10:00</em></div>' +
          '<div class="ct-score" id="ct-score">100<small>점</small><em id="ct-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="ct-chartbtn" data-act="ct-emr" aria-label="EMR 전자 의무기록 열기">' + CHART_IC + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="ct-stepbar"><b id="ct-steplabel">1/11 물품 준비</b><button type="button" class="ct-rxchip" id="ct-rxchip" aria-label="현재 처방"></button><div class="ct-prog" id="ct-prog"></div></div>' +
      '<div class="ct-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="ct-inst-tx"></p><div class="ct-ctawrap" id="ct-cta"></div></div>' +
      '<div class="ct-body">' +
        '<main class="ct-stage" id="ct-stage">' +
          '<div class="ct-frame" id="ct-frame">' +
            '<svg class="ct-svg" id="ct-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="ct-ov" id="ct-ov"></div>' +
          '</div>' +
          '<div class="ct-toasts" id="ct-toasts"></div>' +
        '</main>' +
        '<aside class="ct-tray" id="ct-tray">' +
          '<div class="ct-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="ct-traytitle">필요한 물품</span></b><small id="ct-traysub">눌러서 선택하거나 무대로 끌어다 놓으세요</small></div>' +
          '<div class="ct-tray-list" id="ct-tray-list"></div>' +
          '<div class="ct-tray-ind" id="ct-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="ct-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--ct-vh', h + 'px');
      M.root.style.setProperty('--ct-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#ct-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#ct-elapsed'), score: host.querySelector('#ct-score'), delta: host.querySelector('#ct-delta'),
      hygSoap: host.querySelector('#ct-hyg-soap'), hygGel: host.querySelector('#ct-hyg-gel'),
      steplabel: host.querySelector('#ct-steplabel'), prog: host.querySelector('#ct-prog'), instTx: host.querySelector('#ct-inst-tx'),
      stage: host.querySelector('#ct-stage'), frame: host.querySelector('#ct-frame'), svg: host.querySelector('#ct-svg'), ov: host.querySelector('#ct-ov'),
      cta: host.querySelector('#ct-cta'), toasts: host.querySelector('#ct-toasts'), tray: host.querySelector('#ct-tray'), trayList: host.querySelector('#ct-tray-list'),
      trayInd: host.querySelector('#ct-tray-ind'), trayTitle: host.querySelector('#ct-traytitle'), traySub: host.querySelector('#ct-traysub'), fx: host.querySelector('#ct-fx'),
      rxchip: host.querySelector('#ct-rxchip')
    };
    if (isFloatingBarEnv()) M.root.classList.add('ct-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '26ct|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__CTSIM_SESSION && window.__CTSIM_SESSION.key === sessionKey && window.__CTSIM_SESSION.S && !window.__CTSIM_SESSION.S.done) {
      S = window.__CTSIM_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(26);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__CTSIM_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    try { ['ct_supplies.webp', 'ct_system.webp', 'ct_dressing.webp', 'ct_emergency.webp'].forEach(function (f) { var im = new Image(); im.src = 'assets/ct/' + f; }); } catch (ePre) {}
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-ctsim', '1');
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
    document.documentElement.removeAttribute('data-ctsim');
    M = null;
    if (!keepSession) { window.__CTSIM_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ ctsimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__CTSIM_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-ctsim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('ct-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    M.root.style.setProperty('--ct-fw', w + 'px');
    M.root.style.setProperty('--ct-fl', fl + 'px');
    M.root.style.setProperty('--ct-ft', ft + 'px');
    M.root.style.setProperty('--ct-fh', h + 'px');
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
    sc.className = 'ct-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="ct-delta"></em>';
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
    var rc = M.refs.rxchip || document.getElementById('ct-rxchip');
    if (rc && S) {
      rc.innerHTML = '처방 · <i class="tp tp-tab">흉관</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
      rc.setAttribute('data-mode', 'ct');
    }
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') {
      var okN = S.items.filter(function (x) { return x.ok; }).length;
      return '처방을 확인하고 필요 물품 ' + okN + '개를 눌러 카트에 담으세요 — 수돗물 배액병, 고무 패드 없는 겸자, 개봉 방치 거즈는 함정 −2!';
    }
    if (step === 'check') {
      var c = S.check;
      if (S.hygList.main.count < 1) return '먼저 손위생을 수행하세요 — 상단 [물과 비누] 또는 [손소독제]를 누르고 파란 원 안을 6단계 문지르기.';
      if (!c.askOk) return '대상자 확인 — 개방형 질문 핫스팟(“성함이 어떻게 되세요?”)을 누르세요. 폐쇄형 질문 −2!';
      if (!c.wri) return '입원팔찌 아이템을 처방 대조 구역(점선)으로 끌어다 놓아 성명·등록번호를 대조하세요.';
      if (!c.explain) return '대상자에게 흉관 관리의 목적·절차를 설명하고 불편하면 손을 드는 수신호를 약속하는 핫스팟을 누르세요.';
      if (!c.symptom) return '호흡곤란·흉통·발열·어지럼 등 주관적 증상을 사정하는 핫스팟을 누르세요.';
      if (!c.vitals) return 'SpO₂·혈압·맥박·호흡수·체온 등 활력징후를 측정해 확인하는 핫스팟을 누르세요.';
      if (!c.rx) return '흉관 종류·삽입 부위·3챔버 배액병·처방 흡인압·이전 배액량을 확인하는 핫스팟을 누르세요.';
      if (checkEvType() && checkEvRevealed() && !c.evOk) return '⚠ ' + esc(checkEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      return '손위생·대상자 확인·설명·호흡/증상·SpO₂·V/S 사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'protect') {
      var p = S.protect;
      if (!p.position) return '[편안한 반좌위·삽입 부위 노출] 핫스팟을 눌러 등받이를 30~45° 올리세요.';
      if (pedsActive() && !p.evOk) return '⚠ ' + esc(pedsTitle()) + ' — 무대의 대응 핫스팟에서 올바르게 대응하세요 (함정 −2!).';
      if (!p.curtain) return '[커튼·스크린] 아이템을 대상자(점선 구역)로 끌어다 프라이버시를 보호하세요.';
      if (!p.steth) return '[청진기] 아이템을 흉부(점선 구역)로 끌어다 호흡음을 청진하세요.';
      if (!p.spo2) return '[SpO₂ 모니터] 아이템을 손가락(점선 구역)으로 끌어다 SpO₂를 측정하세요.';
      if (!p.glove) return '[청결 장갑] 아이템을 간호사 손(점선 구역)으로 끌어다 착용하세요.';
      return '프라이버시·반좌위·청진·SpO₂·청결 장갑 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'system') {
      var sy = S.system;
      if (!sy.heightOk) return sy.heightSet ? '배액병이 아직 가슴 높이보다 충분히 낮지 않습니다 — 슬라이더를 20~40cm 아래로 내리세요 (현재 ' + sy.height + ' cm).' : '카드의 슬라이더를 움직여 배액병을 가슴 높이보다 20~40cm 아래로 낮추세요 (현재 ' + sy.height + ' cm).';
      if (!sy.seal) return '흉관–연결관–배액병 연결부가 단단히 밀폐되어 있는지 확인하는 핫스팟을 누르세요.';
      if (!sy.kink) return '배액관의 꺾임·압박·늘어짐(dependent loop)이 없는지 확인하는 핫스팟을 누르세요.';
      if (!sy.steady) return '배액병이 넘어지지 않게 바닥에 수직·안정되게 둔 것을 확인하는 핫스팟을 누르세요.';
      return '배액병 높이·연결·꺾임·안정 점검 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'seal') {
      var sl = S.seal;
      if (!sl.filled) return '[멸균 증류수] 아이템을 수봉실(점선 구역)로 끌어다 2cm 기준선까지 채우세요 — 수돗물 −2!';
      if (!sl.level) return '수봉실 수위(멸균 증류수 2cm)가 기준선에 있고 밀폐되어 있는지 확인하는 핫스팟을 누르세요.';
      if (!sl.tidal) return '호흡 시 수면의 호흡성 변동(출렁임, tidaling)을 관찰하는 핫스팟을 누르세요.';
      if (!sl.bubble) return '기침·움직임 없이 지속적인 기포(공기 누출)가 있는지 관찰하는 핫스팟을 누르세요.';
      if (sealEvType() && sealEvRevealed() && !sl.evOk) return '⚠ ' + esc(sealEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      return '수봉실 수위·호흡성 변동·공기 누출 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'drain') {
      var dr = S.drain;
      if (!dr.read) return '배액실 액면을 읽는 [눈금 읽기] 핫스팟을 누르세요 (배액실 눈금은 20mL 단위).';
      if (!dr.volOk) return '카드의 슬라이더를 움직여 읽은 배액량(' + S.total + ' mL)에 맞추세요 — 현재 ' + dr.vol + ' mL.';
      if (!dr.colorOk) return dr.color ? '배액 색·양상이 올바르지 않습니다 — ' + esc(S.color) + ' 양상에 맞는 항목을 고르세요 (−2).' : '배액의 색·양상 핫스팟을 고르세요 — ' + esc(S.color) + ' 양상!';
      if (!dr.compare) return '[이전 누적과 비교·추세] 핫스팟을 누르세요.';
      if (!dr.rate) return '[시간당 배액량 확인·보고 기준] 핫스팟을 누르세요.';
      if (drainEvType() && drainEvRevealed() && !dr.evOk) return '⚠ ' + esc(drainEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      return '배액량·색·양상·추세 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'suction') {
      var su = S.suction;
      if (!su.presOk) return '카드의 슬라이더를 움직여 흡인압을 처방(−20cmH₂O)에 맞추세요 — 현재 ' + fmtPres(su.pres) + ' cmH₂O.';
      if (!su.order) return '처방된 흡인압(−20cmH₂O)과 벽 흡인 조절기 설정을 확인하는 핫스팟을 누르세요.';
      if (!su.bubble) return '흡인압 조절실의 기포 정도(과도한 기포·물 넘침 여부)를 확인하는 핫스팟을 누르세요.';
      if (!su.seal) return '배액실·수봉실 수위와 연결관 밀폐를 다시 확인하는 핫스팟을 누르세요.';
      return '흡인압·기포 정도·밀폐 재확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'site') {
      var st2 = S.wound;
      if (!st2.dressing) return '삽입 부위 밀폐 드레싱이 건조·밀폐 유지되는지 확인하는 핫스팟을 누르세요.';
      if (!st2.inflamed) return '발적·삼출·공기 누출(드레싱 주위 거품) 여부를 확인하는 핫스팟을 누르세요.';
      if (siteEvType() && siteEvRevealed() && !st2.evOk) return '⚠ ' + esc(siteEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      if (!st2.subq) return '삽입 부위 주변을 촉진해 피하기종(뽀드득거림) 여부를 확인하는 핫스팟을 누르세요.';
      if (!st2.fix) return '흉관 고정(봉합사·테이프)이 견고하고 관이 당겨지지 않는지 확인하는 핫스팟을 누르세요.';
      if (!st2.drag) return '[' + (S.allergy ? '저자극·비접착(실리콘) 드레싱' : '밀폐 드레싱(바셀린 거즈·멸균 거즈)') + '] 아이템을 삽입 부위(점선 구역)로 끌어다 덮으세요.';
      if (!st2.tape) return '[넓은 반창고·고정 테이프] 아이템을 드레싱 가장자리(점선 구역)로 끌어다 3면 밀폐 고정하세요.';
      return '삽입 부위 사정·밀폐 드레싱·고정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'emerg') {
      var em = S.emerg;
      if (S.dislodge) {
        if (!em.evOk) return '⚠ ' + esc(emergEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
        if (!em.vaseline) return '[바셀린 거즈] 아이템을 삽입구(점선 구역)로 끌어다 3면 밀폐 드레싱하세요.';
        return '흉관 이탈 응급 대응 완료 — [확인 완료 →]를 누르세요.';
      }
      if (!em.check) return '흉관 이탈·연결 분리·배액병 전도/파손 등 응급 상황 유무를 확인하는 핫스팟을 누르세요.';
      if (!em.report) return '이상 발생 시 즉시 담당·응급팀에 보고하는 체계를 확인하는 핫스팟을 누르세요.';
      if (!em.vaseline) return '[바셀린 거즈] 아이템을 삽입구(점선 구역)로 끌어다 흉관 이탈 시 3면 밀폐 드레싱을 준비하세요.';
      if (!em.saline) return '[멸균 생리식염수 컵] 아이템을 분리된 튜브 끝(점선 구역)으로 끌어다 연결 분리 시 2cm 침지를 준비하세요.';
      if (!em.bottle) return '[새 밀폐 배액병] 아이템을 예비 배액병 자리(점선 구역)로 끌어다 전도·파손 시 교체를 준비하세요.';
      return '응급 상황 대비·물품 준비 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'finish') {
      var fi = S.finish;
      if (!fi.position) return '체위를 편안하게 정리하고 배액병이 가슴 아래에 있는지 확인하는 핫스팟을 누르세요.';
      if (!fi.edu) return '배액병 가슴 아래 유지·관 당기지 않기·배액 증가/호흡곤란 시 즉시 알리기·심호흡/기침 격려 교육 핫스팟을 누르세요.';
      if (finishEvType() && finishEvRevealed() && !fi.evOk) return '⚠ ' + esc(finishEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      if (!fi.check) return '고정 상태·연결부·배액병 위치가 안전한지 점검하는 핫스팟을 누르세요.';
      if (!fi.waste) return '[오염 물품] 아이템을 의료폐기물통(점선 구역)으로 끌어다 분리배출하세요 — 일반 쓰레기통 −2!';
      if (!fi.tidy) return '[사용한 장갑] 아이템을 의료폐기물통(점선 구역)으로 끌어다 분리배출하세요.';
      if (S.hygList.fin.count < 1) return '마무리 손위생을 수행하세요 — 카드의 [마무리 손위생 →] (물과 비누 6단계 문지름).';
      return '체위 정리·교육·점검·분리배출·마무리 손위생 완료 — [간호 완료 →]를 누르세요.';
    }
    if (step === 'recordstep') return '간호기록지에 주호소(c.c)·흉관·삽입 부위·배액량/성상·수봉실 파동/공기 누출·흡인압·삽입 부위/피하기종·V/S·SpO₂·보고 여부·대상자 반응을 기록하세요.';
    return '';
  }
  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="ct-cd-in"><span class="ct-cd-ring"><i id="ct-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="ct-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="ct-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('ct-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('ct-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }
  function instRefresh() {
    if (!M || !S || S.complete) return;
    /* curInstruction()에는 <b> 태그가 섞여 있으므로 HTML로 넣는다 */
    M.refs.instTx.innerHTML = curInstruction();
  }

  /* ═══════════════════════════════════════════════════════════════
     v2.62.0 직접 조작 공통 헬퍼 (핫스팟 · 드롭존 · 드래그 아이템 · 슬라이더)
     ═══════════════════════════════════════════════════════════════ */
  function dhot(act, k, x, y, inner, cls, aria) {
    var c2 = (cls || '') + (y > 0.68 ? ' lbl-top' : '');
    return '<button type="button" class="ct-dhot ' + c2 + '" data-act="' + act + '"' + (k ? ' data-k="' + k + '"' : '') + ' style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;"' + (aria ? ' aria-label="' + esc(aria) + '"' : '') + '>' + inner + '</button>';
  }
  function dzone(x, y, rx, ry, label, cls) {
    return '<div class="ct-dzone ' + (cls || '') + '" style="left:' + ((x - rx) * 100).toFixed(2) + '%;top:' + ((y - ry) * 100).toFixed(2) + '%;width:' + (rx * 200).toFixed(2) + '%;height:' + (ry * 200).toFixed(2) + '%;">' + (label ? '<span>' + label + '</span>' : '') + '</div>';
  }
  function ditem(attr, key, x, y, inner, lb, cls) {
    return '<button type="button" class="ct-ditem ' + (cls || '') + '" ' + attr + '="' + esc(key) + '" style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;">' +
      '<span class="di-ic">' + inner + '</span>' + (lb ? '<span class="di-lb">' + esc(lb) + '</span>' : '') + '</button>';
  }
  function inZone(x, y, z) { var dx = (x - z.x) / z.rx, dy = (y - z.y) / z.ry; return dx * dx + dy * dy <= 1.0; }
  function bubInner(icn, title, sub) { return '<span class="ct-bic">' + icn + '</span><span class="ct-blb"><b>' + title + '</b><small>' + sub + '</small></span>'; }
  function placedMark(x, y, kind) { return '<div class="ct-signmark" style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;"><span class="ct-sign-ic">' + ic(kind) + '</span></div>'; }
  function pctBar(prog, need) { return Math.round(clamp((prog || 0) / (need || 1), 0, 1) * 100) + '%'; }
  /* 카드 슬라이더 (높이 cm · 배액량 mL · 흡인압 cmH₂O) */
  function sliderHTML(id, min, max, val, aria) {
    var pct = clamp((val - min) / (max - min), 0, 1) * 100;
    return '<div class="ct-vslider"><div class="ct-vtrack" id="ct-' + id + 'track"><div class="ct-vfill" id="ct-' + id + 'fill" style="width:' + pct.toFixed(1) + '%;"></div>' +
      '<button type="button" class="ct-vknob" id="ct-' + id + 'knob" data-sl="' + id + '" style="left:' + pct.toFixed(1) + '%;" aria-label="' + esc(aria || id) + '"></button></div></div>';
  }

  /* ── 2/11 손위생·대상자 확인·설명·호흡/증상·SpO₂·V/S 사정 ── */
  function overlayCheck() {
    var c = S.check, p = S.patient, h = '';
    var st = (S.hygList.main.count > 0 ? '✓' : '○') + '손위생 ' + (c.askOk ? '✓' : '○') + '개방형 ' + (c.wri ? '✓' : '○') + '팔찌대조 ' + (c.explain ? '✓' : '○') + '설명 ' + (c.symptom ? '✓' : '○') + '증상사정 ' + (c.vitals ? '✓' : '○') + 'SpO₂·V/S ' + (c.rx ? '✓' : '○') + '흉관확인' + (checkEvType() ? ' ' + (c.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="ct-card ct-icard" id="ct-ckcard">' +
      '<div class="t">🩺 손위생 · 대상자 확인 · 설명·호흡/증상·SpO₂·V/S 사정</div>' +
      '<div class="ct-vitsub"><b>' + esc(p.name) + '</b> (' + esc(p.sex) + '/' + esc(p.age) + ' · ' + esc(p.regNo) + ' · ' + esc(p.room) + ') · ' + esc(p.dx) + '</div>' +
      '<div class="ct-vitsub">처방: <b>' + esc(rxSummary()) + '</b></div>' +
      '<div class="ct-vitsub">손위생(6단계) → <b>개방형 질문</b> → <b>입원팔찌↔처방 대조</b> → 설명·수신호 → 호흡곤란·흉통 → SpO₂·V/S → 흉관 확인.</div>' +
      '<div class="ct-vitsub"><b>대상자</b> ' + esc(p.cc) + ' 호소 · ' + esc(S.tube) + ' · ' + esc(S.site) + ' · 배액 ' + esc(S.color) + ' ' + S.rate + ' mL/h</div>';
    if (checkEvType() && checkEvRevealed()) {
      h += '<div class="ct-vitsub ct-warnline"><b>⚠ ' + esc(checkEvTitle()) + '</b></div>';
    }
    h += '<div class="ct-brph' + (checkReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="ct-note">폐쇄형 질문 −2! · 손위생 누락 −2! · 호흡곤란·흉통·발열과 SpO₂·활력징후를 빠뜨리지 마세요. 고령 COPD·SpO₂ 저하 시 반좌위·처방 저유량 산소·흉관 기능 확인 후 보고합니다.</div></div>';
    h += dhot('ct-ask', 'open', POS.askOpen.x, POS.askOpen.y, bubInner(c.ask === 'open' && c.askOk ? '✓' : '💬', '개방형 질문', '“성함이 어떻게 되세요?”'), 'ct-bub' + (c.ask === 'open' && c.askOk ? ' on' : ''), '개방형 질문 — 성함을 확인');
    h += dhot('ct-ask', 'closed', POS.askClosed.x, POS.askClosed.y, bubInner(c.ask === 'closed' ? '✗' : '🚫', '폐쇄형 질문', '“OO님 맞으시죠?” · 함정 −2'), 'ct-bub ct-bub-bad' + (c.ask === 'closed' ? ' bad' : ''), '폐쇄형 질문 — 함정');
    var ckPos = { explain: POS.ckExplain, symptom: POS.ckSymptom, vitals: POS.ckVitals, rx: POS.ckRx };
    CHECK_HOTS.forEach(function (o) {
      var pz = ckPos[o[0]];
      h += dhot('ct-ck', o[0], pz.x, pz.y, bubInner(c[o[0]] ? '✓' : o[3], o[1], o[2]), 'ct-bub' + (c[o[0]] ? ' on' : ''), o[1] + ' — ' + o[2]);
    });
    if (!c.wri) {
      h += dzone(POS.rxZone.x, POS.rxZone.y, POS.rxZone.rx, POS.rxZone.ry, '처방 대조 — 입원팔찌를 끌어다 놓기', 'ct-zone-rx');
      h += ditem('data-drag', 'band', POS.bandItem.x, POS.bandItem.y, ic('band'), '입원팔찌', 'ct-di-band');
    } else {
      h += placedMark(POS.rxZone.x, POS.rxZone.y, 'band');
    }
    if (checkEvType() && checkEvRevealed()) {
      var eo = checkEvOpts(), eg = checkEvGood(), evPos = [POS.evA, POS.evB, POS.evC, POS.evD];
      eo.forEach(function (o, k) {
        var good = o[0] === eg;
        var chosen = c.ev === o[0];
        var cls = 'ct-bub' + (good ? '' : ' ct-bub-bad') + (chosen && c.evOk ? ' on' : '') + (chosen && !c.evOk ? ' bad' : '');
        h += dhot('ct-ev', o[0], evPos[k].x, evPos[k].y, bubInner(good ? (c.evOk ? '✓' : '💡') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
      });
    }
    return h;
  }

  /* ── 3/11 프라이버시(커튼)·반좌위·청진·SpO₂·청결 장갑 ── */
  function overlayProtect() {
    var p = S.protect, h = '';
    var st = (p.position ? '✓' : '○') + '반좌위 ' + (p.curtain ? '✓' : '○') + '프라이버시 ' + (p.steth ? '✓' : '○') + '청진 ' + (p.spo2 ? '✓' : '○') + 'SpO₂ ' + (p.glove ? '✓' : '○') + '청결 장갑' + (pedsActive() ? ' ' + (p.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="ct-card ct-icard" id="ct-prcard"><div class="t">🛏 반좌위 · 프라이버시 · 청진 · SpO₂ · 청결 장갑</div>' +
      '<div class="ct-vitsub">[편안한 반좌위·삽입 부위 노출] 핫스팟 → [커튼·스크린]을 대상자(점선)로 → [청진기]를 흉부로(호흡음) → [SpO₂ 모니터]를 손가락으로 → [청결 장갑]을 손으로.</div>' +
      '<div class="ct-brph' + (protectReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="ct-note">등받이를 30~45° 올린 반좌위로 호흡을 편하게 하고 삽입 부위를 노출합니다 · 청진으로 양측 호흡음을 확인하고 SpO₂를 측정합니다 · 소아는 보호자와 함께 손을 부드럽게 막고 고정·위치를 확인한 뒤 자세를 안정시킵니다.</div></div>';
    h += dhot('ct-pos', 'position', POS.posHot.x, POS.posHot.y, bubInner(p.position ? '✓' : '🛏', '편안한 반좌위', '등받이 30~45° 올림·삽입 부위 노출'), 'ct-bub' + (p.position ? ' on' : ''), '편안한 반좌위로 삽입 부위를 노출');
    if (pedsActive() && pedsRevealed() && !p.evOk) {
      var po = pedsOpts(), pg = pedsGood(), pp = [POS.evA, POS.evB, POS.evC, POS.evD];
      po.forEach(function (o, k) {
        var good = o[0] === pg, chosen = p.ev === o[0];
        var cls = 'ct-bub' + (good ? '' : ' ct-bub-bad') + (chosen && p.evOk ? ' on' : '') + (!good && chosen ? ' bad' : '');
        h += dhot('ct-pev', o[0], pp[k].x, pp[k].y, bubInner(good ? (p.evOk ? '✓' : '💡') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
      });
    }
    if (p.position && (!pedsActive() || p.evOk)) {
      if (!p.curtain) {
        h += dzone(POS.curtainZone.x, POS.curtainZone.y, POS.curtainZone.rx, POS.curtainZone.ry, '커튼·스크린 — 프라이버시 보호', 'ct-zone-curtain');
        h += ditem('data-drag', 'curtain', POS.curtainItem.x, POS.curtainItem.y, ic('curtain'), '커튼·스크린', 'ct-di-curtain');
      } else {
        h += placedMark(POS.curtainZone.x, POS.curtainZone.y, 'curtain');
        if (!p.steth) {
          h += dzone(POS.stethZone.x, POS.stethZone.y, POS.stethZone.rx, POS.stethZone.ry, '청진기 — 흉부에서 호흡음 청진', 'ct-zone-steth');
          h += ditem('data-drag', 'steth', POS.stethItem.x, POS.stethItem.y, ic('steth'), '청진기', 'ct-di-steth');
        } else {
          h += placedMark(POS.stethZone.x, POS.stethZone.y, 'steth');
        }
      }
      if (p.steth) {
        if (!p.spo2) {
          h += dzone(POS.spo2Zone.x, POS.spo2Zone.y, POS.spo2Zone.rx, POS.spo2Zone.ry, 'SpO₂ 모니터 — 손가락에 부착', 'ct-zone-spo2');
          h += ditem('data-drag', 'spo2', POS.spo2Item.x, POS.spo2Item.y, ic('spo2'), 'SpO₂ 모니터', 'ct-di-spo2');
        } else {
          h += placedMark(POS.spo2Zone.x, POS.spo2Zone.y, 'spo2');
        }
      }
      if (p.spo2) {
        if (!p.glove) {
          h += dzone(POS.gloveZone.x, POS.gloveZone.y, POS.gloveZone.rx, POS.gloveZone.ry, '청결 장갑 — 간호사 손', 'ct-zone-hand');
          h += ditem('data-drag', 'cleangloves', POS.gloveItem.x, POS.gloveItem.y, ic('gloves'), '청결 장갑', 'ct-di-cglove');
        } else {
          h += placedMark(POS.gloveZone.x, POS.gloveZone.y, 'gloves');
        }
      }
    }
    return h;
  }

  /* ── 4/11 배액 시스템 위치·높이·연결 점검 ── */
  function overlaySystem() {
    var sy = S.system, h = '';
    var st = (sy.heightOk ? '✓' : '○') + '높이 ' + (sy.seal ? '✓' : '○') + '연결 밀폐 ' + (sy.kink ? '✓' : '○') + '꺾임·늘어짐 ' + (sy.steady ? '✓' : '○') + '바닥 안정';
    h += '<div class="ct-card ct-icard" id="ct-sycard"><div class="t">🧪 배액 시스템 위치·높이·연결 점검</div>' +
      '<div class="ct-wdisp"><small>배액병 높이</small><b id="ct-heightval">' + sy.height + '<em> cm</em></b><span>' + (sy.heightOk ? '가슴 아래 20~40cm ✓' : '가슴 높이(0)에서 아래로 20~40cm') + '</span></div>' +
      sliderHTML('height', HEIGHT_MIN, HEIGHT_MAX, sy.height, '배액병 높이 슬라이더') +
      '<div class="ct-vticks"><span>0 · 가슴 높이</span><span>30</span><span>60 cm 아래</span></div>' +
      '<div class="ct-vitsub">슬라이더로 배액병을 가슴보다 <b>20~40cm 아래</b>로 내리고, 연결부 밀폐·꺾임/늘어짐·바닥 안정을 확인하세요.</div>' +
      '<div class="ct-brph' + (systemReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="ct-note">배액병을 가슴 위로 올리거나(역류·기흉), 흔들거나, 눕히면 −2! · 3챔버 수봉식 배액병은 환자 가슴 높이보다 20~40cm 낮은 곳에 <b>수직·바닥에 안정</b>되게 둡니다 · 흉관–연결관–배액병 연결부가 밀폐되어 있는지, 관이 꺾이거나 침대 위로 늘어지지(dependent loop) 않았는지 확인합니다.</div></div>';
    h += dhot('ct-sys', 'seal', POS.sysSeal.x, POS.sysSeal.y, bubInner(sy.seal ? '✓' : '🔗', '연결부 밀폐', '흉관–연결관–배액병'), 'ct-bub' + (sy.seal ? ' on' : ''), '연결부가 단단히 밀폐되어 있는지 확인');
    h += dhot('ct-sys', 'kink', POS.sysKink.x, POS.sysKink.y, bubInner(sy.kink ? '✓' : '🔎', '꺾임·늘어짐', '압박·dependent loop'), 'ct-bub' + (sy.kink ? ' on' : ''), '배액관의 꺾임·압박·늘어짐이 없는지 확인');
    h += dhot('ct-sys', 'steady', POS.sysSteady.x, POS.sysSteady.y, bubInner(sy.steady ? '✓' : '🧱', '바닥 안정', '수직·넘어지지 않게'), 'ct-bub' + (sy.steady ? ' on' : ''), '배액병이 바닥에 수직·안정되게 있는지 확인');
    h += dhot('ct-sys-trap', 'up', POS.sysUp.x, POS.sysUp.y, bubInner('🚫', '가슴 위로 올리기', '함정 −2 (역류·기흉)'), 'ct-bub ct-bub-bad' + (sy.up ? ' bad' : ''), '배액병을 가슴 위로 올리기 — 함정');
    h += dhot('ct-sys-trap', 'shake', POS.sysShake.x, POS.sysShake.y, bubInner('🚫', '배액병 흔들기', '함정 −2 (역류·통증)'), 'ct-bub ct-bub-bad' + (sy.shake ? ' bad' : ''), '배액병을 흔들기 — 함정');
    h += dhot('ct-sys-trap', 'lie', POS.sysLie.x, POS.sysLie.y, bubInner('🚫', '배액병 눕히기', '함정 −2 (밀폐·기포 판정 불가)'), 'ct-bub ct-bub-bad' + (sy.lie ? ' bad' : ''), '배액병을 눕히기 — 함정');
    return h;
  }

  /* ── 5/11 수봉실(Water seal) 수위·호흡성 변동·공기 누출 ── */
  function overlaySeal() {
    var sl = S.seal, h = '';
    var st = (sl.filled ? '✓' : '○') + '멸균 증류수 ' + (sl.level ? '✓' : '○') + '수위 2cm ' + (sl.tidal ? '✓' : '○') + '호흡성 변동 ' + (sl.bubble ? '✓' : '○') + '기포 관찰' + (sealEvType() ? ' ' + (sl.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="ct-card ct-icard" id="ct-slcard"><div class="t">💧 수봉실(Water seal) 수위·호흡성 변동·공기 누출</div>' +
      '<div class="ct-wdisp"><small>수봉실</small><b id="ct-seal-val">' + (sl.filled ? '2<em> cm</em>' : '—') + '</b><span>' + (sl.filled ? '멸균 증류수 2cm 기준선 ✓' : '멸균 증류수를 2cm 기준선까지') + '</span></div>' +
      '<div class="ct-vitsub">[멸균 증류수]를 수봉실(점선)로 끌어다 채우기 → 수위 2cm 확인 → 호흡 시 수면 파동(tidaling) 관찰 → 지속 기포(공기 누출) 관찰.</div>';
    if (sealEvType() && sealEvRevealed()) {
      h += '<div class="ct-vitsub ct-warnline"><b>⚠ ' + esc(sealEvTitle()) + '</b></div>';
    }
    h += '<div class="ct-brph' + (sealReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="ct-note">수봉실에는 반드시 <b>멸균 증류수</b>를 2cm 기준선까지 채웁니다(수돗물 −2) · 호흡 시 수면이 부드럽게 오르내리면(tidaling) 정상 — 파동이 없으면 관 막힘·꺾임을 확인합니다 · 기침·움직임 없이 지속 기포가 있으면 공기 누출: 연결·꺾임·흉관 위치를 확인하고 보고합니다 · 기포를 멈추려 clamp하거나 물을 더 부으면 −2!</div></div>';
    if (!sl.filled) {
      h += dzone(POS.sealZone.x, POS.sealZone.y, POS.sealZone.rx, POS.sealZone.ry, '수봉실 — 멸균 증류수 2cm 기준선', 'ct-zone-seal');
      h += ditem('data-drag', 'distwater', POS.distItem.x, POS.distItem.y, ic('distwater'), '멸균 증류수', 'ct-di-dist');
      h += ditem('data-drag', 'tapwater', POS.tapItem.x, POS.tapItem.y, ic('tapbottle'), '수돗물 (함정)', 'ct-di-tap');
    } else {
      h += placedMark(POS.sealZone.x, POS.sealZone.y, 'distwater');
      h += dhot('ct-seal', 'level', POS.sealLevel.x, POS.sealLevel.y, bubInner(sl.level ? '✓' : '📏', '수위 2cm 확인', '기준선·밀폐 상태'), 'ct-bub' + (sl.level ? ' on' : ''), '수봉실 수위 2cm와 기준선·밀폐 확인');
      h += dhot('ct-seal', 'tidal', POS.sealTidal.x, POS.sealTidal.y, bubInner(sl.tidal ? '✓' : '🌊', '호흡성 변동(tidaling)', '호흡에 따라 출렁임'), 'ct-bub' + (sl.tidal ? ' on' : ''), '호흡 시 수면의 호흡성 변동 관찰');
      h += dhot('ct-seal', 'bubble', POS.sealBubble.x, POS.sealBubble.y, bubInner(sl.bubble ? '✓' : '🫧', '지속 기포 관찰', '공기 누출(air leak)'), 'ct-bub' + (sl.bubble ? ' on' : ''), '기침·움직임 없이 지속 기포가 있는지 관찰');
    }
    if (sealEvType() && sealEvRevealed()) {
      var eo = sealEvOpts(), eg = sealEvGood(), evPos = [POS.evA, POS.evB, POS.evC, POS.evD];
      eo.forEach(function (o, k) {
        var good = o[0] === eg, chosen = sl.ev === o[0];
        var cls = 'ct-bub' + (good ? '' : ' ct-bub-bad') + (chosen && sl.evOk ? ' on' : '') + (chosen && !sl.evOk ? ' bad' : '');
        h += dhot('ct-seal-ev', o[0], evPos[k].x, evPos[k].y, bubInner(good ? (sl.evOk ? '✓' : '💡') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
      });
    } else if (!sealEvType() && sl.filled) {
      h += dhot('ct-seal-trap', 'clampT', POS.sealClampT.x, POS.sealClampT.y, bubInner('🚫', '기포 보고 clamp', '함정 −2 (긴장성 기흉)'), 'ct-bub ct-bub-bad' + (sl.clampT ? ' bad' : ''), '기포가 보이면 배액관을 clamp — 함정');
      h += dhot('ct-seal-trap', 'over', POS.sealOver.x, POS.sealOver.y, bubInner('🚫', '물 더 부어 넘치게', '함정 −2 (기포 판정 불가)'), 'ct-bub ct-bub-bad' + (sl.over ? ' bad' : ''), '물을 더 부어 넘치게 하기 — 함정');
    }
    return h;
  }

  /* ── 6/11 배액량 눈금·색·양상·배액 급증 보고 ── */
  function overlayDrain() {
    var dr = S.drain, h = '';
    var st = (dr.read ? '✓' : '○') + '눈금 읽기 ' + (dr.volOk ? '✓' : '○') + '배액량 ' + (dr.colorOk ? '✓' : '○') + '색·양상 ' + (dr.compare ? '✓' : '○') + '이전 비교 ' + (dr.rate ? '✓' : '○') + '시간당' + (drainEvType() ? ' ' + (dr.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="ct-card ct-icard" id="ct-drcard"><div class="t">📏 배액량 눈금·색·양상·배액 급증 보고</div>' +
      '<div class="ct-wdisp"><small>배액량</small><b id="ct-drainval">' + (dr.volSet ? dr.vol : '—') + '<em> mL</em></b><span>' + (dr.read ? '액면 눈금 ' + S.total + ' mL · ' + S.hours + '시간' : '눈금 읽기 필요') + '</span></div>' +
      sliderHTML('drain', DRAIN_MIN, DRAIN_MAX, dr.vol, '배액량 슬라이더') +
      '<div class="ct-vticks"><span>0</span><span>200</span><span>400 mL</span></div>' +
      '<div class="ct-vitsub">[눈금 읽기] 핫스팟 → 슬라이더로 배액량(mL) 맞추기 → 배액 색·양상 핫스팟 → 이전 누적과 비교·시간당 배액량 확인.</div>';
    if (drainEvType() && drainEvRevealed()) {
      h += '<div class="ct-vitsub ct-warnline"><b>⚠ ' + esc(drainEvTitle()) + '</b></div>';
    }
    h += '<div class="ct-brph' + (drainReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="ct-note">배액실 눈금은 20mL 단위 — 눈금을 정확히 읽어 시간당 배액량(mL/h)을 확인합니다 · 색·양상(혈성·장액혈성·장액성·혼탁/농성)을 기록합니다 · 선홍색 다량 배액(≥100~150mL/h)이면 즉시 보고하고 수액·수혈을 준비합니다 · 배액통을 임의로 비우면 −2!</div></div>';
    var copts = [['blood', POS.colBlood], ['serosang', POS.colSerosang], ['serous', POS.colSerous], ['purulent', POS.colPurulent]];
    var ccorr = drainColorCorrect();
    COLOR_OPTS.forEach(function (o, k) {
      var pz = copts[k][1], good = o[0] === ccorr, chosen = dr.color === o[0];
      var cls = 'ct-bub' + (good ? '' : ' ct-bub-bad') + (chosen && dr.colorOk ? ' on' : '') + (!good && chosen ? ' bad' : '');
      h += dhot('ct-col', o[0], pz.x, pz.y, bubInner(good ? (dr.colorOk ? '✓' : o[3]) : o[3], o[1], o[2]), cls, o[1] + ' — ' + o[2]);
    });
    h += dhot('ct-drain', 'read', POS.drainRead.x, POS.drainRead.y, bubInner(dr.read ? '✓' : '🔍', '눈금 읽기', '배액실 액면 20mL 단위'), 'ct-bub' + (dr.read ? ' on' : ''), '배액실 액면 눈금 읽기');
    if (dr.volOk && dr.colorOk) {
      h += dhot('ct-drain', 'compare', POS.drainCompare.x, POS.drainCompare.y, bubInner(dr.compare ? '✓' : '📈', '이전 누적과 비교', '급증·감소 추세 확인'), 'ct-bub' + (dr.compare ? ' on' : ''), '이전 누적 배액량과 비교해 추세 확인');
      h += dhot('ct-drain', 'rate', POS.drainRate.x, POS.drainRate.y, bubInner(dr.rate ? '✓' : '⏱', '시간당 배액량', '100~150mL/h 이상 보고'), 'ct-bub' + (dr.rate ? ' on' : ''), '시간당 배액량(mL/h)과 보고 기준 확인');
    }
    h += dhot('ct-drain-trap', 'empty', POS.drainEmptyT.x, POS.drainEmptyT.y, bubInner('🚫', '배액통 비우기', '함정 −2 (밀폐 깨짐)'), 'ct-bub ct-bub-bad' + (dr.empty ? ' bad' : ''), '배액통을 비워 더 빠르게 빼내기 — 함정');
    if (drainEvType() && drainEvRevealed()) {
      var eo = drainEvOpts(), eg = drainEvGood(), evPos = [POS.evA, POS.evB, POS.evC, POS.evD];
      eo.forEach(function (o, k) {
        var good = o[0] === eg, chosen = dr.ev === o[0];
        var cls = 'ct-bub' + (good ? '' : ' ct-bub-bad') + (chosen && dr.evOk ? ' on' : '') + (chosen && !dr.evOk ? ' bad' : '');
        h += dhot('ct-drain-ev', o[0], evPos[k].x, evPos[k].y, bubInner(good ? (dr.evOk ? '✓' : '💡') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
      });
    }
    return h;
  }

  /* ── 7/11 흡인압(Suction control) 확인 ── */
  function overlaySuction() {
    var su = S.suction, h = '';
    var st = (su.presOk ? '✓' : '○') + '흡인압 ' + (su.order ? '✓' : '○') + '처방 확인 ' + (su.bubble ? '✓' : '○') + '기포 정도 ' + (su.seal ? '✓' : '○') + '밀폐 재확인';
    h += '<div class="ct-card ct-icard" id="ct-sucard"><div class="t">🎛 흡인압(Suction control) 확인</div>' +
      '<div class="ct-wdisp"><small>흡인압</small><b id="ct-presval">' + fmtPres(su.pres) + '<em> cmH₂O</em></b><span>' + (su.presOk ? '처방 −20 cmH₂O ✓' : '처방 −20 cmH₂O · 벽 흡인 조절기') + '</span></div>' +
      sliderHTML('pres', PRES_MIN, PRES_MAX, su.pres, '흡인압 슬라이더') +
      '<div class="ct-vticks"><span>−60</span><span>−30</span><span>0 cmH₂O</span></div>' +
      '<div class="ct-vitsub">슬라이더로 처방 흡인압(−20cmH₂O)에 맞추기 → 처방·조절기 설정 확인 → 흡인압 조절실 기포 정도 확인 → 배액실·수봉실 수위·밀폐 재확인.</div>' +
      '<div class="ct-brph' + (suctionReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="ct-note">처방된 흡인압(보통 −20cmH₂O)을 유지합니다 · 흡인압을 최대로 올리면 폐·조직 손상, 0으로 두거나 조절기를 분리하면 처방 압력이 사라집니다(−2) · 흡인압 조절실의 기포가 부드럽게 보이는지(과도한 기포·물 넘침 없음) 확인합니다.</div></div>';
    h += dhot('ct-suc', 'order', POS.sucOrder.x, POS.sucOrder.y, bubInner(su.order ? '✓' : '📋', '처방 확인', '−20cmH₂O · 벽 조절기'), 'ct-bub' + (su.order ? ' on' : ''), '처방된 흡인압과 벽 흡인 조절기 설정 확인');
    h += dhot('ct-suc', 'bubble', POS.sucBubble.x, POS.sucBubble.y, bubInner(su.bubble ? '✓' : '🫧', '기포 정도 확인', '흡인압 조절실'), 'ct-bub' + (su.bubble ? ' on' : ''), '흡인압 조절실의 기포 정도 확인');
    h += dhot('ct-suc', 'seal', POS.sucSeal.x, POS.sucSeal.y, bubInner(su.seal ? '✓' : '🔗', '수위·밀폐 재확인', '배액실·수봉실·연결관'), 'ct-bub' + (su.seal ? ' on' : ''), '배액실·수봉실 수위와 연결관 밀폐 재확인');
    h += dhot('ct-suc-trap', 'over', POS.sucOver.x, POS.sucOver.y, bubInner('🚫', '흡인압 최대로', '함정 −2 (폐·조직 손상)'), 'ct-bub ct-bub-bad' + (su.over ? ' bad' : ''), '흡인압을 최대로 올리기 — 함정');
    return h;
  }

  /* ── 8/11 삽입 부위 사정·밀폐 드레싱·고정 ── */
  function overlaySite() {
    var s = S.wound, h = '';
    var st = (s.dressing ? '✓' : '○') + '밀폐 드레싱 ' + (s.inflamed ? '✓' : '○') + '발적·삼출 ' + (s.subq ? '✓' : '○') + '피하기종 ' + (s.fix ? '✓' : '○') + '고정 확인 ' + (s.drag ? '✓' : '○') + '드레싱 덮기 ' + (s.tape ? '✓' : '○') + '3면 고정' + (siteEvType() ? ' ' + (s.evOk ? '✓' : '○') + '대응' : '');
    var dname = S.allergy ? '저자극·비접착(실리콘) 드레싱' : '밀폐 드레싱(바셀린 거즈·멸균 거즈)';
    h += '<div class="ct-card ct-icard" id="ct-sicard"><div class="t">🩹 삽입 부위 사정·밀폐 드레싱·고정</div>' +
      '<div class="ct-wdisp"><small>드레싱</small><b id="ct-site-val">' + (s.drag ? (S.allergy ? '저자극' : '밀폐') : '—') + '</b><span>' + (S.emphysema ? '피하기종 동반 · 공기 누출 보고' : esc(S.site) + ' · 밀폐 드레싱 + 3면 고정') + '</span></div>' +
      '<div class="ct-vitsub">밀폐 드레싱·발적·삼출·피하기종·고정 핫스팟 4 → [드레싱]을 삽입 부위(점선)로 → [넓은 반창고]를 드레싱 가장자리(점선)로 3면 고정.</div>';
    if (siteEvType() && siteEvRevealed()) {
      h += '<div class="ct-vitsub ct-warnline"><b>⚠ ' + esc(siteEvTitle()) + '</b></div>';
    }
    h += '<div class="ct-brph' + (siteReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="ct-note">삽입 부위 드레싱은 밀폐·건조하게 유지하고, 젖음·오염 시 멸균 장갑으로 무균 교환합니다 · 발적·삼출·공기 누출(거즈 주위 거품)을 확인하고 주변을 촉진해 피하기종(뽀드득거림)을 확인합니다 · 흉관 고정(봉합사·테이프)이 견고한지 확인하고 밀폐 드레싱을 넓은 반창고로 3면 고정합니다 · 임의로 흉관을 clamp하면 −2! · 접착제 알레르기 시 저자극·비접착(실리콘) 드레싱으로 변경합니다.</div></div>';
    var hots = [['dressing', POS.siDressing], ['inflamed', POS.siInflamed], ['subq', POS.siSubq], ['fix', POS.siFix]];
    SITE_HOTS.forEach(function (o, k) {
      var pz = hots[k][1];
      h += dhot('ct-site', o[0], pz.x, pz.y, bubInner(s[o[0]] ? '✓' : o[3], o[1], o[2]), 'ct-bub' + (s[o[0]] ? ' on' : ''), o[1] + ' — ' + o[2]);
    });
    h += dhot('ct-site-trap', 'clampT', POS.siClampT.x, POS.siClampT.y, bubInner('🚫', '임의로 흉관 clamp', '함정 −2 (긴장성 기흉)'), 'ct-bub ct-bub-bad' + (s.clampT ? ' bad' : ''), '임의로 흉관을 clamp하기 — 함정');
    if (siteEvType() && siteEvRevealed()) {
      var eo = siteEvOpts(), eg = siteEvGood(), evPos = [POS.evA, POS.evB, POS.evC, POS.evD];
      eo.forEach(function (o, k) {
        var good = o[0] === eg, chosen = s.ev === o[0];
        var cls = 'ct-bub' + (good ? '' : ' ct-bub-bad') + (chosen && s.evOk ? ' on' : '') + (chosen && !s.evOk ? ' bad' : '');
        h += dhot('ct-site-ev', o[0], evPos[k].x, evPos[k].y, bubInner(good ? (s.evOk ? '✓' : '💡') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
      });
    }
    var hotsDone = s.dressing && s.inflamed && s.subq && s.fix && (!siteEvType() || s.evOk);
    if (hotsDone) {
      if (!s.drag) {
        h += dzone(POS.siteZone.x, POS.siteZone.y, POS.siteZone.rx, POS.siteZone.ry, '삽입 부위 — ' + (S.allergy ? '저자극·비접착 드레싱' : '밀폐 드레싱'), 'ct-zone-site');
        h += ditem('data-drag', 'occlgauze', POS.occlItem.x, POS.occlItem.y, ic('gauze'), S.allergy ? '저자극·실리콘 드레싱' : '밀폐 드레싱(바셀린 거즈)', 'ct-di-occl');
      } else {
        h += placedMark(POS.siteZone.x, POS.siteZone.y, 'gauze');
        if (!s.tape) {
          h += dzone(POS.tapeZone.x, POS.tapeZone.y, POS.tapeZone.rx, POS.tapeZone.ry, '드레싱 가장자리 — 3면 밀폐 고정', 'ct-zone-tape');
          h += ditem('data-drag', 'broadtape', POS.tapeItem.x, POS.tapeItem.y, ic('tape'), '넓은 반창고·고정 테이프', 'ct-di-tape');
        } else {
          h += placedMark(POS.tapeZone.x, POS.tapeZone.y, 'tape');
        }
      }
    }
    return h;
  }

  /* ── 9/11 응급 상황 대비·우발 발관/분리 대응 ── */
  function overlayEmerg() {
    var em = S.emerg, h = '';
    if (S.dislodge) {
      var stD = (em.evOk ? '✓' : '○') + '흉관 이탈 대응 ' + (em.vaseline ? '✓' : '○') + '바셀린 거즈 3면 밀폐';
      h += '<div class="ct-card ct-icard" id="ct-emcard"><div class="t">🚨 응급 상황 — 흉관 완전 이탈</div>' +
        '<div class="ct-vitsub ct-warnline"><b>⚠ ' + esc(emergEvTitle()) + ' 개방부를 그대로 두면 긴장성 기흉 위험!</b></div>' +
        '<div class="ct-vitsub">대응 핫스팟 선택 → [바셀린 거즈]를 삽입구(점선)로 끌어다 3면 밀폐.</div>' +
        '<div class="ct-brph' + (emergReady() ? ' ok' : '') + '">' + esc(stD) + '</div>' +
        '<div class="ct-note">빠진 흉관을 다시 밀어 넣지 않습니다 · 개방부를 그대로 두거나 걷게 하지 않습니다 · 즉시 <b>바셀린 거즈로 삽입구를 3면 밀폐(테이프 3면 고정)</b>하고 담당·응급팀을 호출합니다 · 흉관을 clamp하지 않습니다.</div></div>';
      if (!em.evOk) {
        var eo = emergEvOpts(), eg = emergEvGood(), evPos = [POS.evA, POS.evB, POS.evC, POS.evD];
        eo.forEach(function (o, k) {
          var good = o[0] === eg, chosen = em.ev === o[0];
          var cls = 'ct-bub' + (good ? '' : ' ct-bub-bad') + (chosen && em.evOk ? ' on' : '') + (chosen && !em.evOk ? ' bad' : '');
          h += dhot('ct-em-ev', o[0], evPos[k].x, evPos[k].y, bubInner(good ? (em.evOk ? '✓' : '💡') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
        });
      } else if (!em.vaseline) {
        h += dzone(POS.insZone.x, POS.insZone.y, POS.insZone.rx, POS.insZone.ry, '삽입구 — 바셀린 거즈 3면 밀폐', 'ct-zone-ins');
        h += ditem('data-drag', 'vaseline', POS.vaselineItem.x, POS.vaselineItem.y, ic('vaseline'), '바셀린 거즈', 'ct-di-vas');
      } else {
        h += placedMark(POS.insZone.x, POS.insZone.y, 'vaseline');
      }
      return h;
    }
    var st = (em.check ? '✓' : '○') + '응급 유무 확인 ' + (em.report ? '✓' : '○') + '보고 체계 ' + (em.vaseline ? '✓' : '○') + '바셀린 거즈 ' + (em.saline ? '✓' : '○') + '생리식염수 ' + (em.bottle ? '✓' : '○') + '새 배액병';
    h += '<div class="ct-card ct-icard" id="ct-emcard"><div class="t">🚨 응급 상황 대비 — 우발 발관·분리·수봉 손실</div>' +
      '<div class="ct-vitsub">응급 유무·보고 체계 핫스팟 → [바셀린 거즈]→삽입구(흉관 이탈 시 3면 밀폐) · [생리식염수 컵]→튜브 끝(분리 시 2cm 침지) · [새 배액병]→예비 자리(전도·파손·수봉 손실 시 교체).</div>' +
      '<div class="ct-brph' + (emergReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="ct-note">흉관 완전 이탈 → 바셀린 거즈로 삽입구 3면 밀폐·담당/응급팀 호출 · 연결 분리 → 튜브 끝을 멸균 생리식염수 2cm에 침지·호출 · 배액병 전도·파손·수봉 손실 → 새 3챔버 밀폐 배액병으로 교체하고 수봉실을 멸균 증류수로 재충전 · 어떤 경우에도 <b>흉관을 clamp하면 −2</b> (긴장성 기흉 위험)!</div></div>';
    h += dhot('ct-em', 'check', POS.emCheck.x, POS.emCheck.y, bubInner(em.check ? '✓' : '🔎', '응급 유무 확인', '이탈·분리·전도/파손'), 'ct-bub' + (em.check ? ' on' : ''), '흉관 이탈·연결 분리·배액병 전도/파손 등 응급 상황 유무 확인');
    h += dhot('ct-em', 'report', POS.emReport.x, POS.emReport.y, bubInner(em.report ? '✓' : '📞', '보고 체계 확인', '담당·응급팀 즉시 호출'), 'ct-bub' + (em.report ? ' on' : ''), '이상 발생 시 즉시 담당·응급팀에 보고하는 체계 확인');
    h += dhot('ct-em-trap', 'clampT', POS.emClampT.x, POS.emClampT.y, bubInner('🚫', '흉관 clamp', '함정 −2 (긴장성 기흉)'), 'ct-bub ct-bub-bad' + (em.clampT ? ' bad' : ''), '흉관을 clamp하기 — 함정');
    if (!em.vaseline) {
      h += dzone(POS.insZone.x, POS.insZone.y, POS.insZone.rx, POS.insZone.ry, '삽입구 — 흉관 이탈 시 3면 밀폐', 'ct-zone-ins');
      h += ditem('data-drag', 'vaseline', POS.vaselineItem.x, POS.vaselineItem.y, ic('vaseline'), '바셀린 거즈', 'ct-di-vas');
    } else h += placedMark(POS.insZone.x, POS.insZone.y, 'vaseline');
    if (!em.saline) {
      h += dzone(POS.tubeEndZone.x, POS.tubeEndZone.y, POS.tubeEndZone.rx, POS.tubeEndZone.ry, '분리된 튜브 끝 — 생리식염수 2cm 침지', 'ct-zone-tubeend');
      h += ditem('data-drag', 'salinecup', POS.salineItem.x, POS.salineItem.y, ic('salinecup'), '생리식염수 컵', 'ct-di-salinecup');
    } else h += placedMark(POS.tubeEndZone.x, POS.tubeEndZone.y, 'salinecup');
    if (!em.bottle) {
      h += dzone(POS.bottleZone.x, POS.bottleZone.y, POS.bottleZone.rx, POS.bottleZone.ry, '예비 자리 — 새 밀폐 배액병', 'ct-zone-bottle');
      h += ditem('data-drag', 'sparebottle', POS.bottleItem.x, POS.bottleItem.y, ic('chestbottle'), '새 밀폐 배액병', 'ct-di-bottle');
    } else h += placedMark(POS.bottleZone.x, POS.bottleZone.y, 'chestbottle');
    return h;
  }

  /* ── 10/11 체위 정리·교육·점검·분리배출·마무리 손위생 ── */
  function overlayFinish() {
    var fi = S.finish, h = '';
    var st = (fi.position ? '✓' : '○') + '체위 정리 ' + (fi.edu ? '✓' : '○') + '교육 ' + (fi.check ? '✓' : '○') + '고정·위치 점검 ' + (fi.waste ? '✓' : '○') + '오염 물품 ' + (fi.tidy ? '✓' : '○') + '사용한 장갑 ' + (S.hygList.fin.count > 0 ? '✓' : '○') + '마무리 손위생' + (finishEvType() ? ' ' + (fi.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="ct-card ct-icard" id="ct-fncard"><div class="t">🗑 체위 정리·교육·점검·분리배출·마무리 손위생</div>' +
      '<div class="ct-vitsub">체위 정리·교육·점검 핫스팟 → [오염 물품]·[사용한 장갑]을 의료폐기물통(점선)으로 → 마무리 손위생(6단계).</div>' +
      '<button type="button" class="ct-cta ct-cardbtn' + (S.hygList.fin.count > 0 ? ' done' : '') + '" data-act="ct-hyg-fin" style="margin-top:4px;width:100%;justify-content:center;">' + (S.hygList.fin.count > 0 ? '마무리 손위생 완료 ✓' : '마무리 손위생 → (물과 비누 6단계)') + '</button>';
    if (finishEvType() && finishEvRevealed()) {
      h += '<div class="ct-vitsub ct-warnline"><b>⚠ ' + esc(finishEvTitle()) + '</b></div>';
    }
    h += '<div class="ct-brph' + (finishReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="ct-note">일반 쓰레기통 오분리 −2! · 오염 물품은 의료폐기물통에 분리배출합니다 · 체위를 편안하게 정리하고 배액병을 항상 가슴 높이 아래에 두며 관을 당기거나 꺾지 않기·배액통을 스스로 들지 않기·배액 증가·호흡곤란·흉통·발열 시 즉시 알리기를 교육합니다 · 기침·심호흡을 격려하고 고정 상태·연결부·배액병 위치를 점검한 뒤 마무리 손위생(6단계)을 시행합니다.</div></div>';
    h += dhot('ct-fin', 'position', POS.fiPosition.x, POS.fiPosition.y, bubInner(fi.position ? '✓' : '🛏', '체위 정리', '편안하게·배액병 가슴 아래'), 'ct-bub' + (fi.position ? ' on' : ''), '체위를 편안하게 정리하고 주변을 정돈');
    h += dhot('ct-fin', 'edu', POS.fiEdu.x, POS.fiEdu.y, bubInner(fi.edu ? '✓' : '📢', '교육', '가슴 아래·당기지 않기·심호흡'), 'ct-bub' + (fi.edu ? ' on' : ''), '배액병 가슴 아래 유지·관 당기지 않기·이상 시 보고·심호흡/기침 교육');
    h += dhot('ct-fin', 'check', POS.fiCheck.x, POS.fiCheck.y, bubInner(fi.check ? '✓' : '🔎', '고정·위치 점검', '고정 상태·연결부·배액병'), 'ct-bub' + (fi.check ? ' on' : ''), '고정 상태·연결부·배액병 위치가 안전한지 점검');
    h += dhot('ct-fin-trap', 'trash', POS.trashTrap.x, POS.trashTrap.y, bubInner('🚫', '일반 쓰레기통에 버리기', '함정 −2'), 'ct-bub ct-bub-bad' + (fi.trash ? ' bad' : ''), '오염 물품을 일반 쓰레기통에 버리기 — 함정');
    if (finishEvType() && finishEvRevealed() && !fi.evOk) {
      var eo = finishEvOpts(), eg = finishEvGood(), evPos = [POS.evA, POS.evB, POS.evC, POS.evD];
      eo.forEach(function (o, k) {
        var good = o[0] === eg, chosen = fi.ev === o[0];
        var cls = 'ct-bub' + (good ? '' : ' ct-bub-bad') + (chosen && fi.evOk ? ' on' : '') + (chosen && !fi.evOk ? ' bad' : '');
        h += dhot('ct-fin-ev', o[0], evPos[k].x, evPos[k].y, bubInner(good ? (fi.evOk ? '✓' : '💡') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
      });
    }
    if (!fi.waste || !fi.tidy) {
      h += dzone(POS.finWasteZone.x, POS.finWasteZone.y, POS.finWasteZone.rx, POS.finWasteZone.ry, '의료폐기물통 — 분리배출', 'ct-zone-mwaste');
      if (!fi.waste) h += ditem('data-drag', 'wasteold', POS.wasteOldItem.x, POS.wasteOldItem.y, ic('oldgauze'), '오염 물품', 'ct-di-wold');
      if (!fi.tidy) h += ditem('data-drag', 'wasteglove', POS.wasteGloveItem.x, POS.wasteGloveItem.y, ic('gloves'), '사용한 장갑', 'ct-di-wglove');
    } else h += placedMark(POS.finWasteZone.x, POS.finWasteZone.y, 'biowaste');
    return h;
  }

  function recordStepCardHTML() {
    return '<div class="ct-card ct-icard ct-recstep" id="ct-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="ct-vitsub">주호소(c.c)·흉관·삽입 부위·배액량/성상·수봉실 파동/공기 누출·흡인압·삽입 부위/피하기종·V/S·SpO₂·보고 여부·대상자 반응을 기록하세요.</div>' +
      '<button type="button" class="ct-cta ct-cardbtn" data-act="ct-open-record">간호기록지 작성 →</button></div>';
  }

  function sceneForStep() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep') return cartScene();
    if (id === 'check' || id === 'finish' || id === 'recordstep') return suppliesScene();
    if (id === 'protect' || id === 'system' || id === 'seal' || id === 'drain' || id === 'suction') return systemScene();
    if (id === 'site') return dressingScene();
    if (id === 'emerg') return emergencyScene();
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
      h += '<div class="ct-card ct-rxcard" id="ct-rxcard">' +
        '<div class="t">📋 처방 · <span class="ct-rxtp">흉관 배액</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.dx) + '</div>' +
        '<div class="rxsub rxneed">3챔버 밀폐 배액병·Kelly 겸자 2개(팁 고무 패드)·바셀린 거즈·멸균 거즈·넓은 반창고·고정 테이프·청결 장갑·멸균 장갑·멸균 생리식염수·청진기·SpO₂ 모니터·의료폐기물통·손소독제·간호기록지·벽 흡인 조절기·소독솜·클로르헥시딘 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="ct-chip ct-countchip">🧺 담은 물품 <b id="ct-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[PREP_SLOTS.length - 1];
        h += '<div class="ct-slot sm" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.short || it.name) + '</b></div>';
      });
    } else if (id === 'check') h += overlayCheck();
    else if (id === 'protect') h += overlayProtect();
    else if (id === 'system') h += overlaySystem();
    else if (id === 'seal') h += overlaySeal();
    else if (id === 'drain') h += overlayDrain();
    else if (id === 'suction') h += overlaySuction();
    else if (id === 'site') h += overlaySite();
    else if (id === 'emerg') h += overlayEmerg();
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="ct-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function checkReady() {
    var c = S.check;
    return S.hygList.main.count > 0 && !!c.askOk && !!c.wri && !!c.explain && !!c.symptom && !!c.vitals && !!c.rx && (!checkEvType() || !!c.evOk);
  }
  function protectReady() {
    var p = S.protect;
    if (!p.position || !p.curtain || !p.steth || !p.spo2 || !p.glove) return false;
    if (pedsActive() && !p.evOk) return false;
    return true;
  }
  function systemReady() { var s = S.system; return !!s.heightOk && !!s.seal && !!s.kink && !!s.steady; }
  function sealReady() { var s = S.seal; return !!s.filled && !!s.level && !!s.tidal && !!s.bubble && (!sealEvType() || !!s.evOk); }
  function drainReady() {
    var d = S.drain;
    if (!d.volOk || !d.colorOk || !d.compare || !d.rate) return false;
    if (drainEvType() && !d.evOk) return false;
    return true;
  }
  function suctionReady() { var s = S.suction; return !!s.presOk && !!s.order && !!s.bubble && !!s.seal; }
  function siteReady() {
    var s = S.wound;
    if (!s.dressing || !s.inflamed || !s.subq || !s.fix || !s.drag || !s.tape) return false;
    if (siteEvType() && !s.evOk) return false;
    return true;
  }
  function emergReady() {
    var e = S.emerg;
    if (S.dislodge) return !!e.evOk && !!e.vaseline;
    return !!e.check && !!e.report && !!e.vaseline && !!e.saline && !!e.bottle;
  }
  function finishReady() {
    var f = S.finish;
    if (!f.position || !f.edu || !f.check || !f.waste || !f.tidy) return false;
    if (S.hygList.fin.count < 1) return false;
    if (finishEvType() && !f.evOk) return false;
    return true;
  }
  function paintCta() {
    if (!M) return;
    var i = curStepIdx(), id = STEPS[i].id, h = '';
    if (S.complete) {
      h = '<button type="button" class="ct-cta sub" data-act="ct-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      h = '<button type="button" class="ct-cta" data-act="ct-prep-done"' + (S.prep.sel.length >= okN ? '' : ' disabled') + '>준비 완료 →</button>';
    } else if (id === 'check') {
      h = '<button type="button" class="ct-cta' + (checkReady() ? '' : ' alt') + '" data-act="ct-check-done"' + (S.hygList.main.count > 0 ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'protect') h = '<button type="button" class="ct-cta' + (protectReady() ? '' : ' alt') + '" data-act="ct-protect-done">확인 완료 →</button>';
    else if (id === 'system') h = '<button type="button" class="ct-cta' + (systemReady() ? '' : ' alt') + '" data-act="ct-system-done">확인 완료 →</button>';
    else if (id === 'seal') h = '<button type="button" class="ct-cta' + (sealReady() ? '' : ' alt') + '" data-act="ct-seal-done">확인 완료 →</button>';
    else if (id === 'drain') h = '<button type="button" class="ct-cta' + (drainReady() ? '' : ' alt') + '" data-act="ct-drain-done">확인 완료 →</button>';
    else if (id === 'suction') h = '<button type="button" class="ct-cta' + (suctionReady() ? '' : ' alt') + '" data-act="ct-suction-done">확인 완료 →</button>';
    else if (id === 'site') h = '<button type="button" class="ct-cta' + (siteReady() ? '' : ' alt') + '" data-act="ct-site-done">확인 완료 →</button>';
    else if (id === 'emerg') h = '<button type="button" class="ct-cta' + (emergReady() ? '' : ' alt') + '" data-act="ct-emerg-done">확인 완료 →</button>';
    else if (id === 'finish') h = '<button type="button" class="ct-cta' + (finishReady() ? '' : ' alt') + '" data-act="ct-finish-done">간호 완료 →</button>';
    else if (id === 'recordstep') h = '<button type="button" class="ct-cta" data-act="ct-open-record">간호기록지 작성 →</button>';
    M.refs.cta.innerHTML = h;
  }

  /* ═══════════════════════════════════════════════════════════════
     v2.62.0 — 슬라이더(배액병 높이 cm · 배액량 mL · 흡인압 cmH₂O) · 루프
     ═══════════════════════════════════════════════════════════════ */
  function sliderFromClient(kind, cx) {
    if (!S) return;
    var tr = document.getElementById('ct-' + kind + 'track'); if (!tr) return;
    var r = tr.getBoundingClientRect(); if (r.width < 10) return;
    var f = clamp((cx - r.left) / r.width, 0, 1);
    if (kind === 'height') {
      var v = Math.round(HEIGHT_MIN + f * (HEIGHT_MAX - HEIGHT_MIN));
      S.system.height = v; S.system.heightSet = true;
      var el = document.getElementById('ct-heightval'); if (el) el.innerHTML = v + '<em> cm</em>';
      var kn = document.getElementById('ct-heightknob'); if (kn) kn.style.left = (f * 100).toFixed(1) + '%';
      var fl = document.getElementById('ct-heightfill'); if (fl) fl.style.width = (f * 100).toFixed(1) + '%';
    } else if (kind === 'drain') {
      var v2 = Math.round(DRAIN_MIN + f * (DRAIN_MAX - DRAIN_MIN));
      S.drain.vol = v2; S.drain.volSet = true;
      var el2 = document.getElementById('ct-drainval'); if (el2) el2.innerHTML = v2 + '<em> mL</em>';
      var kn2 = document.getElementById('ct-drainknob'); if (kn2) kn2.style.left = (f * 100).toFixed(1) + '%';
      var fl2 = document.getElementById('ct-drainfill'); if (fl2) fl2.style.width = (f * 100).toFixed(1) + '%';
    } else if (kind === 'pres') {
      var v3 = Math.round(PRES_MIN + f * (PRES_MAX - PRES_MIN));
      S.suction.pres = v3; S.suction.presSet = true;
      var el3 = document.getElementById('ct-presval'); if (el3) el3.innerHTML = fmtPres(v3) + '<em> cmH₂O</em>';
      var kn3 = document.getElementById('ct-presknob'); if (kn3) kn3.style.left = (f * 100).toFixed(1) + '%';
      var fl3 = document.getElementById('ct-presfill'); if (fl3) fl3.style.width = (f * 100).toFixed(1) + '%';
    }
  }
  function sliderCheck(kind) {
    if (!S) return;
    if (kind === 'height') {
      var sy = S.system;
      if (!sy.heightSet) return;
      var ok = sy.height >= HEIGHT_LO && sy.height <= HEIGHT_HI;
      sy.heightOk = ok;
      if (ok) { fx('tap'); toast('배액병 높이 가슴 아래 ' + sy.height + ' cm ✓ — 수직·바닥에 안정', 'ok'); }
      else { fx('warn'); toast('배액병은 가슴 높이보다 20~40cm 낮게 — 슬라이더를 내리세요 (현재 ' + sy.height + ' cm)', 'info'); }
    } else if (kind === 'drain') {
      var dr = S.drain;
      if (!dr.volSet) return;
      var ok2 = Math.abs(Number(dr.vol) - Number(S.total)) <= DRAIN_TOL;
      dr.volOk = ok2;
      if (ok2) { fx('tap'); toast('배액량 ' + S.total + ' mL ✓ — ' + S.hours + '시간 · 시간당 ' + S.rate + ' mL/h', 'ok'); }
      else { fx('warn'); toast('배액실 눈금과 다릅니다 — 액면 눈금을 다시 확인하세요 (현재 ' + dr.vol + ' mL)', 'info'); }
    } else if (kind === 'pres') {
      var su = S.suction;
      if (!su.presSet) return;
      var ok3 = Math.abs(Number(su.pres) - PRES_TARGET) <= PRES_TOL;
      su.presOk = ok3;
      if (ok3) { fx('tap'); toast('처방 흡인압 −20 cmH₂O ✓ — 벽 흡인 조절기 설정 일치', 'ok'); }
      else { fx('warn'); toast('처방은 −20 cmH₂O입니다 — 흡인압 조절기를 맞추세요 (현재 ' + fmtPres(su.pres) + ' cmH₂O)', 'info'); }
    }
    paintOverlay(); paintCta(); instRefresh();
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
    var f = document.querySelector('.ct-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.ct-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('ct-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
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
    var h = '<div class="ct-cover" id="ct-hyg-cover"><div class="ct-hygcard">' +
      '<div class="ct-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="ct-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="ct-hyg-body">' +
        '<div class="ct-hyg-frame" id="ct-hyg-frame" data-method="' + esc(hy.method || 'soap') + '">' +
          '<svg class="ct-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="ct-hyg-img" id="ct-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="ct-hyg-ring" id="ct-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="ct-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="ct-hyg-step">' + methodName + '</div><div class="ct-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="ct-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="ct-hyg-cta"><button type="button" data-act="ct-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="ct-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="ct-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="ct-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="ct-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="ct-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="ct-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, e = S.emr || {};
    return '<div class="ct-emr" id="ct-emr"><div class="ct-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="ct-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="ct-emr-sec"><div class="h">대상자</div>' +
        '<div class="ct-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="ct-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="ct-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="ct-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="ct-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="ct-emr-row"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div></div>' +
      '<div class="ct-emr-sec"><div class="h">처방 · 흉관 배액(Chest tube) 관리 기준</div>' +
        '<div class="ct-emr-rx">' + esc(S.rxText) + '</div>' +
        (e.order ? '<div class="ct-emr-row" style="margin-top:4px;"><span>처방</span><b>' + esc(e.order) + '</b></div>' : '') +
        (e.note ? '<div class="ct-emr-row"><span>메모</span><b>' + esc(e.note) + '</b></div>' : '') +
        '<div class="ct-emr-row"><span>손위생·대상자 확인</span><b>물과 비누로 손위생 6단계 → “성함이 어떻게 되세요?” 개방형 질문 → 입원팔찌·등록번호를 처방지와 대조 → 목적·절차 설명, 손 들기 수신호 약속, 호흡곤란·흉통·발열·SpO₂·활력징후 사정, 흉관 종류·삽입 부위·처방 흡인압·이전 배액량 확인 (고령 COPD·SpO₂ 저하 시 반좌위·저유량 산소·흉관 기능 확인·보고)</b></div>' +
        '<div class="ct-emr-row"><span>물품 준비</span><b>3챔버 밀폐 배액병·Kelly 겸자 2개(팁 고무 패드)·바셀린 거즈·멸균 거즈·넓은 반창고·고정 테이프·청결 장갑·멸균 장갑·멸균 생리식염수·청진기·SpO₂ 모니터·의료폐기물통·손소독제·간호기록지·벽 흡인 조절기(연결관)·소독솜·클로르헥시딘 (함정: 수돗물 배액병·고무 패드 없는 겸자·개봉 방치 거즈)</b></div>' +
        '<div class="ct-emr-row"><span>반좌위·프라이버시·청진</span><b>프라이버시 보호(커튼·스크린) · 등받이 30~45° 반좌위로 삽입 부위 노출 · 청진으로 양측 호흡음 확인 · SpO₂ 모니터 부착해 측정 · 청결 장갑 착용 (소아는 보호자와 손 막기·고정 확인·자세 안정)</b></div>' +
        '<div class="ct-emr-row"><span>배액 시스템 위치·높이</span><b>배액병은 환자 가슴 높이보다 20~40cm 낮은 곳에 수직·바닥에 안정되게 둠(올리기·흔들기·눕히기 금지) · 흉관–연결관–배액병 연결부 밀폐 확인 · 관의 꺾임·압박·늘어짐(dependent loop) 제거</b></div>' +
        '<div class="ct-emr-row"><span>수봉실(Water seal)</span><b>수봉실에 멸균 증류수를 2cm 기준선까지 채움(수돗물 금지) · 호흡 시 수면 파동(tidaling)은 정상, 파동 없으면 막힘·꺾임 확인 · 기침·움직임 없이 지속 기포(continuous bubbling)는 공기 누출 — 연결·꺾임·흉관 위치 확인 후 담당 즉시 보고 · 기포를 멈추려 clamp하거나 물을 넘치게 붓지 않음</b></div>' +
        '<div class="ct-emr-row"><span>배액량·성상</span><b>배액실 눈금(20mL 단위)을 읽어 시간당 배액량(mL/h) 확인 · 색·양상(혈성·장액혈성·장액성·혼탁/농성)·누적 추세 확인 · 선홍색 다량 배액(≥100~150mL/h) 시 활력징후 확인·즉시 보고·수액/수혈 준비 · 3시간 330mL → 시간당 110mL로 계산 · 배액통 임의 비우기 금지</b></div>' +
        '<div class="ct-emr-row"><span>흡인압(Suction)</span><b>처방된 흡인압(보통 −20cmH₂O)과 벽 흡인 조절기 설정 확인 · 흡인압 조절실 기포 정도(과도한 기포·물 넘침 없음) 확인 · 배액실·수봉실 수위·밀폐 재확인 · 흡인압 최대·0·분리 금지</b></div>' +
        '<div class="ct-emr-row"><span>삽입 부위·드레싱</span><b>밀폐 드레싱 건조·유지 확인, 발적·삼출·공기 누출(거즈 주위 거품) 확인, 주변 촉진으로 피하기종(뽀드득) 확인, 봉합사·테이프 고정 확인 · 밀폐 드레싱(바셀린 거즈·멸균 거즈) + 넓은 반창고 3면 고정 · 접착제 알레르기 시 저자극·비접착(실리콘) 드레싱으로 변경·보고 · 임의 clamp 금지</b></div>' +
        '<div class="ct-emr-row"><span>응급 대응</span><b>흉관 완전 이탈 → 즉시 바셀린 거즈 3면 밀폐(테이프 3면)·담당·응급팀 호출(다시 밀어 넣지 않음) · 연결 분리 → 튜브 끝을 멸균 생리식염수 2cm에 침지·호출 · 배액병 전도·파손·수봉 손실 → 새 3챔버 밀폐 배액병 교체·수봉실 멸균 증류수 재충전 · 어떤 경우에도 흉관 clamp 금지(긴장성 기흉)</b></div>' +
        '<div class="ct-emr-row"><span>마무리</span><b>오염 물품 의료폐기물통 분리배출(일반 쓰레기통 금지) · 체위 정리 · 배액병 가슴 아래 유지·관 당기지 않기·배액통 스스로 들지 않기·배액 증가/호흡곤란/흉통/발열 시 즉시 알리기 교육 · 기침·심호흡 격려(통증 시 통증 사정·진통제 확인·베개로 절개부 지지) · 고정 상태·연결부·배액병 위치 점검 · 마무리 손위생 6단계 · 간호기록지</b></div></div>' +
      '</div>';
  }
  function ccLine() {
    var c = String((S.patient && S.patient.cc) || '').trim();
    if (/호소함/.test(c)) return c;
    return c + ' 호소함 — 흉관 배액(Chest tube) 관리 시행';
  }
  function drainDesc() {
    if (S.bleed) return '선홍색 혈성 ' + S.rate + ' mL/h · 1시간 ' + S.total + ' mL — 활동성 출혈 의심, 활력징후 확인·즉시 보고·수액/수혈 준비';
    if (S.calc) return S.color + ' ' + S.total + ' mL/' + S.hours + '시간 → 시간당 110mL (330 ÷ 3) — 추세·색·활력징후 확인, 100mL/h 이상 지속 시 보고';
    return S.color + ' ' + S.rate + ' mL/h · 누적 ' + S.total + ' mL — 눈금으로 시간당 배액량 측정, 출혈성 다량 배액 없음';
  }
  function sealDesc() {
    if (S.leak) return '수봉실 기포 지속(호기 시 continuous bubbling)' + (S.emphysema ? ' · 흉부·목 피하기종(뽀드득) 동반' : '') + ' — 시스템 연결·꺾임·흉관 위치 확인 후 담당 즉시 보고';
    return '수봉실 수위 2cm(멸균 증류수) · 호흡 시 수면 파동(tidaling) 정상 · 지속 기포 없음';
  }
  function suctionDesc() {
    return '처방 흡인압 −20cmH₂O 유지 · 흡인압 조절실 기포 정도 정상(과도한 기포·물 넘침 없음)';
  }
  function siteDesc() {
    if (S.allergy) return '드레싱 주변 발진·물집 — 접착제 알레르기 의심, 저자극·비접착(실리콘) 드레싱으로 변경·감염과 감별 후 보고';
    if (S.emphysema) return '삽입 부위 밀폐 드레싱 유지, 주변·목 피하기종(촉진 시 뽀드득) — 공기 누출 보고';
    return '삽입 부위 밀폐 드레싱 유지·넓은 반창고 3면 고정 양호, 발적·삼출·공기 누출 없음, 피하기종 없음';
  }
  function emergDesc() {
    if (S.dislodge) return '흉관 완전 이탈 — 즉시 바셀린 거즈 3면 밀폐(테이프 3면)·담당·응급팀 호출, 다시 밀어 넣지 않음';
    if (S.disconnect) return '연결 분리 — 배액관 끝을 멸균 생리식염수 2cm 깊이에 침지·담당·응급팀 호출, clamp 금지';
    if (S.tipped) return '배액병 전도/파손 — 새 3챔버 밀폐 배액병으로 교체·수봉실 멸균 증류수 재연결';
    return '흉관 이탈·연결 분리·배액병 전도/파손 없음 — 응급 대처 물품(바셀린 거즈·생리식염수·새 배액병)·보고 체계 확인';
  }
  function reportDesc() {
    if (S.bleed) return '활동성 출혈 의심 보고 — 배액량·색 기록, 활력징후 확인, 담당에게 즉시 보고, 수액·수혈 준비';
    if (S.leak) return '지속 기포(공기 누출) 보고 — 시스템 연결·꺾임·흉관 위치 확인 후 담당 즉시 보고';
    if (S.dislodge) return '흉관 완전 이탈 응급 보고 — 바셀린 거즈 3면 밀폐·담당·응급팀 호출';
    if (S.disconnect) return '연결 분리 응급 보고 — 멸균 생리식염수 2cm 침지·담당·응급팀 호출';
    if (S.calc) return '시간당 110mL — 100mL/h 이상 지속 시 출혈 평가 보고 예정';
    if (S.allergy) return '접착제 알레르기 보고 — 저자극·비접착 드레싱 변경·감염 감별';
    if (S.copd) return 'SpO₂ 88% 저산소 보고 — 반좌위·처방 저유량 산소·흉관 기능 확인';
    if (S.peds) return '소아 흉관 만지기 — 보호자와 함께 손 막기·고정 확인·자세 안정 후 담당 보고';
    if (S.pain) return '통증·기침 거부 — 통증 사정·진통제 처방 확인·베개로 절개부 지지 후 기침·심호흡 교육';
    return '이상 소견 없음 — 보고 사항 없음';
  }
  function respTextOf() {
    if (S.bleed) return '선홍색 혈성 1시간 ' + S.total + ' mL(≥200mL/h) — 활동성 출혈 의심: 배액량·색 기록·활력징후 확인·담당 즉시 보고, 수액·수혈 준비';
    if (S.dislodge) return '흉관 완전 이탈 — 즉시 바셀린 거즈 3면 밀폐·담당·응급팀 호출(다시 밀어 넣지 않음), 이상 반응 관찰 중';
    if (S.disconnect) return '연결 분리 — 배액관 끝을 멸균 생리식염수 2cm에 침지·담당·응급팀 호출, 이상 반응 관찰 중';
    if (S.tipped) return '배액병 전도/파손 — 새 3챔버 밀폐 배액병 교체·멸균 증류수 수봉실 재연결, 이상 반응 없음';
    if (S.leak) return '호기 시 지속 기포' + (S.emphysema ? '·흉부 목 피하기종' : '') + ' — 공기 누출 의심: 시스템 연결·꺾임·흉관 위치 확인 후 담당 즉시 보고';
    if (S.calc) return '3시간 330mL(장액혈성) → 시간당 110mL로 계산, 추세·색·활력징후 확인, 이상 반응 없음';
    if (S.allergy) return '드레싱 주변 접착제 알레르기(발진·물집) — 저자극·비접착(실리콘) 드레싱으로 변경·감염과 감별 보고';
    if (S.copd) return 'SpO₂ 88% 저산소 — 반좌위·처방 저유량 산소(1~2L/min) 적용, 흉관 기능·호흡음 확인 후 담당 보고';
    if (S.peds) return '소아 — 보호자와 함께 손을 부드럽게 막고 흉관 고정·위치 확인 후 자세 안정, 이상 반응 없음';
    if (S.pain) return '통증으로 기침·심호흡 거부 — 통증 사정·진통제 확인·베개로 절개부 지지 후 기침·심호흡 격려, 이상 반응 없음';
    return tubeLabel() + ' ' + S.site + ' · 배액 ' + S.color + ' ' + S.rate + ' mL/h · 수봉실 파동 정상 · 흡인압 −20cmH₂O · 삽입 부위 특이소견 없음 — 흉관 관리 중 통증·이상 반응 없음';
  }
  function recordRespList() {
    var first = respTextOf();
    var out = [first];
    RECORD_RESPS_UI.forEach(function (t) { if (t !== first && out.indexOf(t) < 0) out.push(t); });
    return out;
  }
  function recordHTML() {
    var r = S.record, p = S.patient;
    var RCHECKS = recordChecks();
    var doneN = r.checks.filter(Boolean).length;
    var h = '<div class="ct-cover" id="ct-rec-cover"><div class="ct-record">' +
      '<div class="ct-rec-hd"><b>🗒 간호기록지 · 흉관 배액(Chest tube) 관리</b><span class="stamp">' + stampText() + '</span><button type="button" class="x" data-act="ct-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;color:#24383c;">×</button></div>' +
      '<div class="ct-rec-body">' +
        '<div class="ct-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="ct-rec-cc"><span>주호소(c.c)</span><b>' + esc(ccLine()) + '</b></div>' +
        '<div class="ct-rec-sec"><div class="lb">흉관 배액(Chest tube) 관리 기록 <em>직접 확인·수행한 내용</em></div><div class="ct-rec-grid">' +
          '<div class="ct-rec-field"><span>처방 · 진단</span><b>' + esc(rxSummary()) + ' · ' + esc(p.dx) + '</b></div>' +
          '<div class="ct-rec-field"><span>시행 시각</span><b>' + esc(S.times.measured || '—') + '</b></div>' +
          '<div class="ct-rec-field"><span>흉관 · 삽입 부위</span><b>' + esc(tubeLabel()) + ' · ' + esc(S.site) + '</b></div>' +
          '<div class="ct-rec-field"><span>배액병</span><b>' + esc(bottleLabel()) + ' · 가슴보다 20~40cm 낮게 수직·바닥에 안정</b></div>' +
          '<div class="ct-rec-field"><span>수봉실 파동 · 공기 누출</span><b>' + esc(sealDesc()) + '</b></div>' +
          '<div class="ct-rec-field"><span>배액량 · 성상 · 누적</span><b>' + esc(drainDesc()) + '</b></div>' +
          '<div class="ct-rec-field"><span>흡인압</span><b>' + esc(suctionDesc()) + '</b></div>' +
          '<div class="ct-rec-field"><span>삽입 부위 · 피하기종</span><b>' + esc(siteDesc()) + '</b></div>' +
          '<div class="ct-rec-field"><span>V/S · SpO₂</span><b>' + esc(vitalsText()) + '</b></div>' +
          '<div class="ct-rec-field"><span>응급 상황 대응</span><b>' + esc(emergDesc()) + '</b></div>' +
          '<div class="ct-rec-field"><span>보고 여부</span><b>' + esc(reportDesc()) + '</b></div>' +
          '<div class="ct-rec-field"><span>대상자 반응 · 합병증</span><b>' + esc(respTextOf()) + '</b></div>' +
          '<div class="ct-rec-field"><span>마무리</span><b>오염 물품 의료폐기물통 분리배출 · 체위 정리 · 배액병 가슴 아래 유지·관 당기지 않기·심호흡/기침 격려·이상 시 즉시 보고 교육 · 마무리 손위생(6단계)</b></div>' +
        '</div></div>' +
        '<div class="ct-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RCHECKS.length + '</em></div><div class="ct-rec-checks">';
    RCHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="ct-rec-check' + (on ? ' on' : '') + '" data-act="ct-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="ct-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="ct-rec-resps">';
    recordRespList().forEach(function (t) { h += '<button type="button" class="ct-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="ct-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="ct-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="ct-rec-note" id="ct-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="ct-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="ct-rec-submit"' + (doneN === RCHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var h = '<div class="ct-cover" id="ct-res-cover"><div class="ct-result">' +
      '<div class="ct-res-top">' +
        '<div class="ct-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="ct-res-title"><div class="k">확장 임상 술기 26번 · 흉관 배액(Chest tube) 관리</div><h2>26 흉관 배액(Chest tube) 관리</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="ct-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="ct-res-body">' +
        '<div class="ct-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="ct-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="ct-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="ct-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="ct-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="ct-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      '<div class="ct-res-ft"><button type="button" class="retry" data-act="ct-retry">다시 연습하기</button><button type="button" class="exit" data-act="ct-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="ct-cover ct-exitcover" id="ct-exitcover"><div class="ct-exitcard" role="dialog" aria-modal="true" aria-labelledby="ct-exit-title">' +
      '<div class="ct-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="ct-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="ct-exit-actions"><button type="button" class="stay" data-act="ct-exit-stay">계속 연습</button><button type="button" class="leave" data-act="ct-exit-leave">나가기</button></div>' +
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
    var __hi = M.refs.fx.querySelector('#ct-hyg-img');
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
    if (id === 'system') S.system = newSystem();
    if (id === 'seal') S.seal = newSeal();
    if (id === 'drain') S.drain = newDrain();
    if (id === 'suction') S.suction = newSuction();
    if (id === 'site') S.wound = newSite();
    if (id === 'emerg') S.emerg = newEmerg();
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
    if (i === 5 && !S.times.measured) S.times.measured = hhmmNow();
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(26, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(), aborted: '',
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(26, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__CTSIM_SESSION = { key: (window.__CTSIM_SESSION && window.__CTSIM_SESSION.key) || '26ct|practice', S: S };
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
    M.homeBtn = M.root.querySelector('.ct-home');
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
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'ct-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
  function dragIcon(k) {
    if (k === 'band') return 'band';
    if (k === 'curtain') return 'curtain';
    if (k === 'steth') return 'steth';
    if (k === 'spo2') return 'spo2';
    if (k === 'cleangloves' || k === 'wasteglove') return 'gloves';
    if (k === 'distwater') return 'distwater';
    if (k === 'tapwater') return 'tapbottle';
    if (k === 'occlgauze') return 'gauze';
    if (k === 'broadtape') return 'tape';
    if (k === 'vaseline') return 'vaseline';
    if (k === 'salinecup') return 'salinecup';
    if (k === 'sparebottle') return 'chestbottle';
    if (k === 'wasteold') return 'oldgauze';
    return 'box';
  }
  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'ct-hyg-cover') { closeHyg(); return; }
    if (t.id === 'ct-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.ct-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.ct-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#ct-fx')) return;
    if (S.complete && t.closest && t.closest('#ct-frame')) return;
    if (S.done) return;
    if (t.closest && t.closest('.ct-tray-item')) return;
    var i = curStepIdx(), id = STEPS[i].id;
    /* ── 무대 드래그 아이템 ── */
    var di = t.closest && t.closest('.ct-ditem');
    if (di) {
      if (S.complete) return;
      var dk = di.getAttribute('data-drag');
      if (dk) { S.drag = { mode: 'ditem', k: dk, x0: e.clientX, y0: e.clientY, moved: false, icon: dragIcon(dk) }; try { e.preventDefault(); } catch (erJ) {} return; }
    }
    /* ── 슬라이더 (높이 cm · 배액량 mL · 흡인압 cmH₂O) ── */
    var slEl = t.closest && t.closest('.ct-vknob, .ct-vtrack');
    if (slEl) {
      var m0 = /^ct-([a-z]+)track$/.exec(slEl.id || '');
      var kind = slEl.getAttribute('data-sl') || (m0 ? m0[1] : '');
      if (kind === 'height') {
        if (id !== 'system' || S.system.heightOk) return;
        S.drag = { mode: 'sl', kind: kind };
        sliderFromClient(kind, e.clientX);
        try { e.preventDefault(); } catch (erN) {}
        return;
      }
      if (kind === 'drain') {
        if (id !== 'drain' || S.drain.volOk) return;
        S.drag = { mode: 'sl', kind: kind };
        sliderFromClient(kind, e.clientX);
        try { e.preventDefault(); } catch (erN2) {}
        return;
      }
      if (kind === 'pres') {
        if (id !== 'suction' || S.suction.presOk) return;
        S.drag = { mode: 'sl', kind: kind };
        sliderFromClient(kind, e.clientX);
        try { e.preventDefault(); } catch (erN3) {}
        return;
      }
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
    var d = S.drag; if (!d) return;
    if (d.mode === 'sl') { S.drag = null; sliderCheck(d.kind); return; }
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
    if (t.id === 'ct-rec-note' && S.record) { S.record.note = t.value; return; }
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'ct-exitcover' || (tgtC.classList && tgtC.classList.contains('ct-cover')))) return;
    }
    if (e.target && e.target.id === 'ct-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#ct-emr') && !e.target.closest("[data-act='ct-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#ct-emr') && !e.target.closest("[data-act='ct-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var trIt = e.target.closest && e.target.closest('.ct-tray-item');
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
    if (act === 'ct-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'ct-exit-stay') { stayInSim(); return; }
    if (act === 'ct-exit-leave') { exitToHome(); return; }
    if (act === 'ct-count-skip') { skipCountdown(); return; }
    if (act === 'ct-retry') { retry(); return; }
    if (act === 'ct-exit') { exitToHome(); return; }
    if (act === 'ct-hyg') {
      var mth = el ? el.getAttribute('data-m') : 'soap';
      if (id === 'check') openHyg('main', mth);
      else if (id === 'finish') openHyg('fin', mth);
      else toast('이 단계에서는 상단 손위생 버튼이 필요하지 않아요', 'info');
      return;
    }
    if (act === 'ct-hyg-fin') { if (id !== 'finish') return; openHyg('fin', 'soap'); return; }
    if (act === 'ct-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'ct-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'ct-hyg-close') { closeHyg(); return; }
    if (act === 'ct-hyg-start') { hygStart(); return; }
    if (S.complete) return;

    /* ── 1/11 물품 준비 ── */
    if (act === 'ct-prep-done') {
      if (id !== 'prep') return;
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var missP = S.items.filter(function (it) { return it.ok && !S.prep.selMap[it.i]; });
      if (S.prep.sel.length < okN) { addErr('prep-miss', '물품 준비 누락 — ' + (missP[0] ? missP[0].name : '필수 물품') + ' 등 ' + missP.length + '개가 빠졌어요 (−2)', 'prep-miss', 2); return; }
      completeStep('물품 준비 완료'); return;
    }
    /* ── 2/11 손위생·대상자 확인·설명·호흡/증상·SpO₂·V/S 사정 ── */
    if (act === 'ct-ask') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
      var ak = el.getAttribute('data-k'); S.check.ask = ak;
      if (ak === 'open') { S.check.askOk = true; fx('tap'); toast('개방형 질문 ✓ — “성함이 어떻게 되세요?”', 'ok'); }
      else { S.check.askOk = false; addErr('ask-closed', '폐쇄형 질문 — “OOO 님이세요?”라고 물으면 동명이인·대상자 오인을 막을 수 없습니다. 개방형 질문으로 성함을 확인합니다 (−2)', 'ask-closed', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-ck') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
      var ck = el.getAttribute('data-k');
      if (S.check[ck]) return;
      S.check[ck] = true; fx('tap');
      if (ck === 'explain') toast('목적·절차·손 들기 수신호 약속 ✓ — 불편하면 손을 들도록 안내', 'ok');
      else if (ck === 'symptom') { if (S.copd) toast('⚠ “숨이 차고 답답해요” — SpO₂·V/S 확인 필요!', 'warn'); else toast('호흡곤란·흉통·발열 등 증상 없음 ✓', 'ok'); }
      else if (ck === 'vitals') { if (S.copd) toast('⚠ ' + vitalsText() + ' — SpO₂ 88% 저산소!', 'warn'); else toast('SpO₂·V/S 측정 ✓ — ' + vitalsText(), 'ok'); }
      else if (ck === 'rx') toast('흉관 확인 ✓ — ' + S.tube + ' · ' + S.site + ' · 처방 흡인압 −20cmH₂O', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-ev') {
      if (id !== 'check' || !checkEvType()) return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
      if (!checkEvRevealed()) return;
      var ek = el.getAttribute('data-k'); S.check.ev = ek;
      if (ek === checkEvGood()) {
        S.check.evOk = true; fx('ok'); S.times.reported = hhmmNow();
        toast('반좌위·처방 저유량 산소(1~2L/min)·흉관 기능 확인·담당 보고 ✓', 'ok');
      } else {
        S.check.evOk = false;
        var emsg;
        if (ek === 'higho2') emsg = '고농도 산소를 줌 — COPD는 CO₂ 저류 위험이 있어 처방된 저유량 산소(1~2L/min)를 적용해야 합니다. 반좌위·흉관 기능 확인·보고 (−2)';
        else if (ek === 'clamp') emsg = '흉관을 clamp함 — 긴장성 기흉 위험이 큽니다. 흉관 기능·호흡음을 확인하고 담당에게 보고합니다 (−2)';
        else emsg = '앙와위로 눕힘 — 호흡곤란이 악화됩니다. 반좌위로 안정시키고 저유량 산소·흉관 기능 확인·보고 (−2)';
        addErr('ev-wrong', emsg, 'ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '손위생 누락 — 대상자 확인 전 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'check-hyg', 2); return; }
      var cmiss = [];
      if (!S.check.askOk) cmiss.push('개방형 질문'); if (!S.check.wri) cmiss.push('입원팔찌↔처방 대조');
      if (!S.check.explain) cmiss.push('설명·수신호'); if (!S.check.symptom) cmiss.push('호흡곤란·흉통 사정');
      if (!S.check.vitals) cmiss.push('SpO₂·V/S 측정'); if (!S.check.rx) cmiss.push('흉관·배액병 확인');
      if (cmiss.length) { addErr('check-miss', '대상자 확인·사정 누락 — ' + cmiss.join(' · ') + ' (−2)', 'check-miss', 2); return; }
      if (checkEvType() && !S.check.evOk) { addErr('check-ev', '고령 COPD·저산소 대응 누락 — 반좌위·처방 저유량 산소·흉관 기능 확인·담당 보고가 필요합니다 (−2)', 'check-ev', 2); return; }
      completeStep('손위생·대상자 확인·설명·호흡/증상·SpO₂·V/S 사정 완료'); return;
    }
    /* ── 3/11 반좌위·프라이버시·청진·SpO₂·청결 장갑 ── */
    if (act === 'ct-pos') {
      if (id !== 'protect') return;
      if (S.protect.position) return;
      S.protect.position = true; fx('tap');
      if (pedsActive()) toast('⚠ 편안한 반좌위(30~45°)·노출 ✓ — 소아: 보호자와 함께 손 막기·고정 확인 필요!', 'warn');
      else toast('편안한 반좌위(30~45°)·삽입 부위 노출 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-pev') {
      if (id !== 'protect' || !pedsActive()) return;
      if (!pedsRevealed()) return;
      var pk = el.getAttribute('data-k'); S.protect.ev = pk;
      if (pk === pedsGood()) {
        S.protect.evOk = true; fx('ok');
        toast('보호자와 함께 아이 손 막기·흉관 고정·위치 확인·자세 안정 ✓', 'ok');
      } else {
        S.protect.evOk = false;
        var pmsg;
        if (pk === 'ignore') pmsg = '아이를 그냥 두고 봄 — 아이가 관을 만져 이탈·손상 위험이 큽니다. 보호자와 함께 손을 부드럽게 막고 고정·위치를 확인합니다 (−2)';
        else if (pk === 'hand') pmsg = '튜브를 아이 손에 맡김 — 이탈·손상 위험이 큽니다. 보호자와 함께 손을 부드럽게 막고 고정·위치를 확인한 뒤 자세를 안정시킵니다 (−2)';
        else pmsg = '억지로 세게 누름 — 통증·손상·거부가 심해집니다. 보호자와 함께 부드럽게 손을 막고 자세를 안정시킵니다 (−2)';
        addErr('pev-wrong', pmsg, 'pev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-protect-done') {
      if (id !== 'protect') return;
      var pm = [];
      if (!S.protect.position) pm.push('편안한 반좌위·노출'); if (!S.protect.curtain) pm.push('프라이버시(커튼·스크린)');
      if (!S.protect.steth) pm.push('청진(호흡음)'); if (!S.protect.spo2) pm.push('SpO₂ 측정'); if (!S.protect.glove) pm.push('청결 장갑');
      if (pm.length) { addErr('protect-miss', '반좌위·프라이버시·청진·SpO₂·청결 장갑 누락 — ' + pm.join(' · ') + ' (−2)', 'protect-miss', 2); return; }
      if (pedsActive() && !S.protect.evOk) { addErr('protect-ev', '소아 대응 누락 — 보호자와 함께 손 막기·고정 확인·자세 안정이 필요합니다 (−2)', 'protect-ev', 2); return; }
      completeStep('반좌위·프라이버시·청진·SpO₂·청결 장갑 완료'); return;
    }
    /* ── 4/11 배액 시스템 위치·높이·연결 점검 ── */
    if (act === 'ct-sys') {
      if (id !== 'system') return;
      var sk = el.getAttribute('data-k');
      if (S.system[sk]) return;
      S.system[sk] = true; fx('tap');
      if (sk === 'seal') toast('흉관–연결관–배액병 연결부 밀폐 확인 ✓', 'ok');
      else if (sk === 'kink') toast('배액관 꺾임·압박·늘어짐(dependent loop) 없음 ✓', 'ok');
      else toast('배액병 수직·바닥에 안정 ✓ — 넘어지지 않게 배치', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-sys-trap') {
      if (id !== 'system') return;
      var stk = el.getAttribute('data-k'); S.system[stk] = true;
      var smsg;
      if (stk === 'up') smsg = '배액병을 가슴 위로 올림 — 배액이 역류해 기흉·흡인 위험이 큽니다. 배액병은 가슴보다 20~40cm 낮게 둡니다 (−2)';
      else if (stk === 'shake') smsg = '배액병을 흔듦 — 역류·통증·기흉 위험이 있습니다. 배액병은 움직이지 않게 바닥에 안정되게 둡니다 (−2)';
      else smsg = '배액병을 눕힘 — 수봉실 밀폐가 깨져 기포 판정이 불가능하고 공기 유입 위험이 있습니다. 수직으로 세워 바닥에 둡니다 (−2)';
      addErr('sys-trap', smsg, 'sys-trap-' + stk, 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-system-done') {
      if (id !== 'system') return;
      if (!S.system.heightOk) { addErr('sys-height', '배액병 높이 오류 — 가슴 높이보다 20~40cm 낮게 둬야 합니다 (현재 ' + S.system.height + ' cm) (−2)', 'sys-height', 2); return; }
      var sym = [];
      if (!S.system.seal) sym.push('연결부 밀폐 확인'); if (!S.system.kink) sym.push('꺾임·늘어짐 확인'); if (!S.system.steady) sym.push('바닥 안정 확인');
      if (sym.length) { addErr('sys-miss', '배액 시스템 점검 누락 — ' + sym.join(' · ') + ' (−2)', 'sys-miss', 2); return; }
      completeStep('배액병 높이·연결·꺾임·안정 점검 완료'); return;
    }
    /* ── 5/11 수봉실(Water seal) 수위·호흡성 변동·공기 누출 ── */
    if (act === 'ct-seal') {
      if (id !== 'seal') return;
      if (!S.seal.filled) { toast('먼저 [멸균 증류수]를 수봉실로 끌어다 채우세요', 'info'); return; }
      var slk = el.getAttribute('data-k');
      if (S.seal[slk]) return;
      S.seal[slk] = true; fx('tap');
      if (slk === 'level') toast('수봉실 수위 2cm 기준선·밀폐 확인 ✓', 'ok');
      else if (slk === 'tidal') toast('호흡성 변동(tidaling) ✓ — 호흡에 따라 수면이 부드럽게 출렁임(정상)', 'ok');
      else { if (S.leak) toast('⚠ 기침·움직임 없이 지속 기포 — 공기 누출 의심!', 'warn'); else toast('지속 기포 없음 ✓ — 정상', 'ok'); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-seal-trap') {
      if (id !== 'seal') return;
      if (!S.seal.filled) return;
      var stk2 = el.getAttribute('data-k'); S.seal[stk2] = true;
      var smsg2;
      if (stk2 === 'clampT') smsg2 = '기포가 보인다고 배액관을 clamp함 — 공기가 빠져나가지 못해 긴장성 기흉·심정지 위험이 큽니다. 연결·꺾임·흉관 위치를 확인하고 보고합니다 (−2)';
      else smsg2 = '물을 더 부어 넘치게 함 — 밀폐 시스템이 오염되고 기포 판정이 불가능해집니다. 기준선 2cm까지만 채웁니다 (−2)';
      addErr('seal-trap', smsg2, 'seal-trap-' + stk2, 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-seal-ev') {
      if (id !== 'seal' || !sealEvType()) return;
      if (!sealEvRevealed()) return;
      var sek = el.getAttribute('data-k'); S.seal.ev = sek;
      if (sek === sealEvGood()) {
        S.seal.evOk = true; fx('ok'); S.times.reported = hhmmNow();
        toast('공기 누출 — 시스템 연결·꺾임·흉관 위치 확인 후 담당 즉시 보고 ✓', 'ok');
      } else {
        S.seal.evOk = false;
        var smsg3;
        if (sek === 'normal') smsg3 = '지속 기포를 정상으로 판단하고 기록하지 않음 — 공기 누출을 놓칩니다. 연결·꺾임·흉관 위치를 확인하고 보고합니다 (−2)';
        else if (sek === 'clamp') smsg3 = '배액관을 clamp해 기포를 멈춤 — 긴장성 기흉·심정지 위험이 큽니다. clamp하지 말고 보고합니다 (−2)';
        else smsg3 = '물을 더 부어 넘치게 함 — 밀폐 시스템 오염·기포 판정 불가. 기준선까지만 유지합니다 (−2)';
        addErr('seal-ev-wrong', smsg3, 'seal-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-seal-done') {
      if (id !== 'seal') return;
      if (!S.seal.filled) { addErr('seal-fill', '수봉실 채우기 누락 — [멸균 증류수]를 수봉실에 2cm까지 채워야 합니다 (−2)', 'seal-fill', 2); return; }
      var slm = [];
      if (!S.seal.level) slm.push('수위 2cm 확인'); if (!S.seal.tidal) slm.push('호흡성 변동(tidaling)'); if (!S.seal.bubble) slm.push('지속 기포 관찰');
      if (slm.length) { addErr('seal-miss', '수봉실 확인 누락 — ' + slm.join(' · ') + ' (−2)', 'seal-miss', 2); return; }
      if (sealEvType() && !S.seal.evOk) { addErr('seal-ev-miss', '공기 누출 대응 누락 — 시스템 연결·꺾임·흉관 위치 확인 후 담당 즉시 보고가 필요합니다 (−2)', 'seal-ev-miss', 2); return; }
      completeStep('수봉실 수위·호흡성 변동·공기 누출 확인 완료'); return;
    }
    /* ── 6/11 배액량 눈금·색·양상·배액 급증 보고 ── */
    if (act === 'ct-col') {
      if (id !== 'drain') return;
      var ck2 = el.getAttribute('data-k'); S.drain.color = ck2;
      if (ck2 === drainColorCorrect()) { S.drain.colorOk = true; fx('tap'); toast('배액 색·양상: ' + COLOR_LABEL[ck2] + ' ✓', 'ok'); }
      else {
        S.drain.colorOk = false;
        addErr('drain-color', '배액 색·양상 오기 — 실제 배액은 ' + S.color + '입니다. 색·양상을 정확히 기록합니다 (−2)', 'drain-color', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-drain') {
      if (id !== 'drain') return;
      var drk = el.getAttribute('data-k');
      if (drk === 'read') {
        if (S.drain.read) return;
        S.drain.read = true; fx('tap'); toast('배액실 액면 눈금 ' + S.total + ' mL ✓ — 슬라이더를 맞추세요', 'ok');
      } else if (drk === 'compare') {
        if (!S.drain.volOk || !S.drain.colorOk) { toast('먼저 눈금 읽기·배액량·색·양상을 완료하세요', 'info'); return; }
        if (S.drain.compare) return;
        S.drain.compare = true; fx('tap');
        if (S.bleed) toast('⚠ 이전 누적과 비교 — 선홍색 다량 배액 급증!', 'warn');
        else toast('이전 누적과 비교 ✓ — 급증·감소 추세 확인', 'ok');
      } else if (drk === 'rate') {
        if (!S.drain.volOk || !S.drain.colorOk) { toast('먼저 눈금 읽기·배액량·색·양상을 완료하세요', 'info'); return; }
        if (S.drain.rate) return;
        S.drain.rate = true; fx('tap');
        if (S.bleed) toast('⚠ ' + S.rate + ' mL/h — 선홍색 다량 배액(≥100~150mL/h), 즉시 보고 대상!', 'warn');
        else if (S.calc) toast('3시간 ' + S.total + 'mL — 시간당으로 계산해 확인하세요!', 'warn');
        else toast('시간당 ' + S.rate + ' mL/h ✓ — 100~150mL/h 이상 지속 시 즉시 보고', 'ok');
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-drain-trap') {
      if (id !== 'drain') return;
      S.drain.empty = true;
      addErr('drain-trap', '배액통을 비워 더 빠르게 빼냄 — 밀폐 시스템이 깨져 공기 유입·감염·출혈 악화 위험이 있습니다. 배액통은 임의로 비우지 않습니다 (−2)', 'drain-trap-empty', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-drain-ev') {
      if (id !== 'drain' || !drainEvType()) return;
      if (!drainEvRevealed()) return;
      var dek = el.getAttribute('data-k'); S.drain.ev = dek;
      if (dek === drainEvGood()) {
        S.drain.evOk = true; fx('ok'); S.times.reported = hhmmNow();
        if (drainEvType() === 'bleed') toast('활동성 출혈 — 기록·V/S 확인·즉시 보고·수액/수혈 준비 ✓', 'ok');
        else toast('시간당 110mL (330 ÷ 3) ✓ — 추세·색·V/S 확인·보고 기준', 'ok');
      } else {
        S.drain.evOk = false;
        var dmsg;
        if (drainEvType() === 'bleed') {
          if (dek === 'normal') dmsg = '정상이라며 기록하지 않음 — 선홍색 다량 배액은 활동성 출혈: 기록·V/S 확인·즉시 보고·수액/수혈 준비가 필요합니다 (−2)';
          else if (dek === 'empty') dmsg = '배액통을 비워 더 빠르게 빼냄 — 밀폐가 깨지고 출혈이 악화됩니다. 기록·V/S 확인·즉시 보고 (−2)';
          else dmsg = '배액관을 잠금 — 혈흉·긴장성 기흉이 악화됩니다. clamp 금지·기록·즉시 보고·수액/수혈 준비 (−2)';
        } else {
          if (dek === '330') dmsg = '3시간 값을 그대로 330mL/h로 보고함 — 시간당으로 계산해야 합니다 (330 ÷ 3 = 110mL/h) (−2)';
          else if (dek === 'none') dmsg = '배액량을 계산하지 않음 — 시간당 배액량과 추세 평가가 필요합니다 (−2)';
          else dmsg = '정상이라며 기록하지 않음 — 색·추세·활력징후 확인과 보고 기준이 필요합니다 (−2)';
        }
        addErr('drain-ev-wrong', dmsg, 'drain-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-drain-done') {
      if (id !== 'drain') return;
      if (!S.drain.volOk) {
        if (S.drain.volSet) addErr('drain-vol', '배액량 판정 오류 — 슬라이더 값(' + S.drain.vol + ' mL)이 배액실 눈금(' + S.total + ' mL)과 다릅니다 (−2)', 'drain-vol', 2);
        else addErr('drain-vol', '배액량 측정 누락 — 배액실 눈금을 읽고 슬라이더로 배액량(mL)을 맞춰야 합니다 (−2)', 'drain-vol', 2);
        return;
      }
      if (!S.drain.colorOk) {
        addErr('drain-color-miss', '배액 색·양상 기록 오류 — ' + (S.drain.color ? '실제 배액은 ' + S.color + '입니다' : '색·양상을 기록해야 합니다') + ' (−2)', 'drain-color-miss', 2); return;
      }
      var drm = [];
      if (!S.drain.compare) drm.push('이전 누적과 비교'); if (!S.drain.rate) drm.push('시간당 배액량 확인');
      if (drm.length) { addErr('drain-miss', '배액량·추세 확인 누락 — ' + drm.join(' · ') + ' (−2)', 'drain-miss', 2); return; }
      if (drainEvType() && !S.drain.evOk) { addErr('drain-ev-miss', (drainEvType() === 'bleed' ? '활동성 출혈 대응 누락 — 기록·V/S 확인·즉시 보고·수액/수혈 준비가 필요합니다' : '배액량 계산 대응 누락 — 시간당 110mL로 계산하고 추세·색·V/S를 확인해야 합니다') + ' (−2)', 'drain-ev-miss', 2); return; }
      completeStep('배액량·색·양상·추세 확인 완료'); return;
    }
    /* ── 7/11 흡인압(Suction control) 확인 ── */
    if (act === 'ct-suc') {
      if (id !== 'suction') return;
      var suk = el.getAttribute('data-k');
      if (S.suction[suk]) return;
      S.suction[suk] = true; fx('tap');
      if (suk === 'order') toast('처방 흡인압 −20cmH₂O·벽 흡인 조절기 설정 확인 ✓', 'ok');
      else if (suk === 'bubble') toast('흡인압 조절실 기포 정도 정상 ✓ — 과도한 기포·물 넘침 없음', 'ok');
      else toast('배액실·수봉실 수위·연결관 밀폐 재확인 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-suc-trap') {
      if (id !== 'suction') return;
      S.suction.over = true;
      addErr('suc-trap', '흡인압을 최대로 올림 — 처방 압력을 초과하면 폐·조직 손상 위험이 있습니다. 처방된 흡인압(−20cmH₂O)을 유지합니다 (−2)', 'suc-trap-over', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-suction-done') {
      if (id !== 'suction') return;
      if (!S.suction.presOk) { addErr('suc-pres', '흡인압 오류 — 처방 −20cmH₂O에 맞춰야 합니다 (현재 ' + fmtPres(S.suction.pres) + ' cmH₂O) (−2)', 'suc-pres', 2); return; }
      var sum2 = [];
      if (!S.suction.order) sum2.push('처방·조절기 확인'); if (!S.suction.bubble) sum2.push('기포 정도 확인'); if (!S.suction.seal) sum2.push('수위·밀폐 재확인');
      if (sum2.length) { addErr('suc-miss', '흡인압 확인 누락 — ' + sum2.join(' · ') + ' (−2)', 'suc-miss', 2); return; }
      completeStep('흡인압·기포 정도·밀폐 재확인 완료'); return;
    }
    /* ── 8/11 삽입 부위 사정·밀폐 드레싱·고정 ── */
    if (act === 'ct-site') {
      if (id !== 'site') return;
      var sik = el.getAttribute('data-k');
      if (S.wound[sik]) return;
      S.wound[sik] = true; fx('tap');
      if (sik === 'dressing') toast('밀폐 드레싱 건조·밀폐 유지 확인 ✓', 'ok');
      else if (sik === 'inflamed') { if (S.allergy) toast('⚠ 드레싱 주변 발진·물집 — 접착제 알레르기 의심!', 'warn'); else if (S.leak) toast('⚠ 드레싱 주위 거품 — 공기 누출 의심!', 'warn'); else toast('발적·삼출·공기 누출 없음 ✓', 'ok'); }
      else if (sik === 'subq') { if (S.emphysema) toast('⚠ 피하기종(뽀드득거림) 촉진 — 공기 누출 악화, 보고 필요!', 'warn'); else toast('피하기종 없음 ✓', 'ok'); }
      else toast('흉관 고정(봉합사·테이프) 견고함 ✓ — 관 당김 없음', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-site-trap') {
      if (id !== 'site') return;
      S.wound.clampT = true;
      addErr('site-trap', '삽입 부위 확인 중 임의로 흉관을 clamp함 — 공기가 빠져나가지 못해 긴장성 기흉 위험이 큽니다. clamp하지 않습니다 (−2)', 'site-trap-clamp', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-site-ev') {
      if (id !== 'site' || !siteEvType()) return;
      if (!siteEvRevealed()) return;
      var siek = el.getAttribute('data-k'); S.wound.ev = siek;
      if (siek === siteEvGood()) {
        S.wound.evOk = true; fx('ok');
        toast('저자극·비접착(실리콘) 드레싱으로 변경·감염과 감별·담당 보고 ✓', 'ok');
      } else {
        S.wound.evOk = false;
        var simsg;
        if (siek === 'wider') simsg = '같은 드레싱을 더 넓게 붙임 — 알레르기가 악화됩니다. 저자극·비접착(실리콘) 드레싱으로 변경하고 보고합니다 (−2)';
        else if (siek === 'alcohol') simsg = '발진 부위를 알코올로 문지름 — 자극이 심해집니다. 저자극·비접착 드레싱으로 변경·감별·보고 (−2)';
        else simsg = '드레싱을 떼고 공기 중에 둠 — 감염 위험이 큽니다. 저자극·비접착 드레싱으로 변경합니다 (−2)';
        addErr('site-ev-wrong', simsg, 'site-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-site-done') {
      if (id !== 'site') return;
      var sim = [];
      if (!S.wound.dressing) sim.push('밀폐 드레싱 확인'); if (!S.wound.inflamed) sim.push('발적·삼출 확인');
      if (!S.wound.subq) sim.push('피하기종 촉진'); if (!S.wound.fix) sim.push('흉관 고정 확인');
      if (sim.length) { addErr('site-miss', '삽입 부위 사정 누락 — ' + sim.join(' · ') + ' (−2)', 'site-miss', 2); return; }
      if (siteEvType() && !S.wound.evOk) { addErr('site-ev-miss', '접착제 알레르기 대응 누락 — 저자극·비접착 드레싱 변경·감염 감별·보고가 필요합니다 (−2)', 'site-ev-miss', 2); return; }
      if (!S.wound.drag) { addErr('site-dress', '밀폐 드레싱 누락 — 드레싱 아이템을 삽입 부위(점선 구역)로 끌어다 덮어야 합니다 (−2)', 'site-dress', 2); return; }
      if (!S.wound.tape) { addErr('site-tape', '드레싱 고정 누락 — 넓은 반창고·고정 테이프로 3면 밀폐 고정해야 합니다 (−2)', 'site-tape', 2); return; }
      completeStep('삽입 부위 사정·밀폐 드레싱·3면 고정 완료'); return;
    }
    /* ── 9/11 응급 상황 대비·우발 발관/분리 대응 ── */
    if (act === 'ct-em') {
      if (id !== 'emerg' || S.dislodge) return;
      var emk = el.getAttribute('data-k');
      if (S.emerg[emk]) return;
      S.emerg[emk] = true; fx('tap');
      if (emk === 'check') toast('흉관 이탈·연결 분리·배액병 전도/파손 등 응급 상황 없음 ✓', 'ok');
      else toast('담당·응급팀 즉시 호출 보고 체계 확인 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-em-trap') {
      if (id !== 'emerg' || S.dislodge) return;
      S.emerg.clampT = true;
      addErr('em-trap', '응급 대비 중 흉관을 clamp함 — 공기가 빠져나가지 못해 긴장성 기흉 위험이 큽니다. 응급 상황에서도 흉관을 clamp하지 않습니다 (−2)', 'em-trap-clamp', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-em-ev') {
      if (id !== 'emerg' || !emergEvType()) return;
      var emev = el.getAttribute('data-k'); S.emerg.ev = emev;
      if (emev === emergEvGood()) {
        S.emerg.evOk = true; fx('ok'); S.times.reported = hhmmNow();
        toast('즉시 바셀린 거즈 3면 밀폐·담당·응급팀 호출 ✓ — 다시 밀어 넣지 않음', 'ok');
      } else {
        S.emerg.evOk = false;
        var emmsg;
        if (emev === 'leave') emmsg = '개방부를 그대로 둠 — 긴장성 기흉·쇼크 위험이 큽니다. 즉시 바셀린 거즈로 3면 밀폐하고 담당·응급팀을 호출합니다 (−2)';
        else if (emev === 'reinsert') emmsg = '빠진 흉관을 다시 밀어 넣음 — 감염·폐 손상 위험이 큽니다. 다시 넣지 말고 개방부를 3면 밀폐합니다 (−2)';
        else emmsg = '환자를 앉혀 걷게 함 — 저산소·쇼크 위험이 큽니다. 즉시 3면 밀폐·응급팀 호출 (−2)';
        addErr('emerg-ev-wrong', emmsg, 'emerg-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-emerg-done') {
      if (id !== 'emerg') return;
      if (S.dislodge) {
        if (!S.emerg.evOk) { addErr('emerg-ev-miss', '흉관 이탈 대응 누락 — 즉시 바셀린 거즈 3면 밀폐·담당·응급팀 호출이 필요합니다 (−2)', 'emerg-ev-miss', 2); return; }
        if (!S.emerg.vaseline) { addErr('emerg-vaseline', '바셀린 거즈 3면 밀폐 누락 — [바셀린 거즈]를 삽입구(점선 구역)로 끌어다 덮어야 합니다 (−2)', 'emerg-vaseline', 2); return; }
        completeStep('흉관 이탈 3면 밀폐·응급 대응 완료'); return;
      }
      var emm = [];
      if (!S.emerg.check) emm.push('응급 유무 확인'); if (!S.emerg.report) emm.push('보고 체계 확인');
      if (!S.emerg.vaseline) emm.push('바셀린 거즈→삽입구'); if (!S.emerg.saline) emm.push('생리식염수 컵→튜브 끝'); if (!S.emerg.bottle) emm.push('새 배액병→예비 자리');
      if (emm.length) { addErr('emerg-miss', '응급 상황 대비 누락 — ' + emm.join(' · ') + ' (−2)', 'emerg-miss', 2); return; }
      completeStep('응급 상황 대비·물품 준비 완료'); return;
    }
    /* ── 10/11 체위 정리·교육·점검·분리배출·마무리 손위생 ── */
    if (act === 'ct-fin') {
      if (id !== 'finish') return;
      var ffk = el.getAttribute('data-k');
      if (S.finish[ffk]) return;
      S.finish[ffk] = true; fx('tap');
      if (ffk === 'position') toast('체위 편안하게 정리·배액병 가슴 아래 확인 ✓', 'ok');
      else if (ffk === 'edu') { if (S.pain) toast('⚠ “기침하면 너무 아파요” — 통증으로 기침 거부!', 'warn'); else toast('배액병 가슴 아래 유지·관 당기지 않기·이상 시 즉시 보고·심호흡/기침 격려 교육 ✓', 'ok'); }
      else toast('고정 상태·연결부·배액병 위치 안전 확인 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-fin-trap') {
      if (id !== 'finish') return;
      S.finish.trash = true;
      addErr('fin-trash', '일반 쓰레기통 오분리 — 사용한 장갑·오염 드레싱은 감염성 의료폐기물입니다. 의료폐기물통에 분리배출합니다 (−2)', 'fin-trash', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-fin-ev') {
      if (id !== 'finish' || !finishEvType()) return;
      if (!finishEvRevealed()) return;
      var fek = el.getAttribute('data-k'); S.finish.ev = fek;
      if (fek === finishEvGood()) {
        S.finish.evOk = true; fx('ok');
        toast('통증 정도 사정·진통제 처방 확인·베개로 절개부 지지·기침/심호흡 돕기 ✓', 'ok');
      } else {
        S.finish.evOk = false;
        var femsg;
        if (fek === 'hold') femsg = '기침을 참으라고 함 — 무기폐·폐렴 위험이 큽니다. 통증 사정·진통제 확인·절개부 지지 후 기침·심호흡을 돕습니다 (−2)';
        else if (fek === 'clamp') femsg = '배액관을 잠금 — 긴장성 기흉 위험이 큽니다. clamp하지 않고 절개부를 지지합니다 (−2)';
        else femsg = '진통제 없이 억지로 시킴 — 통증·거부가 심화됩니다. 통증 사정·진통제 확인·절개부 지지 후 돕습니다 (−2)';
        addErr('fin-ev-wrong', femsg, 'fin-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-finish-done') {
      if (id !== 'finish') return;
      var fim = [];
      if (!S.finish.position) fim.push('체위 정리'); if (!S.finish.edu) fim.push('교육'); if (!S.finish.check) fim.push('고정·위치 점검');
      if (!S.finish.waste) fim.push('오염 물품 분리배출'); if (!S.finish.tidy) fim.push('사용한 장갑 분리배출');
      if (S.hygList.fin.count < 1) fim.push('마무리 손위생');
      if (fim.length) { addErr('finish-miss', '체위 정리·교육·분리배출·마무리 누락 — ' + fim.join(' · ') + ' (−2)', 'finish-miss', 2); return; }
      if (finishEvType() && !S.finish.evOk) { addErr('finish-ev-miss', '통증·기침 거부 대응 누락 — 통증 사정·진통제 확인·베개로 절개부 지지·기침 도움이 필요합니다 (−2)', 'finish-ev-miss', 2); return; }
      completeStep('체위 정리·교육·점검·분리배출·마무리 손위생 완료'); return;
    }
    /* ── 11/11 간호기록지 ── */
    if (act === 'ct-open-record') { if (id !== 'finish' && id !== 'recordstep') return; fx('tap'); openRecord(); return; }
    if (act === 'ct-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'ct-rec-check') {
      var ci2 = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.ct-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci2] = !S.record.checks[ci2]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.ct-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'ct-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.ct-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.ct-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'ct-rec-submit') {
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
        if (!p.position) { toast('먼저 [편안한 반좌위] 핫스팟을 누르세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.curtainZone)) { toast('커튼·스크린은 대상자(점선 구역)로 끌어다 프라이버시를 보호하세요', 'info'); return; }
        p.curtain = true; fx('drop'); toast('커튼·스크린으로 프라이버시 보호 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'steth') {
        if (p.steth) return;
        if (!p.curtain) { toast('먼저 커튼·스크린으로 프라이버시를 보호하세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.stethZone)) { toast('청진기는 흉부(점선 구역)로 끌어다 대고 호흡음을 청진하세요', 'info'); return; }
        p.steth = true; fx('drop');
        toast('청진기로 양측 호흡음 청진 ✓' + (S.copd ? ' — 고령 COPD·저산소: 호흡음·흉관 기능 확인 필요' : ' — 양측 호흡음 양호'), 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'spo2') {
        if (p.spo2) return;
        if (!p.steth) { toast('먼저 청진기로 호흡음을 청진하세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.spo2Zone)) { toast('SpO₂ 모니터는 손가락(점선 구역)으로 끌어다 부착하세요', 'info'); return; }
        p.spo2 = true; fx('drop');
        toast('SpO₂ 모니터 부착·측정 ✓ — SpO₂ ' + S.vitals.spo2 + '%' + (S.copd ? ' (저산소 — 반좌위·저유량 산소·보고!)' : ''), S.copd ? 'warn' : 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'cleangloves') {
        if (p.glove) return;
        if (!p.spo2) { toast('먼저 SpO₂를 측정하세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.gloveZone)) { toast('청결 장갑은 간호사 손(점선 구역)으로 끌어다 착용하세요', 'info'); return; }
        p.glove = true; fx('drop'); toast('청결 장갑 착용 ✓ — 흉관·배액병 점검 준비', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'seal') {
      var sl = S.seal;
      if (k === 'distwater') {
        if (sl.filled) return;
        if (!inZone(uv.u, uv.v, POS.sealZone)) { toast('멸균 증류수를 수봉실(점선 구역)로 끌어다 채우세요', 'info'); return; }
        sl.filled = true; fx('drop'); toast('수봉실에 멸균 증류수 2cm 채움 ✓ — 수위·호흡성 변동·기포를 관찰하세요', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'tapwater') {
        if (!inZone(uv.u, uv.v, POS.sealZone)) { toast('수봉실(점선 구역)에는 멸균 증류수만 붓습니다', 'info'); return; }
        sl.tap = true;
        addErr('seal-tap', '수봉실에 수돗물을 채움 — 수봉실에는 반드시 멸균 증류수를 2cm까지 채웁니다. 수돗물은 오염·감염 위험이 있습니다 (−2)', 'seal-tap', 2);
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'site') {
      var s = S.wound;
      if (k === 'occlgauze') {
        if (s.drag) return;
        if (!(s.dressing && s.inflamed && s.subq && s.fix)) { toast('먼저 삽입 부위 사정 핫스팟 4개를 완료하세요', 'info'); return; }
        if (siteEvType() && !s.evOk) { toast('먼저 접착제 알레르기 대응 핫스팟을 고르세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.siteZone)) { toast('드레싱을 삽입 부위(점선 구역)로 끌어다 덮으세요', 'info'); return; }
        s.drag = true; fx('drop'); toast((S.allergy ? '저자극·비접착(실리콘) 드레싱 적용 ✓' : '밀폐 드레싱(바셀린 거즈·멸균 거즈) 적용 ✓'), 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'broadtape') {
        if (s.tape) return;
        if (!s.drag) { toast('먼저 드레싱을 삽입 부위에 덮으세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.tapeZone)) { toast('넓은 반창고·고정 테이프를 드레싱 가장자리(점선 구역)로 끌어다 3면 고정하세요', 'info'); return; }
        s.tape = true; fx('snap'); toast('넓은 반창고·고정 테이프로 3면 밀폐 고정 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'emerg') {
      var em = S.emerg;
      if (k === 'vaseline') {
        if (em.vaseline) return;
        if (S.dislodge && !em.evOk) { toast('먼저 흉관 이탈 대응 핫스팟을 고르세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.insZone)) { toast('바셀린 거즈를 삽입구(점선 구역)로 끌어다 3면 밀폐하세요', 'info'); return; }
        em.vaseline = true; fx('drop');
        toast(S.dislodge ? '바셀린 거즈 3면 밀폐 ✓ — 담당·응급팀 호출' : '흉관 이탈 대비 — 바셀린 거즈 3면 밀폐 준비 ✓', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (S.dislodge) return;
      if (k === 'salinecup') {
        if (em.saline) return;
        if (!inZone(uv.u, uv.v, POS.tubeEndZone)) { toast('멸균 생리식염수 컵을 분리된 튜브 끝(점선 구역)으로 끌어다 2cm 침지를 준비하세요', 'info'); return; }
        em.saline = true; fx('drop'); toast('연결 분리 대비 — 튜브 끝을 멸균 생리식염수 2cm에 침지 준비 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'sparebottle') {
        if (em.bottle) return;
        if (!inZone(uv.u, uv.v, POS.bottleZone)) { toast('새 밀폐 배액병을 예비 자리(점선 구역)로 끌어다 전도·파손·수봉 손실 시 교체를 준비하세요', 'info'); return; }
        em.bottle = true; fx('snap'); toast('전도·파손·수봉 손실 대비 — 새 3챔버 밀폐 배액병 준비 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'finish') {
      var fi = S.finish;
      if (k === 'wasteold') {
        if (fi.waste) return;
        if (!inZone(uv.u, uv.v, POS.finWasteZone)) { toast('오염 물품은 의료폐기물통(점선 구역)으로 끌어다 버리세요', 'info'); return; }
        fi.waste = true; fx('drop'); toast('오염 물품 의료폐기물통 분리배출 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'wasteglove') {
        if (fi.tidy) return;
        if (!inZone(uv.u, uv.v, POS.finWasteZone)) { toast('사용한 장갑은 의료폐기물통(점선 구역)으로 끌어다 분리배출하세요', 'info'); return; }
        fi.tidy = true; fx('drop'); toast('사용한 장갑 의료폐기물통 분리배출 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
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
    var c = S.check, pt = S.protect, sy = S.system, sl = S.seal, dr = S.drain, su = S.suction, si = S.wound, em = S.emerg, fn = S.finish;
    return {
      engine: 'ctsim2', version: VERSION, id: 26, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, caseId: S.caseId, caseNote: S.caseNote, emr: S.emr, rxText: S.rxText, records: S.record.note,
      tube: S.tube, tubeLabel: tubeLabel(), site: S.site, rate: S.rate, color: S.color, total: S.total, hours: S.hours, vitals: Object.assign({}, S.vitals),
      leak: !!S.leak, emphysema: !!S.emphysema, bleed: !!S.bleed, calc: !!S.calc, allergy: !!S.allergy, peds: !!S.peds,
      dislodge: !!S.dislodge, disconnect: !!S.disconnect, tipped: !!S.tipped, pain: !!S.pain, copd: !!S.copd,
      checkEvType: checkEvType(), sealEvType: sealEvType(), drainEvType: drainEvType(), siteEvType: siteEvType(), emergEvType: emergEvType(), finishEvType: finishEvType(),
      times: Object.assign({}, S.times),
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, key: S._hygKey || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { ask: c.ask, askOk: !!c.askOk, wri: !!c.wri, explain: !!c.explain, symptom: !!c.symptom, vitals: !!c.vitals, rx: !!c.rx, ev: c.ev, evOk: !!c.evOk, evType: checkEvType(), evRevealed: checkEvRevealed(), ready: checkReady() },
      protect: { position: !!pt.position, curtain: !!pt.curtain, steth: !!pt.steth, spo2: !!pt.spo2, glove: !!pt.glove, ev: pt.ev, evOk: !!pt.evOk, peds: pedsActive(), evRevealed: pedsRevealed(), ready: protectReady() },
      system: { height: Number(sy.height), heightSet: !!sy.heightSet, heightOk: !!sy.heightOk, seal: !!sy.seal, kink: !!sy.kink, steady: !!sy.steady, up: !!sy.up, shake: !!sy.shake, lie: !!sy.lie, ready: systemReady() },
      seal: { filled: !!sl.filled, tap: !!sl.tap, level: !!sl.level, tidal: !!sl.tidal, bubble: !!sl.bubble, ev: sl.ev, evOk: !!sl.evOk, evType: sealEvType(), evRevealed: sealEvRevealed(), clampT: !!sl.clampT, over: !!sl.over, ready: sealReady() },
      drain: { read: !!dr.read, vol: Number(dr.vol), volSet: !!dr.volSet, volOk: !!dr.volOk, color: dr.color, colorOk: !!dr.colorOk, correct: drainColorCorrect(), compare: !!dr.compare, rate: !!dr.rate, ev: dr.ev, evOk: !!dr.evOk, evType: drainEvType(), evRevealed: drainEvRevealed(), empty: !!dr.empty, ready: drainReady() },
      suction: { pres: Number(su.pres), presSet: !!su.presSet, presOk: !!su.presOk, order: !!su.order, bubble: !!su.bubble, seal: !!su.seal, over: !!su.over, ready: suctionReady() },
      wound: { dressing: !!si.dressing, inflamed: !!si.inflamed, subq: !!si.subq, fix: !!si.fix, drag: !!si.drag, tape: !!si.tape, ev: si.ev, evOk: !!si.evOk, evType: siteEvType(), evRevealed: siteEvRevealed(), clampT: !!si.clampT, ready: siteReady() },
      emerg: { check: !!em.check, report: !!em.report, vaseline: !!em.vaseline, saline: !!em.saline, bottle: !!em.bottle, ev: em.ev, evOk: !!em.evOk, evType: emergEvType(), evRevealed: emergEvRevealed(), clampT: !!em.clampT, ready: emergReady() },
      finish: { position: !!fn.position, edu: !!fn.edu, check: !!fn.check, waste: !!fn.waste, tidy: !!fn.tidy, trash: !!fn.trash, ev: fn.ev, evOk: !!fn.evOk, evType: finishEvType(), evRevealed: finishEvRevealed(), fin: S.hygList.fin.count > 0, ready: finishReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, totalChecks: recordChecks().length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      hold: S.hold ? S.hold.k : '',
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function checkFull() { return { ask: 'open', askOk: true, wri: true, explain: true, symptom: true, vitals: true, rx: true, ev: checkEvType() ? checkEvGood() : '', evOk: !!checkEvType() }; }
  function protectFull() { return { position: true, curtain: true, steth: true, spo2: true, glove: true, ev: pedsActive() ? pedsGood() : '', evOk: !!pedsActive() }; }
  function systemFull() { return { height: 30, heightSet: true, heightOk: true, seal: true, kink: true, steady: true, up: false, shake: false, lie: false }; }
  function sealFull() { return { filled: true, tap: false, level: true, tidal: true, bubble: true, ev: sealEvType() ? sealEvGood() : '', evOk: !!sealEvType(), clampT: false, over: false }; }
  function drainFull() { return { read: true, vol: S.total, volSet: true, volOk: true, color: drainColorCorrect(), colorOk: true, compare: true, rate: true, ev: drainEvType() ? drainEvGood() : '', evOk: !!drainEvType(), empty: false }; }
  function suctionFull() { return { pres: PRES_TARGET, presSet: true, presOk: true, order: true, bubble: true, seal: true, over: false }; }
  function siteFull() { return { dressing: true, inflamed: true, subq: true, fix: true, drag: true, tape: true, ev: siteEvType() ? siteEvGood() : '', evOk: !!siteEvType(), clampT: false }; }
  function emergFull() { return { check: true, report: true, vaseline: true, saline: true, bottle: true, ev: emergEvType() ? emergEvGood() : '', evOk: !!emergEvType(), clampT: false }; }
  function finishFull() { return { position: true, edu: true, check: true, waste: true, tidy: true, trash: false, ev: finishEvType() ? finishEvGood() : '', evOk: !!finishEvType() }; }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.hold = null; S.complete = null; S.aborted = '';
    S.hygList = newHygList();
    S.check = newCheck(); S.protect = newProtect(); S.system = newSystem(); S.seal = newSeal(); S.drain = newDrain(); S.suction = newSuction(); S.wound = newSite(); S.emerg = newEmerg(); S.finish = newFinish(); S.record = newRecord();
    S.times = { start: hhmmNow(), measured: '', reported: '' };
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      var cap = S.items.filter(function (it) { return it.ok; }).length;
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < cap) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    enterStep(i);
    if (i >= 2) { S.check = checkFull(); S.hygList.main.count = Math.max(1, S.hygList.main.count); if (checkEvType() && !S.times.reported) S.times.reported = hhmmNow(); }
    if (i >= 3) S.protect = protectFull();
    if (i >= 4) S.system = systemFull();
    if (i >= 5) { S.seal = sealFull(); if (sealEvType() && !S.times.reported) S.times.reported = hhmmNow(); }
    if (i >= 6) { S.drain = drainFull(); if ((drainEvType() || S.bleed) && !S.times.reported) S.times.reported = hhmmNow(); if (!S.times.measured) S.times.measured = hhmmNow(); }
    if (i >= 7) S.suction = suctionFull();
    if (i >= 8) S.wound = siteFull();
    if (i >= 9) { S.emerg = emergFull(); if (emergEvType() && !S.times.reported) S.times.reported = hhmmNow(); }
    if (i >= 10) { S.finish = finishFull(); S.hygList.fin.count = Math.max(1, S.hygList.fin.count); if (!S.times.measured) S.times.measured = hhmmNow(); }
    paintAll();
  }

  window.NS_CTSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 26; } catch (e) { return false; }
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
        S.hygList.main.count = Math.max(1, S.hygList.main.count); S.hygList.mid.count = Math.max(1, S.hygList.mid.count); S.hygList.fin.count = Math.max(1, S.hygList.fin.count);
        S.check = checkFull(); S.protect = protectFull(); S.system = systemFull(); S.seal = sealFull();
        S.drain = drainFull(); S.suction = suctionFull(); S.wound = siteFull(); S.emerg = emergFull(); S.finish = finishFull();
        if (!S.times.measured) S.times.measured = hhmmNow();
        if ((checkEvType() || sealEvType() || drainEvType() || siteEvType() || emergEvType() || finishEvType()) && !S.times.reported) S.times.reported = hhmmNow();
        S.record = newRecord();
        S.complete = null; S.armed = null; S.drag = null; S.hold = null; S._hygKey = null;
        S.stepIdx = 10;
        paintAll();
        openRecord();
      }
    }
  };
})();
