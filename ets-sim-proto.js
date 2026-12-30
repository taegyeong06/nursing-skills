/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.62.0 — 18번 기관 내 흡인(Endotracheal suction) 「2D 벡터 황금 엔진」(NS_ETSSIM)
   ─ 01~17번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ v2.62.0 직접 조작형 전면 개편 — 본 실습 2~10단계 9/9 직접 조작 (선택지 버튼 0):
     1) 물품 준비(카트 — 벽면 흡인기·압력계·멸균 흡인 카테터·멸균 장갑·멸균 생리식염수·멸균 용기·산소·Ambu bag·청진기·SpO₂·마스크·보안경·가운·손소독제·의료폐기물통·간호기록지 + 함정: 수돗물·재사용 오염 카테터·지용성 바셀린)
     2) 손위생 6단계 문지름 → 개방형 질문 버블(폐쇄형 −2) → 입원팔찌→처방지 드래그 대조 → 목적·절차 설명 0.9초 홀드 → 처방 확인·호흡음·SpO₂·활력징후/기관내관 확인 버블
     3) 침대 등받이 슬라이더로 반좌위 30~45°(평평한 앙와위 −2) → 보호구(마스크·보안경·가운)를 간호사 얼굴·몸으로 드래그 → 흡인압 슬라이더(실측 다이얼 178~455×45~275 · 바늘 중심 313,162 · 120=위 0° · 1.8°/mmHg 오버레이, 성인 110~150·소아 80~110·영아 60~80) → 끝단 막아 음압 확인 버블
     4) Ambu bag(100% O₂)을 대상자 얼굴로 드래그 → 30~60초 공급 0.9초 홀드 → SpO₂ 상승 확인 → 흡인 전·후 과산소화 계획 버블 (실내 공기·생략 −2)
     5) 멸균 장갑 착용(우세손 멸균 유지·오염 −2) → 흡인관–카테터 연결 → 멸균 생리식염수를 무균 용기로 드래그(개통성·윤활) → 삽입 길이 확인 버블
     6) 삽입 길이 측정 버블 → 멸균 카테터를 기관내관으로 드래그(음압 없이) → 삽입 깊이 슬라이더 저항 23cm까지 → 1~2cm 후퇴(21~22cm) (엄지 막고 삽입 −2)
     7) [흡인·회전 제거] 10초 이상 꾹 눌러 음압 적용·회전, 15초 전에 떼기(15초 초과 −2 · 고정·왕복 −2) → 분비물 양·색·점도 확인 버블
     8) SpO₂·HR·호흡음·분비물·호흡양상/피부색 5버블 → 분기(서맥·부정맥·SpO₂ 급락·혈성 분비물·기관지경련·정상) 대응·보고 버블 + 보고 누락 −2
     9) 생리식염수 세척 → 분비물 관찰 → 30~60초 휴식·100% 산소 0.9초 홀드 → 재흡인 3~4회 이내 버블 + 휴식 없는 연속 흡인 −2
    10) 분리·전원 끄기·장갑 벗기·의료폐기물 분리배출·호흡음/SpO₂ 최종 확인·체위/호출벨·커프/고정 버블 6 + 일반 쓰레기통 −2 + 마무리 손위생 6단계 문지름
    11) 간호기록지(주호소 c.c·~을 호소함·본명 0건·흡인 압력·카테터 Fr·횟수/시간·분비물 양/색/점도·전/후 SpO₂ & 호흡음·대상자 반응·scrollTop 보존) → 성적표
   ─ 모든 선택자 .ets-root 하위 스코프 격리 · html[data-etssim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';
  var VERSION = '2.62.0';
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'check', tag: '손위생·대상자 확인·흡인 처방·호흡음 사정' },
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
    'suction-intubated':        { branch: 'brady',  note: '기관삽관·분비물 — 서맥·미주신경 반응 주의 (SpO₂ 84%·맥박 저하)' },
    'suction-blood':            { branch: 'bleed',  note: '혈성 분비물 — 기도 출혈 주의' },
    'suction-peds-pneumonia':   { branch: 'desat',  note: '소아 폐렴 — SpO₂ 급락·저산소 주의 (소아 흡인압 80~110 mmHg)' },
    'suction-postop-atelectasis': { branch: 'desat', note: '수술 후 무기폐 — SpO₂ 미회복·저산소 주의' },
    'suction-stroke-elderly':   { branch: 'desat',  note: '고령 뇌졸중 — SpO₂ 급락·혈압 상승 주의' },
    'suction-trauma-icu':       { branch: 'bleed',  note: '외상 후 기관삽관 — 혈성 분비물 주의' },
    'suction-copd-secretions':  { branch: 'spasm',  note: '고령 COPD — 점성 객담·기관지경련 주의' },
    'suction-head-injury':      { branch: 'brady',  note: '두부손상 — 쿠싱 반응(혈압 상승·서맥·동공 확대) 주의' },
    'suction-palliative':       { branch: 'normal', note: '완화의료 — 편안함 우선·불편 최소화' },
    'suction-neuro-seizure':    { branch: 'spasm',  note: '간질 후 기관삽관 — 경련·기도 자극 주의' }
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
  var ACT_SHORT = { stop: '흡인 즉시 중단·카테터 제거', o2: '100% 산소 재산소화', report: '담당 의료진에게 즉시 보고', check: '재확인·재사정' };
  var ACT_ICON = { stop: '✋', o2: '🫁', report: '📞', check: '🩺' };
  var PREP_REQ = ['벽면 흡인기·압력계', '멸균 흡인 카테터', '멸균 장갑', '멸균 생리식염수', '멸균 용기(수용성 컵)', '산소·Ambu bag', '청진기·SpO₂ 측정기', '마스크·보안경·가운', '손소독제', '의료폐기물통', '간호기록지'];
  var PREP_TRAPS = [
    ['수돗물', '수돗물은 세균·불순물이 있어 흡인·세척에 사용하지 않습니다 — 반드시 멸균 생리식염수를 사용합니다 (−2)'],
    ['재사용 오염 카테터', '한 번 사용한 카테터는 재사용하지 않습니다 — 매 흡인마다 새 멸균 카테터를 사용합니다 (−2)'],
    ['지용성 바셀린', '지용성 바셀린은 기도·점막에 들어가면 흡인·지질성 폐렴 위험이 있어 사용하지 않습니다 — 수용성 윤활제만 사용합니다 (−2)']
  ];
  var PREP_SLOTS = [
    [0.290, 0.230], [0.395, 0.230], [0.500, 0.230], [0.605, 0.230], [0.710, 0.230], [0.815, 0.230], [0.920, 0.230],
    [0.290, 0.660], [0.395, 0.660], [0.500, 0.660], [0.605, 0.660], [0.710, 0.660], [0.815, 0.660], [0.920, 0.660]
  ];
  var PPE_LIST = [['mask', '마스크'], ['goggles', '보안경'], ['gown', '가운']];
  var PREOXY_LIST = [['ambu', 'Ambu bag (100% O₂)']];
  var SALINE_LIST = [['saline', '멸균 생리식염수']];
  var CATH_LIST = [['catheter', '멸균 흡인 카테터']];
  var REOXY_MEAS = [
    ['spo2', '① SpO₂ 측정 — 흡인 전·후 비교'],
    ['hr', '② HR·맥박 확인 — 서맥·부정맥 여부'],
    ['breath', '③ 호흡음 재청진 — 천명·거친 호흡음·분비물 잔류'],
    ['secretion', '④ 분비물 양·색·점도 확인'],
    ['pattern', '⑤ 호흡양상·피부색(청색증) 확인']
  ];
  var RECH_SHORT = { spo2: 'SpO₂ 재측정', hr: 'HR·맥박 확인', breath: '호흡음 재청진', secretion: '분비물 양·색·점도', pattern: '호흡양상·피부색' };
  var RECH_ICON = { spo2: '🫁', hr: '❤️', breath: '🩺', secretion: '🔍', pattern: '🌀' };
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

  /* ═══════════════════════════════════════════════════════════════
     배경 일러스트 1:1 실측 좌표 (990×605 viewBox 단위)
     · ets_supplies.webp       : 벽면 흡인기(185~400 × 45~235, 게이지 250,82) · 멸균 용기 컵(452,295) · 생리식염수병(405,290)
                                 · Ambu bag(560,215) · 손소독제(710,200) · 처방지 클립보드(775,292) · 마스크(620,305) · 보안경(695,335)
                                 · SpO₂ 측정기(610,355) · 청진기(540,360) · 흡인 튜브 코일(300,340) · 카테터 포장(345,430)
                                 · 멸균 장갑(460,415) · 의료폐기물통(845,480)
     · ets_pressure_gauge.webp : 압력계 다이얼(178~455 × 45~275, 바늘 중심 313,162, 눈금 120=위 · 1.8°/mmHg) · 캐니스터(200~390 × 330~580)
                                 · 간호사 얼굴(665~860 × 0~430) — 눈(712,62) · 코·입(752,180) · 가운(845,330) · 손에 쥔 카테터(490~690 × 285~515)
     · ets_insert_rotate.webp  : 기관내관 입 주변(352,302) · 환자 머리(230~360 × 240~380) · 간호사 손·카테터(380~600 × 190~380)
                                 · 단면 인셋 원(700~965 × 25~270, 중심 833,148) · 기관내관 커프(805,150) · 카리나(815,225)
     · ets_preoxy_post.webp    : [왼쪽] 간호사(150,250) · Ambu bag(186,330) · 환자 얼굴(292,338) · 벽 산소 유량계(375,170) · 산소통(455,290)
                                 [오른쪽] 간호사(640,150) · 모니터(720~810 × 195~270, SpO₂ 98=800,258, ECG=752,225) · 환자 얼굴(885,325)
                                 · 흉부 청진기(765,400) · 기관내관 튜브(860,375) · SpO₂ 손가락 센서(690,520)
     ═══════════════════════════════════════════════════════════════ */
  var ZS = {
    check:    { open: [520, 70], closed: [820, 70], band: [915, 240], rx: [775, 292], act: [640, 470] },
    position: { goggles: [712, 62], mask: [752, 180], gown: [845, 330], tip: [545, 75] },
    preoxy:   { face: [292, 338], room: [400, 60], skip: [400, 180], act: [410, 360] },
    glove:    { wear: [600, 250], connect: [540, 380], cup: [452, 295], length: [345, 500], trap: [820, 500] },
    insert:   { measure: [180, 95], ett: [352, 302], trap: [840, 500] },
    suction:  { sec: [180, 95], trap: [840, 500] },
    reoxy:    { hr: [530, 65], breath: [820, 65], secretion: [530, 190], spo2: [820, 190], pattern: [530, 315], act: [820, 315], trap: [670, 520] },
    flush:    { act: [180, 95], trap: [840, 500] },
    finish:   { disconnect: [520, 65], glove: [830, 65], waste: [520, 190], assess: [830, 190], position: [520, 315], tidy: [830, 315], trap: [670, 523] }
  };
  /* 압력계 바늘 오버레이 — 실측 다이얼(178~455 × 45~275), 바늘 중심 (313,162), 120 mmHg=위(0°), 1.8°/mmHg */
  var GAUGEO = { x: 178, y: 45, w: 280, h: 236, cx: 313, cy: 162, len: 92, deg: 1.8 };
  /* 삽입 깊이 슬라이더 — 저항 23 cm 도달 후 1~2 cm 후퇴(21~22 cm) */
  var DEPTH = { min: 0, max: 24, resist: 23, lo: 21, hi: 22 };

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
      case 'mask': return '<svg viewBox="0 0 48 48"><rect x="9" y="16" width="30" height="19" rx="7" ' + f('#e8f6fc') + o + '/><path d="M13 21 h22 M13 26 h22 M13 31 h18" stroke="#9fd0f5" stroke-width="2" stroke-linecap="round"/><path d="M9 20 C4 18 3 14 4 11 M39 20 C44 18 45 14 44 11" fill="none" ' + o + '/></svg>';
      case 'goggles': return '<svg viewBox="0 0 48 48"><path d="M6 20 h36 v8 a8 8 0 0 1 -8 8 h-4 a6 6 0 0 1 -6 -5 a6 6 0 0 1 -6 5 h-4 a8 8 0 0 1 -8 -8 z" ' + f('#dceefc') + o + '/><path d="M15 22 v10 M33 22 v10" stroke="#9fd0f5" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'gown': return '<svg viewBox="0 0 48 48"><path d="M17 8 L8 15 L12 24 L15 22 V41 H33 V22 L36 24 L40 15 L31 8 L24 15 Z" ' + f('#cfe5f8') + o + '/><path d="M17 8 L24 15 L31 8" fill="none" ' + o + '/><path d="M24 15 V41" stroke="#9fc2da" stroke-width="2"/></svg>';
      case 'band': return '<svg viewBox="0 0 48 48"><rect x="6" y="15" width="36" height="18" rx="6" ' + f('#eef7ff') + o + '/><circle cx="14" cy="24" r="3.2" ' + f('#9fd0f5') + o + '/><path d="M21 21 h16 M21 27 h10" fill="none" ' + o + '/></svg>';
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
    if (/마스크·보안경·가운/.test(n)) return 'ppe';
    if (/마스크/.test(n)) return 'mask';
    if (/보안경/.test(n)) return 'goggles';
    if (/가운/.test(n)) return 'gown';
    if (/흡인기|압력계/.test(n)) return 'suctionunit';
    if (/카테터/.test(n)) return 'catheter';
    if (/장갑/.test(n)) return 'gloves';
    if (/생리식염수/.test(n)) return 'saline';
    if (/용기|컵/.test(n)) return 'cup';
    if (/산소|Ambu/.test(n)) return 'ambu';
    if (/청진기|SpO₂/.test(n)) return 'steth';
    if (/손소독/.test(n)) return 'gelbottle';
    if (/폐기물/.test(n)) return 'wastebin';
    if (/기록지/.test(n)) return 'record';
    return 'box';
  }
  function itemIcon(k) {
    if (k === 'band') return 'band';
    if (k.indexOf('ppe:') === 0) return k.slice(4);
    if (k.indexOf('ambu:') === 0) return 'ambu';
    if (k.indexOf('saline:') === 0) return 'saline';
    if (k.indexOf('insert:') === 0) return 'catheter';
    return 'box';
  }

  /* ── 유틸 ── */
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function mmss(sec) { sec = Math.max(0, Math.floor(sec)); return pad2(Math.floor(sec / 60)) + ':' + pad2(sec % 60); }
  function stampText() { var d = new Date(); return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function pct(v, total) { return (v / total * 100).toFixed(2) + '%'; }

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
  function newCheck() { return { openQ: '', trapClosed: false, matched: false, explained: false, rxcheck: false, breath: false, spo2chk: false, vscheck: false }; }
  function newPosition() { return { angle: 0, pos: '', posOk: false, ppe: { mask: false, goggles: false, gown: false }, pval: 40, ptouched: false, tipcheck: false, supineTrap: false }; }
  function newPreoxy() { return { apply: false, supply: false, spo2: false, plan: false, traps: {} }; }
  function newGlove() { return { glove: false, connect: false, saline: false, length: false, contamTrap: false }; }
  function newInsert() { return { measure: false, inserted: false, depth: 0, advance: false, retreat: false, smooth: false, suctionTrap: false }; }
  function newSuct() { return { done: false, elapsed: 0, tenReached: false, over: false, secretion: false, rotTrap: false }; }
  function newReoxy() { return { meas: { spo2: false, hr: false, breath: false, secretion: false, pattern: false }, act: {}, trap: false }; }
  function newFlush() { return { wash: false, obs: false, rest: false, limit: false, nowTrap: false }; }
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
      armed: null, drag: null, hold: null, holdP: {}, done: false, result: null, lastStepAt: Date.now(), _once: {}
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
      '<linearGradient id="etsCardG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e3f0fb"/><stop offset="1" stop-color="#cfe5f8"/></linearGradient>' +
      '</defs>';
  }
  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }
  function suppliesScene() { return etsSceneImg('ets_supplies.webp'); }
  function pressureScene() { return etsSceneImg('ets_pressure_gauge.webp'); }
  function insertScene() { return etsSceneImg('ets_insert_rotate.webp'); }
  function postScene() { return etsSceneImg('ets_preoxy_post.webp'); }

  /* ═══════════════════════════════════════════════════════════════
     직접 조작 프리미티브 — 핫스팟 · 드래그 아이템 · 드롭존 · 홀드 · 슬라이더 · 함정
     ═══════════════════════════════════════════════════════════════ */
  function bubInner(icn, title, sub) { return '<span class="ets-bic">' + icn + '</span><span class="ets-blb"><b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>'; }
  function dhot(act, k, x, y, inner, cls, aria, hold) {
    var st = 'left:' + pct(x, FW) + ';top:' + pct(y, FH) + ';';
    var attrs = (act ? ' data-act="' + act + '"' : '') + (k != null ? ' data-k="' + k + '"' : '') + (hold ? ' data-hold="' + hold + '"' : '');
    return '<button type="button" class="ets-dhot ' + (cls || '') + '" style="' + st + '"' + attrs + ' aria-label="' + esc(aria || '') + '">' + inner + (hold ? '<span class="ets-hmini"><i id="ets-hm-' + hold + '"></i></span>' : '') + '</button>';
  }
  function spot(act, k, x, y, label, sub, cls, aria, hold) {
    var inner = '<span class="ets-spotring"></span><span class="ets-spotlb"><b>' + esc(label) + '</b>' + (sub ? '<em>' + esc(sub) + '</em>' : '') + '</span>';
    return dhot(act, k, x, y, inner, 'ets-spot ' + (cls || ''), aria || label, hold);
  }
  function ditem(k, x, y, icon, lb, cls) {
    var st = 'left:' + pct(x, FW) + ';top:' + pct(y, FH) + ';';
    return '<button type="button" class="ets-ditem ' + (cls || '') + '" style="' + st + '" data-drag="' + k + '">' + '<span class="di-ic">' + ic(icon) + '</span>' + '<span class="di-lb">' + esc(lb) + '</span></button>';
  }
  function dzone(act, k, x, y, r, lbt, cls) {
    var st = 'left:' + pct(x, FW) + ';top:' + pct(y, FH) + ';width:' + pct(r * 2, FW) + ';height:' + pct(r * 2, FH) + ';';
    return '<button type="button" class="ets-dzone ' + (cls || '') + '" style="' + st + '" data-act="' + act + '" data-k="' + k + '"><span class="lbt">' + lbt + '</span></button>';
  }
  function dscrub(x, y, rx, ry, key, inner, cls) {
    var st = 'left:' + pct(x, FW) + ';top:' + pct(y, FH) + ';width:' + pct(rx * 2, FW) + ';height:' + pct(ry * 2, FH) + ';';
    return '<div class="ets-scrubzone ' + (cls || '') + '" data-scrub="' + key + '" style="' + st + '"><span class="ets-scrub-lb">' + inner + '</span></div>';
  }
  function holdBtn(key, label, small, id, cls) {
    return '<button type="button" class="ets-holdbtn ' + (cls || '') + '" data-hold="' + key + '"' + (id ? ' id="' + id + '"' : '') + '><b>' + esc(label) + '</b>' + (small ? '<small>' + esc(small) + '</small>' : '') + '<span class="hbar"><i id="ets-hb-' + key + '-bar"></i></span></button>';
  }
  function sliderHTML(key, label, min, max, step, val, unit, ok, hint) {
    var t = (val - min) / (max - min) * 100;
    var disp = key === 'depth' ? String(val) : flowText(val);
    return '<div class="ets-slider' + (ok ? ' ok' : '') + '" id="ets-sl-' + key + '" data-slider="' + key + '">' +
      '<div class="sl-hd"><b>' + esc(label) + '</b><em class="sl-val"><i id="ets-slv-' + key + '">' + esc(disp) + '</i>' + esc(unit) + (ok ? ' ✓' : '') + '</em></div>' +
      '<div class="sl-track" id="ets-sltrack-' + key + '" data-min="' + min + '" data-max="' + max + '" data-step="' + step + '" data-key="' + key + '"><i class="sl-fill" style="width:' + t.toFixed(1) + '%"></i><span class="sl-knob" style="left:' + t.toFixed(1) + '%"></span></div>' +
      (hint ? '<div class="sl-hint">' + esc(hint) + '</div>' : '') + '</div>';
  }

  /* ── 홀드 엔진 ── */
  var HOLD_NEED = { checkExplain: 0.9, preoxyHold: 0.9, flushRest: 0.9, suctHold: 10.0 };
  var HOLD_FAIL_MSG = {
    checkExplain: '0.9초 이상 누르고 있어야 설명이 완료돼요',
    preoxyHold: '0.9초 이상 누르고 있어야 30~60초 공급이 완료돼요',
    flushRest: '0.9초 이상 누르고 있어야 휴식·산소 공급이 완료돼요',
    suctHold: '10초 이상 눌러 흡인해야 완료돼요'
  };
  var HOLD_LOCK_MSG = {
    checkExplain: '먼저 손위생·개방형 질문·입원팔찌 대조를 마치세요',
    preoxyHold: '먼저 Ambu bag(100% O₂)을 대상자에게 적용하세요',
    flushRest: '먼저 카테터 세척·분비물 관찰을 마치세요',
    suctHold: '이미 흡인을 마쳤어요'
  };
  function holdAllowed(k) {
    if (!S) return false;
    var id = curStep().id;
    if (k === 'checkExplain') return id === 'check' && S.check.openQ === 'open' && S.check.matched && !S.check.explained;
    if (k === 'preoxyHold') return id === 'preoxy' && S.preoxy.apply && !S.preoxy.supply;
    if (k === 'flushRest') return id === 'flush' && S.flush.wash && S.flush.obs && !S.flush.rest;
    if (k === 'suctHold') return id === 'suction' && !S.suct.done;
    return false;
  }
  function holdDenied(k) { toast(HOLD_LOCK_MSG[k] || '지금은 누를 수 없어요', 'info'); }
  function holdRelease(silent) {
    if (!S || !S.hold) return;
    var k = S.hold.k; var t = S.holdP[k] || 0; S.hold = null; S.holdP[k] = 0;
    var els = document.querySelectorAll('.ets-holdbtn.holding, .ets-dhot.holding');
    for (var ei = 0; ei < els.length; ei++) els[ei].classList.remove('holding');
    if (k === 'suctHold') {
      var su = S.suct;
      if (t >= 10 && t <= 15) {
        su.done = true; su.elapsed = Math.round(t * 10) / 10; fx('ok');
        toast('흡인 완료 — ' + secText(su.elapsed) + '초 · 회전하며 제거 ✓ (10~15초 이내)', 'ok');
      } else if (t < 10) {
        if (!silent) toast('조금 더 — 10~15초 사이에 제거해야 합니다 (지금 ' + secText(t) + '초)', 'info');
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (!silent) toast(HOLD_FAIL_MSG[k] || '꾹 누르고 있어야 진행돼요', 'info');
    instRefresh();
  }
  function updateHoldBars(k, frac) {
    var p = Math.round(clamp(frac, 0, 1) * 100);
    var b = document.getElementById('ets-hb-' + k + '-bar'); if (b) b.style.width = p + '%';
    var m = document.getElementById('ets-hm-' + k); if (m) m.style.width = p + '%';
    if (k === 'suctHold') { var v = document.getElementById('ets-suct-val'); if (v) v.textContent = secText(S.holdP.suctHold || 0); }
  }
  function tickHold(dt) {
    if (!S || !S.hold) return;
    var k = S.hold.k, need = HOLD_NEED[k] || 0.9;
    var t = (S.holdP[k] || 0) + dt;
    if (k === 'suctHold') {
      S.holdP[k] = t;
      updateHoldBars(k, t / 15);
      if (t >= 15) {
        var su = S.suct; su.over = true; su.done = true; su.elapsed = 15.1;
        S.hold = null; S.holdP[k] = 0;
        var els = document.querySelectorAll('.ets-holdbtn.holding');
        for (var ei = 0; ei < els.length; ei++) els[ei].classList.remove('holding');
        addErr('suct-over', '흡인 시간 15초 초과 — 저산소증·미주신경 자극·점막 손상 위험! 10~15초 이내로 회전하며 제거합니다 (−2)', 'suct-over', 2);
        paintOverlay(); paintCta(); instRefresh();
        return;
      }
      if (t >= 10 && !S.suct.tenReached) {
        S.suct.tenReached = true; fx('tap');
        toast('10초 경과 — 지금 떼세요! 15초를 넘기면 −2', 'info');
        instRefresh();
      }
      return;
    }
    S.holdP[k] = Math.min(need, t);
    updateHoldBars(k, S.holdP[k] / need);
    if (S.holdP[k] >= need - 1e-6) {
      if (!holdAllowed(k)) { holdRelease(true); return; }
      holdComplete(k);
    }
  }
  function holdComplete(k) {
    S.hold = null; S.holdP[k] = 0;
    var els = document.querySelectorAll('.ets-holdbtn.holding, .ets-dhot.holding');
    for (var ei = 0; ei < els.length; ei++) els[ei].classList.remove('holding');
    if (k === 'checkExplain') { S.check.explained = true; fx('ok'); toast('대상자에게 기관 내 흡인의 목적·절차를 설명 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'preoxyHold') { S.preoxy.supply = true; fx('ok'); toast('100% 산소 30~60초 공급 ✓ — Ambu bag·마스크로 과산소화', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'flushRest') { S.flush.rest = true; fx('ok'); toast('30~60초 휴식·100% 산소 공급 ✓ — 이제 재흡인(3~4회 이내)', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
  }

  /* ── 슬라이더 ── */
  function sliderState(key) {
    if (key === 'bedAngle') return { min: 0, max: 60, step: 5, val: S.position.angle };
    if (key === 'press') return { min: 40, max: 220, step: 5, val: S.position.pval };
    if (key === 'depth') return { min: DEPTH.min, max: DEPTH.max, step: 1, val: S.insert.depth };
    return { min: 0, max: 1, step: 1, val: 0 };
  }
  function sliderOk(key, v) {
    if (key === 'bedAngle') return v >= 30;
    if (key === 'press') return v >= S.pressLo && v <= S.pressHi;
    if (key === 'depth') return !!S.insert.retreat;
    return false;
  }
  function setSliderVal(key, val) {
    if (key === 'bedAngle') {
      var p = S.position;
      var v = clamp(Math.round((Number(val) || 0) / 5) * 5, 0, 60);
      p.angle = v;
      if (v >= 30) {
        if (!p.posOk) { p.posOk = true; p.pos = v >= 55 ? 'sit' : 'fowler'; fx('tap'); toast((p.pos === 'sit' ? '좌위(기좌위)' : '반좌위(상체 ' + v + '°)') + ' ✓ — 흡인·호흡이 편해집니다', 'ok'); }
      } else {
        p.posOk = false; p.pos = '';
        if (v === 0 && !p.supineTrap) {
          p.supineTrap = true;
          addErr('pos-supine', '평평한 앙와위는 흡인·저산소 위험을 높입니다 — 의식 있으면 반좌위(상체 30~45°), 무의식이면 측위(얼굴 마주보게)로 돕습니다 (−2)', 'pos-supine', 2);
        }
      }
      return;
    }
    if (key === 'press') {
      var po = S.position;
      var pv = clamp(Math.round((Number(val) || 0) / 5) * 5, 40, 220);
      po.ptouched = true; po.pval = pv;
      if (pv > S.pressHi) addErr('press-high', '과도한 고압 — ' + S.pressGroup + ' 흡인압은 ' + S.pressLo + '~' + S.pressHi + ' mmHg입니다. 고압 흡인은 기관 점막 손상·출혈·저산소를 일으킵니다 (−2)', 'press-high', 2);
      return;
    }
    if (key === 'depth') {
      var ins = S.insert;
      if (!ins.inserted) return;
      var dv = clamp(Math.round(Number(val) || 0), DEPTH.min, DEPTH.max);
      ins.depth = dv;
      if (dv >= DEPTH.resist && !ins.advance) { ins.advance = true; fx('tap'); toast('저항이 느껴집니다 — 이제 1~2cm 후퇴하세요 (21~22cm)', 'ok'); }
      if (ins.advance && dv >= DEPTH.lo && dv <= DEPTH.hi && !ins.retreat) { ins.retreat = true; ins.smooth = true; fx('ok'); toast('1~2cm 후퇴 완료 ✓ — 이제 음압 적용·회전하며 제거', 'ok'); }
      return;
    }
  }
  function setSliderFromClient(key, cx) {
    var tr = document.getElementById('ets-sltrack-' + key); if (!tr) return;
    var r = tr.getBoundingClientRect(); if (r.width < 4) return;
    var st = sliderState(key);
    var t = clamp((cx - r.left) / r.width, 0, 1);
    var raw = st.min + t * (st.max - st.min);
    var v = Math.round(raw / st.step) * st.step;
    v = clamp(v, st.min, st.max);
    setSliderVal(key, v);
    var cur = sliderState(key);
    var p = ((cur.val - st.min) / (st.max - st.min) * 100).toFixed(1);
    var kb = tr.querySelector('.sl-knob'); if (kb) kb.style.left = p + '%';
    var fl = tr.querySelector('.sl-fill'); if (fl) fl.style.width = p + '%';
    var vv = document.getElementById('ets-slv-' + key); if (vv) vv.textContent = (key === 'depth' ? String(cur.val) : flowText(cur.val));
    var box = document.getElementById('ets-sl-' + key); if (box) box.classList.toggle('ok', sliderOk(key, cur.val));
    if (key === 'press') updatePressGauge();
  }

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
  function stageXY(uv) { return { x: uv.u * FW, y: uv.v * FH }; }

  /* ═══════════════════════════════════════════════════════════════
     페인트 (HUD · 단계바 · 안내 · 무대 · 오버레이 · 트레이 · CTA)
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
      if (S.hygList.main.count < 1) return '먼저 손위생을 수행하세요 — 상단 [손소독제]를 누르고 파란 원 안을 문지르세요(6단계).';
      if (c.openQ !== 'open') return '대상자 확인 — 화면의 [성함 질문] 버블을 눌러 개방형 질문하세요(폐쇄형 질문 −2!).';
      if (!c.matched) return '입원팔찌를 처방지(점선 원)로 끌어다 성명·등록번호를 대조하세요.';
      if (!c.explained) return '대상자에게 기관 내 흡인의 목적·절차를 설명하세요 — 왼쪽 [목적·절차 설명 0.9초 꾹]을 누르고 있으세요.';
      if (!c.rxcheck) return '흡인 처방(Endotracheal suction·흡인압)을 확인하세요 — [처방 확인] 버블을 누르세요.';
      if (!c.breath) return '호흡음을 청진하고 호흡양상·SpO₂ 저하를 사정하세요 — [호흡음·호흡양상 사정] 버블을 누르세요.';
      if (!c.spo2chk) return 'SpO₂를 측정해 기준값으로 확인하세요 — [SpO₂ 측정] 버블을 누르세요.';
      if (!c.vscheck) return '활력징후(HR·RR·BP)와 기관내관 위치·커프·고정을 확인하세요 — [활력징후·기관내관 확인] 버블.';
      return '손위생·대상자 확인·처방 확인·사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'position') {
      var p = S.position;
      if (!p.posOk) return '침대 등받이 슬라이더로 상체를 30~45° 올려 반좌위로 돕습니다(평평한 앙와위 −2!).';
      var ppeN = (p.ppe.mask ? 1 : 0) + (p.ppe.goggles ? 1 : 0) + (p.ppe.gown ? 1 : 0);
      if (ppeN < 3) {
        var nm = !p.ppe.mask ? '마스크' : (!p.ppe.goggles ? '보안경' : '가운');
        return '보호구 ' + ppeN + '/3 — 트레이의 [' + nm + ']을(를) 간호사의 해당 부위(점선 원)로 끌어다 착용하세요.';
      }
      if (!(p.ptouched && p.pval >= S.pressLo && p.pval <= S.pressHi)) return '흡인압 슬라이더로 ' + S.pressGroup + ' 기준 ' + S.pressLo + '~' + S.pressHi + ' mmHg(처방 ' + S.pressTarget + ')에 맞추세요 — 고압(≥160)은 점막 손상 −2!';
      if (!p.tipcheck) return '흡인 튜브 끝단을 막아 음압계 바늘이 올라오는지 확인하세요 — [튜브 끝단 막아 음압 확인] 버블.';
      return '체위·보호구·흡인압 설정 완료 — ' + (p.pos === 'sit' ? '좌위' : '반좌위') + ' · ' + flowText(p.pval) + ' mmHg · [확인 완료 →]';
    }
    if (step === 'preoxy') {
      var px = S.preoxy;
      if (!px.apply) return '트레이의 [Ambu bag (100% O₂)]을(를) 대상자 얼굴의 점선 원으로 끌어다 적용하세요 — 실내 공기·생략은 함정 −2!';
      if (!px.supply) return '100% 산소를 30~60초 공급하세요 — 왼쪽 [100% 산소 30~60초 공급 0.9초 꾹]을 누르고 있으세요.';
      if (!px.spo2) return 'SpO₂가 상승(≥95%)하는지 확인하세요 — [SpO₂ 상승 확인] 버블을 누르세요.';
      if (!px.plan) return '흡인 전·후 과산소화 계획을 확인하세요 — [흡인 전·후 과산소화 계획] 버블을 누르세요.';
      return '과산소화 완료 — 흡인 전 100% 산소 30~60초 · SpO₂ 상승 확인 · [확인 완료 →]';
    }
    if (step === 'glove') {
      var gl = S.glove;
      if (!gl.glove) return '무균술 — [멸균 장갑 착용] 버블을 눌러 양손에 착용하세요(우세손은 카테터 전용으로 멸균 유지 · 오염 −2!).';
      if (!gl.connect) return '비우세손으로 흡인관과 카테터를 연결하세요 — [흡인관–카테터 연결] 버블.';
      if (!gl.saline) return '트레이의 [멸균 생리식염수]를 무균 용기(점선 원)로 끌어다 붓고 카테터 끝을 통과시켜 개통성·윤활을 확인하세요.';
      if (!gl.length) return '삽입 길이를 확인하세요 — [삽입 길이 확인] 버블(기관내관 길이만큼, 1~2cm 후퇴 여유).';
      return '멸균 장갑·카테터 연결 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'insert') {
      var ins = S.insert;
      if (!ins.measure) return '삽입 길이를 정하세요 — [삽입 길이 측정] 버블을 누르세요(기관내관 길이만큼, 약 22~23cm).';
      if (!ins.inserted) return '트레이의 [멸균 흡인 카테터]를 기관내관(점선 원)으로 끌어다 삽입하세요 — 엄지 떼고 음압 없이(엄지 막고 삽입 −2!).';
      if (!ins.advance) return '삽입 깊이 슬라이더를 저항이 느껴지는 지점(23cm)까지 올리세요 — 음압 없이 부드럽게.';
      if (!ins.retreat) return '저항 후 1~2cm 후퇴 — 슬라이더를 21~22cm로 내리세요.';
      return '카테터 삽입 완료 — 음압 없이 저항(23cm) → 1~2cm 후퇴(21~22cm) · [확인 완료 →]';
    }
    if (step === 'suction') {
      var su = S.suct;
      if (!su.done) return '왼쪽 [흡인·회전 제거]를 10초 이상 꾹 눌러 음압을 적용하고 15초 전에 떼세요 — 15초 초과 −2 · 고정·왕복 −2!';
      if (!su.secretion) return '분비물의 양·색·점도를 관찰·확인하세요 — [분비물 양·색·점도 확인] 버블을 누르세요.';
      return '흡인 시행 완료 (' + secText(su.elapsed) + '초) — [확인 완료 →]를 누르세요.';
    }
    if (step === 'reoxy') {
      var rc = S.reoxy, measN = REOXY_MEAS.filter(function (r) { return rc.meas[r[0]]; }).length;
      if (measN < 5) { var mm = REOXY_MEAS.filter(function (r) { return !rc.meas[r[0]]; })[0]; return '재산소화·모니터링 ' + measN + '/5 — ' + mm[1].replace(/^[①②③④⑤]\s*/, '') + ' 버블을 누르세요.'; }
      if (S.branch !== 'normal') {
        var acts = BRANCH_ACT[S.branch], missAc = acts.filter(function (r) { return !rc.act[r[0]]; });
        if (missAc.length) return '⚠ ' + BRANCH_LABEL[S.branch] + ' — 대응 ' + (acts.length - missAc.length) + '/' + acts.length + ': ' + missAc[0][1] + ' (보고 누락 −2!)';
      }
      return '재산소화·모니터링 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'flush') {
      var fl = S.flush;
      if (!fl.wash) return '멸균 생리식염수로 카테터를 세척하세요 — [생리식염수 세척] 버블을 누르세요(세척 직후 연속 흡인 −2!).';
      if (!fl.obs) return '통과한 분비물의 양·색·점도를 관찰하세요 — [분비물 양·색·점도 관찰] 버블.';
      if (!fl.rest) return '재흡인 전 30~60초 휴식·100% 산소를 공급하세요 — 왼쪽 [30~60초 휴식·100% 산소 0.9초 꾹].';
      if (!fl.limit) return '재흡인은 20~30초 간격으로 3~4회 이내 — [재흡인 3~4회 이내] 버블을 누르세요.';
      return '카테터 세척·휴식 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'finish') {
      var fi = S.finish, missFi = FIN_ROWS.filter(function (r) { return !fi.rows[r[0]]; });
      if (missFi.length) return '마무리 ' + (6 - missFi.length) + '/6 — ' + missFi[0][1].replace(/^[①②③④⑤⑥]\s*/, '') + ' 버블을 누르세요.';
      if (S.hygList.fin.count < 1) return '마무리 손위생을 수행하세요 — 상단 [손소독제] 6단계.';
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
     단계별 무대 오버레이 · 도크(상태·홀드·슬라이더)
     ═══════════════════════════════════════════════════════════════ */
  /* ═══════════════════════════════════════════════════════════════
     단계별 무대 오버레이 · 도크(상태·홀드·슬라이더)
     ═══════════════════════════════════════════════════════════════ */
  function dockHTML(title, rows, extra) {
    var h = '<div class="ets-card ets-dock" id="ets-dock"><div class="t">' + title + '</div>';
    rows.forEach(function (r) {
      if (!r) return;
      h += '<div class="dk-row' + (r[0] ? ' ok' : '') + '"><span>' + (r[0] ? '✓' : '○') + '</span>' + r[1] + '</div>';
    });
    if (extra) h += extra;
    return h + '</div>';
  }
  function rxCardHTML() {
    var p = S.patient;
    return '<div class="ets-card ets-rxcard" id="ets-rxcard">' +
      '<div class="t">📋 처방 · <span class="ets-rxtp">ET</span></div>' +
      '<div class="rxline">' + esc(rxSummary()) + '</div>' +
      '<div class="rxsub">' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ') · ' + esc(p.room) + ' · ' + esc(p.dx) + '</div>' +
      '</div>';
  }
  function pressGaugeHTML() {
    var p = S.position, val = p.pval, tgt = S.pressTarget;
    var cx = GAUGEO.cx - GAUGEO.x, cy = GAUGEO.cy - GAUGEO.y;
    var ang = (val - 120) * GAUGEO.deg;
    var tang = (tgt - 120) * GAUGEO.deg;
    return '<div class="ets-gaugeov" style="left:' + pct(GAUGEO.x, FW) + ';top:' + pct(GAUGEO.y, FH) + ';width:' + pct(GAUGEO.w, FW) + ';height:' + pct(GAUGEO.h, FH) + ';" aria-hidden="true">' +
      '<svg viewBox="0 0 ' + GAUGEO.w + ' ' + GAUGEO.h + '" preserveAspectRatio="none">' +
      '<path transform="rotate(' + tang.toFixed(1) + ' ' + cx + ' ' + cy + ')" d="M' + cx + ' ' + (cy - 102) + ' l7 11 l-14 0 z" fill="#12906c" stroke="#ffffff" stroke-width="1.2"/>' +
      '<g id="ets-press-needle" transform="rotate(' + ang.toFixed(1) + ' ' + cx + ' ' + cy + ')">' +
        '<line x1="' + cx + '" y1="' + cy + '" x2="' + cx + '" y2="' + (cy - GAUGEO.len) + '" stroke="#c02d45" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="7.5" fill="#ffffff" stroke="#3d5666" stroke-width="2.4"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="2.6" fill="#3d5666"/>' +
      '</g>' +
      '</svg></div>';
  }
  function updatePressGauge() {
    if (!S) return;
    var n = document.getElementById('ets-press-needle');
    if (n) n.setAttribute('transform', 'rotate(' + ((S.position.pval - 120) * GAUGEO.deg).toFixed(1) + ' ' + (GAUGEO.cx - GAUGEO.x) + ' ' + (GAUGEO.cy - GAUGEO.y) + ')');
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
      var c = S.check;
      h += dockHTML('🧼 손위생 · 대상자 확인 · 처방 확인 · 호흡 사정', [
        [S.hygList.main.count > 0, '손위생 (상단 손소독제·물과 비누)'],
        [c.openQ === 'open', '개방형 질문'],
        [c.matched, '입원팔찌 ↔ 처방지 대조'],
        [c.explained, '목적·절차 설명'],
        [c.rxcheck, '처방 확인 (흡인압·적응증)'],
        [c.breath, '호흡음 · 호흡양상 사정'],
        [c.spo2chk, 'SpO₂ 측정 (기준값)'],
        [c.vscheck, '활력징후 · 기관내관 커프·고정 확인']
      ], c.explained ? '' : holdBtn('checkExplain', '목적·절차 설명 (0.9초 꾹)', '누르고 있기'));
      if (c.openQ !== 'open') h += dhot('ets-cq', 'open', ZS.check.open[0], ZS.check.open[1], bubInner('💬', '성함 질문', '“성함이 어떻게 되세요?”'), 'ets-bub', '개방형 질문');
      h += dhot('ets-cq', 'closed', ZS.check.closed[0], ZS.check.closed[1], bubInner('🚫', '폐쇄형 질문', '“OO님 맞으시죠?” −2'), 'ets-bub ets-bub-bad' + (c.trapClosed ? ' bad' : ''), '폐쇄형 질문 함정');
      if (!c.matched) h += ditem('band', ZS.check.band[0], ZS.check.band[1], 'band', '입원팔찌');
      h += dzone('ets-zone', 'rx', ZS.check.rx[0], ZS.check.rx[1], 46, '처방지<br>성명·등록번호 대조', c.matched ? 'done' : '');
      if (c.openQ === 'open' && c.matched && c.explained) {
        if (!c.rxcheck) h += dhot('ets-check-act', 'rx', ZS.check.act[0], ZS.check.act[1], bubInner('📋', '처방 확인', 'Endotracheal suction PRN'), 'ets-bub', '처방 확인');
        else if (!c.breath) h += dhot('ets-check-act', 'breath', ZS.check.act[0], ZS.check.act[1], bubInner('🩺', '호흡음·호흡양상 사정', '거친·그르렁 호흡음'), 'ets-bub', '호흡음·호흡양상 사정');
        else if (!c.spo2chk) h += dhot('ets-check-act', 'spo2', ZS.check.act[0], ZS.check.act[1], bubInner('🫁', 'SpO₂ 측정', '기준값 확인'), 'ets-bub', 'SpO₂ 측정');
        else if (!c.vscheck) h += dhot('ets-check-act', 'vs', ZS.check.act[0], ZS.check.act[1], bubInner('❤️', '활력징후·기관내관 확인', 'HR·RR·BP · 커프·고정'), 'ets-bub', '활력징후·기관내관 확인');
      }
    } else if (id === 'position') {
      var p = S.position, ppeN = (p.ppe.mask ? 1 : 0) + (p.ppe.goggles ? 1 : 0) + (p.ppe.gown ? 1 : 0);
      var pOk = p.ptouched && p.pval >= S.pressLo && p.pval <= S.pressHi;
      h += dockHTML('🛏 체위 · 보호구 · 흡인압 설정', [
        [p.posOk, p.posOk ? (p.pos === 'sit' ? '좌위(기좌위) ' + p.angle + '° ✓' : '반좌위 ' + p.angle + '° ✓') : '상체 거상 30~45° (현재 ' + p.angle + '°)'],
        [ppeN === 3, '보호구 ' + ppeN + '/3 (마스크·보안경·가운)'],
        [pOk, '흡인압 ' + flowText(p.pval) + ' mmHg (' + S.pressGroup + ' ' + S.pressLo + '~' + S.pressHi + ' · 처방 ' + S.pressTarget + ')'],
        [p.tipcheck, '끝단을 막아 음압 작동 확인']
      ], sliderHTML('bedAngle', '침대 등받이 상체 거상', 0, 60, 5, p.angle, '°', p.posOk, '반좌위 30~45° · 좌위 60° — 평평한 앙와위 −2!') +
         sliderHTML('press', '흡인압 (' + S.pressGroup + ' ' + S.pressLo + '~' + S.pressHi + ')', 40, 220, 5, p.pval, ' mmHg', pOk, '처방 ' + S.pressTarget + ' mmHg · 고압(≥160) 점막 손상 −2!'));
      if (!p.tipcheck && ppeN === 3 && pOk) h += dhot('ets-pos-tip', null, ZS.position.tip[0], ZS.position.tip[1], bubInner('👍', '튜브 끝단 막아 음압 확인', '바늘이 처방 범위로 올라옴'), 'ets-bub', '튜브 끝단 막아 음압 확인');
      if (!p.ppe.mask) h += dzone('ets-zone', 'mask', ZS.position.mask[0], ZS.position.mask[1], 34, '마스크', '');
      if (!p.ppe.goggles) h += dzone('ets-zone', 'goggles', ZS.position.goggles[0], ZS.position.goggles[1], 34, '보안경', '');
      if (!p.ppe.gown) h += dzone('ets-zone', 'gown', ZS.position.gown[0], ZS.position.gown[1], 42, '가운', '');
      h += pressGaugeHTML();
    } else if (id === 'preoxy') {
      var px = S.preoxy;
      h += dockHTML('🫁 과산소화 (Hyperoxygenation) — 흡인 전 100% 산소', [
        [px.apply, 'Ambu bag 100% O₂ 적용'],
        [px.supply, '100% 산소 30~60초 공급'],
        [px.spo2, 'SpO₂ 상승 확인 (≥95%)'],
        [px.plan, '흡인 전·후 과산소화 계획']
      ], (px.apply && !px.supply) ? holdBtn('preoxyHold', '100% 산소 30~60초 공급 (0.9초 꾹)', '누르고 있기') : '');
      if (!px.apply) h += dzone('ets-zone', 'face', ZS.preoxy.face[0], ZS.preoxy.face[1], 40, '아래턱 마스크<br>100% O₂', '');
      else if (px.supply && !px.spo2) h += dhot('ets-preoxy-spo2', null, ZS.preoxy.act[0], ZS.preoxy.act[1], bubInner('🫁', 'SpO₂ 상승 확인', '≥95% — 저산소증 예방'), 'ets-bub', 'SpO₂ 상승 확인');
      else if (px.spo2 && !px.plan) h += dhot('ets-preoxy-plan', null, ZS.preoxy.act[0], ZS.preoxy.act[1], bubInner('📝', '흡인 전·후 과산소화 계획', '저산소증 예방'), 'ets-bub', '과산소화 계획');
      h += dhot('ets-preoxy-trap', 'room', ZS.preoxy.room[0], ZS.preoxy.room[1], bubInner('🚫', '실내 공기로 그대로', '−2'), 'ets-bub ets-bub-bad' + (px.traps.room ? ' bad' : ''), '실내 공기 함정');
      h += dhot('ets-preoxy-trap', 'skip', ZS.preoxy.skip[0], ZS.preoxy.skip[1], bubInner('🚫', '과산소화 없이 흡인', '−2'), 'ets-bub ets-bub-bad' + (px.traps.skip ? ' bad' : ''), '과산소화 생략 함정');
    } else if (id === 'glove') {
      var gl = S.glove;
      h += dockHTML('🧤 멸균 장갑 착용 · 멸균 카테터 연결', [
        [gl.glove, '멸균 장갑 착용 — 우세손 멸균 유지'],
        [gl.connect, '비우세손으로 흡인관–카테터 연결'],
        [gl.saline, '멸균 생리식염수 통과 — 개통성·윤활'],
        [gl.length, '삽입 길이 확인 — 1~2cm 후퇴 여유']
      ]);
      if (!gl.glove) h += dhot('ets-glove-wear', null, ZS.glove.wear[0], ZS.glove.wear[1], bubInner('🧤', '멸균 장갑 착용', '우세손은 카테터 전용'), 'ets-bub', '멸균 장갑 착용');
      else if (!gl.connect) h += dhot('ets-glove-connect', null, ZS.glove.connect[0], ZS.glove.connect[1], bubInner('🔗', '흡인관–카테터 연결', '비우세손으로 조작'), 'ets-bub', '흡인관–카테터 연결');
      else if (!gl.saline) h += dzone('ets-zone', 'cup', ZS.glove.cup[0], ZS.glove.cup[1], 36, '무균 용기<br>생리식염수', '');
      else if (!gl.length) h += dhot('ets-glove-length', null, ZS.glove.length[0], ZS.glove.length[1], bubInner('📏', '삽입 길이 확인', '기관내관 길이만큼'), 'ets-bub', '삽입 길이 확인');
      h += dhot('ets-glove-trap', null, ZS.glove.trap[0], ZS.glove.trap[1], bubInner('🚫', '오염된 손으로 연결부·베드', '우세손 오염 −2'), 'ets-bub ets-bub-bad' + (gl.contamTrap ? ' bad' : ''), '우세손 오염 함정');
    } else if (id === 'insert') {
      var ins = S.insert;
      h += dockHTML('↘ 카테터 삽입 — 음압 없이, 저항 시까지 → 1~2cm 후퇴', [
        [ins.measure, '삽입 길이 측정 — 기관내관 길이만큼'],
        [ins.inserted, '흡인 카테터 삽입 (음압 없이)'],
        [ins.advance, '저항 느껴질 때까지 부드럽게 삽입 (23cm)'],
        [ins.retreat, '1~2cm 후퇴 (21~22cm)']
      ], ins.inserted ? sliderHTML('depth', '삽입 깊이', DEPTH.min, DEPTH.max, 1, ins.depth, ' cm', ins.retreat, '저항 23cm까지 → 1~2cm 후퇴(21~22cm) · 삽입 중 음압 금지 −2!') : '');
      if (!ins.measure) h += dhot('ets-insert-measure', null, ZS.insert.measure[0], ZS.insert.measure[1], bubInner('📏', '삽입 길이 측정', '기관내관 길이만큼'), 'ets-bub', '삽입 길이 측정');
      else if (!ins.inserted) h += dzone('ets-zone', 'ett', ZS.insert.ett[0], ZS.insert.ett[1], 36, '기관내관<br>음압 없이 삽입', '');
      h += dhot('ets-insert-trap', null, ZS.insert.trap[0], ZS.insert.trap[1], bubInner('🚫', '엄지로 조절구 막고 삽입', '음압 적용 −2'), 'ets-bub ets-bub-bad' + (ins.suctionTrap ? ' bad' : ''), '삽입 중 음압 함정');
    } else if (id === 'suction') {
      var su = S.suct;
      h += dockHTML('⏱ 흡인 시행 — 음압 적용 + 회전하며 10~15초 이내 제거', [
        [su.done, '엄지로 조절구를 막고 회전하며 제거'],
        [su.done, '흡인 시간 ' + secText(su.elapsed) + '초 (10~15초 이내)'],
        [su.secretion, '분비물 양·색·점도 확인']
      ], su.done ? '' : holdBtn('suctHold', '흡인·회전 제거 (10~15초 꾹)', '10초 후 떼기 · 15초 초과 −2', 'ets-suct-hold'));
      h += '<div class="ets-chip ets-bpchip" style="left:auto;right:2%;top:2%;">⏱ <b id="ets-suct-val">' + secText(su.elapsed) + '</b>초 · 10~15초 이내</div>';
      if (su.done && !su.secretion) h += dhot('ets-suct-sec', null, ZS.suction.sec[0], ZS.suction.sec[1], bubInner('🔍', '분비물 양·색·점도 확인', '사찰 결과 확인'), 'ets-bub', '분비물 양·색·점도 확인');
      h += dhot('ets-suct-trap', null, ZS.suction.trap[0], ZS.suction.trap[1], bubInner('🚫', '고정된 채 왕복·당기기', '점막 손상 −2'), 'ets-bub ets-bub-bad' + (su.rotTrap ? ' bad' : ''), '고정·왕복 함정');
    } else if (id === 'reoxy') {
      var rc = S.reoxy, mn = REOXY_MEAS.filter(function (r) { return rc.meas[r[0]]; }).length;
      var rrows = [
        [rc.meas.spo2, 'SpO₂ 측정' + (rc.meas.spo2 ? ' — ' + S.spo2Post + '%' : '')],
        [rc.meas.hr, 'HR·맥박 확인' + (rc.meas.hr ? ' — ' + S.hrPost + '회/분' : '')],
        [rc.meas.breath, '호흡음 재청진'],
        [rc.meas.secretion, '분비물 양·색·점도'],
        [rc.meas.pattern, '호흡양상·피부색(청색증)']
      ];
      if (S.branch !== 'normal' && mn === 5) {
        var actsR = BRANCH_ACT[S.branch];
        var dnR = actsR.filter(function (a) { return rc.act[a[0]]; }).length;
        rrows.push([dnR === actsR.length, '⚠ ' + BRANCH_LABEL[S.branch] + ' 대응·보고 ' + dnR + '/' + actsR.length]);
      }
      h += dockHTML('🔄 재산소화 · 대상자 반응 모니터링', rrows);
      REOXY_MEAS.forEach(function (r) {
        if (rc.meas[r[0]]) return;
        var pp = ZS.reoxy[r[0]];
        var subT = r[0] === 'spo2' ? '흡인 전·후 비교' : r[0] === 'hr' ? '서맥·부정맥 여부' : r[0] === 'breath' ? '천명·거친 호흡음' : r[0] === 'secretion' ? '양·색·점도' : '청색증 확인';
        h += dhot('ets-rech-meas', r[0], pp[0], pp[1], bubInner(RECH_ICON[r[0]], RECH_SHORT[r[0]], subT), 'ets-bub', r[1]);
      });
      if (mn === 5) {
        if (S.branch !== 'normal') {
          var nextA = BRANCH_ACT[S.branch].filter(function (a) { return !rc.act[a[0]]; })[0];
          if (nextA) h += dhot('ets-rech-act', nextA[0], ZS.reoxy.act[0], ZS.reoxy.act[1], bubInner(ACT_ICON[nextA[0]] || '⚠', ACT_SHORT[nextA[0]] || nextA[1], '이상 반응 대응·보고'), 'ets-bub', nextA[1]);
          h += dhot('ets-rech-trap', null, ZS.reoxy.trap[0], ZS.reoxy.trap[1], bubInner('🚫', '보고 없이 계속 흡인', '−2'), 'ets-bub ets-bub-bad' + (rc.trap ? ' bad' : ''), '보고 누락 함정');
        } else {
          h += dhot('ets-rech-trap', null, ZS.reoxy.trap[0], ZS.reoxy.trap[1], bubInner('🚫', '확인 없이 흡인 종료', '−2'), 'ets-bub ets-bub-bad' + (rc.trap ? ' bad' : ''), '확인 없이 종료 함정');
        }
      }
    } else if (id === 'flush') {
      var fl = S.flush;
      h += dockHTML('💧 카테터 세척 · 휴식(30~60초) 후 재흡인', [
        [fl.wash, '멸균 생리식염수로 카테터 세척'],
        [fl.obs, '분비물 양·색·점도 관찰'],
        [fl.rest, '30~60초 휴식 · 100% 산소 공급'],
        [fl.limit, '재흡인 20~30초 간격 · 3~4회 이내']
      ], (fl.wash && fl.obs && !fl.rest) ? holdBtn('flushRest', '30~60초 휴식·100% 산소 (0.9초 꾹)', '누르고 있기') : '');
      if (!fl.wash) h += dhot('ets-flush-wash', null, ZS.flush.act[0], ZS.flush.act[1], bubInner('💧', '생리식염수 세척', '카테터 통과·세척'), 'ets-bub', '생리식염수 세척');
      else if (!fl.obs) h += dhot('ets-flush-obs', null, ZS.flush.act[0], ZS.flush.act[1], bubInner('🔍', '분비물 양·색·점도 관찰', '통과한 분비물 확인'), 'ets-bub', '분비물 양·색·점도 관찰');
      else if (fl.rest && !fl.limit) h += dhot('ets-flush-limit', null, ZS.flush.act[0], ZS.flush.act[1], bubInner('🔁', '재흡인 3~4회 이내', '20~30초 간격'), 'ets-bub', '재흡인 3~4회 이내');
      h += dhot('ets-flush-trap', null, ZS.flush.trap[0], ZS.flush.trap[1], bubInner('🚫', '휴식 없이 연속 흡인', '−2'), 'ets-bub ets-bub-bad' + (fl.nowTrap ? ' bad' : ''), '연속 흡인 함정');
    } else if (id === 'finish') {
      var fi = S.finish;
      h += dockHTML('🧺 분리 · 폐기물 · 최종 확인 · 마무리 손위생', [
        [fi.rows.disconnect, '카테터·흡인관 분리 · 흡인기 전원 끄기'],
        [fi.rows.glove, '장갑 안쪽으로 말아 벗기'],
        [fi.rows.waste, '의료폐기물통 분리배출'],
        [fi.rows.assess, '호흡음·SpO₂ 최종 확인'],
        [fi.rows.position, '체위 편안히 · 호출벨'],
        [fi.rows.tidy, '기관내관 커프·고정 확인 · 정리'],
        [S.hygList.fin.count > 0, '마무리 손위생 (상단 손소독제)']
      ]);
      if (!fi.rows.disconnect) h += dhot('ets-fin-item', 'disconnect', ZS.finish.disconnect[0], ZS.finish.disconnect[1], bubInner('✂️', '분리·전원 끄기', '흡인기 전원 끄기'), 'ets-bub', '카테터·흡인관 분리 · 흡인기 전원 끄기');
      if (!fi.rows.glove) h += dhot('ets-fin-item', 'glove', ZS.finish.glove[0], ZS.finish.glove[1], bubInner('🧤', '장갑 말아 벗기', '안쪽으로 말아서'), 'ets-bub', '장갑 안쪽으로 말아 벗기');
      if (!fi.rows.waste) h += dhot('ets-fin-item', 'waste', ZS.finish.waste[0], ZS.finish.waste[1], bubInner('🗑', '의료폐기물 분리배출', '카테터·장갑'), 'ets-bub', '의료폐기물통 분리배출');
      if (!fi.rows.assess) h += dhot('ets-fin-item', 'assess', ZS.finish.assess[0], ZS.finish.assess[1], bubInner('🩺', '최종 확인', '호흡음·SpO₂ ' + S.spo2Post + '%'), 'ets-bub', '호흡음·SpO₂ 최종 확인');
      if (!fi.rows.position) h += dhot('ets-fin-item', 'position', ZS.finish.position[0], ZS.finish.position[1], bubInner('🔔', '체위·호출벨', '편안히·손 닿는 곳'), 'ets-bub', '체위·호출벨');
      if (!fi.rows.tidy) h += dhot('ets-fin-item', 'tidy', ZS.finish.tidy[0], ZS.finish.tidy[1], bubInner('🛏', '커프·고정 확인', '물품 정리'), 'ets-bub', '기관내관 커프·고정 확인 · 정리');
      h += dhot('ets-fin-trap', null, ZS.finish.trap[0], ZS.finish.trap[1], bubInner('🚫', '일반 쓰레기통', '오분리 −2'), 'ets-bub ets-bub-bad' + (fi.trap ? ' bad' : ''), '폐기물 오분리 함정');
    } else if (id === 'recordstep') {
      h += dockHTML('🗒 간호기록지 작성', [[false, '기록지 열어 작성하기']]);
      h += '<div class="ets-chip ets-bpchip" style="left:auto;right:2%;top:2%;">SpO₂ ' + S.spo2Init + '→' + S.spo2Post + '% · ' + flowText(S.pressTarget) + ' mmHg · ' + esc(S.cathFr) + '</div>';
    }
    M.refs.ov.innerHTML = h;
  }
  function paintTray() {
    if (!M) return;
    var id = curStep().id;
    var list = M.refs.trayList; list.innerHTML = ''; list.classList.remove('single');
    if (id === 'prep') {
      M.refs.tray.classList.remove('hidden');
      M.refs.trayTitle.textContent = '필요한 물품'; M.refs.traySub.textContent = '눌러서 선택하세요 (함정 주의)';
      S.items.forEach(function (it) {
        var on = !!S.prep.selMap[it.i], bad = S.prep.wrong.indexOf(it.i) >= 0;
        var badTxt = bad ? '불필요' : (on ? '담음' : '');
        list.insertAdjacentHTML('beforeend', '<button type="button" class="ets-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else if (id === 'position') {
      M.refs.tray.classList.remove('hidden');
      M.refs.trayTitle.textContent = '보호구'; M.refs.traySub.textContent = '간호사의 해당 부위(점선 원)로 끌어다 착용';
      PPE_LIST.forEach(function (e) {
        var done = S.position.ppe[e[0]]; var armed = S.armed === ('ppe:' + e[0]);
        list.insertAdjacentHTML('beforeend', '<button type="button" class="ets-tray-item' + (armed ? ' armed' : (done ? ' sel' : '')) + '" data-tool="ppe" data-k="' + e[0] + '"><span class="tic">' + ic(e[0]) + '</span><b>' + esc(e[1]) + '</b><small>' + (done ? '착용 ✓' : '') + '</small></button>');
      });
    } else if (id === 'preoxy') {
      M.refs.tray.classList.remove('hidden');
      M.refs.trayTitle.textContent = '100% 산소'; M.refs.traySub.textContent = '대상자 얼굴(점선 원)로 끌어다 적용';
      PREOXY_LIST.forEach(function (e) {
        var done = S.preoxy.apply && S.preoxy.traps.ambu === undefined ? S.preoxy.apply : false; var armed = S.armed === ('ambu:' + e[0]);
        list.insertAdjacentHTML('beforeend', '<button type="button" class="ets-tray-item' + (armed ? ' armed' : (done ? ' sel' : '')) + '" data-tool="preoxy" data-k="' + e[0] + '"><span class="tic">' + ic('ambu') + '</span><b>' + esc(e[1]) + '</b><small>' + (done ? '적용 ✓' : '') + '</small></button>');
      });
    } else if (id === 'glove') {
      M.refs.tray.classList.remove('hidden');
      M.refs.trayTitle.textContent = '생리식염수'; M.refs.traySub.textContent = '무균 용기(점선 원)로 끌어다 놓으세요';
      SALINE_LIST.forEach(function (e) {
        var done = S.glove.saline; var armed = S.armed === ('saline:' + e[0]);
        list.insertAdjacentHTML('beforeend', '<button type="button" class="ets-tray-item' + (armed ? ' armed' : (done ? ' sel' : '')) + '" data-tool="saline" data-k="' + e[0] + '"><span class="tic">' + ic('saline') + '</span><b>' + esc(e[1]) + '</b><small>' + (done ? '통과 ✓' : '') + '</small></button>');
      });
    } else if (id === 'insert') {
      M.refs.tray.classList.remove('hidden');
      M.refs.trayTitle.textContent = '흡인 카테터'; M.refs.traySub.textContent = '기관내관(점선 원)으로 끌어다 삽입';
      CATH_LIST.forEach(function (e) {
        var done = S.insert.inserted; var armed = S.armed === ('insert:' + e[0]);
        list.insertAdjacentHTML('beforeend', '<button type="button" class="ets-tray-item' + (armed ? ' armed' : (done ? ' sel' : '')) + '" data-tool="insert" data-k="' + e[0] + '"><span class="tic">' + ic('catheter') + '</span><b>' + esc(e[1]) + '</b><small>' + (done ? '삽입 ✓' : '') + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function checkReady() { var c = S.check; return S.hygList.main.count > 0 && c.openQ === 'open' && c.matched && c.explained && c.rxcheck && c.breath && c.spo2chk && c.vscheck; }
  function positionReady() { var p = S.position; return p.posOk && p.ppe.mask && p.ppe.goggles && p.ppe.gown && p.ptouched && p.pval >= S.pressLo && p.pval <= S.pressHi && p.tipcheck; }
  function preoxyReady() { var px = S.preoxy; return px.apply && px.supply && px.spo2 && px.plan; }
  function gloveReady() { var gl = S.glove; return gl.glove && gl.connect && gl.saline && gl.length; }
  function insertReady() { var ins = S.insert; return ins.measure && ins.inserted && ins.advance && ins.retreat && ins.smooth; }
  function suctReady() { var su = S.suct; return su.done && su.elapsed >= 1 && su.secretion; }
  function reoxyReady() {
    var rc = S.reoxy;
    if (!REOXY_MEAS.every(function (r) { return rc.meas[r[0]]; })) return false;
    if (S.branch !== 'normal') return BRANCH_ACT[S.branch].every(function (r) { return rc.act[r[0]]; });
    return true;
  }
  function flushReady() { var fl = S.flush; return fl.wash && fl.obs && fl.rest && fl.limit; }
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
    if (S.hold) tickHold(dt);
    M.raf = requestAnimationFrame(loop);
  }

  /* ═══════════════════════════════════════════════════════════════
     단계 전환 · 완료 · 결과
     ═══════════════════════════════════════════════════════════════ */
  function enterStep(i) {
    i = clamp(Number(i) || 0, 0, 10);
    S.stepIdx = i; S.phase = i === 0 ? 'prep' : 'run'; S.armed = null; S.drag = null; S.hold = null; S.holdP = {}; S.emrOpen = false; S.complete = null;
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
    S.emrOpen = false; S._hygKey = null; S.drag = null; S.armed = null; S.hold = null;
    M.guardArmed = true; S._guardArmed = true; pushHistoryGuard();
    paintAll();
  }

  /* ═══════════════════════════════════════════════════════════════
     직접 조작 — 드롭 · 구역 탭 · 홀드 · 슬라이더
     ═══════════════════════════════════════════════════════════════ */
  function near(x, y, px, py, r) { return Math.hypot(x - px, y - py) <= r; }
  /* ── 2/11 check ── */
  function applyCheckRx() {
    var c = S.check;
    if (c.matched) return;
    c.matched = true; S.armed = null; fx('drop');
    toast('입원팔찌 ↔ 처방지 성명·등록번호 대조 일치 ✓', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyCheckAct(k) {
    var c = S.check;
    if (k === 'rx') { if (c.rxcheck) return; c.rxcheck = true; fx('tap'); toast('흡인 처방 확인 ✓ — ' + rxSummary(), 'ok'); }
    else if (k === 'breath') { if (c.breath) return; c.breath = true; fx('tap'); toast('호흡음·호흡양상 사정 ✓ — 거친·그르렁 호흡음, 분비물로 인한 SpO₂ 저하', 'ok'); }
    else if (k === 'spo2') { if (c.spo2chk) return; c.spo2chk = true; fx('tap'); toast('SpO₂ 기준값 확인 ✓ — ' + S.spo2Init + '%' + (S.spo2Init < 95 ? ' (95% 미만 저산소)' : '') + ' · HR ' + S.hrInit + ' · RR ' + S.rrInit, S.spo2Init < 95 ? 'warn' : 'ok'); }
    else if (k === 'vs') { if (c.vscheck) return; c.vscheck = true; fx('tap'); toast('활력징후·기관내관 확인 ✓ — HR ' + S.hrInit + ' · RR ' + S.rrInit + ' · BP ' + S.sysInit + '/' + S.diaInit + ' · 커프·고정 양호', 'ok'); }
    paintOverlay(); paintCta(); instRefresh();
  }
  /* ── 3/11 position ── */
  function applyPPE(kind, zk) {
    var p = S.position;
    if (kind !== zk) {
      toast(kind === 'mask' ? '마스크는 간호사의 얼굴(코·입) 부위로 끌어다 놓으세요' : kind === 'goggles' ? '보안경은 간호사의 눈 부위로 끌어다 놓으세요' : '가운은 간호사의 몸통 부위로 끌어다 놓으세요', 'info');
      return;
    }
    if (p.ppe[kind]) return;
    p.ppe[kind] = true; S.armed = null; fx('drop');
    toast(kind === 'mask' ? '마스크 착용 ✓ — 비말·분비물 노출 예방' : kind === 'goggles' ? '보안경 착용 ✓ — 점액·분비물로부터 눈 보호' : '가운 착용 ✓ — 오염 방지', 'ok');
    paintTray(); paintOverlay(); paintCta(); instRefresh();
  }
  function applyPosTip() {
    var p = S.position; if (p.tipcheck) return;
    if (!(p.ppe.mask && p.ppe.goggles && p.ppe.gown)) { toast('먼저 보호구(마스크·보안경·가운)를 착용하세요', 'info'); return; }
    if (!(p.ptouched && p.pval >= S.pressLo && p.pval <= S.pressHi)) { toast('먼저 흡인압을 ' + S.pressLo + '~' + S.pressHi + ' mmHg로 맞추세요', 'info'); return; }
    p.tipcheck = true; fx('tap');
    toast('끝단을 막아 음압 작동 확인 ✓ — ' + flowText(p.pval) + ' mmHg로 바늘이 올라옵니다', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  /* ── 4/11 preoxy ── */
  function applyPreoxyApply() {
    var px = S.preoxy; if (px.apply) return;
    px.apply = true; S.armed = null; fx('drop');
    toast('Ambu bag 100% O₂ 적용 ✓ — 마스크를 대상자 얼굴에 밀착', 'ok');
    paintTray(); paintOverlay(); paintCta(); instRefresh();
  }
  function applyPreoxyTrap(kind) {
    var px = S.preoxy; px.traps[kind] = true;
    if (kind === 'room') addErr('preoxy-room', '과산소화 누락 — 실내 공기로 두면 흡인 중 저산소 위험이 큽니다. 흡인 전 100% 산소를 공급합니다 (−2)', 'preoxy-room', 2);
    else addErr('preoxy-skip', '과산소화 누락 — 흡인 전 100% 산소로 과산소화하지 않으면 저산소 위험 −2!', 'preoxy-skip', 2);
    paintOverlay(); instRefresh();
  }
  function applyPreoxyAct(k) {
    var px = S.preoxy;
    if (k === 'spo2') { if (px.spo2 || !px.supply) return; px.spo2 = true; fx('tap'); toast('SpO₂ 상승 확인 ✓ — ' + S.spo2Init + '→' + Math.max(95, S.spo2Init + 5) + '% (≥95%)', 'ok'); }
    else if (k === 'plan') { if (px.plan || !px.spo2) return; px.plan = true; fx('tap'); toast('흡인 전·후 과산소화 계획 ✓ — 저산소증 예방', 'ok'); }
    paintOverlay(); paintCta(); instRefresh();
  }
  /* ── 5/11 glove ── */
  function applyGloveWear() {
    var gl = S.glove; if (gl.glove) return;
    gl.glove = true; fx('tap');
    toast('멸균 장갑 착용 ✓ — 우세손은 카테터 전용(멸균 유지), 비우세손으로 연결부 조작', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyGloveConnect() {
    var gl = S.glove; if (!gl.glove || gl.connect) return;
    gl.connect = true; fx('tap'); toast('흡인관–카테터 연결 ✓ — 비우세손으로 조작', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyGloveSaline() {
    var gl = S.glove; if (!gl.connect || gl.saline) return;
    gl.saline = true; S.armed = null; fx('drop');
    toast('멸균 생리식염수 통과 ✓ — 개통성 확인·윤활', 'ok');
    paintTray(); paintOverlay(); paintCta(); instRefresh();
  }
  function applyGloveLength() {
    var gl = S.glove; if (!gl.saline || gl.length) return;
    gl.length = true; fx('tap');
    toast('삽입 길이 확인 ✓ — 기관내관 길이만큼(약 22~23cm), 1~2cm 후퇴 여유', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyGloveTrap() {
    S.glove.contamTrap = true;
    addErr('glove-contam', '우세손 오염 — 멸균 장갑을 낀 우세손으로 베드·흡인기 연결부를 만지면 오염됩니다. 우세손은 카테터 전용으로 멸균을 유지합니다 (−2)', 'glove-contam', 2);
    paintOverlay(); instRefresh();
  }
  /* ── 6/11 insert ── */
  function applyInsertMeasure() {
    var ins = S.insert; if (ins.measure) return;
    ins.measure = true; fx('tap');
    toast('삽입 길이 측정 ✓ — 기관내관 길이만큼(약 22~23cm) · 카테터 ' + S.cathFr, 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyInsertZone(zk) {
    var ins = S.insert; if (zk !== 'ett' || !ins.measure || ins.inserted) return;
    ins.inserted = true; S.armed = null; fx('drop');
    toast('흡인 카테터 삽입 ✓ — 엄지 떼고 음압 없이 부드럽게', 'ok');
    paintTray(); paintOverlay(); paintCta(); instRefresh();
  }
  function applyInsertTrap() {
    S.insert.suctionTrap = true;
    addErr('insert-suction', '삽입 중 음압 적용 — 음압을 걸며 삽입하면 기관 점막 손상·저산소를 일으킵니다. 삽입은 음압 없이, 제거할 때만 음압을 겁니다 (−2)', 'insert-suction', 2);
    paintOverlay(); instRefresh();
  }
  /* ── 7/11 suction ── */
  function applySuctSec() {
    var su = S.suct; if (!su.done || su.secretion) return;
    su.secretion = true; fx('tap'); toast('분비물 양·색·점도 확인 ✓ — ' + secDescOf(), 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applySuctTrap() {
    S.suct.rotTrap = true;
    addErr('suct-fixed', '고정된 채 왕복·당기기 — 카테터를 회전시키며 제거해야 점막 손상을 막고 분비물이 제거됩니다 (−2)', 'suct-fixed', 2);
    paintOverlay(); instRefresh();
  }
  /* ── 8/11 reoxy ── */
  function applyRechMeas(k) {
    var rc = S.reoxy; if (rc.meas[k]) return;
    rc.meas[k] = true; fx('tap');
    if (k === 'spo2') toast('흡인 후 SpO₂ ' + S.spo2Post + '%' + (S.branch === 'normal' ? ' — 상승' : (S.branch === 'brady' ? ' — ⚠ HR 저하 동반' : (S.branch === 'bleed' ? ' — 확인' : ' — ⚠ 주의'))), S.branch === 'normal' ? 'ok' : 'warn');
    else if (k === 'hr') toast('흡인 후 HR ' + S.hrPost + '회/분' + (S.branch === 'normal' ? ' — 안정' : (S.branch === 'brady' ? ' — ⚠ 서맥·부정맥' : ' — ⚠ 주의')), S.branch === 'normal' ? 'ok' : 'warn');
    else if (k === 'breath') toast('호흡음 재청진 — ' + (S.branch === 'spasm' ? '쌕쌕거리는 천명음·기침 발작' : (S.branch === 'normal' ? '깨끗해짐' : '거친·그르렁 호흡음')), S.branch === 'normal' ? 'ok' : 'warn');
    else if (k === 'secretion') toast('분비물 양·색·점도 확인 — ' + secDescOf(), S.branch === 'bleed' ? 'warn' : 'ok');
    else toast('호흡양상·피부색 확인 ✓ — ' + (S.branch === 'desat' ? '호흡수 증가·SpO₂ 급락' : '청색증 없음'), S.branch === 'desat' ? 'warn' : 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyRechAct(k) {
    var rc = S.reoxy; if (rc.act[k]) return;
    rc.act[k] = true; fx('tap');
    var acts = BRANCH_ACT[S.branch] || [];
    var row = acts.filter(function (a) { return a[0] === k; })[0];
    toast('이상 반응 대응 ✓ — ' + (row ? row[1] : k), 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyRechTrap() {
    S.reoxy.trap = true;
    if (S.branch !== 'normal') addErr('reoxy-noreport', '이상 반응(' + BRANCH_LABEL[S.branch] + ')을 보고하지 않고 계속 흡인하면 위험합니다 — 즉시 중단·100% 산소·담당 의료진에게 보고해야 합니다 (−2)', 'reoxy-noreport', 2);
    else addErr('reoxy-trap', 'SpO₂·호흡음을 확인하지 않고 흡인을 종료하면 이상 반응을 놓칩니다 (−2)', 'reoxy-trap', 2);
    paintOverlay(); instRefresh();
  }
  /* ── 9/11 flush ── */
  function applyFlushWash() {
    var fl = S.flush; if (fl.wash) return;
    fl.wash = true; fx('tap'); toast('멸균 생리식염수로 카테터 세척 ✓ — 통과시켜 세척', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyFlushObs() {
    var fl = S.flush; if (!fl.wash || fl.obs) return;
    fl.obs = true; fx('tap'); toast('분비물 양·색·점도 관찰 ✓ — ' + secDescOf(), 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyFlushLimit() {
    var fl = S.flush; if (!fl.rest || fl.limit) return;
    fl.limit = true; fx('tap'); toast('재흡인 20~30초 간격·3~4회 이내 확인 ✓', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyFlushTrap() {
    S.flush.nowTrap = true;
    addErr('flush-now', '연속 무휴식 흡인 — 재흡인 전 30~60초 휴식과 100% 산소 공급이 필요합니다 (−2)', 'flush-now', 2);
    paintOverlay(); instRefresh();
  }
  /* ── 10/11 finish ── */
  function applyFinRow(k) {
    var fi = S.finish; if (fi.rows[k]) return;
    fi.rows[k] = true; fx('tap');
    toast(k === 'disconnect' ? '카테터·흡인관 분리 · 흡인기 전원 끄기 ✓' : k === 'glove' ? '장갑을 안쪽으로 말아 벗기 ✓' : k === 'waste' ? '사용한 카테터·장갑·세척액 → 의료폐기물통 분리배출 ✓' : k === 'assess' ? '호흡음·SpO₂ 최종 확인 ✓ — SpO₂ ' + S.spo2Post + '% · HR ' + S.hrPost + '회/분' : k === 'position' ? '체위 편안히 · 호출벨을 손 닿는 곳에 ✓' : '기관내관 커프·고정 확인 · 물품 정리 ✓', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyFinTrap() {
    S.finish.trap = true;
    addErr('fin-waste', '폐기물 오분리 — 사용한 카테터·장갑·세척액은 의료폐기물통에 분리배출해야 합니다. 일반 쓰레기통에 버리면 감염·오분리 (−2)', 'fin-waste', 2);
    paintOverlay(); instRefresh();
  }
  function dropAt(uv, key) {
    var id = curStep().id, sp = stageXY(uv);
    if (id === 'check' && key === 'band') {
      if (near(sp.x, sp.y, ZS.check.rx[0], ZS.check.rx[1], 58)) { applyCheckRx(); return; }
      toast('입원팔찌를 처방지의 [성명·등록번호 대조] 칸으로 끌어다 대조하세요', 'info'); return;
    }
    if (id === 'position' && key.indexOf('ppe:') === 0) {
      var pk = key.slice(4); if (S.position.ppe[pk]) { toast('이미 착용했어요', 'info'); return; }
      if (near(sp.x, sp.y, ZS.position.mask[0], ZS.position.mask[1], 48)) { applyPPE(pk, 'mask'); return; }
      if (near(sp.x, sp.y, ZS.position.goggles[0], ZS.position.goggles[1], 48)) { applyPPE(pk, 'goggles'); return; }
      if (near(sp.x, sp.y, ZS.position.gown[0], ZS.position.gown[1], 56)) { applyPPE(pk, 'gown'); return; }
      toast('간호사의 해당 부위(점선 원)로 끌어다 놓으세요', 'info'); return;
    }
    if (id === 'preoxy' && key === 'ambu:ambu') {
      if (S.preoxy.apply) { toast('이미 100% 산소를 적용했어요', 'info'); return; }
      if (near(sp.x, sp.y, ZS.preoxy.face[0], ZS.preoxy.face[1], 52)) { applyPreoxyApply(); return; }
      toast('Ambu bag 마스크를 대상자 얼굴(점선 원)로 끌어다 놓으세요', 'info'); return;
    }
    if (id === 'glove' && key === 'saline:saline') {
      if (S.glove.saline) { toast('이미 생리식염수를 통과시켰어요', 'info'); return; }
      if (!S.glove.connect) { toast('먼저 멸균 장갑 착용·흡인관–카테터 연결을 마치세요', 'info'); return; }
      if (near(sp.x, sp.y, ZS.glove.cup[0], ZS.glove.cup[1], 46)) { applyGloveSaline(); return; }
      toast('멸균 생리식염수를 무균 용기(점선 원)로 끌어다 놓으세요', 'info'); return;
    }
    if (id === 'insert' && key === 'insert:catheter') {
      if (S.insert.inserted) { toast('이미 카테터를 삽입했어요', 'info'); return; }
      if (!S.insert.measure) { toast('먼저 [삽입 길이 측정] 버블을 누르세요', 'info'); return; }
      if (near(sp.x, sp.y, ZS.insert.ett[0], ZS.insert.ett[1], 48)) { applyInsertZone('ett'); return; }
      toast('흡인 카테터를 기관내관(점선 원)으로 끌어다 삽입하세요', 'info'); return;
    }
  }
  function handleZoneTap(zk) {
    var id = curStep().id, armed = S.armed;
    if (id === 'position' && (zk === 'mask' || zk === 'goggles' || zk === 'gown')) {
      if (S.position.ppe[zk]) return;
      if (armed !== ('ppe:' + zk)) { toast('트레이에서 [' + (zk === 'mask' ? '마스크' : zk === 'goggles' ? '보안경' : '가운') + ']을(를) 끌어다(또는 눌러 선택 후) 이 부위를 누르세요', 'info'); return; }
      applyPPE(zk, zk); return;
    }
    if (id === 'preoxy' && zk === 'face') {
      if (S.preoxy.apply) return;
      if (armed !== 'ambu:ambu') { toast('트레이의 [Ambu bag]을(를) 끌어다(또는 눌러 선택 후) 얼굴 부위를 누르세요', 'info'); return; }
      applyPreoxyApply(); return;
    }
    if (id === 'glove' && zk === 'cup') {
      if (S.glove.saline) return;
      if (armed !== 'saline:saline') { toast('트레이의 [멸균 생리식염수]를 끌어다(또는 눌러 선택 후) 무균 용기를 누르세요', 'info'); return; }
      applyGloveSaline(); return;
    }
    if (id === 'insert' && zk === 'ett') {
      if (S.insert.inserted) return;
      if (armed !== 'insert:catheter') { toast('트레이의 [멸균 흡인 카테터]를 끌어다(또는 눌러 선택 후) 기관내관을 누르세요', 'info'); return; }
      applyInsertZone('ett'); return;
    }
  }
  function ghostShow(kind, x, y) {
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'ets-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }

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
  function trayItemKey(trIt) {
    var tool = trIt.getAttribute('data-tool'), k = trIt.getAttribute('data-k');
    if (tool === 'ppe') return 'ppe:' + k;
    if (tool === 'preoxy') return 'ambu:' + k;
    if (tool === 'saline') return 'saline:' + k;
    if (tool === 'insert') return 'insert:' + k;
    return '';
  }
  function itemIconOf(k) {
    if (k === 'band') return 'band';
    if (k.indexOf('ppe:') === 0) return k.slice(4);
    if (k.indexOf('ambu:') === 0) return 'ambu';
    if (k.indexOf('saline:') === 0) return 'saline';
    if (k.indexOf('insert:') === 0) return 'catheter';
    return 'box';
  }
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
    /* ── 트레이 항목 (드래그 소스) ── */
    var trIt = t.closest && t.closest('.ets-tray-item');
    if (trIt) {
      if (S.complete) return;
      if (trIt.getAttribute('data-tool') === 'item') return;
      var tk = trayItemKey(trIt);
      if (!tk) return;
      S.drag = { mode: 'tray', key: tk, icon: itemIconOf(tk), x0: e.clientX, y0: e.clientY, moved: false };
      return;
    }
    /* ── 홀드 버튼 ── */
    var hb = t.closest && t.closest('[data-hold]');
    if (hb) {
      if (S.complete || S.hold) return;
      var hk = hb.getAttribute('data-hold');
      if (!holdAllowed(hk)) { holdDenied(hk); return; }
      S.hold = { k: hk }; S.holdP[hk] = 0; hb.classList.add('holding'); updateHoldBars(hk, 0);
      M._holdDown = { x: e.clientX, y: e.clientY, at: performance.now() };
      try { e.preventDefault(); } catch (erH) {}
      return;
    }
    /* ── 드래그 아이템 (무대) ── */
    var di = t.closest && t.closest('.ets-ditem');
    if (di) {
      if (S.complete) return;
      var dk = di.getAttribute('data-drag');
      S.drag = { mode: 'ditem', k: dk, icon: itemIconOf(dk), x0: e.clientX, y0: e.clientY, moved: false };
      try { e.preventDefault(); } catch (erD) {}
      return;
    }
    /* ── 슬라이더 ── */
    var trk = t.closest && t.closest('.sl-track');
    if (trk) {
      var slk = trk.getAttribute('data-key');
      S.drag = { mode: 'slider', key: slk };
      setSliderFromClient(slk, e.clientX);
      try { e.preventDefault(); } catch (erSl) {}
      return;
    }
    if (t.closest && t.closest('[data-act]')) {
      var tapEl = t.closest('[data-act]');
      if (S && e.pointerType && e.pointerType !== 'mouse') S._tapAct = { el: tapEl, x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
      return;
    }
  }
  function onPointerMoveWin(e) {
    if (!M || !S) return;
    if (S.drag && S.drag.mode === 'hyg') { hygMove(e.clientX, e.clientY); return; }
    if (!S.drag) return;
    var d = S.drag;
    if (d.mode === 'tray') {
      if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) { d.moved = true; ghostShow(d.icon, e.clientX, e.clientY); }
      if (d.moved) ghostShow(d.icon, e.clientX, e.clientY);
      return;
    }
    if (d.mode === 'ditem') {
      if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) { d.moved = true; ghostShow(d.icon, e.clientX, e.clientY); }
      if (d.moved) ghostShow(d.icon, e.clientX, e.clientY);
      return;
    }
    if (d.mode === 'slider') { setSliderFromClient(d.key, e.clientX); return; }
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
      }
    }
    if (S.hold) {
      var hk0 = S.hold.k;
      if (holdAllowed(hk0)) holdRelease(false); else holdRelease(true);
    }
    if (M._holdDown) {
      var hd = M._holdDown; M._holdDown = null;
      M._lastTap = { x: hd.x, y: hd.y, at: performance.now() };
      M._supUntil = performance.now() + 450;
    }
    var d = S.drag; if (!d) return;
    var uv = uvFromClient(e.clientX, e.clientY);
    S.drag = null;
    if (d.mode === 'slider') { paintOverlay(); paintCta(); instRefresh(); return; }
    if (d.mode === 'ditem') {
      ghostHide();
      if (d.moved) M._supUntil = performance.now() + 260;
      if (d.moved && uv && inFrame(uv, 0.03)) dropAt(uv, d.k);
      return;
    }
    if (d.mode === 'tray') {
      ghostHide();
      if (d.moved) {
        M._supUntil = performance.now() + 240;
        if (uv && inFrame(uv, 0.03)) dropAt(uv, d.key);
      }
      return;
    }
  }
  function onInputRoot(e) {
    var t = e.target; if (!t) return;
    if (t.id === 'ets-rec-note' && S.record) { S.record.note = t.value; return; }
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
    var di = e.target.closest && e.target.closest('.ets-ditem');
    if (di) {
      if (S.complete) return;
      var dk = di.getAttribute('data-drag');
      S.armed = (S.armed === dk) ? null : dk; fx('tap');
      paintOverlay(); instRefresh(); return;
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
      var tk = trayItemKey(trIt);
      if (tk) {
        S.armed = (S.armed === tk) ? null : tk; fx('tap');
        paintTray(); paintOverlay(); instRefresh();
        return;
      }
    }
    if (S.armed && e.target.closest && e.target.closest('#ets-frame')) {
      var uv = uvFromClient(e.clientX, e.clientY);
      if (uv) { dropAt(uv, S.armed); return; }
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
      if (id === 'finish') openHyg('fin', mth);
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
    /* ── 무대 구역 탭(드롭존) ── */
    if (act === 'ets-zone') { if (!S.done) handleZoneTap(el.getAttribute('data-k')); return; }

    /* ── 2/11 손위생·대상자 확인·처방 확인·호흡음 사정 ── */
    if (act === 'ets-cq') {
      if (id !== 'check') return;
      var qk = el.getAttribute('data-k');
      if (qk === 'closed') {
        S.check.openQ = 'closed'; S.check.trapClosed = true;
        addErr('closed-q', '폐쇄형 질문은 대상자 확인 오류를 줄 수 있습니다 — “성함이 어떻게 되세요?”로 개방형 질문을 하세요 (−2)', 'closed-q', 2);
        paintOverlay(); instRefresh(); return;
      }
      S.check.openQ = 'open'; fx('tap');
      toast('개방형 질문 ✓ — “성함이 어떻게 되세요?”', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ets-check-act') { if (id !== 'check') return; applyCheckAct(el.getAttribute('data-k')); return; }
    if (act === 'ets-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '손위생 전 대상자 확인 — 손위생(6단계)을 먼저 수행하세요 (−2)', 'check-hyg', 2); return; }
      if (S.check.openQ !== 'open') { addErr('check-ask', '대상자 확인 누락 — 이름을 개방형으로 질문해야 합니다 (−2)', 'check-ask', 2); return; }
      if (!S.check.matched) { addErr('check-wri', '입원팔찌↔처방(EMR) 대조 누락 — 처방지 칸으로 팔찌를 끌어다 대조해야 합니다 (−2)', 'check-wri', 2); return; }
      if (!S.check.explained) { addErr('check-explain', '대상자에게 목적·절차 설명 누락 (−2)', 'check-explain', 2); return; }
      if (!S.check.rxcheck) { addErr('check-rx', '흡인 처방(Endotracheal suction·흡인압) 확인 누락 — 처방 확인 버블을 눌러야 합니다 (−2)', 'check-rx', 2); return; }
      if (!S.check.breath) { addErr('check-breath', '호흡음·호흡양상 사정 누락 — 청진으로 분비물·거친 호흡음을 확인해야 합니다 (−2)', 'check-breath', 2); return; }
      if (!S.check.spo2chk) { addErr('check-spo2', 'SpO₂ 기준값 측정 누락 — SpO₂ 측정기로 확인해야 합니다 (−2)', 'check-spo2', 2); return; }
      if (!S.check.vscheck) { addErr('check-vs', '활력징후·기관내관 커프·고정 확인 누락 (−2)', 'check-vs', 2); return; }
      completeStep('손위생·대상자 확인·처방 확인·호흡음 사정 완료'); return;
    }
    /* ── 3/11 체위·보호구·흡인압 설정 ── */
    if (act === 'ets-pos-tip') { if (id !== 'position') return; applyPosTip(); return; }
    if (act === 'ets-pos-done') {
      if (id !== 'position') return;
      if (!S.position.posOk) { addErr('pos-miss', '체위 취하기 누락 — 반좌위(상체 30~45°)로 돕습니다 (−2)', 'pos-miss', 2); return; }
      var ppeMiss = !S.position.ppe.mask ? '마스크' : (!S.position.ppe.goggles ? '보안경' : (!S.position.ppe.gown ? '가운' : ''));
      if (ppeMiss) { addErr('ppe-miss', '보호구 착용 누락 — ' + ppeMiss + ' (−2)', 'ppe-miss', 2); return; }
      var p0 = S.position;
      if (!p0.ptouched) { addErr('press-miss', '흡인압 설정 누락 — ' + S.pressGroup + ' ' + S.pressLo + '~' + S.pressHi + ' mmHg로 설정해야 합니다 (−2)', 'press-miss', 2); return; }
      if (p0.pval > S.pressHi) { addErr('press-high-done', '과도한 고압 — ' + S.pressGroup + ' 흡인압 ' + S.pressLo + '~' + S.pressHi + ' mmHg를 초과했습니다. 점막 손상 위험 (−2)', 'press-high-done', 2); return; }
      if (p0.pval < S.pressLo) { addErr('press-low', '흡인압이 너무 낮습니다 — ' + S.pressGroup + ' ' + S.pressLo + '~' + S.pressHi + ' mmHg로 맞춰야 분비물이 제거됩니다 (−2)', 'press-low', 2); return; }
      if (!p0.tipcheck) { addErr('press-check-miss', '음압 작동 확인 누락 — 흡인 튜브 끝단을 막아 바늘이 올라오는지 확인해야 합니다 (−2)', 'press-check-miss', 2); return; }
      completeStep('체위·보호구·흡인압 완료 — ' + (p0.pos === 'sit' ? '좌위' : '반좌위') + ' · ' + S.pressGroup + ' ' + flowText(p0.pval) + ' mmHg'); return;
    }
    /* ── 4/11 과산소화 ── */
    if (act === 'ets-preoxy-spo2') { if (id !== 'preoxy') return; applyPreoxyAct('spo2'); return; }
    if (act === 'ets-preoxy-plan') { if (id !== 'preoxy') return; applyPreoxyAct('plan'); return; }
    if (act === 'ets-preoxy-trap') { if (id !== 'preoxy') return; applyPreoxyTrap(el.getAttribute('data-k')); return; }
    if (act === 'ets-preoxy-done') {
      if (id !== 'preoxy') return;
      var pxx = S.preoxy;
      if (!pxx.apply) { addErr('preoxy-miss', '과산소화 누락 — 흡인 전 100% 산소(Ambu bag·마스크)로 과산소화해야 합니다 (−2)', 'preoxy-miss', 2); return; }
      if (!pxx.supply) { addErr('preoxy-supply-miss', '100% 산소 30~60초 공급 누락 — 흡인 전 100% 산소를 30~60초 공급합니다 (−2)', 'preoxy-supply-miss', 2); return; }
      if (!pxx.spo2) { addErr('preoxy-spo2-miss', 'SpO₂ 상승(≥95%) 확인 누락 (−2)', 'preoxy-spo2-miss', 2); return; }
      if (!pxx.plan) { addErr('preoxy-plan-miss', '흡인 전·후 과산소화 계획 누락 (−2)', 'preoxy-plan-miss', 2); return; }
      completeStep('과산소화 완료 — 흡인 전 100% 산소 30~60초 · SpO₂ 상승 확인'); return;
    }
    /* ── 5/11 멸균 장갑·카테터 연결 ── */
    if (act === 'ets-glove-wear') { if (id !== 'glove') return; applyGloveWear(); return; }
    if (act === 'ets-glove-connect') { if (id !== 'glove') return; applyGloveConnect(); return; }
    if (act === 'ets-glove-length') { if (id !== 'glove') return; applyGloveLength(); return; }
    if (act === 'ets-glove-trap') { if (id !== 'glove') return; applyGloveTrap(); return; }
    if (act === 'ets-glove-done') {
      if (id !== 'glove') return;
      var glx = S.glove;
      if (!glx.glove) { addErr('glove-miss', '멸균 장갑 착용 누락 — 우세손 멸균 유지·비우세손 연결부 조작 (−2)', 'glove-miss', 2); return; }
      if (!glx.connect) { addErr('glove-connect-miss', '흡인관–카테터 연결 누락 — 비우세손으로 연결해야 합니다 (−2)', 'glove-connect-miss', 2); return; }
      if (!glx.saline) { addErr('glove-saline-miss', '멸균 생리식염수 통과 누락 — 개통성 확인·윤활 (−2)', 'glove-saline-miss', 2); return; }
      if (!glx.length) { addErr('glove-length-miss', '삽입 길이 확인 누락 — 기관내관 길이만큼, 1~2cm 후퇴 여유 (−2)', 'glove-length-miss', 2); return; }
      completeStep('멸균 장갑·카테터 연결 완료 — 무균술 유지 · 생리식염수 개통성 확인'); return;
    }
    /* ── 6/11 카테터 삽입 ── */
    if (act === 'ets-insert-measure') { if (id !== 'insert') return; applyInsertMeasure(); return; }
    if (act === 'ets-insert-trap') { if (id !== 'insert') return; applyInsertTrap(); return; }
    if (act === 'ets-insert-done') {
      if (id !== 'insert') return;
      var ins0 = S.insert;
      if (!ins0.measure) { addErr('insert-measure-miss', '삽입 길이 측정 누락 — 기관내관 길이만큼 삽입 길이를 정해야 합니다 (−2)', 'insert-measure-miss', 2); return; }
      if (!ins0.inserted) { addErr('insert-miss', '카테터 삽입 누락 — 기관내관으로 음압 없이 삽입해야 합니다 (−2)', 'insert-miss', 2); return; }
      if (!ins0.advance) { addErr('insert-advance-miss', '삽입 깊이 부족 — 저항이 느껴질 때까지(23cm) 부드럽게 삽입 (−2)', 'insert-advance-miss', 2); return; }
      if (!ins0.retreat) { addErr('insert-retreat-miss', '저항 후 1~2cm 후퇴 누락 — 21~22cm로 후퇴시켜야 합니다 (−2)', 'insert-retreat-miss', 2); return; }
      completeStep('카테터 삽입 완료 — 음압 없이 저항(23cm) → 1~2cm 후퇴(21~22cm)'); return;
    }
    /* ── 7/11 흡인 시행 ── */
    if (act === 'ets-suct-sec') { if (id !== 'suction') return; applySuctSec(); return; }
    if (act === 'ets-suct-trap') { if (id !== 'suction') return; applySuctTrap(); return; }
    if (act === 'ets-suct-done') {
      if (id !== 'suction') return;
      var su0 = S.suct;
      if (!su0.done) { addErr('suct-miss', '흡인 시행 누락 — [흡인·회전 제거]를 10초 이상 눌러 15초 전에 떼야 합니다 (−2)', 'suct-miss', 2); return; }
      if (!su0.secretion) { addErr('suct-sec-miss', '분비물 양·색·점도 관찰 누락 — 흡인 후 분비물 특성을 확인해야 합니다 (−2)', 'suct-sec-miss', 2); return; }
      completeStep('흡인 시행 완료 — ' + secText(su0.elapsed) + '초 · 회전하며 제거' + (su0.over ? ' (15초 초과 주의)' : '')); return;
    }
    /* ── 8/11 재산소화·반응 모니터링 ── */
    if (act === 'ets-rech-meas') { if (id !== 'reoxy') return; applyRechMeas(el.getAttribute('data-k')); return; }
    if (act === 'ets-rech-act') { if (id !== 'reoxy') return; applyRechAct(el.getAttribute('data-k')); return; }
    if (act === 'ets-rech-trap') { if (id !== 'reoxy') return; applyRechTrap(); return; }
    if (act === 'ets-reoxy-done') {
      if (id !== 'reoxy') return;
      var rx0 = S.reoxy;
      var missM = REOXY_MEAS.filter(function (r) { return !rx0.meas[r[0]]; });
      if (missM.length) { addErr('reoxy-meas-miss', '재산소화·모니터링 누락 — ' + missM[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'reoxy-meas-miss', 2); return; }
      if (S.branch !== 'normal') {
        var acts = BRANCH_ACT[S.branch], missAc = acts.filter(function (r) { return !rx0.act[r[0]]; });
        if (missAc.length) { addErr('reoxy-act-miss', '이상 반응(' + BRANCH_LABEL[S.branch] + ') 대응·보고 누락 — ' + missAc[0][1] + ' (−2)', 'reoxy-act-miss', 2); return; }
      }
      completeStep('재산소화·모니터링 완료 — SpO₂ ' + S.spo2Init + '→' + S.spo2Post + '% · HR ' + S.hrInit + '→' + S.hrPost + '회/분' + (S.branch !== 'normal' ? ' · ' + BRANCH_LABEL[S.branch] + ' 대응·보고 ✓' : '')); return;
    }
    /* ── 9/11 카테터 세척·휴식 후 재흡인 ── */
    if (act === 'ets-flush-wash') { if (id !== 'flush') return; applyFlushWash(); return; }
    if (act === 'ets-flush-obs') { if (id !== 'flush') return; applyFlushObs(); return; }
    if (act === 'ets-flush-limit') { if (id !== 'flush') return; applyFlushLimit(); return; }
    if (act === 'ets-flush-trap') { if (id !== 'flush') return; applyFlushTrap(); return; }
    if (act === 'ets-flush-done') {
      if (id !== 'flush') return;
      var flx = S.flush;
      if (!flx.wash) { addErr('flush-wash-miss', '멸균 생리식염수 카테터 세척 누락 (−2)', 'flush-wash-miss', 2); return; }
      if (!flx.obs) { addErr('flush-obs-miss', '분비물 양·색·점도 관찰 누락 (−2)', 'flush-obs-miss', 2); return; }
      if (!flx.rest) { addErr('flush-rest-miss', '30~60초 휴식·100% 산소 공급 누락 — 연속 무휴식 흡인 −2', 'flush-rest-miss', 2); return; }
      if (!flx.limit) { addErr('flush-limit-miss', '재흡인 횟수·간격 확인 누락 — 20~30초 간격·3~4회 이내 (−2)', 'flush-limit-miss', 2); return; }
      completeStep('카테터 세척·휴식 완료 — 멸균 생리식염수 통과 · 30~60초 휴식'); return;
    }
    /* ── 10/11 분리·폐기물·최종 확인·마무리 손위생 ── */
    if (act === 'ets-fin-item') { if (id !== 'finish') return; applyFinRow(el.getAttribute('data-k')); return; }
    if (act === 'ets-fin-trap') { if (id !== 'finish') return; applyFinTrap(); return; }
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
      check: { openQ: c.openQ, trapClosed: !!c.trapClosed, matched: !!c.matched, explained: !!c.explained, rxcheck: !!c.rxcheck, breath: !!c.breath, spo2chk: !!c.spo2chk, vscheck: !!c.vscheck, ready: checkReady() },
      position: { angle: po.angle, pos: po.pos, posOk: !!po.posOk, ppe: Object.assign({}, po.ppe), pval: po.pval, ptouched: !!po.ptouched, tipcheck: !!po.tipcheck, supineTrap: !!po.supineTrap, ready: positionReady() },
      preoxy: { apply: !!px.apply, supply: !!px.supply, spo2: !!px.spo2, plan: !!px.plan, traps: Object.assign({}, px.traps), ready: preoxyReady() },
      glove: { glove: !!gl.glove, connect: !!gl.connect, saline: !!gl.saline, length: !!gl.length, contamTrap: !!gl.contamTrap, ready: gloveReady() },
      insert: { measure: !!ins.measure, inserted: !!ins.inserted, depth: ins.depth, advance: !!ins.advance, retreat: !!ins.retreat, smooth: !!ins.smooth, suctionTrap: !!ins.suctionTrap, ready: insertReady() },
      suct: { done: !!su.done, elapsed: Math.round((su.elapsed || 0) * 100) / 100, elapsedText: secText(su.elapsed), tenReached: !!su.tenReached, over: !!su.over, secretion: !!su.secretion, rotTrap: !!su.rotTrap, ready: suctReady() },
      reoxy: { meas: Object.assign({}, rx.meas), act: Object.assign({}, rx.act), trap: !!rx.trap, ready: reoxyReady() },
      flush: { wash: !!fl.wash, obs: !!fl.obs, rest: !!fl.rest, limit: !!fl.limit, nowTrap: !!fl.nowTrap, ready: flushReady() },
      finish: { rows: Object.assign({}, fi.rows), trap: !!fi.trap, fin: S.hygList.fin.count > 0, ready: finishReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed, hold: S.hold ? S.hold.k : null, holdP: S.holdP ? (S.holdP[S.hold ? S.hold.k : ''] || 0) : 0,
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function fillAllActs(c) {
    var acts = BRANCH_ACT[S.branch] || [];
    acts.forEach(function (r) { c.act[r[0]] = true; });
    return c;
  }
  function markDoneBefore(i) {
    if (i >= 2) { S.hygList.main.count = 1; S.check = { openQ: 'open', trapClosed: false, matched: true, explained: true, rxcheck: true, breath: true, spo2chk: true, vscheck: true }; }
    if (i >= 3) S.position = { angle: 35, pos: 'fowler', posOk: true, ppe: { mask: true, goggles: true, gown: true }, pval: S.pressTarget, ptouched: true, tipcheck: true, supineTrap: false };
    if (i >= 4) S.preoxy = { apply: true, supply: true, spo2: true, plan: true, traps: {} };
    if (i >= 5) S.glove = { glove: true, connect: true, saline: true, length: true, contamTrap: false };
    if (i >= 6) S.insert = { measure: true, inserted: true, depth: 22, advance: true, retreat: true, smooth: true, suctionTrap: false };
    if (i >= 7) S.suct = { done: true, elapsed: 8, tenReached: true, over: false, secretion: true, rotTrap: false };
    if (i >= 8) S.reoxy = fillAllActs({ meas: { spo2: true, hr: true, breath: true, secretion: true, pattern: true }, act: {}, trap: false });
    if (i >= 9) S.flush = { wash: true, obs: true, rest: true, limit: true, nowTrap: false };
    if (i >= 10) { S.finish = { rows: { disconnect: true, glove: true, waste: true, assess: true, position: true, tidy: true }, trap: false }; S.hygList.fin.count = 1; }
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.hold = null; S.holdP = {}; S.complete = null;
    S.hygList = { main: newHyg(), fin: newHyg() };
    S.check = newCheck(); S.position = newPosition(); S.preoxy = newPreoxy(); S.glove = newGlove(); S.insert = newInsert(); S.suct = newSuct(); S.reoxy = newReoxy(); S.flush = newFlush(); S.finish = newFinish(); S.record = newRecord();
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < 11) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    markDoneBefore(i);
    enterStep(i);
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
        S.hygList.main.count = 1; S.hygList.fin.count = 1;
        markDoneBefore(10);
        S.record = newRecord();
        S.complete = null; S.armed = null; S.drag = null; S.hold = null; S._hygKey = null;
        S.stepIdx = 10;
        paintAll();
        openRecord();
      }
    }
  };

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
})();
