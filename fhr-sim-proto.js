/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.36.0 — 27번 분만·태아심음 청진 「2D 벡터 황금 엔진」(NS_FHRSIM)
   ─ 01~26번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 도플러 태아심음계·초음파 젤·핀아르드 청진기(탯줄청진기)·전자태아감시기(CTG) 탐촉자 2개(FHR·TOCO)·변환기 벨트·시계/타이머·산모 수건·담요·청결 장갑·알코올 솜/소독 티슈·손소독제·간호기록지·산모 활력징후 측정기구 + 함정: 차가운/유성 윤활제·미소독 탐촉자·성인용 청진기 단독 의존, −2)
      → 2) 손위생(물과 비누 6단계) + 산모 확인(개방형 질문·입원팔찌↔기록 대조) + 목적·절차 설명 + 임신 주수/산과력(GTPAL)·파막/출혈/태동·진통 양상·산모 V/S 사정 (폐쇄형 질문 −2 · 검사 거부·불안 분기: 설명·프라이버시·동의)
      → 3) 프라이버시 · 방광 비우기 안내 · 좌측 경사(15°) 앙와위 또는 반좌위(앙와위 저혈압 예방) · 보온/복부 최소 노출 · 손 따뜻하게 (앙와위 저혈압 분기: 좌측위 전환·V/S 확인·보고)
      → 4) 레오폴드 4단계 촉진 — 1단계 자궁저부 → 2단계 태아 등/사지 → 3단계 선진부/진입 → 4단계 태위·굴곡 순서로 촉진하고 태아 등 위치(PMI) 파악 (순서 오류·거친 촉진 −2)
      → 5) 태아 등 쪽(PMI) 선정 및 젤 도포 — 두정위 배꼽 아래·둔위 배꼽 위 (젤 미도포 −2 · 탐침 위치 재확인 분기: 레오폴드로 태아 등부 재확인)
      → 6) 태아심음(FHR) 1분간 청진 + 산모 요골맥박 동시 비교 (모체 맥박 혼동 방지 −2 · 산모 맥박 혼동 분기)
      → 7) 정상 범위(110~160 bpm)·리듬·변동성 판독 — 태아 서맥(<110)·태아 빈맥(>160)·후기/변동 감퇴·고령 산모 정상 결과 분기(즉시 보고·좌측위 전환·산소/수액 준비)
      → 8) 자궁수축 사정(빈도·기간·강도·이완기 휴식) 및 분만 진행 징후 확인 — 태변 착색 양수·옥시토신 빈축·제대탈출 분기
      → 9) 전자태아감시기(CTG/NST) 탐촉자 위치 확인·고정(FHR 태아 등부·TOCO 자궁저부) 및 20~30분 기록 관찰
      → 10) 젤 닦아내기·체위/보온 정리·산모 교육(태동 감소·양수 누출·질 출혈·규칙적 진통 시 즉시 보고)·장비 소독·마무리 손위생 6단계(누락 −2 · 젤 접촉 피부염·불안 완화 분기)
      → 11) 간호기록지(주호소 c.c·~을 호소함·본명 0건·임신 주수/태위·레오폴드 소견·FHR bpm/리듬/변동성·산모 맥박 비교·자궁수축 양상·이상 소견 보고 여부·산모 반응·scrollTop 보존) → 성적표(다시 연습하기·확인·나가기)
   ─ 모든 선택자 .fhr-root 하위 스코프 격리 · html[data-fhrsim]은 마운트 중에만 존재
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
    { id: 'check', tag: '손위생·산모 확인·설명·임신력/증상 사정' },
    { id: 'protect', tag: '프라이버시·방광 비우기·좌측 경사·보온·손 따뜻하게' },
    { id: 'leopold', tag: '레오폴드 4단계 촉진·태아 등 위치 파악' },
    { id: 'pmi', tag: '태아 등 쪽(PMI) 선정·젤 도포' },
    { id: 'auscultate', tag: '태아심음 1분 청진·산모 요골맥박 비교' },
    { id: 'assess', tag: '정상 범위(110~160)·리듬·변동성 판독·이상 대응' },
    { id: 'contraction', tag: '자궁수축 사정·분만 진행 징후 확인' },
    { id: 'ctg', tag: '전자태아감시기(CTG/NST) 탐촉자 위치·고정·기록' },
    { id: 'finish', tag: '젤 닦기·체위/보온·산모 교육·장비 소독·마무리 손위생' },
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
  /* OSCE 27번 10케이스 — 사이트 osce-extra-data.js 27번 케이스와 상황 일치
     weeks=임신 주수 · gtp=산과력(GTPAL) · position=태위 · back=태아 등 쪽 · fhr=태아심박수(bpm) · mhr=산모 맥박
     rhythm=리듬 · variability=변동성 · contraction=자궁수축 양상 · amniotic=양수 양상
     routine=탐침 위치 재확인 · refuse=검사 거부·불안 · supine=앙와위 저혈압 · brech=둔위 · pulseconf=산모 맥박 혼동
     brady=태아 서맥 · tachy=태아 빈맥 · late=후기 감퇴 · variable=변동 감퇴 · elderly=고령 산모 정상 결과 설명
     gelAllergy=젤 접촉 피부염 · anxious=불안 완화 · meconium=태변 착색 양수 · oxytocin=옥시토신 빈축 · cord=제대탈출 */
  var CASE_MAP = {
    'fhr-term-routine':     { weeks: 38, gtp: 'G2 P1 (T1 A0 L1)', position: '두정위', back: '좌측 복부', fhr: 140, rhythm: '규칙적', variability: '중등도 10회/분', mhr: 74, contraction: '10분에 2~3회 · 30~40초 · 경도 · 이완기 충분', amniotic: '투명', vitals: { sbp: 120, dbp: 76, hr: 74, rr: 18, bt: 36.7, spo2: 98 }, routine: true, note: '임신 38주·정기 태아심음 청진(두정위) — 탐침을 배꼽 아래에서 옮기니 소리가 잘 안 들림: 레오폴드 촉진으로 태아 등부를 다시 확인해 그 부위에 탐침을 댄다' },
    'fhr-bradycardia':      { weeks: 39, gtp: 'G1 P0', position: '두정위', back: '좌측 복부', fhr: 96, rhythm: '규칙적', variability: '감소', mhr: 72, contraction: '10분에 4~5회 · 50초 · 강도 증가', amniotic: '투명', vitals: { sbp: 116, dbp: 70, hr: 72, rr: 20, bt: 36.8, spo2: 98 }, brady: true, supine: true, note: '분만 전 태아심박 96회/분 지속·자궁수축 증가 — 좌측 측위 전환·산소·수액 준비·자궁수축/출혈 확인·즉시 보고. 앙와위 시 어지럼·혈압 저하(앙와위 저혈압) 시 즉시 좌측위로 전환' },
    'fhr-pih-tachy':        { weeks: 35, gtp: 'G1 P0', position: '두정위', back: '우측 복부', fhr: 172, rhythm: '규칙적', variability: '중등도', mhr: 104, contraction: '10분에 2회 · 30초 · 경도', amniotic: '투명', vitals: { sbp: 162, dbp: 104, hr: 104, rr: 20, bt: 36.8, spo2: 98 }, tachy: true, pih: true, note: '임신 35주·임신성 고혈압 — 태아심박 172회/분, 산모 혈압 162/104: 즉시 재측정, 혈압·두통·시야·상복부 통증 사정, 담당 즉시 보고' },
    'fhr-ctg-contractions': { weeks: 40, gtp: 'G2 P1 (T1 A0 L1)', position: '두정위', back: '좌측 복부', fhr: 128, rhythm: '규칙적', variability: '중등도', mhr: 80, contraction: '10분에 6~7회 · 60초 · 강한 수축 · 이완기 짧음', amniotic: '투명', vitals: { sbp: 124, dbp: 76, hr: 80, rr: 20, bt: 36.8, spo2: 98 }, late: true, oxytocin: true, note: '옥시토신 점적 중 10분에 6~7회 강한 수축과 함께 태아심음 저하(후기 감퇴) — 옥시토신 즉시 중단·좌측 측위·산소·수액·즉시 보고' },
    'fhr-pregnant-teen':    { weeks: 30, gtp: 'G1 P0', position: '둔위', back: '우측 복부', fhr: 144, rhythm: '규칙적', variability: '중등도 10회/분', mhr: 72, contraction: '10분에 1~2회 · 20~30초 · 경도', amniotic: '투명', vitals: { sbp: 114, dbp: 70, hr: 72, rr: 18, bt: 36.6, spo2: 99 }, brech: true, anxious: true, note: '청소년 산모·임신 30주·둔위 — 태아 등이 배꼽 위 우측에서 촉지됨: 정상 결과를 설명하고 불안을 완화하며 이상 시 즉시 알리도록 교육' },
    'fhr-elderly-mother':   { weeks: 36, gtp: 'G2 P1 (T1 A0 L1)', position: '두정위', back: '좌측 복부', fhr: 142, rhythm: '규칙적', variability: '중등도 10회/분', mhr: 76, contraction: '10분에 1~2회 · 25초 · 경도', amniotic: '투명', vitals: { sbp: 126, dbp: 76, hr: 76, rr: 18, bt: 36.8, spo2: 98 }, elderly: true, note: '고령 산모·임신 36주·임신성 당뇨 병력 — 142회/분, 변동성 10회/분 정상: 결과 설명 후 산모 활력징후·태동·자궁수축 확인·기록' },
    'fhr-gel-allergy':      { weeks: 37, gtp: 'G1 P0', position: '두정위', back: '우측 복부', fhr: 148, rhythm: '규칙적', variability: '중등도 10회/분', mhr: 78, contraction: '10분에 1~2회 · 20초 · 경도', amniotic: '투명', vitals: { sbp: 118, dbp: 74, hr: 78, rr: 18, bt: 36.7, spo2: 98 }, gelAllergy: true, note: '태아심음 검사·초음파 젤 접촉 피부염 — 검사 후 생리식염수·물로 닦아내고 알레르기 기록·보고, 대체 젤 담당 확인' },
    'fhr-anxious-refuse':   { weeks: 36, gtp: 'G1 P0', position: '두정위', back: '좌측 복부', fhr: 146, rhythm: '규칙적', variability: '중등도 10회/분', mhr: 76, contraction: '10분에 1회 · 20초 · 경도', amniotic: '투명', vitals: { sbp: 116, dbp: 72, hr: 76, rr: 18, bt: 36.6, spo2: 98 }, refuse: true, note: '산전 검사·불안으로 검사 거부 — 검사 목적과 통증 없음을 설명하고 프라이버시를 지키며 동의를 얻어 시행' },
    'fhr-baseline-calc':    { weeks: 37, gtp: 'G2 P1 (T1 A0 L1)', position: '두정위', back: '좌측 복부', fhr: 105, rhythm: '규칙적', variability: '감소', mhr: 74, contraction: '10분에 2회 · 30초 · 경도', amniotic: '투명', vitals: { sbp: 120, dbp: 76, hr: 74, rr: 18, bt: 36.7, spo2: 98 }, brady: true, calc: true, note: '임신 37주·태아심박 105회/분 — 정상 하한 110회/분 미만(서맥): 재측정, 산모 측위·활력징후·자궁수축 확인, 보고' },
    'fhr-aminotic-meconium':{ weeks: 39, gtp: 'G1 P0', position: '두정위', back: '좌측 복부', fhr: 100, rhythm: '규칙적', variability: '감소', mhr: 80, contraction: '10분에 4~5회 · 45초 · 중등도', amniotic: '태변 착색(녹색·끈적)', vitals: { sbp: 124, dbp: 78, hr: 80, rr: 20, bt: 37.0, spo2: 97 }, brady: true, meconium: true, note: '분만 중 양수 태변 착색(녹색·끈적)·태아심박 100회/분 — 즉시 측위·산소·수액·담당 및 신생아팀 준비·재평가' }
  };
  var PRACTICE_CASE = { weeks: 38, gtp: 'G2 P1 (T1 A0 L1)', position: '두정위', back: '좌측 복부', fhr: 142, rhythm: '규칙적', variability: '중등도 10회/분', mhr: 78, contraction: '10분에 2~3회 · 30~40초 · 경도 · 이완기 충분', amniotic: '투명', vitals: { sbp: 120, dbp: 76, hr: 78, rr: 18, bt: 36.7, spo2: 98 }, note: '연습 — 산부인과 31세 여성 김OO 님, 임신 38주, 정기 태아심음 측정 처방 · 두정위 · 태아 등 좌측 복부' };
  var PREP_REQ = ['도플러 태아심음계', '초음파 젤', '핀아르드 청진기(탯줄청진기)', '전자태아감시기(CTG) 탐촉자 2개(FHR·TOCO)', '변환기 벨트', '시계·타이머', '산모 수건·담요', '청결 장갑', '알코올 솜·소독 티슈', '손소독제', '간호기록지', '산모 활력징후 측정기구'];
  var PREP_SHORT = ['도플러 태아심음계', '초음파 젤', '핀아르드 청진기', 'CTG 탐촉자 2개', '변환기 벨트', '시계·타이머', '산모 수건·담요', '청결 장갑', '알코올 솜·소독 티슈', '손소독제', '간호기록지', '활력징후 측정기구'];
  var PREP_TRAP_SHORT = ['차가운/유성 윤활제', '미소독 탐촉자', '성인용 청진기 단독'];
  var PREP_TRAPS = [
    ['차가운/유성 윤활제', '수용성 초음파 젤을 사용합니다 — 차가운 젤은 불편·자궁수축을 유발하고 유성 윤활제는 탐촉자·피부 자극과 초음파 전달 불량을 일으킵니다 (−2)'],
    ['미소독 탐촉자', '도플러·CTG 탐촉자는 사용 전후 소독액·소독 티슈로 소독합니다 — 미소독 탐촉자는 교차감염 위험이 있습니다 (−2)'],
    ['성인용 청진기 단독 의존', '태아심음 청진은 도플러 태아심음계 또는 핀아르드 청진기를 사용합니다 — 성인용 청진기 단독으로는 태아심음을 정확히 청진할 수 없습니다 (−2)']
  ];
  /* 카트 위에 담은 물품이 놓이는 자리 (3줄: 4 + 4 + 4 = 12) */
  var PREP_SLOTS = [
    [0.23, 0.250], [0.38, 0.250], [0.53, 0.250], [0.68, 0.250],
    [0.23, 0.468], [0.38, 0.468], [0.53, 0.468], [0.68, 0.468],
    [0.23, 0.680], [0.38, 0.680], [0.53, 0.680], [0.68, 0.680]
  ];
  var ASK_OPTS = [
    ['open', '“성함이 어떻게 되세요?”라고 개방형으로 물어 산모 성함을 확인한다', '정답 — 개방형 질문'],
    ['closed', '“OOO 님이세요?”라고 폐쇄형으로 물어 확인한다', '함정 −2 (폐쇄형 질문)']
  ];
  var CHECK_ROWS = [
    ['band', '① 처방지·기록과 입원팔찌·등록번호를 대조해 산모를 확인한다'],
    ['explain', '② 태아심음 청진의 목적·절차를 설명하고 불편하면 손을 드는 수신호를 약속한다'],
    ['history', '③ 임신 주수·산과력(GTPAL)·파막/출혈/태동·진통 양상을 개방형으로 사정한다'],
    ['vitals', '④ 산모 활력징후(혈압·맥박·호흡·체온)와 두통·시야·상복부 통증을 확인한다'],
    ['rx', '⑤ 처방(태아심음 청진)·태위·이전 검사 결과와 산모 상태를 확인한다']
  ];
  /* 검사 거부·불안 — STEP 2 분기 (설명·프라이버시·동의) */
  var REFUSE_OPTS = [
    ['consent', '검사 목적과 통증이 없음을 설명하고 프라이버시를 지키며 동의를 얻어 시행한다', '정답 — 설명·프라이버시·동의'],
    ['force', '강제로 탐침을 댄다', '함정 −2 (거부·불안 심화)'],
    ['noexplain', '설명 없이 진행한다', '함정 −2 (동의 없음)'],
    ['cancel', '검사를 취소하고 나간다', '함정 −2 (대안 설명 필요)']
  ];
  var PROTECT_ROWS = [
    ['privacy', '① 커튼·스크린으로 프라이버시를 보호한다'],
    ['void', '② 방광을 비우도록 안내한다(정확한 촉진을 위해)'],
    ['position', '③ 좌측 경사(15°) 앙와위 또는 반좌위로 체위를 조정한다(앙와위 저혈압 예방)'],
    ['cover', '④ 담요로 보온하고 복부만 최소로 노출한다'],
    ['warm', '⑤ 손을 비벼 따뜻하게 한 뒤 촉진·검사를 준비한다']
  ];
  /* 앙와위 저혈압 — STEP 3 분기 (좌측위 전환·활력징후 확인·보고) */
  var SUPINE_OPTS = [
    ['left', '산모를 좌측위(또는 좌측 경사 15°)로 전환하고 활력징후를 확인하며 담당에게 보고한다', '정답 — 좌측위 전환·활력징후 확인·보고'],
    ['flat', '앙와위 그대로 두고 검사를 계속한다', '함정 −2 (하대정맥 압박 악화)'],
    ['sit', '산모를 앉게 하고 그대로 둔다', '함정 −2 (저혈압 악화)'],
    ['fluid', '수액을 임의로 빠르게 올린다', '함정 −2 (처방·보고 필요)']
  ];
  /* 레오폴드 4단계 — 올바른 순서: 자궁저부 → 등/사지 → 선진부/진입 → 태위·굴곡 */
  var LEOP_ORDER = ['fundus', 'sides', 'pelvic', 'flexion'];
  var LEOP_STEPS_UI = [
    ['sides', '복부 양측을 촉진해 단단한 태아 등과 부드러운 사지의 위치를 확인한다'],
    ['flexion', '태위·굴곡을 확인해 머리가 가슴 쪽으로 잘 굴곡되었는지 확인한다'],
    ['fundus', '자궁저부를 양손으로 촉진해 태아의 머리/둔부(태위)를 확인한다'],
    ['pelvic', '치골 상부(골반 입구)를 촉진해 선진부와 진입 정도를 확인한다']
  ];
  var LEOP_ROWS = [
    ['fundus', '1단계 — 자궁저부를 촉진해 태아의 머리/둔부(태위)를 확인한다'],
    ['sides', '2단계 — 복부 양측을 촉진해 태아의 등(단단함)·사지(부드러움) 위치를 확인한다'],
    ['pelvic', '3단계 — 치골 상부(골반 입구)를 촉진해 선진부와 진입 정도를 확인한다'],
    ['flexion', '4단계 — 태위·굴곡을 확인해 머리가 가슴 쪽으로 잘 굴곡되었는지 확인한다'],
    ['back', '촉진 소견으로 태아 등이 있는 쪽(PMI)을 확인한다']
  ];
  var PMI_OPTS = [
    ['backbelow', '배꼽 아래 · 태아 등 쪽(PMI)', '두정위 — 배꼽 아래 태아 등 쪽'],
    ['backabove', '배꼽 위 · 태아 등 쪽(PMI)', '둔위 — 배꼽 위 태아 등 쪽'],
    ['mid', '배꼽 정중앙', '함정 −2 (태아 등 쪽이 아님)'],
    ['opp', '태아 등 반대쪽 복부', '함정 −2 (태아 등 쪽이 아님)']
  ];
  /* 탐침 위치 재확인 — STEP 5 분기 (fhr-term-routine) */
  var ROUTINE_OPTS = [
    ['recheck', '레오폴드 촉진으로 태아 등부를 다시 확인해 그 부위에 탐침을 댄다', '정답 — 태아 등부 재확인 후 탐침 위치 조정'],
    ['above', '배꼽 위 아무 곳에 댄다', '함정 −2 (태아 등부를 찾아야 함)'],
    ['stop', '소리가 안 들리면 검사를 중단한다', '함정 −2 (부위를 다시 찾아야 함)'],
    ['shake', '배 위에서 탐침을 흔들어 소리를 찾는다', '함정 −2 (태아 상태·모체 불편 유발)']
  ];
  var PMI_ROWS = [
    ['pmi', '① 레오폴드 촉진으로 확인한 태아 등 쪽(PMI)에 탐침을 위치한다'],
    ['gel', '② 탐침에 초음파 젤을 충분히 바른다'],
    ['probe', '③ 탐침을 복부에 수직으로 밀착해 미끄러지지 않게 고정한다']
  ];
  var AUSC_OPTS = [
    ['simul', '태아 등 쪽(PMI)에 탐침을 대고 1분간 태아심음을 청진하며 산모 요골맥박을 동시에 촉진해 비교한다', '정답 — 1분 청진·산모 요골맥박 동시 비교'],
    ['quick', '5초만 듣고 기계 숫자만 기록한다', '함정 −2 (1분간 청진 필요)'],
    ['noradial', '산모 맥박은 확인하지 않는다', '함정 −2 (모체 맥박과 혼동 위험)'],
    ['shake', '배 위에서 탐침을 흔들어 소리를 찾는다', '함정 −2 (태아 등부에 정지)']
  ];
  /* 산모 맥박 혼동 — STEP 6 분기 (도플러 수치와 산모 요골맥박이 같음) */
  var PULSECONF_OPTS = [
    ['recheck', '태아 등부 위치를 재확인하고 도플러 심박음·파형을 들으며 산모 요골맥박과 다시 비교해 태아심음임을 확인한다', '정답 — 위치 재확인·요골맥박과 비교·태아심음 확인'],
    ['record', '기계 숫자를 그대로 태아심박수로 기록한다', '함정 −2 (모체 맥박 오기 위험)'],
    ['stop', '산모 맥박과 같으니 검사를 중단한다', '함정 −2 (태아심음 구별 필요)'],
    ['blind', '소리 크기만으로 판단한다', '함정 −2 (객관적 확인 필요)']
  ];
  var AUSC_ROWS = [
    ['pmi2', '① 탐침을 태아 등 쪽(PMI)에 대고 심박음을 청취한다'],
    ['minute', '② 태아심음을 1분간(또는 기계 표시) 청진한다'],
    ['radial', '③ 동시에 산모 요골동맥 맥박을 촉진해 태아심박수와 비교한다'],
    ['compare', '④ 기계의 심박수와 산모 맥박이 다른지 확인하고 리듬을 사정한다']
  ];
  var ASSESS_OPTS = [
    ['normal', '110~160회/분 정상 범위 · 규칙적 · 변동성 중등도 — 정상 소견으로 기록하고 산모에게 설명한다', '정답 — 정상(110~160회/분)·규칙적·중등도 변동성'],
    ['fast', '160회/분을 넘어도 정상 범위로 본다', '함정 −2 (160회/분 초과는 빈맥)'],
    ['ignore', '변동성은 확인하지 않아도 된다', '함정 −2 (변동성 확인 필요)'],
    ['low', '110회/분 미만도 정상 범위에 포함한다', '함정 −2 (110회/분 미만은 서맥)']
  ];
  /* 태아 서맥(<110회/분) — STEP 7 분기 */
  var BRADY_OPTS = [
    ['bradyok', '태아 서맥으로 판단하고 산모를 좌측 측위로 전환·산소·수액을 준비하며 자궁수축·출혈을 확인해 담당에게 즉시 보고한다', '정답 — 서맥 판단·좌측위·산소/수액 준비·자궁수축/출혈 확인·즉시 보고'],
    ['normal', '정상이라며 기록만 한다', '함정 −2 (110회/분 미만은 서맥)'],
    ['flat', '앙와위로 눕혀 10분 기다린다', '함정 −2 (하대정맥 압박으로 악화)'],
    ['later', '다음 정기 검진 때 이야기한다', '함정 −2 (즉시 보고 필요)']
  ];
  /* 태아 빈맥(>160회/분)+임신성 고혈압 — STEP 7 분기 */
  var TACHY_OPTS = [
    ['tachyok', '즉시 재측정하고 산모 혈압·두통·시야·상복부 통증을 사정하며 담당에게 즉시 보고한다', '정답 — 재측정·혈압/증상 사정·즉시 보고'],
    ['calm', '정상이라며 안심시킨다', '함정 −2 (병적 빈맥·중증 고혈압)'],
    ['drug', '혈압약을 임의로 먹인다', '함정 −2 (처방이 필요)'],
    ['home', '다음 검진 예약하고 귀가시킨다', '함정 −2 (즉시 평가 필요)']
  ];
  /* 후기 감퇴+옥시토신 빈축 — STEP 7 분기 */
  var LATE_OPTS = [
    ['lateok', '옥시토신 점적을 즉시 중단하고 좌측 측위·산소·수액 후 담당에게 즉시 보고한다', '정답 — 옥시토신 중단·좌측위·산소/수액·즉시 보고'],
    ['faster', '옥시토신을 더 빠르게 올린다', '함정 −2 (자궁파열·태아저산소 위험)'],
    ['normal', '정상 진통이라며 그대로 둔다', '함정 −2 (빈축은 위험)'],
    ['tocol', '수축억제제를 임의로 준다', '함정 −2 (처방·보고 필요)']
  ];
  /* 변동 감퇴 — STEP 7 분기 */
  var VARIABLE_OPTS = [
    ['varok', '좌측 측위로 전환하고 산소·수액을 준비하며 태아 상태를 재평가한 뒤 담당에게 즉시 보고한다', '정답 — 좌측위 전환·산소/수액 준비·재평가·즉시 보고'],
    ['normal', '정상이라며 기록만 한다', '함정 −2 (변동 감퇴는 이상 소견)'],
    ['flat', '앙와위로 눕혀 10분 기다린다', '함정 −2 (하대정맥 압박 악화)'],
    ['later', '다음 정기 검진 때 이야기한다', '함정 −2 (즉시 보고 필요)']
  ];
  /* 고령 산모 정상 결과 — STEP 7 분기 */
  var ELDERLY_OPTS = [
    ['elderlyok', '결과를 산모에게 설명하고 산모 활력징후·태동·자궁수축을 확인해 기록한다', '정답 — 결과 설명·산모 V/S·태동·자궁수축 확인·기록'],
    ['only', '태아심음만 보고 끝낸다', '함정 −2 (모체 활력징후·태동 확인 필요)'],
    ['scare', '비정상이라며 걱정시킨다', '함정 −2 (142회/분은 정상)'],
    ['induce', '바로 분만을 유도한다', '함정 −2 (의료진 판단 필요)']
  ];
  var ASSESS_ROWS = [
    ['baseline', '① 기저 태아심박수를 확인하고 정상 범위(110~160회/분)인지 판단한다'],
    ['rhythm', '② 리듬이 규칙적인지 확인한다'],
    ['variability', '③ 변동성(중등도 6~25회/분)을 확인한다'],
    ['range', '④ 이상 소견(서맥·빈맥·감퇴) 시 즉시 보고·중재를 계획한다']
  ];
  var CONTRACT_OPTS = [
    ['four', '10분간 자궁수축의 빈도·기간·강도와 이완기 휴식 시간을 확인하고, 파막 시 양수 색·제대탈출 여부를 확인한다', '정답 — 빈도·기간·강도·이완기 휴식 + 파막/양수 색·제대탈출 확인'],
    ['freqonly', '수축 횟수만 세고 기간·강도·이완기는 보지 않는다', '함정 −2 (기간·강도·이완기 확인 필요)'],
    ['painonly', '산모가 아프다고 하면 강한 수축으로 기록한다', '함정 −2 (객관적 사정 필요)'],
    ['nomembrane', '파막 여부는 확인하지 않는다', '함정 −2 (양수 색·제대탈출 확인 필요)']
  ];
  /* 태변 착색 양수 — STEP 8 분기 */
  var MECONIUM_OPTS = [
    ['meconiumok', '즉시 산모 측위·산소·수액 후 담당 및 신생아팀을 준비하고 태아심음을 재평가한다', '정답 — 측위·산소/수액·담당/신생아팀 준비·재평가'],
    ['normal', '정상이라며 그냥 둔다', '함정 −2 (태아 저산소를 시사)'],
    ['shake', '양수를 흔들어 확인한다', '함정 −2 (불필요·위험한 행동)'],
    ['hurry', '분만을 서두르라고 지시한다', '함정 −2 (의료진 판단 필요)']
  ];
  /* 옥시토신 과다·빈축 — STEP 8 분기 */
  var TACHYSTOLE_OPTS = [
    ['stopox', '옥시토신 점적을 즉시 중단하고 좌측 측위·산소·수액 후 담당에게 즉시 보고하며 자궁 이완과 태아심음을 재평가한다', '정답 — 옥시토신 중단·좌측위·산소/수액·즉시 보고·재평가'],
    ['faster', '옥시토신을 더 빠르게 올린다', '함정 −2 (자궁파열·태아저산소 위험)'],
    ['normal', '정상 진통이라며 그대로 둔다', '함정 −2 (빈축은 위험)'],
    ['drug', '수축억제제를 임의로 투여한다', '함정 −2 (처방·보고 필요)']
  ];
  /* 제대탈출 — STEP 8 분기 */
  var CORD_OPTS = [
    ['cordok', '즉시 산모를 무릎-가슴 자세(또는 머리 낮게 좌측위)로 하고 제대를 손으로 부드럽게 밀어 올리며 담당·응급팀에 즉시 보고·수술 준비를 돕는다', '정답 — 무릎-가슴 자세·제대 밀어 올림·즉시 보고·수술 준비'],
    ['leave', '그대로 두고 경과를 관찰한다', '함정 −2 (제대탈출은 즉각 응급)'],
    ['push', '제대를 잡아당겨 확인한다', '함정 −2 (제대 경련·태아 저산소 악화)'],
    ['walk', '산모를 걸어서 이동시킨다', '함정 −2 (태아 저산소 악화)']
  ];
  var CONTRACT_ROWS = [
    ['freq', '① 10분간 자궁수축 빈도를 확인한다'],
    ['duration', '② 수축 지속 시간(기간)을 확인한다'],
    ['intensity', '③ 수축 강도(촉진·산모 반응·TOCO)를 확인한다'],
    ['rest', '④ 이완기 휴식 시간과 자궁 이완 여부를 확인한다'],
    ['membrane', '⑤ 파막 여부와 양수 색(태변)·제대탈출 여부를 확인한다']
  ];
  var CTG_OPTS = [
    ['fhrback', 'FHR 탐촉자는 태아 등 쪽(PMI)에, TOCO 탐촉자는 자궁저부(수축이 잘 촉지되는 곳)에 벨트로 고정하고 20~30분 기록을 관찰한다', '정답 — FHR 태아 등부·TOCO 자궁저부·벨트 고정·기록 관찰'],
    ['swap', 'FHR 탐촉자를 자궁저부에, TOCO 탐촉자를 배꼽에 고정한다', '함정 −2 (탐촉자 위치 뒤바뀜)'],
    ['loose', '벨트는 느슨하게 하고 기록은 보지 않는다', '함정 −2 (고정·관찰 필요)'],
    ['belly', '두 탐촉자를 모두 배꼽 한가운데에 고정한다', '함정 −2 (위치 잘못)']
  ];
  var CTG_ROWS = [
    ['fhrpos', '① FHR 탐촉자를 태아 등 쪽(PMI)에 위치시킨다'],
    ['tocpos', '② TOCO 탐촉자를 자궁저부(수축이 잘 촉지되는 곳)에 위치시킨다'],
    ['belt', '③ 두 탐촉자를 변환기 벨트로 각각 단단히 고정한다'],
    ['strip', '④ 기저 태아심박수(110~160회/분)·변동성·자궁수축 파형을 함께 보며 20~30분 기록을 관찰한다']
  ];
  var FIN_ROWS = [
    ['gelclean', '① 탐침·복부의 젤을 알코올 솜·소독 티슈로 닦아낸다'],
    ['tidy', '② 산모의 체위를 편안하게 조정하고 담요로 보온·복부를 정리한다'],
    ['edu', '③ 태동 감소·양수 누출·질 출혈·규칙적 진통 시 즉시 보고하도록 교육한다'],
    ['equip', '④ 탐촉자·장비를 소독액·소독 티슈로 소독해 보관한다']
  ];
  /* 젤 접촉 피부염 — STEP 10 분기 */
  var GELALLERGY_OPTS = [
    ['geltop', '검사를 마친 뒤 생리식염수·물로 닦아내고 알레르기를 기록·보고하며 대체 젤을 담당에게 확인한다', '정답 — 세척·기록·보고·대체 젤 확인'],
    ['leave', '그대로 두고 나간다', '함정 −2 (자극 지속)'],
    ['alcohol', '알코올로 문질러 닦는다', '함정 −2 (자극 심화)'],
    ['noreport', '보고하지 않는다', '함정 −2 (알레르기 기록·대체 필요)']
  ];
  /* 불안 완화 — STEP 10 분기 */
  var ANXIOUS_OPTS = [
    ['anxiousok', '측정 결과(정상 범위)를 설명하고 불안을 완화하며 이상 시 즉시 알리도록 교육한다', '정답 — 정상 결과 설명·불안 완화·교육'],
    ['silent', '결과를 말하지 않고 끝낸다', '함정 −2 (설명·안심 필요)'],
    ['blame', '“불안해하면 아기에게 나빠요”라고 한다', '함정 −2 (불안을 키움)'],
    ['rush', '검사를 서두른다', '함정 −2 (정확한 측정 우선)']
  ];
  var RECORD_RESPS_UI = [
    '태아심음 청진 결과(정상 범위)를 산모에게 설명하고 이상 시 즉시 알리도록 교육함',
    '산모 활력징후·태동·자궁수축을 확인하고 편안한 체위·보온을 유지함',
    '태동 감소·양수 누출·질 출혈·규칙적 진통 시 즉시 보고하도록 교육함',
    '탐침·복부의 젤을 닦고 장비 소독·정리 후 마무리 손위생을 시행함'
  ];
  /* ── SVG 아이콘 (48×48, 통일 외곽선) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'doppler': return '<svg viewBox="0 0 48 48"><rect x="7" y="11" width="24" height="26" rx="4" ' + f('#eaf6ff') + o + '/><rect x="11" y="15" width="16" height="9" rx="2" ' + f('#cfe9fb') + o + '/><path d="M12 30 h14 M12 34 h9" stroke="#7fa3c2" stroke-width="2" stroke-linecap="round"/><rect x="32" y="6" width="9" height="20" rx="4" ' + f('#f7fbff') + o + '/><path d="M36 26 c0 6 -4 8 -8 9" fill="none" ' + o + '/></svg>';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="16" y="18" width="16" height="24" rx="4" ' + f('#eaf6ff') + o + '/><rect x="20" y="25" width="8" height="10" rx="2" ' + f('#bfe0f6') + o + '/><path d="M20 18 v-5 l4 -4 l4 4 v5" fill="none" ' + o + '/><circle cx="24" cy="34" r="2" ' + f('#5ea8e8') + '/></svg>';
      case 'coldlube': return '<svg viewBox="0 0 48 48"><rect x="14" y="18" width="20" height="24" rx="4" ' + f('#e6f6fb') + o + '/><rect x="18" y="7" width="12" height="11" rx="2" ' + f('#ffffff') + o + '/><path d="M24 26 c-2 4 -2 6 0 8 c2 -2 2 -4 0 -8 z" ' + f('#9fd0f5') + ' stroke="#5ea8e8" stroke-width="1.4"/><path d="M8 9 L40 41" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'fetoscope': return '<svg viewBox="0 0 48 48"><path d="M17 8 h14 l-2 8 c6 8 7 18 2 24 h-14 c-5 -6 -4 -16 2 -24 z" ' + f('#fbefd9') + o + '/><circle cx="24" cy="36" r="3.2" ' + f('#ffffff') + o + '/><path d="M18 19 h12" stroke="#c9a93e" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'transducer': return '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="14" ' + f('#f7fbff') + o + '/><circle cx="24" cy="24" r="7" ' + f('#cfe9fb') + o + '/><circle cx="24" cy="24" r="2" ' + f('#5ea8e8') + '/><path d="M36 30 c5 2 6 7 3 11" fill="none" ' + o + '/></svg>';
      case 'dirtyprobe': return '<svg viewBox="0 0 48 48"><circle cx="24" cy="22" r="12" ' + f('#ffe9ee') + o + '/><circle cx="24" cy="22" r="5" ' + f('#f7c9d3') + o + '/><path d="M34 28 c4 2 5 6 2 10" fill="none" ' + o + '/><path d="M8 8 L40 40" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'belt': return '<svg viewBox="0 0 48 48"><path d="M6 18 c12 -6 24 -6 36 0 v10 c-12 6 -24 6 -36 0 z" ' + f('#f7d9e2') + o + '/><circle cx="24" cy="23" r="4" ' + f('#ffffff') + o + '/><path d="M12 22 v3 M36 22 v3" stroke="#c58a99" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'timer': return '<svg viewBox="0 0 48 48"><circle cx="24" cy="27" r="14" ' + f('#ffffff') + o + '/><path d="M24 27 V18 M24 27 L30 31" fill="none" ' + o + '/><path d="M20 7 h8 M24 7 v6" stroke="' + OUT + '" stroke-width="2.8" stroke-linecap="round"/><path d="M36 12 l3 -3" stroke="' + OUT + '" stroke-width="2.8" stroke-linecap="round"/></svg>';
      case 'towel': return '<svg viewBox="0 0 48 48"><rect x="9" y="13" width="30" height="24" rx="4" ' + f('#fbf4ea') + o + '/><path d="M9 22 h30 M9 30 h30" stroke="#d9c6a8" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'gloves': return '<svg viewBox="0 0 48 48"><path d="M14 30 V17 a3 3 0 0 1 6 0 v5 V13 a3 3 0 0 1 6 0 v9 V12 a3 3 0 0 1 6 0 v12 V19 a3 3 0 0 1 6 0 v11 c0 8 -5 12 -12 12 h-2 c-6 0 -10 -4 -10 -12 z" ' + f('#bfe0f6') + o + '/><path d="M12 30 c-4 -2 -5 -6 -3 -9 l3 -2" fill="none" ' + o + '/></svg>';
      case 'swab': return '<svg viewBox="0 0 48 48"><rect x="12" y="15" width="24" height="20" rx="3" ' + f('#ffffff') + o + '/><path d="M17 21 h14 M17 27 h9" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/><path d="M14 15 l4 -5 h12 l4 5" fill="none" ' + o + '/></svg>';
      case 'sanitizer': return '<svg viewBox="0 0 48 48"><rect x="17" y="19" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="24" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 19 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="14" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'bp': return '<svg viewBox="0 0 48 48"><rect x="8" y="10" width="22" height="24" rx="4" ' + f('#eef5fb') + o + '/><path d="M12 24 h4 l2 -5 l3 10 l2 -5 h5" fill="none" stroke="#d8435f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="37" cy="27" r="6" ' + f('#ffffff') + o + '/><path d="M37 27 l3 -3" stroke="' + OUT + '" stroke-width="2" stroke-linecap="round"/><path d="M30 14 h8 M33 14 v8" stroke="' + OUT + '" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'adultsteth': return '<svg viewBox="0 0 48 48"><path d="M14 6 v14 c0 8 5 12 10 12 s10 -4 10 -12 V6" fill="none" ' + o + '/><path d="M24 32 v6 c0 4 3 6 7 6 c5 0 8 -4 8 -9" fill="none" ' + o + '/><circle cx="39" cy="31" r="4.4" ' + f('#ffe9ee') + o + '/><path d="M8 9 L40 41" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    var n = String(name || '');
    if (/차가운|유성/.test(n)) return 'coldlube';
    if (/미소독/.test(n)) return 'dirtyprobe';
    if (/성인용 청진기/.test(n)) return 'adultsteth';
    if (/도플러/.test(n)) return 'doppler';
    if (/핀아르드/.test(n)) return 'fetoscope';
    if (/탐촉자|CTG/.test(n)) return 'transducer';
    if (/벨트/.test(n)) return 'belt';
    if (/시계|타이머/.test(n)) return 'timer';
    if (/수건|담요/.test(n)) return 'towel';
    if (/장갑/.test(n)) return 'gloves';
    if (/손소독/.test(n)) return 'sanitizer';
    if (/알코올|소독 티슈/.test(n)) return 'swab';
    if (/기록지/.test(n)) return 'record';
    if (/활력징후|혈압/.test(n)) return 'bp';
    if (/젤/.test(n)) return 'gelbottle';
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
  var MECONIUM_ANS = '태변 착색(녹색·끈적)';

  function parsePatient(rxText, boot) {
    var t = String(rxText || '');
    var p = { name: '김OO', sex: '여', age: 31, regNo: '20261225', birth: '1995-05-14', room: '산부인과 외래', dx: '분만·태아심음 청진 — 레오폴드 촉진 후 태아심음 청진·자궁수축 관찰', cc: '아기가 잘 움직이는지 확인해 주세요' };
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
    if (!ord) ord = '분만 전 태아심음 청진·자궁수축 관찰 처방 — 레오폴드 촉진 후 태아심박수를 측정하고 산모 상태를 확인하세요.';
    return ord;
  }
  function hhmmNow() { var d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function fhrLabel() { return '태아심박수 ' + S.fhr + '회/분'; }
  function pmiSideLabel() { return (S.position === '둔위' ? '배꼽 위' : '배꼽 아래') + ' · ' + S.back; }
  function vitalsText() {
    var v = (S && S.vitals) || { sbp: 120, dbp: 76, hr: 78, rr: 18, bt: 36.7, spo2: 98 };
    return 'BP ' + v.sbp + '/' + v.dbp + ' · HR ' + v.hr + ' · RR ' + v.rr + ' · BT ' + Number(v.bt).toFixed(1) + '℃ · SpO₂ ' + v.spo2 + '%';
  }
  function buildItems() {
    var list = [];
    PREP_REQ.forEach(function (n, k) { list.push({ i: list.length, name: n, short: PREP_SHORT[k] || n, ok: true, icon: kindOf(n), grp: 'req', err: '' }); });
    PREP_TRAPS.forEach(function (x, k) { list.push({ i: list.length, name: x[0], short: PREP_TRAP_SHORT[k] || x[0], ok: false, icon: kindOf(x[0]), grp: 'trap', err: x[1] }); });
    return list;
  }
  function nine(x) { return [x, x, x, x, x, x, x, x, x]; }
  function newHyg() { return { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] }; }
  function newCheck() { return { ask: '', askOk: false, rows: { band: false, explain: false, history: false, vitals: false, rx: false }, ev: '', evOk: false }; }
  function newProtect() { return { rows: { privacy: false, void: false, position: false, cover: false, warm: false }, ev: '', evOk: false }; }
  function newLeop() { return { seq: [], rows: { fundus: false, sides: false, pelvic: false, flexion: false, back: false }, rough: false }; }
  function newPmi() { return { opt: '', optOk: false, ev: '', evOk: false, rows: { pmi: false, gel: false, probe: false }, gelTrap: false }; }
  function newAusc() { return { opt: '', optOk: false, ev: '', evOk: false, rows: { pmi2: false, minute: false, radial: false, compare: false }, pulseTrap: false }; }
  function newAssess() { return { opt: '', optOk: false, ev: '', evOk: false, rows: { baseline: false, rhythm: false, variability: false, range: false } }; }
  function newContract() { return { opt: '', optOk: false, ev: '', evOk: false, rows: { freq: false, duration: false, intensity: false, rest: false, membrane: false } }; }
  function newCtg() { return { opt: '', optOk: false, rows: { fhrpos: false, tocpos: false, belt: false, strip: false } }; }
  function newFinish() { return { rows: {}, trap: false, ev: '', evOk: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }

  /* ── 분기 판정 ── */
  function checkEvType() { if (!S) return ''; if (S.refuse) return 'refuse'; return ''; }
  function checkEvOpts() { return checkEvType() === 'refuse' ? REFUSE_OPTS : []; }
  function checkEvGood() { return 'consent'; }
  function checkEvTitle() {
    if (checkEvType() === 'refuse') return '산모: “배를 만지는 게 불편하고 무서워요… 그냥 다음에 할게요” — 검사를 거부하며 불안해합니다!';
    return '';
  }
  function protectEvType() { if (!S) return ''; if (S.supine) return 'supine'; return ''; }
  function protectEvOpts() { return protectEvType() === 'supine' ? SUPINE_OPTS : []; }
  function protectEvGood() { return 'left'; }
  function protectEvTitle() {
    if (protectEvType() === 'supine') return '앙와위로 누운 뒤 산모가 어지럽고 가슴이 답답하며 혈압이 94/56으로 떨어졌습니다 — 앙와위 저혈압(하대정맥 압박)이 의심됩니다!';
    return '';
  }
  function pmiEvType() { if (!S) return ''; if (S.routine) return 'routine'; return ''; }
  function pmiEvOpts() { return pmiEvType() === 'routine' ? ROUTINE_OPTS : []; }
  function pmiEvGood() { return 'recheck'; }
  function pmiEvTitle() {
    if (pmiEvType() === 'routine') return '측정 중 탐침을 배꼽 아래에서 옮기니 소리가 잘 안 들립니다 — 태아 등부 위치를 다시 확인해야 합니다!';
    return '';
  }
  function pmiCorrect() {
    if (!S) return 'backbelow';
    if (pmiEvType()) return pmiEvGood();
    return S.position === '둔위' ? 'backabove' : 'backbelow';
  }
  function auscEvType() { if (!S) return ''; if (S.pulseconf) return 'pulseconf'; return ''; }
  function auscEvOpts() { return auscEvType() === 'pulseconf' ? PULSECONF_OPTS : []; }
  function auscEvGood() { return 'recheck'; }
  function auscEvTitle() {
    if (auscEvType() === 'pulseconf') return '도플러에 ' + S.mhr + '회/분이 표시되는데 산모 요골맥박도 ' + S.mhr + '회/분으로 촉진됩니다 — 모체 맥박이 잡힌 것은 아닌지 확인해야 합니다!';
    return '';
  }
  function assessEvType() {
    if (!S) return '';
    if (S.variable) return 'variable';
    if (S.late) return 'late';
    if (S.tachy) return 'tachy';
    if (S.brady) return 'brady';
    if (S.elderly) return 'elderly';
    return '';
  }
  function assessEvOpts() {
    var k = assessEvType();
    if (k === 'brady') return BRADY_OPTS;
    if (k === 'tachy') return TACHY_OPTS;
    if (k === 'late') return LATE_OPTS;
    if (k === 'variable') return VARIABLE_OPTS;
    if (k === 'elderly') return ELDERLY_OPTS;
    return [];
  }
  function assessEvGood() {
    var k = assessEvType();
    if (k === 'brady') return 'bradyok';
    if (k === 'tachy') return 'tachyok';
    if (k === 'late') return 'lateok';
    if (k === 'variable') return 'varok';
    if (k === 'elderly') return 'elderlyok';
    return 'normal';
  }
  function assessCorrect() { return assessEvType() ? assessEvGood() : 'normal'; }
  function assessEvTitle() {
    var k = assessEvType();
    if (k === 'brady') return '태아심박수가 ' + S.fhr + '회/분으로 1분 이상 지속됩니다 — 정상 하한 110회/분 미만(태아 서맥)입니다!';
    if (k === 'tachy') return '태아심박 ' + S.fhr + '회/분이고 산모 혈압 ' + S.vitals.sbp + '/' + S.vitals.dbp + '입니다 — 160회/분 초과(태아 빈맥), 중증 고혈압입니다!';
    if (k === 'late') return '옥시토신 점적 중 10분에 6~7회 강한 수축과 함께 태아심음이 수축 뒤에 떨어집니다(후기 감퇴)!';
    if (k === 'variable') return '태아심음이 수축과 무관하게 갑자기 떨어졌다가 회복됩니다(변동 감퇴)!';
    if (k === 'elderly') return '태아심박수 ' + S.fhr + '회/분, 변동성 10회/분으로 정상입니다. 다음은?';
    return '';
  }
  function contractEvType() { if (!S) return ''; if (S.cord) return 'cord'; if (S.meconium) return 'meconium'; if (S.oxytocin) return 'tachysystole'; return ''; }
  function contractEvOpts() {
    var k = contractEvType();
    if (k === 'cord') return CORD_OPTS;
    if (k === 'meconium') return MECONIUM_OPTS;
    if (k === 'tachysystole') return TACHYSTOLE_OPTS;
    return [];
  }
  function contractEvGood() {
    var k = contractEvType();
    if (k === 'cord') return 'cordok';
    if (k === 'meconium') return 'meconiumok';
    return 'stopox';
  }
  function contractEvTitle() {
    var k = contractEvType();
    if (k === 'cord') return '파수가 되며 질 내로 끈적한 끈(제대)이 만져지거나 보입니다 — 제대탈출이 의심됩니다!';
    if (k === 'meconium') return '양수가 녹색이고 끈적합니다(태변 착색 양수) — 태아 저산소가 의심됩니다!';
    if (k === 'tachysystole') return '옥시토신 점적 중 10분에 6~7회 강한 수축이 이어지고 이완기 휴식이 짧습니다 — 자궁 과다수축입니다!';
    return '';
  }
  function finishEvType() { if (!S) return ''; if (S.gelAllergy) return 'gelAllergy'; if (S.anxious) return 'anxious'; return ''; }
  function finishEvOpts() {
    var k = finishEvType();
    if (k === 'gelAllergy') return GELALLERGY_OPTS;
    if (k === 'anxious') return ANXIOUS_OPTS;
    return [];
  }
  function finishEvGood() { return finishEvType() === 'anxious' ? 'anxiousok' : 'geltop'; }
  function finishEvTitle() {
    if (finishEvType() === 'gelAllergy') return '젤을 바른 부위가 가렵고 빨갛게 발진이 생겼습니다 — 초음파 젤 접촉 피부염(알레르기)이 의심됩니다!';
    if (finishEvType() === 'anxious') return '산모: “아기가 괜찮은지 너무 불안해요” — 결과 설명과 불안 완화가 필요합니다!';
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
  function leopReady() {
    if (!S) return false;
    return LEOP_ROWS.every(function (r) { return !!S.leop.rows[r[0]]; });
  }
  function pmiReady() {
    if (!S) return false;
    if (pmiEvType()) { if (!S.pmi.evOk) return false; }
    else if (!S.pmi.optOk) return false;
    return PMI_ROWS.every(function (r) { return S.pmi.rows[r[0]]; });
  }
  function auscReady() {
    if (!S) return false;
    if (auscEvType()) { if (!S.ausc.evOk) return false; }
    else if (!S.ausc.optOk) return false;
    return AUSC_ROWS.every(function (r) { return S.ausc.rows[r[0]]; });
  }
  function assessReady() {
    if (!S) return false;
    if (assessEvType()) { if (!S.assess.evOk) return false; }
    else if (!S.assess.optOk) return false;
    return ASSESS_ROWS.every(function (r) { return S.assess.rows[r[0]]; });
  }
  function contractReady() {
    if (!S) return false;
    if (contractEvType()) { if (!S.contract.evOk) return false; }
    else if (!S.contract.optOk) return false;
    return CONTRACT_ROWS.every(function (r) { return S.contract.rows[r[0]]; });
  }
  function ctgReady() { return !!S && S.ctg.optOk && CTG_ROWS.every(function (r) { return S.ctg.rows[r[0]]; }); }
  function finishReady() {
    if (!S) return false;
    var f = S.finish;
    if (finishEvType() && !f.evOk) return false;
    if (!FIN_ROWS.every(function (r) { return !!f.rows[r[0]]; })) return false;
    if (S.hygList.fin.count < 1) return false;
    return true;
  }
  function recordChecks() {
    var c1 = '물과 비누로 손위생(6단계)을 시행하고 개방형 질문으로 성함을 물어 산모 입원팔찌·등록번호를 처방지·기록과 대조해 확인했다';
    var c2 = '태아심음 청진의 목적·절차를 설명하고 수신호를 약속했으며 임신 주수·산과력(GTPAL)·파막/출혈/태동·진통 양상과 산모 활력징후·자각 증상을 사정했다';
    var c3 = '프라이버시를 보호하고 방광을 비우도록 안내한 뒤 좌측 경사(15°) 앙와위 또는 반좌위로 체위를 조정하고 담요로 보온·복부를 최소 노출하고 손을 따뜻하게 했다';
    var c4 = '레오폴드 4단계 촉진을 순서대로(자궁저부→태아 등/사지→선진부/진입→태위·굴곡) 시행해 태위·태향과 태아 등 위치(PMI)를 파악했다';
    var c5 = '두정위는 배꼽 아래, 둔위는 배꼽 위인 태아 등 쪽(PMI)을 선정하고 탐침에 초음파 젤을 발라 복부에 수직으로 밀착했다';
    var c6 = '태아심음을 1분간 청진하며 산모 요골맥박을 동시에 촉진해 비교하고 기저 태아심박수 110~160회/분·리듬·변동성을 판독했으며 이상 소견 시 즉시 보고·중재를 시행했다';
    var c7 = '10분간 자궁수축의 빈도·기간·강도·이완기 휴식을 확인하고 파막 여부와 양수 색·제대탈출 여부를 확인해 분만 진행 징후를 사정했다';
    var c8 = '전자태아감시기(CTG/NST)의 FHR 탐촉자를 태아 등 쪽에, TOCO 탐촉자를 자궁저부에 위치해 벨트로 고정하고 기록을 관찰했다';
    var c9 = '탐침·복부의 젤을 닦아내고 체위·보온을 정리한 뒤 태동 감소·양수 누출·질 출혈·규칙적 진통 시 즉시 보고하도록 교육하고 장비 소독·마무리 손위생(6단계)을 시행했다';
    return [c1, c2, c3, c4, c5, c6, c7, c8, c9];
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '김OO(여/31). 임신 38주, 산부인과 외래 “아기가 잘 움직이는지 확인해 주세요”라고 함. 처방: 분만 전 태아심음 청진·자궁수축 관찰 — 레오폴드 촉진 후 태아심박수를 측정하고 산모 상태를 확인하세요.';
    var pt = parsePatient(rxText, boot);
    var caseId = '';
    try { caseId = String((boot && boot.osceCase && boot.osceCase.id) || '').split('|')[0]; } catch (e) {}
    var emr = (boot && boot.osceCase && boot.osceCase.emr) || null;
    var cs = CASE_MAP[caseId] || PRACTICE_CASE;
    var st = {
      id: 27, name: '27 분만·태아심음 청진', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 600, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }), stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; }),
      patient: pt, rxText: rxText, emr: emr, caseId: caseId, caseNote: cs.note,
      weeks: cs.weeks, gtp: cs.gtp, position: cs.position, back: cs.back,
      fhr: cs.fhr, rhythm: cs.rhythm, variability: cs.variability, mhr: cs.mhr,
      contraction: cs.contraction, amniotic: cs.amniotic || '투명',
      vitals: cs.vitals ? Object.assign({}, cs.vitals) : { sbp: 120, dbp: 76, hr: 78, rr: 18, bt: 36.7, spo2: 98 },
      routine: !!cs.routine, refuse: !!cs.refuse, supine: !!cs.supine, brech: !!cs.brech, pulseconf: !!cs.pulseconf,
      brady: !!cs.brady, tachy: !!cs.tachy, late: !!cs.late, variable: !!cs.variable, elderly: !!cs.elderly,
      gelAllergy: !!cs.gelAllergy, anxious: !!cs.anxious, meconium: !!cs.meconium, oxytocin: !!cs.oxytocin, cord: !!cs.cord, calc: !!cs.calc, pih: !!cs.pih,
      times: { start: hhmmNow(), measured: '', reported: '' },
      items: buildItems(), prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false, aborted: '',
      hygList: { main: newHyg(), mid: newHyg(), fin: newHyg() },
      check: newCheck(), protect: newProtect(), leop: newLeop(), pmi: newPmi(), ausc: newAusc(), assess: newAssess(), contract: newContract(), ctg: newCtg(), finish: newFinish(), record: newRecord(),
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
    var d = document.createElement('div'); d.className = 'fhr-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.fhr-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (일러스트 — fhr_*.webp + 카트)
     ═══════════════════════════════════════════════════════════════ */
  function fhrimg(href, x, y, w, h, fit) {
    return '<image href="assets/fhr/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"' + (fit ? ' preserveAspectRatio="xMidYMid meet"' : ' preserveAspectRatio="none"') + '/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function fhrSceneImg(file) {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + fhrimg(file, 0, 0, 990, 605);
  }
  function svgDefs() { return ''; }
  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }
  function suppliesScene() { return fhrSceneImg('fhr_supplies.webp'); }
  function leopoldScene() { return fhrSceneImg('fhr_leopold.webp'); }
  function auscultateScene() { return fhrSceneImg('fhr_auscultate.webp'); }
  function ctgScene() { return fhrSceneImg('fhr_ctg.webp'); }
  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    var HOME_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg>';
    var CHART_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg>';
    return '<div class="fhr-root" id="fhr-root">' +
      '<header class="fhr-top">' +
        '<button type="button" class="fhr-home" data-act="fhr-home" aria-label="술기 목록으로">' + HOME_IC + '</button>' +
        '<div class="fhr-ttl"><small>확장 임상 술기 27 · 분만·태아심음 청진</small><b>분만·태아심음 청진 · 레오폴드 촉진 · 태아심박수 · 태아감시(CTG/NST)</b></div>' +
        '<div class="fhr-hudsp"></div>' +
        '<div class="fhr-hudright">' +
          '<button type="button" class="fhr-pill" id="fhr-hyg-soap" data-act="fhr-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="fhr-pill" id="fhr-hyg-gel" data-act="fhr-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="fhr-clock">⏱ <span id="fhr-elapsed">00:00</span><em>/ 10:00</em></div>' +
          '<div class="fhr-score" id="fhr-score">100<small>점</small><em id="fhr-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="fhr-chartbtn" data-act="fhr-emr" aria-label="EMR 전자 의무기록 열기">' + CHART_IC + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="fhr-stepbar"><b id="fhr-steplabel">1/11 물품 준비</b><button type="button" class="fhr-rxchip" id="fhr-rxchip" aria-label="현재 처방"></button><div class="fhr-prog" id="fhr-prog"></div></div>' +
      '<div class="fhr-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="fhr-inst-tx"></p><div class="fhr-ctawrap" id="fhr-cta"></div></div>' +
      '<div class="fhr-body">' +
        '<main class="fhr-stage" id="fhr-stage">' +
          '<div class="fhr-frame" id="fhr-frame">' +
            '<svg class="fhr-svg" id="fhr-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="fhr-ov" id="fhr-ov"></div>' +
          '</div>' +
          '<div class="fhr-toasts" id="fhr-toasts"></div>' +
        '</main>' +
        '<aside class="fhr-tray" id="fhr-tray">' +
          '<div class="fhr-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="fhr-traytitle">필요한 물품</span></b><small id="fhr-traysub">눌러서 선택하세요 (함정 주의)</small></div>' +
          '<div class="fhr-tray-list" id="fhr-tray-list"></div>' +
          '<div class="fhr-tray-ind" id="fhr-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="fhr-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--fhr-vh', h + 'px');
      M.root.style.setProperty('--fhr-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#fhr-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#fhr-elapsed'), score: host.querySelector('#fhr-score'), delta: host.querySelector('#fhr-delta'),
      hygSoap: host.querySelector('#fhr-hyg-soap'), hygGel: host.querySelector('#fhr-hyg-gel'),
      steplabel: host.querySelector('#fhr-steplabel'), prog: host.querySelector('#fhr-prog'), instTx: host.querySelector('#fhr-inst-tx'),
      stage: host.querySelector('#fhr-stage'), frame: host.querySelector('#fhr-frame'), svg: host.querySelector('#fhr-svg'), ov: host.querySelector('#fhr-ov'),
      cta: host.querySelector('#fhr-cta'), toasts: host.querySelector('#fhr-toasts'), tray: host.querySelector('#fhr-tray'), trayList: host.querySelector('#fhr-tray-list'),
      trayInd: host.querySelector('#fhr-tray-ind'), trayTitle: host.querySelector('#fhr-traytitle'), traySub: host.querySelector('#fhr-traysub'), fx: host.querySelector('#fhr-fx'),
      rxchip: host.querySelector('#fhr-rxchip')
    };
    if (isFloatingBarEnv()) M.root.classList.add('fhr-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '27fhr|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__FHRSIM_SESSION && window.__FHRSIM_SESSION.key === sessionKey && window.__FHRSIM_SESSION.S && !window.__FHRSIM_SESSION.S.done) {
      S = window.__FHRSIM_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(27);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__FHRSIM_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    try { ['fhr_supplies.webp', 'fhr_leopold.webp', 'fhr_auscultate.webp', 'fhr_ctg.webp'].forEach(function (f) { var im = new Image(); im.src = 'assets/fhr/' + f; }); } catch (ePre) {}
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-fhrsim', '1');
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
    document.documentElement.removeAttribute('data-fhrsim');
    M = null;
    if (!keepSession) { window.__FHRSIM_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ fhrsimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__FHRSIM_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-fhrsim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('fhr-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    M.root.style.setProperty('--fhr-fw', w + 'px');
    M.root.style.setProperty('--fhr-fl', fl + 'px');
    M.root.style.setProperty('--fhr-ft', ft + 'px');
    M.root.style.setProperty('--fhr-fh', h + 'px');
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
    sc.className = 'fhr-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="fhr-delta"></em>';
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
    var rc = M.refs.rxchip || document.getElementById('fhr-rxchip');
    if (rc && S) {
      rc.innerHTML = '처방 · <i class="tp tp-tab">태아심음</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
      rc.setAttribute('data-mode', 'fhr');
    }
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') {
      var okN = S.items.filter(function (x) { return x.ok; }).length;
      return '처방을 확인하고 필요 물품 ' + okN + '개를 카트에 담으세요 — 차가운/유성 윤활제·미소독 탐촉자·성인용 청진기 단독 의존은 함정 −2!';
    }
    if (step === 'check') {
      var c = S.check;
      if (S.hygList.main.count < 1) return '① 물과 비누로 손위생(6단계)을 먼저 시행하세요 — 상단 [물과 비누] 버튼 (누락 −2!).';
      if (!c.askOk) return c.ask === 'closed' ? '폐쇄형 질문은 산모 확인 오류를 부릅니다 — 개방형 질문으로 다시 확인하세요 (−2).' : '② “성함이 어떻게 되세요?”라고 개방형 질문으로 산모 성함을 확인하세요.';
      if (checkEvType() && !c.evOk) return '⚠ ' + checkEvTitle() + ' 알맞게 응대하세요.';
      var missC = CHECK_ROWS.filter(function (r) { return !c.rows[r[0]]; });
      if (missC.length) return '산모 확인·설명·임신력/증상·V/S 사정 ' + (CHECK_ROWS.length - missC.length) + '/' + CHECK_ROWS.length + ' — ' + missC[0][1].replace(/^[①②③④⑤]\s*/, '');
      return '손위생·산모 확인·설명·임신력/증상 사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'protect') {
      var pr2 = S.protect;
      if (protectEvType() && !pr2.evOk) return '⚠ ' + protectEvTitle() + ' 알맞게 대응하세요.';
      var missPr = PROTECT_ROWS.filter(function (r) { return !pr2.rows[r[0]]; });
      if (missPr.length) return '프라이버시·방광 비우기·좌측 경사·보온·손 따뜻하게 ' + (PROTECT_ROWS.length - missPr.length) + '/' + PROTECT_ROWS.length + ' — ' + missPr[0][1].replace(/^[①②③④⑤]\s*/, '');
      return '프라이버시·방광 비우기·좌측 경사·보온·손 따뜻하게 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'leopold') {
      var lp = S.leop;
      var nextI = Math.min(4, lp.seq.length);
      var missLp = LEOP_ROWS.filter(function (r) { return !lp.rows[r[0]]; });
      if (missLp.length) {
        if (lp.seq.length < 4) return '레오폴드 4단계 촉진 ' + lp.seq.length + '/4 — 다음: ' + LEOP_ROWS[nextI][1].replace(/^(\d단계 — )/, '') + ' (순서 오류·거친 촉진 −2!)';
        return '레오폴드 4단계 촉진 완료 — 촉진 소견으로 태아 등이 있는 쪽(PMI)을 확인하세요.';
      }
      return '레오폴드 4단계 촉진·태아 등 위치 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'pmi') {
      var pm = S.pmi;
      if (pmiEvType() && !pm.evOk) return '⚠ ' + pmiEvTitle() + ' 알맞게 대응하세요.';
      if (!pmiEvType() && !pm.optOk) return pm.opt ? 'PMI 선택이 올바르지 않습니다 — 두정위는 배꼽 아래, 둔위는 배꼽 위 태아 등 쪽(PMI)입니다 (−2).' : '① 태아 등 쪽(PMI)을 고르세요 — 두정위 배꼽 아래·둔위 배꼽 위!';
      var missPm = PMI_ROWS.filter(function (r) { return !pm.rows[r[0]]; });
      if (missPm.length) return '태아 등 쪽(PMI) 선정·젤 도포 ' + (PMI_ROWS.length - missPm.length) + '/' + PMI_ROWS.length + ' — ' + missPm[0][1].replace(/^[①②③]\s*/, '');
      return '태아 등 쪽(PMI) 선정·젤 도포 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'auscultate') {
      var au = S.ausc;
      if (auscEvType() && !au.evOk) return '⚠ ' + auscEvTitle() + ' 알맞게 대응하세요.';
      if (!auscEvType() && !au.optOk) return au.opt ? '청진 방법이 올바르지 않습니다 — 1분간 청진하며 산모 요골맥박을 동시에 비교합니다 (−2).' : '① 태아심음 청취 방법을 고르세요 — 1분간 청진 + 산모 요골맥박 동시 비교!';
      var missAu = AUSC_ROWS.filter(function (r) { return !au.rows[r[0]]; });
      if (missAu.length) return '태아심음 1분 청진·산모 요골맥박 비교 ' + (AUSC_ROWS.length - missAu.length) + '/' + AUSC_ROWS.length + ' — ' + missAu[0][1].replace(/^[①②③④]\s*/, '');
      return '태아심음 1분 청진·산모 요골맥박 비교 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'assess') {
      var as = S.assess;
      if (assessEvType() && !as.evOk) return '⚠ ' + assessEvTitle() + ' 알맞게 대응하세요.';
      if (!assessEvType() && !as.optOk) return as.opt ? '판정이 올바르지 않습니다 — 정상 기저 태아심박수는 110~160회/분입니다 (−2).' : '① 기저 태아심박수 판정을 고르세요 — 정상 110~160회/분!';
      var missAs = ASSESS_ROWS.filter(function (r) { return !as.rows[r[0]]; });
      if (missAs.length) return '기저 FHR·리듬·변동성 판독 ' + (ASSESS_ROWS.length - missAs.length) + '/' + ASSESS_ROWS.length + ' — ' + missAs[0][1].replace(/^[①②③④]\s*/, '');
      return '정상 범위·리듬·변동성 판독 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'contraction') {
      var ct2 = S.contract;
      if (contractEvType() && !ct2.evOk) return '⚠ ' + contractEvTitle() + ' 알맞게 대응하세요.';
      if (!contractEvType() && !ct2.optOk) return ct2.opt ? '자궁수축 사정이 올바르지 않습니다 — 빈도·기간·강도·이완기 휴식과 파막/양수 색·제대탈출을 확인하세요 (−2).' : '① 자궁수축 사정 방법을 고르세요 — 빈도·기간·강도·이완기 휴식!';
      var missCt = CONTRACT_ROWS.filter(function (r) { return !ct2.rows[r[0]]; });
      if (missCt.length) return '자궁수축·분만 진행 징후 ' + (CONTRACT_ROWS.length - missCt.length) + '/' + CONTRACT_ROWS.length + ' — ' + missCt[0][1].replace(/^[①②③④⑤]\s*/, '');
      return '자궁수축·분만 진행 징후 사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'ctg') {
      var cg = S.ctg;
      if (!cg.optOk) return cg.opt ? '탐촉자 위치가 올바르지 않습니다 — FHR은 태아 등부, TOCO는 자궁저부에 고정합니다 (−2).' : '① CTG(NST) 탐촉자 위치·고정 방법을 고르세요 — FHR 태아 등부·TOCO 자궁저부!';
      var missCg = CTG_ROWS.filter(function (r) { return !cg.rows[r[0]]; });
      if (missCg.length) return 'CTG 탐촉자 위치·고정·기록 ' + (CTG_ROWS.length - missCg.length) + '/' + CTG_ROWS.length + ' — ' + missCg[0][1].replace(/^[①②③④]\s*/, '');
      return 'CTG(NST) 탐촉자 위치·고정·기록 관찰 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'finish') {
      var fr = finRows();
      if (finishEvType() && !S.finish.evOk) return '⚠ ' + finishEvTitle() + ' 알맞게 대응하세요.';
      var missFr = fr.filter(function (r) { return !S.finish.rows[r[0]]; });
      if (missFr.length) return '젤 닦기·체위/보온·산모 교육·장비 소독 ' + (fr.length - missFr.length) + '/' + fr.length + ' — ' + missFr[0][1].replace(/^[①②③④]\s*/, '');
      if (S.hygList.fin.count < 1) return '마무리 손위생 — [물과 비누로 손위생(6단계)]을 시행하세요 (누락 −2!).';
      return '젤 닦기·체위/보온·산모 교육·장비 소독·마무리 손위생 완료 — [간호 완료 →]를 누르세요.';
    }
    if (step === 'recordstep') return '간호기록지에 주호소(c.c)·임신 주수/태위·레오폴드 소견·FHR bpm/리듬/변동성·산모 맥박 비교·자궁수축 양상·이상 소견 보고 여부·산모 반응을 기록하세요.';
    return '';
  }
  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="fhr-cd-in"><span class="fhr-cd-ring"><i id="fhr-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="fhr-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="fhr-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('fhr-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('fhr-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }
  function instRefresh() { if (M && S && !S.complete) M.refs.instTx.textContent = curInstruction(); }
  /* ═══════════════════════════════════════════════════════════════
     단계별 카드 · 오버레이
     ═══════════════════════════════════════════════════════════════ */
  function lrow(act, k, on, text) {
    return '<button type="button" class="fhr-lrow' + (on ? ' on' : '') + '" data-act="' + act + '" data-k="' + k + '"><span>' + (on ? '✓ ' : '') + esc(text) + '</span></button>';
  }
  function srow(act, k, on, text) {
    return '<div class="fhr-lrow' + (on ? ' on' : '') + '" data-k="' + k + '"><span>' + (on ? '✓ ' : '○ ') + esc(text) + '</span></div>';
  }
  function optbtn(act, k, cls, b, small) {
    return '<button type="button" class="fhr-optbtn' + (cls || '') + '" data-act="' + act + '" data-k="' + k + '"><b>' + b + '</b><small>' + small + '</small></button>';
  }
  function rxCardHTML() {
    var p = S.patient;
    return '<div class="fhr-card fhr-rxcard" id="fhr-rxcard">' +
      '<div class="t">📋 처방 · <span class="fhr-rxtp">태아심음</span></div>' +
      '<div class="rxline">' + esc(rxSummary()) + '</div>' +
      '<div class="rxsub">' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ') · ' + esc(p.room) + ' · ' + esc(p.dx) + '</div>' +
      '</div>';
  }
  function checkCardHTML() {
    var c = S.check, hygDone = S.hygList.main.count > 0;
    var ev = checkEvType();
    var h = rxCardHTML() +
      '<div class="fhr-card fhr-stepcard fhr-linecard" id="fhr-ckcard"><div class="t">🧼 손위생 · 산모 확인 · 설명 &amp; 임신력/증상·V/S 사정</div>' +
      '<div class="fhr-vitsub">① 물과 비누로 <b>손위생 6단계</b>를 시행합니다 (상단 [물과 비누] 버튼) ' + (hygDone ? '<b class="fhr-okmark">✓ 완료</b>' : '<b class="fhr-needmark">미시행 — 누락 −2!</b>') + '</div>' +
      '<div class="fhr-vitsub" style="margin-top:3px;">② 산모 확인 — 개방형 질문으로 성함을 묻고 입원팔찌·등록번호를 처방지·기록과 대조합니다.</div>' +
      '<div class="fhr-optrow">' +
      ASK_OPTS.map(function (o) {
        var cls = c.ask === o[0] ? (c.askOk ? ' on' : ' bad') : '';
        return optbtn('fhr-ask-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>';
    if (ev) {
      h += '<div class="fhr-tuberes bad"><span>검사 거부·불안</span><b>' + esc(checkEvTitle()) + ' — 알맞게 응대하세요!</b></div>' +
        '<div class="fhr-optrow">' +
        checkEvOpts().map(function (o) {
          var cls = c.ev === o[0] ? (c.evOk ? ' on' : ' bad') : '';
          return optbtn('fhr-check-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += CHECK_ROWS.map(function (r) { return lrow('fhr-check-row', r[0], c.rows[r[0]], r[1]); }).join('') +
      '<div class="fhr-tuberes"><span>산모</span><b>' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.cc) + '</b></div>' +
      '<div class="fhr-tuberes"><span>산과력 · 태위</span><b>임신 ' + S.weeks + '주 · ' + esc(S.gtp) + ' · ' + esc(S.position) + ' · 양수 ' + esc(S.amniotic) + '</b></div>' +
      '<div class="fhr-tuberes"><span>V/S · SpO₂</span><b id="fhr-vitals-val">' + esc(vitalsText()) + '</b></div>' +
      '<div class="fhr-note">폐쇄형 질문 −2! · 손위생 누락 −2! · 임신 주수/산과력(GTPAL)·파막/출혈/태동·진통 양상과 산모 활력징후·두통·시야·상복부 통증을 꼭 사정하세요.</div></div>';
    return h;
  }
  function protectCardHTML() {
    var p = S.protect, ev = protectEvType();
    var h = '<div class="fhr-card fhr-stepcard fhr-linecard" id="fhr-ptcard"><div class="t">🛏 프라이버시 · 방광 비우기 · 좌측 경사(15°) · 보온 · 손 따뜻하게</div>' +
      '<div class="fhr-vitsub">복부 촉진 전 산모를 안전하고 편안하게 준비합니다 — 순서대로 누르세요.</div>';
    if (ev) {
      h += '<div class="fhr-tuberes bad"><span>앙와위 저혈압</span><b>' + esc(protectEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="fhr-optrow">' +
        protectEvOpts().map(function (o) {
          var cls = p.ev === o[0] ? (p.evOk ? ' on' : ' bad') : '';
          return optbtn('fhr-protect-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += PROTECT_ROWS.map(function (r) { return lrow('fhr-protect-row', r[0], p.rows[r[0]], r[1]); }).join('') +
      '<div class="fhr-note">방광을 비우면 정확한 촉진이 가능합니다 · 좌측 경사(15°) 앙와위 또는 반좌위로 하대정맥 압박(앙와위 저혈압)을 예방합니다 · 담요로 보온하고 복부만 최소로 노출하며 손을 비벼 따뜻하게 합니다.</div></div>';
    return h;
  }
  function leopoldCardHTML() {
    var lp = S.leop;
    var h = '<div class="fhr-card fhr-stepcard fhr-linecard" id="fhr-lpcard"><div class="t">🤲 레오폴드 4단계 촉진 — 순서대로 촉진·태아 등 위치 파악</div>' +
      '<div class="fhr-wdisp"><small>레오폴드</small><b id="fhr-leop-val">' + lp.seq.length + '/4 단계' + (lp.rows.back ? ' · 등 확인' : '') + '</b><span>' + esc(S.position) + ' · 태아 등 ' + esc(S.back) + '</span></div>' +
      '<div class="fhr-vitsub">① 아래 동작을 올바른 순서대로 누르세요 — <b>자궁저부 → 태아 등/사지 → 선진부/진입 → 태위·굴곡</b> (순서 오류 −2!)</div>' +
      '<div class="fhr-optrow">' +
      LEOP_STEPS_UI.map(function (o) {
        var done = lp.seq.indexOf(o[0]) >= 0;
        return optbtn('fhr-leop-step', o[0], done ? ' on' : '', esc(o[1]), done ? '촉진 완료 ✓' : '눌러서 촉진');
      }).join('') + '</div>' +
      LEOP_ROWS.map(function (r) {
        if (r[0] === 'back') return lrow('fhr-leop-row', 'back', !!lp.rows.back, r[1]);
        return srow('fhr-leop-row', r[0], !!lp.rows[r[0]], r[1]);
      }).join('') +
      '<button type="button" class="fhr-cta fhr-cardbtn fhr-dangerbtn" data-act="fhr-leop-rough">배를 세게 눌러 거칠게 촉진한다</button>' +
      '<div class="fhr-note">순서 오류·거친 촉진 −2! · 1단계 자궁저부(태위) → 2단계 복부 양측(등은 단단·사지는 부드러움) → 3단계 치골 상부(선진부·진입) → 4단계 태위·굴곡 순서로 부드럽게 촉진합니다 · 촉진으로 태아 등이 있는 쪽(PMI)을 확인합니다.</div></div>';
    return h;
  }
  function pmiCardHTML() {
    var pm = S.pmi, ev = pmiEvType();
    var h = '<div class="fhr-card fhr-stepcard fhr-linecard" id="fhr-pmcard"><div class="t">📍 태아 등 쪽(PMI) 선정 · 젤 도포 — 두정위 배꼽 아래·둔위 배꼽 위</div>' +
      '<div class="fhr-wdisp"><small>PMI</small><b id="fhr-pmi-val">' + esc(pmiSideLabel()) + '</b><span>' + esc(S.position) + ' · 태아 등 쪽 · 초음파 젤 도포</span></div>';
    if (ev) {
      h += '<div class="fhr-tuberes bad"><span>탐침 위치 재확인</span><b>' + esc(pmiEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="fhr-optrow">' +
        pmiEvOpts().map(function (o) {
          var cls = pm.ev === o[0] ? (pm.evOk ? ' on' : ' bad') : '';
          return optbtn('fhr-pmi-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    } else {
      h += '<div class="fhr-vitsub">① 태아심음을 가장 잘 들을 수 있는 <b>태아 등 쪽(PMI)</b>을 고르세요 — <b>두정위 배꼽 아래·둔위 배꼽 위</b>!</div>' +
        '<div class="fhr-optrow">' +
        PMI_OPTS.map(function (o) {
          var cls = pm.opt === o[0] ? (pm.optOk ? ' on' : ' bad') : '';
          return optbtn('fhr-pmi-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += PMI_ROWS.map(function (r) { return lrow('fhr-pmi-row', r[0], pm.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="fhr-cta fhr-cardbtn fhr-dangerbtn" data-act="fhr-gel-trap">초음파 젤 없이 탐침을 댄다</button>' +
      '<div class="fhr-note">젤 미도포 −2! · 태아심음은 태아 등 부위에서 가장 잘 들립니다 · 두정위는 배꼽 아래, 둔위는 배꼽 위 태아 등 쪽에 탐침을 위치합니다 · 탐침에 초음파 젤을 충분히 바르고 복부에 수직으로 밀착합니다.</div></div>';
    return h;
  }
  function auscCardHTML() {
    var au = S.ausc, ev = auscEvType();
    var h = '<div class="fhr-card fhr-stepcard fhr-linecard" id="fhr-aucard"><div class="t">🩺 태아심음 1분 청진 · 산모 요골맥박 동시 비교</div>' +
      '<div class="fhr-wdisp"><small>FHR</small><b id="fhr-aus-val">' + S.fhr + '<em> 회/분</em></b><span>산모 요골맥박 ' + S.mhr + '회/분 · 1분간 청진</span></div>';
    if (ev) {
      h += '<div class="fhr-tuberes bad"><span>산모 맥박 혼동</span><b>' + esc(auscEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="fhr-optrow">' +
        auscEvOpts().map(function (o) {
          var cls = au.ev === o[0] ? (au.evOk ? ' on' : ' bad') : '';
          return optbtn('fhr-ausc-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    } else {
      h += '<div class="fhr-vitsub">① 태아심음 청취 방법을 고르세요 — <b>태아 등 쪽(PMI)에서 1분간 청진하며 산모 요골맥박과 동시 비교</b>!</div>' +
        '<div class="fhr-optrow">' +
        AUSC_OPTS.map(function (o) {
          var cls = au.opt === o[0] ? (au.optOk ? ' on' : ' bad') : '';
          return optbtn('fhr-ausc-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += AUSC_ROWS.map(function (r) { return lrow('fhr-ausc-row', r[0], au.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="fhr-cta fhr-cardbtn fhr-dangerbtn" data-act="fhr-pulse-trap">산모 맥박은 확인하지 않고 숫자만 기록한다</button>' +
      '<div class="fhr-note">모체 맥박과 태아심박수를 구별하지 않으면 −2! · 태아심박수와 산모 요골맥박을 동시에 측정해 비교합니다(모체 맥박이 탐침에 잡히는 경우가 있음) · 1분간(또는 기계 표시) 청진하며 리듬·변동성을 함께 봅니다.</div></div>';
    return h;
  }
  function assessCardHTML() {
    var as = S.assess, ev = assessEvType();
    var h = '<div class="fhr-card fhr-stepcard fhr-linecard" id="fhr-ascard"><div class="t">📈 정상 범위(110~160회/분) · 리듬 · 변동성 판독</div>' +
      '<div class="fhr-wdisp"><small>기저 FHR</small><b id="fhr-asm-val">' + S.fhr + '<em> 회/분</em></b><span>' + esc(S.rhythm) + ' · 변동성 ' + esc(S.variability) + ' · 정상 110~160회/분</span></div>';
    if (ev) {
      var lb = ev === 'brady' ? '태아 서맥(<110회/분)' : (ev === 'tachy' ? '태아 빈맥(>160회/분)' : (ev === 'late' ? '후기 감퇴' : (ev === 'variable' ? '변동 감퇴' : '고령 산모·정상 결과')));
      h += '<div class="fhr-tuberes bad"><span>' + lb + '</span><b>' + esc(assessEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="fhr-optrow">' +
        assessEvOpts().map(function (o) {
          var cls = as.ev === o[0] ? (as.evOk ? ' on' : ' bad') : '';
          return optbtn('fhr-assess-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    } else {
      h += '<div class="fhr-vitsub">① 기저 태아심박수 판정을 고르세요 — <b>정상 범위 110~160회/분</b>!</div>' +
        '<div class="fhr-optrow">' +
        ASSESS_OPTS.map(function (o) {
          var cls = as.opt === o[0] ? (as.optOk ? ' on' : ' bad') : '';
          return optbtn('fhr-assess-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += ASSESS_ROWS.map(function (r) { return lrow('fhr-assess-row', r[0], as.rows[r[0]], r[1]); }).join('') +
      '<div class="fhr-note">110회/분 미만은 태아 서맥, 160회/분 초과는 태아 빈맥 — 좌측 측위 전환·산소·수액 준비·즉시 보고! · 후기/변동 감퇴 시 자세 변경·산소·수액·재평가 후 즉시 보고 · 정상은 기저선 110~160회/분·규칙적 리듬·중등도 변동성(6~25회/분)입니다.</div></div>';
    return h;
  }
  function contractCardHTML() {
    var ct = S.contract, ev = contractEvType();
    var h = '<div class="fhr-card fhr-stepcard fhr-linecard" id="fhr-ctcard"><div class="t">🔄 자궁수축 사정 · 분만 진행 징후 확인</div>' +
      '<div class="fhr-wdisp"><small>자궁수축</small><b id="fhr-ctr-val">' + esc(S.contraction.split(' · ')[0] || '—') + '</b><span>' + esc(S.contraction) + '</span></div>';
    if (ev) {
      var lb = ev === 'cord' ? '제대탈출' : (ev === 'meconium' ? '태변 착색 양수' : '자궁 과다수축(빈축)');
      h += '<div class="fhr-tuberes bad"><span>' + lb + '</span><b>' + esc(contractEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="fhr-optrow">' +
        contractEvOpts().map(function (o) {
          var cls = ct.ev === o[0] ? (ct.evOk ? ' on' : ' bad') : '';
          return optbtn('fhr-contract-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    } else {
      h += '<div class="fhr-vitsub">① 자궁수축 사정 방법을 고르세요 — <b>10분간 빈도·기간·강도·이완기 휴식 확인 + 파막/양수 색·제대탈출 확인</b>!</div>' +
        '<div class="fhr-optrow">' +
        CONTRACT_OPTS.map(function (o) {
          var cls = ct.opt === o[0] ? (ct.optOk ? ' on' : ' bad') : '';
          return optbtn('fhr-contract-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += CONTRACT_ROWS.map(function (r) { return lrow('fhr-contract-row', r[0], ct.rows[r[0]], r[1]); }).join('') +
      '<div class="fhr-note">자궁수축은 10분간 빈도·지속 시간·강도·이완기 휴식을 확인합니다 · 양수 ' + esc(S.amniotic) + ' · 파막 시 양수 색(태변 착색)과 제대탈출(끈적한 끈이 질 내로 만져짐)을 확인하고 이상 시 즉시 보고·신생아팀 준비! · 옥시토신 점적 중 빈축(10분에 6회 이상)은 즉시 중단합니다.</div></div>';
    return h;
  }
  function ctgCardHTML() {
    var cg = S.ctg;
    var h = '<div class="fhr-card fhr-stepcard fhr-linecard" id="fhr-cgcard"><div class="t">📟 전자태아감시기(CTG/NST) — 탐촉자 위치·고정·기록</div>' +
      '<div class="fhr-wdisp"><small>CTG · NST</small><b id="fhr-ctg-val">' + (cg.optOk ? 'FHR·TOCO 고정' : '—') + '</b><span>FHR 태아 등부 · TOCO 자궁저부 · 벨트 고정 · 20~30분 기록</span></div>' +
      '<div class="fhr-vitsub">① CTG(NST) 탐촉자 위치·고정 방법을 고르세요 — <b>FHR은 태아 등부, TOCO는 자궁저부에 벨트로 고정</b>!</div>' +
      '<div class="fhr-optrow">' +
      CTG_OPTS.map(function (o) {
        var cls = cg.opt === o[0] ? (cg.optOk ? ' on' : ' bad') : '';
        return optbtn('fhr-ctg-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') + '</div>' +
      CTG_ROWS.map(function (r) { return lrow('fhr-ctg-row', r[0], cg.rows[r[0]], r[1]); }).join('') +
      '<div class="fhr-note">FHR 탐촉자는 태아 등 쪽(PMI)에, TOCO 탐촉자는 자궁저부(수축이 잘 촉지되는 곳)에 위치하고 변환기 벨트로 단단히 고정합니다 · 기저 태아심박수(110~160회/분)·변동성·자궁수축 파형을 함께 보며 20~30분 기록을 관찰합니다.</div></div>';
    return h;
  }
  function finishCardHTML() {
    var fr = finRows();
    var hyDone = S.hygList.fin.count > 0;
    var ev = finishEvType();
    var h = '<div class="fhr-card fhr-stepcard fhr-linecard" id="fhr-fncard"><div class="t">🧹 젤 닦기·체위/보온·산모 교육·장비 소독·마무리 손위생</div>';
    if (ev) {
      var lb = ev === 'gelAllergy' ? '젤 접촉 피부염' : '불안 완화';
      h += '<div class="fhr-tuberes bad"><span>' + lb + '</span><b>' + esc(finishEvTitle()) + ' — 알맞게 대응하세요!</b></div>' +
        '<div class="fhr-optrow">' +
        finishEvOpts().map(function (o) {
          var cls = S.finish.ev === o[0] ? (S.finish.evOk ? ' on' : ' bad') : '';
          return optbtn('fhr-finish-ev-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += fr.map(function (r) { return lrow('fhr-fin-row', r[0], !!S.finish.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="fhr-cta fhr-cardbtn fhr-dangerbtn" data-act="fhr-fin-trap">탐침을 소독하지 않고 그대로 둔다</button>' +
      '<button type="button" class="fhr-cta fhr-cardbtn' + (hyDone ? ' done' : '') + '" data-act="fhr-hyg-fin">' + (hyDone ? '물과 비누로 손위생 완료 ✓' : '물과 비누로 손위생 → (6단계)') + '</button>' +
      '<div class="fhr-note">장비 소독 누락 −2! · 탐침·복부의 젤을 알코올 솜·소독 티슈로 닦아냅니다 · 체위를 편안하게 조정하고 담요로 보온·복부를 정리합니다 · 태동 감소·양수 누출·질 출혈·규칙적 진통 시 즉시 보고하도록 교육합니다 · 탐촉자·장비를 소독해 보관하고 마무리 손위생(6단계)을 시행합니다.</div></div>';
    return h;
  }
  function recordStepCardHTML() {
    return '<div class="fhr-card fhr-stepcard fhr-recstep" id="fhr-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="fhr-vitsub">주호소(c.c)·임신 주수/태위·레오폴드 소견·FHR bpm/리듬/변동성·산모 맥박 비교·자궁수축 양상·이상 소견 보고 여부·산모 반응을 기록하세요.</div>' +
      '<button type="button" class="fhr-cta fhr-cardbtn" data-act="fhr-open-record">간호기록지 작성 →</button></div>';
  }
  function sceneForStep() {
    var id = curStep().id;
    if (id === 'prep') return cartScene();
    if (id === 'check') return suppliesScene();
    if (id === 'protect') return suppliesScene();
    if (id === 'leopold') return leopoldScene();
    if (id === 'pmi') return auscultateScene();
    if (id === 'auscultate') return auscultateScene();
    if (id === 'assess') return auscultateScene();
    if (id === 'contraction') return leopoldScene();
    if (id === 'ctg') return ctgScene();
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
      h += '<div class="fhr-card fhr-rxcard" id="fhr-rxcard">' +
        '<div class="t">📋 처방 · <span class="fhr-rxtp">태아심음</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.dx) + '</div>' +
        '<div class="rxsub rxneed">도플러 태아심음계·초음파 젤·핀아르드 청진기·CTG 탐촉자 2개(FHR·TOCO)·변환기 벨트·시계·타이머·수건/담요·청결 장갑·알코올 솜/소독 티슈·손소독제·간호기록지·산모 활력징후 측정기구 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="fhr-chip fhr-countchip">🧺 담은 물품 <b id="fhr-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[PREP_SLOTS.length - 1];
        h += '<div class="fhr-slot sm" style="left:' + (sl[0] * 100).toFixed(1) + '%;top:' + (sl[1] * 100).toFixed(1) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.short || it.name) + '</b></div>';
      });
    } else if (id === 'check') {
      h += checkCardHTML();
      var ckDone = CHECK_ROWS.every(function (r) { return S.check.rows[r[0]]; });
      h += '<div class="fhr-chip fhr-bpchip" style="left:auto;right:2%;top:2%;">' + (S.hygList.main.count > 0 ? '손위생 ✓' : '손위생 필요') + ' · ' + (S.check.askOk ? '산모 확인 ✓' : '산모 확인') + ' · ' + (ckDone ? '설명·사정 ✓' : '설명·사정') + (checkEvType() && S.check.evOk ? ' · 거부 대응 ✓' : '') + '</div>';
    } else if (id === 'protect') {
      h += protectCardHTML();
      var prd = PROTECT_ROWS.filter(function (r) { return S.protect.rows[r[0]]; }).length;
      h += '<div class="fhr-chip fhr-bpchip" style="left:auto;right:2%;top:2%;">보호·준비 ' + prd + '/' + PROTECT_ROWS.length + (protectEvType() && S.protect.evOk ? ' · 저혈압 대응 ✓' : '') + '</div>';
    } else if (id === 'leopold') {
      h += leopoldCardHTML();
      var lpd = LEOP_ROWS.filter(function (r) { return S.leop.rows[r[0]]; }).length;
      h += '<div class="fhr-chip fhr-bpchip" style="left:auto;right:2%;top:2%;">레오폴드 ' + S.leop.seq.length + '/4' + (S.leop.rows.back ? ' · 태아 등 확인 ✓' : '') + ' · ' + lpd + '/' + LEOP_ROWS.length + '</div>';
    } else if (id === 'pmi') {
      h += pmiCardHTML();
      var pmd = PMI_ROWS.filter(function (r) { return S.pmi.rows[r[0]]; }).length;
      h += '<div class="fhr-chip fhr-bpchip" style="left:auto;right:2%;top:2%;">' + (pmiEvType() ? (S.pmi.evOk ? '등부 재확인 ✓' : '소리가 안 들림!') : (S.pmi.optOk ? 'PMI 선정 ✓' : 'PMI 선정')) + ' · 젤/밀착 ' + pmd + '/3</div>';
    } else if (id === 'auscultate') {
      h += auscCardHTML();
      var aud = AUSC_ROWS.filter(function (r) { return S.ausc.rows[r[0]]; }).length;
      h += '<div class="fhr-chip fhr-bpchip" style="left:auto;right:2%;top:2%;">' + (auscEvType() ? (S.ausc.evOk ? '산모 맥박 구별 ✓' : '산모 맥박 혼동!') : (S.ausc.optOk ? '1분 청진·맥박 비교 ✓' : '태아심음 청진')) + ' · ' + aud + '/4</div>';
    } else if (id === 'assess') {
      h += assessCardHTML();
      var asd = ASSESS_ROWS.filter(function (r) { return S.assess.rows[r[0]]; }).length;
      var asLb = assessEvType() ? ({ brady: '서맥!', tachy: '빈맥!', late: '후기 감퇴!', variable: '변동 감퇴!', elderly: '정상 결과 설명' })[assessEvType()] : (S.assess.optOk ? '정상(110~160) ✓' : '기저 FHR 판독');
      if (assessEvType() && S.assess.evOk) asLb = '이상 대응 ✓';
      h += '<div class="fhr-chip fhr-bpchip" style="left:auto;right:2%;top:2%;">' + asLb + ' · ' + S.fhr + '회/분 · 판독 ' + asd + '/4</div>';
    } else if (id === 'contraction') {
      h += contractCardHTML();
      var ctd = CONTRACT_ROWS.filter(function (r) { return S.contract.rows[r[0]]; }).length;
      var ctLb = contractEvType() ? (S.contract.evOk ? '분만 징후 대응 ✓' : ({ cord: '제대탈출!', meconium: '태변 착색!', tachysystole: '빈축!' })[contractEvType()]) : (S.contract.optOk ? '자궁수축 사정 ✓' : '자궁수축 사정');
      h += '<div class="fhr-chip fhr-bpchip" style="left:auto;right:2%;top:2%;">' + ctLb + ' · 확인 ' + ctd + '/5</div>';
    } else if (id === 'ctg') {
      h += ctgCardHTML();
      var cgd = CTG_ROWS.filter(function (r) { return S.ctg.rows[r[0]]; }).length;
      h += '<div class="fhr-chip fhr-bpchip" style="left:auto;right:2%;top:2%;">' + (S.ctg.optOk ? 'FHR·TOCO 고정 ✓' : '탐촉자 위치') + ' · ' + cgd + '/4</div>';
    } else if (id === 'finish') {
      h += finishCardHTML();
      var frd = finRows().filter(function (r) { return !!S.finish.rows[r[0]]; }).length;
      h += '<div class="fhr-chip fhr-bpchip" style="left:auto;right:2%;top:2%;">' + (finishEvType() ? (S.finish.evOk ? '대응 ✓' : (finishEvType() === 'gelAllergy' ? '젤 알레르기!' : '불안 호소!')) : '마무리·교육') + ' · ' + frd + '/' + finRows().length + (S.hygList.fin.count ? ' · 손위생 ✓' : ' · 손위생 필요') + '</div>';
    } else if (id === 'recordstep') {
      h += recordStepCardHTML();
      h += '<div class="fhr-chip fhr-bpchip" style="left:auto;right:2%;top:2%;">' + esc(fhrLabel()) + ' · ' + esc(S.position) + '</div>';
    }
    var __scV = null; try { var __pv = M.refs.ov.querySelector('.fhr-linecard'); if (__pv) __scV = __pv.scrollTop; } catch (ePv) {}
    M.refs.ov.innerHTML = h;
    if (__scV != null) { try { var __pv2 = M.refs.ov.querySelector('.fhr-linecard'); if (__pv2) __pv2.scrollTop = __scV; } catch (ePv2) {} }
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="fhr-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.short || it.name) + '</b><small>' + badTxt + '</small></button>');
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
      h = '<button type="button" class="fhr-cta sub" data-act="fhr-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') h = '<button type="button" class="fhr-cta" data-act="fhr-prep-done">준비 완료 →</button>';
    else if (id === 'check') h = '<button type="button" class="fhr-cta' + (checkReady() ? '' : ' alt') + '" data-act="fhr-check-done">확인 완료 →</button>';
    else if (id === 'protect') h = '<button type="button" class="fhr-cta' + (protectReady() ? '' : ' alt') + '" data-act="fhr-protect-done">확인 완료 →</button>';
    else if (id === 'leopold') h = '<button type="button" class="fhr-cta' + (leopReady() ? '' : ' alt') + '" data-act="fhr-leop-done">확인 완료 →</button>';
    else if (id === 'pmi') h = '<button type="button" class="fhr-cta' + (pmiReady() ? '' : ' alt') + '" data-act="fhr-pmi-done">확인 완료 →</button>';
    else if (id === 'auscultate') h = '<button type="button" class="fhr-cta' + (auscReady() ? '' : ' alt') + '" data-act="fhr-ausc-done">확인 완료 →</button>';
    else if (id === 'assess') h = '<button type="button" class="fhr-cta' + (assessReady() ? '' : ' alt') + '" data-act="fhr-assess-done">확인 완료 →</button>';
    else if (id === 'contraction') h = '<button type="button" class="fhr-cta' + (contractReady() ? '' : ' alt') + '" data-act="fhr-contract-done">확인 완료 →</button>';
    else if (id === 'ctg') h = '<button type="button" class="fhr-cta' + (ctgReady() ? '' : ' alt') + '" data-act="fhr-ctg-done">확인 완료 →</button>';
    else if (id === 'finish') h = '<button type="button" class="fhr-cta' + (finishReady() ? '' : ' alt') + '" data-act="fhr-finish-done">간호 완료 →</button>';
    else if (id === 'recordstep') h = '<button type="button" class="fhr-cta" data-act="fhr-open-record">간호기록지 작성 →</button>';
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
    var f = document.querySelector('.fhr-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.fhr-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('fhr-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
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
    var h = '<div class="fhr-cover" id="fhr-hyg-cover"><div class="fhr-hygcard">' +
      '<div class="fhr-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="fhr-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="fhr-hyg-body">' +
        '<div class="fhr-hyg-frame" id="fhr-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
          '<svg class="fhr-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="fhr-hyg-img" id="fhr-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="fhr-hyg-ring" id="fhr-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="fhr-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="fhr-hyg-step">' + methodName + '</div><div class="fhr-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="fhr-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="fhr-hyg-cta"><button type="button" data-act="fhr-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="fhr-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="fhr-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="fhr-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="fhr-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="fhr-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="fhr-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, e = S.emr || {};
    return '<div class="fhr-emr" id="fhr-emr"><div class="fhr-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="fhr-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="fhr-emr-sec"><div class="h">대상자</div>' +
        '<div class="fhr-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="fhr-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="fhr-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="fhr-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="fhr-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="fhr-emr-row"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div>' +
        '<div class="fhr-emr-row"><span>임신 · 산과력</span><b>임신 ' + S.weeks + '주 · ' + esc(S.gtp) + ' · ' + esc(S.position) + ' · 양수 ' + esc(S.amniotic) + '</b></div></div>' +
      '<div class="fhr-emr-sec"><div class="h">처방 · 분만·태아심음 청진 기준</div>' +
        '<div class="fhr-emr-rx">' + esc(S.rxText) + '</div>' +
        (e.order ? '<div class="fhr-emr-row" style="margin-top:4px;"><span>처방</span><b>' + esc(e.order) + '</b></div>' : '') +
        (e.note ? '<div class="fhr-emr-row"><span>메모</span><b>' + esc(e.note) + '</b></div>' : '') +
        '<div class="fhr-emr-row"><span>손위생·산모 확인</span><b>물과 비누로 손위생 6단계 → “성함이 어떻게 되세요?” 개방형 질문 → 산모 입원팔찌·등록번호를 처방지·기록과 대조 → 목적·절차 설명, 수신호 약속, 임신 주수·산과력(GTPAL)·파막/출혈/태동·진통 양상, 산모 활력징후·두통·시야·상복부 통증 사정 (검사 거부·불안 시 설명·프라이버시·동의)</b></div>' +
        '<div class="fhr-emr-row"><span>물품 준비</span><b>도플러 태아심음계·초음파 젤·핀아르드 청진기(탯줄청진기)·전자태아감시기(CTG) 탐촉자 2개(FHR·TOCO)·변환기 벨트·시계/타이머·산모 수건·담요·청결 장갑·알코올 솜/소독 티슈·손소독제·간호기록지·산모 활력징후 측정기구 (함정: 차가운/유성 윤활제·미소독 탐촉자·성인용 청진기 단독 의존)</b></div>' +
        '<div class="fhr-emr-row"><span>보호·준비</span><b>프라이버시 보호(커튼·스크린) · 방광 비우기 안내(정확한 촉진) · 좌측 경사(15°) 앙와위 또는 반좌위(하대정맥 압박·앙와위 저혈압 예방) · 담요 보온·복부 최소 노출 · 손을 비벼 따뜻하게 (앙와위 저혈압 시 즉시 좌측위 전환·활력징후 확인·보고)</b></div>' +
        '<div class="fhr-emr-row"><span>레오폴드 4단계 촉진</span><b>1단계 자궁저부(태위) → 2단계 복부 양측(태아 등은 단단·사지는 부드러움) → 3단계 치골 상부(선진부·진입) → 4단계 태위·굴곡 확인 · 순서 오류·거친 촉진 금지 · 촉진 소견으로 태아 등이 있는 쪽(PMI) 파악</b></div>' +
        '<div class="fhr-emr-row"><span>PMI 선정·젤 도포</span><b>태아 등 쪽(PMI) 선정 — 두정위는 배꼽 아래, 둔위는 배꼽 위 · 탐침에 초음파 젤을 충분히 바르고 복부에 수직으로 밀착(젤 미도포 금지) · 소리가 안 들리면 레오폴드로 태아 등부를 다시 확인</b></div>' +
        '<div class="fhr-emr-row"><span>태아심음 청진·맥박 비교</span><b>태아 등 쪽(PMI)에서 1분간 청진(또는 기계 표시) · 산모 요골동맥 맥박을 동시에 촉진해 태아심박수와 비교(모체 맥박 혼동 방지 — 도플러 수치와 산모 맥박이 같으면 위치·심박음·파형 재확인) · 리듬 확인</b></div>' +
        '<div class="fhr-emr-row"><span>정상 범위·이상 대응</span><b>기저 태아심박수 110~160회/분·규칙적 리듬·중등도 변동성(6~25회/분) 정상 · 태아 서맥(<110회/분)·태아 빈맥(>160회/분)·후기/변동 감퇴 시 재측정·좌측 측위 전환·산소·수액 준비·자궁수축/출혈 확인 후 담당에게 즉시 보고 · 임신성 고혈압 동반 시 혈압·두통·시야·상복부 통증 사정</b></div>' +
        '<div class="fhr-emr-row"><span>자궁수축·분만 진행 징후</span><b>10분간 자궁수축 빈도·기간·강도·이완기 휴식 확인 · 파막 여부와 양수 색(태변 착색)·제대탈출 확인 · 양수 태변 착색 시 즉시 측위·산소·수액·담당/신생아팀 준비·재평가 · 옥시토신 빈축(10분에 6회 이상)은 옥시토신 중단·좌측위·산소·수액·즉시 보고 · 제대탈출 시 무릎-가슴 자세·제대 밀어 올림·응급 보고</b></div>' +
        '<div class="fhr-emr-row"><span>전자태아감시기(CTG/NST)</span><b>FHR 탐촉자는 태아 등 쪽(PMI), TOCO 탐촉자는 자궁저부(수축이 잘 촉지되는 곳)에 위치 · 변환기 벨트로 각각 단단히 고정 · 기저 태아심박수(110~160회/분)·변동성·자궁수축 파형을 함께 보며 20~30분 기록 관찰</b></div>' +
        '<div class="fhr-emr-row"><span>마무리</span><b>탐침·복부의 젤을 알코올 솜·소독 티슈로 닦아냄 · 체위 조정·담요 보온·복부 정리 · 산모 교육(태동 감소·양수 누출·질 출혈·규칙적 진통 시 즉시 보고) · 탐촉자·장비 소독 보관 · 마무리 손위생 6단계 · 간호기록지 (젤 접촉 피부염 시 생리식염수·물 세척·기록·보고·대체 젤 확인)</b></div></div>' +
      '</div>';
  }
  function ccLine() {
    var c = String((S.patient && S.patient.cc) || '').trim();
    if (/호소함/.test(c)) return c;
    return c + ' 호소함 — 분만·태아심음 청진 시행';
  }
  function leopDesc() {
    return '레오폴드 4단계 촉진 — ' + S.position + ', 태아 등 ' + S.back + '에서 단단하게 촉지, 선진부·굴곡 확인 · PMI ' + pmiSideLabel();
  }
  function fhrDesc() {
    var base = S.fhr + '회/분 · ' + S.rhythm + ' · 변동성 ' + S.variability;
    if (S.brady) return S.fhr + '회/분 · ' + S.rhythm + ' · 변동성 ' + S.variability + ' — 110회/분 미만(태아 서맥), 좌측 측위·산소/수액 준비·자궁수축/출혈 확인·담당 즉시 보고';
    if (S.tachy) return S.fhr + '회/분 · ' + S.rhythm + ' — 160회/분 초과(태아 빈맥), 산모 혈압 ' + S.vitals.sbp + '/' + S.vitals.dbp + '·두통·시야·상복부 통증 사정·담당 즉시 보고';
    if (S.late) return S.fhr + '회/분 — 수축 후 후기 감퇴, 옥시토신 중단·좌측 측위·산소/수액·담당 즉시 보고';
    if (S.variable) return S.fhr + '회/분 — 변동 감퇴, 좌측 측위·산소/수액·재평가·담당 즉시 보고';
    return base + ' — 정상 범위(110~160회/분)';
  }
  function maternalDesc() {
    return '산모 요골맥박 ' + S.mhr + '회/분 — 태아심박수 ' + S.fhr + '회/분과 동시 비교해 구별됨';
  }
  function contractionDesc() {
    var s = S.contraction + ' · 양수 ' + S.amniotic;
    if (S.cord) return s + ' — 제대탈출 의심: 무릎-가슴 자세·제대 밀어 올림·응급 보고';
    if (S.meconium) return s + ' — 태변 착색 양수: 측위·산소/수액·담당/신생아팀 준비·재평가';
    if (S.oxytocin) return s + ' — 옥시토신 빈축: 점적 중단·좌측위·산소/수액·즉시 보고';
    return s + ' — 빈도·기간·강도·이완기 휴식 확인, 제대탈출 없음';
  }
  function ctgDesc() {
    return 'FHR 탐촉자 태아 등부(PMI)·TOCO 탐촉자 자궁저부 벨트 고정 · 20~30분 기록 관찰 · 기저 110~160회/분·변동성·수축 파형 확인';
  }
  function reportDesc() {
    if (S.tachy) return '태아 빈맥(>160회/분)+중증 고혈압 보고 — 재측정·혈압/두통/시야/상복부 통증 사정·담당 즉시 보고';
    if (S.late) return '후기 감퇴·빈축 보고 — 옥시토신 중단·좌측위·산소/수액·담당 즉시 보고';
    if (S.brady) return '태아 서맥(<110회/분) 보고 — 좌측위·산소/수액 준비·자궁수축/출혈 확인·담당 즉시 보고';
    if (S.variable) return '변동 감퇴 보고 — 좌측위·산소/수액·재평가·담당 즉시 보고';
    if (S.cord) return '제대탈출 응급 보고 — 무릎-가슴 자세·제대 밀어 올림·응급팀 호출';
    if (S.meconium) return '태변 착색 양수 보고 — 측위·산소/수액·담당/신생아팀 준비';
    if (S.oxytocin) return '옥시토신 빈축 보고 — 점적 중단·좌측위·산소/수액·즉시 보고';
    if (S.gelAllergy) return '젤 접촉 피부염(알레르기) 보고 — 세척·기록·대체 젤 확인';
    if (S.refuse) return '검사 거부·불안 — 목적·통증 없음 설명, 프라이버시·동의 후 시행';
    if (S.supine) return '앙와위 저혈압 — 좌측위 전환·활력징후 확인·담당 보고';
    if (S.pulseconf) return '산모 맥박 혼동 — 위치 재확인·요골맥박과 비교해 태아심음 확인';
    if (S.routine) return '탐침 위치 재확인 — 레오폴드로 태아 등부 재확인 후 탐침 위치 조정';
    if (S.elderly) return '정상 결과 설명 · 산모 활력징후·태동·자궁수축 확인·기록';
    if (S.anxious) return '정상 결과 설명·불안 완화·즉시 보고 교육';
    return '이상 소견 없음 — 보고 사항 없음';
  }
  function respTextOf() {
    if (S.tachy) return '태아심박 172회/분·산모 혈압 162/104 — 즉시 재측정·두통/시야/상복부 통증 사정·담당 즉시 보고, 이상 반응 관찰 중';
    if (S.late) return '옥시토신 점적 중 후기 감퇴·빈축 — 옥시토신 중단·좌측 측위·산소/수액·담당 즉시 보고, 이상 반응 관찰 중';
    if (S.brady) return '태아심박 ' + S.fhr + '회/분 — 좌측 측위 전환·산소/수액 준비·자궁수축/출혈 확인·담당 즉시 보고, 이상 반응 관찰 중';
    if (S.variable) return '변동 감퇴 — 좌측 측위·산소/수액 준비·재평가 후 담당 즉시 보고, 이상 반응 관찰 중';
    if (S.cord) return '제대탈출 의심 — 무릎-가슴 자세·제대 밀어 올림·응급팀 호출, 이상 반응 관찰 중';
    if (S.meconium) return '양수 태변 착색(녹색·끈적)·태아심박 ' + S.fhr + '회/분 — 측위·산소/수액·담당 및 신생아팀 준비·재평가';
    if (S.gelAllergy) return '젤 접촉 부위 발진·가려움 — 생리식염수·물로 세척·알레르기 기록·보고·대체 젤 확인';
    if (S.anxious) return '산모 불안 — 정상 범위 결과를 설명하고 불안 완화·이상 시 즉시 알리도록 교육, 이상 반응 없음';
    if (S.refuse) return '검사 거부·불안 — 목적·통증 없음 설명, 프라이버시 보호·동의 후 시행, 이상 반응 없음';
    if (S.elderly) return '고령 산모 — 정상 결과(142회/분·변동성 10회/분) 설명, 산모 활력징후·태동·자궁수축 확인·기록';
    return '태아심박 ' + S.fhr + '회/분(정상 110~160회/분)·' + S.rhythm + '·변동성 ' + S.variability + ' · 산모 요골맥박 ' + S.mhr + '회/분과 구별됨 · 자궁수축 ' + S.contraction.split(' · ')[0] + ' · 이상 반응 없음';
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
    var h = '<div class="fhr-cover" id="fhr-rec-cover"><div class="fhr-record">' +
      '<div class="fhr-rec-hd"><b>🗒 간호기록지 · 분만·태아심음 청진</b><span class="stamp">' + stampText() + '</span><button type="button" class="x" data-act="fhr-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;color:#24383c;">×</button></div>' +
      '<div class="fhr-rec-body">' +
        '<div class="fhr-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="fhr-rec-cc"><span>주호소(c.c)</span><b>' + esc(ccLine()) + '</b></div>' +
        '<div class="fhr-rec-sec"><div class="lb">분만·태아심음 청진 기록 <em>직접 확인·수행한 내용</em></div><div class="fhr-rec-grid">' +
          '<div class="fhr-rec-field"><span>처방 · 진단</span><b>' + esc(rxSummary()) + ' · ' + esc(p.dx) + '</b></div>' +
          '<div class="fhr-rec-field"><span>시행 시각</span><b>' + esc(S.times.measured || '—') + '</b></div>' +
          '<div class="fhr-rec-field"><span>임신 주수 · 태위</span><b>임신 ' + S.weeks + '주 · ' + esc(S.gtp) + ' · ' + esc(S.position) + ' · 양수 ' + esc(S.amniotic) + '</b></div>' +
          '<div class="fhr-rec-field"><span>레오폴드 소견</span><b>' + esc(leopDesc()) + '</b></div>' +
          '<div class="fhr-rec-field"><span>FHR · 리듬 · 변동성</span><b>' + esc(fhrDesc()) + '</b></div>' +
          '<div class="fhr-rec-field"><span>산모 맥박 비교</span><b>' + esc(maternalDesc()) + '</b></div>' +
          '<div class="fhr-rec-field"><span>자궁수축 양상</span><b>' + esc(contractionDesc()) + '</b></div>' +
          '<div class="fhr-rec-field"><span>CTG · NST</span><b>' + esc(ctgDesc()) + '</b></div>' +
          '<div class="fhr-rec-field"><span>V/S · SpO₂</span><b>' + esc(vitalsText()) + '</b></div>' +
          '<div class="fhr-rec-field"><span>보고 여부</span><b>' + esc(reportDesc()) + '</b></div>' +
          '<div class="fhr-rec-field"><span>대상자 반응 · 합병증</span><b>' + esc(respTextOf()) + '</b></div>' +
          '<div class="fhr-rec-field"><span>마무리</span><b>탐침·복부 젤 닦기 · 체위/보온 정리 · 태동 감소·양수 누출·질 출혈·규칙적 진통 시 즉시 보고 교육 · 장비 소독 · 마무리 손위생(6단계)</b></div>' +
        '</div></div>' +
        '<div class="fhr-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RCHECKS.length + '</em></div><div class="fhr-rec-checks">';
    RCHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="fhr-rec-check' + (on ? ' on' : '') + '" data-act="fhr-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="fhr-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="fhr-rec-resps">';
    recordRespList().forEach(function (t) { h += '<button type="button" class="fhr-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="fhr-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="fhr-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="fhr-rec-note" id="fhr-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="fhr-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="fhr-rec-submit"' + (doneN === RCHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var abortMsg = '';
    var h = '<div class="fhr-cover" id="fhr-res-cover"><div class="fhr-result">' +
      '<div class="fhr-res-top">' +
        '<div class="fhr-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="fhr-res-title"><div class="k">확장 임상 술기 27번 · 분만·태아심음 청진</div><h2>27 분만·태아심음 청진</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="fhr-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="fhr-res-body">' + abortMsg +
        '<div class="fhr-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="fhr-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="fhr-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="fhr-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="fhr-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="fhr-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      '<div class="fhr-res-ft"><button type="button" class="retry" data-act="fhr-retry">다시 연습하기</button><button type="button" class="exit" data-act="fhr-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="fhr-cover fhr-exitcover" id="fhr-exitcover"><div class="fhr-exitcard" role="dialog" aria-modal="true" aria-labelledby="fhr-exit-title">' +
      '<div class="fhr-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="fhr-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="fhr-exit-actions"><button type="button" class="stay" data-act="fhr-exit-stay">계속 연습</button><button type="button" class="leave" data-act="fhr-exit-leave">나가기</button></div>' +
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
    var __hi = M.refs.fx.querySelector('#fhr-hyg-img');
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
    if (id === 'leopold') S.leop = newLeop();
    if (id === 'pmi') S.pmi = newPmi();
    if (id === 'auscultate') S.ausc = newAusc();
    if (id === 'assess') S.assess = newAssess();
    if (id === 'contraction') S.contract = newContract();
    if (id === 'ctg') S.ctg = newCtg();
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(27, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(27, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(), aborted: S.aborted,
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(27, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__FHRSIM_SESSION = { key: (window.__FHRSIM_SESSION && window.__FHRSIM_SESSION.key) || '27fhr|practice', S: S };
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
    M.homeBtn = M.root.querySelector('.fhr-home');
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
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'fhr-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'fhr-hyg-cover') { closeHyg(); return; }
    if (t.id === 'fhr-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.fhr-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.fhr-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#fhr-fx')) return;
    if (S.complete && t.closest && t.closest('#fhr-frame')) return;
    if (t.closest && t.closest('.fhr-tray-item')) return;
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
    if (t.id === 'fhr-rec-note' && S.record) { S.record.note = t.value; return; }
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'fhr-exitcover' || (tgtC.classList && tgtC.classList.contains('fhr-cover')))) return;
    }
    if (e.target && e.target.id === 'fhr-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#fhr-emr') && !e.target.closest("[data-act='fhr-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#fhr-emr') && !e.target.closest("[data-act='fhr-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var trIt = e.target.closest && e.target.closest('.fhr-tray-item');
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
    if (act === 'fhr-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'fhr-exit-stay') { stayInSim(); return; }
    if (act === 'fhr-exit-leave') { exitToHome(); return; }
    if (act === 'fhr-count-skip') { skipCountdown(); return; }
    if (act === 'fhr-retry') { retry(); return; }
    if (act === 'fhr-exit') { exitToHome(); return; }
    if (act === 'fhr-abort-done') { finishAborted(); return; }
    if (act === 'fhr-hyg') {
      var mth = el ? el.getAttribute('data-m') : 'soap';
      if (id === 'finish') openHyg('fin', mth);
      else openHyg('main', mth);
      return;
    }
    if (act === 'fhr-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'fhr-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'fhr-hyg-close') { closeHyg(); return; }
    if (act === 'fhr-hyg-start') { hygStart(); return; }
    if (S.complete) return;

    /* ── 1/11 물품 준비 ── */
    if (act === 'fhr-prep-done') {
      if (id !== 'prep') return;
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var missP = S.items.filter(function (it) { return it.ok && !S.prep.selMap[it.i]; });
      if (S.prep.sel.length < okN) { addErr('prep-miss', '물품 준비 누락 — ' + (missP[0] ? missP[0].name : '필수 물품') + ' 등 ' + missP.length + '개가 빠졌어요 (−2)', 'prep-miss', 2); return; }
      completeStep('물품 준비 완료'); return;
    }
    /* ── 2/11 손위생·산모 확인·설명·임신력/증상 사정 ── */
    if (act === 'fhr-ask-opt') {
      if (id !== 'check') return;
      var ak = el.getAttribute('data-k'); S.check.ask = ak;
      if (ak === 'open') { S.check.askOk = true; fx('tap'); toast('개방형 질문 ✓ — “성함이 어떻게 되세요?”', 'ok'); }
      else { S.check.askOk = false; addErr('ask-closed', '폐쇄형 질문 — “OOO 님이세요?”라고 물으면 동명이인·산모 오인을 막을 수 없습니다. 개방형 질문으로 성함을 확인합니다 (−2)', 'ask-closed', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-check-ev-opt') {
      if (id !== 'check') return;
      var ek = el.getAttribute('data-k'); S.check.ev = ek;
      if (ek === checkEvGood()) { S.check.evOk = true; fx('ok'); toast('검사 목적·통증 없음 설명 · 프라이버시 보호 · 동의 후 시행 ✓', 'ok'); }
      else {
        S.check.evOk = false;
        var emsg;
        if (ek === 'force') emsg = '강제로 탐침을 댐 — 거부·불안이 커집니다. 검사 목적과 통증이 없음을 설명하고 프라이버시를 지키며 동의를 얻습니다 (−2)';
        else if (ek === 'noexplain') emsg = '설명 없이 진행함 — 동의가 필요합니다. 목적·절차를 설명하고 동의를 얻어 시행합니다 (−2)';
        else emsg = '검사를 취소하고 나감 — 검사 목적·통증 없음을 설명하고 대안을 안내합니다 (−2)';
        addErr('check-ev-wrong', emsg, 'check-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-check-row') {
      if (id !== 'check') return;
      var ck0 = el.getAttribute('data-k'); S.check.rows[ck0] = !S.check.rows[ck0]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '손위생 누락 — 산모 확인 전 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'check-hyg', 2); return; }
      if (!S.check.askOk) { addErr('check-ask', '산모 확인(개방형 질문) 누락 — “성함이 어떻게 되세요?”라고 개방형으로 물어 입원팔찌·등록번호를 대조해야 합니다 (−2)', 'check-ask', 2); return; }
      if (checkEvType() && !S.check.evOk) { addErr('check-ev', '검사 거부·불안 대응 누락 — 검사 목적·통증 없음을 설명하고 프라이버시를 지키며 동의를 얻어 시행해야 합니다 (−2)', 'check-ev', 2); return; }
      var missC = CHECK_ROWS.filter(function (r) { return !S.check.rows[r[0]]; });
      if (missC.length) { addErr('check-rows', '산모 확인·설명·사정 누락 — ' + missC[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'check-rows-' + missC[0][0], 2); return; }
      completeStep('손위생·산모 확인·설명·임신력/증상 사정 완료'); return;
    }
    /* ── 3/11 프라이버시·방광 비우기·좌측 경사·보온·손 따뜻하게 ── */
    if (act === 'fhr-protect-ev-opt') {
      if (id !== 'protect') return;
      var pek = el.getAttribute('data-k'); S.protect.ev = pek;
      if (pek === protectEvGood()) { S.protect.evOk = true; S.times.reported = hhmmNow(); fx('ok'); toast('앙와위 저혈압 — 좌측위 전환·활력징후 확인·담당 보고 ✓', 'ok'); }
      else {
        S.protect.evOk = false;
        var pmsg;
        if (pek === 'flat') pmsg = '앙와위 그대로 둠 — 하대정맥 압박으로 저혈압·태아 저산소가 악화됩니다. 즉시 좌측위로 전환하고 활력징후를 확인합니다 (−2)';
        else if (pek === 'sit') pmsg = '산모를 앉게 하고 그대로 둠 — 저혈압이 악화될 수 있습니다. 좌측위로 전환·활력징후 확인·보고가 필요합니다 (−2)';
        else pmsg = '수액을 임의로 빠르게 올림 — 처방·보고가 필요합니다. 좌측위 전환·활력징후 확인 후 담당에게 보고합니다 (−2)';
        addErr('protect-ev-wrong', pmsg, 'protect-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-protect-row') {
      if (id !== 'protect') return;
      var pk = el.getAttribute('data-k'); S.protect.rows[pk] = !S.protect.rows[pk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-protect-done') {
      if (id !== 'protect') return;
      if (protectEvType() && !S.protect.evOk) { addErr('protect-ev-miss', '앙와위 저혈압 대응 누락 — 즉시 좌측위로 전환하고 활력징후를 확인해 담당에게 보고해야 합니다 (−2)', 'protect-ev-miss', 2); return; }
      var missPr = PROTECT_ROWS.filter(function (r) { return !S.protect.rows[r[0]]; });
      if (missPr.length) { addErr('protect-rows', '프라이버시·방광 비우기·좌측 경사·보온·손 따뜻하게 누락 — ' + missPr[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'protect-rows-' + missPr[0][0], 2); return; }
      completeStep('프라이버시·방광 비우기·좌측 경사·보온·손 따뜻하게 완료'); return;
    }
    /* ── 4/11 레오폴드 4단계 촉진·태아 등 위치 파악 ── */
    if (act === 'fhr-leop-step') {
      if (id !== 'leopold') return;
      var lk = el.getAttribute('data-k');
      if (S.leop.seq.indexOf(lk) >= 0) return;
      var want = LEOP_ORDER[S.leop.seq.length];
      if (lk === want) { S.leop.seq.push(lk); S.leop.rows[lk] = true; fx('tap'); toast('레오폴드 ' + S.leop.seq.length + '단계 ✓', 'ok'); }
      else { addErr('leop-order', '레오폴드 촉진 순서 오류 — 1단계 자궁저부 → 2단계 태아 등/사지 → 3단계 선진부/진입 → 4단계 태위·굴곡 순서로 촉진합니다 (−2)', 'leop-order', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-leop-rough') {
      if (id !== 'leopold') return;
      S.leop.rough = true;
      addErr('leop-rough', '거친 촉진 — 배를 세게 누르면 산모 통증·자궁수축 유발과 태아 손상 위험이 있습니다. 부드럽게 촉진합니다 (−2)', 'leop-rough', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-leop-row') {
      if (id !== 'leopold') return;
      var lrk = el.getAttribute('data-k');
      if (lrk !== 'back') return;
      S.leop.rows.back = !S.leop.rows.back; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-leop-done') {
      if (id !== 'leopold') return;
      if (S.leop.seq.length < 4) {
        var mLp = LEOP_ORDER[S.leop.seq.length];
        var txtLp = ''; for (var li = 0; li < LEOP_ROWS.length; li++) if (LEOP_ROWS[li][0] === mLp) txtLp = LEOP_ROWS[li][1].replace(/^[^—]+—\s*/, '');
        addErr('leop-miss', '레오폴드 4단계 촉진 누락 — ' + txtLp + ' (−2)', 'leop-miss', 2); return;
      }
      if (!S.leop.rows.back) { addErr('leop-back', '태아 등 위치(PMI) 확인 누락 — 촉진 소견으로 태아 등이 있는 쪽을 확인합니다 (−2)', 'leop-back', 2); return; }
      completeStep('레오폴드 4단계 촉진·태아 등 위치 확인 완료'); return;
    }
    /* ── 5/11 태아 등 쪽(PMI) 선정·젤 도포 ── */
    if (act === 'fhr-pmi-ev-opt') {
      if (id !== 'pmi') return;
      var pvek = el.getAttribute('data-k'); S.pmi.ev = pvek;
      if (pvek === pmiEvGood()) { S.pmi.evOk = true; fx('ok'); toast('레오폴드로 태아 등부 재확인 후 탐침 위치 조정 ✓', 'ok'); }
      else {
        S.pmi.evOk = false;
        var pvmsg;
        if (pvek === 'above') pvmsg = '배꼽 위 아무 곳에 댐 — 태아 등부를 찾아야 합니다. 레오폴드 촉진으로 태아 등부를 다시 확인해 탐침을 댑니다 (−2)';
        else if (pvek === 'stop') pvmsg = '소리가 안 들리면 검사를 중단함 — 부위를 다시 찾아야 합니다. 레오폴드로 태아 등부를 재확인합니다 (−2)';
        else pvmsg = '배 위에서 탐침을 흔들어 소리를 찾음 — 태아 상태·모체 불편을 유발할 수 있습니다. 태아 등부를 다시 확인합니다 (−2)';
        addErr('pmi-ev-wrong', pvmsg, 'pmi-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-pmi-opt') {
      if (id !== 'pmi' || pmiEvType()) return;
      var pmk = el.getAttribute('data-k'); S.pmi.opt = pmk;
      if (pmk === pmiCorrect()) { S.pmi.optOk = true; fx('tap'); toast('PMI ' + pmiSideLabel() + ' — 태아 등 쪽 ✓', 'ok'); }
      else {
        S.pmi.optOk = false;
        var pmmsg;
        if (pmk === 'mid') pmmsg = '배꼽 정중앙은 태아 등 쪽이 아닙니다 — 두정위는 배꼽 아래, 둔위는 배꼽 위 태아 등 쪽(PMI)에 탐침을 댑니다 (−2)';
        else if (pmk === 'opp') pmmsg = '태아 등 반대쪽 복부는 태아심음이 잘 들리지 않습니다 — 태아 등 쪽(PMI)에 탐침을 댑니다 (−2)';
        else if (pmk === 'backabove') pmmsg = '두정위에서는 배꼽 위가 둔부 쪽입니다 — 배꼽 아래 태아 등 쪽(PMI)에 탐침을 댑니다 (−2)';
        else pmmsg = '둔위에서는 배꼽 아래가 머리 쪽입니다 — 배꼽 위 태아 등 쪽(PMI)에 탐침을 댑니다 (−2)';
        addErr('pmi-wrong', pmmsg, 'pmi-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-pmi-row') {
      if (id !== 'pmi') return;
      var prk = el.getAttribute('data-k'); S.pmi.rows[prk] = !S.pmi.rows[prk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-gel-trap') {
      if (id !== 'pmi') return;
      S.pmi.gelTrap = true;
      addErr('gel-trap', '초음파 젤 미도포 — 젤 없이 탐침을 대면 초음파 전달이 안 되어 태아심음이 잘 들리지 않습니다. 탐침에 초음파 젤을 충분히 바릅니다 (−2)', 'gel-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-pmi-done') {
      if (id !== 'pmi') return;
      if (pmiEvType() && !S.pmi.evOk) { addErr('pmi-ev-miss', '탐침 위치 재확인 대응 누락 — 레오폴드로 태아 등부를 다시 확인해 탐침을 댑니다 (−2)', 'pmi-ev-miss', 2); return; }
      if (!pmiEvType() && !S.pmi.optOk) {
        if (S.pmi.opt) addErr('pmi-miss', 'PMI 선택 오류 — 두정위는 배꼽 아래, 둔위는 배꼽 위 태아 등 쪽(PMI)입니다 (−2)', 'pmi-miss', 2);
        else addErr('pmi-none', 'PMI 선정 누락 — 두정위는 배꼽 아래, 둔위는 배꼽 위 태아 등 쪽(PMI)을 선택해야 합니다 (−2)', 'pmi-none', 2);
        return;
      }
      var missPm = PMI_ROWS.filter(function (r) { return !S.pmi.rows[r[0]]; });
      if (missPm.length) { addErr('pmi-rows', '태아 등 쪽(PMI) 선정·젤 도포 누락 — ' + missPm[0][1].replace(/^[①②③]\s*/, '') + ' (−2)', 'pmi-rows-' + missPm[0][0], 2); return; }
      completeStep('태아 등 쪽(PMI) 선정·젤 도포 완료'); return;
    }
    /* ── 6/11 태아심음 1분 청진·산모 요골맥박 비교 ── */
    if (act === 'fhr-ausc-ev-opt') {
      if (id !== 'auscultate') return;
      var avek = el.getAttribute('data-k'); S.ausc.ev = avek;
      if (avek === auscEvGood()) { S.ausc.evOk = true; S.times.reported = hhmmNow(); fx('ok'); toast('태아 등부 위치 재확인 · 산모 요골맥박과 비교해 태아심음 확인 ✓', 'ok'); }
      else {
        S.ausc.evOk = false;
        var avmsg;
        if (avek === 'record') avmsg = '기계 숫자를 그대로 기록함 — 모체 맥박을 태아심박수로 오인할 수 있습니다. 위치 재확인·요골맥박과 비교로 구별합니다 (−2)';
        else if (avek === 'stop') avmsg = '산모 맥박과 같다고 검사를 중단함 — 태아 등부에서 태아심음을 재확인해야 합니다 (−2)';
        else avmsg = '소리 크기만으로 판단함 — 객관적 확인이 필요합니다. 위치 재확인·요골맥박 비교·파형 확인으로 구별합니다 (−2)';
        addErr('ausc-ev-wrong', avmsg, 'ausc-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-ausc-opt') {
      if (id !== 'auscultate' || auscEvType()) return;
      var auk = el.getAttribute('data-k'); S.ausc.opt = auk;
      if (auk === 'simul') { S.ausc.optOk = true; fx('tap'); toast('1분간 청진·산모 요골맥박 동시 비교 ✓', 'ok'); }
      else {
        S.ausc.optOk = false;
        var aumsg;
        if (auk === 'quick') aumsg = '5초만 듣고 숫자만 기록함 — 태아심음은 1분간(또는 기계 표시) 측정해야 합니다 (−2)';
        else if (auk === 'noradial') aumsg = '산모 맥박을 확인하지 않음 — 모체 맥박이 탐침에 잡힐 수 있어 동시 측정으로 구별해야 합니다 (−2)';
        else aumsg = '배 위에서 탐침을 흔들어 소리를 찾음 — 태아 등 쪽(PMI)에 정지해 두고 청진합니다 (−2)';
        addErr('ausc-wrong', aumsg, 'ausc-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-pulse-trap') {
      if (id !== 'auscultate') return;
      S.ausc.pulseTrap = true;
      addErr('pulse-trap', '모체 맥박과 구별 누락 — 산모 맥박을 확인하지 않으면 모체 맥박을 태아심박수로 오인할 수 있습니다. 동시에 산모 요골동맥 맥박을 촉진해 비교합니다 (−2)', 'pulse-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-ausc-row') {
      if (id !== 'auscultate') return;
      var ark = el.getAttribute('data-k'); S.ausc.rows[ark] = !S.ausc.rows[ark]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-ausc-done') {
      if (id !== 'auscultate') return;
      if (auscEvType() && !S.ausc.evOk) { addErr('ausc-ev-miss', '산모 맥박 혼동 대응 누락 — 태아 등부 위치 재확인·요골맥박과 비교로 태아심음을 확인해야 합니다 (−2)', 'ausc-ev-miss', 2); return; }
      if (!auscEvType() && !S.ausc.optOk) {
        if (S.ausc.opt) addErr('ausc-miss', '청진 방법 오류 — 1분간 청진하며 산모 요골맥박을 동시에 비교해야 합니다 (−2)', 'ausc-miss', 2);
        else addErr('ausc-none', '태아심음 청취 방법 선택 누락 — 1분간 청진·산모 요골맥박 동시 비교 (−2)', 'ausc-none', 2);
        return;
      }
      var missAu = AUSC_ROWS.filter(function (r) { return !S.ausc.rows[r[0]]; });
      if (missAu.length) { addErr('ausc-rows', '태아심음 청진·산모 맥박 비교 누락 — ' + missAu[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'ausc-rows-' + missAu[0][0], 2); return; }
      completeStep('태아심음 1분 청진·산모 요골맥박 비교 완료'); return;
    }
    /* ── 7/11 정상 범위·리듬·변동성 판독·이상 대응 ── */
    if (act === 'fhr-assess-ev-opt') {
      if (id !== 'assess') return;
      var asek = el.getAttribute('data-k'); S.assess.ev = asek;
      var aet = assessEvType();
      if (asek === assessEvGood()) {
        S.assess.evOk = true; fx('ok');
        if (aet !== 'elderly') S.times.reported = hhmmNow();
        if (aet === 'brady') toast('태아 서맥 — 좌측 측위·산소/수액 준비·자궁수축/출혈 확인·담당 즉시 보고 ✓', 'ok');
        else if (aet === 'tachy') toast('태아 빈맥·중증 고혈압 — 재측정·혈압/증상 사정·담당 즉시 보고 ✓', 'ok');
        else if (aet === 'late') toast('후기 감퇴 — 옥시토신 중단·좌측위·산소/수액·담당 즉시 보고 ✓', 'ok');
        else if (aet === 'variable') toast('변동 감퇴 — 좌측위·산소/수액·재평가·담당 즉시 보고 ✓', 'ok');
        else toast('정상 결과 설명·산모 활력징후·태동·자궁수축 확인·기록 ✓', 'ok');
      } else {
        S.assess.evOk = false;
        var amsg;
        if (aet === 'brady') {
          if (asek === 'normal') amsg = '정상이라며 기록만 함 — 110회/분 미만은 태아 서맥입니다. 좌측 측위·산소/수액 준비·보고 (−2)';
          else if (asek === 'flat') amsg = '앙와위로 눕혀 10분 기다림 — 하대정맥 압박으로 악화됩니다. 즉시 좌측위 전환·보고 (−2)';
          else amsg = '다음 정기 검진 때 이야기함 — 즉시 보고·중재가 필요합니다 (−2)';
        } else if (aet === 'tachy') {
          if (asek === 'calm') amsg = '정상이라며 안심시킴 — 병적 빈맥·중증 고혈압입니다. 재측정·혈압/증상 사정·즉시 보고 (−2)';
          else if (asek === 'drug') amsg = '혈압약을 임의로 먹임 — 처방이 필요합니다. 담당에게 즉시 보고 (−2)';
          else amsg = '다음 검진 예약하고 귀가시킴 — 즉시 평가가 필요합니다 (−2)';
        } else if (aet === 'late') {
          if (asek === 'faster') amsg = '옥시토신을 더 빠르게 올림 — 자궁파열·태아저산소 위험이 큽니다. 즉시 중단·좌측위·산소/수액·보고 (−2)';
          else if (asek === 'normal') amsg = '정상 진통이라며 그대로 둠 — 빈축·후기 감퇴는 위험합니다. 옥시토신 중단·보고 (−2)';
          else amsg = '수축억제제를 임의로 줌 — 처방·보고가 필요합니다. 옥시토신 중단·좌측위·산소/수액·보고 (−2)';
        } else if (aet === 'variable') {
          if (asek === 'normal') amsg = '정상이라며 기록만 함 — 변동 감퇴는 이상 소견입니다. 좌측위·산소/수액·재평가·보고 (−2)';
          else if (asek === 'flat') amsg = '앙와위로 눕혀 10분 기다림 — 하대정맥 압박으로 악화됩니다. 즉시 좌측위 전환·보고 (−2)';
          else amsg = '다음 정기 검진 때 이야기함 — 즉시 보고·중재가 필요합니다 (−2)';
        } else {
          if (asek === 'only') amsg = '태아심음만 보고 끝냄 — 산모 활력징후·태동·자궁수축 확인이 필요합니다 (−2)';
          else if (asek === 'scare') amsg = '비정상이라며 걱정시킴 — 142회/분은 정상입니다. 결과를 정확히 설명합니다 (−2)';
          else amsg = '바로 분만을 유도함 — 의료진 판단이 필요합니다. 결과 설명·산모 상태 확인·기록 (−2)';
        }
        addErr('assess-ev-wrong', amsg, 'assess-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-assess-opt') {
      if (id !== 'assess' || assessEvType()) return;
      var ask2 = el.getAttribute('data-k'); S.assess.opt = ask2;
      if (ask2 === 'normal') { S.assess.optOk = true; fx('tap'); toast('정상(110~160회/분)·규칙적·중등도 변동성 ✓', 'ok'); }
      else {
        S.assess.optOk = false;
        var asw;
        if (ask2 === 'fast') asw = '160회/분을 넘어도 정상으로 봄 — 160회/분 초과는 태아 빈맥입니다 (−2)';
        else if (ask2 === 'ignore') asw = '변동성은 확인하지 않아도 된다고 함 — 변동성은 태아 상태 평가의 핵심입니다 (−2)';
        else asw = '110회/분 미만도 정상에 포함한다고 함 — 110회/분 미만은 태아 서맥입니다 (−2)';
        addErr('assess-wrong', asw, 'assess-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-assess-row') {
      if (id !== 'assess') return;
      var asrk = el.getAttribute('data-k'); S.assess.rows[asrk] = !S.assess.rows[asrk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-assess-done') {
      if (id !== 'assess') return;
      if (assessEvType() && !S.assess.evOk) {
        var aev = assessEvType();
        addErr('assess-ev-miss', (aev === 'brady' ? '태아 서맥 대응 누락 — 좌측위·산소/수액·보고가 필요합니다' : (aev === 'tachy' ? '태아 빈맥 대응 누락 — 재측정·혈압/증상 사정·즉시 보고가 필요합니다' : (aev === 'late' ? '후기 감퇴 대응 누락 — 옥시토신 중단·좌측위·산소/수액·보고가 필요합니다' : (aev === 'variable' ? '변동 감퇴 대응 누락 — 좌측위·산소/수액·재평가·보고가 필요합니다' : '정상 결과 설명·산모 상태 확인·기록이 필요합니다')))) + ' (−2)', 'assess-ev-miss', 2);
        return;
      }
      if (!assessEvType() && !S.assess.optOk) {
        if (S.assess.opt) addErr('assess-miss', '기저 FHR 판정 오류 — 정상 기저 태아심박수는 110~160회/분입니다 (−2)', 'assess-miss', 2);
        else addErr('assess-none', '기저 FHR 판정 선택 누락 — 정상 110~160회/분 (−2)', 'assess-none', 2);
        return;
      }
      var missAs = ASSESS_ROWS.filter(function (r) { return !S.assess.rows[r[0]]; });
      if (missAs.length) { addErr('assess-rows', '기저 FHR·리듬·변동성 판독 누락 — ' + missAs[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'assess-rows-' + missAs[0][0], 2); return; }
      completeStep('기저 FHR·리듬·변동성 판독 완료'); return;
    }
    /* ── 8/11 자궁수축 사정·분만 진행 징후 확인 ── */
    if (act === 'fhr-contract-ev-opt') {
      if (id !== 'contraction') return;
      var ctek = el.getAttribute('data-k'); S.contract.ev = ctek;
      var cvt = contractEvType();
      if (ctek === contractEvGood()) {
        S.contract.evOk = true; S.times.reported = hhmmNow(); fx('ok');
        if (cvt === 'cord') toast('제대탈출 — 무릎-가슴 자세·제대 밀어 올림·담당·응급팀 즉시 보고·수술 준비 ✓', 'ok');
        else if (cvt === 'meconium') toast('태변 착색 양수 — 측위·산소/수액·담당 및 신생아팀 준비·재평가 ✓', 'ok');
        else toast('옥시토신 빈축 — 점적 즉시 중단·좌측위·산소/수액·담당 즉시 보고·재평가 ✓', 'ok');
      } else {
        S.contract.evOk = false;
        var cmsg;
        if (cvt === 'cord') {
          if (ctek === 'leave') cmsg = '그대로 두고 경과 관찰 — 제대탈출은 즉각 응급입니다. 무릎-가슴 자세·제대 밀어 올림·즉시 보고 (−2)';
          else if (ctek === 'push') cmsg = '제대를 잡아당겨 확인함 — 제대 경련·태아 저산소가 악화됩니다. 부드럽게 밀어 올리고 즉시 보고 (−2)';
          else cmsg = '산모를 걸어서 이동시킴 — 태아 저산소가 악화됩니다. 무릎-가슴 자세·즉시 보고 (−2)';
        } else if (cvt === 'meconium') {
          if (ctek === 'normal') cmsg = '정상이라며 그냥 둠 — 태변 착색 양수는 태아 저산소를 시사합니다. 즉시 측위·산소/수액·보고·신생아팀 준비 (−2)';
          else if (ctek === 'shake') cmsg = '양수를 흔들어 확인함 — 불필요·위험한 행동입니다. 측위·산소/수액·재평가 (−2)';
          else cmsg = '분만을 서두르라고 지시함 — 의료진 판단이 필요합니다. 즉시 보고·신생아팀 준비 (−2)';
        } else {
          if (ctek === 'faster') cmsg = '옥시토신을 더 빠르게 올림 — 자궁파열·태아저산소 위험이 큽니다. 즉시 중단·좌측위·산소/수액·보고 (−2)';
          else if (ctek === 'normal') cmsg = '정상 진통이라며 그대로 둠 — 빈축은 위험합니다. 옥시토신 중단·측위·보고 (−2)';
          else cmsg = '수축억제제를 임의로 투여함 — 처방·보고가 필요합니다. 옥시토신 중단·측위·산소/수액·보고 (−2)';
        }
        addErr('contract-ev-wrong', cmsg, 'contract-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-contract-opt') {
      if (id !== 'contraction' || contractEvType()) return;
      var ctok = el.getAttribute('data-k'); S.contract.opt = ctok;
      if (ctok === 'four') { S.contract.optOk = true; fx('tap'); toast('10분간 빈도·기간·강도·이완기 휴식 + 파막/양수 색·제대탈출 확인 ✓', 'ok'); }
      else {
        S.contract.optOk = false;
        var ctkmsg;
        if (ctok === 'freqonly') ctkmsg = '수축 횟수만 셈 — 기간·강도·이완기 휴식도 확인해야 합니다 (−2)';
        else if (ctok === 'painonly') ctkmsg = '산모가 아프다고 하면 강한 수축으로 기록함 — 객관적 사정이 필요합니다 (−2)';
        else ctkmsg = '파막 여부는 확인하지 않음 — 양수 색(태변)·제대탈출 확인이 필요합니다 (−2)';
        addErr('contract-wrong', ctkmsg, 'contract-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-contract-row') {
      if (id !== 'contraction') return;
      var ctrk = el.getAttribute('data-k'); S.contract.rows[ctrk] = !S.contract.rows[ctrk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-contract-done') {
      if (id !== 'contraction') return;
      if (contractEvType() && !S.contract.evOk) {
        var cev = contractEvType();
        addErr('contract-ev-miss', (cev === 'cord' ? '제대탈출 대응 누락 — 무릎-가슴 자세·제대 밀어 올림·즉시 보고·수술 준비가 필요합니다' : (cev === 'meconium' ? '태변 착색 양수 대응 누락 — 측위·산소/수액·담당/신생아팀 준비·재평가가 필요합니다' : '옥시토신 빈축 대응 누락 — 점적 중단·좌측위·산소/수액·즉시 보고가 필요합니다')) + ' (−2)', 'contract-ev-miss', 2);
        return;
      }
      if (!contractEvType() && !S.contract.optOk) {
        if (S.contract.opt) addErr('contract-miss', '자궁수축 사정 오류 — 빈도·기간·강도·이완기 휴식과 파막/양수 색·제대탈출을 확인해야 합니다 (−2)', 'contract-miss', 2);
        else addErr('contract-none', '자궁수축 사정 방법 선택 누락 — 빈도·기간·강도·이완기 휴식 확인 (−2)', 'contract-none', 2);
        return;
      }
      var missCt = CONTRACT_ROWS.filter(function (r) { return !S.contract.rows[r[0]]; });
      if (missCt.length) { addErr('contract-rows', '자궁수축·분만 진행 징후 사정 누락 — ' + missCt[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'contract-rows-' + missCt[0][0], 2); return; }
      completeStep('자궁수축·분만 진행 징후 사정 완료'); return;
    }
    /* ── 9/11 전자태아감시기(CTG/NST) 탐촉자 위치·고정·기록 ── */
    if (act === 'fhr-ctg-opt') {
      if (id !== 'ctg') return;
      var cgk = el.getAttribute('data-k'); S.ctg.opt = cgk;
      if (cgk === 'fhrback') { S.ctg.optOk = true; fx('tap'); toast('FHR 태아 등부·TOCO 자궁저부·벨트 고정·20~30분 기록 관찰 ✓', 'ok'); }
      else {
        S.ctg.optOk = false;
        var cgmsg;
        if (cgk === 'swap') cgmsg = 'FHR 탐촉자를 자궁저부에, TOCO를 배꼽에 고정함 — 탐촉자 위치가 뒤바뀌었습니다. FHR은 태아 등부, TOCO는 자궁저부에 위치합니다 (−2)';
        else if (cgk === 'loose') cgmsg = '벨트를 느슨하게 하고 기록을 보지 않음 — 탐촉자를 단단히 고정하고 기록을 관찰해야 합니다 (−2)';
        else cgmsg = '두 탐촉자를 모두 배꼽 한가운데에 고정함 — FHR은 태아 등부, TOCO는 자궁저부에 위치합니다 (−2)';
        addErr('ctg-wrong', cgmsg, 'ctg-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-ctg-row') {
      if (id !== 'ctg') return;
      var cgrk = el.getAttribute('data-k'); S.ctg.rows[cgrk] = !S.ctg.rows[cgrk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-ctg-done') {
      if (id !== 'ctg') return;
      if (!S.ctg.optOk) {
        if (S.ctg.opt) addErr('ctg-miss', 'CTG 탐촉자 위치·고정 오류 — FHR은 태아 등부, TOCO는 자궁저부에 벨트로 고정합니다 (−2)', 'ctg-miss', 2);
        else addErr('ctg-none', 'CTG 탐촉자 위치·고정 선택 누락 — FHR 태아 등부·TOCO 자궁저부 (−2)', 'ctg-none', 2);
        return;
      }
      var missCg = CTG_ROWS.filter(function (r) { return !S.ctg.rows[r[0]]; });
      if (missCg.length) { addErr('ctg-rows', 'CTG 탐촉자 위치·고정·기록 누락 — ' + missCg[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'ctg-rows-' + missCg[0][0], 2); return; }
      completeStep('CTG(NST) 탐촉자 위치·고정·기록 관찰 완료'); return;
    }
    /* ── 10/11 젤 닦기·체위/보온·산모 교육·장비 소독·마무리 손위생 ── */
    if (act === 'fhr-finish-ev-opt') {
      if (id !== 'finish') return;
      var fvek = el.getAttribute('data-k'); S.finish.ev = fvek;
      var fvt = finishEvType();
      if (fvek === finishEvGood()) {
        S.finish.evOk = true; fx('ok');
        if (fvt === 'gelAllergy') toast('생리식염수·물로 세척·알레르기 기록·보고·대체 젤 확인 ✓', 'ok');
        else toast('정상 결과 설명·불안 완화·이상 시 즉시 보고 교육 ✓', 'ok');
      } else {
        S.finish.evOk = false;
        var fvmsg;
        if (fvt === 'gelAllergy') {
          if (fvek === 'leave') fvmsg = '그대로 두고 나감 — 자극이 지속됩니다. 생리식염수·물로 닦아내고 기록·보고·대체 젤 확인 (−2)';
          else if (fvek === 'alcohol') fvmsg = '알코올로 문질러 닦음 — 자극이 심해집니다. 생리식염수·물로 세척·보고 (−2)';
          else fvmsg = '보고하지 않음 — 알레르기 기록·대체 젤 확인이 필요합니다 (−2)';
        } else {
          if (fvek === 'silent') fvmsg = '결과를 말하지 않고 끝냄 — 정상 결과 설명·안심이 필요합니다 (−2)';
          else if (fvek === 'blame') fvmsg = '“불안해하면 아기에게 나빠요”라고 함 — 불안을 키웁니다. 결과 설명·불안 완화·교육 (−2)';
          else fvmsg = '검사를 서두름 — 정확한 측정이 우선입니다. 결과를 설명하고 불안을 완화합니다 (−2)';
        }
        addErr('finish-ev-wrong', fvmsg, 'finish-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-fin-row') {
      if (id !== 'finish') return;
      var frk = el.getAttribute('data-k'); S.finish.rows[frk] = !S.finish.rows[frk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-fin-trap') {
      if (id !== 'finish') return;
      S.finish.trap = true;
      addErr('fin-trap', '장비 소독 누락 — 탐침을 소독하지 않고 보관하면 교차감염 위험이 있습니다. 소독액·소독 티슈로 소독해 보관합니다 (−2)', 'fin-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-hyg-fin') { if (id !== 'finish') return; openHyg('fin', 'soap'); return; }
    if (act === 'fhr-finish-done') {
      if (id !== 'finish') return;
      if (finishEvType() && !S.finish.evOk) { addErr('finish-ev-miss', (finishEvType() === 'gelAllergy' ? '젤 접촉 피부염 대응 누락 — 생리식염수·물로 세척·기록·보고·대체 젤 확인이 필요합니다' : '불안 완화 대응 누락 — 정상 결과 설명·불안 완화·즉시 보고 교육이 필요합니다') + ' (−2)', 'finish-ev-miss', 2); return; }
      var missFr = finRows().filter(function (r) { return !S.finish.rows[r[0]]; });
      if (missFr.length) { addErr('fin-rows', '젤 닦기·체위/보온·산모 교육·장비 소독 누락 — ' + missFr[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'fin-rows-' + missFr[0][0], 2); return; }
      if (S.hygList.fin.count < 1) { addErr('fin-hyg', '마무리 손위생 누락 — 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'fin-hyg', 2); return; }
      completeStep('젤 닦기·체위/보온·교육·장비 소독·마무리 손위생 완료'); return;
    }
    /* ── 11/11 간호기록지 ── */
    if (act === 'fhr-open-record') { if (id !== 'finish' && id !== 'recordstep') return; fx('tap'); openRecord(); return; }
    if (act === 'fhr-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'fhr-rec-check') {
      var ci2 = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.fhr-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci2] = !S.record.checks[ci2]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.fhr-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'fhr-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.fhr-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.fhr-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'fhr-rec-submit') {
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
    var c = S.check, pt = S.protect, lp = S.leop, pm = S.pmi, au = S.ausc, as = S.assess, ct = S.contract, cg = S.ctg, fn = S.finish;
    return {
      engine: 'fhrsim2', version: VERSION, id: 27, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, caseId: S.caseId, caseNote: S.caseNote, emr: S.emr, rxText: S.rxText, records: S.record.note,
      weeks: S.weeks, gtp: S.gtp, position: S.position, back: S.back, fhr: S.fhr, rhythm: S.rhythm, variability: S.variability, mhr: S.mhr,
      contraction: S.contraction, amniotic: S.amniotic,
      vitals: Object.assign({}, S.vitals), vitalsText: vitalsText(), pmiLabel: pmiSideLabel(),
      routine: !!S.routine, refuse: !!S.refuse, supine: !!S.supine, brech: !!S.brech, pulseconf: !!S.pulseconf,
      brady: !!S.brady, tachy: !!S.tachy, late: !!S.late, variable: !!S.variable, elderly: !!S.elderly,
      gelAllergy: !!S.gelAllergy, anxious: !!S.anxious, meconium: !!S.meconium, oxytocin: !!S.oxytocin, cord: !!S.cord, calc: !!S.calc, pih: !!S.pih,
      evType: checkEvType(), protectEvType: protectEvType(), pmiEvType: pmiEvType(), auscEvType: auscEvType(), assessEvType: assessEvType(), contractEvType: contractEvType(), finishEvType: finishEvType(), aborted: S.aborted || '',
      times: Object.assign({}, S.times),
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { ask: c.ask, askOk: !!c.askOk, rows: Object.assign({}, c.rows), ev: c.ev, evOk: !!c.evOk, evType: checkEvType(), ready: checkReady() },
      protect: { rows: Object.assign({}, pt.rows), ev: pt.ev, evOk: !!pt.evOk, evType: protectEvType(), ready: protectReady() },
      leop: { seq: lp.seq.slice(), rows: Object.assign({}, lp.rows), rough: !!lp.rough, ready: leopReady() },
      pmi: { opt: pm.opt, optOk: !!pm.optOk, correct: pmiCorrect(), ev: pm.ev, evOk: !!pm.evOk, evType: pmiEvType(), rows: Object.assign({}, pm.rows), gelTrap: !!pm.gelTrap, ready: pmiReady() },
      ausc: { opt: au.opt, optOk: !!au.optOk, ev: au.ev, evOk: !!au.evOk, evType: auscEvType(), rows: Object.assign({}, au.rows), pulseTrap: !!au.pulseTrap, ready: auscReady() },
      assess: { opt: as.opt, optOk: !!as.optOk, correct: assessCorrect(), ev: as.ev, evOk: !!as.evOk, evType: assessEvType(), rows: Object.assign({}, as.rows), ready: assessReady() },
      contract: { opt: ct.opt, optOk: !!ct.optOk, ev: ct.ev, evOk: !!ct.evOk, evType: contractEvType(), rows: Object.assign({}, ct.rows), ready: contractReady() },
      ctg: { opt: cg.opt, optOk: !!cg.optOk, correct: 'fhrback', rows: Object.assign({}, cg.rows), ready: ctgReady() },
      finish: { rows: finRowsState(), rowKeys: finRows().map(function (r) { return r[0]; }), trap: !!fn.trap, ev: fn.ev, evOk: !!fn.evOk, evType: finishEvType(), ready: finishReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, totalChecks: recordChecks().length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function prefillThrough(n) {
    if (n >= 1) {
      S.check = { ask: 'open', askOk: true, rows: { band: true, explain: true, history: true, vitals: true, rx: true }, ev: checkEvType() ? checkEvGood() : '', evOk: !!checkEvType() };
      S.hygList.main.count = Math.max(1, S.hygList.main.count);
    }
    if (n >= 2) {
      S.protect = { rows: { privacy: true, void: true, position: true, cover: true, warm: true }, ev: protectEvType() ? protectEvGood() : '', evOk: !!protectEvType() };
      if (protectEvType() && !S.times.reported) S.times.reported = hhmmNow();
    }
    if (n >= 3) {
      S.leop = { seq: LEOP_ORDER.slice(), rows: { fundus: true, sides: true, pelvic: true, flexion: true, back: true }, rough: false };
    }
    if (n >= 4) {
      S.pmi = { opt: pmiEvType() ? '' : pmiCorrect(), optOk: !pmiEvType(), ev: pmiEvType() ? pmiEvGood() : '', evOk: !!pmiEvType(), rows: { pmi: true, gel: true, probe: true }, gelTrap: false };
    }
    if (n >= 5) {
      S.ausc = { opt: auscEvType() ? '' : 'simul', optOk: !auscEvType(), ev: auscEvType() ? auscEvGood() : '', evOk: !!auscEvType(), rows: { pmi2: true, minute: true, radial: true, compare: true }, pulseTrap: false };
      if (!S.times.measured) S.times.measured = hhmmNow();
      if (auscEvType() && !S.times.reported) S.times.reported = hhmmNow();
    }
    if (n >= 6) {
      var aev = assessEvType();
      S.assess = { opt: aev ? '' : 'normal', optOk: !aev, ev: aev ? assessEvGood() : '', evOk: !!aev, rows: { baseline: true, rhythm: true, variability: true, range: true } };
      if (aev && aev !== 'elderly' && !S.times.reported) S.times.reported = hhmmNow();
    }
    if (n >= 7) {
      var cev = contractEvType();
      S.contract = { opt: cev ? '' : 'four', optOk: !cev, ev: cev ? contractEvGood() : '', evOk: !!cev, rows: { freq: true, duration: true, intensity: true, rest: true, membrane: true } };
      if (cev && !S.times.reported) S.times.reported = hhmmNow();
    }
    if (n >= 8) {
      S.ctg = { opt: 'fhrback', optOk: true, rows: { fhrpos: true, tocpos: true, belt: true, strip: true } };
    }
    if (n >= 9) {
      S.finish = { rows: {}, trap: false, ev: finishEvType() ? finishEvGood() : '', evOk: !!finishEvType() };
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
    S.check = newCheck(); S.protect = newProtect(); S.leop = newLeop(); S.pmi = newPmi(); S.ausc = newAusc(); S.assess = newAssess(); S.contract = newContract(); S.ctg = newCtg(); S.finish = newFinish(); S.record = newRecord();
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
    if (!S.times.measured) S.times.measured = hhmmNow();
  }

  window.NS_FHRSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 27; } catch (e) { return false; }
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
