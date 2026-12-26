/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.35.2 — 20번 기본 심폐소생술 및 제세동기 적용(BLS/AED) 「2D 벡터 황금 엔진」(NS_CPRSIM)
   ─ 01~19번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — AED 본체·성인/소아 패드·BVM(Ambu bag)·포켓마스크·보호구·가위·마른 수건·일회용 면도기·구강/비강 기도유지기·손소독제·간호기록지 + 함정: 젖은 수건/습포·Foley 카테터·만료된 AED 패드)
      → 2) 현장 안전 확인 · 의식 확인(“괜찮으세요?”) · 지정 호명 도움 요청(코드블루/119·AED 요청) (현장 안전 누락 −2 · 도움/AED 요청 누락 −2)
      → 3) 호흡·경동맥 맥박 동시 확인 (5초 이상~10초 이내 인터랙티브 타이머 — 10초 초과 지연 −2 · 요골맥박만 확인 −2)
      → 4) 가슴 압박 위치·자세 준비 — 단단하고 평평한 바닥 · 흉골 아래쪽 1/2(양 젖꼭지 사이 중앙) · 팔꿈치 곧게·어깨 수직 (검상돌기·복부 −2 · 푹신한 매트리스 −2 · 임신 후기 자궁 좌측 이동)
      → 5) 가슴 압박 30회 — 깊이 슬라이더(약 5cm·최대 6cm, 소아 4~5cm) · 리듬 탭으로 속도 100~120회/분 측정 · 완전 이완 (속도<100/>120 −2 · 깊이<5/>6 −2 · 이완 누락 −2)
      → 6) 기도 개방 & 인공호흡 2회(30:2) — 머리 기울임-턱 들기(경추 손상 의심 케이스는 턱 밀어올리기 jaw thrust −2) · 1초·가슴 상승 확인 (과다 환기 −2)
      → 7) AED 도착 → 전원 켜기 & 패드 부착 준비 — 가슴 노출 · 물기(마른 수건)·약물 패치/금속 목걸이·흉모(면도기) 제거 (젖은 가슴 패드 부착 −2)
      → 8) AED 패드 정확한 위치 핫스팟 직접 부착 — 흉골 패드 우측 쇄골 하방(우측 흉골 옆) · 심첨 패드 좌측 유두 아래 액와선 (위치 오답/서로 맞닿음 −2)
      → 9) 심전도 분석 중 “모두 떨어지세요!” · 접촉 금지 (분석 중 접촉/압박 계속 −2 · 지시 누락 −2)
      → 10) 제세동(Shock) 시행 → 즉시 가슴 압박 재개 → 30:2 5cycle(2분) 후 리듬 재평가 (쇼크 전 안전 확인 누락 −2 · 쇼크 후 압박 지연 −2 · 비충격 리듬 PEA/무수축은 제세동 없이 즉시 압박 재개) · 심폐소생팀 인계 · 물과 비누 손위생
      → 11) 간호기록지(주호소 c.c·~을 호소함·본명 0건·발견/도움요청/압박 시작 시각·30:2 주기/속도/깊이·AED 분석 결과/쇼크 횟수·ROSC 여부·대상자 반응·scrollTop 보존) → 성적표
   ─ 모든 선택자 .cpr-root 하위 스코프 격리 · html[data-cprsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';
  var VERSION = '2.35.2';
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'check', tag: '현장 안전·의식 확인·도움 요청' },
    { id: 'pulse', tag: '호흡·경동맥 맥박 동시 확인 (5~10초)' },
    { id: 'position', tag: '가슴 압박 위치·자세 준비' },
    { id: 'compress', tag: '가슴 압박 30회 (5cm·100~120회/분·완전 이완)' },
    { id: 'breathe', tag: '기도 개방·인공호흡 2회 (30:2)' },
    { id: 'aedprep', tag: 'AED 전원 켜기·패드 부착 준비' },
    { id: 'pads', tag: 'AED 패드 정확한 위치 부착' },
    { id: 'analyze', tag: '심전도 분석 — “모두 떨어지세요!”' },
    { id: 'shock', tag: '제세동·즉시 가슴 압박 재개·2분 재평가' },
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
  /* OSCE 20번 10케이스 — 사이트 osce-data.js 20번 케이스와 리듬·상황 일치
     shock=충격 가능 리듬(VF/무맥성 VT) · noshock=충격 비적응 리듬(PEA/무수축)
     wet=가슴 젖음(땀·물) · hairy=흉모 있음 · patch=약물 패치 있음 · cspine=경추 손상 의심(턱 밀어올리기) · pregnant=임신 후기(자궁 좌측 이동) · peds=소아(깊이 4~5cm) */
  var CASE_MAP = {
    'cpr-arrest-er':       { branch: 'shock', rhythm: 'VF', rosc: true,  wet: false, hairy: true,  patch: false, cspine: false, pregnant: false, peds: false, note: '응급실 — 무의식·무호흡·무맥박, 심실세동(VF)' },
    'cpr-collapse-ward':   { branch: 'shock', rhythm: 'VF', rosc: false, wet: true,  hairy: true,  patch: false, cspine: false, pregnant: false, peds: false, note: '병실 쓰러짐 — 땀에 젖은 가슴, VF · 2분 재평가 후 계속 CPR' },
    'cpr-peds-arrest':     { branch: 'shock', rhythm: 'VF', rosc: true,  wet: false, hairy: false, patch: false, cspine: false, pregnant: false, peds: true,  note: '소아(보호자 동반) — 소아용 패드·압박 깊이 4~5cm, VF' },
    'cpr-elderly-ward':    { branch: 'noshock', rhythm: 'PEA', rosc: false, wet: false, hairy: true,  patch: true,  cspine: false, pregnant: false, peds: false, note: '고령 — 니트로글리세린 패치 확인, 무맥성 전기활동(PEA)' },
    'cpr-drowning':        { branch: 'noshock', rhythm: '무수축(asystole)', rosc: false, wet: true, hairy: false, patch: false, cspine: false, pregnant: false, peds: false, note: '익수 — 젖은 가슴·저체온, 무수축(asystole)' },
    'cpr-drug-overdose':   { branch: 'noshock', rhythm: 'PEA', rosc: true,  wet: true,  hairy: true,  patch: false, cspine: false, pregnant: false, peds: false, note: '약물 과다복용 — 땀에 젖은 가슴, PEA · 2분 후 ROSC' },
    'cpr-pregnant':        { branch: 'shock', rhythm: 'VF', rosc: true,  wet: false, hairy: false, patch: false, cspine: false, pregnant: true, peds: false, note: '임신 후기(34주) — 자궁 좌측 이동 필요, VF' },
    'cpr-hypothermia':     { branch: 'shock', rhythm: 'VF', rosc: false, wet: true,  hairy: true,  patch: false, cspine: false, pregnant: false, peds: false, note: '저체온 — 젖은 가슴, VF · 보온 유지하며 CPR·제세동' },
    'cpr-sports-collapse': { branch: 'shock', rhythm: 'VF', rosc: true,  wet: true,  hairy: false, patch: false, cspine: true,  pregnant: false, peds: false, note: '운동 중 넘어져 쓰러짐 — 경추 손상 의심(머리-턱 중립·턱 밀어올리기), VF' },
    'cpr-icu-pulseless':   { branch: 'noshock', rhythm: 'PEA', rosc: false, wet: false, hairy: true,  patch: false, cspine: false, pregnant: false, peds: false, note: '중환자실 — 모니터 파형은 있으나 무맥성 전기활동(PEA)' }
  };
  var PRACTICE_CASE = { branch: 'shock', rhythm: 'VF', rosc: true, wet: true, hairy: true, patch: true, cspine: false, pregnant: false, peds: false, note: '연습 — 복도에서 쓰러진 성인, 땀에 젖은 가슴·약물 패치·흉모 있음, VF' };
  var BRANCH_LABEL = { shock: '충격 가능 리듬(VF/무맥성 VT)', noshock: '충격 비적응 리듬(PEA/무수축)' };
  var BRANCH_TEXT = {
    shock: '심전도 분석 결과 — 심실세동(VF)! 제세동이 필요합니다.',
    noshock: '심전도 분석 결과 — 충격 비적응 리듬(PEA/무수축). 제세동 없이 즉시 가슴 압박을 재개합니다.'
  };
  var PREP_REQ = ['자동심장충격기(AED) 본체', '성인용 AED 패드', '소아용 AED 패드', 'BVM(Ambu bag)', '포켓마스크(mouth shield)', '보호구(장갑·마스크·보안경)', '가위', '마른 수건', '일회용 면도기', '구강·비강 기도유지기', '손소독제', '간호기록지'];
  var PREP_TRAPS = [
    ['젖은 수건(습포)', '젖은 수건·습포 — 젖은 가슴에 패드를 붙이면 전류가 분산되어 제세동 효과가 떨어지고 피부 손상 위험이 있습니다. 반드시 마른 수건으로 닦아 건조합니다 (−2)'],
    ['Foley 카테터', 'Foley 카테터는 심폐소생술 물품이 아닙니다 — 불필요한 물품을 카트에 담았습니다 (−2)'],
    ['만료된 AED 패드(유효기간 지남)', '유효기간이 지난 AED 패드는 접착력·전도성이 떨어져 제세동이 실패할 수 있습니다 — 유효기간을 확인한 패드를 사용합니다 (−2)']
  ];
  /* 카트 위에 담은 물품이 놓이는 자리 (3줄: 4 + 4 + 4 = 12) */
  var PREP_SLOTS = [
    [0.330, 0.255], [0.445, 0.255], [0.560, 0.255], [0.675, 0.255],
    [0.330, 0.470], [0.445, 0.470], [0.560, 0.470], [0.675, 0.470],
    [0.330, 0.680], [0.445, 0.680], [0.560, 0.680], [0.675, 0.680]
  ];
  var HELP_OPTS = [
    ['assign', '한 사람을 지정해 “코드블루(119)에 전화해 주세요”, 다른 사람을 지정해 “AED를 가져다주세요”라고 구체적으로 지시한다', '정답 — 지정 호명'],
    ['shout', '“누구든 도와주세요!”라고 막연히 외치기만 한다', '함정 −2 (지정 호명 없음)'],
    ['alone', '혼자 환자를 들어 옮겨 병실 침대로 데려간다', '함정 −2 (이동 금지)']
  ];
  var PULSE_SITE_OPTS = [
    ['carotid', '경동맥(목 옆)을 10초 이내로 촉지한다', '정답 — 경동맥 맥박'],
    ['radial', '손목의 요골맥박으로만 확인한다', '함정 −2 (심정지 시 요골맥박 불신뢰)']
  ];
  var POS_SURFACE_OPTS = [
    ['firm', '단단하고 평평한 바닥(단단한 매트)', '정답 — 충분한 압박 깊이 확보'],
    ['soft', '푹신한 매트리스·침대 위', '함정 −2 (압박 깊이 소실)']
  ];
  var POS_SITE_OPTS = [
    ['lower', '흉골 아래쪽 1/2 (양 젖꼭지 사이 중앙)', '정답 — 흉골 하부 1/2'],
    ['xiphoid', '검상돌기·복부(명치) 쪽', '함정 −2 (간·위 손상 위험)'],
    ['upper', '흉골 위쪽 1/3', '함정 −2 (압박 효과 저하)']
  ];
  var POS_POSTURE_OPTS = [
    ['straight', '팔꿈치를 곧게 펴고 어깨가 환자 가슴과 수직이 되게 한다', '정답 — 체중 실어 수직 압박'],
    ['bent', '팔꿈치를 굽힌 채 팔 힘만으로 압박한다', '함정 −2 (깊이·지구력 저하)'],
    ['side', '환자 옆에서 비스듬히 눕듯이 압박한다', '함정 −2 (수직 압박 아님)']
  ];
  var POS_ROWS_BASE = [
    ['expose', '① 옷을 열어 가슴을 노출하고 단단하고 평평한 곳에 바로 눕힌다'],
    ['hand', '② 한쪽 손꿈치를 흉골 아래쪽 1/2(양 젖꼭지 사이 중앙)에 대고 다른 손을 그 위에 포개어 깍지를 낀다']
  ];
  var POS_ROW_ULM = ['ulm', '③ 임신 후기 — 한 손으로 임신 자궁을 환자 왼쪽으로 밀어 대동맥·하대정맥 압박을 줄인다(자궁 좌측 이동)'];
  var BREATHE_ROWS = [
    ['seal', '① 포켓마스크(mouth shield)로 입과 코를 밀폐해 공기가 새지 않게 한다'],
    ['one_sec', '② 1초 동안 일정하게 불어넣는다 (과도하게 세게·빠르게 불지 않는다)'],
    ['rise', '③ 가슴이 올라오는 것을 눈으로 확인하며 일회 호흡량만큼만 불어넣는다']
  ];
  var SHOCK_ROWS = [
    ['cycle', '① 30:2 비율로 5cycle(2분) 동안 중단 없이 가슴 압박·인공호흡을 반복한다'],
    ['handoff', '② 심폐소생술팀 도착 — 발견·도움 요청·압박 시작 시각, AED 분석 결과·쇼크 횟수·ROSC 여부를 인계한다']
  ];
  /* AED 패드 부착 핫스팟 — 990×605 무대 기준 비율 좌표 (환자 기준 우측=화면 왼쪽) */
  var PAD_SPOTS = [
    ['r_infra', 0.440, 0.360, '우측 쇄골 하방(우측 흉골 옆)'],
    ['l_axilla', 0.655, 0.645, '좌측 유두 아래 액와선(액와중앙선)'],
    ['l_infra', 0.560, 0.360, '좌측 쇄골 하방'],
    ['r_axilla', 0.345, 0.640, '우측 유두 아래 액와선'],
    ['center', 0.500, 0.500, '가슴 한가운데(흉골 중앙)'],
    ['epigastric', 0.500, 0.720, '명치(검상돌기 아래)']
  ];
  var PAD_NUM = ['①', '②', '③', '④', '⑤', '⑥'];
  var PAD_NAMES = { sternum: '흉골 패드', apex: '심첨 패드' };
  var RECORD_RESPS_UI = [
    '흉부압박·인공호흡 30:2(5cycle·2분) 후 심전도 재분석 결과에 따라 제세동·압박 재개를 반복하며 심폐소생술팀에 인계함',
    '제세동 후 ROSC(자발순환 회복) — 맥박·호흡 확인 후 회복자세·의료진에게 보고함',
    '비충격 리듬(PEA/무수축) — 제세동 없이 즉시 가슴 압박을 재개하고 2분마다 리듬 재평가·의료진과 상황 공유함',
    'ROSC 후 재심정지 — 즉시 가슴 압박 재개·심전도 재분석 후 제세동 시행함',
    'CPR 중 늑골 골절음 들렸으나 위치·깊이 확인 후 중단 없이 계속 시행함',
    '보호자에게 시행 상황을 설명하고 안전하게 대기하도록 도움'
  ];
  /* ── SVG 아이콘 (48×48, 통일 외곽선) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'aed': return '<svg viewBox="0 0 48 48"><rect x="6" y="10" width="36" height="30" rx="5" ' + f('#eaf6ff') + o + '/><rect x="11" y="15" width="16" height="11" rx="2" ' + f('#ffffff') + o + '/><path d="M19 17 l-4 6 h4 l-2 5" fill="none" stroke="#d8435f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="34" cy="18" r="4.2" ' + f('#ffe9ee') + o + '/><circle cx="34" cy="30" r="3.4" ' + f('#cfe5f8') + o + '/><path d="M12 33 h12" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'padsadult': return '<svg viewBox="0 0 48 48"><rect x="7" y="12" width="34" height="24" rx="6" ' + f('#ffffff') + o + '/><rect x="12" y="17" width="24" height="14" rx="3" ' + f('#bfe0f6') + o + '/><circle cx="24" cy="24" r="3.4" ' + f('#ffffff') + o + '/><path d="M14 36 C10 39 9 41 7 44" fill="none" ' + o + '/></svg>';
      case 'padsped': return '<svg viewBox="0 0 48 48"><rect x="11" y="15" width="26" height="19" rx="5" ' + f('#ffffff') + o + '/><rect x="15" y="19" width="18" height="11" rx="3" ' + f('#d9f2e6') + o + '/><circle cx="24" cy="24.5" r="2.6" ' + f('#ffffff') + o + '/><path d="M15 34 C12 37 11 39 9 42" fill="none" ' + o + '/><path d="M33 11 v5 M30.5 13.5 h5" stroke="#12906c" stroke-width="2.4" stroke-linecap="round"/></svg>';
      case 'padsexp': return '<svg viewBox="0 0 48 48"><rect x="7" y="12" width="34" height="24" rx="6" ' + f('#ffe9ee') + o + '/><rect x="12" y="17" width="24" height="14" rx="3" ' + f('#f7c9d3') + o + '/><path d="M24 20 v5" stroke="#d8435f" stroke-width="2.8" stroke-linecap="round"/><circle cx="24" cy="29.5" r="1.8" fill="#d8435f"/><path d="M8 8 L40 40" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'bvm': return '<svg viewBox="0 0 48 48"><ellipse cx="21" cy="21" rx="11" ry="13" ' + f('#cfe5f8') + o + '/><path d="M21 34 v5" fill="none" ' + o + '/><rect x="16" y="39" width="10" height="5" rx="2" ' + f('#ffffff') + o + '/><path d="M13 17 C17 14 25 14 29 17" fill="none" stroke="#7fa3c2" stroke-width="2"/><circle cx="36" cy="20" r="4" ' + f('#9fd0f5') + o + '/><path d="M36 24 v9" fill="none" ' + o + '/></svg>';
      case 'pocketmask': return '<svg viewBox="0 0 48 48"><path d="M24 9 C35 9 42 18 42 28 C42 37 34 42 24 42 C14 42 6 37 6 28 C6 18 13 9 24 9 Z" ' + f('#e3f0fb') + o + '/><ellipse cx="24" cy="27" rx="9" ry="6.5" ' + f('#ffffff') + o + '/><rect x="21" y="32" width="6" height="7" rx="2" ' + f('#9fd0f5') + o + '/><path d="M17 15 C21 13 27 13 31 15" fill="none" stroke="#7fa3c2" stroke-width="2"/></svg>';
      case 'ppe': return '<svg viewBox="0 0 48 48"><path d="M10 22 a14 14 0 0 1 28 0 v8 a5 5 0 0 1 -5 5 h-18 a5 5 0 0 1 -5 -5 z" ' + f('#ffffff') + o + '/><rect x="14" y="21" width="9" height="6" rx="2.4" ' + f('#9fd0f5') + o + '/><rect x="25" y="21" width="9" height="6" rx="2.4" ' + f('#9fd0f5') + o + '/><path d="M10 31 c-4 0 -6 2 -6 5 M38 31 c4 0 6 2 6 5" fill="none" ' + o + '/></svg>';
      case 'gloves': return '<svg viewBox="0 0 48 48"><path d="M15 42 V22 a3 3 0 0 1 6 0 v-8 a3 3 0 0 1 6 0 v6 a3 3 0 0 1 6 0 v12 a8 8 0 0 1 -8 10 z" ' + f('#ffffff') + o + '/><path d="M15 30 h18" stroke="#bcd4e6" stroke-width="2"/><path d="M21 22 v-8 M27 20 v-6" fill="none" ' + o + '/></svg>';
      case 'scissors': return '<svg viewBox="0 0 48 48"><circle cx="12" cy="34" r="5.4" fill="none" ' + o + '/><circle cx="12" cy="15" r="5.4" fill="none" ' + o + '/><path d="M16 31 L40 12 M16 18 L40 38" fill="none" ' + o + '/><circle cx="24" cy="25" r="1.8" fill="' + OUT + '"/></svg>';
      case 'towel': return '<svg viewBox="0 0 48 48"><rect x="8" y="14" width="32" height="22" rx="4" ' + f('#ffffff') + o + '/><path d="M8 22 h32 M8 29 h32" stroke="#b9d2e6" stroke-width="2"/><path d="M14 14 v22 M34 14 v22" stroke="#dbe8f1" stroke-width="1.8"/><path d="M30 6 v5 M26.5 11 l3.5 -3 l3.5 3" fill="none" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'wettowel': return '<svg viewBox="0 0 48 48"><rect x="8" y="14" width="32" height="22" rx="4" ' + f('#dceefc') + o + '/><path d="M14 22 c3 -4 7 -4 10 0 c-3 4 -7 4 -10 0 z M25 29 c3 -4 7 -4 10 0 c-3 4 -7 4 -10 0 z" ' + f('#7fb4e8') + ' stroke="#2f79bf" stroke-width="1.6"/><path d="M12 9 l-2 4 M20 7 l-2 4 M29 8 l-2 4" stroke="#2f79bf" stroke-width="2.4" stroke-linecap="round"/><path d="M10 38 L38 10" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'razor': return '<svg viewBox="0 0 48 48"><rect x="9" y="31" width="26" height="8" rx="3" ' + f('#cfe5f8') + o + '/><rect x="12" y="24" width="20" height="7" rx="2" ' + f('#ffffff') + o + '/><path d="M14 24 v-3 M18 24 v-3 M22 24 v-3 M26 24 v-3 M30 24 v-3" stroke="' + OUT + '" stroke-width="2" stroke-linecap="round"/><path d="M38 31 v8" stroke="' + OUT + '" stroke-width="2.6" stroke-linecap="round"/></svg>';
      case 'airway': return '<svg viewBox="0 0 48 48"><path d="M14 12 C22 12 22 22 22 26 C22 32 18 36 26 36 H36" fill="none" stroke="' + OUT + '" stroke-width="11" stroke-linecap="round"/><path d="M14 12 C22 12 22 22 22 26 C22 32 18 36 26 36 H36" fill="none" stroke="#dceefc" stroke-width="6.4" stroke-linecap="round"/><ellipse cx="14" cy="12" rx="5" ry="3.4" ' + f('#ffffff') + o + '/></svg>';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="17" y="18" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="23" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 18 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'foley': return '<svg viewBox="0 0 48 48"><path d="M8 14 C18 14 16 24 26 24 H36" fill="none" stroke="' + OUT + '" stroke-width="6" stroke-linecap="round"/><path d="M8 14 C18 14 16 24 26 24 H36" fill="none" stroke="#f3e3c8" stroke-width="2.8" stroke-linecap="round"/><rect x="30" y="30" width="12" height="12" rx="3" ' + f('#eaf6ff') + o + '/><path d="M36 24 v6" stroke="' + OUT + '" stroke-width="2.4" stroke-linecap="round"/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    var n = String(name || '');
    if (/만료/.test(n)) return 'padsexp';
    if (/소아용/.test(n)) return 'padsped';
    if (/성인용.*패드|AED 패드/.test(n)) return 'padsadult';
    if (/AED/.test(n)) return 'aed';
    if (/BVM|Ambu/.test(n)) return 'bvm';
    if (/포켓마스크|mouth shield/i.test(n)) return 'pocketmask';
    if (/보호구|마스크|보안경/.test(n)) return 'ppe';
    if (/장갑/.test(n)) return 'gloves';
    if (/가위/.test(n)) return 'scissors';
    if (/젖은 수건|습포/.test(n)) return 'wettowel';
    if (/수건/.test(n)) return 'towel';
    if (/면도기/.test(n)) return 'razor';
    if (/기도유지기|기도기/.test(n)) return 'airway';
    if (/손소독/.test(n)) return 'gelbottle';
    if (/기록지/.test(n)) return 'record';
    if (/Foley/i.test(n)) return 'foley';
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
    var p = { name: '김OO', sex: '남', age: 62, regNo: '20261224', birth: '1964-05-14', room: '응급실', dx: '심정지(의심)', cc: '…(반응 없음, 호흡 없음, 맥박 촉지되지 않음)' };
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
  function flowText(v) { v = Number(v) || 0; return (Math.abs(v - Math.round(v)) < 1e-9) ? String(Math.round(v)) : String(v); }
  function rxSummary() {
    var t = S; if (!t) return '';
    var ord = ''; try { ord = String((t.emr && t.emr.order) || '').trim(); } catch (e) {}
    if (!ord) ord = '기본 심폐소생술(BLS) 및 제세동기 적용(AED) — 30:2 · 5cm · 100~120회/분';
    return ord;
  }
  function secText(v) { v = Math.max(0, Number(v) || 0); return (Math.floor(v * 10) / 10).toFixed(1); }
  function hhmmNow() { var d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function buildItems() {
    var list = [];
    PREP_REQ.forEach(function (n) { list.push({ i: list.length, name: n, ok: true, icon: kindOf(n), grp: 'req', err: '' }); });
    PREP_TRAPS.forEach(function (x) { list.push({ i: list.length, name: x[0], ok: false, icon: kindOf(x[0]), grp: 'trap', err: x[1] }); });
    return list;
  }
  function nine(x) { return [x, x, x, x, x, x, x, x, x]; }
  function compAvgBpm(c) {
    if (!c || !c.taps || c.taps.length < 2) return 0;
    var sum = 0, n = 0;
    for (var i = 1; i < c.taps.length; i++) { var iv = (c.taps[i] - c.taps[i - 1]) / 1000; if (iv > 0 && iv < 5) { sum += iv; n++; } }
    if (!n) return 0;
    return 60 / (sum / n);
  }
  function newHyg() { return { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] }; }
  function newCheck() { return { safe: false, conscious: false, help: '', helpOk: false }; }
  function newPulse() { return { site: '', siteOk: false, breath: false, started: false, startAt: 0, elapsed: 0, done: false, ms: 0 }; }
  function newPosition() { return { surface: '', surfaceOk: false, site: '', siteOk: false, posture: '', postureOk: false, rows: { expose: false, hand: false, ulm: false } }; }
  function newCompress() { return { depth: 4.0, recoil: false, taps: [], count: 0, avgBpm: 0, done: false, evaluated: false }; }
  function newBreathe() { return { airway: '', airwayOk: false, breaths: 0, rows: { seal: false, one_sec: false, rise: false }, overvent: false, done: false }; }
  function newAedprep() { return { rows: { power: false, expose: false, patch: false, dry: false, shave: false } }; }
  function newPads() { return { active: 'sternum', placed: { sternum: '', apex: '' }, ok: { sternum: false, apex: false }, cable: false, wetPen: false, patchPen: false }; }
  function newAnalyze() { return { started: false, startAt: 0, t: 0, dur: 3.0, done: false, safe: false, contact: false, kind: '' }; }
  function newShock() { return { phase: 'idle', chargedAt: 0, safe: false, shockCount: 0, shockAt: 0, resumeDeadline: 0, resumePen: false, resumed: false, resumedAt: 0, rechecked: false, rosc: false, rows: { cycle: false, handoff: false }, trap: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }
  function posRows() { return S && S.pregnant ? POS_ROWS_BASE.concat([POS_ROW_ULM]) : POS_ROWS_BASE.slice(); }
  function aedRows() {
    var r = [['power', '① AED 전원을 켠다'], ['expose', '② 가슴을 충분히 노출시킨다']];
    if (S && S.patch) r.push(['patch', '③ 약물 패치·금속 목걸이를 제거한다']);
    if (S && S.wet) r.push(['dry', '④ 마른 수건으로 가슴의 물기·땀을 닦아 건조한다']);
    if (S && S.hairy) r.push(['shave', '⑤ 일회용 면도기로 패드 부착 부위의 털을 제거한다']);
    return r;
  }
  function recordChecks() {
    return [
      '현장 안전을 확인하고 양쪽 어깨를 두드리며 “괜찮으세요?” 의식을 확인한 뒤, 한 사람을 지정해 도움(코드블루/119)을 요청하고 다른 사람에게 AED를 가져오도록 지시했다',
      '경동맥 맥박을 10초 이내로 촉지하며 동시에 호흡 유무를 확인하고 맥박이 없어 즉시 가슴 압박을 시작했다',
      '단단하고 평평한 바닥에 눕히고 흉골 아래쪽 1/2(양 젖꼭지 사이 중앙)에 손꿈치를 대고 깍지를 끼워 팔꿈치를 편 수직 자세로 준비했다',
      '가슴 압박을 30회 시행했다 — 깊이 약 5cm(최대 6cm)·속도 100~120회/분·압박 후 완전한 이완을 유지했다',
      '머리 기울임-턱 들기(경추 손상 의심 시 턱 밀어올리기)로 기도를 확보하고 1초간 가슴 상승을 보며 인공호흡을 2회 시행했다(30:2)',
      'AED 전원을 켜고 가슴을 노출시켜 물기·약물 패치·흉모를 제거한 뒤, 흉골 패드는 우측 쇄골 아래·심첨 패드는 좌측 유두 아래 액와선에 부착하고 케이블을 연결했다',
      '심전도 분석 중 “모두 떨어지세요!”라고 지시하며 환자 접촉을 피했다',
      '분석 결과에 따라 제세동(충격 가능 리듬) 또는 즉시 가슴 압박 재개(비충격 리듬)를 시행하고, 쇼크 직후 즉시 가슴 압박을 재개해 30:2로 5cycle(2분) 시행 후 리듬을 재평가했다',
      '심폐소생술팀 도착 시 발견·도움 요청·압박 시작 시각·AED 분석 결과·쇼크 횟수·ROSC 여부를 인계하고 물과 비누로 손위생을 시행했다'
    ];
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || 'OO(남/62). 복도에서 쓰러진 채 발견. 의식·호흡 없음. 기본 심폐소생술(BLS)을 시행하고 AED를 적용하세요.';
    var pt = parsePatient(rxText, boot);
    var caseId = '';
    try { caseId = String((boot && boot.osceCase && boot.osceCase.id) || '').split('|')[0]; } catch (e) {}
    var emr = (boot && boot.osceCase && boot.osceCase.emr) || null;
    var cs = CASE_MAP[caseId] || PRACTICE_CASE;
    var age = Number(pt.age) || 62;
    var peds = !!cs.peds || age < 14;
    var st = {
      id: 20, name: '20 기본 심폐소생술 및 제세동기 적용(BLS/AED)', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 600, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }), stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; }),
      patient: pt, rxText: rxText, emr: emr, caseId: caseId, caseNote: cs.note,
      branch: cs.branch, rhythm: cs.rhythm, rosc: !!cs.rosc, wet: !!cs.wet, hairy: !!cs.hairy, patch: !!cs.patch,
      cspine: !!cs.cspine, pregnant: !!cs.pregnant, peds: peds,
      depthMin: peds ? 4.0 : 5.0, depthMax: peds ? 5.0 : 6.0,
      times: { found: hhmmNow(), help: '', compStart: '', aed: '', shock: '' },
      items: buildItems(), prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false,
      hygList: { main: newHyg(), fin: newHyg() },
      check: newCheck(), pulse: newPulse(), position: newPosition(), compress: newCompress(), breathe: newBreathe(),
      aedprep: newAedprep(), pads: newPads(), analyze: newAnalyze(), shock: newShock(), record: newRecord(),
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
    var d = document.createElement('div'); d.className = 'cpr-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.cpr-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }
  function cprimg(href, x, y, w, h, fit) {
    return '<image href="assets/cpr/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"' + (fit ? ' preserveAspectRatio="xMidYMid meet"' : ' preserveAspectRatio="none"') + '/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function cprSceneImg(file) {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + cprimg(file, 0, 0, 990, 605);
  }
  function svgDefs() {
    return '<defs>' +
      '<linearGradient id="cprCardG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e3f0fb"/><stop offset="1" stop-color="#cfe5f8"/></linearGradient>' +
      '</defs>';
  }
  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }
  function suppliesScene() { return cprSceneImg('cpr_supplies.webp'); }
  function compressScene() { return cprSceneImg('cpr_compress.webp'); }
  function airwayScene() { return cprSceneImg('cpr_airway_shock.webp'); }
  function padsScene() { return cprSceneImg('cpr_aed_pads.webp'); }
  function torsoScene() {
    var o = 'stroke="' + OUT + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>';
    h += '<ellipse cx="495" cy="560" rx="300" ry="30" fill="#dcebf5"/>';
    /* arms */
    h += '<path d="M352 196 C312 270 300 390 290 520 L358 528 C364 410 372 300 398 214 Z" fill="#f8d7c2" ' + o + '/>';
    h += '<path d="M638 196 C678 270 690 390 700 520 L632 528 C626 410 618 300 592 214 Z" fill="#f8d7c2" ' + o + '/>';
    /* neck */
    h += '<path d="M450 44 C450 90 444 120 420 146 L570 146 C546 120 540 90 540 44 Z" fill="#f6d0b8" ' + o + '/>';
    /* torso */
    h += '<path d="M346 180 C416 136 574 136 644 180 C678 292 674 420 630 524 L360 524 C316 420 312 292 346 180 Z" fill="#f8d7c2" ' + o + '/>';
    /* clavicles */
    h += '<path d="M492 172 C456 176 410 186 366 204" fill="none" stroke="#e0a98f" stroke-width="4.5" stroke-linecap="round"/>';
    h += '<path d="M498 172 C534 176 580 186 624 204" fill="none" stroke="#e0a98f" stroke-width="4.5" stroke-linecap="round"/>';
    /* sternum */
    h += '<path d="M495 190 L495 398" fill="none" stroke="#e6b49c" stroke-width="7" stroke-linecap="round" opacity=".85"/>';
    h += '<path d="M478 398 C488 412 502 412 512 398" fill="none" stroke="#e0a98f" stroke-width="5" stroke-linecap="round"/>';
    /* rib hints */
    h += '<path d="M495 236 C452 232 420 244 392 266 M495 236 C538 232 570 244 598 266 M495 286 C446 284 408 298 378 326 M495 286 C544 284 582 298 612 326 M495 346 C452 348 418 362 392 384 M495 346 C538 348 572 362 598 384" fill="none" stroke="#ecc0a9" stroke-width="3" stroke-linecap="round" opacity=".8"/>';
    /* nipples */
    h += '<circle cx="396" cy="330" r="8" fill="#e3a38c" stroke="#c98a74" stroke-width="2"/>';
    h += '<circle cx="594" cy="330" r="8" fill="#e3a38c" stroke="#c98a74" stroke-width="2"/>';
    /* umbilicus */
    h += '<ellipse cx="495" cy="486" rx="7" ry="9" fill="#e6b49c" stroke="#c98a74" stroke-width="2"/>';
    /* side labels */
    h += '<rect x="52" y="256" width="150" height="44" rx="12" fill="#ffffff" stroke="#c9dbe9" stroke-width="2"/>';
    h += '<text x="127" y="284" text-anchor="middle" font-size="19" font-weight="800" fill="#17364d">환자 우측</text>';
    h += '<rect x="788" y="256" width="150" height="44" rx="12" fill="#ffffff" stroke="#c9dbe9" stroke-width="2"/>';
    h += '<text x="863" y="284" text-anchor="middle" font-size="19" font-weight="800" fill="#17364d">환자 좌측</text>';
    h += '<path d="M206 278 L300 278 M784 278 L692 278" stroke="#7fa3c2" stroke-width="3" stroke-dasharray="7 7" stroke-linecap="round"/>';
    return h;
  }
  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    var HOME_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg>';
    var CHART_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg>';
    return '<div class="cpr-root" id="cpr-root">' +
      '<header class="cpr-top">' +
        '<button type="button" class="cpr-home" data-act="cpr-home" aria-label="술기 목록으로">' + HOME_IC + '</button>' +
        '<div class="cpr-ttl"><small>핵심기본간호술 4.1판 · 평가항목 20</small><b>기본 심폐소생술 및 제세동기 적용 · 30:2 · 5cm · 100~120회/분 · AED</b></div>' +
        '<div class="cpr-hudsp"></div>' +
        '<div class="cpr-hudright">' +
          '<button type="button" class="cpr-pill" id="cpr-hyg-soap" data-act="cpr-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="cpr-pill" id="cpr-hyg-gel" data-act="cpr-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="cpr-clock">⏱ <span id="cpr-elapsed">00:00</span><em>/ 10:00</em></div>' +
          '<div class="cpr-score" id="cpr-score">100<small>점</small><em id="cpr-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="cpr-chartbtn" data-act="cpr-emr" aria-label="EMR 전자 의무기록 열기">' + CHART_IC + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="cpr-stepbar"><b id="cpr-steplabel">1/11 물품 준비</b><button type="button" class="cpr-rxchip" id="cpr-rxchip" aria-label="현재 처방"></button><div class="cpr-prog" id="cpr-prog"></div></div>' +
      '<div class="cpr-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="cpr-inst-tx"></p><div class="cpr-ctawrap" id="cpr-cta"></div></div>' +
      '<div class="cpr-body">' +
        '<main class="cpr-stage" id="cpr-stage">' +
          '<div class="cpr-frame" id="cpr-frame">' +
            '<svg class="cpr-svg" id="cpr-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="cpr-ov" id="cpr-ov"></div>' +
          '</div>' +
          '<div class="cpr-toasts" id="cpr-toasts"></div>' +
        '</main>' +
        '<aside class="cpr-tray" id="cpr-tray">' +
          '<div class="cpr-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="cpr-traytitle">필요한 물품</span></b><small id="cpr-traysub">눌러서 선택하세요 (함정 주의)</small></div>' +
          '<div class="cpr-tray-list" id="cpr-tray-list"></div>' +
          '<div class="cpr-tray-ind" id="cpr-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="cpr-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--cpr-vh', h + 'px');
      M.root.style.setProperty('--cpr-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#cpr-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#cpr-elapsed'), score: host.querySelector('#cpr-score'), delta: host.querySelector('#cpr-delta'),
      hygSoap: host.querySelector('#cpr-hyg-soap'), hygGel: host.querySelector('#cpr-hyg-gel'),
      steplabel: host.querySelector('#cpr-steplabel'), prog: host.querySelector('#cpr-prog'), instTx: host.querySelector('#cpr-inst-tx'),
      stage: host.querySelector('#cpr-stage'), frame: host.querySelector('#cpr-frame'), svg: host.querySelector('#cpr-svg'), ov: host.querySelector('#cpr-ov'),
      cta: host.querySelector('#cpr-cta'), toasts: host.querySelector('#cpr-toasts'), tray: host.querySelector('#cpr-tray'), trayList: host.querySelector('#cpr-tray-list'),
      trayInd: host.querySelector('#cpr-tray-ind'), trayTitle: host.querySelector('#cpr-traytitle'), traySub: host.querySelector('#cpr-traysub'), fx: host.querySelector('#cpr-fx'),
      rxchip: host.querySelector('#cpr-rxchip')
    };
    if (isFloatingBarEnv()) M.root.classList.add('cpr-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '20cpr|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__CPRSIM_SESSION && window.__CPRSIM_SESSION.key === sessionKey && window.__CPRSIM_SESSION.S && !window.__CPRSIM_SESSION.S.done) {
      S = window.__CPRSIM_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(20);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__CPRSIM_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    try { ['cpr_supplies.webp', 'cpr_compress.webp', 'cpr_aed_pads.webp', 'cpr_airway_shock.webp'].forEach(function (f) { var im = new Image(); im.src = 'assets/cpr/' + f; }); } catch (ePre) {}
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-cprsim', '1');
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
    document.documentElement.removeAttribute('data-cprsim');
    M = null;
    if (!keepSession) { window.__CPRSIM_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ cprsimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__CPRSIM_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-cprsim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('cpr-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    M.root.style.setProperty('--cpr-fw', w + 'px');
    M.root.style.setProperty('--cpr-fl', fl + 'px');
    M.root.style.setProperty('--cpr-ft', ft + 'px');
    M.root.style.setProperty('--cpr-fh', h + 'px');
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
     파형 SVG (Pleth · Lead II ECG)
     ═══════════════════════════════════════════════════════════════ */
  function plethPath(w, h) {
    var pts = [], cy = h * 0.55, amp = h * 0.32, per = w / 4.2;
    for (var x = 0; x <= w; x += 2) {
      var t = (x % per) / per;
      var v;
      if (t < 0.10) v = 0;
      else if (t < 0.22) v = Math.sin((t - 0.10) / 0.12 * Math.PI) * 0.55;
      else if (t < 0.40) v = 1.0 - (t - 0.22) / 0.18 * 0.75;
      else if (t < 0.52) v = 0.25;
      else if (t < 0.64) v = 0.25 + Math.sin((t - 0.52) / 0.12 * Math.PI) * 0.22;
      else v = 0;
      pts.push((x).toFixed(1) + ',' + (cy - v * amp).toFixed(1));
    }
    return pts.join(' ');
  }
  function ecgValue(kind, beatIdx, t) {
    // t in [0,1) over one beat
    var stElev = kind === 'st_elev';
    if (kind === 'vf') {
      var s = Math.sin(t * Math.PI * 2 * 3.1 + beatIdx) * Math.sin(t * Math.PI + 0.4);
      return s * 0.85;
    }
    var v = 0;
    if (kind === 'afib') {
      if (t > 0.06 && t < 0.22) v += Math.sin(t / 0.16 * Math.PI) * 0.10;
    } else {
      if (t > 0.10 && t < 0.22) v += Math.sin((t - 0.10) / 0.12 * Math.PI) * 0.22;
    }
    if (t >= 0.27 && t < 0.30) v += -0.14;
    else if (t >= 0.30 && t < 0.37) v += 1.0 * Math.sin((t - 0.30) / 0.07 * Math.PI * 0.5 + 0) * Math.sin((t - 0.30) / 0.07 * Math.PI);
    else if (t >= 0.37 && t < 0.43) v += -0.32;
    else if (t >= 0.43 && t < 0.52) v += stElev ? 0.42 : 0;
    else if (t >= 0.52 && t < 0.74) v += Math.sin((t - 0.52) / 0.22 * Math.PI) * (stElev ? 0.42 : 0.30);
    return v;
  }
  function ecgPoints(kind, w, h) {
    var cy = h * 0.62, amp = h * 0.36, pts = [];
    var baseRR = kind === 'sinus_brady' ? 0.26 * w : kind === 'sinus_tachy' ? 0.105 * w : kind === 'afib' ? 0.15 * w : 0.175 * w;
    var rng = 987654321;
    function rnd() { rng = (rng * 1103515245 + 12345) & 0x7fffffff; return rng / 0x7fffffff; }
    var bx = 0, bidx = 0;
    var rrList = [];
    while (bx < w + baseRR) {
      var rr = baseRR;
      if (kind === 'afib') rr = baseRR * (0.58 + rnd() * 0.85);
      rrList.push(rr); bx += rr; bidx++;
    }
    var x = 0, bi = 0, start = 0;
    var stepX = 1.6;
    for (var px = 0; px <= w; px += stepX) {
      while (px >= start + rrList[bi] && bi < rrList.length - 1) { start += rrList[bi]; bi++; }
      var t = (px - start) / rrList[bi];
      var v = ecgValue(kind, bi, clamp(t, 0, 1));
      pts.push(px.toFixed(1) + ',' + (cy - v * amp).toFixed(1));
    }
    return pts.join(' ');
  }

  /* ═══════════════════════════════════════════════════════════════
     페인트 (HUD · 단계바 · 안내 · 무대 · 오버레이 · 트레이 · CTA)
     ═══════════════════════════════════════════════════════════════ */
  function paintAll() {
    paintHud(); paintStepbar(); paintInst(); paintTray(); layoutFrame(); paintScene(); paintOverlay(); paintCta(); updateLive(); syncModals();
  }
  function hygNeedAt() {
    var id = curStep().id;
    if (id === 'shock') return S.hygList.fin.count > 0 ? '' : 'fin';
    return '';
  }
  function hygDoneAt() {
    var id = curStep().id;
    if (id === 'shock') return S.hygList.fin.count > 0;
    return false;
  }
  function paintHud() {
    if (!M) return;
    var sc = M.refs.score;
    sc.className = 'cpr-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="cpr-delta"></em>';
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
    var rc = M.refs.rxchip || document.getElementById('cpr-rxchip');
    if (rc && S) {
      rc.innerHTML = '처방 · <i class="tp tp-tab">BLS</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
      rc.setAttribute('data-mode', 'cpr');
    }
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') {
      var okN = S.items.filter(function (x) { return x.ok; }).length;
      return '처방을 확인하고 필요 물품 ' + okN + '개를 카트에 담으세요 — 젖은 수건·Foley·만료 패드는 함정 −2!';
    }
    if (step === 'check') {
      var c = S.check;
      if (!c.safe) return '① 먼저 현장 안전을 확인하세요 — 주변 위험 요소와 나의 안전 (누락 −2!).';
      if (!c.conscious) return '② 양쪽 어깨를 두드리며 “괜찮으세요?” 의식을 확인하세요.';
      if (!c.helpOk) return c.help ? '도움 요청 방법이 올바르지 않습니다 — 다시 선택하세요 (−2).' : '③ 반응 없음 — 한 사람 지정 도움 요청 + 다른 사람 AED 요청 (누락 −2!).';
      return '현장 안전·의식 확인·도움 요청 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'pulse') {
      var p = S.pulse;
      if (!p.siteOk) return p.site ? '요골맥박만으로 판단 금지 — 경동맥을 10초 이내로 촉지하세요 (−2).' : '① 경동맥 맥박을 5초 이상~10초 이내로 촉지합니다 (요골 −2).';
      if (!p.breath) return '② 경동맥 촉지와 동시에 호흡 유무(가슴 상승·호흡음)를 확인하세요.';
      if (!p.started) return '③ [확인 시작]을 누르고 5~10초 사이에 [확인 종료] — 10초 초과 −2!';
      if (p.elapsed < 5) return '확인 중… ' + p.elapsed.toFixed(1) + '초 — 아직 5초가 되지 않았습니다. 계속 촉지하세요. (10초를 넘기면 −2!)';
      return '확인 중… ' + p.elapsed.toFixed(1) + '초 — 5~10초 사이에 [확인 종료]를 누르세요.';
    }
    if (step === 'position') {
      var ps = S.position;
      if (!ps.surfaceOk) return ps.surface ? '푹신한 곳은 압박 깊이가 소실됩니다 — 다시 선택하세요 (−2).' : '① 단단하고 평평한 바닥에 눕히세요 (푹신한 매트리스 −2!).';
      if (!ps.siteOk) return ps.site ? '압박 위치가 틀렸습니다 — 흉골 아래쪽 1/2을 다시 선택하세요 (−2).' : '② 압박 위치 — 흉골 아래쪽 1/2, 양 젖꼭지 사이 중앙 (검상돌기 −2!).';
      if (!ps.postureOk) return ps.posture ? '압박 자세가 틀렸습니다 — 팔꿈치 곧게·어깨 수직으로 다시 선택 (−2).' : '③ 압박 자세 — 팔꿈치 곧게, 어깨가 가슴과 수직 (굽힘 −2!).';
      var missPos = posRows().filter(function (r) { return !ps.rows[r[0]]; });
      if (missPos.length) return '준비 ' + (posRows().length - missPos.length) + '/' + posRows().length + ' — ' + missPos[0][1].replace(/^[①②③④⑤]\\s*/, '');
      return '압박 위치·자세 준비 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'compress') {
      var cp = S.compress;
      if (cp.done) return '30회 압박 완료 — 평균 ' + Math.round(cp.avgBpm) + '회/분 · 깊이 ' + cp.depth.toFixed(1) + ' cm. [확인 완료 →]를 누르세요.';
      if (!cp.recoil) return '① [완전 이완]을 체크하고 깊이를 ' + (S.peds ? '4~5' : '5(최대 6)') + 'cm로 맞추세요.';
      return '② [가슴 압박]을 100~120회/분 리듬으로 ' + cp.count + '/30회 누르세요' + (cp.count >= 2 ? ' — 현재 ' + Math.round(compAvgBpm(cp)) + '회/분' : '') + '.';
    }
    if (step === 'breathe') {
      var br = S.breathe;
      if (!br.airwayOk) {
        if (br.airway) return S.cspine ? '경추 손상 의심! 머리 기울임은 경추를 움직입니다 — 턱 밀어올리기(jaw thrust)를 다시 선택하세요 (−2).' : '머리 기울임-턱 들기(head-tilt chin-lift)를 다시 선택하세요 (−2).';
        return '① 기도 개방법을 고르세요 — ' + (S.cspine ? '경추 손상 의심! 턱 밀어올리기(jaw thrust)' : '머리 기울임-턱 들기 (경추 손상 의심 시 jaw thrust)');
      }
      var missBr = BREATHE_ROWS.filter(function (r) { return !br.rows[r[0]]; });
      if (missBr.length) return '인공호흡 준비 ' + (3 - missBr.length) + '/3 — ' + missBr[0][1].replace(/^[①②③④]\\s*/, '');
      if (br.breaths < 2) return '② 1초씩 가슴 상승을 확인하며 인공호흡 2회 — ' + br.breaths + '/2회 (과다 환기 −2).';
      return '기도 개방·인공호흡 2회 완료 — 30:2 비율로 [확인 완료 →]를 누르세요.';
    }
    if (step === 'aedprep') {
      var ar = aedRows(), missAr = ar.filter(function (r) { return !S.aedprep.rows[r[0]]; });
      if (missAr.length) return 'AED 도착 — 패드 부착 준비 ' + (ar.length - missAr.length) + '/' + ar.length + ' — ' + missAr[0][1].replace(/^[①②③④⑤]\\s*/, '');
      return 'AED 전원 켜기·패드 부착 준비 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'pads') {
      var pd = S.pads;
      if (!pd.ok.sternum) return '① 흉골 패드를 부착하세요 — 토르소 ①~⑥ 중 우측 쇄골 아래(우측 흉골 옆) 자리를 누르세요 (−2!).';
      if (!pd.ok.apex) return '② 심첨 패드를 부착하세요 — ①~⑥ 중 좌측 유두 아래 액와선 자리를 누르세요 (−2!).';
      if (!pd.cable) return '③ 패드 케이블을 AED 본체에 연결하세요.';
      return 'AED 패드 부착 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'analyze') {
      var an = S.analyze;
      /* v2.35.2 — 분석 전(analyze 시작 전)에만 안내하고, 시작 후에는 분석 중/완료(안전 지시 누락 포함) 상태별 문구로 전환 */
      if (!an.started) return '주변에 “모두 떨어지세요!”라고 알리고 [심전도 분석 시작] — 분석 중 접촉 금지 (−2!).';
      if (!an.done) return '심전도 분석 중… ' + Math.max(0, Math.ceil(an.t)) + '초 — [모두 떨어지세요! 지시] · 환자 접촉 금지 (−2!).';
      if (!an.safe) return '분석 중 “모두 떨어지세요!” 지시 누락 — [확인 완료 →] 시 감점 (−2).';
      return '심전도 분석 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'shock') {
      var sh = S.shock, isShock = S.branch === 'shock';
      if (isShock) {
        if (sh.phase === 'idle') return '충격 가능 리듬(VF) — [충전]을 누르세요. 충전 후 모두 떨어지세요! → 제세동.';
        if (sh.phase === 'charged') {
          if (!sh.safe) return '충전 완료 — [모두 떨어지세요! 지시] 후 [제세동(쇼크) 시행] (안전 확인 누락 −2!).';
          return '모두 떨어짐 확인 ✓ — [제세동(쇼크) 시행]을 누르세요.';
        }
        if (sh.phase === 'shocked') return '제세동 시행! 즉시 [가슴 압박 재개]를 누르세요 — 지연하면 −2!';
      } else {
        if (sh.phase === 'idle') return '충격 비적응 리듬(' + S.rhythm + ') — 제세동 없이 즉시 [가슴 압박 재개] (−2!).';
      }
      if (sh.phase === 'resumed') {
        var missSh = SHOCK_ROWS.filter(function (r) { return !sh.rows[r[0]]; });
        if (missSh.length) return '가슴 압박 재개 ✓ — ' + missSh[0][1].replace(/^[①②③]\\s*/, '').slice(0, 34) + ' …';
        return '가슴 압박 재개 ✓ — [2분 후 리듬 재평가]를 누르세요.';
      }
      if (sh.phase === 'rechecked') {
        var missSh2 = SHOCK_ROWS.filter(function (r) { return !sh.rows[r[0]]; });
        if (missSh2.length) return '재평가 완료 — ' + missSh2[0][1].replace(/^[①②③]\\s*/, '').slice(0, 40) + ' …';
        if (S.hygList.fin.count < 1) return '심폐소생팀 인계 완료 — 물과 비누로 손위생(6단계)을 시행하세요 (미시행 −2!).';
        return '모두 완료 — [간호 완료 →]를 누르세요. ' + (sh.rosc ? 'ROSC 확인!' : '계속 CPR 유지·팀 인계.');
      }
      return '';
    }
    if (step === 'recordstep') return '간호기록지에 주호소(c.c)·발견/도움요청/압박 시작 시각·30:2 주기/속도/깊이·AED 분석 결과/쇼크 횟수·ROSC 여부·대상자 반응을 기록하세요.';
    return '';
  }
  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="cpr-cd-in"><span class="cpr-cd-ring"><i id="cpr-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="cpr-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="cpr-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('cpr-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('cpr-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }
  function instRefresh() { if (M && S && !S.complete) M.refs.instTx.textContent = curInstruction(); }

  /* ═══════════════════════════════════════════════════════════════
     단계별 카드 · 오버레이
     ═══════════════════════════════════════════════════════════════ */
  function lrow(act, k, on, text) {
    return '<button type="button" class="cpr-lrow' + (on ? ' on' : '') + '" data-act="' + act + '" data-k="' + k + '"><span>' + (on ? '✓ ' : '') + esc(text) + '</span></button>';
  }
  function optbtn(act, k, cls, b, small) {
    return '<button type="button" class="cpr-optbtn' + (cls || '') + '" data-act="' + act + '" data-k="' + k + '"><b>' + b + '</b><small>' + small + '</small></button>';
  }
  function rxCardHTML() {
    var p = S.patient;
    return '<div class="cpr-card cpr-rxcard" id="cpr-rxcard">' +
      '<div class="t">📋 처방 · <span class="cpr-rxtp">BLS</span></div>' +
      '<div class="rxline">' + esc(rxSummary()) + '</div>' +
      '<div class="rxsub">' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ') · ' + esc(p.room) + ' · ' + esc(p.dx) + '</div>' +
      '</div>';
  }
  function checkCardHTML() {
    var c = S.check, p = S.patient;
    return rxCardHTML() +
      '<div class="cpr-card cpr-stepcard cpr-linecard" id="cpr-ckcard"><div class="t">🛡 현장 안전 · 의식 확인 · 도움 요청</div>' +
      '<div class="cpr-vitsub">반응이 없으면 <b>즉시</b> — 한 사람을 지정해 도움(코드블루/119)을, 다른 사람을 지정해 <b>AED</b>를 가져오도록 지시합니다.</div>' +
      lrow('cpr-check-row', 'safe', c.safe, '① 현장 안전 확인 — 주변 위험 요소(물·전선·계단 등)와 나의 안전을 먼저 확인한다') +
      lrow('cpr-check-row', 'conscious', c.conscious, '② 양쪽 어깨를 가볍게 두드리며 “괜찮으세요?”라고 말해 의식을 확인한다') +
      '<div class="cpr-vitsub" style="margin-top:4px;">③ 도움 요청 방법 — ' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ', ' + esc(p.room) + ') · 반응 없음</div>' +
      '<div class="cpr-optrow">' +
      HELP_OPTS.map(function (o) {
        var cls = c.help === o[0] ? (c.helpOk ? ' on' : ' bad') : '';
        return optbtn('cpr-help-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>' +
      '<div class="cpr-tuberes"><span>대상자</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ') · ' + esc(p.room) + ' · ' + esc(p.dx) + ' — 반응 없음, 호흡 없음</b></div>' +
      '<div class="cpr-note">현장 안전 누락 −2! · 지정 호명 없는 막연한 도움 요청 −2! · 환자를 함부로 이동 금지!</div></div>';
  }
  function pulseCardHTML() {
    var p = S.pulse;
    return '<div class="cpr-card cpr-stepcard cpr-linecard" id="cpr-plcard"><div class="t">⏱ 호흡 · 경동맥 맥박 동시 확인 (5~10초)</div>' +
      '<div class="cpr-vitsub">① 경동맥 맥박을 <b>10초 이내</b>로 촉지하며, <b>동시에</b> 호흡 유무(가슴 상승·호흡음)를 확인합니다.</div>' +
      '<div class="cpr-optrow">' +
      PULSE_SITE_OPTS.map(function (o) {
        var cls = p.site === o[0] ? (p.siteOk ? ' on' : ' bad') : '';
        return optbtn('cpr-pulse-site', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>' +
      lrow('cpr-pulse-row', 'breath', p.breath, '② 촉지와 동시에 호흡 유무를 확인한다 (가슴 상승·호흡음 관찰)') +
      '<div class="cpr-timerbox"><div class="cpr-timerring"><b id="cpr-pulse-sec">' + (p.started ? p.elapsed.toFixed(1) : '0.0') + '</b><small>초 / 5~10초</small></div>' +
      '<div class="cpr-timerbtns">' +
      '<button type="button" class="cpr-cta cpr-cardbtn" data-act="cpr-pulse-start">' + (p.started ? '다시 시작' : '맥박·호흡 확인 시작') + '</button>' +
      '<button type="button" class="cpr-cta alt cpr-cardbtn" data-act="cpr-pulse-stop">확인 종료</button>' +
      '</div></div>' +
      '<div class="cpr-tuberes"><span>확인 중</span><b>맥박 없음 · 호흡 없음 — 10초를 넘기면 확인 지연으로 감점(−2)되고 자동 종료됩니다</b></div>' +
      '<div class="cpr-note">5초 이상~10초 이내! · 10초 초과 지연 −2! · 요골(손목)맥박으로만 확인 −2!</div></div>';
  }
  function positionCardHTML() {
    var p = S.position;
    return '<div class="cpr-card cpr-stepcard cpr-linecard" id="cpr-pscard"><div class="t">🧎 가슴 압박 위치 · 자세 준비</div>' +
      '<div class="cpr-vitsub">① 바닥(표면) — 단단하고 평평한 곳에 눕힙니다.</div>' +
      '<div class="cpr-optrow cpr-optrow2">' +
      POS_SURFACE_OPTS.map(function (o) {
        var cls = p.surface === o[0] ? (p.surfaceOk ? ' on' : ' bad') : '';
        return optbtn('cpr-pos-surface', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>' +
      '<div class="cpr-vitsub" style="margin-top:4px;">② 압박 위치 — 흉골 아래쪽 1/2, 양 젖꼭지 사이 중앙!</div>' +
      '<div class="cpr-optrow cpr-optrow2">' +
      POS_SITE_OPTS.map(function (o) {
        var cls = p.site === o[0] ? (p.siteOk ? ' on' : ' bad') : '';
        return optbtn('cpr-pos-site', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>' +
      '<div class="cpr-vitsub" style="margin-top:4px;">③ 압박 자세 — 팔꿈치 곧게, 어깨 수직!</div>' +
      '<div class="cpr-optrow cpr-optrow2">' +
      POS_POSTURE_OPTS.map(function (o) {
        var cls = p.posture === o[0] ? (p.postureOk ? ' on' : ' bad') : '';
        return optbtn('cpr-pos-posture', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>' +
      '<div class="cpr-vitsub" style="margin-top:4px;">④ 준비 순서 — 직접 눌러 진행하세요</div>' +
      posRows().map(function (r) { return lrow('cpr-pos-row', r[0], p.rows[r[0]], r[1]); }).join('') +
      '<div class="cpr-note">푹신한 매트리스 −2! · 검상돌기·복부(명치) 압박 −2! · 팔꿈치 굽힘 −2!' + (S.pregnant ? ' · 임신 후기 — 자궁 좌측 이동 필수!' : '') + '</div></div>';
  }
  function compressCardHTML() {
    var c = S.compress;
    var dmin = S.depthMin, dmax = S.depthMax;
    var live = c.count >= 2 ? Math.round(compAvgBpm(c)) : 0;
    return '<div class="cpr-card cpr-stepcard cpr-linecard cpr-compcard" id="cpr-cocard"><div class="t">💪 가슴 압박 30회 — ' + (S.peds ? '4~5' : '5(최대 6)') + 'cm · 100~120회/분 · 완전 이완</div>' +
      '<div class="cpr-vitsub">① 압박 깊이 — 슬라이더로 조절 (' + (S.peds ? '소아 4~5cm' : '성인 5cm·최대 6cm') + ')</div>' +
      '<div class="cpr-depthrow"><input type="range" id="cpr-depth-range" min="3" max="7" step="0.5" value="' + c.depth.toFixed(1) + '" aria-label="압박 깊이"><b id="cpr-depth-val">' + c.depth.toFixed(1) + ' cm</b>' +
      '<span class="cpr-dephttl">허용 ' + dmin.toFixed(1) + '~' + dmax.toFixed(1) + ' cm</span></div>' +
      lrow('cpr-comp-recoil', 'recoil', c.recoil, '② 압박 후 가슴이 완전히 이완되도록 힘을 완전히 뺀다 (가슴 이완 확인)') +
      '<div class="cpr-vitsub" style="margin-top:4px;">③ 압박 속도 — 100~120회/분에 맞춰 아래 버튼을 30회 누르세요 (박자를 일정하게!)</div>' +
      '<div class="cpr-tapwrap"><button type="button" class="cpr-tapbtn' + (c.done ? ' done' : '') + '" data-act="cpr-comp-tap"><span>가슴 압박</span><b id="cpr-comp-count">' + c.count + '</b><small>/ 30회</small></button>' +
      '<div class="cpr-metergrid"><div><small>속도</small><b id="cpr-comp-bpm">' + (live ? live : '—') + '</b><em>회/분</em></div><div><small>깊이</small><b id="cpr-comp-depth">' + c.depth.toFixed(1) + '</b><em>cm</em></div></div></div>' +
      (c.done ? '<div class="cpr-tuberes ok"><span>30회 완료</span><b>평균 ' + Math.round(c.avgBpm) + '회/분 · 깊이 ' + c.depth.toFixed(1) + ' cm · ' + (c.recoil ? '완전 이완 ✓' : '이완 누락') + '</b></div>' : '') +
      '<div class="cpr-note">너무 느림(<100)·너무 빠름(>120) −2! · 얕은 압박(<' + dmin.toFixed(1) + 'cm)·과도(>' + dmax.toFixed(1) + 'cm) −2! · 이완 누락 −2!</div></div>';
  }
  function breatheCardHTML() {
    var br = S.breathe;
    return '<div class="cpr-card cpr-stepcard cpr-linecard" id="cpr-brcard"><div class="t">💨 기도 개방 · 인공호흡 2회 (30:2)</div>' +
      '<div class="cpr-vitsub">① 기도 개방법을 고르세요 — ' + (S.cspine ? '<b>경추 손상 의심!</b> 머리 기울임은 경추를 움직입니다 → <b>턱 밀어올리기(jaw thrust)</b>!' : '머리 기울임-턱 들기(head-tilt chin-lift) (경추 손상 의심 시 턱 밀어올리기)') + '</div>' +
      '<div class="cpr-optrow cpr-optrow2">' +
      optbtn('cpr-airway-opt', 'tilt', br.airway === 'tilt' ? (br.airwayOk ? ' on' : ' bad') : '', '머리 기울임-턱 들기 (head-tilt chin-lift)', S.cspine ? '함정 −2 (경추 손상 의심)' : '정답 — 성인 기본 기도 개방') +
      optbtn('cpr-airway-opt', 'jaw', br.airway === 'jaw' ? (br.airwayOk ? ' on' : ' bad') : '', '턱 밀어올리기 (jaw thrust)', S.cspine ? '정답 — 경추 보호' : '함정 −2 (경추 손상 의심 시)') +
      '</div>' +
      '<div class="cpr-vitsub" style="margin-top:4px;">② 인공호흡 준비 — 직접 눌러 진행하세요</div>' +
      BREATHE_ROWS.map(function (r) { return lrow('cpr-breath-row', r[0], br.rows[r[0]], r[1]); }).join('') +
      '<div class="cpr-tapwrap"><button type="button" class="cpr-tapbtn' + (br.breaths >= 2 ? ' done' : '') + '" data-act="cpr-breath-one"><span>1초 인공호흡</span><b id="cpr-breath-count">' + br.breaths + '</b><small>/ 2회</small></button>' +
      '<div class="cpr-metergrid"><div><small>호흡 시간</small><b>1</b><em>초</em></div><div><small>비율</small><b>30 : 2</b><em>압박 : 호흡</em></div></div></div>' +
      '<button type="button" class="cpr-dangerbtn cpr-cardbtn" data-act="cpr-breath-over">가슴이 크게 부풀 정도로 빠르고 세게 여러 번 불어넣는다(과다 환기)</button>' +
      '<div class="cpr-note">경추 손상 의심 시 머리 기울임 −2! · 과다 환기 −2! · 1초 · 가슴 상승 확인 · 2회 후 즉시 가슴 압박 재개(30:2)!</div></div>';
  }
  function aedprepCardHTML() {
    var rows = aedRows(), r = S.aedprep.rows;
    return '<div class="cpr-card cpr-stepcard cpr-linecard" id="cpr-apcard"><div class="t">⚡ AED 도착 — 전원 켜기 · 패드 부착 준비</div>' +
      '<div class="cpr-vitsub">AED가 도착하면 <b>전원을 켜고</b> 가슴을 노출시켜 패드 부착 부위의 <b>물기·약물 패치·흉모</b>를 제거합니다.</div>' +
      rows.map(function (x) { return lrow('cpr-aed-row', x[0], r[x[0]], x[1]); }).join('') +
      (S.wet || S.patch || S.hairy ? '<div class="cpr-tuberes"><span>확인</span><b>' + (S.wet ? '가슴이 땀·물기로 젖어 있음 — 마른 수건으로 닦기! ' : '') + (S.patch ? '약물 패치(니트로글리세린) 있음 — 제거! ' : '') + (S.hairy ? '흉모 있음 — 면도기로 제거!' : '') + '</b></div>' : '<div class="cpr-tuberes ok"><span>양호</span><b>가슴이 건조하고 패치·흉모 없음 — 패드를 바로 부착할 수 있습니다</b></div>') +
      '<button type="button" class="cpr-dangerbtn cpr-cardbtn" data-act="cpr-aed-trap-wet">물기·패치·흉모를 그대로 두고 패드를 붙인다</button>' +
      '<div class="cpr-note">젖은 가슴에 패드 부착 −2 (전류 분산·피부 손상)! · 약물 패치·금속 목걸이 제거! · 면도기로 털 제거!</div></div>';
  }
  function padsCardHTML() {
    var pd = S.pads;
    return '<div class="cpr-card cpr-stepcard cpr-linecard" id="cpr-pdcard"><div class="t">🩹 AED 패드 정확한 위치 부착</div>' +
      '<div class="cpr-vitsub">토르소의 <b>①~⑥</b> 중에서 패드를 붙일 자리를 골라 누르세요 — 환자 기준 <b>우측 = 화면 왼쪽</b>.</div>' +
      '<div class="cpr-padstatus"><div class="' + (pd.ok.sternum ? 'on' : pd.active === 'sternum' ? 'now' : '') + '"><i>■</i> 흉골 패드 <small>' + (pd.ok.sternum ? '부착 ✓' : pd.ok.apex ? '부착 완료' : pd.active === 'sternum' ? '지금 부착' : '대기') + '</small></div>' +
      '<div class="' + (pd.ok.apex ? 'on' : pd.active === 'apex' ? 'now' : '') + '"><i>▲</i> 심첨 패드 <small>' + (pd.ok.apex ? '부착 ✓' : pd.active === 'apex' ? '지금 부착' : '대기') + '</small></div></div>' +
      lrow('cpr-pad-cable', 'cable', pd.cable, '③ 패드 케이블을 AED 본체에 연결한다') +
      '<div class="cpr-note">흉골 패드는 <b>우측 쇄골 아래(우측 흉골 옆)</b>, 심첨 패드는 <b>좌측 유두 아래 액와선(액와중앙선)</b>! · 위치 오답 −2! · 두 패드가 서로 맞닿으면 −2!</div></div>';
  }
  function analyzeCardHTML() {
    var an = S.analyze;
    var pct = an.started ? Math.round((1 - Math.max(0, an.t) / an.dur) * 100) : 0;
    var h = '<div class="cpr-card cpr-stepcard cpr-linecard" id="cpr-ancard"><div class="t">📈 심전도 분석 — “모두 떨어지세요!”</div>' +
      '<div class="cpr-vitsub">패드를 붙인 채 [심전도 분석 시작]을 누르고, 분석 중에는 <b>“모두 떨어지세요!”</b>라고 지시하며 <b>환자를 만지지 않습니다</b>.</div>';
    if (!an.started) {
      h += '<button type="button" class="cpr-cta cpr-cardbtn" data-act="cpr-an-start">심전도 분석 시작 →</button>';
    } else if (!an.done) {
      h += '<div class="cpr-anbox"><div class="cpr-anbar"><i id="cpr-an-bar" style="width:' + pct + '%;"></i></div><b id="cpr-an-tx">분석 중… <span id="cpr-an-sec">' + Math.max(0, an.t).toFixed(1) + '</span>초</b></div>' +
        '<div class="cpr-anbtns">' +
        '<button type="button" class="cpr-cta cpr-cardbtn' + (an.safe ? ' done' : '') + '" data-act="cpr-an-safe">' + (an.safe ? '“모두 떨어지세요!” ✓' : '“모두 떨어지세요!” 지시') + '</button>' +
        '</div>' +
        '<button type="button" class="cpr-dangerbtn cpr-cardbtn" data-act="cpr-an-contact1">가슴 압박을 계속한다</button>' +
        '<button type="button" class="cpr-dangerbtn cpr-cardbtn" data-act="cpr-an-contact2">맥박·호흡을 확인하며 환자를 만진다</button>';
    } else {
      h += '<div class="cpr-tuberes ' + (an.kind === 'shock' ? 'bad' : 'ok') + '"><span>' + (an.kind === 'shock' ? '충격 가능 리듬' : '충격 비적응 리듬') + '</span><b>' + esc(BRANCH_TEXT[S.branch]) + '</b></div>' +
        (an.safe ? '<div class="cpr-tuberes ok"><span>안전</span><b>분석 중 “모두 떨어지세요!” 지시 ✓ — 환자 접촉 없음</b></div>' : '<div class="cpr-tuberes bad"><span>⚠ 누락</span><b>분석 중 “모두 떨어지세요!” 지시가 빠졌습니다 (−2)</b></div>');
    }
    h += '<div class="cpr-note">분석 중 환자 접촉·압박 계속 −2! · “모두 떨어지세요!” 지시 누락 −2!</div></div>';
    return h;
  }
  function shockCardHTML() {
    var sh = S.shock, isShock = S.branch === 'shock';
    var h = '<div class="cpr-card cpr-stepcard cpr-linecard" id="cpr-shcard"><div class="t">' + (isShock ? '⚡ 제세동(Shock) · 즉시 가슴 압박 재개' : '🔁 충격 비적응 리듬 — 즉시 가슴 압박 재개') + '</div>';
    if (isShock) {
      h += '<div class="cpr-vitsub">① 분석 결과: <b>' + esc(BRANCH_LABEL.shock) + '</b> — 충전 후 모두 떨어지게 하고 제세동합니다.</div>';
      if (sh.phase === 'idle') {
        h += '<button type="button" class="cpr-cta cpr-cardbtn" data-act="cpr-sh-charge">충전 (Charge) →</button>';
      } else if (sh.phase === 'charged') {
        h += '<div class="cpr-anbox"><div class="cpr-anbar charge"><i style="width:100%;"></i></div><b>충전 완료 — 모두 떨어지세요!</b></div>' +
          '<div class="cpr-anbtns"><button type="button" class="cpr-cta cpr-cardbtn' + (sh.safe ? ' done' : '') + '" data-act="cpr-sh-safe">' + (sh.safe ? '“모두 떨어지세요!” ✓' : '“모두 떨어지세요!” 지시') + '</button>' +
          '<button type="button" class="cpr-cta cpr-cardbtn" data-act="cpr-sh-shock">제세동(쇼크) 시행 →</button></div>' +
          '<button type="button" class="cpr-dangerbtn cpr-cardbtn" data-act="cpr-sh-contact">동료가 계속 압박하게 둔다</button>';
      } else if (sh.phase === 'shocked') {
        h += '<div class="cpr-tuberes ok"><span>제세동 시행 ✓</span><b>쇼크 직후 — 즉시 가슴 압박을 재개해야 합니다! (지연 −2)</b></div>' +
          '<button type="button" class="cpr-cta cpr-cardbtn" data-act="cpr-sh-resume">즉시 가슴 압박 재개 →</button>';
      }
    } else {
      h += '<div class="cpr-vitsub">분석 결과: <b>' + esc(BRANCH_LABEL.noshock) + '</b> — <b>제세동 없이 즉시 가슴 압박을 재개</b>합니다.</div>';
      if (sh.phase === 'idle') {
        h += '<button type="button" class="cpr-cta cpr-cardbtn" data-act="cpr-sh-resume">즉시 가슴 압박 재개 →</button>' +
          '<button type="button" class="cpr-dangerbtn cpr-cardbtn" data-act="cpr-sh-shock">제세동(쇼크) 시행 버튼을 누른다</button>';
      } else if (sh.phase === 'shocked') {
        h += '<div class="cpr-anbox"><div class="cpr-anbar"><i style="width:100%;"></i></div><b>즉시 가슴 압박 재개!</b></div>' +
          '<button type="button" class="cpr-cta cpr-cardbtn" data-act="cpr-sh-resume">즉시 가슴 압박 재개 →</button>';
      }
    }
    if (sh.phase === 'resumed' || sh.phase === 'rechecked') {
      h += '<div class="cpr-tuberes ok"><span>가슴 압박 재개 ✓</span><b>즉시 30:2 비율로 5cycle(2분) 반복 후 리듬 재평가</b></div>' +
        SHOCK_ROWS.map(function (r) { return lrow('cpr-sh-row', r[0], sh.rows[r[0]], r[1]); }).join('');
      if (sh.phase === 'resumed') h += '<button type="button" class="cpr-cta cpr-cardbtn" data-act="cpr-sh-recheck">30:2 5cycle(2분) 후 리듬 재평가 →</button>';
    }
    if (sh.phase === 'rechecked') {
      h += '<div class="cpr-tuberes ' + (sh.rosc ? 'ok' : 'bad') + '"><span>' + (sh.rosc ? 'ROSC' : '계속 CPR') + '</span><b>' +
        (sh.rosc ? '2분 재평가 후 ROSC(자발순환 회복) — 맥박·호흡 확인, 회복자세·의료진 보고' : '2분 재평가 후에도 무맥박 — 계속 30:2 CPR 유지, 심폐소생술팀에 인계') + '</b></div>' +
        '<button type="button" class="cpr-cta cpr-cardbtn" data-act="cpr-sh-hyg">' + (S.hygList.fin.count > 0 ? '물과 비누 손위생 완료 ✓' : '물과 비누 손위생 → (6단계)') + '</button>';
    }
    h += '<div class="cpr-note">쇼크 전 “모두 떨어지세요!” 안전 확인 누락 −2! · 쇼크 후 압박 재개 지연 −2! · 비충격 리듬에 제세동 −2! · 2분마다 리듬 재평가!</div></div>';
    return h;
  }
  function recordStepCardHTML() {
    return '<div class="cpr-card cpr-stepcard cpr-recstep" id="cpr-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="cpr-vitsub">주호소(c.c)·발견/도움요청/압박 시작 시각·30:2 주기/속도/깊이·AED 분석 결과/쇼크 횟수·ROSC 여부·대상자 반응을 기록하세요.</div>' +
      '<button type="button" class="cpr-cta cpr-cardbtn" data-act="cpr-open-record">간호기록지 작성 →</button></div>';
  }
  function sceneForStep() {
    var id = curStep().id;
    if (id === 'prep') return cartScene();
    if (id === 'check' || id === 'pulse' || id === 'position' || id === 'compress') return compressScene();
    if (id === 'breathe') return airwayScene();
    if (id === 'aedprep') return suppliesScene();
    if (id === 'pads') return torsoScene();
    if (id === 'analyze' || id === 'shock') return padsScene();
    if (id === 'recordstep') return suppliesScene();
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>';
  }
  function paintScene() {
    if (!M) return;
    M.refs.svg.innerHTML = svgDefs() + sceneForStep();
  }
  function elecSpotsHTML() { return ''; }
  function placedPadsHTML() { return ''; }
  function padsOverlayHTML() {
    var pd = S.pads, h = '';
    PAD_SPOTS.forEach(function (sp, idx) {
      var placedPad = pd.placed.sternum === sp[0] ? 'sternum' : (pd.placed.apex === sp[0] ? 'apex' : '');
      h += '<button type="button" class="cpr-padspot' + (placedPad ? ' placed ' + placedPad : '') + '" style="left:' + (sp[1] * 100).toFixed(1) + '%;top:' + (sp[2] * 100).toFixed(1) + '%;" data-act="cpr-pad-place" data-k="' + sp[0] + '" aria-label="패드 부착 위치 ' + PAD_NUM[idx] + '"><span>' + PAD_NUM[idx] + '</span></button>';
    });
    if (pd.placed.sternum) {
      var ss = PAD_SPOTS.filter(function (x) { return x[0] === pd.placed.sternum; })[0];
      h += '<div class="cpr-padbadge sternum cpr-noptr" style="left:' + (ss[1] * 100).toFixed(1) + '%;top:' + (ss[2] * 100).toFixed(1) + '%;"><i>■</i> 흉골 패드</div>';
    }
    if (pd.placed.apex) {
      var sa = PAD_SPOTS.filter(function (x) { return x[0] === pd.placed.apex; })[0];
      h += '<div class="cpr-padbadge apex cpr-noptr" style="left:' + (sa[1] * 100).toFixed(1) + '%;top:' + (sa[2] * 100).toFixed(1) + '%;"><i>▲</i> 심첨 패드</div>';
    }
    return h;
  }
  function paintOverlay() {
    if (!M) return;
    var id = curStep().id, h = '';
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      h += '<div class="cpr-card cpr-rxcard" id="cpr-rxcard">' +
        '<div class="t">📋 처방 · <span class="cpr-rxtp">BLS</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.dx) + '</div>' +
        '<div class="rxsub rxneed">AED 본체·성인/소아 패드·BVM(Ambu bag)·포켓마스크·보호구·가위·마른 수건·면도기·기도유지기·손소독제·간호기록지 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="cpr-chip cpr-countchip">🧺 담은 물품 <b id="cpr-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[PREP_SLOTS.length - 1];
        h += '<div class="cpr-slot sm" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b></div>';
      });
    } else if (id === 'check') {
      h += checkCardHTML();
      h += '<div class="cpr-chip cpr-bpchip" style="left:auto;right:2%;top:2%;">' + (S.check.safe ? '현장 안전 ✓' : '현장 안전 확인') + ' · ' + (S.check.conscious ? '의식 확인 ✓' : '의식 확인') + ' · ' + (S.check.helpOk ? '도움 요청 ✓' : '도움 요청') + '</div>';
    } else if (id === 'pulse') {
      h += pulseCardHTML();
      h += '<div class="cpr-chip cpr-bpchip" style="left:auto;right:2%;top:2%;">' + (S.pulse.siteOk ? '경동맥 ✓' : '경동맥 선택') + ' · ' + (S.pulse.breath ? '호흡 확인 ✓' : '호흡 확인') + ' · ' + (S.pulse.done ? (S.pulse.ms / 1000).toFixed(1) + '초 ✓' : S.pulse.started ? S.pulse.elapsed.toFixed(1) + '초…' : '측정 전') + '</div>';
    } else if (id === 'position') {
      h += positionCardHTML();
      h += '<div class="cpr-chip cpr-bpchip" style="left:auto;right:2%;top:2%;">' + (S.position.surfaceOk ? '단단한 바닥 ✓' : '바닥 선택') + ' · ' + (S.position.siteOk ? '흉골 하부 1/2 ✓' : '위치 선택') + ' · ' + (S.position.postureOk ? '수직 자세 ✓' : '자세 선택') + '</div>';
    } else if (id === 'compress') {
      h += compressCardHTML();
      h += '<div class="cpr-chip cpr-bpchip" style="left:auto;right:2%;top:2%;">' + S.compress.count + '/30회' + (S.compress.count >= 2 ? ' · ' + Math.round(compAvgBpm(S.compress)) + '회/분' : '') + ' · ' + S.compress.depth.toFixed(1) + 'cm</div>';
    } else if (id === 'breathe') {
      h += breatheCardHTML();
      h += '<div class="cpr-chip cpr-bpchip" style="left:auto;right:2%;top:2%;">' + (S.breathe.airwayOk ? (S.cspine ? '턱 밀어올리기 ✓' : '머리 기울임-턱 들기 ✓') : '기도 개방법 선택') + ' · 인공호흡 ' + S.breathe.breaths + '/2</div>';
    } else if (id === 'aedprep') {
      h += aedprepCardHTML();
      var ar = aedRows(), adone = ar.filter(function (r) { return S.aedprep.rows[r[0]]; }).length;
      h += '<div class="cpr-chip cpr-bpchip" style="left:auto;right:2%;top:2%;">AED 준비 ' + adone + '/' + ar.length + (S.wet ? ' · 물기 제거 필요' : '') + (S.hairy ? ' · 흉모 제거' : '') + (S.patch ? ' · 패치 제거' : '') + '</div>';
    } else if (id === 'pads') {
      h += padsCardHTML();
      h += padsOverlayHTML();
      h += '<div class="cpr-chip cpr-bpchip" style="left:auto;right:2%;top:2%;">' + (S.pads.ok.sternum ? '흉골 패드 ✓' : '흉골 패드 부착') + ' · ' + (S.pads.ok.apex ? '심첨 패드 ✓' : '심첨 패드 부착') + '</div>';
    } else if (id === 'analyze') {
      h += analyzeCardHTML();
      h += '<div class="cpr-chip cpr-bpchip" style="left:auto;right:2%;top:2%;">' + (S.analyze.done ? (S.analyze.kind === 'shock' ? '충격 가능 리듬(VF)' : '충격 비적응 리듬(' + esc(S.rhythm) + ')') : S.analyze.started ? '심전도 분석 중…' : '분석 대기') + '</div>';
    } else if (id === 'shock') {
      h += shockCardHTML();
      h += '<div class="cpr-chip cpr-bpchip" style="left:auto;right:2%;top:2%;">' + esc(BRANCH_LABEL[S.branch]) + ' · 쇼크 ' + S.shock.shockCount + '회' + (S.shock.rechecked ? (S.shock.rosc ? ' · ROSC ✓' : ' · 계속 CPR') : '') + '</div>';
    } else if (id === 'recordstep') {
      h += recordStepCardHTML();
      h += '<div class="cpr-chip cpr-bpchip" style="left:auto;right:2%;top:2%;">' + esc(BRANCH_LABEL[S.branch]) + ' · 쇼크 ' + S.shock.shockCount + '회 · ' + (S.shock.rosc ? 'ROSC' : '계속 CPR') + '</div>';
    }
    var __scV = null; try { var __pv = M.refs.ov.querySelector('.cpr-linecard'); if (__pv) __scV = __pv.scrollTop; } catch (ePv) {}
    M.refs.ov.innerHTML = h;
    if (__scV != null) { try { var __pv2 = M.refs.ov.querySelector('.cpr-linecard'); if (__pv2) __pv2.scrollTop = __scV; } catch (ePv2) {} }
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="cpr-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function checkReady() { var c = S.check; return c.safe && c.conscious && c.helpOk; }
  function pulseReady() { var p = S.pulse; return p.siteOk && p.breath && p.done; }
  function positionReady() { var p = S.position; return p.surfaceOk && p.siteOk && p.postureOk && posRows().every(function (r) { return p.rows[r[0]]; }); }
  function compressReady() { return !!(S.compress && S.compress.done); }
  function breatheReady() { var b = S.breathe; return b.airwayOk && b.breaths >= 2 && BREATHE_ROWS.every(function (r) { return b.rows[r[0]]; }); }
  function aedReady() { return aedRows().every(function (r) { return S.aedprep.rows[r[0]]; }); }
  function padsReady() { var p = S.pads; return p.ok.sternum && p.ok.apex && p.cable; }
  function analyzeReady() { var a = S.analyze; return a.started && a.done; }
  function shockReady() {
    var sh = S.shock;
    if (!sh.rechecked || !sh.resumed) return false;
    if (S.branch === 'shock' && sh.shockCount < 1) return false;
    if (!SHOCK_ROWS.every(function (r) { return sh.rows[r[0]]; })) return false;
    return S.hygList.fin.count > 0;
  }
  function paintCta() {
    if (!M) return;
    var id = curStep().id, h = '';
    if (S.complete) {
      h = '<button type="button" class="cpr-cta sub" data-act="cpr-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') h = '<button type="button" class="cpr-cta" data-act="cpr-prep-done">준비 완료 →</button>';
    else if (id === 'check') h = '<button type="button" class="cpr-cta" data-act="cpr-check-done">확인 완료 →</button>';
    else if (id === 'pulse') h = '<button type="button" class="cpr-cta' + (S.pulse.done ? '' : ' alt') + '" data-act="cpr-pulse-done">확인 완료 →</button>';
    else if (id === 'position') h = '<button type="button" class="cpr-cta" data-act="cpr-pos-done">확인 완료 →</button>';
    else if (id === 'compress') h = '<button type="button" class="cpr-cta' + (S.compress.done ? '' : ' alt') + '" data-act="cpr-compress-done">확인 완료 →</button>';
    else if (id === 'breathe') h = '<button type="button" class="cpr-cta" data-act="cpr-breathe-done">확인 완료 →</button>';
    else if (id === 'aedprep') h = '<button type="button" class="cpr-cta" data-act="cpr-aed-done">확인 완료 →</button>';
    else if (id === 'pads') h = '<button type="button" class="cpr-cta" data-act="cpr-pads-done">확인 완료 →</button>';
    else if (id === 'analyze') h = '<button type="button" class="cpr-cta' + (S.analyze.done ? '' : ' alt') + '" data-act="cpr-an-done">확인 완료 →</button>';
    else if (id === 'shock') h = '<button type="button" class="cpr-cta" data-act="cpr-shock-done">간호 완료 →</button>';
    else if (id === 'recordstep') h = '<button type="button" class="cpr-cta" data-act="cpr-open-record">간호기록지 작성 →</button>';
    M.refs.cta.innerHTML = h;
  }
  function evaluateCompress() {
    var c = S.compress;
    if (!c || c.done) return;
    c.done = true; c.evaluated = true; c.avgBpm = compAvgBpm(c);
    var dmin = S.depthMin, dmax = S.depthMax;
    if (c.avgBpm < 100) addErr('comp-slow', '가슴 압박 속도 너무 느림 — 평균 ' + Math.round(c.avgBpm) + '회/분. 100~120회/분을 유지해야 합니다 (−2)', 'comp-slow', 2);
    else if (c.avgBpm > 120) addErr('comp-fast', '가슴 압박 속도 너무 빠름 — 평균 ' + Math.round(c.avgBpm) + '회/분. 100~120회/분을 유지해야 합니다 (−2)', 'comp-fast', 2);
    if (c.depth < dmin - 0.01) addErr('comp-shallow', '가슴 압박 깊이 부족 — ' + c.depth.toFixed(1) + 'cm. ' + (S.peds ? '소아 4~5cm' : '성인 약 5cm(최대 6cm)') + '로 압박해야 합니다 (−2)', 'comp-shallow', 2);
    else if (c.depth > dmax + 0.01) addErr('comp-deep', '가슴 압박 깊이 과도 — ' + c.depth.toFixed(1) + 'cm. 최대 ' + dmax.toFixed(1) + 'cm를 넘으면 갈비뼈·장기 손상 위험이 있습니다 (−2)', 'comp-deep', 2);
    if (!c.recoil) addErr('comp-recoil', '가슴 이완 누락 — 압박 후 가슴이 완전히 이완되지 않으면 심장으로 혈류가 채워지지 않습니다 (−2)', 'comp-recoil', 2);
    var clean = c.avgBpm >= 100 && c.avgBpm <= 120 && c.depth >= dmin - 0.01 && c.depth <= dmax + 0.01 && c.recoil;
    fx('ok');
    toast('가슴 압박 30회 완료 — 평균 ' + Math.round(c.avgBpm) + '회/분 · 깊이 ' + c.depth.toFixed(1) + 'cm', clean ? 'ok' : 'warn');
    paintOverlay(); paintCta(); instRefresh();
  }
  function evaluateBreathe() {
    var b = S.breathe;
    if (!b || b.done) return;
    b.done = true; fx('ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function finishAnalyze() {
    var an = S.analyze;
    if (!an || an.done) return;
    an.done = true; an.t = 0; an.kind = S.branch === 'shock' ? 'shock' : 'noshock';
    if (!an.safe) {
      an.contact = an.contact || false;
      addErr('an-nosafe', '심전도 분석 중 “모두 떨어지세요!” 지시 누락 — 분석 중에는 모두 환자에게서 떨어져야 합니다 (−2)', 'an-nosafe', 2);
    }
    fx('ok');
    toast(an.kind === 'shock' ? '분석 결과 — 심실세동(VF)! 제세동이 필요합니다' : '분석 결과 — 충격 비적응 리듬(' + S.rhythm + ') · 즉시 가슴 압박 재개', 'info');
    paintOverlay(); paintCta(); instRefresh();
  }
  function updateLive() {
    if (!M || !S || S.done) return;
    var now = performance.now();
    var id = curStep().id;
    if (id === 'pulse' && S.pulse.started && !S.pulse.done) {
      var p = S.pulse, el = Math.max(0, (now - p.startAt) / 1000);
      p.elapsed = el;
      var eSec = document.getElementById('cpr-pulse-sec'); if (eSec) eSec.textContent = el.toFixed(1);
      if (el >= 5 && !p._pass5) { p._pass5 = true; instRefresh(); }
      if (el > 10.0) {
        p.done = true; p.ms = Math.round(el * 1000);
        addErr('pulse-timeout', '경동맥 맥박 확인 10초 초과 — 10초 이내에 확인하고 즉시 가슴 압박을 시작해야 합니다 (−2)', 'pulse-timeout', 2);
        toast('10초 초과 — 확인 지연 (−2)', 'warn');
        if (p.site !== 'carotid') addErr('pulse-site-miss', '경동맥 맥박 확인 누락 — 경동맥을 10초 이내로 촉지해야 합니다 (−2)', 'pulse-site-miss', 2);
        if (!p.breath) addErr('pulse-breath-miss', '호흡 유무 동시 확인 누락 — 맥박 촉지와 동시에 호흡을 확인해야 합니다 (−2)', 'pulse-breath-miss', 2);
        completeStep('맥박·호흡 확인 종료 (10초 초과)');
      }
      return;
    }
    if (id === 'analyze' && S.analyze.started && !S.analyze.done) {
      var an = S.analyze, al = Math.max(0, (now - an.startAt) / 1000);
      an.t = Math.max(0, an.dur - al);
      var eSec2 = document.getElementById('cpr-an-sec'); if (eSec2) eSec2.textContent = an.t.toFixed(1);
      var bar = document.getElementById('cpr-an-bar'); if (bar) bar.style.width = Math.round((1 - an.t / an.dur) * 100) + '%';
      if (an.t <= 0) finishAnalyze();
      return;
    }
    if (id === 'shock') {
      var sh = S.shock;
      var liveWindow = (S.branch === 'shock' && sh.phase === 'shocked' && !sh.resumed) || (S.branch !== 'shock' && sh.phase === 'idle');
      if (liveWindow && !sh.resumePen && sh.resumeDeadline && now > sh.resumeDeadline) {
        sh.resumePen = true;
        addErr('shock-delay', (S.branch === 'shock' ? '제세동 후 흉부압박 재개 지연 — 쇼크 직후 즉시 가슴 압박을 재개해야 합니다 (−2)' : '리듬 확인 후 가슴 압박 재개 지연 — 즉시 가슴 압박을 재개해야 합니다 (−2)'), 'shock-delay', 2);
        toast('가슴 압박 재개 지연 (−2)', 'warn');
        paintOverlay(); instRefresh();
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
    var f = document.querySelector('.cpr-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.cpr-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('cpr-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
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
    var msg = key === 'main' ? '손위생 완료 ✓ (6단계)' : '마무리 손위생 완료 ✓';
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
    var h = '<div class="cpr-cover" id="cpr-hyg-cover"><div class="cpr-hygcard">' +
      '<div class="cpr-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="cpr-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="cpr-hyg-body">' +
        '<div class="cpr-hyg-frame" id="cpr-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
          '<svg class="cpr-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="cpr-hyg-img" id="cpr-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="cpr-hyg-ring" id="cpr-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="cpr-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="cpr-hyg-step">' + methodName + '</div><div class="cpr-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="cpr-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="cpr-hyg-cta"><button type="button" data-act="cpr-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="cpr-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="cpr-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="cpr-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="cpr-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="cpr-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="cpr-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, e = S.emr || {};
    return '<div class="cpr-emr" id="cpr-emr"><div class="cpr-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="cpr-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="cpr-emr-sec"><div class="h">대상자</div>' +
        '<div class="cpr-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="cpr-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="cpr-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="cpr-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="cpr-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="cpr-emr-row"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div></div>' +
      '<div class="cpr-emr-sec"><div class="h">처방 · 기본 심폐소생술(BLS) 및 제세동기 적용(AED) 기준</div>' +
        '<div class="cpr-emr-rx">' + esc(S.rxText) + '</div>' +
        (e.order ? '<div class="cpr-emr-row" style="margin-top:4px;"><span>처방</span><b>' + esc(e.order) + '</b></div>' : '') +
        (e.note ? '<div class="cpr-emr-row"><span>메모</span><b>' + esc(e.note) + '</b></div>' : '') +
        '<div class="cpr-emr-row"><span>현장·의식 확인</span><b>현장 안전 확인 → 양쪽 어깨를 가볍게 두드리며 “괜찮으세요?” → 한 사람을 지정해 도움(코드블루/119) 요청 · 다른 사람을 지정해 AED 요청</b></div>' +
        '<div class="cpr-emr-row"><span>호흡·맥박 확인</span><b>경동맥 맥박을 10초 이내(5초 이상)로 촉지하며 동시에 호흡 유무 확인 · 요골맥박으로만 판단 금지</b></div>' +
        '<div class="cpr-emr-row"><span>가슴 압박</span><b>단단하고 평평한 바닥 · 흉골 아래쪽 1/2(양 젖꼭지 사이 중앙) · 한 손꿈치+다른 손 포개어 깍지 · 팔꿈치 곧게·어깨 수직 · 깊이 약 5cm(최대 6cm, 소아 4~5cm) · 속도 100~120회/분 · 완전한 이완 · 30회</b></div>' +
        '<div class="cpr-emr-row"><span>기도 개방·인공호흡</span><b>머리 기울임-턱 들기(head-tilt chin-lift) · 경추 손상 의심 시 턱 밀어올리기(jaw thrust) · 1초 동안 가슴 상승 확인 · 2회 (30:2)</b></div>' +
        '<div class="cpr-emr-row"><span>AED 적용</span><b>전원 켜기 → 가슴 노출 → 물기(마른 수건)·약물 패치·금속 목걸이·흉모(일회용 면도기) 제거 → 흉골 패드는 흉골의 우측 쇄골 아래, 심첨 패드는 좌측 유두 아래 액와중앙선 → 케이블 연결 → 분석 중 “모두 떨어지세요!”</b></div>' +
        '<div class="cpr-emr-row"><span>제세동·재개</span><b>충격 가능 리듬(VF/무맥성 VT): 충전 → 모두 떨어지세요! → 제세동 → 즉시 가슴 압박 재개 → 30:2 5cycle(2분) 후 리듬 재평가 · 충격 비적응 리듬(PEA/무수축): 제세동 없이 즉시 가슴 압박 재개</b></div>' +
        '<div class="cpr-emr-row"><span>마무리</span><b>심폐소생술팀 도착 시 발견·도움 요청·압박 시작 시각·AED 분석 결과·쇼크 횟수·ROSC 여부 인계 · 물과 비누로 손위생</b></div></div>' +
      '</div>';
  }
  function ccLine() {
    var c = String((S.patient && S.patient.cc) || '').trim();
    if (/호소함/.test(c)) return c;
    return c + ' — 의식·호흡·맥박이 없어 기본 심폐소생술 및 제세동기 적용(AED)이 필요함을 호소함';
  }
  function respTextOf() {
    if (S.branch === 'shock') {
      return S.shock.rosc
        ? '제세동 시행 후 즉시 가슴 압박을 재개해 30:2로 5cycle(2분) 시행, 재평가에서 ROSC(자발순환 회복) 확인 — 맥박·호흡 확인 후 회복자세·의료진에게 보고함'
        : '제세동 시행 후 즉시 가슴 압박을 재개해 30:2로 5cycle(2분) 시행, 재평가에서도 무맥박 — 계속 CPR 유지하며 심폐소생술팀에 인계함';
    }
    return S.shock.rosc
      ? '충격 비적응 리듬(' + S.rhythm + ')으로 제세동 없이 즉시 가슴 압박을 재개해 30:2로 5cycle(2분) 시행, 재평가에서 ROSC(자발순환 회복) 확인 — 맥박·호흡 확인 후 의료진에게 보고함'
      : '충격 비적응 리듬(' + S.rhythm + ')으로 제세동 없이 즉시 가슴 압박을 재개해 30:2로 5cycle(2분) 시행, 재평가에서도 무맥박 — 계속 CPR 유지하며 심폐소생술팀에 인계함';
  }
  function recordRespList() {
    var first = respTextOf();
    var out = [first];
    RECORD_RESPS_UI.forEach(function (t) { if (t !== first && out.indexOf(t) < 0) out.push(t); });
    return out;
  }
  function shockDescOf() {
    if (S.branch === 'noshock') return '0회 — 충격 비적응 리듬(' + S.rhythm + ')으로 제세동 없이 즉시 가슴 압박 재개';
    return S.shock.shockCount + '회 — 충격 가능 리듬(' + S.rhythm + '), 충전·모두 떨어지세요! 확인 후 제세동 → 즉시 가슴 압박 재개';
  }
  function recordHTML() {
    var r = S.record, p = S.patient, sh = S.shock;
    var RCHECKS = recordChecks();
    var doneN = r.checks.filter(Boolean).length;
    var h = '<div class="cpr-cover" id="cpr-rec-cover"><div class="cpr-record">' +
      '<div class="cpr-rec-hd"><b>🗒 간호기록지 · 기본 심폐소생술 및 제세동기 적용(BLS/AED)</b><span class="stamp">' + stampText() + '</span><button type="button" class="x" data-act="cpr-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;color:#24383c;">×</button></div>' +
      '<div class="cpr-rec-body">' +
        '<div class="cpr-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="cpr-rec-cc"><span>주호소(c.c)</span><b>' + esc(ccLine()) + '</b></div>' +
        '<div class="cpr-rec-sec"><div class="lb">심폐소생술 기록 <em>직접 확인·수행한 내용</em></div><div class="cpr-rec-grid">' +
          '<div class="cpr-rec-field"><span>처방 · 진단</span><b>' + esc(rxSummary()) + ' · ' + esc(p.dx) + '</b></div>' +
          '<div class="cpr-rec-field"><span>발견 · 도움 요청 시각</span><b>발견 ' + esc(S.times.found || '—') + ' · 도움 요청 ' + esc(S.times.help || '—') + '</b></div>' +
          '<div class="cpr-rec-field"><span>가슴 압박 시작 시각</span><b>' + esc(S.times.compStart || '—') + '</b></div>' +
          '<div class="cpr-rec-field"><span>호흡 · 맥박 확인</span><b>경동맥 맥박 ' + (S.pulse.ms ? (S.pulse.ms / 1000).toFixed(1) + '초' : '10초 이내') + ' · 호흡 유무 동시 확인 · 맥박 없음</b></div>' +
          '<div class="cpr-rec-field"><span>30:2 주기 · 속도 · 깊이</span><b>30:2 · 평균 ' + Math.round(S.compress.avgBpm || 0) + '회/분 · 깊이 ' + (S.compress.depth || 0).toFixed(1) + ' cm' + (S.peds ? '(소아 4~5cm)' : '(성인 5~6cm)') + ' · 완전한 이완' + (S.compress.recoil ? ' 확인' : '') + '</b></div>' +
          '<div class="cpr-rec-field"><span>기도 개방 · 인공호흡</span><b>' + (S.cspine ? '경추 손상 의심 — 턱 밀어올리기(jaw thrust)' : '머리 기울임-턱 들기(head-tilt chin-lift)') + ' · 1초 · 가슴 상승 확인 · 2회</b></div>' +
          '<div class="cpr-rec-field"><span>AED 패드 위치 · 분석 결과</span><b>흉골 패드 우측 쇄골 아래 · 심첨 패드 좌측 유두 아래 액와선 · 분석 결과 ' + esc(BRANCH_LABEL[S.branch]) + '(' + esc(S.rhythm) + ')</b></div>' +
          '<div class="cpr-rec-field"><span>제세동(쇼크) 횟수</span><b>' + esc(shockDescOf()) + '</b></div>' +
          '<div class="cpr-rec-field"><span>ROSC 여부</span><b>' + (sh.rosc ? 'ROSC(자발순환 회복) 확인 — 맥박·호흡 확인, 회복자세·의료진 보고' : '무맥박 지속 — 계속 CPR 유지·심폐소생술팀 인계') + '</b></div>' +
          '<div class="cpr-rec-field"><span>대상자 반응</span><b>' + esc(respTextOf()) + '</b></div>' +
          '<div class="cpr-rec-field"><span>마무리</span><b>심폐소생술팀 상황 인계 · 물과 비누로 손위생(6단계)</b></div>' +
        '</div></div>' +
        '<div class="cpr-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RCHECKS.length + '</em></div><div class="cpr-rec-checks">';
    RCHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="cpr-rec-check' + (on ? ' on' : '') + '" data-act="cpr-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="cpr-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="cpr-rec-resps">';
    recordRespList().forEach(function (t) { h += '<button type="button" class="cpr-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="cpr-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="cpr-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="cpr-rec-note" id="cpr-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="cpr-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="cpr-rec-submit"' + (doneN === RCHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var h = '<div class="cpr-cover" id="cpr-res-cover"><div class="cpr-result">' +
      '<div class="cpr-res-top">' +
        '<div class="cpr-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="cpr-res-title"><div class="k">핵심기본간호술 4.1판 · 평가항목 20</div><h2>20 기본 심폐소생술 및 제세동기 적용(BLS/AED)</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="cpr-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="cpr-res-body">' +
        '<div class="cpr-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="cpr-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="cpr-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="cpr-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="cpr-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="cpr-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      '<div class="cpr-res-ft"><button type="button" class="retry" data-act="cpr-retry">다시 연습하기</button><button type="button" class="exit" data-act="cpr-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }

  function exitAskHTML() {
    return '<div class="cpr-cover cpr-exitcover" id="cpr-exitcover"><div class="cpr-exitcard" role="dialog" aria-modal="true" aria-labelledby="cpr-exit-title">' +
      '<div class="cpr-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="cpr-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="cpr-exit-actions"><button type="button" class="stay" data-act="cpr-exit-stay">계속 연습</button><button type="button" class="leave" data-act="cpr-exit-leave">나가기</button></div>' +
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
    var __hi = M.refs.fx.querySelector('#cpr-hyg-img');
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
    S.stepIdx = i; S.phase = i === 0 ? 'prep' : 'run'; S.armed = null; S.drag = null; S.emrOpen = false; S.complete = null;
    var id = STEPS[i].id;
    if (id === 'check') S.check = newCheck();
    if (id === 'pulse') S.pulse = newPulse();
    if (id === 'position') S.position = newPosition();
    if (id === 'compress') S.compress = newCompress();
    if (id === 'breathe') S.breathe = newBreathe();
    if (id === 'aedprep') S.aedprep = newAedprep();
    if (id === 'pads') S.pads = newPads();
    if (id === 'analyze') S.analyze = newAnalyze();
    if (id === 'shock') { S.shock = newShock(); S.shock.resumeDeadline = performance.now() + 10000; }
    if (id === 'recordstep') S.record = newRecord();
    S.lastStepAt = Date.now();
    paintAll();
  }
  function completeStep(msg) {
    if (!S || S.done || S.complete) return;
    fx('ok');
    var i = curStepIdx();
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(20, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(),
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(20, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__CPRSIM_SESSION = { key: (window.__CPRSIM_SESSION && window.__CPRSIM_SESSION.key) || '20cpr|practice', S: S };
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
    M.homeBtn = M.root.querySelector('.cpr-home');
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
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'cpr-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'cpr-hyg-cover') { closeHyg(); return; }
    if (t.id === 'cpr-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.cpr-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.cpr-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#cpr-fx')) return;
    if (S.complete && t.closest && t.closest('#cpr-frame')) return;
    if (t.closest && t.closest('.cpr-tray-item')) return;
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
    if (t.id === 'cpr-rec-note' && S.record) { S.record.note = t.value; return; }
    if (t.id === 'cpr-depth-range' && S && S.compress) {
      S.compress.depth = Number(t.value);
      var eD = document.getElementById('cpr-depth-val'); if (eD) eD.textContent = S.compress.depth.toFixed(1) + ' cm';
      var eD2 = document.getElementById('cpr-comp-depth'); if (eD2) eD2.textContent = S.compress.depth.toFixed(1);
      instRefresh();
      return;
    }
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'cpr-exitcover' || (tgtC.classList && tgtC.classList.contains('cpr-cover')))) return;
    }
    if (e.target && e.target.id === 'cpr-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#cpr-emr') && !e.target.closest("[data-act='cpr-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#cpr-emr') && !e.target.closest("[data-act='cpr-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var trIt = e.target.closest && e.target.closest('.cpr-tray-item');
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
    if (act === 'cpr-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'cpr-exit-stay') { stayInSim(); return; }
    if (act === 'cpr-exit-leave') { exitToHome(); return; }
    if (act === 'cpr-count-skip') { skipCountdown(); return; }
    if (act === 'cpr-retry') { retry(); return; }
    if (act === 'cpr-exit') { exitToHome(); return; }
    if (act === 'cpr-hyg') {
      var mth = el ? el.getAttribute('data-m') : 'gel';
      if (id === 'shock') openHyg('fin', mth);
      else openHyg('main', mth);
      return;
    }
    if (act === 'cpr-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'cpr-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'cpr-hyg-close') { closeHyg(); return; }
    if (act === 'cpr-hyg-start') { hygStart(); return; }
    if (S.complete) return;

    /* ── 1/11 물품 준비 ── */
    if (act === 'cpr-prep-done') {
      if (id !== 'prep') return;
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var missP = S.items.filter(function (it) { return it.ok && !S.prep.selMap[it.i]; });
      if (S.prep.sel.length < okN) { addErr('prep-miss', '물품 준비 누락 — ' + missP[0].name + ' 등 ' + missP.length + '개가 빠졌어요 (−2)', 'prep-miss', 2); return; }
      completeStep('물품 준비 완료'); return;
    }
    /* ── 2/11 현장 안전·의식 확인·도움 요청 ── */
    if (act === 'cpr-check-row') {
      if (id !== 'check') return;
      var ck0 = el.getAttribute('data-k'); S.check[ck0] = !S.check[ck0]; fx('tap');
      if (ck0 === 'safe' && S.check.safe) toast('현장 안전 확인 ✓ — 주변 위험 요소와 나의 안전 먼저', 'ok');
      if (ck0 === 'conscious' && S.check.conscious) toast('“괜찮으세요?” — 양쪽 어깨를 가볍게 두드리며 의식 확인 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cpr-help-opt') {
      if (id !== 'check') return;
      var hk = el.getAttribute('data-k'); S.check.help = hk;
      if (hk === 'assign') { S.check.helpOk = true; fx('tap'); toast('지정 호명 ✓ — “코드블루(119)에 전화해 주세요” · “AED를 가져다주세요”', 'ok'); }
      else if (hk === 'shout') { S.check.helpOk = false; addErr('help-shout', '지정 호명 없는 막연한 도움 요청 — 한 사람을 지정해 도움(코드블루/119)을 요청하고, 다른 사람을 지정해 AED를 가져오게 해야 합니다 (−2)', 'help-shout', 2); }
      else { S.check.helpOk = false; addErr('help-alone', '혼자 환자를 들어 옮기면 안 됩니다 — 제자리에서 바로 구조 체계를 가동하고 가슴 압박을 시작해야 합니다 (−2)', 'help-alone', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cpr-check-done') {
      if (id !== 'check') return;
      if (!S.check.safe) { addErr('check-safe', '현장 안전 확인 누락 — 주변 위험 요소와 나의 안전을 먼저 확인해야 합니다 (−2)', 'check-safe', 2); return; }
      if (!S.check.conscious) { addErr('check-conscious', '의식 확인 누락 — 양쪽 어깨를 가볍게 두드리며 “괜찮으세요?”라고 확인합니다 (−2)', 'check-conscious', 2); return; }
      if (!S.check.helpOk) { addErr('check-help', '도움·AED 요청 누락 — 한 사람을 지정해 도움(코드블루/119)을, 다른 사람을 지정해 AED를 요청해야 합니다 (−2)', 'check-help', 2); return; }
      S.times.help = hhmmNow();
      completeStep('현장 안전·의식 확인·도움 요청 완료'); return;
    }
    /* ── 3/11 호흡·경동맥 맥박 동시 확인 (5~10초) ── */
    if (act === 'cpr-pulse-site') {
      if (id !== 'pulse') return;
      var pk = el.getAttribute('data-k'); S.pulse.site = pk;
      if (pk === 'carotid') { S.pulse.siteOk = true; fx('tap'); toast('경동맥(목 옆) 맥박 촉지 ✓', 'ok'); }
      else { S.pulse.siteOk = false; addErr('pulse-radial', '요골(손목)맥박으로만 확인 — 심정지 시 요골맥박은 신뢰할 수 없습니다. 경동맥을 10초 이내로 촉지합니다 (−2)', 'pulse-radial', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cpr-pulse-row') {
      if (id !== 'pulse') return;
      var prk = el.getAttribute('data-k'); S.pulse[prk] = !S.pulse[prk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cpr-pulse-start') {
      if (id !== 'pulse') return;
      var ps0 = S.pulse; ps0.started = true; ps0.startAt = performance.now(); ps0.elapsed = 0; ps0.ms = 0; ps0.done = false; ps0._pass5 = false;
      fx('tap'); toast('맥박·호흡 확인 시작 — 5초 이상~10초 이내에 [확인 종료]를 누르세요', 'info');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cpr-pulse-stop') {
      if (id !== 'pulse') return;
      var ps1 = S.pulse;
      if (!ps1.started || ps1.done) { toast('먼저 [맥박·호흡 확인 시작]을 누르세요', 'info'); return; }
      var pel = Math.max(0, (performance.now() - ps1.startAt) / 1000);
      ps1.elapsed = pel;
      if (pel < 5) { toast('아직 ' + pel.toFixed(1) + '초 — 5초 이상 확인해야 합니다 (10초를 넘기면 −2)', 'info'); instRefresh(); return; }
      ps1.done = true; ps1.ms = Math.round(pel * 1000); fx('ok');
      if (pel > 10) addErr('pulse-timeout', '경동맥 맥박 확인 10초 초과 — 10초 이내에 확인하고 즉시 가슴 압박을 시작해야 합니다 (−2)', 'pulse-timeout', 2);
      if (ps1.site !== 'carotid') addErr('pulse-site-miss', '경동맥 맥박 확인 누락 — 경동맥을 10초 이내로 촉지해야 합니다 (−2)', 'pulse-site-miss', 2);
      if (!ps1.breath) addErr('pulse-breath-miss', '호흡 유무 동시 확인 누락 — 맥박 촉지와 동시에 호흡을 확인해야 합니다 (−2)', 'pulse-breath-miss', 2);
      completeStep('맥박·호흡 확인 완료 — ' + pel.toFixed(1) + '초 · 경동맥 맥박 없음 · 호흡 없음 → 즉시 가슴 압박');
      return;
    }
    if (act === 'cpr-pulse-done') {
      if (id !== 'pulse') return;
      if (!S.pulse.done) { toast('맥박·호흡 확인 중 — [확인 종료]를 누르면 5~10초에 자동으로 넘어갑니다', 'info'); return; }
      return;
    }
    /* ── 4/11 가슴 압박 위치·자세 준비 ── */
    if (act === 'cpr-pos-surface') {
      if (id !== 'position') return;
      var sfk = el.getAttribute('data-k'); S.position.surface = sfk;
      if (sfk === 'firm') { S.position.surfaceOk = true; fx('tap'); toast('단단하고 평평한 바닥 ✓ — 압박 깊이 확보', 'ok'); }
      else { S.position.surfaceOk = false; addErr('pos-soft', '푹신한 매트리스·침대 위 — 압박 에너지가 흡수되어 5cm 깊이를 확보할 수 없습니다. 단단하고 평평한 바닥(단단한 매트)에 눕힙니다 (−2)', 'pos-soft', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cpr-pos-site') {
      if (id !== 'position') return;
      var sik = el.getAttribute('data-k'); S.position.site = sik;
      if (sik === 'lower') { S.position.siteOk = true; fx('tap'); toast('흉골 아래쪽 1/2(양 젖꼭지 사이 중앙) ✓', 'ok'); }
      else if (sik === 'xiphoid') { S.position.siteOk = false; addErr('pos-xiphoid', '검상돌기·복부(명치) 압박 — 간·위 손상과 압박 효과 저하를 초래합니다. 흉골 아래쪽 1/2(양 젖꼭지 사이 중앙)을 압박합니다 (−2)', 'pos-xiphoid', 2); }
      else { S.position.siteOk = false; addErr('pos-upper', '흉골 위쪽 1/3 압박 — 효과적인 압박이 되지 않습니다. 흉골 아래쪽 1/2(양 젖꼭지 사이 중앙)을 압박합니다 (−2)', 'pos-upper', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cpr-pos-posture') {
      if (id !== 'position') return;
      var pok = el.getAttribute('data-k'); S.position.posture = pok;
      if (pok === 'straight') { S.position.postureOk = true; fx('tap'); toast('팔꿈치 곧게·어깨 수직 ✓ — 체중을 실어 압박', 'ok'); }
      else if (pok === 'bent') { S.position.postureOk = false; addErr('pos-bent', '팔꿈치를 굽힌 압박 — 충분한 깊이를 유지하기 어렵고 쉽게 지칩니다. 팔꿈치를 곧게 펴고 어깨가 가슴과 수직이 되게 합니다 (−2)', 'pos-bent', 2); }
      else { S.position.postureOk = false; addErr('pos-side', '비스듬한 자세 — 어깨가 환자 가슴 위 수직으로 오도록 팔꿈치를 곧게 펴고 체중을 실어 압박합니다 (−2)', 'pos-side', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cpr-pos-row') {
      if (id !== 'position') return;
      var prk2 = el.getAttribute('data-k'); S.position.rows[prk2] = !S.position.rows[prk2]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cpr-pos-done') {
      if (id !== 'position') return;
      if (!S.position.surfaceOk) { addErr('pos-surface-miss', '바닥(표면) 선택 누락·오류 — 단단하고 평평한 바닥에 눕혀야 합니다 (−2)', 'pos-surface-miss', 2); return; }
      if (!S.position.siteOk) { addErr('pos-site-miss', '가슴 압박 위치 선택 누락·오류 — 흉골 아래쪽 1/2(양 젖꼭지 사이 중앙)입니다 (−2)', 'pos-site-miss', 2); return; }
      if (!S.position.postureOk) { addErr('pos-posture-miss', '가슴 압박 자세 선택 누락·오류 — 팔꿈치 곧게·어깨 수직입니다 (−2)', 'pos-posture-miss', 2); return; }
      var missPos = posRows().filter(function (r) { return !S.position.rows[r[0]]; });
      if (missPos.length) { addErr('pos-rows', '준비 누락 — ' + missPos[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'pos-rows-' + missPos[0][0], 2); return; }
      completeStep('가슴 압박 위치·자세 준비 완료 — 흉골 아래쪽 1/2 · 팔꿈치 곧게·어깨 수직' + (S.pregnant ? ' · 자궁 좌측 이동 ✓' : '')); return;
    }
    /* ── 5/11 가슴 압박 30회 ── */
    if (act === 'cpr-comp-recoil') {
      if (id !== 'compress') return;
      S.compress.recoil = !S.compress.recoil; fx('tap');
      if (S.compress.recoil) toast('압박 후 완전한 이완 ✓ — 가슴이 제자리로 돌아오게', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cpr-comp-tap') {
      if (id !== 'compress') return;
      var cp = S.compress; if (cp.done) return;
      var nowT = performance.now();
      if (cp.taps.length) {
        var iv = (nowT - cp.taps[cp.taps.length - 1]) / 1000;
        if (iv > 2.0) { cp.taps = []; cp.count = 0; toast('리듬이 끊겼어요 — 30회를 처음부터 다시 시행하세요', 'info'); }
      }
      if (!S.times.compStart) S.times.compStart = hhmmNow();
      cp.taps.push(nowT); cp.count = cp.taps.length;
      fx('tap');
      var eCnt = document.getElementById('cpr-comp-count'); if (eCnt) eCnt.textContent = cp.count;
      var bpmNow = cp.count >= 2 ? Math.round(compAvgBpm(cp)) : 0;
      var eBpm = document.getElementById('cpr-comp-bpm'); if (eBpm) eBpm.textContent = bpmNow ? bpmNow : '—';
      if (cp.count >= 30) evaluateCompress();
      return;
    }
    if (act === 'cpr-compress-done') {
      if (id !== 'compress') return;
      if (!S.compress.done) { toast('30회 가슴 압박을 모두 마쳐 주세요 — ' + S.compress.count + '/30', 'info'); return; }
      completeStep('가슴 압박 30회 완료 — 평균 ' + Math.round(S.compress.avgBpm) + '회/분 · 깊이 ' + S.compress.depth.toFixed(1) + ' cm'); return;
    }
    /* ── 6/11 기도 개방·인공호흡 2회 (30:2) ── */
    if (act === 'cpr-airway-opt') {
      if (id !== 'breathe') return;
      var awk = el.getAttribute('data-k'); S.breathe.airway = awk;
      var wantJaw = !!S.cspine;
      if ((awk === 'jaw') === wantJaw) {
        S.breathe.airwayOk = true; fx('tap');
        toast(awk === 'jaw' ? '턱 밀어올리기(jaw thrust) ✓ — 경추 손상 의심 시 경추 보호' : '머리 기울임-턱 들기(head-tilt chin-lift) ✓', 'ok');
      } else if (awk === 'tilt' && wantJaw) {
        S.breathe.airwayOk = false;
        addErr('airway-tilt-cspine', '경추 손상 의심 — 머리 기울임-턱 들기는 경추를 움직여 손상을 악화시킵니다. 턱 밀어올리기(jaw thrust)로 기도를 개방합니다 (−2)', 'airway-tilt-cspine', 2);
      } else {
        S.breathe.airwayOk = false;
        addErr('airway-jaw-normal', '경추 손상 의심이 없으면 머리 기울임-턱 들기(head-tilt chin-lift)로 기도를 개방합니다 (−2)', 'airway-jaw-normal', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cpr-breath-row') {
      if (id !== 'breathe') return;
      var brk = el.getAttribute('data-k'); S.breathe.rows[brk] = !S.breathe.rows[brk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cpr-breath-one') {
      if (id !== 'breathe') return;
      if (!S.breathe.airwayOk) { toast('먼저 기도 개방법을 선택하세요', 'info'); return; }
      if (S.breathe.breaths >= 2) return;
      S.breathe.breaths++; fx('tap');
      var eBr = document.getElementById('cpr-breath-count'); if (eBr) eBr.textContent = S.breathe.breaths;
      if (S.breathe.breaths >= 2) { toast('인공호흡 2회 ✓ — 가슴 상승 확인 · 즉시 가슴 압박 재개 (30:2)', 'ok'); evaluateBreathe(); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cpr-breath-over') {
      if (id !== 'breathe') return;
      S.breathe.overvent = true;
      addErr('breath-over', '과다 환기 — 크고 빠르게 여러 번 불어넣으면 가슴 압박 중단 시간이 늘고 흡인·위 팽창을 유발합니다. 1초 동안 가슴 상승이 보일 정도만 2회 불어넣습니다 (−2)', 'breath-over', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cpr-breathe-done') {
      if (id !== 'breathe') return;
      if (!S.breathe.airwayOk) {
        if (!S.breathe.airway) addErr('airway-miss', '기도 개방법 선택 누락 — ' + (S.cspine ? '경추 손상 의심: 턱 밀어올리기(jaw thrust)' : '머리 기울임-턱 들기(head-tilt chin-lift)') + ' (−2)', 'airway-miss', 2);
        else { toast('기도 개방법이 올바르지 않습니다 — 다시 선택하세요', 'warn'); instRefresh(); }
        return;
      }
      var missBr = BREATHE_ROWS.filter(function (r) { return !S.breathe.rows[r[0]]; });
      if (missBr.length) { addErr('breathe-rows', '인공호흡 누락 — ' + missBr[0][1].replace(/^[①②③]\s*/, '') + ' (−2)', 'breathe-rows-' + missBr[0][0], 2); return; }
      if (S.breathe.breaths < 2) { addErr('breathe-miss', '인공호흡 2회 누락 — 30:2 비율로 1초 동안 가슴 상승을 확인하며 2회 불어넣어야 합니다 (−2)', 'breathe-miss', 2); return; }
      completeStep('기도 개방·인공호흡 2회 완료 — 30:2 비율'); return;
    }
    /* ── 7/11 AED 전원 켜기·패드 부착 준비 ── */
    if (act === 'cpr-aed-row') {
      if (id !== 'aedprep') return;
      var aek = el.getAttribute('data-k'); S.aedprep.rows[aek] = !S.aedprep.rows[aek]; fx('tap');
      if (aek === 'power' && S.aedprep.rows.power) toast('AED 전원 켜기 ✓ — 음성 안내에 따라 진행', 'ok');
      if (aek === 'dry' && S.aedprep.rows.dry) toast('마른 수건으로 가슴의 물기·땀 제거 ✓', 'ok');
      if (aek === 'shave' && S.aedprep.rows.shave) toast('일회용 면도기로 패드 부착 부위 흉모 제거 ✓', 'ok');
      if (aek === 'patch' && S.aedprep.rows.patch) toast('약물 패치·금속 목걸이 제거 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cpr-aed-trap-wet') {
      if (id !== 'aedprep') return;
      addErr('pad-wet-trap', (S.wet ? '젖은 가슴에 그대로 패드 부착 — ' : '패드 부착 준비 없이 그대로 패드 부착 — ') + '물기·약물 패치·흉모는 전류 분산·부착 불량·화상의 원인이 됩니다. 마른 수건·면도기로 제거합니다 (−2)', 'pad-wet-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cpr-aed-done') {
      if (id !== 'aedprep') return;
      var ar = aedRows(), missAr = ar.filter(function (r) { return !S.aedprep.rows[r[0]]; });
      if (missAr.length) { addErr('aed-miss', 'AED 패드 부착 준비 누락 — ' + missAr[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'aed-miss-' + missAr[0][0], 2); return; }
      S.times.aed = hhmmNow();
      completeStep('AED 전원 켜기·패드 부착 준비 완료'); return;
    }
    /* ── 8/11 AED 패드 정확한 위치 부착 ── */
    if (act === 'cpr-pad-place') {
      if (id !== 'pads') return;
      var pd = S.pads, kk = el.getAttribute('data-k');
      if (pd.ok.sternum && pd.ok.apex) return;
      var cur = pd.active; if (!cur) return;
      var correctK = cur === 'sternum' ? 'r_infra' : 'l_axilla';
      if (kk === correctK) {
        if (!pd.wetPen && S.wet && !S.aedprep.rows.dry) { pd.wetPen = true; addErr('pad-wet', '젖은 가슴에 패드 부착 — 물기가 전류를 분산시켜 제세동 효과가 떨어지고 피부 손상 위험이 있습니다. 마른 수건으로 닦아 건조한 뒤 부착합니다 (−2)', 'pad-wet', 2); }
        if (!pd.patchPen && S.patch && !S.aedprep.rows.patch) { pd.patchPen = true; addErr('pad-patch', '약물 패치 위에 패드 부착 — 패치가 전류를 차단하고 화상 위험을 높입니다. 약물 패치·금속 목걸이를 제거해야 합니다 (−2)', 'pad-patch', 2); }
        pd.placed[cur] = kk; pd.ok[cur] = true; fx('ok');
        var spName = PAD_SPOTS.filter(function (x) { return x[0] === kk; })[0][3];
        toast(PAD_NAMES[cur] + ' 부착 ✓ — ' + spName, 'ok');
        if (cur === 'sternum') pd.active = 'apex'; else pd.active = '';
      } else {
        var otherK = cur === 'sternum' ? pd.placed.apex : pd.placed.sternum;
        if (otherK && kk === otherK) addErr('pad-touch', '두 패드가 서로 맞닿음 — 패드가 닿으면 전류가 그 사이로 흐르며 제세동 효과가 떨어집니다. 흉골 패드는 우측 쇄골 아래, 심첨 패드는 좌측 유두 아래 액와선에 붙입니다 (−2)', 'pad-touch', 2);
        else addErr('pad-wrong', (cur === 'sternum' ? '흉골 패드' : '심첨 패드') + ' 위치 오류 — ' + (cur === 'sternum' ? '흉골 패드는 우측 쇄골 아래(우측 흉골 옆)' : '심첨 패드는 좌측 유두 아래 액와선(액와중앙선)') + '에 부착합니다 (−2)', 'pad-wrong', 2);
      }
      fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cpr-pad-cable') {
      if (id !== 'pads') return;
      S.pads.cable = !S.pads.cable; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cpr-pads-done') {
      if (id !== 'pads') return;
      if (!S.pads.ok.sternum) { addErr('pads-sternum-miss', '흉골 패드 부착 누락 — 우측 쇄골 아래(우측 흉골 옆)에 부착해야 합니다 (−2)', 'pads-sternum-miss', 2); return; }
      if (!S.pads.ok.apex) { addErr('pads-apex-miss', '심첨 패드 부착 누락 — 좌측 유두 아래 액와선(액와중앙선)에 부착해야 합니다 (−2)', 'pads-apex-miss', 2); return; }
      if (!S.pads.cable) { addErr('pads-cable-miss', '패드 케이블 연결 누락 — 패드 케이블을 AED 본체에 연결해야 합니다 (−2)', 'pads-cable-miss', 2); return; }
      completeStep('AED 패드 부착 완료 — 흉골 패드 우측 쇄골 아래 · 심첨 패드 좌측 유두 아래 액와선'); return;
    }
    /* ── 9/11 심전도 분석 ── */
    if (act === 'cpr-an-start') {
      if (id !== 'analyze') return;
      var an0 = S.analyze; if (an0.started) return;
      an0.started = true; an0.startAt = performance.now(); an0.t = an0.dur; an0.done = false;
      fx('tap'); toast('심전도 분석을 시작합니다 — “모두 떨어지세요!”', 'info');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cpr-an-safe') {
      if (id !== 'analyze') return;
      var an1 = S.analyze; if (!an1.started || an1.done) return;
      an1.safe = true; fx('tap'); toast('“모두 떨어지세요!” 지시 ✓ — 분석 중 환자 접촉 금지', 'ok');
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'cpr-an-contact1' || act === 'cpr-an-contact2') {
      if (id !== 'analyze') return;
      var an2 = S.analyze; if (!an2.started || an2.done) return;
      an2.contact = true;
      addErr('an-contact', '심전도 분석 중 환자 접촉 — ' + (act === 'cpr-an-contact1' ? '가슴 압박을 계속하면' : '맥박·호흡을 확인하며 환자를 만지면') + ' 분석이 방해되고 감전 위험이 있습니다. 분석 중에는 모두 환자에게서 떨어져야 합니다 (−2)', 'an-contact', 2);
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'cpr-an-done') {
      if (id !== 'analyze') return;
      if (!S.analyze.done) { toast('심전도 분석이 끝날 때까지 기다려 주세요', 'info'); return; }
      completeStep('심전도 분석 완료 — ' + BRANCH_LABEL[S.branch]); return;
    }
    /* ── 10/11 제세동·즉시 가슴 압박 재개·2분 재평가 ── */
    if (act === 'cpr-sh-charge') {
      if (id !== 'shock') return;
      var sh0 = S.shock; if (S.branch !== 'shock' || sh0.phase !== 'idle') return;
      sh0.phase = 'charged'; sh0.chargedAt = performance.now(); fx('ok');
      toast('충전 완료 — 모두 떨어지세요!', 'info');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cpr-sh-safe') {
      if (id !== 'shock') return;
      var sh1 = S.shock; if (sh1.phase !== 'charged' && sh1.phase !== 'shocked') return;
      sh1.safe = true; fx('tap'); toast('“모두 떨어지세요!” 지시 ✓ — 환자 접촉 금지', 'ok');
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'cpr-sh-contact') {
      if (id !== 'shock') return;
      addErr('shock-contact', '충전·제세동 중 환자 접촉 — 모두 환자에게서 떨어지도록 지시하지 않으면 감전 위험이 있습니다 (−2)', 'shock-contact', 2);
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'cpr-sh-shock') {
      if (id !== 'shock') return;
      var sh2 = S.shock;
      if (S.branch !== 'shock') {
        sh2.trap = true;
        addErr('noshock-shock', '비충격 리듬(' + S.rhythm + ')에 제세동 — 충격 비적응 리듬(PEA/무수축)에는 제세동을 시행하지 않고 즉시 가슴 압박을 재개합니다 (−2)', 'noshock-shock', 2);
        paintOverlay(); instRefresh(); return;
      }
      if (sh2.phase === 'idle') { toast('먼저 [충전]을 누르세요', 'info'); return; }
      if (sh2.phase !== 'charged') return;
      if (!sh2.safe) addErr('shock-nosafe', '쇼크 전 “모두 떨어지세요!” 안전 확인 누락 — 충전 후 모두 환자에게서 떨어지게 한 뒤 제세동해야 합니다 (−2)', 'shock-nosafe', 2);
      sh2.phase = 'shocked'; sh2.shockCount = 1; sh2.shockAt = performance.now(); sh2.resumeDeadline = performance.now() + 10000;
      S.times.shock = hhmmNow();
      fx('ok'); toast('제세동 시행! — 즉시 가슴 압박을 재개하세요!', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cpr-sh-resume') {
      if (id !== 'shock') return;
      var sh3 = S.shock;
      if (S.branch === 'shock') {
        if (sh3.phase !== 'shocked') { if (sh3.phase === 'idle' || sh3.phase === 'charged') toast('충전 → 모두 떨어지세요! → 제세동을 먼저 시행하세요', 'info'); return; }
        if (!sh3.resumePen && sh3.resumeDeadline && performance.now() > sh3.resumeDeadline) { sh3.resumePen = true; addErr('shock-delay', '제세동 후 흉부압박 재개 지연 — 쇼크 직후 즉시 가슴 압박을 재개해야 합니다 (−2)', 'shock-delay', 2); }
      } else {
        if (sh3.phase !== 'idle') return;
        if (!sh3.resumePen && sh3.resumeDeadline && performance.now() > sh3.resumeDeadline) { sh3.resumePen = true; addErr('shock-delay', '리듬 확인 후 가슴 압박 재개 지연 — 즉시 가슴 압박을 재개해야 합니다 (−2)', 'shock-delay', 2); }
      }
      sh3.phase = 'resumed'; sh3.resumed = true; sh3.resumedAt = performance.now();
      fx('ok'); toast('즉시 가슴 압박 재개 ✓ — 30:2로 5cycle(2분) 반복', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cpr-sh-row') {
      if (id !== 'shock') return;
      var srk = el.getAttribute('data-k'); S.shock.rows[srk] = !S.shock.rows[srk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cpr-sh-recheck') {
      if (id !== 'shock') return;
      var sh4 = S.shock; if (sh4.phase !== 'resumed') return;
      sh4.phase = 'rechecked'; sh4.rechecked = true; sh4.rosc = !!S.rosc;
      fx('ok'); toast(sh4.rosc ? '2분 재평가 — ROSC(자발순환 회복) 확인!' : '2분 재평가 — 무맥박, 계속 CPR 유지', sh4.rosc ? 'ok' : 'warn');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'cpr-sh-hyg') { if (id !== 'shock') return; openHyg('fin', 'soap'); return; }
    if (act === 'cpr-shock-done') {
      if (id !== 'shock') return;
      var sh5 = S.shock;
      if (S.branch === 'shock' && sh5.shockCount < 1) { addErr('shock-miss', '제세동 미시행 — 충격 가능 리듬(VF)은 충전 후 모두 떨어지게 하고 제세동을 시행해야 합니다 (−2)', 'shock-miss', 2); return; }
      if (!sh5.resumed) { addErr('resume-miss', '가슴 압박 재개 누락 — ' + (S.branch === 'shock' ? '제세동 후' : '비충격 리듬 확인 후') + ' 즉시 가슴 압박을 재개해야 합니다 (−2)', 'resume-miss', 2); return; }
      if (!sh5.rechecked) { addErr('recheck-miss', '2분 후 리듬 재평가 누락 — 30:2로 5cycle(2분) 시행 후 리듬을 재평가합니다 (−2)', 'recheck-miss', 2); return; }
      var missSh = SHOCK_ROWS.filter(function (r) { return !sh5.rows[r[0]]; });
      if (missSh.length) { addErr('shock-rows', '단계 누락 — ' + missSh[0][1].replace(/^[①②]\s*/, '') + ' (−2)', 'shock-rows-' + missSh[0][0], 2); return; }
      if (S.hygList.fin.count < 1) { addErr('shock-hyg', '마무리 손위생 누락 — 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'shock-hyg', 2); return; }
      completeStep('제세동·가슴 압박 재개·2분 재평가·인계·손위생 완료' + (sh5.rosc ? ' · ROSC 확인' : ' · 계속 CPR 유지')); return;
    }
    if (act === 'cpr-open-record') { if (id !== 'shock' && id !== 'recordstep') return; fx('tap'); openRecord(); return; }
    if (act === 'cpr-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'cpr-rec-check') {
      var ci2 = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.cpr-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci2] = !S.record.checks[ci2]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.cpr-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'cpr-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.cpr-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.cpr-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'cpr-rec-submit') {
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
    return { main: hl.main.count, fin: hl.fin.count };
  }
  function debugInfo() {
    if (!S) return null;
    var i = curStepIdx();
    var hyAct = hygState();
    var c = S.check, pu = S.pulse, pos = S.position, cp = S.compress, br = S.breathe, ae = S.aedprep, pd = S.pads, an = S.analyze, sh = S.shock;
    return {
      engine: 'cprsim2', version: VERSION, id: 20, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, caseId: S.caseId, caseNote: S.caseNote, emr: S.emr, rxText: S.rxText, records: S.record.note,
      branch: S.branch, branchLabel: BRANCH_LABEL[S.branch], rhythm: S.rhythm, rosc: !!S.rosc,
      wet: !!S.wet, hairy: !!S.hairy, patch: !!S.patch, cspine: !!S.cspine, pregnant: !!S.pregnant, peds: !!S.peds,
      depthMin: S.depthMin, depthMax: S.depthMax, times: Object.assign({}, S.times), respDefault: respTextOf(),
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { safe: !!c.safe, conscious: !!c.conscious, help: c.help, helpOk: !!c.helpOk, ready: checkReady() },
      pulse: { site: pu.site, siteOk: !!pu.siteOk, breath: !!pu.breath, started: !!pu.started, elapsed: Math.round((pu.elapsed || 0) * 100) / 100, ms: pu.ms || 0, done: !!pu.done, ready: pulseReady() },
      position: { surface: pos.surface, surfaceOk: !!pos.surfaceOk, site: pos.site, siteOk: !!pos.siteOk, posture: pos.posture, postureOk: !!pos.postureOk, rows: Object.assign({}, pos.rows), ready: positionReady() },
      compress: { depth: cp.depth, recoil: !!cp.recoil, count: cp.count, avgBpm: Math.round((cp.avgBpm || 0) * 10) / 10, bpmLive: Math.round(compAvgBpm(cp) * 10) / 10, done: !!cp.done, ready: compressReady() },
      breathe: { airway: br.airway, airwayOk: !!br.airwayOk, breaths: br.breaths, rows: Object.assign({}, br.rows), overvent: !!br.overvent, done: !!br.done, ready: breatheReady() },
      aedprep: { rows: Object.assign({}, ae.rows), needRows: aedRows().map(function (r) { return r[0]; }), ready: aedReady() },
      pads: { active: pd.active, placed: Object.assign({}, pd.placed), ok: Object.assign({}, pd.ok), cable: !!pd.cable, wetPen: !!pd.wetPen, patchPen: !!pd.patchPen, ready: padsReady() },
      analyze: { started: !!an.started, t: Math.round((an.t || 0) * 100) / 100, dur: an.dur, done: !!an.done, safe: !!an.safe, contact: !!an.contact, kind: an.kind, ready: analyzeReady() },
      shock: { phase: sh.phase, safe: !!sh.safe, shockCount: sh.shockCount, resumePen: !!sh.resumePen, resumed: !!sh.resumed, rechecked: !!sh.rechecked, rosc: !!sh.rosc, rows: Object.assign({}, sh.rows), trap: !!sh.trap, fin: S.hygList.fin.count > 0, ready: shockReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function prefillThrough(n) {
    if (n >= 1) { S.check = { safe: true, conscious: true, help: 'assign', helpOk: true }; if (!S.times.help) S.times.help = hhmmNow(); }
    if (n >= 2) S.pulse = { site: 'carotid', siteOk: true, breath: true, started: false, startAt: 0, elapsed: 6, done: true, ms: 6000 };
    if (n >= 3) S.position = { surface: 'firm', surfaceOk: true, site: 'lower', siteOk: true, posture: 'straight', postureOk: true, rows: { expose: true, hand: true, ulm: true } };
    if (n >= 4) { S.compress = { depth: S.depthMin, recoil: true, taps: [], count: 30, avgBpm: 110, done: true, evaluated: true }; if (!S.times.compStart) S.times.compStart = hhmmNow(); }
    if (n >= 5) S.breathe = { airway: S.cspine ? 'jaw' : 'tilt', airwayOk: true, breaths: 2, rows: { seal: true, one_sec: true, rise: true }, overvent: false, done: true };
    if (n >= 6) { S.aedprep = { rows: { power: true, expose: true, patch: true, dry: true, shave: true } }; if (!S.times.aed) S.times.aed = hhmmNow(); }
    if (n >= 7) S.pads = { active: '', placed: { sternum: 'r_infra', apex: 'l_axilla' }, ok: { sternum: true, apex: true }, cable: true, wetPen: false, patchPen: false };
    if (n >= 8) S.analyze = { started: true, startAt: 0, t: 0, dur: 3.0, done: true, safe: true, contact: false, kind: S.branch === 'shock' ? 'shock' : 'noshock' };
    if (n >= 9) {
      S.shock = { phase: 'rechecked', chargedAt: 0, safe: true, shockCount: S.branch === 'shock' ? 1 : 0, shockAt: 0, resumeDeadline: 0, resumePen: false, resumed: true, resumedAt: 0, rechecked: true, rosc: !!S.rosc, rows: { cycle: true, handoff: true }, trap: false };
      S.hygList.fin.count = 1;
      if (S.branch === 'shock' && !S.times.shock) S.times.shock = hhmmNow();
    }
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.complete = null;
    S.hygList = { main: newHyg(), fin: newHyg() };
    S.check = newCheck(); S.pulse = newPulse(); S.position = newPosition(); S.compress = newCompress(); S.breathe = newBreathe();
    S.aedprep = newAedprep(); S.pads = newPads(); S.analyze = newAnalyze(); S.shock = newShock(); S.record = newRecord();
    S.times = { found: hhmmNow(), help: '', compStart: '', aed: '', shock: '' };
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
    S.hygList.main.count = 1; S.hygList.fin.count = 1;
    prefillThrough(9);
  }

  window.NS_CPRSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 20; } catch (e) { return true; }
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
