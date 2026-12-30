/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.61.0 — 21번 12유도 심전도(ECG) 부착 「2D 벡터 황금 엔진」(NS_ECGSIM)
   ─ v2.61.0 직접 조작형 전면 개편 — 본 실습 2~10단계 9/9 직접 조작 (선택지 버튼 0):
     1) 물품 준비(카트 — 12유도 심전도기·사지 유도 전극 4개·흉부 유도 전극 6개·전극 젤·알코올 솜·마른 거즈·일회용 면도기·프라이버시 시트·고정 테이프·수건·손소독제·간호기록지 + 함정: 젖은 찜질팩·Foley 카테터·만료 전극 패드)
     2) 손위생 6단계 문지름 → 개방형 질문 버블(폐쇄형 −2) → 입원팔찌→처방지 드래그 대조 → 목적·절차 설명 0.9초 홀드 → 처방 확인 · 흉통·호흡곤란·어지럼 사정 · 금속물·전자기기 확인 · 활력징후 확인 버블
     3) 침대 등받이 슬라이더로 앙와위(0~10° · 상체 세운 채 −2) → 프라이버시 시트를 하복부·다리로 드래그 → 금속 장신구·시계·휴대폰을 금속물 보관함으로 드래그 (임신 후기 좌측 기울기 슬라이더 15~30° · 불안·거부 대응 버블)
     4) 피부 상태 확인 핫스팟 → 알코올 솜을 흉부로 드래그해 문질러 세정 → 마른 거즈로 문질러 완전 건조 → 일회용 면도기로 흉모 정리 (젖은 채 부착·유분 방치 −2 · 접착제 알레르기 대응 버블)
     5) 사지 유도 RA(흰)·LA(검)·RL(초)·LL(빨) 전극 4개를 ecg_leads_map 실측 좌표(398,146 · 602,138 · 402,510 · 591,510)로 드래그 — 좌우 반전·흉골 오부착 −2
     6) 흉부 유도 V1(472,258)·V2(524,257)·V3(549,291) 전극을 늑간 실측 좌표로 드래그 — 제2·3늑간 오부착 −2
     7) 흉부 유도 V4(579,320)·V5(608,320)·V6(632,317) 전극을 늑간 실측 좌표로 드래그 — 제4늑간 오부착 −2
     8) 전원·대상자 정보·사지/흉부 리드선 연결·“움직이거나 말하지 마세요”·호흡 안내 버블 6 → 기록 속도 슬라이더 25mm/s(50mm/s −2) · 감도 슬라이더 10mm/mV(5·20mm/mV −2)
     9) [기록] 버튼 3초 홀드로 10초 기록(파형 실시간 생성) → 잡음(기저선 흔들림·근전도·60Hz) 버블 확인 → 전극·리드 점검 후 재측정 1.2초 홀드 (잡음 그대로 통과 −2 · RA·LA 좌우 바뀜 분기 −2 · 검사 중 호흡곤란 분기)
    10) 트레이 리듬 라벨을 파형 화면으로 드래그 판독(오답 −2) → 이상 소견 사정·보고(또는 정상 설명) → 전극 제거 → 젤·피부 닦기 → 옷 정돈 → 물품 정리 → 물과 비누로 마무리 손위생 6단계 문지름
    11) 간호기록지(주호소 c.c·~을 호소함·본명 0건·측정 시각/적응증·25mm/s·10mm/mV·리듬/심박수·파형 품질·이상 소견 보고 여부·대상자 반응·scrollTop 보존) → 성적표
   ─ 모든 선택자 .ecg-root 하위 스코프 격리 · html[data-ecgsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';
  var VERSION = '2.61.0';
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'check', tag: '손위생·대상자 확인·설명·사정' },
    { id: 'position', tag: '프라이버시·체위·금속물 제거' },
    { id: 'skin', tag: '피부 준비 (세정·건조·흉모)' },
    { id: 'limb', tag: '사지 유도 (RA·LA·RL·LL) 부착' },
    { id: 'chest13', tag: '흉부 유도 V1·V2·V3 부착' },
    { id: 'chest46', tag: '흉부 유도 V4·V5·V6 부착' },
    { id: 'connect', tag: '리드선 연결·기록 조건' },
    { id: 'measure', tag: '심전도 측정·파형 점검' },
    { id: 'reading', tag: '리듬 판독·보고·전극 제거·손위생' },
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
  /* OSCE 21번 10케이스 — 사이트 osce-extra-data.js 21번 케이스와 리듬·상황 일치
     rhythm: nsr / sinus_tachy / sinus_brady / afib / st_elev / vf
     noise: 기록 시 나타나는 잡음(기저선 흔들림 wander · 근전도 emg · 60Hz 교류 hz60)
     artifact: 'lead_swap' = RA·LA 좌우 바뀜(I유도 음성·aVR 양성)
     pregnant=임신 후기(좌측 측위) · peds=소아 · dyspnea=검사 중 호흡곤란 · allergy=전극 접착제 알레르기 병력 · refuse=불안·검사 거부 */
  var CASE_MAP = {
    'ecg-acs-inferior':     { rhythm: 'st_elev',     hr: [92, 112],  noise: [],               artifact: '',          note: '외래·흉통 — II·III·aVF ST분절 상승(하벽 급성 심근허혈 의심)' },
    'ecg-peds-palpitation': { rhythm: 'sinus_tachy', hr: [112, 132], noise: ['emg'],           artifact: '',          peds: true,     note: '소아·두근거림 — 동성 빈맥, 울며 움직여 근전도 잡음' },
    'ecg-pregnant-tachy':   { rhythm: 'sinus_tachy', hr: [100, 116], noise: [],               artifact: '',          pregnant: true, note: '임신 32주·심계항진 — 동성 빈맥, 좌측 측위 유지(하대정맥 압박 감소)' },
    'ecg-postop-af':        { rhythm: 'afib',        hr: [118, 142], noise: [],               artifact: '',          note: '수술 후·심방세동 — P파 소실, RR 간격 불규칙' },
    'ecg-elderly-syncope':  { rhythm: 'sinus_brady', hr: [42, 52],   noise: [],               artifact: '',          note: '고령·실신 후 — 동성 서맥(전도장애 의심)' },
    'ecg-copd-dyspnea':     { rhythm: 'sinus_tachy', hr: [96, 112],  noise: [],               artifact: '',          dyspnea: true,  note: 'COPD 급성 악화 — 검사 중 호흡곤란(반좌위 안정·산소화 확인)' },
    'ecg-allergy-electrode':{ rhythm: 'nsr',         hr: [72, 88],   noise: [],               artifact: '',          allergy: true,  note: '전극 접착제 알레르기 병력 — 저자극·대체 전극, 담당 보고' },
    'ecg-anxious-refuse':   { rhythm: 'nsr',         hr: [84, 100],  noise: [],               artifact: '',          refuse: true,   note: '불안·검사 거부 — 시트로 가리고 필요한 부위만 노출해 설명' },
    'ecg-lead-swap-check':  { rhythm: 'nsr',         hr: [68, 84],   noise: [],               artifact: 'lead_swap', note: '사지 유도 좌우 바뀜(RA·LA) — I유도 P·QRS·T 음성, aVR 양성' },
    'ecg-vf-shockable':     { rhythm: 'vf',          hr: [0, 0],     noise: [],               artifact: '',          note: '응급실 심정지 — 심실세동(VF), 즉시 가슴압박·제세동(AED) 필요' }
  };
  var PRACTICE_CASE = { rhythm: 'st_elev', hr: [94, 104], noise: ['wander', 'emg', 'hz60'], artifact: '', note: '연습 — 내과 병동 56세 남성, 흉통·식은땀, 12유도 ECG: II·III·aVF ST분절 상승(하벽), 기록 시 기저선 흔들림·근전도·60Hz 교류 잡음' };
  var RHYTHM_LABEL = {
    nsr: '정상 동리듬(NSR)', sinus_tachy: '동성 빈맥', sinus_brady: '동성 서맥',
    afib: '심방세동(AFib)', st_elev: 'ST분절 상승(급성 심근허혈 의심)', vf: '심실세동(VF)'
  };
  var RHYTHM_OPTS = [
    ['nsr', '정상 동리듬(NSR)'], ['sinus_tachy', '동성 빈맥'], ['sinus_brady', '동성 서맥'],
    ['afib', '심방세동(AFib)'], ['st_elev', 'ST분절 상승(심근허혈 의심)'], ['vf', '심실세동(VF)']
  ];
  var PREP_REQ = ['12유도 심전도기(본체·모니터)', '사지 유도 전극 4개(RA·LA·RL·LL)', '흉부 유도 전극 6개(V1~V6)', '전극 젤', '알코올 솜', '마른 거즈', '일회용 면도기', '프라이버시 시트(가리개)', '고정 테이프', '수건', '손소독제', '간호기록지'];
  var PREP_TRAPS = [
    ['젖은 찜질팩', '젖은 찜질팩 — 물기 있는 물품은 전극 접착과 전기 전도를 방해합니다. 마른 수건·마른 거즈를 사용합니다 (−2)'],
    ['Foley 카테터', 'Foley 카테터는 12유도 심전도 부착 물품이 아닙니다 — 불필요한 물품을 카트에 담았습니다 (−2)'],
    ['만료·말라붙은 전극 패드', '유효기간이 지났거나 말라붙은 전극 패드는 접착력·전도성이 떨어져 잡음·탈락의 원인이 됩니다 — 유효기간과 젤 상태를 확인합니다 (−2)']
  ];
  /* 카트 위에 담은 물품이 놓이는 자리 (3줄: 4 + 4 + 4 = 12) */
  var PREP_SLOTS = [
    [0.330, 0.255], [0.445, 0.255], [0.560, 0.255], [0.675, 0.255],
    [0.330, 0.470], [0.445, 0.470], [0.560, 0.470], [0.675, 0.470],
    [0.330, 0.680], [0.445, 0.680], [0.560, 0.680], [0.675, 0.680]
  ];
  /* 사지 유도 — 환자 기준 우측 = 화면 왼쪽 (ecg_leads_map.webp 990×605 실측 좌표) */
  var LIMB_DEFS = [
    ['ra', 'RA', '우측 쇄골 아래', '흰색'],
    ['la', 'LA', '좌측 쇄골 아래', '검정색'],
    ['rl', 'RL', '우측 하복부', '초록색'],
    ['ll', 'LL', '좌측 하복부', '빨간색']
  ];
  var LIMB_SPOTS = [
    ['ra', 398, 146, '우측 쇄골 아래'],
    ['la', 602, 138, '좌측 쇄골 아래'],
    ['rl', 402, 510, '우측 하복부'],
    ['ll', 591, 510, '좌측 하복부']
  ];
  var LIMB_TRAPS = [
    ['neck', 497, 95, '흉골 상부·목 아래'],
    ['sternum', 497, 220, '흉골 중앙']
  ];
  var LIMB_COLOR = { ra: '#ffffff', la: '#1f2933', rl: '#128f4a', ll: '#d8435f' };
  var CHEST_DEFS = [
    ['v1', 'V1', '제4늑간 우측 흉골연'],
    ['v2', 'V2', '제4늑간 좌측 흉골연'],
    ['v3', 'V3', 'V2와 V4의 중간'],
    ['v4', 'V4', '제5늑간 좌측 쇄골중선'],
    ['v5', 'V5', 'V4와 같은 높이 좌측 전액와선'],
    ['v6', 'V6', 'V4와 같은 높이 좌측 중액와선']
  ];
  var CHEST_SPOTS = [
    ['v1', 472, 258, '제4늑간 우측 흉골연'],
    ['v2', 524, 257, '제4늑간 좌측 흉골연'],
    ['v3', 549, 291, 'V2와 V4의 중간'],
    ['v4', 579, 320, '제5늑간 좌측 쇄골중선'],
    ['v5', 608, 320, 'V4와 같은 높이 좌측 전액와선'],
    ['v6', 632, 317, 'V4와 같은 높이 좌측 중액와선']
  ];
  var CHEST_TRAPS = [
    ['i2r', 468, 205, '제2늑간 우측 흉골연'],
    ['i2l', 523, 205, '제2늑간 좌측 흉골연'],
    ['i3l', 545, 240, '제3늑간 좌측 흉골연'],
    ['m4', 598, 275, '제4늑간 좌측 쇄골중선'],
    ['sternum', 497, 340, '흉골 하부']
  ];
  var CONNECT_ROWS = [
    ['power', '① 심전도기 전원을 켜고 정상 작동을 확인한다'],
    ['info', '② 대상자 정보(이름·등록번호·성별·나이)를 입력한다'],
    ['limbwire', '③ 사지 리드선을 유도 이름·색에 맞게 연결한다 (RA 흰색 · LA 검정색 · RL 초록색 · LL 빨간색)'],
    ['chestwire', '④ 흉부 리드선을 V1~V6에 맞게 연결한다 (갈색)'],
    ['still1', '⑤ “움직이거나 말하지 마세요”라고 안내한다'],
    ['still2', '⑥ 편안히 천천히 호흡하도록 안내한다']
  ];
  var REMOVE_ROWS = [
    ['remove', '① 전극을 피부에서 조심히 제거한다'],
    ['wipe', '② 전극 젤·피부를 마른 거즈로 닦아낸다'],
    ['clothe', '③ 대상자의 옷을 정돈하고 편안한 자세를 취하게 한다'],
    ['tidy', '④ 사용한 물품(전극·리드선)을 정리하고 폐기물을 분리한다']
  ];
  var NOISE_DEFS = [
    ['wander', '기저선 흔들림', '천천히 출렁이는 기저선 — 피부 접촉·전극 들뜸·호흡·움직임'],
    ['emg', '근전도 잡음', '뾰족뾰족한 떨림 — 근육 긴장·움직임·말·피부 저항'],
    ['hz60', '60Hz 교류 잡음', '일정한 톱니 모양 — 전원선·주변 전기기기 간섭·전극 접촉 불량']
  ];
  var RECORD_RESPS_UI = [
    '심전도에서 ST분절 상승 확인 — 흉통·활력징후·의식을 사정하고 파형·측정 시각을 담당 의료진에게 즉시 보고함',
    '정상 동리듬(NSR) 확인 — 특이 소견 없음을 대상자에게 설명하고 기록을 마침',
    '동성 빈맥 확인 — 발열·통증·저산소 등 유발 요인을 사정하고 담당 의료진에게 보고함',
    '동성 서맥 확인 — 어지럼·실신 여부를 사정하고 담당 의료진에게 즉시 보고·모니터링함',
    '심방세동 확인 — 맥박 결손·어지럼·색전 위험을 사정하고 담당 의료진에게 즉시 보고함',
    '심실세동(VF) 확인 — 즉시 가슴압박 시작·제세동기(AED) 요청·의료진 호출',
    '전극 부착 부위 피부 발적·불편감 호소 — 해당 없음 / 특이 반응 없음'
  ];

  /* ═══════════════════════════════════════════════════════════════
     배경 일러스트 1:1 실측 좌표 (990×605 viewBox 단위)
     · ecg_supplies.webp    : ECG 기기(215~490 × 105~320) · 사지 클립(흰 378,420 · 검 420,415 · 초 460,400 · 빨 505,380)
                              · 흉부 전극 6개(520~670 × 300~380) · 수건(565,170) · 손소독제(655,95) · 거즈(665,218) · 전극 패드(600,240)
                              · 면도기(690,285) · 전극 젤(725,280) · 처방지 클립보드(690~845 × 195~300, 중심 768,244)
     · ecg_skin_prep.webp   : 환자 머리(260,110) · 흉부(420,270) · 간호사 손·거즈(470,205) · 트레이 거즈(685,205) · 면도기(750,240)
                              · 하복부·다리 덮개(610,400) · 왼손(830,330) · 오른손(560,530)
     · ecg_leads_map.webp   : RA(398,146) · LA(602,138) · RL(402,510) · LL(591,510) · V1(472,258) · V2(524,257) · V3(549,291)
                              · V4(579,320) · V5(608,320) · V6(632,317) · 흉골 상부(497,95) · 흉골 중앙(497,220) · 제2·3늑간(468/523,205 · 545,240) · 제4늑간 쇄골중선(598,275)
     · ecg_tracing_check.webp: ECG 기기 화면(480~700 × 70~240) · 인쇄 스트립(0~560 × 250~590) · 조작 버튼(560~780 × 220~330) · 케이블(760~900 × 170~600)
     ═══════════════════════════════════════════════════════════════ */
  var ZS = {
    check: { open: [530, 72], closed: [820, 72], band: [900, 350], rx: [768, 244], act: [560, 500] },
    position: { sheet: [865, 480], cover: [610, 400], metal: [700, 530], keep: [885, 205], trap: [560, 90] },
    skin: { inspect: [420, 270], zone: [420, 270, 78, 50], alcohol: [690, 205], gauze: [690, 205], razor: [752, 240], wet: [560, 110], oil: [860, 110] },
    connect: { act: [680, 415], speedTrap: [350, 535], gainTrap: [610, 535] },
    measure: { act: [300, 560], noise: { wander: [560, 118], emg: [860, 118], hz60: [560, 250] }, dys: [560, 118], force: [860, 118], o2: [560, 250], fix: [560, 330], pass: [560, 470] },
    reading: { act: [620, 130], paper: [660, 300], rem: [620, 130] }
  };
  /* ── SVG 아이콘 (48×48, 통일 외곽선) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'ecgd': return '<svg viewBox="0 0 48 48"><rect x="5" y="9" width="38" height="27" rx="5" ' + f('#eaf6ff') + o + '/><rect x="10" y="14" width="20" height="13" rx="2" ' + f('#ffffff') + o + '/><path d="M11 22 h4 l2 -5 l3 9 l2 -6 l2 2 h5" fill="none" stroke="#d8435f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="35" cy="17" r="2.6" ' + f('#cfe5f8') + o + '/><circle cx="35" cy="25" r="2.6" ' + f('#cfe5f8') + o + '/><path d="M10 31 h28 M16 39 h16" stroke="' + OUT + '" stroke-width="2.2"/></svg>';
      case 'limbclip': return '<svg viewBox="0 0 48 48"><path d="M13 12 C10 12 8 15 8 18 C8 22 11 24 14 24 L14 34 a5 5 0 0 0 10 0 L24 16 L32 16" fill="none" ' + o + '/><path d="M13 12 L13 34" fill="none" ' + o + '/><rect x="26" y="10" width="15" height="12" rx="3" ' + f('#ffffff') + o + '/><path d="M30 16 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/><path d="M20 34 C22 40 28 41 32 39" fill="none" ' + o + '/></svg>';
      case 'chestpad': return '<svg viewBox="0 0 48 48"><circle cx="20" cy="20" r="12" ' + f('#f1dcc6') + o + '/><circle cx="20" cy="20" r="6" ' + f('#ffffff') + o + '/><path d="M30 26 C34 32 34 38 38 42" fill="none" ' + o + '/><path d="M14 20 a6 6 0 0 1 12 0" fill="none" stroke="#b98a5e" stroke-width="2"/></svg>';
      case 'gel': return '<svg viewBox="0 0 48 48"><rect x="12" y="9" width="24" height="30" rx="6" ' + f('#ffffff') + o + '/><rect x="16" y="20" width="16" height="13" rx="2" ' + f('#dceefc') + o + '/><path d="M18 9 L18 6 H30 L30 9" fill="none" ' + o + '/><path d="M21 26 h6" stroke="#5ea8e8" stroke-width="2.4" stroke-linecap="round"/></svg>';
      case 'alcohol': return '<svg viewBox="0 0 48 48"><rect x="7" y="14" width="34" height="20" rx="4" ' + f('#e3f0fb') + o + '/><rect x="13" y="18" width="22" height="12" rx="2" ' + f('#ffffff') + o + '/><path d="M18 24 c3 -4 6 4 9 0 c2 -3 4 2 5 0" fill="none" stroke="#5ea8e8" stroke-width="2" stroke-linecap="round"/><path d="M32 14 v-4 M36 14 v-4" stroke="' + OUT + '" stroke-width="2.2"/></svg>';
      case 'gauze': return '<svg viewBox="0 0 48 48"><rect x="9" y="10" width="30" height="28" rx="4" ' + f('#ffffff') + o + '/><path d="M15 16 h18 M15 22 h18 M15 28 h18 M15 34 h10" stroke="#b9d2e6" stroke-width="1.8"/><path d="M18 10 v28 M28 10 v28" stroke="#dbe8f1" stroke-width="1.6"/></svg>';
      case 'razor': return '<svg viewBox="0 0 48 48"><rect x="9" y="31" width="26" height="8" rx="3" ' + f('#cfe5f8') + o + '/><rect x="12" y="24" width="20" height="7" rx="2" ' + f('#ffffff') + o + '/><path d="M14 24 v-3 M18 24 v-3 M22 24 v-3 M26 24 v-3 M30 24 v-3" stroke="' + OUT + '" stroke-width="2" stroke-linecap="round"/><path d="M38 31 v8" stroke="' + OUT + '" stroke-width="2.6" stroke-linecap="round"/></svg>';
      case 'sheet': return '<svg viewBox="0 0 48 48"><path d="M8 15 L32 10 L40 32 L16 38 Z" ' + f('#e3f0fb') + o + '/><path d="M14 21 L33 17 M17 28 L36 24" stroke="#9fc1de" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'tape': return '<svg viewBox="0 0 48 48"><circle cx="24" cy="25" r="14" ' + f('#ffffff') + o + '/><circle cx="24" cy="25" r="6" ' + f('#dceefc') + o + '/><path d="M38 25 h5 v6" fill="none" ' + o + '/></svg>';
      case 'towel': return '<svg viewBox="0 0 48 48"><rect x="8" y="14" width="32" height="22" rx="4" ' + f('#ffffff') + o + '/><path d="M8 22 h32 M8 29 h32" stroke="#b9d2e6" stroke-width="2"/><path d="M14 14 v22 M34 14 v22" stroke="#dbe8f1" stroke-width="1.8"/></svg>';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="17" y="18" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="23" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 18 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'wetpack': return '<svg viewBox="0 0 48 48"><rect x="8" y="15" width="32" height="21" rx="5" ' + f('#dceefc') + o + '/><path d="M15 25 c3 -4 7 -4 10 0 c-3 4 -7 4 -10 0 z M26 29 c3 -4 7 -4 10 0 c-3 4 -7 4 -10 0 z" ' + f('#7fb4e8') + ' stroke="#2f79bf" stroke-width="1.6"/><path d="M13 9 l-2 4 M22 7 l-2 4 M31 8 l-2 4" stroke="#2f79bf" stroke-width="2.4" stroke-linecap="round"/><path d="M10 39 L38 11" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'foley': return '<svg viewBox="0 0 48 48"><path d="M8 14 C18 14 16 24 26 24 H36" fill="none" stroke="' + OUT + '" stroke-width="6" stroke-linecap="round"/><path d="M8 14 C18 14 16 24 26 24 H36" fill="none" stroke="#f3e3c8" stroke-width="2.8" stroke-linecap="round"/><rect x="30" y="30" width="12" height="12" rx="3" ' + f('#eaf6ff') + o + '/><path d="M36 24 v6" stroke="' + OUT + '" stroke-width="2.4" stroke-linecap="round"/></svg>';
      case 'padexp': return '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="13" ' + f('#ffe9ee') + o + '/><circle cx="24" cy="24" r="6" ' + f('#f7c9d3') + o + '/><path d="M24 19 v6" stroke="#d8435f" stroke-width="2.8" stroke-linecap="round"/><circle cx="24" cy="29" r="1.8" fill="#d8435f"/><path d="M9 9 L39 39" stroke="#d8435f" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'band': return '<svg viewBox="0 0 48 48"><rect x="6" y="15" width="36" height="18" rx="6" ' + f('#eef7ff') + o + '/><circle cx="14" cy="24" r="3.2" ' + f('#9fd0f5') + o + '/><path d="M21 21 h16 M21 27 h10" fill="none" ' + o + '/></svg>';
      case 'metal': return '<svg viewBox="0 0 48 48"><rect x="7" y="12" width="14" height="22" rx="4" ' + f('#eef5fb') + o + '/><rect x="10" y="17" width="8" height="10" rx="1.6" ' + f('#ffffff') + o + '/><path d="M14 12 v-4 M11 8 h6" fill="none" ' + o + '/><rect x="25" y="10" width="16" height="28" rx="4" ' + f('#dceefc') + o + '/><path d="M28 16 h10 M28 21 h10 M28 26 h7" stroke="#7fa3c2" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'leadwire': return '<svg viewBox="0 0 48 48"><path d="M8 34 C16 14 26 44 36 20" fill="none" ' + o + '/><circle cx="8" cy="34" r="4" ' + f('#ffffff') + o + '/><circle cx="36" cy="18" r="4" ' + f('#d8435f') + o + '/><circle cx="24" cy="28" r="4" ' + f('#24383c') + o + '/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    var n = String(name || '');
    if (/만료|말라붙/.test(n)) return 'padexp';
    if (/사지\s*유도/.test(n)) return 'limbclip';
    if (/흉부\s*유도/.test(n)) return 'chestpad';
    if (/심전도기/.test(n)) return 'ecgd';
    if (/전극\s*젤/.test(n)) return 'gel';
    if (/알코올/.test(n)) return 'alcohol';
    if (/거즈/.test(n)) return 'gauze';
    if (/면도기/.test(n)) return 'razor';
    if (/프라이버시|시트/.test(n)) return 'sheet';
    if (/테이프/.test(n)) return 'tape';
    if (/찜질팩/.test(n)) return 'wetpack';
    if (/수건/.test(n)) return 'towel';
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
  function hhmmNow() { var d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function pct(v, total) { return (v / total * 100).toFixed(2) + '%'; }

  /* ═══════════════════════════════════════════════════════════════
     상태 · 세션
     ═══════════════════════════════════════════════════════════════ */
  var S = null, M = null;

  function parsePatient(rxText, boot) {
    var t = String(rxText || '');
    var p = { name: '김OO', sex: '남', age: 56, regNo: '20261224', birth: '1970-05-14', room: '내과 병동', dx: '급성 관상동맥증후군 의심', cc: '가슴이 조이고 식은땀이 남' };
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
    if (!ord) ord = '12유도 심전도(ECG) 부착 — 25mm/s · 10mm/mV';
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
  function newCheck() { return { openQ: '', trapClosed: false, matched: false, explained: false, rxcheck: false, assess: false, metal: false, vscheck: false }; }
  function newPosition() { return { angle: 45, flatOk: false, covered: false, kept: false, tilt: 0, tiltOk: false, ev: '', evOk: false, trap: false }; }
  function newSkin() { return { inspect: false, alcoholOk: false, dryOk: false, hairOk: false, alProg: 0, dryProg: 0, wetTrap: false, oilTrap: false, ev: '', evOk: false }; }
  function newLimb() { return { placed: {}, ok: { ra: false, la: false, rl: false, ll: false } }; }
  function newChest() { return { placed: {}, ok: { v1: false, v2: false, v3: false, v4: false, v5: false, v6: false } }; }
  function newConnect() { return { rows: { power: false, info: false, limbwire: false, chestwire: false, still1: false, still2: false }, speed: 15, speedOk: false, gain: 5, gainOk: false, trapSpeed: false, trapGain: false }; }
  function newMeasure() { return { started: false, recorded: false, prog: 0, clean: false, rerun: false, noiseSeen: { wander: false, emg: false, hz60: false }, passPen: false, ev: '', evOk: false, swap: '' }; }
  function newReading() { return { pick: '', ok: false, rows: { assess: false, report: false, normal: false }, remove: { remove: false, wipe: false, clothe: false, tidy: false } }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }
  function isAbnormal() { return !!(S && S.rhythm && S.rhythm !== 'nsr'); }
  function readRows() {
    if (isAbnormal()) {
      if (S.rhythm === 'vf') return [
        ['assess', '① 즉시 의식·호흡·맥박을 확인하고 가슴압박을 시작할 준비를 한다'],
        ['report', '② 즉시 제세동기(AED)·의료진(코드블루)을 호출해 보고한다']
      ];
      return [
        ['assess', '① 대상자의 흉통·호흡곤란·어지럼·활력징후·의식을 즉시 사정한다'],
        ['report', '② 심전도 파형과 측정 시각을 담당 의료진에게 즉시 보고한다']
      ];
    }
    return [['normal', '① 정상 동리듬(NSR) — 특이 소견 없음, 기록 후 대상자에게 결과를 설명한다']];
  }
  function recordChecks() {
    return [
      '물과 비누로 손위생(6단계)을 시행하고, 개방형 질문으로 대상자 성함을 물어 입원팔찌·등록번호를 처방지와 대조해 확인했다',
      '대상자에게 12유도 심전도 부착의 목적·절차를 설명하고 흉통·호흡곤란·금속 장신구·시계·휴대폰(전자기기)을 사정했다',
      '프라이버시 시트로 노출을 최소화하고 앙와위로 팔·다리를 겹치지 않게 이완시켰으며 금속물·시계·전자기기를 제거하도록 안내했다',
      '알코올 솜으로 부착 부위의 땀·피지를 닦고 마른 거즈로 완전히 건조한 뒤 필요 시 흉모를 일회용 면도기로 정리했다',
      '사지 유도를 정확히 부착했다 — RA 우측 쇄골 아래(흰색) · LA 좌측 쇄골 아래(검정색) · RL 우측 하복부(초록색) · LL 좌측 하복부(빨간색)',
      '흉부 유도 V1(제4늑간 우측 흉골연)·V2(제4늑간 좌측 흉골연)·V3(V2와 V4의 중간)를 정확한 위치에 부착했다',
      '흉부 유도 V4(제5늑간 좌측 쇄골중선)·V5(V4와 같은 높이 좌측 전액와선)·V6(V4와 같은 높이 좌측 중액와선)를 정확한 위치에 부착했다',
      '리드선을 유도 이름·색에 맞게 연결하고 전원·대상자 정보를 입력했으며, 25mm/s·10mm/mV 기록 조건과 “움직이거나 말하지 마세요” 안정 안내를 확인했다',
      '파형 품질(기저선 흔들림·근전도·60Hz 교류 잡음)을 점검·재측정했고, 리듬·이상 소견을 확인해 즉시 보고한 뒤 전극 제거·피부 닦기·마무리 손위생(6단계)을 시행했다'
    ];
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || 'OO(남/56). 내과 병동 입원 중 “가슴이 조이고 식은땀이 난다”고 호소. 12유도 심전도(ECG) 부착을 시행하고 이상 소견이 있으면 즉시 보고하세요.';
    var pt = parsePatient(rxText, boot);
    var caseId = '';
    try { caseId = String((boot && boot.osceCase && boot.osceCase.id) || '').split('|')[0]; } catch (e) {}
    var emr = (boot && boot.osceCase && boot.osceCase.emr) || null;
    var cs = CASE_MAP[caseId] || PRACTICE_CASE;
    var age = Number(pt.age) || 56;
    var peds = !!cs.peds || age < 14;
    var hr = 96;
    if (cs.hr && cs.hr[0] != null) hr = Math.round((cs.hr[0] + cs.hr[1]) / 2);
    if (cs.rhythm === 'vf') hr = 0;
    var st = {
      id: 21, name: '21 12유도 심전도(ECG) 부착', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 600, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }), stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; }),
      patient: pt, rxText: rxText, emr: emr, caseId: caseId, caseNote: cs.note,
      rhythm: cs.rhythm, hr: hr, noise: (cs.noise || []).slice(), artifact: cs.artifact || '',
      pregnant: !!cs.pregnant, peds: peds, dyspnea: !!cs.dyspnea, allergy: !!cs.allergy, refuse: !!cs.refuse,
      times: { start: hhmmNow(), measured: '', reported: '' },
      items: buildItems(), prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false,
      hygList: { main: newHyg(), fin: newHyg() },
      check: newCheck(), position: newPosition(), skin: newSkin(), limb: newLimb(), chest: newChest(),
      connect: newConnect(), measure: newMeasure(), reading: newReading(), record: newRecord(),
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
    var d = document.createElement('div'); d.className = 'ecg-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.ecg-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (assets/ecg/*.webp + 12유도 파형 SVG)
     ═══════════════════════════════════════════════════════════════ */
  function ecgimg(href, x, y, w, h, fit) {
    return '<image href="assets/ecg/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"' + (fit ? ' preserveAspectRatio="xMidYMid meet"' : ' preserveAspectRatio="none"') + '/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function ecgSceneImg(file) {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ecgimg(file, 0, 0, 990, 605);
  }
  function svgDefs() {
    return '<defs>' +
      '<linearGradient id="ecgCardG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e3f0fb"/><stop offset="1" stop-color="#cfe5f8"/></linearGradient>' +
      '</defs>';
  }
  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }
  function suppliesScene() { return ecgSceneImg('ecg_supplies.webp'); }
  function skinScene() { return ecgSceneImg('ecg_skin_prep.webp'); }
  function leadsScene() { return ecgSceneImg('ecg_leads_map.webp'); }
  function tracingScene() { return ecgSceneImg('ecg_tracing_check.webp'); }

  /* ── 12유도 ECG 파형 생성 (25mm/s · 10mm/mV · 1px = 1/60초) ── */
  var LEAD_DEF = {
    I:   { p: 0.55, qrs: 0.72, t: 0.42, stEl: 0,    stDep: -0.20 },
    II:  { p: 0.95, qrs: 1.08, t: 0.82, stEl: 0.50, stDep: 0 },
    III: { p: 0.50, qrs: 0.80, t: 0.45, stEl: 0.42, stDep: 0 },
    aVR: { p: -0.70, qrs: -0.90, t: -0.55, stEl: 0, stDep: -0.10 },
    aVL: { p: 0.40, qrs: 0.50, t: 0.28, stEl: 0,   stDep: -0.18 },
    aVF: { p: 0.80, qrs: 0.95, t: 0.70, stEl: 0.48, stDep: 0 },
    V1:  { p: 0.28, qrs: -0.75, t: 0.25, stEl: 0,  stDep: 0 },
    V2:  { p: 0.30, qrs: -0.45, t: 0.55, stEl: 0,  stDep: 0 },
    V3:  { p: 0.32, qrs: 0.45, t: 0.75, stEl: 0,   stDep: 0 },
    V4:  { p: 0.40, qrs: 0.95, t: 0.85, stEl: 0,   stDep: 0 },
    V5:  { p: 0.40, qrs: 0.85, t: 0.75, stEl: 0,   stDep: 0 },
    V6:  { p: 0.30, qrs: 0.62, t: 0.58, stEl: 0,   stDep: 0 }
  };
  function beatComp(t) {
    if (t < 0.26) {
      var p = (t > 0.06 && t < 0.20) ? Math.sin((t - 0.06) / 0.14 * Math.PI) : 0;
      return { p: p, qrs: 0, st: 0, tw: 0 };
    }
    if (t < 0.285) return { p: 0, qrs: -0.12 * ((t - 0.26) / 0.025), st: 0, tw: 0 };
    if (t < 0.31) return { p: 0, qrs: (t - 0.285) / 0.025, st: 0, tw: 0 };
    if (t < 0.34) return { p: 0, qrs: 1 - (t - 0.31) / 0.03 * 1.32, st: 0, tw: 0 };
    if (t < 0.37) return { p: 0, qrs: -0.32 + (t - 0.34) / 0.03 * 0.32, st: (t - 0.34) / 0.03 * 0.25, tw: 0 };
    if (t < 0.50) return { p: 0, qrs: 0, st: 1.0, tw: 0 };
    if (t < 0.76) {
      var tw = Math.sin((t - 0.50) / 0.26 * Math.PI);
      return { p: 0, qrs: 0, st: Math.max(0, 1 - (t - 0.50) / 0.10), tw: tw };
    }
    return { p: 0, qrs: 0, st: 0, tw: 0 };
  }
  function wavePts(lead, rhythm, hr, w, h, opts) {
    opts = opts || {};
    var noise = opts.noise || [];
    var hasW = noise.indexOf('wander') >= 0, hasE = noise.indexOf('emg') >= 0, hasH = noise.indexOf('hz60') >= 0;
    var def = LEAD_DEF[lead] || LEAD_DEF.II;
    if (opts.swap) {
      if (lead === 'I') def = { p: -def.p, qrs: -def.qrs, t: -def.t, stEl: 0, stDep: 0 };
      else if (lead === 'aVR') def = LEAD_DEF.aVL;
      else if (lead === 'aVL') def = LEAD_DEF.aVR;
      else if (lead === 'II') def = LEAD_DEF.III;
      else if (lead === 'III') def = LEAD_DEF.II;
    }
    var amp = h * 0.28, cy = h * 0.62;
    var hrUse = Math.max(20, Number(hr) || 80);
    var rr = 60 / hrUse * 60; /* px per beat (1px = 1/60 s) */
    var stLevel = 0;
    if (rhythm === 'st_elev') stLevel = (def.stEl > 0) ? def.stEl : (def.stDep || 0);
    var limit = (opts.progress == null ? 1 : opts.progress) * w;
    if (limit <= 1) return '';
    var seed = 7; for (var si = 0; si < lead.length; si++) seed = (seed * 31 + lead.charCodeAt(si)) & 0xffff;
    function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
    /* 불규칙 RR (심방세동) */
    var starts = [], rrs = [];
    if (rhythm === 'afib') {
      var bx = 0;
      while (bx < w + rr) { var r2 = rr * (0.58 + rnd() * 0.85); starts.push(bx); rrs.push(r2); bx += r2; }
    }
    var pts = [], stepX = 1.6;
    for (var px = 0; px <= limit; px += stepX) {
      var v = 0;
      if (rhythm === 'vf') {
        v = 0.62 * Math.sin(px * 0.085 + 0.4) + 0.40 * Math.sin(px * 0.225 + 1.3) + 0.26 * Math.sin(px * 0.43 + 2.2);
        v = v * Math.max(0.55, Math.abs(def.qrs));
      } else {
        var t, bi = 0;
        if (rhythm === 'afib') {
          while (bi < starts.length - 1 && px >= starts[bi + 1]) bi++;
          t = clamp((px - starts[bi]) / rrs[bi], 0, 1);
        } else {
          t = (px / rr) % 1;
        }
        var c = beatComp(t);
        var isAf = (rhythm === 'afib');
        v = (isAf ? 0 : c.p * def.p) + c.qrs * def.qrs + c.tw * def.t * 0.34 + c.st * stLevel;
        if (isAf) v += 0.055 * Math.sin(px * 0.55 + bi) + 0.045 * Math.sin(px * 0.33 + 1.7);
      }
      if (hasW) v += 0.12 * Math.sin(px * 0.048 + 0.6 + seed * 0.0007) + 0.04 * Math.sin(px * 0.12 + 1.1);
      if (hasE) v += (rnd() - 0.5) * 0.18;
      if (hasH) v += 0.05 * Math.sin(px * 2.9);
      pts.push(px.toFixed(1) + ',' + (cy - v * amp).toFixed(1));
    }
    return pts.join(' ');
  }
  function ecgLeadCell(lx, ly, lw, lh, lead, progress, noise, swap) {
    var pts = wavePts(lead, S.rhythm, S.hr, lw, lh, { noise: noise, swap: swap, progress: progress });
    var h = '<g transform="translate(' + lx.toFixed(1) + ',' + ly.toFixed(1) + ')">';
    h += '<text x="6" y="17" font-size="14" font-weight="800" fill="#8a2b3f">' + lead + '</text>';
    if (pts) h += '<polyline points="' + pts + '" fill="none" stroke="#9f1d35" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>';
    h += '</g>';
    return h;
  }
  function ecgPaperScene() {
    var m = S.measure || {};
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>';
    var x0 = 352, y0 = 46, pw = 614, ph = 540;
    h += '<defs><pattern id="ecgGrid" width="24" height="24" patternUnits="userSpaceOnUse">' +
      '<rect width="24" height="24" fill="#fff3f5"/>' +
      '<path d="M24 0 H0 V24" fill="none" stroke="#f0c9d1" stroke-width="1"/>' +
      '<path d="M6 0 V24 M12 0 V24 M18 0 V24 M0 6 H24 M0 12 H24 M0 18 H24" fill="none" stroke="#fae3e8" stroke-width=".6"/>' +
      '</pattern></defs>';
    h += '<rect x="' + x0 + '" y="' + y0 + '" width="' + pw + '" height="' + ph + '" rx="10" fill="url(#ecgGrid)" stroke="#dfa5b1" stroke-width="2"/>';
    var prog = m.recorded ? 1 : clamp(Number(m.prog) || 0, 0, 1);
    if (m.rerun && !m.recorded) prog = clamp(Number(m.prog) || 0, 0, 1);
    var isCleanPass = !!m.clean;
    var noiseNow = isCleanPass ? [] : (S.noise || []);
    var swapNow = (S.artifact === 'lead_swap') && !isCleanPass;
    var rows = [['I', 'aVR', 'V1', 'V4'], ['II', 'aVL', 'V2', 'V5'], ['III', 'aVF', 'V3', 'V6']];
    var stripH = 88, pad = 8;
    var colW = (pw - pad * 2) / 4, rowH = (ph - pad * 2 - stripH - 6) / 3;
    for (var r = 0; r < 3; r++) {
      for (var c = 0; c < 4; c++) {
        h += ecgLeadCell(x0 + pad + c * colW, y0 + pad + r * rowH, colW, rowH, rows[r][c], prog, noiseNow, swapNow);
      }
    }
    h += ecgLeadCell(x0 + pad, y0 + pad + rowH * 3 + 4, pw - pad * 2, stripH - 4, 'II', prog, noiseNow, swapNow);
    h += '<text x="' + (x0 + 8) + '" y="34" font-size="14" font-weight="800" fill="#7a5b63">12-Lead ECG · 25mm/s · 10mm/mV</text>';
    if (m.recorded) {
      if (m.clean) h += '<text x="' + (x0 + pw - 10) + '" y="34" text-anchor="end" font-size="13" font-weight="800" fill="#0c7a5c">✓ 깨끗한 파형 확보 — 판독 가능</text>';
      else if (swapNow) h += '<text x="' + (x0 + pw - 10) + '" y="34" text-anchor="end" font-size="13" font-weight="800" fill="#c02d45">⚠ I유도 음성·aVR 양성 — 사지 유도 위치 확인!</text>';
      else h += '<text x="' + (x0 + pw - 10) + '" y="34" text-anchor="end" font-size="13" font-weight="800" fill="#c02d45">⚠ 파형 품질을 점검하세요</text>';
    } else if (m.prog > 0) {
      h += '<text x="' + (x0 + pw - 10) + '" y="34" text-anchor="end" font-size="13" font-weight="800" fill="#1f5f9e">기록 중… ' + Math.round(prog * 100) + '%</text>';
    } else {
      h += '<text x="' + (x0 + pw - 10) + '" y="34" text-anchor="end" font-size="13" font-weight="800" fill="#7a5b63">기록 대기</text>';
    }
    if (S.rhythm === 'vf' && m.recorded && m.clean) h += '<text x="' + (x0 + 110) + '" y="' + (y0 + ph - 14) + '" font-size="13" font-weight="800" fill="#c02d45">HR 측정 불가 — 즉시 가슴압박·제세동 준비!</text>';
    return h;
  }

  /* ═══════════════════════════════════════════════════════════════
     직접 조작 프리미티브 — 핫스팟 · 드래그 아이템 · 드롭존 · 문지름 · 홀드 · 슬라이더 · 함정
     ═══════════════════════════════════════════════════════════════ */
  function bubInner(icn, title, sub) { return '<span class="ecg-bic">' + icn + '</span><span class="ecg-blb"><b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>'; }
  function dhot(act, k, x, y, inner, cls, aria, hold) {
    var st = 'left:' + pct(x, FW) + ';top:' + pct(y, FH) + ';';
    var attrs = (act ? ' data-act="' + act + '"' : '') + (k != null ? ' data-k="' + k + '"' : '') + (hold ? ' data-hold="' + hold + '"' : '');
    return '<button type="button" class="ecg-dhot ' + (cls || '') + '" style="' + st + '"' + attrs + ' aria-label="' + esc(aria || '') + '">' + inner + (hold ? '<span class="ecg-hmini"><i id="ecg-hm-' + hold + '"></i></span>' : '') + '</button>';
  }
  function spot(act, k, x, y, label, sub, cls, aria, hold) {
    var inner = '<span class="ecg-spotring"></span><span class="ecg-spotlb"><b>' + esc(label) + '</b>' + (sub ? '<em>' + esc(sub) + '</em>' : '') + '</span>';
    return dhot(act, k, x, y, inner, 'ecg-spot ' + (cls || ''), aria || label, hold);
  }
  function ditem(k, x, y, icon, lb, cls) {
    var st = 'left:' + pct(x, FW) + ';top:' + pct(y, FH) + ';';
    return '<button type="button" class="ecg-ditem ' + (cls || '') + '" style="' + st + '" data-drag="' + k + '">' + '<span class="di-ic">' + ic(icon) + '</span>' + '<span class="di-lb">' + esc(lb) + '</span></button>';
  }
  function dzone(act, k, x, y, r, lbt, cls) {
    var st = 'left:' + pct(x, FW) + ';top:' + pct(y, FH) + ';width:' + pct(r * 2, FW) + ';height:' + pct(r * 2, FH) + ';';
    return '<button type="button" class="ecg-dzone ' + (cls || '') + '" style="' + st + '" data-act="' + act + '" data-k="' + k + '"><span class="lbt">' + lbt + '</span></button>';
  }
  function dscrub(x, y, rx, ry, key, inner, cls) {
    var st = 'left:' + pct(x, FW) + ';top:' + pct(y, FH) + ';width:' + pct(rx * 2, FW) + ';height:' + pct(ry * 2, FH) + ';';
    return '<div class="ecg-scrubzone ' + (cls || '') + '" data-scrub="' + key + '" style="' + st + '"><span class="ecg-scrub-lb">' + inner + '</span></div>';
  }
  function holdBtn(key, label, small, id, cls) {
    return '<button type="button" class="ecg-holdbtn ' + (cls || '') + '" data-hold="' + key + '"' + (id ? ' id="' + id + '"' : '') + '><b>' + esc(label) + '</b>' + (small ? '<small>' + esc(small) + '</small>' : '') + '<span class="hbar"><i id="ecg-hb-' + key + '-bar"></i></span></button>';
  }
  function sliderHTML(key, label, min, max, step, val, unit, ok, hint) {
    var t = (val - min) / (max - min) * 100;
    return '<div class="ecg-slider' + (ok ? ' ok' : '') + '" id="ecg-sl-' + key + '" data-slider="' + key + '">' +
      '<div class="sl-hd"><b>' + esc(label) + '</b><em class="sl-val"><i id="ecg-slv-' + key + '">' + esc(flowText(val)) + '</i>' + esc(unit) + (ok ? ' ✓' : '') + '</em></div>' +
      '<div class="sl-track" id="ecg-sltrack-' + key + '" data-min="' + min + '" data-max="' + max + '" data-step="' + step + '" data-key="' + key + '"><i class="sl-fill" style="width:' + t.toFixed(1) + '%"></i><span class="sl-knob" style="left:' + t.toFixed(1) + '%"></span></div>' +
      (hint ? '<div class="sl-hint">' + esc(hint) + '</div>' : '') + '</div>';
  }

  /* ── 홀드 엔진 ── */
  var HOLD_NEED = { checkExplain: 0.9, recHold: 3.0 };
  var HOLD_FAIL_MSG = { checkExplain: '0.9초 이상 누르고 있어야 설명이 완료돼요', recHold: '끝까지 꾹 누르고 있어야 기록이 완료돼요' };
  var HOLD_LOCK_MSG = {
    checkExplain: '먼저 손위생·개방형 질문·입원팔찌 대조를 마치세요',
    recHold: '먼저 대상자 확인·호흡곤란 대응을 마치세요'
  };
  function holdNeed(k) {
    if (k === 'recHold') return (S && S.measure && S.measure.rerun) ? 1.2 : 3.0;
    return HOLD_NEED[k] || 0.9;
  }
  function holdAllowed(k) {
    if (!S) return false;
    var id = curStep().id, c = S.check, m = S.measure;
    if (k === 'checkExplain') return id === 'check' && c.openQ === 'open' && c.matched && !c.explained;
    if (k === 'recHold') return id === 'measure' && !m.recorded && !(S.dyspnea && !m.evOk);
    return false;
  }
  function holdDenied(k) { toast(HOLD_LOCK_MSG[k] || '지금은 누를 수 없어요', 'info'); }
  function holdRelease(silent) {
    if (!S || !S.hold) return;
    var k = S.hold.k; S.hold = null; S.holdP[k] = 0;
    var els = document.querySelectorAll('.ecg-holdbtn.holding, .ecg-dhot.holding');
    for (var ei = 0; ei < els.length; ei++) els[ei].classList.remove('holding');
    if (k === 'recHold') { S.measure.prog = 0; paintScene(); }
    if (!silent) toast(HOLD_FAIL_MSG[k] || '꾹 누르고 있어야 진행돼요', 'info');
    instRefresh();
  }
  function updateHoldBars(k, frac) {
    var p = Math.round(clamp(frac, 0, 1) * 100);
    var b = document.getElementById('ecg-hb-' + k + '-bar'); if (b) b.style.width = p + '%';
    var m = document.getElementById('ecg-hm-' + k); if (m) m.style.width = p + '%';
    if (k === 'recHold') { var tx = document.getElementById('ecg-rec-pct'); if (tx) tx.textContent = p + '%'; }
  }
  function tickHold(dt) {
    if (!S || !S.hold) return;
    var k = S.hold.k, need = holdNeed(k);
    S.holdP[k] = Math.min(need, (S.holdP[k] || 0) + dt);
    updateHoldBars(k, S.holdP[k] / need);
    if (k === 'recHold') {
      S.measure.prog = clamp(S.holdP[k] / need, 0, 1);
      var now = performance.now();
      if (!S.measure._lp || now - S.measure._lp > 90) { S.measure._lp = now; paintScene(); }
    }
    if (S.holdP[k] >= need - 1e-6) {
      if (!holdAllowed(k)) { holdRelease(true); return; }
      holdComplete(k);
    }
  }
  function holdComplete(k) {
    var c = S.check, m = S.measure;
    S.hold = null; S.holdP[k] = 0;
    var els = document.querySelectorAll('.ecg-holdbtn.holding, .ecg-dhot.holding');
    for (var ei = 0; ei < els.length; ei++) els[ei].classList.remove('holding');
    if (k === 'checkExplain') { c.explained = true; fx('ok'); toast('대상자에게 12유도 심전도 부착의 목적·절차를 설명 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'recHold') {
      if (!m.rerun) {
        m.started = true; m.recorded = true; m.prog = 1;
        if (!S.times.measured) S.times.measured = hhmmNow();
        if ((S.noise || []).length === 0 && S.artifact !== 'lead_swap') { m.clean = true; fx('ok'); toast('기록 완료 — 깨끗한 파형(잡음 없음) ✓', 'ok'); }
        else { fx('tap'); toast('기록 완료 — 파형 품질을 점검하세요', 'info'); }
      } else {
        m.started = true; m.recorded = true; m.clean = true; m.prog = 1; fx('ok');
        toast('재측정 완료 — 깨끗한 파형 확보 ✓', 'ok');
      }
      paintScene(); paintOverlay(); paintCta(); instRefresh(); return;
    }
  }
  /* ── 슬라이더 ── */
  function sliderState(key) {
    if (key === 'bedAngle') return { min: 0, max: 60, step: 5, val: S.position.angle };
    if (key === 'tilt') return { min: 0, max: 30, step: 5, val: S.position.tilt };
    if (key === 'speed') return { min: 10, max: 50, step: 5, val: S.connect.speed };
    return { min: 5, max: 20, step: 5, val: S.connect.gain };
  }
  function sliderOk(key, v) {
    if (key === 'bedAngle') return v <= 10;
    if (key === 'tilt') return v >= 15;
    if (key === 'speed') return v === 25;
    if (key === 'gain') return v === 10;
    return false;
  }
  function setSliderVal(key, val) {
    if (key === 'bedAngle') {
      var p = S.position, v = clamp(Math.round((Number(val) || 0) / 5) * 5, 0, 60);
      p.angle = v;
      if (v <= 10) { if (!p.flatOk) { p.flatOk = true; fx('tap'); toast('앙와위(상체 ' + v + '°) — 팔·다리를 겹치지 않게 이완 ✓', 'ok'); } }
      else p.flatOk = false;
      return;
    }
    if (key === 'tilt') {
      var q = S.position, tv = clamp(Math.round((Number(val) || 0) / 5) * 5, 0, 30);
      q.tilt = tv;
      if (tv >= 15) { if (!q.tiltOk) { q.tiltOk = true; fx('tap'); toast('임신 후기 좌측 기울기 ' + tv + '° ✓ — 하대정맥 압박 감소', 'ok'); } }
      else q.tiltOk = false;
      return;
    }
    if (key === 'speed') {
      var cn = S.connect, sv = clamp(Math.round((Number(val) || 0) / 5) * 5, 10, 50);
      cn.speed = sv;
      cn.speedOk = (sv === 25);
      if (cn.speedOk && !cn._sOkToast) { cn._sOkToast = true; fx('tap'); toast('기록 속도 25mm/s ✓ — 표준 기록 속도', 'ok'); }
      return;
    }
    var c2 = S.connect, gv = clamp(Math.round((Number(val) || 0) / 5) * 5, 5, 20);
    c2.gain = gv; c2.gainOk = (gv === 10);
    if (c2.gainOk && !c2._gOkToast) { c2._gOkToast = true; fx('tap'); toast('감도 10mm/mV ✓ — 표준 감도', 'ok'); }
  }
  function setSliderFromClient(key, cx) {
    var tr = document.getElementById('ecg-sltrack-' + key); if (!tr) return;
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
    var vv = document.getElementById('ecg-slv-' + key); if (vv) vv.textContent = flowText(cur.val);
    var box = document.getElementById('ecg-sl-' + key); if (box) box.classList.toggle('ok', sliderOk(key, cur.val));
  }

  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    var HOME_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg>';
    var CHART_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg>';
    return '<div class="ecg-root" id="ecg-root">' +
      '<header class="ecg-top">' +
        '<button type="button" class="ecg-home" data-act="ecg-home" aria-label="술기 목록으로">' + HOME_IC + '</button>' +
        '<div class="ecg-ttl"><small>확장 임상 술기 · 평가항목 21</small><b>12유도 심전도(ECG) 부착 · RA·LA·RL·LL · V1~V6 · 25mm/s · 10mm/mV</b></div>' +
        '<div class="ecg-hudsp"></div>' +
        '<div class="ecg-hudright">' +
          '<button type="button" class="ecg-pill" id="ecg-hyg-soap" data-act="ecg-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="ecg-pill" id="ecg-hyg-gel" data-act="ecg-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="ecg-clock">⏱ <span id="ecg-elapsed">00:00</span><em>/ 15:00</em></div>' +
          '<div class="ecg-score" id="ecg-score">100<small>점</small><em id="ecg-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="ecg-chartbtn" data-act="ecg-emr" aria-label="EMR 전자 의무기록 열기">' + CHART_IC + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="ecg-stepbar"><b id="ecg-steplabel">1/11 물품 준비</b><button type="button" class="ecg-rxchip" id="ecg-rxchip" aria-label="현재 처방"></button><div class="ecg-prog" id="ecg-prog"></div></div>' +
      '<div class="ecg-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="ecg-inst-tx"></p><div class="ecg-ctawrap" id="ecg-cta"></div></div>' +
      '<div class="ecg-body">' +
        '<main class="ecg-stage" id="ecg-stage">' +
          '<div class="ecg-frame" id="ecg-frame">' +
            '<svg class="ecg-svg" id="ecg-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="ecg-ov" id="ecg-ov"></div>' +
          '</div>' +
          '<div class="ecg-toasts" id="ecg-toasts"></div>' +
        '</main>' +
        '<aside class="ecg-tray" id="ecg-tray">' +
          '<div class="ecg-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="ecg-traytitle">필요한 물품</span></b><small id="ecg-traysub">눌러서 선택하세요 (함정 주의)</small></div>' +
          '<div class="ecg-tray-list" id="ecg-tray-list"></div>' +
          '<div class="ecg-tray-ind" id="ecg-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="ecg-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--ecg-vh', h + 'px');
      M.root.style.setProperty('--ecg-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#ecg-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#ecg-elapsed'), score: host.querySelector('#ecg-score'), delta: host.querySelector('#ecg-delta'),
      hygSoap: host.querySelector('#ecg-hyg-soap'), hygGel: host.querySelector('#ecg-hyg-gel'),
      steplabel: host.querySelector('#ecg-steplabel'), prog: host.querySelector('#ecg-prog'), instTx: host.querySelector('#ecg-inst-tx'),
      stage: host.querySelector('#ecg-stage'), frame: host.querySelector('#ecg-frame'), svg: host.querySelector('#ecg-svg'), ov: host.querySelector('#ecg-ov'),
      cta: host.querySelector('#ecg-cta'), toasts: host.querySelector('#ecg-toasts'), tray: host.querySelector('#ecg-tray'), trayList: host.querySelector('#ecg-tray-list'),
      trayInd: host.querySelector('#ecg-tray-ind'), trayTitle: host.querySelector('#ecg-traytitle'), traySub: host.querySelector('#ecg-traysub'), fx: host.querySelector('#ecg-fx'),
      rxchip: host.querySelector('#ecg-rxchip')
    };
    if (isFloatingBarEnv()) M.root.classList.add('ecg-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '21ecg|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__ECGSIM_SESSION && window.__ECGSIM_SESSION.key === sessionKey && window.__ECGSIM_SESSION.S && !window.__ECGSIM_SESSION.S.done) {
      S = window.__ECGSIM_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(21);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__ECGSIM_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    try { ['ecg_supplies.webp', 'ecg_skin_prep.webp', 'ecg_leads_map.webp', 'ecg_tracing_check.webp'].forEach(function (f) { var im = new Image(); im.src = 'assets/ecg/' + f; }); } catch (ePre) {}
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-ecgsim', '1');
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
    document.documentElement.removeAttribute('data-ecgsim');
    M = null;
    if (!keepSession) { window.__ECGSIM_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ ecgsimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__ECGSIM_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-ecgsim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('ecg-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    M.root.style.setProperty('--ecg-fw', w + 'px');
    M.root.style.setProperty('--ecg-fl', fl + 'px');
    M.root.style.setProperty('--ecg-ft', ft + 'px');
    M.root.style.setProperty('--ecg-fh', h + 'px');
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
    if (id === 'reading') return S.hygList.fin.count > 0 ? '' : 'fin';
    return '';
  }
  function hygDoneAt() {
    var id = curStep().id;
    if (id === 'check') return S.hygList.main.count > 0;
    if (id === 'reading') return S.hygList.fin.count > 0;
    return false;
  }
  function paintHud() {
    if (!M) return;
    var sc = M.refs.score;
    sc.className = 'ecg-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="ecg-delta"></em>';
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
    var rc = M.refs.rxchip || document.getElementById('ecg-rxchip');
    if (rc && S) {
      rc.innerHTML = '처방 · <i class="tp tp-tab">ECG</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
      rc.setAttribute('data-mode', 'ecg');
    }
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') {
      var okN = S.items.filter(function (x) { return x.ok; }).length;
      return '처방(' + rxSummary() + ')을 확인하고 필요 물품 ' + okN + '개를 카트에 담으세요 — 젖은 찜질팩·Foley 카테터·만료 전극 패드는 함정 −2!';
    }
    if (step === 'check') {
      var c = S.check;
      if (S.hygList.main.count < 1) return '먼저 손위생을 수행하세요 — 상단 [손소독제]를 누르고 파란 원 안을 문지르세요(6단계).';
      if (c.openQ !== 'open') return '대상자 확인 — 화면의 [성함 질문] 버블을 눌러 개방형 질문하세요(폐쇄형 질문 −2!).';
      if (!c.matched) return '입원팔찌를 처방지(점선 원)로 끌어다 성명·등록번호를 대조하세요.';
      if (!c.explained) return '대상자에게 12유도 심전도 부착의 목적·절차를 설명하세요 — 왼쪽 [목적·절차 설명 0.9초 꾹]을 누르고 있으세요.';
      if (!c.rxcheck) return '심전도 처방(12유도·25mm/s·10mm/mV)을 확인하세요 — [처방 확인] 버블을 누르세요.';
      if (!c.assess) return '흉통·호흡곤란·어지럼 등 현재 증상을 사정하세요 — [증상 사정] 버블을 누르세요.';
      if (!c.metal) return '금속 장신구·시계·휴대폰(전자기기) 착용 여부를 확인하세요 — [금속물·전자기기 확인] 버블.';
      if (!c.vscheck) return '활력징후(HR·RR·BP·SpO₂)를 확인하세요 — [활력징후 확인] 버블을 누르세요.';
      return '손위생·대상자 확인·설명·사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'position') {
      var p = S.position;
      if (!p.flatOk) return '침대 등받이 슬라이더를 내려 앙와위(0~10°)로 눕히고 팔·다리를 겹치지 않게 이완합니다(상체 세운 채 −2!).';
      if (!p.covered) return '프라이버시 시트를 대상자 하복부·다리(점선 원)로 끌어다 최소 부위만 노출하세요.';
      if (!p.kept) return '금속 장신구·시계·휴대폰을 금속물 보관함(점선 원)으로 끌어다 보관하세요.';
      if (S.pregnant && !p.tiltOk) return '임신 후기 — 좌측 기울기 슬라이더로 15~30° 좌측으로 기울여 하대정맥 압박을 줄이세요(앙와위 방치 −2!).';
      if (S.refuse && !p.evOk) return '대상자가 “옷을 다 벗어야 하나요?”라고 묻습니다 — 프라이버시를 지키며 알맞게 응대하세요.';
      return '프라이버시 보호·체위·금속물 제거 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'skin') {
      var sk = S.skin;
      if (S.allergy && !sk.evOk) return sk.ev ? '알레르기 병력 대응이 올바르지 않습니다 — 다시 확인하세요 (−2).' : '전극 접착제 알레르기 병력이 확인됩니다 — 알맞은 대응을 선택하세요.';
      if (!sk.inspect) return '피부 상태 확인 — 대상자 흉부의 [피부 상태 확인] 핫스팟을 누르세요.';
      if (!sk.alcoholOk) return '알코올 솜을 흉부로 끌어다(또는 눌러 선택) 피부를 문질러 땀·피지를 닦으세요.';
      if (!sk.dryOk) return '마른 거즈를 흉부로 끌어다(또는 눌러 선택) 문질러 완전히 건조하세요.';
      if (!sk.hairOk) return '일회용 면도기로 흉모를 정리하세요 — 면도기를 흉부로 끌어다 놓으세요.';
      return '피부 준비 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'limb') {
      var lb = S.limb;
      if (limbReady()) return '사지 유도 4개 부착 완료 — [확인 완료 →]를 누르세요.';
      var ld = LIMB_DEFS.filter(function (d) { return !lb.ok[d[0]]; })[0];
      return '트레이의 [' + ld[1] + ' 전극(' + ld[3] + ')]을(를) ' + ld[2] + '(점선 원)로 끌어다 부착하세요 — 좌우 반전 −2!';
    }
    if (step === 'chest13' || step === 'chest46') {
      var ch = S.chest, ids = step === 'chest13' ? ['v1', 'v2', 'v3'] : ['v4', 'v5', 'v6'];
      var miss = ids.filter(function (k) { return !ch.ok[k]; });
      if (!miss.length) return '흉부 유도 ' + (step === 'chest13' ? 'V1·V2·V3' : 'V4·V5·V6') + ' 부착 완료 — [확인 완료 →]를 누르세요.';
      var cd = CHEST_DEFS.filter(function (d) { return d[0] === miss[0]; })[0];
      return '트레이의 [' + cd[1] + ' 전극]을(를) ' + cd[2] + '(점선 원)로 끌어다 부착하세요 — 오부착·늑간 착오 −2!';
    }
    if (step === 'connect') {
      var cn = S.connect;
      var missN = CONNECT_ROWS.filter(function (r) { return !cn.rows[r[0]]; });
      if (missN.length) return '연결·안정 안내 ' + (6 - missN.length) + '/6 — ' + missN[0][1].replace(/^[①②③④⑤⑥]\s*/, '') + ' 버블을 누르세요.';
      if (!cn.speedOk) return cn.speed === 25 ? '기록 속도 25mm/s ✓ — 다음은 감도입니다.' : '기록 속도 슬라이더를 25mm/s로 맞추세요 (50mm/s는 판독 기준이 달라져 −2!).';
      if (!cn.gainOk) return cn.gain === 10 ? '감도 10mm/mV ✓ — [확인 완료 →]를 누르세요.' : '감도 슬라이더를 10mm/mV로 맞추세요 (5·20mm/mV −2!).';
      return '리드선 연결·안정 안내·기록 조건(25mm/s·10mm/mV) 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'measure') {
      var m = S.measure;
      if (S.dyspnea && !m.evOk) return m.ev ? '대응이 올바르지 않습니다 — 대상자 안전을 먼저 생각해 다시 확인하세요 (−2).' : '검사 중 대상자가 “숨이 차요”라며 몸을 일으키려 합니다 — 먼저 알맞게 대응하세요.';
      if (!m.recorded) return m.rerun ? '재측정 — 왼쪽 [재측정 기록] 버튼을 1.2초 꾹 눌러 다시 기록하세요.' : '대상자 안정을 확인하고 왼쪽 [기록] 버튼을 3초 꾹 눌러 10초 기록을 시행하세요.';
      if (m.clean) return '파형 깨끗함 — 이상 없음! [확인 완료 →]를 누르세요.';
      if (S.artifact === 'lead_swap') return 'I유도가 뒤집혀 있고 aVR이 양성입니다 — 사지 유도(RA·LA) 위치를 확인하세요 (−2!).';
      var notSeen = (S.noise || []).filter(function (k) { return !m.noiseSeen[k]; });
      if (notSeen.length) return '파형 품질 점검 — 나타난 잡음을 눌러 확인하세요 (' + notSeen.length + '개 남음): 기저선 흔들림·근전도·60Hz 교류 잡음.';
      return '잡음 확인 완료 — [전극·리드 점검 후 재측정] 버블을 누르세요 (그대로 판독 −2!).';
    }
    if (step === 'reading') {
      var rd = S.reading;
      if (!rd.ok) return '파형에서 리듬·이상 소견을 판독하세요 — 트레이의 리듬 라벨을 파형 화면으로 끌어다 놓으세요 (오답 −2!).';
      var rr = readRows().filter(function (r) { return !rd.rows[r[0]]; });
      if (rr.length) return rr[0][1].replace(/^[①②]\s*/, '') + ' — 버블을 눌러 확인하세요.';
      var mr = REMOVE_ROWS.filter(function (r) { return !rd.remove[r[0]]; });
      if (mr.length) return '전극 제거·정리 ' + (4 - mr.length) + '/4 — ' + mr[0][1].replace(/^[①②③④]\s*/, '') + ' 버블을 누르세요.';
      if (S.hygList.fin.count < 1) return '마무리 손위생 — 상단 [물과 비누]로 손위생(6단계)을 시행하세요 (누락 −2!).';
      return '모두 완료 — [간호 완료 →]를 누르세요.';
    }
    if (step === 'recordstep') return '간호기록지에 주호소(c.c)·측정 시각/적응증·25mm/s·10mm/mV·리듬/심박수·파형 품질·이상 소견 보고 여부·대상자 반응을 기록하세요.';
    return '';
  }

  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="ecg-cd-in"><span class="ecg-cd-ring"><i id="ecg-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="ecg-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="ecg-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('ecg-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('ecg-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }
  function instRefresh() { if (M && S && !S.complete) M.refs.instTx.textContent = curInstruction(); }

  /* ═══════════════════════════════════════════════════════════════
     단계별 무대 오버레이 · 도크(상태·홀드·슬라이더)
     ═══════════════════════════════════════════════════════════════ */
  function dockHTML(title, rows, extra) {
    var h = '<div class="ecg-card ecg-dock" id="ecg-dock"><div class="t">' + title + '</div>';
    rows.forEach(function (r) {
      if (!r) return;
      h += '<div class="dk-row' + (r[0] ? ' ok' : '') + '"><span>' + (r[0] ? '✓' : '○') + '</span>' + r[1] + '</div>';
    });
    if (extra) h += extra;
    return h + '</div>';
  }
  function rxCardHTML() {
    var p = S.patient;
    return '<div class="ecg-card ecg-rxcard" id="ecg-rxcard">' +
      '<div class="t">📋 처방 · <span class="ecg-rxtp">ECG</span></div>' +
      '<div class="rxline">' + esc(rxSummary()) + '</div>' +
      '<div class="rxsub">' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ') · ' + esc(p.room) + ' · ' + esc(p.dx) + '</div>' +
      '</div>';
  }
  function torsoMarks() {
    var step = curStep().id, h = '';
    var inLimb = (step === 'limb'), in13 = (step === 'chest13'), in46 = (step === 'chest46');
    var onMap = (inLimb || in13 || in46 || step === 'connect' || step === 'measure' || step === 'reading');
    if (!onMap) return '';
    LIMB_DEFS.forEach(function (d) {
      var k = d[0], sp = LIMB_SPOTS.filter(function (x) { return x[0] === k; })[0];
      if (S.limb.ok[k]) {
        h += '<g><circle cx="' + sp[1] + '" cy="' + sp[2] + '" r="17" fill="' + (k === 'ra' ? '#ffffff' : LIMB_COLOR[k]) + '" stroke="#17364d" stroke-width="2.5"/><text x="' + sp[1] + '" y="' + (sp[2] + 4.5) + '" text-anchor="middle" font-size="12" font-weight="900" fill="' + ((k === 'la' || k === 'rl' || k === 'll') ? '#ffffff' : '#17364d') + '">' + d[1] + '</text></g>';
      } else if (inLimb) {
        h += '<circle cx="' + sp[1] + '" cy="' + sp[2] + '" r="21" fill="rgba(47,121,191,.12)" stroke="#1f5f9e" stroke-width="2.6" stroke-dasharray="6 5"/>';
      }
    });
    CHEST_DEFS.forEach(function (d) {
      var k = d[0], sp = CHEST_SPOTS.filter(function (x) { return x[0] === k; })[0];
      var inStep = (in13 && (k === 'v1' || k === 'v2' || k === 'v3')) || (in46 && (k === 'v4' || k === 'v5' || k === 'v6'));
      if (S.chest.ok[k]) {
        h += '<g><circle cx="' + sp[1] + '" cy="' + sp[2] + '" r="16" fill="#b9773f" stroke="#5e3a1c" stroke-width="2.4"/><text x="' + sp[1] + '" y="' + (sp[2] + 4.2) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#ffffff">' + d[1] + '</text></g>';
      } else if (inStep) {
        h += '<circle cx="' + sp[1] + '" cy="' + sp[2] + '" r="19" fill="rgba(47,121,191,.12)" stroke="#1f5f9e" stroke-width="2.6" stroke-dasharray="6 5"/>';
      }
    });
    return h;
  }
  function sceneForStep() {
    var id = curStep().id;
    if (id === 'prep') return cartScene();
    if (id === 'check' || id === 'recordstep') return suppliesScene();
    if (id === 'position' || id === 'skin') return skinScene();
    if (id === 'limb' || id === 'chest13' || id === 'chest46') return leadsScene() + torsoMarks();
    if (id === 'connect') return tracingScene();
    if (id === 'measure' || id === 'reading') return ecgPaperScene();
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
      h += '<div class="ecg-card ecg-rxcard" id="ecg-rxcard">' +
        '<div class="t">📋 처방 · <span class="ecg-rxtp">ECG</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.dx) + '</div>' +
        '<div class="rxsub rxneed">12유도 심전도기·사지 유도 전극 4개·흉부 유도 전극 6개·전극 젤·알코올 솜·마른 거즈·면도기·프라이버시 시트·테이프·수건·손소독제·간호기록지 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="ecg-chip ecg-countchip">🧺 담은 물품 <b id="ecg-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[11];
        h += '<div class="ecg-slot sm" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b></div>';
      });
    } else if (id === 'check') {
      var c = S.check;
      h += dockHTML('🧼 손위생 · 대상자 확인 · 설명 &amp; 사정', [
        [S.hygList.main.count > 0, '손위생 (상단 손소독제·물과 비누)'],
        [c.openQ === 'open', '개방형 질문'],
        [c.matched, '입원팔찌 ↔ 처방지 대조'],
        [c.explained, '목적·절차 설명'],
        [c.rxcheck, '처방 확인 (12유도 ECG·25mm/s·10mm/mV)'],
        [c.assess, '흉통·호흡곤란·어지럼 사정'],
        [c.metal, '금속 장신구·시계·휴대폰 확인'],
        [c.vscheck, '활력징후 확인 (HR·RR·BP·SpO₂)']
      ], c.explained ? '' : holdBtn('checkExplain', '목적·절차 설명 (0.9초 꾹)', '누르고 있기'));
      if (c.openQ !== 'open') h += dhot('ecg-cq', 'open', ZS.check.open[0], ZS.check.open[1], bubInner('💬', '성함 질문', '“성함이 어떻게 되세요?”'), 'ecg-bub', '개방형 질문');
      h += dhot('ecg-cq', 'closed', ZS.check.closed[0], ZS.check.closed[1], bubInner('🚫', '폐쇄형 질문', '“OO님 맞으시죠?” −2'), 'ecg-bub ecg-bub-bad' + (c.trapClosed ? ' bad' : ''), '폐쇄형 질문 함정');
      if (!c.matched) h += ditem('band', ZS.check.band[0], ZS.check.band[1], 'band', '입원팔찌');
      h += dzone('ecg-zone', 'rx', ZS.check.rx[0], ZS.check.rx[1], 48, '처방지<br>성명·등록번호 대조', c.matched ? 'done' : '');
      if (c.openQ === 'open' && c.matched && c.explained) {
        var seq = [
          ['rx', 'rxcheck', '📋', '처방 확인', '12유도 ECG · 25mm/s · 10mm/mV'],
          ['assess', 'assess', '🩺', '증상 사정', '흉통·호흡곤란·어지럼'],
          ['metal', 'metal', '🔔', '금속물·전자기기 확인', '장신구·시계·휴대폰'],
          ['vs', 'vscheck', '❤️', '활력징후 확인', 'HR·RR·BP·SpO₂']
        ];
        var nx = seq.filter(function (x) { return !c[x[1]]; })[0];
        if (nx) h += dhot('ecg-check-act', nx[0], ZS.check.act[0], ZS.check.act[1], bubInner(nx[2], nx[3], nx[4]), 'ecg-bub', nx[3]);
      }
    } else if (id === 'position') {
      var p = S.position;
      var prows = [
        [p.flatOk, '침대 등받이 내려 앙와위(0~10°)로 이완'],
        [p.covered, '프라이버시 시트로 하복부·다리 가림'],
        [p.kept, '금속 장신구·시계·휴대폰 보관']
      ];
      if (S.pregnant) prows.push([p.tiltOk, '임신 후기 — 좌측 기울기 15~30°']);
      if (S.refuse) prows.push([p.evOk, '불안·거부 반응 — 시트로 가리고 필요한 부위만 노출해 설명']);
      h += dockHTML('🛏 프라이버시 보호 · 체위 · 금속물 제거', prows,
        sliderHTML('bedAngle', '침대 등받이 상체 거상', 0, 60, 5, p.angle, '°', p.flatOk, '앙와위 0~10° — 상체 세운 채 −2!') +
        (S.pregnant ? sliderHTML('tilt', '좌측 기울기 (임신 후기)', 0, 30, 5, p.tilt, '°', p.tiltOk, '15~30° 좌측 측위') : ''));
      if (!p.covered) h += dzone('ecg-zone', 'cover', ZS.position.cover[0], ZS.position.cover[1], 56, '프라이버시 시트<br>덮기', '');
      if (!p.covered) h += ditem('sheet', ZS.position.sheet[0], ZS.position.sheet[1], 'sheet', '프라이버시 시트');
      if (!p.kept) {
        h += dzone('ecg-zone', 'keep', ZS.position.keep[0], ZS.position.keep[1], 42, '금속물<br>보관함', '');
        h += ditem('metal', ZS.position.metal[0], ZS.position.metal[1], 'metal', '금속물·시계·휴대폰');
      }
      if (!S.refuse) h += dhot('ecg-pos-trap', null, ZS.position.trap[0], ZS.position.trap[1], bubInner('🚫', '상체 세운 채로 진행', '45° 그대로 −2'), 'ecg-bub ecg-bub-bad' + (p.trap ? ' bad' : ''), '상체 세운 채로 진행 함정');
      if (S.refuse && !p.evOk) {
        h += dhot('ecg-refuse', 'sheet', 560, 84, bubInner('🛏', '시트 가리고 부분만 노출·설명', '프라이버시 보장'), 'ecg-bub', '시트로 가리고 필요한 부위만 노출');
        h += dhot('ecg-refuse', 'strip', 850, 84, bubInner('🚫', '옷을 다 벗으라고 강요', '−2'), 'ecg-bub ecg-bub-bad', '옷을 다 벗으라고 강요 함정');
        h += dhot('ecg-refuse', 'cancel', 560, 260, bubInner('🚫', '검사를 취소한다', '−2'), 'ecg-bub ecg-bub-bad', '검사 취소 함정');
        h += dhot('ecg-refuse', 'over', 850, 380, bubInner('🚫', '옷 위에 전극을 붙인다', '−2'), 'ecg-bub ecg-bub-bad', '옷 위 전극 함정');
      }
    } else if (id === 'skin') {
      var sk = S.skin;
      h += dockHTML('🧴 피부 준비 (세정 → 완전 건조 → 흉모 정리)', [
        [sk.inspect, '피부 상태 확인 (땀·피지·상처·발진)'],
        [sk.alcoholOk, '알코올 솜으로 세정 ' + Math.round(clamp(sk.alProg / 60, 0, 1) * 100) + '%'],
        [sk.dryOk, '마른 거즈로 완전 건조 ' + Math.round(clamp(sk.dryProg / 45, 0, 1) * 100) + '%'],
        [sk.hairOk, '흉모 정리 (일회용 면도기)']
      ]);
      var alBlk = (S.allergy && !sk.evOk);
      if (alBlk) {
        h += dhot('ecg-skin-ev', 'alt', 560, 84, bubInner('✅', '저자극 전극·담당 보고', '병력 확인'), 'ecg-bub', '알레르기 — 저자극 전극 사용');
        h += dhot('ecg-skin-ev', 'same', 860, 84, bubInner('🚫', '같은 부위 그대로 부착', '−2'), 'ecg-bub ecg-bub-bad', '알레르기 — 같은 부위 부착 함정');
        h += dhot('ecg-skin-ev', 'rub', 560, 225, bubInner('🚫', '알코올로 세게 문지름', '−2'), 'ecg-bub ecg-bub-bad', '알레르기 — 세게 문지름 함정');
        h += dhot('ecg-skin-ev', 'ignore', 860, 225, bubInner('🚫', '병력 무시하고 진행', '−2'), 'ecg-bub ecg-bub-bad', '알레르기 — 병력 무시 함정');
      } else if (!sk.inspect) {
        h += spot('ecg-skin-inspect', null, ZS.skin.inspect[0], ZS.skin.inspect[1], '피부 상태 확인', '눌러서 확인', '', '피부 상태 확인');
      } else if (!sk.alcoholOk) {
        var alTxt = S.armed === 'alcohol' ? '알코올 솜 문지름 ' + Math.round(clamp(sk.alProg / 60, 0, 1) * 100) + '%' : '알코올 솜을 끌어다 대세요';
        h += dscrub(ZS.skin.zone[0], ZS.skin.zone[1], ZS.skin.zone[2], ZS.skin.zone[3], 'chest', '<b>흉부 피부</b><br>' + alTxt, '');
        h += ditem('alcohol', ZS.skin.alcohol[0], ZS.skin.alcohol[1], 'alcohol', '알코올 솜', S.armed === 'alcohol' ? 'armed' : '');
      } else if (!sk.dryOk) {
        var dryTxt = S.armed === 'gauze' ? '거즈로 건조 ' + Math.round(clamp(sk.dryProg / 45, 0, 1) * 100) + '%' : '마른 거즈를 끌어다 대세요';
        h += dscrub(ZS.skin.zone[0], ZS.skin.zone[1], ZS.skin.zone[2], ZS.skin.zone[3], 'chest', '<b>흉부 피부</b><br>' + dryTxt, 'dry');
        h += ditem('gauze', ZS.skin.gauze[0], ZS.skin.gauze[1], 'gauze', '마른 거즈', S.armed === 'gauze' ? 'armed' : '');
      } else if (!sk.hairOk) {
        h += dzone('ecg-zone', 'hair', ZS.skin.zone[0], ZS.skin.zone[1], 58, '흉모 정리<br>면도기', '');
        h += ditem('razor', ZS.skin.razor[0], ZS.skin.razor[1], 'razor', '일회용 면도기', S.armed === 'razor' ? 'armed' : '');
      }
      if (!alBlk && !S.allergy) {
        h += dhot('ecg-skin-wet', null, ZS.skin.wet[0], ZS.skin.wet[1], bubInner('🚫', '건조 전 젖은 피부에 부착', '−2'), 'ecg-bub ecg-bub-bad' + (sk.wetTrap ? ' bad' : ''), '젖은 채 부착 함정');
        h += dhot('ecg-skin-oil', null, ZS.skin.oil[0], ZS.skin.oil[1], bubInner('🚫', '유분·로션 방치', '−2'), 'ecg-bub ecg-bub-bad' + (sk.oilTrap ? ' bad' : ''), '유분 방치 함정');
      }
    } else if (id === 'limb') {
      var lb = S.limb;
      var lcnt = (lb.ok.ra ? 1 : 0) + (lb.ok.la ? 1 : 0) + (lb.ok.rl ? 1 : 0) + (lb.ok.ll ? 1 : 0);
      h += dockHTML('🩹 사지 유도 부착 — RA · LA · RL · LL', [
        [lb.ok.ra, 'RA(흰색) — 우측 쇄골 아래'],
        [lb.ok.la, 'LA(검정) — 좌측 쇄골 아래'],
        [lb.ok.rl, 'RL(초록) — 우측 하복부'],
        [lb.ok.ll, 'LL(빨강) — 좌측 하복부']
      ]);
      h += '<div class="ecg-chip ecg-bpchip" style="left:auto;right:2%;top:2%;">사지 유도 ' + lcnt + '/4</div>';
    } else if (id === 'chest13' || id === 'chest46') {
      var ch = S.chest;
      var ids3 = id === 'chest13' ? ['v1', 'v2', 'v3'] : ['v4', 'v5', 'v6'];
      var crow = ids3.map(function (k) {
        var d = CHEST_DEFS.filter(function (x) { return x[0] === k; })[0];
        return [ch.ok[k], d[1] + ' — ' + d[2]];
      });
      h += dockHTML(id === 'chest13' ? '🩹 흉부 유도 V1 · V2 · V3 부착' : '🩹 흉부 유도 V4 · V5 · V6 부착', crow);
      var ccn = ids3.filter(function (k) { return ch.ok[k]; }).length;
      h += '<div class="ecg-chip ecg-bpchip" style="left:auto;right:2%;top:2%;">' + (id === 'chest13' ? 'V1~V3 ' : 'V4~V6 ') + ccn + '/3</div>';
    } else if (id === 'connect') {
      var cn = S.connect;
      h += dockHTML('🔌 리드선 연결 · 안정 안내 · 기록 조건', [
        [cn.rows.power, '① 전원 ON · 정상 작동 확인'],
        [cn.rows.info, '② 대상자 정보 입력 (이름·등록번호)'],
        [cn.rows.limbwire, '③ 사지 리드선 연결 (RA 흰·LA 검·RL 초·LL 빨)'],
        [cn.rows.chestwire, '④ 흉부 리드선 V1~V6 연결 (갈색)'],
        [cn.rows.still1, '⑤ “움직이거나 말하지 마세요” 안내'],
        [cn.rows.still2, '⑥ 편안히 천천히 호흡하도록 안내']
      ], sliderHTML('speed', '기록 속도', 10, 50, 5, cn.speed, ' mm/s', cn.speedOk, '표준 25mm/s — 50mm/s −2!') +
         sliderHTML('gain', '감도', 5, 20, 5, cn.gain, ' mm/mV', cn.gainOk, '표준 10mm/mV — 5·20mm/mV −2!'));
      var cseq = [
        ['power', 'power', '⚡', '전원 켜기 · 정상 작동 확인', '심전도기 본체'],
        ['info', 'info', '🪪', '대상자 정보 입력', '이름·등록번호·성별·나이'],
        ['limbwire', 'limbwire', '🔌', '사지 리드선 연결', 'RA 흰 · LA 검 · RL 초 · LL 빨'],
        ['chestwire', 'chestwire', '🟤', '흉부 리드선 V1~V6 연결', '갈색 리드'],
        ['still1', 'still1', '🤫', '“움직이거나 말하지 마세요” 안내', '움직임·말 → 근전도 잡음'],
        ['still2', 'still2', '🌬', '편안히 천천히 호흡하도록 안내', '호흡으로 인한 기저선 동요 예방']
      ];
      var cnx = cseq.filter(function (x) { return !cn.rows[x[1]]; })[0];
      if (cnx) h += dhot('ecg-connect-act', cnx[0], ZS.connect.act[0], ZS.connect.act[1], bubInner(cnx[2], cnx[3], cnx[4]), 'ecg-bub', cnx[3]);
      h += dhot('ecg-speed-trap', null, ZS.connect.speedTrap[0], ZS.connect.speedTrap[1], bubInner('🚫', '50mm/s로 기록', '−2'), 'ecg-bub ecg-bub-bad' + (cn.trapSpeed ? ' bad' : ''), '기록 속도 50mm/s 함정');
      h += dhot('ecg-gain-trap', null, ZS.connect.gainTrap[0], ZS.connect.gainTrap[1], bubInner('🚫', '20mm/mV로 확대', '−2'), 'ecg-bub ecg-bub-bad' + (cn.trapGain ? ' bad' : ''), '감도 20mm/mV 함정');
    } else if (id === 'measure') {
      var m = S.measure;
      if (S.dyspnea && !m.evOk) {
        h += dockHTML('📈 심전도 측정 · 돌발 상황 — 호흡곤란', [[false, '검사 중 호흡곤란 — 대상자 안전이 우선입니다']]);
        h += dhot('ecg-dys', 'stop_fowler', ZS.measure.dys[0], ZS.measure.dys[1], bubInner('🛏', '검사 멈춤·반좌위 안정·산소화 확인', '대상자 안전 우선'), 'ecg-bub', '검사 중단·반좌위 안정·산소화 확인');
        h += dhot('ecg-dys', 'force', ZS.measure.force[0], ZS.measure.force[1], bubInner('🚫', '억지로 눕혀 검사 계속', '−2'), 'ecg-bub ecg-bub-bad', '억지로 눕혀 계속 함정');
        h += dhot('ecg-dys', 'o2', ZS.measure.o2[0], ZS.measure.o2[1], bubInner('🚫', '고유량 산소를 준다', '−2 · COPD 88~92%'), 'ecg-bub ecg-bub-bad', '고유량 산소 함정');
      } else {
        var noiseN = (S.noise || []).length;
        var seenN = (S.noise || []).filter(function (k) { return m.noiseSeen[k]; }).length;
        var mrows = [
          [m.recorded, '10초 기록' + (m.recorded ? ' (' + esc(S.times.measured || '') + ')' : '')],
          [m.clean, '파형 품질 점검 — 깨끗한 파형 확보']
        ];
        if (S.artifact === 'lead_swap' && m.recorded && !m.clean) mrows.push([false, '사지 유도 좌우 바뀜(RA·LA) 확인·재기록']);
        else if (m.recorded && noiseN && !m.clean) mrows.push([seenN === noiseN, '잡음 확인 ' + seenN + '/' + noiseN]);
        var needHold = !m.recorded;
        h += dockHTML('📈 심전도 측정 · 파형 품질 점검', mrows,
          needHold ? holdBtn('recHold', m.rerun ? '재측정 기록 (1.2초 꾹)' : '기록 — 3초 꾹 (10초 기록)', m.rerun ? '누르고 있기' : '누르고 있으면 파형이 그려집니다', 'ecg-rec-hold') : '');
        h += '<div class="ecg-chip ecg-bpchip" style="left:auto;right:2%;top:2%;">HR ' + (S.hr ? S.hr + '회/분' : '측정 불가') + ' · 25mm/s · 10mm/mV</div>';
        if (m.recorded && !m.clean) {
          if (S.artifact === 'lead_swap') {
            h += dhot('ecg-swap', 'fix', 560, 118, bubInner('🔁', 'RA·LA 재부착·재기록', '전극 위치 확인'), 'ecg-bub', 'RA·LA 재부착·재기록');
            h += dhot('ecg-swap', 'read', 860, 118, bubInner('🚫', '그대로 판독 의뢰', '−2'), 'ecg-bub ecg-bub-bad', '그대로 판독 의뢰 함정');
            h += dhot('ecg-swap', 'avr', 560, 250, bubInner('🚫', 'aVR 양성은 정상이라 넘어감', '−2'), 'ecg-bub ecg-bub-bad', 'aVR 양성 정상 함정');
            h += dhot('ecg-swap', 'blame', 560, 430, bubInner('🚫', '환자에게 팔 움직였다고 탓', '−2'), 'ecg-bub ecg-bub-bad', '환자 탓 함정');
          } else if (noiseN) {
            (S.noise || []).forEach(function (k) {
              if (m.noiseSeen[k]) return;
              var nd = NOISE_DEFS.filter(function (x) { return x[0] === k; })[0];
              var pp = ZS.measure.noise[k];
              h += dhot('ecg-noise-chip', k, pp[0], pp[1], bubInner('🔍', nd[1], '눌러서 확인'), 'ecg-bub', nd[1]);
            });
            if (seenN === noiseN) {
              h += dhot('ecg-measure-fix', null, ZS.measure.fix[0], ZS.measure.fix[1], bubInner('🔧', '전극·리드 점검 후 재측정', '깨끗한 파형 확보'), 'ecg-bub', '전극·리드 점검 후 재측정');
              h += dhot('ecg-measure-pass', null, ZS.measure.pass[0], ZS.measure.pass[1], bubInner('🚫', '잡음이 있어도 그대로 판독', '−2'), 'ecg-bub ecg-bub-bad', '잡음 그대로 판독 함정');
            }
          }
        }
      }
    } else if (id === 'reading') {
      var rd = S.reading;
      var rrows = [[rd.ok, '리듬 판독' + (rd.ok ? ' — ' + esc(RHYTHM_LABEL[S.rhythm]) : '')]];
      readRows().forEach(function (r) { rrows.push([rd.rows[r[0]], r[1].replace(/^[①②]\s*/, '').split(' — ')[0].split('(')[0]]); });
      rrows.push([rd.remove.remove, '전극 제거'], [rd.remove.wipe, '전극 젤·피부 닦기'], [rd.remove.clothe, '옷 정돈·편안한 자세'], [rd.remove.tidy, '물품 정리·폐기물 분리'], [S.hygList.fin.count > 0, '마무리 손위생 (상단 물과 비누)']);
      h += dockHTML('🫀 리듬·이상 소견 확인 · 전극 제거 · 마무리 손위생', rrows);
      h += '<div class="ecg-chip ecg-bpchip" style="left:auto;right:2%;top:2%;">HR ' + (S.hr ? S.hr + '회/분' : '측정 불가') + ' · ' + esc(RHYTHM_LABEL[S.rhythm].split('(')[0]) + '</div>';
      if (!rd.ok) {
        h += dzone('ecg-zone', 'paper', ZS.reading.paper[0], ZS.reading.paper[1], 70, '리듬 라벨<br>판독', '');
      } else {
        var missRead = readRows().filter(function (r) { return !rd.rows[r[0]]; })[0];
        var missRem = REMOVE_ROWS.filter(function (r) { return !rd.remove[r[0]]; })[0];
        var shortRead = S.rhythm === 'vf'
          ? { assess: '의식·호흡·맥박 확인·가슴압박 준비', report: 'AED·의료진(코드블루) 호출 보고' }
          : { assess: '흉통·호흡곤란·의식 즉시 사정', report: '파형·측정 시각 즉시 보고', normal: '특이 소견 없음 — 기록·설명' };
        var shortRem = { remove: '전극 제거', wipe: '전극 젤·피부 닦기', clothe: '옷 정돈·편안한 자세', tidy: '물품 정리·폐기물 분리' };
        if (missRead) {
          h += dhot('ecg-read-act', missRead[0], ZS.reading.act[0], ZS.reading.act[1], bubInner('🩺', shortRead[missRead[0]] || missRead[0], '눌러서 확인'), 'ecg-bub', missRead[1]);
        } else if (missRem) {
          h += dhot('ecg-remove-act', missRem[0], ZS.reading.rem[0], ZS.reading.rem[1], bubInner('🧤', shortRem[missRem[0]] || missRem[0], '눌러서 진행'), 'ecg-bub', missRem[1]);
        }
      }
    } else if (id === 'recordstep') {
      h += dockHTML('🗒 간호기록지 작성', [[false, '기록지 열어 작성하기']]);
      h += '<div class="ecg-chip ecg-bpchip" style="left:auto;right:2%;top:2%;">' + esc(RHYTHM_LABEL[S.rhythm].split('(')[0]) + ' · HR ' + (S.hr ? S.hr + '회/분' : '측정 불가') + ' · 25mm/s · 10mm/mV</div>';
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="ecg-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else if (id === 'limb') {
      M.refs.tray.classList.remove('hidden');
      M.refs.trayTitle.textContent = '사지 유도 전극'; M.refs.traySub.textContent = '토르소의 점선 원으로 끌어다 부착';
      LIMB_DEFS.forEach(function (d) {
        var on = !!S.limb.ok[d[0]], armed = S.armed === ('ec:' + d[0]);
        list.insertAdjacentHTML('beforeend', '<button type="button" class="ecg-tray-item' + (on ? ' sel' : (armed ? ' armed' : '')) + '" data-tool="elec" data-k="' + d[0] + '"><span class="tic">' + ic('limbclip') + '</span><b>' + esc(d[1] + ' 전극(' + d[3] + ')') + '</b><small>' + (on ? '부착 ✓' : d[2]) + '</small></button>');
      });
    } else if (id === 'chest13' || id === 'chest46') {
      M.refs.tray.classList.remove('hidden');
      M.refs.trayTitle.textContent = id === 'chest13' ? '흉부 유도 V1~V3' : '흉부 유도 V4~V6';
      M.refs.traySub.textContent = '토르소의 점선 원으로 끌어다 부착';
      CHEST_DEFS.forEach(function (d) {
        var inStep = id === 'chest13' ? (d[0] === 'v1' || d[0] === 'v2' || d[0] === 'v3') : (d[0] === 'v4' || d[0] === 'v5' || d[0] === 'v6');
        if (!inStep) return;
        var on = !!S.chest.ok[d[0]], armed = S.armed === ('ec:' + d[0]);
        list.insertAdjacentHTML('beforeend', '<button type="button" class="ecg-tray-item' + (on ? ' sel' : (armed ? ' armed' : '')) + '" data-tool="elec" data-k="' + d[0] + '"><span class="tic">' + ic('chestpad') + '</span><b>' + esc(d[1] + ' 전극') + '</b><small>' + (on ? '부착 ✓' : d[2]) + '</small></button>');
      });
    } else if (id === 'reading') {
      M.refs.tray.classList.remove('hidden');
      M.refs.trayTitle.textContent = '리듬 라벨'; M.refs.traySub.textContent = '파형 화면으로 끌어다 판독하세요';
      RHYTHM_OPTS.forEach(function (o) {
        var on = S.reading.ok && S.reading.pick === o[0];
        list.insertAdjacentHTML('beforeend', '<button type="button" class="ecg-tray-item' + (on ? ' sel' : '') + '" data-tool="rhythm" data-k="' + o[0] + '"><span class="tic">' + ic('ecgd') + '</span><b>' + esc(o[1]) + '</b><small>' + (on ? '판독 ✓' : '') + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function checkReady() { var c = S.check; return S.hygList.main.count > 0 && c.openQ === 'open' && c.matched && c.explained && c.rxcheck && c.assess && c.metal && c.vscheck; }
  function positionReady() { var p = S.position; return p.flatOk && p.covered && p.kept && (!S.pregnant || p.tiltOk) && (!S.refuse || p.evOk); }
  function skinReady() { var sk = S.skin; return sk.inspect && sk.alcoholOk && sk.dryOk && sk.hairOk && (!S.allergy || sk.evOk); }
  function limbReady() { return S.limb.ok.ra && S.limb.ok.la && S.limb.ok.rl && S.limb.ok.ll; }
  function chest13Ready() { return S.chest.ok.v1 && S.chest.ok.v2 && S.chest.ok.v3; }
  function chest46Ready() { return S.chest.ok.v4 && S.chest.ok.v5 && S.chest.ok.v6; }
  function connectReady() { var cn = S.connect; return cn.rows.power && cn.rows.info && cn.rows.limbwire && cn.rows.chestwire && cn.rows.still1 && cn.rows.still2 && cn.speedOk && cn.gainOk; }
  function measureReady() {
    var m = S.measure;
    if (!m.started || !m.recorded || !m.clean) return false;
    if (S.dyspnea && !m.evOk) return false;
    return true;
  }
  function readingReady() {
    var rd = S.reading;
    if (!rd.ok) return false;
    if (!readRows().every(function (r) { return rd.rows[r[0]]; })) return false;
    if (!REMOVE_ROWS.every(function (r) { return rd.remove[r[0]]; })) return false;
    return S.hygList.fin.count > 0;
  }
  function paintCta() {
    if (!M) return;
    var id = curStep().id, h = '';
    if (S.complete) {
      h = '<button type="button" class="ecg-cta sub" data-act="ecg-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') h = '<button type="button" class="ecg-cta" data-act="ecg-prep-done">준비 완료 →</button>';
    else if (id === 'check') h = '<button type="button" class="ecg-cta" data-act="ecg-check-done">확인 완료 →</button>';
    else if (id === 'position') h = '<button type="button" class="ecg-cta" data-act="ecg-pos-done">확인 완료 →</button>';
    else if (id === 'skin') h = '<button type="button" class="ecg-cta" data-act="ecg-skin-done">확인 완료 →</button>';
    else if (id === 'limb') h = '<button type="button" class="ecg-cta" data-act="ecg-limb-done">확인 완료 →</button>';
    else if (id === 'chest13' || id === 'chest46') h = '<button type="button" class="ecg-cta" data-act="ecg-chest-done">확인 완료 →</button>';
    else if (id === 'connect') h = '<button type="button" class="ecg-cta" data-act="ecg-connect-done">확인 완료 →</button>';
    else if (id === 'measure') h = '<button type="button" class="ecg-cta" data-act="ecg-measure-done">확인 완료 →</button>';
    else if (id === 'reading') h = '<button type="button" class="ecg-cta" data-act="ecg-reading-done">간호 완료 →</button>';
    else if (id === 'recordstep') h = '<button type="button" class="ecg-cta" data-act="ecg-open-record">간호기록지 작성 →</button>';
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
    if (id === 'skin') S.skin = newSkin();
    if (id === 'limb') S.limb = newLimb();
    if (id === 'chest13' || id === 'chest46') { if (!S.chest) S.chest = newChest(); }
    if (id === 'connect') S.connect = newConnect();
    if (id === 'measure') S.measure = newMeasure();
    if (id === 'reading') S.reading = newReading();
    if (id === 'recordstep') S.record = newRecord();
    S.lastStepAt = Date.now();
    try { if (M && M.refs && M.refs.toasts) M.refs.toasts.innerHTML = ''; } catch (eT) {}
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(21, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(),
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(21, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__ECGSIM_SESSION = { key: (window.__ECGSIM_SESSION && window.__ECGSIM_SESSION.key) || '21ecg|practice', S: S };
    try { M.refs.toasts.innerHTML = ''; } catch (eT) {}
    ghostHide();
    S.emrOpen = false; S._hygKey = null; S.drag = null; S.armed = null; S.hold = null;
    M.guardArmed = true; S._guardArmed = true; pushHistoryGuard();
    paintAll();
  }

  /* ═══════════════════════════════════════════════════════════════
     직접 조작 — 드롭 · 구역 탭 · 문지름 · 홀드 · 슬라이더
     ═══════════════════════════════════════════════════════════════ */
  function near(x, y, px, py, r) { return Math.hypot(x - px, y - py) <= r; }
  function scrubLabel(key, html) {
    var el = document.querySelector('.ecg-scrubzone[data-scrub="' + key + '"] .ecg-scrub-lb');
    if (el) el.innerHTML = html;
  }
  /* ── 2/11 check ── */
  function applyCheckRx() {
    var c = S.check;
    if (c.matched) return;
    c.matched = true; S.armed = null; fx('drop');
    toast('입원팔찌 ↔ 처방지 성명·등록번호 대조 일치 ✓', 'ok');
    paintOverlay(); paintTray(); paintCta(); instRefresh();
  }
  function applyCheckAct(k) {
    var c = S.check;
    if (k === 'rx') { if (c.rxcheck) return; c.rxcheck = true; fx('tap'); toast('심전도 처방 확인 ✓ — ' + rxSummary(), 'ok'); }
    else if (k === 'assess') { if (c.assess) return; c.assess = true; fx('tap'); toast('증상 사정 ✓ — 흉통·호흡곤란·어지럼·식은땀 확인', 'ok'); }
    else if (k === 'metal') { if (c.metal) return; c.metal = true; fx('tap'); toast('금속 장신구·시계·휴대폰(전자기기) 확인 ✓ — 착용 시 제거 안내', 'ok'); }
    else if (k === 'vs') { if (c.vscheck) return; c.vscheck = true; fx('tap'); toast('활력징후 확인 ✓ — HR 96 · RR 20 · BP 138/82 · SpO₂ 96%', 'ok'); }
    paintOverlay(); paintCta(); instRefresh();
  }
  /* ── 3/11 position ── */
  function applyCover() {
    var p = S.position; if (p.covered) return;
    p.covered = true; S.armed = null; fx('drop');
    toast('프라이버시 시트로 하복부·다리를 가림 ✓ — 필요한 부위만 노출', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyKeep() {
    var p = S.position; if (p.kept) return;
    p.kept = true; S.armed = null; fx('drop');
    toast('금속 장신구·시계·휴대폰 보관함 보관 ✓ — 전극 부착 전 제거', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyRefuse(k) {
    var p = S.position; if (S.refuse && p.evOk) return;
    p.ev = k;
    if (k === 'sheet') { p.evOk = true; fx('tap'); toast('시트로 가리고 필요한 부위만 노출·설명 ✓ — 프라이버시 보장', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'strip') addErr('refuse-strip', '옷을 다 벗으라고 강요 — 불필요한 노출은 수치심·거부로 이어집니다. 시트로 가리고 필요한 부위만 노출해 설명합니다 (−2)', 'refuse-strip', 2);
    else if (k === 'cancel') addErr('refuse-cancel', '검사 취소 — 대안을 먼저 설명하고 프라이버시를 보장해야 합니다 (−2)', 'refuse-cancel', 2);
    else addErr('refuse-over', '옷 위에 전극 부착 — 파형이 제대로 기록되지 않습니다. 필요한 부위만 노출해 피부에 부착합니다 (−2)', 'refuse-over', 2);
    paintOverlay(); instRefresh();
  }
  /* ── 4/11 skin ── */
  function applySkinInspect() {
    var sk = S.skin; if (sk.inspect) return;
    sk.inspect = true; fx('tap');
    toast('피부 상태 확인 ✓ — 땀·피지·유분·상처·발진 확인', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applySkinHair() {
    var sk = S.skin; if (!sk.dryOk || sk.hairOk) return;
    sk.hairOk = true; S.armed = null; fx('drop');
    toast('흉모 정리 ✓ — 일회용 면도기로 전극 부착 부위의 흉모를 정리', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applySkinEv(k) {
    var sk = S.skin; if (S.allergy && sk.evOk) return;
    sk.ev = k;
    if (k === 'alt') { sk.evOk = true; fx('tap'); toast('알레르기 병력 확인·담당 보고·저자극(대체) 전극 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'same') addErr('skin-allergy-same', '알레르기 병력 부위에 그대로 전극 부착 — 접착제 알레르기 반응이 재발합니다. 저자극·대체 전극을 사용하고 담당에게 알립니다 (−2)', 'skin-allergy-same', 2);
    else if (k === 'rub') addErr('skin-allergy-rub', '알코올로 세게 문지름 — 피부 자극·손상으로 알레르기 부위가 악화됩니다. 피부가 손상되지 않은 부위에 저자극 전극을 사용합니다 (−2)', 'skin-allergy-rub', 2);
    else addErr('skin-allergy-ignore', '알레르기 병력 무시 — 접착제 알레르기 시 자극·수포가 생길 수 있어 병력 확인·보고와 대체 전극이 필요합니다 (−2)', 'skin-allergy-ignore', 2);
    paintOverlay(); instRefresh();
  }
  /* ── 5/11 사지 유도 ── */
  function placeLimb(lead, target) {
    var lb = S.limb;
    if (lb.ok[lead]) { toast(lead.toUpperCase() + ' 전극은 이미 부착했어요', 'info'); return; }
    var d = LIMB_DEFS.filter(function (x) { return x[0] === lead; })[0];
    if (target === lead) {
      lb.ok[lead] = true; lb.placed[lead] = lead; S.armed = null; fx('drop');
      toast(d[1] + ' 전극 부착 ✓ — ' + d[2] + '(' + d[3] + ')', 'ok');
      paintTray(); paintScene(); paintOverlay(); paintCta(); instRefresh(); return;
    }
    var msg;
    if ((lead === 'ra' && target === 'la') || (lead === 'la' && target === 'ra')) msg = 'RA·LA 좌우 반전 — 좌우를 바꾸면 심전도 축이 뒤집혀 허혈·축 이동을 잘못 판독합니다. RA는 우측 쇄골 아래(흰색), LA는 좌측 쇄골 아래(검정색)입니다 (−2)';
    else if ((lead === 'rl' && target === 'll') || (lead === 'll' && target === 'rl')) msg = 'RL·LL 좌우 반전 — RL은 우측 하복부(초록색), LL은 좌측 하복부(빨간색)입니다 (−2)';
    else if (target === 'neck') msg = d[1] + ' 위치 오류(흉골 상부·목 아래) — ' + d[1] + '는 ' + d[2] + '(' + d[3] + ')에 부착해야 합니다 (−2)';
    else if (target === 'sternum') msg = d[1] + ' 위치 오류(흉골 중앙) — ' + d[1] + '는 ' + d[2] + '(' + d[3] + ')에 부착해야 합니다 (−2)';
    else msg = d[1] + ' 위치 오류 — ' + d[1] + '는 ' + d[2] + '(' + d[3] + ')에 부착해야 합니다 (−2)';
    addErr('limb-wrong', msg, 'limb-wrong-' + lead + '-' + target, 2);
    paintOverlay(); instRefresh();
  }
  /* ── 6·7/11 흉부 유도 ── */
  function placeChest(lead, target) {
    var ch = S.chest;
    if (ch.ok[lead]) { toast(lead.toUpperCase() + ' 전극은 이미 부착했어요', 'info'); return; }
    var cd = CHEST_DEFS.filter(function (x) { return x[0] === lead; })[0];
    if (target === lead) {
      ch.ok[lead] = true; ch.placed[lead] = lead; S.armed = null; fx('drop');
      toast(cd[1] + ' 전극 부착 ✓ — ' + cd[2], 'ok');
      paintTray(); paintScene(); paintOverlay(); paintCta(); instRefresh(); return;
    }
    var sp = CHEST_SPOTS.concat(CHEST_TRAPS).filter(function (x) { return x[0] === target; })[0];
    var tname = sp ? sp[3] : target;
    var cmsg;
    if (target === 'i2r' || target === 'i2l' || target === 'i3l') cmsg = cd[1] + ' 위치 오류(' + tname + ') — 늑간을 잘못 세면 V1·V2가 위로 올라갑니다. 4번째 늑간은 흉골각(Crista sterni)에서 아래로 찾습니다: ' + cd[2] + '에 부착해야 합니다 (−2)';
    else cmsg = cd[1] + ' 위치 오류(' + tname + ') — ' + cd[2] + '에 부착해야 합니다 (−2)';
    addErr('chest-wrong', cmsg, 'chest-wrong-' + lead + '-' + target, 2);
    paintOverlay(); instRefresh();
  }
  /* ── 8/11 connect ── */
  function applyConnectAct(k) {
    var cn = S.connect; if (cn.rows[k]) return;
    cn.rows[k] = true; fx('tap');
    var msgs = {
      power: '심전도기 전원 ON · 정상 작동 확인 ✓',
      info: '대상자 정보(이름·이름·등록번호·성별·나이) 입력 ✓',
      limbwire: '사지 리드선 연결 ✓ — RA 흰색 · LA 검정색 · RL 초록색 · LL 빨간색',
      chestwire: '흉부 리드선 연결 ✓ — V1~V6 갈색 리드',
      still1: '“움직이거나 말하지 마세요” 안내 ✓',
      still2: '편안히 천천히 호흡하도록 안내 ✓'
    };
    toast(msgs[k] || (k + ' ✓'), 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  /* ── 9/11 measure ── */
  function applyDys(k) {
    var m = S.measure; if (S.dyspnea && m.evOk) return;
    m.ev = k;
    if (k === 'stop_fowler') { m.evOk = true; fx('tap'); toast('검사 중단·반좌위 안정·산소화 확인 ✓ — 대상자 안전 우선', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'force') addErr('dys-force', '호흡곤란 대상자를 억지로 눕혀 검사 계속 — 호흡곤란을 악화시킵니다. 검사를 잠시 멈추고 반좌위로 안정시킨 뒤 산소화·호흡 상태를 확인합니다 (−2)', 'dys-force', 2);
    else addErr('dys-o2', '고유량 산소 — COPD 대상자는 저유량 산소로 SpO₂ 88~92%를 목표로 합니다. 먼저 반좌위 안정·상태 확인 후 처방에 따라 산소를 적용합니다 (−2)', 'dys-o2', 2);
    paintOverlay(); instRefresh();
  }
  function applyNoise(k) {
    var m = S.measure; if (m.noiseSeen[k] || m.clean || !m.recorded) return;
    m.noiseSeen[k] = true; fx('tap');
    var nd = NOISE_DEFS.filter(function (x) { return x[0] === k; })[0];
    if (nd) toast(nd[1] + ' 확인 ✓ — ' + nd[2], 'info');
    paintOverlay(); instRefresh();
  }
  function applyMeasureFix() {
    var m = S.measure; if (!m.recorded || m.clean) return;
    if ((S.noise || []).length && !(S.noise || []).every(function (k) { return m.noiseSeen[k]; })) { toast('먼저 나타난 잡음 종류를 모두 확인하세요', 'info'); return; }
    m.rerun = true; m.recorded = false; m.prog = 0; fx('tap');
    toast('전극·리드를 점검하고 재측정합니다 — [재측정 기록]을 꾹 누르세요', 'info');
    paintScene(); paintOverlay(); paintCta(); instRefresh();
  }
  function applySwap(k) {
    var m = S.measure; if (S.artifact !== 'lead_swap' || m.clean) return;
    m.swap = k;
    if (k === 'fix') { m.rerun = true; m.recorded = false; m.prog = 0; fx('tap'); toast('RA·LA 좌우 교체 확인 — 정확한 위치로 다시 부착하고 재기록하세요 ✓', 'ok'); paintScene(); paintOverlay(); paintCta(); instRefresh(); return; }
    var smap = {
      read: '그대로 판독 의뢰 — 사지 유도 좌우 교체(RA·LA)는 축·허혈 오독을 일으킵니다. 좌우를 확인해 다시 부착·재기록해야 합니다 (−2)',
      avr: 'aVR 양성은 비정상(전극 교체·우심실) 소견 — I유도 음성·aVR 양성은 RA·LA 좌우 바뀜을 시사합니다. 전극 위치를 확인해 재부착·재기록합니다 (−2)',
      blame: '환자 탓 — 전극 위치 확인이 먼저입니다. RA·LA 좌우가 바뀌지 않았는지 확인해 다시 부착·재기록합니다 (−2)'
    };
    addErr('swap-wrong', smap[k] || smap.read, 'swap-wrong-' + k, 2);
    paintOverlay(); instRefresh();
  }
  function applyMeasurePass() {
    S.measure.passPen = true;
    addErr('measure-pass', '잡음 그대로 통과 — 기저선 흔들림·근전도·60Hz 교류 잡음이 있는 파형을 그대로 판독하면 부정맥·허혈을 오독합니다. 전극·리드를 점검하고 재측정해야 합니다 (−2)', 'measure-pass', 2);
    paintOverlay(); instRefresh();
  }
  /* ── 10/11 reading ── */
  function applyRhythm(k) {
    var rd = S.reading; if (rd.ok) return;
    rd.pick = k;
    if (k === S.rhythm) {
      rd.ok = true; S.armed = null; fx('ok');
      toast('리듬 판독 ✓ — ' + RHYTHM_LABEL[S.rhythm] + (isAbnormal() ? ' · 이상 소견 — 즉시 사정·보고!' : ' · 특이 소견 없음'), isAbnormal() ? 'warn' : 'ok');
      paintTray(); paintOverlay(); paintCta(); instRefresh(); return;
    }
    addErr('rhythm-wrong', '리듬 판독 오류 — 파형을 다시 확인하세요. 이 파형은 ' + RHYTHM_LABEL[S.rhythm] + '입니다 (−2)', 'rhythm-wrong-' + k, 2);
    paintTray(); paintOverlay(); instRefresh();
  }
  function applyReadAct(k) {
    var rd = S.reading; if (!rd.ok || rd.rows[k]) return;
    rd.rows[k] = true; fx('tap');
    if (k === 'report' && isAbnormal() && !S.times.reported) S.times.reported = hhmmNow();
    var row = readRows().filter(function (r) { return r[0] === k; })[0];
    toast((row ? row[1].replace(/^[①②]\s*/, '') : k) + ' ✓', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyRemoveAct(k) {
    var rd = S.reading; if (rd.remove[k]) return;
    rd.remove[k] = true; fx('tap');
    var row = REMOVE_ROWS.filter(function (r) { return r[0] === k; })[0];
    toast((row ? row[1].replace(/^[①②③④]\s*/, '') : k) + ' ✓', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function dropAt(uv, key) {
    var id = curStep().id, sp = stageXY(uv);
    if (id === 'check' && key === 'band') {
      if (near(sp.x, sp.y, ZS.check.rx[0], ZS.check.rx[1], 56)) { applyCheckRx(); return; }
      toast('입원팔찌를 처방지의 [성명·등록번호 대조] 칸으로 끌어다 대조하세요', 'info'); return;
    }
    if (id === 'position') {
      if (key === 'sheet') {
        if (near(sp.x, sp.y, ZS.position.cover[0], ZS.position.cover[1], 62)) { applyCover(); return; }
        toast('프라이버시 시트를 대상자 하복부·다리(점선 원)로 끌어다 덮으세요', 'info'); return;
      }
      if (key === 'metal') {
        if (near(sp.x, sp.y, ZS.position.keep[0], ZS.position.keep[1], 50)) { applyKeep(); return; }
        toast('금속물·시계·휴대폰을 금속물 보관함(점선 원)으로 끌어다 놓으세요', 'info'); return;
      }
    }
    if (id === 'skin') {
      var z = ZS.skin.zone;
      if (key === 'alcohol' && S.skin.inspect && !S.skin.alcoholOk) {
        if (Math.abs(sp.x - z[0]) <= z[2] + 30 && Math.abs(sp.y - z[1]) <= z[3] + 30) { S.armed = 'alcohol'; fx('pick'); toast('알코올 솜을 흉부에 대었습니다 — 흉부를 좌우로 문질러 닦으세요', 'ok'); paintOverlay(); return; }
        toast('알코올 솜을 흉부(점선 원)로 끌어다 놓으세요', 'info'); return;
      }
      if (key === 'gauze' && S.skin.alcoholOk && !S.skin.dryOk) {
        if (Math.abs(sp.x - z[0]) <= z[2] + 30 && Math.abs(sp.y - z[1]) <= z[3] + 30) { S.armed = 'gauze'; fx('pick'); toast('마른 거즈를 흉부에 대었습니다 — 흉부를 문질러 완전히 건조하세요', 'ok'); paintOverlay(); return; }
        toast('마른 거즈를 흉부(점선 원)로 끌어다 놓으세요', 'info'); return;
      }
      if (key === 'razor' && S.skin.dryOk && !S.skin.hairOk) {
        if (near(sp.x, sp.y, z[0], z[1], 66)) { applySkinHair(); return; }
        toast('일회용 면도기를 흉부(점선 원)로 끌어다 놓으세요', 'info'); return;
      }
    }
    if ((id === 'limb' || id === 'chest13' || id === 'chest46') && key.indexOf('ec:') === 0) {
      var lk = key.slice(3);
      if (id === 'limb') {
        var lall = LIMB_SPOTS.concat(LIMB_TRAPS), lbest = '', lbd = 1e9;
        for (var li = 0; li < lall.length; li++) { var ld = Math.hypot(sp.x - lall[li][1], sp.y - lall[li][2]); if (ld < lbd) { lbd = ld; lbest = lall[li][0]; } }
        if (lbd <= 36) { placeLimb(lk, lbest); return; }
        if (sp.x > 290 && sp.x < 700 && sp.y > 85 && sp.y < 570) {
          addErr('limb-wrong', lk.toUpperCase() + ' 전극이 잘못된 위치에 놓였습니다 — 점선으로 표시된 정확한 부위(우측 쇄골 아래 · 좌측 쇄골 아래 · 우측/좌측 하복부)에 부착하세요 (−2)', 'limb-pos-' + lk + '-' + Math.round(sp.x / 80) + '-' + Math.round(sp.y / 80), 2);
          paintOverlay(); instRefresh(); return;
        }
        toast('사지 유도 전극을 토르소의 점선 원으로 끌어다 놓으세요', 'info'); return;
      }
      var call = CHEST_SPOTS.concat(CHEST_TRAPS), cbest = '', cbd = 1e9;
      for (var ci = 0; ci < call.length; ci++) { var cdd = Math.hypot(sp.x - call[ci][1], sp.y - call[ci][2]); if (cdd < cbd) { cbd = cdd; cbest = call[ci][0]; } }
      if (cbd <= 36) { placeChest(lk, cbest); return; }
      if (sp.x > 290 && sp.x < 700 && sp.y > 85 && sp.y < 560) {
        addErr('chest-wrong', lk.toUpperCase() + ' 전극이 잘못된 위치에 놓였습니다 — 점선으로 표시된 정확한 늑간·위치에 부착하세요 (−2)', 'chest-pos-' + lk + '-' + Math.round(sp.x / 80) + '-' + Math.round(sp.y / 80), 2);
        paintOverlay(); instRefresh(); return;
      }
      toast('흉부 유도 전극을 토르소의 점선 원으로 끌어다 놓으세요', 'info'); return;
    }
    if (id === 'reading' && key.indexOf('rh:') === 0) {
      var rk = key.slice(3);
      if (!(sp.x >= 342 && sp.x <= 976 && sp.y >= 36 && sp.y <= 596)) { toast('리듬 라벨을 12유도 파형 화면으로 끌어다 놓으세요', 'info'); return; }
      applyRhythm(rk); return;
    }
  }
  function pinstTray() { if (M) { paintTray(); instRefresh(); } }
  function handleZoneTap(zk) {
    var id = curStep().id, armed = S.armed;
    if (id === 'check' && zk === 'rx') {
      if (S.check.matched) return;
      if (armed !== 'band') { toast('입원팔찌를 끌어다(또는 눌러 선택 후) 이 칸에 대조하세요', 'info'); return; }
      applyCheckRx(); return;
    }
    if (id === 'position' && zk === 'cover') {
      if (S.position.covered) return;
      if (armed !== 'sheet') { toast('프라이버시 시트를 끌어다(또는 눌러 선택 후) 이 칸을 누르세요', 'info'); return; }
      applyCover(); return;
    }
    if (id === 'position' && zk === 'keep') {
      if (S.position.kept) return;
      if (armed !== 'metal') { toast('금속물·시계·휴대폰을 끌어다(또는 눌러 선택 후) 이 칸을 누르세요', 'info'); return; }
      applyKeep(); return;
    }
    if (id === 'skin' && zk === 'hair') {
      if (S.skin.hairOk) return;
      if (armed !== 'razor') { toast('일회용 면도기를 끌어다(또는 눌러 선택 후) 이 칸을 누르세요', 'info'); return; }
      applySkinHair(); return;
    }
    if (id === 'reading' && zk === 'paper') {
      if (S.reading.ok) return;
      if (!armed || armed.indexOf('rh:') !== 0) { toast('트레이에서 리듬 라벨을 끌어다(또는 눌러 선택 후) 파형 화면을 누르세요', 'info'); return; }
      applyRhythm(armed.slice(3)); return;
    }
  }
  function scrubMove(uv) {
    var d = S && S.drag; if (!d || d.mode !== 'scrub') return;
    var id = curStep().id, sp = stageXY(uv);
    if (d.lu == null) { d.lu = uv.u; d.lv = uv.v; return; }
    var dx = (uv.u - d.lu) * FW, dy = (uv.v - d.lv) * FH;
    var dist = Math.hypot(dx, dy);
    d.lu = uv.u; d.lv = uv.v;
    if (dist < 0.5) return;
    if (id !== 'skin') return;
    var z = ZS.skin.zone;
    if (Math.abs(sp.x - z[0]) > z[2] + 16 || Math.abs(sp.y - z[1]) > z[3] + 16) return;
    var sk = S.skin;
    if (!sk.alcoholOk) {
      if (S.armed !== 'alcohol') return;
      sk.alProg = Math.min(60, (sk.alProg || 0) + Math.min(dist, 16));
      scrubLabel('chest', '<b>흉부 피부</b><br>알코올 솜 문지름 ' + Math.round(clamp(sk.alProg / 60, 0, 1) * 100) + '%');
      if (sk.alProg >= 60) {
        sk.alcoholOk = true; S.armed = null; fx('hyg_scrub');
        toast('알코올 솜으로 땀·피지 세정 완료 ✓ — 이제 마른 거즈로 완전히 건조하세요', 'ok');
        paintOverlay(); paintCta(); instRefresh();
      }
      return;
    }
    if (!sk.dryOk) {
      if (S.armed !== 'gauze') return;
      sk.dryProg = Math.min(45, (sk.dryProg || 0) + Math.min(dist, 14));
      scrubLabel('chest', '<b>흉부 피부</b><br>거즈로 건조 ' + Math.round(clamp(sk.dryProg / 45, 0, 1) * 100) + '%');
      if (sk.dryProg >= 45) {
        sk.dryOk = true; S.armed = null; fx('hyg_scrub');
        toast('마른 거즈로 완전 건조 완료 ✓ — 이제 필요 시 면도기로 흉모를 정리하세요', 'ok');
        paintOverlay(); paintCta(); instRefresh();
      }
    }
  }
  function ghostShow(kind, x, y) {
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'ecg-ghost'; M.root.appendChild(M.ghost); }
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
    M.homeBtn = M.root.querySelector('.ecg-home');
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
    if (tool === 'elec') return 'ec:' + k;
    if (tool === 'rhythm') return 'rh:' + k;
    return '';
  }
  function itemIconOf(k) {
    if (k === 'band') return 'band';
    if (k === 'sheet') return 'sheet';
    if (k === 'metal') return 'metal';
    if (k === 'alcohol') return 'alcohol';
    if (k === 'gauze') return 'gauze';
    if (k === 'razor') return 'razor';
    if (k.indexOf('ec:') === 0) return k === 'ec:v1' || k === 'ec:v2' || k === 'ec:v3' || k === 'ec:v4' || k === 'ec:v5' || k === 'ec:v6' ? 'chestpad' : 'limbclip';
    if (k.indexOf('rh:') === 0) return 'ecgd';
    return 'box';
  }
  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'ecg-hyg-cover') { closeHyg(); return; }
    if (t.id === 'ecg-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.ecg-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.ecg-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#ecg-fx')) return;
    if (S.complete && t.closest && t.closest('#ecg-frame')) return;
    var id = curStep().id;
    /* ── 트레이 항목 (드래그 소스) ── */
    var trIt = t.closest && t.closest('.ecg-tray-item');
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
    var di = t.closest && t.closest('.ecg-ditem');
    if (di) {
      if (S.complete) return;
      var dk = di.getAttribute('data-drag');
      S.drag = { mode: 'ditem', k: dk, icon: itemIconOf(dk), x0: e.clientX, y0: e.clientY, moved: false };
      try { e.preventDefault(); } catch (erD) {}
      return;
    }
    /* ── 문지름 구역 ── */
    var scz = t.closest && t.closest('.ecg-scrubzone');
    if (scz) {
      if (S.complete) return;
      var skey = scz.getAttribute('data-scrub');
      if (id === 'skin') {
        if (!S.skin.alcoholOk && S.armed !== 'alcohol') { toast('먼저 [알코올 솜]을 흉부로 끌어다 놓거나 눌러 선택하세요', 'info'); return; }
        if (S.skin.alcoholOk && !S.skin.dryOk && S.armed !== 'gauze') { toast('먼저 [마른 거즈]를 흉부로 끌어다 놓거나 눌러 선택하세요', 'info'); return; }
        var uv1 = uvFromClient(e.clientX, e.clientY);
        S.drag = { mode: 'scrub', key: skey, lu: uv1 ? uv1.u : null, lv: uv1 ? uv1.v : null };
        try { e.preventDefault(); } catch (erS2) {}
        return;
      }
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
    if (d.mode === 'scrub') { var uvS = uvFromClient(e.clientX, e.clientY); if (uvS) scrubMove(uvS); return; }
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
    if (d.mode === 'scrub') { paintOverlay(); return; }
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
    if (t.id === 'ecg-rec-note' && S.record) { S.record.note = t.value; return; }
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'ecg-exitcover' || (tgtC.classList && tgtC.classList.contains('ecg-cover')))) return;
    }
    if (e.target && e.target.id === 'ecg-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#ecg-emr') && !e.target.closest("[data-act='ecg-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#ecg-emr') && !e.target.closest("[data-act='ecg-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var di = e.target.closest && e.target.closest('.ecg-ditem');
    if (di) {
      if (S.complete) return;
      var dk = di.getAttribute('data-drag');
      S.armed = (S.armed === dk) ? null : dk; fx('tap');
      paintTray(); paintOverlay(); instRefresh(); return;
    }
    var trIt = e.target.closest && e.target.closest('.ecg-tray-item');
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
        else { if (S.prep.sel.length >= 12) { toast('카트 선반이 가득 찼어요 (최대 12개)', 'info'); return; } S.prep.selMap[idx] = true; S.prep.sel.push(idx); fx('pick'); }
        paintTray(); paintOverlay(); paintCta(); return;
      }
      var tk = trayItemKey(trIt);
      if (tk) {
        if (curStep().id === 'limb' && S.limb.ok[tk.slice(3)]) { toast(tk.slice(3).toUpperCase() + ' 전극은 이미 부착했어요', 'info'); return; }
        if ((curStep().id === 'chest13' || curStep().id === 'chest46') && S.chest.ok[tk.slice(3)]) { toast(tk.slice(3).toUpperCase() + ' 전극은 이미 부착했어요', 'info'); return; }
        if (curStep().id === 'reading' && S.reading.ok) { toast('이미 리듬을 판독했어요', 'info'); return; }
        S.armed = (S.armed === tk) ? null : tk; fx('tap');
        paintTray(); paintOverlay(); instRefresh();
        return;
      }
    }
    if (S.armed && e.target.closest && e.target.closest('#ecg-frame')) {
      var uv = uvFromClient(e.clientX, e.clientY);
      if (uv) { dropAt(uv, S.armed); return; }
    }
  }

  function handleAct(act, el) {
    var i = curStepIdx(), id = curStep().id;
    if (!act) return;
    if (act === 'ecg-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'ecg-exit-stay') { stayInSim(); return; }
    if (act === 'ecg-exit-leave') { exitToHome(); return; }
    if (act === 'ecg-count-skip') { skipCountdown(); return; }
    if (act === 'ecg-retry') { retry(); return; }
    if (act === 'ecg-exit') { exitToHome(); return; }
    if (act === 'ecg-hyg') {
      var mth = el ? el.getAttribute('data-m') : 'gel';
      if (id === 'reading') openHyg('fin', mth);
      else openHyg('main', mth);
      return;
    }
    if (act === 'ecg-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'ecg-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'ecg-hyg-close') { closeHyg(); return; }
    if (act === 'ecg-hyg-start') { hygStart(); return; }
    if (S.complete) return;
    /* ── 무대 구역 탭(드롭존) ── */
    if (act === 'ecg-zone') { if (!S.done) handleZoneTap(el.getAttribute('data-k')); return; }

    /* ── 1/11 물품 준비 ── */
    if (act === 'ecg-prep-done') {
      if (id !== 'prep') return;
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var missP = S.items.filter(function (it) { return it.ok && !S.prep.selMap[it.i]; });
      if (S.prep.sel.length < okN) { addErr('prep-miss', '물품 준비 누락 — ' + missP[0].name + ' 등 ' + missP.length + '개가 빠졌어요 (−2)', 'prep-miss', 2); return; }
      completeStep('물품 준비 완료'); return;
    }
    /* ── 2/11 손위생·대상자 확인·설명·사정 ── */
    if (act === 'ecg-cq') {
      if (id !== 'check') return;
      var qk = el.getAttribute('data-k');
      if (qk === 'closed') {
        S.check.openQ = 'closed'; S.check.trapClosed = true;
        addErr('closed-q', '폐쇄형 질문 — “OOO 님이세요?”라고 물으면 동명이인·대상자 오인을 막을 수 없습니다. 개방형 질문으로 성함을 확인합니다 (−2)', 'closed-q', 2);
        paintOverlay(); instRefresh(); return;
      }
      S.check.openQ = 'open'; fx('tap');
      toast('개방형 질문 ✓ — “성함이 어떻게 되세요?”', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ecg-check-act') { if (id !== 'check') return; applyCheckAct(el.getAttribute('data-k')); return; }
    if (act === 'ecg-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '손위생 누락 — 대상자 확인 전 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'check-hyg', 2); return; }
      if (S.check.openQ !== 'open') { addErr('check-ask', '대상자 확인(개방형 질문) 누락 — “성함이 어떻게 되세요?”라고 개방형으로 물어 입원팔찌·등록번호를 대조해야 합니다 (−2)', 'check-ask', 2); return; }
      if (!S.check.matched) { addErr('check-wri', '입원팔찌↔처방지 대조 누락 — 처방지 칸으로 팔찌를 끌어다 대조해야 합니다 (−2)', 'check-wri', 2); return; }
      if (!S.check.explained) { addErr('check-explain', '대상자에게 목적·절차 설명 누락 (−2)', 'check-explain', 2); return; }
      if (!S.check.rxcheck) { addErr('check-rx', '심전도 처방(12유도·25mm/s·10mm/mV) 확인 누락 — 처방 확인 버블을 눌러야 합니다 (−2)', 'check-rx', 2); return; }
      if (!S.check.assess) { addErr('check-assess', '흉통·호흡곤란·어지럼 증상 사정 누락 (−2)', 'check-assess', 2); return; }
      if (!S.check.metal) { addErr('check-metal', '금속 장신구·시계·휴대폰(전자기기) 확인 누락 (−2)', 'check-metal', 2); return; }
      if (!S.check.vscheck) { addErr('check-vs', '활력징후 확인 누락 (−2)', 'check-vs', 2); return; }
      completeStep('손위생·대상자 확인·설명·사정 완료'); return;
    }
    /* ── 3/11 프라이버시 보호·체위·금속물 제거 ── */
    if (act === 'ecg-pos-trap') {
      if (id !== 'position') return;
      S.position.trap = true;
      addErr('pos-supine', '상체를 세운 자세 — 12유도 심전도는 앙와위에서 시행합니다. 침대 등받이를 내려 앙와위로 눕히고 팔·다리를 겹치지 않게 이완합니다 (−2)', 'pos-supine', 2);
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'ecg-refuse') { if (id !== 'position') return; applyRefuse(el.getAttribute('data-k')); return; }
    if (act === 'ecg-pos-done') {
      if (id !== 'position') return;
      if (!S.position.flatOk) { addErr('pos-posture-miss', '체위 누락·오류 — 침대 등받이를 내려 앙와위(0~10°)로 눕히고 팔·다리를 겹치지 않게 이완합니다 (−2)', 'pos-posture-miss', 2); return; }
      if (!S.position.covered) { addErr('pos-privacy-miss', '프라이버시 보호 누락 — 프라이버시 시트로 하복부·다리를 가려야 합니다 (−2)', 'pos-privacy-miss', 2); return; }
      if (!S.position.kept) { addErr('pos-metal-miss', '금속물 제거 누락 — 금속 장신구·시계·휴대폰을 보관해야 합니다 (−2)', 'pos-metal-miss', 2); return; }
      if (S.pregnant && !S.position.tiltOk) { addErr('pos-preg-miss', '임신 후기 체위 누락·오류 — 좌측 기울기 15~30°로 하대정맥 압박을 줄여야 합니다 (−2)', 'pos-preg-miss', 2); return; }
      if (S.refuse && !S.position.evOk) { addErr('pos-refuse-miss', '불안·거부 반응 대응 누락 — 시트로 가리고 필요한 부위만 노출해 설명해야 합니다 (−2)', 'pos-refuse-miss', 2); return; }
      completeStep('프라이버시 보호·체위·금속물 제거 완료' + (S.pregnant ? ' · 좌측 측위 ✓' : '')); return;
    }
    /* ── 4/11 피부 준비 ── */
    if (act === 'ecg-skin-inspect') { if (id !== 'skin') return; applySkinInspect(); return; }
    if (act === 'ecg-skin-ev') { if (id !== 'skin') return; applySkinEv(el.getAttribute('data-k')); return; }
    if (act === 'ecg-skin-wet') {
      if (id !== 'skin') return;
      S.skin.wetTrap = true;
      addErr('skin-wet', '젖은 채 전극 부착 — 피부가 젖어 있으면 전극이 들떠 기저선 동요·근전도 잡음이 생깁니다. 알코올 솜으로 닦고 마른 거즈로 완전히 건조한 뒤 부착합니다 (−2)', 'skin-wet', 2);
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'ecg-skin-oil') {
      if (id !== 'skin') return;
      S.skin.oilTrap = true;
      addErr('skin-oil', '피부 유분/로션 방치 — 피지·로션은 전극 접착을 방해하고 전기적 잡음을 만듭니다. 알코올 솜으로 닦아내고 완전히 건조한 뒤 부착합니다 (−2)', 'skin-oil', 2);
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'ecg-skin-done') {
      if (id !== 'skin') return;
      if (S.allergy && !S.skin.evOk) { addErr('skin-allergy-miss', '전극 접착제 알레르기 병력 대응 누락 — 담당에게 알리고 저자극·대체 전극을 사용해야 합니다 (−2)', 'skin-allergy-miss', 2); return; }
      if (!S.skin.inspect) { addErr('skin-inspect-miss', '피부 상태 확인 누락 — 부착 부위의 땀·피지·상처·발진을 확인해야 합니다 (−2)', 'skin-inspect-miss', 2); return; }
      if (!S.skin.alcoholOk) { addErr('skin-alcohol-miss', '알코올 솜 세정 누락 — 부착 부위의 땀·피지를 닦아야 합니다 (−2)', 'skin-alcohol-miss', 2); return; }
      if (!S.skin.dryOk) { addErr('skin-dry-miss', '마른 거즈 건조 누락 — 피부를 완전히 건조한 뒤 전극을 부착합니다 (−2)', 'skin-dry-miss', 2); return; }
      if (!S.skin.hairOk) { addErr('skin-hair-miss', '흉모 정리 누락 — 필요 시 일회용 면도기로 흉모를 정리합니다 (−2)', 'skin-hair-miss', 2); return; }
      completeStep('피부 준비 완료 — 세정·완전 건조·흉모 정리'); return;
    }
    /* ── 5/11 사지 유도 ── */
    if (act === 'ecg-limb-done') {
      if (id !== 'limb') return;
      if (!limbReady()) { addErr('limb-miss', '사지 유도 부착 누락 — RA·LA·RL·LL 4개를 모두 정확히 부착해야 합니다 (−2)', 'limb-miss', 2); return; }
      completeStep('사지 유도(RA·LA·RL·LL) 부착 완료'); return;
    }
    /* ── 6·7/11 흉부 유도 ── */
    if (act === 'ecg-chest-done') {
      if (id === 'chest13') {
        if (!chest13Ready()) { addErr('chest13-miss', '흉부 유도 V1·V2·V3 부착 누락 — V1 제4늑간 우측 흉골연 · V2 제4늑간 좌측 흉골연 · V3 V2와 V4의 중간 (−2)', 'chest13-miss', 2); return; }
        completeStep('흉부 유도 V1·V2·V3 부착 완료'); return;
      }
      if (id === 'chest46') {
        if (!chest46Ready()) { addErr('chest46-miss', '흉부 유도 V4·V5·V6 부착 누락 — V4 제5늑간 좌측 쇄골중선 · V5 같은 높이 좌측 전액와선 · V6 같은 높이 좌측 중액와선 (−2)', 'chest46-miss', 2); return; }
        completeStep('흉부 유도 V4·V5·V6 부착 완료'); return;
      }
      return;
    }
    /* ── 8/11 리드선 연결·안정 안내·기록 조건 ── */
    if (act === 'ecg-connect-act') { if (id !== 'connect') return; applyConnectAct(el.getAttribute('data-k')); return; }
    if (act === 'ecg-speed-trap') {
      if (id !== 'connect') return;
      S.connect.trapSpeed = true;
      addErr('speed-wrong', '기록 속도 오류 — 표준은 25mm/s입니다. 50mm/s로 기록하면 파형이 2배로 늘어나 판독 기준이 달라집니다 (−2)', 'speed-wrong', 2);
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'ecg-gain-trap') {
      if (id !== 'connect') return;
      S.connect.trapGain = true;
      addErr('gain-wrong', '감도 오류 — 표준은 10mm/mV입니다. 5mm/mV는 파형이 작아지고 20mm/mV는 파형이 겹칩니다 (−2)', 'gain-wrong', 2);
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'ecg-connect-done') {
      if (id !== 'connect') return;
      if (!S.connect.speedOk) { addErr('connect-speed-miss', '기록 속도(25mm/s) 설정 누락·오류 — 표준 25mm/s로 기록합니다 (−2)', 'connect-speed-miss', 2); return; }
      if (!S.connect.gainOk) { addErr('connect-gain-miss', '감도(10mm/mV) 설정 누락·오류 — 표준 10mm/mV로 기록합니다 (−2)', 'connect-gain-miss', 2); return; }
      var missN = CONNECT_ROWS.filter(function (r) { return !S.connect.rows[r[0]]; });
      if (missN.length) { addErr('connect-rows', '리드선 연결·안정 안내 누락 — ' + missN[0][1].replace(/^[①②③④⑤⑥]\s*/, '') + ' (−2)', 'connect-rows-' + missN[0][0], 2); return; }
      completeStep('리드선 연결·안정 안내·기록 조건(25mm/s·10mm/mV) 완료'); return;
    }
    /* ── 9/11 심전도 측정·파형 품질 점검 ── */
    if (act === 'ecg-dys') { if (id !== 'measure') return; applyDys(el.getAttribute('data-k')); return; }
    if (act === 'ecg-noise-chip') { if (id !== 'measure') return; applyNoise(el.getAttribute('data-k')); return; }
    if (act === 'ecg-measure-fix') { if (id !== 'measure') return; applyMeasureFix(); return; }
    if (act === 'ecg-swap') { if (id !== 'measure') return; applySwap(el.getAttribute('data-k')); return; }
    if (act === 'ecg-measure-pass') { if (id !== 'measure') return; applyMeasurePass(); return; }
    if (act === 'ecg-measure-done') {
      if (id !== 'measure') return;
      var m2 = S.measure;
      if (S.dyspnea && !m2.evOk) { addErr('measure-dys-miss', '검사 중 호흡곤란 대응 누락 — 검사를 멈추고 반좌위로 안정시킨 뒤 산소화·호흡 상태를 확인해야 합니다 (−2)', 'measure-dys-miss', 2); return; }
      if (!m2.started || !m2.recorded) { addErr('measure-miss', '심전도 측정 누락 — [기록] 버튼을 3초 꾹 눌러 10초 기록을 시행해야 합니다 (−2)', 'measure-miss', 2); return; }
      if (!m2.clean) {
        if (S.artifact === 'lead_swap') { addErr('measure-swap-miss', '사지 유도 좌우 바뀜 확인·재기록 누락 — RA·LA 위치를 확인해 다시 부착·재기록해야 합니다 (−2)', 'measure-swap-miss', 2); return; }
        if ((S.noise || []).length) { addErr('measure-noise-miss', '잡음 파형 재측정 누락 — 잡음을 확인하고 전극·리드 점검 후 재측정해야 합니다 (−2)', 'measure-noise-miss', 2); return; }
      }
      completeStep('심전도 측정·파형 품질 점검 완료 — 깨끗한 파형 확보'); return;
    }
    /* ── 10/11 리듬·이상 소견 확인·보고·전극 제거·손위생 ── */
    if (act === 'ecg-read-act') { if (id !== 'reading') return; applyReadAct(el.getAttribute('data-k')); return; }
    if (act === 'ecg-remove-act') { if (id !== 'reading') return; applyRemoveAct(el.getAttribute('data-k')); return; }
    if (act === 'ecg-hyg-fin') { if (id !== 'reading') return; openHyg('fin', 'soap'); return; }
    if (act === 'ecg-reading-done') {
      if (id !== 'reading') return;
      var rd = S.reading;
      if (!rd.ok) { addErr('reading-rhythm-miss', '리듬·이상 소견 판독 누락·오류 — 파형에서 리듬을 확인해야 합니다 (−2)', 'reading-rhythm-miss', 2); return; }
      var rmiss = readRows().filter(function (r) { return !rd.rows[r[0]]; });
      if (rmiss.length) {
        if (isAbnormal()) addErr('reading-report-miss', '이상 소견 사정·보고 누락 — ' + rmiss[0][1].replace(/^[①②]\s*/, '') + ' (−2)', 'reading-report-miss', 2);
        else addErr('reading-normal-miss', '정상 동리듬 기록·설명 누락 — 특이 소견 없음을 기록하고 대상자에게 설명합니다 (−2)', 'reading-normal-miss', 2);
        return;
      }
      var mmiss = REMOVE_ROWS.filter(function (r) { return !rd.remove[r[0]]; });
      if (mmiss.length) { addErr('reading-remove-miss', '전극 제거·정리 누락 — ' + mmiss[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'reading-remove-miss', 2); return; }
      if (S.hygList.fin.count < 1) { addErr('reading-hyg', '마무리 손위생 누락 — 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'reading-hyg', 2); return; }
      completeStep('리듬·이상 소견 확인·보고·전극 제거·마무리 손위생 완료 — ' + RHYTHM_LABEL[S.rhythm]); return;
    }
    /* ── 11/11 간호기록지 ── */
    if (act === 'ecg-open-record') { if (id !== 'reading' && id !== 'recordstep') return; fx('tap'); openRecord(); return; }
    if (act === 'ecg-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'ecg-rec-check') {
      var ci2 = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.ecg-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci2] = !S.record.checks[ci2]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.ecg-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'ecg-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.ecg-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.ecg-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'ecg-rec-submit') {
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
    var c = S.check, ps = S.position, sk = S.skin, lb = S.limb, ch = S.chest, cn = S.connect, m = S.measure, rd = S.reading;
    return {
      engine: 'ecgsim2', version: VERSION, id: 21, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, caseId: S.caseId, caseNote: S.caseNote, emr: S.emr, rxText: S.rxText, records: S.record.note,
      rhythm: S.rhythm, hr: S.hr, rhythmLabel: RHYTHM_LABEL[S.rhythm], noise: (S.noise || []).slice(), artifact: S.artifact,
      pregnant: !!S.pregnant, peds: !!S.peds, dyspnea: !!S.dyspnea, allergy: !!S.allergy, refuse: !!S.refuse,
      abnormal: isAbnormal(), times: Object.assign({}, S.times),
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { openQ: c.openQ, trapClosed: !!c.trapClosed, matched: !!c.matched, explained: !!c.explained, rxcheck: !!c.rxcheck, assess: !!c.assess, metal: !!c.metal, vscheck: !!c.vscheck, ready: checkReady() },
      position: { angle: ps.angle, flatOk: !!ps.flatOk, covered: !!ps.covered, kept: !!ps.kept, tilt: ps.tilt, tiltOk: !!ps.tiltOk, ev: ps.ev, evOk: !!ps.evOk, trap: !!ps.trap, ready: positionReady() },
      skin: { inspect: !!sk.inspect, alcoholOk: !!sk.alcoholOk, dryOk: !!sk.dryOk, hairOk: !!sk.hairOk, alProg: Math.round(sk.alProg || 0), dryProg: Math.round(sk.dryProg || 0), wetTrap: !!sk.wetTrap, oilTrap: !!sk.oilTrap, ev: sk.ev, evOk: !!sk.evOk, ready: skinReady() },
      limb: { placed: Object.assign({}, lb.placed), ok: Object.assign({}, lb.ok), ready: limbReady() },
      chest: { placed: Object.assign({}, ch.placed), ok: Object.assign({}, ch.ok), ready13: chest13Ready(), ready46: chest46Ready() },
      connect: { rows: Object.assign({}, cn.rows), speed: cn.speed, speedOk: !!cn.speedOk, gain: cn.gain, gainOk: !!cn.gainOk, trapSpeed: !!cn.trapSpeed, trapGain: !!cn.trapGain, ready: connectReady() },
      measure: { started: !!m.started, recorded: !!m.recorded, prog: Math.round((m.prog || 0) * 100) / 100, clean: !!m.clean, rerun: !!m.rerun, noiseSeen: Object.assign({}, m.noiseSeen), passPen: !!m.passPen, ev: m.ev, evOk: !!m.evOk, swap: m.swap, ready: measureReady() },
      reading: { pick: rd.pick, ok: !!rd.ok, rows: Object.assign({}, rd.rows), remove: Object.assign({}, rd.remove), reported: S.times.reported, ready: readingReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed, hold: S.hold ? S.hold.k : null, holdP: S.holdP ? (S.holdP[S.hold ? S.hold.k : ''] || 0) : 0,
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function markDoneBefore(i) {
    if (i >= 2) {
      S.hygList.main.count = Math.max(1, S.hygList.main.count);
      S.check = { openQ: 'open', trapClosed: false, matched: true, explained: true, rxcheck: true, assess: true, metal: true, vscheck: true };
    }
    if (i >= 3) S.position = { angle: 0, flatOk: true, covered: true, kept: true, tilt: S.pregnant ? 20 : 0, tiltOk: !!S.pregnant, ev: S.refuse ? 'sheet' : '', evOk: !!S.refuse, trap: false };
    if (i >= 4) S.skin = { inspect: true, alcoholOk: true, dryOk: true, hairOk: true, alProg: 60, dryProg: 45, wetTrap: false, oilTrap: false, ev: S.allergy ? 'alt' : '', evOk: !!S.allergy };
    if (i >= 5) { ['ra', 'la', 'rl', 'll'].forEach(function (k) { S.limb.ok[k] = true; S.limb.placed[k] = k; }); }
    if (i >= 6) { ['v1', 'v2', 'v3'].forEach(function (k) { S.chest.ok[k] = true; S.chest.placed[k] = k; }); }
    if (i >= 7) { ['v4', 'v5', 'v6'].forEach(function (k) { S.chest.ok[k] = true; S.chest.placed[k] = k; }); }
    if (i >= 8) S.connect = { rows: { power: true, info: true, limbwire: true, chestwire: true, still1: true, still2: true }, speed: 25, speedOk: true, gain: 10, gainOk: true, trapSpeed: false, trapGain: false };
    if (i >= 9) {
      S.measure = { started: true, recorded: true, prog: 1, clean: true, rerun: ((S.noise || []).length > 0 || !!S.artifact), noiseSeen: { wander: true, emg: true, hz60: true }, passPen: false, ev: S.dyspnea ? 'stop_fowler' : '', evOk: !!S.dyspnea, swap: S.artifact ? 'fix' : '' };
      if (!S.times.measured) S.times.measured = hhmmNow();
    }
    if (i >= 10) {
      var ab = isAbnormal();
      S.reading = { pick: S.rhythm, ok: true, rows: ab ? { assess: true, report: true, normal: false } : { assess: false, report: false, normal: true }, remove: { remove: true, wipe: true, clothe: true, tidy: true } };
      if (ab && !S.times.reported) S.times.reported = hhmmNow();
      S.hygList.fin.count = Math.max(1, S.hygList.fin.count);
    }
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.hold = null; S.holdP = {}; S.complete = null;
    S.hygList = { main: newHyg(), fin: newHyg() };
    S.check = newCheck(); S.position = newPosition(); S.skin = newSkin(); S.limb = newLimb(); S.chest = newChest();
    S.connect = newConnect(); S.measure = newMeasure(); S.reading = newReading(); S.record = newRecord();
    S.times = { start: hhmmNow(), measured: '', reported: '' };
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      var cap = S.items.filter(function (it) { return it.ok; }).length;
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < cap) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    markDoneBefore(i);
    enterStep(i);
    paintAll();
  }

  window.NS_ECGSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 21; } catch (e) { return true; }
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
        S.hygList.main.count = Math.max(1, S.hygList.main.count);
        S.hygList.fin.count = Math.max(1, S.hygList.fin.count);
        markDoneBefore(10);
        S.record = newRecord();
        S.complete = null; S.armed = null; S.drag = null; S.hold = null; S._hygKey = null;
        S.stepIdx = 10; S.phase = 'run';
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
    var f = document.querySelector('.ecg-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.ecg-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('ecg-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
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
    var h = '<div class="ecg-cover" id="ecg-hyg-cover"><div class="ecg-hygcard">' +
      '<div class="ecg-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="ecg-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="ecg-hyg-body">' +
        '<div class="ecg-hyg-frame" id="ecg-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
          '<svg class="ecg-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="ecg-hyg-img" id="ecg-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="ecg-hyg-ring" id="ecg-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="ecg-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="ecg-hyg-step">' + methodName + '</div><div class="ecg-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="ecg-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="ecg-hyg-cta"><button type="button" data-act="ecg-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="ecg-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="ecg-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="ecg-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="ecg-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="ecg-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="ecg-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, e = S.emr || {};
    return '<div class="ecg-emr" id="ecg-emr"><div class="ecg-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="ecg-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="ecg-emr-sec"><div class="h">대상자</div>' +
        '<div class="ecg-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="ecg-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="ecg-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="ecg-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="ecg-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="ecg-emr-row"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div></div>' +
      '<div class="ecg-emr-sec"><div class="h">처방 · 12유도 심전도(ECG) 부착 기준</div>' +
        '<div class="ecg-emr-rx">' + esc(S.rxText) + '</div>' +
        (e.order ? '<div class="ecg-emr-row" style="margin-top:4px;"><span>처방</span><b>' + esc(e.order) + '</b></div>' : '') +
        (e.note ? '<div class="ecg-emr-row"><span>메모</span><b>' + esc(e.note) + '</b></div>' : '') +
        '<div class="ecg-emr-row"><span>손위생·대상자 확인</span><b>물과 비누로 손위생 6단계 → “성함이 어떻게 되세요?” 개방형 질문 → 입원팔찌·등록번호를 처방지와 대조 → 목적·절차 설명, 흉통·호흡곤란·금속 장신구·시계·휴대폰 사정</b></div>' +
        '<div class="ecg-emr-row"><span>프라이버시·체위</span><b>프라이버시 시트로 최소 노출 · 앙와위로 팔·다리를 겹치지 않게 이완 · 금속 장신구·시계·휴대폰(전자기기) 제거 (임신 후기 좌측 측위)</b></div>' +
        '<div class="ecg-emr-row"><span>피부 준비</span><b>알코올 솜으로 땀·피지·유분 세정 → 마른 거즈로 완전히 건조 → 필요 시 일회용 면도기로 흉모 정리 (젖은 채·유분 위 부착 금지)</b></div>' +
        '<div class="ecg-emr-row"><span>사지 유도</span><b>RA 우측 쇄골 아래(흰색) · LA 좌측 쇄골 아래(검정색) · RL 우측 하복부(초록색) · LL 좌측 하복부(빨간색) — 좌우를 바꾸면 축이 뒤집혀 잘못 판독</b></div>' +
        '<div class="ecg-emr-row"><span>흉부 유도</span><b>V1 제4늑간 우측 흉골연 · V2 제4늑간 좌측 흉골연 · V3 V2와 V4의 중간 · V4 제5늑간 좌측 쇄골중선 · V5 V4와 같은 높이 좌측 전액와선 · V6 V4와 같은 높이 좌측 중액와선</b></div>' +
        '<div class="ecg-emr-row"><span>기록 조건·안정 안내</span><b>전원 켜기 → 대상자 정보 입력 → 리드선 연결(RA 흰색·LA 검정·RL 초록·LL 빨강·V1~V6 갈색) → 25mm/s · 10mm/mV → “움직이거나 말하지 마세요”</b></div>' +
        '<div class="ecg-emr-row"><span>파형 품질·이상 소견</span><b>기저선 흔들림·근전도·60Hz 교류 잡음 점검 → 전극·리드 점검 후 재측정 · 정상 동리듬/동성 빈맥/서맥/심방세동/ST분절 상승(심근허혈 의심)/심실세동 확인 → 이상 소견은 즉시 보고</b></div>' +
        '<div class="ecg-emr-row"><span>마무리</span><b>전극 제거 → 전극 젤·피부 닦기 → 옷 정돈·편안한 자세 → 물품 정리 → 물과 비누로 손위생(6단계) → 간호기록지</b></div></div>' +
      '</div>';
  }
  function ccLine() {
    var c = String((S.patient && S.patient.cc) || '').trim();
    if (/호소함/.test(c)) return c;
    return c + ' — 12유도 심전도(ECG) 부착을 시행함을 호소함';
  }
  function respTextOf() {
    if (S.rhythm === 'vf') return '심실세동(VF) 확인 — 즉시 가슴압박 시작·제세동기(AED) 요청·의료진 호출';
    if (isAbnormal()) return '심전도에서 ' + RHYTHM_LABEL[S.rhythm] + '(HR ' + S.hr + '회/분) 확인 — 흉통·활력징후·의식을 사정하고 파형·측정 시각을 담당 의료진에게 즉시 보고함';
    return '12유도 심전도 기록 결과 ' + RHYTHM_LABEL[S.rhythm] + '(HR ' + S.hr + '회/분) — 특이 소견 없음을 대상자에게 설명하고 기록을 마침';
  }
  function recordRespList() {
    var first = respTextOf();
    var out = [first];
    RECORD_RESPS_UI.forEach(function (t) { if (t !== first && out.indexOf(t) < 0) out.push(t); });
    return out;
  }
  function qualityDesc() {
    if ((S.noise || []).length) {
      var names = (S.noise || []).map(function (k) { var d = NOISE_DEFS.filter(function (x) { return x[0] === k; })[0]; return d ? d[1] : k; }).join('·');
      return '잡음(' + names + ') 확인 → 전극·리드 점검 후 재측정(깨끗한 파형 확보)';
    }
    if (S.artifact === 'lead_swap') return '사지 유도 좌우 바뀜(RA·LA) 확인 → 재부착·재기록(깨끗한 파형 확보)';
    return '양호 — 잡음 없음 · 깨끗한 파형';
  }
  function reportDesc() {
    if (!isAbnormal()) return '특이 소견 없음 — 정상 동리듬(NSR)으로 기록, 대상자에게 설명';
    return '이상 소견(' + RHYTHM_LABEL[S.rhythm] + ') — 담당 의료진에게 즉시 보고' + (S.times.reported ? ' (' + S.times.reported + ')' : '');
  }
  function recordHTML() {
    var r = S.record, p = S.patient;
    var RCHECKS = recordChecks();
    var doneN = r.checks.filter(Boolean).length;
    var h = '<div class="ecg-cover" id="ecg-rec-cover"><div class="ecg-record">' +
      '<div class="ecg-rec-hd"><b>🗒 간호기록지 · 12유도 심전도(ECG) 부착</b><span class="stamp">' + stampText() + '</span><button type="button" class="x" data-act="ecg-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;color:#24383c;">×</button></div>' +
      '<div class="ecg-rec-body">' +
        '<div class="ecg-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="ecg-rec-cc"><span>주호소(c.c)</span><b>' + esc(ccLine()) + '</b></div>' +
        '<div class="ecg-rec-sec"><div class="lb">12유도 심전도 기록 <em>직접 확인·수행한 내용</em></div><div class="ecg-rec-grid">' +
          '<div class="ecg-rec-field"><span>처방 · 진단</span><b>' + esc(rxSummary()) + ' · ' + esc(p.dx) + '</b></div>' +
          '<div class="ecg-rec-field"><span>측정 시각</span><b>' + esc(S.times.measured || '—') + '</b></div>' +
          '<div class="ecg-rec-field"><span>적응증</span><b>' + esc(p.cc) + '</b></div>' +
          '<div class="ecg-rec-field"><span>기록 조건 (속도 · 감도)</span><b>25mm/s · 10mm/mV</b></div>' +
          '<div class="ecg-rec-field"><span>리듬 · 심박수</span><b>' + esc(RHYTHM_LABEL[S.rhythm]) + (S.hr ? ' · ' + S.hr + '회/분' : ' · HR 측정 불가') + '</b></div>' +
          '<div class="ecg-rec-field"><span>파형 품질</span><b>' + esc(qualityDesc()) + '</b></div>' +
          '<div class="ecg-rec-field"><span>유도 부착</span><b>사지 RA·LA·RL·LL + 흉부 V1~V6 정확 부착</b></div>' +
          '<div class="ecg-rec-field"><span>이상 소견 보고 여부</span><b>' + esc(reportDesc()) + '</b></div>' +
          '<div class="ecg-rec-field"><span>대상자 반응</span><b>' + esc(respTextOf()) + '</b></div>' +
          '<div class="ecg-rec-field"><span>마무리</span><b>전극 제거 · 전극 젤·피부 닦기 · 물과 비누로 손위생(6단계)</b></div>' +
        '</div></div>' +
        '<div class="ecg-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RCHECKS.length + '</em></div><div class="ecg-rec-checks">';
    RCHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="ecg-rec-check' + (on ? ' on' : '') + '" data-act="ecg-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="ecg-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="ecg-rec-resps">';
    recordRespList().forEach(function (t) { h += '<button type="button" class="ecg-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="ecg-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="ecg-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="ecg-rec-note" id="ecg-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="ecg-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="ecg-rec-submit"' + (doneN === RCHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var h = '<div class="ecg-cover" id="ecg-res-cover"><div class="ecg-result">' +
      '<div class="ecg-res-top">' +
        '<div class="ecg-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="ecg-res-title"><div class="k">확장 임상 술기 21번 · 12유도 심전도(ECG) 부착</div><h2>21 12유도 심전도(ECG) 부착</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="ecg-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="ecg-res-body">' +
        '<div class="ecg-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="ecg-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="ecg-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="ecg-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="ecg-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="ecg-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      '<div class="ecg-res-ft"><button type="button" class="retry" data-act="ecg-retry">다시 연습하기</button><button type="button" class="exit" data-act="ecg-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="ecg-cover ecg-exitcover" id="ecg-exitcover"><div class="ecg-exitcard" role="dialog" aria-modal="true" aria-labelledby="ecg-exit-title">' +
      '<div class="ecg-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="ecg-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="ecg-exit-actions"><button type="button" class="stay" data-act="ecg-exit-stay">계속 연습</button><button type="button" class="leave" data-act="ecg-exit-leave">나가기</button></div>' +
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
    var __hi = M.refs.fx.querySelector('#ecg-hyg-img');
    if (__hi) {
      if (__hi.complete && __hi.naturalWidth === 0) { if (__hi.parentNode) __hi.parentNode.classList.add('hyg-img-failed'); }
      __hi.addEventListener('error', function () { if (__hi.parentNode) __hi.parentNode.classList.add('hyg-img-failed'); });
    }
  }
})();
