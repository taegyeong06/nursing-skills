/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.35.2 — 21번 12유도 심전도(ECG) 부착 「2D 벡터 황금 엔진」(NS_ECGSIM)
   ─ 01~20번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 12유도 심전도기·사지 유도 전극 4개(RA·LA·RL·LL)·흉부 유도 전극 6개(V1~V6)·전극 젤·알코올 솜·마른 거즈·일회용 면도기·프라이버시 시트·고정 테이프·수건·손소독제·간호기록지 + 함정: 젖은 찜질팩·Foley 카테터·만료/말라붙은 전극 패드)
      → 2) 손위생(물과 비누 6단계) + 대상자 확인(개방형 질문·입원팔찌↔처방 대조) + 목적·절차 설명 & 흉통/호흡곤란/금속 장신구·시계·휴대폰 사정 (폐쇄형 질문 −2)
      → 3) 프라이버시 보호 · 체위 취하기(앙와위, 팔·다리 겹치지 않게 이완) · 금속물/시계/전자기기 제거 안내 (다리 꼬기·긴장 방치 −2 · 임신 후기 좌측 측위 · 불안·거부 시 시트로 최소 노출)
      → 4) 피부 준비 — 피부 상태 확인 → 알코올 솜 세정 → 마른 거즈로 완전 건조 → 필요 시 흉모 정리 (젖은 채 전극 부착 −2 · 피부 유분/로션 방치 −2 · 전극 접착제 알레르기 병력 시 대체 전극·보고)
      → 5) 사지 유도(RA·LA·RL·LL) 직접 핫스팟 부착 — 환자 기준 우측=화면 왼쪽, RA 우측 쇄골 아래(흰색)·LA 좌측 쇄골 아래(검정)·RL 우측 하복부(초록)·LL 좌측 하복부(빨강) (좌우 반전·위치 오답 −2!)
      → 6) 흉부 유도 V1·V2·V3 직접 핫스팟 부착 — V1 제4늑간 우측 흉골연 · V2 제4늑간 좌측 흉골연 · V3 V2와 V4의 중간 (제2늑간/오위치 −2!)
      → 7) 흉부 유도 V4·V5·V6 직접 핫스팟 부착 — V4 제5늑간 좌측 쇄골중선 · V5 V4와 같은 높이 좌측 전액와선 · V6 V4와 같은 높이 좌측 중액와선 (높이 틀림/오위치 −2!)
      → 8) 리드선 연결 · 환자 안정 안내(“움직이거나 말하지 마세요”) · 기록 조건 확인(25mm/s · 10mm/mV) · 전원·대상자 정보 입력
      → 9) 심전도 측정 시행(자동 10초 기록) · 파형 품질 점검 — 기저선 흔들림/근전도/60Hz 교류 잡음 확인 → 전극·리드 점검 후 재측정 (잡음 그대로 통과 −2! · 사지 유도 좌우 바뀜 확인 · 검사 중 호흡곤란 시 반좌위 안정)
      → 10) 리듬/이상 소견 확인(정상 동리듬 · 동성 빈맥/서맥 · 심방세동 · ST분절 상승/심근허혈 의심 시 즉시 보고!) · 전극 제거 · 젤/피부 닦기 · 옷 정돈 · 정리 · 마무리 손위생(물과 비누 6단계)
      → 11) 간호기록지(주호소 c.c·~을 호소함·본명 0건·측정 시각/적응증·속도/감도(25mm/s, 10mm/mV)·리듬/심박수/파형 품질·이상 소견 보고 여부·대상자 반응·scrollTop 보존) → 성적표(다시 연습하기·확인·나가기)
   ─ 모든 선택자 .ecg-root 하위 스코프 격리 · html[data-ecgsim]은 마운트 중에만 존재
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
    { id: 'check', tag: '손위생·대상자 확인·설명·사정' },
    { id: 'position', tag: '프라이버시 보호·체위·금속물 제거' },
    { id: 'skin', tag: '피부 준비 (세정·완전 건조·흉모 정리)' },
    { id: 'limb', tag: '사지 유도(RA·LA·RL·LL) 부착' },
    { id: 'chest13', tag: '흉부 유도 V1·V2·V3 부착' },
    { id: 'chest46', tag: '흉부 유도 V4·V5·V6 부착' },
    { id: 'connect', tag: '리드선 연결·안정 안내·기록 조건(25mm/s·10mm/mV)' },
    { id: 'measure', tag: '심전도 측정·파형 품질 점검' },
    { id: 'reading', tag: '리듬·이상 소견 확인·보고·전극 제거·손위생' },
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
    'ecg-lead-swap-check':  { rhythm: 'nsr',         hr: [68, 84],   noise: [],               artifact: 'lead_swap',  note: '사지 유도 좌우 바뀜(RA·LA) — I유도 P·QRS·T 음성, aVR 양성' },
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
  var ASK_OPTS = [
    ['open', '“성함이 어떻게 되세요?”라고 개방형으로 물어 대상자 성명을 확인한다', '정답 — 개방형 질문'],
    ['closed', '“OOO 님이세요?”라고 폐쇄형으로 물어 확인한다', '함정 −2 (폐쇄형 질문)']
  ];
  var CHECK_ROWS = [
    ['band', '① 처방지와 입원팔찌·등록번호를 대조해 대상자를 확인한다'],
    ['explain', '② 검사 목적(12유도 심전도)과 절차·소요 시간을 대상자에게 설명한다'],
    ['assess', '③ 흉통·호흡곤란·어지럼 등 현재 증상을 사정한다'],
    ['metal', '④ 금속 장신구·시계·휴대폰(전자기기) 착용 여부를 확인한다']
  ];
  var POSTURE_OPTS = [
    ['supine', '앙와위로 눕고 팔·다리를 겹치지 않게 편안히 이완한다', '정답 — 앙와위·이완'],
    ['crossed', '앙와위지만 다리를 꼬고 팔을 몸 위에 겹친 채 긴장하게 둔다', '함정 −2 (다리 꼬기·긴장)'],
    ['sitting', '상체를 세우고 다리를 꼬아 앉게 한다', '함정 −2 (체위 오류)']
  ];
  var PREG_OPTS = [
    ['left_tilt', '임신 후기 — 왼쪽 엉덩이 아래 베개를 받쳐 좌측으로 약간 기울인 자세(하대정맥 압박 감소)', '정답 — 좌측 측위'],
    ['flat', '앙와위 그대로 눕게 한다', '함정 −2 (하대정맥 압박·저혈압)']
  ];
  var POS_ROWS = [
    ['privacy', '① 프라이버시 시트(가리개)로 하복부·다리를 가리고 커튼을 닫아 필요한 부위만 노출한다'],
    ['remove', '② 금속 장신구·시계·휴대폰(전자기기)을 제거하도록 안내하고 안전하게 보관한다']
  ];
  var REFUSE_OPTS = [
    ['sheet', '불필요한 노출을 막고 시트로 가린 뒤 필요한 부위만 노출해 설명한다', '정답 — 프라이버시 보장'],
    ['strip', '옷을 다 벗으라고 강요한다', '함정 −2 (수치심·거부)'],
    ['cancel', '검사를 취소한다', '함정 −2 (대안 설명 먼저)'],
    ['over', '옷 위에 전극을 붙인다', '함정 −2 (파형 기록 불가)']
  ];
  var SKIN_ROWS = [
    ['inspect', '① 전극 부착 부위의 피부 상태를 확인한다 (땀·피지·로션·상처·발진)'],
    ['alcohol', '② 알코올 솜으로 부착 부위의 땀·피지·유분을 닦는다'],
    ['dry', '③ 마른 거즈로 완전히 건조시킨다 (피부가 완전히 마른 뒤 부착)'],
    ['hair', '④ 흉모가 과도한 부위는 일회용 면도기로 정리한다 (필요 시)']
  ];
  var SKIN_EV_OPTS = [
    ['alt', '알레르기 병력을 확인해 담당에게 알리고 피부가 손상되지 않은 부위·저자극(대체) 전극을 사용한다', '정답 — 병력 확인·대체 전극'],
    ['same', '같은 부위에 그대로 전극을 붙인다', '함정 −2 (알레르기 재발)'],
    ['rub', '알코올로 세게 문질러 닦는다', '함정 −2 (피부 자극·손상)'],
    ['ignore', '병력을 무시하고 그대로 진행한다', '함정 −2 (보고 누락)']
  ];
  /* 사지 유도 — 환자 기준 우측 = 화면 왼쪽 */
  var LIMB_DEFS = [
    ['ra', 'RA', '우측 쇄골 아래', '흰색'],
    ['la', 'LA', '좌측 쇄골 아래', '검정색'],
    ['rl', 'RL', '우측 하복부', '초록색'],
    ['ll', 'LL', '좌측 하복부', '빨간색']
  ];
  var LIMB_SPOTS = [
    ['ra', 0.425, 0.345, '우측 쇄골 아래'],
    ['la', 0.575, 0.345, '좌측 쇄골 아래'],
    ['rl', 0.425, 0.675, '우측 하복부'],
    ['ll', 0.575, 0.675, '좌측 하복부'],
    ['neck', 0.500, 0.225, '흉골 상부(목 아래)'],
    ['mid', 0.500, 0.510, '흉골 중앙']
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
    ['v1', 0.468, 0.446, '제4늑간 우측 흉골연'],
    ['v2', 0.532, 0.446, '제4늑간 좌측 흉골연'],
    ['v3', 0.574, 0.498, 'V2와 V4의 중간'],
    ['v4', 0.608, 0.562, '제5늑간 좌측 쇄골중선'],
    ['v5', 0.676, 0.562, 'V4와 같은 높이 좌측 전액와선'],
    ['v6', 0.742, 0.562, 'V4와 같은 높이 좌측 중액와선'],
    ['i2r', 0.468, 0.292, '제2늑간 우측 흉골연'],
    ['i2l', 0.532, 0.292, '제2늑간 좌측 흉골연'],
    ['i3l', 0.550, 0.372, '제3늑간 좌측 흉골연'],
    ['m4', 0.608, 0.446, '제4늑간 좌측 쇄골중선'],
    ['a4', 0.676, 0.446, '제4늑간 좌측 전액와선'],
    ['r5', 0.382, 0.562, '우측 쇄골중선 제5늑간']
  ];
  var CONNECT_ROWS = [
    ['power', '① 심전도기 전원을 켜고 정상 작동을 확인한다'],
    ['info', '② 대상자 정보(이름·등록번호·성별·나이)를 입력한다'],
    ['limbwire', '③ 사지 리드선을 유도 이름·색에 맞게 연결한다 (RA 흰색 · LA 검정색 · RL 초록색 · LL 빨간색)'],
    ['chestwire', '④ 흉부 리드선을 V1~V6에 맞게 연결한다 (갈색)'],
    ['still1', '⑤ “움직이거나 말하지 마세요”라고 안내한다'],
    ['still2', '⑥ 편안히 천천히 호흡하도록 안내한다']
  ];
  var SPEED_OPTS = [
    ['25', '25mm/s (표준 기록 속도)', '정답 — 표준 25mm/s'],
    ['50', '50mm/s (2배 빠른 기록 속도)', '함정 −2 (표준 속도 아님)']
  ];
  var GAIN_OPTS = [
    ['10', '10mm/mV (표준 감도)', '정답 — 표준 10mm/mV'],
    ['5', '5mm/mV (감도 절반)', '함정 −2 (표준 감도 아님)'],
    ['20', '20mm/mV (감도 2배)', '함정 −2 (파형이 겹침)']
  ];
  var NOISE_DEFS = [
    ['wander', '기저선 흔들림', '천천히 출렁이는 기저선 — 피부 접촉·전극 들뜸·호흡·움직임'],
    ['emg', '근전도 잡음', '뾰족뾰족한 떨림 — 근육 긴장·움직임·말·피부 저항'],
    ['hz60', '60Hz 교류 잡음', '일정한 톱니 모양 — 전원선·주변 전기기기 간섭·전극 접촉 불량']
  ];
  var SWAP_OPTS = [
    ['fix', 'RA·LA 전극 좌우가 바뀌었는지 확인해 정확한 위치로 다시 부착·재기록한다', '정답 — 좌우 교체 확인 후 재부착'],
    ['read', '그대로 판독을 의뢰한다', '함정 −2 (오배치 판독·허혈 오진)'],
    ['avr', 'aVR 양성은 정상이니 넘어간다', '함정 −2 (aVR 양성은 비정상)'],
    ['blame', '환자에게 팔을 움직였다고 탓한다', '함정 −2 (전극 위치 확인 먼저)']
  ];
  var DYS_OPTS = [
    ['stop_fowler', '검사를 잠시 멈추고 반좌위로 안정시킨 뒤 산소화·호흡 상태를 확인한다', '정답 — 대상자 안전 우선'],
    ['force', '억지로 눕혀 검사를 계속한다', '함정 −2 (호흡곤란 악화)'],
    ['o2', '고유량 산소를 준다', '함정 −2 (COPD는 저유량·SpO₂ 88~92%)'],
    ['press', '전극을 더 세게 누른다', '함정 −2 (피부 손상·불편)']
  ];
  var REMOVE_ROWS = [
    ['remove', '① 전극을 피부에서 조심히 제거한다'],
    ['wipe', '② 전극 젤·피부를 마른 거즈로 닦아낸다'],
    ['clothe', '③ 대상자의 옷을 정돈하고 편안한 자세를 취하게 한다'],
    ['tidy', '④ 사용한 물품(전극·리드선)을 정리하고 폐기물을 분리한다']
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
  function hhmmNow() { var d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function buildItems() {
    var list = [];
    PREP_REQ.forEach(function (n) { list.push({ i: list.length, name: n, ok: true, icon: kindOf(n), grp: 'req', err: '' }); });
    PREP_TRAPS.forEach(function (x) { list.push({ i: list.length, name: x[0], ok: false, icon: kindOf(x[0]), grp: 'trap', err: x[1] }); });
    return list;
  }
  function nine(x) { return [x, x, x, x, x, x, x, x, x]; }
  function newHyg() { return { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] }; }
  function newCheck() { return { ask: '', askOk: false, rows: { band: false, explain: false, assess: false, metal: false } }; }
  function newPosition() { return { posture: '', postureOk: false, pregnant: '', pregnantOk: false, rows: { privacy: false, remove: false }, ev: '', evOk: false }; }
  function newSkin() { return { rows: { inspect: false, alcohol: false, dry: false, hair: false }, wetPen: false, oilPen: false, ev: '', evOk: false }; }
  function newLimb() { return { active: 'ra', placed: {}, ok: { ra: false, la: false, rl: false, ll: false } }; }
  function newChest() { return { active: 'v1', placed: {}, ok: { v1: false, v2: false, v3: false, v4: false, v5: false, v6: false } }; }
  function newConnect() { return { rows: { power: false, info: false, limbwire: false, chestwire: false, still1: false, still2: false }, speed: '', speedOk: false, gain: '', gainOk: false }; }
  function newMeasure() { return { started: false, recording: false, startAt: 0, t: 0, dur: 3.0, recorded: false, clean: false, rerun: false, rerunDone: false, noiseSeen: { wander: false, emg: false, hz60: false }, passPen: false, ev: '', evOk: false, swap: '' }; }
  function newReading() { return { pick: '', ok: false, rows: { assess: false, report: false, normal: false }, remove: { remove: false, wipe: false, clothe: false, tidy: false }, reported: '' }; }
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
    var d = document.createElement('div'); d.className = 'ecg-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.ecg-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (일러스트 + 12유도 파형 SVG)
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

  function torsoScene(mode) {
    var o = 'stroke="' + OUT + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>';
    h += '<ellipse cx="495" cy="574" rx="286" ry="27" fill="#dcebf5"/>';
    /* arms */
    h += '<path d="M352 172 C316 250 304 380 300 505 L368 512 C372 400 380 300 402 205 Z" fill="#f8d7c2" ' + o + '/>';
    h += '<path d="M638 172 C674 250 686 380 690 505 L622 512 C618 400 610 300 588 205 Z" fill="#f8d7c2" ' + o + '/>';
    /* neck */
    h += '<path d="M452 26 C452 74 446 102 420 128 L570 128 C544 102 538 74 538 26 Z" fill="#f6d0b8" ' + o + '/>';
    /* torso */
    h += '<path d="M348 158 C420 118 570 118 642 158 C676 286 672 430 628 546 L362 546 C318 430 314 286 348 158 Z" fill="#f8d7c2" ' + o + '/>';
    /* clavicles */
    h += '<path d="M492 128 C454 134 412 144 372 164" fill="none" stroke="#e0a98f" stroke-width="4.5" stroke-linecap="round"/>';
    h += '<path d="M498 128 C536 134 578 144 618 164" fill="none" stroke="#e0a98f" stroke-width="4.5" stroke-linecap="round"/>';
    /* sternum */
    h += '<path d="M495 148 L495 392" fill="none" stroke="#e6b49c" stroke-width="7" stroke-linecap="round" opacity=".85"/>';
    h += '<path d="M478 392 C488 406 502 406 512 392" fill="none" stroke="#e0a98f" stroke-width="5" stroke-linecap="round"/>';
    /* rib hints */
    h += '<path d="M486 186 C450 182 422 192 396 210 M504 186 C540 182 568 192 594 210 M486 224 C446 220 414 232 386 254 M504 224 C544 220 576 232 604 254 M486 268 C444 266 410 280 384 304 M504 268 C546 266 580 280 606 304 M486 312 C448 314 418 328 394 352 M504 312 C542 314 572 328 596 352 M486 356 C452 360 424 374 402 398 M504 356 C538 360 566 374 588 398" fill="none" stroke="#ecc0a9" stroke-width="3" stroke-linecap="round" opacity=".8"/>';
    /* nipples */
    h += '<circle cx="420" cy="330" r="7.5" fill="#e3a38c" stroke="#c98a74" stroke-width="2"/>';
    h += '<circle cx="570" cy="330" r="7.5" fill="#e3a38c" stroke="#c98a74" stroke-width="2"/>';
    /* umbilicus */
    h += '<ellipse cx="495" cy="470" rx="7" ry="9" fill="#e6b49c" stroke="#c98a74" stroke-width="2"/>';
    /* side labels */
    h += '<rect x="36" y="52" width="158" height="44" rx="12" fill="#ffffff" stroke="#c9dbe9" stroke-width="2"/>';
    h += '<text x="115" y="80" text-anchor="middle" font-size="19" font-weight="800" fill="#17364d">환자 우측</text>';
    h += '<rect x="796" y="52" width="158" height="44" rx="12" fill="#ffffff" stroke="#c9dbe9" stroke-width="2"/>';
    h += '<text x="875" y="80" text-anchor="middle" font-size="19" font-weight="800" fill="#17364d">환자 좌측</text>';
    h += '<path d="M196 74 L322 150 M794 74 L668 150" stroke="#7fa3c2" stroke-width="3" stroke-dasharray="7 7" stroke-linecap="round"/>';
    if (mode === 'chest') {
      var vlines = [[602, '쇄골중선'], [669, '전액와선'], [735, '중액와선'], [388, '우측 쇄골중선']];
      vlines.forEach(function (v) {
        h += '<path d="M' + v[0] + ' 104 L' + v[0] + ' 552" stroke="#2f79bf" stroke-width="2" stroke-dasharray="6 6" opacity=".75"/>';
        h += '<text x="' + v[0] + '" y="100" text-anchor="middle" font-size="12" font-weight="800" fill="#1f5f9e">' + v[1] + '</text>';
      });
      var hlines = [[183, '제2늑간'], [225, '제3늑간'], [266, '제4늑간'], [339, '제5늑간']];
      hlines.forEach(function (ln) {
        h += '<path d="M348 ' + ln[0] + ' L760 ' + ln[0] + '" stroke="#128f84" stroke-width="2" stroke-dasharray="6 6" opacity=".7"/>';
        h += '<text x="764" y="' + (ln[0] + 4) + '" text-anchor="start" font-size="12" font-weight="800" fill="#0d6b64">' + ln[1] + '</text>';
      });
    } else {
      h += '<text x="552" y="152" font-size="12" font-weight="800" fill="#a06a54">쇄골</text>';
      h += '<text x="503" y="262" font-size="12" font-weight="800" fill="#a06a54">흉골</text>';
      h += '<text x="505" y="490" font-size="12" font-weight="800" fill="#a06a54">배꼽</text>';
    }
    return h;
  }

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
    var prog = 0;
    if (m.recording) prog = clamp(1 - (m.t / (m.dur || 3)), 0, 1);
    else if (m.recorded) prog = 1;
    var isCleanPass = !!(m.clean || m.rerun);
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
      h += '<text x="' + (x0 + pw - 8) + '" y="34" text-anchor="end" font-size="14" font-weight="800" fill="#7a5b63">' + (S.hr ? ('HR ' + S.hr + ' bpm') : 'HR 측정 불가') + '</text>';
    } else if (m.recording) {
      var secDone = ((1 - (m.t / (m.dur || 3))) * 10).toFixed(1);
      h += '<text x="' + (x0 + pw - 8) + '" y="34" text-anchor="end" font-size="14" font-weight="800" fill="#2f79bf">기록 중… ' + secDone + ' / 10초</text>';
    } else {
      h += '<text x="' + (x0 + pw - 8) + '" y="34" text-anchor="end" font-size="14" font-weight="800" fill="#9a7a82">기록 대기 — [기록 시작]</text>';
    }
    if (m.recording) {
      var sx = x0 + pad + prog * (colW); /* 스윕 표시(참고용) */
      h += '<path d="M' + sx.toFixed(1) + ' ' + (y0 + pad) + ' V' + (y0 + ph - pad) + '" stroke="#2f79bf" stroke-width="1.5" opacity=".45"/>';
    }
    return h;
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
        '<div class="ecg-ttl"><small>확장 임상 술기 21 · 12유도 심전도(ECG) 부착</small><b>12유도 심전도(ECG) 부착 · RA·LA·RL·LL · V1~V6 · 25mm/s · 10mm/mV</b></div>' +
        '<div class="ecg-hudsp"></div>' +
        '<div class="ecg-hudright">' +
          '<button type="button" class="ecg-pill" id="ecg-hyg-soap" data-act="ecg-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="ecg-pill" id="ecg-hyg-gel" data-act="ecg-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="ecg-clock">⏱ <span id="ecg-elapsed">00:00</span><em>/ 10:00</em></div>' +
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

  /* ═══════════════════════════════════════════════════════════════
     페인트 (HUD · 단계바 · 안내 · 무대 · 오버레이 · 트레이 · CTA)
     ═══════════════════════════════════════════════════════════════ */
  function paintAll() {
    paintHud(); paintStepbar(); paintInst(); paintTray(); layoutFrame(); paintScene(); paintOverlay(); paintCta(); updateLive(); syncModals();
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
      return '처방을 확인하고 필요 물품 ' + okN + '개를 카트에 담으세요 — 젖은 찜질팩·Foley·만료 전극 패드는 함정 −2!';
    }
    if (step === 'check') {
      var c = S.check;
      if (S.hygList.main.count < 1) return '① 물과 비누로 손위생(6단계)을 먼저 시행하세요 — 상단 [물과 비누] 버튼 (누락 −2!).';
      if (!c.askOk) return c.ask === 'closed' ? '폐쇄형 질문은 대상자 확인 오류를 부릅니다 — 개방형 질문으로 다시 확인하세요 (−2).' : '② “성함이 어떻게 되세요?”라고 개방형 질문으로 대상자 성명을 확인하세요.';
      var missC = CHECK_ROWS.filter(function (r) { return !c.rows[r[0]]; });
      if (missC.length) return '대상자 확인 ' + (CHECK_ROWS.length - missC.length) + '/' + CHECK_ROWS.length + ' — ' + missC[0][1].replace(/^[①②③④]\s*/, '');
      return '손위생·대상자 확인·설명·사정 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'position') {
      var ps = S.position;
      if (!ps.postureOk) return ps.posture ? '체위가 올바르지 않습니다 — 앙와위로 팔·다리를 겹치지 않게 이완하세요 (−2).' : '① 체위 — 앙와위로 눕고 팔·다리를 겹치지 않게 편안히 이완 (다리 꼬기·긴장 −2!).';
      if (S.pregnant && !ps.pregnantOk) return ps.pregnant ? '임신 후기 체위가 올바르지 않습니다 — 좌측으로 기울인 자세를 선택하세요 (−2).' : '② 임신 후기 — 좌측으로 약간 기울인 자세로 하대정맥 압박을 줄이세요 (앙와위 그대로 −2!).';
      if (S.refuse && !ps.evOk) return '③ 대상자가 “옷을 다 벗어야 하나요?”라고 묻습니다 — 프라이버시를 지키며 알맞게 응대하세요.';
      var missP = POS_ROWS.filter(function (r) { return !ps.rows[r[0]]; });
      if (missP.length) return '프라이버시·금속물 제거 ' + (POS_ROWS.length - missP.length) + '/' + POS_ROWS.length + ' — ' + missP[0][1].replace(/^[①②]\s*/, '');
      return '프라이버시 보호·체위·금속물 제거 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'skin') {
      var sk = S.skin;
      if (S.allergy && !sk.evOk) return sk.ev ? '알레르기 병력 대응이 올바르지 않습니다 — 다시 선택하세요 (−2).' : '전극 접착제 알레르기 병력이 확인됩니다 — 알맞은 대응을 선택하세요.';
      var missS = SKIN_ROWS.filter(function (r) { return !sk.rows[r[0]]; });
      if (missS.length) return '피부 준비 ' + (SKIN_ROWS.length - missS.length) + '/' + SKIN_ROWS.length + ' — ' + missS[0][1].replace(/^[①②③④]\s*/, '');
      return '피부 준비 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'limb') {
      var lb = S.limb;
      if (lb.ok.ra && lb.ok.la && lb.ok.rl && lb.ok.ll) return '사지 유도 4개 부착 완료 — [확인 완료 →]를 누르세요.';
      var def = LIMB_DEFS.filter(function (d) { return d[0] === lb.active; })[0];
      if (!def) return '사지 유도 전극을 부착하세요.';
      return def[1] + ' 전극을 부착하세요 — ' + def[2] + '(' + def[3] + ') · 토르소의 해당 자리를 누르세요 (좌우 반전 −2!).';
    }
    if (step === 'chest13') {
      var ch = S.chest;
      if (ch.ok.v1 && ch.ok.v2 && ch.ok.v3) return '흉부 유도 V1·V2·V3 부착 완료 — [확인 완료 →]를 누르세요.';
      var d1 = CHEST_DEFS.filter(function (d) { return d[0] === ch.active; })[0] || CHEST_DEFS[0];
      return d1[1] + ' 전극을 부착하세요 — ' + d1[2] + ' (제2늑간·오위치 −2!).';
    }
    if (step === 'chest46') {
      var ch2 = S.chest;
      if (ch2.ok.v4 && ch2.ok.v5 && ch2.ok.v6) return '흉부 유도 V4·V5·V6 부착 완료 — [확인 완료 →]를 누르세요.';
      var d2 = CHEST_DEFS.filter(function (d) { return d[0] === ch2.active; })[0] || CHEST_DEFS[3];
      return d2[1] + ' 전극을 부착하세요 — ' + d2[2] + ' (높이 틀림·오위치 −2!).';
    }
    if (step === 'connect') {
      var cn = S.connect;
      if (!cn.speedOk) return cn.speed ? '기록 속도가 올바르지 않습니다 — 25mm/s를 선택하세요 (−2).' : '기록 조건 ① — 기록 속도는 25mm/s (50mm/s −2!).';
      if (!cn.gainOk) return cn.gain ? '감도가 올바르지 않습니다 — 10mm/mV를 선택하세요 (−2).' : '기록 조건 ② — 감도는 10mm/mV (5·20mm/mV −2!).';
      var missN = CONNECT_ROWS.filter(function (r) { return !cn.rows[r[0]]; });
      if (missN.length) return '연결·안정 안내 ' + (CONNECT_ROWS.length - missN.length) + '/' + CONNECT_ROWS.length + ' — ' + missN[0][1].replace(/^[①②③④⑤⑥]\s*/, '');
      return '리드선 연결·안정 안내·기록 조건 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'measure') {
      var m = S.measure;
      if (S.dyspnea && !m.evOk) return m.ev ? '대응이 올바르지 않습니다 — 대상자 안전을 먼저 생각해 다시 선택하세요 (−2).' : '검사 중 대상자가 숨이 차서 몸을 일으키려 합니다 — 먼저 알맞게 대응하세요.';
      if (!m.started) return '대상자 안정을 확인하고 [기록 시작] — 자동 10초 기록을 시작하세요.';
      if (m.recording) return '심전도 기록 중… ' + Math.max(0, m.t).toFixed(1) + '초 남음 — 파형 품질을 점검하세요.';
      if (!m.recorded) return '기록을 시작하세요.';
      if (m.clean) return '파형 깨끗함 — 이상 없음! [확인 완료 →]를 누르세요.';
      if (S.artifact === 'lead_swap') return 'I유도가 뒤집혀 있고 aVR이 양성입니다 — 사지 유도(RA·LA) 위치를 확인하세요 (−2!).';
      var notSeen = (S.noise || []).filter(function (k) { return !m.noiseSeen[k]; });
      if (notSeen.length) return '파형 품질 점검 — 나타난 잡음을 눌러 확인하세요 (' + notSeen.length + '개 남음): 기저선 흔들림·근전도·60Hz 교류 잡음.';
      return '잡음 확인 완료 — [전극·리드 점검 후 재측정] 또는 그대로 판독(−2!)을 선택하세요.';
    }
    if (step === 'reading') {
      var rd = S.reading;
      if (!rd.ok) return rd.pick ? '리듬 판독이 올바르지 않습니다 — 파형을 다시 확인하세요 (−2).' : '파형에서 리듬·이상 소견을 확인해 선택하세요 (ST분절 상승·부정맥은 즉시 보고!).';
      var rr = readRows().filter(function (r) { return !rd.rows[r[0]]; });
      if (rr.length) return rr[0][1].replace(/^[①②]\s*/, '') + ' — 직접 눌러 확인하세요.';
      var mr = REMOVE_ROWS.filter(function (r) { return !rd.remove[r[0]]; });
      if (mr.length) return '전극 제거·정리 ' + (REMOVE_ROWS.length - mr.length) + '/' + REMOVE_ROWS.length + ' — ' + mr[0][1].replace(/^[①②③④]\s*/, '');
      if (S.hygList.fin.count < 1) return '마무리 손위생 — [물과 비누로 손위생(6단계)]을 시행하세요 (누락 −2!).';
      return '모두 완료 — [간호 완료 →]를 누르세요.';
    }
    if (step === 'recordstep') return '간호기록지에 주호소(c.c)·측정 시각/적응증·25mm/s·10mm/mV·리듬/심박수/파형 품질·이상 소견 보고 여부·대상자 반응을 기록하세요.';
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
     단계별 카드 · 오버레이
     ═══════════════════════════════════════════════════════════════ */
  function lrow(act, k, on, text) {
    return '<button type="button" class="ecg-lrow' + (on ? ' on' : '') + '" data-act="' + act + '" data-k="' + k + '"><span>' + (on ? '✓ ' : '') + esc(text) + '</span></button>';
  }
  function optbtn(act, k, cls, b, small) {
    return '<button type="button" class="ecg-optbtn' + (cls || '') + '" data-act="' + act + '" data-k="' + k + '"><b>' + b + '</b><small>' + small + '</small></button>';
  }
  function rxCardHTML() {
    var p = S.patient;
    return '<div class="ecg-card ecg-rxcard" id="ecg-rxcard">' +
      '<div class="t">📋 처방 · <span class="ecg-rxtp">ECG</span></div>' +
      '<div class="rxline">' + esc(rxSummary()) + '</div>' +
      '<div class="rxsub">' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ') · ' + esc(p.room) + ' · ' + esc(p.dx) + '</div>' +
      '</div>';
  }
  function checkCardHTML() {
    var c = S.check, hygDone = S.hygList.main.count > 0;
    return rxCardHTML() +
      '<div class="ecg-card ecg-stepcard ecg-linecard" id="ecg-ckcard"><div class="t">🧼 손위생 · 대상자 확인 · 설명 &amp; 사정</div>' +
      '<div class="ecg-vitsub">① 물과 비누로 <b>손위생 6단계</b>를 시행합니다 (상단 [물과 비누] 버튼) ' + (hygDone ? '<b class="ecg-okmark">✓ 완료</b>' : '<b class="ecg-needmark">미시행 — 누락 −2!</b>') + '</div>' +
      '<div class="ecg-vitsub" style="margin-top:3px;">② 대상자 확인 — 개방형 질문으로 성함을 묻고 입원팔찌·등록번호를 처방지와 대조합니다.</div>' +
      '<div class="ecg-optrow">' +
      ASK_OPTS.map(function (o) {
        var cls = c.ask === o[0] ? (c.askOk ? ' on' : ' bad') : '';
        return optbtn('ecg-ask-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>' +
      CHECK_ROWS.map(function (r) { return lrow('ecg-check-row', r[0], c.rows[r[0]], r[1]); }).join('') +
      '<div class="ecg-tuberes"><span>대상자</span><b>' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.cc) + '</b></div>' +
      '<div class="ecg-note">폐쇄형 질문 −2! · 손위생 누락 −2! · 흉통·호흡곤란·금속 장신구·시계·휴대폰 사정을 빠뜨리지 마세요.</div></div>';
  }
  function positionCardHTML() {
    var p = S.position;
    var h = '<div class="ecg-card ecg-stepcard ecg-linecard" id="ecg-pscard"><div class="t">🛏 프라이버시 보호 · 체위 · 금속물 제거</div>' +
      '<div class="ecg-vitsub">① 체위 — 앙와위로 눕고 <b>팔·다리를 겹치지 않게</b> 편안히 이완합니다.</div>' +
      '<div class="ecg-optrow">' +
      POSTURE_OPTS.map(function (o) {
        var cls = p.posture === o[0] ? (p.postureOk ? ' on' : ' bad') : '';
        return optbtn('ecg-posture-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>';
    if (S.pregnant) {
      h += '<div class="ecg-vitsub" style="margin-top:3px;">② 임신 후기 — 하대정맥 압박을 줄이는 자세를 고르세요.</div>' +
        '<div class="ecg-optrow ecg-optrow2">' +
        PREG_OPTS.map(function (o) {
          var cls = p.pregnant === o[0] ? (p.pregnantOk ? ' on' : ' bad') : '';
          return optbtn('ecg-preg-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    if (S.refuse) {
      h += '<div class="ecg-vitsub" style="margin-top:3px;">대상자: “옷을 다 벗어야 하나요?” — 불안·거부 반응에 알맞게 응대하세요.</div>' +
        '<div class="ecg-optrow">' +
        REFUSE_OPTS.map(function (o) {
          var cls = p.ev === o[0] ? (p.evOk ? ' on' : ' bad') : '';
          return optbtn('ecg-refuse-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += '<div class="ecg-vitsub" style="margin-top:3px;">' + (S.pregnant ? '③' : '②') + ' 프라이버시 보호 &amp; 금속물·전자기기 제거 — 직접 눌러 진행하세요.</div>' +
      POS_ROWS.map(function (r) { return lrow('ecg-pos-row', r[0], p.rows[r[0]], r[1]); }).join('') +
      '<div class="ecg-note">다리 꼬기·긴장 방치 −2! · 금속 장신구·시계·휴대폰은 전극 부착 전에 제거합니다.' + (S.pregnant ? ' · 임신 후기 앙와위 방치는 −2!' : '') + '</div></div>';
    return h;
  }
  function skinCardHTML() {
    var sk = S.skin;
    var h = '<div class="ecg-card ecg-stepcard ecg-linecard" id="ecg-skcard"><div class="t">🧴 피부 준비 (세정 → 완전 건조 → 흉모 정리)</div>';
    if (S.allergy) {
      h += '<div class="ecg-tuberes bad"><span>병력</span><b>이전 검사 때 전극 부착 부위에 발진·부어오름 병력이 확인됩니다 — 알맞게 대응하세요!</b></div>' +
        '<div class="ecg-optrow">' +
        SKIN_EV_OPTS.map(function (o) {
          var cls = sk.ev === o[0] ? (sk.evOk ? ' on' : ' bad') : '';
          return optbtn('ecg-skin-ev', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
    }
    h += '<div class="ecg-vitsub">① 피부 상태 확인 → ② 알코올 솜 세정 → ③ 완전 건조 → ④ 필요 시 흉모 정리 순서로 직접 누르세요.</div>' +
      SKIN_ROWS.map(function (r) { return lrow('ecg-skin-row', r[0], sk.rows[r[0]], r[1]); }).join('') +
      '<button type="button" class="ecg-dangerbtn ecg-cardbtn" data-act="ecg-skin-wet">건조 전 젖은 피부에 그대로 전극을 붙인다</button>' +
      '<button type="button" class="ecg-dangerbtn ecg-cardbtn" data-act="ecg-skin-oil">유분·로션을 닦지 않고 그대로 전극을 붙인다</button>' +
      '<div class="ecg-note">젖은 채 전극 부착 −2! · 피부 유분/로션 방치 −2! · 땀·피지·각질은 알코올 솜으로 닦고 마른 거즈로 완전히 건조합니다.</div></div>';
    return h;
  }
  function limbCardHTML() {
    var lb = S.limb;
    var h = '<div class="ecg-card ecg-stepcard ecg-linecard" id="ecg-lbcard"><div class="t">🩹 사지 유도(RA·LA·RL·LL) 부착</div>' +
      '<div class="ecg-vitsub">환자 기준 <b>우측 = 화면 왼쪽</b> · 토르소의 점을 눌러 현재 전극을 부착하세요.</div>' +
      '<div class="ecg-padstatus ecg-four">' +
      LIMB_DEFS.map(function (d) {
        var on = lb.ok[d[0]], now = lb.active === d[0];
        return '<div class="' + (on ? 'on' : now ? 'now' : '') + '"><i style="color:' + (d[0] === 'ra' ? '#6f8fa6' : LIMB_COLOR[d[0]]) + ';">■</i> ' + d[1] + '<small>' + (on ? '부착 ✓' : now ? '지금 부착' : d[3]) + '</small></div>';
      }).join('') + '</div>' +
      '<div class="ecg-note">RA 우측 쇄골 아래(흰색) · LA 좌측 쇄골 아래(검정색) · RL 우측 하복부(초록색) · LL 좌측 하복부(빨간색)! · <b>좌우 반전·위치 오답 −2!</b></div></div>';
    return h;
  }
  function chestCardHTML(part) {
    var ch = S.chest;
    var ids = part === '13' ? ['v1', 'v2', 'v3'] : ['v4', 'v5', 'v6'];
    var h = '<div class="ecg-card ecg-stepcard ecg-linecard" id="ecg-chcard"><div class="t">🩹 흉부 유도 ' + (part === '13' ? 'V1·V2·V3' : 'V4·V5·V6') + ' 부착</div>' +
      '<div class="ecg-vitsub">' + (part === '13' ? 'V1 제4늑간 우측 흉골연 · V2 제4늑간 좌측 흉골연 · V3 V2와 V4의 중간' : 'V4 제5늑간 좌측 쇄골중선 · V5 같은 높이 좌측 전액와선 · V6 같은 높이 좌측 중액와선') + '</div>' +
      '<div class="ecg-padstatus ecg-three">' +
      CHEST_DEFS.filter(function (d) { return ids.indexOf(d[0]) >= 0; }).map(function (d) {
        var on = ch.ok[d[0]], now = ch.active === d[0];
        return '<div class="' + (on ? 'on' : now ? 'now' : '') + '"><i>●</i> ' + d[1] + '<small>' + (on ? '부착 ✓' : now ? d[2] : '대기') + '</small></div>';
      }).join('') + '</div>' +
      '<div class="ecg-note">' + (part === '13' ? '4번째 늑간은 흉골각(Crista sterni)에서 아래로 찾습니다 · 제2늑간/오위치 −2!' : 'V4·V5·V6은 같은 높이(제5늑간) · 높이 틀림/오위치 −2!') + '</div></div>';
    return h;
  }
  function connectCardHTML() {
    var cn = S.connect;
    return '<div class="ecg-card ecg-stepcard ecg-linecard" id="ecg-cncard"><div class="t">🔌 리드선 연결 · 안정 안내 · 기록 조건</div>' +
      '<div class="ecg-vitsub">① 기록 속도 — 표준 기록 조건을 고르세요.</div>' +
      '<div class="ecg-optrow ecg-optrow2">' +
      SPEED_OPTS.map(function (o) {
        var cls = cn.speed === o[0] ? (cn.speedOk ? ' on' : ' bad') : '';
        return optbtn('ecg-speed-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>' +
      '<div class="ecg-vitsub" style="margin-top:3px;">② 감도 — 표준 감도를 고르세요.</div>' +
      '<div class="ecg-optrow ecg-optrow2">' +
      GAIN_OPTS.map(function (o) {
        var cls = cn.gain === o[0] ? (cn.gainOk ? ' on' : ' bad') : '';
        return optbtn('ecg-gain-opt', o[0], cls, esc(o[1]), esc(o[2]));
      }).join('') +
      '</div>' +
      '<div class="ecg-vitsub" style="margin-top:3px;">③ 리드선 연결 · 안정 안내 · 전원·정보 입력 — 직접 눌러 진행하세요.</div>' +
      CONNECT_ROWS.map(function (r) { return lrow('ecg-connect-row', r[0], cn.rows[r[0]], r[1]); }).join('') +
      '<div class="ecg-note">기록 조건 <b>25mm/s · 10mm/mV</b>! · “움직이거나 말하지 마세요” 안내 누락 −2! · 리드선을 유도 이름·색에 맞게 연결합니다.</div></div>';
  }
  function noiseChipsHTML() {
    var m = S.measure, h = '<div class="ecg-noisechips">';
    (S.noise || []).forEach(function (k) {
      var d = NOISE_DEFS.filter(function (x) { return x[0] === k; })[0] || [k, k, ''];
      var on = !!m.noiseSeen[k];
      h += '<button type="button" class="ecg-noisechip' + (on ? ' on' : '') + '" data-act="ecg-noise-chip" data-k="' + k + '"><b>' + (on ? '✓ ' : '') + esc(d[1]) + '</b><small>' + esc(d[2]) + '</small></button>';
    });
    h += '</div>';
    return h;
  }
  function measureCardHTML() {
    var m = S.measure;
    var h = '<div class="ecg-card ecg-stepcard ecg-linecard" id="ecg-mscard"><div class="t">📈 심전도 측정 · 파형 품질 점검</div>';
    if (S.dyspnea && !m.evOk) {
      h += '<div class="ecg-tuberes bad"><span>돌발 상황</span><b>검사 중 대상자가 “숨이 차요”라며 몸을 일으키려 합니다 — 어떻게 할까요?</b></div>' +
        '<div class="ecg-optrow">' +
        DYS_OPTS.map(function (o) {
          var cls = m.ev === o[0] ? ' bad' : '';
          return optbtn('ecg-dys-opt', o[0], cls, esc(o[1]), esc(o[2]));
        }).join('') + '</div>';
      h += '<div class="ecg-note">검사보다 대상자 안전·산소화가 우선입니다! · COPD는 저유량 산소(SpO₂ 88~92% 목표).</div></div>';
      return h;
    }
    if (!m.started) {
      h += '<div class="ecg-vitsub">대상자에게 “움직이거나 말하지 마세요”라고 안내했는지 확인한 뒤 <b>[기록 시작]</b>을 누르세요 — 자동으로 10초 기록을 시작합니다.</div>' +
        '<button type="button" class="ecg-cta ecg-cardbtn" data-act="ecg-rec-start">기록 시작 — 자동 10초 기록 →</button>';
    } else if (m.recording) {
      var pct = Math.round(clamp(1 - (m.t / (m.dur || 3)), 0, 1) * 100);
      h += '<div class="ecg-anbox"><div class="ecg-anbar"><i id="ecg-rec-bar" style="width:' + pct + '%;"></i></div><b id="ecg-rec-tx">기록 중… <span id="ecg-rec-sec">' + Math.max(0, m.t).toFixed(1) + '</span>초 남음</b></div>' +
        '<div class="ecg-vitsub">기록 중에는 대상자가 움직이거나 말하지 않도록 관찰합니다.</div>';
    } else if (m.recorded) {
      if (S.artifact === 'lead_swap' && !m.clean) {
        h += '<div class="ecg-tuberes bad"><span>파형 확인</span><b>I유도 P·QRS·T가 모두 음성이고 aVR이 양성입니다 — 사지 유도 위치를 확인하세요!</b></div>' +
          '<div class="ecg-optrow">' +
          SWAP_OPTS.map(function (o) {
            var cls = m.swap === o[0] ? (o[0] === 'fix' ? ' on' : ' bad') : '';
            return optbtn('ecg-swap-opt', o[0], cls, esc(o[1]), esc(o[2]));
          }).join('') + '</div>';
      } else if ((S.noise || []).length && !m.clean && !m.rerun) {
        h += '<div class="ecg-vitsub">파형 품질 점검 — 기록에서 확인되는 잡음을 눌러 확인하세요 (' + (S.noise || []).filter(function (k) { return m.noiseSeen[k]; }).length + '/' + (S.noise || []).length + ')</div>' +
          noiseChipsHTML() +
          '<button type="button" class="ecg-cta ecg-cardbtn" data-act="ecg-measure-fix">전극·리드 점검 후 재측정 →</button>' +
          '<button type="button" class="ecg-dangerbtn ecg-cardbtn" data-act="ecg-measure-pass">잡음이 있어도 그대로 판독한다</button>';
      }
      if (m.clean) {
        h += '<div class="ecg-tuberes ok"><span>파형 양호</span><b>깨끗한 파형 확보 — 기저선 흔들림·근전도·60Hz 교류 잡음 없음 ✓ 리듬 판독 가능</b></div>';
      } else if (m.rerun && !m.recording) {
        h += '<div class="ecg-vitsub">재측정 중…</div>';
      }
    }
    h += '<div class="ecg-note">잡음 그대로 통과 −2! · 기저선 흔들림·근전도·60Hz 교류 잡음을 확인하고 전극·리드 점검 후 재측정합니다.</div></div>';
    return h;
  }
  function readingCardHTML() {
    var rd = S.reading;
    var h = '<div class="ecg-card ecg-stepcard ecg-linecard" id="ecg-rdcard"><div class="t">🫀 리듬·이상 소견 확인 · 전극 제거 · 마무리 손위생</div>' +
      '<div class="ecg-vitsub">① 파형에서 리듬·이상 소견을 판독해 선택하세요 (HR ' + (S.hr ? S.hr + '회/분' : '측정 불가') + ').</div>' +
      '<div class="ecg-rgrid">' +
      RHYTHM_OPTS.map(function (o) {
        var cls = rd.pick === o[0] ? (rd.ok ? ' on' : ' bad') : '';
        return optbtn('ecg-rhythm-opt', o[0], cls, esc(o[1]), rd.pick === o[0] ? (rd.ok ? '정답' : '오답 −2') : '선택');
      }).join('') +
      '</div>' +
      (rd.ok ? '<div class="ecg-tuberes ok"><span>판독</span><b>' + esc(RHYTHM_LABEL[S.rhythm]) + (isAbnormal() ? ' — 이상 소견! 즉시 사정·보고 필요' : ' — 특이 소견 없음') + '</b></div>' : '') +
      '<div class="ecg-vitsub" style="margin-top:3px;">' + (isAbnormal() ? '② 이상 소견 — 즉시 사정하고 담당 의료진에게 보고합니다.' : '② 정상 동리듬 — 기록 후 대상자에게 결과를 설명합니다.') + '</div>' +
      readRows().map(function (r) { return lrow('ecg-read-row', r[0], rd.rows[r[0]], r[1]); }).join('') +
      '<div class="ecg-vitsub" style="margin-top:3px;">③ 전극 제거 · 피부 닦기 · 정리</div>' +
      REMOVE_ROWS.map(function (r) { return lrow('ecg-remove-row', r[0], rd.remove[r[0]], r[1]); }).join('') +
      '<button type="button" class="ecg-cta ecg-cardbtn' + (S.hygList.fin.count > 0 ? ' done' : '') + '" data-act="ecg-hyg-fin">' + (S.hygList.fin.count > 0 ? '물과 비누로 손위생 완료 ✓' : '물과 비누로 손위생 → (6단계)') + '</button>' +
      '<div class="ecg-note">ST분절 상승·부정맥 등 이상 소견은 즉시 보고! · 전극 제거·젤/피부 닦기·마무리 손위생 누락 −2!</div></div>';
    return h;
  }
  function recordStepCardHTML() {
    return '<div class="ecg-card ecg-stepcard ecg-recstep" id="ecg-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="ecg-vitsub">주호소(c.c)·측정 시각/적응증·25mm/s·10mm/mV·리듬/심박수/파형 품질·이상 소견 보고 여부·대상자 반응을 기록하세요.</div>' +
      '<button type="button" class="ecg-cta ecg-cardbtn" data-act="ecg-open-record">간호기록지 작성 →</button></div>';
  }
  function sceneForStep() {
    var id = curStep().id;
    if (id === 'prep') return cartScene();
    if (id === 'check' || id === 'position' || id === 'skin') return skinScene();
    if (id === 'limb' || id === 'chest13' || id === 'chest46') return torsoScene(id === 'limb' ? 'limb' : 'chest');
    if (id === 'connect') return leadsScene();
    if (id === 'measure' || id === 'reading') return ecgPaperScene();
    if (id === 'recordstep') return suppliesScene();
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>';
  }
  function paintScene() {
    if (!M) return;
    M.refs.svg.innerHTML = svgDefs() + sceneForStep();
  }
  function limbSpotsHTML() {
    var lb = S.limb, h = '';
    LIMB_SPOTS.forEach(function (sp) {
      var placedLead = '';
      ['ra', 'la', 'rl', 'll'].forEach(function (l) { if (lb.placed[l] === sp[0]) placedLead = l; });
      var cls = 'ecg-hotspot' + (placedLead ? ' placed' : '');
      var stl = 'left:' + (sp[1] * 100).toFixed(1) + '%;top:' + (sp[2] * 100).toFixed(1) + '%;';
      if (placedLead) stl += 'border-color:' + (placedLead === 'ra' ? '#8aa7ba' : LIMB_COLOR[placedLead]) + ';background:#fff;';
      h += '<button type="button" class="' + cls + '" style="' + stl + '" data-act="ecg-limb-place" data-k="' + sp[0] + '" aria-label="사지 유도 위치 ' + esc(sp[3]) + '"><span>' + (placedLead ? placedLead.toUpperCase() : '') + '</span></button>';
    });
    return h;
  }
  function chestSpotsHTML() {
    var ch = S.chest, h = '';
    CHEST_SPOTS.forEach(function (sp) {
      var placedLead = '';
      ['v1', 'v2', 'v3', 'v4', 'v5', 'v6'].forEach(function (l) { if (ch.placed[l] === sp[0]) placedLead = l; });
      var cls = 'ecg-hotspot ecg-hot-chest' + (placedLead ? ' placed' : '');
      var stl = 'left:' + (sp[1] * 100).toFixed(1) + '%;top:' + (sp[2] * 100).toFixed(1) + '%;';
      if (placedLead) stl += 'border-color:#8a5a36;background:#fff3e4;';
      h += '<button type="button" class="' + cls + '" style="' + stl + '" data-act="ecg-chest-place" data-k="' + sp[0] + '" aria-label="흉부 유도 위치 ' + esc(sp[3]) + '"><span>' + (placedLead ? placedLead.toUpperCase() : '') + '</span></button>';
    });
    return h;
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
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[PREP_SLOTS.length - 1];
        h += '<div class="ecg-slot sm" style="left:' + (sl[0] * 100).toFixed(1) + '%;top:' + (sl[1] * 100).toFixed(1) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b></div>';
      });
    } else if (id === 'check') {
      h += checkCardHTML();
      var ckDone = S.check.rows.band && S.check.rows.explain && S.check.rows.assess && S.check.rows.metal;
      h += '<div class="ecg-chip ecg-bpchip" style="left:auto;right:2%;top:2%;">' + (S.hygList.main.count > 0 ? '손위생 ✓' : '손위생 필요') + ' · ' + (S.check.askOk ? '대상자 확인 ✓' : '대상자 확인') + ' · ' + (ckDone ? '설명·사정 ✓' : '설명·사정') + '</div>';
    } else if (id === 'position') {
      h += positionCardHTML();
      h += '<div class="ecg-chip ecg-bpchip" style="left:auto;right:2%;top:2%;">' + (S.position.postureOk ? '앙와위·이완 ✓' : '체위 선택') + ' · ' + (S.position.rows.privacy ? '프라이버시 ✓' : '프라이버시') + ' · ' + (S.position.rows.remove ? '금속물 제거 ✓' : '금속물 제거') + '</div>';
    } else if (id === 'skin') {
      h += skinCardHTML();
      var skd = SKIN_ROWS.filter(function (r) { return S.skin.rows[r[0]]; }).length;
      h += '<div class="ecg-chip ecg-bpchip" style="left:auto;right:2%;top:2%;">피부 준비 ' + skd + '/4' + (S.skin.wetPen ? ' · 젖은 채 부착!' : '') + (S.skin.oilPen ? ' · 유분 방치!' : '') + '</div>';
    } else if (id === 'limb') {
      h += limbCardHTML();
      h += limbSpotsHTML();
      var lbd = LIMB_DEFS.filter(function (d) { return S.limb.ok[d[0]]; }).length;
      h += '<div class="ecg-chip ecg-bpchip" style="left:auto;right:2%;top:2%;">사지 유도 ' + lbd + '/4' + (S.limb.active && lbd < 4 ? ' · 지금 ' + S.limb.active.toUpperCase() : '') + '</div>';
    } else if (id === 'chest13' || id === 'chest46') {
      h += chestCardHTML(id === 'chest13' ? '13' : '46');
      h += chestSpotsHTML();
      var chn = (id === 'chest13' ? ['v1', 'v2', 'v3'] : ['v4', 'v5', 'v6']).filter(function (k) { return S.chest.ok[k]; }).length;
      h += '<div class="ecg-chip ecg-bpchip" style="left:auto;right:2%;top:2%;">흉부 유도 ' + (id === 'chest13' ? 'V1~V3 ' : 'V4~V6 ') + chn + '/3' + (S.chest.active ? ' · 지금 ' + S.chest.active.toUpperCase() : '') + '</div>';
    } else if (id === 'connect') {
      h += connectCardHTML();
      var cnd = CONNECT_ROWS.filter(function (r) { return S.connect.rows[r[0]]; }).length;
      h += '<div class="ecg-chip ecg-bpchip" style="left:auto;right:2%;top:2%;">기록 조건 ' + (S.connect.speedOk ? '25mm/s ✓' : '속도') + '·' + (S.connect.gainOk ? '10mm/mV ✓' : '감도') + ' · 연결 ' + cnd + '/6</div>';
    } else if (id === 'measure') {
      h += measureCardHTML();
      var mst = !S.measure.started ? '기록 전' : S.measure.recording ? '기록 중…' : S.measure.clean ? '파형 양호 ✓' : (S.artifact === 'lead_swap' ? '사지 유도 확인 필요' : '파형 품질 점검 ' + (S.noise || []).filter(function (k) { return S.measure.noiseSeen[k]; }).length + '/' + (S.noise || []).length);
      h += '<div class="ecg-chip ecg-bpchip" style="left:auto;right:2%;top:2%;">' + mst + '</div>';
    } else if (id === 'reading') {
      h += readingCardHTML();
      var rdn = REMOVE_ROWS.filter(function (r) { return S.reading.remove[r[0]]; }).length;
      h += '<div class="ecg-chip ecg-bpchip" style="left:auto;right:2%;top:2%;">' + (S.reading.ok ? esc(RHYTHM_LABEL[S.rhythm]) : '리듬 판독 전') + ' · 제거 ' + rdn + '/4' + (S.hygList.fin.count ? ' · 손위생 ✓' : '') + '</div>';
    } else if (id === 'recordstep') {
      h += recordStepCardHTML();
      h += '<div class="ecg-chip ecg-bpchip" style="left:auto;right:2%;top:2%;">' + (S.reading.ok ? esc(RHYTHM_LABEL[S.rhythm]) : '') + ' · HR ' + (S.hr ? S.hr + '회/분' : '—') + ' · 25mm/s · 10mm/mV</div>';
    }
    var __scV = null; try { var __pv = M.refs.ov.querySelector('.ecg-linecard'); if (__pv) __scV = __pv.scrollTop; } catch (ePv) {}
    M.refs.ov.innerHTML = h;
    if (__scV != null) { try { var __pv2 = M.refs.ov.querySelector('.ecg-linecard'); if (__pv2) __pv2.scrollTop = __scV; } catch (ePv2) {} }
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="ecg-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function checkReady() {
    var c = S.check;
    return S.hygList.main.count > 0 && c.askOk && CHECK_ROWS.every(function (r) { return c.rows[r[0]]; });
  }
  function positionReady() {
    var p = S.position;
    if (!p.postureOk) return false;
    if (S.pregnant && !p.pregnantOk) return false;
    if (S.refuse && !p.evOk) return false;
    return POS_ROWS.every(function (r) { return p.rows[r[0]]; });
  }
  function skinReady() {
    var sk = S.skin;
    if (S.allergy && !sk.evOk) return false;
    return SKIN_ROWS.every(function (r) { return sk.rows[r[0]]; });
  }
  function limbReady() { return S.limb.ok.ra && S.limb.ok.la && S.limb.ok.rl && S.limb.ok.ll; }
  function chest13Ready() { return S.chest.ok.v1 && S.chest.ok.v2 && S.chest.ok.v3; }
  function chest46Ready() { return S.chest.ok.v4 && S.chest.ok.v5 && S.chest.ok.v6; }
  function connectReady() {
    var cn = S.connect;
    return cn.speedOk && cn.gainOk && CONNECT_ROWS.every(function (r) { return cn.rows[r[0]]; });
  }
  function measureReady() {
    var m = S.measure;
    if (!m.started || !m.recorded || !m.clean) return false;
    if (S.dyspnea && !m.evOk) return false;
    var ns = S.noise || [];
    if (ns.length && !ns.every(function (k) { return m.noiseSeen[k]; })) return false;
    if (S.artifact === 'lead_swap' && !m.clean) return false;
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
    else if (id === 'check') h = '<button type="button" class="ecg-cta' + (checkReady() ? '' : ' alt') + '" data-act="ecg-check-done">확인 완료 →</button>';
    else if (id === 'position') h = '<button type="button" class="ecg-cta' + (positionReady() ? '' : ' alt') + '" data-act="ecg-pos-done">확인 완료 →</button>';
    else if (id === 'skin') h = '<button type="button" class="ecg-cta' + (skinReady() ? '' : ' alt') + '" data-act="ecg-skin-done">확인 완료 →</button>';
    else if (id === 'limb') h = '<button type="button" class="ecg-cta' + (limbReady() ? '' : ' alt') + '" data-act="ecg-limb-done">확인 완료 →</button>';
    else if (id === 'chest13' || id === 'chest46') h = '<button type="button" class="ecg-cta' + ((id === 'chest13' ? chest13Ready() : chest46Ready()) ? '' : ' alt') + '" data-act="ecg-chest-done">확인 완료 →</button>';
    else if (id === 'connect') h = '<button type="button" class="ecg-cta' + (connectReady() ? '' : ' alt') + '" data-act="ecg-connect-done">확인 완료 →</button>';
    else if (id === 'measure') h = '<button type="button" class="ecg-cta' + (measureReady() ? '' : ' alt') + '" data-act="ecg-measure-done">확인 완료 →</button>';
    else if (id === 'reading') h = '<button type="button" class="ecg-cta' + (readingReady() ? '' : ' alt') + '" data-act="ecg-reading-done">간호 완료 →</button>';
    else if (id === 'recordstep') h = '<button type="button" class="ecg-cta" data-act="ecg-open-record">간호기록지 작성 →</button>';
    M.refs.cta.innerHTML = h;
  }
  function finishRecording() {
    var m = S && S.measure;
    if (!m || !m.recording) return;
    m.recording = false; m.t = 0;
    if (m.rerun) {
      m.rerunDone = true; m.clean = true; m.recorded = true; m.started = true;
      fx('ok'); toast('재측정 완료 — 깨끗한 파형 확보 ✓', 'ok');
    } else {
      m.recorded = true; m.started = true;
      if (!S.times.measured) S.times.measured = hhmmNow();
      if ((S.noise || []).length === 0 && S.artifact !== 'lead_swap') {
        m.clean = true; fx('ok'); toast('기록 완료 — 깨끗한 파형(잡음 없음) ✓', 'ok');
      } else {
        fx('tap'); toast('기록 완료 — 파형 품질을 점검하세요', 'info');
      }
    }
    paintOverlay(); paintScene(); paintCta(); instRefresh();
  }
  function updateLive() {
    if (!M || !S || S.done) return;
    var now = performance.now();
    var id = curStep().id;
    if (id === 'measure' && S.measure.recording) {
      var m = S.measure, el = Math.max(0, (now - m.startAt) / 1000);
      m.t = Math.max(0, (m.dur || 3) - el);
      var secEl = document.getElementById('ecg-rec-sec'); if (secEl) secEl.textContent = m.t.toFixed(1);
      var bar = document.getElementById('ecg-rec-bar'); if (bar) bar.style.width = Math.round(clamp(1 - m.t / (m.dur || 3), 0, 1) * 100) + '%';
      if (now - (m._lastScenePaint || 0) > 140) { m._lastScenePaint = now; paintScene(); }
      if (m.t <= 0) finishRecording();
      return;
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

  function enterStep(i) {
    i = clamp(Number(i) || 0, 0, 10);
    S.stepIdx = i; S.phase = i === 0 ? 'prep' : 'run'; S.armed = null; S.drag = null; S.emrOpen = false; S.complete = null;
    var id = STEPS[i].id;
    if (id === 'check') S.check = newCheck();
    if (id === 'position') S.position = newPosition();
    if (id === 'skin') S.skin = newSkin();
    if (id === 'limb') S.limb = newLimb();
    if (id === 'chest13') { if (!S.chest) S.chest = newChest(); S.chest.active = S.chest.ok.v1 ? (S.chest.ok.v2 ? (S.chest.ok.v3 ? '' : 'v3') : 'v2') : 'v1'; }
    if (id === 'chest46') { if (!S.chest) S.chest = newChest(); S.chest.active = S.chest.ok.v4 ? (S.chest.ok.v5 ? (S.chest.ok.v6 ? '' : 'v6') : 'v5') : 'v4'; }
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
  function ghostShow(kind, x, y) {
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'ecg-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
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
    if (t.closest && t.closest('.ecg-tray-item')) return;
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
        else { if (S.prep.sel.length >= S.items.filter(function (it) { return it.ok; }).length) { toast('카트 선반이 가득 찼어요', 'info'); return; } S.prep.selMap[idx] = true; S.prep.sel.push(idx); fx('pick'); }
        paintTray(); paintOverlay(); paintCta(); return;
      }
    }
  }

  function beginRerun() {
    var m = S.measure;
    m.rerun = true; m.rerunDone = false; m.clean = false; m.recording = true; m.startAt = performance.now(); m.dur = 1.4; m.t = m.dur; m._lastScenePaint = 0;
    paintOverlay(); paintScene(); paintCta(); instRefresh();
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

    /* ── 1/11 물품 준비 ── */
    if (act === 'ecg-prep-done') {
      if (id !== 'prep') return;
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var missP = S.items.filter(function (it) { return it.ok && !S.prep.selMap[it.i]; });
      if (S.prep.sel.length < okN) { addErr('prep-miss', '물품 준비 누락 — ' + missP[0].name + ' 등 ' + missP.length + '개가 빠졌어요 (−2)', 'prep-miss', 2); return; }
      completeStep('물품 준비 완료'); return;
    }
    /* ── 2/11 손위생·대상자 확인·설명·사정 ── */
    if (act === 'ecg-ask-opt') {
      if (id !== 'check') return;
      var ak = el.getAttribute('data-k'); S.check.ask = ak;
      if (ak === 'open') { S.check.askOk = true; fx('tap'); toast('개방형 질문 ✓ — “성함이 어떻게 되세요?”', 'ok'); }
      else { S.check.askOk = false; addErr('ask-closed', '폐쇄형 질문 — “OOO 님이세요?”라고 물으면 동명이인·대상자 오인을 막을 수 없습니다. 개방형 질문으로 성함을 확인합니다 (−2)', 'ask-closed', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ecg-check-row') {
      if (id !== 'check') return;
      var ck0 = el.getAttribute('data-k'); S.check.rows[ck0] = !S.check.rows[ck0]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ecg-check-done') {
      if (id !== 'check') return;
      if (S.hygList.main.count < 1) { addErr('check-hyg', '손위생 누락 — 대상자 확인 전 물과 비누로 손위생(6단계)을 시행해야 합니다 (−2)', 'check-hyg', 2); return; }
      if (!S.check.askOk) { addErr('check-ask', '대상자 확인(개방형 질문) 누락 — “성함이 어떻게 되세요?”라고 개방형으로 물어 입원팔찌·등록번호를 대조해야 합니다 (−2)', 'check-ask', 2); return; }
      var missC = CHECK_ROWS.filter(function (r) { return !S.check.rows[r[0]]; });
      if (missC.length) { addErr('check-rows', '대상자 확인·설명·사정 누락 — ' + missC[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'check-rows-' + missC[0][0], 2); return; }
      completeStep('손위생·대상자 확인·설명·사정 완료'); return;
    }
    /* ── 3/11 프라이버시 보호·체위·금속물 제거 ── */
    if (act === 'ecg-posture-opt') {
      if (id !== 'position') return;
      var pk = el.getAttribute('data-k'); S.position.posture = pk;
      if (pk === 'supine') { S.position.postureOk = true; fx('tap'); toast('앙와위·팔·다리 이완 ✓', 'ok'); }
      else if (pk === 'crossed') { S.position.postureOk = false; addErr('pos-crossed', '다리 꼬기·긴장 자세 — 근육이 긴장하면 근전도 잡음이 생기고 파형이 흔들립니다. 앙와위로 팔·다리를 겹치지 않게 이완합니다 (−2)', 'pos-crossed', 2); }
      else { S.position.postureOk = false; addErr('pos-sitting', '상체를 세운 자세 — 12유도 심전도는 앙와위에서 시행합니다. 앙와위로 눕고 팔·다리를 겹치지 않게 이완합니다 (−2)', 'pos-sitting', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ecg-preg-opt') {
      if (id !== 'position') return;
      var qk = el.getAttribute('data-k'); S.position.pregnant = qk;
      if (qk === 'left_tilt') { S.position.pregnantOk = true; fx('tap'); toast('좌측 측위 ✓ — 하대정맥 압박 감소', 'ok'); }
      else { S.position.pregnantOk = false; addErr('pos-pregnant', '임신 후기 앙와위 — 하대정맥 압박으로 저혈압·태아 저산소가 생길 수 있습니다. 왼쪽 엉덩이 아래 베개로 좌측 측위를 유지합니다 (−2)', 'pos-pregnant', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ecg-refuse-opt') {
      if (id !== 'position') return;
      var rk = el.getAttribute('data-k'); S.position.ev = rk;
      if (rk === 'sheet') { S.position.evOk = true; fx('tap'); toast('시트로 가리고 필요한 부위만 노출 ✓ — 설명 후 동의 확인', 'ok'); }
      else if (rk === 'strip') { S.position.evOk = false; addErr('refuse-strip', '옷을 다 벗으라고 강요 — 불필요한 노출은 수치심·거부로 이어집니다. 시트로 가리고 필요한 부위만 노출해 설명합니다 (−2)', 'refuse-strip', 2); }
      else if (rk === 'cancel') { S.position.evOk = false; addErr('refuse-cancel', '검사 취소 — 대안을 먼저 설명하고 프라이버시를 보장해야 합니다 (−2)', 'refuse-cancel', 2); }
      else { S.position.evOk = false; addErr('refuse-over', '옷 위에 전극 부착 — 파형이 제대로 기록되지 않습니다. 필요한 부위만 노출해 피부에 부착합니다 (−2)', 'refuse-over', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ecg-pos-row') {
      if (id !== 'position') return;
      var prk = el.getAttribute('data-k'); S.position.rows[prk] = !S.position.rows[prk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ecg-pos-done') {
      if (id !== 'position') return;
      if (!S.position.postureOk) { addErr('pos-posture-miss', '체위 선택 누락·오류 — 앙와위로 팔·다리를 겹치지 않게 이완합니다 (−2)', 'pos-posture-miss', 2); return; }
      if (S.pregnant && !S.position.pregnantOk) { addErr('pos-preg-miss', '임신 후기 체위 누락·오류 — 좌측 측위로 하대정맥 압박을 줄여야 합니다 (−2)', 'pos-preg-miss', 2); return; }
      if (S.refuse && !S.position.evOk) { addErr('pos-refuse-miss', '불안·거부 반응 대응 누락 — 시트로 가리고 필요한 부위만 노출해 설명해야 합니다 (−2)', 'pos-refuse-miss', 2); return; }
      var missP2 = POS_ROWS.filter(function (r) { return !S.position.rows[r[0]]; });
      if (missP2.length) { addErr('pos-rows', '프라이버시·금속물 제거 누락 — ' + missP2[0][1].replace(/^[①②]\s*/, '') + ' (−2)', 'pos-rows-' + missP2[0][0], 2); return; }
      completeStep('프라이버시 보호·체위·금속물 제거 완료' + (S.pregnant ? ' · 좌측 측위 ✓' : '')); return;
    }
    /* ── 4/11 피부 준비 ── */
    if (act === 'ecg-skin-ev') {
      if (id !== 'skin') return;
      var ek = el.getAttribute('data-k'); S.skin.ev = ek;
      if (ek === 'alt') { S.skin.evOk = true; fx('tap'); toast('알레르기 병력 확인·담당 보고·저자극(대체) 전극 ✓', 'ok'); }
      else if (ek === 'same') { S.skin.evOk = false; addErr('skin-allergy-same', '알레르기 병력 부위에 그대로 전극 부착 — 접착제 알레르기 반응이 재발합니다. 저자극·대체 전극을 사용하고 담당에게 알립니다 (−2)', 'skin-allergy-same', 2); }
      else if (ek === 'rub') { S.skin.evOk = false; addErr('skin-allergy-rub', '알코올로 세게 문지름 — 피부 자극·손상으로 알레르기 부위가 악화됩니다. 피부가 손상되지 않은 부위에 저자극 전극을 사용합니다 (−2)', 'skin-allergy-rub', 2); }
      else { S.skin.evOk = false; addErr('skin-allergy-ignore', '알레르기 병력 무시 — 접착제 알레르기 시 자극·수포가 생길 수 있어 병력 확인·보고와 대체 전극이 필요합니다 (−2)', 'skin-allergy-ignore', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ecg-skin-row') {
      if (id !== 'skin') return;
      var skk = el.getAttribute('data-k');
      if (!S.skin.rows[skk]) {
        if (skk === 'alcohol' && !S.skin.rows.inspect) { toast('먼저 부착 부위의 피부 상태를 확인하세요', 'info'); return; }
        if (skk === 'dry' && !S.skin.rows.alcohol) { toast('먼저 알코올 솜으로 땀·피지를 세정하세요', 'info'); return; }
      }
      S.skin.rows[skk] = !S.skin.rows[skk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ecg-skin-wet') {
      if (id !== 'skin') return;
      S.skin.wetPen = true;
      addErr('skin-wet', '젖은 채 전극 부착 — 피부가 젖어 있으면 전극이 들떠 기저선 동요·근전도 잡음이 생깁니다. 알코올 솜으로 닦고 마른 거즈로 완전히 건조한 뒤 부착합니다 (−2)', 'skin-wet', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ecg-skin-oil') {
      if (id !== 'skin') return;
      S.skin.oilPen = true;
      addErr('skin-oil', '피부 유분/로션 방치 — 피지·로션은 전극 접착을 방해하고 전기적 잡음을 만듭니다. 알코올 솜으로 닦아내고 완전히 건조한 뒤 부착합니다 (−2)', 'skin-oil', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ecg-skin-done') {
      if (id !== 'skin') return;
      if (S.allergy && !S.skin.evOk) { addErr('skin-allergy-miss', '전극 접착제 알레르기 병력 대응 누락 — 담당에게 알리고 저자극·대체 전극을 사용해야 합니다 (−2)', 'skin-allergy-miss', 2); return; }
      var missS = SKIN_ROWS.filter(function (r) { return !S.skin.rows[r[0]]; });
      if (missS.length) { addErr('skin-rows', '피부 준비 누락 — ' + missS[0][1].replace(/^[①②③④]\s*/, '') + ' (−2)', 'skin-rows-' + missS[0][0], 2); return; }
      completeStep('피부 준비 완료 — 세정·완전 건조·흉모 정리'); return;
    }
    /* ── 5/11 사지 유도(RA·LA·RL·LL) 부착 ── */
    if (act === 'ecg-limb-place') {
      if (id !== 'limb') return;
      var lb = S.limb, lk = el.getAttribute('data-k');
      var cur = lb.active; if (!cur) return;
      var ldef = LIMB_DEFS.filter(function (d) { return d[0] === cur; })[0];
      if (lk === cur) {
        lb.placed[cur] = lk; lb.ok[cur] = true; fx('ok');
        var nextLead = '';
        for (var q = 0; q < LIMB_DEFS.length; q++) { if (!lb.ok[LIMB_DEFS[q][0]]) { nextLead = LIMB_DEFS[q][0]; break; } }
        lb.active = nextLead;
        toast(ldef[1] + ' 부착 ✓ — ' + ldef[2] + '(' + ldef[3] + ')', 'ok');
      } else {
        var lmsg;
        if ((cur === 'ra' && lk === 'la') || (cur === 'la' && lk === 'ra')) lmsg = 'RA·LA 좌우 반전 — 좌우를 바꾸면 심전도 축이 뒤집혀 허혈·축 이동을 잘못 판독합니다. RA는 우측 쇄골 아래(흰색), LA는 좌측 쇄골 아래(검정색)입니다 (−2)';
        else if ((cur === 'rl' && lk === 'll') || (cur === 'll' && lk === 'rl')) lmsg = 'RL·LL 좌우 반전 — RL은 우측 하복부(초록색), LL은 좌측 하복부(빨간색)입니다 (−2)';
        else lmsg = ldef[1] + ' 위치 오류 — ' + ldef[2] + '(' + ldef[3] + ')에 부착해야 합니다 (−2)';
        addErr('limb-wrong', lmsg, 'limb-wrong-' + cur, 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ecg-limb-done') {
      if (id !== 'limb') return;
      if (!limbReady()) { addErr('limb-miss', '사지 유도 부착 누락 — RA·LA·RL·LL 4개를 모두 정확히 부착해야 합니다 (−2)', 'limb-miss', 2); return; }
      completeStep('사지 유도(RA·LA·RL·LL) 부착 완료'); return;
    }
    /* ── 6·7/11 흉부 유도 V1~V6 부착 ── */
    if (act === 'ecg-chest-place') {
      if (id !== 'chest13' && id !== 'chest46') return;
      var ch = S.chest, ck = el.getAttribute('data-k');
      var ccur = ch.active; if (!ccur) return;
      var cdef = CHEST_DEFS.filter(function (d) { return d[0] === ccur; })[0];
      if (ck === ccur) {
        ch.placed[ccur] = ck; ch.ok[ccur] = true; fx('ok');
        var order = ['v1', 'v2', 'v3', 'v4', 'v5', 'v6'], nxt = '';
        for (var w = 0; w < order.length; w++) { if (!ch.ok[order[w]]) { nxt = order[w]; break; } }
        ch.active = nxt;
        toast(cdef[1] + ' 부착 ✓ — ' + cdef[2], 'ok');
      } else {
        var spot = CHEST_SPOTS.filter(function (x) { return x[0] === ck; })[0];
        var spotName = spot ? spot[3] : ck;
        var cmsg;
        if (['i2r', 'i2l', 'i3l'].indexOf(ck) >= 0) cmsg = cdef[1] + ' 위치 오류(' + spotName + ') — 늑간을 잘못 세면 V1·V2가 위로 올라갑니다. 4번째 늑간은 흉골각(Crista sterni)에서 아래로 찾습니다: ' + cdef[2] + '에 부착해야 합니다 (−2)';
        else cmsg = cdef[1] + ' 위치 오류(' + spotName + ') — ' + cdef[2] + '에 부착해야 합니다 (−2)';
        addErr('chest-wrong', cmsg, 'chest-wrong-' + ccur, 2);
      }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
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
    if (act === 'ecg-speed-opt') {
      if (id !== 'connect') return;
      var spk = el.getAttribute('data-k'); S.connect.speed = spk;
      if (spk === '25') { S.connect.speedOk = true; fx('tap'); toast('기록 속도 25mm/s ✓ — 표준 기록 속도', 'ok'); }
      else { S.connect.speedOk = false; addErr('speed-wrong', '기록 속도 오류 — 표준은 25mm/s입니다. 50mm/s로 기록하면 파형이 2배로 늘어나 판독 기준이 달라집니다 (−2)', 'speed-wrong', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ecg-gain-opt') {
      if (id !== 'connect') return;
      var gk = el.getAttribute('data-k'); S.connect.gain = gk;
      if (gk === '10') { S.connect.gainOk = true; fx('tap'); toast('감도 10mm/mV ✓ — 표준 감도', 'ok'); }
      else { S.connect.gainOk = false; addErr('gain-wrong', '감도 오류 — 표준은 10mm/mV입니다. 5mm/mV는 파형이 작아지고 20mm/mV는 파형이 겹칩니다 (−2)', 'gain-wrong', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ecg-connect-row') {
      if (id !== 'connect') return;
      var cnk = el.getAttribute('data-k'); S.connect.rows[cnk] = !S.connect.rows[cnk]; fx('tap');
      if (cnk === 'still1' && S.connect.rows.still1) toast('“움직이거나 말하지 마세요” 안내 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ecg-connect-done') {
      if (id !== 'connect') return;
      if (!S.connect.speedOk) { addErr('connect-speed-miss', '기록 속도(25mm/s) 선택 누락·오류 — 표준 25mm/s로 기록합니다 (−2)', 'connect-speed-miss', 2); return; }
      if (!S.connect.gainOk) { addErr('connect-gain-miss', '감도(10mm/mV) 선택 누락·오류 — 표준 10mm/mV로 기록합니다 (−2)', 'connect-gain-miss', 2); return; }
      var missN = CONNECT_ROWS.filter(function (r) { return !S.connect.rows[r[0]]; });
      if (missN.length) { addErr('connect-rows', '리드선 연결·안정 안내 누락 — ' + missN[0][1].replace(/^[①②③④⑤⑥]\s*/, '') + ' (−2)', 'connect-rows-' + missN[0][0], 2); return; }
      completeStep('리드선 연결·안정 안내·기록 조건(25mm/s·10mm/mV) 완료'); return;
    }
    /* ── 9/11 심전도 측정·파형 품질 점검 ── */
    if (act === 'ecg-dys-opt') {
      if (id !== 'measure') return;
      var dk = el.getAttribute('data-k'); S.measure.ev = dk;
      if (dk === 'stop_fowler') { S.measure.evOk = true; fx('tap'); toast('검사 중단·반좌위 안정·산소화 확인 ✓', 'ok'); }
      else if (dk === 'force') { S.measure.evOk = false; addErr('dys-force', '호흡곤란 대상자를 억지로 눕혀 검사 계속 — 호흡곤란을 악화시킵니다. 검사를 잠시 멈추고 반좌위로 안정시킨 뒤 산소화·호흡 상태를 확인합니다 (−2)', 'dys-wrong', 2); }
      else if (dk === 'o2') { S.measure.evOk = false; addErr('dys-o2', '고유량 산소 — COPD 대상자는 저유량 산소로 SpO₂ 88~92%를 목표로 합니다. 먼저 반좌위 안정·상태 확인 후 처방에 따라 산소를 적용합니다 (−2)', 'dys-wrong', 2); }
      else { S.measure.evOk = false; addErr('dys-press', '전극을 더 세게 누름 — 피부 손상·불편만 키웁니다. 검사를 멈추고 대상자 상태를 먼저 확인합니다 (−2)', 'dys-wrong', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ecg-rec-start') {
      if (id !== 'measure') return;
      if (S.dyspnea && !S.measure.evOk) { toast('먼저 대상자 상태에 알맞게 대응하세요', 'info'); return; }
      var m0 = S.measure;
      if (m0.recording) return;
      m0.started = true; m0.recording = true; m0.startAt = performance.now(); m0.dur = 3.0; m0.t = 3.0; m0.recorded = false; m0.clean = false; m0.rerun = false; m0.rerunDone = false; m0._lastScenePaint = 0;
      fx('tap'); toast('자동 기록 시작 — 10초간 움직이거나 말하지 않도록 관찰하세요', 'info');
      paintOverlay(); paintScene(); paintCta(); instRefresh(); return;
    }
    if (act === 'ecg-noise-chip') {
      if (id !== 'measure') return;
      var nk = el.getAttribute('data-k');
      if (!S.measure.noiseSeen[nk]) {
        S.measure.noiseSeen[nk] = true; fx('tap');
        var nd = NOISE_DEFS.filter(function (x) { return x[0] === nk; })[0];
        if (nd) toast(nd[1] + ' 확인 ✓ — ' + nd[2], 'info');
      }
      paintOverlay(); instRefresh(); return;
    }
    if (act === 'ecg-measure-fix') {
      if (id !== 'measure') return;
      var m1 = S.measure;
      if (!m1.recorded || m1.clean || m1.recording) return;
      if ((S.noise || []).length && !(S.noise || []).every(function (k) { return m1.noiseSeen[k]; })) { toast('먼저 나타난 잡음 종류를 모두 확인하세요', 'info'); return; }
      fx('tap'); toast('전극·리드를 점검하고 재측정합니다…', 'info');
      beginRerun(); return;
    }
    if (act === 'ecg-swap-opt') {
      if (id !== 'measure') return;
      var sk2 = el.getAttribute('data-k'); S.measure.swap = sk2;
      if (sk2 === 'fix') { fx('tap'); toast('RA·LA 좌우 교체 확인 — 정확한 위치로 다시 부착·재기록 ✓', 'ok'); beginRerun(); return; }
      var smap = {
        read: '그대로 판독 의뢰 — 사지 유도 좌우 교체(RA·LA)는 축·허혈 오독을 일으킵니다. 좌우를 확인해 다시 부착·재기록해야 합니다 (−2)',
        avr: 'aVR 양성은 비정상(전극 교체·우심실) 소견 — I유도 음성·aVR 양성은 RA·LA 좌우 바뀜을 시사합니다. 전극 위치를 확인해 재부착·재기록합니다 (−2)',
        blame: '환자 탓 — 전극 위치 확인이 먼저입니다. RA·LA 좌우가 바뀌지 않았는지 확인해 다시 부착·재기록합니다 (−2)'
      };
      addErr('swap-wrong', smap[sk2] || smap.read, 'swap-wrong', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ecg-measure-pass') {
      if (id !== 'measure') return;
      S.measure.passPen = true;
      addErr('measure-pass', '잡음 그대로 통과 — 기저선 흔들림·근전도·60Hz 교류 잡음이 있는 파형을 그대로 판독하면 부정맥·허혈을 오독합니다. 전극·리드를 점검하고 재측정해야 합니다 (−2)', 'measure-pass', 2);
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ecg-measure-done') {
      if (id !== 'measure') return;
      var m2 = S.measure;
      if (S.dyspnea && !m2.evOk) { addErr('measure-dys-miss', '검사 중 호흡곤란 대응 누락 — 검사를 멈추고 반좌위로 안정시킨 뒤 산소화·호흡 상태를 확인해야 합니다 (−2)', 'measure-dys-miss', 2); return; }
      if (!m2.started) { addErr('measure-miss', '심전도 측정 누락 — [기록 시작]을 눌러 10초 기록을 시행해야 합니다 (−2)', 'measure-miss', 2); return; }
      if (m2.recording) { toast('기록이 끝날 때까지 기다려 주세요', 'info'); return; }
      if (!m2.clean) {
        if (S.artifact === 'lead_swap') { addErr('measure-swap-miss', '사지 유도 좌우 바뀜 확인·재기록 누락 — RA·LA 위치를 확인해 다시 부착·재기록해야 합니다 (−2)', 'measure-swap-miss', 2); return; }
        if ((S.noise || []).length) { addErr('measure-noise-miss', '잡음 파형 재측정 누락 — 잡음을 확인하고 전극·리드 점검 후 재측정해야 합니다 (−2)', 'measure-noise-miss', 2); return; }
      }
      if (!measureReady()) { addErr('measure-noise-chip-miss', '파형 품질 점검 누락 — 나타난 잡음 종류를 확인해야 합니다 (−2)', 'measure-noise-chip-miss', 2); return; }
      completeStep('심전도 측정·파형 품질 점검 완료 — 깨끗한 파형 확보'); return;
    }
    /* ── 10/11 리듬·이상 소견 확인·보고·전극 제거·손위생 ── */
    if (act === 'ecg-rhythm-opt') {
      if (id !== 'reading') return;
      var rk2 = el.getAttribute('data-k'); S.reading.pick = rk2;
      if (rk2 === S.rhythm) { S.reading.ok = true; fx('tap'); toast(RHYTHM_LABEL[S.rhythm] + ' ✓ — 파형 판독 정확', 'ok'); }
      else { S.reading.ok = false; addErr('rhythm-wrong', '리듬 판독 오류 — 파형을 다시 확인하세요. 이상 소견(ST분절 상승·부정맥 등)은 즉시 보고가 필요합니다 (−2)', 'rhythm-wrong', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ecg-read-row') {
      if (id !== 'reading') return;
      var rrk = el.getAttribute('data-k'); S.reading.rows[rrk] = !S.reading.rows[rrk]; fx('tap');
      if (rrk === 'report' && S.reading.rows.report && isAbnormal() && !S.times.reported) S.times.reported = hhmmNow();
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'ecg-remove-row') {
      if (id !== 'reading') return;
      var mrk = el.getAttribute('data-k'); S.reading.remove[mrk] = !S.reading.remove[mrk]; fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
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
      check: { ask: c.ask, askOk: !!c.askOk, rows: Object.assign({}, c.rows), ready: checkReady() },
      position: { posture: ps.posture, postureOk: !!ps.postureOk, pregnant: ps.pregnant, pregnantOk: !!ps.pregnantOk, rows: Object.assign({}, ps.rows), ev: ps.ev, evOk: !!ps.evOk, ready: positionReady() },
      skin: { rows: Object.assign({}, sk.rows), wetPen: !!sk.wetPen, oilPen: !!sk.oilPen, ev: sk.ev, evOk: !!sk.evOk, ready: skinReady() },
      limb: { active: lb.active, placed: Object.assign({}, lb.placed), ok: Object.assign({}, lb.ok), ready: limbReady() },
      chest: { active: ch.active, placed: Object.assign({}, ch.placed), ok: Object.assign({}, ch.ok), ready13: chest13Ready(), ready46: chest46Ready() },
      connect: { rows: Object.assign({}, cn.rows), speed: cn.speed, speedOk: !!cn.speedOk, gain: cn.gain, gainOk: !!cn.gainOk, ready: connectReady() },
      measure: { started: !!m.started, recording: !!m.recording, recorded: !!m.recorded, clean: !!m.clean, rerun: !!m.rerun, rerunDone: !!m.rerunDone, t: Math.round((m.t || 0) * 100) / 100, dur: m.dur, noiseSeen: Object.assign({}, m.noiseSeen), passPen: !!m.passPen, ev: m.ev, evOk: !!m.evOk, swap: m.swap, ready: measureReady() },
      reading: { pick: rd.pick, ok: !!rd.ok, rows: Object.assign({}, rd.rows), remove: Object.assign({}, rd.remove), reported: S.times.reported, ready: readingReady() },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      html: S.record.open ? 'record' : S._hygKey ? 'hyg' : S.done ? 'result' : null
    };
  }
  function allNoiseSeen() {
    var m = S.measure;
    return ['wander', 'emg', 'hz60'].every(function (k) { return m.noiseSeen[k]; });
  }
  function prefillThrough(n) {
    if (n >= 1) {
      S.check = { ask: 'open', askOk: true, rows: { band: true, explain: true, assess: true, metal: true } };
      S.hygList.main.count = Math.max(1, S.hygList.main.count);
    }
    if (n >= 2) {
      S.position = { posture: 'supine', postureOk: true, pregnant: S.pregnant ? 'left_tilt' : '', pregnantOk: !!S.pregnant, rows: { privacy: true, remove: true }, ev: S.refuse ? 'sheet' : '', evOk: !!S.refuse };
    }
    if (n >= 3) {
      S.skin = { rows: { inspect: true, alcohol: true, dry: true, hair: true }, wetPen: false, oilPen: false, ev: S.allergy ? 'alt' : '', evOk: !!S.allergy };
    }
    if (n >= 4) {
      S.limb = newLimb();
      ['ra', 'la', 'rl', 'll'].forEach(function (k) { S.limb.ok[k] = true; S.limb.placed[k] = k; });
      S.limb.active = '';
    }
    if (n >= 5) {
      if (!S.chest) S.chest = newChest();
      ['v1', 'v2', 'v3'].forEach(function (k) { S.chest.ok[k] = true; S.chest.placed[k] = k; });
      S.chest.active = 'v4';
    }
    if (n >= 6) {
      if (!S.chest) S.chest = newChest();
      ['v1', 'v2', 'v3', 'v4', 'v5', 'v6'].forEach(function (k) { S.chest.ok[k] = true; S.chest.placed[k] = k; });
      S.chest.active = '';
    }
    if (n >= 7) {
      S.connect = { rows: { power: true, info: true, limbwire: true, chestwire: true, still1: true, still2: true }, speed: '25', speedOk: true, gain: '10', gainOk: true };
    }
    if (n >= 8) {
      S.measure = { started: true, recording: false, startAt: 0, t: 0, dur: 3.0, recorded: true, clean: true, rerun: ((S.noise || []).length > 0 || !!S.artifact), rerunDone: true, noiseSeen: { wander: true, emg: true, hz60: true }, passPen: false, ev: S.dyspnea ? 'stop_fowler' : '', evOk: !!S.dyspnea, swap: S.artifact ? 'fix' : '' };
      if (!S.times.measured) S.times.measured = hhmmNow();
    }
    if (n >= 9) {
      var ab = isAbnormal();
      S.reading = { pick: S.rhythm, ok: true, rows: ab ? { assess: true, report: true, normal: false } : { assess: false, report: false, normal: true }, remove: { remove: true, wipe: true, clothe: true, tidy: true }, reported: ab ? hhmmNow() : '' };
      if (ab && !S.times.reported) S.times.reported = hhmmNow();
      S.hygList.fin.count = Math.max(1, S.hygList.fin.count);
    }
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygKey = null; S.emrOpen = false; S.armed = null; S.drag = null; S.complete = null;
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
    enterStep(i);
    prefillThrough(i);
    paintAll();
  }
  function prefillAll() {
    S.hygList.main.count = Math.max(1, S.hygList.main.count); S.hygList.fin.count = Math.max(1, S.hygList.fin.count);
    prefillThrough(9);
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
