/* 핵심기본간호술 20 — 연습장 (순수 프론트엔드, 의존성 없음) */
(function () {
  'use strict';

  var ALL = (window.NS_SKILLS || []).slice().sort(function (a, b) { return a.id - b.id; });
  var BY_ID = {};
  ALL.forEach(function (s) { BY_ID[s.id] = s; });

  var TOTAL_STEPS = ALL.reduce(function (n, s) { return n + s.steps.length; }, 0);
  var SCRIPTS = window.NS_SCRIPTS || {};
  var TERMS = window.NS_TERMS || [];
  var LAB = window.NS_LAB || {};
  var LAB_POOL = window.NS_LAB_POOL || [];

  var store = {
    get: function (k, def) {
      try { var raw = localStorage.getItem('ns.' + k); return raw === null ? def : JSON.parse(raw); } catch (e) { return def; }
    },
    set: function (k, v) { try { localStorage.setItem('ns.' + k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem('ns.' + k); } catch (e) {} }
  };

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function shuffle(arr) {
    var r = arr.slice();
    for (var i = r.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = r[i]; r[i] = r[j]; r[j] = t; }
    return r;
  }
  function diffClass(d) { return d === '하' ? 'diff-low' : d === '중' ? 'diff-mid' : 'diff-high'; }
  function coreCount(sk) { return sk.steps.filter(function (x) { return x.core; }).length; }

  /* ───────── 우리 학교 평가표 맞춤 메모 (ns.memo.<id>) ───────── */
  function readMemos(id) {
    var sk = BY_ID[id];
    var obj = store.get('memo.' + id, {});
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return {};
    var out = {};
    Object.keys(obj).forEach(function (k) {
      var i = Number(k), v = obj[k];
      if (Number.isInteger(i) && i >= 0 && i < sk.steps.length && typeof v === 'string' && v.trim()) out[i] = v.trim();
    });
    return out;
  }
  function saveMemos(id, memos) {
    var clean = {}, n = 0;
    Object.keys(memos).forEach(function (k) {
      var v = String(memos[k] || '').trim();
      if (v) { clean[k] = v; n++; }
    });
    if (n) store.set('memo.' + id, clean); else store.del('memo.' + id);
    return clean;
  }
  function memoSummaryHTML(sk) {
    var memos = readMemos(sk.id);
    var keys = Object.keys(memos).map(Number).sort(function (a, b) { return a - b; });
    if (!keys.length) return '';
    var first = memos[keys[0]];
    return '<details class="memo-summary">' +
      '<summary>' +
        '<span class="ms-title">📝 내 메모 <b>' + keys.length + '</b>개</span>' +
        '<span class="ms-peek">' + (keys[0] + 1) + '단계 · ' + esc(first.length > 26 ? first.slice(0, 26) + '…' : first) + '</span>' +
      '</summary>' +
      '<div class="ms-body">' +
        keys.map(function (i) {
          return '<button class="ms-item" data-act="memo-jump" data-i="' + i + '"><b>' + (i + 1) + '단계</b> ' + esc(memos[i]) + '</button>';
        }).join('') +
        '<p class="small muted">체크리스트 탭의 ✏️ 버튼으로 고치거나 지울 수 있어요.</p>' +
      '</div>' +
    '</details>';
  }

  /* ───────── 상태 ───────── */
  var ui = {
    filter: 'all',
    q: '',
    taskTab: (function () { try { return sessionStorage.getItem('ns.taskTab') || 'list'; } catch (e) { return 'list'; } })(),
    superMode: (function () { try { return sessionStorage.getItem('ns.superMode') === '1'; } catch (e) { return false; } })(),
    simTab: (function () { try { return sessionStorage.getItem('ns.simTab') === 'lab' ? 'lab' : 'scenario'; } catch (e) { return 'scenario'; } })(),
    termsFilter: 'due',
    termsReveal: false,
    termsDraft: '',
    memoEdit: null
  };
  var quiz = null;   // { id, blocks, bi, answer, pool, graded, results }
  var sim = null;    // { id, idx, picks:[], done }
  var lab = null;    // { id, items, tray, wrong, phase, stepIdx, ... }
  var cards = null;  // { id, filter, idx, flipped }
  var timer = null;  // { id, total, remain, running, endAt, tickId, started, finished, marks, notes, noteOpen, aseptic, sound, report }
  var tts = { supported: !!(window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function'), speaking: false, auto: false, idx: -1, gap: store.get('ttsGap', 5), skId: null, timer: null, safety: null, token: 0, msg: '' };

  var lastKey = '';
  var app = document.getElementById('app');

  /* ───────── 라우팅 ───────── */
  function route() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    var p = h.split('/').filter(Boolean);
    if (p[0] === 's' && BY_ID[+p[1]]) {
      var m = p[2] || 'tasks';
      if (['tasks', 'timer', 'sim', 'cards'].indexOf(m) === -1) m = 'tasks';
      return { view: 'skill', id: +p[1], mode: m };
    }
    if (p[0] === 'weak') return { view: 'weak' };
    if (p[0] === 'terms') return { view: 'terms' };
    if (p[0] === 'record') return { view: 'record' };
    return { view: 'home' };
  }

  function rerender() {
    var y = window.scrollY;
    render();
    window.scrollTo(0, y);
  }

  function render() {
    var r = route();
    var key = r.view + ':' + (r.id || '') + (r.mode ? ':' + r.mode : '');
    var changed = key !== lastKey;

    if (changed) {
      if (timer && timer.running) pauseTimer(true);
      stopTTS(true);
      lastKey = key;
      ui.termsReveal = false;
      if (r.view === 'skill') {
        if (!quiz || quiz.id !== r.id) resetQuiz(r.id);
        if (!sim || sim.id !== r.id) resetSim(r.id);
        if (!lab || lab.id !== r.id) resetLab(r.id);
        if (!cards || cards.id !== r.id) resetCards(r.id);
        if (r.mode === 'timer' && (!timer || timer.id !== r.id)) initTimer(r.id);
      }
    }
    if (r.view === 'skill' && r.mode === 'timer' && (!timer || timer.id !== r.id)) initTimer(r.id);

    if (!(r.view === 'skill' && r.mode === 'tasks' && ui.taskTab === 'scripts' && tts.skId === r.id)) {
      if (tts.auto || tts.speaking) stopTTS(true);
    }

    if (r.view === 'home') app.innerHTML = homeHTML();
    else if (r.view === 'weak') app.innerHTML = weakHTML();
    else if (r.view === 'terms') app.innerHTML = termsHTML();
    else if (r.view === 'record') app.innerHTML = recordHTML();
    else app.innerHTML = skillHTML(r);

    document.documentElement.dataset.view = r.view;
    if (r.view === 'skill' && r.mode === 'timer') syncTimerUI();
    if (r.view === 'skill' && r.mode === 'tasks' && ui.taskTab === 'scripts') syncTTSUI();
    if (changed) window.scrollTo(0, 0);
  }

  /* ───────── 홈 ───────── */
  function readChecks(id) {
    var sk = BY_ID[id];
    var arr = store.get('check.' + id, []);
    if (!Array.isArray(arr)) return [];
    return arr.filter(function (i) { return Number.isInteger(i) && i >= 0 && i < sk.steps.length; });
  }
  function readWeak(id) {
    var sk = BY_ID[id];
    var arr = store.get('weak.' + id, []);
    if (!Array.isArray(arr)) return [];
    return arr.filter(function (i) { return Number.isInteger(i) && i >= 0 && i < (sk.cards || []).length; });
  }
  function skillStat(sk) {
    var chk = readChecks(sk.id);
    var sc = store.get('score.' + sk.id, null);
    var qz = store.get('quiz.' + sk.id, null);
    var sm = store.get('sim.' + sk.id, null);
    var wk = readWeak(sk.id);
    var fav = store.get('fav.' + sk.id, false) === true;
    var mm = Object.keys(readMemos(sk.id)).length;
    return { done: chk.length, total: sk.steps.length, pct: Math.round(chk.length / sk.steps.length * 100), sc: sc, qz: qz, sm: sm, weak: wk.length, fav: fav, memo: mm };
  }

  function homeStats() {
    var done = 0, weak = 0, sims = 0, last = null, sumScore = 0, nScore = 0;
    ALL.forEach(function (sk) {
      var st = skillStat(sk);
      done += st.done; weak += st.weak;
      if (st.sm) sims++;
      if (st.sc) { sumScore += st.sc.pct; nScore++; if (!last || st.sc.at > last.at) last = { at: st.sc.at, pct: st.sc.pct, id: sk.id }; }
    });
    return {
      pct: TOTAL_STEPS ? Math.round(done / TOTAL_STEPS * 100) : 0,
      done: done, total: TOTAL_STEPS, weak: weak, sims: sims,
      last: last, avg: nScore ? Math.round(sumScore / nScore) : null
    };
  }

  function filteredSkills() {
    var q = ui.q.trim().toLowerCase();
    return ALL.filter(function (sk) {
      if (ui.filter === 'fav') { if (store.get('fav.' + sk.id, false) !== true) return false; }
      else if (ui.filter === '하' || ui.filter === '중' || ui.filter === '상') { if (sk.difficulty !== ui.filter) return false; }
      if (!q) return true;
      var hay = (sk.id + ' ' + pad2(sk.id) + ' ' + sk.name + ' ' + (sk.sub || '') + ' ' + (sk.category || '')).toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }

  function listHTML() {
    var list = filteredSkills();
    if (!list.length) {
      return '<div class="empty">' + (ui.filter === 'fav' ? '아직 즐겨찾기한 술기가 없어요. 카드 오른쪽 ☆를 눌러 모아 두세요.' : '조건에 맞는 술기가 없어요. 검색어나 필터를 바꿔 보세요.') + '</div>';
    }
    return '<div class="list">' + list.map(function (sk) {
      var st = skillStat(sk);
      var meta = '<span class="tag ' + diffClass(sk.difficulty) + '">난이도 ' + sk.difficulty + '</span>' +
        '<span>' + sk.minutes + '분</span><span class="dot">·</span><span>' + sk.steps.length + '단계</span><span class="dot">·</span><span>필수 ' + coreCount(sk) + '</span>';
      var sub = '진도 ' + st.pct + '%';
      if (st.sc) sub += ' · 최근 실기 ' + st.sc.pct + '점';
      if (st.sim) sub += ' · 시뮬 ' + st.sim.best + '점';
      if (st.weak) sub += ' · 취약 카드 ' + st.weak;
      if (st.memo) sub += ' · 📝 메모 ' + st.memo;
      return '<article class="skill-card" data-act="open" data-id="' + sk.id + '" role="button" tabindex="0" aria-label="' + esc(sk.name) + ' 열기">' +
        '<div class="num">' + pad2(sk.id) + '</div>' +
        '<div class="body">' +
          '<h3>' + esc(sk.name) + '</h3>' +
          '<div class="meta">' + meta + '</div>' +
          '<div class="bar"><i style="width:' + st.pct + '%"></i></div>' +
          '<div class="sub">' + esc(sub) + '</div>' +
        '</div>' +
        '<button class="star-btn' + (st.fav ? ' on' : '') + '" data-act="fav" data-id="' + sk.id + '" aria-label="' + esc(sk.name) + ' 즐겨찾기" aria-pressed="' + (st.fav ? 'true' : 'false') + '">' + (st.fav ? '★' : '☆') + '</button>' +
      '</article>';
    }).join('') + '</div>';
  }

  function homeHTML() {
    var hs = homeStats();
    var filters = [['all', '전체'], ['fav', '★ 즐겨찾기'], ['하', '난이도 하'], ['중', '난이도 중'], ['상', '난이도 상']];
    var lastTxt = hs.last ? '최근 ' + hs.last.pct + '점 · ' + pad2(hs.last.id) + '번' : '아직 없음';
    var html = '' +
      '<header class="top">' +
        '<div><h1>핵심기본간호술 20</h1><p class="lead">한국간호교육평가원 프로토콜(제4.1판) 20항목 · 실습·OSCE 대비</p></div>' +
        '<span class="badge">간호학과 연습장</span>' +
      '</header>' +
      '<section class="stats" aria-label="학습 요약">' +
        '<div class="stat"><div class="k">전체 진도</div><div class="v">' + hs.pct + '<small>%</small></div><div class="d">' + hs.done + ' / ' + hs.total + '단계</div></div>' +
        '<div class="stat"><div class="k">최근 실기 점수</div><div class="v">' + (hs.last ? hs.last.pct + '<small>점</small>' : '–') + '</div><div class="d">' + esc(lastTxt) + '</div></div>' +
        '<div class="stat"><div class="k">상황 시뮬레이션</div><div class="v">' + hs.sims + '<small>/20</small></div><div class="d">' + (hs.avg ? '실기 평균 ' + hs.avg + '점' : '첫 시험을 쳐 보세요') + '</div></div>' +
      '</section>' +
      quickGridHTML() +
      '<div class="tools">' +
        '<label class="searchbox"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" style="flex:0 0 18px;color:var(--faint)"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.6-3.6"></path></svg><input id="skill-search" type="search" inputmode="search" placeholder="술기 이름 검색 (예: 도뇨, 투약, 흡인)" value="' + esc(ui.q) + '" aria-label="술기 검색">' +
          (ui.q ? '<button class="icon-btn" data-act="clearq" aria-label="검색어 지우기" style="width:36px;height:36px;flex-basis:36px">×</button>' : '') +
        '</label>' +
        '<div class="filter-row" role="tablist" aria-label="술기 필터">' + filters.map(function (f) {
          return '<button class="chip' + (ui.filter === f[0] ? ' picked' : '') + '" data-act="filter" data-f="' + f[0] + '" role="tab" aria-selected="' + (ui.filter === f[0] ? 'true' : 'false') + '">' + f[1] + '</button>';
        }).join('') + '</div>' +
      '</div>' +
      (hs.weak > 0 ? '<button class="weak-banner" data-act="open-weak"><span><span class="t">취약 카드 ' + hs.weak + '장 모아 보기</span><span class="s" style="display:block">헷갈려요로 표시한 카드만 다시 봅니다</span></span><span class="go">모아보기 →</span></button>' : '') +
      '<div id="list-region">' + listHTML() + '</div>' +
      '<details class="footnote"><summary>참고 · 20항목(제4.1판)과 18항목 개정 안내</summary><div class="body">' +
        '<p>이 사이트는 한국간호교육평가원 <b>핵심기본간호술 평가항목 프로토콜 제4.1판(2017)</b>의 20항목을 기준으로 합니다. 항목명·난이도·제한 시간·단계별 수행항목·핵심(필수) 항목은 해당 프로토콜을 따랐습니다.</p>' +
        '<p>2022학년도 입학생부터는 핵심간호술이 18항목으로 개편되었습니다(수술 전·후 간호, 입원관리하기, 보호 장구 착용 및 폐기물관리가 빠지고 통증관리, 욕창관리 및 낙상예방간호, 배액관 관리가 포함). 학교와 입학 연도에 따라 적용 항목이 다르니 재학 중인 학교의 기준을 함께 확인하세요.</p>' +
        '<p>실기 감점·합격 기준(80점, 핵심 항목 누락 시 실격 등)은 학교별 평가표에 따라 달라질 수 있어, 이 연습장의 셀프 채점은 일반적인 대학 기준을 참고한 것입니다.</p>' +
      '</div></details>';
    return html;
  }

  /* ───────── 술기 화면 ───────── */
  function skillHTML(r) {
    var sk = BY_ID[r.id];
    var st = skillStat(sk);
    var modes = [['tasks', '체크리스트'], ['timer', '타이머'], ['sim', '시뮬레이션'], ['cards', '암기카드']];
    var body = '';
    if (r.mode === 'tasks') body = tasksHTML(sk, st);
    else if (r.mode === 'timer') body = timerHTML(sk, st);
    else if (r.mode === 'sim') body = simHTML(sk, st);
    else body = cardsHTML(sk, st);

    return '' +
      '<header class="skill-top">' +
        '<div class="row">' +
          '<a class="icon-btn" href="#/" aria-label="술기 목록으로">←</a>' +
          '<div class="grow">' +
            '<div class="no">핵심기본간호술 ' + pad2(sk.id) + ' · ' + esc(sk.category || '') + '</div>' +
            '<h2>' + esc(sk.name) + '</h2>' +
          '</div>' +
          '<button class="star-btn' + (st.fav ? ' on' : '') + '" data-act="fav" data-id="' + sk.id + '" aria-label="즐겨찾기" aria-pressed="' + (st.fav ? 'true' : 'false') + '">' + (st.fav ? '★' : '☆') + '</button>' +
        '</div>' +
        '<div class="skill-meta">' +
          '<span class="tag ' + diffClass(sk.difficulty) + '">난이도 ' + sk.difficulty + '</span>' +
          '<span class="tag">제한 ' + sk.minutes + '분</span>' +
          '<span class="tag">' + sk.steps.length + '단계</span>' +
          '<span class="tag core">필수 ' + coreCount(sk) + '</span>' +
          (sk.sub ? '<span class="tag">' + esc(sk.sub) + '</span>' : '') +
        '</div>' +
        memoSummaryHTML(sk) +
      '</header>' +
      '<nav class="modes" aria-label="학습 모드"><div class="modes-in">' + modes.map(function (m) {
        return '<a href="#/s/' + sk.id + '/' + m[0] + '" class="' + (r.mode === m[0] ? 'on' : '') + '"' + (r.mode === m[0] ? ' aria-current="page"' : '') + '>' + m[1] + '</a>';
      }).join('') + '</div></nav>' +
      '<div class="skill-body">' + body + '</div>';
  }

  /* ───────── ① 체크리스트 ───────── */
  function tasksHTML(sk, st) {
    var tabs = '<div class="subtabs three" role="tablist" aria-label="체크리스트 · 순서 퀴즈 · 환자 멘트">' +
      '<button data-act="tasktab" data-tab="list" class="' + (ui.taskTab === 'list' ? 'on' : '') + '" role="tab" aria-selected="' + (ui.taskTab === 'list' ? 'true' : 'false') + '">단계 체크리스트</button>' +
      '<button data-act="tasktab" data-tab="order" class="' + (ui.taskTab === 'order' ? 'on' : '') + '" role="tab" aria-selected="' + (ui.taskTab === 'order' ? 'true' : 'false') + '">순서 맞추기</button>' +
      '<button data-act="tasktab" data-tab="scripts" class="' + (ui.taskTab === 'scripts' ? 'on' : '') + '" role="tab" aria-selected="' + (ui.taskTab === 'scripts' ? 'true' : 'false') + '">환자 멘트</button>' +
    '</div>';
    if (ui.taskTab === 'order') {
      return '<div class="panel stack"><div class="card" style="padding:10px">' + tabs + '</div>' + quizHTML(sk) + '</div>';
    }
    if (ui.taskTab === 'scripts') {
      return '<div class="panel stack"><div class="card" style="padding:10px">' + tabs + '</div>' + scriptsHTML(sk) + '</div>';
    }

    var chk = readChecks(sk.id);
    var checked = {};
    chk.forEach(function (i) { checked[i] = true; });
    var memos = readMemos(sk.id);

    var stepsHtml = sk.steps.map(function (s, i) {
      var on = !!checked[i];
      var memo = memos[i] || '';
      var editing = ui.memoEdit === i;
      return '<div class="step-item' + (memo ? ' has-memo' : '') + (editing ? ' editing' : '') + '">' +
        '<div class="step-row">' +
          '<button class="step' + (on ? ' done' : '') + '" data-act="check" data-i="' + i + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
            '<span class="box" aria-hidden="true">✓</span>' +
            '<span class="txt"><span class="n">' + (i + 1) + '.</span>' + esc(s.t) + (s.tip ? '<span class="tip">' + esc(s.tip) + '</span>' : '') +
              (memo && !editing ? '<span class="memo-preview"><b>📝 내 메모</b> ' + esc(memo) + '</span>' : '') +
            '</span>' +
            ((s.core || memo) ? '<span class="badges">' + (s.core ? '<span class="tag core">필수</span>' : '') + (memo ? '<span class="tag memo">메모</span>' : '') + '</span>' : '') +
          '</button>' +
          '<button class="memo-btn' + (memo ? ' on' : '') + '" data-act="memo-edit" data-i="' + i + '" aria-label="' + (i + 1) + '단계 메모 ' + (memo ? '수정' : '작성') + '" aria-expanded="' + (editing ? 'true' : 'false') + '">✏️</button>' +
        '</div>' +
        (editing ?
          '<div class="memo-editor">' +
            '<label class="memo-label" for="memo-input">' + (i + 1) + '단계 메모 · 우리 학교 교수님 강조 포인트 / 순서 변경 / 주의사항</label>' +
            '<textarea id="memo-input" data-memo-input="' + i + '" rows="3" placeholder="예: 교수님은 개방형 질문 후 팔찌 대조를 소리 내어 하라고 강조하심">' + esc(memo) + '</textarea>' +
            '<div class="memo-actions">' +
              '<button class="btn primary sm" data-act="memo-save" data-i="' + i + '">저장</button>' +
              '<button class="btn sm" data-act="memo-cancel">취소</button>' +
              (memo ? '<button class="btn danger sm" data-act="memo-del" data-i="' + i + '">삭제</button>' : '') +
            '</div>' +
          '</div>' : '') +
      '</div>';
    }).join('');

    return '<div class="panel stack">' +
      '<div class="card">' +
        '<div class="hd"><h3>진행률</h3><span class="small muted">' + st.done + ' / ' + st.total + '단계</span></div>' +
        '<div class="bar" style="margin-top:10px" role="progressbar" aria-valuenow="' + st.pct + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + st.pct + '%"></i></div>' +
        (st.done ? '<div style="margin-top:8px;text-align:right"><button class="btn ghost sm" data-act="check-reset">체크 초기화</button></div>' : '') +
        '<div style="margin-top:12px">' + tabs + '</div>' +
      '</div>' +

      '<div class="card">' +
        '<h3 class="section-title">성취목표</h3>' +
        '<ul class="goals" style="margin-top:8px">' + sk.goals.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul>' +
      '</div>' +

      '<div class="card">' +
        '<h3 class="section-title">필요 장비 · 물품</h3>' +
        '<div class="chips" style="margin-top:8px">' + sk.supplies.map(function (x) { return '<span class="chip">' + esc(x) + '</span>'; }).join('') + '</div>' +
        '<h3 class="section-title" style="margin-top:16px">관련 선행지식</h3>' +
        '<ul class="goals" style="margin-top:8px">' + sk.prior.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul>' +
      '</div>' +

      '<div class="card">' +
        '<div class="hd"><h3>단계별 수행 체크리스트</h3><span class="tag core">필수 = 핵심 수행항목</span></div>' +
        '<p class="small muted" style="margin-top:4px">단계를 탭하면 수행 완료로 체크됩니다. 단계 오른쪽 <b>✏️</b> 버튼으로 우리 학교 교수님 강조 포인트나 주의사항을 단계마다 메모해 둘 수 있어요.</p>' +
        '<div class="steps" style="margin-top:12px">' + stepsHtml + '</div>' +
      '</div>' +

      '<div class="card">' +
        '<h3 class="section-title">감점 포인트</h3>' +
        '<ul class="deduct" style="margin-top:8px">' + sk.deductions.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>' +
      '</div>' +
    '</div>';
  }

  /* ───────── ①-c 환자 안내 멘트 · TTS 음성 가이드 ───────── */
  var KIND_CLASS = { '인사': 'key', '확인': 'ok', '설명': 'warn', '유도': 'key', '교육': 'warn', '보조자': '', '마무리': '' };

  function scriptCues(sk) {
    var arr = SCRIPTS[sk.id] || [];
    return arr.filter(function (c) { return c && Number.isInteger(c.s) && c.s >= 1 && c.s <= sk.steps.length && c.t; });
  }
  function ttsVoice() {
    try {
      if (!tts.supported) return null;
      var vs = (window.speechSynthesis.getVoices && window.speechSynthesis.getVoices()) || [];
      for (var i = 0; i < vs.length; i++) {
        if (vs[i] && /^ko(\b|-|_)/i.test(vs[i].lang || '')) return vs[i];
      }
    } catch (e) {}
    return null;
  }
  function ttsClearTimers() {
    if (tts.timer) { clearTimeout(tts.timer); tts.timer = null; }
    if (tts.safety) { clearTimeout(tts.safety); tts.safety = null; }
  }
  function ttsEstimateMs(text) {
    return Math.min(60000, Math.max(4000, String(text || '').length * 150 + 2500));
  }
  function ttsCancelSpeech() {
    try { if (tts.supported && window.speechSynthesis && window.speechSynthesis.cancel) window.speechSynthesis.cancel(); } catch (e) {}
  }
  function ttsSpeak(sk, idx, onDone) {
    if (!tts.supported) { syncTTSUI(); return false; }
    var cues = scriptCues(sk);
    if (idx < 0 || idx >= cues.length) return false;
    var cue = cues[idx];
    var myToken = ++tts.token;
    ttsClearTimers();
    ttsCancelSpeech();
    tts.idx = idx;
    tts.skId = sk.id;
    tts.speaking = true;
    var finished = false;
    function done() {
      if (finished || myToken !== tts.token) return;
      finished = true;
      if (tts.safety) { clearTimeout(tts.safety); tts.safety = null; }
      tts.speaking = false;
      syncTTSUI();
      if (typeof onDone === 'function') onDone();
    }
    try {
      var u = new window.SpeechSynthesisUtterance(cue.t);
      u.lang = 'ko-KR';
      u.rate = 0.95; u.pitch = 1; u.volume = 1;
      var v = ttsVoice();
      if (v) u.voice = v;
      u.onend = done;
      u.onerror = done;
      window.speechSynthesis.speak(u);
    } catch (e) {
      done();
      return true;
    }
    // TTS 음성이 나오지 않아 onend가 오지 않는 환경에서도 멈추지 않도록 안전 시간 후 넘어감
    tts.safety = setTimeout(done, ttsEstimateMs(cue.t));
    syncTTSUI();
    return true;
  }
  function stopTTS(silent) {
    tts.token++;
    ttsClearTimers();
    ttsCancelSpeech();
    var was = tts.auto || tts.speaking;
    tts.auto = false;
    tts.speaking = false;
    tts.msg = '';
    if (silent) { tts.idx = -1; tts.skId = null; return; }
    if (was) { tts.msg = '음성 안내를 멈췄어요.'; syncTTSUI(); }
  }
  function syncTTSUI() {
    var r = route();
    if (!(r.view === 'skill' && r.mode === 'tasks' && ui.taskTab === 'scripts')) return;
    var sk = BY_ID[r.id];
    if (!sk) return;
    var cues = scriptCues(sk);
    var total = cues.length;
    var items = document.querySelectorAll('.script-item[data-script-i]');
    for (var i = 0; i < items.length; i++) {
      var on = tts.skId === sk.id && Number(items[i].getAttribute('data-script-i')) === tts.idx;
      items[i].classList.toggle('on', on);
      items[i].classList.toggle('speaking', on && tts.speaking);
      var now = items[i].querySelector('.script-now');
      if (now) now.textContent = on ? (tts.speaking ? '🔊 읽는 중' : '선택됨') : '';
    }
    var autoBtn = document.querySelector('[data-act="tts-auto"]');
    var stopBtn = document.querySelector('[data-act="tts-stop"]');
    var nextBtn = document.querySelector('[data-act="tts-next"]');
    if (autoBtn) { autoBtn.disabled = !tts.supported || tts.auto || !total; autoBtn.textContent = tts.auto ? '■ 자동 진행 중…' : '▶ 자동 진행 재생'; }
    if (nextBtn) nextBtn.disabled = !tts.supported || !total;
    if (stopBtn) stopBtn.disabled = !(tts.auto || tts.speaking);
    var st = document.getElementById('tts-status');
    if (st) {
      var txt;
      if (!tts.supported) txt = '이 기기에서는 음성 읽어주기(TTS)를 지원하지 않아요. 멘트 목록은 그대로 볼 수 있습니다.';
      else if (tts.auto) txt = '자동 진행 중 · ' + (tts.idx + 1) + ' / ' + total + (tts.speaking ? ' 읽는 중' : ' · 다음 멘트 준비 중 (간격 ' + tts.gap + '초)');
      else if (tts.speaking) txt = (tts.idx + 1) + ' / ' + total + ' 멘트를 읽는 중…';
      else if (tts.msg) txt = tts.msg;
      else if (tts.skId === sk.id && tts.idx >= 0 && tts.idx < total) txt = (tts.idx + 1) + ' / ' + total + ' 멘트 · 멈춤';
      else txt = '재생 버튼을 누르면 멘트를 읽어 드려요 · 자동 간격 ' + tts.gap + '초';
      st.textContent = txt;
    }
  }
  function ttsAutoPlayFrom(sk, idx) {
    var cues = scriptCues(sk);
    if (!tts.auto) return;
    if (idx >= cues.length) {
      tts.auto = false; tts.speaking = false;
      tts.msg = '자동 진행 완료 · ' + cues.length + '개 멘트를 모두 읽었어요.';
      syncTTSUI(); return;
    }
    tts.idx = idx; tts.skId = sk.id;
    var el = document.querySelector('.script-item[data-script-i="' + idx + '"]');
    if (el && el.scrollIntoView) { try { el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { try { el.scrollIntoView(false); } catch (e2) {} } }
    ttsSpeak(sk, idx, function () {
      if (!tts.auto) { syncTTSUI(); return; }
      if (idx >= cues.length - 1) {
        tts.auto = false;
        tts.msg = '자동 진행 완료 · ' + cues.length + '개 멘트를 모두 읽었어요.';
        syncTTSUI(); return;
      }
      tts.timer = setTimeout(function () {
        tts.timer = null;
        if (!tts.auto) return;
        ttsAutoPlayFrom(sk, idx + 1);
      }, Math.max(1, Number(tts.gap) || 5) * 1000);
      syncTTSUI();
    });
  }
  function ttsNext() {
    var r = route(); var sk = BY_ID[r.id];
    if (!sk || !tts.supported) { syncTTSUI(); return; }
    var cues = scriptCues(sk);
    if (!cues.length) return;
    tts.auto = false;
    tts.msg = '';
    var cur = tts.skId === sk.id ? tts.idx : -1;
    var next = cur + 1;
    if (next >= cues.length) {
      tts.speaking = false;
      tts.msg = '마지막 멘트까지 읽었어요. 처음부터 다시 들으려면 자동 진행 재생을 눌러 주세요.';
      syncTTSUI(); return;
    }
    ttsSpeak(sk, next, function () { tts.msg = ''; syncTTSUI(); });
  }
  function ttsPlayIndex(i) {
    var r = route(); var sk = BY_ID[r.id];
    if (!sk) return;
    if (!tts.supported) { syncTTSUI(); return; }
    var cues = scriptCues(sk);
    if (i < 0 || i >= cues.length) return;
    tts.auto = false;
    tts.msg = '';
    ttsSpeak(sk, i, function () { tts.msg = ''; syncTTSUI(); });
  }
  function ttsAutoStart() {
    var r = route(); var sk = BY_ID[r.id];
    if (!sk || !tts.supported) { syncTTSUI(); return; }
    var cues = scriptCues(sk);
    if (!cues.length || tts.auto) return;
    tts.auto = true;
    tts.msg = '';
    var start = (tts.skId === sk.id && tts.idx >= 0 && tts.idx < cues.length - 1) ? tts.idx + 1 : 0;
    ttsAutoPlayFrom(sk, start);
  }

  function scriptsHTML(sk) {
    var cues = scriptCues(sk);
    var supported = tts.supported;
    var html = '<div class="card tts-card">' +
      '<div class="hd"><h3>환자 안내 멘트 · 음성 가이드</h3><span class="tag key">멘트 ' + cues.length + '개</span></div>' +
      '<p class="small muted" style="margin-top:4px">실기시험에서 소리 내어 말해야 하는 인사·대상자 확인·설명·교육·마무리 멘트를 단계에 맞춰 정리했어요. 멘트를 누르면 그 문장을 읽어 줍니다.</p>' +
      (!supported ? '<div class="tts-warn" role="status">이 기기에서는 음성 읽어주기(TTS)를 지원하지 않아요. 멘트는 아래 목록에서 그대로 볼 수 있어요.</div>' : '') +
      '<div class="tts-controls">' +
        '<button class="btn primary" data-act="tts-next"' + (!supported || !cues.length ? ' disabled' : '') + '>다음 멘트 읽어주기</button>' +
        '<button class="btn" data-act="tts-auto"' + (!supported || !cues.length ? ' disabled' : '') + '>▶ 자동 진행 재생</button>' +
        '<button class="btn" data-act="tts-stop" disabled>■ 정지</button>' +
      '</div>' +
      '<div class="tts-gap-row"><span class="small muted">자동 진행 간격</span>' +
        [2, 5, 10].map(function (g) {
          return '<button class="chip' + (Number(tts.gap) === g ? ' picked' : '') + '" data-act="tts-gap" data-v="' + g + '" aria-pressed="' + (Number(tts.gap) === g ? 'true' : 'false') + '">' + g + '초</button>';
        }).join('') +
      '</div>' +
      '<div class="tts-status" id="tts-status" role="status" aria-live="polite"></div>' +
    '</div>';
    if (!cues.length) return html + '<div class="empty">이 술기의 환자 안내 멘트가 아직 없어요.</div>';
    html += '<div class="script-list">' + cues.map(function (c, i) {
      var step = sk.steps[c.s - 1];
      var on = tts.skId === sk.id && tts.idx === i;
      return '<div class="script-item' + (on ? ' on' : '') + '" data-script-i="' + i + '">' +
        '<button class="script-main" data-act="tts-play" data-i="' + i + '" aria-label="' + (i + 1) + '번 멘트 읽기">' +
          '<span class="script-meta"><span class="tag ' + (KIND_CLASS[c.k] || '') + '">' + esc(c.k || '멘트') + '</span><span class="script-step">' + c.s + '단계</span><span class="script-now"></span></span>' +
          '<span class="script-text">“' + esc(c.t) + '”</span>' +
          '<span class="script-ref">' + c.s + '단계 · ' + esc(step.t.length > 70 ? step.t.slice(0, 70) + '…' : step.t) + '</span>' +
          '<span class="script-play" aria-hidden="true">▶</span>' +
        '</button>' +
      '</div>';
    }).join('') + '</div>';
    return html;
  }

  /* ───────── ①-b 순서 맞추기 퀴즈 ───────── */
  function makeBlocks(n) {
    var k = Math.max(1, Math.ceil(n / 8));
    var base = Math.floor(n / k), extra = n % k;
    var blocks = [], idx = 0;
    for (var b = 0; b < k; b++) {
      var size = base + (b < extra ? 1 : 0);
      blocks.push({ from: idx, to: idx + size - 1 });
      idx += size;
    }
    return blocks;
  }
  function resetQuiz(id) {
    var sk = BY_ID[id];
    var saved = store.get('quiz.' + id, null);
    quiz = { id: id, blocks: shuffle(makeBlocks(sk.steps.length)), bi: 0, answer: [], pool: [], graded: false, results: null, best: saved && typeof saved.best === 'number' ? saved.best : null };
    loadQuizRound();
  }
  function loadQuizRound() {
    var blk = quiz.blocks[quiz.bi];
    var idxs = [];
    for (var i = blk.from; i <= blk.to; i++) idxs.push(i);
    quiz.answer = [];
    quiz.pool = shuffle(idxs);
    quiz.graded = false;
    quiz.results = null;
  }
  function gradeQuiz() {
    var blk = quiz.blocks[quiz.bi];
    var size = blk.to - blk.from + 1;
    if (quiz.answer.length !== size) return;
    quiz.graded = true;
    quiz.results = quiz.answer.map(function (ai, pos) { return ai === blk.from + pos; });
    var correct = quiz.results.filter(Boolean).length;
    var pct = Math.round(correct / size * 100);
    var prev = store.get('quiz.' + quiz.id, null);
    var best = prev && typeof prev.best === 'number' ? Math.max(prev.best, pct) : pct;
    store.set('quiz.' + quiz.id, { best: best, last: pct, at: Date.now() });
    quiz.best = best;
    markActivity();
  }

  function quizHTML(sk) {
    if (!quiz || quiz.id !== sk.id) resetQuiz(sk.id);
    var blk = quiz.blocks[quiz.bi];
    var size = blk.to - blk.from + 1;
    var ansHtml = '';
    if (!quiz.answer.length) {
      ansHtml = '<div class="placeholder">아래 보기에서 첫 단계를 탭해 순서대로 쌓아 보세요.</div>';
    } else {
      ansHtml = quiz.answer.map(function (ai, pos) {
        var st = sk.steps[ai];
        var cls = 'qitem';
        var mark = '';
        var fix = '';
        if (quiz.graded) {
          if (quiz.results[pos]) { cls += ' right'; mark = '✓'; }
          else {
            cls += ' wrong'; mark = '✗';
            var rightIdx = blk.from + pos;
            var rs = sk.steps[rightIdx];
            fix = '<span class="fix">정답 위치(' + (pos + 1) + '번째)에는 ' + (rightIdx + 1) + '단계: ' + esc(rs.t) + '</span>' +
              (rs.tip ? '<span class="tip">' + esc(rs.tip) + '</span>' : '');
          }
        }
        var ctrls = quiz.graded ? '' :
          '<button class="mv" data-act="quiz-up" data-pos="' + pos + '" aria-label="위로"' + (pos === 0 ? ' disabled' : '') + '>↑</button>' +
          '<button class="mv" data-act="quiz-down" data-pos="' + pos + '" aria-label="아래로"' + (pos === quiz.answer.length - 1 ? ' disabled' : '') + '>↓</button>' +
          '<button class="mv" data-act="quiz-remove" data-pos="' + pos + '" aria-label="빼기">×</button>';
        return '<div class="' + cls + '"><span class="idx">' + (pos + 1) + '</span>' +
          '<span class="qtxt">' + esc(st.t) + (st.core ? ' <span class="tag core">필수</span>' : '') + fix + '</span>' +
          (quiz.graded ? '<span class="mark">' + mark + '</span>' : ctrls) + '</div>';
      }).join('');
    }

    var poolHtml = '';
    if (!quiz.graded && quiz.pool.length) {
      poolHtml = '<div class="quiz-pool">' + quiz.pool.map(function (ai) {
        return '<button class="pool-item" data-act="quiz-pick" data-i="' + ai + '"><span class="txt">' + esc(sk.steps[ai].t) + '</span><span class="plus">+</span></button>';
      }).join('') + '</div>';
    }

    var correct = quiz.graded ? quiz.results.filter(Boolean).length : 0;
    var resultHtml = '';
    if (quiz.graded) {
      var msg = correct === size ? '완벽해요! 이 구간의 순서를 모두 맞혔어요.' : (correct >= Math.ceil(size * 0.7) ? '거의 맞혔어요. 틀린 단계의 위치를 확인해 보세요.' : '순서를 다시 한 번 훑어보고 재도전해 보세요.');
      resultHtml = '<div class="quiz-result">' +
        '<div class="card">' +
          '<div class="big">' + correct + ' / ' + size + ' 정답 <span class="small muted" style="font-weight:600">(' + Math.round(correct / size * 100) + '%)</span></div>' +
          '<p class="small muted" style="margin-top:4px">' + msg + (quiz.best != null ? ' · 최고 기록 ' + quiz.best + '%' : '') + '</p>' +
          '<div class="quiz-actions">' +
            '<button class="btn" data-act="quiz-retry">이 구간 다시 풀기</button>' +
            (quiz.bi < quiz.blocks.length - 1
              ? '<button class="btn primary" data-act="quiz-next">다음 구간 →</button>'
              : '<button class="btn primary" data-act="quiz-restart">전체 다시 풀기</button>') +
          '</div>' +
        '</div>' +
      '</div>';
    }

    return '' +
      '<div class="card">' +
        '<div class="quiz-head"><h3>순서 맞추기 퀴즈</h3><span class="tag key">구간 ' + (quiz.bi + 1) + ' / ' + quiz.blocks.length + '</span></div>' +
        '<p class="quiz-prompt" style="margin-top:4px">' + (quiz.graded ? '채점 결과와 해설입니다.' : (size + '개 단계를 올바른 순서대로 탭하세요. 쌓은 뒤 ↑ ↓ 로 조정할 수 있어요.')) + '</p>' +
        '<div class="bar" style="margin-top:10px"><i style="width:' + Math.round(quiz.answer.length / size * 100) + '%"></i></div>' +
      '</div>' +
      '<div class="quiz-zone">' +
        '<div class="zone-label">내 답안 (' + quiz.answer.length + ' / ' + size + ')</div>' +
        '<div class="quiz-answer">' + ansHtml + '</div>' +
        poolHtml +
        (!quiz.graded ? '<div class="quiz-actions"><button class="btn primary block" data-act="quiz-grade"' + (quiz.answer.length === size ? '' : ' disabled') + '>채점하기</button></div>' : '') +
      '</div>' +
      resultHtml;
  }

  /* ───────── ② 타이머 & 셀프 채점 ───────── */
  function initTimer(id) {
    var sk = BY_ID[id];
    var sound = store.get('sound', true) !== false;
    timer = { id: id, total: sk.minutes * 60, remain: sk.minutes * 60, running: false, endAt: 0, tickId: null, started: false, finished: false, marks: {}, notes: {}, noteOpen: null, aseptic: false, sound: sound, report: null, _lastS: null };
  }
  function clockStr(remain) {
    var s = Math.ceil(Math.abs(remain));
    var m = Math.floor(s / 60), ss = s % 60;
    return (remain < 0 ? '+' : '') + pad2(m) + ':' + pad2(ss);
  }
  function timerStatusText() {
    if (!timer) return '';
    if (timer.finished && timer.report) return timer.report.overSec > 0 ? '채점 완료 · 시간 초과 ' + Math.floor(timer.report.overSec) + '초' : '채점 완료';
    if (!timer.started) return '시작 버튼을 누르면 ' + Math.round(timer.total / 60) + '분 타이머가 시작됩니다';
    if (timer.remain < 0) {
      var o = Math.ceil(-timer.remain);
      return '시간 초과! +' + Math.floor(o / 60) + '분 ' + (o % 60) + '초 · 1분마다 1점 감점';
    }
    if (timer.running) {
      var warnLine = Math.min(60, timer.total * 0.2);
      if (timer.remain <= warnLine) return '1분 미만 남음! 서둘러 마무리하세요';
      var s = Math.ceil(timer.remain);
      return '진행 중 · 남은 시간 ' + Math.floor(s / 60) + '분 ' + (s % 60) + '초';
    }
    var p = Math.ceil(timer.remain);
    return '일시정지됨 · 남은 시간 ' + Math.floor(p / 60) + '분 ' + (p % 60) + '초';
  }
  function syncTimerUI() {
    if (!timer) return;
    var card = document.getElementById('timer-card');
    var clock = document.getElementById('t-clock');
    var status = document.getElementById('t-status');
    var bar = document.getElementById('t-bar');
    if (!card || !clock) return;
    var remain = timer.remain;
    var over = remain < 0;
    var warnLine = Math.min(60, timer.total * 0.2);
    var warn = !over && timer.started && timer.remain <= warnLine;
    card.classList.toggle('warn', warn && !timer.finished);
    card.classList.toggle('over', over);
    clock.textContent = clockStr(remain);
    if (bar) bar.style.width = Math.max(0, Math.min(100, remain / timer.total * 100)) + '%';
    if (status) status.textContent = timerStatusText();
  }

  var audioCtx = null;
  function beep(count, freq, dur) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var t0 = audioCtx.currentTime;
      for (var i = 0; i < count; i++) {
        var o = audioCtx.createOscillator(), g = audioCtx.createGain();
        var st = t0 + i * (dur + 0.09);
        o.type = 'sine'; o.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, st);
        g.gain.exponentialRampToValueAtTime(0.2, st + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, st + dur);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(st); o.stop(st + dur + 0.02);
      }
    } catch (e) {}
  }
  function tickTimer() {
    if (!timer || !timer.running) return;
    timer.remain = (timer.endAt - Date.now()) / 1000;
    var s = Math.ceil(timer.remain);
    if (timer.sound && s !== timer._lastS) {
      if (timer.remain > 0 && (s === 60 || s === 30 || (s <= 10 && s >= 1))) beep(1, s <= 10 ? 1000 : 720, 0.07);
      if (timer.remain <= 0 && timer._lastS !== null && timer._lastS > 0) {
        beep(3, 560, 0.16);
        try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch (e) {}
      }
    }
    timer._lastS = s;
    syncTimerUI();
  }
  function startTimer() {
    if (!timer || timer.finished || timer.running) return;
    timer.started = true;
    timer.running = true;
    timer.endAt = Date.now() + timer.remain * 1000;
    timer._lastS = Math.ceil(timer.remain);
    if (timer.tickId) clearInterval(timer.tickId);
    timer.tickId = setInterval(tickTimer, 200);
  }
  function pauseTimer(silent) {
    if (!timer) return;
    if (timer.tickId) { clearInterval(timer.tickId); timer.tickId = null; }
    if (timer.running) {
      timer.remain = (timer.endAt - Date.now()) / 1000;
      timer.running = false;
    }
    if (!silent) syncTimerUI();
  }
  function finishTimer() {
    if (!timer) return;
    var sk = BY_ID[timer.id];
    if (timer.running) timer.remain = (timer.endAt - Date.now()) / 1000;
    if (timer.tickId) { clearInterval(timer.tickId); timer.tickId = null; }
    timer.running = false;

    var elapsed = timer.started ? timer.total - timer.remain : 0;
    var overSec = Math.max(0, elapsed - timer.total);

    var max = 0, earned = 0, rated = 0;
    var missCore = [], deds = [];
    var sup = !!ui.superMode;
    sk.steps.forEach(function (st, i) {
      var w = st.core ? 2 : 1;
      max += w;
      var m = timer.marks[i];
      var note = (timer.notes && timer.notes[i]) ? String(timer.notes[i]).trim() : '';
      if (m) rated++;
      if (m === 'done') earned += w;
      else if (m === 'deduct') { earned += w - 1; deds.push({ i: i, type: 'deduct', pts: 1, text: st.t, core: !!st.core, note: note }); }
      else if (m === 'coremiss' && st.core) { deds.push({ i: i, type: 'coremiss', pts: w, text: st.t, core: true, note: note }); missCore.push(i); }
      else { deds.push({ i: i, type: 'miss', pts: w, text: st.t, core: !!st.core, note: note }); if (st.core) missCore.push(i); }
    });
    var overMin = Math.floor(overSec / 60);
    var timePenalty = Math.min(5, overMin);
    var asepticPenalty = timer.aseptic ? 2 : 0;
    var score = Math.max(0, earned - timePenalty - asepticPenalty);
    var pct = max ? Math.round(score / max * 100) : 0;
    var pass = pct >= 80 && missCore.length === 0;
    timer.finished = true;
    timer.report = {
      score: score, max: max, pct: pct, pass: pass, overSec: overSec, overMin: overMin,
      timePenalty: timePenalty, asepticPenalty: asepticPenalty, missCore: missCore, deds: deds,
      elapsed: Math.max(0, elapsed), started: timer.started, doneCount: Object.keys(timer.marks).length,
      rated: rated, mode: sup ? 'supervisor' : 'self', at: Date.now(), comment: '', aseptic: !!timer.aseptic
    };
    var prevSc = store.get('score.' + timer.id, null) || {};
    var passCount = (typeof prevSc.passCount === 'number' ? prevSc.passCount : (prevSc.pass ? 1 : 0)) + (pass ? 1 : 0);
    var prevBest = typeof prevSc.best === 'number' ? prevSc.best : (typeof prevSc.pct === 'number' ? prevSc.pct : 0);
    var elapsedSec = Math.max(0, Math.round(elapsed));
    var bestTimeSec = typeof prevSc.bestTimeSec === 'number' ? prevSc.bestTimeSec : null;
    if (pass && (bestTimeSec == null || elapsedSec < bestTimeSec)) bestTimeSec = elapsedSec;
    store.set('score.' + timer.id, {
      pct: pct, score: score, max: max, pass: pass, at: Date.now(), core: missCore.length, over: Math.round(overSec), mode: timer.report.mode,
      comment: prevSc.comment || '', aseptic: !!timer.aseptic, elapsed: elapsedSec,
      best: Math.max(prevBest, pct), passCount: passCount, bestTimeSec: bestTimeSec
    });
    markActivity();
  }

  function reportHTML(sk) {
    if (timer.report.mode === 'supervisor') return supReportHTML(sk);
    var rp = timer.report;
    var r = 40, c = 2 * Math.PI * r;
    var off = c * (1 - Math.max(0, Math.min(100, rp.pct)) / 100);
    var ring = '<div class="score-ring' + (rp.pass ? '' : ' fail') + '">' +
      '<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="track" cx="50" cy="50" r="40" fill="none" stroke-width="9"></circle>' +
      '<circle class="val" cx="50" cy="50" r="40" fill="none" stroke-width="9" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"></circle></svg>' +
      '<div class="inner"><b>' + rp.pct + '</b><span>점</span></div></div>';

    var es = Math.round(rp.elapsed);
    var timeTxt = Math.floor(es / 60) + '분 ' + (es % 60) + '초';
    var timeCell = rp.overSec > 0
      ? '<div class="cell bad"><div class="k">소요 시간 (제한 ' + sk.minutes + '분)</div><div class="v">' + timeTxt + ' · ' + rp.timePenalty + '점 감점</div></div>'
      : '<div class="cell ok"><div class="k">소요 시간 (제한 ' + sk.minutes + '분)</div><div class="v">' + timeTxt + ' · 시간 내 완료</div></div>';

    var coreCell = rp.missCore.length
      ? '<div class="cell bad"><div class="k">필수(핵심) 항목</div><div class="v">' + rp.missCore.length + '개 누락 · 실격 위험</div></div>'
      : '<div class="cell ok"><div class="k">필수(핵심) 항목</div><div class="v">누락 없음</div></div>';

    var dedHtml = '';
    if (!rp.deds.length) {
      dedHtml = '<p class="small muted" style="margin-top:8px">감점된 단계가 없어요. 모든 단계를 수행 완료로 체크했어요.</p>';
    } else {
      dedHtml = '<div class="ded-list">' + rp.deds.map(function (d) {
        var label = d.type === 'miss' ? '미수행' : '수행 미흡';
        var tagCls = d.core ? 'core' : (d.type === 'miss' ? '' : 'warn');
        return '<div class="ded-item">' +
          '<div class="top"><span class="tag ' + tagCls + '">' + label + (d.core ? ' · 필수' : '') + '</span><span class="small muted">' + (d.i + 1) + '단계' + (d.core ? ' (2점 항목)' : ' (1점 항목)') + '</span><span class="pt">−' + d.pts + '점</span></div>' +
          '<div class="why">' + esc(d.text) + '</div>' +
        '</div>';
      }).join('') + '</div>';
    }

    var extra = '';
    if (rp.timePenalty) extra += '<div class="ded-item"><div class="top"><span class="tag warn">시간 초과</span><span class="small muted">제한 ' + sk.minutes + '분 초과 ' + Math.floor(rp.overSec) + '초 (' + rp.overMin + '분)</span><span class="pt">−' + rp.timePenalty + '점</span></div><div class="why">제한 시간을 1분 초과할 때마다 1점씩 감점(최대 5점)으로 계산했어요.</div></div>';
    if (rp.asepticPenalty) extra += '<div class="ded-item"><div class="top"><span class="tag core">무균술 위반</span><span class="small muted">직접 체크</span><span class="pt">−' + rp.asepticPenalty + '점</span></div><div class="why">무균술을 위반한 경우 감점되는 항목입니다.</div></div>';

    return '<div class="card report">' +
      '<div class="report-hero">' + ring +
        '<div class="txt"><div class="verdict ' + (rp.pass ? 'pass' : 'fail') + '">' + (rp.pass ? '합격 (PASS)' : (rp.missCore.length ? '실격 위험 (핵심 누락)' : '재시험 (80점 미만)')) + '</div>' +
        '<div class="detail">' + rp.score + ' / ' + rp.max + '점 · ' + (rp.pass ? '80점 이상이고 필수 항목을 모두 수행했어요.' : (rp.missCore.length ? '필수 항목을 하나라도 누락하면 합격할 수 없어요.' : '80점 이상이 되어야 합격이에요.')) + '</div></div>' +
      '</div>' +
      '<div class="kv">' +
        '<div class="cell"><div class="k">수행 단계</div><div class="v">' + rp.doneCount + ' / ' + sk.steps.length + '단계 체크</div></div>' +
        timeCell + coreCell +
        '<div class="cell"><div class="k">기준 점수</div><div class="v">' + rp.max + '점 만점</div></div>' +
      '</div>' +
      '<h3 class="section-title" style="margin-top:16px">감점 포인트 요약</h3>' +
      (extra ? '<div class="ded-list">' + extra + '</div>' : '') +
      dedHtml +
      '<div class="quiz-actions" style="margin-top:14px">' +
        '<button class="btn primary" data-act="timer-again">다시 시험 보기</button>' +
        '<a class="btn" href="#/s/' + sk.id + '/tasks">체크리스트로 복습</a>' +
      '</div>' +
    '</div>';
  }

  function supReportHTML(sk) {
    var rp = timer.report;
    var r = 40, c = 2 * Math.PI * r;
    var off = c * (1 - Math.max(0, Math.min(100, rp.pct)) / 100);
    var ring = '<div class="score-ring' + (rp.pass ? '' : ' fail') + '">' +
      '<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="track" cx="50" cy="50" r="40" fill="none" stroke-width="9"></circle>' +
      '<circle class="val" cx="50" cy="50" r="40" fill="none" stroke-width="9" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"></circle></svg>' +
      '<div class="inner"><b>' + rp.pct + '</b><span>점</span></div></div>';
    var verdict = rp.pass ? '합격 (PASS)' : (rp.missCore.length ? '실격 (핵심 항목 누락)' : '재시험 (80점 미만)');
    var detail = rp.pass ? '80점 이상이고 핵심 항목을 모두 수행했습니다.'
      : (rp.missCore.length ? '핵심 항목 ' + rp.missCore.length + '개 누락으로 실격입니다. 감점 내역과 코멘트를 확인하세요.'
        : '80점 이상이 되어야 합격입니다. 감점 내역을 확인하세요.');
    var es = Math.round(rp.elapsed);
    var timeTxt = Math.floor(es / 60) + '분 ' + (es % 60) + '초';
    var timeCell = rp.overSec > 0
      ? '<div class="cell bad"><div class="k">소요 시간 (제한 ' + sk.minutes + '분)</div><div class="v">' + timeTxt + ' · −' + rp.timePenalty + '점</div></div>'
      : '<div class="cell ok"><div class="k">소요 시간 (제한 ' + sk.minutes + '분)</div><div class="v">' + timeTxt + ' · 시간 내 완료</div></div>';
    var coreCell = rp.missCore.length
      ? '<div class="cell bad"><div class="k">핵심(*) 항목</div><div class="v">' + rp.missCore.length + '개 누락 · 실격</div></div>'
      : '<div class="cell ok"><div class="k">핵심(*) 항목</div><div class="v">누락 없음</div></div>';

    var extra = '';
    if (rp.timePenalty) extra += '<div class="ded-item"><div class="top"><span class="tag warn">시간 초과</span><span class="small muted">제한 ' + sk.minutes + '분 초과 ' + Math.floor(rp.overSec) + '초 (' + rp.overMin + '분)</span><span class="pt">−' + rp.timePenalty + '점</span></div><div class="why">제한 시간을 1분 초과할 때마다 1점씩 감점(최대 5점)으로 계산했습니다.</div></div>';
    if (rp.asepticPenalty) extra += '<div class="ded-item"><div class="top"><span class="tag core">무균술 위반</span><span class="small muted">감독관 체크</span><span class="pt">−' + rp.asepticPenalty + '점</span></div><div class="why">무균술을 위반한 경우 감점되는 항목입니다.</div></div>';

    var dedHtml;
    if (!rp.deds.length) {
      dedHtml = '<p class="small muted" style="margin-top:8px">감점된 단계가 없습니다. 모든 단계를 수행(O)으로 평가했습니다.</p>';
    } else {
      dedHtml = '<div class="ded-list">' + rp.deds.map(function (d) {
        var label = d.type === 'coremiss' ? '핵심 항목 누락 · 실격' : (d.type === 'miss' ? '미수행' : '감점 (−1)');
        var tagCls = d.core ? 'core' : (d.type === 'deduct' ? 'warn' : '');
        return '<div class="ded-item">' +
          '<div class="top"><span class="tag ' + tagCls + '">' + label + '</span><span class="small muted">' + (d.i + 1) + '단계' + (d.core ? ' (2점 항목)' : ' (1점 항목)') + '</span><span class="pt">−' + d.pts + '점</span></div>' +
          '<div class="why">' + esc(d.text) + '</div>' +
          (d.note ? '<div class="why note"><b>감독관 메모</b> ' + esc(d.note) + '</div>' : '') +
        '</div>';
      }).join('') + '</div>';
    }
    var dt = new Date(rp.at || Date.now());
    var dateTxt = dt.getFullYear() + '. ' + (dt.getMonth() + 1) + '. ' + dt.getDate() + '. ' + pad2(dt.getHours()) + ':' + pad2(dt.getMinutes());
    return '<div class="card report eval-sheet" id="eval-sheet">' +
      '<div class="eval-top">' +
        '<div><div class="eval-kicker">감독관 채점 · 2인 1조</div><h3 class="eval-title">최종 평가표</h3></div>' +
        '<div class="eval-date">' + dateTxt + '</div>' +
      '</div>' +
      '<div class="eval-skill">' + pad2(sk.id) + '. ' + esc(sk.name) + '</div>' +
      '<div class="report-hero">' + ring +
        '<div class="txt"><div class="verdict ' + (rp.pass ? 'pass' : 'fail') + '">' + verdict + '</div>' +
        '<div class="detail">' + rp.score + ' / ' + rp.max + '점 · ' + detail + '</div></div>' +
      '</div>' +
      '<div class="kv">' +
        '<div class="cell"><div class="k">총점</div><div class="v">' + rp.score + ' / ' + rp.max + '점</div></div>' +
        '<div class="cell"><div class="k">득점률</div><div class="v">' + rp.pct + '%</div></div>' +
        timeCell + coreCell +
        '<div class="cell"><div class="k">평가 단계</div><div class="v">' + rp.rated + ' / ' + sk.steps.length + '단계</div></div>' +
        '<div class="cell"><div class="k">만점 기준</div><div class="v">' + rp.max + '점 만점</div></div>' +
      '</div>' +
      '<h3 class="section-title" style="margin-top:16px">감점 항목</h3>' +
      (extra ? '<div class="ded-list">' + extra + '</div>' : '') +
      dedHtml +
      '<div class="eval-comment">' +
        '<label for="sup-comment" class="section-title">감독관 코멘트</label>' +
        '<textarea id="sup-comment" data-sup-comment rows="3" placeholder="잘한 점과 보완할 점을 적어 주세요. (예: 대상자 확인 멘트는 정확했으나 커프 위치가 부적절함)">' + esc(rp.comment || '') + '</textarea>' +
        '<div class="small muted" id="sup-comment-state">입력한 코멘트는 이 평가표에 바로 저장됩니다.</div>' +
      '</div>' +
      '<div class="quiz-actions" style="margin-top:14px">' +
        '<button class="btn primary" data-act="timer-again">다시 시험 보기</button>' +
        '<a class="btn" href="#/s/' + sk.id + '/tasks">체크리스트로 복습</a>' +
      '</div>' +
    '</div>';
  }

  function timerHTML(sk, st) {
    if (!timer || timer.id !== sk.id) initTimer(sk.id);
    var started = timer.started, running = timer.running, finished = timer.finished;
    var sup = !!ui.superMode;
    var btnHtml = '';
    if (!running) {
      btnHtml += '<button class="btn primary" data-act="timer-start">' + (started ? '계속' : '시작') + '</button>';
    } else {
      btnHtml += '<button class="btn" data-act="timer-pause">일시정지</button>';
    }
    btnHtml += '<button class="btn" data-act="timer-reset">리셋</button>';
    btnHtml += '<button class="btn ghost" data-act="timer-sound" aria-pressed="' + (timer.sound ? 'true' : 'false') + '">' + (timer.sound ? '소리 켜짐' : '소리 꺼짐') + '</button>';

    var head = '<div class="card timer-card" id="timer-card">' +
      '<div class="skname">' + esc(sk.name) + ' · 제한 시간 ' + sk.minutes + '분</div>' +
      '<div class="clock" id="t-clock">' + clockStr(timer.remain) + '</div>' +
      '<div class="tstatus" id="t-status">' + timerStatusText() + '</div>' +
      '<div class="bar tbar"><i id="t-bar" style="width:' + Math.max(0, Math.min(100, timer.remain / timer.total * 100)) + '%"></i></div>' +
      (finished ? '' : '<div class="timer-btns">' + btnHtml + '</div>') +
      '<div class="timer-note">제한 시간 1분 초과마다 1점 감점(최대 5점) · 1분 미만에서 색과 소리로 경고</div>' +
    '</div>';

    if (finished && timer.report) {
      return '<div class="panel stack">' + head + reportHTML(sk) + '</div>';
    }

    var seg = '<div class="card seg-card">' +
      '<div class="modeswitch" role="tablist" aria-label="채점 모드">' +
        '<button role="tab" aria-selected="' + (!sup ? 'true' : 'false') + '" class="' + (!sup ? 'on' : '') + '" data-act="sup-toggle" data-v="self">자가 연습</button>' +
        '<button role="tab" aria-selected="' + (sup ? 'true' : 'false') + '" class="' + (sup ? 'on' : '') + '" data-act="sup-toggle" data-v="sup">감독관 채점 (2인 1조)</button>' +
      '</div>' +
      '<p class="small muted seg-note">' + (sup
        ? '시연자를 보며 <b>O 수행 / −1 감점 / 핵심 누락(실격)</b>을 크게 눌러 빠르게 채점하세요. 단계 해설·힌트는 감독관 모드에서 숨겨집니다. 누르지 않은 단계는 미수행(0점)입니다.'
        : '혼자 연습하며 단계별 힌트를 보면서 <b>수행 / 감점</b>을 체크합니다. 옆에서 시연자를 채점할 때는 <b>감독관 채점</b>으로 바꿔 보세요.') + '</p>' +
    '</div>';

    if (sup) {
      var supRows = sk.steps.map(function (s, i) {
        var m = timer.marks[i];
        var cls = 'sup-row' + (m === 'done' ? ' s-done' : m === 'deduct' ? ' s-deduct' : m === 'coremiss' ? ' s-coremiss' : '');
        var note = (timer.notes && timer.notes[i]) || '';
        var open = timer.noteOpen === i;
        return '<div class="' + cls + '" data-sup-row="' + i + '">' +
          '<div class="sup-head">' +
            '<span class="sup-num">' + (i + 1) + '</span>' +
            '<div class="sup-txt">' + esc(s.t) + (s.core ? ' <span class="tag core">필수 *</span>' : '') + '</div>' +
          '</div>' +
          '<div class="sup-btns">' +
            '<button class="sbtn2 ok' + (m === 'done' ? ' on' : '') + '" data-act="mark" data-i="' + i + '" data-v="done" aria-pressed="' + (m === 'done' ? 'true' : 'false') + '">O 수행</button>' +
            '<button class="sbtn2 ded' + (m === 'deduct' ? ' on' : '') + '" data-act="mark" data-i="' + i + '" data-v="deduct" aria-pressed="' + (m === 'deduct' ? 'true' : 'false') + '">−1 감점</button>' +
            (s.core ? '<button class="sbtn2 core' + (m === 'coremiss' ? ' on' : '') + '" data-act="mark" data-i="' + i + '" data-v="coremiss" aria-pressed="' + (m === 'coremiss' ? 'true' : 'false') + '">핵심 누락</button>' : '') +
            '<button class="sbtn2 note' + (note || open ? ' has' : '') + '" data-act="sup-note" data-i="' + i + '" aria-expanded="' + (open ? 'true' : 'false') + '">' + (open ? '닫기' : '메모') + '</button>' +
          '</div>' +
          (note && !open ? '<div class="sup-note-preview"><b>메모</b> ' + esc(note) + '</div>' : '') +
          (open ? '<div class="sup-note-edit"><textarea id="sup-note-input" data-note-input="' + i + '" rows="2" placeholder="감점 사유 · 관찰 내용 (예: 개방형 질문 없이 팔찌만 확인함)">' + esc(note) + '</textarea></div>' : '') +
        '</div>';
      }).join('');

      var markedN = Object.keys(timer.marks).length;
      return '<div class="panel stack">' + seg + head +
        '<div class="card">' +
          '<div class="hd"><h3>감독관 채점</h3><span class="small muted">' + markedN + ' / ' + sk.steps.length + '단계 기록</span></div>' +
          '<div class="sup-tools">' +
            '<button class="aseptic-big' + (timer.aseptic ? ' on' : '') + '" data-act="sup-aseptic" aria-pressed="' + (timer.aseptic ? 'true' : 'false') + '">무균술 위반 <b>−2점</b>' + (timer.aseptic ? ' ✓' : '') + '</button>' +
            '<span class="small muted">힌트 숨김 · 단계 순서대로 빠르게 채점</span>' +
          '</div>' +
          '<div class="sup-list">' + supRows + '</div>' +
        '</div>' +
        '<div class="sticky-finish"><button class="btn primary block" data-act="timer-finish">채점 종료하고 최종 평가표 보기</button></div>' +
      '</div>';
    }

    var rows = sk.steps.map(function (s, i) {
      var m = timer.marks[i];
      var cls = 'scorer-row' + (m === 'done' ? ' s-done' : m === 'deduct' ? ' s-deduct' : '');
      return '<div class="' + cls + '">' +
        '<div class="stxt"><span class="n">' + (i + 1) + '.</span>' + esc(s.t) + (s.core ? ' <span class="tag core">필수</span>' : '') + (s.tip ? '<span class="tip">' + esc(s.tip) + '</span>' : '') + '</div>' +
        '<div class="btns">' +
          '<button class="sbtn done' + (m === 'done' ? ' on' : '') + '" data-act="mark" data-i="' + i + '" data-v="done" aria-pressed="' + (m === 'done' ? 'true' : 'false') + '">수행</button>' +
          '<button class="sbtn deduct' + (m === 'deduct' ? ' on' : '') + '" data-act="mark" data-i="' + i + '" data-v="deduct" aria-pressed="' + (m === 'deduct' ? 'true' : 'false') + '">감점</button>' +
        '</div>' +
      '</div>';
    }).join('');

    return '<div class="panel stack">' + seg + head +
      '<div class="card">' +
        '<div class="hd"><h3>수행 체크</h3><span class="small muted">' + Object.keys(timer.marks).length + ' / ' + sk.steps.length + '</span></div>' +
        '<p class="small muted" style="margin-top:4px">실기하듯 순서대로 하면서 <b>수행</b> 또는 <b>감점</b>(했지만 미흡)을 눌러 기록하세요. 누르지 않은 단계는 미수행으로 계산됩니다.</p>' +
        '<div style="margin-top:8px">' + rows + '</div>' +
        '<label class="toggle-line"><input type="checkbox" data-act="aseptic"' + (timer.aseptic ? ' checked' : '') + '><span>무균술 위반 있었음 <span class="muted small">(−2점)</span></span></label>' +
      '</div>' +
      '<div class="sticky-finish"><button class="btn primary block" data-act="timer-finish">채점 종료하고 리포트 보기</button></div>' +
    '</div>';
  }

  /* ───────── ③ 상황 시뮬레이션 ───────── */
  function resetSim(id) { sim = { id: id, idx: 0, picks: [], done: false, _saved: false }; }
  function saveSim() {
    var sk = BY_ID[sim.id];
    var total = sk.scenario.stages.length;
    var correct = 0;
    sim.picks.forEach(function (p, i) { if (sk.scenario.stages[i].opts[p] && sk.scenario.stages[i].opts[p].ok) correct++; });
    var pct = Math.round(correct / total * 100);
    var prev = store.get('sim.' + sim.id, null);
    var best = prev && typeof prev.best === 'number' ? Math.max(prev.best, pct) : pct;
    store.set('sim.' + sim.id, { best: best, last: pct, at: Date.now() });
    if (!sim._saved) { sim._saved = true; markActivity(); }
    return { correct: correct, total: total, pct: pct, best: best };
  }

  /* 시뮬레이션 모드 = 상황 시나리오(객관식) + 실습 트레이(손으로 하는 실습) */
  function simHTML(sk, st) {
    var tab = ui.simTab === 'lab' && LAB[sk.id] ? 'lab' : 'scenario';
    var tabs = '<div class="subtabs simtabs" role="tablist" aria-label="시뮬레이션 방식">' +
      '<button data-act="simtab" data-tab="scenario" class="' + (tab === 'scenario' ? 'on' : '') + '" role="tab" aria-selected="' + (tab === 'scenario' ? 'true' : 'false') + '">상황 시나리오</button>' +
      '<button data-act="simtab" data-tab="lab" class="' + (tab === 'lab' ? 'on' : '') + '" role="tab" aria-selected="' + (tab === 'lab' ? 'true' : 'false') + '">실습 트레이</button>' +
      '</div>';
    return '<div class="panel stack">' +
      '<div class="card" style="padding:10px">' + tabs + '</div>' +
      (tab === 'lab' ? labHTML(sk) : scenarioHTML(sk, st)) +
      '</div>';
  }

  function scenarioHTML(sk, st) {
    if (!sim || sim.id !== sk.id) resetSim(sk.id);
    var sc = sk.scenario, stages = sc.stages, n = stages.length;
    var html = '<div class="case"><div class="k">상황</div><p>' + esc(sc.case) + '</p></div>';

    if (sim.done) {
      var res = saveSim();
      var msg = res.pct === 100 ? '모든 상황에서 최선의 판단을 했어요!' : (res.pct >= 70 ? '잘 대처했어요. 틀린 단계의 해설을 확인해 보세요.' : '기본 원칙을 다시 정리하고 재도전해 보세요.');
      var review = stages.map(function (s, i) {
        var p = sim.picks[i];
        var ok = p != null && s.opts[p] && s.opts[p].ok;
        var correctOpt = s.opts.filter(function (o) { return o.ok; })[0];
        return '<div class="review-item"><span class="mk ' + (ok ? 'ok' : 'no') + '">' + (ok ? '✓' : '✗') + '</span><div><b>' + (i + 1) + '. ' + esc(s.q) + '</b><br><span class="muted small">정답: ' + esc(correctOpt ? correctOpt.t : '') + '</span></div></div>';
      }).join('');
      return html +
        '<div class="card">' +
          '<div class="hd"><h3>시뮬레이션 결과</h3><span class="tag ' + (res.pct === 100 ? 'ok' : res.pct >= 70 ? 'warn' : 'core') + '">' + res.correct + ' / ' + res.total + ' 정답</span></div>' +
          '<div style="display:flex;align-items:baseline;gap:8px;margin-top:8px"><span style="font-size:34px;font-weight:800;letter-spacing:-.02em">' + res.pct + '점</span><span class="small muted">최고 기록 ' + res.best + '점</span></div>' +
          '<p class="small muted" style="margin-top:4px">' + msg + '</p>' +
          '<div style="margin-top:10px">' + review + '</div>' +
          '<div class="quiz-actions" style="margin-top:12px"><button class="btn primary" data-act="sim-retry">다시 도전</button><a class="btn" href="#/s/' + sk.id + '/tasks">체크리스트로 복습</a></div>' +
        '</div>';
    }

    var i = sim.idx, stage = stages[i], picked = sim.picks[i];
    var answered = picked !== undefined && picked !== null;
    var letters = ['A', 'B', 'C', 'D', 'E'];
    var optsHtml = stage.opts.map(function (o, oi) {
      var cls = 'simopt';
      if (answered) {
        if (o.ok) cls += ' correct';
        else if (oi === picked) cls += ' wrong';
        else cls += ' dim';
      }
      return '<button class="' + cls + '" data-act="sim-opt" data-i="' + oi + '"' + (answered ? ' disabled' : '') + '>' +
        '<span class="ltr">' + letters[oi] + '</span><span>' + esc(o.t) + '</span></button>';
    }).join('');

    var fbHtml = '';
    if (answered) {
      var chosen = stage.opts[picked];
      var correctOpt = stage.opts.filter(function (o) { return o.ok; })[0];
      if (chosen.ok) {
        fbHtml = '<div class="simfeedback"><div class="verdict ok">정답이에요 (+1점)</div><p>' + esc(chosen.fb) + '</p></div>';
      } else {
        fbHtml = '<div class="simfeedback"><div class="verdict no">아쉬워요 — 오답</div><p>' + esc(chosen.fb) + '</p>' +
          '<div class="ans"><b>정답은 ' + esc(correctOpt.t) + '</b><br>' + esc(correctOpt.fb) + '</div></div>';
      }
    }

    return html +
      '<div class="simprogress"><span class="lbl">단계 ' + (i + 1) + ' / ' + n + '</span><div class="bar"><i style="width:' + Math.round((i + (answered ? 1 : 0)) / n * 100) + '%"></i></div></div>' +
      '<div class="card">' +
        '<div class="section-title">' + esc(stage.tag || (sk.name + ' 상황 판단')) + '</div>' +
        '<div class="simprompt">' + esc(stage.q) + '</div>' +
        '<div class="simopts">' + optsHtml + '</div>' +
      '</div>' +
      fbHtml +
      (answered ? '<div class="sim-next"><button class="btn primary" data-act="sim-next">' + (i === n - 1 ? '결과 보기' : '다음 단계 →') + '</button></div>' : '');
  }

  /* ───────── ④ 암기 카드 ───────── */
  function resetCards(id) { cards = { id: id, filter: 'all', idx: 0, flipped: false }; }
  function visibleCardIdx(sk) {
    var all = sk.cards.map(function (_, i) { return i; });
    if (cards.filter === 'weak') {
      var weak = readWeak(sk.id);
      return all.filter(function (i) { return weak.indexOf(i) !== -1; });
    }
    return all;
  }
  function cardsHTML(sk, st) {
    if (!cards || cards.id !== sk.id) resetCards(sk.id);
    var weak = readWeak(sk.id);
    var vis = visibleCardIdx(sk);
    if (cards.idx >= vis.length) cards.idx = Math.max(0, vis.length - 1);

    var top = '<div class="panel stack">' +
      '<div class="card">' +
        '<div class="hd"><h3>암기 카드</h3><span class="small muted">' + sk.cards.length + '장 · 취약 ' + weak.length + '장</span></div>' +
        '<p class="small muted" style="margin-top:4px">앞면의 질문을 보고 답을 떠올린 뒤 카드를 탭해 뒤집어 확인하세요. 헷갈린 카드는 <b>헷갈려요</b>로 모아 둘 수 있어요.</p>' +
        '<div class="card-filter" style="margin-top:10px">' +
          '<button class="chip' + (cards.filter === 'all' ? ' picked' : '') + '" data-act="card-filter" data-f="all">전체 카드 ' + sk.cards.length + '</button>' +
          '<button class="chip' + (cards.filter === 'weak' ? ' picked' : '') + '" data-act="card-filter" data-f="weak">취약 카드 ' + weak.length + '</button>' +
        '</div>' +
      '</div>';

    if (!vis.length) {
      return top + '<div class="empty">' + (cards.filter === 'weak' ? '아직 취약 카드가 없어요. 카드 아래 <b>헷갈려요</b>를 누르면 여기에 모여요.' : '이 술기의 암기 카드가 없어요.') + '</div></div>';
    }

    var ci = vis[cards.idx];
    var c = sk.cards[ci];
    var isWeak = weak.indexOf(ci) !== -1;
    return top +
      '<div class="flip-wrap">' +
        '<button class="flip' + (cards.flipped ? ' flipped' : '') + '" data-act="card-flip" aria-label="카드 뒤집기">' +
          '<div class="face front"><span class="ftag">' + esc(c.tag || '암기') + '</span><span class="q">' + esc(c.q) + '</span><span class="hint">탭해서 답 보기</span></div>' +
          '<div class="face back"><span class="ftag">' + esc(c.tag || '암기') + ' · 답</span><span class="a">' + esc(c.a) + '</span><span class="hint">탭해서 다시 앞면 보기</span></div>' +
        '</button>' +
      '</div>' +
      '<div class="card-nav">' +
        '<button class="icon-btn" data-act="card-prev" aria-label="이전 카드"' + (cards.idx === 0 ? ' disabled style="opacity:.35"' : '') + '>←</button>' +
        '<span class="counter">' + (cards.idx + 1) + ' / ' + vis.length + '</span>' +
        '<button class="icon-btn" data-act="card-next" aria-label="다음 카드"' + (cards.idx === vis.length - 1 ? ' disabled style="opacity:.35"' : '') + '>→</button>' +
      '</div>' +
      '<div class="card-judge">' +
        '<button class="btn' + (isWeak ? ' danger' : '') + '" data-act="card-weak" aria-pressed="' + (isWeak ? 'true' : 'false') + '">' + (isWeak ? '취약 카드 ✓' : '헷갈려요') + '</button>' +
        '<button class="btn primary" data-act="card-known">알았어요</button>' +
      '</div>' +
    '</div>';
  }

  /* ───────── 취약 카드 모아보기 ───────── */
  function weakHTML() {
    var groups = [];
    var total = 0;
    ALL.forEach(function (sk) {
      var wk = readWeak(sk.id);
      if (wk.length) { groups.push({ sk: sk, wk: wk }); total += wk.length; }
    });
    var html = '<header class="skill-top"><div class="row"><a class="icon-btn" href="#/" aria-label="홈으로">←</a><div class="grow"><div class="no">암기 카드</div><h2>취약 카드 모아보기</h2></div></div>' +
      '<p class="small muted" style="margin-top:8px">' + (total ? '헷갈려요로 표시한 카드 ' + total + '장입니다. 카드를 탭하면 답이 펼쳐져요.' : '아직 표시한 취약 카드가 없어요.') + '</p></header>';
    if (!total) {
      return html + '<div class="empty">술기 화면의 <b>암기카드</b> 탭에서 카드 아래 <b>헷갈려요</b>를 누르면 여기에 모여요.</div>';
    }
    html += groups.map(function (g) {
      return '<section class="weak-group"><h3>' + pad2(g.sk.id) + '. ' + esc(g.sk.name) + ' <a class="small" style="color:var(--key-ink);font-weight:700" href="#/s/' + g.sk.id + '/cards">카드 보기 →</a></h3>' +
        g.wk.map(function (ci) {
          var c = g.sk.cards[ci];
          if (!c) return '';
          return '<button class="weak-card" data-act="weak-toggle"><span class="ftag">' + esc(c.tag || '암기') + '</span><div class="q">' + esc(c.q) + '</div><div class="a">' + esc(c.a) + '</div></button>';
        }).join('') + '</section>';
    }).join('');
    return html;
  }

  /* ───────── 날짜 활동 기록 · 연속 학습일 (ns.days) ───────── */
  function dateKey(d) { var t = d || new Date(); return t.getFullYear() + '-' + pad2(t.getMonth() + 1) + '-' + pad2(t.getDate()); }
  function readDays() { var o = store.get('days', {}); return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {}; }
  function markActivity() {
    var d = readDays(); var k = dateKey(); d[k] = (d[k] || 0) + 1;
    var keys = Object.keys(d).sort();
    if (keys.length > 400) keys.slice(0, keys.length - 400).forEach(function (x) { delete d[x]; });
    store.set('days', d);
  }
  function streakDays() {
    var d = readDays(); var n = 0; var t = new Date();
    if (!d[dateKey(t)]) t.setDate(t.getDate() - 1);
    while (d[dateKey(t)]) { n++; t.setDate(t.getDate() - 1); }
    return n;
  }
  function studyDayCount() { var d = readDays(); return Object.keys(d).filter(function (k) { return d[k] > 0; }).length; }

  /* ───────── ⑤ 의학용어 망각곡선 단어장 (ns.terms.*) ───────── */
  var TERM_MIN_MS = 10 * 60 * 1000;
  var TERM_STEPS = [1, 3, 7, 14, 30, 60, 120]; // 박스별 다음 복습 간격(일)
  function readCustomTerms() {
    var arr = store.get('terms.custom', []);
    if (!Array.isArray(arr)) return [];
    return arr.filter(function (x) { return x && typeof x.id === 'string' && typeof x.t === 'string' && x.t.trim() && typeof x.m === 'string' && x.m.trim(); });
  }
  function saveCustomTerms(arr) { if (arr && arr.length) store.set('terms.custom', arr); else store.del('terms.custom'); }
  function allTerms() {
    var base = TERMS.map(function (x) { return { id: x.id, t: x.t, m: x.m, c: x.c || '기본', custom: false }; });
    var custom = readCustomTerms().map(function (x) { return { id: x.id, t: x.t, m: x.m, c: '내 카드', custom: true }; });
    return base.concat(custom);
  }
  function readSRS() { var o = store.get('terms.srs', {}); return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {}; }
  function isTermDue(id, now) { var s = readSRS()[id]; return !s || typeof s.due !== 'number' || s.due <= (now || Date.now()); }
  function termNextBox(box, grade) {
    if (grade === 'again') return 0;
    if (grade === 'normal') return Math.min((box < 0 ? -1 : box) + 1, TERM_STEPS.length - 1);
    return Math.min((box < 0 ? -1 : box) + 2, TERM_STEPS.length - 1);
  }
  function termIntervalText(box, grade) {
    if (grade === 'again') return '10분 뒤';
    return TERM_STEPS[termNextBox(box, grade)] + '일 뒤';
  }
  function termDueText(ts) {
    var d = new Date(ts), now = new Date();
    if (dateKey(d) === dateKey(now)) return '오늘 ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    if (dateKey(d) === dateKey(new Date(now.getTime() + 86400000))) return '내일';
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
  }
  function termDueCount() { var now = Date.now(); return allTerms().filter(function (c) { return isTermDue(c.id, now); }).length; }
  function termScope(filter) {
    var all = allTerms();
    if (filter === 'basic') return all.filter(function (c) { return !c.custom; });
    if (filter === 'custom') return all.filter(function (c) { return c.custom; });
    return all;
  }
  function termQueueFor(filter) {
    var now = Date.now(), srs = readSRS();
    return termScope(filter).filter(function (c) { return isTermDue(c.id, now); }).sort(function (a, b) {
      var sa = srs[a.id], sb = srs[b.id];
      return (sa && typeof sa.due === 'number' ? sa.due : 0) - (sb && typeof sb.due === 'number' ? sb.due : 0);
    });
  }
  function gradeTerm(id, grade) {
    var srs = readSRS();
    var cur = srs[id] || null;
    var box = termNextBox(cur ? (typeof cur.box === 'number' ? cur.box : 0) : -1, grade);
    var now = Date.now();
    var due = grade === 'again' ? now + TERM_MIN_MS : now + TERM_STEPS[box] * 86400000;
    srs[id] = { box: box, due: due, reps: (cur && cur.reps ? cur.reps : 0) + 1, lapses: (cur && cur.lapses ? cur.lapses : 0) + (grade === 'again' ? 1 : 0), last: now, lastGrade: grade };
    store.set('terms.srs', srs);
    markActivity();
    ui.termsReveal = false;
    ui.termsMsg = grade === 'again' ? '헷갈림으로 저장했어요 · 10분 뒤 다시 나와요.' : (grade === 'normal' ? '보통으로 저장했어요 · ' + TERM_STEPS[box] + '일 뒤 다시 나와요.' : '완벽으로 저장했어요 · ' + TERM_STEPS[box] + '일 뒤 다시 나와요.');
  }
  function parseTermLines(txt) {
    var out = [];
    String(txt || '').split(/\r?\n/).forEach(function (line) {
      var s = line.trim(); if (!s) return;
      var m = s.match(/^(.+?)\s*(?:\t|\s[-–—:=]\s|[:：])\s*(.+)$/);
      if (m && m[1].trim() && m[2].trim()) out.push({ t: m[1].trim().slice(0, 80), m: m[2].trim().slice(0, 220) });
    });
    return out;
  }
  function termsHTML() {
    var all = allTerms(); var srs = readSRS(); var now = Date.now();
    var filter = ui.termsFilter || 'due';
    if (filter === 'custom' && !all.some(function (c) { return c.custom; })) filter = 'due';
    var dueAll = all.filter(function (c) { return isTermDue(c.id, now); });
    var scope = termScope(filter);
    var queue = termQueueFor(filter);
    var learned = all.filter(function (c) { return srs[c.id] && srs[c.id].reps > 0; }).length;
    var mastered = all.filter(function (c) { return srs[c.id] && srs[c.id].box >= 3; }).length;
    var customN = all.filter(function (c) { return c.custom; }).length;
    var streak = streakDays();
    var chips = [['due', '오늘 복습 ' + dueAll.length], ['basic', '기본 덱 ' + (all.length - customN)], ['custom', '내 카드 ' + customN]].map(function (f) {
      return '<button class="chip' + (filter === f[0] ? ' picked' : '') + '" data-act="terms-filter" data-f="' + f[0] + '" aria-pressed="' + (filter === f[0] ? 'true' : 'false') + '">' + f[1] + '</button>';
    }).join('');

    var html = '<header class="skill-top"><div class="row"><a class="icon-btn" href="#/" aria-label="홈으로">←</a><div class="grow"><div class="no">의학용어</div><h2>의학용어 단어장</h2></div></div>' +
      '<p class="small muted" style="margin-top:8px">망각곡선에 맞춰 잊을 때쯤 다시 보여 줘요. 뜻을 먼저 떠올린 뒤 <b>뜻 보기</b>로 확인하고, 얼마나 기억났는지 골라 보세요.</p></header>' +
      '<section class="stats" aria-label="단어장 요약">' +
        '<div class="stat"><div class="k">오늘 복습</div><div class="v">' + dueAll.length + '<small>장</small></div><div class="d">전체 ' + all.length + '장</div></div>' +
        '<div class="stat"><div class="k">외운 카드</div><div class="v">' + learned + '<small>/' + all.length + '</small></div><div class="d">박스 3 이상 ' + mastered + '장</div></div>' +
        '<div class="stat"><div class="k">연속 학습</div><div class="v">' + streak + '<small>일</small></div><div class="d">' + (streak ? '오늘도 이어가는 중' : '오늘 한 장부터 시작') + '</div></div>' +
      '</section>' +
      '<div class="terms-chips" role="group" aria-label="단어장 범위">' + chips + '</div>' +
      (ui.termsMsg ? '<div class="lab-toast" role="status" style="margin-top:10px">' + esc(ui.termsMsg) + '</div>' : '');

    if (queue.length) {
      var c = queue[0];
      var st = srs[c.id];
      var box = st && typeof st.box === 'number' ? st.box : -1;
      var isNew = !st;
      html += '<div class="card term-card" id="term-card">' +
        '<div class="term-top"><span class="tag">' + esc(c.c || '기본') + '</span>' +
          '<span class="tag ' + (isNew ? 'warn' : 'key') + '">' + (isNew ? '새 카드' : '복습 · 박스 ' + (box + 1)) + '</span>' +
          '<span class="term-left">남은 카드 ' + queue.length + '장</span></div>' +
        '<div class="term-q" lang="ko">' + esc(c.t) + '</div>' +
        (!ui.termsReveal
          ? '<button class="btn primary block" data-act="terms-reveal">뜻 보기</button>'
          : '<div class="term-a" lang="ko">' + esc(c.m) + '</div>' +
            '<div class="term-grades">' +
              '<button class="grade-btn again" data-act="terms-grade" data-v="again"><b>헷갈림</b><span>10분 뒤</span></button>' +
              '<button class="grade-btn normal" data-act="terms-grade" data-v="normal"><b>보통</b><span>' + termIntervalText(box, 'normal') + '</span></button>' +
              '<button class="grade-btn easy" data-act="terms-grade" data-v="easy"><b>완벽</b><span>' + termIntervalText(box, 'easy') + '</span></button>' +
            '</div>') +
      '</div>';
    } else {
      var future = all.filter(function (x) { return !isTermDue(x.id, now) && srs[x.id]; }).map(function (x) { return srs[x.id].due; }).sort(function (a, b) { return a - b; })[0];
      html += '<div class="card term-done"><div class="done-ic" aria-hidden="true">🎉</div>' +
        '<h3>' + (filter === 'custom' && !customN ? '아직 내 카드가 없어요' : '오늘 복습을 모두 끝냈어요!') + '</h3>' +
        '<p class="small muted" style="margin-top:4px">' + (future ? '다음 복습 예정: ' + termDueText(future) : '아래에서 내 카드를 추가해 보세요.') + '</p>' +
        (scope.length ? '<p class="small muted">' + scope.length + '장 중 오늘 복습할 카드를 모두 봤어요.</p>' : '') +
      '</div>';
    }

    html += '<details class="footnote term-list-wrap"><summary>전체 카드 목록 · ' + scope.length + '장</summary><div class="body term-list">' +
      scope.map(function (x) {
        var sx = srs[x.id];
        var dueTxt = (sx && !isTermDue(x.id, now)) ? termDueText(sx.due) : '오늘 복습';
        return '<div class="term-row"><div class="tr-main"><b>' + esc(x.t) + '</b><span>' + esc(x.m) + '</span></div>' +
          '<span class="tag ' + (sx && sx.box >= 3 ? 'ok' : sx ? 'key' : '') + '">' + dueTxt + '</span>' +
          (x.custom ? '<button class="icon-btn term-del" data-act="terms-del" data-id="' + esc(x.id) + '" aria-label="' + esc(x.t) + ' 카드 삭제">×</button>' : '') +
        '</div>';
      }).join('') + '</div></details>';

    html += '<div class="card" style="margin-top:12px">' +
      '<div class="hd"><h3>내 카드 추가</h3><span class="small muted">내 카드 ' + customN + '장</span></div>' +
      '<p class="small muted" style="margin-top:4px">한 줄에 하나씩 <b>용어 - 뜻</b> 형식으로 적어 주세요. 여러 개를 한 번에 붙여넣을 수 있어요.</p>' +
      '<textarea id="terms-add" class="terms-add" rows="3" placeholder="예: 무기폐 - 폐포에 공기가 없어 쪼그라든 상태">' + esc(ui.termsDraft) + '</textarea>' +
      '<div class="quiz-actions" style="margin-top:8px"><button class="btn primary sm" data-act="terms-add">카드 추가</button></div>' +
      '<p class="small muted" id="terms-add-state" style="margin-top:6px" role="status">' + esc(ui.termsAddMsg || '추가한 카드는 이 기기에 저장돼요.') + '</p>' +
    '</div>';

    html += '<details class="footnote" style="margin-top:12px"><summary>망각곡선 간격 반복이란?</summary><div class="body">' +
      '<p>외운 것은 시간이 지나면 망각곡선처럼 점점 잊혀요. 잊을 때쯤 다시 떠올리면 더 천천히 잊게 됩니다.</p>' +
      '<p>이 단어장은 카드를 <b>헷갈림(10분 뒤) · 보통(1→3→7→14→30→60→120일) · 완벽(한 단계 건너뛰기)</b>으로 평가하면 다음 복습일을 자동으로 계산해 이 기기의 저장소(localStorage)에 저장합니다.</p>' +
    '</div></details>';

    return html;
  }

  /* ───────── ⑥ 내 실습 기록 · 랭킹 대시보드 ───────── */
  var GRADE_META = {
    master: { label: '👑 마스터', cls: 'g-master' },
    skilled: { label: '🥇 숙련', cls: 'g-skilled' },
    familiar: { label: '🥈 능숙', cls: 'g-familiar' },
    beginner: { label: '🌱 입문', cls: 'g-beginner' }
  };
  function fmtTimeSec(sec) { if (sec == null) return '–'; sec = Math.round(sec); return pad2(Math.floor(sec / 60)) + ':' + pad2(sec % 60); }
  function skillRecord(sk) {
    var sc = store.get('score.' + sk.id, null) || null;
    var qz = store.get('quiz.' + sk.id, null) || null;
    var sm = store.get('sim.' + sk.id, null) || null;
    var lb = store.get('lab.' + sk.id, null) || null;
    var chk = readChecks(sk.id);
    var timerBest = sc ? (typeof sc.best === 'number' ? sc.best : (typeof sc.pct === 'number' ? sc.pct : null)) : null;
    var simBest = sm && typeof sm.best === 'number' ? sm.best : null;
    var quizBest = qz && typeof qz.best === 'number' ? qz.best : null;
    var labBest = lb && typeof lb.best === 'number' ? lb.best : null;
    var vals = [timerBest, simBest, labBest].filter(function (v) { return typeof v === 'number'; });
    var best = vals.length ? Math.max.apply(null, vals) : null;
    var passCount = sc ? (typeof sc.passCount === 'number' ? sc.passCount : (sc.pass ? 1 : 0)) : 0;
    if (lb && typeof lb.passCount === 'number') passCount += lb.passCount;
    var times = [];
    if (sc && typeof sc.bestTimeSec === 'number') times.push(sc.bestTimeSec);
    else if (sc && typeof sc.elapsed === 'number' && sc.pass) times.push(sc.elapsed);
    if (lb && typeof lb.bestTimeSec === 'number') times.push(lb.bestTimeSec);
    var bestTimeSec = times.length ? Math.min.apply(null, times) : null;
    var any = chk.length > 0 || !!sc || !!qz || !!sm || !!lb;
    var grade = null;
    if (any) {
      if (best != null && best >= 95 && passCount > 0) grade = 'master';
      else if (best != null && best >= 80) grade = 'skilled';
      else if (best != null && best >= 60) grade = 'familiar';
      else grade = 'beginner';
    }
    return { sk: sk, sc: sc, qz: qz, sm: sm, lb: lb, timerBest: timerBest, simBest: simBest, quizBest: quizBest, labBest: labBest, best: best, passCount: passCount, bestTimeSec: bestTimeSec, any: any, grade: grade, done: chk.length };
  }
  function recordData() {
    var rows = ALL.map(skillRecord);
    var studied = rows.filter(function (r) { return r.any; }).length;
    var passedSkills = rows.filter(function (r) { return r.passCount > 0 || (r.best != null && r.best >= 80); }).length;
    var masterCount = rows.filter(function (r) { return r.grade === 'master' || r.grade === 'skilled'; }).length;
    var bestVals = rows.filter(function (r) { return r.best != null; }).map(function (r) { return r.best; });
    var avgBest = bestVals.length ? Math.round(bestVals.reduce(function (a, b) { return a + b; }, 0) / bestVals.length) : null;
    var passTotal = rows.reduce(function (n, r) { return n + r.passCount; }, 0);
    var perfect = rows.some(function (r) { return r.timerBest === 100 || r.simBest === 100 || r.labBest === 100; });
    var supervisor = rows.some(function (r) { return r.sc && r.sc.mode === 'supervisor'; });
    var labDone = rows.filter(function (r) { return !!r.lb; }).length;
    var streak = streakDays();
    var srs = readSRS();
    var termKeys = Object.keys(srs);
    var termsLearned = termKeys.filter(function (k) { return srs[k] && srs[k].reps > 0; }).length;
    var termsMastered = termKeys.filter(function (k) { return srs[k] && srs[k].box >= 3; }).length;
    var overall = null;
    if (studied) {
      if (avgBest != null && avgBest >= 90 && passedSkills >= 15) overall = 'master';
      else if (avgBest != null && avgBest >= 80 && passedSkills >= 10) overall = 'skilled';
      else if (avgBest != null && avgBest >= 60) overall = 'familiar';
      else overall = 'beginner';
    }
    var badges = [
      { id: 'first', icon: '🌱', name: '첫 발걸음', desc: '첫 학습 활동을 시작했어요', ok: studied >= 1 },
      { id: 'pass1', icon: '✅', name: '첫 합격', desc: '실기·트레이 80점 이상 1회', ok: passTotal >= 1 || passedSkills >= 1 },
      { id: 'pass5', icon: '🏅', name: '5종 합격', desc: '5개 술기 80점 이상', ok: passedSkills >= 5 },
      { id: 'pass10', icon: '🏆', name: '10종 합격', desc: '10개 술기 80점 이상', ok: passedSkills >= 10 },
      { id: 'perfect', icon: '💯', name: '만점 합격', desc: '100점 합격 1회', ok: perfect },
      { id: 'streak3', icon: '🔥', name: '3일 연속 학습', desc: '3일 연속으로 학습했어요', ok: streak >= 3 },
      { id: 'terms20', icon: '📚', name: '용어 20개', desc: '의학용어 카드 20장 학습', ok: termsLearned >= 20 },
      { id: 'termsMaster', icon: '🧠', name: '용어 마스터 10', desc: '박스 3 이상 카드 10장', ok: termsMastered >= 10 },
      { id: 'tray1', icon: '🧤', name: '실습 트레이 완주', desc: '트레이 시뮬레이터 완료', ok: labDone >= 1 },
      { id: 'super1', icon: '🤝', name: '감독관 채점', desc: '2인 1조 감독관 채점·코멘트 기록', ok: supervisor }
    ];
    return { rows: rows, studied: studied, passedSkills: passedSkills, masterCount: masterCount, avgBest: avgBest, passTotal: passTotal, perfect: perfect, supervisor: supervisor, labDone: labDone, streak: streak, dayCount: studyDayCount(), termsLearned: termsLearned, termsMastered: termsMastered, overall: overall, badges: badges };
  }
  function recordHTML() {
    var d = recordData();
    var om = d.overall ? GRADE_META[d.overall] : null;
    var badgeOk = d.badges.filter(function (b) { return b.ok; }).length;
    var html = '<header class="skill-top"><div class="row"><a class="icon-btn" href="#/" aria-label="홈으로">←</a><div class="grow"><div class="no">내 학습</div><h2>내 실습 기록 · 랭킹</h2></div></div>' +
      '<p class="small muted" style="margin-top:8px">20종 술기의 최고 점수·최단 시간·합격 횟수와 연속 학습일, 배지를 한눈에 봐요. 이 기기에 저장된 기록으로 계산합니다.</p></header>' +
      '<div class="card rec-hero" style="margin-top:14px">' +
        '<div class="rec-grade-ic" aria-hidden="true">' + (d.overall === 'master' ? '👑' : d.overall === 'skilled' ? '🥇' : d.overall === 'familiar' ? '🥈' : d.overall === 'beginner' ? '🌱' : '🩺') + '</div>' +
        '<div class="rec-hero-txt"><div class="k">종합 숙련도</div><div class="rec-grade-label" id="record-grade">' + (om ? om.label : '아직 기록 없음') + '</div>' +
        '<div class="small muted">' + (d.overall === 'master' ? '대부분의 술기를 90점 이상으로 숙달했어요!' : d.overall === 'skilled' ? '10종 이상을 합격 수준으로 익혔어요.' : d.overall === 'familiar' ? '기본기를 익히는 중이에요. 계속 쌓아 보세요.' : d.overall === 'beginner' ? '첫 발걸음을 뗐어요. 체크리스트부터 차근차근!' : '학습을 시작하면 기록이 쌓여요.') + '</div></div>' +
      '</div>' +
      '<section class="stats" style="margin-top:10px" aria-label="학습 요약">' +
        '<div class="stat"><div class="k">합격 술기</div><div class="v">' + d.passedSkills + '<small>/20</small></div><div class="d">학습한 술기 ' + d.studied + '종</div></div>' +
        '<div class="stat"><div class="k">평균 최고 점수</div><div class="v">' + (d.avgBest != null ? d.avgBest + '<small>점</small>' : '–') + '</div><div class="d">총 합격 ' + d.passTotal + '회</div></div>' +
        '<div class="stat"><div class="k">연속 학습</div><div class="v">' + d.streak + '<small>일</small></div><div class="d">학습한 날 ' + d.dayCount + '일</div></div>' +
      '</section>' +
      '<div class="card" style="margin-top:12px">' +
        '<div class="hd"><h3>배지</h3><span class="small muted">' + badgeOk + ' / ' + d.badges.length + ' 획득</span></div>' +
        '<div class="badge-grid">' + d.badges.map(function (b) {
          return '<div class="badge-item' + (b.ok ? ' on' : '') + '" aria-label="' + esc(b.name) + (b.ok ? ' 획득' : ' 미획득') + '"><span class="bi" aria-hidden="true">' + b.icon + '</span><span class="bn">' + esc(b.name) + '</span><span class="bd">' + esc(b.desc) + '</span></div>';
        }).join('') + '</div>' +
      '</div>' +
      '<div class="card" style="margin-top:12px">' +
        '<div class="hd"><h3>술기별 기록</h3><span class="small muted">20종 · 최고 점수순이 아닌 번호순</span></div>' +
        '<div class="rec-list">' + d.rows.map(function (r) {
          var gm = r.grade ? GRADE_META[r.grade] : null;
          var parts = [];
          if (r.timerBest != null) parts.push('실기 ' + r.timerBest);
          if (r.simBest != null) parts.push('시뮬 ' + r.simBest);
          if (r.labBest != null) parts.push('트레이 ' + r.labBest);
          if (r.quizBest != null) parts.push('순서퀴즈 ' + r.quizBest);
          return '<a class="rec-row" href="#/s/' + r.sk.id + '/tasks">' +
            '<span class="rec-num">' + pad2(r.sk.id) + '</span>' +
            '<span class="rec-main"><span class="rec-name">' + esc(r.sk.name) + '</span>' +
              '<span class="rec-meta">' + (parts.length ? parts.join(' · ') : '기록 없음') + ' · 최단 ' + fmtTimeSec(r.bestTimeSec) + ' · 합격 ' + r.passCount + '회</span>' +
              '<span class="bar rec-bar"><i style="width:' + (r.best != null ? r.best : 0) + '%"></i></span>' +
            '</span>' +
            '<span class="grade-badge ' + (gm ? gm.cls : 'g-none') + '">' + (gm ? gm.label : '미학습') + '</span>' +
          '</a>';
        }).join('') + '</div>' +
      '</div>' +
      '<div class="quick-grid" style="margin-top:12px">' +
        '<a class="quick-card" href="#/terms"><span class="qic" aria-hidden="true">🧠</span><span class="qt"><b>의학용어 단어장</b><span class="qs">오늘 복습 ' + termDueCount() + '장 · 외운 카드 ' + d.termsLearned + '장</span></span><span class="qgo" aria-hidden="true">→</span></a>' +
        '<a class="quick-card" href="#/"><span class="qic" aria-hidden="true">📚</span><span class="qt"><b>술기 연습장으로</b><span class="qs">20종 체크리스트·타이머·시뮬레이션</span></span><span class="qgo" aria-hidden="true">→</span></a>' +
      '</div>';
    return html;
  }
  function quickGridHTML() {
    var all = allTerms(); var srs = readSRS();
    var learned = all.filter(function (c) { return srs[c.id] && srs[c.id].reps > 0; }).length;
    var d = recordData();
    var om = d.overall ? GRADE_META[d.overall] : null;
    return '<div class="quick-grid">' +
      '<a class="quick-card" href="#/terms" aria-label="의학용어 단어장 열기"><span class="qic" aria-hidden="true">🧠</span><span class="qt"><b>의학용어 단어장</b><span class="qs">오늘 복습 ' + termDueCount() + '장 · 외운 카드 ' + learned + '장</span></span><span class="qgo" aria-hidden="true">→</span></a>' +
      '<a class="quick-card" href="#/record" aria-label="내 실습 기록과 랭킹 열기"><span class="qic" aria-hidden="true">📊</span><span class="qt"><b>내 실습 기록 · 랭킹</b><span class="qs">' + (om ? om.label + ' · ' : '') + '합격 ' + d.passedSkills + '/20 · 연속 ' + d.streak + '일</span></span><span class="qgo" aria-hidden="true">→</span></a>' +
    '</div>';
  }

  /* ───────── ④ 실습 트레이 시뮬레이터 (ns.lab.<id>) ───────── */
  function seededShuffle(arr, rnd) { var r = arr.slice(); for (var i = r.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = r[i]; r[i] = r[j]; r[j] = t; } return r; }
  function resetLab(id) {
    var data = LAB[id];
    if (!data) { lab = null; return; }
    var seed = id * 9301 + 49297;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    var correct = data.supplies.map(function (n) { return { name: n, ok: true }; });
    var pool = LAB_POOL.filter(function (n) {
      return data.supplies.indexOf(n) === -1 && !data.supplies.some(function (s) { return s.indexOf(n) !== -1 || n.indexOf(s) !== -1; });
    });
    var distract = seededShuffle(pool, rnd).slice(0, 6).map(function (n) { return { name: n, ok: false }; });
    var items = seededShuffle(correct.concat(distract), rnd);
    lab = null;
    lab = { id: id, items: items, tray: {}, wrong: {}, phase: 'prep', stepIdx: 0, graded: false, pick: null, numVal: '', order: [], orderPool: [], errors: [], score: 100, startAt: Date.now(), done: false, result: null, msg: '' };
  }
  function labEnterStep() {
    if (!lab) return;
    lab.graded = false; lab.pick = null; lab.numVal = ''; lab.order = []; lab.orderPool = [];
    var data = LAB[lab.id];
    var step = data && data.steps[lab.stepIdx];
    if (step && step.type === 'order') {
      lab.orderPool = step.items.map(function (_, i) { return i; });
      for (var i = lab.orderPool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = lab.orderPool[i]; lab.orderPool[i] = lab.orderPool[j]; lab.orderPool[j] = t; }
    }
  }
  function labTrayCount() { return lab ? Object.keys(lab.tray).filter(function (k) { return lab.tray[k]; }).length : 0; }
  function labAddError(kind, text, pts) { lab.errors.push({ kind: kind, text: text, pts: pts }); lab.score = Math.max(0, lab.score - pts); }
  function ringHTML(pct, pass) {
    var r = 40, c = 2 * Math.PI * r;
    var off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
    return '<div class="score-ring' + (pass ? '' : ' fail') + '">' +
      '<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="track" cx="50" cy="50" r="40" fill="none" stroke-width="9"></circle>' +
      '<circle class="val" cx="50" cy="50" r="40" fill="none" stroke-width="9" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"></circle></svg>' +
      '<div class="inner"><b>' + pct + '</b><span>점</span></div></div>';
  }
  function finishLab() {
    if (!lab) return;
    var elapsed = Math.max(1, Math.round((Date.now() - lab.startAt) / 1000));
    var pct = Math.max(0, Math.min(100, lab.score));
    var pass = pct >= 80;
    var prev = store.get('lab.' + lab.id, null) || {};
    var best = Math.max(typeof prev.best === 'number' ? prev.best : 0, pct);
    var bestTimeSec = prev.bestTimeSec != null ? prev.bestTimeSec : null;
    if (bestTimeSec == null || elapsed < bestTimeSec) bestTimeSec = elapsed;
    var rec = {
      best: best, last: pct, at: Date.now(), bestTimeSec: bestTimeSec,
      runs: (typeof prev.runs === 'number' ? prev.runs : 0) + 1,
      passCount: (typeof prev.passCount === 'number' ? prev.passCount : 0) + (pass ? 1 : 0)
    };
    store.set('lab.' + lab.id, rec);
    lab.done = true; lab.phase = 'done';
    lab.result = { pct: pct, pass: pass, elapsed: elapsed, best: best, errors: lab.errors.slice() };
    markActivity();
  }
  function labResultHTML(sk) {
    var rp = lab.result;
    var errors = rp.errors || [];
    return '<div class="card report lab-result" id="lab-result">' +
      '<div class="report-hero">' + ringHTML(rp.pct, rp.pass) +
        '<div class="txt"><div class="verdict ' + (rp.pass ? 'pass' : 'fail') + '">' + (rp.pass ? '실습 합격 (PASS)' : '재도전 (80점 미만)') + '</div>' +
        '<div class="detail">' + rp.pct + ' / 100점 · ' + fmtTimeSec(rp.elapsed) + ' 소요 · 최고 ' + rp.best + '점</div></div>' +
      '</div>' +
      '<div class="kv">' +
        '<div class="cell"><div class="k">점수</div><div class="v">' + rp.pct + ' / 100점</div></div>' +
        '<div class="cell"><div class="k">실수</div><div class="v">' + errors.length + '건</div></div>' +
        '<div class="cell"><div class="k">소요 시간</div><div class="v">' + fmtTimeSec(rp.elapsed) + '</div></div>' +
        '<div class="cell"><div class="k">최고 기록</div><div class="v">' + rp.best + '점</div></div>' +
      '</div>' +
      '<h3 class="section-title" style="margin-top:16px">실수 기록 (' + errors.length + '개)</h3>' +
      (errors.length ? '<div class="ded-list">' + errors.map(function (e) { return '<div class="ded-item"><div class="top"><span class="tag warn">실수</span><span class="pt">−' + e.pts + '점</span></div><div class="why">' + esc(e.text) + '</div></div>'; }).join('') + '</div>'
        : '<p class="small muted" style="margin-top:8px">실수 없이 완벽하게 해냈어요!</p>') +
      '<div class="quiz-actions" style="margin-top:14px">' +
        '<button class="btn primary" data-act="lab-retry">다시 실습</button>' +
        '<button class="btn" data-act="simtab" data-tab="scenario">상황 시나리오 보기</button>' +
        '<a class="btn" href="#/s/' + sk.id + '/tasks">체크리스트로 복습</a>' +
      '</div>' +
    '</div>';
  }
  function labStepBodyHTML(step) {
    var answered = lab.graded;
    if (step.type === 'choice') {
      var opts = step.opts.map(function (o, oi) {
        var cls = 'simopt lab-opt';
        if (answered) { if (o.ok) cls += ' correct'; else if (oi === lab.pick) cls += ' wrong'; else cls += ' dim'; }
        return '<button class="' + cls + '" data-act="lab-opt" data-i="' + oi + '"' + (answered ? ' disabled' : '') + '>' +
          '<span class="ltr">' + ['A', 'B', 'C', 'D', 'E'][oi] + '</span><span>' + esc(o.t) + '</span></button>';
      }).join('');
      var fb = '';
      if (answered) {
        var chosen = step.opts[lab.pick];
        var okOpt = step.opts.filter(function (o) { return o.ok; })[0];
        fb = chosen.ok
          ? '<div class="lab-fb ok"><b>정답!</b> ' + esc(chosen.fb) + '</div>'
          : '<div class="lab-fb bad"><b>오답 −2점</b> ' + esc(chosen.fb) + '<div class="ans"><b>정답: ' + esc(okOpt.t) + '</b><br>' + esc(okOpt.fb) + '</div></div>';
      }
      return '<div class="simopts lab-opts">' + opts + '</div>' + fb;
    }
    if (step.type === 'num') {
      var correctNum = answered && Math.abs(lab.pick - step.answer) <= (step.tol || 0) + 1e-9;
      var body = '<div class="lab-num-row"><input id="lab-num" type="number" inputmode="decimal" step="any" placeholder="숫자 입력" value="' + esc(lab.numVal) + '"' + (answered ? ' disabled' : '') + ' aria-label="답 입력"><span class="lab-unit">' + esc(step.unit || '') + '</span></div>' +
        (!answered ? '<button class="btn primary block" data-act="lab-num-submit">확인</button>' : '');
      var fbn = '';
      if (answered) {
        fbn = correctNum
          ? '<div class="lab-fb ok"><b>정답!</b> ' + esc(step.fb) + '</div>'
          : '<div class="lab-fb bad"><b>오답 −2점</b> 정답은 <b>' + esc(String(step.answer)) + ' ' + esc(step.unit || '') + '</b>입니다. ' + esc(step.fb) + '</div>';
      }
      return body + fbn;
    }
    if (step.type === 'order') {
      var ans = '<div class="lab-ord-ans">' + (lab.order.length ? lab.order.map(function (idx, pos) {
        var good = lab.graded ? idx === pos : null;
        return '<div class="lab-ord-item' + (lab.graded ? (good ? ' ok' : ' bad') : '') + '"><span class="n">' + (pos + 1) + '</span><span class="t">' + esc(step.items[idx]) + '</span>' + (lab.graded ? '<span class="mk">' + (good ? '✓' : '✗') + '</span>' : '') + '</div>';
      }).join('') : '<div class="placeholder">아래 보기에서 순서대로 눌러 보세요.</div>') + '</div>';
      var poolHtml = '';
      if (!answered) {
        var left = lab.orderPool.filter(function (idx) { return lab.order.indexOf(idx) === -1; });
        poolHtml = '<div class="quiz-pool lab-ord-pool">' + left.map(function (idx) {
          return '<button class="pool-item" data-act="lab-ord-pick" data-i="' + idx + '"><span class="txt">' + esc(step.items[idx]) + '</span><span class="plus">+</span></button>';
        }).join('') + '</div>' +
        '<div class="quiz-actions">' +
          (lab.order.length ? '<button class="btn sm" data-act="lab-ord-undo">마지막 빼기</button>' : '') +
          '<button class="btn primary sm" data-act="lab-ord-submit"' + (lab.order.length === step.items.length ? '' : ' disabled') + '>순서 확인</button>' +
        '</div>';
      }
      var fbo = '';
      if (answered) {
        var badN = lab.order.filter(function (idx, pos) { return idx !== pos; }).length;
        fbo = '<div class="lab-fb ' + (badN ? 'bad' : 'ok') + '"><b>' + (badN ? '순서 오류 ' + badN + '곳 (−' + badN + '점)' : '정답!') + '</b> ' + esc(step.fb) +
          '<div class="ans"><b>정답 순서</b><br>' + step.items.map(function (tx, i) { return (i + 1) + '. ' + esc(tx); }).join('<br>') + '</div></div>';
      }
      return ans + poolHtml + fbo;
    }
    return '';
  }
  function labHTML(sk) {
    if (!lab || lab.id !== sk.id) resetLab(sk.id);
    if (!lab) return '<div class="empty">이 술기의 실습 트레이 데이터가 아직 없어요.</div>';
    if (lab.done && lab.result) return labResultHTML(sk);
    var data = LAB[sk.id];
    var total = data.steps.length;
    var step = data.steps[lab.stepIdx];
    var stepLabel = lab.phase === 'prep' ? '1 / ' + (total + 1) + ' · 물품 준비' : (lab.stepIdx + 2) + ' / ' + (total + 1) + ' · ' + (step.tag || '실습 단계');
    var top = '<div class="card lab-top">' +
      '<div class="hd"><h3>실습 트레이</h3><span class="tag key">' + esc(stepLabel) + '</span></div>' +
      '<div class="rx"><span class="tag core">처방</span> ' + esc(data.rx) + '</div>' +
      '<div class="lab-score-row"><div class="bar grow"><i style="width:' + lab.score + '%"></i></div><b class="lab-score' + (lab.score < 80 ? ' low' : '') + '">' + lab.score + '점</b></div>' +
    '</div>' +
    (lab.msg ? '<div class="lab-toast" role="status">' + esc(lab.msg) + '</div>' : '');

    if (lab.phase === 'prep') {
      var picked = Object.keys(lab.tray).filter(function (k) { return lab.tray[k]; }).map(Number).sort(function (a, b) { return a - b; });
      var trayHtml = '<div class="lab-tray-items">' + (picked.length
        ? picked.map(function (i) { return '<span class="lab-tray-chip">' + esc(lab.items[i].name) + '</span>'; }).join('')
        : '<span class="small muted">아직 담은 물품이 없어요. 보관함에서 필요한 물품만 눌러 담으세요.</span>') + '</div>';
      var grid = '<div class="lab-grid">' + lab.items.map(function (it, i) {
        var inTray = !!lab.tray[i]; var bad = !!lab.wrong[i];
        return '<button class="lab-item' + (inTray ? ' picked' : '') + (bad ? ' wrong' : '') + '" data-act="lab-item" data-i="' + i + '" aria-pressed="' + (inTray ? 'true' : 'false') + '"' + (bad ? ' disabled' : '') + '>' +
          '<span class="lic" aria-hidden="true">' + (inTray ? '✓' : bad ? '✗' : '＋') + '</span><span class="lnm">' + esc(it.name) + '</span></button>';
      }).join('') + '</div>';
      return top +
        '<div class="card lab-tray">' +
          '<div class="hd"><h3>트레이 <span class="lab-tray-count">' + picked.length + '개</span></h3><span class="small muted">필요한 물품만 골라 담으세요</span></div>' +
          trayHtml +
        '</div>' +
        '<div class="card">' +
          '<div class="hd"><h3>물품 보관함</h3><span class="small muted">필요 ' + data.supplies.length + '개 · 아닌 물품은 −2점</span></div>' +
          grid +
        '</div>' +
        '<div class="sticky-finish"><button class="btn primary block" data-act="lab-prep-done"' + (picked.length ? '' : ' disabled') + '>물품 준비 완료 · 실습 단계로 →</button></div>';
    }

    return top +
      '<div class="card lab-step">' +
        '<div class="hd"><span class="tag key">' + esc(step.tag || '실습 단계') + '</span><span class="small muted">단계 ' + (lab.stepIdx + 1) + ' / ' + total + '</span></div>' +
        '<div class="lab-q">' + esc(step.q) + '</div>' +
        labStepBodyHTML(step) +
      '</div>' +
      (lab.graded ? '<div class="sticky-finish"><button class="btn primary block" data-act="lab-next">' + (lab.stepIdx === total - 1 ? '결과 보기' : '다음 단계 →') + '</button></div>' : '');
  }

  /* ───────── 이벤트 ───────── */
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t) return;
    var act = t.getAttribute('data-act');
    var r = route();

    if (act === 'open') { location.hash = '#/s/' + t.getAttribute('data-id') + '/tasks'; return; }
    if (act === 'open-weak') { location.hash = '#/weak'; return; }
    if (act === 'fav') {
      var fid = +t.getAttribute('data-id');
      if (store.get('fav.' + fid, false) === true) store.del('fav.' + fid); else store.set('fav.' + fid, true);
      rerender();
      return;
    }
    if (act === 'filter') { ui.filter = t.getAttribute('data-f'); render(); return; }
    if (act === 'clearq') {
      ui.q = '';
      var inp = document.getElementById('skill-search'); if (inp) inp.value = '';
      var lr = document.getElementById('list-region'); if (lr) lr.innerHTML = listHTML();
      if (inp) inp.focus();
      return;
    }
    if (act === 'tasktab') {
      ui.taskTab = t.getAttribute('data-tab');
      try { sessionStorage.setItem('ns.taskTab', ui.taskTab); } catch (err) {}
      rerender();
      return;
    }
    if (act === 'check') {
      var i = +t.getAttribute('data-i');
      var chk = readChecks(r.id);
      var p = chk.indexOf(i);
      if (p === -1) chk.push(i); else chk.splice(p, 1);
      chk.sort(function (a, b) { return a - b; });
      store.set('check.' + r.id, chk);
      if (p === -1) markActivity();
      rerender();
      return;
    }
    if (act === 'check-reset') { store.del('check.' + r.id); rerender(); return; }

    /* 단계별 메모 (ns.memo.<id>) */
    if (act === 'memo-edit' && r.view === 'skill') {
      var mei = +t.getAttribute('data-i');
      ui.memoEdit = (ui.memoEdit === mei) ? null : mei;
      rerender();
      var miEl = document.getElementById('memo-input');
      if (miEl) { miEl.focus(); try { miEl.setSelectionRange(miEl.value.length, miEl.value.length); } catch (err) {} }
      return;
    }
    if (act === 'memo-cancel') { ui.memoEdit = null; rerender(); return; }
    if (act === 'memo-save' && r.view === 'skill' && BY_ID[r.id]) {
      var msi = +t.getAttribute('data-i');
      var mta = document.getElementById('memo-input');
      var mval = mta ? mta.value : '';
      var mm = readMemos(r.id);
      if (String(mval).trim()) mm[msi] = String(mval).trim(); else delete mm[msi];
      saveMemos(r.id, mm);
      ui.memoEdit = null;
      rerender();
      return;
    }
    if (act === 'memo-del' && r.view === 'skill' && BY_ID[r.id]) {
      var mdi = +t.getAttribute('data-i');
      var mmd = readMemos(r.id);
      delete mmd[mdi];
      saveMemos(r.id, mmd);
      ui.memoEdit = null;
      rerender();
      return;
    }
    if (act === 'memo-jump' && r.view === 'skill' && BY_ID[r.id]) {
      var mji = +t.getAttribute('data-i');
      ui.taskTab = 'list';
      try { sessionStorage.setItem('ns.taskTab', 'list'); } catch (err) {}
      ui.memoEdit = mji;
      if (location.hash === '#/s/' + r.id + '/tasks') rerender(); else location.hash = '#/s/' + r.id + '/tasks';
      return;
    }

    /* 감독관 채점 모드 */
    if (act === 'sup-toggle') {
      var sv = t.getAttribute('data-v') === 'sup';
      ui.superMode = sv;
      try { sessionStorage.setItem('ns.superMode', sv ? '1' : '0'); } catch (err) {}
      if (timer && timer.noteOpen != null) timer.noteOpen = null;
      rerender();
      return;
    }
    if (act === 'sup-aseptic' && timer && !timer.finished) { timer.aseptic = !timer.aseptic; rerender(); return; }
    if (act === 'sup-note' && timer && !timer.finished) {
      var sni = +t.getAttribute('data-i');
      timer.noteOpen = (timer.noteOpen === sni) ? null : sni;
      rerender();
      var snEl = document.getElementById('sup-note-input');
      if (snEl) { snEl.focus(); try { snEl.setSelectionRange(snEl.value.length, snEl.value.length); } catch (err) {} }
      return;
    }

    /* 환자 멘트 · TTS */
    if (act === 'tts-next') { ttsNext(); return; }
    if (act === 'tts-auto') { ttsAutoStart(); return; }
    if (act === 'tts-stop') { stopTTS(false); return; }
    if (act === 'tts-play') { ttsPlayIndex(+t.getAttribute('data-i')); return; }
    if (act === 'tts-gap') {
      tts.gap = +t.getAttribute('data-v') || 5;
      store.set('ttsGap', tts.gap);
      rerender();
      return;
    }

    /* 순서 퀴즈 */
    if (act === 'quiz-pick' && quiz && !quiz.graded) {
      var qi = +t.getAttribute('data-i');
      var at = quiz.pool.indexOf(qi);
      if (at !== -1) { quiz.pool.splice(at, 1); quiz.answer.push(qi); }
      rerender();
      return;
    }
    if (act === 'quiz-up' && quiz && !quiz.graded) {
      var pu = +t.getAttribute('data-pos');
      if (pu > 0) { var tmp = quiz.answer[pu - 1]; quiz.answer[pu - 1] = quiz.answer[pu]; quiz.answer[pu] = tmp; }
      rerender();
      return;
    }
    if (act === 'quiz-down' && quiz && !quiz.graded) {
      var pd = +t.getAttribute('data-pos');
      if (pd < quiz.answer.length - 1) { var tmp2 = quiz.answer[pd + 1]; quiz.answer[pd + 1] = quiz.answer[pd]; quiz.answer[pd] = tmp2; }
      rerender();
      return;
    }
    if (act === 'quiz-remove' && quiz && !quiz.graded) {
      var pr = +t.getAttribute('data-pos');
      var cut = quiz.answer.splice(pr, 1);
      if (cut.length) quiz.pool.push(cut[0]);
      rerender();
      return;
    }
    if (act === 'quiz-grade') { gradeQuiz(); rerender(); return; }
    if (act === 'quiz-retry' && quiz) { loadQuizRound(); rerender(); return; }
    if (act === 'quiz-next' && quiz) {
      if (quiz.bi < quiz.blocks.length - 1) quiz.bi++;
      loadQuizRound(); rerender();
      return;
    }
    if (act === 'quiz-restart' && quiz) {
      var skq = BY_ID[quiz.id];
      quiz.blocks = shuffle(makeBlocks(skq.steps.length));
      quiz.bi = 0; loadQuizRound(); rerender();
      return;
    }

    /* 타이머 */
    if (act === 'timer-start') { startTimer(); rerender(); return; }
    if (act === 'timer-pause') { pauseTimer(); rerender(); return; }
    if (act === 'timer-reset') { initTimer(r.id); rerender(); return; }
    if (act === 'timer-again') { initTimer(r.id); rerender(); return; }
    if (act === 'timer-finish') { finishTimer(); rerender(); return; }
    if (act === 'timer-sound' && timer) { timer.sound = !timer.sound; store.set('sound', timer.sound); rerender(); return; }
    if (act === 'mark' && timer && !timer.finished) {
      var mi = +t.getAttribute('data-i'), mv = t.getAttribute('data-v');
      if (timer.marks[mi] === mv) delete timer.marks[mi]; else timer.marks[mi] = mv;
      rerender();
      return;
    }

    /* 시뮬레이션 */
    if (act === 'sim-opt' && sim && !sim.done) {
      if (sim.picks[sim.idx] === undefined || sim.picks[sim.idx] === null) {
        sim.picks[sim.idx] = +t.getAttribute('data-i');
        rerender();
      }
      return;
    }
    if (act === 'sim-next' && sim && !sim.done) {
      var stg = BY_ID[sim.id].scenario.stages;
      if (sim.idx < stg.length - 1) sim.idx++; else sim.done = true;
      rerender();
      window.scrollTo(0, 0);
      return;
    }
    if (act === 'sim-retry') { resetSim(r.id); rerender(); window.scrollTo(0, 0); return; }

    /* 플립 카드 */
    if (act === 'card-flip' && cards) { cards.flipped = !cards.flipped; rerender(); return; }
    if (act === 'card-prev' && cards) { if (cards.idx > 0) cards.idx--; cards.flipped = false; rerender(); return; }
    if (act === 'card-next' && cards) { var vv = visibleCardIdx(BY_ID[cards.id]); if (cards.idx < vv.length - 1) cards.idx++; cards.flipped = false; rerender(); return; }
    if (act === 'card-filter' && cards) { cards.filter = t.getAttribute('data-f'); cards.idx = 0; cards.flipped = false; rerender(); return; }
    if ((act === 'card-weak' || act === 'card-known') && cards && r.view === 'skill') {
      var skc = BY_ID[cards.id];
      var visc = visibleCardIdx(skc);
      if (!visc.length) return;
      var cidx = visc[Math.min(cards.idx, visc.length - 1)];
      var wk = readWeak(skc.id);
      var at2 = wk.indexOf(cidx);
      if (act === 'card-weak') { if (at2 === -1) wk.push(cidx); }
      else { if (at2 !== -1) wk.splice(at2, 1); }
      wk.sort(function (a, b) { return a - b; });
      if (wk.length) store.set('weak.' + skc.id, wk); else store.del('weak.' + skc.id);
      var vis2 = visibleCardIdx(skc);
      if (cards.filter === 'weak') {
        if (!vis2.length) cards.idx = 0;
        else cards.idx = Math.min(cards.idx, vis2.length - 1);
      } else if (cards.idx < vis2.length - 1) cards.idx++;
      else cards.idx = 0;
      cards.flipped = false;
      rerender();
      return;
    }
    if (act === 'weak-toggle') { t.classList.toggle('open'); return; }

    /* 시뮬레이션 방식 탭 (상황 시나리오 ↔ 실습 트레이) */
    if (act === 'simtab' && r.view === 'skill') {
      var stb = t.getAttribute('data-tab') === 'lab' ? 'lab' : 'scenario';
      ui.simTab = stb;
      try { sessionStorage.setItem('ns.simTab', stb); } catch (err) {}
      if (stb === 'lab') resetLab(r.id);
      rerender();
      window.scrollTo(0, 0);
      return;
    }

    /* 실습 트레이 */
    if (act === 'lab-item' && lab && lab.phase === 'prep') {
      var lii = +t.getAttribute('data-i');
      var lit = lab.items[lii];
      if (!lit || lab.wrong[lii]) return;
      if (lit.ok) {
        if (lab.tray[lii]) delete lab.tray[lii]; else lab.tray[lii] = true;
        lab.msg = '';
      } else {
        lab.wrong[lii] = true;
        labAddError('wrong-item', '필요 없는 물품: ' + lit.name, 2);
        lab.msg = '이 술기에 필요 없는 물품이에요 — ' + lit.name + ' (−2점)';
      }
      rerender();
      return;
    }
    if (act === 'lab-prep-done' && lab && lab.phase === 'prep') {
      if (!labTrayCount()) return;
      var lmiss = [];
      lab.items.forEach(function (it, idx) {
        if (it.ok && !lab.tray[idx]) { lmiss.push(it.name); labAddError('missing-item', '빠뜨린 물품: ' + it.name, 2); }
      });
      lab.phase = 'run'; lab.stepIdx = 0; labEnterStep();
      lab.msg = lmiss.length ? '빠뜨린 물품 ' + lmiss.length + '개: ' + lmiss.join(', ') : '물품 준비 완료! 이제 실습 단계로 갑니다.';
      rerender();
      window.scrollTo(0, 0);
      return;
    }
    if (act === 'lab-opt' && lab && lab.phase === 'run' && !lab.graded) {
      var lstep = LAB[lab.id].steps[lab.stepIdx];
      var loi = +t.getAttribute('data-i');
      var lopt = lstep.opts[loi];
      if (!lopt) return;
      lab.pick = loi; lab.graded = true;
      if (!lopt.ok) labAddError('choice', '선택 오류: ' + lopt.t, 2);
      rerender();
      return;
    }
    if (act === 'lab-num-submit' && lab && lab.phase === 'run' && !lab.graded) {
      var lstepn = LAB[lab.id].steps[lab.stepIdx];
      var linput = document.getElementById('lab-num');
      var lraw = linput ? String(linput.value).replace(',', '.').trim() : '';
      var lnum = parseFloat(lraw);
      if (!lraw || isNaN(lnum)) { lab.msg = '숫자를 입력해 주세요.'; rerender(); return; }
      lab.numVal = lraw; lab.pick = lnum; lab.graded = true;
      if (Math.abs(lnum - lstepn.answer) > (lstepn.tol || 0) + 1e-9) {
        labAddError('num', '수치 오답: 입력 ' + lraw + (lstepn.unit ? ' ' + lstepn.unit : '') + ' (정답 ' + lstepn.answer + (lstepn.unit ? ' ' + lstepn.unit : '') + ')', 2);
      }
      rerender();
      return;
    }
    if (act === 'lab-ord-pick' && lab && lab.phase === 'run' && !lab.graded) {
      var lpi = +t.getAttribute('data-i');
      if (lab.order.indexOf(lpi) === -1) lab.order.push(lpi);
      rerender();
      return;
    }
    if (act === 'lab-ord-undo' && lab && lab.phase === 'run' && !lab.graded) { lab.order.pop(); rerender(); return; }
    if (act === 'lab-ord-submit' && lab && lab.phase === 'run' && !lab.graded) {
      var lstepo = LAB[lab.id].steps[lab.stepIdx];
      if (lab.order.length !== lstepo.items.length) return;
      lab.graded = true;
      lab.order.forEach(function (idx, pos) {
        if (idx !== pos) labAddError('order', '순서 오류: "' + lstepo.items[idx] + '"가 ' + (pos + 1) + '번째에 있음 (정답 ' + (idx + 1) + '번째)', 1);
      });
      rerender();
      return;
    }
    if (act === 'lab-next' && lab && lab.phase === 'run' && lab.graded) {
      var ldata = LAB[lab.id];
      if (lab.stepIdx < ldata.steps.length - 1) { lab.stepIdx++; labEnterStep(); lab.msg = ''; }
      else finishLab();
      rerender();
      window.scrollTo(0, 0);
      return;
    }
    if (act === 'lab-retry' && lab) { resetLab(lab.id); rerender(); window.scrollTo(0, 0); return; }

    /* 의학용어 단어장 */
    if (act === 'terms-filter' && r.view === 'terms') {
      ui.termsFilter = t.getAttribute('data-f') || 'due';
      ui.termsReveal = false; ui.termsMsg = '';
      rerender();
      return;
    }
    if (act === 'terms-reveal' && r.view === 'terms') { ui.termsReveal = true; rerender(); return; }
    if (act === 'terms-grade' && r.view === 'terms') {
      var tgv = t.getAttribute('data-v');
      var tq = termQueueFor(ui.termsFilter);
      if (!tq.length) return;
      gradeTerm(tq[0].id, tgv);
      rerender();
      return;
    }
    if (act === 'terms-add' && r.view === 'terms') {
      var tta = document.getElementById('terms-add');
      var ttTxt = tta ? tta.value : '';
      var parsed = parseTermLines(ttTxt);
      if (!parsed.length) { ui.termsDraft = ttTxt; ui.termsAddMsg = '형식에 맞는 줄이 없어요. "용어 - 뜻"처럼 한 줄에 하나씩 적어 주세요.'; rerender(); return; }
      var curT = readCustomTerms();
      var stampT = Date.now();
      parsed.forEach(function (p, i) { curT.push({ id: 'u' + stampT + '_' + i, t: p.t, m: p.m }); });
      saveCustomTerms(curT);
      ui.termsDraft = '';
      ui.termsAddMsg = parsed.length + '장의 카드를 추가했어요.';
      ui.termsMsg = '카드 ' + parsed.length + '장을 추가했어요. 오늘 복습 목록에 들어갑니다.';
      markActivity();
      rerender();
      return;
    }
    if (act === 'terms-del' && r.view === 'terms') {
      var tdid = t.getAttribute('data-id');
      saveCustomTerms(readCustomTerms().filter(function (x) { return x.id !== tdid; }));
      var srs2 = readSRS(); if (srs2[tdid]) { delete srs2[tdid]; store.set('terms.srs', srs2); }
      ui.termsAddMsg = '카드를 삭제했어요.';
      rerender();
      return;
    }
  });

  document.addEventListener('change', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-act="aseptic"]') : null;
    if (t && timer) timer.aseptic = !!t.checked;
  });

  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'skill-search') {
      ui.q = e.target.value;
      var lr = document.getElementById('list-region');
      if (lr) lr.innerHTML = listHTML();
    }
    if (e.target && e.target.id === 'terms-add') ui.termsDraft = e.target.value;
    if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-note-input') && timer) {
      var nti = +e.target.getAttribute('data-note-input');
      timer.notes[nti] = e.target.value;
    }
    if (e.target && e.target.id === 'sup-comment' && timer && timer.report) {
      timer.report.comment = e.target.value;
      var savedSc = store.get('score.' + timer.id, null);
      if (savedSc) { savedSc.comment = e.target.value; store.set('score.' + timer.id, savedSc); }
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var t = e.target;
    if (t && t.getAttribute && t.getAttribute('data-act') === 'open') {
      e.preventDefault();
      location.hash = '#/s/' + t.getAttribute('data-id') + '/tasks';
    }
  });

  window.addEventListener('hashchange', function () { lastKey = lastKey; render(); });

  var mq = window.matchMedia ? window.matchMedia('(min-width: 720px)') : null;
  function setWide() { if (mq && mq.matches) document.documentElement.setAttribute('data-wide', ''); else document.documentElement.removeAttribute('data-wide'); }
  if (mq) {
    if (mq.addEventListener) mq.addEventListener('change', setWide); else if (mq.addListener) mq.addListener(setWide);
  }
  setWide();

  /* 테스트용 최소 핸들 (화면에는 영향 없음) */
  window.NS_DEBUG = {
    setRemain: function (sec) {
      if (!timer) return;
      timer.remain = sec;
      if (timer.running) timer.endAt = Date.now() + sec * 1000;
      syncTimerUI();
    },
    timerInfo: function () { return timer ? { id: timer.id, remain: timer.remain, running: timer.running, finished: timer.finished, marks: Object.keys(timer.marks).length } : null; },
    supInfo: function () {
      return timer ? {
        superMode: !!ui.superMode, finished: timer.finished, aseptic: timer.aseptic,
        marks: Object.assign({}, timer.marks), notes: Object.assign({}, timer.notes),
        report: timer.report ? { mode: timer.report.mode, score: timer.report.score, max: timer.report.max, pct: timer.report.pct, pass: timer.report.pass, missCore: timer.report.missCore, comment: timer.report.comment, at: timer.report.at } : null
      } : null;
    },
    ttsInfo: function () { return { supported: tts.supported, idx: tts.idx, auto: tts.auto, speaking: tts.speaking, gap: tts.gap, skId: tts.skId, msg: tts.msg }; },
    memoInfo: function (id) { return readMemos(id || (route().id || 0)); },
    labInfo: function () {
      return lab ? {
        id: lab.id, phase: lab.phase, stepIdx: lab.stepIdx, score: lab.score, graded: lab.graded, done: lab.done,
        tray: Object.keys(lab.tray).filter(function (k) { return lab.tray[k]; }).map(Number),
        wrong: Object.keys(lab.wrong).map(Number),
        errors: lab.errors.slice(), result: lab.result,
        items: lab.items.map(function (x) { return { name: x.name, ok: x.ok }; })
      } : null;
    },
    termsInfo: function () {
      var all = allTerms(); var srs = readSRS();
      return { total: all.length, custom: all.filter(function (c) { return c.custom; }).length, due: all.filter(function (c) { return isTermDue(c.id); }).length, learned: Object.keys(srs).length, reveal: !!ui.termsReveal, filter: ui.termsFilter, srs: srs };
    },
    recordInfo: function () {
      var d = recordData();
      return { studied: d.studied, passedSkills: d.passedSkills, avgBest: d.avgBest, streak: d.streak, overall: d.overall,
        badges: d.badges.filter(function (b) { return b.ok; }).map(function (b) { return b.id; }),
        rows: d.rows.map(function (r) { return { id: r.sk.id, grade: r.grade, best: r.best, passCount: r.passCount, bestTimeSec: r.bestTimeSec }; }) };
    }
  };
  window.NS_APP = { skills: ALL, scripts: SCRIPTS, terms: TERMS, lab: LAB, version: '1.2.0', route: route };

  try {
    if (tts.supported && window.speechSynthesis && 'onvoiceschanged' in window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = function () { ttsVoice(); };
    }
  } catch (e) {}

  render();
  document.documentElement.dataset.ready = '1';
})();
