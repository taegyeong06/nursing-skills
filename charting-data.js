/* Rnloom v1.2.0 — 간호기록지(차팅) 실전 연습 데이터
   · 차팅 작성 연습(write): 병동 임상 케이스 15개 + 자유 차팅 + 모범 DAR/서술형 + 채점 기준
   · 차팅 읽기·해석 연습(read): 리얼한 간호기록 18세트(랜덤 환자·바이탈·약어) + 해석 문제 + 약어 풀이표 + 임상 해설
   · 병원 실무 약어(ABBREV) 퀵 삽입·풀이표 공용 */
(function () {
  'use strict';
  var ABBREV = [
    { ab: 'c/o', mean: 'complains of (~을 호소함)', tip: '주관적 증상·불편 호소를 기록' },
    { ab: 'V/S', mean: 'vital signs (활력징후)', tip: 'BT·HR·RR·BP·SpO2 묶음' },
    { ab: 'BT', mean: 'body temperature (체온)', tip: '예: BT 38.6℃' },
    { ab: 'HR', mean: 'heart rate (심박수·맥박)', tip: '예: HR 104회/분' },
    { ab: 'RR', mean: 'respiratory rate (호흡수)', tip: '예: RR 22회/분' },
    { ab: 'BP', mean: 'blood pressure (혈압)', tip: '예: BP 96/58 mmHg' },
    { ab: 'SpO2', mean: 'peripheral oxygen saturation (말초산소포화도)', tip: '예: SpO2 94%' },
    { ab: 'notified to Dr.', mean: '담당 의사에게 보고함', tip: '보고 시간·지시 내용을 함께 적음' },
    { ab: 'c/w', mean: 'consistent with (~와 일치함·부합함)', tip: '증상·검사 소견 연결' },
    { ab: 'f/u', mean: 'follow up (재사정·추적 관찰)', tip: '중재 후 재측정 예정 표시' },
    { ab: 'apply', mean: '적용하다 (바르다·붙이다·대다)', tip: '예: ice bag apply' },
    { ab: 'prn', mean: 'pro re nata (필요 시)', tip: '필요 시 투여·시행' },
    { ab: 'NPO', mean: 'nil per os (금식)', tip: '경구 섭취 금지' },
    { ab: 'POD #', mean: 'post-operative day (수술 후 경과 일수)', tip: '예: POD #2' },
    { ab: 's/p', mean: 'status post (~ 후 상태)', tip: '예: s/p appendectomy' },
    { ab: 'r/o', mean: 'rule out (~을 배제·의심)', tip: '예: r/o pneumonia' },
    { ab: 'IVS', mean: 'intravenous solution (정맥 수액)', tip: '예: IVS 0.9% NS 100mL/hr' },
    { ab: 'I/O', mean: 'intake & output (입출량)', tip: '섭취량·배설량 기록' },
    { ab: 'Foley', mean: 'Foley catheter (유치도뇨관)', tip: '예: Foley catheter 삽입' },
    { ab: 'BR', mean: 'bed rest (침상 안정)', tip: '예: BR 유지' },
    { ab: 'O2', mean: 'oxygen (산소)', tip: '예: O2 2L/min NC apply' },
    { ab: 'q', mean: 'every (~마다)', tip: '예: q4h, q1h' },
    { ab: 'ac', mean: 'before meals (식전)', tip: '예: BST ac' },
    { ab: 'pc', mean: 'after meals (식후)', tip: '예: 약 복용 pc' },
    { ab: 'qHS', mean: 'every hour of sleep (취침 전)', tip: '취침 전 투여·시행' },
    { ab: 'stat', mean: 'immediately (즉시)', tip: '즉시 시행·투여' },
    { ab: 'BST', mean: 'blood sugar test (간이혈당측정)', tip: '예: BST 48 mg/dL' },
    { ab: 'NC', mean: 'nasal cannula (비강 캐뉼라)', tip: '예: O2 2L/min NC' },
    { ab: 'T', mean: 'tablet (정·1알)', tip: '예: acetaminophen 1T 650mg PO PRN' },
    { ab: 'C', mean: 'capsule (캡슐·1알)', tip: '예: nifedipine 1C 10mg PO stat' },
    { ab: 'A', mean: 'ampule (앰플)', tip: '예: furosemide 1A 20mg IV stat' }
  ];

  /* ── 모드 1: 차팅 작성 연습 케이스 15개 ── */
  var WRITE_CASES = [
    {
      id: 'w-fever', cc: '오한, 발열', cat: '활력징후 급변·발열', title: '발열·오한 — 해열제 투여 후 재측정',
      dept: '내과 5병동', ward: '52병동 503호', sex: 'F', age: 74, dx: '폐렴 의심', allergy: '페니실린', doctor: '이지훈', date: '2026-12-20', time: '08:30',
      scenario: '07:30 인계받은 74세 여성 환자. 오한과 발열을 호소하여 활력징후를 측정하니 BT 38.6℃, HR 104회/분, BP 96/58 mmHg, RR 22회/분, SpO2 94%였다. 08:35 담당 의사 이지훈에게 보고하여 아세트아미노펜 1T 650mg 경구(PO) PRN 처방을 받아 투여하였다. 수분 섭취를 격려하고 30분 후 재측정하니 09:00 BT 37.8℃, HR 92회/분, BP 104/66 mmHg로 감소하고 오한이 완화되었다.',
      numbers: [{ label: 'BT 38.6', pat: '38\\.6' }, { label: 'HR 104', pat: '104' }, { label: 'BP 96/58', pat: '96\\s*/\\s*58' }, { label: 'SpO2 94', pat: '94' }, { label: '재측정 BT 37.8', pat: '37\\.8' }],
      details: [{ label: '해열제 용량(650mg)·경로(PO)', pat: '(650\\s*mg|650밀리|650밀리그램)' }, { label: '투여 경로(경구·PO)', pat: '(경구|PO|입으로|먹)' }],
      report: { pat: '(notified|노티|보고|Dr\\.?\\s*이|의사)', instr: '(아세트아미노펜|해열제|처방|지시|order|재측정)' },
      response: { pat: '(37\\.8|감소|하강|내려|호전|완화|안정)' },
      focusHint: '발열', vagueWatch: ['많이 힘들어 보임', '열이 좀 있는 것 같음'],
      modelDAR: 'D: 08:30 오한, 발열을 호소함. BT 38.6℃, HR 104회/분, BP 96/58 mmHg, RR 22회/분, SpO2 94% 측정됨.\nA: 08:35 담당 의사 이지훈에게 V/S·오한 notified to Dr. — 아세트아미노펜 1T 650mg PO PRN order 받아 투여함. 수분 섭취 격려함. 조기 f/u 위해 30분 후 재측정 계획함.\nR: 09:00 재측정 시 BT 37.8℃, HR 92회/분, BP 104/66 mmHg로 하강. 오한 완화되어 안정됨. 1시간 후 V/S 재측정 예정.',
      modelNarrative: '08:30 오한·발열을 호소함. BT 38.6℃, HR 104회/분, BP 96/58 mmHg, RR 22회/분, SpO2 94% 측정됨. 08:35 담당 의사 이지훈에게 V/S 보고 후 아세트아미노펜 1T 650mg PO PRN 투여함. 수분 섭취 격려. 09:00 재측정 시 BT 37.8℃, HR 92회/분, BP 104/66 mmHg로 감소, 오한 완화됨.',
      keyPoints: ['발열은 BT·HR·RR·BP·SpO2를 모두 수치로 남겨요.', '해열제는 약명·제형·용량(1T 650mg)·경로(PO)·투여 간격(PRN)까지, 의사 보고는 시간·지시 내용을 함께 적어요.', '투여 후에는 반드시 재측정 수치로 반응(R)을 남겨요.']
    },
    {
      id: 'w-postop-pain', cc: '복부 통증', cat: '수술 후 통증', title: 'POD #2 복부 통증 — PCA bolus 후 재사정',
      dept: '외과 3병동', ward: '32병동 315호', sex: 'M', age: 58, dx: 's/p 복강경 위절제술', allergy: '없음', doctor: '박서연', date: '2026-12-20', time: '14:00',
      scenario: '복강경 위절제술 후 2일째(POD #2)인 58세 남성 환자. "수술 부위가 찢어질 것 같고 자세를 바꾸기 힘들다"며 복부 통증을 NRS 7점으로 호소하였다. 담당 의사 박서연에게 보고하여 PCA bolus 투여를 지시받아 시행하였다. 30분 후 재사정에서 NRS 3점으로 감소하였고, 절개부 지지 방법을 교육하였다.',
      numbers: [{ label: 'POD #2', pat: '(POD\\s*#?\\s*2|수술\\s*후\\s*2일)' }, { label: 'NRS 7', pat: '(NRS\\s*7|7점|통증\\s*7)' }, { label: '재사정 NRS 3', pat: '(NRS\\s*3|3점|3으로)' }],
      details: [{ label: 'PCA bolus', pat: '(PCA|bolus|바이러스|피시에이)' }, { label: '통증 부위(복부·수술 부위)', pat: '(복부|수술\\s*부위|절개|상복부|배)' }],
      report: { pat: '(notified|노티|보고|Dr\\.?\\s*박|박서연|의사)', instr: '(PCA|bolus|지시|처방|order)' },
      response: { pat: '(NRS\\s*3|3점|3으로|감소|완화|호전|내려)' },
      focusHint: '통증', vagueWatch: ['많이 아파함', '통증이 심해 보임'],
      modelDAR: 'D: 14:00 s/p 복강경 위절제술 POD #2. "수술 부위가 찢어질 것 같고 자세를 바꾸기 힘들다"며 복부 통증을 호소함. NRS 7점.\nA: 14:05 담당 의사 박서연에게 NRS 7·부위 notified to Dr. — PCA bolus order 받아 시행함. 절개부 베개 지지법 교육하고 자세 변경 도움.\nR: 14:35 재사정 시 NRS 3점으로 감소. "조금 나아졌다"고 말하며 안정됨. prn PCA 사용법 재교육함. q4h 통증 재사정 예정.',
      modelNarrative: '14:00 수술 후 2일째(POD #2), 복부 수술 부위 통증 NRS 7점으로 호소됨. 14:05 담당 의사 박서연에게 보고 후 PCA bolus 시행함. 절개부 지지법 교육. 14:35 재사정 시 NRS 3점으로 감소하고 안정됨.',
      keyPoints: ['수술 후 통증은 NRS 점수·부위·양상을 숫자와 함께 적어요.', 'PCA bolus 같은 중재는 의사 보고·지시 내용과 시각을 함께 남겨요.', '재사정 NRS 점수로 반응(R)을 확인하고 비약물 통증 완화법(지지·체위)을 적어요.']
    },
    {
      id: 'w-fall', cc: '낙상, 우측 고관절 통증', cat: '낙상 발생', title: '화장실 이동 중 낙상 — 사정·보고·재발 방지',
      dept: '내과 6병동', ward: '62병동 621호', sex: 'F', age: 81, dx: '뇌경색 후유증, 낙상 고위험', allergy: '없음', doctor: '정민수', date: '2026-12-20', time: '22:10',
      scenario: '낙상 고위험으로 평가된 81세 여성 환자. 22:10 화장실에 혼자 가려다 침대 옆 바닥에 넘어졌다. 의식은 명료하였고 우측 고관절 부위 통증을 NRS 6점으로 호소하였다. 활력징후는 BP 148/86 mmHg, HR 96회/분, BT 36.6℃, SpO2 96%였다. 담당 의사 정민수에게 즉시 보고하여 우측 고관절 X-ray와 아세트아미노펜 1T 650mg PO PRN 처방을 받았다. 침대 난간 올림·호출벨 위치 확인·바닥 미끄럼 방지 조치 후 낙상 보고서를 작성하였다.',
      numbers: [{ label: 'BP 148/86', pat: '148\\s*/\\s*86' }, { label: 'HR 96', pat: '96' }, { label: 'NRS 6', pat: '(NRS\\s*6|6점|6으로)' }],
      details: [{ label: '낙상 부위(우측 고관절·바닥)', pat: '(고관절|엉덩이|우측\\s*다리|둔부)' }, { label: 'X-ray 검사', pat: '(X-?ray|엑스레이|방사선|촬영)' }],
      report: { pat: '(notified|노티|보고|정민수|Dr|의사)', instr: '(X-?ray|엑스레이|촬영|진통제|처방|지시)' },
      response: { pat: '(진통제|투여|적용|난간|호출벨|보고서|작성|재발)' },
      focusHint: '낙상', vagueWatch: ['괜찮아 보임', '많이 아파함'],
      modelDAR: 'D: 22:10 낙상 고위험 환자, 화장실 이동 중 침대 옆 바닥에서 넘어짐. 의식 명료. 우측 고관절 부위 통증을 호소함(NRS 6점). BP 148/86 mmHg, HR 96회/분, BT 36.6℃, SpO2 96%.\nA: 22:15 담당 의사 정민수에게 낙상 사실·V/S·NRS notified to Dr. — 우측 고관절 X-ray order, 아세트아미노펜 1T 650mg PO PRN 처방 받음. 침대 난간 올림, 호출벨 손 닿는 곳에 위치, 바닥 물기 제거함. 낙상 보고서 작성함.\nR: 진통제 투여 후 NRS 4점으로 감소. X-ray 시행 후 골절 소견 없음. BR 유지하며 q1h 신경학적 사정 f/u 예정.',
      modelNarrative: '22:10 화장실 이동 중 바닥에서 낙상 발생. 의식 명료, 우측 고관절 부위 통증을 호소함(NRS 6점), BP 148/86 mmHg, HR 96회/분, BT 36.6℃, SpO2 96% 측정됨. 22:15 담당 의사 정민수에게 보고 후 X-ray·아세트아미노펜 1T 650mg PO PRN 처방 받음. 난간·호출벨·바닥 정비하고 낙상 보고서 작성함. 진통제 투여 후 NRS 4점으로 감소.',
      keyPoints: ['낙상 직후에는 의식·통증 부위·V/S를 먼저 사정해요.', '골절·두부 손상 의심 시 영상검사 의뢰와 보고를 함께 적어요.', '환경 정비(난간·호출벨·바닥)와 낙상 보고서 작성까지 남겨요.']
    },
    {
      id: 'w-allergy', cc: '전신 두드러기, 가려움', cat: '약물 알레르기 반응', title: '항생제 투여 후 전신 두드러기 — 즉시 중단·보고',
      dept: '내과 5병동', ward: '52병동 518호', sex: 'M', age: 46, dx: '급성 기관지염', allergy: '페니실린', doctor: '이지훈', date: '2026-12-20', time: '10:20',
      scenario: '기관지염으로 아목시실린 1C 500mg PO를 투여한 46세 남성 환자. 투여 20분 후 입 주위와 목, 팔에 두드러기가 번지고 가려움을 호소하였다. 활력징후는 BP 118/76 mmHg, HR 98회/분, RR 20회/분, SpO2 96%였다. 담당 의사 이지훈에게 즉시 보고하여 약물 중단과 항히스타민제(클로르페니라민 1A 4mg IV stat) 투여, 30분 관찰 지시를 받았다. 30분 후 두드러기가 감소하고 가려움이 완화되었으며 알레르기 항목에 페니실린을 등록하였다.',
      numbers: [{ label: 'BP 118/76', pat: '118\\s*/\\s*76' }, { label: 'HR 98', pat: '98' }, { label: 'SpO2 96', pat: '96' }],
      details: [{ label: '원인 약물(아목시실린)', pat: '(아목시실린|항생제|경구약)' }, { label: '항히스타민제(클로르페니라민)', pat: '(클로르페니라민|항히스타민|chlorpheniramine)' }],
      report: { pat: '(notified|노티|보고|이지훈|Dr|의사)', instr: '(중단|D/C|DC|항히스타민|클로르페니라민|관찰|처방|지시)' },
      response: { pat: '(감소|완화|호전|내려|가라앉|회복)' },
      focusHint: '알레르기 반응', vagueWatch: ['상태 좋음', '괜찮아 보임'],
      modelDAR: 'D: 10:20 아목시실린 1C 500mg PO 투여 20분 후 입 주위·목·팔에 두드러기 번지고 가려움을 호소함. BP 118/76 mmHg, HR 98회/분, RR 20회/분, SpO2 96%. 호흡곤란·천명음 없음.\nA: 10:25 담당 의사 이지훈에게 두드러기·가려움 notified to Dr. — 아목시실린 중단(D/C), 클로르페니라민 1A 4mg IV stat order 받아 시행함. 30분 관찰하고 알레르기 항목에 페니실린 등록함.\nR: 10:50 두드러기 감소하고 가려움 완화됨. SpO2 97%, 호흡곤란 없음. 추가 반응 f/u 예정.',
      modelNarrative: '10:20 아목시실린 1C 500mg PO 투여 20분 후 입 주위·목·팔 두드러기 및 가려움 발생. BP 118/76 mmHg, HR 98회/분, SpO2 96% 측정됨. 10:25 담당 의사 이지훈에게 보고 후 아목시실린 중단 및 클로르페니라민 1A 4mg IV stat 투여 시행. 10:50 두드러기 감소·가려움 완화됨. 알레르기 항목에 페니실린 등록함.',
      keyPoints: ['약물 투여 후 발진·가려움은 투여 시각·약물명과 함께 즉시 기록해요.', '중단(D/C)·항히스타민제(클로르페니라민 1A 4mg IV stat) 투여·관찰 지시 등 의사 보고 내용을 남겨요.', '호흡곤란·천명음 유무를 확인하고 알레르기 등록까지 남겨요.']
    },
    {
      id: 'w-hypo', cc: '손 떨림, 식은땀, 허기', cat: '저혈당', title: 'BST 48 mg/dL — 15g 당질 제공 후 재측정',
      dept: '내분비내과', ward: '42병동 407호', sex: 'F', age: 66, dx: '제2형 당뇨병', allergy: '없음', doctor: '한지원', date: '2026-12-20', time: '07:40',
      scenario: '제2형 당뇨병으로 식전 인슐린을 사용 중인 66세 여성 환자. "손이 떨리고 식은땀이 나며 속이 허하다"고 호소하여 간이혈당(BST)을 측정하니 48 mg/dL였다. 의식은 명료하였고 연하 가능하였다. 15g 당질(포도당 젤리)을 제공하고 15분 후 재측정하니 84 mg/dL로 상승하였다. 담당 의사 한지원에게 보고하여 인슐린은 식사 확인 후 투여하도록 지시받았다.',
      numbers: [{ label: 'BST 48', pat: '48' }, { label: '재측정 BST 84', pat: '84' }],
      details: [{ label: '15g 당질', pat: '(15\\s*g|15그램|포도당|당질|주스|사탕)' }, { label: '15분 후 재측정', pat: '(15\\s*분|15min|15min)' }],
      report: { pat: '(notified|노티|보고|한지원|Dr|의사)', instr: '(인슐린|보류|식사|처방|지시|order)' },
      response: { pat: '(84|상승|호전|회복|안정|괜찮)' },
      focusHint: '저혈당', vagueWatch: ['좀 기운 없어 보임', '많이 어지러워함'],
      modelDAR: 'D: 07:40 손 떨림, 식은땀, 허기를 호소함. 의식 명료, 연하 가능. BST 48 mg/dL 측정됨.\nA: 15g 당질(포도당 젤리) 즉시 제공함. 15분 후 재측정 BST 84 mg/dL 확인. 담당 의사 한지원에게 BST 48·증상 notified to Dr. — 식사 확인까지 인슐린 보류 order 받음.\nR: 15분 후 재측정 BST 84 mg/dL로 상승, 손 떨림·식은땀 완화됨. 식사 후 인슐린 투여 예정이며 저혈당 증상 재발 시 즉시 알리도록 교육함.',
      modelNarrative: '07:40 손 떨림·식은땀·허기 호소. BST 48 mg/dL 측정됨. 의식 명료·연하 가능 확인 후 15g 당질 제공, 15분 후 재측정 BST 84 mg/dL로 상승함. 담당 의사 한지원에게 보고 후 식사 확인까지 인슐린 보류 지시받음. 증상 완화됨.',
      keyPoints: ['저혈당은 BST 수치와 증상을 함께 적고 의식·연하 상태를 확인해요.', '15g 당질 제공→15분 후 재측정 수치로 반응을 남겨요.', '인슐린 보류 등 의사 보고·지시 내용을 구체적으로 적어요.']
    },
    {
      id: 'w-dyspnea', cc: '호흡곤란', cat: '호흡곤란·SpO2 저하', title: 'SpO2 86% — 반좌위·산소 적용 후 재측정',
      dept: '호흡기내과', ward: '72병동 712호', sex: 'M', age: 71, dx: 'COPD 악화', allergy: '없음', doctor: '최윤호', date: '2026-12-20', time: '03:15',
      scenario: 'COPD 악화로 입원 중인 71세 남성 환자. 03:15 "숨이 너무 차고 목소리가 안 나온다"며 호흡곤란을 호소하였다. SpO2 86%, RR 28회/분이었고 보조호흡근을 사용하며 입술이 푸르게 보였다. 반좌위로 앉히고 담당 의사 최윤호에게 보고하여 비강 캐뉼라(NC)로 O2 2L/min을 적용하였다. 20분 후 재측정하니 SpO2 92%, RR 22회/분으로 호전되었고 호흡곤란이 완화되었다.',
      numbers: [{ label: 'SpO2 86', pat: '86' }, { label: 'RR 28', pat: '28' }, { label: '재측정 SpO2 92', pat: '92' }],
      details: [{ label: 'O2 2L/min NC', pat: '(2\\s*L|2리터|비강\\s*캐뉼라|NC|nasal)' }, { label: '반좌위 체위', pat: '(반좌위|상체\\s*올|파울러|fowler)' }],
      report: { pat: '(notified|노티|보고|최윤호|Dr|의사)', instr: '(O2|산소|NC|캐뉼라|2L|처방|지시)' },
      response: { pat: '(92|22|호전|완화|안정|내려)' },
      focusHint: '호흡곤란', vagueWatch: ['숨이 많이 차 보임', '좀 힘들어 보임'],
      modelDAR: 'D: 03:15 "숨이 너무 차고 목소리가 안 나온다"며 호흡곤란을 호소함. SpO2 86%, RR 28회/분. 보조호흡근 사용, 입술 청색증 관찰됨. COPD 악화 상태.\nA: 즉시 반좌위로 체위 변경함. 03:20 담당 의사 최윤호에게 SpO2 86%·호흡곤란 notified to Dr. — O2 2L/min 비강 캐뉼라(NC) order 받아 적용함. 휴식 격려, 호흡 유도함.\nR: 03:40 재측정 시 SpO2 92%, RR 22회/분으로 호전. 호흡곤란 완화되고 입술 청색증 소실됨. 지속 모니터링 f/u 예정.',
      modelNarrative: '03:15 호흡곤란 호소, SpO2 86%, RR 28회/분, 보조호흡근 사용 및 입술 청색증 확인됨. 즉시 반좌위 변경 후 담당 의사 최윤호에게 보고하여 O2 2L/min NC 적용함. 03:40 재측정 시 SpO2 92%, RR 22회/분으로 호전되고 호흡곤란 완화됨.',
      keyPoints: ['호흡곤란은 SpO2·RR·청색증·보조호흡근 사용 여부를 함께 적어요.', '반좌위·산소 유량/전달 방법(O2 2L/min NC)을 구체적으로 적어요.', '적용 후 재측정 SpO2·RR로 반응을 남겨요.']
    },
    {
      id: 'w-io', cc: '양측 발목 부종, 체중 증가', cat: 'I/O 불균형', title: '핍뇨·말초부종 — 24시간 I/O 확인·보고',
      dept: '신장내과', ward: '62병동 608호', sex: 'M', age: 69, dx: '급성 신손상', allergy: '없음', doctor: '문태희', date: '2026-12-20', time: '18:00',
      scenario: '급성 신손상으로 입원 중인 69세 남성 환자. 18:00 24시간 입출량(I/O)을 정리하니 섭취량 1,250mL, 소변 배설량 420mL였고 양쪽 발목에 함요성 부종(+, +)과 체중 3kg 증가가 확인되었다. 담당 의사 문태희에게 보고하여 수액 속도 조절과 이뇨제(furosemide 1A 20mg IV stat) 처방을 받아 적용하였다. 다음 24시간 I/O 정밀 기록을 지시받았다.',
      numbers: [{ label: '섭취 1,250mL', pat: '(1,?250|1250)' }, { label: '배설 420mL', pat: '420' }],
      details: [{ label: '부종 부위(발목·양측)', pat: '(발목|하지|양측|부종)' }, { label: '이뇨제·수액 조절', pat: '(이뇨제|furosemide|푸로세미드|수액\\s*속도|조절)' }],
      report: { pat: '(notified|노티|보고|문태희|Dr|의사)', instr: '(이뇨제|수액|조절|처방|지시|order)' },
      response: { pat: '(적용|투여|조절|기록|정밀|지시)' },
      focusHint: 'I/O 불균형', vagueWatch: ['붓기가 좀 있어 보임', '소변이 적은 것 같음'],
      modelDAR: 'D: 18:00 24시간 I/O 정리 — intake 1,250mL, output 420mL(Foley). 양측 발목 함요성 부종(+, +), 체중 3kg 증가 확인됨.\nA: 담당 의사 문태희에게 I/O·부종·체중 변화 notified to Dr. — furosemide 1A 20mg IV stat 처방 및 수액 속도 조절 order 받아 적용함. 다음 24시간 I/O 정밀 기록 지시받음.\nR: 수액 속도 조절 후 다음날 소변량 620mL로 증가, 발목 부종(+) 감소함. I/O·체중 qd 기록 지속 예정.',
      modelNarrative: '18:00 24시간 I/O 확인 결과 intake 1,250mL, output 420mL로 음의 균형 보임. 양측 발목 함요성 부종(+, +), 체중 3kg 증가 확인됨. 담당 의사 문태희에게 보고 후 furosemide 1A 20mg IV stat 처방·수액 속도 조절 적용함. 다음 24시간 I/O 정밀 기록 지시받음.',
      keyPoints: ['I/O 불균형은 섭취량·배설량을 mL 숫자로 정확히 적어요.', '부종 정도(함요성 부종)와 체중 변화를 수치로 함께 남겨요.', '보고 후 적용한 이뇨제·수액 조절과 다음 기록 계획을 적어요.']
    },
    {
      id: 'w-foley', cc: '요정체', cat: '유치도뇨관 삽입 후 기록', title: 'Foley 삽입 — 소변량·성상·고정 기록',
      dept: '비뇨기과', ward: '52병동 506호', sex: 'M', age: 72, dx: '요정체', allergy: '없음', doctor: '김도현', date: '2026-12-20', time: '11:00',
      scenario: '요정체로 유치도뇨(Foley) 처방이 있는 72세 남성 환자. 11:00 Foley 16Fr 카테터를 삽입하여 소변 480mL(담황색, 맑음)를 배출하였다. 풍선에는 멸균증류수 10mL를 주입하였고 저항 없이 고정되었다. 삽입 후 특이 불편감은 없었으며 담당 의사 김도현에게 배출량을 보고하였다.',
      numbers: [{ label: '소변 480mL', pat: '480' }, { label: '16Fr', pat: '16\\s*Fr' }],
      details: [{ label: '풍선 주입액 멸균증류수 10mL', pat: '(멸균\\s*증류수|증류수|10\\s*mL)' }, { label: '소변 성상(담황색·맑음)', pat: '(담황|맑|투명|연한\\s*노랑)' }],
      report: { pat: '(notified|노티|보고|김도현|Dr|의사)', instr: '(배출|소변량|기록|지시|order|처방)' },
      response: { pat: '(고정|불편|특이\\s*사항\\s*없|없음|양호|유지)' },
      focusHint: '요정체', vagueWatch: ['소변이 잘 나옴', '괜찮아 보임'],
      modelDAR: 'D: 11:00 요정체로 Foley catheter 16Fr 삽입 시행. 소변 480mL(담황색, 맑음) 배출됨.\nA: 멸균증류수 10mL로 풍선 주입 후 저항 없이 고정됨. 소변 성상·양 확인하고 배액백을 침대 높이 아래에 위치함. 담당 의사 김도현에게 배출량 notified to Dr.\nR: 삽입 후 통증·불편감 없음, 배액 양호함. Foley 유지 중이며 q8h 소변량·성상 check 및 침윤·요의 f/u 예정.',
      modelNarrative: '11:00 요정체로 Foley catheter 16Fr 삽입, 소변 480mL(담황색, 맑음) 배출됨. 멸균증류수 10mL로 풍선 주입 후 저항 없이 고정함. 삽입 후 통증·불편감 없음. 담당 의사 김도현에게 배출량 보고함. q8h 소변량·성상 확인 예정.',
      keyPoints: ['도뇨 후 소변량·색·성상을 mL와 함께 기록해요.', '카테터 크기(16Fr)·풍선 주입액(멸균증류수 10mL)을 적어요.', '삽입 후 불편감·배액 양상과 주기적 관찰 계획을 남겨요.']
    },
    {
      id: 'w-transfusion', cc: '오한, 몸 떨림, 발열', cat: '수혈 부작용 의심', title: 'PRC 수혈 15분 후 오한·발열 — 즉시 중단·보고',
      dept: '혈액내과', ward: '82병동 803호', sex: 'F', age: 63, dx: '빈혈(Hb 7.1)', allergy: '없음', doctor: '오세진', date: '2026-12-20', time: '15:30',
      scenario: '빈혈로 PRC 1단위 수혈을 시작한 63세 여성 환자. 수혈 시작 15분 후 오한과 몸 떨림을 호소하며 체온이 38.7℃로 상승하였다. 즉시 수혈을 중단하고 수혈세트를 생리식염수로 교체하였다. 활력징후는 BP 104/64 mmHg, HR 112회/분, SpO2 95%였다. 담당 의사 오세진에게 보고하여 혈액백·세트 반납과 해열제(아세트아미노펜 1T 650mg PO PRN) 처방을 받았다.',
      numbers: [{ label: 'BT 38.7', pat: '38\\.7' }, { label: 'HR 112', pat: '112' }, { label: 'PRC 1단위', pat: '(PRC|적혈구)' }],
      details: [{ label: '생리식염수 유지', pat: '(생리식염수|NS|0\\.9%)' }, { label: '혈액백 반납', pat: '(혈액백|혈액은행|반납)' }],
      report: { pat: '(notified|노티|보고|오세진|Dr|의사)', instr: '(반납|해열제|아세트아미노펜|처방|지시|order)' },
      response: { pat: '(중단|교체|감소|하강|호전|완화|안정|내려)' },
      focusHint: '수혈 반응', vagueWatch: ['열이 좀 나는 것 같음', '힘들어 보임'],
      modelDAR: 'D: 15:30 PRC 1단위 수혈 시작 15분 후 오한·몸 떨림을 호소함. BT 38.7℃, BP 104/64 mmHg, HR 112회/분, SpO2 95% 측정됨.\nA: 즉시 수혈 중단하고 수혈세트를 0.9% 생리식염수로 교체함. 담당 의사 오세진에게 수혈 반응 notified to Dr. — 혈액백·세트 혈액은행 반납, 아세트아미노펜 1T 650mg PO PRN order 받아 투여함. 수혈 부작용 보고서 작성함.\nR: 해열제 투여 30분 후 BT 37.6℃로 하강, 오한 완화됨. BP 112/70 mmHg, HR 94회/분 안정됨. f/u 예정.',
      modelNarrative: '15:30 PRC 1단위 수혈 시작 15분 후 오한·몸 떨림, BT 38.7℃·HR 112회/분·BP 104/64 mmHg 측정됨. 즉시 수혈 중단·생리식염수 교체 후 담당 의사 오세진에게 보고, 혈액백 반납 및 아세트아미노펜 1T 650mg PO PRN 투여함. 30분 후 BT 37.6℃로 감소하고 오한 완화됨.',
      keyPoints: ['수혈 반응 시 발생 시각과 증상·V/S 수치를 정확히 적어요.', '중단·생리식염수 유지·혈액백 반납이라는 처치를 구체적으로 남겨요.', '보고 후 해열제 투여와 재측정 체온으로 반응을 확인해요.']
    },
    {
      id: 'w-education', cc: '퇴원 교육(인슐린 자가주사·저혈당 대처)', cat: '보호자 면담·퇴원 교육', title: '당뇨 퇴원 교육 — 인슐린 자가주사·저혈당 대처', reportLabel: '교육 대상·방법·이해 확인',
      dept: '내분비내과', ward: '42병동 415호', sex: 'M', age: 60, dx: '제2형 당뇨병', allergy: '없음', doctor: '한지원', date: '2026-12-20', time: '16:00',
      scenario: '내일 퇴원 예정인 60세 남성 제2형 당뇨 환자와 보호자(배우자)에게 퇴원 교육을 시행하였다. 인슐린 펜 자가주사 방법을 시범 보이고 환자가 직접 시행해 보도록 하였다. 저혈당 증상과 15g 당질 대처법, 식사 전 혈당 측정, 발 관리에 대해 교육하였다. 환자와 보호자가 3가지 핵심 내용을 다시 말해 이해를 확인하였다.',
      numbers: [{ label: '인슐린 용량/단위', pat: '(단위|unit|U\\b|\\d+\\s*U)' }, { label: '15g', pat: '15\\s*g|15그램' }],
      details: [{ label: '인슐린 펜 자가주사', pat: '(인슐린\\s*펜|자가\\s*주사|피하)' }, { label: '저혈당 15g 규칙', pat: '(15g|15\\s*g|15그램)' }],
      report: { pat: '(교육|시범|teach|설명)', instr: '(이해|확인|질문|다시)' },
      response: { pat: '(이해|확인|시행|수행|말|재교육|양호)' },
      focusHint: '교육', vagueWatch: ['잘 이해하심', '교육 잘함'],
      modelDAR: 'D: 16:00 내일 퇴원 예정인 제2형 당뇨 환자와 보호자(배우자)에게 퇴원 교육 시행. 환자 자가주사 경험 없음.\nA: 인슐린 펜 사용법(소독→용량 확인→복부 피하주사) 시범 보이고 환자가 직접 시행함. 저혈당 증상과 15g 당질 대처(15분 후 재측정), 식전 BST 측정, 발 관리 교육함.\nR: 환자·보호자가 핵심 3가지(용량 확인, 15g 규칙, 발 관리)를 다시 말해 이해 확인됨. 궁금한 점 질문함. 퇴원 후 외래 f/u 일정 안내함.',
      modelNarrative: '16:00 퇴원 예정 제2형 당뇨 환자·보호자에게 인슐린 펜 자가주사법을 시범 후 직접 시행하도록 교육함. 저혈당 15g 당질 대처, 식전 BST 측정, 발 관리 교육함. 환자·보호자가 핵심 내용을 다시 말해 이해 확인됨.',
      keyPoints: ['교육 차팅은 누구에게·무엇을·어떤 방법(시범·실습)으로 했는지 적어요.', '용량·15g 같은 구체적 숫자를 포함해요.', '되물어 확인한 이해도(Response)와 추후 일정을 남겨요.']
    },
    {
      id: 'w-chesttube', cc: '흉관 배액 증가(선홍색)', cat: '흉관 배액 증가', title: '흉관 배액 선홍색 150mL/hr — 보고·재사정',
      dept: '흉부외과', ward: '72병동 705호', sex: 'M', age: 54, dx: 's/p 우측 폐엽절제술', allergy: '없음', doctor: '최윤호', date: '2026-12-20', time: '05:00',
      scenario: '우측 폐엽절제술 후 우측 흉관을 유치 중인 54세 남성 환자. 05:00 점검에서 1시간 동안 흉관 배액량이 선홍색으로 150mL 증가하였다. 활력징후는 BP 102/64 mmHg, HR 108회/분, RR 22회/분, SpO2 95%였다. 담당 의사 최윤호에게 즉시 보고하여 V/S 재측정·수액 준비 지시를 받았고, 지속적인 선홍색 배액과 활력징후를 q1h 관찰하도록 하였다.',
      numbers: [{ label: '배액 150mL', pat: '150' }, { label: 'BP 102/64', pat: '102\\s*/\\s*64' }, { label: 'HR 108', pat: '108' }],
      details: [{ label: '선홍색 배액', pat: '(선홍|혈성|붉은|bloody)' }, { label: '흉관(chest tube) 부위', pat: '(흉관|chest|배액관)' }],
      report: { pat: '(notified|노티|보고|최윤호|Dr|의사)', instr: '(V/S|수액|재측정|관찰|q1h|처방|지시|order)' },
      response: { pat: '(관찰|측정|보고|준비|유지|지시)' },
      focusHint: '흉관 배액', vagueWatch: ['피가 좀 나옴', '상태 나빠 보임'],
      modelDAR: 'D: 05:00 점검 시 우측 흉관 배액량이 1시간 동안 선홍색 150mL로 증가함. BP 102/64 mmHg, HR 108회/분, RR 22회/분, SpO2 95%.\nA: 05:05 담당 의사 최윤호에게 배액량·색·V/S notified to Dr. — V/S 재측정·수액 준비 order 받아 시행함. 흉관 연결부 확인, 배액통을 흉부 아래 위치 유지함.\nR: 재측정 BP 100/62 mmHg, HR 110회/분. 선홍색 배액 지속되어 q1h 관찰 f/u 예정. 수액 투여 시작함.',
      modelNarrative: '05:00 우측 흉관 배액이 1시간 동안 선홍색 150mL로 증가함. BP 102/64 mmHg, HR 108회/분, SpO2 95% 확인. 담당 의사 최윤호에게 즉시 보고 후 V/S 재측정·수액 준비 시행함. 선홍색 배액 지속되어 q1h 관찰 예정.',
      keyPoints: ['흉관 배액은 시간당 mL·색(선홍색/혈성)·성상을 함께 적어요.', '출혈 징후는 V/S·HR 변화와 함께 즉시 보고해요.', '보고 후 처치와 q1h 관찰 계획을 남겨요.']
    },
    {
      id: 'w-suction', cc: '거친 호흡음, 기침, 분비물 증가', cat: '기관 내 흡인', title: 'E-tube 흡인 — 분비물 양·색·점도·SpO2 기록', reportLabel: '처치·산소화·흡인 시간 기록',
      dept: '중환자실', ward: 'ICU 3실', sex: 'M', age: 67, dx: '기관삽관, 폐렴', allergy: '없음', doctor: '문태희', date: '2026-12-20', time: '10:30',
      scenario: '기관삽관 중인 67세 남성 환자. 10:30 거친 호흡음과 함께 기침을 하여 기관 내 흡인을 시행하였다. 흡인 전 100% 산소로 산소화하고 흡인하니 노란색 점도 높은 분비물 10mL가 배출되었다. 흡인 전 SpO2 92%에서 후 98%로 상승하였다. 흡인 중 서맥·저산소는 없었으며 15초 이내로 시행하였다.',
      numbers: [{ label: '분비물 10mL', pat: '10\\s*(mL|ml|cc|밀리)' }, { label: 'SpO2 92→98', pat: '(92)' }, { label: 'SpO2 98', pat: '98' }],
      details: [{ label: '분비물 색·점도(노란색·점도)', pat: '(노란|황색|점도|농성|가래)' }, { label: '15초 이내', pat: '(15\\s*초|15sec)' }],
      report: { pat: '(기관|E-?tube|suction|산소화|100%)', instr: '(흡인|10\\s*mL|98|f/u|재측정|지시|처방)' },
      response: { pat: '(98|상승|호전|감소|완화|유지)' },
      focusHint: '분비물', vagueWatch: ['가래가 많은 것 같음', '좀 답답해 보임'],
      modelDAR: 'D: 10:30 E-tube 유지 중 거친 호흡음·기침으로 분비물 증가. 흡인 전 SpO2 92%.\nA: 100% O2로 산소화 후 멸균 카테터로 15초 이내 기관 내 흡인 시행함. 음압 100 mmHg. 노란색 점도 높은 분비물 10mL 배출됨.\nR: 흡인 후 SpO2 98%로 상승하고 호흡음 거칠음 감소함. 서맥·저산소 없음. 분비물 재증가 시 즉시 흡인하도록 f/u 예정.',
      modelNarrative: '10:30 E-tube 유지 환자 기침·거친 호흡음으로 100% 산소화 후 15초 이내 기관 내 흡인 시행. 노란색 점도 높은 분비물 10mL 배출됨. SpO2 92%→98%로 상승, 서맥·저산소 없음.',
      keyPoints: ['흡인 차팅은 분비물 양(mL)·색·점도를 구체적으로 적어요.', '산소화·흡인 시간(15초 이내)·음압을 남겨요.', '흡인 전후 SpO2 수치로 반응을 확인해요.']
    },
    {
      id: 'w-ngfeed', cc: '복부 팽만, 구토', cat: '위관영양 후 이상', title: 'NG feeding 후 복부 팽만·구토 — 주입 중단·보고',
      dept: '신경과', ward: '62병동 618호', sex: 'F', age: 78, dx: '뇌경색 후 연하곤란', allergy: '없음', doctor: '정민수', date: '2026-12-20', time: '12:40',
      scenario: '연하곤란으로 비위관(L-tube)을 유지 중인 78세 여성 환자. 12:40 간헐적 위관영양으로 영양액 150mL를 주입하던 중 복부 팽만이 커지고 토사물이 올라왔다. 즉시 주입을 중단하고 반좌위를 유지하며 비위관 위치와 잔여량을 확인하니 80mL였다. 담당 의사 정민수에게 보고하여 주입 속도 감소와 prokinetic 약물(metoclopramide 1A 10mg IV stat) 처방을 받았다.',
      numbers: [{ label: '영양액 150mL', pat: '150' }, { label: '잔여량 80mL', pat: '80' }],
      details: [{ label: '주입 중단', pat: '(중단|멈춤|stop)' }, { label: '반좌위 자세', pat: '(반좌위|상체\\s*올|좌위)' }],
      report: { pat: '(notified|노티|보고|정민수|Dr|의사)', instr: '(속도|감소|prokinetic|위장관|약물|처방|지시|order)' },
      response: { pat: '(중단|확인|호전|감소|안정|유지)' },
      focusHint: '복부 팽만', vagueWatch: ['토할 것 같아 보임', '속이 안 좋아 보임'],
      modelDAR: 'D: 12:40 NG feeding 중 영양액 150mL 주입 40분 경과 시 복부 팽만 증가하고 토사물 올라옴. L-tube 위치 확인·잔여량 80mL 측정됨.\nA: 즉시 주입 중단하고 흡인·구강 간호 시행함. 반좌위 유지함. 담당 의사 정민수에게 팽만·구토·잔여량 notified to Dr. — 주입 속도 감소, metoclopramide(prokinetic) 1A 10mg IV stat order 받아 적용함.\nR: 주입 중단·반좌위 유지 후 구토 멈추고 복부 팽만 감소함. 다음 주입은 속도를 줄여 천천히 시행하도록 인계함.',
      modelNarrative: '12:40 간헐적 위관영양 중 영양액 150mL 주입 중 복부 팽만·토사물 발생. 즉시 주입 중단, 비위관 잔여량 80mL 확인, 반좌위 유지함. 담당 의사 정민수에게 보고 후 주입 속도 감소·metoclopramide(prokinetic) 1A 10mg IV stat 처방 받아 적용함.',
      keyPoints: ['위관영양 중 이상은 주입량·잔여량을 mL로 적어요.', '주입 중단·흡인·반좌위 등 즉각 조치를 적어요.', '보고 후 처방 변경(속도·약물)과 인계 내용을 남겨요.']
    },
    {
      id: 'w-bp-notify', cc: '두통, 목 뻣뻣함', cat: '고혈압·두통 보고', title: 'BP 178/98 두통 — 보고·투약 후 재측정',
      dept: '내과 4병동', ward: '42병동 403호', sex: 'M', age: 65, dx: '고혈압', allergy: '없음', doctor: '박서연', date: '2026-12-20', time: '09:10',
      scenario: '고혈압으로 입원 중인 65세 남성 환자. 09:10 "머리가 지끈지끈 아프고 목이 뻣뻣하다"고 호소하여 혈압을 측정하니 178/98 mmHg, HR 92회/분이었다. 담당 의사 박서연에게 보고하여 니페디핀 캡슐 1C 10mg PO stat 투여를 지시받아 시행하였다. 30분 후 재측정하니 BP 152/88 mmHg로 감소하고 두통이 완화되었다.',
      numbers: [{ label: 'BP 178/98', pat: '178\\s*/\\s*98' }, { label: 'HR 92', pat: '92' }, { label: '재측정 BP 152/88', pat: '152\\s*/\\s*88' }],
      details: [{ label: '니페디핀 10mg 경구', pat: '(니페디핀|nifedipine|10\\s*mg)' }, { label: '경구(PO)', pat: '(경구|PO|먹|입)' }],
      report: { pat: '(notified|노티|보고|박서연|Dr|의사)', instr: '(니페디핀|처방|지시|order)' },
      response: { pat: '(152|88|감소|완화|호전|내려)' },
      focusHint: '고혈압', vagueWatch: ['머리가 좀 아파 보임', '상태 괜찮아 보임'],
      modelDAR: 'D: 09:10 "머리가 지끈지끈 아프고 목이 뻣뻣하다"며 두통을 호소함. BP 178/98 mmHg, HR 92회/분 측정됨.\nA: 09:15 담당 의사 박서연에게 BP 178/98·두통 notified to Dr. — 니페디핀 1C 10mg PO stat order 받아 투여함. BR 유지, 조명 낮추고 안정시킴.\nR: 09:45 재측정 BP 152/88 mmHg로 감소, 두통 완화됨. q1h BP f/u 예정.',
      modelNarrative: '09:10 두통·목 뻣뻣함 호소, BP 178/98 mmHg·HR 92회/분 측정됨. 09:15 담당 의사 박서연에게 보고 후 니페디핀 1C 10mg PO stat 투여함. 안정·BR 유지. 09:45 재측정 BP 152/88 mmHg로 감소하고 두통 완화됨.',
      keyPoints: ['고혈압 보고는 정확한 BP 수치와 동반 증상을 함께 적어요.', '투여 약물의 이름·용량·경로(PO)를 적어요.', '재측정 BP 수치와 증상 변화로 반응을 남겨요.']
    },
    {
      id: 'w-delirium', cc: '지남력 저하, 초조', cat: '의식 변화·섬망', title: '야간 섬망 — 안전간호·보고·재사정',
      dept: '노인병동', ward: '62병동 605호', sex: 'M', age: 84, dx: '경도 인지저하, 입원 중', allergy: '없음', doctor: '정민수', date: '2026-12-20', time: '02:20',
      scenario: '경도 인지저하가 있는 84세 남성 환자. 02:20 갑자기 "여기가 어디지, 내 집에 가야 해"라며 침대에서 내려오려고 하였다. 지남력 저하와 초조함이 관찰되었다. 활력징후는 BP 140/84 mmHg, HR 88회/분, BT 36.8℃, SpO2 96%였다. 곁에서 지지하고 호출벨을 손에 쥐여 주며 조명을 켜 주었다. 담당 의사 정민수에게 보고하여 야간 진정제(haloperidol 1A 0.5mg IM stat) 처방을 받아 투여하였고 30분 후 진정되어 수면을 취하였다.',
      numbers: [{ label: 'BP 140/84', pat: '140\\s*/\\s*84' }, { label: 'HR 88', pat: '88' }, { label: 'SpO2 96', pat: '96' }],
      details: [{ label: '지남력 저하·초조', pat: '(지남력|초조|섬망|혼돈)' }, { label: '안전 조치(난간·호출벨·조명)', pat: '(난간|호출벨|조명|곁에서|지지)' }],
      report: { pat: '(notified|노티|보고|정민수|Dr|의사)', instr: '(진정|약물|처방|지시|order)' },
      response: { pat: '(수면|진정|안정|가라앉|호전)' },
      focusHint: '섬망', vagueWatch: ['헛소리를 함', '이상해 보임'],
      modelDAR: 'D: 02:20 "여기가 어디지, 내 집에 가야 해"라며 침대에서 내려오려 함. 지남력 저하·초조 관찰됨. BP 140/84 mmHg, HR 88회/분, BT 36.8℃, SpO2 96%.\nA: 곁에서 지지해 침대에 앉히고 호출벨을 손에 쥐여 줌. 난간 올리고 조명 켜 줌. 02:25 담당 의사 정민수에게 섬망·초조 notified to Dr. — haloperidol 1A 0.5mg IM stat order 받아 투여함.\nR: 02:55 진정되고 수면 취함. 낙상 없음. 야간 낙상 고위험으로 난간 유지·q1h 관찰 f/u 예정.',
      modelNarrative: '02:20 지남력 저하·초조 보이며 침대에서 내려오려 함. BP 140/84 mmHg, HR 88회/분, BT 36.8℃, SpO2 96% 측정됨. 곁에서 지지하고 호출벨 쥐여 주며 난간·조명 조치함. 담당 의사 정민수에게 보고 후 haloperidol 1A 0.5mg IM stat 처방 받아 투여, 02:55 수면 취함.',
      keyPoints: ['의식·행동 변화는 시간과 구체적 표현("내 집에 가야 해")을 그대로 적어요.', '곁에서 지지·난간·호출벨·조명 같은 안전간호를 적어요.', '보고 후 처치와 수면(반응), 낙상 예방 관찰을 남겨요.']
    }
  ];

  /* ── 모드 2: 차팅 읽기·해석 연습 세트 (1~6) ── */
  var READ_SETS = [
    {
      id: 'r-fever', cc: '오한, 발열', cat: '발열·감염', title: '폐렴 의심 환자의 발열·오한 기록',
      ward: '52병동', sex: 'F', age: [68, 88], dx: '폐렴 의심', allergy: '페니실린', doctor: '이지훈', nurse: '김간호',
      dates: ['2026-12-19', '2026-12-20'],
      vars: { bt: [38.2, 38.9], hr: [104, 118], rr: [20, 24], spo2: [92, 95], sys: [92, 100], dia: [54, 62], bt2: [37.4, 37.8], hr2: [88, 96] },
      entries: [
        { time: '08:30', focus: '발열', note: '오한을 호소함. BT {{bt}}℃, HR {{hr}}회/분, BP {{bp}} mmHg, RR {{rr}}회/분, SpO2 {{spo2}}% 측정됨.' },
        { time: '08:45', focus: '발열', note: 'notified to Dr. {{doctor}} — acetaminophen 1T 650mg PO PRN order. 투여 후 수분 섭취 격려함. 30분 후 V/S f/u 예정.' },
        { time: '09:15', focus: '발열', note: '재측정 시 BT {{bt2}}℃, HR {{hr2}}회/분. 오한 감소하고 안정됨. c/w 해열 반응.' }
      ],
      abbrevs: [ { ab: 'notified to Dr.', mean: '담당 의사에게 보고함' }, { ab: 'PO', mean: 'per os (경구 투여)' }, { ab: 'PRN', mean: 'pro re nata (필요 시)' }, { ab: 'T', mean: 'tablet (1정·1알)' }, { ab: 'f/u', mean: 'follow up (재사정·추적)' }, { ab: 'c/w', mean: 'consistent with (~와 일치함)' } ],
      questions: [
        { type: '약어·기록 해석', q: '이 차팅에서 \"notified to Dr.\"와 \"c/w\"의 의미로 가장 적절한 것은?',
          ok: ['notified to Dr. = 담당 의사에게 보고함, c/w = ~와 일치함(부합함)', '\"notified to Dr. {{doctor}}\"는 담당 의사에게 보고했다는 뜻이고, \"c/w 해열 반응\"은 해열 반응과 일치한다는 뜻입니다.'],
          no: [['notified to Dr. = 담당 의사가 방문함, c/w = ~와 비교함', 'notified to Dr.는 간호사가 의사에게 보고했다는 뜻입니다.'], ['notified to Dr. = 의사 진료 예약, c/w = 계속 관찰', '08:45는 해열제 order를 받기 위해 담당 의사에게 보고한 기록입니다.'], ['notified to Dr. = 퇴원 지시, c/w = 치료 중단', '퇴원 지시가 아니라 발열·오한을 보고하고 처방을 받은 기록입니다.']], explain: 'notified to Dr.는 담당 의사에게 보고함, c/w는 consistent with(~와 일치함)입니다. 09:15 재측정에서 오한이 감소한 것은 해열 반응과 일치(c/w)하는 소견입니다.' },
        { type: '이상 징후·우선순위', q: '이 기록에서 가장 먼저 주목하고 중재해야 할 소견은?',
          ok: ['BT {{bt}}℃ 발열과 HR {{hr}}회/분 빈맥, 오한 — 해열·재측정과 원인 사정이 우선이다', '발열에 동반된 오한·빈맥은 감염 악화 신호이므로 해열제 투여 후 재측정과 원인 사정이 필요합니다.'],
          no: [['BP {{bp}} mmHg이 정상이므로 발열은 신경 쓰지 않아도 된다', '발열·오한은 감염 악화 신호로 반드시 사정·중재가 필요합니다.'], ['산소포화도 {{spo2}}%만 보고 폐렴 가능성은 배제한다', '발열·오한과 함께 주진단명에 폐렴 의심이 적혀 있는 상태입니다.'], ['해열제 투여 후에는 재측정이 필요 없다', '해열제 반응 확인을 위해 30분~1시간 후 재측정이 필요합니다.']], explain: '발열(BT {{bt}}℃)+빈맥(HR {{hr}}회/분)+오한 조합은 감염 악화를 시사합니다. 해열제 투여 후 30분 뒤 재측정하여 반응을 확인한 것이 적절합니다.' },
        { type: '누락·오류 찾기', q: '이 차팅에서 보완이 필요한 부분으로 가장 적절한 것은?',
          ok: ['수분 섭취 격려는 적혀 있으나 수분 섭취량·소변량 등 I/O 기록이 없어 탈수 평가를 위한 I/O 확인이 필요하다', '고열 환자는 탈수 위험이 커 섭취량·배설량 확인이 함께 권장됩니다.'],
          no: [['해열제 용량(650mg)이 적혀 있지 않다', '아세트아미노펜 1T 650mg PO PRN이 정확히 기록되어 있습니다.'], ['담당 의사에게 보고한 사실이 없다', '08:45 notified to Dr. 기록이 있습니다.'], ['재측정 체온 기록이 없다', '09:15 재측정 BT {{bt2}}℃가 기록되어 있습니다.']], explain: '해열제 용량·경로, 의사 보고, 재측정 체온은 모두 기록되어 있습니다. 고열 환자에서는 수분 균형(I/O) 확인이 함께 권장됩니다.' }
      ],
      explain: '발열은 BT·HR·RR·SpO2·BP를 모두 확인하고, 원인 사정과 해열제 투여 후 30분~1시간 뒤 재측정으로 반응을 남깁니다. notified to Dr.·c/w·PO·PRN 같은 약어는 표준 의미로 정확히 읽어야 합니다.'
    },
    {
      id: 'r-postop', cc: '복부 통증', cat: '수술 후 통증·PCA', title: 'POD #2 복부 통증 — PCA bolus 후 재사정',
      ward: '32병동', sex: 'M', age: [42, 68], dx: 's/p 복강경 위절제술', allergy: '없음', doctor: '박서연', nurse: '김간호',
      dates: ['2026-12-19', '2026-12-20'],
      vars: { nrs: [6, 8], nrs2: [2, 4], hr: [88, 100], hr2: [78, 90], rr: [18, 22], sys: [118, 132], dia: [70, 82], spo2: [95, 98] },
      entries: [
        { time: '14:00', focus: '통증', note: 'POD #2 s/p laparoscopic gastrectomy. NPO 유지 중. 복부 절개부 통증을 호소함(NRS {{nrs}}점). BP {{bp}} mmHg, HR {{hr}}회/분, RR {{rr}}회/분, SpO2 {{spo2}}%.' },
        { time: '14:05', focus: '통증', note: 'notified to Dr. {{doctor}} — PCA bolus order. PCA bolus 시행함. 절개부 베개 지지 교육함.' },
        { time: '14:35', focus: '통증', note: '재사정 시 NRS {{nrs2}}점으로 감소. HR {{hr2}}회/분. prn PCA 사용법 재교육함. c/w pain control.' }
      ],
      abbrevs: [ { ab: 'POD #', mean: 'post-operative day (수술 후 경과 일수)' }, { ab: 's/p', mean: 'status post (~ 후 상태)' }, { ab: 'NPO', mean: 'nil per os (금식)' }, { ab: 'notified to Dr.', mean: '담당 의사에게 보고함' }, { ab: 'PCA', mean: 'patient-controlled analgesia (환자 자가 통증조절장치)' }, { ab: 'prn', mean: 'pro re nata (필요 시)' }, { ab: 'c/w', mean: 'consistent with (~와 일치함)' } ],
      questions: [
        { type: '약어·기록 해석', q: '"POD #2"와 "s/p laparoscopic gastrectomy"의 의미로 가장 적절한 것은?',
          ok: ['수술 후 2일째이며, 복강경 위절제술을 받은 후의 상태', 'POD #2는 수술 후 경과 일수 2일, s/p는 ~수술 후 상태를 뜻합니다.'],
          no: [['수술 전 2일째이며, 복강경 위절제술을 예정한 상태', 'POD는 수술 후(post-operative) 경과 일수입니다.'], ['입원 2일째이며, 위절제술을 받기 전 상태', 's/p는 수술 후 상태(status post)를 뜻합니다.'], ['수술 후 2개월째이며, 개복 위절제술 후 상태', 'POD #2는 2일째이며 laparoscopic은 복강경을 뜻합니다.']], explain: 'POD #2 = post-operative day 2(수술 후 2일째), s/p = status post(~ 후 상태)입니다.' },
        { type: '이상 징후·우선순위', q: '이 기록에서 NRS {{nrs}}점 통증에 대해 시행된 간호로 가장 적절한 평가는?',
          ok: ['PCA bolus 전 의사 보고·지시 확인 후 시행하고, 30분 뒤 NRS {{nrs2}}점으로 감소를 재사정했으므로 적절하다', 'PCA bolus는 의사 지시 확인 후 시행하고, 재사정으로 NRS 감소를 확인했습니다.'],
          no: [['통증이 심해도 의사 보고 없이 PCA를 조절한 것이므로 오류이다', '14:05 notified to Dr. 후 PCA bolus를 시행하여 적절합니다.'], ['NRS {{nrs}}점은 경도 통증이므로 중재 없이 관찰만 해도 된다', 'NRS 4점 이상은 중등도 이상 통증으로 중재가 필요합니다.'], ['PCA bolus 후에는 재사정을 하지 않아도 된다', '중재 후 반응(NRS 변화)을 재사정해 기록해야 합니다.']], explain: 'PCA bolus는 의사 보고·지시 후 시행하고, 30분 뒤 NRS {{nrs2}}점으로 감소를 확인한 점이 적절합니다.' },
        { type: '누락·오류 찾기', q: '이 차팅에서 보완가 필요한 부분으로 가장 적절한 것은?',
          ok: ['PCA bolus 후 호흡수·진정 정도 등 오피오이드 부작용 관찰 결과를 함께 기록하는 것이 필요하다', 'PCA(오피오이드) 사용 후에는 호흡 억제·과진정 관찰을 기록하는 것이 안전합니다.'],
          no: [['NPO 여부가 누락되어 있다', '14:00 기록에 NPO 유지 중이 명시되어 있습니다.'], ['의사 보고가 누락되어 있다', 'notified to Dr. {{doctor}}가 기록되어 있습니다.'], ['통증 점수(NRS)가 기록되지 않았다', 'NRS {{nrs}}점과 {{nrs2}}점이 기록되어 있습니다.']], explain: 'NPO·의사 보고·NRS 재사정은 기록되어 있습니다. PCA 사용 시에는 호흡수·진정 정도 같은 부작용 관찰을 함께 남기는 것이 좋습니다.' }
      ],
      explain: 'POD #·s/p·NPO·PCA·prn·c/w는 수술 후 차팅에 자주 쓰이는 약어입니다. 통증은 NRS 점수로 기록하고, PCA bolus 전 의사 보고와 중재 후 재사정(NRS·호흡수)을 남깁니다.'
    },
    {
      id: 'r-fall', cc: '낙상, 우측 고관절 통증', cat: '낙상', title: 'BR 중 화장실 이동하다 낙상 — 보고서 작성',
      ward: '62병동', sex: 'F', age: [74, 88], dx: '뇌경색 후유증', allergy: '없음', doctor: '정민수', nurse: '김간호',
      dates: ['2026-12-19', '2026-12-20'],
      vars: { sys: [140, 158], dia: [80, 92], hr: [88, 104], spo2: [94, 97], nrs: [5, 7] },
      entries: [
        { time: '22:10', focus: '낙상', note: 'BR 중 화장실 이동하려다 침대 옆 바닥에서 낙상함. LOC 명료. 우측 고관절 부위 통증을 호소함(NRS {{nrs}}점). BP {{bp}} mmHg, HR {{hr}}회/분, SpO2 {{spo2}}%.' },
        { time: '22:15', focus: '낙상', note: 'notified to Dr. {{doctor}} — hip X-ray order, acetaminophen 1T 650mg PO PRN 처방 받음. 침대 난간 올림, 호출벨 손 닿는 곳에 위치함. 낙상 보고서 작성함.' },
        { time: '23:00', focus: '낙상', note: '진통제 투여 후 NRS 3점으로 감소. X-ray상 골절 소견 없음. BR 유지하며 q1h 신경학적 사정 f/u 예정.' }
      ],
      abbrevs: [ { ab: 'BR', mean: 'bed rest (침상 안정)' }, { ab: 'LOC', mean: 'level of consciousness (의식 수준)' }, { ab: 'NRS', mean: 'numeric rating scale (숫자 통증평가척도)' }, { ab: 'notified to Dr.', mean: '담당 의사에게 보고함' }, { ab: 'f/u', mean: 'follow up (재사정·추적)' }, { ab: 'q1h', mean: 'every 1 hour (1시간마다)' } ],
      questions: [
        { type: '약어·기록 해석', q: '이 차팅에서 "BR"과 "LOC"의 의미로 가장 적절한 것은?',
          ok: ['BR = bed rest(침상 안정), LOC = level of consciousness(의식 수준)', 'BR은 침상 안정, LOC는 의식 수준을 뜻합니다.'],
          no: [['BR = bathroom rest(화장실 휴식), LOC = location(위치)', 'BR은 침상 안정(bed rest)을 뜻합니다.'], ['BR = blood routine(혈액검사), LOC = local(국소)', '낙상 기록 문맥에서 BR은 침상 안정을 뜻합니다.'], ['BR = breathing rate(호흡수), LOC = locked(잠김)', '호흡수는 RR로 씁니다.']], explain: 'BR(bed rest) 중 화장실 이동을 시도하다 낙상한 것이고, LOC(의식 수준)가 명료함을 기록했습니다.' },
        { type: '이상 징후·우선순위', q: '낙상 직후 이 차팅에서 확인·중재한 내용으로 가장 우선순위가 높은 것은?',
          ok: ['의식(LOC)·통증 부위·활력징후 확인 후 고관절 골절 의심으로 X-ray 의뢰 및 담당 의사 보고', '낙상 후에는 의식·손상 부위·V/S 확인과 골절·두부손상 배제를 위한 검사·보고가 우선입니다.'],
          no: [['낙상 사실은 기록만 하고 별도 사정이나 보고는 하지 않는다', '낙상 후 사정·보고·재발 방지 조치가 필요합니다.'], ['우측 고관절 통증은 노화 때문이라며 진통제 없이 관찰한다', 'NRS {{nrs}}점 통증과 골절 가능성에 대한 평가·중재가 필요합니다.'], ['환자를 바로 걷게 해서 상태를 확인한다', '골절·손상 가능성이 있어 BR 유지와 검사가 우선입니다.']], explain: '낙상 후에는 의식·통증 부위·V/S 확인 → 손상 평가(X-ray 등) → 보고 → 환경 정비·재발 방지 조치 순으로 기록합니다.' },
        { type: '누락·오류 찾기', q: '낙상 보고서에 추가로 기록해야 할 내용으로 가장 적절한 것은?',
          ok: ['낙상 직전 복용 약물(수면제·진정제 등)과 낙상 직전 행동·목격 여부 등 낙상 정황', '낙상 원인 분석과 재발 방지를 위해 직전 복용 약물·정황·목격 여부를 기록합니다.'],
          no: [['환자의 혈액형', '낙상 보고서의 핵심 정황과 관련이 없습니다.'], ['보호자의 직업', '낙상 원인·재발 방지와 무관합니다.'], ['병원의 진료과목 목록', '개인 낙상 기록과 관련이 없습니다.']], explain: '낙상 보고서에는 발생 시각·장소·정황, 직전 복용 약물(특히 수면제·진정제), 목격 여부, 손상 부위, 조치 내용을 구체적으로 기록합니다.' }
      ],
      explain: 'BR·LOC·NRS·q1h·notified to Dr.는 낙상 차팅에서 자주 쓰입니다. 낙상 후에는 의식·손상·V/S 확인, 영상검사 의뢰·보고, 난간·호출벨·바닥 정비, 낙상 보고서 작성을 남깁니다.'
    },
    {
      id: 'r-allergy', cc: '전신 두드러기, 가려움', cat: '약물 알레르기 반응', title: '항생제 IV 투여 후 전신 두드러기',
      ward: '52병동', sex: 'M', age: [38, 64], dx: '폐렴', allergy: '페니실린', doctor: '이지훈', nurse: '김간호',
      dates: ['2026-12-19', '2026-12-20'],
      vars: { hr: [96, 110], sys: [112, 126], dia: [70, 80], spo2: [94, 97], rr: [18, 22] },
      entries: [
        { time: '10:20', focus: '약물 반응', note: 'cefazolin IV 투여 15분 후 전신 두드러기·가려움을 호소함. BP {{bp}} mmHg, HR {{hr}}회/분, RR {{rr}}회/분, SpO2 {{spo2}}%. 천명음 없음.' },
        { time: '10:25', focus: '약물 반응', note: '즉시 cefazolin D/C 하고 notified to Dr. {{doctor}} — chlorpheniramine 1A 4mg IV stat order. 즉시 IV 투여함. V/S q15min f/u.' },
        { time: '10:50', focus: '약물 반응', note: '30분 후 두드러기 감소, 가려움 완화됨. s/p 약물 반응으로 allergy list에 cefazolin 등록함.' }
      ],
      abbrevs: [ { ab: 'D/C', mean: 'discontinue (중단)' }, { ab: 'notified to Dr.', mean: '담당 의사에게 보고함' }, { ab: 'stat', mean: 'immediately (즉시)' }, { ab: 'apply', mean: '적용하다 (바르다·붙이다)' }, { ab: 'q15min', mean: 'every 15 minutes (15분마다)' }, { ab: 'f/u', mean: 'follow up (재사정·추적)' }, { ab: 's/p', mean: 'status post (~ 후 상태)' } ],
      questions: [
        { type: '약어·기록 해석', q: '이 차팅에서 "D/C"와 "stat"의 의미로 가장 적절한 것은?',
          ok: ['D/C = discontinue(중단), stat = immediately(즉시)', '약물 반응 시 D/C는 해당 약물 중단, stat은 즉시 시행을 뜻합니다.'],
          no: [['D/C = discharge(퇴원), stat = statistics(통계)', '여기서 D/C는 cefazolin 중단을 뜻합니다.'], ['D/C = dressing change(드레싱 교환), stat = stable(안정)', '약물 투여 직후 반응 기록이므로 D/C는 중단입니다.'], ['D/C = double check(이중 확인), stat = status(상태)', '문맥상 cefazolin을 중단(D/C)하고 chlorpheniramine을 즉시(stat) 투여했습니다.']], explain: 'D/C는 문맥에 따라 중단(discontinue) 또는 퇴원(discharge)을 뜻합니다. 여기서는 "cefazolin D/C"이므로 중단입니다.' },
        { type: '이상 징후·우선순위', q: 'cefazolin IV 투여 후 전신 두드러기·가려움이 나타났을 때 가장 우선적인 간호는?',
          ok: ['즉시 투여를 중단하고 기도·호흡 상태와 생징후를 확인한 뒤 담당 의사에게 보고, 에피네프린 등 응급 약물 준비', '약물 알레르기 반응은 기도 폐쇄·아나필락시스로 진행할 수 있어 중단·기도 확인·보고·응급 준비가 우선입니다.'],
          no: [['두드러기가 가라앉을 때까지 같은 속도로 투여를 계속한다', '원인 약물 투여를 지속하면 아나필락시스로 악화될 수 있습니다.'], ['항히스타민제만 주고 호흡·혈압은 확인하지 않는다', '기도·호흡·생징후 확인이 우선입니다.'], ['다음 투약 때 반으로 줄여 투여한다', '알레르기 약물은 재투여하지 않습니다.']], explain: '투여 중단 → 기도/호흡/V/S 확인 → 보고 → 에피네프린 등 응급 처치 준비 순으로 대응합니다. 천명음·혈압 저하가 없더라도 면밀히 관찰합니다.' },
        { type: '누락·오류 찾기', q: '이 차팅에서 보완이 필요한 내용으로 가장 적절한 것은?',
          ok: ['두드러기의 범위·정도와 이전 알레르기 병력(같은 약물 반응 여부) 확인 기록이 부족하다', '알레르기 반응은 범위·정도와 과거 병력을 확인해 재발 방지에 활용해야 합니다.'],
          no: [['투여한 약물 이름이 없다', 'cefazolin이 기록되어 있습니다.'], ['담당 의사 보고가 없다', '10:25 notified to Dr. 기록이 있습니다.'], ['해당 약물에 대한 알레르기 등록이 없다', '10:50 allergy list에 cefazolin 등록함이 기록되어 있습니다.']], explain: '약물명·보고·알레르기 등록은 기록되어 있습니다. 발진의 범위·정도와 이전 알레르기 병력 확인을 보완하면 좋습니다.' }
      ],
      explain: 'D/C·stat·q15min·s/p·apply는 투약 반응 차팅에서 자주 쓰입니다. 약물 알레르기 반응 시에는 즉시 중단, 기도·생징후 확인, 보고, 응급 약물 준비, 알레르기 등록까지 이어져야 합니다.'
    },
    {
      id: 'r-hypo', cc: '손 떨림, 식은땀, 허기', cat: '저혈당', title: 'BST {{bst}} mg/dL — 15g 당질 후 재측정',
      ward: '42병동', sex: 'F', age: [58, 80], dx: '제2형 당뇨병', allergy: '없음', doctor: '한지원', nurse: '김간호',
      dates: ['2026-12-19', '2026-12-20'],
      vars: { bst: [44, 58], bst2: [78, 96], hr2: [76, 88], sys: [104, 118], dia: [64, 76], spo2: [95, 98] },
      entries: [
        { time: '07:40', focus: '저혈당', note: '손 떨림·식은땀·허기를 호소함. BST {{bst}} mg/dL 측정됨. 의식 명료, 연하 가능. HR {{hr2}}회/분, BP {{bp}} mmHg, SpO2 {{spo2}}%.' },
        { time: '07:45', focus: '저혈당', note: '15g 당질 제공함. 15분 후 재측정 BST {{bst2}} mg/dL. notified to Dr. {{doctor}} — ac insulin 보류 order 받음.' },
        { time: '08:10', focus: '저혈당', note: '증상 호전되고 HR {{hr2}}회/분 안정됨. 식사 후 인슐린 투여 예정. 저혈당 증상 시 즉시 알리도록 교육함.' }
      ],
      abbrevs: [ { ab: 'BST', mean: 'blood sugar test (간이혈당측정)' }, { ab: 'notified to Dr.', mean: '담당 의사에게 보고함' }, { ab: 'ac', mean: 'before meals (식전)' }, { ab: 'order', mean: '처방·지시' }, { ab: 'f/u', mean: 'follow up (재사정·추적)' } ],
      questions: [
        { type: '약어·기록 해석', q: '"BST {{bst}} mg/dL"과 "ac insulin 보류 order"의 의미로 가장 적절한 것은?',
          ok: ['간이혈당이 {{bst}} mg/dL로 낮아 식전(ac) 인슐린을 보류하라는 지시를 받은 것', 'BST는 간이혈당, ac는 식전(before meals)을 뜻합니다.'],
          no: [['혈액검사 결과가 정상이라 식전 인슐린을 증량한 것', '{{bst}} mg/dL은 저혈당 범위로 인슐린 보류가 맞습니다.'], ['식후(pc) 혈당이 높아 인슐린을 추가한 것', 'ac는 식전을 뜻하며 저혈당이라 보류했습니다.'], ['혈압(BST)이 낮아 수액을 중단한 것', 'BST는 혈압이 아니라 간이혈당(blood sugar test)입니다.']], explain: 'BST = blood sugar test(간이혈당), ac = before meals(식전)입니다. BST {{bst}} mg/dL는 저혈당(70 mg/dL 미만) 범위입니다.' },
        { type: '이상 징후·우선순위', q: '이 차팅에서 시행된 저혈당 대응으로 가장 적절한 평가는?',
          ok: ['의식 명료·연하 가능 확인 후 15g 당질 제공, 15분 후 재측정 {{bst2}} mg/dL로 상승 확인 → 적절하다', '의식이 있는 저혈당은 15g 당질 → 15분 후 재측정이 기본입니다.'],
          no: [['저혈당에서는 인슐린을 먼저 투여하는 것이 원칙이다', '저혈당에서는 인슐린을 보류해야 합니다.'], ['의식 확인 없이 바로 경구 당질을 먹였다는 점이 문제다', '의식·연하 가능을 확인한 후 제공하여 적절합니다.'], ['혈당이 다시 오를 때까지 아무것도 주지 않고 기다리는 것이 맞다', '즉시 15g 당질을 제공해야 합니다.']], explain: '저혈당 대응은 의식·연하 확인 → 15g 당질 → 15분 후 재측정 → 필요 시 반복·보고 순서입니다. 기록에서도 이 순서가 잘 지켜졌습니다.' },
        { type: '누락·오류 찾기', q: '이 기록에서 보완가 필요한 부분은?',
          ok: ['의사에게 보고한 시각과 구체적 보고 내용(BST {{bst}}·증상)을 기록에 함께 남기는 것이 좋다', '보고는 시각·대상·내용을 함께 적어야 인수인계가 명확합니다.'],
          no: [['재측정 혈당이 기록되어 있지 않다', '15분 후 재측정 BST {{bst2}} mg/dL가 기록되어 있습니다.'], ['저혈당 증상이 기록되어 있지 않다', '손 떨림·식은땀·허기 호소가 기록되어 있습니다.'], ['인슐린 보류 지시가 기록되어 있지 않다', 'ac insulin 보류 order가 기록되어 있습니다.']], explain: '증상·측정값·재측정·보류 지시는 모두 기록되어 있습니다. 다만 "notified to Dr." 문장에 보고 시각과 보고한 구체적 수치·증상을 함께 적으면 더 명확합니다.' }
      ],
      explain: 'BST·ac·pc·order 약어를 익혀 두세요. 저혈당(70 mg/dL 미만)은 의식·연하 확인 → 15g 당질 → 15분 후 재측정, 의식 저하 시 경구 금지·정맥 포도당·의사 호출이 원칙입니다.'
    },
    {
      id: 'r-dyspnea', cc: '호흡곤란', cat: '호흡곤란·저산소', title: 'SpO2 낮아진 COPD 환자 — 반좌위·산소 적용',
      ward: '72병동', sex: 'M', age: [64, 84], dx: 'COPD 악화', allergy: '없음', doctor: '최윤호', nurse: '김간호',
      dates: ['2026-12-19', '2026-12-20'],
      vars: { spo2: [84, 88], rr: [26, 32], hr: [104, 118], sys: [132, 148], dia: [78, 90], spo2b: [91, 94], rrb: [20, 24] },
      entries: [
        { time: '03:15', focus: '호흡곤란', note: '"숨이 차다"며 호흡곤란을 호소함. SpO2 {{spo2}}%, RR {{rr}}회/분, HR {{hr}}회/분, BP {{bp}} mmHg. 보조호흡근 사용, 입술 청색증 관찰됨.' },
        { time: '03:20', focus: '호흡곤란', note: '반좌위 유지하고 notified to Dr. {{doctor}} — O2 2L/min NC order. apply 함. 흡인 준비함.' },
        { time: '03:40', focus: '호흡곤란', note: '재측정 SpO2 {{spo2b}}%, RR {{rrb}}회/분. 청색증 소실, 호흡곤란 완화됨. q1h f/u 예정.' }
      ],
      abbrevs: [ { ab: 'NC', mean: 'nasal cannula (비강 캐뉼라)' }, { ab: 'O2', mean: 'oxygen (산소)' }, { ab: 'apply', mean: '적용하다 (붙이다·대다)' }, { ab: 'notified to Dr.', mean: '담당 의사에게 보고함' }, { ab: 'q1h', mean: 'every 1 hour (1시간마다)' } ],
      questions: [
        { type: '약어·기록 해석', q: '"O2 2L/min NC apply"의 의미로 가장 적절한 것은?',
          ok: ['산소를 분당 2L 속도로 비강 캐뉼라를 통해 적용함', 'O2 = 산소, 2L/min = 유량, NC = 비강 캐뉼라(nasal cannula)입니다.'],
          no: [['산소 마스크로 2L를 20분간 적용함', 'NC는 비강 캐뉼라를 뜻하며 분당 유량입니다.'], ['2L의 수액을 정맥으로 주입함', 'O2는 산소를 뜻합니다.'], ['2% 농도의 산소를 1분간 적용함', 'L/min은 분당 리터 유량입니다.']], explain: 'NC(nasal cannula)는 비강 캐뉼라로, "O2 2L/min NC"는 분당 2L 산소를 비강 캐뉼라로 적용한다는 뜻입니다.' },
        { type: '이상 징후·우선순위', q: '이 차팅에서 가장 우선적으로 시행된 간호와 그 이유로 적절한 것은?',
          ok: ['SpO2 {{spo2}}%·RR {{rr}}회/분·보조호흡근·청색증은 심한 저산소 신호로, 반좌위·산소 적용과 의사 보고가 우선이다', 'SpO2 90% 미만과 청색증·보조호흡근 사용은 즉각 산소·체위·보고가 필요한 응급 신호입니다.'],
          no: [['SpO2 {{spo2}}%는 경한 저산소이므로 관찰만 하면 된다', '90% 미만은 심한 저산소로 즉시 중재가 필요합니다.'], ['청색증은 추위 때문일 수 있으니 담요만 덮는다', '호흡곤란·저산소와 동반된 청색증은 응급 소견입니다.'], ['산소는 의사 보고 없이 고유량으로 최대한 올린다', '처방·보고 후 적절한 유량을 적용해야 합니다.']], explain: 'SpO2 84~88%(90% 미만), RR 26~32회/분, 보조호흡근·청색증은 즉시 반좌위·산소·보고가 필요한 응급 저산소 신호입니다.' },
        { type: '누락·오류 찾기', q: '이 차팅에서 보완이 필요한 부분으로 가장 적절한 것은?',
          ok: ['산소 적용 전후 호흡음(천명음·수포음)과 흡인 필요 여부에 대한 사정 결과 기록이 부족하다', '호흡곤란 환자는 호흡음·객담·흡인 여부 사정을 함께 기록해야 합니다.'],
          no: [['산소 유량과 전달 방법이 기록되어 있지 않다', 'O2 2L/min NC가 기록되어 있습니다.'], ['재측정 산소포화도가 없다', '03:40 재측정 SpO2 {{spo2b}}%가 기록되어 있습니다.'], ['의사에게 보고한 사실이 없다', '03:20 notified to Dr. 기록이 있습니다.']], explain: '산소 유량·전달 방법·재측정·보고는 기록되어 있습니다. 호흡음과 흡인 필요 여부 사정을 추가하면 호흡곤란 원인 파악에 도움이 됩니다.' }
      ],
      explain: 'O2·NC·apply·q1h 약어를 익히세요. SpO2 90% 미만 + 청색증 + 보조호흡근은 응급 저산소로 반좌위·처방 산소·의사 보고가 우선이며, COPD 환자는 목표 SpO2(보통 88~92%)를 고려합니다.'
    },
    {
      id: 'r-io', cc: '양측 발목 부종, 체중 증가', cat: 'I/O 불균형·핍뇨', title: '24시간 I/O 음의 균형 — 부종·체중 증가',
      ward: '62병동', sex: 'M', age: [62, 82], dx: '급성 신손상', allergy: '없음', doctor: '문태희', nurse: '김간호',
      dates: ['2026-12-19', '2026-12-20'],
      vars: { intake: [900, 1250], output: [280, 430], sys: [142, 158], dia: [78, 90], hr: [76, 92], wt: [2.5, 3.5] },
      entries: [
        { time: '18:00', focus: 'I/O 불균형', note: '24시간 I/O 정리 — intake {{intake}}mL, output {{output}}mL (Foley). 양측 발목 함요성 부종(+, +), 체중 {{wt}}kg 증가 확인됨. BP {{bp}} mmHg, HR {{hr}}회/분.' },
        { time: '18:10', focus: 'I/O 불균형', note: 'notified to Dr. {{doctor}} — furosemide 1A 20mg IV stat 처방 및 IVS 속도 조절 order. apply 함. 다음 24시간 I/O 정밀 기록 지시받음.' },
        { time: '다음날 08:00', focus: 'I/O 불균형', note: 'output 620mL로 증가, 발목 부종(+) 감소됨. I/O·체중 qd 기록 f/u.' }
      ],
      abbrevs: [ { ab: 'I/O', mean: 'intake & output (입출량)' }, { ab: 'IVS', mean: 'intravenous solution (정맥 수액)' }, { ab: 'notified to Dr.', mean: '담당 의사에게 보고함' }, { ab: 'apply', mean: '적용하다 (바르다·적용)' }, { ab: 'qd', mean: 'quaque die (매일 1회)' }, { ab: 'f/u', mean: 'follow up (재사정·추적)' }, { ab: 'Foley', mean: 'Foley catheter (유치도뇨관)' } ],
      questions: [
        { type: '약어·기록 해석', q: '이 차팅에서 "I/O"와 "IVS"의 의미로 가장 적절한 것은?',
          ok: ['I/O = intake & output(입출량), IVS = intravenous solution(정맥 수액)', 'I/O는 섭취량과 배설량, IVS는 정맥으로 주는 수액을 뜻합니다.'],
          no: [['I/O = in & out of bed(기상·와상), IVS = intravenous set(수액세트)', 'I/O는 입출량 기록을 뜻합니다.'], ['I/O = infection & organism(감염·균주), IVS = invasive ventilation support', '문맥상 I/O는 섭취량·배설량 정리입니다.'], ['I/O = initial observation(초기 관찰), IVS = intervascular shunt', '수액 속도 조절(IVS)과 함께 쓰여 입출량·정맥수액으로 해석합니다.']], explain: 'I/O = intake & output(입출량), IVS = intravenous solution(정맥 수액)입니다. 24시간 I/O 정리 후 수액 속도를 조절(IVS 조절)했다는 기록입니다.' },
        { type: '이상 징후·우선순위', q: 'intake {{intake}}mL, output {{output}}mL, 함요성 부종(+, +), 체중 {{wt}}kg 증가 소견에 대한 해석으로 가장 적절한 것은?',
          ok: ['배설량이 섭취량보다 적어 체액 저류(음의 균형)가 의심되므로 I/O·체중·부종을 수치로 기록하고 보고해 이뇨제·수액 조절을 확인한다', 'I/O 음의 균형과 부종·체중 증가는 체액 저류/핍뇨를 시사해 보고·수치 기록·처치 확인이 필요합니다.'],
          no: [['output이 {{output}}mL이므로 소변량이 정상보다 많아 탈수이다', '섭취량보다 배설량이 적어 핍뇨·체액 저류가 우려됩니다.'], ['체중이 {{wt}}kg 늘었으므로 부종은 없다는 뜻이다', '체중 증가와 함요성 부종은 체액 저류를 의미합니다.'], ['I/O는 정상 범위이므로 별도 보고가 필요 없다', '섭취와 배설의 차가 크고 부종·체중 증가가 있어 보고가 필요합니다.']], explain: 'intake {{intake}}mL > output {{output}}mL로 배설이 적고, 함요성 부종(+, +)과 체중 {{wt}}kg 증가는 체액 저류·핍뇨를 시사합니다.' },
        { type: '누락·오류 찾기', q: '이 차팅에서 추가로 사정·기록하면 좋은 항목은?',
          ok: ['소변의 색·성상과 호흡곤란·호흡음·SpO2 등 수액 과다(폐부종)를 시사하는 증상 사정 기록', '체액 저류 환자는 소변 성상과 호흡기 증상(수액 과다) 사정을 함께 기록해야 합니다.'],
          no: [['환자의 키', '체액 균형 평가와 직접 관련이 적습니다.'], ['병실 창문 방향', '임상 기록과 무관합니다.'], ['보호자의 연락처', '간호기록과 무관합니다.']], explain: '체액 저류가 의심되면 소변 색·성상과 함께 호흡곤란·SpO2·흡기 수포음 등 수액 과다 증상을 확인·기록합니다.' }
      ],
      explain: 'I/O·IVS·qd·Foley 약어를 익히세요. 입출량은 mL로 정확히 적고, 부종(함요성 정도)과 체중 변화를 수치로 남기며, 보고 후 이뇨제·수액 조절 지시를 확인합니다.'
    },
    {
      id: 'r-foley', cc: '요정체', cat: '유치도뇨', title: 'Foley catheter 삽입 — 소변량·고정 기록',
      ward: '52병동', sex: 'M', age: [60, 84], dx: '요정체', allergy: '없음', doctor: '김도현', nurse: '김간호',
      dates: ['2026-12-19', '2026-12-20'],
      vars: { vol: [420, 560], fr: [14, 18], bal: [10, 10] },
      entries: [
        { time: '11:00', focus: '요정체', note: '요정체로 Foley catheter {{fr}}Fr 삽입 시행. 소변 {{vol}}mL (담황색, 맑음) 배출됨.' },
        { time: '11:15', focus: '요정체', note: '멸균증류수 {{bal}}mL로 풍선 주입 후 저항 없이 고정됨. 배액백을 침대 높이 아래에 위치함. notified to Dr. {{doctor}}.' },
        { time: '11:30', focus: '요정체', note: '삽입 후 통증·불편감 없음. Foley 유지 중이며 q8h 소변량·성상 check 및 f/u 예정.' }
      ],
      abbrevs: [ { ab: 'Foley', mean: 'Foley catheter (유치도뇨관)' }, { ab: 'Fr', mean: 'French (카테터 굵기 단위)' }, { ab: 'notified to Dr.', mean: '담당 의사에게 보고함' }, { ab: 'q8h', mean: 'every 8 hours (8시간마다)' }, { ab: 'check', mean: '확인·사정' }, { ab: 'f/u', mean: 'follow up (재사정·추적)' } ],
      questions: [
        { type: '약어·기록 해석', q: '"Foley catheter {{fr}}Fr"과 "q8h check"의 의미로 가장 적절한 것은?',
          ok: ['굵기 {{fr}}Fr인 유치도뇨관(Foley)을 삽입하고, 8시간마다 소변량·성상을 확인함', 'Fr은 카테터 굵기(French), q8h는 8시간마다를 뜻합니다.'],
          no: [['16시간마다 Foley를 교체함', 'q8h는 8시간마다 확인한다는 뜻입니다.'], ['{{fr}}mL의 소변을 8시간마다 빼냄', 'Fr은 부피가 아니라 카테터 굵기 단위입니다.'], ['Foley를 8시간 동안 잠가 둠', 'q8h check는 8시간마다 확인하는 것입니다.']], explain: 'Fr(French)는 카테터 굵기 단위이고, q8h는 8시간마다를 뜻합니다. Foley catheter {{fr}}Fr을 삽입하고 q8h로 소변량·성상을 확인합니다.' },
        { type: '이상 징후·우선순위', q: '이 차팅에서 Foley 삽입 직후 확인해야 할 사항으로 가장 적절한 것은?',
          ok: ['배출 소변의 양({{vol}}mL)·색(담황색)·성상(맑음)과 풍선 고정 상태, 배액백 위치(침대 높이 아래)·배액관 꺾임 여부를 확인한다', '도뇨 후에는 소변의 양·색·성상과 고정·배액 상태를 확인해야 합니다.'],
          no: [['소변은 버리고 양은 기록하지 않는다', '소변량과 성상은 필수 기록입니다.'], ['배액백을 침대 위 높은 곳에 올려 둔다', '배액백은 방광·침대 높이보다 아래에 두어야 합니다.'], ['삽입 후에는 요의·통증을 확인하지 않는다', '삽입 후 통증·불편감·요의 확인이 필요합니다.']], explain: '도뇨 후에는 소변량·색·성상을 확인하고, 풍선 고정·배액백 위치·배액관 폐색 여부를 사정합니다.' },
        { type: '누락·오류 찾기', q: '이 차팅에서 보완이 필요한 부분은?',
          ok: ['카테터 삽입일(날짜) 및 라텍스 알레르기 확인 여부를 기록에 남기는 것이 좋다', '유치도뇨관은 삽입일과 재질(라텍스) 알레르기 확인이 중요합니다.'],
          no: [['카테터 굵기({{fr}}Fr)가 기록되어 있지 않다', '{{fr}}Fr이 기록되어 있습니다.'], ['풍선 주입액이 기록되어 있지 않다', '멸균증류수 {{bal}}mL가 기록되어 있습니다.'], ['소변 색·성상이 기록되어 있지 않다', '담황색·맑음이 기록되어 있습니다.']], explain: '굵기·풍선 주입액·소변 성상은 기록되어 있습니다. 카테터 삽입일(교환 주기 판단)과 라텍스 알레르기 확인 여부를 남기면 좋습니다.' }
      ],
      explain: 'Foley·Fr·q8h 약어를 익히세요. 유치도뇨 후에는 소변량·색·성상, 풍선 주입액(멸균증류수), 배액백 위치(침대 아래), 삽입일·라텍스 알레르기 확인을 기록합니다.'
    },
    {
      id: 'r-transfusion', cc: '오한, 몸 떨림, 발열', cat: '수혈 반응', title: 'PRC 수혈 15분 후 오한·발열 — 중단·보고',
      ward: '82병동', sex: 'F', age: [50, 78], dx: '빈혈(Hb 7.2)', allergy: '없음', doctor: '오세진', nurse: '김간호',
      dates: ['2026-12-19', '2026-12-20'],
      vars: { bt: [38.4, 39.0], hr: [110, 124], sys: [100, 112], dia: [60, 70], spo2: [93, 96], bt2: [37.2, 37.8] },
      entries: [
        { time: '15:30', focus: '수혈 반응', note: 'PRC 1단위 수혈 시작 15분 후 오한·몸 떨림을 호소함. BT {{bt}}℃, HR {{hr}}회/분, BP {{bp}} mmHg, SpO2 {{spo2}}%.' },
        { time: '15:35', focus: '수혈 반응', note: '즉시 수혈 중단, 수혈세트 NS로 교체함. notified to Dr. {{doctor}} — 혈액백·세트 반납, acetaminophen 1T 650mg PO PRN order. 수혈 부작용 보고서 작성함.' },
        { time: '16:10', focus: '수혈 반응', note: '해열제 투여 30분 후 BT {{bt2}}℃ 하강, 오한 완화됨. HR 94회/분 안정. f/u 예정.' }
      ],
      abbrevs: [ { ab: 'PRC', mean: 'packed red cells (농축적혈구)' }, { ab: 'NS', mean: 'normal saline (생리식염수, 0.9% NaCl)' }, { ab: 'notified to Dr.', mean: '담당 의사에게 보고함' }, { ab: 'PO', mean: 'per os (경구 투여)' }, { ab: 'f/u', mean: 'follow up (재사정·추적)' } ],
      questions: [
        { type: '약어·기록 해석', q: '이 차팅에서 "PRC"와 "NS"의 의미로 가장 적절한 것은?',
          ok: ['PRC = packed red cells(농축적혈구), NS = normal saline(생리식염수)', '수혈 기록에서 PRC는 농축적혈구, NS는 생리식염수(0.9% NaCl)를 뜻합니다.'],
          no: [['PRC = platelet rich concentrate(혈소판), NS = nutrition solution(영양액)', 'PRC 1단위 수혈은 농축적혈구 수혈을 뜻합니다.'], ['PRC = plasma replacement complex(혈장), NS = narcotic solution', 'PRC는 농축적혈구입니다.'], ['PRC = packed red cell이 아니라 blood culture, NS = nerve stimulator', '수혈 기록 문맥에서 PRC는 농축적혈구입니다.']], explain: 'PRC = packed red cells(농축적혈구), NS = normal saline(0.9% 생리식염수)입니다. 수혈 반응 시 수혈세트를 NS로 교체하는 것이 표준입니다.' },
        { type: '이상 징후·우선순위', q: '수혈 시작 15분 후 오한·발열(BT {{bt}}℃)이 발생했을 때 가장 적절한 대응은?',
          ok: ['즉시 수혈을 중단하고 생리식염수(NS)로 정맥로를 유지하며 V/S 확인·담당 의사 보고·혈액백 반납 후 부작용 보고서를 작성한다', '급성 수혈 반응 의심 시 중단·NS 유지·V/S·보고·혈액백 반납이 기본입니다.'],
          no: [['수혈 속도를 줄이고 30분 더 지켜보며 기다린다', '급성 수혈 반응은 즉시 중단해야 합니다.'], ['수혈백을 일반 의료폐기물로 바로 버린다', '검사 의뢰를 위해 혈액백·세트를 혈액은행에 반납해야 합니다.'], ['해열제를 임의로 투여하고 기록하지 않는다', '처방 확인·보고·기록이 필요합니다.']], explain: '수혈 반응이 의심되면 즉시 중단하고 정맥로는 생리식염수로 유지합니다. V/S 측정·보고·혈액백 반납·부작용 보고서 작성을 이어서 시행합니다.' },
        { type: '누락·오류 찾기', q: '이 차팅에서 보완이 필요한 부분으로 가장 적절한 것은?',
          ok: ['수혈 시작 전 기준 활력징후와 수혈 전 2인 대조(환자·혈액백) 기록이 차팅에 없다', '수혈 전 기준 V/S와 2인 대조는 수혈 반응 판정과 안전에 필수입니다.'],
          no: [['수혈 중단 사실이 기록되어 있지 않다', '15:35 즉시 수혈 중단이 기록되어 있습니다.'], ['혈액백 반납이 기록되어 있지 않다', '혈액백·세트 반납이 기록되어 있습니다.'], ['해열제 투여 후 체온 재측정이 없다', '16:10 재측정 BT {{bt2}}℃가 기록되어 있습니다.']], explain: '중단·NS 교체·반납·재측정 체온은 기록되어 있습니다. 수혈 전 기준 V/S와 2인 대조 확인 기록을 함께 남겨야 반응 판정과 안전 확인이 명확합니다.' }
      ],
      explain: 'PRC·NS·PO·notified to Dr. 약어를 익히세요. 급성 수혈 반응은 첫 15분에 가장 흔하며, 즉시 중단→NS 유지→V/S→보고→혈액백 반납→부작용 보고서 작성 순으로 기록합니다.'
    },
    {
      id: 'r-education', cc: '퇴원 교육(인슐린 자가주사)', cat: '퇴원 교육', title: 'd/c 전 당뇨 자가관리 교육 — 이해 확인',
      ward: '42병동', sex: 'M', age: [48, 70], dx: '제2형 당뇨병', allergy: '없음', doctor: '한지원', nurse: '김간호',
      dates: ['2026-12-19', '2026-12-20'],
      vars: { bst: [126, 184], dose: [6, 12] },
      entries: [
        { time: '16:00', focus: '교육', note: 'd/c 예정인 제2형 당뇨 환자·보호자에게 인슐린 펜 자가주사법 시범 보이고 환자가 직접 시행함. ac BST 측정 및 저혈당 15g 당질 대처 교육함.' },
        { time: '16:20', focus: '교육', note: 'qHS 발 관리(상처·색·온도 확인)와 약 복용 pc 복약 지도함. 환자·보호자가 핵심 내용을 다시 말해 이해 확인됨.' },
        { time: '16:35', focus: '교육', note: 'f/u 외래 일정 안내함. 궁금한 점 질문함.' }
      ],
      abbrevs: [ { ab: 'd/c', mean: 'discharge (퇴원)' }, { ab: 'ac', mean: 'before meals (식전)' }, { ab: 'pc', mean: 'after meals (식후)' }, { ab: 'qHS', mean: 'every hour of sleep (취침 전)' }, { ab: 'f/u', mean: 'follow up (재사정·추적)' }, { ab: 'BST', mean: 'blood sugar test (간이혈당측정)' } ],
      questions: [
        { type: '약어·기록 해석', q: '이 차팅에서 "d/c", "ac", "pc", "qHS"의 의미로 가장 적절한 것은?',
          ok: ['d/c = 퇴원(discharge), ac = 식전, pc = 식후, qHS = 취침 전', '퇴원 교육 문맥에서 d/c는 discharge, ac/pc는 식전·식후, qHS는 취침 전입니다.'],
          no: [['d/c = 중단(discontinue), ac = 식후, pc = 식전, qHS = 매시간', 'ac는 식전(before meals), pc는 식후(after meals)입니다.'], ['d/c = 드레싱 교환, ac = 활동, pc = 통증 조절, qHS = 4시간마다', '문맥상 퇴원 예정(d/c) 교육 기록입니다.'], ['d/c = 이중 확인, ac = 산소, pc = 경구, qHS = 하루 1회', '약어의 표준 의미와 맞지 않습니다.']], explain: 'ac(before meals)·pc(after meals)·qHS(hour of sleep)는 투약·교육 기록에서 자주 쓰입니다. d/c는 문맥에 따라 중단 또는 퇴원을 뜻합니다.' },
        { type: '이상 징후·우선순위', q: '이 퇴원 교육 차팅에서 가장 중요하게 확인된 요소는?',
          ok: ['환자·보호자가 직접 시행해 보고 핵심 내용을 다시 말해 이해를 확인한 것(되묻기·시범)', '교육은 시범·직접 수행·되묻기로 이해도를 확인하는 것이 핵심입니다.'],
          no: [['교육 시간이 35분으로 길지 않다는 점', '교육 효과는 시간보다 이해 확인이 중요합니다.'], ['보호자가 교육에 참여하지 않은 점', '기록에는 보호자에게도 교육하고 이해를 확인했다고 되어 있습니다.'], ['질문을 받지 않은 점', '16:35 궁금한 점 질문함이 기록되어 있습니다.']], explain: '퇴원 교육의 핵심은 시범→환자 직접 수행→되묻기로 이해를 확인하는 것입니다. 기록에 이 과정이 잘 나타나 있습니다.' },
        { type: '누락·오류 찾기', q: '이 차팅에서 보완이 필요한 부분은?',
          ok: ['인슐린의 구체적 처방 용량(단위)과 투여 시간·부위 순환 방법이 기록되어 있지 않다', '인슐린 자가주사 교육에는 처방 용량·투여 시각·부위 순환을 구체적으로 기록해야 합니다.'],
          no: [['저혈당 15g 당질 대처 교육이 기록되어 있지 않다', '저혈당 15g 당질 대처 교육이 기록되어 있습니다.'], ['발 관리 교육이 없다', 'qHS 발 관리 교육이 기록되어 있습니다.'], ['외래 일정 안내가 없다', 'f/u 외래 일정 안내가 기록되어 있습니다.']], explain: '교육 항목은 대부분 기록되어 있으나, 인슐린의 처방 용량(단위)·투여 시각(예: ac 30분 전)·부위 순환 등 구체적 수치를 함께 남기면 좋습니다.' }
      ],
      explain: 'ac·pc·qHS·d/c·f/u 약어를 익히세요. 퇴원 교육 차팅에는 대상(환자·보호자), 교육 내용, 시범·직접 수행, 되묻기 이해 확인, 추후 일정을 구체적으로 남깁니다.'
    },
    {
      id: 'r-chesttube', cc: '흉관 배액 증가(선홍색)', cat: '흉관 배액', title: '흉관 배액 선홍색 증가 — q1h 관찰',
      ward: '72병동', sex: 'M', age: [45, 72], dx: 's/p 우측 폐엽절제술', allergy: '없음', doctor: '최윤호', nurse: '김간호',
      dates: ['2026-12-19', '2026-12-20'],
      vars: { vol: [120, 180], hr: [104, 118], sys: [100, 112], dia: [60, 70], spo2: [93, 96] },
      entries: [
        { time: '05:00', focus: '흉관 배액', note: '우측 흉관(chest tube) 배액량이 1시간 동안 선홍색 {{vol}}mL로 증가함. BP {{bp}} mmHg, HR {{hr}}회/분, SpO2 {{spo2}}%.' },
        { time: '05:05', focus: '흉관 배액', note: 'notified to Dr. {{doctor}} — V/S 재측정, IVS 준비 order. 흉관 연결부 확인, 배액통 흉부 아래 위치 유지함.' },
        { time: '05:30', focus: '흉관 배액', note: '재측정 BP 100/62 mmHg, HR 110회/분. 선홍색 배액 지속되어 q1h 관찰 f/u 예정.' }
      ],
      abbrevs: [ { ab: 'q1h', mean: 'every 1 hour (1시간마다)' }, { ab: 'IVS', mean: 'intravenous solution (정맥 수액)' }, { ab: 'notified to Dr.', mean: '담당 의사에게 보고함' }, { ab: 'V/S', mean: 'vital signs (활력징후)' }, { ab: 'order', mean: '처방·지시' }, { ab: 'f/u', mean: 'follow up (재사정·추적)' } ],
      questions: [
        { type: '약어·기록 해석', q: '이 차팅에서 "q1h"와 "IVS 준비 order"의 의미로 가장 적절한 것은?',
          ok: ['1시간마다 관찰하고, 정맥 수액(IVS)을 준비하라는 지시를 받은 것', 'q1h는 1시간마다, IVS는 정맥 수액을 뜻합니다.'],
          no: [['1일 1회 관찰하고, 경구 수액을 준비하라는 뜻', 'q1h는 1시간마다(every 1 hour)입니다.'], ['4시간마다 관찰하고, 혈액 검사를 준비하라는 뜻', 'q1h는 1시간마다를 뜻합니다.'], ['수술 전 1시간 금식을 준비하라는 뜻', 'IVS는 정맥 수액(intravenous solution)입니다.']], explain: 'q1h = every 1 hour(1시간마다), IVS = intravenous solution(정맥 수액)입니다.' },
        { type: '이상 징후·우선순위', q: '흉관 배액이 선홍색 {{vol}}mL/hr로 증가하고 HR {{hr}}회/분일 때 가장 적절한 해석·중재는?',
          ok: ['활동성 출혈 가능성이 있어 즉시 담당 의사에게 보고하고, V/S 재측정·수액(IVS) 준비와 함께 흉관 연결부·배액통 위치를 확인한다', '시간당 흉관 배액 급증(특히 선홍색)과 빈맥은 출혈을 시사해 즉시 보고·V/S·수액 준비가 필요합니다.'],
          no: [['배액이 나오는 것은 정상이므로 기록만 하고 관찰한다', '선홍색 다량 배액은 출혈 신호일 수 있어 즉시 보고해야 합니다.'], ['흉관을 잠가(clamp) 출혈을 멈추게 한다', '흉관 임의 잠금은 기흉/긴장성 기흉 위험이 있어 의사 지시가 필요합니다.'], ['배액통을 침대 위로 올려 배액을 줄인다', '배액통은 항상 흉부보다 낮게 두어야 합니다.']], explain: '선홍색 다량 배액({{vol}}mL/hr)과 빈맥(HR {{hr}}회/분)은 활동성 출혈을 시사합니다. 즉시 보고·V/S 재측정·수액 준비·흉관 연결부/배액통 위치 확인이 필요합니다.' },
        { type: '누락·오류 찾기', q: '이 차팅에서 보완이 필요한 부분은?',
          ok: ['배액의 점도·응고 여부 등 세부 성상과 흉관 삽입 부위 피부(발적·삼출물·피하기종) 사정 기록이 부족하다', '흉관 관리 기록에는 배액 성상과 삽입 부위 피부 사정을 함께 남겨야 합니다.'],
          no: [['배액량과 색이 기록되어 있지 않다', '선홍색 {{vol}}mL가 기록되어 있습니다.'], ['의사 보고가 없다', '05:05 notified to Dr. 기록이 있습니다.'], ['재측정 활력징후가 없다', '05:30 재측정 BP·HR이 기록되어 있습니다.']], explain: '배액량·색·보고·재측정 V/S는 기록되어 있습니다. 배액의 점도/응고 여부와 흉관 삽입부 피부 사정(피하기종 등)을 추가하면 좋습니다.' }
      ],
      explain: 'q1h·IVS·order·notified to Dr. 약어를 익히세요. 흉관 배액은 시간당 mL와 색(선홍색/혈성)을 기록하고, 급증·빈맥 시 즉시 보고·V/S·수액 준비와 연결부·배액통 위치를 확인합니다.'
    },
    {
      id: 'r-suction', cc: '거친 호흡음, 기침, 분비물 증가', cat: '기관 내 흡인', title: 'E-tube 흡인 — 100% 산소화 후 15초 이내 시행',
      ward: 'ICU', sex: 'M', age: [44, 76], dx: '기관삽관·폐렴', allergy: '없음', doctor: '문태희', nurse: '김간호',
      dates: ['2026-12-19', '2026-12-20'],
      vars: { spo2: [90, 94], spo2b: [96, 99], vol: [8, 14], rr: [24, 30] },
      entries: [
        { time: '10:30', focus: '분비물', note: 'E-tube 유지 중 거친 호흡음·기침으로 분비물 증가. 흡인 전 SpO2 {{spo2}}%, RR {{rr}}회/분.' },
        { time: '10:33', focus: '분비물', note: '100% O2로 산소화 후 멸균 카테터로 15초 이내 기관 내 흡인(suction) 시행. 음압 100 mmHg. 노란색 점도 높은 분비물 {{vol}}mL 배출됨.' },
        { time: '10:36', focus: '분비물', note: '흡인 후 SpO2 {{spo2b}}%로 상승, 호흡음 거칠음 감소. 서맥·저산소 없음. 재증가 시 흡인하도록 f/u.' }
      ],
      abbrevs: [ { ab: 'E-tube', mean: 'endotracheal tube (기관내관·기관삽관 튜브)' }, { ab: 'suction', mean: '흡인' }, { ab: 'SpO2', mean: 'peripheral oxygen saturation (말초산소포화도)' }, { ab: 'RR', mean: 'respiratory rate (호흡수)' }, { ab: 'f/u', mean: 'follow up (재사정·추적)' } ],
      questions: [
        { type: '약어·기록 해석', q: '이 차팅에서 "E-tube"와 "100% O2로 산소화"의 의미로 가장 적절한 것은?',
          ok: ['기관내관(endotracheal tube)을 통해 100% 산소를 미리 불어넣어 산소화한 뒤 흡인했다는 뜻', 'E-tube는 기관내관이며, 흡인 전 100% 산소화는 저산소 예방을 위한 표준입니다.'],
          no: [['식도관(esophageal tube)으로 100% 산소를 공급했다는 뜻', 'E-tube는 기도(기관내관)를 뜻합니다.'], ['배액관(E-tube)을 100% 산소로 세척했다는 뜻', 'E-tube는 기관내관(endotracheal tube)입니다.'], ['산소를 100℃로 가열해 흡인했다는 뜻', '100% O2는 산소 농도(분율)를 뜻합니다.']], explain: 'E-tube = endotracheal tube(기관내관)입니다. 흡인 전 100% 산소화(preoxygenation)는 흡인 중 저산소를 예방하기 위한 표준 절차입니다.' },
        { type: '이상 징후·우선순위', q: '이 차팅에서 기관 내 흡인 시행 평가로 가장 적절한 것은?',
          ok: ['100% 산소화 후 15초 이내로 시행하고 음압 100 mmHg(성인 적정 범위 80~120)를 사용한 것은 적절하다', '흡인은 전 산소화·15초 이내·적정 음압(성인 80~120 mmHg)이 표준입니다.'],
          no: [['흡인은 한 번에 1분 이상 오래 시행하는 것이 효과적이다', '흡인은 15초 이내로 짧게 시행합니다.'], ['음압은 최대(200 mmHg 이상)로 높여야 한다', '과도한 음압은 점막 손상·출혈을 유발합니다.'], ['흡인 전 산소화는 생략해도 괜찮다', '흡인 전 100% 산소화로 저산소를 예방해야 합니다.']], explain: '100% 산소화 → 15초 이내 흡인 → 적정 음압(성인 80~120 mmHg)은 표준입니다. 노란색 점도 높은 분비물 {{vol}}mL를 배출하고 SpO2가 {{spo2b}}%로 상승했습니다.' },
        { type: '누락·오류 찾기', q: '이 차팅에서 보완이 필요한 부분은?',
          ok: ['흡인 전후 심박수·리듬 변화와 환자 반응(기침·불편감·청색증 등) 기록이 부족하다', '흡인 전후에는 심박수·리듬과 환자 반응(저산소·서맥 등)을 함께 사정·기록해야 합니다.'],
          no: [['분비물의 양·색·점도가 기록되어 있지 않다', '노란색 점도 높은 분비물 {{vol}}mL가 기록되어 있습니다.'], ['흡인 시간(15초 이내)과 음압이 없다', '15초 이내·음압 100 mmHg가 기록되어 있습니다.'], ['흡인 후 SpO2가 없다', '흡인 후 SpO2 {{spo2b}}%가 기록되어 있습니다.']], explain: '분비물 양·색·점도, 흡인 시간·음압, 후 SpO2는 기록되어 있습니다. 흡인 전후 심박수·리듬 변화와 환자 반응을 추가하면 좋습니다.' }
      ],
      explain: 'E-tube·suction·RR·SpO2 약어를 익히세요. 기관 내 흡인은 100% 산소화 → 15초 이내 → 적정 음압(성인 80~120 mmHg) 순으로 시행하고, 분비물 양·색·점도와 전후 SpO2를 기록합니다.'

    },
    {
      id: 'r-ngfeed', cc: '복부 팽만, 구토', cat: '위관영양', title: 'NG feeding 중 복부 팽만·구토 — 주입 중단',
      ward: '62병동', sex: 'F', age: [66, 86], dx: '뇌경색 후 연하곤란', allergy: '없음', doctor: '정민수', nurse: '김간호',
      dates: ['2026-12-19', '2026-12-20'],
      vars: { res: [60, 90], vol: [120, 170], hr: [84, 98] },
      entries: [
        { time: '12:40', focus: '복부 팽만', note: 'L-tube 유지 중 간헐적 위관영양({{vol}}mL) 주입 중 복부 팽만 증가, 토사물 올라옴. L-tube 위치 확인, 잔여량 {{res}}mL 측정됨.' },
        { time: '12:45', focus: '복부 팽만', note: '주입 중단·흡인·구강 간호 시행, 반좌위 유지함. notified to Dr. {{doctor}} — 주입 속도 감소, metoclopramide(prokinetic) 1A 10mg IV stat order 받아 적용함.' },
        { time: '13:10', focus: '복부 팽만', note: '주입 중단 후 구토 멈추고 복부 팽만 감소함. 다음 주입은 속도를 줄여 천천히 시행하도록 인계함.' }
      ],
      abbrevs: [ { ab: 'L-tube', mean: 'Levin tube (비위관)' }, { ab: 'prokinetic', mean: '위장관 운동 촉진제' }, { ab: 'notified to Dr.', mean: '담당 의사에게 보고함' }, { ab: 'order', mean: '처방·지시' }, { ab: 'apply', mean: '적용하다' }, { ab: 'residual', mean: '잔여량' } ],
      questions: [
        { type: '약어·기록 해석', q: '이 차팅에서 "L-tube"와 "prokinetic 약물"의 의미로 가장 적절한 것은?',
          ok: ['L-tube = Levin tube(비위관), prokinetic = 위장관 운동을 촉진하는 약물', 'L-tube는 비위관, prokinetic은 위장관 운동 촉진제를 뜻합니다.'],
          no: [['L-tube = 기관내관, prokinetic = 진통제', 'L-tube는 비위관(Levin tube)입니다.'], ['L-tube = 흉관, prokinetic = 이뇨제', '위관영양 기록이므로 L-tube는 비위관입니다.'], ['L-tube = 배액관, prokinetic = 항생제', 'prokinetic은 위장관 운동 촉진제입니다.']], explain: 'L-tube = Levin tube(비위관), prokinetic = 위장관 운동 촉진제입니다. 잔여량 {{res}}mL 확인 후 주입 속도 감소·운동 촉진제 처방을 받았습니다.' },
        { type: '이상 징후·우선순위', q: '위관영양 주입 중 복부 팽만과 토사물이 올라올 때 가장 우선적인 간호는?',
          ok: ['즉시 주입을 중단하고 흡인·구강 간호, 반좌위 유지로 흡인을 예방하며 잔여량 확인 후 담당 의사에게 보고한다', '주입 중 구토는 흡인성 폐렴 위험이 커 즉시 중단·흡인·반좌위·보고가 우선입니다.'],
          no: [['속도를 빠르게 해서 빨리 끝낸다', '빠른 주입은 구토·흡인 위험을 높입니다.'], ['구토를 멈추기 위해 L-tube를 잠가(clamp) 두고 그대로 둔다', '흡인·구강 간호와 보고가 우선입니다.'], ['복부 팽만은 정상 반응이므로 계속 주입한다', '팽만·구토는 주입 중단 사유입니다.']], explain: '주입 중 복부 팽만·구토 시 즉시 중단 → 흡인·구강 간호 → 반좌위 → 잔여량 확인 → 보고 순으로 시행합니다.' },
        { type: '누락·오류 찾기', q: '이 차팅에서 보완이 필요한 부분은?',
          ok: ['흡인성 폐렴 예방을 위한 흡인 후 호흡음·SpO2·체온 등 호흡기 사정 기록이 부족하다', '구토 후에는 흡인성 폐렴 징후(호흡음·SpO2·발열) 사정을 기록해야 합니다.'],
          no: [['잔여량 기록이 없다', '잔여량 {{res}}mL가 기록되어 있습니다.'], ['의사 보고가 없다', 'notified to Dr. {{doctor}}가 기록되어 있습니다.'], ['주입 중단 사실이 없다', '주입 중단·흡인·구강 간호가 기록되어 있습니다.']], explain: '잔여량·보고·중단 처치는 기록되어 있습니다. 구토 후 흡인성 폐렴 예방을 위한 호흡음·SpO2·체온 관찰을 덧붙이면 좋습니다.' }
      ],
      explain: 'L-tube·prokinetic·order 약어를 익히세요. 위관영양 중 복부 팽만·구토 시 즉시 주입 중단·흡인·구강 간호·반좌위 유지 후 잔여량과 사정 결과를 보고합니다.'
    },
    {
      id: 'r-bp', cc: '두통, 목 뻣뻣함', cat: '고혈압·두통', title: 'BP {{bp}} mmHg와 두통 — 보고·투약 후 재측정',
      ward: '42병동', sex: 'M', age: [48, 76], dx: '고혈압', allergy: '없음', doctor: '박서연', nurse: '김간호',
      dates: ['2026-12-19', '2026-12-20'],
      vars: { sys: [172, 186], dia: [94, 104], hr: [84, 98], sys2: [146, 158], dia2: [84, 92] },
      entries: [
        { time: '09:10', focus: '고혈압', note: '"머리가 지끈지끈 아프고 목이 뻣뻣하다"며 두통을 호소함. BP {{bp}} mmHg, HR {{hr}}회/분 측정됨.' },
        { time: '09:15', focus: '고혈압', note: 'notified to Dr. {{doctor}} — nifedipine 1C 10mg PO stat order. 투여함. BR 유지, 조명 낮추고 안정시킴.' },
        { time: '09:45', focus: '고혈압', note: '재측정 BP {{bp2}} mmHg로 감소, 두통 완화됨. q1h BP f/u 예정.' }
      ],
      abbrevs: [ { ab: 'BP', mean: 'blood pressure (혈압)' }, { ab: 'notified to Dr.', mean: '담당 의사에게 보고함' }, { ab: 'stat', mean: 'immediately (즉시)' }, { ab: 'BR', mean: 'bed rest (침상 안정)' }, { ab: 'q1h', mean: 'every 1 hour (1시간마다)' } ],
      questions: [
        { type: '약어·기록 해석', q: '"BP {{bp}} mmHg"의 해석으로 가장 적절한 것은?',
          ok: ['수축기 혈압 {{sys}} mmHg, 이완기 혈압 {{dia}} mmHg로 고혈압 범위이다', '혈압은 수축기/이완기 순으로 읽으며 {{sys}}/{{dia}} mmHg는 고혈압 범위입니다.'],
          no: [['수축기 {{dia}} mmHg, 이완기 {{sys}} mmHg이다', '앞의 숫자가 수축기({{sys}}), 뒤의 숫자가 이완기({{dia}})입니다.'], ['맥박이 {{sys}}회/분, 호흡이 {{dia}}회/분이다', 'BP는 혈압을 뜻합니다.'], ['정상 혈압이므로 추가 확인이 필요 없다', '{{sys}}/{{dia}} mmHg는 고혈압 범위로 평가가 필요합니다.']], explain: 'BP {{bp}} mmHg는 수축기 {{sys}}, 이완기 {{dia}} mmHg를 뜻하며 고혈압 범위입니다. 두통·목 뻣뻣함 같은 동반 증상이 있어 즉시 사정·보고가 필요합니다.' },
        { type: '이상 징후·우선순위', q: '두통과 BP {{bp}} mmHg 소견에 대한 가장 적절한 간호는?',
          ok: ['고혈압 위기 가능성으로 즉시 담당 의사에게 보고하고, BR·안정·조명 낮추기 후 처방 약물 투여, 30분 뒤 BP를 재측정한다', '고혈압 범위의 BP와 두통은 즉시 보고·안정·처방 투약·재측정이 필요합니다.'],
          no: [['두통은 흔한 증상이므로 BP를 다시 재지 않고 관찰만 한다', '고혈압과 동반된 두통은 즉시 평가·보고·재측정이 필요합니다.'], ['약 투여 후에는 BP를 재측정하지 않는다', '투여 후 BP와 증상 재사정이 반드시 필요합니다.'], ['환자를 화장실로 걸어 다니게 해 혈압을 내린다', 'BR 유지와 안정이 우선입니다.']], explain: '고혈압 범위 BP + 두통·목 뻣뻣함은 즉시 보고 후 안정·처방 약물(니페디핀 1C 10mg PO stat)·30분 후 재측정(BP {{bp2}} mmHg)이 적절한 순서입니다.' },
        { type: '누락·오류 찾기', q: '이 차팅에서 보완이 필요한 부분은?',
          ok: ['이전 기저 혈압과 현재 복용 중인 항고혈압제 확인 기록이 부족하다', '혈압 평가에는 기저 혈압과 복용 약물 확인이 함께 필요합니다.'],
          no: [['투여 약물의 이름과 용량이 없다', '니페디핀 1C 10mg PO stat가 기록되어 있습니다.'], ['재측정 혈압이 없다', '09:45 재측정 BP {{bp2}} mmHg가 기록되어 있습니다.'], ['의사 보고가 없다', '09:15 notified to Dr. 기록이 있습니다.']], explain: '약물·용량·경로, 보고, 재측정 BP는 기록되어 있습니다. 기저 혈압과 복용 중인 항고혈압제 확인을 추가하면 평가가 명확해집니다.' }
      ],
      explain: 'BP·stat·BR·q1h·notified to Dr. 약어를 익히세요. 고혈압 + 두통·목 뻣뻣함은 고혈압 위기 가능성으로 즉시 보고·안정·처방 투약·재측정으로 이어집니다.'
    },
    {
      id: 'r-delirium', cc: '지남력 저하, 초조', cat: '의식 변화·섬망', title: '야간 섬망 — 지남력 저하·초조와 안전간호',
      ward: '62병동', sex: 'M', age: [76, 90], dx: '경도 인지저하', allergy: '없음', doctor: '정민수', nurse: '김간호',
      dates: ['2026-12-19', '2026-12-20'],
      vars: { sys: [132, 148], dia: [78, 88], hr: [84, 98], spo2: [94, 98], bt: [36.6, 37.2] },
      entries: [
        { time: '02:20', focus: '섬망', note: '"여기가 어디지, 내 집에 가야 해"라며 침대에서 내려오려 함. 지남력 저하·초조 관찰됨. BP {{bp}} mmHg, HR {{hr}}회/분, BT {{bt}}℃, SpO2 {{spo2}}%.' },
        { time: '02:25', focus: '섬망', note: '곁에서 지지해 침대에 앉히고 호출벨 쥐여 줌. 난간 올리고 조명 켜 줌. notified to Dr. {{doctor}} — haloperidol 1A 0.5mg IM stat order 받아 투여함.' },
        { time: '02:55', focus: '섬망', note: '30분 후 진정되어 수면 취함. 낙상 없음. BR 유지·q1h 관찰 f/u 예정.' }
      ],
      abbrevs: [ { ab: '지남력', mean: '시간·장소·사람에 대한 인식' }, { ab: 'notified to Dr.', mean: '담당 의사에게 보고함' }, { ab: 'BR', mean: 'bed rest (침상 안정)' }, { ab: 'q1h', mean: 'every 1 hour (1시간마다)' }, { ab: 'order', mean: '처방·지시' }, { ab: 'f/u', mean: 'follow up (재사정·추적)' } ],
      questions: [
        { type: '약어·기록 해석', q: '"지남력 저하"와 환자의 "여기가 어디지, 내 집에 가야 해"라는 말이 의미하는 것은?',
          ok: ['시간·장소·사람에 대한 인식이 떨어져 현재 병원이라는 사실을 파악하지 못하는 섬망 양상', '지남력 저하는 시간·장소·사람에 대한 인식 저하로, 입원 중 섬망에서 흔히 나타납니다.'],
          no: [['환자가 병원을 정확히 인지하고 퇴원을 요청하는 정상 반응', '현재 위치를 파악하지 못하는 지남력 저하 소견입니다.'], ['혈압이 높아서 생긴 언어 장애(실어증)', '문장은 유창하며 장소 인식 저하가 핵심입니다.'], ['수면제를 복용해서 생긴 정상적인 수면 이야기', '야간에 침대에서 내려오려는 초조·지남력 저하는 섬망 평가가 필요합니다.']], explain: '지남력은 시간·장소·사람에 대한 인식입니다. "여기가 어디지"라며 침대에서 내려오려는 것은 지남력 저하·초조를 동반한 섬망 양상입니다.' },
        { type: '이상 징후·우선순위', q: '02:20 야간 섬망 소견에 대한 가장 적절한 간호는?',
          ok: ['곁에서 지지하고 난간·호출벨·조명 등 안전 조치로 낙상을 예방한 뒤, 담당 의사에게 보고하고 원인(감염·약물·전해질·요정체)을 사정한다', '섬망은 낙상 고위험 상태이므로 안전간호·보고·원인 사정이 우선입니다.'],
          no: [['환자를 억지로 눕히고 어둡게 해서 혼자 두게 한다', '곁에서 지지하고 안전 조치·관찰이 필요합니다.'], ['환자가 조용해질 때까지 병실 밖으로 나간다', '낙상·자상 방지를 위해 곁에서 관찰해야 합니다.'], ['섬망은 노인에게 정상이므로 기록하지 않는다', '의식 변화는 반드시 사정·보고·기록해야 합니다.']], explain: '야간 섬망에서는 안전 조치(난간·호출벨·조명·곁에서 지지)로 낙상을 예방하고, 보고 후 감염·약물·전해질 이상·요정체 등 유발 원인을 찾는 것이 중요합니다.' },
        { type: '누락·오류 찾기', q: '이 차팅에서 보완이 필요한 부분은?',
          ok: ['섬망 유발 원인을 찾기 위한 감염 지표(체온 외 CRP·소변 검사)·전해질·복용 약물·소변·배변 상태 사정 기록이 부족하다', '섬망은 감염·전해질 이상·약물·요정체 등 원인 사정이 필수입니다.'],
          no: [['활력징후가 기록되어 있지 않다', '02:20 BP·HR·BT·SpO2가 기록되어 있습니다.'], ['의사 보고가 없다', '02:25 notified to Dr. 기록이 있습니다.'], ['낙상 예방 조치가 없다', '곁에서 지지·호출벨·난간·조명 조치가 기록되어 있습니다.']], explain: 'V/S·보고·안전 조치·수면 확인은 기록되어 있습니다. 원인 감별을 위한 전해질·감염 지표·복용 약물·배뇨·배변 사정을 추가하면 좋습니다.' }
      ],
      explain: '지남력 저하·초조는 섬망의 핵심 신호입니다. 안전 조치(난간·호출벨·조명·곁에서 지지)→보고→원인 사정(감염·약물·전해질·요정체) 순으로 기록합니다.'
    },
    {
      id: 'r-cvc', cc: '정기 중심정맥관(CVC) 관리', cat: '중심정맥관(CVC) 관리', title: 'CVC 드레싱 교환·lumen flush·삽입 길이 확인',
      ward: 'ICU', sex: 'F', age: [48, 74], dx: '중심정맥관 유지(패혈증 의심)',
      allergy: '없음', doctor: '문태희', nurse: '김간호',
      dates: ['2026-12-19', '2026-12-20'],
      vars: { sys: [118, 132], dia: [70, 82], hr: [70, 86], bt: [36.5, 37.1] },
      entries: [
        { time: '10:00', focus: 'CVC 관리', note: 'CVC 삽입 부위 dressing change 시행. 삽입부위 발적·부종·삼출물 없음. 멸균 투명 드레싱 apply 함.' },
        { time: '10:10', focus: 'CVC 관리', note: 'CVC catheter 길이 확인 — 삽입 길이 15cm 유지. lumen 3개 — NS 10mL로 각 lumen flush 후 clamp 함. 통증·불편감 호소 없음.' },
        { time: '10:15', focus: 'CVC 관리', note: 'V/S BP {{bp}} mmHg, HR {{hr}}회/분, BT {{bt}}℃. f/u 예정.' }
      ],
      abbrevs: [ { ab: 'CVC', mean: 'central venous catheter (중심정맥관)' }, { ab: 'lumen', mean: '관강 (카테터 내부 통로)' }, { ab: 'flush', mean: '생리식염수 등으로 관강을 씻어내는 것' }, { ab: 'clamp', mean: '집게로 관을 잠금' }, { ab: 'NS', mean: 'normal saline (생리식염수)' }, { ab: 'apply', mean: '적용하다 (붙이다)' } ],
      questions: [
        { type: '약어·기록 해석', q: '이 차팅에서 "CVC", "lumen", "flush"의 의미로 가장 적절한 것은?',
          ok: ['CVC = central venous catheter(중심정맥관), lumen = 카테터 내부 통로(관강), flush = 관강을 씻어내는 것', 'CVC는 중심정맥관, lumen은 관강, flush는 관강 세척을 뜻합니다.'],
          no: [['CVC = 말초정맥관, lumen = 외부 고정구, flush = 약물 주입', 'CVC는 중심정맥관(central venous catheter)입니다.'], ['CVC = 기관내관, lumen = 풍선, flush = 흡인', '삽입 길이 15cm·lumen 3개는 중심정맥관 특성입니다.'], ['CVC = 유치도뇨관, lumen = 배액백, flush = 관장', 'CVC는 중심정맥관을 뜻합니다.']], explain: 'CVC = central venous catheter(중심정맥관), lumen = 관강(카테터 내부 통로), flush = 관강 세척입니다. 3개의 lumen 각각을 NS 10mL로 flush 후 clamp했습니다.' },
        { type: '이상 징후·우선순위', q: '이 CVC 관리 차팅에 대한 평가로 가장 적절한 것은?',
          ok: ['멸균 투명 드레싱으로 고정하고 삽입 길이(15cm)를 확인한 뒤 각 lumen을 NS로 flush·clamp한 것은 표준 관리에 맞다', '드레싱 교환·삽입 길이 확인·lumen별 flush/clamp는 CVC 표준 관리입니다.'],
          no: [['삽입 길이가 변했는지 확인하지 않아도 된다', '카테터 이동·이탈 확인을 위해 삽입 길이를 매번 확인해야 합니다.'], ['드레싱은 일반 거즈로만 하고 투명 드레싱은 쓰지 않는다', '감염 감시를 위해 멸균 투명 드레싱을 사용합니다.'], ['lumen은 사용하지 않는 것만 flush하면 된다', '모든 lumen을 정기적으로 flush·clamp합니다.']], explain: 'CVC 드레싱은 멸균 투명 드레싱으로 교환하고, 삽입 길이를 확인하며, 모든 lumen을 NS로 flush·clamp합니다.' },
        { type: '누락·오류 찾기', q: '이 차팅에서 보완이 필요한 부분은?',
          ok: ['CVC 삽입일과 다음 드레싱 교환 예정일이 기록되어 있지 않다', 'CVC 삽입일과 드레싱 교환 주기(예: 7일마다 또는 오염 시)를 기록해야 합니다.'],
          no: [['삽입 길이 확인 기록이 없다', '삽입 길이 15cm 유지가 기록되어 있습니다.'], ['삽입 부위 발적·부종 사정이 없다', '발적·부종·삼출물 없음이 기록되어 있습니다.'], ['활력징후가 없다', 'BP·HR·BT가 기록되어 있습니다.']], explain: '드레싱·삽입 길이·lumen flush·V/S는 기록되어 있습니다. CVC 삽입일과 다음 드레싱 교환 예정일을 남기면 감염 관리와 교환 주기 확인에 도움이 됩니다.' }
      ],
      explain: 'CVC·lumen·flush·clamp·NS 약어를 익히세요. CVC 관리는 멸균 투명 드레싱 교환, 삽입 길이 확인, lumen별 flush·clamp, 삽입부 감염 징후(발적·부종·삼출물)와 V/S·삽입일 기록이 핵심입니다.'
    },
    {
      id: 'r-insulin', cc: '몸이 나른함', cat: '고혈당·인슐린', title: 'ac BST {{bst}} mg/dL — 인슐린 SC 투여 후 재측정',
      ward: '42병동', sex: 'F', age: [52, 78], dx: '제2형 당뇨병', allergy: '없음', doctor: '한지원', nurse: '김간호',
      dates: ['2026-12-19', '2026-12-20'],
      vars: { bst: [248, 320], bst2: [168, 210], hr: [78, 92], sys: [122, 138], dia: [74, 86] },
      entries: [
        { time: '07:30', focus: '고혈당', note: 'ac BST {{bst}} mg/dL 측정됨. "어제 저녁부터 몸이 나른하다"고 호소함. BP {{bp}} mmHg, HR {{hr}}회/분.' },
        { time: '07:40', focus: '고혈당', note: 'notified to Dr. {{doctor}} — regular insulin 8 unit SC stat order 받아 복부에 피하주사 시행함. 30분 후 재측정 예정.' },
        { time: '08:10', focus: '고혈당', note: '재측정 BST {{bst2}} mg/dL로 하강. 증상 없음. pc insulin 투여 예정. 저혈당 증상 시 즉시 알리도록 교육함.' }
      ],
      abbrevs: [ { ab: 'BST', mean: 'blood sugar test (간이혈당측정)' }, { ab: 'ac', mean: 'before meals (식전)' }, { ab: 'pc', mean: 'after meals (식후)' }, { ab: 'SC', mean: 'subcutaneous (피하주사)' }, { ab: 'notified to Dr.', mean: '담당 의사에게 보고함' }, { ab: 'stat', mean: 'immediately (즉시)' } ],
      questions: [
        { type: '약어·기록 해석', q: '이 차팅에서 "SC"와 "ac BST"의 의미로 가장 적절한 것은?',
          ok: ['SC = subcutaneous(피하), ac BST = 식전 간이혈당 측정', 'SC는 피하주사, ac는 식전(before meals), BST는 간이혈당측정입니다.'],
          no: [['SC = 정맥(IV), ac BST = 식후 간이혈당', 'SC는 피하(subcutaneous), ac는 식전입니다.'], ['SC = 근육(IM), ac BST = 취침 전 혈당', 'SC는 피하를 뜻하며 ac는 식전입니다.'], ['SC = 경구(PO), ac BST = 공복 혈당만 측정', 'regular insulin SC는 피하주사를 뜻합니다.']], explain: 'SC = subcutaneous(피하), ac = before meals(식전), BST = blood sugar test(간이혈당측정)입니다. 식전 BST {{bst}} mg/dL로 높아 인슐린 8 unit SC를 복부에 투여했습니다.' },
        { type: '이상 징후·우선순위', q: 'ac BST {{bst}} mg/dL, "몸이 나른하다"는 소견에 대한 가장 적절한 간호는?',
          ok: ['고혈당으로 평가하고 담당 의사에게 보고해 처방 인슐린을 투여한 뒤 30분~1시간 후 재측정하며, 탈수·의식·호흡(케톤산증) 증상을 사정한다', '고혈당 + 나른함은 보고·인슐린 투여·재측정과 함께 탈수·의식·호흡 사정이 필요합니다.'],
          no: [['혈당이 높으니 인슐린을 의사 보고 없이 임의로 증량한다', '인슐린은 처방·보고 후 투여해야 합니다.'], ['혈당이 높을 때는 재측정이 필요 없다', '인슐린 투여 후 재측정으로 반응과 저혈당 여부를 확인해야 합니다.'], ['나른함은 수면 부족이므로 혈당과 무관하게 관찰만 한다', '고혈당과 동반된 증상으로 평가·보고가 필요합니다.']], explain: '고혈당({{bst}} mg/dL)과 나른함은 보고 후 처방 인슐린 투여·30분 후 재측정({{bst2}} mg/dL)으로 이어지며, 탈수·의식 변화·호흡 양상(케톤산증) 사정이 함께 필요합니다.' },
        { type: '누락·오류 찾기', q: '이 차팅에서 보완이 필요한 부분은?',
          ok: ['고혈당의 원인(식사·감염·인슐린 투약 누락·스트레스 등)을 확인한 기록이 부족하다', '고혈당 시에는 원인 사정(식사·감염·투약·스트레스 등)을 기록해야 재발을 예방할 수 있습니다.'],
          no: [['인슐린 용량과 경로가 없다', 'regular insulin 8 unit SC가 기록되어 있습니다.'], ['재측정 혈당이 없다', '08:10 재측정 BST {{bst2}} mg/dL가 기록되어 있습니다.'], ['의사 보고가 없다', '07:40 notified to Dr. 기록이 있습니다.']], explain: '용량·경로(SC)·재측정·보고는 기록되어 있습니다. 고혈당 원인(최근 식사·감염·투약 누락 등) 확인 기록을 보완하면 좋습니다.' }
      ],
      explain: 'SC·ac·pc·stat·BST 약어를 익히세요. 고혈당은 원인 사정 → 보고 → 처방 인슐린 투여 → 30분~1시간 후 재측정 → 저혈당 증상 교육 순으로 기록합니다.'
    },
    {
      id: 'r-obstetric', cc: '태동 감소', cat: '분만·태아심음', title: '태동 감소 — FHR 측정과 NST 시행',
      ward: '산과 4병동', sex: 'F', age: [24, 38], dx: '임신 38주', allergy: '없음', doctor: '오세진', nurse: '김간호',
      dates: ['2026-12-19', '2026-12-20'],
      vars: { fhr: [120, 152], fhr2: [122, 150], hr: [76, 92], sys: [112, 128], dia: [68, 80] },
      entries: [
        { time: '14:00', focus: '태아 상태', note: '분만 전 태아심음(FHR) {{fhr}}회/분 측정됨. 모체 BP {{bp}} mmHg, HR {{hr}}회/분. 태동 감소를 호소함.' },
        { time: '14:10', focus: '태아 상태', note: 'notified to Dr. {{doctor}} — NST 시행 order. 20분간 NST 모니터 적용함.' },
        { time: '14:35', focus: '태아 상태', note: 'NST 결과 reactive. FHR {{fhr2}}회/분 유지. 좌측위 유지·수분 섭취 격려함. f/u 예정.' }
      ],
      abbrevs: [ { ab: 'FHR', mean: 'fetal heart rate (태아심박수)' }, { ab: 'NST', mean: 'non-stress test (비수축검사·태아안녕검사)' }, { ab: 'reactive', mean: '반응형 (태아 안녕 양호)' }, { ab: 'notified to Dr.', mean: '담당 의사에게 보고함' }, { ab: 'f/u', mean: 'follow up (재사정·추적)' } ],
      questions: [
        { type: '약어·기록 해석', q: '이 차팅에서 "FHR"과 "NST"의 의미로 가장 적절한 것은?',
          ok: ['FHR = fetal heart rate(태아심박수), NST = non-stress test(비수축검사)', 'FHR은 태아심박수, NST는 태아 안녕 평가를 위한 비수축검사입니다.'],
          no: [['FHR = 모체 심박수, NST = 신경학적 검사', 'FHR은 fetal(태아) heart rate입니다.'], ['FHR = 자궁수축, NST = 경관 검사', 'FHR은 태아심박수입니다.'], ['FHR = 태동 횟수, NST = 초음파 검사', 'FHR은 태아심박수, NST는 태아안녕검사입니다.']], explain: 'FHR = fetal heart rate(태아심박수, 정상 110~160회/분), NST = non-stress test(비수축검사)입니다. 태동 감소 호소로 20분간 NST를 시행했습니다.' },
        { type: '이상 징후·우선순위', q: '임신 38주 환자가 태동 감소를 호소할 때 가장 적절한 간호는?',
          ok: ['즉시 태아심음을 재확인하고 담당 의사에게 보고해 NST 시행 등 태아 안녕 평가를 진행하며, 좌측위·수분 섭취를 돕는다', '태동 감소는 태아 저산소 신호일 수 있어 재확인·보고·NST·좌측위가 필요합니다.'],
          no: [['태동 감소는 말기가 되면 정상이므로 관찰만 한다', '태동 감소는 즉시 평가가 필요한 신호입니다.'], ['다음 정기 진료 때까지 기다리라고 안내한다', '즉시 태아심음 확인·보고·NST가 필요합니다.'], ['배를 세게 흔들어 태동을 유도한다', '세게 흔드는 것은 위험할 수 있어 의료진 평가가 우선입니다.']], explain: '태동 감소는 태아 안녕을 즉시 평가해야 하는 신호입니다. FHR 재확인·보고·NST 시행, 좌측위 유지·수분 섭취 격려가 적절합니다. NST reactive(반응형)는 태아 안녕이 양호함을 시사합니다.' },
        { type: '누락·오류 찾기', q: '이 차팅에서 보완이 필요한 부분은?',
          ok: ['FHR의 리듬(규칙성)과 자궁수축 횟수·간격 기록이 부족하다', '태아심음 기록에는 횟수·리듬과 자궁수축 정보를 함께 남겨야 합니다.'],
          no: [['태아심음 수치가 없다', 'FHR {{fhr}}회/분·{{fhr2}}회/분이 기록되어 있습니다.'], ['의사 보고가 없다', '14:10 notified to Dr. 기록이 있습니다.'], ['NST 시행 사실이 없다', '20분간 NST 시행·reactive 결과가 기록되어 있습니다.']], explain: 'FHR 수치·보고·NST 결과는 기록되어 있습니다. FHR의 규칙성 여부와 자궁수축 횟수·간격을 함께 남기면 태아 평가가 더 충실해집니다.' }
      ],
      explain: 'FHR·NST·reactive 약어를 익히세요. 태동 감소는 태아 저산소 가능성 신호로 즉시 FHR 확인·보고·NST 시행이 필요하며, NST reactive는 정상 태아 안녕을 시사합니다.'
    }
  ];

  window.NS_CHARTING_DATA = { ABBREV: ABBREV, WRITE_CASES: WRITE_CASES, READ_SETS: READ_SETS };
})();
