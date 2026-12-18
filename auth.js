/* NurseMate v5.0 — Supabase Auth(REST) · 개인정보 보호법 동의 · 수요조사 프로필
   - 프론트엔드에는 anon(publishable) 공개 키만 사용합니다. service_role 키는 어디에도 없습니다.
   - 모든 요청은 HTTPS로 전송됩니다. */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://neruqmiadrzlacgfhnhj.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_GQztSXpmge0mDgb9KAdrIw_QF3fqJU-';
  var SESSION_KEY = 'ns.auth';
  var PROFILE_KEY = 'ns.profile';
  var HOUR = 3600;

  var A = {
    session: null,
    profile: null,
    offline: false,
    initError: '',
    onChange: null,
    ui: { mode: 'login', error: '', notice: '', busy: false, showPrivacy: false, verifyEmail: '', verifyKind: '' },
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

  function saveSession(raw) {
    if (!raw || !raw.access_token) return null;
    var now = Math.floor(Date.now() / 1000);
    var s = {
      access_token: raw.access_token,
      refresh_token: raw.refresh_token || (A.session && A.session.refresh_token) || '',
      expires_at: raw.expires_at || (now + (raw.expires_in || HOUR)),
      user: raw.user || (A.session && A.session.user) || null
    };
    A.session = s;
    writeJSON(SESSION_KEY, s);
    return s;
  }
  function clearSession() { A.session = null; A.profile = null; writeJSON(SESSION_KEY, null); writeJSON(PROFILE_KEY, null); }
  function tokenValid() { return !!(A.session && A.session.access_token && (A.session.expires_at || 0) > Math.floor(Date.now() / 1000) + 30); }

  function refreshSession() {
    if (!A.session || !A.session.refresh_token) return Promise.reject(new Error('no refresh token'));
    if (A._refreshPromise) return A._refreshPromise;
    A._refreshPromise = api('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: A.session.refresh_token } })
      .then(function (d) { A._refreshPromise = null; if (!d || !d.access_token) throw new Error('refresh failed'); return saveSession(d); })
      .catch(function (e) { A._refreshPromise = null; throw e; });
    return A._refreshPromise;
  }

  function ensureToken() {
    if (tokenValid()) return Promise.resolve(A.session.access_token);
    if (A.session && A.session.refresh_token) return refreshSession().then(function (s) { return s.access_token; });
    return Promise.reject(new Error('not authenticated'));
  }

  /* ── 프로필(수요조사 컬럼만 — 이메일 컬럼은 API 권한 자체가 없음) ── */
  var PROFILE_COLS = 'id,display_name,age,gender,affiliation_type,organization_name,survey_consent,privacy_agreed_at,created_at,study_data';

  function fetchProfile() {
    if (!A.session || !A.session.user || !A.session.user.id) return Promise.resolve(null);
    return ensureToken().then(function (tok) {
      return api('/rest/v1/profiles?select=' + PROFILE_COLS + '&id=eq.' + encodeURIComponent(A.session.user.id), { token: tok });
    }).then(function (rows) {
      var p = Array.isArray(rows) && rows.length ? rows[0] : null;
      A.profile = p;
      writeJSON(PROFILE_KEY, p);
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

  /* 가입 시 metadata에 담아 둔 선택 정보를 첫 로그인 때 profiles에 채웁니다. */
  function applySignupMeta() {
    if (!A.session || !A.session.user) return Promise.resolve();
    var meta = A.session.user.user_metadata || {};
    var patch = {};
    if (!A.profile) {
      if (meta.display_name) patch.display_name = meta.display_name;
      if (meta.age) patch.age = meta.age;
      if (meta.gender) patch.gender = meta.gender;
      if (meta.affiliation_type) patch.affiliation_type = meta.affiliation_type;
      if (meta.organization_name) patch.organization_name = meta.organization_name;
      if (typeof meta.survey_consent === 'boolean') patch.survey_consent = meta.survey_consent;
      if (Object.keys(patch).length) return patchProfile(patch).then(function () { return fetchProfile(); }).catch(function () {});
    }
    return Promise.resolve();
  }

  function friendlyError(err) {
    var c = (err && (err.code || '')) + ' ' + (err && err.message || '');
    if (err && err.code === 'network') return '보안 서버(Supabase)에 연결하지 못했어요. 인터넷 연결을 확인하거나, Pickle 앱 미니앱 화면이라면 브라우저에서 nursemate.pages.dev 로 열어 주세요.';
    if (/invalid login credentials/i.test(c) || /invalid_credentials/i.test(c)) return '이메일 또는 비밀번호가 올바르지 않아요.';
    if (/email not confirmed/i.test(c) || /email_not_confirmed/i.test(c)) return '아직 이메일 인증이 끝나지 않았어요. 받은 편지함의 인증 메일을 눌러 주세요.';
    if (/user already registered/i.test(c) || /user_already_exists/i.test(c)) return '이미 가입된 이메일이에요. 로그인하거나 인증 메일을 다시 받아 주세요.';
    if (/over_email_send_rate_limit|rate limit/i.test(c)) return '인증 메일 발송 한도를 넘었어요. 무료 요금제는 시간당 발송 수가 적어요. 잠시 후 「인증 메일 다시 보내기」를 눌러 주세요.';
    if (/password should be at least|weak_password/i.test(c)) return '비밀번호는 8자 이상으로 정해 주세요.';
    if (/unable to validate email|invalid email/i.test(c)) return '이메일 형식을 확인해 주세요.';
    return '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.' + (err && err.status ? ' (' + err.status + ')' : '');
  }

  /* ── 공개 메서드 ── */
  A.init = function () {
    A.offline = false; A.initError = '';
    // 1) 이메일 인증 링크로 돌아온 토큰(#access_token=...) 처리
    var rawHash = (location.hash || '').replace(/^#/, '');
    if (/access_token=/.test(rawHash) && !/^\//.test(rawHash)) {
      var params = {};
      rawHash.split('&').forEach(function (kv) { var i = kv.indexOf('='); if (i > 0) params[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1)); });
      if (params.access_token) {
        var now = Math.floor(Date.now() / 1000);
        saveSession({ access_token: params.access_token, refresh_token: params.refresh_token, expires_at: now + (+params.expires_in || HOUR), user: null });
        A._pendingTokenUser = true;
        try { history.replaceState(null, '', location.pathname + location.search + '#/'); } catch (e) { location.hash = '#/'; }
      }
    }
    if (/error=/.test(rawHash) && /access_token|error_description/.test(rawHash)) {
      A.ui.error = '이메일 인증 링크가 만료되었거나 이미 사용되었어요. 다시 로그인하거나 인증 메일을 다시 받아 주세요.';
      try { history.replaceState(null, '', location.pathname + location.search + '#/'); } catch (e) {}
    }
    var saved = readJSON(SESSION_KEY);
    if (saved && saved.access_token) { A.session = saved; A.profile = readJSON(PROFILE_KEY); }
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
    }).then(function () { return applySignupMeta(); }).then(function () { return A.pullStudy(); }).then(function () { return A.state(); });
  };

  A.state = function () { return { authed: !!A.session, session: A.session, profile: A.profile, offline: A.offline }; };
  A.isAuthed = function () { return !!A.session && !!A.session.access_token; };
  A.sessionUser = function () { return A.session ? A.session.user : null; };
  A.profileData = function () { return A.profile; };

  A.setMode = function (m) { A.ui.mode = m === 'signup' ? 'signup' : 'login'; A.ui.error = ''; A.ui.notice = ''; emit(); };
  A.openPrivacy = function () { A.ui.showPrivacy = true; emit(); };
  A.closePrivacy = function () { A.ui.showPrivacy = false; emit(); };

  A.signIn = function (email, password) {
    A.ui.busy = true; A.ui.error = ''; A.ui.notice = ''; emit();
    return api('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: email, password: password } })
      .then(function (d) {
        saveSession(d); A.ui.busy = false; A.ui.error = '';
        return fetchProfile().then(function () { return applySignupMeta(); }).then(function () { return A.pullStudy(); }).then(function () { return { ok: true }; });
      })
      .catch(function (e) { A.ui.busy = false; A.ui.error = friendlyError(e); return { ok: false, error: A.ui.error }; });
  };

  A.signUp = function (email, password, meta) {
    A.ui.busy = true; A.ui.error = ''; A.ui.notice = ''; emit();
    return api('/auth/v1/signup?redirect_to=' + encodeURIComponent(redirectTo()), { method: 'POST', body: { email: email, password: password, data: meta || {} } })
      .then(function (d) {
        A.ui.busy = false;
        if (d && d.session && d.session.access_token) {
          saveSession(d);
          return fetchProfile().then(function () { return applySignupMeta(); }).then(function () { return { ok: true, confirmed: true }; });
        }
        A.ui.mode = 'verify'; A.ui.verifyEmail = email; A.ui.verifyKind = 'signup'; A.ui.draft = null;
        A.ui.notice = '가입 신청이 접수됐어요. ' + email + ' 로 보낸 인증 메일을 눌러 본인 확인을 마치면 로그인됩니다.';
        return { ok: true, confirmed: false };
      })
      .catch(function (e) { A.ui.busy = false; A.ui.error = friendlyError(e); return { ok: false, error: A.ui.error }; });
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
    var done = function () { clearSession(); A.ui.mode = 'login'; A.ui.error = ''; A.ui.notice = '로그아웃됐어요.'; emit(); };
    if (!tok) { done(); return Promise.resolve(); }
    return api('/auth/v1/logout', { method: 'POST', token: tok }).catch(function () {}).then(done);
  };

  A.deleteAccount = function () {
    return ensureToken().then(function (tok) {
      return api('/rest/v1/rpc/delete_my_account', { method: 'POST', token: tok, headers: { 'Prefer': 'return=minimal' }, body: {} });
    }).then(function () {
      try {
        Object.keys(localStorage).forEach(function (k) { if (k.indexOf('ns.') === 0) localStorage.removeItem(k); });
      } catch (e) {}
      clearSession(); A.ui.mode = 'login'; A.ui.notice = '회원 탈퇴가 완료됐어요. 저장된 학습 기록과 프로필이 삭제됐습니다.'; A.ui.error = '';
      emit();
      return { ok: true };
    }).catch(function (e) { A.ui.error = friendlyError(e); emit(); return { ok: false, error: A.ui.error }; });
  };

  A.updateSurvey = function (patch) {
    return patchProfile(patch).then(function () { return A.fetchProfile(); }).catch(function () { return null; });
  };

  /* ── 학습 데이터 DB 동기화 (profiles.study_data) ── */
  var studyKeys = ['lpn.wrong', 'lpn.hours', 'lpn.stats', 'lpn.mockHistory'];
  function localStudy() {
    var out = {};
    studyKeys.forEach(function (k) { var v = readJSON('ns.' + k); if (v !== null) out[k] = v; });
    return out;
  }
  function mergeStudy(local, remote) {
    var out = Object.assign({}, local);
    if (remote && typeof remote === 'object') {
      Object.keys(remote).forEach(function (k) {
        if (k === 'lpn.wrong' && remote[k] && typeof remote[k] === 'object') {
          var merged = Object.assign({}, remote[k], out[k] || {});
          Object.keys(remote[k]).forEach(function (id) {
            if (!out[k] || !out[k][id]) merged[id] = remote[k][id];
            else merged[id] = (out[k][id].wrongCount || 0) >= (remote[k][id].wrongCount || 0) ? out[k][id] : remote[k][id];
          });
          out[k] = merged;
        } else if (k === 'lpn.hours' && remote[k] && typeof remote[k] === 'object') {
          var lh = out[k] || {}; var rh = remote[k];
          out[k] = { theory: Math.max(lh.theory || 0, rh.theory || 0), practice: Math.max(lh.practice || 0, rh.practice || 0), hospital: Math.max(lh.hospital || 0, rh.hospital || 0) };
        } else if (Array.isArray(remote[k])) {
          var arr = (out[k] || []).slice();
          remote[k].forEach(function (x) { var s = JSON.stringify(x); if (!arr.some(function (y) { return JSON.stringify(y) === s; })) arr.push(x); });
          arr.sort(function (a, b) { return (a.at || 0) - (b.at || 0); });
          out[k] = arr.slice(-60);
        } else if (out[k] === undefined) { out[k] = remote[k]; }
      });
    }
    return out;
  }
  A.pullStudy = function () {
    if (!A.session) return Promise.resolve();
    return fetchProfile().then(function (p) {
      var remote = p && p.study_data;
      var local = localStudy();
      if (remote && typeof remote === 'object') {
        var merged = mergeStudy(local, remote);
        Object.keys(merged).forEach(function (k) { writeJSON('ns.' + k, merged[k]); });
      }
      // 로컬에만 있던 기록(빠른 새로고침 전에 저장된 것 포함)도 DB로 다시 합칩니다.
      if (Object.keys(localStudy()).length) A.scheduleSync();
    }).catch(function () {});
  };
  var pushTimer = null;
  function pushNow() {
    if (!A.session || !A.session.user) return;
    ensureToken().then(function (tok) {
      var data = localStudy();
      return fetch(SUPABASE_URL + '/rest/v1/profiles?id=eq.' + encodeURIComponent(A.session.user.id), {
        method: 'PATCH', keepalive: true,
        headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': 'Bearer ' + tok, 'Content-Type': 'application/json', 'Prefer': 'return=minimal' },
        body: JSON.stringify({ study_data: data })
      });
    }).catch(function () {});
  }
  A.scheduleSync = function () {
    if (!A.session) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(function () {
      ensureToken().then(function (tok) {
        return api('/rest/v1/profiles?id=eq.' + encodeURIComponent(A.session.user.id), { method: 'PATCH', token: tok, headers: { 'Prefer': 'return=minimal' }, body: { study_data: localStudy() } });
      }).catch(function () {});
    }, 400);
  };
  A.flushSync = function () { clearTimeout(pushTimer); pushNow(); };
  window.addEventListener('pagehide', function () { if (A.session) pushNow(); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && A.session) pushNow(); });

  A.friendlyError = friendlyError;

  /* ── 화면: 회원가입 게이트 · 개인정보 처리방침 ── */
  var AFF = [
    ['', '선택 안 함'],
    ['nursing_student', '간호학과 재학 중'],
    ['highschool_prep', '간호학과 입학 준비 고등학생'],
    ['hospital_staff', '병원 취업(현직)'],
    ['other', '기타']
  ];
  A.affLabel = function (v) { for (var i = 0; i < AFF.length; i++) if (AFF[i][0] === (v || '')) return AFF[i][1]; return '선택 안 함'; };
  A.genderLabel = function (v) { return v === 'female' ? '여성' : v === 'male' ? '남성' : '선택 안 함'; };
  A.AFF = AFF;

  A.privacyHTML = function () {
    return '<div class="pv-card" role="dialog" aria-modal="true" aria-labelledby="pv-title">' +
      '<div class="pv-head"><h2 id="pv-title">개인정보 처리방침</h2><button class="icon-btn" data-act="auth-privacy-close" aria-label="닫기">×</button></div>' +
      '<div class="pv-body">' +
        '<p class="pv-lead">NurseMate(핵심기본간호술 20 · 간호조무사 국가시험 준비, 이하 "서비스")는 「개인정보 보호법」 제15조(개인정보의 수집·이용), 제22조(동의를 받는 방법), 제30조(개인정보 처리방침의 수립 및 공개)에 따라 아래와 같이 개인정보를 처리합니다.</p>' +
        '<h3>1. 개인정보의 처리 목적 (제15조)</h3>' +
        '<ul><li><b>필수 항목</b> — 이메일·비밀번호: 회원 식별, 로그인, 본인 확인(이메일 인증), 서비스 제공 및 계정 관리.</li>' +
        '<li><b>선택 항목</b> — 이름(또는 닉네임), 나이, 성별, 직업 여부/소속 구분, 학교명 또는 병원명: <b>이용자들의 수요를 조사</b>하고 더 필요한 기능을 정하기 위한 통계·서비스 개선 목적으로만 이용합니다.</li></ul>' +
        '<h3>2. 처리하는 개인정보의 항목</h3>' +
        '<table class="pv-table"><thead><tr><th>구분</th><th>항목</th><th>동의</th></tr></thead><tbody>' +
        '<tr><td>필수</td><td>이메일, 비밀번호(암호화 저장), 개인정보 수집·이용 동의 여부, 동의 시각</td><td>필수 동의</td></tr>' +
        '<tr><td>선택</td><td>이름(닉네임), 나이, 성별, 직업 여부/소속 구분(간호학과 재학 중 · 간호학과 입학 준비 고등학생 · 병원 취업(현직) · 기타), 학교명 또는 병원명</td><td>선택 동의 (미동의 가능)</td></tr>' +
        '</tbody></table>' +
        '<p>수집 과정에서 IP 주소·접속 기록·기기 정보가 서비스 제공 및 보안을 위해 자동으로 생성될 수 있습니다. 자유 선택 항목은 <b>작성하지 않아도 회원가입과 모든 무료 기능을 그대로 이용</b>할 수 있으며, 동의하지 않아도 어떠한 불이익도 없습니다(제22조 제3항·제4항).</p>' +
        '<h3>3. 개인정보의 보유 및 이용 기간</h3>' +
        '<p><b>회원 탈퇴 시 지체 없이 파기</b>합니다. 다만 관계 법령에 따라 보존해야 하는 경우 해당 기간 동안 보관 후 파기합니다. 선택 항목에 동의하지 않은 경우 해당 항목은 애초에 저장되지 않습니다.</p>' +
        '<h3>4. 개인정보의 파기 절차 및 방법</h3>' +
        '<p>탈퇴 요청 시 회원 계정과 프로필(선택 항목 포함), 학습 기록이 즉시 삭제됩니다. 전자적 파일은 복구할 수 없는 방법으로 삭제합니다.</p>' +
        '<h3>5. 개인정보의 제3자 제공</h3>' +
        '<p>서비스는 이용자의 개인정보를 제3자에게 판매하거나 제공하지 않습니다. 다만 법령에 따라 요구되는 경우는 예외로 합니다.</p>' +
        '<h3>6. 개인정보 처리의 위탁 및 분리 보관 (제30조)</h3>' +
        '<p>데이터베이스 및 이메일 인증을 위해 <b>Supabase</b>(글로벌 클라우드 보안 인프라)에 처리를 위탁하며, 모든 통신은 <b>HTTPS/TLS</b>로 암호화됩니다. 프론트엔드에는 공개(anon) 키만 사용하고 관리자 전용 키(service_role)는 노출하지 않습니다.</p>' +
        '<table class="pv-table"><thead><tr><th>구분</th><th>무엇을 관리하나요</th><th>누가 · 어떻게 관리하나요</th></tr></thead><tbody>' +
        '<tr><td><b>사이트 관리자 직접 관리</b></td><td>이용자가 <b>선택 동의</b>하여 입력한 수요조사 항목만 — 이름(닉네임), 나이, 성별, 직업 여부/소속 구분, 학교명 또는 병원명</td><td>사이트 관리자가 <b>관리자 계정 인증을 거친 관리자 전용 대시보드</b>에서 수요조사·서비스 개선 목적으로만 직접 관리합니다. 이메일과 비밀번호는 이 화면에 전달되지 않습니다.</td></tr>' +
        '<tr><td><b>서버 보안 업체 분리 관리</b></td><td>이메일, 암호화된 비밀번호 등 계정 인증 정보</td><td><b>Supabase Auth</b>(글로벌 클라우드 보안 인프라)에서 <b>전송 구간 암호화(HTTPS/TLS)</b>, <b>비밀번호 단방향 해시</b>(원문 복원 불가), <b>행 단위 접근 제어(RLS)</b>로 분리 보관·관리합니다. 관리자 화면으로 이관되지 않으며 <b>비밀번호 원문은 운영자와 관리자를 포함해 누구도 열람할 수 없습니다.</b></td></tr>' +
        '</tbody></table>' +
        '<h3>7. 정보주체의 권리·의무 및 행사 방법</h3>' +
        '<p>이용자는 언제든지 자신의 개인정보를 <b>열람·정정</b>하거나 <b>삭제(회원 탈퇴)</b> 및 처리 정지를 요구할 수 있습니다. 「기록」 탭의 계정 메뉴에서 직접 탈퇴할 수 있습니다.</p>' +
        '<h3>8. 동의를 거부할 권리</h3>' +
        '<p>필수 항목의 동의를 거부할 수 있으나 이 경우 회원가입이 제한됩니다. <b>선택 항목은 동의를 거부하거나 입력하지 않아도 회원가입 및 모든 무료 기능 이용에 아무런 제한이 없습니다.</b></p>' +
        '<h3>9. 안전성 확보 조치</h3>' +
        '<p>개인정보는 데이터베이스 행 수준 보안(RLS)으로 본인만 접근하도록 제한하고, 비밀번호는 단방향 해시로 저장하며, 이메일 인증을 거친 이용자만 로그인할 수 있습니다. 관리자도 <b>관리자 계정(she68132@gmail.com)으로 인증된 경우에만</b> 수요조사 항목을 볼 수 있고, 그 통계에는 <b>이메일 등 민감 정보가 전혀 포함되지 않습니다.</b></p>' +
        '<h3>10. 개인정보 보호책임자 및 문의</h3>' +
        '<p>운영: NurseMate · 문의: she68132@gmail.com</p>' +
        '<h3>11. 처리방침의 변경</h3>' +
        '<p>이 방침이 바뀌면 서비스 안에 공지하며, 중요한 변경은 회원에게 알립니다. 시행일: 2026년 12월 19일.</p>' +
        '<p class="small muted">근거 법령: 「개인정보 보호법」 제15조(개인정보의 수집·이용), 제22조(동의를 받는 방법 — 필수/선택 분리), 제30조(개인정보 처리방침).</p>' +
      '</div>' +
      '<div class="pv-foot"><button class="btn primary block" data-act="auth-privacy-close">확인했어요</button></div>' +
    '</div>';
  };

  A.gateHTML = function () {
    var ui = A.ui;
    var mode = ui.mode;
    var dft = ui.draft || {};
    function sel(v, cur) { return v === cur ? ' selected' : ''; }
    var html = '<div class="gate-wrap" data-view="gate">' +
      '<header class="gate-brand"><span class="gate-mark" aria-hidden="true">+</span><div><h1>NurseMate</h1><p>핵심기본간호술 20 · 간호조무사 국가시험 준비</p></div></header>' +
      '<section class="gate-hero">' +
        '<span class="gate-free">100% 무료</span>' +
        '<h2>모든 기능을 무료로 쓰려면<br>회원가입·로그인만 해 주세요</h2>' +
        '<p class="gate-why"><b>회원가입이 필요한 이유는 “이용자들의 수요를 조사하기 위해서”</b>예요. 어떤 분들이 간호술과 간호조무사 국시를 준비하는지 알려주시면, 꼭 필요한 기능을 더 정확하게 만들 수 있어요. 간호술 20종·실습 시뮬레이터·OSCE·단어장·간호조무사 국시 문제은행까지 <b>전부 무료</b>입니다.</p>' +
        '<div class="gate-trust" role="note" aria-label="개인정보 보호 안내">' +
          '<p class="gate-trust-title">🔐 보안 걱정 없이 쓰세요 — 정보를 나눠서 안전하게 관리해요</p>' +
          '<ul>' +
            '<li><b>사이트 관리자가 직접 관리하는 정보</b> — 이용자가 <b>선택 동의하고 입력한 수요조사 항목(이름·나이·성별·학교/병원명·직업 여부)</b>만, 사이트 관리자가 <b>관리자 계정 인증을 거친 전용 대시보드</b>에서 수요조사와 서비스 개선 목적으로만 직접 관리합니다.</li>' +
            '<li><b>서버 보안 업체가 분리 관리하는 정보</b> — <b>이메일·암호화된 비밀번호 등 계정 인증 정보</b>는 글로벌 클라우드 보안 인프라(<b>Supabase Auth</b>)에서 <b>전송 구간 암호화(HTTPS/TLS)</b>, <b>비밀번호 단방향 해시</b>, <b>행 단위 접근 제어(RLS)</b>로 안전하게 분리 보관·관리합니다. 관리자 화면으로 따로 옮겨지지 않고, <b>비밀번호 원문은 누구도 열람할 수 없습니다.</b></li>' +
          '</ul>' +
        '</div>' +
      '</section>';

    if (A.offline) {
      html += '<div class="gate-offline" role="alert"><b>보안 서버에 연결할 수 없어요</b><p>지금 Pickle 앱 안의 미니앱 화면으로 보고 있다면 외부 보안 서버(Supabase) 연결이 막혀 있을 수 있어요. 브라우저에서 <a href="https://nursemate.pages.dev" target="_blank" rel="noopener">nursemate.pages.dev</a> 를 열면 회원가입·로그인 후 모든 기능을 무료로 이용할 수 있어요.</p></div>';
    }

    if (mode === 'verify') {
      html += '<section class="gate-card" aria-live="polite">' +
        '<h3>📩 인증 메일을 보냈어요</h3>' +
        '<p class="gate-verify-to"><b>' + esc(ui.verifyEmail) + '</b></p>' +
        '<ol class="gate-help"><li>받은편지함에서 <b>NurseMate 인증 메일</b>을 열고 <b>인증 링크</b>를 눌러 주세요.</li><li>인증이 끝나면 이 화면에서 로그인하면 모든 기능이 열립니다.</li><li>메일이 안 보이면 스팸함을 확인해 주세요. 무료 요금제 이메일 서버는 <b>시간당 발송 수가 적어</b> 메일이 늦거나 한도에 걸릴 수 있어요.</li></ol>' +
        (ui.notice ? '<p class="gate-note ok">' + esc(ui.notice) + '</p>' : '') +
        (ui.error ? '<p class="gate-note err" role="alert">' + esc(ui.error) + '</p>' : '') +
        '<div class="gate-actions"><button class="btn primary block" data-act="auth-resend"' + (ui.busy ? ' disabled' : '') + '>' + (ui.busy ? '보내는 중…' : '인증 메일 다시 보내기') + '</button>' +
        '<button class="btn ghost block" data-act="auth-mode" data-mode="login">로그인 화면으로</button></div>' +
      '</section>';
    } else {
      html += '<section class="gate-card">' +
        '<div class="gate-tabs" role="tablist" aria-label="로그인 또는 회원가입">' +
          '<button class="gate-tab' + (mode === 'login' ? ' on' : '') + '" role="tab" aria-selected="' + (mode === 'login') + '" data-act="auth-mode" data-mode="login" id="gate-tab-login">로그인</button>' +
          '<button class="gate-tab' + (mode === 'signup' ? ' on' : '') + '" role="tab" aria-selected="' + (mode === 'signup') + '" data-act="auth-mode" data-mode="signup" id="gate-tab-signup">회원가입</button>' +
        '</div>';

      if (ui.notice) html += '<p class="gate-note ok">' + esc(ui.notice) + '</p>';
      if (ui.error) html += '<p class="gate-note err" role="alert">' + esc(ui.error) + '</p>';

      if (mode === 'login') {
        html += '<form class="gate-form" id="gate-login-form" novalidate>' +
          '<label class="gate-field"><span>이메일</span><input id="gate-email" name="email" type="email" autocomplete="email" inputmode="email" placeholder="example@email.com" value="' + esc(ui.lastEmail || '') + '" required></label>' +
          '<label class="gate-field"><span>비밀번호</span><input id="gate-password" name="password" type="password" autocomplete="current-password" placeholder="8자 이상" required></label>' +
          '<button class="btn primary block gate-submit" type="submit" id="gate-login-btn"' + (ui.busy ? ' disabled' : '') + '>' + (ui.busy ? '로그인 중…' : '로그인') + '</button>' +
          '<p class="gate-small">계정이 없나요? <button type="button" class="link-btn" data-act="auth-mode" data-mode="signup">무료 회원가입</button></p>' +
          '<button type="button" class="link-btn gate-resend" data-act="auth-resend" data-email="' + esc(ui.lastEmail || '') + '">인증 메일을 못 받았나요? 다시 보내기</button>' +
        '</form>';
      } else {
        html += '<form class="gate-form" id="gate-signup-form" novalidate>' +
          '<label class="gate-field"><span>이메일 <em class="req">필수</em></span><input id="gate-email" name="email" type="email" autocomplete="email" inputmode="email" placeholder="example@email.com" value="' + esc(dft.email || '') + '" required></label>' +
          '<label class="gate-field"><span>비밀번호 <em class="req">필수</em></span><input id="gate-password" name="password" type="password" autocomplete="new-password" placeholder="8자 이상" minlength="8" required></label>' +
          '<label class="gate-field"><span>비밀번호 확인 <em class="req">필수</em></span><input id="gate-password2" type="password" autocomplete="new-password" placeholder="한 번 더 입력" required></label>' +
          '<label class="gate-check"><input type="checkbox" id="gate-consent-required"' + (dft.required ? ' checked' : '') + '><span><b>[필수]</b> 「개인정보 보호법」 제15조·제22조에 따라 <b>이메일·비밀번호</b>의 수집·이용(회원 식별, 서비스 제공, 탈퇴 시 지체 없이 파기)에 동의합니다.</span></label>' +
          '<button type="button" class="link-btn gate-privacy-link" data-act="auth-privacy-open">📄 개인정보 처리방침 전문 보기</button>' +
          '<fieldset class="gate-optional">' +
            '<legend>선택 정보 <span>— 전부 선택 사항이에요</span></legend>' +
            '<p class="gate-opt-note">아래 항목은 <b>이용자 수요조사</b>를 위한 선택 사항이에요. <b>하나도 쓰지 않아도 회원가입과 모든 무료 기능 이용에 아무런 문제가 없어요.</b></p>' +
            '<label class="gate-check"><input type="checkbox" id="gate-consent-optional"' + (dft.optional ? ' checked' : '') + '><span><b>[선택]</b> 이름(닉네임)·나이·성별·직업 여부(소속)·학교명 또는 병원명의 수집·이용(수요조사 및 서비스 개선)에 동의합니다. 동의하지 않아도 가입할 수 있어요.</span></label>' +
            '<div class="gate-opt-grid">' +
              '<label class="gate-field"><span>이름 또는 닉네임 <em class="opt">선택</em></span><input id="gate-name" name="display_name" type="text" maxlength="30" placeholder="예: 태경 / 간호준비생" autocomplete="nickname" value="' + esc(dft.name || '') + '"></label>' +
              '<label class="gate-field"><span>나이 <em class="opt">선택</em></span><input id="gate-age" name="age" type="number" inputmode="numeric" min="1" max="120" placeholder="예: 18" autocomplete="off" value="' + esc(dft.ageRaw || '') + '"></label>' +
              '<label class="gate-field"><span>성별 <em class="opt">선택</em></span><select id="gate-gender" name="gender"><option value="">선택 안 함</option><option value="female"' + sel('female', dft.gender) + '>여성</option><option value="male"' + sel('male', dft.gender) + '>남성</option></select></label>' +
              '<label class="gate-field"><span>직업 여부 · 소속 구분 <em class="opt">선택</em></span><select id="gate-affiliation" name="affiliation_type">' +
                AFF.map(function (x) { return '<option value="' + x[0] + '"' + sel(x[0], dft.aff) + '>' + esc(x[1]) + '</option>'; }).join('') + '</select></label>' +
              '<label class="gate-field gate-full"><span>학교명 또는 병원명 <em class="opt">선택</em></span><input id="gate-org" name="organization_name" type="text" maxlength="60" placeholder="예: OO고등학교 / OO대학교 간호학과 / OO병원" autocomplete="organization" value="' + esc(dft.org || '') + '"></label>' +
            '</div>' +
          '</fieldset>' +
          '<button class="btn primary block gate-submit" type="submit" id="gate-signup-btn"' + (ui.busy ? ' disabled' : '') + '>' + (ui.busy ? '가입하는 중…' : '100% 무료로 회원가입') + '</button>' +
          '<p class="gate-small">이미 계정이 있나요? <button type="button" class="link-btn" data-act="auth-mode" data-mode="login">로그인</button></p>' +
        '</form>';
      }
      html += '</section>';
    }

    html += '<footer class="gate-foot"><p>모든 기능 100% 무료 · 광고 없음 · 개인정보는 필요할 때만</p><p class="small muted">이용자 수요조사를 위해 최소한의 정보만 받아요. 선택 항목은 언제든 비워 두어도 괜찮아요.</p>' +
      '<button class="link-btn" data-act="auth-privacy-open">개인정보 처리방침</button></footer>';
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
    A.ui.draft = { email: email, name: g('gate-name'), ageRaw: g('gate-age'), gender: g('gate-gender'), aff: g('gate-affiliation'), org: g('gate-org'), required: required, optional: optional };
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) return { ok: false, error: '올바른 이메일 주소를 입력해 주세요.' };
    if (pass.length < 8) return { ok: false, error: '비밀번호는 8자 이상으로 정해 주세요.' };
    if (pass !== pass2) return { ok: false, error: '비밀번호와 비밀번호 확인이 서로 달라요.' };
    if (!required) return { ok: false, error: '[필수] 개인정보 수집·이용에 동의해 주세요. (필수 항목 동의 없이는 가입할 수 없어요)' };
    var meta = {};
    if (optional) {
      var name = g('gate-name').trim(); var ageRaw = g('gate-age').trim(); var gender = g('gate-gender'); var aff = g('gate-affiliation'); var org = g('gate-org').trim();
      var age = ageRaw ? parseInt(ageRaw, 10) : null;
      if (ageRaw && (!Number.isFinite(age) || age < 1 || age > 120)) return { ok: false, error: '나이는 1~120 사이 숫자로 입력하거나 비워 주세요.' };
      meta = { survey_consent: true };
      if (name) meta.display_name = name;
      if (age) meta.age = age;
      if (gender) meta.gender = gender;
      if (aff) meta.affiliation_type = aff;
      if (org) meta.organization_name = org;
    } else {
      meta = { survey_consent: false };
    }
    return { ok: true, email: email, password: pass, meta: meta };
  };

  A.renderAccount = function () {
    var s = A.session || {}; var u = s.user || {};
    var p = A.profile || {};
    return '<section class="card account-card" id="account-card">' +
      '<div class="hd"><h3>내 계정</h3><span class="tag ok">100% 무료</span></div>' +
      '<p class="acc-email">' + esc(u.email || '') + '</p>' +
      '<dl class="acc-list">' +
        '<div><dt>이름</dt><dd>' + esc(p.display_name || '미입력 (선택)') + '</dd></div>' +
        '<div><dt>나이</dt><dd>' + (p.age ? esc(p.age) + '세' : '미입력 (선택)') + '</dd></div>' +
        '<div><dt>성별</dt><dd>' + A.genderLabel(p.gender) + '</dd></div>' +
        '<div><dt>소속 · 직업</dt><dd>' + esc(A.affLabel(p.affiliation_type)) + '</dd></div>' +
        '<div><dt>학교 · 병원</dt><dd>' + esc(p.organization_name || '미입력 (선택)') + '</dd></div>' +
        '<div><dt>수요조사 동의</dt><dd>' + (p.survey_consent ? '동의함' : '동의 안 함 (학습에는 제한 없음)') + '</dd></div>' +
      '</dl>' +
      '<div class="acc-actions"><button class="btn sm" data-act="account-edit" id="account-edit-btn">선택 정보 수정</button><button class="btn sm ghost" data-act="auth-logout" id="auth-logout-btn">로그아웃</button><button class="btn sm danger" data-act="account-delete" id="account-delete-btn">회원 탈퇴</button></div>' +
      '<p class="small muted acc-note">회원 탈퇴 시 계정과 저장된 학습 기록·프로필이 즉시 삭제됩니다.</p>' +
    '</section>';
  };

  A.accountModalHTML = function (modal) {
    if (!modal) return '';
    var p = A.profile || {};
    if (modal === 'edit') {
      return '<div class="pv-backdrop" data-act="account-modal-backdrop"><div class="pv-card" role="dialog" aria-modal="true" aria-labelledby="acc-edit-title">' +
        '<div class="pv-head"><h2 id="acc-edit-title">선택 정보 수정</h2><button class="icon-btn" data-act="account-modal-close" aria-label="닫기">×</button></div>' +
        '<div class="pv-body"><p class="small muted">선택 항목은 비워 두어도 됩니다. 저장하면 수요조사에 반영돼요.</p>' +
        '<div class="gate-opt-grid">' +
        '<label class="gate-field"><span>이름 또는 닉네임</span><input id="acc-edit-name" type="text" maxlength="30" value="' + esc(p.display_name || '') + '"></label>' +
        '<label class="gate-field"><span>나이</span><input id="acc-edit-age" type="number" min="1" max="120" value="' + esc(p.age || '') + '"></label>' +
        '<label class="gate-field"><span>성별</span><select id="acc-edit-gender"><option value="">선택 안 함</option><option value="female"' + (p.gender === 'female' ? ' selected' : '') + '>여성</option><option value="male"' + (p.gender === 'male' ? ' selected' : '') + '>남성</option></select></label>' +
        '<label class="gate-field"><span>직업 여부 · 소속 구분</span><select id="acc-edit-aff">' + AFF.map(function (x) { return '<option value="' + x[0] + '"' + ((p.affiliation_type || '') === x[0] ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select></label>' +
        '<label class="gate-field gate-full"><span>학교명 또는 병원명</span><input id="acc-edit-org" type="text" maxlength="60" value="' + esc(p.organization_name || '') + '"></label>' +
        '</div></div>' +
        '<div class="pv-foot"><button class="btn primary block" data-act="account-edit-save">저장</button><button class="btn ghost block" data-act="account-modal-close">취소</button></div>' +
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

  window.NS_AUTH = A;
})();
