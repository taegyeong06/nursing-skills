/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.36.0 — 26번 흉관 배액(Chest tube) 관리 「2D 벡터 황금 엔진」(NS_CTSIM)
   ─ 01~25번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 3챔버 밀폐 배액병·Kelly 겸자 2개(팁 고무 패드)·바셀린 거즈·멸균 거즈·넓은 반창고·고정 테이프·청결 장갑·멸균 장갑·멸균 생리식염수·청진기·SpO₂ 모니터·의료폐기물통·손소독제·간호기록지·벽 흡인 조절기·소독솜·클로르헥시딘 + 함정: 배액병에 수돗물·고무 패드 없는 날카로운 겸자 팁·개봉 방치 거즈, −2)
      → 2) 손위생(물과 비누 6단계) + 대상자 확인(개방형 질문·입원팔찌↔처방 대조) + 목적·절차 설명·손 들기 수신호 + 호흡곤란/흉통/SpO₂·V/S 사정 (폐쇄형 질문 −2 · 고령 COPD 저산소 시 반좌위·처방 저유량 산소·흉관 기능 확인·보고 분기)
      → 3) 프라이버시 · 반좌위(30~45°) · 침상 정리 · 청결 장갑 (소아 흉관 만지기 분기: 보호자와 함께 손 막기·고정 확인·자세 안정)
      → 4) 배액 시스템 위치·연결 점검 — 가슴 높이보다 낮게 수직 유지, 관 꺾임·압박·늘어짐(dependent loop) 제거 (배액병 가슴 위 올리기·흔들기·눕히기 −2)
      → 5) 수봉실(Water seal) 관찰 — 호흡 시 수면 파동(tidaling) 정상, 지속적 공기 누출(continuous bubbling) 비정상·보고 분기(시스템 연결·꺾임·흉관 위치 확인·즉시 보고)
      → 6) 배액량·성상 확인 — 눈금 표시·시간당 출혈량(≥100~150mL/h 시 즉시 보고 분기), 색/양상(혈성·장액혈성·장액성·혼탁/농성), 시간당 계산(3시간 330mL → 110mL/h) 분기
      → 7) 흡인압(Suction control) 확인 — 처방 압력(보통 −20cmH₂O) 및 기포 정도 확인
      → 8) 삽입 부위 사정·드레싱 — 발적·삼출·공기 누출·피하기종(촉진) 확인, 밀폐 드레싱·고정 유지, 접착제 알레르기 분기(저자극·비접착 드레싱 변경·감별·보고), 임의 클램핑 −2
      → 9) 응급 상황 대응 분기 — 흉관 완전 이탈(바셀린 거즈 3면 밀폐+즉시 보고) · 연결 분리(멸균 생리식염수 2cm 침지+즉시 보고) · 배액병 전도/파손 시 새 밀폐 배액병 교체
      → 10) 체위·활동·심호흡/기침 교육(배액병 가슴 아래 유지, 관 당김 금지, 이상 증상 즉시 보고; 통증·기침 거부 분기: 통증 사정·진통제 확인·베개로 절개부 지지) · 분리배출(일반 쓰레기통 −2) · 마무리 손위생 6단계(누락 −2)
      → 11) 간호기록지(주호소 c.c·~을 호소함·본명 0건·배액량/성상/누적·수봉실 파동/공기 누출·흡인압·삽입 부위/피하기종·V/S·SpO₂·보고 여부·대상자 반응·scrollTop 보존) → 성적표(다시 연습하기·확인·나가기)
   ─ 모든 선택자 .ct-root 하위 스코프 격리 · html[data-ctsim]은 마운트 중에만 존재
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
    { id: 'check', tag: '손위생·대상자 확인·설명·호흡/통증·V/S 사정' },
    { id: 'protect', tag: '프라이버시·반좌위·침상 정리·청결 장갑' },
    { id: 'system', tag: '배액 시스템 위치·연결 점검' },
    { id: 'seal', tag: '수봉실(Water seal) 파동·지속 기포 관찰' },
    { id: 'drain', tag: '배액량·성상 확인·출혈 보고' },
    { id: 'suction', tag: '흡인압(Suction control) 확인' },
    { id: 'site', tag: '삽입 부위 사정·밀폐 드레싱·고정' },
    { id: 'emerg', tag: '응급 상황 대응·분기' },
    { id: 'finish', tag: '체위·활동·심호흡/기침 교육·분리배출·마무리 손위생' },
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
     allergy=접착제 알레르기 · peds=소아(보호자 안정·고정) · dislodge=흉관 완전 이탈 · disconnect=연결 분리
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
  var CHECK_ROWS = [
    ['band', '① 처방지와 입원팔찌·등록번호를 대조해 대상자를 확인한다'],
    ['explain', '② 흉관 관리의 목적·절차를 설명하고 불편하면 손을 드는 수신호를 약속한다'],
    ['symptom', '③ 호흡곤란·흉통·발열·어지럼 등 주관적 증상을 개방형으로 사정한다'],
    ['vitals', '④ SpO₂·혈압·맥박·호흡수·체온 등 활력징후를 측정해 확인한다'],
    ['rx', '⑤ 흉관 종류·삽입 부위·3챔버 배액병·처방 흡인압·이전 배액량을 확인한다']
  ];
  /* 고령 COPD·저산소(SpO₂ 88%) — STEP 2 분기 (반좌위·저유량 산소·흉관 기능 확인·보고) */
  var COPD_OPTS = [
    ['copdok', '반좌위로 안정시키고 처방된 저유량 산소(1~2L/min)를 적용하며 흉관 기능·호흡음을 확인해 담당에게 보고한다', '정답 — 반좌위·저유량 산소·흉관 기능 확인·보고'],
    ['higho2', '고농도 산소를 준다', '함정 −2 (COPD CO₂ 저류 위험)'],
    ['clamp', '흉관을 clamp한다', '함정 −2 (긴장성 기흉 위험)'],
    ['flat', '앙와위로 눕힌다', '함정 −2 (호흡곤란 악화)']
  ];
  var PROTECT_ROWS = [
    ['privacy', '① 커튼·스크린으로 프라이버시를 보호한다'],
    ['position', '② 등받이를 30~45° 올린 반좌위로 체위를 조정한다'],
    ['tidy', '③ 침상 주변을 정리하고 배액관이 당겨지거나 꺾이지 않게 공간을 확보한다'],
    ['gloves', '④ 청결 장갑을 착용한다']
  ];
  /* 소아·흉관 만지기 — STEP 3 분기 (보호자와 손 막기·고정 확인·자세 안정) */
  var PEDS_OPTS = [
    ['soothe', '보호자와 함께 아이 손을 부드럽게 막고 흉관 고정·위치를 확인한 뒤 자세를 안정시킨다', '정답 — 보호자와 손 막기·고정 확인·자세 안정'],
    ['ignore', '아이를 그냥 두고 본다', '함정 −2 (관 이탈 위험)'],
    ['hand', '튜브를 아이 손에 맡긴다', '함정 −2 (이탈·손상 위험)'],
    ['press', '억지로 세게 누른다', '함정 −2 (통증·손상 위험)']
  ];
  var SYSTEM_OPTS = [
    ['low', '배액병을 침대 아래(환자 가슴보다 낮은 곳)에 수직으로 안정되게 둔다', '정답 — 가슴보다 낮게·수직·바닥에 안정'],
    ['raise', '배액병을 환자 가슴 위 침대에 올려 둔다', '함정 −2 (역류·기흉 위험)'],
    ['shake', '배액병을 흔들어 배액이 잘 나오게 한다', '함정 −2 (역류·통증)'],
    ['lie', '배액병을 옆으로 눕혀 둔다', '함정 −2 (수봉실 밀폐·기포 판정 불가)']
  ];
  var SYSTEM_ROWS = [
    ['level', '① 배액병이 환자 가슴 높이보다 낮은 곳에 수직으로 안정되게 있는지 확인한다'],
    ['seal', '② 흉관-연결관-배액병 연결부가 단단히 연결되어 밀폐 상태인지 확인한다'],
    ['kink', '③ 배액관의 꺾임·압박·늘어짐(dependent loop)이 없는지 확인하고 침대 위로 늘어지지 않게 정리한다'],
    ['steady', '④ 배액병이 넘어지지 않게 바닥에 안정되게 두고 흔들거나 들어 올리지 않는다']
  ];
  var WATERS_OPTS = [
    ['tidal', '수봉실(Water seal) 수면이 호흡에 따라 위아래로 부드럽게 출렁인다(tidaling) — 정상 소견으로 기록한다', '정답 — 호흡 시 수면 파동(tidaling)은 정상'],
    ['flat', '수면이 전혀 움직이지 않는다 — 정상이므로 그대로 기록한다', '함정 −2 (파동 없음은 관 막힘·꺾임 확인 필요)'],
    ['clamp', '기포가 보이면 배액관을 clamp해 멈춘다', '함정 −2 (긴장성 기흉 위험)'],
    ['full', '물을 더 부어 넘치게 한다', '함정 −2 (밀폐 시스템 오염·기포 판정 불가)']
  ];
  var WATERS_ROWS = [
    ['level', '① 수봉실의 수위(멸균 증류수 2cm)가 기준선에 있고 밀폐되어 있는지 확인한다'],
    ['tidal', '② 호흡 시 수면의 호흡성 변동(출렁임, tidaling)을 관찰한다'],
    ['bubble', '③ 기침·움직임 없이 지속적인 기포(공기 누출)가 있는지 관찰하고 지속 시 담당에게 보고한다']
  ];
  /* 지속 기포(공기 누출) — STEP 5 분기 */
  var LEAK_OPTS = [
    ['report', '지속 기포는 공기 누출을 시사하므로 배액 시스템 연결·꺾임·흉관 위치를 확인하고 담당에게 즉시 보고한다', '정답 — 시스템 연결·꺾임·흉관 위치 확인·즉시 보고'],
    ['normal', '정상이므로 아무 기록도 하지 않는다', '함정 −2 (지속 기포는 이상 소견)'],
    ['clamp', '배액관을 clamp하여 기포를 멈춘다', '함정 −2 (긴장성 기흉·심정지 위험)'],
    ['full', '물을 더 부어 넘치게 한다', '함정 −2 (밀폐 시스템 오염·기포 판정 불가)']
  ];
  var DRAIN_ROWS = [
    ['scale', '① 배액실 눈금을 배액병 바닥과 같은 높이에서 읽어 시간당 배액량(mL/h)을 확인한다'],
    ['color', '② 배액의 색·양상(혈성·장액혈성·장액성·혼탁/농성)과 점도를 확인한다'],
    ['total', '③ 이전 누적 배액량과 비교해 급증·감소 추세를 확인한다'],
    ['criteria', '④ 선홍색 다량 배액(≥100~150mL/h)이면 즉시 보고할 기준을 확인한다']
  ];
  /* 활동성 출혈(선홍색 다량 배액) — STEP 6 분기 */
  var BLEED_OPTS = [
    ['report', '배액량·색을 기록하고 활력징후를 확인한 뒤 즉시 담당 의료진에게 보고하며 수액·수혈 준비를 한다', '정답 — 기록·V/S 확인·즉시 보고·수액/수혈 준비'],
    ['normal', '정상 회복 과정이라며 기록하지 않는다', '함정 −2 (활동성 출혈 간과)'],
    ['empty', '배액통을 비워 더 빠르게 빼낸다', '함정 −2 (출혈 악화·밀폐 깨짐)'],
    ['clamp', '배액관을 잠근다', '함정 −2 (혈흉·긴장성 기흉 악화)']
  ];
  /* 배액량 계산(수치 변형) — STEP 6 분기 */
  var CALC_OPTS = [
    ['110', '시간당 110mL — 추세·색·활력징후를 확인하고 선홍색 지속·100mL/h 이상이면 보고한다', '정답 — 330 ÷ 3 = 110mL/h · 추세·색·V/S 확인'],
    ['330', '3시간 값을 그대로 보고한다 (330mL/h)', '함정 −2 (시간당으로 계산해야 함)'],
    ['none', '배액량은 계산하지 않는다', '함정 −2 (시간당 계산·추세 평가 필요)'],
    ['ok', '정상이라며 기록하지 않는다', '함정 −2 (색·추세·V/S 확인 필요)']
  ];
  var SUCTION_OPTS = [
    ['neg20', '처방된 흡인압(보통 −20cmH₂O)으로 조절되어 있고 흡인압 조절실에 기포가 부드럽게 보인다 — 정상으로 기록한다', '정답 — 처방 흡인압(−20cmH₂O)·기포 정도 확인'],
    ['high', '흡인압을 최대로 올려 더 세게 빨아낸다', '함정 −2 (처방 압력 초과 — 폐·조직 손상)'],
    ['zero', '흡인압을 0으로 두고 관찰한다', '함정 −2 (처방 흡인압 확인 필요)'],
    ['off', '흡인 조절기를 분리하고 상압으로 방치한다', '함정 −2 (처방 흡인압 확인 필요)']
  ];
  var SUCTION_ROWS = [
    ['order', '① 처방된 흡인압(보통 −20cmH₂O)과 벽 흡인 조절기 설정을 확인한다'],
    ['bubble', '② 흡인압 조절실의 기포 정도(과도한 기포·물 넘침 여부)를 확인한다'],
    ['seal', '③ 배액실·수봉실 수위와 연결관 밀폐를 다시 확인한다']
  ];
  var SITE_ROWS = [
    ['dressing', '① 삽입 부위 드레싱이 밀폐·건조하게 유지되어 있는지 확인한다 (젖음·오염 시 멸균 장갑으로 무균 교환)'],
    ['inflamed', '② 발적·삼출·공기 누출(드레싱 주위 거품) 여부를 확인한다'],
    ['subq', '③ 삽입 부위 주변을 촉진해 피하기종(뽀드득거림) 여부를 확인한다'],
    ['fix', '④ 흉관 고정(봉합사·테이프)이 견고하고 관이 당겨지지 않는지 확인한다']
  ];
  /* 접착제 알레르기 — STEP 8 분기 */
  var ALLERGY_OPTS = [
    ['hypo', '알레르기를 의심해 저자극·비접착(실리콘) 드레싱으로 변경하고 감염과 감별해 담당에게 보고한다', '정답 — 저자극·비접착 드레싱 변경·감별·보고'],
    ['wider', '같은 드레싱을 더 넓게 붙인다', '함정 −2 (알레르기 악화)'],
    ['alcohol', '발진 부위를 알코올로 문지른다', '함정 −2 (자극 심해짐)'],
    ['air', '드레싱을 떼고 공기 중에 둔다', '함정 −2 (감염 위험)']
  ];
  var EMERG_ROWS = [
    ['check', '① 흉관 이탈·연결 분리·배액병 전도/파손 등 응급 상황 유무를 확인한다'],
    ['ready', '② 응급 대처 물품(바셀린 거즈·고무 패드 Kelly 겸자·멸균 생리식염수)이 준비되어 있는지 확인한다'],
    ['report', '③ 이상 발생 시 즉시 담당·응급팀에 보고하는 체계를 확인한다']
  ];
  /* 흉관 완전 이탈 — STEP 9 분기 (바셀린 거즈 3면 밀폐 + 즉시 보고) */
  var DISLODGE_OPTS = [
    ['seal', '즉시 바셀린 거즈로 삽입구를 3면 밀폐(테이프 3면 고정)하고 담당·응급팀을 호출한다', '정답 — 바셀린 거즈 3면 밀폐·즉시 보고'],
    ['leave', '개방부를 그대로 둔다', '함정 −2 (긴장성 기흉 위험)'],
    ['reinsert', '빠진 흉관을 다시 밀어 넣는다', '함정 −2 (감염·폐 손상 위험)'],
    ['walk', '환자를 앉혀 걷게 한다', '함정 −2 (저산소·쇼크 위험)']
  ];
  /* 연결 분리 — STEP 9 분기 (멸균 생리식염수 2cm 침지 + 즉시 보고) */
  var DISCONNECT_OPTS = [
    ['saline', '분리된 배액관 끝을 멸균 생리식염수 2cm 깊이에 침지하고 담당·응급팀을 호출한다', '정답 — 멸균 생리식염수 2cm 침지·즉시 보고'],
    ['open', '배액관 끝을 공기 중에 그대로 둔다', '함정 −2 (공기 유입)'],
    ['clamp', '흉관을 clamp한다', '함정 −2 (긴장성 기흉 위험)'],
    ['reconnect', '소독 없이 같은 연결관을 다시 끼운다', '함정 −2 (감염·밀폐 불량)']
  ];
  /* 배액병 전도·파손 — STEP 9 분기 (새 밀폐 배액병 교체) */
  var TIPPED_OPTS = [
    ['replace', '넘어지거나 파손된 배액병을 새 3챔버 밀폐 배액병으로 교체하고 수봉실을 멸균 증류수로 채워 다시 연결한다', '정답 — 새 밀폐 배액병 교체·멸균 증류수 재연결'],
    ['upright', '넘어진 배액병을 그냥 세워 다시 연결한다', '함정 −2 (밀폐 깨짐·역류)'],
    ['tapwater', '수봉실을 수돗물로 채운다', '함정 −2 (수돗물 금지)'],
    ['ignore', '파손 여부를 확인하지 않고 놓아둔다', '함정 −2 (밀폐 시스템 유지 실패)']
  ];
  var FIN_ROWS = [
    ['edu1', '① 배액병을 항상 가슴 높이 아래(이동 시에도 가슴 아래)에 두도록 교육한다'],
    ['edu2', '② 관을 당기거나 꺾지 말고 스스로 배액통을 들거나 건드리지 않도록 교육한다'],
    ['edu3', '③ 기침·심호흡을 격려하고 배액 증가·호흡곤란·흉통·발열 시 즉시 알리도록 교육한다'],
    ['waste', '④ 오염 물품을 의료폐기물통에 분리배출하고 체위·주변을 정리한다']
  ];
  /* 통증·기침 거부 — STEP 10 분기 (통증 사정·진통제 확인·절개부 지지) */
  var COUGH_OPTS = [
    ['splint', '통증 정도를 사정하고 진통제 처방을 확인한 뒤 베개로 절개 부위를 지지하며 기침·심호흡을 돕는다', '정답 — 통증 사정·진통제 확인·절개부 지지·기침 도움'],
    ['hold', '기침을 참으라고 한다', '함정 −2 (무기폐·폐렴 위험)'],
    ['clamp', '배액관을 잠근다', '함정 −2 (긴장성 기흉 위험)'],
    ['force', '진통제 없이 억지로 시킨다', '함정 −2 (통증·거부 심화)']
  ];
  var RECORD_RESPS_UI = [
    '배액병을 가슴 아래에 두고 관을 당기거나 배액통을 스스로 만지지 않도록 교육함',
    '기침·심호흡을 격려하고 배액 증가·호흡곤란 시 즉시 알리도록 교육함',
    '흉관 관리 중 통증·출혈·이상 반응 없음 — 체위 편안하게 정리함',
    '삽입 부위 밀폐 드레싱 유지·고정 양호 — 피하기종 없음'
  ];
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
      case 'gloves': return '<svg viewBox="0 0 48 48"><path d="M14 30 V17 a3 3 0 0 1 6 0 v5 V13 a3 3 0 0 1 6 0 v9 V12 a3 3 0 0 1 6 0 v12 V19 a3 3 0 0 1 6 0 v11 c0 8 -5 12 -12 12 h-2 c-6 0 -10 -4 -10 -12 z" ' + f('#bfe0f6') + o + '/><path d="M12 30 c-4 -2 -5 -6 -3 -9 l3 -2" fill="none" ' + o + '/></svg>';
      case 'sgloves': return '<svg viewBox="0 0 48 48"><path d="M13 31 V17 a3 3 0 0 1 6 0 v5 V12 a3 3 0 0 1 6 0 v9 V11 a3 3 0 0 1 6 0 v12 V18 a3 3 0 0 1 6 0 v12 c0 9 -5 13 -12 13 h-2 c-6 0 -10 -4 -10 -12 z" ' + f('#9fd0f5') + o + '/><path d="M11 31 c-4 -2 -5 -6 -3 -9 l3 -2" fill="none" ' + o + '/><path d="M19 37 h10" stroke="#3d7fb0" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'saline': return '<svg viewBox="0 0 48 48"><rect x="15" y="16" width="14" height="26" rx="5" ' + f('#eaf6ff') + o + '/><rect x="19" y="7" width="6" height="9" rx="2" ' + f('#ffffff') + o + '/><rect x="18" y="23" width="8" height="9" rx="2" ' + f('#d6ecfb') + o + '/><circle cx="37" cy="30" r="5" ' + f('#ffffff') + o + '/><path d="M36 34 c-2 3 -2 5 0 6 c2 -1 2 -3 0 -6 z" ' + f('#9fd0f5') + ' stroke="#5ea8e8" stroke-width="1.4"/></svg>';
      case 'steth': return '<svg viewBox="0 0 48 48"><path d="M14 6 v14 c0 8 5 12 10 12 s10 -4 10 -12 V6" fill="none" ' + o + '/><path d="M24 32 v6 c0 4 3 6 7 6 c5 0 8 -4 8 -9" fill="none" ' + o + '/><circle cx="39" cy="31" r="4.4" ' + f('#cfe9fb') + o + '/><circle cx="14" cy="6" r="2.6" ' + f('#ffffff') + o + '/><circle cx="34" cy="6" r="2.6" ' + f('#ffffff') + o + '/></svg>';
      case 'spo2': return '<svg viewBox="0 0 48 48"><rect x="8" y="10" width="32" height="22" rx="5" ' + f('#eef5fb') + o + '/><path d="M13 22 h6 l3 -6 l4 11 l3 -5 h6" fill="none" stroke="#d8435f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 32 v4 c0 3 3 5 6 5" fill="none" ' + o + '/><rect x="30" y="38" width="10" height="6" rx="2.6" ' + f('#cfe9fb') + o + '/></svg>';
      case 'suction': return '<svg viewBox="0 0 48 48"><rect x="11" y="8" width="26" height="32" rx="5" ' + f('#eef5fb') + o + '/><circle cx="24" cy="21" r="8" ' + f('#ffffff') + o + '/><path d="M24 21 L29 16" stroke="' + OUT + '" stroke-width="2.2" stroke-linecap="round"/><path d="M17 34 h14" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/><path d="M24 8 V4" stroke="' + OUT + '" stroke-width="3" stroke-linecap="round"/></svg>';
      case 'tapbottle': return '<svg viewBox="0 0 48 48"><rect x="14" y="14" width="20" height="28" rx="5" ' + f('#e3f4fb') + o + '/><rect x="19" y="6" width="10" height="8" rx="2" ' + f('#ffffff') + o + '/><path d="M22 24 c-2 3 -2 5 0 6 c2 -1 2 -3 0 -6 z" ' + f('#9fd0f5') + ' stroke="#5ea8e8" stroke-width="1.4"/><path d="M8 9 L40 41" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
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
    if (/Kelly|겸자/.test(n)) return 'clamp';
    if (/바셀린/.test(n)) return 'vaseline';
    if (/거즈/.test(n)) return 'gauze';
    if (/배액병/.test(n)) return 'chestbottle';
    if (/반창고|테이프/.test(n)) return 'tape';
    if (/멸균 장갑/.test(n)) return 'sgloves';
    if (/청결 장갑/.test(n)) return 'gloves';
    if (/생리식염수/.test(n)) return 'saline';
    if (/청진기/.test(n)) return 'steth';
    if (/SpO₂/.test(n)) return 'spo2';
    if (/폐기물통/.test(n)) return 'biowaste';
    if (/손소독/.test(n)) return 'gelbottle';
    if (/기록지/.test(n)) return 'record';
    if (/흡인/.test(n)) return 'suction';
    if (/소독솜|클로르헥시딘/.test(n)) return 'swab';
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
  var SYSTEM_LABEL = { low: '가슴보다 낮게 수직', raise: '가슴 위로 올림', shake: '흔듦', lie: '옆으로 눕힘' };
  var WATERS_LABEL = { tidal: '호흡 시 수면 파동(tidaling) 정상', flat: '파동 없음(정상 기록)', clamp: 'clamp로 기포 멈춤', full: '물 넘침' };
  var SUCTION_LABEL = { neg20: '처방 −20cmH₂O', high: '흡인압 최대', zero: '흡인압 0', off: '흡인 조절기 분리' };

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
  function tubeLabel() { return '흉관(' + S.tube + ')'; }
  function bottleLabel() { return S.bottle || '3챔버 수봉식 배액병'; }
  function vitalsText() {
    var v = (S && S.vitals) || { sbp: 124, dbp: 78, hr: 84, rr: 20, bt: 36.8, spo2: 96 };
    return 'SpO₂ ' + v.spo2 + '% · BP ' + v.sbp + '/' + v.dbp + ' · HR ' + v.hr + ' · RR ' + v.rr + ' · BT ' + Number(v.bt).toFixed(1) + '℃';
  }
  function buildItems() {
    var list = [];
    PREP_REQ.forEach(function (n, k) { list.push({ i: list.length, name: n, short: PREP_SHORT[k] || n, ok: true, icon: kindOf(n), grp: 'req', err: '' }); });
    PREP_TRAPS.forEach(function (x, k) { list.push({ i: list.length, name: x[0], short: PREP_TRAP_SHORT[k] || x[0], ok: false, icon: kindOf(x[0]), grp: 'trap', err: x[1] }); });
    return list;
  }
  function nine(x) { return [x, x, x, x, x, x, x, x, x]; }
  function newHyg() { return { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] }; }
  function newCheck() { return { ask: '', askOk: false, rows: { band: false, explain: false, symptom: false, vitals: false, rx: false }, ev: '', evOk: false }; }
  function newProtect() { return { rows: { privacy: false, position: false, tidy: false, gloves: false }, ev: '', evOk: false }; }
  function newSystem() { return { opt: '', optOk: false, rows: { level: false, seal: false, kink: false, steady: false } }; }
  function newSeal() { return { opt: '', optOk: false, ev: '', evOk: false, rows: { level: false, tidal: false, bubble: false } }; }
  function newDrain() { return { opt: '', optOk: false, ev: '', evOk: false, rows: { scale: false, color: false, total: false, criteria: false } }; }
  function newSuction() { return { opt: '', optOk: false, rows: { order: false, bubble: false, seal: false } }; }
  function newSite() { return { opt: '', optOk: false, ev: '', evOk: false, rows: { dressing: false, inflamed: false, subq: false, fix: false }, clamped: false }; }
  function newEmerg() { return { opt: '', optOk: false, ev: '', evOk: false, rows: { check: false, ready: false, report: false } }; }
  function newFinish() { return { rows: {}, trash: false, ev: '', evOk: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }
  function checkEvType() { if (!S) return ''; if (S.copd) return 'copd'; return ''; }
  function checkEvOpts() { return checkEvType() === 'copd' ? COPD_OPTS : []; }
  function checkEvGood() { return 'copdok'; }
  function checkEvTitle() {
    if (checkEvType() === 'copd') return '대상자가 숨이 차며 SpO₂가 88%로 떨어집니다 — 고령 COPD, 저산소 상태입니다!';
    return '';
  }
  function protectEvType() { if (!S) return ''; if (S.peds) return 'peds'; return ''; }
  function protectEvOpts() { return protectEvType() === 'peds' ? PEDS_OPTS : []; }
  function protectEvGood() { return 'soothe'; }
  function protectEvTitle() {
    if (protectEvType() === 'peds') return '소아 — 대상자(보호자 동반): “아이가 흉관을 만지려고 손을 뻗고 울며 몸을 움직여요…”';
    return '';
  }
  function sealEvType() { if (!S) return ''; if (S.leak) return 'leak'; return ''; }
  function sealEvOpts() { return sealEvType() === 'leak' ? LEAK_OPTS : []; }
  function sealEvGood() { return 'report'; }
  function sealEvTitle() {
    if (sealEvType() === 'leak') return S.emphysema
      ? '호기 시 수봉실에 기포가 지속적으로 올라오고, 흉부·목 주변 피부가 부풀며 만지면 뽀드득거립니다(피하기종) — 지속적 공기 누출이 의심됩니다!'
      : '호기 시 수봉실에 기포가 지속적으로 올라옵니다 — 지속적 공기 누출(continuous bubbling)이 의심됩니다!';
    return '';
  }
  function sealCorrect() { return S && S.leak ? 'report' : 'tidal'; }
  function drainEvType() { if (!S) return ''; if (S.bleed) return 'bleed'; if (S.calc) return 'calc'; return ''; }
  function drainEvOpts() { var k = drainEvType(); return k === 'bleed' ? BLEED_OPTS : (k === 'calc' ? CALC_OPTS : []); }
  function drainEvGood() { return drainEvType() === 'bleed' ? 'report' : '110'; }
  function drainEvTitle() {
    if (drainEvType() === 'bleed') return '배액통에 선홍색 혈액이 1시간 만에 300mL 이상 모였습니다(≥200mL/h) — 활동성 출혈이 의심됩니다!';
    if (drainEvType() === 'calc') return '3시간 동안 330mL(장액혈성)가 배액됐습니다 — 시간당 배액량은?';
    return '';
  }
  function suctionCorrect() { return 'neg20'; }
  function siteEvType() { if (!S) return ''; if (S.allergy) return 'allergy'; return ''; }
  function siteEvOpts() { return siteEvType() === 'allergy' ? ALLERGY_OPTS : []; }
  function siteEvGood() { return 'hypo'; }
  function siteEvTitle() {
    if (siteEvType() === 'allergy') return '드레싱 아래 주변 피부에 발진·물집이 생겼습니다 — 접착제 알레르기가 의심됩니다!';
    return '';
  }
  function emergEvType() { if (!S) return ''; if (S.dislodge) return 'dislodge'; if (S.disconnect) return 'disconnect'; if (S.tipped) return 'tipped'; return ''; }
  function emergEvOpts() { var k = emergEvType(); return k === 'dislodge' ? DISLODGE_OPTS : (k === 'disconnect' ? DISCONNECT_OPTS : (k === 'tipped' ? TIPPED_OPTS : [])); }
  function emergEvGood() { var k = emergEvType(); return k === 'dislodge' ? 'seal' : (k === 'disconnect' ? 'saline' : 'replace'); }
  function emergEvTitle() {
    var k = emergEvType();
    if (k === 'dislodge') return '흉관이 삽입부에서 완전히 빠져 개방부로 공기가 드나듭니다 — 흉관 완전 이탈!';
    if (k === 'disconnect') return '흉관과 연결관의 연결부가 분리되어 배액관 끝이 공기에 노출되었습니다 — 연결 분리!';
    if (k === 'tipped') return '배액병이 넘어져(전도) 밀폐가 깨지고 수봉실 물이 쏟아졌습니다 — 배액병 전도/파손!';
    return '';
  }
  function finishEvType() { if (!S) return ''; if (S.pain) return 'cough'; return ''; }
  function finishEvOpts() { return finishEvType() === 'cough' ? COUGH_OPTS : []; }
  function finishEvGood() { return 'splint'; }
  function finishEvTitle() {
    if (finishEvType() === 'cough') return '대상자: “기침만 하면 가슴이 찢어질 것 같아서 못 하겠어요…” — 통증으로 기침·심호흡을 거부합니다!';
    return '';
  }
  function finRows() { return FIN_ROWS; }
  function checkReady() {
    if (!S) return false;
    var c = S.check;
    return S.hygList.main.count > 0 && c.askOk && (!checkEvType() || c.evOk) && CHECK_ROWS.every(function (r) { return c.rows[r[0]]; });
  }
  function protectReady() {
    if (!S) return false;
    return (!protectEvType() || S.protect.evOk) && PROTECT_ROWS.every(function (r) { return S.protect.rows[r[0]]; });
  }
  function systemReady() { return !!S && S.system.optOk && SYSTEM_ROWS.every(function (r) { return S.system.rows[r[0]]; }); }
  function sealReady() {
    if (!S) return false;
    if (sealEvType() && !S.seal.evOk) return false;
    if (!sealEvType() && !S.seal.optOk) return false;
    return WATERS_ROWS.every(function (r) { return S.seal.rows[r[0]]; });
  }
  function drainReady() {
    if (!S) return false;
    if (drainEvType() && !S.drain.evOk) return false;
    return DRAIN_ROWS.every(function (r) { return S.drain.rows[r[0]]; });
  }
  function suctionReady() { return !!S && S.suction.optOk && SUCTION_ROWS.every(function (r) { return S.suction.rows[r[0]]; }); }
  function siteReady() {
    if (!S) return false;
    if (siteEvType() && !S.wound.evOk) return false;
    return SITE_ROWS.every(function (r) { return S.wound.rows[r[0]]; });
  }
  function emergReady() {
    if (!S) return false;
    if (emergEvType() && !S.emerg.evOk) return false;
    return EMERG_ROWS.every(function (r) { return S.emerg.rows[r[0]]; });
  }
  function finishReady() {
    if (!S) return false;
    var f = S.finish;
    if (finishEvType() && !f.evOk) return false;
    if (!FIN_ROWS.every(function (r) { return !!f.rows[r[0]]; })) return false;
    if (S.hygList.fin.count < 1) return false;
    return true;
  }
  function recordChecks() {
    var head = '물과 비누로 손위생(6단계)을 시행하고 개방형 질문으로 성함을 물어 입원팔찌·등록번호를 처방지와 대조해 확인했다';
    var c2 = '흉관 관리의 목적·절차를 설명하고 손 들기 수신호를 약속했으며 호흡곤란·흉통·발열과 SpO₂·활력징후를 사정하고 흉관 종류·삽입 부위·처방 흡인압·이전 배액량을 확인했다';
    var c3 = '프라이버시를 보호하고 반좌위(30~45°)로 체위를 조정해 침상 주변을 정리한 뒤 청결 장갑을 착용했다';
    var c4 = '배액병이 환자 가슴 높이보다 낮은 곳에 수직으로 안정되게 있는지, 연결부 밀폐·꺾임·늘어짐(dependent loop)이 없는지 확인했다';
    var c5 = '수봉실 수위(멸균 증류수 2cm)와 호흡 시 수면 파동(tidaling)·지속 기포 여부를 관찰했다';
    var c6 = '배액실 눈금으로 시간당 배액량을 확인하고 배액의 색·양상(혈성·장액혈성·장액성·혼탁/농성)과 누적 배액량 추세를 확인했다';
    var c7 = '처방된 흡인압(보통 −20cmH₂O)과 흡인압 조절실의 기포 정도를 확인했다';
    var c8 = '삽입 부위의 발적·삼출·공기 누출·피하기종(촉진)과 고정 상태를 확인하고 밀폐 드레싱을 유지했으며 임의로 clamp하지 않았다';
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
      hygList: { main: newHyg(), mid: newHyg(), fin: newHyg() },
      check: newCheck(), protect: newProtect(), system: newSystem(), seal: newSeal(), drain: newDrain(), suction: newSuction(), wound: newSite(), emerg: newEmerg(), finish: newFinish(), record: newRecord(),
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
    var d = document.createElement('div'); d.className = 'ct-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.ct-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (일러스트 — ct_*.webp + 카트)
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
        '<div class="ct-ttl"><small>확장 임상 술기 26 · 흉관 배액(Chest tube) 관리</small><b>흉관 배액(Chest tube) 관리 · 수봉실 파동·지속 기포 · 배액량·흡인압 · 밀폐 드레싱</b></div>' +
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
          '<div class="ct-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="ct-traytitle">필요한 물품</span></b><small id="ct-traysub">눌러서 선택하세요 (함정 주의)</small></div>' +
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
      return '처방을 확인하고 필요 물품 ' + okN + '개를 카트에 담으세요 — 수돗물 배액병·고무 패드 없는 겸자·개봉 방치 거즈는 함정 −2!';
    }
    if (step === 'check') {
      var c = S.check;
      if (S.hygList.main.count < 1) return '① 물과 비누로 손위생(6단계)을 먼저 시행하세요 — 상단 [물과 비누] 버튼 (누락 −2!).';
      if (!c.askOk) return c.ask === 'closed' ? '폐쇄형 질문은 대상자 확인 오류를 부릅니다 — 개방형 질문으로 다시 확인하세요 (−2).' : '② “성함이 어떻게 되세요?”라고 개방형 질문으로 대상자 성함을 확인하세요.';
      if (checkEvType() && !c.evOk) return '⚠ ' + checkEvTitle() + ' 알맞게 응대하세요.';
      var missC = CHECK_ROWS.filter(function (r) { return !c.rows[r[0]]; });
      if (missC.length) return '대상자 확인·설명·호흡/통증·V/S 사정 ' + (CHECK_ROWS.length - missC.length) + '/' + CHECK_ROWS.length + ' — ' + missC[0][1].replace(/^[①②③④⑤]\s*/, '');
      return '손위생·대상자 확인·설명·호흡/통증·V/S 사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'protect') {
      var pr2 = S.protect;
      if (protectEvType() && !pr2.evOk) return '⚠ ' + protectEvTitle() + ' 알맞게 대응하세요.';
      var missPr = PROTECT_ROWS.filter(function (r) { return !pr2.rows[r[0]]; });
      if (missPr.length) return '프라이버시·반좌위·침상 정리·청결 장갑 ' + (PROTECT_ROWS.length - missPr.length) + '/' + PROTECT_ROWS.length + ' — ' + missPr[0][1].replace(/^[①②③④⑤]\s*/, '');
      return '프라이버시·반좌위(30~45°)·침상 정리·청결 장갑 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'system') {
      var sy = S.system;
      if (!sy.optOk) return sy.opt ? '배액병 위치가 올바르지 않습니다 — 가슴보다 낮게·수직·바닥에 안정되게 두세요 (−2).' : '① 배액병 위치로 올바른 것을 고르세요 — 가슴보다 낮게 수직!';
      var missS = SYSTEM_ROWS.filter(function (r) { return !sy.rows[r[0]]; });
      if (missS.length) return '배액 시스템 위치·연결 점검 ' + (SYSTEM_ROWS.length - missS.length) + '/' + SYSTEM_ROWS.length + ' — ' + missS[0][1].replace(/^[①②③④]\s*/, '');
      return '배액 시스템 위치·연결 점검 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'seal') {
      var sl = S.seal;
      if (sealEvType() && !sl.evOk) return '⚠ ' + sealEvTitle() + ' 알맞게 대응하세요.';
      if (!sealEvType() && !sl.optOk) return sl.opt ? '수봉실 관찰 판정이 올바르지 않습니다 — 호흡 시 수면 파동(tidaling)이 정상입니다 (−2).' : '① 수봉실 관찰 소견을 고르세요 — 호흡 시 수면 파동(tidaling) 정상!';
      var missSl = WATERS_ROWS.filter(function (r) { return !sl.rows[r[0]]; });
      if (missSl.length) return '수봉실 관찰 ' + (WATERS_ROWS.length - missSl.length) + '/' + WATERS_ROWS.length + ' — ' + missSl[0][1].replace(/^[①②③]\s*/, '');
      return '수봉실(Water seal) 관찰 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'drain') {
      var dr = S.drain;
      if (drainEvType() && !dr.evOk) return '⚠ ' + drainEvTitle() + ' 알맞게 대응하세요.';
      var missDr = DRAIN_ROWS.filter(function (r) { return !dr.rows[r[0]]; });
      if (missDr.length) return '배액량·성상 확인 ' + (DRAIN_ROWS.length - missDr.length) + '/' + DRAIN_ROWS.length + ' — ' + missDr[0][1].replace(/^[①②③④]\s*/, '');
      return '배액량·성상 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'suction') {
      var su = S.suction;
      if (!su.optOk) return su.opt ? '흡인압 판정이 올바르지 않습니다 — 처방된 흡인압(보통 −20cmH₂O)과 기포 정도를 확인하세요 (−2).' : '① 흡인압 확인 소견을 고르세요 — 처방 흡인압(−20cmH₂O)·기포 정도!';
      var missSu = SUCTION_ROWS.filter(function (r) { return !su.rows[r[0]]; });
      if (missSu.length) return '흡인압(Suction control) 확인 ' + (SUCTION_ROWS.length - missSu.length) + '/' + SUCTION_ROWS.length + ' — ' + missSu[0][1].replace(/^[①②③]\s*/, '');
      return '흡인압(Suction control) 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'site') {
      var si = S.wound;
      if (siteEvType() && !si.evOk) return '⚠ ' + siteEvTitle() + ' 알맞게 대응하세요.';
      var missSi = SITE_ROWS.filter(function (r) { return !si.rows[r[0]]; });
      if (missSi.length) return '삽입 부위 사정·드레싱·고정 ' + (SITE_ROWS.length - missSi.length) + '/' + SITE_ROWS.length + ' — ' + missSi[0][1].replace(/^[①②③④]\s*/, '');
      return '삽입 부위 사정·밀폐 드레싱·고정 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'emerg') {
      var em = S.emerg;
      if (emergEvType() && !em.evOk) return '⚠ ' + emergEvTitle() + ' 알맞게 대응하세요.';
      var missEm = EMERG_ROWS.filter(function (r) { return !em.rows[r[0]]; });
      if (missEm.length) return '응급 상황 대응·확인 ' + (EMERG_ROWS.length - missEm.length) + '/' + EMERG_ROWS.length + ' — ' + missEm[0][1].replace(/^[①②③]\s*/, '');
      return '응급 상황 대응·확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'finish') {
      var fr = finRows();
      if (finishEvType() && !S.finish.evOk) return '⚠ ' + finishEvTitle() + ' 알맞게 대응하세요.';
      var missFr = fr.filter(function (r) { return !S.finish.rows[r[0]]; });
      if (missFr.length) return '체위·교육·분리배출 ' + (fr.length - missFr.length) + '/' + fr.length + ' — ' + missFr[0][1].replace(/^[①②③④]\s*/, '');
      if (S.hygList.fin.count < 1) return '마무리 손위생 — [물과 비누로 손위생(6단계)]을 시행하세요 (누락 −2!).';
      return '체위·교육·분리배출·마무리 손위생 완료 — [간호 완료 →]를 누르세요.';
    }
    if (step === 'recordstep') return '간호기록지에 주호소(c.c)·배액량/성상/누적·수봉실 파동/공기 누출·흡인압·삽입 부위/피하기종·V/S·SpO₂·보고 여부·대상자 반응을 기록하세요.';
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
  function instRefresh() { if (M && S && !S.complete) M.refs.instTx.textContent = curInstruction(); }
  /* ═══════════════════════════════════════════════════════════════
     단계별 카드 · 오버레이
     ═══════════════════════════════════════════════════════════════ */
  function lrow(act, k, on, text) {
    return '<button type="button" class="ct-lrow' + (on ? ' on' : '') + '" data-act="' + act + '" data-k="' + k + '"><span>' + (on ? '✓ ' : '') + esc(text) + '</span></button>';
  }
  function srow(act, k, on, text) {
    return '<div class="ct-lrow' + (on ? ' on' : '') + '"><span>' + (on ? '✓ ' : '○ ') + esc(text) + '</span></div>';
  }
  function optbtn(act, k, cls, b, small) {
    return '<button type="button" class="ct-optbtn' + (cls || '') + '" data-act="' + act + '" data-k="' + k + '"><b>' + b + '</b><small>' + small + '</small></button>';
  }
  function rxCardHTML() {
    var p = S.patient;
    return '<div class="ct-card ct-rxcard" id="ct-rxcard">' +
      '<div class="t">📋 처방 · <span class="ct-rxtp">흉관</span></div>' +
      '<div class="rxline">' + esc(rxSummary()) + '</div>' +
      '<div class="rxsub">' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ') · ' + esc(p.room) + ' · ' + esc(p.dx) + '</div>' +
      '</div>';
  }
  function checkCardHTML() {
    var c = S.check, hygDone = S.hygList.main.count > 0;
    var ev = checkEvType();
    var h = rxCardHTML() +
      '<div class="ct-card ct-stepcard ct-linecard" id="ct-ckcard"><div class="t">🧼 손위생 · 대상자 확인 · 설명 &amp; 호흡/통증·V/S 사정</div>' +
      '<div class="ct-vitsub">① 물과 비누로 <b>손위생 6단계</b>를 시행합니다 (상단 [물과 비누] 버튼) ' + (hygDone ? '<b class="ct-okmark">✓ 완료</b>' : '<b class="ct-needmark">미시행 — 누락 −2!</b>') + '</div>' +
      '<div class="ct-vitsub" style="margin-top:3px;">② 대상자 확인 — 개방형 질문으로 성함을 묻고 입원팔찌·등록번호를 처방지와 대조합니다.</div>' +
      '<div class="ct-optrow">' +
      ASK_OPTS.map(function (o) {
        var cls = c.ask === o[0] ? (c.askOk ? ' on' : ' bad') : '';
        return optbtn('ct-ask-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>';
    if (ev) {
      h += '<div class="ct-tuberes bad"><span>' + (ev === 'copd' ? '고령 COPD·저산소' : '분기') + '</span><b>' + esc(checkEvTitle()) + ' — 알맞게 응대하세요!</b></div>' +
        '<div class="ct-optrow">' +
        checkEvOpts().map(function (o) {
          var cls = c.ev === o[0] ? (c.evOk ? ' on' : ' bad') : '';
          return optbtn('ct-check-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += CHECK_ROWS.map(function (r) { return lrow('ct-check-row', r[0], c.rows[r[0]], r[1]); }).join('') +
      '<div class="ct-tuberes"><span>대상자</span><b>' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.cc) + '</b></div>' +
      '<div class="ct-tuberes"><span>V/S · SpO₂</span><b id="ct-vitals-val">' + esc(vitalsText()) + '</b></div>' +
      '<div class="ct-note">폐쇄형 질문 −2! · 손위생 누락 −2! · 호흡곤란·흉통·SpO₂·활력징후를 빠뜨리지 마세요. SpO₂ 저하 시 반좌위·처방 저유량 산소·흉관 기능 확인·보고, COPD는 고농도 산소 시 CO₂ 저류 위험!</div></div>';
    return h;
  }
  function protectCardHTML() {
    var p = S.protect, ev = protectEvType();
    var h = '<div class="ct-card ct-stepcard ct-linecard" id="ct-ptcard"><div class="t">🛏 프라이버시 · 반좌위(30~45°) · 침상 정리 · 청결 장갑</div>' +
      '<div class="ct-vitsub">흉관 관찰 전 대상자를 안전하고 편안하게 준비합니다 — 순서대로 누르세요.</div>';
    if (ev) {
      h += '<div class="ct-tuberes bad"><span>소아·흉관 만지기</span><b>' + esc(protectEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="ct-optrow">' +
        protectEvOpts().map(function (o) {
          var cls = p.ev === o[0] ? (p.evOk ? ' on' : ' bad') : '';
          return optbtn('ct-protect-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += PROTECT_ROWS.map(function (r) { return lrow('ct-protect-row', r[0], p.rows[r[0]], r[1]); }).join('') +
      '<div class="ct-note">등받이를 30~45° 올린 반좌위로 호흡을 편하게 하고 배액관이 당겨지지 않게 침상 주변을 정리합니다 · 청결 장갑을 착용합니다.</div></div>';
    return h;
  }
  function systemCardHTML() {
    var sy = S.system;
    var h = '<div class="ct-card ct-stepcard ct-linecard" id="ct-sycard"><div class="t">📦 배액 시스템 위치·연결 점검 — 가슴보다 낮게·수직</div>' +
      '<div class="ct-wdisp"><small>배액병 위치</small><b id="ct-sys-val">' + (sy.optOk ? '가슴 아래' : '—') + '</b><span>' + esc(bottleLabel()) + ' · 가슴보다 낮게 수직 · 처방 흡인압 −20cmH₂O</span></div>' +
      '<div class="ct-vitsub">① 배액병 위치로 올바른 것을 고르세요 — <b>가슴보다 낮게·수직·바닥에 안정</b>!</div>' +
      '<div class="ct-optrow">' +
      SYSTEM_OPTS.map(function (o) {
        var cls = sy.opt === o[0] ? (sy.optOk ? ' on' : ' bad') : '';
        return optbtn('ct-system-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>' +
      SYSTEM_ROWS.map(function (r) { return lrow('ct-system-row', r[0], sy.rows[r[0]], r[1]); }).join('') +
      '<div class="ct-note">배액병을 가슴 위로 올리기·흔들기·옆으로 눕히기 −2! · 배액병은 환자 가슴보다 낮은 곳에 수직으로 안정되게 두고(중력 배액, 역류·기흉 예방) · 연결부 밀폐·꺾임·압박·늘어짐(dependent loop)을 확인하며 임의로 열거나 clamp하지 않습니다.</div></div>';
    return h;
  }
  function sealCardHTML() {
    var sl = S.seal, ev = sealEvType();
    var h = '<div class="ct-card ct-stepcard ct-linecard" id="ct-slcard"><div class="t">💧 수봉실(Water seal) 관찰 — 호흡 시 수면 파동(tidaling)</div>' +
      '<div class="ct-wdisp"><small>수봉실</small><b id="ct-seal-val">' + (ev ? (sl.evOk ? '지속 기포 보고' : '지속 기포!') : (sl.optOk ? '파동(tidaling) 정상' : '—')) + '</b><span>수봉실 수위 2cm(멸균 증류수) · 호기 시 기포 관찰</span></div>';
    if (ev) {
      h += '<div class="ct-tuberes bad"><span>지속 기포(공기 누출)</span><b>' + esc(sealEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="ct-optrow">' +
        sealEvOpts().map(function (o) {
          var cls = sl.ev === o[0] ? (sl.evOk ? ' on' : ' bad') : '';
          return optbtn('ct-seal-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    } else {
      h += '<div class="ct-vitsub">① 수봉실 관찰 소견을 고르세요 — <b>호흡 시 수면 파동(tidaling)은 정상</b>!</div>' +
        '<div class="ct-optrow">' +
        WATERS_OPTS.map(function (o) {
          var cls = sl.opt === o[0] ? (sl.optOk ? ' on' : ' bad') : '';
          return optbtn('ct-seal-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += WATERS_ROWS.map(function (r) { return lrow('ct-seal-row', r[0], sl.rows[r[0]], r[1]); }).join('') +
      '<div class="ct-note">지속적 기포(continuous bubbling)는 공기 누출을 시사 — 시스템 연결·꺾임·흉관 위치를 확인하고 담당에게 즉시 보고! · 기침·움직임 시 일시적 기포는 정상일 수 있습니다 · 기포를 멈추려 clamp하면 긴장성 기흉 위험!</div></div>';
    return h;
  }
  function drainCardHTML() {
    var dr = S.drain, ev = drainEvType();
    var h = '<div class="ct-card ct-stepcard ct-linecard" id="ct-drcard"><div class="t">📏 배액량·성상 확인 — 눈금·시간당 배액량·색</div>' +
      '<div class="ct-wdisp"><small>배액</small><b id="ct-drain-val">' + S.rate + '<em> mL/h</em></b><span>' + esc(S.color) + ' · 누적 ' + S.total + ' mL' + (S.calc ? ' · ' + S.hours + '시간' : '') + '</span></div>';
    if (ev) {
      h += '<div class="ct-tuberes bad"><span>' + (ev === 'bleed' ? '활동성 출혈 의심' : '시간당 배액량 계산') + '</span><b>' + esc(drainEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="ct-optrow">' +
        drainEvOpts().map(function (o) {
          var cls = dr.ev === o[0] ? (dr.evOk ? ' on' : ' bad') : '';
          return optbtn('ct-drain-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    } else {
      h += '<div class="ct-tuberes"><span>배액 관찰</span><b>' + esc(S.color) + ' ' + S.rate + ' mL/h · 누적 ' + S.total + ' mL — 눈금으로 시간당 배액량을 측정하고 선홍색 ≥100~150mL/h면 즉시 보고</b></div>';
    }
    h += DRAIN_ROWS.map(function (r) { return lrow('ct-drain-row', r[0], dr.rows[r[0]], r[1]); }).join('') +
      '<div class="ct-note">눈금은 배액병 바닥과 같은 높이에서 읽습니다 · 색·양상: 혈성(선홍색)·장액혈성·장액성·혼탁/농성 · 선홍색 다량 배액(≥100~150mL/h)은 활동성 출혈을 시사 — 활력징후 확인·즉시 보고·수액/수혈 준비 · 배액통을 비우거나 clamp로 출혈을 가리지 않습니다.</div></div>';
    return h;
  }
  function suctionCardHTML() {
    var su = S.suction;
    var h = '<div class="ct-card ct-stepcard ct-linecard" id="ct-sucard"><div class="t">🎛 흡인압(Suction control) 확인 — 처방 −20cmH₂O</div>' +
      '<div class="ct-wdisp"><small>흡인압</small><b id="ct-suc-val">' + (su.optOk ? '−20cmH₂O' : '—') + '</b><span>처방 흡인압 · 흡인압 조절실 기포 정도</span></div>' +
      '<div class="ct-vitsub">① 흡인압 확인 소견을 고르세요 — <b>처방 흡인압(보통 −20cmH₂O)·기포 정도 확인</b>!</div>' +
      '<div class="ct-optrow">' +
      SUCTION_OPTS.map(function (o) {
        var cls = su.opt === o[0] ? (su.optOk ? ' on' : ' bad') : '';
        return optbtn('ct-suction-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>' +
      SUCTION_ROWS.map(function (r) { return lrow('ct-suction-row', r[0], su.rows[r[0]], r[1]); }).join('') +
      '<div class="ct-note">처방 압력(보통 −20cmH₂O)을 초과하거나 0으로 두면 −2! · 흡인압 조절실의 기포가 부드럽게 보이는지, 물 넘침은 없는지 확인하고 배액실·수봉실 수위와 연결관 밀폐를 다시 확인합니다.</div></div>';
    return h;
  }
  function siteCardHTML() {
    var si = S.wound, ev = siteEvType();
    var h = '<div class="ct-card ct-stepcard ct-linecard" id="ct-sicard"><div class="t">🔍 삽입 부위 사정 · 밀폐 드레싱 · 고정</div>' +
      '<div class="ct-wdisp"><small>흉관</small><b id="ct-site-val">' + esc(S.site) + '</b><span>' + esc(S.tube) + ' · 밀폐 드레싱 · 피하기종 촉진</span></div>';
    if (ev) {
      h += '<div class="ct-tuberes bad"><span>접착제 알레르기</span><b>' + esc(siteEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="ct-optrow">' +
        siteEvOpts().map(function (o) {
          var cls = si.ev === o[0] ? (si.evOk ? ' on' : ' bad') : '';
          return optbtn('ct-site-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    } else if (S.emphysema) {
      h += '<div class="ct-tuberes bad"><span>피하기종</span><b>삽입 부위 주변·목까지 피부가 부풀고 만지면 뽀드득거림 — 공기 누출 보고 필요</b></div>';
    } else {
      h += '<div class="ct-tuberes"><span>삽입 부위</span><b>밀폐 드레싱 유지 · 발적·삼출·공기 누출 없음 · 피하기종 없음 · 고정 양호</b></div>';
    }
    h += SITE_ROWS.map(function (r) { return lrow('ct-site-row', r[0], si.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="ct-cta ct-cardbtn ct-dangerbtn" data-act="ct-clamp-trap">Kelly 겸자로 배액관을 잠근다</button>' +
      '<div class="ct-note">임의 클램핑 −2! · 배액관 clamp는 기흉·심정지를 유발할 수 있어 처방·지침 없이 하지 않습니다 · 드레싱이 젖거나 오염되었으면 멸균 장갑으로 무균 교환하고, 발적·삼출·공기 누출·피하기종(촉진 시 뽀드득)은 기록하고 보고합니다.</div></div>';
    return h;
  }
  function emergCardHTML() {
    var em = S.emerg, ev = emergEvType();
    var h = '<div class="ct-card ct-stepcard ct-linecard" id="ct-emcard"><div class="t">🚨 응급 상황 대응 — 흉관 이탈·연결 분리·배액병 전도/파손</div>';
    if (ev) {
      var lb = ev === 'dislodge' ? '흉관 완전 이탈' : (ev === 'disconnect' ? '연결 분리' : '배액병 전도/파손');
      h += '<div class="ct-tuberes bad"><span>' + lb + '</span><b>' + esc(emergEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="ct-optrow">' +
        emergEvOpts().map(function (o) {
          var cls = em.ev === o[0] ? (em.evOk ? ' on' : ' bad') : '';
          return optbtn('ct-emerg-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += EMERG_ROWS.map(function (r) { return lrow('ct-emerg-row', r[0], em.rows[r[0]], r[1]); }).join('') +
      '<div class="ct-note">흉관 완전 이탈: 즉시 바셀린 거즈로 삽입구를 3면 밀폐(테이프 3면)하고 담당·응급팀 호출 — 다시 밀어 넣지 않습니다 · 연결 분리: 분리된 배액관 끝을 멸균 생리식염수 2cm 깊이에 침지하고 즉시 보고 — clamp 금지 · 배액병 전도/파손: 새 3챔버 밀폐 배액병으로 교체하고 수봉실을 멸균 증류수로 채워 재연결합니다.</div></div>';
    return h;
  }
  function finishCardHTML() {
    var fr = finRows();
    var hyDone = S.hygList.fin.count > 0;
    var ev = finishEvType();
    var h = '<div class="ct-card ct-stepcard ct-linecard" id="ct-fncard"><div class="t">🧹 체위·활동·심호흡/기침 교육 · 분리배출 · 마무리 손위생</div>';
    if (ev) {
      h += '<div class="ct-tuberes bad"><span>통증·기침 거부</span><b>' + esc(finishEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="ct-optrow">' +
        finishEvOpts().map(function (o) {
          var cls = S.finish.ev === o[0] ? (S.finish.evOk ? ' on' : ' bad') : '';
          return optbtn('ct-finish-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += fr.map(function (r) { return lrow('ct-fin-row', r[0], !!S.finish.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="ct-cta ct-cardbtn ct-dangerbtn" data-act="ct-fin-trash">사용한 장갑·헌 드레싱을 일반 쓰레기통에 버린다</button>' +
      '<button type="button" class="ct-cta ct-cardbtn' + (hyDone ? ' done' : '') + '" data-act="ct-hyg-fin">' + (hyDone ? '물과 비누로 손위생 완료 ✓' : '물과 비누로 손위생 → (6단계)') + '</button>' +
      '<div class="ct-note">일반 쓰레기통 오분리 −2! · 오염 물품은 의료폐기물통에 분리배출합니다 · 배액병은 항상 가슴 아래, 관은 당기거나 꺾지 않기, 배액통을 스스로 들거나 건드리지 않기, 기침·심호흡 격려, 배액 증가·호흡곤란·흉통·발열 시 즉시 알리기를 교육합니다 · 마무리 손위생(6단계)을 시행합니다.</div></div>';
    return h;
  }
  function recordStepCardHTML() {
    return '<div class="ct-card ct-stepcard ct-recstep" id="ct-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="ct-vitsub">주호소(c.c)·배액량/성상/누적·수봉실 파동/공기 누출·흡인압·삽입 부위/피하기종·V/S·SpO₂·보고 여부·대상자 반응을 기록하세요.</div>' +
      '<button type="button" class="ct-cta ct-cardbtn" data-act="ct-open-record">간호기록지 작성 →</button></div>';
  }
  function sceneForStep() {
    var id = curStep().id;
    if (id === 'prep') return cartScene();
    if (id === 'check') return suppliesScene();
    if (id === 'protect') return suppliesScene();
    if (id === 'system') return systemScene();
    if (id === 'seal') return systemScene();
    if (id === 'drain') return systemScene();
    if (id === 'suction') return systemScene();
    if (id === 'site') return dressingScene();
    if (id === 'emerg') return emergencyScene();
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
      h += '<div class="ct-card ct-rxcard" id="ct-rxcard">' +
        '<div class="t">📋 처방 · <span class="ct-rxtp">흉관</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.dx) + '</div>' +
        '<div class="rxsub rxneed">3챔버 밀폐 배액병·Kelly 겸자 2개(고무 패드)·바셀린 거즈·멸균 거즈·넓은 반창고·청결/멸균 장갑·멸균 생리식염수·청진기·SpO₂ 모니터·의료폐기물통·손소독제·간호기록지·벽 흡인 조절기·소독솜 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="ct-chip ct-countchip">🧺 담은 물품 <b id="ct-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[PREP_SLOTS.length - 1];
        h += '<div class="ct-slot sm" style="left:' + (sl[0] * 100).toFixed(1) + '%;top:' + (sl[1] * 100).toFixed(1) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.short || it.name) + '</b></div>';
      });
    } else if (id === 'check') {
      h += checkCardHTML();
      var ckDone = CHECK_ROWS.every(function (r) { return S.check.rows[r[0]]; });
      h += '<div class="ct-chip ct-bpchip" style="left:auto;right:2%;top:2%;">' + (S.hygList.main.count > 0 ? '손위생 ✓' : '손위생 필요') + ' · ' + (S.check.askOk ? '대상자 확인 ✓' : '대상자 확인') + ' · ' + (ckDone ? '설명·사정 ✓' : '설명·사정') + (checkEvType() && S.check.evOk ? ' · 분기 대응 ✓' : '') + '</div>';
    } else if (id === 'protect') {
      h += protectCardHTML();
      var prd = PROTECT_ROWS.filter(function (r) { return S.protect.rows[r[0]]; }).length;
      h += '<div class="ct-chip ct-bpchip" style="left:auto;right:2%;top:2%;">보호·준비 ' + prd + '/4' + (protectEvType() && S.protect.evOk ? ' · 소아 대응 ✓' : '') + '</div>';
    } else if (id === 'system') {
      h += systemCardHTML();
      var syd = SYSTEM_ROWS.filter(function (r) { return S.system.rows[r[0]]; }).length;
      h += '<div class="ct-chip ct-bpchip" style="left:auto;right:2%;top:2%;">' + (S.system.optOk ? '가슴 아래 수직 ✓' : '배액병 위치') + ' · 점검 ' + syd + '/4</div>';
    } else if (id === 'seal') {
      h += sealCardHTML();
      var sld = WATERS_ROWS.filter(function (r) { return S.seal.rows[r[0]]; }).length;
      h += '<div class="ct-chip ct-bpchip" style="left:auto;right:2%;top:2%;">' + (sealEvType() ? (S.seal.evOk ? '지속 기포 보고 ✓' : '지속 기포!') : (S.seal.optOk ? 'tidaling 정상 ✓' : '수봉실 관찰')) + ' · 관찰 ' + sld + '/3</div>';
    } else if (id === 'drain') {
      h += drainCardHTML();
      var drd = DRAIN_ROWS.filter(function (r) { return S.drain.rows[r[0]]; }).length;
      h += '<div class="ct-chip ct-bpchip" style="left:auto;right:2%;top:2%;">' + (drainEvType() === 'bleed' ? (S.drain.evOk ? '출혈 보고 ✓' : '활동성 출혈!') : (drainEvType() === 'calc' ? (S.drain.evOk ? '110mL/h ✓' : '배액량 계산!') : '배액 관찰')) + ' · ' + S.rate + 'mL/h · 확인 ' + drd + '/4</div>';
    } else if (id === 'suction') {
      h += suctionCardHTML();
      var sud = SUCTION_ROWS.filter(function (r) { return S.suction.rows[r[0]]; }).length;
      h += '<div class="ct-chip ct-bpchip" style="left:auto;right:2%;top:2%;">' + (S.suction.optOk ? '−20cmH₂O ✓' : '흡인압') + ' · 확인 ' + sud + '/3</div>';
    } else if (id === 'site') {
      h += siteCardHTML();
      var sid = SITE_ROWS.filter(function (r) { return S.wound.rows[r[0]]; }).length;
      h += '<div class="ct-chip ct-bpchip" style="left:auto;right:2%;top:2%;">' + (siteEvType() ? (S.wound.evOk ? '알레르기 대응 ✓' : '접착제 알레르기!') : '삽입 부위 사정') + ' · ' + sid + '/4' + (S.wound.clamped ? ' · 클램핑!' : '') + '</div>';
    } else if (id === 'emerg') {
      h += emergCardHTML();
      var emd = EMERG_ROWS.filter(function (r) { return S.emerg.rows[r[0]]; }).length;
      h += '<div class="ct-chip ct-bpchip" style="left:auto;right:2%;top:2%;">' + (emergEvType() ? (S.emerg.evOk ? '응급 대응 ✓' : '응급 상황!') : '응급 상황 없음') + ' · 확인 ' + emd + '/3</div>';
    } else if (id === 'finish') {
      h += finishCardHTML();
      var frd = finRows().filter(function (r) { return !!S.finish.rows[r[0]]; }).length;
      h += '<div class="ct-chip ct-bpchip" style="left:auto;right:2%;top:2%;">' + (finishEvType() ? (S.finish.evOk ? '통증·기침 대응 ✓' : '기침 거부!') : '교육·분리배출') + ' · ' + frd + '/' + finRows().length + (S.hygList.fin.count ? ' · 손위생 ✓' : ' · 손위생 필요') + '</div>';
    } else if (id === 'recordstep') {
      h += recordStepCardHTML();
      h += '<div class="ct-chip ct-bpchip" style="left:auto;right:2%;top:2%;">' + esc(tubeLabel()) + ' · ' + esc(S.site) + '</div>';
    }
    var __scV = null; try { var __pv = M.refs.ov.querySelector('.ct-linecard'); if (__pv) __scV = __pv.scrollTop; } catch (ePv) {}
    M.refs.ov.innerHTML = h;
    if (__scV != null) { try { var __pv2 = M.refs.ov.querySelector('.ct-linecard'); if (__pv2) __pv2.scrollTop = __scV; } catch (ePv2) {} }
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="ct-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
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
      h = '<button type="button" class="ct-cta sub" data-act="ct-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') h = '<button type="button" class="ct-cta" data-act="ct-prep-done">준비 완료 →</button>';
    else if (id === 'check') h = '<button type="button" class="ct-cta' + (checkReady() ? '' : ' alt') + '" data-act="ct-check-done">확인 완료 →</button>';
    else if (id === 'protect') h = '<button type="button" class="ct-cta' + (protectReady() ? '' : ' alt') + '" data-act="ct-protect-done">확인 완료 →</button>';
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
        '<div class="ct-hyg-frame" id="ct-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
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
        '<div class="ct-emr-row"><span>손위생·대상자 확인</span><b>물과 비누로 손위생 6단계 → “성함이 어떻게 되세요?” 개방형 질문 → 입원팔찌·등록번호를 처방지와 대조 → 목적·절차 설명, 손 들기 수신호 약속, 호흡곤란·흉통·발열 사정, SpO₂·활력징후 측정, 흉관 종류·삽입 부위·처방 흡인압·이전 배액량 확인 (고령 COPD SpO₂ 저하 시 반좌위·처방 저유량 산소·흉관 기능 확인·보고)</b></div>' +
        '<div class="ct-emr-row"><span>물품 준비</span><b>3챔버 밀폐 배액병(수봉실·배액실·흡인압 조절실)·Kelly 겸자 2개(팁 고무 패드)·바셀린 거즈·멸균 거즈·넓은 반창고·고정 테이프·청결 장갑·멸균 장갑·멸균 생리식염수·청진기·SpO₂ 모니터·의료폐기물통·손소독제·간호기록지·벽 흡인 조절기·소독솜·클로르헥시딘 (함정: 배액병에 수돗물·고무 패드 없는 날카로운 겸자 팁·개봉 방치 거즈)</b></div>' +
        '<div class="ct-emr-row"><span>보호·준비</span><b>프라이버시 보호(커튼·스크린) · 등받이 30~45° 반좌위 · 침상 주변 정리(배액관이 당겨지거나 꺾이지 않게) · 청결 장갑 (소아가 흉관을 만지려 하면 보호자와 함께 손을 부드럽게 막고 고정·위치 확인 후 자세 안정)</b></div>' +
        '<div class="ct-emr-row"><span>배액 시스템 위치·연결</span><b>배액병은 환자 가슴 높이보다 낮은 곳(침대 아래)에 수직으로 안정되게 — 가슴 위로 올리거나 흔들거나 옆으로 눕히지 않음(역류·기흉) · 흉관-연결관-배액병 연결부 밀폐 확인 · 관 꺾임·압박·늘어짐(dependent loop) 제거 · 배액 시스템을 임의로 열거나 clamp하지 않음(처방·지침에 따라 담당과 상의)</b></div>' +
        '<div class="ct-emr-row"><span>수봉실(Water seal) 관찰</span><b>수봉실 수위(멸균 증류수 2cm) 확인 · 호흡 시 수면 파동(tidaling)은 정상 · 기침·움직임 없이 지속적 기포(continuous bubbling)는 공기 누출을 시사 — 시스템 연결·꺾임·흉관 위치 확인 후 담당 즉시 보고 · 기포를 멈추려 clamp 금지</b></div>' +
        '<div class="ct-emr-row"><span>배액량·성상</span><b>배액실 눈금을 배액병 바닥과 같은 높이에서 읽어 시간당 배액량(mL/h) 확인 · 색·양상(혈성(선홍색)·장액혈성·장액성·혼탁/농성)·점도 · 누적 배액량 추세 비교 · 선홍색 다량 배액(≥100~150mL/h)은 활동성 출혈 — 기록·활력징후 확인·즉시 보고·수액/수혈 준비 · 예: 3시간 330mL → 330÷3=110mL/h</b></div>' +
        '<div class="ct-emr-row"><span>흡인압(Suction control)</span><b>처방된 흡인압(보통 −20cmH₂O)과 벽 흡인 조절기 설정 확인 · 흡인압 조절실의 기포 정도(과도한 기포·물 넘침) 확인 · 처방 압력 초과·0으로 두기·조절기 분리 금지</b></div>' +
        '<div class="ct-emr-row"><span>삽입 부위 사정·드레싱</span><b>삽입 부위 밀폐 드레싱·고정 유지(젖음·오염 시 멸균 장갑으로 무균 교환) · 발적·삼출·공기 누출 확인 · 주변 촉진으로 피하기종(뽀드득거림) 확인 · 접착제 알레르기(발진·물집) 시 저자극·비접착(실리콘) 드레싱으로 변경·감염과 감별·보고 · 임의 클램핑 금지</b></div>' +
        '<div class="ct-emr-row"><span>응급 상황 대응</span><b>흉관 완전 이탈: 즉시 바셀린 거즈로 삽입구 3면 밀폐(테이프 3면) + 담당·응급팀 즉시 보고(다시 밀어 넣지 않음) · 연결 분리: 분리된 배액관 끝을 멸균 생리식염수 2cm 깊이에 침지 + 즉시 보고(clamp 금지) · 배액병 전도/파손: 새 3챔버 밀폐 배액병으로 교체하고 수봉실을 멸균 증류수로 채워 재연결</b></div>' +
        '<div class="ct-emr-row"><span>마무리</span><b>체위·활동·심호흡/기침 교육(배액병은 항상 가슴 아래·관 당기거나 꺾지 않기·배액통 스스로 들거나 건드리지 않기·배액 증가·호흡곤란·흉통·발열 시 즉시 보고, 통증으로 기침 거부 시 통증 사정·진통제 확인·베개로 절개부 지지) · 오염 물품 의료폐기물통 분리배출 · 마무리 손위생 6단계 · 간호기록지</b></div></div>' +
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
    return '삽입 부위 밀폐 드레싱 유지·고정 양호, 발적·삼출·공기 누출 없음, 피하기종 없음';
  }
  function emergDesc() {
    if (S.dislodge) return '흉관 완전 이탈 — 즉시 바셀린 거즈 3면 밀폐(테이프 3면)·담당·응급팀 호출, 다시 밀어 넣지 않음';
    if (S.disconnect) return '연결 분리 — 배액관 끝을 멸균 생리식염수 2cm 깊이에 침지·담당·응급팀 호출, clamp 금지';
    if (S.tipped) return '배액병 전도/파손 — 새 3챔버 밀폐 배액병으로 교체·수봉실 멸균 증류수 재연결';
    return '흉관 이탈·연결 분리·배액병 전도/파손 없음 — 응급 대처 물품·보고 체계 확인';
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
          '<div class="ct-rec-field"><span>배액병</span><b>' + esc(bottleLabel()) + ' · 가슴보다 낮게 수직·바닥에 안정</b></div>' +
          '<div class="ct-rec-field"><span>배액량 · 성상 · 누적</span><b>' + esc(drainDesc()) + '</b></div>' +
          '<div class="ct-rec-field"><span>수봉실 파동 · 공기 누출</span><b>' + esc(sealDesc()) + '</b></div>' +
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
    var abortMsg = '';
    var h = '<div class="ct-cover" id="ct-res-cover"><div class="ct-result">' +
      '<div class="ct-res-top">' +
        '<div class="ct-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="ct-res-title"><div class="k">확장 임상 술기 26번 · 흉관 배액(Chest tube) 관리</div><h2>26 흉관 배액(Chest tube) 관리</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="ct-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="ct-res-body">' + abortMsg +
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

  function enterStep(i) {
    i = clamp(Number(i) || 0, 0, 10);
    S.stepIdx = i; S.phase = i === 0 ? 'prep' : 'run'; S.armed = null; S.drag = null; S.emrOpen = false; S.complete = null;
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(26, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(26, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(), aborted: S.aborted,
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
    if (t.closest && t.closest('.ct-tray-item')) return;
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
        else { if (S.prep.sel.length >= S.items.filter(function (it) { return it.ok; }).length) { toast('카트 선반이 가득 찼어요', 'info'); return; } S.prep.selMap[idx] = true; S.prep.sel.push(idx); fx('pick'); }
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
    if (act === 'ct-abort-done') { finishAborted(); return; }
    if (act === 'ct-hyg') {
      var mth = el ? el.getAttribute('data-m') : 'soap';
      if (id === 'finish') openHyg('fin', mth);
      else openHyg('main', mth);
      return;
    }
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
    /* ── 2/11 손위생·대상자 확인·설명·호흡/통증·V/S 사정 ── */
    if (act === 'ct-ask-opt') {
      if (id !== 'check') return;
      var ak = el.getAttribute('data-k'); S.check.ask = ak;
      if (ak === 'open') { S.check.askOk = true; fx('tap'); toast('개방형 질문 ✓ — “성함이 어떻게 되세요?”', 'ok'); }
      else { S.check.askOk = false; addErr('ask-closed', '폐쇄형 질문 — “OOO 님이세요?”라고 물으면 동명이인·대상자 오인을 막을 수 없습니다. 개방형 질문으로 성함을 확인합니다 (−2)', 'ask-closed', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-check-ev-opt') {
      if (id !== 'check') return;
      var ek = el.getAttribute('data-k'); S.check.ev = ek;
      var et = checkEvType();
      if (ek === checkEvGood()) {
        S.check.evOk = true; fx('ok');
        if (et === 'copd') { S.times.reported = hhmmNow(); toast('SpO₂ 88% 저산소 — 반좌위·처방 저유량 산소·흉관 기능 확인·담당 보고 ✓', 'ok'); }
      } else {
        S.check.evOk = false;
        var emsg;
        if (ek === 'higho2') emsg = '고농도 산소를 줌 — COPD는 CO₂ 저류 위험이 있습니다. 반좌위·처방 저유량 산소(1~2L/min)·흉관 기능 확인·보고 (−2)';
        else if (ek === 'clamp') emsg = '흉관을 clamp함 — 긴장성 기흉 위험! 흉관 기능·호흡음을 확인하고 담당에게 보고합니다 (−2)';
        else emsg = '앙와위로 눕힘 — 호흡곤란을 악화시킵니다. 반좌위로 안정시키고 처방 저유량 산소·흉관 기능 확인·보고 (−2)';
        addErr('check-ev-wrong', emsg, 'check-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-check-row') {
      if (id !== 'check') return;
      var ck0 = el.getAttribute('data-k'); S.check.rows[ck0] = !S.check.rows[ck0]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '손위생 누락 — 대상자 확인 전 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'check-hyg', 2); return; }
      if (!S.check.askOk) { addErr('check-ask', '대상자 확인(개방형 질문) 누락 — “성함이 어떻게 되세요?”라고 개방형으로 물어 입원팔찌·등록번호를 대조해야 합니다 (−2)', 'check-ask', 2); return; }
      if (checkEvType() && !S.check.evOk) { addErr('check-ev', '고령 COPD 저산소 대응 누락 — 반좌위·처방 저유량 산소·흉관 기능 확인·담당 보고가 필요합니다 (−2)', 'check-ev', 2); return; }
      var missC = CHECK_ROWS.filter(function (r) { return !S.check.rows[r[0]]; });
      if (missC.length) { addErr('check-rows', '대상자 확인·설명·사정 누락 — ' + missC[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'check-rows-' + missC[0][0], 2); return; }
      completeStep('손위생·대상자 확인·설명·호흡/통증·V/S 사정 완료'); return;
    }
    /* ── 3/11 프라이버시·반좌위·침상 정리·청결 장갑 ── */
    if (act === 'ct-protect-ev-opt') {
      if (id !== 'protect') return;
      var pek = el.getAttribute('data-k'); S.protect.ev = pek;
      if (pek === protectEvGood()) { S.protect.evOk = true; fx('ok'); toast('보호자와 함께 손 막기·흉관 고정 확인·자세 안정 ✓', 'ok'); }
      else {
        S.protect.evOk = false;
        var pmsg;
        if (pek === 'ignore') pmsg = '아이를 그냥 두고 봄 — 흉관 이탈 위험이 큽니다. 보호자와 함께 손을 부드럽게 막고 고정·위치를 확인합니다 (−2)';
        else if (pek === 'hand') pmsg = '튜브를 아이 손에 맡김 — 이탈·손상 위험이 있습니다. 손을 부드럽게 막고 고정을 확인합니다 (−2)';
        else pmsg = '억지로 세게 누름 — 통증·손상 위험이 있습니다. 보호자와 함께 부드럽게 손을 막고 자세를 안정시킵니다 (−2)';
        addErr('protect-ev-wrong', pmsg, 'protect-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-protect-row') {
      if (id !== 'protect') return;
      var pk = el.getAttribute('data-k'); S.protect.rows[pk] = !S.protect.rows[pk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-protect-done') {
      if (id !== 'protect') return;
      if (protectEvType() && !S.protect.evOk) { addErr('protect-ev-miss', '소아 흉관 만지기 대응 누락 — 보호자와 함께 손을 부드럽게 막고 고정·위치 확인 후 자세를 안정시켜야 합니다 (−2)', 'protect-ev-miss', 2); return; }
      var missPr = PROTECT_ROWS.filter(function (r) { return !S.protect.rows[r[0]]; });
      if (missPr.length) { addErr('protect-rows', '프라이버시·반좌위·침상 정리·청결 장갑 누락 — ' + missPr[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'protect-rows-' + missPr[0][0], 2); return; }
      completeStep('프라이버시·반좌위·침상 정리·청결 장갑 완료'); return;
    }
    /* ── 4/11 배액 시스템 위치·연결 점검 ── */
    if (act === 'ct-system-opt') {
      if (id !== 'system') return;
      var yk = el.getAttribute('data-k'); S.system.opt = yk;
      if (yk === 'low') { S.system.optOk = true; fx('tap'); toast('배액병 가슴 아래·수직·바닥에 안정 ✓', 'ok'); }
      else {
        S.system.optOk = false;
        var ymsg;
        if (yk === 'raise') ymsg = '배액병을 환자 가슴 위 침대에 올림 — 배액이 역류해 기흉·감염이 생길 수 있습니다. 가슴보다 낮은 곳에 수직으로 둡니다 (−2)';
        else if (yk === 'shake') ymsg = '배액통을 흔듦 — 역류와 통증이 생깁니다. 흔들지 말고 가슴보다 낮게 안정되게 둡니다 (−2)';
        else ymsg = '배액병을 옆으로 눕힘 — 수봉실 밀폐와 기포 판정이 어려워집니다. 수직으로 세워 가슴보다 낮게 둡니다 (−2)';
        addErr('system-wrong', ymsg, 'system-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-system-row') {
      if (id !== 'system') return;
      var yrk = el.getAttribute('data-k'); S.system.rows[yrk] = !S.system.rows[yrk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-system-done') {
      if (id !== 'system') return;
      if (!S.system.optOk) {
        if (S.system.opt) addErr('system-miss', '배액병 위치 오류 — 환자 가슴보다 낮은 곳에 수직으로 안정되게 두어야 합니다 (−2)', 'system-miss', 2);
        else addErr('system-none', '배액병 위치 선택 누락 — 가슴보다 낮게 수직으로 두어야 합니다 (−2)', 'system-none', 2);
        return;
      }
      var missS = SYSTEM_ROWS.filter(function (r) { return !S.system.rows[r[0]]; });
      if (missS.length) { addErr('system-rows', '배액 시스템 위치·연결 점검 누락 — ' + missS[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'system-rows-' + missS[0][0], 2); return; }
      completeStep('배액 시스템 위치·연결 점검 완료'); return;
    }
    /* ── 5/11 수봉실(Water seal) 관찰 ── */
    if (act === 'ct-seal-ev-opt') {
      if (id !== 'seal') return;
      var sek = el.getAttribute('data-k'); S.seal.ev = sek;
      if (sek === sealEvGood()) { S.seal.evOk = true; S.times.reported = hhmmNow(); fx('ok'); toast('지속 기포 — 시스템 연결·꺾임·흉관 위치 확인·담당 즉시 보고 ✓', 'ok'); }
      else {
        S.seal.evOk = false;
        var smsg;
        if (sek === 'normal') smsg = '정상이므로 기록하지 않음 — 지속 기포는 공기 누출을 시사하는 이상 소견입니다. 시스템 확인 후 담당에게 보고합니다 (−2)';
        else if (sek === 'clamp') smsg = '배액관을 clamp해 기포를 멈춤 — 긴장성 기흉·심정지를 유발할 수 있습니다. clamp 금지, 시스템 확인 후 보고 (−2)';
        else smsg = '물을 더 부어 넘치게 함 — 밀폐 시스템이 오염되고 기포 판정이 어려워집니다. 수위만 확인하고 보고합니다 (−2)';
        addErr('seal-ev-wrong', smsg, 'seal-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-seal-opt') {
      if (id !== 'seal') return;
      var sok = el.getAttribute('data-k'); S.seal.opt = sok;
      if (sok === 'tidal') { S.seal.optOk = true; fx('tap'); toast('호흡 시 수면 파동(tidaling) — 정상 ✓', 'ok'); }
      else {
        S.seal.optOk = false;
        var somsg;
        if (sok === 'flat') somsg = '수면이 움직이지 않는데 정상으로 기록함 — 파동 없음은 관 막힘·꺾임을 확인해야 합니다 (−2)';
        else if (sok === 'clamp') somsg = '배액관을 clamp해 기포를 멈춤 — 긴장성 기흉·심정지 위험이 있습니다. clamp 금지 (−2)';
        else somsg = '물을 더 부어 넘치게 함 — 밀폐 시스템이 오염되고 기포 판정이 어려워집니다 (−2)';
        addErr('seal-wrong', somsg, 'seal-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-seal-row') {
      if (id !== 'seal') return;
      var srk = el.getAttribute('data-k'); S.seal.rows[srk] = !S.seal.rows[srk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-seal-done') {
      if (id !== 'seal') return;
      if (sealEvType() && !S.seal.evOk) { addErr('seal-ev-miss', '지속 기포(공기 누출) 대응 누락 — 시스템 연결·꺾임·흉관 위치를 확인하고 담당에게 즉시 보고해야 합니다 (−2)', 'seal-ev-miss', 2); return; }
      if (!sealEvType() && !S.seal.optOk) {
        if (S.seal.opt) addErr('seal-miss', '수봉실 관찰 판정 오류 — 호흡 시 수면 파동(tidaling)이 정상입니다 (−2)', 'seal-miss', 2);
        else addErr('seal-none', '수봉실 관찰 소견 선택 누락 — 호흡 시 수면 파동(tidaling) 정상 (−2)', 'seal-none', 2);
        return;
      }
      var missSl = WATERS_ROWS.filter(function (r) { return !S.seal.rows[r[0]]; });
      if (missSl.length) { addErr('seal-rows', '수봉실 관찰 누락 — ' + missSl[0][1].replace(/^[①②③]\s*/, '') + ' (−2)', 'seal-rows-' + missSl[0][0], 2); return; }
      completeStep('수봉실(Water seal) 관찰 완료'); return;
    }
    /* ── 6/11 배액량·성상 확인 ── */
    if (act === 'ct-drain-ev-opt') {
      if (id !== 'drain') return;
      var dek = el.getAttribute('data-k'); S.drain.ev = dek;
      var det = drainEvType();
      if (dek === drainEvGood()) {
        S.drain.evOk = true; S.times.reported = hhmmNow(); fx('ok');
        if (det === 'bleed') toast('활동성 출혈 — 기록·활력징후 확인·즉시 보고·수액/수혈 준비 ✓', 'ok');
        else toast('시간당 110mL — 추세·색·활력징후 확인, 100mL/h 이상 지속 시 보고 ✓', 'ok');
      } else {
        S.drain.evOk = false;
        var dmsg;
        if (det === 'bleed') {
          if (dek === 'normal') dmsg = '정상 회복 과정이라며 기록하지 않음 — 선홍색 다량 배액(≥100~150mL/h)은 활동성 출혈을 시사합니다. 기록·V/S 확인·즉시 보고 (−2)';
          else if (dek === 'empty') dmsg = '배액통을 비워 더 빠르게 빼냄 — 출혈을 악화시키고 밀폐를 깹니다. 기록·V/S·보고·수액/수혈 준비가 먼저입니다 (−2)';
          else dmsg = '배액관을 잠금 — 혈흉·긴장성 기흉을 악화시킵니다. clamp 금지, 기록·V/S·즉시 보고 (−2)';
        } else {
          if (dek === '330') dmsg = '3시간 값을 그대로 보고함 — 시간당으로 계산해야 합니다. 330 ÷ 3 = 110mL/h (−2)';
          else if (dek === 'none') dmsg = '배액량을 계산하지 않음 — 시간당 배액량(110mL/h)과 추세 평가가 필요합니다 (−2)';
          else dmsg = '정상이라며 기록하지 않음 — 색·추세·활력징후 확인과 100mL/h 이상 지속 시 보고가 필요합니다 (−2)';
        }
        addErr('drain-ev-wrong', dmsg, 'drain-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-drain-row') {
      if (id !== 'drain') return;
      var drk = el.getAttribute('data-k'); S.drain.rows[drk] = !S.drain.rows[drk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-drain-done') {
      if (id !== 'drain') return;
      if (drainEvType() && !S.drain.evOk) {
        addErr('drain-ev-miss', (drainEvType() === 'bleed' ? '활동성 출혈 대응 누락 — 기록·활력징후 확인·즉시 보고·수액/수혈 준비가 필요합니다' : '시간당 배액량 계산·보고 판단 누락 — 330 ÷ 3 = 110mL/h, 100mL/h 이상 지속 시 보고가 필요합니다') + ' (−2)', 'drain-ev-miss', 2);
        return;
      }
      var missDr = DRAIN_ROWS.filter(function (r) { return !S.drain.rows[r[0]]; });
      if (missDr.length) { addErr('drain-rows', '배액량·성상 확인 누락 — ' + missDr[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'drain-rows-' + missDr[0][0], 2); return; }
      completeStep('배액량·성상 확인 완료'); return;
    }
    /* ── 7/11 흡인압(Suction control) 확인 ── */
    if (act === 'ct-suction-opt') {
      if (id !== 'suction') return;
      var uk = el.getAttribute('data-k'); S.suction.opt = uk;
      if (uk === 'neg20') { S.suction.optOk = true; fx('tap'); toast('처방 흡인압 −20cmH₂O·기포 정도 확인 ✓', 'ok'); }
      else {
        S.suction.optOk = false;
        var umsg;
        if (uk === 'high') umsg = '흡인압을 최대로 올림 — 처방 압력 초과는 폐·조직 손상을 유발합니다. 처방된 흡인압(보통 −20cmH₂O)을 유지합니다 (−2)';
        else if (uk === 'zero') umsg = '흡인압을 0으로 둠 — 처방된 흡인압(보통 −20cmH₂O)을 확인하고 조절합니다 (−2)';
        else umsg = '흡인 조절기를 분리하고 상압으로 방치 — 처방 흡인압 확인이 필요합니다 (−2)';
        addErr('suction-wrong', umsg, 'suction-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-suction-row') {
      if (id !== 'suction') return;
      var urk = el.getAttribute('data-k'); S.suction.rows[urk] = !S.suction.rows[urk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-suction-done') {
      if (id !== 'suction') return;
      if (!S.suction.optOk) {
        if (S.suction.opt) addErr('suction-miss', '흡인압 판정 오류 — 처방된 흡인압(보통 −20cmH₂O)과 기포 정도를 확인해야 합니다 (−2)', 'suction-miss', 2);
        else addErr('suction-none', '흡인압 확인 소견 선택 누락 — 처방 흡인압(−20cmH₂O)·기포 정도 확인 (−2)', 'suction-none', 2);
        return;
      }
      var missSu = SUCTION_ROWS.filter(function (r) { return !S.suction.rows[r[0]]; });
      if (missSu.length) { addErr('suction-rows', '흡인압(Suction control) 확인 누락 — ' + missSu[0][1].replace(/^[①②③]\s*/, '') + ' (−2)', 'suction-rows-' + missSu[0][0], 2); return; }
      completeStep('흡인압(Suction control) 확인 완료'); return;
    }
    /* ── 8/11 삽입 부위 사정·드레싱·고정 ── */
    if (act === 'ct-site-ev-opt') {
      if (id !== 'site') return;
      var aek = el.getAttribute('data-k'); S.wound.ev = aek;
      if (aek === siteEvGood()) { S.wound.evOk = true; S.times.reported = hhmmNow(); fx('ok'); toast('접착제 알레르기 — 저자극·비접착 드레싱 변경·감염 감별·보고 ✓', 'ok'); }
      else {
        S.wound.evOk = false;
        var amsg;
        if (aek === 'wider') amsg = '같은 드레싱을 더 넓게 붙임 — 알레르기가 악화됩니다. 저자극·비접착(실리콘) 드레싱으로 변경·감염과 감별·보고 (−2)';
        else if (aek === 'alcohol') amsg = '발진 부위를 알코올로 문지름 — 자극이 심해집니다. 알레르기를 의심해 대체 드레싱·보고 (−2)';
        else amsg = '드레싱을 떼고 공기 중에 둠 — 감염 위험이 큽니다. 저자극·비접착 드레싱으로 변경·감별·보고 (−2)';
        addErr('site-ev-wrong', amsg, 'site-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-site-row') {
      if (id !== 'site') return;
      var ark = el.getAttribute('data-k'); S.wound.rows[ark] = !S.wound.rows[ark]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-clamp-trap') {
      if (id !== 'site') return;
      S.wound.clamped = true;
      addErr('clamp-trap', '임의 클램핑 — 배액관을 Kelly 겸자로 잠그면 흉강 내 공기·체액이 빠지지 않아 긴장성 기흉·심정지를 유발할 수 있습니다. 처방·지침 없이 clamp하지 않습니다 (−2)', 'clamp-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-site-done') {
      if (id !== 'site') return;
      if (siteEvType() && !S.wound.evOk) { addErr('site-ev-miss', '접착제 알레르기 대응 누락 — 저자극·비접착 드레싱 변경·감염 감별·보고가 필요합니다 (−2)', 'site-ev-miss', 2); return; }
      var missSi = SITE_ROWS.filter(function (r) { return !S.wound.rows[r[0]]; });
      if (missSi.length) { addErr('site-rows', '삽입 부위 사정·드레싱·고정 누락 — ' + missSi[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'site-rows-' + missSi[0][0], 2); return; }
      completeStep('삽입 부위 사정·밀폐 드레싱·고정 확인 완료'); return;
    }
    /* ── 9/11 응급 상황 대응 ── */
    if (act === 'ct-emerg-ev-opt') {
      if (id !== 'emerg') return;
      var gek = el.getAttribute('data-k'); S.emerg.ev = gek;
      var get = emergEvType();
      if (gek === emergEvGood()) {
        S.emerg.evOk = true; S.times.reported = hhmmNow(); fx('ok');
        if (get === 'dislodge') toast('흉관 완전 이탈 — 바셀린 거즈 3면 밀폐·담당·응급팀 호출 ✓', 'ok');
        else if (get === 'disconnect') toast('연결 분리 — 멸균 생리식염수 2cm 침지·담당·응급팀 호출 ✓', 'ok');
        else toast('배액병 전도 — 새 3챔버 밀폐 배액병 교체·멸균 증류수 재연결 ✓', 'ok');
      } else {
        S.emerg.evOk = false;
        var gmsg;
        if (get === 'dislodge') {
          if (gek === 'leave') gmsg = '개방부를 그대로 둠 — 공기 유입으로 긴장성 기흉이 생깁니다. 즉시 바셀린 거즈로 3면 밀폐하고 담당·응급팀 호출 (−2)';
          else if (gek === 'reinsert') gmsg = '빠진 흉관을 다시 밀어 넣음 — 감염·폐 손상 위험이 큽니다. 다시 밀어 넣지 말고 3면 밀폐 후 응급 호출 (−2)';
          else gmsg = '환자를 앉혀 걷게 함 — 저산소·쇼크 위험이 있습니다. 즉시 3면 밀폐·응급팀 호출 (−2)';
        } else if (get === 'disconnect') {
          if (gek === 'open') gmsg = '배액관 끝을 공기 중에 그대로 둠 — 공기 유입 위험이 있습니다. 멸균 생리식염수 2cm에 침지하고 즉시 보고 (−2)';
          else if (gek === 'clamp') gmsg = '흉관을 clamp함 — 긴장성 기흉 위험이 있습니다. 배액관 끝을 멸균 생리식염수 2cm에 침지하고 호출 (−2)';
          else gmsg = '소독 없이 같은 연결관을 다시 끼움 — 감염·밀폐 불량 위험이 있습니다. 2cm 침지 후 담당·응급팀 호출 (−2)';
        } else {
          if (gek === 'upright') gmsg = '넘어진 배액병을 그냥 세워 다시 연결 — 밀폐가 깨져 역류·감염 위험이 있습니다. 새 3챔버 밀폐 배액병으로 교체 (−2)';
          else if (gek === 'tapwater') gmsg = '수봉실을 수돗물로 채움 — 수돗물은 멸균이 아닙니다. 멸균 증류수로 채웁니다 (−2)';
          else gmsg = '파손 여부를 확인하지 않고 놓아둠 — 밀폐 시스템 유지 실패. 새 밀폐 배액병으로 교체·재연결 (−2)';
        }
        addErr('emerg-ev-wrong', gmsg, 'emerg-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-emerg-row') {
      if (id !== 'emerg') return;
      var erk = el.getAttribute('data-k'); S.emerg.rows[erk] = !S.emerg.rows[erk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-emerg-done') {
      if (id !== 'emerg') return;
      if (emergEvType() && !S.emerg.evOk) {
        var em = emergEvType();
        addErr('emerg-ev-miss', (em === 'dislodge' ? '흉관 완전 이탈 대응 누락 — 바셀린 거즈 3면 밀폐·즉시 보고가 필요합니다' : (em === 'disconnect' ? '연결 분리 대응 누락 — 멸균 생리식염수 2cm 침지·즉시 보고가 필요합니다' : '배액병 전도/파손 대응 누락 — 새 밀폐 배액병 교체·재연결이 필요합니다')) + ' (−2)', 'emerg-ev-miss', 2);
        return;
      }
      var missEm = EMERG_ROWS.filter(function (r) { return !S.emerg.rows[r[0]]; });
      if (missEm.length) { addErr('emerg-rows', '응급 상황 대응·확인 누락 — ' + missEm[0][1].replace(/^[①②③]\s*/, '') + ' (−2)', 'emerg-rows-' + missEm[0][0], 2); return; }
      completeStep('응급 상황 대응·확인 완료'); return;
    }
    /* ── 10/11 체위·교육·분리배출·마무리 손위생 ── */
    if (act === 'ct-finish-ev-opt') {
      if (id !== 'finish') return;
      var fek = el.getAttribute('data-k'); S.finish.ev = fek;
      if (fek === finishEvGood()) { S.finish.evOk = true; fx('ok'); toast('통증 사정·진통제 확인·베개로 절개부 지지·기침 도움 ✓', 'ok'); }
      else {
        S.finish.evOk = false;
        var fmsg;
        if (fek === 'hold') fmsg = '기침을 참으라고 함 — 무기폐·폐렴 위험이 커집니다. 통증 사정·진통제 확인·절개부 지지 후 기침·심호흡을 돕습니다 (−2)';
        else if (fek === 'clamp') fmsg = '배액관을 잠금 — 긴장성 기흉 위험이 있습니다. clamp 금지, 절개부를 지지하며 기침합니다 (−2)';
        else fmsg = '진통제 없이 억지로 시킴 — 통증·거부가 커집니다. 통증 사정·진통제 확인 후 지지하며 기침합니다 (−2)';
        addErr('finish-ev-wrong', fmsg, 'finish-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-fin-row') {
      if (id !== 'finish') return;
      var frk = el.getAttribute('data-k'); S.finish.rows[frk] = !S.finish.rows[frk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-fin-trash') {
      if (id !== 'finish') return;
      S.finish.trash = true;
      addErr('fin-trash', '일반 쓰레기통 오분리 — 사용한 장갑·헌 드레싱은 감염성 의료폐기물입니다. 의료폐기물통에 분리배출합니다 (−2)', 'fin-trash', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ct-hyg-fin') { if (id !== 'finish') return; openHyg('fin', 'soap'); return; }
    if (act === 'ct-finish-done') {
      if (id !== 'finish') return;
      if (finishEvType() && !S.finish.evOk) { addErr('finish-ev-miss', '통증·기침 거부 대응 누락 — 통증 사정·진통제 확인·베개로 절개부 지지 후 기침·심호흡을 도와야 합니다 (−2)', 'finish-ev-miss', 2); return; }
      var missFr = finRows().filter(function (r) { return !S.finish.rows[r[0]]; });
      if (missFr.length) { addErr('fin-rows', '체위·교육·분리배출 누락 — ' + missFr[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'fin-rows-' + missFr[0][0], 2); return; }
      if (S.hygList.fin.count < 1) { addErr('fin-hyg', '마무리 손위생 누락 — 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'fin-hyg', 2); return; }
      completeStep('체위·교육·분리배출·마무리 손위생 완료'); return;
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
    var c = S.check, pt = S.protect, sy = S.system, sl = S.seal, dr = S.drain, su = S.suction, si = S.wound, em = S.emerg, fn = S.finish;
    return {
      engine: 'ctsim2', version: VERSION, id: 26, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, caseId: S.caseId, caseNote: S.caseNote, emr: S.emr, rxText: S.rxText, records: S.record.note,
      tube: S.tube, tubeLabel: tubeLabel(), site: S.site, bottle: bottleLabel(), rate: S.rate, color: S.color, drainTotal: S.total, hours: S.hours,
      vitals: Object.assign({}, S.vitals), vitalsText: vitalsText(),
      leak: !!S.leak, bleed: !!S.bleed, calc: !!S.calc, allergy: !!S.allergy, emphysema: !!S.emphysema, peds: !!S.peds,
      dislodge: !!S.dislodge, disconnect: !!S.disconnect, tipped: !!S.tipped, pain: !!S.pain, copd: !!S.copd,
      evType: checkEvType(), protectEvType: protectEvType(), sealEvType: sealEvType(), drainEvType: drainEvType(), siteEvType: siteEvType(), emergEvType: emergEvType(), finishEvType: finishEvType(), aborted: S.aborted || '',
      times: Object.assign({}, S.times),
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { ask: c.ask, askOk: !!c.askOk, rows: Object.assign({}, c.rows), ev: c.ev, evOk: !!c.evOk, evType: checkEvType(), ready: checkReady() },
      protect: { rows: Object.assign({}, pt.rows), ev: pt.ev, evOk: !!pt.evOk, evType: protectEvType(), ready: protectReady() },
      system: { opt: sy.opt, optOk: !!sy.optOk, correct: 'low', rows: Object.assign({}, sy.rows), ready: systemReady() },
      seal: { opt: sl.opt, optOk: !!sl.optOk, correct: sealCorrect(), ev: sl.ev, evOk: !!sl.evOk, evType: sealEvType(), rows: Object.assign({}, sl.rows), ready: sealReady() },
      drain: { opt: dr.opt, optOk: !!dr.optOk, ev: dr.ev, evOk: !!dr.evOk, evType: drainEvType(), rows: Object.assign({}, dr.rows), ready: drainReady() },
      suction: { opt: su.opt, optOk: !!su.optOk, correct: 'neg20', rows: Object.assign({}, su.rows), ready: suctionReady() },
      siteStep: { opt: si.opt, optOk: !!si.optOk, ev: si.ev, evOk: !!si.evOk, evType: siteEvType(), rows: Object.assign({}, si.rows), clamped: !!si.clamped, ready: siteReady() },
      emerg: { opt: em.opt, optOk: !!em.optOk, ev: em.ev, evOk: !!em.evOk, evType: emergEvType(), rows: Object.assign({}, em.rows), ready: emergReady() },
      finish: { rows: finRowsState(), rowKeys: finRows().map(function (r) { return r[0]; }), trash: !!fn.trash, ev: fn.ev, evOk: !!fn.evOk, evType: finishEvType(), ready: finishReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, totalChecks: recordChecks().length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function prefillThrough(n) {
    if (n >= 1) {
      S.check = { ask: 'open', askOk: true, rows: { band: true, explain: true, symptom: true, vitals: true, rx: true }, ev: checkEvType() ? checkEvGood() : '', evOk: !!checkEvType() };
      S.hygList.main.count = Math.max(1, S.hygList.main.count);
    }
    if (n >= 2) {
      S.protect = { rows: { privacy: true, position: true, tidy: true, gloves: true }, ev: protectEvType() ? protectEvGood() : '', evOk: !!protectEvType() };
    }
    if (n >= 3) {
      S.system = { opt: 'low', optOk: true, rows: { level: true, seal: true, kink: true, steady: true } };
      if (!S.times.measured) S.times.measured = hhmmNow();
    }
    if (n >= 4) {
      S.seal = { opt: sealEvType() ? '' : 'tidal', optOk: !sealEvType(), ev: sealEvType() ? sealEvGood() : '', evOk: !!sealEvType(), rows: { level: true, tidal: true, bubble: true } };
      if (sealEvType() && !S.times.reported) S.times.reported = hhmmNow();
    }
    if (n >= 5) {
      S.drain = { opt: '', optOk: false, ev: drainEvType() ? drainEvGood() : '', evOk: !!drainEvType(), rows: { scale: true, color: true, total: true, criteria: true } };
      if (drainEvType() && !S.times.reported) S.times.reported = hhmmNow();
    }
    if (n >= 6) {
      S.suction = { opt: 'neg20', optOk: true, rows: { order: true, bubble: true, seal: true } };
    }
    if (n >= 7) {
      S.wound = { opt: '', optOk: false, ev: siteEvType() ? siteEvGood() : '', evOk: !!siteEvType(), rows: { dressing: true, inflamed: true, subq: true, fix: true }, clamped: false };
      if (siteEvType() && !S.times.reported) S.times.reported = hhmmNow();
    }
    if (n >= 8) {
      S.emerg = { opt: '', optOk: false, ev: emergEvType() ? emergEvGood() : '', evOk: !!emergEvType(), rows: { check: true, ready: true, report: true } };
      if (emergEvType() && !S.times.reported) S.times.reported = hhmmNow();
    }
    if (n >= 9) {
      S.finish = { rows: {}, trash: false, ev: finishEvType() ? finishEvGood() : '', evOk: !!finishEvType() };
      finRows().forEach(function (r) { S.finish.rows[r[0]] = true; });
      S.hygList.fin.count = Math.max(1, S.hygList.fin.count);
    }
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.complete = null; S.aborted = '';
    S._once = {};
    S.hygList = { main: newHyg(), mid: newHyg(), fin: newHyg() };
    S.check = newCheck(); S.protect = newProtect(); S.system = newSystem(); S.seal = newSeal(); S.drain = newDrain(); S.suction = newSuction(); S.wound = newSite(); S.emerg = newEmerg(); S.finish = newFinish(); S.record = newRecord();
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
