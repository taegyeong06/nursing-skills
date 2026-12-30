/* Rnloom — 술기 진단 퀴즈 (v2.62.0)
   학생 피드백(2026-12-23): "준비물을 다 고르는 퀴즈 · 절차/유의사항 확인 퀴즈 · 유치도뇨·카테터 프렌치·삽입 cm 같은 핵심 수치 퀴즈"
   - ① 준비물 다중 선택: window.NS_SKILLS 각 술기의 supplies(실제 준비물) + 타 술기 준비물(distractor)
   - ② 핵심 수치: data-1~4.js · extra-skills-data.js · extra-skills-plus.js · clinical-deep-*.js 에 적힌 값만 그대로 발췌(src 검증)
   - ③ 절차·유의사항: 각 술기 scenario.stages(올바른 수행 고르기 + fb 해설) + steps(다음 단계 순서)
   저장: localStorage ns.nursing.sq (로그인 회원 전용 기록 · app.js store/auth 스터디 키)
   ※ 이 파일은 app.js 보다 먼저 로드되고, 화면 렌더는 app.js의 라우터('#/quiz', '#/quiz/:type', '#/quiz/run')가 호출한다. */
(function () {
  'use strict';

  var SKILLS = (window.NS_SKILLS || []).slice().sort(function (a, b) { return a.id - b.id; });
  var BY = {};
  SKILLS.forEach(function (s) { BY[s.id] = s; });
  var VERSION = '2.62.0';
  var STORE_KEY = 'ns.nursing.sq';
  var TYPES = ['supplies', 'numbers', 'procedure'];
  var TYPE_META = {
    supplies: { icon: '🧺', name: '준비물 다중 선택', short: '준비물', desc: '이 술기에 필요한 준비물을 모두 고르세요. 다른 술기의 함정 준비물이 섞여 있어요.', hint: '정답 · 누락 · 함정을 한 번에 확인' },
    numbers: { icon: '📏', name: '핵심 수치', short: '핵심 수치', desc: 'Fr · cm · 각도 · 압력 · 유량 · 용량 — 헷갈리는 숫자만 모아 비교해요. 유치·단순도뇨 카테터와 삽입 길이, NEX, 주사 각도, 흡인압까지.', hint: '사이트 교재·프로토콜 값만 그대로 출제' },
    procedure: { icon: '🧭', name: '절차 · 유의사항', short: '절차·유의사항', desc: '올바른 수행을 고르고, 다음에 이어질 단계 순서를 맞혀요. 틀린 문항은 해설과 함께 다시 풀 수 있어요.', hint: '올바른 수행 고르기 + 다음 단계 순서' }
  };

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return h >>> 0;
  }
  function rng(seed) {
    var x = (seed || 1) >>> 0; if (!x) x = 1;
    return function () { x ^= (x << 13); x >>>= 0; x ^= (x >>> 17); x ^= (x << 5); x >>>= 0; return x / 4294967296; };
  }
  function seededShuffle(arr, seed) {
    var r = rng(seed), a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function trimText(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1).trim() + '…' : s; }
  function normSupply(s) {
    return String(s || '').toLowerCase().replace(/\([^)]*\)/g, '').replace(/[\s·,\/]+/g, '').replace(/[.\-~]/g, '');
  }
  function normStep(s) { return String(s || '').toLowerCase().replace(/[\s·,\/]+/g, '').replace(/[.\-~()]/g, ''); }

  /* ───────────────────────── 저장소 (localStorage ns.nursing.sq) ───────────────────────── */
  function emptyStore() { return { v: 1, q: {}, wrong: {}, runs: [], best: {} }; }
  function readStore() {
    var o = null;
    try { var raw = localStorage.getItem(STORE_KEY); o = raw ? JSON.parse(raw) : null; } catch (e) { o = null; }
    if (!o || typeof o !== 'object' || Array.isArray(o)) o = emptyStore();
    if (!o.q || typeof o.q !== 'object') o.q = {};
    if (!o.wrong || typeof o.wrong !== 'object') o.wrong = {};
    if (!Array.isArray(o.runs)) o.runs = [];
    if (!o.best || typeof o.best !== 'object') o.best = {};
    return o;
  }
  function writeStore(st) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (e) {}
    try { if (window.NS_AUTH && NS_AUTH.isStudyKey && NS_AUTH.isStudyKey('nursing.sq') && NS_AUTH.scheduleSync) NS_AUTH.scheduleSync(); } catch (e) {}
  }

  /* ───────────────────────── 문제 은행 ───────────────────────── */

  /* ① 준비물 다중 선택 — 각 술기의 실제 supplies + 타 술기 준비물 함정 */
  var GENERIC_SUPPLY = { '손소독제': 1, '간호기록지': 1, '쟁반': 1 };
  function buildSupplies(sk) {
    var seen = {}, corr = [];
    (sk.supplies || []).forEach(function (x) {
      var k = normSupply(x); if (!k || seen[k]) return; seen[k] = 1;
      corr.push({ t: String(x), k: k });
    });
    if (corr.length < 2) return null;
    var picks;
    if (corr.length <= 5) picks = corr.slice();
    else {
      picks = []; var usedIdx = {};
      for (var n = 0; n < 5; n++) { var ix = Math.round(n * (corr.length - 1) / 4); if (!usedIdx[ix]) { usedIdx[ix] = 1; picks.push(corr[ix]); } }
    }
    var blocked = {};
    corr.forEach(function (c) { blocked[c.k] = 1; });
    picks.forEach(function (p) { blocked[p.k] = 1; });
    function clashes(k) {
      for (var b in blocked) { if (b.length < 2) continue; if (b.indexOf(k) !== -1 || k.indexOf(b) !== -1) return true; }
      return false;
    }
    var sameCat = [], otherCat = [], ddSeen = {};
    SKILLS.forEach(function (o) {
      if (o.id === sk.id) return;
      (o.supplies || []).forEach(function (x) {
        var k = normSupply(x); if (!k || ddSeen[k] || blocked[k] || GENERIC_SUPPLY[k]) return;
        if (clashes(k)) return; ddSeen[k] = 1;
        (o.category === sk.category ? sameCat : otherCat).push(String(x));
      });
    });
    var pool = sameCat.concat(otherCat);
    var shufPool = seededShuffle(pool, hashStr('sup-pool-' + sk.id));
    var start = (sk.id * 17) % Math.max(1, shufPool.length);
    var distract = [];
    for (var i = 0; i < shufPool.length && distract.length < 4; i++) {
      var cand = shufPool[(start + i) % shufPool.length];
      if (distract.indexOf(cand) === -1) distract.push(cand);
    }
    var needD = Math.max(3, 6 - picks.length);
    distract = distract.slice(0, Math.min(distract.length, needD));
    if (distract.length < 2) return null;
    var opts = picks.map(function (p) { return { t: p.t, ok: true }; }).concat(distract.map(function (d) { return { t: d, ok: false }; }));
    opts = seededShuffle(opts, hashStr('sup-opt-' + sk.id));
    return {
      id: 'sup.' + sk.id, type: 'supplies', kind: 'multi', skillId: sk.id, topic: sk.name,
      q: sk.name + '에 필요한 준비물을 모두 고르세요.',
      opts: opts,
      ex: '이 술기의 준비물: ' + sk.supplies.join(' · '),
      src: 'supplies'
    };
  }

  /* ② 핵심 수치 — needle(원문)이 해당 술기 데이터에 실제로 있는 값만 발췌 */
  /* [id, skillId, topic, 질문, 정답, [오답 3], 해설, 데이터 원문(needle)] */
  var NUM_SRC = [
    ['n1-temp', 1, '활력징후 · 정상 체온', '성인의 정상 체온 범위는?', '36.5~37.5℃', ['35.0~36.0℃', '37.5~38.5℃', '38.0~39.0℃'], '성인의 정상 체온은 36.5~37.5℃입니다(맥박 60~100회/분 · 호흡 12~20회/분 · 혈압 90~120/60~80mmHg).', '체온 36.5~37.5℃'],
    ['n1-pr', 1, '활력징후 · 정상 맥박', '성인의 정상 맥박 범위는?', '60~100회/분', ['40~60회/분', '100~140회/분', '12~20회/분'], '성인 정상 맥박은 60~100회/분입니다.', '맥박 60~100회/분'],
    ['n1-rr', 1, '활력징후 · 정상 호흡', '성인의 정상 호흡 범위는?', '12~20회/분', ['20~30회/분', '60~100회/분', '8~12회/분'], '성인 정상 호흡은 12~20회/분입니다.', '호흡 12~20회/분'],
    ['n1-cuff', 1, '혈압 · 커프 위치', '혈압 커프는 팔오금 상완동맥에서 얼마나 위에 감는가?', '2~3cm 위', ['5~8cm 위', '10~12cm 위', '손목 바로 위'], '팔오금 상완동맥 2~3cm 위에 손가락 하나가 들어갈 정도의 여유를 두고 감습니다.', '상완동맥 2~3cm 위'],
    ['n1-deflate', 1, '혈압 · 감압 속도', '혈압계 눈금을 내리는 속도는?', '1초에 2mmHg', ['1초에 1mmHg', '1초에 5mmHg', '5초에 2mmHg'], '1초에 2mmHg의 속도로 천천히 감압하며 수축기·이완기 혈압을 읽습니다.', '1초에 2mmHg'],
    ['n1-30s', 1, '활력징후 · 맥박 측정 시간', '입원 중 규칙적임을 확인한 뒤 맥박 측정은 어떻게 하는가?', '30초 동안 측정한 뒤 2배', ['15초 동안 측정한 뒤 4배', '1분 동안 그대로 측정', '2분 동안 측정'], '처음 입원 시에는 1분간, 입원 중 규칙적임을 확인한 뒤에는 30초 동안 측정한 뒤 2배로 계산합니다.', '30초 동안 맥박수를 측정한 후 2배'],

    ['n2-absorb', 2, '경구투약 · 흡수 시작', '경구약이 위장관에서 흡수되기 시작하는 시점은?', '보통 15~60분 뒤', ['보통 5분 이내', '보통 2~3시간 뒤', '식사 직후 5분 이내'], '경구약은 보통 15~60분 뒤 흡수되기 시작하며, 식전약은 식사 30~60분 전에 투여합니다. 위 배출·장 운동·음식물이 흡수 속도를 바꿉니다.', '경구약은 보통 15~60분 뒤 흡수 시작, 식전약은 식사 30~60분 전'],
    ['n2-water', 2, '경구투약 · 복용 물의 양', '식도 자극·궤양을 예방하기 위한 경구약 복용 방법으로 맞는 것은?', '물 150~200mL와 함께 앉아서, 투여 후 30분간 눕지 않게 함', ['물 30~50mL와 함께 눕혀서, 투여 후 바로 재움', '물 없이 한 알씩 삼키게 함', '물 500mL와 함께 엎드려서, 투여 후 2시간 눕지 않게 함'], '식도 자극·궤양은 캡슐·2정을 물 없이 눕혀 삼킬 때 생깁니다. 물 150~200mL와 함께 앉아서 복용하고 투여 후 30분간 눕지 않게 합니다.', '물 150~200mL와 함께 앉아서, 투여 후 30분간 눕지 않게 함'],
    ['n2-epi', 2, '경구투약 · 아나필락시스', '경구투약 후 얼굴 부종·호흡곤란·저혈압 등 아나필락시스가 생기면 준비하는 응급 약물·용량은?', '에피네프린 IM 0.3~0.5mg', ['에피네프린 IM 3~5mg', '아세트아미노펜 경구 500mg', '노르에피네프린 경구 0.03mg'], '아나필락시스는 즉시 투약을 멈추고 119·의료진을 호출하며 산소·아드레날린 처방을 준비합니다(에피네프린 IM 0.3~0.5mg).', '에피네프린 IM 0.3~0.5mg'],

    ['n3-angle', 3, '근육주사 · 각도', '근육주사 시 주사바늘 각도는?', '90°', ['45°~90°', '10~15°', '15°~30°'], '근육주사는 주사바늘을 90°로 유지해 근육을 재빨리 찌릅니다.', '주사바늘을 90°로 유지'],
    ['n3-bleed', 3, '근육주사 · 압박', '근육주사 후 바늘을 제거했을 때 출혈이 있으면 얼마나 압박하는가?', '1~2분 정도', ['10~15초', '5~10분', '30초'], '출혈이 있을 때는 주사부위를 1~2분 정도 압박합니다.', '1~2분 정도 압박'],

    ['n4-angle', 4, '피하주사 · 각도', '피하주사 시 주사바늘 각도는?', '45°~90°', ['10~15°', '90° 고정', '15°~30°'], '피부를 팽팽하게 잡고 주사바늘을 45°~90°로 빠르면서도 정확하게 삽입합니다.', '45°~90°'],

    ['n5-angle', 5, '피내주사 · 각도', '피내주사 시 주사바늘 각도는?', '10~15°', ['15°~30°', '45°~90°', '90°'], '사면을 위로 하여 피부와 10~15° 각도로 진피층까지 삽입합니다.', '10~15°의 각도'],
    ['n5-wheal', 5, '피내주사 · 피부낭포', '피내주사 후 만들어야 하는 피부낭포의 크기는?', '5~6mm(0.05mL)', ['1~2mm(0.01mL)', '2~3mm(0.02mL)', '10~12mm(0.1mL)'], '직경 약 5~6mm(0.05mL) 정도의 피부낭포가 생길 때까지 약물을 서서히 주입합니다.', '5~6mm(0.05mL)'],
    ['n5-read', 5, '피내주사 · 판독 시점', '피부반응 결과는 주사 후 언제 판독하는가?', '15분 후', ['5분 후', '30분 후', '48~72시간 후'], '주사 후 15분에 판독하여 양성·음성 결과를 기록합니다.', '15분 후에 주사 부위'],
    ['n5-dilute', 5, '피내주사 · 희석 농도', '1g 바이알을 희석해 최종적으로 만드는 농도는?', '2mg/mL', ['20mg/mL', '200mg/mL', '10mg/mL'], '1000mg/5mL → 0.1mL를 총 1mL로 희석(20mg/mL) → 0.9mL 버리고 남은 0.1mL를 다시 총 1mL로 희석(2mg/mL).', '2mg/mL'],

    ['n6-angle', 6, '정맥 수액 · 천자 각도', '정맥 수액 카테터 삽입 각도는?', '15°~30°', ['5°~10°', '45°~60°', '10~15°'], '사면을 위로 하여 15°~30°로 혈류 방향을 따라 정맥 내로 삽입합니다.', '15°~30°로'],
    ['n6-tourniquet', 6, '정맥 수액 · 지혈대 위치', '정맥 수액 주입 시 지혈대는 어디에 묶는가?', '주사부위 12~15cm 위', ['주사부위 2~3cm 위', '주사부위 5~8cm 위', '주사부위 20~25cm 위'], '정맥 상태가 양호한 부위보다 12~15cm 위쪽에 지혈대를 묶습니다.', '12~15cm 위쪽'],
    ['n6-chamber', 6, '정맥 수액 · 점적통', '수액세트 점적통은 얼마나 채우는가?', '1/2 정도', ['1/4 정도', '2/3~3/4', '가득 채운다'], '점적통의 1/2 정도를 수액으로 채우고 튜브 공기를 완전히 제거합니다.', '점적통의 1/2 정도'],

    ['n7-rate', 7, '수혈요법 · 첫 15분 속도', '수혈 시작 후 첫 15분 동안의 주입 속도는?', '15~20gtts/분', ['5~10gtts/분', '60~80gtts/분', '100~120gtts/분'], '첫 15분은 15~20gtts/분으로 천천히 주입하며 주의 깊게 관찰하고, 15분 후 활력징후를 측정합니다.', '15~20gtts/분'],
    ['n7-chamber', 7, '수혈요법 · drip chamber', '수혈세트의 drip chamber는 얼마나 채우는가?', '2/3~3/4 이상', ['1/3 정도', '1/2 정도', '가득(100%)'], 'drip chamber에 2/3~3/4 이상 혈액을 채운 후 조절기를 열어 공기를 완전히 제거합니다.', '2/3~3/4'],

    ['n8-residual', 8, '위관영양 · 잔류량', '위 잔류량이 얼마 미만이면 위로 다시 주입하는가?', '200~250mL 미만', ['50mL 미만', '350~400mL 미만', '500mL 미만'], '200~250mL 미만이면 위로 다시 주입하고, 250mL 이상으로 소화가 안 된 채 나오면 영양공급을 하지 않고 의사에게 알립니다.', '200~250mL 미만'],
    ['n8-posture', 8, '위관영양 · 체위', '간헐적 위관영양 시 앉은 자세는 몇 도 정도인가?', '30~45°', ['10~15°', '60~75°', '90°'], '금기가 아니면 30~45° 정도 앉은 자세를 취하고, 일어나지 못하면 오른쪽으로 눕힙니다.', '30~45°'],
    ['n8-speed', 8, '위관영양 · 주입 속도', '위관영양액 주입 속도는?', '1분에 50mL 이하', ['1분에 10mL 이하', '1분에 100mL 이하', '1분에 200mL 이하'], '영양액은 체온 정도로 데우고 1분에 50mL 이하의 속도로 천천히 주입합니다.', '1분에 50mL 이하'],
    ['n8-flush', 8, '위관영양 · 위관 세척', '주입 후 위관을 세척하는 물의 양은?', '30~60mL', ['5~10mL', '100~150mL', '200~250mL'], '주입 전 실온의 물 15~30mL를 주입하고, 주입 후 실온의 물 30~60mL로 위관을 세척합니다.', '30~60mL'],

    ['n9-size-f', 9, '단순도뇨 · 여성 카테터', '성인 여성 단순도뇨관의 크기는?', '6~7#', ['7~8#', '14~16Fr', '10~12#'], '단순도뇨관은 여성 6~7#, 남성 7~8#을 사용합니다. 유치도뇨관(여 14~16Fr, 남 16~18Fr)과 구분하세요.', '여성 6~7#, 남성 7~8#'],
    ['n9-size-m', 9, '단순도뇨 · 남성 카테터', '성인 남성 단순도뇨관의 크기는?', '7~8#', ['6~7#', '16~18Fr', '12~14#'], '단순도뇨관은 여성 6~7#, 남성 7~8#을 사용합니다.', '여성 6~7#, 남성 7~8#'],
    ['n9-insert-f', 9, '단순도뇨 · 여성 삽입 깊이', '성인 여성에게 단순도뇨관을 몇 cm 삽입하는가?', '5~8cm', ['2~4cm', '12~18cm', '20~25cm'], '여성은 요도 후상방으로 5~8cm, 남성은 12~18cm 삽입합니다.', '요도 후상방으로 5~8cm 삽입한다. (참고: 남자 12~18cm 삽입)'],
    ['n9-insert-m', 9, '단순도뇨 · 남성 삽입 깊이', '성인 남성에게 단순도뇨관을 몇 cm 삽입하는가?', '12~18cm', ['5~8cm', '2~4cm', '20~25cm'], '여성은 요도 후상방으로 5~8cm, 남성은 12~18cm 삽입합니다.', '요도 후상방으로 5~8cm 삽입한다. (참고: 남자 12~18cm 삽입)'],
    ['n9-more', 9, '단순도뇨 · 추가 삽입', '소변이 나오기 시작하면 도뇨관을 얼마나 더 삽입하는가?', '2~4cm', ['0.5~1cm', '5~8cm', '8~10cm'], '소변이 흘러나오기 시작하면 도뇨관을 2~4cm 가량 더 삽입합니다.', '2~4cm 가량 더 삽입'],

    ['n10-size-f', 10, '유치도뇨 · 여성 카테터 Fr', '성인 여성 유치도뇨관의 크기는?', '14~16Fr', ['16~18Fr', '6~7#', '20~22Fr'], '유치도뇨관은 여성 14~16Fr, 남성 16~18Fr을 사용합니다. 단순도뇨관(여 6~7#, 남 7~8#)과 헷갈리지 마세요.', '여성 14~16Fr, 남성 16~18Fr'],
    ['n10-size-m', 10, '유치도뇨 · 남성 카테터 Fr', '성인 남성 유치도뇨관의 크기는?', '16~18Fr', ['14~16Fr', '7~8#', '20~22Fr'], '유치도뇨관은 여성 14~16Fr, 남성 16~18Fr을 사용합니다.', '여성 14~16Fr, 남성 16~18Fr'],
    ['n10-insert-f', 10, '유치도뇨 · 여성 삽입 깊이', '성인 여성에게 유치도뇨관을 몇 cm 삽입하는가?', '5~8cm', ['12~18cm', '2~4cm', '20~25cm'], '여성은 요도 후상방으로 5~8cm, 남성은 12~18cm 삽입합니다.', '요도 후상방으로 5~8cm 삽입한다. (참고: 남자 12~18cm 삽입)'],
    ['n10-insert-m', 10, '유치도뇨 · 남성 삽입 깊이', '성인 남성에게 유치도뇨관을 몇 cm 삽입하는가?', '12~18cm', ['5~8cm', '2~4cm', '20~25cm'], '여성은 요도 후상방으로 5~8cm, 남성은 12~18cm 삽입합니다.', '요도 후상방으로 5~8cm 삽입한다. (참고: 남자 12~18cm 삽입)'],
    ['n10-more', 10, '유치도뇨 · 추가 삽입', '소변이 흘러나오면 겸자를 잠그고 도뇨관을 얼마나 더 삽입하는가?', '2~4cm', ['5~8cm', '8~10cm', '0.5~1cm'], '소변이 흘러나오면 다시 겸자를 잠그고 도뇨관을 2~4cm 가량 더 삽입합니다.', '2~4cm 가량 더 삽입'],
    ['n10-syringe', 10, '유치도뇨 · 풍선 주사기', '유치도뇨 풍선 확인·주입에 쓰는 멸균 주사기 용량은?', '10mL', ['1mL', '5mL', '50mL'], '유치도뇨 준비물은 10mL 멸균 주사기입니다. 풍선에는 정확한 양의 멸균증류수를 주입합니다.', '10mL 멸균 주사기'],

    ['n11-temp', 11, '배출관장 · 온수 온도', '배출관장 온수의 온도는?', '37.7~40.5℃', ['25~30℃', '32~35℃', '41~43℃'], '관장액 온수 온도는 37.7~40.5℃입니다.', '37.7~40.5℃'],
    ['n11-ratio', 11, '배출관장 · 희석 비율', '글리세린과 온수를 섞는 비율은?', '1:1', ['1:2', '1:3', '2:1'], '글리세린과 온수를 1:1로 섞습니다.', '1:1로 섞는다'],
    ['n11-depth', 11, '배출관장 · 삽입 깊이', '카테터·직장튜브를 배꼽 방향으로 얼마나 삽입하는가?', '5~10cm', ['10~15cm', '15~20cm', '1~3cm'], '대상자의 배꼽을 향하도록 해서 5~10cm 정도 삽입합니다.', '5~10cm 정도 삽입'],
    ['n11-hold', 11, '배출관장 · 참는 시간', '관장 후 대변을 참으라고 설명하는 시간은?', '10~15분 정도', ['1~2분', '30~60분', '3~5분'], '참을 수 있을 만큼 대변을 참은 후(10~15분 정도) 화장실에 가야 함을 설명합니다.', '10~15분 정도'],
    ['n11-tube', 11, '배출관장 · 직장튜브 크기', '배출관장에 쓰는 직장튜브의 크기는?', '14~20Fr', ['6~8Fr', '10Fr', '22~24Fr'], '카테터(10Fr) 또는 직장튜브(14~20Fr)를 사용합니다.', '14~20Fr'],

    ['n12-is', 12, '수술 전 · Incentive spirometer', 'Incentive spirometer는 지표를 기준선에 몇 초 유지하는가?', '3~5초', ['1초', '10~15초', '30초'], '최대한 깊게 숨을 들이마셔 지표를 기준선에 3~5초 유지합니다.', '3~5초 유지'],
    ['n12-reps', 12, '수술 전 · 심호흡 반복', 'Incentive spirometer 운동은 몇 회 반복하는가?', '5~10회', ['1~2회', '20~30회', '50회'], '5~10회 반복하고 매회 휴지기를 둡니다.', '5~10회 반복'],

    ['n13-pca', 13, '수술 후 · IV PCA 잠금', 'IV PCA 투여 후 버튼을 눌러도 진통제가 투여되지 않는 잠금 시간은?', '10~15분', ['1~2분', '30~60분', '2시간'], '정해진 용량 투여 후 보통 10~15분 동안은 버튼을 눌러도 진통제가 투여되지 않습니다.', '보통 10~15분'],

    ['n14-morse', 14, '입원관리 · 낙상 위험도(Morse)', 'Morse Fall Scale에서 낙상 고위험군으로 보는 점수는?', '45점 이상', ['15점 이상', '25점 이상', '80점 이상'], 'Morse Fall Scale은 45점 이상이면 고위험으로 봅니다(기관 기준에 따라 다를 수 있음). 고위험 시 난간 올림·침대 바퀴 고정·낙상 주의 표지판·교육을 시행합니다.', 'Morse Fall Scale ≥45점 고위험(또는 기관 기준)'],
    ['n14-braden', 14, '입원관리 · 욕창 위험도(Braden)', 'Braden 욕창 위험도 사정에서 경도 위험에 해당하는 점수는?', '18점 이하', ['23점 이상', '25~30점', '5점 이하'], 'Braden 점수는 감각지각·습기·활동·이동·마찰/전단·영양 6항목으로 평가하며, 18점 이하를 경도 위험, 12~14점 이하를 고위험으로 봅니다.', 'Braden ≤18점(경도 위험), ≤12~14점 고위험'],
    ['n14-turn', 14, '입원관리 · 체위 변경 주기', '욕창 예방을 위한 체위 변경 주기로 맞는 것은?', '2시간마다(취약 시 1시간)', ['8시간마다', '24시간마다', '2일마다'], '욕창 예방을 위해 2시간마다(취약 시 1시간마다) 체위를 변경하며, 휠체어 환자는 1시간마다 압력을 재분산합니다.', '2시간마다(취약 시 1시간), 휠체어 1시간마다'],

    ['n15-gown', 15, '보호장구 · 멸균가운', '멸균가운은 내부의 목둘레 아래 몇 cm 부위를 잡고 들어 올리는가?', '5~7cm', ['1~2cm', '10~15cm', '20cm'], '가운 내부의 목둘레 아래 5~7cm 부위를 잡고 주변이 오염되지 않게 들어 올립니다.', '목둘레 아래 5-7cm'],

    ['n16-spo2', 16, 'SpO2 · 정상 범위', '성인의 정상 말초산소포화도(SpO2) 범위는?', '95~100%', ['85~90%', '80~85%', '75~80%'], '말초산소포화도(SpO2) 정상 범위는 95~100%이며, 90% 미만은 중증 저산소입니다. COPD 환자는 88~92%를 목표로 합니다.', '95~100%(COPD 목표 88~92%), 90% 미만 중증 저산소'],
    ['n16-copd', 16, 'SpO2 · COPD 목표', 'COPD 환자에서 목표로 하는 SpO2 범위는?', '88~92%', ['95~100%', '80~85%', '100% 고정'], 'COPD 환자는 고농도 산소로 이산화탄소 축적이 생길 수 있어 SpO2 88~92%를 목표로 산소를 조절합니다.', 'COPD 목표 88~92%'],
    ['n16-alarm', 16, 'EKG 모니터 · 경고음 한계', '심전도·SpO2 모니터의 경고음(알람) 한계 설정으로 맞는 것은?', 'HR 상한 120 · HR 하한 50 · SpO2 하한 90~92%', ['HR 상한 100 · HR 하한 60 · SpO2 하한 95~98%', 'HR 상한 150 · HR 하한 30 · SpO2 하한 80%', 'HR 상한 180 · HR 하한 20 · SpO2 하한 70%'], '알람 한계는 HR 상한 120회/분, HR 하한 50회/분, SpO2 하한 90~92%로 설정합니다(COPD 목표 88~92%, 기관 기준에 따라 조정). 시뮬레이터 기본값은 SpO2 하한 90%입니다.', 'SpO2 하한 90~92%, HR 상·하한 120/50(기관 기준)'],

    ['n17-flow', 17, '산소요법 · 비강 캐뉼라 유량', '비강 캐뉼라의 산소 유량 범위는?', '1~6 L/min', ['0.1~0.5 L/min', '6~10 L/min', '10~15 L/min'], '비강 캐뉼라는 1~6L/min 저유량 산소를 공급해 FiO2 약 24~44%를 제공합니다.', '1~6L/min', 1],
    ['n17-fio2', 17, '산소요법 · FiO2', '비강 캐뉼라 1~6L/min에서 기대되는 FiO2 범위는?', '24~44%', ['21~24%', '45~60%', '60~80%'], '비강 캐뉼라 1~6L/min은 FiO2 약 24~44%를 제공합니다.', '24~44%', 1],

    ['n18-adult', 18, '기관 내 흡인 · 성인 흡인압', '기관 내 흡인의 성인 흡인압은?', '110~150mmHg', ['50~60mmHg', '200~250mmHg', '20~40mmHg'], '흡인압은 성인 110~150mmHg, 아동 95~100mmHg입니다.', '성인: 110-150mmHg'],
    ['n18-child', 18, '기관 내 흡인 · 아동 흡인압', '기관 내 흡인의 아동 흡인압은?', '95~100mmHg', ['50~60mmHg', '110~150mmHg', '150~200mmHg'], '흡인압은 성인 110~150mmHg, 아동 95~100mmHg입니다.', '아동: 95-100mmHg'],
    ['n18-time', 18, '기관 내 흡인 · 시간', '기관 내 흡인은 삽입부터 제거까지 몇 초를 넘지 않아야 하는가?', '10~15초 이내', ['30~45초', '1~2분', '3~5초'], '10~15초를 넘지 않도록 신속히 흡인합니다.', '10~15초를 넘지 않도록'],
    ['n18-interval', 18, '기관 내 흡인 · 반복 간격', '추가 흡인 시 간격은?', '20~30초', ['1~2초', '5~10초', '2~3분'], '추가 흡인은 20~30초 간격을 두고 3~4회 시행합니다.', '20~30초 간격'],
    ['n18-repeat', 18, '기관 내 흡인 · 반복 횟수', '분비물이 제거될 때까지 같은 방법으로 흡인을 몇 회 시행하는가?', '3~4회', ['10~15회', '1회만', '20회'], '3~4회 같은 방법으로 흡인을 시행하되 20~30초 간격을 유지합니다.', '3~4회 같은 방법'],

    ['n19-peroxide', 19, '기관절개관 · 세척액 비율', '내관 세척 시 과산화수소수와 생리식염수의 비율은?', '1:2', ['1:1', '1:3', '2:1'], '과산화수소수:생리식염수=1:2 용액에 담가 세척솔·긴 면봉으로 닦습니다.', '1:2 용액'],

    ['n20-depth', 20, '기본 CPR · 압박 깊이', '기본 심폐소생술에서 성인 흉부압박 깊이는?', '5cm', ['2~3cm', '8cm', '10cm'], '성인 5cm(소아 4~5cm) 깊이로 압박합니다.', '5cm 깊이로 압박한다(소아는 4~5cm)'],
    ['n20-rate', 20, '기본 CPR · 압박 속도', '흉부압박 속도는?', '분당 100~120회', ['분당 40~60회', '분당 60~80회', '분당 150~180회'], '분당 100~120회의 속도로 30회 압박합니다.', '분당 100~120회'],
    ['n20-ratio', 20, '기본 CPR · 압박:호흡', '흉부압박과 인공호흡의 비율은?', '30:2', ['15:2', '30:1', '5:1'], '30회 압박과 인공호흡 2회를 30:2로 시행합니다.', '30:2'],
    ['n20-cycle', 20, '기본 CPR · 제세동 후 반복', '제세동 후 흉부압박과 호흡을 몇 cycle 반복하는가?', '5cycle(2분)', ['1cycle(30초)', '10cycle(5분)', '3cycle(1분)'], '제세동 후 30:2를 5cycle(2분) 반복한 뒤 호흡·맥박을 확인합니다.', '5cycle(2분)'],
    ['n20-pulse', 20, '기본 CPR · 맥박 확인', '경동맥 맥박은 몇 초 이내로 확인하는가?', '10초 이내', ['30초 이상', '1분 이상', '3~5초만'], '경동맥을 10초 이내로 촉지하여 맥박을 확인하며 동시에 호흡 유무를 확인합니다.', '10초 이내로 촉지'],

    ['n21-speed', 21, '12유도 ECG · 기록 속도', '표준 심전도 기록 속도는?', '25mm/s', ['10mm/s', '50mm/s', '100mm/s'], '표준은 속도 25mm/s·증폭도 10mm/mV입니다.', '속도 25mm/s'],
    ['n21-gain', 21, '12유도 ECG · 증폭도', '표준 심전도 증폭도는?', '10mm/mV', ['5mm/mV', '25mm/mV', '1mm/mV'], '표준 심전도 설정은 속도 25mm/s·증폭도 10mm/mV입니다.', '10mm/mV'],
    ['n21-small', 21, '12유도 ECG · 작은 칸', '심전도 작은 칸 1개의 시간은?', '0.04초', ['0.02초', '0.2초', '0.4초'], '큰 칸 1개=0.2초, 작은 칸 1개=0.04초입니다.', '작은 칸 1개=0.04초'],
    ['n21-big', 21, '12유도 ECG · 큰 칸', '심전도 큰 칸 1개의 시간은?', '0.2초', ['0.04초', '1초', '0.5초'], '큰 칸 1개=0.2초, 작은 칸 1개=0.04초입니다.', '큰 칸 1개=0.2초'],
    ['n21-pads', 21, '12유도 ECG · 전극 패드', '12유도 심전도에 필요한 전극 패드 수는?', '10개', ['6개', '12개', '5개'], '12유도 심전도에는 전극 패드 10개가 필요합니다.', '전극 패드 10개'],

    ['n22-hypo', 22, '혈당측정 · 저혈당 기준', '저혈당으로 보고 대응하는 혈당 기준은?', '70 mg/dL 미만', ['50 mg/dL 미만', '90 mg/dL 미만', '180 mg/dL 미만'], '70 mg/dL 미만은 저혈당으로 보고, 의식이 있으면 15g 당질을 주고 15분 후 재측정합니다.', '70 mg/dL 미만'],
    ['n22-priming', 22, '인슐린 펜 · priming', '인슐린 펜 priming 시 버리는 양은?', '2단위', ['0.5단위', '10단위', '20단위'], '바늘 안 공기를 제거하고 약액이 나오는지 확인하기 위해 보통 2단위를 버립니다.', '보통 2단위를 버린다'],
    ['n22-hold', 22, '인슐린 펜 · 주입 후 유지', '인슐린 펜 주입 후 바늘을 꽂은 채 몇 초 기다리는가?', '10초', ['1초', '30초', '1분'], '주입 후 10초간 바늘을 꽂은 채 기다렸다가 뺍니다.', '주입 후 10초간'],
    ['n22-angle', 22, '인슐린 펜 · 주입 각도', '인슐린 펜 주입 각도는?', '90°(마른 사람은 45°)', ['10~15°', '15~30°', '45° 고정'], '피부를 잡아올려 90°(마른 사람은 45°)로 빠르게 주입합니다.', '90°(마른 사람은 45°)'],
    ['n22-fasting', 22, '혈당 · 정상 공복 기준', '정상 공복 혈당 범위는?', '70~99mg/dL', ['100~140mg/dL', '126~180mg/dL', '50~69mg/dL'], '정상 공복 혈당은 70~99mg/dL, 식후 2시간 혈당은 140mg/dL 미만입니다.', '정상 공복 혈당은 70~99mg/dL'],

    ['n23-change1', 23, '드레싱 · 교환 주기(투명필름)', '투명 필름·하이드로콜로이드 드레싱의 교환 주기는?', '3~7일', ['24~48시간', '2주', '매일 3회'], '투명 필름·하이드로콜로이드는 3~7일, 거즈·폼은 24~48시간마다 교환합니다.', '투명 필름·하이드로콜로이드 3~7일'],
    ['n23-change2', 23, '드레싱 · 교환 주기(거즈·폼)', '거즈·폼 드레싱의 교환 주기는?', '24~48시간', ['3~7일', '7~14일', '1주'], '거즈·폼은 24~48시간마다 교환하며 삼출물이 많으면 더 자주 교환합니다.', '거즈·폼 24~48시간'],

    ['n24-nex', 24, '비위관 · NEX 측정', '비위관(L-tube) 삽입 길이인 NEX는 어디를 측정하는가?', '코끝 → 귓불 → 검상돌기', ['코끝 → 턱 → 배꼽', '입 → 귓불 → 검상돌기', '귓불 → 턱 → 검상돌기'], '코끝 → 귓불 → 검상돌기까지의 거리를 측정해 관에 표시합니다.', '코끝 → 귓불 → 검상돌기'],
    ['n24-length', 24, '비위관 · 삽입 길이', 'NEX 길이는 성인에서 보통 몇 cm 정도인가?', '50~60cm', ['20~30cm', '80~90cm', '30~40cm'], '보통 성인에서 50~60cm 정도입니다.', '보통 성인에서 50~60cm'],
    ['n24-size', 24, '비위관 · 관 크기', '성인 비위관(L-tube)의 크기는?', '14~16Fr', ['6~8Fr', '20~22Fr', '24~26Fr'], '비위관은 L-tube 14~16Fr을 준비합니다.', '비위관(L-tube 14~16Fr)'],
    ['n24-ph', 24, '비위관 · 위액 pH', '흡인한 위액이 위 내로 판정되는 pH 기준은?', '5.5 이하', ['7.0~7.5', '8.0 이상', '6.5~7.0'], '위액 pH 5.5 이하이면 위 내로 판정합니다. pH 6~7.5는 폐·소장 삽입을 의심합니다.', '위액 pH 5.5 이하'],

    ['n25-dressing', 25, 'CVC · 투명 드레싱 교환', 'CVC 투명 폴리우레탄 드레싱의 교환 주기는?', '7일마다', ['매일', '2일마다', '30일마다'], '투명 폴리우레탄 드레싱은 7일마다, 거즈 드레싱은 2일마다 교환합니다.', '투명 폴리우레탄 드레싱은 7일마다, 거즈 드레싱은 2일마다'],
    ['n25-gauze', 25, 'CVC · 거즈 드레싱 교환', 'CVC 거즈 드레싱의 교환 주기는?', '2일마다', ['7일마다', '매일', '14일마다'], '투명 폴리우레탄 드레싱은 7일마다, 거즈 드레싱은 2일마다 교환합니다.', '투명 폴리우레탄 드레싱은 7일마다, 거즈 드레싱은 2일마다'],
    ['n25-hub', 25, 'CVC · hub 소독', 'CVC hub는 사용 전후 몇 초 이상 scrub하는가?', '15초 이상', ['1초', '5초', '60초 이상'], 'hub는 사용 전후 15초 이상 scrub the hub 후 건조시킵니다.', '15초 이상'],

    ['n26-height', 26, '흉관 · 배액통 위치', '흉관 배액통은 환자 흉부보다 얼마나 낮게 유지하는가?', '60~90cm 낮게', ['10~20cm 낮게', '흉부와 같은 높이', '흉부보다 높게'], '배액통은 환자 흉부보다 60~90cm 낮게 유지합니다.', '60~90cm 낮게'],
    ['n26-water', 26, '흉관 · 수봉 높이', '수봉식 배액통의 수봉 높이는?', '20cmH2O', ['5cmH2O', '60cmH2O', '100cmH2O'], '수봉식 배액통에 20cmH2O 깊이로 물을 채웁니다.', '20cmH2O'],
    ['n26-swing', 26, '흉관 · 물기둥 출렁임', '정상 물기둥의 호흡성 출렁임 범위는?', '1.6~6cm', ['0.1~0.5cm', '10~20cm', '없음(0cm)'], '정상 물기둥은 호흡에 따라 1.6~6cm 출렁입니다.', '1.6~6cm'],
    ['n26-drain', 26, '흉관 · 배액량 보고 기준', '성인에서 선홍색 혈성 배액이 시간당 얼마 이상이면 즉시 보고하는가?', '200mL/h 이상', ['20mL/h 이상', '50mL/h 이상', '1000mL/h 이상'], '성인 선홍색 200mL/h 이상(또는 100mL/h 이상 지속)이면 활동성 출혈로 보고 즉시 의뢰합니다.', '200mL/h 이상'],

    ['n27-fhr', 27, '태아심음 · 정상 기저선', '정상 태아심박수(기저선) 범위는?', '110~160회/분', ['60~100회/분', '160~200회/분', '80~120회/분'], '정상 태아심박수 기저선은 110~160회/분입니다. 110 미만은 서맥, 160 초과는 빈맥입니다.', '110~160회/분'],
    ['n27-var', 27, '태아심음 · 변동성', '정상 태아심박수 변동성 범위는?', '6~25회/분', ['1~3회/분', '30~50회/분', '0회/분'], '변동성은 6~25회/분이 정상입니다.', '변동성(6~25회/분)'],
    ['n27-tilt', 27, '분만 · 좌측 기울임', '산모를 좌측으로 기울일 때 권장 각도는?', '15~30°', ['45~60°', '90°', '5° 이하'], '좌측 측위 또는 좌측으로 15~30° 기울인 자세를 취합니다.', '15~30° 기울임'],
    ['n27-contract', 27, '분만 · 빈축 기준', '자궁수축이 빈축으로 위험한 기준은?', '10분에 5회 이상', ['10분에 1회', '1시간에 5회', '10분에 20회'], '자궁수축 빈도를 확인해 10분에 5회 이상이면 빈축으로 위험합니다.', '10분에 5회 이상'],

    ['n28-temp', 28, '신생아 · 정상 체온', '신생아의 정상 체온 범위는?', '36.5~37.5℃', ['34.0~35.0℃', '37.5~38.5℃', '38.5~39.5℃'], '신생아 정상 체온은 36.5~37.5℃(액와)입니다.', '36.5~37.5℃'],
    ['n28-rr', 28, '신생아 · 정상 호흡', '신생아의 정상 호흡 범위는?', '30~60회/분', ['12~20회/분', '60~100회/분', '10~20회/분'], '신생아 정상 호흡은 30~60회/분입니다.', '호흡 30~60회/분'],
    ['n28-hr', 28, '신생아 · 정상 심박', '신생아의 정상 심박 범위는?', '110~160회/분', ['60~100회/분', '160~200회/분', '80~110회/분'], '신생아 정상 심박은 110~160회/분입니다.', '심박 110~160회/분'],
    ['n28-weight', 28, '신생아 · 출생 체중', '신생아 정상 출생 체중 범위는?', '2.5~4.0kg', ['1.0~1.5kg', '5.0~6.0kg', '4.5~5.5kg'], '출생 체중 2.5~4.0kg이 정상 범위입니다.', '2.5~4.0kg'],
    ['n28-loss', 28, '신생아 · 생리적 체중감소', '신생아의 생리적 체중감소 범위는?', '7~10%', ['1~2%', '20~30%', '50%'], '생리적 체중감소는 7~10% 이내이며 10~14일경 회복됩니다.', '7~10%'],
    ['n28-apgar', 28, '신생아 · 아프가 점수', '아프가 점수는 출생 후 언제 평가하는가?', '1·5분', ['10·20분', '1·2시간', '24·48시간'], '아프가 점수는 1·5분에 평가합니다.', '아프가 점수(1·5분)'],

    ['n29-depth', 29, '팀 CPR · 압박 깊이', '성인 가슴압박의 깊이는?', '5~6cm', ['2~3cm', '8~10cm', '1~2cm'], '흉골 하반부(양유두 사이), 깊이 5~6cm로 압박합니다.', '깊이 5~6cm'],
    ['n29-rate', 29, '팀 CPR · 압박 속도', '성인 가슴압박의 속도는?', '100~120회/분', ['60~80회/분', '140~160회/분', '40~60회/분'], '속도 100~120회/분으로 강하고 빠르게, 완전히 이완합니다.', '속도 100~120회/분'],
    ['n29-swap', 29, '팀 CPR · 교대', '2인 이상 구조자는 얼마마다 교대하는가?', '2분마다', ['30초마다', '10분마다', '2시간마다'], '2인 이상 구조자는 2분(약 5주기)마다 5초 이내로 교대합니다.', '2분마다 역할을 교대'],
    ['n29-tv', 29, '팀 CPR · 일회호흡량', '백마스크 환기의 일회호흡량은?', '500~600mL', ['50~100mL', '1000~1500mL', '2~3L'], '1초 동안 가슴이 부드럽게 올라오는 일회호흡량(500~600mL)을 줍니다.', '500~600mL'],
    ['n29-spo2', 29, '팀 CPR · ROSC 후 SpO2', 'ROSC 후 목표 SpO2 범위는?', '92~98%', ['80~85%', '100% 고정', '60~70%'], 'ROSC 후에는 SpO2 92~98%를 목표로 산소를 조절합니다.', 'SpO2 92~98%'],
    ['n29-etco2', 29, '팀 CPR · EtCO2', 'ROSC 후 목표 EtCO2 범위는?', '35~45mmHg', ['10~20mmHg', '60~80mmHg', '5~10mmHg'], 'PaCO2 35~45mmHg(EtCO2 35~45mmHg)를 목표로 합니다.', 'EtCO2 35~45mmHg'],
    ['n29-epi', 29, '팀 CPR · 아드레날린', '심정지에서 아드레날린 투여 용량·간격은?', '1mg을 3~5분마다', ['0.1mg을 30분마다', '10mg을 1분마다', '1mg을 1회만'], '아드레날린 1mg IV/IO를 3~5분마다 투여합니다.', '아드레날린 1mg IV/IO를 3~5분마다'],
    ['n29-amio', 29, '팀 CPR · 아미오다론', '제세동 후 적응 시 아미오다론 용량은?', '300mg', ['30mg', '3000mg', '3mg'], '적응 시 아미오다론 300mg을 투여합니다.', '아미오다론 300mg'],

    ['n30-angle', 30, '말초정맥관 · 천자 각도', '말초정맥관 천자 각도는?', '15~30°', ['10~15°', '45°~90°', '90°'], '베벨을 위로 향하게 하고 15~30°로 천자한 뒤 혈류 확인 시 각도를 낮춥니다.', '15~30° 각도로'],
    ['n30-tourniquet', 30, '말초정맥관 · 지혈대 위치', '말초정맥관 천자 시 지혈대는 어디에 감는가?', '천자 부위 10~15cm 위', ['천자 부위 2~3cm 위', '천자 부위 20~25cm 위', '천자 부위 30cm 위'], '천자 부위 10~15cm 위에 지혈대를 적용해 정맥을 충혈시킵니다.', '천자 부위 10~15cm 위'],
    ['n30-size', 30, '말초정맥관 · 카테터 G', '말초정맥관 삽입에 주로 쓰는 혈관 카테터 크기는?', '20~24G', ['14~16G', '26~28G', '10~12G'], '대부분의 수액·수혈에는 20~24G 혈관 카테터를 사용합니다.', '혈관 카테터(20~24G)'],
    ['n30-change', 30, '말초정맥관 · 교체 기간', '말초정맥관의 교체를 평가하는 기간은?', '72~96시간', ['12~24시간', '7~10일', '30일'], '말초 72~96시간 또는 임상 지표에 따라 교체를 평가합니다.', '72~96시간'],
    ['n30-pressure', 30, '말초정맥관 · 지혈대 압력', '지혈대는 약 몇 mmHg 정도로 1분 이상 두지 않는가?', '40mmHg 정도', ['10mmHg', '150mmHg', '300mmHg'], '지혈대는 40mmHg 정도로 1분 이상 두지 않고 소독 후 천자 직전에 풉니다.', '40mmHg 정도']
  ];

  function buildNumbers() {
    var out = [];
    NUM_SRC.forEach(function (row) {
      var id = row[0], sk = row[1], topic = row[2], q = row[3], ans = row[4], dist = row[5], ex = row[6], needle = row[7], deep = row[8];
      var opts = [{ t: ans, ok: true }].concat(dist.map(function (d) { return { t: d, ok: false }; }));
      opts = seededShuffle(opts, hashStr('num-' + id));
      out.push({ id: id, type: 'numbers', kind: 'choice', skillId: sk, topic: topic, q: q, opts: opts, ex: ex, src: needle, deep: deep ? 1 : 0 });
    });
    return out;
  }

  /* ③ 절차·유의사항 — 시나리오 단계(올바른 수행 고르기) */
  function buildJudge(sk) {
    var out = [], sc = sk.scenario;
    if (!sc || !sc.stages || !sc.stages.length) return out;
    sc.stages.forEach(function (st, j) {
      if (!st || !st.q || !st.opts) return;
      var opts = [];
      st.opts.forEach(function (o) { if (o && o.t != null) opts.push({ t: String(o.t), ok: !!o.ok, fb: o.fb ? String(o.fb) : '' }); });
      var okN = opts.filter(function (o) { return o.ok; }).length;
      if (okN !== 1 || opts.length < 2) return;
      var okOpt = opts.filter(function (o) { return o.ok; })[0];
      var sh = seededShuffle(opts, hashStr('pj-' + sk.id + '-' + j));
      var wrongFb = '';
      sh.forEach(function (o) { if (!o.ok && o.fb && !wrongFb) wrongFb = o.fb; });
      out.push({
        id: 'p' + sk.id + '.j' + j, type: 'procedure', kind: 'choice', sub: 'judge', skillId: sk.id,
        topic: (st.tag || '올바른 수행') + ' · 수행 판단', q: st.q, opts: sh,
        ex: okOpt.fb || '정답이 되는 수행을 확인하세요.',
        src: 'scenario.stages[' + j + ']'
      });
    });
    return out;
  }

  /* ③ 절차·유의사항 — 핵심 단계 다음 순서 */
  function buildOrder(sk) {
    var out = [], steps = sk.steps || [];
    if (steps.length < 6) return out;
    var anchors = [];
    for (var i = 0; i < steps.length - 1; i++) {
      if (!steps[i].core) continue;
      var nx = steps[i + 1];
      if (!nx || !nx.t) continue;
      if (String(nx.t).length > 110) continue;
      anchors.push(i);
    }
    if (!anchors.length) {
      for (var k = 1; k < steps.length - 2; k++) if (steps[k + 1] && String(steps[k + 1].t).length <= 110) anchors.push(k);
    }
    var chosen = [];
    function pickFrac(fr) { if (!anchors.length) return -1; return anchors[Math.min(anchors.length - 1, Math.floor(anchors.length * fr))]; }
    var a1 = pickFrac(0.2), a2 = pickFrac(0.68);
    if (a1 >= 0) chosen.push(a1);
    if (a2 >= 0 && a2 !== a1) chosen.push(a2);
    if (!chosen.length) chosen.push(Math.min(2, steps.length - 2));
    var used = {};
    chosen.forEach(function (ci) { used[ci] = 1; used[ci + 1] = 1; });
    chosen.forEach(function (ci) {
      var correct = steps[ci + 1];
      var corrN = normStep(correct.t);
      var distract = [];
      var blockedIdx = Object.assign({}, used);
      function tryAdd(j) {
        if (j < 0 || j >= steps.length || blockedIdx[j]) return;
        var tx = steps[j].t || '';
        if (!tx || tx.length > 110) return;
        var sn = normStep(tx);
        if (!sn || sn === corrN || sn.indexOf(corrN) !== -1 || corrN.indexOf(sn) !== -1) return;
        blockedIdx[j] = 1; distract.push({ t: String(tx), ok: false });
      }
      for (var off = 3; off < steps.length && distract.length < 3; off++) tryAdd((ci + off) % steps.length);
      for (var back = ci - 1; back >= 0 && distract.length < 3; back--) tryAdd(back);
      if (distract.length < 2) return;
      var opts = [{ t: String(correct.t), ok: true }].concat(distract);
      opts = seededShuffle(opts, hashStr('po-' + sk.id + '-' + ci));
      out.push({
        id: 'p' + sk.id + '.o' + ci, type: 'procedure', kind: 'choice', sub: 'order', skillId: sk.id,
        topic: '단계 순서 · 다음 단계',
        q: '「' + trimText(steps[ci].t, 96) + '」 다음에 이어서 해야 할 단계는?',
        opts: opts,
        ex: (ci + 2) + '단계 — ' + correct.t + (correct.tip ? ' (' + correct.tip + ')' : ''),
        src: 'steps[' + ci + '→' + (ci + 1) + ']'
      });
    });
    return out;
  }

  var BANK = { supplies: [], numbers: [], procedure: [] };
  var BY_QID = {};
  var BY_SKILL = { supplies: {}, numbers: {}, procedure: {} };
  (function buildBank() {
    SKILLS.forEach(function (sk) {
      var sq = buildSupplies(sk);
      if (sq) BANK.supplies.push(sq);
    });
    BANK.numbers = buildNumbers();
    SKILLS.forEach(function (sk) {
      var j = buildJudge(sk), o = buildOrder(sk);
      j.forEach(function (q) { BANK.procedure.push(q); });
      o.forEach(function (q) { BANK.procedure.push(q); });
    });
    TYPES.forEach(function (ty) {
      BANK[ty].forEach(function (q) {
        BY_QID[q.id] = q;
        var m = BY_SKILL[ty]; var arr = m[q.skillId] || (m[q.skillId] = []);
        arr.push(q);
      });
    });
  })();

  function typeCounts() {
    var o = {};
    TYPES.forEach(function (ty) { o[ty] = BANK[ty].length; });
    return o;
  }
  function skillTypeCount(ty, sid) { return (BY_SKILL[ty][sid] || []).length; }
  function skillsWithType(ty) {
    var out = [];
    SKILLS.forEach(function (sk) { if (skillTypeCount(ty, sk.id) > 0) out.push(sk); });
    return out;
  }

  /* ───────────────────────── 상태 ───────────────────────── */
  var SQ = { hubType: 'supplies', session: null };

  function typeFromRoute(r) {
    var t = r && r.qtype;
    return TYPES.indexOf(t) !== -1 ? t : SQ.hubType || 'supplies';
  }
  function skillLabel(id) { var sk = BY[id]; return sk ? (pad2(sk.id) + '. ' + sk.name) : ('#' + id); }
  function answerText(q) {
    var ok = q.opts.filter(function (o) { return o.ok; }).map(function (o) { return o.t; });
    return ok.join(' · ');
  }
  function shuffled(arr) { return seededShuffle(arr, (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0); }

  function sessionTitle(cfg) {
    if (cfg.kind === 'diagnose') return skillLabel(cfg.skill) + ' · 30초 진단';
    if (cfg.kind === 'wrong') return '오답 복습 · ' + TYPE_META[cfg.type].short;
    if (cfg.skill === 'all' || cfg.skill == null) return '전체 · ' + TYPE_META[cfg.type].short;
    return skillLabel(cfg.skill) + ' · ' + TYPE_META[cfg.type].short;
  }
  function sessionKey(cfg) {
    if (cfg.kind === 'diagnose') return 'diagnose:' + cfg.skill;
    if (cfg.kind === 'wrong') return 'wrong:' + cfg.type;
    return cfg.type + ':' + (cfg.skill == null ? 'all' : cfg.skill);
  }

  function buildItems(cfg) {
    var list = [];
    if (cfg.kind === 'wrong') {
      var st = readStore();
      var explicit = cfg.ids && cfg.ids.length;
      var ids = explicit ? cfg.ids : Object.keys(st.wrong);
      ids.forEach(function (id) {
        var q = BY_QID[id]; if (!q) return;
        if (!explicit && cfg.type && q.type !== cfg.type) return;
        list.push(q);
      });
      return shuffled(list).slice(0, 20);
    }
    if (cfg.kind === 'diagnose') {
      var sid = cfg.skill, picks = [];
      var sup = (BY_SKILL.supplies[sid] || [])[0];
      if (sup) picks.push(sup);
      var num = shuffled(BY_SKILL.numbers[sid] || []).slice(0, 2);
      picks = picks.concat(num);
      var proc = BY_SKILL.procedure[sid] || [];
      var judges = shuffled(proc.filter(function (q) { return q.sub === 'judge'; })).slice(0, 1);
      var orders = shuffled(proc.filter(function (q) { return q.sub === 'order'; })).slice(0, 1);
      picks = picks.concat(judges, orders);
      if (picks.length > 5) picks = picks.slice(0, 5);
      if (picks.length < 3) {
        var rest = shuffled((BY_SKILL.numbers[sid] || []).concat(proc)).filter(function (q) { return picks.indexOf(q) === -1; });
        while (picks.length < 3 && rest.length) picks.push(rest.shift());
      }
      return picks;
    }
    var all = cfg.skill === 'all' || cfg.skill == null ? BANK[cfg.type].slice() : (BY_SKILL[cfg.type][cfg.skill] || []).slice();
    if (cfg.skill === 'all' || cfg.skill == null) return shuffled(all).slice(0, 10);
    // 술기 하나 선택: 유형별 최대 문항 수 제한
    var cap = cfg.type === 'supplies' ? 1 : (cfg.type === 'numbers' ? 6 : 8);
    var mixed = shuffled(all);
    if (cfg.type === 'procedure') {
      var jj = mixed.filter(function (q) { return q.sub === 'judge'; });
      var oo = mixed.filter(function (q) { return q.sub === 'order'; });
      var out = [];
      for (var i = 0; i < cap && (jj.length || oo.length); i++) { out.push(jj.length && (i % 2 === 0 || !oo.length) ? jj.shift() : (oo.length ? oo.shift() : jj.shift())); }
      return out;
    }
    return mixed.slice(0, cap);
  }

  function startSession(cfg) {
    var items = cfg.ids && cfg.kind === 'retry' ? cfg.ids.map(function (id) { return BY_QID[id]; }).filter(Boolean) : buildItems(cfg);
    if (!items.length) return false;
    cfg.itemsIds = items.map(function (q) { return q.id; });
    SQ.session = {
      cfg: cfg, key: sessionKey(cfg), title: sessionTitle(cfg),
      items: items, idx: 0, selected: {}, picked: null, graded: false, grade: null,
      results: [], wrongIds: [], finished: false, saved: false, startedAt: Date.now()
    };
    return true;
  }

  function gradeCurrent() {
    var s = SQ.session; if (!s || s.graded) return;
    var q = s.items[s.idx];
    if (q.kind === 'multi') {
      var hit = 0, missed = 0, traps = 0, totalOk = 0;
      q.opts.forEach(function (o, i) {
        var sel = !!s.selected[i];
        if (o.ok) { totalOk++; if (sel) hit++; else missed++; }
        else if (sel) traps++;
      });
      var ok = (missed === 0 && traps === 0 && hit === totalOk);
      var score = Math.max(0, hit - traps);
      s.grade = { ok: ok, hit: hit, totalOk: totalOk, missed: missed, traps: traps, score: score, pct: totalOk ? Math.round(score / totalOk * 100) : 0 };
    } else {
      var pi = s.picked;
      var okc = pi != null && q.opts[pi] && q.opts[pi].ok;
      s.grade = { ok: !!okc, picked: pi };
    }
    s.graded = true;
    s.results[s.idx] = !!s.grade.ok;
    if (!s.grade.ok) s.wrongIds.push(q.id);
  }

  function finishSession() {
    var s = SQ.session; if (!s) return;
    s.finished = true;
    if (s.saved) return;
    s.saved = true;
    var st = readStore();
    var now = Date.now();
    s.items.forEach(function (q, i) {
      var ok = !!s.results[i];
      var rec = st.q[q.id] || { ok: 0, bad: 0, last: 0 };
      if (ok) { rec.ok++; delete st.wrong[q.id]; }
      else { rec.bad++; st.wrong[q.id] = { bad: (st.wrong[q.id] ? st.wrong[q.id].bad : 0) + 1, at: now }; }
      rec.last = now; st.q[q.id] = rec;
    });
    var correct = s.results.filter(Boolean).length, total = s.items.length;
    var pct = total ? Math.round(correct / total * 100) : 0;
    st.runs.push({ at: now, key: s.key, type: s.cfg.kind === 'diagnose' ? 'diagnose' : s.cfg.type, skill: s.cfg.skill == null ? 'all' : s.cfg.skill, total: total, correct: correct });
    if (st.runs.length > 40) st.runs = st.runs.slice(-40);
    var b = st.best[s.key];
    if (!b || pct > b.pct) st.best[s.key] = { pct: pct, at: now, total: total, correct: correct };
    writeStore(st);
  }

  /* ───────────────────────── 렌더: 허브 ───────────────────────── */
  function topNav() { try { return (window.NS_APP && NS_APP.topNavHTML) ? NS_APP.topNavHTML('skills') : ''; } catch (e) { return ''; } }

  function previewQuestion(ty) {
    if (ty === 'numbers') return BY_QID['n10-size-f'] || BANK.numbers[0];
    if (ty === 'procedure') return (BY_SKILL.procedure[10] || BANK.procedure).filter(function (q) { return q.sub === 'judge'; })[0] || BANK.procedure[0];
    return BY_SKILL.supplies[10][0] || BANK.supplies[0];
  }

  function hubStats(ty) {
    var st = readStore();
    var runs = st.runs.filter(function (r) { return r.type === ty; });
    var recent = runs.slice(-20);
    var avg = recent.length ? Math.round(recent.reduce(function (n, r) { return n + (r.total ? r.correct / r.total * 100 : 0); }, 0) / recent.length) : null;
    var wrongIds = Object.keys(st.wrong).filter(function (id) { var q = BY_QID[id]; return q && q.type === ty; });
    return { runs: runs.length, avg: avg, wrongIds: wrongIds, best: st.best, wrongAll: Object.keys(st.wrong) };
  }

  function optionListHTML(q, mode) {
    // mode: 'preview' — 비로그인 미리보기(비활성 · 정답 비노출)
    var h = '';
    q.opts.forEach(function (o, i) {
      if (mode === 'preview') {
        /* v2.62.0 — 비로그인 미리보기: 선택 불가한 예시 1문항. 옵션을 누르면 guest-lock 모달이 뜬다(sq-opt 잠금) */
        h += '<button type="button" class="sq-opt sq-opt-preview" data-act="sq-opt" data-i="' + i + '" aria-label="로그인 후 선택할 수 있어요"><span class="sq-box" aria-hidden="true"></span><span class="sq-tx">' + esc(o.t) + '</span></button>';
      }
    });
    return h;
  }

  function hubHTML(r) {
    var ty = typeFromRoute(r);
    SQ.hubType = ty;
    var meta = TYPE_META[ty];
    var st = hubStats(ty);
    var totalN = BANK[ty].length;
    var guest = isGuestNow();
    var skills = skillsWithType(ty);
    var html = topNav() + '<div class="page sq-page" id="sq-page">' +
      '<header class="skill-top"><a class="icon-btn back" href="#/" aria-label="홈으로">←</a><h2>술기 진단 퀴즈</h2><span class="top-space"></span></header>' +
      '<section class="card sq-hero" aria-label="퀴즈 요약">' +
        '<div class="sq-hero-kicker">⚡ 체크리스트보다 먼저, 30초 점검</div>' +
        '<h3 class="sq-hero-title">헷갈리는 준비물 · 수치 · 절차만 빠르게 확인</h3>' +
        '<p class="sq-hero-sub">급할 때는 암기 카드보다 퀴즈로 현재 상태를 먼저 점검해 보세요. 유치도뇨 카테터 Fr·삽입 cm처럼 헷갈리는 값도 모아 두었어요.</p>' +
        '<div class="sq-hero-stats">' +
          '<span><b>' + st.runs + '</b> 회 풀이</span>' +
          '<span><b>' + (st.avg == null ? '–' : st.avg + '%') + '</b> 최근 평균</span>' +
          '<span><b>' + st.wrongIds.length + '</b> 오답 문항</span>' +
        '</div>' +
      '</section>' +
      '<div class="sq-tabs" role="tablist" aria-label="퀴즈 유형">' +
        TYPES.map(function (t) {
          var on = t === ty;
          return '<button type="button" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" class="sq-tab' + (on ? ' on' : '') + '" data-act="sq-tab" data-type="' + t + '" id="sq-tab-' + t + '">' +
            '<span class="sq-tab-ic" aria-hidden="true">' + TYPE_META[t].icon + '</span><span class="sq-tab-tx">' + TYPE_META[t].short + '</span><span class="sq-tab-n">' + BANK[t].length + '</span></button>';
        }).join('') +
      '</div>' +
      '<section class="card sq-intro">' +
        '<div class="hd"><h3>' + meta.icon + ' ' + meta.name + '</h3><span class="small muted">' + totalN + '문항</span></div>' +
        '<p class="sq-desc">' + esc(meta.desc) + '</p>' +
        '<p class="sq-hint">✓ ' + esc(meta.hint) + '</p>' +
      '</section>';

    if (guest) {
      var pq = previewQuestion(ty);
      html += '<section class="card sq-preview" id="sq-preview">' +
        '<div class="sq-qtags"><span class="tag key">미리보기 예시 1문항</span><span class="tag">' + esc(pq.topic) + '</span></div>' +
        '<h3 class="sq-q">' + esc(pq.q) + '</h3>' +
        '<div class="sq-opts sq-opts-preview">' + optionListHTML(pq, 'preview') + '</div>' +
        '<p class="sq-locknote" id="sq-locknote">🔒 예시 1문항만 미리 볼 수 있어요. 로그인하면 <b>' + esc(meta.short) + ' ' + totalN + '문항</b>을 모두 풀고 점수·오답을 저장할 수 있어요.</p>' +
        '<button type="button" class="btn primary block" data-act="sq-start" data-type="' + ty + '" data-skill="all" id="sq-guest-start">🔑 로그인하고 ' + esc(meta.short) + ' 퀴즈 시작</button>' +
      '</section>' +
      '<section class="card sq-guest-note"><p class="small muted">비로그인 상태에서는 퀴즈 유형과 예시 1문항만 둘러볼 수 있어요. 술기 화면의 <b>먼저 퀴즈로 점검하기</b> 버튼도 로그인 후 이용할 수 있어요.</p></section>';
    } else {
      var wrongN = st.wrongIds.length;
      html += '<section class="card sq-startcard">' +
        '<button type="button" class="btn primary block sq-startall" data-act="sq-start" data-type="' + ty + '" data-skill="all" id="sq-start-all">전체 통합으로 시작 <small>' + Math.min(10, totalN) + '문항 랜덤 · 전체 ' + totalN + '문항</small></button>' +
        (wrongN ? '<button type="button" class="btn block sq-wrongbtn" data-act="sq-start-wrong" id="sq-start-wrong">🔁 오답만 다시 풀기 (' + wrongN + '문항)</button>' : '') +
      '</section>';
      if (wrongN) {
        var wl = st.wrongIds.slice(0, 8).map(function (id) { var q = BY_QID[id]; return q ? '<li><b>' + esc(skillLabel(q.skillId)) + '</b> · ' + esc(q.topic) + '<br><span class="sq-wrong-q">' + esc(trimText(q.q, 80)) + '</span></li>' : ''; }).join('');
        html += '<section class="card sq-wrongcard" id="sq-wrong-card"><div class="hd"><h3>📕 오답 노트</h3><span class="small muted">' + wrongN + '문항</span></div>' +
          '<ul class="sq-wronglist">' + wl + '</ul>' +
          (wrongN > 8 ? '<p class="small muted">+ ' + (wrongN - 8) + '문항 더 있어요</p>' : '') + '</section>';
      }
      html += '<section class="sq-skillsec" id="sq-skill-list"><h3 class="sq-listtitle">술기별로 풀기 <span class="small muted">' + skills.length + '종</span></h3><div class="sq-skill-list">' +
        skills.map(function (sk) {
          var n = skillTypeCount(ty, sk.id);
          var b = st.best[ty + ':' + sk.id];
          var best = b ? ' · 최고 ' + b.pct + '%' : '';
          return '<button type="button" class="sq-skill-row" data-act="sq-start" data-type="' + ty + '" data-skill="' + sk.id + '">' +
            '<span class="sq-row-num">' + pad2(sk.id) + '</span>' +
            '<span class="sq-row-tx"><b>' + esc(sk.name) + '</b><small>' + n + '문항' + best + '</small></span>' +
            '<span class="sq-row-go" aria-hidden="true">시작 →</span>' +
          '</button>';
        }).join('') +
      '</div></section>';
    }
    html += '</div>';
    return html;
  }

  /* ───────────────────────── 렌더: 풀이 ───────────────────────── */
  function optionClass(q, o, i, s) {
    var cls = 'sq-opt';
    var badge = '';
    if (!s.graded) {
      if (q.kind === 'multi') { if (s.selected[i]) cls += ' sel'; }
      else { if (s.picked === i) cls += ' sel'; }
      return { cls: cls, badge: '' };
    }
    if (q.kind === 'multi') {
      var sel = !!s.selected[i];
      if (o.ok) {
        if (sel) { cls += ' ok'; badge = '<span class="sq-badge ok">정답</span>'; }
        else { cls += ' missed'; badge = '<span class="sq-badge missed">누락</span>'; }
      } else if (sel) { cls += ' trap'; badge = '<span class="sq-badge trap">함정</span>'; }
      else cls += ' dim';
    } else {
      if (o.ok) { cls += ' ok'; badge = '<span class="sq-badge ok">정답</span>'; }
      else if (s.picked === i) { cls += ' trap'; badge = '<span class="sq-badge trap">오답</span>'; }
      else cls += ' dim';
    }
    return { cls: cls, badge: badge };
  }

  function wrongListHTML(s) {
    if (!s.wrongIds.length) return '';
    var items = s.wrongIds.map(function (id) {
      var q = BY_QID[id]; if (!q) return '';
      return '<li class="sq-wrong-item"><div class="sq-wrong-meta"><span class="tag">' + esc(skillLabel(q.skillId)) + '</span><span class="tag key">' + esc(q.topic) + '</span></div>' +
        '<p class="sq-wrong-q">' + esc(q.q) + '</p>' +
        '<p class="sq-wrong-a"><b>정답</b> ' + esc(answerText(q)) + '</p>' +
        (q.ex ? '<p class="sq-wrong-ex"><b>해설</b> ' + esc(q.ex) + '</p>' : '') + '</li>';
    }).join('');
    return '<section class="card sq-wrongresult" id="sq-wrong-result"><div class="hd"><h3>틀린 문항 해설</h3><span class="small muted">' + s.wrongIds.length + '문항</span></div><ul class="sq-wronglist">' + items + '</ul></section>';
  }

  function runHTML() {
    var s = SQ.session;
    if (!s) return '';
    if (s.finished) {
      var correct = s.results.filter(Boolean).length, total = s.items.length, pct = total ? Math.round(correct / total * 100) : 0;
      var emoji = pct >= 90 ? '🎉' : pct >= 70 ? '👏' : '💪';
      var msg = pct === 100 ? '만점이에요! 이 범위는 완벽하게 외웠어요.' : (pct >= 90 ? '거의 다 외웠어요! 틀린 문항만 확인하면 완벽해요.' : (pct >= 70 ? '잘하고 있어요. 틀린 문항만 다시 풀어 보세요.' : '헷갈리는 부분이 많네요. 해설을 보고 틀린 문항부터 다시 풀어 보세요.'));
      return topNav() + '<div class="page sq-page sq-run-page" id="sq-run">' +
        '<header class="skill-top"><button type="button" class="icon-btn back" data-act="sq-exit" id="sq-exit-btn" aria-label="퀴즈 목록으로">←</button><h2>' + esc(s.title) + '</h2><span class="top-space"></span></header>' +
        '<section class="card sq-result" id="sq-result">' +
          '<div class="sq-res-emoji" aria-hidden="true">' + emoji + '</div>' +
          '<div class="sq-res-score"><b>' + correct + '</b> / ' + total + ' <span class="small muted">(' + pct + '%)</span></div>' +
          '<p class="small muted sq-res-msg">' + msg + '</p>' +
          '<div class="sq-res-actions">' +
            (s.wrongIds.length ? '<button type="button" class="btn primary block" data-act="sq-retry-wrong" id="sq-retry-wrong-btn">틀린 문제만 다시 풀기 (' + s.wrongIds.length + '문항)</button>' : '') +
            '<button type="button" class="btn block" data-act="sq-retry" id="sq-retry-btn">같은 범위 다시 풀기</button>' +
            '<button type="button" class="btn ghost block" data-act="sq-exit" id="sq-result-hub">퀴즈 허브로</button>' +
          '</div>' +
        '</section>' +
        wrongListHTML(s) +
      '</div>';
    }
    var q = s.items[s.idx];
    var n = s.items.length;
    var prog = Math.round((s.idx + (s.graded ? 1 : 0)) / n * 100);
    var optsHtml = q.opts.map(function (o, i) {
      var oc = optionClass(q, o, i, s);
      var disabled = s.graded || (q.kind === 'choice');
      return '<button type="button" class="' + oc.cls + '" data-act="sq-opt" data-i="' + i + '"' + (s.graded ? ' disabled aria-disabled="true"' : '') + ' aria-pressed="' + ((q.kind === 'multi' ? !!s.selected[i] : s.picked === i) ? 'true' : 'false') + '">' +
        '<span class="sq-box" aria-hidden="true">' + (q.kind === 'multi' ? '✓' : '') + '</span>' +
        '<span class="sq-tx">' + esc(o.t) + '</span>' + oc.badge +
      '</button>';
    }).join('');
    var feedback = '';
    if (s.graded) {
      if (q.kind === 'multi') {
        var g = s.grade;
        feedback = '<div class="sq-fb ' + (g.ok ? 'ok' : 'bad') + '" id="sq-feedback">' +
          '<div class="sq-fb-head">' + (g.ok ? '✅ 완벽해요! 필요한 준비물을 모두 골랐어요.' : '⚠️ 다시 확인해 보세요.') + '</div>' +
          '<div class="sq-fb-stats"><span>정답 <b>' + g.hit + '</b>/' + g.totalOk + '</span><span>누락 <b>' + g.missed + '</b></span><span>함정 <b>' + g.traps + '</b></span><span>점수 <b>' + g.pct + '%</b></span></div>' +
          (g.ok ? '' : '<p class="sq-fb-ex"><b>해설</b> ' + esc(q.ex) + '</p>') +
        '</div>';
      } else {
        var pickedOpt = s.picked != null ? q.opts[s.picked] : null;
        feedback = '<div class="sq-fb ' + (s.grade.ok ? 'ok' : 'bad') + '" id="sq-feedback">' +
          '<div class="sq-fb-head">' + (s.grade.ok ? '✅ 정답이에요!' : '❌ 아쉬워요. 정답은 「' + esc(answerText(q)) + '」') + '</div>' +
          (!s.grade.ok && pickedOpt && pickedOpt.fb ? '<p class="sq-fb-wrong"><b>선택한 항목</b> ' + esc(pickedOpt.fb) + '</p>' : '') +
          '<p class="sq-fb-ex"><b>해설</b> ' + esc(q.ex) + '</p>' +
        '</div>';
      }
    }
    var submitDisabled = q.kind === 'multi' && !Object.keys(s.selected).some(function (k) { return s.selected[k]; });
    var actions = '';
    if (!s.graded) {
      if (q.kind === 'multi') actions = '<button type="button" class="btn primary block" data-act="sq-submit" id="sq-submit-btn"' + (submitDisabled ? ' disabled aria-disabled="true"' : '') + '>제출하기</button>';
    } else {
      actions = '<button type="button" class="btn primary block" data-act="sq-next" id="sq-next-btn">' + (s.idx === n - 1 ? '결과 보기' : '다음 문제 →') + '</button>';
    }
    return topNav() + '<div class="page sq-page sq-run-page" id="sq-run">' +
      '<header class="skill-top"><button type="button" class="icon-btn back" data-act="sq-exit" id="sq-exit-btn" aria-label="퀴즈 목록으로">←</button><h2>' + esc(s.title) + '</h2><span class="sq-count" id="sq-count">' + (s.idx + 1) + ' / ' + n + '</span></header>' +
      '<div class="sq-runbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + prog + '"><i style="width:' + prog + '%"></i></div>' +
      '<section class="card sq-qcard">' +
        '<div class="sq-qtags"><span class="tag key">' + esc(TYPE_META[q.type].short) + '</span><span class="tag">' + esc(q.topic) + '</span></div>' +
        '<h3 class="sq-q" id="sq-question">' + esc(q.q) + '</h3>' +
        '<p class="sq-qhint">' + (q.kind === 'multi' ? '필요한 준비물을 <b>모두</b> 고르세요. 여러 개 선택할 수 있어요.' : '하나를 고르면 바로 채점돼요.') + '</p>' +
        '<div class="sq-opts' + (q.kind === 'multi' ? ' is-multi' : '') + '" id="sq-opts">' + optsHtml + '</div>' +
        feedback +
        '<div class="sq-actions" id="sq-actions">' + actions + '</div>' +
      '</section>' +
    '</div>';
  }

  function isGuestNow() { try { return !!(window.NS_AUTH && NS_AUTH.isAuthed && !NS_AUTH.isAuthed()); } catch (e) { return false; } }

  function html(r) {
    try {
      if (r && r.qmode === 'run' && SQ.session) return runHTML();
      return hubHTML(r || {});
    } catch (e) {
      try { if (window.console) console.error('[skquiz]', e); } catch (e2) {}
      return '<div class="page"><div class="empty"><b>퀴즈를 불러오지 못했어요.</b><p>잠시 후 다시 시도해 주세요.</p></div></div>';
    }
  }

  /* ───────────────────────── 액션 ───────────────────────── */
  function goHash(h) {
    if ((location.hash || '') === h) return false;
    try { location.hash = h; } catch (e) {}
    return true;
  }

  function handleAction(act, t, e, ctx) {
    var rerender = (ctx && ctx.rerender) || function () { try { window.NS_APP && NS_APP.rerender && NS_APP.rerender(); } catch (er) {} };
    if (act === 'sq-tab') {
      var ty = t.getAttribute('data-type');
      if (TYPES.indexOf(ty) === -1) return true;
      SQ.hubType = ty;
      if (!goHash('#/quiz/' + ty)) rerender();
      return true;
    }
    if (act === 'sq-start') {
      var ty2 = t.getAttribute('data-type') || SQ.hubType;
      var sk = t.getAttribute('data-skill') || 'all';
      var cfg;
      if (ty2 === 'diagnose') cfg = { kind: 'diagnose', skill: +sk, type: 'diagnose' };
      else cfg = { kind: 'type', type: ty2, skill: sk === 'all' ? 'all' : +sk };
      if (!startSession(cfg)) return true;
      if (TYPES.indexOf(ty2) !== -1) SQ.hubType = ty2;
      if (!goHash('#/quiz/run')) rerender();
      return true;
    }
    if (act === 'sq-start-wrong') {
      var tw = SQ.hubType;
      if (!startSession({ kind: 'wrong', type: tw, skill: 'all', ids: null })) return true;
      if (!goHash('#/quiz/run')) rerender();
      return true;
    }
    var s = SQ.session;
    if (act === 'sq-exit') {
      var back = '#/quiz/' + (SQ.hubType || 'supplies');
      if (!goHash(back)) rerender();
      return true;
    }
    if (!s) return true;
    if (act === 'sq-opt') {
      if (s.graded || s.finished) return true;
      var i = parseInt(t.getAttribute('data-i'), 10);
      var q = s.items[s.idx];
      if (isNaN(i) || !q.opts[i]) return true;
      if (q.kind === 'multi') {
        if (s.selected[i]) delete s.selected[i]; else s.selected[i] = true;
        rerender(); return true;
      }
      s.picked = i; gradeCurrent(); rerender(); return true;
    }
    if (act === 'sq-submit') {
      if (s.graded || s.finished) return true;
      var qq = s.items[s.idx];
      if (qq.kind !== 'multi') return true;
      if (!Object.keys(s.selected).some(function (k) { return s.selected[k]; })) return true;
      gradeCurrent(); rerender(); return true;
    }
    if (act === 'sq-next') {
      if (!s.graded || s.finished) return true;
      if (s.idx >= s.items.length - 1) { finishSession(); rerender(); return true; }
      s.idx++; s.selected = {}; s.picked = null; s.graded = false; s.grade = null;
      rerender(); return true;
    }
    if (act === 'sq-retry-wrong') {
      if (!s.wrongIds.length) return true;
      var ids = s.wrongIds.slice();
      var prevType = s.cfg.kind === 'diagnose' ? 'procedure' : s.cfg.type;
      if (!startSession({ kind: 'wrong', type: prevType, skill: s.cfg.skill, ids: ids })) return true;
      if (!goHash('#/quiz/run')) rerender();
      return true;
    }
    if (act === 'sq-retry') {
      var cfg2 = { kind: s.cfg.kind === 'wrong' ? 'wrong' : s.cfg.kind, type: s.cfg.type, skill: s.cfg.skill, ids: s.cfg.kind === 'wrong' ? s.cfg.ids : null };
      if (cfg2.kind === 'diagnose') cfg2 = { kind: 'diagnose', skill: s.cfg.skill, type: 'diagnose' };
      if (s.cfg.kind === 'retry' || s.cfg.kind === 'exact') cfg2.ids = s.cfg.itemsIds || null;
      if (!startSession(cfg2)) return true;
      rerender(); return true;
    }
    return true;
  }

  window.NS_SKQUIZ = {
    version: VERSION,
    html: html,
    handleAction: handleAction,
    bank: BANK,
    byId: BY_QID,
    bySkill: BY_SKILL,
    skillId: function () { var r = null; try { r = NS_APP && NS_APP.route ? NS_APP.route() : null; } catch (e) {} return r && r.view === 'quiz' ? 1 : 0; },
    debug: function () {
      var s = SQ.session;
      return {
        version: VERSION, hubType: SQ.hubType,
        counts: typeCounts(),
        hasSession: !!s,
        session: s ? { key: s.key, title: s.title, idx: s.idx, total: s.items.length, graded: s.graded, finished: s.finished, wrongIds: s.wrongIds.length, qid: s.items[s.idx] ? s.items[s.idx].id : null } : null
      };
    },
    NUM_SRC: NUM_SRC
  };
})();
