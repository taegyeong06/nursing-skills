/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.59.0 — 27번 분만·태아심음 청진 「2D 벡터 황금 엔진」(NS_FHRSIM) — 직접 조작형 전면 개편
   ─ 01~26번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 도플러 태아심음계·초음파 젤·핀아르드 청진기(탯줄청진기)·전자태아감시기(CTG) 탐촉자 2개(FHR·TOCO)·변환기 벨트·시계/타이머·산모 수건·담요·청결 장갑·알코올 솜/소독 티슈·손소독제·간호기록지·산모 활력징후 측정기구 + 함정: 차가운/유성 윤활제·미소독 탐촉자·성인용 청진기 단독 의존, −2)
      → 2) 손위생(물과 비누 6단계 문지름) · 개방형/폐쇄형 질문 핫스팟 · 입원팔찌→처방 대조 드래그 · 설명·임신 주수/산과력·GTPAL·파막/출혈/태동·진통·산모 V/S·처방 확인 핫스팟 (폐쇄형 −2 · 검사 거부·불안 분기: 설명·프라이버시·동의)
      → 3) 체위 각도 슬라이더(좌측 경사 15° 측와위~반좌위 45°, 앙와위 저혈압 분기) · 방광 비우기 안내 핫스팟 · 커튼·스크린→침대 드래그 · 담요→산모 드래그 · 손 비벼 따뜻하게 핫스팟
      → 4) 레오폴드 4단계 촉진 — 순서대로(자궁저부→등·사지→선진부→태위·굴곡) 아이템을 복부 촉진 구역에 끌어다 놓고 구역 안을 문지름 · 거친 촉진 함정(−2) · 촉진 소견(태위·태향·아두 하강) 확인
      → 5) 태아 등 쪽(PMI) 핫스팟(두정위 배꼽 아래·둔위 배꼽 위) · 초음파 젤→도플러 탐침 드래그 · 도플러 탐침→태아 등 부위(4곳 중 정답) 드래그 · 탐침 수직 밀착 핫스팟 (젤 미도포 −2 · 탐침 위치 재확인 분기)
      → 6) 1분간 청진 홀드(1초) → 도플러 표시 → 태아심박수 슬라이더(60~200, ±2)로 맞추기 · 산모 요골맥박 촉진 핫스팟 · 모체 맥박과 비교 핫스팟 · 정상 110~160/빈맥/서맥 판별 핫스팩 · 산모 맥박 혼동 분기 · 서맥/빈맥 분기(좌측위·산소/수액·즉시 보고)
      → 7) 자궁수축 빈도 슬라이더(1~10회/10분) → 지속시간 슬라이더(10~90초) → 강도 핫스팟(경도·중등도·강함) → FHR 탐촉자→태아 등부 드래그 · TOCO 탐촉자→자궁저부 드래그 · 변환기 벨트 드래그 · 20~30분 기록 관찰 핫스팟 · 옥시토신 빈축/제대탈출 분기
      → 8) 혈압 커프·혈압계→산모 팔 드래그 · 체온·호흡수·SpO₂ 확인 핫스팟 · 양수 양상 핫스팟 4(투명·태변 착색·혈성·혼탁) · 질출혈 핫스팟 3 · 임신성 고혈압/태변 착색 양수 분기
      → 9) CTG 파형 판독 핫스팟 6(정상·기저 서맥·기저 빈맥·후기 감퇴·변동 감퇴·태아곤란증) · 비정상 패턴 대응 핫스팟(좌측위·산소·수액·즉시 보고) · 좌측 측위 전환 핫스팟 · 산소 마스크→얼굴 드래그 · 수액세트→팔 드래그 · 즉시 보고 핫스팟 · 정상 시 가속·변동성 확인 후 재평가·기록
      → 10) 알코올 솜→복부·탐침 드래그(젤 닦기) · 체위 정리·보온·산모 교육·탐촉자 소독 핫스팟(소독 없이 보관 −2) · 사용한 장갑·소모품→의료폐기물통 드래그(일반 쓰레기통 −2) · 젤 접촉 피부염/고령 산모/불안 완화 분기 · 마무리 손위생 6단계 문지름
      → 11) 간호기록지(주호소 c.c·임신 주수/태위·레오폴드 소견·FHR bpm/리듬/변동성·산모 맥박 비교·자궁수축 양상·CTG·양수/출혈·V/S·보고 여부·대상자 반응·scrollTop 보존) → 성적표(다시 연습하기·확인·나가기)
   ─ 모든 선택자 .fhr-root 하위 스코프 격리 · html[data-fhrsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  var VERSION = '2.59.0';
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var PROT_MIN = 0, PROT_MAX = 60, PROT_LO = 15, PROT_HI = 45;        /* 체위 각도(좌측 경사 15° ~ 반좌위 45°) */
  var FHR_MIN = 60, FHR_MAX = 200, FHR_TOL = 2;                        /* 도플러 태아심박수 슬라이더(회/분) */
  var FREQ_MIN = 1, FREQ_MAX = 10, FREQ_TOL = 1;                       /* 10분간 자궁수축 빈도(회) */
  var DUR_MIN = 10, DUR_MAX = 90, DUR_TOL = 5;                         /* 수축 지속시간(초) */
  var LISTEN_HOLD = 1.0;                                               /* 1분 청진 타이머(홀드) */
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'check', tag: '손위생·산모 확인·설명·임신력/증상 사정' },
    { id: 'protect', tag: '프라이버시·방광 비우기·측와위/반좌위 체위·보온' },
    { id: 'leopold', tag: '레오폴드 4단계 촉진·태위·태향·아두 하강' },
    { id: 'pmi', tag: '태아 등 쪽(PMI) 선정·젤 도포·도플러 탐침 위치' },
    { id: 'auscultate', tag: '태아심음 1분 측정·산모 맥박 비교·정상/빈맥/서맥 판별' },
    { id: 'contraction', tag: '자궁수축 강도·간격·지속시간·CTG 탐촉자 위치·고정' },
    { id: 'fluid', tag: '양막파수·질출혈·산모 활력징후 사정' },
    { id: 'abnormal', tag: '비정상 패턴(후기·변동성 감속·태아곤란증) 대응' },
    { id: 'finish', tag: '마무리 정리·교육·장비 소독·손위생 6단계' },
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
     rhythm=리듬 · variability=변동성 · contraction=자궁수축 양상 · cfreq/cdur/cint=수축 빈도(회/10분)·지속(초)·강도(mild/moderate/strong)
     amniotic=양수 양상 · vitals=산모 활력징후
     routine=탐침 위치 재확인 · refuse=검사 거부·불안 · supine=앙와위 저혈압 · brech=둔위 · pulseconf=산모 맥박 혼동
     brady=태아 서맥 · tachy=태아 빈맥 · late=후기 감퇴 · variable=변동 감퇴 · elderly=고령 산모 정상 결과 설명
     gelAllergy=젤 접촉 피부염 · anxious=불안 완화 · meconium=태변 착색 양수 · oxytocin=옥시토신 빈축 · cord=제대탈출 */
  var CASE_MAP = {
    'fhr-term-routine':     { weeks: 38, gtp: 'G2 P1 (T1 A0 L1)', position: '두정위', back: '좌측 복부', fhr: 140, rhythm: '규칙적', variability: '중등도 10회/분', mhr: 74, contraction: '10분에 2~3회 · 30~40초 · 경도 · 이완기 충분', cfreq: 2, cdur: 35, cint: 'mild', amniotic: '투명', vitals: { sbp: 120, dbp: 76, hr: 74, rr: 18, bt: 36.7, spo2: 98 }, routine: true, note: '임신 38주·정기 태아심음 청진(두정위) — 탐침을 배꼽 아래에서 옮기니 소리가 잘 안 들림: 레오폴드 촉진으로 태아 등부를 다시 확인해 그 부위에 탐침을 댄다' },
    'fhr-bradycardia':      { weeks: 39, gtp: 'G1 P0', position: '두정위', back: '좌측 복부', fhr: 96, rhythm: '규칙적', variability: '감소', mhr: 72, contraction: '10분에 4~5회 · 50초 · 강도 증가', cfreq: 4, cdur: 50, cint: 'strong', amniotic: '투명', vitals: { sbp: 116, dbp: 70, hr: 72, rr: 20, bt: 36.8, spo2: 98 }, brady: true, supine: true, note: '분만 전 태아심박 96회/분 지속·자궁수축 증가 — 좌측 측위 전환·산소·수액 준비·자궁수축/출혈 확인·즉시 보고. 앙와위 시 어지럼·혈압 저하(앙와위 저혈압) 시 즉시 좌측위로 전환' },
    'fhr-pih-tachy':        { weeks: 35, gtp: 'G1 P0', position: '두정위', back: '우측 복부', fhr: 172, rhythm: '규칙적', variability: '중등도', mhr: 104, contraction: '10분에 2회 · 30초 · 경도', cfreq: 2, cdur: 30, cint: 'mild', amniotic: '투명', vitals: { sbp: 162, dbp: 104, hr: 104, rr: 20, bt: 36.8, spo2: 98 }, tachy: true, pih: true, note: '임신 35주·임신성 고혈압 — 태아심박 172회/분, 산모 혈압 162/104: 즉시 재측정, 혈압·두통·시야·상복부 통증 사정, 담당 즉시 보고' },
    'fhr-ctg-contractions': { weeks: 40, gtp: 'G2 P1 (T1 A0 L1)', position: '두정위', back: '좌측 복부', fhr: 128, rhythm: '규칙적', variability: '중등도', mhr: 80, contraction: '10분에 6~7회 · 60초 · 강한 수축 · 이완기 짧음', cfreq: 6, cdur: 60, cint: 'strong', amniotic: '투명', vitals: { sbp: 124, dbp: 76, hr: 80, rr: 20, bt: 36.8, spo2: 98 }, late: true, oxytocin: true, note: '옥시토신 점적 중 10분에 6~7회 강한 수축과 함께 태아심음 저하(후기 감퇴) — 옥시토신 즉시 중단·좌측 측위·산소·수액·즉시 보고' },
    'fhr-pregnant-teen':    { weeks: 30, gtp: 'G1 P0', position: '둔위', back: '우측 복부', fhr: 144, rhythm: '규칙적', variability: '중등도 10회/분', mhr: 72, contraction: '10분에 1~2회 · 20~30초 · 경도', cfreq: 1, cdur: 25, cint: 'mild', amniotic: '투명', vitals: { sbp: 114, dbp: 70, hr: 72, rr: 18, bt: 36.6, spo2: 99 }, brech: true, anxious: true, note: '청소년 산모·임신 30주·둔위 — 태아 등이 배꼽 위 우측에서 촉지됨: 정상 결과를 설명하고 불안을 완화하며 이상 시 즉시 알리도록 교육' },
    'fhr-elderly-mother':   { weeks: 36, gtp: 'G2 P1 (T1 A0 L1)', position: '두정위', back: '좌측 복부', fhr: 142, rhythm: '규칙적', variability: '중등도 10회/분', mhr: 76, contraction: '10분에 1~2회 · 25초 · 경도', cfreq: 1, cdur: 25, cint: 'mild', amniotic: '투명', vitals: { sbp: 126, dbp: 76, hr: 76, rr: 18, bt: 36.8, spo2: 98 }, elderly: true, note: '고령 산모·임신 36주·임신성 당뇨 병력 — 142회/분, 변동성 10회/분 정상: 결과 설명 후 산모 활력징후·태동·자궁수축 확인·기록' },
    'fhr-gel-allergy':      { weeks: 37, gtp: 'G1 P0', position: '두정위', back: '우측 복부', fhr: 148, rhythm: '규칙적', variability: '중등도 10회/분', mhr: 78, contraction: '10분에 1~2회 · 20초 · 경도', cfreq: 1, cdur: 20, cint: 'mild', amniotic: '투명', vitals: { sbp: 118, dbp: 74, hr: 78, rr: 18, bt: 36.7, spo2: 98 }, gelAllergy: true, note: '태아심음 검사·초음파 젤 접촉 피부염 — 검사 후 생리식염수·물로 닦아내고 알레르기 기록·보고, 대체 젤 담당 확인' },
    'fhr-anxious-refuse':   { weeks: 36, gtp: 'G1 P0', position: '두정위', back: '좌측 복부', fhr: 146, rhythm: '규칙적', variability: '중등도 10회/분', mhr: 76, contraction: '10분에 1회 · 20초 · 경도', cfreq: 1, cdur: 20, cint: 'mild', amniotic: '투명', vitals: { sbp: 116, dbp: 72, hr: 76, rr: 18, bt: 36.6, spo2: 98 }, refuse: true, note: '산전 검사·불안으로 검사 거부 — 검사 목적과 통증 없음을 설명하고 프라이버시를 지키며 동의를 얻어 시행' },
    'fhr-baseline-calc':    { weeks: 37, gtp: 'G2 P1 (T1 A0 L1)', position: '두정위', back: '좌측 복부', fhr: 105, rhythm: '규칙적', variability: '감소', mhr: 74, contraction: '10분에 2회 · 30초 · 경도', cfreq: 2, cdur: 30, cint: 'mild', amniotic: '투명', vitals: { sbp: 120, dbp: 76, hr: 74, rr: 18, bt: 36.7, spo2: 98 }, brady: true, calc: true, note: '임신 37주·태아심박 105회/분 — 정상 하한 110회/분 미만(서맥): 재측정, 산모 측위·활력징후·자궁수축 확인, 보고' },
    'fhr-aminotic-meconium':{ weeks: 39, gtp: 'G1 P0', position: '두정위', back: '좌측 복부', fhr: 100, rhythm: '규칙적', variability: '감소', mhr: 80, contraction: '10분에 4~5회 · 45초 · 중등도', cfreq: 4, cdur: 45, cint: 'moderate', amniotic: '태변 착색(녹색·끈적)', vitals: { sbp: 124, dbp: 78, hr: 80, rr: 20, bt: 37.0, spo2: 97 }, brady: true, meconium: true, note: '분만 중 양수 태변 착색(녹색·끈적)·태아심박 100회/분 — 즉시 측위·산소·수액·담당 및 신생아팀 준비·재평가' }
  };
  var PRACTICE_CASE = { weeks: 38, gtp: 'G2 P1 (T1 A0 L1)', position: '두정위', back: '좌측 복부', fhr: 142, rhythm: '규칙적', variability: '중등도 10회/분', mhr: 78, contraction: '10분에 2~3회 · 30~40초 · 경도 · 이완기 충분', cfreq: 2, cdur: 35, cint: 'mild', amniotic: '투명', vitals: { sbp: 120, dbp: 76, hr: 78, rr: 18, bt: 36.7, spo2: 98 }, note: '연습 — 산부인과 31세 여성 김OO 님, 임신 38주, 정기 태아심음 측정 처방 · 두정위 · 태아 등 좌측 복부' };
  var DESCENT_TXT = '골반 입구(−2)';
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
  var CHECK_HOTS = [
    ['explain', '목적·절차 설명', '수신호 약속 · 통증 없음 설명', '📢'],
    ['history', '임신력·증상 사정', 'GTPAL·파막/출혈/태동·진통', '📋'],
    ['vitals', '활력징후·자각증상', '혈압·맥박·호흡·체온·두통', '🩺'],
    ['rx', '처방·태위 확인', '태아심음 청진 처방 확인', '📑']
  ];
  /* 검사 거부·불안 — STEP 2 분기 (설명·프라이버시·동의) */
  var REFUSE_OPTS = [
    ['consent', '검사 목적과 통증이 없음을 설명하고 프라이버시를 지키며 동의를 얻어 시행한다', '정답 — 설명·프라이버시·동의'],
    ['force', '강제로 탐침을 댄다', '함정 −2 (거부·불안 심화)'],
    ['noexplain', '설명 없이 진행한다', '함정 −2 (동의 없음)'],
    ['cancel', '검사를 취소하고 나간다', '함정 −2 (대안 설명 필요)']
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
    ['fundus', '1단계 자궁저부', '양손으로 자궁저부를 촉진해 머리/둔부(태위)를 확인'],
    ['sides', '2단계 등·사지', '복부 양측을 촉진해 단단한 등·부드러운 사지의 위치를 확인'],
    ['pelvic', '3단계 선진부', '치골 상부(골반 입구)를 촉진해 선진부와 진입 정도를 확인'],
    ['flexion', '4단계 태위·굴곡', '태위·굴곡과 아두 하강을 확인해 머리가 가슴 쪽으로 잘 굴곡되었는지 확인']
  ];
  var PMI_OPTS = [
    ['backbelow', '배꼽 아래(PMI)', '두정위 — 배꼽 아래 태아 등 쪽', '⬇'],
    ['backabove', '배꼽 위(PMI)', '둔위 — 배꼽 위 태아 등 쪽', '⬆'],
    ['mid', '배꼽 정중앙', '함정 −2 (태아 등 쪽이 아님)', '🚫'],
    ['opp', '반대쪽 복부', '함정 −2 (태아 등 쪽이 아님)', '🚫']
  ];
  /* 탐침 위치 재확인 — STEP 5 분기 (fhr-term-routine) */
  var ROUTINE_OPTS = [
    ['recheck', '레오폴드 촉진으로 태아 등부를 다시 확인해 그 부위에 탐침을 댄다', '정답 — 태아 등부 재확인 후 탐침 위치 조정'],
    ['above', '배꼽 위 아무 곳에 댄다', '함정 −2 (태아 등부를 찾아야 함)'],
    ['stop', '소리가 안 들리면 검사를 중단한다', '함정 −2 (부위를 다시 찾아야 함)'],
    ['shake', '배 위에서 탐침을 흔들어 소리를 찾는다', '함정 −2 (태아 상태·모체 불편 유발)']
  ];
  /* 기저 태아심박수 판별 — STEP 6 */
  var CLS_OPTS = [
    ['normal', '정상 110~160', '기저 태아심박 정상 범위', '✅'],
    ['tachy', '빈맥 >160', '160 초과 — 재측정·보고', '⬆'],
    ['brady', '서맥 <110', '110 미만 — 즉시 중재·보고', '⬇']
  ];
  /* 산모 맥박 혼동 — STEP 6 분기 (도플러 수치와 산모 요골맥박이 같음) */
  var PULSECONF_OPTS = [
    ['recheck', '태아 등부 위치를 재확인하고 도플러 심박음·파형을 들으며 산모 요골맥박과 다시 비교해 태아심음임을 확인한다', '정답 — 위치 재확인·요골맥박과 비교·태아심음 확인'],
    ['record', '기계 숫자를 그대로 태아심박수로 기록한다', '함정 −2 (모체 맥박 오기 위험)'],
    ['stop', '산모 맥박과 같으니 검사를 중단한다', '함정 −2 (태아심음 구별 필요)'],
    ['blind', '소리 크기만으로 판단한다', '함정 −2 (객관적 확인 필요)']
  ];
  /* 태아 서맥(<110회/분) — STEP 6 분기 */
  var BRADY_OPTS = [
    ['bradyok', '태아 서맥으로 판단하고 산모를 좌측 측위로 전환·산소·수액을 준비하며 자궁수축·출혈을 확인해 담당에게 즉시 보고한다', '정답 — 서맥 판단·좌측위·산소/수액 준비·자궁수축/출혈 확인·즉시 보고'],
    ['normal', '정상이라며 기록만 한다', '함정 −2 (110회/분 미만은 서맥)'],
    ['flat', '앙와위로 눕혀 10분 기다린다', '함정 −2 (하대정맥 압박으로 악화)'],
    ['later', '다음 정기 검진 때 이야기한다', '함정 −2 (즉시 보고 필요)']
  ];
  /* 태아 빈맥(>160회/분)+임신성 고혈압 — STEP 6 분기 */
  var TACHY_OPTS = [
    ['tachyok', '즉시 재측정하고 산모 혈압·두통·시야·상복부 통증을 사정하며 담당에게 즉시 보고한다', '정답 — 재측정·혈압/증상 사정·즉시 보고'],
    ['calm', '정상이라며 안심시킨다', '함정 −2 (병적 빈맥·중증 고혈압)'],
    ['drug', '혈압약을 임의로 먹인다', '함정 −2 (처방이 필요)'],
    ['home', '다음 검진 예약하고 귀가시킨다', '함정 −2 (즉시 평가 필요)']
  ];
  /* 자궁수축 강도 선택 — STEP 7 */
  var INT_OPTS = [
    ['mild', '경도', '약한 촉진·산모 불편 적음 · TOCO 30 이하', '🪶'],
    ['moderate', '중등도', '촉진 시 중등도 · TOCO 40~50', '✋'],
    ['strong', '강함', '단단한 촉진·이완기 짧음 · TOCO 60 이상', '✊']
  ];
  /* 옥시토신 과다·빈축 — STEP 7 분기 */
  var TACHYSTOLE_OPTS = [
    ['stopox', '옥시토신 점적을 즉시 중단하고 좌측 측위·산소·수액 후 담당에게 즉시 보고하며 자궁 이완과 태아심음을 재평가한다', '정답 — 옥시토신 중단·좌측위·산소/수액·즉시 보고·재평가'],
    ['faster', '옥시토신을 더 빠르게 올린다', '함정 −2 (자궁파열·태아저산소 위험)'],
    ['normal', '정상 진통이라며 그대로 둔다', '함정 −2 (빈축은 위험)'],
    ['drug', '수축억제제를 임의로 투여한다', '함정 −2 (처방·보고 필요)']
  ];
  /* 제대탈출 — STEP 7 분기 */
  var CORD_OPTS = [
    ['cordok', '즉시 산모를 무릎-가슴 자세(또는 머리 낮게 좌측위)로 하고 제대를 손으로 부드럽게 밀어 올리며 담당·응급팀에 즉시 보고·수술 준비를 돕는다', '정답 — 무릎-가슴 자세·제대 밀어 올림·즉시 보고·수술 준비'],
    ['leave', '그대로 두고 경과를 관찰한다', '함정 −2 (제대탈출은 즉각 응급)'],
    ['push', '제대를 잡아당겨 확인한다', '함정 −2 (제대 경련·태아 저산소 악화)'],
    ['walk', '산모를 걸어서 이동시킨다', '함정 −2 (태아 저산소 악화)']
  ];
  /* 양수 양상 — STEP 8 */
  var AMNIO_OPTS = [
    ['clear', '양수 투명', '맑고 냄새 없음 — 정상 양수', '💧'],
    ['meconium', '태변 착색', '녹색·끈적 — 태아 저산소 시사', '🟢'],
    ['bloody', '혈성 양수', '선홍·혈성 — 전치태반 등 의심', '🩸'],
    ['cloudy', '혼탁·악취', '융모양막염 의심', '🟡']
  ];
  /* 질출혈 — STEP 8 */
  var BLEED_OPTS = [
    ['none', '질출혈 없음', '출혈 없음 — 정상', '✅'],
    ['spotting', '소량 점상', '관찰 필요 — 보고', '🩸'],
    ['heavy', '다량 선홍색', '즉시 보고·수액 준비', '🚨']
  ];
  /* 임신성 고혈압·태아 빈맥 — STEP 8 분기 */
  var PIH_OPTS = [
    ['pihok', '즉시 재측정하고 산모 혈압·두통·시야·상복부 통증을 사정하며 담당에게 즉시 보고한다', '정답 — 재측정·혈압/증상 사정·즉시 보고'],
    ['calm', '정상이라며 안심시킨다', '함정 −2 (병적 빈맥·중증 고혈압)'],
    ['drug', '혈압약을 임의로 먹인다', '함정 −2 (처방이 필요)'],
    ['home', '다음 검진 예약하고 귀가시킨다', '함정 −2 (즉시 평가 필요)']
  ];
  /* 태변 착색 양수 — STEP 8 분기 */
  var MECONIUM_OPTS = [
    ['meconiumok', '즉시 산모 측위·산소·수액 후 담당 및 신생아팀을 준비하고 태아심음을 재평가한다', '정답 — 측위·산소/수액·담당/신생아팀 준비·재평가'],
    ['normal', '정상이라며 그냥 둔다', '함정 −2 (태아 저산소를 시사)'],
    ['shake', '양수를 흔들어 확인한다', '함정 −2 (불필요·위험한 행동)'],
    ['hurry', '분만을 서두르라고 지시한다', '함정 −2 (의료진 판단 필요)']
  ];
  /* 비정상 패턴 판독 — STEP 9 */
  var PATTERN_OPTS = [
    ['normal', '정상(NST)', '반응성 · 기저 110~160 · 중등도 변동 · 가속', '✅'],
    ['brady', '기저 서맥 <110', '지속적 서맥 — 즉시 중재·보고', '⬇'],
    ['tachy', '기저 빈맥 >160', '지속적 빈맥 — 재측정·보고', '⬆'],
    ['late', '후기 감퇴', '수축 뒤 지연적으로 감소', '📉'],
    ['variable', '변동 감퇴', '수축과 무관하게 급격히 감소', '📉'],
    ['distress', '태아곤란증', '지속 감소·변동 소실 — 산증 위험', '🚨']
  ];
  /* 비정상 패턴 대응 — STEP 9 분기 */
  var RESP_OPTS = [
    ['leftreport', '좌측 측위 전환·산소·수액·즉시 보고', '정답 — 좌측위·산소·수액·즉시 보고'],
    ['observe', '앙와위 유지·경과 관찰', '함정 −2 (하대정맥 압박·악화)'],
    ['oxygenonly', '산소만 주고 보고는 나중에', '함정 −2 (즉시 보고 필요)'],
    ['increase', '옥시토신 증량·수축 촉진', '함정 −2 (빈축·태아저산소 악화)']
  ];
  /* 젤 접촉 피부염 — STEP 10 분기 */
  var GELALLERGY_OPTS = [
    ['geltop', '검사를 마친 뒤 생리식염수·물로 닦아내고 알레르기를 기록·보고하며 대체 젤을 담당에게 확인한다', '정답 — 세척·기록·보고·대체 젤 확인'],
    ['leave', '그대로 두고 나간다', '함정 −2 (자극 지속)'],
    ['alcohol', '알코올로 문질러 닦는다', '함정 −2 (자극 심화)'],
    ['noreport', '보고하지 않는다', '함정 −2 (알레르기 기록·대체 젤 필요)']
  ];
  /* 고령 산모 정상 결과 — STEP 10 분기 */
  var ELDERLY_OPTS = [
    ['elderlyok', '결과를 산모에게 설명하고 산모 활력징후·태동·자궁수축을 확인해 기록한다', '정답 — 결과 설명·산모 V/S·태동·자궁수축 확인·기록'],
    ['only', '태아심음만 보고 끝낸다', '함정 −2 (모체 활력징후·태동 확인 필요)'],
    ['scare', '비정상이라며 걱정시킨다', '함정 −2 (142회/분은 정상)'],
    ['induce', '바로 분만을 유도한다', '함정 −2 (의료진 판단 필요)']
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
  var AMNIO_LABEL = { clear: '투명', meconium: '태변 착색(녹색·끈적)', bloody: '혈성', cloudy: '혼탁·악취' };
  var INT_LABEL = { mild: '경도', moderate: '중등도', strong: '강함' };

  /* ── v2.59.0 직접 조작형 좌표(POS) ──────────────────────────────────────
     화면 좌표는 모두 무대(990×605) 기준 0~1 비율. 카드(.fhr-icard)가 왼쪽 30%를 차지하므로
     모든 부유 요소(핫스팟·드래그 아이템)는 x ≥ 0.37에 둔다.
     핫스팟/아이템 박스는 가로 0.10·세로 0.164 비율이므로 중심 간격 ≥ 0.14(가로)·0.18(세로). */
  var POS = {
    /* 2/11 check — fhr_supplies */
    askOpen: { x: 0.42, y: 0.085 }, askClosed: { x: 0.56, y: 0.085 },
    ckExplain: { x: 0.70, y: 0.085 }, ckHistory: { x: 0.84, y: 0.085 },
    ckVitals: { x: 0.70, y: 0.30 }, ckRx: { x: 0.84, y: 0.30 },
    bandItem: { x: 0.42, y: 0.30 }, rxZone: { x: 0.832, y: 0.708, rx: 0.09, ry: 0.21 },   /* v2.59.0 — 우하단 실제 처방지 클립보드(74.2~92.2% × 49.8~91.8%) 위로 */
    evA: { x: 0.44, y: 0.64 }, evB: { x: 0.62, y: 0.64 }, evC: { x: 0.44, y: 0.86 }, evD: { x: 0.62, y: 0.86 },
    /* 3/11 protect — fhr_auscultate */
    voidHot: { x: 0.42, y: 0.085 }, warmHot: { x: 0.56, y: 0.085 },
    curtainItem: { x: 0.90, y: 0.30 }, curtainZone: { x: 0.62, y: 0.32, rx: 0.085, ry: 0.10 },
    blanketItem: { x: 0.90, y: 0.52 }, blanketZone: { x: 0.62, y: 0.58, rx: 0.08, ry: 0.10 },
    /* 4/11 leopold — fhr_leopold */
    leop1: { x: 0.42, y: 0.085 }, leop2: { x: 0.56, y: 0.085 }, leop3: { x: 0.70, y: 0.085 }, leop4: { x: 0.84, y: 0.085 },
    leopZone: { x: 0.66, y: 0.40, rx: 0.15, ry: 0.20 },
    leopRough: { x: 0.84, y: 0.30 }, leopFind: { x: 0.62, y: 0.68 },
    /* 5/11 pmi — fhr_auscultate */
    pmiBelow: { x: 0.42, y: 0.085 }, pmiAbove: { x: 0.56, y: 0.085 }, pmiMid: { x: 0.70, y: 0.085 }, pmiOpp: { x: 0.84, y: 0.085 },
    gelItem: { x: 0.90, y: 0.30 }, probeZone: { x: 0.52, y: 0.50, rx: 0.05, ry: 0.06 },
    probeItem: { x: 0.90, y: 0.50 },
    zoneLowL: { x: 0.42, y: 0.66, rx: 0.05, ry: 0.07 }, zoneLowR: { x: 0.54, y: 0.66, rx: 0.05, ry: 0.07 },
    zoneUpL: { x: 0.42, y: 0.47, rx: 0.05, ry: 0.07 }, zoneUpR: { x: 0.54, y: 0.47, rx: 0.05, ry: 0.07 },
    tightHot: { x: 0.70, y: 0.30 },
    /* 6/11 auscultate — fhr_auscultate */
    radialHot: { x: 0.42, y: 0.085 }, compareHot: { x: 0.56, y: 0.085 },
    clsNormal: { x: 0.70, y: 0.085 }, clsTachy: { x: 0.84, y: 0.085 }, clsBrady: { x: 0.70, y: 0.30 },
    /* 7/11 contraction — fhr_ctg */
    intMild: { x: 0.42, y: 0.085 }, intMod: { x: 0.56, y: 0.085 }, intStrong: { x: 0.70, y: 0.085 },
    fhrTransItem: { x: 0.90, y: 0.30 }, tocoTransItem: { x: 0.90, y: 0.50 }, beltItem: { x: 0.90, y: 0.70 },
    tocoZone: { x: 0.40, y: 0.31, rx: 0.05, ry: 0.055 }, fhrZone: { x: 0.46, y: 0.47, rx: 0.05, ry: 0.06 },
    beltZone: { x: 0.43, y: 0.39, rx: 0.07, ry: 0.09 },
    stripHot: { x: 0.70, y: 0.30 },
    /* 8/11 fluid — fhr_ctg */
    bpItem: { x: 0.90, y: 0.30 }, armZone: { x: 0.36, y: 0.62, rx: 0.05, ry: 0.06 },
    tempHot: { x: 0.42, y: 0.085 },
    amClear: { x: 0.56, y: 0.085 }, amMec: { x: 0.70, y: 0.085 }, amBlood: { x: 0.84, y: 0.085 }, amCloud: { x: 0.42, y: 0.30 },
    blNone: { x: 0.56, y: 0.30 }, blSpot: { x: 0.70, y: 0.30 }, blHeavy: { x: 0.84, y: 0.30 },
    /* 9/11 abnormal — fhr_ctg */
    patNormal: { x: 0.42, y: 0.085 }, patBrady: { x: 0.56, y: 0.085 }, patTachy: { x: 0.70, y: 0.085 }, patLate: { x: 0.84, y: 0.085 },
    patVariable: { x: 0.42, y: 0.30 }, patDistress: { x: 0.56, y: 0.30 },
    abPos: { x: 0.44, y: 0.44 }, abReport: { x: 0.70, y: 0.30 },
    maskItem: { x: 0.90, y: 0.30 }, ivItem: { x: 0.90, y: 0.50 },
    faceZone: { x: 0.36, y: 0.24, rx: 0.05, ry: 0.06 }, ivZone: { x: 0.40, y: 0.66, rx: 0.05, ry: 0.06 },
    abNormal1: { x: 0.42, y: 0.30 }, abNormal2: { x: 0.56, y: 0.30 },
    /* 10/11 finish — fhr_supplies */
    fiTidy: { x: 0.42, y: 0.085 }, fiEdu: { x: 0.56, y: 0.085 }, fiEquip: { x: 0.70, y: 0.085 }, fiTrap: { x: 0.84, y: 0.085 },
    trashTrap: { x: 0.70, y: 0.30 },
    swabItem: { x: 0.90, y: 0.30 }, gelZone: { x: 0.60, y: 0.34, rx: 0.07, ry: 0.09 },
    wasteItem: { x: 0.90, y: 0.52 }, wasteZone: { x: 0.78, y: 0.64, rx: 0.05, ry: 0.07 }
  };

  /* ── SVG 아이콘 (48×48, 통일 외곽선) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'doppler': return '<svg viewBox="0 0 48 48"><rect x="7" y="11" width="24" height="26" rx="4" ' + f('#eaf6ff') + o + '/><rect x="11" y="15" width="16" height="9" rx="2" ' + f('#cfe9fb') + o + '/><path d="M12 30 h14 M12 34 h9" stroke="#7fa3c2" stroke-width="2" stroke-linecap="round"/><rect x="32" y="6" width="9" height="20" rx="4" ' + f('#f7fbff') + o + '/><path d="M36 26 c0 6 -4 8 -8 9" fill="none" ' + o + '/></svg>';
      case 'probe': return '<svg viewBox="0 0 48 48"><rect x="16" y="6" width="16" height="22" rx="6" ' + f('#f7fbff') + o + '/><circle cx="24" cy="24" r="5" ' + f('#cfe9fb') + o + '/><path d="M24 28 c0 5 -3 8 -7 10" fill="none" ' + o + '/></svg>';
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
      case 'band': return '<svg viewBox="0 0 48 48"><rect x="5" y="17" width="38" height="14" rx="4" ' + f('#e8f6ff') + o + '/><rect x="14" y="21" width="20" height="6" rx="2" ' + f('#cfe5f8') + o + '/><path d="M18 24 h12" stroke="#5ea8e8" stroke-width="2" stroke-linecap="round"/><circle cx="37" cy="24" r="2" fill="#5ea8e8"/></svg>';
      case 'curtain': return '<svg viewBox="0 0 48 48"><path d="M7 8 h34" stroke="' + OUT + '" stroke-width="3.2" stroke-linecap="round"/><path d="M10 8 C12 22 8 34 14 42 L20 42 C18 32 20 20 18 8 Z" ' + f('#bfe0f6') + o + '/><path d="M24 8 C26 22 22 34 28 42 L34 42 C32 32 34 20 32 8 Z" ' + f('#9fc8e8') + o + '/><path d="M38 8 C40 18 38 26 42 34" fill="none" ' + o + '/></svg>';
      case 'biowaste': return '<svg viewBox="0 0 48 48"><rect x="12" y="14" width="24" height="28" rx="4" ' + f('#ffe1e5') + o + '/><rect x="9" y="9" width="30" height="7" rx="2.5" ' + f('#f7c9d3') + o + '/><path d="M19 23 L29 33 M29 23 L19 33" stroke="#d8435f" stroke-width="2.8" stroke-linecap="round"/></svg>';
      case 'toilet': return '<svg viewBox="0 0 48 48"><path d="M14 10 h20 v12 h-20 z" ' + f('#eef8ff') + o + '/><path d="M12 22 h24 c0 8 -5 12 -9 13 v6 h-6 v-6 c-4 -1 -9 -5 -9 -13 z" ' + f('#ffffff') + o + '/><path d="M20 16 h8" stroke="#7fa3c2" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'handwarm': return '<svg viewBox="0 0 48 48"><path d="M15 30 V18 a3 3 0 0 1 6 0 v-6 a3 3 0 0 1 6 0 v6 V12 a3 3 0 0 1 6 0 v12 V19 a3 3 0 0 1 6 0 v11 c0 8 -5 12 -12 12 h-2 c-6 0 -10 -4 -10 -12 z" ' + f('#f8d7c2') + o + '/><path d="M20 8 c1 -2 3 -2 4 0 M27 8 c1 -2 3 -2 4 0" fill="none" stroke="#e08a5a" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'mask': return '<svg viewBox="0 0 48 48"><path d="M12 18 c8 -5 16 -5 24 0 v10 c-8 5 -16 5 -24 0 z" ' + f('#dff3ee') + o + '/><circle cx="24" cy="22" r="5" ' + f('#ffffff') + o + '/><path d="M36 21 c4 0 6 2 6 5 M12 21 c-4 0 -6 2 -6 5" fill="none" ' + o + '/></svg>';
      case 'iv': return '<svg viewBox="0 0 48 48"><rect x="16" y="6" width="16" height="22" rx="5" ' + f('#eaf6ff') + o + '/><path d="M24 28 v10" stroke="' + OUT + '" stroke-width="2.6" stroke-linecap="round"/><rect x="19" y="38" width="10" height="5" rx="2" ' + f('#cfe9fb') + o + '/><path d="M18 14 h12" stroke="#5ea8e8" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'phone': return '<svg viewBox="0 0 48 48"><path d="M14 8 l6 6 -3 5 c2 5 5 8 10 10 l5 -3 6 6 -4 6 c-12 -1 -25 -14 -26 -26 z" ' + f('#eaf6ff') + o + '/></svg>';
      case 'leftlie': return '<svg viewBox="0 0 48 48"><rect x="6" y="26" width="36" height="10" rx="3" ' + f('#eef5fb') + o + '/><path d="M12 26 c0 -8 6 -14 14 -14 c6 0 10 4 10 10 v4 z" ' + f('#f8d7c2') + o + '/><path d="M8 18 l6 4 -6 4" fill="none" stroke="#2f79bf" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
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
  function dragIcon(k) {
    if (k === 'band') return 'band';
    if (k === 'curtain') return 'curtain';
    if (k === 'blanket') return 'towel';
    if (k === 'gel') return 'gelbottle';
    if (k === 'probe') return 'probe';
    if (k === 'fhrt') return 'transducer';
    if (k === 'tocot') return 'transducer';
    if (k === 'belt') return 'belt';
    if (k === 'bp') return 'bp';
    if (k === 'mask') return 'mask';
    if (k === 'iv') return 'iv';
    if (k === 'swabt') return 'swab';
    if (k === 'waste') return 'gloves';
    if (k === 'fundus' || k === 'sides' || k === 'pelvic' || k === 'flexion') return 'handwarm';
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
  function newHygList() { return { main: newHyg(), mid: newHyg(), fin: newHyg() }; }
  /* v2.59.0 — 직접 조작형 단계 상태 */
  function newCheck() { return { ask: '', askOk: false, wri: false, explain: false, history: false, vitals: false, rx: false, ev: '', evOk: false }; }
  function newProtect() { return { pos: PROT_MIN, posSet: false, posOk: false, curtain: false, blanket: false, voided: false, warm: false, ev: '', evOk: false }; }
  function newLeop() { return { seq: [], rub: 0, rubKey: '', rows: { fundus: false, sides: false, pelvic: false, flexion: false }, rough: false, find: false }; }
  function newPmi() { return { opt: '', optOk: false, gel: false, probe: false, probeZone: '', tight: false, ev: '', evOk: false }; }
  function newAusc() { return { listen: false, listenT: 0, fhrVal: 100, fhrSet: false, fhrOk: false, radial: false, compare: false, cls: '', clsOk: false, ev: '', evOk: false }; }
  function newContract() { return { sub: 'freq', freq: 4, freqSet: false, freqOk: false, dur: 30, durSet: false, durOk: false, cint: '', cintOk: false, fhrt: false, tocot: false, belt: false, strip: false, ev: '', evOk: false }; }
  function newFluid() { return { bp: false, temp: false, am: '', amOk: false, bleed: '', bleedOk: false, ev: '', evOk: false }; }
  function newAbnormal() { return { pat: '', patOk: false, ev: '', evOk: false, abPos: false, oxygen: false, iv: false, report: false, norm1: false, norm2: false }; }
  function newFinish() { return { gelclean: false, tidy: false, edu: false, equip: false, waste: false, trash: false, ev: '', evOk: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }

  /* ── STEP 2 분기: 검사 거부·불안 ── */
  function checkEvType() { if (!S) return ''; if (S.refuse) return 'refuse'; return ''; }
  function checkEvOpts() { return checkEvType() === 'refuse' ? REFUSE_OPTS : []; }
  function checkEvGood() { return 'consent'; }
  function checkEvRevealed() { return !!(S && checkEvType() && S.check.explain); }
  function checkEvTitle() {
    if (checkEvType() === 'refuse') return '산모: “배를 만지는 게 불편하고 무서워요… 그냥 다음에 할게요” — 검사를 거부하며 불안해합니다!';
    return '';
  }
  /* ── STEP 3 분기: 앙와위 저혈압 ── */
  function protectEvType() { if (!S) return ''; if (S.supine) return 'supine'; return ''; }
  function protectEvOpts() { return protectEvType() === 'supine' ? SUPINE_OPTS : []; }
  function protectEvGood() { return 'left'; }
  function protectEvRevealed() { return !!(S && protectEvType() && S.protect.posSet); }
  function protectEvTitle() {
    if (protectEvType() === 'supine') return '앙와위로 누운 뒤 산모가 어지럽고 가슴이 답답하며 혈압이 94/56으로 떨어졌습니다 — 앙와위 저혈압(하대정맥 압박)이 의심됩니다!';
    return '';
  }
  /* ── STEP 5 분기: 탐침 위치 재확인 ── */
  function pmiEvType() { if (!S) return ''; if (S.routine) return 'routine'; return ''; }
  function pmiEvOpts() { return pmiEvType() === 'routine' ? ROUTINE_OPTS : []; }
  function pmiEvGood() { return 'recheck'; }
  function pmiEvRevealed() { return !!(S && pmiEvType() && S.pmi.gel); }
  function pmiEvTitle() {
    if (pmiEvType() === 'routine') return '측정 중 탐침을 배꼽 아래에서 옮기니 소리가 잘 안 들립니다 — 태아 등부 위치를 다시 확인해야 합니다!';
    return '';
  }
  function pmiCorrect() {
    if (!S) return 'backbelow';
    return S.position === '둔위' ? 'backabove' : 'backbelow';
  }
  function pmiZoneCorrect() {
    if (!S) return 'zoneLowL';
    var up = S.position === '둔위'; var left = /좌측/.test(S.back);
    return up ? (left ? 'zoneUpL' : 'zoneUpR') : (left ? 'zoneLowL' : 'zoneLowR');
  }
  /* ── STEP 6 분기: 산모 맥박 혼동 · 태아 서맥/빈맥 ── */
  function auscEvType() { if (!S) return ''; if (S.pulseconf) return 'pulseconf'; return ''; }
  function auscEvOpts() { return auscEvType() === 'pulseconf' ? PULSECONF_OPTS : []; }
  function auscEvGood() { return 'recheck'; }
  function auscEvRevealed() { return !!(S && auscEvType() && S.ausc.radial); }
  function auscEvTitle() {
    if (auscEvType() === 'pulseconf') return '도플러에 ' + S.mhr + '회/분이 표시되는데 산모 요골맥박도 ' + S.mhr + '회/분으로 촉진됩니다 — 모체 맥박이 잡힌 것은 아닌지 확인해야 합니다!';
    return '';
  }
  function auscClsCorrect() { if (!S) return 'normal'; return S.fhr < 110 ? 'brady' : (S.fhr > 160 ? 'tachy' : 'normal'); }
  function auscAbType() { if (!S) return ''; if (S.brady) return 'brady'; if (S.tachy) return 'tachy'; return ''; }
  function auscAbOpts() { var t = auscAbType(); return t === 'brady' ? BRADY_OPTS : (t === 'tachy' ? TACHY_OPTS : []); }
  function auscAbGood() { return auscAbType() === 'brady' ? 'bradyok' : 'tachyok'; }
  function auscAbRevealed() { return !!(S && auscAbType() && S.ausc.clsOk); }
  function auscAbTitle() {
    var k = auscAbType();
    if (k === 'brady') return '태아심박수가 ' + S.fhr + '회/분으로 1분 이상 지속됩니다 — 정상 하한 110회/분 미만(태아 서맥)입니다!';
    if (k === 'tachy') return '태아심박 ' + S.fhr + '회/분이고 산모 혈압 ' + S.vitals.sbp + '/' + S.vitals.dbp + '입니다 — 160회/분 초과(태아 빈맥), 중증 고혈압입니다!';
    return '';
  }
  /* ── STEP 7 분기: 옥시토신 빈축 · 제대탈출 ── */
  function contractEvType() { if (!S) return ''; if (S.cord) return 'cord'; if (S.oxytocin) return 'tachysystole'; return ''; }
  function contractEvOpts() { var k = contractEvType(); return k === 'cord' ? CORD_OPTS : (k === 'tachysystole' ? TACHYSTOLE_OPTS : []); }
  function contractEvGood() { return contractEvType() === 'cord' ? 'cordok' : 'stopox'; }
  function contractEvRevealed() { return !!(S && contractEvType() && S.contract.strip); }
  function contractEvTitle() {
    var k = contractEvType();
    if (k === 'cord') return '파수가 되며 질 내로 끈적한 끈(제대)이 만져지거나 보입니다 — 제대탈출이 의심됩니다!';
    if (k === 'tachysystole') return '옥시토신 점적 중 10분에 6~7회 강한 수축이 이어지고 이완기 휴식이 짧습니다 — 자궁 과다수축입니다!';
    return '';
  }
  /* ── STEP 8 분기: 임신성 고혈압 · 태변 착색 양수 ── */
  function amCorrect() {
    if (!S) return 'clear';
    var a = String(S.amniotic || '');
    if (/태변/.test(a)) return 'meconium';
    if (/혈/.test(a)) return 'bloody';
    if (/혼탁|악취/.test(a)) return 'cloudy';
    return 'clear';
  }
  function bleedCorrect() { return 'none'; }
  function fluidEvType() { if (!S) return ''; if (S.pih) return 'pih'; if (S.meconium) return 'meconium'; if (S.cord) return 'cord'; return ''; }
  function fluidEvOpts() { var k = fluidEvType(); return k === 'pih' ? PIH_OPTS : (k === 'meconium' ? MECONIUM_OPTS : (k === 'cord' ? CORD_OPTS : [])); }
  function fluidEvGood() { var k = fluidEvType(); return k === 'pih' ? 'pihok' : (k === 'meconium' ? 'meconiumok' : 'cordok'); }
  function fluidEvRevealed() { if (!S) return false; var k = fluidEvType(); if (!k) return false; return k === 'pih' ? !!S.fluid.bp : !!S.fluid.amOk; }
  function fluidEvTitle() {
    var k = fluidEvType();
    if (k === 'pih') return '산모 혈압 ' + S.vitals.sbp + '/' + S.vitals.dbp + ' — 태아심박 ' + S.fhr + '회/분(빈맥)과 함께 중증 고혈압이 의심됩니다!';
    if (k === 'meconium') return '양수가 녹색이고 끈적합니다(태변 착색 양수) — 태아 저산소가 의심됩니다!';
    if (k === 'cord') return '파수 후 질 내로 제대가 만져집니다 — 제대탈출이 의심됩니다!';
    return '';
  }
  /* ── STEP 9 비정상 패턴 ── */
  function patCorrect() {
    if (!S) return 'normal';
    if (S.meconium) return 'distress';
    if (S.late) return 'late';
    if (S.variable) return 'variable';
    if (S.tachy) return 'tachy';
    if (S.brady) return 'brady';
    return 'normal';
  }
  function patIsNormal() { return patCorrect() === 'normal'; }
  function abnormalRespRevealed() { return !!(S && S.abnormal.patOk && !patIsNormal()); }
  function patTitle() {
    var k = patCorrect();
    if (k === 'distress') return '기저 ' + S.fhr + '회/분 서맥 + 변동성 감소 + 양수 태변 착색 — 태아곤란증(비정상 NST/CTG)입니다!';
    if (k === 'late') return '수축 때마다 뒤늦게 태아심음이 떨어집니다 — 후기 감퇴(late deceleration)입니다!';
    if (k === 'variable') return '수축과 무관하게 태아심음이 갑자기 떨어졌다 회복됩니다 — 변동 감퇴(variable deceleration)입니다!';
    if (k === 'brady') return '기저 태아심박 ' + S.fhr + '회/분이 10분 이상 지속됩니다 — 기저 서맥(<110회/분)입니다!';
    if (k === 'tachy') return '기저 태아심박 ' + S.fhr + '회/분이 10분 이상 지속됩니다 — 기저 빈맥(>160회/분)입니다!';
    return '';
  }
  /* ── STEP 10 분기: 젤 접촉 피부염 · 고령 산모 · 불안 완화 ── */
  function finishEvType() { if (!S) return ''; if (S.gelAllergy) return 'gelAllergy'; if (S.elderly) return 'elderly'; if (S.anxious) return 'anxious'; return ''; }
  function finishEvOpts() { var k = finishEvType(); return k === 'gelAllergy' ? GELALLERGY_OPTS : (k === 'elderly' ? ELDERLY_OPTS : (k === 'anxious' ? ANXIOUS_OPTS : [])); }
  function finishEvGood() { var k = finishEvType(); return k === 'gelAllergy' ? 'geltop' : (k === 'elderly' ? 'elderlyok' : 'anxiousok'); }
  function finishEvRevealed() { return !!(S && finishEvType() && S.finish.edu); }
  function finishEvTitle() {
    var k = finishEvType();
    if (k === 'gelAllergy') return '젤을 바른 부위가 가렵고 빨갛게 발진이 생겼습니다 — 초음파 젤 접촉 피부염(알레르기)이 의심됩니다!';
    if (k === 'elderly') return '고령 산모·임신성 당뇨 병력 — 태아심박수 ' + S.fhr + '회/분, 변동성 10회/분으로 정상입니다. 결과 설명과 산모 상태 확인이 필요합니다!';
    if (k === 'anxious') return '산모: “아기가 괜찮은지 너무 불안해요” — 결과 설명과 불안 완화가 필요합니다!';
    return '';
  }

  function recordChecks() {
    var c1 = '물과 비누로 손위생(6단계)을 시행하고 개방형 질문으로 성함을 물어 산모 입원팔찌·등록번호를 처방지·기록과 대조해 확인했다';
    var c2 = '태아심음 청진의 목적·절차를 설명하고 수신호를 약속했으며 임신 주수·산과력(GTPAL)·파막/출혈/태동·진통 양상과 산모 활력징후·자각 증상을 사정하고 처방·태위를 확인했다';
    var c3 = '프라이버시를 보호하고 방광을 비우도록 안내한 뒤 좌측 경사(15°) 측와위 또는 반좌위(30~45°)로 체위를 조정하고 담요로 보온·복부를 최소 노출하고 손을 따뜻하게 했다';
    var c4 = '레오폴드 4단계 촉진을 순서대로(자궁저부→태아 등/사지→선진부/진입→태위·굴곡) 시행해 태위·태향과 아두 하강, 태아 등 위치(PMI)를 파악했다';
    var c5 = S.position + ' 기준 태아 등 쪽(PMI ' + pmiSideLabel() + ')을 선정하고 탐침에 초음파 젤을 발라 태아 등 부위에 수직으로 밀착했다';
    var c6 = '태아심음을 1분간 청진하며 산모 요골맥박을 동시에 촉진해 비교하고 기저 태아심박수 110~160회/분·리듬·변동성을 판독했으며 이상 소견 시 즉시 보고·중재를 시행했다';
    var c7 = '자궁수축의 빈도·지속시간·강도를 사정하고 FHR 탐촉자는 태아 등부, TOCO 탐촉자는 자궁저부에 벨트로 고정해 20~30분 기록을 관찰했다';
    var c8 = '양막파수 여부와 양수 색·질출혈 여부를 확인하고 산모 활력징후(혈압·맥박·호흡·체온·SpO₂)와 자각 증상을 사정했다';
    var c9 = '비정상 패턴(후기·변동 감퇴, 태아곤란증) 시 좌측 측위 전환·산소·수액·즉시 보고를 시행하고 젤 닦기·체위/보온 정리·산모 교육·장비 소독·마무리 손위생(6단계)을 시행했다';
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
      contraction: cs.contraction, cfreq: cs.cfreq == null ? 2 : cs.cfreq, cdur: cs.cdur == null ? 30 : cs.cdur, cint: cs.cint || 'mild',
      amniotic: cs.amniotic || '투명', descent: cs.descent || DESCENT_TXT,
      vitals: cs.vitals ? Object.assign({}, cs.vitals) : { sbp: 120, dbp: 76, hr: 78, rr: 18, bt: 36.7, spo2: 98 },
      routine: !!cs.routine, refuse: !!cs.refuse, supine: !!cs.supine, brech: !!cs.brech, pulseconf: !!cs.pulseconf,
      brady: !!cs.brady, tachy: !!cs.tachy, late: !!cs.late, variable: !!cs.variable, elderly: !!cs.elderly,
      gelAllergy: !!cs.gelAllergy, anxious: !!cs.anxious, meconium: !!cs.meconium, oxytocin: !!cs.oxytocin, cord: !!cs.cord, calc: !!cs.calc, pih: !!cs.pih,
      times: { start: hhmmNow(), measured: '', reported: '' },
      items: buildItems(), prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false, aborted: '',
      hygList: newHygList(),
      check: newCheck(), protect: newProtect(), leop: newLeop(), pmi: newPmi(), ausc: newAusc(), contract: newContract(), fluid: newFluid(), abnormal: newAbnormal(), finish: newFinish(), record: newRecord(),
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
    var d = document.createElement('div'); d.className = 'fhr-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.fhr-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (일러스트 — assets/fhr/*.webp + assets/iv/cart_scene.webp)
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
        '<div class="fhr-ttl"><small>확장 임상 술기 27 · 분만·태아심음 청진</small><b>분만·태아심음 청진 · 레오폴드 촉진·도플러 위치·1분 심박수·자궁수축·CTG·비정상 패턴</b></div>' +
        '<div class="fhr-hudsp"></div>' +
        '<div class="fhr-hudright">' +
          '<button type="button" class="fhr-pill" id="fhr-hyg-soap" data-act="fhr-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="fhr-pill" id="fhr-hyg-gel" data-act="fhr-hyg" data-m="gel"><span class="ic">' + ic('sanitizer') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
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
          '<div class="fhr-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="fhr-traytitle">필요한 물품</span></b><small id="fhr-traysub">눌러서 선택하거나 무대로 끌어다 놓으세요</small></div>' +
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
      return '처방을 확인하고 필요 물품 ' + okN + '개를 눌러 카트에 담으세요 — 차가운/유성 윤활제, 미소독 탐촉자, 성인용 청진기 단독은 함정 −2!';
    }
    if (step === 'check') {
      var c = S.check;
      if (S.hygList.main.count < 1) return '먼저 손위생을 수행하세요 — 상단 [물과 비누] 또는 [손소독제]를 누르고 파란 원 안을 6단계 문지르기.';
      if (!c.askOk) return '산모 확인 — 개방형 질문 핫스팟(“성함이 어떻게 되세요?”)을 누르세요. 폐쇄형 질문 −2!';
      if (!c.wri) return '입원팔찌 아이템을 처방 대조 구역(점선)으로 끌어다 놓아 성명·등록번호를 대조하세요.';
      if (!c.explain) return '산모에게 태아심음 청진의 목적·절차를 설명하고 불편하면 손을 드는 수신호를 약속하는 핫스팟을 누르세요.';
      if (!c.history) return '임신 주수·산과력(GTPAL)·파막/출혈/태동·진통 양상을 개방형으로 사정하는 핫스팟을 누르세요.';
      if (!c.vitals) return '산모 활력징후(혈압·맥박·호흡·체온)와 두통·시야·상복부 통증·자각 증상을 사정하는 핫스팟을 누르세요.';
      if (!c.rx) return '태아심음 청진 처방·태위·이전 검사 결과를 확인하는 핫스팟을 누르세요.';
      if (checkEvType() && checkEvRevealed() && !c.evOk) return '⚠ ' + esc(checkEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      return '손위생·산모 확인·설명·임신력/증상 사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'protect') {
      var p = S.protect;
      if (!p.posOk) return (p.posSet ? '체위 각도가 아직 맞지 않습니다 — ' : '카드의 슬라이더를 움직여 ') + '좌측 경사(15°) 측와위 또는 반좌위(30~45°)로 체위를 조정하세요 (현재 ' + p.pos + '°).';
      if (protectEvType() && protectEvRevealed() && !p.evOk) return '⚠ ' + esc(protectEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      if (!p.voided) return '[방광 비우기 안내] 핫스팟을 누르세요 — 검사 전 배뇨를 유도합니다.';
      if (!p.curtain) return '[커튼·스크린] 아이템을 침대(점선 구역)로 끌어다 프라이버시를 보호하세요.';
      if (!p.blanket) return '[담요] 아이템을 산모(점선 구역)로 끌어다 보온하고 복부만 최소로 노출하세요.';
      if (!p.warm) return '[손 비벼 따뜻하게] 핫스팟을 눌러 손을 따뜻하게 한 뒤 촉진·검사를 준비하세요.';
      return '프라이버시·방광 비우기·측와위/반좌위 체위·보온 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'leopold') {
      var lp = S.leop;
      if (lp.seq.length < 4) return '레오폴드 촉진 — 순서대로 ' + (lp.seq.length + 1) + '단계 아이템을 복부 촉진 구역(점선)으로 끌어다 놓고, 구역 안을 문질러 촉진하세요 (' + lp.seq.length + '/4단계). 순서 오류·거친 촉진 −2!';
      if (!lp.find) return '촉진 소견 확인 — 태위·태향·아두 하강 핫스팟을 눌러 확인하세요.';
      return '레오폴드 4단계 촉진·태위/태향·아두 하강 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'pmi') {
      var pm = S.pmi;
      var resolved = pmiEvType() ? !!pm.evOk : !!pm.optOk;
      if (!pmiEvType() && !pm.optOk) return '태아 등 쪽(PMI) 핫스팟을 고르세요 — 두정위 배꼽 아래·둔위 배꼽 위, 태아 등이 있는 쪽.';
      if (!pm.gel) return '[초음파 젤] 아이템을 도플러 탐침(점선 구역)으로 끌어다 바르세요.';
      if (pmiEvType() && pmiEvRevealed() && !pm.evOk) return '⚠ ' + esc(pmiEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      if (!pm.probe) return '도플러 탐침 아이템을 태아 등 쪽(PMI) 부위(점선 구역)로 끌어다 대세요 — ' + esc(S.position) + ' · ' + esc(S.back) + '.';
      if (!pm.tight) return '[탐침 수직 밀착 고정] 핫스팟을 눌러 미끄러지지 않게 고정하세요.';
      return '태아 등 쪽(PMI) 선정·젤 도포·도플러 탐침 위치 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'auscultate') {
      var au = S.ausc;
      if (!au.listen) return '카드의 [1분간 청진] 버튼을 1초 이상 꾹 누르고 있어 도플러에 표시되는 태아심박수를 확인하세요.';
      if (!au.fhrOk) return '슬라이더를 움직여 도플러에 표시된 태아심박수에 맞추세요 (현재 ' + au.fhrVal + '회/분).';
      if (!au.radial) return '[산모 요골맥박 촉진] 핫스팟을 눌러 동시에 산모 맥박을 촉진하세요.';
      if (!au.compare) return '[모체 맥박과 비교] 핫스팟을 눌러 기계 수치와 산모 맥박이 다른지 확인하세요.';
      if (auscEvType() && auscEvRevealed() && !au.evOk) return '⚠ ' + esc(auscEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      if (!au.clsOk) return '판별 핫스팟을 고르세요 — 정상 110~160회/분 · 빈맥 >160 · 서맥 <110 (측정 ' + S.fhr + '회/분).';
      if (auscAbType() && auscAbRevealed() && !au.evOk) return '⚠ ' + esc(auscAbTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      return '태아심음 1분 측정·산모 맥박 비교·판별 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'contraction') {
      var ct = S.contract;
      if (ct.sub === 'freq') return '카드의 슬라이더를 움직여 10분간 자궁수축 빈도(회)를 맞추세요 (현재 ' + ct.freq + '회/10분).';
      if (ct.sub === 'dur') return '이제 수축 지속시간(초)을 슬라이더로 맞추세요 (현재 ' + ct.dur + '초).';
      if (ct.sub === 'int') return '수축 강도 핫스팟을 고르세요 — 경도·중등도·강함.';
      if (!ct.fhrt) return '[FHR 탐촉자] 아이템을 태아 등 쪽(PMI) 부위(점선 구역)로 끌어다 위치하세요.';
      if (!ct.tocot) return '[TOCO 탐촉자] 아이템을 자궁저부(점선 구역)로 끌어다 위치하세요.';
      if (!ct.belt) return '[변환기 벨트] 아이템을 탐촉자 위(점선 구역)로 끌어다 고정하세요.';
      if (!ct.strip) return '[20~30분 기록 관찰] 핫스팟을 눌러 기저 태아심박수·변동성·자궁수축 파형을 함께 확인하세요.';
      if (contractEvType() && contractEvRevealed() && !ct.evOk) return '⚠ ' + esc(contractEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      return '자궁수축 빈도·지속·강도·CTG 탐촉자 위치·고정·기록 관찰 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'fluid') {
      var fl = S.fluid;
      if (!fl.bp) return '[혈압 커프·혈압계] 아이템을 산모 팔(점선 구역)로 끌어다 혈압을 측정하세요.';
      if (fluidEvType() === 'pih' && fluidEvRevealed() && !fl.evOk) return '⚠ ' + esc(fluidEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      if (!fl.temp) return '[체온·호흡수·SpO₂ 확인] 핫스팟을 눌러 남은 활력징후와 자각 증상을 사정하세요.';
      if (!fl.amOk) return '양수 양상 핫스팟을 고르세요 — 투명 / 태변 착색(녹색·끈적) / 혈성 / 혼탁·악취.';
      if (fluidEvType() && fluidEvType() !== 'pih' && fluidEvRevealed() && !fl.evOk) return '⚠ ' + esc(fluidEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      if (!fl.bleedOk) return '질출혈 핫스팟을 고르세요 — 출혈 없음 / 소량 점상 출혈 / 다량 선홍색 출혈.';
      return '양막파수·양수 양상·질출혈·활력징후 사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'abnormal') {
      var ab = S.abnormal;
      if (!ab.patOk) return 'CTG 파형 판독 핫스팟을 고르세요 — 정상(NST 반응성) · 기저 서맥 · 기저 빈맥 · 후기 감퇴 · 변동 감퇴 · 태아곤란증.';
      if (!patIsNormal()) {
        if (!ab.evOk) return '⚠ ' + esc(patTitle()) + ' — 대응 핫스팟 중 올바른 대응을 고르세요 (함정 −2!).';
        if (!ab.abPos) return '[좌측 측위 전환] 핫스팟을 눌러 산모를 좌측 측위로 전환하세요.';
        if (!ab.oxygen) return '[산소 마스크] 아이템을 산모 얼굴(점선 구역)로 끌어다 산소를 공급하세요.';
        if (!ab.iv) return '[수액세트] 아이템을 산모 팔(점선 구역)로 끌어다 수액을 준비하세요.';
        if (!ab.report) return '[즉시 보고(담당 호출)] 핫스팟을 눌러 담당에게 즉시 보고하세요.';
        return '비정상 패턴 대응(좌측위·산소·수액·즉시 보고) 완료 — [확인 완료 →]를 누르세요.';
      }
      if (!ab.norm1) return '[가속·중등도 변동성 확인] 핫스팟을 눌러 가속·중등도 변동성을 확인하세요.';
      if (!ab.norm2) return '[정상 — 재평가·기록 확인] 핫스팟을 눌러 정상 소견을 확인하세요.';
      return '정상 패턴 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'finish') {
      var fi = S.finish;
      if (!fi.gelclean) return '[알코올 솜] 아이템을 복부·탐침(점선 구역)으로 끌어다 젤을 닦아내세요.';
      if (!fi.tidy) return '[체위 정리·보온] 핫스팟을 눌러 체위를 편안하게 정리하고 담요로 보온하세요.';
      if (!fi.edu) return '[산모 교육] 핫스팟을 눌러 태동 감소·양수 누출·질 출혈·규칙적 진통 시 즉시 보고하도록 교육하세요.';
      if (finishEvType() && finishEvRevealed() && !fi.evOk) return '⚠ ' + esc(finishEvTitle()) + ' — 무대의 대응 핫스팟 중 올바른 대응을 누르세요 (함정 −2!).';
      if (!fi.equip) return '[탐촉자·장비 소독(보관)] 핫스팟을 눌러 탐촉자를 소독액·소독 티슈로 소독해 보관하세요 — 소독 없이 보관 −2!';
      if (!fi.waste) return '[사용한 장갑·소모품] 아이템을 의료폐기물통(점선 구역)으로 끌어다 분리배출하세요 — 일반 쓰레기통 −2!';
      if (S.hygList.fin.count < 1) return '마무리 손위생을 수행하세요 — 카드의 [마무리 손위생 →] (물과 비누 6단계 문지름).';
      return '마무리 정리·교육·장비 소독·분리배출·손위생 완료 — [간호 완료 →]를 누르세요.';
    }
    if (step === 'recordstep') return '간호기록지에 주호소(c.c)·임신 주수/태위·레오폴드 소견·FHR bpm/리듬/변동성·산모 맥박 비교·자궁수축 양상·양수/출혈·V/S·이상 소견 보고 여부·산모 반응을 기록하세요.';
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
  function instRefresh() {
    if (!M || !S || S.complete) return;
    /* curInstruction()에는 <b> 태그가 섞여 있으므로 HTML로 넣는다 */
    M.refs.instTx.innerHTML = curInstruction();
  }

  /* ═══════════════════════════════════════════════════════════════
     v2.59.0 직접 조작 공통 헬퍼 (핫스팟 · 드롭존 · 드래그 아이템 · 슬라이더 · 문지름/홀드)
     ═══════════════════════════════════════════════════════════════ */
  function dhot(act, k, x, y, inner, cls, aria, hold) {
    var c2 = (cls || '') + (y > 0.68 ? ' lbl-top' : '');
    return '<button type="button" class="fhr-dhot ' + c2 + '" data-act="' + act + '"' + (k ? ' data-k="' + k + '"' : '') + (hold ? ' data-hold="' + hold + '"' : '') + ' style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;"' + (aria ? ' aria-label="' + esc(aria) + '"' : '') + '>' + inner + '</button>';
  }
  function dzone(x, y, rx, ry, label, cls) {
    return '<div class="fhr-dzone ' + (cls || '') + '" style="left:' + ((x - rx) * 100).toFixed(2) + '%;top:' + ((y - ry) * 100).toFixed(2) + '%;width:' + (rx * 200).toFixed(2) + '%;height:' + (ry * 200).toFixed(2) + '%;">' + (label ? '<span>' + label + '</span>' : '') + '</div>';
  }
  function ditem(attr, key, x, y, inner, lb, cls) {
    return '<button type="button" class="fhr-ditem ' + (cls || '') + '" ' + attr + '="' + esc(key) + '" style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;">' +
      '<span class="di-ic">' + inner + '</span>' + (lb ? '<span class="di-lb">' + esc(lb) + '</span>' : '') + '</button>';
  }
  function dscrub(id, x, y, rx, ry, inner, cls) {
    return '<div class="fhr-scrubzone ' + (cls || '') + '" id="fhr-scrub-' + id + '" data-scrub="' + id + '" style="left:' + ((x - rx) * 100).toFixed(2) + '%;top:' + ((y - ry) * 100).toFixed(2) + '%;width:' + (rx * 200).toFixed(2) + '%;height:' + (ry * 200).toFixed(2) + '%;">' + (inner || '') + '</div>';
  }
  function inZone(x, y, z) { var dx = (x - z.x) / z.rx, dy = (y - z.y) / z.ry; return dx * dx + dy * dy <= 1.0; }
  function bubInner(icn, title, sub) { return '<span class="fhr-bic">' + icn + '</span><span class="fhr-blb"><b>' + title + '</b><small>' + sub + '</small></span>'; }
  function placedMark(x, y, kind) { return '<div class="fhr-signmark" style="left:' + (x * 100).toFixed(2) + '%;top:' + (y * 100).toFixed(2) + '%;"><span class="fhr-sign-ic">' + ic(kind) + '</span></div>'; }
  function pctBar(prog, need) { return Math.round(clamp((prog || 0) / (need || 1), 0, 1) * 100) + '%'; }
  /* 카드 슬라이더 (체위 각도 · 태아심박수 · 수축 빈도/지속) */
  function sliderHTML(id, min, max, val, aria) {
    var pct = clamp((val - min) / (max - min), 0, 1) * 100;
    return '<div class="fhr-vslider"><div class="fhr-vtrack" id="fhr-' + id + 'track"><div class="fhr-vfill" id="fhr-' + id + 'fill" style="width:' + pct.toFixed(1) + '%;"></div>' +
      '<button type="button" class="fhr-vknob" id="fhr-' + id + 'knob" data-sl="' + id + '" style="left:' + pct.toFixed(1) + '%;" aria-label="' + esc(aria || id) + '"></button></div></div>';
  }
  /* 홀드 버튼 (1분간 청진) */
  function holdBtnHTML(key, b, small, pct) {
    return '<button type="button" class="fhr-holdbtn" data-hold="' + key + '" id="fhr-hold-btn"><b>' + b + '</b><small>' + small + '</small><span class="hbar"><i id="fhr-hold-bar" style="width:' + Math.round(Math.max(0, Math.min(1, pct || 0)) * 100) + '%;"></i></span></button>';
  }
  /* 분기 선택지 핫스팟 4개 (evA~evD) */
  function evHotHTML(act, opts, good, cur, ok, posArr) {
    var h = '';
    opts.forEach(function (o, k) {
      var goodOne = o[0] === good, chosen = cur === o[0];
      var cls = 'fhr-bub' + (goodOne ? '' : ' fhr-bub-bad') + (chosen && ok ? ' on' : '') + (chosen && !ok ? ' bad' : '');
      h += dhot(act, o[0], posArr[k].x, posArr[k].y, bubInner(goodOne ? (ok ? '✓' : '💡') : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
    });
    return h;
  }
  function evPos() { return [POS.evA, POS.evB, POS.evC, POS.evD]; }

  /* ── 2/11 손위생·산모 확인·설명·임신력/증상 사정 ── */
  function overlayCheck() {
    var c = S.check, p = S.patient, h = '';
    var st = (S.hygList.main.count > 0 ? '✓' : '○') + '손위생 ' + (c.askOk ? '✓' : '○') + '개방형 ' + (c.wri ? '✓' : '○') + '팔찌대조 ' + (c.explain ? '✓' : '○') + '설명 ' + (c.history ? '✓' : '○') + '임신력 ' + (c.vitals ? '✓' : '○') + 'V/S ' + (c.rx ? '✓' : '○') + '처방확인' + (checkEvType() ? ' ' + (c.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="fhr-card fhr-icard" id="fhr-ckcard">' +
      '<div class="t">🩺 손위생 · 산모 확인 · 설명·임신력/증상 사정</div>' +
      '<div class="fhr-vitsub"><b>' + esc(p.name) + '</b> (' + esc(p.sex) + '/' + esc(p.age) + ' · ' + esc(p.regNo) + ' · ' + esc(p.room) + ') · ' + esc(p.dx) + '</div>' +
      '<div class="fhr-vitsub">처방: <b>' + esc(rxSummary()) + '</b></div>' +
      '<div class="fhr-vitsub">손위생(6단계) → <b>개방형 질문</b> → <b>입원팔찌↔처방 대조</b> → 설명·수신호 → 임신 주수·산과력·증상 → 활력징후 → 처방 확인.</div>' +
      '<div class="fhr-vitsub"><b>산모</b> ' + esc(p.cc) + ' 호소 · 임신 ' + S.weeks + '주 · ' + esc(S.gtp) + ' · ' + esc(S.position) + ' · 태아 등 ' + esc(S.back) + '</div>';
    if (checkEvType() && checkEvRevealed()) {
      h += '<div class="fhr-vitsub fhr-warnline"><b>⚠ ' + esc(checkEvTitle()) + '</b></div>';
    }
    h += '<div class="fhr-brph' + (checkReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="fhr-note">폐쇄형 질문 −2! · 손위생 누락 −2! · 임신 주수·산과력(GTPAL)·파막/출혈/태동·진통 양상과 산모 활력징후·자각 증상을 빠뜨리지 마세요.</div></div>';
    h += dhot('fhr-ask', 'open', POS.askOpen.x, POS.askOpen.y, bubInner(c.ask === 'open' && c.askOk ? '✓' : '💬', '개방형 질문', '“성함이 어떻게 되세요?”'), 'fhr-bub' + (c.ask === 'open' && c.askOk ? ' on' : ''), '개방형 질문 — 성함을 확인');
    h += dhot('fhr-ask', 'closed', POS.askClosed.x, POS.askClosed.y, bubInner(c.ask === 'closed' ? '✗' : '🚫', '폐쇄형 질문', '“OO님 맞으시죠?” · 함정 −2'), 'fhr-bub fhr-bub-bad' + (c.ask === 'closed' ? ' bad' : ''), '폐쇄형 질문 — 함정');
    var ckPos = { explain: POS.ckExplain, history: POS.ckHistory, vitals: POS.ckVitals, rx: POS.ckRx };
    CHECK_HOTS.forEach(function (o) {
      var pz = ckPos[o[0]];
      h += dhot('fhr-ck', o[0], pz.x, pz.y, bubInner(c[o[0]] ? '✓' : o[3], o[1], o[2]), 'fhr-bub' + (c[o[0]] ? ' on' : ''), o[1] + ' — ' + o[2]);
    });
    if (!c.wri) {
      h += dzone(POS.rxZone.x, POS.rxZone.y, POS.rxZone.rx, POS.rxZone.ry, '처방 대조 — 입원팔찌를 끌어다 놓기', 'fhr-zone-rx');
      h += ditem('data-drag', 'band', POS.bandItem.x, POS.bandItem.y, ic('band'), '입원팔찌', 'fhr-di-band');
    } else {
      h += placedMark(POS.rxZone.x, POS.rxZone.y, 'band');
    }
    if (checkEvType() && checkEvRevealed() && !c.evOk) {
      h += evHotHTML('fhr-ev', checkEvOpts(), checkEvGood(), c.ev, c.evOk, evPos());
    }
    return h;
  }

  /* ── 3/11 프라이버시·방광 비우기·측와위/반좌위 체위·보온 ── */
  function overlayProtect() {
    var p = S.protect, h = '';
    var st = (p.posOk ? '✓' : '○') + '체위 ' + (p.voided ? '✓' : '○') + '배뇨 ' + (p.curtain ? '✓' : '○') + '프라이버시 ' + (p.blanket ? '✓' : '○') + '보온 ' + (p.warm ? '✓' : '○') + '손 따뜻' + (protectEvType() ? ' ' + (p.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="fhr-card fhr-icard" id="fhr-prcard"><div class="t">🛏 프라이버시 · 방광 비우기 · 측와위/반좌위 · 보온</div>' +
      '<div class="fhr-wdisp"><small>체위 각도</small><b id="fhr-posval">' + p.pos + '<em>°</em></b><span>' + (p.posOk ? '좌측 경사 15°~반좌위 45° ✓' : '좌측 경사 15° ~ 반좌위 45°') + '</span></div>' +
      sliderHTML('pos', PROT_MIN, PROT_MAX, p.pos, '체위 각도 슬라이더') +
      '<div class="fhr-vticks"><span>0 · 앙와위</span><span>30</span><span>60°</span></div>' +
      '<div class="fhr-vitsub">슬라이더로 좌측 경사 측와위(15°) 또는 반좌위(30~45°)로 조정 → [방광 비우기 안내] → [커튼·스크린]→침대 → [담요]→산모 → [손 비벼 따뜻하게].</div>';
    if (protectEvType() && protectEvRevealed()) {
      h += '<div class="fhr-vitsub fhr-warnline"><b>⚠ ' + esc(protectEvTitle()) + '</b></div>';
    }
    h += '<div class="fhr-brph' + (protectReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="fhr-note">오래 앙와위로 있으면 자궁이 하대정맥을 눌러 저혈압·태아 저산소가 생깁니다 — 측위를 권장합니다 · 방광을 비우면 촉진·검사가 정확해집니다 · 담요로 보온하고 복부만 최소 노출합니다 · 손을 비벼 따뜻하게 한 뒤 촉진합니다.</div></div>';
    h += dhot('fhr-prot', 'void', POS.voidHot.x, POS.voidHot.y, bubInner(p.voided ? '✓' : '🚻', '방광 비우기 안내', '검사 전 배뇨 유도'), 'fhr-bub' + (p.voided ? ' on' : ''), '방광을 비우도록 안내');
    h += dhot('fhr-prot', 'warm', POS.warmHot.x, POS.warmHot.y, bubInner(p.warm ? '✓' : '🤲', '손 비벼 따뜻하게', '차가운 손으로 촉진 금지'), 'fhr-bub' + (p.warm ? ' on' : ''), '손을 비벼 따뜻하게 하기');
    if (protectEvType() && protectEvRevealed() && !p.evOk) {
      h += evHotHTML('fhr-prot-ev', protectEvOpts(), protectEvGood(), p.ev, p.evOk, evPos());
    }
    if (!p.curtain) {
      h += dzone(POS.curtainZone.x, POS.curtainZone.y, POS.curtainZone.rx, POS.curtainZone.ry, '커튼·스크린 — 프라이버시 보호', 'fhr-zone-curtain');
      h += ditem('data-drag', 'curtain', POS.curtainItem.x, POS.curtainItem.y, ic('curtain'), '커튼·스크린', 'fhr-di-curtain');
    } else {
      h += placedMark(POS.curtainZone.x, POS.curtainZone.y, 'curtain');
      if (!protectEvType() || p.evOk) {
        if (!p.blanket) {
          h += dzone(POS.blanketZone.x, POS.blanketZone.y, POS.blanketZone.rx, POS.blanketZone.ry, '담요 — 보온·복부 최소 노출', 'fhr-zone-blanket');
          h += ditem('data-drag', 'blanket', POS.blanketItem.x, POS.blanketItem.y, ic('towel'), '담요', 'fhr-di-blanket');
        } else {
          h += placedMark(POS.blanketZone.x, POS.blanketZone.y, 'towel');
        }
      }
    }
    return h;
  }

  /* ── 4/11 레오폴드 4단계 촉진 ── */
  function overlayLeopold() {
    var lp = S.leop, h = '';
    var st = '1·2·3·4단계 ' + lp.seq.length + '/4' + (lp.find ? ' ✓ 소견 확인' : '');
    h += '<div class="fhr-card fhr-icard" id="fhr-lpcard"><div class="t">🤚 레오폴드 4단계 촉진 — 태위·태향·아두 하강</div>' +
      '<div class="fhr-vitsub">순서대로 <b>1단계 자궁저부 → 2단계 등·사지 → 3단계 선진부 → 4단계 태위·굴곡</b> 아이템을 복부 촉진 구역(점선)으로 끌어다 놓고, 구역 안을 문질러 촉진하세요.</div>' +
      '<div class="fhr-dialhead">촉진 진행 <b id="fhr-leopval">' + lp.seq.length + ' / 4</b></div>' +
      '<div class="fhr-hyg-bar"><i id="fhr-leop-bar" style="width:' + (lp.rubKey ? Math.round(clamp(lp.rub / 0.25, 0, 1) * 100) : 0) + '%;"></i></div>' +
      '<div class="fhr-vitsub"><b>1단계</b> 자궁저부(태위) · <b>2단계</b> 등/사지(태향) · <b>3단계</b> 선진부·진입 · <b>4단계</b> 태위·굴곡·아두 하강.</div>';
    if (lp.find) h += '<div class="fhr-vitsub fhr-warnline"><b>촉진 소견: ' + esc(leopDesc()) + '</b></div>';
    h += '<div class="fhr-brph' + (leopReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="fhr-note">순서 오류 −2! · 거친 촉진(세게 누름) −2! · 부드럽게 촉진하며 태아 등은 단단하게, 사지는 부드럽게 만져집니다. 두정위는 배꼽 아래, 둔위는 배꼽 위에서 태아 등이 촉지됩니다.</div></div>';
    if (lp.seq.length < 4) {
      var remain = LEOP_ORDER.filter(function (k) { return lp.seq.indexOf(k) < 0 && k !== lp.rubKey; });
      var lpos = { fundus: POS.leop1, sides: POS.leop2, pelvic: POS.leop3, flexion: POS.leop4 };
      LEOP_STEPS_UI.forEach(function (o) {
        if (remain.indexOf(o[0]) < 0) return;
        var pz = lpos[o[0]];
        h += ditem('data-drag', o[0], pz.x, pz.y, ic('handwarm'), o[1], 'fhr-di-leop');
      });
      if (lp.rubKey) {
        var need = 0.25, pc = Math.round(clamp(lp.rub / need, 0, 1) * 100);
        var curNo = lp.seq.length + 1;
        h += dscrub('leop', POS.leopZone.x, POS.leopZone.y, POS.leopZone.rx, POS.leopZone.ry, '<span id="fhr-rubspan">' + curNo + '단계 촉진 — 구역 안을 문지르기 ' + pc + '%</span>', 'fhr-zone-leop-scrub');
      } else {
        h += dzone(POS.leopZone.x, POS.leopZone.y, POS.leopZone.rx, POS.leopZone.ry, '복부 촉진 구역 — ' + (lp.seq.length + 1) + '단계 아이템을 끌어다 문지르기', 'fhr-zone-leop');
      }
      h += dhot('fhr-leop-trap', 'rough', POS.leopRough.x, POS.leopRough.y, bubInner('🚫', '거친 촉진', '세게 누름 · 함정 −2'), 'fhr-bub fhr-bub-bad' + (lp.rough ? ' bad' : ''), '배를 세게 누르며 거친 촉진 — 함정');
    } else if (!lp.find) {
      h += dhot('fhr-leop-find', 'find', POS.leopFind.x, POS.leopFind.y, bubInner('🔍', '촉진 소견 확인', esc(S.position) + ' · 태아 등 ' + esc(S.back) + ' · 아두 하강'), 'fhr-bub', '촉진 소견 확인 — 태위·태향·아두 하강');
    }
    return h;
  }

  /* ── 5/11 태아 등 쪽(PMI) 선정·젤 도포·도플러 탐침 위치 ── */
  function overlayPmi() {
    var pm = S.pmi, h = '';
    var st = (pm.optOk || pm.evOk ? '✓' : '○') + 'PMI ' + (pm.gel ? '✓' : '○') + '젤 ' + (pm.probe ? '✓' : '○') + '탐침 위치 ' + (pm.tight ? '✓' : '○') + '밀착 고정' + (pmiEvType() ? ' ' + (pm.evOk ? '✓' : '○') + '대응' : '');
    var resolved = pmiEvType() ? !!pm.evOk : !!pm.optOk;
    h += '<div class="fhr-card fhr-icard" id="fhr-pmcard"><div class="t">📍 태아 등 쪽(PMI) 선정 · 젤 도포 · 도플러 탐침 위치</div>' +
      '<div class="fhr-wdisp"><small>PMI</small><b id="fhr-pmival">' + (resolved ? esc(pmiSideLabel()) : '—') + '</b><span>' + (resolved ? esc(S.position) + ' · 태아 등 ' + esc(S.back) : '두정위 배꼽 아래 · 둔위 배꼽 위') + '</span></div>' +
      '<div class="fhr-vitsub">PMI 핫스팟 → [초음파 젤]→도플러 탐침 → [도플러 탐침]→태아 등 부위(점선 4곳 중 정답) → [탐침 수직 밀착 고정].</div>';
    if (pmiEvType() && pmiEvRevealed()) {
      h += '<div class="fhr-vitsub fhr-warnline"><b>⚠ ' + esc(pmiEvTitle()) + '</b></div>';
    }
    h += '<div class="fhr-brph' + (pmiReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="fhr-note">태아심음은 태아 등 부위에서 가장 잘 들립니다 — 두정위는 배꼽 아래, 둔위는 배꼽 위 · 젤 없이 탐침을 대면 소리가 잘 들리지 않습니다(−2) · 탐침은 복부에 수직으로 밀착해 고정합니다.</div></div>';
    if (!pmiEvType()) {
      var popts = [['backbelow', POS.pmiBelow], ['backabove', POS.pmiAbove], ['mid', POS.pmiMid], ['opp', POS.pmiOpp]];
      var corr = pmiCorrect();
      PMI_OPTS.forEach(function (o, k) {
        var pz = popts[k][1], good = o[0] === corr, chosen = pm.opt === o[0];
        var cls = 'fhr-bub' + (good ? '' : ' fhr-bub-bad') + (chosen && pm.optOk ? ' on' : '') + (chosen && !pm.optOk ? ' bad' : '');
        h += dhot('fhr-pmi', o[0], pz.x, pz.y, bubInner(good && pm.optOk ? '✓' : (good ? o[3] : '🚫'), o[1], o[2]), cls, o[1] + ' — ' + o[2]);
      });
    }
    if (!pm.gel) {
      h += dzone(POS.probeZone.x, POS.probeZone.y, POS.probeZone.rx, POS.probeZone.ry, '도플러 탐침 — 초음파 젤 바르기', 'fhr-zone-probe');
      h += ditem('data-drag', 'gel', POS.gelItem.x, POS.gelItem.y, ic('gelbottle'), '초음파 젤', 'fhr-di-gel');
    } else {
      h += placedMark(POS.probeZone.x, POS.probeZone.y, 'gelbottle');
    }
    if (pmiEvType() && pmiEvRevealed() && !pm.evOk) {
      h += evHotHTML('fhr-pmi-ev', pmiEvOpts(), pmiEvGood(), pm.ev, pm.evOk, evPos());
    }
    if (!pm.probe) {
      h += ditem('data-drag', 'probe', POS.probeItem.x, POS.probeItem.y, ic('probe'), '도플러 탐침', 'fhr-di-probe');
    }
    if (pm.gel && resolved && (!pmiEvType() || pm.evOk)) {
      if (!pm.probe) {
        var zk = ['zoneLowL', 'zoneLowR', 'zoneUpL', 'zoneUpR'];
        zk.forEach(function (k) { h += dzone(POS[k].x, POS[k].y, POS[k].rx, POS[k].ry, '', 'fhr-zone-pmi fhr-zone-cand'); });
      } else {
        var zz = POS[pm.probeZone || 'zoneLowL'];
        h += placedMark(zz.x, zz.y, 'probe');
        if (!pm.tight) h += dhot('fhr-pmi', 'tight', POS.tightHot.x, POS.tightHot.y, bubInner('📌', '탐침 수직 밀착', '미끄러지지 않게 고정'), 'fhr-bub', '탐침을 복부에 수직으로 밀착해 고정');
        else h += placedMark(POS.tightHot.x, POS.tightHot.y, 'probe');
      }
    }
    return h;
  }

  /* ── 6/11 태아심음 1분 측정·산모 맥박 비교·정상/빈맥/서맥 판별 ── */
  function overlayAusc() {
    var au = S.ausc, h = '';
    var st = (au.listen ? '✓' : '○') + '1분 청진 ' + (au.fhrOk ? '✓' : '○') + 'FHR 측정 ' + (au.radial ? '✓' : '○') + '요골맥박 ' + (au.compare ? '✓' : '○') + '맥박 비교 ' + (au.clsOk ? '✓' : '○') + '판별 ' + (au.evOk ? '✓' : '○') + '대응';
    h += '<div class="fhr-card fhr-icard" id="fhr-aucard"><div class="t">🎧 태아심음 1분 측정 · 산모 맥박 비교 · 판별</div>' +
      '<div class="fhr-wdisp"><small>도플러 표시</small><b id="fhr-fhrval">' + (au.listen ? S.fhr + '<em> 회/분</em>' : '—') + '</b><span>' + (au.fhrOk ? '1분간 청진·측정 ✓' : (au.listen ? '표시 수치에 슬라이더를 맞추세요' : '1분간 청진 후 표시됨') + '') + '</span></div>';
    if (!au.listen) {
      h += holdBtnHTML('listen', '1분간 청진하기', '꾹 누르고 있어야 1분간 청진이 진행돼요', 0);
    } else if (!au.fhrOk) {
      h += sliderHTML('fhr', FHR_MIN, FHR_MAX, au.fhrVal, '태아심박수 슬라이더') +
        '<div class="fhr-vticks"><span>60</span><span>110</span><span>160</span><span>200</span></div>' +
        '<div class="fhr-vitsub">슬라이더로 도플러 표시 수치를 맞추세요 — 현재 <b id="fhr-fhrcur">' + au.fhrVal + '회/분</b> (' + esc(pmiSideLabel()) + ').</div>';
    } else {
      h += '<div class="fhr-vitsub">측정 <b>' + S.fhr + '회/분</b> ✓ — ' + (au.radial ? '산모 요골맥박 ' + S.mhr + '회/분 촉진 ✓' : '산모 요골맥박을 동시에 촉진해 비교하세요') + '</div>';
    }
    if (auscEvType() && auscEvRevealed()) h += '<div class="fhr-vitsub fhr-warnline"><b>⚠ ' + esc(auscEvTitle()) + '</b></div>';
    if (auscAbType() && auscAbRevealed()) h += '<div class="fhr-vitsub fhr-warnline"><b>⚠ ' + esc(auscAbTitle()) + '</b></div>';
    h += '<div class="fhr-brph' + (auscReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="fhr-note">정상 기저 태아심박수는 110~160회/분 — 160회/분 초과는 빈맥, 110회/분 미만은 서맥 · 기계 숫자가 산모 요골맥박과 같으면 모체 맥박이 잡힌 것이 아닌지 비교합니다 · 이상 시 즉시 보고·중재.</div></div>';
    if (au.fhrOk && !au.radial) {
      h += dhot('fhr-ausc', 'radial', POS.radialHot.x, POS.radialHot.y, bubInner('💗', '산모 요골맥박 촉진', '동시에 촉진해 비교'), 'fhr-bub', '산모 요골맥박을 동시에 촉진');
    } else if (au.radial) {
      h += placedMark(POS.radialHot.x, POS.radialHot.y, 'handwarm');
    }
    if (au.radial && !au.compare && !(auscEvType() && auscEvRevealed() && !au.evOk)) {
      h += dhot('fhr-ausc', 'compare', POS.compareHot.x, POS.compareHot.y, bubInner('⚖', '모체 맥박과 비교', '기계 수치 ≠ 산모 맥박 확인'), 'fhr-bub', '기계의 심박수와 산모 맥박이 다른지 비교');
    } else if (au.compare) {
      h += placedMark(POS.compareHot.x, POS.compareHot.y, 'timer');
    }
    if (auscEvType() && auscEvRevealed() && !au.evOk) {
      h += evHotHTML('fhr-ausc-ev', auscEvOpts(), auscEvGood(), au.ev, au.evOk, evPos());
    }
    if (au.compare && !au.clsOk) {
      var cpos = { normal: POS.clsNormal, tachy: POS.clsTachy, brady: POS.clsBrady };
      var ccorr = auscClsCorrect();
      CLS_OPTS.forEach(function (o) {
        var pz = cpos[o[0]], good = o[0] === ccorr, chosen = au.cls === o[0];
        var cls = 'fhr-bub' + (good ? '' : ' fhr-bub-bad') + (chosen && !au.clsOk ? ' bad' : '');
        h += dhot('fhr-cls', o[0], pz.x, pz.y, bubInner(good ? o[3] : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
      });
    }
    if (auscAbType() && auscAbRevealed() && !au.evOk) {
      h += evHotHTML('fhr-ausc-ab', auscAbOpts(), auscAbGood(), au.ev, au.evOk, evPos());
    }
    return h;
  }

  /* ── 7/11 자궁수축 강도·간격·지속시간·CTG 탐촉자 위치·고정 ── */
  function overlayContract() {
    var ct = S.contract, h = '';
    var st = (ct.freqOk ? '✓' : '○') + '빈도 ' + (ct.durOk ? '✓' : '○') + '지속 ' + (ct.cintOk ? '✓' : '○') + '강도 ' + (ct.fhrt ? '✓' : '○') + 'FHR ' + (ct.tocot ? '✓' : '○') + 'TOCO ' + (ct.belt ? '✓' : '○') + '벨트 ' + (ct.strip ? '✓' : '○') + '기록 관찰' + (contractEvType() ? ' ' + (ct.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="fhr-card fhr-icard" id="fhr-ctcard"><div class="t">📈 자궁수축 빈도·지속시간·강도 · CTG 탐촉자</div>' +
      '<div class="fhr-wdisp"><small>수축</small><b id="fhr-ctval">' + ct.freq + '회 · ' + ct.dur + '초</b><span>' + (ct.cintOk ? INT_LABEL[ct.cint] + ' ✓' : (ct.cint ? INT_LABEL[ct.cint] : '강도 —')) + ' / 10분</span></div>';
    if (ct.sub === 'freq') {
      h += sliderHTML('cfreq', FREQ_MIN, FREQ_MAX, ct.freq, '자궁수축 빈도 슬라이더') +
        '<div class="fhr-vticks"><span>1</span><span>5</span><span>10회/10분</span></div>' +
        '<div class="fhr-vitsub">슬라이더로 <b>10분간 자궁수축 빈도</b>를 맞추세요 — 현재 <b id="fhr-freqcur">' + ct.freq + '회/10분</b>.</div>';
    } else if (ct.sub === 'dur') {
      h += sliderHTML('cdur', DUR_MIN, DUR_MAX, ct.dur, '자궁수축 지속시간 슬라이더') +
        '<div class="fhr-vticks"><span>10</span><span>50</span><span>90초</span></div>' +
        '<div class="fhr-vitsub">슬라이더로 <b>수축 지속시간</b>을 맞추세요 — 현재 <b id="fhr-durcur">' + ct.dur + '초</b>.</div>';
    } else if (ct.sub === 'int') {
      h += '<div class="fhr-vitsub">무대의 <b>수축 강도</b> 핫스팟을 고르세요 — 경도 · 중등도 · 강함.</div>';
    } else {
      h += '<div class="fhr-vitsub">[FHR 탐촉자]→태아 등 쪽(점선) · [TOCO 탐촉자]→자궁저부(점선) · [변환기 벨트]→탐촉자 위 → [20~30분 기록 관찰].</div>';
    }
    if (contractEvType() && contractEvRevealed()) h += '<div class="fhr-vitsub fhr-warnline"><b>⚠ ' + esc(contractEvTitle()) + '</b></div>';
    h += '<div class="fhr-brph' + (contractReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="fhr-note">10분간 빈도를 세고 지속시간·강도·이완기 휴식을 확인합니다 · FHR 탐촉자는 태아 등부(PMI), TOCO 탐촉자는 자궁저부에 벨트로 고정하고 20~30분 기록을 관찰합니다 · 옥시토신 빈축(10분 5회 초과)은 즉시 중단·보고합니다.</div></div>';
    if (ct.sub === 'int') {
      var ipos = { mild: POS.intMild, moderate: POS.intMod, strong: POS.intStrong };
      INT_OPTS.forEach(function (o) {
        var pz = ipos[o[0]], good = o[0] === S.cint, chosen = ct.cint === o[0];
        var cls = 'fhr-bub' + (good ? '' : ' fhr-bub-bad') + (chosen && ct.cintOk ? ' on' : '') + (chosen && !ct.cintOk ? ' bad' : '');
        h += dhot('fhr-int', o[0], pz.x, pz.y, bubInner(good && ct.cintOk ? '✓' : (good ? o[3] : '🚫'), o[1], o[2]), cls, o[1] + ' — ' + o[2]);
      });
    } else if (ct.sub === 'ctg') {
      if (!ct.fhrt) {
        h += dzone(POS.fhrZone.x, POS.fhrZone.y, POS.fhrZone.rx, POS.fhrZone.ry, '태아 등 쪽(PMI) — FHR 탐촉자', 'fhr-zone-fhr');
        h += ditem('data-drag', 'fhrt', POS.fhrTransItem.x, POS.fhrTransItem.y, ic('transducer'), 'FHR 탐촉자', 'fhr-di-fhrt');
      } else h += placedMark(POS.fhrZone.x, POS.fhrZone.y, 'transducer');
      if (!ct.tocot) {
        h += dzone(POS.tocoZone.x, POS.tocoZone.y, POS.tocoZone.rx, POS.tocoZone.ry, '자궁저부 — TOCO 탐촉자', 'fhr-zone-toco');
        h += ditem('data-drag', 'tocot', POS.tocoTransItem.x, POS.tocoTransItem.y, ic('transducer'), 'TOCO 탐촉자', 'fhr-di-tocot');
      } else h += placedMark(POS.tocoZone.x, POS.tocoZone.y, 'transducer');
      if (ct.fhrt && ct.tocot) {
        if (!ct.belt) {
          h += dzone(POS.beltZone.x, POS.beltZone.y, POS.beltZone.rx, POS.beltZone.ry, '변환기 벨트 — 두 탐촉자 고정', 'fhr-zone-belt');
          h += ditem('data-drag', 'belt', POS.beltItem.x, POS.beltItem.y, ic('belt'), '변환기 벨트', 'fhr-di-belt');
        } else {
          h += placedMark(POS.beltZone.x, POS.beltZone.y, 'belt');
          if (!ct.strip) {
            h += dhot('fhr-ctg', 'strip', POS.stripHot.x, POS.stripHot.y, bubInner('📉', '20~30분 기록 관찰', '기저 FHR·변동성·수축 파형'), 'fhr-bub', '20~30분 기록을 관찰해 기저 태아심박수·변동성·자궁수축 파형 확인');
          } else {
            h += placedMark(POS.stripHot.x, POS.stripHot.y, 'timer');
            if (contractEvType() && contractEvRevealed() && !ct.evOk) {
              h += evHotHTML('fhr-ct-ev', contractEvOpts(), contractEvGood(), ct.ev, ct.evOk, evPos());
            }
          }
        }
      }
    }
    return h;
  }

  /* ── 8/11 양막파수·질출혈·산모 활력징후 사정 ── */
  function overlayFluid() {
    var fl = S.fluid, h = '';
    var st = (fl.bp ? '✓' : '○') + '혈압 ' + (fl.temp ? '✓' : '○') + '체온·호흡·SpO₂ ' + (fl.amOk ? '✓' : '○') + '양수 양상 ' + (fl.bleedOk ? '✓' : '○') + '질출혈' + (fluidEvType() ? ' ' + (fl.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="fhr-card fhr-icard" id="fhr-flcard"><div class="t">🩸 양막파수 · 양수 양상 · 질출혈 · 활력징후 사정</div>' +
      '<div class="fhr-wdisp"><small>산모 V/S</small><b id="fhr-vsval">' + (fl.bp ? S.vitals.sbp + '/' + S.vitals.dbp : '—') + '</b><span>' + (fl.bp ? 'HR ' + S.vitals.hr + ' · RR ' + S.vitals.rr + ' · BT ' + Number(S.vitals.bt).toFixed(1) + '℃ · SpO₂ ' + S.vitals.spo2 + '%' : '혈압 커프로 측정') + '</span></div>' +
      '<div class="fhr-vitsub">[혈압 커프·혈압계]→산모 팔(점선) → [체온·호흡수·SpO₂ 확인] → <b>양수 양상</b> 핫스팟 → <b>질출혈</b> 핫스팟.</div>';
    if (fluidEvType() && fluidEvRevealed()) h += '<div class="fhr-vitsub fhr-warnline"><b>⚠ ' + esc(fluidEvTitle()) + '</b></div>';
    h += '<div class="fhr-brph' + (fluidReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="fhr-note">양막파수 시 양수의 색·냄새를 확인합니다 — 녹색·끈적이면 태변 착색(태아 저산소), 혈성이면 전치태반 등을 의심합니다 · 질출혈 유무와 양을 확인합니다 · 산모 활력징후(혈압·맥박·호흡·체온·SpO₂)를 사정합니다.</div></div>';
    if (!fl.bp) {
      h += dzone(POS.armZone.x, POS.armZone.y, POS.armZone.rx, POS.armZone.ry, '산모 팔 — 혈압 측정', 'fhr-zone-arm');
      h += ditem('data-drag', 'bp', POS.bpItem.x, POS.bpItem.y, ic('bp'), '혈압 커프·혈압계', 'fhr-di-bp');
    } else h += placedMark(POS.armZone.x, POS.armZone.y, 'bp');
    if (!fl.temp) {
      h += dhot('fhr-fluid', 'temp', POS.tempHot.x, POS.tempHot.y, bubInner('🌡', '체온·호흡수·SpO₂ 확인', '남은 활력징후·자각 증상'), 'fhr-bub', '체온·호흡수·SpO₂와 자각 증상을 확인');
    } else h += placedMark(POS.tempHot.x, POS.tempHot.y, 'timer');
    if (fl.bp && fl.temp && !fl.amOk) {
      var apos = { clear: POS.amClear, meconium: POS.amMec, bloody: POS.amBlood, cloudy: POS.amCloud };
      var acorr = amCorrect();
      AMNIO_OPTS.forEach(function (o) {
        var pz = apos[o[0]], good = o[0] === acorr, chosen = fl.am === o[0];
        var cls = 'fhr-bub' + (good ? '' : ' fhr-bub-bad') + (chosen && !fl.amOk ? ' bad' : '');
        h += dhot('fhr-am', o[0], pz.x, pz.y, bubInner(good ? o[3] : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
      });
    }
    if (fluidEvRevealed() && !fl.evOk) {
      h += evHotHTML('fhr-fl-ev', fluidEvOpts(), fluidEvGood(), fl.ev, fl.evOk, evPos());
    }
    if (fl.amOk && !fl.bleedOk) {
      var bpos = { none: POS.blNone, spotting: POS.blSpot, heavy: POS.blHeavy };
      var bcorr = bleedCorrect();
      BLEED_OPTS.forEach(function (o) {
        var pz = bpos[o[0]], good = o[0] === bcorr, chosen = fl.bleed === o[0];
        var cls = 'fhr-bub' + (good ? '' : ' fhr-bub-bad') + (chosen && !fl.bleedOk ? ' bad' : '');
        h += dhot('fhr-bl', o[0], pz.x, pz.y, bubInner(good ? o[3] : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
      });
    }
    return h;
  }

  /* ── 9/11 비정상 패턴(후기·변동성 감속·태아곤란증) 대응 ── */
  function overlayAbnormal() {
    var ab = S.abnormal, h = '';
    var patLbl = ab.patOk ? ({ normal: '정상(NST 반응성)', brady: '기저 서맥', tachy: '기저 빈맥', late: '후기 감퇴', variable: '변동 감퇴', distress: '태아곤란증' })[patCorrect()] : '—';
    var st = (ab.patOk ? '✓' : '○') + '패턴 판독 ' + (ab.evOk ? '✓' : '○') + '대응 ' + (patIsNormal() ? ((ab.norm1 ? '✓' : '○') + '가속·변동 ' + (ab.norm2 ? '✓' : '○') + '정상 확인') : ((ab.abPos ? '✓' : '○') + '좌측위 ' + (ab.oxygen ? '✓' : '○') + '산소 ' + (ab.iv ? '✓' : '○') + '수액 ' + (ab.report ? '✓' : '○') + '보고'));
    h += '<div class="fhr-card fhr-icard" id="fhr-abcard"><div class="t">🚨 비정상 패턴 판독 · 좌측위·산소·수액·즉시 보고</div>' +
      '<div class="fhr-wdisp"><small>CTG 패턴</small><b id="fhr-patval">' + esc(patLbl) + '</b><span>' + (ab.patOk ? '기저 ' + S.fhr + '회/분 · 변동성 ' + esc(S.variability) : '파형을 판독하세요') + '</span></div>' +
      '<div class="fhr-vitsub">비정상 패턴(후기·변동 감퇴·태아곤란증·기저 서맥/빈맥) → 대응 핫스팟 선택 → [좌측 측위 전환] · [산소 마스크]→얼굴 · [수액세트]→팔 · [즉시 보고]. 정상이면 가속·변동성 확인 후 재평가·기록.</div>';
    if (ab.patOk && !patIsNormal()) h += '<div class="fhr-vitsub fhr-warnline"><b>⚠ ' + esc(patTitle()) + '</b></div>';
    h += '<div class="fhr-brph' + (abnormalReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="fhr-note">비정상 패턴 시 즉시 <b>좌측 측위 전환·산소 공급·수액 준비·담당 즉시 보고</b> — 앙와위 유지·보고 지연·옥시토신 증량은 −2! · 정상(NST 반응성)은 가속·중등도 변동성을 확인하고 재평가·기록합니다.</div></div>';
    if (!ab.patOk) {
      var pp = { normal: POS.patNormal, brady: POS.patBrady, tachy: POS.patTachy, late: POS.patLate, variable: POS.patVariable, distress: POS.patDistress };
      var pcorr = patCorrect();
      PATTERN_OPTS.forEach(function (o) {
        var pz = pp[o[0]], good = o[0] === pcorr, chosen = ab.pat === o[0];
        var cls = 'fhr-bub' + (good ? '' : ' fhr-bub-bad') + (chosen && !ab.patOk ? ' bad' : '');
        h += dhot('fhr-pat', o[0], pz.x, pz.y, bubInner(good ? o[3] : '🚫', o[1], o[2]), cls, o[1] + ' — ' + o[2]);
      });
    } else if (!patIsNormal()) {
      if (!ab.evOk) {
        h += evHotHTML('fhr-ab-ev', RESP_OPTS, 'leftreport', ab.ev, ab.evOk, evPos());
      } else {
        if (!ab.abPos) h += dhot('fhr-ab', 'pos', POS.abPos.x, POS.abPos.y, bubInner('🛌', '좌측 측위 전환', '하대정맥 압박 해소·태아 혈류 개선'), 'fhr-bub', '산모를 좌측 측위로 전환');
        else h += placedMark(POS.abPos.x, POS.abPos.y, 'leftlie');
        if (!ab.oxygen) {
          h += dzone(POS.faceZone.x, POS.faceZone.y, POS.faceZone.rx, POS.faceZone.ry, '산모 얼굴 — 산소 공급', 'fhr-zone-face');
          h += ditem('data-drag', 'mask', POS.maskItem.x, POS.maskItem.y, ic('mask'), '산소 마스크', 'fhr-di-mask');
        } else h += placedMark(POS.faceZone.x, POS.faceZone.y, 'mask');
        if (!ab.iv) {
          h += dzone(POS.ivZone.x, POS.ivZone.y, POS.ivZone.rx, POS.ivZone.ry, '산모 팔 — 수액 준비', 'fhr-zone-iv');
          h += ditem('data-drag', 'iv', POS.ivItem.x, POS.ivItem.y, ic('iv'), '수액세트', 'fhr-di-iv');
        } else h += placedMark(POS.ivZone.x, POS.ivZone.y, 'iv');
        if (!ab.report) h += dhot('fhr-ab', 'report', POS.abReport.x, POS.abReport.y, bubInner('📞', '즉시 보고', '담당 의료진 호출'), 'fhr-bub', '담당에게 즉시 보고');
        else h += placedMark(POS.abReport.x, POS.abReport.y, 'phone');
      }
    } else {
      if (!ab.norm1) h += dhot('fhr-ab-n', 'n1', POS.abNormal1.x, POS.abNormal1.y, bubInner('🔍', '가속·중등도 변동성 확인', 'NST 반응성 — 정상 지표'), 'fhr-bub', '가속과 중등도 변동성 확인');
      else h += placedMark(POS.abNormal1.x, POS.abNormal1.y, 'timer');
      if (ab.norm1 && !ab.norm2) h += dhot('fhr-ab-n', 'n2', POS.abNormal2.x, POS.abNormal2.y, bubInner('✅', '정상 — 재평가·기록', '특이 중재 없음 · 재평가'), 'fhr-bub', '정상 소견 — 재평가 및 기록 확인');
      else if (ab.norm2) h += placedMark(POS.abNormal2.x, POS.abNormal2.y, 'record');
    }
    return h;
  }

  /* ── 10/11 마무리 정리·교육·장비 소독·분리배출·마무리 손위생 ── */
  function overlayFinish() {
    var fi = S.finish, h = '';
    var st = (fi.gelclean ? '✓' : '○') + '젤 닦기 ' + (fi.tidy ? '✓' : '○') + '체위·보온 ' + (fi.edu ? '✓' : '○') + '교육 ' + (fi.equip ? '✓' : '○') + '장비 소독 ' + (fi.waste ? '✓' : '○') + '분리배출 ' + (S.hygList.fin.count > 0 ? '✓' : '○') + '마무리 손위생' + (finishEvType() ? ' ' + (fi.evOk ? '✓' : '○') + '대응' : '');
    h += '<div class="fhr-card fhr-icard" id="fhr-fncard"><div class="t">🗑 마무리 정리·교육·장비 소독·마무리 손위생</div>' +
      '<div class="fhr-vitsub">[알코올 솜]→복부·탐침(젤 닦기) → [체위 정리·보온] → [산모 교육] → [탐촉자·장비 소독] → [사용한 장갑·소모품]→의료폐기물통 → 마무리 손위생(6단계).</div>' +
      '<button type="button" class="fhr-cta fhr-cardbtn' + (S.hygList.fin.count > 0 ? ' done' : '') + '" data-act="fhr-hyg-fin" style="margin-top:4px;width:100%;justify-content:center;">' + (S.hygList.fin.count > 0 ? '마무리 손위생 완료 ✓' : '마무리 손위생 → (물과 비누 6단계)') + '</button>';
    if (finishEvType() && finishEvRevealed()) h += '<div class="fhr-vitsub fhr-warnline"><b>⚠ ' + esc(finishEvTitle()) + '</b></div>';
    h += '<div class="fhr-brph' + (finishReady() ? ' ok' : '') + '">' + esc(st) + '</div>' +
      '<div class="fhr-note">탐침·복부의 젤을 알코올 솜으로 닦아냅니다 · 체위를 편안하게 정리하고 담요로 보온합니다 · 태동 감소·양수 누출·질 출혈·규칙적 진통 시 즉시 보고하도록 교육합니다 · 탐촉자는 소독해 보관합니다(소독 없이 보관 −2) · 사용한 장갑·소모품은 의료폐기물통에 분리배출합니다(일반 쓰레기통 −2) · 마무리 손위생 6단계.</div></div>';
    if (!fi.gelclean) {
      h += dzone(POS.gelZone.x, POS.gelZone.y, POS.gelZone.rx, POS.gelZone.ry, '복부·탐침 — 젤 닦아내기', 'fhr-zone-gel');
      h += ditem('data-drag', 'swabt', POS.swabItem.x, POS.swabItem.y, ic('swab'), '알코올 솜', 'fhr-di-swabt');
    } else h += placedMark(POS.gelZone.x, POS.gelZone.y, 'swab');
    if (!fi.tidy) h += dhot('fhr-fin', 'tidy', POS.fiTidy.x, POS.fiTidy.y, bubInner('🛏', '체위 정리·보온', '편안한 체위 · 담요로 보온'), 'fhr-bub', '체위를 편안하게 정리하고 보온');
    else h += placedMark(POS.fiTidy.x, POS.fiTidy.y, 'leftlie');
    if (!fi.edu) h += dhot('fhr-fin', 'edu', POS.fiEdu.x, POS.fiEdu.y, bubInner('📢', '산모 교육', '태동 감소·양수 누출·질 출혈·규칙적 진통 → 즉시 보고'), 'fhr-bub', '태동 감소·양수 누출·질 출혈·규칙적 진통 시 즉시 보고 교육');
    else h += placedMark(POS.fiEdu.x, POS.fiEdu.y, 'phone');
    if (!fi.equip) h += dhot('fhr-fin', 'equip', POS.fiEquip.x, POS.fiEquip.y, bubInner('🧴', '탐촉자·장비 소독', '소독액·소독 티슈로 소독해 보관'), 'fhr-bub', '탐촉자를 소독액·소독 티슈로 소독해 보관');
    else h += placedMark(POS.fiEquip.x, POS.fiEquip.y, 'sanitizer');
    h += dhot('fhr-fin-trap', 'trap', POS.fiTrap.x, POS.fiTrap.y, bubInner('🚫', '소독 없이 보관', '함정 −2 (교차감염)'), 'fhr-bub fhr-bub-bad', '소독하지 않고 탐촉자를 보관 — 함정');
    h += dhot('fhr-fin-trap', 'trash', POS.trashTrap.x, POS.trashTrap.y, bubInner('🚫', '일반 쓰레기통에 버리기', '함정 −2 (의료폐기물)'), 'fhr-bub fhr-bub-bad' + (fi.trash ? ' bad' : ''), '사용한 장갑·오염 물품을 일반 쓰레기통에 버리기 — 함정');
    if (finishEvType() && finishEvRevealed() && !fi.evOk) {
      h += evHotHTML('fhr-fin-ev', finishEvOpts(), finishEvGood(), fi.ev, fi.evOk, evPos());
    }
    if (!fi.waste) {
      h += dzone(POS.wasteZone.x, POS.wasteZone.y, POS.wasteZone.rx, POS.wasteZone.ry, '의료폐기물통 — 분리배출', 'fhr-zone-mwaste');
      h += ditem('data-drag', 'waste', POS.wasteItem.x, POS.wasteItem.y, ic('gloves'), '사용한 장갑·소모품', 'fhr-di-waste');
    } else h += placedMark(POS.wasteZone.x, POS.wasteZone.y, 'biowaste');
    return h;
  }

  function recordStepCardHTML() {
    return '<div class="fhr-card fhr-icard fhr-recstep" id="fhr-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="fhr-vitsub">주호소(c.c)·임신 주수/태위·레오폴드 소견·FHR bpm/리듬/변동성·산모 맥박 비교·자궁수축 양상·양수/출혈·V/S·이상 소견 보고 여부·산모 반응을 기록하세요.</div>' +
      '<button type="button" class="fhr-cta fhr-cardbtn" data-act="fhr-open-record">간호기록지 작성 →</button></div>';
  }

  function sceneForStep() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep') return cartScene();
    if (id === 'check' || id === 'finish' || id === 'recordstep') return suppliesScene();
    if (id === 'protect') return auscultateScene();
    if (id === 'leopold') return leopoldScene();
    if (id === 'pmi' || id === 'auscultate') return auscultateScene();
    if (id === 'contraction' || id === 'fluid' || id === 'abnormal') return ctgScene();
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
      h += '<div class="fhr-card fhr-rxcard" id="fhr-rxcard">' +
        '<div class="t">📋 처방 · <span class="fhr-rxtp">태아심음</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.dx) + '</div>' +
        '<div class="rxsub rxneed">도플러 태아심음계·초음파 젤·핀아르드 청진기(탯줄청진기)·전자태아감시기(CTG) 탐촉자 2개(FHR·TOCO)·변환기 벨트·시계/타이머·산모 수건·담요·청결 장갑·알코올 솜/소독 티슈·손소독제·간호기록지·산모 활력징후 측정기구 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="fhr-chip fhr-countchip">🧺 담은 물품 <b id="fhr-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[PREP_SLOTS.length - 1];
        h += '<div class="fhr-slot sm" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.short || it.name) + '</b></div>';
      });
    } else if (id === 'check') h += overlayCheck();
    else if (id === 'protect') h += overlayProtect();
    else if (id === 'leopold') h += overlayLeopold();
    else if (id === 'pmi') h += overlayPmi();
    else if (id === 'auscultate') h += overlayAusc();
    else if (id === 'contraction') h += overlayContract();
    else if (id === 'fluid') h += overlayFluid();
    else if (id === 'abnormal') h += overlayAbnormal();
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="fhr-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function checkReady() {
    var c = S.check;
    return S.hygList.main.count > 0 && !!c.askOk && !!c.wri && !!c.explain && !!c.history && !!c.vitals && !!c.rx && (!checkEvType() || !!c.evOk);
  }
  function protectReady() {
    var p = S.protect;
    if (!p.posOk || !p.voided || !p.curtain || !p.blanket || !p.warm) return false;
    if (protectEvType() && !p.evOk) return false;
    return true;
  }
  function leopReady() {
    var l = S.leop;
    if (l.seq.length < 4 || !l.find) return false;
    return LEOP_ORDER.every(function (k) { return !!l.rows[k]; });
  }
  function pmiReady() {
    var p = S.pmi;
    if (pmiEvType()) { if (!p.evOk) return false; } else if (!p.optOk) return false;
    return !!p.gel && !!p.probe && !!p.tight;
  }
  function auscReady() {
    var a = S.ausc;
    if (!a.listen || !a.fhrOk || !a.radial || !a.compare || !a.clsOk) return false;
    if (auscEvType() && !a.evOk) return false;
    if (auscAbType() && !a.evOk) return false;
    return true;
  }
  function contractReady() {
    var c = S.contract;
    if (!c.freqOk || !c.durOk || !c.cintOk || !c.fhrt || !c.tocot || !c.belt || !c.strip) return false;
    if (contractEvType() && !c.evOk) return false;
    return true;
  }
  function fluidReady() {
    var f = S.fluid;
    if (!f.bp || !f.temp || !f.amOk || !f.bleedOk) return false;
    if (fluidEvType() && !f.evOk) return false;
    return true;
  }
  function abnormalReady() {
    var a = S.abnormal;
    if (!a.patOk) return false;
    if (patIsNormal()) return !!a.norm1 && !!a.norm2;
    return !!a.evOk && !!a.abPos && !!a.oxygen && !!a.iv && !!a.report;
  }
  function finishReady() {
    var f = S.finish;
    if (!f.gelclean || !f.tidy || !f.edu || !f.equip || !f.waste) return false;
    if (S.hygList.fin.count < 1) return false;
    if (finishEvType() && !f.evOk) return false;
    return true;
  }
  function paintCta() {
    if (!M) return;
    var i = curStepIdx(), id = STEPS[i].id, h = '';
    if (S.complete) {
      h = '<button type="button" class="fhr-cta sub" data-act="fhr-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      h = '<button type="button" class="fhr-cta" data-act="fhr-prep-done"' + (S.prep.sel.length >= okN ? '' : ' disabled') + '>준비 완료 →</button>';
    } else if (id === 'check') {
      h = '<button type="button" class="fhr-cta' + (checkReady() ? '' : ' alt') + '" data-act="fhr-check-done"' + (S.hygList.main.count > 0 ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'protect') h = '<button type="button" class="fhr-cta' + (protectReady() ? '' : ' alt') + '" data-act="fhr-protect-done">확인 완료 →</button>';
    else if (id === 'leopold') h = '<button type="button" class="fhr-cta' + (leopReady() ? '' : ' alt') + '" data-act="fhr-leop-done">확인 완료 →</button>';
    else if (id === 'pmi') h = '<button type="button" class="fhr-cta' + (pmiReady() ? '' : ' alt') + '" data-act="fhr-pmi-done">확인 완료 →</button>';
    else if (id === 'auscultate') h = '<button type="button" class="fhr-cta' + (auscReady() ? '' : ' alt') + '" data-act="fhr-ausc-done">확인 완료 →</button>';
    else if (id === 'contraction') h = '<button type="button" class="fhr-cta' + (contractReady() ? '' : ' alt') + '" data-act="fhr-contract-done">확인 완료 →</button>';
    else if (id === 'fluid') h = '<button type="button" class="fhr-cta' + (fluidReady() ? '' : ' alt') + '" data-act="fhr-fluid-done">확인 완료 →</button>';
    else if (id === 'abnormal') h = '<button type="button" class="fhr-cta' + (abnormalReady() ? '' : ' alt') + '" data-act="fhr-abnormal-done">확인 완료 →</button>';
    else if (id === 'finish') h = '<button type="button" class="fhr-cta' + (finishReady() ? '' : ' alt') + '" data-act="fhr-finish-done">간호 완료 →</button>';
    else if (id === 'recordstep') h = '<button type="button" class="fhr-cta" data-act="fhr-open-record">간호기록지 작성 →</button>';
    M.refs.cta.innerHTML = h;
  }

  /* ═══════════════════════════════════════════════════════════════
     v2.59.0 — 슬라이더(체위 각도 · 태아심박수 · 자궁수축 빈도/지속) · 홀드(1분 청진) · 루프
     ═══════════════════════════════════════════════════════════════ */
  function sliderFromClient(kind, cx) {
    if (!S) return;
    var tr = document.getElementById('fhr-' + kind + 'track'); if (!tr) return;
    var r = tr.getBoundingClientRect(); if (r.width < 10) return;
    var f = clamp((cx - r.left) / r.width, 0, 1);
    if (kind === 'pos') {
      var v = Math.round(PROT_MIN + f * (PROT_MAX - PROT_MIN));
      S.protect.pos = v; S.protect.posSet = true;
      var el = document.getElementById('fhr-posval'); if (el) el.innerHTML = v + '<em>°</em>';
      var kn = document.getElementById('fhr-posknob'); if (kn) kn.style.left = (f * 100).toFixed(1) + '%';
      var fl = document.getElementById('fhr-posfill'); if (fl) fl.style.width = (f * 100).toFixed(1) + '%';
    } else if (kind === 'fhr') {
      var v2 = Math.round(FHR_MIN + f * (FHR_MAX - FHR_MIN));
      S.ausc.fhrVal = v2; S.ausc.fhrSet = true;
      var el2 = document.getElementById('fhr-fhrcur'); if (el2) el2.textContent = v2 + '회/분';
      var kn2 = document.getElementById('fhr-fhrknob'); if (kn2) kn2.style.left = (f * 100).toFixed(1) + '%';
      var fl2 = document.getElementById('fhr-fhrfill'); if (fl2) fl2.style.width = (f * 100).toFixed(1) + '%';
    } else if (kind === 'cfreq') {
      var v3 = Math.round(FREQ_MIN + f * (FREQ_MAX - FREQ_MIN));
      S.contract.freq = v3; S.contract.freqSet = true;
      var el3 = document.getElementById('fhr-ctval'); if (el3) el3.innerHTML = v3 + '회 · ' + S.contract.dur + '초';
      var el3b = document.getElementById('fhr-freqcur'); if (el3b) el3b.textContent = v3 + '회/10분';
      var kn3 = document.getElementById('fhr-cfreqknob'); if (kn3) kn3.style.left = (f * 100).toFixed(1) + '%';
      var fl3 = document.getElementById('fhr-cfreqfill'); if (fl3) fl3.style.width = (f * 100).toFixed(1) + '%';
    } else if (kind === 'cdur') {
      var v4 = Math.round(DUR_MIN + f * (DUR_MAX - DUR_MIN));
      S.contract.dur = v4; S.contract.durSet = true;
      var el4 = document.getElementById('fhr-ctval'); if (el4) el4.innerHTML = S.contract.freq + '회 · ' + v4 + '초';
      var el4b = document.getElementById('fhr-durcur'); if (el4b) el4b.textContent = v4 + '초';
      var kn4 = document.getElementById('fhr-cdurknob'); if (kn4) kn4.style.left = (f * 100).toFixed(1) + '%';
      var fl4 = document.getElementById('fhr-cdurfill'); if (fl4) fl4.style.width = (f * 100).toFixed(1) + '%';
    }
  }
  function sliderCheck(kind) {
    if (!S) return;
    if (kind === 'pos') {
      var p = S.protect;
      if (!p.posSet) return;
      var ok = p.pos >= PROT_LO && p.pos <= PROT_HI;
      p.posOk = ok;
      if (ok) { fx('tap'); toast('체위 ' + p.pos + '° ✓ — 좌측 경사/반좌위로 하대정맥 압박 예방', 'ok'); }
      else { fx('warn'); toast('좌측 경사 15°~반좌위 45°로 체위를 조정하세요 (현재 ' + p.pos + '°)', 'info'); }
    } else if (kind === 'fhr') {
      var a = S.ausc;
      if (!a.fhrSet) return;
      var ok2 = Math.abs(Number(a.fhrVal) - Number(S.fhr)) <= FHR_TOL;
      a.fhrOk = ok2;
      if (ok2) { fx('tap'); toast('태아심박수 ' + S.fhr + '회/분 ✓ — 산모 맥박과 비교·판별을 진행하세요', 'ok'); }
      else { fx('warn'); toast('도플러 표시(' + S.fhr + '회/분)와 다릅니다 — 슬라이더를 다시 맞추세요 (현재 ' + a.fhrVal + '회/분)', 'info'); }
    } else if (kind === 'cfreq') {
      var c1 = S.contract;
      if (!c1.freqSet) return;
      var ok3 = Math.abs(Number(c1.freq) - Number(S.cfreq)) <= FREQ_TOL;
      c1.freqOk = ok3;
      if (ok3) { fx('tap'); toast('자궁수축 빈도 ' + c1.freq + '회/10분 ✓ — 이제 지속시간을 맞추세요', 'ok'); c1.sub = 'dur'; }
      else { fx('warn'); toast('10분간 자궁수축 빈도가 다릅니다 — 다시 세어 보세요 (현재 ' + c1.freq + '회)', 'info'); }
    } else if (kind === 'cdur') {
      var c2 = S.contract;
      if (!c2.durSet) return;
      var ok4 = Math.abs(Number(c2.dur) - Number(S.cdur)) <= DUR_TOL;
      c2.durOk = ok4;
      if (ok4) { fx('tap'); toast('수축 지속시간 ' + c2.dur + '초 ✓ — 이제 수축 강도를 고르세요', 'ok'); c2.sub = 'int'; }
      else { fx('warn'); toast('수축 지속시간이 다릅니다 — 다시 측정해 맞추세요 (현재 ' + c2.dur + '초)', 'info'); }
    }
    paintOverlay(); paintCta(); instRefresh();
  }
  function holdRelease(silent) {
    if (!S || !S.hold) return;
    var hk = S.hold.k; S.hold = null;
    var reset = false;
    if (hk === 'listen' && S.ausc && !S.ausc.listen) { S.ausc.listenT = 0; reset = true; if (!silent) toast('꾹 누르고 있어야 1분간 청진이 진행돼요 — 1초 이상 유지', 'info'); }
    var hb = document.getElementById('fhr-hold-btn'); if (hb) hb.classList.remove('holding');
    var dhb = document.querySelector('.fhr-dhot.holding'); if (dhb) dhb.classList.remove('holding');
    if (reset) { paintOverlay(); instRefresh(); }
  }
  function updateLive(dt) {
    if (!S || !M) return;
    dt = dt || 0;
    if (!S.hold) return;
    var hk = S.hold.k, sid = STEPS[curStepIdx()].id;
    if (hk === 'listen') {
      if (sid !== 'auscultate' || S.ausc.listen) { S.hold = null; return; }
      S.ausc.listenT = Math.min(LISTEN_HOLD, (S.ausc.listenT || 0) + dt);
      var b = document.getElementById('fhr-hold-bar'); if (b) b.style.width = Math.round(S.ausc.listenT / LISTEN_HOLD * 100) + '%';
      if (S.ausc.listenT >= LISTEN_HOLD) {
        S.hold = null; S.ausc.listen = true; fx('tap');
        toast('1분간 청진 완료 ✓ — 도플러 표시 ' + S.fhr + '회/분, 슬라이더를 맞추세요', 'ok');
        paintOverlay(); paintCta(); instRefresh();
      }
    }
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
        '<div class="fhr-hyg-frame" id="fhr-hyg-frame" data-method="' + esc(hy.method || 'soap') + '">' +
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
        '<div class="fhr-emr-row"><span>임신 주수·태위</span><b>임신 ' + S.weeks + '주 · ' + esc(S.gtp) + ' · ' + esc(S.position) + ' · 태아 등 ' + esc(S.back) + '</b></div></div>' +
      '<div class="fhr-emr-sec"><div class="h">처방 · 분만·태아심음 청진 기준</div>' +
        '<div class="fhr-emr-rx">' + esc(S.rxText) + '</div>' +
        (e.order ? '<div class="fhr-emr-row" style="margin-top:4px;"><span>처방</span><b>' + esc(e.order) + '</b></div>' : '') +
        (e.note ? '<div class="fhr-emr-row"><span>메모</span><b>' + esc(e.note) + '</b></div>' : '') +
        '<div class="fhr-emr-row"><span>손위생·산모 확인</span><b>물과 비누로 손위생 6단계 → “성함이 어떻게 되세요?” 개방형 질문 → 입원팔찌·등록번호를 처방지와 대조 → 목적·절차 설명, 손 들기 수신호 약속, 임신 주수·산과력(GTPAL)·파막/출혈/태동·진통·자각 증상 사정, 산모 활력징후 측정, 처방·태위 확인 (검사 거부·불안 시 설명·프라이버시·동의)</b></div>' +
        '<div class="fhr-emr-row"><span>물품 준비</span><b>도플러 태아심음계·초음파 젤·핀아르드 청진기(탯줄청진기)·전자태아감시기(CTG) 탐촉자 2개(FHR·TOCO)·변환기 벨트·시계/타이머·산모 수건·담요·청결 장갑·알코올 솜/소독 티슈·손소독제·간호기록지·산모 활력징후 측정기구 (함정: 차가운/유성 윤활제·미소독 탐촉자·성인용 청진기 단독)</b></div>' +
        '<div class="fhr-emr-row"><span>프라이버시·체위</span><b>커튼·스크린으로 프라이버시 보호 · 방광 비우기 안내 · 좌측 경사(15°) 측와위 또는 반좌위(30~45°)로 체위 조정(앙와위 저혈압 예방 — 어지럼·혈압 저하 시 즉시 좌측위 전환·활력징후 확인·보고) · 담요로 보온·복부 최소 노출 · 손 비벼 따뜻하게</b></div>' +
        '<div class="fhr-emr-row"><span>레오폴드 4단계</span><b>1단계 자궁저부(태위) → 2단계 등/사지(태향) → 3단계 선진부/진입 → 4단계 태위·굴곡·아두 하강 순서로 부드럽게 촉진 · 태아 등은 단단하게, 사지는 부드럽게 촉지 — 순서 오류·거친 촉진 금지</b></div>' +
        '<div class="fhr-emr-row"><span>태아 등 쪽(PMI)·젤·도플러</span><b>두정위는 배꼽 아래, 둔위는 배꼽 위의 태아 등 쪽(PMI) 선정 · 탐침에 수용성 초음파 젤을 발라(젤 미도포 금지) 태아 등 부위에 수직으로 밀착 고정 · 소리가 잘 안 들리면 레오폴드로 태아 등부를 재확인</b></div>' +
        '<div class="fhr-emr-row"><span>태아심음 1분 측정·판별</span><b>태아 등 쪽에서 1분간 청진하며 도플러 표시를 확인 · 동시에 산모 요골맥박을 촉진해 비교(기계 수치와 같으면 모체 맥박 혼동 확인) · 정상 기저 110~160회/분, 160 초과 빈맥, 110 미만 서맥 — 서맥·빈맥 시 좌측위·산소/수액 준비·즉시 보고</b></div>' +
        '<div class="fhr-emr-row"><span>자궁수축·CTG</span><b>10분간 자궁수축 빈도·지속시간·강도와 이완기 휴식을 사정 · FHR 탐촉자는 태아 등부(PMI), TOCO 탐촉자는 자궁저부에 위치해 변환기 벨트로 고정 · 20~30분 기록을 관찰해 기저 FHR·변동성·수축 파형 확인 · 옥시토신 빈축(10분 5회 초과) 시 즉시 중단·좌측위·산소/수액·보고</b></div>' +
        '<div class="fhr-emr-row"><span>양막파수·질출혈·V/S</span><b>양막파수 여부와 양수 색(투명·태변 착색·혈성·혼탁) 확인 · 질출혈 유무·양 확인 · 산모 활력징후(혈압·맥박·호흡·체온·SpO₂)와 두통·시야·상복부 통증 사정 · 태변 착색 양수 시 측위·산소/수액·담당/신생아팀 준비·재평가 · 임신성 고혈압(≥160/110) 시 재측정·증상 사정·즉시 보고</b></div>' +
        '<div class="fhr-emr-row"><span>비정상 패턴 대응</span><b>정상(NST 반응성)은 가속·중등도 변동성 확인 후 재평가·기록 · 후기 감퇴·변동 감퇴·태아곤란증·기저 서맥/빈맥은 즉시 좌측 측위 전환·산소 공급·수액 준비·담당 즉시 보고(앙와위 유지·보고 지연·옥시토신 증량 금지)</b></div>' +
        '<div class="fhr-emr-row"><span>마무리</span><b>탐침·복부 젤을 알코올 솜으로 닦기 · 체위 정리·보온 · 태동 감소·양수 누출·질 출혈·규칙적 진통 시 즉시 보고 교육 · 탐촉자 소독·보관(소독 없이 보관 금지) · 사용한 장갑·소모품 의료폐기물통 분리배출(일반 쓰레기통 금지) · 마무리 손위생 6단계 · 간호기록지</b></div></div>' +
      '</div>';
  }
  function ccLine() {
    var c = String((S.patient && S.patient.cc) || '').trim();
    if (/호소함/.test(c)) return c;
    return c + ' 호소함 — 분만·태아심음 청진 시행';
  }
  function leopDesc() {
    return '레오폴드 4단계 촉진 — ' + S.position + ', 태아 등 ' + S.back + '에서 단단하게 촉지, 아두 하강 ' + S.descent + ', 굴곡 확인 · PMI ' + pmiSideLabel();
  }
  function fhrDesc() {
    var base = S.fhr + '회/분 · ' + S.rhythm + ' · 변동성 ' + S.variability;
    if (S.late) return S.fhr + '회/분 — 수축 후 후기 감퇴, 옥시토신 중단·좌측 측위·산소/수액·담당 즉시 보고';
    if (S.variable) return S.fhr + '회/분 — 변동 감퇴, 좌측 측위·산소/수액·재평가·담당 즉시 보고';
    if (S.brady && S.meconium) return S.fhr + '회/분 · ' + S.rhythm + ' · 변동성 ' + S.variability + ' — 태변 착색 양수와 함께 기저 서맥(<110회/분)·태아곤란증, 즉시 측위·산소/수액·담당 및 신생아팀 준비·재평가';
    if (S.brady) return S.fhr + '회/분 · ' + S.rhythm + ' · 변동성 ' + S.variability + ' — 110회/분 미만(태아 서맥), 좌측 측위·산소/수액 준비·자궁수축/출혈 확인·담당 즉시 보고';
    if (S.tachy) return S.fhr + '회/분 · ' + S.rhythm + ' — 160회/분 초과(태아 빈맥), 산모 혈압 ' + S.vitals.sbp + '/' + S.vitals.dbp + '·두통·시야·상복부 통증 사정·담당 즉시 보고';
    return base + ' — 정상 범위(110~160회/분)';
  }
  function maternalDesc() {
    return '산모 요골맥박 ' + S.mhr + '회/분 — 태아심박수 ' + S.fhr + '회/분과 동시 비교해 구별됨';
  }
  function contractionDesc() {
    var s = S.contraction + ' (빈도 ' + S.cfreq + '회/10분 · 지속 ' + S.cdur + '초 · 강도 ' + INT_LABEL[S.cint] + ') · 양수 ' + S.amniotic;
    if (S.cord) return s + ' — 제대탈출 의심: 무릎-가슴 자세·제대 밀어 올림·응급 보고';
    if (S.meconium) return s + ' — 태변 착색 양수: 측위·산소/수액·담당/신생아팀 준비·재평가';
    if (S.oxytocin) return s + ' — 옥시토신 빈축: 점적 중단·좌측위·산소/수액·즉시 보고';
    return s + ' — 빈도·기간·강도·이완기 휴식 확인, 제대탈출 없음';
  }
  function ctgDesc() {
    return 'FHR 탐촉자 태아 등부(PMI)·TOCO 탐촉자 자궁저부 벨트 고정 · 20~30분 기록 관찰 · 기저 110~160회/분·변동성·수축 파형 확인';
  }
  function fluidDesc() {
    return '양막파수 — 양수 ' + S.amniotic + ' · 질출혈 없음 · 산모 ' + vitalsText();
  }
  function reportDesc() {
    if (S.tachy) return '태아 빈맥(>160회/분)+중증 고혈압 보고 — 재측정·혈압/두통/시야/상복부 통증 사정·담당 즉시 보고';
    if (S.late) return '후기 감퇴·빈축 보고 — 옥시토신 중단·좌측위·산소/수액·담당 즉시 보고';
    if (S.meconium) return '태변 착색 양수·태아 서맥 보고 — 측위·산소/수액·담당 및 신생아팀 준비·재평가';
    if (S.brady) return '태아 서맥(<110회/분) 보고 — 좌측위·산소/수액 준비·자궁수축/출혈 확인·담당 즉시 보고';
    if (S.variable) return '변동 감퇴 보고 — 좌측위·산소/수액·재평가·담당 즉시 보고';
    if (S.cord) return '제대탈출 응급 보고 — 무릎-가슴 자세·제대 밀어 올림·응급팀 호출';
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
    if (S.meconium) return '양수 태변 착색(녹색·끈적)·태아심박 ' + S.fhr + '회/분 — 측위·산소/수액·담당 및 신생아팀 준비·재평가';
    if (S.brady) return '태아심박 ' + S.fhr + '회/분 — 좌측 측위 전환·산소/수액 준비·자궁수축/출혈 확인·담당 즉시 보고, 이상 반응 관찰 중';
    if (S.variable) return '변동 감퇴 — 좌측 측위·산소/수액 준비·재평가 후 담당 즉시 보고, 이상 반응 관찰 중';
    if (S.cord) return '제대탈출 의심 — 무릎-가슴 자세·제대 밀어 올림·응급팀 호출, 이상 반응 관찰 중';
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
          '<div class="fhr-rec-field"><span>양수 · 질출혈 · 산모 V/S</span><b>' + esc(fluidDesc()) + '</b></div>' +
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
    var h = '<div class="fhr-cover" id="fhr-res-cover"><div class="fhr-result">' +
      '<div class="fhr-res-top">' +
        '<div class="fhr-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="fhr-res-title"><div class="k">확장 임상 술기 27번 · 분만·태아심음 청진</div><h2>27 분만·태아심음 청진</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="fhr-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="fhr-res-body">' +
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

  /* ═══════════════════════════════════════════════════════════════
     단계 전환 · 완료 · 결과
     ═══════════════════════════════════════════════════════════════ */
  function enterStep(i) {
    i = clamp(Number(i) || 0, 0, 10);
    S.stepIdx = i; S.phase = i === 0 ? 'prep' : 'run'; S.armed = null; S.drag = null; S.hold = null; S.emrOpen = false; S.complete = null;
    var id = STEPS[i].id;
    if (id === 'check') S.check = newCheck();
    if (id === 'protect') S.protect = newProtect();
    if (id === 'leopold') S.leop = newLeop();
    if (id === 'pmi') S.pmi = newPmi();
    if (id === 'auscultate') S.ausc = newAusc();
    if (id === 'contraction') S.contract = newContract();
    if (id === 'fluid') S.fluid = newFluid();
    if (id === 'abnormal') S.abnormal = newAbnormal();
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(27, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(), aborted: '',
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
    if (S.done) return;
    if (t.closest && t.closest('.fhr-tray-item')) return;
    var i = curStepIdx(), id = STEPS[i].id;
    /* ── 무대 드래그 아이템 ── */
    var di = t.closest && t.closest('.fhr-ditem');
    if (di) {
      if (S.complete) return;
      var dk = di.getAttribute('data-drag');
      if (dk) { S.drag = { mode: 'ditem', k: dk, x0: e.clientX, y0: e.clientY, moved: false, icon: dragIcon(dk) }; try { e.preventDefault(); } catch (erJ) {} return; }
    }
    /* ── 문지름 구역 (레오폴드 촉진) ── */
    var scz = t.closest && t.closest('.fhr-scrubzone');
    if (scz) {
      var sk = scz.getAttribute('data-scrub');
      if (sk === 'leop') {
        if (!S.leop.rubKey) return;
        var uvS0 = uvFromClient(e.clientX, e.clientY);
        S.drag = { mode: 'scrub', kind: 'leop', lu: uvS0 ? uvS0.u : null, lv: uvS0 ? uvS0.v : null };
        try { e.preventDefault(); } catch (erS) {}
      }
      return;
    }
    /* ── 홀드 버튼 (1분간 청진) ── */
    var hb = t.closest && t.closest('.fhr-holdbtn, .fhr-dhot[data-hold]');
    if (hb) {
      if (S.complete) return;
      S.hold = { k: hb.getAttribute('data-hold'), id: e.pointerId == null ? 1 : e.pointerId };
      hb.classList.add('holding');
      try { e.preventDefault(); } catch (erH) {}
      return;
    }
    /* ── 슬라이더 (체위 각도 · 태아심박수 · 수축 빈도/지속) ── */
    var slEl = t.closest && t.closest('.fhr-vknob, .fhr-vtrack');
    if (slEl) {
      var m0 = /^fhr-([a-z]+)track$/.exec(slEl.id || '');
      var kind = slEl.getAttribute('data-sl') || (m0 ? m0[1] : '');
      if (kind === 'pos') {
        if (id !== 'protect' || S.protect.posOk) return;
        S.drag = { mode: 'sl', kind: kind };
        sliderFromClient(kind, e.clientX);
        try { e.preventDefault(); } catch (erN) {}
        return;
      }
      if (kind === 'fhr') {
        if (id !== 'auscultate' || !S.ausc.listen || S.ausc.fhrOk) return;
        S.drag = { mode: 'sl', kind: kind };
        sliderFromClient(kind, e.clientX);
        try { e.preventDefault(); } catch (erN2) {}
        return;
      }
      if (kind === 'cfreq') {
        if (id !== 'contraction' || S.contract.sub !== 'freq' || S.contract.freqOk) return;
        S.drag = { mode: 'sl', kind: kind };
        sliderFromClient(kind, e.clientX);
        try { e.preventDefault(); } catch (erN3) {}
        return;
      }
      if (kind === 'cdur') {
        if (id !== 'contraction' || S.contract.sub !== 'dur' || S.contract.durOk) return;
        S.drag = { mode: 'sl', kind: kind };
        sliderFromClient(kind, e.clientX);
        try { e.preventDefault(); } catch (erN4) {}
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
  function scrubLeopMove(uv) {
    var lp = S.leop, d = S && S.drag;
    if (!lp || !d || d.kind !== 'leop' || !lp.rubKey) return;
    if (!inZone(uv.u, uv.v, POS.leopZone)) { d.lu = null; return; }
    if (d.lu == null) { d.lu = uv.u; d.lv = uv.v; return; }
    var dist = Math.hypot(uv.u - d.lu, uv.v - d.lv);
    d.lu = uv.u; d.lv = uv.v;
    if (dist < 0.002) return;
    lp.rub = Math.min(0.25, (lp.rub || 0) + dist);
    var pc = Math.round(clamp(lp.rub / 0.25, 0, 1) * 100);
    var bar = document.getElementById('fhr-leop-bar'); if (bar) bar.style.width = pc + '%';
    var sp = document.getElementById('fhr-rubspan'); if (sp) sp.textContent = (lp.seq.length + 1) + '단계 촉진 — 구역 안을 문지르기 ' + pc + '%';
    if (lp.rub >= 0.25 - 1e-6) {
      var key = lp.rubKey; lp.seq.push(key); lp.rows[key] = true; lp.rubKey = ''; lp.rub = 0;
      fx('hyg_scrub');
      var nm = ''; LEOP_STEPS_UI.forEach(function (o) { if (o[0] === key) nm = o[1]; });
      toast('레오폴드 ' + lp.seq.length + '단계(' + nm + ') 촉진 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh();
    }
  }
  function onPointerMoveWin(e) {
    if (!M || !S) return;
    if (S.drag && S.drag.mode === 'hyg') { hygMove(e.clientX, e.clientY); return; }
    if (S.drag && S.drag.mode === 'sl') { sliderFromClient(S.drag.kind, e.clientX); return; }
    if (S.drag && S.drag.mode === 'scrub') {
      var uvS = uvFromClient(e.clientX, e.clientY); if (!uvS) return;
      scrubLeopMove(uvS);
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
    if (act === 'fhr-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'fhr-exit-stay') { stayInSim(); return; }
    if (act === 'fhr-exit-leave') { exitToHome(); return; }
    if (act === 'fhr-count-skip') { skipCountdown(); return; }
    if (act === 'fhr-retry') { retry(); return; }
    if (act === 'fhr-exit') { exitToHome(); return; }
    if (act === 'fhr-hyg') {
      var mth = el ? el.getAttribute('data-m') : 'soap';
      if (id === 'check') openHyg('main', mth);
      else if (id === 'finish') openHyg('fin', mth);
      else toast('이 단계에서는 상단 손위생 버튼이 필요하지 않아요', 'info');
      return;
    }
    if (act === 'fhr-hyg-fin') { if (id !== 'finish') return; openHyg('fin', 'soap'); return; }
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
    if (act === 'fhr-ask') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
      var ak = el.getAttribute('data-k'); S.check.ask = ak;
      if (ak === 'open') { S.check.askOk = true; fx('tap'); toast('개방형 질문 ✓ — “성함이 어떻게 되세요?”', 'ok'); }
      else { S.check.askOk = false; addErr('ask-closed', '폐쇄형 질문 — “OOO 님이세요?”라고 물으면 동명이인·산모 오인을 막을 수 없습니다. 개방형 질문으로 성함을 확인합니다 (−2)', 'ask-closed', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-ck') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
      var ck = el.getAttribute('data-k');
      if (S.check[ck]) return;
      S.check[ck] = true; fx('tap');
      if (ck === 'explain') toast('목적·절차·손 들기 수신호 약속 ✓ — 불편하면 손을 들도록 안내', 'ok');
      else if (ck === 'history') toast('임신 ' + S.weeks + '주 · ' + S.gtp + ' · 파막/출혈/태동·진통 양상 확인 ✓', 'ok');
      else if (ck === 'vitals') { if (S.pih) toast('⚠ ' + vitalsText() + ' — 산모 혈압 ' + S.vitals.sbp + '/' + S.vitals.dbp + ' 중증 고혈압!', 'warn'); else toast('산모 활력징후 ✓ — ' + vitalsText(), 'ok'); }
      else if (ck === 'rx') toast('처방 확인 ✓ — 태아심음 청진 · ' + S.position + ' · 태아 등 ' + S.back, 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-ev') {
      if (id !== 'check' || !checkEvType()) return;
      if (S.hygList.main.count < 1) { toast('먼저 손위생을 수행하세요 — 상단 [물과 비누]·[손소독제]', 'info'); return; }
      if (!checkEvRevealed()) return;
      var ek = el.getAttribute('data-k'); S.check.ev = ek;
      if (ek === checkEvGood()) {
        S.check.evOk = true; fx('ok');
        toast('검사 목적·통증 없음 설명 · 프라이버시 보호 · 동의 후 시행 ✓', 'ok');
      } else {
        S.check.evOk = false;
        var emsg;
        if (ek === 'force') emsg = '강제로 탐침을 댐 — 거부·불안이 커집니다. 검사 목적과 통증이 없음을 설명하고 프라이버시를 지키며 동의를 얻습니다 (−2)';
        else if (ek === 'noexplain') emsg = '설명 없이 진행함 — 동의가 필요합니다. 목적·절차를 설명하고 동의를 얻어 시행합니다 (−2)';
        else emsg = '검사를 취소하고 나감 — 검사 목적·통증 없음을 설명하고 대안을 안내합니다 (−2)';
        addErr('check-ev-wrong', emsg, 'check-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '손위생 누락 — 산모 확인 전 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'check-hyg', 2); return; }
      if (!S.check.askOk) { addErr('check-ask', '산모 확인(개방형 질문) 누락 — “성함이 어떻게 되세요?”라고 개방형으로 물어 입원팔찌·등록번호를 대조해야 합니다 (−2)', 'check-ask', 2); return; }
      if (!S.check.wri) { addErr('check-band', '입원팔찌↔처방 대조 누락 — 입원팔찌를 처방 대조 구역으로 끌어다 성명·등록번호를 대조해야 합니다 (−2)', 'check-band', 2); return; }
      var cmiss = [];
      if (!S.check.explain) cmiss.push('목적·절차 설명'); if (!S.check.history) cmiss.push('임신 주수·산과력·증상 사정');
      if (!S.check.vitals) cmiss.push('산모 활력징후·자각증상'); if (!S.check.rx) cmiss.push('처방·태위 확인');
      if (cmiss.length) { addErr('check-miss', '설명·사정 누락 — ' + cmiss.join(' · ') + ' (−2)', 'check-miss', 2); return; }
      if (checkEvType() && !S.check.evOk) { addErr('check-ev', '검사 거부·불안 대응 누락 — 검사 목적·통증 없음을 설명하고 프라이버시를 지키며 동의를 얻어 시행해야 합니다 (−2)', 'check-ev', 2); return; }
      completeStep('손위생·산모 확인·설명·임신력/증상 사정 완료'); return;
    }
    /* ── 3/11 프라이버시·방광 비우기·측와위/반좌위 체위·보온 ── */
    if (act === 'fhr-prot') {
      if (id !== 'protect') return;
      var pk = el.getAttribute('data-k');
      if (S.protect[pk === 'void' ? 'voided' : 'warm']) return;
      if (pk === 'void') { S.protect.voided = true; fx('tap'); toast('방광 비우기 안내 ✓ — 검사 전 배뇨를 유도', 'ok'); }
      else { S.protect.warm = true; fx('tap'); toast('손 비벼 따뜻하게 ✓ — 차가운 손으로 촉진하지 않도록 준비', 'ok'); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-prot-ev') {
      if (id !== 'protect' || !protectEvType()) return;
      if (!protectEvRevealed()) return;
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
    if (act === 'fhr-protect-done') {
      if (id !== 'protect') return;
      if (!S.protect.posOk) { addErr('protect-pos', '체위 조정 오류 — 좌측 경사(15°) 측와위 또는 반좌위(30~45°)로 조정해야 합니다 (현재 ' + S.protect.pos + '°) (−2)', 'protect-pos', 2); return; }
      if (protectEvType() && !S.protect.evOk) { addErr('protect-ev-miss', '앙와위 저혈압 대응 누락 — 즉시 좌측위로 전환하고 활력징후를 확인해 담당에게 보고해야 합니다 (−2)', 'protect-ev-miss', 2); return; }
      var pm2 = [];
      if (!S.protect.voided) pm2.push('방광 비우기 안내'); if (!S.protect.curtain) pm2.push('프라이버시(커튼·스크린)');
      if (!S.protect.blanket) pm2.push('담요 보온'); if (!S.protect.warm) pm2.push('손 비벼 따뜻하게');
      if (pm2.length) { addErr('protect-miss', '프라이버시·방광 비우기·보온 누락 — ' + pm2.join(' · ') + ' (−2)', 'protect-miss', 2); return; }
      completeStep('프라이버시·방광 비우기·측와위/반좌위 체위·보온 완료'); return;
    }
    /* ── 4/11 레오폴드 4단계 촉진 ── */
    if (act === 'fhr-leop-trap') {
      if (id !== 'leopold') return;
      S.leop.rough = true;
      addErr('leop-rough', '거친 촉진 — 배를 세게 누르면 산모 통증·자궁수축 유발과 태아 손상 위험이 있습니다. 부드럽게 촉진합니다 (−2)', 'leop-rough', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-leop-find') {
      if (id !== 'leopold') return;
      if (S.leop.seq.length < 4 || S.leop.find) return;
      S.leop.find = true; fx('tap');
      toast('촉진 소견 ✓ — ' + S.position + ' · 태아 등 ' + S.back + ' · 아두 하강 ' + S.descent, 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-leop-done') {
      if (id !== 'leopold') return;
      if (S.leop.seq.length < 4) { addErr('leop-miss', '레오폴드 4단계 촉진 누락 — ' + (S.leop.seq.length + 1) + '단계 촉진이 남았습니다 (−2)', 'leop-miss', 2); return; }
      if (!S.leop.find) { addErr('leop-find', '촉진 소견 확인 누락 — 태위·태향·아두 하강을 확인해야 합니다 (−2)', 'leop-find', 2); return; }
      completeStep('레오폴드 4단계 촉진·태위/태향·아두 하강 확인 완료'); return;
    }
    /* ── 5/11 태아 등 쪽(PMI) 선정·젤 도포·도플러 탐침 위치 ── */
    if (act === 'fhr-pmi-ev') {
      if (id !== 'pmi' || !pmiEvType()) return;
      if (!pmiEvRevealed()) return;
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
    if (act === 'fhr-pmi') {
      if (id !== 'pmi') return;
      var pmk = el.getAttribute('data-k');
      if (pmk === 'tight') {
        if (!S.pmi.probe || S.pmi.tight) return;
        S.pmi.tight = true; fx('tap'); toast('탐침 수직 밀착 고정 ✓ — 미끄러지지 않게 고정', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (pmiEvType()) return;
      S.pmi.opt = pmk;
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
    if (act === 'fhr-pmi-done') {
      if (id !== 'pmi') return;
      if (pmiEvType()) {
        if (!S.pmi.evOk) { addErr('pmi-ev-miss', '탐침 위치 재확인 대응 누락 — 레오폴드로 태아 등부를 다시 확인해 탐침을 댑니다 (−2)', 'pmi-ev-miss', 2); return; }
      } else if (!S.pmi.optOk) {
        if (S.pmi.opt) addErr('pmi-miss', 'PMI 선택 오류 — 두정위는 배꼽 아래, 둔위는 배꼽 위 태아 등 쪽(PMI)입니다 (−2)', 'pmi-miss', 2);
        else addErr('pmi-none', 'PMI 선정 누락 — 두정위는 배꼽 아래, 둔위는 배꼽 위 태아 등 쪽(PMI)을 선택해야 합니다 (−2)', 'pmi-none', 2);
        return;
      }
      if (!S.pmi.gel) { addErr('pmi-gel', '초음파 젤 도포 누락 — [초음파 젤]을 도플러 탐침으로 끌어다 발라야 합니다 (−2)', 'pmi-gel', 2); return; }
      if (!S.pmi.probe) { addErr('pmi-probe', '도플러 탐침 위치 누락 — 탐침을 태아 등 쪽(PMI) 부위로 끌어다 대야 합니다 (−2)', 'pmi-probe', 2); return; }
      if (!S.pmi.tight) { addErr('pmi-tight', '탐침 밀착 고정 누락 — 탐침을 복부에 수직으로 밀착해 고정해야 합니다 (−2)', 'pmi-tight', 2); return; }
      completeStep('태아 등 쪽(PMI) 선정·젤 도포·도플러 탐침 위치 완료'); return;
    }
    /* ── 6/11 태아심음 1분 측정·산모 맥박 비교·판별 ── */
    if (act === 'fhr-ausc') {
      if (id !== 'auscultate') return;
      var auk = el.getAttribute('data-k');
      if (auk === 'radial') {
        if (S.ausc.radial || !S.ausc.fhrOk) return;
        S.ausc.radial = true; fx('tap'); toast('산모 요골맥박 ' + S.mhr + '회/분 촉진 ✓ — 기계 수치와 비교하세요', 'ok');
      } else if (auk === 'compare') {
        if (S.ausc.compare || !S.ausc.radial) return;
        S.ausc.compare = true; fx('tap');
        if (auscEvType()) toast('⚠ 도플러 표시와 산모 요골맥박이 모두 ' + S.mhr + '회/분 — 모체 맥박이 잡혔는지 확인!', 'warn');
        else toast('기계 수치와 산모 맥박 비교 ✓ — 태아 ' + S.fhr + '회/분(산모 ' + S.mhr + '회/분) 구별됨', 'ok');
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-cls') {
      if (id !== 'auscultate') return;
      var ck2 = el.getAttribute('data-k'); S.ausc.cls = ck2;
      if (ck2 === auscClsCorrect()) {
        S.ausc.clsOk = true; fx('tap');
        if (ck2 === 'normal') toast('판별 ✓ — 정상 110~160회/분', 'ok');
        else if (ck2 === 'brady') toast('판별 ✓ — 태아 서맥(<110회/분)!', 'warn');
        else toast('판별 ✓ — 태아 빈맥(>160회/분)!', 'warn');
      } else {
        S.ausc.clsOk = false;
        var cmsg2;
        if (auscClsCorrect() === 'normal') cmsg2 = '판별 오류 — ' + S.fhr + '회/분은 정상 범위(110~160회/분)입니다 (−2)';
        else if (auscClsCorrect() === 'brady') cmsg2 = '판별 오류 — ' + S.fhr + '회/분은 110회/분 미만으로 태아 서맥입니다 (−2)';
        else cmsg2 = '판별 오류 — ' + S.fhr + '회/분은 160회/분 초과로 태아 빈맥입니다 (−2)';
        addErr('cls-wrong', cmsg2, 'cls-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-ausc-ev') {
      if (id !== 'auscultate' || !auscEvType()) return;
      if (!auscEvRevealed()) return;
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
    if (act === 'fhr-ausc-ab') {
      if (id !== 'auscultate' || !auscAbType()) return;
      if (!auscAbRevealed()) return;
      var abek = el.getAttribute('data-k'); S.ausc.ev = abek;
      var aet = auscAbType();
      if (abek === auscAbGood()) {
        S.ausc.evOk = true; fx('ok'); S.times.reported = hhmmNow();
        if (aet === 'brady') toast('태아 서맥 — 좌측 측위·산소/수액 준비·자궁수축/출혈 확인·담당 즉시 보고 ✓', 'ok');
        else toast('태아 빈맥·중증 고혈압 — 재측정·혈압/증상 사정·담당 즉시 보고 ✓', 'ok');
      } else {
        S.ausc.evOk = false;
        var amsg;
        if (aet === 'brady') {
          if (abek === 'normal') amsg = '정상이라며 기록만 함 — 110회/분 미만은 태아 서맥입니다. 좌측 측위·산소/수액 준비·보고 (−2)';
          else if (abek === 'flat') amsg = '앙와위로 눕혀 10분 기다림 — 하대정맥 압박으로 악화됩니다. 즉시 좌측위 전환·보고 (−2)';
          else amsg = '다음 정기 검진 때 이야기함 — 즉시 보고·중재가 필요합니다 (−2)';
        } else {
          if (abek === 'calm') amsg = '정상이라며 안심시킴 — 병적 빈맥·중증 고혈압입니다. 재측정·혈압/증상 사정·즉시 보고 (−2)';
          else if (abek === 'drug') amsg = '혈압약을 임의로 먹임 — 처방이 필요합니다. 담당에게 즉시 보고 (−2)';
          else amsg = '다음 검진 예약하고 귀가시킴 — 즉시 평가가 필요합니다 (−2)';
        }
        addErr('ausc-ab-wrong', amsg, 'ausc-ab-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-ausc-done') {
      if (id !== 'auscultate') return;
      if (!S.ausc.listen) { addErr('ausc-listen', '1분간 청진 누락 — [1분간 청진] 버튼을 눌러 태아심음을 1분간 측정해야 합니다 (−2)', 'ausc-listen', 2); return; }
      if (!S.ausc.fhrOk) { addErr('ausc-fhr', '태아심박수 측정 오류 — 슬라이더로 도플러 표시(' + S.fhr + '회/분)를 맞춰야 합니다 (현재 ' + S.ausc.fhrVal + '회/분) (−2)', 'ausc-fhr', 2); return; }
      if (!S.ausc.radial) { addErr('ausc-radial', '산모 요골맥박 촉진 누락 — 동시에 촉진해 비교해야 합니다 (−2)', 'ausc-radial', 2); return; }
      if (!S.ausc.compare) { addErr('ausc-compare', '모체 맥박과 비교 누락 — 기계 수치와 산모 맥박이 다른지 확인해야 합니다 (−2)', 'ausc-compare', 2); return; }
      if (auscEvType() && !S.ausc.evOk) { addErr('ausc-ev-miss', '산모 맥박 혼동 대응 누락 — 태아 등부 위치 재확인·요골맥박과 비교로 태아심음을 확인해야 합니다 (−2)', 'ausc-ev-miss', 2); return; }
      if (!S.ausc.clsOk) { addErr('ausc-cls', '기저 FHR 판별 누락 — 정상 110~160회/분·빈맥·서맥을 판별해야 합니다 (−2)', 'ausc-cls', 2); return; }
      if (auscAbType() && !S.ausc.evOk) { addErr('ausc-ab-miss', (auscAbType() === 'brady' ? '태아 서맥 대응 누락 — 좌측위·산소/수액·보고가 필요합니다' : '태아 빈맥 대응 누락 — 재측정·혈압/증상 사정·즉시 보고가 필요합니다') + ' (−2)', 'ausc-ab-miss', 2); return; }
      completeStep('태아심음 1분 측정·산모 맥박 비교·판별 완료'); return;
    }
    /* ── 7/11 자궁수축 강도·간격·지속시간·CTG 탐촉자 위치·고정 ── */
    if (act === 'fhr-int') {
      if (id !== 'contraction' || S.contract.sub !== 'int') return;
      var ik = el.getAttribute('data-k'); S.contract.cint = ik;
      if (ik === S.cint) {
        S.contract.cintOk = true; fx('tap'); toast('자궁수축 강도 ' + INT_LABEL[ik] + ' ✓ — 이제 CTG 탐촉자를 위치·고정하세요', 'ok');
        S.contract.sub = 'ctg';
      } else {
        S.contract.cintOk = false;
        addErr('int-wrong', '수축 강도 오기 — 실제 수축은 ' + INT_LABEL[S.cint] + '입니다. 강도를 정확히 사정합니다 (−2)', 'int-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-ctg') {
      if (id !== 'contraction' || el.getAttribute('data-k') !== 'strip') return;
      if (!S.contract.fhrt || !S.contract.tocot || !S.contract.belt) { toast('먼저 FHR·TOCO 탐촉자와 변환기 벨트를 위치·고정하세요', 'info'); return; }
      if (S.contract.strip) return;
      S.contract.strip = true; fx('tap');
      if (S.oxytocin) toast('⚠ 옥시토신 점적 중 10분에 6~7회 강한 수축·이완기 짧음 — 자궁 과다수축!', 'warn');
      else toast('20~30분 기록 관찰 ✓ — 기저 FHR·변동성·자궁수축 파형 확인', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-ct-ev') {
      if (id !== 'contraction' || !contractEvType()) return;
      if (!contractEvRevealed()) return;
      var ctek = el.getAttribute('data-k'); S.contract.ev = ctek;
      var cvt = contractEvType();
      if (ctek === contractEvGood()) {
        S.contract.evOk = true; S.times.reported = hhmmNow(); fx('ok');
        if (cvt === 'cord') toast('제대탈출 — 무릎-가슴 자세·제대 밀어 올림·담당·응급팀 즉시 보고·수술 준비 ✓', 'ok');
        else toast('옥시토신 빈축 — 점적 즉시 중단·좌측위·산소/수액·담당 즉시 보고·재평가 ✓', 'ok');
      } else {
        S.contract.evOk = false;
        var cmsg;
        if (cvt === 'cord') {
          if (ctek === 'leave') cmsg = '그대로 두고 경과 관찰 — 제대탈출은 즉각 응급입니다. 무릎-가슴 자세·제대 밀어 올림·즉시 보고 (−2)';
          else if (ctek === 'push') cmsg = '제대를 잡아당겨 확인함 — 제대 경련·태아 저산소가 악화됩니다. 부드럽게 밀어 올리고 즉시 보고 (−2)';
          else cmsg = '산모를 걸어서 이동시킴 — 태아 저산소가 악화됩니다. 무릎-가슴 자세·즉시 보고 (−2)';
        } else {
          if (ctek === 'faster') cmsg = '옥시토신을 더 빠르게 올림 — 자궁파열·태아저산소 위험이 큽니다. 즉시 중단·좌측위·산소/수액·보고 (−2)';
          else if (ctek === 'normal') cmsg = '정상 진통이라며 그대로 둠 — 빈축은 위험합니다. 옥시토신 중단·측위·보고 (−2)';
          else cmsg = '수축억제제를 임의로 투여함 — 처방·보고가 필요합니다. 옥시토신 중단·측위·산소/수액·보고 (−2)';
        }
        addErr('contract-ev-wrong', cmsg, 'contract-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-contract-done') {
      if (id !== 'contraction') return;
      if (!S.contract.freqOk) { addErr('contract-freq', '자궁수축 빈도 미완료 — 슬라이더로 10분간 빈도(' + S.cfreq + '회)를 맞춰야 합니다 (−2)', 'contract-freq', 2); return; }
      if (!S.contract.durOk) { addErr('contract-dur', '자궁수축 지속시간 미완료 — 슬라이더로 지속시간(' + S.cdur + '초)을 맞춰야 합니다 (−2)', 'contract-dur', 2); return; }
      if (!S.contract.cintOk) { addErr('contract-int', '자궁수축 강도 미완료 — 강도 핫스팟(' + INT_LABEL[S.cint] + ')을 골라야 합니다 (−2)', 'contract-int', 2); return; }
      if (!S.contract.fhrt) { addErr('contract-fhrt', 'FHR 탐촉자 위치 누락 — 태아 등 쪽(PMI) 부위에 탐촉자를 위치해야 합니다 (−2)', 'contract-fhrt', 2); return; }
      if (!S.contract.tocot) { addErr('contract-toco', 'TOCO 탐촉자 위치 누락 — 자궁저부에 탐촉자를 위치해야 합니다 (−2)', 'contract-toco', 2); return; }
      if (!S.contract.belt) { addErr('contract-belt', '변환기 벨트 고정 누락 — 두 탐촉자를 벨트로 고정해야 합니다 (−2)', 'contract-belt', 2); return; }
      if (!S.contract.strip) { addErr('contract-strip', '기록 관찰 누락 — 20~30분 기록을 관찰해야 합니다 (−2)', 'contract-strip', 2); return; }
      if (contractEvType() && !S.contract.evOk) { addErr('contract-ev-miss', (contractEvType() === 'cord' ? '제대탈출 대응 누락 — 무릎-가슴 자세·제대 밀어 올림·즉시 보고·수술 준비가 필요합니다' : '옥시토신 빈축 대응 누락 — 점적 중단·좌측위·산소/수액·즉시 보고가 필요합니다') + ' (−2)', 'contract-ev-miss', 2); return; }
      completeStep('자궁수축 빈도·지속·강도·CTG 탐촉자 위치·고정·기록 관찰 완료'); return;
    }
    /* ── 8/11 양막파수·양수 양상·질출혈·산모 활력징후 ── */
    if (act === 'fhr-fluid') {
      if (id !== 'fluid') return;
      if (el.getAttribute('data-k') !== 'temp' || S.fluid.temp) return;
      S.fluid.temp = true; fx('tap');
      toast('체온 ' + Number(S.vitals.bt).toFixed(1) + '℃ · 호흡수 ' + S.vitals.rr + ' · SpO₂ ' + S.vitals.spo2 + '% 확인 ✓ — 양수 양상·질출혈을 사정하세요', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-am') {
      if (id !== 'fluid') return;
      var ak2 = el.getAttribute('data-k'); S.fluid.am = ak2;
      if (ak2 === amCorrect()) {
        S.fluid.amOk = true; fx('tap');
        toast('양수 양상: ' + AMNIO_LABEL[ak2] + ' ✓' + (S.meconium ? ' — ⚠ 태변 착색!' : ''), S.meconium ? 'warn' : 'ok');
      } else {
        S.fluid.amOk = false;
        addErr('am-wrong', '양수 양상 오기 — 실제 양수는 "' + S.amniotic + '"입니다. 양수 색·양상을 정확히 확인합니다 (−2)', 'am-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-bl') {
      if (id !== 'fluid') return;
      var bk = el.getAttribute('data-k'); S.fluid.bleed = bk;
      if (bk === bleedCorrect()) { S.fluid.bleedOk = true; fx('tap'); toast('질출혈 확인 ✓ — 출혈 없음', 'ok'); }
      else { S.fluid.bleedOk = false; addErr('bleed-wrong', '질출혈 사정 오기 — 질출혈은 없습니다. 출혈 유무를 정확히 확인합니다 (−2)', 'bleed-wrong', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-fl-ev') {
      if (id !== 'fluid' || !fluidEvType()) return;
      if (!fluidEvRevealed()) return;
      var flk = el.getAttribute('data-k'); S.fluid.ev = flk;
      var fvt = fluidEvType();
      if (flk === fluidEvGood()) {
        S.fluid.evOk = true; S.times.reported = hhmmNow(); fx('ok');
        if (fvt === 'pih') toast('임신성 고혈압 — 즉시 재측정·혈압/두통/시야/상복부 통증 사정·담당 즉시 보고 ✓', 'ok');
        else if (fvt === 'meconium') toast('태변 착색 양수 — 측위·산소/수액·담당 및 신생아팀 준비·재평가 ✓', 'ok');
        else toast('제대탈출 — 무릎-가슴 자세·제대 밀어 올림·담당·응급팀 즉시 보고 ✓', 'ok');
      } else {
        S.fluid.evOk = false;
        var flmsg;
        if (fvt === 'pih') {
          if (flk === 'calm') flmsg = '정상이라며 안심시킴 — 중증 고혈압·태아 빈맥입니다. 즉시 재측정·증상 사정·즉시 보고 (−2)';
          else if (flk === 'drug') flmsg = '혈압약을 임의로 먹임 — 처방이 필요합니다. 담당에게 즉시 보고 (−2)';
          else flmsg = '다음 검진 예약하고 귀가시킴 — 즉시 평가가 필요합니다 (−2)';
        } else if (fvt === 'meconium') {
          if (flk === 'normal') flmsg = '정상이라며 그냥 둠 — 태변 착색 양수는 태아 저산소를 시사합니다. 즉시 측위·산소/수액·보고·신생아팀 준비 (−2)';
          else if (flk === 'shake') flmsg = '양수를 흔들어 확인함 — 불필요·위험한 행동입니다. 측위·산소/수액·재평가 (−2)';
          else flmsg = '분만을 서두르라고 지시함 — 의료진 판단이 필요합니다. 즉시 보고·신생아팀 준비 (−2)';
        } else {
          if (flk === 'leave') flmsg = '그대로 두고 경과 관찰 — 제대탈출은 즉각 응급입니다. 무릎-가슴 자세·즉시 보고 (−2)';
          else if (flk === 'push') flmsg = '제대를 잡아당겨 확인함 — 제대 경련·태아 저산소가 악화됩니다. 부드럽게 밀어 올리고 즉시 보고 (−2)';
          else flmsg = '산모를 걸어서 이동시킴 — 태아 저산소가 악화됩니다. 무릎-가슴 자세·즉시 보고 (−2)';
        }
        addErr('fluid-ev-wrong', flmsg, 'fluid-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-fluid-done') {
      if (id !== 'fluid') return;
      if (!S.fluid.bp) { addErr('fluid-bp', '혈압 측정 누락 — [혈압 커프·혈압계]를 산모 팔로 끌어다 혈압을 측정해야 합니다 (−2)', 'fluid-bp', 2); return; }
      if (fluidEvType() && !S.fluid.evOk && fluidEvType() === 'pih') { addErr('fluid-ev-miss', '임신성 고혈압 대응 누락 — 즉시 재측정·혈압/두통/시야/상복부 통증 사정·즉시 보고가 필요합니다 (−2)', 'fluid-ev-miss', 2); return; }
      if (!S.fluid.temp) { addErr('fluid-temp', '체온·호흡수·SpO₂ 확인 누락 — 남은 활력징후를 확인해야 합니다 (−2)', 'fluid-temp', 2); return; }
      if (!S.fluid.amOk) { addErr('fluid-am', '양수 양상 사정 누락 — 양막파수와 양수 색·양상을 확인해야 합니다 (−2)', 'fluid-am', 2); return; }
      if (fluidEvType() && fluidEvType() !== 'pih' && !S.fluid.evOk) { addErr('fluid-ev-miss', '양수·태변 대응 누락 — 측위·산소/수액·담당/신생아팀 준비·재평가가 필요합니다 (−2)', 'fluid-ev-miss2', 2); return; }
      if (!S.fluid.bleedOk) { addErr('fluid-bleed', '질출혈 확인 누락 — 질출혈 유무와 양을 확인해야 합니다 (−2)', 'fluid-bleed', 2); return; }
      completeStep('양막파수·양수 양상·질출혈·활력징후 사정 완료'); return;
    }
    /* ── 9/11 비정상 패턴 ── */
    if (act === 'fhr-pat') {
      if (id !== 'abnormal') return;
      var patk = el.getAttribute('data-k'); S.abnormal.pat = patk;
      if (patk === patCorrect()) {
        S.abnormal.patOk = true;
        if (patIsNormal()) { fx('tap'); toast('정상 패턴(NST 반응성) ✓ — 가속·중등도 변동성을 확인하고 재평가·기록', 'ok'); }
        else { fx('warn'); toast('⚠ ' + patTitle(), 'warn'); }
      } else {
        S.abnormal.patOk = false;
        var pname = { normal: '정상(NST 반응성)', brady: '기저 서맥', tachy: '기저 빈맥', late: '후기 감퇴', variable: '변동 감퇴', distress: '태아곤란증' }[patCorrect()];
        addErr('pat-wrong', 'CTG 패턴 판독 오류 — 실제 패턴은 "' + pname + '"입니다. 파형을 정확히 판독합니다 (−2)', 'pat-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-ab-ev') {
      if (id !== 'abnormal' || !abnormalRespRevealed()) return;
      var abk = el.getAttribute('data-k'); S.abnormal.ev = abk;
      if (abk === 'leftreport') {
        S.abnormal.evOk = true; S.times.reported = hhmmNow(); fx('ok');
        toast('좌측 측위 전환·산소·수액·즉시 보고 ✓ — 무대의 [좌측 측위 전환]·[산소 마스크]·[수액세트]·[즉시 보고]를 시행하세요', 'ok');
      } else {
        S.abnormal.evOk = false;
        var abmsg;
        if (abk === 'observe') abmsg = '앙와위 유지·경과 관찰 — 하대정맥 압박으로 태아 저산소가 악화됩니다. 좌측 측위 전환·산소·수액·즉시 보고 (−2)';
        else if (abk === 'oxygenonly') abmsg = '산소만 주고 보고는 나중에 — 즉시 보고가 필요합니다. 좌측 측위·산소·수액·즉시 보고 (−2)';
        else abmsg = '옥시토신 증량·수축 촉진 — 빈축·태아 저산소를 악화시킵니다. 좌측 측위·산소·수액·즉시 보고 (−2)';
        addErr('ab-ev-wrong', abmsg, 'ab-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-ab') {
      if (id !== 'abnormal') return;
      var abhk = el.getAttribute('data-k');
      if (abhk === 'pos') {
        if (S.abnormal.abPos || patIsNormal() || !S.abnormal.evOk) return;
        S.abnormal.abPos = true; fx('tap'); toast('좌측 측위 전환 ✓ — 하대정맥 압박 해소·태아 혈류 개선', 'ok');
      } else if (abhk === 'report') {
        if (S.abnormal.report || patIsNormal() || !S.abnormal.evOk) return;
        S.abnormal.report = true; fx('tap'); S.times.reported = hhmmNow(); toast('담당에게 즉시 보고 ✓ — 좌측위·산소·수액 준비 완료', 'ok');
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-ab-n') {
      if (id !== 'abnormal' || !patIsNormal()) return;
      var abnk = el.getAttribute('data-k');
      if (abnk === 'n1') { if (S.abnormal.norm1) return; S.abnormal.norm1 = true; fx('tap'); toast('가속·중등도 변동성 확인 ✓ — NST 반응성(정상)', 'ok'); }
      else if (abnk === 'n2') { if (S.abnormal.norm2 || !S.abnormal.norm1) return; S.abnormal.norm2 = true; fx('tap'); toast('정상 소견 확인 ✓ — 재평가·기록, 특이 중재 없음', 'ok'); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-abnormal-done') {
      if (id !== 'abnormal') return;
      if (!S.abnormal.patOk) { addErr('ab-pat', 'CTG 패턴 판독 누락 — 파형을 판독해 핫스팟을 골라야 합니다 (−2)', 'ab-pat', 2); return; }
      if (!patIsNormal()) {
        if (!S.abnormal.evOk) { addErr('ab-ev-miss', '비정상 패턴 대응 누락 — 좌측 측위 전환·산소·수액·즉시 보고가 필요합니다 (−2)', 'ab-ev-miss', 2); return; }
        if (!S.abnormal.abPos) { addErr('ab-pos', '좌측 측위 전환 누락 — [좌측 측위 전환] 핫스팟을 눌러야 합니다 (−2)', 'ab-pos', 2); return; }
        if (!S.abnormal.oxygen) { addErr('ab-o2', '산소 공급 누락 — [산소 마스크]를 산모 얼굴로 끌어다 공급해야 합니다 (−2)', 'ab-o2', 2); return; }
        if (!S.abnormal.iv) { addErr('ab-iv', '수액 준비 누락 — [수액세트]를 산모 팔로 끌어다 준비해야 합니다 (−2)', 'ab-iv', 2); return; }
        if (!S.abnormal.report) { addErr('ab-report', '즉시 보고 누락 — [즉시 보고] 핫스팟을 눌러야 합니다 (−2)', 'ab-report', 2); return; }
        completeStep('비정상 패턴 대응(좌측위·산소·수액·즉시 보고) 완료'); return;
      }
      if (!S.abnormal.norm1) { addErr('ab-n1', '가속·중등도 변동성 확인 누락 — 정상 지표를 확인해야 합니다 (−2)', 'ab-n1', 2); return; }
      if (!S.abnormal.norm2) { addErr('ab-n2', '정상 소견 확인 누락 — 재평가·기록을 확인해야 합니다 (−2)', 'ab-n2', 2); return; }
      completeStep('정상 패턴 확인 완료'); return;
    }
    /* ── 10/11 마무리 정리·교육·장비 소독·분리배출·마무리 손위생 ── */
    if (act === 'fhr-fin') {
      if (id !== 'finish') return;
      var ffk = el.getAttribute('data-k');
      if (S.finish[ffk]) return;
      S.finish[ffk] = true; fx('tap');
      if (ffk === 'tidy') toast('체위 정리·보온 ✓ — 편안한 체위·담요로 보온', 'ok');
      else if (ffk === 'edu') { if (finishEvType()) toast('⚠ ' + finishEvTitle(), 'warn'); else toast('산모 교육 ✓ — 태동 감소·양수 누출·질 출혈·규칙적 진통 시 즉시 보고', 'ok'); }
      else if (ffk === 'equip') toast('탐촉자·장비 소독·보관 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-fin-trap') {
      if (id !== 'finish') return;
      var ftk = el.getAttribute('data-k');
      if (ftk === 'trap') addErr('fin-trap', '소독 없이 보관 — 탐침을 소독하지 않고 보관하면 교차감염 위험이 있습니다. 소독액·소독 티슈로 소독해 보관합니다 (−2)', 'fin-trap', 2);
      else { S.finish.trash = true; addErr('fin-trash', '일반 쓰레기통 오분리 — 사용한 장갑·오염 물품은 감염성 의료폐기물입니다. 의료폐기물통에 분리배출합니다 (−2)', 'fin-trash', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-fin-ev') {
      if (id !== 'finish' || !finishEvType()) return;
      if (!finishEvRevealed()) return;
      var fvek = el.getAttribute('data-k'); S.finish.ev = fvek;
      var fvt2 = finishEvType();
      if (fvek === finishEvGood()) {
        S.finish.evOk = true; fx('ok');
        if (fvt2 === 'gelAllergy') toast('생리식염수·물로 세척·알레르기 기록·보고·대체 젤 확인 ✓', 'ok');
        else if (fvt2 === 'elderly') toast('정상 결과 설명·산모 활력징후·태동·자궁수축 확인·기록 ✓', 'ok');
        else toast('정상 결과 설명·불안 완화·이상 시 즉시 보고 교육 ✓', 'ok');
      } else {
        S.finish.evOk = false;
        var fvmsg;
        if (fvt2 === 'gelAllergy') {
          if (fvek === 'leave') fvmsg = '그대로 두고 나감 — 자극이 지속됩니다. 생리식염수·물로 닦아내고 기록·보고·대체 젤 확인 (−2)';
          else if (fvek === 'alcohol') fvmsg = '알코올로 문질러 닦음 — 자극이 심해집니다. 생리식염수·물로 세척·보고 (−2)';
          else fvmsg = '보고하지 않음 — 알레르기 기록·대체 젤 확인이 필요합니다 (−2)';
        } else if (fvt2 === 'elderly') {
          if (fvek === 'only') fvmsg = '태아심음만 보고 끝냄 — 산모 활력징후·태동·자궁수축 확인이 필요합니다 (−2)';
          else if (fvek === 'scare') fvmsg = '비정상이라며 걱정시킴 — 142회/분은 정상입니다. 결과를 정확히 설명합니다 (−2)';
          else fvmsg = '바로 분만을 유도함 — 의료진 판단이 필요합니다. 결과 설명·산모 상태 확인·기록 (−2)';
        } else {
          if (fvek === 'silent') fvmsg = '결과를 말하지 않고 끝냄 — 정상 결과 설명·안심이 필요합니다 (−2)';
          else if (fvek === 'blame') fvmsg = '“불안해하면 아기에게 나빠요”라고 함 — 불안을 키웁니다. 결과 설명·불안 완화·교육 (−2)';
          else fvmsg = '검사를 서두름 — 정확한 측정이 우선입니다. 결과를 설명하고 불안을 완화합니다 (−2)';
        }
        addErr('finish-ev-wrong', fvmsg, 'finish-ev-wrong', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fhr-finish-done') {
      if (id !== 'finish') return;
      var fim = [];
      if (!S.finish.gelclean) fim.push('젤 닦기'); if (!S.finish.tidy) fim.push('체위 정리·보온'); if (!S.finish.edu) fim.push('산모 교육');
      if (!S.finish.equip) fim.push('탐촉자·장비 소독'); if (!S.finish.waste) fim.push('분리배출');
      if (S.hygList.fin.count < 1) fim.push('마무리 손위생');
      if (fim.length) { addErr('finish-miss', '마무리 누락 — ' + fim.join(' · ') + ' (−2)', 'finish-miss', 2); return; }
      if (finishEvType() && !S.finish.evOk) { addErr('finish-ev-miss', (finishEvType() === 'gelAllergy' ? '젤 접촉 피부염 대응 누락 — 생리식염수·물로 세척·기록·보고·대체 젤 확인이 필요합니다' : (finishEvType() === 'elderly' ? '고령 산모 정상 결과 설명 누락 — 결과 설명·산모 V/S·태동·자궁수축 확인·기록이 필요합니다' : '불안 완화 대응 누락 — 정상 결과 설명·불안 완화·즉시 보고 교육이 필요합니다')) + ' (−2)', 'finish-ev-miss', 2); return; }
      completeStep('마무리 정리·교육·장비 소독·분리배출·마무리 손위생 완료'); return;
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
        if (!inZone(uv.u, uv.v, POS.curtainZone)) { toast('커튼·스크린은 침대(점선 구역)로 끌어다 프라이버시를 보호하세요', 'info'); return; }
        p.curtain = true; fx('drop'); toast('커튼·스크린으로 프라이버시 보호 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'blanket') {
        if (p.blanket) return;
        if (!p.curtain) { toast('먼저 커튼·스크린으로 프라이버시를 보호하세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.blanketZone)) { toast('담요는 산모(점선 구역)로 끌어다 보온하세요', 'info'); return; }
        p.blanket = true; fx('drop'); toast('담요로 보온·복부 최소 노출 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'leopold') {
      var lp = S.leop;
      if (LEOP_ORDER.indexOf(k) < 0) return;
      if (lp.rubKey) { toast('촉진 구역 안을 문질러 촉진을 완료하세요', 'info'); return; }
      if (lp.seq.indexOf(k) >= 0) return;
      var want = LEOP_ORDER[lp.seq.length];
      if (k !== want) {
        addErr('leop-order', '레오폴드 촉진 순서 오류 — 1단계 자궁저부 → 2단계 태아 등/사지 → 3단계 선진부/진입 → 4단계 태위·굴곡 순서로 촉진합니다 (−2)', 'leop-order', 2);
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (!inZone(uv.u, uv.v, POS.leopZone)) { toast('복부 촉진 구역(점선)으로 끌어다 놓으세요', 'info'); return; }
      lp.rubKey = k; lp.rub = 0; fx('drop');
      toast('레오폴드 ' + (lp.seq.length + 1) + '단계 — 구역 안을 문질러 촉진하세요', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (id === 'pmi') {
      var pm = S.pmi;
      if (k === 'gel') {
        if (pm.gel) return;
        if (!inZone(uv.u, uv.v, POS.probeZone)) { toast('도플러 탐침(점선 구역)으로 초음파 젤을 끌어다 바르세요', 'info'); return; }
        pm.gel = true; fx('drop'); toast('탐침에 초음파 젤 도포 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'probe') {
        if (pm.probe) return;
        if (!pm.gel) { addErr('gel-trap', '초음파 젤 미도포 — 젤 없이 탐침을 대면 초음파 전달이 안 되어 태아심음이 잘 들리지 않습니다. 탐침에 초음파 젤을 충분히 바릅니다 (−2)', 'gel-trap', 2); paintOverlay(); paintCta(); instRefresh(); return; }
        if (pmiEvType() ? !pm.evOk : !pm.optOk) { toast('먼저 PMI 선정·대응을 완료하세요', 'info'); return; }
        var found = '';
        ['zoneLowL', 'zoneLowR', 'zoneUpL', 'zoneUpR'].forEach(function (zk) { if (!found && inZone(uv.u, uv.v, POS[zk])) found = zk; });
        if (!found) { toast('태아 등 쪽(PMI) 후보 구역(점선 4곳)으로 탐침을 끌어다 대세요', 'info'); return; }
        if (found !== pmiZoneCorrect()) { addErr('pmi-zone', '탐침 위치 오류 — ' + S.position + '에서는 ' + (S.position === '둔위' ? '배꼽 위' : '배꼽 아래') + ' ' + S.back + ' 태아 등 쪽(PMI)에 탐침을 댑니다 (−2)', 'pmi-zone', 2); paintOverlay(); paintCta(); instRefresh(); return; }
        pm.probe = true; pm.probeZone = found; fx('drop'); toast('도플러 탐침 위치 ✓ — ' + pmiSideLabel() + ' (태아 등 쪽)', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'contraction') {
      var ct = S.contract;
      if (ct.sub !== 'ctg') return;
      if (k === 'fhrt') {
        if (ct.fhrt) return;
        if (!inZone(uv.u, uv.v, POS.fhrZone)) { toast('태아 등 쪽(PMI) 부위(점선 구역)로 FHR 탐촉자를 끌어다 위치하세요', 'info'); return; }
        ct.fhrt = true; fx('drop'); toast('FHR 탐촉자 태아 등 쪽(PMI) 위치 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'tocot') {
        if (ct.tocot) return;
        if (!inZone(uv.u, uv.v, POS.tocoZone)) { toast('자궁저부(점선 구역)로 TOCO 탐촉자를 끌어다 위치하세요', 'info'); return; }
        ct.tocot = true; fx('drop'); toast('TOCO 탐촉자 자궁저부 위치 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'belt') {
        if (ct.belt) return;
        if (!ct.fhrt || !ct.tocot) { toast('먼저 FHR·TOCO 탐촉자를 위치하세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.beltZone)) { toast('변환기 벨트를 탐촉자 위(점선 구역)로 끌어다 고정하세요', 'info'); return; }
        ct.belt = true; fx('snap'); toast('변환기 벨트로 두 탐촉자 고정 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'fluid') {
      var fl = S.fluid;
      if (k === 'bp') {
        if (fl.bp) return;
        if (!inZone(uv.u, uv.v, POS.armZone)) { toast('산모 팔(점선 구역)로 혈압 커프·혈압계를 끌어다 혈압을 측정하세요', 'info'); return; }
        fl.bp = true; fx('drop');
        toast('혈압 측정 ✓ — ' + S.vitals.sbp + '/' + S.vitals.dbp + ' mmHg' + (S.pih ? ' · ⚠ 중증 고혈압!' : ''), S.pih ? 'warn' : 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'abnormal') {
      var ab = S.abnormal;
      if (k === 'mask') {
        if (ab.oxygen) return;
        if (!ab.patOk || patIsNormal()) return;
        if (!ab.evOk) { toast('먼저 비정상 패턴 대응 핫스팟을 고르세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.faceZone)) { toast('산모 얼굴(점선 구역)로 산소 마스크를 끌어다 공급하세요', 'info'); return; }
        ab.oxygen = true; fx('drop'); toast('산소 마스크로 산소 공급 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'iv') {
        if (ab.iv) return;
        if (!ab.patOk || patIsNormal()) return;
        if (!ab.evOk) { toast('먼저 비정상 패턴 대응 핫스팟을 고르세요', 'info'); return; }
        if (!inZone(uv.u, uv.v, POS.ivZone)) { toast('산모 팔(점선 구역)로 수액세트를 끌어다 수액을 준비하세요', 'info'); return; }
        ab.iv = true; fx('drop'); toast('수액세트 준비 ✓ — 수액 공급 준비', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      return;
    }
    if (id === 'finish') {
      var fi = S.finish;
      if (k === 'swabt') {
        if (fi.gelclean) return;
        if (!inZone(uv.u, uv.v, POS.gelZone)) { toast('복부·탐침(점선 구역)으로 알코올 솜을 끌어다 젤을 닦아내세요', 'info'); return; }
        fi.gelclean = true; fx('drop'); toast('탐침·복부 젤 닦기 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (k === 'waste') {
        if (fi.waste) return;
        if (!inZone(uv.u, uv.v, POS.wasteZone)) { toast('사용한 장갑·소모품은 의료폐기물통(점선 구역)으로 끌어다 버리세요', 'info'); return; }
        fi.waste = true; fx('drop'); toast('의료폐기물통 분리배출 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return;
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
    var c = S.check, pt = S.protect, lp = S.leop, pm = S.pmi, au = S.ausc, ct = S.contract, fl = S.fluid, ab = S.abnormal, fn = S.finish;
    return {
      engine: 'fhrsim2', version: VERSION, id: 27, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, caseId: S.caseId, caseNote: S.caseNote, emr: S.emr, rxText: S.rxText, records: S.record.note,
      weeks: S.weeks, gtp: S.gtp, position: S.position, back: S.back, fhr: S.fhr, rhythm: S.rhythm, variability: S.variability, mhr: S.mhr,
      contraction: S.contraction, cfreq: S.cfreq, cdur: S.cdur, cint: S.cint, amniotic: S.amniotic, descent: S.descent,
      vitals: Object.assign({}, S.vitals), vitalsText: vitalsText(), pmiLabel: pmiSideLabel(),
      pmiCorrect: pmiCorrect(), pmiZoneCorrect: pmiZoneCorrect(), auscClsCorrect: auscClsCorrect(), patCorrect: patCorrect(), amCorrect: amCorrect(),
      routine: !!S.routine, refuse: !!S.refuse, supine: !!S.supine, brech: !!S.brech, pulseconf: !!S.pulseconf,
      brady: !!S.brady, tachy: !!S.tachy, late: !!S.late, variable: !!S.variable, elderly: !!S.elderly,
      gelAllergy: !!S.gelAllergy, anxious: !!S.anxious, meconium: !!S.meconium, oxytocin: !!S.oxytocin, cord: !!S.cord, calc: !!S.calc, pih: !!S.pih,
      evType: checkEvType(), protectEvType: protectEvType(), pmiEvType: pmiEvType(), auscEvType: auscEvType(), auscAbType: auscAbType(), contractEvType: contractEvType(), fluidEvType: fluidEvType(), finishEvType: finishEvType(), aborted: S.aborted || '',
      times: Object.assign({}, S.times),
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { ask: c.ask, askOk: !!c.askOk, wri: !!c.wri, explain: !!c.explain, history: !!c.history, vitals: !!c.vitals, rx: !!c.rx, ev: c.ev, evOk: !!c.evOk, evType: checkEvType(), evRevealed: checkEvRevealed(), ready: checkReady() },
      protect: { pos: Number(pt.pos), posSet: !!pt.posSet, posOk: !!pt.posOk, voided: !!pt.voided, curtain: !!pt.curtain, blanket: !!pt.blanket, warm: !!pt.warm, ev: pt.ev, evOk: !!pt.evOk, evType: protectEvType(), evRevealed: protectEvRevealed(), ready: protectReady() },
      leop: { seq: lp.seq.slice(), rows: Object.assign({}, lp.rows), rubKey: lp.rubKey || '', rub: Math.round((lp.rub || 0) * 1000) / 1000, rough: !!lp.rough, find: !!lp.find, ready: leopReady() },
      pmi: { opt: pm.opt, optOk: !!pm.optOk, correct: pmiCorrect(), gel: !!pm.gel, probe: !!pm.probe, probeZone: pm.probeZone || '', zoneCorrect: pmiZoneCorrect(), tight: !!pm.tight, ev: pm.ev, evOk: !!pm.evOk, evType: pmiEvType(), evRevealed: pmiEvRevealed(), ready: pmiReady() },
      ausc: { listen: !!au.listen, listenT: Math.round((au.listenT || 0) * 100) / 100, fhrVal: Number(au.fhrVal), fhrSet: !!au.fhrSet, fhrOk: !!au.fhrOk, radial: !!au.radial, compare: !!au.compare, cls: au.cls, clsOk: !!au.clsOk, clsCorrect: auscClsCorrect(), ev: au.ev, evOk: !!au.evOk, evType: auscEvType(), evRevealed: auscEvRevealed(), abType: auscAbType(), abRevealed: auscAbRevealed(), ready: auscReady() },
      contract: { sub: ct.sub, freq: Number(ct.freq), freqSet: !!ct.freqSet, freqOk: !!ct.freqOk, dur: Number(ct.dur), durSet: !!ct.durSet, durOk: !!ct.durOk, cint: ct.cint, cintOk: !!ct.cintOk, fhrt: !!ct.fhrt, tocot: !!ct.tocot, belt: !!ct.belt, strip: !!ct.strip, ev: ct.ev, evOk: !!ct.evOk, evType: contractEvType(), evRevealed: contractEvRevealed(), ready: contractReady() },
      fluid: { bp: !!fl.bp, temp: !!fl.temp, am: fl.am, amOk: !!fl.amOk, amCorrect: amCorrect(), bleed: fl.bleed, bleedOk: !!fl.bleedOk, bleedCorrect: bleedCorrect(), ev: fl.ev, evOk: !!fl.evOk, evType: fluidEvType(), evRevealed: fluidEvRevealed(), ready: fluidReady() },
      abnormal: { pat: ab.pat, patOk: !!ab.patOk, correct: patCorrect(), isNormal: patIsNormal(), ev: ab.ev, evOk: !!ab.evOk, evRevealed: abnormalRespRevealed(), abPos: !!ab.abPos, oxygen: !!ab.oxygen, iv: !!ab.iv, report: !!ab.report, norm1: !!ab.norm1, norm2: !!ab.norm2, ready: abnormalReady() },
      finish: { gelclean: !!fn.gelclean, tidy: !!fn.tidy, edu: !!fn.edu, equip: !!fn.equip, waste: !!fn.waste, trash: !!fn.trash, ev: fn.ev, evOk: !!fn.evOk, evType: finishEvType(), evRevealed: finishEvRevealed(), fin: S.hygList.fin.count > 0, ready: finishReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, totalChecks: recordChecks().length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      hold: S.hold ? S.hold.k : '',
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function checkFull() { return { ask: 'open', askOk: true, wri: true, explain: true, history: true, vitals: true, rx: true, ev: checkEvType() ? checkEvGood() : '', evOk: !!checkEvType() }; }
  function protectFull() { return { pos: 30, posSet: true, posOk: true, curtain: true, blanket: true, voided: true, warm: true, ev: protectEvType() ? protectEvGood() : '', evOk: !!protectEvType() }; }
  function leopFull() { return { seq: LEOP_ORDER.slice(), rub: 0, rubKey: '', rows: { fundus: true, sides: true, pelvic: true, flexion: true }, rough: false, find: true }; }
  function pmiFull() { return { opt: pmiEvType() ? '' : pmiCorrect(), optOk: !pmiEvType(), gel: true, probe: true, probeZone: pmiZoneCorrect(), tight: true, ev: pmiEvType() ? pmiEvGood() : '', evOk: !!pmiEvType() }; }
  function auscFull() {
    var t = auscEvType() ? auscEvGood() : (auscAbType() ? auscAbGood() : '');
    return { listen: true, listenT: LISTEN_HOLD, fhrVal: S.fhr, fhrSet: true, fhrOk: true, radial: true, compare: true, cls: auscClsCorrect(), clsOk: true, ev: t, evOk: !!(auscEvType() || auscAbType()) };
  }
  function contractFull() { return { sub: 'ctg', freq: S.cfreq, freqSet: true, freqOk: true, dur: S.cdur, durSet: true, durOk: true, cint: S.cint, cintOk: true, fhrt: true, tocot: true, belt: true, strip: true, ev: contractEvType() ? contractEvGood() : '', evOk: !!contractEvType() }; }
  function fluidFull() { return { bp: true, temp: true, am: amCorrect(), amOk: true, bleed: 'none', bleedOk: true, ev: fluidEvType() ? fluidEvGood() : '', evOk: !!fluidEvType() }; }
  function abnormalFull() {
    if (patIsNormal()) return { pat: 'normal', patOk: true, ev: '', evOk: false, abPos: false, oxygen: false, iv: false, report: false, norm1: true, norm2: true };
    return { pat: patCorrect(), patOk: true, ev: 'leftreport', evOk: true, abPos: true, oxygen: true, iv: true, report: true, norm1: false, norm2: false };
  }
  function finishFull() { return { gelclean: true, tidy: true, edu: true, equip: true, waste: true, trash: false, ev: finishEvType() ? finishEvGood() : '', evOk: !!finishEvType() }; }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.hold = null; S.complete = null; S.aborted = ''; S._once = {};
    S.hygList = newHygList();
    S.check = newCheck(); S.protect = newProtect(); S.leop = newLeop(); S.pmi = newPmi(); S.ausc = newAusc(); S.contract = newContract(); S.fluid = newFluid(); S.abnormal = newAbnormal(); S.finish = newFinish(); S.record = newRecord();
    S.times = { start: hhmmNow(), measured: '', reported: '' };
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      var cap = S.items.filter(function (it) { return it.ok; }).length;
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < cap) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    enterStep(i);
    if (i >= 2) { S.check = checkFull(); S.hygList.main.count = Math.max(1, S.hygList.main.count); if (checkEvType() && !S.times.reported) S.times.reported = hhmmNow(); }
    if (i >= 3) { S.protect = protectFull(); if (protectEvType() && !S.times.reported) S.times.reported = hhmmNow(); }
    if (i >= 4) S.leop = leopFull();
    if (i >= 5) S.pmi = pmiFull();
    if (i >= 6) { S.ausc = auscFull(); if (!S.times.measured) S.times.measured = hhmmNow(); if ((auscEvType() || auscAbType()) && !S.times.reported) S.times.reported = hhmmNow(); }
    if (i >= 7) { S.contract = contractFull(); if (contractEvType() && !S.times.reported) S.times.reported = hhmmNow(); }
    if (i >= 8) { S.fluid = fluidFull(); if (fluidEvType() && !S.times.reported) S.times.reported = hhmmNow(); }
    if (i >= 9) { S.abnormal = abnormalFull(); if (!patIsNormal() && !S.times.reported) S.times.reported = hhmmNow(); }
    if (i >= 10) { S.finish = finishFull(); S.hygList.fin.count = Math.max(1, S.hygList.fin.count); if (!S.times.measured) S.times.measured = hhmmNow(); }
    paintAll();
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
        S.hygList.main.count = Math.max(1, S.hygList.main.count); S.hygList.fin.count = Math.max(1, S.hygList.fin.count);
        S.check = checkFull(); S.protect = protectFull(); S.leop = leopFull(); S.pmi = pmiFull(); S.ausc = auscFull();
        S.contract = contractFull(); S.fluid = fluidFull(); S.abnormal = abnormalFull(); S.finish = finishFull();
        if (!S.times.measured) S.times.measured = hhmmNow();
        if ((checkEvType() || protectEvType() || pmiEvType() || auscEvType() || auscAbType() || contractEvType() || fluidEvType() || finishEvType()) && !S.times.reported) S.times.reported = hhmmNow();
        S.record = newRecord();
        S.complete = null; S.armed = null; S.drag = null; S.hold = null; S._hygKey = null;
        S.stepIdx = 10;
        paintAll();
        openRecord();
      }
    }
  };
})();
