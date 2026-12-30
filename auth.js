/* Rnloom v2.5.1 — Supabase Auth(REST) · 개인정보 보호법 동의 · 프로필/아바타 · 자동 로그인 · 학습데이터 동기화 · 인플루언서 일회용 코드 체험 로그인
   - 프론트엔드에는 anon(publishable) 공개 키만 사용합니다. service_role 키는 어디에도 없습니다.
   - 모든 요청은 HTTPS로 전송됩니다. */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://neruqmiadrzlacgfhnhj.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_GQztSXpmge0mDgb9KAdrIw_QF3fqJU-';
  var DUP_EMAIL_MSG = '이미 가입된 이메일입니다. 로그인 또는 비밀번호 재설정을 이용해 주세요.';
  var SESSION_KEY = 'ns.auth';
  var PROFILE_KEY = 'ns.profile';
  var AUTOLOGIN_KEY = 'ns.autologin';
  var CREDS_KEY = 'ns.influencer.creds';
  var AVATAR_BUCKET = 'avatars';
  var HOUR = 3600;

  var A = {
    session: null,
    profile: null,
    offline: false,
    initError: '',
    onChange: null,
    onStudyPulled: null,
    persist: true,
    banned: null,
    ui: { mode: 'login', error: '', notice: '', busy: false, showPrivacy: false, verifyEmail: '', verifyKind: '', autoLogin: true, avatarBusy: false, avatarMsg: '', avatarErr: '', emailMsg: '', emailExists: false, accountErr: '', accountMsg: '', accountBusy: false, guestLock: null, codeDraft: null },
    _refreshPromise: null
  };

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function emit() { if (typeof A.onChange === 'function') { try { A.onChange(); } catch (e) {} } }
  function readJSON(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function writeJSON(k, v) { try { if (v === null || v === undefined) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function readSessionJSON(k) { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function writeSessionJSON(k, v) { try { if (v === null || v === undefined) sessionStorage.removeItem(k); else sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function autoLoginPref() { try { return localStorage.getItem(AUTOLOGIN_KEY) !== '0'; } catch (e) { return true; } }
  function setAutoLoginPref(v) { try { localStorage.setItem(AUTOLOGIN_KEY, v ? '1' : '0'); } catch (e) {} }

  function redirectTo() {
    var u = location.origin + location.pathname;
    return u.replace(/\/index\.html$/, '/');
  }

  function networkError() {
    A.offline = true;
    var e = new Error('network');
    e.code = 'network';
    return e;
  }

  function api(path, opts) {
    opts = opts || {};
    var headers = Object.assign({ 'apikey': SUPABASE_ANON_KEY, 'Content-Type': 'application/json' }, opts.headers || {});
    if (opts.token) headers['Authorization'] = 'Bearer ' + opts.token;
    return fetch(SUPABASE_URL + path, { method: opts.method || 'GET', headers: headers, body: opts.body ? JSON.stringify(opts.body) : undefined })
      .then(function (res) {
        A.offline = false;
        return res.text().then(function (txt) {
          var data = null;
          try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
          if (!res.ok) {
            var err = new Error((data && (data.error_description || data.msg || data.message || data.error)) || ('HTTP ' + res.status));
            err.status = res.status; err.data = data; err.code = (data && (data.error_code || data.error)) || ('http_' + res.status);
            throw err;
          }
          return data;
        });
      })
      .catch(function (err) {
        if (err && err.status) throw err;
        throw networkError();
      });
  }

  /* 자동 로그인: 체크 시 localStorage(브라우저를 닫아도 유지), 해제 시 sessionStorage(탭을 닫으면 종료) */
  function saveSession(raw, persist) {
    if (!raw || !raw.access_token) return null;
    var now = Math.floor(Date.now() / 1000);
    var keep = (typeof persist === 'boolean') ? persist : A.persist;
    A.persist = keep;
    var prevUser = (A.session && A.session.user) || null;
    var s = {
      access_token: raw.access_token,
      refresh_token: raw.refresh_token || (A.session && A.session.refresh_token) || '',
      expires_at: raw.expires_at || (now + (raw.expires_in || HOUR)),
      user: raw.user || prevUser,
      persist: keep
    };
    A.session = s;
    if (keep) {
      writeJSON(SESSION_KEY, s);
      writeSessionJSON(SESSION_KEY, null);
      if (s.user) writeJSON(PROFILE_KEY, A.profile);
    } else {
      writeJSON(SESSION_KEY, null);
      writeSessionJSON(SESSION_KEY, s);
    }
    return s;
  }
  function clearSession() {
    A.session = null; A.profile = null;
    writeJSON(SESSION_KEY, null); writeJSON(PROFILE_KEY, null);
    writeSessionJSON(SESSION_KEY, null);
  }
  function tokenValid() { return !!(A.session && A.session.access_token && (A.session.expires_at || 0) > Math.floor(Date.now() / 1000) + 30); }

  function refreshSession() {
    if (!A.session || !A.session.refresh_token) return Promise.reject(new Error('no refresh token'));
    if (A._refreshPromise) return A._refreshPromise;
    var keep = !!A.persist;
    A._refreshPromise = api('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: A.session.refresh_token } })
      .then(function (d) { A._refreshPromise = null; if (!d || !d.access_token) throw new Error('refresh failed'); return saveSession(d, keep); })
      .catch(function (e) { A._refreshPromise = null; throw e; });
    return A._refreshPromise;
  }

  function ensureToken() {
    if (tokenValid()) return Promise.resolve(A.session.access_token);
    if (A.session && A.session.refresh_token) return refreshSession().then(function (s) { return s.access_token; });
    return Promise.reject(new Error('not authenticated'));
  }

  /* ── 프로필(수요조사 컬럼만 — 이메일 컬럼은 API 권한 자체가 없음) ── */
  var PROFILE_COLS = 'id,display_name,age,gender,affiliation_type,organization_name,school_id,school_name,avatar_url,grade,is_banned,ban_reason,survey_consent,privacy_agreed_at,created_at,study_data,job_alarm_enabled,job_alarm_consented,job_alarm_consented_at,job_alarm_regions';

  var PW_RULE_MSG = '비밀번호는 영문 대문자·소문자·특수문자를 모두 포함한 8자리 이상으로 정해 주세요.';
  var DUP_EMAIL_HINT = '이미 가입된 이메일입니다. 로그인하거나 비밀번호 재설정을 이용해 주세요.';
  function pwChecks(pw) {
    pw = String(pw || '');
    return { len: pw.length >= 8, upper: /[A-Z]/.test(pw), lower: /[a-z]/.test(pw), special: /[^A-Za-z0-9]/.test(pw) };
  }
  A.pwChecks = pwChecks;
  function pwRuleOk(pw) { var c = pwChecks(pw); return c.len && c.upper && c.lower && c.special; }
  A.pwRuleOk = pwRuleOk;

  function applyBanned(p) {
    if (!p || p.is_banned !== true) return false;
    A.banned = { reason: p.ban_reason || '', at: p.banned_at || null };
    return true;
  }
  function handleBanned() {
    if (!applyBanned(A.profile)) return false;
    clearSession();
    A.ui.mode = 'login'; A.ui.error = ''; A.ui.notice = '';
    return true;
  }
  /* Cloudflare Pages Functions /api/record-ip — GitHub Pages 등 미들웨어가 없으면 조용히 무시(no-op) */
  A.bannedMessage = function () {
    var r = (A.banned && A.banned.reason) ? String(A.banned.reason) : '';
    return '이용이 정지된 계정입니다.' + (r ? ' (사유: ' + r + ')' : '');
  };
  A.recordIp = function () {
    if (!A.session || !A.session.access_token) return Promise.resolve(null);
    /* GitHub Pages · 로컬 정적 서버에는 Edge 미들웨어(/api/record-ip)가 없으므로 네트워크 요청 없이 no-op */
    try {
      var hn = String(location.hostname || '');
      if (location.protocol === 'file:' || /github\.io$/i.test(hn) || /^(localhost|127\.|0\.0\.0\.0|\[::1\])/i.test(hn)) return Promise.resolve(null);
    } catch (e) { return Promise.resolve(null); }
    try {
      return fetch('/api/record-ip', { method: 'POST', headers: { 'Authorization': 'Bearer ' + A.session.access_token, 'Content-Type': 'application/json' }, body: '{}' })
        .then(function (r) { return r && r.ok ? r.json().catch(function () { return null; }) : null; })
        .catch(function () { return null; });
    } catch (e) { return Promise.resolve(null); }
  };
  A.checkEmail = function (email) {
    email = String(email || '').trim();
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) { A.ui.emailExists = false; A.ui.emailMsg = ''; return Promise.resolve(false); }
    return api('/rest/v1/rpc/check_email_exists', { method: 'POST', body: { p_email: email } })
      .then(function (v) {
        var exists = (v === true || v === 'true' || (v && v.exists === true));
        A.ui.emailExists = exists;
        A.ui.emailMsg = exists ? DUP_EMAIL_HINT : '';
        updateEmailMsgDom();
        return exists;
      }).catch(function () { return false; });
  };
  function updateEmailMsgDom() {
    var el = document.getElementById('gate-email-msg');
    if (!el) return;
    var msg = A.ui.emailMsg || '';
    el.textContent = msg;
    el.hidden = !msg;
  }
  A.updateEmailMsgDom = updateEmailMsgDom;

  function fetchProfile() {
    if (!A.session || !A.session.user || !A.session.user.id) return Promise.resolve(null);
    return ensureToken().then(function (tok) {
      return api('/rest/v1/profiles?select=' + PROFILE_COLS + '&id=eq.' + encodeURIComponent(A.session.user.id), { token: tok });
    }).then(function (rows) {
      var p = Array.isArray(rows) && rows.length ? rows[0] : null;
      A.profile = p;
      if (p && p.is_banned === true) A.banned = { reason: p.ban_reason || '', at: p.banned_at || null };
      if (A.persist) writeJSON(PROFILE_KEY, p); else writeJSON(PROFILE_KEY, null);
      return p;
    }).catch(function (e) { if (e && e.code === 'network') A.offline = true; return null; });
  }

  function patchProfile(patch) {
    if (!A.session || !A.session.user || !A.session.user.id) return Promise.resolve(null);
    return ensureToken().then(function (tok) {
      // 이메일 컬럼은 API 권한에서 제외되어 있으므로 return=minimal로 수정 후 다시 조회합니다.
      return api('/rest/v1/profiles?id=eq.' + encodeURIComponent(A.session.user.id), { method: 'PATCH', token: tok, body: patch, headers: { 'Prefer': 'return=minimal' } });
    }).then(function () { return fetchProfile(); });
  }

  /* 가입 시 metadata에 담아 둔 선택 정보를 profiles의 빈 항목에 채웁니다.
     (v1.0.0 버그 수정: handle_new_user 트리거가 빈 프로필 행을 먼저 만들기 때문에 첫 로그인 때도 비어 있는 항목을 채워야 합니다.) */
  function applySignupMeta() {
    if (!A.session || !A.session.user) return Promise.resolve();
    var meta = A.session.user.user_metadata || {};
    var p = A.profile || {};
    var patch = {};
    var mn = ['display_name', 'age', 'gender', 'affiliation_type', 'organization_name', 'school_id', 'school_name', 'grade'];
    mn.forEach(function (k) {
      var curEmpty = (p[k] === null || p[k] === undefined || p[k] === '');
      var mv = meta[k];
      if (curEmpty && mv !== null && mv !== undefined && mv !== '') patch[k] = mv;
    });
    if (!p.survey_consent && typeof meta.survey_consent === 'boolean' && meta.survey_consent) patch.survey_consent = true;
    if (!Object.keys(patch).length) return Promise.resolve();
    if (!A.profile) {
      // 프로필 행이 아예 없을 때는 본인 id로 새로 만듭니다.
      return ensureToken().then(function (tok) {
        return api('/rest/v1/profiles', { method: 'POST', token: tok, headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' }, body: Object.assign({ id: A.session.user.id }, patch) });
      }).then(function () { return fetchProfile(); }).catch(function () {});
    }
    return patchProfile(patch).then(function () { return fetchProfile(); }).catch(function () {});
  }

  function friendlyError(err) {
    var c = (err && (err.code || '')) + ' ' + (err && err.message || '');
    if (err && err.code === 'network') return '보안 서버(Supabase)에 연결하지 못했어요. 인터넷 연결을 확인하거나, Pickle 앱 미니앱 화면이라면 브라우저에서 rnloom.pages.dev 로 열어 주세요.';
    if (/invalid login credentials/i.test(c) || /invalid_credentials/i.test(c)) return '이메일 또는 비밀번호가 올바르지 않아요.';
    if (/email not confirmed/i.test(c) || /email_not_confirmed/i.test(c)) return '아직 이메일 인증이 끝나지 않았어요. 받은 편지함의 인증 메일을 눌러 주세요.';
    if (/user already registered/i.test(c) || /user_already_exists/i.test(c) || /email_exists/i.test(c)) return DUP_EMAIL_MSG;
    if (/over_email_send_rate_limit|rate limit/i.test(c)) return '인증 메일 발송 한도를 넘었어요. 이메일 서버의 시간당 발송 수가 적어요. 잠시 후 「인증 메일 다시 보내기」를 눌러 주세요.';
    if (/password should be at least|weak_password/i.test(c)) return PW_RULE_MSG;
    if (/unable to validate email|invalid email/i.test(c)) return '이메일 형식을 확인해 주세요.';
    return '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.' + (err && err.status ? ' (' + err.status + ')' : '');
  }

  /* ── 공개 메서드 ── */
  A.init = function () {
    A.offline = false; A.initError = '';
    A.ui.autoLogin = autoLoginPref();
    // 1) 이메일 인증 링크로 돌아온 토큰(#access_token=...) 처리
    var rawHash = (location.hash || '').replace(/^#/, '');
    if (/access_token=/.test(rawHash) && !/^\//.test(rawHash)) {
      var params = {};
      rawHash.split('&').forEach(function (kv) { var i = kv.indexOf('='); if (i > 0) params[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1)); });
      if (params.access_token) {
        var now = Math.floor(Date.now() / 1000);
        saveSession({ access_token: params.access_token, refresh_token: params.refresh_token, expires_at: now + (+params.expires_in || HOUR), user: null }, true);
        A._pendingTokenUser = true;
        try { history.replaceState(null, '', location.pathname + location.search + '#/'); } catch (e) { location.hash = '#/'; }
      }
    }
    if (/error=/.test(rawHash) && /access_token|error_description/.test(rawHash)) {
      A.ui.error = '이메일 인증 링크가 만료되었거나 이미 사용되었어요. 다시 로그인하거나 인증 메일을 다시 받아 주세요.';
      try { history.replaceState(null, '', location.pathname + location.search + '#/'); } catch (e) {}
    }
    // 자동 로그인: localStorage(유지) → sessionStorage(탭 유지) 순서로 세션을 찾습니다.
    var saved = readJSON(SESSION_KEY);
    if (saved && saved.access_token) {
      A.persist = true;
    } else {
      saved = readSessionJSON(SESSION_KEY);
      if (saved && saved.access_token) A.persist = false;
    }
    if (saved && saved.access_token) { A.session = saved; A.profile = A.persist ? readJSON(PROFILE_KEY) : null; }
    if (!A.session) return Promise.resolve(A.state());
    var p = tokenValid() ? Promise.resolve() : refreshSession().catch(function (e) { if (e && e.code === 'network') A.offline = true; else clearSession(); });
    return p.then(function () {
      if (!A.session) return A.state();
      // 토큰만 있고 user 정보가 없으면(인증 링크 직후) 사용자 정보를 조회합니다.
      if (!A.session.user || !A.session.user.id) {
        return ensureToken().then(function (tok) { return api('/auth/v1/user', { token: tok }); })
          .then(function (u) { if (u && u.id) { A.session.user = { id: u.id, email: u.email, user_metadata: u.user_metadata || {} }; writeJSON(SESSION_KEY, A.session); } })
          .catch(function (e) { if (e && e.code === 'network') A.offline = true; });
      }
      return fetchProfile();
    }).then(function () {
      if (handleBanned()) return null;
      A.recordIp();
      return applySignupMeta();
    }).then(function () { return A.pullStudy(); }).then(function () { if (typeof A.onStudyPulled === 'function') { try { A.onStudyPulled(); } catch (e) {} } return A.state(); });
  };

  A.state = function () { return { authed: !!A.session, session: A.session, profile: A.profile, offline: A.offline }; };
  A.isAuthed = function () { return !!A.session && !!A.session.access_token; };
  /* v2.53.0 — 관리자 이메일 스위치: 관리자 페이지·DB 함수/RLS 도 rnloom77@gmail.com 단일 관리자로 운영 */
  A.ADMIN_EMAIL = 'rnloom77@gmail.com';
  A.isAdmin = function () {
    var u = (A.session && A.session.user) || null;
    var email = String((u && u.email) || '').trim().toLowerCase();
    return !!email && email === A.ADMIN_EMAIL;
  };
  A.sessionUser = function () { return A.session ? A.session.user : null; };
  A.profileData = function () { return A.profile; };
  /* v1.2.2 — 비로그인 둘러보기(게스트) + 기능 잠금 */
  A.isGuest = function () { return !A.isAuthed(); };
  A.guestLock = function (feature) {
    A.ui.guestLock = { feature: String(feature == null ? '' : feature).slice(0, 60), at: Date.now() };
    emit();
  };
  A.closeGuestLock = function () {
    if (!A.ui.guestLock) return;
    A.ui.guestLock = null;
    emit();
  };
  /* 비로그인 둘러보기에서 공개 읽기 RPC(커뮤니티 목록 등)를 anon 키로만 호출 */
  A.anonRpc = function (fn, body) {
    return fetch(SUPABASE_URL + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { 'apikey': SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    }).then(function (res) {
      return res.text().then(function (txt) {
        var data = null;
        try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
        if (!res.ok) {
          var err = new Error((data && (data.message || data.error_description || data.msg || data.error)) || ('HTTP ' + res.status));
          err.status = res.status; err.data = data; err.code = (data && (data.error_code || data.error)) || ('http_' + res.status);
          throw err;
        }
        return data;
      });
    }).catch(function (err) {
      if (err && err.status) throw err;
      var e = new Error('network'); e.code = 'network';
      throw e;
    });
  };

  A.setMode = function (m) { A.ui.mode = (m === 'signup' || m === 'code') ? m : 'login'; A.ui.error = ''; A.ui.notice = ''; emit(); };
  A.openPrivacy = function () { A.ui.showPrivacy = true; emit(); };
  A.closePrivacy = function () { A.ui.showPrivacy = false; emit(); };

  A.signIn = function (email, password, autoLogin) {
    var keep = autoLogin !== false;
    A.ui.autoLogin = keep;
    setAutoLoginPref(keep);
    A.persist = keep;
    A.ui.busy = true; A.ui.error = ''; A.ui.notice = ''; emit();
    return api('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: email, password: password } })
      .then(function (d) {
        saveSession(d, keep); A.ui.busy = false; A.ui.error = ''; A.banned = null;
        return fetchProfile().then(function () {
          if (handleBanned()) return { ok: false, banned: true, error: A.bannedMessage() };
          A.recordIp();
          return applySignupMeta().then(function () { return A.pullStudy(); }).then(function () { if (typeof A.onStudyPulled === 'function') { try { A.onStudyPulled(); } catch (e) {} } return { ok: true }; });
        });
      })
      .catch(function (e) { A.ui.busy = false; A.ui.error = friendlyError(e); return { ok: false, error: A.ui.error }; });
  };

  A.signUp = function (email, password, meta) {
    A.ui.busy = true; A.ui.error = ''; A.ui.notice = ''; emit();
    return api('/auth/v1/signup?redirect_to=' + encodeURIComponent(redirectTo()), { method: 'POST', body: { email: email, password: password, data: meta || {} } })
      .then(function (d) {
        A.ui.busy = false;
        /* v1.0.0 — 중복 이메일 차단: Supabase는 보안상 이미 가입된 이메일에도 user.identities를 빈 배열로 돌려준다 */
        if (d && ((Array.isArray(d.identities) && d.identities.length === 0) || (d.user && Array.isArray(d.user.identities) && d.user.identities.length === 0) || d.error_code === 'user_already_exists' || d.msg === 'User already registered')) {
          A.ui.error = DUP_EMAIL_MSG;
          A.ui.notice = '';
          A.ui.emailMsg = DUP_EMAIL_HINT; A.ui.emailExists = true;
          emit();
          return { ok: false, error: DUP_EMAIL_MSG, duplicate: true };
        }
        if (d && d.session && d.session.access_token) {
          saveSession(d, A.ui.autoLogin !== false);
          return fetchProfile().then(function () { return applySignupMeta(); }).then(function () { return { ok: true, confirmed: true }; });
        }
        A.ui.mode = 'verify'; A.ui.verifyEmail = email; A.ui.verifyKind = 'signup'; A.ui.draft = null;
        A.ui.notice = '가입 신청이 접수됐어요. ' + email + ' 로 보낸 인증 메일을 눌러 본인 확인을 마치면 로그인됩니다.';
        return { ok: true, confirmed: false };
      })
      .catch(function (e) {
        A.ui.busy = false;
        var c = ((e && e.code) || '') + ' ' + ((e && e.message) || '');
        if (/user already registered|user_already_exists|email_exists/i.test(c)) { A.ui.error = DUP_EMAIL_MSG; A.ui.notice = ''; A.ui.emailMsg = DUP_EMAIL_HINT; A.ui.emailExists = true; return { ok: false, error: DUP_EMAIL_MSG, duplicate: true }; }
        A.ui.error = friendlyError(e);
        return { ok: false, error: A.ui.error };
      });
  };

  /* v2.5.1 — 인플루언서 일회용 초대 코드 체험 로그인 (코드 + 닉네임만 입력)
     · Supabase RPC influencer_redeem 이 정식 auth.users 계정을 만들고 코드를 1회 사용 처리합니다.
     · 받은 이메일·임시 비밀번호로 바로 정식 세션을 얻어 모든 기능을 동일하게 이용합니다.
     · 같은 브라우저에서는 발급받은 체험 자격을 ns.influencer.creds 에 기억해 두어, 로그아웃 후에도
       같은 코드·닉네임으로 다시 로그인할 수 있습니다(다른 기기에서는 1회 사용된 코드는 재사용 불가). */
  function influencerCreds() {
    var c = readJSON(CREDS_KEY);
    return (c && typeof c === 'object' && !Array.isArray(c)) ? c : {};
  }
  function normInflCode(v) {
    return String(v == null ? '' : v).toUpperCase().replace(/[^A-Z0-9]/g, '');
  }
  A.influencerCreds = influencerCreds;

  A.redeemInfluencer = function (code, nickname) {
    var rawCode = String(code == null ? '' : code).trim();
    var key = normInflCode(rawCode);
    var nick = String(nickname == null ? '' : nickname).replace(/\s+/g, ' ').trim();
    A.ui.codeDraft = { code: rawCode, nickname: nick };
    A.ui.error = ''; A.ui.notice = '';
    if (!key || key.length < 8) { A.ui.error = '초대(인플루언서) 코드를 입력해 주세요. (예: RNL-ABCD-EFGH)'; emit(); return Promise.resolve({ ok: false, error: A.ui.error }); }
    if (!nick) { A.ui.error = '닉네임을 입력해 주세요.'; emit(); return Promise.resolve({ ok: false, error: A.ui.error }); }
    if (nick.length > 20) { A.ui.error = '닉네임은 20자 이내로 입력해 주세요.'; emit(); return Promise.resolve({ ok: false, error: A.ui.error }); }
    if (window.NS_PROFANITY) { var pc = window.NS_PROFANITY.check(nick); if (!pc.ok) { A.ui.error = '닉네임: ' + pc.message; emit(); return Promise.resolve({ ok: false, error: A.ui.error }); } }

    var creds = influencerCreds();
    var saved = creds[key];
    A.ui.busy = true; A.ui.autoLogin = true; A.persist = true;
    setAutoLoginPref(true);
    emit();

    var prep;
    if (saved && saved.email && saved.password) {
      prep = Promise.resolve({ email: saved.email, password: saved.password, nickname: saved.nickname || nick, reused: true });
    } else {
      prep = A.anonRpc('influencer_redeem', { p_code: rawCode, p_nickname: nick }).then(function (r) {
        if (!r || r.ok !== true) {
          var ec = (r && r.error) || 'server_error';
          var msg = (r && r.message) || '코드를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.';
          if (ec === 'used') msg = '이미 사용된 일회용 코드예요. 코드는 한 번만 사용할 수 있고, 같은 브라우저에서 발급받았다면 로그아웃 후 같은 코드·닉네임으로 다시 로그인할 수 있어요. 다른 기기에서 사용했다면 운영진에게 새 코드를 요청해 주세요.';
          if (ec === 'not_found') msg = '존재하지 않는 초대 코드예요. 코드를 다시 확인해 주세요.';
          if (ec === 'revoked') msg = '회수된 초대 코드예요. 운영진에게 새 코드를 요청해 주세요.';
          if (ec === 'expired') msg = '만료된 초대 코드예요. 운영진에게 새 코드를 요청해 주세요.';
          if (ec === 'invalid_nickname' || ec === 'invalid_code') msg = (r && r.message) || msg;
          var e = new Error(msg); e.code = ec; e.userMessage = msg; throw e;
        }
        creds[key] = { email: r.email, password: r.password, nickname: r.nickname || nick, code: r.code || rawCode.toUpperCase(), at: Date.now() };
        writeJSON(CREDS_KEY, creds);
        return { email: r.email, password: r.password, nickname: r.nickname || nick, reused: false };
      });
    }

    return prep.then(function (c) {
      return api('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: c.email, password: c.password } }).then(function (d) {
        saveSession(d, true); A.ui.busy = false; A.ui.error = ''; A.banned = null; A.ui.mode = 'login'; A.ui.codeDraft = null;
        return fetchProfile().then(function () {
          if (handleBanned()) return { ok: false, banned: true, error: A.bannedMessage() };
          A.recordIp();
          return applySignupMeta().then(function () { return A.pullStudy(); }).then(function () {
            if (typeof A.onStudyPulled === 'function') { try { A.onStudyPulled(); } catch (e) {} }
            A.ui.notice = c.reused ? '체험 계정으로 다시 로그인했어요. 어서 오세요, ' + (c.nickname || nick) + ' 님!' : '체험 계정이 만들어졌어요! 어서 오세요, ' + (c.nickname || nick) + ' 님! 코드는 사용 완료 처리됐어요.';
            emit();
            return { ok: true, reused: !!c.reused, nickname: c.nickname || nick };
          });
        });
      }).catch(function (err) {
        if (err && err.status === 400 && creds[key]) { delete creds[key]; writeJSON(CREDS_KEY, creds); }
        A.ui.busy = false;
        A.ui.error = (err && err.userMessage) ? err.userMessage : friendlyError(err);
        emit();
        return { ok: false, error: A.ui.error };
      });
    }).catch(function (err) {
      A.ui.busy = false;
      A.ui.error = (err && err.userMessage) ? err.userMessage : friendlyError(err);
      emit();
      return { ok: false, error: A.ui.error };
    });
  };

  /* v1.0.0 — 비밀번호 재설정 메일 */
  A.recover = function (email) {
    email = (email || '').trim();
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) { A.ui.error = '이메일을 입력한 뒤 비밀번호 재설정을 눌러 주세요.'; emit(); return Promise.resolve({ ok: false }); }
    A.ui.busy = true; A.ui.error = ''; A.ui.notice = ''; emit();
    return api('/auth/v1/recover?redirect_to=' + encodeURIComponent(redirectTo()), { method: 'POST', body: { email: email } })
      .then(function () { A.ui.busy = false; A.ui.notice = '비밀번호 재설정 메일을 보냈어요. 받은편지함과 스팸함을 확인해 주세요.'; emit(); return { ok: true }; })
      .catch(function (e) { A.ui.busy = false; A.ui.error = friendlyError(e); emit(); return { ok: false, error: A.ui.error }; });
  };

  A.resend = function (email) {
    email = email || A.ui.verifyEmail;
    if (!email) { A.ui.error = '이메일 주소를 확인해 주세요.'; emit(); return Promise.resolve({ ok: false }); }
    A.ui.busy = true; A.ui.error = ''; emit();
    return api('/auth/v1/resend?redirect_to=' + encodeURIComponent(redirectTo()), { method: 'POST', body: { type: 'signup', email: email } })
      .then(function () { A.ui.busy = false; A.ui.notice = '인증 메일을 다시 보냈어요. 받은편지함과 스팸함을 확인해 주세요.'; A.ui.mode = 'verify'; A.ui.verifyEmail = email; return { ok: true }; })
      .catch(function (e) { A.ui.busy = false; A.ui.error = friendlyError(e); return { ok: false, error: A.ui.error }; });
  };

  A.logout = function () {
    var tok = A.session && tokenValid() ? A.session.access_token : null;
    var done = function () {
      try { Object.keys(sessionStorage).forEach(function (k) { if (k.indexOf('ns.') === 0) sessionStorage.removeItem(k); }); } catch (e) {}
      clearSession(); A.banned = null; A.ui.mode = 'login'; A.ui.error = ''; A.ui.notice = '로그아웃됐어요.'; emit();
    };
    if (!tok) { done(); return Promise.resolve(); }
    return api('/auth/v1/logout', { method: 'POST', token: tok }).catch(function () {}).then(done);
  };

  A.deleteAccount = function () {
    return ensureToken().then(function (tok) {
      // 프로필 사진(Storage)도 함께 정리합니다(실패해도 탈퇴는 계속).
      return deleteAvatarObjects(tok).catch(function () {}).then(function () {
        return api('/rest/v1/rpc/delete_my_account', { method: 'POST', token: tok, headers: { 'Prefer': 'return=minimal' }, body: {} });
      });
    }).then(function () {
      try {
        Object.keys(localStorage).forEach(function (k) { if (k.indexOf('ns.') === 0 && k !== AUTOLOGIN_KEY) localStorage.removeItem(k); });
      } catch (e) {}
      try {
        Object.keys(sessionStorage).forEach(function (k) { if (k.indexOf('ns.') === 0) sessionStorage.removeItem(k); });
      } catch (e) {}
      clearSession(); A.ui.mode = 'login'; A.ui.notice = '회원 탈퇴가 완료됐어요. 저장된 학습 기록과 프로필이 삭제됐습니다.'; A.ui.error = '';
      emit();
      return { ok: true };
    }).catch(function (e) { A.ui.error = friendlyError(e); emit(); return { ok: false, error: A.ui.error }; });
  };

  /* v10.6 — 저장 성공/실패를 호출한 쪽이 알 수 있게 결과 객체({ ok, profile | error })를 돌려줍니다.
     (기존에는 오류를 삼켜서 실패해도 화면이 조용히 닫히곤 했습니다.) */
  A.updateSurvey = function (patch) {
    if (!A.session || !A.session.user || !A.session.user.id) return Promise.resolve({ ok: false, error: '로그인이 필요해요.' });
    return ensureToken().then(function (tok) {
      return api('/rest/v1/profiles?id=eq.' + encodeURIComponent(A.session.user.id), { method: 'PATCH', token: tok, body: patch, headers: { 'Prefer': 'return=minimal' } });
    }).then(function () {
      return fetchProfile().then(function (p) { return { ok: true, profile: p }; });
    }).catch(function (e) {
      if (e && e.code === 'network') A.offline = true;
      return { ok: false, error: friendlyError(e) };
    });
  };
  A.fetchProfile = fetchProfile;

  /* ── 프로필 사진(아바타): 256×256 리사이즈(WebP/JPEG ≤ 80KB) → Supabase Storage avatars/{uid}/ ── */
  function avatarPathFromUrl(url) {
    if (!url) return '';
    var m = String(url).match(/\/storage\/v1\/object\/public\/avatars\/([^?]+)/);
    return m ? decodeURIComponent(m[1]) : '';
  }
  function deleteAvatarObjects(tok, paths) {
    if (!A.session || !A.session.user || !A.session.user.id) return Promise.resolve();
    var uid = A.session.user.id;
    var list = (paths && paths.length) ? paths.slice() : [];
    if (!list.length) {
      var cur = avatarPathFromUrl(A.profile && A.profile.avatar_url);
      if (cur) list = [cur];
    }
    if (!list.length) return Promise.resolve();
    return Promise.all(list.map(function (p) {
      if (!p || p.indexOf(uid + '/') !== 0) return null;
      return fetch(SUPABASE_URL + '/storage/v1/object/' + AVATAR_BUCKET + '/' + p, {
        method: 'DELETE', headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': 'Bearer ' + tok }
      }).catch(function () {});
    }));
  }
  function resizeAvatar(file) {
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\//.test(file.type || '')) { reject(new Error('이미지 파일만 올릴 수 있어요.')); return; }
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        try {
          var size = 256;
          var side = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
          var sx = ((img.naturalWidth || img.width) - side) / 2, sy = ((img.naturalHeight || img.height) - side) / 2;
          var cv = document.createElement('canvas'); cv.width = size; cv.height = size;
          var ctx = cv.getContext('2d');
          ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, size, size);
          ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
          URL.revokeObjectURL(url);
          var tries = [['image/webp', 0.82], ['image/webp', 0.65], ['image/webp', 0.5], ['image/jpeg', 0.72], ['image/jpeg', 0.5]];
          var idx = 0;
          function attempt() {
            var t = tries[idx] || tries[tries.length - 1];
            cv.toBlob(function (blob) {
              if (!blob) { reject(new Error('사진을 처리하지 못했어요.')); return; }
              if (blob.size > 80 * 1024 && idx < tries.length - 1) { idx++; attempt(); return; }
              resolve(blob);
            }, t[0], t[1]);
          }
          attempt();
        } catch (err) { URL.revokeObjectURL(url); reject(err); }
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('이미지를 읽지 못했어요.')); };
      img.src = url;
    });
  }
  A.uploadAvatar = function (file) {
    if (!A.session || !A.session.user || !A.session.user.id) return Promise.resolve({ ok: false, error: '로그인이 필요해요.' });
    A.ui.avatarBusy = true; A.ui.avatarMsg = ''; A.ui.avatarErr = ''; emit();
    var uid = A.session.user.id;
    return resizeAvatar(file).then(function (blob) {
      var type = blob.type || 'image/webp';
      var ext = type === 'image/png' ? 'png' : (type === 'image/jpeg' ? 'jpg' : 'webp');
      var path = uid + '/avatar.' + ext;
      var oldPath = avatarPathFromUrl(A.profile && A.profile.avatar_url);
      var oldToDelete = (oldPath && oldPath !== path) ? [oldPath] : [];
      return ensureToken().then(function (tok) {
        return deleteAvatarObjects(tok, oldToDelete).then(function () {
          return fetch(SUPABASE_URL + '/storage/v1/object/' + AVATAR_BUCKET + '/' + path, {
            method: 'POST',
            headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': 'Bearer ' + tok, 'Content-Type': type, 'x-upsert': 'true', 'cache-control': '3600' },
            body: blob
          }).then(function (res) {
            if (!res.ok) return res.text().then(function (t) { throw new Error('사진 업로드 실패 (' + res.status + ') ' + t.slice(0, 100)); });
            var url = SUPABASE_URL + '/storage/v1/object/public/' + AVATAR_BUCKET + '/' + path + '?v=' + Date.now();
            return patchProfile({ avatar_url: url });
          });
        });
      });
    }).then(function () {
      A.ui.avatarBusy = false; A.ui.avatarMsg = '프로필 사진을 저장했어요.'; emit(); return { ok: true };
    }).catch(function (e) {
      A.ui.avatarBusy = false; A.ui.avatarErr = (e && e.message) || '사진을 저장하지 못했어요.'; emit(); return { ok: false, error: A.ui.avatarErr };
    });
  };
  A.deleteAvatar = function () {
    if (!A.session || !A.session.user || !A.session.user.id) return Promise.resolve({ ok: false });
    A.ui.avatarBusy = true; A.ui.avatarMsg = ''; A.ui.avatarErr = ''; emit();
    return ensureToken().then(function (tok) {
      return deleteAvatarObjects(tok).then(function () { return patchProfile({ avatar_url: null }); });
    }).then(function () {
      A.ui.avatarBusy = false; A.ui.avatarMsg = '프로필 사진을 삭제했어요.'; emit(); return { ok: true };
    }).catch(function (e) {
      A.ui.avatarBusy = false; A.ui.avatarErr = (e && e.message) || '사진을 삭제하지 못했어요.'; emit(); return { ok: false };
    });
  };

  /* ── 학습 데이터 DB 동기화 (profiles.study_data) ──
     체크리스트·메모·취약카드·즐겨찾기·모의시험·단어장·이수시간·OSCE 등 모든 학습 키를 동기화합니다.
     브라우저 A에서 올린 진도가 브라우저 B(사파리·네이버 앱·새로고침)에서도 그대로 보이도록
     pull 시 서버 값을 합쳐 로컬에 쓰고, 모든 학습 키 변경 시 짧은 debounce로 서버에 저장합니다. */
  var STUDY_FIXED = { 'lpn.wrong': 1, 'lpn.hours': 1, 'lpn.stats': 1, 'lpn.mockHistory': 1, 'lpn.entries': 1, 'rn.wrong': 1, 'rn.stats': 1, 'rn.mockHistory': 1, 'nursing.clinical': 1, 'nursing.volunteer': 1, 'nursing.criteria': 1, 'nursing.targets': 1, 'nursing.pace': 1, 'nursing.grades': 1, 'nursing.tutorial': 1, 'nursing.myGrade': 1, 'nursing.mode': 1, 'nurse.shift': 1, 'nurse.sbar': 1, 'tts.stats': 1, 'days': 1, 'osce': 1, 'charting': 1, 'communitySeen': 1, 'terms.srs': 1, 'terms.custom': 1, 'nursing.sq': 1, 'clinical.tips': 1 };
  var STUDY_PREFIX = /^(check|memo|weak|fav|quiz|sim|score|lab)\.\d+$/;
  /* v10.7 — 체크리스트·취약카드·메모·즐겨찾기의 해제/삭제 tombstone 메타 키 */
  var STUDY_META_PREFIX = /^(checkmeta|weakmeta|memometa|favmeta)\.\d+$/;
  function isStudyKey(k) {
    if (!k || typeof k !== 'string') return false;
    if (STUDY_FIXED[k]) return true;
    return STUDY_PREFIX.test(k) || STUDY_META_PREFIX.test(k);
  }
  A.isStudyKey = isStudyKey;
  function localStudy() {
    var out = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var full = localStorage.key(i);
        if (!full || full.indexOf('ns.') !== 0) continue;
        var k = full.slice(3);
        if (!isStudyKey(k)) continue;
        var v = readJSON(full);
        if (v !== null && v !== undefined) out[k] = v;
      }
    } catch (e) {}
    return out;
  }
  function unionArr(a, b) {
    var seen = {}, out = [];
    [].concat(Array.isArray(b) ? b : [], Array.isArray(a) ? a : []).forEach(function (x) {
      var key = typeof x === 'object' ? JSON.stringify(x) : String(x);
      if (!seen[key]) { seen[key] = 1; out.push(x); }
    });
    return out;
  }
  function numMax(a, b) { return Math.max(typeof a === 'number' ? a : 0, typeof b === 'number' ? b : 0); }
  function minDefined(a, b) {
    if (a == null) return b == null ? null : b;
    if (b == null) return a;
    return Math.min(a, b);
  }
  function mergeBestLast(a, b) {
    if (!a || typeof a !== 'object') return b;
    if (!b || typeof b !== 'object') return a;
    var newer = ((a.at || 0) >= (b.at || 0)) ? a : b, older = newer === a ? b : a;
    var out = Object.assign({}, older, newer);
    out.best = numMax(a.best, b.best);
    if (typeof a.passCount === 'number' || typeof b.passCount === 'number') out.passCount = numMax(a.passCount, b.passCount);
    if (typeof a.runs === 'number' || typeof b.runs === 'number') out.runs = numMax(a.runs, b.runs);
    if (a.bestTimeSec != null || b.bestTimeSec != null) out.bestTimeSec = minDefined(a.bestTimeSec, b.bestTimeSec);
    out.at = Math.max(a.at || 0, b.at || 0);
    if (newer.comment && !older.comment) out.comment = newer.comment;
    return out;
  }
  function mergeStats(a, b) {
    var out = Object.assign({}, b || {}, a || {});
    var keys = {};
    [a, b].forEach(function (o) { if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { keys[k] = 1; }); });
    Object.keys(keys).forEach(function (k) {
      var va = a ? a[k] : undefined, vb = b ? b[k] : undefined;
      if (va && typeof va === 'object' && !Array.isArray(va)) {
        if (k === 'practice') out[k] = { answered: numMax(va.answered, vb && vb.answered), correct: numMax(va.correct, vb && vb.correct) };
        else out[k] = mergeStats(va, vb || {});
      } else if (typeof va === 'number' || typeof vb === 'number') {
        out[k] = numMax(va, vb);
      }
    });
    return out;
  }
  function mergeOsce(a, b) {
    if (!a || typeof a !== 'object') return b;
    if (!b || typeof b !== 'object') return a;
    var newer = ((a.at || 0) >= (b.at || 0)) ? a : b, older = newer === a ? b : a;
    var out = Object.assign({}, older, newer);
    out.best = numMax(a.best, b.best); out.runs = numMax(a.runs, b.runs); out.passCount = numMax(a.passCount, b.passCount);
    out.bestTimeSec = minDefined(a.bestTimeSec, b.bestTimeSec);
    out.at = Math.max(a.at || 0, b.at || 0);
    var hist = unionArr(a.history || [], b.history || []).sort(function (x, y) { return (y.at || 0) - (x.at || 0); }).slice(0, 12);
    out.history = hist;
    var by = {}; var keys = {};
    [a.bySkill || {}, b.bySkill || {}].forEach(function (o) { Object.keys(o).forEach(function (k) { keys[k] = 1; }); });
    Object.keys(keys).forEach(function (k) { by[k] = mergeBestLast((a.bySkill || {})[k], (b.bySkill || {})[k]); });
    out.bySkill = by;
    return out;
  }
  function mergeDays(a, b) {
    var out = {}; var keys = {};
    [a || {}, b || {}].forEach(function (o) { if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { keys[k] = 1; }); });
    Object.keys(keys).forEach(function (k) { out[k] = Math.max((a && a[k]) || 0, (b && b[k]) || 0); });
    return out;
  }
  function mergeSrs(a, b) {
    var out = Object.assign({}, b || {});
    Object.keys(a || {}).forEach(function (k) {
      var x = a[k], y = out[k];
      if (!y) { out[k] = x; return; }
      out[k] = ((x.last || 0) >= (y.last || 0)) ? x : y;
    });
    return out;
  }
  /* ── v10.7 — 해제/삭제 tombstone 병합 ──
     체크리스트(check)·취약카드(weak)·즐겨찾기(fav)·메모(memo)는 '해제/삭제'가 가능한데
     배열 합집합(union)으로만 합치면 해제한 항목이 다른 기기·서버 값과 합쳐지며 다시 살아납니다.
     항목별 마지막 의도를 <name>meta.<id> 에 { on|del, at } 로 기록해 두고,
     더 최신 타임스탬프의 의도가 이기게 합니다. 메타가 없는 예전 데이터는 예전처럼 합집합으로 합칩니다. */
  function metaEntry(meta, idx) {
    if (!meta || typeof meta !== 'object' || Array.isArray(meta)) return null;
    var e = meta[String(idx)];
    return (e && typeof e === 'object' && typeof e.at === 'number') ? e : null;
  }
  function mergeMetaMap(a, b) {
    var out = {};
    [b, a].forEach(function (m) {
      if (!m || typeof m !== 'object' || Array.isArray(m)) return;
      Object.keys(m).forEach(function (k) {
        var e = m[k];
        if (!e || typeof e !== 'object' || typeof e.at !== 'number') return;
        var cur = out[k];
        if (cur && cur.at > e.at) return;
        out[k] = (e.on !== undefined) ? { on: e.on === true, at: e.at } : { del: e.del === true, at: e.at };
      });
    });
    return out;
  }
  function mergeFavMeta(a, b) {
    var x = (a && typeof a === 'object' && typeof a.at === 'number') ? { on: a.on === true, at: a.at } : null;
    var y = (b && typeof b === 'object' && typeof b.at === 'number') ? { on: b.on === true, at: b.at } : null;
    if (!x) return y; if (!y) return x;
    return y.at > x.at ? y : x;
  }
  function mergeToggledList(lv, rv, lm, rm) {
    var la = Array.isArray(lv) ? lv : [], ra = Array.isArray(rv) ? rv : [];
    var seen = {};
    la.concat(ra).forEach(function (n) { if (typeof n === 'number') seen[String(n)] = 1; });
    if (lm && typeof lm === 'object') Object.keys(lm).forEach(function (k) { seen[String(k)] = 1; });
    if (rm && typeof rm === 'object') Object.keys(rm).forEach(function (k) { seen[String(k)] = 1; });
    var out = [];
    Object.keys(seen).forEach(function (k) {
      var idx = Number(k);
      if (!isFinite(idx) || Math.floor(idx) !== idx) return;
      var le = metaEntry(lm, idx), re = metaEntry(rm, idx);
      var inL = la.indexOf(idx) !== -1, inR = ra.indexOf(idx) !== -1;
      if (!le && !re) { if (inL || inR) out.push(idx); return; }
      var onAt = 0, offAt = 0;
      if (le) { if (le.on === false) offAt = Math.max(offAt, le.at); else onAt = Math.max(onAt, le.at); }
      if (re) { if (re.on === false) offAt = Math.max(offAt, re.at); else onAt = Math.max(onAt, re.at); }
      /* 타임스탬프 없는 예전 배열 값은 어떤 해제(tombstone)보다 오래된 것으로 봅니다. */
      if (onAt > offAt) out.push(idx);
    });
    out.sort(function (a, b) { return a - b; });
    return out;
  }
  function mergeMemoObj(a, b, am, bm) {
    var out = {};
    var keys = {};
    [a, b].forEach(function (o) { if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).forEach(function (k) { keys[k] = 1; }); });
    [am, bm].forEach(function (m) { if (m && typeof m === 'object' && !Array.isArray(m)) Object.keys(m).forEach(function (k) { keys[k] = 1; }); });
    Object.keys(keys).forEach(function (k) {
      var x = (a && typeof a === 'object') ? a[k] : undefined;
      var y = (b && typeof b === 'object') ? b[k] : undefined;
      var le = metaEntry(am, k), re = metaEntry(bm, k);
      if (!le && !re) {
        if (typeof x === 'string' && x) out[k] = x;
        else if (typeof y === 'string' && y) out[k] = y;
        return;
      }
      var delAt = 0, putAt = 0, putIsLocal = false;
      if (le) {
        if (le.on === false || le.del === true) delAt = Math.max(delAt, le.at);
        else if (le.at >= putAt) { putAt = le.at; putIsLocal = true; }
      }
      if (re) {
        if (re.on === false || re.del === true) delAt = Math.max(delAt, re.at);
        else if (re.at > putAt) { putAt = re.at; putIsLocal = false; }
      }
      if (putAt > delAt) {
        var val = putIsLocal ? x : y;
        if (typeof val !== 'string' || !val) val = putIsLocal ? y : x;
        if (typeof val === 'string' && val) out[k] = val;
      }
    });
    return out;
  }
  function mergeEntryList(a, b) {
    var map = {};
    function put(arr) {
      (Array.isArray(arr) ? arr : []).forEach(function (e) {
        if (!e || !e.id) return;
        var prev = map[e.id];
        if (!prev) { map[e.id] = e; return; }
        var prevDel = !!prev.del, eDel = !!e.del;
        if (prevDel || eDel) map[e.id] = ((e.delAt || 0) >= (prev.delAt || 0)) ? e : prev;
        else map[e.id] = ((e.upd || e.at || 0) >= (prev.upd || prev.at || 0)) ? e : prev;
      });
    }
    put(b); put(a);
    var out = Object.keys(map).map(function (k) { return map[k]; });
    out.sort(function (x, y) { return String(x.date || '').localeCompare(String(y.date || '')) || ((x.at || 0) - (y.at || 0)); });
    return out.slice(-2000); /* v2.60.1 — 주 단위 일괄 등록(최대 366일)에도 기존 기록이 잘리지 않게 상한 확대 */
  }
  function newerObj(a, b) {
    var ta = a && a.updatedAt ? a.updatedAt : 0, tb = b && b.updatedAt ? b.updatedAt : 0;
    if (!a) return b; if (!b) return a;
    return ta >= tb ? a : b;
  }
  function mergeStudy(local, remote) {
    var out = Object.assign({}, local);
    if (!remote || typeof remote !== 'object') return out;
    Object.keys(remote).forEach(function (k) {
      var rv = remote[k], lv = out[k];
      if ((k === 'lpn.wrong' || k === 'rn.wrong') && rv && typeof rv === 'object') {
        var merged = Object.assign({}, rv, lv || {});
        Object.keys(rv).forEach(function (id) { if (!lv || !lv[id]) merged[id] = rv[id]; });
        Object.keys(lv || {}).forEach(function (id) { merged[id] = mergeBestLast(lv[id], rv[id]); });
        out[k] = merged;
      } else if (k === 'lpn.hours' && rv && typeof rv === 'object') {
        if (!out['lpn.entries'] && !remote['lpn.entries']) {
          var lh = lv || {};
          out[k] = { theory: numMax(lh.theory, rv.theory), practice: numMax(lh.practice, rv.practice), hospital: numMax(lh.hospital, rv.hospital) };
        } else if (lv === undefined) out[k] = rv;
      } else if (k === 'lpn.entries' || k === 'nursing.clinical' || k === 'nursing.volunteer') {
        out[k] = mergeEntryList(lv, rv);
      } else if (k === 'nursing.pace') {
        /* 실시간 이수시간 카운터(기간·기이수·모드)는 updatedAt이 더 최신인 쪽을 유지 */
        out[k] = newerObj(lv, rv);
      } else if (k === 'nursing.criteria' || k === 'nursing.targets') {
        /* 기준·목표는 updatedAt이 더 최신인 쪽(되돌리기 tombstone 포함)이 이김 */
        out[k] = newerObj(lv, rv);
      } else if (k === 'nursing.mode' || k === 'nurse.shift' || k === 'nurse.sbar') {
        /* 학생/간호사 모드 · 근무표/수당 · SBAR/루틴은 updatedAt이 더 최신인 쪽이 이김 */
        out[k] = newerObj(lv, rv);
      } else if (k === 'nursing.grades' || k === 'nursing.tutorial' || k === 'nursing.myGrade' || k === 'tts.stats') {
        if (typeof rv === 'object' && rv && !Array.isArray(rv) && lv && typeof lv === 'object' && !Array.isArray(lv)) out[k] = mergeStats(lv, rv);
        else out[k] = newerObj(lv, rv);
      } else if (k === 'lpn.stats' || k === 'rn.stats') {
        out[k] = mergeStats(lv, rv);
      } else if (k === 'lpn.mockHistory' || k === 'rn.mockHistory') {
        var arr = unionArr(lv, rv); arr.sort(function (x, y) { return (x.at || 0) - (y.at || 0); });
        out[k] = arr.slice(-30);
      } else if (k === 'days') {
        out[k] = mergeDays(lv, rv);
      } else if (k === 'osce') {
        out[k] = mergeOsce(lv, rv);
      } else if (k === 'terms.srs') {
        out[k] = mergeSrs(lv, rv);
      } else if (k === 'terms.custom') {
        var seen = {}, list = [];
        (Array.isArray(rv) ? rv : []).concat(Array.isArray(lv) ? lv : []).forEach(function (x) {
          var id = x && (x.id || JSON.stringify(x)); if (!id || seen[id]) return; seen[id] = 1; list.push(x);
        });
        out[k] = list;
      } else if (k.indexOf('checkmeta.') === 0 || k.indexOf('weakmeta.') === 0 || k.indexOf('memometa.') === 0) {
        out[k] = mergeMetaMap(lv, rv);
      } else if (k.indexOf('favmeta.') === 0) {
        out[k] = mergeFavMeta(lv, rv);
      } else if (k.indexOf('check.') === 0 || k.indexOf('weak.') === 0) {
        var tMetaKey = (k.indexOf('check.') === 0 ? 'checkmeta.' : 'weakmeta.') + k.split('.')[1];
        out[k] = mergeToggledList(lv, rv, local[tMetaKey], remote[tMetaKey]);
      } else if (k.indexOf('memo.') === 0) {
        var mId = k.split('.')[1];
        out[k] = mergeMemoObj(lv, rv, local['memometa.' + mId], remote['memometa.' + mId]);
      } else if (k.indexOf('fav.') === 0) {
        var fId = k.split('.')[1];
        var fm = mergeFavMeta(local['favmeta.' + fId], remote['favmeta.' + fId]);
        if (fm) out[k] = fm.on === true;
        else out[k] = (lv === true || rv === true) ? true : (lv !== undefined ? lv : rv);
      } else if (k === 'clinical.tips' && rv && typeof rv === 'object') {
        /* v2.53.0 — 임상 현장 팁 도움돼요: 팁별 최신 at(토글 시각)이 이김 */
        var lh2 = (lv && lv.helpful) || {}, rh2 = (rv && rv.helpful) || {}, mh2 = {};
        Object.keys(rh2).forEach(function (id) { mh2[id] = rh2[id]; });
        Object.keys(lh2).forEach(function (id) { if (!mh2[id] || (lh2[id] && lh2[id].at || 0) >= (mh2[id] && mh2[id].at || 0)) mh2[id] = lh2[id]; });
        out[k] = { v: 1, helpful: mh2 };
      } else if (k.indexOf('quiz.') === 0 || k.indexOf('sim.') === 0 || k.indexOf('score.') === 0 || k.indexOf('lab.') === 0) {
        out[k] = mergeBestLast(lv, rv);
      } else if (Array.isArray(rv)) {
        var arr2 = unionArr(lv, rv).sort(function (a, b) { return ((a && a.at) || 0) - ((b && b.at) || 0); });
        out[k] = arr2.slice(-60);
      } else if (lv === undefined) {
        out[k] = rv;
      }
    });
    return out;
  }
  A.mergeStudy = mergeStudy;
  A._pulling = false; A._pulled = false; A._dirty = false;
  A.pullStudy = function () {
    if (!A.session) return Promise.resolve();
    A._pulling = true;
    return fetchProfile().then(function (p) {
      var remote = p && p.study_data;
      var local = localStudy();
      var hadLocal = Object.keys(local).length > 0;
      if (remote && typeof remote === 'object') {
        var merged = mergeStudy(local, remote);
        Object.keys(merged).forEach(function (k) { if (isStudyKey(k)) writeJSON('ns.' + k, merged[k]); });
      }
      A._pulling = false; A._pulled = true;
      // 로컬에만 있던 진도(빠른 새로고침 전에 저장된 것 포함)가 있으면 서버로 합쳐 올립니다.
      if (hadLocal || A._dirty) { A._dirty = false; if (A._unsynced || hadLocal) A.scheduleSync(); }
      try { window.dispatchEvent(new CustomEvent('ns:study-pulled')); } catch (e) {}
    }).catch(function () { A._pulling = false; A._pulled = true; });
  };
  var pushTimer = null;
  var syncSeq = 0;
  function mergeThenPatch(tok) {
    var uid = encodeURIComponent(A.session.user.id);
    // 최신 서버 study_data를 먼저 읽어 합친 뒤 저장합니다(다른 브라우저의 최신 진도를 덮어쓰지 않음).
    return api('/rest/v1/profiles?select=study_data&id=eq.' + uid, { token: tok }).then(function (rows) {
      var remote = (Array.isArray(rows) && rows[0]) ? rows[0].study_data : null;
      var local = localStudy();
      var merged = (remote && typeof remote === 'object') ? mergeStudy(local, remote) : local;
      Object.keys(merged).forEach(function (k) { if (isStudyKey(k)) writeJSON('ns.' + k, merged[k]); });
      return api('/rest/v1/profiles?id=eq.' + uid, { method: 'PATCH', token: tok, headers: { 'Prefer': 'return=minimal' }, body: { study_data: merged } });
    }).then(function () { return true; }).catch(function () { return false; });
  }
  function pushNow(force) {
    if (!A.session || !A.session.user) return;
    if (!force && !A._unsynced) return;
    var mySeq = A._syncSeq || 0;
    ensureToken().then(function (tok) {
      return mergeThenPatch(tok);
    }).then(function (ok) {
      if (ok && (A._syncSeq || 0) === mySeq) A._unsynced = false;
    }).catch(function () {});
  }
  A.scheduleSync = function () {
    if (!A.session) return;
    A._unsynced = true; A._syncSeq = (A._syncSeq || 0) + 1;
    if (A._pulling || !A._pulled) { A._dirty = true; return; }
    clearTimeout(pushTimer);
    pushTimer = setTimeout(function () {
      var seq = A._syncSeq;
      ensureToken().then(function (tok) { return mergeThenPatch(tok); }).then(function (ok) {
        if (ok && A._syncSeq === seq) A._unsynced = false;
      }).catch(function () {});
    }, 350);
  };
  A.flushSync = function () { clearTimeout(pushTimer); pushNow(true); };
  window.addEventListener('pagehide', function () { if (A.session && A._unsynced) pushNow(false); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && A.session && A._unsynced) pushNow(false); });

  A.friendlyError = friendlyError;

  /* ── 화면: 회원가입 게이트 · 개인정보 처리방침 ── */
  /* v1.0.0 첫 출시 — 직업 여부 · 현재 소속 구분(필수)
     · 회원가입 선택지: 간호학과 재학 중 / 간호학과 졸업자 / 현직 간호사 / 간호조무사 과정·준비생 / 간호학과 입학 준비생 / 기타
     · hospital_staff 는 기존 가입자 호환용(레거시) 라벨로만 유지합니다. */
  var AFF = [
    ['', '선택 안 함'],
    ['nursing_student', '간호학과 재학 중'],
    ['grad', '간호학과 졸업자'],
    ['rn_nurse', '현직 간호사'],
    ['lpn_prep', '간호조무사 과정·준비생'],
    ['highschool_prep', '간호학과 입학 준비생'],
    ['other', '기타'],
    ['hospital_staff', '병원 취업(현직 · 기존)']
  ];
  var AFF_SIGNUP = AFF.filter(function (x) { return x[0] && x[0] !== 'hospital_staff'; });
  A.affLabel = function (v) { for (var i = 0; i < AFF.length; i++) if (AFF[i][0] === (v || '')) return AFF[i][1]; return '선택 안 함'; };
  A.genderLabel = function (v) { return v === 'female' ? '여성' : v === 'male' ? '남성' : '선택 안 함'; };
  A.AFF = AFF;
  A.AFF_SIGNUP = AFF_SIGNUP;
  /* 현재 소속 구분으로 기본 모드를 정합니다 — 현직 간호사(및 기존 병원 취업)는 간호사 모드, 그 외는 학생 모드 */
  A.defaultModeFor = function (aff) { return (aff === 'rn_nurse' || aff === 'hospital_staff') ? 'nurse' : 'student'; };
  A.affEditOptions = function (cur) {
    return AFF.filter(function (x) { return x[0] && (x[0] !== 'hospital_staff' || cur === 'hospital_staff'); });
  };
  var MY_GRADES = [['', '선택 안 함'], ['1', '1학년'], ['2', '2학년'], ['3', '3학년'], ['4', '4학년'], ['other', '졸업·수험생·기타']];
  A.MY_GRADES = MY_GRADES;
  A.myGradeLabel = function (v) { for (var i = 0; i < MY_GRADES.length; i++) if (MY_GRADES[i][0] === (v || '')) return MY_GRADES[i][1]; return '미선택'; };

  /* ── v1.0.0 학교 검색 선택 (window.NS_SCHOOLS 31개교 + 기타 직접 입력) ── */
  A.schools = function () { var arr = window.NS_SCHOOLS; return Array.isArray(arr) ? arr : []; };
  A.schoolById = function (id) {
    var arr = A.schools();
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  };
  A.schoolLabel = function (p) {
    p = p || {};
    if (p.school_id && p.school_id !== 'other') { var s = A.schoolById(p.school_id); if (s) return s.name; }
    if (p.school_name) return p.school_name;
    return p.organization_name || '';
  };
  A.schoolResultsHTML = function (query, selectedId) {
    var q = String(query || '').replace(/\s+/g, '').toLowerCase();
    var arr = A.schools().filter(function (s) {
      if (!q) return true;
      return (s.name + ' ' + (s.region || '')).replace(/\s+/g, '').toLowerCase().indexOf(q) !== -1;
    });
    var html = arr.map(function (s) {
      return '<button type="button" class="school-opt' + (selectedId === s.id ? ' on' : '') + '" role="option" data-school-pick="' + esc(s.id) + '" data-school-name="' + esc(s.name) + '"><b>' + esc(s.name) + '</b><small>' + esc(s.region || '') + '</small></button>';
    }).join('');
    if (!arr.length) html = '<p class="school-none">일치하는 학교가 없어요. 아래 <b>기타 (직접 입력)</b>을 눌러 학교 이름을 적어 주세요.</p>';
    html += '<button type="button" class="school-opt other' + (selectedId === 'other' ? ' on' : '') + '" role="option" data-school-pick="other" data-school-name=""><b>기타 (직접 입력)</b><small>목록에 없는 학교는 이름을 직접 적어요</small></button>';
    return html;
  };
  A.schoolPickerHTML = function (prefix, cur, opts) {
    opts = opts || {};
    cur = cur || {};
    var sid = cur.id || '';
    var sname = cur.name || '';
    var isOther = sid === 'other';
    var hasSel = !!sid;
    var schoolLbl = opts.label || '학교';
    var reqLabel = opts.required ? ('<span class="school-label">' + schoolLbl + ' <em class="req">필수</em></span>') : '<span class="school-label">' + schoolLbl + ' <em class="opt">선택</em></span>';
    var hint = opts.hint || '임상실습 이수시간은 전국 공통 1,080시간 고정이고, 봉사시간·핵심술기 기준은 학교마다 달라요. 본인 학교를 선택하면 목표가 자동으로 맞춰집니다. (선택 사항)';
    var emptyTxt = opts.emptyText || (opts.required ? '아직 선택하지 않았어요 (필수)' : '아직 선택하지 않았어요 (전국 공통 기준 적용)');
    return '<div class="school-field gate-full" data-school-root="' + esc(prefix) + '" data-school-empty="' + esc(emptyTxt) + '"' + (opts.required ? ' data-school-required="1"' : '') + '>' +
      reqLabel +
      '<p class="school-hint">' + esc(hint) + '</p>' +
      '<div class="school-picker">' +
        '<input type="hidden" id="' + esc(prefix) + '-school-id" data-school-id value="' + esc(sid) + '">' +
        '<input type="hidden" id="' + esc(opts.nameInputId || (prefix + '-school-name')) + '" data-school-name value="' + esc(isOther ? '' : sname) + '">' +
        '<div class="school-selected' + (hasSel ? ' on' : '') + '" data-school-selected>' + (hasSel ? ('<b>✓ ' + esc(isOther ? (sname || '기타 (직접 입력)') : sname) + '</b><button type="button" class="school-clear" data-school-clear aria-label="학교 선택 지우기">✕</button>') : '<span>' + emptyTxt + '</span>') + '</div>' +
        '<input id="' + esc(prefix) + '-school-search" data-school-search type="text" class="school-search" autocomplete="off" placeholder="학교 이름 검색 (예: 백석, 충북, 서울)" value="" aria-label="학교 검색" inputmode="search">' +
        '<div class="school-results" id="' + esc(prefix) + '-school-results" data-school-results role="listbox" hidden></div>' +
        '<input id="' + esc(prefix) + '-school-custom" data-school-custom type="text" class="school-custom" maxlength="60" autocomplete="off" placeholder="학교 이름 직접 입력 (예: 길동간호대학교)" value="' + esc(isOther ? sname : '') + '"' + (isOther ? '' : ' hidden') + ' aria-label="학교 이름 직접 입력">' +
      '</div>' +
    '</div>';
  };
  A.readSchoolPicker = function (prefix) {
    var root = document.querySelector('[data-school-root="' + prefix + '"]');
    if (!root) return { school_id: '', school_name: '' };
    var idEl = root.querySelector('[data-school-id]');
    var nameEl = root.querySelector('[data-school-name]');
    var customEl = root.querySelector('[data-school-custom]');
    var id = idEl ? idEl.value : '';
    var name = nameEl ? nameEl.value : '';
    if (id === 'other') name = customEl ? customEl.value.trim() : '';
    else if (id) { var s = A.schoolById(id); if (s) name = s.name; }
    else name = '';
    return { school_id: id || '', school_name: name || '' };
  };
  A.setSchoolSelection = function (prefix, id, name) {
    var root = document.querySelector('[data-school-root="' + prefix + '"]');
    if (!root) return;
    var idEl = root.querySelector('[data-school-id]');
    var nameEl = root.querySelector('[data-school-name]');
    var customEl = root.querySelector('[data-school-custom]');
    var selEl = root.querySelector('[data-school-selected]');
    var resEl = root.querySelector('[data-school-results]');
    var searchEl = root.querySelector('[data-school-search]');
    var s = id && id !== 'other' ? A.schoolById(id) : null;
    var disp = id === 'other' ? '' : (s ? s.name : (name || ''));
    if (idEl) idEl.value = id || '';
    if (nameEl) nameEl.value = disp;
    if (customEl) {
      if (id === 'other') { customEl.hidden = false; if (name != null && name !== '') customEl.value = name; }
      else { customEl.hidden = true; customEl.value = ''; }
    }
    if (selEl) {
      if (id) selEl.innerHTML = '<b>✓ ' + esc(id === 'other' ? '기타 (직접 입력)' : disp) + '</b><button type="button" class="school-clear" data-school-clear aria-label="학교 선택 지우기">✕</button>';
      else selEl.innerHTML = '<span>' + (root.getAttribute('data-school-empty') || (root.getAttribute('data-school-required') === '1' ? '아직 선택하지 않았어요 (필수)' : '아직 선택하지 않았어요 (전국 공통 기준 적용)')) + '</span>';
      selEl.className = 'school-selected' + (id ? ' on' : '');
    }
    if (resEl) { resEl.hidden = true; resEl.innerHTML = ''; }
    if (searchEl) searchEl.value = '';
    if (id === 'other' && customEl) { try { customEl.focus(); } catch (e) {} }
  };

  /* 개인정보 처리방침 본문 — 회원가입 모달(auth)과 전용 페이지(#/privacy)에서 함께 사용 */
  /* 회원가입 폼 — 직업 여부 · 소속 구분에 따라 학년·학교 필수 표시를 즉시 갱신 */
  A.syncSignupAffUI = function (aff) {
    var selAff = document.getElementById('gate-affiliation');
    if (aff == null) aff = selAff ? selAff.value : '';
    var isStu = aff === 'nursing_student';
    var gradeLabel = document.getElementById('gate-grade-label');
    if (gradeLabel) gradeLabel.innerHTML = '본인 학년 ' + (isStu ? '<em class="req">필수</em>' : '<em class="opt">선택</em> <small class="gate-opt-inline">(재학생만 필수)</small>');
    var gradeSel = document.getElementById('gate-grade');
    if (gradeSel) { if (isStu) gradeSel.setAttribute('required', 'required'); else gradeSel.removeAttribute('required'); }
    var root = document.querySelector('[data-school-root="gate"]');
    if (root) {
      if (isStu) root.setAttribute('data-school-required', '1'); else root.removeAttribute('data-school-required');
      var lab = root.querySelector('.school-label');
      if (lab) lab.innerHTML = isStu ? '학교 <em class="req">필수</em>' : '학교 · 소속 <em class="opt">선택</em>';
      var idEl = root.querySelector('[data-school-id]');
      var curId = idEl ? idEl.value : '';
      var emptyTxt = isStu ? '아직 선택하지 않았어요 (필수)' : '아직 선택하지 않았어요 (선택 사항)';
      root.setAttribute('data-school-empty', emptyTxt);
      var selEl = root.querySelector('[data-school-selected]');
      if (selEl && !curId) { selEl.innerHTML = '<span>' + emptyTxt + '</span>'; selEl.className = 'school-selected'; }
    }
    var hint = document.getElementById('gate-aff-hint');
    if (hint) {
      hint.textContent = isStu
        ? '간호학과 재학 중을 선택하면 학년(1~4학년)과 학교를 모두 선택해야 해요. (필수)'
        : (aff ? '학년과 학교·소속은 선택 사항이에요. 학교를 선택하면 본인 학교 기준(봉사시간·핵심술기)이 자동으로 적용돼요.' : '직업 여부 · 현재 소속 구분은 필수예요. 간호학과 재학 중을 고르면 학년과 학교가 필수, 그 외에는 선택 사항이에요.');
    }
  };

  A.privacyBodyHTML = function () {
    return '<p class="pv-lead">Rnloom(Nursing Skills & OSCE Studio · 간호술·OSCE·국가시험 통합 실습, 이하 "서비스")는 「개인정보 보호법」 제15조(개인정보의 수집·이용), 제22조(동의를 받는 방법), 제30조(개인정보 처리방침의 수립 및 공개)에 따라 아래와 같이 개인정보를 처리합니다.</p>' +
        '<h3>1. 개인정보의 처리 목적 (제15조)</h3>' +
        '<ul><li><b>필수 항목</b> — 이메일·비밀번호: 회원 식별, 로그인, 본인 확인(이메일 인증), 서비스 제공 및 계정 관리.</li>' +
        '<li><b>필수 항목(가입 시)</b> — 직업 여부·현재 소속 구분(간호학과 재학 중 · 간호학과 졸업자 · 현직 간호사 · 간호조무사 과정·준비생 · 간호학과 입학 준비생 · 기타): 학생/현직 간호사 모드 기본 설정, 연령대·진로·소속 분포 통계 및 서비스 개선에 이용합니다. <b>간호학과 재학 중</b>을 선택한 경우에는 <b>학년(1~4학년)과 학교</b>가 필수이며, 그 외의 경우 학교·학년은 선택 항목입니다. 학교를 선택하면 본인 학교의 임상실습·봉사시간·핵심술기 기준이 자동 적용됩니다.</li>' +
        '<li><b>선택 항목(동의 시에만 입력)</b> — 이름(또는 닉네임), 나이, 성별, 프로필 사진(아바타): 이용자 연령대·진로·소속 분포를 바탕으로 <b>간호학과·간호조무사 맞춤 학습 기능, 난이도 구성, 신규 콘텐츠 우선순위 등 서비스 개선</b> 목적으로만 이용합니다. 선택 항목은 동의한 경우에만 입력하며, 동의하지 않으면 입력하지 않고 가입할 수 있습니다.</li>' +
        '<li><b>선택 동의(관심 지역 병원 채용공고 알림)</b> — 회원가입 화면 또는 설정의 병원 공고 알람에서 <b>선택 동의</b>한 경우에만 이메일 주소·관심 지역·알림 수신 동의 여부·시각을 저장하고, 관심 지역에 새 병원 채용공고가 수집됐을 때 <b>사이트 알림과 이메일 알림</b>을 발송하는 목적으로만 이용합니다. 알람을 꺼서 수신을 언제든 멈출 수 있으며, 동의하지 않아도 가입·이용에 제한이 없습니다.</li>' +
        '<li><b>부적절 콘텐츠·이용 제한 관리</b> — 부적절한 프로필 사진·닉네임·학교명·메모 등 운영 관리와 서비스 보호를 위해 <b>프로필 사진·이름·학교명 및 접속 IP</b>가 관리자에 의해 확인·차단될 수 있습니다. 위반 계정은 이용이 정지되며 차단된 접속 IP는 접속이 제한됩니다.</li>' +
        '<li><b>이수시간·봉사시간 기록</b> — 이용자가 기록한 이수시간·봉사시간 및 학교 목표 기준(이메일 등 식별 정보 제외)은 통계·서비스 개선 및 관리자 관리용으로 저장됩니다. 현직 간호사 실무 도구(근무표·수당 기준·SBAR 메모·병동 루틴·모드 설정)도 같은 학습 데이터로 저장됩니다.</li></ul>' +
        '<h3>2. 처리하는 개인정보의 항목</h3>' +
        '<table class="pv-table"><thead><tr><th>구분</th><th>항목</th><th>동의</th></tr></thead><tbody>' +
        '<tr><td>필수</td><td>이메일, 비밀번호(암호화 저장), 직업 여부·현재 소속 구분(6종), 개인정보 수집·이용 동의 여부, 동의 시각</td><td>필수 동의</td></tr>' +
        '<tr><td>필수(간호학과 재학 중)</td><td>본인 학년(1~4학년)과 학교(31개교 검색 선택 또는 기타 직접 입력) — 재학 중을 선택한 경우 둘 다 필수</td><td>필수 동의</td></tr>' +
        '<tr><td>선택</td><td>이름(닉네임), 나이, 성별 — 선택 동의를 체크한 경우에만 입력하며, 체크 시 해당 항목은 필수 입력입니다. 그 외 소속 구분의 학교·학년, 프로필 사진(아바타), 현직 간호사 실무 데이터(근무표·SBAR 메모·루틴 체크)는 선택 항목입니다.</td><td>선택 동의 (미동의 시 입력칸 숨김)</td></tr>' +
        '<tr><td>선택(병원 공고 알림)</td><td>이메일 주소, 관심 지역, 알림 수신 동의 여부·동의 시각 — 선택 동의하고 알람을 켠 경우에만 사이트 알림·이메일 알림 발송에 이용합니다.</td><td>선택 동의 (동의 이력 보관 · 알람 끄기로 수신 중단)</td></tr>' +
        '<tr><td>이용 기록</td><td>이수시간·봉사시간 기록, 학교 목표 기준, 학습 데이터(진도·단어장·모의고사·모드 설정·근무표·SBAR) — 통계·서비스 개선 및 관리자 관리용</td><td>이용자가 직접 기록한 경우</td></tr>' +
        '<tr><td>보안·운영</td><td>접속 IP 주소 — 부적절 이용 차단·이용 정지된 계정 및 IP의 접속 제한</td><td>서비스 이용 과정에서 자동 생성</td></tr>' +
        '</tbody></table>' +
        '<p>수집 과정에서 IP 주소·접속 기록·기기 정보가 서비스 제공 및 보안을 위해 자동으로 생성될 수 있습니다. <b>프로필 사진·이름(닉네임)·학교명 및 접속 IP는 부적절한 이미지·닉네임·스팸 등 운영 관리를 위해 관리자가 확인하고 해당 계정을 이용 정지하거나 접속 IP를 차단할 수 있습니다.</b> 선택 항목(이름·나이·성별)은 <b>선택 동의를 체크한 경우에만 입력</b>하며, 동의하지 않으면 입력하지 않고 회원가입과 모든 기능을 그대로 이용할 수 있습니다. 동의하지 않아도 어떠한 불이익도 없습니다(제22조 제3항·제4항).</p>' +
        '<h3>3. 개인정보의 보유 및 이용 기간</h3>' +
        '<p><b>회원 탈퇴 시 지체 없이 파기</b>합니다. 다만 관계 법령에 따라 보존해야 하는 경우 해당 기간 동안 보관 후 파기합니다. 선택 항목에 동의하지 않은 경우 해당 항목(이름·나이·성별)은 애초에 저장되지 않으며, 직업 여부·현재 소속 구분은 필수 항목으로 수집됩니다. 병원 공고 알림 동의 이력은 알람을 꺼도 보관되며(다시 켤 때 재동의를 받지 않기 위함), 알림 수신은 알람 끄기로 언제든 중단할 수 있고 회원 탈퇴 시 함께 파기됩니다.</p>' +
        '<h3>4. 개인정보의 파기 절차 및 방법</h3>' +
        '<p>탈퇴 요청 시 회원 계정과 프로필(선택 항목 포함), 학습 기록이 즉시 삭제됩니다. 전자적 파일은 복구할 수 없는 방법으로 삭제합니다.</p>' +
        '<h3>5. 개인정보의 제3자 제공</h3>' +
        '<p>서비스는 이용자의 개인정보를 제3자에게 판매하거나 제공하지 않습니다. 다만 법령에 따라 요구되는 경우는 예외로 합니다.</p>' +
        '<h3>6. 개인정보 처리의 위탁 및 분리 보관 (제30조)</h3>' +
        '<p>데이터베이스 및 이메일 인증, 프로필 사진 보관을 위해 <b>Supabase</b>(글로벌 클라우드 보안 인프라)에 처리를 위탁하며, 모든 통신은 <b>HTTPS/TLS</b>로 암호화됩니다. 프론트엔드에는 공개(anon) 키만 사용하고 관리자 전용 키(service_role)는 노출하지 않습니다. 프로필 사진은 <b>Supabase Storage</b>의 본인 계정 전용 폴더에 저장되며 본인만 업로드·수정·삭제할 수 있습니다.</p>' +
        '<table class="pv-table"><thead><tr><th>구분</th><th>무엇을 관리하나요</th><th>누가 · 어떻게 관리하나요</th></tr></thead><tbody>' +
        '<tr><td><b>사이트 관리자 직접 관리</b></td><td>가입 시 입력한 직업 여부·현재 소속 구분, 재학생의 학교·학년, 이용자가 <b>선택 동의</b>하여 입력한 이름(닉네임)·나이·성별, 그 외 소속의 학교명 또는 병원명 — 과 <b>이수시간·봉사시간 기록 및 학교 목표 기준(이메일 등 식별 정보 제외)</b></td><td>사이트 관리자가 <b>관리자 계정 인증을 거친 관리자 전용 대시보드</b>에서 수요조사·서비스 개선·통계 관리 목적으로만 직접 관리합니다. 이메일·비밀번호·프로필 사진은 이 화면에 전달되지 않습니다.</td></tr>' +
        '<tr><td><b>서버 보안 업체 분리 관리</b></td><td>이메일, 암호화된 비밀번호 등 계정 인증 정보</td><td><b>Supabase Auth</b>(글로벌 클라우드 보안 인프라)에서 <b>전송 구간 암호화(HTTPS/TLS)</b>, <b>비밀번호 단방향 해시</b>(원문 복원 불가), <b>행 단위 접근 제어(RLS)</b>로 분리 보관·관리합니다. 관리자 화면으로 이관되지 않으며 <b>비밀번호 원문은 운영자와 관리자를 포함해 누구도 열람할 수 없습니다.</b></td></tr>' +
        '</tbody></table>' +
        '<h3>7. 정보주체의 권리·의무 및 행사 방법</h3>' +
        '<p>이용자는 언제든지 자신의 개인정보를 <b>열람·정정</b>하거나 <b>삭제(회원 탈퇴)</b> 및 처리 정지를 요구할 수 있습니다. 「기록」 탭의 계정 메뉴에서 직접 탈퇴할 수 있습니다.</p>' +
        '<h3>8. 동의를 거부할 권리</h3>' +
        '<p>필수 항목(이메일·비밀번호·직업 여부·소속 구분, 재학생의 학교·학년)의 동의를 거부할 수 있으나 이 경우 회원가입이 제한됩니다. <b>선택 항목(이름·나이·성별)은 동의를 거부하거나 입력하지 않아도 회원가입 및 모든 기능 이용에 아무런 제한이 없으며, 동의를 체크한 경우에만 입력칸이 열리고 해당 항목을 모두 입력해야 합니다.</b></p>' +
        '<h3>9. 안전성 확보 조치</h3>' +
        '<p>개인정보는 데이터베이스 행 수준 보안(RLS)으로 본인만 접근하도록 제한하고, 비밀번호는 단방향 해시로 저장하며, 이메일 인증을 거친 이용자만 로그인할 수 있습니다. 관리자도 <b>관리자 계정으로 인증된 경우에만</b> 수요조사 항목과 이수시간 통계를 볼 수 있고, 그 통계에는 <b>이메일 등 민감 정보가 전혀 포함되지 않습니다.</b> 운영 관리를 위해 관리자는 <b>프로필 사진·이름·학교명·본인 학년·접속 IP·이용 정지 여부</b>를 확인할 수 있으며, 부적절한 경우 계정 이용 정지 및 접속 IP 차단 조치를 할 수 있습니다.</p>' +
        '<p class="small muted">수집된 정보(연령대·진로·소속 분포)는 간호학과·간호조무사 맞춤 학습 기능, 난이도 구성, 신규 콘텐츠 우선순위 등 서비스 개선 목적에만 활용합니다.</p>' +
        '<h3>10. 개인정보 보호책임자 및 문의</h3>' +
        '<p>운영: Rnloom · 비즈니스·제휴 및 개인정보 문의는 <a class="pv-link" href="#/contact">비즈니스·제휴 문의</a> 페이지를 이용해 주세요.</p>' +
        '<h3>11. 처리방침의 변경</h3>' +
        '<p>이 방침이 바뀌면 서비스 안에 공지하며, 중요한 변경은 회원에게 알립니다. 시행일: 2026년 12월 19일 · 최종 개정: 2026년 12월 22일 (v2.7.0).</p>' +
        '<p class="small muted">근거 법령: 「개인정보 보호법」 제15조(개인정보의 수집·이용), 제22조(동의를 받는 방법 — 필수/선택 분리), 제30조(개인정보 처리방침).</p>';
  };
  A.privacyHTML = function () {
    return '<div class="pv-card" role="dialog" aria-modal="true" aria-labelledby="pv-title">' +
      '<div class="pv-head"><h2 id="pv-title">개인정보 처리방침</h2><button class="icon-btn" data-act="auth-privacy-close" aria-label="닫기">×</button></div>' +
      '<div class="pv-body">' + A.privacyBodyHTML() + '</div>' +
      '<div class="pv-foot"><button class="btn primary block" data-act="auth-privacy-close">확인했어요</button></div>' +
    '</div>';
  };

  /* v1.0.0 — 비밀번호 보기/숨기기(눈 모양) 토글 */
  function pwToggleHTML(label) {
    return '<button type="button" class="pw-toggle" data-act="pw-toggle" aria-label="' + label + '" aria-pressed="false" title="' + label + '">' +
      '<svg class="pw-ic pw-ic-eye" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"></path><circle cx="12" cy="12" r="3"></circle></svg>' +
      '<svg class="pw-ic pw-ic-off" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"></path><path d="M10.6 5.2A10.8 10.8 0 0112 5c6.4 0 10 7 10 7a17.6 17.6 0 01-3.3 4.2M6.5 6.9A17.4 17.4 0 002 12s3.6 7 10 7c1.6 0 3-.4 4.2-1"></path></svg>' +
    '</button>';
  }
  A.pwToggleHTML = pwToggleHTML;

  A.gateHTML = function () {
    var ui = A.ui;
    var mode = ui.mode;
    var dft = ui.draft || {};
    function sel(v, cur) { return v === cur ? ' selected' : ''; }
    var html = '<div class="gate-wrap" data-view="gate">' +
      '<header class="gate-brand"><img class="gate-logo" src="assets/logo-192.png" alt="Rnloom 로고" width="44" height="44"><div><h1>Rnloom</h1><p>Nursing Skills &amp; OSCE Studio · 간호술·OSCE·국가시험 통합 실습</p></div></header>' +
      '<a class="gate-browse-back" href="#/" id="gate-browse-back"><span aria-hidden="true">←</span> 둘러보기로 돌아가기</a>' +
      '<div class="gate-theme-row" id="gate-theme-row"><span class="theme-cap">화면 테마</span>' + ((window.NS_THEME && window.NS_THEME.segHTML) ? window.NS_THEME.segHTML() : '') + '</div>' +
      '<section class="gate-hero">' +
        '<h2>이용자들의 수요를 조사하기 위해<br>회원가입을 받고 있어요</h2>' +
        '<p class="gate-why"><b>간단한 가입 후 바로 이용할 수 있어요.</b> 핵심기본간호술 3가지 모드(체크리스트·타이머·암기)와 OSCE 실전 모의시험 그래픽 실습, 간호사 국시·간호조무사 국시 문제은행, 의학용어 단어장, 이수시간 트래커를 이용할 수 있어요.</p>' +
        '<details class="gate-trust" id="gate-trust" role="note" aria-label="개인정보 보호 안내">' +
          '<summary class="gate-trust-title"><span>🔐 개인정보 안전하게 나눠서 관리해요</span><span class="gt-more"><span class="gt-show">자세히</span><span class="gt-hide">접기</span></span></summary>' +
          '<div class="gate-trust-body"><ul>' +
            '<li><b>사이트 관리자가 직접 관리하는 정보</b> — <b>학교/소속명(가입 필수)</b>과, 이용자가 <b>선택 동의하고 입력한 수요조사 항목(이름·나이·성별·직업 여부)</b>만, 사이트 관리자가 <b>관리자 계정 인증을 거친 전용 대시보드</b>에서 학교 기준 적용·통계·서비스 개선 목적으로만 직접 관리합니다.</li>' +
            '<li><b>서버 보안 업체가 분리 관리하는 정보</b> — <b>이메일·암호화된 비밀번호 등 계정 인증 정보</b>는 글로벌 클라우드 보안 인프라(<b>Supabase Auth</b>)에서 <b>전송 구간 암호화(HTTPS/TLS)</b>, <b>비밀번호 단방향 해시</b>, <b>행 단위 접근 제어(RLS)</b>로 안전하게 분리 보관·관리합니다. 관리자 화면으로 따로 옮겨지지 않고, <b>비밀번호 원문은 누구도 열람할 수 없습니다.</b></li>' +
          '</ul></div>' +
        '</details>' +
      '</section>';

    if (A.offline) {
      html += '<div class="gate-offline" role="alert"><b>보안 서버에 연결할 수 없어요</b><p>지금 Pickle 앱 안의 미니앱 화면으로 보고 있다면 외부 보안 서버(Supabase) 연결이 막혀 있을 수 있어요. 브라우저에서 <a href="https://rnloom.pages.dev" target="_blank" rel="noopener">rnloom.pages.dev</a> 를 열면 회원가입·로그인 후 모든 기능을 이용할 수 있어요.</p></div>';
    }

    if (A.banned) {
      html += '<section class="gate-card gate-banned" id="gate-banned" role="alert">' +
        '<h3>🚫 이용이 정지된 계정입니다</h3>' +
        '<p class="gate-verify-to" id="gate-banned-reason">' + (A.banned.reason ? '사유: ' + esc(A.banned.reason) : '계정 이용이 운영 정책에 따라 정지되었습니다.') + '</p>' +
        '<p class="small muted">이의가 있으면 운영진에게 문의해 주세요.</p>' +
        '<div class="gate-actions"><button class="btn primary block" data-act="auth-mode" data-mode="login">다른 계정으로 로그인</button></div>' +
      '</section>';
    } else if (mode === 'verify') {
      html += '<section class="gate-card" aria-live="polite">' +
        '<h3>📩 인증 메일을 보냈어요</h3>' +
        '<p class="gate-verify-to"><b>' + esc(ui.verifyEmail) + '</b></p>' +
        '<ol class="gate-help"><li>받은편지함에서 <b>Rnloom 인증 메일</b>을 열고 <b>인증 링크</b>를 눌러 주세요.</li><li>인증이 끝나면 이 화면에서 로그인하면 모든 기능이 열립니다.</li><li>메일이 안 보이면 스팸함을 확인해 주세요. 이메일 서버의 <b>시간당 발송 수가 적어</b> 메일이 늦거나 한도에 걸릴 수 있어요.</li></ol>' +
        (ui.notice ? '<p class="gate-note ok">' + esc(ui.notice) + '</p>' : '') +
        (ui.error ? '<p class="gate-note err" role="alert">' + esc(ui.error) + '</p>' : '') +
        '<div class="gate-actions"><button class="btn primary block" data-act="auth-resend"' + (ui.busy ? ' disabled' : '') + '>' + (ui.busy ? '보내는 중…' : '인증 메일 다시 보내기') + '</button>' +
        '<button class="btn ghost block" data-act="auth-mode" data-mode="login">로그인 화면으로</button></div>' +
      '</section>';
    } else {
      html += '<section class="gate-card">' +
        '<div class="gate-tabs" role="tablist" aria-label="로그인 · 회원가입 · 코드입력">' +
          '<button class="gate-tab' + (mode === 'login' ? ' on' : '') + '" role="tab" aria-selected="' + (mode === 'login') + '" data-act="auth-mode" data-mode="login" id="gate-tab-login">로그인</button>' +
          '<button class="gate-tab' + (mode === 'signup' ? ' on' : '') + '" role="tab" aria-selected="' + (mode === 'signup') + '" data-act="auth-mode" data-mode="signup" id="gate-tab-signup">회원가입</button>' +
          '<button class="gate-tab' + (mode === 'code' ? ' on' : '') + '" role="tab" aria-selected="' + (mode === 'code') + '" data-act="auth-mode" data-mode="code" id="gate-tab-code">코드입력</button>' +
        '</div>';

      if (ui.notice) html += '<p class="gate-note ok">' + esc(ui.notice) + '</p>';
      if (ui.error) html += '<p class="gate-note err" role="alert">' + esc(ui.error) + '</p>';

      if (mode === 'login') {
        html += '<form class="gate-form" id="gate-login-form" novalidate>' +
          '<label class="gate-field"><span>이메일</span><input id="gate-email" name="email" type="email" autocomplete="email" inputmode="email" placeholder="example@email.com" value="' + esc(ui.lastEmail || '') + '" required></label>' +
          '<label class="gate-field"><span>비밀번호</span><span class="pw-wrap"><input id="gate-password" name="password" type="password" autocomplete="current-password" placeholder="8자 이상" required>' + pwToggleHTML('비밀번호 보기') + '</span></label>' +
          '<label class="gate-check gate-autologin"><input type="checkbox" id="gate-autologin"' + (ui.autoLogin !== false ? ' checked' : '') + '><span><b>자동 로그인 (로그인 상태 유지)</b></span></label>' +
          '<button class="btn primary block gate-submit" type="submit" id="gate-login-btn"' + (ui.busy ? ' disabled' : '') + '>' + (ui.busy ? '로그인 중…' : '로그인') + '</button>' +
          '<p class="gate-small">계정이 없나요? <button type="button" class="link-btn" data-act="auth-mode" data-mode="signup">회원가입</button> · <button type="button" class="link-btn" data-act="auth-mode" data-mode="code" id="gate-to-code">초대 코드로 체험하기</button></p>' +
          '<button type="button" class="link-btn gate-resend" data-act="auth-resend" data-email="' + esc(ui.lastEmail || '') + '">인증 메일을 못 받았나요? 다시 보내기</button>' +
          '<button type="button" class="link-btn gate-recover" data-act="auth-recover" id="gate-recover">비밀번호를 잊었나요? 재설정 메일 받기</button>' +
        '</form>';
      } else if (mode === 'code') {
        var cd = ui.codeDraft || {};
        var savedCreds = influencerCreds();
        var savedKeys = Object.keys(savedCreds);
        html += '<form class="gate-form gate-code-form" id="gate-code-form" novalidate>' +
          '<div class="gate-code-intro"><b>🎟️ 초대(인플루언서) 코드로 체험하기</b><p>코드와 닉네임만 입력하면 이메일·비밀번호 없이 바로 체험 계정이 만들어져요. 모의시험·차팅·단어장·간호사 실무 도구·커뮤니티·병원 공고 지원까지 정식 회원과 똑같이 이용할 수 있어요.</p></div>' +
          '<label class="gate-field"><span>초대(인플루언서) 코드 <em class="req">필수</em></span><input id="gate-code" name="code" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="24" placeholder="RNL-XXXX-XXXX" value="' + esc(cd.code || '') + '" required></label>' +
          '<label class="gate-field"><span>닉네임 <em class="req">필수</em></span><input id="gate-nickname" name="nickname" type="text" autocomplete="off" maxlength="20" placeholder="체험 계정에 표시할 닉네임 (예: 간호민지)" value="' + esc(cd.nickname || '') + '" required></label>' +
          '<p class="gate-code-policy">코드는 <b>1회용</b>이에요. 한 번 사용한 코드는 다른 기기에서 다시 쓸 수 없어요. 같은 브라우저에서는 로그아웃 후에도 이 코드와 닉네임으로 다시 로그인할 수 있어요.</p>' +
          (savedKeys.length ? '<p class="gate-code-saved" id="gate-code-saved">이 브라우저에서 발급받은 체험 코드: <b>' + savedKeys.map(function (k) { return esc((savedCreds[k] && savedCreds[k].code) || k); }).join(', ') + '</b></p>' : '') +
          '<button class="btn primary block gate-submit" type="submit" id="gate-code-btn"' + (ui.busy ? ' disabled' : '') + '>' + (ui.busy ? '코드 확인 중…' : '코드로 체험 시작하기') + '</button>' +
          '<p class="gate-small">이미 계정이 있나요? <button type="button" class="link-btn" data-act="auth-mode" data-mode="login">로그인</button></p>' +
        '</form>';
      } else {
        var curSchool = { id: dft.schoolId || '', name: dft.schoolName || '' };
        html += '<form class="gate-form" id="gate-signup-form" novalidate>' +
          '<label class="gate-field"><span>이메일 <em class="req">필수</em></span><input id="gate-email" name="email" type="email" autocomplete="email" inputmode="email" placeholder="example@email.com" value="' + esc(dft.email || '') + '" required></label>' +
          '<p class="gate-field-msg err" id="gate-email-msg" role="alert"' + ((ui.emailMsg || ui.emailExists) ? '' : ' hidden') + '>' + esc(ui.emailMsg || DUP_EMAIL_HINT) + '</p>' +
          '<label class="gate-field"><span>비밀번호 <em class="req">필수</em></span><span class="pw-wrap"><input id="gate-password" name="password" type="password" autocomplete="new-password" placeholder="대문자·소문자·특수문자 포함 8자 이상" minlength="8" required aria-describedby="gate-pw-rules">' + pwToggleHTML('비밀번호 보기') + '</span></label>' +
          '<div class="gate-pw-rules" id="gate-pw-rules" aria-live="polite"><span class="pw-rule" data-rule="len">8자리 이상</span><span class="pw-rule" data-rule="upper">영문 대문자</span><span class="pw-rule" data-rule="lower">영문 소문자</span><span class="pw-rule" data-rule="special">특수문자</span></div>' +
          '<label class="gate-field"><span>비밀번호 확인 <em class="req">필수</em></span><span class="pw-wrap"><input id="gate-password2" type="password" autocomplete="new-password" placeholder="한 번 더 입력" aria-describedby="gate-pw2-msg" required>' + pwToggleHTML('비밀번호 보기') + '</span></label>' +
          '<p class="gate-pw2-msg" id="gate-pw2-msg" role="status" aria-live="polite" hidden></p>' +
          '<label class="gate-check"><input type="checkbox" id="gate-consent-required"' + (dft.required ? ' checked' : '') + '><span><b>[필수]</b> 「개인정보 보호법」 제15조·제22조에 따라 <b>이메일·비밀번호·직업 여부 및 소속 구분(재학생은 학교·학년 포함)</b>의 수집·이용(회원 식별, 서비스 제공, 학생/간호사 모드 기본 설정, 학교 기준·이수시간 통계 적용, 탈퇴 시 지체 없이 파기)에 동의합니다.</span></label>' +
          '<label class="gate-check gate-job-consent"><input type="checkbox" id="gate-consent-job-alert"' + (dft.jobAlert ? ' checked' : '') + '><span><b>[선택]</b> 관심 지역 병원 채용 공고 알림 수신 동의 <small>(사이트 알림 · 이메일 · 동의하지 않아도 가입할 수 있어요)</small></span></label>' +
          '<div class="gate-job-regions" id="gate-job-regions"' + (dft.jobAlert ? '' : ' hidden') + '>' +
            '<span class="gate-job-regions-lab">관심 지역 <small>여러 개 선택 · 선택하지 않으면 전체 지역</small></span>' +
            '<div class="gate-job-chips jobs-chips" id="gate-job-chips" role="group" aria-label="관심 지역 선택">' + ((window.NS_JOBS && NS_JOBS.signupChipsHTML) ? NS_JOBS.signupChipsHTML() : '') + '</div>' +
          '</div>' +
          '<button type="button" class="link-btn gate-privacy-link" data-act="auth-privacy-open">📄 개인정보 처리방침 전문 보기</button>' +
          '<section class="gate-req-block" id="gate-req-info" aria-label="가입 필수 정보">' +
            '<div class="gate-req-head"><b>가입 필수 정보</b><span>직업 여부 · 현재 소속 구분은 꼭 선택해 주세요</span></div>' +
            '<label class="gate-field"><span>직업 여부 · 현재 소속 구분 <em class="req">필수</em></span><select id="gate-affiliation" name="affiliation_type" required aria-label="직업 여부 · 현재 소속 구분"><option value="">선택해 주세요</option>' + AFF_SIGNUP.map(function (x) { return '<option value="' + x[0] + '"' + sel(x[0], dft.aff) + '>' + esc(x[1]) + '</option>'; }).join('') + '</select></label>' +
            '<p class="gate-aff-hint" id="gate-aff-hint">직업 여부 · 현재 소속 구분은 필수예요. 간호학과 재학 중을 고르면 학년과 학교가 필수, 그 외에는 선택 사항이에요.</p>' +
            '<div class="gate-req-grid" id="gate-req-grid">' +
              A.schoolPickerHTML('gate', curSchool, { required: dft.aff === 'nursing_student', label: '학교 · 소속', hint: '임상실습 이수시간은 전국 공통 1,080시간 고정이고, 봉사시간·핵심술기 기준은 학교마다 달라요. 간호학과 재학 중은 학교 선택이 필수, 그 외는 선택 사항이에요. 목록에 없는 학교·소속은 기타 (직접 입력)으로 적어 주세요.' }) +
              '<label class="gate-field grade-select-field" id="gate-grade-field"><span id="gate-grade-label">본인 학년 <em class="opt">선택</em> <small class="gate-opt-inline">(재학생만 필수)</small></span><select id="gate-grade" name="grade" aria-label="본인 학년 선택"><option value="">선택해 주세요</option>' + MY_GRADES.filter(function (x) { return x[0]; }).map(function (x) { return '<option value="' + x[0] + '"' + sel(x[0], dft.grade) + '>' + esc(x[1]) + '</option>'; }).join('') + '</select></label>' +
            '</div>' +
          '</section>' +
          '<fieldset class="gate-optional">' +
            '<legend>선택 정보 <span>— 동의한 경우에만 입력해요</span></legend>' +
            '<label class="gate-check gate-opt-consent"><input type="checkbox" id="gate-consent-optional"' + (dft.optional ? ' checked' : '') + '><span><b>[선택]</b> 이름(닉네임)·나이·성별의 수집·이용에 동의합니다. <b>이용자 연령대·진로 분포를 바탕으로 간호학과·간호조무사 맞춤 학습 기능, 난이도 구성, 신규 콘텐츠 우선순위 등 서비스 개선</b>을 위해 수집됩니다. 동의하지 않아도 가입할 수 있어요.</span></label>' +
            '<p class="gate-opt-note" id="gate-opt-msg">' + (dft.optional ? '선택 정보에 동의하셨어요. 아래 항목을 모두 입력해 주세요. (필수)' : '체크하면 아래 선택 정보 입력칸이 열리고, 열린 항목은 모두 필수 입력이에요. 체크하지 않으면 입력 없이 가입할 수 있어요.') + '</p>' +
            '<div class="gate-opt-grid" id="gate-opt-fields"' + (dft.optional ? '' : ' hidden') + '>' +
              '<label class="gate-field"><span>이름 또는 닉네임 <em class="req">필수</em></span><input id="gate-name" name="display_name" type="text" maxlength="30" placeholder="예: 홍길동" autocomplete="off" value="' + esc(dft.name || '') + '"' + (dft.optional ? ' required' : ' disabled') + '></label>' +
              '<label class="gate-field"><span>나이 <em class="req">필수</em></span><input id="gate-age" name="age" type="number" inputmode="numeric" min="1" max="120" placeholder="예: 18" autocomplete="off" value="' + esc(dft.ageRaw || '') + '"' + (dft.optional ? ' required' : ' disabled') + '></label>' +
              '<label class="gate-field"><span>성별 <em class="req">필수</em></span><select id="gate-gender" name="gender"' + (dft.optional ? ' required' : ' disabled') + '><option value="">선택해 주세요</option><option value="female"' + sel('female', dft.gender) + '>여성</option><option value="male"' + sel('male', dft.gender) + '>남성</option></select></label>' +
            '</div>' +
          '</fieldset>' +
          '<button class="btn primary block gate-submit" type="submit" id="gate-signup-btn"' + (ui.busy ? ' disabled' : '') + '>' + (ui.busy ? '가입하는 중…' : '회원가입') + '</button>' +
          '<p class="gate-small">이미 계정이 있나요? <button type="button" class="link-btn" data-act="auth-mode" data-mode="login">로그인</button> · <button type="button" class="link-btn" data-act="auth-mode" data-mode="code">초대 코드로 체험하기</button></p>' +
        '</form>';
      }
      html += '</section>';
    }

    /* 최하단 공통 푸터(개인정보 처리방침 · 관련 웹사이트 · 제휴 문의 · SNS · v1.0.0)는
       index.html의 #site-footer-host 에 앱이 렌더링합니다(로그인/회원가입 화면 포함). */
    if (ui.showPrivacy) html += '<div class="pv-backdrop" data-act="auth-privacy-backdrop">' + A.privacyHTML() + '</div>';
    html += '</div>';
    return html;
  };

  /* 회원가입/로그인 폼 제출 · 동의 체크 값 읽기 */
  A.readSignupForm = function () {
    var g = function (id) { var e = document.getElementById(id); return e ? e.value : ''; };
    var c = function (id) { var e = document.getElementById(id); return !!(e && e.checked); };
    var email = g('gate-email').trim();
    var pass = g('gate-password');
    var pass2 = g('gate-password2');
    var required = c('gate-consent-required');
    var optional = c('gate-consent-optional');
    var jobAlert = c('gate-consent-job-alert');
    var jobRegions = [];
    if (jobAlert) {
      var jchips = document.querySelectorAll('#gate-job-chips .job-chip.on');
      for (var jci = 0; jci < jchips.length; jci++) jobRegions.push(jchips[jci].getAttribute('data-region'));
      if (!jobRegions.length) jobRegions = ['all'];
    }
    var sp = A.readSchoolPicker('gate');
    var grade = g('gate-grade');
    var aff = g('gate-affiliation');
    A.ui.draft = { email: email, name: g('gate-name'), ageRaw: g('gate-age'), gender: g('gate-gender'), aff: aff, schoolId: sp.school_id, schoolName: sp.school_name, required: required, optional: optional, grade: grade, jobAlert: jobAlert, jobRegions: jobRegions };
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) return { ok: false, error: '올바른 이메일 주소를 입력해 주세요.' };
    if (!pwRuleOk(pass)) return { ok: false, error: PW_RULE_MSG };
    if (pass !== pass2) return { ok: false, error: '비밀번호가 일치하지 않습니다. 다시 확인해 주세요.' };
    if (!required) return { ok: false, error: '[필수] 개인정보 수집·이용에 동의해 주세요. (필수 항목 동의 없이는 가입할 수 없어요)' };
    /* v1.0.0 첫 출시 — 직업 여부 · 현재 소속 구분은 필수 선택 */
    var affOk = AFF_SIGNUP.some(function (x) { return x[0] === aff; });
    if (!aff) return { ok: false, error: '직업 여부 · 현재 소속 구분을 선택해 주세요. (필수)' };
    if (!affOk) return { ok: false, error: '직업 여부 · 현재 소속 구분을 목록에서 다시 선택해 주세요. (필수)' };
    var isStu = aff === 'nursing_student';
    if (isStu) {
      /* 간호학과 재학 중 — 학년(1~4학년)과 학교 선택 모두 필수 */
      if (!/^(1|2|3|4)$/.test(grade)) return { ok: false, error: '간호학과 재학 중은 본인 학년(1~4학년)을 선택해야 해요. (필수)' };
      if (!sp.school_id) return { ok: false, error: '간호학과 재학 중은 학교 선택이 필수예요. 31개교 중 본인 학교를 검색해 선택하거나, 목록에 없으면 기타 (직접 입력)으로 적어 주세요.' };
      if (sp.school_id === 'other' && !sp.school_name) return { ok: false, error: '기타를 선택하신 경우 학교명을 직접 입력해 주세요. (필수)' };
      if (sp.school_id !== 'other' && !A.schoolById(sp.school_id)) return { ok: false, error: '학교를 목록에서 다시 선택해 주세요. (필수)' };
    } else {
      /* 그 외 소속 — 학년·학교는 선택 사항. 입력했다면 형식만 검증 */
      if (grade && !/^(1|2|3|4|other)$/.test(grade)) return { ok: false, error: '본인 학년을 목록에서 다시 선택해 주세요.' };
      if (sp.school_id === 'other' && !sp.school_name) return { ok: false, error: '기타 (직접 입력)을 선택하신 경우 학교·소속명을 입력해 주세요.' };
      if (sp.school_id && sp.school_id !== 'other' && !A.schoolById(sp.school_id)) return { ok: false, error: '학교를 목록에서 다시 선택해 주세요.' };
    }
    if (sp.school_id === 'other' && window.NS_PROFANITY) { var pcS = window.NS_PROFANITY.check(sp.school_name); if (!pcS.ok) return { ok: false, error: '학교/소속명: ' + pcS.message }; }
    var meta = { affiliation_type: aff };
    if (grade) meta.grade = grade;
    if (sp.school_id) meta.school_id = sp.school_id;
    if (sp.school_name) { meta.school_name = sp.school_name; meta.organization_name = sp.school_name; }
    if (jobAlert) { meta.job_alarm_consent = true; meta.job_alarm_regions = jobRegions; }
    if (optional) {
      /* 선택 정보 동의 시 이름·나이·성별은 모두 필수 */
      var name = g('gate-name').trim(); var ageRaw = g('gate-age').trim(); var gender = g('gate-gender');
      var age = parseInt(ageRaw, 10);
      if (!name) return { ok: false, error: '선택 정보에 동의하셨다면 이름 또는 닉네임을 입력해 주세요. (필수)' };
      if (window.NS_PROFANITY) { var pcN = window.NS_PROFANITY.check(name); if (!pcN.ok) return { ok: false, error: '이름 또는 닉네임: ' + pcN.message }; }
      if (!ageRaw || !Number.isFinite(age) || age < 1 || age > 120) return { ok: false, error: '선택 정보에 동의하셨다면 나이를 1~120 사이 숫자로 입력해 주세요. (필수)' };
      if (!gender) return { ok: false, error: '선택 정보에 동의하셨다면 성별을 선택해 주세요. (필수)' };
      meta.survey_consent = true; meta.display_name = name; meta.age = age; meta.gender = gender;
    } else {
      meta.survey_consent = false;
    }
    return { ok: true, email: email, password: pass, meta: meta };
  };

  function avatarInner(p) {
    p = p || {};
    if (p.avatar_url) return '<img src="' + esc(p.avatar_url) + '" alt="프로필 사진" width="64" height="64">';
    var nm = String(p.display_name || '').trim();
    return '<span aria-hidden="true">' + esc(nm ? nm.slice(0, 1) : '간') + '</span>';
  }
  A.avatarInner = avatarInner;
  A.avatarHTML = function (size) {
    var p = A.profile || {};
    return '<span class="avatar avatar-' + (size || 'md') + (p.avatar_url ? ' has-img' : '') + '" data-avatar>' + avatarInner(p) + '</span>';
  };

  A.renderAccount = function () {
    var s = A.session || {}; var u = s.user || {};
    var p = A.profile || {};
    var av = !!p.avatar_url;
    var schoolTxt = A.schoolLabel(p);
    return '<section class="card account-card" id="account-card">' +
      '<div class="acc-top">' +
        '<div class="acc-avatar" id="account-avatar">' + avatarInner(p) + '</div>' +
        '<div class="acc-top-tx"><div class="hd"><h3>내 계정</h3><span class="tag ok">이용 중</span></div>' +
        '<p class="acc-email">' + esc(u.email || '') + '</p></div>' +
      '</div>' +
      '<div class="acc-avatar-row">' +
        '<label class="btn sm acc-avatar-btn' + (A.ui.avatarBusy ? ' disabled' : '') + '">' + (av ? '프로필 사진 변경' : '프로필 사진 올리기') + '<input type="file" id="avatar-file" accept="image/*" data-avatar-input hidden' + (A.ui.avatarBusy ? ' disabled' : '') + '></label>' +
        (av ? '<button class="btn sm ghost" data-act="avatar-delete" id="avatar-delete-btn"' + (A.ui.avatarBusy ? ' disabled' : '') + '>사진 삭제</button>' : '') +
      '</div>' +
      (A.ui.avatarBusy ? '<p class="acc-avatar-msg" id="avatar-msg">사진을 처리하는 중…</p>' : '') +
      (A.ui.avatarMsg ? '<p class="acc-avatar-msg ok" id="avatar-msg" role="status">' + esc(A.ui.avatarMsg) + '</p>' : '') +
      (A.ui.avatarErr ? '<p class="acc-avatar-msg err" id="avatar-err" role="alert">' + esc(A.ui.avatarErr) + '</p>' : '') +
      '<dl class="acc-list">' +
        '<div><dt>이름</dt><dd>' + esc(p.display_name || '미입력 (선택)') + '</dd></div>' +
        '<div><dt>나이</dt><dd>' + (p.age ? esc(p.age) + '세' : '미입력 (선택)') + '</dd></div>' +
        '<div><dt>성별</dt><dd>' + A.genderLabel(p.gender) + '</dd></div>' +
        '<div><dt>소속 · 직업</dt><dd>' + esc(A.affLabel(p.affiliation_type)) + '</dd></div>' +
        '<div><dt>학교 · 병원</dt><dd id="acc-school">' + esc(schoolTxt || '미입력 (선택)') + '</dd></div>' +
        '<div><dt>본인 학년</dt><dd id="acc-grade">' + esc(A.myGradeLabel(p.grade)) + '</dd></div>' +
        '<div><dt>수요조사 동의</dt><dd>' + (p.survey_consent ? '동의함' : '동의 안 함 (학습에는 제한 없음)') + '</dd></div>' +
      '</dl>' +
      '<div class="acc-actions"><button class="btn sm" data-act="account-edit" id="account-edit-btn">내 정보 수정</button><a class="btn sm" href="#/hours" id="acc-hours-link">이수시간 · 기준</a><button class="btn sm ghost" data-act="auth-logout" id="auth-logout-btn">로그아웃</button><button class="btn sm danger" data-act="account-delete" id="account-delete-btn">회원 탈퇴</button></div>' +
      (A.ui.accountMsg ? '<p class="acc-avatar-msg ok acc-save-msg" id="account-save-msg" role="status">✓ ' + esc(A.ui.accountMsg) + '</p>' : '') +
      '<p class="small muted acc-note">회원 탈퇴 시 계정과 저장된 학습 기록·프로필·프로필 사진이 즉시 삭제됩니다.</p>' +
    '</section>';
  };

  A.accountModalHTML = function (modal) {
    if (!modal) return '';
    var p = A.profile || {};
    if (modal === 'edit') {
      /* v10.6 — 기존 학교/병원(소속) 값 불러오기.
         school_id가 없고 organization_name/school_name만 저장된 계정(예: 운영자 'Rnloom 운영팀')도
         '기타 (직접 입력)'으로 현재 값이 보이게 해, 저장할 때 정보가 지워지지 않도록 합니다. */
      var curSchoolId = p.school_id || '';
      var curSchoolName = '';
      if (curSchoolId === 'other') curSchoolName = p.school_name || p.organization_name || '';
      else if (curSchoolId) curSchoolName = A.schoolLabel(p);
      else if (p.school_name || p.organization_name) { curSchoolId = 'other'; curSchoolName = p.school_name || p.organization_name || ''; }
      return '<div class="pv-backdrop" data-act="account-modal-backdrop"><div class="pv-card" role="dialog" aria-modal="true" aria-labelledby="acc-edit-title">' +
        '<div class="pv-head"><h2 id="acc-edit-title">내 정보 수정</h2><button class="icon-btn" data-act="account-modal-close" aria-label="닫기">×</button></div>' +
        '<div class="pv-body"><p class="small muted">선택 항목은 비워 두어도 됩니다. 저장하면 수요조사와 사이트 목표 기준에 반영돼요.</p>' +
        '<div class="gate-opt-grid">' +
        '<label class="gate-field"><span>이름 또는 닉네임</span><input id="acc-edit-name" type="text" maxlength="30" placeholder="예: 홍길동" autocomplete="off" value="' + esc(p.display_name || '') + '"></label>' +
        '<label class="gate-field"><span>나이</span><input id="acc-edit-age" type="number" min="1" max="120" value="' + esc(p.age || '') + '"></label>' +
        '<label class="gate-field"><span>성별</span><select id="acc-edit-gender"><option value="">선택 안 함</option><option value="female"' + (p.gender === 'female' ? ' selected' : '') + '>여성</option><option value="male"' + (p.gender === 'male' ? ' selected' : '') + '>남성</option></select></label>' +
        '<label class="gate-field"><span>직업 여부 · 소속 구분</span><select id="acc-edit-aff"><option value="">선택 안 함</option>' + A.affEditOptions(p.affiliation_type || '').map(function (x) { return '<option value="' + x[0] + '"' + ((p.affiliation_type || '') === x[0] ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select></label>' +
        A.schoolPickerHTML('acc', { id: curSchoolId, name: curSchoolName }, { label: '학교 · 병원(소속)', hint: '학생은 본인 학교를 검색해 선택하거나 기타 (직접 입력)으로 적어 주세요. 병원·기관 등 소속명도 기타 (직접 입력)으로 적을 수 있어요. (선택 사항)' }) +
        '<label class="gate-field grade-select-field"><span>본인 학년</span><select id="acc-edit-grade" aria-label="본인 학년 선택">' + MY_GRADES.map(function (x) { return '<option value="' + x[0] + '"' + ((p.grade || '') === x[0] ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select></label>' +
        '</div>' +
        '<p class="cm-msg err acc-edit-msg" id="acc-edit-msg" role="alert"' + (A.ui.accountErr ? '' : ' hidden') + '>' + esc(A.ui.accountErr || '') + '</p>' +
        '</div>' +
        '<div class="pv-foot"><button class="btn primary block" data-act="account-edit-save" id="account-edit-save"' + (A.ui.accountBusy ? ' disabled' : '') + '>' + (A.ui.accountBusy ? '저장 중…' : '저장') + '</button><button class="btn ghost block" data-act="account-modal-close">취소</button></div>' +
      '</div></div>';
    }
    if (modal === 'delete') {
      return '<div class="pv-backdrop" data-act="account-modal-backdrop"><div class="pv-card" role="dialog" aria-modal="true" aria-labelledby="acc-del-title">' +
        '<div class="pv-head"><h2 id="acc-del-title">회원 탈퇴</h2><button class="icon-btn" data-act="account-modal-close" aria-label="닫기">×</button></div>' +
        '<div class="pv-body"><p>정말 탈퇴할까요? <b>계정, 프로필, 저장된 학습 기록이 모두 삭제</b>되고 되돌릴 수 없어요.</p><p class="small muted">「개인정보 보호법」에 따라 탈퇴 즉시 개인정보를 파기합니다.</p></div>' +
        '<div class="pv-foot"><button class="btn danger block" data-act="account-delete-confirm" id="account-delete-confirm">탈퇴하고 모든 데이터 삭제</button><button class="btn ghost block" data-act="account-modal-close">취소</button></div>' +
      '</div></div>';
    }
    return '';
  };

  /* v10.0 — 커뮤니티·건의사항 RPC 호출 도우미(토큰 자동 갱신 포함). 값은 호출한 쪽에서만 다룹니다. */
  A.rpc = function (fn, body) {
    if (!A.session || !A.session.access_token) {
      var e = new Error('로그인이 필요해요.'); e.code = 'auth';
      return Promise.reject(e);
    }
    return ensureToken().then(function (tok) {
      return api('/rest/v1/rpc/' + fn, { method: 'POST', token: tok, body: body || {} });
    });
  };

  window.NS_AUTH = A;
})();
