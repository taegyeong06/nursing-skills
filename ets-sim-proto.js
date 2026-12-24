/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.26.0 — 18번 기관 내 흡인(Endotracheal suction) 「2D 벡터 황금 엔진」(NS_ETSSIM)
   ─ 01~17번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 벽면 흡인기·압력계·멸균 흡인 카테터·멸균 장갑·멸균 생리식염수·멸균 용기·산소·Ambu bag·청진기·SpO₂·마스크·보안경·가운·손소독제·의료폐기물통·간호기록지 + 함정: 수돗물·재사용 오염 카테터·지용성 바셀린)
      → 2) 손위생(파란 원 6단계) + 대상자 확인(개방형 질문·입원팔찌↔처방 대조) + 흡인 처방·호흡음·SpO₂·활력징후 사정 (폐쇄형 질문 −2)
      → 3) 체위(반좌위/무의식 측위 — 평평한 앙와위 −2) · 보호구(마스크·보안경·가운) · 흡인압 설정(성인 110~150·소아 80~110·영아 60~80 mmHg, 고압 −2) + 끝단 막아 음압 확인
      → 4) 과산소화(Hyperoxygenation) — 흡인 전 100% 산소 30~60초 (누락·실내 공기 −2)
      → 5) 멸균 장갑 착용(우세손 멸균 유지·비우세손 연결부 조작 — 우세손 오염 −2) + 멸균 카테터 연결·생리식염수 통과 개통성 확인
      → 6) 카테터 삽입 — 음압 없이(엄지 떼고) 저항 시까지 → 1~2cm 후퇴 (삽입 중 음압 −2)
      → 7) 흡인 시행 — 음압 적용 + 회전하며 10~15초 이내 제거 (15초 초과 −2 · 고정·왕복 −2 · 타이머)
      → 8) 재산소화·반응 모니터링(SpO₂·HR·호흡음·분비물·호흡양상) — 서맥·부정맥(미주신경)·SpO₂ 급락·혈성 분비물·기관지경련 분기 → 즉시 중단·100% 산소·보고
      → 9) 카테터 세척(멸균 생리식염수 통과·분비물 관찰) & 30~60초 휴식·100% 산소 후 재흡인 (연속 무휴식 −2 · 3~4회 이내)
      → 10) 마무리 — 카테터 분리·흡인기 끄기·장갑 말아 벗기·의료폐기물통 분리배출(오분리 −2)·호흡음·SpO₂ 최종 확인·체위·호출벨·마무리 손위생
      → 11) 간호기록지(주호소 c.c·~을 호소함·본명 0건·흡인 압력·카테터 Fr·횟수/시간·분비물 양/색/점도·전/후 SpO₂ & 호흡음·scrollTop 보존) → 성적표
   ─ 모든 선택자 .ets-root 하위 스코프 격리 · html[data-etssim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';
  var VERSION = '2.26.0';
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'check', tag: '손위생·대상자 확인·호흡음·SpO₂ 사정' },
    { id: 'position', tag: '체위·보호구·흡인압 설정' },
    { id: 'preoxy', tag: '과산소화 (100% 산소)' },
    { id: 'glove', tag: '멸균 장갑·카테터 연결' },
    { id: 'insert', tag: '카테터 삽입 (음압 없이)' },
    { id: 'suction', tag: '흡인 시행 (음압·회전·15초 이내)' },
    { id: 'reoxy', tag: '재산소화·반응 모니터링' },
    { id: 'flush', tag: '카테터 세척·휴식 후 재흡인' },
    { id: 'finish', tag: '분리·폐기물·최종 확인·손위생' },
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
  /* OSCE 18번 10케이스 — 사이트 osce-data.js 18번 케이스와 분기 일치
     brady=서맥·부정맥(미주신경) · desat=SpO₂ 급락(저산소) · bleed=출혈·혈성 분비물 · spasm=기관지경련 · normal=정상 반응 */
  var CASE_MAP = {
    'suction-intubated':        { branch: 'brady', note: '기관삽관·분비물 — 서맥·미주신경 반응 주의 (SpO₂ 84%·맥박 저하)' },
    'suction-blood':            { branch: 'bleed', note: '혈성 분비물 — 기도 출혈 주의' },
    'suction-peds-pneumonia':   { branch: 'desat', note: '소아 폐렴 — SpO₂ 급락·저산소 주의 (소아 흡인압 80~110 mmHg)' },
    'suction-postop-atelectasis': { branch: 'desat', note: '수술 후 무기폐 — SpO₂ 미회복·저산소 주의' },
    'suction-stroke-elderly':   { branch: 'desat', note: '고령 뇌졸중 — SpO₂ 급락·혈압 상승 주의' },
    'suction-trauma-icu':       { branch: 'bleed', note: '외상 후 기관삽관 — 혈성 분비물 주의' },
    'suction-copd-secretions':  { branch: 'spasm', note: '고령 COPD — 점성 객담·기관지경련 주의' },
    'suction-head-injury':      { branch: 'brady', note: '두부손상 — 쿠싱 반응(혈압 상승·서맥·동공 확대) 주의' },
    'suction-palliative':       { branch: 'normal', note: '완화의료 — 편안함 우선·불편 최소화' },
    'suction-neuro-seizure':    { branch: 'spasm', note: '간질 후 기관삽관 — 경련·기도 자극 주의' }
  };
  var BRANCH_LABEL = { normal: '정상 반응', brady: '서맥·부정맥(미주신경)', desat: 'SpO₂ 급락(저산소)', bleed: '출혈·혈성 분비물', spasm: '기관지경련' };
  var BRANCH_TEXT = {
    normal: '',
    brady: 'HR 44회/분·SpO₂ 82%로 떨어지고 맥박이 느려집니다 — 서맥·부정맥(미주신경 자극)!',
    desat: 'SpO₂가 84%로 급락하고 호흡수가 증가합니다 — 저산소증!',
    bleed: '선홍색 혈성 분비물이 다량 나옵니다 — 기도 출혈!',
    spasm: '쌕쌕거리는 천명과 기침 발작, SpO₂ 86% — 기관지경련!'
  };
  var BRANCH_ACT = {
    normal: [],
    brady: [
      ['stop', '흡인을 즉시 중단하고 카테터를 제거한다'],
      ['o2', '100% 산소로 재산소화한다'],
      ['report', '담당 의료진에게 즉시 보고하고 아트로핀·응급 준비를 상의한다'],
      ['check', 'HR·SpO₂·심전도 모니터를 재확인한다']
    ],
    desat: [
      ['stop', '흡인을 즉시 중단하고 카테터를 제거한다'],
      ['o2', '100% 산소(Ambu bag)로 재산소화한다'],
      ['report', '담당 의료진에게 즉시 보고한다'],
      ['check', 'SpO₂ 100% 회복까지 재확인하고 호흡음을 사정한다']
    ],
    bleed: [
      ['stop', '흡인을 즉시 중단하고 최소 흡인으로 전환한다'],
      ['o2', '100% 산소로 재산소화한다'],
      ['report', '출혈 양·양상을 확인해 담당 의료진에게 즉시 보고한다'],
      ['check', '혈성 분비물의 양·색을 관찰하고 기도 확보를 준비한다']
    ],
    spasm: [
      ['stop', '흡인을 즉시 중단하고 카테터를 제거한다'],
      ['o2', '100% 산소로 재산소화한다'],
      ['report', '담당 의료진에게 보고하고 기관지확장제 투여를 상의한다'],
      ['check', '천명·호흡음을 재확인하고 상체를 올려 호흡을 돕는다']
    ]
  };
  var PREP_REQ = ['벽면 흡인기·압력계', '멸균 흡인 카테터', '멸균 장갑', '멸균 생리식염수', '멸균 용기(수용성 컵)', '산소·Ambu bag', '청진기·SpO₂ 측정기', '마스크·보안경·가운', '손소독제', '의료폐기물통', '간호기록지'];
  var PREP_TRAPS = [
    ['수돗물', '수돗물은 세균·불순물이 있어 흡인·세척에 사용하지 않습니다 — 반드시 멸균 생리식염수를 사용합니다 (−2)'],
    ['재사용 오염 카테터', '한 번 사용한 카테터는 재사용하지 않습니다 — 매 흡인마다 새 멸균 카테터를 사용합니다 (−2)'],
    ['지용성 바셀린', '지용성 바셀린은 기도·점막에 들어가면 흡인·지질성 폐렴 위험이 있어 사용하지 않습니다 — 수용성 윤활제만 사용합니다 (−2)']
  ];
  var PREP_SLOTS = [
    [0.250, 0.230], [0.330, 0.230], [0.410, 0.230], [0.490, 0.230], [0.570, 0.230], [0.650, 0.230], [0.730, 0.230],
    [0.270, 0.660], [0.350, 0.660], [0.430, 0.660], [0.510, 0.660], [0.590, 0.660], [0.670, 0.660], [0.750, 0.660]
  ];
  var CHECK_ROWS = [
    ['explain', '③ 대상자에게 기관 내 흡인의 목적·절차를 설명한다'],
    ['rxcheck', '④ 흡인 처방(Endotracheal suction·적응증)을 확인한다'],
    ['breath', '⑤ 호흡음(거친·그르렁)·호흡양상·SpO₂ 저하를 사정한다'],
    ['spo2chk', '⑥ SpO₂를 측정해 기준값으로 확인한다'],
    ['vschk', '⑦ 활력징후(HR·RR·BP)와 기관내관 위치·커프·고정을 확인한다']
  ];
  var POS_OPTS = [
    ['fowler', '반좌위 (상체 30~45°)', '정답 — 의식 있는 대상자'],
    ['side', '측위 (간호사와 얼굴 마주보게)', '정답 — 무의식 대상자'],
    ['supine', '평평한 앙와위', '함정 −2']
  ];
  var PPE_ROWS = [
    ['mask', '① 마스크 착용'],
    ['goggles', '② 보안경(고글) 착용'],
    ['gown', '③ 가운 착용']
  ];
  var PREOXY_OPTS = [
    ['o2_100', '100% 산소 (Ambu bag·마스크)로 30~60초 공급', '정답 — 흡인 전 과산소화'],
    ['room', '실내 공기로 그대로 둔다', '함정 −2 (저산소 위험)'],
    ['skip', '과산소화 없이 바로 흡인한다', '함정 −2']
  ];
  var PREOXY_ROWS = [
    ['apply', '① 100% 산소(Ambu bag 또는 산소 마스크)로 흡인 전 30~60초 공급한다'],
    ['spo2', '② SpO₂가 상승(≥95%)하는지 확인한다'],
    ['prep', '③ 흡인 중 저산소증 예방을 위해 흡인 전·후 과산소화를 계획한다']
  ];
  var GLOVE_OPTS = [
    ['sterile', '우세손(카테터 잡는 손)은 멸균 유지 · 비우세손으로 연결부·흡인 튜브 조작', '정답'],
    ['contam', '우세손으로 베드·흡인기 연결부를 만진 뒤 그대로 카테터를 잡는다', '함정 −2 (우세손 오염)']
  ];
  var GLOVE_ROWS = [
    ['glove', '① 양손에 멸균 장갑을 낀다 (우세손은 카테터 전용으로 멸균 유지)'],
    ['connect', '② 비우세손으로 흡인관 끝과 카테터 연결부를 연결한다'],
    ['saline', '③ 멸균 생리식염수에 카테터 끝을 통과시켜 개통성을 확인하고 윤활한다'],
    ['length', '④ 삽입 길이를 정하고(기관내관 끝까지) 1~2cm 후퇴 여유를 확인한다']
  ];
  var INSERT_OPTS = [
    ['no_suction', '엄지손가락을 떼고 음압 없이 부드럽게 삽입한다', '정답'],
    ['suction', '엄지로 조절구를 막아 음압을 걸며 삽입한다', '함정 −2 (점막 손상·저산소)']
  ];
  var INSERT_ROWS = [
    ['measure', '① 삽입 길이를 측정한다 — 기관내관 길이만큼, 카테터 끝이 기관내관 끝을 넘지 않게'],
    ['advance', '② 음압 없이 부드럽게 저항이 느껴질 때까지 삽입한다'],
    ['retreat', '③ 저항이 느껴지면 1~2cm 후퇴시킨다'],
    ['smooth', '④ 무리한 힘을 주지 않고 부드럽게 진행한다']
  ];
  var SUCT_ROT_OPTS = [
    ['rotate', '엄지·검지로 카테터를 회전시키며 부드럽게 제거한다', '정답'],
    ['fixed', '고정된 채 위아래로 왕복하거나 당긴다', '함정 −2']
  ];
  var REOXY_MEAS = [
    ['spo2', '① SpO₂ 측정 — 흡인 전·후 비교'],
    ['hr', '② HR·맥박 확인 — 서맥·부정맥 여부'],
    ['breath', '③ 호흡음 재청진 — 천명·거친 호흡음·분비물 잔류'],
    ['secretion', '④ 분비물 양·색·점도 확인'],
    ['pattern', '⑤ 호흡양상·피부색(청색증) 확인']
  ];
  var FLUSH_OPTS = [
    ['rest', '멸균 생리식염수로 세척한 뒤 30~60초 휴식·100% 산소 후 재흡인', '정답'],
    ['now', '세척 직후 휴식 없이 바로 연속 흡인', '함정 −2']
  ];
  var FLUSH_ROWS = [
    ['flush', '① 카테터를 멸균 생리식염수에 통과시켜 세척한다'],
    ['obs', '② 통과한 분비물의 양·색·점도를 관찰한다'],
    ['rest', '③ 재흡인 전 30~60초 휴식하고 100% 산소를 공급한다'],
    ['limit', '④ 재흡인은 20~30초 간격으로 3~4회 이내로 시행한다']
  ];
  var FIN_ROWS = [
    ['disconnect', '① 카테터·흡인관을 분리하고 흡인기 전원을 끈다'],
    ['glove', '② 멸균 장갑을 안쪽으로 말아 벗는다'],
    ['waste', '③ 사용한 카테터·장갑·세척액을 의료폐기물통에 분리배출한다'],
    ['assess', '④ 청진기로 호흡음·SpO₂를 최종 확인한다'],
    ['position', '⑤ 체위를 편안히 하고 호출벨을 손 닿는 곳에 둔다'],
    ['tidy', '⑥ 기관내관 커프·고정을 확인하고 주변 물품을 정리한다']
  ];
  var RECORD_RESPS_UI = [
    '흡인 후 SpO₂ 상승·호흡음이 깨끗해지고 분비물이 제거되어 편안해함 — 처방 유지',
    '흡인 중 서맥·부정맥(미주신경) — 즉시 흡인 중단·100% 산소 재산소화·담당 의료진 보고, HR·SpO₂ 회복 확인함',
    '흡인 중 SpO₂ 급락(저산소) — 즉시 흡인 중단·100% 산소 재산소화·담당 의료진 보고함',
    '선홍색 혈성 분비물 다량 — 흡인 최소화·산소화 후 출혈 양 확인, 담당 의료진에게 즉시 보고함',
    '기관지경련(천명·기침 발작) — 즉시 흡인 중단·100% 산소·담당 의료진 보고·기관지확장제 상의함',
    '흡인 전 100% 산소 과산소화·흡인 후 재산소화를 시행함',
    '멸균 장갑·멸균 카테터로 무균술을 유지하고 사용한 카테터는 의료폐기물로 분리배출함',
    '재흡인 전 30~60초 휴식·100% 산소 공급 후 3~4회 이내로 시행함',
    '대상자(보호자)에게 흡인의 목적·불편감·호출벨 사용을 설명함'
  ];

  /* ── SVG 아이콘 (48×48, 통일 외곽선) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'suctionunit': return '<svg viewBox="0 0 48 48"><rect x="9" y="9" width="22" height="20" rx="4" ' + f('#ffffff') + o + '/><circle cx="20" cy="19" r="6.4" ' + f('#eaf6ff') + o + '/><path d="M20 19 l3.6 -3.2" stroke="#d8435f" stroke-width="2.2" stroke-linecap="round"/><rect x="14" y="31" width="20" height="11" rx="3" ' + f('#cfe5f8') + o + '/><path d="M33 19 h6 v10" fill="none" ' + o + '/><circle cx="39" cy="32" r="3" ' + f('#9fd0f5') + o + '/></svg>';
      case 'catheter': return '<svg viewBox="0 0 48 48"><path d="M6 34 C16 34 20 24 28 18 C33 14 38 12 42 11" fill="none" ' + o + '/><path d="M8 38 C18 38 22 28 30 22" fill="none" stroke="#9fd0f5" stroke-width="2.2" stroke-linecap="round"/><rect x="4" y="30" width="8" height="8" rx="2.4" ' + f('#cfe5f8') + o + '/><circle cx="41" cy="10.4" r="2.4" ' + f('#9fd0f5') + o + '/></svg>';
      case 'gloves': return '<svg viewBox="0 0 48 48"><path d="M15 42 V22 a3 3 0 0 1 6 0 v-8 a3 3 0 0 1 6 0 v6 a3 3 0 0 1 6 0 v12 a8 8 0 0 1 -8 10 z" ' + f('#ffffff') + o + '/><path d="M15 30 h18" stroke="#bcd4e6" stroke-width="2"/><path d="M21 22 v-8 M27 20 v-6" fill="none" ' + o + '/></svg>';
      case 'saline': return '<svg viewBox="0 0 48 48"><rect x="13" y="12" width="22" height="29" rx="5" ' + f('#e3f0fb') + o + '/><rect x="19" y="6" width="10" height="7" rx="2" ' + f('#c9d6e2') + o + '/><path d="M18 27 h12 M24 21 v12" stroke="#5ea8e8" stroke-width="2.6" stroke-linecap="round"/><path d="M14 33 h20" stroke="#9fd0f5" stroke-width="2"/></svg>';
      case 'cup': return '<svg viewBox="0 0 48 48"><path d="M13 16 h22 l-3 22 a4 4 0 0 1 -4 3 h-8 a4 4 0 0 1 -4 -3 z" ' + f('#eaf6ff') + o + '/><path d="M15 25 h18" stroke="#9fd0f5" stroke-width="2.4"/><path d="M11 16 h26" ' + o + '/></svg>';
      case 'ambu': return '<svg viewBox="0 0 48 48"><ellipse cx="24" cy="22" rx="12" ry="14" ' + f('#cfe5f8') + o + '/><path d="M24 36 v5" fill="none" ' + o + '/><rect x="19" y="39" width="10" height="5" rx="2" ' + f('#ffffff') + o + '/><path d="M16 18 C20 15 28 15 32 18" fill="none" stroke="#7fa3c2" stroke-width="2"/><circle cx="35" cy="24" r="3" ' + f('#9fd0f5') + o + '/></svg>';
      case 'steth': return '<svg viewBox="0 0 48 48"><path d="M13 7 v12 a9 9 0 0 0 18 0 v-12" fill="none" ' + o + '/><path d="M22 28 v3 a9 9 0 0 0 18 0 v-4" fill="none" ' + o + '/><circle cx="40" cy="23" r="4.2" ' + f('#cfe5f8') + o + '/></svg>';
      case 'ppe': return '<svg viewBox="0 0 48 48"><path d="M10 22 a14 14 0 0 1 28 0 v8 a5 5 0 0 1 -5 5 h-18 a5 5 0 0 1 -5 -5 z" ' + f('#ffffff') + o + '/><rect x="14" y="21" width="9" height="6" rx="2.4" ' + f('#9fd0f5') + o + '/><rect x="25" y="21" width="9" height="6" rx="2.4" ' + f('#9fd0f5') + o + '/><path d="M10 31 c-4 0 -6 2 -6 5 M38 31 c4 0 6 2 6 5" fill="none" ' + o + '/></svg>';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="17" y="18" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="23" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 18 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'wastebin': return '<svg viewBox="0 0 48 48"><path d="M13 16 h22 l-2 24 a4 4 0 0 1 -4 3 h-10 a4 4 0 0 1 -4 -3 z" ' + f('#ffe9ec') + o + '/><path d="M10 16 h28 M19 13 v-4 h10 v4" fill="none" ' + o + '/><path d="M20 22 v14 M28 22 v14" stroke="#d8435f" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'tap': return '<svg viewBox="0 0 48 48"><path d="M8 17 h22 a5 5 0 0 1 0 10 h-4" fill="none" ' + o + '/><path d="M26 27 v6" fill="none" ' + o + '/><rect x="16" y="33" width="20" height="9" rx="3" ' + f('#dcefff') + o + '/><path d="M28 9 v3 M22 11 l2 2 M34 11 l-2 2" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'reusecath': return '<svg viewBox="0 0 48 48"><path d="M6 34 C16 34 20 24 28 18 C33 14 38 12 42 11" fill="none" ' + o + '/><path d="M10 10 L38 38 M38 10 L10 38" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'vaseline': return '<svg viewBox="0 0 48 48"><rect x="12" y="18" width="24" height="21" rx="6" ' + f('#fff3c4') + o + '/><rect x="17" y="11" width="14" height="8" rx="2.6" ' + f('#d9b25a') + o + '/><path d="M17 29 h14 M17 33 h10" stroke="#c9811f" stroke-width="2.2" stroke-linecap="round"/><path d="M9 9 l6 6 M39 9 l-6 6" stroke="#d8435f" stroke-width="2.6" stroke-linecap="round"/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    var n = String(name || '');
    if (/수돗물/.test(n)) return 'tap';
    if (/재사용|오염/.test(n)) return 'reusecath';
    if (/바셀린/.test(n)) return 'vaseline';
    if (/흡인기|압력계/.test(n)) return 'suctionunit';
    if (/카테터/.test(n)) return 'catheter';
    if (/장갑/.test(n)) return 'gloves';
    if (/생리식염수/.test(n)) return 'saline';
    if (/용기|컵/.test(n)) return 'cup';
    if (/산소|Ambu/.test(n)) return 'ambu';
    if (/청진기|SpO₂/.test(n)) return 'steth';
    if (/마스크|보안경|가운/.test(n)) return 'ppe';
    if (/손소독/.test(n)) return 'gelbottle';
    if (/폐기물/.test(n)) return 'wastebin';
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
    var p = { name: '정OO', sex: '남', age: 45, regNo: '20261224', birth: '1981-05-14', room: '중환자실 3호', dx: '기관삽관·분비물', cc: '목에 가래가 계속 끼는 것 같아요… 숨 쉬기가 답답해요.' };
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
    if (!p.birth) p.birth = (2026 - p.age) + '-05-14';
    return p;
  }
  function flowText(v) { v = Number(v) || 0; return (Math.abs(v - Math.round(v)) < 1e-9) ? String(Math.round(v)) : String(v); }
  function rxSummary() {
    var t = S; if (!t) return '';
    var ord = ''; try { ord = String((t.emr && t.emr.order) || '').trim(); } catch (e) {}
    if (!ord) ord = 'Endotracheal suction PRN · 흡인압 ' + t.pressTarget + ' mmHg · 100% O₂ 후 10~15초 이내';
    return ord;
  }
  function secText(v) { v = Math.max(0, Number(v) || 0); return (Math.floor(v * 10) / 10).toFixed(1); }
  function buildItems() {
    var list = [];
    PREP_REQ.forEach(function (n) { list.push({ i: list.length, name: n, ok: true, icon: kindOf(n), grp: 'req', err: '' }); });
    PREP_TRAPS.forEach(function (x) { list.push({ i: list.length, name: x[0], ok: false, icon: kindOf(x[0]), grp: 'trap', err: x[1] }); });
    return list;
  }
  function nine(x) { return [x, x, x, x, x, x, x, x, x]; }
  function newHyg() { return { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] }; }
  function newCheck() { return { ask: '', askOk: false, wri: { name: false, reg: false }, explain: false, rxcheck: false, breath: false, spo2chk: false, vschk: false }; }
  function newPosition() { return { pos: '', posOk: false, ppe: { mask: false, goggles: false, gown: false }, rows: { check: false }, pval: 40, ptouched: false }; }
  function newPreoxy() { return { mode: '', modeOk: false, rows: { apply: false, spo2: false, prep: false } }; }
  function newGlove() { return { mode: '', modeOk: false, rows: { glove: false, connect: false, saline: false, length: false } }; }
  function newInsert() { return { mode: '', modeOk: false, rows: { measure: false, advance: false, retreat: false, smooth: false } }; }
  function newSuct() { return { running: false, started: false, elapsed: 0, t0: 0, rot: '', rotOk: false, secretion: false, over: false, done: false }; }
  function newReoxy() { return { meas: { spo2: false, hr: false, breath: false, secretion: false, pattern: false }, act: {}, trap: false }; }
  function newFlush() { return { mode: '', modeOk: false, rows: { flush: false, obs: false, rest: false, limit: false } }; }
  function newFinish() { return { rows: { disconnect: false, glove: false, waste: false, assess: false, position: false, tidy: false }, trap: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }
  function recordChecks() {
    var pv = flowText(S.pressTarget);
    return [
      '손위생(6단계) 후 개방형 질문과 입원팔찌↔처방 대조로 대상자를 확인하고 목적·절차를 설명한 뒤 흡인 처방·호흡음·SpO₂·활력징후를 사정했다',
      '반좌위(또는 무의식 대상자는 측위)로 체위를 돕고 마스크·보안경·가운을 착용한 뒤 흡인압을 ' + pv + ' mmHg(' + S.pressLo + '~' + S.pressHi + ')로 설정하고 끝단을 막아 음압을 확인했다',
      '흡인 전 100% 산소로 과산소화(Hyperoxygenation)를 시행하고 SpO₂ 상승을 확인했다',
      '멸균 장갑을 착용해 우세손 멸균을 유지하고 비우세손으로 카테터·흡인관을 연결한 뒤 멸균 생리식염수 통과로 개통성을 확인했다',
      '음압 없이 저항이 느껴질 때까지 부드럽게 삽입하고 1~2cm 후퇴시켰다',
      '음압을 적용하고 카테터를 회전시키며 10~15초 이내로 제거했다 (' + secText(S.suct.elapsed) + '초)',
      '재산소화 후 SpO₂·HR·호흡음·분비물 양·색·양상을 확인하고 이상 반응 시 즉시 중단·100% 산소·담당 의료진에게 보고했다',
      '멸균 생리식염수로 카테터를 세척하고 분비물 양상을 관찰했으며 30~60초 휴식·100% 산소 후 3~4회 이내로 재흡인했다',
      '카테터·흡인관을 분리하고 장갑을 말아 벗겨 의료폐기물통에 분리배출한 뒤 호흡음·SpO₂ 최종 확인·호출벨·마무리 손위생을 시행했다'
    ];
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '정OO(남/45) 기관삽관. 분비물이 많고 SpO₂가 88%로 떨어져 기관 내 흡인을 시행하세요.';
    var pt = parsePatient(rxText, boot);
    var caseId = '';
    try { caseId = String((boot && boot.osceCase && boot.osceCase.id) || '').split('|')[0]; } catch (e) {}
    var emr = (boot && boot.osceCase && boot.osceCase.emr) || null;
    var cs = CASE_MAP[caseId] || null;
    var v = (boot && boot.vitals) || null;
    var spo2i = v && Number(v.spo2) ? Math.round(Number(v.spo2)) : 88;
    var hri = v && Number(v.hr) ? Math.round(Number(v.hr)) : 112;
    var rri = v && Number(v.rr) ? Math.round(Number(v.rr)) : 28;
    var sysi = v && Number(v.sys) ? Math.round(Number(v.sys)) : 138;
    var diai = v && Number(v.dia) ? Math.round(Number(v.dia)) : 82;
    var age = Number(pt.age) || 45;
    var pGroup, pLo, pHi, pTarget, cathFr;
    if (age < 1) { pGroup = '영아'; pLo = 60; pHi = 80; pTarget = 70; cathFr = '6~8 Fr'; }
    else if (age < 18) { pGroup = '소아'; pLo = 80; pHi = 110; pTarget = 95; cathFr = '8~10 Fr'; }
    else { pGroup = '성인'; pLo = 110; pHi = 150; pTarget = 120; cathFr = '12~14 Fr'; }
    var branch = cs ? cs.branch : 'normal';
    var spo2Post, hrPost, rrPost;
    if (branch === 'normal') { spo2Post = Math.min(98, spo2i + 7); hrPost = Math.max(60, hri - 6); rrPost = Math.max(16, rri - 4); }
    else if (branch === 'brady') { spo2Post = 82; hrPost = 44; rrPost = rri + 2; }
    else if (branch === 'desat') { spo2Post = 84; hrPost = hri + 8; rrPost = rri + 4; }
    else if (branch === 'bleed') { spo2Post = Math.min(94, spo2i + 2); hrPost = hri + 8; rrPost = rri + 2; }
    else { spo2Post = 86; hrPost = hri + 8; rrPost = rri + 2; }
    var st = {
      id: 18, name: '18 기관 내 흡인(Endotracheal suction)', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 600, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }), stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; }),
      patient: pt, rxText: rxText, emr: emr, caseId: caseId, caseNote: cs ? cs.note : '',
      branch: branch, spo2Init: spo2i, hrInit: hri, rrInit: rri, sysInit: sysi, diaInit: diai,
      spo2Post: spo2Post, hrPost: hrPost, rrPost: rrPost,
      pressGroup: pGroup, pressLo: pLo, pressHi: pHi, pressTarget: pTarget, cathFr: cathFr,
      items: buildItems(), prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false,
      hygList: { main: newHyg(), fin: newHyg() },
      check: newCheck(), position: newPosition(), preoxy: newPreoxy(), glove: newGlove(), insert: newInsert(), suct: newSuct(), reoxy: newReoxy(), flush: newFlush(), finish: newFinish(), record: newRecord(),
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
    var d = document.createElement('div'); d.className = 'ets-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.ets-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }
  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (assets/ets/*.webp + assets/iv/cart_scene.webp)
     ═══════════════════════════════════════════════════════════════ */
  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (assets/ets/*.webp + assets/iv/cart_scene.webp)
     ═══════════════════════════════════════════════════════════════ */
  function etsimg(href, x, y, w, h, fit) {
    return '<image href="assets/ets/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"' + (fit ? ' preserveAspectRatio="xMidYMid meet"' : ' preserveAspectRatio="none"') + '/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function etsSceneImg(file) {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + etsimg(file, 0, 0, 990, 605);
  }
  function svgDefs() {
    return '<defs>' +
      '<linearGradient id="o2CardG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e3f0fb"/><stop offset="1" stop-color="#cfe5f8"/></linearGradient>' +
      '</defs>';
  }
  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }
  function suppliesScene() { return etsSceneImg('ets_supplies.webp'); }
  function pressureScene() { return etsSceneImg('ets_pressure_gauge.webp'); }
  function insertScene() { return etsSceneImg('ets_insert_rotate.webp'); }
  function postScene() { return etsSceneImg('ets_preoxy_post.webp'); }

  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    var HOME_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg>';
    var CHART_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg>';
    return '<div class="ets-root" id="ets-root">' +
      '<header class="ets-top">' +
        '<button type="button" class="ets-home" data-act="ets-home" aria-label="술기 목록으로">' + HOME_IC + '</button>' +
        '<div class="ets-ttl"><small>핵심기본간호술 4.1판 · 평가항목 18</small><b>기관 내 흡인 · 성인 110~150mmHg · 10~15초 이내 · 회전하며 제거</b></div>' +
        '<div class="ets-hudsp"></div>' +
        '<div class="ets-hudright">' +
          '<button type="button" class="ets-pill" id="ets-hyg-soap" data-act="ets-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="ets-pill" id="ets-hyg-gel" data-act="ets-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="ets-clock">⏱ <span id="ets-elapsed">00:00</span><em>/ 10:00</em></div>' +
          '<div class="ets-score" id="ets-score">100<small>점</small><em id="ets-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="ets-chartbtn" data-act="ets-emr" aria-label="EMR 전자 의무기록 열기">' + CHART_IC + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="ets-stepbar"><b id="ets-steplabel">1/11 물품 준비</b><button type="button" class="ets-rxchip" id="ets-rxchip" aria-label="현재 처방"></button><div class="ets-prog" id="ets-prog"></div></div>' +
      '<div class="ets-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="ets-inst-tx"></p><div class="ets-ctawrap" id="ets-cta"></div></div>' +
      '<div class="ets-body">' +
        '<main class="ets-stage" id="ets-stage">' +
          '<div class="ets-frame" id="ets-frame">' +
            '<svg class="ets-svg" id="ets-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="ets-ov" id="ets-ov"></div>' +
          '</div>' +
          '<div class="ets-toasts" id="ets-toasts"></div>' +
        '</main>' +
        '<aside class="ets-tray" id="ets-tray">' +
          '<div class="ets-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="ets-traytitle">필요한 물품</span></b><small id="ets-traysub">눌러서 선택하세요 (함정 주의)</small></div>' +
          '<div class="ets-tray-list" id="ets-tray-list"></div>' +
          '<div class="ets-tray-ind" id="ets-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="ets-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--ets-vh', h + 'px');
      M.root.style.setProperty('--ets-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#ets-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#ets-elapsed'), score: host.querySelector('#ets-score'), delta: host.querySelector('#ets-delta'),
      hygSoap: host.querySelector('#ets-hyg-soap'), hygGel: host.querySelector('#ets-hyg-gel'),
      steplabel: host.querySelector('#ets-steplabel'), prog: host.querySelector('#ets-prog'), instTx: host.querySelector('#ets-inst-tx'),
      stage: host.querySelector('#ets-stage'), frame: host.querySelector('#ets-frame'), svg: host.querySelector('#ets-svg'), ov: host.querySelector('#ets-ov'),
      cta: host.querySelector('#ets-cta'), toasts: host.querySelector('#ets-toasts'), tray: host.querySelector('#ets-tray'), trayList: host.querySelector('#ets-tray-list'),
      trayInd: host.querySelector('#ets-tray-ind'), trayTitle: host.querySelector('#ets-traytitle'), traySub: host.querySelector('#ets-traysub'), fx: host.querySelector('#ets-fx'),
      rxchip: host.querySelector('#ets-rxchip')
    };
    if (isFloatingBarEnv()) M.root.classList.add('ets-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '18ets|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__ETSSIM_SESSION && window.__ETSSIM_SESSION.key === sessionKey && window.__ETSSIM_SESSION.S && !window.__ETSSIM_SESSION.S.done) {
      S = window.__ETSSIM_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(18);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__ETSSIM_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    try { ['ets_supplies.webp', 'ets_pressure_gauge.webp', 'ets_insert_rotate.webp', 'ets_preoxy_post.webp'].forEach(function (f) { var im = new Image(); im.src = 'assets/ets/' + f; }); } catch (ePre) {}
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-etssim', '1');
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
    document.documentElement.removeAttribute('data-etssim');
    M = null;
    if (!keepSession) { window.__ETSSIM_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ etssimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__ETSSIM_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-etssim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('ets-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    M.root.style.setProperty('--ets-fw', w + 'px');
    M.root.style.setProperty('--ets-fl', fl + 'px');
    M.root.style.setProperty('--ets-ft', ft + 'px');
    M.root.style.setProperty('--ets-fh', h + 'px');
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
    sc.className = 'ets-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="ets-delta"></em>';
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
    var rc = M.refs.rxchip || document.getElementById('ets-rxchip');
    if (rc && S) {
      rc.innerHTML = '처방 · <i class="tp tp-tab">ET</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
      rc.setAttribute('data-mode', 'ets');
    }
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') {
      var okN = S.items.filter(function (x) { return x.ok; }).length;
      return '처방(' + rxSummary() + ')을 확인하세요 — 필요 물품 ' + okN + '개를 눌러 카트에 담으세요. 수돗물·재사용 카테터·지용성 바셀린은 함정 −2!';
    }
    if (step === 'check') {
      var c = S.check;
      if (S.hygList.main.count < 1) return '먼저 손위생을 수행하세요 — 상단 [손소독제] 또는 [물과 비누]를 누르세요(파란 원 6단계).';
      if (!c.askOk) return '대상자 확인 — 이름을 개방형으로 질문하세요(폐쇄형 질문 "OO님 맞으시죠?"는 −2!).';
      if (!(c.wri.name && c.wri.reg)) return '입원팔찌와 처방(EMR)을 대조하세요 — 성명·등록번호 ' + ((c.wri.name ? 1 : 0) + (c.wri.reg ? 1 : 0)) + '/2.';
      if (!c.explain) return '대상자에게 기관 내 흡인의 목적·절차를 설명하세요.';
      if (!c.rxcheck) return '흡인 처방(Endotracheal suction·적응증)을 확인하세요 — ' + rxSummary();
      if (!c.breath) return '호흡음을 청진하고 호흡양상·SpO₂ 저하를 사정하세요(거친·그르렁 호흡음).';
      if (!c.spo2chk) return 'SpO₂를 측정해 기준값으로 확인하세요 — SpO₂ ' + S.spo2Init + '% · HR ' + S.hrInit + '회/분 · RR ' + S.rrInit + '회/분.';
      if (!c.vschk) return '활력징후(HR·RR·BP)와 기관내관 위치·커프·고정을 확인하세요.';
      return '손위생·대상자 확인·처방 확인·사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'position') {
      var p = S.position;
      if (!p.posOk) return '체위를 고르세요 — 의식 있는 대상자는 반좌위(상체 30~45°), 무의식 대상자는 측위(얼굴 마주보게)입니다. 평평한 앙와위 −2!';
      var missPpe = PPE_ROWS.filter(function (r) { return !p.ppe[r[0]]; });
      if (missPpe.length) return '보호구 ' + (3 - missPpe.length) + '/3 — ' + missPpe[0][1].replace(/^[①②③]\s*/, '') + '.';
      if (!p.ptouched) return '흡인압을 설정하세요 — ' + S.pressGroup + ' ' + S.pressLo + '~' + S.pressHi + ' mmHg (처방 ' + S.pressTarget + ' mmHg). 과도한 고압(범위 초과·≥160)은 점막 손상 −2!';
      if (p.pval > S.pressHi || p.pval < S.pressLo) return '흡인압 ' + flowText(p.pval) + ' mmHg — ' + S.pressGroup + ' 기준 ' + S.pressLo + '~' + S.pressHi + ' mmHg 범위로 맞추세요 (처방 ' + S.pressTarget + ').';
      if (!p.rows.check) return '흡인 튜브 끝단을 막아 음압계 바늘이 처방 범위로 올라오는지 확인하세요.';
      return '체위·보호구·흡인압 설정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'preoxy') {
      var px = S.preoxy;
      if (!px.modeOk) return px.mode ? '과산소화는 100% 산소로 시행합니다 — 실내 공기·생략은 함정 −2! 다시 선택하세요.' : '흡인 전 과산소화(Hyperoxygenation)를 고르세요 — 100% 산소(Ambu bag·마스크)로 30~60초 공급합니다.';
      var missPx = PREOXY_ROWS.filter(function (r) { return !px.rows[r[0]]; });
      if (missPx.length) return '과산소화 ' + (3 - missPx.length) + '/3 — ' + missPx[0][1].replace(/^[①②③]\s*/, '');
      return '과산소화 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'glove') {
      var gl = S.glove;
      if (!gl.modeOk) return gl.mode ? '우세손 멸균을 유지해야 합니다 — 우세손 오염은 −2! 다시 선택하세요.' : '무균술을 고르세요 — 우세손(카테터 잡는 손)은 멸균 유지, 비우세손으로 연결부·흡인 튜브를 조작합니다.';
      var missGl = GLOVE_ROWS.filter(function (r) { return !gl.rows[r[0]]; });
      if (missGl.length) return '멸균 장갑·카테터 연결 ' + (4 - missGl.length) + '/4 — ' + missGl[0][1].replace(/^[①②③④]\s*/, '');
      return '멸균 장갑·카테터 연결 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'insert') {
      var ins = S.insert;
      if (!ins.modeOk) return ins.mode ? '삽입 중에는 음압을 걸지 않습니다 — 점막 손상·저산소 −2! 다시 선택하세요.' : '삽입 방법을 고르세요 — 엄지손가락을 떼고 음압 없이 부드럽게 삽입합니다.';
      var missIn = INSERT_ROWS.filter(function (r) { return !ins.rows[r[0]]; });
      if (missIn.length) return '카테터 삽입 ' + (4 - missIn.length) + '/4 — ' + missIn[0][1].replace(/^[①②③④]\s*/, '');
      return '카테터 삽입 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'suction') {
      var su = S.suct;
      if (!su.rotOk) return '흡인 방법을 고르세요 — 엄지·검지로 카테터를 회전시키며 부드럽게 제거합니다(고정·왕복 −2).';
      if (!su.started) return '오른쪽 타이머의 [흡인 시작]을 누르고 10~15초 이내에 [제거 완료]를 누르세요 — 15초 초과 −2!';
      if (su.running) return '흡인 중… 15초를 넘기지 마세요 — 음압 적용·회전하며 제거!';
      if (su.elapsed < 1) return '흡인 시간이 너무 짧습니다 — 다시 [흡인 시작] 후 회전하며 분비물을 제거하세요.';
      if (!su.secretion) return '분비물의 양·색·양상을 관찰·확인하세요.';
      return '흡인 시행 완료 (' + secText(su.elapsed) + '초) — [확인 완료 →]를 누르세요.';
    }
    if (step === 'reoxy') {
      var rx = S.reoxy, measN = REOXY_MEAS.filter(function (r) { return rx.meas[r[0]]; }).length;
      if (measN < 5) { var mm = REOXY_MEAS.filter(function (r) { return !rx.meas[r[0]]; })[0]; return '재산소화·모니터링 ' + measN + '/5 — ' + mm[1].replace(/^[①②③④⑤]\s*/, ''); }
      if (S.branch !== 'normal') {
        var acts = BRANCH_ACT[S.branch], missAc = acts.filter(function (r) { return !rx.act[r[0]]; });
        if (missAc.length) return '⚠ ' + BRANCH_LABEL[S.branch] + ' — 대응 ' + (acts.length - missAc.length) + '/' + acts.length + ': ' + missAc[0][1] + ' (보고 누락 −2!)';
      }
      return '재산소화·모니터링 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'flush') {
      var fl = S.flush;
      if (!fl.modeOk) return fl.mode ? '재흡인 전에는 30~60초 휴식과 100% 산소가 필요합니다 — 연속 무휴식 흡인 −2! 다시 선택하세요.' : '재흡인 전 처치를 고르세요 — 세척 후 30~60초 휴식·100% 산소 공급 후 재흡인합니다.';
      var missFl = FLUSH_ROWS.filter(function (r) { return !fl.rows[r[0]]; });
      if (missFl.length) return '카테터 세척·휴식 ' + (4 - missFl.length) + '/4 — ' + missFl[0][1].replace(/^[①②③④]\s*/, '');
      return '카테터 세척·휴식 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'finish') {
      var fi = S.finish, missFi = FIN_ROWS.filter(function (r) { return !fi.rows[r[0]]; });
      if (missFi.length) return '마무리 ' + (6 - missFi.length) + '/6 — ' + missFi[0][1].replace(/^[①②③④⑤⑥]\s*/, '');
      if (S.hygList.fin.count < 1) return '마무리 손위생을 수행하세요 — [마무리 손위생 →] (손소독제 6단계).';
      return '마무리 완료 — [간호 완료 →]를 누르세요.';
    }
    if (step === 'recordstep') return '간호기록지에 주호소(c.c)·흡인 압력·카테터 Fr·횟수/시간·분비물 양/색/점도·전/후 SpO₂ & 호흡음·대상자 반응을 기록하세요.';
    return '';
  }
  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="ets-cd-in"><span class="ets-cd-ring"><i id="ets-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="ets-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="ets-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('ets-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('ets-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }
  function instRefresh() { if (M && S && !S.complete) M.refs.instTx.textContent = curInstruction(); }

  /* ═══════════════════════════════════════════════════════════════
     단계별 카드 · 오버레이
     ═══════════════════════════════════════════════════════════════ */
  function lrow(act, k, on, text) {
    return '<button type="button" class="ets-lrow' + (on ? ' on' : '') + '" data-act="' + act + '" data-k="' + k + '"><span>' + (on ? '✓ ' : '') + esc(text) + '</span></button>';
  }
  function optbtn(act, k, cls, b, small) {
    return '<button type="button" class="ets-optbtn' + (cls || '') + '" data-act="' + act + '" data-k="' + k + '"><b>' + b + '</b><small>' + small + '</small></button>';
  }
  function rxCardHTML() {
    var p = S.patient;
    return '<div class="ets-card ets-rxcard" id="ets-rxcard">' +
      '<div class="t">📋 처방 · <span class="ets-rxtp">ET</span></div>' +
      '<div class="rxline">' + esc(rxSummary()) + '</div>' +
      '<div class="rxsub">' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ') · ' + esc(p.room) + ' · ' + esc(p.dx) + '</div>' +
      '</div>';
  }
  function checkCardHTML() {
    var c = S.check, p = S.patient;
    return rxCardHTML() +
      '<div class="ets-card ets-stepcard ets-linecard" id="ets-ckcard"><div class="t">🧼 손위생 · 대상자 확인 · 처방 확인 · 호흡음·SpO₂ 사정</div>' +
      '<div class="ets-vitsub">손위생(6단계) 후 <b>개방형 질문</b>과 <b>입원팔찌↔처방 대조</b>로 대상자를 확인합니다. 폐쇄형 질문 −2!</div>' +
      '<div class="ets-vitsub" style="margin-top:3px;">① 대상자 확인 질문 — ' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ', ' + esc(p.room) + ')</div>' +
      '<div class="ets-optrow ets-row2">' +
        optbtn('ets-ask', 'open', c.ask === 'open' ? (c.askOk ? ' on' : ' bad') : '', '“성함을 말씀해 주세요”', '개방형 질문 — 정답') +
        optbtn('ets-ask', 'closed', c.ask === 'closed' ? ' bad' : '', '“' + esc(p.name) + '님 맞으시죠?”', '폐쇄형 질문 — 함정 −2') +
      '</div>' +
      '<div class="ets-vitsub" style="margin-top:4px;">② 입원팔찌 ↔ 처방(EMR) 대조 — 누르면 대조합니다</div>' +
      lrow('ets-wri', 'name', c.wri.name, '성명 대조 — ' + p.name) +
      lrow('ets-wri', 'reg', c.wri.reg, '등록번호 대조 — ' + p.regNo) +
      CHECK_ROWS.map(function (r) { return lrow('ets-check-row', r[0], c[r[0]], r[1]); }).join('') +
      '<div class="ets-tuberes"><span>사정</span><b>SpO₂ ' + S.spo2Init + '% · HR ' + S.hrInit + '회/분 · RR ' + S.rrInit + '회/분 · ' + S.pressGroup + ' 흡인압 ' + S.pressLo + '~' + S.pressHi + ' mmHg</b></div>' +
      '<div class="ets-note">손위생(6단계) → 개방형 질문 → 입원팔찌↔처방 대조 → 목적·절차 설명 → 처방 확인 → 호흡음·SpO₂·활력징후·기관내관 확인 — 누락·폐쇄형 질문 −2!</div></div>';
  }
  function pressPanelHTML() {
    var p = S.position, val = p.pval, tgt = S.pressTarget, lo = S.pressLo, hi = S.pressHi;
    var MINP = 40, MAXP = 220;
    var pct = function (v) { return clamp((v - MINP) / (MAXP - MINP), 0, 1) * 100; };
    var tickH = '';
    [60, 80, 100, 120, 140, 160, 200].forEach(function (n) {
      var hit = (n >= lo && n <= hi) ? ' hit' : '';
      tickH += '<span class="' + hit.trim() + '" style="bottom:' + pct(n) + '%;">' + n + '</span>';
    });
    return '<div class="ets-presspanel" id="ets-presspanel">' +
      '<div class="hd">🩺 흡인압 게이지 · ' + S.pressGroup + ' ' + lo + '~' + hi + ' mmHg</div>' +
      '<div class="ets-pressread"><b><span id="ets-press-val">' + flowText(val) + '</span><small>mmHg</small></b><em>처방 ' + tgt + '</em></div>' +
      '<div class="ets-gaugewrap"><div class="ets-gauge ets-pressgauge"><i class="ets-tmark" style="bottom:' + pct(tgt) + '%;"></i><i class="ets-ball" id="ets-press-ball" style="bottom:' + pct(val) + '%;"></i></div>' +
      '<div class="ets-gaugeticks">' + tickH + '</div></div>' +
      '<input type="range" id="ets-press-range" class="ets-pressslider" min="' + MINP + '" max="' + MAXP + '" step="5" value="' + val + '" aria-label="흡인압 mmHg">' +
      '<div class="ets-presssteprow"><button type="button" data-act="ets-press-step" data-d="-5">−5</button><button type="button" data-act="ets-press-step" data-d="5">+5</button></div>' +
      '<div class="ets-presshint">' + S.pressGroup + ' ' + lo + '~' + hi + ' mmHg (성인 110~150 · 소아 80~110 · 영아 60~80) · 초과 고압은 점막 손상 −2!</div>' +
      '</div>';
  }
  function updatePressUI() {
    if (!M || !S) return;
    var p = S.position, val = p.pval, MINP = 40, MAXP = 220;
    var pct = clamp((val - MINP) / (MAXP - MINP), 0, 1) * 100;
    var vEl = document.getElementById('ets-press-val'); if (vEl) vEl.textContent = flowText(val);
    var bEl = document.getElementById('ets-press-ball'); if (bEl) bEl.style.bottom = pct + '%';
    var rEl = document.getElementById('ets-press-range'); if (rEl && Number(rEl.value) !== val) rEl.value = String(val);
  }
  function setPressVal(v) {
    if (!S) return;
    var p = S.position;
    v = Math.round(clamp(Number(v) || 0, 40, 220) / 5) * 5;
    p.ptouched = true; p.pval = v;
    if (v > S.pressHi) addErr('press-high', '과도한 고압 — ' + S.pressGroup + ' 흡인압은 ' + S.pressLo + '~' + S.pressHi + ' mmHg입니다. 고압 흡인은 기관 점막 손상·출혈·저산소를 일으킵니다 (−2)', 'press-high', 2);
    updatePressUI(); instRefresh(); paintCta();
  }
  function positionCardHTML() {
    var p = S.position;
    return '<div class="ets-card ets-stepcard ets-linecard" id="ets-poscard"><div class="t">🛏 체위 · 보호구 · 흡인압 설정</div>' +
      '<div class="ets-vitsub">① 체위 — <b>반좌위</b>(의식 있는 대상자) 또는 <b>측위</b>(무의식 대상자, 얼굴 마주보게). 평평한 앙와위 −2!</div>' +
      '<div class="ets-optrow ets-row3">' +
      POS_OPTS.map(function (o) {
        var cls = p.pos === o[0] ? (o[0] === 'supine' ? ' bad' : ' on') : '';
        return optbtn('ets-pos-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>' +
      '<div class="ets-vitsub" style="margin-top:4px;">② 개인보호구(마스크·보안경·가운) 착용</div>' +
      PPE_ROWS.map(function (r) { return lrow('ets-ppe-row', r[0], p.ppe[r[0]], r[1]); }).join('') +
      '<div class="ets-vitsub" style="margin-top:4px;">③ 흡인압 설정 — 오른쪽 게이지에서 ' + S.pressGroup + ' 기준 ' + S.pressLo + '~' + S.pressHi + ' mmHg(처방 ' + S.pressTarget + ')로 맞추고</div>' +
      lrow('ets-press-check', 'check', p.rows.check, '흡인병·압력계·흡인 튜브 연결 후 끝단을 막아 음압 작동을 확인한다') +
      '<div class="ets-note">평평한 앙와위 −2 · 보호구 누락 −2 · 과도한 고압(범위 초과·≥160 mmHg) −2 · 끝단을 막아 바늘 상승(음압) 확인!</div></div>';
  }
  function preoxyCardHTML() {
    var px = S.preoxy;
    return '<div class="ets-card ets-stepcard ets-linecard" id="ets-pxcard"><div class="t">🫁 과산소화 (Hyperoxygenation) — 흡인 전 100% 산소</div>' +
      '<div class="ets-vitsub">흡인동안 저산소증을 예방하기 위해 <b>흡인 전 100% 산소</b>로 과산소화합니다(Ambu bag 또는 산소 마스크로 30~60초).</div>' +
      '<div class="ets-optrow ets-row3">' +
      PREOXY_OPTS.map(function (o) {
        var cls = px.mode === o[0] ? (px.modeOk ? ' on' : ' bad') : '';
        return optbtn('ets-preoxy-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>' +
      PREOXY_ROWS.map(function (r) { return lrow('ets-preoxy-row', r[0], px.rows[r[0]], r[1]); }).join('') +
      '<div class="ets-note">과산소화 누락 시 저산소 위험 −2! · 실내 공기·생략은 함정! · SpO₂ 상승 확인 후 흡인 시작!</div></div>';
  }
  function gloveCardHTML() {
    var gl = S.glove;
    return '<div class="ets-card ets-stepcard ets-linecard" id="ets-glcard"><div class="t">🧤 멸균 장갑 착용 · 멸균 카테터 연결</div>' +
      '<div class="ets-vitsub">① 무균술 — 우세손(카테터 잡는 손)은 <b>멸균 유지</b>, 비우세손으로 연결부·흡인 튜브를 조작합니다.</div>' +
      '<div class="ets-optrow ets-row2">' +
      GLOVE_OPTS.map(function (o) {
        var cls = gl.mode === o[0] ? (gl.modeOk ? ' on' : ' bad') : '';
        return optbtn('ets-glove-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>' +
      '<div class="ets-vitsub" style="margin-top:4px;">② 준비 순서 — 직접 눌러 진행하세요</div>' +
      GLOVE_ROWS.map(function (r) { return lrow('ets-glove-row', r[0], gl.rows[r[0]], r[1]); }).join('') +
      '<div class="ets-note">우세손 오염 −2! · 멸균 생리식염수 통과로 개통성 확인·윤활! · 카테터 사이즈 ' + S.cathFr + ' 확인!</div></div>';
  }
  function insertCardHTML() {
    var ins = S.insert;
    return '<div class="ets-card ets-stepcard ets-linecard" id="ets-incard"><div class="t">↘ 카테터 삽입 — 음압 없이, 저항 시까지 → 1~2cm 후퇴</div>' +
      '<div class="ets-vitsub">① 삽입 방법 — 삽입할 때는 <b>엄지손가락을 떼고 음압 없이</b> 부드럽게 넣습니다.</div>' +
      '<div class="ets-optrow ets-row2">' +
      INSERT_OPTS.map(function (o) {
        var cls = ins.mode === o[0] ? (ins.modeOk ? ' on' : ' bad') : '';
        return optbtn('ets-insert-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>' +
      '<div class="ets-vitsub" style="margin-top:4px;">② 삽입 순서 — 직접 눌러 진행하세요</div>' +
      INSERT_ROWS.map(function (r) { return lrow('ets-insert-row', r[0], ins.rows[r[0]], r[1]); }).join('') +
      '<div class="ets-note">삽입 중 음압 적용 −2(점막 손상·저산소)! · 저항이 느껴지면 1~2cm 후퇴 후 제거 시작! · 무리한 힘 금지!</div></div>';
  }
  function suctionPanelHTML() {
    var su = S.suct, pct = clamp(su.elapsed / 15, 0, 1) * 100;
    return '<div class="ets-suctpanel" id="ets-suctpanel">' +
      '<div class="hd">⏱ 흡인 타이머 · 10~15초 이내</div>' +
      '<div class="ets-sucttime"><b id="ets-suct-val">' + secText(su.elapsed) + '</b><small>초 / 15초</small></div>' +
      '<div class="ets-suctbar"><i id="ets-suct-bar" style="width:' + pct + '%;"></i></div>' +
      '<button type="button" class="ets-suctbtn' + (su.running ? ' run' : (su.done ? ' done' : '')) + '" id="ets-suct-toggle" data-act="ets-suct-toggle">' + (su.running ? '■ 제거 완료 (흡인 중단)' : (su.done ? '↺ 다시 흡인' : '▶ 흡인 시작 (음압 적용)')) + '</button>' +
      '<div class="ets-sucthint">' + (su.over ? '⚠ 15초 초과! 저산소·미주신경 자극 위험 −2' : '엄지로 조절구를 막아 음압 적용 → 10~15초 이내 회전하며 제거') + '</div>' +
      '</div>';
  }
  function updateSuctUI() {
    if (!M || !S) return;
    var su = S.suct;
    var vEl = document.getElementById('ets-suct-val'); if (vEl) vEl.textContent = secText(su.elapsed);
    var bEl = document.getElementById('ets-suct-bar'); if (bEl) bEl.style.width = clamp(su.elapsed / 15, 0, 1) * 100 + '%';
  }
  function suctionCardHTML() {
    var su = S.suct;
    return '<div class="ets-card ets-stepcard ets-linecard" id="ets-sucard"><div class="t">⏱ 흡인 시행 — 음압 적용 + 회전하며 10~15초 이내 제거</div>' +
      '<div class="ets-vitsub">① 제거 방법 — 엄지·검지로 카테터를 <b>회전시키며</b> 부드럽게 뺍니다(고정·왕복 −2!).</div>' +
      '<div class="ets-optrow ets-row2">' +
      SUCT_ROT_OPTS.map(function (o) {
        var cls = su.rot === o[0] ? (su.rotOk ? ' on' : ' bad') : '';
        return optbtn('ets-suct-rot', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>' +
      '<div class="ets-vitsub" style="margin-top:4px;">② 오른쪽 타이머 — [흡인 시작](음압 적용) → 10~15초 이내 [제거 완료]. 15초를 넘기면 −2!</div>' +
      lrow('ets-suct-secretion', 'secretion', su.secretion, '분비물의 양·색·양상을 관찰한다') +
      '<div class="ets-tuberes"><span>경과</span><b id="ets-suct-state">' + (su.running ? '흡인 중 — 음압 적용됨' : (su.done ? secText(su.elapsed) + '초 만에 제거 완료' : '대기 — 아직 흡인 전')) + '</b></div>' +
      '<div class="ets-note">15초 초과 −2(저산소·미주신경 자극)! · 고정된 채 왕복/당기기 −2! · 회전시키며 부드럽게 제거하며 분비물 양·색·양상 관찰!</div></div>';
  }
  function toggleSuct() {
    var su = S.suct;
    if (su.running) {
      su.running = false;
      su.elapsed = Math.max(0, (Date.now() - su.t0) / 1000);
      if (su.over) su.elapsed = Math.max(su.elapsed, 15.1);
      if (su.elapsed < 1) { su.done = false; toast('너무 짧습니다 — 회전하며 분비물을 제거하세요', 'info'); }
      else { su.done = true; fx('ok'); toast('흡인 완료 — ' + secText(su.elapsed) + '초 · 회전하며 제거', su.over ? 'warn' : 'ok'); }
    } else {
      su.running = true; su.started = true; su.done = false; su.over = false; su.t0 = Date.now(); su.elapsed = 0;
      fx('tap'); toast('음압 적용 — 엄지로 조절구를 막고 회전하며 제거하세요', 'info');
    }
    paintOverlay(); instRefresh(); paintCta();
  }
  function updateSuctLive() {
    if (!S) return;
    var su = S.suct;
    if (!su.running) return;
    var el = (Date.now() - su.t0) / 1000;
    su.elapsed = el;
    if (el > 15 && !su.over) {
      su.over = true;
      su.running = false; su.done = true; su.elapsed = 15.1;
      addErr('suct-over', '흡인 시간 15초 초과 — 저산소증·미주신경 자극·점막 손상 위험! 10~15초 이내로 회전하며 제거합니다 (−2)', 'suct-over', 2);
      paintOverlay();
    }
    updateSuctUI();
  }
  function reoxyCardHTML() {
    var rx = S.reoxy;
    var measured = rx.meas.spo2 && rx.meas.hr;
    var warnB = S.branch !== 'normal';
    var h = '<div class="ets-card ets-stepcard ets-linecard" id="ets-rcard"><div class="t">🔄 재산소화 · 대상자 반응 모니터링</div>' +
      '<div class="ets-rechgrid">' +
        '<div class="ets-rechbox"><small>흡인 전</small><b>SpO₂ ' + S.spo2Init + '% · HR ' + S.hrInit + '회/분</b></div>' +
        '<div class="ets-rechbox after' + (measured ? (warnB ? ' warn' : '') : '') + '"><small>흡인 후</small><b>' + (rx.meas.spo2 ? 'SpO₂ ' + S.spo2Post + '%' : 'SpO₂ —') + ' · ' + (rx.meas.hr ? 'HR ' + S.hrPost + '회/분' : 'HR —') + '</b></div>' +
      '</div>' +
      '<div class="ets-vitsub" style="margin-top:4px;">① 재산소화·모니터링 5가지를 모두 확인하세요</div>' +
      REOXY_MEAS.map(function (r) { return lrow('ets-reoxy-meas', r[0], rx.meas[r[0]], r[1]); }).join('');
    if (measured) {
      if (warnB) {
        h += '<div class="ets-tuberes bad"><span>⚠ ' + esc(BRANCH_LABEL[S.branch]) + '</span><b>' + esc(BRANCH_TEXT[S.branch]) + '</b></div>' +
          BRANCH_ACT[S.branch].map(function (r) { return lrow('ets-reoxy-act', r[0], rx.act[r[0]], r[1]); }).join('') +
          '<button type="button" class="ets-dangerbtn ets-cardbtn" data-act="ets-reoxy-trap">이상 반응이 있지만 보고하지 않고 계속 흡인한다</button>';
      } else {
        h += '<div class="ets-tuberes ok"><span>정상 반응</span><b>SpO₂ ' + S.spo2Post + '%로 상승 · HR ' + S.hrPost + '회/분 · 호흡음 깨끗, 청색증 없음 — 처방 유지</b></div>' +
          '<button type="button" class="ets-dangerbtn ets-cardbtn" data-act="ets-reoxy-trap">SpO₂·호흡음을 확인하지 않고 흡인을 종료한다</button>';
      }
    }
    h += '<div class="ets-note">서맥·부정맥(미주신경), SpO₂ 급락, 혈성 분비물, 기관지경련 시 즉시 중단·100% 산소·의사 보고 −2!</div></div>';
    return h;
  }
  function flushCardHTML() {
    var fl = S.flush;
    return '<div class="ets-card ets-stepcard ets-linecard" id="ets-flcard"><div class="t">💧 카테터 세척 · 휴식(30~60초) 후 재흡인</div>' +
      '<div class="ets-vitsub">흡인한 카테터는 멸균 생리식염수에 통과시켜 세척하고 분비물 양상을 관찰합니다. 재흡인 전에는 <b>30~60초 휴식·100% 산소</b>!</div>' +
      '<div class="ets-optrow ets-row2">' +
      FLUSH_OPTS.map(function (o) {
        var cls = fl.mode === o[0] ? (fl.modeOk ? ' on' : ' bad') : '';
        return optbtn('ets-flush-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>' +
      FLUSH_ROWS.map(function (r) { return lrow('ets-flush-row', r[0], fl.rows[r[0]], r[1]); }).join('') +
      '<div class="ets-note">연속 무휴식 흡인 −2! · 20~30초 간격·3~4회 이내 최대 횟수 주의! · 분비물 양·색·점도 관찰!</div></div>';
  }
  function finishCardHTML() {
    var fi = S.finish;
    var h = '<div class="ets-card ets-stepcard ets-linecard" id="ets-fncard"><div class="t">🧺 분리 · 폐기물 분리배출 · 최종 확인 · 마무리 손위생</div>';
    FIN_ROWS.forEach(function (r) { h += lrow('ets-fin-row', r[0], fi.rows[r[0]], r[1]); });
    h += '<button type="button" class="ets-dangerbtn ets-cardbtn" data-act="ets-fin-trap">사용한 카테터·장갑을 일반 쓰레기통에 버린다</button>' +
      '<button type="button" class="ets-cta ets-cardbtn" data-act="ets-fin-hyg">' + (S.hygList.fin.count > 0 ? '마무리 손위생 완료 ✓' : '마무리 손위생 → (손소독제 6단계)') + '</button>' +
      '<div class="ets-note">오분리 −2! · 호흡음·SpO₂ 최종 확인·체위·호출벨·기관내관 확인·마무리 손위생 누락 −2!</div></div>';
    return h;
  }
  function recordStepCardHTML() {
    return '<div class="ets-card ets-stepcard ets-recstep" id="ets-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="ets-vitsub">주호소(c.c)·흡인 압력·카테터 Fr·횟수/시간·분비물 양/색/점도·전/후 SpO₂ &amp; 호흡음·대상자 반응을 기록하세요.</div>' +
      '<button type="button" class="ets-cta ets-cardbtn" data-act="ets-open-record">간호기록지 작성 →</button></div>';
  }
  function sceneForStep() {
    var id = curStep().id;
    if (id === 'prep') return cartScene();
    if (id === 'check' || id === 'glove' || id === 'recordstep') return suppliesScene();
    if (id === 'position') return pressureScene();
    if (id === 'preoxy' || id === 'reoxy' || id === 'finish') return postScene();
    if (id === 'insert' || id === 'suction' || id === 'flush') return insertScene();
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>';
  }
  function paintScene() {
    if (!M) return;
    M.refs.svg.innerHTML = svgDefs() + sceneForStep();
  }
  function elecSpotsHTML() { return ''; }
  function placedPadsHTML() { return ''; }
  function paintOverlay() {
    if (!M) return;
    var id = curStep().id, h = '';
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      h += '<div class="ets-card ets-rxcard" id="ets-rxcard">' +
        '<div class="t">📋 처방 · <span class="ets-rxtp">ET</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.dx) + '</div>' +
        '<div class="rxsub rxneed">벽면 흡인기·압력계·멸균 흡인 카테터·멸균 장갑·멸균 생리식염수·멸균 용기·산소·Ambu bag·청진기·SpO₂·마스크·보안경·가운·손소독제·의료폐기물통·간호기록지 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="ets-chip ets-countchip">🧺 담은 물품 <b id="ets-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[13];
        h += '<div class="ets-slot sm" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b></div>';
      });
    } else if (id === 'check') {
      h += checkCardHTML();
      h += '<div class="ets-chip ets-bpchip" style="left:auto;right:2%;top:2%;">' + (S.hygList.main.count > 0 ? '손위생 완료 ✓' : '손위생 필요 — 상단 버튼') + ' · ' + (S.check.askOk ? '개방형 ✓' : '대상자 확인 필요') + '</div>';
    } else if (id === 'position') {
      h += positionCardHTML();
      h += pressPanelHTML();
      var ppeN = PPE_ROWS.filter(function (r) { return S.position.ppe[r[0]]; }).length;
    } else if (id === 'preoxy') {
      h += preoxyCardHTML();
      h += '<div class="ets-chip ets-bpchip" style="left:auto;right:2%;top:2%;">' + (S.preoxy.modeOk ? '100% O₂ ✓' : '과산소화 선택') + ' · ' + PREOXY_ROWS.filter(function (r) { return S.preoxy.rows[r[0]]; }).length + '/3</div>';
    } else if (id === 'glove') {
      h += gloveCardHTML();
      h += '<div class="ets-chip ets-bpchip" style="left:auto;right:2%;top:2%;">' + (S.glove.modeOk ? '무균술 ✓' : '무균술 선택') + ' · ' + GLOVE_ROWS.filter(function (r) { return S.glove.rows[r[0]]; }).length + '/4</div>';
    } else if (id === 'insert') {
      h += insertCardHTML();
      h += '<div class="ets-chip ets-bpchip" style="left:auto;right:2%;top:2%;">' + (S.insert.modeOk ? '음압 없음 ✓' : '삽입 방법 선택') + ' · ' + INSERT_ROWS.filter(function (r) { return S.insert.rows[r[0]]; }).length + '/4</div>';
    } else if (id === 'suction') {
      h += suctionCardHTML();
      h += suctionPanelHTML();
    } else if (id === 'reoxy') {
      h += reoxyCardHTML();
      h += '<div class="ets-chip ets-bpchip" style="left:auto;right:2%;top:2%;">' + ((S.reoxy.meas.spo2 && S.reoxy.meas.hr) ? ('SpO₂ ' + S.spo2Post + '% · HR ' + S.hrPost) : '재산소화·모니터링') + ' · ' + REOXY_MEAS.filter(function (r) { return S.reoxy.meas[r[0]]; }).length + '/5</div>';
    } else if (id === 'flush') {
      h += flushCardHTML();
      h += '<div class="ets-chip ets-bpchip" style="left:auto;right:2%;top:2%;">' + (S.flush.modeOk ? '휴식·100% O₂ ✓' : '재흡인 전 처치') + ' · ' + FLUSH_ROWS.filter(function (r) { return S.flush.rows[r[0]]; }).length + '/4</div>';
    } else if (id === 'finish') {
      h += finishCardHTML();
      h += '<div class="ets-chip ets-bpchip" style="left:auto;right:2%;top:2%;">마무리 ' + FIN_ROWS.filter(function (r) { return S.finish.rows[r[0]]; }).length + '/6' + (S.hygList.fin.count > 0 ? ' · 손위생 ✓' : '') + '</div>';
    } else if (id === 'recordstep') {
      h += recordStepCardHTML();
      h += '<div class="ets-chip ets-bpchip" style="left:auto;right:2%;top:2%;">SpO₂ ' + S.spo2Init + '→' + S.spo2Post + '% · ' + flowText(S.pressTarget) + ' mmHg</div>';
    }
    var __scV = null; try { var __pv = M.refs.ov.querySelector('.ets-linecard'); if (__pv) __scV = __pv.scrollTop; } catch (ePv) {}
    M.refs.ov.innerHTML = h;
    if (__scV != null) { try { var __pv2 = M.refs.ov.querySelector('.ets-linecard'); if (__pv2) __pv2.scrollTop = __scV; } catch (ePv2) {} }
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="ets-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function checkReady() { var c = S.check; return S.hygList.main.count > 0 && c.askOk && c.wri.name && c.wri.reg && c.explain && c.rxcheck && c.breath && c.spo2chk && c.vschk; }
  function positionReady() { var p = S.position; return p.posOk && p.ppe.mask && p.ppe.goggles && p.ppe.gown && p.ptouched && p.pval >= S.pressLo && p.pval <= S.pressHi && p.rows.check; }
  function preoxyReady() { var px = S.preoxy; return px.modeOk && px.rows.apply && px.rows.spo2 && px.rows.prep; }
  function gloveReady() { var gl = S.glove; return gl.modeOk && gl.rows.glove && gl.rows.connect && gl.rows.saline && gl.rows.length; }
  function insertReady() { var ins = S.insert; return ins.modeOk && ins.rows.measure && ins.rows.advance && ins.rows.retreat && ins.rows.smooth; }
  function suctReady() { var su = S.suct; return su.rotOk && su.started && su.done && su.elapsed >= 1 && su.secretion; }
  function reoxyReady() {
    var rx = S.reoxy;
    if (!REOXY_MEAS.every(function (r) { return rx.meas[r[0]]; })) return false;
    if (S.branch !== 'normal') return BRANCH_ACT[S.branch].every(function (r) { return rx.act[r[0]]; });
    return true;
  }
  function flushReady() { var fl = S.flush; return fl.modeOk && fl.rows.flush && fl.rows.obs && fl.rows.rest && fl.rows.limit; }
  function finishReady() { return FIN_ROWS.every(function (r) { return S.finish.rows[r[0]]; }) && S.hygList.fin.count > 0; }
  function paintCta() {
    if (!M) return;
    var id = curStep().id, h = '';
    if (S.complete) {
      h = '<button type="button" class="ets-cta sub" data-act="ets-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') h = '<button type="button" class="ets-cta" data-act="ets-prep-done">준비 완료 →</button>';
    else if (id === 'check') h = '<button type="button" class="ets-cta" data-act="ets-check-done">확인 완료 →</button>';
    else if (id === 'position') h = '<button type="button" class="ets-cta" data-act="ets-pos-done">확인 완료 →</button>';
    else if (id === 'preoxy') h = '<button type="button" class="ets-cta" data-act="ets-preoxy-done">확인 완료 →</button>';
    else if (id === 'glove') h = '<button type="button" class="ets-cta" data-act="ets-glove-done">확인 완료 →</button>';
    else if (id === 'insert') h = '<button type="button" class="ets-cta" data-act="ets-insert-done">확인 완료 →</button>';
    else if (id === 'suction') h = '<button type="button" class="ets-cta" data-act="ets-suct-done">확인 완료 →</button>';
    else if (id === 'reoxy') h = '<button type="button" class="ets-cta" data-act="ets-reoxy-done">확인 완료 →</button>';
    else if (id === 'flush') h = '<button type="button" class="ets-cta" data-act="ets-flush-done">확인 완료 →</button>';
    else if (id === 'finish') h = '<button type="button" class="ets-cta" data-act="ets-finish-done">간호 완료 →</button>';
    else if (id === 'recordstep') h = '<button type="button" class="ets-cta" data-act="ets-open-record">간호기록지 작성 →</button>';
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
    updateLive(); updateSuctLive();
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
    var f = document.querySelector('.ets-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.ets-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('ets-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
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
    var h = '<div class="ets-cover" id="ets-hyg-cover"><div class="ets-hygcard">' +
      '<div class="ets-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="ets-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="ets-hyg-body">' +
        '<div class="ets-hyg-frame" id="ets-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
          '<svg class="ets-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="ets-hyg-img" id="ets-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="ets-hyg-ring" id="ets-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="ets-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="ets-hyg-step">' + methodName + '</div><div class="ets-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="ets-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="ets-hyg-cta"><button type="button" data-act="ets-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="ets-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="ets-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="ets-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="ets-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="ets-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="ets-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, e = S.emr || {};
    return '<div class="ets-emr" id="ets-emr"><div class="ets-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="ets-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="ets-emr-sec"><div class="h">대상자</div>' +
        '<div class="ets-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="ets-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="ets-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="ets-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="ets-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="ets-emr-row"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div></div>' +
      '<div class="ets-emr-sec"><div class="h">처방 · 기관 내 흡인 기준</div>' +
        '<div class="ets-emr-rx">' + esc(S.rxText) + '</div>' +
        (e.order ? '<div class="ets-emr-row" style="margin-top:4px;"><span>처방</span><b>' + esc(e.order) + '</b></div>' : '') +
        (e.note ? '<div class="ets-emr-row"><span>메모</span><b>' + esc(e.note) + '</b></div>' : '') +
        '<div class="ets-emr-row"><span>흡인압</span><b>성인 110~150 mmHg · 소아 80~110 mmHg(아동 95~100 포함) · 영아 60~80 mmHg — 현재 ' + S.pressGroup + ' ' + S.pressLo + '~' + S.pressHi + ' mmHg · 고압(≥160) 금지 · 끝단 막아 음압 확인</b></div>' +
        '<div class="ets-emr-row"><span>과산소화</span><b>흡인 전·후 100% 산소(Ambu bag·마스크) 30~60초 — 과산소화 누락 시 저산소 위험</b></div>' +
        '<div class="ets-emr-row"><span>체위·보호구</span><b>의식 있으면 반좌위(상체 30~45°), 무의식이면 측위(얼굴 마주보게) · 마스크·보안경·가운 착용</b></div>' +
        '<div class="ets-emr-row"><span>무균술·카테터</span><b>멸균 장갑 착용 — 우세손 멸균 유지, 비우세손으로 연결부 조작 · 멸균 생리식염수 통과로 개통성 확인 · 카테터 ' + S.cathFr + ' · 재사용 금지</b></div>' +
        '<div class="ets-emr-row"><span>삽입</span><b>음압 없이(엄지 떼고) 저항이 느껴질 때까지 부드럽게 삽입 → 1~2cm 후퇴 · 삽입 중 음압 금지</b></div>' +
        '<div class="ets-emr-row"><span>흡인</span><b>음압 적용(엄지로 조절구 막기) + 엄지·검지로 회전시키며 10~15초 이내 제거 · 15초 초과·고정·왕복 금지</b></div>' +
        '<div class="ets-emr-row"><span>재산소화·모니터링</span><b>100% 산소 재산소화 후 SpO₂·HR·호흡음·분비물 양·색·양상 확인 — 서맥·부정맥(미주신경)·SpO₂ 급락·혈성 분비물·기관지경련 시 즉시 중단·보고</b></div>' +
        '<div class="ets-emr-row"><span>세척·휴식</span><b>멸균 생리식염수 통과 세척·분비물 관찰 · 재흡인 전 30~60초 휴식·100% 산소 · 20~30초 간격 3~4회 이내</b></div>' +
        '<div class="ets-emr-row"><span>마무리</span><b>카테터 분리·흡인기 끄기 · 장갑 말아 벗기 · 의료폐기물통 분리배출 · 호흡음·SpO₂ 최종 확인 · 호출벨·마무리 손위생</b></div></div>' +
      '</div>';
  }
  function ccLine() {
    var c = String((S.patient && S.patient.cc) || '').trim();
    if (/호소함/.test(c)) return c;
    return c + ' — 기관 내 흡인(Endotracheal suction) 필요를 호소함';
  }
  function secDescOf() {
    if (S.branch === 'bleed') return '선홍색 혈성 분비물 다량 · 점도 높음';
    if (S.branch === 'spasm') return '점도 높은 담황색 분비물 · 거품 섞임';
    if (S.branch === 'brady' || S.branch === 'desat') return '점도 있는 담황색 분비물 · 다량';
    return '점도 있는 담황색 분비물 · 중등도, 제거 후 호흡음 깨끗';
  }
  function respTextOf() {
    if (S.branch === 'brady') return '흡인 중 서맥·부정맥(미주신경, HR ' + S.hrPost + '회/분·SpO₂ ' + S.spo2Post + '%) — 즉시 흡인 중단·100% 산소 재산소화·담당 의료진 보고, HR·SpO₂ 회복 확인함';
    if (S.branch === 'desat') return '흡인 중 SpO₂ 급락(저산소, SpO₂ ' + S.spo2Post + '%) — 즉시 흡인 중단·100% 산소 재산소화·담당 의료진 보고함';
    if (S.branch === 'bleed') return '선홍색 혈성 분비물 다량 — 흡인 최소화·산소화 후 출혈 양 확인, 담당 의료진에게 즉시 보고함';
    if (S.branch === 'spasm') return '기관지경련(천명·기침 발작, SpO₂ ' + S.spo2Post + '%) — 즉시 흡인 중단·100% 산소·담당 의료진 보고·기관지확장제 상의함';
    return '흡인 후 SpO₂ ' + S.spo2Post + '%로 상승·호흡음 깨끗·분비물 제거되어 편안해함 — 처방 유지';
  }
  function recordHTML() {
    var r = S.record, p = S.patient;
    var RCHECKS = recordChecks();
    var doneN = r.checks.filter(Boolean).length;
    var h = '<div class="ets-cover" id="ets-rec-cover"><div class="ets-record">' +
      '<div class="ets-rec-hd"><b>🗒 간호기록지 · 기관 내 흡인(Endotracheal suction)</b><span class="stamp">' + stampText() + '</span><button type="button" class="x" data-act="ets-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;color:#24383c;">×</button></div>' +
      '<div class="ets-rec-body">' +
        '<div class="ets-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="ets-rec-cc"><span>주호소(c.c)</span><b>' + esc(ccLine()) + '</b></div>' +
        '<div class="ets-rec-sec"><div class="lb">기관 내 흡인 기록 <em>직접 확인·수행한 내용</em></div><div class="ets-rec-grid">' +
          '<div class="ets-rec-field"><span>처방 · 진단</span><b>' + esc(rxSummary()) + ' · ' + esc(p.dx) + '</b></div>' +
          '<div class="ets-rec-field"><span>흡인 압력(mmHg)</span><b>처방 ' + flowText(S.pressTarget) + ' mmHg → 실제 설정 ' + flowText(S.position.pval) + ' mmHg (' + S.pressGroup + ' ' + S.pressLo + '~' + S.pressHi + ' · 끝단을 막아 음압 작동 확인)</b></div>' +
          '<div class="ets-rec-field"><span>카테터 · Fr</span><b>멸균 흡인 카테터 ' + S.cathFr + ' · 매 흡인마다 새 멸균 카테터 사용(재사용 금지)</b></div>' +
          '<div class="ets-rec-field"><span>과산소화</span><b>흡인 전 100% 산소(Ambu bag·마스크) 30~60초 과산소화 · 흡인 후 재산소화 시행</b></div>' +
          '<div class="ets-rec-field"><span>무균술</span><b>멸균 장갑 착용 — 우세손 멸균 유지 · 비우세손으로 연결부 조작 · 멸균 생리식염수 통과로 개통성 확인</b></div>' +
          '<div class="ets-rec-field"><span>삽입 · 제거</span><b>음압 없이 저항 시까지 삽입 → 1~2cm 후퇴 · 음압 적용 후 회전하며 부드럽게 제거</b></div>' +
          '<div class="ets-rec-field"><span>횟수 · 시간</span><b>1회 흡인 ' + secText(S.suct.elapsed) + '초 (10~15초 이내) · 재흡인은 30~60초 휴식·100% 산소 후 3~4회 이내</b></div>' +
          '<div class="ets-rec-field"><span>흡인 전 SpO₂ · HR · 호흡음</span><b>SpO₂ ' + S.spo2Init + '% · HR ' + S.hrInit + '회/분 · RR ' + S.rrInit + '회/분 · 거친·그르렁 호흡음</b></div>' +
          '<div class="ets-rec-field"><span>흡인 후 SpO₂ · HR · 호흡음</span><b>SpO₂ ' + S.spo2Post + '% · HR ' + S.hrPost + '회/분 · RR ' + S.rrPost + '회/분 · ' + esc(BRANCH_LABEL[S.branch]) + '</b></div>' +
          '<div class="ets-rec-field"><span>분비물 양 · 색 · 점도</span><b>' + esc(secDescOf()) + '</b></div>' +
          '<div class="ets-rec-field"><span>대상자 반응</span><b>' + esc(respTextOf()) + '</b></div>' +
          '<div class="ets-rec-field"><span>마무리</span><b>카테터·흡인관 분리·흡인기 끄기 · 장갑 말아 벗기 · 의료폐기물통 분리배출 · 호흡음·SpO₂ 최종 확인 · 체위·호출벨 · 마무리 손위생</b></div>' +
        '</div></div>' +
        '<div class="ets-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RCHECKS.length + '</em></div><div class="ets-rec-checks">';
    RCHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="ets-rec-check' + (on ? ' on' : '') + '" data-act="ets-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="ets-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="ets-rec-resps">';
    RECORD_RESPS_UI.forEach(function (t) { h += '<button type="button" class="ets-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="ets-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="ets-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="ets-rec-note" id="ets-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="ets-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="ets-rec-submit"' + (doneN === RCHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var h = '<div class="ets-cover" id="ets-res-cover"><div class="ets-result">' +
      '<div class="ets-res-top">' +
        '<div class="ets-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="ets-res-title"><div class="k">핵심기본간호술 4.1판 · 평가항목 18</div><h2>18 기관 내 흡인(Endotracheal suction)</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="ets-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="ets-res-body">' +
        '<div class="ets-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="ets-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="ets-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="ets-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="ets-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="ets-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      '<div class="ets-res-ft"><button type="button" class="retry" data-act="ets-retry">다시 연습하기</button><button type="button" class="exit" data-act="ets-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="ets-cover ets-exitcover" id="ets-exitcover"><div class="ets-exitcard" role="dialog" aria-modal="true" aria-labelledby="ets-exit-title">' +
      '<div class="ets-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="ets-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="ets-exit-actions"><button type="button" class="stay" data-act="ets-exit-stay">계속 연습</button><button type="button" class="leave" data-act="ets-exit-leave">나가기</button></div>' +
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
    var __hi = M.refs.fx.querySelector('#ets-hyg-img');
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
    if (id === 'position') S.position = newPosition();
    if (id === 'preoxy') S.preoxy = newPreoxy();
    if (id === 'glove') S.glove = newGlove();
    if (id === 'insert') S.insert = newInsert();
    if (id === 'suction') S.suct = newSuct();
    if (id === 'reoxy') S.reoxy = newReoxy();
    if (id === 'flush') S.flush = newFlush();
    if (id === 'finish') S.finish = newFinish();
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(18, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(),
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(18, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__ETSSIM_SESSION = { key: (window.__ETSSIM_SESSION && window.__ETSSIM_SESSION.key) || '18ets|practice', S: S };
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
    M.homeBtn = M.root.querySelector('.ets-home');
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
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'ets-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'ets-hyg-cover') { closeHyg(); return; }
    if (t.id === 'ets-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.ets-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.ets-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#ets-fx')) return;
    if (S.complete && t.closest && t.closest('#ets-frame')) return;
    if (t.closest && t.closest('.ets-tray-item')) return;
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
    if (t.id === 'ets-rec-note' && S.record) { S.record.note = t.value; return; }
    if (t.id === 'ets-press-range' && S && curStep().id === 'position') { setPressVal(t.value); return; }
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'ets-exitcover' || (tgtC.classList && tgtC.classList.contains('ets-cover')))) return;
    }
    if (e.target && e.target.id === 'ets-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#ets-emr') && !e.target.closest("[data-act='ets-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#ets-emr') && !e.target.closest("[data-act='ets-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var trIt = e.target.closest && e.target.closest('.ets-tray-item');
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
        else { if (S.prep.sel.length >= 11) { toast('카트 선반이 가득 찼어요 (최대 11개)', 'info'); return; } S.prep.selMap[idx] = true; S.prep.sel.push(idx); fx('pick'); }
        paintTray(); paintOverlay(); paintCta(); return;
      }
    }
  }

  function handleAct(act, el) {
    var i = curStepIdx(), id = curStep().id;
    if (!act) return;
    if (act === 'ets-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'ets-exit-stay') { stayInSim(); return; }
    if (act === 'ets-exit-leave') { exitToHome(); return; }
    if (act === 'ets-count-skip') { skipCountdown(); return; }
    if (act === 'ets-retry') { retry(); return; }
    if (act === 'ets-exit') { exitToHome(); return; }
    if (act === 'ets-hyg') {
      var mth = el ? el.getAttribute('data-m') : 'gel';
      if (id === 'check') openHyg('main', mth);
      else if (id === 'finish') openHyg('fin', mth);
      else openHyg('main', mth);
      return;
    }
    if (act === 'ets-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'ets-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'ets-hyg-close') { closeHyg(); return; }
    if (act === 'ets-hyg-start') { hygStart(); return; }
    if (S.complete) return;

    /* ── 1/11 물품 준비 ── */
    if (act === 'ets-prep-done') {
      if (id !== 'prep') return;
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var missP = S.items.filter(function (it) { return it.ok && !S.prep.selMap[it.i]; });
      if (S.prep.sel.length < okN) { addErr('prep-miss', '물품 준비 누락 — ' + missP[0].name + ' 등 ' + missP.length + '개가 빠졌어요 (−2)', 'prep-miss', 2); return; }
      completeStep('물품 준비 완료'); return;
    }
    /* ── 2/11 손위생·대상자 확인·처방 확인·호흡음·SpO₂ 사정 ── */
    if (act === 'ets-ask') {
      if (id !== 'check') return;
      var ak = el.getAttribute('data-k'); S.check.ask = ak;
      if (ak === 'open') { S.check.askOk = true; fx('tap'); toast('개방형 질문 ✓ — “성함을 말씀해 주세요”', 'ok'); }
      else { S.check.askOk = false; addErr('ask-closed', '폐쇄형 질문은 대상자 확인 오류를 줄 수 있습니다 — “성함을 말씀해 주세요”로 개방형 질문을 하세요 (−2)', 'ask-closed', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ets-wri') {
      if (id !== 'check') return;
      var wk = el.getAttribute('data-k'); S.check.wri[wk] = !S.check.wri[wk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ets-check-row') {
      if (id !== 'check') return;
      var ck0 = el.getAttribute('data-k'); S.check[ck0] = !S.check[ck0]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ets-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '손위생(6단계)을 먼저 수행하세요 (−2)', 'check-hyg', 2); return; }
      if (!S.check.askOk) { addErr('check-ask', '대상자 확인 누락 — 이름을 개방형으로 질문하고 입원팔찌↔처방을 대조해야 합니다 (−2)', 'check-ask', 2); return; }
      if (!(S.check.wri.name && S.check.wri.reg)) { addErr('check-wri', '입원팔찌↔처방(EMR) 대조 누락 — 성명·등록번호를 대조해야 합니다 (−2)', 'check-wri', 2); return; }
      var missC = CHECK_ROWS.filter(function (r) { return !S.check[r[0]]; });
      if (missC.length) { addErr('check-row', '단계 누락 — ' + missC[0][1].replace(/^[③④⑤⑥⑦]\s*/, '') + ' (−2)', 'check-row-' + missC[0][0], 2); return; }
      completeStep('손위생·대상자 확인·처방 확인·호흡음·SpO₂ 사정 완료'); return;
    }
    /* ── 3/11 체위·보호구·흡인압 설정 ── */
    if (act === 'ets-pos-opt') {
      if (id !== 'position') return;
      var pk = el.getAttribute('data-k'); S.position.pos = pk;
      if (pk === 'supine') { S.position.posOk = false; addErr('pos-supine', '평평한 앙와위는 흡인·저산소 위험을 높입니다 — 의식 있으면 반좌위(상체 30~45°), 무의식이면 측위(얼굴 마주보게)로 돕습니다 (−2)', 'pos-supine', 2); }
      else { S.position.posOk = true; fx('tap'); toast((pk === 'side' ? '측위(간호사와 얼굴 마주보게)' : '반좌위(상체 30~45°)') + ' ✓', 'ok'); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ets-ppe-row') {
      if (id !== 'position') return;
      var pek = el.getAttribute('data-k'); S.position.ppe[pek] = !S.position.ppe[pek]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ets-press-step') {
      if (id !== 'position') return;
      var pd = Number(el.getAttribute('data-d')) || 0;
      setPressVal(S.position.pval + pd); return;
    }
    if (act === 'ets-press-check') {
      if (id !== 'position') return;
      S.position.rows.check = !S.position.rows.check; fx('tap');
      if (S.position.rows.check) toast('끝단을 막아 음압 작동 확인 ✓ — 바늘이 처방 범위로 올라옵니다', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ets-pos-done') {
      if (id !== 'position') return;
      if (!S.position.posOk) { addErr('pos-miss', '체위 취하기 누락 — 반좌위(상체 30~45°) 또는 측위로 돕습니다 (−2)', 'pos-miss', 2); return; }
      var missPpe = PPE_ROWS.filter(function (r) { return !S.position.ppe[r[0]]; });
      if (missPpe.length) { addErr('ppe-miss', '보호구 착용 누락 — ' + missPpe[0][1].replace(/^[①②③]\s*/, '') + ' (−2)', 'ppe-miss', 2); return; }
      var p0 = S.position;
      if (!p0.ptouched) { addErr('press-miss', '흡인압 설정 누락 — ' + S.pressGroup + ' ' + S.pressLo + '~' + S.pressHi + ' mmHg로 설정해야 합니다 (−2)', 'press-miss', 2); return; }
      if (p0.pval > S.pressHi) { addErr('press-high-done', '과도한 고압 — ' + S.pressGroup + ' 흡인압 ' + S.pressLo + '~' + S.pressHi + ' mmHg를 초과했습니다. 점막 손상 위험 (−2)', 'press-high-done', 2); return; }
      if (p0.pval < S.pressLo) { addErr('press-low', '흡인압이 너무 낮습니다 — ' + S.pressGroup + ' ' + S.pressLo + '~' + S.pressHi + ' mmHg로 맞춰야 분비물이 제거됩니다 (−2)', 'press-low', 2); return; }
      if (!p0.rows.check) { addErr('press-check-miss', '음압 작동 확인 누락 — 흡인 튜브 끝단을 막아 바늘이 올라오는지 확인해야 합니다 (−2)', 'press-check-miss', 2); return; }
      completeStep('체위·보호구·흡인압 완료 — ' + (p0.pos === 'side' ? '측위' : '반좌위') + ' · ' + S.pressGroup + ' ' + flowText(p0.pval) + ' mmHg'); return;
    }
    /* ── 4/11 과산소화 ── */
    if (act === 'ets-preoxy-opt') {
      if (id !== 'preoxy') return;
      var pxk = el.getAttribute('data-k'); S.preoxy.mode = pxk;
      if (pxk === 'o2_100') { S.preoxy.modeOk = true; fx('tap'); toast('100% 산소 과산소화 ✓ — Ambu bag·마스크로 30~60초', 'ok'); }
      else if (pxk === 'room') { S.preoxy.modeOk = false; addErr('preoxy-room', '과산소화 누락 — 실내 공기로 두면 흡인 중 저산소 위험이 큽니다. 흡인 전 100% 산소를 공급합니다 (−2)', 'preoxy-room', 2); }
      else { S.preoxy.modeOk = false; addErr('preoxy-skip', '과산소화 누락 — 흡인 전 100% 산소로 과산소화하지 않으면 저산소 위험 −2!', 'preoxy-skip', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ets-preoxy-row') {
      if (id !== 'preoxy') return;
      var pxr = el.getAttribute('data-k'); S.preoxy.rows[pxr] = !S.preoxy.rows[pxr]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ets-preoxy-done') {
      if (id !== 'preoxy') return;
      if (!S.preoxy.modeOk) {
        if (!S.preoxy.mode) addErr('preoxy-miss', '과산소화 방법 선택 누락 — 흡인 전 100% 산소로 과산소화해야 합니다 (−2)', 'preoxy-miss', 2);
        else { toast('과산소화는 100% 산소로 시행합니다 — 다시 선택하세요', 'warn'); instRefresh(); }
        return;
      }
      var missPx = PREOXY_ROWS.filter(function (r) { return !S.preoxy.rows[r[0]]; });
      if (missPx.length) { addErr('preoxy-rows', '과산소화 누락 — ' + missPx[0][1].replace(/^[①②③]\s*/, '') + ' (−2)', 'preoxy-rows', 2); return; }
      completeStep('과산소화 완료 — 흡인 전 100% 산소 30~60초 · SpO₂ 상승 확인'); return;
    }
    /* ── 5/11 멸균 장갑·카테터 연결 ── */
    if (act === 'ets-glove-opt') {
      if (id !== 'glove') return;
      var glk = el.getAttribute('data-k'); S.glove.mode = glk;
      if (glk === 'sterile') { S.glove.modeOk = true; fx('tap'); toast('무균술 ✓ — 우세손 멸균 유지 · 비우세손으로 연결부 조작', 'ok'); }
      else { S.glove.modeOk = false; addErr('glove-contam', '우세손 오염 — 멸균 장갑을 낀 우세손으로 베드·흡인기 연결부를 만지면 오염됩니다. 우세손은 카테터 전용으로 멸균을 유지합니다 (−2)', 'glove-contam', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ets-glove-row') {
      if (id !== 'glove') return;
      var glr = el.getAttribute('data-k'); S.glove.rows[glr] = !S.glove.rows[glr]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ets-glove-done') {
      if (id !== 'glove') return;
      if (!S.glove.modeOk) {
        if (!S.glove.mode) addErr('glove-miss', '무균술 선택 누락 — 우세손 멸균 유지·비우세손 연결부 조작 (−2)', 'glove-miss', 2);
        else { toast('우세손 멸균을 유지해야 합니다 — 다시 선택하세요', 'warn'); instRefresh(); }
        return;
      }
      var missGl = GLOVE_ROWS.filter(function (r) { return !S.glove.rows[r[0]]; });
      if (missGl.length) { addErr('glove-rows', '멸균 장갑·카테터 연결 누락 — ' + missGl[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'glove-rows', 2); return; }
      completeStep('멸균 장갑·카테터 연결 완료 — 무균술 유지 · 생리식염수 개통성 확인'); return;
    }
    /* ── 6/11 카테터 삽입 ── */
    if (act === 'ets-insert-opt') {
      if (id !== 'insert') return;
      var ink = el.getAttribute('data-k'); S.insert.mode = ink;
      if (ink === 'no_suction') { S.insert.modeOk = true; fx('tap'); toast('음압 없이 삽입 ✓ — 엄지손가락을 떼고 부드럽게', 'ok'); }
      else { S.insert.modeOk = false; addErr('insert-suction', '삽입 중 음압 적용 — 음압을 걸며 삽입하면 기관 점막 손상·저산소를 일으킵니다. 삽입은 음압 없이, 제거할 때만 음압을 겁니다 (−2)', 'insert-suction', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ets-insert-row') {
      if (id !== 'insert') return;
      var inr = el.getAttribute('data-k'); S.insert.rows[inr] = !S.insert.rows[inr]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ets-insert-done') {
      if (id !== 'insert') return;
      if (!S.insert.modeOk) {
        if (!S.insert.mode) addErr('insert-miss', '삽입 방법 선택 누락 — 음압 없이 부드럽게 삽입해야 합니다 (−2)', 'insert-miss', 2);
        else { toast('삽입 중에는 음압을 걸지 않습니다 — 다시 선택하세요', 'warn'); instRefresh(); }
        return;
      }
      var missIn = INSERT_ROWS.filter(function (r) { return !S.insert.rows[r[0]]; });
      if (missIn.length) { addErr('insert-rows', '카테터 삽입 누락 — ' + missIn[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'insert-rows', 2); return; }
      completeStep('카테터 삽입 완료 — 음압 없이 저항 시까지 → 1~2cm 후퇴'); return;
    }
    /* ── 7/11 흡인 시행 ── */
    if (act === 'ets-suct-rot') {
      if (id !== 'suction') return;
      var srk = el.getAttribute('data-k'); S.suct.rot = srk;
      if (srk === 'rotate') { S.suct.rotOk = true; fx('tap'); toast('회전하며 제거 ✓ — 엄지·검지로 부드럽게 회전', 'ok'); }
      else { S.suct.rotOk = false; addErr('suct-fixed', '고정된 채 왕복·당기기 — 카테터를 회전시키며 제거해야 점막 손상을 막고 분비물이 제거됩니다 (−2)', 'suct-fixed', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ets-suct-toggle') { if (id === 'suction') toggleSuct(); return; }
    if (act === 'ets-suct-secretion') {
      if (id !== 'suction') return;
      S.suct.secretion = !S.suct.secretion; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ets-suct-done') {
      if (id !== 'suction') return;
      var su0 = S.suct;
      if (!su0.rotOk) { addErr('suct-rot-miss', '회전 누락 — 엄지·검지로 카테터를 회전시키며 제거해야 합니다 (−2)', 'suct-rot-miss', 2); return; }
      if (!su0.started || su0.running) { addErr('suct-miss', '흡인 시행 누락 — 타이머의 [흡인 시작]으로 음압을 적용하고 제거를 완료해야 합니다 (−2)', 'suct-miss', 2); return; }
      if (su0.elapsed < 1) { addErr('suct-short', '흡인 시간이 너무 짧습니다 — 회전하며 분비물을 제거해야 합니다 (−2)', 'suct-short', 2); return; }
      if (!su0.secretion) { addErr('suct-sec-miss', '분비물 양·색·양상 관찰 누락 — 흡인 후 분비물 특성을 확인해야 합니다 (−2)', 'suct-sec-miss', 2); return; }
      completeStep('흡인 시행 완료 — ' + secText(su0.elapsed) + '초 · 회전하며 제거' + (su0.over ? ' (15초 초과 주의)' : '')); return;
    }
    /* ── 8/11 재산소화·반응 모니터링 ── */
    if (act === 'ets-reoxy-meas') {
      if (id !== 'reoxy') return;
      var rmk = el.getAttribute('data-k'); S.reoxy.meas[rmk] = !S.reoxy.meas[rmk]; fx('tap');
      if (rmk === 'spo2' && S.reoxy.meas.spo2) toast('흡인 후 SpO₂ ' + S.spo2Post + '%' + (S.branch === 'normal' ? ' — 상승' : ' — ⚠ ' + BRANCH_LABEL[S.branch]), S.branch === 'normal' ? 'ok' : 'warn');
      if (rmk === 'hr' && S.reoxy.meas.hr) toast('흡인 후 HR ' + S.hrPost + '회/분' + (S.branch === 'normal' ? ' — 안정' : ' — ⚠ 주의'), S.branch === 'normal' ? 'ok' : 'warn');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ets-reoxy-act') {
      if (id !== 'reoxy') return;
      var rak = el.getAttribute('data-k'); S.reoxy.act[rak] = !S.reoxy.act[rak]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ets-reoxy-trap') {
      if (id !== 'reoxy') return;
      S.reoxy.trap = true;
      if (S.branch !== 'normal') addErr('reoxy-noreport', '이상 반응(' + BRANCH_LABEL[S.branch] + ')을 보고하지 않고 계속 흡인하면 위험합니다 — 즉시 중단·100% 산소·담당 의료진에게 보고해야 합니다 (−2)', 'reoxy-noreport', 2);
      else addErr('reoxy-trap', 'SpO₂·호흡음을 확인하지 않고 흡인을 종료하면 이상 반응을 놓칩니다 (−2)', 'reoxy-trap', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ets-reoxy-done') {
      if (id !== 'reoxy') return;
      var missM = REOXY_MEAS.filter(function (r) { return !S.reoxy.meas[r[0]]; });
      if (missM.length) { addErr('reoxy-meas-miss', '재산소화·모니터링 누락 — ' + missM[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'reoxy-meas-miss', 2); return; }
      if (S.branch !== 'normal') {
        var acts = BRANCH_ACT[S.branch], missAc = acts.filter(function (r) { return !S.reoxy.act[r[0]]; });
        if (missAc.length) { addErr('reoxy-act-miss', '이상 반응(' + BRANCH_LABEL[S.branch] + ') 대응·보고 누락 — ' + missAc[0][1] + ' (−2)', 'reoxy-act-miss', 2); return; }
      }
      completeStep('재산소화·모니터링 완료 — SpO₂ ' + S.spo2Init + '→' + S.spo2Post + '% · HR ' + S.hrInit + '→' + S.hrPost + '회/분' + (S.branch !== 'normal' ? ' · ' + BRANCH_LABEL[S.branch] + ' 대응·보고 ✓' : '')); return;
    }
    /* ── 9/11 카테터 세척·휴식 후 재흡인 ── */
    if (act === 'ets-flush-opt') {
      if (id !== 'flush') return;
      var flk = el.getAttribute('data-k'); S.flush.mode = flk;
      if (flk === 'rest') { S.flush.modeOk = true; fx('tap'); toast('30~60초 휴식·100% 산소 ✓ — 그 후 재흡인', 'ok'); }
      else { S.flush.modeOk = false; addErr('flush-now', '연속 무휴식 흡인 — 재흡인 전 30~60초 휴식과 100% 산소 공급이 필요합니다 (−2)', 'flush-now', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ets-flush-row') {
      if (id !== 'flush') return;
      var flr = el.getAttribute('data-k'); S.flush.rows[flr] = !S.flush.rows[flr]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ets-flush-done') {
      if (id !== 'flush') return;
      if (!S.flush.modeOk) {
        if (!S.flush.mode) addErr('flush-miss', '재흡인 전 처치 선택 누락 — 30~60초 휴식·100% 산소 공급 (−2)', 'flush-miss', 2);
        else { toast('재흡인 전에는 30~60초 휴식과 100% 산소가 필요합니다 — 다시 선택하세요', 'warn'); instRefresh(); }
        return;
      }
      var missFl = FLUSH_ROWS.filter(function (r) { return !S.flush.rows[r[0]]; });
      if (missFl.length) { addErr('flush-rows', '카테터 세척·휴식 누락 — ' + missFl[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'flush-rows', 2); return; }
      completeStep('카테터 세척·휴식 완료 — 멸균 생리식염수 통과 · 30~60초 휴식'); return;
    }
    /* ── 10/11 분리·폐기물·최종 확인·마무리 손위생 ── */
    if (act === 'ets-fin-row') {
      if (id !== 'finish') return;
      var frk = el.getAttribute('data-k'); S.finish.rows[frk] = !S.finish.rows[frk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ets-fin-trap') {
      if (id !== 'finish') return;
      S.finish.trap = true;
      addErr('fin-waste', '폐기물 오분리 — 사용한 카테터·장갑·세척액은 의료폐기물통에 분리배출해야 합니다. 일반 쓰레기통에 버리면 감염·오분리 (−2)', 'fin-waste', 2);
      return;
    }
    if (act === 'ets-fin-hyg') { if (id !== 'finish') return; openHyg('fin', 'gel'); return; }
    if (act === 'ets-finish-done') {
      if (id !== 'finish') return;
      var missFi = FIN_ROWS.filter(function (r) { return !S.finish.rows[r[0]]; });
      if (missFi.length) { addErr('fin-miss', '마무리 누락 — ' + missFi[0][1].replace(/^[①②③④⑤⑥]\s*/, '').split(' — ')[0].split(' (')[0] + ' (−2)', 'fin-miss', 2); return; }
      if (S.hygList.fin.count < 1) { addErr('fin-hyg', '마무리 손위생 누락 — 대상자 간호 후 손소독제 6단계 손위생 (−2)', 'fin-hyg', 2); return; }
      completeStep('분리·폐기물 분리배출·최종 확인·마무리 손위생 완료'); return;
    }
    if (act === 'ets-open-record') { if (id !== 'finish' && id !== 'recordstep') return; fx('tap'); openRecord(); return; }
    if (act === 'ets-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'ets-rec-check') {
      var ci2 = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.ets-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci2] = !S.record.checks[ci2]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.ets-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'ets-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.ets-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.ets-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'ets-rec-submit') {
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
    var c = S.check, po = S.position, px = S.preoxy, gl = S.glove, ins = S.insert, su = S.suct, rx = S.reoxy, fl = S.flush, fi = S.finish;
    return {
      engine: 'etssim2', version: VERSION, id: 18, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, caseId: S.caseId, caseNote: S.caseNote, emr: S.emr, rxText: S.rxText, records: S.record.note,
      branch: S.branch, branchLabel: BRANCH_LABEL[S.branch], spo2Init: S.spo2Init, hrInit: S.hrInit, rrInit: S.rrInit, spo2Post: S.spo2Post, hrPost: S.hrPost, rrPost: S.rrPost,
      pressGroup: S.pressGroup, pressLo: S.pressLo, pressHi: S.pressHi, pressTarget: S.pressTarget, pressTargetText: flowText(S.pressTarget), cathFr: S.cathFr, respDefault: respTextOf(),
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { ask: c.ask, askOk: !!c.askOk, wri: Object.assign({}, c.wri), explain: !!c.explain, rxcheck: !!c.rxcheck, breath: !!c.breath, spo2chk: !!c.spo2chk, vschk: !!c.vschk, ready: checkReady() },
      position: { pos: po.pos, posOk: !!po.posOk, ppe: Object.assign({}, po.ppe), rows: Object.assign({}, po.rows), pval: po.pval, ptouched: !!po.ptouched, ready: positionReady() },
      preoxy: { mode: px.mode, modeOk: !!px.modeOk, rows: Object.assign({}, px.rows), ready: preoxyReady() },
      glove: { mode: gl.mode, modeOk: !!gl.modeOk, rows: Object.assign({}, gl.rows), ready: gloveReady() },
      insert: { mode: ins.mode, modeOk: !!ins.modeOk, rows: Object.assign({}, ins.rows), ready: insertReady() },
      suct: { running: !!su.running, started: !!su.started, elapsed: Math.round((su.elapsed || 0) * 100) / 100, elapsedText: secText(su.elapsed), done: !!su.done, over: !!su.over, rot: su.rot, rotOk: !!su.rotOk, secretion: !!su.secretion, ready: suctReady() },
      reoxy: { meas: Object.assign({}, rx.meas), act: Object.assign({}, rx.act), trap: !!rx.trap, ready: reoxyReady() },
      flush: { mode: fl.mode, modeOk: !!fl.modeOk, rows: Object.assign({}, fl.rows), ready: flushReady() },
      finish: { rows: Object.assign({}, fi.rows), trap: !!fi.trap, fin: S.hygList.fin.count > 0, ready: finishReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function fillAllActs(c) {
    var acts = BRANCH_ACT[S.branch] || [];
    acts.forEach(function (r) { c.act[r[0]] = true; });
    return c;
  }
  function prefillThrough(n) {
    if (n >= 1) { S.hygList.main.count = 1; S.check = { ask: 'open', askOk: true, wri: { name: true, reg: true }, explain: true, rxcheck: true, breath: true, spo2chk: true, vschk: true }; }
    if (n >= 2) S.position = { pos: 'fowler', posOk: true, ppe: { mask: true, goggles: true, gown: true }, rows: { check: true }, pval: S.pressTarget, ptouched: true };
    if (n >= 3) S.preoxy = { mode: 'o2_100', modeOk: true, rows: { apply: true, spo2: true, prep: true } };
    if (n >= 4) S.glove = { mode: 'sterile', modeOk: true, rows: { glove: true, connect: true, saline: true, length: true } };
    if (n >= 5) S.insert = { mode: 'no_suction', modeOk: true, rows: { measure: true, advance: true, retreat: true, smooth: true } };
    if (n >= 6) S.suct = { running: false, started: true, elapsed: 6, t0: 0, rot: 'rotate', rotOk: true, secretion: true, over: false, done: true };
    if (n >= 7) S.reoxy = fillAllActs({ meas: { spo2: true, hr: true, breath: true, secretion: true, pattern: true }, act: {}, trap: false });
    if (n >= 8) S.flush = { mode: 'rest', modeOk: true, rows: { flush: true, obs: true, rest: true, limit: true } };
    if (n >= 9) { S.finish = { rows: { disconnect: true, glove: true, waste: true, assess: true, position: true, tidy: true }, trap: false }; S.hygList.fin.count = 1; }
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.complete = null;
    S.hygList = { main: newHyg(), fin: newHyg() };
    S.check = newCheck(); S.position = newPosition(); S.preoxy = newPreoxy(); S.glove = newGlove(); S.insert = newInsert(); S.suct = newSuct(); S.reoxy = newReoxy(); S.flush = newFlush(); S.finish = newFinish(); S.record = newRecord();
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < 11) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    enterStep(i);
    prefillThrough(i);
    paintAll();
  }
  function prefillAll() {
    S.hygList.main.count = 1; S.hygList.fin.count = 1;
    prefillThrough(9);
  }

  window.NS_ETSSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 18; } catch (e) { return true; }
    },
    active: function () { return !!M && !M.dead; },
    mount: mount, unmount: unmount,
    debugInfo: debugInfo, jump: jump,
    api: {
      state: function () { return S; },
      refresh: function () { paintAll(); },
      open: function (key, method) { openHyg(key || 'main', method || 'gel'); },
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
