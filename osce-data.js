/* Rnloom — 랜덤 OSCE 실전 모의시험 데이터 (v1.0.0)
   · 술기를 고르면 같은 술기라도 환자·병실·바이탈·처방 수치·알레르기·돌발 상황이 매번 달라집니다.
   · 각 템플릿은 실행 시점에 환자 인적사항/바이탈/처방/시뮬레이터 오버라이드/돌발 질문을 동적으로 만듭니다.
   ※ 프로토콜 제4.1판과 기본간호학 표준 내용을 바탕으로 정리한 연습용 데이터 */
(function () {
  /* v1.0.0 — 성별 × 연령대별 한국 이름 풀 (소아·10대·20~30대·40~50대·60대 이상) */
  var NAMES_BY_AGE = {
    F: {
      child: ['김서아', '이하린', '박지우', '최수아', '정예린', '강나윤', '조아인', '윤채원', '한유나', '오시은', '서다인', '신소율'],
      teen: ['이서연', '박민서', '김하은', '정유진', '최지아', '강예원', '조수빈', '윤나연', '장채영', '임다솔', '한가은', '오세아'],
      young: ['김지영', '이서현', '박수빈', '최유진', '정하은', '강민지', '조은비', '윤지혜', '장세희', '임나영', '한소연', '오다은'],
      mid: ['김미경', '이정희', '박선영', '최연숙', '정윤정', '강미영', '조경자', '윤희정', '장은미', '임명희', '한수정', '오현주'],
      senior: ['김정순', '이옥분', '박영자', '최금자', '정순애', '강말순', '조점례', '윤복희', '장연순', '임복순', '한경자', '오정희']
    },
    M: {
      child: ['김도윤', '이준호', '박시온', '최하람', '정우빈', '강민준', '조이안', '윤지후', '한예준', '오은찬', '서주원', '임도현'],
      teen: ['김민재', '이정우', '박준혁', '최승민', '정재현', '강현우', '조성민', '윤도현', '장유찬', '임태준', '한지호', '오현민'],
      young: ['김성민', '이정훈', '박지훈', '최현우', '정승우', '강민호', '조성진', '윤재현', '장태민', '임우진', '한동현', '오세혁'],
      mid: ['김병철', '이성수', '박찬호', '최영민', '정재호', '강상훈', '조경훈', '윤대성', '장명진', '임창수', '한상우', '오민석'],
      senior: ['김영수', '이만복', '박상철', '최종수', '정길동', '강대식', '조병철', '윤석호', '장상용', '임재석', '한동수', '오광수']
    }
  };
  function ageGroupOf(age) { return age <= 1 ? 'newborn' : age <= 12 ? 'child' : age <= 19 ? 'teen' : age <= 39 ? 'young' : age <= 59 ? 'mid' : 'senior'; }
  function nameForAge(rng, sex, age) { var g = ageGroupOf(age); if (g === 'newborn') g = 'child'; return pick(rng, NAMES_BY_AGE[sex === 'F' ? 'F' : 'M'][g]); }
  /* v2.5.1 — 병동·병원 표기를 실제 임상 단위에 맞춘다 (응급실·외래·중환자실·분만실 등에 'N병동 XX호'를 붙이지 않음) */
  function roomFor(ward, rng) {
    var w = String(ward == null ? '' : ward).trim() || '내과';
    var n = ri(rng, 3, 9), num = pad2(ri(rng, 1, 36));
    if (/병동$/.test(w)) return w + ' ' + n + '층 ' + num + '호';
    if (/외래$/.test(w)) return w + ' ' + ri(rng, 1, 9) + '진료실';
    if (w === '응급실') return '응급실 ' + n + '구역 ' + num + '번 베드';
    if (/중환자실$/.test(w)) return w + ' ' + n + '구역 ' + num + '호';
    if (w === '분만실') return '분만실 ' + ri(rng, 1, 6) + '번 분만실';
    if (w === '신생아실') return '신생아실 ' + num + '호 베드';
    if (w === '직원보건실' || w === '심폐소생팀') return w;
    return w + ' ' + n + '병동 ' + num + '호';
  }
  var NAMES_F = [], NAMES_M = [];
  Object.keys(NAMES_BY_AGE.F).forEach(function (g) { NAMES_F = NAMES_F.concat(NAMES_BY_AGE.F[g]); });
  Object.keys(NAMES_BY_AGE.M).forEach(function (g) { NAMES_M = NAMES_M.concat(NAMES_BY_AGE.M[g]); });
  var ALLERGENS = ['페니실린', '아스피린', '요오드 조영제', '라텍스'];
  var FLUIDS = ['0.9% NS', '5% DW', '하트만액'];
  var WARDS = ['내과', '외과', '정형외과', '신경과', '호흡기내과', '순환기내과', '소화기내과', '내분비내과', '비뇨기과', '혈액내과', '격리병동', '응급실', '중환자실'];

  function ri(rng, a, b) { return Math.floor(rng() * (b - a + 1)) + a; }
  function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
  function round1(v) { return Math.round(v * 10) / 10; }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function shuffle(arr, rng) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function sexLabel(p) { return p.sex === 'F' ? '여' : '남'; }
  function who(c) {
    var p = c.patient;
    return p.name + '(' + sexLabel(p) + '/' + p.age + ') · ' + p.room + ' · 등록 ' + p.regNo;
  }
  function rxBase(c) {
    var p = c.patient;
    return ['등록번호 ' + p.regNo, '대상자명 ' + p.name, null, null, null, null];
  }
  function rxFields(c, med, dose, route, time) {
    return ['등록번호 ' + c.patient.regNo, '대상자명 ' + c.patient.name, '약명 ' + med, '용량 ' + dose, '투여경로 ' + route, '시간 ' + time];
  }
  function setNumPatch(tag, q, answer, tol, unit, fb, hint) {
    return { tag: tag, q: q, answer: answer, tol: tol, unit: unit, fb: fb, hint: hint || '' };
  }
  function opt(text, fb, ok) { return { t: text, fb: fb, ok: !!ok }; }
  function choices(rng, q, correct, wrongs) {
    var opts = [opt(correct[0], correct[1], true)];
    wrongs.forEach(function (w) { opts.push(opt(w[0], w[1], false)); });
    return shuffle(opts, rng);
  }
  function makeEm(rng, banner, q, correct, wrongs) {
    return { banner: banner, q: q, opts: choices(rng, q, correct, wrongs) };
  }
  function allergyEm(c, rng) {
    var a = c.patient.allergy;
    return makeEm(rng,
      '투약카드와 처방을 대조하던 중 EMR에 「알레르기: ' + a + '」 표시가 보입니다.',
      '이 환자에게 약을 준비하기 전 가장 올바른 행동은?',
      ['투여 전에 담당 의료진·약사에게 알레르기 이력을 확인하고 처방 변경 여부를 확인한다', '알레르기 표시를 확인했으므로 정확한 대상자·약물·용량을 재확인하고 임의 투약하지 않는다.'],
      [['알레르기 약은 증상이 경미하면 그대로 투여한다', '약물 알레르기는 아니필락시스로 진행할 수 있어 임의 투여할 수 없습니다.'],
       ['환자에게 물어보지 않고 처방 그대로 준비한다', '확인되지 않은 알레르기 이력은 즉시 담당에게 확인해야 합니다.'],
       ['약을 절반으로 줄여서 투여한다', '처방 변경은 의료진의 판단이며 간호사가 임의로 용량을 바꿀 수 없습니다.']]);
  }
  function fluidObj(name, expiry) {
    return { name: name, expiry: expiry, checks: ['유효기간(' + expiry + ') 확인', '이물질·혼탁 없음', '누수·파손 없음'] };
  }
  function expiry(rng) { return '2027.' + pad2(ri(rng, 1, 11)) + '.' + pad2(ri(rng, 1, 28)); }

  /* ── 술기별 2개(총 40개) 랜덤 임상 템플릿 ── */
  var T = [];

  /* 1. 활력징후 측정 */
  T.push({
    id: 'vitals-fever', skill: 1, label: '발열·오한', cond: 'fever', age: [24, 74], ward: '내과',
    vitals: { sys: [118, 138], dia: [76, 88], hr: [96, 116], rr: [20, 24], bt: [38.2, 39.1], spo2: [94, 97] },
    build: function (rng, c) {
      var half = Math.round(c.vitals.rr / 2);
      c.vitals.rr = half * 2;
      var p = c.patient;
      return {
        complaint: '몸이 너무 뜨겁고 오한이 와요… 이마에 땀이 자꾸 나네요.',
        story: '오한·발열로 이마에 땀, 얼굴 홍조가 보입니다.',
        rxText: who(c) + '. 발열·오한 호소. V/S q4h 처방 — 액와 체온·맥박·호흡·혈압을 측정하세요.',
        emr: { dx: '급성 발열, 상기도 감염 의심', order: 'V/S q4h · 발열 시 해열제 처방 확인', note: '이마 땀·안면 홍조, 오한 호소' },
        overrides: {
          thermoTemp: c.vitals.bt,
          bp: { sys: c.vitals.sys, dia: c.vitals.dia },
          num: [setNumPatch('호흡수 계산', '호흡을 30초 동안 재었더니 ' + half + '회였습니다. 분당 호흡수(회/분)로 계산하면?', half * 2, 0, '회/분', '30초 측정값 × 2 = 분당 ' + (half * 2) + '회입니다. 현재 ' + p.name + ' 님의 호흡수와 일치합니다.')]
        },
        emergency: makeEm(rng,
          '체온을 재던 중 환자가 몸을 부르르 떨며 “더 추워요”라고 말합니다.',
          '오한을 호소하는 이 환자에게 가장 적절한 간호는?',
          ['담요로 보온하고 오한 양상을 관찰·기록한 뒤 담당에게 보고한다', '오한은 체온 상승 전 반응입니다. 보온과 함께 체온·맥박·호흡을 재측정하고 보고합니다.'],
          [['즉시 얼음주머니로 몸을 식힌다', '오한이 있을 때 냉찜질은 떨림과 불편을 악화시킬 수 있습니다.'],
           ['해열제를 처방 없이 바로 먹인다', '해열제 투여는 처방과 의료진 판단이 필요합니다.'],
           ['체온 측정을 중단하고 그냥 나간다', '보온 후 재측정하고 이상 징후를 보고해야 합니다.']])
      };
    }
  });
  T.push({
    id: 'vitals-hypotension', skill: 1, label: '저혈압·어지럼', cond: 'faint', age: [56, 86], ward: '순환기내과',
    vitals: { sys: [82, 94], dia: [48, 58], hr: [104, 124], rr: [20, 24], bt: [36.2, 36.8], spo2: [94, 97] },
    build: function (rng, c) {
      var half = Math.round(c.vitals.rr / 2); c.vitals.rr = half * 2;
      return {
        complaint: '일어나려니 눈앞이 까맣고 어지러워요… 가만히 누워 있을게요.',
        story: '창백한 얼굴, 어지럼 호소, 기립 시 휘청거리는 상태.',
        rxText: who(c) + '. 저혈압·어지럼 호소. 기립성 저혈압 확인을 위한 V/S 및 자세별 혈압 측정 처방.',
        emr: { dx: '기립성 저혈압 의심', order: '누운 자세·선 자세 혈압 측정, V/S q1h', note: '낙상 고위험 · 천천히 움직이도록 교육 필요' },
        overrides: {
          thermoTemp: c.vitals.bt,
          bp: { sys: c.vitals.sys, dia: c.vitals.dia },
          num: [setNumPatch('호흡수 계산', '호흡을 30초 동안 재었더니 ' + half + '회였습니다. 분당 호흡수(회/분)로 계산하면?', half * 2, 0, '회/분', '30초 측정값 × 2 = 분당 ' + (half * 2) + '회입니다.')]
        },
        emergency: makeEm(rng,
          '혈압을 재려는 순간 환자가 침대에서 혼자 일어서려 하며 휘청입니다.',
          '가장 먼저 해야 할 간호는?',
          ['즉시 곁에서 지지해 눕히고 낙상 예방 후 의료진에게 보고·재측정한다', '기립성 저혈압 환자는 즉시 눕혀 낙상과 실신을 예방하고 상태를 재평가해야 합니다.'],
          [['일단 끝까지 서 있게 두고 혈압을 잰다', '실신·낙상 위험이 커 즉시 안전하게 눕혀야 합니다.'],
           ['물을 한 컵 마시게 한 뒤 혼자 화장실로 보낸다', '혼자 이동은 낙상 고위험이 있습니다.'],
           ['혈압 커프만 바꿔 다시 측정한다', '환자 안전 확보가 먼저입니다.']])
      };
    }
  });

  /* 2. 경구투약 */
  T.push({
    id: 'po-htn', skill: 2, label: '고혈압·아침 경구약', cond: 'stable', age: [52, 80], ward: '내과', med: true,
    vitals: { sys: [138, 158], dia: [86, 96], hr: [70, 88], rr: [16, 20], bt: [36.4, 37.0], spo2: [96, 99] },
    build: function (rng, c) {
      var dose = pick(rng, ['5mL', '10mL']); var time = pick(rng, ['08:00', '09:00']);
      return {
        complaint: '아침 약 드실 시간이라는데… 이게 제 혈압약 맞나요?',
        story: '아침 경구약 투여 시간, 혈압 조절 중.',
        rxText: who(c) + '. 고혈압. ' + time + ' 경구약 코프시럽 ' + dose + ' 투여 — 투약카드로 5R을 확인하고 투약하세요.',
        rxFields: rxFields(c, '코프시럽', dose, '경구(PO)', time),
        emr: { dx: '본태성 고혈압', order: '코프시럽 ' + dose + ' PO ' + time, note: '투약 전 5R 및 알레르기 확인' },
        emergency: makeEm(rng,
          '약 컵을 건네자 환자가 “침대 옆 다른 분 약 아녜요?”라고 불안해합니다.',
          '이때 가장 올바른 행동은?',
          ['개방형으로 이름을 묻고 입원팔찌·등록번호·처방을 다시 대조한다', '대상자 확인은 이름·등록번호·팔찌 대조로 확실히 해야 합니다.'],
          [['“아니에요, 그냥 드세요”라고 말한다', '환자의 의문을 무시하면 투약 오류로 이어질 수 있습니다.'],
           ['다른 환자 이름표만 확인한다', '침대 이름표는 보조 수단이며 대상자 확인을 대신할 수 없습니다.'],
           ['약을 버리고 다음 라운드에 준다', '먼저 대상자·처방을 확인해 올바른 약인지 판단해야 합니다.']])
      };
    }
  });
  T.push({
    id: 'po-cough-pain', skill: 2, label: '기침·인후통·경구약', cond: 'pain', age: [24, 64], ward: '호흡기내과', med: true,
    vitals: { sys: [122, 140], dia: [78, 88], hr: [86, 100], rr: [18, 20], bt: [37.1, 37.8], spo2: [96, 99] },
    build: function (rng, c) {
      var dose = pick(rng, ['5mL', '10mL']); var time = pick(rng, ['10:00', '14:00']);
      return {
        complaint: '기침이 너무 잦고 목이 아파서 잠을 못 잤어요. 약 주러 오셨어요?',
        story: '기침·인후통으로 목 부위 통증, 기관지 자극 증상.',
        rxText: who(c) + '. 급성 인후염·기침. ' + time + ' 경구약 코프시럽 ' + dose + ' 투여 — 5R 확인 후 투약하세요.',
        rxFields: rxFields(c, '코프시럽', dose, '경구(PO)', time),
        emr: { dx: '급성 인후염, 기침', order: '코프시럽 ' + dose + ' PO ' + time, note: '삼킴 상태 확인 · 물컵 함께 준비' },
        emergency: makeEm(rng,
          '투약 후 환자가 “약을 삼키지 못하고 뱉어 버렸어요”라고 말합니다.',
          '이 상황에서 올바른 대응은?',
          ['환자 상태를 확인하고 담당간호사에게 알려 다시 투여할지 판단한다', '실제로 투약되지 않았으므로 임의 재투여하지 말고 보고 후 지시를 받습니다.'],
          [['아무 일 없었던 것처럼 투약 기록만 남긴다', '투약되지 않은 사실을 숨기면 기록 오류와 치료 지연이 생깁니다.'],
           ['다음 시간 약을 두 배로 준다', '처방 없이 용량을 바꿀 수 없습니다.'],
           ['물에 타서 억지로 먹인다', '흡인 위험이 있고 처방과 다른 방법입니다.']])
      };
    }
  });

  /* 3. 근육주사 */
  T.push({
    id: 'im-lowback', skill: 3, label: '요통·둔부 근육주사', cond: 'pain', age: [28, 58], ward: '정형외과', med: true,
    vitals: { sys: [118, 138], dia: [76, 88], hr: [74, 92], rr: [16, 20], bt: [36.4, 37.1], spo2: [96, 99] },
    build: function (rng, c) {
      var time = pick(rng, ['10:00', '14:00', '16:00']);
      return {
        complaint: '허리 통증 때문에 서 있기도 힘들어요. 엉덩이 주사 맞으러 왔어요.',
        story: '허리 통증으로 몸을 구부린 자세, 진통제 근육주사 예정.',
        rxText: who(c) + '. 요통. Diclofenac 4mg/2mL 둔부 근육주사(IM) ' + time + ' 처방.',
        rxFields: rxFields(c, 'Diclofenac', '4mg/2mL', '근육주사(IM)', time),
        emr: { dx: '급성 요통', order: 'Diclofenac 4mg/2mL IM ' + time, note: '둔부 위바깥쪽 · 좌골신경 회피' },
        emergency: makeEm(rng,
          '주사 직전 환자가 “예전에 다른 병원에서 주사 맞고 어지러웠어요”라고 말합니다.',
          '가장 적절한 간호는?',
          ['약물·과거 반응을 확인하고 눕힐 준비를 하며 주입 후 15분 이상 관찰한다', '주사 후 어지럼·실신 병력은 안전한 자세와 관찰이 필요합니다.'],
          [['어지럼은 그냥 잊으라고 하고 서 있는 채로 주사한다', '실신·낙상 위험이 있어 앉거나 눕혀 시행해야 합니다.'],
           ['기록하지 않고 주사만 빨리 놓는다', '과거 부작용은 반드시 확인·기록하고 보고해야 합니다.'],
           ['주사 부위를 문지르며 마사지한다', '근육주사 후 문지르면 자극·출혈 위험이 있습니다.']])
      };
    }
  });
  T.push({
    id: 'im-postop', skill: 3, label: '수술 후 통증·근육주사', cond: 'postop', age: [38, 72], ward: '외과', med: true,
    vitals: { sys: [126, 144], dia: [80, 92], hr: [86, 102], rr: [18, 22], bt: [37.0, 37.6], spo2: [95, 98] },
    build: function (rng, c) {
      var time = pick(rng, ['11:00', '15:00']);
      return {
        complaint: '수술한 데가 욱신거려요. 진통제 주사 놔 주실 수 있나요?',
        story: '수술 부위 통증으로 찡그린 표정, 진통제 근육주사 예정.',
        rxText: who(c) + '. 수술 후 통증. Diclofenac 4mg/2mL 둔부 근육주사(IM) ' + time + ' 처방.',
        rxFields: rxFields(c, 'Diclofenac', '4mg/2mL', '근육주사(IM)', time),
        emr: { dx: '수술 후 통증', order: 'Diclofenac 4mg/2mL IM ' + time, note: '출혈 경향·항응고제 복용 여부 확인' },
        emergency: makeEm(rng,
          '환자가 “혈액을 묽게 하는 약을 먹고 있다”고 말합니다.',
          '근육주사 전 가장 먼저 할 일은?',
          ['담당 의료진에게 항응고제 복용·출혈 위험을 확인하고 주사 가능 여부를 판단한다', '항응고제 복용 시 근육주사는 혈종·출혈 위험이 커 확인이 필요합니다.'],
          [['항응고제는 상관없으니 그대로 놓는다', '출혈 위험이 커 반드시 의료진 확인이 필요합니다.'],
           ['주사 부위를 세게 문질러 마사지한다', '혈종 위험을 높입니다.'],
           ['용량을 두 배로 늘려 놓는다', '처방 없이 용량 변경은 불가합니다.']])
      };
    }
  });

  /* 4. 피하주사(혈당 포함) */
  T.push({
    id: 'sc-insulin-hyper', skill: 4, label: '고혈당·식전 인슐린', cond: 'stable', age: [44, 78], ward: '내분비내과', med: true,
    vitals: { sys: [126, 146], dia: [78, 90], hr: [78, 94], rr: [16, 20], bt: [36.4, 37.1], spo2: [96, 99] },
    build: function (rng, c) {
      var bg = ri(rng, 152, 236); var dose = pick(rng, [6, 8, 10, 12]); var t = pick(rng, ['08:00 식전 30분', '11:30 식전 30분']);
      var fl = fluidObj('인슐린 약병', expiry(rng));
      return {
        complaint: '입이 너무 마르고 소변을 자주 봐요… 오늘 혈당이 높게 나왔대요.',
        story: '다갈·다뇨 호소, 식전 혈당 ' + bg + ' mg/dL.',
        rxText: who(c) + '. 제2형 당뇨. 식전 간이 혈당 ' + bg + ' mg/dL 확인. 인슐린 ' + dose + '단위 피하주사(SC) ' + t + ' 처방.',
        rxFields: rxFields(c, '인슐린(RI)', dose + '단위', '피하주사(SC)', t),
        fluid: fl,
        emr: { dx: '제2형 당뇨병', order: '식전 혈당 측정 후 인슐린 ' + dose + '단위 SC', note: '최근 혈당 ' + bg + ' mg/dL · 저혈당 증상 관찰' },
        overrides: {
          num: [setNumPatch('인슐린 단위 계산', '처방은 인슐린 ' + dose + '단위입니다. 1mL가 100단위인 인슐린 주사기에서 몇 단위 눈금까지 채우면 될까요?', dose, 0, '단위', '처방 그대로 ' + dose + '단위까지 채웁니다. 1mL=100단위이므로 ' + dose + '단위는 ' + (dose / 100).toFixed(2) + 'mL입니다.')]
        },
        emergency: makeEm(rng,
          '주사 후 환자가 “속이 허하고 식은땀이 나요”라고 말합니다. 간이혈당은 56 mg/dL입니다.',
          '이때 가장 먼저 해야 할 간호는?',
          ['15g 정도의 당질을 즉시 제공하고 15분 후 혈당을 재측정하며 담당에게 보고한다', '의식이 있는 저혈당은 15g 당질 → 15분 후 재측정이 기본입니다.'],
          [['인슐린을 한 번 더 투여한다', '저혈당 상태에서 인슐린을 더 투여하면 위험합니다.'],
           ['아무것도 먹이지 않고 두 시간 뒤에 본다', '저혈당은 즉시 교정하지 않으면 의식 저하로 진행할 수 있습니다.'],
           ['물만 마시게 하고 퇴원시킨다', '당질 보충과 재측정이 필요합니다.']])
      };
    }
  });
  T.push({
    id: 'sc-hypo', skill: 4, label: '저혈당·인슐린 투여 전 확인', cond: 'faint', age: [40, 82], ward: '내분비내과', med: true, noAllergyEm: true,
    vitals: { sys: [112, 132], dia: [68, 82], hr: [98, 118], rr: [18, 22], bt: [36.1, 36.7], spo2: [95, 98] },
    build: function (rng, c) {
      var bg = ri(rng, 48, 64); var dose = pick(rng, [6, 8, 10, 12]); var t = pick(rng, ['08:00 식전 30분', '17:30 식전 30분']);
      var fl = fluidObj('인슐린 약병', expiry(rng));
      return {
        complaint: '손이 떨리고 식은땀이 나요… 밥은 아직인데 인슐린 맞아야 하나요?',
        story: '창백한 얼굴, 손 떨림·식은땀, 식전 혈당 ' + bg + ' mg/dL.',
        rxText: who(c) + '. 제2형 당뇨. 식전 간이 혈당 ' + bg + ' mg/dL. 인슐린 ' + dose + '단위 피하주사(SC) ' + t + ' 처방 — 투여 전 상태 확인.',
        rxFields: rxFields(c, '인슐린(RI)', dose + '단위', '피하주사(SC)', t),
        fluid: fl,
        emr: { dx: '제2형 당뇨병, 저혈당', order: '식전 혈당 측정 후 인슐린 ' + dose + '단위 SC', note: '현재 혈당 ' + bg + ' mg/dL · 어지럼·식은땀' },
        overrides: {
          num: [setNumPatch('인슐린 단위 계산', '처방은 인슐린 ' + dose + '단위입니다. 1mL가 100단위인 인슐린 주사기에서 몇 단위 눈금까지 채우면 될까요?', dose, 0, '단위', '처방 그대로 ' + dose + '단위까지 채웁니다. 1mL=100단위이므로 ' + dose + '단위는 ' + (dose / 100).toFixed(2) + 'mL입니다.')]
        },
        emergency: makeEm(rng,
          '식전 혈당이 ' + bg + ' mg/dL이고 환자가 어지럼·식은땀을 호소합니다.',
          '인슐린 투여 전 가장 올바른 간호는?',
          ['인슐린 투여를 보류하고 15g 당질을 제공한 뒤 15분 후 재측정·보고한다', '저혈당에서는 인슐린을 보류하고 당질 보충 후 재측정해야 합니다.'],
          [['예정대로 인슐린을 바로 투여한다', '저혈당에서 인슐린을 투여하면 의식 저하 등 위험이 큽니다.'],
           ['혈당을 다시 재지 않고 식사만 기다린다', '즉시 당질을 제공하고 재측정해야 합니다.'],
           ['인슐린을 두 배로 투여해 식후 혈당을 맞춘다', '처방 없는 증량은 절대 금합니다.']])
      };
    }
  });

  /* 5. 피내주사 */
  T.push({
    id: 'id-ppd', skill: 5, label: '결핵 반응검사·피내주사', cond: 'stable', age: [19, 62], ward: '호흡기내과', med: true,
    vitals: { sys: [112, 132], dia: [68, 82], hr: [66, 84], rr: [16, 20], bt: [36.4, 37.0], spo2: [97, 99] },
    build: function (rng, c) {
      var t = pick(rng, ['10:00', '14:00']);
      var fl = fluidObj('주사용 바이알', expiry(rng));
      return {
        complaint: '결핵 검사 주사 놓으러 왔어요. 팔 안쪽에 맞는 거죠?',
        story: '결핵 접촉 후 PPD 반응검사 예정, 긴장 없이 안정.',
        rxText: who(c) + '. 결핵 접촉 후 선별검사. 전완 내측면 피내주사(ID) — PPD 0.1mL ' + t + '.',
        rxFields: rxFields(c, 'PPD(투베르쿨린)', '0.1mL', '피내(ID)', t),
        fluid: fl,
        emr: { dx: '결핵 접촉자 선별검사', order: 'PPD 0.1mL ID ' + t + ' · 48~72시간 후 판독', note: '전완 내측면 · 팽진 확인, 문지르지 않음' },
        emergency: makeEm(rng,
          '피내주사 직후 전완에 5~6mm 팽진이 생겼습니다.',
          '이때 올바른 설명과 간호는?',
          ['진피에 정확히 들어간 것이므로 문지르지 말고 판독 시간을 안내한다', '5~6mm 팽진은 정확한 피내주사 지표이며 문지르면 안 됩니다.'],
          [['팽진을 손으로 문질러 흡수시킨다', '팽진을 문지르면 약액이 퍼져 판독이 부정확해집니다.'],
           ['팽진이 생겼으니 즉시 주사를 다시 놓는다', '다시 놓을 필요가 없으며 오히려 판독을 방해합니다.'],
           ['팽진이 크면 근육에 들어간 것이므로 마사지한다', '팽진은 피내 주입의 정상 소견입니다.']])
      };
    }
  });
  T.push({
    id: 'id-nervous', skill: 5, label: '결핵 접촉·긴장·피내주사', cond: 'stable', age: [24, 64], ward: '알레르기내과', med: true,
    vitals: { sys: [118, 136], dia: [72, 84], hr: [78, 98], rr: [16, 20], bt: [36.5, 37.1], spo2: [97, 99] },
    build: function (rng, c) {
      var t = pick(rng, ['09:00', '13:00']);
      var fl = fluidObj('주사용 바이알', expiry(rng));
      return {
        complaint: '검사 때문에 너무 긴장돼요. 아프면 어떡하죠?',
        story: '검사 전 긴장으로 어깨에 힘이 들어가 있고 맥박이 약간 빠름.',
        rxText: who(c) + '. 결핵 접촉 후 선별검사. 전완 내측면 피내주사(ID) — PPD 0.1mL ' + t + '.',
        rxFields: rxFields(c, 'PPD(투베르쿨린)', '0.1mL', '피내(ID)', t),
        fluid: fl,
        emr: { dx: '결핵 접촉자 선별검사', order: 'PPD 0.1mL ID ' + t, note: '시술 전 불안 완화 설명 · 팔 위치 안정' },
        emergency: makeEm(rng,
          '시술 직전 환자가 긴장해 팔을 움츠리며 주사를 거부합니다.',
          '가장 적절한 대응은?',
          ['시술 목적·통증 정도·소요 시간을 설명하고 팔을 편안히 고정하도록 돕는다', '정확한 설명과 안정된 자세가 검사 정확도와 안전을 높입니다.'],
          [['팔을 강제로 누르고 바로 찌른다', '강제 시 협조가 어렵고 상처·부정확한 주입 위험이 있습니다.'],
           ['설명 없이 다른 곳을 찌른다', '환자 안전과 동의를 무시한 행동입니다.'],
           ['검사를 취소하고 다시 오라고만 한다', '먼저 불안을 완화하고 시행 가능성을 확인해야 합니다.']])
      };
    }
  });

  /* 6. 정맥 수액 주입 */
  function ivTemplate(id, label, cond, age, ward, vSpec, noAllergyEm) {
    return {
      id: id, skill: 6, label: label, cond: cond, age: age, ward: ward, med: true, noAllergyEm: !!noAllergyEm,
      vitals: vSpec,
      build: function (rng, c) {
        var vol = pick(rng, [500, 750, 1000]);
        var hours = pick(rng, [4, 6, 8]);
        var factor = pick(rng, [15, 20]);
        var gtt = Math.round(vol * factor / (hours * 60));
        var medName = pick(rng, FLUIDS);
        var name = medName + ' ' + vol + 'mL';
        var flName = name + ' 수액백';
        var startH = pick(rng, [9, 10, 11]);
        var endH = startH + hours;
        var fl = fluidObj(flName, expiry(rng));
        var oldBag = '5% DW 500mL 수액백';
        var ren = {}; ren[oldBag] = flName;
        var em;
        if (id === 'iv-dehydrated') {
          em = makeEm(rng,
            '수액 주입 20분 후 주사 부위가 붓고 차갑게 느껴지며 환자가 “아파요”라고 말합니다.',
            '가장 적절한 대응은?',
            ['주입을 멈추고 카테터 상태를 확인한 뒤 제거·재천자하고 담당에게 보고한다', '수액 삼출(infiltration) 의심 시 즉시 중단하고 부위를 사정해야 합니다.'],
            [['속도를 더 올려 빨리 넣는다', '삼출을 악화시키고 조직 손상을 키웁니다.'],
             ['바늘을 그대로 두고 따뜻한 물을 붓는다', '감염·화상 위험이 있고 카테터 확인이 먼저입니다.'],
             ['그냥 다음 수액으로 바꿔 연결한다', '부위 확인과 보고 없이 계속하면 손상이 진행됩니다.']]);
        } else {
          em = makeEm(rng,
            '점적통 아래 튜브에 길게 이어진 공기방울이 보입니다.',
            '이때 올바른 조치와 간호는?',
            ['롤러 조절기를 잠그고 튜브 공기를 제거한 뒤 프라이밍을 다시 확인한다', '공기 색전 위험을 막기 위해 즉시 잠그고 공기를 제거해야 합니다.'],
            [['공기가 조금 있으면 그대로 주입한다', '공기 색전 위험이 있어 그대로 주입하면 안 됩니다.'],
             ['수액백을 흔들어 공기를 아래로 보낸다', '오히려 튜브로 공기가 내려갈 수 있습니다.'],
             ['속도만 느리게 줄이고 그대로 둔다', '공기 제거가 먼저입니다.']]);
        }
        return {
          complaint: id === 'iv-dehydrated' ? '입이 바짝 마르고 어지러운데… 물도 토해서 수액을 맞아야 한다고 들었어요.' : '계속 토하고 속이 쓰려요… 수액을 맞아야 하나요?',
          story: id === 'iv-dehydrated' ? '탈수·저혈압, 피부 건조·어지럼 호소.' : '구토 후 탈수, 얼굴이 축축 처진 상태.',
          rxText: who(c) + '. ' + (id === 'iv-dehydrated' ? '급성 위장염·탈수' : '구토·탈수') + '. ' + name + ' IV ' + pad2(startH) + ':00~' + pad2(endH) + ':00(' + hours + '시간), ' + factor + 'gtt/mL 세트 처방.',
          rxFields: ['등록번호 ' + c.patient.regNo, '대상자명 ' + c.patient.name, '약명 ' + medName, '용량 ' + vol + 'mL', '투여경로 정맥(IV)', '시간 ' + pad2(startH) + ':00~' + pad2(endH) + ':00 (' + hours + '시간)'],
          fluid: fl,
          itemRenames: ren,
          calc: { vol: vol, hours: hours, factor: factor, gtt: gtt },
          emr: { dx: id === 'iv-dehydrated' ? '급성 위장염·탈수' : '구토·탈수', order: name + ' IV ' + hours + '시간 · ' + factor + 'gtt/mL', note: '총 ' + vol + 'mL · 분당 방울 수 계산 필요' },
          overrides: {
            num: [setNumPatch('점적 속도 계산', vol + 'mL를 ' + hours + '시간 동안 ' + factor + 'gtt/mL 수액세트로 주입할 때 분당 방울 수(gtt/min)는?', gtt, 1, 'gtt/min', vol + 'mL × ' + factor + 'gtt/mL ÷ ' + (hours * 60) + '분 = ' + (vol * factor / (hours * 60)).toFixed(1) + ' → 분당 ' + gtt + '방울입니다.')]
          },
          emergency: em
        };
      }
    };
  }
  T.push(ivTemplate('iv-dehydrated', '탈수·저혈압·수액', 'shock', [35, 78], '내과', { sys: [82, 96], dia: [48, 60], hr: [108, 128], rr: [20, 24], bt: [37.6, 38.3], spo2: [95, 98] }));
  T.push(ivTemplate('iv-vomiting', '구토·탈수·수액', 'faint', [24, 68], '응급실', { sys: [88, 102], dia: [50, 58], hr: [102, 118], rr: [20, 24], bt: [36.8, 37.6], spo2: [95, 98] }, true));

  /* 7. 수혈요법 */
  function transfusionTemplate(id, label, cond, age, ward, vSpec, emBuilder) {
    return {
      id: id, skill: 7, label: label, cond: cond, age: age, ward: ward, med: true, noAllergyEm: true,
      vitals: vSpec,
      build: function (rng, c) {
        var vol = pick(rng, [250, 300]); var hours = pick(rng, [3, 4]); var factor = 20;
        var gtt = Math.round(vol * factor / (hours * 60));
        var exp = '2026.' + pad2(12) + '.' + pad2(ri(rng, 21, 29));
        var fl = fluidObj('혈액제제 백(라벨)', exp);
        return {
          complaint: '숨이 차고 어지러워요… 피를 받아야 한다고 들었어요.',
          story: '빈혈·어지럼, 피부 창백, 활동 시 호흡곤란.',
          rxText: who(c) + '. 빈혈(Hb 7.1 g/dL). 농축적혈구(PRC) 1unit(' + vol + 'mL) IV — ' + hours + '시간 동안 수혈세트(' + factor + 'gtt/mL)로 주입.',
          rxFields: ['등록번호 ' + c.patient.regNo, '대상자명 ' + c.patient.name, '약명 농축적혈구(PRC)', '용량 1unit(' + vol + 'mL)', '투여경로 정맥(IV)', '시간 10:00 · ' + hours + '시간 이내'],
          fluid: fl,
          calc: { vol: vol, hours: hours, factor: factor, gtt: gtt },
          emr: { dx: '중증 빈혈(Hb 7.1)', order: 'PRC 1unit ' + vol + 'mL IV ' + hours + '시간 · 20gtt/mL', note: '2인 대조 확인 · 0.9% 생리식염수만 사용 · 시작 15분 관찰' },
          overrides: {
            num: [setNumPatch('수혈 속도 계산', 'PRC ' + vol + 'mL를 ' + hours + '시간 동안 ' + factor + 'gtt/mL 수혈세트로 주입할 때 분당 방울 수는?', gtt, 1, 'gtt/min', vol + ' × ' + factor + ' ÷ ' + (hours * 60) + ' ≈ ' + (vol * factor / (hours * 60)).toFixed(1) + ' → 분당 ' + gtt + '방울입니다. 수혈 시작 후 15분간은 더 천천히 관찰합니다.')]
          },
          emergency: emBuilder(rng, c)
        };
      }
    };
  }
  T.push(transfusionTemplate('transfusion-anemia', '빈혈·수혈', 'faint', [50, 84], '혈액내과', { sys: [96, 112], dia: [58, 70], hr: [98, 116], rr: [20, 24], bt: [36.4, 37.0], spo2: [94, 97] }, function (rng) {
    return makeEm(rng,
      '수혈 시작 15분 후 환자가 오한과 가슴 답답함을 호소하고 팔에 발진이 보입니다.',
      '가장 먼저 해야 할 조치는?',
      ['수혈을 즉시 중단하고 0.9% 생리식염수로 유지하며 활력징후 확인 후 의사·혈액은행에 보고한다', '급성 수혈 반응 의심 시 즉시 중단·생리식염수 유지·보고가 원칙입니다.'],
      [['수혈 속도를 조금 줄이고 계속한다', '급성 수혈 반응에서는 즉시 중단해야 합니다.'],
       ['항히스타민제를 임의로 투여하고 계속한다', '처방과 의료진 판단 없이 투여할 수 없고 수혈은 중단해야 합니다.'],
       ['발진이 가라앉을 때까지 그대로 관찰만 한다', '호흡곤란·아나필락시스로 진행할 수 있어 즉시 조치가 필요합니다.']]);
  }));
  T.push(transfusionTemplate('transfusion-postop', '수술 후 빈혈·수혈', 'postop', [40, 76], '외과', { sys: [104, 120], dia: [62, 74], hr: [90, 106], rr: [18, 22], bt: [36.8, 37.4], spo2: [95, 98] }, function (rng) {
    return makeEm(rng,
      '수혈 직전 혈액백 라벨과 환자 팔찌를 대조하던 중 이름 표기가 서로 달라 보입니다.',
      '이때 올바른 행동은?',
      ['수혈을 보류하고 담당자 2인이 처방·혈액형·교차시험·팔찌를 다시 확인할 때까지 시작하지 않는다', '수혈 대조 불일치는 치명적 오류로 이어질 수 있어 반드시 2인 재확인 후 진행합니다.'],
      [['비슷해 보이니 그대로 수혈을 시작한다', '수혈 오류는 치명적이므로 의심되면 즉시 보류해야 합니다.'],
       ['환자에게 이름만 다시 묻고 진행한다', '2인 대조와 라벨·혈액형·교차시험 확인이 필요합니다.'],
       ['혈액백을 포도당액과 섞어 희석한다', '수혈은 0.9% 생리식염수만 사용하며 포도당은 용혈을 일으킬 수 있습니다.']]);
  }));

  /* 8. 간헐적 위관영양 */
  function ngTemplate(id, label, cond, age, ward, vSpec, complaint, story, emText, emCorrect, emWrongs) {
    return {
      id: id, skill: 8, label: label, cond: cond, age: age, ward: ward, med: true,
      vitals: vSpec,
      build: function (rng, c) {
        var vol = pick(rng, [200, 250, 300]); var mins = pick(rng, [30, 45, 60]);
        var rate = Math.round(vol / (mins / 60));
        return {
          complaint: complaint, story: story,
          rxText: who(c) + '. 뇌졸중·연하곤란. 위관영양액 ' + vol + 'mL를 ' + mins + '분 동안 간헐적으로 주입.',
          rxFields: ['등록번호 ' + c.patient.regNo, '대상자명 ' + c.patient.name, '약명 위관영양액', '용량 ' + vol + 'mL', '투여경로 위관(NG)', '시간 12:00 · ' + mins + '분'],
          calc: { vol: vol, mins: mins, rate: rate },
          emr: { dx: '뇌졸중·연하곤란', order: '위관영양액 ' + vol + 'mL / ' + mins + '분 NG', note: '주입 전 위관 위치·잔류량 확인' },
          overrides: {
            num: [setNumPatch('주입 속도', vol + 'mL를 ' + mins + '분 동안 주입할 때 시간당 주입 속도는?', rate, 5, 'mL/시간', vol + 'mL ÷ ' + (mins / 60).toFixed(1) + '시간 = ' + rate + 'mL/시간입니다. 천천히 주입해야 흡인·설사를 줄입니다.')]
          },
          emergency: makeEm(rng, emText, '이 상황에서 가장 적절한 간호는?', emCorrect, emWrongs)
        };
      }
    };
  }
  T.push(ngTemplate('ng-stroke', '뇌졸중·위관영양', 'neuro', [58, 84], '신경과', { sys: [132, 156], dia: [78, 92], hr: [72, 92], rr: [16, 20], bt: [36.4, 37.1], spo2: [95, 98] },
    '삼키기가 힘들어서 물도 잘 못 넘겨요… 코로 영양액을 넣어야 하나요?', '뇌졸중 후 연하곤란, 얼굴 한쪽 마비.',
    '영양액 주입 전 주사기로 위 내용물을 확인했더니 150mL가 그대로 나옵니다.', '주입을 보류하고 잔류량을 담당에게 보고한 뒤 재평가를 받는다',
    [['잔류량은 상관없으니 예정량을 그대로 주입한다', '잔류량이 많으면 흡인·구토 위험이 커 보류하고 평가해야 합니다.'], ['잔류액을 버리고 바로 두 배로 주입한다', '처방 없는 증량·보류 판단은 위험합니다.'], ['주사기로 강하게 밀어 넣는다', '흡인과 위 손상 위험이 큽니다.']]));
  T.push(ngTemplate('ng-rehab', '재활·연하곤란·위관영양', 'stable', [22, 72], '재활의학과', { sys: [118, 138], dia: [72, 84], hr: [74, 92], rr: [18, 22], bt: [37.1, 37.8], spo2: [94, 97] },
    '밥을 잘 못 삼켜서 배가 고파요… 오늘 영양액은 언제 넣나요?', '연하곤란으로 경구 섭취 제한, 위관영양 유지 중.',
    '영양액을 주입하던 중 환자가 사레들려 기침하고 얼굴이 붉어집니다.', '즉시 주입을 멈추고 기도 확인·흡인 대비·SpO2 측정 후 보고한다',
    [['물을 더 넣어 목을 축여 준다', '흡인 위험이 커 물을 추가하면 안 됩니다.'], ['속도를 빠르게 해 빨리 끝낸다', '흡인 악화 위험이 있습니다.'], ['그대로 두고 5분 뒤 다시 본다', '즉시 중단하고 기도 사정이 필요합니다.']]));

  /* 9. 단순도뇨 */
  T.push({
    id: 'straight-postop', skill: 9, label: '수술 후 요정체·단순도뇨', cond: 'abdomen', age: [32, 74], ward: '외과',
    vitals: { sys: [124, 146], dia: [76, 90], hr: [84, 102], rr: [18, 22], bt: [36.8, 37.5], spo2: [96, 99] },
    build: function (rng, c) {
      return {
        complaint: '배가 너무 빵빵하고 소변이 안 나와요… 소변을 빼 주셔야 하나요?',
        story: '수술 후 8시간 소변 없음, 아랫배 팽만·통증 표정.',
        rxText: who(c) + '. 수술 후 요정체·방광팽만. 단순도뇨로 소변 배출 후 양·성상 측정.',
        emr: { dx: '수술 후 요정체', order: 'Straight catheterization · 소변량·색·성상 측정', note: '방광팽만 · 복부 통증 · 자발 배뇨 없음' },
        emergency: makeEm(rng,
          '도뇨관으로 소변이 900mL 배출된 직후 환자가 어지럽고 혈압이 내려갑니다.',
          '가장 먼저 해야 할 간호는?',
          ['배출을 서서히 조절하고 즉시 눕혀 활력징후 확인·의료진에게 보고한다', '방광 감압 후 저혈압·미주신경 반응이 올 수 있어 안전하게 눕히고 관찰해야 합니다.'],
          [['다른 900mL를 더 빨리 빼낸다', '점진적 감압과 활력징후 확인이 우선입니다.'],
           ['환자를 앉힌 채 화장실로 보낸다', '실신·낙상 위험이 큽니다.'],
           ['도뇨관을 즉시 빼고 귀가시킨다', '상태 확인과 보고가 먼저입니다.']])
      };
    }
  });
  T.push({
    id: 'straight-retention-old', skill: 9, label: '고령·요정체·단순도뇨', cond: 'abdomen', age: [62, 86], ward: '비뇨기과',
    vitals: { sys: [146, 160], dia: [86, 94], hr: [86, 100], rr: [18, 20], bt: [36.6, 37.2], spo2: [95, 98] },
    build: function (rng, c) {
      return {
        complaint: '소변이 시원하게 안 나오고 아랫배가 딴딴해요… 자꾸 화장실만 가요.',
        story: '고령, 잔뇨감·하복부 팽만, 배뇨 시 통증.',
        rxText: who(c) + '. 요정체·잔뇨감. 단순도뇨로 소변을 배출하고 양을 측정하세요.',
        emr: { dx: '요정체, 전립선 비대 의심', order: 'Straight catheterization · 소변 배출량 측정', note: '하복부 팽만 · 잔뇨감 · 배뇨통' },
        emergency: makeEm(rng,
          '단순도뇨 후 600mL가 배출되었고 환자가 “시원해요”라고 말합니다.',
          '이때 올바른 간호는?',
          ['배출량·색·냄새를 기록하고 수분 섭취·재발 여부를 관찰하며 담당에게 보고한다', '도뇨 후에는 소변 특성 기록과 재발 관찰이 필요합니다.'],
          [['바로 퇴원시키고 기록은 나중에 한다', '배출량·특성 기록과 경과 관찰이 필요합니다.'],
           ['소변을 버리지 않고 다시 넣는다', '재감염 위험이 있어 하지 않습니다.'],
           ['수분을 전혀 마시지 못하게 한다', '수분 섭취 제한은 처방에 따라 다르며 무조건 금하면 탈수 위험이 있습니다.']])
      };
    }
  });

  /* 10. 유치도뇨 */
  T.push({
    id: 'indwelling-old', skill: 10, label: '고령·요정체·유치도뇨', cond: 'abdomen', age: [68, 90], ward: '비뇨기과',
    vitals: { sys: [132, 154], dia: [76, 90], hr: [78, 96], rr: [18, 22], bt: [36.8, 37.6], spo2: [94, 97] },
    build: function (rng, c) {
      return {
        complaint: '소변이 안 나와서 배가 터질 것 같아요… 도뇨관을 꽂아야 한다죠?',
        story: '고령, 방광팽만·복부 통증, 자발 배뇨 없음.',
        rxText: who(c) + '. 요정체·복부팽만. 유치도뇨관(14~16Fr, 2-way) 삽입·고정 후 소변량 측정.',
        emr: { dx: '요정체, 신경인성 방광 의심', order: 'Indwelling catheter 14~16Fr 2-way', note: '풍선에는 멸균증류수 · 소변 나온 후 1~2cm 더 삽입' },
        emergency: makeEm(rng,
          '도뇨관을 넣자 소변이 나오기 시작했습니다.',
          '풍선을 부풀리기 전 올바른 순서는?',
          ['도뇨관을 1~2cm 더 넣어 방광 안에 있음을 확인한 뒤 멸균증류수로 풍선을 부풀린다', '소변이 나온 뒤 조금 더 삽입해 풍선이 요도가 아닌 방광 안에 있게 해야 합니다.'],
          [['소변이 나온 즉시 풍선을 바로 부풀린다', '요도 안에서 풍선이 부풀면 심한 통증·손상이 생깁니다.'],
           ['생리식염수로 풍선을 부푼다', '풍선에는 멸균증류수를 사용해 결정화·누출을 피합니다.'],
           ['도뇨관을 빼고 다시 넣는다', '불필요한 재삽입은 요도 손상·감염 위험을 높입니다.']])
      };
    }
  });
  T.push({
    id: 'indwelling-postop', skill: 10, label: '수술 후 배뇨곤란·유치도뇨', cond: 'postop', age: [42, 72], ward: '외과',
    vitals: { sys: [136, 152], dia: [78, 90], hr: [88, 104], rr: [18, 22], bt: [37.0, 37.6], spo2: [95, 98] },
    build: function (rng, c) {
      return {
        complaint: '수술 후 소변이 안 나와서 배가 아파요… 참을 수가 없어요.',
        story: '수술 후 배뇨곤란, 아랫배 팽만과 통증.',
        rxText: who(c) + '. 수술 후 배뇨곤란·요정체. 유치도뇨관(14~16Fr, 2-way) 삽입·고정 후 소변량 측정.',
        emr: { dx: '수술 후 요정체', order: 'Indwelling catheter 14~16Fr 2-way', note: '수술 후 배뇨곤란 · 방광팽만' },
        emergency: makeEm(rng,
          '도뇨관을 대퇴부에 고정한 뒤 환자가 “당기는 느낌이 나고 아파요”라고 말합니다.',
          '가장 적절한 간호는?',
          ['고정 위치와 느슨함을 확인하고 도뇨관이 팽팽하게 당기지 않도록 조정한 뒤 통증·피부를 사정한다', '고정이 팽팽하면 요도 자극·손상이 생길 수 있어 위치를 확인해야 합니다.'],
          [['괜찮다며 그대로 두고 돌아선다', '통증과 고정 상태를 확인해야 합니다.'],
           ['도뇨관을 당겨 더 세게 고정한다', '요도 손상 위험이 커집니다.'],
           ['도뇨관을 임의로 제거한다', '의료진 판단 없이 제거하면 요폐가 재발할 수 있습니다.']])
      };
    }
  });

  /* 11. 배출관장 */
  T.push({
    id: 'enema-3d', skill: 11, label: '3일 변비·복부팽만', cond: 'abdomen', age: [30, 72], ward: '소화기내과',
    vitals: { sys: [124, 144], dia: [76, 88], hr: [78, 96], rr: [18, 22], bt: [36.6, 37.3], spo2: [96, 99] },
    build: function (rng, c) {
      return {
        complaint: '3일째 변을 못 봤어요… 배가 빵빵하고 더부룩해요.',
        story: '3일 변비, 복부 팽만·단단한 촉감, 배변 없음.',
        rxText: who(c) + '. 3일 변비·복부팽만. 글리세린 관장액으로 배출관장을 시행하세요.',
        emr: { dx: '변비(3일)', order: '배출관장 · 글리세린 관장액', note: '복부팽만 · 좌측 심스 자세 · 관장액 온도 확인' },
        emergency: makeEm(rng,
          '관장액을 주입하던 중 환자가 갑자기 복통을 호소하며 배를 움츠립니다.',
          '가장 적절한 조치는?',
          ['주입을 중단하고 활력징후·복부를 사정한 뒤 담당에게 보고한다', '심한 복통은 천공·경련 등 위험 신호일 수 있어 중단하고 사정해야 합니다.'],
          [['참으라고 하고 더 빨리 주입한다', '복통 악화·손상 위험이 커 중단해야 합니다.'],
           ['관장액을 두 배로 넣는다', '금기입니다.'],
           ['즉시 화장실로 뛰어가게 한다', '상태 확인과 안전한 이동이 먼저입니다.']])
      };
    }
  });
  T.push({
    id: 'enema-5d', skill: 11, label: '5일 변비·고령·배출관장', cond: 'abdomen', age: [58, 86], ward: '노인병동',
    vitals: { sys: [142, 160], dia: [80, 92], hr: [72, 90], rr: [16, 20], bt: [36.4, 37.0], spo2: [95, 98] },
    build: function (rng, c) {
      return {
        complaint: '5일째 변을 못 봤어요… 배가 돌처럼 단단하고 아파요.',
        story: '고령, 5일 변비·복부팽만, 하복부 불편감.',
        rxText: who(c) + '. 5일 변비·복부팽만. 글리세린 관장액으로 배출관장을 시행하세요.',
        emr: { dx: '중증 변비(5일)', order: '배출관장 · 글리세린 관장액', note: '낙상 고위험 · 관장 중 어지럼 관찰' },
        emergency: makeEm(rng,
          '관장 후 화장실 이동을 돕던 중 환자가 어지럽다고 말합니다.',
          '가장 먼저 해야 할 간호는?',
          ['이동을 멈추고 즉시 눕혀 낙상 예방과 활력징후 확인 후 보고한다', '관장 후 미주신경 반응·저혈압으로 어지럼이 올 수 있어 안전 확보가 우선입니다.'],
          [['빨리 화장실에 도착하도록 더 걷게 한다', '실신·낙상 위험이 높습니다.'],
           ['물을 마시게 하고 혼자 두고 나온다', '지지와 관찰이 필요합니다.'],
           ['혈압과 상관없이 바로 변기에 앉힌다', '의식·어지럼을 먼저 사정해야 합니다.']])
      };
    }
  });

  /* 12. 수술 전 간호 */
  T.push({
    id: 'preop-gallbladder', skill: 12, label: '복강경 담낭절제 예정', cond: 'stable', age: [32, 66], ward: '외과',
    vitals: { sys: [118, 138], dia: [74, 86], hr: [76, 96], rr: [16, 20], bt: [36.4, 37.0], spo2: [96, 99] },
    build: function (rng, c) {
      return {
        complaint: '수술이 처음이라 너무 긴장돼요… 뭘 준비해야 하죠?',
        story: '수술 예정, 불안으로 어깨에 힘이 들어가 있음.',
        rxText: who(c) + '. 복강경 담낭절제술 예정. 수술 전 간호(심호흡 격려·피부준비·주의사항 교육)를 시행하세요.',
        emr: { dx: '담석증', order: '복강경 담낭절제술 예정', note: '금식 상태 확인 · 피부 준비 · 심호흡 교육 · 주의사항 설명' },
        emergency: makeEm(rng,
          '수술 전 금식 교육을 했는데 환자가 “아까 목이 말라서 물을 마셨어요”라고 말합니다.',
          '이때 올바른 행동은?',
          ['즉시 수술실·담당 의사에게 알리고 수술 일정과 금식 상태를 재확인한다', '금식 위반은 흡인 위험을 높여 반드시 즉시 보고하고 일정 재확인을 받아야 합니다.'],
          [['물은 금식에 해당하지 않으니 그대로 둔다', '수술 전 금식에는 물도 포함될 수 있습니다.'],
           ['환자를 혼내고 다음에 다시 말하지 않게 한다', '환자 안전이 우선이며 보고가 필요합니다.'],
           ['수술실에 가지 않고 조용히 수술을 취소한다', '의료진 판단과 일정 조율이 필요합니다.']])
      };
    }
  });
  T.push({
    id: 'preop-anxiety', skill: 12, label: '수술 전 불안·호흡훈련', cond: 'stable', age: [45, 78], ward: '외과',
    vitals: { sys: [126, 146], dia: [78, 90], hr: [84, 102], rr: [18, 22], bt: [36.5, 37.2], spo2: [95, 98] },
    build: function (rng, c) {
      return {
        complaint: '기침을 잘 못하겠어요… 수술 후 폐렴 걸리면 어떡하죠?',
        story: '수술 예정, 심호흡·기침 훈련에 대한 불안 호소.',
        rxText: who(c) + '. 복부 수술 예정. 수술 전 간호(심호흡 격려·피부준비·주의사항 교육)를 시행하세요.',
        emr: { dx: '복부 종양, 수술 예정', order: '수술 전 심호흡·기침 훈련', note: '수술 부위 지지 기법 교육 · 통증 조절 계획 안내' },
        emergency: makeEm(rng,
          '심호흡 연습 중 환자가 “배가 아플까 봐 기침을 못 하겠어요”라고 말합니다.',
          '가장 적절한 교육은?',
          ['베개나 손으로 수술 부위를 가볍게 지지하며 천천히 심호흡·기침하도록 돕는다', '수술 부위를 지지하면 통증을 줄이고 기침·심호흡을 효과적으로 할 수 있습니다.'],
          [['기침은 전혀 하지 말라고 교육한다', '무기폐·폐렴 예방을 위해 지지하며 기침을 격려해야 합니다.'],
           ['복대를 너무 꽉 조여 숨을 못 쉬게 한다', '과도한 압박은 호흡을 방해합니다.'],
           ['통증은 있을 수 없으니 참으라고만 한다', '지지 방법과 통증 사정이 필요합니다.']])
      };
    }
  });

  /* 13. 수술 후 간호 */
  function postopTemplate(id, label, cond, age, ward, vSpec, emBanner, emCorrect, emWrongs) {
    return {
      id: id, skill: 13, label: label, cond: cond, age: age, ward: ward, med: true,
      vitals: vSpec,
      build: function (rng, c) {
        var vol = pick(rng, [80, 120, 160, 200]); var hours = pick(rng, [4, 5, 6]); var rate = Math.round(vol / hours);
        return {
          complaint: '수술한 자리가 욱신거리고 배액통도 차는 것 같아요…',
          story: '수술 후 복부 통증·배액관 유치, PCA 사용 중.',
          rxText: who(c) + '. 복부 수술 후 1일째. Hemovac·JP drain 관리와 IV PCA 사용을 교육·시행하세요.',
          rxFields: ['등록번호 ' + c.patient.regNo, '대상자명 ' + c.patient.name, '약명 IV PCA(펜타닐)', '용량 기저 1mL/h', '투여경로 정맥(IV)', '시간 지속 · 필요 시 bolus'],
          calc: { vol: vol, hours: hours, rate: rate },
          emr: { dx: '복부 수술 후 상태', order: 'Hemovac 관리 · IV PCA 유지', note: hours + '시간 배액 ' + vol + 'mL · 시간당 배액량 계산 필요' },
          overrides: {
            num: [setNumPatch('시간당 배액량', hours + '시간 동안 Hemovac에 배액 ' + vol + 'mL가 모였습니다. 시간당 배액량은?', rate, 0, 'mL/시간', vol + 'mL ÷ ' + hours + '시간 = ' + rate + 'mL/시간입니다. 배액량·색·냄새를 주기적으로 사정합니다.')]
          },
          emergency: makeEm(rng, emBanner, '가장 적절한 간호는?', emCorrect, emWrongs)
        };
      }
    };
  }
  T.push(postopTemplate('postop-heamovac', '복부수술 후·배액관·PCA', 'postop', [38, 74], '외과', { sys: [122, 142], dia: [74, 88], hr: [84, 102], rr: [18, 22], bt: [37.0, 37.8], spo2: [95, 98] },
    'Hemovac 배액양이 갑자기 늘고 선홍색이며 1시간 동안 150mL가 나왔습니다.', '배액량·색을 기록하고 활력징후 확인 후 담당 의료진에게 즉시 보고한다',
    [['배액통을 비우고 기록 없이 그대로 둔다', '출혈 의심 소견은 기록과 즉시 보고가 필요합니다.'], ['배액통을 세게 눌러 더 빼낸다', '출혈을 악화시킬 수 있습니다.'], ['정상적인 회복 과정이라며 관찰하지 않는다', '선홍색 다량 배액은 출혈 신호일 수 있습니다.']]));
  T.push(postopTemplate('postop-appendectomy', '맹장수술 후·배액관', 'postop', [18, 48], '외과', { sys: [116, 134], dia: [72, 84], hr: [78, 96], rr: [16, 20], bt: [36.8, 37.6], spo2: [96, 99] },
    'PCA를 누른 뒤 환자가 몹시 졸려 하고 호흡수가 분당 10회로 떨어졌습니다.', 'PCA 사용을 중단하고 산소·기도를 확인하며 활력징후 측정 후 즉시 보고한다',
    [['진통 효과가 좋은 것이니 PCA를 계속 누르게 한다', '호흡억제 위험이 있어 즉시 중단·사정해야 합니다.'], ['그냥 잠든 것이라며 깨우지 않는다', '의식·호흡 저하는 응급 신호입니다.'], ['다른 진통제를 처방 없이 추가한다', '임의 투여는 금합니다.']]));

  /* 14. 입원관리하기 */
  function admissionTemplate(id, label, cond, age, ward, vSpec, complaint, story, emBanner, emCorrect, emWrongs) {
    return {
      id: id, skill: 14, label: label, cond: cond, age: age, ward: ward,
      vitals: vSpec,
      build: function (rng, c) {
        var h = ri(rng, 152, 176); var w = ri(rng, 46, 82); var bmi = round1(w / Math.pow(h / 100, 2));
        return {
          complaint: complaint, story: story,
          rxText: who(c) + '. 신규 입원, 키 ' + h + 'cm·체중 ' + w + 'kg. 입원관리하기(활력징후·간호정보조사·위험도 사정·오리엔테이션).',
          calc: { height: h, weight: w, bmi: bmi },
          emr: { dx: '신규 입원', order: '입원관리 · 낙상/욕창 위험도 사정', note: '키 ' + h + 'cm · 체중 ' + w + 'kg · BMI 계산 필요' },
          overrides: {
            num: [setNumPatch('BMI 계산', '키 ' + h + 'cm, 체중 ' + w + 'kg인 대상자의 BMI를 소수 첫째 자리까지 구하면? (체중 ÷ 키(m)²)', bmi, 0.4, 'kg/m²', w + ' ÷ ' + (h / 100).toFixed(2) + '² = ' + bmi + '입니다.')]
          },
          emergency: makeEm(rng, emBanner, '가장 적절한 간호는?', emCorrect, emWrongs)
        };
      }
    };
  }
  T.push(admissionTemplate('admission-fall', '신규 입원·낙상위험', 'stable', [65, 86], '내과', { sys: [128, 148], dia: [74, 86], hr: [70, 88], rr: [16, 20], bt: [36.4, 37.0], spo2: [95, 98] },
    '처음 입원했는데 화장실 가는 것도 어렵고 넘어질까 봐 걱정돼요.', '신규 입원 고령 환자, 낙상 고위험 사정 필요.',
    '입원 오리엔테이션 중 환자가 혼자 화장실에 가려고 침대에서 일어납니다.', '곁에서 지지해 안전하게 앉히고 호출벨·침상 낮추기·낙상 예방 환경을 확인한다',
    [['빨리 갔다 오라고 혼자 보낸다', '낙상 고위험 환자는 혼자 이동하면 안 됩니다.'], ['침대를 높이고 그대로 둔다', '침상을 낮추고 호출벨을 손 닿는 곳에 두어야 합니다.'], ['화장실을 못 가게만 하고 환경은 그대로 둔다', '안전 환경과 이동 도움이 필요합니다.']]));
  T.push(admissionTemplate('admission-observe', '신규 입원·복통 관찰', 'abdomen', [22, 54], '소화기내과', { sys: [122, 140], dia: [74, 84], hr: [82, 100], rr: [18, 20], bt: [37.2, 38.0], spo2: [96, 99] },
    '배가 아파서 입원했는데… 뭐부터 확인해 주시나요?', '복통으로 신규 입원, 배를 움츠리고 있음.',
    '입원 정보조사 중 환자가 갑자기 얼굴이 창백해지며 식은땀을 흘립니다.', '조사를 중단하고 즉시 눕혀 활력징후 측정·의료진 보고·의식 상태 확인',
    [['질문을 끝까지 다 하고 나서 본다', '급성 악화 신호 시 즉시 사정해야 합니다.'], ['물을 마시게 하고 앉아 있게 한다', '상태 악화 시 안전한 자세와 활력징후 확인이 우선입니다.'], ['그냥 긴장한 것이라며 다음 질문을 이어간다', '창백·식은땀은 쇼크 신호일 수 있습니다.']]));

  /* 15. 보호 장구 착용 및 폐기물관리 */
  T.push({
    id: 'isolation-contact', skill: 15, label: '접촉주의 격리실 입실', cond: 'isolation', age: [30, 78], ward: '격리병동',
    vitals: { sys: [120, 140], dia: [74, 86], hr: [78, 96], rr: [16, 20], bt: [37.2, 38.0], spo2: [95, 98] },
    build: function (rng, c) {
      return {
        complaint: '격리실이라고 들었는데… 보호복은 어떻게 입어야 하나요?',
        story: '접촉주의 격리실 입실 예정, 보호 장구 준비 필요.',
        rxText: who(c) + '. 접촉주의 격리 대상자. 보호 장구를 착용하고 병실 입실·폐기물을 분리배출하세요.',
        emr: { dx: '접촉주의 감염 의심', order: '격리실 입실 · 보호 장구 착용', note: '장갑·가운 착용 후 입실 · 폐기물은 일반 의료폐기물' },
        emergency: makeEm(rng,
          '격리실에서 나와 장갑을 벗은 뒤 손위생을 하지 않고 안경을 만집니다.',
          '가장 먼저 해야 할 행동은?',
          ['즉시 손위생을 하고 장갑·보호 장구 제거 순서를 다시 확인한다', '장갑 제거 후 손위생은 감염 전파 차단의 핵심입니다.'],
          [['안경은 깨끗하니 그냥 쓴다', '오염된 손이 얼굴·점막으로 감염을 옮길 수 있습니다.'],
           ['장갑을 다시 끼고 침상을 정리한다', '손위생 없이 다시 만지면 교차오염이 이어집니다.'],
           ['보호 장구는 다 벗었으니 손은 씻지 않아도 된다', '장갑은 손이 오염을 막아주지 않으며 제거 후 반드시 손위생을 합니다.']])
      };
    }
  });
  T.push({
    id: 'isolation-droplet', skill: 15, label: '비말주의 격리실 입실', cond: 'isolation', age: [18, 64], ward: '격리병동',
    vitals: { sys: [114, 132], dia: [70, 82], hr: [96, 112], rr: [20, 24], bt: [38.0, 38.9], spo2: [94, 97] },
    build: function (rng, c) {
      return {
        complaint: '열이 나고 기침이 심해요… 마스크를 꼭 써야 하나요?',
        story: '발열·기침, 비말주의 격리실 입실 예정.',
        rxText: who(c) + '. 비말주의 격리 대상자. 보호 장구를 착용하고 병실 입실·폐기물을 분리배출하세요.',
        emr: { dx: '비말주의 감염 의심', order: '격리실 입실 · 마스크·장갑·가운 착용', note: '기침·발열 · 환자 이동 시 마스크 착용' },
        emergency: makeEm(rng,
          '환자가 마스크를 벗고 재채기를 했습니다.',
          '가장 적절한 대응은?',
          ['환자에게 마스크 착용을 다시 안내하고 손위생·환기·오염물 처리 계획을 확인한다', '비말 전파 차단을 위해 마스크 착용 안내와 환경 관리가 필요합니다.'],
          [['재채기는 괜찮다며 그냥 지나간다', '비말 전파 위험이 커 즉시 안내·환기가 필요합니다.'],
           ['환자의 마스크를 치우고 창문을 닫는다', '마스크 착용과 환기는 전파 차단에 도움이 됩니다.'],
           ['손을 씻지 않고 다른 환자를 본다', '교차감염 위험이 큽니다.']])
      };
    }
  });

  /* 16. SpO2 · 심전도 모니터 */
  T.push({
    id: 'monitor-pneumonia', skill: 16, label: '호흡곤란·저산소·모니터', cond: 'dyspnea', age: [45, 82], ward: '호흡기내과',
    vitals: { sys: [128, 150], dia: [76, 90], hr: [104, 124], rr: [24, 30], bt: [38.0, 38.9], spo2: [86, 91] },
    build: function (rng, c) {
      var hr = c.vitals.hr; var rrInt = Math.round(60 / hr * 10) / 10;
      return {
        complaint: '숨이 차고 가슴이 답답해요… 산소가 부족한 건가요?',
        story: '호흡곤란·빈호흡, 얼굴 창백·입술 푸른기.',
        rxText: who(c) + '. 호흡곤란. 말초산소포화도(SpO2) 측정과 심전도 모니터(EKG)를 적용하세요.',
        emr: { dx: '폐렴, 저산소증', order: 'SpO2 측정 · EKG 모니터 적용', note: 'SpO2 ' + c.vitals.spo2 + '% · RR ' + c.vitals.rr + '회/분' },
        overrides: {
          num: [setNumPatch('심박수 계산', '심전도에서 RR 간격이 ' + rrInt + '초였습니다. 분당 심박수(회/분)는?', hr, 1, '회/분', '60초 ÷ ' + rrInt + '초 ≈ ' + hr + '회/분입니다.')]
        },
        emergency: makeEm(rng,
          'SpO2 센서를 붙였더니 ' + c.vitals.spo2 + '%로 낮고 환자의 손발이 차갑습니다.',
          '가장 적절한 간호는?',
          ['센서 위치와 말초 순환을 확인하고 산소 공급을 준비하며 담당에게 보고한다', '저산소 소견 시 센서·순환 확인 후 산소 공급과 보고가 필요합니다.'],
          [['센서 수치가 낮으니 그냥 떼어 버린다', '저산소를 놓칠 수 있어 확인과 보고가 필요합니다.'],
           ['팔을 세게 흔들어 수치를 올린다', '말초 순환·센서 위치를 차분히 확인해야 합니다.'],
           ['수치가 낮으면 정상이라고 설명하고 끝낸다', 'SpO2 ' + c.vitals.spo2 + '%는 저산소로 평가·보고가 필요합니다.']])
      };
    }
  });
  T.push({
    id: 'monitor-postop-brady', skill: 16, label: '수술 후 저산소·서맥·모니터', cond: 'postop', age: [35, 74], ward: '외과',
    vitals: { sys: [108, 126], dia: [64, 78], hr: [52, 66], rr: [8, 12], bt: [36.5, 37.1], spo2: [89, 93] },
    build: function (rng, c) {
      var hr = c.vitals.hr; var rrInt = Math.round(60 / hr * 10) / 10;
      return {
        complaint: '수술 마취가 덜 깬 것 같아요… 너무 졸려요.',
        story: '수술 후 졸림, 호흡 저하·서맥, SpO2 저하.',
        rxText: who(c) + '. 수술 후 저산소·졸림. 말초산소포화도(SpO2) 측정과 심전도 모니터(EKG)를 적용하세요.',
        emr: { dx: '수술 후 호흡억제 의심', order: 'SpO2 감시 · EKG 모니터 · 호흡수 관찰', note: 'HR ' + hr + '회/분 · RR ' + c.vitals.rr + '회/분 · SpO2 ' + c.vitals.spo2 + '%' },
        overrides: {
          num: [setNumPatch('심박수 계산', '심전도에서 RR 간격이 ' + rrInt + '초였습니다. 분당 심박수(회/분)는?', hr, 1, '회/분', '60초 ÷ ' + rrInt + '초 ≈ ' + hr + '회/분입니다.')]
        },
        emergency: makeEm(rng,
          '모니터에서 SpO2 ' + c.vitals.spo2 + '%, 호흡수 ' + c.vitals.rr + '회/분이며 환자를 깨우기 어렵습니다.',
          '가장 먼저 해야 할 조치는?',
          ['즉시 기도를 개방하고 산소를 공급하며 응급 지원·의료진을 요청한다', '호흡억제·저산소는 즉시 기도 확보·산소화·도움 요청이 필요한 응급상황입니다.'],
          [['잠이 부족한 것이라며 불을 끈다', '호흡억제·저산소 응급상태를 놓칠 수 있습니다.'],
           ['혈압만 재고 조금 기다린다', '기도와 산소화가 먼저입니다.'],
           ['환자를 흔들어 깨우고 걸어가게 한다', '낙상·심정지 위험이 커 즉시 산소화와 지원 요청이 우선입니다.']])
      };
    }
  });

  /* 17. 비강 캐뉼라 산소요법 */
  function o2Template(id, label, cond, age, ward, vSpec, noAllergyEm, flowChoices, hourChoices, complaint, emBanner, emCorrect, emWrongs) {
    return {
      id: id, skill: 17, label: label, cond: cond, age: age, ward: ward,
      vitals: vSpec,
      build: function (rng, c) {
        var flow = pick(rng, flowChoices); var hours = pick(rng, hourChoices);
        var total = flow * 60 * hours;
        if (Math.abs(total - Math.round(total)) < 1e-9) total = Math.round(total);
        return {
          complaint: complaint,
          story: '호흡곤란·저산소, 산소요법 시작 예정.',
          rxText: who(c) + '. 폐렴·저산소. 비강 캐뉼라로 분당 ' + flow + 'L 산소요법 ' + hours + '시간 처방.',
          emr: { dx: id === 'o2-copd' ? 'COPD 급성 악화' : '폐렴', order: 'Nasal cannula O2 ' + flow + 'L/min ' + hours + '시간', note: 'SpO2 ' + c.vitals.spo2 + '% · 목표 포화도 확인' },
          calc: { flow: flow, hours: hours, total: total },
          overrides: {
            o2: { flow: flow, target: [Math.max(0.8, flow - 0.2), Math.min(5, flow + 0.2)] },
            num: [setNumPatch('산소 사용량', flow + 'L/min으로 ' + hours + '시간 동안 산소를 공급하면 총 사용량은 몇 L인가요?', total, 0, 'L', flow + 'L/min × 60분 × ' + hours + '시간 = ' + total + 'L입니다.')]
          },
          emergency: makeEm(rng, emBanner, '가장 적절한 대응은?', emCorrect, emWrongs)
        };
      }
    };
  }
  T.push(o2Template('o2-pneumonia', '폐렴·저산소·비강캐뉼라', 'dyspnea', [58, 86], '호흡기내과', { sys: [124, 146], dia: [74, 88], hr: [96, 116], rr: [22, 28], bt: [37.8, 38.8], spo2: [87, 92] }, true, [2, 2.5, 3], [2, 4, 6],
    '숨을 쉴 때마다 가슴이 조이고… 산소를 좀 틀어 주세요.',
    '산소를 3L/min으로 올려도 SpO2가 89%이고 호흡수가 30회/분으로 증가했습니다.', '산소 공급을 유지하고 기좌위로 돕고 즉시 의료진에게 보고해 마스크·고유량 전환을 상의한다',
    [['산소를 완전히 끄고 숨을 참게 한다', '저산소가 악화됩니다.'], ['유량을 10L로 마음대로 올려 캐뉼라에 연결한다', '비강캐뉼라 권장 한도를 넘기며 의료진 보고가 먼저입니다.'], ['수치가 낮아도 괜찮다며 관찰만 한다', '호흡 부전으로 진행할 수 있습니다.']]));
  T.push(o2Template('o2-copd', 'COPD·산소 목표 주의', 'dyspnea', [60, 86], '호흡기내과', { sys: [128, 148], dia: [76, 88], hr: [88, 104], rr: [20, 26], bt: [36.8, 37.6], spo2: [86, 90] }, true, [1, 1.5, 2], [3, 4, 6],
    '숨이 차요… 예전에는 산소를 많이 틀어 줬는데 괜찮을까요?',
    'COPD 환자가 “숨이 편해졌어요”라고 하며 SpO2가 98%까지 올라가고 졸림이 생깁니다.', '산소 유량을 낮추고 담당 의료진에게 보고하며 목표 SpO2(88~92%)를 재확인한다',
    [['기분이 좋아 보이니 유량을 더 올린다', 'COPD 환자는 과도한 산소로 이산화탄소 축적 위험이 있어 주의해야 합니다.'], ['산소를 끄지 않고 그대로 두고 잔다', '졸림은 악화 신호일 수 있어 유량 조절·보고가 필요합니다.'], ['환자가 원하니 5L/min으로 변경한다', '의료진 처방과 목표 포화도를 확인해야 합니다.']]));

  /* 18. 기관 내 흡인 */
  T.push({
    id: 'suction-intubated', skill: 18, label: '기관삽관·분비물·흡인', cond: 'dyspnea', age: [45, 78], ward: '중환자실',
    vitals: { sys: [128, 148], dia: [76, 88], hr: [100, 122], rr: [24, 30], bt: [37.6, 38.6], spo2: [86, 91] },
    build: function (rng, c) {
      return {
        complaint: '목에 가래가 계속 끼는 것 같아요… 숨 쉬기가 답답해요.',
        story: '기관삽관 중, 분비물로 그르렁거리는 호흡음, SpO2 저하.',
        rxText: who(c) + '. 기관삽관 중. 분비물이 많고 SpO2가 ' + c.vitals.spo2 + '%로 떨어져 기관 내 흡인을 시행하세요.',
        emr: { dx: '급성 호흡부전, 기관삽관 상태', order: 'Endotracheal suction PRN', note: 'SpO2 ' + c.vitals.spo2 + '% · 흡인 전 100% 산소화 · 10~15초 이내' },
        emergency: makeEm(rng,
          '흡인 중 SpO2가 84%로 떨어지고 맥박이 느려집니다.',
          '가장 먼저 해야 할 조치는?',
          ['흡인을 즉시 중단하고 100% 산소로 재산소화한 뒤 활력징후를 확인·보고한다', '저산소·서맥은 흡인을 중단하고 산소화해야 합니다.'],
          [['더 세게 오래 흡인한다', '저산소·서맥을 악화시킵니다.'],
           ['환자를 옆으로 돌리고 계속 흡인한다', '즉시 중단·산소화가 우선입니다.'],
           ['산소를 끄고 흡인을 반복한다', '저산소를 악화시킵니다.']])
      };
    }
  });
  T.push({
    id: 'suction-blood', skill: 18, label: '기관삽관·혈성 분비물', cond: 'dyspnea', age: [30, 68], ward: '중환자실',
    vitals: { sys: [138, 156], dia: [80, 94], hr: [108, 130], rr: [24, 30], bt: [37.0, 38.0], spo2: [88, 92] },
    build: function (rng, c) {
      return {
        complaint: '가슴이 답답하고 숨을 못 쉬겠어요…',
        story: '기관삽관 중, 혈성 분비물, 호흡곤란 악화.',
        rxText: who(c) + '. 기관삽관 중. 혈성 분비물이 늘고 SpO2가 ' + c.vitals.spo2 + '%로 저하되어 기관 내 흡인이 필요합니다.',
        emr: { dx: '기도 출혈 의심, 기관삽관 상태', order: 'Endotracheal suction · 의료진 즉시 통보', note: '선홍색 혈성 분비물 · SpO2 ' + c.vitals.spo2 + '%' },
        emergency: makeEm(rng,
          '흡인 후 분비물이 선홍색 피로 다량 나옵니다.',
          '가장 적절한 조치는?',
          ['흡인을 최소화하고 산소화한 뒤 출혈 양을 확인해 즉시 의료진에게 보고한다', '기도 출혈은 추가 손상·저산소를 막기 위해 최소 흡인·산소화·보고가 필요합니다.'],
          [['피가 나오니 더 깊이 세게 흡인한다', '기도 점막·출혈을 악화시킵니다.'],
           ['피가 멈춘 척 흡인 기록을 지운다', '보고와 기록이 필수입니다.'],
           ['물을 기관 내에 넣어 씻어낸다', '흡인·감염·저산소 위험이 있습니다.']])
      };
    }
  });

  /* 19. 기관절개관 관리 */
  T.push({
    id: 'trach-routine', skill: 19, label: '기관절개관·분비물·관리', cond: 'dyspnea', age: [52, 82], ward: '호흡기내과',
    vitals: { sys: [126, 146], dia: [74, 88], hr: [86, 104], rr: [20, 26], bt: [37.0, 38.0], spo2: [92, 96] },
    build: function (rng, c) {
      return {
        complaint: '목 주위가 축축하고 답답해요… 드레싱을 갈아야 하나요?',
        story: '기관절개관 유치 중, 주변 분비물·발적, 드레싱 교환 예정.',
        rxText: who(c) + '. 기관절개관 유치 중. 내관 교환과 기관절개 주변 소독·드레싱을 시행하세요.',
        emr: { dx: '장기 기관절개관 유치', order: 'Tracheostomy care · 내관 교환 · 주변 드레싱', note: '분비물 많음 · 커프 압력·고정끈 확인' },
        emergency: makeEm(rng,
          '기관절개관 커프 주변에서 “쌕쌕” 공기 새는 소리가 나고 SpO2가 떨어집니다.',
          '가장 먼저 해야 할 간호는?',
          ['커프 압력과 관 위치를 확인하고 흡인·산소 공급 후 담당에게 보고한다', '공기 누출·저산소 시 커프와 관 위치를 확인하고 기도 유지·보고가 필요합니다.'],
          [['커프에 공기를 더 넣어 최대한 부풀린다', '과도한 커프 압력은 기관 점막 허혈을 일으킵니다.'],
           ['드레싱만 갈고 그대로 둔다', '공기 누출·저산소는 즉시 사정해야 합니다.'],
           ['관을 임의로 완전히 제거한다', '기도가 막힐 수 있어 준비 없이 제거하면 안 됩니다.']])
      };
    }
  });
  T.push({
    id: 'trach-obstruction', skill: 19, label: '기관절개관·기침·내관 막힘', cond: 'dyspnea', age: [44, 74], ward: '호흡기내과',
    vitals: { sys: [132, 152], dia: [78, 92], hr: [102, 120], rr: [24, 30], bt: [37.8, 38.6], spo2: [88, 92] },
    build: function (rng, c) {
      return {
        complaint: '갑자기 숨이 차고 기침이 잘 안 나와요…',
        story: '기관절개관 유치 중, 분비물로 내관 막힘 의심, 호흡곤란.',
        rxText: who(c) + '. 기관절개관 유치 중. 분비물로 내관 막힘 의심. 내관 교환과 주변 소독을 시행하세요.',
        emr: { dx: '기관절개관 막힘 의심', order: 'Tracheostomy care · 응급 내관 교환 준비', note: 'SpO2 ' + c.vitals.spo2 + '% · 호흡곤란 · 청색증 관찰' },
        emergency: makeEm(rng,
          '내관을 빼려는 순간 환자가 숨을 못 쉬며 입술이 파래집니다.',
          '가장 먼저 해야 할 조치는?',
          ['즉시 내관을 제거하고 흡인·산소화하며 응급 지원과 의료진을 요청한다', '기도 폐색·청색증은 즉시 기도 확보와 응급 지원이 필요한 상황입니다.'],
          [['천천히 소독부터 다시 한다', '기도 확보가 최우선입니다.'],
           ['환자가 진정될 때까지 기다린다', '치명적인 저산소로 진행할 수 있습니다.'],
           ['내관을 다시 밀어 넣어 막힌 분비물을 밀어낸다', '기도 손상·폐색 악화 위험이 있습니다.']])
      };
    }
  });

  /* 20. 기본 심폐소생술 및 제세동기 */
  T.push({
    id: 'cpr-arrest-er', skill: 20, label: '무의식·무호흡·심정지', cond: 'arrest', age: [45, 78], ward: '응급실',
    vitals: { sys: [0, 0], dia: [0, 0], hr: [0, 0], rr: [0, 0], bt: [36.2, 36.8], spo2: [0, 0] },
    build: function (rng, c) {
      return {
        complaint: '…(반응 없음, 호흡 없음, 맥박 촉지되지 않음)',
        story: '의식·호흡·맥박 없음, 모니터 무맥, 즉시 CPR 필요.',
        rxText: who(c) + '. 의식 없음·호흡 없음. 기본 심폐소생술(BLS)을 시행하고 AED를 적용하세요.',
        emr: { dx: '심정지', order: 'CPR 즉시 시작 · AED 적용 · 2분마다 리듬 확인', note: '가슴압박 100~120회/분 · 깊이 5~6cm · 강한 압박' },
        emergency: makeEm(rng,
          'AED 분석 중 환자가 움찔거리며 반응을 보입니다.',
          '가장 적절한 조치는?',
          ['가슴압박을 멈추고 호흡·맥박을 확인한 뒤 반응이 있으면 회복자세로 돕고 의료진에게 보고한다', '제세동 후 반응이 돌아오면 압박을 멈추고 호흡·맥박을 확인해야 합니다.'],
          [['반응이 있든 없든 계속 가슴압박만 한다', '반응이 돌아오면 압박을 멈추고 호흡·맥박을 확인해야 합니다.'],
           ['AED를 끄고 환자를 세워 걷게 한다', '안전한 회복자세와 사정이 먼저입니다.'],
           ['환자를 흔들어 깨우고 음식을 먹인다', '흡인·낙상 위험이 큽니다.']])
      };
    }
  });
  T.push({
    id: 'cpr-collapse-ward', skill: 20, label: '병실에서 갑자기 쓰러짐', cond: 'arrest', age: [55, 88], ward: '내과',
    vitals: { sys: [0, 0], dia: [0, 0], hr: [0, 0], rr: [0, 0], bt: [36.0, 36.8], spo2: [0, 0] },
    build: function (rng, c) {
      return {
        complaint: '…(병실 바닥에 쓰러진 채 반응 없음, 호흡 없음)',
        story: '병실에서 쓰러진 채 발견, 반응·호흡 없음, 청색증.',
        rxText: who(c) + '. 병실에서 쓰러진 채 발견. 의식·호흡 없음. 기본 심폐소생술(BLS) 시행 및 AED 적용.',
        emr: { dx: '심정지(병실 내)', order: '응급팀 호출 · CPR · AED', note: '발견 즉시 CPR · 가슴압박 위치·깊이 확인' },
        emergency: makeEm(rng,
          '가슴압박 중 갈비뼈 부러지는 소리가 들립니다.',
          '가장 적절한 대응은?',
          ['압박 위치와 깊이를 확인한 뒤 중단하지 말고 계속 시행하며 응급 지원을 유지한다', '압박 중 늑골 골절이 생길 수 있으나 중단하지 말고 위치·깊이를 확인하며 계속해야 합니다.'],
          [['소리가 났으니 압박을 완전히 멈춘다', '중단하면 관류가 크게 떨어집니다.'],
           ['압박 깊이를 2cm로 줄인다', '효과적인 관류에 충분하지 않습니다.'],
           ['환자를 흔들어 깨우고 앉힌다', '심정지 환자는 즉시 CPR을 유지해야 합니다.']])
      };
    }
  });

  /* ═════════════════ v1.0.0 — 20종 × 10 = 200 랜덤 임상 케이스 확장 ═════════════════
     · ageW: [[최소나이, 최대나이, 확률가중치], ...] — 술기·상황별 현실적인 나이대 확률
     · sex / sexP: [여성확률, 남성확률] — 술기·상황별 성별 확률(예: 산후·임신 100% 여성, 전립선 100% 남성)
     · 이름은 성별 × 연령대(소아·10대·20~30대·40~50대·60대 이상) 한국 이름 풀에서 자동 매칭됩니다. */

  /* 1. 활력징후 측정 — 추가 8개 (총 10) */
  T.push({
    id: 'vitals-peds-fever', skill: 1, label: '소아 발열·보호자 동반', cond: 'fever', ward: '소아과',
    ageW: [[5, 11, 0.78], [26, 42, 0.22]], sexP: [0.5, 0.5],
    vitals: { sys: [96, 110], dia: [58, 70], hr: [112, 138], rr: [22, 30], bt: [38.3, 39.3], spo2: [95, 98] },
    build: function (rng, c) {
      var half = Math.round(c.vitals.rr / 2); c.vitals.rr = half * 2;
      return {
        complaint: '머리가 아프고 목이 말라요… 엄마, 이마가 뜨거워요.', story: '보호자와 동반, 얼굴 홍조·축 처진 표정, 체온 상승.',
        rxText: who(c) + '. 소아 발열. V/S q4h 처방 — 보호자 동반하에 액와 체온·맥박·호흡·혈압을 측정하세요.',
        emr: { dx: '소아 급성 발열, 인후염 의심', order: 'V/S q4h · 발열 시 해열제 처방 확인', note: '보호자 동반 · 이마 홍조 · 해열제 마지막 복용시간 확인' },
        overrides: { thermoTemp: c.vitals.bt, bp: { sys: c.vitals.sys, dia: c.vitals.dia }, num: [setNumPatch('호흡수 계산', '호흡을 30초 동안 재었더니 ' + half + '회였습니다. 분당 호흡수(회/분)로 계산하면?', half * 2, 0, '회/분', '30초 측정값 × 2 = 분당 ' + (half * 2) + '회입니다.')] },
        emergency: makeEm(rng,
          '체온을 재려 하자 아이가 울면서 보호자 품에 안겨 떨어지지 않으려 합니다.',
          '이 상황에서 가장 적절한 간호는?',
          ['보호자에게 아이를 안고 안정시키게 하며 장난감·설명으로 협조를 구하고 보호자와 함께 체온을 측정한다', '소아는 보호자와의 안정·협조가 측정 정확도와 안전을 높입니다.'],
          [['보호자와 아이를 떼어놓고 강제로 눕혀 잰다', '공포·울음으로 체온과 맥박이 올라 정확한 측정이 어렵습니다.'], ['체온 측정을 생략하고 정상으로 기록한다', '발열 소아의 체온은 반드시 측정해야 합니다.'], ['해열제를 처방 없이 먼저 먹인다', '해열제는 처방·의료진 판단과 보호자 확인이 필요합니다.']])
      };
    }
  });
  T.push({
    id: 'vitals-routine-outpatient', skill: 1, label: '외래 정기 활력징후', cond: 'stable', ward: '외래',
    ageW: [[19, 39, 0.32], [40, 59, 0.43], [60, 82, 0.25]], sexP: [0.56, 0.44],
    vitals: { sys: [112, 136], dia: [68, 84], hr: [64, 88], rr: [14, 20], bt: [36.3, 37.0], spo2: [96, 99] },
    build: function (rng, c) {
      var half = Math.round(c.vitals.rr / 2); c.vitals.rr = half * 2;
      return {
        complaint: '정기 검진 받으러 왔어요. 혈압 재는 거 맞죠?', story: '외래 대기 중, 특별한 불편감 없이 안정된 상태.',
        rxText: who(c) + '. 외래 정기 내원. V/S 측정 처방 — 액와 체온·맥박·호흡·혈압을 측정하세요.',
        emr: { dx: '건강검진(정기 외래)', order: 'V/S 측정 · 외래 기록', note: '최근 내원 때 혈압 정상 범위 · 커피·흡연 여부 확인' },
        overrides: { thermoTemp: c.vitals.bt, bp: { sys: c.vitals.sys, dia: c.vitals.dia }, num: [setNumPatch('호흡수 계산', '호흡을 30초 동안 재었더니 ' + half + '회였습니다. 분당 호흡수(회/분)로 계산하면?', half * 2, 0, '회/분', '30초 측정값 × 2 = 분당 ' + (half * 2) + '회입니다.')] },
        emergency: makeEm(rng,
          '혈압을 재기 직전 환자가 “아까 커피를 두 잔 마셨어요”라고 말합니다.',
          '가장 적절한 간호는?',
          ['혈압에 영향을 줄 수 있으니 커피·흡연·운동 여부를 확인하고 안정을 취한 뒤 측정해 기록한다', '카페인·흡연·운동은 혈압을 일시적으로 올릴 수 있어 확인과 휴식이 필요합니다.'],
          [['커피는 상관없다며 바로 재고 기록한다', '측정값에 영향을 줄 수 있는 요인을 확인해야 합니다.'], ['혈압 측정을 하지 않고 정상으로 기록한다', '직접 측정이 필요합니다.'], ['물을 많이 마시게 한 뒤 재게 한다', '확인·휴식 후 표준 방법으로 측정해야 합니다.']])
      };
    }
  });
  T.push({
    id: 'vitals-pregnant', skill: 1, label: '임신 후기·어지럼', cond: 'faint', ward: '산부인과',
    ageW: [[24, 38, 1]], sex: 'F',
    vitals: { sys: [94, 108], dia: [56, 68], hr: [86, 102], rr: [18, 22], bt: [36.4, 37.1], spo2: [96, 99] },
    build: function (rng, c) {
      var half = Math.round(c.vitals.rr / 2); c.vitals.rr = half * 2;
      return {
        complaint: '누워 있다가 일어나면 어지럽고… 아기가 괜찮은지 걱정돼요.', story: '임신 32주, 앙와위로 누워 있다가 일어서며 어지럼·창백.',
        rxText: who(c) + '. 임신 후기 어지럼. V/S 측정 처방 — 자세·태아 상태 확인을 위해 활력징후를 측정하세요.',
        emr: { dx: '임신 32주, 기립성 저혈압 의심', order: 'V/S 측정 · 태아 움직임 확인', note: '앙와위 시 하대정맥 압박 가능 · 좌측위 권장' },
        overrides: { thermoTemp: c.vitals.bt, bp: { sys: c.vitals.sys, dia: c.vitals.dia }, num: [setNumPatch('호흡수 계산', '호흡을 30초 동안 재었더니 ' + half + '회였습니다. 분당 호흡수(회/분)로 계산하면?', half * 2, 0, '회/분', '30초 측정값 × 2 = 분당 ' + (half * 2) + '회입니다.')] },
        emergency: makeEm(rng,
          '측정 도중 산모가 앙와위에서 더 어지러워하며 식은땀을 흘립니다.',
          '가장 먼저 해야 할 간호는?',
          ['산모를 즉시 좌측위로 돌려 눕히고 활력징후·태아 움직임을 확인한 뒤 담당에게 보고한다', '앙와위는 하대정맥을 압박해 저혈압과 태아 저산소를 일으킬 수 있어 측위로 바꿔야 합니다.'],
          [['더 편하다며 앙와위로 계속 눕혀 둔다', '하대정맥 압박으로 어지럼과 태아 저산소가 악화됩니다.'], ['즉시 일어서서 걷게 한다', '실신·낙상 위험이 큽니다.'], ['물만 마시게 하고 그대로 둔다', '자세 변경과 사정·보고가 먼저입니다.']])
      };
    }
  });
  T.push({
    id: 'vitals-postop-fever', skill: 1, label: '수술 후 발열·오한', cond: 'postop', ward: '외과',
    ageW: [[28, 55, 0.45], [56, 78, 0.55]], sexP: [0.52, 0.48],
    vitals: { sys: [118, 140], dia: [70, 84], hr: [98, 118], rr: [20, 26], bt: [38.0, 38.9], spo2: [94, 97] },
    build: function (rng, c) {
      var half = Math.round(c.vitals.rr / 2); c.vitals.rr = half * 2;
      return {
        complaint: '배가 아프고 몸이 으슬으슬 떨려요… 수술 부위가 뜨거운 것 같아요.', story: '수술 후 2일째, 발열·오한, 수술 부위 통증 호소.',
        rxText: who(c) + '. 수술 후 2일. 발열·오한. V/S q4h 처방 — 체온·맥박·호흡·혈압을 측정하세요.',
        emr: { dx: '수술 후 발열', order: 'V/S q4h · 수술 부위 사정', note: '수술 후 48시간 이상 발열 · 창상감염·폐렴 감별 필요' },
        overrides: { thermoTemp: c.vitals.bt, bp: { sys: c.vitals.sys, dia: c.vitals.dia }, num: [setNumPatch('호흡수 계산', '호흡을 30초 동안 재었더니 ' + half + '회였습니다. 분당 호흡수(회/분)로 계산하면?', half * 2, 0, '회/분', '30초 측정값 × 2 = 분당 ' + (half * 2) + '회입니다.')] },
        emergency: makeEm(rng,
          '체온 측정 후 수술 부위 드레싱에 황색 삼출물이 배어 나와 있습니다.',
          '가장 적절한 간호는?',
          ['활력징후를 기록하고 수술 부위를 사정한 뒤 발열·삼출물을 담당 의료진에게 보고한다', '발열과 창상 삼출물은 수술 부위 감염을 시사할 수 있어 보고·배양이 필요합니다.'],
          [['드레싱만 갈고 발열은 해열제로 덮어 기록하지 않는다', '감염 징후 보고와 기록이 필수입니다.'], ['수술 부위를 물로 씻고 그대로 둔다', '무균적 처치 없이 젖은 상태로 두면 감염이 악화됩니다.'], ['열이 나는 것은 정상이라며 관찰하지 않는다', '수술 후 발열 원인 사정과 보고가 필요합니다.']])
      };
    }
  });
  T.push({
    id: 'vitals-copd-elderly', skill: 1, label: '고령 COPD·호흡곤란', cond: 'dyspnea', ward: '호흡기내과',
    ageW: [[58, 86, 1]], sexP: [0.4, 0.6],
    vitals: { sys: [126, 146], dia: [72, 86], hr: [96, 118], rr: [24, 30], bt: [36.8, 37.6], spo2: [87, 92] },
    build: function (rng, c) {
      var half = Math.round(c.vitals.rr / 2); c.vitals.rr = half * 2;
      return {
        complaint: '숨이 차고 가슴이 답답해요… 산소를 좀 틀어 주세요.', story: 'COPD 악화, 어깨로 숨쉬는 호흡, 입술 푸른기, SpO2 저하.',
        rxText: who(c) + '. COPD 급성 악화. V/S q2h 처방 — 체온·맥박·호흡·혈압을 측정하세요.',
        emr: { dx: 'COPD 급성 악화', order: 'V/S q2h · 산소요법 지시 확인', note: '목표 SpO2 88~92% · 과도한 산소 주의' },
        overrides: { thermoTemp: c.vitals.bt, bp: { sys: c.vitals.sys, dia: c.vitals.dia }, num: [setNumPatch('호흡수 계산', '호흡을 30초 동안 재었더니 ' + half + '회였습니다. 분당 호흡수(회/분)로 계산하면?', half * 2, 0, '회/분', '30초 측정값 × 2 = 분당 ' + (half * 2) + '회입니다.')] },
        emergency: makeEm(rng,
          '측정 중 환자가 “숨이 더 안 쉬어져”라고 하며 입술이 파래집니다.',
          '가장 먼저 해야 할 조치는?',
          ['측정을 멈추고 상체를 올려 앉히며 산소 공급을 준비하고 활력징후를 확인해 즉시 응급 보고한다', '호흡곤란 악화·청색증은 기좌위·산소화와 즉시 보고가 필요한 응급 소견입니다.'],
          [['측정을 끝까지 마치고 나서 이야기한다', '호흡부전으로 진행할 수 있어 즉시 대응해야 합니다.'], ['산소를 고유량으로 마음대로 올린다', 'COPD 환자는 과도한 산소로 이산화탄소 축적 위험이 있어 처방·의료진 확인이 필요합니다.'], ['누운 자세로 편하게 해 주고 그대로 둔다', '호흡곤란은 기좌위와 산소화·보고가 우선입니다.']])
      };
    }
  });
  T.push({
    id: 'vitals-confused-elderly', skill: 1, label: '고령 인지저하·활력징후', cond: 'neuro', ward: '노인병동',
    ageW: [[70, 92, 1]], sexP: [0.63, 0.37],
    vitals: { sys: [132, 154], dia: [74, 88], hr: [72, 94], rr: [16, 22], bt: [36.2, 37.2], spo2: [93, 97] },
    build: function (rng, c) {
      var half = Math.round(c.vitals.rr / 2); c.vitals.rr = half * 2;
      return {
        complaint: '여기가 어디죠… 나는 집에 가야 해요. 누구세요?', story: '치매로 인지 저하, 낯선 병실에서 불안·반복 질문.',
        rxText: who(c) + '. 인지저하(치매) 입원 중. V/S q6h 처방 — 활력징후를 측정하세요.',
        emr: { dx: '알츠하이머병, 낙상 고위험', order: 'V/S q6h · 낙상 예방', note: '인지 저하 · 개방형 질문보다 팔찌·이름 확인 필요' },
        overrides: { thermoTemp: c.vitals.bt, bp: { sys: c.vitals.sys, dia: c.vitals.dia }, num: [setNumPatch('호흡수 계산', '호흡을 30초 동안 재었더니 ' + half + '회였습니다. 분당 호흡수(회/분)로 계산하면?', half * 2, 0, '회/분', '30초 측정값 × 2 = 분당 ' + (half * 2) + '회입니다.')] },
        emergency: makeEm(rng,
          '환자가 자신의 이름을 말하지 못하고 침대에서 일어나려 합니다.',
          '가장 적절한 간호는?',
          ['곁에서 지지해 침상에 안전하게 앉히고 입원팔찌를 대조해 신원을 확인하며 낙상 예방을 한다', '인지 저하 환자는 신원 확인을 팔찌·보호자로 보완하고 낙상 예방이 우선입니다.'],
          [['이름을 말하지 않으면 확인 없이 측정한다', '팔찌·등록번호로 신원을 확인해야 합니다.'], ['혼자 화장실에 다녀오게 한다', '낙상 고위험 환자는 혼자 이동하면 안 됩니다.'], ['기억이 안 난다고 꾸짖는다', '불안·초조를 악화시킵니다.']])
      };
    }
  });
  T.push({
    id: 'vitals-thyroid-tachy', skill: 1, label: '갑상선 항진·두근거림', cond: 'stable', ward: '내분비내과',
    ageW: [[24, 48, 0.8], [49, 68, 0.2]], sexP: [0.78, 0.22],
    vitals: { sys: [138, 158], dia: [66, 80], hr: [108, 132], rr: [20, 24], bt: [37.0, 37.8], spo2: [96, 99] },
    build: function (rng, c) {
      var half = Math.round(c.vitals.rr / 2); c.vitals.rr = half * 2;
      return {
        complaint: '가슴이 두근거리고 손이 떨려요… 더워서 땀도 많이 나요.', story: '갑상선항진증, 두근거림·손 떨림·다한·체중 감소.',
        rxText: who(c) + '. 갑상선항진증. V/S 측정 처방 — 맥박·혈압·체온을 측정하세요.',
        emr: { dx: '그레이브스병', order: 'V/S 측정 · 맥박·혈압 확인', note: '빈맥 · 손 떨림 · 발한 · 체중 감소' },
        overrides: { thermoTemp: c.vitals.bt, bp: { sys: c.vitals.sys, dia: c.vitals.dia }, num: [setNumPatch('호흡수 계산', '호흡을 30초 동안 재었더니 ' + half + '회였습니다. 분당 호흡수(회/분)로 계산하면?', half * 2, 0, '회/분', '30초 측정값 × 2 = 분당 ' + (half * 2) + '회입니다.')] },
        emergency: makeEm(rng,
          '맥박을 재니 132회/분으로 빠르고 환자가 가슴이 두근거려 불편해합니다.',
          '가장 적절한 간호는?',
          ['맥박·혈압을 기록하고 편안히 안정하도록 돕고 빈맥과 불편감을 담당에게 보고한다', '빈맥과 두근거림은 갑상선 위기 등 악화 가능성이 있어 기록·보고와 안정이 필요합니다.'],
          [['빠른 맥박은 괜찮다며 기록하지 않는다', '빈맥은 보고·모니터링이 필요합니다.'], ['카페인 음료를 권한다', '빈맥·두근거림을 악화시킵니다.'], ['즉시 걷게 해 운동시킨다', '심부담을 높입니다.']])
      };
    }
  });
  T.push({
    id: 'vitals-peds-crying', skill: 1, label: '영유아·보호자·체온 측정 거부', cond: 'fever', ward: '소아과',
    ageW: [[1, 4, 0.85], [28, 40, 0.15]], sexP: [0.48, 0.52],
    vitals: { sys: [88, 100], dia: [52, 64], hr: [118, 148], rr: [24, 34], bt: [37.8, 38.7], spo2: [95, 98] },
    build: function (rng, c) {
      var half = Math.round(c.vitals.rr / 2); c.vitals.rr = half * 2;
      return {
        complaint: '……(보채며 울고 있고 보호자가 달래고 있음)', story: '영유아, 보채며 울음, 얼굴 붉고 축축한 기저귀.',
        rxText: who(c) + '. 영유아 발열·보채임. 보호자 동반하에 V/S를 측정하세요.',
        emr: { dx: '영유아 발열, 상기도감염 의심', order: 'V/S q4h · 해열제 처방 확인', note: '보호자 동반 · 기저귀 교환 후 측정 · 체온계 항문/액와 확인' },
        overrides: { thermoTemp: c.vitals.bt, bp: { sys: c.vitals.sys, dia: c.vitals.dia }, num: [setNumPatch('호흡수 계산', '호흡을 30초 동안 재었더니 ' + half + '회였습니다. 분당 호흡수(회/분)로 계산하면?', half * 2, 0, '회/분', '영유아 호흡수는 30초 측정 × 2 = 분당 ' + (half * 2) + '회입니다.')] },
        emergency: makeEm(rng,
          '아이가 계속 울어 체온 측정이 되지 않습니다. 보호자가 “그냥 열나는 것 같으니 적당히 기록해 주세요”라고 말합니다.',
          '가장 적절한 간호는?',
          ['보호자에게 협조를 구해 아이를 안정시킨 뒤 체온을 다시 측정하고, 임의 기록이 아닌 측정값을 기록한다', '아이의 안정과 정확한 측정이 우선이며 측정 없이 기록해서는 안 됩니다.'],
          [['보호자 말대로 대략 38℃로 기록한다', '측정하지 않은 값을 기록하면 오류입니다.'], ['아이를 억지로 누르고 항문 체온을 잰다', '강제는 상처·공포를 남깁니다. 보호자와 안정 후 측정합니다.'], ['체온 측정을 건너뛰고 귀가시킨다', '발열 사정이 필요합니다.']])
      };
    }
  });

  /* 2. 경구투약 — 추가 8개 (총 10) */
  T.push({
    id: 'po-peds-syrup', skill: 2, label: '소아 시럽·보호자 동반', cond: 'fever', ward: '소아과', med: true,
    ageW: [[3, 10, 0.85], [26, 40, 0.15]], sexP: [0.5, 0.5],
    vitals: { sys: [94, 108], dia: [56, 68], hr: [104, 128], rr: [20, 28], bt: [37.8, 38.7], spo2: [96, 98] },
    build: function (rng, c) {
      var dose = pick(rng, ['5mL', '7.5mL']); var time = pick(rng, ['09:00', '13:00', '18:00']);
      return {
        complaint: '약을 먹기 싫어요… 시러요!', story: '보호자 동반, 열이 나고 약을 거부하는 소아.',
        rxText: who(c) + '. 소아 발열. ' + time + ' 경구 해열시럽 ' + dose + ' 투여 — 투약카드로 5R을 확인하고 보호자와 함께 투약하세요.',
        rxFields: rxFields(c, '아세트아미노펜 시럽', dose, '경구(PO)', time), fluid: fluidObj('아세트아미노펜 시럽병', expiry(rng)),
        emr: { dx: '소아 급성 발열', order: '아세트아미노펜 시럽 ' + dose + ' PO ' + time, note: '보호자 동반 · 마지막 해열제 복용시간 확인 · 체중 용량 확인' },
        emergency: makeEm(rng,
          '아이가 고개를 돌리며 약을 토해 버렸습니다.',
          '가장 적절한 대응은?',
          ['토한 양과 시간을 확인하고 상태를 사정한 뒤 담당에게 알려 재투여 여부를 지시받는다', '재투여는 의료진 판단이 필요하며 임의로 다시 먹이거나 기록하면 안 됩니다.'],
          [['처방된 약을 처음부터 다시 먹인다', '과량 위험이 있어 임의 재투여는 금합니다.'], ['토했지만 다 먹은 것으로 기록한다', '투약되지 않은 내용을 기록하면 오류입니다.'], ['보호자에게 다음 시간에 두 배로 달라고 한다', '처방 없는 용량 변경은 절대 금합니다.']])
      };
    }
  });
  T.push({
    id: 'po-elderly-polypharmacy', skill: 2, label: '고령 다약제·복약 혼동', cond: 'stable', ward: '노인병동', med: true,
    ageW: [[65, 90, 1]], sexP: [0.6, 0.4],
    vitals: { sys: [136, 158], dia: [72, 88], hr: [68, 88], rr: [16, 20], bt: [36.2, 37.0], spo2: [94, 98] },
    build: function (rng, c) {
      var dose = pick(rng, ['1정', '2정']); var time = pick(rng, ['08:00', '09:00']);
      return {
        complaint: '약이 너무 많아서… 이 흰 약이 아침약 맞나요?', story: '고령, 다약제 복용 중, 약 봉투 여러 개를 들고 혼동.',
        rxText: who(c) + '. 고혈압·당뇨·고지혈증. ' + time + ' 경구 고혈압약 ' + dose + ' 투여 — 투약카드로 5R을 확인하고 투약하세요.',
        rxFields: rxFields(c, '암로디핀 ' + dose, dose, '경구(PO)', time), fluid: fluidObj('암로디핀 약봉투', expiry(rng)),
        emr: { dx: '고혈압, 제2형 당뇨, 고지혈증', order: '암로디핀 ' + dose + ' PO ' + time, note: '다약제 · 연하 상태 확인 · 같은 모양 약 혼동 주의' },
        emergency: makeEm(rng,
          '환자가 “집에서 먹던 거랑 똑같이 생겼는데 다른 약 같은데…”라며 불안해합니다.',
          '이때 가장 올바른 행동은?',
          ['개방형으로 이름과 등록번호를 확인하고 입원팔찌·처방지·약 포장 라벨을 대조해 같은 약인지 확인한다', '비슷하게 생긴 약은 이름·등록번호·라벨 대조로 확실히 확인해야 합니다.'],
          [['“맞으니까 그냥 드세요”라고 말한다', '환자의 의문을 무시하면 투약 오류로 이어질 수 있습니다.'], ['환자 말을 믿고 약을 버린 뒤 다음으로 미룬다', '대조 후 지시에 따라 처리해야 합니다.'], ['다른 환자 약과 바꿔 준다', '절대 금지 행동입니다.']])
      };
    }
  });
  T.push({
    id: 'po-pregnant-iron', skill: 2, label: '임신 빈혈·철분제', cond: 'stable', ward: '산부인과', med: true, noAllergyEm: true,
    ageW: [[22, 38, 1]], sex: 'F',
    vitals: { sys: [102, 118], dia: [60, 72], hr: [84, 98], rr: [18, 22], bt: [36.4, 37.1], spo2: [96, 99] },
    build: function (rng, c) {
      var dose = pick(rng, ['1정', '2정']); var time = pick(rng, ['08:00 식전', '20:00']);
      return {
        complaint: '어지럽고 낡아 보여서 왔어요… 철분제를 먹으라고 했어요.', story: '임신 24주, 빈혈로 철분제 복용 중, 어지럼 호소.',
        rxText: who(c) + '. 임신성 빈혈. ' + time + ' 경구 철분제 ' + dose + ' 투여 — 투약카드로 5R을 확인하고 투약하세요.',
        rxFields: rxFields(c, '훼로바유서방정(철분제)', dose, '경구(PO)', time), fluid: fluidObj('철분제 약병', expiry(rng)),
        emr: { dx: '임신성 빈혈(Hb 9.8)', order: '철분제 ' + dose + ' PO ' + time, note: '철분제 복용 시 변비·흑색변 흔함 · 비타민C와 함께 복용 권장' },
        emergency: makeEm(rng,
          '환자가 “철분제를 먹으면 속이 쓰고 변비가 심해요”라고 합니다.',
          '가장 적절한 대응은?',
          ['복용 후 불편감을 기록하고 공복 대신 식사 후 복용·수분·식이섬유를 안내하며 담당에게 보고한다', '철분제 위장장애는 식후 복용 안내와 보고로 관리합니다.'],
          [['불편하면 먹지 말라고 하고 끝낸다', '처방 변경 여부는 의료진 판단이 필요합니다.'], ['변비는 변비약으로 마음대로 해결하게 한다', '임의 약물 투여는 금합니다.'], ['두 배로 먹여 빈혈을 빨리 교정한다', '과량 복용은 위험합니다.']])
      };
    }
  });
  T.push({
    id: 'po-postop-analgesic', skill: 2, label: '수술 후 진통제·경구약', cond: 'postop', ward: '외과', med: true,
    ageW: [[24, 50, 0.45], [51, 78, 0.55]], sexP: [0.52, 0.48],
    vitals: { sys: [118, 138], dia: [70, 84], hr: [82, 100], rr: [18, 22], bt: [36.7, 37.4], spo2: [95, 98] },
    build: function (rng, c) {
      var dose = pick(rng, ['1정', '2정']); var time = pick(rng, ['10:00', '14:00', '18:00']);
      return {
        complaint: '수술한 데가 아파서 약을 달라고 했어요…', story: '수술 후 1일째, 통증으로 찡그린 표정, 경구 진통제 예정.',
        rxText: who(c) + '. 수술 후 통증. ' + time + ' 경구 진통제 ' + dose + ' 투여 — 5R 확인 후 투약하세요.',
        rxFields: rxFields(c, '아세트아미노펜 ' + dose, dose, '경구(PO)', time), fluid: fluidObj('아세트아미노펜 약병', expiry(rng)),
        emr: { dx: '수술 후 통증', order: '아세트아미노펜 ' + dose + ' PO ' + time, note: '통증 사정(NRS) · 진통 효과 관찰 · 구역 여부 확인' },
        emergency: makeEm(rng,
          '약을 먹은 지 30분 뒤에도 통증이 8점으로 심하고 환자가 “약이 안 들어요”라고 합니다.',
          '가장 적절한 간호는?',
          ['통증 정도와 양상을 재사정하고 복용 시간을 기록한 뒤 담당에게 보고해 추가 처방을 상의한다', '경구 진통제 무효 시 재사정·보고로 추가 중재를 결정합니다.'],
          [['다른 사람의 진통제를 빌려 준다', '처방 없는 투약입니다.'], ['괜찮아질 때까지 참으라고만 한다', '통증 재사정과 보고가 필요합니다.'], ['처방된 약을 한 번 더 먹인다', '과량·처방 위반입니다.']])
      };
    }
  });
  T.push({
    id: 'po-antibiotic-allergy', skill: 2, label: '항생제 투약·페니실린 알레르기', cond: 'stable', ward: '내과', med: true,
    ageW: [[20, 45, 0.4], [46, 70, 0.4], [71, 86, 0.2]], sexP: [0.55, 0.45],
    vitals: { sys: [118, 138], dia: [72, 86], hr: [78, 96], rr: [16, 20], bt: [37.2, 38.0], spo2: [95, 98] },
    build: function (rng, c) {
      var dose = pick(rng, ['500mg', '1g']); var time = pick(rng, ['09:00', '13:00', '21:00']);
      return {
        complaint: '목이 아프고 열이 나요… 항생제를 준다고 들었어요.', story: '급성 인후염, 발열, 항생제 경구 처방 예정.',
        rxText: who(c) + '. 급성 인후염. ' + time + ' 경구 항생제(아목시실린) ' + dose + ' 투여 — 5R·알레르기 확인 후 투약하세요.',
        rxFields: rxFields(c, '아목시실린', dose, '경구(PO)', time), fluid: fluidObj('아목시실린 약병', expiry(rng)),
        emr: { dx: '급성 세균성 인후염', order: '아목시실린 ' + dose + ' PO ' + time, note: '투약 전 페니실린 알레르기 확인 필수' },
        emergency: allergyEm(c, rng)
      };
    }
  });
  T.push({
    id: 'po-dementia-refuse', skill: 2, label: '치매 환자·복약 거부', cond: 'neuro', ward: '노인병동', med: true,
    ageW: [[70, 92, 1]], sexP: [0.65, 0.35],
    vitals: { sys: [128, 148], dia: [72, 86], hr: [70, 92], rr: [16, 20], bt: [36.3, 37.1], spo2: [94, 98] },
    build: function (rng, c) {
      var dose = pick(rng, ['1정', '2정']); var time = pick(rng, ['08:00', '20:00']);
      return {
        complaint: '이건 내 약이 아니야… 안 먹을 거야!', story: '치매 환자, 약을 거부하며 고개를 돌리고 손을 뿌리침.',
        rxText: who(c) + '. 치매·고혈압. ' + time + ' 경구약 ' + dose + ' 투여 — 5R 확인 후 투약하고 거부 시 보고하세요.',
        rxFields: rxFields(c, '도네페질 ' + dose, dose, '경구(PO)', time), fluid: fluidObj('도네페질 약병', expiry(rng)),
        emr: { dx: '알츠하이머병, 고혈압', order: '도네페질 ' + dose + ' PO ' + time, note: '복약 거부 시 강제 투여 금지 · 담당 보고' },
        emergency: makeEm(rng,
          '환자가 약을 뱉어내고 “누가 내 음식에 약을 탔어!”라며 화를 냅니다.',
          '가장 적절한 대응은?',
          ['투약을 중단하고 잠시 진정시킨 뒤 원인을 사정하고 담당에게 보고해 대안(처방·투여 방법)을 상의한다', '강제 투약은 금지이며 진정 후 사정·보고로 접근합니다.'],
          [['환자를 누르고 억지로 먹인다', '흡인·상처·불안을 유발하는 강제 투약은 금지입니다.'], ['약을 음료에 몰래 타 먹인다', '환자의 알 권리·동의를 침해하고 흡인 위험이 있습니다.'], ['안 먹으면 그냥 버리고 기록하지 않는다', '거부 사실을 기록·보고해야 합니다.']])
      };
    }
  });
  T.push({
    id: 'po-child-chewable', skill: 2, label: '학령기 소아·씹어 먹는 약', cond: 'stable', ward: '소아과', med: true,
    ageW: [[6, 12, 0.85], [27, 40, 0.15]], sexP: [0.5, 0.5],
    vitals: { sys: [98, 112], dia: [60, 70], hr: [76, 94], rr: [18, 22], bt: [36.5, 37.4], spo2: [97, 99] },
    build: function (rng, c) {
      var dose = pick(rng, ['1정', '2정']); var time = pick(rng, ['08:00', '16:00']);
      return {
        complaint: '약이에요? 씹어 먹는 거라며요?', story: '학령기 소아, 보호자 동반, 씹어 먹는 약 복용 예정.',
        rxText: who(c) + '. 소아 알레르기비염. ' + time + ' 씹어 먹는 경구약 ' + dose + ' 투여 — 보호자와 함께 5R 확인 후 투약하세요.',
        rxFields: rxFields(c, '몬테루카스트 츄어블 ' + dose, dose, '경구(PO)', time), fluid: fluidObj('몬테루카스트 약병', expiry(rng)),
        emr: { dx: '소아 알레르기비염', order: '몬테루카스트 츄어블 ' + dose + ' PO ' + time, note: '씹어 먹는 제형 · 보호자 동반 · 삼킴 확인' },
        emergency: makeEm(rng,
          '아이가 약을 씹지 않고 통째로 삼키려다 기침을 합니다.',
          '가장 먼저 해야 할 조치는?',
          ['아이 상태를 확인하고 기도 폐색이 없으면 물을 조금 마시게 하며 보호자와 함께 올바른 복용법을 다시 설명한다', '상태 확인 후 제형에 맞는 복용법을 안내해야 합니다.'],
          [['등을 세게 때리며 계속 삼키게 한다', '기도 폐색 시 올바른 응급처치가 필요하며 무리한 강요는 위험합니다.'], ['약을 버리고 그냥 보낸다', '상태 확인·보호자 안내·기록이 필요합니다.'], ['두 알을 더 먹여 삼키게 한다', '과량·흡인 위험이 있습니다.']])
      };
    }
  });
  T.push({
    id: 'po-outpatient-hypertension', skill: 2, label: '외래 고혈압·복약 누락', cond: 'stable', ward: '외래', med: true,
    ageW: [[40, 59, 0.4], [60, 84, 0.6]], sexP: [0.52, 0.48],
    vitals: { sys: [146, 166], dia: [86, 98], hr: [72, 90], rr: [16, 20], bt: [36.4, 37.0], spo2: [96, 99] },
    build: function (rng, c) {
      var dose = pick(rng, ['1정', '2정']); var time = pick(rng, ['08:00', '09:00']);
      return {
        complaint: '며칠 전부터 약을 깜빡했어요… 머리가 좀 무거워요.', story: '외래 내원, 아침 약 복용을 며칠 누락, 혈압 상승.',
        rxText: who(c) + '. 본태성 고혈압. ' + time + ' 경구 고혈압약 ' + dose + ' 투여 — 투약카드로 5R을 확인하고 투약하세요.',
        rxFields: rxFields(c, '로사르탄 ' + dose, dose, '경구(PO)', time), fluid: fluidObj('로사르탄 약병', expiry(rng)),
        emr: { dx: '본태성 고혈압', order: '로사르탄 ' + dose + ' PO ' + time, note: '복약 누락 · 어지럼 여부 확인 · 투약 후 재측정 안내' },
        emergency: makeEm(rng,
          '환자가 “어제 약을 두 번 먹은 것 같아요”라고 말합니다.',
          '가장 적절한 대응은?',
          ['복용 시간·양과 현재 증상을 확인하고 혈압·맥박을 측정해 담당 의료진에게 보고한다', '중복 복용은 저혈압 위험이 있어 확인·측정·보고가 필요합니다.'],
          [['중복 복용은 괜찮다며 오늘 약도 먹게 한다', '과량·저혈압 위험이 있습니다.'], ['아무 기록 없이 지나간다', '복약력 확인과 기록이 필요합니다.'], ['환자를 바로 귀가시킨다', '혈압과 증상 사정·보고가 먼저입니다.']])
      };
    }
  });

  /* 3. 근육주사 — 추가 8개 (총 10) */
  T.push({
    id: 'im-peds-vaccine', skill: 3, label: '소아 예방접종·보호자 동반', cond: 'stable', ward: '소아과', med: true,
    ageW: [[4, 11, 0.85], [27, 40, 0.15]], sexP: [0.5, 0.5],
    vitals: { sys: [94, 108], dia: [56, 66], hr: [94, 118], rr: [20, 26], bt: [36.5, 37.3], spo2: [97, 99] },
    build: function (rng, c) {
      var time = pick(rng, ['10:00', '14:00']);
      return {
        complaint: '주사 맞기 싫어요… 울기 싫어요!', story: '학령기 소아, 예방접종 예정, 긴장해 팔을 움츠림.',
        rxText: who(c) + '. 예방접종(Tdap) 0.5mL 근육주사 — 보호자와 함께 대상자 확인 후 주사하세요.',
        rxFields: rxFields(c, 'Tdap 백신', '0.5mL', '근육주사(IM)', time),
        emr: { dx: '예방접종 예정', order: 'Tdap 0.5mL IM ' + time, note: '보호자 동반 · 접종 부위·예방접종력 확인' },
        emergency: makeEm(rng,
          '보호자가 “접종 후 아이가 어지러워하면 어떡하죠?”라고 불안해합니다.',
          '가장 적절한 간호는?',
          ['접종 후 15~30분 관찰과 눕힐 준비를 안내하고 과거 접종 후 부작용을 확인한다', '예방접종 후 실신·알레르기 관찰과 병력 확인이 필요합니다.'],
          [['괜찮다며 바로 집에 보낸다', '관찰 시간이 필요합니다.'], ['과거 접종력을 묻지 않는다', '아나필락시스 병력 확인이 필요합니다.'], ['보호자에게 아이를 혼자 두고 나간다', '보호자 동반·관찰이 필요합니다.']])
      };
    }
  });
  T.push({
    id: 'im-pregnant-tt', skill: 3, label: '임신부 파상풍 톡소이드', cond: 'stable', ward: '산부인과', med: true, noAllergyEm: true,
    ageW: [[24, 38, 1]], sex: 'F',
    vitals: { sys: [104, 120], dia: [62, 74], hr: [80, 94], rr: [18, 22], bt: [36.4, 37.1], spo2: [96, 99] },
    build: function (rng, c) {
      var time = pick(rng, ['10:00', '15:00']);
      return {
        complaint: '파상풍 주사를 맞으라고 해서 왔어요. 아기한테 괜찮을까요?', story: '임신 28주, 파상풍 톡소이드 근육주사 예정, 아기 걱정.',
        rxText: who(c) + '. 임신 28주. 파상풍 톡소이드 0.5mL 근육주사 — 대상자 확인 후 주사하세요.',
        rxFields: rxFields(c, '파상풍 톡소이드(TT)', '0.5mL', '근육주사(IM)', time),
        emr: { dx: '임신 28주, 파상풍 예방접종', order: 'TT 0.5mL IM ' + time, note: '임신 중 예방접종 가능 · 접종 부위 상완 삼각근' },
        emergency: makeEm(rng,
          '산모가 “주사 맞고 아기한테 문제 생기면 어떡하죠?”라며 눈물을 보입니다.',
          '가장 적절한 대응은?',
          ['백신의 목적과 안전성을 설명하고 담당 의료진 상담을 안내하며 불안을 완화한 뒤 동의를 확인한다', '충분한 설명과 동의 확인 후 시행해야 합니다.'],
          [['설명 없이 강제로 주사한다', '동의·설명이 필요합니다.'], ['“문제 생기면 어쩔 수 없죠”라고 말한다', '불안을 키우고 신뢰를 해칩니다.'], ['임의로 주사를 취소하고 돌려보낸다', '의료진과 상의·설명이 먼저입니다.']])
      };
    }
  });
  T.push({
    id: 'im-elderly-hip-pain', skill: 3, label: '고령 고관절 골절·통증', cond: 'pain', ward: '정형외과', med: true,
    ageW: [[68, 92, 1]], sexP: [0.7, 0.3],
    vitals: { sys: [132, 152], dia: [74, 88], hr: [84, 102], rr: [18, 22], bt: [36.4, 37.2], spo2: [93, 97] },
    build: function (rng, c) {
      var time = pick(rng, ['09:00', '14:00']);
      return {
        complaint: '엉덩이 쪽이 너무 아파요… 주사로 통증을 좀 줄여 주세요.', story: '고령, 고관절 골절 수술 전 통증으로 찡그림.',
        rxText: who(c) + '. 고관절 골절. Diclofenac 4mg/2mL 둔부 근육주사(IM) ' + time + ' 처방.',
        rxFields: rxFields(c, 'Diclofenac', '4mg/2mL', '근육주사(IM)', time),
        emr: { dx: '고관절 골절', order: 'Diclofenac 4mg/2mL IM ' + time, note: '고령 · 신장기능·출혈 경향 확인 · 낙상 주의' },
        emergency: makeEm(rng,
          '환자가 “어제부터 소변이 잘 안 나오고 다리가 부어요”라고 말합니다.',
          '근육주사 전 가장 먼저 할 일은?',
          ['신장기능·수분 상태를 확인하고 비스테로이드성 소염진통제의 적절성을 담당 의료진에게 확인한다', 'NSAIDs는 신장·위장 출혈 위험이 있어 고령에서 확인이 필요합니다.'],
          [['소변과 상관없이 그대로 주사한다', '신장 상태 확인이 필요합니다.'], ['용량을 두 배로 늘려 준다', '처방 없는 증량은 금합니다.'], ['주사 부위를 세게 문지른다', '출혈·자극 위험이 있습니다.']])
      };
    }
  });
  T.push({
    id: 'im-anticoagulant', skill: 3, label: '항응고제 복용·근육주사 주의', cond: 'postop', ward: '외과', med: true, noAllergyEm: true,
    ageW: [[45, 65, 0.45], [66, 86, 0.55]], sexP: [0.5, 0.5],
    vitals: { sys: [120, 140], dia: [72, 86], hr: [80, 98], rr: [18, 22], bt: [36.7, 37.4], spo2: [95, 98] },
    build: function (rng, c) {
      var time = pick(rng, ['10:00', '15:00']);
      return {
        complaint: '수술한 데가 뻐근해요… 진통제 주사 맞을 수 있나요?', story: '수술 후 통증, 항응고제(와파린) 복용 중.',
        rxText: who(c) + '. 수술 후 통증. Diclofenac 4mg/2mL 둔부 근육주사(IM) ' + time + ' 처방.',
        rxFields: rxFields(c, 'Diclofenac', '4mg/2mL', '근육주사(IM)', time),
        emr: { dx: '수술 후 통증, 심방세동', order: 'Diclofenac 4mg/2mL IM ' + time, note: '와파린 복용 중 · INR 확인 · 출혈 위험' },
        emergency: makeEm(rng,
          '투약카드 확인 중 환자가 “와파린을 먹고 있고, 팔에 멍이 잘 들어요”라고 말합니다.',
          '가장 적절한 대응은?',
          ['담당 의료진에게 항응고제 복용·출혈 경향을 알리고 근육주사 가능 여부와 대체 투약을 확인한다', '항응고제 복용 시 근육주사는 혈종·출혈 위험이 커 확인이 필요합니다.'],
          [['멍은 상관없다며 깊게 놓는다', '큰 혈종·출혈 위험이 있습니다.'], ['주사 후 그 자리를 마사지한다', '출혈을 악화시킵니다.'], ['용량을 반으로 줄여 놓는다', '처방 변경은 의료진 판단입니다.']])
      };
    }
  });
  T.push({
    id: 'im-agitated-refuse', skill: 3, label: '불안·거부·근육주사', cond: 'pain', ward: '정신건강의학과', med: true,
    ageW: [[20, 45, 0.6], [46, 65, 0.4]], sexP: [0.45, 0.55],
    vitals: { sys: [132, 154], dia: [78, 92], hr: [96, 118], rr: [20, 24], bt: [36.5, 37.2], spo2: [96, 99] },
    build: function (rng, c) {
      var time = pick(rng, ['11:00', '16:00']);
      return {
        complaint: '주사는 싫어요! 그냥 나갈래요!', story: '불안·초조, 주사 거부하며 몸을 돌리고 팔을 교차.',
        rxText: who(c) + '. 급성 초조. 할로페리돌 2mg 둔부 근육주사(IM) ' + time + ' 처방 — 설명 후 시행하세요.',
        rxFields: rxFields(c, '할로페리돌', '2mg', '근육주사(IM)', time),
        emr: { dx: '급성 초조·불안', order: '할로페리돌 2mg IM ' + time, note: '거부 시 강제 금지 · 설명·동의·보호자/담당 보고' },
        emergency: makeEm(rng,
          '환자가 “맞기 싫어요!”라며 손을 뿌리치고 침대에서 일어서려 합니다.',
          '가장 적절한 대응은?',
          ['거부를 존중하고 이유를 설명한 뒤 안정을 돕고 담당 의료진에게 보고해 필요 시 동의·다른 방법을 상의한다', '강제 투약은 금지이며 설명·안정·보고가 우선입니다.'],
          [['여러 직원이 눌러서 억지로 주사한다', '강제는 위험하고 권리를 침해합니다.'], ['약을 몰래 음료에 타 먹인다', '은폐 투약은 금지입니다.'], ['주사 대신 다른 환자 약을 준다', '처방 위반입니다.']])
      };
    }
  });
  T.push({
    id: 'im-vaccine-adult-syncope', skill: 3, label: '성인 예방접종·실신 병력', cond: 'faint', ward: '외래', med: true, noAllergyEm: true,
    ageW: [[18, 35, 0.55], [36, 60, 0.45]], sexP: [0.55, 0.45],
    vitals: { sys: [104, 118], dia: [64, 74], hr: [90, 108], rr: [18, 22], bt: [36.4, 37.1], spo2: [96, 99] },
    build: function (rng, c) {
      var time = pick(rng, ['10:00', '14:00']);
      return {
        complaint: '독감 주사 맞으러 왔는데… 예전에 주사 맞고 한 번 쓰러졌어요.', story: '성인, 예방접종 예정, 과거 주사 후 실신 병력.',
        rxText: who(c) + '. 독감 예방접종. 인플루엔자 백신 0.5mL 근육주사 — 과거 실신 병력 확인 후 시행하세요.',
        rxFields: rxFields(c, '인플루엔자 백신', '0.5mL', '근육주사(IM)', time),
        emr: { dx: '예방접종(인플루엔자)', order: '인플루엔자 백신 0.5mL IM ' + time, note: '과거 주사 후 실신 병력 · 접종 후 15~30분 눕혀 관찰' },
        emergency: makeEm(rng,
          '주사 직전 환자가 긴장해 얼굴이 창백해지고 식은땀을 흘립니다.',
          '가장 적절한 대응은?',
          ['즉시 눕히고 의식·맥박·혈압을 확인하며 안정을 돕고, 호전 후 담당 의료진과 시행 여부를 상의한다', '미주신경 반응·실신 예방을 위해 눕히고 사정·보고가 필요합니다.'],
          [['서 있는 상태로 빨리 주사한다', '실신·낙상 위험이 큽니다.'], ['기다리게 하고 그냥 둔다', '즉시 눕히고 사정해야 합니다.'], ['물을 억지로 먹인다', '의식 저하 시 흡인 위험이 있습니다.']])
      };
    }
  });
  T.push({
    id: 'im-obese-site', skill: 3, label: '비만 환자·주사 부위·바늘 길이', cond: 'pain', ward: '정형외과', med: true, noAllergyEm: true,
    ageW: [[30, 62, 1]], sexP: [0.52, 0.48],
    vitals: { sys: [128, 148], dia: [76, 90], hr: [78, 96], rr: [18, 22], bt: [36.4, 37.2], spo2: [95, 98] },
    build: function (rng, c) {
      var time = pick(rng, ['10:00', '15:00']);
      return {
        complaint: '허리가 아파요… 엉덩이 주사 놔 주세요.', story: '비만(BMI 34), 요통으로 근육주사 예정.',
        rxText: who(c) + '. 급성 요통, 비만(BMI 34). Diclofenac 4mg/2mL 둔부 근육주사(IM) ' + time + ' 처방.',
        rxFields: rxFields(c, 'Diclofenac', '4mg/2mL', '근육주사(IM)', time),
        emr: { dx: '급성 요통, 비만', order: 'Diclofenac 4mg/2mL IM ' + time, note: '피하 지방층 두꺼움 · 90° 깊게 삽입 · 둔부 위바깥쪽' },
        emergency: makeEm(rng,
          '주사바늘이 피부에 닿기 직전 환자가 “예전에 맞았는데 약이 밖으로 흘렀대요”라고 말합니다.',
          '가장 적절한 대응은?',
          ['피하 지방층이 두꺼운 경우 더 긴 바늘로 90° 깊게 근육층에 주입하고 주입 후 마사지하지 않도록 설명한다', '비만 환자는 바늘 길이·각도를 조정해 근육층에 정확히 투여해야 합니다.'],
          [['45°로 얕게 찔러 피하에 놓는다', '근육주사 약물이 피하에 들어가 자극·흡수 문제가 생깁니다.'], ['바늘을 뽑고 약액이 새어 나오면 그냥 둔다', '정확한 투여량 확보가 필요합니다.'], ['주입 후 세게 문지른다', '자극·출혈 위험이 있습니다.']])
      };
    }
  });
  T.push({
    id: 'im-tetanus-injury', skill: 3, label: '외상 후 파상풍·근육주사', cond: 'pain', ward: '응급실', med: true, noAllergyEm: true,
    ageW: [[18, 40, 0.45], [41, 68, 0.55]], sexP: [0.4, 0.6],
    vitals: { sys: [122, 140], dia: [74, 86], hr: [84, 102], rr: [18, 22], bt: [36.5, 37.3], spo2: [96, 99] },
    build: function (rng, c) {
      var time = pick(rng, ['11:00', '16:00']);
      return {
        complaint: '유리조각에 발을 베였는데… 파상풍 주사 맞아야 하나요?', story: '응급실 내원, 발바닥 열상, 출혈 소량, 파상풍 예방접종 예정.',
        rxText: who(c) + '. 발바닥 열상. 파상풍 톡소이드(TT) 0.5mL 근육주사 ' + time + ' 처방.',
        rxFields: rxFields(c, '파상풍 톡소이드(TT)', '0.5mL', '근육주사(IM)', time),
        emr: { dx: '발바닥 열상', order: 'TT 0.5mL IM ' + time + ' · 상처 세정·봉합 확인', note: '예방접종력 확인 · 파상풍 면역글로불린 필요 여부 의료진 판단' },
        emergency: makeEm(rng,
          '환자가 “마지막 파상풍 주사를 언제 맞았는지 기억이 안 나요”라고 말합니다.',
          '가장 적절한 대응은?',
          ['예방접종력이 불확실함을 기록하고 담당 의료진에게 보고해 추가 접종·면역글로불린 필요 여부를 확인한다', '면역 상태가 불확실하면 의료진 판단으로 추가 예방처치를 결정합니다.'],
          [['기억나지 않으면 접종하지 않아도 된다고 한다', '파상풍 위험 평가와 보고가 필요합니다.'], ['환자 기억에만 의존해 접종을 생략한다', '불확실한 병력은 보고·확인이 필요합니다.'], ['두 배 용량을 한 번에 주사한다', '처방 없는 증량은 금합니다.']])
      };
    }
  });

  /* 4. 피하주사(간이 혈당측정 검사 포함) — 추가 8개 (총 10) */
  T.push({
    id: 'sc-gestational-dm', skill: 4, label: '임신성 당뇨·식전 인슐린', cond: 'stable', ward: '산부인과', med: true,
    ageW: [[26, 40, 1]], sex: 'F',
    vitals: { sys: [106, 122], dia: [62, 74], hr: [82, 96], rr: [18, 22], bt: [36.4, 37.1], spo2: [96, 99] },
    build: function (rng, c) {
      var bg = ri(rng, 128, 176); var dose = pick(rng, [4, 6, 8, 10]); var t = pick(rng, ['08:00 식전 30분', '17:30 식전 30분']);
      return {
        complaint: '임신하니 혈당이 높다고 해요… 인슐린을 맞아야 하나요?', story: '임신 30주, 임신성 당뇨로 식전 인슐린 처방, 혈당 ' + bg + ' mg/dL.',
        rxText: who(c) + '. 임신성 당뇨. 식전 간이 혈당 ' + bg + ' mg/dL 확인. 인슐린 ' + dose + '단위 피하주사(SC) ' + t + ' 처방.',
        rxFields: rxFields(c, '인슐린(RI)', dose + '단위', '피하주사(SC)', t), fluid: fluidObj('인슐린 약병', expiry(rng)),
        emr: { dx: '임신성 당뇨', order: '식전 혈당 측정 후 인슐린 ' + dose + '단위 SC', note: '복부 배꼽 5cm 이상 이격 · 저혈당 증상 교육' },
        overrides: { num: [setNumPatch('인슐린 단위 계산', '처방은 인슐린 ' + dose + '단위입니다. 1mL가 100단위인 인슐린 주사기에서 몇 단위 눈금까지 채우면 될까요?', dose, 0, '단위', '처방 그대로 ' + dose + '단위까지 채웁니다. 1mL=100단위이므로 ' + (dose / 100).toFixed(2) + 'mL입니다.')] },
        emergency: makeEm(rng,
          '주사 후 산모가 “속이 허하고 식은땀이 나요”라고 합니다. 간이혈당은 58 mg/dL입니다.',
          '가장 먼저 해야 할 간호는?',
          ['15g 정도의 당질을 즉시 제공하고 15분 후 혈당을 재측정하며 담당에게 보고한다', '임신 중 저혈당도 15g 당질·15분 후 재측정이 기본입니다.'],
          [['인슐린을 한 번 더 투여한다', '저혈당에서 인슐린 추가는 위험합니다.'], ['물만 마시게 하고 기다린다', '당질 보충이 필요합니다.'], ['아무 조치 없이 눕혀 잔다', '의식 저하로 진행할 수 있습니다.']])
      };
    }
  });
  T.push({
    id: 'sc-child-t1dm', skill: 4, label: '소아 1형 당뇨·인슐린', cond: 'stable', ward: '소아과', med: true,
    ageW: [[6, 12, 0.85], [28, 42, 0.15]], sexP: [0.5, 0.5],
    vitals: { sys: [96, 110], dia: [58, 68], hr: [82, 100], rr: [18, 24], bt: [36.5, 37.3], spo2: [96, 99] },
    build: function (rng, c) {
      var bg = ri(rng, 160, 250); var dose = pick(rng, [6, 8, 10]); var t = pick(rng, ['08:00 식전', '17:30 식전']);
      return {
        complaint: '배가 고프고 물을 많이 마셔요… 주사를 맞아야 해요?', story: '학령기 소아, 1형 당뇨, 다뇨·다갈, 식전 혈당 ' + bg + ' mg/dL.',
        rxText: who(c) + '. 소아 1형 당뇨. 식전 간이 혈당 ' + bg + ' mg/dL. 인슐린 ' + dose + '단위 피하주사(SC) ' + t + ' 처방.',
        rxFields: rxFields(c, '인슐린(RI)', dose + '단위', '피하주사(SC)', t), fluid: fluidObj('인슐린 약병', expiry(rng)),
        emr: { dx: '제1형 당뇨병', order: '식전 혈당 측정 후 인슐린 ' + dose + '단위 SC', note: '보호자 동반 · 복부/허벅지 윤번제 · 저혈당 증상 교육' },
        overrides: { num: [setNumPatch('인슐린 단위 계산', '처방은 인슐린 ' + dose + '단위입니다. 1mL가 100단위인 인슐린 주사기에서 몇 단위 눈금까지 채우면 될까요?', dose, 0, '단위', '처방 그대로 ' + dose + '단위까지 채웁니다. 1mL=100단위이므로 ' + (dose / 100).toFixed(2) + 'mL입니다.')] },
        emergency: makeEm(rng,
          '아이가 “배가 아프고 토할 것 같아요”라며 혈당 268 mg/dL, 입술이 마릅니다.',
          '가장 적절한 간호는?',
          ['탈수·호흡 양상을 사정하고 케톤산증 가능성을 담당에게 즉시 보고하며 수액·인슐린 처방을 준비한다', '고혈당과 구토·복통은 케톤산증을 시사할 수 있어 즉시 보고가 필요합니다.'],
          [['식사만 시키고 관찰한다', '케톤산증은 응급상황입니다.'], ['인슐린을 두 배로 주사한다', '처방 없는 증량은 금합니다.'], ['물을 마시지 못하게 한다', '탈수 평가·수액 처치가 필요합니다.']])
      };
    }
  });
  T.push({
    id: 'sc-elderly-night-hypo', skill: 4, label: '고령 야간 저혈당', cond: 'faint', ward: '내분비내과', med: true, noAllergyEm: true,
    ageW: [[68, 90, 1]], sexP: [0.55, 0.45],
    vitals: { sys: [108, 126], dia: [62, 76], hr: [96, 116], rr: [18, 22], bt: [36.0, 36.7], spo2: [94, 98] },
    build: function (rng, c) {
      var bg = ri(rng, 42, 62); var dose = pick(rng, [6, 8, 10]); var t = pick(rng, ['22:00 취침 전']);
      return {
        complaint: '새벽에 식은땀을 흘리고 떨려서 깼어요…', story: '고령, 야간 저혈당 의심, 식은땀·손 떨림·혼동.',
        rxText: who(c) + '. 고령 당뇨. 야간 간이 혈당 ' + bg + ' mg/dL. 인슐린 ' + dose + '단위 처방 확인 — 투여 전 상태 사정.',
        rxFields: rxFields(c, '인슐린(기저)', dose + '단위', '피하주사(SC)', t), fluid: fluidObj('인슐린 약병', expiry(rng)),
        emr: { dx: '제2형 당뇨, 야간 저혈당', order: '야간 혈당 측정 · 인슐린 처방 재확인', note: '현재 혈당 ' + bg + ' mg/dL · 고령 저혈당은 낙상·인지 저하 위험' },
        overrides: { num: [setNumPatch('인슐린 단위 계산', '처방은 인슐린 ' + dose + '단위입니다. 1mL가 100단위인 인슐린 주사기에서 몇 단위 눈금까지 채우면 될까요?', dose, 0, '단위', '처방 그대로 ' + dose + '단위까지 채웁니다.')] },
        emergency: makeEm(rng,
          '고령 환자가 “식은땀이 나고 누가 여기 있냐고 물어요”라며 혼동을 보입니다.',
          '가장 먼저 해야 할 간호는?',
          ['의식·혈당을 확인하고 의식이 있으면 당질을 제공한 뒤 담당에게 즉시 보고하며 낙상 예방을 한다', '고령 저혈당은 혼동·낙상을 동반할 수 있어 즉시 교정과 보고가 필요합니다.'],
          [['예정대로 인슐린을 투여한다', '저혈당에서 인슐린은 위험합니다.'], ['혼동은 치매 때문이라며 그냥 잔다', '저혈당을 놓치면 위험합니다.'], ['걸어서 화장실에 다녀오게 한다', '낙상 위험이 큽니다.']])
      };
    }
  });
  T.push({
    id: 'sc-insulin-pen-anxiety', skill: 4, label: '인슐린 펜 자가주사 불안', cond: 'stable', ward: '내분비내과', med: true, noAllergyEm: true,
    ageW: [[24, 45, 0.55], [46, 64, 0.45]], sexP: [0.55, 0.45],
    vitals: { sys: [118, 136], dia: [72, 84], hr: [78, 96], rr: [16, 20], bt: [36.4, 37.1], spo2: [96, 99] },
    build: function (rng, c) {
      var bg = ri(rng, 140, 210); var dose = pick(rng, [6, 8, 10, 12]); var t = pick(rng, ['08:00 식전', '17:30 식전']);
      return {
        complaint: '오늘부터 제가 직접 인슐린을 놔야 하는데… 너무 무서워요.', story: '성인, 인슐린 펜 자가주사 교육 중, 주사불안 호소.',
        rxText: who(c) + '. 제2형 당뇨. 식전 혈당 ' + bg + ' mg/dL. 인슐린 펜 ' + dose + '단위 피하주사 ' + t + ' — 자가주사 교육 후 시행.',
        rxFields: rxFields(c, '인슐린(펜)', dose + '단위', '피하주사(SC)', t), fluid: fluidObj('인슐린 펜', expiry(rng)),
        emr: { dx: '제2형 당뇨병', order: '인슐린 펜 ' + dose + '단위 SC ' + t, note: '자가주사 교육 · 바늘 교체 · priming 2단위' },
        overrides: { num: [setNumPatch('인슐린 단위 계산', '처방은 인슐린 펜 ' + dose + '단위입니다. 1mL가 100단위인 펜에서 채우는 mL를 소수 둘째 자리까지 구하면?', Math.round(dose) / 100, 0.02, 'mL', dose + '단위 ÷ 100단위/mL = ' + (dose / 100).toFixed(2) + 'mL입니다.')] },
        emergency: makeEm(rng,
          '환자가 “바늘을 꽂는 게 무서워서 못 하겠어요”라고 말합니다.',
          '가장 적절한 간호는?',
          ['절차와 통증 정도를 설명하고 시범을 보인 뒤 환자가 직접 할 수 있도록 곁에서 격려·확인한다', '단계별 설명·시범·격려가 자가주사 자신감을 높입니다.'],
          [['빨리 아니면 그냥 접으라고 한다', '불안을 키웁니다.'], ['환자 몰래 뒤에서 주사한다', '신뢰·동의를 해칩니다.'], ['설명 없이 도구만 건네고 나간다', '교육과 관찰이 필요합니다.']])
      };
    }
  });
  T.push({
    id: 'sc-heparin-postop', skill: 4, label: '수술 후 항응고제·복부 피하주사', cond: 'postop', ward: '외과', med: true, noAllergyEm: true,
    ageW: [[40, 62, 0.45], [63, 84, 0.55]], sexP: [0.52, 0.48],
    vitals: { sys: [120, 140], dia: [72, 86], hr: [78, 96], rr: [18, 22], bt: [36.7, 37.4], spo2: [95, 98] },
    build: function (rng, c) {
      var dose = pick(rng, ['2000IU', '4000IU']); var t = pick(rng, ['09:00', '21:00']);
      return {
        complaint: '배에 주사 놓는다고 들었는데… 많이 아픈가요?', story: '수술 후 혈전 예방을 위한 복부 피하주사 예정.',
        rxText: who(c) + '. 수술 후 혈전 예방. 엔옥사파린 ' + dose + ' 피하주사(SC) ' + t + ' 처방.',
        rxFields: rxFields(c, '엔옥사파린', dose, '피하주사(SC)', t), fluid: fluidObj('엔옥사파린 주사기', expiry(rng)),
        emr: { dx: '수술 후 상태(혈전 예방)', order: '엔옥사파린 ' + dose + ' SC ' + t, note: '복부 피하주사 · 배꼽 5cm 이상 이격 · 주입 후 문지르지 않음' },
        emergency: makeEm(rng,
          '주사 부위에 보라색 멍이 크게 들었고 잇몸에서 피가 납니다.',
          '가장 적절한 대응은?',
          ['출혈 징후(멍·잇몸 출혈)를 사정하고 기록한 뒤 담당 의료진에게 보고해 용량·투여 여부를 확인한다', '항응고제 투여 중 출혈은 즉시 사정·보고가 필요합니다.'],
          [['주사 부위를 세게 눌러 문지른다', '혈종을 키웁니다.'], ['멍이 더 크면 두 배로 놓는다', '출혈을 악화시킵니다.'], ['출혈은 정상이라며 기록하지 않는다', '보고와 기록이 필요합니다.']])
      };
    }
  });
  T.push({
    id: 'sc-vaccine-toddler', skill: 4, label: '영유아 예방접종·보호자 동반', cond: 'stable', ward: '소아과', med: true, noAllergyEm: true,
    ageW: [[1, 3, 0.9], [27, 38, 0.1]], sexP: [0.48, 0.52],
    vitals: { sys: [88, 100], dia: [52, 64], hr: [104, 130], rr: [22, 30], bt: [36.5, 37.4], spo2: [96, 99] },
    build: function (rng, c) {
      var t = pick(rng, ['10:00', '14:00']);
      return {
        complaint: '……(보호자 품에 안겨 울고 있음)', story: '영유아, 예방접종(MMR) 예정, 보호자 동반.',
        rxText: who(c) + '. 영유아 예방접종(MMR) 0.5mL 피하주사 — 보호자와 함께 대상자 확인 후 시행하세요.',
        rxFields: rxFields(c, 'MMR 백신', '0.5mL', '피하주사(SC)', t),
        emr: { dx: '예방접종(MMR)', order: 'MMR 0.5mL SC ' + t, note: '보호자 동반 · 접종 후 15~30분 관찰 · 발열·발진 안내' },
        emergency: makeEm(rng,
          '접종 직후 아이가 보채며 접종 부위를 계속 만집니다.',
          '가장 적절한 간호는?',
          ['접종 부위를 확인하고 보호자에게 부기·발열 시 대처와 관찰 시간을 안내하며 아이를 안정시킨다', '정상 반응 확인과 보호자 교육이 필요합니다.'],
          [['부위를 세게 문지르게 한다', '자극·염증을 키웁니다.'], ['아무 설명 없이 바로 귀가시킨다', '관찰과 보호자 교육이 필요합니다.'], ['해열제를 처방 없이 먹인다', '의료진 판단이 필요합니다.']])
      };
    }
  });
  T.push({
    id: 'sc-sick-day-dka', skill: 4, label: '감기·발열 당뇨·고혈당', cond: 'fever', ward: '내과', med: true, noAllergyEm: true,
    ageW: [[24, 50, 0.45], [51, 78, 0.55]], sexP: [0.5, 0.5],
    vitals: { sys: [122, 142], dia: [74, 88], hr: [96, 118], rr: [20, 26], bt: [38.0, 38.9], spo2: [95, 98] },
    build: function (rng, c) {
      var bg = ri(rng, 240, 380); var dose = pick(rng, [6, 8, 10]); var t = pick(rng, ['08:00 식전', '12:00 식전']);
      return {
        complaint: '감기 때문에 열이 나고… 입이 너무 말라요.', story: '당뇨 환자, 발열·다갈·다뇨, 혈당 ' + bg + ' mg/dL.',
        rxText: who(c) + '. 제2형 당뇨·감기. 식전 혈당 ' + bg + ' mg/dL. 인슐린 ' + dose + '단위 피하주사 ' + t + ' 처방 — 상태 확인 필요.',
        rxFields: rxFields(c, '인슐린(RI)', dose + '단위', '피하주사(SC)', t), fluid: fluidObj('인슐린 약병', expiry(rng)),
        emr: { dx: '제2형 당뇨, 급성 상기도감염', order: '식전 혈당 측정 후 인슐린 ' + dose + '단위 SC', note: '고혈당 ' + bg + ' mg/dL · 탈수·구토·복통 시 케톤산증 의심' },
        overrides: { num: [setNumPatch('인슐린 단위 계산', '처방은 인슐린 ' + dose + '단위입니다. 1mL가 100단위인 인슐린 주사기에서 몇 단위 눈금까지 채우면 될까요?', dose, 0, '단위', '처방 그대로 ' + dose + '단위까지 채웁니다.')] },
        emergency: makeEm(rng,
          '환자가 “숨이 깊고 토할 것 같아요”라며 혈당이 380 mg/dL입니다.',
          '가장 먼저 해야 할 간호는?',
          ['탈수·호흡 양상을 사정하고 케톤산증 가능성을 담당에게 즉시 보고하며 수액·인슐린 처방을 준비한다', '고혈당·심호흡·구토는 케톤산증 응급 소견입니다.'],
          [['식사 후 약만 먹이고 관찰한다', '케톤산증은 응급상황입니다.'], ['인슐린을 스스로 두 배로 맞게 한다', '처방 없는 증량은 금합니다.'], ['물을 전혀 마시지 못하게 한다', '수액·탈수 평가가 필요합니다.']])
      };
    }
  });
  T.push({
    id: 'sc-hypo-unaware', skill: 4, label: '고령 저혈당 인지 저하', cond: 'faint', ward: '노인병동', med: true, noAllergyEm: true,
    ageW: [[72, 92, 1]], sexP: [0.55, 0.45],
    vitals: { sys: [110, 130], dia: [64, 78], hr: [88, 108], rr: [18, 22], bt: [36.0, 36.8], spo2: [94, 98] },
    build: function (rng, c) {
      var bg = ri(rng, 44, 60); var dose = pick(rng, [6, 8, 10]); var t = pick(rng, ['08:00 식전']);
      return {
        complaint: '……(머리가 멍하고 말이 느려짐) 어… 밥 먹었나…', story: '고령, 저혈당 무감지증 의심, 혼동·둔한 반응.',
        rxText: who(c) + '. 고령 당뇨. 식전 간이 혈당 ' + bg + ' mg/dL. 인슐린 ' + dose + '단위 처방 — 투여 전 상태 확인.',
        rxFields: rxFields(c, '인슐린(RI)', dose + '단위', '피하주사(SC)', t), fluid: fluidObj('인슐린 약병', expiry(rng)),
        emr: { dx: '제2형 당뇨, 저혈당', order: '혈당 측정 후 인슐린 처방 재확인', note: '현재 혈당 ' + bg + ' mg/dL · 저혈당 무감지증 · 인지 저하' },
        overrides: { num: [setNumPatch('인슐린 단위 계산', '처방은 인슐린 ' + dose + '단위입니다. 1mL가 100단위인 인슐린 주사기에서 몇 단위 눈금까지 채우면 될까요?', dose, 0, '단위', '처방 그대로 ' + dose + '단위까지 채웁니다.')] },
        emergency: makeEm(rng,
          '혈당 52 mg/dL이고 환자가 삼키기 어려워하며 졸려 합니다.',
          '가장 적절한 조치는?',
          ['의식을 확인하고 흡인 예방을 위해 옆으로 눕히며 즉시 담당 의료진을 부르고 당질 투여 경로를 준비한다', '의식 저하 저혈당은 경구 투여가 위험할 수 있어 의료진 지원과 안전한 자세가 우선입니다.'],
          [['물을 억지로 마시게 한다', '흡인 위험이 큽니다.'], ['인슐린을 예정대로 투여한다', '치명적입니다.'], ['혼자 두고 나중에 본다', '의식 저하·경련 위험이 있습니다.']])
      };
    }
  });

  /* 5. 피내주사(전완의 내측면) — 추가 8개 (총 10) */
  T.push({
    id: 'id-allergy-antibiotic', skill: 5, label: '항생제 피부반응시험', cond: 'stable', ward: '알레르기내과', med: true,
    ageW: [[18, 45, 0.45], [46, 70, 0.55]], sexP: [0.62, 0.38],
    vitals: { sys: [114, 134], dia: [70, 84], hr: [72, 92], rr: [16, 20], bt: [36.4, 37.1], spo2: [96, 99] },
    build: function (rng, c) {
      var t = pick(rng, ['10:00', '14:00']); var fl = fluidObj('페니실린 시험액', expiry(rng));
      return {
        complaint: '페니실린 알레르기가 있는지 확인하는 주사라고 들었어요.', story: '항생제 투여 전 피부반응시험 예정, 긴장 없음.',
        rxText: who(c) + '. 항생제 투여 전 피부반응시험. 전완 내측면 피내주사(ID) — 페니실린 시험액 0.1mL ' + t + '.',
        rxFields: rxFields(c, '페니실린 시험액', '0.1mL', '피내(ID)', t), fluid: fl,
        emr: { dx: '항생제 알레르기 확인 필요', order: '페니실린 피부시험 0.1mL ID ' + t, note: '15~20분 후 판독 · 아나필락시스 응급약 준비' },
        emergency: makeEm(rng,
          '피내주사 5분 후 환자가 전신 두드러기와 숨참을 호소합니다.',
          '가장 먼저 해야 할 조치는?',
          ['즉시 주사를 중단하고 의료진을 부르며 기도·호흡·순환을 사정하고 아나필락시스 응급약(에피네프린) 준비를 한다', '아나필락시스는 즉시 중단·기도 확보·응급약과 의료진 호출이 우선입니다.'],
          [['판독 시간까지 15분 더 기다린다', '아나필락시스는 즉시 응급처치가 필요합니다.'], ['두드러기가 가라앉을 때까지 그냥 둔다', '호흡곤란·쇼크로 진행할 수 있습니다.'], ['항히스타민제만 먹이고 귀가시킨다', '즉시 사정·보고·응급처치가 필요합니다.']])
      };
    }
  });
  T.push({
    id: 'id-peds-ppd', skill: 5, label: '소아 결핵 반응검사·보호자', cond: 'stable', ward: '소아과', med: true,
    ageW: [[5, 12, 0.85], [27, 40, 0.15]], sexP: [0.5, 0.5],
    vitals: { sys: [96, 110], dia: [58, 68], hr: [82, 100], rr: [18, 24], bt: [36.5, 37.3], spo2: [97, 99] },
    build: function (rng, c) {
      var t = pick(rng, ['10:00', '14:00']); var fl = fluidObj('PPD 바이알', expiry(rng));
      return {
        complaint: '팔에 주사 놓는 거에요? 아플까 봐 무서워요…', story: '학령기 소아, 결핵 접촉 후 PPD 반응검사 예정, 보호자 동반.',
        rxText: who(c) + '. 소아 결핵 접촉자 선별검사. 전완 내측면 피내주사(ID) — PPD 0.1mL ' + t + '.',
        rxFields: rxFields(c, 'PPD(투베르쿨린)', '0.1mL', '피내(ID)', t), fluid: fl,
        emr: { dx: '결핵 접촉자 선별검사', order: 'PPD 0.1mL ID ' + t + ' · 48~72시간 후 판독', note: '보호자 동반 · 전완 내측면 · 문지르지 않음' },
        emergency: makeEm(rng,
          '아이가 주사 직전 울면서 팔을 빼려 합니다.',
          '가장 적절한 대응은?',
          ['보호자와 함께 진정시키고 설명한 뒤 팔을 편하게 받쳐 정확한 부위에 주사한다', '보호자의 협조와 안정이 정확한 피내주사의 기본입니다.'],
          [['팔을 강제로 누르고 찌른다', '상처·부정확한 주입 위험이 있습니다.'], ['보호자 몰래 재빨리 찌른다', '신뢰를 해치고 움직여 위험합니다.'], ['주사를 포기하고 다음에 오라고만 한다', '먼저 불안 완화와 시행 가능성을 확인합니다.']])
      };
    }
  });
  T.push({
    id: 'id-elderly-ppd', skill: 5, label: '고령 결핵 반응검사', cond: 'stable', ward: '호흡기내과', med: true, ageW: [[60, 86, 1]], sexP: [0.45, 0.55],
    vitals: { sys: [128, 148], dia: [72, 86], hr: [68, 86], rr: [16, 20], bt: [36.3, 37.0], spo2: [94, 98] },
    build: function (rng, c) {
      var t = pick(rng, ['10:00', '14:00']); var fl = fluidObj('PPD 바이알', expiry(rng));
      return {
        complaint: '기침이 오래가서 결핵 검사를 한다고요?', story: '고령, 만성 기침·체중 감소, 결핵 선별검사 예정.',
        rxText: who(c) + '. 고령 만성 기침. 결핵 선별검사. 전완 내측면 피내주사(ID) — PPD 0.1mL ' + t + '.',
        rxFields: rxFields(c, 'PPD(투베르쿨린)', '0.1mL', '피내(ID)', t), fluid: fl,
        emr: { dx: '만성 기침, 결핵 선별검사', order: 'PPD 0.1mL ID ' + t + ' · 48~72시간 판독', note: '피부 위축·반흔 부위 회피 · 판독 시간 교육' },
        emergency: makeEm(rng,
          '환자가 “전완에 예전에 수액 맞은 흉터가 많아요”라고 합니다.',
          '가장 적절한 대응은?',
          ['흉터·경화 부위를 피해 건강한 전완 내측면을 선택하고 판독을 위해 부위를 기록한다', '흉터·경화 부위는 흡수가 달라 판독이 어려우므로 건강한 피부를 선택합니다.'],
          [['흉터 부위에 그대로 주사한다', '흡수·판독이 부정확해집니다.'], ['팔 대신 손바닥에 주사한다', '피내주사 부위가 아닙니다.'], ['양쪽 팔에 나눠 반씩 주사한다', '용량·판독 기준이 달라집니다.']])
      };
    }
  });
  T.push({
    id: 'id-student-ppd', skill: 5, label: '보건계 학생·집단 결핵검사', cond: 'stable', ward: '외래', med: true, ageW: [[18, 26, 1]], sexP: [0.72, 0.28],
    vitals: { sys: [108, 126], dia: [66, 78], hr: [66, 84], rr: [16, 20], bt: [36.3, 37.0], spo2: [97, 99] },
    build: function (rng, c) {
      var t = pick(rng, ['09:00', '13:00']); var fl = fluidObj('PPD 바이알', expiry(rng));
      return {
        complaint: '학교에서 받으라고 해서 왔어요. 팔 안쪽에 맞는 거죠?', story: '간호·보건계 학생, 집단 결핵검사 예정.',
        rxText: who(c) + '. 집단 결핵검사. 전완 내측면 피내주사(ID) — PPD 0.1mL ' + t + '.',
        rxFields: rxFields(c, 'PPD(투베르쿨린)', '0.1mL', '피내(ID)', t), fluid: fl,
        emr: { dx: '결핵 선별검사(집단)', order: 'PPD 0.1mL ID ' + t + ' · 48~72시간 판독', note: '판독 시간·문지르지 말 것 교육 · 결과지 안내' },
        emergency: makeEm(rng,
          '주사 직후 학생이 “주사 부위를 만져도 되나요?”라고 묻습니다.',
          '가장 적절한 안내는?',
          ['문지르거나 긁지 말고 밴드도 붙이지 말며 48~72시간 후 판독 시간에 맞춰 오도록 교육한다', '팽진을 문지르거나 덮으면 판독이 부정확해집니다.'],
          [['세게 문질러 흡수시키라고 한다', '약액이 퍼져 판독이 부정확해집니다.'], ['바로 밴드를 붙이라고 한다', '밴드는 팽진 관찰을 방해합니다.'], ['문지르지 않으려면 물을 부어 씻으라고 한다', '물도 약액을 퍼지게 합니다.']])
      };
    }
  });
  T.push({
    id: 'id-bcg-newborn', skill: 5, label: '신생아 BCG 피내접종', cond: 'stable', ward: '분만실', med: true, ageW: [[0, 1, 1]], sexP: [0.49, 0.51],
    vitals: { sys: [70, 86], dia: [44, 56], hr: [120, 150], rr: [32, 44], bt: [36.6, 37.3], spo2: [95, 98] },
    build: function (rng, c) {
      var t = pick(rng, ['10:00', '15:00']); var fl = fluidObj('BCG 백신', expiry(rng));
      return {
        complaint: '……(잘 자고 있는 신생아, 어머니가 옆에 있음)', story: '출생 3일째 신생아, BCG 피내접종 예정, 어머니 동반.',
        rxText: who(c) + '. 신생아 BCG 예방접종. 왼쪽 어깨 바깥쪽 피내주사(ID) — 0.05mL ' + t + '.',
        rxFields: rxFields(c, 'BCG 백신', '0.05mL', '피내(ID)', t), fluid: fl,
        emr: { dx: '신생아 예방접종(BCG)', order: 'BCG 0.05mL ID 왼쪽 어깨 ' + t, note: '어머니와 신원 확인 · 접종 부위 2~3mm 팽진 확인' },
        emergency: makeEm(rng,
          '접종 직후 어머니가 “팔에 혹 같은 게 생겼어요”라며 걱정합니다.',
          '가장 적절한 설명은?',
          ['피내접종의 정상적인 팽진이므로 문지르지 말고 경과(작은 궤양·흉터)를 관찰하도록 설명한다', 'BCG 접종 부위의 팽진과 경과는 정상 반응입니다.'],
          [['팽진을 바로 문질러 없애라고 한다', '문지르면 판독·면역 효과가 떨어집니다.'], ['팽진이 생기면 접종이 잘못된 것이라고 한다', '팽진은 정확한 피내접종의 지표입니다.'], ['약을 한 번 더 접종한다', '추가 접종은 필요 없고 위험합니다.']])
      };
    }
  });
  T.push({
    id: 'id-anesthetic-allergy', skill: 5, label: '국소마취제 알레르기 시험', cond: 'stable', ward: '외래', med: true, ageW: [[30, 60, 0.55], [61, 80, 0.45]], sexP: [0.58, 0.42],
    vitals: { sys: [116, 136], dia: [72, 86], hr: [72, 92], rr: [16, 20], bt: [36.4, 37.1], spo2: [96, 99] },
    build: function (rng, c) {
      var t = pick(rng, ['10:00', '11:00']); var fl = fluidObj('리도카인 시험액', expiry(rng));
      return {
        complaint: '치과에서 마취제 알레르기였던 것 같다고 해서 검사를 받으러 왔어요.', story: '국소마취제 알레르기 의심, 피부시험 예정.',
        rxText: who(c) + '. 국소마취제 알레르기 확인. 전완 내측면 피내주사(ID) — 리도카인 시험액 0.1mL ' + t + '.',
        rxFields: rxFields(c, '리도카인 시험액', '0.1mL', '피내(ID)', t), fluid: fl,
        emr: { dx: '국소마취제 알레르기 의심', order: '리도카인 피부시험 0.1mL ID ' + t, note: '15~20분 후 판독 · 응급약 준비' },
        emergency: makeEm(rng,
          '시험액 주입 직후 피부에 좁쌀 크기 팽진과 주변이 빨갛게 변합니다.',
          '이때 올바른 설명과 간호는?',
          ['팽진은 피내주입의 정상 소견임을 설명하고, 발적·팽진 크기 변화를 15~20분 후 판독해 담당에게 보고한다', '피내 팽진은 정상이며 시간 경과 후 판독으로 알레르기 여부를 판단합니다.'],
          [['팽진이 생겼으니 알레르기가 확정이라고 한다', '판독은 정해진 시간 후에 의료진이 합니다.'], ['팽진을 문질러 없애라고 한다', '판독이 부정확해집니다.'], ['즉시 두 배 용량을 다시 주사한다', '위험합니다.']])
      };
    }
  });
  T.push({
    id: 'id-nurse-ppd', skill: 5, label: '신규 간호사·결핵 선별검사', cond: 'stable', ward: '직원보건실', med: true, ageW: [[22, 32, 1]], sexP: [0.85, 0.15],
    vitals: { sys: [110, 126], dia: [66, 78], hr: [66, 82], rr: [16, 20], bt: [36.3, 37.0], spo2: [97, 99] },
    build: function (rng, c) {
      var t = pick(rng, ['09:00', '13:00']); var fl = fluidObj('PPD 바이알', expiry(rng));
      return {
        complaint: '신규 채용 검진으로 결핵 검사를 받으러 왔어요.', story: '신규 간호사, 직원 건강검진으로 PPD 예정.',
        rxText: who(c) + '. 신규 직원 건강검진(결핵 선별). 전완 내측면 피내주사(ID) — PPD 0.1mL ' + t + '.',
        rxFields: rxFields(c, 'PPD(투베르쿨린)', '0.1mL', '피내(ID)', t), fluid: fl,
        emr: { dx: '직원 건강검진(결핵 선별)', order: 'PPD 0.1mL ID ' + t + ' · 48~72시간 판독', note: '이전 BCG 흉터 확인 · 판독 일정 안내' },
        emergency: makeEm(rng,
          '앞서 BCG를 맞은 흉터가 있는 부위를 보여 주며 “여기에 놓으면 안 되나요?”라고 묻습니다.',
          '가장 적절한 대응은?',
          ['흉터·경화 부위를 피해 건강한 전완 내측면에 주사하고 판독을 위해 부위를 기록한다', '흉터·경화 부위는 흡수·판독이 달라 피해야 합니다.'],
          [['흉터 부위에 그대로 주사한다', '판독 정확도가 떨어집니다.'], ['흉터 부위에 두 번 나눠 주사한다', '용량·판독 기준이 달라집니다.'], ['BCG를 맞았으니 검사는 필요 없다고 한다', 'PPD 별도 시행과 판독이 필요합니다.']])
      };
    }
  });

  T.push({
    id: 'id-peds-allergy-test', skill: 5, label: '소아 항생제 알레르기·피부시험', cond: 'stable', ward: '소아과', med: true,
    ageW: [[4, 10, 0.86], [27, 40, 0.14]], sexP: [0.5, 0.5],
    vitals: { sys: [94, 108], dia: [56, 66], hr: [82, 100], rr: [18, 24], bt: [36.5, 37.2], spo2: [97, 99] },
    build: function (rng, c) {
      var t = pick(rng, ['10:00', '14:00']); var fl = fluidObj('페니실린 시험액', expiry(rng));
      return {
        complaint: '항생제 알레르기가 있었는지 확인한다고 해서 왔어요… 무서워요.', story: '학령기 소아, 과거 항생제 발진 병력, 피부반응시험 예정, 보호자 동반.',
        rxText: who(c) + '. 소아 항생제 알레르기 확인. 전완 내측면 피내주사(ID) — 페니실린 시험액 0.1mL ' + t + '.',
        rxFields: rxFields(c, '페니실린 시험액', '0.1mL', '피내(ID)', t), fluid: fl,
        emr: { dx: '항생제 알레르기 의심', order: '페니실린 피부시험 0.1mL ID ' + t, note: '보호자 동반 · 15~20분 판독 · 응급약 준비' },
        emergency: makeEm(rng,
          '피내주사 3분 후 아이가 얼굴과 목이 붉어지고 숨이 차 보입니다.',
          '가장 먼저 해야 할 조치는?',
          ['즉시 주사를 중단하고 의료진을 부르며 기도·호흡을 사정하고 응급약(에피네프린) 준비를 한다', '아나필락시스는 즉시 중단·기도 확보·응급약과 의료진 호출이 우선입니다.'],
          [['판독 시간까지 15분 더 기다린다', '아나필락시스는 즉시 응급처치가 필요합니다.'], ['보호자에게 안고 있으라고만 시킨다', '기도 사정과 응급약·의료진 호출이 먼저입니다.'], ['아이에게 물을 마시게 한다', '흡인·기도 폐색 위험이 있습니다.']])
      };
    }
  });

  /* 6. 정맥 수액 주입 — 추가 8개 (총 10) */
  function ivCase(id, label, cond, ageW, sexP, ward, vSpec, cfg, complaint, story, dx, emBanner, emQ, emOk, emOkFb, emWrongs, noAllergyEm) {
    return {
      id: id, skill: 6, label: label, cond: cond, ageW: ageW, sexP: sexP, ward: ward, med: true, noAllergyEm: !!noAllergyEm,
      vitals: vSpec,
      build: function (rng, c) {
        var volChoices = cfg.vol || [500, 750, 1000]; var hourChoices = cfg.hours || [4, 6, 8]; var factorChoices = cfg.factor || [15, 20];
        var vol = pick(rng, volChoices); var hours = pick(rng, hourChoices); var factor = factorChoices === 'fixed' ? 20 : pick(rng, factorChoices);
        var gtt = Math.round(vol * factor / (hours * 60));
        var medName = cfg.fluid ? pick(rng, cfg.fluid) : pick(rng, FLUIDS);
        var name = medName + ' ' + vol + 'mL';
        var flName = name + ' 수액백';
        var startH = pick(rng, [9, 10, 11]); var endH = startH + hours;
        var fl = fluidObj(flName, expiry(rng));
        var oldBag = '5% DW 500mL 수액백'; var ren = {}; ren[oldBag] = flName;
        return {
          complaint: complaint, story: story,
          rxText: who(c) + '. ' + dx + '. ' + name + ' IV ' + pad2(startH) + ':00~' + pad2(endH) + ':00(' + hours + '시간), ' + factor + 'gtt/mL 세트 처방.',
          rxFields: ['등록번호 ' + c.patient.regNo, '대상자명 ' + c.patient.name, '약명 ' + medName, '용량 ' + vol + 'mL', '투여경로 정맥(IV)', '시간 ' + pad2(startH) + ':00~' + pad2(endH) + ':00 (' + hours + '시간)'],
          fluid: fl, itemRenames: ren, calc: { vol: vol, hours: hours, factor: factor, gtt: gtt },
          emr: { dx: dx, order: name + ' IV ' + hours + '시간 · ' + factor + 'gtt/mL', note: '총 ' + vol + 'mL · 분당 방울 수 계산 필요' },
          overrides: { num: [setNumPatch('점적 속도 계산', vol + 'mL를 ' + hours + '시간 동안 ' + factor + 'gtt/mL 수액세트로 주입할 때 분당 방울 수(gtt/min)는?', gtt, 1, 'gtt/min', vol + 'mL × ' + factor + 'gtt/mL ÷ ' + (hours * 60) + '분 = ' + (vol * factor / (hours * 60)).toFixed(1) + ' → 분당 ' + gtt + '방울입니다.')] },
          emergency: makeEm(rng, emBanner, emQ, [emOk, emOkFb], emWrongs)
        };
      }
    };
  }
  T.push(ivCase('iv-peds-gastro', '소아 탈수·구토·정맥수액', 'faint', [[3, 10, 0.82], [27, 40, 0.18]], [0.5, 0.5], '소아과', { sys: [84, 98], dia: [50, 62], hr: [112, 138], rr: [22, 30], bt: [37.2, 38.2], spo2: [95, 98] },
    { vol: [250, 500], hours: [3, 4, 6], factor: [20] },
    '물을 다 토했어요… 목이 말라요.', '소아, 구토·설사 2일째, 입술 건조·눈물 감소, 보호자 동반.',
    '소아 급성 위장염·탈수',
    '수액 주입 중 아이가 갑자기 손을 움직여 주사 부위가 붓고 아파하기 시작합니다.', '가장 적절한 대응은?',
    '즉시 주입을 멈추고 카테터 상태를 확인한 뒤 제거·재천자하고 담당에게 보고한다', '삼출(infiltration) 의심 시 즉시 중단하고 확인해야 합니다.',
    [['속도를 더 올려 빨리 넣는다', '삼출·조직 손상이 커집니다.'], ['아이 손을 잡아 움직이지 못하게만 하고 그대로 둔다', '부위 확인과 중단이 먼저입니다.'], ['바늘을 그대로 두고 따뜻한 수건을 얹는다', '감염·화상 위험이 있습니다.']]));
  T.push(ivCase('iv-pregnant-hyperemesis', '임신 입덧·탈수·수액', 'faint', [[24, 38, 1]], [1, 0], '산부인과', { sys: [92, 106], dia: [54, 66], hr: [96, 114], rr: [18, 22], bt: [36.6, 37.3], spo2: [96, 99] },
    { vol: [500, 750, 1000], hours: [6, 8], factor: [15, 20] }, '입덧이 너무 심해서 물도 못 마시고 계속 토해요…', '임신 12주, 임신성 구토, 체중 감소·입술 건조·소변량 감소.',
    '임신성 구토(Hyperemesis)',
    '수액 주입 중 산모가 토하고 “여기서 앙와위로 누워 있으면 숨이 차요”라고 말합니다.', '가장 적절한 대응은?',
    '토물을 처리하고 자세를 좌측위로 바꾸어 주며 수액 속도·상태를 확인해 담당에게 보고한다', '임신 중 앙와위는 하대정맥 압박을 일으켜 좌측위가 권장됩니다.',
    [['앙와위로 그대로 눕힌다', '하대정맥 압박으로 혈압 저하·태아 저산소가 생깁니다.'], ['수액을 완전히 끄고 아무것도 주지 않는다', '탈수·전해질 교정 중단은 위험합니다.'], ['진정제를 임의로 투여한다', '처방 없는 투약은 금합니다.']], true));
  T.push(ivCase('iv-elderly-dehydrated', '고령 탈수·저혈압·수액', 'shock', [[68, 90, 1]], [0.6, 0.4], '노인병동', { sys: [82, 96], dia: [48, 60], hr: [100, 122], rr: [20, 24], bt: [36.2, 37.2], spo2: [93, 97] },
    { vol: [500, 750], hours: [4, 6], factor: [15, 20] }, '며칠 밥을 못 먹었어요… 어지럽고 기운이 없어요.', '고령, 식사 거부·탈수, 피부 탄력 저하·소변량 감소.', '고령 탈수·저혈압',
    '수액을 빠르게 올린 뒤 환자가 기침하고 숨이 차며 목에서 그르렁 소리가 납니다.', '가장 먼저 해야 할 간호는?',
    '수액 속도를 줄이고 기좌위로 앉혀 산소 공급을 준비하며 즉시 담당에게 보고한다', '고령에서 과속 수액은 심부전·폐부종을 일으킬 수 있습니다.',
    [['속도를 더 올려 빨리 채운다', '폐부종을 악화시킵니다.'], ['그대로 두고 다음 정기 라운드에 이야기한다', '호흡곤란은 즉시 사정·보고가 필요합니다.'], ['물을 마시게 한다', '흡인·호흡곤란 위험이 있습니다.']]));
  T.push(ivCase('iv-postop-maintain', '수술 후 유지수액', 'postop', [[28, 55, 0.45], [56, 80, 0.55]], [0.52, 0.48], '외과', { sys: [116, 136], dia: [70, 84], hr: [80, 98], rr: [18, 22], bt: [36.7, 37.4], spo2: [95, 98] },
    { vol: [500, 750, 1000], hours: [6, 8], factor: [15, 20] }, '수술 끝나고 물은 아직 못 마시게 한다고요?', '수술 후 금식 중, 유지수액 주입 예정, 복부 통증 경미.', '수술 후 상태(금식 중)',
    '수액을 연결하자 환자가 “주사 부위가 아프고 부어요”라고 합니다.', '가장 적절한 대응은?',
    '주입을 멈추고 부위를 사정해 삼출·정맥염이 의심되면 제거·재천자 후 담당에게 보고한다', '주입 부위 통증·부종은 삼출·정맥염 신호입니다.',
    [['아프면 참으라고 하고 속도를 올린다', '조직 손상을 키웁니다.'], ['바늘을 그대로 둔 채 부위만 문지른다', '확인·교체가 필요합니다.'], ['수액백만 바꿔 연결한다', '카테터 상태를 먼저 확인해야 합니다.']]));
  T.push(ivCase('iv-er-gastro', '응급실 구토·탈수·수액', 'faint', [[18, 45, 0.55], [46, 68, 0.45]], [0.55, 0.45], '응급실', { sys: [88, 102], dia: [50, 62], hr: [102, 120], rr: [20, 24], bt: [36.8, 37.6], spo2: [95, 98] },
    { vol: [500, 750, 1000], hours: [4, 6, 8], factor: [15, 20] }, '밤새 계속 토해서 정신이 멍해요…', '응급실 내원, 반복 구토·복통, 탈수 소견.', '급성 위장염·탈수',
    '수액 주입 중 환자가 “속이 쓰리고 배가 아파요”라고 합니다.', '가장 적절한 대응은?',
    '수액 속도와 주입 양을 확인하고 복통 양상을 사정해 담당 의료진에게 보고한다', '복통 악화·수액 부적절 여부를 사정·보고해야 합니다.',
    [['진통제를 임의로 수액에 섞는다', '처방 없는 약물 혼합은 금합니다.'], ['복통은 신경 쓰지 말라고 한다', '사정·보고가 필요합니다.'], ['수액을 두 배로 빠르게 넣는다', '상태 악화 위험이 있습니다.']], true));
  T.push(ivCase('iv-heart-failure-caution', '심부전·수액 속도 주의', 'dyspnea', [[64, 88, 1]], [0.52, 0.48], '순환기내과', { sys: [138, 160], dia: [80, 94], hr: [88, 108], rr: [22, 28], bt: [36.4, 37.1], spo2: [92, 95] },
    { vol: [250, 500], hours: [8, 12], factor: [20] }, '숨이 차고 다리가 부어요… 수액을 맞아야 하나요?', '심부전, 경정맥 확장·다리 부종·폐수포음, 호흡곤란.', '울혈성 심부전',
    '수액 주입 30분 후 환자가 더 숨이 차하고 기침이 나며 SpO2가 내려갑니다.', '가장 먼저 해야 할 조치는?',
    '수액을 즉시 중단하고 기좌위로 앉혀 산소 공급·활력징후 확인 후 담당에게 응급 보고한다', '심부전 환자의 폐부종 악화는 즉시 중단·기좌위·산소화·보고가 필요합니다.',
    [['수액을 더 빨리 넣어 혈압을 올린다', '폐부종이 악화됩니다.'], ['누운 자세로 그대로 둔다', '호흡곤란이 악화됩니다.'], ['물을 마시게 한다', '흡인·폐부종 위험이 큽니다.']], true));
  T.push(ivCase('iv-peds-bronchiolitis', '영유아 호흡기감염·수액', 'dyspnea', [[1, 3, 0.85], [26, 38, 0.15]], [0.48, 0.52], '소아과', { sys: [84, 96], dia: [50, 60], hr: [126, 150], rr: [30, 40], bt: [37.6, 38.4], spo2: [90, 94] },
    { vol: [150, 250], hours: [4, 6], factor: [20] }, '……(숨이 가쁘고 쌕쌕거리며 보호자가 안고 있음)', '영유아, 세기관지염, 빈호흡·수유 곤란·탈수 경미.',
    '영유아 세기관지염',
    '수액 주입 중 아이의 호흡수가 50회/분을 넘고 콧날이 벌렁거립니다.', '가장 적절한 대응은?',
    '수유·수액을 멈추고 기도를 확인해 체위를 상체 올림으로 하고 산소·활력징후를 확인해 즉시 보고한다', '영유아 호흡곤란 악화는 즉시 사정·산소·보고가 필요합니다.',
    [['수유를 계속 시킨다', '흡인 위험이 큽니다.'], ['수액을 빠르게 올린다', '폐부종·심부담 위험이 있습니다.'], ['그냥 자게 둔다', '호흡부전으로 진행할 수 있습니다.']], true));
  T.push(ivCase('iv-outpatient-ns', '외래 탈수 예방·수액', 'stable', [[20, 45, 0.45], [46, 70, 0.55]], [0.58, 0.42], '외래', { sys: [108, 126], dia: [66, 80], hr: [78, 96], rr: [16, 20], bt: [36.4, 37.2], spo2: [96, 99] },
    { vol: [500, 750], hours: [3, 4, 6], factor: [15, 20] }, '토는 좀 했는데… 수액 맞고 집에 가도 되나요?', '외래 내원, 경미한 구토 후 탈수 예방을 위한 수액 처방.',
    '경미한 구토·탈수 예방',
    '수액 주입 시작 직후 환자가 “심장이 두근거리고 가슴이 답답해요”라고 말합니다.', '가장 적절한 대응은?',
    '수액 속도를 확인해 너무 빠르지 않게 조절하고 활력징후를 측정해 담당에게 보고한다', '속도 과다·불편감은 확인·조절·보고가 필요합니다.',
    [['더 빠르게 흘려보낸다', '심부담을 높입니다.'], ['불편감을 무시하고 그대로 둔다', '활력징후 확인과 보고가 필요합니다.'], ['수액을 다른 약으로 바꾼다', '처방 없는 변경은 금합니다.']], true));

  /* 7. 수혈요법 — 추가 8개 (총 10) */
  function trCase(id, label, cond, ageW, sexP, ward, vSpec, cfg, complaint, story, dx, emBanner, emOk, emOkFb, emWrongs) {
    return {
      id: id, skill: 7, label: label, cond: cond, ageW: ageW, sexP: sexP, ward: ward, med: true, noAllergyEm: true,
      vitals: vSpec,
      build: function (rng, c) {
        var vol = pick(rng, cfg.vol || [250, 300]); var hours = pick(rng, cfg.hours || [3, 4]); var factor = 20;
        var gtt = Math.round(vol * factor / (hours * 60));
        var exp = '2026.12.' + pad2(ri(rng, 21, 29));
        var fl = fluidObj('혈액제제 백(라벨)', exp);
        return {
          complaint: complaint, story: story,
          rxText: who(c) + '. ' + dx + '. 농축적혈구(PRC) 1unit(' + vol + 'mL) IV — ' + hours + '시간 동안 수혈세트(' + factor + 'gtt/mL)로 주입.',
          rxFields: ['등록번호 ' + c.patient.regNo, '대상자명 ' + c.patient.name, '약명 농축적혈구(PRC)', '용량 1unit(' + vol + 'mL)', '투여경로 정맥(IV)', '시간 10:00 · ' + hours + '시간 이내'],
          fluid: fl, calc: { vol: vol, hours: hours, factor: factor, gtt: gtt },
          emr: { dx: dx, order: 'PRC 1unit ' + vol + 'mL IV ' + hours + '시간 · 20gtt/mL', note: '2인 대조 확인 · 0.9% 생리식염수만 사용 · 시작 15분 관찰' },
          overrides: { num: [setNumPatch('수혈 속도 계산', 'PRC ' + vol + 'mL를 ' + hours + '시간 동안 ' + factor + 'gtt/mL 수혈세트로 주입할 때 분당 방울 수는?', gtt, 1, 'gtt/min', vol + ' × ' + factor + ' ÷ ' + (hours * 60) + ' ≈ ' + (vol * factor / (hours * 60)).toFixed(1) + ' → 분당 ' + gtt + '방울입니다. 수혈 시작 후 15분간은 더 천천히 관찰합니다.')] },
          emergency: makeEm(rng, emBanner, '가장 먼저 해야 할 조치는?', [emOk, emOkFb], emWrongs)
        };
      }
    };
  }
  T.push(trCase('transfusion-pph', '산후 출혈·수혈', 'shock', [[24, 40, 1]], [1, 0], '산부인과', { sys: [86, 100], dia: [48, 60], hr: [108, 130], rr: [20, 26], bt: [36.2, 37.0], spo2: [94, 97] },
    { vol: [250, 300], hours: [2, 3] }, '출산 후 피가 많이 나와서… 어지럽고 힘이 없어요.', '산후 출혈, 창백·빈맥·저혈압, 패드에 다량 출혈.',
    '산후 출혈·중증 빈혈',
    '수혈 시작 10분 후 산모가 “가슴이 답답하고 오한이 나요”라고 하며 체온이 38.5℃로 오릅니다.', '수혈을 즉시 중단하고 0.9% 생리식염수로 유지하며 활력징후 확인 후 의료진·혈액은행에 보고한다', '급성 수혈 반응이 의심되면 즉시 중단·생리식염수 유지·보고가 원칙입니다.',
    [['속도를 줄이고 계속 수혈한다', '급성 반응은 즉시 중단해야 합니다.'], ['해열제를 먹이고 그대로 둔다', '보고와 사정이 먼저입니다.'], ['혈액백을 흔들어 섞어 계속 넣는다', '용혈·오염 위험이 큽니다.']]));
  T.push(trCase('transfusion-gi-bleed', '고령 위장관 출혈·수혈', 'faint', [[60, 86, 1]], [0.42, 0.58], '소화기내과', { sys: [92, 106], dia: [54, 66], hr: [98, 116], rr: [20, 24], bt: [36.4, 37.0], spo2: [94, 97] },
    { vol: [250, 300], hours: [3, 4] }, '검은 변을 보고 어지러워요… 피를 받아야 하나요?', '토혈·흑색변, 어지럼, Hb 6.8 g/dL.',
    '상부 위장관 출혈·빈혈',
    '수혈 직전 대조 중 혈액백 라벨의 등록번호가 환자 팔찌와 다르게 보입니다.', '수혈을 보류하고 담당자 2인에게 재확인을 요청해 이름·등록번호·혈액형·교차시험을 다시 대조할 때까지 시작하지 않는다', '수혈 대조 불일치는 치명적 오류로 반드시 2인 재확인 후 진행합니다.',
    [['비슷해 보이니 그대로 시작한다', '치명적 수혈 오류로 이어질 수 있습니다.'], ['환자 이름만 다시 묻고 진행한다', '2인 대조와 라벨·혈액형 확인이 필요합니다.'], ['다른 혈액백으로 바꿔 바로 시작한다', '재확인 없이 임의 변경하면 안 됩니다.']]));
  T.push(trCase('transfusion-peds-anemia', '소아 빈혈·수혈', 'faint', [[5, 12, 0.85], [27, 40, 0.15]], [0.5, 0.5], '소아과', { sys: [92, 106], dia: [54, 66], hr: [108, 130], rr: [22, 28], bt: [36.5, 37.2], spo2: [95, 98] },
    { vol: [100, 150], hours: [2, 3] }, '아이가 자꾸 처지고 숨이 차서… 피를 받아야 한다고요?', '학령기 소아, 중증 빈혈(Hb 6.5), 창백·활동 시 호흡곤란.',
    '소아 중증 빈혈',
    '수혈 시작 15분 후 아이가 오한을 호소하며 체온이 38.6℃로 올라갑니다.', '수혈을 즉시 중단하고 0.9% 생리식염수로 유지하며 활력징후 확인 후 의료진·혈액은행에 보고한다', '급성 수혈 반응 의심 시 즉시 중단·생리식염수 유지·보고가 원칙입니다.',
    [['속도를 줄이고 계속한다', '급성 반응에서는 즉시 중단해야 합니다.'], ['아이를 따뜻하게 덮고 그대로 둔다', '중단·보고가 먼저입니다.'], ['다음 혈액백으로 바로 바꿔 단다', '보고·확인 없이 변경하면 안 됩니다.']]));
  T.push(trCase('transfusion-chemo', '항암 치료 후 빈혈·수혈', 'faint', [[45, 78, 1]], [0.52, 0.48], '혈액종양내과', { sys: [100, 116], dia: [60, 72], hr: [92, 108], rr: [18, 22], bt: [36.5, 37.3], spo2: [95, 98] },
    { vol: [250, 300], hours: [3, 4] }, '항암하고 나서 너무 피곤하고 어지러워요…', '항암 치료 후 골수억제, 중증 빈혈, 피로·어지럼.',
    '항암 후 빈혈',
    '수혈 시작 후 환자가 “허리가 아프고 속이 이상해요”라고 말합니다.', '수혈을 즉시 중단하고 0.9% 생리식염수로 유지하며 활력징후 확인 후 의료진·혈액은행에 보고한다', '수혈 중 요통·불편감은 용혈성 수혈 반응을 시사할 수 있어 즉시 중단·보고합니다.',
    [['요통은 지나갈 것이라며 계속 수혈한다', '용혈성 반응은 치명적일 수 있습니다.'], ['진통제를 주고 속도만 줄인다', '즉시 중단이 먼저입니다.'], ['혈액백을 흔들어 섞는다', '용혈·오염 위험이 큽니다.']]));
  T.push(trCase('transfusion-preop-anemia', '수술 전 빈혈 교정·수혈', 'stable', [[38, 62, 0.45], [63, 84, 0.55]], [0.5, 0.5], '외과', { sys: [104, 122], dia: [62, 76], hr: [86, 100], rr: [18, 22], bt: [36.5, 37.2], spo2: [95, 98] },
    { vol: [250, 300], hours: [3, 4] }, '수술 전에 피가 부족하다고 해서 수혈을 받는다고요?', '수술 예정, 빈혈(Hb 7.4), 활동 시 어지럼.',
    '수술 전 빈혈',
    '수혈 시작 전 환자가 “오늘 수술 전인데 수혈을 하면 수술이 미뤄지나요?”라고 불안해합니다.', '수혈을 시작하되 대상자·혈액·처방을 2인 대조 확인하고 불안에 대해 담당 의료진과 일정 확인을 안내한다', '대조 확인과 의료진 안내가 함께 필요합니다.',
    [['환자 불안을 무시하고 대조 없이 시작한다', '대조 확인은 필수입니다.'], ['“수술은 취소됩니다”라고 단정한다', '의료진 판단이 필요합니다.'], ['수혈을 마음대로 생략한다', '처방·의료진 판단이 먼저입니다.']]));
  T.push(trCase('transfusion-ckd', '만성 신부전·빈혈·수혈', 'stable', [[50, 86, 1]], [0.48, 0.52], '신장내과', { sys: [142, 162], dia: [78, 92], hr: [78, 96], rr: [18, 22], bt: [36.4, 37.1], spo2: [95, 98] },
    { vol: [250, 300], hours: [3, 4] }, '만성콩팥병으로 빈혈이 심하다고 해서요…', '만성 신부전, 빈혈(Hb 7.0), 피로·숨참.',
    '만성 신부전·빈혈',
    '수혈 15분 후 환자가 얼굴과 팔에 두드러기가 나고 가려워합니다.', '수혈을 즉시 중단하고 0.9% 생리식염수로 유지하며 활력징후 확인 후 의료진·혈액은행에 보고한다', '알레르기성 수혈 반응 의심 시 즉시 중단·보고가 필요합니다.',
    [['두드러기는 지나갈 것이라며 계속한다', '아나필락시스로 진행할 수 있습니다.'], ['항히스타민제를 임의로 먹이고 수혈을 계속한다', '처방 없는 투여와 계속 수혈은 금합니다.'], ['속도만 늦추고 그대로 둔다', '중단·보고가 먼저입니다.']]));
  T.push(trCase('transfusion-allergy-history', '수혈 알레르기 병력·수혈', 'stable', [[18, 45, 0.5], [46, 68, 0.5]], [0.55, 0.45], '혈액내과', { sys: [110, 128], dia: [66, 80], hr: [82, 98], rr: [16, 20], bt: [36.4, 37.1], spo2: [96, 99] },
    { vol: [250, 300], hours: [3, 4] }, '예전에 수혈받고 두드러기가 났었어요.', '빈혈(Hb 7.8), 과거 수혈 후 알레르기 반응 병력.',
    '빈혈, 수혈 알레르기 병력',
    '수혈 시작 전 차트 확인 중 “과거 수혈 후 두드러기·호흡곤란” 기록이 보입니다.', '수혈 전 의료진에게 알레르기 반응 병력을 보고하고 해열·항히스타민 전처치 등 지시를 확인한다', '과거 수혈 반응 병력은 사전 보고와 전처치 지시가 필요합니다.',
    [['병력은 무시하고 그대로 수혈한다', '재발·아나필락시스 위험이 있습니다.'], ['혈액백을 포도당액과 섞어 희석한다', '수혈은 0.9% 생리식염수만 사용합니다.'], ['환자에게 비밀로 하고 시작한다', '보고와 확인이 필요합니다.']]));
  T.push(trCase('transfusion-er-rapid', '응급실 대량수혈·급성 반응', 'shock', [[28, 56, 0.55], [57, 78, 0.45]], [0.42, 0.58], '응급실', { sys: [84, 98], dia: [48, 60], hr: [110, 132], rr: [22, 28], bt: [36.2, 37.0], spo2: [93, 96] },
    { vol: [250, 300], hours: [2, 3] }, '사고로 피를 많이 잃었어요…', '외상 후 출혈성 쇼크, Hb 6.2, 빠른 수혈 필요.',
    '외상성 출혈·쇼크',
    '급하게 수혈을 연결한 뒤 환자가 추위를 호소하며 몸을 부르르 떱니다.', '수혈을 중단하기 전에 수액로·활력징후를 확인하고 담당 의료진에게 보고해 필요한 조치를 확인하되, 오한·발열이 심하면 수혈 반응 여부를 함께 사정한다', '쇼크·대량출혈 상황에서 오한·발열은 수혈 반응 여부를 사정·보고해야 합니다.',
    [['오한은 날씨 탓이라며 그냥 진행한다', '수혈 반응을 놓칠 수 있습니다.'], ['수혈을 무조건 중단하고 아무것도 넣지 않는다', '쇼크 상태에서는 의료진과 상의해 생리식염수 유지 등 대체 처치가 필요합니다.'], ['해열제를 임의로 투여한다', '처방 없는 투약은 금합니다.']]));

  /* 8. 간헐적 위관영양 — 추가 8개 (총 10) */
  function ngCase(id, label, cond, ageW, sexP, ward, vSpec, complaint, story, dx, emBanner, emOk, emWrongs) {
    return {
      id: id, skill: 8, label: label, cond: cond, ageW: ageW, sexP: sexP, ward: ward, med: true,
      vitals: vSpec,
      build: function (rng, c) {
        var vol = pick(rng, [200, 250, 300]); var mins = pick(rng, [30, 45, 60]); var rate = Math.round(vol / (mins / 60));
        return {
          complaint: complaint, story: story,
          rxText: who(c) + '. ' + dx + '. 위관영양액 ' + vol + 'mL를 ' + mins + '분 동안 간헐적으로 주입.',
          rxFields: ['등록번호 ' + c.patient.regNo, '대상자명 ' + c.patient.name, '약명 위관영양액', '용량 ' + vol + 'mL', '투여경로 위관(NG)', '시간 12:00 · ' + mins + '분'],
          calc: { vol: vol, mins: mins, rate: rate },
          emr: { dx: dx, order: '위관영양액 ' + vol + 'mL / ' + mins + '분 NG', note: '주입 전 위관 위치·잔류량 확인' },
          overrides: { num: [setNumPatch('주입 속도', vol + 'mL를 ' + mins + '분 동안 주입할 때 시간당 주입 속도는?', rate, 5, 'mL/시간', vol + 'mL ÷ ' + (mins / 60).toFixed(1) + '시간 = ' + rate + 'mL/시간입니다. 천천히 주입해야 흡인·설사를 줄입니다.')] },
          emergency: makeEm(rng, emBanner, '이 상황에서 가장 적절한 간호는?', [emOk[0], emOk[1]], emWrongs)
        };
      }
    };
  }
  T.push(ngCase('ng-peds', '소아·보호자·위관영양', 'stable', [[4, 12, 0.85], [27, 40, 0.15]], [0.5, 0.5], '소아과', { sys: [94, 108], dia: [56, 68], hr: [84, 102], rr: [18, 24], bt: [36.6, 37.3], spo2: [96, 99] },
    '밥 먹으면 자꾸 사레가 들어서… 코로 먹인다고요?', '학령기 소아, 연하곤란, 보호자 동반, 위관영양 예정.',
    '소아 연하곤란',
    '영양액 주입 전 아이가 울며 “싫어요”라고 하고 보호자가 “빨리 넣어 주세요”라고 다그칩니다.', '보호자에게 절차를 설명하고 아이를 안정시킨 뒤 천천히 주입하며 사레·구토 양상을 관찰한다',
    [['울어도 억지로 빠르게 주입한다', '흡인·구토 위험이 큽니다.'], ['보호자 말대로 속도를 최대로 올린다', '사레·흡인 위험이 있습니다.'], ['아이를 눕힌 채 주입한다', '흡인 위험이 커 상체를 올려야 합니다.']]));
  T.push(ngCase('ng-elderly-stroke', '고령 뇌졸중·연하곤란', 'neuro', [[70, 90, 1]], [0.55, 0.45], '신경과', { sys: [132, 154], dia: [76, 90], hr: [68, 88], rr: [16, 20], bt: [36.4, 37.1], spo2: [94, 98] },
    '물도 잘 못 넘기고 기침이 나요…', '고령, 뇌졸중 후 연하곤란, 위관영양 유지 중.',
    '뇌졸중·연하곤란',
    '영양액을 주입하던 중 환자가 사레들려 얼굴이 붉어지고 기침합니다.', '즉시 주입을 멈추고 기도를 확인해 흡인 대비·SpO2 측정 후 담당에게 보고한다',
    [['물을 더 넣어 달랜다', '흡인 위험이 커 금합니다.'], ['속도를 빠르게 해 끝낸다', '흡인 악화 위험이 있습니다.'], ['그대로 두고 5분 뒤 관찰한다', '즉시 중단·기도 사정이 필요합니다.']]));
  T.push(ngCase('ng-head-injury', '두부손상·의식저하·위관영양', 'neuro', [[20, 45, 0.55], [46, 70, 0.45]], [0.4, 0.6], '신경외과', { sys: [138, 160], dia: [78, 92], hr: [58, 78], rr: [14, 20], bt: [36.5, 37.2], spo2: [94, 97] },
    '……(의식이 처져 있고 반응이 느림)', '두부손상, 의식 저하, 위관영양 처방.',
    '두부손상·의식저하',
    '주입 전 잔류량 확인에서 위 내용물 180mL가 나옵니다.', '주입을 보류하고 잔류량·복부 상태를 기록해 담당에게 보고한 뒤 재평가를 받는다',
    [['잔류량은 상관없다며 예정량을 그대로 주입한다', '흡인·구토 위험이 큽니다.'], ['잔류액을 버리고 두 배로 주입한다', '처방 없는 증량·보류 판단은 위험합니다.'], ['주사기로 강하게 밀어 넣는다', '흡인·위 손상 위험이 큽니다.']]));
  T.push(ngCase('ng-postop', '수술 후 위관영양', 'postop', [[35, 58, 0.45], [59, 80, 0.55]], [0.5, 0.5], '외과', { sys: [120, 140], dia: [72, 86], hr: [82, 100], rr: [18, 22], bt: [36.7, 37.5], spo2: [95, 98] },
    '수술하고 나서 코로 영양액을 넣는다고요…', '위절제 후 수술 2일째, 위관유지, 배액관 공존.',
    '위 수술 후 상태',
    '주입 중 환자가 “배가 빵빵하고 아파요”라고 호소합니다.', '주입을 중단하고 복부 팽만·통증을 사정하며 위관 위치·잔류량을 확인해 담당에게 보고한다',
    [['참으라고 하고 계속 주입한다', '흡인·천공 위험이 있습니다.'], ['속도만 올려 빨리 끝낸다', '복부 불편을 악화시킵니다.'], ['진통제를 임의로 먹인다', '처방 없는 투약은 금합니다.']]));
  T.push(ngCase('ng-cancer-cachexia', '항암 환자·영양불량·위관영양', 'stable', [[48, 78, 1]], [0.5, 0.5], '종양내과', { sys: [104, 122], dia: [62, 74], hr: [82, 98], rr: [18, 22], bt: [36.5, 37.3], spo2: [95, 98] },
    '식욕이 없고 쇠약해져서… 영양액을 넣어야 한다고 들었어요.', '말기 암환자, 악액질, 경구 섭취 불량.',
    '영양불량(항암 치료 중)',
    '환자가 “뭐라도 먹고 싶은데… 이렇게라도 넣어야 하나요?”라며 눈물을 보입니다.', '영양 지원의 목적을 설명하고 환자의 불편감·수용 여부를 확인한 뒤 담당 의료진과 상의한다',
    [['설명 없이 바로 주입한다', '설명과 동의·사정이 필요합니다.'], ['환자가 싫다면 강제로 주입한다', '환자 자율성·동의를 침해합니다.'], ['식이를 완전히 중단하도록 한다', '의료진 판단이 필요합니다.']]));
  T.push(ngCase('ng-parkinson', '파킨슨병·연하곤란·위관영양', 'neuro', [[64, 86, 1]], [0.42, 0.58], '신경과', { sys: [122, 142], dia: [70, 84], hr: [64, 82], rr: [16, 20], bt: [36.3, 37.0], spo2: [95, 98] },
    '손이 떨리고 밥을 삼키다 자꾸 기침해서…', '파킨슨병, 연하곤란, 위관영양 유지 중.',
    '파킨슨병·연하곤란',
    '위관영양을 시작하려는데 환자가 고개를 뒤로 젖힌 채 누워 있습니다.', '상체를 30~45° 이상 올리고 머리를 약간 앞으로 굽힌 자세로 조정한 뒤 주입한다',
    [['목을 뒤로 젖긴 채 눕혀서 주입한다', '기도 흡인 위험이 큽니다.'], ['앉히지 않고 옆으로 눕힌 채 빠르게 주입한다', '흡인 위험이 있습니다.'], ['자세는 상관없다며 바로 주입한다', '흡인 예방 자세가 필요합니다.']]));
  T.push(ngCase('ng-refuse-family', '보호자 갈등·위관영양 거부', 'stable', [[55, 85, 1]], [0.55, 0.45], '내과', { sys: [126, 144], dia: [72, 86], hr: [74, 92], rr: [16, 20], bt: [36.4, 37.1], spo2: [95, 98] },
    '코에 관이 있는 게 너무 싫어요… 빼 주세요.', '위관영양 중, 환자가 관 제거를 요구하며 보호자는 유지를 원함.',
    '연하곤란, 위관영양 중',
    '환자가 “빼 달라니까요!”라며 관을 잡아당기려 합니다.', '손을 부드럽게 막고 이유를 설명해 안정시킨 뒤 담당 의료진·보호자와 상의해 관 유지 필요성을 확인한다',
    [['관을 그대로 두고 환자를 두고 나온다', '자가 제거·손상 위험이 큽니다.'], ['환자 요구대로 즉시 관을 빼버린다', '의료진 판단 없이 제거할 수 없습니다.'], ['손을 세게 묶어 고정한다', '신체 억제는 최소·처방·의료진 판단이 필요합니다.']]));
  T.push(ngCase('ng-feed-rights', '재활 환자·훈련 후 위관영양', 'stable', [[22, 58, 0.45], [59, 80, 0.55]], [0.48, 0.52], '재활의학과', { sys: [114, 132], dia: [68, 82], hr: [72, 90], rr: [16, 20], bt: [36.5, 37.2], spo2: [95, 98] },
    '오늘 재활 운동하고 배가 고파요… 영양액 시간인가요?', '재활 치료 후 위관영양 예정, 연하 훈련 병행 중.',
    '연하곤란(재활 중)',
    '주입 후 30분도 안 되어 환자가 “밥이 목에 걸린 느낌이에요”라고 합니다.', '주입을 멈추고 상체를 올린 자세를 유지하며 기침·호흡·SpO2를 사정하고 담당에게 보고한다',
    [['물을 한 컵 마시게 한다', '흡인 위험이 큽니다.'], ['바로 눕혀 쉬게 한다', '흡인 위험을 높입니다.'], ['시간이 지나면 괜찮다며 자리를 뜬다', '사정·보고가 필요합니다.']]));

  /* 9. 단순도뇨 — 추가 8개 (총 10) */
  T.push({
    id: 'straight-postpartum', skill: 9, label: '산후 요정체·단순도뇨', cond: 'abdomen', ward: '산부인과',
    ageW: [[24, 40, 1]], sex: 'F',
    vitals: { sys: [116, 134], dia: [70, 82], hr: [82, 98], rr: [18, 22], bt: [37.0, 37.7], spo2: [96, 99] },
    build: function (rng, c) {
      return {
        complaint: '출산하고 나서 소변이 시원하게 안 나와요… 아랫배가 빵빵해요.', story: '분만 후 6시간 소변 배뇨 없음, 아랫배 팽만·불편감.',
        rxText: who(c) + '. 분만 후 요정체·방광팽만. 단순도뇨로 소변 배출 후 양·성상 측정.',
        emr: { dx: '산후 요정체', order: 'Straight catheterization · 소변량·색·성상 측정', note: '분만 후 자발 배뇨 없음 · 회음부 통증으로 배뇨 어려움' },
        emergency: makeEm(rng,
          '도뇨 후 700mL가 배출된 직후 산모가 “어지럽고 힘이 빠져요”라고 말합니다.',
          '가장 먼저 해야 할 간호는?',
          ['배출을 천천히 조절하고 즉시 눕혀 활력징후를 확인한 뒤 담당에게 보고한다', '방광 감압 후 어지럼·미주신경 반응이 올 수 있어 눕히고 관찰해야 합니다.'],
          [['남은 소변을 더 빨리 뽑아낸다', '점진적 감압과 활력 확인이 우선입니다.'], ['일어서서 화장실에 가 보게 한다', '실신·낙상 위험이 큽니다.'], ['기록 없이 바로 돌려보낸다', '배출량 기록과 관찰이 필요합니다.']])
      };
    }
  });
  T.push({
    id: 'straight-uti-female', skill: 9, label: '요로감염·잔뇨감·단순도뇨', cond: 'abdomen', ward: '비뇨기과',
    ageW: [[18, 44, 0.62], [45, 64, 0.25], [65, 82, 0.13]], sexP: [0.9, 0.1],
    vitals: { sys: [118, 136], dia: [72, 84], hr: [82, 98], rr: [18, 22], bt: [37.4, 38.2], spo2: [96, 99] },
    build: function (rng, c) {
      return {
        complaint: '소변 볼 때 따갑고 보고 나도 시원하지 않아요…', story: '요로감염, 빈뇨·잔뇨감·배뇨통, 하복부 불편.',
        rxText: who(c) + '. 요로감염·잔뇨감. 단순도뇨로 잔뇨를 배출하고 소변 검사 병행.',
        emr: { dx: '급성 방광염', order: 'Straight catheterization · 잔뇨량 측정·소변 배양', note: '빈뇨 · 배뇨통 · 잔뇨감 · 회음부 위생 교육' },
        emergency: makeEm(rng,
          '도뇨 후 120mL의 잔뇨가 나왔고 대상자가 “아직도 볼 것 같아요”라고 말합니다.',
          '이때 올바른 간호는?',
          ['잔뇨량을 기록하고 도뇨관을 서서히 제거한 뒤 수분 섭취·재발 여부를 관찰하고 담당에게 보고한다', '잔뇨 측정 후에는 기록·수분 권장·경과 관찰이 필요합니다.'],
          [['도뇨관을 꽂은 채로 두고 나간다', '단순도뇨는 배출 후 제거합니다.'], ['소변을 억지로 더 짜낸다', '점막 손상·감염 위험이 있습니다.'], ['물을 전혀 마시지 못하게 한다', '수분 섭취가 요로감염 예방에 도움이 됩니다.']])
      };
    }
  });
  T.push({
    id: 'straight-prostate', skill: 9, label: '고령 전립선비대·요정체·단순도뇨', cond: 'abdomen', ward: '비뇨기과',
    ageW: [[65, 90, 1]], sex: 'M',
    vitals: { sys: [142, 162], dia: [82, 94], hr: [78, 96], rr: [18, 22], bt: [36.6, 37.3], spo2: [95, 98] },
    build: function (rng, c) {
      return {
        complaint: '소변이 잘 안 나오고 아랫배가 딴딴해요… 밤새 화장실만 갔어요.', story: '고령 남성, 전립선비대, 요정체·하복부 팽만.',
        rxText: who(c) + '. 전립선비대·요정체. 단순도뇨로 소변을 배출하고 양을 측정하세요.',
        emr: { dx: '전립선비대증, 급성 요정체', order: 'Straight catheterization · 소변 배출량 측정', note: '남성 요도 · 전립선비대 · 도뇨 저항 시 의료진 보고' },
        emergency: makeEm(rng,
          '도뇨관을 삽입하는 중 저항이 느껴지고 대상자가 심한 통증을 호소합니다.',
          '가장 적절한 조치는?',
          ['삽입을 즉시 멈추고 통증·저항 원인을 확인한 뒤 무리하지 말고 담당 의료진에게 보고한다', '남성 요도·전립선비대에서 저항 시 강행하면 요도 손상이 생기므로 중단·보고해야 합니다.'],
          [['더 세게 밀어 넣어 통과시킨다', '요도 손상·출혈 위험이 큽니다.'], ['윤활제를 더 발라 한 번에 깊게 넣는다', '손상 위험이 있어 의료진 판단이 필요합니다.'], ['통증을 참으라고만 하고 계속한다', '중단·사정·보고가 우선입니다.']])
      };
    }
  });
  T.push({
    id: 'straight-peds-urine', skill: 9, label: '소아 소변 채취·단순도뇨', cond: 'fever', ward: '소아과',
    ageW: [[1, 8, 0.9], [27, 38, 0.1]], sexP: [0.62, 0.38],
    vitals: { sys: [88, 102], dia: [52, 64], hr: [104, 130], rr: [22, 30], bt: [38.0, 38.8], spo2: [96, 99] },
    build: function (rng, c) {
      return {
        complaint: '……(열이 나고 보채며 소변 기저귀가 젖지 않음)', story: '영유아 발열, 소변 검사·배양을 위한 단순도뇨 예정, 보호자 동반.',
        rxText: who(c) + '. 영유아 발열·요로감염 의심. 단순도뇨로 소변을 채취해 검사·배양 의뢰.',
        emr: { dx: '영유아 발열, 요로감염 의심', order: 'Straight catheterization · 소변 검사·배양', note: '보호자 동반 · 무균 채취 · 항생제 투여 전 채취' },
        emergency: makeEm(rng,
          '보호자가 “아이가 너무 울어서 못 하겠어요”라며 중단을 요청합니다.',
          '가장 적절한 대응은?',
          ['보호자에게 무균 소변 채취의 필요성을 설명하고 아이를 안정시킨 뒤 협조를 구하며, 어려우면 담당 의료진과 다른 방법을 상의한다', '보호자 설명·협조와 안정이 우선이며 필요 시 대안을 상의합니다.'],
          [['보호자를 밀어내고 아이를 억지로 눌러 시행한다', '상처·신뢰 훼손이 큽니다.'], ['소변 채취를 포기하고 항생제부터 투여한다', '배양 결과에 영향을 줄 수 있어 의료진 판단이 필요합니다.'], ['기저귀에서 짠 소변을 검사로 보낸다', '오염 위험으로 배양에 부적절합니다.']])
      };
    }
  });
  T.push({
    id: 'straight-elderly-female', skill: 9, label: '고령 여성·요정체·단순도뇨', cond: 'abdomen', ward: '노인병동',
    ageW: [[70, 92, 1]], sexP: [0.88, 0.12],
    vitals: { sys: [148, 166], dia: [80, 92], hr: [80, 98], rr: [18, 22], bt: [36.4, 37.2], spo2: [94, 97] },
    build: function (rng, c) {
      return {
        complaint: '소변이 안 나와서 배가 아파요… 가만히 있을 수가 없어요.', story: '고령 여성, 요정체·하복부 팽만, 치매 경도로 표현 제한.',
        rxText: who(c) + '. 고령 요정체. 단순도뇨로 소변을 배출하고 양·색을 측정하세요.',
        emr: { dx: '요정체, 고령', order: 'Straight catheterization · 소변량 측정', note: '치매 경도 · 회음부 위생 · 감염 예방' },
        emergency: makeEm(rng,
          '도뇨 후 800mL가 배출되었습니다. 대상자의 혈압이 92/54로 떨어지고 어지럼을 호소합니다.',
          '가장 먼저 해야 할 간호는?',
          ['즉시 눕혀 활력징후를 반복 측정하고 배출 속도를 조절하며 담당에게 보고한다', '다량 방광 감압 후 저혈압·미주신경 반응이 올 수 있어 눕히고 관찰·보고합니다.'],
          [['바로 앉혀서 걷게 한다', '실신·낙상 위험이 큽니다.'], ['물을 억지로 마시게 한다', '의식 저하 시 흡인 위험이 있습니다.'], ['나머지 소변을 한 번에 다 빼낸다', '점진적 감압이 필요합니다.']])
      };
    }
  });
  T.push({
    id: 'straight-neurogenic-dm', skill: 9, label: '당뇨 신경인성 방광·단순도뇨', cond: 'abdomen', ward: '내분비내과',
    ageW: [[55, 78, 1]], sexP: [0.55, 0.45],
    vitals: { sys: [130, 150], dia: [74, 86], hr: [78, 96], rr: [18, 22], bt: [36.5, 37.3], spo2: [95, 98] },
    build: function (rng, c) {
      return {
        complaint: '소변을 봐도 시원하지 않고 자꾸 잔뇨가 남는 느낌이에요.', story: '당뇨병성 신경병증, 신경인성 방광, 잔뇨감·복부 불편.',
        rxText: who(c) + '. 당뇨 신경인성 방광·잔뇨. 단순도뇨로 잔뇨를 배출하고 양을 측정하세요.',
        emr: { dx: '당뇨병성 신경인성 방광', order: 'Straight catheterization · 잔뇨량 측정', note: '혈당 조절 불량 · 잔뇨감 · 요로감염 위험' },
        emergency: makeEm(rng,
          '대상자가 “어제부터 소변이 뿌옇고 냄새가 심해요”라고 말합니다.',
          '가장 적절한 간호는?',
          ['소변의 색·혼탁·냄새를 확인하고 잔뇨를 채취해 검사·배양을 의뢰하며 감염 징후를 담당에게 보고한다', '혼탁뇨·악취는 요로감염을 시사해 검사·보고가 필요합니다.'],
          [['냄새는 상관없다며 기록하지 않는다', '감염 징후 사정·보고가 필요합니다.'], ['항생제를 임의로 먹게 한다', '처방 없는 투약은 금합니다.'], ['소변 검사 없이 그냥 진행한다', '검사·배양 의뢰가 필요합니다.']])
      };
    }
  });
  T.push({
    id: 'straight-preop-residual', skill: 9, label: '수술 전 잔뇨 측정·단순도뇨', cond: 'stable', ward: '외과',
    ageW: [[38, 60, 0.5], [61, 82, 0.5]], sexP: [0.55, 0.45],
    vitals: { sys: [122, 140], dia: [74, 86], hr: [76, 94], rr: [18, 22], bt: [36.5, 37.2], spo2: [96, 99] },
    build: function (rng, c) {
      return {
        complaint: '수술 전에 소변이 남았는지 재야 한다고 해서요.', story: '수술 전 평가, 배뇨 후 잔뇨 측정을 위한 단순도뇨 예정.',
        rxText: who(c) + '. 수술 전 평가. 배뇨 후 잔뇨 측정을 위해 단순도뇨를 시행하세요.',
        emr: { dx: '수술 전 평가', order: 'Straight catheterization · 잔뇨량 측정', note: '배뇨 후 잔뇨 측정 · 무균술 · 결과 기록' },
        emergency: makeEm(rng,
          '도뇨 전 환자가 “소변이 마려운데 참아야 하나요?”라고 묻습니다.',
          '가장 적절한 대응은?',
          ['잔뇨 측정 목적을 설명하고 배뇨 후 바로 단순도뇨로 잔뇨를 측정하도록 안내한다', '배뇨 후 잔뇨 측정이므로 안내 후 시행합니다.'],
          [['참은 채로 바로 도뇨한다', '잔뇨 측정 목적과 맞지 않습니다.'], ['소변을 본 뒤 2시간 기다렸다가 측정한다', '배뇨 직후 측정이 기준입니다.'], ['측정하지 않고 정상으로 기록한다', '직접 측정이 필요합니다.']])
      };
    }
  });
  T.push({
    id: 'straight-psych-med', skill: 9, label: '정신과 약물·요정체·단순도뇨', cond: 'abdomen', ward: '정신건강의학과',
    ageW: [[22, 50, 0.65], [51, 68, 0.35]], sexP: [0.4, 0.6],
    vitals: { sys: [118, 136], dia: [70, 84], hr: [84, 102], rr: [18, 22], bt: [36.6, 37.3], spo2: [96, 99] },
    build: function (rng, c) {
      return {
        complaint: '약을 바꾸고 나서 소변이 잘 안 나와요…', story: '항정신병약·항콜린성 약물 복용 중, 요정체·하복부 불편.',
        rxText: who(c) + '. 약물 유발 요정체 의심. 단순도뇨로 소변을 배출하고 양을 측정하세요.',
        emr: { dx: '약물 유발 요정체', order: 'Straight catheterization · 소변량 측정', note: '항콜린성 약물 복용 · 배뇨곤란 · 담당 보고' },
        emergency: makeEm(rng,
          '환자가 “소변이 안 나오는데 약 때문인가요? 약을 안 먹으면 안 되나요?”라고 묻습니다.',
          '가장 적절한 대응은?',
          ['약물과 증상의 관련 가능성을 담당 의료진에게 보고하고 임의로 약을 중단하지 않도록 설명한다', '약물 변경·중단은 의료진 판단이며 임의 중단은 금합니다.'],
          [['“약을 끊으세요”라고 말한다', '임의 중단은 금합니다.'], ['약을 두 배로 먹게 한다', '처방 위반입니다.'], ['소변이 나올 때까지 마음대로 기다리게 한다', '요정체는 방광 손상·감염 위험이 있어 보고가 필요합니다.']])
      };
    }
  });

  /* 10. 유치도뇨 — 추가 8개 (총 10) */
  T.push({
    id: 'indwelling-postpartum', skill: 10, label: '산후 요정체·유치도뇨', cond: 'abdomen', ward: '산부인과',
    ageW: [[24, 40, 1]], sex: 'F',
    vitals: { sys: [114, 132], dia: [68, 82], hr: [82, 98], rr: [18, 22], bt: [37.0, 37.7], spo2: [96, 99] },
    build: function (rng, c) {
      return {
        complaint: '출산 후 소변이 전혀 안 나와서 배가 터질 것 같아요…', story: '분만 후 자발 배뇨 없음, 방광팽만·하복부 통증.',
        rxText: who(c) + '. 산후 요정체·방광팽만. 유치도뇨관(14~16Fr, 2-way) 삽입·고정 후 소변량 측정.',
        emr: { dx: '산후 요정체', order: 'Indwelling catheter 14~16Fr 2-way', note: '회음부 열상·부종 · 무균술 · 풍선에는 멸균증류수' },
        emergency: makeEm(rng,
          '도뇨 후 소변이 나오기 시작했습니다. 풍선을 부풀리기 전 올바른 순서는?',
          '가장 적절한 간호는?',
          ['도뇨관을 1~2cm 더 넣어 방광 안에 있음을 확인한 뒤 멸균증류수로 풍선을 부풀린다', '소변 확인 후 조금 더 삽입해야 풍선이 방광 안에 위치합니다.'],
          [['소변이 나오자마자 풍선을 부풀린다', '요도 안에서 부풀면 심한 통증·손상이 생깁니다.'], ['생리식염수로 풍선을 부풀린다', '풍선은 멸균증류수를 사용합니다.'], ['풍선은 부풀리지 않고 고정만 한다', '카테터가 빠지므로 풍선 고정이 필요합니다.']])
      };
    }
  });
  T.push({
    id: 'indwelling-prostate', skill: 10, label: '전립선비대·유치도뇨', cond: 'abdomen', ward: '비뇨기과',
    ageW: [[68, 90, 1]], sex: 'M',
    vitals: { sys: [136, 156], dia: [78, 90], hr: [76, 94], rr: [18, 22], bt: [36.7, 37.4], spo2: [94, 97] },
    build: function (rng, c) {
      return {
        complaint: '소변이 안 나와서 아랫배가 아파요… 도뇨관을 꽂아야 한다고요?', story: '고령 남성, 전립선비대, 급성 요정체·방광팽만.',
        rxText: who(c) + '. 전립선비대·급성 요정체. 유치도뇨관(16~18Fr, 2-way) 삽입·고정 후 소변량 측정.',
        emr: { dx: '전립선비대증, 급성 요정체', order: 'Indwelling catheter 16~18Fr 2-way', note: '남성 요도 · 저항 시 중단·보고 · 풍선 멸균증류수' },
        emergency: makeEm(rng,
          '도뇨관 삽입 중 저항이 느껴지고 환자가 아파합니다.',
          '가장 적절한 조치는?',
          ['삽입을 멈추고 무리하지 않은 뒤 담당 의료진에게 보고해 도뇨관 크기·방법을 상의한다', '저항 시 강행하면 요도 손상이 생기므로 중단·보고가 필요합니다.'],
          [['힘껏 밀어 넣어 통과시킨다', '요도 손상·출혈 위험이 큽니다.'], ['도뇨관을 빼고 다른 크기로 반복 시도한다', '의료진 판단 없이 반복 삽입하면 손상이 커집니다.'], ['통증을 참으라고 하고 계속한다', '중단·사정·보고가 우선입니다.']])
      };
    }
  });
  T.push({
    id: 'indwelling-icu-elderly', skill: 10, label: '중환자실 고령·유치도뇨', cond: 'postop', ward: '중환자실',
    ageW: [[70, 92, 1]], sexP: [0.55, 0.45],
    vitals: { sys: [108, 128], dia: [60, 74], hr: [88, 108], rr: [18, 24], bt: [37.0, 37.8], spo2: [92, 96] },
    build: function (rng, c) {
      return {
        complaint: '……(진정 중이며 의식 저하)', story: '중환자실, 진정 중, 소변량 모니터링을 위한 유치도뇨 예정.',
        rxText: who(c) + '. 중환자실 진정 중. 소변량 시간당 측정을 위한 유치도뇨관 삽입·고정.',
        emr: { dx: '패혈증·급성신손상', order: 'Indwelling catheter · 시간당 소변량 측정', note: '시간당 소변량 0.5mL/kg/h 미만 시 보고 · 무균술' },
        emergency: makeEm(rng,
          '도뇨 후 소변이 거의 나오지 않고(10mL) 활력징후가 불안정합니다.',
          '가장 적절한 조치는?',
          ['도뇨관 위치·꺾임을 확인하고 소변량을 기록해 즉시 담당 의료진에게 보고한다', '시간당 소변량 급감은 신손상·쇼크 신호로 즉시 확인·보고가 필요합니다.'],
          [['도뇨관을 흔들어 소변을 더 나오게 한다', '손상·감염 위험이 있습니다.'], ['다음 시간에 다시 확인한다', '즉시 보고가 필요한 응급 소견입니다.'], ['수액을 마음대로 증량한다', '처방 없는 조정은 금합니다.']])
      };
    }
  });
  T.push({
    id: 'indwelling-peds', skill: 10, label: '소아 요정체·유치도뇨', cond: 'abdomen', ward: '소아과',
    ageW: [[4, 12, 0.88], [27, 40, 0.12]], sexP: [0.55, 0.45],
    vitals: { sys: [92, 108], dia: [54, 66], hr: [92, 116], rr: [20, 26], bt: [37.2, 38.2], spo2: [96, 99] },
    build: function (rng, c) {
      return {
        complaint: '쉬가 안 나와요… 배가 아파요.', story: '학령기 소아, 수술 후 요정체, 보호자 동반.',
        rxText: who(c) + '. 소아 수술 후 요정체. 유치도뇨관(소아용 8~10Fr) 삽입·고정 후 소변량 측정.',
        emr: { dx: '소아 수술 후 요정체', order: 'Indwelling catheter 8~10Fr', note: '보호자 동반 · 소아용 카테터 · 풍선 멸균증류수' },
        emergency: makeEm(rng,
          '보호자가 “아이에게 도뇨관을 꽂는 게 꼭 필요한가요?”라고 묻습니다.',
          '가장 적절한 대응은?',
          ['요정체가 지속되면 방광 손상·감염 위험이 있어 필요성을 설명하고 담당 의료진과 상담을 안내한다', '시술 목적·필요성을 설명하고 의료진 상담을 안내합니다.'],
          [['“필요 없으면 안 해도 돼요”라고 말한다', '요정체는 방광 손상 위험이 있습니다.'], ['설명 없이 아이를 누르고 시행한다', '설명과 보호자 협조가 필요합니다.'], ['보호자를 병실 밖으로 내보내고 시행한다', '보호자 동반 원칙을 지켜야 합니다.']])
      };
    }
  });
  T.push({
    id: 'indwelling-female-uti', skill: 10, label: '여성 요로감염·유치도뇨', cond: 'fever', ward: '내과',
    ageW: [[18, 44, 0.6], [45, 64, 0.25], [65, 84, 0.15]], sexP: [0.86, 0.14],
    vitals: { sys: [118, 138], dia: [70, 84], hr: [88, 106], rr: [18, 22], bt: [37.6, 38.5], spo2: [95, 98] },
    build: function (rng, c) {
      return {
        complaint: '소변이 안 나오고 열도 나요… 아랫배가 아파요.', story: '여성, 요로감염·요정체, 발열·하복부 통증.',
        rxText: who(c) + '. 요로감염·요정체. 유치도뇨관(14~16Fr, 2-way) 삽입·고정 후 소변량 측정 및 배양 의뢰.',
        emr: { dx: '요로감염·요정체', order: 'Indwelling catheter 14~16Fr 2-way · 소변 배양', note: '무균술 · 회음부 위생 · 감염 예방' },
        emergency: makeEm(rng,
          '도뇨관 삽입 후 소변이 뿌옇고 악취가 심합니다.',
          '가장 적절한 간호는?',
          ['소변 특성을 기록하고 배양용 소변을 채취해 담당에게 보고하며 도뇨관 관리를 수행한다', '혼탁·악취뇨는 요로감염을 시사해 배양·보고·관리가 필요합니다.'],
          [['악취는 정상이라며 기록하지 않는다', '감염 징후 사정·기록이 필요합니다.'], ['항생제를 임의로 투여한다', '처방 없는 투약은 금합니다.'], ['도뇨관을 임의로 제거한다', '의료진 판단 없이 제거할 수 없습니다.']])
      };
    }
  });
  T.push({
    id: 'indwelling-neuro-bladder', skill: 10, label: '척수손상·신경인성 방광·유치도뇨', cond: 'neuro', ward: '재활의학과',
    ageW: [[22, 50, 0.55], [51, 72, 0.45]], sexP: [0.35, 0.65],
    vitals: { sys: [110, 130], dia: [64, 78], hr: [62, 80], rr: [16, 20], bt: [36.5, 37.3], spo2: [95, 98] },
    build: function (rng, c) {
      return {
        complaint: '소변을 스스로 못 봐서 도뇨관을 꽂는다고요…', story: '척수손상, 신경인성 방광, 자발 배뇨 불가.',
        rxText: who(c) + '. 척수손상·신경인성 방광. 유치도뇨관(14~16Fr, 2-way) 삽입·고정 후 소변량 측정.',
        emr: { dx: '척수손상, 신경인성 방광', order: 'Indwelling catheter 14~16Fr 2-way', note: '자율신경성 반사이상 주의 · 무균술 · 시간당 소변량 관찰' },
        emergency: makeEm(rng,
          '도뇨관을 넣자 환자가 갑자기 얼굴이 붉어지고 심한 두통과 식은땀을 호소합니다.',
          '가장 먼저 해야 할 간호는?',
          ['자율신경성 반사이상일 수 있으므로 즉시 시술을 멈추고 상체를 올려 혈압을 측정하며 담당 의료진을 호출한다', '척수손상 환자의 두통·홍조·식은땀은 자율신경성 반사이상 응급 소견입니다.'],
          [['두통은 긴장 때문이라며 계속 진행한다', '뇌출혈·심정지 위험이 있는 응급상황입니다.'], ['환자를 눕히고 그대로 둔다', '상체 올림과 즉시 호출·혈압 확인이 필요합니다.'], ['진통제를 먹이고 기다린다', '즉시 중단·호출이 우선입니다.']])
      };
    }
  });
  T.push({
    id: 'indwelling-preop-cardiac', skill: 10, label: '심장수술 전·유치도뇨', cond: 'stable', ward: '흉부외과',
    ageW: [[55, 72, 0.5], [73, 88, 0.5]], sexP: [0.42, 0.58],
    vitals: { sys: [130, 150], dia: [74, 88], hr: [74, 92], rr: [18, 22], bt: [36.4, 37.1], spo2: [94, 97] },
    build: function (rng, c) {
      return {
        complaint: '내일 수술인데 지금 도뇨관을 꽂는다고요?', story: '관상동맥우회술 예정, 수술 전 유치도뇨 준비.',
        rxText: who(c) + '. 관상동맥우회술 예정. 수술 전 유치도뇨관(14~16Fr, 2-way) 삽입·고정.',
        emr: { dx: '관상동맥질환, 수술 예정', order: 'Indwelling catheter 14~16Fr 2-way', note: '수술 전 도뇨 · 시간당 소변량 측정 예정 · 무균술' },
        emergency: makeEm(rng,
          '시술 전 환자가 “수술 전에 도뇨관을 꽂는 게 꼭 필요한가요?”라고 불안해합니다.',
          '가장 적절한 대응은?',
          ['수술 중·후 소변량을 정확히 측정하기 위해 필요함을 설명하고 편안한 자세·불편 최소화 방법을 안내한다', '목적을 설명하고 불안을 완화하면 협조를 얻을 수 있습니다.'],
          [['“필요 없으면 안 꽂아도 돼요”라고 한다', '수술 전 처방을 임의로 변경할 수 없습니다.'], ['설명 없이 바로 시행한다', '설명과 동의·협조가 필요합니다.'], ['환자가 거부하면 수술을 취소한다', '의료진 판단과 상담이 먼저입니다.']])
      };
    }
  });
  T.push({
    id: 'indwelling-palliative', skill: 10, label: '완화의료·요폐·유치도뇨', cond: 'stable', ward: '완화의료병동',
    ageW: [[60, 76, 0.45], [77, 92, 0.55]], sexP: [0.55, 0.45],
    vitals: { sys: [104, 124], dia: [58, 72], hr: [82, 100], rr: [18, 24], bt: [36.3, 37.0], spo2: [92, 96] },
    build: function (rng, c) {
      return {
        complaint: '소변이 안 나와서 배가 아프고… 편하게 있고 싶어요.', story: '말기 질환, 요폐·불편감, 완화 목적 유치도뇨 예정.',
        rxText: who(c) + '. 말기 질환·요폐. 유치도뇨관(14~16Fr, 2-way) 삽입·고정으로 불편감 완화.',
        emr: { dx: '말기 질환, 요폐', order: 'Indwelling catheter 14~16Fr 2-way', note: '완화 목적 · 불편감 최소화 · 가족 동반' },
        emergency: makeEm(rng,
          '시술 전 가족이 “이 시술이 환자를 더 힘들게 하진 않나요?”라고 묻습니다.',
          '가장 적절한 대응은?',
          ['요폐로 인한 통증·불편을 줄이고 피부 손상을 예방하기 위한 완화 목적을 설명하고 담당 의료진과 상의하도록 안내한다', '완화 목적과 대안을 설명하고 의료진과 상담을 안내합니다.'],
          [['“힘들면 안 해도 돼요”라고 단정한다', '의료진 판단이 필요합니다.'], ['가족을 무시하고 진행한다', '설명·상담이 필요합니다.'], ['환자를 움직이지 못하게 강하게 누른다', '불편·손상 위험이 큽니다.']])
      };
    }
  });

  /* 11. 배출관장 — 추가 8개 (총 10) */
  function enemaCase(id, label, cond, ageW, sexP, ward, vSpec, complaint, story, dx, emBanner, emOk, emWrongs) {
    return {
      id: id, skill: 11, label: label, cond: cond, ageW: ageW, sexP: sexP, ward: ward,
      vitals: vSpec,
      build: function (rng, c) {
        return {
          complaint: complaint, story: story,
          rxText: who(c) + '. ' + dx + '. 글리세린 관장액으로 배출관장을 시행하세요.',
          emr: { dx: dx, order: '배출관장 · 글리세린 관장액', note: '복부팽만·배변 상태 확인 · 좌측 심스 자세 · 관장액 온도 확인' },
          emergency: makeEm(rng, emBanner, '가장 적절한 조치는?', [emOk[0], emOk[1]], emWrongs)
        };
      }
    };
  }
  T.push(enemaCase('enema-peds', '소아 변비·보호자 동반', 'abdomen', [[4, 10, 0.85], [27, 40, 0.15]], [0.5, 0.5], '소아과', { sys: [94, 108], dia: [56, 68], hr: [82, 102], rr: [18, 24], bt: [36.5, 37.3], spo2: [96, 99] },
    '3일째 응가를 못 했어요… 배가 아파요.', '학령기 소아, 3일 변비·복부팽만, 보호자 동반.',
    '소아 기능성 변비',
    '관장액을 주입하던 중 아이가 자지러지듯 울며 배를 움츠립니다.', '주입을 즉시 중단하고 활력징후·복부를 사정한 뒤 담당에게 보고한다',
    [['울어도 참으라고 하고 더 빨리 주입한다', '복통 악화·손상 위험이 커 중단해야 합니다.'], ['보호자에게 아이를 꽉 잡으라고 하고 계속한다', '강제는 상처·공포를 남깁니다.'], ['관장액을 두 배로 넣는다', '금기입니다.']]));
  T.push(enemaCase('enema-postpartum', '산후 변비·배출관장', 'abdomen', [[24, 38, 1]], [1, 0], '산부인과', { sys: [114, 132], dia: [68, 82], hr: [76, 94], rr: [18, 22], bt: [36.6, 37.3], spo2: [96, 99] },
    '출산 후 4일째인데 변을 못 봤어요… 밀면 아플까 봐 무서워요.', '산후 4일, 변비·복부 불편, 회음부 통증으로 배변 두려움.',
    '산후 변비',
    '관장 후 화장실 이동을 도우려는데 산모가 “어지러워요”라고 말합니다.', '이동을 멈추고 즉시 눕혀 낙상 예방과 활력징후 확인 후 담당에게 보고한다',
    [['빨리 화장실에 도착하도록 더 걷게 한다', '실신·낙상 위험이 높습니다.'], ['물을 마시게 하고 혼자 두고 나온다', '지지와 관찰이 필요합니다.'], ['혈압과 상관없이 변기에 앉힌다', '어지럼을 먼저 사정해야 합니다.']]));
  T.push(enemaCase('enema-elderly-impaction', '고령 분변매복·배출관장', 'abdomen', [[70, 92, 1]], [0.58, 0.42], '노인병동', { sys: [142, 162], dia: [78, 90], hr: [74, 92], rr: [16, 20], bt: [36.3, 37.1], spo2: [93, 97] },
    '일주일 넘게 변을 못 봤어요… 배가 돌처럼 딴딴해요.', '고령, 분변매복 의심, 복부팽만·단단한 촉감.',
    '고령 중증 변비(분변매복)',
    '관장액을 주입하는데 배액이 전혀 나오지 않고 복통이 심해집니다.', '주입을 중단하고 복부·활력징후를 사정한 뒤 담당 의료진에게 즉시 보고한다',
    [['더 깊이 세게 주입한다', '천공 위험이 큽니다.'], ['배가 단단하니 힘껏 밀어낸다', '손상 위험이 있습니다.'], ['진통제를 먹이고 계속 진행한다', '보고·사정이 먼저입니다.']]));
  T.push(enemaCase('enema-preop', '수술 전 장정결·배출관장', 'stable', [[38, 60, 0.5], [61, 80, 0.5]], [0.5, 0.5], '외과', { sys: [120, 138], dia: [72, 86], hr: [74, 92], rr: [18, 22], bt: [36.5, 37.2], spo2: [96, 99] },
    '수술 전에 장을 비워야 한다고 들었어요.', '대장수술 전 장정결을 위한 배출관장 예정.',
    '대장 수술 전 장정결',
    '관장 후 환자가 “복부가 아프고 시원할 땐데 참아야 하나요?”라고 묻습니다.', '관장액 주입 후 정해진 시간만큼 유지하도록 안내하고 배변 시작·복통 양상을 관찰한다',
    [['바로 화장실에 가게 한다', '유지 시간을 지켜야 장정결 효과가 있습니다.'], ['아픈 것을 참으라며 30분 더 유지하게 한다', '지는 심한 복통 시 중단·사정이 필요합니다.'], ['관장액을 빼내고 다시 넣는다', '반복 주입은 손상 위험이 있습니다.']]));
  T.push(enemaCase('enema-opioid', '오피오이드 진통제·변비', 'postop', [[42, 75, 1]], [0.58, 0.42], '정형외과', { sys: [124, 142], dia: [74, 86], hr: [76, 94], rr: [16, 20], bt: [36.6, 37.3], spo2: [95, 98] },
    '수술 후 진통제를 먹었더니 벌써 5일째 변을 못 봤어요.', '수술 후 오피오이드 복용, 5일 변비·복부팽만.',
    '오피오이드 유발 변비',
    '환자가 “관장을 하면 진통제 효과가 없어지는 건 아니죠?”라고 불안해합니다.', '관장은 진통제와 별개임을 설명하고 시술 후 복부·배변 양상을 관찰한다',
    [['진통제와 상관없다며 관장을 취소한다', '변비 완화 처치가 필요합니다.'], ['진통제를 끊어야 한다고 말한다', '약물 중단은 의료진 판단입니다.'], ['관장액을 두 배로 넣는다', '손상 위험이 있습니다.']]));
  T.push(enemaCase('enema-bedridden', '와상 환자·변비·배출관장', 'neuro', [[42, 78, 1]], [0.52, 0.48], '신경과', { sys: [130, 150], dia: [74, 88], hr: [68, 86], rr: [16, 20], bt: [36.4, 37.1], spo2: [94, 97] },
    '……(편마비로 침상 생활 중, 복부가 빵빵함을 가리킴)', '뇌졸중 편마비, 오랜 와상, 6일 변비·복부팽만.',
    '와상 환자 변비',
    '관장을 위해 좌측 심스 자세를 취하려는데 편마비 쪽이 아파하고 자세가 무너집니다.', '베개로 편마비 쪽을 지지해 편안하게 좌측 심스 자세를 잡아 주고 무리하지 않는다',
    [['편마비 팔을 깔고 눕힌다', '압박·통증·손상 위험이 있습니다.'], ['바로 앙와위로 주입한다', '직장 해부 위치상 좌측 심스 자세가 적절합니다.'], ['자세와 상관없이 밀어 넣는다', '손상·변 실금 위험이 있습니다.']]));
  T.push(enemaCase('enema-peds-encopresis', '학령기 유분증·배출관장', 'abdomen', [[5, 12, 0.85], [27, 40, 0.15]], [0.55, 0.45], '소아과', { sys: [94, 108], dia: [56, 68], hr: [82, 100], rr: [18, 24], bt: [36.5, 37.2], spo2: [96, 99] },
    '학교에서 실수를 해서… 친구들이 웃어요. 변비 치료를 받으라고 해요.', '학령기 소아, 만성 변비·유분증, 보호자 동반, 불안.',
    '소아 만성 변비·유분증',
    '아이가 주사 전 “친구들에게 말하기 싫어요”라며 위축되어 있습니다.', '프라이버시를 존중하고 학교에서의 어려움을 공감해 주며 보호자와 함께 치료 계획을 설명한다',
    [['“네가 부주의해서 그렇다”고 탓한다', '수치심·불안을 키웁니다.'], ['병실 문을 열어 두고 시행한다', '프라이버시가 필요합니다.'], ['아이 말을 무시하고 진행한다', '정서적 지지가 치료 순응도를 높입니다.']]));
  T.push(enemaCase('enema-icu', '중환자실 고령·변비·배출관장', 'stable', [[60, 86, 1]], [0.5, 0.5], '중환자실', { sys: [122, 142], dia: [70, 84], hr: [78, 96], rr: [16, 20], bt: [36.5, 37.3], spo2: [93, 97] },
    '……(중환자실 입원 중, 배가 팽만해 보임)', '중환자실 고령, 5일 배변 없음, 복부팽만.',
    '중환자실 변비',
    '관장 중 갑자기 맥박이 46회/분으로 떨어지고 얼굴이 창백해집니다.', '주입을 즉시 중단하고 활력징후를 확인하며 담당 의료진을 호출한다',
    [['계속 주입하며 냉수로 자극한다', '미주신경 반응을 악화시킵니다.'], ['아무 일 없다며 드레싱을 정리한다', '즉시 호출·사정이 필요합니다.'], ['환자를 앉힌다', '저혈압·실신 위험이 큽니다.']]));

  /* 12. 수술 전 간호 — 추가 8개 (총 10) */
  function preopCase(id, label, cond, ageW, sexP, ward, vSpec, complaint, story, dx, order, note, emBanner, emOk, emWrongs) {
    return {
      id: id, skill: 12, label: label, cond: cond, ageW: ageW, sexP: sexP, ward: ward,
      vitals: vSpec,
      build: function (rng, c) {
        return {
          complaint: complaint, story: story,
          rxText: who(c) + '. ' + dx + '. ' + order + ' 수술 전 간호(심호흡 격려·피부준비·주의사항 교육)를 시행하세요.',
          emr: { dx: dx, order: order, note: note },
          emergency: makeEm(rng, emBanner, '가장 적절한 대응은?', [emOk[0], emOk[1]], emWrongs)
        };
      }
    };
  }
  T.push(preopCase('preop-tonsillectomy-child', '소아 편도수술·보호자 동반', 'stable', [[5, 12, 0.88], [27, 40, 0.12]], [0.5, 0.5], '이비인후과', { sys: [96, 110], dia: [58, 68], hr: [82, 100], rr: [18, 24], bt: [36.6, 37.4], spo2: [96, 99] },
    '수술이 무서워요… 목이 아프면 어떡해요?', '학령기 소아, 편도절제술 예정, 보호자 동반, 불안.',
    '만성 편도염',
    '편도절제술 예정',
    '금식 상태 확인 · 심호흡 교육 · 수술 후 출혈 주의사항 교육',
    '수술 전 금식 중인데 아이가 “너무 배고파요”라며 울고 보호자가 “물 한 모금만 주면 안 되나요?”라고 요청합니다.', '금식이 필요한 이유와 흡인 위험을 부모에게 설명하고 담당 의료진과 금식 시간을 확인한다',
    [['물은 금식에 해당하지 않는다며 먹인다', '수술 전 금식에는 물도 포함될 수 있습니다.'], ['아이가 울면 바로 수술을 취소한다', '의료진 판단과 일정 조율이 필요합니다.'], ['설명 없이 그냥 기다리게 한다', '보호자에게 이유를 설명해야 합니다.']]));
  T.push(preopCase('preop-thyroid', '갑상선 수술 전·여성', 'stable', [[30, 58, 0.85], [59, 72, 0.15]], [0.82, 0.18], '외과', { sys: [118, 138], dia: [70, 84], hr: [78, 96], rr: [16, 20], bt: [36.5, 37.2], spo2: [96, 99] },
    '갑상선 수술을 앞두고 있는데… 목소리가 변할까 봐 걱정돼요.', '갑상선 결절, 갑상선절제술 예정, 불안 호소.',
    '갑상선 결절',
    '갑상선절제술 예정',
    '수술 전 목소리 변화·출혈·저칼슘 증상 주의사항 설명 · 심호흡 교육 · 피부준비',
    '환자가 “수술 후 목소리가 이상하면 어떡하죠?”라며 울먹입니다.', '수술 후 목소리 변화·쉰 목소리 가능성과 증상 관찰 방법을 설명하고 담당 의료진과 상담을 안내한다',
    [['“절대 안 변해요”라고 단정한다', '가능한 합병증을 정확히 설명해야 합니다.'], ['질문을 무시하고 준비만 진행한다', '불안 완화를 위한 설명이 필요합니다.'], ['수술을 취소하도록 권한다', '의료진 판단이 먼저입니다.']]));
  T.push(preopCase('preop-mastectomy', '유방절제술 전·불안', 'stable', [[40, 66, 0.92], [67, 80, 0.08]], [0.98, 0.02], '외과', { sys: [118, 138], dia: [70, 84], hr: [82, 100], rr: [18, 22], bt: [36.5, 37.2], spo2: [96, 99] },
    '수술 후 몸이 달라질까 봐… 너무 걱정돼요.', '유방암, 유방절제술 예정, 심한 불안.',
    '유방암',
    '유방절제술 예정',
    '수술 전 심호흡·기침 교육 · 피부준비 · 수술 후 팔 운동·보조기구 주의사항 교육',
    '환자가 “수술하면 여자로서 끝난 것 같아요”라며 눈물을 흘립니다.', '환자의 감정을 공감하고 수술 후 관리·재활·지지 자원을 설명하며 담당 의료진·상담 연계를 안내한다',
    [['“그런 생각 말고 수술만 생각하세요”라고 말한다', '감정 공감과 지지가 필요합니다.'], ['수술 설명을 생략하고 준비만 진행한다', '환자의 걱정을 다뤄야 합니다.'], ['환자를 혼자 두고 나간다', '지지와 안내가 필요합니다.']]));
  T.push(preopCase('preop-prostate', '고령 전립선 수술 전', 'stable', [[65, 88, 1]], [0.02, 0.98], '비뇨기과', { sys: [132, 152], dia: [76, 88], hr: [70, 88], rr: [16, 20], bt: [36.5, 37.2], spo2: [95, 98] },
    '전립선 수술을 앞두고 있는데… 소변줄은 언제 빼요?', '전립선비대증, 경요도적 전립선절제술(TURP) 예정.',
    '전립선비대증',
    'TURP 예정',
    '수술 전 금식·피부준비 · 수술 후 도뇨관·방광세척 설명 · 심호흡 교육',
    '환자가 “수술 후 소변이 안 나오면 어떡하죠?”라고 걱정합니다.', '수술 후 도뇨관 유지와 소변 양상 관찰, 회복 과정을 설명하고 담당 의료진과 상담을 안내한다',
    [['“소변이 안 나올 수도 있어요”라고만 말한다', '불안을 키우고 설명이 부족합니다.'], ['질문을 무시하고 수술실로 보낸다', '수술 전 설명이 필요합니다.'], ['도뇨관 없이 수술한다고 단정한다', '의료진 판단이 먼저입니다.']]));
  T.push(preopCase('preop-appendicitis', '급성 충수염·수술 전', 'pain', [[18, 42, 0.72], [43, 60, 0.28]], [0.45, 0.55], '외과', { sys: [122, 140], dia: [74, 86], hr: [88, 106], rr: [18, 22], bt: [37.6, 38.4], spo2: [96, 99] },
    '배가 오른쪽 아래가 아파요… 수술해야 하나요?', '급성 충수염, 우하복부 통증·발열, 수술 예정.',
    '급성 충수염',
    '충수절제술 예정',
    '금식 확인 · 피부준비 · 수술 후 기침·심호흡 교육 · 수술 부위 주의사항 설명',
    '수술 전 금식 교육을 했는데 환자가 “목이 말라서 물을 마셨어요”라고 말합니다.', '즉시 수술실·담당 의사에게 알리고 수술 일정과 금식 상태를 재확인한다',
    [['물은 금식에 해당하지 않으니 그대로 둔다', '수술 전 금식에는 물도 포함될 수 있습니다.'], ['환자를 꾸짖고 기록하지 않는다', '환자 안전이 우선이며 보고가 필요합니다.'], ['조용히 수술을 취소한다', '의료진 판단과 일정 조율이 필요합니다.']]));
  T.push(preopCase('preop-ortho-elderly', '고령 고관절 수술 전', 'stable', [[70, 92, 1]], [0.72, 0.28], '정형외과', { sys: [132, 152], dia: [74, 88], hr: [72, 90], rr: [16, 20], bt: [36.4, 37.2], spo2: [93, 97] },
    '수술하면 다시 걸을 수 있을까요?', '고관절 골절, 인공관절 치환술 예정, 고령.',
    '고관절 골절',
    '고관절 수술 예정',
    '수술 전 금식·피부준비 · 심호흡·기침 교육 · 수술 후 침상 운동·욕창 예방 교육',
    '환자가 “수술 후 못 걸으면 어떻게 하나”하며 불안해합니다.', '수술 후 재활 과정과 침상 운동을 설명하고 불안을 완화하며 담당 의료진·재활팀 상담을 안내한다',
    [['“걸음은 포기하세요”라고 말한다', '근거 없는 부정적 단정은 해롭습니다.'], ['휠체어만 타라고 단정한다', '의료진·재활팀 판단이 필요합니다.'], ['설명 없이 수술실로 보낸다', '수술 전 설명과 교육이 필요합니다.']]));
  T.push(preopCase('preop-cardiac-elderly', '고령 관상동맥 수술 전', 'stable', [[60, 86, 1]], [0.4, 0.6], '흉부외과', { sys: [130, 150], dia: [74, 88], hr: [70, 88], rr: [18, 22], bt: [36.4, 37.1], spo2: [94, 97] },
    '가슴을 여는 수술이라니… 너무 무서워요.', '관상동맥질환, 관상동맥우회술(CABG) 예정, 불안.',
    '관상동맥질환',
    'CABG 예정',
    '수술 전 금식·피부준비 · 심호흡·기침 훈련 · ICU 입실·흉관 주의사항 교육',
    '환자가 “수술 중에 깨면 어떡하죠?”라며 가슴이 두근거려 합니다.', '마취와 수술 과정을 설명하고 불안 완화·심호흡 훈련을 돕고 담당 의료진과 상담을 안내한다',
    [['“깨어날 수도 있어요”라고 겁을 준다', '근거 없이 불안을 키웁니다.'], ['대답 없이 자리를 뜬다', '설명·지지가 필요합니다.'], ['진정제를 임의로 먹인다', '처방 없는 투약은 금합니다.']]));
  T.push(preopCase('preop-cesarean', '제왕절개 전·산모', 'stable', [[24, 40, 1]], [1, 0], '산부인과', { sys: [112, 130], dia: [68, 82], hr: [82, 98], rr: [18, 22], bt: [36.5, 37.3], spo2: [96, 99] },
    '제왕절개 한다고 들었어요… 아기는 괜찮을까요?', '임신 39주, 제왕절개 예정, 산모 불안.',
    '임신 39주(제왕절개 예정)',
    '제왕절개 예정',
    '수술 전 금식·피부준비 · 수술 후 조기이상·통증·모유수유·신생아 돌봄 교육',
    '산모가 “수술 후 언제 아기를 안을 수 있죠?”라고 묻습니다.', '수술 후 회복·조기 접촉 가능 시기·모유수유 자세를 설명하고 담당 의료진과 상담을 안내한다',
    [['“아기는 수술 후 몇 시간은 못 봐요”라고 단정한다', '의료진·병원 기준을 확인해야 합니다.'], ['질문을 무시하고 수술실로 보낸다', '설명·안심이 필요합니다.'], ['수술 전 금식을 생략한다', '흡인 위험으로 금식이 필요합니다.']]));

  /* 13. 수술 후 간호 — 추가 8개 (총 10) */
  function postopCase(id, label, cond, ageW, sexP, ward, vSpec, dx, complaint, story, emBanner, emOk, emWrongs) {
    return {
      id: id, skill: 13, label: label, cond: cond, ageW: ageW, sexP: sexP, ward: ward, med: true,
      vitals: vSpec,
      build: function (rng, c) {
        var vol = pick(rng, [40, 80, 120, 160]); var hours = pick(rng, [4, 5, 6]); var rate = Math.round(vol / hours);
        return {
          complaint: complaint, story: story,
          rxText: who(c) + '. ' + dx + '. Hemovac·JP drain 관리와 IV PCA 사용을 교육·시행하세요.',
          rxFields: ['등록번호 ' + c.patient.regNo, '대상자명 ' + c.patient.name, '약명 IV PCA(펜타닐)', '용량 기저 1mL/h', '투여경로 정맥(IV)', '시간 지속 · 필요 시 bolus'],
          calc: { vol: vol, hours: hours, rate: rate },
          emr: { dx: dx, order: 'Hemovac 관리 · IV PCA 유지', note: hours + '시간 배액 ' + vol + 'mL · 시간당 배액량 계산 필요' },
          overrides: { num: [setNumPatch('시간당 배액량', hours + '시간 동안 Hemovac에 배액 ' + vol + 'mL가 모였습니다. 시간당 배액량은?', rate, 0, 'mL/시간', vol + 'mL ÷ ' + hours + '시간 = ' + rate + 'mL/시간입니다. 배액량·색·냄새를 주기적으로 사정합니다.')] },
          emergency: makeEm(rng, emBanner, '가장 적절한 간호는?', [emOk[0], emOk[1]], emWrongs)
        };
      }
    };
  }
  T.push(postopCase('postop-hip-replacement', '고령 인공고관절 수술 후', 'postop', [[70, 92, 1]], [0.72, 0.28], '정형외과', { sys: [124, 144], dia: [74, 88], hr: [82, 100], rr: [18, 22], bt: [36.6, 37.4], spo2: [94, 97] },
    '고관절 골절·인공관절 치환술 후', '수술한 다리가 아프고… 침대에서 움직이기 힘들어요.', '수술 후 통증, 다리 부종·움직임 제한, 낙상 고위험.',
    'Hemovac에서 1시간 만에 선홍색 배액 120mL가 나옵니다.', '배액량·색을 기록하고 활력징후를 확인한 뒤 즉시 담당 의료진에게 보고한다',
    [['배액통을 비우고 기록 없이 그대로 둔다', '출혈 의심 소견은 기록·보고가 필요합니다.'], ['배액통을 세게 눌러 더 빼낸다', '출혈을 악화시킬 수 있습니다.'], ['정상 회복 과정이라며 관찰하지 않는다', '선홍색 다량 배액은 출혈 신호일 수 있습니다.']]));
  T.push(postopCase('postop-thyroidectomy', '갑상선절제술 후', 'postop', [[30, 58, 0.85], [59, 72, 0.15]], [0.82, 0.18], '외과', { sys: [118, 138], dia: [70, 84], hr: [82, 100], rr: [18, 22], bt: [36.6, 37.3], spo2: [96, 99] },
    '갑상선절제술 후', '목이 아프고… 목소리가 좀 쉬어요.', '갑상선절제술 후, 목 부위 통증·쉰 목소리, 배액관 유치.',
    '환자가 “입 주변이 저리고 손이 마비되는 느낌이에요”라고 말합니다.', '저칼슘혈증 가능성을 의심하고 활력징후·증상을 사정한 뒤 즉시 담당 의료진에게 보고한다',
    [['마취 후 감각 이상이라며 무시한다', '저칼슘혈증은 경련·부정맥 위험이 있어 즉시 보고가 필요합니다.'], ['칼슘제를 임의로 먹인다', '처방 없는 투약은 금합니다.'], ['목을 세게 문지른다', '출혈·상처 자극 위험이 있습니다.']]));
  T.push(postopCase('postop-mastectomy', '유방절제술 후', 'postop', [[40, 66, 0.92], [67, 80, 0.08]], [0.98, 0.02], '외과', { sys: [116, 136], dia: [70, 84], hr: [80, 98], rr: [18, 22], bt: [36.6, 37.3], spo2: [95, 98] },
    '유방절제술 후', '수술 부위가 묵직하고… 팔을 잘 못 움직이겠어요.', '유방절제술 후, 수술 부위 통증·배액관 유치·팔 운동 제한.',
    '수술한 쪽 팔이 붓고 손끝이 저리다고 합니다.', '팔의 부종·감각·혈액순환을 사정하고 팔을 심장보다 높게 지지한 뒤 담당에게 보고한다',
    [['팔을 세게 주무른다', '림프부종·혈전 위험이 있습니다.'], ['팔을 움직이지 못하게 강하게 고정한다', '조기 재활·사정이 필요합니다.'], ['정상이라며 기록하지 않는다', '사정·보고가 필요합니다.']]));
  T.push(postopCase('postop-peds-appendectomy', '소아 충수절제술 후·보호자', 'postop', [[7, 14, 0.88], [27, 40, 0.12]], [0.48, 0.52], '소아외과', { sys: [94, 110], dia: [56, 68], hr: [88, 108], rr: [18, 24], bt: [36.7, 37.5], spo2: [96, 99] },
    '소아 충수절제술 후', '배가 아프고… 움직이기 싫어요.', '소아 충수절제술 후, 복부 통증·보호자 동반.',
    '아이가 PCA를 누른 뒤 몹시 졸려 하고 호흡수가 분당 10회로 떨어집니다.', 'PCA 사용을 중단하고 산소·기도를 확인하며 활력징후 측정 후 즉시 보고한다',
    [['진통 효과가 좋은 것이니 계속 누르게 한다', '호흡억제 위험이 있어 즉시 중단·사정해야 합니다.'], ['잠든 것이라며 깨우지 않는다', '의식·호흡 저하는 응급 신호입니다.'], ['다른 진통제를 처방 없이 추가한다', '임의 투여는 금합니다.']]));
  T.push(postopCase('postop-cardiac-icu', '심장수술 후·중환자실', 'postop', [[60, 84, 1]], [0.4, 0.6], '중환자실', { sys: [108, 128], dia: [62, 74], hr: [88, 108], rr: [18, 24], bt: [36.6, 37.4], spo2: [92, 96] },
    '관상동맥우회술 후', '가슴이 답답하고… 숨 쉬기 힘들어요.', 'CABG 후, 흉골 절개·흉관·배액관 유치, 호흡곤란.',
    '흉관 물기둥에서 공기 방울이 지속적으로 올라오고 SpO2가 90%로 떨어집니다.', '배액 시스템 연결·밀폐를 확인하고 산소 공급·활력징후 확인 후 즉시 담당 의료진에게 보고한다',
    [['흉관을 clamp하여 기포를 멈춘다', '긴장성 기흉·심정지 위험이 있습니다.'], ['배액통을 가슴 높이로 들어 본다', '역류·기흉 위험이 있습니다.'], ['정상이라며 그대로 둔다', '공기 누출·저산소는 보고·조치가 필요합니다.']]));
  T.push(postopCase('postop-spinal', '척추수술 후', 'postop', [[42, 76, 1]], [0.5, 0.5], '신경외과', { sys: [124, 144], dia: [74, 86], hr: [80, 98], rr: [18, 22], bt: [36.6, 37.3], spo2: [95, 98] },
    '척추수술 후', '등이 뻐근하고… 다리를 움직이기 어려워요.', '척추융합술 후, 배액관 유치, 하지 감각·운동 저하.',
    '수술 전보다 발의 힘이 약해졌고 발끝이 저리다고 합니다.', '하지의 운동·감각·혈액순환을 사정하고 변화를 기록해 즉시 담당 의료진에게 보고한다',
    [['마취 영향이라며 다음 날까지 기다린다', '신경 손상·혈종 압박은 즉시 보고가 필요합니다.'], ['다리를 세게 주무른다', '손상·혈전 위험이 있습니다.'], ['혼자 걸어 보게 한다', '낙상·신경 손상 위험이 있습니다.']]));
  T.push(postopCase('postop-gastric', '위절제술 후', 'postop', [[45, 78, 1]], [0.45, 0.55], '외과', { sys: [120, 140], dia: [72, 86], hr: [82, 100], rr: [18, 22], bt: [36.7, 37.4], spo2: [95, 98] },
    '위절제술 후', '배가 아프고… 속이 메스꺼워요.', '위절제술 후, 위관·배액관 유치, 구역감·복부 통증.',
    '위관에서 갑자기 선홍색 혈성 배액이 다량 나옵니다.', '배액량·색을 확인하고 활력징후를 측정한 뒤 즉시 담당 의료진에게 보고한다',
    [['위관을 clamp하고 기록하지 않는다', '출혈·문합부 문제를 놓칠 수 있습니다.'], ['물을 조금 넣어 씻어낸다', '출혈·손상 위험이 큽니다.'], ['정상 배액이라며 그대로 둔다', '선홍색 다량 배액은 응급 보고 소견입니다.']]));
  T.push(postopCase('postop-cesarean', '제왕절개 후·산모', 'postop', [[24, 40, 1]], [1, 0], '산부인과', { sys: [112, 130], dia: [66, 80], hr: [82, 98], rr: [18, 22], bt: [36.7, 37.4], spo2: [96, 99] },
    '제왕절개 후', '배가 아프고… 일어나기도 힘들어요.', '제왕절개 후, 복부 통증·배액관 유치, 조기이상 필요.',
    '산모가 “아기가 젖을 먹어야 하는데 배가 너무 아파요”라고 합니다.', '통증을 사정해 진통제 복용 일정을 확인하고 편안한 자세로 아기 안기·수유를 도와 조기이상을 격려한다',
    [['통증은 참으라고만 한다', '통증 사정과 조절이 회복을 돕습니다.'], ['진통제를 임의로 두 배 먹인다', '처방 없는 증량은 금합니다.'], ['움직이지 못하게 계속 누워 있게 한다', '조기이상이 합병증 예방에 중요합니다.']]));

  /* 14. 입원관리하기 — 추가 8개 (총 10) */
  function admCase(id, label, cond, ageW, sexP, ward, vSpec, dx, complaint, story, emBanner, emOk, emWrongs) {
    return {
      id: id, skill: 14, label: label, cond: cond, ageW: ageW, sexP: sexP, ward: ward,
      vitals: vSpec,
      build: function (rng, c) {
        var h = ri(rng, 150, 180); var w = ri(rng, 42, 90); var bmi = round1(w / Math.pow(h / 100, 2));
        return {
          complaint: complaint, story: story,
          rxText: who(c) + '. ' + dx + ', 키 ' + h + 'cm·체중 ' + w + 'kg. 입원관리하기(활력징후·간호정보조사·위험도 사정·오리엔테이션).',
          calc: { height: h, weight: w, bmi: bmi },
          emr: { dx: dx + ', 신규 입원', order: '입원관리 · 낙상/욕창 위험도 사정', note: '키 ' + h + 'cm · 체중 ' + w + 'kg · BMI 계산 필요' },
          overrides: { num: [setNumPatch('BMI 계산', '키 ' + h + 'cm, 체중 ' + w + 'kg인 대상자의 BMI를 소수 첫째 자리까지 구하면? (체중 ÷ 키(m)²)', bmi, 0.4, 'kg/m²', w + ' ÷ ' + (h / 100).toFixed(2) + '² = ' + bmi + '입니다.')] },
          emergency: makeEm(rng, emBanner, '가장 적절한 간호는?', [emOk[0], emOk[1]], emWrongs)
        };
      }
    };
  }
  T.push(admCase('admission-peds', '소아 신규 입원·보호자 동반', 'fever', [[3, 10, 0.86], [27, 40, 0.14]], [0.5, 0.5], '소아과', { sys: [92, 106], dia: [56, 66], hr: [96, 118], rr: [20, 26], bt: [37.8, 38.7], spo2: [95, 98] },
    '소아 폐렴', '아이가 열이 나고 기침이 심해요… 입원하라고 해서요.', '소아 발열·기침, 보호자 동반, 낯선 병실 불안.',
    '입원 오리엔테이션 중 아이가 울며 보호자에게만 매달려 있습니다.', '보호자와 함께 병실 환경·호출벨·화장실 위치를 설명하고 아이가 안정할 수 있도록 합니다',
    [['보호자에게 나가 있으라고 하고 아이를 침대에 혼자 둔다', '낯선 환경에서 불안·낙상 위험이 큽니다.'], ['보호자에게 설명 없이 서류만 채우게 한다', '안전 안내와 설명이 필요합니다.'], ['아이를 억지로 침대에 눕힌다', '불안과 공포를 키웁니다.']]));
  T.push(admCase('admission-pregnant-preterm', '임신 후기·조기진통 입원', 'stable', [[24, 40, 1]], [1, 0], '산부인과', { sys: [112, 130], dia: [68, 82], hr: [84, 100], rr: [18, 22], bt: [36.5, 37.2], spo2: [96, 99] },
    '임신 34주', '배가 자주 뭉치고… 아기가 빨리 나올까 봐 무서워요.', '임신 34주, 조기진통 의심, 신규 입원.',
    '입원 정보조사 중 산모가 “아까부터 배가 뭉치고 아파요”라고 말합니다.', '조사를 중단하고 자궁수축 빈도·통증·태아 움직임을 사정해 즉시 담당에게 보고하고 모니터를 준비한다',
    [['질문을 끝까지 마치고 나서 본다', '조기진통은 즉시 사정·보고가 필요합니다.'], ['물을 마시게 하고 그대로 둔다', '수축 사정과 보고가 우선입니다.'], ['기다리면 괜찮아진다며 안심만 시킨다', '조기진통 악화 위험이 있습니다.']]));
  T.push(admCase('admission-elderly-pneumonia', '고령 폐렴·신규 입원', 'fever', [[70, 90, 1]], [0.48, 0.52], '호흡기내과', { sys: [128, 150], dia: [72, 86], hr: [94, 114], rr: [22, 28], bt: [38.0, 38.9], spo2: [89, 93] },
    '고령 폐렴', '기침이 나고 숨이 차요… 밥도 잘 못 먹었어요.', '고령, 발열·기침·호흡곤란, 입원 예정.',
    '입원 오리엔테이션 중 환자가 자리에서 일어나려다 휘청거립니다.', '곁에서 지지해 안전하게 앉히고 낙상 위험을 사정해 침상 낮추기·호출벨·보호자 연락을 안내한다',
    [['혼자 걷게 두고 서류를 작성한다', '낙상 고위험 환자입니다.'], ['침대를 높이고 그대로 둔다', '침상을 낮추고 안전 환경을 만들어야 합니다.'], ['화장실을 못 가게만 하고 환경은 그대로 둔다', '안전 환경과 이동 도움이 필요합니다.']]));
  T.push(admCase('admission-postop-transfer', '수술 후 전동·신규 입원', 'postop', [[40, 75, 1]], [0.52, 0.48], '외과', { sys: [122, 140], dia: [72, 86], hr: [84, 100], rr: [18, 22], bt: [36.8, 37.5], spo2: [94, 97] },
    '수술 후 병동 전동', '수술 끝나고 올라왔어요… 배가 좀 아파요.', '수술실에서 병동 전동 후, 수술 부위 통증·배액관 유치.',
    '전동 직후 환자가 “숨쉬기가 답답하고 어지러워요”라고 말합니다.', '침상에서 활력징후·산소포화도·출혈 여부를 즉시 사정하고 담당에게 보고한다',
    [['짐을 정리하라고 하고 나중에 본다', '전동 직후 급성 변화는 즉시 사정이 필요합니다.'], ['물을 마시게 한다', '수술 직후 금식·흡인 위험이 있습니다.'], ['자세를 앉히고 그대로 둔다', '활력징후·산소포화도 확인과 보고가 먼저입니다.']]));
  T.push(admCase('admission-psych', '정신과 신규 입원·불안', 'stable', [[20, 52, 0.65], [53, 68, 0.35]], [0.42, 0.58], '정신건강의학과', { sys: [118, 138], dia: [72, 86], hr: [84, 104], rr: [18, 22], bt: [36.5, 37.2], spo2: [96, 99] },
    '불안·우울·자해 위험 입원', '낯선 병동에 와서… 나갈 수 없는 건가요?', '정신과 신규 입원, 불안·초조, 자해 위험 사정 필요.',
    '입원 안내 중 환자가 “휴대폰도 못 쓰게 합니까?”라며 화를 냅니다.', '병동 규칙과 안전 관리를 차분히 설명하고 환자의 질문·불안을 공감하며 담당에게 알린다',
    [['규칙을 말없이 빼앗는다', '신뢰를 해치고 초조를 키웁니다.'], ['환자를 혼자 두고 나간다', '안전 관찰과 설명이 필요합니다.'], ['“나가고 싶으면 나가세요”라고 말한다', '치료 관계를 해칩니다.']]));
  T.push(admCase('admission-copd', '만성 COPD 악화·신규 입원', 'dyspnea', [[60, 86, 1]], [0.42, 0.58], '호흡기내과', { sys: [128, 148], dia: [74, 88], hr: [90, 108], rr: [22, 28], bt: [36.8, 37.6], spo2: [86, 91] },
    'COPD 악화', '숨이 차고 가래가 많아요… 집에서 혼자 있기 무서워요.', 'COPD 급성 악화, 호흡곤란·객담, 신규 입원.',
    '입원 안내 중 환자가 숨이 더 차며 산소포화도가 86%로 떨어집니다.', '즉시 기좌위로 앉히고 산소 공급을 준비하며 활력징후를 확인해 담당에게 보고한다',
    [['안내를 끝까지 마친다', '호흡곤란 악화는 즉시 대응이 필요합니다.'], ['앙와위로 눕힌다', '호흡곤란을 악화시킵니다.'], ['고유량 산소를 마음대로 최대치로 올린다', 'COPD 환자는 과도한 산소에 주의해야 합니다.']]));
  T.push(admCase('admission-hyperglycemia', '당뇨 고혈당·신규 입원', 'stable', [[40, 78, 1]], [0.5, 0.5], '내분비내과', { sys: [126, 146], dia: [74, 86], hr: [88, 104], rr: [20, 24], bt: [36.8, 37.5], spo2: [95, 98] },
    '고혈당·당뇨 조절', '물을 많이 마시고 소변이 잦아요… 입원해서 혈당 잡아야 한대요.', '당뇨병, 고혈당·다갈·다뇨, 신규 입원.',
    '입원 안내 중 환자가 “어지럽고 속이 메스꺼워요”라며 혈당이 420 mg/dL입니다.', '즉시 눕혀 활력징후와 탈수·호흡 양상을 사정하고 담당에게 보고해 수액·인슐린 처방을 준비한다',
    [['경구약을 임의로 두 배 먹인다', '처방 없는 증량은 위험합니다.'], ['물을 마시지 못하게 한다', '탈수 평가와 수액 처치가 필요합니다.'], ['다음 정기 라운드까지 기다린다', '고혈당 응급 소견일 수 있어 즉시 보고가 필요합니다.']]));
  T.push(admCase('admission-fall-female', '고령 여성 낙상·입원', 'stable', [[78, 95, 1]], [0.72, 0.28], '노인병동', { sys: [142, 162], dia: [74, 88], hr: [72, 90], rr: [16, 20], bt: [36.3, 37.1], spo2: [93, 97] },
    '낙상 후 입원', '욕실에서 넘어졌어요… 다리가 아프고 못 걸어요.', '고령, 낙상 후 입원, 고관절 통증, 낙상 고위험.',
    '입원 안내 중 환자가 혼자 화장실에 가려고 침대에서 일어납니다.', '곁에서 지지해 안전하게 앉히고 호출벨·침상 낮추기·낙상 예방 환경을 확인한다',
    [['빨리 갔다 오라고 혼자 보낸다', '낙상 고위험 환자는 혼자 이동하면 안 됩니다.'], ['침대를 높이고 그대로 둔다', '침상을 낮추고 호출벨을 손 닿는 곳에 둬야 합니다.'], ['화장실을 못 가게만 하고 환경은 그대로 둔다', '안전 환경과 이동 도움이 필요합니다.']]));

  /* 15. 보호 장구 착용 및 폐기물관리 — 추가 8개 (총 10) */
  function isoCase(id, label, cond, ageW, sexP, ward, vSpec, dx, complaint, story, note, emBanner, emOk, emWrongs) {
    return {
      id: id, skill: 15, label: label, cond: cond, ageW: ageW, sexP: sexP, ward: ward,
      vitals: vSpec,
      build: function (rng, c) {
        return {
          complaint: complaint, story: story,
          rxText: who(c) + '. ' + dx + '. 보호 장구를 착용하고 병실 입실·폐기물을 분리배출하세요.',
          emr: { dx: dx, order: '격리실 입실 · 보호 장구 착용 · 폐기물 분리', note: note },
          emergency: makeEm(rng, emBanner, '가장 적절한 대응은?', [emOk[0], emOk[1]], emWrongs)
        };
      }
    };
  }
  T.push(isoCase('iso-peds-rsv', '소아 RSV·접촉주의·보호자', 'isolation', [[1, 6, 0.88], [27, 38, 0.12]], [0.48, 0.52], '소아과 격리병동', { sys: [86, 100], dia: [52, 62], hr: [118, 142], rr: [26, 36], bt: [37.6, 38.5], spo2: [90, 94] },
    'RSV 세기관지염(접촉주의)', '아이가 쌕쌕거리고 기침을 해요… 격리실에 있어야 한다고요?', '영유아, RSV 감염, 접촉주의 격리, 보호자 동반.',
    '접촉주의 · 가운·장갑 착용 · 이번에는 손위생이 핵심',
    '보호자가 “저도 가운을 입어야 하나요?”라고 묻고 아이가 울며 보호자에게 매달립니다.', '보호자에게 가운·장갑 착용과 손위생을 안내하고 아픈 아이를 안정시킬 수 있도록 돕는다',
    [['보호자는 아무것도 안 입어도 된다고 한다', '접촉주의에서는 보호자도 보호 장구·손위생이 필요합니다.'], ['보호자를 내보내고 아이를 혼자 둔다', '보호자 동반·안정이 필요합니다.'], ['장갑을 벗지 않고 다른 병실 아기를 만진다', '교차감염 위험이 큽니다.']]));
  T.push(isoCase('iso-mrsa', 'MRSA·접촉주의 격리', 'isolation', [[40, 82, 1]], [0.48, 0.52], '격리병동', { sys: [122, 142], dia: [74, 86], hr: [80, 98], rr: [18, 22], bt: [37.2, 38.0], spo2: [94, 97] },
    'MRSA 감염(접촉주의)', '수술 부위에서 농이 나고… 격리실로 옮긴다고 들었어요.', '수술 부위 MRSA 감염, 접촉주의 격리.',
    '접촉주의 · 가운·장갑 착용 · 병실 전용 기구 사용',
    '격리실에서 나와 장갑을 벗은 뒤 손위생을 하지 않고 휴대폰을 만집니다.', '즉시 손위생을 하고 장갑·보호 장구 제거 순서를 다시 확인한다',
    [['휴대폰은 깨끗하니 그냥 쓴다', '오염된 손이 점막·기기로 감염을 옮길 수 있습니다.'], ['장갑을 다시 끼고 침상을 정리한다', '손위생 없이 다시 만지면 교차오염이 이어집니다.'], ['보호 장구는 다 벗었으니 손은 씻지 않아도 된다', '장갑 제거 후 반드시 손위생을 합니다.']]));
  T.push(isoCase('iso-cdiff', 'C. difficile·접촉주의', 'isolation', [[60, 88, 1]], [0.55, 0.45], '격리병동', { sys: [122, 142], dia: [70, 84], hr: [82, 100], rr: [18, 22], bt: [37.4, 38.2], spo2: [94, 97] },
    'C. difficile 장염(접촉주의)', '설사를 계속 해요… 격리실에 가야 한다고요?', '항생제 관련 C. difficile 감염, 잦은 수양성 설사.',
    '접촉주의 · 비누와 물 손위생(알코올 소독제는 포자에 효과 제한) · 장갑·가운',
    '환자가 “소독제로 손만 닦으면 되나요?”라고 묻습니다.', 'C. difficile은 포자에 알코올이 효과가 제한적이라 비누와 물로 손위생을 해야 함을 설명하고 환경 소독을 확인한다',
    [['알코올 손소독제만 쓰면 된다고 한다', 'C. difficile 포자에는 비누와 물 손위생이 필요합니다.'], ['장갑 없이 변을 치운다', '접촉 감염 위험이 큽니다.'], ['격리실 문을 열어 두고 환기를 한다', '접촉주의 격리와 환경 관리를 지켜야 합니다.']]));
  T.push(isoCase('iso-tb', '결핵·공기주의(N95)', 'isolation', [[30, 76, 1]], [0.44, 0.56], '격리병동', { sys: [120, 140], dia: [72, 86], hr: [84, 100], rr: [20, 24], bt: [37.4, 38.2], spo2: [93, 96] },
    '폐결핵(공기주의)', '기침이 오래가고 가래에 피가 섞였어요… 격리실이라는데요?', '폐결핵 의심, 공기주의 격리, N95 마스크 필요.',
    '공기주의 · 음압병실 · N95 마스크 착용 · 환자 이동 시 마스크',
    '의료진이 환자를 들어가기 전 N95 마스크를 착용하지 않고 문을 열려 합니다.', 'N95 마스크를 착용하고 밀착을 확인한 뒤 음압병실 문을 나란히 닫고 들어가도록 안내한다',
    [['그냥 들어가도 된다고 말한다', '공기주의에서는 N95 마스크가 필수입니다.'], ['환자에게 마스크를 벗으라고 한다', '공기 전파를 늘립니다.'], ['문을 열어 둔 채 대화한다', '음압 유지와 문 닫힘이 필요합니다.']]));
  T.push(isoCase('iso-shingles', '대상포진·접촉주의', 'isolation', [[52, 82, 1]], [0.55, 0.45], '격리병동', { sys: [126, 146], dia: [74, 86], hr: [82, 100], rr: [18, 22], bt: [37.0, 37.8], spo2: [95, 98] },
    '대상포진(접촉주의)', '허리 쪽에 물집이 줄지어 나고 아파요… 전염되나요?', '대상포진, 발진·물집·통증, 접촉주의 격리.',
    '접촉주의 · 가운·장갑 착용 · 수포 삼출물 직접 접촉 차단',
    '환자의 수포가 터져 드레싱이 젖어 있습니다.', '장갑·가운을 착용하고 오염된 드레싱을 감염성 폐기물로 처리한 뒤 손위생을 한다',
    [['맨손으로 드레싱을 뗀다', '수포액 접촉으로 수두 전파 위험이 있습니다.'], ['오염 드레싱을 일반 쓰레기통에 버린다', '감염성 폐기물로 분리해야 합니다.'], ['물집을 터뜨려 물로 씻긴다', '전파·2차 감염 위험이 큽니다.']]));
  T.push(isoCase('iso-scabies', '옴·접촉주의', 'isolation', [[18, 60, 0.55], [61, 78, 0.45]], [0.5, 0.5], '격리병동', { sys: [118, 136], dia: [70, 84], hr: [78, 96], rr: [18, 22], bt: [36.6, 37.3], spo2: [96, 99] },
    '옴 감염(접촉주의)', '밤마다 손가락 사이가 너무 가려워요… 격리라고요?', '옴 감염, 손가락 사이·손목 발진, 야간 소양감.',
    '접촉주의 · 장갑·가운 · 속옷·침구 고온 세탁 관리',
    '환자가 “식구들도 같이 갇혀야 하나요?”라고 걱정합니다.', '접촉주의 원칙과 함께 가족의 세탁·동거자 치료 안내가 필요함을 담당 의료진에게 문의하도록 안내한다',
    [['“가족은 아무 상관 없어요”라고 단정한다', '동거자·세탁 관리가 필요합니다.'], ['장갑 없이 침구를 정리한다', '접촉 전파 위험이 있습니다.'], ['격리실에서 나와 다른 환자 침대에 앉는다', '교차감염 위험이 큽니다.']]));
  T.push(isoCase('iso-vre-icu', '중환자실 VRE·접촉주의', 'isolation', [[60, 88, 1]], [0.46, 0.54], '중환자실', { sys: [112, 132], dia: [64, 78], hr: [84, 102], rr: [18, 24], bt: [36.8, 37.6], spo2: [92, 96] },
    'VRE 감염(접촉주의)', '……(중환자실 입원 중, 배뇨 도뇨관 유치)', '중환자실 VRE 보균, 접촉주의 격리, 도뇨관·중심정맥관 유치.',
    '접촉주의 · 가운·장갑 · 전용 청진기·혈압계 · 환경 소독',
    '격리실 전용 청진기를 다른 환자에게 사용하려 합니다.', 'VRE 접촉주의에서는 전용 기구를 사용하고, 타 환자 사용 시 반드시 세척·소독 후 사용해야 함을 안내한다',
    [['그냥 사용해도 된다고 말한다', '교차감염 위험이 큽니다.'], ['장갑만 바꾸고 청진기는 그대로 쓴다', '기구를 통한 전파가 가능합니다.'], ['격리 표지를 떼고 일반 병실로 옮긴다', '의료진 판단 없이 해제할 수 없습니다.']]));
  T.push(isoCase('iso-postop-mrsa', '수술 후 격리·폐기물 분리', 'isolation', [[30, 70, 1]], [0.5, 0.5], '외과', { sys: [120, 140], dia: [72, 86], hr: [80, 98], rr: [18, 22], bt: [37.2, 38.0], spo2: [95, 98] },
    'MRSA 창상감염(접촉주의)', '수술 자리 감염으로 다시 입원했어요… 격리실에서 치료받아요.', 'MRSA 창상감염, 접촉주의, 수술 부위 드레싱 오염.',
    '접촉주의 · 오염 드레싱은 감염성 폐기물 · 날카로운 기구는 손상성 폐기물',
    '드레싱 교환 후 사용한 거즈와 바늘이 섞여 꽂힌 채로 남아 있습니다.', '바늘은 손상성 용기, 오염 거즈는 감염성 폐기물 용기로 분리배출하고 손위생을 한다',
    [['모두 일반 의료폐기물에 버린다', '바늘은 손상성 폐기물로 분리해야 합니다.'], ['바늘을 일반 쓰레기통에 버린다', '찔림손상·감염 위험이 있습니다.'], ['용기 뚜껑을 열어 둔 채 담아 둔다', '폐기물 용기는 적정량에서 닫고 교체합니다.']]));

  /* 16. SpO2 측정과 심전도 모니터 적용 — 추가 8개 (총 10) */
  function monCase(id, label, cond, ageW, sexP, ward, vSpec, dx, complaint, story, emBanner, emOk, emWrongs) {
    return {
      id: id, skill: 16, label: label, cond: cond, ageW: ageW, sexP: sexP, ward: ward,
      vitals: vSpec,
      build: function (rng, c) {
        var hr = c.vitals.hr; var rrInt = Math.round(60 / hr * 10) / 10;
        return {
          complaint: complaint, story: story,
          rxText: who(c) + '. ' + dx + '. 말초산소포화도(SpO2) 측정과 심전도 모니터(EKG)를 적용하세요.',
          emr: { dx: dx, order: 'SpO2 측정 · EKG 모니터 적용', note: 'SpO2 ' + c.vitals.spo2 + '% · RR ' + c.vitals.rr + '회/분 · HR ' + hr + '회/분' },
          overrides: { num: [setNumPatch('심박수 계산', '심전도에서 RR 간격이 ' + rrInt + '초였습니다. 분당 심박수(회/분)는?', hr, 1, '회/분', '60초 ÷ ' + rrInt + '초 ≈ ' + hr + '회/분입니다.')] },
          emergency: makeEm(rng, emBanner, '가장 적절한 대응은?', [emOk[0], emOk[1]], emWrongs)
        };
      }
    };
  }
  T.push(monCase('mon-peds-asthma', '소아 천식 발작·모니터', 'dyspnea', [[5, 12, 0.88], [27, 40, 0.12]], [0.42, 0.58], '소아과', { sys: [98, 112], dia: [58, 68], hr: [118, 142], rr: [28, 38], bt: [36.8, 37.6], spo2: [88, 92] },
    '소아 천식 발작', '숨이 차고 쌕쌕거려요… 말하기도 힘들어요.', '학령기 소아, 천식 발작, 쌕쌕거림·호흡곤란, 보호자 동반.',
    '모니터 적용 중 아이가 보채며 센서를 떼려 하고 SpO2가 88%로 떨어집니다.', '보호자와 함께 아이를 안정시키고 센서를 다시 부착한 뒤 산소 공급·천식 처치를 준비해 담당에게 보고한다',
    [['센서가 방해되니 SpO2 측정을 중단한다', '저산소 평가·모니터링이 필요합니다.'], ['아이를 억지로 누른다', '불안·저산소를 악화시킵니다.'], ['정상이라고 말하고 그대로 둔다', 'SpO2 88%는 저산소로 응급 보고가 필요합니다.']]));
  T.push(monCase('mon-copd-elderly', '고령 COPD·모니터', 'dyspnea', [[66, 88, 1]], [0.42, 0.58], '호흡기내과', { sys: [126, 146], dia: [74, 86], hr: [92, 110], rr: [22, 28], bt: [37.0, 37.8], spo2: [87, 91] },
    'COPD 급성 악화', '가래가 끼고 숨이 차요… 산소포화도를 재야 한다고요?', '고령 COPD 악화, 객담·호흡곤란, SpO2 저하.',
    'SpO2 센서가 84%로 낮게 측정되고 손이 차갑습니다.', '센서 위치와 말초 순환·손 온도를 확인하고 산소 공급을 준비하며 담당에게 보고한다',
    [['수치가 낮으니 센서를 떼어 버린다', '저산소를 놓칠 수 있습니다.'], ['손을 세게 문질러 수치를 올린다', '순환·센서 위치 확인이 먼저입니다.'], ['고유량 산소를 마음대로 10L로 올린다', 'COPD 환자는 과도한 산소에 주의해야 합니다.']]));
  T.push(monCase('mon-postop-hypoxia', '수술 후 저산소·모니터', 'postop', [[35, 60, 0.45], [61, 80, 0.55]], [0.52, 0.48], '외과', { sys: [112, 130], dia: [66, 78], hr: [92, 112], rr: [20, 26], bt: [36.7, 37.4], spo2: [89, 93] },
    '수술 후 저산소증', '수술 마취가 덜 깬 것 같아요… 너무 졸려요.', '수술 후 졸림·저산소, SpO2 저하, 호흡 저하.',
    '모니터에서 SpO2 ' + 89 + '%대, 환자를 깨우기 어렵고 호흡수가 느립니다.', '즉시 기도를 개방하고 산소를 공급하며 응급 지원·의료진을 요청한다',
    [['잠이 부족한 것이라며 불을 끈다', '호흡억제·저산소 응급상태를 놓칠 수 있습니다.'], ['혈압만 재고 기다린다', '기도·산소화가 먼저입니다.'], ['환자를 흔들어 걸어가게 한다', '낙상·심정지 위험이 큽니다.']]));
  T.push(monCase('mon-chest-pain', '흉통·심전도 모니터', 'pain', [[45, 64, 0.45], [65, 84, 0.55]], [0.42, 0.58], '순환기내과', { sys: [136, 158], dia: [78, 92], hr: [92, 112], rr: [20, 24], bt: [36.4, 37.1], spo2: [94, 97] },
    '급성 관상동맥증후군', '가슴이 돌같이 무겁고 왼쪽 어깨까지 아파요.', '흉통·식은땀, 방사통, 심전도 모니터 적용 필요.',
    '심전도 모니터에서 ST 분절이 상승하고 환자가 통증을 8점으로 호소합니다.', '모니터 파형과 활력징후를 확인하고 즉시 담당 의료진에게 보고하며 산소·응급약 준비를 한다',
    [['흉통은 소화불량이라며 관찰만 한다', 'ST 상승은 급성 심근경색을 시사합니다.'], ['환자를 걸어서 이동시킨다', '심부담·부정맥 위험이 큽니다.'], ['모니터 전극을 떼고 기록을 지운다', '파형 보존·보고가 필요합니다.']]));
  T.push(monCase('mon-pregnant-dyspnea', '임신 후기·호흡곤란·모니터', 'dyspnea', [[26, 40, 1]], [1, 0], '산부인과', { sys: [108, 126], dia: [64, 78], hr: [92, 110], rr: [22, 26], bt: [36.6, 37.3], spo2: [93, 96] },
    '임신 34주·호흡곤란', '숨이 차고 가슴이 답답해요… 아기 괜찮을까요?', '임신 34주, 호흡곤란, 빈맥·저산소 경계.',
    '센서를 붙이던 중 산모가 어지러워하며 앙와위에서 더 답답해합니다.', '즉시 좌측위로 돌려 눕히고 산소 공급·태아 움직임을 확인하며 담당에게 보고한다',
    [['앙와위로 계속 눕혀 둔다', '하대정맥 압박으로 어지럼·태아 저산소가 악화됩니다.'], ['일어서서 걷게 한다', '실신·낙상 위험이 큽니다.'], ['SpO2 측정을 중단하고 정상으로 기록한다', '측정과 사정이 필요합니다.']]));
  T.push(monCase('mon-isolation-covid', '격리 환자·SpO2·모니터', 'isolation', [[24, 52, 0.45], [53, 76, 0.55]], [0.48, 0.52], '격리병동', { sys: [122, 142], dia: [74, 86], hr: [94, 112], rr: [22, 28], bt: [37.8, 38.6], spo2: [88, 92] },
    '격리 대상자·저산소증', '기침이 심하고 숨이 차요… 격리실에서 모니터를 단다고요?', '격리 대상자, 발열·기침·저산소, SpO2·EKG 모니터 필요.',
    '격리실에서 모니터 전극을 붙인 뒤 손소독 없이 다른 병실로 나가려 합니다.', '격리실에서 보호 장구를 벗고 손위생을 철저히 한 뒤 다른 병실로 이동한다',
    [['손소독 없이 바로 나가 다른 환자를 본다', '교차감염 위험이 큽니다.'], ['장갑을 낀 채 다른 환자 모니터를 만진다', '오염 전파 위험이 있습니다.'], ['보호 장구를 벗지 않고 다른 병실로 간다', '오염물이 병실 밖으로 퍼집니다.']]));
  T.push(monCase('mon-elderly-afib', '고령 심방세동·모니터', 'stable', [[68, 90, 1]], [0.55, 0.45], '순환기내과', { sys: [128, 148], dia: [70, 84], hr: [118, 150], rr: [18, 24], bt: [36.5, 37.2], spo2: [94, 97] },
    '심방세동(빈맥)', '가슴이 불규칙하게 두근거리고 어지러워요.', '고령, 심방세동, 맥박 불규칙·빈맥·어지럼.',
    '모니터에서 맥박이 불규칙하고 140회/분으로 빠르며 환자가 어지럼을 호소합니다.', '불규칙한 빈맥을 기록하고 활력징후·의식을 확인해 즉시 담당 의료진에게 보고한다',
    [['맥박이 빠른 것은 나이 탓이라며 기록하지 않는다', '빈맥·어지럼은 보고·평가가 필요합니다.'], ['심전도 모니터를 끄고 혈압만 잰다', '리듬 확인과 보고가 필요합니다.'], ['혼자 걷게 한다', '어지럼·실신·낙상 위험이 큽니다.']]));
  T.push(monCase('mon-routine-ward', '입원 환자 정기 모니터', 'stable', [[20, 45, 0.4], [46, 65, 0.35], [66, 82, 0.25]], [0.52, 0.48], '내과', { sys: [114, 134], dia: [70, 84], hr: [68, 92], rr: [16, 20], bt: [36.4, 37.2], spo2: [95, 98] },
    '정기 활력징후·모니터 확인', '오전에 한 번 더 모니터를 단다고 해서요.', '입원 중, 정기 SpO2·EKG 모니터 확인 예정, 안정.',
    '모니터를 붙이자 많이 움직여 파형이 지저분하게 나옵니다.', '대상자에게 움직임을 줄이고 편안히 호흡하도록 설명한 뒤 전극 부착 상태를 확인해 다시 기록한다',
    [['지저분한 파형을 그대로 기록한다', '잡음으로 판독 오류가 생깁니다.'], ['전극을 떼고 측정을 중단한다', '정확한 측정·기록이 필요합니다.'], ['환자를 억지로 누른다', '불편·신뢰 훼손이 큽니다.']]));

  /* 17. 비강 캐뉼라를 이용한 산소요법 — 추가 8개 (총 10) */
  function o2Case(id, label, cond, ageW, sexP, ward, vSpec, dx, complaint, story, flowChoices, hourChoices, emBanner, emOk, emWrongs) {
    return {
      id: id, skill: 17, label: label, cond: cond, ageW: ageW, sexP: sexP, ward: ward,
      vitals: vSpec,
      build: function (rng, c) {
        var flow = pick(rng, flowChoices); var hours = pick(rng, hourChoices);
        var total = flow * 60 * hours; if (Math.abs(total - Math.round(total)) < 1e-9) total = Math.round(total);
        return {
          complaint: complaint, story: story,
          rxText: who(c) + '. ' + dx + '. 비강 캐뉼라로 분당 ' + flow + 'L 산소요법 ' + hours + '시간 처방.',
          emr: { dx: dx, order: 'Nasal cannula O2 ' + flow + 'L/min ' + hours + '시간', note: 'SpO2 ' + c.vitals.spo2 + '% · 목표 포화도 확인' },
          calc: { flow: flow, hours: hours, total: total },
          overrides: { o2: { flow: flow, target: [Math.max(0.8, flow - 0.2), Math.min(5, flow + 0.2)] }, num: [setNumPatch('산소 사용량', flow + 'L/min으로 ' + hours + '시간 동안 산소를 공급하면 총 사용량은 몇 L인가요?', total, 0, 'L', flow + 'L/min × 60분 × ' + hours + '시간 = ' + total + 'L입니다.')] },
          emergency: makeEm(rng, emBanner, '가장 적절한 대응은?', [emOk[0], emOk[1]], emWrongs)
        };
      }
    };
  }
  T.push(o2Case('o2-peds-pneumonia', '소아 폐렴·저산소·비강캐뉼라', 'dyspnea', [[3, 10, 0.86], [27, 40, 0.14]], [0.48, 0.52], '소아과', { sys: [94, 108], dia: [56, 68], hr: [112, 136], rr: [26, 34], bt: [37.8, 38.8], spo2: [88, 92] },
    '소아 폐렴', '숨이 가쁘고 콧날이 벌렁거려요… 산소를 줘야 하나요?', '학령기 소아, 폐렴, 빈호흡·저산소, 보호자 동반.',
    [1, 1.5, 2], [2, 4, 6],
    '산소를 주니 아이가 “코에 끼는 게 싫어요”라며 캐뉼라를 자꾸 뺍니다.', '보호자와 함께 캐뉼라의 필요성을 설명하고 아이를 안정시킨 뒤 다시 고정하고 SpO2를 확인한다',
    [['싫어하면 산소를 끄고 그대로 둔다', '저산소가 악화됩니다.'], ['아이를 억지로 누른다', '불안·저산소를 악화시킵니다.'], ['유량을 마음대로 5L로 올린다', '소아는 처방 유량을 따라야 합니다.']]));
  T.push(o2Case('o2-copd-elderly-target', '고령 COPD·목표 산소', 'dyspnea', [[68, 88, 1]], [0.42, 0.58], '호흡기내과', { sys: [128, 148], dia: [74, 88], hr: [86, 104], rr: [22, 26], bt: [36.8, 37.6], spo2: [86, 90] },
    'COPD 급성 악화', '숨이 차요… 산소를 조금만 틀어 줘야 한다고요?', '고령 COPD, 호흡곤란, 목표 SpO2 88~92%.',
    [1, 1.5, 2], [3, 4, 6],
    '산소를 2L로 틀었더니 SpO2가 98%까지 오르고 환자가 졸려 합니다.', '유량을 낮추고 담당 의료진에게 보고하며 COPD 목표 SpO2(88~92%)를 재확인한다',
    [['숨이 편해 보이니 유량을 더 올린다', 'COPD 환자는 과도한 산소로 이산화탄소 축적 위험이 있습니다.'], ['그대로 두고 자게 냅니다', '졸림은 악화 신호일 수 있어 유량 조절·보고가 필요합니다.'], ['산소를 끄고 아무 일 없다고 한다', '목표에 맞게 유량을 조절하고 보고해야 합니다.']]));
  T.push(o2Case('o2-postop-atelectasis', '수술 후 무기폐·저산소', 'postop', [[40, 62, 0.45], [63, 82, 0.55]], [0.5, 0.5], '외과', { sys: [120, 140], dia: [72, 86], hr: [92, 112], rr: [20, 26], bt: [36.8, 37.5], spo2: [89, 93] },
    '수술 후 무기폐', '수술 후 숨이 차고 가슴이 답답해요.', '수술 후 저산소·무기폐, 얕은 호흡, 가슴 답답함.',
    [2, 2.5, 3], [2, 4, 6],
    '산소 공급 중 환자가 “숨을 깊게 못 쉬겠어요… 아파요”라고 말합니다.', '산소를 유지하며 상체를 올려 주고 수술 부위를 지지해 심호흡·기침을 돕고 담당에게 보고한다',
    [['아프니 숨을 참으라고 한다', '무기폐·폐렴을 악화시킵니다.'], ['산소를 끈다', '저산소가 악화됩니다.'], ['진통제를 임의로 두 배 먹인다', '처방 없는 증량은 위험합니다.']]));
  T.push(o2Case('o2-heart-failure', '심부전·호흡곤란·비강캐뉼라', 'dyspnea', [[64, 88, 1]], [0.52, 0.48], '순환기내과', { sys: [138, 160], dia: [80, 94], hr: [88, 108], rr: [22, 28], bt: [36.5, 37.2], spo2: [90, 94] },
    '급성 심부전', '숨이 차고 누우면 더 답답해요… 산소를 주나요?', '급성 심부전, 폐수포음·호흡곤란, 기좌위 호흡.',
    [2, 3, 4], [2, 4, 6],
    '산소를 틀고 눕혀 주려는데 환자가 “누우면 더 숨이 차요”라고 합니다.', '즉시 상체를 올려 기좌위로 앉히고 산소를 유지하며 활력징후를 확인해 담당에게 보고한다',
    [['편하다며 눕혀 두고 산소만 올린다', '폐부종·호흡곤란이 악화됩니다.'], ['산소를 끄고 물을 마시게 한다', '흡인·저산소 위험이 있습니다.'], ['유량을 6L로 마음대로 올린다', '처방 유량과 의료진 확인이 필요합니다.']]));
  T.push(o2Case('o2-pregnant-pneumonia', '임신 중 폐렴·산소요법', 'dyspnea', [[24, 40, 1]], [1, 0], '산부인과', { sys: [110, 128], dia: [64, 78], hr: [96, 114], rr: [22, 28], bt: [37.8, 38.6], spo2: [90, 94] },
    '임신 중 폐렴', '기침이 나고 숨이 차요… 아기한테 영향 없을까요?', '임신 30주, 폐렴, 호흡곤란·저산소, 태아 저산소 주의.',
    [2, 2.5, 3], [2, 4, 6],
    '산소 캐뉼라를 붙이던 중 산모가 “배가 뭉치는 것 같아요”라고 말합니다.', '산모를 좌측위로 돕고 산소를 유지하며 자궁수축·태아 상태를 확인해 담당에게 즉시 보고한다',
    [['배가 뭉치는 것은 정상이라며 산소만 끈다', '조기진통·태아 저산소 평가가 필요합니다.'], ['앙와위로 눕혀 둔다', '하대정맥 압박으로 저산소가 악화됩니다.'], ['유량을 5L로 마음대로 올린다', '처방 유량을 따라야 합니다.']]));
  T.push(o2Case('o2-outpatient-mild', '외래 경한 저산소·산소요법', 'dyspnea', [[20, 55, 0.6], [56, 76, 0.4]], [0.55, 0.45], '외래', { sys: [120, 140], dia: [72, 86], hr: [86, 102], rr: [20, 24], bt: [36.8, 37.6], spo2: [91, 94] },
    '경한 저산소(외래)', '가끔 숨이 차고 기침이 나요… 외래에서 산소를 틀어 준다고요?', '외래 내원, 경한 호흡곤란·저산소, 비강캐뉼라 처방.',
    [1, 2, 3], [1, 2, 4],
    '산소를 틀고 10분 뒤 환자가 “코가 건조하고 아파요”라고 말합니다.', '코 건조를 완화하도록 유량·캐뉼라 위치를 확인하고 필요 시 가습·연고 등 담당과 상의해 조치한다',
    [['참으라고 하고 유량을 더 올린다', '점막 손상·불편이 커집니다.'], ['산소를 꺼 버린다', '처방된 산소요법을 임의로 중단하면 안 됩니다.'], ['캐뉼라를 입으로 물게 한다', '비강 캐뉼라 적용 방법이 아닙니다.']]));
  T.push(o2Case('o2-palliative', '완화의료·산소요법', 'dyspnea', [[68, 92, 1]], [0.55, 0.45], '완화의료병동', { sys: [104, 126], dia: [58, 74], hr: [84, 104], rr: [22, 30], bt: [36.3, 37.0], spo2: [88, 92] },
    '말기 질환·호흡곤란', '숨이 차서 편히 못 있겠어요… 조금이라도 편하게 해 주세요.', '말기 질환, 호흡곤란, 완화 목적 산소요법 예정.',
    [1, 2, 3], [2, 4, 6],
    '가족이 “산소를 껐다 켰다 하면 안 되나요?”라고 묻습니다.', '지속적인 산소 공급이 편안함에 도움이 됨을 설명하고 환자의 호흡·불편감을 관찰해 담당과 계획을 상의한다',
    [['기분에 따라 껐다 켰다 하라고 한다', '일관된 산소 공급이 편안함을 돕습니다.'], ['유량을 마음대로 최대로 올린다', '처방 유량과 의료진 판단이 필요합니다.'], ['산소를 끄고 그냥 두라고 한다', '호흡곤란 완화 목적의 처방입니다.']]));
  T.push(o2Case('o2-child-asthma', '소아 천식·산소요법', 'dyspnea', [[6, 12, 0.88], [27, 40, 0.12]], [0.42, 0.58], '소아과', { sys: [98, 112], dia: [58, 70], hr: [112, 136], rr: [26, 34], bt: [36.8, 37.5], spo2: [89, 93] },
    '소아 천식 발작', '숨이 차고 쌕쌕거려요… 산소를 줘야 하나요?', '학령기 소아, 천식 발작, 호흡곤란·저산소, 보호자 동반.',
    [1, 2, 3], [1, 2, 4],
    '산소를 주던 중 아이가 “더 숨이 안 쉬어져요”라고 하며 말을 짧게 합니다.', '즉시 담당 의료진을 부르고 기좌위로 돕고 산소를 유지하며 호흡·SpO2를 재확인한다',
    [['아이를 달래면 괜찮아진다며 기다린다', '호흡부전으로 진행할 수 있습니다.'], ['산소를 끄고 물을 마시게 한다', '흡인·저산소 위험이 큽니다.'], ['유량을 10L로 마음대로 올린다', '소아 처방 유량을 따라야 합니다.']]));

  /* 18. 기관 내 흡인 — 추가 8개 (총 10) */
  function sucCase(id, label, cond, ageW, sexP, ward, vSpec, dx, complaint, story, emBanner, emOk, emWrongs) {
    return {
      id: id, skill: 18, label: label, cond: cond, ageW: ageW, sexP: sexP, ward: ward,
      vitals: vSpec,
      build: function (rng, c) {
        return {
          complaint: complaint, story: story,
          rxText: who(c) + '. ' + dx + '. 분비물이 많고 SpO2가 ' + c.vitals.spo2 + '%로 떨어져 기관 내 흡인이 필요합니다.',
          emr: { dx: dx, order: 'Endotracheal suction PRN', note: 'SpO2 ' + c.vitals.spo2 + '% · 흡인 전 100% 산소화 · 10~15초 이내' },
          emergency: makeEm(rng, emBanner, '가장 적절한 조치는?', [emOk[0], emOk[1]], emWrongs)
        };
      }
    };
  }
  T.push(sucCase('suction-peds-pneumonia', '소아 기관삽관·분비물·흡인', 'dyspnea', [[2, 10, 0.88], [27, 40, 0.12]], [0.48, 0.52], '소아중환자실', { sys: [96, 110], dia: [56, 68], hr: [118, 142], rr: [26, 34], bt: [37.6, 38.6], spo2: [88, 92] },
    '소아 중증 폐렴·기관삽관', '……(기관삽관 중, 가래 소리와 함께 SpO2 저하)', '학령기 소아, 기관삽관 중, 분비물·저산소.',
    '흡인 중 아이의 SpO2가 84%로 떨어지고 맥박이 느려집니다.', '흡인을 즉시 중단하고 100% 산소로 재산소화한 뒤 활력징후를 확인·보고한다',
    [['더 세게 오래 흡인한다', '저산소·서맥을 악화시킵니다.'], ['아이를 옆으로 돌리고 계속 흡인한다', '즉시 중단·산소화가 우선입니다.'], ['산소를 끄고 반복 흡인한다', '저산소를 악화시킵니다.']]));
  T.push(sucCase('suction-postop-atelectasis', '수술 후 기관삽관·분비물', 'postop', [[44, 66, 0.45], [67, 82, 0.55]], [0.48, 0.52], '중환자실', { sys: [122, 142], dia: [72, 86], hr: [92, 112], rr: [22, 28], bt: [37.0, 37.8], spo2: [88, 92] },
    '수술 후 무기폐·기관삽관', '……(수술 후 기관삽관 중, 가래가 끼어 답답해함)', '수술 후 기관삽관, 분비물·무기폐, 저산소.',
    '흡인 후에도 호흡음이 거칠고 SpO2가 잘 오르지 않습니다.', '산소화 상태와 기도 위치를 확인하고 담당 의료진에게 보고해 추가 처치를 상의한다',
    [['흡인을 반복해서 계속한다', '점막 손상·저산소를 악화시킵니다.'], ['그냥 두고 다음 시간에 다시 본다', '저산소·무기폐 악화 위험이 있습니다.'], ['산소를 끈다', '저산소가 악화됩니다.']]));
  T.push(sucCase('suction-stroke-elderly', '고령 뇌졸중·기관삽관·흡인', 'dyspnea', [[70, 90, 1]], [0.5, 0.5], '중환자실', { sys: [132, 152], dia: [74, 88], hr: [84, 102], rr: [22, 28], bt: [37.0, 37.8], spo2: [88, 92] },
    '뇌졸중·기관삽관', '……(의식 저하, 기관삽관 중, 분비물로 그르렁거림)', '고령 뇌졸중, 기관삽관, 분비물 많음·저산소.',
    '흡인 중 환자의 혈압이 150/96으로 올라가고 얼굴이 붉어집니다.', '흡인을 중단하고 산소화하며 활력징후를 확인한 뒤 담당에게 보고한다',
    [['혈압이 높으니 흡인을 더 오래 한다', '저산소·뇌압 상승을 악화시킵니다.'], ['아무 일 없다며 계속 흡인한다', '즉시 중단·사정이 필요합니다.'], ['진정제를 임의로 투여한다', '처방 없는 투약은 금합니다.']]));
  T.push(sucCase('suction-trauma-icu', '외상 환자·기관삽관·흡인', 'dyspnea', [[20, 55, 1]], [0.38, 0.62], '중환자실', { sys: [128, 148], dia: [76, 90], hr: [102, 122], rr: [24, 30], bt: [36.8, 37.8], spo2: [87, 91] },
    '외상 후 기관삽관', '……(기관삽관 중, 혈성 분비물이 나옴)', '외상 후 기관삽관, 혈성 분비물·저산소.',
    '흡인 후 분비물이 선홍색 피로 다량 나옵니다.', '흡인을 최소화하고 산소화한 뒤 출혈 양을 확인해 즉시 의료진에게 보고한다',
    [['피가 나오니 더 깊이 세게 흡인한다', '기도 점막·출혈을 악화시킵니다.'], ['피가 멈춘 척 기록을 지운다', '보고와 기록이 필수입니다.'], ['물을 기관 내에 넣어 씻어낸다', '흡인·감염·저산소 위험이 있습니다.']]));
  T.push(sucCase('suction-copd-secretions', '고령 COPD·기관삽관·객담', 'dyspnea', [[60, 86, 1]], [0.42, 0.58], '중환자실', { sys: [126, 146], dia: [74, 86], hr: [92, 110], rr: [24, 30], bt: [37.4, 38.2], spo2: [88, 92] },
    'COPD 악화·기관삽관', '……(기관삽관 중, 점성 가래가 끼어 있음)', '고령 COPD, 기관삽관, 점성 분비물·저산소.',
    '흡인 중 환자가 기침을 심하게 하고 SpO2가 86%로 떨어집니다.', '즉시 흡인을 중단하고 100% 산소로 재산소화한 뒤 활력징후를 확인·보고한다',
    [['기침이 나오니 더 깊이 흡인한다', '저산소·기도 손상을 악화시킵니다.'], ['흡인을 계속하며 산소는 그대로 둔다', '중단·산소화가 먼저입니다.'], ['환자를 눕히고 흡인한다', '기도 분비물 흡인·저산소 위험이 커집니다.']]));
  T.push(sucCase('suction-head-injury', '두부손상·기관삽관·흡인', 'neuro', [[20, 60, 1]], [0.35, 0.65], '신경외과 중환자실', { sys: [140, 160], dia: [76, 90], hr: [70, 88], rr: [22, 28], bt: [37.0, 37.8], spo2: [89, 93] },
    '두부손상·기관삽관', '……(의식 저하, 기관삽관 중, 분비물로 그르렁거림)', '두부손상, 기관삽관, 분비물·저산소.',
    '흡인 중 환자의 동공이 확대되고 혈압이 160/90으로 상승합니다.', '흡인을 즉시 중단하고 산소화하며 두개내압 상승 가능성을 담당 의료진에게 즉시 보고한다',
    [['두개내압이 높으니 더 오래 흡인한다', '뇌압을 더욱 상승시킵니다.'], ['그대로 두고 다음 라운드에 보고한다', '즉시 보고가 필요한 응급 소견입니다.'], ['진정제를 임의로 투여한다', '처방 없는 투약은 금합니다.']]));
  T.push(sucCase('suction-palliative', '완화의료·분비물·흡인', 'dyspnea', [[60, 90, 1]], [0.55, 0.45], '완화의료병동', { sys: [104, 124], dia: [58, 72], hr: [88, 106], rr: [22, 30], bt: [36.4, 37.1], spo2: [88, 92] },
    '말기 질환·분비물', '……(말기 질환, 기관절개·분비물로 힘들어함)', '말기 질환, 분비물 많음, 불편감·저산소.',
    '흡인 전 가족이 “흡인하면 힘들어하니 그냥 두면 안 되나요?”라고 묻습니다.', '흡인의 목적과 불편 최소화 방법을 설명하고 환자의 편안함을 우선으로 담당 의료진과 계획을 상의한다',
    [['가족 말대로 흡인을 전혀 하지 않는다', '불편·기도 폐색이 악화될 수 있습니다.'], ['설명 없이 강하게 흡인한다', '통증·손상·불편을 키웁니다.'], ['흡인은 매번 30초 이상 길게 한다', '저산소·손상 위험이 커 10~15초 이내로 해야 합니다.']]));
  T.push(sucCase('suction-neuro-seizure', '신경계 환자·기관삽관·분비물', 'neuro', [[30, 70, 1]], [0.48, 0.52], '중환자실', { sys: [134, 154], dia: [76, 90], hr: [80, 100], rr: [22, 28], bt: [37.0, 37.8], spo2: [88, 92] },
    '간질지속상태·기관삽관', '……(경련 후 의식 저하, 기관삽관 중, 분비물 많음)', '간질 후 기관삽관, 분비물·저산소.',
    '흡인 중 환자가 갑자기 경련을 일으킵니다.', '흡인을 즉시 중단하고 산소를 유지하며 침대 난간·안전을 확보하고 즉시 담당 의료진을 호출한다',
    [['경련 중에도 흡인을 계속한다', '기도 손상·저산소·흡인 위험이 큽니다.'], ['환자를 억지로 누른다', '골절·손상 위험이 있습니다.'], ['입에 손가락을 넣는다', '물림·손상 위험이 있습니다.']]));

  /* 19. 기관절개관 관리 — 추가 8개 (총 10) */
  function trachCase(id, label, cond, ageW, sexP, ward, vSpec, dx, complaint, story, emBanner, emOk, emWrongs) {
    return {
      id: id, skill: 19, label: label, cond: cond, ageW: ageW, sexP: sexP, ward: ward,
      vitals: vSpec,
      build: function (rng, c) {
        return {
          complaint: complaint, story: story,
          rxText: who(c) + '. ' + dx + '. 기관절개관 유치 중. 내관 교환과 기관절개 주변 소독·드레싱을 시행하세요.',
          emr: { dx: dx, order: 'Tracheostomy care · 내관 교환 · 주변 드레싱', note: '분비물 많음 · 커프 압력·고정끈 확인' },
          emergency: makeEm(rng, emBanner, '가장 먼저 해야 할 간호는?', [emOk[0], emOk[1]], emWrongs)
        };
      }
    };
  }
  T.push(trachCase('trach-stroke-elderly', '고령 뇌졸중·기관절개관', 'dyspnea', [[62, 86, 1]], [0.48, 0.52], '신경과', { sys: [130, 150], dia: [74, 86], hr: [80, 98], rr: [20, 26], bt: [37.0, 37.8], spo2: [92, 96] },
    '뇌졸중·기관절개관', '목 주위가 축축하고 답답해요… 드레싱을 갈아야 하나요?', '고령 뇌졸중, 기관절개관 유치, 분비물·발적.',
    '기관절개관 주변이 붉어지고 누런 삼출물이 보입니다.', '소독 후 피부 상태를 기록하고 발적·삼출물을 담당 의료진에게 보고한다',
    [['그냥 드레싱만 덮고 보고하지 않는다', '감염 징후 보고·사정이 필요합니다.'], ['커프에 공기를 최대한 부풀린다', '기관 점막 허혈·손상 위험이 있습니다.'], ['관을 임의로 제거한다', '기도 폐색 위험이 큽니다.']]));
  T.push(trachCase('trach-icu-postop', '수술 후 중환자실·기관절개관', 'dyspnea', [[45, 72, 0.5], [73, 86, 0.5]], [0.45, 0.55], '중환자실', { sys: [128, 148], dia: [76, 88], hr: [90, 108], rr: [22, 28], bt: [37.2, 38.0], spo2: [91, 95] },
    '수술 후 기관절개관', '……(기관절개관 유치 중, 분비물로 그르렁거림)', '수술 후 기관절개관, 분비물 많음.',
    '내관을 빼려는 순간 환자가 숨을 못 쉬며 입술이 파래집니다.', '즉시 내관을 제거하고 흡인·산소화하며 응급 지원과 의료진을 요청한다',
    [['천천히 소독부터 다시 한다', '기도 확보가 최우선입니다.'], ['환자가 진정될 때까지 기다린다', '치명적인 저산소로 진행할 수 있습니다.'], ['내관을 다시 밀어 넣어 막힌 분비물을 밀어낸다', '기도 손상·폐색 악화 위험이 있습니다.']]));
  T.push(trachCase('trach-peds', '소아 기관절개관·보호자', 'dyspnea', [[5, 12, 0.86], [27, 40, 0.14]], [0.46, 0.54], '소아과', { sys: [92, 106], dia: [56, 66], hr: [100, 120], rr: [22, 28], bt: [37.0, 37.8], spo2: [92, 96] },
    '소아 기관절개관', '아이 목에 관이 있어요… 드레싱을 어떻게 하나요?', '학령기 소아, 기관절개관 유치, 보호자 동반.',
    '드레싱 교환 중 아이가 울며 고개를 움직여 관이 당겨집니다.', '보호자와 함께 아이를 안정시키고 고개를 중립으로 유지하도록 도운 뒤 천천히 시술한다',
    [['아이를 억지로 누르고 빠르게 한다', '관 이탈·기도 손상 위험이 큽니다.'], ['울면 그만두고 다음으로 미룬다', '안정과 협조를 얻어 시행해야 합니다.'], ['관 고정을 느슨하게 풀어 둔다', '관 이탈 위험이 큽니다.']]));
  T.push(trachCase('trach-aspiration-care', '기관절개관·흡인 필요', 'dyspnea', [[45, 78, 1]], [0.45, 0.55], '호흡기내과', { sys: [128, 148], dia: [74, 88], hr: [92, 110], rr: [22, 28], bt: [37.2, 38.0], spo2: [90, 94] },
    '기관절개관·분비물', '목에서 가래가 끼는 소리가 나요… 답답해요.', '기관절개관 유치, 객담·호흡음, SpO2 저하.',
    '흡인 중 SpO2가 84%로 떨어지고 맥박이 느려집니다.', '흡인을 즉시 중단하고 100% 산소로 재산소화한 뒤 활력징후를 확인·보고한다',
    [['더 오래 세게 흡인한다', '저산소·서맥을 악화시킵니다.'], ['산소를 끄고 반복 흡인한다', '저산소를 악화시킵니다.'], ['그대로 두고 관찰한다', '즉시 중단·산소화가 우선입니다.']]));
  T.push(trachCase('trach-humidification', '기관절개관·가습·막힘', 'dyspnea', [[40, 76, 1]], [0.48, 0.52], '호흡기내과', { sys: [124, 144], dia: [72, 86], hr: [86, 102], rr: [20, 26], bt: [37.0, 37.8], spo2: [91, 95] },
    '기관절개관·점성 객담', '가래가 너무 끈적해서 잘 안 나와요…', '기관절개관 유치, 객담 점성, 가습 부족 의심.',
    '내관 안에 끈적한 분비물이 말라붙어 공기 통과가 어려워 보입니다.', '가습·수분 공급 상태를 확인하고 내관 교환·흡인을 시행한 뒤 막힘 재발 여부를 관찰·보고한다',
    [['마른 거즈로만 닦고 그대로 둔다', '기도 폐색 위험이 있습니다.'], ['관을 물로 씻어 다시 끼운다', '흡인·감염 위험이 있습니다.'], ['가습을 끄고 건조하게 유지한다', '분비물이 더 굳어 막힙니다.']]));
  T.push(trachCase('trach-cuff-leak', '기관절개관·커프 공기 누출', 'dyspnea', [[52, 82, 1]], [0.46, 0.54], '호흡기내과', { sys: [128, 148], dia: [74, 86], hr: [86, 104], rr: [20, 26], bt: [37.0, 37.8], spo2: [91, 95] },
    '기관절개관·공기 누출', '말할 때 공기가 새는 소리가 나고 숨이 차요.', '기관절개관 유치, 커프 주변 공기 누출, SpO2 저하.',
    '기관절개관 커프 주변에서 “쌕쌕” 공기 새는 소리가 나고 SpO2가 떨어집니다.', '커프 압력과 관 위치를 확인하고 흡인·산소 공급 후 담당에게 보고한다',
    [['커프에 공기를 최대한 부풀린다', '과도한 커프 압력은 기관 점막 허혈을 일으킵니다.'], ['드레싱만 갈고 그대로 둔다', '공기 누출·저산소는 즉시 사정해야 합니다.'], ['관을 임의로 완전히 제거한다', '기도가 막힐 수 있습니다.']]));
  T.push(trachCase('trach-home-education', '퇴원 전·기관절개관 자가관리 교육', 'stable', [[40, 70, 1]], [0.5, 0.5], '재활의학과', { sys: [120, 138], dia: [72, 84], hr: [70, 88], rr: [18, 22], bt: [36.6, 37.3], spo2: [95, 98] },
    '기관절개관 유치·퇴원 준비', '집에서도 관을 관리해야 하는데… 너무 막막해요.', '기관절개관 유치, 퇴원 전 자가관리 교육 중.',
    '환자가 “집에서 흡인은 어떻게 하나요?”라고 묻습니다.', '흡인 절차·깊이·시간·응급 시 연락처를 단계적으로 교육하고 시범 후 환자가 직접 수행하도록 확인한다',
    [['“집에서 알아서 하세요”라고 말한다', '퇴원 전 교육과 확인이 필요합니다.'], ['흡인은 깊게 오래 하라고만 한다', '10~15초 이내·필요 시만 흡인하도록 교육해야 합니다.'], ['응급 연락처를 알려 주지 않는다', '기도 폐색 등 응급 대처 안내가 필요합니다.']]));
  T.push(trachCase('trach-bleeding', '기관절개관·출혈', 'dyspnea', [[50, 82, 1]], [0.45, 0.55], '호흡기내과', { sys: [132, 152], dia: [76, 90], hr: [96, 116], rr: [20, 26], bt: [37.0, 37.8], spo2: [90, 94] },
    '기관절개관·기관 출혈', '기침하면 피가 섞인 가래가 나와요…', '기관절개관 유치, 혈성 분비물, 출혈 의심.',
    '흡인 후 분비물이 선홍색 피로 다량 나옵니다.', '흡인을 최소화하고 산소화한 뒤 출혈 양을 확인해 즉시 의료진에게 보고한다',
    [['피가 나오니 더 깊이 세게 흡인한다', '출혈을 악화시킵니다.'], ['물을 관 안에 넣어 씻어낸다', '흡인·감염·저산소 위험이 있습니다.'], ['기록 없이 지나간다', '보고와 기록이 필수입니다.']]));

  /* 20. 기본 심폐소생술 및 제세동기 적용 — 추가 8개 (총 10) */
  function cprCase(id, label, cond, ageW, sexP, ward, vSpec, dx, complaint, story, emBanner, emOk, emWrongs) {
    return {
      id: id, skill: 20, label: label, cond: cond, ageW: ageW, sexP: sexP, ward: ward,
      vitals: vSpec,
      build: function (rng, c) {
        return {
          complaint: complaint, story: story,
          rxText: who(c) + '. ' + dx + '. 기본 심폐소생술(BLS)을 시행하고 AED를 적용하세요.',
          emr: { dx: dx, order: 'CPR 즉시 시작 · AED 적용 · 2분마다 리듬 확인', note: '가슴압박 100~120회/분 · 깊이 5~6cm · 강한 압박' },
          emergency: makeEm(rng, emBanner, '가장 적절한 조치는?', [emOk[0], emOk[1]], emWrongs)
        };
      }
    };
  }
  T.push(cprCase('cpr-peds-arrest', '소아 심정지·보호자 동반', 'arrest', [[1, 10, 0.88], [27, 40, 0.12]], [0.48, 0.52], '소아과', { sys: [0, 0], dia: [0, 0], hr: [0, 0], rr: [0, 0], bt: [36.2, 36.9], spo2: [0, 0] },
    '소아 심정지', '……(의식 없음, 호흡 없음, 반응 없음)', '소아, 의식·호흡·맥박 없음, 보호자 동반, 즉시 CPR 필요.',
    '가슴압박 중 보호자가 “제발 살려 주세요!”라며 아이를 안으려 합니다.', '보호자를 부드럽게 멈추고 도움을 요청할 사람을 지정하며 CPR을 중단하지 않고 계속한다',
    [['보호자에게 아이를 안기게 하고 CPR을 멈춘다', 'CPR 중단은 관류를 크게 떨어뜨립니다.'], ['보호자를 밀어내고 설명하지 않는다', '보호자 협조와 안전을 위해 설명·역할 지정이 필요합니다.'], ['AED를 붙이지 않고 기다린다', '즉시 CPR과 AED 적용이 필요합니다.']]));
  T.push(cprCase('cpr-elderly-ward', '고령 병실 심정지', 'arrest', [[70, 92, 1]], [0.55, 0.45], '노인병동', { sys: [0, 0], dia: [0, 0], hr: [0, 0], rr: [0, 0], bt: [36.0, 36.8], spo2: [0, 0] },
    '고령 심정지', '……(병실 침상에서 반응 없음, 호흡 없음)', '고령, 병실에서 심정지 발견, 청색증.',
    '가슴압박 중 갈비뼈 부러지는 소리가 들립니다.', '압박 위치와 깊이를 확인한 뒤 중단하지 말고 계속 시행하며 응급 지원을 유지한다',
    [['소리가 났으니 압박을 완전히 멈춘다', '중단하면 관류가 크게 떨어집니다.'], ['압박 깊이를 2cm로 줄인다', '효과적인 관류에 충분하지 않습니다.'], ['환자를 흔들어 깨우고 앉힌다', '심정지 환자는 즉시 CPR을 유지해야 합니다.']]));
  T.push(cprCase('cpr-drowning', '익수 후 심정지·구조', 'arrest', [[5, 25, 0.75], [26, 50, 0.25]], [0.4, 0.6], '응급실', { sys: [0, 0], dia: [0, 0], hr: [0, 0], rr: [0, 0], bt: [34.2, 35.4], spo2: [0, 0] },
    '익수 후 심정지', '……(물에서 구조됨, 의식·호흡 없음)', '익수 후 심정지, 저체온, 젖은 옷.',
    '구조 직후 환자의 옷이 젖어 있고 체온이 낮습니다.', '젖은 옷을 제거하고 보온을 하면서 가슴압박·인공호흡·AED 적용을 계속한다',
    [['체온이 낮으니 CPR을 멈추고 말린다', '익수 심정지는 즉시 CPR과 AED 적용이 필요합니다.'], ['물을 뱉어내게 하느라 2분간 기다린다', 'CPR 중단 시간을 늘리면 안 됩니다.'], ['제세동기는 이용하지 않는다', 'AED 적용과 리듬 확인이 필요합니다.']]));
  T.push(cprCase('cpr-drug-overdose', '약물 과다복용·심정지', 'arrest', [[20, 45, 0.75], [46, 60, 0.25]], [0.42, 0.58], '응급실', { sys: [0, 0], dia: [0, 0], hr: [0, 0], rr: [0, 0], bt: [36.2, 36.9], spo2: [0, 0] },
    '약물 과다복용·심정지', '……(약병 옆에 쓰러져 반응 없음, 호흡 없음)', '약물 과다복용 의심, 심정지, 응급실.',
    'CPR 중 환자의 입가에 약 알약 조각과 거품이 보입니다.', '기도를 확인하고 흡인 예방을 위해 머리를 옆으로 돌려 분비물을 제거한 뒤 CPR을 계속한다',
    [['약을 억지로 삼키게 한다', '기도 폐색·흡인 위험이 있습니다.'], ['입에 손을 넣어 깊숙이 쓸어낸다', '구토·손상·흡인 위험이 큽니다.'], ['약물 때문이라며 CPR을 멈춘다', '심정지는 즉시 CPR을 유지해야 합니다.']]));
  T.push(cprCase('cpr-pregnant', '임신 후기 심정지', 'arrest', [[24, 40, 1]], [1, 0], '산부인과', { sys: [0, 0], dia: [0, 0], hr: [0, 0], rr: [0, 0], bt: [36.2, 36.9], spo2: [0, 0] },
    '임신 후기 심정지', '……(임신부, 의식·호흡 없음)', '임신 34주, 심정지, 즉시 CPR 및 태아 보호 필요.',
    '임신 후기 심정지 환자를 가슴압박하는 중입니다.', '가슴압박을 유지하면서 자궁 좌측 이동(손으로 자궁을 왼쪽으로 밀기)을 하고 즉시 응급팀·산부인과를 호출한다',
    [['환자를 옆으로 눕히고 가슴압박을 한다', '가슴압박은 바로 누운 자세에서 시행해야 합니다.'], ['임신 때문이라며 CPR을 멈춘다', 'CPR은 계속 유지해야 합니다.'], ['제세동기를 사용하지 않는다', '임신부도 동일하게 제세동·CPR을 시행합니다.']]));
  T.push(cprCase('cpr-hypothermia', '저체온·심정지', 'arrest', [[40, 70, 1]], [0.6, 0.4], '응급실', { sys: [0, 0], dia: [0, 0], hr: [0, 0], rr: [0, 0], bt: [28.4, 31.0], spo2: [0, 0] },
    '저체온·심정지', '……(한파에 노출된 채 쓰러져 있음, 반응 없음)', '저체온증, 심정지, 체온 30℃ 이하.',
    '체온을 재니 29℃이고 피부가 차갑습니다.', '가슴압박과 AED 적용을 계속하면서 젖은 옷을 제거하고 보온·재가온 준비를 하며 의료진에게 보고한다',
    [['체온이 낮으면 심정지가 아니라고 본다', '저체온 심정지도 CPR·제세동 대상입니다.'], ['보온만 하고 CPR을 하지 않는다', '즉시 CPR을 시작해야 합니다.'], ['뜨거운 물에 환자를 담근다', '급성 재가온은 부정맥·화상 위험이 있어 의료진 관리가 필요합니다.']]));
  T.push(cprCase('cpr-sports-collapse', '운동 중 갑자기 쓰러짐', 'arrest', [[14, 40, 0.82], [41, 55, 0.18]], [0.25, 0.75], '심폐소생팀', { sys: [0, 0], dia: [0, 0], hr: [0, 0], rr: [0, 0], bt: [36.2, 36.9], spo2: [0, 0] },
    '운동 중 심정지', '……(운동장에서 갑자기 쓰러짐, 반응 없음)', '운동 중 심정지, 젊은 성인, 즉시 CPR·AED 필요.',
    'AED를 가져오는 동안 옆 사람이 “환자를 흔들어 깨워 보자”고 합니다.', '반응·호흡 확인은 짧게 하고 즉시 가슴압박을 시작하며 AED가 도착하면 바로 적용한다',
    [['흔들어 깨우느라 2분간 CPR을 미룬다', 'CPR 시작 지연은 생존율을 크게 낮춥니다.'], ['AED가 올 때까지 기다리며 구경한다', '즉시 가슴압박을 시작해야 합니다.'], ['물을 먹여 깨워 본다', '흡인 위험이 큽니다.']]));
  T.push(cprCase('cpr-icu-pulseless', '중환자실 무맥성 전기활동', 'arrest', [[50, 82, 1]], [0.45, 0.55], '중환자실', { sys: [0, 0], dia: [0, 0], hr: [0, 0], rr: [0, 0], bt: [36.0, 36.8], spo2: [0, 0] },
    '중환자실 심정지(PEA)', '……(모니터에 파형은 있으나 맥박이 만져지지 않음)', '중환자실, 무맥성 전기활동, 심정지.',
    '모니터에 파형이 보이는데 환자가 반응이 없고 맥박이 만져지지 않습니다.', '10초 이내에 맥박을 확인해 무맥성으로 판단되면 즉시 가슴압박을 시작하고 의료진을 호출한다',
    [['파형이 있으니 심정지가 아니라고 본다', '무맥성 전기활동은 즉시 CPR이 필요한 심정지입니다.'], ['맥박을 1분간 천천히 확인한다', '10초 이내 평가 후 즉시 CPR을 시작해야 합니다.'], ['제세동기를 붙일 필요가 없다고 말한다', '리듬 확인·AED 적용이 필요합니다.']]));

  /* ── 기존 40개 템플릿에도 술기·상황별 나이대·성별 확률 가중치 적용 ── */
  var ORIG_W = {
    'vitals-fever': { ageW: [[5, 11, 0.25], [19, 39, 0.35], [40, 59, 0.2], [60, 82, 0.2]], sexP: [0.55, 0.45] },
    'vitals-hypotension': { ageW: [[56, 86, 1]], sexP: [0.55, 0.45] },
    'po-htn': { ageW: [[40, 59, 0.3], [60, 82, 0.7]], sexP: [0.52, 0.48] },
    'po-cough-pain': { ageW: [[5, 12, 0.25], [20, 44, 0.45], [45, 64, 0.3]], sexP: [0.55, 0.45] },
    'im-lowback': { ageW: [[25, 58, 0.72], [59, 76, 0.28]], sexP: [0.42, 0.58] },
    'im-postop': { ageW: [[30, 55, 0.45], [56, 74, 0.55]], sexP: [0.55, 0.45] },
    'sc-insulin-hyper': { ageW: [[24, 44, 0.25], [45, 64, 0.45], [65, 82, 0.3]], sexP: [0.48, 0.52] },
    'sc-hypo': { ageW: [[45, 64, 0.4], [65, 84, 0.6]], sexP: [0.48, 0.52] },
    'id-ppd': { ageW: [[18, 30, 0.5], [31, 62, 0.5]], sexP: [0.55, 0.45] },
    'id-nervous': { ageW: [[18, 30, 0.45], [31, 64, 0.55]], sexP: [0.55, 0.45] },
    'iv-dehydrated': { ageW: [[20, 45, 0.35], [46, 64, 0.35], [65, 80, 0.3]], sexP: [0.55, 0.45] },
    'iv-vomiting': { ageW: [[18, 39, 0.5], [40, 68, 0.5]], sexP: [0.55, 0.45] },
    'transfusion-anemia': { ageW: [[50, 64, 0.35], [65, 84, 0.65]], sexP: [0.52, 0.48] },
    'transfusion-postop': { ageW: [[35, 58, 0.45], [59, 78, 0.55]], sexP: [0.58, 0.42] },
    'ng-stroke': { ageW: [[58, 84, 1]], sexP: [0.48, 0.52] },
    'ng-rehab': { ageW: [[20, 45, 0.35], [46, 64, 0.35], [65, 78, 0.3]], sexP: [0.45, 0.55] },
    'straight-postop': { ageW: [[28, 48, 0.45], [49, 74, 0.55]], sexP: [0.5, 0.5] },
    'straight-retention-old': { ageW: [[62, 86, 1]], sex: 'M' },
    'indwelling-old': { ageW: [[68, 90, 1]], sexP: [0.52, 0.48] },
    'indwelling-postop': { ageW: [[35, 58, 0.45], [59, 74, 0.55]], sexP: [0.55, 0.45] },
    'enema-3d': { ageW: [[20, 44, 0.35], [45, 64, 0.4], [65, 80, 0.25]], sexP: [0.55, 0.45] },
    'enema-5d': { ageW: [[58, 86, 1]], sexP: [0.58, 0.42] },
    'preop-gallbladder': { ageW: [[24, 45, 0.45], [46, 68, 0.55]], sexP: [0.62, 0.38] },
    'preop-anxiety': { ageW: [[35, 58, 0.45], [59, 80, 0.55]], sexP: [0.55, 0.45] },
    'postop-heamovac': { ageW: [[32, 58, 0.45], [59, 78, 0.55]], sexP: [0.5, 0.5] },
    'postop-appendectomy': { ageW: [[10, 19, 0.35], [20, 40, 0.5], [41, 55, 0.15]], sexP: [0.45, 0.55] },
    'admission-fall': { ageW: [[65, 86, 1]], sexP: [0.62, 0.38] },
    'admission-observe': { ageW: [[18, 39, 0.5], [40, 58, 0.5]], sexP: [0.5, 0.5] },
    'isolation-contact': { ageW: [[24, 55, 0.45], [56, 80, 0.55]], sexP: [0.5, 0.5] },
    'isolation-droplet': { ageW: [[1, 12, 0.2], [18, 45, 0.45], [46, 68, 0.35]], sexP: [0.5, 0.5] },
    'monitor-pneumonia': { ageW: [[40, 64, 0.45], [65, 84, 0.55]], sexP: [0.48, 0.52] },
    'monitor-postop-brady': { ageW: [[30, 58, 0.45], [59, 78, 0.55]], sexP: [0.5, 0.5] },
    'o2-pneumonia': { ageW: [[55, 86, 1]], sexP: [0.48, 0.52] },
    'o2-copd': { ageW: [[60, 86, 1]], sexP: [0.4, 0.6] },
    'suction-intubated': { ageW: [[45, 78, 1]], sexP: [0.45, 0.55] },
    'suction-blood': { ageW: [[25, 68, 1]], sexP: [0.42, 0.58] },
    'trach-routine': { ageW: [[52, 82, 1]], sexP: [0.46, 0.54] },
    'trach-obstruction': { ageW: [[44, 74, 1]], sexP: [0.46, 0.54] },
    'cpr-arrest-er': { ageW: [[45, 78, 1]], sexP: [0.4, 0.6] },
    'cpr-collapse-ward': { ageW: [[55, 88, 1]], sexP: [0.45, 0.55] }
  };
  var SKILL_SEX_DEFAULT = { 1: [0.52, 0.48], 2: [0.52, 0.48], 3: [0.48, 0.52], 4: [0.5, 0.5], 5: [0.55, 0.45], 6: [0.55, 0.45], 7: [0.52, 0.48], 8: [0.5, 0.5], 9: [0.65, 0.35], 10: [0.52, 0.48], 11: [0.55, 0.45], 12: [0.55, 0.45], 13: [0.52, 0.48], 14: [0.55, 0.45], 15: [0.5, 0.5], 16: [0.5, 0.5], 17: [0.5, 0.5], 18: [0.45, 0.55], 19: [0.46, 0.54], 20: [0.42, 0.58] };
  T.forEach(function (t) { var w = ORIG_W[t.id]; if (w) { if (w.ageW) t.ageW = w.ageW; if (w.sex) t.sex = w.sex; if (w.sexP) t.sexP = w.sexP; } });

  function computeFlags(v, cond) {
    return {
      bpHigh: v.sys >= 140 || v.dia >= 90,
      bpLow: v.sys > 0 && (v.sys < 90 || v.dia < 60),
      hrHigh: v.hr > 100,
      hrLow: v.hr > 0 && v.hr < 60,
      rrHigh: v.rr > 20,
      rrLow: v.rr > 0 && v.rr < 12,
      btHigh: v.bt >= 37.5,
      btLow: v.bt > 0 && v.bt < 36.0,
      spo2Low: v.spo2 > 0 && v.spo2 < 95,
      spo2Crit: v.spo2 > 0 && v.spo2 < 90,
      arrest: v.hr === 0 && v.rr === 0
    };
  }

  function pickAge(tpl, rng) {
    if (tpl.ageW && tpl.ageW.length) {
      var total = 0;
      for (var i = 0; i < tpl.ageW.length; i++) total += tpl.ageW[i][2];
      var x = rng() * total, acc = 0;
      for (var j = 0; j < tpl.ageW.length; j++) { acc += tpl.ageW[j][2]; if (x < acc) return ri(rng, tpl.ageW[j][0], tpl.ageW[j][1]); }
      var last = tpl.ageW[tpl.ageW.length - 1]; return ri(rng, last[0], last[1]);
    }
    return ri(rng, tpl.age[0], tpl.age[1]);
  }
  function pickSex(tpl, rng) {
    if (tpl.sex === 'F' || tpl.sex === 'M') return tpl.sex;
    var p = tpl.sexP || (tpl.skill && SKILL_SEX_DEFAULT[tpl.skill]) || [0.5, 0.5];
    return rng() < p[0] ? 'F' : 'M';
  }

  function buildCase(tpl, rng) {
    rng = rng || Math.random;
    var sex = pickSex(tpl, rng);
    var age = pickAge(tpl, rng);
    var name = nameForAge(rng, sex, age);
    var room = roomFor(tpl.ward, rng);
    var regNo = '2026' + ri(rng, 1000, 9999);
    var allergy = (rng() < 0.38) ? pick(rng, ALLERGENS) : '없음';
    var v = {};
    Object.keys(tpl.vitals).forEach(function (k) {
      var r = tpl.vitals[k];
      v[k] = k === 'bt' ? round1(ri(rng, Math.round(r[0] * 10), Math.round(r[1] * 10)) / 10) : ri(rng, r[0], r[1]);
      if (k !== 'bt' && tpl.vitals[k][1] === 0) v[k] = 0;
    });
    var c = {
      id: tpl.id, skill: tpl.skill, label: tpl.label, cond: tpl.cond, med: !!tpl.med,
      patient: { name: name, sex: sex, age: age, room: room, regNo: regNo, allergy: allergy, ageGroup: ageGroupOf(age) },
      vitals: v, flags: computeFlags(v, tpl.cond)
    };
    var built = tpl.build(rng, c);
    Object.keys(built).forEach(function (k) { c[k] = built[k]; });
    if (tpl.med && !tpl.noAllergyEm && allergy !== '없음') c.emergency = allergyEm(c, rng);
    if (!c.emergency) c.emergency = null;
    return c;
  }

  function templatesForSkill(skill) { return T.filter(function (t) { return t.skill === skill; }); }
  function pickTemplate(skill, prevId, rng) {
    rng = rng || Math.random;
    var arr = templatesForSkill(skill);
    if (!arr.length) return null;
    if (prevId && arr.length > 1) {
      var other = arr.filter(function (t) { return t.id !== prevId; });
      if (other.length) arr = other;
    }
    return arr[Math.floor(rng() * arr.length)];
  }
  function buildRandomForSkill(skill, prevId, rng) {
    var tpl = pickTemplate(skill, prevId, rng);
    return tpl ? buildCase(tpl, rng) : null;
  }

  window.NS_OSCE = {
    templates: T,
    count: T.length,
    skills: T.map(function (t) { return t.skill; }).filter(function (v, i, a) { return a.indexOf(v) === i; }),
    templatesForSkill: templatesForSkill,
    countForSkill: function (s) { return templatesForSkill(s).length; },
    buildCase: buildCase,
    pickTemplate: pickTemplate,
    buildRandomForSkill: buildRandomForSkill,
    names: { F: NAMES_F, M: NAMES_M },
    namePools: NAMES_BY_AGE,
    nameFor: nameForAge,
    ageGroup: ageGroupOf,
    weights: ORIG_W,
    pickAge: pickAge,
    pickSex: pickSex,
    allergens: ALLERGENS
  };
})();
