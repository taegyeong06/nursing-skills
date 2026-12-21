/* Rnloom v2.2.0 — 지역별 병원 채용공고(#/jobs) · 관심 지역 공고 알람
   - v2.2.0: ‘지원하기 ↗’·공고 제목 원문 이동은 로그인 회원만 가능(게스트 DOM에는 외부 <a href> 미노출 → 버튼 + v1.2.2 게스트 잠금 모달). 게스트도 #/jobs 목록·필터·검색 둘러보기는 그대로 허용.
   - 공고 데이터: 같은 배포의 /api/jobs(Cloudflare Function) 또는 jobs-data.json(GitHub Pages)
     · GitHub Actions(scripts/jobs_collector.py)가 2시간마다 알리오 공공기관 채용정보에서 병원 간호직 공고를 수집·갱신
   - 알람 상태(DB profiles): job_alarm_enabled(켜짐) · job_alarm_consented(동의 이력 — 한 번 true가 되면 끄더라도 유지)
     · 미동의 회원이 켤 때: 설정 팝오버/공고 페이지 알람 설정창 모두 동의 팝업 → 동의해야 켜짐(consented=true)
     · 기동의 회원이 다시 켤 때: 어느 화면에서든 동의 팝업 없이 즉시 켜짐
     · 끌 때: 어느 화면에서든 항상 재차 확인 팝업(취소 시 유지 · 끄기 시 꺼짐)
   - 로컬 상태: localStorage 'ns.jobs.alert' = {enabled, consented, regions, unread, newIds, updatedAt} */
(function () {
  'use strict';

  var REGION_GROUPS = [
    { key: 'all', label: '전체', codes: [] },
    { key: 'seoul', label: '서울', codes: ['seoul'] },
    { key: 'gyeonggi', label: '경기', codes: ['gyeonggi'] },
    { key: 'incheon', label: '인천', codes: ['incheon'] },
    { key: 'busan', label: '부산', codes: ['busan'] },
    { key: 'daegu', label: '대구', codes: ['daegu'] },
    { key: 'daejeon_sejong', label: '대전/세종', codes: ['daejeon', 'sejong'] },
    { key: 'gwangju', label: '광주', codes: ['gwangju'] },
    { key: 'ulsan', label: '울산', codes: ['ulsan'] },
    { key: 'gangwon', label: '강원', codes: ['gangwon'] },
    { key: 'chungbuk', label: '충북', codes: ['chungbuk'] },
    { key: 'chungnam', label: '충남', codes: ['chungnam'] },
    { key: 'jeonbuk', label: '전북', codes: ['jeonbuk'] },
    { key: 'jeonnam', label: '전남', codes: ['jeonnam'] },
    { key: 'gyeongbuk', label: '경북', codes: ['gyeongbuk'] },
    { key: 'gyeongnam', label: '경남', codes: ['gyeongnam'] },
    { key: 'jeju', label: '제주', codes: ['jeju'] }
  ];
  var GROUP_BY_KEY = {};
  REGION_GROUPS.forEach(function (g) { GROUP_BY_KEY[g.key] = g; });
  var REGION_LABEL = { all: '전체 지역', seoul: '서울', gyeonggi: '경기', incheon: '인천', busan: '부산', daegu: '대구', daejeon: '대전', sejong: '세종', gwangju: '광주', ulsan: '울산', gangwon: '강원', chungbuk: '충북', chungnam: '충남', jeonbuk: '전북', jeonnam: '전남', gyeongbuk: '경북', gyeongnam: '경남', jeju: '제주' };
  var CAT_GROUPS = [
    { key: 'all', label: '전체' },
    { key: 'rn_new', label: '신규·예비 간호사' },
    { key: 'rn_exp', label: '경력 간호사' },
    { key: 'lpn', label: '간호조무사' }
  ];
  var LOCAL_KEY = 'ns.jobs.alert';

  var STATE = {
    feed: null, fetchedAt: 0, loading: null, error: '',
    region: 'all', cat: 'all', q: '',
    newIds: [], bannerCount: 0, seenHandled: false,
    modal: null, qT: null
  };
  var AL = { enabled: false, consented: false, regions: [], unread: 0, newIds: [], loaded: false, busy: false, err: '' };
  var _refreshing = null;
  var _booted = false;

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function AUTH() { return window.NS_AUTH || null; }
  function isGuestNow() { var A = AUTH(); return !(A && A.isAuthed && A.isAuthed()); }
  function toast(msg) { try { if (window.NS_FOOTER && NS_FOOTER.showToast) NS_FOOTER.showToast(msg); } catch (e) {} }

  /* ── 로컬 캐시 ── */
  function loadLocal() {
    try {
      var o = JSON.parse(localStorage.getItem(LOCAL_KEY) || 'null');
      if (o && typeof o === 'object') {
        AL.enabled = !!o.enabled;
        AL.consented = !!o.consented;
        AL.regions = Array.isArray(o.regions) ? o.regions.slice() : [];
        AL.unread = +o.unread || 0;
        AL.newIds = Array.isArray(o.newIds) ? o.newIds.slice() : [];
      }
    } catch (e) {}
  }
  function saveLocal() {
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify({ enabled: AL.enabled, consented: AL.consented, regions: AL.regions, unread: AL.unread, newIds: AL.newIds, updatedAt: Date.now() }));
    } catch (e) {}
  }
  function resetLocal() {
    AL.enabled = false; AL.consented = false; AL.regions = []; AL.unread = 0; AL.newIds = []; AL.loaded = false; AL.err = '';
    try { localStorage.removeItem(LOCAL_KEY); } catch (e) {}
  }

  /* ── 지역 표기 ── */
  function normalizeRegions(regs) {
    var out = [];
    (Array.isArray(regs) ? regs : []).forEach(function (r) {
      if (r === 'all') { if (out.indexOf('all') === -1) out.push('all'); return; }
      if (GROUP_BY_KEY[r]) { GROUP_BY_KEY[r].codes.forEach(function (c) { if (out.indexOf(c) === -1) out.push(c); }); return; }
      if (REGION_LABEL[r] && out.indexOf(r) === -1) out.push(r);
    });
    if (out.indexOf('all') !== -1) return ['all'];
    return out;
  }
  function regionText(regs) {
    var arr = Array.isArray(regs) ? regs : [];
    if (!arr.length || arr.indexOf('all') !== -1) return '전체 지역';
    var allCodes = REGION_GROUPS.filter(function (g) { return g.key !== 'all'; });
    var covered = allCodes.filter(function (g) { return g.codes.every(function (c) { return arr.indexOf(c) !== -1; }); });
    if (covered.length === allCodes.length) return '전국';
    return covered.map(function (g) { return g.label; }).join(' · ');
  }
  function regionsIntersect(jobRegs, groupCodes) {
    var jr = Array.isArray(jobRegs) ? jobRegs : [];
    if (!groupCodes || !groupCodes.length) return true;
    for (var i = 0; i < groupCodes.length; i++) if (jr.indexOf(groupCodes[i]) !== -1) return true;
    return false;
  }
  function isGroupSelected(g) {
    if (g.key === 'all') return !AL.regions.length || AL.regions.indexOf('all') !== -1;
    if (!AL.regions.length || AL.regions.indexOf('all') !== -1) return false;
    for (var i = 0; i < g.codes.length; i++) if (AL.regions.indexOf(g.codes[i]) === -1) return false;
    return true;
  }

  /* ── 서버(RPC) 동기화 ── */
  function applyServer(r) {
    if (!r || typeof r !== 'object') return;
    AL.enabled = !!r.enabled;
    AL.consented = !!r.consented;
    AL.regions = normalizeRegions(r.regions || []);
    AL.unread = +r.unread || 0;
    AL.newIds = Array.isArray(r.newIds) ? r.newIds.slice() : [];
    AL.loaded = true;
    AL.err = '';
    saveLocal();
    paintAll();
  }
  function maybeApplySignupConsent() {
    var A = AUTH();
    if (!A || !A.isAuthed || !A.isAuthed() || !A.rpc) return Promise.resolve();
    var u = (A.sessionUser && A.sessionUser()) || {};
    var meta = u.user_metadata || {};
    if (meta.job_alarm_consent !== true || AL.consented) return Promise.resolve();
    var regs = normalizeRegions(meta.job_alarm_regions && meta.job_alarm_regions.length ? meta.job_alarm_regions : ['all']);
    return A.rpc('job_alert_set', { p_enabled: true, p_regions: regs, p_consent: true }).then(function (r) { applyServer(r); });
  }
  function refreshAlert() {
    var A = AUTH();
    if (!A || !A.isAuthed || !A.isAuthed() || !A.rpc) { paintBadges(); return Promise.resolve(); }
    if (_refreshing) return _refreshing;
    _refreshing = A.rpc('job_alert_get', {}).then(function (r) {
      _refreshing = null;
      applyServer(r);
      return maybeApplySignupConsent();
    }).then(function () { paintAll(); }).catch(function () { _refreshing = null; });
    return _refreshing;
  }
  function ensureAlert() {
    if (isGuestNow()) return Promise.resolve();
    if (AL.loaded) return Promise.resolve();
    return refreshAlert();
  }
  function setAlarm(enabled, consent) {
    var A = AUTH();
    if (!A || !A.rpc) return Promise.resolve(false);
    if (AL.busy) return Promise.resolve(false);
    AL.busy = true;
    var regs = normalizeRegions(AL.regions.length ? AL.regions : ['all']);
    return A.rpc('job_alert_set', { p_enabled: !!enabled, p_regions: regs, p_consent: !!consent }).then(function (r) {
      AL.busy = false;
      applyServer(r);
      toast(enabled ? '관심 지역 병원 공고 알람을 켰어요' : '병원 공고 알람을 껐어요');
      return true;
    }).catch(function (e) {
      AL.busy = false;
      AL.err = (e && e.message) || 'error';
      toast('알람 설정을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.');
      paintAll();
      return false;
    });
  }
  function persistRegions(prev) {
    var A = AUTH();
    if (!A || !A.rpc) return;
    A.rpc('job_alert_set', { p_enabled: !!AL.enabled, p_regions: normalizeRegions(AL.regions), p_consent: false }).then(function (r) {
      applyServer(r);
    }).catch(function () {
      if (prev) AL.regions = prev;
      toast('관심 지역을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.');
      paintAll();
    });
  }

  /* ── 알람 동작(설정 팝오버 · 공고 페이지 알람 설정창 공용) ── */
  function guestNotice() {
    var A = AUTH();
    if (A && A.guestLock) A.guestLock('관심 지역 병원 공고 알림');
    else location.hash = '#/login';
  }
  /* v2.2.0 — 게스트가 지원하기·원문 보기를 누르면 외부 이동 대신 v1.2.2 게스트 잠금 모달 */
  function guestApplyNotice(feature) {
    var A = AUTH();
    if (A && A.guestLock) A.guestLock(feature || '병원 채용공고 지원하기');
    else location.hash = '#/login';
  }
  function findJob(id) {
    var jobs = (STATE.feed && STATE.feed.jobs) || [];
    for (var i = 0; i < jobs.length; i++) if (String(jobs[i].id) === String(id)) return jobs[i];
    return null;
  }
  function onToggle() {
    if (isGuestNow()) { guestNotice(); return; }
    if (AL.busy) return;
    if (AL.enabled) { openModal('disable'); return; }       /* 끌 때: 항상 재차 확인 팝업 */
    if (AL.consented) { setAlarm(true, false); return; }     /* 기동의: 팝업 없이 즉시 켜짐 */
    openModal('consent');                                     /* 미동의: 동의 팝업 */
  }
  function confirmConsent() {
    restoreAfterModal();
    setAlarm(true, true);
  }
  function confirmDisable() {
    restoreAfterModal();
    setAlarm(false, false);
  }
  function toggleRegion(groupKey) {
    if (isGuestNow()) { guestNotice(); return; }
    var g = GROUP_BY_KEY[groupKey];
    if (!g) return;
    var prev = AL.regions.slice();
    var next;
    if (g.key === 'all') { next = ['all']; }
    else {
      var cur = (!AL.regions.length || AL.regions.indexOf('all') !== -1) ? [] : AL.regions.slice();
      var has = g.codes.every(function (c) { return cur.indexOf(c) !== -1; });
      if (has) cur = cur.filter(function (c) { return g.codes.indexOf(c) === -1; });
      else cur = cur.concat(g.codes);
      next = cur.length ? cur : ['all'];
    }
    AL.regions = normalizeRegions(next);
    paintAll();
    persistRegions(prev);
  }

  /* ── 알림 문구/배지 ── */
  function statusText() {
    if (isGuestNow()) return '로그인 후 설정';
    if (AL.enabled) return '켜짐 · ' + regionText(AL.regions) + (AL.unread > 0 ? ' · 새 공고 ' + AL.unread + '건' : '');
    return '꺼짐' + (AL.regions.length ? ' · ' + regionText(AL.regions) : '');
  }
  function badgeText(n) { return n > 99 ? '99+' : String(n); }
  function paintBadges() {
    var els = document.querySelectorAll('[data-jobs-badge]');
    for (var i = 0; i < els.length; i++) {
      if (AL.unread > 0 && !isGuestNow()) { els[i].hidden = false; els[i].textContent = badgeText(AL.unread); }
      else { els[i].hidden = true; els[i].textContent = ''; }
    }
  }

  /* ── 공고 데이터 ── */
  function feedEndpoints() {
    var hn = '';
    try { hn = String(location.hostname || ''); } catch (e) {}
    var proto = '';
    try { proto = String(location.protocol || ''); } catch (e2) {}
    if (proto === 'file:' || /github\.io$/i.test(hn) || /^(localhost$|127\.|0\.0\.0\.0$|\[::1\]$)/i.test(hn)) return ['jobs-data.json', '/api/jobs'];
    return ['/api/jobs', 'jobs-data.json'];
  }
  function loadFeed(force) {
    if (STATE.loading) return STATE.loading;
    if (!force && STATE.feed && Date.now() - STATE.fetchedAt < 300000) { renderList(); return Promise.resolve(STATE.feed); }
    STATE.error = '';
    paintListLoading();
    var urls = feedEndpoints();
    function tryAt(i) {
      if (i >= urls.length) return Promise.reject(new Error('unavailable'));
      var url = urls[i] + (urls[i].indexOf('?') === -1 ? '?ts=' + Date.now() : '&ts=' + Date.now());
      return fetch(url, { cache: 'no-store' }).then(function (r) {
        if (!r.ok) throw new Error('http_' + r.status);
        return r.json();
      }).then(function (d) {
        if (!d || !Array.isArray(d.jobs)) throw new Error('bad_feed');
        STATE.feed = d; STATE.fetchedAt = Date.now();
        return d;
      }).catch(function () { return tryAt(i + 1); });
    }
    STATE.loading = tryAt(0).then(function (d) {
      STATE.loading = null; STATE.error = '';
      paintAll();
      return d;
    }).catch(function () {
      STATE.loading = null; STATE.error = '공고를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.';
      paintAll();
      return null;
    });
    return STATE.loading;
  }
  function todayKst() { return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10); }
  function ddayOf(deadline) {
    if (!deadline) return null;
    var t = todayKst();
    var a = Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10));
    var b = Date.UTC(+deadline.slice(0, 4), +deadline.slice(5, 7) - 1, +deadline.slice(8, 10));
    if (!isFinite(a) || !isFinite(b)) return null;
    return Math.round((b - a) / 86400000);
  }
  function ddayLabel(d) { return d == null ? '' : (d === 0 ? 'D-Day' : (d > 0 ? 'D-' + d : '마감')); }
  function roleText(tags) {
    tags = Array.isArray(tags) ? tags : [];
    var hasRn = tags.indexOf('rn') !== -1, isNew = tags.indexOf('rn_new') !== -1, isExp = tags.indexOf('rn_exp') !== -1, isLpn = tags.indexOf('lpn') !== -1;
    var parts = [];
    if (hasRn) parts.push(isNew && isExp ? '신규·경력 간호사' : (isNew ? '신규·예비 간호사' : (isExp ? '경력 간호사' : '간호사')));
    if (isLpn) parts.push('간호조무사');
    return parts.join(' · ') || '병원 채용';
  }
  function haystack(j) {
    return [j.title, j.hospital, j.org, (j.fields || []).join(' '), (j.regions || []).map(function (r) { return REGION_LABEL[r] || r; }).join(' ')].join(' ').toLowerCase();
  }
  function visibleJobs() {
    if (!STATE.feed) return [];
    var today = todayKst();
    var jobs = STATE.feed.jobs.filter(function (j) { return (j.deadline || '') >= today; });
    if (STATE.region !== 'all') {
      var g = GROUP_BY_KEY[STATE.region];
      if (g) jobs = jobs.filter(function (j) { return regionsIntersect(j.regions, g.codes); });
    }
    if (STATE.cat !== 'all') jobs = jobs.filter(function (j) { return (j.tags || []).indexOf(STATE.cat) !== -1; });
    var q = String(STATE.q || '').trim().toLowerCase();
    if (q) jobs = jobs.filter(function (j) { return haystack(j).indexOf(q) !== -1; });
    return jobs;
  }
  function fmtUpdated(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    var k = new Date(d.getTime() + 9 * 3600 * 1000);
    var hh = String(k.getUTCHours()).padStart(2, '0'), mm = String(k.getUTCMinutes()).padStart(2, '0');
    return (k.getUTCMonth() + 1) + '.' + k.getUTCDate() + ' ' + hh + ':' + mm;
  }
  function chipHTML(label, active, act, region) {
    return '<button type="button" class="job-chip' + (active ? ' on' : '') + '" role="tab" aria-selected="' + (active ? 'true' : 'false') + '" data-jobs-act="' + act + '" data-region="' + esc(region) + '">' + esc(label) + '</button>';
  }
  function regionChipsHTML() {
    return REGION_GROUPS.map(function (g) { return chipHTML(g.label, isGroupSelected(g), 'region', g.key); }).join('');
  }
  function signupChipsHTML() {
    return REGION_GROUPS.map(function (g) { return '<button type="button" class="job-chip" data-jobs-act="signup-region" data-region="' + esc(g.key) + '" aria-pressed="false">' + esc(g.label) + '</button>'; }).join('');
  }

  /* ── #/jobs 페이지 ── */
  function pageHTML() {
    var top = (window.NS_APP && window.NS_APP.topNavHTML) ? window.NS_APP.topNavHTML('') : '';
    return top +
      '<div class="page jobs-page" id="jobs-page">' +
        '<header class="skill-top jobs-top">' +
          '<a class="icon-btn back" href="#/" aria-label="홈으로">←</a>' +
          '<h2>병원 채용공고</h2>' +
          '<span class="top-space"></span>' +
        '</header>' +
        '<section class="jobs-hero" aria-label="병원 채용공고 요약">' +
          '<div class="jobs-hero-tx">' +
            '<span class="jobs-kicker">공공병원 · 국립대 · 보훈 · 적십자</span>' +
            '<h1>지역별 병원 채용공고</h1>' +
            '<p class="jobs-updated" id="jobs-updated">불러오는 중…</p>' +
          '</div>' +
          '<button type="button" class="jobs-alert-btn" id="jobs-alert-open" data-jobs-act="alert-open" aria-haspopup="dialog">' +
            '<span class="ja-ic" aria-hidden="true">🔔</span>' +
            '<span class="ja-tx"><b>관심 지역 알람</b><small id="jobs-alert-state">' + esc(statusText()) + '</small></span>' +
            '<span class="jobs-badge ja-dot" id="jobs-alert-dot" data-jobs-badge hidden></span>' +
          '</button>' +
        '</section>' +
        '<div class="jobs-new-banner" id="jobs-new-banner" role="status" hidden>' +
          '<span class="jnb-ic" aria-hidden="true">🔔</span>' +
          '<span class="jnb-tx" id="jobs-new-banner-tx"></span>' +
          '<button type="button" class="jnb-x" data-jobs-act="banner-hide" aria-label="알림 배너 닫기">확인</button>' +
        '</div>' +
        '<section class="jobs-filters" aria-label="공고 필터">' +
          '<div class="jobs-chips jobs-regions" id="jobs-region-chips" role="tablist" aria-label="지역 필터">' +
            REGION_GROUPS.map(function (g) { return chipHTML(g.label, STATE.region === g.key, 'jobs-region', g.key); }).join('') +
          '</div>' +
          '<div class="jobs-chips jobs-cats" id="jobs-cat-chips" role="tablist" aria-label="구분 · 경력 필터">' +
            CAT_GROUPS.map(function (g) { return chipHTML(g.label, STATE.cat === g.key, 'jobs-cat', g.key); }).join('') +
          '</div>' +
          '<label class="jobs-search" for="jobs-q"><span aria-hidden="true">🔍</span><input id="jobs-q" type="search" inputmode="search" autocomplete="off" placeholder="병원명 · 공고명 · 모집부문 검색" value="' + esc(STATE.q) + '" aria-label="병원명 · 공고명 검색"></label>' +
        '</section>' +
        '<p class="jobs-summary" id="jobs-summary" aria-live="polite"></p>' +
        '<div class="jobs-list" id="jobs-list"></div>' +
        '<p class="jobs-note">출처: 재정경제부 알리오(ALIO) 공공기관 채용정보 · 2시간마다 자동 업데이트 · 지원은 각 기관 공식 채용 시스템으로 연결돼요.</p>' +
      '</div>';
  }
  function cardHTML(j) {
    var d = ddayOf(j.deadline);
    var dd = ddayLabel(d);
    var isNew = STATE.newIds.indexOf(j.id) !== -1;
    var ddCls = d === 0 ? ' today' : (d != null && d <= 3 ? ' urgent' : '');
    var apply = j.applyUrl || j.url || '#/jobs';
    var url = j.url || apply;
    var guest = isGuestNow();
    /* v2.2.0 — 게스트에게는 외부 URL을 href로 노출하지 않는다(버튼 + 로그인 잠금 모달) */
    var lockBase = ' data-guest-lock="병원 채용공고 지원하기" data-jobs-act="job-apply" data-job-id="' + esc(j.id) + '"';
    var titleEl = guest
      ? '<button type="button" class="jc-title jc-title-btn" data-guest-lock="병원 채용공고 원문 보기" data-jobs-act="job-apply" data-job-id="' + esc(j.id) + '">' + esc(j.title || '') + '</button>'
      : '<a class="jc-title" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(j.title || '') + '</a>';
    var applyLabel = esc((j.hospital || '') + ' ' + (j.title || '') + ' 지원하기') + (guest ? '(로그인 필요)' : '');
    var applyEl = guest
      ? '<button type="button" class="jc-apply jc-apply-lock"' + lockBase + ' aria-label="' + applyLabel + '" aria-haspopup="dialog">지원하기 ↗</button>'
      : '<a class="jc-apply" href="' + esc(apply) + '" target="_blank" rel="noopener noreferrer" aria-label="' + applyLabel + '">지원하기 ↗</a>';
    return '<article class="job-card' + (isNew ? ' is-new' : '') + '" data-id="' + esc(j.id) + '">' +
      '<div class="jc-top">' +
        '<span class="jc-org">' + esc(j.hospital || j.org || '공공 의료기관') + '</span>' +
        (isNew ? '<span class="jc-new">NEW</span>' : '') +
        '<span class="jc-source">알리오</span>' +
      '</div>' +
      titleEl +
      '<div class="jc-meta">' +
        '<span class="jc-chip jc-region">' + esc(regionText(j.regions)) + '</span>' +
        '<span class="jc-chip">' + esc(roleText(j.tags)) + '</span>' +
        (j.employment ? '<span class="jc-chip">' + esc(j.employment) + '</span>' : '') +
      '</div>' +
      '<div class="jc-foot">' +
        '<span class="jc-dday' + ddCls + '">' + esc(dd || '마감일 확인') + '</span>' +
        applyEl +
      '</div>' +
    '</article>';
  }
  function paintListLoading() {
    var list = document.getElementById('jobs-list');
    if (list) list.innerHTML = '<div class="jobs-empty jobs-loading"><b>병원 채용공고를 불러오는 중…</b><span>공식 공공기관 채용정보에서 최신 공고를 확인하고 있어요</span></div>';
    var sum = document.getElementById('jobs-summary');
    if (sum) sum.textContent = '';
  }
  function paintListError() {
    var list = document.getElementById('jobs-list');
    if (list) list.innerHTML = '<div class="jobs-empty"><b>공고를 불러오지 못했어요</b><span>' + esc(STATE.error) + '</span><button type="button" class="btn primary sm" data-jobs-act="jobs-retry" id="jobs-retry">다시 시도</button></div>';
  }
  function renderList() {
    var list = document.getElementById('jobs-list');
    if (!list) return;
    if (!STATE.feed) {
      if (STATE.error) paintListError(); else if (!STATE.loading) paintListLoading();
      return;
    }
    var jobs = visibleJobs();
    var sum = document.getElementById('jobs-summary');
    var upd = document.getElementById('jobs-updated');
    if (upd) upd.textContent = (STATE.feed.updatedAt ? fmtUpdated(STATE.feed.updatedAt) : '방금') + ' · 진행 중 ' + STATE.feed.jobs.filter(function (j) { return (j.deadline || '') >= todayKst(); }).length + '건';
    if (sum) {
      var g = GROUP_BY_KEY[STATE.region] || GROUP_BY_KEY.all;
      var c = CAT_GROUPS.filter(function (x) { return x.key === STATE.cat; })[0] || CAT_GROUPS[0];
      sum.innerHTML = '<b>' + jobs.length + '</b>건 <span class="sep">·</span> ' + esc(g.label) + ' <span class="sep">·</span> ' + esc(c.label) + (String(STATE.q || '').trim() ? ' <span class="sep">·</span> “‘' + esc(String(STATE.q).trim()) + '” 검색' : '');
    }
    /* 필터 칩 상태 갱신 */
    var rch = document.querySelectorAll('#jobs-region-chips .job-chip');
    for (var i = 0; i < rch.length; i++) {
      var onR = rch[i].getAttribute('data-region') === STATE.region;
      rch[i].classList.toggle('on', onR); rch[i].setAttribute('aria-selected', onR ? 'true' : 'false');
    }
    var cch = document.querySelectorAll('#jobs-cat-chips .job-chip');
    for (var k = 0; k < cch.length; k++) {
      var onC = cch[k].getAttribute('data-region') === STATE.cat;
      cch[k].classList.toggle('on', onC); cch[k].setAttribute('aria-selected', onC ? 'true' : 'false');
    }
    if (!jobs.length) {
      var q = String(STATE.q || '').trim();
      var msg = q ? ('검색어 “' + esc(q) + '”에 맞는 진행 중 공고가 없어요.') : '이 조건의 진행 중인 공고가 아직 없어요.';
      list.innerHTML = '<div class="jobs-empty"><b>공고가 없어요</b><span>' + msg + '</span><button type="button" class="btn ghost sm" data-jobs-act="jobs-reset" id="jobs-reset">전체 공고 보기</button></div>';
    } else {
      list.innerHTML = jobs.map(cardHTML).join('');
    }
    paintJobsHero();
  }
  function paintJobsHero() {
    var st = document.getElementById('jobs-alert-state');
    if (st) st.textContent = statusText();
    var btn = document.getElementById('jobs-alert-open');
    if (btn) btn.classList.toggle('is-on', !!AL.enabled && !isGuestNow());
    var banner = document.getElementById('jobs-new-banner');
    var btx = document.getElementById('jobs-new-banner-tx');
    if (banner && btx) {
      if (STATE.bannerCount > 0) {
        banner.hidden = false;
        btx.textContent = '관심 지역 새 공고 ' + STATE.bannerCount + '건이 도착했어요' + (AL.enabled ? '' : ' (알람이 꺼져 있어요)');
      } else banner.hidden = true;
    }
    paintBadges();
  }

  /* ── 모달(동의 · 끄기 확인 · 관심 지역 알람 설정창) ── */
  function modalRoot() {
    var r = document.getElementById('jobs-modal-root');
    if (!r) { r = document.createElement('div'); r.id = 'jobs-modal-root'; document.body.appendChild(r); }
    return r;
  }
  function openModal(kind) {
    if (kind === 'consent' || kind === 'disable') STATE.modalPrev = (STATE.modal === 'alert') ? 'alert' : null;
    STATE.modal = kind;
    paintModal();
  }
  function closeModal() {
    if (!STATE.modal) return;
    STATE.modal = null;
    STATE.modalPrev = null;
    paintModal();
  }
  /* 동의/끄기 확인 팝업이 공고 페이지 알람 설정창 위에 떴다면 닫을 때 설정창으로 되돌아감 */
  function restoreAfterModal() {
    if (STATE.modalPrev) {
      STATE.modal = STATE.modalPrev;
      STATE.modalPrev = null;
      paintModal();
    } else closeModal();
  }
  function alertSheetHTML() {
    if (isGuestNow()) {
      return '<div class="jm-head"><h2 id="jobs-alert-modal-title">관심 지역 알람</h2><button type="button" class="icon-btn" data-jobs-act="modal-close" aria-label="닫기">×</button></div>' +
        '<div class="jm-body"><p class="jm-lead">로그인하면 관심 지역에 새 병원 공고가 올라올 때 <b>사이트 알림</b>과 <b>이메일</b>로 받아볼 수 있어요.</p><p class="jm-note">공고 목록은 로그인 없이도 둘러볼 수 있어요.</p></div>' +
        '<div class="jm-foot"><button type="button" class="btn ghost block" data-jobs-act="modal-close">닫기</button><button type="button" class="btn primary block" id="jobs-alert-login" data-jobs-act="alert-login">로그인하고 알람 받기</button></div>';
    }
    return '<div class="jm-head"><h2 id="jobs-alert-modal-title">관심 지역 알람</h2><button type="button" class="icon-btn" data-jobs-act="modal-close" aria-label="닫기">×</button></div>' +
      '<div class="jm-body">' +
        '<div class="jab-head"><span class="jab-ic" aria-hidden="true">🔔</span><span class="jab-tx"><b>병원 공고 알람</b><small id="jobs-modal-status">' + esc(statusText()) + '</small></span>' +
          '<button type="button" role="switch" class="job-switch' + (AL.enabled ? ' on' : '') + '" id="jobs-alert-switch" data-jobs-act="alert-toggle" aria-checked="' + (AL.enabled ? 'true' : 'false') + '" aria-label="병원 공고 알람 켜기/끄기"><span></span></button></div>' +
        '<div class="jm-lab">관심 지역 <small>여러 개 선택할 수 있어요</small></div>' +
        '<div class="jobs-chips jab-regions jobs-modal-regions" role="group" aria-label="관심 지역 선택">' + regionChipsHTML() + '</div>' +
        '<p class="jm-note">' + (AL.enabled ? '관심 지역에 새 공고가 올라오면 사이트 알림과 이메일로 알려드려요.' : '알람을 켜면 관심 지역에 새 공고가 올라올 때 사이트 알림과 이메일로 알려드려요.') + (AL.consented ? ' 수신 동의 이력이 저장되어 있어 다시 켤 때는 바로 켜져요.' : ' 켤 때 한 번 수신 동의를 받아요.') + '</p>' +
      '</div>' +
      '<div class="jm-foot"><button type="button" class="btn ghost block" data-jobs-act="modal-close">닫기</button></div>';
  }
  function consentModalHTML() {
    return '<div class="jm-head"><h2 id="jobs-consent-title">관심 지역 병원 채용 공고<br>알림 수신 동의</h2></div>' +
      '<div class="jm-body">' +
        '<p class="jm-lead"><b>[선택]</b> 관심 지역(<b>' + esc(regionText(AL.regions.length ? AL.regions : ['all'])) + '</b>)에 새 병원 채용 공고가 올라오면 <b>사이트 알림</b>과 <b>이메일</b>로 알려드려요.</p>' +
        '<ul class="jm-list">' +
          '<li>이용 항목: 이메일 주소, 관심 지역, 알림 수신 동의 여부·시각</li>' +
          '<li>이용 목적: 관심 지역 새 공고 알림 발송(사이트 알림·이메일)</li>' +
          '<li>보유 기간: 회원 탈퇴 시까지 (동의 이력은 알람을 꺼도 남아 다시 켤 때 동의를 다시 묻지 않아요)</li>' +
        '</ul>' +
        '<p class="jm-note">동의는 선택이며, 동의하지 않아도 회원가입과 모든 기능을 그대로 이용할 수 있어요. 알림은 설정에서 언제든 끌 수 있어요.</p>' +
      '</div>' +
      '<div class="jm-foot"><button type="button" class="btn ghost block" id="jobs-consent-cancel" data-jobs-act="consent-cancel">취소</button><button type="button" class="btn primary block" id="jobs-consent-confirm" data-jobs-act="consent-confirm">동의하고 알람 켜기</button></div>';
  }
  function disableModalHTML() {
    return '<div class="jm-head"><h2 id="jobs-disable-title">병원 공고 알람을 끌까요?</h2></div>' +
      '<div class="jm-body">' +
        '<p class="jm-lead">정말 공고 알람을 끄시겠어요?<br><b>관심 지역에 새 공고가 올라와도 알림을 받을 수 없습니다.</b></p>' +
        '<p class="jm-note">알림 수신 동의 이력은 남아 있어, 나중에 다시 켤 때는 동의 팝업 없이 바로 켜져요.</p>' +
      '</div>' +
      '<div class="jm-foot"><button type="button" class="btn ghost block" id="jobs-disable-cancel" data-jobs-act="disable-cancel">취소</button><button type="button" class="btn danger block" id="jobs-disable-confirm" data-jobs-act="disable-confirm">끄기</button></div>';
  }
  function paintModal() {
    var root = modalRoot();
    if (!STATE.modal) { root.innerHTML = ''; return; }
    var cls = 'jobs-modal-backdrop', inner = '', id = '';
    if (STATE.modal === 'alert') { id = 'jobs-alert-modal'; inner = alertSheetHTML(); }
    else if (STATE.modal === 'consent') { id = 'jobs-consent-modal'; inner = consentModalHTML(); cls += ' jm-top'; }
    else if (STATE.modal === 'disable') { id = 'jobs-disable-modal'; inner = disableModalHTML(); cls += ' jm-top'; }
    root.innerHTML = '<div class="' + cls + '" id="jobs-modal-backdrop" data-jobs-act="modal-backdrop"><div class="jobs-modal" role="dialog" aria-modal="true" aria-labelledby="' + id + '-title" id="' + id + '">' + inner + '</div></div>';
  }

  /* ── 설정 팝오버 블록 ── */
  function settingsBlockHTML() {
    var guest = isGuestNow();
    var html = '<div class="jab-head">' +
      '<span class="jab-ic" aria-hidden="true">🔔</span>' +
      '<span class="jab-tx"><b>병원 공고 알람</b><small id="sp-job-state">' + esc(statusText()) + '</small></span>' +
      (guest
        ? '<a class="btn sm jab-login" href="#/login" id="sp-job-login" data-act="settings-close">로그인</a>'
        : '<button type="button" role="switch" class="job-switch' + (AL.enabled ? ' on' : '') + '" id="sp-job-switch" data-jobs-act="alert-toggle" aria-checked="' + (AL.enabled ? 'true' : 'false') + '" aria-label="병원 공고 알람 켜기/끄기"><span></span></button>') +
      '</div>';
    if (guest) {
      html += '<p class="jab-note">로그인하면 관심 지역에 새 병원 공고가 올라올 때 사이트 알림과 이메일로 알려드려요.</p>';
      return html;
    }
    html += '<div class="jobs-chips jab-regions" role="group" aria-label="관심 지역 선택">' + regionChipsHTML() + '</div>';
    html += '<p class="jab-note">' + (AL.enabled ? '관심 지역 새 공고가 올라오면 사이트 알림과 이메일로 알려드려요.' : '알람을 켜면 관심 지역 새 공고를 사이트 알림과 이메일로 받아볼 수 있어요.') + '</p>';
    return html;
  }
  function refreshSettingsBox() {
    var box = document.getElementById('sp-job-alarm');
    if (box) box.innerHTML = settingsBlockHTML();
  }

  /* ── 전체 다시 그리기 ── */
  function paintAll() {
    paintBadges();
    refreshSettingsBox();
    if (document.getElementById('jobs-page')) { renderList(); }
    if (STATE.modal) paintModal();
  }

  /* ── 이벤트 ── */
  function toggleSignupChip(el) {
    var box = el.closest('#gate-job-chips');
    if (!box) return;
    var key = el.getAttribute('data-region');
    if (key === 'all') {
      var allOn = el.classList.contains('on');
      var chips = box.querySelectorAll('.job-chip');
      for (var i = 0; i < chips.length; i++) { chips[i].classList.remove('on'); chips[i].setAttribute('aria-pressed', 'false'); }
      if (!allOn) { el.classList.add('on'); el.setAttribute('aria-pressed', 'true'); }
      return;
    }
    var allChip = box.querySelector('.job-chip[data-region="all"]');
    if (allChip) { allChip.classList.remove('on'); allChip.setAttribute('aria-pressed', 'false'); }
    var on = !el.classList.contains('on');
    el.classList.toggle('on', on); el.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  function onDocClick(e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-jobs-act]') : null;
    if (!t) return;
    var act = t.getAttribute('data-jobs-act');
    if (act === 'job-apply') {
      /* 게스트: 로그인 잠금 모달만(외부 이동 없음) · 로그인 회원: 원문 공고 새 창 */
      if (isGuestNow()) { guestApplyNotice(t.getAttribute('data-guest-lock') || '병원 채용공고 지원하기'); return; }
      var jb = findJob(t.getAttribute('data-job-id') || '');
      var au = jb ? (jb.applyUrl || jb.url || '') : '';
      if (au) { try { window.open(au, '_blank', 'noopener'); } catch (eJ) {} }
      return;
    }
    if (act === 'region') { toggleRegion(t.getAttribute('data-region') || 'all'); return; }
    if (act === 'signup-region') { toggleSignupChip(t); return; }
    if (act === 'alert-toggle') { onToggle(); return; }
    if (act === 'alert-open') {
      if (isGuestNow()) { openModal('alert'); return; }
      ensureAlert().then(function () { openModal('alert'); });
      return;
    }
    if (act === 'modal-close') { closeModal(); return; }
    if (act === 'modal-backdrop') { if (e.target === t) closeModal(); return; }
    if (act === 'alert-login') { closeModal(); if (AUTH() && AUTH().ui) AUTH().ui.guestLock = null; location.hash = '#/login'; return; }
    if (act === 'consent-confirm') { confirmConsent(); return; }
    if (act === 'consent-cancel') { restoreAfterModal(); return; }
    if (act === 'disable-confirm') { confirmDisable(); return; }
    if (act === 'disable-cancel') { restoreAfterModal(); return; }
    if (act === 'jobs-region') { STATE.region = t.getAttribute('data-region') || 'all'; renderList(); return; }
    if (act === 'jobs-cat') { STATE.cat = t.getAttribute('data-region') || 'all'; renderList(); return; }
    if (act === 'jobs-reset') { STATE.region = 'all'; STATE.cat = 'all'; STATE.q = ''; var qi = document.getElementById('jobs-q'); if (qi) qi.value = ''; renderList(); return; }
    if (act === 'jobs-retry') { loadFeed(true); return; }
    if (act === 'banner-hide') { STATE.bannerCount = 0; paintJobsHero(); return; }
  }
  function onDocInput(e) {
    if (!e.target || e.target.id !== 'jobs-q') return;
    STATE.q = e.target.value || '';
    if (STATE.qT) clearTimeout(STATE.qT);
    STATE.qT = setTimeout(function () { STATE.qT = null; renderList(); }, 120);
  }
  function onDocChange(e) {
    if (e.target && e.target.id === 'gate-consent-job-alert') {
      var on = !!e.target.checked;
      var box = document.getElementById('gate-job-regions');
      if (box) box.hidden = !on;
      var A = AUTH(); if (A && A.ui) { A.ui.draft = A.ui.draft || {}; A.ui.draft.jobAlert = on; }
    }
  }
  function onDocKey(e) {
    if (e.key === 'Escape' && STATE.modal) { e.preventDefault(); closeModal(); }
  }
  function bind() {
    if (_booted) return; _booted = true;
    document.addEventListener('click', onDocClick);
    document.addEventListener('input', onDocInput);
    document.addEventListener('change', onDocChange);
    document.addEventListener('keydown', onDocKey);
  }

  /* ── 진입/로그인 훅 ── */
  function init() {
    bind();
    loadLocal();
    modalRoot();
    if (isGuestNow()) resetLocal(); else refreshAlert();
    paintBadges();
  }
  function onAuthChange() {
    if (isGuestNow()) {
      resetLocal();
      if (STATE.modal === 'consent' || STATE.modal === 'disable' || STATE.modal === 'alert') { /* keep */ }
      paintAll();
      return;
    }
    refreshAlert().then(function () { paintAll(); });
  }
  function afterRender() {
    if (!document.getElementById('jobs-page')) return;
    paintModal();
    if (!STATE.feed) loadFeed(); else renderList();
    var runUnread = function () {
      paintJobsHero();
      if (isGuestNow()) return;
      if (!STATE.seenHandled && AL.unread > 0) {
        STATE.seenHandled = true;
        STATE.newIds = AL.newIds.slice();
        STATE.bannerCount = AL.unread;
        renderList();
        var A = AUTH();
        if (A && A.rpc) {
          A.rpc('job_alert_mark_seen', {}).then(function () {
            AL.unread = 0; AL.newIds = []; saveLocal(); paintBadges(); paintJobsHero();
          }).catch(function () {});
        }
      }
    };
    if (isGuestNow()) { paintJobsHero(); return; }
    ensureAlert().then(runUnread);
  }

  function onRoute(view) {
    if (view !== 'jobs') {
      STATE.seenHandled = false;
      STATE.newIds = [];
      STATE.bannerCount = 0;
      if (STATE.modal) closeModal();
    }
  }

  window.NS_JOBS = {
    REGION_GROUPS: REGION_GROUPS,
    REGION_LABELS: REGION_LABEL,
    CAT_GROUPS: CAT_GROUPS,
    pageHTML: pageHTML,
    afterRender: afterRender,
    onRoute: onRoute,
    closeModals: closeModal,
    settingsBlockHTML: settingsBlockHTML,
    signupChipsHTML: signupChipsHTML,
    regionText: regionText,
    statusText: statusText,
    init: init,
    onAuthChange: onAuthChange,
    refreshAlert: refreshAlert,
    paintBadges: paintBadges,
    alertState: function () { return { enabled: AL.enabled, consented: AL.consented, regions: AL.regions.slice(), unread: AL.unread, loaded: AL.loaded }; },
    _debug: { STATE: STATE, AL: AL, loadFeed: loadFeed, applyServer: applyServer }
  };
})();
