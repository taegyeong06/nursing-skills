/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.29.0 — 16번 말초산소포화도(Pulse oximeter) 측정과 심전도 모니터(EKG monitor) 적용 「2D 벡터 황금 엔진」(NS_EKGSIM)
   ─ 01~15번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 맥박산소측정기·심전도 모니터 본체·EKG 케이블(3/5리드)·일회용 전극 패드·알코올 스왑·마른 거즈·아세톤(매니큐어 제거용)·손소독제·간호기록지 + 함정: 젖은 재사용 전극 패드·Foley 카테터·일반 면도날)
      → 2) 손위생(파란 원 6단계) + 대상자 확인(개방형 질문·입원팔찌↔처방 대조) + 목적·절차 설명 & 커튼(프라이버시) 닫기 (폐쇄형 질문 −2)
      → 3) SpO₂ 측정 부위 점검·준비 — 혈압 커프·IV 없는 반대쪽 손(오른손), 말초 순환(색·온도·모세혈관 재충전)·부종·손가락 움직임 확인, 매니큐어(네일아트)·인조손톱 아세톤 제거 (커프 있는 팔 −2, 매니큐어 방치 −2)
      → 4) SpO₂ 센서 부착 & 수치·파형(Pleth) 확인 — 전원·센서 발광 확인 → 손가락 끝 부착 → Pleth 파형 안정 + SpO₂ 수치 (SpO₂ < 94% 저산소 분기 → 기도 개방·반좌위·산소 공급 준비·의사 보고!) + 주의점 3가지 설명
      → 5) 심전도 전극 부착 부위 피부 준비 — 피지·땀 알코올 스왑으로 닦고 완전히 마른 거즈로 건조(젖은 채 부착·로션 위 −2), 털 많은 부위 클리퍼 정리(일반 면도날 −2)
      → 6) 전극 위치 부착 (RA · LA · LL 직접 배치!) — RA(우측 쇄골 하방·흰색) · LA(좌측 쇄골 하방·검정) · LL(좌측 하부 늑골 · 왼쪽 5번째 늑간 중심액와선·빨간색) (위치 바뀜·색상 혼동 −2, 유방·뼈 돌출부 직접 부착 −2)
      → 7) 리드 케이블 연결 & 모니터 전원·파형 설정 — Lead II 선택(Lead I/III·V1 오답 −2), 잡음 시 전극 접촉·떨림 점검
      → 8) EKG 파형 판독 & HR · 리듬 확인 — 정상 동율동(NSR) vs 동성 빈맥/동성 서맥/심방세동/ST분절 상승/심실세동 분기 → 즉시 의식·맥박 사정·의사 보고 (알람 끄고 무시 −2!)
      → 9) 알람 범위 설정 — HR 상·하한(120/50), SpO₂ 하한(90%, COPD 88~92%) · 알람 ON 유지 (알람 OFF/음소거 방치 −2!)
      → 10) 커튼·환의·케이블 정리 · 대상자 안전 · 이상 증상(흉통/호흡곤란/전극 가려움) 교육 · 마무리 손위생
      → 11) 간호기록지(주호소 c.c·~을 호소함·본명 0건·SpO₂ %/부위·EKG 리듬/HR/Lead II·알람 설정·대상자 반응·scrollTop 보존) → 성적표
   ─ 모든 선택자 .ekg-root 하위 스코프 격리 · html[data-ekgsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var VERSION = '2.29.0';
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
  var CHECK_ROWS = [
    ['explain', '③ 대상자에게 SpO₂ 측정·심전도 모니터 적용의 목적과 절차를 설명했다'],
    ['curtain', '④ 커튼(프라이버시)을 닫아 가슴 노출 시 타인에게 보이지 않도록 했다']
  ];
  var SITE_PERI = [
    ['color', '손끝 색·온도·모세혈관 재충전(말초 순환)을 확인'],
    ['edema', '부종(손가락·손등)이 있는지 확인'],
    ['motion', '손가락 움직임·떨림을 확인 (측정 중 움직이면 파형이 흔들림)']
  ];
  var SPO2_CAUT = [
    ['move', '팔을 많이 움직이지 않도록 설명 (말초 순환을 정확히 측정)'],
    ['light', '강한 외부 빛이 센서에 비치지 않도록 설명'],
    ['report', '손가락이 아프거나 습기 차면 바로 보고하도록 설명']
  ];
  var LOW_ACT = [
    ['airway', '기도를 개방한다 (두부 후굴·턱 들기 등)'],
    ['fowler', '반좌위(상체 30~45° 올리기)로 자세를 돕는다'],
    ['o2', '산소 공급을 준비한다 (담당 의사 처방·유량 확인)'],
    ['report', '담당 의사에게 즉시 보고한다']
  ];
  var SKIN_ROWS = [
    ['inspect', '① 가슴 노출 후 전극 부착 부위의 피부 상태 확인 (땀·피지·로션·상처)'],
    ['alcohol', '② 알코올 스왑으로 피지·땀을 닦는다 (부착 부위별)'],
    ['dry', '③ 마른 거즈로 완전히 건조시킨다 (젖은 피부·로션 위에 부착 금지)'],
    ['hair', '④ 털이 많은 부위는 클리퍼(전기면도기)로 정리한다']
  ];
  var ELEC_LIST = [
    ['ra', 'RA 전극(흰색)', '오른쪽 쇄골 아래 (우측 쇄골 하방)'],
    ['la', 'LA 전극(검정)', '왼쪽 쇄골 아래 (좌측 쇄골 하방)'],
    ['ll', 'LL 전극(빨강)', '왼쪽 5번째 늑간 중심액와선 (좌측 하부 늑골)']
  ];
  /* 가슴(흉부) 도식 위 전극 부착 지점 — % 좌표(프레임 990×605 기준 · ekg_electrodes.webp의 패드 위치에 맞춤) · trap은 함정(유방·뼈 돌출부·V 유도 자리) · 7번째 값은 라벨 왼쪽 표시 */
  var ELEC_SPOTS = [
    ['ra', 0.374, 0.426, '우측 쇄골 하방', 'RA · 흰색', false, true],
    ['la', 0.607, 0.333, '좌측 쇄골 하방', 'LA · 검정', false, false],
    ['ll', 0.700, 0.622, '좌측 하부 늑골', 'LL · 빨강', false, true],
    ['lbreast', 0.657, 0.499, '좌측 유방 위', '함정 — 유방 위 −2', true, false],
    ['sternum', 0.505, 0.405, '흉골 정중앙', '함정 — 뼈 돌출부 −2', true, false],
    ['vspot', 0.573, 0.484, 'V 유도 자리', '함정 — 5리드 자리', true, true]
  ];
  var ELEC_TRAP_MSG = {
    lbreast: '좌측 유방 위는 유방 조직이 있어 전극 접촉이 불안정합니다 — 유방·뼈 돌출부를 피해 부착해야 합니다 (−2)',
    sternum: '흉골 정중앙은 뼈 돌출부라 전극이 밀착되지 않습니다 — 뼈 돌출부를 피해 부착해야 합니다 (−2)',
    vspot: '그 자리는 5리드의 흉부 유도(V) 자리입니다 — 3리드(RA·LA·LL)는 사지유도 위치에 부착합니다 (−2)'
  };
  var LEAD_MODES = [
    ['lead1', 'Lead I'], ['lead2', 'Lead II'], ['lead3', 'Lead III'], ['v1', 'V1 (흉부 유도)']
  ];
  var LEAD_NOISE = [
    ['check', '전극 접촉·부착 상태와 대상자 움직임(떨림)을 점검한다', '정답'],
    ['hit', '모니터를 두드려 파형을 살린다', '함정'],
    ['pass', '잡음이 있어도 그대로 진행한다', '함정 — −2']
  ];
  var ALARM_ROWS = [
    ['hrhi', '① HR 상한 — 120회/분'],
    ['hrlo', '② HR 하한 — 50회/분'],
    ['spo2lo', '③ SpO₂ 하한 — 90% (COPD은 88~92% 목표)'],
    ['alarmon', '④ 알람 ON 유지 — 음소거(OFF) 아님'],
    ['edu', '⑤ 경고음이 울리면 간호사가 확인한다고 대상자에게 설명']
  ];
  var FIN_ROWS = [
    ['cable', '① 측정 기계 줄(케이블)이 당기지 않도록 정리'],
    ['gown', '② 환의·이불 정리, 대상자를 편안한 자세로 해준다'],
    ['edu', '③ 이상 증상 교육 — 흉통·호흡곤란·어지럼·전극 부착부 가려움/발진 시 즉시 알리도록 설명'],
    ['safety', '④ 대상자 안전 — 침상 낮추기·호출벨을 손 닿는 곳에 둔다']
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
  function newCheck() { return { ask: '', askOk: false, wri: { name: false, reg: false }, explain: false, curtain: false }; }
  function newSite() { return { side: '', sideOk: false, nail: '', nailOk: false, peri: { color: false, edema: false, motion: false } }; }
  function newSpo2() { return { power: false, site: '', siteOk: false, measured: false, caut: { move: false, light: false, report: false }, lowAct: { airway: false, fowler: false, o2: false, report: false }, lowTrap: false }; }
  function newSkin() { return { rows: { inspect: false, alcohol: false, dry: false, hair: false }, wet: false }; }
  function newElec() { return { sel: '', placed: { ra: false, la: false, ll: false }, wrong: [] }; }
  function newLead() { return { cable: false, power: false, mode: '', modeOk: false, noise: '', noiseOk: false }; }
  function newRhythm() { return { hrPick: '', hrOk: false, rhPick: '', rhOk: false, abnAct: { check: false, report: false, watch: false } }; }
  function newAlarm() { return { rows: { hrhi: false, hrlo: false, spo2lo: false, alarmon: false, edu: false }, alarmOff: false }; }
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
    var hrOpts = [hr + 18, hr, Math.max(34, hr - 14)];
    var st = {
      id: 16, name: '16 말초산소포화도 측정과 심전도 모니터 적용', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 780, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }), stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; }),
      patient: pt, rxText: rxText, emr: emr, caseId: caseId, caseNote: cs ? cs.note : '',
      hr: hr, spo2val: sv, rhythm: rhythm, hypoxic: hypoxic, abn: abn, hrOpts: hrOpts,
      items: buildItems(), prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false,
      hygList: { main: newHyg(), fin: newHyg() },
      check: newCheck(), site: newSite(), spo2St: newSpo2(), skin: newSkin(), elec: newElec(), lead: newLead(), rhythmSt: newRhythm(), alarm: newAlarm(), finish: newFinish(), record: newRecord(),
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
      if (!c.askOk) return '대상자 확인 — 이름을 개방형으로 질문하세요(폐쇄형 질문 "OO님 맞으시죠?"는 −2!).';
      if (!(c.wri.name && c.wri.reg)) return '입원팔찌와 처방(EMR)을 대조하세요 — 성명·등록번호 ' + ((c.wri.name ? 1 : 0) + (c.wri.reg ? 1 : 0)) + '/2.';
      if (!c.explain) return '대상자에게 SpO₂ 측정·심전도 모니터 적용의 목적과 절차를 설명하세요.';
      if (!c.curtain) return '커튼(프라이버시)을 닫아 주세요 — 가슴 노출 시 타인에게 보이지 않도록.';
      return '손위생·대상자 확인·목적 설명·커튼 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'site') {
      var st = S.site;
      if (!st.sideOk) return 'SpO₂ 측정 부위를 고르세요 — 왼팔에는 혈압 커프와 IV 라인이 있습니다. 커프·IV 없는 반대쪽 손은?';
      if (st.nail !== 'remove') return '손톱 상태 확인 — 매니큐어(네일아트)·인조손톱은 빛 흡수를 방해해 측정 오차를 줍니다(아세톤으로 제거).';
      var missP = SITE_PERI.filter(function (r) { return !st.peri[r[0]]; });
      if (missP.length) return '말초 점검 ' + (3 - missP.length) + '/3 — ' + missP[0][1].replace(/^[①②③]\s*/, '') + '.';
      return '측정 부위 점검·준비 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'spo2') {
      var sp = S.spo2St;
      if (!sp.power) return '맥박산소측정기 전원을 켜고 센서에 불이 들어오는지 확인하세요.';
      if (!sp.siteOk) return '센서 부착 부위를 고르세요 — 손가락 끝(손톱 쪽에 센서 창)에 부착합니다.';
      if (!sp.measured) return '[수치·파형 확인 →]을 눌러 Pleth 파형과 SpO₂ 수치를 읽으세요.';
      if (S.hypoxic) {
        var missL = LOW_ACT.filter(function (r) { return !sp.lowAct[r[0]]; });
        if (missL.length) return '⚠ SpO₂ ' + S.spo2val + '% 저산소! 대응 ' + (4 - missL.length) + '/4 — ' + missL[0][1].replace(/^[①②③④]\s*/, '');
      }
      var missC = SPO2_CAUT.filter(function (r) { return !sp.caut[r[0]]; });
      if (missC.length) return '주의점 설명 ' + (3 - missC.length) + '/3 — ' + missC[0][1].replace(/^[①②③④]\s*/, '').split(' (')[0];
      return 'SpO₂ 확인 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'skinprep') {
      var sk = S.skin;
      var missS = SKIN_ROWS.filter(function (r) { return !sk.rows[r[0]]; });
      if (missS.length) return '피부 준비 ' + (4 - missS.length) + '/4 — ' + missS[0][1].replace(/^[①②③④]\s*/, '');
      return '피부 준비 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'electrodes') {
      var el = S.elec, pn = (el.placed.ra ? 1 : 0) + (el.placed.la ? 1 : 0) + (el.placed.ll ? 1 : 0);
      if (pn < 3) return '전극 부착 ' + pn + '/3 — 오른쪽 트레이에서 전극을 고른 뒤 가슴의 정확한 위치를 누르세요. RA(우측 쇄골 하방·흰색) · LA(좌측 쇄골 하방·검정) · LL(좌측 하부 늑골·빨간색).';
      return '전극 3개 부착 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'lead') {
      var ld = S.lead;
      if (!ld.cable) return '리드 케이블을 전극에 연결하세요 — RA(흰색)·LA(검정)·LL(빨강)을 각 전극에 정확히.';
      if (!ld.power) return '심전도 모니터 전원을 켜세요.';
      if (!ld.modeOk) return '모니터 유도를 선택하세요 — 심전도 모니터링의 기본은 Lead II입니다(Lead I/III·V1 오답 −2).';
      if (!ld.noiseOk) return 'Lead II 파형에 잡음(노이즈)이 섞여 보입니다 — 전극 접촉·부착 상태와 대상자 움직임을 점검하세요.';
      return '모니터 설정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'rhythm') {
      var rh = S.rhythmSt;
      if (!rh.hrOk) return '모니터의 HR(심박동수)을 확인해 고르세요 — Lead II 파형의 RR 간격을 보고 HR을 읽습니다.';
      if (!rh.rhOk) return 'Lead II 파형의 리듬을 판독하세요 — 정상 동율동(NSR)인지, 빈맥·서맥·심방세동·ST 상승인지.';
      if (S.abn) {
        var missA = [['check', '즉시 대상자 의식·맥박 사정'], ['report', '담당 의사에게 즉시 보고'], ['watch', '모니터 파형·활력징후 지속 관찰']].filter(function (r) { return !rh.abnAct[r[0]]; });
        if (missA.length) return '⚠ ' + RHYTHM_LABEL[S.rhythm] + ' — 응급 대응 ' + (3 - missA.length) + '/3: ' + missA[0][1] + ' (알람 끄고 무시 −2!).';
      }
      return '파형 판독 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'alarm') {
      var al = S.alarm, missAl = ALARM_ROWS.filter(function (r) { return !al.rows[r[0]]; });
      if (missAl.length) return '알람 설정 ' + (5 - missAl.length) + '/5 — ' + missAl[0][1].replace(/^[①②③④⑤]\s*/, '');
      return '알람 설정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'finish') {
      var fi = S.finish, missF = FIN_ROWS.filter(function (r) { return !fi.rows[r[0]]; });
      if (missF.length) return '마무리 ' + (4 - missF.length) + '/4 — ' + missF[0][1].replace(/^[①②③④]\s*/, '').split(' — ')[0];
      if (S.hygList.fin.count < 1) return '마무리 손위생을 수행하세요 — [마무리 손위생 →] (손소독제 6단계).';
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
     단계별 카드 · 오버레이
     ═══════════════════════════════════════════════════════════════ */
  function rxCardHTML() {
    var p = S.patient;
    return '<div class="ekg-card ekg-rxcard" id="ekg-rxcard">' +
      '<div class="t">📋 처방 · <span class="ekg-rxtp">EKG</span></div>' +
      '<div class="rxline">' + esc(rxSummary()) + '</div>' +
      '<div class="rxsub">' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ') · ' + esc(p.room) + ' · ' + esc(p.dx) + '</div>' +
      '</div>';
  }
  function checkCardHTML() {
    var c = S.check;
    var h = rxCardHTML() +
      '<div class="ekg-card ekg-stepcard ekg-linecard" id="ekg-ckcard"><div class="t">🧼 손위생 · 대상자 확인 · 목적 설명 · 커튼</div>' +
      '<div class="ekg-vitsub">손위생(6단계) 후 <b>개방형 질문</b>과 <b>입원팔찌↔처방 대조</b>로 대상자를 확인합니다. 폐쇄형 질문 −2!</div>' +
      '<div class="ekg-vitsub" style="margin-top:3px;">① 대상자 확인 질문 — ' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ', ' + esc(S.patient.room) + ')</div>' +
      '<div class="ekg-optrow ekg-row2">' +
        '<button type="button" class="ekg-optbtn' + (c.ask === 'open' ? (c.askOk ? ' on' : ' bad') : '') + '" data-act="ekg-ask" data-k="open"><b>“성함을 말씀해 주세요”</b><small>개방형 질문 — 정답</small></button>' +
        '<button type="button" class="ekg-optbtn' + (c.ask === 'closed' ? ' bad' : '') + '" data-act="ekg-ask" data-k="closed"><b>“' + esc(S.patient.name) + '님 맞으시죠?”</b><small>폐쇄형 질문 — 함정 −2</small></button>' +
      '</div>' +
      '<div class="ekg-vitsub" style="margin-top:4px;">② 입원팔찌 ↔ 처방(EMR) 대조 — 누르면 대조합니다</div>' +
      '<button type="button" class="ekg-lrow' + (c.wri.name ? ' on' : '') + '" data-act="ekg-wri" data-k="name"><span>' + (c.wri.name ? '✓ ' : '') + '성명 대조 — ' + esc(S.patient.name) + '</span></button>' +
      '<button type="button" class="ekg-lrow' + (c.wri.reg ? ' on' : '') + '" data-act="ekg-wri" data-k="reg"><span>' + (c.wri.reg ? '✓ ' : '') + '등록번호 대조 — ' + esc(S.patient.regNo) + '</span></button>' +
      CHECK_ROWS.map(function (r) {
        return '<button type="button" class="ekg-lrow' + (c[r[0]] ? ' on' : '') + '" data-act="ekg-check-row" data-k="' + r[0] + '"><span>' + (c[r[0]] ? '✓ ' : '') + esc(r[1]) + '</span></button>';
      }).join('') +
      '<div class="ekg-note">손위생(6단계) → 개방형 질문 → 입원팔찌↔처방 대조 → 목적·절차 설명 → 커튼(프라이버시) 닫기 — 누락·폐쇄형 질문 −2!</div></div>';
    return h;
  }
  function siteCardHTML() {
    var st = S.site;
    var h = '<div class="ekg-card ekg-stepcard ekg-linecard" id="ekg-stcard"><div class="t">🖐 SpO₂ 측정 부위 점검 · 준비</div>' +
      '<div class="ekg-vitsub">왼팔: <b>혈압 커프 + IV 라인</b> 있음 · 오른손: 커프·IV 없음. 혈압 커프나 IV가 있는 팔은 말초 순환이 저하돼 측정 오차가 납니다.</div>' +
      '<div class="ekg-vitsub" style="margin-top:3px;">① 측정할 손 선택</div><div class="ekg-optrow ekg-row2">' +
        '<button type="button" class="ekg-optbtn' + (st.side === 'right' ? (st.sideOk ? ' on' : ' bad') : '') + '" data-act="ekg-side" data-k="right"><b>오른손</b><small>혈압 커프·IV 없음 — 정답</small></button>' +
        '<button type="button" class="ekg-optbtn' + (st.side === 'left' ? ' bad' : '') + '" data-act="ekg-side" data-k="left"><b>왼손</b><small>혈압 커프·IV 있음 — 함정 −2</small></button>' +
      '</div>' +
      '<div class="ekg-vitsub" style="margin-top:4px;">② 손톱 상태 · 매니큐어 확인</div><div class="ekg-optrow ekg-row2">' +
        '<button type="button" class="ekg-optbtn' + (st.nail === 'remove' ? (st.nailOk ? ' on' : ' bad') : '') + '" data-act="ekg-nail" data-k="remove"><b>아세톤으로 매니큐어·인조손톱 제거</b><small>빛 흡수 방해 제거 — 정답</small></button>' +
        '<button type="button" class="ekg-optbtn' + (st.nail === 'leave' ? ' bad' : '') + '" data-act="ekg-nail" data-k="leave"><b>그대로 두고 측정</b><small>함정 — 측정 오차 −2</small></button>' +
      '</div>' +
      '<div class="ekg-vitsub" style="margin-top:4px;">③ 말초 점검</div>';
    SITE_PERI.forEach(function (r) {
      h += '<button type="button" class="ekg-lrow' + (st.peri[r[0]] ? ' on' : '') + '" data-act="ekg-peri" data-k="' + r[0] + '"><span>' + (st.peri[r[0]] ? '✓ ' : '') + esc(r[1]) + '</span></button>';
    });
    h += '<div class="ekg-note">혈압 커프·IV 있는 팔 부착 −2 · 매니큐어 방치 −2 · 팔을 움직이면 파형이 흔들려 측정 오차!</div></div>';
    return h;
  }
  function spo2CardHTML() {
    var sp = S.spo2St;
    var h = '<div class="ekg-card ekg-stepcard ekg-linecard" id="ekg-spcard"><div class="t">🫁 SpO₂ 센서 부착 · 수치·파형(Pleth) 확인</div>' +
      '<div class="ekg-vitsub">① 맥박산소측정기를 켜고 센서에 불이 들어오는지 확인</div>' +
      '<button type="button" class="ekg-lrow' + (sp.power ? ' on' : '') + '" data-act="ekg-spo2-power"><span>' + (sp.power ? '✓ 전원 켜짐 · 센서 발광 확인' : '전원 켜기 · 센서 발광 확인') + '</span></button>' +
      '<div class="ekg-vitsub" style="margin-top:4px;">② 센서 부착 부위 선택</div><div class="ekg-optrow ekg-row3">' +
        '<button type="button" class="ekg-optbtn' + (sp.site === 'finger' ? (sp.siteOk ? ' on' : ' bad') : '') + '" data-act="ekg-spo2-site" data-k="finger"><b>손가락 끝</b><small>손톱 쪽에 센서 창 — 정답</small></button>' +
        '<button type="button" class="ekg-optbtn' + (sp.site === 'wrist' ? ' bad' : '') + '" data-act="ekg-spo2-site" data-k="wrist"><b>손목에 감기</b><small>함정 −2</small></button>' +
        '<button type="button" class="ekg-optbtn' + (sp.site === 'loose' ? ' bad' : '') + '" data-act="ekg-spo2-site" data-k="loose"><b>손가락에 헐겁게</b><small>함정 −2</small></button>' +
      '</div>' +
      '<button type="button" class="ekg-cta ekg-cardbtn" data-act="ekg-measure">' + (sp.measured ? '수치·파형 확인 완료 ✓' : '수치·파형 확인 → (Pleth 파형 안정 확인)') + '</button>';
    if (sp.measured) {
      var hyp = S.hypoxic;
      h += '<div class="ekg-wavebox' + (hyp ? ' low' : '') + '" id="ekg-readout">' +
        '<div class="ekg-readrow"><span class="lb">SpO₂</span><b>' + S.spo2val + '<small>%</small></b><span class="lb">PR</span><b>' + S.hr + '<small>회/분</small></b><em class="' + (hyp ? 'bad' : 'ok') + '">' + (hyp ? '저산소 (<94%)' : '정상 (95~100%)') + '</em></div>' +
        '<div class="ekg-pleth"><svg viewBox="0 0 240 54" preserveAspectRatio="none" aria-hidden="true"><rect x="0" y="0" width="240" height="54" rx="7" fill="#0f2735"/><polyline fill="none" stroke="#ff9f6b" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" points="' + plethPath(240, 54) + '"/></svg><span>Pleth 파형 안정 ✓</span></div>' +
        '</div>';
      if (hyp) {
        h += '<div class="ekg-tuberes bad"><span>⚠ 저산소</span><b>SpO₂ ' + S.spo2val + '% — SpO₂ &lt; 94% 저산소 분기! 아래 대응을 모두 시행하세요.</b></div>';
        LOW_ACT.forEach(function (r) {
          h += '<button type="button" class="ekg-lrow' + (sp.lowAct[r[0]] ? ' on' : '') + '" data-act="ekg-low-act" data-k="' + r[0] + '"><span>' + (sp.lowAct[r[0]] ? '✓ ' : '') + esc(r[1]) + '</span></button>';
        });
        h += '<button type="button" class="ekg-dangerbtn ekg-cardbtn" data-act="ekg-low-trap">수치가 낮아도 정상이라고 설명하고 넘어간다</button>';
      } else {
        h += '<div class="ekg-tuberes ok"><span>정상</span><b>SpO₂ ' + S.spo2val + '% · Pleth 파형 안정 — 정상 범위(95~100%) 확인</b></div>';
      }
      h += '<div class="ekg-vitsub" style="margin-top:4px;">③ 대상자 주의점 설명</div>';
      SPO2_CAUT.forEach(function (r) {
        h += '<button type="button" class="ekg-lrow' + (sp.caut[r[0]] ? ' on' : '') + '" data-act="ekg-spo2-caut" data-k="' + r[0] + '"><span>' + (sp.caut[r[0]] ? '✓ ' : '') + esc(r[1]) + '</span></button>';
      });
    }
    h += '<div class="ekg-note">손목 부착·헐거운 부착 −2 · SpO₂ &lt; 94%는 기도 개방·반좌위·산소 공급 준비·의사 보고!</div></div>';
    return h;
  }
  function skinCardHTML() {
    var sk = S.skin;
    var h = '<div class="ekg-card ekg-stepcard ekg-linecard" id="ekg-skcard"><div class="t">🧽 심전도 전극 부착 부위 피부 준비</div>' +
      '<div class="ekg-vitsub">커튼을 확인한 뒤 가슴을 노출하고 부착 부위 피부를 준비합니다. 피지·땀·로션은 전극 접촉을 방해합니다.</div>';
    SKIN_ROWS.forEach(function (r) {
      h += '<button type="button" class="ekg-lrow' + (sk.rows[r[0]] ? ' on' : '') + '" data-act="ekg-skin-row" data-k="' + r[0] + '"><span>' + (sk.rows[r[0]] ? '✓ ' : '') + esc(r[1]) + '</span></button>';
    });
    h += '<button type="button" class="ekg-dangerbtn ekg-cardbtn" data-act="ekg-skin-trap" data-k="wet">젖은 피부에 그대로 전극을 부착한다</button>' +
      '<button type="button" class="ekg-dangerbtn ekg-cardbtn" data-act="ekg-skin-trap" data-k="razor">일반 면도날로 털을 민다</button>' +
      '<div class="ekg-note">젖은 채 부착·로션 위 부착 −2 · 일반 면도날은 피부 손상 −2 · 반드시 알코올 스왑 후 마른 거즈로 완전히 건조!</div></div>';
    return h;
  }
  function electrodesCardHTML() {
    var el = S.elec;
    var h = '<div class="ekg-card ekg-stepcard ekg-linecard" id="ekg-elcard"><div class="t">🩺 전극 위치 부착 — RA · LA · LL</div>' +
      '<div class="ekg-vitsub">오른쪽 트레이에서 <b>전극</b>을 고른 뒤, 가슴의 정확한 위치를 누르세요. (젤 패드는 누르지 않습니다)</div>';
    ELEC_LIST.forEach(function (e) {
      var on = !!el.placed[e[0]];
      h += '<button type="button" class="ekg-lrow' + (on ? ' on' : '') + '" data-act="ekg-elec-row" data-k="' + e[0] + '"><span>' + (on ? '✓ ' : '') + esc(e[1]) + ' — <small>' + esc(e[2]) + '</small></span></button>';
    });
    h += '<div class="ekg-note">위치 바뀜·색상 혼동 −2 · 유방·뼈 돌출부(흉골) 직접 부착 −2 · RA(우측 쇄골 하방·흰색) · LA(좌측 쇄골 하방·검정) · LL(좌측 5번째 늑간 중심액와선·빨강)!</div></div>';
    return h;
  }
  function leadCardHTML() {
    var ld = S.lead;
    var h = '<div class="ekg-card ekg-stepcard ekg-linecard" id="ekg-ldcard"><div class="t">🔌 리드 케이블 연결 · 모니터 설정 (Lead II)</div>' +
      '<button type="button" class="ekg-lrow' + (ld.cable ? ' on' : '') + '" data-act="ekg-lead-row" data-k="cable"><span>' + (ld.cable ? '✓ ' : '') + '① 리드 케이블 연결 — RA(흰색)·LA(검정)·LL(빨강)을 각 전극에 정확히 연결</span></button>' +
      '<button type="button" class="ekg-lrow' + (ld.power ? ' on' : '') + '" data-act="ekg-lead-row" data-k="power"><span>' + (ld.power ? '✓ ' : '') + '② 심전도 모니터 전원 켜기</span></button>' +
      '<div class="ekg-vitsub" style="margin-top:4px;">③ 모니터 유도 선택 — 심전도 모니터링의 기본 유도는?</div><div class="ekg-optrow ekg-row2">';
    LEAD_MODES.forEach(function (o) {
      var cls = ld.mode === o[0] ? (ld.modeOk ? ' on' : ' bad') : '';
      h += '<button type="button" class="ekg-optbtn' + cls + '" data-act="ekg-lead-mode" data-k="' + o[0] + '"><b>' + esc(o[1]) + '</b><small>' + (o[0] === 'lead2' ? '정답' : '함정 −2') + '</small></button>';
    });
    h += '</div>';
    if (ld.modeOk) {
      h += '<div class="ekg-tuberes ' + (ld.noiseOk ? 'ok' : 'bad') + '"><span>파형 확인</span><b>Lead II 파형에 잡음(노이즈)이 섞여 보입니다 — 원인 점검!</b></div><div class="ekg-optrow">';
      LEAD_NOISE.forEach(function (o) {
        var cls = ld.noise === o[0] ? (ld.noiseOk ? ' on' : ' bad') : '';
        h += '<button type="button" class="ekg-optbtn' + cls + '" data-act="ekg-lead-noise" data-k="' + o[0] + '"><b>' + esc(o[1]) + '</b><small>' + esc(o[2]) + '</small></button>';
      });
      h += '</div>';
    }
    h += '<div class="ekg-note">Lead II 설정 필수 · 잡음 시 전극 접촉·부착 상태와 대상자 움직임을 점검(그대로 진행 −2)!</div></div>';
    return h;
  }
  function rhythmCardHTML() {
    var rh = S.rhythmSt;
    var h = '<div class="ekg-card ekg-stepcard ekg-linecard" id="ekg-rhcard"><div class="t">📈 EKG 파형 판독 — HR · 리듬 (Lead II)</div>' +
      '<div class="ekg-wavebox" id="ekg-ecgstrip"><div class="ekg-readrow"><span class="lb">Lead II</span><b>' + S.hr + '<small>회/분</small></b><em class="' + (S.abn ? 'bad' : 'ok') + '">' + (S.abn ? '부정맥/ST 이상' : '규칙적') + '</em></div>' +
      '<div class="ekg-ecg"><svg viewBox="0 0 460 84" preserveAspectRatio="none" aria-hidden="true">' +
        '<rect x="0" y="0" width="460" height="84" rx="8" fill="#0f2735"/>' +
        (function () { var g = ''; for (var gx = 460 / 24; gx < 460; gx += 460 / 24) g += '<line x1="' + gx.toFixed(1) + '" y1="0" x2="' + gx.toFixed(1) + '" y2="84"/>'; for (var gy = 21; gy < 84; gy += 21) g += '<line x1="0" y1="' + gy + '" x2="460" y2="' + gy + '"/>'; return '<g stroke="#1d4a63" stroke-width="0.6" opacity=".7">' + g + '</g>'; })() +
        '<polyline fill="none" stroke="#4fe3a1" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" points="' + ecgPoints(S.rhythm, 460, 84) + '"/>' +
      '</svg></div></div>' +
      '<div class="ekg-vitsub" style="margin-top:4px;">① HR(심박동수) 확인</div><div class="ekg-optrow ekg-row3">';
    S.hrOpts.forEach(function (n) {
      var cls = rh.hrPick === String(n) ? (rh.hrOk ? ' on' : ' bad') : '';
      h += '<button type="button" class="ekg-optbtn' + cls + '" data-act="ekg-hr" data-k="' + n + '"><b>' + n + '회/분</b><small>' + (n === S.hr ? '정답' : '오답 −2') + '</small></button>';
    });
    h += '</div><div class="ekg-vitsub" style="margin-top:4px;">② 리듬 판독 — 파형을 보고 리듬을 고르세요</div><div class="ekg-optrow ekg-row3">';
    RHYTHM_OPTS.forEach(function (o) {
      var cls = rh.rhPick === o[0] ? (rh.rhOk ? ' on' : ' bad') : '';
      h += '<button type="button" class="ekg-optbtn' + cls + '" data-act="ekg-rhythm" data-k="' + o[0] + '"><b>' + esc(o[1]) + '</b><small>' + (o[0] === S.rhythm ? '정답' : '오답 −2') + '</small></button>';
    });
    h += '</div>';
    if (S.abn && rh.rhOk) {
      h += '<div class="ekg-tuberes bad"><span>⚠ ' + esc(RHYTHM_LABEL[S.rhythm]) + '</span><b>즉시 응급 대응 — 아래를 모두 시행하세요.</b></div>';
      [['check', '즉시 대상자 의식·맥박 사정'], ['report', '담당 의사에게 즉시 보고'], ['watch', '모니터 파형·활력징후 지속 관찰(응급 준비)']].forEach(function (r) {
        h += '<button type="button" class="ekg-lrow' + (rh.abnAct[r[0]] ? ' on' : '') + '" data-act="ekg-abn-act" data-k="' + r[0] + '"><span>' + (rh.abnAct[r[0]] ? '✓ ' : '') + esc(r[1]) + '</span></button>';
      });
      h += '<button type="button" class="ekg-dangerbtn ekg-cardbtn" data-act="ekg-abn-trap">모니터 알람을 끄고(OFF) 지켜본다</button>';
    }
    h += '<div class="ekg-note">부정맥·ST 변화를 알람 끄고 무시 −2 · 즉시 의식·맥박 사정 후 담당 의사에게 보고!</div></div>';
    return h;
  }
  function alarmCardHTML() {
    var al = S.alarm;
    var h = '<div class="ekg-card ekg-stepcard ekg-linecard" id="ekg-alcard"><div class="t">⏰ 알람 범위 설정 — HR · SpO₂</div>' +
      '<div class="ekg-vitsub">알람 상·하한을 확인·설정하고 알람 ON을 유지합니다. 알람을 끄거나(OFF) 음소거로 두면 −2!</div>';
    ALARM_ROWS.forEach(function (r) {
      h += '<button type="button" class="ekg-lrow' + (al.rows[r[0]] ? ' on' : '') + '" data-act="ekg-alarm-row" data-k="' + r[0] + '"><span>' + (al.rows[r[0]] ? '✓ ' : '') + esc(r[1]) + '</span></button>';
    });
    h += '<button type="button" class="ekg-dangerbtn ekg-cardbtn" data-act="ekg-alarm-off">알람을 OFF(음소거)로 설정하고 넘어간다</button>' +
      '<div class="ekg-note">알람 끄기(OFF)/음소거 방치 −2 · HR 상한 120·하한 50, SpO₂ 하한 90%(COPD 88~92% 목표) 확인!</div></div>';
    return h;
  }
  function finishCardHTML() {
    var fi = S.finish;
    var h = '<div class="ekg-card ekg-stepcard ekg-linecard" id="ekg-fncard"><div class="t">🧺 정리 · 대상자 안전 · 이상 증상 교육 · 마무리 손위생</div>';
    FIN_ROWS.forEach(function (r) {
      h += '<button type="button" class="ekg-lrow' + (fi.rows[r[0]] ? ' on' : '') + '" data-act="ekg-fin-row" data-k="' + r[0] + '"><span>' + (fi.rows[r[0]] ? '✓ ' : '') + esc(r[1]) + '</span></button>';
    });
    h += '<button type="button" class="ekg-cta ekg-cardbtn" data-act="ekg-fin-hyg">' + (S.hygList.fin.count > 0 ? '마무리 손위생 완료 ✓' : '마무리 손위생 → (손소독제 6단계)') + '</button>' +
      '<div class="ekg-note">이상 증상(흉통·호흡곤란·어지럼·전극 가려움/발진) 교육 누락 −2 · 마무리 손위생 누락 −2!</div></div>';
    return h;
  }
  function recordStepCardHTML() {
    return '<div class="ekg-card ekg-stepcard ekg-recstep" id="ekg-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="ekg-vitsub">주호소(c.c)·SpO₂ %/부위·EKG 리듬/HR/Lead II·알람 설정·피부 준비·전극 위치·대상자 반응을 기록하세요.</div>' +
      '<button type="button" class="ekg-cta ekg-cardbtn" data-act="ekg-open-record">간호기록지 작성 →</button></div>';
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
  function elecSpotsHTML() {
    if (curStep().id !== 'electrodes') return '';
    var el = S.elec, h = '';
    ELEC_SPOTS.forEach(function (s) {
      if (s[0] === 'ra' || s[0] === 'la' || s[0] === 'll') { if (el.placed[s[0]]) return; }
      h += '<button type="button" class="ekg-tgt ekg-elecspot' + (s[5] ? ' warnspot' : '') + (s[6] ? ' lbl-left' : '') + '" data-act="ekg-elec-spot" data-k="' + s[0] + '" style="left:' + (s[1] * 100).toFixed(1) + '%;top:' + (s[2] * 100).toFixed(1) + '%;" aria-label="' + esc(s[3]) + '">' +
        '<span class="ekg-tgt-ring"></span><span class="ekg-tgt-lb"><b>' + esc(s[3]) + '</b><em>' + esc(s[4]) + '</em></span></button>';
    });
    return h;
  }
  function placedPadsHTML() {
    if (curStep().id !== 'electrodes') return '';
    var el = S.elec, h = '';
    ELEC_SPOTS.forEach(function (s) {
      if (s[0] !== 'ra' && s[0] !== 'la' && s[0] !== 'll') return;
      if (!el.placed[s[0]]) return;
      var col = s[0] === 'ra' ? '#ffffff' : s[0] === 'la' ? '#24383c' : '#d8435f';
      h += '<div class="ekg-padon" style="left:' + (s[1] * 100).toFixed(1) + '%;top:' + (s[2] * 100).toFixed(1) + '%;"><span class="disc"></span><span class="clip" style="background:' + col + ';"></span><b>' + s[0].toUpperCase() + '</b></div>';
    });
    return h;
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
      h += checkCardHTML();
      h += '<div class="ekg-chip ekg-bpchip" style="left:auto;right:2%;top:2%;">' + (S.hygList.main.count > 0 ? '손위생 완료 ✓' : '손위생 필요 — 상단 버튼') + ' · ' + (S.check.askOk ? '개방형 ✓' : '대상자 확인 필요') + '</div>';
    } else if (id === 'site') {
      h += siteCardHTML();
      h += '<div class="ekg-chip ekg-bpchip" style="left:auto;right:2%;top:2%;">' + (S.site.sideOk ? '오른손 ✓' : '측정 부위 확인') + ' · ' + (S.site.nailOk ? '매니큐어 제거 ✓' : '손톱 확인') + ' · 말초 ' + SITE_PERI.filter(function (r) { return S.site.peri[r[0]]; }).length + '/3</div>';
    } else if (id === 'spo2') {
      h += spo2CardHTML();
      h += '<div class="ekg-chip ekg-bpchip" style="left:auto;right:2%;top:2%;">' + (S.spo2St.measured ? ('SpO₂ ' + S.spo2val + '% · ' + (S.hypoxic ? '저산소' : '정상')) : '센서 부착·측정') + '</div>';
    } else if (id === 'skinprep') {
      h += skinCardHTML();
      h += '<div class="ekg-chip ekg-bpchip" style="left:auto;right:2%;top:2%;">피부 준비 ' + SKIN_ROWS.filter(function (r) { return S.skin.rows[r[0]]; }).length + '/4</div>';
    } else if (id === 'electrodes') {
      h += electrodesCardHTML();
      h += '<div class="ekg-chip ekg-bpchip" style="left:auto;right:2%;top:2%;">전극 부착 ' + ((S.elec.placed.ra ? 1 : 0) + (S.elec.placed.la ? 1 : 0) + (S.elec.placed.ll ? 1 : 0)) + '/3' + (S.elec.sel ? ' · 선택: ' + S.elec.sel.toUpperCase() : ' · 트레이에서 전극 선택') + '</div>';
      h += placedPadsHTML();
    } else if (id === 'lead') {
      h += leadCardHTML();
      h += '<div class="ekg-chip ekg-bpchip" style="left:auto;right:2%;top:2%;">' + (S.lead.modeOk ? 'Lead II ✓' : '유도 설정') + (S.lead.noiseOk ? ' · 잡음 점검 ✓' : '') + '</div>';
    } else if (id === 'rhythm') {
      h += rhythmCardHTML();
      h += '<div class="ekg-chip ekg-bpchip" style="left:auto;right:2%;top:2%;">' + (S.rhythmSt.hrOk ? 'HR ' + S.hr + ' ✓' : 'HR 확인') + ' · ' + (S.rhythmSt.rhOk ? esc(RHYTHM_LABEL[S.rhythm]) : '리듬 판독') + '</div>';
    } else if (id === 'alarm') {
      h += alarmCardHTML();
      h += '<div class="ekg-chip ekg-bpchip" style="left:auto;right:2%;top:2%;">알람 설정 ' + ALARM_ROWS.filter(function (r) { return S.alarm.rows[r[0]]; }).length + '/5</div>';
    } else if (id === 'finish') {
      h += finishCardHTML();
      h += '<div class="ekg-chip ekg-bpchip" style="left:auto;right:2%;top:2%;">마무리 ' + FIN_ROWS.filter(function (r) { return S.finish.rows[r[0]]; }).length + '/4' + (S.hygList.fin.count > 0 ? ' · 손위생 ✓' : '') + '</div>';
    } else if (id === 'recordstep') {
      h += recordStepCardHTML();
      h += '<div class="ekg-chip ekg-bpchip" style="left:auto;right:2%;top:2%;">SpO₂ ' + S.spo2val + '% · HR ' + S.hr + ' · ' + esc(RHYTHM_LABEL[S.rhythm]) + '</div>';
    }
    h += elecSpotsHTML();
    var __scV = null; try { var __pv = M.refs.ov.querySelector('.ekg-linecard'); if (__pv) __scV = __pv.scrollTop; } catch (ePv) {}
    M.refs.ov.innerHTML = h;
    if (__scV != null) { try { var __pv2 = M.refs.ov.querySelector('.ekg-linecard'); if (__pv2) __pv2.scrollTop = __scV; } catch (ePv2) {} }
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="ekg-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else if (id === 'electrodes') {
      M.refs.tray.classList.remove('hidden'); list.classList.remove('single');
      M.refs.trayTitle.textContent = '전극 선택'; M.refs.traySub.textContent = '전극을 고른 뒤 가슴의 위치를 누르세요';
      ELEC_LIST.forEach(function (e) {
        var on = !!S.elec.placed[e[0]], sel = S.elec.sel === e[0];
        list.insertAdjacentHTML('beforeend', '<button type="button" class="ekg-tray-item' + (on ? ' sel' : (sel ? ' armed' : '')) + '" data-tool="lead" data-k="' + e[0] + '"><span class="tic">' + ic(kindOf(e[1])) + '</span><b>' + esc(e[1]) + '</b><small>' + (on ? '부착 ✓' : (sel ? '선택됨' : e[2].split(' (')[0])) + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function checkReady() { var c = S.check; return S.hygList.main.count > 0 && c.askOk && c.wri.name && c.wri.reg && c.explain && c.curtain; }
  function siteReady() { var s = S.site; return s.sideOk && s.nailOk && s.peri.color && s.peri.edema && s.peri.motion; }
  function spo2Ready() {
    var sp = S.spo2St;
    var base = sp.power && sp.siteOk && sp.measured && sp.caut.move && sp.caut.light && sp.caut.report;
    if (!base) return false;
    if (S.hypoxic) return sp.lowAct.airway && sp.lowAct.fowler && sp.lowAct.o2 && sp.lowAct.report;
    return true;
  }
  function skinReady() { return SKIN_ROWS.every(function (r) { return S.skin.rows[r[0]]; }); }
  function elecReady() { return S.elec.placed.ra && S.elec.placed.la && S.elec.placed.ll; }
  function leadReady() { var l = S.lead; return l.cable && l.power && l.modeOk && l.noiseOk; }
  function rhythmReady() { var r = S.rhythmSt; if (!(r.hrOk && r.rhOk)) return false; if (S.abn) return r.abnAct.check && r.abnAct.report && r.abnAct.watch; return true; }
  function alarmReady() { return ALARM_ROWS.every(function (r) { return S.alarm.rows[r[0]]; }); }
  function finishReady() { return FIN_ROWS.every(function (r) { return S.finish.rows[r[0]]; }) && S.hygList.fin.count > 0; }
  function paintCta() {
    if (!M) return;
    var id = curStep().id, h = '';
    if (S.complete) {
      h = '<button type="button" class="ekg-cta sub" data-act="ekg-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') {
      h = '<button type="button" class="ekg-cta" data-act="ekg-prep-done">준비 완료 →</button>';
    } else if (id === 'check') h = '<button type="button" class="ekg-cta" data-act="ekg-check-done">확인 완료 →</button>';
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

  /* ═══════════════════════════════════════════════════════════════
     단계 전환 · 완료 · 결과
     ═══════════════════════════════════════════════════════════════ */
  function enterStep(i) {
    i = clamp(Number(i) || 0, 0, 10);
    S.stepIdx = i; S.phase = i === 0 ? 'prep' : 'run'; S.armed = null; S.drag = null; S.emrOpen = false; S.complete = null;
    var id = STEPS[i].id;
    if (id === 'check') S.check = newCheck();
    if (id === 'site') S.site = newSite();
    if (id === 'spo2') S.spo2St = newSpo2();
    if (id === 'skinprep') S.skin = newSkin();
    if (id === 'electrodes') S.elec = newElec();
    if (id === 'lead') S.lead = newLead();
    if (id === 'rhythm') S.rhythmSt = newRhythm();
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
  function ghostShow(kind, x, y) {
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'ekg-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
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
    if (t.closest && t.closest('.ekg-tray-item')) return;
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
      if (key === 'lead' && curStep().id === 'electrodes') {
        var lk = trIt.getAttribute('data-k');
        if (S.elec.placed[lk]) { toast(lk.toUpperCase() + ' 전극은 이미 부착했어요', 'info'); return; }
        S.elec.sel = (S.elec.sel === lk) ? '' : lk; fx('tap');
        paintTray(); paintOverlay(); instRefresh(); return;
      }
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
      if (id === 'check') openHyg('main', mth);
      else if (id === 'finish') openHyg('fin', mth);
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
    /* ── 2/11 손위생·대상자 확인·설명·커튼 ── */
    if (act === 'ekg-ask') {
      if (id !== 'check') return;
      var ak = el.getAttribute('data-k'); S.check.ask = ak;
      if (ak === 'open') { S.check.askOk = true; fx('tap'); toast('개방형 질문 ✓ — “성함을 말씀해 주세요”', 'ok'); }
      else { S.check.askOk = false; addErr('ask-closed', '폐쇄형 질문은 대상자 확인 오류를 줄 수 있습니다 — “성함을 말씀해 주세요”로 개방형 질문을 하세요 (−2)', 'ask-closed', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-wri') {
      if (id !== 'check') return;
      var wk = el.getAttribute('data-k'); S.check.wri[wk] = !S.check.wri[wk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-check-row') {
      if (id !== 'check') return;
      var ck0 = el.getAttribute('data-k'); S.check[ck0] = !S.check[ck0]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '측정 전 손위생(6단계)을 먼저 수행하세요 (−2)', 'check-hyg', 2); return; }
      if (!S.check.askOk) { addErr('check-ask', '대상자 확인 누락 — 이름을 개방형으로 질문하고 입원팔찌↔처방을 대조해야 합니다 (−2)', 'check-ask', 2); return; }
      if (!(S.check.wri.name && S.check.wri.reg)) { addErr('check-wri', '입원팔찌↔처방(EMR) 대조 누락 — 성명·등록번호를 대조해야 합니다 (−2)', 'check-wri', 2); return; }
      if (!S.check.explain) { addErr('check-explain', '대상자에게 목적·절차 설명 누락 (−2)', 'check-explain', 2); return; }
      if (!S.check.curtain) { addErr('check-curtain', '커튼(프라이버시) 닫기 누락 — 가슴 노출 전 반드시 닫습니다 (−2)', 'check-curtain', 2); return; }
      completeStep('손위생·대상자 확인·목적 설명·커튼 완료'); return;
    }
    /* ── 3/11 SpO₂ 측정 부위 점검·준비 ── */
    if (act === 'ekg-side') {
      if (id !== 'site') return;
      var sk = el.getAttribute('data-k'); S.site.side = sk;
      if (sk === 'right') { S.site.sideOk = true; fx('tap'); toast('오른손 ✓ — 혈압 커프·IV 없는 반대쪽 손', 'ok'); }
      else { S.site.sideOk = false; addErr('site-side', '혈압 커프·정맥주사(IV)가 있는 팔은 말초 순환이 저하돼 SpO₂ 오차 — 커프·IV 없는 반대쪽 손(오른손)에 부착해야 합니다 (−2)', 'site-side', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-nail') {
      if (id !== 'site') return;
      var nk = el.getAttribute('data-k'); S.site.nail = nk;
      if (nk === 'remove') { S.site.nailOk = true; fx('tap'); toast('매니큐어·인조손톱 제거 ✓ — 아세톤으로 닦아냄', 'ok'); }
      else { S.site.nailOk = false; addErr('site-nail', '매니큐어(네일아트)·인조손톱은 빛 흡수를 방해해 SpO₂ 측정 오차 — 아세톤으로 제거해야 합니다 (−2)', 'site-nail', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-peri') {
      if (id !== 'site') return;
      var pk = el.getAttribute('data-k'); S.site.peri[pk] = !S.site.peri[pk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-site-done') {
      if (id !== 'site') return;
      if (!S.site.sideOk) { addErr('site-side-miss', '측정 부위 확인 누락 — 혈압 커프·IV 없는 반대쪽 손(오른손) (−2)', 'site-side-miss', 2); return; }
      if (!S.site.nailOk) { addErr('site-nail-miss', '매니큐어 제거 누락 — 매니큐어 방치 −2!', 'site-nail-miss', 2); return; }
      var missP2 = SITE_PERI.filter(function (r) { return !S.site.peri[r[0]]; });
      if (missP2.length) { addErr('site-peri', '말초 점검 누락 — ' + missP2[0][1].replace(/^[①②③]\s*/, '') + ' (−2)', 'site-peri', 2); return; }
      completeStep('측정 부위 점검·준비 완료 — 오른손·매니큐어 제거·말초 순환 확인'); return;
    }
    /* ── 4/11 SpO₂ 센서 부착·수치·파형 ── */
    if (act === 'ekg-spo2-power') {
      if (id !== 'spo2') return;
      S.spo2St.power = !S.spo2St.power; fx('tap');
      if (S.spo2St.power) toast('맥박산소측정기 전원 ON ✓ — 센서에 불이 들어옴', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-spo2-site') {
      if (id !== 'spo2') return;
      var ssk = el.getAttribute('data-k'); S.spo2St.site = ssk;
      if (ssk === 'finger') { S.spo2St.siteOk = true; fx('tap'); toast('손가락 끝 부착 ✓ — 손톱 쪽 센서 창', 'ok'); }
      else { S.spo2St.siteOk = false; addErr('spo2-site', ssk === 'wrist' ? '손목에는 맥박산소측정 센서를 부착하지 않습니다 — 손가락 끝(또는 귀볼)에 부착해야 합니다 (−2)' : '센서를 헐겁게 부착하면 빛이 새어 파형·수치가 부정확합니다 — 손가락 끝에 밀착해 부착해야 합니다 (−2)', 'spo2-site', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-measure') {
      if (id !== 'spo2') return;
      if (!S.spo2St.power) { addErr('spo2-power', '맥박산소측정기 전원을 켜고 센서 발광을 확인한 뒤 측정하세요 (−2)', 'spo2-power', 2); return; }
      if (!S.spo2St.siteOk) { addErr('spo2-site-first', '센서 부착 부위를 먼저 올바르게 선택하세요 — 손가락 끝 (−2)', 'spo2-site-first', 2); return; }
      S.spo2St.measured = true; fx('ok');
      toast('SpO₂ ' + S.spo2val + '% · Pleth 파형 안정 ' + (S.hypoxic ? '— ⚠ 저산소(<94%)!' : '— 정상(95~100%)'), S.hypoxic ? 'warn' : 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-low-act') {
      if (id !== 'spo2' || !S.hypoxic) return;
      var lak = el.getAttribute('data-k'); S.spo2St.lowAct[lak] = !S.spo2St.lowAct[lak]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-low-trap') {
      if (id !== 'spo2') return;
      addErr('low-trap', '저산소(SpO₂ ' + S.spo2val + '%)를 정상이라고 넘기면 위험 — 기도 개방·반좌위·산소 공급 준비·담당 의사 보고가 필요합니다 (−2)', 'low-trap', 2);
      return;
    }
    if (act === 'ekg-spo2-caut') {
      if (id !== 'spo2') return;
      var cak = el.getAttribute('data-k'); S.spo2St.caut[cak] = !S.spo2St.caut[cak]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-spo2-done') {
      if (id !== 'spo2') return;
      if (!S.spo2St.power) { addErr('spo2-power-miss', '전원·센서 발광 확인 누락 (−2)', 'spo2-power-miss', 2); return; }
      if (!S.spo2St.siteOk) { addErr('spo2-site-miss', 'SpO₂ 센서 부착 부위 오류 — 손가락 끝 (−2)', 'spo2-site-miss', 2); return; }
      if (!S.spo2St.measured) { addErr('spo2-measure-miss', 'Pleth 파형·SpO₂ 수치 확인 누락 (−2)', 'spo2-measure-miss', 2); return; }
      if (S.hypoxic && !(S.spo2St.lowAct.airway && S.spo2St.lowAct.fowler && S.spo2St.lowAct.o2 && S.spo2St.lowAct.report)) { addErr('low-miss', '저산소 대응·보고 누락 — SpO₂ ' + S.spo2val + '%는 기도 개방·반좌위·산소 공급 준비·담당 의사 보고 필요 (−2)', 'low-miss', 2); return; }
      var missC1 = SPO2_CAUT.filter(function (r) { return !S.spo2St.caut[r[0]]; });
      if (missC1.length) { addErr('spo2-caut', '대상자 주의점 설명 누락 — ' + missC1[0][1].split(' (')[0] + ' (−2)', 'spo2-caut', 2); return; }
      completeStep('SpO₂ 확인 완료 — ' + S.spo2val + '% · Pleth 파형 안정' + (S.hypoxic ? ' · 저산소 대응·의사 보고 ✓' : '')); return;
    }
    /* ── 5/11 전극 부위 피부 준비 ── */
    if (act === 'ekg-skin-row') {
      if (id !== 'skinprep') return;
      var srn = el.getAttribute('data-k'); S.skin.rows[srn] = !S.skin.rows[srn]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-skin-trap') {
      if (id !== 'skinprep') return;
      var stk = el.getAttribute('data-k');
      if (stk === 'wet') addErr('skin-wet', '젖은 피부(땀·로션)에 전극을 부착하면 접촉이 나빠 파형이 흔들립니다 — 알코올 스왑 후 마른 거즈로 완전히 건조해야 합니다 (−2)', 'skin-wet', 2);
      else addErr('skin-razor', '전극 부위 털은 전기 클리퍼(면도기)로 정리 — 일반 면도날은 피부를 베어 전극 접촉을 방해합니다 (−2)', 'skin-razor', 2);
      return;
    }
    if (act === 'ekg-skin-done') {
      if (id !== 'skinprep') return;
      if (!S.skin.rows.dry) { addErr('skin-dry-miss', '건조 누락 — 젖은 피부에 전극을 부착하면 접촉 불량 (−2)', 'skin-dry-miss', 2); return; }
      var missS2 = SKIN_ROWS.filter(function (r) { return !S.skin.rows[r[0]]; });
      if (missS2.length) { addErr('skin-miss', '피부 준비 누락 — ' + missS2[0][1].replace(/^[①②③④]\s*/, '').split(' (')[0] + ' (−2)', 'skin-miss', 2); return; }
      completeStep('피부 준비 완료 — 알코올 스왑 후 마른 거즈로 완전히 건조'); return;
    }
    /* ── 6/11 전극 위치 부착 ── */
    if (act === 'ekg-elec-row') {
      if (id !== 'electrodes') return;
      var erk = el.getAttribute('data-k');
      if (S.elec.placed[erk]) return;
      S.elec.sel = (S.elec.sel === erk) ? '' : erk; fx('tap');
      paintTray(); paintOverlay(); instRefresh(); return;
    }
    if (act === 'ekg-elec-spot') {
      if (id !== 'electrodes') return;
      var spot = el.getAttribute('data-k');
      if (!S.elec.sel) { toast('먼저 오른쪽 트레이에서 전극(RA·LA·LL)을 고르세요', 'info'); return; }
      var selL = S.elec.sel;
      if (spot === selL) {
        S.elec.placed[selL] = true; S.elec.sel = ''; fx('tap');
        var okName = selL === 'ra' ? 'RA — 우측 쇄골 하방(흰색)' : selL === 'la' ? 'LA — 좌측 쇄골 하방(검정)' : 'LL — 좌측 하부 늑골(5번째 늑간 중심액와선·빨강)';
        toast(selL.toUpperCase() + ' 전극 부착 ✓ — ' + okName, 'ok');
      } else {
        S.elec.wrong.push(selL + '>' + spot);
        var targetTxt = selL === 'ra' ? '우측 쇄골 하방(오른쪽 쇄골 아래)' : selL === 'la' ? '좌측 쇄골 하방(왼쪽 쇄골 아래)' : '좌측 하부 늑골(왼쪽 5번째 늑간 중심액와선)';
        var msg;
        if (ELEC_TRAP_MSG[spot]) msg = selL.toUpperCase() + ' 전극 오류 — ' + ELEC_TRAP_MSG[spot] + ' → ' + selL.toUpperCase() + '는 ' + targetTxt + '에 부착';
        else msg = selL.toUpperCase() + ' 전극이 잘못된 위치에 부착됐습니다 — RA는 우측 쇄골 하방(흰색) · LA는 좌측 쇄골 하방(검정) · LL은 좌측 5번째 늑간 중심액와선/좌측 하부 늑골(빨강). ' + selL.toUpperCase() + '는 ' + targetTxt + '에 부착 (−2)';
        addErr('elec-wrong', msg, 'elec-' + selL + '-' + spot, 2);
      }
      paintTray(); paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-elec-done') {
      if (id !== 'electrodes') return;
      var missE = ELEC_LIST.filter(function (e) { return !S.elec.placed[e[0]]; });
      if (missE.length) { addErr('elec-miss', '전극 부착 누락 — ' + missE[0][1] + ' (' + missE[0][2] + ') 등 ' + missE.length + '개 (−2)', 'elec-miss', 2); return; }
      completeStep('전극 위치 부착 완료 — RA 우측 쇄골 하방 · LA 좌측 쇄골 하방 · LL 좌측 하부 늑골'); return;
    }
    /* ── 7/11 리드 케이블 연결·모니터 설정 ── */
    if (act === 'ekg-lead-row') {
      if (id !== 'lead') return;
      var lrk = el.getAttribute('data-k'); S.lead[lrk] = !S.lead[lrk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-lead-mode') {
      if (id !== 'lead') return;
      var lmk = el.getAttribute('data-k'); S.lead.mode = lmk;
      if (lmk === 'lead2') { S.lead.modeOk = true; fx('tap'); toast('Lead II 설정 ✓ — 리듬·HR 확인의 기본 유도', 'ok'); }
      else { S.lead.modeOk = false; addErr('lead-mode', '유도 오류 — 심전도 모니터링은 Lead II를 설정하고 리듬·심박동수(HR)를 확인합니다 (−2)', 'lead-mode', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-lead-noise') {
      if (id !== 'lead') return;
      var lnk = el.getAttribute('data-k'); S.lead.noise = lnk;
      if (lnk === 'check') { S.lead.noiseOk = true; fx('tap'); toast('잡음 점검 ✓ — 전극 접촉·부착 상태와 대상자 움직임 확인, 파형 안정', 'ok'); }
      else { S.lead.noiseOk = false; addErr('lead-noise', '파형 잡음(노이즈)을 그대로 두면 판독 오류 — 전극 접촉·부착 상태와 대상자 움직임(떨림)을 점검해야 합니다 (−2)', 'lead-noise', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-lead-done') {
      if (id !== 'lead') return;
      if (!S.lead.cable) { addErr('lead-cable-miss', '리드 케이블 연결 누락 — RA(흰색)·LA(검정)·LL(빨강)을 각 전극에 연결 (−2)', 'lead-cable-miss', 2); return; }
      if (!S.lead.power) { addErr('lead-power-miss', '심전도 모니터 전원 켜기 누락 (−2)', 'lead-power-miss', 2); return; }
      if (!S.lead.modeOk) { addErr('lead-mode-miss', 'Lead II 미설정 — 유도를 Lead II로 설정해야 합니다 (−2)', 'lead-mode-miss', 2); return; }
      if (!S.lead.noiseOk) { addErr('lead-noise-miss', '파형 잡음 점검 누락 — 전극 접촉·대상자 움직임 점검 (−2)', 'lead-noise-miss', 2); return; }
      completeStep('모니터 설정 완료 — Lead II · 파형 안정'); return;
    }
    /* ── 8/11 EKG 파형 판독·HR·리듬 ── */
    if (act === 'ekg-hr') {
      if (id !== 'rhythm') return;
      var hk = el.getAttribute('data-k'); S.rhythmSt.hrPick = hk;
      if (Number(hk) === S.hr) { S.rhythmSt.hrOk = true; fx('tap'); toast('HR ' + S.hr + '회/분 확인 ✓', 'ok'); }
      else { S.rhythmSt.hrOk = false; addErr('hr-wrong', 'HR 오판 — 모니터의 심박동수는 ' + S.hr + '회/분입니다 (−2)', 'hr-wrong', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-rhythm') {
      if (id !== 'rhythm') return;
      var rk = el.getAttribute('data-k'); S.rhythmSt.rhPick = rk;
      if (rk === S.rhythm) { S.rhythmSt.rhOk = true; fx('tap'); toast('리듬 판독 ✓ — ' + RHYTHM_LABEL[S.rhythm] + (S.abn ? ' · 즉시 의식·맥박 사정·담당 의사 보고!' : ''), S.abn ? 'warn' : 'ok'); }
      else { S.rhythmSt.rhOk = false; addErr('rhythm-wrong', '리듬 판독 오류 — 이 파형은 ' + RHYTHM_LABEL[S.rhythm] + '입니다 (−2)', 'rhythm-wrong', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-abn-act') {
      if (id !== 'rhythm') return;
      var aak = el.getAttribute('data-k'); S.rhythmSt.abnAct[aak] = !S.rhythmSt.abnAct[aak]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-abn-trap') {
      if (id !== 'rhythm') return;
      addErr('abn-trap', '모니터 알람을 끄고(OFF) 무시하면 부정맥·ST 변화를 놓칩니다 — 즉시 의식·맥박 사정 후 담당 의사에게 보고해야 합니다 (−2)', 'abn-trap', 2);
      return;
    }
    if (act === 'ekg-rhythm-done') {
      if (id !== 'rhythm') return;
      if (!S.rhythmSt.hrOk) { addErr('hr-miss', 'HR 확인 누락 — 모니터의 심박동수 ' + S.hr + '회/분 (−2)', 'hr-miss', 2); return; }
      if (!S.rhythmSt.rhOk) { addErr('rhythm-miss', '리듬 판독 누락 — ' + RHYTHM_LABEL[S.rhythm] + ' (−2)', 'rhythm-miss', 2); return; }
      if (S.abn && !(S.rhythmSt.abnAct.check && S.rhythmSt.abnAct.report && S.rhythmSt.abnAct.watch)) { addErr('abn-miss', '부정맥/ST 이상 대응·보고 누락 — 즉시 의식·맥박 사정 후 담당 의사 보고 (−2)', 'abn-miss', 2); return; }
      completeStep('파형 판독 완료 — HR ' + S.hr + '회/분 · ' + RHYTHM_LABEL[S.rhythm]); return;
    }
    /* ── 9/11 알람 범위 설정 ── */
    if (act === 'ekg-alarm-row') {
      if (id !== 'alarm') return;
      var alk = el.getAttribute('data-k'); S.alarm.rows[alk] = !S.alarm.rows[alk]; fx('tap');
      if (alk === 'alarmon' && S.alarm.rows[alk]) S.alarm.alarmOff = false;
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-alarm-off') {
      if (id !== 'alarm') return;
      S.alarm.alarmOff = true; S.alarm.rows.alarmon = false;
      addErr('alarm-off', '알람을 OFF(음소거)로 설정하면 저산소·부정맥을 놓칩니다 — 알람 범위를 설정하고 알람 ON을 유지해야 합니다 (−2)', 'alarm-off', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-alarm-done') {
      if (id !== 'alarm') return;
      var missAl2 = ALARM_ROWS.filter(function (r) { return !S.alarm.rows[r[0]]; });
      if (missAl2.length) { addErr('alarm-miss', '알람 범위 설정 누락 — ' + missAl2[0][1].replace(/^[①②③④⑤]\s*/, '') + ' (−2)', 'alarm-miss', 2); return; }
      completeStep('알람 범위 설정 완료 — HR 120/50 · SpO₂ 90% · 알람 ON'); return;
    }
    /* ── 10/11 정리·교육·마무리 손위생 ── */
    if (act === 'ekg-fin-row') {
      if (id !== 'finish') return;
      var frk = el.getAttribute('data-k'); S.finish.rows[frk] = !S.finish.rows[frk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ekg-fin-hyg') { if (id !== 'finish') return; openHyg('fin', 'gel'); return; }
    if (act === 'ekg-finish-done') {
      if (id !== 'finish') return;
      if (!S.finish.rows.edu) { addErr('fin-edu-miss', '이상 증상 교육 누락 — 흉통·호흡곤란·어지럼·전극 부착부 가려움/발진 시 즉시 알리도록 설명 (−2)', 'fin-edu-miss', 2); return; }
      var missF2 = FIN_ROWS.filter(function (r) { return !S.finish.rows[r[0]]; });
      if (missF2.length) { addErr('fin-miss', '마무리 누락 — ' + missF2[0][1].replace(/^[①②③④]\s*/, '').split(' — ')[0].split(' · ')[0] + ' (−2)', 'fin-miss', 2); return; }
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
      hr: S.hr, spo2val: S.spo2val, rhythm: S.rhythm, rhythmLabel: RHYTHM_LABEL[S.rhythm], hypoxic: !!S.hypoxic, abn: !!S.abn, hrOpts: S.hrOpts.slice(), respDefault: respTextOf(),
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hygList.main.count > 0, count: S.hygList.main.count, open: hyAct ? hyAct.open : false, phase: hyAct ? hyAct.phase : 'idle', step: hyAct ? hyAct.step : 0, prog: hyAct ? hyAct.prog : 0, moved: hyAct ? (hyAct.moved || 0) : 0, need: hyAct ? (hyAct.need || 0) : 0, method: (hyAct && hyAct.method) || S._hygMethod || null, mode: S._hygKey || null },
      hygList: hygSum(),
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { ask: c.ask, askOk: !!c.askOk, wri: Object.assign({}, c.wri), explain: !!c.explain, curtain: !!c.curtain, ready: checkReady() },
      site: { side: st.side, sideOk: !!st.sideOk, nail: st.nail, nailOk: !!st.nailOk, peri: Object.assign({}, st.peri), ready: siteReady() },
      spo2St: { power: !!sp.power, site: sp.site, siteOk: !!sp.siteOk, measured: !!sp.measured, caut: Object.assign({}, sp.caut), lowAct: Object.assign({}, sp.lowAct), lowTrap: !!sp.lowTrap, ready: spo2Ready() },
      skin: { rows: Object.assign({}, sk.rows), wet: !!sk.wet, ready: skinReady() },
      elec: { sel: el.sel, placed: Object.assign({}, el.placed), wrong: el.wrong.length, ready: elecReady() },
      lead: { cable: !!ld.cable, power: !!ld.power, mode: ld.mode, modeOk: !!ld.modeOk, noise: ld.noise, noiseOk: !!ld.noiseOk, ready: leadReady() },
      rhythmSt: { hrPick: rh.hrPick, hrOk: !!rh.hrOk, rhPick: rh.rhPick, rhOk: !!rh.rhOk, abnAct: Object.assign({}, rh.abnAct), ready: rhythmReady() },
      alarm: { rows: Object.assign({}, al.rows), alarmOff: !!al.alarmOff, ready: alarmReady() },
      finish: { rows: Object.assign({}, fi.rows), fin: S.hygList.fin.count > 0, ready: finishReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.complete = null;
    S.hygList = { main: newHyg(), fin: newHyg() };
    S.check = newCheck(); S.site = newSite(); S.spo2St = newSpo2(); S.skin = newSkin(); S.elec = newElec(); S.lead = newLead(); S.rhythmSt = newRhythm(); S.alarm = newAlarm(); S.finish = newFinish(); S.record = newRecord();
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < 9) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    enterStep(i);
    if (i >= 1) { S.hygList.main.count = 1; S.check = { ask: 'open', askOk: true, wri: { name: true, reg: true }, explain: true, curtain: true }; }
    if (i >= 2) S.site = { side: 'right', sideOk: true, nail: 'remove', nailOk: true, peri: { color: true, edema: true, motion: true } };
    if (i >= 3) S.spo2St = { power: true, site: 'finger', siteOk: true, measured: true, caut: { move: true, light: true, report: true }, lowAct: { airway: true, fowler: true, o2: true, report: true }, lowTrap: false };
    if (i >= 4) S.skin = { rows: { inspect: true, alcohol: true, dry: true, hair: true }, wet: false };
    if (i >= 5) S.elec = { sel: '', placed: { ra: true, la: true, ll: true }, wrong: [] };
    if (i >= 6) S.lead = { cable: true, power: true, mode: 'lead2', modeOk: true, noise: 'check', noiseOk: true };
    if (i >= 7) S.rhythmSt = { hrPick: String(S.hr), hrOk: true, rhPick: S.rhythm, rhOk: true, abnAct: { check: true, report: true, watch: true } };
    if (i >= 8) S.alarm = { rows: { hrhi: true, hrlo: true, spo2lo: true, alarmon: true, edu: true }, alarmOff: false };
    if (i >= 9) { S.finish = { rows: { cable: true, gown: true, edu: true, safety: true } }; S.hygList.fin.count = 1; }
    paintAll();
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
        S.check = { ask: 'open', askOk: true, wri: { name: true, reg: true }, explain: true, curtain: true };
        S.site = { side: 'right', sideOk: true, nail: 'remove', nailOk: true, peri: { color: true, edema: true, motion: true } };
        S.spo2St = { power: true, site: 'finger', siteOk: true, measured: true, caut: { move: true, light: true, report: true }, lowAct: { airway: true, fowler: true, o2: true, report: true }, lowTrap: false };
        S.skin = { rows: { inspect: true, alcohol: true, dry: true, hair: true }, wet: false };
        S.elec = { sel: '', placed: { ra: true, la: true, ll: true }, wrong: [] };
        S.lead = { cable: true, power: true, mode: 'lead2', modeOk: true, noise: 'check', noiseOk: true };
        S.rhythmSt = { hrPick: String(S.hr), hrOk: true, rhPick: S.rhythm, rhOk: true, abnAct: { check: true, report: true, watch: true } };
        S.alarm = { rows: { hrhi: true, hrlo: true, spo2lo: true, alarmon: true, edu: true }, alarmOff: false };
        S.finish = { rows: { cable: true, gown: true, edu: true, safety: true } };
        S.record = newRecord();
        S.complete = null; S.armed = null; S.drag = null; S._hygKey = null;
        S.stepIdx = 10;
        paintAll();
        openRecord();
      }
    }
  };
})();
