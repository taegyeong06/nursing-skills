/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.57.0 — 16번 말초산소포화도(Pulse oximeter) 측정과 심전도 모니터(EKG monitor) 적용 「2D 벡터 황금 엔진」(NS_EKGSIM)
   ─ v2.57.0 직접 조작형 전면 개편: 본 실습 2~10단계 9/9 = 실제 조작(문지름·드래그·드롭·홀드·슬라이더·캘리퍼) + 배경 일러스트 1:1 실측 좌표.
   ─ 1) 물품 준비(카트 — 맥박산소측정기·심전도 모니터 본체·EKG 케이블(3/5리드)·일회용 전극 패드·알코올 스왑·마른 거즈·아세톤(매니큐어 제거용)·손소독제·간호기록지 + 함정: 젖은 재사용 전극 패드·Foley 카테터·일반 면도날)
      → 2) 손위생(파란 원 6단계 문지름) + 개방형 질문 버블(폐쇄형 함정 −2) + 입원팔찌를 처방지로 드래그 대조 + 목적·절차 설명 0.9초 홀드 + 커튼 핫스팟
      → 3) SpO₂ 측정 부위 점검·준비 — 커프·IV 없는 오른손 핫스팟(커프 팔 함정 −2) + 아세톤 솜으로 손톱 문질러 매니큐어 제거 + 말초 순환·부종·움직임 핫스팟 3개
      → 4) SpO₂ 센서 부착 & 수치·파형 확인 — 기기 전원 버튼 탭 → 센서 프로브를 손가락 끝으로 드래그 → 0.9초 홀드로 Pleth·수치 확인 → (SpO₂ < 94% 저산소 분기: 기도 개방·반좌위·산소 공급 준비·의사 보고 + 함정) → 주의점 3개 버블
      → 5) 심전도 전극 부착 부위 피부 준비 — 피부 확인 핫스팟 → 알코올 스왑을 RA·LA·LL 부위에 문지름(3구역) → 마른 거즈로 문질러 건조(3구역) → 클리퍼로 털 정리(일반 면도날 −2)
      → 6) 전극 위치 부착 — 트레이의 RA(흰색)·LA(검정)·LL(빨강) 전극을 가슴의 정확한 위치(우측 쇄골 하방·좌측 쇄골 하방·좌측 하부 늑골)로 드래그 (유방·흉골·V 유도 자리 함정 −2)
      → 7) 리드 케이블 연결 & 모니터 설정 — 색상별 리드 커넥터를 모니터 포트로 드래그 → 전원 버튼 탭 → 유도 슬라이더 Lead II → 파형 잡음(아티팩트) 시 전극 접촉·움직임 점검(두드리기·그대로 진행 −2) → (분리 분기: 분리된 LA 리드를 포트로 다시 드래그)
      → 8) EKG 파형 판독 — 모니터 화면의 R파 캘리퍼를 다음 R파 정점까지 드래그(HR 측정) → 리듬 라벨을 화면으로 드래그(오답 −2) → 이상 시 즉시 의식·맥박 사정·의사 보고·지속 관찰 (알람 끄고 무시 −2)
      → 9) 알람 범위 설정 — HR 상한·HR 하한·SpO₂ 하한 슬라이더를 목표 범위로 드래그 + 알람 ON 버튼 탭(음소거 OFF −2) + 경고음 설명 0.9초 홀드
      → 10) 정리·이상 증상 교육·대상자 안전·마무리 손위생 — 이불 정리 핫스팟 · 케이블 정리 핫스팟 · 이상 증상 교육 0.9초 홀드 · 호출벨/침상 낮추기 핫스팟 + 마무리 손위생 문지름
      → 11) 간호기록지(주호소 c.c·~을 호소함·본명 0건·SpO₂ %/부위·EKG 리듬/HR/Lead II·알람 설정·대상자 반응·scrollTop 보존) → 성적표
   ─ 모든 선택자 .ekg-root 하위 스코프 격리 · html[data-ekgsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var VERSION = '2.57.0';
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'check', tag: '손위생·대상자 확인·목적 설명·커튼' },
    { id: 'site', tag: 'SpO₂ 측정 부위 점검·준비' },
    { id: 'spo2', tag: 'SpO₂ 센서 부착·수치·파형 확인' },
    { id: 'skinprep', tag: '심전도 전극 부위 피부 준비' },
    { id: 'electrodes', tag: '전극 위치 부착 (RA·LA·LL)' },
    { id: 'lead', tag: '리드 케이블 연결·모니터 설정 (Lead II)' },
    { id: 'rhythm', tag: 'EKG 파형 판독·HR·리듬 확인' },
    { id: 'alarm', tag: '알람 범위 설정 (HR/SpO₂)' },
    { id: 'finish', tag: '정리·이상 증상 교육·마무리 손위생' },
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
  /* OSCE 16번 10케이스 — 각 케이스의 SpO₂·HR 범위와 리듬(사이트 osce-data.js·osce-scenario-data.js 16번 케이스 일치) */
  var CASE_MAP = {
    'monitor-pneumonia':    { hr: [104, 124], spo2: [86, 91], rhythm: 'sinus_tachy', note: '폐렴·저산소증' },
    'monitor-postop-brady': { hr: [52, 66],  spo2: [89, 93], rhythm: 'sinus_brady', note: '수술 후 호흡억제·서맥' },
    'mon-peds-asthma':      { hr: [118, 142], spo2: [88, 92], rhythm: 'sinus_tachy', note: '소아 천식 발작' },
    'mon-copd-elderly':     { hr: [92, 110], spo2: [87, 91], rhythm: 'nsr', note: 'COPD 급성 악화 — 목표 SpO₂ 88~92%' },
    'mon-postop-hypoxia':   { hr: [92, 112], spo2: [89, 93], rhythm: 'nsr', note: '수술 후 저산소증' },
    'mon-chest-pain':       { hr: [92, 112], spo2: [94, 97], rhythm: 'st_elev', note: '급성 관상동맥증후군 — ST분절 상승' },
    'mon-pregnant-dyspnea': { hr: [92, 110], spo2: [93, 96], rhythm: 'nsr', note: '임신 후기 호흡곤란' },
    'mon-isolation-covid':  { hr: [94, 112], spo2: [88, 92], rhythm: 'nsr', note: '격리 대상자·저산소증' },
    'mon-elderly-afib':     { hr: [118, 150], spo2: [94, 97], rhythm: 'afib', note: '심방세동(빈맥)' },
    'mon-routine-ward':     { hr: [68, 92],  spo2: [95, 98], rhythm: 'nsr', note: '입원 환자 정기 모니터' }
  };
  /* 리드 분리(lead-off) 분기 — 해당 OSCE 케이스에서 잡음 점검 후 LA 리드가 분리되어 재연결 드래그 필요 */
  var DISCONN_CASES = { 'mon-postop-hypoxia': 'la', 'mon-isolation-covid': 'la' };
  var RHYTHM_LABEL = {
    nsr: '정상 동율동(NSR)', sinus_tachy: '동성 빈맥', sinus_brady: '동성 서맥',
    afib: '심방세동(AFib)', st_elev: 'ST분절 상승(급성 심근경색 의심)', vf: '심실세동(VF)'
  };
  var RHYTHM_OPTS = [
    ['nsr', '정상 동율동(NSR)'], ['sinus_tachy', '동성 빈맥'], ['sinus_brady', '동성 서맥'],
    ['afib', '심방세동(AFib)'], ['st_elev', 'ST분절 상승'], ['vf', '심실세동(VF)']
  ];
  var RHYTHM_ACT = {
    nsr: '',
    sinus_tachy: '동성 빈맥 확인 — 활력징후·의식을 확인하고 유발 요인(저산소·발열·통증)을 사정해 담당 의사에게 보고함',
    sinus_brady: '서맥 확인 — 즉시 의식·맥박 사정 후 담당 의사에게 보고하고 응급 대응을 준비함',
    afib: '심방세동(불규칙 빈맥) 확인 — 즉시 담당 의사에게 보고하고 활력징후·의식 지속 관찰함',
    st_elev: 'ST분절 상승(흉통) 확인 — 즉시 의료진 호출·12유도 ECG·산소·정맥로 준비 후 처치 경과 기록함',
    vf: '심실세동 확인 — 즉시 심폐소생술·제세동 준비 및 의료진 호출'
  };
  var PREP_REQ = ['맥박산소측정기(본체·케이블·센서)', '심전도 모니터 본체', 'EKG 케이블(3/5리드)', '일회용 전극 패드', '알코올 스왑(피부 소독)', '마른 거즈(건조용)', '아세톤(매니큐어 제거용)', '손소독제', '간호기록지'];
  var PREP_TRAPS = [
    ['젖은·재사용 전극 패드', '젖은 패드는 접착·전도가 되지 않고, 재사용 패드는 감염·접촉 불량 위험이 있어요 — 새 일회용 전극 패드를 사용합니다 (−2)'],
    ['Foley 카테터(도뇨관)', '도뇨관은 이 술기(SpO₂ 측정·심전도 모니터 적용)와 관련 없는 물품이에요 (−2)'],
    ['일반 면도날', '전극 부위 털은 전기 클리퍼(면도기)로 정리합니다 — 일반 면도날은 피부 손상·상처로 전극 접촉을 방해해요 (−2)']
  ];
  var PREP_SLOTS = [
    [0.292, 0.225], [0.380, 0.225], [0.467, 0.225], [0.555, 0.225], [0.642, 0.225], [0.730, 0.225],
    [0.292, 0.660], [0.380, 0.660], [0.467, 0.660], [0.555, 0.660], [0.642, 0.660], [0.730, 0.660]
  ];
  var SITE_PERI = [
    ['color', '손끝 색·온도·모세혈관 재충전'],
    ['edema', '부종(손가락·손등) 확인'],
    ['motion', '손가락 움직임·떨림 확인']
  ];
  var SPO2_CAUT = [
    ['move', '팔을 많이 움직이지 않도록 설명'],
    ['light', '강한 외부 빛이 센서에 비치지 않도록 설명'],
    ['report', '손가락 통증·습기 차면 바로 보고하도록 설명']
  ];
  var LOW_ACT = [
    ['airway', '기도 개방 (두부 후굴·턱 들기)'],
    ['fowler', '반좌위 (상체 30~45°)'],
    ['o2', '산소 공급 준비 (처방·유량 확인)'],
    ['report', '담당 의사에게 즉시 보고']
  ];
  var ELEC_LIST = [
    ['ra', 'RA 전극(흰색)', '우측 쇄골 하방'],
    ['la', 'LA 전극(검정)', '좌측 쇄골 하방'],
    ['ll', 'LL 전극(빨강)', '좌측 하부 늑골(5번째 늑간 중심액와선)']
  ];
  var ELEC_TRAP_MSG = {
    v1: '그 자리는 5리드의 흉부 유도(V) 자리입니다 — 3리드(RA·LA·LL)는 사지유도 위치에 부착합니다 (−2)',
    v2: '그 자리는 흉부 유도(V) 자리입니다 — 3리드(RA·LA·LL)는 사지유도 위치에 부착합니다 (−2)',
    breast: '좌측 유방 위는 유방 조직이 있어 전극 접촉이 불안정합니다 — 유방·뼈 돌출부를 피해 부착해야 합니다 (−2)',
    sternum: '흉골 정중앙은 뼈 돌출부라 전극이 밀착되지 않습니다 — 뼈 돌출부를 피해 부착해야 합니다 (−2)'
  };
  var LEAD_MODES = ['Lead I', 'Lead II', 'Lead III', 'V1 (흉부 유도)'];
  var ALARM_TGT = { hrhi: [115, 125, 120], hrlo: [45, 55, 50], spo2lo: [88, 92, 90] };
  var FIN_ROWS = [
    ['cable', '측정 기계 줄(케이블)이 당기지 않도록 정리'],
    ['gown', '환의·이불 정리 · 편안한 자세'],
    ['edu', '이상 증상 교육 — 흉통·호흡곤란·어지럼·전극 부착부 가려움/발진 시 즉시 알림'],
    ['safety', '대상자 안전 — 침상 낮추기 · 호출벨 손 닿는 곳']
  ];
  var RECORD_RESPS_UI = [
    '정상 동율동(NSR) 확인 — 특이 증상 없이 측정·모니터 적용을 협조적으로 수행함',
    'SpO₂ 저하 확인 — 기도 개방·반좌위·산소 공급 준비 후 담당 의사에게 즉시 보고함',
    '서맥 확인 — 즉시 의식·맥박 사정 후 담당 의사에게 보고하고 응급 대응을 준비함',
    '동성 빈맥 확인 — 활력징후·의식 확인 후 유발 요인 사정·담당 의사 보고함',
    '심방세동(불규칙 빈맥) 확인 — 즉시 담당 의사에게 보고하고 활력징후·의식 지속 관찰함',
    'ST분절 상승(흉통) 확인 — 즉시 의료진 호출·12유도 ECG·산소·정맥로 준비함',
    '전극 부착부 가려움·불편감 호소 — 원인 확인·위치 조정 후 안내함',
    '대상자에게 손위생·이상 증상 보고 기준을 안내함'
  ];

  /* ═══════════════════════════════════════════════════════════════
     배경 일러스트 1:1 실측 좌표 (990×605 viewBox 단위)
     · ekg_supplies.webp  : 물품 카트 · 처방지(clipboard 735~870 × 290~385) · 모니터(505~663 × 30~212) · 손소독제(733~822 × 127~296)
     · ekg_spo2_sensor.webp: 혈압 커프 팔(280~410 × 50~140, IV 440~500) · 오른손 손등(300~560 × 340~540)·손톱(420·480·540 × 500·490·465) · 센서 프로브(480~635 × 345~435) · 측정기(765~930 × 400~520, 버튼 815,474)
     · ekg_electrodes.webp : RA 패드(368,277) · LA 패드(602,197) · LL 패드(692,375) · V 유도 자리(562,292)·(388,468) · 유방(650,305) · 흉골(475,285)
     · ekg_monitor_lead2.webp: 포트 흰(270,195)·검(273,238)·빨강(274,288) · 화면(362~668 × 122~382) · 종/전원 버튼(610,392) · 노브(665,388)
     ═══════════════════════════════════════════════════════════════ */
  var ZS = {
    check: { open: [600, 68], trap: [850, 68], curtain: [855, 240], band: [920, 360], rx: [800, 340] },
    site: {
      arm: [438, 128], hand: [342, 392], nail: [478, 487, 80, 46],
      acet: [878, 130], leave: [640, 150],
      peri: { color: [490, 245], edema: [640, 120], motion: [845, 245] }
    },
    spo2: {
      power: [816, 474], probe: [640, 135], finger: [553, 388], wrist: [318, 360],
      low: { airway: [520, 72], fowler: [830, 72], o2: [520, 196], report: [830, 196], trap: [680, 312] },
      caut: { move: [560, 72], light: [640, 190], report: [650, 310] }
    },
    skin: {
      inspect: [500, 420], swab: [884, 470], gauze: [884, 470],
      zones: { ra: [372, 277, 46], la: [602, 197, 46], ll: [692, 375, 46] },
      hair: [880, 330], razor: [852, 440]
    },
    elec: {
      pads: { ra: [368, 277], la: [602, 197], ll: [692, 375] },
      traps: { v1: [562, 292], v2: [388, 468], breast: [650, 305], sternum: [475, 285] }
    },
    lead: {
      ports: { ra: [270, 195], la: [273, 238], ll: [274, 288] },
      power: [610, 392],
      noise: { check: [520, 450], hit: [835, 450], pass: [520, 552] },
      disc: [884, 185]
    },
    rhythm: {
      dropX: 366, dropY: 128, dropW: 300, dropH: 252,
      calLeft: [432, 190], abn: { check: [470, 505], report: [660, 512], watch: [850, 505], trap: [660, 392] }
    },
    alarm: { on: [610, 392], off: [665, 388] },
    finish: { gown: [210, 548], cable: [700, 486], edu: [590, 70], safety: [860, 330] }
  };
  /* 모니터 화면 오버레이(동적 파형) — 화면 베젤 안쪽 */
  var SCR = { x: 366, y: 128, w: 300, h: 252 };

  /* ── SVG 아이콘 (48×48, 통일 외곽선) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'spo2dev': return '<svg viewBox="0 0 48 48"><rect x="12" y="8" width="24" height="30" rx="5" ' + f('#ffffff') + o + '/><rect x="16" y="13" width="16" height="11" rx="2.5" ' + f('#17364d') + ' stroke="#17364d" stroke-width="1.6"/><text x="24" y="21.4" text-anchor="middle" font-size="8.4" font-weight="800" fill="#ff6b81" stroke="none">98</text><circle cx="19" cy="30" r="2.4" ' + f('#9fd0f5') + o + '/><circle cx="29" cy="30" r="2.4" ' + f('#9fd0f5') + o + '/><path d="M24 38 v4" fill="none" ' + o + '/></svg>';
      case 'ekgmon': return '<svg viewBox="0 0 48 48"><rect x="6" y="10" width="36" height="25" rx="4" ' + f('#ffffff') + o + '/><rect x="10" y="14" width="28" height="17" rx="2" ' + f('#17364d') + ' stroke="#17364d" stroke-width="1.4"/><path d="M12 24 h4 l2 -5 l2 9 l2 -7 l2 3 h4 l2 -5 l2 9 l2 -7 l2 3 h6" fill="none" stroke="#4fe3a1" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><path d="M18 40 h12 M24 35 v5" fill="none" ' + o + '/></svg>';
      case 'cable': return '<svg viewBox="0 0 48 48"><path d="M8 34 C16 14 26 44 36 20" fill="none" ' + o + '/><circle cx="8" cy="34" r="4" ' + f('#ffffff') + o + '/><circle cx="36" cy="18" r="4" ' + f('#d8435f') + o + '/><circle cx="24" cy="28" r="4" ' + f('#24383c') + o + '/></svg>';
      case 'pad': return '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="14" ' + f('#f4f9fd') + o + '/><circle cx="24" cy="24" r="7" ' + f('#dbeaf6') + ' stroke="#7fa3c2" stroke-width="2"/><path d="M24 6 v5" fill="none" ' + o + '/></svg>';
      case 'swab': return '<svg viewBox="0 0 48 48"><rect x="8" y="18" width="20" height="16" rx="3" ' + f('#e9f2f7') + o + '/><path d="M28 22 l10 -4 v14 l-10 -4 z" ' + f('#cfe5f8') + o + '/><path d="M12 24 h10 M12 29 h7" stroke="#7fa3c2" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'gauze': return '<svg viewBox="0 0 48 48"><rect x="9" y="13" width="30" height="22" rx="4" ' + f('#ffffff') + o + '/><path d="M14 19 h20 M14 24 h20 M14 29 h20 M19 16 v16 M24 16 v16 M29 16 v16" stroke="#bcd4e6" stroke-width="1.5"/></svg>';
      case 'acetone': return '<svg viewBox="0 0 48 48"><rect x="17" y="14" width="14" height="26" rx="4" ' + f('#fff1cf') + o + '/><rect x="20" y="10" width="8" height="6" rx="1.5" ' + f('#c9d6e2') + o + '/><rect x="19" y="21" width="10" height="11" rx="2" ' + f('#ffffff') + ' stroke="#7fa3c2" stroke-width="1.6"/><path d="M21 27 h6" stroke="#c9811f" stroke-width="2"/></svg>';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="17" y="18" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="23" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 18 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'wetpad': return '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="14" ' + f('#cfe0ec') + o + '/><path d="M17 30 c3 -7 8 -9 14 -11" fill="none" stroke="#4f9be0" stroke-width="2.4" stroke-linecap="round"/><path d="M12 11 l24 26 M36 11 l-24 26" stroke="#d8435f" stroke-width="3" stroke-linecap="round"/></svg>';
      case 'foley': return '<svg viewBox="0 0 48 48"><path d="M14 12 c8 6 8 20 20 24" fill="none" ' + o + '/><circle cx="14" cy="12" r="5" ' + f('#fff3c4') + o + '/><rect x="30" y="30" width="12" height="9" rx="3" ' + f('#dbeaf6') + o + '/><path d="M12 13 l10 20" stroke="#d8435f" stroke-width="3" stroke-linecap="round"/></svg>';
      case 'razor': return '<svg viewBox="0 0 48 48"><path d="M10 34 l18 -18 l6 6 l-18 18 z" ' + f('#e3e8ec') + o + '/><path d="M28 16 l6 -6 l6 6 l-6 6" ' + f('#9fb4c6') + o + '/><path d="M14 30 l4 4" stroke="#d8435f" stroke-width="2.4" stroke-linecap="round"/></svg>';
      case 'band': return '<svg viewBox="0 0 48 48"><rect x="6" y="15" width="36" height="18" rx="6" ' + f('#eef7ff') + o + '/><circle cx="14" cy="24" r="3.2" ' + f('#9fd0f5') + o + '/><path d="M21 21 h16 M21 27 h10" ' + o + '/></svg>';
      case 'probe': return '<svg viewBox="0 0 48 48"><rect x="8" y="16" width="22" height="16" rx="5" ' + f('#f4f9fd') + o + '/><circle cx="30" cy="24" r="8" ' + f('#cfe5f8') + o + '/><path d="M8 24 h6 M30 32 c6 6 10 8 14 8" fill="none" ' + o + '/></svg>';
      case 'elecRa': return '<svg viewBox="0 0 48 48"><circle cx="24" cy="22" r="14" ' + f('#ffffff') + o + '/><circle cx="24" cy="22" r="6" ' + f('#eef3f7') + ' stroke="#9fb4c6" stroke-width="2"/><rect x="15" y="36" width="18" height="8" rx="3" ' + f('#ffffff') + o + '/></svg>';
      case 'elecLa': return '<svg viewBox="0 0 48 48"><circle cx="24" cy="22" r="14" ' + f('#ffffff') + o + '/><circle cx="24" cy="22" r="6" ' + f('#eef3f7') + ' stroke="#9fb4c6" stroke-width="2"/><rect x="15" y="36" width="18" height="8" rx="3" ' + f('#24383c') + o + '/></svg>';
      case 'elecLl': return '<svg viewBox="0 0 48 48"><circle cx="24" cy="22" r="14" ' + f('#ffffff') + o + '/><circle cx="24" cy="22" r="6" ' + f('#eef3f7') + ' stroke="#9fb4c6" stroke-width="2"/><rect x="15" y="36" width="18" height="8" rx="3" ' + f('#d8435f') + o + '/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    var n = String(name || '');
    if (/젖은/.test(n)) return 'wetpad';
    if (/Foley/.test(n)) return 'foley';
    if (/면도날/.test(n)) return 'razor';
    if (/맥박산소/.test(n)) return 'spo2dev';
    if (/심전도 모니터/.test(n)) return 'ekgmon';
    if (/EKG 케이블/.test(n)) return 'cable';
    if (/전극 패드/.test(n)) return 'pad';
    if (/알코올/.test(n)) return 'swab';
    if (/거즈/.test(n)) return 'gauze';
    if (/아세톤/.test(n)) return 'acetone';
    if (/손소독/.test(n)) return 'gelbottle';
    if (/간호기록지/.test(n)) return 'record';
    if (/RA 전극/.test(n)) return 'elecRa';
    if (/LA 전극/.test(n)) return 'elecLa';
    if (/LL 전극/.test(n)) return 'elecLl';
    return 'box';
  }
  function itemIcon(k) {
    if (k === 'band') return 'band';
    if (k === 'probe') return 'probe';
    if (k === 'swab' || k === 'acetone') return 'acetone';
    if (k === 'gauze') return 'gauze';
    if (k === 'caliper') return 'box';
    if (/^lead|^disc/.test(k)) return 'cable';
    if (k === 'ra') return 'elecRa'; if (k === 'la') return 'elecLa'; if (k === 'll') return 'elecLl';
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
    var p = { name: '박OO', sex: '남', age: 66, regNo: '20261224', birth: '1960-05-14', room: '내과병동 305호', dx: '호흡곤란, 산소포화도 측정 및 심전도 모니터링 대상자', cc: '숨이 차고 가슴이 답답해요… 산소가 부족한 건가요?' };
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
  function rxSummary() {
    var t = S; if (!t) return '';
    var ord = ''; try { ord = String((t.emr && t.emr.order) || '').trim(); } catch (e) {}
    if (!ord) ord = '말초산소포화도(SpO₂) 측정 · 심전도 모니터(EKG) 적용';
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
  function newCheck() { return { openQ: '', trapClosed: false, matched: false, explained: false, curtain: false }; }
  function newSite() { return { side: '', sideOk: false, nailScrub: 0, nailOk: false, leaveTrap: false, peri: { color: false, edema: false, motion: false } }; }
  function newSpo2() { return { power: false, probe: false, siteOk: false, measured: false, lowAct: { airway: false, fowler: false, o2: false, report: false }, lowTrap: false, caut: { move: false, light: false, report: false } }; }
  function newSkin() { return { inspect: false, swabOn: false, al: { ra: false, la: false, ll: false }, alProg: { ra: 0, la: 0, ll: 0 }, dryProg: { ra: 0, la: 0, ll: 0 }, dry: { ra: false, la: false, ll: false }, alcoholDone: false, dryDone: false, hair: false, wetTrap: false, razorTrap: false }; }
  function newElec() { return { placed: { ra: false, la: false, ll: false }, wrong: [] }; }
  function newLead() { return { connected: { ra: false, la: false, ll: false }, power: false, mode: 0, modeOk: false, artifact: false, noiseOk: false, disconnected: '', reconnected: false, hitTrap: false }; }
  function newRhythm() { return { calX: 0, calInit: false, calOk: false, measHr: 0, rhPick: '', rhOk: false, abnAct: { check: false, report: false, watch: false } }; }
  function newAlarm() { return { hrhi: 100, hrlo: 60, spo2lo: 85, rows: { hrhi: false, hrlo: false, spo2lo: false, alarmon: false, edu: false }, alarmOff: false }; }
  function newFinish() { return { rows: { cable: false, gown: false, edu: false, safety: false } }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }
  function recordChecks() {
    return [
      '손위생(6단계) 후 개방형 질문과 입원팔찌↔처방 대조로 대상자를 확인하고 목적·절차 설명 후 커튼(프라이버시)을 닫았다',
      'SpO₂ 측정 부위를 확인했다 — 혈압 커프·정맥주사(IV) 없는 반대쪽 손(오른손), 말초 순환·부종·손 움직임 확인, 매니큐어(네일아트) 제거',
      '맥박산소측정기 전원·센서 발광 확인 후 손가락 끝에 부착해 Pleth 파형 안정과 SpO₂를 확인하고 주의점(팔 움직임·강한 빛·통증/습기 시 보고)을 설명했다',
      'SpO₂ 저하(저산소) 시 기도 개방·반좌위·산소 공급 준비·담당 의사 보고를 시행했다 (정상이면 정상 범위 확인)',
      '심전도 전극 부착 전 피부를 알코올 스왑으로 닦고 마른 거즈로 완전히 건조(털 많은 부위는 클리퍼 정리, 젖은 피부·로션 위 부착 금지)',
      '전극을 정확한 위치에 부착했다 — RA(우측 쇄골 하방·흰색) · LA(좌측 쇄골 하방·검정) · LL(좌측 5번째 늑간 중심액와선/좌측 하부 늑골·빨간색)',
      '리드 케이블을 연결하고 모니터 전원을 켜 Lead II를 설정했으며, 잡음 시 전극 접촉·대상자 움직임을 점검했다',
      'EKG 파형으로 HR·리듬을 확인했다 — 부정맥·ST 변화 시 즉시 의식·맥박 사정·담당 의사 보고(알람 끄고 무시하지 않음)',
      'HR·SpO₂ 알람 범위를 설정하고 알람 ON을 유지했으며, 케이블·환의 정리·이상 증상(흉통/호흡곤란/전극 가려움) 교육·마무리 손위생을 시행했다'
    ];
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '박OO(남/66). 호흡곤란. 말초산소포화도(SpO₂) 측정과 심전도 모니터(EKG)를 적용하세요.';
    var pt = parsePatient(rxText, boot);
    var caseId = '';
    try { caseId = String((boot && boot.osceCase && boot.osceCase.id) || '').split('|')[0]; } catch (e) {}
    var emr = (boot && boot.osceCase && boot.osceCase.emr) || null;
    var cs = CASE_MAP[caseId] || null;
    var v = (boot && boot.vitals) || null;
    var hr = v && Number(v.hr) ? Math.round(Number(v.hr)) : (cs ? Math.round((cs.hr[0] + cs.hr[1]) / 2) : 78);
    var sv = v && Number(v.spo2) ? Math.round(Number(v.spo2)) : (cs ? Math.round((cs.spo2[0] + cs.spo2[1]) / 2) : 97);
    var rhythm = cs ? cs.rhythm : 'nsr';
    if (rhythm === 'nsr' && hr > 100) rhythm = 'sinus_tachy';
    if (rhythm === 'nsr' && hr < 60) rhythm = 'sinus_brady';
    if (rhythm === 'sinus_tachy' && hr <= 100) rhythm = 'nsr';
    var hypoxic = sv < 94;
    var abn = rhythm !== 'nsr';
    var st = {
      id: 16, name: '16 말초산소포화도 측정과 심전도 모니터 적용', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 780, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }), stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; }),
      patient: pt, rxText: rxText, emr: emr, caseId: caseId, caseNote: cs ? cs.note : '',
      hr: hr, spo2val: sv, rhythm: rhythm, hypoxic: hypoxic, abn: abn,
      items: buildItems(), prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false,
      hygList: { main: newHyg(), fin: newHyg() },
      check: newCheck(), site: newSite(), spo2St: newSpo2(), skin: newSkin(), elec: newElec(), lead: newLead(), rhythmSt: newRhythm(), alarm: newAlarm(), finish: newFinish(), record: newRecord(),
      armed: null, drag: null, hold: null, holdP: {}, done: false, result: null, lastStepAt: Date.now(), _once: {}
    };
    st.discCase = DISCONN_CASES[caseId] || '';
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
    var d = document.createElement('div'); d.className = 'ekg-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.ekg-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (assets/ekg/*.webp + assets/iv/cart_scene.webp)
     ═══════════════════════════════════════════════════════════════ */
  function ekgimg(href, x, y, w, h, fit) {
    return '<image href="assets/ekg/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"' + (fit ? ' preserveAspectRatio="xMidYMid meet"' : ' preserveAspectRatio="none"') + '/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function ekgSceneImg(file) {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ekgimg(file, 0, 0, 990, 605);
  }
  function svgDefs() {
    return '<defs>' +
      '<linearGradient id="ekgCardG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e3f0fb"/><stop offset="1" stop-color="#cfe5f8"/></linearGradient>' +
      '</defs>';
  }
  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }
  function suppliesScene() { return ekgSceneImg('ekg_supplies.webp'); }
  function spo2Scene() { return ekgSceneImg('ekg_spo2_sensor.webp'); }
  function electrodeScene() { return ekgSceneImg('ekg_electrodes.webp'); }
  function monitorScene() { return ekgSceneImg('ekg_monitor_lead2.webp'); }

  /* ═══════════════════════════════════════════════════════════════
     직접 조작 프리미티브 — 핫스팟 · 드래그 아이템 · 드롭존 · 문지름 · 홀드 · 슬라이더 · 함정
     ═══════════════════════════════════════════════════════════════ */
  function bubInner(icn, title, sub) { return '<span class="ekg-bic">' + icn + '</span><span class="ekg-blb"><b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>'; }
  function dhot(act, k, x, y, inner, cls, aria, hold) {
    var st = 'left:' + pct(x, FW) + ';top:' + pct(y, FH) + ';';
    var attrs = (act ? ' data-act="' + act + '"' : '') + (k != null ? ' data-k="' + k + '"' : '') + (hold ? ' data-hold="' + hold + '"' : '');
    return '<button type="button" class="ekg-dhot ' + (cls || '') + '" style="' + st + '"' + attrs + ' aria-label="' + esc(aria || '') + '">' + inner + (hold ? '<span class="ekg-hmini"><i id="ekg-hm-' + hold + '"></i></span>' : '') + '</button>';
  }
  function spot(act, k, x, y, label, sub, cls, aria, hold) {
    var inner = '<span class="ekg-spotring"></span><span class="ekg-spotlb"><b>' + esc(label) + '</b>' + (sub ? '<em>' + esc(sub) + '</em>' : '') + '</span>';
    return dhot(act, k, x, y, inner, 'ekg-spot ' + (cls || ''), aria || label, hold);
  }
  function ditem(k, x, y, icon, lb, cls) {
    var st = 'left:' + pct(x, FW) + ';top:' + pct(y, FH) + ';';
    return '<button type="button" class="ekg-ditem ' + (cls || '') + '" style="' + st + '" data-drag="' + k + '">' + '<span class="di-ic">' + ic(icon) + '</span>' + '<span class="di-lb">' + esc(lb) + '</span></button>';
  }
  function dzone(act, k, x, y, r, lbt, cls) {
    var st = 'left:' + pct(x, FW) + ';top:' + pct(y, FH) + ';width:' + pct(r * 2, FW) + ';height:' + pct(r * 2, FH) + ';';
    return '<button type="button" class="ekg-dzone ' + (cls || '') + '" style="' + st + '" data-act="' + act + '" data-k="' + k + '"><span class="lbt">' + lbt + '</span></button>';
  }
  function dscrub(x, y, rx, ry, key, inner, cls) {
    var st = 'left:' + pct(x, FW) + ';top:' + pct(y, FH) + ';width:' + pct(rx * 2, FW) + ';height:' + pct(ry * 2, FH) + ';';
    return '<div class="ekg-scrubzone ' + (cls || '') + '" data-scrub="' + key + '" style="' + st + '"><span class="ekg-scrub-lb">' + inner + '</span></div>';
  }
  function holdBtn(key, label, small, id, cls) {
    return '<button type="button" class="ekg-holdbtn ' + (cls || '') + '" data-hold="' + key + '"' + (id ? ' id="' + id + '"' : '') + '><b>' + esc(label) + '</b>' + (small ? '<small>' + esc(small) + '</small>' : '') + '<span class="hbar"><i id="ekg-hb-' + key + '-bar"></i></span></button>';
  }
  function sliderHTML(key, label, min, max, step, val, unit, ok, hint) {
    var t = (val - min) / (max - min) * 100;
    var disp = key === 'mode' ? LEAD_MODES[val] : String(val);
    return '<div class="ekg-slider' + (ok ? ' ok' : '') + '" id="ekg-sl-' + key + '" data-slider="' + key + '">' +
      '<div class="sl-hd"><b>' + esc(label) + '</b><em class="sl-val"><i id="ekg-slv-' + key + '">' + esc(disp) + '</i>' + esc(unit) + (ok ? ' ✓' : '') + '</em></div>' +
      '<div class="sl-track" id="ekg-sltrack-' + key + '" data-min="' + min + '" data-max="' + max + '" data-step="' + step + '" data-key="' + key + '"><i class="sl-fill" style="width:' + t.toFixed(1) + '%"></i><span class="sl-knob" style="left:' + t.toFixed(1) + '%"></span></div>' +
      (hint ? '<div class="sl-hint">' + esc(hint) + '</div>' : '') + '</div>';
  }

  /* ── 홀드 엔진 ── */
  var HOLD_NEED = { checkExplain: 0.9, measure: 0.9, alarmEdu: 0.9, finEdu: 0.9 };
  var HOLD_FAIL_MSG = { checkExplain: '0.9초 이상 누르고 있어야 설명이 완료돼요', measure: '0.9초 이상 누르고 있어야 Pleth·수치 확인이 완료돼요', alarmEdu: '0.9초 이상 누르고 있어야 설명이 완료돼요', finEdu: '0.9초 이상 누르고 있어야 이상 증상 교육이 완료돼요' };
  var HOLD_LOCK_MSG = { checkExplain: '이미 설명을 마쳤어요', measure: '먼저 전원을 켜고 센서를 손가락 끝에 부착하세요', alarmEdu: '먼저 알람 범위를 설정하세요', finEdu: '이미 이상 증상 교육을 마쳤어요' };
  function holdAllowed(k) {
    if (!S) return false;
    var id = curStep().id, c = S.check, sp = S.spo2St, al = S.alarm, fi = S.finish;
    if (k === 'checkExplain') return id === 'check' && !c.explained;
    if (k === 'measure') return id === 'spo2' && sp.power && sp.siteOk && !sp.measured;
    if (k === 'alarmEdu') return id === 'alarm' && !al.rows.edu;
    if (k === 'finEdu') return id === 'finish' && !fi.rows.edu;
    return false;
  }
  function holdDenied(k) { toast(HOLD_LOCK_MSG[k] || '지금은 누를 수 없어요', 'info'); }
  function holdRelease(silent) {
    if (!S || !S.hold) return;
    var k = S.hold.k; S.hold = null; S.holdP[k] = 0;
    var els = document.querySelectorAll('.ekg-holdbtn.holding, .ekg-dhot.holding');
    for (var ei = 0; ei < els.length; ei++) els[ei].classList.remove('holding');
    if (!silent) toast(HOLD_FAIL_MSG[k] || '꾹 누르고 있어야 진행돼요', 'info');
    instRefresh();
  }
  function updateHoldBars(k, frac) {
    var p = Math.round(clamp(frac, 0, 1) * 100);
    var b = document.getElementById('ekg-hb-' + k + '-bar'); if (b) b.style.width = p + '%';
    var m = document.getElementById('ekg-hm-' + k); if (m) m.style.width = p + '%';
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
    var c = S.check, sp = S.spo2St, al = S.alarm, fi = S.finish;
    S.hold = null; S.holdP[k] = 0;
    var els = document.querySelectorAll('.ekg-holdbtn.holding, .ekg-dhot.holding');
    for (var ei = 0; ei < els.length; ei++) els[ei].classList.remove('holding');
    if (k === 'checkExplain') { c.explained = true; fx('ok'); toast('대상자에게 SpO₂ 측정·심전도 모니터 적용의 목적과 절차를 설명 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'measure') {
      sp.measured = true; fx('ok');
      toast('SpO₂ ' + S.spo2val + '% · Pleth 파형 안정 ' + (S.hypoxic ? '— ⚠ 저산소(<94%)!' : '— 정상(95~100%)'), S.hypoxic ? 'warn' : 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (k === 'alarmEdu') { al.rows.edu = true; fx('tap'); toast('경고음이 울리면 간호사가 확인한다고 대상자에게 설명 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'finEdu') { fi.rows.edu = true; fx('tap'); toast('이상 증상(흉통·호흡곤란·어지럼·전극 부착부 가려움/발진) 시 즉시 알리도록 교육 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
  }
  /* ── 슬라이더 ── */
  function sliderState(key) {
    if (key === 'mode') return { min: 0, max: 3, step: 1, val: S.lead.mode };
    if (key === 'hrhi') return { min: 60, max: 160, step: 5, val: S.alarm.hrhi };
    if (key === 'hrlo') return { min: 30, max: 100, step: 5, val: S.alarm.hrlo };
    return { min: 80, max: 100, step: 1, val: S.alarm.spo2lo };
  }
  function alarmIn(key) { var t = ALARM_TGT[key]; return t ? (S.alarm[key] >= t[0] && S.alarm[key] <= t[1]) : false; }
  function setSliderVal(key, val) {
    if (key === 'mode') {
      S.lead.mode = Math.round(val);
      if (S.lead.mode === 1 && !S.lead.modeOk) { S.lead.modeOk = true; fx('tap'); toast('Lead II 설정 ✓ — 리듬·HR 확인의 기본 유도', 'ok'); }
      if (S.lead.mode !== 1) { S.lead.modeOk = false; S.lead.artifact = false; }
      if (S.lead.power && S.lead.modeOk && !S.lead.noiseOk) S.lead.artifact = true;
      return;
    }
    S.alarm[key] = Math.round(val);
    S.alarm.rows[key] = alarmIn(key);
  }
  function setSliderFromClient(key, cx) {
    var tr = document.getElementById('ekg-sltrack-' + key); if (!tr) return;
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
    var vv = document.getElementById('ekg-slv-' + key); if (vv) vv.textContent = (key === 'mode' ? LEAD_MODES[v] : String(v));
    var box = document.getElementById('ekg-sl-' + key); if (box) box.classList.toggle('ok', key === 'mode' ? v === 1 : alarmIn(key));
    var vhost = tr.parentNode ? tr.parentNode.querySelector('.sl-val') : null;
  }

  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    var HOME_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg>';
    var CHART_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg>';
    return '<div class="ekg-root" id="ekg-root">' +
      '<header class="ekg-top">' +
        '<button type="button" class="ekg-home" data-act="ekg-home" aria-label="술기 목록으로">' + HOME_IC + '</button>' +
        '<div class="ekg-ttl"><small>핵심기본간호술 4.1판 · 평가항목 16</small><b>말초산소포화도 측정 &amp; 심전도 모니터 적용 · SpO₂ · RA/LA/LL · Lead II</b></div>' +
        '<div class="ekg-hudsp"></div>' +
        '<div class="ekg-hudright">' +
          '<button type="button" class="ekg-pill" id="ekg-hyg-soap" data-act="ekg-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="ekg-pill" id="ekg-hyg-gel" data-act="ekg-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="ekg-clock">⏱ <span id="ekg-elapsed">00:00</span><em>/ 13:00</em></div>' +
          '<div class="ekg-score" id="ekg-score">100<small>점</small><em id="ekg-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="ekg-chartbtn" data-act="ekg-emr" aria-label="EMR 전자 의무기록 열기">' + CHART_IC + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="ekg-stepbar"><b id="ekg-steplabel">1/11 물품 준비</b><button type="button" class="ekg-rxchip" id="ekg-rxchip" aria-label="현재 처방"></button><div class="ekg-prog" id="ekg-prog"></div></div>' +
      '<div class="ekg-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="ekg-inst-tx"></p><div class="ekg-ctawrap" id="ekg-cta"></div></div>' +
      '<div class="ekg-body">' +
        '<main class="ekg-stage" id="ekg-stage">' +
          '<div class="ekg-frame" id="ekg-frame">' +
            '<svg class="ekg-svg" id="ekg-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="ekg-ov" id="ekg-ov"></div>' +
          '</div>' +
          '<div class="ekg-toasts" id="ekg-toasts"></div>' +
        '</main>' +
        '<aside class="ekg-tray" id="ekg-tray">' +
          '<div class="ekg-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="ekg-traytitle">필요한 물품</span></b><small id="ekg-traysub">눌러서 선택하세요 (함정 주의)</small></div>' +
          '<div class="ekg-tray-list" id="ekg-tray-list"></div>' +
          '<div class="ekg-tray-ind" id="ekg-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="ekg-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--ekg-vh', h + 'px');
      M.root.style.setProperty('--ekg-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#ekg-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#ekg-elapsed'), score: host.querySelector('#ekg-score'), delta: host.querySelector('#ekg-delta'),
      hygSoap: host.querySelector('#ekg-hyg-soap'), hygGel: host.querySelector('#ekg-hyg-gel'),
      steplabel: host.querySelector('#ekg-steplabel'), prog: host.querySelector('#ekg-prog'), instTx: host.querySelector('#ekg-inst-tx'),
      stage: host.querySelector('#ekg-stage'), frame: host.querySelector('#ekg-frame'), svg: host.querySelector('#ekg-svg'), ov: host.querySelector('#ekg-ov'),
      cta: host.querySelector('#ekg-cta'), toasts: host.querySelector('#ekg-toasts'), tray: host.querySelector('#ekg-tray'), trayList: host.querySelector('#ekg-tray-list'),
      trayInd: host.querySelector('#ekg-tray-ind'), trayTitle: host.querySelector('#ekg-traytitle'), traySub: host.querySelector('#ekg-traysub'), fx: host.querySelector('#ekg-fx'),
      rxchip: host.querySelector('#ekg-rxchip')
    };
    if (isFloatingBarEnv()) M.root.classList.add('ekg-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '16ekg|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__EKG2_SESSION && window.__EKG2_SESSION.key === sessionKey && window.__EKG2_SESSION.S && !window.__EKG2_SESSION.S.done) {
      S = window.__EKG2_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(16);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__EKG2_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    try { ['ekg_supplies.webp', 'ekg_spo2_sensor.webp', 'ekg_electrodes.webp', 'ekg_monitor_lead2.webp'].forEach(function (f) { var im = new Image(); im.src = 'assets/ekg/' + f; }); } catch (ePre) {}
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-ekgsim', '1');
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
    document.documentElement.removeAttribute('data-ekgsim');
    M = null;
    if (!keepSession) { window.__EKG2_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ ekgsimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__EKG2_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-ekgsim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('ekg-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    M.root.style.setProperty('--ekg-fw', w + 'px');
    M.root.style.setProperty('--ekg-fl', fl + 'px');
    M.root.style.setProperty('--ekg-ft', ft + 'px');
    M.root.style.setProperty('--ekg-fh', h + 'px');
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
     파형 SVG (Pleth · Lead II ECG) — 모니터 화면 오버레이
     ═══════════════════════════════════════════════════════════════ */
  var RPEAK_T = 0.335;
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
    else if (t >= 0.30 && t < 0.37) v += 1.0 * Math.sin((t - 0.30) / 0.07 * Math.PI * 0.5) * Math.sin((t - 0.30) / 0.07 * Math.PI);
    else if (t >= 0.37 && t < 0.43) v += -0.32;
    else if (t >= 0.43 && t < 0.52) v += stElev ? 0.42 : 0;
    else if (t >= 0.52 && t < 0.74) v += Math.sin((t - 0.52) / 0.22 * Math.PI) * (stElev ? 0.42 : 0.30);
    return v;
  }
  /* 화면용 ECG — 가로 = 6초, RR 간격은 HR에서 계산 */
  function ecgStripPoints(kind, w, h, hr) {
    var cy = h * 0.42, amp = h * 0.34, rr = w * 60 / (Math.max(30, hr) * 6), pts = [];
    for (var x = 0; x <= w; x += 1.2) {
      var bi = Math.floor(x / rr), t = (x - bi * rr) / rr;
      pts.push(x.toFixed(1) + ',' + (cy - ecgValue(kind, bi, clamp(t, 0, 1)) * amp).toFixed(1));
    }
    return pts.join(' ');
  }
  function ecgRRpx(hr) { return SCR.w * 60 / (Math.max(30, hr) * 6); }
  function ecgR1(hr) { return ecgRRpx(hr) * RPEAK_T; }
  function noisePath(w, h, seed) {
    var pts = [], rng = seed || 12345;
    function rnd() { rng = (rng * 1103515245 + 12345) & 0x7fffffff; return rng / 0x7fffffff; }
    for (var x = 0; x <= w; x += 2) pts.push(x.toFixed(1) + ',' + (h * 0.42 + (rnd() - 0.5) * h * 0.5).toFixed(1));
    return pts.join(' ');
  }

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
    sc.className = 'ekg-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="ekg-delta"></em>';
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
    var rc = M.refs.rxchip || document.getElementById('ekg-rxchip');
    if (rc && S) {
      rc.innerHTML = '처방 · <i class="tp tp-tab">EKG</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
      rc.setAttribute('data-mode', 'ekg');
    }
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') {
      var okN = S.items.filter(function (x) { return x.ok; }).length;
      return '처방(' + rxSummary() + ')을 확인하세요 — 필요 물품 ' + okN + '개를 눌러 카트에 담으세요. 젖은·재사용 전극 패드, Foley 카테터, 일반 면도날은 함정 −2!';
    }
    if (step === 'check') {
      var c = S.check;
      if (S.hygList.main.count < 1) return '먼저 손위생을 수행하세요 — 상단 [손소독제] 또는 [물과 비누]를 누르세요(파란 원 6단계).';
      if (c.openQ !== 'open') return '대상자 확인 — 무대의 [성함 질문] 버블을 누르세요(폐쇄형 질문은 −2!).';
      if (!c.matched) return '입원팔찌를 처방지의 [처방 대조] 칸으로 끌어다 대조하세요.';
      if (!c.explained) return '오른쪽 [목적·절차 설명]을 0.9초 이상 꾹 누르세요.';
      if (!c.curtain) return '커튼(프라이버시)을 눌러 닫으세요 — 가슴 노출 시 타인에게 보이지 않도록.';
      return '손위생·대상자 확인·목적 설명·커튼 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'site') {
      var st = S.site;
      if (!st.sideOk) return '측정할 손을 고르세요 — 왼팔에는 혈압 커프와 IV 라인이 있습니다. 커프·IV 없는 손을 누르세요.';
      if (!st.nailOk) return '아세톤 솜을 손톱 위로 끌어다 문질러 매니큐어를 제거하세요.';
      var missP = SITE_PERI.filter(function (r) { return !st.peri[r[0]]; });
      if (missP.length) return '말초 점검 ' + (3 - missP.length) + '/3 — 무대의 ' + missP[0][1] + ' 버블을 누르세요.';
      return '측정 부위 점검·준비 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'spo2') {
      var sp = S.spo2St;
      if (!sp.power) return '맥박산소측정기 전원 버튼(기기 왼쪽 동그란 버튼)을 누르세요.';
      if (!sp.siteOk) return 'SpO₂ 센서 프로브를 손가락 끝(센서가 있는 손가락)으로 끌어다 부착하세요.';
      if (!sp.measured) return '오른쪽 [Pleth·수치 확인]을 0.9초 이상 꾹 눌러 파형과 SpO₂를 확인하세요.';
      if (S.hypoxic) {
        var missL = LOW_ACT.filter(function (r) { return !sp.lowAct[r[0]]; });
        if (missL.length) return '⚠ SpO₂ ' + S.spo2val + '% 저산소! 대응 ' + (4 - missL.length) + '/4 — 무대의 ' + missL[0][1].split(' (')[0] + ' 버블을 누르세요.';
      }
      var missC = SPO2_CAUT.filter(function (r) { return !sp.caut[r[0]]; });
      if (missC.length) return '주의점 설명 ' + (3 - missC.length) + '/3 — 무대의 ' + missC[0][1].split('·')[0].split(' ')[0] + '… 버블을 누르세요.';
      return 'SpO₂ 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'skinprep') {
      var sk = S.skin;
      if (!sk.inspect) return '가슴 피부 상태를 확인하세요 — 무대의 [피부 상태 확인] 핫스팟을 누르세요.';
      if (!sk.alcoholDone) return '알코올 스왑을 RA·LA·LL 부위로 끌어다 문질러 피지·땀을 닦으세요 (' + (sk.al.ra ? 1 : 0) + (sk.al.la ? 1 : 0) + (sk.al.ll ? 1 : 0) + '/3).';
      if (!sk.dryDone) return '마른 거즈로 RA·LA·LL 부위를 문질러 완전히 건조하세요 (' + (sk.dry.ra ? 1 : 0) + (sk.dry.la ? 1 : 0) + (sk.dry.ll ? 1 : 0) + '/3).';
      if (!sk.hair) return '털이 많은 부위는 클리퍼로 정리하세요 — 무대의 [클리퍼로 털 정리] 버블.';
      return '피부 준비 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'electrodes') {
      var el = S.elec, pn = (el.placed.ra ? 1 : 0) + (el.placed.la ? 1 : 0) + (el.placed.ll ? 1 : 0);
      if (pn < 3) return '전극 부착 ' + pn + '/3 — 오른쪽 트레이의 전극을 가슴의 정확한 위치로 끌어다 놓으세요. RA(우측 쇄골 하방·흰색) · LA(좌측 쇄골 하방·검정) · LL(좌측 하부 늑골·빨간색).';
      return '전극 3개 부착 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'lead') {
      var ld = S.lead;
      var cn = (ld.connected.ra ? 1 : 0) + (ld.connected.la ? 1 : 0) + (ld.connected.ll ? 1 : 0);
      if (cn < 3) return '리드 커넥터 연결 ' + cn + '/3 — 트레이의 흰색(RA)·검정(LA)·빨강(LL) 커넥터를 모니터 왼쪽의 같은 색 포트로 끌어다 놓으세요.';
      if (!ld.power) return '심전도 모니터 전원 버튼(손이 가리키는 파란 버튼)을 누르세요.';
      if (!ld.modeOk) return '오른쪽 유도 슬라이더를 Lead II로 맞추세요.';
      if (!ld.noiseOk) return '파형에 잡음(아티팩트)이 섞였습니다 — 무대의 [전극 접촉·움직임 점검] 버블을 누르세요.';
      if (ld.disconnected && !ld.reconnected) return '⚠ ' + ld.disconnected.toUpperCase() + ' 리드가 분리되었습니다 — 분리된 리드 커넥터를 모니터의 같은 색 포트로 다시 끌어다 연결하세요.';
      return '모니터 설정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'rhythm') {
      var rh = S.rhythmSt;
      if (!rh.calOk) return '모니터 화면의 R파 캘리퍼(◀ ▶)를 옆 R파 정점까지 좌우로 끌어 HR을 측정하세요.';
      if (!rh.rhOk) return '오른쪽 트레이의 리듬 라벨을 파형 화면으로 끌어다 판독하세요.';
      if (S.abn) {
        var missA = [['check', '즉시 대상자 의식·맥박 사정'], ['report', '담당 의사에게 즉시 보고'], ['watch', '모니터 파형·활력징후 지속 관찰']].filter(function (r) { return !rh.abnAct[r[0]]; });
        if (missA.length) return '⚠ ' + RHYTHM_LABEL[S.rhythm] + ' — 응급 대응 ' + (3 - missA.length) + '/3: 무대의 [' + missA[0][1] + '] 버블 (알람 끄고 무시 −2!).';
      }
      return '파형 판독 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'alarm') {
      var al = S.alarm;
      if (!al.rows.hrhi || !al.rows.hrlo || !al.rows.spo2lo) return '오른쪽 슬라이더로 알람 범위를 맞추세요 — HR 상한 120 · HR 하한 50 · SpO₂ 하한 90%(COPD 88~92%).';
      if (!al.rows.alarmon) return '무대의 [알람 ON] 버튼(손이 가리키는 종 버튼)을 누르세요 — OFF(음소거)는 −2!';
      if (!al.rows.edu) return '오른쪽 [경고음 시 간호사 확인 설명]을 0.9초 이상 꾹 누르세요.';
      return '알람 설정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'finish') {
      var fi = S.finish;
      if (!fi.rows.edu) return '오른쪽 [이상 증상 교육]을 0.9초 이상 꾹 누르세요.';
      var missF = FIN_ROWS.filter(function (r) { return !fi.rows[r[0]]; });
      if (missF.length) return '마무리 ' + (4 - missF.length) + '/4 — 무대의 [' + missF[0][1].split(' — ')[0].split(' · ')[0] + '] 핫스팟.';
      if (S.hygList.fin.count < 1) return '마무리 손위생을 수행하세요 — 상단 [손소독제]를 누르세요(파란 원 6단계).';
      return '마무리 완료 — [간호 완료 →]를 누르세요.';
    }
    if (step === 'recordstep') return '간호기록지에 주호소(c.c)·SpO₂ %/부위·EKG 리듬/HR/Lead II·알람 설정·피부 준비·전극 위치·대상자 반응을 기록하세요.';
    return '';
  }
  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="ekg-cd-in"><span class="ekg-cd-ring"><i id="ekg-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="ekg-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="ekg-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('ekg-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('ekg-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }
  function instRefresh() { if (M && S && !S.complete) M.refs.instTx.textContent = curInstruction(); }

  /* ═══════════════════════════════════════════════════════════════
     단계별 무대 오버레이 · 도크(상태·홀드·슬라이더)
     ═══════════════════════════════════════════════════════════════ */
  function dockHTML(title, rows, extra) {
    var h = '<div class="ekg-card ekg-dock" id="ekg-dock"><div class="t">' + title + '</div>';
    rows.forEach(function (r) {
      if (!r) return;
      h += '<div class="dk-row' + (r[0] ? ' ok' : '') + '"><span>' + (r[0] ? '✓' : '○') + '</span>' + r[1] + '</div>';
    });
    if (extra) h += extra;
    return h + '</div>';
  }
  function rxCardHTML() {
    var p = S.patient;
    return '<div class="ekg-card ekg-rxcard" id="ekg-rxcard">' +
      '<div class="t">📋 처방 · <span class="ekg-rxtp">EKG</span></div>' +
      '<div class="rxline">' + esc(rxSummary()) + '</div>' +
      '<div class="rxsub">' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ') · ' + esc(p.room) + ' · ' + esc(p.dx) + '</div>' +
      '</div>';
  }
  function screenSVG(inner) {
    var st = 'left:' + pct(SCR.x, FW) + ';top:' + pct(SCR.y, FH) + ';width:' + pct(SCR.w, FW) + ';height:' + pct(SCR.h, FH) + ';';
    return '<div class="ekg-screenov" style="' + st + '" aria-hidden="true"><svg viewBox="0 0 300 252" preserveAspectRatio="none">' +
      '<rect x="0" y="0" width="300" height="252" fill="#122a3a"/>' + inner + '</svg></div>';
  }
  function ecgGrid() {
    var g = '';
    for (var gx = 20; gx < 300; gx += 20) g += '<line x1="' + gx + '" y1="0" x2="' + gx + '" y2="252"/>';
    for (var gy = 21; gy < 252; gy += 21) g += '<line x1="0" y1="' + gy + '" x2="300" y2="' + gy + '"/>';
    return '<g stroke="#1d4a63" stroke-width="0.7" opacity=".65">' + g + '</g>';
  }
  function screenLeadInner() {
    var ld = S.lead;
    if (!ld.power) return '<text x="150" y="136" text-anchor="middle" font-size="22" font-weight="800" fill="#3d6178">OFF</text>';
    var all = ld.connected.ra && ld.connected.la && ld.connected.ll;
    var h = ecgGrid();
    if (!all) {
      h += '<line x1="8" y1="106" x2="292" y2="106" stroke="#4fe3a1" stroke-width="2.4"/>';
      h += '<text x="150" y="132" text-anchor="middle" font-size="15" font-weight="800" fill="#ff9f6b">LEAD OFF — 리드 연결</text>';
      return h;
    }
    if (ld.artifact && !ld.noiseOk) {
      h += '<polyline fill="none" stroke="#4fe3a1" stroke-width="2" points="' + noisePath(300, 120, 4242) + '"/>';
      h += '<text x="150" y="26" text-anchor="middle" font-size="15" font-weight="800" fill="#ffd166">NOISE 아티팩트</text>';
    } else {
      h += '<polyline fill="none" stroke="#4fe3a1" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" points="' + ecgStripPoints(S.rhythm, 300, 120, S.hr) + '"/>';
    }
    h += '<g transform="translate(0 128)"><polyline fill="none" stroke="#ff9f6b" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="' + plethPath(212, 82) + '"/></g>';
    h += '<text x="224" y="176" text-anchor="start" font-size="28" font-weight="800" fill="#ff7b7b">' + S.spo2val + '</text>';
    h += '<text x="232" y="222" text-anchor="start" font-size="26" font-weight="800" fill="#ff7b7b">' + S.hr + '</text>';
    return h;
  }
  function screenRhythmInner() {
    var rh = S.rhythmSt;
    var rr = ecgRRpx(S.hr), r1 = ecgR1(S.hr);
    var h = ecgGrid();
    if (S.rhythm === 'vf') h += '<polyline fill="none" stroke="#4fe3a1" stroke-width="2.2" points="' + ecgStripPoints('vf', 300, 120, S.hr) + '"/>';
    else h += '<polyline fill="none" stroke="#4fe3a1" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" points="' + ecgStripPoints(S.rhythm, 300, 120, S.hr) + '"/>';
    if (rh.calInit) {
      h += '<line x1="' + r1.toFixed(1) + '" y1="10" x2="' + r1.toFixed(1) + '" y2="118" stroke="#7fd4ff" stroke-width="1.6" stroke-dasharray="4 3"/>';
      h += '<circle cx="' + r1.toFixed(1) + '" cy="' + (120 * 0.42 - ecgValue(S.rhythm, 0, RPEAK_T) * 120 * 0.34).toFixed(1) + '" r="4" fill="#7fd4ff"/>';
      h += '<line x1="' + rh.calX.toFixed(1) + '" y1="10" x2="' + rh.calX.toFixed(1) + '" y2="118" stroke="#ffd166" stroke-width="1.8"/>';
      h += '<text id="ekg-cal-rr" x="' + clamp(rh.calX, 40, 250).toFixed(1) + '" y="24" text-anchor="middle" font-size="13" font-weight="800" fill="#ffd166">' + Math.max(0, Math.round(rh.calX - r1)) + ' px</text>';
    }
    h += '<text x="14" y="150" font-size="13" font-weight="800" fill="#9fd0f5">HR</text>';
    h += '<text x="44" y="164" font-size="30" font-weight="800" fill="#4fe3a1">' + (rh.calOk ? S.hr : '?') + '</text>';
    h += '<text x="112" y="162" font-size="13" font-weight="700" fill="#9fd0f5">회/분</text>';
    h += '<text x="14" y="200" font-size="13" font-weight="800" fill="#9fd0f5">Lead II</text>';
    h += '<text x="14" y="228" font-size="17" font-weight="800" fill="' + (rh.rhOk ? '#4fe3a1' : '#3f6b85') + '">' + (rh.rhOk ? esc(RHYTHM_LABEL[S.rhythm].split('(')[0]) : '리듬 판독 ?') + '</text>';
    return h;
  }
  function screenAlarmInner() {
    var al = S.alarm, h = ecgGrid();
    h += '<polyline fill="none" stroke="#4fe3a1" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" points="' + ecgStripPoints(S.rhythm, 300, 120, S.hr) + '"/>';
    h += '<g transform="translate(0 128)"><polyline fill="none" stroke="#ff9f6b" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="' + plethPath(212, 82) + '"/></g>';
    h += '<text x="222" y="178" font-size="26" font-weight="800" fill="#ff7b7b">' + S.spo2val + '</text>';
    h += '<text x="232" y="222" font-size="24" font-weight="800" fill="#ff7b7b">' + S.hr + '</text>';
    h += '<text x="12" y="240" font-size="12" font-weight="800" fill="#9fd0f5">HR ' + al.hrlo + '~' + al.hrhi + ' · SpO₂ ≥' + al.spo2lo + (al.rows.alarmon ? ' · ALARM ON' : ' · ALARM OFF') + '</text>';
    return h;
  }
  function placedPadsHTML() {
    if (curStep().id !== 'electrodes') return '';
    var el = S.elec, h = '';
    ELEC_LIST.forEach(function (e) {
      if (!el.placed[e[0]]) return;
      var p = ZS.elec.pads[e[0]];
      var col = e[0] === 'ra' ? '#ffffff' : e[0] === 'la' ? '#24383c' : '#d8435f';
      h += '<div class="ekg-padon" style="left:' + pct(p[0], FW) + ';top:' + pct(p[1], FH) + ';"><span class="disc"></span><span class="clip" style="background:' + col + ';"></span><b>' + e[0].toUpperCase() + '</b></div>';
    });
    return h;
  }

  function sceneForStep() {
    var id = curStep().id;
    if (id === 'prep') return cartScene();
    if (id === 'check' || id === 'recordstep') return suppliesScene();
    if (id === 'site' || id === 'spo2' || id === 'finish') return spo2Scene();
    if (id === 'skinprep' || id === 'electrodes') return electrodeScene();
    if (id === 'lead' || id === 'rhythm' || id === 'alarm') return monitorScene();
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
      h += '<div class="ekg-card ekg-rxcard" id="ekg-rxcard">' +
        '<div class="t">📋 처방 · <span class="ekg-rxtp">EKG</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.dx) + '</div>' +
        '<div class="rxsub rxneed">맥박산소측정기·심전도 모니터 본체·EKG 케이블(3/5리드)·일회용 전극 패드·알코올 스왑·마른 거즈·아세톤·손소독제·간호기록지 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="ekg-chip ekg-countchip">🧺 담은 물품 <b id="ekg-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[11];
        h += '<div class="ekg-slot sm" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b></div>';
      });
    } else if (id === 'check') {
      var c = S.check;
      h += dockHTML('🧼 손위생 · 대상자 확인', [
        [S.hygList.main.count > 0, '손위생 (상단 손소독제)'],
        [c.openQ === 'open', '개방형 질문'],
        [c.matched, '입원팔찌 ↔ 처방 대조'],
        [c.explained, '목적·절차 설명'],
        [c.curtain, '커튼(프라이버시) 닫기']
      ], c.explained ? '' : holdBtn('checkExplain', '목적·절차 설명 (0.9초 꾹)', '누르고 있기'));
      if (c.openQ !== 'open') h += dhot('ekg-cq', 'open', ZS.check.open[0], ZS.check.open[1], bubInner('💬', '성함 질문', '“성함이 어떻게 되세요?”'), 'ekg-bub', '개방형 질문');
      h += dhot('ekg-cq', 'closed', ZS.check.trap[0], ZS.check.trap[1], bubInner('🚫', '폐쇄형 질문', '“OO님 맞으시죠?” −2'), 'ekg-bub ekg-bub-bad' + (c.trapClosed ? ' bad' : ''), '폐쇄형 질문 함정');
      if (!c.matched) h += ditem('band', ZS.check.band[0], ZS.check.band[1], 'band', '입원팔찌');
      h += dzone('ekg-zone', 'rx', ZS.check.rx[0], ZS.check.rx[1], 46, '처방지<br>성명·등록번호 대조', c.matched ? 'done' : '');
      h += dhot('ekg-curtain', null, ZS.check.curtain[0], ZS.check.curtain[1], bubInner('🪟', c.curtain ? '커튼 닫힘' : '커튼 닫기', c.curtain ? '프라이버시 ✓' : '프라이버시 보호'), 'ekg-bub' + (c.curtain ? ' on' : ''), '커튼 닫기');
    } else if (id === 'site') {
      var st = S.site;
      var pn = (st.peri.color ? 1 : 0) + (st.peri.edema ? 1 : 0) + (st.peri.motion ? 1 : 0);
      h += dockHTML('🖐 SpO₂ 측정 부위 점검·준비', [
        [st.sideOk, '커프·IV 없는 오른손 선택'],
        [st.nailOk, '아세톤으로 매니큐어 제거'],
        [pn === 3, '말초 점검 ' + pn + '/3']
      ]);
      if (!st.sideOk) {
        h += spot('ekg-side', 'right', ZS.site.hand[0], ZS.site.hand[1], '오른손', '커프·IV 없음', '', '오른손 (측정 부위)');
        h += spot('ekg-side', 'left', ZS.site.arm[0], ZS.site.arm[1], '왼팔', '커프+IV', 'warnspot', '왼팔 (혈압 커프·IV 있음)');
      } else if (!st.nailOk) {
        h += dscrub(ZS.site.nail[0], ZS.site.nail[1], ZS.site.nail[2], ZS.site.nail[3], 'nail', '<b>손톱</b><br>아세톤 문지름 ' + Math.round(clamp(st.nailScrub / 55, 0, 1) * 100) + '%', '');
        h += ditem('acetone', ZS.site.acet[0], ZS.site.acet[1], 'acetone', '아세톤 솜', S.armed === 'acetone' ? 'armed' : '');
        h += dhot('ekg-site-trap', 'leave', ZS.site.leave[0], ZS.site.leave[1], bubInner('🚫', '네일아트 그대로 측정', '측정 오차 −2'), 'ekg-bub ekg-bub-bad' + (st.leaveTrap ? ' bad' : ''), '네일아트 그대로 측정 함정');
      } else {
        ['color', 'edema', 'motion'].forEach(function (k, ix) {
          var row = SITE_PERI[ix], p = ZS.site.peri[k];
          if (st.peri[k]) return;
          h += dhot('ekg-peri', k, p[0], p[1], bubInner(k === 'color' ? '🖐' : k === 'edema' ? '💧' : '👋', row[1].split('(')[0].trim(), k === 'color' ? '색·온도·모세혈관 재충전' : k === 'edema' ? '손가락·손등 부종' : '손가락 움직임·떨림'), 'ekg-bub', row[1]);
        });
      }
    } else if (id === 'spo2') {
      var sp = S.spo2St;
      var cn = (sp.caut.move ? 1 : 0) + (sp.caut.light ? 1 : 0) + (sp.caut.report ? 1 : 0);
      var ln = (sp.lowAct.airway ? 1 : 0) + (sp.lowAct.fowler ? 1 : 0) + (sp.lowAct.o2 ? 1 : 0) + (sp.lowAct.report ? 1 : 0);
      var rows = [[sp.power, '전원 ON · 센서 발광 확인'], [sp.siteOk, '센서를 손가락 끝에 부착'], [sp.measured, 'Pleth 파형·SpO₂ 확인']];
      if (sp.measured && S.hypoxic) rows.push([ln === 4, '저산소 대응·보고 ' + ln + '/4']);
      if (sp.measured) rows.push([cn === 3, '주의점 설명 ' + cn + '/3']);
      h += dockHTML('🫁 SpO₂ 센서 부착 · 수치·파형', rows,
        sp.power && sp.siteOk && !sp.measured ? holdBtn('measure', 'Pleth 파형·수치 확인 (0.9초 꾹)', '누르고 있기') : '');
      // 기기 화면 상태 표시
      if (sp.power) h += '<div class="ekg-oxi' + (sp.measured ? ' on' : '') + '" style="left:' + pct(790, FW) + ';top:' + pct(418, FH) + ';width:' + pct(112, FW) + ';height:' + pct(46, FH) + ';"><b>' + (sp.measured ? S.spo2val : '---') + '</b><i>' + (sp.measured ? 'PR ' + S.hr : 'ON') + '</i></div>';
      if (!sp.power) {
        h += spot('ekg-spo2-power', null, ZS.spo2.power[0], ZS.spo2.power[1], '전원', '누르기', '', '맥박산소측정기 전원 버튼');
      } else if (!sp.siteOk) {
        h += dzone('ekg-zone', 'finger', ZS.spo2.finger[0], ZS.spo2.finger[1], 44, '손가락 끝');
        h += ditem('probe', ZS.spo2.probe[0], ZS.spo2.probe[1], 'probe', 'SpO₂ 센서 프로브', S.armed === 'probe' ? 'armed' : '');
      } else if (sp.measured) {
        if (S.hypoxic && ln < 4) {
          LOW_ACT.forEach(function (r) {
            if (sp.lowAct[r[0]]) return;
            var p = ZS.spo2.low[r[0]];
            h += dhot('ekg-low-act', r[0], p[0], p[1], bubInner('⚠', r[1].split(' (')[0], '저산소 대응'), 'ekg-bub', r[1]);
          });
          h += dhot('ekg-low-trap', null, ZS.spo2.low.trap[0], ZS.spo2.low.trap[1], bubInner('🚫', '정상이라 설명하고 넘김', '−2'), 'ekg-bub ekg-bub-bad' + (sp.lowTrap ? ' bad' : ''), '저산소 무시 함정');
        } else if (cn < 3) {
          var CAUT_T = { move: '팔 움직임 제한', light: '강한 빛 피하기', report: '통증·습기 시 보고' };
          SPO2_CAUT.forEach(function (r) {
            if (sp.caut[r[0]]) return;
            var p = ZS.spo2.caut[r[0]];
            h += dhot('ekg-spo2-caut', r[0], p[0], p[1], bubInner('💬', CAUT_T[r[0]], r[1]), 'ekg-bub', r[1]);
          });
        }
      }
    } else if (id === 'skinprep') {
      var sk = S.skin;
      var an = (sk.al.ra ? 1 : 0) + (sk.al.la ? 1 : 0) + (sk.al.ll ? 1 : 0);
      var dn = (sk.dry.ra ? 1 : 0) + (sk.dry.la ? 1 : 0) + (sk.dry.ll ? 1 : 0);
      h += dockHTML('🧽 전극 부위 피부 준비', [
        [sk.inspect, '피부 상태 확인'],
        [sk.alcoholDone, '알코올 스왑으로 닦기 ' + an + '/3'],
        [sk.dryDone, '마른 거즈로 건조 ' + dn + '/3'],
        [sk.hair, '클리퍼로 털 정리']
      ]);
      if (!sk.inspect) {
        h += spot('ekg-skin-inspect', null, ZS.skin.inspect[0], ZS.skin.inspect[1], '피부 상태 확인', '눌러서 확인', '', '피부 상태 확인');
      } else if (!sk.alcoholDone) {
        ['ra', 'la', 'll'].forEach(function (k) {
          var z = ZS.skin.zones[k];
          h += dscrub(z[0], z[1], z[2], z[2], k, '<b>' + k.toUpperCase() + '</b><br>' + (sk.al[k] ? '닦음 ✓' : '알코올 문지름 ' + Math.round(clamp(sk.alProg[k] / 40, 0, 1) * 100) + '%'), sk.al[k] ? 'done' : '');
        });
        h += ditem('swab', ZS.skin.swab[0], ZS.skin.swab[1], 'acetone', '알코올 스왑', S.armed === 'swab' ? 'armed' : '');
      } else if (!sk.dryDone) {
        ['ra', 'la', 'll'].forEach(function (k) {
          var z = ZS.skin.zones[k];
          h += dscrub(z[0], z[1], z[2], z[2], k, '<b>' + k.toUpperCase() + '</b><br>' + (sk.dry[k] ? '건조 ✓' : '거즈로 건조 ' + Math.round(clamp(sk.dryProg[k] / 30, 0, 1) * 100) + '%'), 'dry ' + (sk.dry[k] ? 'done' : ''));
        });
        h += ditem('gauze', ZS.skin.gauze[0], ZS.skin.gauze[1], 'gauze', '마른 거즈', S.armed === 'gauze' ? 'armed' : '');
      } else if (!sk.hair) {
        h += dhot('ekg-skin-hair', null, ZS.skin.hair[0], ZS.skin.hair[1], bubInner('✂', '클리퍼로 털 정리', '전기 클리퍼'), 'ekg-bub', '클리퍼로 털 정리');
        h += dhot('ekg-skin-trap', 'razor', ZS.skin.razor[0], ZS.skin.razor[1], bubInner('🚫', '일반 면도날로 민다', '피부 손상 −2'), 'ekg-bub ekg-bub-bad' + (sk.razorTrap ? ' bad' : ''), '일반 면도날 함정');
      }
    } else if (id === 'electrodes') {
      var el = S.elec;
      var pn2 = (el.placed.ra ? 1 : 0) + (el.placed.la ? 1 : 0) + (el.placed.ll ? 1 : 0);
      h += dockHTML('🩺 전극 위치 부착 — RA · LA · LL', [
        [el.placed.ra, 'RA(흰색) — 우측 쇄골 하방'],
        [el.placed.la, 'LA(검정) — 좌측 쇄골 하방'],
        [el.placed.ll, 'LL(빨강) — 좌측 하부 늑골']
      ]);
      [['ra', '우측 쇄골 하방'], ['la', '좌측 쇄골 하방'], ['ll', '좌측 하부 늑골']].forEach(function (zz) {
        if (el.placed[zz[0]]) return;
        var p = ZS.elec.pads[zz[0]];
        h += dzone('ekg-zone', zz[0], p[0], p[1], 46, zz[1], '');
      });
      h += placedPadsHTML();
    } else if (id === 'lead') {
      var ld = S.lead;
      var cn2 = (ld.connected.ra ? 1 : 0) + (ld.connected.la ? 1 : 0) + (ld.connected.ll ? 1 : 0);
      var lrows = [[cn2 === 3, '리드 케이블 연결 ' + cn2 + '/3'], [ld.power, '모니터 전원 ON'], [ld.modeOk, '유도 설정 — ' + LEAD_MODES[ld.mode]]];
      if (ld.modeOk) lrows.push([ld.noiseOk, '파형 잡음(아티팩트) 점검']);
      if (ld.disconnected) lrows.push([ld.reconnected, '분리된 ' + ld.disconnected.toUpperCase() + ' 리드 재연결']);
      h += dockHTML('🔌 리드 연결 · 모니터 설정 (Lead II)', lrows, ld.power && cn2 === 3 ? sliderHTML('mode', '유도 선택', 0, 3, 1, ld.mode, '', ld.modeOk, 'Lead I · Lead II · Lead III · V1') : '');
      h += screenSVG(screenLeadInner());
      ['ra', 'la', 'll'].forEach(function (k) {
        if (ld.connected[k]) return;
        var p = ZS.lead.ports[k];
        h += '<span class="ekg-portring ' + k + '" style="left:' + pct(p[0], FW) + ';top:' + pct(p[1], FH) + ';"></span>';
      });
      if (cn2 === 3 && !ld.power) {
        h += spot('ekg-lead-power', null, ZS.lead.power[0], ZS.lead.power[1], '전원', '누르기', '', '모니터 전원 버튼');
      }
      if (ld.power && ld.modeOk && !ld.noiseOk) {
        h += dhot('ekg-lead-noise', 'check', ZS.lead.noise.check[0], ZS.lead.noise.check[1], bubInner('🔍', '전극 접촉·움직임 점검', '파형 안정'), 'ekg-bub', '전극 접촉·움직임 점검');
        h += dhot('ekg-lead-noise', 'hit', ZS.lead.noise.hit[0], ZS.lead.noise.hit[1], bubInner('🚫', '두드리기', '−2'), 'ekg-bub ekg-bub-bad', '모니터 두드리기 함정');
        h += dhot('ekg-lead-noise', 'pass', ZS.lead.noise.pass[0], ZS.lead.noise.pass[1], bubInner('🚫', '그대로 진행', '−2'), 'ekg-bub ekg-bub-bad', '잡음 그대로 진행 함정');
      }
      if (ld.disconnected && !ld.reconnected) h += ditem('disc' + ld.disconnected, ZS.lead.disc[0], ZS.lead.disc[1], 'lead' + ld.disconnected, ld.disconnected.toUpperCase() + ' 리드 (분리)');
    } else if (id === 'rhythm') {
      var rh = S.rhythmSt;
      var arows = [[rh.calOk, 'R-R 캘리퍼로 HR 측정'], [rh.rhOk, '리듬 판독' + (rh.rhOk ? ' — ' + esc(RHYTHM_LABEL[S.rhythm].split('(')[0]) : '')]];
      if (S.abn) arows.push([rh.abnAct.check && rh.abnAct.report && rh.abnAct.watch, '응급 대응·보고']);
      h += dockHTML('📈 EKG 파형 판독 — HR · 리듬', arows);
      h += screenSVG(screenRhythmInner());
      if (rh.calInit && !rh.calOk) {
        var cx = SCR.x + rh.calX, cy = SCR.y + 62;
        h += '<button type="button" class="ekg-ditem ekg-caliper" data-drag="caliper" style="left:' + pct(cx, FW) + ';top:' + pct(cy, FH) + ';" aria-label="R파 캘리퍼"><i class="cal-line"></i><span class="cal-h">◀ ▶</span><span class="di-lb">R파 캘리퍼</span></button>';
      }
      if (rh.calOk && rh.rhOk && S.abn) {
        h += dhot('ekg-abn-act', 'check', ZS.rhythm.abn.check[0], ZS.rhythm.abn.check[1], bubInner('🩺', '의식·맥박 사정', '즉시'), 'ekg-bub' + (rh.abnAct.check ? ' on' : ''), '의식·맥박 사정');
        h += dhot('ekg-abn-act', 'report', ZS.rhythm.abn.report[0], ZS.rhythm.abn.report[1], bubInner('📞', '담당 의사 보고', '즉시'), 'ekg-bub' + (rh.abnAct.report ? ' on' : ''), '담당 의사 보고');
        h += dhot('ekg-abn-act', 'watch', ZS.rhythm.abn.watch[0], ZS.rhythm.abn.watch[1], bubInner('👁', '지속 관찰', '파형·활력징후'), 'ekg-bub' + (rh.abnAct.watch ? ' on' : ''), '지속 관찰');
        if (!(rh.abnAct.check && rh.abnAct.report && rh.abnAct.watch)) h += dhot('ekg-abn-trap', null, ZS.rhythm.abn.trap[0], ZS.rhythm.abn.trap[1], bubInner('🚫', '알람 끄고 지켜본다', '−2'), 'ekg-bub ekg-bub-bad', '알람 끄고 무시 함정');
      }
    } else if (id === 'alarm') {
      var al = S.alarm;
      h += dockHTML('⏰ 알람 범위 설정 — HR · SpO₂', [
        [al.rows.hrhi, 'HR 상한 120 목표'], [al.rows.hrlo, 'HR 하한 50 목표'], [al.rows.spo2lo, 'SpO₂ 하한 90 목표'],
        [al.rows.alarmon, '알람 ON 유지'], [al.rows.edu, '경고음 시 간호사 확인 설명']
      ], sliderHTML('hrhi', 'HR 상한', 60, 160, 5, al.hrhi, '회/분', al.rows.hrhi) +
         sliderHTML('hrlo', 'HR 하한', 30, 100, 5, al.hrlo, '회/분', al.rows.hrlo) +
         sliderHTML('spo2lo', 'SpO₂ 하한', 80, 100, 1, al.spo2lo, '%', al.rows.spo2lo) +
         (al.rows.edu ? '' : holdBtn('alarmEdu', '경고음 시 간호사 확인 설명 (0.9초 꾹)', '')));
      h += screenSVG(screenAlarmInner());
      h += spot('ekg-alarm-toggle', null, ZS.alarm.on[0], ZS.alarm.on[1], al.rows.alarmon ? '알람 ON ✓' : '알람 ON', al.rows.alarmon ? '다시 누르면 OFF −2' : '누르기', al.rows.alarmon ? 'on' : '', '알람 ON 버튼');
    } else if (id === 'finish') {
      var fi = S.finish;
      h += dockHTML('🧺 정리 · 이상 증상 교육 · 마무리 손위생', [
        [fi.rows.gown, '환의·이불 정리'], [fi.rows.cable, '케이블 정리'], [fi.rows.edu, '이상 증상 교육'],
        [fi.rows.safety, '대상자 안전(호출벨·침상)'], [S.hygList.fin.count > 0, '마무리 손위생 (상단 손소독제)']
      ], fi.rows.edu ? '' : holdBtn('finEdu', '이상 증상 교육 (0.9초 꾹)', '흉통·호흡곤란·어지럼·전극 가려움'));
      if (!fi.rows.gown) h += dhot('ekg-fin-row', 'gown', ZS.finish.gown[0], ZS.finish.gown[1], bubInner('🛏', '이불 정리', '환의·자세'), 'ekg-bub', '환의·이불 정리');
      if (!fi.rows.cable) h += dhot('ekg-fin-row', 'cable', ZS.finish.cable[0], ZS.finish.cable[1], bubInner('🔌', '케이블 정리', '당김 방지'), 'ekg-bub', '케이블 정리');
      if (!fi.rows.safety) h += dhot('ekg-fin-row', 'safety', ZS.finish.safety[0], ZS.finish.safety[1], bubInner('🔔', '호출벨·침상 낮추기', '대상자 안전'), 'ekg-bub', '대상자 안전');
      if (!fi.rows.edu) h += dhot('ekg-fin-edu', null, ZS.finish.edu[0], ZS.finish.edu[1], bubInner('📢', '이상 증상 교육', '0.9초 꾹 누르기'), 'ekg-bub', '이상 증상 교육', 'finEdu');
    } else if (id === 'recordstep') {
      h += dockHTML('🗒 간호기록지 작성', [[false, '기록지 열어 작성하기']]);
      h += '<div class="ekg-chip ekg-bpchip" style="left:auto;right:2%;top:2%;">SpO₂ ' + S.spo2val + '% · HR ' + S.hr + ' · ' + esc(RHYTHM_LABEL[S.rhythm]) + '</div>';
    }
    var __scV = null; try { var __pv = M.refs.ov.querySelector('.ekg-linecard'); if (__pv) __scV = __pv.scrollTop; } catch (ePv) {}
    M.refs.ov.innerHTML = h;
    if (__scV != null) { try { var __pv2 = M.refs.ov.querySelector('.ekg-linecard'); if (__pv2) __pv2.scrollTop = __scV; } catch (ePv2) {} }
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="ekg-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else if (id === 'electrodes') {
      M.refs.tray.classList.remove('hidden');
      M.refs.trayTitle.textContent = '전극 선택'; M.refs.traySub.textContent = '가슴의 정확한 위치로 끌어다 놓으세요';
      ELEC_LIST.forEach(function (e) {
        var on = !!S.elec.placed[e[0]], armed = S.armed === e[0];
        list.insertAdjacentHTML('beforeend', '<button type="button" class="ekg-tray-item' + (on ? ' sel' : (armed ? ' armed' : '')) + '" data-tool="elec" data-k="' + e[0] + '"><span class="tic">' + ic(kindOf(e[1])) + '</span><b>' + esc(e[1]) + '</b><small>' + (on ? '부착 ✓' : e[2].split(' (')[0]) + '</small></button>');
      });
    } else if (id === 'lead') {
      M.refs.tray.classList.remove('hidden');
      M.refs.trayTitle.textContent = '리드 케이블'; M.refs.traySub.textContent = '모니터의 같은 색 포트로 끌어다 놓으세요';
      [['ra', 'RA 리드(흰색)'], ['la', 'LA 리드(검정)'], ['ll', 'LL 리드(빨강)']].forEach(function (e) {
        var on = !!S.lead.connected[e[0]], armed = S.armed === e[0];
        list.insertAdjacentHTML('beforeend', '<button type="button" class="ekg-tray-item' + (on ? ' sel' : (armed ? ' armed' : '')) + '" data-tool="lead" data-k="' + e[0] + '"><span class="tic">' + ic('lead' + e[0]) + '</span><b>' + esc(e[1]) + '</b><small>' + (on ? '연결 ✓' : '모니터 포트') + '</small></button>');
      });
    } else if (id === 'rhythm') {
      M.refs.tray.classList.remove('hidden');
      M.refs.trayTitle.textContent = '리듬 라벨'; M.refs.traySub.textContent = '파형 화면으로 끌어다 판독하세요';
      RHYTHM_OPTS.forEach(function (o) {
        var on = S.rhythmSt.rhOk && S.rhythmSt.rhPick === o[0];
        list.insertAdjacentHTML('beforeend', '<button type="button" class="ekg-tray-item' + (on ? ' sel' : '') + '" data-tool="rhythm" data-k="' + o[0] + '"><span class="tic">' + ic('record') + '</span><b>' + esc(o[1]) + '</b><small>' + (on ? '판독 ✓' : '') + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function checkReady() { var c = S.check; return S.hygList.main.count > 0 && c.openQ === 'open' && c.matched && c.explained && c.curtain; }
  function siteReady() { var s = S.site; return s.sideOk && s.nailOk && s.peri.color && s.peri.edema && s.peri.motion; }
  function spo2Ready() {
    var sp = S.spo2St;
    if (!(sp.power && sp.siteOk && sp.measured)) return false;
    if (!(sp.caut.move && sp.caut.light && sp.caut.report)) return false;
    if (S.hypoxic) return sp.lowAct.airway && sp.lowAct.fowler && sp.lowAct.o2 && sp.lowAct.report;
    return true;
  }
  function skinReady() { var s = S.skin; return s.inspect && s.alcoholDone && s.dryDone && s.hair; }
  function elecReady() { return S.elec.placed.ra && S.elec.placed.la && S.elec.placed.ll; }
  function leadReady() { var l = S.lead; return l.connected.ra && l.connected.la && l.connected.ll && l.power && l.modeOk && l.noiseOk && (!l.disconnected || l.reconnected); }
  function rhythmReady() { var r = S.rhythmSt; if (!(r.calOk && r.rhOk)) return false; if (S.abn) return r.abnAct.check && r.abnAct.report && r.abnAct.watch; return true; }
  function alarmReady() { return ALARM_TGT.hrhi && S.alarm.rows.hrhi && S.alarm.rows.hrlo && S.alarm.rows.spo2lo && S.alarm.rows.alarmon && S.alarm.rows.edu; }
  function finishReady() { return FIN_ROWS.every(function (r) { return S.finish.rows[r[0]]; }) && S.hygList.fin.count > 0; }
  function paintCta() {
    if (!M) return;
    var id = curStep().id, h = '';
    if (S.complete) {
      h = '<button type="button" class="ekg-cta sub" data-act="ekg-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') h = '<button type="button" class="ekg-cta" data-act="ekg-prep-done">준비 완료 →</button>';
    else if (id === 'check') h = '<button type="button" class="ekg-cta" data-act="ekg-check-done">확인 완료 →</button>';
    else if (id === 'site') h = '<button type="button" class="ekg-cta" data-act="ekg-site-done">확인 완료 →</button>';
    else if (id === 'spo2') h = '<button type="button" class="ekg-cta" data-act="ekg-spo2-done">확인 완료 →</button>';
    else if (id === 'skinprep') h = '<button type="button" class="ekg-cta" data-act="ekg-skin-done">확인 완료 →</button>';
    else if (id === 'electrodes') h = '<button type="button" class="ekg-cta" data-act="ekg-elec-done">확인 완료 →</button>';
    else if (id === 'lead') h = '<button type="button" class="ekg-cta" data-act="ekg-lead-done">확인 완료 →</button>';
    else if (id === 'rhythm') h = '<button type="button" class="ekg-cta" data-act="ekg-rhythm-done">확인 완료 →</button>';
    else if (id === 'alarm') h = '<button type="button" class="ekg-cta" data-act="ekg-alarm-done">확인 완료 →</button>';
    else if (id === 'finish') h = '<button type="button" class="ekg-cta" data-act="ekg-finish-done">간호 완료 →</button>';
    else if (id === 'recordstep') h = '<button type="button" class="ekg-cta" data-act="ekg-open-record">간호기록지 작성 →</button>';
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
    if (id === 'site') S.site = newSite();
    if (id === 'spo2') S.spo2St = newSpo2();
    if (id === 'skinprep') S.skin = newSkin();
    if (id === 'electrodes') S.elec = newElec();
    if (id === 'lead') S.lead = newLead();
    if (id === 'rhythm') { S.rhythmSt = newRhythm(); S.rhythmSt.calX = ecgR1(S.hr) + ecgRRpx(S.hr) * 0.55; S.rhythmSt.calInit = true; }
    if (id === 'alarm') S.alarm = newAlarm();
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(16, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(),
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(16, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__EKG2_SESSION = { key: (window.__EKG2_SESSION && window.__EKG2_SESSION.key) || '16ekg|practice', S: S };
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
    var el = document.querySelector('.ekg-scrubzone[data-scrub="' + key + '"] .ekg-scrub-lb');
    if (el) el.innerHTML = html;
  }
  function applyCheckRx() {
    var c = S.check;
    if (c.matched) return;
    c.matched = true; S.armed = null; fx('drop');
    toast('입원팔찌 ↔ 처방지 성명·등록번호 대조 일치 ✓', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyProbe() {
    var sp = S.spo2St;
    if (sp.siteOk) return;
    sp.siteOk = true; sp.probe = true; S.armed = null; fx('drop');
    toast('SpO₂ 센서를 손가락 끝에 부착 ✓ — 손톱 쪽 센서 창', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyElecPad(k, padKey) {
    var el = S.elec;
    if (el.placed[padKey]) return;
    if (k === padKey) {
      el.placed[padKey] = true; S.armed = null; fx('drop');
      var nm = padKey === 'ra' ? 'RA — 우측 쇄골 하방(흰색)' : padKey === 'la' ? 'LA — 좌측 쇄골 하방(검정)' : 'LL — 좌측 하부 늑골(빨강)';
      toast(padKey.toUpperCase() + ' 전극 부착 ✓ — ' + nm, 'ok');
      paintTray(); paintOverlay(); paintCta(); instRefresh(); return;
    }
    var targetTxt = padKey === 'ra' ? '우측 쇄골 하방(오른쪽 쇄골 아래)' : padKey === 'la' ? '좌측 쇄골 하방(왼쪽 쇄골 아래)' : '좌측 하부 늑골(왼쪽 5번째 늑간 중심액와선)';
    addErr('elec-wrong', k.toUpperCase() + ' 전극이 잘못된 위치에 부착됐습니다 — RA는 우측 쇄골 하방(흰색) · LA는 좌측 쇄골 하방(검정) · LL은 좌측 하부 늑골(빨강). ' + k.toUpperCase() + '는 ' + targetTxt + '에 부착 (−2)', 'elec-' + k + '-' + padKey, 2);
    paintOverlay(); paintTray(); instRefresh();
  }
  function applyLeadPort(k, portKey) {
    var ld = S.lead;
    if (k === 'disc') {
      if (portKey !== ld.disconnected) { addErr('lead-reconnect-wrong', '분리된 리드는 ' + ld.disconnected.toUpperCase() + ' — 같은 색 포트로 다시 연결하세요 (−2)', 'lead-rec-wrong', 2); paintOverlay(); return; }
      ld.connected[portKey] = true; ld.reconnected = true; ld.artifact = false; S.armed = null; fx('drop');
      toast(portKey.toUpperCase() + ' 리드 재연결 ✓ — 파형이 안정되었습니다', 'ok');
      paintTray(); paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (ld.connected[k]) return;
    if (k === portKey) {
      ld.connected[k] = true; S.armed = null; fx('drop');
      toast(k.toUpperCase() + ' 리드 연결 ✓ — ' + (k === 'ra' ? '흰색' : k === 'la' ? '검정' : '빨강') + ' 커넥터', 'ok');
      paintTray(); paintOverlay(); paintCta(); instRefresh(); return;
    }
    addErr('lead-port-wrong', k.toUpperCase() + ' 리드 커넥터가 다른 색 포트에 연결됐습니다 — 흰색(RA)·검정(LA)·빨강(LL)을 같은 색 포트에 연결하세요 (−2)', 'lead-port-' + k + '-' + portKey, 2);
    paintOverlay(); instRefresh();
  }
  function applyRhythm(k) {
    var rh = S.rhythmSt;
    if (rh.rhOk) return;
    if (!rh.calOk) { toast('먼저 R파 캘리퍼로 HR을 측정하세요', 'info'); return; }
    rh.rhPick = k;
    if (k === S.rhythm) {
      rh.rhOk = true; fx('ok');
      toast('리듬 판독 ✓ — ' + RHYTHM_LABEL[S.rhythm] + (S.abn ? ' · 즉시 의식·맥박 사정·담당 의사 보고!' : ''), S.abn ? 'warn' : 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    addErr('rhythm-wrong', '리듬 판독 오류 — 이 파형은 ' + RHYTHM_LABEL[S.rhythm] + '입니다 (−2)', 'rhythm-wrong-' + k, 2);
    paintOverlay(); instRefresh();
  }
  function dropAt(uv, key) {
    var id = curStep().id, sp = stageXY(uv);
    if (id === 'check' && key === 'band') {
      if (near(sp.x, sp.y, ZS.check.rx[0], ZS.check.rx[1], 56)) { applyCheckRx(); return; }
      toast('입원팔찌를 처방지의 [성명·등록번호 대조] 칸으로 끌어다 대조하세요', 'info'); return;
    }
    if (id === 'site' && key === 'acetone') {
      var zn = ZS.site.nail;
      if (Math.abs(sp.x - zn[0]) <= zn[2] + 24 && Math.abs(sp.y - zn[1]) <= zn[3] + 24) {
        S.armed = 'acetone'; fx('pick');
        toast('아세톤 솜을 손톱에 대었습니다 — 손톱 위를 좌우로 문질러 매니큐어를 제거하세요', 'ok');
        paintOverlay(); pinstTray(); return;
      }
      toast('아세톤 솜을 손톱(점선 구역)으로 끌어다 놓으세요', 'info'); return;
    }
    if (id === 'spo2' && key === 'probe') {
      if (near(sp.x, sp.y, ZS.spo2.finger[0], ZS.spo2.finger[1], 55)) { applyProbe(); return; }
      if (near(sp.x, sp.y, ZS.spo2.wrist[0], ZS.spo2.wrist[1], 70)) {
        addErr('spo2-wrist', '손목에는 맥박산소측정 센서를 부착하지 않습니다 — 손가락 끝(또는 귀볼)에 부착해야 합니다 (−2)', 'spo2-site', 2);
        paintOverlay(); return;
      }
      toast('SpO₂ 센서 프로브를 손가락 끝(센서 창)으로 끌어다 부착하세요', 'info'); paintOverlay(); return;
    }
    if (id === 'skinprep' && (key === 'swab' || key === 'gauze')) {
      var keys = ['ra', 'la', 'll'];
      for (var i = 0; i < keys.length; i++) {
        var z = ZS.skin.zones[keys[i]];
        if (Math.abs(sp.x - z[0]) <= z[2] + 20 && Math.abs(sp.y - z[1]) <= z[2] + 20) {
          if (key === 'swab' && !S.skin.alcoholDone && !S.skin.al[keys[i]]) { S.armed = 'swab'; fx('pick'); toast('알코올 스왑을 대었습니다 — ' + keys[i].toUpperCase() + ' 부위를 문질러 닦으세요', 'ok'); paintOverlay(); return; }
          if (key === 'gauze' && S.skin.alcoholDone && !S.skin.dryDone && !S.skin.dry[keys[i]]) { S.armed = 'gauze'; fx('pick'); toast('마른 거즈를 대었습니다 — ' + keys[i].toUpperCase() + ' 부위를 문질러 건조하세요', 'ok'); paintOverlay(); return; }
        }
      }
      toast(key === 'swab' ? '알코올 스왑을 RA·LA·LL 부위(점선 원)로 끌어다 놓으세요' : '마른 거즈를 RA·LA·LL 부위(점선 원)로 끌어다 놓으세요', 'info');
      paintOverlay(); return;
    }
    if (id === 'electrodes' && key.indexOf('ec:') === 0) {
      var pk = key.slice(3);
      var pads = ['ra', 'la', 'll'];
      for (var pi = 0; pi < pads.length; pi++) {
        var pp = ZS.elec.pads[pads[pi]];
        if (near(sp.x, sp.y, pp[0], pp[1], 54)) { applyElecPad(pk, pads[pi]); return; }
      }
      var traps = ['v1', 'v2', 'breast', 'sternum'];
      for (var ti = 0; ti < traps.length; ti++) {
        var tp = ZS.elec.traps[traps[ti]];
        if (near(sp.x, sp.y, tp[0], tp[1], 46)) {
          addErr('elec-trap-' + traps[ti], pk.toUpperCase() + ' 전극 — ' + ELEC_TRAP_MSG[traps[ti]], 'elec-trap-' + pk + '-' + traps[ti], 2);
          paintOverlay(); instRefresh(); return;
        }
      }
      if (sp.y > 60 && sp.y < 580) {
        addErr('elec-pos', pk.toUpperCase() + ' 전극이 잘못된 위치에 놓였습니다 — 점선으로 표시된 정확한 부위(우측 쇄골 하방 · 좌측 쇄골 하방 · 좌측 하부 늑골)에 부착하세요 (−2)', 'elec-pos-' + pk + '-' + Math.round(sp.x / 80) + '-' + Math.round(sp.y / 80), 2);
        paintOverlay(); instRefresh(); return;
      }
      toast('전극을 가슴의 부착 위치(점선 원)로 끌어다 놓으세요', 'info'); return;
    }
    if (id === 'lead' && (key.indexOf('ld:') === 0 || key.indexOf('disc') === 0)) {
      var isDisc = key.indexOf('disc') === 0;
      var lk = isDisc ? 'disc' : key.slice(3);
      var want = isDisc ? S.lead.disconnected : lk;
      var ports = ['ra', 'la', 'll'], bestP = '', bestD = 1e9;
      for (var qi = 0; qi < ports.length; qi++) {
        var pt = ZS.lead.ports[ports[qi]];
        var dd = Math.hypot(sp.x - pt[0], sp.y - pt[1]);
        if (dd < bestD) { bestD = dd; bestP = ports[qi]; }
      }
      if (bestD <= 42) { applyLeadPort(lk, bestP); return; }
      toast('모니터 왼쪽의 같은 색 커넥터 포트로 끌어다 놓으세요', 'info'); return;
    }
    if (id === 'rhythm' && key.indexOf('rh:') === 0) {
      var rk = key.slice(3);
      if (!(sp.x >= SCR.x - 6 && sp.x <= SCR.x + SCR.w + 6 && sp.y >= SCR.y - 6 && sp.y <= SCR.y + SCR.h + 6)) {
        toast('리듬 라벨을 모니터의 파형 화면으로 끌어다 놓으세요', 'info'); return;
      }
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
    if (id === 'spo2' && zk === 'finger') {
      if (S.spo2St.siteOk) return;
      if (armed !== 'probe') { toast('SpO₂ 센서 프로브를 끌어다(또는 눌러 선택 후) 이 칸에 부착하세요', 'info'); return; }
      applyProbe(); return;
    }
    if (id === 'electrodes' && (zk === 'ra' || zk === 'la' || zk === 'll')) {
      if (S.elec.placed[zk]) return;
      if (!armed || armed.indexOf('ec:') !== 0) { toast('트레이에서 전극을 끌어다(또는 눌러 선택 후) 이 칸을 누르세요', 'info'); return; }
      applyElecPad(armed.slice(3), zk); return;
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
    if (id === 'site' && d.key === 'nail') {
      if (S.armed !== 'acetone' || S.site.nailOk) return;
      var zn = ZS.site.nail;
      if (Math.abs(sp.x - zn[0]) > zn[2] + 14 || Math.abs(sp.y - zn[1]) > zn[3] + 14) return;
      S.site.nailScrub = Math.min(55, (S.site.nailScrub || 0) + Math.min(dist, 18));
      scrubLabel('nail', '<b>손톱</b><br>아세톤 문지름 ' + Math.round(clamp(S.site.nailScrub / 55, 0, 1) * 100) + '%');
      if (S.site.nailScrub >= 55) {
        S.site.nailOk = true; S.armed = null; fx('hyg_scrub');
        toast('매니큐어·인조손톱 제거 ✓ — 아세톤으로 닦아냄', 'ok');
        paintOverlay(); paintCta(); instRefresh();
      }
      return;
    }
    if (id === 'skinprep') {
      var z = ZS.skin.zones[d.key]; if (!z) return;
      if (Math.abs(sp.x - z[0]) > z[2] + 14 || Math.abs(sp.y - z[1]) > z[2] + 14) return;
      var sk = S.skin;
      if (!sk.alcoholDone) {
        if (S.armed !== 'swab' || sk.al[d.key]) return;
        sk.alProg[d.key] = Math.min(40, (sk.alProg[d.key] || 0) + Math.min(dist, 16));
        scrubLabel(d.key, '<b>' + d.key.toUpperCase() + '</b><br>알코올 문지름 ' + Math.round(clamp(sk.alProg[d.key] / 40, 0, 1) * 100) + '%');
        if (sk.alProg[d.key] >= 40) {
          sk.al[d.key] = true; fx('hyg_scrub');
          if (sk.al.ra && sk.al.la && sk.al.ll) {
            sk.alcoholDone = true; S.armed = null;
            toast('알코올 소독 완료 ✓ — 이제 마른 거즈로 완전히 건조하세요', 'ok');
          } else toast(d.key.toUpperCase() + ' 부위 알코올 소독 ✓', 'ok');
          paintOverlay(); paintCta(); instRefresh();
        }
        return;
      }
      if (!sk.dryDone) {
        if (S.armed !== 'gauze' || sk.dry[d.key]) return;
        sk.dryProg[d.key] = Math.min(30, (sk.dryProg[d.key] || 0) + Math.min(dist, 14));
        scrubLabel(d.key, '<b>' + d.key.toUpperCase() + '</b><br>거즈로 건조 ' + Math.round(clamp(sk.dryProg[d.key] / 30, 0, 1) * 100) + '%');
        if (sk.dryProg[d.key] >= 30) {
          sk.dry[d.key] = true; fx('hyg_scrub');
          if (sk.dry.ra && sk.dry.la && sk.dry.ll) {
            sk.dryDone = true; S.armed = null;
            toast('건조 완료 ✓ — 털 많은 부위는 클리퍼로 정리하세요', 'ok');
          } else toast(d.key.toUpperCase() + ' 부위 건조 ✓', 'ok');
          paintOverlay(); paintCta(); instRefresh();
        }
      }
    }
  }
  function ghostShow(kind, x, y) {
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'ekg-ghost'; M.root.appendChild(M.ghost); }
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
    M.homeBtn = M.root.querySelector('.ekg-home');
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
    if (tool === 'lead') return 'ld:' + k;
    if (tool === 'rhythm') return 'rh:' + k;
    return '';
  }
  function itemIconOf(k) {
    if (k === 'band') return 'band';
    if (k === 'probe') return 'probe';
    if (k === 'acetone') return 'acetone';
    if (k === 'swab') return 'acetone';
    if (k === 'gauze') return 'gauze';
    if (k === 'ec:ra' || k === 'ec:la' || k === 'ec:ll') return 'elec' + k.slice(3, 4).toUpperCase() + k.slice(4);
    if (k.indexOf('ec:') === 0) return k === 'ec:ra' ? 'elecRa' : k === 'ec:la' ? 'elecLa' : 'elecLl';
    if (k.indexOf('ld:') === 0) return 'cable';
    if (k.indexOf('disc') === 0) return 'cable';
    if (k.indexOf('rh:') === 0) return 'record';
    return 'box';
  }
  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'ekg-hyg-cover') { closeHyg(); return; }
    if (t.id === 'ekg-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.ekg-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.ekg-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#ekg-fx')) return;
    if (S.complete && t.closest && t.closest('#ekg-frame')) return;
    var id = curStep().id;
    /* ── 트레이 항목 (드래그 소스) ── */
    var trIt = t.closest && t.closest('.ekg-tray-item');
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
    var di = t.closest && t.closest('.ekg-ditem');
    if (di) {
      if (S.complete) return;
      var dk = di.getAttribute('data-drag');
      S.drag = { mode: 'ditem', k: dk, icon: dk === 'caliper' ? 'box' : itemIconOf(dk), x0: e.clientX, y0: e.clientY, moved: false };
      try { e.preventDefault(); } catch (erD) {}
      return;
    }
    /* ── 문지름 구역 ── */
    var scz = t.closest && t.closest('.ekg-scrubzone');
    if (scz) {
      if (S.complete) return;
      var skey = scz.getAttribute('data-scrub');
      if (id === 'site' && skey === 'nail') {
        if (S.armed !== 'acetone') { toast('먼저 [아세톤 솜]을 손톱 위로 끌어다 놓거나 눌러 선택하세요', 'info'); return; }
        var uv0 = uvFromClient(e.clientX, e.clientY);
        S.drag = { mode: 'scrub', key: 'nail', lu: uv0 ? uv0.u : null, lv: uv0 ? uv0.v : null };
        try { e.preventDefault(); } catch (erS) {}
        return;
      }
      if (id === 'skinprep') {
        if (!S.skin.alcoholDone && S.armed !== 'swab') { toast('먼저 [알코올 스왑]을 부위로 끌어다 놓거나 눌러 선택하세요', 'info'); return; }
        if (S.skin.alcoholDone && !S.skin.dryDone && S.armed !== 'gauze') { toast('먼저 [마른 거즈]를 부위로 끌어다 놓거나 눌러 선택하세요', 'info'); return; }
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
    var d = S.drag, id = curStep().id;
    if (d.mode === 'tray') {
      if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) { d.moved = true; ghostShow(d.icon, e.clientX, e.clientY); }
      if (d.moved) ghostShow(d.icon, e.clientX, e.clientY);
      return;
    }
    if (d.mode === 'ditem') {
      if (d.k === 'caliper') {
        var uvc = uvFromClient(e.clientX, e.clientY);
        if (uvc) {
          var nx = clamp(uvc.u * FW - SCR.x, 4, SCR.w - 4);
          S.rhythmSt.calX = nx;
          var cel = document.querySelector('.ekg-caliper'); if (cel) cel.style.left = pct(SCR.x + nx, FW);
          var line = document.querySelector('.ekg-screenov line[stroke="#ffd166"]'); if (line) { line.setAttribute('x1', nx.toFixed(1)); line.setAttribute('x2', nx.toFixed(1)); }
          var rrt = document.getElementById('ekg-cal-rr'); if (rrt) { rrt.textContent = Math.max(0, Math.round(nx - ecgR1(S.hr))) + ' px'; rrt.setAttribute('x', clamp(nx, 40, 250).toFixed(1)); }
        }
        return;
      }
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
      } else if (ta.el) {
        S._tapAct = null;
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
      if (d.k === 'caliper') {
        var rh = S.rhythmSt, rr = ecgRRpx(S.hr), r1 = ecgR1(S.hr), target = r1 + rr;
        if (!rh.calOk && Math.abs(rh.calX - target) <= 11) {
          rh.calOk = true; rh.measHr = S.hr; rh.calX = target; fx('drop');
          toast('R-R 간격 측정 ✓ — HR ' + S.hr + '회/분', 'ok');
          paintOverlay(); paintCta(); instRefresh();
        } else if (!rh.calOk) {
          toast('캘리퍼를 바로 옆 R파 정점에 맞추세요 (정점 근처로 끌어다 놓기)', 'info');
          paintOverlay();
        }
        return;
      }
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
    if (t.id === 'ekg-rec-note' && S.record) { S.record.note = t.value; return; }
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'ekg-exitcover' || (tgtC.classList && tgtC.classList.contains('ekg-cover')))) return;
    }
    if (e.target && e.target.id === 'ekg-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#ekg-emr') && !e.target.closest("[data-act='ekg-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#ekg-emr') && !e.target.closest("[data-act='ekg-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var di = e.target.closest && e.target.closest('.ekg-ditem');
    if (di) {
      if (S.complete) return;
      var dk = di.getAttribute('data-drag');
      if (dk === 'caliper') return;
      S.armed = (S.armed === dk) ? null : dk; fx('tap');
      paintOverlay(); instRefresh(); return;
    }
    var trIt = e.target.closest && e.target.closest('.ekg-tray-item');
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
        else { if (S.prep.sel.length >= 9) { toast('카트 선반이 가득 찼어요 (최대 9개)', 'info'); return; } S.prep.selMap[idx] = true; S.prep.sel.push(idx); fx('pick'); }
        paintTray(); paintOverlay(); paintCta(); return;
      }
      var tk = trayItemKey(trIt);
      if (tk) {
        if (curStep().id === 'electrodes' && S.elec.placed[tk.slice(3)]) { toast(tk.slice(3).toUpperCase() + ' 전극은 이미 부착했어요', 'info'); return; }
        if (curStep().id === 'lead' && S.lead.connected[tk.slice(3)]) { toast(tk.slice(3).toUpperCase() + ' 리드는 이미 연결했어요', 'info'); return; }
        S.armed = (S.armed === tk) ? null : tk; fx('tap');
        paintTray(); paintOverlay(); instRefresh();
        return;
      }
    }
    if (S.armed && e.target.closest && e.target.closest('#ekg-frame')) {
      var uv = uvFromClient(e.clientX, e.clientY);
      if (uv) { dropAt(uv, S.armed); return; }
    }
  }

  function handleAct(act, el) {
    var i = curStepIdx(), id = curStep().id;
    if (!act) return;
    if (act === 'ekg-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'ekg-exit-stay') { stayInSim(); return; }
    if (act === 'ekg-exit-leave') { exitToHome(); return; }
    if (act === 'ekg-count-skip') { skipCountdown(); return; }
    if (act === 'ekg-retry') { retry(); return; }
    if (act === 'ekg-exit') { exitToHome(); return; }
    if (act === 'ekg-hyg') {
      var mth = el ? el.getAttribute('data-m') : 'gel';
      if (id === 'finish') openHyg('fin', mth);
      else openHyg('main', mth);
      return;
    }
    if (act === 'ekg-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'ekg-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'ekg-hyg-close') { closeHyg(); return; }
    if (act === 'ekg-hyg-start') { hygStart(); return; }
    if (S.complete) return;

    /* ── 1/11 물품 준비 ── */
    if (act === 'ekg-prep-done') {
      if (id !== 'prep') return;
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var missP = S.items.filter(function (it) { return it.ok && !S.prep.selMap[it.i]; });
      if (S.prep.sel.length < okN) { addErr('prep-miss', '물품 준비 누락 — ' + missP[0].name + ' 등 ' + missP.length + '개가 빠졌어요 (−2)', 'prep-miss', 2); return; }
      completeStep('물품 준비 완료'); return;
    }
    /* ── 무대 구역 탭(드롭존) ── */
    if (act === 'ekg-zone') { if (!S.done) handleZoneTap(el.getAttribute('data-k')); return; }

    /* ── 2/11 손위생·대상자 확인·설명·커튼 ── */
    if (act === 'ekg-cq') {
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
    if (act === 'ekg-curtain') {
      if (id !== 'check') return;
      if (S.check.curtain) return;
      S.check.curtain = true; fx('tap'); toast('커튼(프라이버시) 닫음 ✓ — 가슴 노출 시 타인에게 보이지 않도록', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '측정 전 손위생(6단계)을 먼저 수행하세요 (−2)', 'check-hyg', 2); return; }
      if (S.check.openQ !== 'open') { addErr('check-ask', '대상자 확인 누락 — 이름을 개방형으로 질문해야 합니다 (−2)', 'check-ask', 2); return; }
      if (!S.check.matched) { addErr('check-wri', '입원팔찌↔처방(EMR) 대조 누락 — 처방지 칸으로 팔찌를 끌어다 대조해야 합니다 (−2)', 'check-wri', 2); return; }
      if (!S.check.explained) { addErr('check-explain', '대상자에게 목적·절차 설명 누락 (−2)', 'check-explain', 2); return; }
      if (!S.check.curtain) { addErr('check-curtain', '커튼(프라이버시) 닫기 누락 — 가슴 노출 전 반드시 닫습니다 (−2)', 'check-curtain', 2); return; }
      completeStep('손위생·대상자 확인·목적 설명·커튼 완료'); return;
    }
    /* ── 3/11 SpO₂ 측정 부위 점검·준비 ── */
    if (act === 'ekg-side') {
      if (id !== 'site') return;
      var sk0 = el.getAttribute('data-k'); S.site.side = sk0;
      if (sk0 === 'right') { S.site.sideOk = true; fx('tap'); toast('오른손 ✓ — 혈압 커프·IV 없는 반대쪽 손', 'ok'); }
      else { S.site.sideOk = false; addErr('site-side', '혈압 커프·정맥주사(IV)가 있는 팔은 말초 순환이 저하돼 SpO₂ 오차 — 커프·IV 없는 반대쪽 손(오른손)에 부착해야 합니다 (−2)', 'site-side', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-site-trap') {
      if (id !== 'site') return;
      S.site.leaveTrap = true;
      addErr('site-nail', '매니큐어(네일아트)·인조손톱은 빛 흡수를 방해해 SpO₂ 측정 오차 — 아세톤으로 제거해야 합니다 (−2)', 'site-nail', 2);
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'ekg-peri') {
      if (id !== 'site') return;
      var pk0 = el.getAttribute('data-k'); S.site.peri[pk0] = true; fx('tap');
      toast('말초 점검 ✓ — ' + (pk0 === 'color' ? '손끝 색·온도·모세혈관 재충전 확인' : pk0 === 'edema' ? '부종(손가락·손등) 확인' : '손가락 움직임·떨림 확인'), 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-site-done') {
      if (id !== 'site') return;
      if (!S.site.sideOk) { addErr('site-side-miss', '측정 부위 확인 누락 — 혈압 커프·IV 없는 반대쪽 손(오른손) (−2)', 'site-side-miss', 2); return; }
      if (!S.site.nailOk) { addErr('site-nail-miss', '매니큐어 제거 누락 — 매니큐어 방치 −2!', 'site-nail-miss', 2); return; }
      var missP1 = SITE_PERI.filter(function (r) { return !S.site.peri[r[0]]; });
      if (missP1.length) { addErr('site-peri', '말초 점검 누락 — ' + missP1[0][1] + ' (−2)', 'site-peri', 2); return; }
      completeStep('측정 부위 점검·준비 완료 — 오른손·매니큐어 제거·말초 순환 확인'); return;
    }
    /* ── 4/11 SpO₂ 센서 부착·수치·파형 ── */
    if (act === 'ekg-spo2-power') {
      if (id !== 'spo2') return;
      if (S.spo2St.power) return;
      S.spo2St.power = true; fx('tap'); toast('맥박산소측정기 전원 ON ✓ — 센서에 불이 들어옴', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-low-act') {
      if (id !== 'spo2' || !S.hypoxic) return;
      var lak = el.getAttribute('data-k'); S.spo2St.lowAct[lak] = true; fx('tap');
      toast('저산소 대응 ✓ — ' + ({ airway: '기도 개방', fowler: '반좌위', o2: '산소 공급 준비', report: '담당 의사에게 즉시 보고' }[lak] || ''), 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-low-trap') {
      if (id !== 'spo2') return;
      S.spo2St.lowTrap = true;
      addErr('low-trap', '저산소(SpO₂ ' + S.spo2val + '%)를 정상이라고 넘기면 위험 — 기도 개방·반좌위·산소 공급 준비·담당 의사 보고가 필요합니다 (−2)', 'low-trap', 2);
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'ekg-spo2-caut') {
      if (id !== 'spo2') return;
      var cak = el.getAttribute('data-k'); S.spo2St.caut[cak] = true; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-spo2-done') {
      if (id !== 'spo2') return;
      if (!S.spo2St.power) { addErr('spo2-power-miss', '전원·센서 발광 확인 누락 (−2)', 'spo2-power-miss', 2); return; }
      if (!S.spo2St.siteOk) { addErr('spo2-site-miss', 'SpO₂ 센서 부착 누락 — 손가락 끝 (−2)', 'spo2-site-miss', 2); return; }
      if (!S.spo2St.measured) { addErr('spo2-measure-miss', 'Pleth 파형·SpO₂ 수치 확인 누락 (−2)', 'spo2-measure-miss', 2); return; }
      if (S.hypoxic && !(S.spo2St.lowAct.airway && S.spo2St.lowAct.fowler && S.spo2St.lowAct.o2 && S.spo2St.lowAct.report)) { addErr('low-miss', '저산소 대응·보고 누락 — SpO₂ ' + S.spo2val + '%는 기도 개방·반좌위·산소 공급 준비·담당 의사 보고 필요 (−2)', 'low-miss', 2); return; }
      var missC1 = SPO2_CAUT.filter(function (r) { return !S.spo2St.caut[r[0]]; });
      if (missC1.length) { addErr('spo2-caut', '대상자 주의점 설명 누락 — ' + missC1[0][1] + ' (−2)', 'spo2-caut', 2); return; }
      completeStep('SpO₂ 확인 완료 — ' + S.spo2val + '% · Pleth 파형 안정' + (S.hypoxic ? ' · 저산소 대응·의사 보고 ✓' : '')); return;
    }
    /* ── 5/11 전극 부위 피부 준비 ── */
    if (act === 'ekg-skin-inspect') {
      if (id !== 'skinprep') return;
      if (S.skin.inspect) return;
      S.skin.inspect = true; fx('tap'); toast('피부 상태 확인 ✓ — 땀·피지·로션·상처 유무 확인', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-skin-hair') {
      if (id !== 'skinprep') return;
      if (S.skin.hair) return;
      S.skin.hair = true; fx('tap'); toast('전기 클리퍼로 털 정리 ✓ — 피부 손상 없이 전극 접촉 확보', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-skin-trap') {
      if (id !== 'skinprep') return;
      var stk = el.getAttribute('data-k');
      S.skin.razorTrap = true;
      addErr('skin-razor', '전극 부위 털은 전기 클리퍼(면도기)로 정리 — 일반 면도날은 피부를 베어 전극 접촉을 방해합니다 (−2)', 'skin-razor', 2);
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'ekg-skin-done') {
      if (id !== 'skinprep') return;
      if (!S.skin.inspect) { addErr('skin-inspect-miss', '피부 상태 확인 누락 (−2)', 'skin-inspect-miss', 2); return; }
      if (!S.skin.alcoholDone) { addErr('skin-al-miss', '알코올 스왑으로 피지·땀 닦기 누락 (−2)', 'skin-al-miss', 2); return; }
      if (!S.skin.dryDone) { addErr('skin-dry-miss', '건조 누락 — 젖은 피부에 전극을 부착하면 접촉 불량 (−2)', 'skin-dry-miss', 2); return; }
      if (!S.skin.hair) { addErr('skin-hair-miss', '털 정리(클리퍼) 누락 (−2)', 'skin-hair-miss', 2); return; }
      completeStep('피부 준비 완료 — 알코올 스왑 후 마른 거즈로 완전히 건조'); return;
    }
    /* ── 6/11 전극 위치 부착 ── */
    if (act === 'ekg-elec-done') {
      if (id !== 'electrodes') return;
      var missE = ELEC_LIST.filter(function (e) { return !S.elec.placed[e[0]]; });
      if (missE.length) { addErr('elec-miss', '전극 부착 누락 — ' + missE[0][1] + ' (' + missE[0][2] + ') 등 ' + missE.length + '개 (−2)', 'elec-miss', 2); return; }
      completeStep('전극 위치 부착 완료 — RA 우측 쇄골 하방 · LA 좌측 쇄골 하방 · LL 좌측 하부 늑골'); return;
    }
    /* ── 7/11 리드 케이블 연결·모니터 설정 ── */
    if (act === 'ekg-lead-power') {
      if (id !== 'lead') return;
      if (S.lead.power) return;
      S.lead.power = true; fx('tap'); toast('심전도 모니터 전원 ON ✓', 'ok');
      if (S.lead.modeOk) S.lead.artifact = true;
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-lead-noise') {
      if (id !== 'lead') return;
      var lnk = el.getAttribute('data-k');
      if (lnk === 'check') {
        if (S.lead.noiseOk) return;
        S.lead.noiseOk = true; S.lead.artifact = false; fx('tap');
        toast('잡음 점검 ✓ — 전극 접촉·부착 상태와 대상자 움직임 확인, 파형 안정', 'ok');
        if (S.discCase && !S.lead.disconnected) {
          S.lead.disconnected = S.discCase; S.lead.connected[S.discCase] = false; S.lead.reconnected = false; S.lead.artifact = true; fx('warn');
          toast('⚠ ' + S.discCase.toUpperCase() + ' 리드가 분리되었습니다 — 분리된 리드를 같은 색 포트로 다시 연결하세요', 'warn');
        }
        paintTray(); paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (lnk === 'hit') { S.lead.hitTrap = true; addErr('lead-noise-hit', '모니터를 두드리면 파형이 더 흔들리고 기기가 손상될 수 있어요 — 전극 접촉·부착 상태와 대상자 움직임을 점검해야 합니다 (−2)', 'lead-noise-hit', 2); paintOverlay(); return; }
      addErr('lead-noise-pass', '파형 잡음(노이즈)을 그대로 두면 판독 오류 — 전극 접촉·부착 상태와 대상자 움직임(떨림)을 점검해야 합니다 (−2)', 'lead-noise-pass', 2);
      paintOverlay(); return;
    }
    if (act === 'ekg-lead-done') {
      if (id !== 'lead') return;
      var ldy = S.lead;
      if (ldy.disconnected && !ldy.reconnected) { addErr('lead-reconnect-miss', '분리된 ' + ldy.disconnected.toUpperCase() + ' 리드 재연결 누락 — 같은 색 포트로 다시 연결해야 합니다 (−2)', 'lead-rec-miss', 2); return; }
      if (!(ldy.connected.ra && ldy.connected.la && ldy.connected.ll)) { addErr('lead-cable-miss', '리드 케이블 연결 누락 — RA(흰색)·LA(검정)·LL(빨강)을 각 전극에 연결 (−2)', 'lead-cable-miss', 2); return; }
      if (!ldy.power) { addErr('lead-power-miss', '심전도 모니터 전원 켜기 누락 (−2)', 'lead-power-miss', 2); return; }
      if (!ldy.modeOk) { addErr('lead-mode-miss', 'Lead II 미설정 — 유도를 Lead II로 설정해야 합니다 (−2)', 'lead-mode-miss', 2); return; }
      if (!ldy.noiseOk) { addErr('lead-noise-miss', '파형 잡음 점검 누락 — 전극 접촉·대상자 움직임 점검 (−2)', 'lead-noise-miss', 2); return; }
      if (ldy.disconnected && !ldy.reconnected) { addErr('lead-reconnect-miss', '분리된 리드 재연결 누락 (−2)', 'lead-rec-miss', 2); return; }
      completeStep('모니터 설정 완료 — Lead II · 파형 안정'); return;
    }
    /* ── 8/11 EKG 파형 판독·HR·리듬 ── */
    if (act === 'ekg-abn-act') {
      if (id !== 'rhythm') return;
      var aak = el.getAttribute('data-k'); S.rhythmSt.abnAct[aak] = true; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-abn-trap') {
      if (id !== 'rhythm') return;
      addErr('abn-trap', '모니터 알람을 끄고(OFF) 무시하면 부정맥·ST 변화를 놓칩니다 — 즉시 의식·맥박 사정 후 담당 의사에게 보고해야 합니다 (−2)', 'abn-trap', 2);
      return;
    }
    if (act === 'ekg-rhythm-done') {
      if (id !== 'rhythm') return;
      if (!S.rhythmSt.calOk) { addErr('hr-miss', 'HR 측정 누락 — R-R 캘리퍼로 모니터의 심박동수 ' + S.hr + '회/분을 확인 (−2)', 'hr-miss', 2); return; }
      if (!S.rhythmSt.rhOk) { addErr('rhythm-miss', '리듬 판독 누락 — ' + RHYTHM_LABEL[S.rhythm] + ' (−2)', 'rhythm-miss', 2); return; }
      if (S.abn && !(S.rhythmSt.abnAct.check && S.rhythmSt.abnAct.report && S.rhythmSt.abnAct.watch)) { addErr('abn-miss', '부정맥/ST 이상 대응·보고 누락 — 즉시 의식·맥박 사정 후 담당 의사 보고 (−2)', 'abn-miss', 2); return; }
      completeStep('파형 판독 완료 — HR ' + S.hr + '회/분 · ' + RHYTHM_LABEL[S.rhythm]); return;
    }
    /* ── 9/11 알람 범위 설정 ── */
    if (act === 'ekg-alarm-toggle') {
      if (id !== 'alarm') return;
      var al = S.alarm;
      if (!al.rows.alarmon) {
        al.rows.alarmon = true; al.alarmOff = false; fx('tap');
        toast('알람 ON ✓ — 경고음이 울리면 간호사가 확인합니다', 'ok');
      } else {
        al.rows.alarmon = false; al.alarmOff = true;
        addErr('alarm-off', '알람을 OFF(음소거)로 설정하면 저산소·부정맥을 놓칩니다 — 알람 범위를 설정하고 알람 ON을 유지해야 합니다 (−2)', 'alarm-off', 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-alarm-done') {
      if (id !== 'alarm') return;
      var alx = S.alarm;
      if (!alx.rows.hrhi || !alx.rows.hrlo || !alx.rows.spo2lo) { addErr('alarm-range-miss', '알람 범위 설정 누락 — HR 상한 120 · HR 하한 50 · SpO₂ 하한 90%(COPD 88~92%)로 슬라이더를 맞추세요 (−2)', 'alarm-range-miss', 2); return; }
      if (!alx.rows.alarmon) { addErr('alarm-on-miss', '알람 ON 유지 누락 — 알람을 켜 두어야 합니다 (−2)', 'alarm-on-miss', 2); return; }
      if (!alx.rows.edu) { addErr('alarm-edu-miss', '경고음 시 간호사가 확인한다는 설명 누락 (−2)', 'alarm-edu-miss', 2); return; }
      completeStep('알람 범위 설정 완료 — HR ' + alx.hrhi + '/' + alx.hrlo + ' · SpO₂ ' + alx.spo2lo + '% · 알람 ON'); return;
    }
    /* ── 10/11 정리·교육·마무리 손위생 ── */
    if (act === 'ekg-fin-row') {
      if (id !== 'finish') return;
      var frk = el.getAttribute('data-k');
      if (S.finish.rows[frk]) return;
      S.finish.rows[frk] = true; fx('tap');
      toast((frk === 'gown' ? '환의·이불 정리 ✓ — 편안한 자세' : frk === 'cable' ? '케이블이 당기지 않도록 정리 ✓' : '대상자 안전 ✓ — 침상 낮추기·호출벨을 손 닿는 곳에'), 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-finish-done') {
      if (id !== 'finish') return;
      if (!S.finish.rows.edu) { addErr('fin-edu-miss', '이상 증상 교육 누락 — 흉통·호흡곤란·어지럼·전극 부착부 가려움/발진 시 즉시 알리도록 설명 (−2)', 'fin-edu-miss', 2); return; }
      var missF2 = FIN_ROWS.filter(function (r) { return !S.finish.rows[r[0]]; });
      if (missF2.length) { addErr('fin-miss', '마무리 누락 — ' + missF2[0][1].split(' — ')[0].split(' · ')[0] + ' (−2)', 'fin-miss', 2); return; }
      if (S.hygList.fin.count < 1) { addErr('fin-hyg', '마무리 손위생 누락 — 측정·모니터 후 손소독제 6단계 손위생 (−2)', 'fin-hyg', 2); return; }
      completeStep('정리·이상 증상 교육·마무리 손위생 완료'); return;
    }
    if (act === 'ekg-open-record') { if (id !== 'finish' && id !== 'recordstep') return; fx('tap'); openRecord(); return; }
    if (act === 'ekg-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'ekg-rec-check') {
      var ci2 = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.ekg-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci2] = !S.record.checks[ci2]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.ekg-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'ekg-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.ekg-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.ekg-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'ekg-rec-submit') {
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
    var c = S.check, st = S.site, sp = S.spo2St, sk = S.skin, el = S.elec, ld = S.lead, rh = S.rhythmSt, al = S.alarm, fi = S.finish;
    return {
      engine: 'ekgsim2', version: VERSION, id: 16, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, caseId: S.caseId, caseNote: S.caseNote, emr: S.emr, rxText: S.rxText, records: S.record.note,
      hr: S.hr, spo2val: S.spo2val, rhythm: S.rhythm, rhythmLabel: RHYTHM_LABEL[S.rhythm], hypoxic: !!S.hypoxic, abn: !!S.abn, discCase: S.discCase || '', respDefault: respTextOf(),
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { openQ: c.openQ, trapClosed: !!c.trapClosed, matched: !!c.matched, explained: !!c.explained, curtain: !!c.curtain, ready: checkReady() },
      site: { side: st.side, sideOk: !!st.sideOk, nailScrub: st.nailScrub || 0, nailOk: !!st.nailOk, leaveTrap: !!st.leaveTrap, peri: Object.assign({}, st.peri), ready: siteReady() },
      spo2St: { power: !!sp.power, probe: !!sp.probe, siteOk: !!sp.siteOk, measured: !!sp.measured, caut: Object.assign({}, sp.caut), lowAct: Object.assign({}, sp.lowAct), lowTrap: !!sp.lowTrap, ready: spo2Ready() },
      skin: { inspect: !!sk.inspect, alcoholDone: !!sk.alcoholDone, dryDone: !!sk.dryDone, al: Object.assign({}, sk.al), alProg: Object.assign({}, sk.alProg), dry: Object.assign({}, sk.dry), dryProg: Object.assign({}, sk.dryProg), hair: !!sk.hair, razorTrap: !!sk.razorTrap, ready: skinReady() },
      elec: { placed: Object.assign({}, el.placed), wrong: el.wrong.length, ready: elecReady() },
      lead: { connected: Object.assign({}, ld.connected), power: !!ld.power, mode: ld.mode, modeOk: !!ld.modeOk, artifact: !!ld.artifact, noiseOk: !!ld.noiseOk, disconnected: ld.disconnected || '', reconnected: !!ld.reconnected, hitTrap: !!ld.hitTrap, ready: leadReady() },
      rhythmSt: { calX: Math.round((rh.calX || 0) * 10) / 10, calOk: !!rh.calOk, measHr: rh.measHr || 0, rhPick: rh.rhPick, rhOk: !!rh.rhOk, abnAct: Object.assign({}, rh.abnAct), ready: rhythmReady() },
      alarm: { hrhi: al.hrhi, hrlo: al.hrlo, spo2lo: al.spo2lo, rows: Object.assign({}, al.rows), alarmOff: !!al.alarmOff, ready: alarmReady() },
      finish: { rows: Object.assign({}, fi.rows), fin: S.hygList.fin.count > 0, ready: finishReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed, hold: S.hold ? S.hold.k : null,
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function markDoneBefore(i) {
    if (i >= 2) { S.hygList.main.count = 1; S.check = { openQ: 'open', trapClosed: false, matched: true, explained: true, curtain: true }; }
    if (i >= 3) S.site = { side: 'right', sideOk: true, nailScrub: 55, nailOk: true, leaveTrap: false, peri: { color: true, edema: true, motion: true } };
    if (i >= 4) S.spo2St = { power: true, probe: true, siteOk: true, measured: true, lowAct: { airway: true, fowler: true, o2: true, report: true }, lowTrap: false, caut: { move: true, light: true, report: true } };
    if (i >= 5) S.skin = { inspect: true, swabOn: true, al: { ra: true, la: true, ll: true }, alProg: { ra: 40, la: 40, ll: 40 }, dryProg: { ra: 30, la: 30, ll: 30 }, dry: { ra: true, la: true, ll: true }, alcoholDone: true, dryDone: true, hair: true, wetTrap: false, razorTrap: false };
    if (i >= 6) S.elec = { placed: { ra: true, la: true, ll: true }, wrong: [] };
    if (i >= 7) S.lead = { connected: { ra: true, la: true, ll: true }, power: true, mode: 1, modeOk: true, artifact: false, noiseOk: true, disconnected: '', reconnected: false, hitTrap: false };
    if (i >= 8) { var r0 = ecgR1(S.hr), rr0 = ecgRRpx(S.hr); S.rhythmSt = { calX: r0 + rr0, calInit: true, calOk: true, measHr: S.hr, rhPick: S.rhythm, rhOk: true, abnAct: { check: true, report: true, watch: true } }; }
    if (i >= 9) S.alarm = { hrhi: 120, hrlo: 50, spo2lo: 90, rows: { hrhi: true, hrlo: true, spo2lo: true, alarmon: true, edu: true }, alarmOff: false };
    if (i >= 10) { S.finish = { rows: { cable: true, gown: true, edu: true, safety: true } }; S.hygList.fin.count = 1; }
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.hold = null; S.complete = null;
    S.hygList = { main: newHyg(), fin: newHyg() };
    S.check = newCheck(); S.site = newSite(); S.spo2St = newSpo2(); S.skin = newSkin(); S.elec = newElec(); S.lead = newLead(); S.rhythmSt = newRhythm(); S.alarm = newAlarm(); S.finish = newFinish(); S.record = newRecord();
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < 9) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    markDoneBefore(i);
    enterStep(i);
  }

  window.NS_EKGSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 16; } catch (e) { return true; }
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
    var f = document.querySelector('.ekg-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.ekg-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('ekg-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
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
    var h = '<div class="ekg-cover" id="ekg-hyg-cover"><div class="ekg-hygcard">' +
      '<div class="ekg-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="ekg-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="ekg-hyg-body">' +
        '<div class="ekg-hyg-frame" id="ekg-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
          '<svg class="ekg-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="ekg-hyg-img" id="ekg-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="ekg-hyg-ring" id="ekg-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="ekg-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="ekg-hyg-step">' + methodName + '</div><div class="ekg-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="ekg-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="ekg-hyg-cta"><button type="button" data-act="ekg-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="ekg-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="ekg-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="ekg-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="ekg-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="ekg-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="ekg-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, e = S.emr || {};
    return '<div class="ekg-emr" id="ekg-emr"><div class="ekg-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="ekg-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="ekg-emr-sec"><div class="h">대상자</div>' +
        '<div class="ekg-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="ekg-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="ekg-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="ekg-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="ekg-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="ekg-emr-row"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div></div>' +
      '<div class="ekg-emr-sec"><div class="h">처방 · 모니터링 기준</div>' +
        '<div class="ekg-emr-rx">' + esc(S.rxText) + '</div>' +
        (e.order ? '<div class="ekg-emr-row" style="margin-top:4px;"><span>처방</span><b>' + esc(e.order) + '</b></div>' : '') +
        (e.note ? '<div class="ekg-emr-row"><span>메모</span><b>' + esc(e.note) + '</b></div>' : '') +
        '<div class="ekg-emr-row"><span>SpO₂ 정상범위</span><b>95~100% · &lt; 94% 저산소 분기(기도 개방·반좌위·산소 공급 준비·의사 보고)</b></div>' +
        '<div class="ekg-emr-row"><span>측정 부위</span><b>혈압 커프·정맥주사(IV) 없는 반대쪽 손(오른손) · 매니큐어(네일아트)·인조손톱은 아세톤으로 제거 · 말초 순환·부종·움직임 확인</b></div>' +
        '<div class="ekg-emr-row"><span>센서 부착</span><b>전원 켜고 센서 발광 확인 → 손가락 끝(손톱 쪽 센서 창)에 부착 → Pleth 파형 안정 확인 후 수치 읽기</b></div>' +
        '<div class="ekg-emr-row"><span>전극 위치</span><b>RA 오른쪽 쇄골 아래(흰색) · LA 왼쪽 쇄골 아래(검정) · LL 왼쪽 5번째 늑간 중심액와선/좌측 하부 늑골(빨간색) — 유방·뼈 돌출부 부착 금지, 젤 패드 누르지 않음</b></div>' +
        '<div class="ekg-emr-row"><span>피부 준비</span><b>알코올 스왑으로 피지·땀 닦기 → 마른 거즈로 완전히 건조 (젖은 피부·로션 위 부착 금지) · 털 많은 부위는 클리퍼 정리(일반 면도날 금지)</b></div>' +
        '<div class="ekg-emr-row"><span>모니터 설정</span><b>리드 케이블 RA(흰색)·LA(검정)·LL(빨강) 연결 → 전원 → <b>Lead II</b> 설정 → 잡음 시 전극 접촉·대상자 움직임 점검</b></div>' +
        '<div class="ekg-emr-row"><span>HR·리듬</span><b>정상 동율동(NSR) HR 60~100회/분 · 동성 빈맥/동성 서맥/심방세동/ST분절 상승/심실세동 분기 → 즉시 의식·맥박 사정·담당 의사 보고(알람 끄고 무시 금지)</b></div>' +
        '<div class="ekg-emr-row"><span>알람 설정</span><b>HR 상한 120·하한 50회/분 · SpO₂ 하한 90%(COPD 88~92% 목표) · 알람 ON 유지 · 경고음 시 간호사가 확인함을 대상자에게 설명</b></div>' +
        '<div class="ekg-emr-row"><span>교육·안전</span><b>팔 움직임 제한·강한 외부 빛 회피·손가락 통증/습기 시 보고 · 흉통/호흡곤란/어지럼/전극 부착부 가려움·발진 시 즉시 보고 · 호출벨 손 닿는 곳</b></div></div>' +
      '</div>';
  }
  function ccLine() {
    var c = String((S.patient && S.patient.cc) || '').trim();
    if (/호소함/.test(c)) return c;
    return c + ' — 말초산소포화도 측정과 심전도 모니터 적용에 대해 호소함';
  }
  function respTextOf() {
    if (S.abn) return RHYTHM_ACT[S.rhythm];
    if (S.hypoxic) return 'SpO₂ 저하 확인 — 기도 개방·반좌위·산소 공급 준비 후 담당 의사에게 즉시 보고함';
    return '정상 동율동(NSR) 확인 — 특이 증상 없이 측정·모니터 적용을 협조적으로 수행함';
  }
  function recordHTML() {
    var r = S.record, p = S.patient;
    var RCHECKS = recordChecks();
    var doneN = r.checks.filter(Boolean).length;
    var h = '<div class="ekg-cover" id="ekg-rec-cover"><div class="ekg-record">' +
      '<div class="ekg-rec-hd"><b>🗒 간호기록지 · 말초산소포화도 측정과 심전도 모니터 적용</b><span class="stamp">' + stampText() + '</span><button type="button" class="x" data-act="ekg-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;color:#24383c;">×</button></div>' +
      '<div class="ekg-rec-body">' +
        '<div class="ekg-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="ekg-rec-cc"><span>주호소(c.c)</span><b>' + esc(ccLine()) + '</b></div>' +
        '<div class="ekg-rec-sec"><div class="lb">측정·모니터링 기록 <em>직접 확인·수행한 내용</em></div><div class="ekg-rec-grid">' +
          '<div class="ekg-rec-field"><span>처방 · 진단</span><b>' + esc(rxSummary()) + ' · ' + esc(p.dx) + '</b></div>' +
          '<div class="ekg-rec-field"><span>SpO₂ (부위)</span><b>오른손 손가락 끝(혈압 커프·IV 없는 반대쪽 손) · SpO₂ ' + S.spo2val + '% · PR ' + S.hr + '회/분 · Pleth 파형 안정</b></div>' +
          '<div class="ekg-rec-field"><span>손톱·말초 순환</span><b>매니큐어·네일아트 아세톤 제거 · 손끝 색·온도·모세혈관 재충전·부종·움직임 확인 · 팔 움직임 제한·강한 빛 회피·통증/습기 시 보고 설명</b></div>' +
          '<div class="ekg-rec-field"><span>피부 준비</span><b>피부 상태 확인 → 알코올 스왑으로 피지·땀 닦기 → 마른 거즈로 완전히 건조 · 털 많은 부위 클리퍼(전기면도기) 정리</b></div>' +
          '<div class="ekg-rec-field"><span>전극 위치</span><b>RA 우측 쇄골 하방(흰색) · LA 좌측 쇄골 하방(검정) · LL 좌측 5번째 늑간 중심액와선/좌측 하부 늑골(빨간색)</b></div>' +
          '<div class="ekg-rec-field"><span>모니터 설정</span><b>리드 케이블 연결(RA 흰색·LA 검정·LL 빨강) · 전원 ON · Lead II 설정 · 잡음 시 전극 접촉·움직임 점검</b></div>' +
          '<div class="ekg-rec-field"><span>EKG 리듬 · HR</span><b>Lead II · HR ' + S.hr + '회/분 · ' + esc(RHYTHM_LABEL[S.rhythm]) + '</b></div>' +
          '<div class="ekg-rec-field"><span>알람 설정</span><b>HR 상한 120 · HR 하한 50 · SpO₂ 하한 90%(COPD 88~92% 목표) · 알람 ON 유지 · 경고음 시 간호사 확인 설명</b></div>' +
          '<div class="ekg-rec-field"><span>대상자 반응</span><b>' + esc(respTextOf()) + '</b></div>' +
          '<div class="ekg-rec-field"><span>이상 증상 교육 · 안전</span><b>흉통·호흡곤란·어지럼·전극 부착부 가려움/발진 시 즉시 보고 · 케이블·환의 정리 · 침상 낮추기·호출벨 손 닿는 곳 · 마무리 손위생 시행</b></div>' +
        '</div></div>' +
        '<div class="ekg-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RCHECKS.length + '</em></div><div class="ekg-rec-checks">';
    RCHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="ekg-rec-check' + (on ? ' on' : '') + '" data-act="ekg-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="ekg-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="ekg-rec-resps">';
    RECORD_RESPS_UI.forEach(function (t) { h += '<button type="button" class="ekg-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="ekg-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="ekg-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="ekg-rec-note" id="ekg-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="ekg-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="ekg-rec-submit"' + (doneN === RCHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var h = '<div class="ekg-cover" id="ekg-res-cover"><div class="ekg-result">' +
      '<div class="ekg-res-top">' +
        '<div class="ekg-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="ekg-res-title"><div class="k">핵심기본간호술 4.1판 · 평가항목 16</div><h2>16 말초산소포화도 측정과 심전도 모니터 적용</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="ekg-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="ekg-res-body">' +
        '<div class="ekg-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="ekg-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="ekg-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="ekg-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="ekg-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="ekg-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      '<div class="ekg-res-ft"><button type="button" class="retry" data-act="ekg-retry">다시 연습하기</button><button type="button" class="exit" data-act="ekg-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="ekg-cover ekg-exitcover" id="ekg-exitcover"><div class="ekg-exitcard" role="dialog" aria-modal="true" aria-labelledby="ekg-exit-title">' +
      '<div class="ekg-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="ekg-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="ekg-exit-actions"><button type="button" class="stay" data-act="ekg-exit-stay">계속 연습</button><button type="button" class="leave" data-act="ekg-exit-leave">나가기</button></div>' +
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
    var __hi = M.refs.fx.querySelector('#ekg-hyg-img');
    if (__hi) {
      if (__hi.complete && __hi.naturalWidth === 0) { if (__hi.parentNode) __hi.parentNode.classList.add('hyg-img-failed'); }
      __hi.addEventListener('error', function () { if (__hi.parentNode) __hi.parentNode.classList.add('hyg-img-failed'); });
    }
  }
})();
