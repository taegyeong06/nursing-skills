/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.60.1 — 17번 비강 캐뉼라를 이용한 산소요법 「2D 벡터 황금 엔진」(NS_O2SIM)
   ─ 01~16번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ v2.60.1 직접 조작형 전면 개편 — 본 실습 2~10단계 9/9 직접 조작 (선택지 버튼 0):
     1) 물품 준비(카트 — 비강 캐뉼라·유량계·멸균 증류수 습윤병·연결 튜브·SpO₂ 측정기·청진기·‘금연·산소 사용 중’ 표지판·거즈·손소독제·간호기록지 + 함정: 생리식염수·수돗물·바셀린)
     2) 손위생 6단계 문지름 → 개방형 질문 버블(폐쇄형 −2) → 입원팔찌→처방지(클립보드) 드래그 대조 → 목적·절차 설명 0.9초 홀드
        → 처방 확인 버블 → 호흡 상태 사정 버블(청진기) → SpO₂ 측정 버블
     3) 침대 등받이 슬라이더로 반좌위 30~45°(평평한 앙와위 −2) → 콧등 비공 개통성 핫스팟 → 분비물·폐색 확인 버블
     4) 멸균 증류수를 습윤병(MAX 표시선)으로 드래그(생리식염수·수돗물 −2) → 유량계·습윤병 연결 → Wall O2 연결 → 기포·누출 확인 버블
     5) 유량계 슬라이더로 구슬 중심을 처방 L/min 눈금에 맞춤(실측 튜브 눈금 1L=193·6L=80, 22.6px/L) → 눈높이 확인 0.9초 홀드 → 손등에 흐름 확인 버블
     6) 비강 캐뉼라를 양쪽 비공으로 드래그(거꾸로 −2) → 귀 뒤 좌·우로 각각 드래그 → 턱 아래 조절기로 드래그 → 편안하게 고정/꽉 조임 −2
     7) 귀 뒤·콧속 피부 확인 버블 → 거즈를 귀 뒤로 드래그 → 수용성 젤리를 콧속으로 드래그(바셀린·유성 연고 −2)
     8) ‘금연·산소 사용 중’ 표지판을 벽면으로 드래그 → 흡연·화기·유성 연고 금지 교육 버블 3 + 표지판 없이 말로만 설명 −2
     9) 효과 재평가 5항목 버블(SpO₂·RR·호흡양상·피부색·구강 호흡) → 분기(COPD CO₂ 저류·SpO₂ 미회복·코 건조/코피·튜브 빠짐·정상) 대응 버블 + 보고 없이 유지 −2
    10) 대상자 교육 0.9초 홀드(입 다물고 코로 호흡·임의 유량 조절 금지) → 튜브 정리·호출벨·피부/화재 위험 설명 버블 → 마무리 손위생 6단계 문지름
    11) 간호기록지(주호소 c.c·~을 호소함·본명 0건·산소 유량 L/min·비강 캐뉼라·습윤병 여부·전/후 SpO₂ & RR·대상자 반응·scrollTop 보존) → 성적표
   ─ 모든 선택자 .o2-root 하위 스코프 격리 · html[data-o2sim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';
  var VERSION = '2.60.1';
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'check', tag: '손위생·대상자 확인·호흡 사정' },
    { id: 'position', tag: '체위·비공 개통성 확인' },
    { id: 'humidifier', tag: '습윤병 준비·유량계 연결' },
    { id: 'flow', tag: '처방 유량 조절·흐름 확인' },
    { id: 'apply', tag: '비강 캐뉼라 적용' },
    { id: 'skinprot', tag: '귀 뒤·콧속 피부 보호' },
    { id: 'safety', tag: '산소 안전 교육·표지판' },
    { id: 'recheck', tag: '산소요법 효과 재평가' },
    { id: 'finish', tag: '교육·정리·마무리 손위생' },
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
  /* OSCE 17번 10케이스 — 사이트 osce-data.js 17번 케이스와 분기 일치 (low=SpO₂ 미회복 · copd=CO₂ 저류 · dry=코 건조/코피 · tubeout=튜브 빠짐 · normal=정상 반응) */
  var CASE_MAP = {
    'o2-pneumonia':           { branch: 'low',     note: '폐렴·저산소 — SpO₂ 미회복 주의' },
    'o2-copd':                { branch: 'copd',    note: 'COPD — 목표 SpO₂ 88~92%·CO₂ 저류 주의' },
    'o2-peds-pneumonia':      { branch: 'tubeout', note: '소아 폐렴 — 캐뉼라 이탈 주의' },
    'o2-copd-elderly-target': { branch: 'copd',    note: '고령 COPD — 목표 SpO₂ 88~92%' },
    'o2-postop-atelectasis':  { branch: 'low',     note: '수술 후 무기폐 — SpO₂ 미회복' },
    'o2-heart-failure':       { branch: 'low',     note: '급성 심부전 — 호흡곤란 지속·기좌위' },
    'o2-pregnant-pneumonia':  { branch: 'normal',  note: '임신 중 폐렴 — 표준 산소요법' },
    'o2-outpatient-mild':     { branch: 'dry',     note: '경한 저산소 — 코 건조·코피 주의' },
    'o2-palliative':          { branch: 'normal',  note: '완화의료 — 편안함 목적 산소요법' },
    'o2-child-asthma':        { branch: 'low',     note: '소아 천식 발작 — SpO₂ 미회복' }
  };
  var BRANCH_LABEL = { normal: '정상 반응', copd: 'COPD CO₂ 저류', low: 'SpO₂ 미회복', dry: '코 건조·코피', tubeout: '튜브 빠짐' };
  var BRANCH_TEXT = {
    normal: '',
    copd: 'SpO₂가 98%까지 상승하고 졸림·의식 저하가 나타납니다 — COPD CO₂ 저류 의심!',
    low: '산소 공급 중에도 SpO₂가 회복되지 않고 호흡수가 증가합니다 — SpO₂ 미회복!',
    dry: '코가 건조하고 아프며 콧속이 헐었습니다 — 코 건조·코피!',
    tubeout: '대상자가 캐뉼라를 자꾸 빼고 SpO₂가 다시 떨어집니다 — 튜브 빠짐!'
  };
  var BRANCH_ACT = {
    normal: [],
    copd: [
      ['lower', '산소 유량을 낮춰 목표 SpO₂(88~92%)에 맞춘다'],
      ['report', '담당 의료진에게 즉시 보고한다'],
      ['check', '의식 상태(졸림·혼돈)를 확인한다'],
      ['target', 'COPD 목표 SpO₂ 88~92%를 재확인한다']
    ],
    low: [
      ['keep', '처방 산소 공급을 유지한다'],
      ['fowler', '상체를 올려 기좌위(반좌위)로 돕는다'],
      ['airway', '기도 개방·호흡 양상을 재확인한다'],
      ['report', '담당 의료진에게 즉시 보고해 마스크·고유량 전환을 상의한다']
    ],
    dry: [
      ['pos', '캐뉼라 위치·유량을 확인하고 코 안쪽을 자극하지 않게 조정한다'],
      ['humid', '담당 의료진과 상의해 가습(습윤병)·수용성 젤리 적용을 검토한다'],
      ['explain', '코 건조·불편감을 대상자에게 설명하고 보고 기준을 안내한다'],
      ['report', '코피·점막 손상 시 즉시 보고하도록 하고 담당 의료진에게 알린다']
    ],
    tubeout: [
      ['refix', '대상자(보호자)를 안정시키고 캐뉼라를 다시 고정한다'],
      ['explain', '캐뉼라의 필요성을 설명하고 빼지 않도록 교육한다'],
      ['recheck', 'SpO₂·호흡수를 다시 확인한다'],
      ['report', '담당 의료진에게 보고한다']
    ]
  };
  var ACT_SHORT = {
    lower: '유량 낮춤', report: '담당 의료진 보고', check: '의식 상태 확인', target: '목표 SpO₂ 88~92%',
    keep: '처방 산소 유지', fowler: '기좌위(반좌위)', airway: '기도 개방·호흡 재확인',
    pos: '캐뉼라 위치·유량 확인', humid: '가습·수용성 젤리 검토', explain: '설명·보고 기준 안내',
    refix: '캐뉼라 재고정', recheck: 'SpO₂·RR 재확인'
  };
  var ACT_ICON = { lower: '🎈', report: '📞', check: '🩺', target: '🎯', keep: '💨', fowler: '🛏', airway: '🫁', pos: '👃', humid: '💧', explain: '💬', refix: '🩹', recheck: '📈' };
  var PREP_REQ = ['비강 캐뉼라', '산소 유량계(Flowmeter)', '멸균 증류수 습윤병', '산소 연결 튜브', 'SpO₂ 측정기', '청진기(호흡음·V/S)', '‘금연·산소 사용 중’ 표지판', '거즈(귀 뒤 보호용)', '손소독제', '간호기록지'];
  var PREP_TRAPS = [
    ['생리식염수(습윤병용)', '생리식염수를 습윤병에 채우면 염분이 결정화돼 유량계·캐뉼라를 막고 기도를 자극해요 — 반드시 멸균 증류수를 사용합니다 (−2)'],
    ['수돗물', '수돗물은 세균·불순물이 있어 습윤병에 사용하지 않습니다 — 멸균 증류수를 표시선까지 채웁니다 (−2)'],
    ['바셀린(유성 연고)', '바셀린 같은 유성 연고는 산소와 만나면 화재 위험이 커요 — 귀 뒤·콧속에는 거즈 완충·수용성 젤리를 사용합니다 (−2)']
  ];
  var PREP_SLOTS = [
    [0.260, 0.225], [0.340, 0.225], [0.420, 0.225], [0.500, 0.225], [0.580, 0.225], [0.660, 0.225], [0.740, 0.225],
    [0.300, 0.660], [0.380, 0.660], [0.460, 0.660], [0.540, 0.660], [0.620, 0.660], [0.700, 0.660]
  ];
  var RECH_MEAS = [
    ['spo2', '① SpO₂(말초산소포화도) 재측정'],
    ['rr', '② 호흡수(RR) 확인'],
    ['pattern', '③ 호흡양상(깊이·속도·부속근 사용) 확인'],
    ['color', '④ 피부색·입술 청색증 확인'],
    ['mouth', '⑤ 구강 호흡 여부 확인']
  ];
  var RECH_SHORT = { spo2: 'SpO₂ 재측정', rr: '호흡수(RR)', pattern: '호흡양상', color: '피부색·청색증', mouth: '구강 호흡' };
  var SAFETY_SHORT = [['smoke', '흡연 엄금'], ['flame', '화기·가스 주의'], ['oily', '유성 연고 금지']];
  var RECH_ICON = { spo2: '🫁', rr: '🔢', pattern: '🌀', color: '🖐', mouth: '👄' };
  var FIN_ROWS = [
    ['mouth', '① 입을 다물고 코로 호흡하도록 설명한다'],
    ['adjust', '② 임의로 산소 유량을 조절하지 않도록 설명한다'],
    ['callbell', '③ 호출벨을 손 닿는 곳에 두고 불편 시 즉시 알리도록 설명한다'],
    ['tidy', '④ 튜브가 당기지 않게 정리하고 대상자를 편안한 자세로 해준다'],
    ['safety', '⑤ 피부 손상(코·귀)·화재 위험을 설명하고 침상·안전을 확인한다']
  ];
  var RECORD_RESPS_UI = [
    '산소요법 후 SpO₂ 상승·호흡곤란 완화되어 편안해함 — 처방 유지',
    'COPD CO₂ 저류 의심(졸림·의식 저하) — 유량 낮춤·담당 의료진에게 즉시 보고함',
    'SpO₂ 미회복 — 산소 유지·기좌위·담당 의료진에게 보고해 마스크·고유량 전환 상의함',
    '코 건조·코피 호소 — 캐뉼라 위치·유량 확인 후 가습 상의·보고함',
    '캐뉼라 이탈(튜브 빠짐) — 재고정·교육 후 SpO₂ 재확인·보고함',
    '대상자·보호자에게 입 다물고 코로 호흡·임의 유량 조절 금지·호출벨 사용을 설명함',
    '귀 뒤·콧속 피부 발적 없음 — 거즈 완충 적용·수용성 젤리 사용함',
    '특이 반응 없이 산소요법을 협조적으로 유지함'
  ];
  /* 직접 조작 트레이 목록 */
  var WATER_LIST = [['distilled', '멸균 증류수'], ['saline', '생리식염수'], ['tap', '수돗물']];
  var SKIN_LIST = [['gauze', '거즈(귀 뒤 완충)'], ['jelly', '수용성 젤리'], ['vaseline', '바셀린(유성 연고)']];
  var APPLY_LIST = [['cannula', '비강 캐뉼라']];
  var SIGN_LIST = [['sign', '‘금연·산소 사용 중’ 표지판']];

  /* ═══════════════════════════════════════════════════════════════
     배경 일러스트 1:1 실측 좌표 (990×605 viewBox 단위)
     · o2_supplies.webp   : 처방지(clipboard 682~856 × 232~320) · 청진기(515~700 × 228~372) · SpO₂ 측정기(455~560 × 296~402)
                            · 손소독제(695~745 × 110~220) · 표지판(513~670 × 95~215) · 캐뉼라(205~330 × 296~420)
     · o2_humidifier.webp : 유량계 튜브(446~488 × 50~214, 눈금 1L=193 · 6L=80 · 22.6px/L) · 조절 손잡이(505,255) · Wall O2 콘센트(392,243)
                            · 습윤병(405~528 × 340~565, MAX 434 · MIN 519) · 연결부(470,305) · 기포(467,500)
     · o2_cannula_fit.webp: 비공(494,250) · 좌귀 뒤(406,222) · 우귀 뒤(590,222) · 턱 아래 조절기(496,384) · 튜브(490~530 × 390~560)
     · o2_safety_sign.webp: 안전 표지판(220~427 × 145~273, 부착 위치 330,255) · 환자(555~700 × 190~500) · 간호사(700~900 × 130~520) · 벽면 유량계(75~105 × 147~220)
     ═══════════════════════════════════════════════════════════════ */
  var ZS = {
    check: { open: [610, 62], trap: [860, 62], rx: [772, 275], band: [892, 380], act: [620, 430] },
    position: { nostril: [494, 247], sec: [640, 120], supine: [840, 420] },
    humid: { bottle: [467, 450], assemble: [470, 305], wall: [392, 243], leak: [467, 500] },
    flow: { hand: [640, 460] },
    apply: { nostril: [494, 250], dirTrap: [800, 110], earL: [406, 222], earR: [596, 222], chin: [496, 384], snug: [760, 395], tight: [760, 505] },
    skin: { check: [700, 320], ear: [596, 222], nose: [494, 248] },
    safety: { sign: [330, 255], smoke: [520, 70], flame: [830, 70], oily: [830, 195], trap: [520, 480] },
    recheck: { spo2: [760, 430], rr: [520, 70], pattern: [830, 70], color: [520, 195], mouth: [830, 195], act: [540, 195], trap: [520, 480] },
    finish: { safety: [520, 70], tidy: [540, 500], callbell: [850, 470] }
  };
  /* 유량계 튜브 눈금 오버레이 — 실측(1 L/min = 193px, 1 L/min 당 22.6px, 6 L/min = 80px) */
  var FLOWG = { x: 446, y: 50, w: 42, h: 164, y1: 193, dy: 22.6 };

  /* ── SVG 아이콘 (48×48, 통일 외곽선) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'cannula': return '<svg viewBox="0 0 48 48"><path d="M6 31 C14 31 16 18 24 18 C32 18 34 31 42 31" fill="none" ' + o + '/><path d="M20 18 C20 14 20 11 21 8 M28 18 C28 14 28 11 27 8" fill="none" ' + o + '/><circle cx="21" cy="8" r="2.4" ' + f('#9fd0f5') + o + '/><circle cx="27" cy="8" r="2.4" ' + f('#9fd0f5') + o + '/><rect x="20.5" y="33" width="7" height="7" rx="2.4" ' + f('#cfe5f8') + o + '/></svg>';
      case 'flowmeter': return '<svg viewBox="0 0 48 48"><rect x="17" y="5" width="14" height="25" rx="6" ' + f('#ffffff') + o + '/><rect x="18.6" y="7" width="10.8" height="21" rx="5" ' + f('#dcefff') + ' stroke="#7fa3c2" stroke-width="1.8"/><circle cx="24" cy="17" r="3.6" ' + f('#ffb14d') + o + '/><rect x="11" y="32" width="26" height="6" rx="2" ' + f('#c9d6e2') + o + '/><circle cx="35.5" cy="35" r="3.8" ' + f('#9fd0f5') + o + '/><path d="M17 38 v4 M31 38 v4" fill="none" ' + o + '/></svg>';
      case 'humidifier': return '<svg viewBox="0 0 48 48"><rect x="14" y="14" width="20" height="27" rx="6" ' + f('#eaf6ff') + o + '/><path d="M15 28 h18 v9 a4 4 0 0 1 -4 4 h-10 a4 4 0 0 1 -4 -4 z" ' + f('#9fd0f5') + ' stroke="#5ea8e8" stroke-width="1.8"/><rect x="19" y="7" width="10" height="8" rx="2" ' + f('#c9d6e2') + o + '/><circle cx="21" cy="35" r="1.6" fill="#ffffff"/><circle cx="27" cy="32" r="1.3" fill="#ffffff"/><circle cx="25" cy="37" r="1.1" fill="#ffffff"/></svg>';
      case 'tubing': return '<svg viewBox="0 0 48 48"><path d="M6 32 C16 8 30 42 42 16" fill="none" ' + o + '/><circle cx="6" cy="32" r="3.6" ' + f('#9fd0f5') + o + '/><rect x="36" y="9" width="9" height="10" rx="2.6" ' + f('#ffffff') + o + '/></svg>';
      case 'spo2dev': return '<svg viewBox="0 0 48 48"><rect x="12" y="8" width="24" height="30" rx="5" ' + f('#ffffff') + o + '/><rect x="16" y="13" width="16" height="11" rx="2.5" ' + f('#17364d') + ' stroke="#17364d" stroke-width="1.6"/><text x="24" y="21.4" text-anchor="middle" font-size="8.4" font-weight="800" fill="#ff6b81" stroke="none">98</text><circle cx="19" cy="30" r="2.4" ' + f('#9fd0f5') + o + '/><circle cx="29" cy="30" r="2.4" ' + f('#9fd0f5') + o + '/><path d="M24 38 v4" fill="none" ' + o + '/></svg>';
      case 'steth': return '<svg viewBox="0 0 48 48"><path d="M13 7 v12 a9 9 0 0 0 18 0 v-12" fill="none" ' + o + '/><path d="M22 28 v3 a9 9 0 0 0 18 0 v-4" fill="none" ' + o + '/><circle cx="40" cy="23" r="4.2" ' + f('#cfe5f8') + o + '/></svg>';
      case 'sign': return '<svg viewBox="0 0 48 48"><rect x="7" y="8" width="34" height="25" rx="4" ' + f('#ffffff') + o + '/><circle cx="24" cy="20.5" r="9.4" fill="none" stroke="#d8435f" stroke-width="3"/><path d="M12.6 32 L35.4 9" stroke="#d8435f" stroke-width="3" stroke-linecap="round"/><rect x="19.4" y="18.8" width="9.2" height="3.8" rx="1" fill="#3d5666"/><path d="M20 39 h8 M24 33 v6" fill="none" ' + o + '/></svg>';
      case 'gauze': return '<svg viewBox="0 0 48 48"><rect x="9" y="13" width="30" height="22" rx="4" ' + f('#ffffff') + o + '/><path d="M14 19 h20 M14 24 h20 M14 29 h20 M19 16 v16 M24 16 v16 M29 16 v16" stroke="#bcd4e6" stroke-width="1.5"/></svg>';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="17" y="18" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="23" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 18 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'saline': return '<svg viewBox="0 0 48 48"><rect x="13" y="12" width="22" height="29" rx="5" ' + f('#e3f0fb') + o + '/><rect x="19" y="6" width="10" height="7" rx="2" ' + f('#c9d6e2') + o + '/><path d="M18 27 h12 M24 21 v12" stroke="#5ea8e8" stroke-width="2.6" stroke-linecap="round"/><path d="M14 33 h20" stroke="#9fd0f5" stroke-width="2"/></svg>';
      case 'tap': return '<svg viewBox="0 0 48 48"><path d="M8 17 h22 a5 5 0 0 1 0 10 h-4" fill="none" ' + o + '/><path d="M26 27 v6" fill="none" ' + o + '/><rect x="16" y="33" width="20" height="9" rx="3" ' + f('#dcefff') + o + '/><path d="M28 9 v3 M22 11 l2 2 M34 11 l-2 2" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'vaseline': return '<svg viewBox="0 0 48 48"><rect x="12" y="18" width="24" height="21" rx="6" ' + f('#fff3c4') + o + '/><rect x="17" y="11" width="14" height="8" rx="2.6" ' + f('#d9b25a') + o + '/><path d="M17 29 h14 M17 33 h10" stroke="#c9811f" stroke-width="2.2" stroke-linecap="round"/><path d="M9 9 l6 6 M39 9 l-6 6" stroke="#d8435f" stroke-width="2.6" stroke-linecap="round"/></svg>';
      case 'distilled': return '<svg viewBox="0 0 48 48"><rect x="13" y="12" width="22" height="29" rx="5" ' + f('#eaf6ff') + o + '/><rect x="18" y="6" width="12" height="7" rx="2" ' + f('#c9d6e2') + o + '/><path d="M24 20 c-4 6 -6 9 -6 13 a6 6 0 0 0 12 0 c0 -4 -2 -7 -6 -13 z" ' + f('#5ea8e8') + ' stroke="#2f79bf" stroke-width="1.8"/><path d="M15 32 h18" stroke="#9fd0f5" stroke-width="2"/></svg>';
      case 'jelly': return '<svg viewBox="0 0 48 48"><rect x="14" y="20" width="20" height="20" rx="5" ' + f('#e6f7fb') + o + '/><path d="M19 20 l4 -10 h10 l-3 10" ' + f('#ffffff') + o + '/><rect x="30" y="6" width="8" height="6" rx="2" ' + f('#c9d6e2') + o + '/><path d="M24 26 v8 M20 30 h8" stroke="#2f79bf" stroke-width="2.6" stroke-linecap="round"/></svg>';
      case 'band': return '<svg viewBox="0 0 48 48"><rect x="6" y="15" width="36" height="18" rx="6" ' + f('#eef7ff') + o + '/><circle cx="14" cy="24" r="3.2" ' + f('#9fd0f5') + o + '/><path d="M21 21 h16 M21 27 h10" fill="none" ' + o + '/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    var n = String(name || '');
    if (/생리식염수/.test(n)) return 'saline';
    if (/수돗물/.test(n)) return 'tap';
    if (/바셀린/.test(n)) return 'vaseline';
    if (/비강 캐뉼라/.test(n)) return 'cannula';
    if (/유량계/.test(n)) return 'flowmeter';
    if (/습윤병/.test(n)) return 'humidifier';
    if (/연결 튜브/.test(n)) return 'tubing';
    if (/SpO₂/.test(n)) return 'spo2dev';
    if (/청진기/.test(n)) return 'steth';
    if (/표지판/.test(n)) return 'sign';
    if (/거즈/.test(n)) return 'gauze';
    if (/손소독/.test(n)) return 'gelbottle';
    if (/간호기록지/.test(n)) return 'record';
    return 'box';
  }
  function itemIcon(k) {
    if (k === 'band') return 'band';
    if (k === 'water:distilled') return 'distilled';
    if (k === 'water:saline') return 'saline';
    if (k === 'water:tap') return 'tap';
    if (k === 'apply:cannula') return 'cannula';
    if (k === 'skin:gauze') return 'gauze';
    if (k === 'skin:jelly') return 'jelly';
    if (k === 'skin:vaseline') return 'vaseline';
    if (k === 'sign:sign') return 'sign';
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
    var p = { name: '장OO', sex: '여', age: 75, regNo: '20261224', birth: '1951-05-14', room: '호흡기내과 302호', dx: '폐렴·저산소증', cc: '숨이 차고 가슴이 답답해요… 산소를 좀 틀어 주세요.' };
    var m = /([가-힣A-Za-z]{1,5})\s*\(([남여])\s*\/\s*(\d+)\)/.exec(t);
    if (m) { p.name = m[1]; p.sex = m[2]; p.age = Number(m[3]); p.birth = (2026 - p.age) + '-05-14'; }
    var mr = /등록\s*(\d{5,})/.exec(t); if (mr) p.regNo = mr[1];
    if (/폐렴/.test(t) && p.dx === '폐렴·저산소증') p.dx = '폐렴·저산소증';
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
  function parseFlowOf(txt) {
    var t = String(txt || '');
    var m = /(\d+(?:\.\d+)?)\s*L\s*\/\s*min/i.exec(t); if (m) return Number(m[1]);
    m = /분당\s*(\d+(?:\.\d+)?)\s*L/.exec(t); if (m) return Number(m[1]);
    return 0;
  }
  function parseHoursOf(txt) {
    var m = /(\d+)\s*시간/.exec(String(txt || '')); return m ? Number(m[1]) : 0;
  }
  function rxSummary() {
    var t = S; if (!t) return '';
    var ord = ''; try { ord = String((t.emr && t.emr.order) || '').trim(); } catch (e) {}
    if (!ord) ord = '비강 캐뉼라 O₂ ' + flowText(t.flowTarget) + 'L/min · ' + t.flowHours + '시간';
    return ord;
  }
  function buildItems() {
    var list = [];
    PREP_REQ.forEach(function (n) { list.push({ i: list.length, name: n, ok: true, icon: kindOf(n), grp: 'req', err: '' }); });
    PREP_TRAPS.forEach(function (x) { list.push({ i: list.length, name: x[0], ok: false, icon: kindOf(x[0]), grp: 'trap', err: x[1] }); });
    return list;
  }
  function nine(x) { return [x, x, x, x, x, x, x, x, x]; }
  function newHyg() { return { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] }; }
  function newCheck() { return { openQ: '', trapClosed: false, matched: false, explained: false, rxcheck: false, breath: false, spo2chk: false }; }
  function newPosition() { return { angle: 15, posOk: false, nostrils: false, secretion: false, supineTrap: false }; }
  function newHumid() { return { fluid: '', fluidOk: false, rows: { fill: false, assemble: false, wall: false, leak: false } }; }
  function newFlow() { return { val: 0, touched: false, eye: false, hand: false }; }
  function newApply() { return { dirOk: false, earL: false, earR: false, snug: '', snugOk: false, rows: { insert: false, ears: false, chin: false } }; }
  function newSkinProt() { return { check: false, gauze: false, water: false, oily: false }; }
  function newSafety() { return { rows: { sign: false, smoke: false, flame: false, oily: false }, trap: false }; }
  function newRecheck() { return { meas: { spo2: false, rr: false, pattern: false, color: false, mouth: false }, act: {}, trap: false }; }
  function newFinish() { return { rows: { mouth: false, adjust: false, callbell: false, tidy: false, safety: false } }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }
  function recordChecks() {
    var ft = flowText(S.flowTarget);
    return [
      '손위생(6단계) 후 개방형 질문과 입원팔찌↔처방 대조로 대상자를 확인하고 목적·절차를 설명한 뒤 산소 처방(유량·시간)과 호흡 상태·SpO₂를 사정했다',
      '반좌위(또는 좌위)로 체위를 돕고 양쪽 비공의 개통성·분비물·폐색을 확인했다',
      '습윤병에 멸균 증류수를 표시선까지 채우고 유량계·습윤병을 연결해 Wall O2 벽면 산소 콘센트에 꽂은 뒤 기포·누출이 없음을 확인했다',
      '유량계를 눈높이에서 처방 유량 ' + ft + ' L/min에 맞추고 손등에 산소 흐름을 확인했다 (표준 1~6 L/min, 6 초과 금지)',
      '비강 캐뉼라 갈래를 코 안쪽 곡선을 따라 아래로 양쪽 비강에 삽입하고 양쪽 귀 뒤 → 턱 아래 조절기로 편안하게 고정했다',
      '귀 뒤·콧속 피부를 확인하고 거즈로 완충(수용성 젤리)했으며 바셀린·유성 연고는 사용하지 않았다',
      '‘금연·화기 엄금’ 산소 안전 표지판을 부착하고 라이터·가스·정전기·유성 연고 금지를 교육했다',
      '산소요법 후 SpO₂·호흡수·호흡양상·피부색·구강 호흡을 재평가하고 이상 반응 시 즉시 보고·대응했다',
      '입을 다물고 코로 호흡·임의 유량 조절 금지·호출벨 사용을 설명하고 정리·마무리 손위생을 시행했다'
    ];
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '장OO(여/75) 폐렴. 비강 캐뉼라로 분당 2L 산소요법을 적용하세요.';
    var pt = parsePatient(rxText, boot);
    var caseId = '';
    try { caseId = String((boot && boot.osceCase && boot.osceCase.id) || '').split('|')[0]; } catch (e) {}
    var emr = (boot && boot.osceCase && boot.osceCase.emr) || null;
    var cs = CASE_MAP[caseId] || null;
    var v = (boot && boot.vitals) || null;
    var spo2i = v && Number(v.spo2) ? Math.round(Number(v.spo2)) : 88;
    var rri = v && Number(v.rr) ? Math.round(Number(v.rr)) : 24;
    var ft = parseFlowOf((emr && emr.order) || '') || parseFlowOf(rxText) || 2;
    var fh = parseHoursOf((emr && emr.order) || '') || parseHoursOf(rxText) || 4;
    var copd = /COPD/i.test(pt.dx || '') || /COPD/i.test(caseId) || /COPD/i.test(rxText);
    var branch = cs ? cs.branch : 'normal';
    if (copd && ft > 2) ft = 2;
    var postSpo2, postRr;
    if (branch === 'normal') { postSpo2 = Math.min(98, spo2i + 7); postRr = Math.max(16, rri - 4); }
    else if (branch === 'copd') { postSpo2 = 98; postRr = Math.max(16, rri - 2); }
    else if (branch === 'low') { postSpo2 = Math.min(93, spo2i + 2); postRr = rri + 2; }
    else if (branch === 'dry') { postSpo2 = Math.min(97, spo2i + 5); postRr = Math.max(16, rri - 3); }
    else { postSpo2 = Math.max(85, spo2i - 1); postRr = rri + 2; }
    var st = {
      id: 17, name: '17 비강 캐뉼라를 이용한 산소요법', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 600, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }), stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; }),
      patient: pt, rxText: rxText, emr: emr, caseId: caseId, caseNote: cs ? cs.note : '',
      copd: copd, branch: branch, spo2Init: spo2i, rrInit: rri, spo2Post: postSpo2, rrPost: postRr,
      flowTarget: ft, flowHours: fh,
      items: buildItems(), prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false,
      hygList: { main: newHyg(), fin: newHyg() },
      check: newCheck(), position: newPosition(), humid: newHumid(), flowSt: newFlow(), apply: newApply(), skinprot: newSkinProt(), safety: newSafety(), recheck: newRecheck(), finish: newFinish(), record: newRecord(),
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
    var d = document.createElement('div'); d.className = 'o2-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.o2-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (assets/o2/*.webp + assets/iv/cart_scene.webp)
     ═══════════════════════════════════════════════════════════════ */
  function o2img(href, x, y, w, h, fit) {
    return '<image href="assets/o2/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"' + (fit ? ' preserveAspectRatio="xMidYMid meet"' : ' preserveAspectRatio="none"') + '/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function o2SceneImg(file) {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + o2img(file, 0, 0, 990, 605);
  }
  function svgDefs() {
    return '<defs>' +
      '<linearGradient id="o2CardG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e3f0fb"/><stop offset="1" stop-color="#cfe5f8"/></linearGradient>' +
      '<radialGradient id="o2BallG" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset="0.55" stop-color="#ffb14d"/><stop offset="1" stop-color="#c56a13"/></radialGradient>' +
      '</defs>';
  }
  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }
  function suppliesScene() { return o2SceneImg('o2_supplies.webp'); }
  function humidScene() { return o2SceneImg('o2_humidifier.webp'); }
  function cannulaScene() { return o2SceneImg('o2_cannula_fit.webp'); }
  function safetyScene() { return o2SceneImg('o2_safety_sign.webp'); }

  /* ═══════════════════════════════════════════════════════════════
     직접 조작 프리미티브 — 핫스팟 · 드래그 아이템 · 드롭존 · 홀드 · 슬라이더 · 함정
     ═══════════════════════════════════════════════════════════════ */
  function bubInner(icn, title, sub) { return '<span class="o2-bic">' + icn + '</span><span class="o2-blb"><b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>'; }
  function dhot(act, k, x, y, inner, cls, aria, hold) {
    var st = 'left:' + pct(x, FW) + ';top:' + pct(y, FH) + ';';
    var attrs = (act ? ' data-act="' + act + '"' : '') + (k != null ? ' data-k="' + k + '"' : '') + (hold ? ' data-hold="' + hold + '"' : '');
    return '<button type="button" class="o2-dhot ' + (cls || '') + '" style="' + st + '"' + attrs + ' aria-label="' + esc(aria || '') + '">' + inner + (hold ? '<span class="o2-hmini"><i id="o2-hm-' + hold + '"></i></span>' : '') + '</button>';
  }
  function spot(act, k, x, y, label, sub, cls, aria, hold) {
    var inner = '<span class="o2-spotring"></span><span class="o2-spotlb"><b>' + esc(label) + '</b>' + (sub ? '<em>' + esc(sub) + '</em>' : '') + '</span>';
    return dhot(act, k, x, y, inner, 'o2-spot ' + (cls || ''), aria || label, hold);
  }
  function ditem(k, x, y, icon, lb, cls) {
    var st = 'left:' + pct(x, FW) + ';top:' + pct(y, FH) + ';';
    return '<button type="button" class="o2-ditem ' + (cls || '') + '" style="' + st + '" data-drag="' + k + '">' + '<span class="di-ic">' + ic(icon) + '</span>' + '<span class="di-lb">' + esc(lb) + '</span></button>';
  }
  function dzone(act, k, x, y, r, lbt, cls) {
    var st = 'left:' + pct(x, FW) + ';top:' + pct(y, FH) + ';width:' + pct(r * 2, FW) + ';height:' + pct(r * 2, FH) + ';';
    return '<button type="button" class="o2-dzone ' + (cls || '') + '" style="' + st + '" data-act="' + act + '" data-k="' + k + '"><span class="lbt">' + lbt + '</span></button>';
  }
  function dscrub(x, y, rx, ry, key, inner, cls) {
    var st = 'left:' + pct(x, FW) + ';top:' + pct(y, FH) + ';width:' + pct(rx * 2, FW) + ';height:' + pct(ry * 2, FH) + ';';
    return '<div class="o2-scrubzone ' + (cls || '') + '" data-scrub="' + key + '" style="' + st + '"><span class="o2-scrub-lb">' + inner + '</span></div>';
  }
  function holdBtn(key, label, small, id, cls) {
    return '<button type="button" class="o2-holdbtn ' + (cls || '') + '" data-hold="' + key + '"' + (id ? ' id="' + id + '"' : '') + '><b>' + esc(label) + '</b>' + (small ? '<small>' + esc(small) + '</small>' : '') + '<span class="hbar"><i id="o2-hb-' + key + '-bar"></i></span></button>';
  }
  function sliderHTML(key, label, min, max, step, val, unit, ok, hint) {
    var t = (val - min) / (max - min) * 100;
    var disp = key === 'flow' ? flowText(val) : String(val);
    return '<div class="o2-slider' + (ok ? ' ok' : '') + '" id="o2-sl-' + key + '" data-slider="' + key + '">' +
      '<div class="sl-hd"><b>' + esc(label) + '</b><em class="sl-val"><i id="o2-slv-' + key + '">' + esc(disp) + '</i>' + esc(unit) + (ok ? ' ✓' : '') + '</em></div>' +
      '<div class="sl-track" id="o2-sltrack-' + key + '" data-min="' + min + '" data-max="' + max + '" data-step="' + step + '" data-key="' + key + '"><i class="sl-fill" style="width:' + t.toFixed(1) + '%"></i><span class="sl-knob" style="left:' + t.toFixed(1) + '%"></span></div>' +
      (hint ? '<div class="sl-hint">' + esc(hint) + '</div>' : '') + '</div>';
  }

  /* ── 홀드 엔진 ── */
  var HOLD_NEED = { checkExplain: 0.9, eyeCheck: 0.9, finEdu: 0.9 };
  var HOLD_FAIL_MSG = { checkExplain: '0.9초 이상 누르고 있어야 설명이 완료돼요', eyeCheck: '0.9초 이상 누르고 있어야 눈높이 확인이 완료돼요', finEdu: '0.9초 이상 누르고 있어야 대상자 교육이 완료돼요' };
  var HOLD_LOCK_MSG = { checkExplain: '이미 설명을 마쳤어요', eyeCheck: '먼저 처방 유량에 구슬 중심을 맞추세요', finEdu: '이미 대상자 교육을 마쳤어요' };
  function holdAllowed(k) {
    if (!S) return false;
    var id = curStep().id, c = S.check, fs = S.flowSt, fi = S.finish;
    if (k === 'checkExplain') return id === 'check' && !c.explained;
    if (k === 'eyeCheck') return id === 'flow' && fs.touched && Math.abs(fs.val - S.flowTarget) < 0.01 && !fs.eye;
    if (k === 'finEdu') return id === 'finish' && !fi.rows.mouth;
    return false;
  }
  function holdDenied(k) { toast(HOLD_LOCK_MSG[k] || '지금은 누를 수 없어요', 'info'); }
  function holdRelease(silent) {
    if (!S || !S.hold) return;
    var k = S.hold.k; S.hold = null; S.holdP[k] = 0;
    var els = document.querySelectorAll('.o2-holdbtn.holding, .o2-dhot.holding');
    for (var ei = 0; ei < els.length; ei++) els[ei].classList.remove('holding');
    if (!silent) toast(HOLD_FAIL_MSG[k] || '꾹 누르고 있어야 진행돼요', 'info');
    instRefresh();
  }
  function updateHoldBars(k, frac) {
    var p = Math.round(clamp(frac, 0, 1) * 100);
    var b = document.getElementById('o2-hb-' + k + '-bar'); if (b) b.style.width = p + '%';
    var m = document.getElementById('o2-hm-' + k); if (m) m.style.width = p + '%';
  }
  function tickHold(dt) {
    if (!S || !S.hold) return;
    var k = S.hold.k, need = HOLD_NEED[k] || 0.9;
    S.holdP[k] = Math.min(need, (S.holdP[k] || 0) + dt);
    updateHoldBars(k, S.holdP[k] / need);
    if (S.holdP[k] >= need - 1e-6) {
      if (!holdAllowed(k)) { holdRelease(true); return; }
      holdComplete(k);
    }
  }
  function holdComplete(k) {
    var c = S.check, fs = S.flowSt, fi = S.finish;
    S.hold = null; S.holdP[k] = 0;
    var els = document.querySelectorAll('.o2-holdbtn.holding, .o2-dhot.holding');
    for (var ei = 0; ei < els.length; ei++) els[ei].classList.remove('holding');
    if (k === 'checkExplain') { c.explained = true; fx('ok'); toast('대상자에게 산소요법의 목적과 절차를 설명 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'eyeCheck') { fs.eye = true; fx('ok'); toast('눈높이에서 구슬 중심과 처방 눈금 ' + flowText(S.flowTarget) + ' L/min 일치 확인 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'finEdu') { fi.rows.mouth = true; fi.rows.adjust = true; fx('tap'); toast('입을 다물고 코로 호흡·임의 유량 조절 금지 설명 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
  }
  /* ── 슬라이더 ── */
  function sliderState(key) {
    if (key === 'bedAngle') return { min: 0, max: 60, step: 5, val: S.position.angle };
    return { min: 0, max: 10, step: 0.5, val: S.flowSt.val };
  }
  function flowOkVal(v) { return Math.abs(v - S.flowTarget) < 0.01; }
  function setSliderVal(key, val) {
    if (key === 'bedAngle') {
      var v = Math.round(Number(val) || 0);
      S.position.angle = clamp(v, 0, 60);
      var ok = S.position.angle >= 30;
      if (ok && !S.position.posOk) { S.position.posOk = true; S.position.pos = S.position.angle >= 55 ? 'sit' : 'fowler'; fx('tap'); toast((S.position.pos === 'sit' ? '좌위(기좌위)' : '반좌위(상체 ' + S.position.angle + '°)') + ' ✓ — 호흡이 편해집니다', 'ok'); }
      if (!ok) { S.position.posOk = false; S.position.pos = ''; }
      return;
    }
    var fs = S.flowSt;
    var fv = Math.round(clamp(Number(val) || 0, 0, 10) * 2) / 2;
    fs.touched = true; fs.val = fv;
    if (fv > 6) addErr('flow-over', '과다 유량 — 비강 캐뉼라 표준은 1~6 L/min입니다. 6 L/min 초과는 코 점막 손상·과다 산소 위험 (−2)', 'flow-over', 2);
    if (S.copd && fv > 2) addErr('flow-copd', 'COPD 고유량 — COPD는 CO₂ 저류 위험으로 1~2 L/min 저유량, 목표 SpO₂ 88~92%로 조절합니다 (−2)', 'flow-copd', 2);
    if (fs.eye && !flowOkVal(fv)) fs.eye = false;
  }
  function setSliderFromClient(key, cx) {
    var tr = document.getElementById('o2-sltrack-' + key); if (!tr) return;
    var r = tr.getBoundingClientRect(); if (r.width < 4) return;
    var st = sliderState(key);
    var t = clamp((cx - r.left) / r.width, 0, 1);
    var raw = st.min + t * (st.max - st.min);
    var v = Math.round(raw / st.step) * st.step;
    v = clamp(v, st.min, st.max);
    setSliderVal(key, v);
    var p = ((v - st.min) / (st.max - st.min) * 100).toFixed(1);
    var kb = tr.querySelector('.sl-knob'); if (kb) kb.style.left = p + '%';
    var fl = tr.querySelector('.sl-fill'); if (fl) fl.style.width = p + '%';
    var vv = document.getElementById('o2-slv-' + key); if (vv) vv.textContent = (key === 'flow' ? flowText(v) : String(v));
    var box = document.getElementById('o2-sl-' + key); if (box) box.classList.toggle('ok', key === 'flow' ? flowOkVal(v) : v >= 30);
    if (key === 'flow') updateFlowGauge();
  }

  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    var HOME_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg>';
    var CHART_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg>';
    return '<div class="o2-root" id="o2-root">' +
      '<header class="o2-top">' +
        '<button type="button" class="o2-home" data-act="o2-home" aria-label="술기 목록으로">' + HOME_IC + '</button>' +
        '<div class="o2-ttl"><small>핵심기본간호술 4.1판 · 평가항목 17</small><b>비강 캐뉼라를 이용한 산소요법 · 유량 1~6L/min · 습윤병 · SpO₂</b></div>' +
        '<div class="o2-hudsp"></div>' +
        '<div class="o2-hudright">' +
          '<button type="button" class="o2-pill" id="o2-hyg-soap" data-act="o2-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="o2-pill" id="o2-hyg-gel" data-act="o2-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="o2-clock">⏱ <span id="o2-elapsed">00:00</span><em>/ 10:00</em></div>' +
          '<div class="o2-score" id="o2-score">100<small>점</small><em id="o2-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="o2-chartbtn" data-act="o2-emr" aria-label="EMR 전자 의무기록 열기">' + CHART_IC + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="o2-stepbar"><b id="o2-steplabel">1/11 물품 준비</b><button type="button" class="o2-rxchip" id="o2-rxchip" aria-label="현재 처방"></button><div class="o2-prog" id="o2-prog"></div></div>' +
      '<div class="o2-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="o2-inst-tx"></p><div class="o2-ctawrap" id="o2-cta"></div></div>' +
      '<div class="o2-body">' +
        '<main class="o2-stage" id="o2-stage">' +
          '<div class="o2-frame" id="o2-frame">' +
            '<svg class="o2-svg" id="o2-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="o2-ov" id="o2-ov"></div>' +
          '</div>' +
          '<div class="o2-toasts" id="o2-toasts"></div>' +
        '</main>' +
        '<aside class="o2-tray" id="o2-tray">' +
          '<div class="o2-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="o2-traytitle">필요한 물품</span></b><small id="o2-traysub">눌러서 선택하세요 (함정 주의)</small></div>' +
          '<div class="o2-tray-list" id="o2-tray-list"></div>' +
          '<div class="o2-tray-ind" id="o2-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="o2-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--o2-vh', h + 'px');
      M.root.style.setProperty('--o2-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#o2-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#o2-elapsed'), score: host.querySelector('#o2-score'), delta: host.querySelector('#o2-delta'),
      hygSoap: host.querySelector('#o2-hyg-soap'), hygGel: host.querySelector('#o2-hyg-gel'),
      steplabel: host.querySelector('#o2-steplabel'), prog: host.querySelector('#o2-prog'), instTx: host.querySelector('#o2-inst-tx'),
      stage: host.querySelector('#o2-stage'), frame: host.querySelector('#o2-frame'), svg: host.querySelector('#o2-svg'), ov: host.querySelector('#o2-ov'),
      cta: host.querySelector('#o2-cta'), toasts: host.querySelector('#o2-toasts'), tray: host.querySelector('#o2-tray'), trayList: host.querySelector('#o2-tray-list'),
      trayInd: host.querySelector('#o2-tray-ind'), trayTitle: host.querySelector('#o2-traytitle'), traySub: host.querySelector('#o2-traysub'), fx: host.querySelector('#o2-fx'),
      rxchip: host.querySelector('#o2-rxchip')
    };
    if (isFloatingBarEnv()) M.root.classList.add('o2-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '17o2|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__O2SIM_SESSION && window.__O2SIM_SESSION.key === sessionKey && window.__O2SIM_SESSION.S && !window.__O2SIM_SESSION.S.done) {
      S = window.__O2SIM_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(17);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__O2SIM_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    try { ['o2_supplies.webp', 'o2_humidifier.webp', 'o2_cannula_fit.webp', 'o2_safety_sign.webp'].forEach(function (f) { var im = new Image(); im.src = 'assets/o2/' + f; }); } catch (ePre) {}
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-o2sim', '1');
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
    document.documentElement.removeAttribute('data-o2sim');
    M = null;
    if (!keepSession) { window.__O2SIM_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ o2simGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__O2SIM_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-o2sim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('o2-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    M.root.style.setProperty('--o2-fw', w + 'px');
    M.root.style.setProperty('--o2-fl', fl + 'px');
    M.root.style.setProperty('--o2-ft', ft + 'px');
    M.root.style.setProperty('--o2-fh', h + 'px');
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
    sc.className = 'o2-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="o2-delta"></em>';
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
    var rc = M.refs.rxchip || document.getElementById('o2-rxchip');
    if (rc && S) {
      rc.innerHTML = '처방 · <i class="tp tp-tab">O₂</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
      rc.setAttribute('data-mode', 'o2');
    }
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') {
      var okN = S.items.filter(function (x) { return x.ok; }).length;
      return '처방(' + rxSummary() + ')을 확인하세요 — 필요 물품 ' + okN + '개를 눌러 카트에 담으세요. 생리식염수·수돗물·바셀린은 함정 −2!';
    }
    if (step === 'check') {
      var c = S.check;
      if (S.hygList.main.count < 1) return '먼저 손위생을 수행하세요 — 상단 [손소독제]를 누르고 파란 원 안을 문지르세요(6단계).';
      if (c.openQ !== 'open') return '대상자 확인 — “성함이 어떻게 되세요?”로 개방형 질문하세요(폐쇄형 질문 −2!).';
      if (!c.matched) return '입원팔찌를 처방지(클립보드)의 점선 원으로 끌어다 성명·등록번호를 대조하세요.';
      if (!c.explained) return '대상자에게 산소요법의 목적·절차를 설명하세요 — 왼쪽 [목적·절차 설명 0.9초 꾹]을 누르고 있으세요.';
      if (!c.rxcheck) return '처방지의 처방(유량·시간)을 확인하세요 — 화면의 [처방 확인] 버블을 누르세요.';
      if (!c.breath) return '호흡 상태를 사정하세요 — [호흡 상태 사정] 버블을 누르세요(호흡수·호흡양상·피부색·호흡곤란).';
      if (!c.spo2chk) return 'SpO₂ 측정기로 기준값을 확인하세요 — [SpO₂ 측정] 버블을 누르세요.';
      return '손위생·대상자 확인·처방 확인·호흡 사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'position') {
      var p = S.position;
      if (!p.posOk) return '침대 등받이 슬라이더로 상체를 30~45° 올려 반좌위로 돕습니다(평평한 앙와위 −2!).';
      if (!p.nostrils) return '콧등의 [비공 개통성]을 눌러 양쪽 비공 개통성을 확인하세요.';
      if (!p.secretion) return '분비물·딱지·폐색 확인 — [분비물·폐색 확인] 버블을 누르세요.';
      return '체위·비공 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'humidifier') {
      var hm = S.humid;
      if (!hm.rows.fill) return '습윤병에 채울 물을 고르세요 — 트레이의 [멸균 증류수]를 습윤병(MAX 표시선)으로 끌어다 놓으세요(생리식염수·수돗물 −2!).';
      if (!hm.rows.assemble) return '유량계와 습윤병을 연결하세요 — [유량계·습윤병 연결] 버블을 누르세요.';
      if (!hm.rows.wall) return 'Wall O2 벽면 산소 콘센트에 유량계를 꽂으세요 — [Wall O2 연결] 버블을 누르세요.';
      if (!hm.rows.leak) return '기포·누출이 없는지 확인하세요 — [기포·누출 확인] 버블을 누르세요.';
      return '습윤병·유량계 연결 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'flow') {
      var fs = S.flowSt;
      if (!fs.touched || !flowOkVal(fs.val)) return '유량계 슬라이더로 구슬 중심을 처방 ' + flowText(S.flowTarget) + ' L/min 눈금에 맞추세요(표준 1~6 L/min · 6 초과·COPD >2 −2!).';
      if (!fs.eye) return '눈높이에서 구슬 중심을 확인하세요 — 왼쪽 [눈높이에서 구슬 중심 확인 0.9초 꾹]을 누르세요.';
      if (!fs.hand) return '캐뉼라 끝을 손등에 대어 산소 흐름을 확인하세요 — [손등에 산소 흐름 확인] 버블.';
      return '처방 유량 조절 완료 — ' + flowText(S.flowTarget) + ' L/min · [확인 완료 →]';
    }
    if (step === 'apply') {
      var a = S.apply;
      if (!a.rows.insert) return '트레이의 [비강 캐뉼라]를 양쪽 콧구멍(점선 원)으로 끌어다 놓으세요 — 갈래는 코 안쪽 곡선 따라 아래로(위로·거꾸로 −2).';
      if (!(a.earL && a.earR)) return '캐뉼라를 양쪽 귀 뒤로 걸어 넘기세요 — 남은 귀 뒤 점선 원으로 끌어다 놓으세요.';
      if (!a.rows.chin) return '캐뉼라를 턱 아래 조절기(점선 원)로 끌어다 고정하세요.';
      if (!a.snugOk) return '고정 강도를 정하세요 — 손가락 하나 들어갈 정도로 편안하게(너무 꽉 조임 −2).';
      return '비강 캐뉼라 적용 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'skinprot') {
      var sk = S.skinprot;
      if (!sk.check) return '귀 뒤·콧속 피부를 확인하세요 — [귀 뒤·콧속 피부 확인] 버블을 누르세요.';
      if (!sk.gauze) return '트레이의 [거즈]를 귀 뒤(점선 원)로 끌어다 완충하세요.';
      if (!sk.water) return '트레이의 [수용성 젤리]를 콧속(점선 원)으로 끌어다 적용하세요(바셀린·유성 연고 −2!).';
      return '귀 뒤·콧속 피부 보호 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'safety') {
      var sf = S.safety;
      if (!sf.rows.sign) return '트레이의 [‘금연·산소 사용 중’ 표지판]을 벽면의 점선 원으로 끌어다 부착하세요.';
      var missF = SAFETY_SHORT.filter(function (r) { return !sf.rows[r[0]]; });
      if (missF.length) return '산소 안전 교육 ' + (4 - missF.length) + '/4 — [ ' + missF[0][1] + ' ] 버블을 눌러 설명하세요.';
      return '산소 안전 교육·표지판 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'recheck') {
      var rc = S.recheck, measN = RECH_MEAS.filter(function (r) { return rc.meas[r[0]]; }).length;
      if (measN < 5) { var mm = RECH_MEAS.filter(function (r) { return !rc.meas[r[0]]; })[0]; return '효과 재평가 ' + measN + '/5 — ' + mm[1].replace(/^[①②③④⑤]\s*/, '') + ' 버블을 누르세요.'; }
      if (S.branch !== 'normal') {
        var acts = BRANCH_ACT[S.branch], missAc = acts.filter(function (r) { return !rc.act[r[0]]; });
        if (missAc.length) return '⚠ ' + BRANCH_LABEL[S.branch] + ' — 대응 ' + (acts.length - missAc.length) + '/' + acts.length + ': ' + missAc[0][1] + ' (보고 누락 −2!)';
      }
      return '효과 재평가 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'finish') {
      var fi = S.finish;
      if (!(fi.rows.mouth && fi.rows.adjust)) return '대상자 교육 — 왼쪽 [대상자 교육 0.9초 꾹]을 눌러 입 다물고 코로 호흡·임의 유량 조절 금지를 설명하세요.';
      var missFi = FIN_ROWS.filter(function (r) { return !fi.rows[r[0]]; });
      if (missFi.length) return '마무리 ' + (5 - missFi.length) + '/5 — ' + missFi[0][1].replace(/^[①②③④⑤]\s*/, '') + ' 버블을 누르세요.';
      if (S.hygList.fin.count < 1) return '마무리 손위생을 수행하세요 — 상단 [손소독제] 6단계.';
      return '마무리 완료 — [간호 완료 →]를 누르세요.';
    }
    if (step === 'recordstep') return '간호기록지에 주호소(c.c)·산소 유량(L/min)·전달 기구(비강 캐뉼라)·습윤병 여부·전/후 SpO₂ & RR·대상자 반응을 기록하세요.';
    return '';
  }

  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="o2-cd-in"><span class="o2-cd-ring"><i id="o2-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="o2-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="o2-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('o2-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('o2-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }
  function instRefresh() { if (M && S && !S.complete) M.refs.instTx.textContent = curInstruction(); }

  /* ═══════════════════════════════════════════════════════════════
     단계별 무대 오버레이 · 도크(상태·홀드·슬라이더)
     ═══════════════════════════════════════════════════════════════ */
  /* ═══════════════════════════════════════════════════════════════
     단계별 무대 오버레이 · 도크(상태·홀드·슬라이더)
     ═══════════════════════════════════════════════════════════════ */
  function dockHTML(title, rows, extra) {
    var h = '<div class="o2-card o2-dock" id="o2-dock"><div class="t">' + title + '</div>';
    rows.forEach(function (r) {
      if (!r) return;
      h += '<div class="dk-row' + (r[0] ? ' ok' : '') + '"><span>' + (r[0] ? '✓' : '○') + '</span>' + r[1] + '</div>';
    });
    if (extra) h += extra;
    return h + '</div>';
  }
  function rxCardHTML() {
    var p = S.patient;
    return '<div class="o2-card o2-rxcard" id="o2-rxcard">' +
      '<div class="t">📋 처방 · <span class="o2-rxtp">O₂</span></div>' +
      '<div class="rxline">' + esc(rxSummary()) + '</div>' +
      '<div class="rxsub">' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ') · ' + esc(p.room) + ' · ' + esc(p.dx) + '</div>' +
      '</div>';
  }
  function flowBallY(v) { var y = FLOWG.y1 - FLOWG.dy * (v - 1); return clamp(y, 80, 208); }
  function flowGaugeHTML() {
    var fs = S.flowSt, val = fs.val, tgt = S.flowTarget;
    var h = '<div class="o2-gaugeov" style="left:' + pct(FLOWG.x, FW) + ';top:' + pct(FLOWG.y, FH) + ';width:' + pct(FLOWG.w, FW) + ';height:' + pct(FLOWG.h, FH) + ';" aria-hidden="true">' +
      '<svg viewBox="0 0 42 164" preserveAspectRatio="none">' +
      '<rect x="0.5" y="0.5" width="41" height="163" rx="5" fill="rgba(232,244,253,.93)" stroke="#9fc2da" stroke-width="1"/>';
    for (var v = 1; v <= 6; v++) {
      var ly = flowBallY(v) - FLOWG.y;
      var hit = Math.abs(v - tgt) < 0.01;
      h += '<line x1="3" y1="' + ly.toFixed(1) + '" x2="17" y2="' + ly.toFixed(1) + '" stroke="' + (hit ? '#12906c' : '#3d5666') + '" stroke-width="' + (hit ? 2.4 : 1.4) + '"/>';
      h += '<text x="31" y="' + (ly + 3.6).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="' + (hit ? '#0c7a5c' : '#17364d') + '">' + v + '</text>';
    }
    var by = flowBallY(val) - FLOWG.y;
    h += '<circle id="o2-flow-ball" cx="11" cy="' + by.toFixed(1) + '" r="6.6" fill="url(#o2BallG)" stroke="#8a4a0a" stroke-width="1.2"/>';
    h += '</svg></div>';
    return h;
  }
  function updateFlowGauge() {
    if (!S || !M) return;
    var fs = S.flowSt, b = document.getElementById('o2-flow-ball');
    if (b) b.setAttribute('cy', (flowBallY(fs.val) - FLOWG.y).toFixed(1));
    var vEl = document.getElementById('o2-flow-val'); if (vEl) vEl.textContent = flowText(fs.val);
  }

  function sceneForStep() {
    var id = curStep().id;
    if (id === 'prep') return cartScene();
    if (id === 'check' || id === 'recordstep') return suppliesScene();
    if (id === 'position' || id === 'apply' || id === 'skinprot' || id === 'finish') return cannulaScene();
    if (id === 'humidifier' || id === 'flow') return humidScene();
    if (id === 'safety' || id === 'recheck') return safetyScene();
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
      h += '<div class="o2-card o2-rxcard" id="o2-rxcard">' +
        '<div class="t">📋 처방 · <span class="o2-rxtp">O₂</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.dx) + '</div>' +
        '<div class="rxsub rxneed">비강 캐뉼라·산소 유량계(Flowmeter)·멸균 증류수 습윤병·산소 연결 튜브·SpO₂ 측정기·청진기·‘금연·산소 사용 중’ 표지판·거즈(귀 뒤 보호용)·손소독제·간호기록지 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="o2-chip o2-countchip">🧺 담은 물품 <b id="o2-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[12];
        h += '<div class="o2-slot sm" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b></div>';
      });
    } else if (id === 'check') {
      var c = S.check;
      h += dockHTML('🧼 손위생 · 대상자 확인 · 처방 확인 · 호흡 사정', [
        [S.hygList.main.count > 0, '손위생 (상단 손소독제)'],
        [c.openQ === 'open', '개방형 질문'],
        [c.matched, '입원팔찌 ↔ 처방 대조'],
        [c.explained, '목적·절차 설명'],
        [c.rxcheck, '처방 확인 (유량·시간)'],
        [c.breath, '호흡 상태 사정'],
        [c.spo2chk, 'SpO₂ 측정']
      ], c.explained ? '' : holdBtn('checkExplain', '목적·절차 설명 (0.9초 꾹)', '누르고 있기'));
      if (c.openQ !== 'open') h += dhot('o2-cq', 'open', ZS.check.open[0], ZS.check.open[1], bubInner('💬', '성함 질문', '“성함이 어떻게 되세요?”'), 'o2-bub', '개방형 질문');
      h += dhot('o2-cq', 'closed', ZS.check.trap[0], ZS.check.trap[1], bubInner('🚫', '폐쇄형 질문', '“OO님 맞으시죠?” −2'), 'o2-bub o2-bub-bad' + (c.trapClosed ? ' bad' : ''), '폐쇄형 질문 함정');
      if (!c.matched) h += ditem('band', ZS.check.band[0], ZS.check.band[1], 'band', '입원팔찌');
      h += dzone('o2-zone', 'rx', ZS.check.rx[0], ZS.check.rx[1], 46, '처방지<br>성명·등록번호 대조', c.matched ? 'done' : '');
      if (c.matched && !c.rxcheck) h += dhot('o2-check-act', 'rx', ZS.check.act[0], ZS.check.act[1], bubInner('📋', '처방 확인', 'O₂ ' + flowText(S.flowTarget) + ' L/min · ' + S.flowHours + '시간'), 'o2-bub', '처방 확인');
      else if (c.rxcheck && !c.breath) h += dhot('o2-check-act', 'breath', ZS.check.act[0], ZS.check.act[1], bubInner('🩺', '호흡 상태 사정', '호흡수·호흡양상·청색증·호흡곤란'), 'o2-bub', '호흡 상태 사정');
      else if (c.breath && !c.spo2chk) h += dhot('o2-check-act', 'spo2', ZS.check.act[0], ZS.check.act[1], bubInner('🫁', 'SpO₂ 측정', '기준값 확인'), 'o2-bub', 'SpO₂ 측정');
    } else if (id === 'position') {
      var p = S.position;
      h += dockHTML('🛏 체위 · 비공 개통성 확인', [
        [p.posOk, p.posOk ? (p.pos === 'sit' ? '좌위(기좌위) ' + p.angle + '° ✓' : '반좌위 ' + p.angle + '° ✓') : '상체 거상 30~45° (현재 ' + p.angle + '°)'],
        [p.nostrils, '양쪽 비공 개통성 확인'],
        [p.secretion, '분비물·폐색 확인']
      ], sliderHTML('bedAngle', '침대 등받이 상체 거상', 0, 60, 5, p.angle, '°', p.posOk, '반좌위 30~45° · 좌위 60° — 평평한 앙와위 −2!'));
      if (!p.nostrils) h += spot('o2-nostril', null, ZS.position.nostril[0], ZS.position.nostril[1], '비공 개통성', '양쪽 콧구멍 확인', '', '양쪽 비공 개통성 확인');
      if (!p.secretion) h += dhot('o2-nostril-sec', null, ZS.position.sec[0], ZS.position.sec[1], bubInner('👃', '분비물·폐색 확인', '없으면 부드럽게 닦아 개통'), 'o2-bub', '분비물·폐색 확인');
      h += dhot('o2-pos-trap', null, ZS.position.supine[0], ZS.position.supine[1], bubInner('🚫', '평평한 앙와위로 눕힘', '−2'), 'o2-bub o2-bub-bad' + (p.supineTrap ? ' bad' : ''), '평평한 앙와위 함정');
    } else if (id === 'humidifier') {
      var hm = S.humid;
      h += dockHTML('💧 습윤병 준비 · 유량계 연결', [
        [hm.rows.fill, '멸균 증류수 표시선까지'],
        [hm.rows.assemble, '유량계 · 습윤병 연결'],
        [hm.rows.wall, 'Wall O2 벽면 콘센트 연결'],
        [hm.rows.leak, '기포 · 누출 없음 확인']
      ]);
      if (!hm.rows.fill) h += dzone('o2-zone', 'bottle', ZS.humid.bottle[0], ZS.humid.bottle[1], 58, '습윤병<br>MAX 표시선까지', '');
      else if (!hm.rows.assemble) h += dhot('o2-hum-act', 'assemble', ZS.humid.assemble[0], ZS.humid.assemble[1], bubInner('🔗', '유량계·습윤병 연결', '결합부 조여 고정'), 'o2-bub', '유량계·습윤병 연결');
      else if (!hm.rows.wall) h += dhot('o2-hum-act', 'wall', ZS.humid.wall[0], ZS.humid.wall[1], bubInner('🔌', 'Wall O2 연결', '벽면 산소 콘센트에 꽂기'), 'o2-bub', 'Wall O2 연결');
      else if (!hm.rows.leak) h += dhot('o2-hum-act', 'leak', ZS.humid.leak[0], ZS.humid.leak[1], bubInner('🫧', '기포·누출 확인', '잠근 상태에서 확인'), 'o2-bub', '기포·누출 확인');
    } else if (id === 'flow') {
      var fs = S.flowSt, okT = flowOkVal(fs.val);
      h += dockHTML('🎈 처방 유량 조절 — ' + flowText(S.flowTarget) + ' L/min', [
        [fs.touched && okT, '구슬 중심을 처방 눈금 ' + flowText(S.flowTarget) + ' L/min에 맞춤'],
        [fs.eye, '눈높이에서 구슬 중심 확인'],
        [fs.hand, '손등에 산소 흐름 확인']
      ], sliderHTML('flow', '처방 산소 유량', 0, 10, 0.5, fs.val, ' L/min', fs.touched && okT, '표준 1~6 L/min · 6 초과 −2 · COPD 1~2 L/min') +
         ((fs.touched && okT && !fs.eye) ? holdBtn('eyeCheck', '눈높이에서 구슬 중심 확인 (0.9초 꾹)', '눈높이 맞춤') : ''));
      h += flowGaugeHTML();
      if (fs.eye && !fs.hand) h += dhot('o2-flow-hand', null, ZS.flow.hand[0], ZS.flow.hand[1], bubInner('🖐', '손등에 산소 흐름 확인', '캐뉼라 끝을 손등에 대기'), 'o2-bub', '손등에 산소 흐름 확인');
    } else if (id === 'apply') {
      var ap = S.apply;
      h += dockHTML('👃 비강 캐뉼라 적용', [
        [ap.rows.insert, '비공 삽입 (갈래 아래로)'],
        [ap.earL && ap.earR, '양쪽 귀 뒤 ' + (ap.earL ? '✓' : '○') + (ap.earR ? '✓' : '○')],
        [ap.rows.chin, '턱 아래 조절기 고정'],
        [ap.snugOk, '편안하게 고정 (손가락 하나)']
      ]);
      if (!ap.rows.insert) {
        h += dzone('o2-zone', 'nostril', ZS.apply.nostril[0], ZS.apply.nostril[1], 38, '양쪽 비공<br>아래로 삽입', '');
        h += dhot('o2-apply-trap', 'up', ZS.apply.dirTrap[0], ZS.apply.dirTrap[1], bubInner('🚫', '거꾸로(위쪽) 삽입', '점막 자극 −2'), 'o2-bub o2-bub-bad', '거꾸로 삽입 함정');
      } else if (!(ap.earL && ap.earR)) {
        if (!ap.earL) h += dzone('o2-zone', 'earL', ZS.apply.earL[0], ZS.apply.earL[1], 34, '귀 뒤<br>(좌)', '');
        if (!ap.earR) h += dzone('o2-zone', 'earR', ZS.apply.earR[0], ZS.apply.earR[1], 34, '귀 뒤<br>(우)', '');
      } else if (!ap.rows.chin) {
        h += dzone('o2-zone', 'chin', ZS.apply.chin[0], ZS.apply.chin[1], 34, '턱 아래<br>조절기', '');
      } else if (!ap.snugOk) {
        h += dhot('o2-apply-snug', 'snug', ZS.apply.snug[0], ZS.apply.snug[1], bubInner('👌', '손가락 하나 들어갈 정도', '편안하게 고정'), 'o2-bub', '편안하게 고정');
        h += dhot('o2-apply-snug', 'tight', ZS.apply.tight[0], ZS.apply.tight[1], bubInner('🚫', '너무 꽉 조여 고정', '압박 손상 −2'), 'o2-bub o2-bub-bad', '너무 꽉 조임 함정');
      }
    } else if (id === 'skinprot') {
      var sk = S.skinprot;
      h += dockHTML('🩹 귀 뒤 · 콧속 피부 보호', [
        [sk.check, '귀 뒤·콧속 피부 확인'],
        [sk.gauze, '거즈 완충 (귀 뒤)'],
        [sk.water, '수용성 젤리 (콧속)']
      ]);
      if (!sk.check) {
        h += dhot('o2-skin-check', null, ZS.skin.check[0], ZS.skin.check[1], bubInner('🔍', '귀 뒤·콧속 피부 확인', '발적·압박·습기·손상 여부'), 'o2-bub', '귀 뒤·콧속 피부 확인');
      } else {
        if (!sk.gauze) h += dzone('o2-zone', 'ear', ZS.skin.ear[0], ZS.skin.ear[1], 36, '귀 뒤<br>거즈 완충', '');
        if (!sk.water) h += dzone('o2-zone', 'nose', ZS.skin.nose[0], ZS.skin.nose[1], 32, '콧속<br>수용성 젤리', '');
      }
    } else if (id === 'safety') {
      var sf = S.safety;
      h += dockHTML('🔥 산소 안전 교육 · ‘금연·화기 엄금’ 표지판', [
        [sf.rows.sign, '표지판 부착'],
        [sf.rows.smoke, '흡연(라이터·담배) 엄금'],
        [sf.rows.flame, '화기·가스·전기기구 주의'],
        [sf.rows.oily, '유성 연고·바셀린·알코올 금지']
      ]);
      if (!sf.rows.sign) h += dzone('o2-zone', 'sign', ZS.safety.sign[0], ZS.safety.sign[1], 58, '표지판<br>부착 위치', '');
      if (!sf.rows.smoke) h += dhot('o2-safety-edu', 'smoke', ZS.safety.smoke[0], ZS.safety.smoke[1], bubInner('🚭', '흡연 엄금', '라이터·성냥·담배'), 'o2-bub', '흡연 엄금 설명');
      if (!sf.rows.flame) h += dhot('o2-safety-edu', 'flame', ZS.safety.flame[0], ZS.safety.flame[1], bubInner('🔥', '화기·가스 주의', '가스레인지·전기기구·정전기'), 'o2-bub', '화기·가스 주의 설명');
      if (!sf.rows.oily) h += dhot('o2-safety-edu', 'oily', ZS.safety.oily[0], ZS.safety.oily[1], bubInner('🧴', '유성 연고 금지', '바셀린·알코올'), 'o2-bub', '유성 연고 금지 설명');
      h += dhot('o2-safety-trap', null, ZS.safety.trap[0], ZS.safety.trap[1], bubInner('🚫', '표지판 없이 말로만 설명', '−2'), 'o2-bub o2-bub-bad' + (sf.trap ? ' bad' : ''), '표지판 누락 함정');
    } else if (id === 'recheck') {
      var rc = S.recheck;
      var mn = RECH_MEAS.filter(function (r) { return rc.meas[r[0]]; }).length;
      var rrows = [
        [rc.meas.spo2, 'SpO₂ 재측정' + (rc.meas.spo2 ? ' — ' + S.spo2Post + '%' : '')],
        [rc.meas.rr, '호흡수(RR)' + (rc.meas.rr ? ' — ' + S.rrPost + '회/분' : '')],
        [rc.meas.pattern, '호흡양상'],
        [rc.meas.color, '피부색·청색증'],
        [rc.meas.mouth, '구강 호흡']
      ];
      if (S.branch !== 'normal' && mn === 5) {
        var actsR = BRANCH_ACT[S.branch];
        var dnR = actsR.filter(function (a) { return rc.act[a[0]]; }).length;
        rrows.push([dnR === actsR.length, '⚠ ' + BRANCH_LABEL[S.branch] + ' 대응·보고 ' + dnR + '/' + actsR.length]);
      }
      h += dockHTML('🔄 산소요법 효과 재평가 (5~10분 후)', rrows);
      RECH_MEAS.forEach(function (r) {
        if (rc.meas[r[0]]) return;
        var p = ZS.recheck[r[0]];
        var subT = r[0] === 'spo2' ? '적용 후 변화 확인' : r[0] === 'rr' ? '분당 호흡수 세기' : r[0] === 'pattern' ? '깊이·속도·부속근' : r[0] === 'color' ? '입술 청색증 확인' : '입 벌리고 숨쉬는지';
        h += dhot('o2-rech-meas', r[0], p[0], p[1], bubInner(RECH_ICON[r[0]], RECH_SHORT[r[0]], subT), 'o2-bub', r[1]);
      });
      if (mn === 5) {
        if (S.branch !== 'normal') {
          var nextA = BRANCH_ACT[S.branch].filter(function (a) { return !rc.act[a[0]]; })[0];
          if (nextA) h += dhot('o2-rech-act', nextA[0], ZS.recheck.act[0], ZS.recheck.act[1], bubInner(ACT_ICON[nextA[0]] || '⚠', ACT_SHORT[nextA[0]] || nextA[1], '이상 반응 대응·보고'), 'o2-bub', nextA[1]);
          h += dhot('o2-rech-trap', null, ZS.recheck.trap[0], ZS.recheck.trap[1], bubInner('🚫', '보고 없이 산소 유지', '−2'), 'o2-bub o2-bub-bad' + (rc.trap ? ' bad' : ''), '보고 누락 함정');
        } else {
          h += dhot('o2-rech-trap', null, ZS.recheck.trap[0], ZS.recheck.trap[1], bubInner('🚫', '확인 없이 산소요법 종료', '−2'), 'o2-bub o2-bub-bad' + (rc.trap ? ' bad' : ''), '확인 없이 종료 함정');
        }
      }
    } else if (id === 'finish') {
      var fi = S.finish;
      h += dockHTML('🧺 대상자 교육 · 정리 · 마무리 손위생', [
        [fi.rows.mouth && fi.rows.adjust, '입 다물고 코로 호흡·임의 유량 조절 금지 설명'],
        [fi.rows.tidy, '튜브 정리·편안한 자세'],
        [fi.rows.callbell, '호출벨 손 닿는 곳'],
        [fi.rows.safety, '피부·화재 위험 설명·침상 안전'],
        [S.hygList.fin.count > 0, '마무리 손위생 (상단 손소독제)']
      ], fi.rows.mouth ? '' : holdBtn('finEdu', '대상자 교육 (0.9초 꾹)', '입 다물고 코로 호흡·임의 유량 조절 금지'));
      if (!fi.rows.tidy) h += dhot('o2-fin-item', 'tidy', ZS.finish.tidy[0], ZS.finish.tidy[1], bubInner('🛏', '튜브 정리', '당기지 않게·편안한 자세'), 'o2-bub', '튜브 정리');
      if (!fi.rows.callbell) h += dhot('o2-fin-item', 'callbell', ZS.finish.callbell[0], ZS.finish.callbell[1], bubInner('🔔', '호출벨', '손 닿는 곳에 두기'), 'o2-bub', '호출벨');
      if (!fi.rows.safety) h += dhot('o2-fin-item', 'safety', ZS.finish.safety[0], ZS.finish.safety[1], bubInner('💬', '피부·화재 위험 설명', '침상·안전 확인'), 'o2-bub', '피부·화재 위험 설명');
    } else if (id === 'recordstep') {
      h += dockHTML('🗒 간호기록지 작성', [[false, '기록지 열어 작성하기']]);
      h += '<div class="o2-chip o2-bpchip" style="left:auto;right:2%;top:2%;">SpO₂ ' + S.spo2Init + '→' + S.spo2Post + '% · ' + esc(rxSummary()) + '</div>';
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="o2-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else if (id === 'humidifier') {
      M.refs.tray.classList.remove('hidden');
      M.refs.trayTitle.textContent = '습윤병에 넣을 물'; M.refs.traySub.textContent = '습윤병(MAX 표시선)으로 끌어다 놓으세요';
      WATER_LIST.forEach(function (e) {
        var done = S.humid.rows.fill && S.humid.fluid === e[0]; var armed = S.armed === ('water:' + e[0]);
        var ico = e[0] === 'distilled' ? 'distilled' : e[0] === 'saline' ? 'saline' : 'tap';
        list.insertAdjacentHTML('beforeend', '<button type="button" class="o2-tray-item' + (armed ? ' armed' : (done ? ' sel' : '')) + '" data-tool="water" data-k="' + e[0] + '"><span class="tic">' + ic(ico) + '</span><b>' + esc(e[1]) + '</b><small>' + (done ? '채움 ✓' : '') + '</small></button>');
      });
    } else if (id === 'apply') {
      M.refs.tray.classList.remove('hidden');
      M.refs.trayTitle.textContent = '비강 캐뉼라'; M.refs.traySub.textContent = '비공 → 귀 뒤 → 턱 아래로 끌어다 놓으세요';
      APPLY_LIST.forEach(function (e) {
        var armed = S.armed === ('apply:' + e[0]);
        list.insertAdjacentHTML('beforeend', '<button type="button" class="o2-tray-item' + (armed ? ' armed' : '') + '" data-tool="apply" data-k="' + e[0] + '"><span class="tic">' + ic('cannula') + '</span><b>' + esc(e[1]) + '</b><small>' + (armed ? '선택됨' : '끌어다 놓기') + '</small></button>');
      });
    } else if (id === 'skinprot') {
      M.refs.tray.classList.remove('hidden');
      M.refs.trayTitle.textContent = '피부 보호 용품'; M.refs.traySub.textContent = '귀 뒤·콧속(점선 원)으로 끌어다 놓으세요';
      SKIN_LIST.forEach(function (e) {
        var done = (e[0] === 'gauze' && S.skinprot.gauze) || (e[0] === 'jelly' && S.skinprot.water) || (e[0] === 'vaseline' && S.skinprot.oily);
        var armed = S.armed === ('skin:' + e[0]);
        var ico = e[0] === 'gauze' ? 'gauze' : e[0] === 'jelly' ? 'jelly' : 'vaseline';
        list.insertAdjacentHTML('beforeend', '<button type="button" class="o2-tray-item' + (armed ? ' armed' : (done ? ' sel' : '')) + '" data-tool="skin" data-k="' + e[0] + '"><span class="tic">' + ic(ico) + '</span><b>' + esc(e[1]) + '</b><small>' + (done ? '적용 ✓' : '') + '</small></button>');
      });
    } else if (id === 'safety') {
      M.refs.tray.classList.remove('hidden');
      M.refs.trayTitle.textContent = '안전 표지판'; M.refs.traySub.textContent = '벽면의 표지판 위치로 끌어다 놓으세요';
      SIGN_LIST.forEach(function (e) {
        var done = S.safety.rows.sign; var armed = S.armed === ('sign:' + e[0]);
        list.insertAdjacentHTML('beforeend', '<button type="button" class="o2-tray-item' + (armed ? ' armed' : (done ? ' sel' : '')) + '" data-tool="sign" data-k="' + e[0] + '"><span class="tic">' + ic('sign') + '</span><b>' + esc(e[1]) + '</b><small>' + (done ? '부착 ✓' : '') + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function checkReady() { var c = S.check; return S.hygList.main.count > 0 && c.openQ === 'open' && c.matched && c.explained && c.rxcheck && c.breath && c.spo2chk; }
  function positionReady() { var p = S.position; return p.posOk && p.nostrils && p.secretion; }
  function humidReady() { var hm = S.humid; return hm.rows.fill && hm.rows.assemble && hm.rows.wall && hm.rows.leak; }
  function flowReady() { var f = S.flowSt; return f.touched && flowOkVal(f.val) && f.eye && f.hand; }
  function applyReady() { var a = S.apply; return a.rows.insert && a.earL && a.earR && a.rows.chin && a.snugOk; }
  function skinprotReady() { var s = S.skinprot; return s.check && s.gauze && s.water; }
  function safetyReady() { var q = S.safety; return q.rows.sign && q.rows.smoke && q.rows.flame && q.rows.oily; }
  function recheckReady() {
    var rc = S.recheck;
    if (!RECH_MEAS.every(function (r) { return rc.meas[r[0]]; })) return false;
    if (S.branch !== 'normal') return BRANCH_ACT[S.branch].every(function (r) { return rc.act[r[0]]; });
    return true;
  }
  function finishReady() { return FIN_ROWS.every(function (r) { return S.finish.rows[r[0]]; }) && S.hygList.fin.count > 0; }
  function paintCta() {
    if (!M) return;
    var id = curStep().id, h = '';
    if (S.complete) {
      h = '<button type="button" class="o2-cta sub" data-act="o2-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') h = '<button type="button" class="o2-cta" data-act="o2-prep-done">준비 완료 →</button>';
    else if (id === 'check') h = '<button type="button" class="o2-cta" data-act="o2-check-done">확인 완료 →</button>';
    else if (id === 'position') h = '<button type="button" class="o2-cta" data-act="o2-pos-done">확인 완료 →</button>';
    else if (id === 'humidifier') h = '<button type="button" class="o2-cta" data-act="o2-humid-done">확인 완료 →</button>';
    else if (id === 'flow') h = '<button type="button" class="o2-cta" data-act="o2-flow-done">확인 완료 →</button>';
    else if (id === 'apply') h = '<button type="button" class="o2-cta" data-act="o2-apply-done">확인 완료 →</button>';
    else if (id === 'skinprot') h = '<button type="button" class="o2-cta" data-act="o2-skin-done">확인 완료 →</button>';
    else if (id === 'safety') h = '<button type="button" class="o2-cta" data-act="o2-safety-done">확인 완료 →</button>';
    else if (id === 'recheck') h = '<button type="button" class="o2-cta" data-act="o2-recheck-done">확인 완료 →</button>';
    else if (id === 'finish') h = '<button type="button" class="o2-cta" data-act="o2-finish-done">간호 완료 →</button>';
    else if (id === 'recordstep') h = '<button type="button" class="o2-cta" data-act="o2-open-record">간호기록지 작성 →</button>';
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
    if (id === 'humidifier') S.humid = newHumid();
    if (id === 'flow') S.flowSt = newFlow();
    if (id === 'apply') S.apply = newApply();
    if (id === 'skinprot') S.skinprot = newSkinProt();
    if (id === 'safety') S.safety = newSafety();
    if (id === 'recheck') S.recheck = newRecheck();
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(17, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(),
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(17, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__O2SIM_SESSION = { key: (window.__O2SIM_SESSION && window.__O2SIM_SESSION.key) || '17o2|practice', S: S };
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
  function applyCheckRx() {
    var c = S.check;
    if (c.matched) return;
    c.matched = true; S.armed = null; fx('drop');
    toast('입원팔찌 ↔ 처방지 성명·등록번호 대조 일치 ✓', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyCheckAct(k) {
    var c = S.check;
    if (k === 'rx') { if (c.rxcheck) return; c.rxcheck = true; fx('tap'); toast('처방 확인 ✓ — 비강 캐뉼라 O₂ ' + flowText(S.flowTarget) + ' L/min · ' + S.flowHours + '시간', 'ok'); }
    else if (k === 'breath') { if (c.breath) return; c.breath = true; fx('tap'); toast('호흡 상태 사정 ✓ — 호흡수 ' + S.rrInit + '회/분 · 호흡양상 불규칙 · 청색증 없음 · 호흡곤란 호소', 'ok'); }
    else if (k === 'spo2') { if (c.spo2chk) return; c.spo2chk = true; fx('tap'); toast('SpO₂ 기준값 확인 ✓ — ' + S.spo2Init + '% (95% 미만 저산소)', S.spo2Init < 95 ? 'warn' : 'ok'); }
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyNostril() {
    var p = S.position;
    if (p.nostrils) return;
    p.nostrils = true; fx('tap');
    toast('양쪽 비공 개통성 확인 ✓ — 분비물·폐색 없이 개통', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applySecretion() {
    var p = S.position;
    if (p.secretion) return;
    p.secretion = true; fx('tap');
    toast('분비물·딱지·폐색 없음 ✓ — 있으면 부드럽게 닦아 개통 유지', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyPosTrap() {
    if (!S) return;
    S.position.supineTrap = true; S.position.angle = 0; S.position.posOk = false; S.position.pos = '';
    addErr('pos-supine', '평평한 앙와위는 횡격막을 압박해 호흡곤란을 악화시킵니다 — 반좌위(상체 30~45°) 또는 좌위로 돕습니다 (−2)', 'pos-supine', 2);
    paintOverlay(); instRefresh();
  }
  function applyWater(kind) {
    var hm = S.humid;
    if (hm.rows.fill) return;
    if (kind === 'distilled') {
      hm.fluid = 'distilled'; hm.fluidOk = true; hm.rows.fill = true; S.armed = null; fx('drop');
      toast('멸균 증류수 ✓ — 습윤병 MAX 표시선까지 채움', 'ok');
      paintTray(); paintOverlay(); paintCta(); instRefresh(); return;
    }
    hm.fluid = kind; hm.fluidOk = false;
    if (kind === 'saline') addErr('hum-saline', '생리식염수를 습윤병에 채우면 염분이 결정화돼 유량계·캐뉼라를 막고 기도를 자극합니다 — 반드시 멸균 증류수를 사용합니다 (−2)', 'hum-saline', 2);
    else addErr('hum-tap', '수돗물은 세균·불순물이 있어 습윤병에 사용하지 않습니다 — 멸균 증류수를 표시선까지 채웁니다 (−2)', 'hum-tap', 2);
    paintTray(); paintOverlay(); instRefresh();
  }
  function applyHumAct(k) {
    var hm = S.humid;
    if (k === 'assemble') { if (hm.rows.fill && !hm.rows.assemble) { hm.rows.assemble = true; fx('tap'); toast('유량계·습윤병 연결 ✓ — 결합부를 조여 고정', 'ok'); } }
    else if (k === 'wall') { if (hm.rows.assemble && !hm.rows.wall) { hm.rows.wall = true; fx('tap'); toast('Wall O2 벽면 산소 콘센트에 연결 ✓', 'ok'); } }
    else if (k === 'leak') { if (hm.rows.wall && !hm.rows.leak) { hm.rows.leak = true; fx('tap'); toast('기포·누출 없음 ✓ — 잠근 상태에서 기포가 수시로 올라옴', 'ok'); } }
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyCannulaZone(zk) {
    var a = S.apply;
    if (zk === 'nostril') {
      if (a.rows.insert) return;
      a.rows.insert = true; a.dirOk = true; S.armed = null; fx('drop');
      toast('비강 캐뉼라 삽입 ✓ — 갈래를 코 안쪽 곡선을 따라 아래로 양쪽 비공에', 'ok');
    } else if (zk === 'earL') {
      if (!a.rows.insert || a.earL) return;
      a.earL = true; S.armed = null; fx('drop'); toast('왼쪽(환자 우측) 귀 뒤로 걸어 넘김 ✓', 'ok');
      if (a.earL && a.earR) { a.rows.ears = true; toast('양쪽 귀 뒤 걸이 완료 ✓ — 이제 턱 아래 조절기로', 'ok'); }
    } else if (zk === 'earR') {
      if (!a.rows.insert || a.earR) return;
      a.earR = true; S.armed = null; fx('drop'); toast('오른쪽(환자 좌측) 귀 뒤로 걸어 넘김 ✓', 'ok');
      if (a.earL && a.earR) { a.rows.ears = true; toast('양쪽 귀 뒤 걸이 완료 ✓ — 이제 턱 아래 조절기로', 'ok'); }
    } else if (zk === 'chin') {
      if (!a.rows.ears || a.rows.chin) return;
      a.rows.chin = true; S.armed = null; fx('drop');
      toast('턱 아래 조절기로 고정 위치 도달 ✓ — 고정 강도를 선택하세요', 'ok');
    }
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyApplyTrap() {
    addErr('apply-dir', '캐뉼라 갈래를 위쪽·거꾸로 삽입하면 콧속 점막을 자극하고 산소 전달이 나빠집니다 — 코 안쪽 곡선을 따라 아래를 향하게 삽입합니다 (−2)', 'apply-dir', 2);
    paintOverlay(); instRefresh();
  }
  function applySnug(k) {
    var a = S.apply;
    a.snug = k;
    if (k === 'snug') { a.snugOk = true; fx('tap'); toast('편안하게 고정 ✓ — 손가락 하나 들어갈 정도', 'ok'); }
    else { a.snugOk = false; addErr('apply-tight', '너무 꽉 조이면 코·귀 뒤 피부에 압박 손상이 생깁니다 — 편안하게 고정합니다 (−2)', 'apply-tight', 2); }
    paintOverlay(); paintCta(); instRefresh();
  }
  function applySkinCheck() {
    if (S.skinprot.check) return;
    S.skinprot.check = true; fx('tap');
    toast('귀 뒤·콧속 피부 확인 ✓ — 발적·압박·습기·손상 없음', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applySkinDrop(kind, zk) {
    var sk = S.skinprot;
    if (!sk.check) { toast('먼저 [귀 뒤·콧속 피부 확인]을 누르세요', 'info'); return; }
    if (kind === 'vaseline') {
      sk.oily = true; S.armed = null;
      addErr('skin-oily', '바셀린·유성 연고는 산소와 만나면 화재·화상 위험이 커요 — 귀 뒤·콧속에는 거즈 완충·수용성 젤리를 사용합니다 (−2)', 'skin-oily', 2);
      paintTray(); paintOverlay(); instRefresh(); return;
    }
    if (kind === 'gauze' && zk === 'ear') {
      if (sk.gauze) return;
      sk.gauze = true; S.armed = null; fx('drop'); toast('귀 뒤에 거즈 완충 적용 ✓ — 피부 압박 예방', 'ok');
      paintTray(); paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (kind === 'jelly' && zk === 'nose') {
      if (sk.water) return;
      sk.water = true; S.armed = null; fx('drop'); toast('콧속에 수용성 젤리 적용 ✓ — 건조·자극 예방', 'ok');
      paintTray(); paintOverlay(); paintCta(); instRefresh(); return;
    }
  }
  function applySign() {
    var sf = S.safety;
    if (sf.rows.sign) return;
    sf.rows.sign = true; S.armed = null; fx('drop');
    toast('‘금연·화기 엄금’ 산소 안전 표지판 부착 ✓', 'ok');
    paintTray(); paintOverlay(); paintCta(); instRefresh();
  }
  function applySafetyEdu(k) {
    var sf = S.safety;
    if (sf.rows[k]) return;
    sf.rows[k] = true; fx('tap');
    toast(k === 'smoke' ? '흡연 엄금 설명 ✓ — 라이터·성냥·담배 금지' : k === 'flame' ? '화기·가스 주의 설명 ✓ — 가스레인지·전기기구·정전기 주의' : '유성 연고·바셀린·알코올 금지 설명 ✓', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applySafetyTrap() {
    S.safety.trap = true;
    addErr('safety-sign', '‘금연·화기 엄금’ 산소 안전 표지판 없이 지나가면 화재 위험을 놓칩니다 — 침상 옆에 표지판을 부착해야 합니다 (−2)', 'safety-sign', 2);
    paintOverlay(); instRefresh();
  }
  function applyRechMeas(k) {
    var rc = S.recheck;
    if (rc.meas[k]) return;
    rc.meas[k] = true; fx('tap');
    if (k === 'spo2') toast('적용 후 SpO₂ ' + S.spo2Post + '%' + (S.branch === 'normal' ? ' — 상승' : (S.branch === 'copd' ? ' — ⚠ 과도한 상승·졸림' : (S.branch === 'dry' || S.branch === 'tubeout' ? ' — 확인' : ' — ⚠ 미회복'))), S.branch === 'normal' ? 'ok' : 'warn');
    else if (k === 'rr') toast('적용 후 RR ' + S.rrPost + '회/분', S.branch === 'normal' ? 'ok' : 'warn');
    else if (k === 'pattern') toast('호흡양상 확인 — 깊이·속도·부속근 사용 여부', 'ok');
    else if (k === 'color') toast('피부색·입술 청색증 확인 ✓', 'ok');
    else toast('구강 호흡 여부 확인 ✓', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyRechAct(k) {
    var rc = S.recheck;
    if (rc.act[k]) return;
    rc.act[k] = true; fx('tap');
    var acts = BRANCH_ACT[S.branch] || [];
    var row = acts.filter(function (a) { return a[0] === k; })[0];
    toast('이상 반응 대응 ✓ — ' + (row ? row[1] : k), 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyRechTrap() {
    S.recheck.trap = true;
    if (S.branch !== 'normal') addErr('rech-noreport', '이상 반응(' + BRANCH_LABEL[S.branch] + ')을 보고하지 않고 넘어가면 위험합니다 — 즉시 담당 의료진에게 보고·대응해야 합니다 (−2)', 'rech-noreport', 2);
    else addErr('rech-trap', 'SpO₂·호흡 상태 확인 없이 산소요법을 종료하면 이상 반응을 놓칩니다 (−2)', 'rech-trap', 2);
    paintOverlay(); instRefresh();
  }
  function applyFinItem(k) {
    var fi = S.finish;
    if (fi.rows[k]) return;
    fi.rows[k] = true; fx('tap');
    toast(k === 'tidy' ? '튜브가 당기지 않게 정리하고 편안한 자세로 ✓' : k === 'callbell' ? '호출벨을 손 닿는 곳에 두고 불편 시 즉시 알리도록 설명 ✓' : '피부 손상(코·귀)·화재 위험 설명 + 침상·안전 확인 ✓', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function dropAt(uv, key) {
    var id = curStep().id, sp = stageXY(uv);
    if (id === 'check' && key === 'band') {
      if (near(sp.x, sp.y, ZS.check.rx[0], ZS.check.rx[1], 58)) { applyCheckRx(); return; }
      toast('입원팔찌를 처방지의 [성명·등록번호 대조] 칸으로 끌어다 대조하세요', 'info'); return;
    }
    if (id === 'humidifier' && key.indexOf('water:') === 0) {
      if (S.humid.rows.fill) { toast('습윤병은 이미 멸균 증류수로 채웠어요', 'info'); return; }
      if (near(sp.x, sp.y, ZS.humid.bottle[0], ZS.humid.bottle[1], 62)) { applyWater(key.slice(6)); return; }
      toast('물을 습윤병(점선 원 · MAX 표시선)으로 끌어다 놓으세요', 'info'); return;
    }
    if (id === 'apply' && key === 'apply:cannula') {
      var a = S.apply;
      if (!a.rows.insert) {
        if (near(sp.x, sp.y, ZS.apply.nostril[0], ZS.apply.nostril[1], 48)) { applyCannulaZone('nostril'); return; }
        toast('비강 캐뉼라를 양쪽 콧구멍(점선 원)으로 끌어다 놓으세요 — 갈래는 아래로!', 'info'); return;
      }
      if (!(a.earL && a.earR)) {
        if (!a.earL && near(sp.x, sp.y, ZS.apply.earL[0], ZS.apply.earL[1], 48)) { applyCannulaZone('earL'); return; }
        if (!a.earR && near(sp.x, sp.y, ZS.apply.earR[0], ZS.apply.earR[1], 48)) { applyCannulaZone('earR'); return; }
        toast('캐뉼라를 양쪽 귀 뒤(점선 원)로 각각 끌어다 넘기세요', 'info'); return;
      }
      if (!a.rows.chin) {
        if (near(sp.x, sp.y, ZS.apply.chin[0], ZS.apply.chin[1], 46)) { applyCannulaZone('chin'); return; }
        toast('캐뉼라를 턱 아래 조절기(점선 원)로 끌어다 고정하세요', 'info'); return;
      }
      toast('고정 강도 버블을 눌러 편안하게 고정하세요', 'info'); return;
    }
    if (id === 'skinprot' && key.indexOf('skin:') === 0) {
      var skn = key.slice(5);
      if (!S.skinprot.check) { toast('먼저 [귀 뒤·콧속 피부 확인] 버블을 누르세요', 'info'); return; }
      var onEar = near(sp.x, sp.y, ZS.skin.ear[0], ZS.skin.ear[1], 48);
      var onNose = near(sp.x, sp.y, ZS.skin.nose[0], ZS.skin.nose[1], 46);
      if (skn === 'vaseline') {
        if (onEar || onNose) { applySkinDrop('vaseline', onEar ? 'ear' : 'nose'); return; }
        toast('바셀린을 바를 부위가 아닙니다', 'info'); return;
      }
      if (skn === 'gauze') { if (onEar) { applySkinDrop('gauze', 'ear'); return; } toast('거즈를 귀 뒤(점선 원)로 끌어다 놓으세요', 'info'); return; }
      if (skn === 'jelly') { if (onNose) { applySkinDrop('jelly', 'nose'); return; } toast('수용성 젤리를 콧속(점선 원)으로 끌어다 놓으세요', 'info'); return; }
      toast('귀 뒤·콧속(점선 원)으로 끌어다 놓으세요', 'info'); return;
    }
    if (id === 'safety' && key === 'sign:sign') {
      if (S.safety.rows.sign) { toast('표지판은 이미 부착했어요', 'info'); return; }
      if (near(sp.x, sp.y, ZS.safety.sign[0], ZS.safety.sign[1], 64)) { applySign(); return; }
      toast('표지판을 벽면의 점선 원(부착 위치)으로 끌어다 놓으세요', 'info'); return;
    }
  }
  function handleZoneTap(zk) {
    var id = curStep().id, armed = S.armed;
    if (id === 'check' && zk === 'rx') {
      if (S.check.matched) return;
      if (armed !== 'band') { toast('입원팔찌를 끌어다(또는 눌러 선택 후) 이 칸에 대조하세요', 'info'); return; }
      applyCheckRx(); return;
    }
    if (id === 'humidifier' && zk === 'bottle') {
      if (S.humid.rows.fill) return;
      if (!armed || armed.indexOf('water:') !== 0) { toast('트레이에서 물을 끌어다(또는 눌러 선택 후) 습윤병을 누르세요', 'info'); return; }
      applyWater(armed.slice(6)); return;
    }
    if (id === 'apply' && (zk === 'nostril' || zk === 'earL' || zk === 'earR' || zk === 'chin')) {
      if (armed !== 'apply:cannula') { toast('트레이의 [비강 캐뉼라]를 끌어다(또는 눌러 선택 후) 이 칸을 누르세요', 'info'); return; }
      applyCannulaZone(zk); return;
    }
    if (id === 'skinprot' && (zk === 'ear' || zk === 'nose')) {
      if (!armed || armed.indexOf('skin:') !== 0) { toast('트레이에서 용품을 끌어다(또는 눌러 선택 후) 이 칸을 누르세요', 'info'); return; }
      applySkinDrop(armed.slice(5), zk); return;
    }
    if (id === 'safety' && zk === 'sign') {
      if (S.safety.rows.sign) return;
      if (armed !== 'sign:sign') { toast('트레이의 표지판을 끌어다(또는 눌러 선택 후) 이 칸을 누르세요', 'info'); return; }
      applySign(); return;
    }
  }
  function ghostShow(kind, x, y) {
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'o2-ghost'; M.root.appendChild(M.ghost); }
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
    M.homeBtn = M.root.querySelector('.o2-home');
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
    if (tool === 'water') return 'water:' + k;
    if (tool === 'apply') return 'apply:' + k;
    if (tool === 'skin') return 'skin:' + k;
    if (tool === 'sign') return 'sign:' + k;
    return '';
  }
  function itemIconOf(k) {
    if (k === 'band') return 'band';
    if (k.indexOf('water:') === 0) return k === 'water:distilled' ? 'distilled' : k === 'water:saline' ? 'saline' : 'tap';
    if (k.indexOf('apply:') === 0) return 'cannula';
    if (k.indexOf('skin:') === 0) return k === 'skin:gauze' ? 'gauze' : k === 'skin:jelly' ? 'jelly' : 'vaseline';
    if (k.indexOf('sign:') === 0) return 'sign';
    return 'box';
  }
  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'o2-hyg-cover') { closeHyg(); return; }
    if (t.id === 'o2-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.o2-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.o2-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#o2-fx')) return;
    if (S.complete && t.closest && t.closest('#o2-frame')) return;
    /* ── 트레이 항목 (드래그 소스) ── */
    var trIt = t.closest && t.closest('.o2-tray-item');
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
    var di = t.closest && t.closest('.o2-ditem');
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
    var d = S.drag, id = curStep().id;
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
    if (t.id === 'o2-rec-note' && S.record) { S.record.note = t.value; return; }
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'o2-exitcover' || (tgtC.classList && tgtC.classList.contains('o2-cover')))) return;
    }
    if (e.target && e.target.id === 'o2-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#o2-emr') && !e.target.closest("[data-act='o2-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#o2-emr') && !e.target.closest("[data-act='o2-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var di = e.target.closest && e.target.closest('.o2-ditem');
    if (di) {
      if (S.complete) return;
      var dk = di.getAttribute('data-drag');
      S.armed = (S.armed === dk) ? null : dk; fx('tap');
      paintOverlay(); instRefresh(); return;
    }
    var trIt = e.target.closest && e.target.closest('.o2-tray-item');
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
        else { if (S.prep.sel.length >= 10) { toast('카트 선반이 가득 찼어요 (최대 10개)', 'info'); return; } S.prep.selMap[idx] = true; S.prep.sel.push(idx); fx('pick'); }
        paintTray(); paintOverlay(); paintCta(); return;
      }
      var tk = trayItemKey(trIt);
      if (tk) {
        S.armed = (S.armed === tk) ? null : tk; fx('tap');
        paintTray(); paintOverlay(); instRefresh();
        return;
      }
    }
    if (S.armed && e.target.closest && e.target.closest('#o2-frame')) {
      var uv = uvFromClient(e.clientX, e.clientY);
      if (uv) { dropAt(uv, S.armed); return; }
    }
  }

  function handleAct(act, el) {
    var i = curStepIdx(), id = curStep().id;
    if (!act) return;
    if (act === 'o2-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'o2-exit-stay') { stayInSim(); return; }
    if (act === 'o2-exit-leave') { exitToHome(); return; }
    if (act === 'o2-count-skip') { skipCountdown(); return; }
    if (act === 'o2-retry') { retry(); return; }
    if (act === 'o2-exit') { exitToHome(); return; }
    if (act === 'o2-hyg') {
      var mth = el ? el.getAttribute('data-m') : 'gel';
      if (id === 'finish') openHyg('fin', mth);
      else openHyg('main', mth);
      return;
    }
    if (act === 'o2-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'o2-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'o2-hyg-close') { closeHyg(); return; }
    if (act === 'o2-hyg-start') { hygStart(); return; }
    if (S.complete) return;

    /* ── 1/11 물품 준비 ── */
    if (act === 'o2-prep-done') {
      if (id !== 'prep') return;
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var missP = S.items.filter(function (it) { return it.ok && !S.prep.selMap[it.i]; });
      if (S.prep.sel.length < okN) { addErr('prep-miss', '물품 준비 누락 — ' + missP[0].name + ' 등 ' + missP.length + '개가 빠졌어요 (−2)', 'prep-miss', 2); return; }
      completeStep('물품 준비 완료'); return;
    }
    /* ── 무대 구역 탭(드롭존) ── */
    if (act === 'o2-zone') { if (!S.done) handleZoneTap(el.getAttribute('data-k')); return; }

    /* ── 2/11 손위생·대상자 확인·처방 확인·호흡 사정 ── */
    if (act === 'o2-cq') {
      if (id !== 'check') return;
      var qk = el.getAttribute('data-k');
      if (qk === 'closed') {
        S.check.openQ = 'closed'; S.check.trapClosed = true;
        addErr('closed-q', '폐쇄형 질문은 잘못된 확인을 막지 못해요 — “성함이 어떻게 되세요?”라고 개방형으로 질문하세요 (−2)', 'closed-q', 2);
        paintOverlay(); instRefresh(); return;
      }
      S.check.openQ = 'open'; fx('tap');
      toast('개방형 질문 ✓ — “성함이 어떻게 되세요?”', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'o2-check-act') {
      if (id !== 'check') return;
      applyCheckAct(el.getAttribute('data-k')); return;
    }
    if (act === 'o2-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '손위생 전 대상자 확인 — 측정 전 손위생(6단계)을 먼저 수행하세요 (−2)', 'check-hyg', 2); return; }
      if (S.check.openQ !== 'open') { addErr('check-ask', '대상자 확인 누락 — 이름을 개방형으로 질문해야 합니다 (−2)', 'check-ask', 2); return; }
      if (!S.check.matched) { addErr('check-wri', '입원팔찌↔처방(EMR) 대조 누락 — 처방지 칸으로 팔찌를 끌어다 대조해야 합니다 (−2)', 'check-wri', 2); return; }
      if (!S.check.explained) { addErr('check-explain', '대상자에게 목적·절차 설명 누락 (−2)', 'check-explain', 2); return; }
      if (!S.check.rxcheck) { addErr('check-rx', '산소 처방(유량 L/min·시간) 확인 누락 — 처방 확인 버블을 눌러야 합니다 (−2)', 'check-rx', 2); return; }
      if (!S.check.breath) { addErr('check-breath', '호흡 상태 사정 누락 — 호흡수·호흡양상·피부색·호흡곤란 정도 확인 (−2)', 'check-breath', 2); return; }
      if (!S.check.spo2chk) { addErr('check-spo2', 'SpO₂ 기준값 측정 누락 — SpO₂ 측정기로 확인해야 합니다 (−2)', 'check-spo2', 2); return; }
      completeStep('손위생·대상자 확인·처방 확인·호흡 사정 완료'); return;
    }
    /* ── 3/11 체위·비공 개통성 확인 ── */
    if (act === 'o2-nostril') { if (id !== 'position') return; applyNostril(); return; }
    if (act === 'o2-nostril-sec') { if (id !== 'position') return; applySecretion(); return; }
    if (act === 'o2-pos-trap') { if (id !== 'position') return; applyPosTrap(); return; }
    if (act === 'o2-pos-done') {
      if (id !== 'position') return;
      if (!S.position.posOk) { addErr('pos-miss', '체위 취하기 누락 — 반좌위(상체 30~45°) 또는 좌위로 돕습니다 (−2)', 'pos-miss', 2); return; }
      if (!S.position.nostrils) { addErr('pos-nostrils', '비공 개통성 확인 누락 — 양쪽 비공 개통성을 확인해야 합니다 (−2)', 'pos-nostrils', 2); return; }
      if (!S.position.secretion) { addErr('pos-sec', '분비물·폐색 확인 누락 (−2)', 'pos-sec', 2); return; }
      completeStep('체위·비공 확인 완료 — ' + (S.position.pos === 'sit' ? '좌위' : '반좌위') + ' · 양쪽 비공 개통'); return;
    }
    /* ── 4/11 습윤병 준비·유량계 연결 ── */
    if (act === 'o2-hum-act') { if (id !== 'humidifier') return; applyHumAct(el.getAttribute('data-k')); return; }
    if (act === 'o2-humid-done') {
      if (id !== 'humidifier') return;
      var hmx = S.humid;
      if (!hmx.rows.fill) { addErr('hum-fill-miss', '습윤병 물 채움 누락 — 멸균 증류수를 MAX 표시선까지 채워야 합니다 (−2)', 'hum-fill-miss', 2); return; }
      if (!hmx.rows.assemble) { addErr('hum-as-miss', '유량계·습윤병 연결 누락 (−2)', 'hum-as-miss', 2); return; }
      if (!hmx.rows.wall) { addErr('hum-wall-miss', 'Wall O2 벽면 산소 콘센트 연결 누락 (−2)', 'hum-wall-miss', 2); return; }
      if (!hmx.rows.leak) { addErr('hum-leak-miss', '기포·누출 확인 누락 (−2)', 'hum-leak-miss', 2); return; }
      completeStep('습윤병·유량계 연결 완료 — 멸균 증류수 · 기포·누출 없음'); return;
    }
    /* ── 5/11 처방 산소 유량 조절·흐름 확인 ── */
    if (act === 'o2-flow-hand') {
      if (id !== 'flow') return;
      var fsh = S.flowSt;
      if (!fsh.eye || fsh.hand) return;
      fsh.hand = true; fx('tap'); toast('손등에 산소 흐름 확인 ✓ — 캐뉼라 끝에서 산소가 나옵니다', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'o2-flow-done') {
      if (id !== 'flow') return;
      var fs = S.flowSt;
      if (!fs.touched) { addErr('flow-miss', '처방 산소 유량 조절 누락 — 슬라이더로 처방 ' + flowText(S.flowTarget) + ' L/min에 맞춰야 합니다 (−2)', 'flow-miss', 2); return; }
      if (!flowOkVal(fs.val)) { addErr('flow-wrong', '처방 유량 불일치 — 처방은 ' + flowText(S.flowTarget) + ' L/min인데 ' + flowText(fs.val) + ' L/min로 설정됐습니다 (−2)', 'flow-wrong', 2); return; }
      if (!fs.eye) { addErr('flow-eye', '눈높이 확인 누락 — 눈높이에서 구슬 중심을 눈금에 맞춰야 정확합니다 (−2)', 'flow-eye', 2); return; }
      if (!fs.hand) { addErr('flow-hand', '손등 산소 흐름 확인 누락 — 대상자에게 연결하기 전 캐뉼라 끝의 산소 흐름을 손등으로 확인해야 합니다 (−2)', 'flow-hand', 2); return; }
      completeStep('처방 유량 조절 완료 — ' + flowText(S.flowTarget) + ' L/min · 손등 흐름 확인'); return;
    }
    /* ── 6/11 비강 캐뉼라 적용 ── */
    if (act === 'o2-apply-trap') { if (id !== 'apply') return; applyApplyTrap(); return; }
    if (act === 'o2-apply-snug') { if (id !== 'apply') return; applySnug(el.getAttribute('data-k')); return; }
    if (act === 'o2-apply-done') {
      if (id !== 'apply') return;
      var apx = S.apply;
      if (!apx.rows.insert) { addErr('apply-rows', '비강 삽입 누락 — 갈래를 코 안쪽 곡선을 따라 아래로 양쪽 비강에 삽입 (−2)', 'apply-rows', 2); return; }
      if (!(apx.earL && apx.earR)) { addErr('apply-rows', '귀 뒤 걸이 누락 — 양쪽 귀 뒤로 걸어 넘겨야 합니다 (−2)', 'apply-rows', 2); return; }
      if (!apx.rows.chin) { addErr('apply-rows', '턱 아래 조절기 고정 누락 (−2)', 'apply-rows', 2); return; }
      if (!apx.snugOk) { addErr('apply-snug-miss', '고정 강도 확인 누락 — 손가락 하나 들어갈 정도로 편안하게 고정해야 합니다 (−2)', 'apply-snug-miss', 2); return; }
      completeStep('비강 캐뉼라 적용 완료 — 양쪽 비강 → 귀 뒤 → 턱 아래 조절기'); return;
    }
    /* ── 7/11 귀 뒤·콧속 피부 보호 ── */
    if (act === 'o2-skin-check') { if (id !== 'skinprot') return; applySkinCheck(); return; }
    if (act === 'o2-skin-done') {
      if (id !== 'skinprot') return;
      var skx = S.skinprot;
      if (!skx.check) { addErr('skin-check-miss', '피부 보호 누락 — 귀 뒤·콧속 피부 확인 (−2)', 'skin-check-miss', 2); return; }
      if (!skx.gauze) { addErr('skin-gauze-miss', '거즈 완충 누락 — 귀 뒤 완충 적용 (−2)', 'skin-gauze-miss', 2); return; }
      if (!skx.water) { addErr('skin-water-miss', '수용성 젤리 적용 누락 — 건조 시 수용성 젤리 사용 (−2)', 'skin-water-miss', 2); return; }
      completeStep('귀 뒤·콧속 피부 보호 완료 — 거즈 완충·수용성 젤리'); return;
    }
    /* ── 8/11 산소 안전 교육·표지판 ── */
    if (act === 'o2-safety-edu') { if (id !== 'safety') return; applySafetyEdu(el.getAttribute('data-k')); return; }
    if (act === 'o2-safety-trap') { if (id !== 'safety') return; applySafetyTrap(); return; }
    if (act === 'o2-safety-done') {
      if (id !== 'safety') return;
      var sfx = S.safety;
      if (!sfx.rows.sign) { addErr('safety-sign-miss', '‘금연·화기 엄금’ 산소 안전 표지판 부착 누락 — 표지판을 부착해야 합니다 (−2)', 'safety-sign-miss', 2); return; }
      if (!sfx.rows.smoke) { addErr('safety-smoke-miss', '산소 안전 교육 누락 — 흡연(라이터·성냥·담배) 엄금 (−2)', 'safety-smoke-miss', 2); return; }
      if (!sfx.rows.flame) { addErr('safety-flame-miss', '산소 안전 교육 누락 — 화기·가스·전기기구 주의 (−2)', 'safety-flame-miss', 2); return; }
      if (!sfx.rows.oily) { addErr('safety-oily-miss', '산소 안전 교육 누락 — 유성 연고·바셀린·알코올 금지 (−2)', 'safety-oily-miss', 2); return; }
      completeStep('산소 안전 교육 완료 — 금연·화기 엄금 표지판 부착'); return;
    }
    /* ── 9/11 산소요법 효과 재평가 ── */
    if (act === 'o2-rech-meas') { if (id !== 'recheck') return; applyRechMeas(el.getAttribute('data-k')); return; }
    if (act === 'o2-rech-act') { if (id !== 'recheck') return; applyRechAct(el.getAttribute('data-k')); return; }
    if (act === 'o2-rech-trap') { if (id !== 'recheck') return; applyRechTrap(); return; }
    if (act === 'o2-recheck-done') {
      if (id !== 'recheck') return;
      var rcx = S.recheck;
      var missM = RECH_MEAS.filter(function (r) { return !rcx.meas[r[0]]; });
      if (missM.length) { addErr('rech-meas-miss', '효과 재평가 누락 — ' + missM[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'rech-meas-miss', 2); return; }
      if (S.branch !== 'normal') {
        var acts = BRANCH_ACT[S.branch], missAc = acts.filter(function (r) { return !rcx.act[r[0]]; });
        if (missAc.length) { addErr('rech-act-miss', '이상 반응(' + BRANCH_LABEL[S.branch] + ') 대응·보고 누락 — ' + missAc[0][1] + ' (−2)', 'rech-act-miss', 2); return; }
      }
      completeStep('효과 재평가 완료 — SpO₂ ' + S.spo2Init + '→' + S.spo2Post + '% · RR ' + S.rrInit + '→' + S.rrPost + '회/분' + (S.branch !== 'normal' ? ' · ' + BRANCH_LABEL[S.branch] + ' 대응·보고 ✓' : '')); return;
    }
    /* ── 10/11 대상자 교육·정리·마무리 손위생 ── */
    if (act === 'o2-fin-item') { if (id !== 'finish') return; applyFinItem(el.getAttribute('data-k')); return; }
    if (act === 'o2-finish-done') {
      if (id !== 'finish') return;
      if (!(S.finish.rows.mouth && S.finish.rows.adjust)) { addErr('fin-edu-miss', '대상자 교육 누락 — 입 다물고 코로 호흡·임의 유량 조절 금지 설명 (−2)', 'fin-edu-miss', 2); return; }
      var missFi = FIN_ROWS.filter(function (r) { return !S.finish.rows[r[0]]; });
      if (missFi.length) { addErr('fin-miss', '마무리 누락 — ' + missFi[0][1].replace(/^[①②③④⑤]\s*/, '').split(' — ')[0].split(' (')[0] + ' (−2)', 'fin-miss', 2); return; }
      if (S.hygList.fin.count < 1) { addErr('fin-hyg', '마무리 손위생 누락 — 대상자 간호 후 손소독제 6단계 손위생 (−2)', 'fin-hyg', 2); return; }
      completeStep('대상자 교육·정리·마무리 손위생 완료'); return;
    }
    if (act === 'o2-open-record') { if (id !== 'finish' && id !== 'recordstep') return; fx('tap'); openRecord(); return; }
    if (act === 'o2-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'o2-rec-check') {
      var ci2 = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.o2-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci2] = !S.record.checks[ci2]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.o2-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'o2-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.o2-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.o2-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'o2-rec-submit') {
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
    var c = S.check, po = S.position, hm = S.humid, fs = S.flowSt, ap = S.apply, sk = S.skinprot, sf = S.safety, rc = S.recheck, fi = S.finish;
    return {
      engine: 'o2sim2', version: VERSION, id: 17, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, caseId: S.caseId, caseNote: S.caseNote, emr: S.emr, rxText: S.rxText, records: S.record.note,
      copd: !!S.copd, branch: S.branch, branchLabel: BRANCH_LABEL[S.branch], spo2Init: S.spo2Init, rrInit: S.rrInit, spo2Post: S.spo2Post, rrPost: S.rrPost,
      flowTarget: S.flowTarget, flowHours: S.flowHours, flowTargetText: flowText(S.flowTarget), respDefault: respTextOf(),
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { openQ: c.openQ, trapClosed: !!c.trapClosed, matched: !!c.matched, explained: !!c.explained, rxcheck: !!c.rxcheck, breath: !!c.breath, spo2chk: !!c.spo2chk, ready: checkReady() },
      position: { angle: po.angle, pos: po.pos, posOk: !!po.posOk, nostrils: !!po.nostrils, secretion: !!po.secretion, supineTrap: !!po.supineTrap, ready: positionReady() },
      humid: { fluid: hm.fluid, fluidOk: !!hm.fluidOk, rows: Object.assign({}, hm.rows), ready: humidReady() },
      flowSt: { val: fs.val, valText: flowText(fs.val), touched: !!fs.touched, eye: !!fs.eye, hand: !!fs.hand, ready: flowReady() },
      apply: { dirOk: !!ap.dirOk, earL: !!ap.earL, earR: !!ap.earR, snug: ap.snug, snugOk: !!ap.snugOk, rows: Object.assign({}, ap.rows), ready: applyReady() },
      skinprot: { check: !!sk.check, gauze: !!sk.gauze, water: !!sk.water, oily: !!sk.oily, rows: { check: !!sk.check, gauze: !!sk.gauze, water: !!sk.water }, ready: skinprotReady() },
      safety: { rows: Object.assign({}, sf.rows), trap: !!sf.trap, ready: safetyReady() },
      recheck: { meas: Object.assign({}, rc.meas), act: Object.assign({}, rc.act), trap: !!rc.trap, ready: recheckReady() },
      finish: { rows: Object.assign({}, fi.rows), fin: S.hygList.fin.count > 0, ready: finishReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed, hold: S.hold ? S.hold.k : null,
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function fillAllActs(c) {
    var acts = BRANCH_ACT[S.branch] || [];
    acts.forEach(function (r) { c.act[r[0]] = true; });
    return c;
  }
  function markDoneBefore(i) {
    if (i >= 2) { S.hygList.main.count = 1; S.check = { openQ: 'open', trapClosed: false, matched: true, explained: true, rxcheck: true, breath: true, spo2chk: true }; }
    if (i >= 3) S.position = { angle: 35, pos: 'fowler', posOk: true, nostrils: true, secretion: true, supineTrap: false };
    if (i >= 4) S.humid = { fluid: 'distilled', fluidOk: true, rows: { fill: true, assemble: true, wall: true, leak: true } };
    if (i >= 5) S.flowSt = { val: S.flowTarget, touched: true, eye: true, hand: true };
    if (i >= 6) S.apply = { dirOk: true, earL: true, earR: true, snug: 'snug', snugOk: true, rows: { insert: true, ears: true, chin: true } };
    if (i >= 7) S.skinprot = { check: true, gauze: true, water: true, oily: false };
    if (i >= 8) S.safety = { rows: { sign: true, smoke: true, flame: true, oily: true }, trap: false };
    if (i >= 9) S.recheck = fillAllActs({ meas: { spo2: true, rr: true, pattern: true, color: true, mouth: true }, act: {}, trap: false });
    if (i >= 10) { S.finish = { rows: { mouth: true, adjust: true, callbell: true, tidy: true, safety: true } }; S.hygList.fin.count = 1; }
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.hold = null; S.complete = null;
    S.hygList = { main: newHyg(), fin: newHyg() };
    S.check = newCheck(); S.position = newPosition(); S.humid = newHumid(); S.flowSt = newFlow(); S.apply = newApply(); S.skinprot = newSkinProt(); S.safety = newSafety(); S.recheck = newRecheck(); S.finish = newFinish(); S.record = newRecord();
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < 10) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    markDoneBefore(i);
    enterStep(i);
  }

  window.NS_O2SIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 17; } catch (e) { return true; }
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
    var f = document.querySelector('.o2-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.o2-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('o2-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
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
    var h = '<div class="o2-cover" id="o2-hyg-cover"><div class="o2-hygcard">' +
      '<div class="o2-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="o2-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="o2-hyg-body">' +
        '<div class="o2-hyg-frame" id="o2-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
          '<svg class="o2-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="o2-hyg-img" id="o2-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="o2-hyg-ring" id="o2-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="o2-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="o2-hyg-step">' + methodName + '</div><div class="o2-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="o2-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="o2-hyg-cta"><button type="button" data-act="o2-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="o2-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="o2-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="o2-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="o2-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="o2-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="o2-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, e = S.emr || {};
    return '<div class="o2-emr" id="o2-emr"><div class="o2-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="o2-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="o2-emr-sec"><div class="h">대상자</div>' +
        '<div class="o2-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="o2-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="o2-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="o2-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="o2-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="o2-emr-row"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div></div>' +
      '<div class="o2-emr-sec"><div class="h">처방 · 산소요법 기준</div>' +
        '<div class="o2-emr-rx">' + esc(S.rxText) + '</div>' +
        (e.order ? '<div class="o2-emr-row" style="margin-top:4px;"><span>처방</span><b>' + esc(e.order) + '</b></div>' : '') +
        (e.note ? '<div class="o2-emr-row"><span>메모</span><b>' + esc(e.note) + '</b></div>' : '') +
        '<div class="o2-emr-row"><span>처방 기준</span><b>비강 캐뉼라 O₂ ' + flowText(S.flowTarget) + ' L/min · ' + S.flowHours + '시간 · FiO₂ 대략 24~44%(1~6 L/min) · COPD는 1~2 L/min 저유량·목표 SpO₂ 88~92%</b></div>' +
        '<div class="o2-emr-row"><span>습윤병</span><b>멸균 증류수를 표시선까지 · 생리식염수(염분 결정화)·수돗물 금지 · 유량계와 결합 후 Wall O2에 연결 · 기포·누출 확인</b></div>' +
        '<div class="o2-emr-row"><span>체위·비공</span><b>반좌위(상체 30~45°) 또는 좌위 · 양쪽 비공 개통성·분비물·폐색 확인 (평평한 앙와위 금지)</b></div>' +
        '<div class="o2-emr-row"><span>유량 조절</span><b>눈높이에서 구슬 중심을 처방 눈금에 맞춤 · 표준 1~6 L/min, 6 초과 금지 · 손등에 산소 흐름 확인</b></div>' +
        '<div class="o2-emr-row"><span>캐뉼라 적용</span><b>갈래를 코 안쪽 곡선 따라 아래로 양쪽 비강 삽입 → 양쪽 귀 뒤 → 턱 아래 조절기로 편안하게 고정</b></div>' +
        '<div class="o2-emr-row"><span>피부 보호</span><b>귀 뒤·콧속 피부 확인 · 거즈 완충 · 수용성 젤리 — 바셀린·유성 연고 금지(화재 위험)</b></div>' +
        '<div class="o2-emr-row"><span>안전 교육</span><b>‘금연·화기 엄금’ 표지판 부착 · 라이터·가스·정전기·유성 연고 금지 · 침상 옆 전기기구·가스레인지 화기 주의</b></div>' +
        '<div class="o2-emr-row"><span>효과 재평가</span><b>5~10분 후 SpO₂·호흡수·호흡양상·피부색·구강 호흡 확인 — COPD CO₂ 저류(졸림·의식 저하)·SpO₂ 미회복·코 건조/코피·튜브 빠짐 시 즉시 보고</b></div></div>' +
      '</div>';
  }
  function ccLine() {
    var c = String((S.patient && S.patient.cc) || '').trim();
    if (/호소함/.test(c)) return c;
    return c + ' — 비강 캐뉼라를 이용한 산소요법에 대해 호소함';
  }
  function respTextOf() {
    if (S.branch === 'copd') return 'COPD CO₂ 저류 의심(SpO₂ ' + S.spo2Post + '%·졸림) — 산소 유량을 낮추고 담당 의료진에게 즉시 보고·목표 SpO₂ 88~92% 재확인함';
    if (S.branch === 'low') return 'SpO₂ 미회복 — 처방 산소를 유지하고 기좌위로 돕고 기도 개방·호흡 양상을 재확인 후 담당 의료진에게 즉시 보고해 마스크·고유량 전환을 상의함';
    if (S.branch === 'dry') return '코 건조·코피 호소 — 캐뉼라 위치·유량 확인 후 담당 의료진과 상의해 가습·수용성 젤리 적용을 검토하고 보고함';
    if (S.branch === 'tubeout') return '캐뉼라 이탈(튜브 빠짐) — 대상자를 안정시키고 재고정·교육 후 SpO₂ 재확인, 담당 의료진에게 보고함';
    return '산소요법 후 SpO₂ 상승·호흡곤란 완화되어 편안해함 — 처방 유지';
  }
  function recordHTML() {
    var r = S.record, p = S.patient;
    var RCHECKS = recordChecks();
    var doneN = r.checks.filter(Boolean).length;
    var h = '<div class="o2-cover" id="o2-rec-cover"><div class="o2-record">' +
      '<div class="o2-rec-hd"><b>🗒 간호기록지 · 비강 캐뉼라를 이용한 산소요법</b><span class="stamp">' + stampText() + '</span><button type="button" class="x" data-act="o2-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;color:#24383c;">×</button></div>' +
      '<div class="o2-rec-body">' +
        '<div class="o2-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="o2-rec-cc"><span>주호소(c.c)</span><b>' + esc(ccLine()) + '</b></div>' +
        '<div class="o2-rec-sec"><div class="lb">산소요법 기록 <em>직접 확인·수행한 내용</em></div><div class="o2-rec-grid">' +
          '<div class="o2-rec-field"><span>처방 · 진단</span><b>' + esc(rxSummary()) + ' · ' + esc(p.dx) + '</b></div>' +
          '<div class="o2-rec-field"><span>산소 유량(L/min)</span><b>처방 ' + flowText(S.flowTarget) + ' L/min · ' + S.flowHours + '시간 → 실제 설정 ' + flowText(S.flowSt.val) + ' L/min (표준 1~6 L/min · 눈높이에서 구슬 중심 일치 · 손등에 흐름 확인)</b></div>' +
          '<div class="o2-rec-field"><span>전달 기구</span><b>비강 캐뉼라 — 갈래를 코 안쪽 곡선 따라 아래로 양쪽 비강 삽입 → 양쪽 귀 뒤 → 턱 아래 조절기로 편안하게 고정</b></div>' +
          '<div class="o2-rec-field"><span>습윤병 여부</span><b>멸균 증류수를 표시선까지 채움 · 유량계와 연결해 Wall O2에 꽂음 · 기포·누출 없음 (생리식염수·수돗물 미사용)</b></div>' +
          '<div class="o2-rec-field"><span>적용 전 SpO₂ · RR</span><b>SpO₂ ' + S.spo2Init + '% · RR ' + S.rrInit + '회/분</b></div>' +
          '<div class="o2-rec-field"><span>적용 후 SpO₂ · RR</span><b>SpO₂ ' + S.spo2Post + '% · RR ' + S.rrPost + '회/분 · ' + esc(BRANCH_LABEL[S.branch]) + '</b></div>' +
          '<div class="o2-rec-field"><span>체위 · 비공</span><b>' + (S.position.pos === 'sit' ? '좌위' : '반좌위(상체 30~45°)') + ' · 양쪽 비공 개통성·분비물·폐색 확인</b></div>' +
          '<div class="o2-rec-field"><span>피부 보호</span><b>귀 뒤·콧속 피부 확인 · 거즈 완충 · 수용성 젤리 (바셀린·유성 연고 금지)</b></div>' +
          '<div class="o2-rec-field"><span>안전 교육</span><b>‘금연·화기 엄금’ 표지판 부착 · 라이터·가스·정전기·유성 연고 금지 · 침상 옆 화기 주의</b></div>' +
          '<div class="o2-rec-field"><span>대상자 반응</span><b>' + esc(respTextOf()) + '</b></div>' +
          '<div class="o2-rec-field"><span>교육 · 안전</span><b>입 다물고 코로 호흡·임의 유량 조절 금지·호출벨 사용 설명 · 튜브 정리·편안한 자세 · 피부 손상(코·귀)·화재 위험 설명 · 마무리 손위생 시행</b></div>' +
        '</div></div>' +
        '<div class="o2-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RCHECKS.length + '</em></div><div class="o2-rec-checks">';
    RCHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="o2-rec-check' + (on ? ' on' : '') + '" data-act="o2-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="o2-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="o2-rec-resps">';
    RECORD_RESPS_UI.forEach(function (t) { h += '<button type="button" class="o2-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="o2-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="o2-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="o2-rec-note" id="o2-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="o2-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="o2-rec-submit"' + (doneN === RCHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var h = '<div class="o2-cover" id="o2-res-cover"><div class="o2-result">' +
      '<div class="o2-res-top">' +
        '<div class="o2-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="o2-res-title"><div class="k">핵심기본간호술 4.1판 · 평가항목 17</div><h2>17 비강 캐뉼라를 이용한 산소요법</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="o2-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="o2-res-body">' +
        '<div class="o2-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="o2-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="o2-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="o2-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="o2-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="o2-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      '<div class="o2-res-ft"><button type="button" class="retry" data-act="o2-retry">다시 연습하기</button><button type="button" class="exit" data-act="o2-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="o2-cover o2-exitcover" id="o2-exitcover"><div class="o2-exitcard" role="dialog" aria-modal="true" aria-labelledby="o2-exit-title">' +
      '<div class="o2-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="o2-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="o2-exit-actions"><button type="button" class="stay" data-act="o2-exit-stay">계속 연습</button><button type="button" class="leave" data-act="o2-exit-leave">나가기</button></div>' +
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
    var __hi = M.refs.fx.querySelector('#o2-hyg-img');
    if (__hi) {
      if (__hi.complete && __hi.naturalWidth === 0) { if (__hi.parentNode) __hi.parentNode.classList.add('hyg-img-failed'); }
      __hi.addEventListener('error', function () { if (__hi.parentNode) __hi.parentNode.classList.add('hyg-img-failed'); });
    }
  }
})();
