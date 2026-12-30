/* Rnloom v10.0 — 커뮤니티(#/community) · 건의사항(#/feedback) 독립 탭 2개
   - 일반 회원 응답에는 프로필 사진 + 소속 뱃지(예: ○○대학교 2학년 재학 중)만 표시
     (실명·이메일·나이·성별·IP·user_id는 서버 RPC가 내려주지 않음)
   - 글/댓글/건의 작성 시 기존 금칙어 + DB banned_words 를 정규화 우회까지 검사해 즉시 차단
   - 모든 쓰기·읽기는 NS_AUTH.rpc(Supabase SECURITY DEFINER RPC)로만 수행 */
(function () {
  'use strict';

  /* v2.62.0 — UI 카테고리 6종. DB community_posts.category 는 ('tip','exam','question') CHECK 제약만 허용하므로
     (DB 마이그레이션 없이 동작하도록) 새 카테고리(익명 고민·임상 팁 제보·성적표 인증)는
     기존 DB 카테고리로 저장하고 본문 끝에 안전한 메타 태그(‹rnl:anon› 등)를 붙여 구분한다.
     태그는 화면에 표시할 때 제거하며, 태그가 없는 기존 글은 원래 DB 카테고리 그대로 표시한다. */
  var CAT_LABEL = { tip: '실습·술기 팁', exam: '국시·자료 공유', question: '학교·병원 질문', anon: '익명 고민', tipreport: '임상 팁 제보', score: '성적표 인증' };
  var CAT_LIST = [['all', '전체'], ['tip', '실습·술기 팁'], ['exam', '국시·자료 공유'], ['question', '학교·병원 질문'], ['anon', '익명 고민'], ['tipreport', '임상 팁 제보'], ['score', '성적표 인증']];
  var CAT_MAP = {
    anon: { db: 'question', tag: 'anon' },
    tipreport: { db: 'tip', tag: 'tipreport' },
    score: { db: 'tip', tag: 'score' }
  };
  var ANON_NAME = '익명 간호학생';
  var ANON_NOTICE = '실습·태움·진로 고민을 익명으로 편하게 남겨 보세요.';
  var TIPREPORT_PLACEHOLDER = '병동·실습에서 직접 겪은 꿀팁, 자주 혼나는 포인트, 기억하기 쉬운 수치를 공유해 주세요.';
  var TAG_RE = /\n*‹rnl:(anon|tipreport|score)›\s*$/;
  function tagOf(body) { var m = String(body == null ? '' : body).match(TAG_RE); return m ? m[1] : ''; }
  function stripTag(body) { return String(body == null ? '' : body).replace(TAG_RE, ''); }
  function withTag(body, uiCat) {
    var info = CAT_MAP[uiCat];
    var b = stripTag(body);
    if (!info) return b;
    return b + '\n\n‹rnl:' + info.tag + '›';
  }
  function dbCatOf(uiCat) { var info = CAT_MAP[uiCat]; return info ? info.db : uiCat; }
  function uiCatOf(p) {
    var t = tagOf(p && p.body);
    if (t) return t;
    return (p && CAT_LABEL[p.category]) ? p.category : 'tip';
  }
  function decoratePost(p) {
    if (!p) return p;
    var q = {};
    for (var k in p) if (Object.prototype.hasOwnProperty.call(p, k)) q[k] = p[k];
    q.ui_category = uiCatOf(p);
    q.display_body = stripTag(p.body);
    q.is_anon = q.ui_category === 'anon';
    q.is_tipreport = q.ui_category === 'tipreport';
    q.is_score = q.ui_category === 'score';
    return q;
  }
  var FB_CAT_LABEL = { bug: '불편·버그', feature: '기능 건의', other: '기타' };
  var FB_CAT_LIST = [['all', '전체'], ['bug', '불편·버그'], ['feature', '기능 건의'], ['other', '기타']];
  var STATUS_LABEL = { received: '접수됨', reviewing: '검토 중', done: '반영 완료' };
  var REPORT_REASONS = ['스팸 · 광고', '욕설 · 비방', '음란 · 부적절한 내용', '개인정보 노출', '기타'];

  var state = {
    view: 'community',
    community: { category: 'all', q: '', items: [], loaded: false, loading: false, error: '' },
    feedback: { category: 'all', q: '', items: [], loaded: false, loading: false, error: '', openId: null },
    detail: null,
    compose: null,
    confirm: null,
    report: null,
    bannedWords: null,
    bannedAt: 0,
    poll: { idx: null },
    pendingShare: null,
    guestPreview: { titles: null, source: '' },
    notif: { unread: false, latestAt: '', latestId: '', checking: false, lastCheckAt: 0 }
  };
  var NOTIF_KEY = 'communitySeen';
  function readSeen() { try { var o = JSON.parse(localStorage.getItem('ns.' + NOTIF_KEY) || 'null'); return (o && typeof o === 'object') ? o : { at: '' }; } catch (e) { return { at: '' }; } }
  function writeSeen(o) { try { localStorage.setItem('ns.' + NOTIF_KEY, JSON.stringify(o)); } catch (e) {} try { if (window.NS_AUTH && NS_AUTH.isStudyKey && NS_AUTH.isStudyKey(NOTIF_KEY)) NS_AUTH.scheduleSync(); } catch (e) {} }
  var qTimer = null;
  var detailTimer = null;

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function auth() { return window.NS_AUTH || null; }
  function isGuest() { var A = auth(); return !!(A && A.isAuthed && !A.isAuthed()); }
  function guestLock(feature) { var A = auth(); if (A && A.guestLock) A.guestLock(feature || '커뮤니티 · 건의사항'); }
  function rpc(name, body) {
    var A = auth();
    if (!A) { var e = new Error('로그인이 필요해요.'); e.code = 'auth'; return Promise.reject(e); }
    /* v1.2.2 — 비로그인 둘러보기에서는 공개 읽기 RPC를 anon 키로 호출(쓰기는 서버에서도 거부) */
    if (A.isAuthed && !A.isAuthed() && A.anonRpc) return A.anonRpc(name, body || {});
    if (!A.rpc) { var e2 = new Error('로그인이 필요해요.'); e2.code = 'auth'; return Promise.reject(e2); }
    return A.rpc(name, body || {});
  }
  function errMsg(e) {
    if (!e) return '요청을 처리하지 못했어요.';
    if (e.code === 'auth') return '로그인이 필요해요.';
    if (e.code === 'network') return '보안 서버에 연결하지 못했어요. 인터넷 연결을 확인해 주세요.';
    if (e.status === 401 || e.status === 403) return '로그인이 만료됐어요. 다시 로그인해 주세요.';
    return e.message || '요청을 처리하지 못했어요.';
  }

  /* ── 시간 표기 ── */
  function timeAgo(iso) {
    if (!iso) return '';
    var t = new Date(iso).getTime(); if (!isFinite(t)) return '';
    var d = Date.now() - t;
    if (d < 0) d = 0;
    var m = Math.floor(d / 60000);
    if (m < 1) return '방금 전';
    if (m < 60) return m + '분 전';
    var h = Math.floor(m / 60);
    if (h < 24) return h + '시간 전';
    var day = Math.floor(h / 24);
    if (day < 7) return day + '일 전';
    var dt = new Date(t), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return dt.getFullYear() + '.' + p(dt.getMonth() + 1) + '.' + p(dt.getDate());
  }
  function dateStr(iso) {
    if (!iso) return '';
    var dt = new Date(iso), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return dt.getFullYear() + '.' + p(dt.getMonth() + 1) + '.' + p(dt.getDate()) + ' ' + p(dt.getHours()) + ':' + p(dt.getMinutes());
  }

  /* ── 작성자 표시(아바타 + 소속 뱃지) ── */
  function avatarHTML(url, badge, size) {
    var cls = 'cm-av' + (size === 'sm' ? ' cm-av-sm' : '');
    if (url) return '<span class="' + cls + ' has-img"><img src="' + esc(url) + '" alt="" loading="lazy"></span>';
    var ch = String(badge || '간').trim().slice(0, 1) || '간';
    return '<span class="' + cls + '" aria-hidden="true">' + esc(ch) + '</span>';
  }
  function authorHTML(badge, avatar, size) {
    return '<span class="cm-author">' + avatarHTML(avatar, badge, size) + '<span class="cm-badge">' + esc(badge || '알 수 없음') + '</span></span>';
  }
  /* v2.62.0 — 익명 고민 글은 작성자 프로필 사진·소속 뱃지를 숨기고 ‘익명 간호학생’으로만 표시 */
  function anonAuthorHTML(size) {
    return '<span class="cm-author cm-anon-author"><span class="cm-av cm-av-anon' + (size === 'sm' ? ' cm-av-sm' : '') + '" aria-hidden="true">?</span><span class="cm-badge cm-anon-name">' + ANON_NAME + '</span></span>';
  }
  function postAuthorHTML(p, size) {
    if (p && p.is_anon) return anonAuthorHTML(size);
    return authorHTML(p && p.author_badge, p && p.author_avatar, size);
  }
  function tipBadgeHTML(p) {
    return (p && p.is_tipreport) ? '<span class="cm-tip-badge" title="임상 팁 제보 기여">TIP 기여</span>' : '';
  }

  /* ── 금칙어(기존 시스템 + DB banned_words, 정규화 우회 포함) ── */
  function catLabel(cat) {
    return { spam: '스팸 · URL · 연락처', sexual: '음란 · 성적 표현', hate: '혐오 · 차별 표현', abuse: '욕설 · 비속어', impersonate: '운영진 · 공식 사칭' }[cat] || '금칙어';
  }
  function normalize(t) {
    return String(t == null ? '' : t).toLowerCase().replace(/[\s._\-*·~^|/\\+',]/g, '').replace(/[\u200b-\u200f\u2060\ufeff]/g, '');
  }
  function squeeze(t) { return String(t == null ? '' : t).toLowerCase().replace(/[^0-9a-z가-힣]+/g, ''); }
  var URL_RE = /(https?:\/\/|www\.|[a-z0-9-]+\.(com|net|org|kr|io|me|ly|gg|xyz|shop|site|top|dev|app)(\W|$))/i;
  var PHONE_RE = /01[016789][^0-9]{0,2}[0-9]{3,4}[^0-9]{0,2}[0-9]{4}/;
  function checkText(text) {
    if (!text || !String(text).trim()) return { ok: true };
    if (URL_RE.test(text)) return { ok: false, message: '링크·주소는 입력할 수 없어요. (스팸 · URL · 연락처)' };
    if (PHONE_RE.test(text)) return { ok: false, message: '전화번호 같은 연락처는 입력할 수 없어요. (스팸 · URL · 연락처)' };
    if (state.bannedWords && state.bannedWords.length) {
      var n = normalize(text), sq = squeeze(text);
      for (var i = 0; i < state.bannedWords.length; i++) {
        var w = state.bannedWords[i] || {};
        var wn = normalize(w.word), ws = squeeze(w.word);
        if (ws.length < 2) ws = ''; /* 초성·1글자 압축(예: 'ㅈ같'→'같')은 일반 단어와 오탐이 나므로 압축 비교에서 제외 */
        if ((wn && n.indexOf(wn) !== -1) || (ws && sq.indexOf(ws) !== -1)) {
          return { ok: false, message: '사용할 수 없는 표현이 포함되어 있어요. (' + catLabel(w.category) + ') 다른 표현으로 입력해 주세요.' };
        }
      }
      return { ok: true };
    }
    if (window.NS_PROFANITY) {
      var r = window.NS_PROFANITY.check(text);
      return r.ok ? { ok: true } : { ok: false, message: r.message };
    }
    return { ok: true };
  }
  function ensureBanned() {
    if (state.bannedWords && state.bannedWords.length && Date.now() - state.bannedAt < 60000) return Promise.resolve();
    return rpc('banned_words_list', {}).then(function (rows) {
      state.bannedWords = Array.isArray(rows) ? rows : [];
      state.bannedAt = Date.now();
    }).catch(function () { /* DB 목록을 못 불러오면 NS_PROFANITY 폴백 */ });
  }

  /* ── 토스트 ── */
  function toast(msg, kind) {
    var el = document.getElementById('cm-toast');
    if (!el) {
      el = document.createElement('div'); el.id = 'cm-toast'; el.className = 'cm-toast'; el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.className = 'cm-toast show ' + (kind === 'err' ? 'err' : 'ok');
    /* 모바일 키보드가 올라와 화면 하단이 가려지면 토스트를 화면 상단에 표시해 놓치지 않게 함 */
    var vv = window.visualViewport; var kb = !!(vv && window.innerHeight - vv.height > 120);
    if (kb) { el.style.bottom = 'auto'; el.style.top = Math.round((vv.offsetTop || 0) + 14) + 'px'; }
    else { el.style.bottom = ''; el.style.top = ''; }
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove('show'); }, 3200);
  }

  /* ── 커뮤니티 새 글 빨간 점(●) 알림 ──
     - 로그인 후 앱 진입·포커스 복귀·주기적으로 최신 글 시각만 가볍게 확인
     - 마지막으로 커뮤니티를 본 시각(ns.communitySeen.at)보다 새 글이 있으면 하단 ‘커뮤니티’ 탭에 빨간 점
     - #/community 에 들어가는 즉시 최신 글 시각으로 저장하고 빨간 점 제거 */
  function updateDot() {
    var links = document.querySelectorAll('.tb-item[href="#/community"], .tn-link[href="#/community"]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var on = a.classList.contains('on') || a.getAttribute('aria-current') === 'page';
      var dot = a.querySelector('.nav-dot');
      var show = !!state.notif.unread && !on;
      if (show && !dot) { dot = document.createElement('span'); dot.className = 'nav-dot'; dot.setAttribute('aria-label', '새 글 있음'); a.appendChild(dot); }
      else if (!show && dot) { dot.parentNode.removeChild(dot); }
    }
  }
  function markSeen(items) {
    var latest = state.notif.latestAt || '';
    (items || []).forEach(function (p) { if (p && p.created_at && String(p.created_at) > String(latest)) latest = p.created_at; });
    if (!latest) latest = new Date().toISOString();
    var cur = readSeen();
    if (!cur.at || String(latest) > String(cur.at)) writeSeen({ at: latest, atMs: Date.now() });
    if (state.notif.unread) { state.notif.unread = false; }
    updateDot();
  }
  function checkNewPosts() {
    if (state.notif.checking) return;
    var A = auth();
    if (!A || !A.isAuthed || !A.isAuthed()) return;
    state.notif.checking = true; state.notif.lastCheckAt = Date.now();
    rpc('community_list_posts', { p_category: null, p_query: null }).then(function (rows) {
      state.notif.checking = false;
      if (!Array.isArray(rows) || !rows.length) { state.notif.unread = false; updateDot(); return; }
      var latest = rows.slice().sort(function (a, b) { return String(b.created_at || '').localeCompare(String(a.created_at || '')); })[0];
      var seen = String((readSeen() || {}).at || '');
      var newestOther = null;
      for (var i = 0; i < rows.length; i++) { var p = rows[i]; if (p && !p.is_mine && p.created_at && String(p.created_at) > seen && (!newestOther || p.created_at > newestOther.created_at)) newestOther = p; }
      state.notif.latestAt = latest.created_at || ''; state.notif.latestId = latest.id || '';
      state.notif.unread = !!newestOther;
      updateDot();
    }).catch(function () { state.notif.checking = false; });
  }
  function maybeCheck(force) {
    var now = Date.now();
    if (!force && now - state.notif.lastCheckAt < 15000) return;
    checkNewPosts();
  }
  function afterAppRender() {
    var r = null; try { r = (window.NS_APP && NS_APP.route) ? NS_APP.route() : null; } catch (e) {}
    if (r && r.view === 'community') markSeen(state.community.items);
    updateDot();
    maybeCheck(!state.notif.lastCheckAt);
    syncComposeViewport();
    if (isGuest()) loadGuestPreview();
    hookSimBridge();
    scheduleScan();
  }
  function syncComposeViewport() {
    var wrap = document.querySelector('.cm-sheet-wrap');
    if (!wrap) return;
    var vv = window.visualViewport;
    if (vv && window.innerWidth <= 900) {
      wrap.style.top = Math.round(vv.offsetTop || 0) + 'px';
      wrap.style.height = Math.round(vv.height) + 'px';
      wrap.style.bottom = 'auto';
    } else { wrap.style.top = ''; wrap.style.height = ''; wrap.style.bottom = ''; }
  }
  function hideKeyboard() {
    try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {}
  }
  window.addEventListener('focus', function () { maybeCheck(false); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) maybeCheck(false); });
  setInterval(function () { if (!document.hidden) maybeCheck(false); }, 45000);
  if (window.visualViewport) {
    try { visualViewport.addEventListener('resize', syncComposeViewport); visualViewport.addEventListener('scroll', syncComposeViewport); } catch (e) {}
  }
  window.addEventListener('resize', syncComposeViewport);
  document.addEventListener('focusin', function (e) { if (e.target && e.target.getAttribute && e.target.getAttribute('data-cm-field')) setTimeout(syncComposeViewport, 80); });

  /* ── 데이터 불러오기 ── */
  function loadCommunity(force) {
    var c = state.community;
    if (c.loading) return;
    if (c.loaded && !force) return;
    c.loading = true; c.error = '';
    var wantCat = c.category;
    rpc('community_list_posts', { p_category: wantCat === 'all' ? null : dbCatOf(wantCat), p_query: (c.q || '').trim() || null })
      .then(function (rows) {
        c.loading = false; c.loaded = true;
        var list = (Array.isArray(rows) ? rows : []).map(decoratePost);
        /* v2.62.0 — 새 UI 카테고리(익명 고민·임상 팁 제보·성적표 인증)는 DB 카테고리로 조회한 뒤
           본문 메타 태그로 클라이언트에서 정확히 한 번 더 거른다(기존 글은 태그가 없어 원래 카테고리로 남는다). */
        if (wantCat !== 'all') list = list.filter(function (p) { return p.ui_category === wantCat; });
        c.items = list; c.error = '';
        if (state.view === 'community' && !state.detail) { if (state.compose) paintList(); else paint(); }
        /* 커뮤니티를 보고 있는 중이면 새 글을 읽음 처리 */
        if (state.view === 'community') { markSeen(c.items); }
      }).catch(function (e) {
        c.loading = false; c.error = errMsg(e);
        if (state.view === 'community' && !state.detail) { if (state.compose) paintList(); else paint(); }
      });
  }
  function loadFeedback(force) {
    var f = state.feedback;
    if (f.loading) return;
    if (f.loaded && !force) return;
    f.loading = true; f.error = '';
    rpc('feedback_list', { p_category: f.category === 'all' ? null : f.category, p_query: (f.q || '').trim() || null })
      .then(function (rows) {
        f.loading = false; f.loaded = true; f.items = Array.isArray(rows) ? rows : []; f.error = '';
        if (state.view === 'feedback') { if (state.compose) return; paint(); }
      }).catch(function (e) {
        f.loading = false; f.error = errMsg(e);
        if (state.view === 'feedback' && !state.compose) paint();
      });
  }
  function loadDetail(id) {
    var d = state.detail;
    if (!d || d.id !== id) return;
    rpc('community_get_post', { p_id: id }).then(function (rows) {
      return rpc('community_list_comments', { p_post_id: id }).then(function (cs) { return { rows: rows, cs: cs }; });
    }).then(function (res) {
      var d2 = state.detail; if (!d2 || d2.id !== id) return;
      var post = Array.isArray(res.rows) && res.rows.length ? res.rows[0] : null;
      d2.loading = false;
      if (!post) { d2.post = null; d2.error = '삭제되었거나 운영진에 의해 숨김 처리된 글이에요.'; paint(); return; }
      d2.post = decoratePost(post); d2.comments = Array.isArray(res.cs) ? res.cs : []; d2.error = '';
      paint();
    }).catch(function (e) {
      var d2 = state.detail; if (!d2 || d2.id !== id) return;
      d2.loading = false; d2.error = errMsg(e); paint();
    });
  }

  /* ── 커뮤니티 마크업 ── */
  function chipsHTML(view) {
    var st = view === 'community' ? state.community : state.feedback;
    var list = view === 'community' ? CAT_LIST : FB_CAT_LIST;
    return '<div class="cm-chips" role="tablist" aria-label="' + (view === 'community' ? '커뮤니티' : '건의사항') + ' 카테고리">' + list.map(function (x) {
      var on = st.category === x[0];
      return '<button type="button" class="cm-chip' + (on ? ' on' : '') + '" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" data-cm-act="cat" data-view="' + view + '" data-cat="' + x[0] + '">' + esc(x[1]) + '</button>';
    }).join('') + '</div>';
  }
  function searchHTML(view) {
    var st = view === 'community' ? state.community : state.feedback;
    return '<div class="cm-search"><span class="cm-search-ic" aria-hidden="true">🔍</span>' +
      '<input id="cm-q" type="search" inputmode="search" autocomplete="off" placeholder="' + (view === 'community' ? '제목·내용 검색' : '건의 제목·내용 검색') + '" aria-label="검색" value="' + esc(st.q || '') + '" data-cm-field="q" data-view="' + view + '"></div>';
  }
  function communityCardHTML(p) {
    var body = String(p.display_body != null ? p.display_body : (p.body || '')).replace(/\s+/g, ' ').trim();
    if (body.length > 110) body = body.slice(0, 110) + '…';
    var ui = p.ui_category || p.category;
    return '<article class="cm-card' + (p.is_anon ? ' cm-card-anon' : '') + '" id="cm-post-' + esc(p.id) + '">' +
      '<button type="button" class="cm-card-btn" data-cm-act="open" data-id="' + esc(p.id) + '">' +
        '<span class="cm-card-top"><span class="cm-cat cat-' + esc(ui) + '">' + esc(CAT_LABEL[ui] || ui) + '</span>' +
          (p.edited_at ? '<span class="cm-edited">수정됨</span>' : '') +
          '<span class="cm-time">' + esc(timeAgo(p.created_at)) + '</span></span>' +
        '<span class="cm-card-title">' + esc(p.title) + '</span>' +
        (body ? '<span class="cm-card-body">' + esc(body) + '</span>' : '') +
        '<span class="cm-card-foot">' + postAuthorHTML(p, 'sm') + tipBadgeHTML(p) +
          '<span class="cm-stats"><span class="cm-stat cm-stat-like' + (p.liked_by_me ? ' on' : '') + '">♥ <b>' + (p.like_count || 0) + '</b></span>' +
          '<span class="cm-stat">💬 <b>' + (p.comment_count || 0) + '</b></span></span>' +
        '</span>' +
      '</button>' +
    '</article>';
  }
  function communityListHTML() {
    var c = state.community;
    if (c.loading && !c.items.length) {
      return '<div class="cm-skel">' + [0, 1, 2].map(function () { return '<div class="cm-skel-card"><i></i><b></b><span></span></div>'; }).join('') + '</div>';
    }
    if (c.error && !c.items.length) {
      return '<div class="cm-empty"><b>목록을 불러오지 못했어요.</b><p>' + esc(c.error) + '</p><button class="btn sm" data-cm-act="retry" data-view="community">다시 시도</button></div>';
    }
    if (!c.items.length) {
      return '<div class="cm-empty"><b>' + (c.q || c.category !== 'all' ? '검색 결과가 없어요.' : '아직 게시글이 없어요.') + '</b><p>' + (c.q || c.category !== 'all' ? '다른 검색어나 카테고리로 찾아보세요.' : '첫 실습 팁이나 질문을 남겨 보세요.') + '</p>' + (c.q || c.category !== 'all' ? '' : '<button class="btn primary sm" data-cm-act="compose" data-view="community">첫 글 쓰기</button>') + '</div>';
    }
    return c.items.map(communityCardHTML).join('');
  }
  function toolsInline() { return (window.NS_UI && window.NS_UI.topToolsHTML) ? window.NS_UI.topToolsHTML(true) : ''; }
  function cmHeadHTML(title, sub, writeLabel) {
    return '<header class="cm-head">' +
      '<div class="cm-head-row"><h1>' + esc(title) + '</h1>' +
        '<span class="cm-head-tools">' + toolsInline() +
          '<button type="button" class="btn primary sm cm-write" id="cm-write-btn" data-cm-act="compose" data-view="' + (title === '건의사항' ? 'feedback' : 'community') + '">✏️ ' + esc(writeLabel) + '</button>' +
        '</span></div>' +
      '<p class="cm-head-sub">' + esc(sub) + '</p>' +
    '</header>';
  }
  function communityInner() {
    var c = state.community;
    if (state.detail) return detailInner();
    return cmHeadHTML('커뮤니티', '실습·술기 팁과 국시 자료, 학교·병원 이야기를 나눠요', '글쓰기') +
      pollHTML() +
      chipsHTML('community') + (c.category === 'anon' ? '<p class="cm-anon-notice" id="cm-anon-notice">🕶 ' + esc(ANON_NOTICE) + '</p>' : '') + searchHTML('community') +
      '<div id="cm-list" class="cm-list" aria-live="polite">' + communityListHTML() + '</div>' +
      '<p class="cm-foot-note">작성자 정보는 <b>프로필 사진 · 소속 뱃지</b>로만 표시돼요. 실명·이메일·나이 등은 공개되지 않아요.</p>';
  }

  /* ── 글 상세 ── */
  function commentHTML(cm) {
    return '<div class="cm-comment" id="cm-comment-' + esc(cm.id) + '">' +
      '<div class="cm-comment-top">' + authorHTML(cm.author_badge, cm.author_avatar, 'sm') +
        '<span class="cm-time">' + esc(timeAgo(cm.created_at)) + '</span>' +
        '<span class="cm-comment-acts">' +
          (cm.is_mine
            ? '<button type="button" class="cm-textbtn danger" data-cm-act="del-comment" data-id="' + esc(cm.id) + '">삭제</button>'
            : '<button type="button" class="cm-textbtn" data-cm-act="report" data-target-type="comment" data-target-id="' + esc(cm.id) + '">🚩 신고</button>') +
        '</span></div>' +
      '<p class="cm-comment-body">' + esc(cm.body) + '</p>' +
    '</div>';
  }
  function detailInner() {
    var d = state.detail;
    var back = '<div class="cm-detail-top"><button type="button" class="cm-back" data-cm-act="back">← 커뮤니티</button>' + toolsInline() + '</div>';
    if (!d) return '';
    if (d.loading && !d.post) {
      return back + '<div class="cm-skel"><div class="cm-skel-card"><i></i><b></b><span></span></div></div>';
    }
    if (d.error && !d.post) {
      return back + '<div class="cm-empty"><b>글을 볼 수 없어요.</b><p>' + esc(d.error) + '</p><button class="btn sm" data-cm-act="back">목록으로</button></div>';
    }
    var p = d.post; if (!p) return back;
    var liked = !!p.liked_by_me;
    var actions = '<div class="cm-post-actions">' +
      '<button type="button" class="cm-like' + (liked ? ' on' : '') + '" data-cm-act="like" aria-pressed="' + (liked ? 'true' : 'false') + '" id="cm-like-btn"' + (d.likeBusy ? ' disabled' : '') + '>♥ 좋아요 <b>' + (p.like_count || 0) + '</b></button>' +
      (p.is_mine
        ? '<button type="button" class="cm-actbtn" data-cm-act="edit-post">✏️ 수정</button><button type="button" class="cm-actbtn danger" data-cm-act="del-post">삭제</button>'
        : '<button type="button" class="cm-actbtn" data-cm-act="report" data-target-type="post" data-target-id="' + esc(p.id) + '">🚩 신고</button>') +
    '</div>';
    var comments = (d.comments || []).length
      ? d.comments.map(commentHTML).join('')
      : '<p class="cm-no-comments">아직 댓글이 없어요. 첫 댓글을 남겨 보세요.</p>';
    var guestNow = isGuest();
    var composer = '<div class="cm-comment-form">' +
        '<label class="cm-sr-only" for="cm-comment-input">댓글 입력</label>' +
        '<textarea id="cm-comment-input" data-cm-field="comment" rows="2" maxlength="1000" placeholder="' + (guestNow ? '로그인 후 댓글을 작성할 수 있어요.' : '서로를 존중하는 댓글을 남겨 주세요.') + '"' + (guestNow ? ' readonly data-guest-lock="댓글 작성"' : '') + '>' + esc(d.commentDraft || '') + '</textarea>' +
        '<div class="cm-comment-foot"><span class="cm-msg err" id="cm-comment-err" role="alert"' + (d.commentErr ? '' : ' hidden') + '>' + esc(d.commentErr || '') + '</span>' +
          '<button type="button" class="btn primary sm" data-cm-act="comment-submit" id="cm-comment-submit"' + (d.commentBusy ? ' disabled' : '') + '>' + (d.commentBusy ? '등록 중…' : '댓글 등록') + '</button></div>' +
      '</div>';
    var ui = p.ui_category || p.category;
    return back +
      '<article class="cm-post" id="cm-post-detail">' +
        '<div class="cm-card-top"><span class="cm-cat cat-' + esc(ui) + '">' + esc(CAT_LABEL[ui] || ui) + '</span><span class="cm-time">' + esc(dateStr(p.created_at)) + (p.edited_at ? ' · 수정됨' : '') + '</span></div>' +
        '<h2 class="cm-post-title">' + esc(p.title) + '</h2>' +
        '<div class="cm-post-author">' + postAuthorHTML(p) + tipBadgeHTML(p) + '</div>' +
        '<div class="cm-post-body">' + esc(p.display_body != null ? p.display_body : p.body) + '</div>' +
        actions +
      '</article>' +
      '<section class="cm-comments" aria-label="댓글">' +
        '<h3 class="cm-comments-hd">댓글 <span>' + (p.comment_count || 0) + '</span></h3>' +
        '<div class="cm-comment-list">' + comments + '</div>' +
        composer +
      '</section>';
  }

  /* ── 건의사항 ── */
  function feedbackItemHTML(f) {
    var open = state.feedback.openId === f.id;
    var ans = f.admin_answer;
    return '<article class="cm-fb-item' + (open ? ' open' : '') + '" id="cm-fb-' + esc(f.id) + '">' +
      '<button type="button" class="cm-fb-head" data-cm-act="fb-toggle" data-id="' + esc(f.id) + '" aria-expanded="' + (open ? 'true' : 'false') + '">' +
        '<span class="cm-fb-meta"><span class="cm-cat fb-cat-' + esc(f.category) + '">' + esc(FB_CAT_LABEL[f.category] || f.category) + '</span>' +
          '<span class="cm-status st-' + esc(f.status) + '">' + esc(STATUS_LABEL[f.status] || f.status) + '</span>' +
          (ans ? '<span class="cm-answered">💬 공식 답변</span>' : '') + '</span>' +
        '<span class="cm-fb-title">' + esc(f.title) + '</span>' +
        '<span class="cm-fb-sub">' + authorHTML(f.author_badge, f.author_avatar, 'sm') + '<span class="cm-time">' + esc(timeAgo(f.created_at)) + '</span></span>' +
      '</button>' +
      (open ? '<div class="cm-fb-body">' +
        '<p class="cm-post-body">' + esc(f.body) + '</p>' +
        (ans
          ? '<div class="cm-answer"><div class="cm-answer-hd"><b>💬 운영진 공식 답변</b><span class="cm-time">' + esc(dateStr(f.answered_at)) + '</span></div><p>' + esc(ans) + '</p></div>'
          : '<div class="cm-noans">아직 운영진 답변이 등록되지 않았어요. <b>' + esc(STATUS_LABEL[f.status] || '') + '</b> 상태예요.</div>') +
        '<div class="cm-post-actions">' +
          '<span class="cm-fb-date">' + esc(dateStr(f.created_at)) + ' · ' + esc(FB_CAT_LABEL[f.category] || f.category) + '</span>' +
          (f.is_mine ? '<span class="cm-fb-own"><button type="button" class="cm-actbtn" data-cm-act="edit-feedback" data-id="' + esc(f.id) + '">✏️ 수정</button><button type="button" class="cm-actbtn danger" data-cm-act="del-feedback" data-id="' + esc(f.id) + '">삭제</button></span>' : '') +
        '</div>' +
      '</div>' : '') +
    '</article>';
  }
  function feedbackListHTML() {
    var f = state.feedback;
    if (f.loading && !f.items.length) {
      return '<div class="cm-skel">' + [0, 1].map(function () { return '<div class="cm-skel-card"><i></i><b></b><span></span></div>'; }).join('') + '</div>';
    }
    if (f.error && !f.items.length) {
      return '<div class="cm-empty"><b>목록을 불러오지 못했어요.</b><p>' + esc(f.error) + '</p><button class="btn sm" data-cm-act="retry" data-view="feedback">다시 시도</button></div>';
    }
    if (!f.items.length) {
      return '<div class="cm-empty"><b>' + (f.q || f.category !== 'all' ? '검색 결과가 없어요.' : '아직 건의사항이 없어요.') + '</b><p>' + (f.q || f.category !== 'all' ? '다른 검색어나 유형으로 찾아보세요.' : '불편한 점이나 원하는 기능을 남겨 주세요.') + '</p>' + (f.q || f.category !== 'all' ? '' : '<button class="btn primary sm" data-cm-act="compose" data-view="feedback">첫 건의 남기기</button>') + '</div>';
    }
    return f.items.map(feedbackItemHTML).join('');
  }
  function feedbackInner() {
    return cmHeadHTML('건의사항', '불편한 점 · 버그 · 원하는 기능을 알려 주세요', '건의하기') +
      '<div class="cm-status-legend" aria-label="처리 상태 안내"><span class="cm-status st-received">접수됨</span><span class="cm-status st-reviewing">검토 중</span><span class="cm-status st-done">반영 완료</span><span class="cm-legend-note">운영진이 확인 후 공식 답변을 남겨요</span></div>' +
      chipsHTML('feedback') + searchHTML('feedback') +
      '<div id="cm-list" class="cm-list cm-fb-list" aria-live="polite">' + feedbackListHTML() + '</div>' +
      '<p class="cm-foot-note">작성자 정보는 <b>프로필 사진 · 소속 뱃지</b>로만 표시돼요. 실명·이메일·나이 등은 공개되지 않아요.</p>';
  }

  /* ── v2.62.0 주간 1탭 질문·투표 (5세트 주차 자동 순환) ──
     ⚠ 지금은 서버 집계 테이블·RPC가 없어(DB 마이그레이션 없는 배포) 결과를 이 기기의 localStorage(ns.poll.votes)에만 저장한다.
     나중에 서버 집계를 붙일 때는 votePoll()의 저장·집계 부분만 폴RPC(poll_vote / poll_results)로 바꿔 끼우면 된다. */
  var POLL_SETS = [
    { id: 'p1', q: '실습 전 제일 떨리는 술기는?', opts: ['말초정맥관', '유치도뇨', '근육·피하주사', '활력징후·OSCE'] },
    { id: 'p2', q: '첫 병동 실습에서 제일 무서웠던 건?', opts: ['차팅·EMR', '술기 실패', '질문 폭탄', '아침 인수인계'] },
    { id: 'p3', q: '의학용어 암기, 언제가 제일 잘 외워지나요?', opts: ['등교·통학길', '자기 전 10분', '실습 직전', '친구랑 퀴즈'] },
    { id: 'p4', q: '국시 준비할 때 제일 먼저 잡는 과목은?', opts: ['성인간호', '기본간호', '모성·아동', '지역사회·법규'] },
    { id: 'p5', q: 'Rnloom에서 다음으로 제일 필요한 기능은?', opts: ['임상 팁 20종 확장', '케이스별 차팅 연습', '국시 오답 챌린지', '병원 면접 후기'] }
  ];
  var POLL_KEY = 'poll.votes';
  function isoWeekNum(d) {
    var t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var day = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - day);
    var y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return Math.ceil((((t - y) / 86400000) + 1) / 7);
  }
  function pollWeekIdx() { return ((isoWeekNum(new Date()) - 1) % POLL_SETS.length + POLL_SETS.length) % POLL_SETS.length; }
  function readPollVotes() {
    try { var o = JSON.parse(localStorage.getItem('ns.' + POLL_KEY) || 'null'); return (o && typeof o === 'object') ? o : {}; } catch (e) { return {}; }
  }
  function writePollVotes(o) { try { localStorage.setItem('ns.' + POLL_KEY, JSON.stringify(o)); } catch (e) {} }
  function pollRec(set) {
    var all = readPollVotes(); var r = all[set.id];
    if (!r || typeof r !== 'object') return { choice: -1, counts: set.opts.map(function () { return 0; }) };
    var counts = set.opts.map(function (_, i) { return (r.counts && typeof r.counts[i] === 'number' && r.counts[i] >= 0) ? r.counts[i] : 0; });
    var ch = (typeof r.choice === 'number' && r.choice >= 0 && r.choice < set.opts.length) ? r.choice : -1;
    return { choice: ch, counts: counts };
  }
  function pollTotals(rec) {
    var total = 0; rec.counts.forEach(function (n) { total += n; });
    var pct = rec.counts.map(function (n) { return total > 0 ? Math.round(n * 100 / total) : 0; });
    return { total: total, pct: pct };
  }
  function pollHTML() {
    var curIdx = pollWeekIdx();
    var idx = (state.poll && typeof state.poll.idx === 'number') ? state.poll.idx : curIdx;
    var set = POLL_SETS[idx];
    var rec = pollRec(set);
    var voted = rec.choice >= 0;
    var tot = pollTotals(rec);
    var opts = set.opts.map(function (o, i) {
      var on = rec.choice === i;
      if (voted) {
        return '<button type="button" class="cm-poll-opt voted' + (on ? ' on' : '') + '" data-cm-act="poll-vote" data-opt="' + i + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
          '<span class="cm-poll-bar" style="width:' + tot.pct[i] + '%" aria-hidden="true"></span>' +
          '<span class="cm-poll-lb"><span class="cm-poll-tx">' + (on ? '✓ ' : '') + esc(o) + '</span><b class="cm-poll-pct">' + tot.pct[i] + '%</b></span>' +
        '</button>';
      }
      return '<button type="button" class="cm-poll-opt" data-cm-act="poll-vote" data-opt="' + i + '" aria-pressed="false">' +
        '<span class="cm-poll-lb"><span class="cm-poll-tx">' + esc(o) + '</span></span>' +
      '</button>';
    }).join('');
    return '<section class="cm-poll" id="cm-poll" aria-label="주간 1탭 질문 투표">' +
      '<div class="cm-poll-top">' +
        '<span class="cm-poll-tag">📊 ' + (idx === curIdx ? '이번 주 질문' : '다른 주 질문') + '</span>' +
        '<span class="cm-poll-nav">' +
          '<button type="button" class="cm-poll-arrow" data-cm-act="poll-prev" aria-label="이전 질문">‹</button>' +
          '<span class="cm-poll-dots" aria-hidden="true">' + POLL_SETS.map(function (_, i) { return '<i class="' + (i === idx ? 'on' : '') + '"></i>'; }).join('') + '</span>' +
          '<button type="button" class="cm-poll-arrow" data-cm-act="poll-next" aria-label="다음 질문">›</button>' +
        '</span>' +
      '</div>' +
      '<h2 class="cm-poll-q">' + esc(set.q) + '</h2>' +
      '<div class="cm-poll-opts" role="group" aria-label="선택지">' + opts + '</div>' +
      '<p class="cm-poll-note">' + (voted ? '총 ' + tot.total + '표 · 다른 항목을 누르면 다시 바꿀 수 있어요.' : '1탭으로 투표해 보세요 · 언제든 바꿀 수 있어요.') +
        ' <span class="cm-poll-src">결과는 이 기기의 투표로 집계돼요.</span></p>' +
    '</section>';
  }
  function votePoll(optIdx) {
    if (isGuest()) { guestLock('주간 투표'); return; }
    var curIdx = pollWeekIdx();
    var idx = (state.poll && typeof state.poll.idx === 'number') ? state.poll.idx : curIdx;
    var set = POLL_SETS[idx];
    var i = parseInt(optIdx, 10);
    if (!(i >= 0 && i < set.opts.length)) return;
    var rec = pollRec(set);
    if (rec.choice === i) return;
    if (rec.choice >= 0 && rec.counts[rec.choice] > 0) rec.counts[rec.choice] -= 1;
    rec.counts[i] += 1; rec.choice = i;
    var all = readPollVotes(); all[set.id] = rec; writePollVotes(all);
    paint();
  }
  function pollShift(d) {
    var curIdx = pollWeekIdx();
    var idx = (state.poll && typeof state.poll.idx === 'number') ? state.poll.idx : curIdx;
    var n = (idx + d + POLL_SETS.length) % POLL_SETS.length;
    state.poll.idx = (n === curIdx) ? null : n;
    paint();
  }

  /* ── v2.62.0 비로그인 인기 글 제목 3개 흐릿한 미리보기 (로그인 유도 모달 내부) ──
     본문·댓글·작성자·작성 버튼은 절대 노출하지 않고 ‘제목 3개’만 blur 처리한다.
     공개 RPC가 막혀 있거나 글이 없으면(비로그인 anonRpc는 auth.uid()가 없어 현재 항상 빈 배열) 대표 예시 제목 3개를 사용한다. */
  var GUEST_SAMPLE_TITLES = ['말초정맥관 실습 전 꼭 기억할 5가지', '첫 병동 실습 인수인계 준비 팁', '성인간호 국시 빈출 수치 정리 공유'];
  var guestPreviewTried = false;
  function loadGuestPreview() {
    if (guestPreviewTried) return;
    guestPreviewTried = true;
    if (!isGuest()) return;
    try {
      rpc('community_list_posts', { p_category: null, p_query: null }).then(function (rows) {
        if (!Array.isArray(rows) || !rows.length) return;
        var titles = rows.slice().sort(function (a, b) {
          return ((b.like_count || 0) * 3 + (b.comment_count || 0) * 2) - ((a.like_count || 0) * 3 + (a.comment_count || 0) * 2);
        }).slice(0, 3).map(function (p) { return String((p && p.title) || '').trim(); }).filter(Boolean);
        if (titles.length === 3) state.guestPreview = { titles: titles, source: 'live' };
      }).catch(function () {});
    } catch (e) {}
  }
  function guestPreviewTitles() {
    var pv = state.guestPreview || {};
    if (pv.titles && pv.titles.length === 3) return { titles: pv.titles, source: pv.source || 'live' };
    return { titles: GUEST_SAMPLE_TITLES.slice(), source: 'sample' };
  }
  function guestPreviewHTML() {
    var pv = guestPreviewTitles();
    return '<div class="cm-glk-preview" id="cm-glk-preview" aria-label="인기 글 제목 미리보기">' +
      '<div class="cm-glk-pv-hd"><span>🔥 인기 글 제목 미리보기</span>' + (pv.source === 'sample' ? '<em>예시</em>' : '') + '</div>' +
      '<ul class="cm-glk-pv-list">' + pv.titles.map(function (t) { return '<li><span>' + esc(t) + '</span></li>'; }).join('') + '</ul>' +
      '<p class="cm-glk-pv-note">제목만 살짝 보여 드려요 · 본문과 댓글은 로그인 후 볼 수 있어요</p>' +
    '</div>';
  }

  /* ── v2.62.0 성적표 1탭 공유 — 30종 시뮬레이터 성적표 공통 훅 ──
     30개 *-sim-proto.js 본체를 건드리지 않고, 결과 화면([id$="-res-cover"])이 DOM에 나타나면
     공통 버튼(.rnl-share-btn)을 성적표 푸터([class$="-res-ft"])에 주입한다.
     점수·합격 여부는 결과 화면의 링([class$="-ring"] b)과 배지([class$="-res-badge"].pass)에서 읽는다(80점 기준).
     v2.62.0 — 같은 훅에서 ‘📸 스토리 인증샷’ 버튼(.rnl-story-btn)을 옆에 추가하고,
     클릭 시 브라우저 Canvas로 1080×1920(9:16) 인스타 스토리 카드 PNG를 클라이언트에서 바로 만든다(외부 요청 0). */
  var lastSimResult = null;
  function hookSimBridge() {
    var S = window.NS_APP_SIM;
    if (!S || S.__rnlShareHooked || typeof S.finishPractice !== 'function') return;
    var orig = S.finishPractice;
    S.finishPractice = function (id, res) {
      try { if (res && typeof res === 'object') lastSimResult = { id: Number(id) || 0, pct: res.pct, pass: !!res.pass, elapsed: res.elapsed, at: Date.now() }; } catch (e) {}
      return orig.apply(this, arguments);
    };
    S.__rnlShareHooked = true;
  }
  function skillNameOf(id) {
    try {
      var list = window.NS_SKILLS || [];
      for (var i = 0; i < list.length; i++) if (Number(list[i].id) === Number(id)) return String(list[i].name || '').trim();
    } catch (e) {}
    var h2 = document.querySelector('[id$="-res-cover"] h2');
    if (h2) return String(h2.textContent || '').replace(/^\s*\d+\s*/, '').trim();
    return '술기 실습';
  }
  function findByClassSuffix(root, suffix) {
    var all = root.querySelectorAll('[class]');
    for (var i = 0; i < all.length; i++) {
      var cl = all[i].classList;
      for (var j = 0; j < cl.length; j++) if (cl[j].length > suffix.length && cl[j].slice(-suffix.length) === suffix) return all[i];
    }
    return null;
  }
  function readResultFromDom(cover) {
    var pct = null, pass = null;
    try {
      /* 링 클래스는 ‘piv-ring pass’처럼 상태 클래스가 붙어 [class$="-ring"] 속성 선택자로는 잡히지 않는다 → classList 접미사로 찾는다 */
      var ring = findByClassSuffix(cover, '-ring');
      var ringB = ring ? ring.querySelector('b') : null;
      if (ringB) { var m = String(ringB.textContent || '').match(/(\d+)/); if (m) pct = parseInt(m[1], 10); }
      var badge = findByClassSuffix(cover, '-res-badge');
      if (badge) pass = /(^|\s)pass(\s|$)/.test(badge.className || '') || /합격/.test(badge.textContent || '');
    } catch (e) {}
    return { pct: pct, pass: pass };
  }
  function readResultTimingFromDom(cover) {
    var out = { date: '', elapsed: null };
    try {
      var title = findByClassSuffix(cover, '-res-title');
      var p = title ? title.querySelector('p') : null;
      var txt = p ? String(p.textContent || '') : '';
      var dm = txt.match(/(\d{4})\.(\d{2})\.(\d{2})/);
      if (dm) out.date = dm[1] + '.' + dm[2] + '.' + dm[3];
      var em = txt.match(/소요\s*(\d{1,3}):(\d{2})/);
      if (em) out.elapsed = parseInt(em[1], 10) * 60 + parseInt(em[2], 10);
    } catch (e) {}
    return out;
  }
  function attachShareButton(cover) {
    if (!cover || cover.querySelector('.rnl-share-btn')) return;
    var ft = cover.querySelector('[class$="-res-ft"]');
    if (!ft) return;
    var dom = readResultFromDom(cover);
    var timing = readResultTimingFromDom(cover);
    var sid = 0;
    try { sid = Number((window.NS_APP_SIM && NS_APP_SIM.skillId) ? NS_APP_SIM.skillId() : 0) || 0; } catch (e) {}
    var lr = (lastSimResult && (!sid || lastSimResult.id === sid)) ? lastSimResult : null;
    var skillId = sid || (lr && lr.id) || 0;
    var pct = (dom.pct != null) ? dom.pct : ((lr && typeof lr.pct === 'number') ? lr.pct : 0);
    var pass = (dom.pass != null) ? dom.pass : ((lr && typeof lr.pass === 'boolean') ? lr.pass : pct >= 80);
    var elapsed = (lr && lr.elapsed) ? lr.elapsed : (timing.elapsed != null ? timing.elapsed : 0);
    var date = timing.date;
    if (!/^\d{4}\.\d{2}\.\d{2}$/.test(date)) {
      var dt = new Date((lr && lr.at) || Date.now());
      date = dt.getFullYear() + '.' + pad2n(dt.getMonth() + 1) + '.' + pad2n(dt.getDate());
    }
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rnl-share-btn';
    btn.setAttribute('data-rnl-share', '1');
    btn.setAttribute('data-skill', String(skillId));
    btn.setAttribute('data-pct', String(pct));
    btn.setAttribute('data-pass', pass ? '1' : '0');
    btn.setAttribute('data-elapsed', String((lr && lr.elapsed) || 0));
    btn.textContent = '📣 커뮤니티에 자랑하기';
    ft.insertBefore(btn, ft.firstChild);
    /* v2.62.0 — 스토리 인증샷 버튼: 자랑하기 옆에 나란히 */
    var sbtn = document.createElement('button');
    sbtn.type = 'button';
    sbtn.className = 'rnl-story-btn';
    sbtn.setAttribute('data-rnl-story', '1');
    sbtn.setAttribute('data-skill', String(skillId));
    sbtn.setAttribute('data-pct', String(pct));
    sbtn.setAttribute('data-pass', pass ? '1' : '0');
    sbtn.setAttribute('data-elapsed', String(elapsed || 0));
    sbtn.setAttribute('data-date', date);
    sbtn.textContent = '📸 스토리 인증샷';
    sbtn.setAttribute('aria-label', '스토리 인증샷 저장 · 인스타그램 스토리 카드 만들기');
    ft.insertBefore(sbtn, btn.nextSibling);
    preloadStoryLogo();
  }
  function scanSimResults() {
    var covers = document.querySelectorAll('[id$="-res-cover"]');
    for (var i = 0; i < covers.length; i++) attachShareButton(covers[i]);
  }

  /* ── v2.62.0 스토리 인증샷 — 1080×1920 인스타 스토리 카드 Canvas 생성(클라이언트 전용, 서버 호출 0) ──
     카드에는 술기 번호·이름, 점수, 합격/재도전, 소요 시간, 완료 날짜만 넣는다.
     실명·이메일·학교명·학번 같은 개인정보는 절대 넣지 않는다. */
  var STORY_W = 1080, STORY_H = 1920;
  var STORY_FONT = 'Pretendard, "Pretendard Variable", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans CJK KR", "Noto Sans KR", "Malgun Gothic", "Segoe UI", sans-serif';
  var storyLogo = { state: 0, img: null }; /* 0 미시도 · 1 로딩중 · 2 완료 · 3 실패 */
  function preloadStoryLogo() {
    if (storyLogo.state) return;
    storyLogo.state = 1;
    try {
      var img = new Image();
      img.onload = function () { if (img.width) { storyLogo.img = img; storyLogo.state = 2; } else { storyLogo.state = 3; } };
      img.onerror = function () { storyLogo.state = 3; };
      img.src = new URL('assets/logo-192.png', document.baseURI).href;
    } catch (e) { storyLogo.state = 3; }
  }
  function storyFont(weight, px) { return weight + ' ' + px + 'px ' + STORY_FONT; }
  function rrPath(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y); ctx.arcTo(x + w, y, x + w, y + rad, rad);
    ctx.lineTo(x + w, y + h - rad); ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
    ctx.lineTo(x + rad, y + h); ctx.arcTo(x, y + h, x, y + h - rad, rad);
    ctx.lineTo(x, y + rad); ctx.arcTo(x, y, x + rad, y, rad);
    ctx.closePath();
  }
  function wrapStoryText(ctx, text, maxWidth) {
    var words = String(text || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
    var lines = [], cur = '';
    function splitLong(word) {
      var part = '';
      for (var i = 0; i < word.length; i++) {
        var test = part + word[i];
        if (part && ctx.measureText(test).width > maxWidth) { lines.push(part); part = word[i]; }
        else part = test;
      }
      return part;
    }
    for (var wi = 0; wi < words.length; wi++) {
      var w = words[wi];
      var test2 = cur ? (cur + ' ' + w) : w;
      if (ctx.measureText(test2).width <= maxWidth) { cur = test2; continue; }
      if (cur) { lines.push(cur); cur = ''; }
      cur = (ctx.measureText(w).width > maxWidth) ? splitLong(w) : w;
    }
    if (cur) lines.push(cur);
    return lines.length ? lines : [''];
  }
  function storyDataFromBtn(btn) {
    var sid = Number(btn.getAttribute('data-skill')) || 0;
    var name = String(skillNameOf(sid) || '').replace(/^\s*\d+\s*/, '').replace(/\s+/g, ' ').trim() || '술기 실습';
    var pct = Math.max(0, Math.min(100, parseInt(btn.getAttribute('data-pct'), 10) || 0));
    var pass = btn.getAttribute('data-pass') === '1' || pct >= 80;
    var elapsed = parseInt(btn.getAttribute('data-elapsed'), 10) || 0;
    var date = btn.getAttribute('data-date') || '';
    if (!/^\d{4}\.\d{2}\.\d{2}$/.test(date)) {
      var d = new Date();
      date = d.getFullYear() + '.' + pad2n(d.getMonth() + 1) + '.' + pad2n(d.getDate());
    }
    return { sid: sid, name: name, pct: pct, pass: pass, elapsed: elapsed, date: date };
  }
  function buildStoryCanvas(d, logoImg) {
    var cv = document.createElement('canvas');
    cv.width = STORY_W; cv.height = STORY_H;
    var ctx = cv.getContext('2d');
    if (!ctx) return cv;
    var pct = Math.max(0, Math.min(100, parseInt(d.pct, 10) || 0));
    var pass = !!d.pass;
    var sid = Number(d.sid) || 0;
    var name = String(d.name || '술기 실습');
    var elapsed = parseInt(d.elapsed, 10) || 0;
    var date = String(d.date || '');
    var mmss = elapsed > 0 ? (pad2n(Math.floor(elapsed / 60)) + ':' + pad2n(elapsed % 60)) : '--:--';

    /* 1) 배경 — 딥 네이비 #0f172a + 그리드 + 민트 글로우 */
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, STORY_W, STORY_H);
    var glow1 = ctx.createRadialGradient(960, 70, 0, 960, 70, 780);
    glow1.addColorStop(0, 'rgba(62,242,196,.22)'); glow1.addColorStop(1, 'rgba(62,242,196,0)');
    ctx.fillStyle = glow1; ctx.fillRect(0, 0, STORY_W, STORY_H);
    var glow2 = ctx.createRadialGradient(80, 1880, 0, 80, 1880, 720);
    glow2.addColorStop(0, 'rgba(14,158,126,.22)'); glow2.addColorStop(1, 'rgba(14,158,126,0)');
    ctx.fillStyle = glow2; ctx.fillRect(0, 0, STORY_W, STORY_H);
    ctx.strokeStyle = 'rgba(148,163,184,.09)'; ctx.lineWidth = 2;
    ctx.beginPath();
    for (var gx = 0; gx <= STORY_W; gx += 72) { ctx.moveTo(gx + .5, 0); ctx.lineTo(gx + .5, STORY_H); }
    for (var gy = 0; gy <= STORY_H; gy += 72) { ctx.moveTo(0, gy + .5); ctx.lineTo(STORY_W, gy + .5); }
    ctx.stroke();

    /* 2) 헤더 — 로고 마크 + Rnloom 워드마크 + 부제 */
    var lx = 84, ly = 108, ls = 116;
    ctx.save();
    rrPath(ctx, lx, ly, ls, ls, 30); ctx.clip();
    if (logoImg && logoImg.width) {
      ctx.drawImage(logoImg, lx, ly, ls, ls);
    } else {
      var lg = ctx.createLinearGradient(lx, ly, lx + ls, ly + ls);
      lg.addColorStop(0, '#0F766E'); lg.addColorStop(1, '#3EF2C4');
      ctx.fillStyle = lg; ctx.fillRect(lx, ly, ls, ls);
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      var py = ly + ls * 0.52;
      ctx.beginPath();
      ctx.moveTo(lx + 18, py); ctx.lineTo(lx + 40, py); ctx.lineTo(lx + 50, py - 22);
      ctx.lineTo(lx + 62, py + 24); ctx.lineTo(lx + 72, py); ctx.lineTo(lx + ls - 18, py);
      ctx.stroke();
    }
    ctx.restore();
    ctx.save(); rrPath(ctx, lx, ly, ls, ls, 30); ctx.strokeStyle = 'rgba(62,242,196,.45)'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF'; ctx.font = storyFont(900, 78);
    ctx.fillText('Rnloom', 228, 152);
    ctx.fillStyle = '#3EF2C4'; ctx.font = storyFont(700, 34);
    ctx.fillText('핵심기본간호술 실습 인증', 230, 212);

    /* 3) 화이트 카드 */
    var cx0 = 72, cy0 = 310, cw = 936, ch = 1085;
    ctx.save();
    ctx.shadowColor = 'rgba(2,6,23,.55)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 26;
    rrPath(ctx, cx0, cy0, cw, ch, 56); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ctx.restore();
    ctx.save(); rrPath(ctx, cx0, cy0, cw, ch, 56); ctx.clip();
    var ag = ctx.createLinearGradient(cx0, 0, cx0 + cw, 0);
    ag.addColorStop(0, '#0F766E'); ag.addColorStop(.5, '#0E9E7E'); ag.addColorStop(1, '#3EF2C4');
    ctx.fillStyle = ag; ctx.fillRect(cx0, cy0, cw, 12);
    ctx.restore();

    /* 3-1) 술기 번호 pill */
    var pillTxt = sid ? (sid + '번 술기') : '핵심기본간호술';
    ctx.font = storyFont(800, 30);
    var pw = ctx.measureText(pillTxt).width + 60, ph = 56;
    var px0 = (STORY_W - pw) / 2, py0 = 356;
    rrPath(ctx, px0, py0, pw, ph, 28); ctx.fillStyle = '#E6FBF5'; ctx.fill();
    ctx.fillStyle = '#0E7C66'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(pillTxt, STORY_W / 2, py0 + ph / 2 + 1);

    /* 3-2) 술기 이름 — 최대 2줄 우선, 길면 글자 크기를 줄여 전체 표시 */
    var nameMaxW = 792, sizes = [66, 60, 54, 48, 42, 36, 32];
    var lines = [], nfs = 54;
    for (var si = 0; si < sizes.length; si++) {
      ctx.font = storyFont(900, sizes[si]);
      var ls2 = wrapStoryText(ctx, name, nameMaxW);
      if (ls2.length <= 2 || si === sizes.length - 1) { lines = ls2; nfs = sizes[si]; break; }
    }
    var nlh = Math.round(nfs * 1.18);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#0f172a';
    ctx.font = storyFont(900, nfs);
    for (var li = 0; li < lines.length; li++) {
      ctx.fillText(lines[li], STORY_W / 2, 530 + (li - (lines.length - 1) / 2) * nlh);
    }

    /* 3-3) 점수 링 */
    var rx = 540, ry = 838, rr = 150, rw = 26;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(rx, ry, rr, 0, Math.PI * 2);
    ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = rw; ctx.stroke();
    if (pct > 0) {
      var rg = ctx.createLinearGradient(rx - rr, ry - rr, rx + rr, ry + rr);
      if (pass) { rg.addColorStop(0, '#0F766E'); rg.addColorStop(1, '#3EF2C4'); }
      else { rg.addColorStop(0, '#D97706'); rg.addColorStop(1, '#FBBF24'); }
      ctx.beginPath(); ctx.arc(rx, ry, rr, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct / 100);
      ctx.strokeStyle = rg; ctx.lineWidth = rw; ctx.stroke();
    }
    var bigTxt = String(pct), bigFs = bigTxt.length >= 3 ? 104 : (bigTxt.length === 2 ? 140 : 148);
    var unitFs = 40, unitDy = Math.round(bigFs * 0.26);
    ctx.font = storyFont(900, bigFs); var wBig = ctx.measureText(bigTxt).width;
    ctx.font = storyFont(900, unitFs); var wUnit = ctx.measureText('점').width;
    var bigStart = rx - (wBig + 6 + wUnit) / 2;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.font = storyFont(900, bigFs); ctx.fillStyle = pass ? '#0f172a' : '#B45309';
    ctx.fillText(bigTxt, bigStart, ry - 4);
    ctx.font = storyFont(900, unitFs); ctx.fillStyle = '#64748b';
    ctx.fillText('점', bigStart + wBig + 6, ry + unitDy);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = storyFont(700, 38); ctx.fillStyle = '#64748b';
    ctx.fillText(pct + '점 / 100점', 540, 1048);

    /* 3-4) 결과 배지 — 합격 / 재도전 */
    var badgeTxt = pass ? '합격' : '재도전';
    ctx.font = storyFont(900, 42);
    var btw = ctx.measureText(badgeTxt).width;
    var contentW = 38 + 14 + btw, bw = contentW + 56, bh = 72;
    var bx = (STORY_W - bw) / 2, by = 1084, bcy = by + bh / 2;
    var bg = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    if (pass) { bg.addColorStop(0, '#0F766E'); bg.addColorStop(1, '#0E9E7E'); }
    else { bg.addColorStop(0, '#D97706'); bg.addColorStop(1, '#F59E0B'); }
    rrPath(ctx, bx, by, bw, bh, 36); ctx.fillStyle = bg; ctx.fill();
    var ix = bx + 28 + 19;
    ctx.beginPath(); ctx.arc(ix, bcy, 19, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.24)'; ctx.fill();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    if (pass) { ctx.moveTo(ix - 9, bcy + 1); ctx.lineTo(ix - 2, bcy + 8); ctx.lineTo(ix + 10, bcy - 7); }
    else { ctx.moveTo(ix - 7, bcy - 7); ctx.lineTo(ix + 7, bcy + 7); ctx.moveTo(ix + 7, bcy - 7); ctx.lineTo(ix - 7, bcy + 7); }
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.font = storyFont(900, 42); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(badgeTxt, bx + 28 + 38 + 14, bcy + 2);

    /* 3-5) 소요 시간 · 완료 날짜 */
    var sy = 1188, sh = 148, sw = 400;
    var statBox = function (x, label, value) {
      rrPath(ctx, x, sy, sw, sh, 30); ctx.fillStyle = '#F1F5F9'; ctx.fill();
      ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 2; ctx.stroke();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = storyFont(700, 28); ctx.fillStyle = '#64748b';
      ctx.fillText(label, x + sw / 2, sy + 44);
      ctx.font = storyFont(900, 50); ctx.fillStyle = '#0f172a';
      ctx.fillText(value, x + sw / 2, sy + 100);
    };
    statBox(128, '소요 시간', mmss);
    statBox(552, '완료 날짜', date);

    /* 4) CTA 푸터 — 무료 간호술 시뮬레이터 30종 · rnloom.pages.dev */
    var fx = 96, fy = 1442, fw = 888, fh = 172;
    rrPath(ctx, fx, fy, fw, fh, 44); ctx.fillStyle = '#111c35'; ctx.fill();
    ctx.strokeStyle = 'rgba(62,242,196,.42)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF'; ctx.font = storyFont(800, 44);
    ctx.fillText('무료 간호술 시뮬레이터 30종', STORY_W / 2, fy + 56);
    ctx.fillStyle = '#3EF2C4'; ctx.font = storyFont(800, 42);
    ctx.fillText('rnloom.pages.dev', STORY_W / 2, fy + 122);
    return cv;
  }
  function storyCanvasToBlob(cv) {
    try {
      var parts = cv.toDataURL('image/png').split(',');
      if (parts.length < 2) return null;
      var bin = atob(parts[1]);
      var arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      return new Blob([arr], { type: 'image/png' });
    } catch (e) { return null; }
  }
  function downloadStoryBlob(blob) {
    try {
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = 'rnloom-score-card.png'; a.rel = 'noopener';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        try { if (a.parentNode) a.parentNode.removeChild(a); } catch (e) {}
        try { URL.revokeObjectURL(url); } catch (e) {}
      }, 1500);
      return true;
    } catch (e) { return false; }
  }
  /* 저장·공유: 공유 시트(파일 공유 지원 iOS Safari 등) → 아니면 PNG 다운로드 + 토스트.
     iOS는 사용자 탭 안에서 동기 호출돼야 navigator.share가 허용되므로 Canvas→Blob→File→share를 모두 클릭 핸들러 안에서 동기로 끝낸다. */
  function makeStoryFromBtn(btn) {
    if (!btn || btn.getAttribute('data-busy') === '1') return;
    btn.setAttribute('data-busy', '1');
    var finish = function () { btn.removeAttribute('data-busy'); };
    var d = storyDataFromBtn(btn);
    var cv = null;
    try { cv = buildStoryCanvas(d, (storyLogo.state === 2 ? storyLogo.img : null)); } catch (e) { cv = null; }
    if (!cv) { finish(); toast('스토리 인증샷을 만들지 못했어요.', 'err'); return; }
    var blob = storyCanvasToBlob(cv);
    if (!blob) { finish(); toast('스토리 인증샷을 만들지 못했어요.', 'err'); return; }
    var file = null;
    try { file = new File([blob], 'rnloom-score-card.png', { type: 'image/png' }); } catch (e) { file = null; }
    var canShare = false;
    try { canShare = !!(file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })); } catch (e) { canShare = false; }
    if (canShare) {
      var shared = navigator.share({ files: [file], title: 'Rnloom 스토리 인증샷' });
      if (shared && shared.then) {
        shared.then(function () {
          toast('스토리 인증샷을 공유했어요! 인스타 스토리에 올려 보세요', 'ok'); finish();
        }).catch(function (err) {
          if (err && (err.name === 'AbortError' || err.name === 'NotAllowedError')) { finish(); return; }
          if (downloadStoryBlob(blob)) toast('스토리 인증샷을 저장했어요! 인스타 스토리에 올려 보세요', 'ok');
          finish();
        });
      } else { finish(); }
      return;
    }
    if (downloadStoryBlob(blob)) toast('스토리 인증샷을 저장했어요! 인스타 스토리에 올려 보세요', 'ok');
    else toast('스토리 인증샷을 저장하지 못했어요.', 'err');
    finish();
  }
  var scanTimer = null;
  function scheduleScan() {
    if (scanTimer) return;
    scanTimer = setTimeout(function () { scanTimer = null; hookSimBridge(); scanSimResults(); }, 40);
  }
  try {
    var mo = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) if (muts[i].addedNodes && muts[i].addedNodes.length) { scheduleScan(); return; }
    });
    if (document.body) mo.observe(document.body, { childList: true, subtree: true });
    else document.addEventListener('DOMContentLoaded', function () { try { mo.observe(document.body, { childList: true, subtree: true }); } catch (e) {} hookSimBridge(); });
  } catch (e) {}
  function pad2n(n) { return (n < 10 ? '0' : '') + n; }
  function buildShareDraft(d) {
    var sid = Number(d.skill || 0) || 0;
    var name = skillNameOf(sid);
    var pct = Math.max(0, Math.min(100, parseInt(d.pct, 10) || 0));
    var pass = d.pass === '1' || pct >= 80;
    var elapsed = parseInt(d.elapsed, 10) || 0;
    var mmss = elapsed > 0 ? (pad2n(Math.floor(elapsed / 60)) + ':' + pad2n(elapsed % 60)) : '';
    var badge = pass ? '🏅 합격 (80점 이상)' : '💪 재연습 필요 (80점 미만)';
    var title = name + ' ' + pct + '점 ' + (pass ? '합격 인증!' : '도전 기록!');
    if (title.length > 100) title = title.slice(0, 100);
    var body = 'Rnloom 술기 ' + (sid ? sid + '번 · ' : '') + name + ' 실습 성적표\n' +
      '점수: ' + pct + '점 / 100점\n' +
      '결과: ' + badge + (mmss ? '\n소요 시간: ' + mmss : '') + '\n\n' +
      '#성적표인증 #Rnloom';
    return { category: 'score', title: title, body: body };
  }
  function shareToCommunity(btn) {
    if (isGuest()) { guestLock('커뮤니티에 자랑하기'); return; }
    var d = { skill: btn.getAttribute('data-skill'), pct: btn.getAttribute('data-pct'), pass: btn.getAttribute('data-pass'), elapsed: btn.getAttribute('data-elapsed') };
    state.pendingShare = buildShareDraft(d);
    state.detail = null;
    if (state.view === 'community' && (location.hash === '#/community' || location.hash === '#/community/')) flushPendingShare();
    else location.hash = '#/community';
  }
  function flushPendingShare() {
    if (!state.pendingShare) return;
    if (isGuest()) { state.pendingShare = null; guestLock('커뮤니티에 자랑하기'); return; }
    var d = state.pendingShare; state.pendingShare = null;
    state.detail = null;
    openCompose('community', 'new', null, d);
  }

  /* ── 모달(시트) ── */
  function composeHTML() {
    var c = state.compose; if (!c) return '';
    var isFb = c.view === 'feedback';
    var list = isFb ? FB_CAT_LIST.filter(function (x) { return x[0] !== 'all'; }) : CAT_LIST.filter(function (x) { return x[0] !== 'all'; });
    var title = c.mode === 'edit' ? (isFb ? '건의 수정' : '글 수정') : (isFb ? '건의하기' : '글쓰기');
    var chkTitle = checkText(c.title || ''), chkBody = checkText(c.body || '');
    var msg = c.error || (!chkTitle.ok ? chkTitle.message : (!chkBody.ok ? chkBody.message : ''));
    /* v2.62.0 — 카테고리별 안내 문구·placeholder */
    var bodyPh = isFb ? '어떤 점이 불편했는지, 어떻게 바뀌면 좋을지 적어 주세요.'
      : (c.category === 'tipreport' ? TIPREPORT_PLACEHOLDER
        : (c.category === 'anon' ? ANON_NOTICE
          : (c.category === 'score' ? '성적표 점수와 함께 공부 팁을 남겨 주세요.' : '실습 팁·국시 자료·궁금한 점을 자유롭게 적어 주세요.')));
    var noteHTML = (!isFb && c.category === 'anon')
      ? '<p class="cm-privacy-note cm-anon-note">🕶 <b>익명 고민</b>으로 올리면 작성자 프로필 사진·소속 뱃지가 숨겨지고 <b>‘익명 간호학생’</b>으로만 표시돼요. 본문에 학교·실명 등 신원이 드러나는 내용은 쓰지 않도록 주의해 주세요.</p>'
      : ((!isFb && c.category === 'tipreport')
        ? '<p class="cm-privacy-note cm-tip-note">💡 <b>임상 팁 제보</b>로 올리면 글과 작성자 라인에 민트색 <b>TIP 기여</b> 배지가 붙어요. 병원·부서 지침이 우선이며, 개인정보나 환자 정보는 쓰지 마세요.</p>'
        : '<p class="cm-privacy-note">🔒 작성자 정보는 <b>프로필 사진과 소속 뱃지</b>(예: ○○대학교 2학년 재학 중)로만 표시되며, 실명·이메일·나이·성별·IP는 공개되지 않아요. 금칙어가 포함되면 등록할 수 없어요.</p>');
    return '<div class="cm-sheet-wrap" data-cm-act="sheet-backdrop">' +
      '<div class="cm-sheet" role="dialog" aria-modal="true" aria-labelledby="cm-sheet-title" id="cm-compose-sheet">' +
        '<div class="cm-sheet-hd"><h3 id="cm-sheet-title">' + esc(title) + '</h3><div class="cm-sheet-hd-btns"><button type="button" class="cm-kb-btn" data-cm-act="kb-hide" id="cm-kb-hide" aria-label="키보드 내리기">⌨ 완료</button><button type="button" class="icon-btn" data-cm-act="sheet-close" aria-label="닫기">×</button></div></div>' +
        '<div class="cm-sheet-bd">' +
          '<div class="cm-field-label">' + (isFb ? '건의 유형' : '카테고리') + '</div>' +
          '<div class="cm-chips cm-chips-sm" role="group" aria-label="카테고리 선택">' + list.map(function (x) {
            var on = c.category === x[0];
            return '<button type="button" class="cm-chip' + (on ? ' on' : '') + '" data-cm-act="compose-cat" data-cat="' + x[0] + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(x[1]) + '</button>';
          }).join('') + '</div>' +
          '<label class="cm-field"><span>제목</span><input id="cm-compose-title" data-cm-field="title" type="text" maxlength="100" autocomplete="off" enterkeyhint="next" placeholder="' + (isFb ? '건의 제목을 한 줄로 적어 주세요' : '제목을 입력해 주세요') + '" value="' + esc(c.title || '') + '" oninput="NS_COMMUNITY._syncFromDOM()" onkeyup="NS_COMMUNITY._syncFromDOM()" onchange="NS_COMMUNITY._syncFromDOM()" oncompositionend="NS_COMMUNITY._syncFromDOM(true)" onblur="NS_COMMUNITY._syncFromDOM()"></label>' +
          '<label class="cm-field"><span>' + (isFb ? '내용' : '본문') + '</span><textarea id="cm-compose-body" data-cm-field="body" rows="6" maxlength="5000" placeholder="' + bodyPh + '" oninput="NS_COMMUNITY._syncFromDOM()" onkeyup="NS_COMMUNITY._syncFromDOM()" onchange="NS_COMMUNITY._syncFromDOM()" oncompositionend="NS_COMMUNITY._syncFromDOM(true)" onblur="NS_COMMUNITY._syncFromDOM()">' + esc(c.body || '') + '</textarea></label>' +
          '<p class="cm-msg err" id="cm-compose-msg" role="alert"' + (msg ? '' : ' hidden') + '>' + esc(msg) + '</p>' +
          noteHTML +
        '</div>' +
        '<div class="cm-sheet-ft"><button type="button" class="btn ghost" data-cm-act="sheet-close">취소</button>' +
          '<button type="button" class="btn primary" id="cm-compose-submit" data-cm-act="compose-submit"' + (c.busy ? ' disabled' : '') + '>' + (c.busy ? '등록 중…' : (c.mode === 'edit' ? '수정 저장' : (isFb ? '건의 등록' : '글 등록'))) + '</button></div>' +
      '</div></div>';
  }
  function confirmHTML() {
    var c = state.confirm; if (!c) return '';
    return '<div class="cm-sheet-wrap cm-center" data-cm-act="sheet-backdrop">' +
      '<div class="cm-sheet cm-confirm" role="dialog" aria-modal="true" aria-labelledby="cm-confirm-title">' +
        '<div class="cm-sheet-hd"><h3 id="cm-confirm-title">' + esc(c.title) + '</h3><button type="button" class="icon-btn" data-cm-act="sheet-close" aria-label="닫기">×</button></div>' +
        '<div class="cm-sheet-bd"><p class="cm-confirm-tx">' + esc(c.text) + '</p></div>' +
        '<div class="cm-sheet-ft"><button type="button" class="btn ghost" data-cm-act="sheet-close">취소</button>' +
          '<button type="button" class="btn danger" id="cm-confirm-yes" data-cm-act="confirm-yes"' + (c.busy ? ' disabled' : '') + '>' + esc(c.yes || '삭제') + '</button></div>' +
      '</div></div>';
  }
  function reportHTML() {
    var r = state.report; if (!r) return '';
    return '<div class="cm-sheet-wrap" data-cm-act="sheet-backdrop">' +
      '<div class="cm-sheet" role="dialog" aria-modal="true" aria-labelledby="cm-report-title">' +
        '<div class="cm-sheet-hd"><h3 id="cm-report-title">🚩 신고하기</h3><button type="button" class="icon-btn" data-cm-act="sheet-close" aria-label="닫기">×</button></div>' +
        '<div class="cm-sheet-bd">' +
          '<p class="cm-confirm-tx">신고 내용은 운영진만 확인하며, 누가 신고했는지는 작성자에게 알려지지 않아요.</p>' +
          '<div class="cm-report-opts" role="radiogroup" aria-label="신고 사유">' + REPORT_REASONS.map(function (rs, i) {
            return '<label class="cm-radio"><input type="radio" name="cm-report-reason" value="' + esc(rs) + '"' + ((r.reason || REPORT_REASONS[0]) === rs ? ' checked' : '') + '><span>' + esc(rs) + '</span></label>';
          }).join('') + '</div>' +
          '<label class="cm-field"><span>추가 설명 (선택)</span><textarea id="cm-report-detail" data-cm-field="reportDetail" rows="2" maxlength="150" placeholder="어떤 점이 문제인지 적어 주세요.">' + esc(r.detail || '') + '</textarea></label>' +
          '<p class="cm-msg err" id="cm-report-msg" role="alert"' + (r.error ? '' : ' hidden') + '>' + esc(r.error || '') + '</p>' +
        '</div>' +
        '<div class="cm-sheet-ft"><button type="button" class="btn ghost" data-cm-act="sheet-close">취소</button>' +
          '<button type="button" class="btn primary" id="cm-report-submit" data-cm-act="report-submit"' + (r.busy ? ' disabled' : '') + '>' + (r.busy ? '신고 중…' : '신고 접수') + '</button></div>' +
      '</div></div>';
  }
  function modalHTML() { return composeHTML() + confirmHTML() + reportHTML(); }

  /* ── 렌더 ── */
  function innerForView() {
    if (state.view === 'feedback') return feedbackInner();
    return communityInner();
  }
  function paint() {
    var root = document.getElementById('cm-root');
    if (!root) return;
    root.innerHTML = innerForView() + modalHTML();
    syncComposeViewport();
    /* v2.62.0 — 글쓰기 시트의 카테고리 칩이 6개로 늘어나(가로 스크롤) 선택된 칩(익명 고민·임상 팁 제보 등)이 잘리지 않게 보이도록 */
    if (state.compose) {
      setTimeout(function () {
        try { var on = document.querySelector('#cm-compose-sheet .cm-chip.on'); if (on && on.scrollIntoView) on.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) {}
      }, 30);
    }
  }
  function paintList() {
    var el = document.getElementById('cm-list');
    if (!el) return;
    el.innerHTML = state.view === 'feedback' ? feedbackListHTML() : communityListHTML();
    var cnt = document.getElementById('cm-count');
    if (cnt) {
      var st = state.view === 'feedback' ? state.feedback : state.community;
      cnt.textContent = String((st.items || []).length);
    }
  }
  function pageHTML(view) {
    state.view = view === 'feedback' ? 'feedback' : 'community';
    var tn = (window.NS_UI && window.NS_UI.topNavHTML) ? window.NS_UI.topNavHTML(state.view) : '';
    return tn + '<div class="page cm-page" data-cm-view="' + state.view + '"><div id="cm-root">' + innerForView() + modalHTML() + '</div></div>';
  }
  function afterRender(view) {
    state.view = view === 'feedback' ? 'feedback' : 'community';
    ensureBanned();
    if (state.view === 'community') {
      if (!state.community.loaded && !state.community.loading) loadCommunity(true);
      if (state.detail && state.detail.id && !state.detail.post && !state.detail.loading) loadDetail(state.detail.id);
      markSeen(state.community.items);
    } else {
      if (!state.feedback.loaded && !state.feedback.loading) loadFeedback(true);
    }
    updateDot();
    syncComposeViewport();
    hookSimBridge();
    scheduleScan();
    if (state.view === 'community') flushPendingShare();
  }

  /* ── 액션 ── */
  function openCompose(view, mode, id, prefill) {
    if (isGuest()) { guestLock(view === 'feedback' ? '건의사항 작성' : '커뮤니티 글쓰기'); return; }
    ensureBanned();
    var c = { view: view, mode: mode || 'new', id: id || null, category: view === 'feedback' ? 'bug' : 'tip', title: '', body: '', busy: false, error: '' };
    if (mode === 'edit') {
      if (view === 'community' && state.detail && state.detail.post) {
        var p = state.detail.post;
        c.id = p.id; c.category = p.ui_category || p.category; c.title = p.title; c.body = stripTag(p.body);
      } else if (view === 'feedback') {
        var f = (state.feedback.items || []).filter(function (x) { return x.id === id; })[0];
        if (f) { c.id = f.id; c.category = f.category; c.title = f.title; c.body = f.body; }
      }
    } else if (prefill) {
      /* v2.62.0 — 성적표 1탭 공유: 술기명·점수·합격 배지가 담긴 초안 자동 입력 */
      if (prefill.category) c.category = prefill.category;
      if (prefill.title) c.title = String(prefill.title);
      if (prefill.body) c.body = String(prefill.body);
    }
    state.compose = c;
    paint();
    setTimeout(function () { var el = document.getElementById('cm-compose-title'); if (el) { try { el.focus(); } catch (e) {} } }, 60);
  }
  function composeFromDOM() {
    var c = state.compose; if (!c) return null;
    /* iOS Safari·한글 IME 입력에서 input 이벤트가 일부 누락돼도 항상 최신 입력값을 읽도록 DOM 값을 직접 반영 */
    var te = document.getElementById('cm-compose-title'), be = document.getElementById('cm-compose-body');
    if (te && typeof te.value === 'string') c.title = te.value;
    if (be && typeof be.value === 'string') c.body = be.value;
    return c;
  }
  function composeErrorState(c) {
    var t = String(c.title || '').trim(), b = String(c.body || '').trim();
    var msg = c.error || '';
    if (!msg) {
      var a = checkText(c.title || ''); if (!a.ok) msg = a.message;
      else { var bb = checkText(c.body || ''); if (!bb.ok) msg = bb.message; }
    }
    if (!msg && t.length && t.length < 2) msg = '제목은 2자 이상 입력해 주세요.';
    if (!msg && b.length && b.length < 2) msg = (c.view === 'feedback' ? '내용' : '본문') + '은 2자 이상 입력해 주세요.';
    return { msg: msg, ready: !c.busy && t.length >= 2 && b.length >= 2 && !msg, t: t, b: b };
  }
  function validateCompose() {
    var c = state.compose; if (!c) return;
    composeFromDOM();
    var res = composeErrorState(c);
    if (res.msg === '제목은 2자 이상 입력해 주세요.' && !String(c.title || '').trim()) res.msg = '';
    if (res.msg.indexOf('2자 이상') !== -1 && (c.title || '').trim().length === 0 && (c.body || '').trim().length === 0) res.msg = '';
    var msgEl = document.getElementById('cm-compose-msg');
    var btn = document.getElementById('cm-compose-submit');
    if (msgEl) { msgEl.textContent = res.msg; msgEl.hidden = !res.msg; }
    /* 버튼은 입력 중에도 항상 누를 수 있게 두고(disabled는 등록 중일 때만), 누르면 부족한 내용을 안내·포커스 */
    if (btn) btn.disabled = !!c.busy;
  }
  function showComposeError(msg, focusId) {
    var c = state.compose; if (!c) return;
    c.error = msg || '';
    var msgEl = document.getElementById('cm-compose-msg');
    if (msgEl) { msgEl.textContent = msg || ''; msgEl.hidden = !msg; try { if (msg) msgEl.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
    if (msg) toast(msg, 'err');
    if (focusId) { var el = document.getElementById(focusId); if (el) { try { el.focus(); } catch (e) {} } }
  }
  function submitCompose() {
    if (isGuest()) { guestLock('커뮤니티 글쓰기'); return; }
    var c = state.compose; if (!c || c.busy) return;
    composeFromDOM();
    var st = composeErrorState(c);
    var t = st.t, b = st.b;
    if (!c.category) { showComposeError('카테고리를 선택해 주세요.'); return; }
    if (t.length < 2) { showComposeError('제목은 2자 이상 입력해 주세요.', 'cm-compose-title'); return; }
    if (b.length < 2) { showComposeError((c.view === 'feedback' ? '내용' : '본문') + '은 2자 이상 입력해 주세요.', 'cm-compose-body'); return; }
    var a = checkText(c.title + ' ' + c.body);
    if (!a.ok) { showComposeError(a.message, 'cm-compose-body'); return; }
    /* v2.62.0 — 새 UI 카테고리(익명 고민·임상 팁 제보·성적표 인증)는 DB 기존 카테고리 + 본문 메타 태그로 안전하게 저장
       (community_posts.category CHECK(tip/exam/question) 및 community_create_post 화이트리스트를 건드리지 않는다) */
    var uiCat = c.category;
    var isFbCat = c.view === 'feedback';
    if (!isFbCat && CAT_MAP[uiCat]) {
      var markerLen = ('\n\n‹rnl:' + CAT_MAP[uiCat].tag + '›').length;
      if (b.length + markerLen > 5000) { showComposeError('본문은 ' + (5000 - markerLen) + '자 이하로 입력해 주세요.', 'cm-compose-body'); return; }
    }
    var dbCategory = isFbCat ? uiCat : dbCatOf(uiCat);
    var bodyParam = isFbCat ? b : withTag(b, uiCat);
    c.busy = true; c.error = '';
    var btn = document.getElementById('cm-compose-submit');
    var msgEl = document.getElementById('cm-compose-msg');
    if (msgEl) { msgEl.textContent = ''; msgEl.hidden = true; }
    if (btn) { btn.disabled = true; btn.textContent = '등록 중…'; }
    hideKeyboard();
    var isFb = c.view === 'feedback';
    var fn = c.mode === 'edit' ? (isFb ? 'feedback_update' : 'community_update_post') : (isFb ? 'feedback_create' : 'community_create_post');
    // community_create_post(p_category, p_title, p_body) / update(p_id, p_category, p_title, p_body) — feedback_create(p_category, p_title, p_body) / update(p_id, ...)
    var body = { p_category: dbCategory, p_title: t, p_body: bodyParam };
    if (c.mode === 'edit') body.p_id = c.id;
    var fail = function (msg) {
      var cc = state.compose; if (!cc) return;
      cc.busy = false; cc.error = msg;
      var b2 = document.getElementById('cm-compose-submit');
      if (b2) { b2.disabled = false; b2.textContent = (cc.mode === 'edit' ? '수정 저장' : (cc.view === 'feedback' ? '건의 등록' : '글 등록')); }
      showComposeError(msg);
    };
    rpc(fn, body).then(function (r) {
      var cc = state.compose; if (!cc) return;
      cc.busy = false;
      if (r && r.ok === false) { fail((r && r.message) || '등록하지 못했어요.'); return; }
      var newId = (r && (r.id || r.post_id)) || (typeof r === 'string' ? r : '') || c.id || '';
      state.compose = null;
      toast(c.mode === 'edit' ? '수정했어요.' : (isFb ? '건의를 등록했어요.' : '글을 등록했어요.'), 'ok');
      if (isFb) {
        state.feedback.loaded = false; state.feedback.openId = newId || state.feedback.openId;
        state.feedback.loading = false; loadFeedback(true);
        paint();
      } else if (state.detail && state.detail.id === c.id && c.mode === 'edit') {
        paint(); loadDetail(c.id); state.community.loaded = false; loadCommunity(true);
      } else {
        state.community.loaded = false; state.community.loading = false;
        if (state.detail) state.detail = null;
        paint(); loadCommunity(true);
      }
    }).catch(function (e) { fail(errMsg(e)); });
  }
  function openReport(targetType, targetId) {
    state.report = { targetType: targetType, targetId: targetId, reason: REPORT_REASONS[0], detail: '', busy: false, error: '' };
    paint();
  }
  function submitReport() {
    if (isGuest()) { guestLock('신고하기'); return; }
    var r = state.report; if (!r || r.busy) return;
    var radios = document.querySelectorAll('input[name="cm-report-reason"]');
    for (var i = 0; i < radios.length; i++) { if (radios[i].checked) { r.reason = radios[i].value; break; } }
    r.busy = true; r.error = '';
    paint();
    var reason = (r.reason || '기타') + (r.detail ? ' — ' + String(r.detail).trim() : '');
    rpc('community_report', { p_target_type: r.targetType, p_target_id: r.targetId, p_reason: reason }).then(function (res) {
      if (!state.report) return;
      if (!res || !res.ok) { state.report.busy = false; state.report.error = (res && res.message) || '신고하지 못했어요.'; paint(); return; }
      state.report = null; toast('신고가 접수됐어요. 운영진이 확인 후 조치할게요.', 'ok'); paint();
    }).catch(function (e) {
      if (!state.report) return;
      state.report.busy = false; state.report.error = errMsg(e); paint();
    });
  }
  function askConfirm(cfg) { state.confirm = cfg; paint(); }
  function doConfirmYes() {
    if (isGuest()) { guestLock('삭제'); return; }
    var c = state.confirm; if (!c || c.busy) return;
    c.busy = true; paint();
    var fn = c.fn, body = c.body;
    rpc(fn, body).then(function (res) {
      var cc = state.confirm; if (!cc) return;
      cc.busy = false;
      if (!res || !res.ok) { toast((res && res.message) || '처리하지 못했어요.', 'err'); state.confirm = null; paint(); return; }
      state.confirm = null;
      if (c.onDone) c.onDone();
      paint();
    }).catch(function (e) {
      var cc = state.confirm; if (cc) cc.busy = false;
      toast(errMsg(e), 'err'); state.confirm = null; paint();
    });
  }

  /* ── 이벤트 ── */
  var GUEST_LOCK_CM = {
    'compose': '커뮤니티 글쓰기', 'compose-cat': '커뮤니티 글쓰기', 'compose-submit': '커뮤니티 글쓰기',
    'comment-submit': '댓글 작성', 'like': '좋아요', 'report': '신고하기', 'report-submit': '신고하기',
    'edit-post': '게시글 수정', 'del-post': '게시글 삭제', 'del-comment': '댓글 삭제',
    'edit-feedback': '건의사항 수정', 'del-feedback': '건의사항 삭제', 'confirm-yes': '삭제',
    'poll-vote': '주간 투표'
  };
  /* v2.62.0 — 성적표 공통 버튼([data-rnl-share]) 클릭: 로그인 확인 후 #/community 글쓰기 초안 자동 입력 */
  document.addEventListener('click', function (e) {
    var sb = e.target && e.target.closest ? e.target.closest('[data-rnl-share]') : null;
    if (!sb) return;
    e.preventDefault();
    shareToCommunity(sb);
  });
  /* v2.62.0 — 스토리 인증샷 버튼([data-rnl-story]) 클릭: Canvas로 스토리 카드 PNG를 만들어 공유/저장 */
  document.addEventListener('click', function (e) {
    var stb = e.target && e.target.closest ? e.target.closest('[data-rnl-story]') : null;
    if (!stb) return;
    e.preventDefault();
    makeStoryFromBtn(stb);
  });
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-cm-act]') : null;
    if (!t) return;
    var act = t.getAttribute('data-cm-act');
    if (isGuest() && GUEST_LOCK_CM[act]) { guestLock(GUEST_LOCK_CM[act]); return; }
    if (act === 'sheet-backdrop') { if (e.target === t) { state.compose = null; state.confirm = null; state.report = null; paint(); } return; }
    if (act === 'sheet-close') { state.compose = null; state.confirm = null; state.report = null; paint(); return; }
    if (act === 'kb-hide') { hideKeyboard(); return; }
    if (act === 'compose') { openCompose(t.getAttribute('data-view') || state.view, 'new'); return; }
    if (act === 'compose-cat') {
      if (!state.compose) return;
      composeFromDOM();
      state.compose.category = t.getAttribute('data-cat') || state.compose.category;
      state.compose.error = '';
      paint(); return;
    }
    if (act === 'poll-vote') { votePoll(t.getAttribute('data-opt')); return; }
    if (act === 'poll-prev') { pollShift(-1); return; }
    if (act === 'poll-next') { pollShift(1); return; }
    if (act === 'compose-submit') { submitCompose(); return; }
    if (act === 'confirm-yes') { doConfirmYes(); return; }
    if (act === 'report') { openReport(t.getAttribute('data-target-type') || 'post', t.getAttribute('data-target-id') || ''); return; }
    if (act === 'report-submit') { submitReport(); return; }
    if (act === 'cat') {
      var view = t.getAttribute('data-view') || state.view;
      var cat = t.getAttribute('data-cat') || 'all';
      if (view === 'community') { if (state.community.category === cat) return; state.community.category = cat; state.community.loading = false; state.community.loaded = false; paint(); loadCommunity(true); }
      else { if (state.feedback.category === cat) return; state.feedback.category = cat; state.feedback.loading = false; state.feedback.loaded = false; paint(); loadFeedback(true); }
      return;
    }
    if (act === 'retry') {
      if ((t.getAttribute('data-view') || state.view) === 'community') { state.community.loaded = false; state.community.loading = false; loadCommunity(true); paint(); }
      else { state.feedback.loaded = false; state.feedback.loading = false; loadFeedback(true); paint(); }
      return;
    }
    if (act === 'open') { openDetail(t.getAttribute('data-id')); return; }
    if (act === 'back') { state.detail = null; paint(); if (!state.community.loaded) loadCommunity(true); window.scrollTo(0, 0); return; }
    if (act === 'like') { toggleLike(); return; }
    if (act === 'edit-post') { if (state.detail && state.detail.post) openCompose('community', 'edit'); return; }
    if (act === 'del-post') {
      if (!state.detail || !state.detail.post) return;
      askConfirm({ title: '글을 삭제할까요?', text: '삭제한 글은 되돌릴 수 없어요.', yes: '삭제', fn: 'community_delete_post', body: { p_id: state.detail.id }, onDone: function () { state.detail = null; state.community.loaded = false; state.community.loading = false; loadCommunity(true); toast('글을 삭제했어요.', 'ok'); } });
      return;
    }
    if (act === 'del-comment') {
      var cid = t.getAttribute('data-id');
      askConfirm({ title: '댓글을 삭제할까요?', text: '삭제한 댓글은 되돌릴 수 없어요.', yes: '삭제', fn: 'community_delete_comment', body: { p_comment_id: cid }, onDone: function () { if (state.detail) { loadDetail(state.detail.id); state.community.loaded = false; state.community.loading = false; } toast('댓글을 삭제했어요.', 'ok'); } });
      return;
    }
    if (act === 'comment-submit') { submitComment(); return; }
    if (act === 'fb-toggle') {
      var id = t.getAttribute('data-id');
      state.feedback.openId = state.feedback.openId === id ? null : id;
      paint(); return;
    }
    if (act === 'edit-feedback') { openCompose('feedback', 'edit', t.getAttribute('data-id')); return; }
    if (act === 'del-feedback') {
      var fid = t.getAttribute('data-id');
      askConfirm({ title: '건의사항을 삭제할까요?', text: '삭제한 건의는 되돌릴 수 없어요.', yes: '삭제', fn: 'feedback_delete', body: { p_id: fid }, onDone: function () { if (state.feedback.openId === fid) state.feedback.openId = null; state.feedback.loaded = false; state.feedback.loading = false; loadFeedback(true); toast('건의사항을 삭제했어요.', 'ok'); } });
      return;
    }
  });

  function openDetail(id) {
    if (!id) return;
    state.detail = { id: id, post: null, comments: [], loading: true, error: '', commentDraft: '', commentBusy: false, commentErr: '', likeBusy: false };
    state.view = 'community';
    paint();
    loadDetail(id);
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function toggleLike() {
    if (isGuest()) { guestLock('좋아요'); return; }
    var d = state.detail; if (!d || !d.post || d.likeBusy) return;
    d.likeBusy = true; paint();
    rpc('community_toggle_like', { p_post_id: d.id }).then(function (r) {
      var d2 = state.detail; if (!d2) return;
      d2.likeBusy = false;
      if (r && r.ok && d2.post) {
        d2.post.liked_by_me = !!r.liked; d2.post.like_count = r.like_count;
        // 목록의 같은 글도 즉시 반영
        (state.community.items || []).forEach(function (p) { if (p.id === d2.id) { p.liked_by_me = !!r.liked; p.like_count = r.like_count; } });
      } else if (r && r.message) { toast(r.message, 'err'); }
      paint();
    }).catch(function (e) { var d2 = state.detail; if (d2) d2.likeBusy = false; toast(errMsg(e), 'err'); paint(); });
  }
  function submitComment() {
    if (isGuest()) { guestLock('댓글 작성'); return; }
    var d = state.detail; if (!d || d.commentBusy) return;
    var body = String(d.commentDraft || '').trim();
    if (!body) { d.commentErr = '댓글을 입력해 주세요.'; paint(); return; }
    if (body.length > 1000) { d.commentErr = '댓글은 1000자 이하로 입력해 주세요.'; paint(); return; }
    var chk = checkText(body);
    if (!chk.ok) { d.commentErr = chk.message; paint(); return; }
    d.commentBusy = true; d.commentErr = '';
    paint();
    rpc('community_add_comment', { p_post_id: d.id, p_body: body }).then(function (r) {
      var d2 = state.detail; if (!d2) return;
      d2.commentBusy = false;
      if (r && r.ok) {
        d2.commentDraft = '';
        if (d2.post) { d2.post.comment_count = (d2.post.comment_count || 0) + 1; }
        (state.community.items || []).forEach(function (p) { if (p.id === d2.id) p.comment_count = (p.comment_count || 0) + 1; });
        paint(); loadDetail(d2.id);
      } else { d2.commentErr = (r && r.message) || '댓글을 등록하지 못했어요.'; paint(); }
    }).catch(function (e) { var d2 = state.detail; if (d2) { d2.commentBusy = false; d2.commentErr = errMsg(e); } paint(); });
  }

  function onFieldInput(e) {
    var f = e.target && e.target.getAttribute ? e.target.getAttribute('data-cm-field') : null;
    if (!f) return;
    if (isGuest() && f !== 'q') return;
    var v = e.target.value || '';
    if (f === 'q') {
      var view = e.target.getAttribute('data-view') || state.view;
      if (view === 'community') { state.community.q = v; } else { state.feedback.q = v; }
      clearTimeout(qTimer);
      qTimer = setTimeout(function () {
        if (view === 'community') { state.community.loading = false; loadCommunity(true); }
        else { state.feedback.loading = false; loadFeedback(true); }
      }, 320);
      return;
    }
    if (f === 'title' || f === 'body') {
      if (!state.compose) return;
      state.compose[f] = v; state.compose.error = '';
      validateCompose();
      return;
    }
    if (f === 'comment') {
      if (state.detail) { state.detail.commentDraft = v; if (state.detail.commentErr) { state.detail.commentErr = ''; var ee = document.getElementById('cm-comment-err'); if (ee) { ee.hidden = true; ee.textContent = ''; } } }
      return;
    }
    if (f === 'reportDetail') { if (state.report) state.report.detail = v; return; }
  }
  document.addEventListener('input', onFieldInput);
  document.addEventListener('keyup', function (e) { if (e.target && e.target.getAttribute && e.target.getAttribute('data-cm-field')) onFieldInput(e); });
  document.addEventListener('focusout', function (e) { if (e.target && e.target.getAttribute && e.target.getAttribute('data-cm-field')) onFieldInput(e); });
  document.addEventListener('compositionend', function (e) { if (e.target && e.target.getAttribute && e.target.getAttribute('data-cm-field') && state.compose) { syncFromDOM(true); } });
  document.addEventListener('change', function (e) {
    if (e.target && e.target.name === 'cm-report-reason' && state.report) state.report.reason = e.target.value;
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (state.compose || state.confirm || state.report) { state.compose = null; state.confirm = null; state.report = null; paint(); }
  });

  function syncFromDOM(force) {
    if (!state.compose) return;
    composeFromDOM();
    validateCompose();
    if (force) setTimeout(function () { if (state.compose) { composeFromDOM(); validateCompose(); } }, 60);
  }

  window.NS_COMMUNITY = {
    pageHTML: pageHTML,
    afterRender: afterRender,
    afterAppRender: afterAppRender,
    state: state,
    checkText: checkText,
    reload: function (view) { if (view === 'feedback') { state.feedback.loaded = false; state.feedback.loading = false; loadFeedback(true); } else { state.community.loaded = false; state.community.loading = false; loadCommunity(true); } },
    openDetail: openDetail,
    CAT_LABEL: CAT_LABEL,
    CAT_LIST: CAT_LIST,
    FB_CAT_LABEL: FB_CAT_LABEL,
    STATUS_LABEL: STATUS_LABEL,
    guestPreviewHTML: guestPreviewHTML,
    guestPreviewTitles: guestPreviewTitles,
    shareResult: shareToCommunity,
    _story: { build: buildStoryCanvas, dataFromBtn: storyDataFromBtn, make: makeStoryFromBtn, w: STORY_W, h: STORY_H },
    pollSets: POLL_SETS,
    pollWeekIdx: pollWeekIdx,
    _pollState: function () { return { idx: state.poll && state.poll.idx, week: pollWeekIdx(), votes: readPollVotes() }; },
    _uiCatOf: uiCatOf,
    _decorate: decoratePost,
    _flushPendingShare: flushPendingShare,
    _syncFromDOM: syncFromDOM,
    _checkNotif: checkNewPosts,
    _notif: function () { return { unread: state.notif.unread, latestAt: state.notif.latestAt, latestId: state.notif.latestId, seen: readSeen() }; },
    _markSeen: markSeen,
    _updateDot: updateDot
  };
})();
