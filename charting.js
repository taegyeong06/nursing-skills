/* Rnloom v1.2.0 — 간호기록지(차팅) 실전 연습
   ① ✍️ 차팅 작성 연습: 실제 병동 차팅지 양식에 직접 작성 + 약어 퀵 삽입 + 5항목 첨삭 + 모범 DAR/서술형 비교
   ② 🔍 차팅 읽기·해석 연습: 랜덤 환자·바이탈·약어로 구성된 차팅지 18세트 + 해석 3문항 + 약어 풀이표 + 임상 해설 */
(function () {
  'use strict';
  var D = window.NS_CHARTING_DATA || { ABBREV: [], WRITE_CASES: [], READ_SETS: [] };
  var CASES = D.WRITE_CASES || [];
  var SETS = D.READ_SETS || [];
  var ABBREV = D.ABBREV || [];
  var QUICK = ['호소함', 'V/S', 'notified to Dr.', 'c/w', 'f/u', 'apply', 'PRN', 'POD #', 's/p', 'NPO', 'IVS', 'I/O', 'Foley', 'BR', 'O2', 'q', 'ac', 'pc', 'qHS', 'stat'];

  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function ri(rng, a, b) { return Math.floor(rng() * (b - a + 1)) + a; }
  function lsGet(k, def) { try { var raw = localStorage.getItem('ns.' + k); return raw === null ? def : JSON.parse(raw); } catch (e) { return def; } }
  function lsSet(k, v) { try { localStorage.setItem('ns.' + k, JSON.stringify(v)); } catch (e) {} try { if (window.NS_AUTH && NS_AUTH.isStudyKey && NS_AUTH.isStudyKey(k)) NS_AUTH.scheduleSync(); } catch (e) {} }
  function rerender() { var A = window.NS_APP || {}; if (A.rerender) A.rerender(); else { try { window.dispatchEvent(new Event('hashchange')); } catch (e) {} } }
  function nowStr() { var d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }

  function loadSaved() {
    var o = lsGet('charting', null);
    if (!o || typeof o !== 'object') o = {};
    if (!Array.isArray(o.writeHistory)) o.writeHistory = [];
    if (!Array.isArray(o.readHistory)) o.readHistory = [];
    o.writeRuns = +o.writeRuns || 0; o.writeBest = +o.writeBest || 0; o.readRuns = +o.readRuns || 0;
    o.readCorrect = +o.readCorrect || 0; o.readQuestions = +o.readQuestions || 0;
    return o;
  }
  var saved = loadSaved();
  function persist() { lsSet('charting', saved); }

  var st = {
    screen: 'home', subApplied: '', caseId: null, free: false,
    draft: blankDraft('08:00', 'RN 김간호'), result: null, read: null,
    lastField: '', message: '', _focusBack: null
  };
  function blankDraft(time, sign) {
    return { mode: 'DAR', time: time || '', focus: '', d: '', a: '', r: '', s: '', o: '', p: '', note: '', sign: sign || 'RN 김간호' };
  }

  var FREE_CASE = {
    id: '__free', cc: '원하는 주호소', free: true, cat: '자유 차팅', title: '자유 차팅 — 내가 정한 임상 상황으로 기록하기',
    dept: '자유 병동', ward: '원하는 병동 · 호실', sex: 'F', age: 62, dx: '원하는 진단명', cc: '원하는 주호소', allergy: '없음', doctor: '담당의', date: '2026-12-20', time: '08:00',
    scenario: '자유롭게 임상 상황을 정해 간호기록지에 써 보세요. (예: 활력징후 변화, 투약 후 반응, 낙상, 교육, 배액 증가 등) 채점은 ① 객관적 수치 ② 시간·부위·경로·용량 ③ 중재 후 환자 반응 ④ 의사 보고·지시(또는 교육·확인) ⑤ 객관적 표현 ⑥ 초점·시간·서명 기준으로 진행됩니다.',
    focusHint: '',
    modelDAR: 'D: 08:00 V/S 측정 및 주관적 호소 확인. (예: BT 38.2℃, HR 102회/분, BP 118/72 mmHg, SpO2 95%)\nA: 담당 의사에게 보고(08:05 notified to Dr.) 후 처방에 따라 중재 시행함. (약명·제형·용량·경로·투여 간격 명시 — 예: acetaminophen 1T 650mg PO PRN)\nR: 중재 30분 후 재측정·재사정 결과를 수치로 기록. (예: BT 37.6℃로 하강, 증상 완화됨)',
    modelNarrative: '08:00 (상황) 호소 및 활력징후 측정 결과 BT 38.2℃, HR 102회/분, BP 118/72 mmHg, SpO2 95% 확인됨. 08:05 담당 의사에게 보고 후 처방에 따라 (약명·용량·경로) 시행함. 30분 후 재측정 시 BT 37.6℃로 하강하고 증상 완화됨.',
    keyPoints: ['객관적 자료(D)는 반드시 수치(BP·BT·HR·RR·SpO2·BST·NRS)로 적어요.', '중재(A)에는 시간·부위·경로·용량과 의사 보고·지시를 함께 적어요.', '반응(R)에는 재측정 수치나 증상 변화를 구체적으로 적어요.', '"괜찮아 보임", "상태 좋음", "많이 아파함" 같은 모호한 표현은 피해요.']
  };
  function caseById(id) { if (id === '__free') return FREE_CASE; for (var i = 0; i < CASES.length; i++) if (CASES[i].id === id) return CASES[i]; return null; }
  function caseIdx(id) { for (var i = 0; i < CASES.length; i++) if (CASES[i].id === id) return i; return 0; }

  var VAGUE = ['괜찮아 보임', '괜찮아보임', '상태 좋음', '상태 좋아 보임', '많이 아파함', '아파 보임', '힘들어 보임', '나빠 보임', '안 좋아 보임', '좋아 보임', '많이 힘들어 보임', '잘 이해하심', '교육 잘함', '좀 기운 없어 보임', '약간 아파함', '조금 아파함', '불편해 보임', '이상해 보임', '헛소리를 함', '열이 좀 있는 것 같음', '붓기가 좀 있어 보임', '소변이 적은 것 같음', '피가 좀 나옴', '가래가 많은 것 같음', '좀 답답해 보임', '숨이 많이 차 보임', '토할 것 같아 보임', '속이 안 좋아 보임', '머리가 좀 아파 보임', '잘 적응함', '별 문제 없음', '특이사항 없음'];

  function vitalHits(text) {
    var hits = [];
    if (/\d{2,3}\s*\/\s*\d{2,3}/.test(text)) hits.push('BP');
    if (/(BT|체온|temp)[^\d]{0,8}\d{2}(\.\d)?|\d{2}\.\d\s*(℃|°C)/i.test(text)) hits.push('BT');
    if (/(HR|맥박|심박)[^\d]{0,8}\d{2,3}|\d{2,3}\s*회\s*\/?\s*분/.test(text)) hits.push('HR');
    if (/(RR|호흡)[^\d]{0,8}\d{1,2}/i.test(text)) hits.push('RR');
    if (/(SpO2|SpO₂|산소포화도)[^\d]{0,8}\d{2,3}|\d{2,3}\s*%/.test(text)) hits.push('SpO2');
    if (/(BST|혈당)[^\d]{0,8}\d{2,3}/i.test(text)) hits.push('BST');
    if (/(NRS|통증)[^\d]{0,8}\d{1,2}|\d{1,2}\s*점/.test(text)) hits.push('통증점수');
    return hits;
  }

  function draftBody(draft) {
    if (draft.mode === 'DAR') return { D: draft.d || '', A: draft.a || '', R: draft.r || '' };
    if (draft.mode === 'SOAP') return { S: draft.s || '', O: draft.o || '', A: draft.a || '', P: draft.p || '' };
    return { note: draft.note || '' };
  }
  function draftPlain(draft) {
    var b = draftBody(draft); return Object.keys(b).map(function (k) { return (k === 'note' ? '' : k + ': ') + b[k]; }).join('\n').trim();
  }

  /* ══════════ 채점·첨삭 엔진 (작성 연습) ══════════ */
  function gradeWrite(c, draft) {
    var body = draftPlain(draft);
    var full = body;
    var all = full + '\n' + (draft.focus || '') + '\n' + (draft.sign || '');
    var items = [];
    var isFree = !c || c.free || !c.numbers;

    /* ① 객관적 수치 */
    var numMatched = [], numMissed = [];
    if (!isFree) {
      (c.numbers || []).forEach(function (n) { if (new RegExp(n.pat).test(full)) numMatched.push(n.label); else numMissed.push(n.label); });
    }
    var numRatio = isFree ? Math.min(1, vitalHits(full).length / 2) : ((c.numbers && c.numbers.length) ? numMatched.length / c.numbers.length : 1);
    var numScore = Math.round(25 * numRatio);
    items.push({ key: 'numbers', label: '① 객관적 수치(BP·BT·HR·SpO₂ 등) 포함', got: numScore, max: 25, ok: numRatio >= 0.999,
      detail: isFree
        ? ('기록된 수치: ' + (vitalHits(full).join(', ') || '없음') + ' — BP·BT·HR·RR·SpO₂·BST·통증점수 중 2종 이상을 권장해요.')
        : (numMissed.length ? '누락된 수치: ' + numMissed.join(', ') + ' · 기록됨: ' + (numMatched.join(', ') || '없음') : '모든 핵심 수치가 기록되었어요: ' + numMatched.join(', ')) });

    /* ② 시간·부위·경로·용량 */
    var timeOk = /\d{1,2}:\d{2}/.test(all) || /\d{1,2}\s*시/.test(all);
    var detOk = [], detMiss = [];
    if (!isFree) {
      (c.details || []).forEach(function (d) { if (new RegExp(d.pat).test(full)) detOk.push(d.label); else detMiss.push(d.label); });
    } else {
      var doseOk = /(\d+(\.\d+)?\s*(mg|mL|L|g|단위|unit|U|cc|gtt))/i.test(full) || /(POD\s*#?\s*\d|O2\s*\d|NRS\s*\d)/i.test(full);
      var routeOk = /(경구|PO|IV|정맥|근육|IM|피하|SC|비강|NC|흡인|apply|flush|투여|시행)/.test(full);
      if (doseOk || routeOk) detOk.push('용량·경로'); else detMiss.push('용량·경로(예: 1T 650mg PO PRN, O2 2L/min NC)');
      if (/(부위|복부|우측|좌측|전완|손등|고관절|발목|흉관|기관|L-tube|Foley|CVC|삽입\s*부위|절개|발목|머리)/.test(full)) detOk.push('부위'); else detMiss.push('부위');
    }
    var detRatio = isFree ? (detOk.length / 2) : ((c.details && c.details.length) ? detOk.length / c.details.length : 1);
    var detScore = Math.round(15 * Math.min(1, detRatio)) + (timeOk ? 5 : 0);
    items.push({ key: 'details', label: '② 시간·부위·경로·용량 명시', got: detScore, max: 20, ok: timeOk && detMiss.length === 0,
      detail: (timeOk ? '시간 기록 ✓' : '시간 누락(예: 08:30)') + (detMiss.length ? ' · 보완: ' + detMiss.join(', ') : ' · ' + (detOk.join(', ') || '구체적 정보 확인')) });

    /* ③ 중재 후 환자 반응(Response) */
    var respOk = (!isFree && c.response) ? new RegExp(c.response.pat).test(full) : /(호전|감소|완화|안정|회복|유지|내려|하강|상승|악화|변화\s*없음|소실|양호|해소|멈추|가라앉)/.test(full);
    items.push({ key: 'response', label: '③ 중재 후 환자 반응(Response) 기재', got: respOk ? 20 : 0, max: 20, ok: respOk,
      detail: respOk ? '중재 후 반응(수치·증상 변화)이 기록되었어요.' : '중재 후 재측정 수치나 환자 반응(예: BT 하강, NRS 3점으로 감소, 완화됨)을 적어 주세요.' });

    /* ④ 의사 보고(Notify 시간·내용·지시) */
    var repPat = (!isFree && c.report) ? c.report.pat : '(notified|노티|보고|Dr\\.?|의사)';
    var insPat = (!isFree && c.report) ? c.report.instr : '(지시|처방|order|지시받|교육|확인|이해|다시\\s*말)';
    var repOk = new RegExp(repPat).test(full), insOk = new RegExp(insPat).test(full);
    var repScore = repOk ? (insOk ? 20 : 12) : 0;
    var repLabel = (!isFree && c.reportLabel) ? c.reportLabel : '④ 의사 보고(Notify 시간·내용·지시)';
    items.push({ key: 'report', label: repLabel, got: repScore, max: 20, ok: repOk && insOk,
      detail: repOk ? (insOk ? '보고와 지시(또는 교육·확인) 내용이 함께 기록되었어요.' : '보고는 있으나 지시·처방(또는 확인·이해) 내용을 함께 적어 주세요(예: "notified to Dr. — acetaminophen 1T 650mg PO PRN order").') : '의사 보고 또는 핵심 확인 내용이 기록되지 않았어요(예: "08:35 notified to Dr. 이지훈 — acetaminophen 1T 650mg PO PRN order").' });

    /* ⑤ 비권장 주관적·모호한 표현 */
    var vagueFound = [];
    VAGUE.forEach(function (v) { if (full.indexOf(v) !== -1) vagueFound.push(v); });
    var wordCount = full.replace(/\s/g, '').length;
    var objScore = Math.max(0, 10 - 5 * vagueFound.length);
    if (wordCount < 25) objScore = Math.min(objScore, 5);
    items.push({ key: 'objective', label: '⑤ 객관적·구체적 표현 (모호한 표현 지적)', got: objScore, max: 10, ok: objScore >= 10,
      detail: vagueFound.length ? '모호한 표현 지적: "' + vagueFound.join('", "') + '" → 수치·관찰 사실로 바꿔 쓰세요.' : (wordCount < 25 ? '기록이 너무 짧아요. 관찰·중재·반응을 구체적으로 적어 주세요.' : '모호한 주관적 표현 없이 객관적으로 기록되었어요.') });

    /* ⑥ 초점·시간·서명 */
    var signOk = !!(draft.sign && draft.sign.trim()), focusOk = !!(draft.focus && draft.focus.trim()), dateOk = !!(draft.time && /\d{1,2}:\d{2}/.test(draft.time));
    var formScore = (signOk ? 2 : 0) + (focusOk ? 2 : 0) + (dateOk ? 1 : 0);
    items.push({ key: 'format', label: '⑥ 초점(Focus)·작성시간·서명', got: formScore, max: 5, ok: formScore === 5,
      detail: [focusOk ? '초점 ✓' : '초점(Focus) 누락', dateOk ? '시간 ✓' : '작성시간 형식(HH:MM) 확인', signOk ? '서명 ✓' : '서명 누락'].join(' · ') });

    var score = items.reduce(function (a, b) { return a + b.got; }, 0);
    return { score: score, pass: score >= 80, items: items, vague: vagueFound, wordCount: wordCount };
  }

  /* ══════════ 랜덤 차팅 빌더 (읽기·해석 모드) ══════════ */
  var NAME_F = ['김정희', '이순자', '박미경', '최은영', '정옥순', '강혜진', '윤숙자', '한미란', '오경자', '신유진', '권오순', '임세라'];
  var NAME_M = ['박영수', '최동훈', '강성호', '임재현', '조병철', '배상혁', '황두현', '김도윤', '문현우', '장태호', '서준혁', '노경민'];
  var FLOAT_KEYS = { bt: 1, bt2: 1, wt: 1, temp: 1 };

  function buildRead(set, rng) {
    rng = rng || Math.random;
    var vars = {};
    var sex = set.sex === 'M' ? 'M' : 'F';
    var age = ri(rng, set.age[0], set.age[1]);
    var pool = sex === 'F' ? NAME_F : NAME_M;
    vars.name = pool[Math.floor(rng() * pool.length)];
    vars.age = age; vars.sexLabel = sex === 'F' ? '여' : '남';
    vars.regNo = '2026-' + ri(rng, 1000, 9899);
    vars.ward = set.ward; vars.room = set.ward + ' ' + ri(rng, 1, 9) + '0' + ri(rng, 1, 9) + '호';
    vars.dx = set.dx; vars.allergy = set.allergy; vars.doctor = set.doctor; vars.nurse = set.nurse; vars.cc = set.cc || '';
    vars.date = set.dates[Math.floor(rng() * set.dates.length)];
    Object.keys(set.vars || {}).forEach(function (k) {
      var r = set.vars[k];
      if (!Array.isArray(r)) { vars[k] = r; return; }
      if (r[0] === r[1]) { vars[k] = r[0]; return; }
      if (FLOAT_KEYS[k]) vars[k] = (Math.round((r[0] + rng() * (r[1] - r[0])) * 10) / 10).toFixed(1);
      else vars[k] = ri(rng, r[0], r[1]);
    });
    if (vars.sys != null && vars.dia != null) vars.bp = vars.sys + '/' + vars.dia;
    if (vars.sys2 != null && vars.dia2 != null) vars.bp2 = vars.sys2 + '/' + vars.dia2;
    function fill(s) { return String(s == null ? '' : s).replace(/\{\{(\w+)\}\}/g, function (m, k) { return vars[k] != null ? String(vars[k]) : m; }); }
    var entries = set.entries.map(function (e) { return { time: fill(e.time), focus: fill(e.focus), note: fill(e.note), sign: e.sign ? fill(e.sign) : ('RN ' + vars.nurse) }; });
    var questions = set.questions.map(function (q) {
      var opts = [{ t: fill(q.ok), ok: true, fb: fill(q.okFb || '') }];
      (q.no || []).forEach(function (w) { opts.push({ t: fill(w[0]), ok: false, fb: fill(w[1]) }); });
      for (var i = opts.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var tmp = opts[i]; opts[i] = opts[j]; opts[j] = tmp; }
      return { type: q.type, q: fill(q.q), opts: opts, explain: fill(q.explain) };
    });
    var abbrevs = (set.abbrevs || []).map(function (a) { return { ab: fill(a.ab), mean: fill(a.mean) }; });
    return {
      id: set.id, cat: set.cat, title: fill(set.title), date: vars.date,
      patient: { name: vars.name, sexLabel: vars.sexLabel, age: age, regNo: vars.regNo, ward: vars.ward, room: vars.room, dx: vars.dx, cc: vars.cc, allergy: vars.allergy, doctor: vars.doctor, nurse: vars.nurse },
      entries: entries, questions: questions, abbrevs: abbrevs, explain: fill(set.explain)
    };
  }
  function readSetById(id) { for (var i = 0; i < SETS.length; i++) if (SETS[i].id === id) return SETS[i]; return null; }

  /* ══════════ 화면 구성 ══════════ */
  function topbar(title, step, rightHtml, backAct) {
    return '<header class="osce-topbar chart-topbar">' +
      '<button class="icon-btn back" data-act="' + (backAct || 'chart-go-home') + '" aria-label="뒤로">←</button>' +
      '<div class="osce-top-title"><b>' + esc(title) + '</b>' + (step ? '<span>' + esc(step) + '</span>' : '') + '</div>' +
      '<div class="osce-top-right">' + (rightHtml || '<a class="osce-home-link" href="#/">홈</a>') + '</div>' +
    '</header>';
  }
  function tabsHTML(active) {
    return '<nav class="chart-tabs" aria-label="차팅 연습 모드">' +
      '<button class="chart-tab' + (active === 'write' ? ' on' : '') + '" data-act="chart-go-write" aria-pressed="' + (active === 'write') + '">✍️ 차팅 작성 연습</button>' +
      '<button class="chart-tab' + (active === 'read' ? ' on' : '') + '" data-act="chart-go-read" aria-pressed="' + (active === 'read') + '">🔍 차팅 읽기·해석</button>' +
    '</nav>';
  }
  function quickBarHTML() {
    return '<div class="chart-quickbar" id="chart-quickbar" role="toolbar" aria-label="병원 차팅 약어 빠른 삽입">' +
      '<span class="cq-label">빠른 삽입</span>' +
      QUICK.map(function (ab) { return '<button type="button" class="cq-btn" data-act="chart-ins" data-txt="' + esc(ab + ' ') + '" title="커서 위치에 삽입">' + esc(ab) + '</button>'; }).join('') +
    '</div>';
  }
  function paperHeadHTML(p) {
    return '<div class="chart-head">' +
      '<div class="ch-hospital"><div class="ch-logo" aria-hidden="true"><svg viewBox="0 0 32 32" width="26" height="26"><rect x="2" y="2" width="28" height="28" rx="7" fill="#1F5FA8"/><path d="M16 8v16M8 16h16" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg></div>' +
        '<div><b>RNLOOM MEDICAL CENTER</b><span>간호본부 · Nursing Department</span></div></div>' +
      '<div class="ch-form-title"><b>간호기록지</b><span>NURSING PROGRESS NOTE</span></div>' +
    '</div>' +
    '<div class="chart-pt">' +
      '<div class="cp-row"><span class="cp-pair"><span class="cp-k">등록번호</span><span class="cp-v">' + esc(p.regNo) + '</span></span><span class="cp-pair"><span class="cp-k">환자명</span><span class="cp-v">' + esc(p.name) + '</span></span><span class="cp-pair"><span class="cp-k">성별/나이</span><span class="cp-v">' + esc(p.sexLabel) + ' / ' + esc(p.age) + '세</span></span></div>' +
      '<div class="cp-row"><span class="cp-pair"><span class="cp-k">병동/호실</span><span class="cp-v">' + esc(p.room) + '</span></span><span class="cp-pair"><span class="cp-k">입원일</span><span class="cp-v">' + esc(p.admit || p.date) + '</span></span><span class="cp-pair"><span class="cp-k">주진단명</span><span class="cp-v">' + esc(p.dx) + '</span></span></div>' +
      '<div class="cp-row"><span class="cp-pair cp-cc"><span class="cp-k">주호소(c.c)</span><span class="cp-v">' + esc(p.cc || '—') + '</span></span></div>' +
      '<div class="cp-row"><span class="cp-pair"><span class="cp-k">알레르기</span><span class="cp-v' + (p.allergy && p.allergy !== '없음' ? ' cp-allergy' : '') + '">' + (p.allergy && p.allergy !== '없음' ? '⚠ ' + esc(p.allergy) : '없음') + '</span></span><span class="cp-pair"><span class="cp-k">담당의</span><span class="cp-v">' + esc(p.doctor) + ' Dr.</span></span><span class="cp-pair"><span class="cp-k">작성일</span><span class="cp-v">' + esc(p.date) + '</span></span></div>' +
    '</div>';
  }

  /* ── 홈 (모드 선택) ── */
  function homeHTML() {
    var wAvg = saved.writeRuns ? Math.round(saved.writeHistory.slice(0, 10).reduce(function (a, x) { return a + x.score; }, 0) / Math.min(10, saved.writeHistory.length)) : 0;
    var rRate = saved.readQuestions ? Math.round(saved.readCorrect / saved.readQuestions * 100) : 0;
    return '<div class="focus-shell chart-shell"><div class="page chart-page" id="chart-home">' +
      topbar('차팅 실전 연습', '간호기록지(Charting) Lab', '<a class="osce-home-link" href="#/">홈</a>', 'chart-home-link') +
      '<section class="chart-hero">' +
        '<span class="osce-kicker">✍️ NURSING CHARTING LAB</span>' +
        '<h2>진짜 차팅지에 쓰고,<br>차팅지를 읽고 해석해요</h2>' +
        '<p>실제 병동 간호기록지 양식(병원 헤더 · 날짜/시간 · 초점(Focus) · DAR/서술형 · 서명란) 위에서 직접 작성하고 첨삭받거나, 랜덤 차팅을 읽고 임상 판단 문제를 풀어요.</p>' +
      '</section>' +
      '<div class="chart-mode-grid">' +
        '<button class="chart-mode-card write" data-act="chart-go-write" id="chart-mode-write">' +
          '<span class="cmc-ic" aria-hidden="true">✍️</span>' +
          '<span class="cmc-body"><b class="cmc-name">차팅 작성 연습</b>' +
            '<span class="cmc-desc">병동 임상 케이스 ' + CASES.length + '개 + 자유 차팅. 차팅지에 직접 쓰고 약어 퀵 삽입 → 6항목 첨삭 + 모범 DAR/서술형 비교.</span>' +
            '<span class="cmc-chips"><span class="cmc-chip">' + CASES.length + '개 케이스</span><span class="cmc-chip">약어 퀵 삽입</span><span class="cmc-chip">모범 차팅 비교</span></span>' +
            '<span class="cmc-stat">' + (saved.writeRuns ? '작성 ' + saved.writeRuns + '회 · 최고 ' + saved.writeBest + '점 · 최근 평균 ' + wAvg + '점' : '아직 작성 기록이 없어요 · 첫 케이스로 시작해 보세요') + '</span>' +
          '</span><span class="cmc-go" aria-hidden="true">→</span>' +
        '</button>' +
        '<button class="chart-mode-card read" data-act="chart-go-read" id="chart-mode-read">' +
          '<span class="cmc-ic" aria-hidden="true">🔍</span>' +
          '<span class="cmc-body"><b class="cmc-name">차팅 읽기·해석 연습</b>' +
            '<span class="cmc-desc">랜덤 환자·바이탈·병원 약어(POD #, NPO, notified to Dr., PRN, s/p, IVS, I/O, Foley…)로 구성된 차팅 ' + SETS.length + '세트. 해석 3문항 → 약어 풀이표 + 임상 해설.</span>' +
            '<span class="cmc-chips"><span class="cmc-chip">' + SETS.length + '세트</span><span class="cmc-chip">매번 랜덤 환자·수치</span><span class="cmc-chip">약어 풀이표</span><span class="cmc-chip">임상 해설</span></span>' +
            '<span class="cmc-stat">' + (saved.readRuns ? '해석 ' + saved.readRuns + '회 · 정답률 ' + rRate + '% (' + saved.readCorrect + '/' + saved.readQuestions + '문항)' : '아직 읽기 기록이 없어요 · 랜덤 차팅으로 시작해 보세요') + '</span>' +
          '</span><span class="cmc-go" aria-hidden="true">→</span>' +
        '</button>' +
      '</div>' +
      '<details class="card fold chart-abbr-guide"><summary>📖 병원 실무 약어 빠른 정리 (' + ABBREV.length + '개)</summary><div class="fold-body"><div class="chart-abbr-grid">' +
        ABBREV.map(function (a) { return '<div class="cag-row"><b>' + esc(a.ab) + '</b><span>' + esc(a.mean) + '</span></div>'; }).join('') +
      '</div></div></details>' +
      '</div></div>';
  }

  /* ── 작성 목록 ── */
  function writeListHTML() {
    var tiles = CASES.map(function (c, i) {
      var h = saved.writeHistory.filter(function (x) { return x.caseId === c.id; })[0];
      return '<button class="chart-case-card" data-act="chart-open-case" data-id="' + esc(c.id) + '" id="chart-case-' + esc(c.id) + '">' +
        '<span class="ccc-top"><span class="ccc-cat">' + esc(c.cat) + '</span>' + (h ? '<span class="ccc-best">최근 ' + h.score + '점</span>' : '<span class="ccc-best none">미작성</span>') + '</span>' +
        '<b class="ccc-title">' + esc(c.title) + '</b>' +
        '<span class="ccc-meta">' + esc(c.dept) + ' · ' + esc(c.ward) + ' · ' + (c.sex === 'F' ? '여' : '남') + '/' + c.age + '세 · ' + esc(c.dx) + '</span>' +
      '</button>';
    }).join('');
    return '<div class="focus-shell chart-shell"><div class="page chart-page" id="chart-write-list">' +
      topbar('차팅 작성 연습', '병동 케이스 ' + CASES.length + '개 + 자유 차팅', '<a class="osce-home-link" href="#/">홈</a>', 'chart-go-home') +
      tabsHTML('write') +
      '<section class="chart-list-hero"><div><h3>어떤 상황을 차팅해 볼까요?</h3><p>실제 병동에서 자주 겪는 ' + CASES.length + '개 상황이에요. 상황을 읽고 차팅지에 DAR(또는 SOAP·서술형)로 기록한 뒤 첨삭을 받아 보세요.</p></div>' +
        '<div class="chart-list-btns"><button class="btn primary" data-act="chart-random-write" id="chart-random-write"><span aria-hidden="true">🎲</span> 랜덤 케이스</button>' +
        '<button class="btn ghost" data-act="chart-open-free" id="chart-open-free">📝 자유 차팅</button></div></section>' +
      '<div class="chart-case-grid">' + tiles + '</div>' +
      '</div></div>';
  }

  /* ── 작성 화면 ── */
  function writeHeaderInfo(c) {
    if (c.free) return { regNo: '—', name: '자유 환자', sexLabel: c.sex === 'F' ? '여' : '남', age: c.age, room: c.ward, admit: c.date, dx: c.dx, cc: c.cc, allergy: c.allergy, doctor: c.doctor, date: c.date };
    var idx = caseIdx(c.id);
    var names = ['김정희', '박영수', '이순자', '최동훈', '정미경', '강성호', '윤숙자', '임재현', '한미란', '조병철', '오경자', '배상혁', '신유진', '권오순', '황두현'];
    var nm = names[idx % names.length];
    var admit = c.id === 'w-fever' || c.id === 'w-postop-pain' ? '2026-12-18' : (idx % 2 === 0 ? '2026-12-18' : '2026-12-19');
    return { regNo: '2026-' + (4200 + idx * 37), name: nm, sexLabel: c.sex === 'F' ? '여' : '남', age: c.age, room: c.ward, admit: admit, dx: c.dx, cc: c.cc, allergy: c.allergy, doctor: c.doctor, date: c.date };
  }
  function writeEditHTML() {
    var c = caseById(st.caseId) || FREE_CASE;
    var d = st.draft;
    var info = writeHeaderInfo(c);
    var bodyCells = '';
    if (d.mode === 'DAR') {
      bodyCells = '<div class="cf-row"><span class="cf-badge cf-d">D</span><span class="cf-k">Data<br><small>객관적 자료·증상</small></span><textarea id="chart-d" data-chart="d" class="cf-ta" rows="2" placeholder="예) 08:30 오한·발열을 호소함. BT 38.6℃, HR 104회/분, BP 96/58 mmHg, RR 22회/분, SpO2 94% 측정됨.">' + esc(d.d) + '</textarea></div>' +
        '<div class="cf-row"><span class="cf-badge cf-a">A</span><span class="cf-k">Action<br><small>중재·보고·투약</small></span><textarea id="chart-a" data-chart="a" class="cf-ta" rows="2" placeholder="예) 08:35 담당 의사 이지훈에게 notified to Dr. — acetaminophen 1T 650mg PO PRN order. 투여함.">' + esc(d.a) + '</textarea></div>' +
        '<div class="cf-row"><span class="cf-badge cf-r">R</span><span class="cf-k">Response<br><small>중재 후 반응</small></span><textarea id="chart-r" data-chart="r" class="cf-ta" rows="2" placeholder="예) 09:00 재측정 시 BT 37.8℃, HR 92회/분으로 감소. 오한 완화되어 안정됨.">' + esc(d.r) + '</textarea></div>';
    } else if (d.mode === 'SOAP') {
      bodyCells = '<div class="cf-row"><span class="cf-badge cf-d">S</span><span class="cf-k">Subjective<br><small>주관적 호소</small></span><textarea id="chart-s" data-chart="s" class="cf-ta" rows="2" placeholder="예) 환자: &quot;오한이 들고 머리가 아파요&quot;라고 호소함.">' + esc(d.s) + '</textarea></div>' +
        '<div class="cf-row"><span class="cf-badge cf-d">O</span><span class="cf-k">Objective<br><small>객관적 자료</small></span><textarea id="chart-o" data-chart="o" class="cf-ta" rows="2" placeholder="예) BT 38.6℃, HR 104회/분, BP 96/58 mmHg, SpO2 94%.">' + esc(d.o) + '</textarea></div>' +
        '<div class="cf-row"><span class="cf-badge cf-a">A</span><span class="cf-k">Assessment<br><small>사정·보고·중재</small></span><textarea id="chart-a" data-chart="a" class="cf-ta" rows="2" placeholder="예) 발열로 판단. 08:35 notified to Dr. 이지훈 — acetaminophen 1T 650mg PO PRN 시행. 수분 섭취 격려.">' + esc(d.a) + '</textarea></div>' +
        '<div class="cf-row"><span class="cf-badge cf-r">P</span><span class="cf-k">Plan<br><small>계획·재사정</small></span><textarea id="chart-p" data-chart="p" class="cf-ta" rows="2" placeholder="예) 09:00 재측정 시 BT 37.8℃로 감소. 1시간 후 V/S f/u 예정.">' + esc(d.p) + '</textarea></div>';
    } else {
      bodyCells = '<div class="cf-row single"><span class="cf-badge cf-n">✎</span><span class="cf-k">서술형<br><small>시간 순서로 한 번에</small></span><textarea id="chart-note" data-chart="note" class="cf-ta" rows="6" placeholder="예) 08:30 오한·발열 호소하며 BT 38.6℃, HR 104회/분, BP 96/58 mmHg, RR 22회/분, SpO2 94% 측정됨. 08:35 담당 의사 이지훈에게 보고 후 아세트아미노펜 1T 650mg PO PRN 투여함. 09:00 재측정 시 BT 37.8℃로 감소, 오한 완화됨.">' + esc(d.note) + '</textarea></div>';
    }
    return '<div class="focus-shell chart-shell"><div class="page chart-page" id="chart-write-edit">' +
      topbar('차팅 작성 연습', c.free ? '자유 차팅' : c.cat, '<button class="mini-link chart-top-link" data-act="chart-write-list">목록</button>', 'chart-write-list') +
      '<section class="chart-case-brief" id="chart-case-brief">' +
        '<div class="ccb-hd"><span class="scn-arc chart-cat-pill">' + esc(c.cat) + '</span><b>' + esc(c.title) + '</b></div>' +
        '<p>' + esc(c.scenario) + '</p>' +
        (c.free ? '' : '<p class="ccb-tip">💡 <b>작성 팁</b> — D(객관적 수치) → A(중재·보고) → R(환자 반응) 순으로, 시간·부위·용량·경로·의사 보고 내용을 모두 넣어 보세요.</p>') +
      '</section>' +
      '<div class="chart-fmt-bar" role="group" aria-label="차팅 형식 선택">' +
        '<span class="cfb-label">기록 형식</span>' +
        ['DAR', 'SOAP', '서술형'].map(function (m) { return '<button class="cfb-btn' + (d.mode === m ? ' on' : '') + '" data-act="chart-fmt" data-fmt="' + (m === '서술형' ? 'narrative' : m) + '" aria-pressed="' + (d.mode === (m === '서술형' ? 'narrative' : m)) + '">' + m + '</button>'; }).join('') +
      '</div>' +
      '<div class="chart-paper" id="chart-paper-write" aria-label="간호기록지 작성 양식">' +
        paperHeadHTML(info) +
        '<div class="chart-table" role="table" aria-label="간호기록">' +
          '<div class="ct-head" role="row"><span class="cth c-time">날짜 / 시간</span><span class="cth c-focus">초점<br>Focus</span><span class="cth c-note">간호기록 (D / A / R · SOAP · 서술형)</span><span class="cth c-sign">서명<br>RN</span></div>' +
          '<div class="ct-row" role="row">' +
            '<div class="ct-cell c-time"><span class="ct-date">' + esc(info.date) + '</span><input id="chart-time" data-chart="time" class="ct-input ct-time-in" type="text" inputmode="numeric" value="' + esc(d.time) + '" placeholder="08:30" aria-label="작성 시간"></div>' +
            '<div class="ct-cell c-focus"><input id="chart-focus" data-chart="focus" class="ct-input ct-focus-in" type="text" value="' + esc(d.focus) + '" placeholder="' + esc(c.focusHint || '예: 발열') + '" aria-label="초점 Focus"></div>' +
            '<div class="ct-cell c-note">' + bodyCells + '</div>' +
            '<div class="ct-cell c-sign"><input id="chart-sign" data-chart="sign" class="ct-input ct-sign-in" type="text" value="' + esc(d.sign) + '" placeholder="예: 홍길동 RN" aria-label="서명"></div>' +
          '</div>' +
        '</div>' +
        '<div class="chart-paper-foot"><span>Rnloom Charting Lab · 실제 간호기록지 양식</span><span class="cpf-page">No. ________</span></div>' +
      '</div>' +
      quickBarHTML() +
      (st.message ? '<div class="chart-msg" role="status">' + esc(st.message) + '</div>' : '') +
      '<div class="chart-bottom"><button class="btn primary block" data-act="chart-submit" id="chart-submit">제출하고 첨삭 받기</button></div>' +
      '</div></div>';
  }

  /* ── 작성 결과 (첨삭) ── */
  function draftBlockHTML(draft) {
    var b = draftBody(draft);
    if (draft.mode === 'narrative') return '<p class="cm-note">' + esc(b.note || '(작성 내용 없음)') + '</p>';
    var keys = Object.keys(b);
    if (draft.mode === 'SOAP') keys = ['S', 'O', 'A', 'P'];
    else keys = ['D', 'A', 'R'];
    return keys.map(function (k) { return '<div class="cm-row"><span class="cf-badge cf-' + k.toLowerCase() + '">' + k + '</span><p>' + esc(b[k] || '(비어 있음)') + '</p></div>'; }).join('');
  }
  function writeResultHTML() {
    var res = st.result; if (!res) return writeListHTML();
    var c = caseById(res.caseId) || FREE_CASE;
    var g = res.grade, d = res.draft;
    var ringDeg = Math.round(g.score * 3.6);
    var itemsHtml = g.items.map(function (it) {
      return '<div class="chart-grade-item ' + (it.ok ? 'ok' : 'bad') + '">' +
        '<div class="cgi-top"><span class="cgi-mark" aria-hidden="true">' + (it.ok ? '✓' : '✗') + '</span><b class="cgi-label">' + esc(it.label) + '</b><span class="cgi-pt">' + it.got + ' / ' + it.max + '점</span></div>' +
        '<p class="cgi-detail">' + esc(it.detail) + '</p></div>';
    }).join('');
    var vagueHtml = g.vague.length ? '<div class="chart-vague-box" id="chart-vague-box"><b>⚠ 모호한 주관적 표현이 발견되었어요</b><ul>' +
      g.vague.map(function (v) { return '<li>"' + esc(v) + '" → 관찰한 사실·수치·환자 표현으로 바꿔 쓰세요. (예: "아파 보임" → "NRS 7점 호소함")</li>'; }).join('') + '</ul></div>' : '';
    return '<div class="focus-shell chart-shell"><div class="page chart-page" id="chart-write-result">' +
      topbar('차팅 첨삭 결과', c.title, '<button class="mini-link chart-top-link" data-act="chart-write-list">목록</button>', 'chart-write-list') +
      '<div class="chart-result-hero card">' +
        '<div class="chart-ring" style="--deg:' + ringDeg + 'deg" role="img" aria-label="점수 ' + g.score + '점"><div><b>' + g.score + '</b><span>/ 100</span></div></div>' +
        '<div class="crh-tx"><div class="verdict ' + (g.pass ? 'pass' : 'fail') + '">' + (g.pass ? '합격 (PASS)' : '불합격 (재도전)') + '</div>' +
          '<div class="crh-title">' + esc(c.cat) + ' · ' + esc(c.title) + '</div>' +
          '<div class="small muted">합격 기준 80점 · 6항목 첨삭 (수치·시간/용량·반응·보고·표현·형식)</div></div>' +
      '</div>' +
      '<h3 class="section-title">📋 항목별 첨삭</h3>' +
      '<div class="chart-grade-list" id="chart-grade-list">' + itemsHtml + '</div>' +
      vagueHtml +
      '<h3 class="section-title">📝 내 차팅 ↔ 모범 차팅 비교</h3>' +
      '<div class="chart-compare" id="chart-compare">' +
        '<section class="cmp-col mine"><div class="cmp-hd"><span class="cmp-tag">내 차팅</span><span class="small muted">' + esc(d.focus || '초점 미입력') + ' · ' + esc(d.time || '--:--') + ' · ' + esc(d.sign || '서명 없음') + '</span></div>' +
          '<div class="cmp-paper">' + draftBlockHTML(d) + '</div></section>' +
        '<section class="cmp-col model"><div class="cmp-hd"><span class="cmp-tag">모범 차팅 (DAR)</span></div>' +
          '<div class="cmp-paper model">' + esc(c.modelDAR || '').split('\n').map(function (ln) { return '<p>' + esc(ln) + '</p>'; }).join('') +
          (c.modelNarrative ? '<details class="cmp-alt"><summary>서술형 모범 보기</summary><p>' + esc(c.modelNarrative) + '</p></details>' : '') + '</div></section>' +
      '</div>' +
      '<section class="chart-keypoints" id="chart-keypoints"><b>💡 이 케이스의 핵심 차팅 포인트</b><ul>' + (c.keyPoints || []).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></section>' +
      '<div class="osce-report-actions">' +
        '<button class="btn primary block" data-act="chart-retry" id="chart-retry">✍️ 같은 케이스 다시 쓰기</button>' +
        '<button class="btn block" data-act="chart-random-write">🎲 다른 랜덤 케이스</button>' +
        '<button class="btn block" data-act="chart-go-read">🔍 차팅 읽기·해석 연습</button>' +
      '</div>' +
      '</div></div>';
  }

  /* ── 읽기·해석 목록 ── */
  function readListHTML() {
    var tiles = SETS.map(function (s) {
      return '<button class="chart-case-card read" data-act="chart-open-read" data-id="' + esc(s.id) + '" id="chart-read-' + esc(s.id) + '">' +
        '<span class="ccc-top"><span class="ccc-cat read">' + esc(s.cat) + '</span><span class="ccc-best none">약어 ' + (s.abbrevs ? s.abbrevs.length : 0) + '개</span></span>' +
        '<b class="ccc-title">' + esc(s.title) + '</b>' +
        '<span class="ccc-meta">' + esc(s.ward) + ' · ' + esc(s.dx) + ' · 랜덤 환자·바이탈</span>' +
      '</button>';
    }).join('');
    var rRate = saved.readQuestions ? Math.round(saved.readCorrect / saved.readQuestions * 100) : 0;
    return '<div class="focus-shell chart-shell"><div class="page chart-page" id="chart-read-list">' +
      topbar('차팅 읽기·해석 연습', '리얼 간호기록 ' + SETS.length + '세트', '<a class="osce-home-link" href="#/">홈</a>', 'chart-go-home') +
      tabsHTML('read') +
      '<section class="chart-list-hero"><div><h3>차팅지를 읽고 임상 판단을 해석해요</h3><p>환자 정보·바이탈 수치·병원 약어가 매번 랜덤으로 바뀌는 간호기록지를 읽고 ① 약어·기록 해석 ② 이상 징후·우선순위 ③ 누락·오류 찾기 3문항을 풀어요. 풀이 후 약어 풀이표와 상세 임상 해설이 바로 나옵니다.</p></div>' +
        '<div class="chart-list-btns"><button class="btn primary" data-act="chart-read-random" id="chart-read-random"><span aria-hidden="true">🎲</span> 랜덤 차팅 읽기</button></div></section>' +
      (saved.readRuns ? '<p class="chart-read-stat">📊 지금까지 ' + saved.readRuns + '세트 · ' + saved.readQuestions + '문항 중 ' + saved.readCorrect + '문항 정답 (' + rRate + '%)</p>' : '') +
      '<div class="chart-case-grid">' + tiles + '</div>' +
      '</div></div>';
  }

  /* ── 읽기·해석 진행 ── */
  function readPlayHTML() {
    var rd = st.read; if (!rd || !rd.built) return readListHTML();
    var b = rd.built, p = b.patient, sub = rd.submitted;
    var rows = b.entries.map(function (e) {
      return '<div class="ct-row read" role="row">' +
        '<div class="ct-cell c-time"><span class="ct-date">' + esc(b.date) + '</span><span class="ct-time-txt">' + esc(e.time) + '</span></div>' +
        '<div class="ct-cell c-focus"><span class="ct-focus-txt">' + esc(e.focus) + '</span></div>' +
        '<div class="ct-cell c-note"><p class="ct-note-txt">' + esc(e.note) + '</p></div>' +
        '<div class="ct-cell c-sign"><span class="ct-sign-txt">' + esc(e.sign) + '</span></div>' +
      '</div>';
    }).join('');
    var chips = b.abbrevs.map(function (a) { return '<span class="chart-abbr-chip">' + esc(a.ab) + '</span>'; }).join('');
    var qHtml = b.questions.map(function (q, qi) {
      var ans = rd.answers[qi];
      var opts = q.opts.map(function (o, oi) {
        var cls = 'cq-opt';
        if (sub) { if (o.ok) cls += ' correct'; else if (ans === oi) cls += ' wrong'; }
        else if (ans === oi) cls += ' picked';
        return '<button class="' + cls + '" data-act="chart-read-opt" data-q="' + qi + '" data-i="' + oi + '"' + (sub ? ' disabled' : '') + ' aria-pressed="' + (ans === oi) + '">' +
          '<span class="cq-no">' + (oi + 1) + '</span><span class="cq-t">' + esc(o.t) + '</span>' +
          (sub && o.ok ? '<span class="cq-mark" aria-hidden="true">✓</span>' : (sub && ans === oi ? '<span class="cq-mark" aria-hidden="true">✗</span>' : '')) +
        '</button>';
      }).join('');
      var fb = '';
      if (sub) {
        var picked = ans != null ? q.opts[ans] : null;
        var okOpt = q.opts.filter(function (o) { return o.ok; })[0];
        fb = '<div class="cq-fb ' + (picked && picked.ok ? 'ok' : 'bad') + '"><b>' + (picked && picked.ok ? '정답 ✓' : '오답 ✗') + '</b>' +
          '<p><b>해설</b> ' + esc(q.explain) + '</p>' +
          (picked && !picked.ok && picked.fb ? '<p class="cq-wrongfb"><b>내 선택의 문제점</b> ' + esc(picked.fb) + '</p>' : '') +
          (okOpt ? '<p class="cq-okfb"><b>정답</b> ' + esc(okOpt.t) + '</p>' : '') + '</div>';
      }
      return '<div class="chart-q' + (sub ? (rd.answers[qi] != null && q.opts[rd.answers[qi]].ok ? ' ok' : ' bad') : '') + '" data-qi="' + qi + '">' +
        '<div class="cq-hd"><span class="cq-type">' + esc(q.type) + '</span><span class="cq-num">Q' + (qi + 1) + '</span></div>' +
        '<p class="cq-q">' + esc(q.q) + '</p>' + opts + fb + '</div>';
    }).join('');
    var answered = b.questions.filter(function (q, qi) { return rd.answers[qi] != null; }).length;
    var resultTop = '';
    if (sub) {
      var correct = b.questions.filter(function (q, qi) { return rd.answers[qi] != null && q.opts[rd.answers[qi]].ok; }).length;
      resultTop = '<div class="chart-read-result card" id="chart-read-result">' +
        '<div class="crr-hd"><b>해석 결과</b><span class="crr-score">' + b.questions.length + '문항 중 <b>' + correct + '</b>문항 정답</span></div>' +
        '<h4>📖 약어 풀이표</h4><div class="chart-abbr-table" id="chart-abbr-table">' +
          b.abbrevs.map(function (a) { return '<div class="cat-row"><b>' + esc(a.ab) + '</b><span>' + esc(a.mean) + '</span></div>'; }).join('') +
        '</div>' +
        '<h4>🩺 상세 임상 해설</h4><p class="crr-explain" id="chart-read-explain">' + esc(b.explain) + '</p>' +
        '<div class="osce-report-actions">' +
          '<button class="btn primary block" data-act="chart-read-next" id="chart-read-next">🎲 다음 랜덤 차팅</button>' +
          '<button class="btn block" data-act="chart-read-list">읽기 목록으로</button>' +
          '<button class="btn block" data-act="chart-go-write">✍️ 차팅 작성 연습으로</button>' +
        '</div></div>';
    }
    return '<div class="focus-shell chart-shell"><div class="page chart-page" id="chart-read-play">' +
      topbar('차팅 읽기·해석', b.cat, '<button class="mini-link chart-top-link" data-act="chart-read-list">목록</button>', 'chart-read-list') +
      '<section class="chart-case-brief read"><div class="ccb-hd"><span class="scn-arc chart-cat-pill read">' + esc(b.cat) + '</span><b>' + esc(b.title) + '</b></div>' +
        '<p>아래 간호기록지를 읽고 문제를 풀어 보세요. 환자 정보·바이탈 수치·약어 의미는 매번 랜덤이에요.</p></section>' +
      '<div class="chart-paper read" id="chart-paper-read" aria-label="읽기용 간호기록지">' +
        paperHeadHTML({ regNo: p.regNo, name: p.name, sexLabel: p.sexLabel, age: p.age, room: p.room, admit: p.date, dx: p.dx, cc: p.cc, allergy: p.allergy, doctor: p.doctor, date: b.date }) +
        '<div class="chart-table read" role="table" aria-label="간호기록">' +
          '<div class="ct-head" role="row"><span class="cth c-time">날짜 / 시간</span><span class="cth c-focus">초점<br>Focus</span><span class="cth c-note">간호기록 (D / A / R · 서술형)</span><span class="cth c-sign">서명<br>RN</span></div>' +
          rows +
        '</div>' +
        '<div class="chart-paper-foot"><span>RNLOOM MEDICAL CENTER · Nursing Progress Note</span><span class="cpf-page">Sheet 1/1</span></div>' +
      '</div>' +
      '<div class="chart-abbr-strip"><span class="cas-label">이 차팅에 쓰인 약어</span>' + chips + '</div>' +
      '<h3 class="section-title">🔍 해석·임상 판단 문제</h3>' +
      '<div class="chart-q-list" id="chart-q-list">' + qHtml + '</div>' +
      (sub ? resultTop :
        (st.message ? '<div class="chart-msg" role="status">' + esc(st.message) + '</div>' : '') +
        '<div class="chart-bottom"><button class="btn primary block" data-act="chart-read-submit" id="chart-read-submit">' + (answered === b.questions.length ? '정답 확인 · 해설 보기' : '답 선택 (' + answered + ' / ' + b.questions.length + ')') + '</button></div>') +
      '</div></div>';
  }

  /* ══════════ 상태 전환 · 이벤트 ══════════ */
  function openWrite(id) {
    var c = caseById(id); if (!c) return;
    st.caseId = c.id; st.free = !!c.free; st.result = null; st.message = '';
    st.draft = blankDraft(c.time || '08:00', 'RN 김간호');
    st.screen = 'write-edit';
    rerender();
  }
  function startRead(setId) {
    var set = setId ? readSetById(setId) : null;
    if (!set) {
      var pool = SETS.slice();
      if (st.read && st.read.setId && pool.length > 1) pool = pool.filter(function (s) { return s.id !== st.read.setId; });
      set = pool[Math.floor(Math.random() * pool.length)];
    }
    if (!set) return;
    st.read = { setId: set.id, built: buildRead(set), answers: {}, submitted: false, correct: 0 };
    st.message = '';
    st.screen = 'read-play';
    rerender();
  }

  function onClick(act, t) {
    if (!act || act.indexOf('chart-') !== 0) return false;
    if (act === 'chart-home-link') { location.hash = '#/'; return true; }
    if (act === 'chart-go-home') { st.screen = 'home'; st.message = ''; rerender(); return true; }
    if (act === 'chart-go-write') { st.screen = 'write-list'; st.message = ''; rerender(); return true; }
    if (act === 'chart-go-read') { st.screen = (st.read && st.read.built && !st.read.submitted) ? 'read-play' : 'read-list'; st.message = ''; rerender(); return true; }
    if (act === 'chart-write-list') { st.screen = 'write-list'; st.message = ''; rerender(); return true; }
    if (act === 'chart-read-list') { st.screen = 'read-list'; st.message = ''; rerender(); return true; }
    if (act === 'chart-open-case') { openWrite(t.getAttribute('data-id')); return true; }
    if (act === 'chart-open-free') { openWrite('__free'); return true; }
    if (act === 'chart-random-write') {
      var poolW = CASES.slice();
      if (st.caseId && poolW.length > 1) poolW = poolW.filter(function (c) { return c.id !== st.caseId; });
      openWrite(poolW[Math.floor(Math.random() * poolW.length)].id); return true;
    }
    if (act === 'chart-fmt') { st.draft.mode = t.getAttribute('data-fmt') || 'DAR'; rerender(); return true; }
    if (act === 'chart-ins') {
      var txt = t.getAttribute('data-txt') || '';
      var fid = st.lastField || (st.draft.mode === 'narrative' ? 'chart-note' : (st.draft.mode === 'SOAP' ? 'chart-s' : 'chart-d'));
      var key = FIELD_MAP[fid] || 'd';
      if (key === 'focus') { st.draft.focus = (st.draft.focus || '') + txt.trim(); fid = 'chart-focus'; }
      else if (key === 'time') { st.draft.time = (st.draft.time || '') + txt.trim(); fid = 'chart-time'; }
      else if (key === 'sign') { st.draft.sign = (st.draft.sign || '') + txt.trim(); fid = 'chart-sign'; }
      else { st.draft[key] = (st.draft[key] || '') + txt; }
      st.lastField = fid; st._focusBack = fid;
      rerender(); return true;
    }
    if (act === 'chart-submit') {
      var c = caseById(st.caseId) || FREE_CASE;
      var mkeys = st.draft.mode === 'DAR' ? ['d', 'a', 'r'] : (st.draft.mode === 'SOAP' ? ['s', 'o', 'a', 'p'] : ['note']);
      var contentLen = mkeys.reduce(function (n, k) { return n + String(st.draft[k] || '').trim().length; }, 0);
      if (contentLen < 2) { st.message = '차팅 내용을 먼저 입력해 주세요.'; rerender(); return true; }
      var g = gradeWrite(c.free ? null : c, st.draft);
      st.message = '';
      st.result = { caseId: c.id, draft: JSON.parse(JSON.stringify(st.draft)), grade: g, at: Date.now() };
      saved.writeRuns++; if (g.score > saved.writeBest) saved.writeBest = g.score;
      saved.writeHistory.unshift({ caseId: c.id, title: c.title, score: g.score, at: Date.now() });
      if (saved.writeHistory.length > 30) saved.writeHistory.length = 30;
      persist();
      st.screen = 'write-result'; rerender(); return true;
    }
    if (act === 'chart-retry') { var c2 = caseById(st.caseId) || FREE_CASE; st.draft = blankDraft(c2.time || '08:00', 'RN 김간호'); st.result = null; st.message = ''; st.screen = 'write-edit'; rerender(); return true; }
    if (act === 'chart-open-read') { startRead(t.getAttribute('data-id')); return true; }
    if (act === 'chart-read-random' || act === 'chart-read-next') { startRead(null); return true; }
    if (act === 'chart-read-opt') {
      if (!st.read || st.read.submitted) return true;
      var qi = +t.getAttribute('data-q'), oi = +t.getAttribute('data-i');
      st.read.answers[qi] = oi; rerender(); return true;
    }
    if (act === 'chart-read-submit') {
      var rd = st.read; if (!rd || rd.submitted) return true;
      var b = rd.built;
      var missing = b.questions.filter(function (q, i) { return rd.answers[i] == null; }).length;
      if (missing) { st.message = '아직 답하지 않은 문제가 ' + missing + '개 있어요. 모든 문제에 답해 주세요.'; rerender(); return true; }
      var correct = b.questions.filter(function (q, i) { return q.opts[rd.answers[i]].ok; }).length;
      rd.submitted = true; rd.correct = correct; st.message = '';
      saved.readRuns++; saved.readCorrect += correct; saved.readQuestions += b.questions.length;
      saved.readHistory.unshift({ setId: b.id, title: b.title, correct: correct, total: b.questions.length, at: Date.now() });
      if (saved.readHistory.length > 30) saved.readHistory.length = 30;
      persist();
      rerender(); return true;
    }
    return false;
  }

  var FIELD_MAP = { 'chart-d': 'd', 'chart-a': 'a', 'chart-r': 'r', 'chart-s': 's', 'chart-o': 'o', 'chart-p': 'p', 'chart-note': 'note', 'chart-focus': 'focus', 'chart-time': 'time', 'chart-sign': 'sign' };

  function onInput(e) {
    var t = e && e.target;
    if (!t || !t.getAttribute) return false;
    var k = t.getAttribute('data-chart');
    if (!k) return false;
    st.draft[k] = t.value;
    return true;
  }
  function onChange(e) { return onInput(e); }

  function afterRender() {
    /* 마지막으로 입력하던 칸 기억 + 약어 삽입 후 포커스 복원 */
    var els = document.querySelectorAll('#app [data-chart]');
    for (var i = 0; i < els.length; i++) {
      (function (el) {
        el.addEventListener('focus', function () { st.lastField = el.id; });
      })(els[i]);
    }
    if (st._focusBack) {
      var el2 = document.getElementById(st._focusBack);
      if (el2) { try { el2.focus(); var len = el2.value.length; if (el2.setSelectionRange) el2.setSelectionRange(len, len); } catch (e) {} }
      st._focusBack = null;
    }
  }

  function html() {
    var sub = '';
    try { var A = window.NS_APP || {}; var r = A.route ? A.route() : null; sub = r && r.sub ? r.sub : ''; } catch (e) {}
    if (st.subApplied !== sub) {
      st.subApplied = sub; st.message = '';
      if (sub === 'write') st.screen = 'write-list';
      else if (sub === 'read') st.screen = (st.read && st.read.built && !st.read.submitted) ? 'read-play' : 'read-list';
      else st.screen = 'home';
    }
    if (st.screen === 'write-list') return writeListHTML();
    if (st.screen === 'write-edit') return writeEditHTML();
    if (st.screen === 'write-result') return writeResultHTML();
    if (st.screen === 'read-list') return readListHTML();
    if (st.screen === 'read-play') return readPlayHTML();
    return homeHTML();
  }

  function info() {
    return {
      screen: st.screen, caseId: st.caseId, free: st.free, draft: JSON.parse(JSON.stringify(st.draft)),
      result: st.result, saved: JSON.parse(JSON.stringify(saved)),
      read: st.read ? { setId: st.read.setId, submitted: st.read.submitted, answers: Object.assign({}, st.read.answers), built: st.read.built } : null,
      counts: { writeCases: CASES.length, readSets: SETS.length, abbrev: ABBREV.length }
    };
  }

  window.NS_CHARTING = {
    html: html, afterRender: afterRender, onClick: onClick, onInput: onInput, onChange: onChange, info: info,
    gradeWrite: gradeWrite, buildRead: buildRead, draftPlain: draftPlain,
    _openWrite: openWrite, _startRead: startRead, _state: st, _cases: CASES, _sets: SETS,
    _caseIds: CASES.map(function (c) { return c.id; }), _setIds: SETS.map(function (s) { return s.id; })
  };
})();
