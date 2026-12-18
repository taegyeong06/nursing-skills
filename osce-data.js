/* 핵심기본간호술 20 — 랜덤 OSCE 실전 모의시험 데이터 (v4.0)
   · 술기를 고르면 같은 술기라도 환자·병실·바이탈·처방 수치·알레르기·돌발 상황이 매번 달라집니다.
   · 각 템플릿은 실행 시점에 환자 인적사항/바이탈/처방/시뮬레이터 오버라이드/돌발 질문을 동적으로 만듭니다.
   ※ 프로토콜 제4.1판과 기본간호학 표준 내용을 바탕으로 정리한 연습용 데이터 */
(function () {
  var NAMES_F = ['김서윤', '이하린', '박지우', '최예은', '정수아', '강민지', '조은서', '윤채원', '장다은', '임서아', '한유진', '오지안', '서하윤', '신아린', '권나연', '황수빈'];
  var NAMES_M = ['김도윤', '이준서', '박시우', '최하준', '정우진', '강민재', '조현우', '윤성호', '장태윤', '임재원', '한지훈', '오세진', '서동현', '신영준', '권도현', '황민수'];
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

  function buildCase(tpl, rng) {
    rng = rng || Math.random;
    var sex = tpl.sex || (rng() < 0.5 ? 'F' : 'M');
    var name = pick(rng, sex === 'F' ? NAMES_F : NAMES_M);
    var age = ri(rng, tpl.age[0], tpl.age[1]);
    var room = tpl.ward + ' ' + ri(rng, 3, 9) + '병동 ' + pad2(ri(rng, 1, 36)) + '호';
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
      patient: { name: name, sex: sex, age: age, room: room, regNo: regNo, allergy: allergy },
      vitals: v, flags: computeFlags(v, tpl.cond)
    };
    var built = tpl.build(rng, c);
    Object.keys(built).forEach(function (k) { c[k] = built[k]; });
    // 일부 약물 케이스에서는 알레르기 여부에 따라 돌발 질문이 실제로 바뀜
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
    allergens: ALLERGENS
  };
})();
