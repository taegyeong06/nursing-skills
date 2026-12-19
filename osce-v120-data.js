/* Rnloom v1.2.0 — OSCE 고난도 시나리오 엔진 (osce-v120-data.js)
   · 술기별 고유 고난도 5지선다 풀(30종 × 8문항 = 240문항: 돌발 반응 4 + 임상 판단 함정 4)을
     기존 스토리형 시나리오의 '돌발 반응(event)'과 신규 '임상 판단 함정(judge)' 스텝에 배정합니다.
   · 공통 돌발 이벤트 풀을 11종 → 25종으로 확장합니다.
   · localStorage 'ns.osce.history'에 최근 출제한 시나리오 템플릿·아크·환자 모디파이어·돌발/함정 문제 ID를
     기억해 다음 시험에서 안 나왔던 조합을 우선 출제합니다(anti-repeat).
   ※ 연습용 데이터 · 기본간호학/OSCE 표준 기반. */
(function () {
  'use strict';
  var OS = window.NS_OSCE;
  if (!OS) return;
  var RAW = window.NS_OSCE_V120_RAW || {};
  var HKEY = 'ns.osce.history';
  var COMMON = OS.commonEvents || [];

  function shuffle(arr, rng) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function loadHist() {
    var h = null;
    try { h = JSON.parse(localStorage.getItem(HKEY) || 'null'); } catch (e) { h = null; }
    if (!h || typeof h !== 'object') h = {};
    return {
      event: Array.isArray(h.event) ? h.event : [],
      judge: Array.isArray(h.judge) ? h.judge : [],
      arc: Array.isArray(h.arc) ? h.arc : [],
      mod: Array.isArray(h.mod) ? h.mod : []
    };
  }
  function saveHist(h) {
    try {
      ['event', 'judge', 'arc', 'mod'].forEach(function (k) { if (h[k] && h[k].length > 90) h[k] = h[k].slice(0, 90); });
      localStorage.setItem(HKEY, JSON.stringify(h));
    } catch (e) {}
  }

  /* ── 1. 공통 돌발 이벤트 확장(11 + 14 = 25종) ── */
  OS.eventExtras = [
    { id: 'sudden_bp', acute: true, make: function (call) { return {
      b: '모니터 혈압이 갑자기 84/48 mmHg로 떨어지고 ' + call + '이(가) 창백해지며 어지러워한다.',
      q: '측정 중 급격한 저혈압이 나타났을 때 가장 먼저 할 대처는?',
      ok: ['시술을 중단하고 눕혀 하지 거상·산소 공급을 준비하며 맥박·의식·피부를 사정한 뒤 즉시 보고한다', '급성 저혈압은 쇼크 초기 신호로 중단·체위·사정·보고가 우선입니다.'],
      no: [['\"조금만 참으세요\"라고 하고 빠르게 끝낸다', '쇼크로 진행할 수 있어 즉시 중단해야 합니다.'], ['물을 마시게 하고 앉은 자세로 재측정만 한다', '흡인 위험·실신 위험이 있고 사정·보고가 우선입니다.'], ['혈압계를 바꿔 한 번 더 재고 기록만 남긴다', '환자 안전 조치가 먼저입니다.'], ['진정제를 주어 불안을 줄인다', '약물 투여 전 사정·보고가 필요합니다.']] }; } },
    { id: 'confusion', acute: false, make: function (call) { return {
      b: call + '이(가) 갑자기 \"여기가 어디예요? 오늘 몇 월 며칠이죠?\"라고 물으며 시간·장소를 혼동한다.',
      q: '의식·인지 변화가 갑자기 나타났을 때 올바른 대처는?',
      ok: ['시술을 멈추고 활력징후·혈당·산소포화도·신경학적 상태를 사정하고 낙상 예방 후 즉시 보고한다', '급성 인지 변화는 저혈당·저산소·감염·뇌졸중 등 원인 사정과 보고가 필요합니다.'],
      no: [['\"잊어버리셨네요\"라고 웃어넘기고 시술을 계속한다', '급성 의식 변화는 응급 평가가 필요합니다.'], ['기억력 문제라며 기록하지 않는다', '새로 나타난 혼동은 반드시 사정·기록·보고합니다.'], ['억제대를 적용해 가만히 있게 한다', '원인 사정·안전 확보가 먼저입니다.'], ['진정제를 먹여 잠들게 한다', '원인 평가 전 진정제는 금지입니다.']] }; } },
    { id: 'chest_pain', acute: true, make: function (call) { return {
      b: call + '이(가) 갑자기 \"가슴이 쥐어짜듯 아프고 왼팔이 저려요\"라고 말하며 식은땀을 흘린다.',
      q: '시술 중 흉통·방사통이 나타났을 때 가장 먼저 할 대처는?',
      ok: ['시술을 즉시 중단하고 안정시켜 활력징후·의식을 사정하며 산소 공급과 12유도 심전도를 준비해 담당의에게 즉시 보고한다', '급성 관상동맥증후군 의심 시 중단·안정·산소·ECG·즉시 보고가 원칙입니다.'],
      no: [['흉통은 시술 자세 때문이라며 계속 진행한다', '심근경색·폐색전 등 응급을 놓칩니다.'], ['물을 마시게 하고 30분 뒤 다시 확인한다', '즉시 평가·보고가 필요합니다.'], ['니트로글리세린을 임의로 먹인다', '혈압 확인·처방 없이 투여할 수 없습니다.'], ['환자를 걷게 해 기분 전환을 시킨다', '심부하가 증가해 위험합니다.']] }; } },
    { id: 'high_fever', acute: false, make: function (call) { return {
      b: call + '에게 오한이 들고 체온을 재니 38.9℃였으며 얼굴이 붉다.',
      q: '시술 중 고열·오한이 확인됐을 때 올바른 대처는?',
      ok: ['시술을 잠시 멈추고 보온 상태·활력징후를 사정하고 해열·수분은 처방에 따라 시행하며 담당의에게 보고한다', '고열·오한은 감염 신호로 사정·처방 기반 중재·보고가 필요합니다.'],
      no: [['해열제를 임의로 두 배 용량 먹인다', '처방 확인 없이 투여·증량은 금지입니다.'], ['오한이 들 때 얼음물을 마시게 한다', '오한을 악화시키고 흡인 위험이 있습니다.'], ['발열은 시술 후 흔한 반응이라며 기록하지 않는다', '고열·오한은 기록·보고 대상입니다.'], ['담요를 다 걷어내고 선풍기를 켠다', '오한기에는 보온이 필요합니다.']] }; } },
    { id: 'site_swelling', acute: false, make: function (call) { return {
      b: '시술 부위 주변이 부어오르고 단단하게 만져지며 통증이 점점 심해진다.',
      q: '시술 부위 부종·경결·통증이 진행할 때 올바른 대처는?',
      ok: ['시술을 멈추고 부종 범위·피부색·통증·맥박을 사정해 원인을 확인하고 담당의에게 보고한다', '혈종·침윤·감염·구획증후군 가능성을 사정하고 보고해야 합니다.'],
      no: [['더 세게 마사지해 부종을 흡수시킨다', '혈종·출혈을 악화시킵니다.'], ['온찜질을 하고 그대로 시술을 계속한다', '출혈·염증을 키웁니다.'], ['부종이 생기는 것은 정상이라며 무시한다', '혈종·침윤·감염 신호일 수 있습니다.'], ['진통제만 먹이고 다음 근무에 보고한다', '즉시 사정·보고가 필요합니다.']] }; } },
    { id: 'palpitation', acute: true, make: function (call) { return {
      b: call + '이(가) 갑자기 \"가슴이 두근거리고 어지러워요\"라고 말한다. 맥박 136회/분.',
      q: '시술 중 빈맥과 두근거림을 호소할 때 가장 적절한 대처는?',
      ok: ['시술을 멈추고 맥박·혈압·의식·산소포화도를 사정하며 12유도 심전도를 확보해 즉시 보고한다', '증상 동반 빈맥은 부정맥·저혈압·출혈·공황 등 원인 평가와 보고가 필요합니다.'],
      no: [['두근거림은 긴장 때문이라며 시술을 계속한다', '부정맥·쇼크 신호일 수 있습니다.'], ['물을 마시게 하고 앉혀서 관찰만 한다', '활력징후 사정·보고가 필요합니다.'], ['베타차단제를 임의로 먹인다', '처방 없이 투여할 수 없습니다.'], ['운동을 시켜 맥박을 조절한다', '빈맥을 악화시킵니다.']] }; } },
    { id: 'dysuria', acute: false, make: function (call) { return {
      b: call + '이(가) \"소변 볼 때 따갑고 다 본 것 같지 않아요\"라고 말한다.',
      q: '시술 후 배뇨통·잔뇨감을 호소할 때 올바른 대처는?',
      ok: ['소변량·색·탁도·발열·방광 팽만을 사정하고 수분 섭취를 돕고 보고하며 요검사·배양을 의뢰한다', '배뇨통·잔뇨감은 요로감염·요정체 신호로 사정·보고·검사 의뢰가 필요합니다.'],
      no: [['소변을 참으라고 교육하고 수분을 제한한다', '요로감염·요정체를 악화시킵니다.'], ['물을 전혀 마시지 않게 한다', '수분 섭취가 요로 세정에 도움이 됩니다.'], ['항생제를 임의로 먹인다', '처방과 검사가 필요합니다.'], ['일시적인 증상이라며 기록하지 않는다', '감염·요정체 사정·기록이 필요합니다.']] }; } },
    { id: 'constipation', acute: false, make: function (call) { return {
      b: call + '이(가) \"며칠째 변을 못 봤고 배가 빵빵해요\"라고 말한다. 복부가 팽만되어 있다.',
      q: '시술 중 복부팽만과 배변 곤란을 호소할 때 올바른 대처는?',
      ok: ['복부팽만·장음·통증·구토를 사정하고 수분·식을·활동을 확인해 보고하며 필요 시 배변 처치를 의뢰한다', '복부팽만은 장폐색·변비·전해질 이상 감별이 필요해 사정·보고가 우선입니다.'],
      no: [['하제를 임의로 고용량 먹인다', '장폐색·천공 위험이 있어 처방·평가가 필요합니다.'], ['복부를 세게 주무른다', '통증·손상 위험이 있습니다.'], ['변비는 흔한 일이라며 시술을 계속한다', '장폐색 등 응급 감별이 필요합니다.'], ['물을 전혀 주지 않고 관찰한다', '탈수·변비가 악화됩니다.']] }; } },
    { id: 'wheeze', acute: true, make: function (call) { return {
      b: call + '의 숨에서 \"쌕쌕\" 소리가 들리고 말을 하기 힘들어하며 SpO₂ 91%다.',
      q: '시술 중 천명음·호흡곤란이 나타났을 때 올바른 대처는?',
      ok: ['시술을 즉시 멈추고 반좌위로 앉혀 기도·호흡음을 사정하며 산소 공급을 준비하고 담당의에게 즉시 보고한다', '천명·호흡곤란은 기관지경련·아나필락시스·폐부종 신호로 중단·산소·보고가 필요합니다.'],
      no: [['물을 마시게 하면 좋아진다며 계속 시술한다', '흡인·악화 위험이 있습니다.'], ['숨을 참으라고 하고 시술을 끝낸다', '저산소증이 악화됩니다.'], ['천명음은 노화 때문이라며 관찰만 한다', '급성 호흡곤란은 즉시 평가가 필요합니다.'], ['산소를 고유량으로 임의 적용하고 보고하지 않는다', '사정·보고가 필요합니다.']] }; } },
    { id: 'seizure', acute: true, make: function (call) { return {
      b: call + '이(가) 갑자기 몸을 뻣뻣하게 굳히며 전신 경련을 시작한다.',
      q: '시술 중 경련이 발생했을 때 가장 먼저 할 대처는?',
      ok: ['시술을 중단하고 주변의 위험한 물건을 치운 뒤 머리를 옆으로 두고 기도 유지·산소 공급을 준비하며 즉시 보고·호출한다', '경련 시 해가 되는 억제 대신 안전 확보·기도·산소·의사 호출이 원칙입니다.'],
      no: [['환자 입에 숟가락·거즈를 억지로 물린다', '치아·기도 손상 위험이 있습니다.'], ['팔다리를 힘으로 눌러 경련을 멈추게 한다', '골절·손상 위험이 있습니다.'], ['경련이 끝날 때까지 시술을 계속한다', '즉시 중단해야 합니다.'], ['물을 입에 부어 삼키게 한다', '흡인 위험이 큽니다.']] }; } },
    { id: 'agitation', acute: false, make: function (call) { return {
      b: call + '이(가) 갑자기 목소리를 높이며 \"다 그만두라\"고 화를 내고 팔을 뿌리친다.',
      q: '시술 중 환자가 흥분·공격성을 보일 때 올바른 대처는?',
      ok: ['시술을 멈추고 한 걸음 물러서서 낮은 목소리로 calm하게 이유를 묻고, 안전 거리를 유지하며 필요 시 동료·보안·의료진을 호출한다', '흥분 시 안전 확보·경청·거리 유지·도움 요청이 우선입니다.'],
      no: [['환자를 꾸짖고 팔을 잡아 강제로 시술을 계속한다', '신체 다툼·손상 위험이 큽니다.'], ['더 큰 소리로 지시해 제압한다', '흥분을 키웁니다.'], ['등 뒤로 돌아가 갑자기 팔을 붙잡는다', '공격 반응을 유발합니다.'], ['아무 말 없이 시술 기구를 가지고 나간다', '환자 안전·설명·보고가 빠졌습니다.']] }; } },
    { id: 'privacy_photo', acute: false, make: function (call) { return {
      b: '옆에 있던 보호자가 휴대폰으로 처치 장면과 ' + call + '의 얼굴을 찍으려 한다.',
      q: '보호자가 처치 중 사진을 찍으려 할 때 올바른 대처는?',
      ok: ['촬영을 정중히 중단시키고 환자 사생활·초상권 보호와 병원 규정을 설명하며 환자 동의 없이 촬영·유포하지 않도록 안내한다', '의료 현장 촬영은 환자 사생활·개인정보 보호를 위해 동의·규정 확인이 필요합니다.'],
      no: [['보호자가 원하니 마음대로 찍게 둔다', '환자 동의·사생활 침해 문제가 생깁니다.'], ['환자 얼굴만 가리면 된다며 촬영을 허용한다', '병원 규정·환자 동의가 필요합니다.'], ['사진을 찍으면 안 된다며 휴대폰을 빼앗는다', '분쟁·권리 침해가 될 수 있어 정중한 설명이 필요합니다.'], ['내가 대신 찍어 보내 주겠다고 한다', '개인정보 유출·규정 위반입니다.']] }; } },
    { id: 'needle_stick', acute: true, make: function (call) { return {
      b: '시술 중 사용한 바늘에 손가락을 찔렸다.',
      q: '바늘에 찔린 직후 올바른 대처 순서는?',
      ok: ['상처를 짜지 말고 흐르는 물과 비누로 씻어 소독한 뒤 즉시 보고하고 노출 후 감염 평가·검사 절차를 따른다', '찔림 사고는 짜지 않기·세척·소독·즉시 보고·노출 평가가 원칙입니다.'],
      no: [['상처를 세게 짜서 피를 빼고 보고하지 않는다', '조직 손상·감염 평가 누락이 생깁니다.'], ['소독만 하고 장갑을 갈아끼워 업무를 계속한다', '보고·노출 평가가 빠졌습니다.'], ['입으로 상처를 빨아낸다', '감염 위험·손상이 커집니다.'], ['사고를 숨기고 근무 종료 후 기록한다', '즉시 보고가 필요합니다.']] }; } },
    { id: 'delayed_rash', acute: false, make: function (call) { return {
      b: '처치 30분 후 ' + call + '의 팔과 등에 붉은 반점과 가려움이 나타났다.',
      q: '처치 후 지연성 발진·가려움이 나타났을 때 올바른 대처는?',
      ok: ['발진 범위·호흡음·얼굴 부종·활력징후를 사정하고 원인 물질(약물·소독제·라텍스·테이프)을 확인해 기록·보고한다', '지연성 알레르기 반응도 전신 반응 여부 사정과 원인 확인·보고가 필요합니다.'],
      no: [['가려움을 긁게 두고 다음 정기 방문까지 관찰한다', '범위 확대·이차 감염이 생깁니다.'], ['항히스타민제를 임의로 먹인다', '처방이 필요하며 사정이 먼저입니다.'], ['발진이 생기면 항상 정상이라며 기록하지 않는다', '원인·전신 반응 사정이 필요합니다.'], ['다음 시술 때 같은 물질을 다시 사용한다', '재노출 시 아나필락시스 위험이 있습니다.']] }; } }
  ];

  /* ── 2. 술기별 고난도 풀 구축 ── */
  var POOLS = {};
  var TOTAL = 0;
  Object.keys(RAW).forEach(function (sk) {
    var list = [];
    (RAW[sk] || []).forEach(function (row, idx) {
      var kind = row[0] === 'e' ? 'event' : 'judge';
      var no = row.slice(5).map(function (n) { return { t: n[0], fb: n[1] }; });
      list.push({
        id: 'v12-' + sk + '-' + row[0] + (idx + 1), kind: kind, skill: +sk, b: row[1], q: row[2],
        ok: [row[3], row[4]], no: no
      });
    });
    POOLS[sk] = list;
    TOTAL += list.length;
  });

  function optsFor(item, rng) {
    var opts = [{ t: item.ok[0], ok: true, fb: item.ok[1] }].concat(item.no.map(function (n) { return { t: n.t, ok: false, fb: n.fb }; }));
    return shuffle(opts, rng);
  }
  function recentIds(hist, list, skill) {
    var out = {};
    list.forEach(function (x) { if (x.skill === skill) out[x.id] = 1; });
    return out;
  }
  function pickPoolItem(skill, kind, rng, hist) {
    var pool = (POOLS[skill] || []).filter(function (x) { return x.kind === kind; });
    if (!pool.length) return null;
    var rec = recentIds(hist, hist[kind], skill);
    var avail = pool.filter(function (x) { return !rec[x.id]; });
    if (!avail.length) {
      /* 풀이 모두 최근 사용됐으면 가장 최근 1개만 제외하고 순환 */
      var last = hist[kind].filter(function (x) { return x.skill === skill; })[0];
      avail = pool.filter(function (x) { return !last || x.id !== last.id; });
      if (!avail.length) avail = pool;
    }
    return avail[Math.floor(rng() * avail.length)];
  }
  function commonEventsList() { return COMMON.concat(OS.eventExtras || []); }
  function pickEventFor(c, rng, hist) {
    var skill = c.skill, arc = c.scenario ? c.scenario.arc : 'A';
    var call = (c.patient && c.patient.age >= 65 ? c.patient.name + ' 어르신' : (c.patient ? c.patient.name + ' 님' : '환자'));
    var mods = (c.scenario && c.scenario.mods) || [];
    var skillEvents = (POOLS[skill] || []).filter(function (x) { return x.kind === 'event'; });
    var commons = commonEventsList().filter(function (e) { return arc !== 'C' || e.acute; });
    var rec = recentIds(hist, hist.event, skill);
    var useSkill = skillEvents.length && (arc === 'C' || rng() < 0.62);
    function buildCommon(e) { var raw = e.make(call, c, mods); return { id: 'ce-' + e.id, skill: skill, kind: 'event', b: raw.b, q: raw.q, ok: raw.ok, no: raw.no }; }
    var order = (rng() < 0.5) ? [skillEvents, commons] : [commons, skillEvents];
    if (useSkill) order = [skillEvents, commons];
    for (var pass = 0; pass < 2; pass++) {
      var list = order[pass];
      if (!list || !list.length) continue;
      var cand = list.filter(function (x) { return !rec[pass === 0 ? x.id : ('ce-' + x.id)]; });
      if (!cand.length) {
        var last = hist.event.filter(function (x) { return x.skill === skill; })[0];
        cand = list.filter(function (x) { return !last || (x.id || ('ce-' + x.id)) !== last.id; });
        if (!cand.length) cand = list;
      }
      var chosen = cand[Math.floor(rng() * cand.length)];
      if (chosen.make) chosen = buildCommon(chosen);
      return { id: chosen.id, b: chosen.b, q: chosen.q, opts: optsFor(chosen, rng) };
    }
    return null;
  }

  /* ── 3. buildCase 래퍼: 아크·모디파이어·템플릿 중복 회피 + 고난도 이벤트·판단 함정 배정 ── */
  var baseBuild = OS.buildCase;
  if (typeof baseBuild === 'function' && !OS.__v120Wrapped) {
    OS.buildCase = function (tpl, rng, forceArc) {
      rng = rng || Math.random;
      var hist = loadHist();
      var skill = tpl ? tpl.skill : 0;
      var recentArcs = hist.arc.filter(function (x) { return x.skill === skill; }).slice(0, 2).map(function (x) { return x.arc; });
      var recentMods = hist.mod.filter(function (x) { return x.skill === skill; }).slice(0, 2).map(function (x) { return x.key; });
      var c = null, tries = 0;
      for (tries = 0; tries < 10; tries++) {
        c = baseBuild(tpl, rng, forceArc);
        if (!c || !c.scenario) break;
        var arc = c.scenario.arc;
        var mk = (c.scenario.mods || []).slice().sort().join('+');
        var arcBad = !forceArc && recentArcs.length && recentArcs.indexOf(arc) !== -1;
        var modBad = recentMods.length && recentMods.indexOf(mk) !== -1;
        if (!arcBad && !modBad) break;
      }
      if (!c) return c;
      if (c.scenario) {
        var scn = c.scenario;
        var ev = pickEventFor(c, rng, hist);
        if (ev) scn.event = ev;
        var jd = pickPoolItem(c.skill, 'judge', rng, hist);
        if (jd) scn.judge = { id: jd.id, b: jd.b, q: jd.q, opts: optsFor(jd, rng) };
        /* 이력 기록 */
        var modKey = (scn.mods || []).slice().sort().join('+');
        hist.arc.unshift({ skill: c.skill, arc: scn.arc, tpl: c.id, at: Date.now() });
        hist.mod.unshift({ skill: c.skill, key: modKey, at: Date.now() });
        if (ev) hist.event.unshift({ id: ev.id, skill: c.skill, at: Date.now() });
        if (jd) hist.judge.unshift({ id: jd.id, skill: c.skill, at: Date.now() });
        saveHist(hist);
      }
      return c;
    };
    OS.__v120Wrapped = true;
  }

  /* ── 4. 디버그·요약 노출 ── */
  var skillEventN = 0, skillJudgeN = 0;
  Object.keys(POOLS).forEach(function (k) { POOLS[k].forEach(function (x) { if (x.kind === 'event') skillEventN++; else skillJudgeN++; }); });
  OS.v120PoolCount = function () { return TOTAL; };
  OS.v120PoolCounts = function () { var o = {}; Object.keys(POOLS).forEach(function (k) { o[k] = POOLS[k].length; }); return o; };
  OS.v120PoolKinds = function () { var o = {}; Object.keys(POOLS).forEach(function (k) { o[k] = { event: POOLS[k].filter(function (x) { return x.kind === 'event'; }).length, judge: POOLS[k].filter(function (x) { return x.kind === 'judge'; }).length }; }); return o; };
  OS.v120History = function () { var h = loadHist(); return { event: h.event.slice(0, 15).map(function (x) { return x.id; }), judge: h.judge.slice(0, 15).map(function (x) { return x.id; }), arc: h.arc.slice(0, 15), mod: h.mod.slice(0, 15), total: { event: h.event.length, judge: h.judge.length, arc: h.arc.length, mod: h.mod.length } }; };
  OS.v120ResetHistory = function () { saveHist({ event: [], judge: [], arc: [], mod: [] }); };
  OS.judgePoolCount = skillJudgeN;
  OS.commonEventCount = commonEventsList().length;
  OS.eventCount = commonEventsList().length + skillEventN;
})();
