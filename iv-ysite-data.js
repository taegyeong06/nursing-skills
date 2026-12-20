/* Rnloom v1.3.0 — 수액 · 주사약 Y-site 배합 금기 & 희석액 가이드 데이터
   ※ Trissel's Handbook on Injectable Drugs · 병원 Y-site 호환표 · 제품 설명서 · 식약처 허가사항을 참고해 정리한
      교육·참고용 DB입니다. 실제 투여 전 병원 프로토콜·약사·제품 설명서로 반드시 확인하세요.
   Y-site 상태 코드: C = 호환 가능(Compatible) · I = 금기/침전 주의(Incompatible) · D = 조건부·라인 분리 권장(Do not mix / 확인 필요) */
window.NS_IV_DATA = {
  version: '1.3.0',
  categories: [
    { key: 'abx', label: '항생제', ic: '💊' },
    { key: 'vaso', label: '승압제 · 응급약', ic: '💉' },
    { key: 'electrolyte', label: '전해질 · 수액보조', ic: '⚡' },
    { key: 'cardiac', label: '심혈관 · 이뇨', ic: '❤️' },
    { key: 'analgesic', label: '진통 · 진정', ic: '🛌' },
    { key: 'gi', label: '위장관 · 항구토', ic: '🤢' },
    { key: 'other', label: '기타 · 스테로이드', ic: '💊' }
  ],
  fluids: [
    { id: 'ns', name: '0.9% NaCl (생리식염수, NS)', short: '0.9% NS', note: '등장성 수액 — 대부분 약물의 기본 희석액·라인 플러시 용액. 전해질·혈압 영향 적음.' },
    { id: 'd5w', name: '5% Dextrose in Water (포도당수액, D5W)', short: '5% DW', note: '저장성 포도당 수액 — amiodarone·포도당 의존 약물의 표준 희석액. 혈당 상승 고려(당뇨 환자 모니터).' },
    { id: 'lr', name: 'Lactated Ringer\'s (하트만액, LR)', short: '하트만(LR)', note: '칼슘(약 1.5 mEq/L)과 젖산 함유 — ceftriaxone 등 칼슘 불용성 약물과 혼합 금기. 간기능 저하·젖산산증 시 주의.' },
    { id: 'halfns', name: '0.45% NaCl (Half saline, 0.45% NS)', short: '0.45% NS', note: '저장성 식염수 — 고나트륨혈증 교정·유지 수액에 사용. 일부 약물 희석 가능하나 기본은 0.9% NS.' },
    { id: 'd5ns', name: '5% Dextrose in 0.9% NaCl (D5NS)', short: 'D5NS', note: '포도당 + 등장성 식염수 — 유지 수액, 일부 항생제 희석 가능.' },
    { id: 'd5halfns', name: '5% Dextrose in 0.45% NaCl (D5½NS)', short: 'D5½NS', note: '포도당 + 저장성 식염수 — 유지 수액.' }
  ],
  drugs: [
    /* ───────────── 항생제 ───────────── */
    {
      id: 'ceftriaxone', name: 'Ceftriaxone (세프트리악손)', abbr: 'CRO', cat: 'abx',
      diluents: ['ns', 'd5w'],
      fluidNotes: {},
      avoid: [{ id: 'lr', why: '칼슘 함유 수액(하트만/LR)과 칼슘-세프트리악손 침전 — 신생아(≤28일) 절대 금기, 성인도 동시 투여·Y-site 회피(라인 분리·0.9% NS 플러시)' }],
      dilution: '1–2 g을 0.9% NS 또는 5% DW 50–100 mL에 희석해 30분 이상 점적(또는 IV push 2–4분)',
      rate: '30분 이상 점적 / IV push 2–4분',
      light: '불필요', storage: '실온 24시간(제조사별 상이)', filter: '불필요',
      phlebitis: '낮음', line: '단독 라인 권장(칼슘 함유 수액·vancomycin과 분리)',
      cautions: ['하트만액(LR) 등 칼슘 함유 수액과 혼합·동시 투여 금지 — 흰 침전(특히 신생아 절대 금기), 성인도 라인 분리·NS 플러시', 'Vancomycin과 Y-site 비호환(침전)', 'Calcium gluconate 등 칼슘제와 혼합 금지', '장기 사용 시 담즙 슬러지·가성결석 위험']
    },
    {
      id: 'cefazolin', name: 'Cefazolin (세파졸린)', abbr: 'CZO', cat: 'abx',
      diluents: ['ns', 'd5w', 'lr'],
      fluidNotes: {},
      avoid: [],
      dilution: '1 g을 0.9% NS/5% DW/LR 50–100 mL에 희석해 30–60분',
      rate: '30–60분',
      light: '불필요', storage: '실온 24시간(희석 후)', filter: '불필요',
      phlebitis: '낮음', line: 'Vancomycin과 라인 분리',
      cautions: ['Vancomycin과 Y-site 비호환(침전)', '페니실린 알레르기 교차반응 확인', '수술 예방적 투여는 절개 전 30–60분 내 투여']
    },
    {
      id: 'cefepime', name: 'Cefepime (세페핌)', abbr: 'FEP', cat: 'abx',
      diluents: ['ns', 'd5w', 'lr'],
      fluidNotes: {},
      avoid: [],
      dilution: '1–2 g을 0.9% NS/D5W/LR 50–100 mL에 희석해 30분 이상(연장투여 시 3–4시간)',
      rate: '30분 이상',
      light: '불필요', storage: '실온 24시간(냉장 시 7일, 제조사별)', filter: '불필요',
      phlebitis: '낮음', line: 'Vancomycin은 라인 분리 권장',
      cautions: ['Vancomycin과 Y-site 자료 상충(농도 의존) — 라인 분리 권장', 'Midazolam·Pantoprazole·Magnesium sulfate와 Y-site 비호환', '신기능 저하 시 용량 조정·신경독성(뇌병증·경련) 주의']
    },
    {
      id: 'pipetazo', name: 'Piperacillin/Tazobactam (피페라실린/타조박탐)', abbr: 'TZP', cat: 'abx',
      diluents: ['ns', 'd5w'],
      fluidNotes: { lr: { status: 'conditional', why: '제형별 상이 — EDTA 함유 제형만 LR 호환(EDTA-free 제형은 불가). 약사 확인 후 사용' } },
      avoid: [],
      dilution: '4.5 g을 0.9% NS 또는 5% DW 100–250 mL에 희석해 30분 이상(또는 연장투여 4시간)',
      rate: '30분 이상 / 연장투여 4시간',
      light: '불필요', storage: '실온 24시간(냉장 48시간, 제조사별)', filter: '불필요',
      phlebitis: '보통', line: 'Vancomycin·Midazolam·Amiodarone은 라인 분리',
      cautions: ['Vancomycin과 Y-site 농도·제형 의존 — 라인 분리 권장', 'Aminoglycoside와 같은 백·라인 혼합 금지', 'Amiodarone·Midazolam·Dobutamine·Insulin과 Y-site 비호환', '신기능 저하 시 용량 조정, Na 부하(4.5 g당 Na 약 230 mg=10 mEq) 고려']
    },
    {
      id: 'meropenem', name: 'Meropenem (메로페넴)', abbr: 'MER', cat: 'abx',
      diluents: ['ns', 'd5w', 'lr'],
      fluidNotes: {},
      avoid: [],
      dilution: '0.5–1 g을 0.9% NS/D5W/LR 50–100 mL에 희석해 30분 이상(연장투여 3시간)',
      rate: '30분 이상',
      light: '불필요', storage: '실온 4시간(냉장 24시간 이내 — 제조사별)', filter: '불필요',
      phlebitis: '낮음', line: '단독 라인 권장',
      cautions: ['Amiodarone·Midazolam·Pantoprazole·Nicardipine과 Y-site 비호환', '다른 약물과의 Y-site 근거 제한적 — 단독 라인·NS 플러시', '카바페넴 내성·경련(신기능 저하·뇌병변 시) 주의']
    },
    {
      id: 'vancomycin', name: 'Vancomycin (반코마이신)', abbr: 'VAN', cat: 'abx',
      diluents: ['ns', 'd5w'],
      fluidNotes: { lr: { status: 'conditional', why: '자료에 따라 호환으로 보나 pH·농도에 따라 침전 보고 — 0.9% NS 또는 5% DW 권장' } },
      avoid: [],
      dilution: '1 g당 0.9% NS 또는 5% DW 최소 200 mL(≤5 mg/mL — 정맥염·Red man 예방)',
      rate: '1 g당 60분 이상(≤10 mg/min, 신기능 저하 시 연장)',
      light: '불필요', storage: '냉장 5–7일(희석 후, 제조사별)', filter: '불필요(1.2 µm 이하 필터는 가능)',
      phlebitis: '높음', line: '단독 라인 권장(Ceftriaxone·Cefazolin과 분리)',
      cautions: ['Red man syndrome — 홍조·가려움·저혈압(주입 속도 관련): 속도 줄이고 필요 시 항히스타민제·중단 보고', '신독성·이독성 — trough/TDM·Cr·소변량 모니터', 'Ceftriaxone·Cefazolin과 Y-site 비호환(침전)', '농도 >10 mg/mL·말초 투여 시 정맥염 위험 — 큰 정맥 권장']
    },
    {
      id: 'levofloxacin', name: 'Levofloxacin (레보플록사신)', abbr: 'LVX', cat: 'abx',
      diluents: ['ns', 'd5w'],
      fluidNotes: {},
      avoid: [],
      dilution: '500 mg/100 mL(또는 250 mg) — 60분 이상 점적',
      rate: '60분 이상 (500 mg)',
      light: '불필요', storage: '실온(제조사별)', filter: '불필요',
      phlebitis: '보통', line: 'Heparin·다가양이온 함유 용액과 라인 분리',
      cautions: ['Heparin과 Y-site 비호환(일부 자료) — 라인 분리 권장', 'QT 연장·광과민·힘줄염(특히 60세 이상·스테로이드 병용)', '칼슘·마그네슘·철분 등 다가양이온과 킬레이트 — 같은 라인 금지']
    },
    {
      id: 'ciprofloxacin', name: 'Ciprofloxacin (시프로플록사신)', abbr: 'CIP', cat: 'abx',
      diluents: ['ns', 'd5w'],
      fluidNotes: {},
      avoid: [],
      dilution: '400 mg을 0.9% NS/D5W 200 mL에 희석해 60분 이상 점적',
      rate: '60분 이상',
      light: '불필요', storage: '실온(제조사별)', filter: '불필요(전용 희석제)',
      phlebitis: '높음', line: '단독 라인 권장',
      cautions: ['Y-site 호환 자료 제한적 — 단독 라인·NS 플러시', 'Qt 연장·힘줄염·광과민·C. difficile 위험', '다가양이온(칼슘·마그네슘·철·아연)과 킬레이트 — 같은 라인 금지']
    },
    {
      id: 'metronidazole', name: 'Metronidazole (메트로니다졸)', abbr: 'MTZ', cat: 'abx',
      diluents: ['ns', 'd5w'],
      fluidNotes: { lr: { status: 'conditional', why: '자료에 따라 호환 — 제품·농도 확인 후 사용' } },
      avoid: [],
      dilution: '0.5 g을 0.9% NS 또는 5% DW 100 mL에 희석해 30–60분(또는 premixed 100 mL)',
      rate: '30–60분',
      light: '불필요(어두운 갈색은 정상일 수 있음)', storage: '실온(제조사별)', filter: '불필요',
      phlebitis: '보통', line: '대부분 약물과 호환되나 단독 라인 권장',
      cautions: ['와파린 효과 상승(INR 모니터)', '금속 맛·구역·구내염·말초신경병증(장기)', '음주 시 disulfiram 유사 반응 — 투여 중·후 48–72시간 금주 교육']
    },

    /* ───────────── 승압제 · 응급약 ───────────── */
    {
      id: 'norepinephrine', name: 'Norepinephrine (노르에피네프린)', abbr: 'NE', cat: 'vaso',
      diluents: ['d5w', 'ns'],
      fluidNotes: {},
      avoid: [],
      dilution: '4 mg을 D5W 또는 0.9% NS 250 mL(16 mcg/mL) 또는 4 mg/50 mL(80 mcg/mL, 중심정맥)',
      rate: '중심정맥 권장 / 말초 시 저농도·큰 정맥·IV site 자주 확인',
      light: '차광 권장(빛에 민감 — 장시간 노출 시)', storage: '실온, 0.9% NS/D5W 중 24시간', filter: '불필요',
      phlebitis: '높음(말초) — 외유출 시 조직 괴사(Phentolamine rescue)', line: '단독 라인 권장(전용 루멘)',
      cautions: ['알칼리성 용액(탄산수소나트륨)과 혼합 금지 — 비활성화', '혈압·HR·말초 순환·소변량 모니터, 침윤 징후 즉시 확인', '중단 시 급격한 저혈압 — 점진적 감량(taper)', 'MAOI·삼환계 항우울제와 상승작용']
    },
    {
      id: 'dopamine', name: 'Dopamine (도파민)', abbr: 'DOP', cat: 'vaso',
      diluents: ['d5w', 'ns'],
      fluidNotes: {},
      avoid: [],
      dilution: '200 mg을 D5W/0.9% NS 250 mL(800 mcg/mL) — 처방 mcg/kg/min에 맞춰 펌프 설정',
      rate: '펌프·중심/큰 정맥 권장, 말초 시 IV site 자주 확인',
      light: '차광 권장(빛에 민감)', storage: '실온 24시간', filter: '불필요',
      phlebitis: '높음 — 외유출 시 Phentolamine rescue', line: '단독 라인 권장',
      cautions: ['탄산수소나트륨 등 알칼리 용액과 혼합 금지(비활성화)', 'MAOI·삼환계 항우울제와 상승작용 — 용량 감량', '말초 허혈·정맥염·부정맥 모니터', '저용량 신혈류 증가 효과는 논란 — 처방 목표 확인']
    },
    {
      id: 'dobutamine', name: 'Dobutamine (도부타민)', abbr: 'DOB', cat: 'vaso',
      diluents: ['d5w', 'ns'],
      fluidNotes: {},
      avoid: [],
      dilution: '250 mg을 D5W/0.9% NS 250 mL(1 mg/mL)',
      rate: '펌프 점적, 2–20 mcg/kg/min(처방 기준)',
      light: '차광 권장(빛에 민감)', storage: '실온 24시간', filter: '불필요',
      phlebitis: '보통', line: '단독 라인 권장',
      cautions: ['탄산수소나트륨·Furosemide·Piperacillin/Tazobactam과 Y-site 비호환', '빈맥·부정맥·저혈압(과량 시) — HR·BP 모니터', '혈압 저하 시 혈관수축제 병용 여부 확인']
    },
    {
      id: 'epinephrine', name: 'Epinephrine (에피네프린)', abbr: 'EPI', cat: 'vaso',
      diluents: ['d5w', 'ns'],
      fluidNotes: {},
      avoid: [],
      dilution: '1 mg/1 mL 앰플을 D5W/0.9% NS에 희석(예: 1 mg/250 mL=4 mcg/mL) — 처방·상황별 농도 확인',
      rate: '펌프 점적(CPR 시 1 mg IV push 3–5분마다)',
      light: '차광 권장(빛에 산화 — 변색 시 폐기)', storage: '실온, 산화 방지(차광)', filter: '불필요',
      phlebitis: '높음(고농도·말초)', line: '단독 라인 권장',
      cautions: ['탄산수소나트륨 등 알칼리 용액과 혼합 금지(산화·비활성화)', '빈맥·부정맥·고혈압·심근 허혈 모니터', '외유출 시 괴사(Phentolamine rescue) — 큰 정맥 권장']
    },
    {
      id: 'amiodarone', name: 'Amiodarone (아미오다론)', abbr: 'AMD', cat: 'vaso',
      diluents: ['d5w'],
      fluidNotes: { ns: { status: 'conditional', why: '제조사 권장은 5% DW — 0.9% NS는 불가피 시 2 mg/mL 이하 단기만, 약사 확인' } },
      avoid: [],
      dilution: '150 mg을 D5W 100 mL에 20–60분(loading) / 유지 900 mg/500 mL D5W(1 mg/mL) 6시간마다 또는 0.5 mg/min',
      rate: 'loading 20–60분(1–1.5 mg/min), 유지 0.5 mg/min',
      light: '차광 권장(빛에 민감)', storage: '실온 24시간(전용 용기·세트)', filter: '인라인 0.22 µm 필터 권장(PVC/DEHP 흡착 — 전용 세트)',
      phlebitis: '높음(말초 정맥염·조직괴사) — 큰 정맥·중심정맥 권장', line: '단독 라인 권장',
      cautions: ['5% DW로만 희석(제조사 권장) — NaCl·다른 약물과 혼합 금지', 'Heparin·Furosemide·Midazolam·Piperacillin/Tazobactam·Meropenem과 Y-site 비호환', 'QT 연장·서맥·저혈압·갑상선·폐독성·간독성 모니터', 'PVC 튜빙에 흡착 — 전용(비PVC) 세트·필터']
    },
    {
      id: 'nicardipine', name: 'Nicardipine (니카르디핀)', abbr: 'NIC', cat: 'vaso',
      diluents: ['d5w', 'ns'],
      fluidNotes: {},
      avoid: [],
      dilution: '25 mg을 D5W/0.9% NS 250 mL(0.1 mg/mL) — 또는 원액(2.5 mg/mL)을 펌프로',
      rate: '5 mg/h 시작, 2.5 mg/h 단위 조절(최대 15 mg/h)',
      light: '차광 권장(빛에 민감)', storage: '실온 24시간', filter: '불필요',
      phlebitis: '높음(말초 정맥염) — 큰 정맥·중심정맥 권장', line: '단독 라인 권장',
      cautions: ['Pantoprazole·Meropenem·Piperacillin/Tazobactam·Furosemide와 Y-site 비호환', '혈압·HR 모니터, 목표 도달 시 즉시 감량·중단(반동성 고혈압)', '두통·홍조·구역·정맥염']
    },
    {
      id: 'vasopressin', name: 'Vasopressin (바소프레신)', abbr: 'VAS', cat: 'vaso',
      diluents: ['ns', 'd5w'],
      fluidNotes: {},
      avoid: [],
      dilution: '20 units를 0.9% NS/D5W 100 mL(0.2 unit/mL) 등 처방 농도로 희석해 펌프 점적',
      rate: '펌프 점적(처방 기준, 보통 0.01–0.04 unit/min)',
      light: '불필요', storage: '실온 24시간', filter: '불필요',
      phlebitis: '보통', line: '전용 라인 권장',
      cautions: ['말초 허혈·피부 청색·복통·설사 — 말초 순환 모니터', '저나트륨혈증 모니터(수분 저류)', 'Norepinephrine과 병용 시 라인 분리·처방 확인']
    },
    {
      id: 'nitroglycerin', name: 'Nitroglycerin (나이트로글리세린)', abbr: 'NTG', cat: 'vaso',
      diluents: ['d5w', 'ns'],
      fluidNotes: {},
      avoid: [],
      dilution: '5 mg/1 mL을 D5W/0.9% NS 250 mL(또는 처방 농도) — 전용 비PVC 세트',
      rate: '5 mcg/min 시작, 처방에 따라 점적 증량',
      light: '차광 권장', storage: '실온 24시간(전용 세트)', filter: '불필요(전용 비PVC 세트 — PVC 흡착)',
      phlebitis: '보통', line: '전용 라인 권장',
      cautions: ['PVC 튜빙·백에 흡착(약효 감소) — 비PVC 전용 세트 사용', '두통·홍조·저혈압·빈맥 모니터', 'PDE5 억제제(실데나필 등) 병용 절대 금기 — 심한 저혈압', '내성을 막기 위해 무투여 간격 고려(처방 확인)']
    },

    /* ───────────── 전해질 · 수액보조 ───────────── */
    {
      id: 'kcl', name: 'Potassium chloride (염화칼륨)', abbr: 'KCl', cat: 'electrolyte',
      diluents: ['ns', 'd5w'],
      fluidNotes: {},
      avoid: [],
      dilution: '반드시 희석 — 말초 보통 ≤40 mEq/L·≤10 mEq/h, 중심정맥 고농도 가능(모니터 필수). IV push 절대 금지',
      rate: '말초 ≤10 mEq/h(중증 저K은 중심·모니터 하 처방 속도)',
      light: '불필요', storage: '실온', filter: '불필요',
      phlebitis: '높음(고농도·말초)', line: '펌프·전용 라인 권장',
      cautions: ['IV push 절대 금지 — 심정지', '농도·속도·펌프·심전도 모니터, 정맥염·주입 부위 통증 확인', '소변량·신기능 확인(무뇨 시 위험)', '처방 단위(mEq ↔ mL) double check']
    },
    {
      id: 'mgso4', name: 'Magnesium sulfate (황산마그네슘)', abbr: 'MgSO4', cat: 'electrolyte',
      diluents: ['d5w', 'ns'],
      fluidNotes: {},
      avoid: [],
      dilution: '1–2 g을 D5W/0.9% NS 50–100 mL에 30–60분(자간증·중증 저Mg은 처방별 bolus 가능)',
      rate: '1–2 g/h 유지(처방 기준), 경련 시 bolus는 처방 확인',
      light: '불필요', storage: '실온', filter: '불필요',
      phlebitis: '보통', line: '단독 라인 권장',
      cautions: ['호흡 억제·심반사 소실·근무력·저혈압 — 반사·호흡수(≥16)·소변량(≥30 mL/h) 매시간 확인', '해독제 Calcium gluconate 준비(길항)', '고농도·빠른 주입 금지', 'Cefepime과 Y-site 비호환(자료) — 라인 분리 권장']
    },
    {
      id: 'cagluconate', name: 'Calcium gluconate (글루콘산칼슘)', abbr: 'CaGlu', cat: 'electrolyte',
      diluents: ['ns', 'd5w'],
      fluidNotes: {},
      avoid: [],
      dilution: '10% 10–20 mL를 0.9% NS/D5W 50–100 mL에 희석해 천천히(또는 심정지 시 IV push)',
      rate: '10분 이상 천천히(심정지·저칼슘성 경련 제외, 처방 기준)',
      light: '불필요', storage: '실온', filter: '불필요',
      phlebitis: '높음(외유출 시 조직괴사·석회화) — 큰 정맥 권장', line: '단독 라인 권장',
      cautions: ['Ceftriaxone과 Y-site 비호환(칼슘-세프트리악손 침전) — 라인 분리·NS 플러시', '탄산수소나트륨·인산염과 혼합 금지(침전)', '외유출 시 즉시 중단·보고(조직괴사)', '디곡신 독성 시 천천히·ECG 모니터(고칼슘 위험)']
    },
    {
      id: 'insulin', name: 'Insulin regular (레귤러 인슐린)', abbr: 'INS', cat: 'electrolyte',
      diluents: ['ns'],
      fluidNotes: { d5w: { status: 'conditional', why: 'D5W에서도 가능하나 포도당 함유 — 통상 0.9% NS에 희석(인슐린 infusion)' } },
      avoid: [],
      dilution: 'Regular insulin 50–100 units를 0.9% NS 50–100 mL(1 unit/mL) — 라인 priming 후 펌프',
      rate: '처방 혈당 프로토콜에 따라 0.5–1 unit/h 등(매시간 혈당 확인)',
      light: '불필요', storage: '실온 24시간(희석 후)', filter: '불필요',
      phlebitis: '낮음', line: '전용 라인 권장(유리·플라스틱 흡착 — priming)',
      cautions: ['주입관·백에 흡착 — priming(처음 20 mL 버리기) 필요', '저혈당 모니터(15–60분마다) — D50W·글루카곤 준비', 'K+ 함유·포도당 수액 병용 처방 double check', 'Piperacillin/Tazobactam과 Y-site 비호환, Vancomycin과는 자료 제한']
    },

    /* ───────────── 심혈관 · 이뇨 ───────────── */
    {
      id: 'furosemide', name: 'Furosemide (푸로세미드)', abbr: 'FUR', cat: 'cardiac',
      diluents: ['ns', 'd5w'],
      fluidNotes: { lr: { status: 'conditional', why: '자료 제한 — 0.9% NS/D5W 사용 권장' } },
      avoid: [],
      dilution: '20–40 mg IV push 1–2분(≤4 mg/min) 또는 0.9% NS/D5W에 희석해 점적 — 산성 용액과 혼합 금지',
      rate: 'IV push 1–2분(고용량 ≤4 mg/min)',
      light: '차광 권장(빛에 변색)', storage: '실온, 희석 후 24시간(차광)', filter: '불필요',
      phlebitis: '보통', line: '단독 라인 권장',
      cautions: ['Amiodarone·Ondansetron·Midazolam·Nicardipine·Dobutamine·Dopamine과 Y-site 비호환 — 단독 라인·NS 플러시', '이뇨 후 저K·저Na·저Mg·탈수·저혈압 모니터, 입출력·체중 기록', '이명·청력독성(빠른 고용량 주입 시)', '빛에 민감 — 변색 시 폐기']
    },
    {
      id: 'heparin', name: 'Heparin (헤파린)', abbr: 'HEP', cat: 'cardiac',
      diluents: ['ns', 'd5w'],
      fluidNotes: {},
      avoid: [],
      dilution: '25,000 units를 0.9% NS/D5W 250–500 mL에 희석(처방 농도) / line flush는 NS·헤파린 락',
      rate: '펌프 infusion, aPTT·anti-Xa 기반 프로토콜 조절',
      light: '불필요', storage: '실온', filter: '불필요',
      phlebitis: '낮음', line: 'Amiodarone·Levofloxacin과 라인 분리',
      cautions: ['HIT(헤파린 유도성 혈소판감소) — 혈소판 50% 이상 감소 시 즉시 중단·보고', '출혈·aPTT 모니터, 최근 시술·항혈소판제 확인', 'Amiodarone·Levofloxacin과 Y-site 비호환(자료) — 라인 분리 권장', '헤파린 락과 약물 혼합 금지(농도 확인)']
    },

    /* ───────────── 진통 · 진정 ───────────── */
    {
      id: 'morphine', name: 'Morphine (모르핀)', abbr: 'MOR', cat: 'analgesic',
      diluents: ['ns', 'd5w'],
      fluidNotes: {},
      avoid: [],
      dilution: '2–4 mg/mL(또는 처방 농도) — 0.9% NS/D5W에 희석, IV push는 4–5분에 걸쳐 천천히',
      rate: 'IV push 4–5분 천천히 / PCA·infusion 처방 기준',
      light: '불필요', storage: '실온 24시간', filter: '불필요',
      phlebitis: '낮음', line: '단독 라인 권장',
      cautions: ['호흡 억제·의식 저하·저혈압 — 호흡수·SpO2·의식 모니터, Naloxone 준비', 'Naloxone은 소량(0.04–0.4 mg) 처방 확인 — 급격한 길항 시 통증·폐부종', '변비·구역·가려움 부작용', '신기능 저하 시 대사물 축적 주의']
    },
    {
      id: 'fentanyl', name: 'Fentanyl (펜타닐)', abbr: 'FEN', cat: 'analgesic',
      diluents: ['ns', 'd5w'],
      fluidNotes: {},
      avoid: [],
      dilution: '처방 농도로 0.9% NS/D5W에 희석(예: 100 mcg/10 mL) — IV push 3–5분',
      rate: 'IV push 천천히 / infusion 처방 기준',
      light: '불필요', storage: '실온', filter: '불필요',
      phlebitis: '낮음', line: '단독 라인 권장',
      cautions: ['호흡 억제·흉벽 경직(빠른 push)·의식 저하 — 모니터·Naloxone 준비', 'Midazolam과 호환(Y-site)', '신기능·간기능 저하 시 지속 시간 연장']
    },
    {
      id: 'midazolam', name: 'Midazolam (미다졸람)', abbr: 'MDZ', cat: 'analgesic',
      diluents: ['ns', 'd5w'],
      fluidNotes: {},
      avoid: [],
      dilution: '1–5 mg/mL(처방 농도) — 0.9% NS/D5W에 희석, IV push 천천히',
      rate: 'IV push 천천히(2–5분) / infusion 처방 기준',
      light: '불필요', storage: '실온, 희석 후 24시간', filter: '불필요',
      phlebitis: '낮음', line: '단독 라인 권장',
      cautions: ['호흡 억제·진정 심화 — 호흡수·SpO2·의식 모니터, Naloxone/Flumazenil 처방 확인', 'Furosemide·Meropenem·Piperacillin/Tazobactam·Cefepime·Sodium bicarbonate와 Y-site 비호환', 'Midazolam + Morphine/Fentanyl 호환(진정·진통 병용 시 호흡 모니터 강화)', 'Paradoxical reaction(초조) 드묾']
    },

    /* ───────────── 위장관 · 항구토 ───────────── */
    {
      id: 'ondansetron', name: 'Ondansetron (온단세트론)', abbr: 'OND', cat: 'gi',
      diluents: ['ns', 'd5w'],
      fluidNotes: {},
      avoid: [],
      dilution: '4–8 mg IV push 2–4분(또는 50 mL에 15분) — 32 mg 단회 정맥 투여 금지',
      rate: 'IV push 2–4분 / 15분 점적',
      light: '불필요', storage: '실온', filter: '불필요',
      phlebitis: '낮음', line: 'Furosemide와 라인 분리',
      cautions: ['Furosemide와 Y-site 비호환 — 라인 분리·NS 플러시', 'QT 연장 — 32 mg 단회 금지, 전해질 불균형·QT 연장 약물 병용 시 모니터', '두통·변비·입마름']
    },
    {
      id: 'pantoprazole', name: 'Pantoprazole (판토프라졸)', abbr: 'PAN', cat: 'gi',
      diluents: ['ns', 'd5w'],
      fluidNotes: {},
      avoid: [],
      dilution: '40 mg을 0.9% NS 100 mL에 희석해 15분(또는 IV push 2분 — 전용 희석제 확인)',
      rate: '15분 점적 / IV push 2분',
      light: '차광 권장(변색 시 폐기)', storage: '실온 12시간(희석 후)', filter: '전용 1.2 µm 필터 권장',
      phlebitis: '보통', line: '단독 라인 권장',
      cautions: ['Midazolam·Amiodarone·Meropenem·Nicardipine·Piperacillin/Tazobactam과 Y-site 비호환', '희석 후 12시간 이내 사용 — 차광·변색 폐기', '장기 사용 시 저마그네슘·골절·C. difficile 위험']
    },

    /* ───────────── 기타 · 스테로이드 ───────────── */
    {
      id: 'dexamethasone', name: 'Dexamethasone (덱사메타손)', abbr: 'DEX', cat: 'other',
      diluents: ['ns', 'd5w'],
      fluidNotes: {},
      avoid: [],
      dilution: '2–10 mg을 0.9% NS/D5W에 희석(IV push 가능) — 처방 확인',
      rate: 'IV push 1–2분 / 점적',
      light: '불필요', storage: '실온', filter: '불필요',
      phlebitis: '낮음', line: '단독 라인 권장',
      cautions: ['고혈당·감염·위장관 출혈·수면장애 부작용', 'Ondansetron과 호환(항구토 병용)', '당뇨 환자 혈당 상승 모니터']
    },
    {
      id: 'acetaminophen', name: 'Acetaminophen IV (아세트아미노펜 주사)', abbr: 'APAP', cat: 'other',
      diluents: ['ns'],
      fluidNotes: { d5w: { status: 'conditional', why: '제조사에 따라 D5W 가능 — 0.9% NS·premixed 제형 권장' } },
      avoid: [],
      dilution: '1 g/100 mL premixed 15분 이상 점적(또는 15 mg/kg)',
      rate: '15분 이상',
      light: '불필요', storage: '실온(제조사별)', filter: '불필요',
      phlebitis: '낮음', line: '단독 라인 권장',
      cautions: ['일일 최대 4 g(간질환·저체중·음주 시 감량) — 다른 아세트아미노펜 제품과 합산', '과량 시 간독성 — N-acetylcysteine 해독제', '오한·피부 홍조·저혈압(주입 속도 관련)']
    },
    {
      id: 'sodium_bicarb', name: 'Sodium bicarbonate (탄산수소나트륨)', abbr: 'NaHCO3', cat: 'other',
      diluents: ['d5w'],
      fluidNotes: { ns: { status: 'conditional', why: '희석 시 5% DW 권장 — 0.9% NS 사용은 제품·처방 확인' } },
      avoid: [],
      dilution: '8.4% 1 mEq/mL — 보통 희석 없이 IV push(처방) 또는 D5W로 1:1 희석, 단독 라인',
      rate: 'IV push 천천히(1 mEq/kg) 또는 점적 — 처방 기준',
      light: '불필요', storage: '실온, 개봉 후 즉시', filter: '불필요',
      phlebitis: '높음(외유출 시 조직괴사) — 큰 정맥 권장', line: '단독 라인 필수(알칼리성 — 대부분 약물과 비호환)',
      cautions: ['Catecholamine(노르에피네프린·도파민·도부타민·에피네프린)·칼슘·마그네슘·미다졸람·인슐린 등 대부분 약물과 비호환 — 단독 라인·완전 플러시', '알칼리혈증·저K·저Ca·고Na·용적 과부하 모니터', '외유출 시 괴사 — 즉시 중단·보고', '산증 원인 교정 전 탄산수소만 쓰지 않도록 처방 확인']
    }
  ],
  /* 두 약물(또는 약물-수액) Y-site/혼합 호환성 — 키는 알파벳순 'a|b'
     s: C 호환 · I 금기/침전 · D 조건부·라인 분리 권장 */
  pairs: {
    'amiodarone|cefepime': { s: 'C', why: 'Y-site 호환(Trissel·병원 호환표) — 다만 투여 전후 라인 확인 권장' },
    'amiodarone|dobutamine': { s: 'D', why: '자료 상충 — 라인 분리·NS 플러시 권장' },
    'amiodarone|dopamine': { s: 'D', why: '자료 제한적 — 라인 분리 권장' },
    'amiodarone|epinephrine': { s: 'D', why: '자료 제한적 — 라인 분리 권장' },
    'amiodarone|furosemide': { s: 'I', why: '혼합 시 침전 — 동일 라인·Y-site 금지' },
    'amiodarone|heparin': { s: 'I', why: '혼합 시 침전 — 동일 라인·Y-site 금지' },
    'amiodarone|insulin': { s: 'D', why: '자료 제한적 — 라인 분리 권장' },
    'amiodarone|kcl': { s: 'D', why: '자료 제한적 — 라인 분리 권장' },
    'amiodarone|meropenem': { s: 'I', why: 'Y-site 비호환 — 라인 분리' },
    'amiodarone|midazolam': { s: 'I', why: 'Y-site 비호환(침전) — 라인 분리' },
    'amiodarone|norepinephrine': { s: 'D', why: '자료 제한적 — 전용 루멘·라인 분리 권장' },
    'amiodarone|ondansetron': { s: 'D', why: '자료 제한적 — 라인 분리 권장' },
    'amiodarone|pantoprazole': { s: 'D', why: '자료 상충 — 라인 분리 권장' },
    'amiodarone|pipetazo': { s: 'I', why: 'Y-site 비호환 — 라인 분리' },
    'acetaminophen|pipetazo': { s: 'C', why: 'Y-site 호환(Trissel) — 투여 전후 라인 확인' },
    'cagluconate|ceftriaxone': { s: 'I', why: '칼슘-세프트리악손 침전 — Y-site·동일 라인 금지(신생아 절대 금기)' },
    'cagluconate|sodium_bicarb': { s: 'I', why: '칼슘-탄산염 침전 — 혼합 금지' },
    'cefazolin|vancomycin': { s: 'I', why: 'Y-site 비호환(침전) — 라인 분리' },
    'cefepime|amiodarone': { s: 'C', why: 'Y-site 호환(Trissel)·병원 호환표' },
    'cefepime|magnesium': { s: 'I', why: 'Y-site 비호환(병원 호환표) — 라인 분리' },
    'cefepime|midazolam': { s: 'I', why: 'Y-site 비호환 — 라인 분리' },
    'cefepime|ondansetron': { s: 'D', why: '자료 제한적 — 라인 분리 권장' },
    'cefepime|pantoprazole': { s: 'I', why: 'Y-site 비호환 — 라인 분리' },
    'cefepime|sodium_bicarb': { s: 'C', why: 'Y-site 호환(병원 호환표)' },
    'cefepime|vancomycin': { s: 'D', why: '자료 상충(농도 의존) — 라인 분리 권장' },
    'ceftriaxone|heparin': { s: 'D', why: '자료 제한적 — 라인 분리 권장' },
    'ceftriaxone|kcl': { s: 'C', why: 'Y-site 호환 — 투여 전후 라인 확인' },
    'ceftriaxone|levofloxacin': { s: 'C', why: 'Y-site 호환(병원 호환표)' },
    'ceftriaxone|metronidazole': { s: 'C', why: 'Y-site 호환(병원 호환표)' },
    'ceftriaxone|ondansetron': { s: 'C', why: 'Y-site 호환 — 투여 전후 라인 확인' },
    'ceftriaxone|vancomycin': { s: 'I', why: 'Y-site 비호환(침전) — 라인 분리' },
    'ciprofloxacin|vancomycin': { s: 'C', why: 'Y-site 호환(병원 호환표)' },
    'dobutamine|furosemide': { s: 'I', why: 'Y-site 비호환 — 라인 분리' },
    'dobutamine|pipetazo': { s: 'I', why: 'Y-site 비호환 — 라인 분리' },
    'dobutamine|sodium_bicarb': { s: 'I', why: '알칼리성 용액에서 비활성화 — 혼합 금지' },
    'dopamine|furosemide': { s: 'I', why: 'Y-site 비호환 — 라인 분리' },
    'dopamine|norepinephrine': { s: 'D', why: '자료 상충 — 전용 루멘·라인 분리 권장' },
    'dopamine|sodium_bicarb': { s: 'I', why: '알칼리성 용액에서 비활성화 — 혼합 금지' },
    'epinephrine|sodium_bicarb': { s: 'I', why: '알칼리성 용액에서 산화·비활성화 — 혼합 금지' },
    'fentanyl|midazolam': { s: 'C', why: 'Y-site 호환 — 진정·호흡 모니터 강화' },
    'furosemide|midazolam': { s: 'I', why: 'Y-site 비호환 — 라인 분리' },
    'furosemide|nicardipine': { s: 'I', why: 'Y-site 비호환 — 라인 분리' },
    'furosemide|ondansetron': { s: 'I', why: 'Y-site 비호환 — 라인 분리' },
    'heparin|insulin': { s: 'C', why: 'Y-site 호환(같은 인슐린 infusion에 헤파린 병용 흔함)' },
    'heparin|kcl': { s: 'C', why: 'Y-site 호환' },
    'heparin|levofloxacin': { s: 'I', why: 'Y-site 비호환(일부 자료) — 라인 분리' },
    'heparin|morphine': { s: 'C', why: 'Y-site 호환' },
    'heparin|ondansetron': { s: 'C', why: 'Y-site 호환' },
    'heparin|pipetazo': { s: 'C', why: 'Y-site 호환(Trissel)' },
    'heparin|vancomycin': { s: 'C', why: 'Y-site 호환(병원 호환표)' },
    'insulin|kcl': { s: 'C', why: 'Y-site 호환 — GIK(포도당-인슐린-칼륨) 혼합에 흔히 사용' },
    'insulin|pipetazo': { s: 'I', why: 'Y-site 비호환 — 라인 분리' },
    'kcl|magnesium': { s: 'C', why: 'Y-site 호환 — 농도·펌프 확인' },
    'kcl|meropenem': { s: 'C', why: 'Y-site 호환' },
    'kcl|ondansetron': { s: 'C', why: 'Y-site 호환' },
    'kcl|pipetazo': { s: 'C', why: 'Y-site 호환' },
    'kcl|vancomycin': { s: 'C', why: 'Y-site 호환' },
    'meropenem|midazolam': { s: 'I', why: 'Y-site 비호환 — 라인 분리' },
    'meropenem|norepinephrine': { s: 'C', why: 'Y-site 호환(병원 호환표)' },
    'meropenem|pantoprazole': { s: 'I', why: 'Y-site 비호환 — 라인 분리' },
    'meropenem|vancomycin': { s: 'C', why: 'Y-site 호환(Trissel·병원 호환표)' },
    'meropenem|kcl': { s: 'C', why: 'Y-site 호환' },
    'meropenem|insulin': { s: 'C', why: 'Y-site 호환' },
    'meropenem|heparin': { s: 'C', why: 'Y-site 호환' },
    'meropenem|sodium_bicarb': { s: 'C', why: 'Y-site 호환' },
    'midazolam|morphine': { s: 'C', why: 'Y-site 호환 — 진정·호흡 모니터 강화' },
    'midazolam|ondansetron': { s: 'C', why: 'Y-site 호환' },
    'midazolam|pipetazo': { s: 'I', why: 'Y-site 비호환 — 라인 분리' },
    'midazolam|sodium_bicarb': { s: 'I', why: '혼합 시 침전 — 라인 분리' },
    'morphine|ondansetron': { s: 'C', why: 'Y-site 호환' },
    'morphine|pipetazo': { s: 'C', why: 'Y-site 호환' },
    'nicardipine|pipetazo': { s: 'I', why: 'Y-site 비호환 — 라인 분리' },
    'nicardipine|sodium_bicarb': { s: 'D', why: '자료 제한적 — 라인 분리 권장' },
    'norepinephrine|pipetazo': { s: 'C', why: 'Y-site 호환(병원 호환표)' },
    'norepinephrine|sodium_bicarb': { s: 'I', why: '알칼리성 용액에서 비활성화 — 혼합 금지' },
    'ondansetron|pantoprazole': { s: 'C', why: 'Y-site 호환(Trissel)' },
    'ondansetron|vancomycin': { s: 'C', why: 'Y-site 호환' },
    'pantoprazole|vancomycin': { s: 'D', why: '자료 상충 — 라인 분리 권장' },
    'pipetazo|vancomycin': { s: 'D', why: '농도·제형 의존(자료 상충) — 라인 분리 권장(UCLA: 가능하면 분리)' },
    'pipetazo|dobutamine': { s: 'I', why: 'Y-site 비호환(UCLA) — 라인 분리' },
    'pipetazo|dopamine': { s: 'C', why: 'Y-site 호환(병원 호환표)' },
    'pipetazo|epinephrine': { s: 'C', why: 'Y-site 호환(병원 호환표)' },
    'pipetazo|furosemide': { s: 'C', why: 'Y-site 호환(병원 호환표)' },
    'pipetazo|magnesium': { s: 'C', why: 'Y-site 호환' },
    'pipetazo|morphine': { s: 'C', why: 'Y-site 호환' },
    'pipetazo|ondansetron': { s: 'D', why: '자료 제한적 — 라인 분리 권장' },
    'pipetazo|norepinephrine': { s: 'C', why: 'Y-site 호환(병원 호환표)' },
    'pipetazo|sodium_bicarb': { s: 'C', why: 'Y-site 호환(병원 호환표)' },
    'pipetazo|vasopressin': { s: 'C', why: 'Y-site 호환(병원 호환표)' },
    'sodium_bicarb|vancomycin': { s: 'D', why: '알칼리성 pH에서 침전 가능 — 라인 분리 권장' },
    'sodium_bicarb|magnesium': { s: 'I', why: '탄산마그네슘 침전 — 혼합 금지' },
    'sodium_bicarb|nicardipine': { s: 'D', why: '자료 제한적 — 라인 분리 권장' }
  },
  /* 대표 금기·주의 조합 (한눈에 보기 카드용) */
  highlights: [
    { a: 'Ceftriaxone', b: '하트만(LR) · Calcium gluconate', s: 'I', why: '칼슘 함유 용액과 칼슘-세프트리악손 침전 — 라인 분리·NS 플러시(신생아 절대 금기)' },
    { a: 'Vancomycin', b: 'Ceftriaxone · Cefazolin', s: 'I', why: 'Y-site 침전 — 라인 분리·투여 전후 NS 플러시' },
    { a: 'Amiodarone', b: '5% DW 외 혼합 · Heparin · Furosemide', s: 'I', why: '5% DW로만 희석, heparin·furosemide 등과 침전 — 전용 라인' },
    { a: 'Piperacillin/Tazobactam', b: 'Amiodarone · Midazolam · Insulin', s: 'I', why: 'Y-site 비호환 — 라인 분리(vancomycin은 농도 의존)' },
    { a: 'Sodium bicarbonate', b: '승압제 · Calcium · Midazolam', s: 'I', why: '알칼리성 — 대부분 약물 비활성화·침전, 단독 라인 필수' },
    { a: 'Furosemide', b: 'Ondansetron · Midazolam · Nicardipine', s: 'I', why: 'Y-site 비호환 — 단독 라인·NS 플러시' }
  ],
  /* 수액별 한 줄 주의 */
  fluidTips: [
    { id: 'ns', tip: '대부분 약물의 기본 희석액·플러시 용액 — K+·승압제·항생제 대부분 무난' },
    { id: 'd5w', tip: 'Amiodarone 제조사 권장 희석액 · Ceftriaxone 희석 가능 · 당뇨 환자는 혈당 모니터' },
    { id: 'lr', tip: '칼슘 함유 → Ceftriaxone·Calcium gluconate와 혼합 금지 · Piperacillin/Tazobactam은 EDTA 제형만' },
    { id: 'halfns', tip: '저장성 — 기본 희석액은 아니므로 약물별 허가사항 확인' }
  ]
};
