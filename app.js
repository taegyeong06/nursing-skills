/* Rnloom — 연습장 (순수 프론트엔드, 의존성 없음) */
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
  var ART = window.NS_ART || {};
  var SIM23 = window.NS_SIM23 || null;
  var LPN = window.NS_LPN || null;
  var RN = window.NS_RN || null;
  var PROF = window.NS_PROFANITY || null;
  var AUDIO_MAP = window.NS_AUDIO_MAP || {};
  var AD_SLOT = window.NS_AD_SLOT || null;
  function profCheck(text) { return PROF ? PROF.check(text) : { ok: true, blocked: false }; }
  var AUTH = window.NS_AUTH || null;
  /* v1.2.2 — 비로그인 둘러보기(게스트) + 기능 잠금 */
  function isGuest() { return !!(AUTH && AUTH.isAuthed && !AUTH.isAuthed()); }
  function guestLock(feature) { if (AUTH && AUTH.guestLock) AUTH.guestLock(feature || ''); }
  var GUEST_ACT_ALLOW = {
    'settings-open': 1, 'settings-close': 1, 'theme-set': 1,
    'mode-to-nurse': 1, 'mode-to-student': 1, 'mode-toggle': 1,
    'grade-filter': 1, 'filter': 1, 'clearq': 1,
    'open-tutorial': 1, 'tut-next': 1, 'tut-prev': 1, 'tut-skip': 1, 'tut-grade': 1,
    'open': 1,
    'terms-subject': 1, 'terms-sort-open': 1, 'terms-sort-close': 1, 'terms-sort-backdrop': 1, 'terms-sort-set': 1, 'terms-listfilter': 1, 'terms-top': 1, 'terms-clearq': 1,
    /* v2.61.0 — 술기 진단 퀴즈 허브 유형 탭 둘러보기만 허용 (퀴즈 시작·선택·제출·채점은 로그인 잠금) */
    'sq-tab': 1,
    'lab-cat': 1, 'lab-open': 1, 'nanda-domain': 1, 'nanda-open': 1,
    'badge-view': 1, 'install-tab': 1, 'install-now': 1, 'sns-soon': 1, 'contact-send': 1,
    'auth-mode': 1, 'auth-privacy-open': 1, 'auth-privacy-close': 1, 'auth-privacy-backdrop': 1, 'auth-recover': 1, 'auth-resend': 1, 'pw-toggle': 1,
    'guest-lock-close': 1, 'guest-lock-login': 1, 'guest-lock-backdrop': 1
  };
  function guestActionAllowed(act, t) {
    if (GUEST_ACT_ALLOW[act]) return true;
    if (act === 'terms-tab') return (t.getAttribute('data-t') || 'list') === 'list';
    if (act === 'lpn-tab' || act === 'rn-tab') return (t.getAttribute('data-tab') || 'guide') === 'guide';
    return false;
  }
  function guestFeatureLabel(act, t) {
    if (!act) return '';
    if (act.indexOf('v2-') === 0) return '홈 퀵 도구';
    if (act.indexOf('video-') === 0) return '술기 2분 영상';
    if (act.indexOf('osce') === 0) return 'OSCE 실전 모의시험';
    if (act.indexOf('terms') === 0) {
      if (act === 'terms-tab') { var tt0 = t.getAttribute('data-t'); return tt0 === 'wrong' ? '단어장 오답 노트' : (tt0 === 'flash' ? '단어장 플래시카드' : '단어장 4지선다 퀴즈'); }
      if (act.indexOf('terms-flash') === 0) return '단어장 플래시카드';
      if (act === 'terms-quiz-start' || act === 'terms-quiz-pick' || act === 'terms-quiz-next' || act === 'terms-quiz-retry' || act === 'terms-quiz-wrongstart') return '단어장 4지선다 퀴즈';
      if (act === 'terms-speak') return '단어 발음 듣기';
      if (act === 'terms-mark' || act === 'terms-wrong-remove') return '단어장 암기 체크 · 오답 노트';
      if (act === 'terms-add' || act === 'terms-del') return '내 단어 카드 추가';
      if (act === 'terms-hide' || act === 'terms-row-reveal') return '단어장 뜻 가리기';
      return '의학용어 단어장 학습';
    }
    /* v2.61.0 — 술기 진단 퀴즈(준비물 · 핵심 수치 · 절차) — 비로그인 시작·선택·제출·채점 잠금 */
    if (act.indexOf('sq-') === 0) return '술기 진단 퀴즈';
    /* v2.61.0 — 임상 현장 팁(이론 vs 실제): 비로그인 도움돼요·오류 제보·바로보기 잠금 */
    if (act.indexOf('ct-') === 0) return '임상 현장 팁';
    if (act === 'fav') return '즐겨찾기';
    if (act === 'open-weak') return '취약 카드 모아보기';
    if (act === 'open-scripts' || act.indexOf('tts') === 0) return '환자 안내 멘트 · 음성 듣기';
    if (act === 'open-grades' || act === 'grades-save' || act === 'grade-toggle' || act === 'grade-tab' || act === 'tut-finish') return '학년별 진도 설정';
    if (act === 'check' || act === 'tasktab' || act.indexOf('memo-') === 0 || act.indexOf('quiz-') === 0) return '술기 체크리스트 · 순서 퀴즈';
    if (act.indexOf('timer') === 0 || act === 'mark' || act.indexOf('sup-') === 0 || act === 'aseptic') return '실기 타이머 · 감독관 채점';
    if (act.indexOf('card-') === 0) return '암기 카드 학습';
    if (act.indexOf('sim-') === 0) return '상황 시나리오 실습';
    /* v1.3.1 — 임상 검사수치(Lab) · Y-site · NANDA */
    if (act === 'lab-search') return '임상 검사수치 검색';
    if (act === 'lab-copy') return '검사수치 항목 복사';
    if (act === 'lab-abga-run') return 'ABGA 산-염기 판독';
    if (act.indexOf('lab-quiz') === 0) return '랜덤 ABGA · Panic 판독 퀴즈';
    if (act.indexOf('lab-') === 0 && act !== 'lab-item' && act !== 'lab-next' && act.indexOf('lab-ord') !== 0 && act !== 'lab-num-submit' && act !== 'lab-opt' && act !== 'lab-prep-done' && act !== 'lab-retry') return '임상 검사수치 · ABGA';
    if (act.indexOf('iv-') === 0) return 'Y-site 호환성 검사';
    if (act.indexOf('nanda-') === 0) return (act === 'nanda-copy') ? 'NANDA 간호진단 원클릭 복사' : 'NANDA 간호진단';
    if (act.indexOf('sim-') === 0 || act.indexOf('lab-') === 0 || act.indexOf('hyg-') === 0 || act.indexOf('waste-') === 0 || act.indexOf('rx-') === 0 || act.indexOf('gfx-') === 0 || act === 'fluid-tap' || act === 'fluid-confirm') return '그래픽 실습 시뮬레이터';
    if (act.indexOf('lpn') === 0) return '간호조무사 국시 연습';
    if (act.indexOf('rn') === 0) return '간호사 국시 연습';
    if (act.indexOf('chart') === 0) return '차팅(간호기록) 연습';
    if (act.indexOf('pill-') === 0 || act.indexOf('shift-') === 0 || act.indexOf('sbar-') === 0 || act === 'routine-toggle' || act === 'routine-reset') return '간호사 실무 도구';
    if (act.indexOf('hours-') === 0) return '이수시간 · 졸업기준 트래커';
    return '';
  }
  function guestLockedRouteInfo(r) {
    if (!r) return null;
    /* v2.61.0 — 비로그인(둘러보기)은 OSCE·술기 시뮬레이터에 들어갈 수 없다(라우트 진입 시 로그인 유도 모달 + 복귀).
       SIM_MAINT.on 은 패치 중 점검 모달 전용(false 유지)이고, 로그인·초대코드 체험 계정(isGuest() === false)은 30종 전부 이용한다. */
    if (r.view === 'osce') return { label: 'OSCE 실전 모의시험', back: '#/' };
    /* v2.61.0 — 비로그인(둘러보기)은 커뮤니티(#/community)에 들어갈 수 없다(라우트 진입 시 로그인 유도 모달 + 홈 복귀).
       로그인·초대코드 체험 계정(isGuest() === false)은 기존과 동일하게 커뮤니티를 정상 이용한다. */
    if (r.view === 'community') return { label: '커뮤니티', back: '#/' };
    if (r.view === 'charting') return { label: '차팅(간호기록) 연습', back: '#/' };
    if (r.view === 'hours') return { label: '이수시간 · 졸업기준 트래커', back: '#/' };
    if (r.view === 'weak') return { label: '취약 카드 모아보기', back: '#/' };
    if (r.view === 'grades') return { label: '학년별 진도 설정', back: '#/' };
    if (r.view === 'nurse' && r.tool && r.tool !== 'lab' && r.tool !== 'iv') return { label: '간호사 실무 도구', back: '#/nurse' };
    if (r.view === 'skill' && r.mode === 'sim') return { label: '그래픽 실습 시뮬레이터', back: '#/s/' + r.id + '/tasks' };
    return null;
  }
  var SCHOOLS = Array.isArray(window.NS_SCHOOLS) ? window.NS_SCHOOLS : [];
  var NURSING_CLINICAL_HOURS = 1080; /* 전국 간호학과 임상실습 이수시간 공통 고정 */
  var DEFAULT_TARGETS = { clinical: NURSING_CLINICAL_HOURS, volunteer: 40, coreSkillPass: 80 };
  var CLINICAL_AREAS = ['성인', '여성', '아동', '정신', '지역사회', '간호관리', '노인', '기본'];
  var LPN_KINDS = [['theory', '이론'], ['hospital', '병원급 실습'], ['practice', '일반 실습']];
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function currentProfile() { return (AUTH && AUTH.profileData && AUTH.profileData()) || {}; }
  function schoolObj() {
    var p = currentProfile();
    if (!p.school_id || p.school_id === 'other') return null;
    for (var i = 0; i < SCHOOLS.length; i++) if (SCHOOLS[i].id === p.school_id) return SCHOOLS[i];
    return null;
  }
  function parseCoreRule(rule) {
    if (!rule) return null;
    var m = String(rule).match(/(\d{2,3})\s*점/);
    return m ? parseInt(m[1], 10) : null;
  }
  function schoolDefaults() {
    var s = schoolObj();
    return {
      clinical: NURSING_CLINICAL_HOURS,
      volunteer: (s && typeof s.volunteerHours === 'number') ? s.volunteerHours : DEFAULT_TARGETS.volunteer,
      coreSkillPass: parseCoreRule(s && s.coreSkillRule) || DEFAULT_TARGETS.coreSkillPass,
      school: s
    };
  }
  function readCriteria() {
    var c = store.get('nursing.criteria', null);
    if (!c || typeof c !== 'object' || Array.isArray(c)) return null;
    if (c.cleared) return null; /* 되돌리기(서버 동기화용 tombstone) */
    var out = {};
    if (typeof c.volunteerTarget === 'number' && c.volunteerTarget > 0) out.volunteerTarget = c.volunteerTarget;
    if (typeof c.coreSkillPass === 'number' && c.coreSkillPass > 0) out.coreSkillPass = c.coreSkillPass;
    if (!Object.keys(out).length) return null;
    out.updatedAt = c.updatedAt || 0;
    return out;
  }
  function effectiveTargets() {
    var d = schoolDefaults(); var c = readCriteria() || {};
    var custom = (typeof c.volunteerTarget === 'number' || typeof c.coreSkillPass === 'number');
    return {
      clinical: NURSING_CLINICAL_HOURS,
      volunteer: typeof c.volunteerTarget === 'number' ? c.volunteerTarget : d.volunteer,
      coreSkillPass: typeof c.coreSkillPass === 'number' ? c.coreSkillPass : d.coreSkillPass,
      source: custom ? 'custom' : (d.school ? 'school' : 'default'),
      school: d.school
    };
  }
  /* 임상실습 목표는 1,080시간 고정 — 예전에 직접 입력했던 clinicalTarget 흔적을 정리 */
  function dropLegacyCriteriaClinical() {
    var raw = store.get('nursing.criteria', null);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw) || raw.cleared || !('clinicalTarget' in raw)) return;
    var next = Object.assign({}, raw); delete next.clinicalTarget;
    if (typeof next.volunteerTarget !== 'number' && typeof next.coreSkillPass !== 'number') { store.set('nursing.criteria', { cleared: true, updatedAt: Date.now() }); return; }
    next.updatedAt = Date.now();
    store.set('nursing.criteria', next);
  }
  function syncNursingTargets() {
    if (!AUTH || !AUTH.isAuthed || !AUTH.isAuthed()) return;
    var t = effectiveTargets(); var p = currentProfile();
    var cur = store.get('nursing.targets', null) || {};
    var sname = AUTH.schoolLabel ? AUTH.schoolLabel(p) : '';
    var next = { clinicalTarget: t.clinical, volunteerTarget: t.volunteer, coreSkillPass: t.coreSkillPass, source: t.source, schoolId: p.school_id || '', schoolName: sname, updatedAt: cur.updatedAt || 0 };
    if (cur.clinicalTarget !== next.clinicalTarget || cur.volunteerTarget !== next.volunteerTarget || cur.coreSkillPass !== next.coreSkillPass || cur.source !== next.source || cur.schoolId !== next.schoolId || cur.schoolName !== next.schoolName) {
      next.updatedAt = Date.now();
      store.set('nursing.targets', next);
      if (AUTH) AUTH.scheduleSync();
    }
  }
  var HOURS_MAX_ENTRIES = 2000; /* v2.61.0 — 주 단위 일괄 등록(최대 366일)에도 기존 기록이 조용히 잘리지 않도록 상한 확대(기존 400) */
  function allEntriesRaw(key) { var arr = store.get(key, []); return Array.isArray(arr) ? arr : []; }
  function readEntries(key) { return allEntriesRaw(key).filter(function (e) { return e && typeof e === 'object' && !e.del; }); }
  /* v2.61.0 — 같은 타입(임상/봉사) · 같은 날짜 기록이 이미 있는지(수정 대상 본인 id는 제외) */
  function hasEntryOnDate(key, date, exceptId) {
    if (!date) return false;
    var list = readEntries(key);
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].date === date && (!exceptId || list[i].id !== exceptId)) return true;
    }
    return false;
  }
  function addEntry(key, entry) {
    var arr = allEntriesRaw(key);
    entry.id = 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    entry.at = Date.now(); entry.upd = Date.now();
    arr.push(entry);
    store.set(key, arr.slice(-HOURS_MAX_ENTRIES));
    if (AUTH) AUTH.scheduleSync();
  }
  function deleteEntry(key, id) {
    var arr = allEntriesRaw(key);
    for (var i = 0; i < arr.length; i++) if (arr[i] && arr[i].id === id) { arr[i].del = true; arr[i].delAt = Date.now(); arr[i].upd = Date.now(); break; }
    store.set(key, arr.slice(-HOURS_MAX_ENTRIES));
    if (AUTH) AUTH.scheduleSync();
  }
  /* v2.61.0 — 등록된 기록 수정(기존 스키마는 그대로 두고 필드만 갱신 · upd 타임스탬프로 동기화 병합) */
  function updateEntry(key, id, patch) {
    var arr = allEntriesRaw(key); var found = null;
    for (var i = 0; i < arr.length; i++) if (arr[i] && arr[i].id === id && !arr[i].del) { found = arr[i]; break; }
    if (!found) return false;
    Object.keys(patch).forEach(function (k) { found[k] = patch[k]; });
    found.upd = Date.now();
    store.set(key, arr.slice(-HOURS_MAX_ENTRIES));
    if (AUTH) AUTH.scheduleSync();
    return true;
  }
  function sumHours(list) { return Math.round(list.reduce(function (n, e) { return n + (parseFloat(e.hours) || 0); }, 0) * 10) / 10; }
  function fmtHours(n) { var v = Math.round((+n || 0) * 10) / 10; return (Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : v.toFixed(1)) + 'h'; }
  function sortedEntries(key) {
    return readEntries(key).slice().sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')) || ((b.at || 0) - (a.at || 0)); });
  }

  /* ───────── 군돌이(전역일 계산기) 스타일 실시간 이수시간 카운터 — ns.nursing.pace ─────────
     v12.0: 실습 시작일·종료일 대신 '입학년월 · 졸업년월'(YYYY-MM)만 고르면
       · 입학년월 1일 ~ 졸업년월 말일이 재학 기간으로 자동 설정·저장되고
       · 그 즉시 실시간 퍼센트가 1초마다 올라갑니다.
     예전 데이터(ns.nursing.pace.start/end 또는 startDate/endDate)도 입학·졸업년월로 자동 변환해 호환합니다. */
  var PACE_PCT_DECIMALS = 7;   /* 4년제 재학 기간(약 1,460일) 기준으로도 1초마다 마지막 자리가 눈에 보이게 올라가는 단위 */
  var PACE_HOURS_DECIMALS = 4;
  var _paceInputSig = '';
  function validYmd(v) { return /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')); }
  function validYm(v) { return /^\d{4}-(0[1-9]|1[0-2])$/.test(String(v || '')); }
  /* 입력칸이 type=month 를 지원하지 않는 브라우저(텍스트 입력)에서도 2026-03 · 2026.03 · 202603 · 2026-3 을 모두 받아줍니다 */
  function normYm(v) {
    if (validYm(v)) return String(v);
    var s = String(v == null ? '' : v).trim().replace(/[^0-9]/g, '');
    if (s.length === 6) {
      var y = +s.slice(0, 4), mo = +s.slice(4, 6);
      if (y >= 1950 && y <= 2100 && mo >= 1 && mo <= 12) return s.slice(0, 4) + '-' + pad2(mo);
    }
    if (s.length === 5) {
      var y2 = +s.slice(0, 4), mo2 = +s.slice(4, 5);
      if (y2 >= 1950 && y2 <= 2100 && mo2 >= 1 && mo2 <= 9) return s.slice(0, 4) + '-0' + mo2;
    }
    return '';
  }
  function ymEndYmd(ym) {
    var p = String(ym).split('-'); var y = +p[0], mo = +p[1];
    return ym + '-' + pad2(new Date(y, mo, 0).getDate()); /* Date(y, mo, 0) = mo월의 마지막 날 */
  }
  function ymLabel(ym) { return validYm(ym) ? String(ym).replace('-', '.') : '—'; }
  function ymdToMs(v, addDays) {
    var p = String(v).split('-');
    return new Date(+p[0], +p[1] - 1, +p[2]).getTime() + (addDays || 0) * 86400000;
  }
  function paceSpanMonths(en, gr) {
    if (!validYm(en) || !validYm(gr)) return 0;
    var a = String(en).split('-'), b = String(gr).split('-');
    return Math.max(0, (+b[0] - +a[0]) * 12 + (+b[1] - +a[1]) + 1);
  }
  function paceSpanText(months) {
    if (!months) return '';
    var y = Math.floor(months / 12), m = months % 12;
    if (y && m) return y + '년 ' + m + '개월';
    if (y) return y + '년';
    return m + '개월';
  }
  function readPace() {
    var p = store.get('nursing.pace', null);
    if (!p || typeof p !== 'object' || Array.isArray(p)) return null;
    if (p.cleared) return null; /* 설정 지우기(서버 동기화용 tombstone) */
    var prior = parseFloat(p.prior); if (!isFinite(prior) || prior < 0) prior = 0; if (prior > NURSING_CLINICAL_HOURS) prior = NURSING_CLINICAL_HOURS;
    var en = validYm(p.enroll) ? p.enroll : '';
    var gr = validYm(p.grad) ? p.grad : '';
    /* 예전 저장값(start/end · startDate/endDate) 호환 → 입학년월·졸업년월로 자동 변환 */
    var oldStart = validYmd(p.start) ? p.start : (validYmd(p.startDate) ? p.startDate : '');
    var oldEnd = validYmd(p.end) ? p.end : (validYmd(p.endDate) ? p.endDate : '');
    if (!en && oldStart) en = oldStart.slice(0, 7);
    if (!gr && oldEnd) gr = oldEnd.slice(0, 7);
    var start = validYm(en) ? en + '-01' : oldStart;
    var end = validYm(gr) ? ymEndYmd(gr) : oldEnd;
    var months = paceSpanMonths(en, gr);
    var out = {
      enroll: en, grad: gr, start: start, end: end,
      prior: Math.round(prior * 100) / 100,
      includeEntries: !!p.includeEntries,
      mode: p.mode === 'manual' ? 'manual' : 'auto',
      updatedAt: +p.updatedAt || 0,
      spanMonths: months, spanText: paceSpanText(months)
    };
    out.configured = !!(validYm(en) && validYm(gr) && en < gr && ymdToMs(end, 1) > ymdToMs(start, 0));
    return out;
  }
  /* 예전 형식(start/end 또는 startDate/endDate)으로 저장돼 있으면 입학·졸업년월 형식으로 한 번 정리해 둡니다 */
  function migratePaceStorage() {
    var p = store.get('nursing.pace', null);
    if (!p || typeof p !== 'object' || Array.isArray(p) || p.cleared) return;
    var r = readPace(); if (!r) return;
    if (p.enroll === r.enroll && p.grad === r.grad && p.start === r.start && p.end === r.end && !('startDate' in p) && !('endDate' in p)) return;
    var next = Object.assign({}, p, { enroll: r.enroll, grad: r.grad, start: r.start, end: r.end });
    delete next.startDate; delete next.endDate;
    store.set('nursing.pace', next);
  }
  /* 입학년월 · 졸업년월 입력/변경 즉시 자동 저장 → 별도 버튼 없이 바로 실시간 카운터 시작 */
  function paceEnrollNote(text, state) {
    var n = document.getElementById('pace-enroll-note');
    if (!n) return;
    n.textContent = text;
    n.className = 'pace-enroll-note' + (state ? ' ' + state : '');
  }
  function paceInputsChanged() {
    var enEl = document.getElementById('pace-enroll');
    var grEl = document.getElementById('pace-grad');
    if (!enEl || !grEl) return;
    var rawEn = String(enEl.value || '').trim();
    var rawGr = String(grEl.value || '').trim();
    var en = normYm(rawEn), gr = normYm(rawGr);
    if (rawEn && !en) { paceEnrollNote('입학년월은 YYYY-MM 형식(예: 2026-03)으로 입력해 주세요.', 'err'); return; }
    if (rawGr && !gr) { paceEnrollNote('졸업년월은 YYYY-MM 형식(예: 2030-02)으로 입력해 주세요.', 'err'); return; }
    if (en && gr && gr <= en) { paceEnrollNote('졸업년월은 입학년월보다 뒤여야 해요. (예: 2026.03 입학 → 2030.02 졸업)', 'err'); return; }
    var cur = store.get('nursing.pace', null);
    var prev = (cur && typeof cur === 'object' && !Array.isArray(cur) && !cur.cleared) ? cur : null;
    if (!en && !gr) {
      _paceInputSig = '';
      if (prev) {
        store.set('nursing.pace', { cleared: true, mode: prev.mode === 'manual' ? 'manual' : 'auto', updatedAt: Date.now() });
        if (AUTH) AUTH.scheduleSync();
      }
      ui.hoursErr = ''; ui.hoursMsg = '';
      rerender();
      return;
    }
    var sig = en + '|' + gr;
    if (sig === _paceInputSig) { rerender(); return; }
    var prior = prev ? parseFloat(prev.prior) : 0; if (!isFinite(prior) || prior < 0) prior = 0; if (prior > NURSING_CLINICAL_HOURS) prior = NURSING_CLINICAL_HOURS;
    store.set('nursing.pace', {
      enroll: en, grad: gr,
      start: en ? en + '-01' : '', end: gr ? ymEndYmd(gr) : '',
      prior: Math.round(prior * 100) / 100,
      includeEntries: !!(prev && prev.includeEntries),
      mode: prev && prev.mode === 'manual' ? 'manual' : 'auto',
      updatedAt: Date.now()
    });
    if (AUTH) AUTH.scheduleSync();
    _paceInputSig = sig;
    ui.hoursErr = ''; ui.hoursMsg = '';
    rerender();
  }
  function clinicalEntriesHoursRaw() {
    var n = 0; readEntries('nursing.clinical').forEach(function (e) { n += parseFloat(e.hours) || 0; });
    return Math.round(n * 100) / 100;
  }
  function fmtNumDec(n, d) {
    return (Math.max(0, +n || 0)).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function fmtTrimNum(n) {
    var v = Math.round((+n || 0) * 100) / 100;
    return (Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : String(v)) + 'h';
  }
  function paceDday(endStr) {
    var now = new Date();
    var t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    return Math.round((ymdToMs(endStr, 0) - t0) / 86400000);
  }
  function paceDdayText(d) { return d > 0 ? ('D-' + d) : (d === 0 ? 'D-DAY' : ('D+' + (-d))); }
  function paceCompute(now) {
    now = (typeof now === 'number') ? now : Date.now();
    var target = NURSING_CLINICAL_HOURS;
    var pace = readPace();
    var entriesSum = clinicalEntriesHoursRaw();
    if (!pace) {
      return { configured: false, mode: 'auto', target: target, prior: 0, includeEntries: false, entriesSum: entriesSum, entriesUsed: 0,
        enroll: '', grad: '', start: '', end: '', spanMonths: 0, spanText: '', elapsed: 0, auto: 0, earned: 0, remain: target, pct: 0, pctText: '0', days: null, ddayText: '–' };
    }
    var entriesUsed = pace.includeEntries ? entriesSum : 0;
    var base = Math.min(target, pace.prior + entriesUsed);
    var remaining = Math.max(0, target - base);
    var startMs = pace.configured ? ymdToMs(pace.start, 0) : 0;
    var endMs = pace.configured ? ymdToMs(pace.end, 1) : 0;
    var span = Math.max(1, endMs - startMs);
    var elapsed = pace.configured ? Math.min(1, Math.max(0, (now - startMs) / span)) : 0;
    var auto = remaining * elapsed;
    var earned = Math.min(target, base + auto);
    var pct = target > 0 ? earned / target * 100 : 0;
    if (pct > 100) pct = 100;
    var remain = Math.max(0, target - earned);
    var days = pace.configured ? paceDday(pace.end) : null;
    return { configured: pace.configured, mode: pace.mode, target: target, prior: pace.prior, includeEntries: pace.includeEntries,
      entriesSum: entriesSum, entriesUsed: entriesUsed, enroll: pace.enroll, grad: pace.grad, start: pace.start, end: pace.end,
      spanMonths: pace.spanMonths, spanText: pace.spanText, elapsed: elapsed, auto: auto, earned: earned, remain: remain,
      pct: pct, pctText: pace.configured ? pct.toFixed(PACE_PCT_DECIMALS) : String(Math.round(pct * 100) / 100), days: days, ddayText: days == null ? '–' : paceDdayText(days) };
  }
  function paceEarnedSub(m) {
    if (!m.configured) return '입학 · 졸업년월 설정 전';
    var parts = ['자동 누적 ' + fmtNumDec(m.auto, 2) + 'h'];
    if (m.prior > 0) parts.push('기이수 ' + fmtTrimNum(m.prior));
    if (m.entriesUsed > 0) parts.push('기록 ' + fmtTrimNum(m.entriesUsed));
    return parts.join(' · ');
  }
  function paceDateLabel(v) { return validYmd(v) ? String(v).replace(/-/g, '.') : '—'; }
  function paceHeroSub(m) {
    if (!m.configured) return '입학년월 · 졸업년월만 고르면 바로 자동 저장되고 1초마다 실시간으로 올라가요.';
    var tail = m.elapsed >= 1 ? ' · 재학 기간 종료' : (Date.now() < ymdToMs(m.start, 0) ? ' · 입학 전' : '');
    return '입학 ' + ymLabel(m.enroll) + ' → 졸업 ' + ymLabel(m.grad) + ' · 재학 ' + m.spanText + ' · 전국 공통 1,080시간' + tail;
  }
  function paceEnrollNoteText(m) {
    if (m.configured) return '✓ 자동 저장됨 · ' + ymLabel(m.enroll) + ' 입학 → ' + ymLabel(m.grad) + ' 졸업 (' + m.spanText + ') · 지금 1초마다 올라가는 중';
    if (m.enroll && !m.grad) return '졸업년월을 고르면 바로 저장되고 실시간으로 올라가요.';
    if (!m.enroll && m.grad) return '입학년월을 고르면 바로 저장되고 실시간으로 올라가요.';
    return '입학년월 · 졸업년월을 고르면 즉시 자동 저장되고 1초마다 실시간으로 올라가요.';
  }
  /* v2.61.0 — 입학·졸업년월 미설정 상태에서는 과한 소수(0.0000000% · 0.0000h) 대신 깔끔한 초기 표기(0% · 0h · 1,080h) */
  function fmtTrimLocale(n) { var v = Math.round((+n || 0) * 100) / 100; return Math.max(0, v).toLocaleString('en-US', { maximumFractionDigits: 2 }); }
  function paceEarnedText(m) { return m.configured ? fmtNumDec(m.earned, PACE_HOURS_DECIMALS) + 'h' : fmtTrimLocale(m.earned) + 'h'; }
  function paceRemainText(m) { return m.configured ? fmtNumDec(m.remain, 2) + 'h' : fmtTrimLocale(m.remain) + 'h'; }

  /* ───────── v1.0.0 멀티 디바이스 감지 (phone | fold | tablet | desktop) ───────── */
  // 600px 미만: 스마트폰 / 600~839px: 아이폰 듀오·폴더블 펼침·듀얼스크린 / 840~1199px: 태블릿 / 1200px 이상: PC
  // 아이패드 UA이거나 터치 기기의 768px 이상 화면은 태블릿으로 분류합니다.
  function detectDevice() {
    var w = window.innerWidth || document.documentElement.clientWidth || 390;
    var ua = navigator.userAgent || '';
    var coarse = false;
    try { coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches); } catch (e) {}
    var iPad = /iPad/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var d;
    if (w >= 1200) d = 'desktop';
    else if (w >= 840 || (w >= 768 && (iPad || coarse))) d = 'tablet';
    else if (w >= 600) d = 'fold';
    else d = 'phone';
    document.documentElement.dataset.device = d;
    document.documentElement.dataset.width = String(w);
    return d;
  }
  detectDevice();
  var _devTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(_devTimer);
    _devTimer = setTimeout(function () { detectDevice(); syncTabsByDevice(); }, 120);
  });
  window.addEventListener('orientationchange', function () { setTimeout(function () { detectDevice(); syncTabsByDevice(); }, 200); });

  var store = {
    get: function (k, def) {
      try { var raw = localStorage.getItem('ns.' + k); return raw === null ? def : JSON.parse(raw); } catch (e) { return def; }
    },
    set: function (k, v) { try { localStorage.setItem('ns.' + k, JSON.stringify(v)); } catch (e) {} try { if (window.NS_AUTH && NS_AUTH.isStudyKey && NS_AUTH.isStudyKey(k)) NS_AUTH.scheduleSync(); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem('ns.' + k); } catch (e) {} try { if (window.NS_AUTH && NS_AUTH.isStudyKey && NS_AUTH.isStudyKey(k)) NS_AUTH.scheduleSync(); } catch (e) {} }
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

  /* ───────── 상단(PC) · 하단(모바일) 5탭 내비게이션 (홈 · 단어장 · 커뮤니티 · 건의 · 기록) ───────── */
  var NAV_ITEMS = [['skills', '#/', '홈'], ['terms', '#/terms', '단어장'], ['community', '#/community', '커뮤니티'], ['feedback', '#/feedback', '건의'], ['record', '#/record', '기록']];
  function tabbarHTML(active) {
    var items = NAV_ITEMS;
    return items.map(function (it) {
      var on = active === it[0];
      /* v2.61.0 — 비로그인 커뮤니티 탭: 누르는 즉시 로그인 유도 모달(data-guest-lock 캡처 핸들러) */
      var gl = (isGuest() && it[0] === 'community') ? ' data-guest-lock="커뮤니티"' : '';
      return '<a class="tb-item' + (on ? ' on' : '') + '" href="' + it[1] + '"' + (on ? ' aria-current="page"' : '') + gl + '>' + ART.tabIcon(it[0]) + '<span>' + it[2] + '</span></a>';
    }).join('');
  }
  function topNavHTML(active) {
    var items = NAV_ITEMS;
    return '<nav class="topnav" aria-label="주요 메뉴">' +
      '<a class="tn-brand" href="#/"><img class="tn-logo" src="assets/logo-64.png" alt="" width="28" height="28">Rnloom</a>' +
      '<div class="tn-links">' + items.map(function (it) {
        var on = active === it[0];
        var gl = (isGuest() && it[0] === 'community') ? ' data-guest-lock="커뮤니티"' : '';
        return '<a class="tn-link' + (on ? ' on' : '') + '" href="' + it[1] + '"' + (on ? ' aria-current="page"' : '') + gl + '>' + it[2] + '</a>';
      }).join('') + '</div>' +
      topToolsHTML() + '</nav>';
  }

  /* v10.1 — 상단 툴바: 프로필(→ #/profile) · 설정(⚙ 설정 팝오버)
     v1.2.2 — 비로그인(둘러보기)일 때는 프로필 대신 ‘로그인’ 버튼을 설정 버튼 바로 옆에 둔다. 로그인 후에는 로그인 버튼을 렌더링하지 않는다. */
  function topToolsHTML(inline) {
    var guest = isGuest();
    var prof = currentProfile();
    var uname = (prof.display_name || '').trim();
    var av = AUTH ? AUTH.avatarHTML('sm') : '';
    var lbl = '내 정보' + (uname ? ' · ' + esc(uname) : '');
    var gear = function (id) {
      return '<button type="button" class="top-gear" data-act="settings-open" id="' + id + '" aria-haspopup="dialog" aria-expanded="' + (ui.settingsOpen ? 'true' : 'false') + '" aria-controls="settings-pop" aria-label="설정" title="설정"><span aria-hidden="true">⚙️</span><span class="tg-tx">설정</span></button>';
    };
    if (inline) {
      return '<span class="top-tools top-tools-inline">' +
        (guest
          ? '<a class="top-login top-login-inline" href="#/login" id="page-login" aria-label="로그인 · 회원가입" title="로그인"><span aria-hidden="true">🔑</span><span class="tl-tx">로그인</span></a>'
          : (AUTH ? '<a class="top-user" href="#/profile" id="page-user" aria-label="' + lbl + '" title="' + esc(uname || '내 정보') + '">' + av + '</a>' : '')) +
        gear('page-settings') +
      '</span>';
    }
    /* 와이드 상단 통합 바: 비로그인 [🔑 로그인 · ⚙️ 설정 · ? 도움말] / 로그인 [👤 프로필 · ⚙️ 설정 · ? 도움말] */
    return '<span class="top-tools top-tools-wide">' +
      (guest
        ? '<a class="top-login top-login-pill" href="#/login" id="top-login" aria-label="로그인 · 회원가입" title="로그인"><span aria-hidden="true">🔑</span><span class="tl-tx">로그인</span></a>'
        : (AUTH ? '<a class="top-user top-user-pill" href="#/profile" id="top-user" aria-label="' + lbl + '" title="' + esc(uname || '내 정보') + '">' + av + '<span class="tu-tx">프로필</span></a>' : '')) +
      gear('top-settings') +
      '<a class="top-help" href="#/tutorial" id="top-help" aria-label="사용법 튜토리얼 · 도움말" title="도움말"><span aria-hidden="true">?</span> 도움말</a>' +
    '</span>';
  }

  /* v1.0.0 — ⚙ 설정 팝오버(드롭다운): 설정 버튼 바로 아래 우측 정렬, 화면 밖으로 삐져나가지 않게 자동 배치 */
  function settingsPopHTML() {
    var m = effectiveMode();
    var guest = isGuest();
    var themeSeg = (window.NS_THEME && window.NS_THEME.segHTML) ? window.NS_THEME.segHTML('pop') : '';
    return '<div class="settings-pop" id="settings-pop" role="dialog" aria-modal="false" aria-label="빠른 설정" tabindex="-1">' +
        '<div class="sp-head"><b>⚙️ 설정</b><button type="button" class="sp-x" data-act="settings-close" id="settings-close" aria-label="설정 닫기">×</button></div>' +
        '<div class="sp-sec"><span class="sp-lab">화면 테마</span>' + themeSeg + '</div>' +
        '<div class="sp-sec sp-job-sec"><span class="sp-lab">병원 공고 알람</span><div id="sp-job-alarm">' + (window.NS_JOBS ? NS_JOBS.settingsBlockHTML() : '') + '</div></div>' +
        '<div class="sp-list">' +
          '<button type="button" class="sp-item" data-act="mode-toggle" id="sp-mode"><span class="sp-ic" aria-hidden="true">' + (m === 'nurse' ? '🩺' : '🎓') + '</span><span class="sp-tx"><b>모드 전환</b><small>현재: ' + (m === 'nurse' ? '간호사 모드' : '학생 모드') + ' · 누르면 ' + (m === 'nurse' ? '학생 모드' : '간호사 모드') + '로 전환</small></span><span class="sp-pill' + (m === 'nurse' ? ' nurse' : '') + '">' + (m === 'nurse' ? '간호사' : '학생') + '</span></button>' +
          (guest
            ? '<a class="sp-item" href="#/login" id="sp-login"><span class="sp-ic" aria-hidden="true">🔑</span><span class="sp-tx"><b>로그인 · 회원가입</b><small>로그인하면 모든 기능을 이용할 수 있어요</small></span><span class="sp-go" aria-hidden="true">→</span></a>'
            : '<a class="sp-item" href="#/profile" id="sp-profile" data-act="settings-close"><span class="sp-ic" aria-hidden="true">👤</span><span class="sp-tx"><b>내 정보 관리</b><small>프로필 · 학교 · 학년</small></span><span class="sp-go" aria-hidden="true">→</span></a>') +
          '<a class="sp-item" href="#/jobs" id="sp-jobs" data-act="settings-close"><span class="sp-ic" aria-hidden="true">🏥</span><span class="sp-tx"><b>병원 채용공고</b><small>지역별 공공병원 간호직 공고</small></span><span class="jobs-badge" data-jobs-badge hidden></span><span class="sp-go" aria-hidden="true">→</span></a>' +
          '<a class="sp-item" href="#/install" id="sp-install" data-act="settings-close"><span class="sp-ic" aria-hidden="true">📱</span><span class="sp-tx"><b>홈 화면에 추가</b><small>앱처럼 전체 화면으로 쓰기</small></span><span class="sp-go" aria-hidden="true">→</span></a>' +
          '<a class="sp-item" href="#/tutorial" id="sp-tutorial" data-act="settings-close"><span class="sp-ic" aria-hidden="true">📖</span><span class="sp-tx"><b>튜토리얼 다시 보기</b><small>실제 화면으로 사용법 보기</small></span><span class="sp-go" aria-hidden="true">→</span></a>' +
          '<a class="sp-item" href="#/contact" id="sp-contact" data-act="settings-close"><span class="sp-ic" aria-hidden="true">🤝</span><span class="sp-tx"><b>비즈니스 · 제휴 문의</b><small>도입 상담 · 협업 · 광고 제안</small></span><span class="sp-go" aria-hidden="true">→</span></a>' +
        '</div>' +
        (AUTH && !guest ? '<button type="button" class="sp-item sp-logout" data-act="auth-logout" id="sp-logout"><span class="sp-ic" aria-hidden="true">🚪</span><span class="sp-tx"><b>로그아웃</b><small>이 기기에서 로그아웃</small></span><span class="sp-go" aria-hidden="true">→</span></button>' : '') +
      '</div>';
  }
  function positionSettingsPop() {
    var pop = document.getElementById('settings-pop');
    if (!pop) return;
    var vw = window.innerWidth || 390, vh = window.innerHeight || 844, pad = 10;
    var w = Math.min(324, vw - pad * 2);
    pop.style.width = w + 'px';
    pop.style.maxHeight = ''; /* v2.6.2 — 이전 maxHeight에 눌린 높이가 아닌 자연 높이를 먼저 측정 */
    var h = pop.offsetHeight || 0;
    var a = ui.settingsAnchor;
    var left, top, maxH;
    if (a) {
      /* 설정 버튼 오른쪽 끝에 맞춰 우측 정렬 → 화면 밖으로 나가면 안쪽으로 밀어 넣기 */
      left = a.right - w;
      if (left < pad) left = pad;
      if (left + w > vw - pad) left = vw - pad - w;
      var spaceBelow = vh - (a.bottom + 6) - pad;
      var spaceAbove = a.top - 6 - pad;
      if (spaceBelow >= h || spaceBelow >= spaceAbove) {
        /* 버튼 바로 아래: 내용이 다 들어가면 스크롤 없이, 공간이 모자랄 때만 팝오버 안 스크롤 */
        top = a.bottom + 6;
        maxH = Math.max(140, Math.min(spaceBelow, vh - pad * 2));
      } else {
        /* 아래 공간이 너무 좁으면 버튼 위로 */
        maxH = Math.max(140, Math.min(spaceAbove, vh - pad * 2));
        top = a.top - 6 - Math.min(h || maxH, maxH);
        if (top < pad) top = pad;
      }
    } else {
      /* #/settings 직접 진입 등 기준 버튼이 없으면 오른쪽 위에 배치 */
      left = Math.max(pad, vw - pad - w);
      top = pad + 8;
      maxH = Math.max(140, vh - top - pad);
    }
    pop.style.maxHeight = Math.round(maxH) + 'px';
    pop.style.left = Math.round(left) + 'px';
    pop.style.top = Math.round(Math.max(pad, top)) + 'px';
    pop.setAttribute('data-placed', '1');
  }
  function settingsAnchorOf(el) {
    try {
      var r = el.getBoundingClientRect();
      return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
    } catch (e) { return null; }
  }

  function themeSegHTML(v) { return (window.NS_THEME && window.NS_THEME.segHTML) ? window.NS_THEME.segHTML(v || '') : ''; }

  function syncTabsByDevice() { detectDevice(); }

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
    var clean = {};
    Object.keys(memos).forEach(function (k) {
      var v = String(memos[k] || '').trim();
      if (v) clean[k] = v;
    });
    /* v10.7 — 마지막 메모를 삭제해도 키를 지우지 않고 {} 로 남겨, 다른 기기·서버의 옛 메모가
       동기화 병합 때 되살아나지 않도록 합니다(memometa tombstone 과 함께 사용). */
    store.set('memo.' + id, clean);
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
    simTab: (function () { try { return sessionStorage.getItem('ns.simTab') === 'scenario' ? 'scenario' : 'lab'; } catch (e) { return 'lab'; } })(),
    termsFilter: 'due',
    termsSubject: 'all',
    termsMode: 'due',
    termsQ: '',
    settingsOpen: false,
    settingsAnchor: null, settingsKeep: false,
    termsReveal: false,
    termsDraft: '',
    termsAddOpen: false,
    termsAddMsg: '',
    termsListLimit: 60,
    termsListOpen: false,
    termsTab: 'list',
    termsSort: 'default',
    termsSortOpen: false,
    termsHideMean: false,
    termsRevealed: {},
    termsShuffleTick: 0,
    termsListFilter: 'all',
    termsQuiz: null,
    termsLastSpoken: null,
    termsFlashIdx: 0,
    termsFlashFlip: false,
    termsFlashShuffle: false,
    termsFlashTick: 0,
    termsFlashSig: '',
    memoEdit: null,
    lpnTab: (function () { try { return sessionStorage.getItem('ns.lpnTab') || 'guide'; } catch (e) { return 'guide'; } })(),
    lpnSubject: (function () { try { return sessionStorage.getItem('ns.lpnSubject') || 'basic'; } catch (e) { return 'basic'; } })(),
    accountModal: null,
    hoursMsg: '',
    hoursErr: '',
    hoursFoldOpen: false,
    hoursMode: { clinical: 'day', volunteer: 'day' },
    hoursEdit: null,
    hoursWeek: {},
    paceSetOpen: false,
    grade: (function () { try { var mg = store.get('nursing.myGrade', ''); return /^[1-4]$/.test(String(mg)) ? String(mg) : 'all'; } catch (e) { return 'all'; } })(),
    gradeTab: '1',
    tutStep: 0,
    rnTab: (function () { try { return sessionStorage.getItem('ns.rnTab') || 'guide'; } catch (e) { return 'guide'; } })(),
    rnSubject: (function () { try { return sessionStorage.getItem('ns.rnSubject') || 'adult'; } catch (e) { return 'adult'; } })(),
    exitConfirm: null,
    simMaint: false,
    badgeView: 'done',
    installTab: null,
    installMsg: '',
    coreOnly: false,
    memoDraft: null,
    tutGrade: '',
    lastMode: '',
    contact: { title: '', email: null, message: '', website: '', busy: false, err: '', ok: '' }
  };
  var lpnSess = { practice: null, mock: null, msg: '' };
  var rnSess = { practice: null, mock: null, msg: '' };
  var quiz = null;   // { id, blocks, bi, answer, pool, graded, results }
  var sim = null;    // { id, idx, picks:[], done }
  var lab = null;    // { id, items, tray, wrong, phase, stepIdx, ... }
  var cards = null;  // { id, filter, idx, flipped }
  var timer = null;  // { id, total, remain, running, endAt, tickId, started, finished, marks, notes, noteOpen, aseptic, sound, report }
  var tts = { supported: !!(typeof window.Audio === 'function' || (window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function')), hasAudio: (typeof window.Audio === 'function'), speaking: false, auto: false, idx: -1, gap: store.get('ttsGap', 5), skId: null, timer: null, safety: null, token: 0, msg: '', audioEl: null, mode: '', audioCreates: 0 };
  var OS = window.NS_OSCE || null; // 랜덤 OSCE 데이터
  var osce = null;                 // { case, stage:'brief'|'sim'|'done', startAt, limitSec, report, chartOpen }
  var osceTimerId = null;
  var osceLastTplId = null;

  var lastKey = '';
  var app = document.getElementById('app');

  /* ───────── v1.0.0 학년별 진도 · 튜토리얼 ───────── */
  var GRADE_KEYS = ['1', '2', '3', '4'];
  var GRADE_LABELS = { '1': '1학년', '2': '2학년', '3': '3학년', '4': '4학년' };
  var MY_GRADE_KEYS = ['1', '2', '3', '4', 'other'];
  var MY_GRADE_LABELS = { '1': '1학년', '2': '2학년', '3': '3학년', '4': '4학년', 'other': '졸업·수험생·기타' };
  function normMyGrade(g) { return /^(1|2|3|4|other)$/.test(String(g || '')) ? String(g) : ''; }
  function readMyGrade() {
    var mg = normMyGrade(store.get('nursing.myGrade', ''));
    if (!mg && AUTH && AUTH.profileData) mg = normMyGrade((AUTH.profileData() || {}).grade);
    return mg;
  }
  function setMyGrade(g) {
    g = normMyGrade(g);
    store.set('nursing.myGrade', g);
    if (g === '1' || g === '2' || g === '3' || g === '4') ui.grade = g;
    else if (g === 'other') ui.grade = 'all';
    if (AUTH && AUTH.updateSurvey) { try { AUTH.updateSurvey({ grade: g || null }); } catch (e) {} }
  }
  function myGradeChipsHTML(prefix) {
    var cur = normMyGrade(ui.tutGrade || readMyGrade());
    return '<div class="grade-chips" role="group" aria-label="본인 학년 선택">' + MY_GRADE_KEYS.map(function (k) {
      return '<button type="button" class="mygrade-btn' + (cur === k ? ' on' : '') + '" data-act="tut-grade" data-g="' + k + '" id="' + prefix + '-' + k + '" aria-pressed="' + (cur === k) + '">' + MY_GRADE_LABELS[k] + '</button>';
    }).join('') + '</div>';
  }
  function normGrades(o) {
    var out = { '1': [], '2': [], '3': [], '4': [], updatedAt: 0 };
    if (o && typeof o === 'object') {
      GRADE_KEYS.forEach(function (g) {
        var arr = Array.isArray(o[g]) ? o[g] : [];
        out[g] = arr.map(Number).filter(function (id, i, a) { return BY_ID[id] && a.indexOf(id) === i; });
      });
      out.updatedAt = typeof o.updatedAt === 'number' ? o.updatedAt : 0;
    }
    return out;
  }
  function readGrades() { return normGrades(store.get('nursing.grades', null)); }
  function saveGrades(g) {
    var n = normGrades(g); n.updatedAt = Date.now();
    store.set('nursing.grades', n);
    if (AUTH) AUTH.scheduleSync();
    return n;
  }
  function gradeCount(g) { return (readGrades()[String(g)] || []).length; }
  function isTutorialDone() { var t = store.get('nursing.tutorial', null); return !!(t && t.done); }
  function setTutorialDone(v) {
    var now = Date.now();
    store.set('nursing.tutorial', { done: v !== false, at: now, updatedAt: now });
    if (AUTH) AUTH.scheduleSync();
  }
  var TUT_SLIDES = [
    { img: 'assets/tutorial/home.webp', alt: 'Rnloom 학생 홈 화면', kick: '01 · 학생 홈', title: '학생 홈 — 30종 술기와 국시 3탭을 한눈에',
      desc: '맨 위 3탭에서 핵심기본간호술 · 간호사 국시 · 간호조무사 국시를 오가요. 홈에는 공식 핵심기본간호술 20종과 확장 임상 술기 10종, 모두 30종이 카드로 정리되어 있어요. 학년 퀵바를 누르면 내 학년에 배정한 술기만 모아 볼 수 있어요.',
      pts: ['전체 · 1학년 · 2학년 · 3학년 · 4학년 학년별 퀵바', '검색 · ★ 즐겨찾기 · 난이도 필터로 빠르게 찾기', '카드를 누르면 체크리스트 · 타이머 · 암기 3가지 모드'] },
    { img: 'assets/tutorial/checklist.webp', alt: '술기 체크리스트 화면', kick: '02 · 체크리스트 · 타이머', title: '체크리스트 · 타이머 · 환자 멘트로 실습처럼',
      desc: '실제 프로토콜 단계를 하나씩 체크하며 익히고, 타이머로 제한 시간 안에 수행과 감점을 기록해요. 환자 멘트는 음성으로 들려주고, 2인 1조 감독관 채점으로 친구와 서로 평가해 볼 수도 있어요.',
      pts: ['단계별 체크 · 🔀 순서 맞추기 · ★ 필수 항목만 보기', '타이머 · 감독관 채점(2인 1조) · 80점 합격 리포트', '💬 환자 멘트 음성 듣기 · ✏️ 우리 학교 평가표 메모'] },
    { img: 'assets/tutorial/osce.webp', alt: '실전 모의시험 성적표 화면', kick: '03 · OSCE 실전 모의시험', title: '실전 모의시험 — 시험처럼 진행하고, 성적표로 확인해요',
      desc: '술기를 고르면 환자 · 바이탈 · 처방 수치 · 돌발 상황이 매번 달라지는 랜덤 케이스로 진행돼요. 시험 중에는 점수나 정답을 알려 주지 않아 실제처럼 긴장감 있게 진행되고, 끝나면 100점 만점 성적표에 모든 감점 요인과 이유가 한 번에 공개돼요.',
      pts: ['공식 20종 + 확장 10종 × 10가지 임상 상황 랜덤 케이스', '준비(물품 · 손위생 · 처방 확인) → 실습(단계 · 돌발) → 성적표', '최종 성적표 — 점수 · 합격 여부 · 감점 요인별 사유 공개'] },
    { img: 'assets/tutorial/terms.webp', alt: '의학용어 과목별 단어장 화면', kick: '04 · 의학용어 단어장', title: '의학용어 — 과목별 단어장으로 망각곡선 복습',
      desc: '해부생리학 · 약리학 · 병리·진단검사 · 기본간호학 · 성인간호학 · 모성·아동·응급 · 정신·지역사회 · 의학용어 어원 · 의용 (의학용어)까지 과목 탭으로 나누어 3,300개가 넘는 핵심 용어를 담았어요. 카드를 뒤집으면 뜻과 함께 발음 · 어원 · 임상 예문이 나와요.',
      pts: ['과목 탭 · 검색 · 학습 진행률 · 오늘 복습 카드', '헷갈림(10분) → 보통 → 완벽 간격 반복(1~120일)', '✏️ 내 카드 추가 → 내 단어 탭에 저장'] },
    { img: 'assets/tutorial/hours.webp', alt: '간호학과 이수시간 실시간 카운터 화면', kick: '05 · 이수시간', title: '이수시간 — 1,080시간 실시간 카운터',
      desc: '입학년월과 졸업년월만 넣으면 재학 기간과 임상실습 1,080시간 목표를 기준으로 진행률이 1초마다 올라가요. 날짜별 실습 · 봉사 시간을 기록하면 자동으로 합산되어 목표와 비교해 보여 줘요.',
      pts: ['입학 · 졸업년월 즉시 저장 · 1초마다 올라가는 % · D-Day', '누적 이수시간 · 남은 시간 · 전국 공통 1,080시간 목표', '날짜별 직접 기록 · 봉사시간 · 학교별 졸업 기준'] },
    { img: 'assets/tutorial/nurse.webp', alt: '현직 간호사 실무 대시보드 화면', kick: '06 · 현직 간호사 실무', title: '현직 간호사 실무 4종 — 병동에서 한 손으로',
      desc: '⚙ 설정에서 간호사 모드로 바꾸거나 홈의 [간호사 탭으로 이동]을 누르면 병동 실무 도구 4종이 열려요. 투약 속도·용량 계산, 3교대 근무표와 수당, SBAR 인수인계, 알약 사진·낱알 식별까지 한곳에 모았어요.',
      pts: ['투약 계산기 · 3교대 근무표 · SBAR · 알약 검색', '수액 gtt/min · mL/hr · 소아 용량 · 고위험 약물 계산', '입력한 근무표 · SBAR · 루틴은 계정에 자동 저장'] },
    { img: 'assets/tutorial/install.webp', alt: '홈 화면에 추가(PWA) 안내 화면', kick: '07 · 커뮤니티 · 건의 · 앱 설치', title: '커뮤니티 · 건의 · 홈 화면에 추가까지',
      desc: '커뮤니티 탭에서 실습 팁과 국시 자료를 나누고, 건의 탭에서 불편한 점이나 원하는 기능을 알려 주세요. 홈 화면에 추가하면 주소창 없는 앱처럼 열려요. 아이폰은 Safari 공유 → 홈 화면에 추가, 갤럭시는 Chrome 메뉴 → 현재 페이지 추가를 누르면 돼요.',
      pts: ['커뮤니티 — 실습 · 술기 팁 · 국시 자료 · 학교 병원 이야기', '건의 — 접수됨 → 검토 중 → 반영 완료 상태 확인', '홈 화면에 추가(PWA) — 주소창 없는 전체 화면 앱'] }
  ];

  /* ───────── v1.0.0 모의고사 진행 중 이탈 확인 모달 ───────── */
  function requestExit(kind, next) {
    ui.exitConfirm = { kind: kind, next: next || {} };
    render();
  }
  function exitModalHTML() {
    if (!ui.exitConfirm) return '';
    return '<div class="exit-modal-wrap" id="exit-modal" data-act="exit-backdrop"><div class="exit-modal" role="dialog" aria-modal="true" aria-labelledby="exit-title">' +
      '<div class="em-ic" aria-hidden="true">⚠️</div>' +
      '<h2 id="exit-title">모의고사를 그만둘까요?</h2>' +
      '<p id="exit-desc">지금 나가면 현재 진행 상황이 초기화됩니다. 정말 그만두시겠습니까?</p>' +
      '<div class="em-actions"><button class="btn" data-act="exit-cancel" id="exit-cancel">계속 풀기</button><button class="btn danger" data-act="exit-confirm" id="exit-confirm">그만두기</button></div>' +
    '</div></div>';
  }
  /* v1.2.2 — 비로그인 둘러보기에서 기능을 누를 때 뜨는 로그인 유도 모달 */
  function guestLockModalHTML(glk) {
    var feat = (glk && glk.feature) ? String(glk.feature) : '';
    return '<div class="exit-modal-wrap guest-lock-wrap" id="guest-lock-modal" data-act="guest-lock-backdrop">' +
      '<div class="exit-modal guest-lock-card" role="dialog" aria-modal="true" aria-labelledby="guest-lock-title">' +
        '<div class="em-ic glk-ic" aria-hidden="true">🔒</div>' +
        '<h2 id="guest-lock-title">로그인 후 이용할 수 있는 기능이에요</h2>' +
        '<p id="guest-lock-desc">' + (feat ? '‘' + esc(feat) + '’ 기능은 ' : '이 기능은 ') + '회원가입·로그인 후 이용할 수 있어요.<br>지금은 둘러보기만 할 수 있어요.</p>' +
        /* v2.61.0 — 비로그인 커뮤니티 잠금 카드에 인기 글 제목 3개 흐릿한 미리보기(제목만 · 본문·댓글·작성자 미노출) */
        ((feat === '커뮤니티' && window.NS_COMMUNITY && NS_COMMUNITY.guestPreviewHTML) ? NS_COMMUNITY.guestPreviewHTML() : '') +
        '<div class="glk-actions">' +
          '<a class="btn primary block glk-login" href="#/login" id="guest-lock-login" data-act="guest-lock-login">🔑 로그인 · 회원가입</a>' +
          '<button type="button" class="btn ghost block" id="guest-lock-close" data-act="guest-lock-close">계속 둘러보기</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }
  /* ───────── v2.6.2 — 술기 시뮬레이터 전면 개편(패치) 중 임시 점검 ─────────
     관리자(NS_AUTH.isAdmin)를 제외한 모든 사용자(비로그인 포함)는 술기 시뮬레이터 연습 모드(#/s/:id/sim)와
     OSCE 모의시험(#/osce)에 들어갈 수 없고, 패치 중 안내 모달을 띄운다.
     체크리스트·타이머·암기·2분 핵심 영상·단어장·채용공고·실무 도구는 그대로 이용할 수 있다. */
  var SIM_MAINT = {
    on: false,
    title: '술기 시뮬레이터 패치 중',
    body: '더 완성도 높은 실습 환경을 위해 시뮬레이터를 전면 개편하고 있어요. 완료되는 대로 바로 열어 드릴게요!',
    note: '2분 핵심 영상과 의학용어·채용공고는 계속 이용하실 수 있어요.'
  };
  function simMaintAdmin() { try { return !!(window.NS_AUTH && NS_AUTH.isAdmin && NS_AUTH.isAdmin()); } catch (e) { return false; } }
  function simMaintBlocked(r) {
    if (!SIM_MAINT.on) return false;
    if (simMaintAdmin()) return false;
    if (!r) r = route();
    return r.view === 'osce' || (r.view === 'skill' && r.mode === 'sim');
  }
  function simMaintModalHTML() {
    return '<div class="exit-modal-wrap sim-maint-wrap" id="sim-maint-modal">' +
      '<div class="exit-modal sim-maint-card" role="dialog" aria-modal="true" aria-labelledby="sim-maint-title" aria-describedby="sim-maint-desc">' +
        '<div class="em-ic" aria-hidden="true">🛠️</div>' +
        '<h2 id="sim-maint-title">' + SIM_MAINT.title + '</h2>' +
        '<p id="sim-maint-desc">' + SIM_MAINT.body + '</p>' +
        '<p class="sim-maint-note">' + SIM_MAINT.note + '</p>' +
        '<div class="em-actions"><button type="button" class="btn primary block" id="sim-maint-ok" data-act="sim-maint-ok">확인</button></div>' +
      '</div>' +
    '</div>';
  }
  function resetOngoingExam(kind) {
    if (kind === 'osce') { osce = null; lab = null; ui.labDrawer = null; stopOsceTicker(); }
    else if (kind === 'lpn-mock') { lpnSess.mock = null; }
    else if (kind === 'lpn-practice') { lpnSess.practice = null; }
    else if (kind === 'rn-mock') { rnSess.mock = null; }
    else if (kind === 'rn-practice') { rnSess.practice = null; }
  }
  function confirmExitAction() {
    var c = ui.exitConfirm; if (!c) return;
    ui.exitConfirm = null;
    resetOngoingExam(c.kind);
    var nx = c.next || {};
    if (nx.hash) {
      if ((location.hash || '#/') === nx.hash) { render(); window.scrollTo(0, 0); }
      else location.hash = nx.hash;
      return;
    }
    if (c.kind === 'lpn-mock' || c.kind === 'lpn-practice') {
      if (nx.tab) { ui.lpnTab = nx.tab; setLpnTabStorage(); }
      render(); window.scrollTo(0, 0); return;
    }
    if (c.kind === 'rn-mock' || c.kind === 'rn-practice') {
      if (nx.tab) { ui.rnTab = nx.tab; setRnTabStorage(); }
      render(); window.scrollTo(0, 0); return;
    }
    render(); window.scrollTo(0, 0);
  }

  /* ───────── 라우팅 ───────── */
  /* v2.61.0 — 레거시 해시 리다이렉트: #/vocab → #/terms, #/tools → #/nurse, #/exam → #/rn (주소를 교체하고 정상 렌더) */
  var LEGACY_HASH_REDIRECT = { vocab: 'terms', tools: 'nurse', exam: 'rn' };
  function legacyHashRedirect() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    var p = h.split('/').filter(Boolean);
    if (!p.length) return '';
    var to = LEGACY_HASH_REDIRECT[p[0]];
    if (!to) return '';
    var nx = '#/' + to + (p.length > 1 ? '/' + p.slice(1).join('/') : '');
    try { history.replaceState(null, '', nx); } catch (e) { try { location.hash = nx; } catch (e2) {} }
    return nx;
  }
  function route() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    var p = h.split('/').filter(Boolean);
    if (p[0] === 'tutorial') return { view: 'tutorial' };
    if (p[0] === 'grades') return { view: 'grades' };
    if (p[0] === 's' && BY_ID[+p[1]]) {
      var m = p[2] || 'tasks';
      if (['tasks', 'timer', 'sim', 'cards'].indexOf(m) === -1) m = 'tasks';
      return { view: 'skill', id: +p[1], mode: m };
    }
    if (p[0] === 'quiz') {
      /* v2.61.0 — 술기 진단 퀴즈: #/quiz(허브) · #/quiz/:type · #/quiz/run(세션 풀이) */
      if (p[1] === 'run') return { view: 'quiz', qmode: 'run' };
      var qt = p[1] || 'supplies';
      if (['supplies', 'numbers', 'procedure'].indexOf(qt) === -1) qt = 'supplies';
      return { view: 'quiz', qtype: qt };
    }
    if (p[0] === 'weak') return { view: 'weak' };
    if (p[0] === 'terms') return { view: 'terms' };
    if (p[0] === 'community') return { view: 'community' };
    if (p[0] === 'feedback') return { view: 'feedback' };
    if (p[0] === 'record') return { view: 'record' };
    if (p[0] === 'profile') return { view: 'profile' };
    if (p[0] === 'settings') return { view: 'settings' };
    if (p[0] === 'install') return { view: 'install' };
    if (p[0] === 'contact') return { view: 'contact' };
    if (p[0] === 'jobs') return { view: 'jobs' };
    if (p[0] === 'osce') return { view: 'osce' };
    if (p[0] === 'charting') return { view: 'charting', sub: p[1] || '' };
    if (p[0] === 'lpn') return { view: 'lpn' };
    if (p[0] === 'rn') return { view: 'rn' };
    if (p[0] === 'hours') return { view: 'hours' };
    if (p[0] === 'nanda') return { view: 'nanda' };
    if (p[0] === 'nurse') {
      var nt = p[1] || '';
      if (['calc', 'shift', 'sbar', 'pill', 'lab', 'iv'].indexOf(nt) === -1) nt = '';
      return { view: 'nurse', tool: nt };
    }
    if (p[0] === 'login') return { view: 'login' };
    if (p[0] === 'privacy') return { view: 'privacy' };
    return { view: 'home' };
  }

  /* 하단 탭바는 메인 화면(홈·간호사 국시·간호조무사 국시·단어장·기록)에서만 노출 */
  function tabbarVisibleFor(r, showTut) {
    if (showTut) return false;
    if (r.view === 'home' || r.view === 'terms' || r.view === 'record' || r.view === 'community' || r.view === 'feedback' || r.view === 'profile' || r.view === 'settings' || r.view === 'install' || r.view === 'contact' || r.view === 'nurse' || r.view === 'nanda' || r.view === 'privacy' || r.view === 'jobs') return true;
    if (r.view === 'lpn') {
      if (ui.lpnTab === 'practice' && lpnSess.practice) return false;
      if (ui.lpnTab === 'mock' && lpnSess.mock && !lpnSess.mock.submitted) return false;
      return true;
    }
    if (r.view === 'rn') {
      if (ui.rnTab === 'practice' && rnSess.practice) return false;
      if (ui.rnTab === 'mock' && rnSess.mock && !rnSess.mock.submitted) return false;
      return true;
    }
    return false;
  }

  var lastView = '';
  var lastSkillId = null;
  /* v1.1.2 — 스크롤 위치 보존(아이폰 Safari 스크롤 맨 위 튐 버그 수정)
     render()가 app.innerHTML를 통째로 바꾸면 window 스크롤뿐 아니라 .lab-scroll·.osce-brief-page·.gfx-modal 같은
     내부 스크롤 컨테이너의 scrollTop도 0으로 재생성된다. 렌더 전에 캡처해 같은 화면이면 그대로 복원한다. */
  var SCROLL_KEEP = '.lab-scroll, .osce-brief-page, .gfx-modal, .term-list, .hud-drawer, .school-results, .cm-sheet-bd, .settings-pop, .grade-panel, .v2-dday-strip, .v2-chiprow';
  var scrollRestoreToken = 0;
  function scrollContextSig() {
    var sig = lastKey || '';
    if (lab) sig += '|lab:' + lab.id + ':' + lab.phase + ':' + (lab.stepIdx || 0) + ':' + (lab.done ? 1 : 0);
    if (osce) sig += '|osce:' + osce.stage;
    return sig;
  }
  function captureScrollState() {
    var st = { x: window.scrollX || 0, y: window.scrollY || 0, inner: [], sig: scrollContextSig() };
    if (!app) return st;
    var els = app.querySelectorAll(SCROLL_KEEP);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.scrollTop > 0 || el.scrollLeft > 0) {
        var cls = el.classList;
        var which = cls.contains('lab-scroll') ? '.lab-scroll' : cls.contains('osce-brief-page') ? '.osce-brief-page' : cls.contains('gfx-modal') ? '.gfx-modal' : '';
        st.inner.push({ sel: which, cls: el.className, id: el.id || '', top: el.scrollTop, left: el.scrollLeft, i: i, sig: el.getAttribute('data-sig') || '' });
      }
    }
    return st;
  }
  function applyScrollState(st) {
    if (!st || !app) return;
    for (var i = 0; i < st.inner.length; i++) {
      var s = st.inner[i], el = null;
      if (s.sel === '.lab-scroll' && s.id) {
        el = document.getElementById(s.id);
        /* 단계가 넘어갔거나 준비→실습처럼 화면 상태가 바뀌었으면(data-sig 불일치) 맨 위에 둔다 */
        if (el && s.sig && el.getAttribute('data-sig') !== s.sig) el = null;
      }
      if (!el) {
        var all = app.querySelectorAll(SCROLL_KEEP);
        for (var k = 0; k < all.length; k++) {
          var c = all[k];
          if (s.sig) { if (c.getAttribute('data-sig') === s.sig) { el = c; break; } }
          else if (c.className === s.cls) { el = c; break; }
        }
      }
      if (!el) continue;
      void el.scrollHeight; /* 레이아웃 강제 반영 후 scrollTop 지정(iOS Safari) */
      el.scrollTop = s.top;
      if (s.left) el.scrollLeft = s.left;
    }
  }
  function restoreScrollState(st, allowDefer) {
    if (!st) return;
    applyScrollState(st);
    var tok = ++scrollRestoreToken;
    /* iOS Safari는 DOM 교체 직후 자체 스크롤 보정을 한 프레임 늦게 되돌리는 경우가 있어 한 번 더 확인한다.
       그 사이 단계가 넘어갔거나 화면이 바뀌면(시그니처 변경) 덮어쓰지 않는다. */
    if (allowDefer && st.inner.length && typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(function () {
        if (scrollRestoreToken !== tok) return;
        if (scrollContextSig() !== st.sig) return;
        applyScrollState(st);
      });
    }
  }
  function rerender() {
    /* render() 안에서 같은 화면이면 window·내부 스크롤을 모두 복원한다 */
    render();
  }

  /* ───────── v1.0.0 학생 모드 ↔ 간호사 모드 ─────────
     nursing.mode = { mode: 'student' | 'nurse', updatedAt }
     · 가입 시 직업/소속(현직 간호사 → 간호사 모드, 그 외 → 학생 모드)으로 초기 기본 모드를 정하고
     · 사용자가 설정·페이지 이동 버튼으로 전환한 모드를 localStorage + study_data에 저장합니다. */
  function readModeObj() {
    var o = store.get('nursing.mode', null);
    return (o && typeof o === 'object' && !Array.isArray(o)) ? o : null;
  }
  function storedMode() {
    var o = readModeObj();
    return (o && (o.mode === 'nurse' || o.mode === 'student')) ? o.mode : '';
  }
  function defaultMode() {
    var p = currentProfile();
    return (AUTH && AUTH.defaultModeFor) ? AUTH.defaultModeFor(p.affiliation_type) : 'student';
  }
  function effectiveMode() { return storedMode() || defaultMode(); }
  function saveMode(m) {
    var mode = m === 'nurse' ? 'nurse' : 'student';
    store.set('nursing.mode', { mode: mode, updatedAt: Date.now() });
    return mode;
  }
  function initModeIfNeeded() {
    if (!AUTH || !AUTH.isAuthed()) return;
    if (storedMode()) return;
    saveMode(defaultMode());
  }
  function footerVisibleFor(r, showTut) {
    if (showTut) return false;
    if (['skill', 'osce', 'tutorial', 'grades'].indexOf(r.view) !== -1) return false;
    if ((r.view === 'lpn' || r.view === 'rn') && !tabbarVisibleFor(r, false)) return false;
    return true;
  }
  function footerHost() { return document.getElementById('site-footer-host'); }
  function appendFooter() {
    if (!window.NS_FOOTER) return;
    try {
      var host = footerHost();
      if (host) host.innerHTML = NS_FOOTER.html();
      else app.insertAdjacentHTML('beforeend', NS_FOOTER.html());
    } catch (e) {}
  }
  function clearFooter() {
    var host = footerHost();
    if (host) host.innerHTML = '';
  }
  function privacyPageHTML() {
    return topNavHTML('') +
      '<div class="page privacy-page" id="privacy-page">' +
        '<header class="skill-top"><a class="icon-btn back" href="#/" aria-label="홈으로">←</a><h2>개인정보 처리방침</h2>' + topToolsHTML(true) + '</header>' +
        '<section class="card pv-page-card" id="privacy-card"><div class="pv-body">' + ((AUTH && AUTH.privacyBodyHTML) ? AUTH.privacyBodyHTML() : '') + '</div></section>' +
        '<p class="privacy-foot-note small muted">Rnloom v2.61.0 · 시행일 2026년 12월 19일(최종 개정 2026년 12월 21일) · 문의는 비즈니스·제휴 문의 페이지를 이용해 주세요.</p>' +
      '</div>';
  }

  function render() {
    legacyHashRedirect(); /* v2.61.0 — #/vocab · #/tools · #/exam 레거시 해시를 새 주소로 교체 */
    var __scrollState = captureScrollState();
    var r = route();
    detectDevice();
    /* 설정 팝오버: #/settings 직접 진입으로 연 경우, 홈에서 화면을 다시 그려도(인증 준비 렌더) 한 번은 유지한다 */
    if (ui.settingsKeep && r.view !== 'settings' && r.view !== 'home') ui.settingsKeep = false;
    /* 기존 #/settings 직접 진입은 홈으로 보내고 설정 팝오버를 열어 준다 */
    var keepSettings = false;
    if (AUTH && AUTH.isAuthed && AUTH.isAuthed() && r.view === 'settings') {
      ui.settingsOpen = true; ui.settingsAnchor = null; ui.settingsKeep = true; keepSettings = true;
      try { history.replaceState(null, '', '#/'); } catch (eS) { location.hash = '#/'; }
      r = { view: 'home' };
    }
    if (ui.settingsKeep) keepSettings = true;
    var guest = isGuest();
    if (videoModal && guest) closeVideoModal(); /* v2.0.1 — 로그아웃 등으로 게스트가 되면 열린 영상 팝업 닫기 */
    /* v1.2.2 — #/profile 직접 진입(게스트)은 로그인 화면으로, 로그인 상태의 #/login은 홈으로 */
    if (guest && r.view === 'profile') {
      try { history.replaceState(null, '', '#/login'); } catch (eP) { location.hash = '#/login'; }
      r = { view: 'login' };
    }
    if (!guest && r.view === 'login') {
      try { history.replaceState(null, '', '#/'); } catch (eL) { location.hash = '#/'; }
      r = { view: 'home' };
    }
    /* v1.2.2 — 로그인 · 회원가입 화면(#/login): 비로그인 상태에서만 게이트를 보여 준다. */
    if (guest && r.view === 'login') {
      if (timer && timer.running) pauseTimer(true);
      if (tts.auto || tts.speaking) stopTTS(true);
      if (AUTH && AUTH.ui) AUTH.ui.guestLock = null;
      document.documentElement.dataset.authed = '0';
      document.documentElement.dataset.tabbar = '0';
      document.documentElement.removeAttribute('data-focus');
      var tbg = document.getElementById('tabbar');
      if (tbg) { tbg.innerHTML = ''; tbg.hidden = true; }
      document.documentElement.dataset.view = 'gate';
      app.innerHTML = AUTH ? AUTH.gateHTML() : '';
      appendFooter();
      lastKey = 'gate';
      window.scrollTo(0, 0);
      return;
    }
    /* v2.6.2 — 술기 시뮬레이터 패치 중: 관리자가 아니면 시뮬레이터·OSCE 진입을 막고 홈에 점검 안내 모달을 띄운다 */
    if (simMaintAdmin()) ui.simMaint = false;
    if (simMaintBlocked(r)) {
      try { history.replaceState(null, '', '#/'); } catch (eM) { location.hash = '#/'; }
      ui.simMaint = true;
      r = { view: 'home' };
      lastKey = '';
    }
    /* v1.2.2 — 비로그인 둘러보기: 실제 기능 화면(OSCE·차팅·이수시간·간호사 도구·시뮬레이터 등)으로 들어오면
       ‘로그인 후 이용할 수 있는 기능이에요’ 안내를 띄우고 둘러보기 화면으로 돌려보낸다. */
    if (guest) {
      var glr = guestLockedRouteInfo(r);
      if (glr) {
        var backHash = glr.back || '#/';
        try { history.replaceState(null, '', backHash); } catch (eG) { location.hash = backHash; }
        if (AUTH && AUTH.ui) AUTH.ui.guestLock = { feature: glr.label, at: Date.now() };
        r = route();
        lastKey = '';
      }
    }
    /* 기본 모드가 간호사(현직 간호사 가입자)면 이 세션 첫 진입 때 간호사 페이지로 안내 */
    if (!guest && r.view === 'home' && effectiveMode() === 'nurse') {
      var landed = ''; try { landed = sessionStorage.getItem('ns.modeLanded') || ''; } catch (e) {}
      if (!landed) {
        try { sessionStorage.setItem('ns.modeLanded', '1'); } catch (e) {}
        lastKey = '';
        location.hash = '#/nurse';
        return;
      }
    }
    document.documentElement.dataset.authed = guest ? '0' : '1';
    var key = r.view + ':' + (r.id || '') + (r.mode ? ':' + r.mode : '') + (r.view === 'nurse' ? ':' + (r.tool || '') : '') + (r.view === 'quiz' ? (r.qmode ? ':run' : ':' + (r.qtype || '')) : '');
    var changed = key !== lastKey;
    var showTut = guest ? (r.view === 'tutorial') : ((r.view === 'home' && !isTutorialDone()) || r.view === 'tutorial');
    if (changed && (r.view === 'tutorial' || (r.view === 'home' && showTut))) ui.tutStep = 0;
    var _ft = document.getElementById('lab-toast');
    if (_ft && _ft.classList.contains('float')) _ft.remove();

    if (changed) {
      if (!keepSettings && !ui.settingsKeep) ui.settingsOpen = false;
      if (timer && timer.running) pauseTimer(true);
      stopTTS(true);
      if (r.view !== 'osce' && osce) { osce = null; lab = null; ui.labDrawer = null; }
      lastKey = key;
      ui.termsReveal = false;
      if (r.view === 'terms') { ui.termsQ = ''; ui.termsMsg = ''; }
      if (r.view === 'skill') {
        if (!quiz || quiz.id !== r.id) resetQuiz(r.id);
        if (!sim || sim.id !== r.id) resetSim(r.id);
        if (!lab || lab.id !== r.id) resetLab(r.id);
        if (!cards || cards.id !== r.id) resetCards(r.id);
        if (r.mode === 'timer' && (!timer || timer.id !== r.id)) initTimer(r.id);
        /* 다른 술기로 이동하면 체크리스트 보조 상태(메모 편집·초안·필수 필터·하위 탭)를 초기화 */
        if (lastSkillId !== r.id) {
          lastSkillId = r.id;
          ui.memoEdit = null; ui.memoDraft = null; ui.coreOnly = false;
          ui.taskTab = 'list';
          try { sessionStorage.setItem('ns.taskTab', 'list'); } catch (eT) {}
        }
      }
    }
    if (r.view === 'skill' && r.mode === 'timer' && (!timer || timer.id !== r.id)) initTimer(r.id);

    if (!(r.view === 'skill' && r.mode === 'tasks' && ui.taskTab === 'scripts' && tts.skId === r.id)) {
      if (tts.auto || tts.speaking) stopTTS(true);
    }

    var focus = showTut || r.view === 'grades' || r.view === 'osce' || r.view === 'charting' || !!(r.view === 'skill' && r.mode === 'sim' && LAB[r.id]);
    if (window.NS_JOBS && NS_JOBS.onRoute) { try { NS_JOBS.onRoute(showTut ? 'tutorial' : r.view); } catch (eJ) {} }
    if (window.NS_SIM2D && window.NS_SIM2D.active()) { try { window.NS_SIM2D.unmount(); } catch (e) {} }
    /* v2.6.2 — 같은 시뮬레이터 경로의 내부 재렌더일 때만 세션 유지. 경로를 벗어나면(unmount(false)) 진행 상태를 완전히 폐기해 재진입 시 1/11·100점·00:00으로 새로 시작한다. */
    var __ivR = route();
    var __ivKeep = (__ivR.view === 'skill' && __ivR.mode === 'sim') || (__ivR.view === 'osce' && osce && osce.stage === 'sim');
    if (window.NS_IVSIM && window.NS_IVSIM.active && window.NS_IVSIM.active()) { try { window.NS_IVSIM.unmount(__ivKeep); } catch (eIvU) {} }
    if (window.NS_IMSIM && window.NS_IMSIM.active && window.NS_IMSIM.active()) { try { window.NS_IMSIM.unmount(__ivKeep); } catch (eImU) {} }
    if (window.NS_SCSIM && window.NS_SCSIM.active && window.NS_SCSIM.active()) { try { window.NS_SCSIM.unmount(__ivKeep); } catch (eScU) {} }
    if (window.NS_IDSIM && window.NS_IDSIM.active && window.NS_IDSIM.active()) { try { window.NS_IDSIM.unmount(__ivKeep); } catch (eIdU) {} }
    if (window.NS_POSIM && window.NS_POSIM.active && window.NS_POSIM.active()) { try { window.NS_POSIM.unmount(__ivKeep); } catch (ePoU) {} }
    if (window.NS_VSSIM && window.NS_VSSIM.active && window.NS_VSSIM.active()) { try { window.NS_VSSIM.unmount(__ivKeep); } catch (eVsU) {} }
    if (window.NS_BTSIM && window.NS_BTSIM.active && window.NS_BTSIM.active()) { try { window.NS_BTSIM.unmount(__ivKeep); } catch (eBtU) {} }
    if (window.NS_NGSIM && window.NS_NGSIM.active && window.NS_NGSIM.active()) { try { window.NS_NGSIM.unmount(__ivKeep); } catch (eNgU) {} }
    if (window.NS_STCSIM && window.NS_STCSIM.active && window.NS_STCSIM.active()) { try { window.NS_STCSIM.unmount(__ivKeep); } catch (eStcU) {} }
    if (window.NS_FCSIM && window.NS_FCSIM.active && window.NS_FCSIM.active()) { try { window.NS_FCSIM.unmount(__ivKeep); } catch (eFcU) {} }
    if (window.NS_ENSIM && window.NS_ENSIM.active && window.NS_ENSIM.active()) { try { window.NS_ENSIM.unmount(__ivKeep); } catch (eEnU) {} }
    if (window.NS_PREOPSIM && window.NS_PREOPSIM.active && window.NS_PREOPSIM.active()) { try { window.NS_PREOPSIM.unmount(__ivKeep); } catch (ePreU) {} }
    if (window.NS_POSTOPSIM && window.NS_POSTOPSIM.active && window.NS_POSTOPSIM.active()) { try { window.NS_POSTOPSIM.unmount(__ivKeep); } catch (ePostU) {} }
    if (window.NS_ADMSIM && window.NS_ADMSIM.active && window.NS_ADMSIM.active()) { try { window.NS_ADMSIM.unmount(__ivKeep); } catch (eAdmU) {} }
    if (window.NS_PPESIM && window.NS_PPESIM.active && window.NS_PPESIM.active()) { try { window.NS_PPESIM.unmount(__ivKeep); } catch (ePpeU) {} }
    if (window.NS_EKGSIM && window.NS_EKGSIM.active && window.NS_EKGSIM.active()) { try { window.NS_EKGSIM.unmount(__ivKeep); } catch (eEkgU) {} }
    if (window.NS_O2SIM && window.NS_O2SIM.active && window.NS_O2SIM.active()) { try { window.NS_O2SIM.unmount(__ivKeep); } catch (eO2U) {} }
    if (window.NS_ETSSIM && window.NS_ETSSIM.active && window.NS_ETSSIM.active()) { try { window.NS_ETSSIM.unmount(__ivKeep); } catch (eEtsU) {} }
    if (window.NS_TRACHSIM && window.NS_TRACHSIM.active && window.NS_TRACHSIM.active()) { try { window.NS_TRACHSIM.unmount(__ivKeep); } catch (eTrachU) {} }
    if (window.NS_CPRSIM && window.NS_CPRSIM.active && window.NS_CPRSIM.active()) { try { window.NS_CPRSIM.unmount(__ivKeep); } catch (eCprU) {} }
    if (window.NS_ECGSIM && window.NS_ECGSIM.active && window.NS_ECGSIM.active()) { try { window.NS_ECGSIM.unmount(__ivKeep); } catch (eEcgU) {} }
    if (window.NS_BSTSIM && window.NS_BSTSIM.active && window.NS_BSTSIM.active()) { try { window.NS_BSTSIM.unmount(__ivKeep); } catch (eBstU) {} }
    if (window.NS_WNDSIM && window.NS_WNDSIM.active && window.NS_WNDSIM.active()) { try { window.NS_WNDSIM.unmount(__ivKeep); } catch (eWndU) {} }
    if (window.NS_LTSIM && window.NS_LTSIM.active && window.NS_LTSIM.active()) { try { window.NS_LTSIM.unmount(__ivKeep); } catch (eLtU) {} }
    if (window.NS_CVCSIM && window.NS_CVCSIM.active && window.NS_CVCSIM.active()) { try { window.NS_CVCSIM.unmount(__ivKeep); } catch (eCvcU) {} }
    if (window.NS_CTSIM && window.NS_CTSIM.active && window.NS_CTSIM.active()) { try { window.NS_CTSIM.unmount(__ivKeep); } catch (eCtU) {} }
    if (window.NS_FHRSIM && window.NS_FHRSIM.active && window.NS_FHRSIM.active()) { try { window.NS_FHRSIM.unmount(__ivKeep); } catch (eFhrU) {} }
    if (window.NS_NBSIM && window.NS_NBSIM.active && window.NS_NBSIM.active()) { try { window.NS_NBSIM.unmount(__ivKeep); } catch (eNbU) {} }
    if (window.NS_TCPRSIM && window.NS_TCPRSIM.active && window.NS_TCPRSIM.active()) { try { window.NS_TCPRSIM.unmount(__ivKeep); } catch (eTcprU) {} }
    if (window.NS_PIVSIM && window.NS_PIVSIM.active && window.NS_PIVSIM.active()) { try { window.NS_PIVSIM.unmount(__ivKeep); } catch (ePivU) {} }
    if (showTut) app.innerHTML = tutorialHTML();
    else if (r.view === 'grades') app.innerHTML = gradesViewHTML();
    else if (r.view === 'home') app.innerHTML = homeHTML();
    else if (r.view === 'weak') app.innerHTML = weakHTML();
    else if (r.view === 'terms') app.innerHTML = termsHTML();
    else if (r.view === 'quiz') app.innerHTML = (window.NS_SKQUIZ ? window.NS_SKQUIZ.html(r) : '<div class="page"><div class="empty"><b>불러오는 중…</b></div></div>');
    else if (r.view === 'community' || r.view === 'feedback') app.innerHTML = (window.NS_COMMUNITY ? NS_COMMUNITY.pageHTML(r.view) : '<div class="page"><div class="empty"><b>불러오는 중…</b></div></div>');
    else if (r.view === 'record') app.innerHTML = recordHTML();
    else if (r.view === 'profile') app.innerHTML = profileHTML();
    else if (r.view === 'settings') app.innerHTML = settingsHTML();
    else if (r.view === 'install') app.innerHTML = installHTML();
    else if (r.view === 'contact') app.innerHTML = contactHTML();
    else if (r.view === 'osce') app.innerHTML = osceViewHTML();
    else if (r.view === 'charting') app.innerHTML = (window.NS_CHARTING ? NS_CHARTING.html() : '<div class="page"><div class="empty"><b>불러오는 중…</b></div></div>');
    else if (r.view === 'lpn') app.innerHTML = lpnViewHTML();
    else if (r.view === 'rn') app.innerHTML = rnViewHTML();
    else if (r.view === 'hours') app.innerHTML = hoursViewHTML();
    else if (r.view === 'nurse') app.innerHTML = topNavHTML('skills') + (window.NS_NURSE ? NS_NURSE.html(r.tool || '') : '<div class="page"><div class="empty"><b>불러오는 중…</b></div></div>');
    else if (r.view === 'nanda') app.innerHTML = topNavHTML('skills') + (window.NS_NANDA ? NS_NANDA.html() : '<div class="page"><div class="empty"><b>불러오는 중…</b></div></div>');
    else if (r.view === 'privacy') app.innerHTML = privacyPageHTML();
    else if (r.view === 'jobs') app.innerHTML = (window.NS_JOBS ? NS_JOBS.pageHTML() : '<div class="page"><div class="empty"><b>불러오는 중…</b></div></div>');
    else app.innerHTML = skillHTML(r);
    if (footerVisibleFor(r, showTut)) appendFooter(); else clearFooter();
    if (window.NS_JOBS && NS_JOBS.paintBadges) { try { NS_JOBS.paintBadges(); } catch (eJB) {} }
    if (ui.exitConfirm) app.insertAdjacentHTML('beforeend', exitModalHTML());
    if (ui.settingsOpen) {
      app.insertAdjacentHTML('beforeend', settingsPopHTML());
      positionSettingsPop();
      if (window.NS_JOBS && NS_JOBS.paintBadges) { try { NS_JOBS.paintBadges(); } catch (eJB) {} }
    }
    /* v1.2.2 — 비로그인 기능 잠금 안내 모달 */
    var __glk = (AUTH && AUTH.ui && AUTH.ui.guestLock) || null;
    if (__glk) app.insertAdjacentHTML('beforeend', guestLockModalHTML(__glk));
    if (ui.simMaint) app.insertAdjacentHTML('beforeend', simMaintModalHTML());

    /* 상단 3탭 전환 시 방향에 맞는 슬라이드/페이드 모션 */
    var modeOrder = { home: 0, rn: 1, lpn: 2 };
    var slideDir = '';
    if (changed) {
      if (modeOrder[r.view] != null && modeOrder[lastView] != null && r.view !== lastView) slideDir = modeOrder[r.view] > modeOrder[lastView] ? 'right' : 'left';
      else if (r.view !== lastView) slideDir = 'up';
    }
    if (slideDir) app.dataset.slide = slideDir; else app.removeAttribute('data-slide');

    var tabOn = tabbarVisibleFor(r, showTut);
    document.documentElement.dataset.view = showTut ? 'tutorial' : r.view;
    document.documentElement.dataset.tabbar = tabOn ? '1' : '0';
    if (focus) document.documentElement.setAttribute('data-focus', '1'); else document.documentElement.removeAttribute('data-focus');
    var tbe = document.getElementById('tabbar');
    if (tbe) {
      var active = (r.view === 'terms') ? 'terms' : (r.view === 'record') ? 'record' : (r.view === 'community') ? 'community' : (r.view === 'feedback') ? 'feedback' : (r.view === 'profile' || r.view === 'settings' || r.view === 'install' || r.view === 'contact' || r.view === 'privacy' || r.view === 'jobs') ? '' : 'skills';
      if (tabOn) { tbe.hidden = false; tbe.innerHTML = tabbarHTML(active); }
      else { tbe.hidden = true; tbe.innerHTML = ''; }
    }
    if ((r.view === 'community' || r.view === 'feedback') && window.NS_COMMUNITY && NS_COMMUNITY.afterRender) { try { NS_COMMUNITY.afterRender(r.view); } catch (e) {} }
    if (typeof AD_SLOT !== 'undefined' && AD_SLOT && AD_SLOT.mountAll) { try { AD_SLOT.mountAll(); } catch (e) {} }
    if (changed) lastView = (showTut ? 'tutorial' : r.view);
    if (r.view === 'skill' && r.mode === 'timer') syncTimerUI();
    if (r.view === 'skill' && r.mode === 'tasks' && ui.taskTab === 'scripts') syncTTSUI();
    /* v2.5.1 — PixiJS 2D 풀스크린 시뮬레이터(NS_SIM2D) 마운트
       v2.6.2 — 06번 정맥 수액 주입은 독립 황금 프로토타입 모듈(NS_IVSIM)이 전담
       v2.7.0 — 03번 근육주사는 독립 황금 모듈(NS_IMSIM)이 전담 (연습 #/s/3/sim + OSCE 3번 케이스)
       v2.9.0 — 04번 피하주사(간이 혈당측정 포함)는 독립 황금 모듈(NS_SCSIM)이 전담 (연습 #/s/4/sim + OSCE 4번 케이스)
       v2.9.0 — 05번 피내주사(AST 피부반응검사)는 독립 황금 모듈(NS_IDSIM)이 전담 (연습 #/s/5/sim + OSCE 5번 케이스)
       v2.10.1 — 02번 경구투약은 독립 황금 모듈(NS_POSIM)이 전담 (연습 #/s/2/sim + OSCE 2번 케이스)
       v2.61.0 — 06번 정맥 수액(NS_IVSIM)은 __simIdNow === 6 명시 조건일 때만 마운트(나머지 술기는 NS_SIM2D로)
       v2.61.0 — 08번 간헐적 위관영양은 독립 황금 모듈(NS_NGSIM)이 전담 (연습 #/s/8/sim + OSCE 8번 케이스)
       v2.61.0 — 09번 단순도뇨는 독립 황금 모듈(NS_STCSIM)이 전담 (연습 #/s/9/sim + OSCE 9번 케이스)
       v2.61.0 — 10번 유치도뇨는 독립 황금 모듈(NS_FCSIM)이 전담 (연습 #/s/10/sim + OSCE 10번 케이스)
       v2.61.0 — 11번 배출관장은 독립 황금 모듈(NS_ENSIM)이 전담 (연습 #/s/11/sim + OSCE 11번 케이스)
       v2.61.0 — 12번 수술 전 간호는 독립 황금 모듈(NS_PREOPSIM)이 전담 (연습 #/s/12/sim + OSCE 12번 케이스)
       v2.61.0 — 13번 수술 후 간호는 독립 황금 모듈(NS_POSTOPSIM)이 전담 (연습 #/s/13/sim + OSCE 13번 케이스)
       v2.61.0 — 14번 입원관리하기는 독립 황금 모듈(NS_ADMSIM)이 전담 (연습 #/s/14/sim + OSCE 14번 케이스)
 v2.61.0 — 15번 보호 장구 착용 및 폐기물관리는 독립 황금 모듈(NS_PPESIM)이 전담 (연습 #/s/15/sim + OSCE 15번 케이스)
       v2.61.0 — 16번 말초산소포화도 측정과 심전도 모니터 적용은 독립 황금 모듈(NS_EKGSIM)이 전담 (연습 #/s/16/sim + OSCE 16번 케이스)
       v2.61.0 — 17번 비강 캐뉼라를 이용한 산소요법은 독립 황금 모듈(NS_O2SIM)이 전담 (연습 #/s/17/sim + OSCE 17번 케이스)
       v2.61.0 — 18번 기관 내 흡인(Endotracheal suction)은 독립 황금 모듈(NS_ETSSIM)이 전담 (연습 #/s/18/sim + OSCE 18번 케이스)
       v2.61.0 — 19번 기관절개관 관리(Tracheostomy care)는 독립 황금 모듈(NS_TRACHSIM)이 전담 (연습 #/s/19/sim + OSCE 19번 케이스)
       v2.61.0 — 21번 12유도 심전도(ECG) 부착은 독립 황금 모듈(NS_ECGSIM)이 전담 (연습 #/s/21/sim + OSCE 21번 케이스)
       v2.61.0 — 22번 혈당측정(BST) & 인슐린 펜은 독립 황금 모듈(NS_BSTSIM)이 전담 (연습 #/s/22/sim + OSCE 22번 케이스)
       v2.61.0 — 23번 무균 상처·욕창 드레싱은 독립 황금 모듈(NS_WNDSIM)이 전담 (연습 #/s/23/sim + OSCE 23번 케이스)
       v2.61.0 — 24번 비위관(L-tube) 삽입·고정·확인은 독립 황금 모듈(NS_LTSIM)이 전담 (연습 #/s/24/sim + OSCE 24번 케이스)
       v2.61.0 — 25번 중심정맥관(CVC) 드레싱·관리는 독립 황금 모듈(NS_CVCSIM)이 전담 (연습 #/s/25/sim + OSCE 25번 케이스)
       v2.61.0 — 26번 흉관 배액(Chest tube) 관리는 독립 황금 모듈(NS_CTSIM)이 전담 (연습 #/s/26/sim + OSCE 26번 케이스)
       v2.61.0 — 27번 분만·태아심음 청진은 독립 황금 모듈(NS_FHRSIM)이 전담 (연습 #/s/27/sim + OSCE 27번 케이스)
       v2.61.0 — 28번 신생아 기본 간호는 독립 황금 모듈(NS_NBSIM)이 전담 (연습 #/s/28/sim + OSCE 28번 케이스)
       v2.61.0 — 29번 BLS·제세동기 심화(팀 CPR)는 독립 황금 모듈(NS_TCPRSIM)이 전담 (연습 #/s/29/sim + OSCE 29번 케이스)
       v2.61.0 — 30번 말초정맥관(PIV) 삽입·유지관리는 독립 황금 모듈(NS_PIVSIM)이 전담 (연습 #/s/30/sim + OSCE 30번 케이스) */
    var __s3dHost = document.getElementById('sim2d-host');
    /* v2.61.0 — 방어 심화 가드: 비로그인(게스트)은 시뮬레이터를 절대 마운트하지 않는다.
       라우트 게이트를 우회한 진입(예: OSCE stage=sim)에서도 로그인 유도 모달만 띄우고 빠져나간다.
       로그인·초대코드 체험 계정(isGuest() === false)은 이 가드를 지나지 않고 30종 모두 정상 마운트된다. */
    if (isGuest() && __s3dHost) {
      var __glR = route();
      var __glFeat = __glR.view === 'osce' ? 'OSCE 실전 모의시험' : '그래픽 실습 시뮬레이터';
      var __glBack = (__glR.view === 'skill' && __glR.id) ? ('#/s/' + __glR.id + '/tasks') : '#/';
      if (AUTH && AUTH.ui && !AUTH.ui.guestLock) AUTH.ui.guestLock = { feature: __glFeat, at: Date.now() };
      try { history.replaceState(null, '', __glBack); } catch (eGld) { try { location.hash = __glBack; } catch (eGld2) {} }
      if (!document.getElementById('guest-lock-modal')) app.insertAdjacentHTML('beforeend', guestLockModalHTML((AUTH && AUTH.ui && AUTH.ui.guestLock) || { feature: __glFeat }));
      return;
    }
    var __simIdNow = 0;
    try { __simIdNow = (window.NS_APP_SIM && window.NS_APP_SIM.skillId) ? Number(window.NS_APP_SIM.skillId() || 0) : 0; } catch (eSimId) {}
    /* v2.6.4 — 안전장치: 앱 이탈 확인 모달(ui.exitConfirm)이 열려 있는 동안에는 시뮬레이터를 다시 mount하지 않는다.
       (확인 모달 render에서 06번이 재시작·재마운트되어 모달이 #v2-root 뒤에 가려지는 일 방지) */
    /* v2.61.0 — 01번 활력징후 측정은 독립 황금 모듈(NS_VSSIM)이 전담 (연습 #/s/1/sim + OSCE 1번 케이스) */
    if (__s3dHost && !ui.exitConfirm && __simIdNow === 1 && window.NS_VSSIM && window.NS_APP_SIM) {
      try { window.NS_VSSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (eVs) { if (window.console) console.error('[vssim]', eVs); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 7 && window.NS_BTSIM && window.NS_BTSIM.handles && window.NS_BTSIM.handles() && window.NS_APP_SIM) {
      try { window.NS_BTSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (eBt) { if (window.console) console.error('[btsim]', eBt); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 8 && window.NS_NGSIM && window.NS_NGSIM.handles && window.NS_NGSIM.handles() && window.NS_APP_SIM) {
      try { window.NS_NGSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (eNg) { if (window.console) console.error('[ngsim]', eNg); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 9 && window.NS_STCSIM && window.NS_STCSIM.handles && window.NS_STCSIM.handles() && window.NS_APP_SIM) {
      try { window.NS_STCSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (eStc) { if (window.console) console.error('[stcsim]', eStc); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 10 && window.NS_FCSIM && window.NS_FCSIM.handles && window.NS_FCSIM.handles() && window.NS_APP_SIM) {
      try { window.NS_FCSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (eFc) { if (window.console) console.error('[fcsim]', eFc); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 11 && window.NS_ENSIM && window.NS_ENSIM.handles && window.NS_ENSIM.handles() && window.NS_APP_SIM) {
      try { window.NS_ENSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (eEn) { if (window.console) console.error('[ensim]', eEn); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 12 && window.NS_PREOPSIM && window.NS_PREOPSIM.handles && window.NS_PREOPSIM.handles() && window.NS_APP_SIM) {
      try { window.NS_PREOPSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (ePre) { if (window.console) console.error('[preopsim]', ePre); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 13 && window.NS_POSTOPSIM && window.NS_POSTOPSIM.handles && window.NS_POSTOPSIM.handles() && window.NS_APP_SIM) {
      try { window.NS_POSTOPSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (ePost) { if (window.console) console.error('[postopsim]', ePost); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 14 && window.NS_ADMSIM && window.NS_ADMSIM.handles && window.NS_ADMSIM.handles() && window.NS_APP_SIM) {
      try { window.NS_ADMSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (eAdm) { if (window.console) console.error('[admsim]', eAdm); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 15 && window.NS_PPESIM && window.NS_PPESIM.handles && window.NS_PPESIM.handles() && window.NS_APP_SIM) {
      try { window.NS_PPESIM.mount(__s3dHost, window.NS_APP_SIM); } catch (ePpe) { if (window.console) console.error('[ppesim]', ePpe); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 16 && window.NS_EKGSIM && window.NS_EKGSIM.handles && window.NS_EKGSIM.handles() && window.NS_APP_SIM) {
      try { window.NS_EKGSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (eEkg) { if (window.console) console.error('[ekgsim]', eEkg); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 17 && window.NS_O2SIM && window.NS_O2SIM.handles && window.NS_O2SIM.handles() && window.NS_APP_SIM) {
      try { window.NS_O2SIM.mount(__s3dHost, window.NS_APP_SIM); } catch (eO2m) { if (window.console) console.error('[o2sim]', eO2m); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 18 && window.NS_ETSSIM && window.NS_ETSSIM.handles && window.NS_ETSSIM.handles() && window.NS_APP_SIM) {
      try { window.NS_ETSSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (eEtsm) { if (window.console) console.error('[etssim]', eEtsm); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 19 && window.NS_TRACHSIM && window.NS_TRACHSIM.handles && window.NS_TRACHSIM.handles() && window.NS_APP_SIM) {
      try { window.NS_TRACHSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (eTrachm) { if (window.console) console.error('[trachsim]', eTrachm); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 20 && window.NS_CPRSIM && window.NS_CPRSIM.handles && window.NS_CPRSIM.handles() && window.NS_APP_SIM) {
      try { window.NS_CPRSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (eCprm) { if (window.console) console.error('[cprsim]', eCprm); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 21 && window.NS_ECGSIM && window.NS_ECGSIM.handles && window.NS_ECGSIM.handles() && window.NS_APP_SIM) {
      try { window.NS_ECGSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (eEcgsim) { if (window.console) console.error('[ecgsim]', eEcgsim); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 22 && window.NS_BSTSIM && window.NS_BSTSIM.handles && window.NS_BSTSIM.handles() && window.NS_APP_SIM) {
      try { window.NS_BSTSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (eBstsim) { if (window.console) console.error('[bstsim]', eBstsim); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 23 && window.NS_WNDSIM && window.NS_WNDSIM.handles && window.NS_WNDSIM.handles() && window.NS_APP_SIM) {
      try { window.NS_WNDSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (eWndsim) { if (window.console) console.error('[wndsim]', eWndsim); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 24 && window.NS_LTSIM && window.NS_LTSIM.handles && window.NS_LTSIM.handles() && window.NS_APP_SIM) {
      try { window.NS_LTSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (eLtsim) { if (window.console) console.error('[ltsim]', eLtsim); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 25 && window.NS_CVCSIM && window.NS_CVCSIM.handles && window.NS_CVCSIM.handles() && window.NS_APP_SIM) {
      try { window.NS_CVCSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (eCvcsim) { if (window.console) console.error('[cvcsim]', eCvcsim); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 26 && window.NS_CTSIM && window.NS_CTSIM.handles && window.NS_CTSIM.handles() && window.NS_APP_SIM) {
      try { window.NS_CTSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (eCtsim) { if (window.console) console.error('[ctsim]', eCtsim); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 27 && window.NS_FHRSIM && window.NS_FHRSIM.handles && window.NS_FHRSIM.handles() && window.NS_APP_SIM) {
      try { window.NS_FHRSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (eFhrsim) { if (window.console) console.error('[fhrsim]', eFhrsim); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 28 && window.NS_NBSIM && window.NS_NBSIM.handles && window.NS_NBSIM.handles() && window.NS_APP_SIM) {
      try { window.NS_NBSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (eNbsim) { if (window.console) console.error('[nbsim]', eNbsim); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 29 && window.NS_TCPRSIM && window.NS_TCPRSIM.handles && window.NS_TCPRSIM.handles() && window.NS_APP_SIM) {
      try { window.NS_TCPRSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (eTcprsim) { if (window.console) console.error('[tcprsim]', eTcprsim); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 30 && window.NS_PIVSIM && window.NS_PIVSIM.handles && window.NS_PIVSIM.handles() && window.NS_APP_SIM) {
      try { window.NS_PIVSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (ePivsim) { if (window.console) console.error('[pivsim]', ePivsim); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 3 && window.NS_IMSIM && window.NS_APP_SIM) {
      try { window.NS_IMSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (eIm) { if (window.console) console.error('[imsim]', eIm); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 4 && window.NS_SCSIM && window.NS_APP_SIM) {
      try { window.NS_SCSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (eSc) { if (window.console) console.error('[scsim]', eSc); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 5 && window.NS_IDSIM && window.NS_APP_SIM) {
      try { window.NS_IDSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (eId) { if (window.console) console.error('[idsim]', eId); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 2 && window.NS_POSIM && window.NS_APP_SIM) {
      try { window.NS_POSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (ePo) { if (window.console) console.error('[posim]', ePo); }
    } else if (__s3dHost && !ui.exitConfirm && __simIdNow === 6 && window.NS_IVSIM && window.NS_IVSIM.handles && window.NS_IVSIM.handles() && window.NS_APP_SIM) {
      try { window.NS_IVSIM.mount(__s3dHost, window.NS_APP_SIM); } catch (eIv) { if (window.console) console.error('[ivsim]', eIv); }
    } else if (__s3dHost && !ui.exitConfirm && window.NS_SIM2D && window.NS_APP_SIM) { try { window.NS_SIM2D.mount(__s3dHost, window.NS_APP_SIM); } catch (eS3) { if (window.console) console.error('[sim2d]', eS3); } }
    if (r.view === 'charting' && window.NS_CHARTING && NS_CHARTING.afterRender) { try { NS_CHARTING.afterRender(); } catch (e) {} }
    syncOsceTicker();
    syncPaceTicker();
    if (r.view === 'nurse' && window.NS_NURSE && NS_NURSE.afterRender) { try { NS_NURSE.afterRender(r.tool || ''); } catch (e) {} }
    if (r.view === 'nanda' && window.NS_NANDA && NS_NANDA.afterRender) { try { NS_NANDA.afterRender(); } catch (e) {} }
    if (r.view === 'jobs' && window.NS_JOBS && NS_JOBS.afterRender) { try { NS_JOBS.afterRender(); } catch (e) {} }
    if (window.NS_COMMUNITY && NS_COMMUNITY.afterAppRender) { try { NS_COMMUNITY.afterAppRender(); } catch (e) {} }
    if (changed) window.scrollTo(0, 0);
    else restoreScrollState(__scrollState, true);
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
  /* v10.7 — 체크·취약카드·메모·즐겨찾기의 마지막 토글 의도(켜짐/해제·저장/삭제 + 시각)를
     <name>meta.<id> 에 기록합니다. auth.js mergeStudy 가 더 최신 의도로 병합해
     해제·삭제한 항목이 서버 동기화 후 되살아나지 않게 합니다. */
  function readMetaMap(key) {
    var o = store.get(key, null);
    return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
  }
  function writeToggleMeta(name, id, idx, on) {
    var m = readMetaMap(name + '.' + id);
    m[String(idx)] = { on: !!on, at: Date.now() };
    store.set(name + '.' + id, m);
  }
  function writeMemoMeta(id, idx, del) {
    var m = readMetaMap('memometa.' + id);
    m[String(idx)] = { del: !!del, at: Date.now() };
    store.set('memometa.' + id, m);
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
    var gradeIds = (ui.grade && ui.grade !== 'all') ? (readGrades()[ui.grade] || []) : null;
    return ALL.filter(function (sk) {
      if (gradeIds && gradeIds.indexOf(sk.id) === -1) return false;
      if (ui.filter === 'fav') { if (store.get('fav.' + sk.id, false) !== true) return false; }
      else if (ui.filter === '하' || ui.filter === '중' || ui.filter === '상') { if (sk.difficulty !== ui.filter) return false; }
      if (!q) return true;
      var hay = (sk.id + ' ' + pad2(sk.id) + ' ' + sk.name + ' ' + (sk.sub || '') + ' ' + (sk.category || '')).toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }

  function skillCardHTML(sk) {
    var st = skillStat(sk);
    var sub = st.done ? ('진도 ' + st.pct + '%') : '아직 학습 전';
    if (st.sc) sub += ' · 최근 실기 ' + st.sc.pct + '점';
    if (st.sim) sub += ' · 시뮬 ' + st.sim.best + '점';
    if (st.weak) sub += ' · 취약 카드 ' + st.weak;
    if (st.memo) sub += ' · 메모 ' + st.memo;
    return '<article class="skill-card' + (sk.extra ? ' extra' : '') + '" data-act="open" data-id="' + sk.id + '" role="button" tabindex="0" aria-label="' + esc(sk.name) + ' 열기">' +
      '<div class="badge b' + ((sk.id - 1) % 6) + '" aria-hidden="true">' + ART.skillBadge(sk.id) + '</div>' +
      '<div class="body">' +
        '<div class="card-top"><span class="num' + (sk.extra ? ' extra' : '') + '">' + (sk.extra ? '확장' : pad2(sk.id)) + '</span><span class="meta-txt">' + sk.difficulty + ' · ' + sk.minutes + '분 · ' + sk.steps.length + '단계</span></div>' +
        '<h3>' + esc(sk.name) + '</h3>' +
        '<div class="bar"><i style="width:' + st.pct + '%"></i></div>' +
        '<div class="sub">' + esc(sub) + '</div>' +
      '</div>' +
      '<button class="star-btn' + (st.fav ? ' on' : '') + '" data-act="fav" data-id="' + sk.id + '" aria-label="' + esc(sk.name) + ' 즐겨찾기" aria-pressed="' + (st.fav ? 'true' : 'false') + '">' + (st.fav ? '★' : '☆') + '</button>' +
    '</article>';
  }

  function listHTML() {
    var list = filteredSkills();
    var gradeOn = !!(ui.grade && ui.grade !== 'all');
    if (!list.length) {
      if (gradeOn && !(readGrades()[ui.grade] || []).length) {
        return '<div class="empty grade-empty" id="grade-empty"><b>아직 배정한 술기가 없어요</b><p>' + GRADE_LABELS[ui.grade] + '에 배울 술기를 직접 선택해 정리해 보세요.</p><button class="btn primary sm" data-act="open-grades" id="grade-empty-btn">진도 설정하기</button></div>';
      }
      return '<div class="empty"><img class="empty-art" src="assets/study.webp" alt="" width="640" height="360"><b>' + (ui.filter === 'fav' ? '아직 즐겨찾기한 술기가 없어요' : '조건에 맞는 술기가 없어요') + '</b><p>' + (ui.filter === 'fav' ? '카드 오른쪽 ☆를 눌러 모아 두세요.' : '검색어나 필터를 바꿔 보세요.') + '</p></div>';
    }
    var off = list.filter(function (s) { return !s.extra; });
    var ext = list.filter(function (s) { return s.extra; });
    var html = '';
    if (off.length) {
      html += '<div class="list-head"><b>공식 핵심기본간호술</b><span>한국간호교육평가원 20종' + (gradeOn ? ' · ' + GRADE_LABELS[ui.grade] + ' 배정 ' + off.length + '개' : '') + '</span></div>' +
        '<div class="list">' + off.map(skillCardHTML).join('') + '</div>';
    }
    if (ext.length) {
      html += '<div class="list-head extra"><b>확장 임상 술기</b><span>3·4학년 전공·시뮬레이션 실습 10종' + (gradeOn ? ' · ' + GRADE_LABELS[ui.grade] + ' 배정 ' + ext.length + '개' : '') + '</span></div>' +
        '<div class="list">' + ext.map(skillCardHTML).join('') + '</div>';
    }
    return html;
  }

  /* ───────── v1.0.0 튜토리얼 · 학년별 진도 선택 ───────── */
  function gradePickerHTML(mode) {
    var gr = readGrades();
    var g = GRADE_KEYS.indexOf(String(ui.gradeTab)) !== -1 ? String(ui.gradeTab) : '1';
    var sel = gr[g];
    var tabs = GRADE_KEYS.map(function (k) {
      return '<button class="grade-tab' + (k === g ? ' on' : '') + '" role="tab" aria-selected="' + (k === g) + '" data-act="grade-tab" data-g="' + k + '" id="grade-tab-' + k + '">' + GRADE_LABELS[k] + '<span class="gt-n">' + gr[k].length + '</span></button>';
    }).join('');
    function row(sk) {
      var on = sel.indexOf(sk.id) !== -1;
      return '<button class="grade-item' + (on ? ' picked' : '') + (sk.extra ? ' extra' : '') + '" type="button" role="checkbox" aria-checked="' + on + '" data-act="grade-toggle" data-g="' + g + '" data-id="' + sk.id + '">' +
        '<span class="gi-check" aria-hidden="true">' + (on ? '✓' : '') + '</span>' +
        '<span class="gi-body"><span class="gi-name">' + esc(sk.name) + '</span><span class="gi-meta">' + (sk.extra ? '확장 임상' : '공식 ' + pad2(sk.id)) + ' · ' + esc(sk.category || '') + ' · ' + esc(sk.difficulty) + ' · ' + sk.steps.length + '단계</span></span>' +
      '</button>';
    }
    var off = ALL.filter(function (s) { return !s.extra; });
    var ext = ALL.filter(function (s) { return s.extra; });
    return '<section class="grade-pick" id="grade-picker" data-mode="' + (mode || '') + '">' +
      '<div class="grade-intro"><span class="grade-kick">학년별 내 진도 선택</span>' +
        '<h2>내가 배운 술기와 앞으로 배울 술기를<br>학년별로 직접 정리해요</h2>' +
        '<p class="small muted">1·2·3·4학년 탭을 눌러가며 체크하세요. 공식 핵심기본간호술 20종과 확장 임상 술기 10종 모두 배정할 수 있고, 홈 퀵바에서 그 학년의 술기만 골라 연습할 수 있어요.</p></div>' +
      '<div class="grade-tabs" role="tablist" aria-label="학년 선택">' + tabs + '</div>' +
      '<div class="grade-panel" role="tabpanel" aria-label="' + GRADE_LABELS[g] + ' 술기 선택">' +
        '<div class="grade-group-head"><b>공식 핵심기본간호술</b><span>한국간호교육평가원 20종</span></div>' +
        '<div class="grade-list">' + off.map(row).join('') + '</div>' +
        '<div class="grade-group-head extra"><b>확장 임상 술기</b><span>3·4학년 전공·시뮬레이션 실습 10종</span></div>' +
        '<div class="grade-list">' + ext.map(row).join('') + '</div>' +
      '</div>' +
      '<p class="grade-note small muted" id="grade-note">' + GRADE_LABELS[g] + '에 ' + sel.length + '개 술기를 배정했어요. 같은 술기를 여러 학년에 겹쳐 배정해도 돼요.</p>' +
    '</section>';
  }

  function tutorialHTML() {
    var step = Math.max(0, Math.min(TUT_SLIDES.length, ui.tutStep || 0));
    var isFinal = step >= TUT_SLIDES.length;
    var total = TUT_SLIDES.length + 1;
    var dots = '';
    for (var i = 0; i < total; i++) dots += '<i class="' + (i === step ? 'on' : i < step ? 'done' : '') + '"></i>';
    var body;
    if (isFinal) {
      body = '<div class="tut-slide final">' +
        '<div class="tut-grade-select" id="tut-grade-card"><h3>🎓 본인 학년을 선택해 주세요</h3><p class="small muted">선택한 학년은 홈 상단 학년 퀵바의 기본 포커스로 바로 이어져요.</p>' + myGradeChipsHTML('tutgrade') + '</div>' +
        gradePickerHTML('tutorial') + '</div>';
    } else {
      var s = TUT_SLIDES[step];
      body = '<section class="tut-slide" data-slide="' + step + '">' +
        '<span class="tut-kick">' + esc(s.kick) + '</span>' +
        '<h1 class="tut-title">' + esc(s.title) + '</h1>' +
        '<figure class="tut-shot"><img src="' + s.img + '" alt="' + esc(s.alt) + '" width="780" height="1688" loading="' + (step === 0 ? 'eager' : 'lazy') + '"></figure>' +
        '<p class="tut-desc">' + esc(s.desc) + '</p>' +
        '<ul class="tut-pts">' + s.pts.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' +
      '</section>';
    }
    var foot = isFinal
      ? '<div class="tut-foot"><button class="btn" data-act="tut-prev" id="tut-prev">← 이전</button><button class="btn primary" data-act="tut-finish" id="tut-start">시작하기</button></div>'
      : '<div class="tut-foot"><button class="btn" data-act="tut-prev" id="tut-prev"' + (step === 0 ? ' disabled' : '') + '>← 이전</button><button class="btn primary" data-act="tut-next" id="tut-next">' + (step === TUT_SLIDES.length - 1 ? '학년별 진도 선택으로 →' : '다음 →') + '</button></div>';
    return '<div class="focus-shell tut-shell"><div class="page tut-page">' +
      '<header class="tut-top"><button class="icon-btn back" data-act="tut-skip" aria-label="튜토리얼 건너뛰고 홈으로">←</button>' +
        '<div class="tut-progress"><span>사용법 튜토리얼 ' + (step + 1) + ' / ' + total + '</span><div class="tut-dots" aria-label="진행 ' + (step + 1) + ' / ' + total + '">' + dots + '</div></div>' +
        '<button class="tut-skip-btn" data-act="tut-skip" id="tut-skip">건너뛰기</button></header>' +
      body + foot + '</div></div>';
  }

  function gradesViewHTML() {
    return '<div class="focus-shell tut-shell"><div class="page tut-page grades-page">' +
      '<header class="tut-top"><a class="icon-btn back" href="#/" aria-label="홈으로">←</a>' +
        '<div class="tut-progress"><span>학년별 내 진도 설정</span></div><span class="tut-top-space"></span></header>' +
      gradePickerHTML('grades') +
      '<div class="tut-foot"><a class="btn" href="#/" id="grades-cancel">취소</a><button class="btn primary" data-act="grades-save" id="grades-save">저장하고 홈으로</button></div>' +
    '</div></div>';
  }

  /* ═══════════════════════════════════════════════════════════════════════════════
     v2.0.0 — Rnloom Clinical Dashboard (학생·간호사 홈 · 인라인 퀵 도구 위젯)
     ─ 딥 네이비 펄스 로고 타이틀 바 · 파스텔 D-Day 스트립 · 오늘의 현황 ·
       원형 파스텔 퀵 런처 4구 · 인라인 탭 전환형 퀵 도구(수액 속도 · ABGA · 단어 검색 · Y-site · SBAR)
     ═══════════════════════════════════════════════════════════════════════════════ */
  var V2_EXAM = { date: '2027-01-22', label: '제67회 간호사 국시' };
  var V2_ICONS = {
    pulse: '<path d="M3 12h4l2.5-6 4 12 2.5-6H21"/>',
    hours: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    exam: '<path d="M3 9.5 12 5l9 4.5-9 4.5-9-4.5Z"/><path d="M7 11.6V16c1.6 1.4 3.3 2 5 2s3.4-.6 5-2v-4.4"/>',
    flame: '<path d="M12 3.5c.6 3-1.6 4.6-2.6 6.4A5.6 5.6 0 0 0 12 20.5a5.9 5.9 0 0 0 5.9-5.9c0-2.3-1.2-4-2.6-5.3.1 1.4-.6 2.5-1.7 3.1.3-2.6-.4-6-1.6-8.9Z"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>',
    play: '<rect x="3" y="4.5" width="18" height="12.5" rx="2.6"/><path d="M10 8.3l4.2 2.4-4.2 2.4Z"/><path d="M8.5 20h7"/>',
    pen: '<path d="M4 20h4l10.5-10.5a2.12 2.12 0 0 0-3-3L5 17v3Z"/><path d="M13.5 7.5l3 3"/>',
    notes: '<rect x="5" y="3.5" width="14" height="17" rx="2.6"/><path d="M9 8.2h6M9 12h6M9 15.8h3.5"/>',
    flask: '<path d="M9 3.5h6"/><path d="M10 3.5v6l-5 8.6a1.6 1.6 0 0 0 1.4 2.4h11.2a1.6 1.6 0 0 0 1.4-2.4L14 9.5v-6"/><path d="M7.5 15.2h9"/>',
    drop: '<path d="M12 3.5s6 6.3 6 10.5a6 6 0 0 1-12 0c0-4.2 6-10.5 6-10.5Z"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.6"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    pill: '<rect x="2.5" y="8.5" width="19" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="M9.5 9.5l5 5"/>',
    moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.8 4.8l1.6 1.6M17.6 17.6l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.8 19.2l1.6-1.6M17.6 6.4l1.6-1.6"/>',
    wallet: '<rect x="3.5" y="6" width="17" height="13" rx="2.8"/><path d="M3.5 10h17"/><circle cx="16.5" cy="14.5" r="1"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    sbar: '<path d="M4 5.5h16v10.5H11l-4.5 3.5V16H4Z"/>'
  };
  function v2Icon(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (V2_ICONS[name] || '') + '</svg>';
  }
  function v2DaysUntil(ds) {
    var now = new Date();
    var t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    return Math.round((ymdToMs(ds, 0) - t0) / 86400000);
  }
  function v2DdayLabel(d) { return d > 0 ? ('D-' + d) : (d === 0 ? 'D-DAY' : ('D+' + (-d))); }
  function v2KoDate(d) {
    var wd = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + wd[d.getDay()];
  }
  function v2ShortDate(ds) {
    var p = String(ds).split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return (+p[1]) + '.' + (+p[2]) + ' (' + ['일', '월', '화', '수', '목', '금', '토'][d.getDay()] + ')';
  }
  function v2DdHTML(o) {
    return '<a class="v2-dd t-' + o.tone + '" href="' + o.href + '" role="listitem"' + (o.id ? ' id="' + o.id + '"' : '') + (o.lock ? ' data-guest-lock="' + esc(o.lock) + '"' : '') + ' aria-label="' + esc(o.aria || (o.title + ' ' + o.day + ' ' + (o.sub || ''))) + '">' +
      '<span class="v2-dd-top"><span class="v2-dd-ic" aria-hidden="true">' + v2Icon(o.icon) + '</span><b class="v2-dd-day">' + esc(o.day) + '</b></span>' +
      '<b class="v2-dd-title">' + esc(o.title) + '</b>' +
      '<span class="v2-dd-sub">' + esc(o.sub || '') + '</span>' +
      (o.extra || '') +
    '</a>';
  }
  function v2QuickHTML(o) {
    return '<a class="v2-ql ' + o.tone + (o.cls ? ' ' + o.cls : '') + '" href="' + o.href + '"' + (o.id ? ' id="' + o.id + '"' : '') + (o.lock ? ' data-guest-lock="' + esc(o.lock) + '"' : '') + ' aria-label="' + esc(o.aria || o.name) + '">' +
      '<span class="v2-ql-ic" aria-hidden="true">' + v2Icon(o.icon) + '</span>' +
      '<span class="v2-ql-tx"><b>' + esc(o.name) + '</b><small>' + esc(o.sub || '') + '</small></span>' +
    '</a>';
  }

  /* ── 인라인 퀵 도구 위젯 상태 (탭 전환·입력값 유지) ── */
  var v2Tool = {
    tab: 'rate',
    rate: { vol: '500', dur: '8', drop: '20' },
    abga: { ph: '7.40', pco2: '40', hco3: '24' },
    term: { q: '' },
    iv: { a: 'ceftriaxone', b: 'lr' },
    sbar: { id: 'fever' }
  };
  function v2TabsFor(mode) {
    return mode === 'nurse'
      ? [['rate', '수액 속도'], ['abga', 'ABGA'], ['iv', 'Y-site'], ['sbar', 'SBAR']]
      : [['rate', '수액 속도'], ['abga', 'ABGA'], ['term', '단어 검색']];
  }
  function v2ToolTabFor(mode) {
    var tabs = v2TabsFor(mode), want = v2Tool.tab || 'rate';
    for (var i = 0; i < tabs.length; i++) if (tabs[i][0] === want) return want;
    return tabs[0][0];
  }
  function v2RateCalc() {
    var r = v2Tool.rate;
    var vol = parseFloat(r.vol), dur = parseFloat(r.dur), drop = parseFloat(r.drop) || 20;
    var ok = isFinite(vol) && isFinite(dur) && vol >= 0 && dur > 0;
    var mlhr = ok ? vol / dur : 0;
    var gtt = ok ? vol * drop / (dur * 60) : 0;
    return { ok: ok, mlhr: mlhr, gtt: gtt };
  }
  function v2AbgaCalc() {
    var a = v2Tool.abga;
    var ph = parseFloat(a.ph), pco2 = parseFloat(a.pco2), hco3 = parseFloat(a.hco3);
    if (!isFinite(ph) || !isFinite(pco2) || !isFinite(hco3)) return { ok: false, name: 'pH · PaCO2 · HCO3⁻ 를 모두 입력해 주세요', note: '' };
    if (ph < 6.5 || ph > 8.0 || pco2 < 5 || pco2 > 150 || hco3 < 3 || hco3 > 60) return { ok: false, name: '입력값이 범위를 벗어났어요', note: 'pH 6.5–8.0 · PaCO2 5–150 mmHg · HCO3⁻ 3–60 mEq/L 범위로 입력해 주세요.' };
    var N = window.NS_NURSE;
    if (N && N.abga) {
      try { var r = N.abga(ph, pco2, hco3); return { ok: true, name: r.name, note: r.compensation || '', key: r.key || '' }; } catch (e) {}
    }
    var acid = ph < 7.35, alk = ph > 7.45;
    var name = !acid && !alk ? '정상 산-염기 균형' : (acid ? (pco2 > 45 ? '호흡성 산증' : (hco3 < 22 ? '대사성 산증' : '산혈증')) : (pco2 < 35 ? '호흡성 알칼리증' : (hco3 > 26 ? '대사성 알칼리증' : '알칼리혈증')));
    return { ok: true, name: name, note: '', key: '' };
  }
  function v2TermMatches(q) {
    q = String(q || '').trim().toLowerCase();
    if (!q) return null;
    var out = [];
    for (var i = 0; i < TERMS.length && out.length < 4; i++) {
      var x = TERMS[i];
      if (!x) continue;
      var hay = (x.t + ' ' + x.m + ' ' + (x.pr || '') + ' ' + (x.et || '') + ' ' + (x.ex || '')).toLowerCase();
      if (hay.indexOf(q) !== -1) out.push(x);
    }
    return out;
  }
  function v2TermOutHTML(q) {
    var rows = v2TermMatches(q);
    if (!q || !String(q).trim()) return '<div class="v2-term-empty">용어 · 약어 · 뜻을 입력하면 10,017장 단어장에서 바로 찾아드려요. <b>예: brady, NPO, 혈압</b></div>';
    if (!rows.length) return '<div class="v2-term-empty">‘' + esc(String(q).trim()) + '’에 맞는 단어를 찾지 못했어요. 다른 검색어로 시도해 보세요.</div>';
    return rows.map(function (x) {
      return '<div class="v2-term-row"><b>' + esc(x.t) + '</b><span>' + esc(x.m) + '</span></div>';
    }).join('');
  }
  function v2IvCalc() {
    var N = window.NS_NURSE;
    if (!N || !N.ivEvaluate) return { status: 'conditional', title: '배합 데이터를 불러오는 중이에요', why: '' };
    var r = N.ivEvaluate(v2Tool.iv.a, v2Tool.iv.b);
    if (!r || !r.ok) return { status: 'conditional', title: (r && r.message) || '두 항목을 모두 선택해 주세요', why: '' };
    return { status: r.status, title: r.title, why: r.why || '', tip: r.tip || '' };
  }
  function v2IvOptions(which) {
    var N = window.NS_NURSE || {};
    var cur = which === 'a' ? v2Tool.iv.a : v2Tool.iv.b;
    var h = '';
    if (which === 'b') {
      h += '<optgroup label="수액">' + (N.IV_FLUIDS || []).map(function (f) {
        return '<option value="' + esc(f.id) + '"' + (cur === f.id ? ' selected' : '') + '>' + esc(f.short || f.name || f.id) + '</option>';
      }).join('') + '</optgroup>';
    }
    h += '<optgroup label="주사약">' + (N.IV_DRUGS || []).map(function (d) {
      return '<option value="' + esc(d.id) + '"' + (cur === d.id ? ' selected' : '') + '>' + esc(d.name || d.id) + '</option>';
    }).join('') + '</optgroup>';
    return h;
  }
  function v2SbarOutHTML() {
    var N = window.NS_NURSE || {};
    var list = N.SBAR_TPLS || (window.NS_SBAR_TPLS || []);
    var tpl = null;
    for (var i = 0; i < list.length; i++) if (list[i].id === v2Tool.sbar.id) tpl = list[i];
    if (!tpl) tpl = list[0];
    if (!tpl) return '<div class="v2-term-empty">상황별 노티 템플릿을 불러오는 중이에요.</div>';
    return [['S', tpl.s], ['B', tpl.b], ['A', tpl.a], ['R', tpl.r]].map(function (row) {
      return '<div class="v2-sbar-row"><b>' + row[0] + '</b><span>' + esc(row[1]) + '</span></div>';
    }).join('');
  }
  function v2ToolPanelHTML(tab, mode) {
    var guest = isGuest();
    var ro = guest ? ' readonly' : '';
    if (tab === 'rate') {
      var rc = v2RateCalc(), r = v2Tool.rate;
      return '<div class="v2-tool-hd"><b>수액 속도 계산기</b><span class="v2-tool-formula multi">' +
          '<span class="v2-tf-row"><b>mL/hr</b> = 수액량 ÷ 시간(h)</span>' +
          '<span class="v2-tf-row"><b>gtt/min</b> = 수액량 × 점적계수 ÷ 시간(분)</span>' +
        '</span></div>' +
        '<div class="v2-tool-form">' +
          '<label class="v2-f"><span>수액량 (mL)</span><input id="v2-rate-vol" data-v2-input="rate.vol" type="number" inputmode="decimal" min="0" step="10" value="' + esc(r.vol) + '"' + ro + ' aria-label="수액량 mL"></label>' +
          '<label class="v2-f"><span>주입 시간 (hr)</span><input id="v2-rate-dur" data-v2-input="rate.dur" type="number" inputmode="decimal" min="0" step="0.5" value="' + esc(r.dur) + '"' + ro + ' aria-label="주입 시간 시간"></label>' +
          '<label class="v2-f"><span>점적계수</span><select id="v2-rate-drop" data-v2-input="rate.drop" aria-label="점적계수 gtt/mL">' +
            [['20', '20 · 성인'], ['15', '15 · 성인'], ['60', '60 · 소아']].map(function (o) { return '<option value="' + o[0] + '"' + (r.drop === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
          '</select></label>' +
        '</div>' +
        '<div class="v2-tool-res" role="status" aria-live="polite">' +
          '<div><span>시간당 속도</span><b id="v2-rate-mlhr">' + (rc.ok ? fmtNumDec(rc.mlhr, 1) + ' <small>mL/hr</small>' : '– <small>mL/hr</small>') + '</b></div>' +
          '<div><span>분당 방울</span><b id="v2-rate-gtt">' + (rc.ok ? fmtNumDec(rc.gtt, 1) + ' <small>gtt/min</small>' : '– <small>gtt/min</small>') + '</b></div>' +
        '</div>' +
        (guest ? '<div class="v2-tool-lock">🔒 로그인 후 값을 입력해 직접 계산할 수 있어요.</div>' : '') +
        '<div class="v2-tool-foot"><a class="v2-tool-more" href="#/nurse/calc" id="v2-rate-more">전체 투약 계산기 →</a></div>';
    }
    if (tab === 'abga') {
      var ac = v2AbgaCalc(), a = v2Tool.abga;
      return '<div class="v2-tool-hd"><b>ABGA 산-염기 판독</b><span class="v2-tool-formula">pH · PaCO2 · HCO3⁻ 를 입력하면 즉시 판독해요</span></div>' +
        '<div class="v2-tool-form">' +
          '<label class="v2-f"><span>pH</span><input id="v2-abga-ph" data-v2-input="abga.ph" type="number" inputmode="decimal" min="0" max="14" step="0.01" value="' + esc(a.ph) + '"' + ro + ' aria-label="pH"></label>' +
          '<label class="v2-f"><span>PaCO2 (mmHg)</span><input id="v2-abga-pco2" data-v2-input="abga.pco2" type="number" inputmode="decimal" min="0" step="1" value="' + esc(a.pco2) + '"' + ro + ' aria-label="PaCO2 mmHg"></label>' +
          '<label class="v2-f"><span>HCO3⁻ (mEq/L)</span><input id="v2-abga-hco3" data-v2-input="abga.hco3" type="number" inputmode="decimal" min="0" step="1" value="' + esc(a.hco3) + '"' + ro + ' aria-label="HCO3 mEq/L"></label>' +
        '</div>' +
        '<div class="v2-tool-res one" role="status" aria-live="polite"><div><span>판독 결과</span><b id="v2-abga-out">' + esc(ac.name) + '</b></div></div>' +
        '<p class="v2-tool-note" id="v2-abga-note">' + esc(ac.note || '') + '</p>' +
        (guest ? '<div class="v2-tool-lock">🔒 로그인 후 값을 입력해 직접 판독할 수 있어요.</div>' : '') +
        '<div class="v2-tool-foot"><a class="v2-tool-more" href="#/nurse/lab" id="v2-abga-more">전체 Lab · ABGA →</a></div>';
    }
    if (tab === 'term') {
      return '<div class="v2-tool-hd"><b>의학용어 퀵 검색</b><span class="v2-tool-formula">10,017장 단어장에서 용어 · 약어 · 뜻을 바로 찾아요</span></div>' +
        '<label class="v2-search">' + v2Icon('search') + '<input id="v2-term-q" data-v2-input="term.q" type="search" inputmode="search" autocomplete="off" placeholder="용어 · 약어 · 뜻 (예: brady, NPO, 혈압)" value="' + esc(v2Tool.term.q) + '"' + ro + ' aria-label="의학용어 퀵 검색"></label>' +
        '<div class="v2-term-out" id="v2-term-out" aria-live="polite">' + v2TermOutHTML(v2Tool.term.q) + '</div>' +
        (guest ? '<div class="v2-tool-lock">🔒 로그인 후 단어를 검색할 수 있어요.</div>' : '') +
        '<div class="v2-tool-foot"><a class="v2-tool-more" href="#/terms" id="v2-term-more">단어장 전체 보기 →</a></div>';
    }
    if (tab === 'iv') {
      var iv = v2IvCalc();
      return '<div class="v2-tool-hd"><b>Y-site 배합 호환 검사</b><span class="v2-tool-formula">두 약물 · 수액을 고르면 호환성과 이유를 바로 알려드려요</span></div>' +
        '<div class="v2-tool-form two">' +
          '<label class="v2-f"><span>약물 A</span><select id="v2-iv-a" data-v2-input="iv.a" aria-label="약물 A">' + v2IvOptions('a') + '</select></label>' +
          '<label class="v2-f"><span>약물 B · 수액</span><select id="v2-iv-b" data-v2-input="iv.b" aria-label="약물 B 또는 수액">' + v2IvOptions('b') + '</select></label>' +
        '</div>' +
        '<div class="v2-tool-res one" id="v2-iv-res" data-st="' + esc(iv.status) + '" role="status" aria-live="polite"><div><span>호환성</span><b id="v2-iv-out">' + esc(iv.title) + '</b></div></div>' +
        '<p class="v2-tool-note" id="v2-iv-note">' + esc(iv.why || '') + '</p>' +
        (guest ? '<div class="v2-tool-lock">🔒 로그인 후 조합을 바꿔가며 검사할 수 있어요.</div>' : '') +
        '<div class="v2-tool-foot"><a class="v2-tool-more" href="#/nurse/iv" id="v2-iv-more">Y-site 가이드 전체 보기 →</a></div>';
    }
    var N = window.NS_NURSE || {};
    var tpls = N.SBAR_TPLS || (window.NS_SBAR_TPLS || []);
    var sel = v2Tool.sbar.id;
    return '<div class="v2-tool-hd"><b>SBAR 노티 예시</b><span class="v2-tool-formula">상황을 고르면 S · B · A · R 초안을 바로 보여드려요</span></div>' +
      '<div class="v2-tool-form one"><label class="v2-f"><span>상황 선택</span><select id="v2-sbar-id" data-v2-input="sbar.id" aria-label="SBAR 상황 템플릿">' +
        tpls.map(function (tp) { return '<option value="' + esc(tp.id) + '"' + (tp.id === sel ? ' selected' : '') + '>' + esc((tp.ic ? tp.ic + ' ' : '') + tp.label) + '</option>'; }).join('') +
      '</select></label></div>' +
      '<div class="v2-sbar-out" id="v2-sbar-out" aria-live="polite">' + v2SbarOutHTML() + '</div>' +
      (guest ? '<div class="v2-tool-lock">🔒 로그인 후 상황별 SBAR 예시를 볼 수 있어요.</div>' : '') +
      '<div class="v2-tool-foot"><a class="v2-tool-more" href="#/nurse/sbar" id="v2-sbar-more">인수인계 도구 열기 →</a></div>';
  }
  function v2InlineToolsHTML(mode) {
    mode = mode === 'nurse' ? 'nurse' : 'student';
    var tabs = v2TabsFor(mode), tab = v2ToolTabFor(mode);
    var guest = isGuest();
    var lock = guest ? ' data-guest-lock="홈 퀵 도구"' : '';
    return '<section class="v2-sec v2-tools" aria-labelledby="v2-tools-h" id="v2-tools-' + mode + '">' +
      '<div class="v2-sec-head"><h3 id="v2-tools-h">퀵 도구</h3><span class="v2-sec-note">화면 이동 없이 바로 계산 · 조회</span></div>' +
      '<div class="v2-chiprow" role="tablist" aria-label="퀵 도구 선택"' + lock + '>' + tabs.map(function (t) {
        var on = t[0] === tab;
        return '<button type="button" class="v2-tchip' + (on ? ' on' : '') + '" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" data-act="v2-tool-tab" data-t="' + t[0] + '" id="v2-tab-' + t[0] + '">' + t[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="v2-toolcard' + (guest ? ' is-locked' : '') + '" id="v2-tool-card" data-tab="' + tab + '"' + lock + '>' + v2ToolPanelHTML(tab, mode) + '</div>' +
    '</section>';
  }
  function v2ToolRefresh(which) {
    var el;
    if (which === 'rate') {
      var rc = v2RateCalc();
      if ((el = document.getElementById('v2-rate-mlhr'))) el.innerHTML = rc.ok ? (fmtNumDec(rc.mlhr, 1) + ' <small>mL/hr</small>') : '– <small>mL/hr</small>';
      if ((el = document.getElementById('v2-rate-gtt'))) el.innerHTML = rc.ok ? (fmtNumDec(rc.gtt, 1) + ' <small>gtt/min</small>') : '– <small>gtt/min</small>';
      return;
    }
    if (which === 'abga') {
      var ac = v2AbgaCalc();
      if ((el = document.getElementById('v2-abga-out'))) el.textContent = ac.name;
      if ((el = document.getElementById('v2-abga-note'))) { el.textContent = ac.note || ''; el.className = 'v2-tool-note' + (ac.ok ? '' : ' warn'); }
      return;
    }
    if (which === 'term') {
      if ((el = document.getElementById('v2-term-out'))) el.innerHTML = v2TermOutHTML(v2Tool.term.q);
      return;
    }
    if (which === 'iv') {
      var iv = v2IvCalc();
      if ((el = document.getElementById('v2-iv-out'))) el.textContent = iv.title;
      if ((el = document.getElementById('v2-iv-note'))) el.textContent = iv.why || '';
      if ((el = document.getElementById('v2-iv-res'))) el.setAttribute('data-st', iv.status);
      return;
    }
    if (which === 'sbar') {
      if ((el = document.getElementById('v2-sbar-out'))) el.innerHTML = v2SbarOutHTML();
      return;
    }
  }
  function v2ToolInput(e) {
    var t = e.target;
    if (!t || !t.getAttribute) return false;
    var key = t.getAttribute('data-v2-input');
    if (!key) return false;
    if (isGuest()) return true;
    var parts = key.split('.');
    if (parts.length === 2 && v2Tool[parts[0]] && typeof v2Tool[parts[0]] === 'object') {
      v2Tool[parts[0]][parts[1]] = t.value;
      v2ToolRefresh(parts[0]);
    }
    return true;
  }

  function v2JobsBannerHTML() {
    return '<a class="v2-jobs-banner" href="#/jobs" id="v2-jobs-link"><span class="vjb-ic" aria-hidden="true">🏥</span><span class="vjb-tx"><b>병원 채용공고</b><small>지역별 공공병원 간호직 공고 · 관심 지역 알람</small></span><span class="jobs-badge" data-jobs-badge hidden></span><span class="vjb-go" aria-hidden="true">›</span></a>';
  }

  /* ── 학생 모드 대시보드 ── */
  function v2StudentDashHTML(hs) {
    var now = new Date();
    var prof = currentProfile();
    var uname = (prof.display_name || '').trim();
    var guest = isGuest();
    var pace = paceCompute();
    var srs = readSRS(); var nowMs = Date.now(); var dueN = 0, learnedN = 0;
    Object.keys(srs).forEach(function (k) { var r = srs[k]; if (!r || typeof r !== 'object') return; if ((r.reps || 0) > 0) learnedN++; if (typeof r.due === 'number' && r.due <= nowMs) dueN++; });
    var wrongN = termWrongIds().length;
    var osc = store.get('osce', null); if (!osc || typeof osc !== 'object' || Array.isArray(osc)) osc = {};
    var oscRuns = +osc.runs || 0, oscPass = +osc.passCount || 0, oscBest = +osc.best || 0;
    var streak = streakDays(), dayCount = studyDayCount();
    var days = readDays();
    var doneSkills = 0;
    ALL.forEach(function (sk) { var st = skillStat(sk); if (sk.steps.length && st.done >= sk.steps.length) doneSkills++; });
    var examDays = v2DaysUntil(V2_EXAM.date);
    var wk = '';
    for (var wi = 6; wi >= 0; wi--) {
      var wd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - wi);
      var won = !!(days[dateKey(wd)] > 0);
      wk += '<i class="' + (won ? 'on' : '') + (wi === 0 ? ' today' : '') + '"></i>';
    }
    var dday = '<section class="v2-sec" aria-label="D-Day 목표">' +
      '<div class="v2-sec-head"><h3>D-Day</h3><a class="v2-sec-more" href="#/record">학습 기록 <span aria-hidden="true">›</span></a></div>' +
      '<div class="v2-dday-strip" id="v2-dday-strip" role="list">' +
        v2DdHTML({ tone: 'sky', icon: 'hours', href: '#/hours', id: 'v2-dd-hours', day: pace.configured ? pace.ddayText : '–', title: '임상실습 1,080h', sub: pace.configured ? ('누적 ' + fmtNumDec(pace.earned, 1) + 'h · ' + pace.pct.toFixed(1) + '%') : '입학 · 졸업년월 설정하기' }) +
        v2DdHTML({ tone: 'blush', icon: 'exam', href: '#/rn', id: 'v2-dd-exam', day: v2DdayLabel(examDays), title: '간호사 국시', sub: '제67회 · 2027.01.22' }) +
        v2DdHTML({ tone: 'butter', icon: 'flame', href: '#/record', id: 'v2-dd-streak', day: streak + '일', title: '학습 연속일', sub: '누적 학습 ' + dayCount + '일' + (days[dateKey(now)] ? ' · 오늘 완료' : ' · 오늘도 이어가요'), extra: '<span class="v2-dd-week" aria-hidden="true">' + wk + '</span>' }) +
        v2DdHTML({ tone: 'mint', icon: 'target', href: '#/osce', id: 'v2-dd-osce', lock: guest ? 'OSCE 실전 모의시험' : '', day: oscRuns ? (oscBest + '점') : '–', title: 'OSCE 최고점', sub: oscRuns ? ('응시 ' + oscRuns + '회 · 합격 ' + oscPass + '회') : '첫 모의시험 도전' }) +
      '</div>' +
    '</section>';
    var today = '<section class="v2-today" aria-labelledby="v2-today-h" id="v2-today">' +
      '<div class="v2-today-head"><h3 id="v2-today-h">오늘의 학습</h3><span class="v2-today-date">' + v2ShortDate(dateKey(now)) + '</span></div>' +
      '<div class="v2-today-grid">' +
        '<a class="v2-tsub" href="#/terms" id="v2-today-terms"><span class="v2-tsub-lab">오늘 복습 단어</span><b>' + dueN + '<small>장</small></b><span class="v2-tsub-sub">외운 단어 ' + learnedN + '장 · 오답 ' + wrongN + '</span></a>' +
        '<a class="v2-tsub" href="#/record" id="v2-today-progress"><span class="v2-tsub-lab">술기 진도</span><b>' + hs.pct + '<small>%</small></b><span class="v2-tsub-sub">' + hs.done + '/' + hs.total + '단계 · 완료 ' + doneSkills + '/' + ALL.length + '술기</span><div class="bar"><i style="width:' + hs.pct + '%"></i></div></a>' +
        '<a class="v2-tsub wide" href="' + (hs.weak > 0 ? '#/weak' : '#/osce') + '" id="v2-today-weak"' + (guest && !(hs.weak > 0) ? ' data-guest-lock="OSCE 실전 모의시험"' : '') + '><span class="v2-tsub-lab">취약 카드 · OSCE</span><b>취약 ' + hs.weak + '장</b><span class="v2-tsub-sub">' + (oscRuns ? ('OSCE 최고 ' + oscBest + '점 · 합격 ' + oscPass + '회') : 'OSCE 아직 응시 전 · 첫 모의시험 도전') + '</span><span class="v2-tsub-go" aria-hidden="true">›</span></a>' +
      '</div>' +
    '</section>';
    var quick = '<section class="v2-sec" aria-labelledby="v2-q4-h">' +
      '<div class="v2-sec-head"><h3 id="v2-q4-h">바로가기</h3><span class="v2-sec-note">실습 · 임상 도구</span></div>' +
      '<div class="v2-quick4" id="v2-quick4">' +
        v2QuickHTML({ tone: 't-blush', icon: 'play', href: '#/osce', id: 'v2-ql-osce', cls: 'hero-cta', lock: guest ? 'OSCE 실전 모의시험' : '', name: 'OSCE 모의시험', sub: '실전 26,400+', aria: 'OSCE 실전 모의시험' }) +
        v2QuickHTML({ tone: 't-butter', icon: 'pen', href: '#/charting', id: 'home-charting', cls: 'hero-link chart', name: '차팅 연습', sub: '작성 · 읽기', aria: '차팅 연습' }) +
        v2QuickHTML({ tone: 't-mint', icon: 'notes', href: '#/nanda', id: 'home-nanda', name: 'NANDA 도우미', sub: '31종 진단', aria: 'NANDA 간호진단 도우미' }) +
        v2QuickHTML({ tone: 't-lilac', icon: 'flask', href: '#/nurse/lab', id: 'home-lab', name: 'Lab · ABGA', sub: 'Panic · 산-염기', aria: '임상 검사수치 · ABGA' }) +
      '</div>' +
    '</section>';
    return '<div class="v2-greet"><div><span class="v2-greet-kick">CLINICAL DASHBOARD</span><h2>' + (guest ? '오늘의 학습 대시보드' : (uname ? esc(uname) + '님의 오늘' : '나의 오늘')) + '</h2></div><span class="v2-greet-date">' + v2KoDate(now) + '</span></div>' +
      dday + today + quick + v2JobsBannerHTML() + v2InlineToolsHTML('student');
  }

  /* ── 간호사 모드 대시보드 ── */
  function v2NurseDashHTML() {
    var N = window.NS_NURSE || {};
    var SH = N.SHIFTS || { D: { name: '데이', time: '07:00–15:00' }, E: { name: '이브닝', time: '15:00–23:00' }, N: { name: '나이트', time: '23:00–07:00' }, OFF: { name: '휴무', time: '' } };
    var shift = (N.readShift ? N.readShift() : null) || {};
    var sh = shift.shifts || {};
    var now = new Date();
    var ym = now.getFullYear() + '-' + pad2(now.getMonth() + 1);
    var sum = null; try { sum = N.shiftSummary ? N.shiftSummary(ym) : null; } catch (e) {}
    var counts = (sum && sum.counts) || { D: 0, E: 0, N: 0, OFF: 0, work: 0 };
    var totalHours = sum ? sum.totalHours : 0, totalPay = sum ? sum.total : 0;
    function codeOf(ds) { var c = sh[ds]; return (c === 'D' || c === 'E' || c === 'N' || c === 'OFF') ? c : ''; }
    function dayAt(n) { return dateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + n)); }
    var nextWork = null, nextOff = null;
    for (var i = 0; i < 120; i++) {
      var ds = dayAt(i), c = codeOf(ds);
      if (c && c !== 'OFF' && !nextWork) nextWork = { i: i, c: c, ds: ds };
      if (c === 'OFF' && !nextOff) nextOff = { i: i, ds: ds };
      if (nextWork && nextOff) break;
    }
    var offRun = 0;
    if (nextOff) { for (var j = nextOff.i; j < 120; j++) { if (codeOf(dayAt(j)) === 'OFF') offRun++; else break; } }
    var payTxt = totalPay >= 10000 ? ((Math.round(totalPay / 1000) / 10).toLocaleString('ko-KR') + '만원') : (Math.round(totalPay).toLocaleString('ko-KR') + '원');
    var dday = '<section class="v2-sec" aria-label="D-Day 근무">' +
      '<div class="v2-sec-head"><h3>D-Day</h3><a class="v2-sec-more" href="#/nurse/shift">근무표 <span aria-hidden="true">›</span></a></div>' +
      '<div class="v2-dday-strip" id="v2-dday-strip" role="list">' +
        v2DdHTML({ tone: 'sky', icon: 'cal', href: '#/nurse/shift', id: 'v2-dd-work', day: nextWork ? v2DdayLabel(nextWork.i) : '–', title: nextWork ? ('다음 근무 · ' + (SH[nextWork.c] ? SH[nextWork.c].name : nextWork.c)) : '다음 근무', sub: nextWork ? (v2ShortDate(nextWork.ds) + ' ' + ((SH[nextWork.c] && SH[nextWork.c].time) || '')) : '근무표를 입력해 주세요' }) +
        v2DdHTML({ tone: 'mint', icon: 'sun', href: '#/nurse/shift', id: 'v2-dd-off', day: nextOff ? v2DdayLabel(nextOff.i) : '–', title: '다음 휴무', sub: nextOff ? (v2ShortDate(nextOff.ds) + (offRun > 1 ? ' · ' + offRun + '일 연속 휴무' : '')) : '휴무 표시가 없어요' }) +
        v2DdHTML({ tone: 'lilac', icon: 'moon', href: '#/nurse/shift', id: 'v2-dd-night', day: counts.N + '회', title: '이번 달 야간근무', sub: '이번 달 근무 ' + counts.work + '일 · ' + totalHours + 'h' }) +
        v2DdHTML({ tone: 'butter', icon: 'wallet', href: '#/nurse/shift', id: 'v2-dd-pay', day: payTxt, title: '이번 달 예상 수당', sub: '야간 · 휴일 · 연장 포함' }) +
      '</div>' +
    '</section>';
    function shiftTile(label, code, key) {
      var info = code && SH[code] ? SH[code] : null;
      return '<a class="v2-tsub v2-shift-tile' + (code ? ' has-' + code : '') + '" href="#/nurse/shift" id="v2-shift-' + key + '">' +
        '<span class="v2-tsub-lab">' + label + '</span>' +
        (info
          ? '<span class="v2-shift-row"><b class="v2-shift-b">' + code + '</b><b class="v2-shift-name">' + esc(info.name) + '</b></span><span class="v2-tsub-sub">' + esc(info.time || '쉬는 날') + '</span>'
          : '<span class="v2-shift-row"><b class="v2-shift-b sh-b-none">–</b><b class="v2-shift-name">미입력</b></span><span class="v2-tsub-sub">근무표에서 선택</span>') +
      '</a>';
    }
    var today = '<section class="v2-today" aria-labelledby="v2-ntoday-h" id="v2-today">' +
      '<div class="v2-today-head"><h3 id="v2-ntoday-h">오늘의 근무</h3><span class="v2-today-date">' + v2ShortDate(dateKey(now)) + '</span></div>' +
      '<div class="v2-today-grid two">' + shiftTile('오늘', codeOf(dayAt(0)), 'today') + shiftTile('내일', codeOf(dayAt(1)), 'tomorrow') + '</div>' +
      '<a class="v2-today-foot" href="#/nurse/shift" id="v2-month-sum"><span>이번 달 근무 <b>' + counts.work + '일</b> · 총 <b>' + totalHours + 'h</b> · 야간 <b>' + counts.N + '회</b></span><span class="v2-go">근무표 <span aria-hidden="true">›</span></span></a>' +
    '</section>';
    var quick = '<section class="v2-sec" aria-labelledby="v2-q4-h">' +
      '<div class="v2-sec-head"><h3 id="v2-q4-h">임상 도구</h3><span class="v2-sec-note">병동에서 한 손으로</span></div>' +
      '<div class="v2-quick4" id="v2-quick4">' +
        v2QuickHTML({ tone: 't-sky', icon: 'flask', href: '#/nurse/lab', id: 'v2-ql-lab', name: 'ABGA · Lab', sub: 'Panic · 산-염기' }) +
        v2QuickHTML({ tone: 't-mint', icon: 'drop', href: '#/nurse/iv', id: 'v2-ql-iv', name: 'Y-site 배합', sub: '31종 호환 검사' }) +
        v2QuickHTML({ tone: 't-butter', icon: 'cal', href: '#/nurse/shift', id: 'v2-ql-shift', name: '3교대 근무표', sub: '패턴 · 달력 PNG' }) +
        v2QuickHTML({ tone: 't-lilac', icon: 'pill', href: '#/nurse/pill', id: 'v2-ql-pill', name: '알약 AI 판독', sub: '467종 + 사진' }) +
      '</div>' +
    '</section>';
    var tools = [
      { id: 'calc', ic: '💉', name: '투약 속도·용량 계산기', desc: '수액 gtt/min · mL/hr, 소아 mg/kg/day, 고위험 약물 mcg/kg/min ↔ mL/hr', chips: ['수액 속도', '소아 용량', '고위험 약물'] },
      { id: 'shift', ic: '📋', name: '3교대 근무표 & 수당 계산기', desc: 'D/E/N/OFF 달력 입력, 야간·휴일·연장 수당 자동 계산', chips: [counts.work ? '기록 ' + counts.work + '일' : '근무표 입력', '야간·휴일·연장 수당'] },
      { id: 'sbar', ic: '📝', name: '인수인계(SBAR) · 병동 루틴', desc: '환자별 S·B·A·R 저장·원클릭 복사, 출근→퇴근 루틴 체크리스트', chips: ['SBAR 템플릿 10종', '병동 루틴'] },
      { id: 'pill', ic: '💊', name: '알약 사진·낱알 식별', desc: 'AI 사진 자동 판독, 색상·모양·분할선·각인·계열 즉시 필터, 공식 낱알검색 연결', chips: [(N.PILLS ? N.PILLS.length : 467) + '개 낱알 DB', 'AI 사진 판독', '공식 사이트'] },
      { id: 'lab', ic: '🧪', name: '임상 검사수치 · Panic Value · ABGA', desc: 'CBC·전해질·신·간기능·심근효소·염증·ABGA 정상범위와 즉시 노티 기준, 검색·ABGA 산-염기 자동 판독·랜덤 퀴즈', chips: [(N.LAB_TESTS ? N.LAB_TESTS.length : 40) + '개 검사', 'Panic value', 'ABGA 판독·퀴즈'] },
      { id: 'iv', ic: '💧', name: '수액·주사약 Y-site 호환 · 희석액 가이드', desc: '추천 희석액·금기 수액, 두 약물/수액 Y-site 호환성 즉시 검사, 차광·필터·정맥염·단독 라인 주의 팁', chips: [(N.IV_DRUGS ? N.IV_DRUGS.length : 31) + '개 약물', 'Y-site 검사', '희석액 가이드'] },
      { id: 'charting', href: '#/charting', ic: '🗒️', name: '간호기록지(차팅) 실전 연습', desc: '실제 병동 차팅지 양식에 직접 작성·첨삭, 랜덤 차팅 읽기·해석 훈련', chips: ['작성 연습 15케이스', '약어 퀵 삽입', '읽기·해석 18세트'] }
    ].map(function (t) {
      return '<a class="nurse-tool-card" href="' + (t.href || ('#/nurse/' + t.id)) + '" id="nurse-tool-' + t.id + '" data-tool="' + t.id + '" role="listitem">' +
        '<span class="ntc-ic" aria-hidden="true">' + t.ic + '</span>' +
        '<span class="ntc-body"><b class="ntc-name">' + esc(t.name) + '</b><span class="ntc-desc">' + esc(t.desc) + '</span>' +
          '<span class="ntc-chips">' + t.chips.map(function (c) { return '<span class="ntc-chip">' + esc(c) + '</span>'; }).join('') + '</span></span>' +
        '<span class="ntc-go" aria-hidden="true">→</span>' +
      '</a>';
    }).join('');
    return '<div class="page nurse-page v2-home v2-nurse-home" id="nurse-page" data-tool="dash">' +
      '<header class="nurse-head v2-topbar">' +
        '<div class="v2-brand"><a class="v2-brand-link" href="#/nurse"><img class="v2-logo" src="assets/logo-192.png" alt="" width="30" height="30"><span class="v2-brand-tx"><b>Rnloom</b><small>Rnloom for Nurses</small></span></a></div>' +
        '<span class="v2-topbar-tools">' + topToolsHTML(true) + '</span>' +
      '</header>' +
      '<div class="v2-greet"><div><span class="v2-greet-kick">RNLOOM FOR NURSES</span><h1 id="nurse-title">간호사 실무 대시보드</h1></div>' +
        '<div class="v2-greet-side"><span class="v2-greet-date">' + v2KoDate(now) + '</span><a class="nurse-switch-btn v2-tool-pill" href="#/" id="nurse-to-student" data-act="mode-to-student">🎓 학생 탭으로 이동</a></div></div>' +
      dday + today + quick + v2JobsBannerHTML() + v2InlineToolsHTML('nurse') +
      '<section class="v2-sec" aria-labelledby="v2-ntools-h">' +
        '<div class="v2-sec-head"><h3 id="v2-ntools-h">전체 실무 도구</h3><span class="v2-sec-note">7종</span></div>' +
        '<div class="nurse-tools" role="list" aria-label="간호사 실무 도구">' + tools + '</div>' +
      '</section>' +
      '<p class="nurse-note small muted">입력한 근무표·수당 기준·SBAR 메모·루틴 체크는 이 기기에 저장되고 로그인한 계정의 학습 데이터(profiles.study_data)로 자동 동기화돼요. 계산 결과는 참고용이며 투약·수당은 병원 프로토콜과 취업규칙을 확인하세요.</p>' +
    '</div>';
  }

  window.NS_V2 = {
    icon: v2Icon,
    inlineToolsHTML: v2InlineToolsHTML,
    nurseDashHTML: v2NurseDashHTML,
    toolTab: function (mode) { return v2ToolTabFor(mode); }
  };

  function homeHTML() {
    var hs = homeStats();
    var filters = [['all', '전체'], ['fav', '★ 즐겨찾기'], ['하', '난이도 하'], ['중', '난이도 중'], ['상', '난이도 상']];
    var prof = currentProfile();
    var uname = (prof.display_name || '').trim() || '학습자';
    var guest = isGuest();
    var html = '' +
      topNavHTML('skills') +
      '<div class="page home v2-home" id="home-page">' +
        '<header class="top home-head v2-topbar">' +
          '<div class="home-brand v2-brand"><h1><span class="home-logo-mark"><img src="assets/logo-192.png" alt="" width="30" height="30">Rnloom</span></h1><p class="lead">Nursing Skills &amp; OSCE Studio · 간호술·OSCE·국가시험 통합 실습</p></div>' +
          '<span class="home-tools v2-topbar-tools">' +
            (guest
              ? ''
              : (AUTH ? '<a class="home-user" href="#/profile" id="home-user" aria-label="내 정보' + (uname ? ' · ' + esc(uname) : '') + '" title="' + esc(uname || '내 정보') + '">' + AUTH.avatarHTML('sm') + '</a>' : '')) +
            '<a class="home-user home-install" href="#/install" id="home-install" aria-label="홈 화면에 추가 (앱처럼 쓰기)" title="홈 화면에 추가"><span aria-hidden="true">📱</span></a>' +
            (guest
              ? '<a class="home-login" href="#/login" id="home-login" aria-label="로그인 · 회원가입" title="로그인"><span aria-hidden="true">🔑</span> 로그인</a>'
              : '') +
            '<button type="button" class="help-link home-settings-link" data-act="settings-open" id="home-settings" aria-haspopup="dialog" aria-expanded="' + (ui.settingsOpen ? 'true' : 'false') + '" aria-controls="settings-pop" aria-label="설정" title="설정"><span aria-hidden="true">⚙️</span> 설정</button>' +
          '</span>' +
        '</header>' +
        '<div class="home-mode-row v2-mode-row">' +
          '<div class="home-mode">' + modeSwitchHTML('skills') + '</div>' +
          '<a class="mode-jump-btn to-nurse v2-nurse-jump" href="#/nurse" id="home-to-nurse" data-act="mode-to-nurse" aria-label="간호사 실무 탭으로 이동">' + v2Icon('pulse') + '<span>간호사</span></a>' +
        '</div>' +
        v2StudentDashHTML(hs) +
        '<section class="v2-lib" id="v2-lib" aria-labelledby="v2-lib-h">' +
          '<div class="v2-sec-head"><h3 id="v2-lib-h">핵심기본간호술</h3><span class="v2-sec-note">공식 20종 · 확장 임상 10종</span></div>' +
          (function () {
            var qb = [['all', '전체'], ['1', '1학년'], ['2', '2학년'], ['3', '3학년'], ['4', '4학년']].map(function (g) {
              var on = (ui.grade || 'all') === g[0];
              var n = g[0] === 'all' ? ALL.length : gradeCount(g[0]);
              return '<button class="qb-btn' + (on ? ' on' : '') + '" role="tab" aria-selected="' + on + '" data-act="grade-filter" data-g="' + g[0] + '" id="qb-' + g[0] + '">' + g[1] + (g[0] === 'all' ? '' : '<span class="qb-n">' + n + '</span>') + '</button>';
            }).join('');
            return '<nav class="quickbar" role="tablist" aria-label="학년별 퀵바">' + qb + '</nav>' +
              '<div class="qb-edit-row"><span class="qb-hint" id="qb-hint">' + (ui.grade === 'all' ? '내 학년별 진도를 정리하면 퀵바로 모아 볼 수 있어요' : GRADE_LABELS[ui.grade] + '에 배정한 술기만 보고 있어요') + '</span><a class="qb-edit" href="#/grades" id="qb-edit">진도 설정</a></div>';
          })() +
          '<div class="search-row">' +
            '<label class="searchbox"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.6-3.6"></path></svg>' +
              '<input id="skill-search" type="search" inputmode="search" placeholder="술기 이름 검색 (예: 도뇨, 투약, 흡인)" value="' + esc(ui.q) + '" aria-label="술기 검색">' +
              (ui.q ? '<button class="icon-btn search-clear" data-act="clearq" aria-label="검색어 지우기">×</button>' : '') +
            '</label>' +
          '</div>' +
          '<div class="filter-row" role="tablist" aria-label="술기 필터">' + filters.map(function (f) {
            return '<button class="chip' + (ui.filter === f[0] ? ' picked' : '') + '" data-act="filter" data-f="' + f[0] + '" role="tab" aria-selected="' + (ui.filter === f[0] ? 'true' : 'false') + '">' + f[1] + '</button>';
          }).join('') + '</div>' +
          (hs.weak > 0 ? '<button class="weak-banner" data-act="open-weak"><span class="wb-ic" aria-hidden="true">📌</span><span class="wb-t">취약 카드 ' + hs.weak + '장 모아 보기</span><span class="wb-go" aria-hidden="true">→</span></button>' : '') +
          '<div id="list-region">' + listHTML() + '</div>' +
          '<details class="footnote"><summary>참고 · 20항목(제4.1판)과 18항목 개정 안내</summary><div class="body">' +
            '<p>이 사이트는 한국간호교육평가원 <b>핵심기본간호술 평가항목 프로토콜 제4.1판(2017)</b>의 20항목을 기준으로 합니다. 항목명·난이도·제한 시간·단계별 수행항목·핵심(필수) 항목은 해당 프로토콜을 따랐습니다.</p>' +
            '<p>2022학년도 입학생부터는 핵심간호술이 18항목으로 개편되었습니다(수술 전·후 간호, 입원관리하기, 보호 장구 착용 및 폐기물관리가 빠지고 통증관리, 욕창관리 및 낙상예방간호, 배액관 관리가 포함). 학교와 입학 연도에 따라 적용 항목이 다르니 재학 중인 학교의 기준을 함께 확인하세요.</p>' +
            '<p>실기 감점·합격 기준(80점, 핵심 항목 누락 시 실격 등)은 학교별 평가표에 따라 달라질 수 있어, 이 연습장의 셀프 채점은 일반적인 대학 기준을 참고한 것입니다.</p>' +
            '<p><b>확장 임상 술기 10종</b>은 공식 20항목과 구분되는 3·4학년 전공·시뮬레이션 실습 참고 자료이며, 홈 퀵바의 학년별 진도에서 공식 20종과 함께 배정할 수 있습니다.</p>' +
          '</div></details>' +
          (AD_SLOT && AD_SLOT.html ? AD_SLOT.html('homeBottom') : '') +
        '</section>' +
      '</div>';
    return html;
  }

  /* ───────── 술기 화면 ───────── */
  function skillHTML(r) {
    var sk = BY_ID[r.id];
    var st = skillStat(sk);
    /* v1.0.0: 중복된 '실습' 모드는 제거 — 연습(체크리스트·타이머·감독관 채점) + 암기(준비물·이론적 근거·환자 멘트).
       실전 체험은 랜덤 OSCE 실전 모의시험(#/osce)으로 집중합니다. */
    /* 레거시 딥링크(#/s/:id/sim)는 기존 그래픽 실습 화면을 그대로 열되, 화면의 모드 탭에서는 제거됨 */
    if (r.mode === 'sim' && ui.simTab !== 'scenario' && LAB[sk.id]) {
      /* v2.5.1 — 기존 세로 카드(labHTML/.lab-shell) 완전 폐기: PixiJS 2D 풀스크린 시뮬레이터 전용 호스트 */
      return '<div id="sim2d-host" class="sim2d-host"></div>';
    }
    var modes = [['tasks', '체크리스트'], ['timer', '타이머'], ['cards', '암기']];
    var body = '';
    if (r.mode === 'tasks') body = tasksHTML(sk, st);
    else if (r.mode === 'timer') body = timerHTML(sk, st);
    else if (r.mode === 'sim') body = simHTML(sk, st);
    else body = cardsHTML(sk, st);

    return '' +
      topNavHTML('skills') +
      '<div class="page skill-page">' +
        '<header class="skill-top">' +
          '<a class="icon-btn back" href="#/" aria-label="술기 목록으로">←</a>' +
          '<h2>' + esc(sk.name) + (sk.extra ? ' <span class="extra-pill">확장</span>' : '') + '</h2>' +
          '<button class="star-btn' + (st.fav ? ' on' : '') + '" data-act="fav" data-id="' + sk.id + '" aria-label="즐겨찾기" aria-pressed="' + (st.fav ? 'true' : 'false') + '">' + (st.fav ? '★' : '☆') + '</button>' +
        '</header>' +
        '<nav class="modes" aria-label="학습 모드">' + modes.map(function (m) {
          return '<a href="#/s/' + sk.id + '/' + m[0] + '" class="' + (r.mode === m[0] ? 'on' : '') + '"' + (r.mode === m[0] ? ' aria-current="page"' : '') + '>' + m[1] + '</a>';
        }).join('') + '</nav>' +
        (r.mode !== 'sim' ? '<div class="sq-cta-wrap"><button type="button" class="sq-cta" id="skill-quiz-cta" data-act="sq-start" data-type="diagnose" data-skill="' + sk.id + '"><span class="sq-cta-ic" aria-hidden="true">⚡</span><span class="sq-cta-tx"><b>먼저 퀴즈로 점검하기</b><small>' + esc(sk.name) + ' · 준비물 · 핵심 수치 · 절차를 30초에 진단</small></span><span class="sq-cta-go" aria-hidden="true">→</span></button></div>' : '') +
        (skillVideoInfo(sk.id) ? '<div class="skill-video-bar"><button type="button" class="skill-video-btn" id="skill-video-btn"' + videoBtnAttrs(skillVideoInfo(sk.id)) + ' aria-label="' + esc(sk.name) + ' 2분 핵심 영상 보기"><span class="svb-play" aria-hidden="true">▶</span><span class="svb-tx"><b>🎬 2분 핵심 영상 보기</b><small>' + esc(sk.name) + ' · OSCE 핵심 술기 흐름</small></span></button></div>' : '') +
        (r.mode !== 'sim' && window.NS_CLINICAL_TIPS ? window.NS_CLINICAL_TIPS.foldHTML(sk.id, isGuest()) : '') +
        '<div class="skill-body">' + body + '</div>' +
      '</div>';
  }

  /* ───────── ① 체크리스트 ───────── */
  /* 임상 심화 근거(NS_DEEP) — 병태생리·약리·미생물/무균·해부·정상치·금기·합병증·OSCE 판단 */
  function deepFoldHTML(sk) {
    var d = (window.NS_DEEP || {})[sk.id];
    if (!d) return '';
    function ul(arr) { return (arr && arr.length) ? '<ul class="deep-ul">' + arr.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : ''; }
    var h = '<details class="card fold deep-fold"><summary>🧬 임상 심화 근거 — 병태생리·약리·무균·해부·금기·합병증</summary><div class="fold-body">';
    if (d.tagline) h += '<p class="deep-tagline">' + esc(d.tagline) + '</p>';
    if (d.patho && d.patho.length) h += '<h3 class="section-title">병태생리</h3>' + ul(d.patho);
    if (d.pharm && d.pharm.length) h += '<h3 class="section-title">약리·약물 기전</h3>' + ul(d.pharm);
    if (d.micro && d.micro.length) h += '<h3 class="section-title">미생물학 · 무균술</h3>' + ul(d.micro);
    if (d.normal && d.normal.length) h += '<h3 class="section-title">정상 수치 · 기준</h3><div class="deep-normals">' + d.normal.map(function (n) { return '<div class="dn-row"><span class="dn-k">' + esc(n[0]) + '</span><span class="dn-v">' + esc(n[1]) + '</span></div>'; }).join('') + '</div>';
    if (d.contra && d.contra.length) h += '<h3 class="section-title">금기 · 주의사항</h3>' + ul(d.contra);
    if (d.comp && d.comp.length) h += '<h3 class="section-title">오류 시 합병증 · 예방·대응</h3><div class="deep-comp">' + d.comp.map(function (c) {
      var inner = Array.isArray(c) ? c : [c];
      return '<div class="dc-item"><b class="dc-name">' + esc(inner[0] || '') + '</b>' + (inner[1] ? '<p class="dc-mech">' + esc(inner[1]) + '</p>' : '') + (inner[2] ? '<p class="dc-resp">' + esc(inner[2]) + '</p>' : '') + '</div>';
    }).join('') + '</div>';
    if (d.judge && d.judge.length) h += '<h3 class="section-title">OSCE 돌발상황 · 임상 판단</h3>' + ul(d.judge);
    return h + '</div></details>' +
      '<details class="card fold deep-fold"><summary>📊 위험·합병증 한눈에 보기 (숫자표)</summary><div class="fold-body">' + deepRiskTable(sk) + '</div></details>';
  }
  function deepRiskTable(sk) {
    var rows = {
      1: [['구강 체온', '36.5~37.5℃'], ['맥박', '60~100회/분'], ['호흡', '12~20회/분'], ['혈압', '수축기 90~120 / 이완기 60~80'], ['측정 오류', '커프 폭=상완둘레 40%, 팔 심장 높이']],
      2: [['5R', '대상자·약·용량·경로·시간'], ['금기', '의식 저하 시 경구 금지(흡인)'], ['오류', '오투약→보고·독성 관찰, 사전 감별 필수']],
      3: [['근육주사 각도', '90° (피하 45°, 피내 10~15°, 정맥 15~30°)'], ['안전 부위', '복전둔부(ASIS·장골능 삼각형)·복면(위바깥쪽)'], ['합병증', '좌골신경 손상·혈종·농양'], ['Z-track', '유질 제제는 흡인 후 Z-track으로 누출 방지']],
      4: [['수혈 속도', '시작 후 15분 1~2mL/분(약 30gtt/분)'], ['수혈 시간', '4시간 이내, 0.9% 생리식염수만'], ['급성 용혈반응', '오한·발열·흉통·혈색소뇨 → 즉시 중단·보고']],
      5: [['피내 각도', '10~15° 베벨 위로'], ['팽진', '5~6mm (5~6mm 오렌지 껍질면)'], ['PPD 판독', '48~72시간 경결(mm)'], ['부위', '전완 내측면 중간']],
      6: [['정맥 천자', '15~30° 베벨 위로 → flashback → 각도 낮춰 전진'], ['지혈대', '손목 12~15cm 위, 1분 이내, 천자 직전 해제'], ['합병증', '침윤·정맥염·공기색전'], ['점적', '점적통 1/2~2/3 채움']],
      7: [['좌욕', '40.5~41.1℃, 15~20분'], ['관장 체위', '좌측 심스체위'], ['관장 깊이', '성인 7~10cm']],
      8: [['흡인', '10~15초 이내, 성인 −80~−120mmHg'], ['산소화', '흡인 전 100% O₂ 30~60초'], ['합병증', '저산소·점막 출혈·무기폐·부정맥']],
      9: [['기관삽관 커프', '20~30cmH2O'], ['산소', '비강캐뉼라 1~6L/min FiO2 24~44%'], ['흡인', '10~15초 이내'], ['기관절개', '내관·외관 고정 확인, 습기 공급']],
      10: [['여성 요도', '4~7cm'], ['남성 요도', '18~20cm (굴곡 펴기 60~90°)'], ['풍선', '멸균증류수 10mL'], ['1회 배액 한도', '1000mL (초과 시 분할)'], ['소변백', '방광보다 낮게, 바닥 안 닿게']],
      11: [['경구 투약 5R', '대상자·약·용량·경로·시간'], ['복용 확인', '입안 확인·물 제공·30분 관찰']],
      12: [['욕창', '2시간마다 체위 변경'], ['1기', '눌러도 안 없어지는 홍반'], ['3기', '전층·피하조직 노출, 근·뼈 없음'], ['4기', '근·힘줄·뼈 노출']],
      13: [['BLS 성인', '30:2 · 5~6cm · 100~120회/분'], ['AED', '2분 주기 리듬 확인, 충격 후 즉시 압박'], ['소아', '2인 15:2, 압박 깊이 가슴 두께 1/3'], ['EtCO₂', '≥10mmHg(충분), <10 질 점검'], ['DNR', '문서·의료진 확인 후 적용']],
      14: [['관장', '40.5~41.1℃ · 500~1000mL'], ['위관영양', '37~38℃ · 잔여량 150~250mL 초과 시 보고'], ['흡인', '10~15초 이내']],
      15: [['장갑', '멸균 장갑 — 바깥면 오염 금지'], ['멸균 영역', '가장자리 2.5cm(1인치) 안쪽 사용'], ['기저귀', '앞 → 뒤로 닦기']],
      16: [['성인 정상 V/S', 'BT 36.0~37.5℃ · PR 60~100 · RR 12~20 · BP 90~120/60~80'], ['체온 부위', '직장>구강>액와 (액와 0.3~0.6℃ 낮음)'], ['호흡 측정', '맥박 잰 척 1분간 가슴·배 움직임'], ['맥박', '30초×2, 부정맥 시 1분']],
      17: [['Sanitary pad', '시간당 1장 이상 젖으면 보고'], ['자궁저부', '단단한지 사정, 단단하면 촉진·배설 촉진'], ['산후출혈', '질분만 500mL·제왕 1000mL 이상']],
      18: [['음압', '성인 −80~−120mmHg · 소아 −80~−100 · 신생아 −60~−80'], ['흡인 시간', '10~15초 이내'], ['산소화', '100% O₂ 30~60초 후 시행'], ['합병증', '저산소·출혈·무기폐·미주신경 자극']],
      19: [['기관삽관', '커프 20~30cmH2O'], ['흡인', '무균·10~15초 이내']],
      20: [['곡선 수액', '전자동 1시간 주기·수액선·카테터·흡인 준비']]
    }[sk.id];
    if (!rows) return '<p class="small muted">핵심 수치는 위 임상 심화 근거와 각 단계 팁을 참고하세요.</p>';
    return '<div class="deep-normals">' + rows.map(function (r) { return '<div class="dn-row"><span class="dn-k">' + esc(r[0]) + '</span><span class="dn-v">' + esc(r[1]) + '</span></div>'; }).join('') + '</div>';
  }

  function tasksHTML(sk, st) {
    if (ui.taskTab === 'order') {
      return '<div class="panel stack">' +
        '<div class="subhead"><button class="backlink" data-act="tasktab" data-tab="list">← 체크리스트</button><span class="subhead-t">순서 맞추기</span></div>' +
        quizHTML(sk) + '</div>';
    }
    if (ui.taskTab === 'scripts') {
      return '<div class="panel stack">' +
        '<div class="subhead"><button class="backlink" data-act="tasktab" data-tab="list">← 체크리스트</button><span class="subhead-t">환자 멘트</span></div>' +
        scriptsHTML(sk) + '</div>';
    }

    var chk = readChecks(sk.id);
    var checked = {};
    chk.forEach(function (i) { checked[i] = true; });
    var memos = readMemos(sk.id);

    var stepsHtml = sk.steps.map(function (s, i) {
      /* v10.7 — '필수만' 필터: 필수 항목만 표시(단계 번호는 원래 번호 유지) */
      if (ui.coreOnly && !s.core) return '';
      var on = !!checked[i];
      var memo = memos[i] || '';
      var editing = ui.memoEdit === i;
      var memoVal = (editing && ui.memoDraft && ui.memoDraft.id === sk.id && ui.memoDraft.i === i) ? ui.memoDraft.v : memo;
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
            '<textarea id="memo-input" data-memo-input="' + i + '" rows="3" placeholder="예: 교수님은 개방형 질문 후 팔찌 대조를 소리 내어 하라고 강조하심">' + esc(memoVal) + '</textarea>' +
            '<div class="memo-actions">' +
              '<button class="btn primary sm" data-act="memo-save" data-i="' + i + '">저장</button>' +
              '<button class="btn sm" data-act="memo-cancel">취소</button>' +
              (memo ? '<button class="btn danger sm" data-act="memo-del" data-i="' + i + '">삭제</button>' : '') +
            '</div>' +
          '</div>' : '') +
      '</div>';
    }).join('');

    return '<div class="panel stack">' +
      '<section class="card chk-head">' +
        '<div class="chk-top"><h3>단계 체크리스트</h3><span class="chk-count"><b>' + st.done + '</b> / ' + st.total + '단계</span></div>' +
        '<div class="bar" role="progressbar" aria-valuenow="' + st.pct + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + st.pct + '%"></i></div>' +
        '<div class="chk-tools">' +
          '<button class="tool-btn" data-act="tasktab" data-tab="order"><span aria-hidden="true">🔀</span>순서 맞추기</button>' +
          '<button class="tool-btn" data-act="tasktab" data-tab="scripts"><span aria-hidden="true">💬</span>환자 멘트</button>' +
          '<button class="tool-btn' + (ui.coreOnly ? ' on' : '') + '" data-act="check-filter-core" id="check-filter-core" aria-pressed="' + (ui.coreOnly ? 'true' : 'false') + '"><span aria-hidden="true">★</span>필수만</button>' +
          (st.done < st.total ? '<button class="tool-btn" data-act="check-all" id="check-all"><span aria-hidden="true">☑</span>전체 체크</button>' : '') +
          (st.done ? '<button class="tool-btn ghost" data-act="check-reset" id="check-reset">전체 해제</button>' : '') +
        '</div>' +
        (ui.coreOnly ? '<p class="chk-filter-note" id="chk-filter-note"><span aria-hidden="true">★</span> 필수 항목만 보고 있어요 · 다시 누르면 전체 ' + sk.steps.length + '단계가 보여요</p>' : '') +
        memoSummaryHTML(sk) +
      '</section>' +

      '<section class="card steps-card">' +
        '<div class="steps">' + stepsHtml + '</div>' +
        '<p class="small muted steps-hint">단계를 누르면 수행 완료로 체크돼요. 오른쪽 <b>✏️</b>로 우리 학교 포인트를 메모할 수 있어요.</p>' +
      '</section>' +

      deepFoldHTML(sk) +
      '<details class="card fold"><summary>성취목표 · 선행지식</summary><div class="fold-body">' +
        '<ul class="goals">' + sk.goals.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul>' +
        '<h3 class="section-title" style="margin-top:12px">관련 선행지식</h3>' +
        '<ul class="goals" style="margin-top:6px">' + sk.prior.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul>' +
      '</div></details>' +

      '<details class="card fold"><summary>필요 장비 · 물품</summary><div class="fold-body">' +
        '<div class="chips">' + sk.supplies.map(function (x) { return '<span class="chip">' + esc(x) + '</span>'; }).join('') + '</div>' +
      '</div></details>' +

      '<details class="card fold"><summary>감점 포인트</summary><div class="fold-body">' +
        '<ul class="deduct">' + sk.deductions.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>' +
      '</div></details>' +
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
    try { if (window.speechSynthesis && window.speechSynthesis.cancel) window.speechSynthesis.cancel(); } catch (e) {}
  }
  /* v1.0.0 — iOS Safari 대응: 앱 전체에서 HTMLAudioElement 한 개만 만들어 계속 재사용합니다.
     최초 재생(사용자 탭)에서 이 엘리먼트로 play()를 실행해 오디오 세션을 unlock한 뒤에는
     자동 진행의 다음 멘트에서도 새 Audio를 만들지 않고 같은 엘리먼트의 src만 바꿔 이어서 재생합니다.
     (매 멘트 new Audio(...).play()를 ended 이후에 호출하면 iOS가 NotAllowedError로 막아
      단계만 넘어가고 소리가 나지 않던 버그의 원인) */
  function ttsAudio() {
    if (!tts.hasAudio) return null;
    if (!tts.audioEl) {
      try {
        var el = new window.Audio();
        el.preload = 'auto';
        if (el.setAttribute) el.setAttribute('playsinline', '');
        tts.audioEl = el;
        tts.audioCreates++;
      } catch (e) { tts.audioEl = null; tts.hasAudio = false; }
    }
    return tts.audioEl;
  }
  function ttsStopAudio() {
    var el = tts.audioEl; /* 엘리먼트는 버리지 않고 계속 재사용 */
    if (!el) return;
    try {
      el.onended = null; el.onerror = null; el.onloadedmetadata = null; el.onplaying = null;
      el.pause();
      if (el.currentTime) el.currentTime = 0;
    } catch (e) {}
  }
  function audioPathFor(text) {
    if (!text || !AUDIO_MAP) return '';
    var p = AUDIO_MAP[text];
    if (!p) p = AUDIO_MAP[String(text).replace(/\s+/g, ' ').trim()];
    return p || '';
  }
  function ttsMarkPlayed() {
    var st = store.get('tts.stats', null);
    if (!st || typeof st !== 'object' || Array.isArray(st)) st = { plays: 0 };
    st.plays = (+st.plays || 0) + 1; st.updatedAt = Date.now();
    store.set('tts.stats', st);
  }
  function ttsSpeakSpeech(cue, done, onFail) {
    var u = new window.SpeechSynthesisUtterance(cue.t);
    u.lang = 'ko-KR';
    u.rate = 0.95; u.pitch = 1; u.volume = 1;
    var v = ttsVoice();
    if (v) u.voice = v;
    u.onend = done;
    u.onerror = function (ev) { if (onFail) onFail(ev); else done(); };
    window.speechSynthesis.speak(u);
  }
  function ttsSpeak(sk, idx, onDone) {
    var cues = scriptCues(sk);
    if (idx < 0 || idx >= cues.length) return false;
    var cue = cues[idx];
    var myToken = ++tts.token;
    ttsClearTimers();
    ttsCancelSpeech();
    ttsStopAudio();
    tts.idx = idx;
    tts.skId = sk.id;
    tts.speaking = true;
    tts.mode = '';
    var finished = false, fellBack = false;
    function alive() { return !finished && myToken === tts.token; }
    function setSafety(ms) {
      if (tts.safety) { clearTimeout(tts.safety); tts.safety = null; }
      tts.safety = setTimeout(done, ms);
    }
    function done() {
      if (!alive()) return;
      finished = true;
      if (tts.safety) { clearTimeout(tts.safety); tts.safety = null; }
      tts.speaking = false;
      syncTTSUI();
      if (typeof onDone === 'function') onDone();
    }
    /* MP3도 Web Speech도 재생하지 못한 경우: 단계만 조용히 넘어가지 않고 자동 진행을 멈추고 상태를 알림 */
    function noSound() {
      if (!alive()) return;
      finished = true;
      ttsClearTimers();
      tts.speaking = false;
      tts.auto = false;
      tts.mode = '';
      tts.msg = '음성을 재생하지 못했어요. 화면을 한 번 누른 뒤 다시 재생해 주세요.';
      syncTTSUI();
    }
    function fallback() {
      if (!alive() || fellBack) return;
      fellBack = true;
      ttsStopAudio();
      var hasSynth = !!(window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function');
      if (!hasSynth) { noSound(); return; }
      tts.mode = 'speech';
      try { ttsSpeakSpeech(cue, done, function () { noSound(); }); } catch (e) { noSound(); return; }
      setSafety(ttsEstimateMs(cue.t));
      syncTTSUI();
    }
    /* v1.0.0: 환자 안내 멘트 AI 음성(MP3) 우선 재생 → 없을 때만 speechSynthesis 폴백.
       같은 단일 오디오 엘리먼트의 src만 바꿔 재생하므로 ended 이후 자동 진행도 iOS에서 계속 재생됩니다. */
    var mp3 = tts.hasAudio ? audioPathFor(cue.t) : '';
    var el = mp3 ? ttsAudio() : null;
    if (el) {
      tts.mode = 'audio';
      try {
        el.onended = done;
        el.onerror = function () { fallback(); };
        el.onloadedmetadata = function () {
          /* 실제 길이를 알면 안전 타이머를 그 길이 + 여유로 다시 맞춤(긴 멘트가 중간에 잘리지 않게) */
          if (!alive()) return;
          var d = Number(el.duration);
          if (isFinite(d) && d > 0) setSafety(Math.max(4000, d * 1000 + 5000));
        };
        el.src = mp3;
        var pr = el.play();
        if (pr && typeof pr.then === 'function') {
          pr.then(function () { if (alive()) ttsMarkPlayed(); }, function () { fallback(); });
        } else {
          ttsMarkPlayed();
        }
        /* 메타데이터를 아직 못 읽은 환경(가짜 Audio·느린 네트워크)에서도 멈추지 않도록 넉넉한 안전 시간 */
        setSafety(Math.max(ttsEstimateMs(cue.t), 20000));
        syncTTSUI();
        return true;
      } catch (e) {
        ttsStopAudio();
      }
    }
    if (!tts.supported) { syncTTSUI(); return false; }
    fallback();
    return true;
  }
  function stopTTS(silent) {
    tts.token++;
    ttsClearTimers();
    ttsCancelSpeech();
    ttsStopAudio();
    var was = tts.auto || tts.speaking;
    tts.auto = false;
    tts.speaking = false;
    tts.mode = '';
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

  /* 실습 모드 = 그래픽 시뮬레이터(기본) + 작은 보조 버튼 '상황 퀴즈'(객관식 시나리오) */
  function simHTML(sk, st) {
    var tab = (ui.simTab === 'scenario' && sk.scenario) ? 'scenario' : 'lab';
    if (tab === 'lab') return labHTML(sk);
    return '<div class="panel stack sim-panel">' +
      '<div class="subhead"><button class="backlink" data-act="simtab" data-tab="lab">← 실습으로 돌아가기</button><span class="subhead-t">상황 퀴즈</span></div>' +
      scenarioHTML(sk, st) + '</div>';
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
      '<div class="card" style="margin-top:12px">' +
        '<div class="hd"><h3>준비물 · 이론적 근거 · 환자 안내 멘트</h3></div>' +
        '<p class="small muted" style="margin-top:4px"><b>준비물</b> ' + sk.supplies.map(esc).join(' · ') + '</p>' +
        '<div class="lpn-actions" style="margin-top:10px"><button class="btn sm primary" data-act="open-scripts" data-id="' + sk.id + '" id="cards-scripts-btn">🗣️ 환자 안내 멘트 듣기</button><a class="btn sm" href="#/s/' + sk.id + '/tasks">체크리스트로 돌아가기</a></div>' +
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
    var html = topNavHTML('skills') +
      '<div class="page weak-page">' +
      '<header class="skill-top"><a class="icon-btn back" href="#/" aria-label="홈으로">←</a><h2>취약 카드 모아보기</h2><span class="top-space"></span></header>' +
      '<p class="small muted page-sub">' + (total ? '헷갈려요로 표시한 카드 ' + total + '장입니다. 카드를 탭하면 답이 펼쳐져요.' : '아직 표시한 취약 카드가 없어요.') + '</p></div>';
    if (!total) {
      return html + '<div class="empty"><img class="empty-art" src="assets/study.webp" alt="" width="640" height="360"><b>아직 취약 카드가 없어요</b><p>술기 화면의 <b>암기</b> 탭에서 카드 아래 <b>헷갈려요</b>를 누르면 여기에 모여요.</p></div>';
    }
    html += '<div class="page weak-page-list">' + groups.map(function (g) {
      return '<section class="weak-group"><h3>' + pad2(g.sk.id) + '. ' + esc(g.sk.name) + ' <a class="small" style="color:var(--key-ink);font-weight:700" href="#/s/' + g.sk.id + '/cards">카드 보기 →</a></h3>' +
        g.wk.map(function (ci) {
          var c = g.sk.cards[ci];
          if (!c) return '';
          return '<button class="weak-card" data-act="weak-toggle"><span class="ftag">' + esc(c.tag || '암기') + '</span><div class="q">' + esc(c.q) + '</div><div class="a">' + esc(c.a) + '</div></button>';
        }).join('') + '</section>';
    }).join('') + '</div>';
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

  /* ───────── ⑤ 의학용어 망각곡선 단어장 (ns.terms.*) — 과목별 탭·검색·진행률 ───────── */
  var TERM_MIN_MS = 10 * 60 * 1000;
  var TERM_STEPS = [1, 3, 7, 14, 30, 60, 120]; // 박스별 다음 복습 간격(일)
  var TERM_SUBJECTS = (window.NS_TERM_SUBJECTS && window.NS_TERM_SUBJECTS.length) ? window.NS_TERM_SUBJECTS : [
    { id: 'all', name: '전체', icon: '📚' }, { id: 'custom', name: '내 단어', icon: '✏️' }
  ];
  function termSubjectMeta(id) {
    for (var i = 0; i < TERM_SUBJECTS.length; i++) if (TERM_SUBJECTS[i].id === id) return TERM_SUBJECTS[i];
    return TERM_SUBJECTS[TERM_SUBJECTS.length - 1];
  }
  function termSubjectLabel(id) { var m = termSubjectMeta(id); return (m.icon ? m.icon + ' ' : '') + m.name; }
  function readCustomTerms() {
    var arr = store.get('terms.custom', []);
    if (!Array.isArray(arr)) return [];
    return arr.filter(function (x) { return x && typeof x.id === 'string' && typeof x.t === 'string' && x.t.trim() && typeof x.m === 'string' && x.m.trim(); });
  }
  function saveCustomTerms(arr) { if (arr && arr.length) store.set('terms.custom', arr); else store.del('terms.custom'); }
  function allTerms() {
    var base = TERMS.map(function (x) {
      return { id: x.id, t: x.t, m: x.m, c: x.c || '기본', s: x.s || 'fund', pr: x.pr || '', et: x.et || '', ex: x.ex || '', custom: false };
    });
    var custom = readCustomTerms().map(function (x) {
      return { id: x.id, t: x.t, m: x.m, c: x.c || '내 카드', s: 'custom', pr: x.pr || '', et: x.et || '', ex: x.ex || '', custom: true };
    });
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
  /* 과목 탭 scope: 'all' 전체 · 'custom' 내 단어 · 그 외 과목 키 */
  function termScope(subject) {
    var all = allTerms();
    if (!subject || subject === 'all') return all;
    if (subject === 'custom') return all.filter(function (c) { return c.custom; });
    return all.filter(function (c) { return !c.custom && c.s === subject; });
  }
  function termMatches(c, q) {
    var s = String(q || '').toLowerCase().replace(/^\s+|\s+$/g, '');
    if (!s) return true;
    var hay = [c.t, c.m, c.c, c.pr, c.et, c.ex, termSubjectMeta(c.s).name].join(' ').toLowerCase();
    var words = s.split(/\s+/);
    for (var i = 0; i < words.length; i++) if (hay.indexOf(words[i]) === -1) return false;
    return true;
  }
  /* mode: 'due' 오늘 복습(기한 도래·새 카드) / 'all' 전체 카드 훑어보기(최근 안 본 순) */
  function termQueue(subject, mode, q) {
    var now = Date.now(), srs = readSRS();
    var scope = termScope(subject).filter(function (c) { return termMatches(c, q); });
    if (mode !== 'all') {
      return scope.filter(function (c) { return isTermDue(c.id, now); }).sort(function (a, b) {
        var sa = srs[a.id], sb = srs[b.id];
        return (sa && typeof sa.due === 'number' ? sa.due : 0) - (sb && typeof sb.due === 'number' ? sb.due : 0);
      });
    }
    return scope.sort(function (a, b) {
      var sa = srs[a.id], sb = srs[b.id];
      var la = sa && typeof sa.last === 'number' ? sa.last : 0;
      var lb = sb && typeof sb.last === 'number' ? sb.last : 0;
      if (la !== lb) return la - lb;
      return String(a.id) < String(b.id) ? -1 : (String(a.id) > String(b.id) ? 1 : 0);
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
  function termSubjectCounts(all) {
    var counts = {};
    TERM_SUBJECTS.forEach(function (s) { counts[s.id] = 0; });
    all.forEach(function (c) { var k = c.custom ? 'custom' : (counts[c.s] != null ? c.s : 'fund'); counts[k] = (counts[k] || 0) + 1; });
    counts.all = all.length;
    return counts;
  }
  function termMetaHTML(c) {
    var rows = '';
    if (c.pr) rows += '<div class="tm-row"><dt>발음</dt><dd>' + esc(c.pr) + '</dd></div>';
    if (c.et) rows += '<div class="tm-row"><dt>어원</dt><dd>' + esc(c.et) + '</dd></div>';
    if (c.ex) rows += '<div class="tm-row"><dt>임상</dt><dd>' + esc(c.ex) + '</dd></div>';
    return rows ? '<dl class="term-meta">' + rows + '</dl>' : '';
  }
  function termListRowsHTML(list) {
    var srs = readSRS(); var now = Date.now();
    return list.map(function (x) {
      var sx = srs[x.id];
      var dueTxt = (sx && !isTermDue(x.id, now)) ? termDueText(sx.due) : '오늘 복습';
      var sub = (ui.termsSubject === 'all') ? '<span class="tag term-subj">' + esc(termSubjectLabel(x.s)) + '</span>' : '';
      return '<div class="term-row" data-term-id="' + esc(x.id) + '"><div class="tr-main"><b>' + esc(x.t) + '</b><span>' + esc(x.m) + '</span>' +
        (x.pr ? '<small class="tr-pr">발음 ' + esc(x.pr) + '</small>' : '') + '</div>' + sub +
        '<span class="tag ' + (sx && sx.box >= 3 ? 'ok' : sx ? 'key' : '') + '">' + dueTxt + '</span>' +
        (x.custom ? '<button class="icon-btn term-del" data-act="terms-del" data-id="' + esc(x.id) + '" aria-label="' + esc(x.t) + ' 카드 삭제">×</button>' : '') +
        '</div>';
    }).join('');
  }
  /* ───────── v1.2.0~1.2.1 단어장: 통합 단어 목록 · 퀴즈 · 오답 노트(더 보기 없이 전체 표시) ───────── */
  var TERM_SORTS = [
    ['default', '기본 순서'], ['az', '알파벳순 (A→Z)'], ['za', '알파벳 역순 (Z→A)'],
    ['ko', '한글 가나다순'], ['rand', '랜덤 섞기'], ['unlearned', '미암기 우선']
  ];
  function termSortLabel(v) { for (var i = 0; i < TERM_SORTS.length; i++) if (TERM_SORTS[i][0] === v) return TERM_SORTS[i][1]; return TERM_SORTS[0][1]; }
  function termWrongIds() { var a = store.get('terms.wrong', []); return Array.isArray(a) ? a.filter(function (x) { return typeof x === 'string'; }) : []; }
  function termWrongSet() { var o = {}; termWrongIds().forEach(function (id) { o[id] = 1; }); return o; }
  function markTermWrong(id) { var a = termWrongIds(); if (a.indexOf(id) === -1) { a.unshift(id); store.set('terms.wrong', a.slice(0, 500)); } }
  function unmarkTermWrong(id) { store.set('terms.wrong', termWrongIds().filter(function (x) { return x !== id; })); }
  function termIsKnown(id, srs) { var s = (srs || readSRS())[id]; return !!(s && ((typeof s.box === 'number' && s.box >= 1) || s.lastGrade === 'easy' || s.lastGrade === 'normal')); }
  function termMasteryPct(list, srs) {
    if (!list.length) return 0;
    var m = 0, rr = srs || readSRS();
    list.forEach(function (c) { if (rr[c.id] && rr[c.id].box >= 3) m++; });
    return Math.round(m / list.length * 100);
  }
  function termLearnPct(list, srs) {
    if (!list.length) return 0;
    var l = 0, rr = srs || readSRS();
    list.forEach(function (c) { if (rr[c.id] && rr[c.id].reps > 0) l++; });
    return Math.round(l / list.length * 100);
  }
  /* ───────── v1.2.3 — 용어 제목(t)을 ‘순수 영문 용어’와 ‘한글 용어’로 분리 ─────────
     지원 형식: '한글 (English)', 'English (한글)', 'English (Full, 한글)', '약어 (Full name)',
     '한글 (약어, Full name)', 'cardi(o)- (심장)', 'hyper- (고-)', 'English' 단독 등.
     · termEn(t)     → 제목에서 뽑은 순수 영문 의학용어·약어 (한글 미포함)
     · termKoTerm(t) → 제목에서 뽑은 한글 용어 (영문 전용 제목이면 '')
     · termKoMean(c) → 카드의 한글 뜻(정의)
     · termQuizEligible(c) → 퀴즈 문제·보기 풀로 쓸 수 있는 카드(순수 영문 용어 + 순수 한글 뜻) */
  var TERM_KO_RE = /[가-힣]/;
  var TERM_EN_RE = /[A-Za-z]/;
  function termHasKo(s) { return TERM_KO_RE.test(String(s == null ? '' : s)); }
  function termHasEn(s) { return TERM_EN_RE.test(String(s == null ? '' : s)); }
  function parseTermTitle(t) {
    var s = String(t == null ? '' : t).replace(/\s+/g, ' ').trim();
    if (!s) return { en: '', ko: '' };
    var groups = [], re = /\(([^()]*)\)/g, m;
    while ((m = re.exec(s))) groups.push({ start: m.index, end: re.lastIndex, inner: m[1].trim() });
    var outside = s.replace(/\([^()]*\)/g, ' ').replace(/\s+/g, ' ').trim();
    var outHasKo = termHasKo(outside);
    var koParts = [], en = '';
    if (outHasKo) {
      /* 바깥이 한글: 괄호 안의 영문만 영문 용어로 사용 (예: 활력징후 (Vital signs), ACE 억제제 (ACE inhibitor)) */
      var enGroups = [];
      groups.forEach(function (g) {
        if (termHasKo(g.inner)) koParts.push(g.inner);
        else if (termHasEn(g.inner)) enGroups.push(g.inner);
      });
      if (enGroups.length) en = enGroups.join(' ');
      else en = outside.replace(/[가-힣]+/g, ' ').replace(/\s+/g, ' ').trim();
      if (!koParts.length) koParts.push(outside);
    } else {
      /* 바깥이 영문: 영문 제목은 그대로 두고, 한글이 든 괄호는 제거(혼합 괄호 'MI, 심근경색'은 영문 'MI'만 남김) */
      var buf = [], pos = 0, extra = [];
      groups.forEach(function (g) {
        buf.push(s.slice(pos, g.start));
        if (!termHasKo(g.inner)) {
          buf.push('(' + g.inner + ')');
        } else {
          var keep = [];
          g.inner.split(',').forEach(function (seg) {
            seg = seg.trim(); if (!seg) return;
            if (termHasKo(seg)) koParts.push(seg);
            else if (termHasEn(seg) || /\d/.test(seg)) keep.push(seg);
          });
          if (keep.length) extra.push('(' + keep.join(', ') + ')');
        }
        pos = g.end;
      });
      buf.push(s.slice(pos));
      en = buf.join('').replace(/\s+/g, ' ').trim();
      if (extra.length) en = (en + ' ' + extra.join(' ')).replace(/\s+/g, ' ').trim();
    }
    en = en.replace(/^[\s,;·/]+|[\s,;·/]+$/g, '').trim();
    return { en: en, ko: koParts.join(', ').replace(/\s+/g, ' ').trim() };
  }
  function termEn(t) { return parseTermTitle(t).en; }
  function termKoTerm(t) { return parseTermTitle(t).ko; }
  function termKoMean(c) { return String((c && c.m) || '').replace(/\s+/g, ' ').trim(); }
  function termQuizEligible(c) {
    if (!c) return false;
    var en = termEn(c.t), mean = termKoMean(c);
    if (!en || !termHasEn(en) || termHasKo(en)) return false;
    if (!mean || !termHasKo(mean)) return false;
    /* ‘순수 한글 뜻’만 퀴즈 문제·보기로 사용 — 영문 약어·단위가 섞인 정의는 풀에서 안전하게 제외 */
    if (termHasEn(mean)) return false;
    return true;
  }
  function termSpeakText(c) {
    if (!c) return '';
    var t = String(c.t || '');
    var m = t.match(/\(([^)]*[A-Za-z][^)]*)\)/);
    if (m) return m[1].replace(/\//g, ' ').trim();
    var latin = (t.match(/[A-Za-z]/g) || []).length;
    if (latin >= 2) return t.replace(/\([^)]*[가-힣][^)]*\)/g, ' ').replace(/[^\x00-\x7F]/g, ' ').replace(/\s+/g, ' ').trim();
    return c.pr ? String(c.pr) : t;
  }
  var termSpeech = { voices: [], unlocked: false, timer: null, retryTimer: null, lastUtt: null, seq: 0 };
  var termsSearchTimer = null;
  function termSpeechLoadVoices() {
    try {
      if (window.speechSynthesis && window.speechSynthesis.getVoices) {
        var vs = window.speechSynthesis.getVoices() || [];
        if (vs.length) termSpeech.voices = vs;
      }
    } catch (e) {}
    return termSpeech.voices;
  }
  function termSpeechPickVoice(lang) {
    var vs = termSpeechLoadVoices();
    if (!vs.length) return null;
    var want = String(lang || '').toLowerCase().replace('_', '-');
    var pre = want.slice(0, 2), exact = null, near = null;
    for (var i = 0; i < vs.length; i++) {
      var l = String(vs[i].lang || '').toLowerCase().replace('_', '-');
      if (l === want) { exact = vs[i]; break; }
      if (!near && l.indexOf(pre) === 0) near = vs[i];
    }
    return exact || near || null;
  }
  try {
    if (window.speechSynthesis) {
      if (window.speechSynthesis.addEventListener) window.speechSynthesis.addEventListener('voiceschanged', termSpeechLoadVoices);
      else if ('onvoiceschanged' in window.speechSynthesis) window.speechSynthesis.onvoiceschanged = termSpeechLoadVoices;
      termSpeechLoadVoices();
    }
  } catch (e) {}
  /* 단어 발음 읽기 — iOS Safari·모바일 웹뷰(네이버앱 등) 대응:
     · 첫 speak()는 반드시 클릭(사용자 제스처) 핸들러 안에서 동기 호출해 오디오 세션을 잠금 해제
     · 이전 발음을 cancel() 한 직후 곧바로 speak() 하면 묻히는 환경이 있어 60ms 간격 후 재생
     · 음성 목록(getVoices)이 늦게 로딩되는 환경을 위해 voiceschanged 캐시 + 450ms 내 미시작 시 기본 음성으로 1회 재시도
     · 발화 객체를 참조 유지(iOS Safari에서 GC되면 재생이 끊기는 사례 방지) */
  function termSpeak(c) {
    if (!c) return false;
    var text = termSpeakText(c);
    var latin = (text.match(/[A-Za-z]/g) || []).length >= 2;
    var lang = latin ? 'en-US' : 'ko-KR';
    ui.termsLastSpoken = { id: c.id, text: text, lang: lang, at: Date.now() };
    var st = document.getElementById('terms-speak-status');
    if (st) st.textContent = '🔊 ' + text;
    var syn = window.speechSynthesis, SU = window.SpeechSynthesisUtterance;
    if (!syn || !SU) return true;
    var seq = ++termSpeech.seq;
    try {
      if (termSpeech.retryTimer) { clearTimeout(termSpeech.retryTimer); termSpeech.retryTimer = null; }
      if (termSpeech.timer) { clearTimeout(termSpeech.timer); termSpeech.timer = null; }
      var busy = !!(syn.speaking || syn.pending);
      if (busy) { try { syn.cancel(); } catch (e1) {} }
      try { if (syn.paused) syn.resume(); } catch (e1b) {}
      var started = false;
      var speakNow = function (useVoice) {
        if (seq !== termSpeech.seq) return;
        try {
          var u = new SU(text);
          u.lang = lang;
          u.rate = 0.92;
          u.pitch = 1;
          u.volume = 1;
          if (useVoice) {
            var v = termSpeechPickVoice(lang);
            if (v) { try { u.voice = v; } catch (e2) {} }
          }
          u.onstart = function () { started = true; };
          u.onerror = function () { started = false; };
          termSpeech.lastUtt = u;
          syn.speak(u);
        } catch (e3) {}
      };
      if (!termSpeech.unlocked) {
        termSpeech.unlocked = true;
        speakNow(true);
      } else if (busy) {
        termSpeech.timer = setTimeout(function () { termSpeech.timer = null; speakNow(true); }, 60);
      } else {
        speakNow(true);
      }
      termSpeech.retryTimer = setTimeout(function () {
        termSpeech.retryTimer = null;
        if (seq !== termSpeech.seq) return;
        try { if (!started && !syn.speaking && !syn.pending) speakNow(false); } catch (e4) {}
      }, 450);
    } catch (e) {}
    return true;
  }
  function termSeededShuffle(list, seedStr) {
    var seed = 2166136261;
    for (var i = 0; i < seedStr.length; i++) { seed ^= seedStr.charCodeAt(i); seed = Math.imul(seed, 16777619); }
    seed = seed >>> 0;
    function rnd() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }
    var a = list.slice();
    for (var j = a.length - 1; j > 0; j--) { var k = Math.floor(rnd() * (j + 1)); var t = a[j]; a[j] = a[k]; a[k] = t; }
    return a;
  }
  function sortTerms(list, sort) {
    var srs = readSRS(), arr = list.slice();
    if (sort === 'az') arr.sort(function (a, b) { return String(a.t).toLowerCase().localeCompare(String(b.t).toLowerCase()); });
    else if (sort === 'za') arr.sort(function (a, b) { return String(b.t).toLowerCase().localeCompare(String(a.t).toLowerCase()); });
    else if (sort === 'ko') arr.sort(function (a, b) { return String(a.m).localeCompare(String(b.m), 'ko'); });
    else if (sort === 'rand') arr = termSeededShuffle(arr, (ui.termsSubject || 'all') + ':' + (ui.termsShuffleTick || 0));
    else if (sort === 'unlearned') {
      arr.sort(function (a, b) {
        var sa = srs[a.id], sb = srs[b.id];
        var ka = (sa && sa.box >= 1) ? 1 : 0, kb = (sb && sb.box >= 1) ? 1 : 0;
        if (ka !== kb) return ka - kb;
        var la = sa && sa.last ? sa.last : 0, lb = sb && sb.last ? sb.last : 0;
        return la - lb;
      });
    }
    return arr;
  }
  function termListFiltered(subject, q) {
    var list = termScope(subject).filter(function (c) { return termMatches(c, q); });
    var f = ui.termsListFilter || 'all';
    var srs = readSRS(), ws = termWrongSet();
    if (f === 'known') list = list.filter(function (c) { return termIsKnown(c.id, srs); });
    else if (f === 'unknown') list = list.filter(function (c) { return !termIsKnown(c.id, srs); });
    else if (f === 'wrong') list = list.filter(function (c) { return !!ws[c.id]; });
    return list;
  }
  function termSpeakBtnHTML(c, extraCls, labelOverride) {
    var label = labelOverride || c.t;
    return '<button type="button" class="tr-speak' + (extraCls ? ' ' + extraCls : '') + '" data-act="terms-speak" data-id="' + esc(c.id) + '" aria-label="' + esc(label) + ' 발음 듣기" title="발음 듣기">🔊</button>';
  }
  /* v1.2.3 — 카드 본문(제목·뜻·어원·임상) HTML. 뜻 가리기 ON·미공개 상태에서는
     한글(제목 속 한글 단어·뜻·어원·임상)을 아예 렌더링하지 않고 순수 영문 용어 + ‘뜻 보기’ 버튼만 표시합니다. */
  function termRowMainInnerHTML(x, opts) {
    opts = opts || {};
    var hideOn = !!ui.termsHideMean;
    var revealed = !!(ui.termsRevealed && ui.termsRevealed[x.id]);
    var hidden = hideOn && !revealed;
    var showSub = !!opts.showSub;
    var en = termEn(x.t);
    var koTerm = termKoTerm(x.t);
    var title = hideOn ? (en || '•••') : x.t;
    var html = '<div class="tr-head"><b class="tr-term' + (hidden && !en ? ' tr-term-masked' : '') + '">' + esc(title) + '</b>' +
      termSpeakBtnHTML(x, '', hidden ? (en || '용어') : '') +
      (showSub ? '<span class="tag term-subj">' + esc(termSubjectLabel(x.s)) + '</span>' : '') + '</div>';
    if (hidden) {
      html += '<button type="button" class="tr-mean tr-mean-hidden" data-act="terms-row-reveal" data-id="' + esc(x.id) + '" aria-expanded="false">뜻 보기 · 탭해서 확인</button>';
    } else {
      if (hideOn && koTerm) html += '<span class="tr-ko">' + esc(koTerm) + '</span>';
      html += '<span class="tr-mean">' + esc(x.m) + '</span>';
      if (x.et) html += '<small class="tr-et">어원 · ' + esc(x.et) + '</small>';
      if (x.ex) html += '<small class="tr-ex">임상 · ' + esc(x.ex) + '</small>';
      if (hideOn) html += '<button type="button" class="tr-hide-again" data-act="terms-row-reveal" data-id="' + esc(x.id) + '" aria-expanded="true">뜻 다시 가리기</button>';
    }
    return html;
  }
  function termRowHTML(x, opts) {
    opts = opts || {};
    var srs = opts.srs || readSRS(), ws = opts.ws || termWrongSet();
    var known = termIsKnown(x.id, srs);
    var wrong = !!ws[x.id];
    var hideOn = !!ui.termsHideMean;
    var revealed = !!(ui.termsRevealed && ui.termsRevealed[x.id]);
    var hidden = hideOn && !revealed;
    var showSub = !!opts.showSub;
    var rowAttr = hideOn
      ? ' data-act="terms-row-reveal" data-id="' + esc(x.id) + '" role="button" tabindex="0" aria-label="' + (hidden ? '뜻 보기' : '뜻 다시 가리기') + '"'
      : '';
    var delLabel = hidden ? '카드 삭제' : (x.t + ' 카드 삭제');
    var row = '<div class="term-row' + (known ? ' known' : '') + (wrong ? ' wrong' : '') + (hidden ? ' hm-hidden' : '') + (hideOn && revealed ? ' hm-revealed' : '') + '" data-term-id="' + esc(x.id) + '" data-term-subject="' + esc(x.s) + '">' +
      '<div class="tr-main"' + rowAttr + '>' + termRowMainInnerHTML(x, { showSub: showSub }) + '</div>' +
      (wrong ? '<span class="tag warn tr-wrong-badge">오답</span>' : '') +
      (opts.wrongNote
        ? '<button type="button" class="btn sm tr-wrong-rm" data-act="terms-wrong-remove" data-id="' + esc(x.id) + '">오답 해제</button>'
        : '<button type="button" class="btn sm tr-mark' + (known ? ' on' : '') + '" data-act="terms-mark" data-id="' + esc(x.id) + '" data-v="' + (known ? 'unknown' : 'known') + '" aria-pressed="' + (known ? 'true' : 'false') + '">' + (known ? '✓ 외웠어요' : '외웠어요') + '</button>') +
      (x.custom ? '<button class="icon-btn term-del" data-act="terms-del" data-id="' + esc(x.id) + '" aria-label="' + esc(delLabel) + '">×</button>' : '') +
    '</div>';
    return row;
  }
  function termsSortModalHTML() {
    if (!ui.termsSortOpen) return '';
    var opts = TERM_SORTS.map(function (s) {
      var on = (ui.termsSort || 'default') === s[0];
      return '<button type="button" class="sort-opt' + (on ? ' on' : '') + '" data-act="terms-sort-set" data-v="' + s[0] + '" aria-pressed="' + (on ? 'true' : 'false') + '" id="terms-sort-opt-' + s[0] + '"><span>' + esc(s[1]) + '</span>' + (on ? '<b aria-hidden="true">✓</b>' : '') + '</button>';
    }).join('');
    return '<div class="gfx-modal-wrap terms-sort-wrap" data-act="terms-sort-backdrop"><div class="gfx-modal terms-sort-modal" id="terms-sort-modal" data-sig="terms-sort" role="dialog" aria-modal="true" aria-label="정렬 기준 선택">' +
      '<div class="gm-hd"><h3>정렬 기준</h3><button class="icon-btn" id="terms-sort-close" data-act="terms-sort-close" aria-label="닫기">×</button></div>' +
      '<p class="gfx-hint">단어 목록을 정렬할 방식을 선택하세요.</p>' +
      '<div class="terms-sort-opts">' + opts + '</div></div></div>';
  }
  function termsAddCardHTML(customN) {
    return '<details class="card terms-add-card" id="terms-add-card" style="margin-top:12px"' + (ui.termsAddOpen ? ' open' : '') + '>' +
      '<summary class="terms-add-sum"><h3>➕ 내 카드 추가</h3><span class="small muted">내 카드 ' + customN + '장</span></summary>' +
      '<div class="terms-add-body">' +
      '<p class="small muted" style="margin-top:4px">한 줄에 하나씩 <b>용어 - 뜻</b> 형식으로 적어 주세요. 여러 개를 한 번에 붙여넣을 수 있어요. 추가한 카드는 <b>내 단어</b> 탭에 저장돼요.</p>' +
      '<textarea id="terms-add" class="terms-add" rows="3"' + (isGuest() ? ' readonly data-guest-lock="내 카드 추가"' : '') + ' placeholder="' + (isGuest() ? '로그인 후 내 카드를 추가할 수 있어요.' : '예: 무기폐 - 폐포에 공기가 없어 쪼그라든 상태') + '">' + esc(ui.termsDraft) + '</textarea>' +
      '<div class="quiz-actions" style="margin-top:8px"><button class="btn primary sm" data-act="terms-add">카드 추가</button></div>' +
      '<p class="small muted" id="terms-add-state" style="margin-top:6px" role="status">' + esc(ui.termsAddMsg || '추가한 카드는 이 기기에 저장돼요.') + '</p>' +
      '</div></details>';
  }
  function termsQuizHTML(subject) {
    var qz = ui.termsQuiz;
    if (!qz || qz.subject !== subject) {
      var sc = termScope(subject);
      return '<section class="card terms-quiz-intro" id="terms-quiz-intro"><div class="tqi-art" aria-hidden="true">🧠</div>' +
        '<h3>' + esc(termSubjectMeta(subject).name) + ' 4지선다 퀴즈</h3>' +
        '<p class="small muted">이 과목 단어 ' + sc.length + '장 중에서 무작위로 <b>10문제</b>를 출제합니다. <b>영문 용어 → 한글 뜻</b>과 <b>한글 뜻 → 영문 용어</b>가 섞여 나오며, 문제에는 해당 언어만 표시돼요. 틀린 단어는 자동으로 <b>오답 노트</b>에 저장됩니다.</p>' +
        '<button type="button" class="btn primary block" data-act="terms-quiz-start" id="terms-quiz-start">퀴즈 시작 · 10문제</button></section>';
    }
    if (qz.error) {
      return '<section class="card terms-quiz-intro" id="terms-quiz-intro"><h3>퀴즈를 시작할 수 없어요</h3><p class="small muted">' + esc(qz.error) + '</p><button type="button" class="btn primary block" data-act="terms-quiz-start" id="terms-quiz-start">다시 시도</button></section>';
    }
    if (qz.done) {
      var wrongItems = qz.items.filter(function (it) { return qz.wrongIds.indexOf(it.id) !== -1; });
      var wlist = wrongItems.map(function (it) {
        var c = allTerms().filter(function (x) { return x.id === it.id; })[0] || { id: it.id, t: it.term, m: it.mean, s: subject };
        return '<li class="quiz-wrong-item"><div class="qwi-tx"><b>' + esc(it.term) + '</b><span>' + esc(it.mean) + '</span></div>' + termSpeakBtnHTML(c) + '</li>';
      }).join('');
      return '<section class="card terms-quiz-result" id="terms-quiz-result">' +
        '<div class="tqr-score"><b>' + qz.correct + '<small> / ' + qz.items.length + '</small></b><span>' + Math.round(qz.correct / qz.items.length * 100) + '% 정답</span></div>' +
        (wlist ? '<h4 class="tqr-h">오답 정리 · ' + wrongItems.length + '개 <span class="small muted">(오답 노트에 자동 저장됨)</span></h4><ul class="quiz-wrong-list" id="terms-quiz-wronglist">' + wlist + '</ul>'
          : '<p class="gfx-note ok">모든 문제를 맞혔어요! 완벽해요 ✨</p>') +
        '<div class="quiz-actions">' +
          '<button type="button" class="btn primary" data-act="terms-quiz-retry" id="terms-quiz-retry">새 퀴즈 풀기</button>' +
          (wrongItems.length ? '<button type="button" class="btn" data-act="terms-quiz-wrongstart" id="terms-quiz-wrongretry">오답만 다시 풀기</button>' : '') +
          '<button type="button" class="btn" data-act="terms-tab" data-t="wrong" id="terms-go-wrong">오답 노트 보기 (' + termWrongIds().length + ')</button>' +
        '</div></section>';
    }
    var it = qz.items[qz.idx];
    var answered = it.pick != null;
    var optsHtml = it.opts.map(function (o, oi) {
      var cls = 'quiz-opt';
      if (answered) { if (o.ok) cls += ' correct'; else if (oi === it.pick) cls += ' wrong'; else cls += ' dim'; }
      return '<button type="button" class="' + cls + '" data-act="terms-quiz-pick" data-i="' + oi + '"' + (answered ? ' disabled' : '') + '><span class="qo-n">' + ['A', 'B', 'C', 'D'][oi] + '</span><span lang="' + (it.type === 't2m' ? 'ko' : 'en') + '">' + esc(o.t) + '</span></button>';
    }).join('');
    var wrongSoFar = qz.wrongIds.map(function (id) { var c = allTerms().filter(function (x) { return x.id === id; })[0]; return c ? { id: c.id, t: c.t, m: c.m } : null; }).filter(Boolean);
    return '<section class="card terms-quiz-card" id="terms-quiz-card">' +
      '<div class="tqc-hd"><span class="tag key">' + (it.type === 't2m' ? '용어 → 뜻' : '뜻 → 용어') + '</span><span class="small muted">' + (qz.idx + 1) + ' / ' + qz.items.length + '</span></div>' +
      '<div class="tqc-bar"><i style="width:' + Math.round((qz.idx) / qz.items.length * 100) + '%"></i></div>' +
      '<p class="tqc-prompt term-q" id="terms-quiz-prompt" lang="' + (it.type === 't2m' ? 'en' : 'ko') + '">' + esc(it.prompt) + '</p>' +
      '<div class="quiz-opts">' + optsHtml + '</div>' +
      (answered
        ? '<div class="lab-fb ' + (it.opts[it.pick].ok ? 'ok' : 'bad') + '"><b>' + (it.opts[it.pick].ok ? '정답!' : '오답 — 오답 노트에 저장했어요') + '</b>' + (it.opts[it.pick].ok ? '' : ' 정답은 ' + esc(it.opts[it.ansIdx].t) + '') + '</div>' +
          '<button type="button" class="btn primary block" data-act="terms-quiz-next" id="terms-quiz-next">' + (qz.idx === qz.items.length - 1 ? '결과 보기' : '다음 문제 →') + '</button>'
        : '') +
      (wrongSoFar.length ? '<div class="quiz-wrongbox" id="terms-quiz-wrongbox"><b>오답 즉시 모아보기 · ' + wrongSoFar.length + '</b><ul>' + wrongSoFar.map(function (w) { return '<li><b>' + esc(w.t) + '</b> <span>' + esc(w.m) + '</span></li>'; }).join('') + '</ul></div>' : '') +
    '</section>';
  }
  function termsWrongNoteHTML(subject) {
    var all = termScope(subject), ws = termWrongSet(), srs = readSRS();
    var list = all.filter(function (c) { return !!ws[c.id]; });
    var eligN = list.filter(termQuizEligible).length;
    var head = '<div class="terms-wrong-head"><div><h3>오답 노트 <span class="small muted">(' + list.length + '개)</span></h3>' +
      '<p class="small muted">퀴즈에서 틀리거나 오답으로 저장된 단어예요. 발음 듣기·오답 해제·오답만 다시 퀴즈로 복습할 수 있어요.</p></div>' +
      (eligN >= 4 ? '<button type="button" class="btn primary sm" data-act="terms-quiz-wrongstart" id="terms-wrong-quiz">오답만 다시 퀴즈</button>' : '') + '</div>';
    if (!list.length) {
      return '<div class="terms-wrong-wrap" id="terms-wrong-note">' + head +
        '<div class="card term-done" id="term-done"><img class="done-art" src="assets/study.webp" alt="" width="640" height="360">' +
        '<h3>아직 오답이 없어요</h3><p class="small muted" style="margin-top:4px">퀴즈 탭에서 틀린 단어가 자동으로 이곳에 모여요.</p></div></div>';
    }
    return '<div class="terms-wrong-wrap" id="terms-wrong-note">' + head +
      '<div class="term-list" id="terms-wrong-list">' + list.map(function (c) { return termRowHTML(c, { srs: srs, ws: ws, wrongNote: true }); }).join('') + '</div></div>';
  }
  function termById(id) {
    if (!id) return null;
    for (var i = 0; i < TERMS.length; i++) if (TERMS[i].id === id) return TERMS[i];
    var cu = readCustomTerms();
    for (var j = 0; j < cu.length; j++) if (cu[j].id === id) return cu[j];
    return null;
  }
  /* v1.2.1 — 전체 목록(최대 4,109행)에서 '외웠어요'를 누를 때 앱 전체를 다시 그리지 않고
     해당 행·진행률·상단 요약만 제자리에서 갱신합니다. */
  function termsMarkInPlace(btn, id) {
    var row = btn && btn.closest ? btn.closest('.term-row') : null;
    if (!row) return false;
    var srs = readSRS();
    var known = termIsKnown(id, srs);
    row.classList.toggle('known', known);
    btn.setAttribute('data-v', known ? 'unknown' : 'known');
    btn.setAttribute('aria-pressed', known ? 'true' : 'false');
    btn.classList.toggle('on', known);
    btn.textContent = known ? '✓ 외웠어요' : '외웠어요';
    var subj = ui.termsSubject || 'all';
    var scope = termScope(subj), ws = termWrongSet(), now = Date.now();
    var learned = 0, masteredN = 0, dueN = 0, wrongN = 0;
    scope.forEach(function (c) { var r = srs[c.id]; if (r && r.reps > 0) learned++; if (r && r.box >= 3) masteredN++; if (isTermDue(c.id, now)) dueN++; if (ws[c.id]) wrongN++; });
    var pct = scope.length ? Math.round(learned / scope.length * 100) : 0;
    var pb = document.getElementById('terms-progress');
    if (pb) { pb.setAttribute('aria-valuenow', String(pct)); var bar = pb.querySelector('.term-prog-bar'); if (bar) bar.style.width = pct + '%'; }
    var ptx = document.getElementById('terms-progress-tx');
    if (ptx) ptx.innerHTML = '학습 진행률 <b>' + pct + '%</b> · 외운 카드 ' + learned + ' / ' + scope.length + ' · 마스터 ' + masteredN;
    var heroNums = document.querySelectorAll('.terms-hero .mini-stats b');
    if (heroNums && heroNums.length >= 2) { heroNums[0].textContent = String(dueN); heroNums[1].textContent = String(learned); }
    var meta = document.getElementById('terms-subhead-meta');
    if (meta) meta.textContent = scope.length + '장 · 암기율 ' + termMasteryPct(scope, srs) + '% · 오답 ' + wrongN + (subj === 'all' ? ' · 전체 과목 통합' : '');
    var tabN = document.querySelector('#terms-subtab-list .tst-n');
    if (tabN) tabN.textContent = String(scope.length);
    var toast = document.querySelector('#terms-region > .lab-toast');
    if (toast && ui.termsMsg) toast.textContent = ui.termsMsg;
    return true;
  }
  /* v1.3.1 — 단어 목록이 5,300장을 넘어 모바일에서 한 번에 그리면 버벅이므로
     첫 묶음만 렌더링하고 목록 끝의 감시 요소(#terms-list-sentinel)가 보이면 IntersectionObserver로
     다음 묶음을 이어 붙입니다('더 보기' 버튼 없음). 검색·정렬·필터가 바뀌면 첫 묶음부터 다시 그립니다. */
  var TERMS_PAGE_SIZE = 80;
  var termsListState = null;      /* { sig, list, rendered, srs, ws, showSub, hasMore } */
  var termsListObserver = null;
  function termsRenderMore(n) {
    var st = termsListState; if (!st || !st.hasMore) return st ? st.rendered : 0;
    var wrap = document.getElementById('terms-list-wrap'); if (!wrap) return st.rendered;
    var sentinel = document.getElementById('terms-list-sentinel');
    var end = Math.min(st.list.length, st.rendered + (n || TERMS_PAGE_SIZE));
    var html = '';
    for (var i = st.rendered; i < end; i++) html += termRowHTML(st.list[i], { srs: st.srs, ws: st.ws, showSub: st.showSub });
    if (sentinel && sentinel.parentNode === wrap) sentinel.insertAdjacentHTML('beforebegin', html);
    else wrap.insertAdjacentHTML('beforeend', html);
    st.rendered = end;
    st.hasMore = st.rendered < st.list.length;
    if (!st.hasMore && sentinel && sentinel.parentNode) sentinel.parentNode.removeChild(sentinel);
    return st.rendered;
  }
  /* 감시 요소가 여전히 화면 근처에 있으면(빠른 스크롤·큰 화면) 다음 묶음을 이어서 채웁니다.
     IntersectionObserver는 교차 상태가 바뀔 때만 알려 주므로, 화면을 채운 뒤에도 가까우면 계속 채워야 합니다. */
  function termsPumpMore() {
    var st = termsListState; if (!st || !st.hasMore) return;
    var sentinel = document.getElementById('terms-list-sentinel'); if (!sentinel) return;
    var vh = window.innerHeight || (document.documentElement && document.documentElement.clientHeight) || 800;
    var guard = 0;
    while (termsListState && termsListState.hasMore && guard < 3) {
      var r0 = sentinel.getBoundingClientRect();
      if (r0.top >= vh + 600) break;
      termsRenderMore(TERMS_PAGE_SIZE);
      if (!document.getElementById('terms-list-sentinel')) break;
      guard++;
    }
  }
  function termsInitProgressive() {
    if (termsListObserver) { try { termsListObserver.disconnect(); } catch (e) {} termsListObserver = null; }
    if (window.__nsTermsScrollPump) { window.removeEventListener('scroll', window.__nsTermsScrollPump); window.__nsTermsScrollPump = null; }
    var st = termsListState; if (!st || !st.hasMore) return;
    var sentinel = document.getElementById('terms-list-sentinel'); if (!sentinel) return;
    if (typeof IntersectionObserver === 'function') {
      termsListObserver = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) { termsPumpMore(); break; }
        }
      }, { root: null, rootMargin: '600px 0px', threshold: 0 });
      termsListObserver.observe(sentinel);
      /* 초기 관찰 시점에 이미 화면 근처라도 콜백이 오지 않는 환경을 위해 한 번 확인 */
      termsPumpMore();
      /* 스크롤바를 빠르게 끌거나 플릭하면 감시 요소가 화면을 건너뛰어 교차 콜백이 오지 않을 수 있어
         스크롤 이벤트에서도 한 번 더 확인합니다(디바운스된 요청에 의해 rAF 단위로만 실행). */
      if (window.__nsTermsScrollPump) { window.removeEventListener('scroll', window.__nsTermsScrollPump); window.__nsTermsScrollPump = null; }
      if (termsListState && termsListState.hasMore) {
        var pumpOnScroll = function () {
          if (!termsListState || !termsListState.hasMore) { window.removeEventListener('scroll', pumpOnScroll); window.__nsTermsScrollPump = null; return; }
          if (window.__nsTermsPumpBusy) return;
          window.__nsTermsPumpBusy = true;
          var run = function () { window.__nsTermsPumpBusy = false; termsPumpMore(); };
          if (typeof requestAnimationFrame === 'function') requestAnimationFrame(run); else setTimeout(run, 16);
        };
        window.__nsTermsScrollPump = pumpOnScroll;
        window.addEventListener('scroll', pumpOnScroll, { passive: true });
      }
    } else {
      var onScroll = function () {
        if (!termsListState || !termsListState.hasMore) { window.removeEventListener('scroll', onScroll); return; }
        termsPumpMore();
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      termsPumpMore();
    }
  }
  /* ───────── v2.61.0 — 단어장 플래시카드(퀴즐렛식) ─────────
     · 기본 순서: 영어(한글) — 예: Vital signs (활력징후) · BT (Body Temperature : 체온)
     · 약어가 있는 카드(예: BT (Body Temperature))는 약어·영문 원어·한글을 한 줄에 병기
     · 한글(영어) 순서로 전환 가능(localStorage 'terms.flashOrder') */
  function termFlashOrder() { return store.get('terms.flashOrder', 'en') === 'ko' ? 'ko' : 'en'; }
  function termLooksAbbr(s) {
    var v = String(s || '').trim();
    if (!v) return false;
    /* 대문자·숫자·하이픈으로 된 2~10자 약어(예: BT·SpO2·HbA1c·5R·Anti-HBs) */
    return /^[A-Za-z0-9][A-Za-z0-9\-/.]{0,11}$/.test(v) && /[A-Z]/.test(v);
  }
  function termKoFromMean(m) {
    var s = String(m || '').trim();
    var cut = s.indexOf('—');
    if (cut < 0) return '';
    var h = s.slice(0, cut).trim();
    if (!h || h.length > 24) return '';
    if (!termHasKo(h) || termHasEn(h)) return '';
    return h;
  }
  function termFlashParts(c) {
    var t = String((c && c.t) || '').trim();
    var out = { abbr: '', en: t, ko: '' };
    var m = t.match(/^([^()]+?)\s*\(([^()]+)\)\s*$/);
    if (m) {
      var outer = m[1].trim(), inner = m[2].trim();
      var oKo = termHasKo(outer), iKo = termHasKo(inner), oEn = termHasEn(outer), iEn = termHasEn(inner);
      if (oKo && iEn) {
        /* 한글 (English) → 영어(한글) */
        out.en = inner; out.ko = outer;
      } else if (!oKo && iKo) {
        /* ABBR (한글) — 예: SpO2 (말초산소포화도) */
        out.en = outer; out.ko = inner;
        if (termLooksAbbr(outer)) out.abbr = outer;
      } else if (!oKo && !iKo && oEn && iEn) {
        /* ABBR (Full English) — 예: BT (Body Temperature) */
        out.abbr = outer; out.en = inner;
        out.ko = termKoFromMean(c && c.m);
      } else {
        out.en = oEn ? outer : (iEn ? inner : t);
        out.ko = oKo ? outer : (iKo ? inner : '');
      }
    } else {
      out.en = t;
      out.ko = termKoFromMean(c && c.m);
    }
    return out;
  }
  /* 기본(영어→한글) 앞면: '영어 (한글)' · 약어는 'BT (Body Temperature : 체온)' */
  function termFlashEnLine(p) {
    if (p.abbr && p.en && p.abbr !== p.en) {
      if (p.ko) return p.abbr + ' (' + p.en + ' : ' + p.ko + ')';
      return p.abbr + ' (' + p.en + ')';
    }
    var head = p.abbr || p.en;
    if (p.ko && head && p.ko !== head) return head + ' (' + p.ko + ')';
    return head || p.ko || '';
  }
  /* 한글(영어) 순서: '체온 (Body Temperature)' · 약어는 '체온 (BT · Body Temperature)' */
  function termFlashKoLine(p) {
    if (!p.ko) return termFlashEnLine(p);
    var inner = [];
    if (p.abbr && p.abbr !== p.en) inner.push(p.abbr);
    if (p.en && p.en !== p.ko) inner.push(p.en);
    return p.ko + (inner.length ? ' (' + inner.join(' · ') + ')' : '');
  }
  function termFlashList(subject) {
    var list = termScope(subject).filter(function (c) { return termMatches(c, ui.termsQ || ''); });
    list = sortTerms(list, ui.termsSort || 'default');
    if (ui.termsFlashShuffle) list = termSeededShuffle(list, 'flash:' + subject + ':' + (ui.termsFlashTick || 0));
    return list;
  }
  function termsFlashMove(delta) {
    var list = termFlashList(ui.termsSubject || 'all');
    if (!list.length) return;
    var n = list.length;
    ui.termsFlashIdx = (((ui.termsFlashIdx || 0) + delta) % n + n) % n;
    ui.termsFlashFlip = false;
    rerender();
  }
  function termsFlashHTML(subject) {
    var list = termFlashList(subject);
    var sig = [subject, String(ui.termsQ || ''), ui.termsSort || 'default', ui.termsFlashShuffle ? '1' : '0', ui.termsFlashShuffle ? (ui.termsFlashTick || 0) : 0].join('|');
    if (ui.termsFlashSig !== sig) { ui.termsFlashSig = sig; ui.termsFlashIdx = 0; ui.termsFlashFlip = false; }
    if (!list.length) {
      return '<section class="card terms-flash" id="terms-flash"><div class="tf-empty"><div class="tqi-art" aria-hidden="true">🃏</div><h3>표시할 카드가 없어요</h3><p class="small muted">검색어나 과목을 바꿔 보세요.</p></div></section>';
    }
    var n = list.length;
    var idx = Math.max(0, Math.min(n - 1, ui.termsFlashIdx || 0));
    ui.termsFlashIdx = idx;
    var c = list[idx];
    var order = termFlashOrder();
    var parts = termFlashParts(c);
    var front = order === 'ko' ? termFlashKoLine(parts) : termFlashEnLine(parts);
    var flipped = !!ui.termsFlashFlip;
    var srs = readSRS();
    var boxNow = srs[c.id] && typeof srs[c.id].box === 'number' ? srs[c.id].box : -1;
    var pct = Math.round((idx + 1) / n * 100);
    var meta = '';
    if (c.pr) meta += '<span class="tf-meta"><b>발음</b> ' + esc(c.pr) + '</span>';
    if (c.et) meta += '<span class="tf-meta"><b>어원</b> ' + esc(c.et) + '</span>';
    if (c.ex) meta += '<span class="tf-meta"><b>임상</b> ' + esc(c.ex) + '</span>';
    var cardHTML = flipped
      ? '<div class="tf-card tf-back" id="terms-flash-card" role="button" tabindex="0" data-act="terms-flash-flip" aria-label="뒤집기 — 앞면 보기">' +
          '<span class="tf-side">뜻</span>' +
          '<div class="tf-term tf-term-back" id="terms-flash-term">' + esc(front) + '</div>' +
          '<div class="tf-mean" id="terms-flash-mean">' + esc(c.m) + '</div>' +
          (meta ? '<div class="tf-metas">' + meta + '</div>' : '') +
          '<span class="tf-hint">카드를 다시 탭하면 앞면으로 돌아가요</span>' +
        '</div>'
      : '<div class="tf-card tf-front" id="terms-flash-card" role="button" tabindex="0" data-act="terms-flash-flip" aria-label="뒤집기 — 뜻 보기">' +
          '<span class="tf-side">' + (order === 'ko' ? '한글 → 영어' : '영어 → 한글') + '</span>' +
          '<div class="tf-term" id="terms-flash-term">' + esc(front) + '</div>' +
          '<span class="tf-hint">카드를 탭하면 뜻이 보여요</span>' +
        '</div>';
    var gradeHTML = flipped
      ? '<div class="tf-grades" role="group" aria-label="이 카드 기억 정도">' +
          '<button type="button" class="tf-grade tf-g-again" data-act="terms-flash-grade" data-g="again" id="terms-flash-grade-again"><b>다시</b><small>' + esc(termIntervalText(boxNow, 'again')) + '</small></button>' +
          '<button type="button" class="tf-grade tf-g-normal" data-act="terms-flash-grade" data-g="normal" id="terms-flash-grade-normal"><b>보통</b><small>' + esc(termIntervalText(boxNow, 'normal')) + '</small></button>' +
          '<button type="button" class="tf-grade tf-g-easy" data-act="terms-flash-grade" data-g="easy" id="terms-flash-grade-easy"><b>완벽</b><small>' + esc(termIntervalText(boxNow, 'easy')) + '</small></button>' +
        '</div>'
      : '';
    return '<section class="card terms-flash" id="terms-flash" data-order="' + order + '">' +
      '<div class="tf-head">' +
        '<span class="tf-count" id="terms-flash-count"><b>' + (idx + 1) + '</b> / ' + n + '</span>' +
        '<span class="tag term-subj" id="terms-flash-subj">' + esc(termSubjectLabel(c.s)) + '</span>' +
        '<span class="tf-state">' + (termIsKnown(c.id, srs) ? '✓ 외운 카드' : (isTermDue(c.id, Date.now()) ? '오늘 복습' : '복습 예정')) + '</span>' +
        '<button type="button" class="tf-shuf' + (ui.termsFlashShuffle ? ' on' : '') + '" data-act="terms-flash-shuffle" id="terms-flash-shuffle" aria-pressed="' + (ui.termsFlashShuffle ? 'true' : 'false') + '">🔀 섞기</button>' +
      '</div>' +
      '<div class="tf-bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="tf-order" role="group" aria-label="카드 표시 순서">' +
        '<button type="button" class="tf-opt' + (order === 'en' ? ' on' : '') + '" data-act="terms-flash-order" data-v="en" id="terms-flash-order-en" aria-pressed="' + (order === 'en' ? 'true' : 'false') + '">영어 → 한글</button>' +
        '<button type="button" class="tf-opt' + (order === 'ko' ? ' on' : '') + '" data-act="terms-flash-order" data-v="ko" id="terms-flash-order-ko" aria-pressed="' + (order === 'ko' ? 'true' : 'false') + '">한글 → 영어</button>' +
      '</div>' +
      cardHTML +
      gradeHTML +
      '<div class="tf-nav">' +
        '<button type="button" class="btn sm tf-prev" data-act="terms-flash-prev" id="terms-flash-prev" aria-label="이전 카드">‹ 이전</button>' +
        '<button type="button" class="btn primary sm tf-flip" data-act="terms-flash-flip" id="terms-flash-flip">' + (flipped ? '앞면 보기' : '뒤집기') + '</button>' +
        '<button type="button" class="btn sm tf-next" data-act="terms-flash-next" id="terms-flash-next" aria-label="다음 카드">다음 ›</button>' +
      '</div>' +
      '<p class="tf-tip small muted">카드를 탭하거나 좌우로 밀어 넘겨요 · 스페이스·←→ 키로도 조작</p>' +
    '</section>';
  }
  /* v1.2.1 — '전체'도 개별 과목과 같은 상세 뷰(단어 목록 · 퀴즈 · 오답 노트)로 바로 열고,
     단어는 v1.3.1부터 첫 묶음 + IntersectionObserver 점진 렌더링으로 표시합니다. */
  function termsSubjectViewHTML(subject) {
    var all = allTerms(), srs = readSRS();
    var q = ui.termsQ || '', customN = all.filter(function (c) { return c.custom; }).length;
    var isAll = (subject === 'all');
    var scope = termScope(subject);
    var ws = termWrongSet();
    var wrongN = scope.filter(function (c) { return !!ws[c.id]; }).length;
    var mastered = termMasteryPct(scope, srs), learned = termLearnPct(scope, srs);
    var tab = ui.termsTab || 'list';
    if (isGuest() && tab !== 'list') tab = 'list'; /* v1.2.2 — 비로그인 둘러보기는 단어 목록만 */
    var qtrim = String(q).trim();
    termsListState = null;
    if (termsListObserver) { try { termsListObserver.disconnect(); } catch (e) {} termsListObserver = null; }
    var html = '';
    html += (ui.termsMsg ? '<div class="lab-toast info" role="status" style="margin-top:10px">' + esc(ui.termsMsg) + '</div>' : '');
    if (qtrim) {
      var searchScope = scope.filter(function (c) { return termMatches(c, q); });
      html += '<p class="small muted terms-qinfo" id="terms-qinfo" role="status">“' + esc(qtrim) + '” 검색 결과 · ' + searchScope.length + '장' +
        ' <button type="button" class="terms-clearq" data-act="terms-clearq" id="terms-clearq">검색어 지우기</button></p>';
    }
    html += '<div class="terms-subhead">' +
      (isAll ? '' : '<button type="button" class="btn sm terms-back" data-act="terms-subject" data-s="all" id="terms-back-all" aria-label="전체 단어 목록으로 돌아가기">← 전체</button>') +
      '<div class="terms-subhead-tx"><b>' + esc(termSubjectLabel(subject)) + '</b><span class="small muted" id="terms-subhead-meta">' + scope.length + '장 · 암기율 ' + mastered + '% · 오답 ' + wrongN + (isAll ? ' · 전체 과목 통합' : '') + '</span></div>' +
      '<span class="terms-speak-status small muted" id="terms-speak-status" role="status" aria-live="polite">' + (ui.termsLastSpoken ? '🔊 ' + esc(ui.termsLastSpoken.text) : '') + '</span></div>';
    html += '<div class="terms-subtabs" role="tablist" aria-label="과목 학습 탭" id="terms-subtabs">' +
      [['list', '📖 단어 목록', scope.length], ['flash', '🃏 플래시카드', 0], ['quiz', '🧠 퀴즈', 0], ['wrong', '📝 오답 노트', wrongN]].map(function (t) {
        var on = tab === t[0];
        return '<button type="button" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" class="terms-subtab' + (on ? ' on' : '') + '" data-act="terms-tab" data-t="' + t[0] + '" id="terms-subtab-' + t[0] + '">' + t[1] + (t[0] === 'list' || t[0] === 'wrong' ? ' <span class="tst-n">' + t[2] + '</span>' : '') + '</button>';
      }).join('') + '</div>';

    if (tab === 'quiz') {
      html += termsQuizHTML(subject);
    } else if (tab === 'wrong') {
      html += termsWrongNoteHTML(subject);
    } else if (tab === 'flash') {
      html += termsFlashHTML(subject);
    } else {
      var baseList = termListFiltered(subject, q);
      var sorted = sortTerms(baseList, ui.termsSort || 'default');
      var matchedN = scope.filter(function (c) { return termMatches(c, q); }).length;
      var filterChips = [['all', '전체 ' + matchedN], ['unknown', '안 외운 단어'], ['known', '✓ 외웠어요'], ['wrong', '오답 ' + wrongN]].map(function (f) {
        var on = (ui.termsListFilter || 'all') === f[0];
        return '<button type="button" class="chip' + (on ? ' picked' : '') + '" data-act="terms-listfilter" data-f="' + f[0] + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + f[1] + '</button>';
      }).join('');
      html += '<section class="terms-list-panel" id="terms-list-panel">' +
        '<div class="terms-toolbar">' +
          '<button type="button" class="btn sm terms-sort-btn" data-act="terms-sort-open" id="terms-sort-btn" aria-haspopup="dialog"><span>정렬 기준</span> <b>· ' + esc(termSortLabel(ui.termsSort || 'default')) + '</b> ▾</button>' +
          '<button type="button" class="btn sm terms-hide-btn' + (ui.termsHideMean ? ' on' : '') + '" data-act="terms-hide" id="terms-hide-btn" aria-pressed="' + (ui.termsHideMean ? 'true' : 'false') + '">' + (ui.termsHideMean ? '뜻 가리기 켜짐' : '뜻 가리기') + '</button>' +
          '<span class="terms-count small muted" id="terms-count">' + Number(sorted.length).toLocaleString('en-US') + '장</span>' +
        '</div>' +
        '<div class="terms-chips terms-list-chips" role="group" aria-label="단어 목록 필터">' + filterChips + '</div>' +
        (function () {
          if (!sorted.length) {
            return '<div class="card term-done" id="term-done"><img class="done-art" src="assets/study.webp" alt="" width="640" height="360">' +
              (qtrim
                ? '<h3>검색 결과가 없어요</h3><p class="small muted" style="margin-top:4px">“' + esc(qtrim) + '”에 맞는 용어가 없어요. 다른 검색어를 입력해 보세요.</p><button type="button" class="btn sm" data-act="terms-clearq" id="terms-clearq2">검색어 지우기</button>'
                : '<h3>표시할 단어가 없어요</h3><p class="small muted" style="margin-top:4px">검색어나 필터를 바꿔 보세요.</p>') +
              '</div>';
          }
          var firstN = Math.min(sorted.length, TERMS_PAGE_SIZE);
          var firstHtml = '';
          for (var fi = 0; fi < firstN; fi++) firstHtml += termRowHTML(sorted[fi], { srs: srs, ws: ws, showSub: isAll });
          termsListState = {
            sig: [subject, String(q), ui.termsSort || 'default', ui.termsListFilter || 'all', isAll ? '1' : '0'].join('|'),
            list: sorted, rendered: firstN, srs: srs, ws: ws, showSub: isAll, hasMore: sorted.length > firstN
          };
          return '<div class="term-list" id="terms-list-wrap">' + firstHtml +
            (sorted.length > firstN ? '<div id="terms-list-sentinel" class="terms-list-sentinel" aria-hidden="true" style="height:1px"></div>' : '') + '</div>' +
            '<div class="terms-top-wrap"><button type="button" class="btn sm terms-top-btn" data-act="terms-top" id="terms-top">↑ 맨 위로</button></div>';
        })() +
      '</section>';
      html += termsSortModalHTML();
    }
    html += termsAddCardHTML(customN);
    if (tab === 'list' && termsListState && termsListState.hasMore) setTimeout(termsInitProgressive, 0);
    return html;
  }
  function termQuizShuffle(a) { var r = a.slice(); for (var i = r.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = r[i]; r[i] = r[j]; r[j] = t; } return r; }
  /* v1.2.3 — 퀴즈 보기 4개(정답 1 + 오답 3)를 같은 언어끼리 구성합니다.
     용어 → 뜻: 영문 용어 문제 + 순수 한글 뜻 보기 / 뜻 → 용어: 순수 한글 뜻 문제 + 순수 영문 용어 보기 */
  function termQuizOptsFor(c, pool, type) {
    var correct = type === 't2m' ? termKoMean(c) : termEn(c.t);
    var seen = {}; seen[correct] = 1;
    var wrongs = [];
    var others = termQuizShuffle(pool.filter(function (x) { return x.id !== c.id; }));
    for (var i = 0; i < others.length && wrongs.length < 3; i++) {
      var v = type === 't2m' ? termKoMean(others[i]) : termEn(others[i].t);
      if (!v || seen[v]) continue;
      seen[v] = 1; wrongs.push(v);
    }
    if (wrongs.length < 3) return null;
    var opts = [{ t: correct, ok: true }].concat(wrongs.map(function (w) { return { t: w, ok: false }; }));
    return termQuizShuffle(opts);
  }
  function termQuizStart(subject, wrongOnly) {
    /* v1.2.3 — 순수 영문 용어와 순수 한글 뜻이 모두 있는 카드만 문제·보기 풀로 사용(예외 항목은 안전하게 제외) */
    var pool = termScope(subject).filter(termQuizEligible);
    if (wrongOnly) { var ws = termWrongSet(); pool = pool.filter(function (c) { return !!ws[c.id]; }); }
    if (pool.length < 4) { ui.termsQuiz = { subject: subject, wrongOnly: !!wrongOnly, error: wrongOnly ? '오답이 4개 이상 모이면 오답 퀴즈를 풀 수 있어요.' : '4지선다 퀴즈를 만들려면 단어가 4개 이상 필요해요.' }; return; }
    var picked = termQuizShuffle(pool).slice(0, Math.min(10, pool.length));
    var items = [];
    picked.forEach(function (c) {
      var type = Math.random() < 0.5 ? 't2m' : 'm2t';
      var opts = termQuizOptsFor(c, pool, type);
      if (!opts) return;
      var en = termEn(c.t), mean = termKoMean(c);
      items.push({
        id: c.id, term: c.t, mean: mean, en: en, type: type,
        prompt: type === 't2m' ? en : mean,
        opts: opts, ansIdx: opts.findIndex(function (o) { return o.ok; }), pick: null
      });
    });
    if (items.length < 4) { ui.termsQuiz = { subject: subject, wrongOnly: !!wrongOnly, error: '4지선다 퀴즈를 만들 수 있는 단어가 부족해요.' }; return; }
    ui.termsQuiz = { subject: subject, wrongOnly: !!wrongOnly, items: items, idx: 0, correct: 0, wrongIds: [], done: false };
  }
  /* 검색어·과목·탭·모드가 바뀌면 다시 그리는 영역 (검색 입력칸은 바깥에 두어 포커스 유지) */
  function termsRegionHTML() {
    var subject = ui.termsSubject || 'all';
    return termsSubjectViewHTML(subject);
  }
  function termsHTML() {
    var all = allTerms(); var srs = readSRS(); var now = Date.now();
    var subject = ui.termsSubject || 'all';
    var q = ui.termsQ || '';
    if (subject === 'custom' && !all.some(function (c) { return c.custom; })) subject = 'all';
    ui.termsSubject = subject;
    var scope = termScope(subject);
    var searchScope = scope.filter(function (c) { return termMatches(c, q); });
    var dueScope = scope.filter(function (c) { return isTermDue(c.id, now); }).length;
    var learned = scope.filter(function (c) { return srs[c.id] && srs[c.id].reps > 0; }).length;
    var masteredN = scope.filter(function (c) { return srs[c.id] && srs[c.id].box >= 3; }).length;
    var pct = scope.length ? Math.round(learned / scope.length * 100) : 0;
    var streak = streakDays();
    var counts = termSubjectCounts(all);
    var wsAll = termWrongSet();
    var tabs = TERM_SUBJECTS.map(function (s) {
      var on = subject === s.id;
      var sc = termScope(s.id);
      var mp = termMasteryPct(sc, srs);
      return '<button type="button" role="tab" class="tchip' + (on ? ' on' : '') + '" aria-selected="' + (on ? 'true' : 'false') + '" data-act="terms-subject" data-s="' + esc(s.id) + '" id="terms-tab-' + esc(s.id) + '">' +
        '<span class="tchip-ic" aria-hidden="true">' + esc(s.icon || '') + '</span><span class="tchip-tx">' + esc(s.name) + '</span><span class="tchip-n">' + (counts[s.id] || 0) + '</span>' +
        (s.id !== 'all' && sc.length ? '<span class="tchip-m" title="암기율(3박스 이상)">' + mp + '%</span>' : '') + '</button>';
    }).join('');

    return topNavHTML('terms') +
      '<div class="page terms-page">' +
      '<header class="skill-top"><a class="icon-btn back" href="#/" aria-label="홈으로">←</a><h2>의학용어 단어장</h2>' + topToolsHTML(true) + '</header>' +
      '<section class="mini-hero terms-hero" aria-label="단어장 요약">' +
        '<span class="mini-hero-art"><img class="mini-hero-img" src="assets/study.webp" alt="" width="640" height="360"></span>' +
        '<div class="mini-hero-tx">' +
          '<span class="hero-kick">과목별 · 망각곡선 단어장</span>' +
          '<h3>' + esc(termSubjectMeta(subject).name) + ' <span class="terms-hero-n">' + scope.length + '장</span></h3>' +
          '<div class="mini-stats"><span><b>' + dueScope + '</b> 오늘 복습</span><span><b>' + learned + '</b> 외운 카드</span><span><b>' + termWrongIds().length + '</b> 오답</span><span><b>' + streak + '</b> 연속 일</span></div>' +
          '<div class="term-prog" id="terms-progress" role="progressbar" aria-label="학습 진행률" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '">' +
            '<div class="term-prog-bar" style="width:' + pct + '%"></div>' +
          '</div>' +
          '<p class="term-prog-tx small muted" id="terms-progress-tx">학습 진행률 <b>' + pct + '%</b> · 외운 카드 ' + learned + ' / ' + scope.length + ' · 마스터 ' + masteredN + '</p>' +
        '</div>' +
      '</section>' +
      '<a class="sq-terms-link" href="#/quiz" id="terms-quiz-link"><span class="sq-tl-ic" aria-hidden="true">⚡</span><span class="sq-tl-tx"><b>술기·수치 퀴즈</b><small>준비물 · 카테터 Fr · 삽입 cm · 절차를 30초에 점검</small></span><span class="sq-tl-go" aria-hidden="true">→</span></a>' +
      '<div class="terms-tabs" role="tablist" aria-label="과목별 단어장 탭" id="terms-tabs">' + tabs + '</div>' +
      '<label class="searchbox terms-searchbox"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.6-3.6"></path></svg>' +
        '<input id="terms-search" type="search" inputmode="search" autocomplete="off" placeholder="' + (isGuest() ? '로그인 후 단어 검색을 이용할 수 있어요.' : '단어 검색: 용어·약어·뜻·어원 (예: brady, NPO, 혈압)') + '" value="' + esc(q) + '"' + (isGuest() ? ' readonly data-guest-lock="단어장 검색"' : '') + ' aria-label="단어장 검색">' +
      '</label>' +
      '<div id="terms-region">' + termsRegionHTML() + '</div>' +
      '</div>';
  }

  /* ───────── ⑥ 내 실습 기록 · 랭킹 대시보드 ───────── */
  var BADGE_CATS = [
    ['start', '시작 · 합격'], ['core', '핵심기본간호술'], ['extra', '확장 임상 술기'], ['osce', 'OSCE 모의시험'],
    ['rn', '간호사 국시'], ['lpn', '간호조무사 국시'], ['hours', '이수시간 · 봉사'], ['terms', '단어장'], ['etc', '감독관 · 오디오 · 메모 · 학년 · 사진']
  ];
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
    var supervisorCount = rows.filter(function (r) { return r.sc && r.sc.mode === 'supervisor'; }).length;
    var officialRows = rows.filter(function (r) { return !r.sk.extra; });
    var extraRows = rows.filter(function (r) { return !!r.sk.extra; });
    function isSkillDone(r) { return r.done >= r.sk.steps.length || r.passCount > 0 || (r.best != null && r.best >= 80); }
    function isSkillMastered(r) { return r.passCount > 0 || (r.best != null && r.best >= 80); }
    var coreDone = officialRows.filter(isSkillDone).length;
    var extraDone = extraRows.filter(isSkillDone).length;
    function diffMastered(d) { var list = officialRows.filter(function (r) { return r.sk.difficulty === d; }); return list.length > 0 && list.every(isSkillMastered); }
    var oscData = store.get('osce', null); if (!oscData || typeof oscData !== 'object' || Array.isArray(oscData)) oscData = {};
    var oscRuns = +oscData.runs || 0, oscPass = +oscData.passCount || 0, oscBest = +oscData.best || 0;
    var rnStats = store.get('rn.stats', null); if (!rnStats || typeof rnStats !== 'object' || Array.isArray(rnStats)) rnStats = {};
    var rnHist = store.get('rn.mockHistory', []); if (!Array.isArray(rnHist)) rnHist = [];
    var rnAns = ((rnStats.practice && rnStats.practice.answered) || 0) + rnHist.reduce(function (n, h) { return n + (+h.total || 0); }, 0);
    var rnRuns = rnHist.length, rnPassN = rnHist.filter(function (h) { return h.pass; }).length;
    var rnReview = (+(rnStats.wrongCleared || 0)) >= 1;
    var lpStats = lpnStats();
    var lpnHist = lpnHistory();
    var lpnAns = ((lpStats.practice && lpStats.practice.answered) || 0) + lpnHist.reduce(function (n, h) { return n + (+h.total || 0); }, 0);
    var lpnPassedN = lpnHist.filter(function (h) { return h.pass; }).length + (lpnHist.length ? 0 : ((lpStats.mock && lpStats.mock.passCount) || 0));
    var lh = lpnHours();
    var lpn1520Ok = (lh.theory >= 740 && lh.practice >= 780 && lh.hospital >= 400);
    var tgt = effectiveTargets();
    var clinicTotal = sumHours(readEntries('nursing.clinical'));
    var volTotal = sumHours(readEntries('nursing.volunteer'));
    var audioStats = store.get('tts.stats', null); if (!audioStats || typeof audioStats !== 'object') audioStats = {};
    var audioPlays = +audioStats.plays || 0;
    var memoTotal = rows.reduce(function (n, r) { return n + Object.keys(readMemos(r.sk.id)).length; }, 0);
    var gradesSet = GRADE_KEYS.some(function (k) { return (readGrades()[k] || []).length > 0; });
    var avatarSet = !!(AUTH && AUTH.profileData && AUTH.profileData() && AUTH.profileData().avatar_url);
    var badges = [
      /* 시작·합격 */
      { id: 'first', cat: 'start', icon: '🌱', name: '첫 발걸음', desc: '첫 학습 활동을 시작했어요', ok: studied >= 1 },
      { id: 'pass1', cat: 'start', icon: '🎉', name: '첫 합격', desc: '실기·모의 80점 이상 1회', ok: passTotal >= 1 || passedSkills >= 1 },
      { id: 'perfect', cat: 'start', icon: '💯', name: '만점 합격', desc: '100점 합격 1회', ok: perfect },
      /* 핵심기본간호술 20종 완료·난이도 마스터 */
      { id: 'core1', cat: 'core', icon: '1️⃣', name: '공식 1종 완료', desc: '핵심기본간호술 1종 완료', ok: coreDone >= 1 },
      { id: 'core3', cat: 'core', icon: '🥉', name: '공식 3종 완료', desc: '핵심기본간호술 3종 완료', ok: coreDone >= 3 },
      { id: 'core5', cat: 'core', icon: '🎖', name: '공식 5종 완료', desc: '핵심기본간호술 5종 완료', ok: coreDone >= 5 },
      { id: 'core10', cat: 'core', icon: '🏅', name: '공식 10종 완료', desc: '핵심기본간호술 10종 완료', ok: coreDone >= 10 },
      { id: 'core15', cat: 'core', icon: '🥈', name: '공식 15종 완료', desc: '핵심기본간호술 15종 완료', ok: coreDone >= 15 },
      { id: 'core20', cat: 'core', icon: '👑', name: '공식 20종 완성', desc: '핵심기본간호술 20종 모두 완료', ok: coreDone >= 20 },
      { id: 'diffLow', cat: 'core', icon: '🟢', name: '난이도 하 마스터', desc: '난이도 하 공식 술기 모두 합격', ok: diffMastered('하') },
      { id: 'diffMid', cat: 'core', icon: '🟡', name: '난이도 중 마스터', desc: '난이도 중 공식 술기 모두 합격', ok: diffMastered('중') },
      { id: 'diffHigh', cat: 'core', icon: '🔴', name: '난이도 상 마스터', desc: '난이도 상 공식 술기 모두 합격', ok: diffMastered('상') },
      /* 확장 임상 술기 */
      { id: 'extra1', cat: 'extra', icon: '🧩', name: '확장 1종 완료', desc: '확장 임상 술기 1종 완료', ok: extraDone >= 1 },
      { id: 'extra5', cat: 'extra', icon: '🧰', name: '확장 5종 완료', desc: '확장 임상 술기 5종 완료', ok: extraDone >= 5 },
      { id: 'extra10', cat: 'extra', icon: '🧪', name: '확장 10종 완성', desc: '확장 임상 술기 10종 모두 완료', ok: extraDone >= 10 },
      /* OSCE 모의시험 */
      { id: 'oscFirst', cat: 'osce', icon: '🎲', name: 'OSCE 첫 응시', desc: '실전 모의시험 첫 응시', ok: oscRuns >= 1 },
      { id: 'oscPass1', cat: 'osce', icon: '🥳', name: 'OSCE 첫 합격', desc: '실전 모의시험 80점 이상 첫 합격', ok: oscPass >= 1 },
      { id: 'osc85', cat: 'osce', icon: '✨', name: 'OSCE 85점 돌파', desc: '실전 모의시험 85점 이상', ok: oscBest >= 85 },
      { id: 'osc90', cat: 'osce', icon: '🌟', name: 'OSCE 90점 우수 합격', desc: '실전 모의시험 90점 이상', ok: oscBest >= 90 },
      { id: 'osc95', cat: 'osce', icon: '💎', name: 'OSCE 95점', desc: '실전 모의시험 95점 이상', ok: oscBest >= 95 },
      { id: 'osc100', cat: 'osce', icon: '🎯', name: 'OSCE 100점 만점', desc: '실전 모의시험 100점', ok: oscBest >= 100 },
      { id: 'oscPass3', cat: 'osce', icon: '🔁', name: 'OSCE 3회 합격', desc: '실전 모의시험 누적 3회 합격', ok: oscPass >= 3 },
      { id: 'oscPass5', cat: 'osce', icon: '🎟', name: 'OSCE 5회 합격', desc: '실전 모의시험 누적 5회 합격', ok: oscPass >= 5 },
      { id: 'oscPass10', cat: 'osce', icon: '🏆', name: 'OSCE 10회 합격', desc: '실전 모의시험 누적 10회 합격', ok: oscPass >= 10 },
      /* 간호사 국시 */
      { id: 'rnQ1', cat: 'rn', icon: '📖', name: 'RN 첫 문제', desc: '간호사 국시 문제 1개 풀이', ok: rnAns >= 1 },
      { id: 'rnQ30', cat: 'rn', icon: '📗', name: 'RN 30문제', desc: '간호사 국시 누적 30문제', ok: rnAns >= 30 },
      { id: 'rnQ60', cat: 'rn', icon: '📘', name: 'RN 60문제', desc: '간호사 국시 누적 60문제', ok: rnAns >= 60 },
      { id: 'rnQ100', cat: 'rn', icon: '📙', name: 'RN 100문제', desc: '간호사 국시 누적 100문제', ok: rnAns >= 100 },
      { id: 'rnMock1', cat: 'rn', icon: '📋', name: 'RN 모의고사 응시', desc: '간호사 국시 모의고사 첫 응시', ok: rnRuns >= 1 },
      { id: 'rnPass', cat: 'rn', icon: '🎓', name: 'RN 모의고사 합격', desc: '과락 없이 합격선(60%) 돌파', ok: rnPassN >= 1 },
      { id: 'rnReview', cat: 'rn', icon: '🔍', name: 'RN 오답 복습', desc: '간호사 국시 오답노트 복습 완료', ok: rnReview },
      /* 간호조무사 국시 */
      { id: 'lpnQ1', cat: 'lpn', icon: '🩺', name: 'LPN 첫 문제', desc: '간호조무사 국시 문제 1개 풀이', ok: lpnAns >= 1 },
      { id: 'lpnQ50', cat: 'lpn', icon: '📔', name: 'LPN 50문제', desc: '간호조무사 국시 누적 50문제', ok: lpnAns >= 50 },
      { id: 'lpnQ105', cat: 'lpn', icon: '📚', name: 'LPN 105문제', desc: '간호조무사 국시 누적 105문제', ok: lpnAns >= 105 },
      { id: 'lpnPass', cat: 'lpn', icon: '🎊', name: 'LPN 모의고사 합격', desc: '간호조무사 국시 모의고사 합격', ok: lpnPassedN >= 1 },
      { id: 'lpn1520', cat: 'lpn', icon: '⏱', name: 'LPN 1,520시간 달성', desc: '이론 740h·실습 780h·병원급 400h 충족', ok: lpn1520Ok },
      /* 이수시간·봉사 */
      { id: 'clinicFirst', cat: 'hours', icon: '🛏', name: '임상실습 첫 기록', desc: '임상실습 시간 첫 기록', ok: readEntries('nursing.clinical').length >= 1 },
      { id: 'clinic100', cat: 'hours', icon: '🩹', name: '임상실습 100h 돌파', desc: '임상실습 누적 100시간', ok: clinicTotal >= 100 },
      { id: 'clinicGoal', cat: 'hours', icon: '🚩', name: '임상실습 목표 달성', desc: '임상실습 목표 시간 100% 달성', ok: clinicTotal >= tgt.clinical },
      { id: 'volGoal', cat: 'hours', icon: '🤲', name: '봉사시간 목표 달성', desc: '봉사시간 목표 100% 달성', ok: volTotal >= tgt.volunteer },
      /* 단어장 */
      { id: 'terms10', cat: 'terms', icon: '🃏', name: '용어 10개', desc: '의학용어 카드 10장 학습', ok: termsLearned >= 10 },
      { id: 'terms80', cat: 'terms', icon: '🧠', name: '용어 80개', desc: '의학용어 카드 80장 학습', ok: termsLearned >= 80 },
      /* 감독관·오디오·메모·학년·사진 */
      { id: 'super1', cat: 'etc', icon: '🤝', name: '감독관 채점 1회', desc: '2인 1조 감독관 채점 기록', ok: supervisorCount >= 1 },
      { id: 'super5', cat: 'etc', icon: '👥', name: '감독관 채점 5회', desc: '감독관 채점 5종 기록', ok: supervisorCount >= 5 },
      { id: 'audio1', cat: 'etc', icon: '🔉', name: '환자 멘트 오디오 1회', desc: 'AI 음성으로 환자 멘트 1회 재생', ok: audioPlays >= 1 },
      { id: 'audio5', cat: 'etc', icon: '🔊', name: '환자 멘트 오디오 5회', desc: 'AI 음성으로 환자 멘트 5회 재생', ok: audioPlays >= 5 },
      { id: 'memo1', cat: 'etc', icon: '📝', name: '첫 메모', desc: '단계별 나만의 메모 1개', ok: memoTotal >= 1 },
      { id: 'memo15', cat: 'etc', icon: '📑', name: '메모 15개', desc: '단계별 나만의 메모 15개', ok: memoTotal >= 15 },
      { id: 'grades_done', cat: 'etc', icon: '🗺', name: '학년 진도 설정 완료', desc: '학년별 내 진도를 정리했어요', ok: gradesSet },
      { id: 'avatar_done', cat: 'etc', icon: '🖼', name: '프로필 사진 완성', desc: '프로필 사진을 등록했어요', ok: avatarSet }
    ];
    return { rows: rows, studied: studied, passedSkills: passedSkills, masterCount: masterCount, avgBest: avgBest, passTotal: passTotal, perfect: perfect, supervisor: supervisor, supervisorCount: supervisorCount, labDone: labDone, streak: streak, dayCount: studyDayCount(), termsLearned: termsLearned, termsMastered: termsMastered, overall: overall, badges: badges, badgeCount: badges.filter(function (b) { return b.ok; }).length };
  }
  function recordHTML() {
    var d = recordData();
    var om = d.overall ? GRADE_META[d.overall] : null;
    var badgeOk = d.badges.filter(function (b) { return b.ok; }).length;
    var html = topNavHTML('record') +
      '<div class="page record-page">' +
      '<header class="skill-top"><a class="icon-btn back" href="#/" aria-label="홈으로">←</a><h2>내 실습 기록</h2>' + topToolsHTML(true) + '</header>' +
      '<div class="card rec-hero" style="margin-top:6px">' +
        '<span class="rec-hero-art"><img class="rec-hero-img" src="assets/record.webp" alt="" width="640" height="480"></span>' +
        '<div class="rec-hero-txt"><div class="k">종합 숙련도</div><div class="rec-grade-label" id="record-grade">' + (om ? om.label : '아직 기록 없음') + '</div>' +
        '<div class="small muted">' + (d.overall === 'master' ? '대부분의 술기를 90점 이상으로 숙달했어요!' : d.overall === 'skilled' ? '10종 이상을 합격 수준으로 익혔어요.' : d.overall === 'familiar' ? '기본기를 익히는 중이에요. 계속 쌓아 보세요.' : d.overall === 'beginner' ? '첫 발걸음을 뗐어요. 체크리스트부터 차근차근!' : '학습을 시작하면 기록이 쌓여요.') + '</div></div>' +
      '</div>' +
      '<section class="stats" style="margin-top:10px" aria-label="학습 요약">' +
        '<div class="stat"><div class="k">합격 술기</div><div class="v">' + d.passedSkills + '<small>/' + ALL.length + '</small></div><div class="d">학습한 술기 ' + d.studied + '종</div></div>' +
        '<div class="stat"><div class="k">평균 최고 점수</div><div class="v">' + (d.avgBest != null ? d.avgBest + '<small>점</small>' : '–') + '</div><div class="d">총 합격 ' + d.passTotal + '회</div></div>' +
        '<div class="stat"><div class="k">연속 학습</div><div class="v">' + d.streak + '<small>일</small></div><div class="d">학습한 날 ' + d.dayCount + '일</div></div>' +
      '</section>' +
      osceRecordHTML() +
      '<div class="card" style="margin-top:12px" id="badge-card">' +
        '<div class="badge-head-row"><div class="hd"><h3>배지</h3><span class="small muted" id="badge-count">' + badgeOk + ' / ' + d.badges.length + ' 획득</span></div>' +
          '<div class="badge-toggle" role="tablist" aria-label="배지 보기">' +
            '<button class="' + (ui.badgeView !== 'all' ? 'on' : '') + '" data-act="badge-view" data-v="done" id="badge-view-done" role="tab" aria-selected="' + (ui.badgeView !== 'all') + '">달성함 ' + badgeOk + '</button>' +
            '<button class="' + (ui.badgeView === 'all' ? 'on' : '') + '" data-act="badge-view" data-v="all" id="badge-view-all" role="tab" aria-selected="' + (ui.badgeView === 'all') + '">전체 보기 ' + d.badges.length + '</button>' +
          '</div></div>' +
        (function () {
          var shown = d.badges.filter(function (b) { return ui.badgeView === 'all' || b.ok; });
          if (!shown.length) return '<div class="badge-empty" id="badge-empty">아직 달성한 배지가 없어요. <b>전체 보기</b>에서 50종 배지를 확인하고 하나씩 달성해 보세요!</div>';
          return '<div class="badge-groups" id="badge-grid">' + BADGE_CATS.map(function (c) {
            var list = shown.filter(function (b) { return b.cat === c[0]; });
            if (!list.length) return '';
            var okN = list.filter(function (b) { return b.ok; }).length;
            return '<section class="badge-cat" data-badge-cat="' + c[0] + '">' +
              '<div class="badge-cat-hd"><b>' + esc(c[1]) + '</b><span>' + okN + ' / ' + list.length + '</span></div>' +
              '<div class="badge-grid">' + list.map(function (b) {
                return '<div class="badge-item' + (b.ok ? ' on' : '') + '" data-badge="' + esc(b.id) + '" aria-label="' + esc(b.name) + (b.ok ? ' 획득' : ' 미획득') + '"><span class="bi" aria-hidden="true">' + b.icon + '</span><span class="bn">' + esc(b.name) + '</span><span class="bd">' + esc(b.desc) + '</span></div>';
              }).join('') + '</div></section>';
          }).join('') + '</div>';
        })() +
      '</div>' +
      '<div class="card" style="margin-top:12px">' +
        '<div class="hd"><h3>술기별 기록</h3><span class="small muted">' + ALL.length + '종 · 번호순</span></div>' +
        '<div class="rec-list">' + d.rows.map(function (r) {
          var gm = r.grade ? GRADE_META[r.grade] : null;
          var parts = [];
          if (r.timerBest != null) parts.push('실기 ' + r.timerBest);
          if (r.simBest != null) parts.push('시뮬 ' + r.simBest);
          if (r.labBest != null) parts.push('트레이 ' + r.labBest);
          if (r.quizBest != null) parts.push('순서퀴즈 ' + r.quizBest);
          return '<a class="rec-row' + (r.sk.extra ? ' extra' : '') + '" href="#/s/' + r.sk.id + '/tasks">' +
            '<span class="rec-num">' + (r.sk.extra ? '확장' : pad2(r.sk.id)) + '</span>' +
            '<span class="rec-main"><span class="rec-name">' + esc(r.sk.name) + '</span>' +
              '<span class="rec-meta">' + (parts.length ? parts.join(' · ') : '기록 없음') + ' · 최단 ' + fmtTimeSec(r.bestTimeSec) + ' · 합격 ' + r.passCount + '회</span>' +
              '<span class="bar rec-bar"><i style="width:' + (r.best != null ? r.best : 0) + '%"></i></span>' +
            '</span>' +
            '<span class="grade-badge ' + (gm ? gm.cls : 'g-none') + '">' + (gm ? gm.label : '미학습') + '</span>' +
          '</a>';
        }).join('') + '</div>' +
      '</div>' +
      '</div>';
    return html;
  }

  /* ───────── v10.7 — 📱 홈 화면에 추가 (#/install): PWA(앱처럼 쓰기) 설치 안내 ───────── */
  function installPwaState() {
    var P = window.NS_PWA || null;
    var s = { supported: !!P, standalone: false, canInstall: false, installed: false, platform: 'galaxy' };
    try {
      if (P) {
        if (P.isStandalone) s.standalone = !!P.isStandalone();
        if (P.canInstall) s.canInstall = !!P.canInstall();
        if (P.isInstalled) s.installed = !!P.isInstalled();
        if (P.platform) s.platform = P.platform() === 'ios' ? 'ios' : 'galaxy';
      }
    } catch (e) {}
    return s;
  }
  function insSvg(inner, label, h) {
    return '<svg class="ins-svg" viewBox="0 0 320 ' + h + '" role="img" aria-label="' + esc(label) + '">' + inner + '</svg>';
  }
  function insLogo(x, y, size, clipId, r) {
    return '<clipPath id="' + clipId + '"><rect x="' + x + '" y="' + y + '" width="' + size + '" height="' + size + '" rx="' + r + '"/></clipPath>' +
      '<image href="assets/logo-maskable-192.png" x="' + x + '" y="' + y + '" width="' + size + '" height="' + size + '" clip-path="url(#' + clipId + ')" preserveAspectRatio="xMidYMid slice"/>';
  }
  function insIos1() {
    return '' +
      '<rect class="ins-bg" x="8" y="8" width="304" height="116" rx="20"/>' +
      '<rect class="ins-line" x="24" y="47" width="112" height="7" rx="3.5" opacity=".5"/>' +
      '<rect class="ins-line" x="24" y="60" width="78" height="7" rx="3.5" opacity=".35"/>' +
      '<rect class="ins-tag-bg" x="120" y="13" width="80" height="24" rx="12"/>' +
      '<text class="ins-tag-tx" x="160" y="29" text-anchor="middle">공유 버튼</text>' +
      '<path class="ins-hi-stroke" d="M160 40v26"/><path class="ins-hi-stroke" d="M155 61l5 5 5-5"/>' +
      '<rect class="ins-card" x="8" y="78" width="304" height="46" rx="16"/>' +
      '<g class="ins-stroke" opacity=".55">' +
        '<path d="M52 93l-7 8 7 8"/>' +
        '<path d="M268 93l7 8-7 8"/>' +
        '<rect x="98" y="95" width="14" height="12" rx="2.5"/>' +
        '<rect x="208" y="94" width="16" height="14" rx="2.5"/><path d="M212 94v-2.5h8V94"/>' +
      '</g>' +
      '<circle class="ins-tap" cx="160" cy="101" r="27"/>' +
      '<circle class="ins-ring" cx="160" cy="101" r="19"/>' +
      '<g class="ins-hi-stroke">' +
        '<path d="M160 89v15"/><path d="M153 95l7-7 7 7"/><path d="M151 101v9h18v-9"/>' +
      '</g>';
  }
  function insIos2() {
    return '' +
      '<rect class="ins-bg" x="8" y="8" width="304" height="184" rx="20"/>' +
      '<rect class="ins-line" x="24" y="18" width="96" height="6" rx="3" opacity=".45"/>' +
      '<rect class="ins-card" x="18" y="30" width="284" height="156" rx="20"/>' +
      '<rect class="ins-line" x="146" y="39" width="28" height="4" rx="2" opacity=".55"/>' +
      insLogo(32, 50, 32, 'insClipIos2', 9) +
      '<text class="ins-tx" x="74" y="64">Rnloom</text>' +
      '<text class="ins-tx2" x="74" y="79">rnloom.pages.dev</text>' +
      '<line class="ins-sep" x1="30" y1="89" x2="290" y2="89"/>' +
      '<g class="ins-stroke" opacity=".6"><rect x="40" y="98" width="11" height="13" rx="2.5"/><rect x="45" y="95" width="11" height="13" rx="2.5"/></g>' +
      '<text class="ins-tx2b" x="70" y="111">링크 복사</text>' +
      '<g class="ins-stroke" opacity=".6"><path d="M44 125l4 7 8 1-6 5.5 1.5 8-7.5-4-7.5 4 1.5-8-6-5.5 8-1z"/></g>' +
      '<text class="ins-tx2b" x="70" y="139">즐겨찾기 추가</text>' +
      '<rect class="ins-hi-soft ins-hi-border" x="26" y="152" width="268" height="30" rx="11"/>' +
      '<g class="ins-hi-stroke"><rect x="42" y="161" width="15" height="15" rx="4"/><path d="M49.5 165v7M46 168.5h7"/></g>' +
      '<text class="ins-tx-hi" x="70" y="172">홈 화면에 추가</text>' +
      '<circle class="ins-tap" cx="271" cy="167" r="14"/><circle class="ins-ring" cx="271" cy="167" r="8"/><circle class="ins-dot" cx="271" cy="167" r="3.5"/>';
  }
  function insIos3() {
    return '' +
      '<rect class="ins-bg" x="8" y="8" width="304" height="134" rx="20"/>' +
      '<rect class="ins-card" x="18" y="18" width="284" height="114" rx="18"/>' +
      '<text class="ins-tx2b" x="36" y="44">취소</text>' +
      '<text class="ins-tx-b" x="160" y="44" text-anchor="middle">홈 화면에 추가</text>' +
      '<rect class="ins-hi-soft ins-hi-border" x="250" y="27" width="52" height="26" rx="13"/>' +
      '<text class="ins-tx-hi" x="276" y="44" text-anchor="middle">추가</text>' +
      '<line class="ins-sep" x1="30" y1="60" x2="290" y2="60"/>' +
      insLogo(34, 72, 40, 'insClipIos3', 10) +
      '<text class="ins-tx-b" x="86" y="92">Rnloom</text>' +
      '<text class="ins-tx2" x="86" y="108">rnloom.pages.dev</text>';
  }
  function insGal1() {
    return '' +
      '<rect class="ins-bg" x="8" y="8" width="148" height="134" rx="18"/>' +
      '<text class="ins-tx-b" x="82" y="28" text-anchor="middle">Chrome</text>' +
      '<rect class="ins-card" x="18" y="38" width="128" height="28" rx="14"/>' +
      '<g class="ins-stroke" opacity=".55"><rect x="27" y="46" width="10" height="11" rx="2"/><path d="M30 46v-2.5a2 2 0 014 0V46"/></g>' +
      '<text class="ins-tx2" x="42" y="56" font-size="8.5">rnloom.pages.dev</text>' +
      '<circle class="ins-dot" cx="131" cy="45" r="2"/><circle class="ins-dot" cx="131" cy="52" r="2"/><circle class="ins-dot" cx="131" cy="59" r="2"/>' +
      '<circle class="ins-tap" cx="131" cy="52" r="17"/><circle class="ins-ring" cx="131" cy="52" r="12"/>' +
      '<text class="ins-tx-hi" x="82" y="96" text-anchor="middle" font-size="10.5">오른쪽 위 ⋮ 누르기</text>' +
      '<text class="ins-tx2" x="82" y="114" text-anchor="middle" font-size="10">주소창 오른쪽 메뉴</text>' +
      '<rect class="ins-bg" x="164" y="8" width="148" height="134" rx="18"/>' +
      '<text class="ins-tx-b" x="238" y="28" text-anchor="middle">삼성 인터넷</text>' +
      '<rect class="ins-card" x="176" y="38" width="124" height="28" rx="14"/>' +
      '<text class="ins-tx2" x="238" y="56" text-anchor="middle" font-size="8.5">rnloom.pages.dev</text>' +
      '<text class="ins-tx-hi" x="238" y="84" text-anchor="middle" font-size="10.5">하단 ≡ 누르기</text>' +
      '<rect class="ins-card" x="174" y="94" width="128" height="36" rx="12"/>' +
      '<g class="ins-stroke" opacity=".55"><path d="M188 105l-6 7 6 7"/><path d="M206 112l6-6 6 6v7h-12z"/><rect x="240" y="106" width="12" height="12" rx="2.5"/></g>' +
      '<circle class="ins-tap" cx="284" cy="112" r="17"/><circle class="ins-ring" cx="284" cy="112" r="12"/>' +
      '<g class="ins-hi-stroke"><path d="M276 105h16M276 112h16M276 119h16"/></g>';
  }
  function insGal2() {
    return '' +
      '<rect class="ins-bg" x="8" y="8" width="304" height="184" rx="20"/>' +
      '<rect class="ins-card" x="18" y="26" width="284" height="160" rx="20"/>' +
      '<rect class="ins-line" x="146" y="35" width="28" height="4" rx="2" opacity=".55"/>' +
      '<g class="ins-stroke" opacity=".6"><rect x="40" y="47" width="16" height="16" rx="4"/><path d="M48 51v8M44 55h8"/></g>' +
      '<text class="ins-tx2b" x="70" y="60">새 탭</text>' +
      '<g class="ins-stroke" opacity=".6"><path d="M42 78h12v16l-6-4-6 4z"/></g>' +
      '<text class="ins-tx2b" x="70" y="92">북마크에 추가</text>' +
      '<g class="ins-stroke" opacity=".6"><rect x="40" y="108" width="16" height="16" rx="4"/><path d="M48 112v8M44 116h8"/></g>' +
      '<text class="ins-tx2b" x="70" y="121">현재 페이지 추가</text>' +
      '<rect class="ins-hi-soft ins-hi-border" x="52" y="131" width="102" height="28" rx="14"/>' +
      '<text class="ins-tx-hi" x="103" y="149" text-anchor="middle">홈 화면</text>' +
      '<rect class="ins-card" x="162" y="131" width="96" height="28" rx="14"/>' +
      '<text class="ins-tx2b" x="210" y="149" text-anchor="middle">앱 설치</text>' +
      '<circle class="ins-tap" cx="270" cy="145" r="14"/><circle class="ins-ring" cx="270" cy="145" r="8"/><circle class="ins-dot" cx="270" cy="145" r="3.5"/>' +
      '<g class="ins-stroke" opacity=".6"><circle cx="48" cy="176" r="3"/><circle cx="58" cy="170" r="3"/><circle cx="58" cy="182" r="3"/><path d="M50 175l6-4M50 178l6 4"/></g>' +
      '<text class="ins-tx2b" x="70" y="181">공유</text>';
  }
  function insGal3() {
    return '' +
      '<rect class="ins-bg" x="8" y="8" width="304" height="144" rx="20"/>' +
      '<rect class="ins-card" x="24" y="16" width="272" height="128" rx="22"/>' +
      '<text class="ins-tx-b" x="160" y="43" text-anchor="middle">홈 화면에 추가</text>' +
      insLogo(44, 58, 44, 'insClipGal3', 12) +
      '<text class="ins-tx-b" x="102" y="79">Rnloom</text>' +
      '<text class="ins-tx2" x="102" y="96">rnloom.pages.dev</text>' +
      '<text class="ins-tx2b" x="112" y="131" text-anchor="middle">취소</text>' +
      '<rect class="ins-hi-border" x="178" y="106" width="100" height="36" rx="18" fill="none"/>' +
      '<rect class="ins-hi-fill" x="185" y="113" width="86" height="28" rx="14"/>' +
      '<text class="ins-tag-tx" x="228" y="131.5" text-anchor="middle">추가 · 설치</text>' +
      '<circle class="ins-tap" cx="268" cy="97" r="14"/><circle class="ins-ring" cx="268" cy="97" r="8"/><circle class="ins-dot" cx="268" cy="97" r="3.5"/>';
  }
  function insHomeGrid() {
    return '' +
      '<rect class="ins-tile" x="34" y="8" width="56" height="56" rx="15"/>' +
      '<rect class="ins-line" x="50" y="74" width="24" height="5" rx="2.5" opacity=".5"/>' +
      '<rect class="ins-tile" x="132" y="8" width="56" height="56" rx="15"/>' +
      insLogo(136, 12, 48, 'insClipHome', 12) +
      '<rect class="ins-hi-border" x="127" y="3" width="66" height="66" rx="19" fill="none"/>' +
      '<text class="ins-tx-b" x="160" y="80" text-anchor="middle">Rnloom</text>' +
      '<rect class="ins-tile" x="230" y="8" width="56" height="56" rx="15"/>' +
      '<rect class="ins-line" x="246" y="74" width="24" height="5" rx="2.5" opacity=".5"/>' +
      '<circle class="ins-tap" cx="188" cy="18" r="15"/><circle class="ins-ring" cx="188" cy="18" r="9"/><circle class="ins-dot" cx="188" cy="18" r="3.5"/>';
  }
  function installStepHTML(n, title, desc, art) {
    return '<li class="inst-step">' +
      '<div class="inst-step-hd"><span class="inst-num" aria-hidden="true">' + n + '</span><h4>' + title + '</h4></div>' +
      '<p class="inst-desc">' + desc + '</p>' +
      '<figure class="inst-art">' + art + '</figure>' +
    '</li>';
  }
  function installHTML() {
    var st = installPwaState();
    var tab = (ui.installTab === 'ios' || ui.installTab === 'galaxy') ? ui.installTab : (st.platform === 'ios' ? 'ios' : 'galaxy');
    function tabBtn(t, emoji, label, sub) {
      var on = tab === t;
      return '<button type="button" class="inst-tab inst-tab-' + t + (on ? ' on' : '') + '" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" aria-controls="install-guide-' + t + '" id="install-tab-' + t + '" data-act="install-tab" data-t="' + t + '">' +
        '<span class="inst-tab-main"><span aria-hidden="true">' + emoji + '</span> ' + label + '</span>' +
        '<span class="inst-tab-sub">' + sub + '</span></button>';
    }
    var iosSteps =
      installStepHTML(1, '하단 중앙 <em>공유</em> 버튼 누르기', 'Safari 아래쪽 가운데의 <b>공유(□↑)</b> 버튼을 눌러요.', insSvg(insIos1(), 'Safari 하단 중앙의 공유 버튼 위치', 132)) +
      installStepHTML(2, '<em>홈 화면에 추가</em> 선택', '공유 시트를 아래로 내려 <b>홈 화면에 추가</b>를 눌러요.', insSvg(insIos2(), '공유 시트에서 홈 화면에 추가 선택', 200)) +
      installStepHTML(3, '오른쪽 위 <em>추가</em> 누르기', '이름이 <b>Rnloom</b>으로 채워져 있어요. 오른쪽 위 <b>추가</b>를 누르면 끝!', insSvg(insIos3(), '홈 화면에 추가 확인 창에서 추가 누르기', 150));
    var galSteps =
      installStepHTML(1, '브라우저 <em>메뉴</em> 누르기', 'Chrome은 오른쪽 위 <b>⋮</b>, 삼성 인터넷은 아래쪽 <b>≡</b> 메뉴를 눌러요.', insSvg(insGal1(), 'Chrome 오른쪽 위 메뉴와 삼성 인터넷 하단 메뉴 위치', 150)) +
      installStepHTML(2, '<em>현재 페이지 추가 → 홈 화면</em>', '메뉴에서 <b>현재 페이지 추가 → 홈 화면</b>(또는 <b>앱 설치</b>)을 선택해요.', insSvg(insGal2(), '브라우저 메뉴에서 홈 화면 항목 선택', 200)) +
      installStepHTML(3, '<em>추가 · 설치</em> 누르기', '이름이 <b>Rnloom</b>으로 채워져 있어요. <b>추가</b>(또는 <b>설치</b>)를 누르면 끝!', insSvg(insGal3(), '홈 화면에 추가 확인 창에서 추가 설치 누르기', 160));
    var heroStatus;
    if (st.canInstall) {
      heroStatus = '<button type="button" class="btn primary block inst-now" data-act="install-now" id="install-now">📲 지금 바로 앱 설치하기</button>' +
        '<p class="inst-note small muted" id="install-now-note">버튼을 누르면 브라우저의 설치 창이 열려요.</p>';
    } else if (st.standalone) {
      heroStatus = '<div class="inst-state on" id="install-state">✅ 지금 홈 화면 앱(전체 화면)으로 실행 중이에요.</div>';
    } else if (st.installed) {
      heroStatus = '<div class="inst-state on" id="install-state">✅ 설치가 완료됐어요. 홈 화면의 Rnloom 아이콘을 눌러 열어 보세요.</div>';
    } else {
      heroStatus = '<p class="inst-note small muted" id="install-now-note">Chrome·삼성 인터넷에서 설치를 지원하면 <b>📲 지금 바로 앱 설치하기</b> 버튼이 여기에 나타나요. 아이폰(Safari)은 아래 3단계만 따라 하면 돼요.</p>';
    }
    var msg = ui.installMsg ? '<p class="inst-msg" id="install-msg" role="status">' + esc(ui.installMsg) + '</p>' : '';
    return topNavHTML('') +
      '<div class="page settings-page install-page" id="install-page">' +
        '<header class="skill-top"><a class="icon-btn back" href="#/settings" aria-label="설정으로">←</a><h2>홈 화면에 추가</h2><span class="top-space"></span></header>' +
        '<section class="card inst-hero" id="install-hero">' +
          '<div class="inst-hero-top">' +
            '<span class="inst-appic"><img src="assets/logo-192.png" alt="Rnloom 앱 아이콘" width="68" height="68"></span>' +
            '<div class="inst-hero-tx">' +
              '<span class="inst-kicker">Rnloom · 앱처럼 쓰기</span>' +
              '<h3>홈 화면에 추가하면<br>주소창 없는 앱처럼 열려요</h3>' +
              '<p>홈 화면의 <b>Rnloom</b> 아이콘만 누르면 전체 화면으로 바로 시작돼요.</p>' +
            '</div>' +
          '</div>' +
          heroStatus + msg +
        '</section>' +
        '<section class="card inst-guide-card" id="install-guide-card">' +
          '<div class="inst-tabs" role="tablist" aria-label="기기별 홈 화면 추가 방법">' +
            tabBtn('ios', '🍎', '아이폰', 'Safari') +
            tabBtn('galaxy', '🤖', '갤럭시', 'Chrome · 삼성 인터넷') +
          '</div>' +
          '<div class="inst-pane" role="tabpanel" id="install-guide-ios" aria-labelledby="install-tab-ios"' + (tab === 'ios' ? '' : ' hidden') + '>' +
            '<div class="inst-pane-hd"><b>🍎 아이폰 (Safari)</b><span>3단계면 끝나요</span></div>' +
            '<ol class="inst-steps">' + iosSteps + '</ol>' +
            '<p class="inst-tip">💡 카카오톡·인스타그램 안에서 열었다면 먼저 <b>Safari로 열기</b>를 눌러 주세요. Safari에서만 홈 화면 추가 메뉴가 보여요.</p>' +
          '</div>' +
          '<div class="inst-pane" role="tabpanel" id="install-guide-galaxy" aria-labelledby="install-tab-galaxy"' + (tab === 'galaxy' ? '' : ' hidden') + '>' +
            '<div class="inst-pane-hd"><b>🤖 갤럭시 (Chrome · 삼성 인터넷)</b><span>3단계면 끝나요</span></div>' +
            '<ol class="inst-steps">' + galSteps + '</ol>' +
            '<p class="inst-tip">💡 위쪽에 <b>📲 지금 바로 앱 설치하기</b> 버튼이 보이면 그 버튼 하나로 바로 설치할 수 있어요.</p>' +
          '</div>' +
        '</section>' +
        '<section class="card inst-benefits" id="install-benefits">' +
          '<div class="set-card-hd"><h3>설치하면 달라지는 점</h3><span class="small muted">아이콘 · 전체 화면</span></div>' +
          '<figure class="inst-home-art">' + insSvg(insHomeGrid(), '홈 화면에 생긴 Rnloom 아이콘', 92) + '</figure>' +
          '<ul class="inst-benefit-list">' +
            '<li><span class="ib-ic" aria-hidden="true">🖥️</span><span class="ib-tx"><b>주소창 없는 전체 화면</b><small>브라우저 주소창과 툴바 없이 화면을 꽉 채워 연습해요.</small></span></li>' +
            '<li><span class="ib-ic" aria-hidden="true">⚡</span><span class="ib-tx"><b>아이콘만 누르면 바로 실행</b><small>홈 화면의 Rnloom 아이콘으로 앱처럼 바로 열려요.</small></span></li>' +
            '<li><span class="ib-ic" aria-hidden="true">📶</span><span class="ib-tx"><b>더 빠른 다음 실행</b><small>자주 쓰는 화면을 기기에 저장해 두어 다음에 더 빠르게 열려요.</small></span></li>' +
          '</ul>' +
        '</section>' +
        '<details class="footnote"><summary>설치가 안 될 때 · 참고</summary><div class="body">' +
          '<p>홈 화면 추가 메뉴는 <b>Safari(아이폰)</b>, <b>Chrome·삼성 인터넷(갤럭시)</b>에서 보여요. 카카오톡·인스타그램 같은 앱 안의 브라우저에서는 메뉴가 없어요.</p>' +
          '<p>이미 홈 화면에 아이콘이 있다면 삭제 후 다시 추가하면 최신 버전으로 다시 받아요. 로그인·학습 기록은 계정에 저장되어 있어 그대로 이어져요.</p>' +
          '<p>오프라인에서는 기본 화면만 열려요. 로그인·학습 기록 동기화·커뮤니티는 인터넷 연결이 필요해요.</p>' +
        '</div></details>' +
        '<p class="set-foot small muted">Rnloom (알엔룸) · v2.61.0 · Nursing Skills &amp; OSCE Studio</p>' +
      '</div>';
  }

  /* ───────── v10.1 — 내 정보(#/profile) · 설정(#/settings) 전용 탭 ───────── */
  function profileHTML() {
    return topNavHTML('') +
      '<div class="page record-page profile-page" id="profile-page">' +
        '<header class="skill-top"><a class="icon-btn back" href="#/" aria-label="홈으로">←</a><h2>내 정보</h2><span class="top-space"></span></header>' +
        (AUTH ? AUTH.renderAccount() : '') +
        (AUTH ? AUTH.accountModalHTML(ui.accountModal) : '') +
      '</div>';
  }
  function settingsHTML() {
    return topNavHTML('') +
      '<div class="page settings-page" id="settings-page">' +
        '<header class="skill-top"><a class="icon-btn back" href="#/" aria-label="홈으로">←</a><h2>설정</h2><span class="top-space"></span></header>' +
        '<section class="card set-card" id="settings-theme-card">' +
          '<div class="set-card-hd"><h3>화면 테마</h3><span class="small muted">라이트 · 다크 · 시스템 자동</span></div>' +
          '<p class="small muted set-desc">원하는 화면 테마를 고르면 이 기기에 저장되고 앱 전체 화면에 바로 적용돼요. <b>시스템 자동</b>은 기기의 라이트·다크 설정을 따라가요.</p>' +
          themeSegHTML('wide') +
        '</section>' +
        '<section class="set-list" aria-label="설정 목록">' +
          (function () {
            var m = effectiveMode();
            return '<button type="button" class="set-row set-row-mode" id="set-mode-toggle" data-act="mode-toggle"><span class="set-ic" aria-hidden="true">' + (m === 'nurse' ? '🩺' : '🎓') + '</span><span class="set-tx"><b>🎓 학생 모드 ↔ 🩺 간호사 모드 전환</b><small>현재: ' + (m === 'nurse' ? '현직 간호사 실무 모드' : '학생 모드') + ' · 누르면 ' + (m === 'nurse' ? '학생 모드' : '간호사 모드') + '로 전환해요</small></span><span class="set-mode-pill' + (m === 'nurse' ? ' nurse' : '') + '">' + (m === 'nurse' ? '간호사' : '학생') + '</span><span class="set-go" aria-hidden="true">→</span></button>';
          })() +
          '<a class="set-row" href="#/jobs" id="set-jobs"><span class="set-ic" aria-hidden="true">🏥</span><span class="set-tx"><b>병원 채용공고 · 관심 지역 알람</b><small>공공병원·국립대병원·보훈·적십자병원 간호직 공고를 지역별로 확인하고 알림 받기</small></span><span class="jobs-badge" data-jobs-badge hidden></span><span class="set-go" aria-hidden="true">→</span></a>' +
          '<a class="set-row set-row-install" href="#/install" id="set-install"><span class="set-ic set-ic-install" aria-hidden="true">📱</span><span class="set-tx"><b>홈 화면에 추가 (앱처럼 쓰기)</b><small>아이폰·갤럭시 홈 화면에 추가해 주소창 없는 전체 화면 앱처럼 실행</small></span><span class="set-go" aria-hidden="true">→</span></a>' +
          '<a class="set-row" href="#/profile" id="set-profile"><span class="set-ic" aria-hidden="true">👤</span><span class="set-tx"><b>내 정보 관리</b><small>프로필 사진 · 이름 · 학교 · 학년 · 수요조사 정보 · 로그아웃/탈퇴</small></span><span class="set-go" aria-hidden="true">→</span></a>' +
          '<a class="set-row" href="#/grades" id="set-grades"><span class="set-ic" aria-hidden="true">🎓</span><span class="set-tx"><b>학년별 진도 설정</b><small>1·2·3·4학년에 배울 술기를 정리해 홈 퀵바로 모아 보기</small></span><span class="set-go" aria-hidden="true">→</span></a>' +
          '<a class="set-row" href="#/hours" id="set-hours"><span class="set-ic" aria-hidden="true">⏱</span><span class="set-tx"><b>이수시간 · 졸업기준</b><small>임상실습 1,080시간 카운터 · 봉사시간 기록 · 학교별 기준</small></span><span class="set-go" aria-hidden="true">→</span></a>' +
          '<a class="set-row" href="#/tutorial" id="set-tutorial"><span class="set-ic" aria-hidden="true">📖</span><span class="set-tx"><b>사용법 튜토리얼 · 도움말</b><small>실제 화면 캡처로 사이트 사용법을 한눈에</small></span><span class="set-go" aria-hidden="true">→</span></a>' +
          '<a class="set-row" href="#/contact" id="set-contact"><span class="set-ic" aria-hidden="true">🤝</span><span class="set-tx"><b>비즈니스 · 제휴 문의</b><small>대학·학과 도입, 기관 협업, 광고·제휴 문의 (일반 불편·기능 건의는 건의 탭)</small></span><span class="set-go" aria-hidden="true">→</span></a>' +
        '</section>' +
        '<p class="set-foot small muted">Rnloom (알엔룸) · Nursing Skills &amp; OSCE Studio</p>' +
      '</div>';
  }

  /* ───────── v10.5 — 비즈니스 · 제휴 문의(#/contact): 사이트에서 바로 발송(POST /api/contact) ───────── */
  function contactDefaultEmail() {
    var u = (AUTH && AUTH.sessionUser && AUTH.sessionUser()) || {};
    return String(u.email || '').trim();
  }
  function contactEndpoint() {
    try {
      var hn = String(location.hostname || '');
      if (location.protocol === 'file:' || /github\.io$/i.test(hn)) return 'https://rnloom.pages.dev/api/contact';
    } catch (e) {}
    return '/api/contact';
  }
  function contactHTML() {
    var c = ui.contact || (ui.contact = { title: '', email: null, message: '', website: '', busy: false, err: '', ok: '' });
    if (c.email === null || c.email === undefined) c.email = contactDefaultEmail();
    return topNavHTML('') +
      '<div class="page settings-page contact-page" id="contact-page">' +
        '<header class="skill-top"><a class="icon-btn back" href="#/settings" aria-label="설정으로">←</a><h2>비즈니스 · 제휴 문의</h2>' + topToolsHTML(true) + '</header>' +
        '<section class="card contact-card" id="contact-card">' +
          '<div class="set-card-hd"><h3>🤝 비즈니스 · 제휴 문의</h3><span class="small muted">Rnloom 운영진에게 바로 전달돼요</span></div>' +
          '<p class="small muted set-desc">대학·간호학과 도입 상담, 기관·병원 협업, 광고·제휴 제안을 적어 보내 주세요. <b>보내기</b>를 누르면 사이트에서 바로 발송되며, 회신받을 이메일로 운영진이 답변드려요.</p>' +
          '<div class="contact-form">' +
            '<label class="cm-field"><span>제목</span><input id="contact-title" data-contact="title" type="text" maxlength="100" autocomplete="off" placeholder="예: 간호학과 도입 상담 / 광고·제휴 제안" value="' + esc(c.title || '') + '"></label>' +
            '<label class="cm-field"><span>회신받을 이메일</span><input id="contact-email" data-contact="email" type="email" inputmode="email" maxlength="254" autocomplete="email" placeholder="name@example.com" value="' + esc(c.email || '') + '"></label>' +
            '<label class="cm-field"><span>문의 내용</span><textarea id="contact-message" data-contact="message" rows="6" maxlength="3000" placeholder="도입 규모·협업 내용·제휴 조건 등 문의 내용을 자세히 적어 주세요.">' + esc(c.message || '') + '</textarea></label>' +
            '<input type="text" id="contact-website" data-contact="website" class="contact-hp" tabindex="-1" autocomplete="off" aria-hidden="true" value="">' +
            '<p class="cm-msg err" id="contact-msg" role="alert"' + (c.err ? '' : ' hidden') + '>' + esc(c.err || '') + '</p>' +
            (c.ok ? '<p class="cm-msg ok" id="contact-ok" role="status">' + esc(c.ok) + '</p>' : '') +
            '<button type="button" class="btn primary block contact-send" data-act="contact-send" id="contact-send"' + (c.busy ? ' disabled' : '') + '>' + (c.busy ? '보내는 중…' : '보내기') + '</button>' +
          '</div>' +
        '</section>' +
        '<a class="contact-feedback-link card" href="#/feedback" id="contact-feedback-link"><span class="set-ic" aria-hidden="true">💬</span><span class="set-tx"><b>일반 불편 · 버그 · 기능 건의는 건의 탭으로</b><small>사이트 이용 중 불편한 점이나 원하는 기능은 건의 탭에서 남겨 주세요. 처리 현황과 공식 답변도 확인할 수 있어요.</small></span><span class="set-go" aria-hidden="true">→</span></a>' +
        '<p class="set-foot small muted">문의 내용은 운영진 메일로만 전달되며 사이트에는 공개되지 않아요.</p>' +
      '</div>';
  }
  function contactValidate() {
    var c = ui.contact || {};
    var t = String(c.title || '').trim(), e = String(c.email || '').trim(), m = String(c.message || '').trim();
    if (t.length < 2) return '문의 제목을 2자 이상 입력해 주세요.';
    if (t.length > 100) return '문의 제목은 100자 이하로 입력해 주세요.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) return '회신받을 이메일 형식을 확인해 주세요.';
    if (m.length < 2) return '문의 내용을 2자 이상 입력해 주세요.';
    if (m.length > 3000) return '문의 내용은 3000자 이하로 입력해 주세요.';
    if (window.NS_PROFANITY) { var pc = window.NS_PROFANITY.check(t + ' ' + m); if (!pc.ok) return pc.message; }
    return '';
  }
  function rerenderContact() {
    if (route().view !== 'contact') return;
    var y = window.scrollY;
    lastKey = ''; /* 강제 재렌더 */
    render();
    window.scrollTo(0, y);
  }
  function contactSend() {
    var c = ui.contact; if (!c || c.busy) return;
    var err = contactValidate();
    if (err) { c.err = err; c.ok = ''; rerenderContact(); return; }
    c.busy = true; c.err = ''; c.ok = '';
    rerenderContact();
    var payload = { title: String(c.title || '').trim(), email: String(c.email || '').trim(), message: String(c.message || '').trim(), website: c.website || '' };
    fetch(contactEndpoint(), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(function (res) { return res.json().catch(function () { return {}; }).then(function (d) { return { status: res.status, d: d || {} }; }); })
      .then(function (r) {
        c.busy = false;
        if (r.status === 200 && r.d && r.d.ok) {
          c.ok = '비즈니스 · 제휴 문의를 보냈어요. 회신받을 이메일로 답변드릴게요.'; c.err = ''; c.title = ''; c.message = '';
        } else {
          c.err = (r.d && r.d.error) || ('문의를 보내지 못했어요. (' + r.status + ')'); c.ok = '';
        }
        rerenderContact();
      })
      .catch(function () { c.busy = false; c.err = '서버에 연결하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.'; c.ok = ''; rerenderContact(); });
  }

  /* ───────── v1.0.0 ⑤ 간호조무사 국가시험 준비 모듈 (lpn-data.js) ───────── */
  var LPN_CIRCLE = ['①', '②', '③', '④', '⑤'];
  /* 국시 문항 오답 선지별 감별 해설(qa-deep-lpn.js / qa-deep-rn.js → q.wx) */
  function qaWxHTML(q, picked) {
    if (!q || !Array.isArray(q.wx) || q.wx.length !== 5) return '';
    var rows = q.wx.map(function (w, i) {
      var cls = i === q.a ? 'wx-ok' : (picked != null && i === picked ? 'wx-wrong' : '');
      return '<li class="' + cls + '"><b>' + LPN_CIRCLE[i] + '</b> ' + esc(w) + '</li>';
    }).join('');
    return '<details class="wx-box"' + (picked != null && picked !== q.a ? ' open' : '') + '><summary>📌 선지별 감별 포인트 (정답 근거·오답 이유)</summary><ul class="wx-list">' + rows + '</ul></details>';
  }
  function modeSwitchHTML(active) {
    var tabs = [['skills', '#/', '핵심기본간호술'], ['rn', '#/rn', '간호사 국시'], ['lpn', '#/lpn', '간호조무사 국시']];
    return '<div class="mode-switch" role="tablist" aria-label="학습 모드 전환" data-active="' + active + '">' +
      '<span class="ms-thumb" aria-hidden="true"></span>' +
      tabs.map(function (t) {
        var on = active === t[0];
        return '<a class="ms-link' + (on ? ' on' : '') + '" href="' + t[1] + '" role="tab" aria-selected="' + on + '" data-mode="' + t[0] + '" id="ms-' + t[0] + '">' + t[2] + '</a>';
      }).join('') + '</div>';
  }
  function lpnSubjectMeta(id) {
    var arr = (LPN && LPN.guide && LPN.guide.subjects) || [];
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return { id: id, name: '오답 모아 풀기', short: '오답', count: 0, min: 0, note: '' };
  }
  function lpnBank(id) {
    if (!LPN || !LPN.bank) return [];
    return (LPN.bank[id] || []).map(function (q, i) { return { q: q, i: i, s: id }; });
  }
  function lpnWrong() {
    var o = store.get('lpn.wrong', {});
    return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
  }
  function lpnSaveWrong(o) {
    if (Object.keys(o).length) store.set('lpn.wrong', o); else store.del('lpn.wrong');
    if (AUTH) AUTH.scheduleSync();
  }
  function lpnWrongKey(s, i) { return s + ':' + i; }
  function lpnWrongRecord(s, i, picked) {
    var w = lpnWrong(); var k = lpnWrongKey(s, i);
    var prev = w[k] || { s: s, i: i, wrongCount: 0 };
    w[k] = { s: s, i: i, picked: picked, wrongCount: (prev.wrongCount || 0) + 1, at: Date.now() };
    lpnSaveWrong(w);
  }
  function lpnWrongRemove(k) {
    var w = lpnWrong();
    if (w[k]) { delete w[k]; lpnSaveWrong(w); return true; }
    return false;
  }
  function lpnWrongCount(s) {
    var w = lpnWrong();
    if (!s || s === 'all') return Object.keys(w).length;
    return Object.keys(w).filter(function (k) { return w[k].s === s; }).length;
  }
  /* ───────── v1.0.0 ⑥ 간호학과 이수시간 · 졸업기준 · 봉사시간 트래커 (#/hours) ───────── */
  function paceSegHTML(mode) {
    return '<div class="pace-seg" role="tablist" aria-label="이수시간 입력 방식">' +
      '<button type="button" class="pace-seg-btn' + (mode === 'auto' ? ' on' : '') + '" role="tab" aria-selected="' + (mode === 'auto') + '" data-act="hours-pace-mode" data-mode="auto" id="pace-mode-auto">⏱ 실시간 자동</button>' +
      '<button type="button" class="pace-seg-btn' + (mode === 'manual' ? ' on' : '') + '" role="tab" aria-selected="' + (mode === 'manual') + '" data-act="hours-pace-mode" data-mode="manual" id="pace-mode-manual">📝 수동 기록</button>' +
    '</div>';
  }
  function paceEnrollHTML(pace, m) {
    var en = m.enroll || '';
    var gr = m.grad || '';
    return '<div class="pace-enroll" id="pace-enroll-box">' +
      '<div class="pace-ym-grid">' +
        '<label class="gate-field pace-ym"><span>🎒 입학년월</span><input id="pace-enroll" type="month" inputmode="numeric" min="1990-01" max="2040-12" placeholder="YYYY-MM" value="' + esc(en) + '" aria-label="입학년월" autocomplete="off"></label>' +
        '<span class="pace-ym-arrow" aria-hidden="true">→</span>' +
        '<label class="gate-field pace-ym"><span>🎓 졸업년월</span><input id="pace-grad" type="month" inputmode="numeric" min="1990-01" max="2040-12" placeholder="YYYY-MM" value="' + esc(gr) + '" aria-label="졸업년월" autocomplete="off"></label>' +
      '</div>' +
      '<p class="pace-enroll-note' + (m.configured ? ' on' : '') + '" id="pace-enroll-note">' + esc(paceEnrollNoteText(m)) + '</p>' +
      '<p class="pace-fixed-target" id="pace-target-note"><span>목표 총 시간</span><b>1,080시간</b><small>전국 간호학과 공통 고정</small></p>' +
    '</div>';
  }
  function paceSettingsHTML(pace, m) {
    var prior = pace ? pace.prior : 0;
    var inc = pace ? pace.includeEntries : false;
    return '<details class="pace-set" id="pace-set"' + (ui.paceSetOpen ? ' open' : '') + '>' +
      '<summary class="pace-set-sum">⚙️ 세부 설정 · 기이수 시간 · 날짜별 기록 합산</summary>' +
      '<div class="pace-form">' +
        '<div class="pace-grid">' +
          '<label class="gate-field"><span>기이수 시간 (h)</span><input id="pace-prior" type="number" inputmode="decimal" min="0" max="1080" step="0.1" placeholder="예: 0" value="' + esc(prior ? String(prior) : '') + '" aria-label="기이수 시간"></label>' +
        '</div>' +
        '<label class="pace-check"><input id="pace-entries" type="checkbox"' + (inc ? ' checked' : '') + '><span>날짜별 임상실습 기록도 함께 합산 <b id="pace-entries-sum">' + esc(fmtHours(m.entriesSum)) + '</b></span></label>' +
        '<p class="small muted pace-help">기이수 시간은 입학 후 지금까지 이미 채운 실습 시간(예: 이전 학기 실습)이에요. 입학년월 1일 ~ 졸업년월 말일 전체 재학 기간에 맞춰, 1,080시간 중 남은 시간이 현재 시각에 맞춰 1초마다 자동으로 쌓여요.</p>' +
        '<div class="pace-actions">' +
          '<button type="button" class="btn primary block sm" data-act="hours-pace-save" id="hours-pace-save">세부 설정 저장</button>' +
          (pace ? '<button type="button" class="btn sm ghost" data-act="hours-pace-reset" id="hours-pace-reset">설정 지우기</button>' : '') +
        '</div>' +
      '</div>' +
    '</details>';
  }
  function hoursPaceHTML() {
    var pace = readPace();
    var m = paceCompute();
    var mode = pace ? pace.mode : 'auto';
    var stats = '<div class="pace-stats">' +
      '<div class="pace-stat"><span class="k">누적 이수 시간</span><b id="pace-earned">' + esc(paceEarnedText(m)) + '</b><small id="pace-earned-sub">' + esc(paceEarnedSub(m)) + '</small></div>' +
      '<div class="pace-stat"><span class="k">남은 시간</span><b id="pace-remain">' + esc(paceRemainText(m)) + '</b><small id="pace-remain-sub">1,080시간까지</small></div>' +
      '<div class="pace-stat"><span class="k">졸업 D-Day</span><b id="pace-dday">' + esc(m.configured ? m.ddayText : '–') + '</b><small id="pace-dday-sub">' + esc(m.configured ? (paceDateLabel(m.end) + ' 졸업') : '졸업년월 설정 전') + '</small></div>' +
    '</div>';
    var hero = '<div class="pace-hero" id="pace-hero">' +
      '<div class="pace-pct-row"><span class="pace-pct" id="pace-pct">' + esc(m.pctText) + '</span><span class="pace-pct-sign">%</span></div>' +
      '<p class="pace-sub" id="pace-sub">' + esc(paceHeroSub(m)) + '</p>' +
      '<div class="pace-bar" id="pace-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + (Math.round(m.pct * 100) / 100) + '" aria-label="임상실습 이수 진행률"><i id="pace-bar-fill" style="width:' + m.pct.toFixed(4) + '%"></i></div>' +
      stats +
    '</div>';
    var manualNote = '<div class="pace-manual-note" id="pace-manual-note"><b>수동 기록 모드</b><p>아래 <b>날짜별 직접 기록</b>에서 임상실습·봉사시간을 직접 추가하면 합산돼요. 입학년월·졸업년월 기반 실시간 카운터로 돌아가려면 <b>실시간 자동</b>을 누르세요.</p></div>';
    return '<section class="card pace-card" id="hours-pace-card" data-mode="' + mode + '">' +
      '<div class="pace-head">' +
        '<div class="pace-head-t"><p class="pace-kicker">⏱ 실시간 이수시간 카운터</p><h3>임상실습 진행률</h3></div>' +
        paceSegHTML(mode) +
      '</div>' +
      (mode === 'manual' ? manualNote : (hero + paceEnrollHTML(pace, m) + paceSettingsHTML(pace, m))) +
    '</section>';
  }
  function paceDomSet(id, text) { var el = document.getElementById(id); if (el) el.textContent = text; }
  function updatePaceDom() {
    if (!document.getElementById('hours-pace-card')) { stopPaceTicker(); return; }
    var m = paceCompute();
    if (!m.configured || m.mode === 'manual') return;
    paceDomSet('pace-pct', m.pctText);
    var fill = document.getElementById('pace-bar-fill'); if (fill) fill.style.width = m.pct.toFixed(4) + '%';
    var bar = document.getElementById('pace-bar'); if (bar) bar.setAttribute('aria-valuenow', String(Math.round(m.pct * 100) / 100));
    paceDomSet('pace-earned', paceEarnedText(m));
    paceDomSet('pace-earned-sub', paceEarnedSub(m));
    paceDomSet('pace-remain', paceRemainText(m));
    paceDomSet('pace-dday', m.ddayText);
  }
  var paceTimerId = null;
  function stopPaceTicker() { if (paceTimerId) { clearInterval(paceTimerId); paceTimerId = null; } }
  function syncPaceTicker() {
    var on = route().view === 'hours';
    if (on) { var m = paceCompute(); on = m.configured && m.mode === 'auto'; }
    if (!on) { stopPaceTicker(); return; }
    updatePaceDom();
    if (!paceTimerId) paceTimerId = setInterval(updatePaceDom, 1000);
  }
  function hoursSchoolHTML() {
    var p = currentProfile();
    var s = schoolObj();
    var t = effectiveTargets();
    var curId = p.school_id || '';
    var curName = p.school_id === 'other' ? (p.school_name || '') : (s ? s.name : '');
    var crit = readCriteria();
    var srcLabel = t.source === 'custom' ? '직접 설정 기준' : (t.source === 'school' ? '학교 기준 적용' : '전국 공통 기준');
    var who = s ? s.name : (p.school_id === 'other' ? (p.school_name || '기타 (직접 입력)') : '학교 미선택');
    var tgtLine = '임상실습 ' + NURSING_CLINICAL_HOURS + 'h (전국 공통) · 봉사 ' + fmtHours(t.volunteer) + ' · 핵심술기 ' + t.coreSkillPass + '점';
    return '<section class="card hours-card" id="hours-school-card">' +
      '<div class="hd"><h3>🏫 우리 학교 기준</h3><span class="tag ' + (t.source === 'custom' ? 'warn' : 'key') + '" id="hours-target-source">' + srcLabel + '</span></div>' +
      '<p class="hours-status" id="hours-status"><b id="hours-school-name">' + esc(who) + '</b><span class="hours-status-t" id="hours-school-note">' + esc(tgtLine) + '</span></p>' +
      (AUTH && AUTH.schoolPickerHTML ? AUTH.schoolPickerHTML('hours', { id: curId, name: curName }, { emptyText: '학교를 검색해 선택하세요', nameInputId: 'hours-school-input-name' }) : '') +
      '<div class="hours-school-actions">' +
        '<button class="btn primary sm" data-act="hours-school-save" id="hours-school-save">이 학교로 저장</button>' +
        (s && s.sourceUrl ? '<a class="btn sm" href="' + esc(s.sourceUrl) + '" target="_blank" rel="noopener" id="hours-school-source">학교 기준 출처</a>' : '') +
      '</div>' +
      (s && s.gradExamRule ? '<details class="hours-grad"><summary>졸업 · 인증 기준 자세히 보기</summary><div class="body"><p>' + esc(s.gradExamRule) + '</p>' + (s.totalCredits ? '<p class="small muted">졸업학점: ' + esc(s.totalCredits) + '학점</p>' : '') + '<p class="small muted">근거: ' + esc(s.sourceYear || '') + '</p></div></details>' : '') +
      ((!s || crit) ? '<details class="hours-criteria" id="hours-criteria"' + (crit ? ' open' : '') + '>' +
        '<summary class="hours-crit-sum">' + (s && crit ? '내 목표 기준 직접 입력 (적용 중)' : '학교가 목록에 없어요 (직접 입력)') + '</summary>' +
        '<div class="hours-crit-body">' +
        '<p class="small muted">임상실습 이수시간은 전국 간호학과 공통 <b>1,080시간 고정</b>이에요. 봉사시간 목표와 핵심술기 합격 기준만 학교별 공식 기준과 다르게 직접 설정할 수 있어요.</p>' +
        '<div class="criteria-fixed" id="crit-clinical-fixed"><span>임상실습 목표</span><b>1,080시간</b><small>전국 공통 고정</small></div>' +
        '<div class="criteria-grid criteria-grid-2">' +
          '<label class="gate-field"><span>봉사시간 목표 (시간)</span><input id="crit-volunteer" type="number" inputmode="decimal" min="1" max="2000" step="1" value="' + esc(t.volunteer) + '"></label>' +
          '<label class="gate-field"><span>핵심술기 합격 기준 (점)</span><input id="crit-core" type="number" inputmode="numeric" min="1" max="100" step="1" value="' + esc(t.coreSkillPass) + '"></label>' +
        '</div>' +
        '<div class="lpn-actions"><button class="btn sm primary" data-act="hours-criteria-save" id="hours-criteria-save">기준 저장</button>' +
          (crit ? '<button class="btn sm ghost" data-act="hours-criteria-reset" id="hours-criteria-reset">학교 · 공통 기준으로 되돌리기</button>' : '') + '</div>' +
        '</div>' +
      '</details>' : '') +
    '</section>';
  }

  /* ───────── v2.61.0 — 임상실습·봉사 기록: 주 단위(기간) 일괄 등록 + 등록 후 수정 ───────── */
  var HOURS_WEEK_DAYS = [['1', '월'], ['2', '화'], ['3', '수'], ['4', '목'], ['5', '금'], ['6', '토'], ['0', '일']];
  function hoursKeyOf(kind) { return kind === 'volunteer' ? 'nursing.volunteer' : 'nursing.clinical'; }
  function ymdValid(v) { return /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')); }
  function ymdAdd(v, n) {
    var p = String(v).split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2] + n);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function ymdDow(v) { var p = String(v).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).getDay(); }
  function ymdDiffDays(a, b) {
    var pa = String(a).split('-'), pb = String(b).split('-');
    return Math.round((new Date(+pb[0], +pb[1] - 1, +pb[2]).getTime() - new Date(+pa[0], +pa[1] - 1, +pa[2]).getTime()) / 86400000);
  }
  function hoursWeekState(key) {
    ui.hoursWeek = ui.hoursWeek || {};
    var st = ui.hoursWeek[key];
    if (!st) {
      st = { start: todayStr(), end: ymdAdd(todayStr(), 6), days: ['1', '2', '3', '4', '5'], hours: '', org: '', memo: '', area: CLINICAL_AREAS[0] };
      ui.hoursWeek[key] = st;
    }
    return st;
  }
  /* 기간(시작~종료)과 선택 요일로 실제 날짜를 계산 — 이미 같은 날짜의 기록이 있으면 dup로 분리 */
  function hoursWeekDates(key) {
    var st = hoursWeekState(key);
    var out = { dates: [], dup: [], total: 0, bad: '' };
    if (!ymdValid(st.start) || !ymdValid(st.end)) { out.bad = 'start-end'; return out; }
    var span = ymdDiffDays(st.start, st.end);
    if (span < 0) { out.bad = 'order'; return out; }
    if (span > 366) { out.bad = 'long'; return out; }
    var daySet = {}; (st.days || []).forEach(function (d) { daySet[String(d)] = 1; });
    var existing = {}; readEntries(key).forEach(function (e) { if (e.date) existing[e.date] = 1; });
    var hours = parseFloat(st.hours) || 0;
    for (var i = 0; i <= span; i++) {
      var d = ymdAdd(st.start, i);
      if (!daySet[String(ymdDow(d))]) continue;
      if (existing[d]) out.dup.push(d); else out.dates.push(d);
    }
    out.total = Math.round(out.dates.length * hours * 10) / 10;
    return out;
  }
  function hoursWeekPreviewText(key) {
    var st = hoursWeekState(key);
    var p = hoursWeekDates(key);
    if (p.bad === 'start-end') return '시작일과 종료일을 모두 선택해 주세요.';
    if (p.bad === 'order') return '종료일은 시작일과 같거나 이후여야 해요.';
    if (p.bad === 'long') return '기간은 1년(366일) 이내로 선택해 주세요.';
    var h = parseFloat(st.hours) || 0;
    var txt = '미리보기 · 새로 추가 ' + p.dates.length + '건';
    if (h > 0) txt += ' (' + fmtHours(p.total) + ')';
    if (p.dup.length) txt += ' · 이미 등록된 날짜 ' + p.dup.length + '건은 건너뜀';
    return txt;
  }
  function trackModeTabsHTML(kind) {
    var mode = (ui.hoursMode && ui.hoursMode[kind]) === 'week' ? 'week' : 'day';
    return '<div class="track-modes" role="tablist" aria-label="기록 방식">' +
      '<button type="button" role="tab" class="track-mode' + (mode === 'day' ? ' on' : '') + '" data-act="hours-mode" data-kind="' + kind + '" data-mode="day" id="hours-mode-' + kind + '-day" aria-selected="' + (mode === 'day' ? 'true' : 'false') + '">하루 등록</button>' +
      '<button type="button" role="tab" class="track-mode' + (mode === 'week' ? ' on' : '') + '" data-act="hours-mode" data-kind="' + kind + '" data-mode="week" id="hours-mode-' + kind + '-week" aria-selected="' + (mode === 'week' ? 'true' : 'false') + '">주 단위 등록</button>' +
    '</div>';
  }
  function hoursWeekFormHTML(kind) {
    var key = hoursKeyOf(kind);
    var st = hoursWeekState(key);
    var isC = kind === 'clinical';
    var dayChips = HOURS_WEEK_DAYS.map(function (d) {
      var on = st.days.indexOf(d[0]) !== -1;
      return '<label class="wk-day' + (on ? ' on' : '') + '"><input type="checkbox" data-wk-day="' + d[0] + '" data-wk-kind="' + kind + '"' + (on ? ' checked' : '') + '><span>' + d[1] + '</span></label>';
    }).join('');
    return '<div class="track-week" id="' + kind + '-week-form">' +
      '<div class="track-add-grid">' +
        '<label class="gate-field"><span>시작일</span><input id="' + kind + '-week-start" type="date" value="' + esc(st.start) + '" data-wk-field="start" data-wk-kind="' + kind + '" aria-label="' + (isC ? '임상실습' : '봉사') + ' 기간 시작일"></label>' +
        '<label class="gate-field"><span>종료일</span><input id="' + kind + '-week-end" type="date" value="' + esc(st.end) + '" data-wk-field="end" data-wk-kind="' + kind + '" aria-label="' + (isC ? '임상실습' : '봉사') + ' 기간 종료일"></label>' +
        '<div class="gate-field track-days-field"><span>요일 (여러 개 선택)</span><div class="wk-days" role="group" aria-label="반복할 요일">' + dayChips + '</div></div>' +
        (isC ? '<label class="gate-field"><span>실습 영역</span><select id="clinical-week-area" data-wk-field="area" data-wk-kind="clinical" aria-label="실습 영역">' + CLINICAL_AREAS.map(function (a) { return '<option value="' + esc(a) + '"' + (st.area === a ? ' selected' : '') + '>' + esc(a) + '</option>'; }).join('') + '</select></label>' : '') +
        '<label class="gate-field"><span>' + (isC ? '기관명' : '봉사기관 · 내용') + '</span><input id="' + kind + '-week-org" type="text" maxlength="60" value="' + esc(st.org) + '" data-wk-field="org" data-wk-kind="' + kind + '" placeholder="' + (isC ? '예: 길동대학교병원' : '예: 길동지역 복지관 급식 봉사') + '"></label>' +
        '<label class="gate-field"><span>하루 시간 (h)</span><input id="' + kind + '-week-hours" type="number" inputmode="decimal" min="0.5" max="24" step="0.5" value="' + esc(st.hours) + '" data-wk-field="hours" data-wk-kind="' + kind + '" placeholder="예: 6.5"></label>' +
        '<label class="gate-field track-memo"><span>메모 (선택)</span><input id="' + kind + '-week-memo" type="text" maxlength="60" value="' + esc(st.memo) + '" data-wk-field="memo" data-wk-kind="' + kind + '" placeholder="' + (isC ? '예: 내과 병동 오전 실습' : '예: 주말 오전') + '"></label>' +
      '</div>' +
      '<p class="track-preview" id="' + kind + '-week-preview" role="status" aria-live="polite">' + esc(hoursWeekPreviewText(key)) + '</p>' +
      '<button class="btn primary block sm" data-act="hours-add-' + kind + '-week" id="hours-add-' + kind + '-week">+ 주 단위로 기록 추가</button>' +
    '</div>';
  }
  /* 주 단위 등록 입력칸이 바뀌면 상태를 저장하고 미리보기(건수·중복·합계)를 바로 갱신 */
  function syncHoursWeekFromInput(el) {
    if (!el || !el.getAttribute) return false;
    var wkk = el.getAttribute('data-wk-kind') === 'volunteer' ? 'volunteer' : 'clinical';
    var wst = hoursWeekState(hoursKeyOf(wkk));
    var f = el.getAttribute('data-wk-field');
    if (f) {
      wst[f] = el.value;
    } else {
      var d = el.getAttribute('data-wk-day');
      if (d === null) return false;
      var dstr = String(d);
      var arr = (wst.days || []).slice(); var p = arr.indexOf(dstr);
      if (el.checked) { if (p === -1) arr.push(dstr); } else if (p !== -1) arr.splice(p, 1);
      wst.days = HOURS_WEEK_DAYS.map(function (x) { return x[0]; }).filter(function (x) { return arr.indexOf(x) !== -1; });
      var lb = el.closest ? el.closest('.wk-day') : null; if (lb) lb.classList.toggle('on', !!el.checked);
    }
    var pv = document.getElementById(wkk + '-week-preview');
    if (pv) pv.textContent = hoursWeekPreviewText(hoursKeyOf(wkk));
    return true;
  }
  function hoursEditFormHTML(kind, e) {
    var isC = kind === 'clinical';
    return '<div class="track-entry te-editing" data-entry-id="' + esc(e.id) + '" id="' + kind + '-edit-form">' +
      '<div class="te-edit-head"><b>✏️ ' + (isC ? '임상실습' : '봉사시간') + ' 기록 수정</b></div>' +
      '<div class="track-add-grid">' +
        '<label class="gate-field"><span>날짜</span><input id="' + kind + '-edit-date" type="date" value="' + esc(e.date || '') + '" aria-label="수정할 날짜"></label>' +
        (isC ? '<label class="gate-field"><span>실습 영역</span><select id="clinical-edit-area" aria-label="수정할 실습 영역">' + CLINICAL_AREAS.map(function (a) { return '<option value="' + esc(a) + '"' + ((e.area || '기본') === a ? ' selected' : '') + '>' + esc(a) + '</option>'; }).join('') + '</select></label>' : '') +
        '<label class="gate-field"><span>' + (isC ? '기관명' : '봉사기관 · 내용') + '</span><input id="' + kind + '-edit-org" type="text" maxlength="60" value="' + esc(e.org || '') + '" aria-label="수정할 기관명"></label>' +
        '<label class="gate-field"><span>시간 (h)</span><input id="' + kind + '-edit-hours" type="number" inputmode="decimal" min="0.5" max="24" step="0.5" value="' + esc(e.hours) + '" aria-label="수정할 시간"></label>' +
        '<label class="gate-field track-memo"><span>메모 (선택)</span><input id="' + kind + '-edit-memo" type="text" maxlength="60" value="' + esc(e.memo || '') + '" aria-label="수정할 메모"></label>' +
      '</div>' +
      '<div class="te-edit-actions">' +
        '<button type="button" class="btn primary sm" data-act="hours-edit-save-' + kind + '" data-id="' + esc(e.id) + '" id="hours-edit-save-' + kind + '">저장</button>' +
        '<button type="button" class="btn sm ghost" data-act="hours-edit-cancel" data-id="' + esc(e.id) + '" id="hours-edit-cancel">취소</button>' +
      '</div>' +
    '</div>';
  }
  function clinicalTrackerHTML() {
    var entries = sortedEntries('nursing.clinical');
    var t = effectiveTargets();
    var total = sumHours(entries);
    var byArea = {}; CLINICAL_AREAS.forEach(function (a) { byArea[a] = 0; });
    entries.forEach(function (e) { var a = e.area || '기본'; byArea[a] = (byArea[a] || 0) + (parseFloat(e.hours) || 0); });
    var areaChips = CLINICAL_AREAS.map(function (a) {
      var v = Math.round((byArea[a] || 0) * 10) / 10;
      return '<span class="area-chip' + (v > 0 ? ' on' : '') + '">' + esc(a) + ' <b>' + esc(fmtHours(v)) + '</b></span>';
    }).join('');
    var list = entries.length ? entries.map(function (e) {
      if (ui.hoursEdit && ui.hoursEdit.key === 'nursing.clinical' && ui.hoursEdit.id === e.id) return hoursEditFormHTML('clinical', e);
      return trackEntryRow({ id: e.id, date: e.date, tag: e.area || '기본', hours: e.hours, main: e.org || '', memo: e.memo || '', delAct: 'hours-del-clinical', editAct: 'hours-edit-clinical' });
    }).join('') : '<p class="track-empty small muted">아직 임상실습 기록이 없어요. 날짜 · 실습 영역 · 기관명 · 시간을 기록하면 자동으로 합산됩니다.</p>';
    var weekMode = (ui.hoursMode && ui.hoursMode.clinical) === 'week';
    return '<section class="card hours-card" id="clinical-tracker">' +
      '<div class="hd"><h3>🏥 임상실습 시간 트래커</h3></div>' +
      '<div class="hour-list">' + hourGaugeHTML('clinical', '임상실습 누계', total, t.clinical) + '</div>' +
      '<div class="area-chips" aria-label="실습 영역별 시간">' + areaChips + '</div>' +
      '<div class="track-add" id="clinical-form">' +
        '<h4 class="lpn-sub">➕ 임상실습 기록 추가</h4>' +
        trackModeTabsHTML('clinical') +
        (weekMode ? hoursWeekFormHTML('clinical') :
        '<div class="track-add-grid">' +
          '<label class="gate-field"><span>날짜</span><input id="clinical-date" type="date" value="' + todayStr() + '" aria-label="임상실습 날짜"></label>' +
          '<label class="gate-field"><span>실습 영역</span><select id="clinical-area" aria-label="실습 영역">' + CLINICAL_AREAS.map(function (a) { return '<option value="' + esc(a) + '">' + esc(a) + '</option>'; }).join('') + '</select></label>' +
          '<label class="gate-field"><span>기관명</span><input id="clinical-org" type="text" maxlength="60" placeholder="예: 길동대학교병원" aria-label="실습 기관명"></label>' +
          '<label class="gate-field"><span>시간 (h)</span><input id="clinical-hours" type="number" inputmode="decimal" min="0.5" max="24" step="0.5" placeholder="예: 6.5" aria-label="임상실습 시간"></label>' +
          '<label class="gate-field track-memo"><span>메모 (선택)</span><input id="clinical-memo" type="text" maxlength="60" placeholder="예: 내과 병동 오전 실습" aria-label="임상실습 메모"></label>' +
        '</div>' +
        '<button class="btn primary block sm" data-act="hours-add-clinical" id="hours-add-clinical">+ 임상실습 기록 추가</button>') +
      '</div>' +
      '<div class="track-list" id="clinical-list">' + list + '</div>' +
    '</section>';
  }

  function volunteerTrackerHTML() {
    var entries = sortedEntries('nursing.volunteer');
    var t = effectiveTargets();
    var total = sumHours(entries);
    var list = entries.length ? entries.map(function (e) {
      if (ui.hoursEdit && ui.hoursEdit.key === 'nursing.volunteer' && ui.hoursEdit.id === e.id) return hoursEditFormHTML('volunteer', e);
      return trackEntryRow({ id: e.id, date: e.date, tag: '봉사', hours: e.hours, main: e.org || '', memo: e.memo || '', delAct: 'hours-del-volunteer', editAct: 'hours-edit-volunteer' });
    }).join('') : '<p class="track-empty small muted">아직 봉사시간 기록이 없어요. 날짜 · 봉사기관/내용 · 시간을 기록하면 자동으로 합산됩니다.</p>';
    var weekMode = (ui.hoursMode && ui.hoursMode.volunteer) === 'week';
    return '<section class="card hours-card" id="volunteer-tracker">' +
      '<div class="hd"><h3>🤲 봉사시간 트래커</h3></div>' +
      '<div class="hour-list">' + hourGaugeHTML('volunteer', '봉사시간 누계', total, t.volunteer) + '</div>' +
      '<div class="track-add" id="volunteer-form">' +
        '<h4 class="lpn-sub">➕ 봉사시간 기록 추가</h4>' +
        trackModeTabsHTML('volunteer') +
        (weekMode ? hoursWeekFormHTML('volunteer') :
        '<div class="track-add-grid">' +
          '<label class="gate-field"><span>날짜</span><input id="volunteer-date" type="date" value="' + todayStr() + '" aria-label="봉사 날짜"></label>' +
          '<label class="gate-field"><span>봉사기관 · 내용</span><input id="volunteer-org" type="text" maxlength="60" placeholder="예: 길동지역 복지관 급식 봉사" aria-label="봉사기관 및 내용"></label>' +
          '<label class="gate-field"><span>시간 (h)</span><input id="volunteer-hours" type="number" inputmode="decimal" min="0.5" max="24" step="0.5" placeholder="예: 2" aria-label="봉사 시간"></label>' +
          '<label class="gate-field track-memo"><span>메모 (선택)</span><input id="volunteer-memo" type="text" maxlength="60" placeholder="예: 주말 오전" aria-label="봉사 메모"></label>' +
        '</div>' +
        '<button class="btn primary block sm" data-act="hours-add-volunteer" id="hours-add-volunteer">+ 봉사시간 기록 추가</button>') +
      '</div>' +
      '<div class="track-list" id="volunteer-list">' + list + '</div>' +
    '</section>';
  }

  function hourGaugeHTML(id, label, val, target) {
    var pct = target > 0 ? Math.min(100, Math.round(val / target * 100)) : 0;
    var remain = Math.round(Math.max(0, target - val) * 10) / 10;
    var ok = val >= target;
    return '<div class="hour-row" data-hour-row="' + id + '" data-val="' + val + '" data-target="' + target + '">' +
      '<div class="hour-top"><b>' + esc(label) + '</b><span class="hour-status' + (ok ? ' ok' : '') + '" title="' + (ok ? '기준 충족' : '부족 ' + esc(fmtHours(remain))) + '">' + (ok ? '✓ 충족' : '부족') + '</span></div>' +
      '<div class="hour-line"><span class="hour-num">' + esc(fmtHours(val)) + ' <small>/ ' + esc(fmtHours(target)) + '</small></span><span class="hour-pct">' + pct + '%</span></div>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
    '</div>';
  }

  function hoursViewHTML() {
    syncNursingTargets();
    migratePaceStorage();
    var pace = readPace();
    var mode = pace ? pace.mode : 'auto';
    var foldOpen = (mode === 'manual') || !!ui.hoursFoldOpen;
    var cTotal = sumHours(readEntries('nursing.clinical'));
    var vTotal = sumHours(readEntries('nursing.volunteer'));
    return topNavHTML('skills') +
      '<div class="page hours-page" id="hours-page">' +
        '<header class="skill-top"><a class="icon-btn back" href="#/" aria-label="홈으로">←</a><h2>간호학과 이수시간 · 졸업기준</h2>' + topToolsHTML(true) + '</header>' +
        (ui.hoursErr ? '<p class="track-msg err" id="hours-err" role="alert">' + esc(ui.hoursErr) + '</p>' : '') +
        (ui.hoursMsg ? '<p class="track-msg ok" id="hours-msg" role="status">' + esc(ui.hoursMsg) + '</p>' : '') +
        hoursPaceHTML() +
        hoursSchoolHTML() +
        '<details class="card hours-fold" id="hours-manual-fold"' + (foldOpen ? ' open' : '') + '>' +
          '<summary class="hours-fold-sum"><span>📝 날짜별 직접 기록 · 보충 실습 · 봉사시간</span><span class="hours-fold-cnt" id="hours-fold-cnt">임상 ' + esc(fmtHours(cTotal)) + ' · 봉사 ' + esc(fmtHours(vTotal)) + '</span></summary>' +
          '<div class="hours-fold-body">' +
            clinicalTrackerHTML() +
            volunteerTrackerHTML() +
          '</div>' +
        '</details>' +
        '<p class="small muted hours-foot">입학·졸업년월·기이수 시간과 모든 기록은 이 기기(localStorage)에 저장되고 로그인한 계정의 학습 데이터(profiles.study_data)로 자동 동기화됩니다. 임상실습 이수시간 목표는 전국 간호학과 공통 1,080시간 고정입니다.</p>' +
      '</div>';
  }

  function computeLpnHoursFromEntries() {
    var es = readEntries('lpn.entries');
    var theory = 0, practice = 0, hospital = 0;
    es.forEach(function (e) {
      var h = parseFloat(e.hours) || 0;
      if (e.kind === 'theory') theory += h;
      else if (e.kind === 'hospital') { practice += h; hospital += h; }
      else if (e.kind === 'practice') practice += h;
    });
    return { theory: Math.round(theory * 10) / 10, practice: Math.round(practice * 10) / 10, hospital: Math.round(hospital * 10) / 10 };
  }
  function lpnHasEntries() { return readEntries('lpn.entries').length > 0; }
  function lpnHours() {
    if (lpnHasEntries()) {
      var c = computeLpnHoursFromEntries();
      return { theory: Math.max(0, c.theory), practice: Math.max(0, c.practice), hospital: Math.max(0, c.hospital) };
    }
    var o = store.get('lpn.hours', null);
    if (!o || typeof o !== 'object') o = {};
    return { theory: Math.max(0, +o.theory || 0), practice: Math.max(0, +o.practice || 0), hospital: Math.max(0, +o.hospital || 0) };
  }
  function lpnSaveHours(o) { store.set('lpn.hours', o); if (AUTH) AUTH.scheduleSync(); }
  function syncLpnDerived() {
    if (lpnHasEntries()) { var c = computeLpnHoursFromEntries(); store.set('lpn.hours', c); }
  }
  function syncDerivedStudy() {
    try { syncLpnDerived(); } catch (e) {}
    try { dropLegacyCriteriaClinical(); } catch (e) {}
    try { syncNursingTargets(); } catch (e) {}
  }
  function lpnStats() {
    var o = store.get('lpn.stats', null);
    if (!o || typeof o !== 'object') o = {};
    if (!o.practice) o.practice = { answered: 0, correct: 0 };
    return o;
  }
  function lpnHistory() {
    var o = store.get('lpn.mockHistory', []);
    return Array.isArray(o) ? o : [];
  }
  function lpnSaveHistory(arr) { store.set('lpn.mockHistory', arr.slice(-30)); if (AUTH) AUTH.scheduleSync(); }

  function trackEntryRow(opts) {
    return '<div class="track-entry" data-entry-id="' + esc(opts.id) + '">' +
      '<div class="te-top"><span class="te-date">' + esc(opts.date || '') + '</span>' + (opts.tag ? '<span class="tag">' + esc(opts.tag) + '</span>' : '') +
      '<b class="te-hours">' + esc(fmtHours(opts.hours)) + '</b>' +
      (opts.editAct ? '<button type="button" class="te-edit" data-act="' + esc(opts.editAct) + '" data-id="' + esc(opts.id) + '" aria-label="기록 수정">✏️ 수정</button>' : '') +
      '<button type="button" class="te-del" data-act="' + esc(opts.delAct) + '" data-id="' + esc(opts.id) + '" aria-label="기록 삭제">✕</button></div>' +
      (opts.main ? '<p class="te-main">' + esc(opts.main) + '</p>' : '') +
      (opts.memo ? '<p class="small muted te-memo">' + esc(opts.memo) + '</p>' : '') +
    '</div>';
  }

  function lpnGuideHTML() {
    var g = LPN.guide;
    var fmt = g.format.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('');
    var subs = g.subjects.map(function (s) {
      return '<tr><td><b>' + esc(s.name) + '</b><div class="small muted">' + esc(s.note) + '</div></td><td class="num">' + s.count + '문항</td><td class="num">' + s.min + '점 이상</td></tr>';
    }).join('');
    var h = lpnHours();
    var totalVal = Math.round((h.theory + h.practice) * 10) / 10;
    var tOk = h.theory >= 740, pOk = h.practice >= 780, hOk = h.hospital >= 400;
    var allOk = tOk && pOk && hOk;
    var rows = [
      { id: 'theory', label: '이론교육', target: 740, val: h.theory, ok: tOk },
      { id: 'practice', label: '실습교육 (병원급 실습 포함)', target: 780, val: h.practice, ok: pOk },
      { id: 'hospital', label: '그중 병원급 의료기관 실습', target: 400, val: h.hospital, ok: hOk },
      { id: 'total', label: '총 이수시간 (이론 + 실습)', target: 1520, val: totalVal, ok: allOk }
    ].map(function (r) {
      var pct = Math.min(100, Math.round(r.val / r.target * 100));
      var remain = Math.round(Math.max(0, r.target - r.val) * 10) / 10;
      return '<div class="hour-row" data-hour-row="' + r.id + '" data-val="' + r.val + '" data-target="' + r.target + '">' +
        '<div class="hour-top"><b>' + r.label + '</b><span class="hour-status' + (r.ok ? ' ok' : '') + '" title="' + (r.ok ? '기준 충족' : '부족 ' + fmtHours(remain)) + '">' + (r.ok ? '✓ 충족' : '부족') + '</span></div>' +
        '<div class="hour-line"><span class="hour-num">' + fmtHours(r.val) + ' <small>/ ' + Number(r.target).toLocaleString('en-US') + '시간</small></span><span class="hour-pct">' + pct + '%</span></div>' +
        '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '</div>';
    }).join('');
    var entries = sortedEntries('lpn.entries');
    var kindLabel = {}; LPN_KINDS.forEach(function (k) { kindLabel[k[0]] = k[1]; });
    var entryList = entries.length ? entries.map(function (e) {
      return trackEntryRow({ id: e.id, date: e.date, tag: kindLabel[e.kind] || e.kind || '이론', hours: e.hours, main: e.memo || '', delAct: 'lpn-del-entry' });
    }).join('') : '<p class="track-empty small muted">아직 기록이 없어요. 날짜 · 구분 · 이수 시간을 입력해 추가하면 자동으로 합산됩니다.</p>';
    return '<section class="card lpn-guide-card" id="lpn-guide">' +
        '<div class="hd"><h3>📋 시험 가이드</h3><span class="tag key">CBT · 105문항 · 105분</span></div>' +
        '<table class="lpn-table" aria-label="시험 개요"><tbody>' + fmt + '</tbody></table>' +
        '<h4 class="lpn-sub">과목 · 문항 수 · 과목별 최소 점수</h4>' +
        '<table class="lpn-table lpn-subjects-table" aria-label="과목별 배점"><thead><tr><th>과목</th><th class="num">문항</th><th class="num">과락 기준</th></tr></thead><tbody>' + subs + '</tbody></table>' +
      '</section>' +
      '<section class="card lpn-hours-card" id="lpn-hours">' +
        '<div class="hd"><h3>⏱ 이수시간 트래커</h3><span class="tag ' + (allOk ? 'ok' : 'warn') + '" id="lpn-elig-tag">' + (allOk ? '응시자격 시간 충족' : '이수시간 입력 필요') + '</span></div>' +
        '<p class="lpn-lead">지정 교육훈련기관의 이수시간을 모두 채워야 응시할 수 있어요. 날짜별 기록을 추가하면 자동으로 합산돼요.</p>' +
        '<div class="hour-list">' + rows + '</div>' +
        '<div class="track-add" id="lpn-entry-form">' +
          '<h4 class="lpn-sub">➕ 날짜별 이수시간 기록</h4>' +
          '<div class="track-add-grid">' +
            '<label class="gate-field"><span>날짜</span><input id="lpn-entry-date" type="date" value="' + todayStr() + '" aria-label="이수 날짜"></label>' +
            '<label class="gate-field"><span>구분</span><select id="lpn-entry-kind" aria-label="이수 구분">' + LPN_KINDS.map(function (k) { return '<option value="' + k[0] + '">' + esc(k[1]) + '</option>'; }).join('') + '</select></label>' +
            '<label class="gate-field"><span>이수 시간 (h)</span><input id="lpn-entry-hours" type="number" inputmode="decimal" min="0.5" max="1000" step="0.5" placeholder="예: 4.5" aria-label="이수 시간"></label>' +
            '<label class="gate-field track-memo"><span>메모 (선택)</span><input id="lpn-entry-memo" type="text" maxlength="60" placeholder="예: 기본간호학 이론 1주차" aria-label="메모"></label>' +
          '</div>' +
          (lpnSess.msg ? '<p class="track-msg err" role="alert">' + esc(lpnSess.msg) + '</p>' : '') +
          '<button class="btn primary block sm" data-act="lpn-add-entry" id="lpn-add-entry">+ 기록 추가</button>' +
        '</div>' +
        '<div class="track-list" id="lpn-entry-list">' + entryList + '</div>' +
        '<ul class="lpn-notes">' + g.eligibility.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' +
        '<p class="small muted">출처: ' + g.sources.map(esc).join(' · ') + '</p>' +
      '</section>';
  }

  function lpnTopicHTML(s) {
    var bank = lpnBank(s); var meta = lpnSubjectMeta(s);
    var wrongN = lpnWrongCount(s);
    var subChips = LPN.guide.subjects.map(function (m) {
      return '<button class="chip lpn-sub-chip' + (ui.lpnSubject === m.id ? ' picked' : '') + '" data-act="lpn-subject" data-s="' + m.id + '">' + esc(m.short) + ' <small>' + lpnBank(m.id).length + '</small></button>';
    }).join('');
    var stats = lpnStats();
    return '<div class="lpn-subject-row" role="tablist" aria-label="과목 선택">' + subChips + '</div>' +
      '<section class="card lpn-topic-card">' +
        '<div class="hd"><h3>' + esc(meta.name) + '</h3><span class="tag">' + bank.length + '문항</span></div>' +
        '<p class="lpn-lead">' + esc(meta.note || '') + ' · 실제 국시 비율 ' + meta.count + '문항, 과락 기준 ' + meta.min + '점(40%) 이상.</p>' +
        '<p class="small muted">문제를 누르면 즉시 정답·해설이 나오고, 틀린 문제는 오답노트에 자동 저장돼요. 로그인한 계정에 학습 기록도 자동 동기화됩니다.</p>' +
        '<div class="lpn-actions"><button class="btn primary" data-act="lpn-practice-start" data-s="' + s + '" id="lpn-start-btn">▶ ' + esc(meta.short) + ' 연습 시작</button>' +
        (wrongN ? '<button class="btn" data-act="lpn-practice-start" data-s="' + s + '" data-mode="wrong" id="lpn-start-wrong-btn">오답 ' + wrongN + '문항 다시 풀기</button>' : '') + '</div>' +
        (stats.practice.answered ? '<p class="small muted">지금까지 연습 ' + stats.practice.answered + '문제 · 정답률 ' + Math.round(stats.practice.correct / Math.max(1, stats.practice.answered) * 100) + '%</p>' : '') +
      '</section>';
  }

  function lpnPracticeHTML() {
    var p = lpnSess.practice;
    if (!p) return lpnTopicHTML(ui.lpnSubject);
    var meta = lpnSubjectMeta(p.subject);
    if (p.done) {
      var pct = Math.round(p.correct / Math.max(1, p.queue.length) * 100);
      var passLine = meta.min ? (p.correct >= meta.min ? '✓ 과목 과락 기준(' + meta.min + '점) 통과' : '⚠ 과락 기준(' + meta.min + '점)에 ' + (meta.min - p.correct) + '점 부족') : '';
      return '<section class="card lpn-result" id="lpn-practice-result">' +
        '<div class="hd"><h3>' + esc(meta.short) + ' 연습 결과</h3><span class="tag ' + (pct >= 40 ? 'ok' : 'warn') + '">' + pct + '%</span></div>' +
        '<div class="lpn-score-big"><b>' + p.correct + '</b><span>/ ' + p.queue.length + '문제 정답</span></div>' +
        (passLine ? '<p class="lpn-lead">' + passLine + '</p>' : '') +
        '<div class="lpn-actions"><button class="btn primary" data-act="lpn-practice-start" data-s="' + esc(p.subject) + '">다시 풀기</button><button class="btn" data-act="lpn-tab" data-tab="wrong">오답노트 보기 (' + lpnWrongCount('all') + ')</button><button class="btn ghost" data-act="lpn-practice-exit">과목 선택으로</button></div>' +
      '</section>';
    }
    var cur = p.queue[p.pos];
    var item = lpnBank(cur.s)[cur.i];
    var q = item ? item.q : null;
    if (!q) return '<div class="empty"><b>문제를 불러오지 못했어요.</b></div>';
    var answered = p.picked != null;
    var ok = answered && p.picked === q.a;
    var opts = q.o.map(function (t, i) {
      var cls = '';
      if (answered) { if (i === q.a) cls = ' correct'; else if (i === p.picked) cls = ' wrong'; }
      return '<button class="lpn-opt' + cls + '" data-act="lpn-pick" data-i="' + i + '"' + (answered ? ' disabled' : '') + '><span class="opt-no" aria-hidden="true">' + LPN_CIRCLE[i] + '</span><span class="opt-t">' + esc(t) + '</span></button>';
    }).join('');
    var fb = answered ? '<div class="lpn-fb ' + (ok ? 'ok' : 'bad') + '" role="status"><b>' + (ok ? '✓ 정답!' : '✗ 오답 — 정답은 ' + LPN_CIRCLE[q.a] + '번') + '</b><p>' + esc(q.ex) + '</p>' + qaWxHTML(q, p.picked) + (!ok ? '<p class="lpn-fb-save">오답노트에 자동 저장했어요.</p>' : '') + '</div>' : '';
    var nextLabel = p.pos === p.queue.length - 1 ? '결과 보기 →' : '다음 문제 →';
    return '<section class="card lpn-quiz-card" id="lpn-practice-card">' +
      '<div class="lpn-quiz-top"><span class="tag key">' + esc(meta.short) + '</span><span class="small muted lpn-progress">' + (p.pos + 1) + ' / ' + p.queue.length + '</span><span class="lpn-correct-so-far small muted">정답 ' + p.correct + '</span><button class="mini-link" data-act="lpn-practice-exit">그만 풀기</button></div>' +
      '<div class="bar lpn-progbar"><i style="width:' + Math.round(p.pos / p.queue.length * 100) + '%"></i></div>' +
      '<h3 class="lpn-q" id="lpn-question">' + esc(q.q) + '</h3>' +
      '<div class="lpn-opts" role="group" aria-label="5지선다 선택지">' + opts + '</div>' + fb +
      (answered ? '<div class="lpn-next-row"><button class="btn primary block" data-act="lpn-next" id="lpn-next-btn">' + nextLabel + '</button></div>' : '') +
    '</section>';
  }

  function lpnBuildMock() {
    var items = [];
    LPN.guide.subjects.forEach(function (m) {
      var bank = lpnBank(m.id);
      shuffle(bank.map(function (x) { return x.i; })).slice(0, m.count).forEach(function (i) { items.push({ s: m.id, i: i }); });
    });
    return items;
  }

  function lpnMockResult(answers) {
    var subjects = {};
    LPN.guide.subjects.forEach(function (m) { subjects[m.id] = { correct: 0, max: m.count, min: m.min, pass: false, name: m.name, short: m.short }; });
    var wrong = []; var score = 0;
    answers.forEach(function (a, idx) {
      var q = lpnBank(a.s)[a.i].q; var sm = subjects[a.s];
      if (a.pick === q.a) { sm.correct++; score++; }
      else wrong.push({ s: a.s, i: a.i, pick: a.pick, at: Date.now() });
    });
    var totalMax = 0;
    Object.keys(subjects).forEach(function (k) { subjects[k].pass = subjects[k].correct >= subjects[k].min; totalMax += subjects[k].max; });
    var allSub = Object.keys(subjects).every(function (k) { return subjects[k].pass; });
    var passScore = Math.ceil(totalMax * 0.6);
    return { at: Date.now(), score: score, total: totalMax, pct: Math.round(score / Math.max(1, totalMax) * 100), passScore: passScore, pass: score >= passScore && allSub, allSubjectsPass: allSub, subjects: subjects, wrong: wrong };
  }

  function lpnMockHTML() {
    var m = lpnSess.mock;
    if (!m) {
      var hist = lpnHistory().slice().reverse();
      var last = hist[0];
      return '<section class="card lpn-mock-intro" id="lpn-mock-intro">' +
        '<div class="hd"><h3>🎯 실전 모의고사</h3><span class="tag key">105문항 · 105점 · 105분</span></div>' +
        '<p class="lpn-lead">실제 국시 비율 그대로 <b>기초간호학 35 · 보건간호학 15 · 공중보건학 20 · 실기 35 = 105문항</b>을 출제합니다. 제출하면 <b>총점 60%(63점) 이상 + 과목별 40% 이상</b>을 자동 판정하고, 틀린 문제는 오답노트에 저장됩니다.</p>' +
        (last ? '<p class="lpn-last">최근 응시: <b>' + last.score + '점 / ' + last.total + '점</b> · ' + (last.pass ? '합격' : '불합격') + ' <span class="small muted">(' + new Date(last.at).toLocaleDateString('ko-KR') + ')</span></p>' : '') +
        '<div class="lpn-actions"><button class="btn primary" data-act="lpn-mock-start" id="lpn-mock-start-btn">▶ 실전 모의고사 시작</button></div>' +
        (hist.length ? '<div class="lpn-history"><h4 class="lpn-sub">최근 모의고사 기록</h4>' + hist.slice(0, 6).map(function (x) {
          return '<div class="lpn-hist-row"><span>' + new Date(x.at).toLocaleDateString('ko-KR') + '</span><b>' + x.score + ' / ' + x.total + '점</b><span class="tag ' + (x.pass ? 'ok' : 'warn') + '">' + (x.pass ? '합격' : '불합격') + '</span></div>';
        }).join('') + '</div>' : '') +
      '</section>';
    }
    if (m.submitted && m.result) {
      var r = m.result;
      var subRows = LPN.guide.subjects.map(function (s) {
        var x = r.subjects[s.id];
        return '<tr><td>' + esc(s.name) + '</td><td class="num">' + x.correct + ' / ' + x.max + '</td><td class="num">' + s.min + '점↑</td><td class="num"><span class="tag ' + (x.pass ? 'ok' : 'warn') + '">' + (x.pass ? '통과 ' + Math.round(x.correct / x.max * 100) + '%' : '과락 ' + Math.round(x.correct / x.max * 100) + '%') + '</span></td></tr>';
      }).join('');
      var wrongList = r.wrong.map(function (w) {
        var item = lpnBank(w.s)[w.i].q; var sm = lpnSubjectMeta(w.s);
        return '<div class="lpn-review-item"><div class="lpn-review-q"><span class="tag">' + esc(sm.short) + '</span> ' + esc(item.q) + '</div>' +
          '<p class="small">내 답: <b class="bad-t">' + (w.pick == null ? '미응답' : LPN_CIRCLE[w.pick] + ' ' + esc(item.o[w.pick])) + '</b></p>' +
          '<p class="small">정답: <b class="ok-t">' + LPN_CIRCLE[item.a] + ' ' + esc(item.o[item.a]) + '</b></p>' +
          '<p class="small muted">' + esc(item.ex) + '</p>' + qaWxHTML(item, w.pick) + '</div>';
      }).join('');
      return '<section class="card lpn-mock-result" id="lpn-mock-result">' +
        '<div class="lpn-verdict-wrap"><div class="lpn-score-big"><b id="lpn-mock-score">' + r.score + '</b><span>/ ' + r.total + '점 · ' + r.pct + '%</span></div>' +
        '<div class="lpn-verdict ' + (r.pass ? 'pass' : 'fail') + '" id="lpn-mock-verdict">' + (r.pass ? '합격' : '불합격') + '</div></div>' +
        '<p class="lpn-lead" id="lpn-mock-reason">' + (r.pass ? '총점 60%(' + r.passScore + '점) 이상 + 매 과목 40% 이상을 모두 충족했습니다.' : (r.score < r.passScore ? '총점이 ' + r.passScore + '점 이상이어야 하는데 ' + r.score + '점이에요. ' : '') + (!r.allSubjectsPass ? '과락(40% 미만) 과목이 있어 불합격입니다.' : '')) + '</p>' +
        '<table class="lpn-table lpn-result-table" id="lpn-mock-subjects"><thead><tr><th>과목</th><th class="num">득점</th><th class="num">과락선</th><th class="num">판정</th></tr></thead><tbody>' + subRows + '</tbody></table>' +
        '<div class="lpn-actions"><button class="btn primary" data-act="lpn-mock-start">다시 응시</button><button class="btn" data-act="lpn-tab" data-tab="wrong">오답노트 보기 (' + lpnWrongCount('all') + ')</button><button class="btn ghost" data-act="lpn-mock-exit">모의고사 홈으로</button></div>' +
        (wrongList ? '<details class="lpn-review"><summary>틀린 문제 ' + r.wrong.length + '개 해설 보기</summary><div class="lpn-review-list">' + wrongList + '</div></details>' : '<p class="lpn-lead">틀린 문제가 없어요. 완벽해요! 🎉</p>') +
      '</section>';
    }
    var cur = m.items[m.pos]; var q = lpnBank(cur.s)[cur.i].q; var meta = lpnSubjectMeta(cur.s);
    var picked = m.answers[m.pos];
    var subIdx = 0, seen = 0;
    LPN.guide.subjects.forEach(function (s) { if (s.id === cur.s) { subIdx = m.pos - seen + 1; } seen += s.count; });
    var opts = q.o.map(function (t, i) {
      return '<button class="lpn-opt' + (picked === i ? ' picked' : '') + '" data-act="lpn-mock-pick" data-i="' + i + '" aria-pressed="' + (picked === i) + '"><span class="opt-no" aria-hidden="true">' + LPN_CIRCLE[i] + '</span><span class="opt-t">' + esc(t) + '</span></button>';
    }).join('');
    var answeredN = m.answers.filter(function (x) { return x != null; }).length;
    var lastQ = m.pos === m.items.length - 1;
    return '<section class="card lpn-mock-session" id="lpn-mock-card">' +
      '<div class="lpn-quiz-top"><span class="tag key">' + esc(meta.short) + ' ' + subIdx + ' / ' + meta.count + '</span><span class="small muted lpn-progress" id="lpn-mock-progress">전체 ' + (m.pos + 1) + ' / ' + m.items.length + ' · 답함 ' + answeredN + '</span><button class="mini-link" data-act="lpn-mock-exit">그만하기</button></div>' +
      '<div class="bar lpn-progbar"><i style="width:' + Math.round(m.pos / m.items.length * 100) + '%"></i></div>' +
      '<h3 class="lpn-q" id="lpn-question">' + (m.pos + 1) + '. ' + esc(q.q) + '</h3>' +
      '<div class="lpn-opts" role="group" aria-label="5지선다 선택지">' + opts + '</div>' +
      '<div class="lpn-nav-row">' +
        '<button class="btn ghost" data-act="lpn-mock-prev" id="lpn-mock-prev-btn"' + (m.pos === 0 ? ' disabled' : '') + '>← 이전</button>' +
        (lastQ ? '<button class="btn primary" data-act="lpn-mock-submit" id="lpn-mock-submit-btn">제출하고 채점</button>' : '<button class="btn primary" data-act="lpn-mock-next" id="lpn-mock-next-btn"' + (picked == null ? ' disabled' : '') + '>다음 →</button>') +
      '</div>' +
    '</section>';
  }

  function lpnWrongHTML() {
    var w = lpnWrong();
    var keys = Object.keys(w).sort(function (a, b) { return (w[b].at || 0) - (w[a].at || 0); });
    if (!keys.length) return '<div class="empty"><span class="empty-ic" aria-hidden="true">📝</span><b>아직 오답이 없어요</b><p>과목별 연습이나 실전 모의고사에서 틀린 문제가 여기에 자동으로 모입니다.</p></div>';
    var cards = keys.map(function (k) {
      var x = w[k]; var bank = lpnBank(x.s); var item = bank[x.i]; if (!item) return '';
      var q = item.q; var meta = lpnSubjectMeta(x.s);
      return '<article class="card lpn-wrong-item" data-key="' + esc(k) + '">' +
        '<div class="hd"><span class="tag">' + esc(meta.short) + '</span><span class="small muted">틀린 횟수 ' + (x.wrongCount || 1) + '회</span></div>' +
        '<p class="lpn-wrong-q">' + esc(q.q) + '</p>' +
        '<p class="small">내가 고른 답: <b class="bad-t">' + (x.picked == null ? '미응답' : LPN_CIRCLE[x.picked] + ' ' + esc(q.o[x.picked])) + '</b></p>' +
        '<p class="small">정답: <b class="ok-t">' + LPN_CIRCLE[q.a] + ' ' + esc(q.o[q.a]) + '</b></p>' +
        '<div class="lpn-explain">' + esc(q.ex) + '</div>' + qaWxHTML(q, x.picked) +
        '<div class="lpn-actions"><button class="btn sm" data-act="lpn-wrong-redo" data-k="' + esc(k) + '">다시 풀기</button><button class="btn sm ghost" data-act="lpn-wrong-remove" data-k="' + esc(k) + '">삭제</button></div>' +
      '</article>';
    }).join('');
    return '<div class="lpn-wrong-head"><p class="lpn-lead">틀린 문제 <b>' + keys.length + '</b>개 · 맞히면 오답노트에서 자동으로 빠져요.</p>' +
      '<div class="lpn-actions"><button class="btn primary" data-act="lpn-wrong-redo-all" id="lpn-wrong-all-btn">오답 모두 다시 풀기</button></div></div>' +
      '<div class="lpn-wrong-list" id="lpn-wrong-list">' + cards + '</div>';
  }

  function lpnViewHTML() {
    if (!LPN) return topNavHTML('skills') + '<div class="page"><div class="empty"><b>간호조무사 준비 데이터를 불러오지 못했어요.</b></div></div>';
    var tab = ui.lpnTab;
    if (['guide', 'practice', 'mock', 'wrong'].indexOf(tab) === -1) tab = 'guide';
    if (isGuest()) tab = 'guide'; /* v1.2.2 — 비로그인 둘러보기는 시험 가이드만 */
    var inner = tab === 'practice' ? lpnPracticeHTML() : tab === 'mock' ? lpnMockHTML() : tab === 'wrong' ? lpnWrongHTML() : lpnGuideHTML();
    var tabs = [['guide', '시험 가이드'], ['practice', '과목별 연습'], ['mock', '모의고사'], ['wrong', '오답노트']];
    var wn = lpnWrongCount('all');
    return topNavHTML('skills') +
      '<div class="page lpn-page" data-lpn-tab="' + tab + '">' +
        '<div class="lpn-head">' + modeSwitchHTML('lpn') + '<p class="lpn-kicker">🩺 간호조무사 국가시험 준비</p></div>' +
        '<div class="lpn-tabs" role="tablist" aria-label="간호조무사 준비 메뉴">' + tabs.map(function (t) {
          var label = t[1];
          if (t[0] === 'wrong' && wn) label = '오답노트 <b>' + wn + '</b>';
          return '<button class="lpn-tab' + (tab === t[0] ? ' on' : '') + '" role="tab" aria-selected="' + (tab === t[0]) + '" data-act="lpn-tab" data-tab="' + t[0] + '">' + label + '</button>';
        }).join('') + '</div>' +
        '<div class="lpn-body" id="lpn-body">' + inner + '</div>' +
      '</div>';
  }

  function lpnStartPractice(subject, mode) {
    var queue;
    if (mode === 'wrong') {
      var w = lpnWrong(); var list = Object.keys(w).filter(function (k) { return subject === 'all' || w[k].s === subject; }).map(function (k) { return { s: w[k].s, i: w[k].i }; });
      queue = shuffle(list);
    } else {
      queue = shuffle(lpnBank(subject)).map(function (x) { return { s: x.s, i: x.i }; });
    }
    if (!queue.length) return;
    lpnSess.practice = { subject: subject === 'all' ? 'mixed' : subject, sourceSubject: subject, mode: mode || 'all', queue: queue, pos: 0, picked: null, correct: 0, done: false };
    if (ui.lpnTab !== 'practice') { ui.lpnTab = 'practice'; setLpnTabStorage(); }
  }
  function setLpnTabStorage() { try { sessionStorage.setItem('ns.lpnTab', ui.lpnTab); } catch (e) {} }
  function setLpnSubjectStorage() { try { sessionStorage.setItem('ns.lpnSubject', ui.lpnSubject); } catch (e) {} }

  function lpnHandleClick(act, t) {
    if (act === 'lpn-tab') {
      var nextLpnTab = t.getAttribute('data-tab') || 'guide';
      if (ui.lpnTab !== nextLpnTab && lpnSess.mock && !lpnSess.mock.submitted) { requestExit('lpn-mock', { tab: nextLpnTab }); return; }
      ui.lpnTab = nextLpnTab; setLpnTabStorage();
      if (ui.lpnTab !== 'practice') lpnSess.practice = null; else lpnSess.practice = null;
      if (ui.lpnTab !== 'mock') lpnSess.mock = null;
      rerender(); window.scrollTo(0, 0); return;
    }
    if (act === 'lpn-subject') { ui.lpnSubject = t.getAttribute('data-s') || 'basic'; setLpnSubjectStorage(); lpnSess.practice = null; rerender(); return; }
    if (act === 'lpn-practice-start') {
      var s = t.getAttribute('data-s') || ui.lpnSubject; var md = t.getAttribute('data-mode') || 'all';
      lpnStartPractice(s, md); rerender(); window.scrollTo(0, 0); return;
    }
    if (act === 'lpn-practice-exit') { lpnSess.practice = null; rerender(); window.scrollTo(0, 0); return; }
    if (act === 'lpn-pick' && lpnSess.practice && !lpnSess.practice.done) {
      var p = lpnSess.practice; if (p.picked != null) return;
      var cur = p.queue[p.pos]; var q = lpnBank(cur.s)[cur.i].q; var pick = +t.getAttribute('data-i');
      p.picked = pick;
      var ok = pick === q.a;
      var st = lpnStats(); st.practice.answered++; if (ok) st.practice.correct++;
      store.set('lpn.stats', st); if (AUTH) AUTH.scheduleSync();
      if (ok) { p.correct++; if (lpnWrongRemove(lpnWrongKey(cur.s, cur.i))) { st.wrongCleared = (+st.wrongCleared || 0) + 1; store.set('lpn.stats', st); } markActivity(); }
      else { lpnWrongRecord(cur.s, cur.i, pick); }
      rerender(); return;
    }
    if (act === 'lpn-next' && lpnSess.practice) {
      var pp = lpnSess.practice; if (pp.picked == null) return;
      pp.picked = null;
      if (pp.pos < pp.queue.length - 1) pp.pos++; else pp.done = true;
      rerender(); window.scrollTo(0, 0); return;
    }
    if (act === 'lpn-mock-start') {
      var items = lpnBuildMock();
      lpnSess.mock = { items: items, pos: 0, answers: items.map(function () { return null; }), submitted: false, result: null, startedAt: Date.now() };
      rerender(); window.scrollTo(0, 0); return;
    }
    if (act === 'lpn-mock-exit') {
      if (lpnSess.mock && !lpnSess.mock.submitted) { requestExit('lpn-mock', {}); return; }
      lpnSess.mock = null; rerender(); window.scrollTo(0, 0); return;
    }
    if (act === 'lpn-mock-pick' && lpnSess.mock && !lpnSess.mock.submitted) {
      lpnSess.mock.answers[lpnSess.mock.pos] = +t.getAttribute('data-i'); rerender(); return;
    }
    if (act === 'lpn-mock-next' && lpnSess.mock) { if (lpnSess.mock.pos < lpnSess.mock.items.length - 1) lpnSess.mock.pos++; rerender(); window.scrollTo(0, 0); return; }
    if (act === 'lpn-mock-prev' && lpnSess.mock) { if (lpnSess.mock.pos > 0) lpnSess.mock.pos--; rerender(); window.scrollTo(0, 0); return; }
    if (act === 'lpn-mock-submit' && lpnSess.mock && !lpnSess.mock.submitted) {
      var m = lpnSess.mock;
      var answers = m.items.map(function (it, idx) { return { s: it.s, i: it.i, pick: m.answers[idx] }; });
      var result = lpnMockResult(answers);
      m.answers = answers.map(function (a) { return a.pick; }); m.submitted = true; m.result = result;
      result.wrong.forEach(function (w) { lpnWrongRecord(w.s, w.i, w.pick); });
      var hist = lpnHistory();
      hist.push({ at: result.at, score: result.score, total: result.total, pct: result.pct, pass: result.pass, subjects: Object.keys(result.subjects).reduce(function (o, k) { o[k] = result.subjects[k].correct; return o; }, {}) });
      lpnSaveHistory(hist);
      var st2 = lpnStats(); st2.mock = { runs: (st2.mock && st2.mock.runs || 0) + 1, best: Math.max((st2.mock && st2.mock.best) || 0, result.score), last: result.score, passCount: (st2.mock && st2.mock.passCount || 0) + (result.pass ? 1 : 0), lastAt: result.at };
      store.set('lpn.stats', st2); if (AUTH) AUTH.scheduleSync();
      markActivity();
      rerender(); window.scrollTo(0, 0); return;
    }
    if (act === 'lpn-wrong-remove') { lpnWrongRemove(t.getAttribute('data-k')); rerender(); return; }
    if (act === 'lpn-wrong-redo') {
      var k = t.getAttribute('data-k'); var w = lpnWrong(); var x = w[k];
      if (!x) return;
      lpnSess.practice = { subject: x.s, sourceSubject: x.s, mode: 'single', queue: [{ s: x.s, i: x.i }], pos: 0, picked: null, correct: 0, done: false };
      ui.lpnTab = 'practice'; setLpnTabStorage(); rerender(); window.scrollTo(0, 0); return;
    }
    if (act === 'lpn-wrong-redo-all') { lpnStartPractice('all', 'wrong'); rerender(); window.scrollTo(0, 0); return; }
    if (act === 'lpn-add-entry') {
      var ldate = ((document.getElementById('lpn-entry-date') || {}).value || '').trim();
      var lkind = ((document.getElementById('lpn-entry-kind') || {}).value || 'theory');
      var lhours = parseFloat((document.getElementById('lpn-entry-hours') || {}).value);
      var lmemo = ((document.getElementById('lpn-entry-memo') || {}).value || '').trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(ldate)) { lpnSess.msg = '이수 날짜를 선택해 주세요.'; rerender(); return; }
      if (!(lhours > 0) || lhours > 1000) { lpnSess.msg = '이수 시간은 0.5~1000시간 사이로 입력해 주세요.'; rerender(); return; }
      var pcL = profCheck(lmemo); if (!pcL.ok) { lpnSess.msg = pcL.message; rerender(); return; }
      lpnSess.msg = '';
      addEntry('lpn.entries', { date: ldate, kind: lkind, hours: Math.round(lhours * 10) / 10, memo: lmemo });
      lpnSaveHours(computeLpnHoursFromEntries());
      markActivity(); rerender(); return;
    }
    if (act === 'lpn-del-entry') {
      deleteEntry('lpn.entries', t.getAttribute('data-id'));
      lpnSaveHours(computeLpnHoursFromEntries());
      lpnSess.msg = ''; rerender(); return;
    }
  }

  /* ───────── v1.0.0 ⑤-b 간호사 국가시험 준비 모듈 (rn-data.js) ───────── */
  function rnSubjectMeta(id) {
    var arr = (RN && RN.guide && RN.guide.subjects) || [];
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return { id: id, name: '오답 모아 풀기', short: '오답', count: 0, min: 0, mock: 0, note: '' };
  }
  function rnBank(id) {
    if (!RN || !RN.bank) return [];
    return (RN.bank[id] || []).map(function (q, i) { return { q: q, i: i, s: id }; });
  }
  function rnWrong() {
    var o = store.get('rn.wrong', {});
    return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
  }
  function rnSaveWrong(o) {
    if (Object.keys(o).length) store.set('rn.wrong', o); else store.del('rn.wrong');
    if (AUTH) AUTH.scheduleSync();
  }
  function rnWrongKey(s, i) { return s + ':' + i; }
  function rnWrongRecord(s, i, picked) {
    var w = rnWrong(); var k = rnWrongKey(s, i);
    var prev = w[k] || { s: s, i: i, wrongCount: 0 };
    w[k] = { s: s, i: i, picked: picked, wrongCount: (prev.wrongCount || 0) + 1, at: Date.now() };
    rnSaveWrong(w);
  }
  function rnWrongRemove(k) {
    var w = rnWrong();
    if (w[k]) { delete w[k]; rnSaveWrong(w); return true; }
    return false;
  }
  function rnWrongCount(s) {
    var w = rnWrong();
    if (!s || s === 'all') return Object.keys(w).length;
    return Object.keys(w).filter(function (k) { return w[k].s === s; }).length;
  }
  function rnStats() {
    var o = store.get('rn.stats', null);
    if (!o || typeof o !== 'object' || Array.isArray(o)) o = {};
    if (!o.practice) o.practice = { answered: 0, correct: 0 };
    return o;
  }
  function rnHistory() {
    var o = store.get('rn.mockHistory', []);
    return Array.isArray(o) ? o : [];
  }
  function rnSaveHistory(arr) { store.set('rn.mockHistory', arr.slice(-30)); if (AUTH) AUTH.scheduleSync(); }
  function setRnTabStorage() { try { sessionStorage.setItem('ns.rnTab', ui.rnTab); } catch (e) {} }
  function setRnSubjectStorage() { try { sessionStorage.setItem('ns.rnSubject', ui.rnSubject); } catch (e) {} }

  function rnGuideHTML() {
    var g = RN.guide;
    /* 중복 행 제거: 합격 기준·과목별 문항·과락선은 아래 스탯 카드/과목 표가, 2028 개편은 콜아웃이 담당 */
    var RN_FMT_SKIP = { '합격 기준': 1, '과목별 문항': 1, '과목별 과락선': 1, '2028년도 제68회': 1 };
    var fmt = g.format.filter(function (r) { return !RN_FMT_SKIP[r[0]]; }).map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('');
    var subs = g.subjects.map(function (s) {
      return '<tr data-rn-sub="' + s.id + '"><td><b>' + esc(s.name) + '</b><div class="small muted">' + esc(s.note) + '</div></td><td class="num">' + s.count + '문항</td><td class="num">' + s.min + '점↑</td></tr>';
    }).join('');
    var bankTotal = 0;
    g.subjects.forEach(function (s) { bankTotal += rnBank(s.id).length; });
    return '<section class="card lpn-guide-card" id="rn-guide">' +
        '<div class="hd"><h3>📋 시험 가이드</h3><span class="tag key">8과목 · 295문항 · 270분</span></div>' +
        '<div class="rn-pass-rule">' +
          '<div><span>총점 합격선 (60%)</span><b>' + g.pass.totalLine + '점 / ' + g.pass.total + '점</b></div>' +
          '<div><span>과목별 과락선 (40%)</span><b>매 과목 40% 이상</b></div>' +
        '</div>' +
        '<table class="lpn-table" aria-label="시험 개요"><tbody>' + fmt + '</tbody></table>' +
        '<h4 class="lpn-sub">과목 · 문항 수 · 과락선 (제67회 2027 기준)</h4>' +
        '<table class="lpn-table lpn-subjects-table" id="rn-subjects-table" aria-label="과목별 배점"><thead><tr><th>과목</th><th class="num">문항</th><th class="num">과락선</th></tr></thead><tbody>' + subs + '</tbody></table>' +
        '<div class="rn-guide-next"><b>🔔 ' + esc(g.next.year) + ' 개편 예고</b>' + esc(g.next.notice) + '</div>' +
        '<p class="small muted" style="margin-top:10px">자작 문제은행: 8과목 총 <b>' + bankTotal + '문항</b> 수록 · 출처: ' + g.sources.map(esc).join(' · ') + '</p>' +
      '</section>';
  }

  function rnTopicHTML(s) {
    var bank = rnBank(s); var meta = rnSubjectMeta(s);
    var wrongN = rnWrongCount(s);
    var subChips = RN.guide.subjects.map(function (m) {
      return '<button class="chip lpn-sub-chip' + (ui.rnSubject === m.id ? ' picked' : '') + '" data-act="rn-subject" data-s="' + m.id + '">' + esc(m.short) + ' <small>' + rnBank(m.id).length + '</small></button>';
    }).join('');
    var stats = rnStats();
    return '<div class="lpn-subject-row" role="tablist" aria-label="과목 선택">' + subChips + '</div>' +
      '<section class="card lpn-topic-card">' +
        '<div class="hd"><h3>' + esc(meta.name) + '</h3><span class="tag">' + bank.length + '문항</span></div>' +
        '<p class="lpn-lead">' + esc(meta.note || '') + ' · 제67회 기준 ' + meta.count + '문항, 과락선 ' + meta.min + '점(40%) 이상.</p>' +
        '<p class="small muted">문제를 누르면 즉시 정답·해설이 나오고, 틀린 문제는 오답노트에 자동 저장돼요. 로그인한 계정에 학습 기록도 자동 동기화됩니다.</p>' +
        '<div class="lpn-actions"><button class="btn primary" data-act="rn-practice-start" data-s="' + s + '" id="rn-start-btn">▶ ' + esc(meta.short) + ' 연습 시작</button>' +
        (wrongN ? '<button class="btn" data-act="rn-practice-start" data-s="' + s + '" data-mode="wrong" id="rn-start-wrong-btn">오답 ' + wrongN + '문항 다시 풀기</button>' : '') + '</div>' +
        (stats.practice.answered ? '<p class="small muted">지금까지 연습 ' + stats.practice.answered + '문제 · 정답률 ' + Math.round(stats.practice.correct / Math.max(1, stats.practice.answered) * 100) + '%</p>' : '') +
      '</section>';
  }

  function rnPracticeHTML() {
    var p = rnSess.practice;
    if (!p) return rnTopicHTML(ui.rnSubject);
    var meta = rnSubjectMeta(p.subject);
    if (p.done) {
      var pct = Math.round(p.correct / Math.max(1, p.queue.length) * 100);
      var passLine = meta.min ? (pct >= 40 ? '✓ 과목 과락선(40%) 통과' : '⚠ 과락선(40%)에 ' + Math.max(0, meta.min - p.correct) + '점 부족') : '';
      return '<section class="card lpn-result" id="rn-practice-result">' +
        '<div class="hd"><h3>' + esc(meta.short) + ' 연습 결과</h3><span class="tag ' + (pct >= 40 ? 'ok' : 'warn') + '">' + pct + '%</span></div>' +
        '<div class="lpn-score-big"><b>' + p.correct + '</b><span>/ ' + p.queue.length + '문제 정답</span></div>' +
        (passLine ? '<p class="lpn-lead">' + passLine + '</p>' : '') +
        '<div class="lpn-actions"><button class="btn primary" data-act="rn-practice-start" data-s="' + esc(p.subject) + '">다시 풀기</button><button class="btn" data-act="rn-tab" data-tab="wrong">오답노트 보기 (' + rnWrongCount('all') + ')</button><button class="btn ghost" data-act="rn-practice-exit">과목 선택으로</button></div>' +
      '</section>';
    }
    var cur = p.queue[p.pos];
    var item = rnBank(cur.s)[cur.i];
    var q = item ? item.q : null;
    if (!q) return '<div class="empty"><b>문제를 불러오지 못했어요.</b></div>';
    var answered = p.picked != null;
    var ok = answered && p.picked === q.a;
    var opts = q.o.map(function (t, i) {
      var cls = '';
      if (answered) { if (i === q.a) cls = ' correct'; else if (i === p.picked) cls = ' wrong'; }
      return '<button class="lpn-opt' + cls + '" data-act="rn-pick" data-i="' + i + '"' + (answered ? ' disabled' : '') + '><span class="opt-no" aria-hidden="true">' + LPN_CIRCLE[i] + '</span><span class="opt-t">' + esc(t) + '</span></button>';
    }).join('');
    var fb = answered ? '<div class="lpn-fb ' + (ok ? 'ok' : 'bad') + '" role="status"><b>' + (ok ? '✓ 정답!' : '✗ 오답 — 정답은 ' + LPN_CIRCLE[q.a] + '번') + '</b><p>' + esc(q.ex) + '</p>' + qaWxHTML(q, p.picked) + (!ok ? '<p class="lpn-fb-save">오답노트에 자동 저장했어요.</p>' : '') + '</div>' : '';
    var nextLabel = p.pos === p.queue.length - 1 ? '결과 보기 →' : '다음 문제 →';
    return '<section class="card lpn-quiz-card" id="rn-practice-card">' +
      '<div class="lpn-quiz-top"><span class="tag key">' + esc(meta.short) + '</span><span class="small muted lpn-progress">' + (p.pos + 1) + ' / ' + p.queue.length + '</span><span class="lpn-correct-so-far small muted">정답 ' + p.correct + '</span><button class="mini-link" data-act="rn-practice-exit">그만 풀기</button></div>' +
      '<div class="bar lpn-progbar"><i style="width:' + Math.round(p.pos / p.queue.length * 100) + '%"></i></div>' +
      '<h3 class="lpn-q" id="rn-question">' + esc(q.q) + '</h3>' +
      '<div class="lpn-opts" role="group" aria-label="5지선다 선택지">' + opts + '</div>' + fb +
      (answered ? '<div class="lpn-next-row"><button class="btn primary block" data-act="rn-next" id="rn-next-btn">' + nextLabel + '</button></div>' : '') +
    '</section>';
  }

  function rnBuildMock() {
    var items = [];
    RN.guide.subjects.forEach(function (m) {
      var bank = rnBank(m.id);
      var need = Math.min(m.mock || 0, bank.length);
      shuffle(bank.map(function (x) { return x.i; })).slice(0, need).forEach(function (i) { items.push({ s: m.id, i: i }); });
    });
    return items;
  }

  function rnMockResult(answers) {
    var subjects = {};
    RN.guide.subjects.forEach(function (m) {
      var bankN = rnBank(m.id).length;
      subjects[m.id] = { correct: 0, max: 0, actual: m.count, min: m.min, pass: false, name: m.name, short: m.short };
    });
    var wrong = []; var score = 0; var totalMax = 0;
    answers.forEach(function (a, idx) {
      var q = rnBank(a.s)[a.i].q; var sm = subjects[a.s];
      sm.max++;
      if (a.pick === q.a) { sm.correct++; score++; }
      else wrong.push({ s: a.s, i: a.i, pick: a.pick, at: Date.now() });
    });
    Object.keys(subjects).forEach(function (k) {
      var s = subjects[k];
      s.pct = s.max ? Math.round(s.correct / s.max * 100) : 0;
      s.pass = s.max > 0 && s.pct >= 40;
      totalMax += s.max;
    });
    var allSub = Object.keys(subjects).every(function (k) { return subjects[k].pass; });
    var pct = Math.round(score / Math.max(1, totalMax) * 100);
    var pass = pct >= 60 && allSub;
    var equiv = Math.round(score / Math.max(1, totalMax) * 295);
    return { at: Date.now(), score: score, total: totalMax, pct: pct, equiv: equiv, passScore: 177, pass: pass, allSubjectsPass: allSub, subjects: subjects, wrong: wrong };
  }

  function rnMockHTML() {
    var m = rnSess.mock;
    var mockTotal = RN.guide.subjects.reduce(function (n, s) { return n + Math.min(s.mock || 0, rnBank(s.id).length); }, 0);
    if (!m) {
      var hist = rnHistory().slice().reverse();
      var last = hist[0];
      var ratio = RN.guide.subjects.map(function (s) { return s.short + ' ' + Math.min(s.mock || 0, rnBank(s.id).length); }).join(' · ');
      return '<section class="card lpn-mock-intro" id="rn-mock-intro">' +
        '<div class="hd"><h3>🎯 실전 모의고사</h3><span class="tag key">' + mockTotal + '문항 · 제67회 비율</span></div>' +
        '<p class="lpn-lead">제67회 8과목 비율을 그대로 축소해 <b>' + esc(ratio) + ' = ' + mockTotal + '문항</b>을 출제합니다. 제출하면 <b>총점 60% 이상 + 매 과목 40% 이상</b>을 자동 판정하고 295점 만점 환산 점수도 보여 줘요. 틀린 문제는 오답노트에 저장됩니다.</p>' +
        (last ? '<p class="lpn-last">최근 응시: <b>' + last.score + '점 / ' + last.total + '점</b> (' + last.pct + '%) · ' + (last.pass ? '합격' : '불합격') + ' <span class="small muted">(' + new Date(last.at).toLocaleDateString('ko-KR') + ')</span></p>' : '') +
        '<div class="lpn-actions"><button class="btn primary" data-act="rn-mock-start" id="rn-mock-start-btn">▶ 실전 모의고사 시작</button></div>' +
        (hist.length ? '<div class="lpn-history"><h4 class="lpn-sub">최근 모의고사 기록</h4>' + hist.slice(0, 6).map(function (x) {
          return '<div class="lpn-hist-row"><span>' + new Date(x.at).toLocaleDateString('ko-KR') + '</span><b>' + x.score + ' / ' + x.total + '점</b><span class="tag ' + (x.pass ? 'ok' : 'warn') + '">' + (x.pass ? '합격' : '불합격') + '</span></div>';
        }).join('') + '</div>' : '') +
      '</section>';
    }
    if (m.submitted && m.result) {
      var r = m.result;
      var subRows = RN.guide.subjects.map(function (s) {
        var x = r.subjects[s.id];
        return '<tr data-rn-res="' + s.id + '"><td>' + esc(s.name) + '</td><td class="num">' + x.correct + ' / ' + x.max + '</td><td class="num">' + x.pct + '%</td><td class="num"><span class="tag ' + (x.pass ? 'ok' : 'warn') + '">' + (x.pass ? '통과' : '과락') + '</span></td></tr>';
      }).join('');
      var wrongList = r.wrong.map(function (w) {
        var item = rnBank(w.s)[w.i].q; var sm = rnSubjectMeta(w.s);
        return '<div class="lpn-review-item"><div class="lpn-review-q"><span class="tag">' + esc(sm.short) + '</span> ' + esc(item.q) + '</div>' +
          '<p class="small">내 답: <b class="bad-t">' + (w.pick == null ? '미응답' : LPN_CIRCLE[w.pick] + ' ' + esc(item.o[w.pick])) + '</b></p>' +
          '<p class="small">정답: <b class="ok-t">' + LPN_CIRCLE[item.a] + ' ' + esc(item.o[item.a]) + '</b></p>' +
          '<p class="small muted">' + esc(item.ex) + '</p>' + qaWxHTML(item, w.pick) + '</div>';
      }).join('');
      return '<section class="card lpn-mock-result" id="rn-mock-result">' +
        '<div class="lpn-verdict-wrap"><div class="lpn-score-big"><b id="rn-mock-score">' + r.score + '</b><span>/ ' + r.total + '점 · ' + r.pct + '%</span></div>' +
        '<div class="lpn-verdict ' + (r.pass ? 'pass' : 'fail') + '" id="rn-mock-verdict">' + (r.pass ? '합격' : '불합격') + '</div></div>' +
        '<p class="lpn-lead" id="rn-mock-reason">295점 환산 <b>' + r.equiv + '점 / 295점</b> · ' + (r.pass ? '총점 60%(177점) 이상 + 매 과목 40% 이상을 모두 충족했습니다.' : (r.pct < 60 ? '총점이 60%(177점 환산) 이상이어야 하는데 ' + r.pct + '%예요. ' : '') + (!r.allSubjectsPass ? '과락(40% 미만) 과목이 있어 불합격입니다.' : '')) + '</p>' +
        '<table class="lpn-table lpn-result-table" id="rn-mock-subjects"><thead><tr><th>과목</th><th class="num">득점</th><th class="num">정답률</th><th class="num">판정</th></tr></thead><tbody>' + subRows + '</tbody></table>' +
        '<div class="lpn-actions"><button class="btn primary" data-act="rn-mock-start">다시 응시</button><button class="btn" data-act="rn-tab" data-tab="wrong">오답노트 보기 (' + rnWrongCount('all') + ')</button><button class="btn ghost" data-act="rn-mock-exit">모의고사 홈으로</button></div>' +
        (wrongList ? '<details class="lpn-review"><summary>틀린 문제 ' + r.wrong.length + '개 해설 보기</summary><div class="lpn-review-list">' + wrongList + '</div></details>' : '<p class="lpn-lead">틀린 문제가 없어요. 완벽해요! 🎉</p>') +
      '</section>';
    }
    var cur = m.items[m.pos]; var q = rnBank(cur.s)[cur.i].q; var meta = rnSubjectMeta(cur.s);
    var picked = m.answers[m.pos];
    var subIdx = 0, seen = 0;
    var subMax = Math.min(meta.mock || 0, rnBank(cur.s).length);
    RN.guide.subjects.forEach(function (s) { var mx = Math.min(s.mock || 0, rnBank(s.id).length); if (s.id === cur.s) subIdx = m.pos - seen + 1; seen += mx; });
    var opts = q.o.map(function (t, i) {
      return '<button class="lpn-opt' + (picked === i ? ' picked' : '') + '" data-act="rn-mock-pick" data-i="' + i + '" aria-pressed="' + (picked === i) + '"><span class="opt-no" aria-hidden="true">' + LPN_CIRCLE[i] + '</span><span class="opt-t">' + esc(t) + '</span></button>';
    }).join('');
    var answeredN = m.answers.filter(function (x) { return x != null; }).length;
    var lastQ = m.pos === m.items.length - 1;
    return '<section class="card lpn-mock-session" id="rn-mock-card">' +
      '<div class="lpn-quiz-top"><span class="tag key">' + esc(meta.short) + ' ' + subIdx + ' / ' + subMax + '</span><span class="small muted lpn-progress" id="rn-mock-progress">전체 ' + (m.pos + 1) + ' / ' + m.items.length + ' · 답함 ' + answeredN + '</span><button class="mini-link" data-act="rn-mock-exit">그만하기</button></div>' +
      '<div class="bar lpn-progbar"><i style="width:' + Math.round(m.pos / m.items.length * 100) + '%"></i></div>' +
      '<h3 class="lpn-q" id="rn-question">' + (m.pos + 1) + '. ' + esc(q.q) + '</h3>' +
      '<div class="lpn-opts" role="group" aria-label="5지선다 선택지">' + opts + '</div>' +
      '<div class="lpn-nav-row">' +
        '<button class="btn ghost" data-act="rn-mock-prev" id="rn-mock-prev-btn"' + (m.pos === 0 ? ' disabled' : '') + '>← 이전</button>' +
        (lastQ ? '<button class="btn primary" data-act="rn-mock-submit" id="rn-mock-submit-btn">제출하고 채점</button>' : '<button class="btn primary" data-act="rn-mock-next" id="rn-mock-next-btn"' + (picked == null ? ' disabled' : '') + '>다음 →</button>') +
      '</div>' +
    '</section>';
  }

  function rnWrongHTML() {
    var w = rnWrong();
    var keys = Object.keys(w).sort(function (a, b) { return (w[b].at || 0) - (w[a].at || 0); });
    if (!keys.length) return '<div class="empty" id="rn-wrong-empty"><span class="empty-ic" aria-hidden="true">📝</span><b>아직 오답이 없어요</b><p>과목별 연습이나 실전 모의고사에서 틀린 문제가 여기에 자동으로 모입니다.</p></div>';
    var cards = keys.map(function (k) {
      var x = w[k]; var bank = rnBank(x.s); var item = bank[x.i]; if (!item) return '';
      var q = item.q; var meta = rnSubjectMeta(x.s);
      return '<article class="card lpn-wrong-item" data-key="' + esc(k) + '">' +
        '<div class="hd"><span class="tag">' + esc(meta.short) + '</span><span class="small muted">틀린 횟수 ' + (x.wrongCount || 1) + '회</span></div>' +
        '<p class="lpn-wrong-q">' + esc(q.q) + '</p>' +
        '<p class="small">내가 고른 답: <b class="bad-t">' + (x.picked == null ? '미응답' : LPN_CIRCLE[x.picked] + ' ' + esc(q.o[x.picked])) + '</b></p>' +
        '<p class="small">정답: <b class="ok-t">' + LPN_CIRCLE[q.a] + ' ' + esc(q.o[q.a]) + '</b></p>' +
        '<div class="lpn-explain">' + esc(q.ex) + '</div>' + qaWxHTML(q, x.picked) +
        '<div class="lpn-actions"><button class="btn sm" data-act="rn-wrong-redo" data-k="' + esc(k) + '">다시 풀기</button><button class="btn sm ghost" data-act="rn-wrong-remove" data-k="' + esc(k) + '">삭제</button></div>' +
      '</article>';
    }).join('');
    return '<div class="lpn-wrong-head"><p class="lpn-lead">틀린 문제 <b>' + keys.length + '</b>개 · 맞히면 오답노트에서 자동으로 빠져요.</p>' +
      '<div class="lpn-actions"><button class="btn primary" data-act="rn-wrong-redo-all" id="rn-wrong-all-btn">오답 모두 다시 풀기</button></div></div>' +
      '<div class="lpn-wrong-list" id="rn-wrong-list">' + cards + '</div>';
  }

  function rnViewHTML() {
    if (!RN) return topNavHTML('skills') + '<div class="page"><div class="empty"><b>간호사 국시 준비 데이터를 불러오지 못했어요.</b></div></div>';
    var tab = ui.rnTab;
    if (['guide', 'practice', 'mock', 'wrong'].indexOf(tab) === -1) tab = 'guide';
    if (isGuest()) tab = 'guide'; /* v1.2.2 — 비로그인 둘러보기는 시험 가이드만 */
    var inner = tab === 'practice' ? rnPracticeHTML() : tab === 'mock' ? rnMockHTML() : tab === 'wrong' ? rnWrongHTML() : rnGuideHTML();
    var tabs = [['guide', '시험 가이드'], ['practice', '과목별 연습'], ['mock', '모의고사'], ['wrong', '오답노트']];
    var wn = rnWrongCount('all');
    return topNavHTML('skills') +
      '<div class="page lpn-page rn-page" data-rn-tab="' + tab + '">' +
        '<div class="lpn-head">' + modeSwitchHTML('rn') + '<div class="rn-head-side"><p class="lpn-kicker rn-kicker">📋 간호사 국가시험 준비</p><a class="rn-hours-link" href="#/hours" id="rn-hours-entry"><span aria-hidden="true">🎓</span> 이수시간 · 졸업기준 <span aria-hidden="true">→</span></a></div></div>' +
        '<div class="lpn-tabs" role="tablist" aria-label="간호사 국시 준비 메뉴">' + tabs.map(function (t) {
          var label = t[1];
          if (t[0] === 'wrong' && wn) label = '오답노트 <b>' + wn + '</b>';
          return '<button class="lpn-tab' + (tab === t[0] ? ' on' : '') + '" role="tab" aria-selected="' + (tab === t[0]) + '" data-act="rn-tab" data-tab="' + t[0] + '">' + label + '</button>';
        }).join('') + '</div>' +
        '<div class="lpn-body" id="rn-body">' + inner + '</div>' +
      '</div>';
  }

  function rnStartPractice(subject, mode) {
    var queue;
    if (mode === 'wrong') {
      var w = rnWrong(); var list = Object.keys(w).filter(function (k) { return subject === 'all' || w[k].s === subject; }).map(function (k) { return { s: w[k].s, i: w[k].i }; });
      queue = shuffle(list);
    } else {
      queue = shuffle(rnBank(subject)).map(function (x) { return { s: x.s, i: x.i }; });
    }
    if (!queue.length) return;
    rnSess.practice = { subject: subject === 'all' ? 'mixed' : subject, sourceSubject: subject, mode: mode || 'all', queue: queue, pos: 0, picked: null, correct: 0, done: false };
    if (ui.rnTab !== 'practice') { ui.rnTab = 'practice'; setRnTabStorage(); }
  }

  function rnHandleClick(act, t) {
    if (act === 'rn-tab') {
      var nextTab = t.getAttribute('data-tab') || 'guide';
      if (ui.rnTab !== nextTab && rnSess.mock && !rnSess.mock.submitted) { requestExit('rn-mock', { tab: nextTab }); return; }
      ui.rnTab = nextTab; setRnTabStorage();
      if (ui.rnTab !== 'practice') rnSess.practice = null;
      if (ui.rnTab !== 'mock') rnSess.mock = null;
      rerender(); window.scrollTo(0, 0); return;
    }
    if (act === 'rn-subject') { ui.rnSubject = t.getAttribute('data-s') || 'adult'; setRnSubjectStorage(); rnSess.practice = null; rerender(); return; }
    if (act === 'rn-practice-start') {
      var s = t.getAttribute('data-s') || ui.rnSubject; var md = t.getAttribute('data-mode') || 'all';
      rnStartPractice(s, md); rerender(); window.scrollTo(0, 0); return;
    }
    if (act === 'rn-practice-exit') { rnSess.practice = null; rerender(); window.scrollTo(0, 0); return; }
    if (act === 'rn-pick' && rnSess.practice && !rnSess.practice.done) {
      var p = rnSess.practice; if (p.picked != null) return;
      var cur = p.queue[p.pos]; var q = rnBank(cur.s)[cur.i].q; var pick = +t.getAttribute('data-i');
      p.picked = pick;
      var ok = pick === q.a;
      var st = rnStats(); st.practice.answered++; if (ok) st.practice.correct++;
      store.set('rn.stats', st); if (AUTH) AUTH.scheduleSync();
      if (ok) { p.correct++; if (rnWrongRemove(rnWrongKey(cur.s, cur.i))) { st.wrongCleared = (+st.wrongCleared || 0) + 1; store.set('rn.stats', st); } markActivity(); }
      else { rnWrongRecord(cur.s, cur.i, pick); }
      rerender(); return;
    }
    if (act === 'rn-next' && rnSess.practice) {
      var pp = rnSess.practice; if (pp.picked == null) return;
      pp.picked = null;
      if (pp.pos < pp.queue.length - 1) pp.pos++; else pp.done = true;
      rerender(); window.scrollTo(0, 0); return;
    }
    if (act === 'rn-mock-start') {
      var items = rnBuildMock();
      rnSess.mock = { items: items, pos: 0, answers: items.map(function () { return null; }), submitted: false, result: null, startedAt: Date.now() };
      rerender(); window.scrollTo(0, 0); return;
    }
    if (act === 'rn-mock-exit') {
      if (rnSess.mock && !rnSess.mock.submitted) { requestExit('rn-mock', { view: 'rn-mock-exit' }); return; }
      rnSess.mock = null; rerender(); window.scrollTo(0, 0); return;
    }
    if (act === 'rn-mock-pick' && rnSess.mock && !rnSess.mock.submitted) {
      rnSess.mock.answers[rnSess.mock.pos] = +t.getAttribute('data-i'); rerender(); return;
    }
    if (act === 'rn-mock-next' && rnSess.mock) { if (rnSess.mock.pos < rnSess.mock.items.length - 1) rnSess.mock.pos++; rerender(); window.scrollTo(0, 0); return; }
    if (act === 'rn-mock-prev' && rnSess.mock) { if (rnSess.mock.pos > 0) rnSess.mock.pos--; rerender(); window.scrollTo(0, 0); return; }
    if (act === 'rn-mock-submit' && rnSess.mock && !rnSess.mock.submitted) {
      var m = rnSess.mock;
      var answers = m.items.map(function (it, idx) { return { s: it.s, i: it.i, pick: m.answers[idx] }; });
      var result = rnMockResult(answers);
      m.answers = answers.map(function (a) { return a.pick; }); m.submitted = true; m.result = result;
      result.wrong.forEach(function (w) { rnWrongRecord(w.s, w.i, w.pick); });
      var hist = rnHistory();
      hist.push({ at: result.at, score: result.score, total: result.total, pct: result.pct, equiv: result.equiv, pass: result.pass, subjects: Object.keys(result.subjects).reduce(function (o, k) { o[k] = result.subjects[k].correct; return o; }, {}) });
      rnSaveHistory(hist);
      var st2 = rnStats(); st2.mock = { runs: (st2.mock && st2.mock.runs || 0) + 1, best: Math.max((st2.mock && st2.mock.best) || 0, result.score), last: result.score, passCount: (st2.mock && st2.mock.passCount || 0) + (result.pass ? 1 : 0), lastAt: result.at };
      store.set('rn.stats', st2); if (AUTH) AUTH.scheduleSync();
      markActivity();
      rerender(); window.scrollTo(0, 0); return;
    }
    if (act === 'rn-wrong-remove') { rnWrongRemove(t.getAttribute('data-k')); rerender(); return; }
    if (act === 'rn-wrong-redo') {
      var k = t.getAttribute('data-k'); var w = rnWrong(); var x = w[k];
      if (!x) return;
      rnSess.practice = { subject: x.s, sourceSubject: x.s, mode: 'single', queue: [{ s: x.s, i: x.i }], pos: 0, picked: null, correct: 0, done: false };
      ui.rnTab = 'practice'; setRnTabStorage(); rerender(); window.scrollTo(0, 0); return;
    }
    if (act === 'rn-wrong-redo-all') { rnStartPractice('all', 'wrong'); rerender(); window.scrollTo(0, 0); return; }
  }

  /* ───────── v2.0.1 → v2.6.2 — OSCE·술기 2분 핵심 영상 (공통 가이드 1편 + 핵심기본간호술 1~20번 + 확장 임상 술기 21~30번 = 31편) ─────────
     · assets/videos/*.mp4 는 720×1280 스트리밍용(각 20MB 이하 · faststart). 서비스 워커 프리캐시에서 제외하고
       <video controls playsinline preload="metadata"> 온디맨드 재생만 사용합니다.
     · 확장 임상 술기 10종(21~30번)까지 30종 전 술기에 영상이 연결됩니다(2026-12-22 v2.6.2). */
  var VIDEO_DIR = 'assets/videos/';
  var VIDEO_GUIDE_FILE = 'osce_guide_shorts_2m.mp4';
  var SKILL_VIDEO_FILES = {
    1: 'osce_01_vital_signs.mp4', 2: 'osce_02_oral_medication.mp4', 3: 'osce_03_im_injection.mp4',
    4: 'osce_04_sc_injection.mp4', 5: 'osce_05_id_injection.mp4', 6: 'osce_06_iv_infusion.mp4',
    7: 'osce_07_blood_transfusion.mp4', 8: 'osce_08_ng_feeding.mp4', 9: 'osce_09_straight_cath.mp4',
    10: 'osce_10_indwelling_cath.mp4', 11: 'osce_11_enema.mp4', 12: 'osce_12_preop_care.mp4',
    13: 'osce_13_postop_care.mp4', 14: 'osce_14_admission_care.mp4', 15: 'osce_15_ppe_waste.mp4',
    16: 'osce_16_spo2_ekg.mp4', 17: 'osce_17_nasal_cannula.mp4', 18: 'osce_18_et_suction.mp4',
    19: 'osce_19_trach_care.mp4', 20: 'osce_20_bls_aed.mp4',
    21: 'osce_21_12lead_ecg.mp4', 22: 'osce_22_bst_insulin_pen.mp4', 23: 'osce_23_wound_dressing.mp4',
    24: 'osce_24_ltube_insertion.mp4', 25: 'osce_25_cvc_dressing.mp4', 26: 'osce_26_chest_tube.mp4',
    27: 'osce_27_fetal_heart_sound.mp4', 28: 'osce_28_newborn_care.mp4', 29: 'osce_29_team_cpr.mp4',
    30: 'osce_30_piv_insertion.mp4'
  };
  function skillVideoInfo(id) {
    var f = SKILL_VIDEO_FILES[id], sk = BY_ID[id];
    if (!f || !sk) return null;
    return {
      kind: 'skill', id: id, num: pad2(id), file: VIDEO_DIR + f, title: sk.name,
      kicker: (sk.extra ? '🎬 확장 임상술기 ' : '🎬 핵심기본간호술 ') + pad2(id) + '번 · 2분 핵심 영상'
    };
  }
  function guideVideoInfo() {
    return { kind: 'guide', file: VIDEO_DIR + VIDEO_GUIDE_FILE, title: 'OSCE 2분 핵심 가이드', kicker: '🎬 OSCE 실전 모의시험 · 공통 가이드' };
  }
  function videoGuestLabel(info) { return info && info.kind === 'guide' ? 'OSCE 2분 핵심 가이드 영상' : '술기 2분 영상'; }
  function videoBtnAttrs(info) {
    return ' data-act="video-open" data-vkind="' + info.kind + '"' + (info.kind === 'skill' ? ' data-vid="' + info.id + '"' : '') +
      (isGuest() ? ' data-guest-lock="' + esc(videoGuestLabel(info)) + '"' : '');
  }
  function videoInfoFromBtn(t) {
    var kind = t.getAttribute('data-vkind') || '';
    if (kind === 'guide') return guideVideoInfo();
    if (kind === 'skill') return skillVideoInfo(+t.getAttribute('data-vid'));
    return null;
  }
  var videoModal = null;      /* 열려 있는 영상 팝업 정보 { kind, id, file, title, kicker, rate } */
  var videoLastFocus = null;  /* 닫을 때 초점을 돌려줄 버튼 */
  /* v2.61.0 — 영상 배속(0.5·1.0·1.25·1.5·2.0×) · 10초 이동 · 선호 배속을 localStorage에 기억 */
  var VIDEO_SPEEDS = [0.5, 1.0, 1.25, 1.5, 2.0];
  function videoSpeedPref() {
    var v = parseFloat(store.get('video.speed', 1));
    for (var i = 0; i < VIDEO_SPEEDS.length; i++) if (Math.abs(VIDEO_SPEEDS[i] - v) < 1e-6) return VIDEO_SPEEDS[i];
    return 1.0;
  }
  function videoSpeedLabel(r) { return (Math.abs(r - Math.round(r)) < 1e-6 ? r.toFixed(1) : String(r)) + '×'; }
  function videoCtrlHTML(rate) {
    var speeds = VIDEO_SPEEDS.map(function (r) {
      var on = Math.abs(r - rate) < 1e-6;
      return '<button type="button" class="sv-speed' + (on ? ' on' : '') + '" id="sv-speed-' + (Math.abs(r - Math.round(r)) < 1e-6 ? r.toFixed(1) : String(r)).replace('.', '_') + '" data-act="video-speed" data-rate="' + r + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + videoSpeedLabel(r) + '</button>';
    }).join('');
    return '<div class="sv-ctrl" id="sv-ctrl">' +
      '<div class="sv-speeds" role="group" aria-label="재생 배속">' + speeds + '</div>' +
      '<div class="sv-skips" role="group" aria-label="10초 이동">' +
        '<button type="button" class="sv-skip" id="sv-skip-back" data-act="video-skip" data-sec="-10" aria-label="10초 뒤로">↺ 10초</button>' +
        '<button type="button" class="sv-skip" id="sv-skip-fwd" data-act="video-skip" data-sec="10" aria-label="10초 앞으로">10초 ↻</button>' +
      '</div>' +
    '</div>';
  }
  function videoModalHTML(info) {
    var rate = typeof info.rate === 'number' ? info.rate : videoSpeedPref();
    return '<div class="sv-wrap" id="skill-video-modal" data-act="video-backdrop">' +
      '<div class="sv-dialog" role="dialog" aria-modal="true" aria-labelledby="sv-title" aria-describedby="sv-sub">' +
        '<div class="sv-head">' +
          '<div class="sv-head-t"><span class="sv-kicker" id="sv-sub">' + esc(info.kicker) + '</span><b class="sv-title" id="sv-title">' + esc(info.title) + '</b></div>' +
          '<button type="button" class="sv-close" id="sv-close" data-act="video-close" aria-label="영상 닫기">✕</button>' +
        '</div>' +
        '<div class="sv-stage">' +
          '<video id="skill-video-el" class="sv-video" src="' + esc(info.file) + '" controls playsinline webkit-playsinline preload="metadata" aria-label="' + esc(info.title) + ' 2분 영상"></video>' +
          '<span class="sv-jump" id="sv-skip-note" role="status" aria-live="polite"></span>' +
        '</div>' +
        videoCtrlHTML(rate) +
        '<p class="sv-foot">닫으면 재생이 바로 멈춰요 · 배속과 10초 이동으로 빠르게 복습해요</p>' +
      '</div>' +
    '</div>';
  }
  /* 선택한 배속을 실제 <video>.playbackRate에 반영하고 배속 버튼 강조를 갱신 */
  function applyVideoSpeed(rate) {
    var el = document.getElementById('skill-video-el');
    if (el) { try { el.playbackRate = rate; } catch (e) {} }
    if (videoModal) videoModal.rate = rate;
    var btns = document.querySelectorAll('#sv-ctrl .sv-speed');
    for (var i = 0; i < btns.length; i++) {
      var on = Math.abs(parseFloat(btns[i].getAttribute('data-rate')) - rate) < 1e-6;
      btns[i].classList.toggle('on', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    return rate;
  }
  var videoJumpTimer = null;
  var videoBlobCache = { file: '', url: '' };   /* Range 미지원 호스트(Cloudflare Pages 등) 대응: 통째로 받은 blob URL 캐시 */
  var videoBlobPending = false;
  function videoSpeedNow() { return (videoModal && typeof videoModal.rate === 'number') ? videoModal.rate : 1; }
  function videoUseBlobUrl(url, resumeAt, playing, cb) {
    var el = document.getElementById('skill-video-el');
    if (!el) return;
    var onMeta = function () {
      el.removeEventListener('loadedmetadata', onMeta);
      try { el.currentTime = resumeAt || 0; } catch (e) {}
      try { el.playbackRate = videoSpeedNow(); } catch (e1) {}
      if (playing) { try { var pr = el.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e2) {} }
      if (cb) setTimeout(cb, 80);
    };
    el.addEventListener('loadedmetadata', onMeta);
    el.src = url;
    try { el.load(); } catch (e3) {}
  }
  /* video.seekable이 비어 있으면(Range 200 응답 호스트) 영상 전체를 blob으로 받아 교체해 탐색 가능하게 한다 */
  function videoPrepareBlob(cb) {
    var el = document.getElementById('skill-video-el');
    if (!el || !videoModal) return;
    if (videoBlobCache.file === videoModal.file && videoBlobCache.url) {
      if (el.currentSrc !== videoBlobCache.url) videoUseBlobUrl(videoBlobCache.url, el.currentTime || 0, !el.paused, cb);
      else if (cb) cb();
      return;
    }
    if (videoBlobPending) return;
    /* 다른 영상의 blob이 남아 있으면 먼저 해제(현재 재생 중인 URL은 유지) */
    if (videoBlobCache.url && videoBlobCache.file !== videoModal.file) clearVideoBlobCache();
    videoBlobPending = true;
    var file = videoModal.file;
    var cur = el.currentTime || 0;
    var playing = !el.paused;
    var note = document.getElementById('sv-skip-note');
    if (note) { note.textContent = '영상 준비 중…'; note.classList.add('show'); }
    fetch(file).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.blob(); }).then(function (blob) {
      videoBlobPending = false;
      if (!videoModal || videoModal.file !== file) return;
      if (videoBlobCache.url) { try { URL.revokeObjectURL(videoBlobCache.url); } catch (e0) {} }
      videoBlobCache = { file: file, url: URL.createObjectURL(blob) };
      videoUseBlobUrl(videoBlobCache.url, cur, playing, cb);
    }).catch(function () {
      videoBlobPending = false;
      if (note) { note.textContent = '탐색을 준비하지 못했어요'; setTimeout(function () { note.classList.remove('show'); }, 1200); }
    });
  }
  function videoSkipBy(sec) {
    var el = document.getElementById('skill-video-el');
    if (!el) return 0;
    var seekEnd = (el.seekable && el.seekable.length) ? el.seekable.end(0) : 0;
    if (seekEnd < 0.5) {
      /* 탐색 불가 호스트: blob으로 받은 뒤 같은 이동을 다시 실행 */
      videoPrepareBlob(function () { videoSkipBy(sec); });
      return 0;
    }
    var dur = isFinite(el.duration) && el.duration > 0 ? el.duration : 0;
    var from = isFinite(el.currentTime) ? el.currentTime : 0;
    var to = from + sec;
    if (to < 0) to = 0;
    if (dur && to > dur) to = dur;
    try { el.currentTime = to; } catch (e) {}
    var note = document.getElementById('sv-skip-note');
    if (note) {
      note.textContent = (sec < 0 ? '−' : '+') + Math.abs(sec) + '초';
      note.classList.add('show');
      if (videoJumpTimer) clearTimeout(videoJumpTimer);
      videoJumpTimer = setTimeout(function () { note.classList.remove('show'); }, 900);
    }
    return to;
  }
  /* 닫을 때 반드시 일시정지 + 소스 해제(닫힌 뒤 소리가 남지 않게) */
  function stopSkillVideo() {
    var el = document.getElementById('skill-video-el');
    if (!el) return;
    try { el.pause(); } catch (e) {}
    try { el.removeAttribute('src'); el.load(); } catch (e2) {}
  }
  /* v2.61.0 — 더 이상 쓰지 않는 blob URL은 즉시 해제(모바일 Safari 메모리 누수 방지) */
  function clearVideoBlobCache() {
    if (videoBlobCache && videoBlobCache.url) { try { URL.revokeObjectURL(videoBlobCache.url); } catch (e0) {} }
    videoBlobCache = { file: '', url: '' };
  }
  function closeVideoModal() {
    stopSkillVideo();
    clearVideoBlobCache();
    var m = document.getElementById('skill-video-modal');
    if (m && m.parentNode) m.parentNode.removeChild(m);
    videoModal = null;
    try { document.documentElement.classList.remove('sv-open'); } catch (e) {}
    if (videoLastFocus && videoLastFocus.focus) { try { videoLastFocus.focus({ preventScroll: true }); } catch (e2) {} }
    videoLastFocus = null;
  }
  function openVideoModal(info) {
    if (!info) return;
    if (isGuest()) { guestLock(videoGuestLabel(info)); return; }
    if (videoModal) closeVideoModal();
    videoLastFocus = (document.activeElement && document.activeElement.focus) ? document.activeElement : null;
    info.rate = videoSpeedPref();
    videoModal = info;
    document.body.insertAdjacentHTML('beforeend', videoModalHTML(info));
    try { document.documentElement.classList.add('sv-open'); } catch (e) {}
    var el = document.getElementById('skill-video-el');
    if (el) {
      try { el.playbackRate = info.rate; } catch (e0) {}
      /* iOS Safari 등은 재생 시작·메타 로드 때 배속이 1.0×로 되돌아가는 경우가 있어 다시 반영 */
      el.addEventListener('loadedmetadata', function () { try { el.playbackRate = (videoModal && videoModal.rate) || 1; } catch (e1) {} });
      el.addEventListener('play', function () { try { el.playbackRate = (videoModal && videoModal.rate) || 1; } catch (e2) {} });
      /* 같은 영상을 이미 blob으로 받아 둔 경우(Range 미지원 호스트) 바로 탐색 가능한 blob URL 사용 */
      if (videoBlobCache.file === info.file && videoBlobCache.url) {
        try { el.src = videoBlobCache.url; el.load(); } catch (e3) {}
      }
    }
    var btn = document.getElementById('sv-close');
    if (btn && btn.focus) { try { btn.focus({ preventScroll: true }); } catch (e2) {} }
  }

  /* ───────── ④-b 랜덤 OSCE 실전 모의시험 (ns.osce) ───────── */
  function osceActive() { return !!(osce && osce.case); }
  function osceLabCase(id) { return (osce && osce.case && osce.stage === 'sim' && osce.case.skill === id) ? osce.case : null; }
  function osceLimitStr(sec) { return fmtTimeSec(sec); }
  function osceRemainSec() {
    if (!osce) return 0;
    if (!osce.startAt) return osce.limitSec;
    var end = osce.finishedAt || Date.now();
    return Math.round(osce.limitSec - (end - osce.startAt) / 1000);
  }
  function osceClockText(sec) {
    var neg = sec < 0, a = Math.abs(Math.round(sec));
    return (neg ? '+' : '') + pad2(Math.floor(a / 60)) + ':' + pad2(a % 60);
  }
  function stopOsceTicker() { if (osceTimerId) { clearInterval(osceTimerId); osceTimerId = null; } }
  function syncOsceTicker() {
    var on = route().view === 'osce' && osce && osce.stage === 'sim' && osce.startAt && !osce.finishedAt;
    if (!on) { stopOsceTicker(); return; }
    if (!osceTimerId) {
      osceTimerId = setInterval(function () {
        var el = document.getElementById('osce-clock');
        if (!el) return;
        var rem = osceRemainSec();
        el.textContent = osceClockText(rem);
        el.className = 'osce-hud-clock' + (rem < 0 ? ' over' : rem <= 60 ? ' warn' : '');
      }, 500);
    }
  }
  function osceStartSkill(skillId, opts) {
    opts = opts || {};
    if (!OS || !BY_ID[skillId]) return;
    var c = (opts.forceArc && OS.buildWithArc)
      ? OS.buildWithArc(skillId, opts.forceArc, opts.prevId || null, Math.random)
      : OS.buildRandomForSkill(skillId, opts.prevId || null, Math.random);
    if (!c) return;
    osceLastTplId = c.id;
    osce = { case: c, stage: 'brief', startAt: null, finishedAt: null, limitSec: Math.max(60, (BY_ID[skillId].minutes || 10) * 60), report: null, chartOpen: false };
    lab = null; ui.labDrawer = null; stopOsceTicker();
  }
  function osceBeginSim() {
    if (!osce || !osce.case) return;
    osce.stage = 'sim'; osce.startAt = Date.now(); osce.finishedAt = null;
    lab = null;
    resetLab(osce.case.skill);
    syncOsceTicker();
    rerender();
    window.scrollTo(0, 0);
  }
  function osceFinish() {
    if (!osce || !lab || !osce.case) return;
    var c = osce.case, sk = BY_ID[c.skill];
    var errors = (lab.errors || []).slice();
    var emergencyErr = errors.filter(function (e) { return e.kind === 'emergency'; });
    var hygErr = errors.filter(function (e) { return e.kind === 'hygiene'; });
    var supplyErr = errors.filter(function (e) { return e.kind === 'wrong-item' || e.kind === 'missing-item' || e.kind === 'rx' || e.kind === 'fluid'; });
    var procErr = errors.filter(function (e) { return e.kind === 'choice' || e.kind === 'num' || e.kind === 'order' || e.kind === 'gfx' || e.kind === 'scenario' || e.kind === 'report'; });
    var elapsedSec = Math.max(1, Math.round((Date.now() - osce.startAt) / 1000));
    var over = elapsedSec > osce.limitSec;
    /* v1.2.0 — 전반 난이도 대폭 상향: 배점 재조정 · 오답 감점 가중
       시나리오 상황 대응 24(오답 1건당 −12) · 손위생 10 · 물품·처방 확인 16(오답 1건당 −4) ·
       술기 수행·시나리오 판단 40(오답 1건당 −6) · 제한시간 10(초과 −5) = 100점 */
    var emergencyScore = Math.max(0, 24 - 12 * emergencyErr.length);
    /* 손위생 10점: 미실시 −10 · 손위생 전 접촉(지연) −4 · 물·비누 손씻기 6단계 순서 오류 1회당 −2(최대 −6).
       orderErrors(카드를 잘못된 순서로 누른 횟수)도 시험 점수에 포함한다. */
    var hygOrderN = (lab.orderErrors || []).length;
    var hygLatePts = (lab.hygCount > 0 && hygErr.length) ? 4 : 0;
    var hygOrderPts = (lab.hygCount > 0 && hygOrderN > 0) ? Math.min(6, hygOrderN * 2) : 0;
    if (hygLatePts + hygOrderPts > 10) hygOrderPts = 10 - hygLatePts;
    var hygieneScore = lab.hygCount > 0 ? (10 - hygLatePts - hygOrderPts) : 0;
    var supplyScore = Math.max(0, 16 - 4 * supplyErr.length);
    var procedureScore = Math.max(0, 40 - 6 * procErr.length);
    var timeScore = over ? 5 : 10;
    var total = emergencyScore + hygieneScore + supplyScore + procedureScore + timeScore;
    var pass = total >= 80;
    var em = c.emergency || null;
    var emCorrect = em ? em.opts.filter(function (o) { return o.ok; })[0] : null;
    var breakdown = [
      { key: 'emergency', label: '시나리오 상황 대응', got: emergencyScore, max: 24, note: emergencyErr.length ? '시술 중 반응·돌발 대처 오류 ' + emergencyErr.length + '건' : '시술 중 반응·돌발 대처 정확' },
      { key: 'hygiene', label: '손위생', got: hygieneScore, max: 10, note: hygieneScore === 10 ? '올바르게 수행' : (lab.hygCount === 0 ? '손위생 누락' : [hygLatePts ? '손위생 지연' : '', hygOrderN ? '손씻기 순서 오류 ' + hygOrderN + '회' : ''].filter(Boolean).join(' · ')) },
      { key: 'supply', label: '물품·처방 확인', got: supplyScore, max: 16, note: supplyErr.length ? '오류 ' + supplyErr.length + '건' : '이상 없음' },
      { key: 'procedure', label: '술기 수행·시나리오 판단', got: procedureScore, max: 40, note: procErr.length ? '오류 ' + procErr.length + '건' : '모든 단계 정확' },
      { key: 'time', label: '제한시간 준수', got: timeScore, max: 10, note: over ? '제한시간 초과 −5점' : '제한시간 내 완료' }
    ];
    /* ── 최종 성적표용 감점 요인 상세 — 시험 중에는 알리지 않고 여기서 한 번에 공개 ── */
    function splitLoss(loss, n) {
      var out = [];
      if (n <= 0) return out;
      var base = Math.floor(loss / n), rem = loss - base * n;
      for (var i = 0; i < n; i++) out.push(base + (i < rem ? 1 : 0));
      return out;
    }
    var supPts = splitLoss(16 - supplyScore, supplyErr.length);
    var procPts = splitLoss(40 - procedureScore, procErr.length);
    var emerPts = splitLoss(24 - emergencyScore, emergencyErr.length);
    var si = 0, pi = 0, ei = 0;
    var supplyItemName = { 'wrong-item': '필요 없는 물품 선택', 'missing-item': '물품 누락', 'rx': '처방 확인 누락', 'fluid': '수액·약물 점검 누락' };
    var procItemName = { 'choice': '단계 선택 오류', 'num': '수치 입력 오류', 'order': '순서 배열 오류', 'gfx': '그래픽 술기 오류', 'scenario': '시나리오 판단 오류', 'report': '보고·기록 오류' };
    var deductions = [];
    errors.forEach(function (e) {
      if (e.kind === 'hygiene') return; /* 손위생은 아래에서 점수 반영분 1건으로 정리 */
      var pts = 0, item = '', cat = '술기 수행';
      if (e.kind === 'emergency') { pts = emerPts[ei++] || 0; item = '시술 중 반응 오답'; cat = '시나리오 상황 대응'; }
      else if (e.kind === 'wrong-item' || e.kind === 'missing-item' || e.kind === 'rx' || e.kind === 'fluid') { pts = supPts[si++] || 0; item = e.dedItem || supplyItemName[e.kind] || '물품·처방 오류'; cat = '물품·처방 확인'; }
      else { pts = procPts[pi++] || 0; item = procItemName[e.kind] || '술기 오류'; cat = e.kind === 'scenario' ? '시나리오 판단' : e.kind === 'report' ? '보고·기록' : '술기 수행'; }
      deductions.push({ item: item, points: pts, reason: e.text, stage: e.stage || '', category: cat, kind: e.kind });
    });
    if (hygieneScore < 10) {
      if (lab.hygCount === 0) {
        /* 손위생을 아예 마치지 않음 — 손위생 10점 전액 감점(순서 오류가 있었다면 사유에 함께 표기) */
        var missReason = (hygErr.length ? hygErr[0].text + ' · 손위생을 시행하지 않음' : '환자·물품을 만지기 전에 손위생을 시행하지 않음') +
          (hygOrderN ? ' · 손씻기 6단계 순서 오류 ' + hygOrderN + '회' : '');
        deductions.push({ item: '손위생 누락', points: 10, reason: missReason, stage: (hygErr[0] && hygErr[0].stage) || '손위생', category: '손위생', kind: 'hygiene' });
      } else {
        if (hygLatePts > 0) {
          deductions.push({ item: '손위생 지연', points: hygLatePts, reason: (hygErr[0] ? hygErr[0].text : '손위생 전에 환자·물품을 먼저 만짐') + ' — 손위생을 뒤늦게 시행함', stage: (hygErr[0] && hygErr[0].stage) || '손위생', category: '손위생', kind: 'hygiene' });
        }
        if (hygOrderPts > 0) {
          deductions.push({
            item: '손씻기 6단계 순서 오류', points: hygOrderPts,
            reason: '손씻기 6단계 순서 오류 ' + hygOrderN + '회 — 차례가 아닌 카드를 ' + hygOrderN + '회 선택함' + (hygOrderN > 3 ? ' (손위생 순서 감점 상한 −6점 적용)' : ' (1회당 −2점)'),
            stage: '손위생 · 물·비누 손씻기', category: '손위생', kind: 'hygiene-order'
          });
        }
      }
    }
    if (over) {
      deductions.push({
        item: '제한시간 초과', points: 5, category: '제한시간 준수',
        reason: '제한시간 ' + fmtTimeSec(osce.limitSec) + '을 ' + fmtTimeSec(elapsedSec - osce.limitSec) + ' 초과했어요 (소요 ' + fmtTimeSec(elapsedSec) + ')',
        stage: '제한시간', kind: 'time'
      });
    }
    /* ── 이번 시나리오 핵심 임상 포인트: 단계별 내 선택·정답 정리 ── */
    var scnInfo = c.scenario || null;
    var scnResults = [];
    if (scnInfo) {
      (lab.steps || []).forEach(function (st, i) {
        if (!st.scenarioKind) return;
        var sOpts = st.opts || [];
        var sOk = sOpts.filter(function (o) { return o.ok; })[0];
        var sPickIdx = (lab.picks && lab.picks[i] != null) ? lab.picks[i] : null;
        var sPicked = sPickIdx != null ? sOpts[sPickIdx] : null;
        scnResults.push({
          kind: st.scenarioKind, tag: st.tag, banner: (st.scenarioKind === 'mid' || st.scenarioKind === 'event') ? (st.emergency || st.scenarioBanner || '') : (st.scenarioBanner || ''),
          q: st.q || '', okText: sOk ? sOk.t : '', okFb: sOk ? sOk.fb : '',
          pickedText: sPicked ? sPicked.t : '', pickedOk: !!(sPicked && sPicked.ok)
        });
      });
    }
    var deducted = deductions.reduce(function (a, d) { return a + d.points; }, 0);
    var report = {
      score: total, pass: pass, at: Date.now(), elapsedSec: elapsedSec, limitSec: osce.limitSec, over: over,
      skill: c.skill, skillName: sk ? sk.name : '', caseLabel: c.label, patient: c.patient, vitals: c.vitals, allergy: c.patient.allergy,
      judgement: (c.judgement && c.judgement.length) ? c.judgement : (window.NS_OSCE && NS_OSCE.computeJudge ? NS_OSCE.computeJudge(c) : []),
      scenario: scnInfo, scenarioResults: scnResults,
      breakdown: breakdown, deductions: deductions, deducted: deducted, errors: errors, emergencyQuestion: em ? em.q : '', emergencyCorrect: emCorrect ? emCorrect.t : '', emergencyFb: emCorrect ? emCorrect.fb : '',
      labScore: lab.score, verdict: pass ? '합격 (PASS)' : '불합격 (재도전)'
    };
    osce.stage = 'done'; osce.finishedAt = Date.now(); osce.report = report;
    stopOsceTicker();
    var prev = store.get('osce', null);
    if (!prev || typeof prev !== 'object' || Array.isArray(prev)) prev = {};
    var bySkill = prev.bySkill && typeof prev.bySkill === 'object' ? prev.bySkill : {};
    var sr = bySkill[c.skill] || { best: 0, last: 0, runs: 0, passCount: 0, at: 0 };
    var entry = { at: report.at, skill: c.skill, skillName: report.skillName, caseLabel: c.label, scenarioLabel: c.scenario ? c.scenario.arcLabel : '', patientName: c.patient.name, score: total, pass: pass, elapsedSec: elapsedSec, limitSec: osce.limitSec };
    var saved = {
      best: Math.max(typeof prev.best === 'number' ? prev.best : 0, total),
      last: total,
      runs: (typeof prev.runs === 'number' ? prev.runs : 0) + 1,
      passCount: (typeof prev.passCount === 'number' ? prev.passCount : 0) + (pass ? 1 : 0),
      at: report.at,
      bestTimeSec: (pass && (prev.bestTimeSec == null || elapsedSec < prev.bestTimeSec)) ? elapsedSec : (prev.bestTimeSec != null ? prev.bestTimeSec : null),
      history: [entry].concat(Array.isArray(prev.history) ? prev.history : []).slice(0, 12),
      bySkill: bySkill
    };
    bySkill[c.skill] = {
      best: Math.max(typeof sr.best === 'number' ? sr.best : 0, total),
      last: total, runs: (sr.runs || 0) + 1, passCount: (sr.passCount || 0) + (pass ? 1 : 0), at: report.at
    };
    store.set('osce', saved);
    markActivity();
  }

  function osceRecordHTML() {
    var o = store.get('osce', null);
    var has = !!(o && typeof o === 'object' && o.runs);
    var last = has && Array.isArray(o.history) && o.history[0] ? o.history[0] : null;
    return '<section class="card osce-rec-card" aria-label="랜덤 OSCE 모의시험 기록">' +
      '<div class="hd"><h3>🎲 실전 모의시험</h3><span class="small muted">' + (has ? '응시 ' + o.runs + '회' : '기록 없음') + '</span></div>' +
      (has
        ? '<div class="osce-rec-stats"><div><span>최고</span><b>' + o.best + '점</b></div><div><span>최근</span><b>' + o.last + '점</b></div><div><span>합격</span><b>' + (o.passCount || 0) + '회</b></div></div>' +
          (last ? '<p class="osce-rec-last">최근 응시 · <b>' + esc(last.skillName) + '</b> · ' + esc(last.caseLabel) + (last.scenarioLabel ? ' · ' + esc(last.scenarioLabel) : '') + ' (' + esc(last.patientName) + ') · ' + last.score + '점 ' + (last.pass ? '합격' : '불합격') + '</p>' : '')
        : '<p class="small muted" style="margin-top:6px">술기를 고르면 매번 다른 환자·바이탈·처방·시나리오로 실전처럼 연습해요.</p>') +
      '<a class="btn primary sm osce-rec-go" href="#/osce">🎲 ' + (has ? '다시 모의시험 보기' : '첫 모의시험 시작') + '</a>' +
    '</section>';
  }

  function osceViewHTML() {
    if (!osce || !osce.case) return oscePickerHTML();
    if (osce.stage === 'done' && osce.report) return osceReportHTML();
    if (osce.stage === 'sim') {
      var sk = BY_ID[osce.case.skill];
      if (!sk || !LAB[sk.id]) { osce.stage = 'brief'; return osceBriefHTML(); }
      if (!lab || lab.id !== sk.id) resetLab(sk.id);
      return '<div id="sim2d-host" class="sim2d-host"></div>' + (osce.chartOpen ? osceChartModalHTML() : '');
    }
    return osceBriefHTML();
  }

  function osceTopbarHTML(title, step, rightHtml, backAct) {
    return '<header class="osce-topbar">' +
      '<button class="icon-btn back" data-act="' + (backAct || 'osce-picker') + '" aria-label="뒤로">←</button>' +
      '<div class="osce-top-title"><b>' + esc(title) + '</b>' + (step ? '<span>' + esc(step) + '</span>' : '') + '</div>' +
      '<div class="osce-top-right">' + (rightHtml || '<span class="osce-top-space"></span>') + '</div>' +
    '</header>';
  }
  function osceStepbarHTML(step) {
    var labels = ['상황', '실습', '성적표'];
    return '<div class="osce-stepbar" aria-label="OSCE 진행 단계">' + labels.map(function (l, i) {
      var cls = i + 1 < step ? 'done' : i + 1 === step ? 'on' : '';
      return (i ? '<i class="' + cls + '"></i>' : '') + '<span class="' + cls + '">' + (i + 1) + ' ' + l + '</span>';
    }).join('') + '</div>';
  }

  function oscePickerHTML() {
    var saved = store.get('osce', null);
    var has = !!(saved && saved.runs);
    var tiles = ALL.filter(function (sk) { return !OS || OS.countForSkill(sk.id) > 0; }).map(function (sk) {
      var rec = has && saved.bySkill ? saved.bySkill[sk.id] : null;
      var cases = OS ? OS.countForSkill(sk.id) : 0;
      var scnN = (OS && OS.scenarioCountForSkill) ? OS.scenarioCountForSkill(sk.id) : 0;
      var card = '<button class="osce-skill-card" data-act="osce-start-skill" data-id="' + sk.id + '" aria-label="' + esc(sk.name) + ' 랜덤 모의시험 시작">' +
        '<span class="osc-num">' + pad2(sk.id) + '</span>' +
        '<span class="osc-body"><span class="osc-name">' + esc(sk.name) + '</span>' +
        '<span class="osc-meta">' + (rec ? 'OSCE 최고 ' + rec.best + '점 · ' + rec.runs + '회 · 시나리오 ' + scnN + '종' : '랜덤 케이스 ' + cases + '개 · 시나리오 ' + scnN + '종') + '</span></span>' +
        '<span class="osc-go" aria-hidden="true">→</span></button>';
      /* v2.0.1 — 핵심기본간호술 1~20번 카드 옆에만 🎬 영상 보기 버튼(21~30번 확장 술기는 영상 없음 → 미노출) */
      var vi = skillVideoInfo(sk.id);
      return '<div class="osce-skill-item' + (vi ? ' has-video' : '') + '" data-skill="' + sk.id + '">' + card +
        (vi ? '<button type="button" class="osce-video-btn" id="osce-video-' + sk.id + '"' + videoBtnAttrs(vi) + ' aria-label="' + esc(sk.name) + ' 2분 영상 보기"><span class="ovb-ic" aria-hidden="true">🎬</span><span class="ovb-tx">영상 보기</span></button>' : '') +
        '</div>';
    }).join('');
    return '<div class="focus-shell osce-shell"><div class="page osce-page osce-pick-page">' +
      osceTopbarHTML('실전 모의시험', '', '<a class="osce-home-link" href="#/">홈</a>', 'osce-home') +
      osceStepbarHTML(1) +
      '<section class="osce-pick-hero">' +
        '<div class="osce-pick-copy"><span class="osce-kicker">랜덤 임상 시나리오 · 스토리형 OSCE</span>' +
          '<h2>술기를 고르면<br>인계부터 보고까지<br>이야기가 매번 달라져요</h2>' +
          '<p>인계 → 물품 준비 → 환자 사정·확인 설명 → 맞춤 처치 → 시술 중 반응·랜덤 돌발 대처 → SBAR 보고·간호기록까지 하나의 임상 스토리로 이어집니다. 술기마다 4가지 시나리오 × 환자 상태(알레르기·연령·바이탈·복용약) 맞춤 물품·처치 × 랜덤 돌발 이벤트가 매번 다르게 배정됩니다.</p></div>' +
        '<div class="osce-pick-actions">' +
          '<button type="button" class="osce-guide-video-btn" id="osce-guide-video"' + videoBtnAttrs(guideVideoInfo()) + ' aria-label="OSCE 2분 핵심 가이드 영상 보기"><span aria-hidden="true">🎬</span> OSCE 2분 핵심 가이드</button>' +
          '<button class="btn primary osce-random-btn" data-act="osce-random"><span aria-hidden="true">🎲</span> 랜덤 1종 뽑기</button>' +
        '</div>' +
      '</section>' +
      '<div class="osce-pick-head"><h3>시험 볼 술기 선택</h3><span class="small muted">' + (OS && OS.skills ? OS.skills.length : 20) + '종 · 케이스 ' + (OS ? OS.count : 0) + '개 · 시나리오 ' + (OS && OS.scenarioCount ? OS.scenarioCount : 0) + '종 · 돌발 이벤트 ' + (OS && OS.eventCount ? OS.eventCount : 0) + '종 · 환자 조건 ' + (OS && OS.modCount ? OS.modCount : 0) + '종</span></div>' +
      '<div class="osce-skill-grid">' + tiles + '</div>' +
      (has ? '<p class="osce-pick-foot">최근 모의시험 ' + saved.last + '점 · 합격 ' + (saved.passCount || 0) + '회 · <a href="#/record">기록 보기</a></p>' : '<p class="osce-pick-foot">합격 기준 80점 · 술기마다 4가지 랜덤 임상 시나리오</p>') +
      '</div></div>';
  }

  function condBadgeMeta(cond) {
    var map = {
      fever: ['🌡', '발열·오한', 'cond-fever'], dyspnea: ['🫁', '호흡곤란', 'cond-dyspnea'], abdomen: ['🫃', '복부팽만·통증', 'cond-abdomen'],
      pain: ['⚡', '통증', 'cond-pain'], faint: ['💫', '어지럼·쇠약', 'cond-faint'], shock: ['💧', '저혈압·탈수', 'cond-faint'], stable: ['🟢', '안정', 'cond-stable'],
      isolation: ['😷', '격리 대상자', 'cond-isolation'], arrest: ['🚨', '심정지', 'cond-arrest'], postop: ['🩹', '수술 후', 'cond-postop'], neuro: ['🧠', '신경계 변화', 'cond-neuro']
    };
    return map[cond] || map.stable;
  }

  function osceRoomSVG(c) {
    var cond = c.cond || 'stable', v = c.vitals, p = c.patient;
    var shock = cond === 'shock', fever = cond === 'fever', dys = cond === 'dyspnea', abd = cond === 'abdomen' || cond === 'postop';
    var pain = cond === 'pain' || cond === 'postop', faint = cond === 'faint' || cond === 'neuro' || shock, iso = cond === 'isolation', arrest = cond === 'arrest';
    var face = fever ? '#F6B5A7' : dys ? '#DFC9CC' : faint ? '#EADDD1' : arrest ? '#DCE6E6' : '#F2D2B6';
    var blanket = fever ? '#F6D7B8' : dys ? '#CFE1EC' : abd ? '#F3D7B3' : arrest ? '#D9E4E6' : '#D8EEE7';
    var roomShort = String(p.room || '').split(' ').slice(-2).join(' ');
    var art = '<svg viewBox="0 0 360 220" class="osce-room-svg" role="img" aria-label="' + esc(p.name) + ' 님의 병실 침상 및 상태 일러스트">' +
      '<defs><linearGradient id="osce-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EDF8F5"></stop><stop offset="1" stop-color="#DFF0EC"></stop></linearGradient>' +
      '<linearGradient id="osce-bed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"></stop><stop offset="1" stop-color="#EDF3F5"></stop></linearGradient></defs>' +
      '<rect width="360" height="220" fill="url(#osce-wall)"></rect><rect y="170" width="360" height="50" fill="#D3E5E1"></rect>' +
      '<path d="M0 170H360" stroke="#BED5D0" stroke-width="2"></path>' +
      '<rect x="16" y="16" width="112" height="30" rx="10" fill="#FFFFFF" stroke="#D5E5E1"></rect>' +
      '<text x="72" y="35" text-anchor="middle" font-size="11" font-weight="800" fill="#325753">' + esc(roomShort) + '</text>' +
      /* 창문 */
      '<rect x="144" y="18" width="76" height="50" rx="8" fill="#CFEAF4" stroke="#A9D4E2" stroke-width="2"></rect>' +
      '<path d="M182 18v50M144 43h76" stroke="#FFFFFF" stroke-width="2" opacity=".8"></path>' +
      /* 벽걸이 모니터 */
      '<rect x="272" y="16" width="72" height="42" rx="7" fill="#102A32" stroke="#6E9AA4" stroke-width="2"></rect>' +
      '<path d="M279 38h8l3-10 4 18 4-14 3 6h6l3-8 4 12 3-4h9" fill="none" stroke="' + (arrest ? '#FF6B7A' : '#5FE0B0') + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path>' +
      /* IV 폴대 */
      (([6, 7, 13, 17].indexOf(c.skill) !== -1 || c.med) ? '<line x1="330" y1="62" x2="330" y2="186" stroke="#8FA9B5" stroke-width="4" stroke-linecap="round"></line>' +
        '<path d="M322 66h16M314 186h32" stroke="#8FA9B5" stroke-width="3" stroke-linecap="round"></path>' +
        '<rect x="318" y="72" width="24" height="34" rx="7" fill="#E7F5FB" stroke="#9BC7D8" stroke-width="2"></rect><rect x="321" y="86" width="18" height="17" rx="4" fill="#A8DBEC" opacity=".85"></rect>' : '') +
      /* 침대 */
      '<rect x="42" y="78" width="14" height="108" rx="6" fill="#B7C9D1"></rect>' +
      '<rect x="52" y="118" width="256" height="58" rx="15" fill="url(#osce-bed)" stroke="#C4D7DD" stroke-width="2"></rect>' +
      '<rect x="64" y="100" width="62" height="31" rx="14" fill="#FFFFFF" stroke="#D2E1E5" stroke-width="2"></rect>' +
      '<rect x="56" y="176" width="10" height="26" rx="4" fill="#9FB4BE"></rect><rect x="294" y="176" width="10" height="26" rx="4" fill="#9FB4BE"></rect>' +
      /* 환자 몸통/담요 */
      (abd ? '<path d="M142 142 Q186 94 230 142 Q204 156 186 157 Q166 155 142 142Z" fill="' + blanket + '" stroke="#D6B186" stroke-width="2"></path>' +
        '<path d="M160 135 Q186 112 212 135" fill="none" stroke="#C99A64" stroke-width="2" stroke-dasharray="5 4" opacity=".8"></path>' : '') +
      '<path d="M128 128 Q168 112 210 118 Q264 122 300 142 L300 168 Q252 180 188 176 Q148 172 124 154 Z" fill="' + blanket + '" stroke="#BFD3D1" stroke-width="2"></path>' +
      '<path d="M204 122 Q240 136 238 172" fill="none" stroke="#FFFFFF" stroke-width="2" opacity=".55"></path>' +
      /* 베개 위 머리 */
      '<ellipse cx="104" cy="122" rx="36" ry="30" fill="#FFFFFF" opacity=".7"></ellipse>' +
      '<circle cx="108" cy="108" r="22" fill="' + face + '" stroke="#D39B7F" stroke-width="2"></circle>' +
      '<path d="M90 100 Q107 82 126 98 Q118 90 106 91 Q96 92 90 100Z" fill="' + (p.sex === 'F' ? '#5B463F' : '#4A4B52') + '"></path>' +
      /* 상태별 얼굴 */
      (fever ? '<circle cx="99" cy="114" r="6" fill="#EE8B82" opacity=".8"></circle><circle cx="117" cy="114" r="6" fill="#EE8B82" opacity=".8"></circle>'+
        '<path d="M99 107l7 3M117 107l-7 3" stroke="#7D4E45" stroke-width="2" stroke-linecap="round"></path>'+
        '<ellipse cx="108" cy="122" rx="4" ry="5" fill="#9A514A"></ellipse>' : '') +
      (dys ? '<path d="M98 107l8 4M118 107l-8 4" stroke="#6E5050" stroke-width="2" stroke-linecap="round"></path>'+
        '<path d="M102 122q6 4 12 0" fill="none" stroke="#668BC4" stroke-width="3" stroke-linecap="round"></path>'+
        '<path d="M96 118q-12 5-2 13q8 4 14-1" fill="none" stroke="#8BC5E5" stroke-width="2.2"></path>' : '') +
      (abd || pain ? '<path d="M98 108l8 3M118 108l-8 3" stroke="#704B45" stroke-width="2" stroke-linecap="round"></path>'+
        '<path d="M101 124q7-6 14 0" fill="none" stroke="#9A554D" stroke-width="2.2" stroke-linecap="round"></path>' : '') +
      (faint ? '<path d="M98 111l7 7M105 111l-7 7M112 111l7 7M119 111l-7 7" stroke="#7B625D" stroke-width="1.8" stroke-linecap="round"></path>'+
        '<path d="M103 126q5-3 10 0" fill="none" stroke="#9A6B65" stroke-width="2" stroke-linecap="round"></path>' : '') +
      (arrest ? '<path d="M98 111l7 6M105 111l-7 6M112 111l7 6M119 111l-7 6" stroke="#607780" stroke-width="2" stroke-linecap="round"></path>'+
        '<path d="M102 126h12" stroke="#668BC4" stroke-width="2.4" stroke-linecap="round"></path>' : '') +
      (cond === 'stable' && !fever && !dys && !abd && !pain && !faint && !iso && !arrest ? '<circle cx="100" cy="113" r="2.2" fill="#4E5858"></circle><circle cx="116" cy="113" r="2.2" fill="#4E5858"></circle><path d="M102 121q6 5 12 0" fill="none" stroke="#9A5C52" stroke-width="2" stroke-linecap="round"></path>' : '') +
      (iso ? '<path d="M96 114 Q108 105 120 114 L118 126 Q108 132 98 126Z" fill="#E7F4FA" stroke="#94BED0" stroke-width="1.8"></path>'+
        '<path d="M96 114l-7-3M120 114l7-3" stroke="#94BED0" stroke-width="1.8"></path>' : '') +
      /* 땀방울 */
      ((fever || faint || abd || pain) ? '<path d="M88 96q-4 7 0 10q4-3 0-10Z" fill="#7BC3E6"></path><path d="M129 104q-3 6 0 8q3-2 0-8Z" fill="#7BC3E6" opacity=".8"></path>' : '') +
      /* 오한 떨림 / 통증 / 호흡곤란 표시 */
      (fever ? '<path d="M78 88q-6 10 0 20M138 92q6 9 0 18" fill="none" stroke="#E89B68" stroke-width="2.4" stroke-linecap="round" opacity=".8"></path>' : '') +
      (pain ? '<path d="M240 90l10-10M250 104h14M240 116l10 9" stroke="#E5556E" stroke-width="3" stroke-linecap="round" opacity=".85"></path>' : '') +
      (dys ? '<path d="M146 112q-7 8 0 16M156 108q-8 12 0 24" fill="none" stroke="#7EA7DC" stroke-width="2.4" stroke-linecap="round" opacity=".8"></path>' : '') +
      (arrest ? '<rect x="64" y="150" width="214" height="18" rx="9" fill="#253D48"></rect><text x="171" y="163" text-anchor="middle" font-size="11" font-weight="800" fill="#D7ECF2">CPR BOARD</text>' : '') +
      /* 상태 태그 */
      '<g transform="translate(18,176)"><rect x="0" y="0" width="124" height="27" rx="13" fill="' + (fever ? '#FFF0E3' : dys ? '#E4F0FA' : abdomen_cond(c) ? '#FFF3DC' : arrest ? '#FFE1E6' : shock ? '#EEE9F7' : cond === 'neuro' ? '#E8EDFA' : '#E3F4EE') + '" stroke="#C8DDD8"></rect>'+
        '<text x="62" y="18" text-anchor="middle" font-size="10.5" font-weight="800" fill="#315651">' + (fever ? '발열 · 오한' : dys ? '호흡곤란' : abdomen_cond(c) ? '복부팽만 · 통증' : shock ? '저혈압 · 탈수' : cond === 'neuro' ? '신경계 변화' : faint ? '어지럼 · 쇠약' : abortLabel(arrest)) + '</text></g>' +
    '</svg>';
    return art;
  }
  function abdomen_cond(c) { return c.cond === 'abdomen' || c.cond === 'postop'; }
  function abortLabel(arrest) { return arrest ? '심정지 · CPR' : '안정'; }

  function monTile(x, y, label, val, unit, alert, sub) {
    return '<g><rect x="' + x + '" y="' + y + '" width="116" height="38" rx="8" fill="' + (alert ? '#3A1821' : '#0E2831') + '" stroke="' + (alert ? '#FF6B7A' : '#1E424E') + '" stroke-width="1.4"></rect>' +
      '<text x="' + (x + 8) + '" y="' + (y + 12) + '" font-size="8.5" font-weight="800" fill="' + (alert ? '#FFB1BB' : '#8FB3BC') + '" letter-spacing=".04em">' + label + '</text>' +
      '<text x="' + (x + 8) + '" y="' + (y + 30) + '" font-size="' + (String(val).length >= 7 ? 15 : 18) + '" font-weight="900" fill="' + (alert ? '#FF7C8B' : '#EAF7F5') + '" font-family="Pretendard, sans-serif">' + esc(val) + '</text>' +
      (unit ? '<text x="' + (x + 108) + '" y="' + (y + 30) + '" text-anchor="end" font-size="8" font-weight="700" fill="' + (alert ? '#FFB1BB' : '#8FB3BC') + '">' + esc(unit) + '</text>' : '') +
      (alert ? '<circle cx="' + (x + 107) + '" cy="' + (y + 10) + '" r="3" fill="#FF6B7A" class="mon-blink"></circle>' : '') +
      (sub ? '<text x="' + (x + 8) + '" y="' + (y + 36) + '" font-size="7" fill="#6E919B">' + esc(sub) + '</text>' : '') + '</g>';
  }
  function ecgPath(off) {
    var d = 'M' + off + ' 92 ';
    for (var b = 0; b < 4; b++) {
      var x = off + b * 90;
      d += 'H' + (x + 16) + ' L' + (x + 21) + ' 92 L' + (x + 25) + ' 74 L' + (x + 30) + ' 106 L' + (x + 34) + ' 84 L' + (x + 39) + ' 92 H' + (x + 62) + ' Q' + (x + 69) + ' 80 ' + (x + 78) + ' 92 H' + (x + 90) + ' ';
    }
    return d;
  }
  function vitalMonitorHTML(c) {
    var v = c.vitals, f = c.flags, p = c.patient;
    var alerts = [f.bpHigh && '혈압 높음', f.bpLow && '혈압 낮음', f.hrHigh && '맥박 빠름', f.hrLow && '맥박 느림', f.rrHigh && '호흡 빠름', f.rrLow && '호흡 느림', f.btHigh && '발열', f.btLow && '저체온', f.spo2Low && 'SpO2 낮음', f.arrest && '무맥'].filter(Boolean);
    var hrAlert = f.hrHigh || f.hrLow || f.arrest;
    var spo2Alert = f.spo2Low || f.arrest;
    var bpAlert = f.bpHigh || f.bpLow || f.arrest;
    var rrAlert = f.rrHigh || f.rrLow || f.arrest;
    var btAlert = f.btHigh || f.btLow;
    var hrCol = f.arrest ? '#FF6B7A' : f.hrHigh ? '#FF7C8B' : f.hrLow ? '#F6C85F' : '#5FE0B0';
    var trace = f.arrest ? '<path d="M12 92 H222" fill="none" stroke="#FF6B7A" stroke-width="2.2"></path>' : '<g class="osc-ecg-track"><path d="' + ecgPath(0) + '" fill="none" stroke="' + hrCol + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"></path><path d="' + ecgPath(360) + '" fill="none" stroke="' + hrCol + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"></path></g>';
    return '<div class="osce-monitor">' +
      '<div class="osce-monitor-hd"><span class="mon-live"><i></i> LIVE MONITOR</span><span>' + esc(p.room.split(' ').slice(-2).join(' ')) + ' · ' + esc(p.name) + '</span></div>' +
      '<svg viewBox="0 0 360 200" class="osce-monitor-svg" role="img" aria-label="실시간 생체징후 모니터: HR ' + v.hr + ', SpO2 ' + v.spo2 + ', 혈압 ' + v.sys + '/' + v.dia + ', 호흡 ' + v.rr + ', 체온 ' + v.bt + '">' +
        '<defs><clipPath id="osce-ecg-clip"><rect x="12" y="64" width="210" height="60" rx="6"></rect></clipPath>' +
        '<pattern id="osce-grid" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M14 0H0V14" fill="none" stroke="#17353F" stroke-width=".6"></path></pattern></defs>' +
        '<rect width="360" height="200" rx="18" fill="#07171E"></rect>' +
        '<rect x="12" y="62" width="210" height="64" rx="7" fill="#0A2029" stroke="#1C3B46" stroke-width="1"></rect>' +
        '<rect x="12" y="62" width="210" height="64" rx="7" fill="url(#osce-grid)" opacity=".85"></rect>' +
        '<text x="16" y="23" font-size="9" font-weight="800" fill="#8FB3BC" letter-spacing=".08em">HEART RATE</text>' +
        '<text x="16" y="52" font-size="30" font-weight="900" fill="' + hrCol + '" font-family="Pretendard, sans-serif">' + (f.arrest ? '—' : v.hr) + '</text>' +
        '<text x="70" y="51" font-size="9" font-weight="700" fill="#8FB3BC">bpm</text>' +
        '<text x="166" y="23" font-size="9" font-weight="800" fill="' + (f.arrest ? '#FF7C8B' : '#6FCFB5') + '" letter-spacing=".05em">' + (f.arrest ? 'ASYSTOLE' : 'ECG II') + '</text>' +
        '<text x="166" y="38" font-size="8.5" fill="#6E919B">' + esc((alerts.length ? alerts[0] : '정상 리듬') + (alerts.length > 1 ? ' +' + (alerts.length - 1) : '')) + '</text>' +
        '<g clip-path="url(#osce-ecg-clip)">' + trace + '</g>' +
        '<text x="16" y="143" font-size="8.5" fill="#6E919B">' + (alerts.length ? '⚠ 이상 소견 ' + alerts.length + '개' : '✓ 안정 범위') + '</text>' +
        monTile(234, 10, 'SpO₂', f.arrest ? '—' : v.spo2, '%', spo2Alert) +
        monTile(234, 52, 'NIBP', f.arrest ? '—' : (v.sys + '/' + v.dia), 'mmHg', bpAlert) +
        monTile(234, 94, 'RESP', f.arrest ? '—' : v.rr, '/min', rrAlert) +
        monTile(234, 136, 'TEMP', v.bt.toFixed(1), '℃', btAlert) +
        '<text x="122" y="184" text-anchor="middle" font-size="8" fill="#5F828D">실시간 파형 · 이상 수치 색상 경고</text>' +
      '</svg>' +
    '</div>';
  }

  function wristbandSVG(c) {
    var p = c.patient;
    /* 바코드는 팔찌 오른쪽 위(이름·등록번호 줄과 같은 높이)에 작게 배치하고,
       알레르기 배지(하단 전체 폭)와 겹치지 않으며 팔찌 테두리 안에만 들어가게 함 */
    var bars = '';
    var alTxt = (p.allergy !== '없음' ? '⚠ 알레르기: ' + p.allergy : '알레르기: 없음');
    if (alTxt.length > 30) alTxt = alTxt.slice(0, 29) + '…';
    var bx0 = 250, by0 = 40, bh = 22;
    for (var i = 0; i < 28; i++) {
      var w = (i % 4 === 0 ? 2.6 : i % 3 === 0 ? 1.8 : 1.1);
      var x = bx0 + i * 2.25;
      bars += '<rect x="' + x.toFixed(1) + '" y="' + by0 + '" width="' + w + '" height="' + bh + '" fill="#1E3A40"></rect>';
    }
    return '<svg viewBox="0 0 360 130" class="osce-wrist-svg" role="img" aria-label="환자 팔찌 ' + esc(p.name) + ' ' + esc(p.regNo) + '">' +
      '<rect width="360" height="130" rx="18" fill="#EDF8F5"></rect>' +
      '<path d="M24 28 Q180 6 336 28 L336 110 Q180 132 24 110 Z" fill="#FFFFFF" stroke="#BFD7D2" stroke-width="2"></path>' +
      '<circle cx="48" cy="50" r="10" fill="none" stroke="#0E9384" stroke-width="3"></circle><circle cx="48" cy="50" r="4" fill="#0E9384"></circle>' +
      '<text x="68" y="44" font-size="17" font-weight="900" fill="#123B3A">' + esc(p.name) + '</text>' +
      '<text x="68" y="63" font-size="10.5" font-weight="700" fill="#4D6C67">' + (p.sex === 'F' ? '여' : '남') + ' · ' + p.age + '세 · ' + esc(p.room) + '</text>' +
      '<text x="68" y="81" font-size="11" font-weight="800" fill="#0B7A6E">등록번호 ' + esc(p.regNo) + '</text>' +
      '<rect x="240" y="31" width="86" height="40" rx="5" fill="#FFFFFF" stroke="#CFE3DF" stroke-width="1"></rect>' +
      '<g class="wb-bars">' + bars + '</g>' +
      '<rect class="wb-badge" x="30" y="93" width="300" height="20" rx="7" fill="' + (p.allergy !== '없음' ? '#FFE1E7' : '#E6F3EF') + '"></rect>' +
      '<text class="wb-allergy-t" x="180" y="107" text-anchor="middle" font-size="10" font-weight="800" fill="' + (p.allergy !== '없음' ? '#B03048' : '#2C6A5F') + '">' + esc(alTxt) + '</text>' +
      '</svg>';
  }
  function osceChartModalHTML() {
    if (!osce || !osce.case || !osce.chartOpen) return '';
    var c = osce.case, p = c.patient, v = c.vitals, emr = c.emr || {};
    return '<div class="gfx-modal-wrap osce-chart-wrap" data-act="osce-chart-backdrop"><div class="gfx-modal osce-chart-modal" data-sig="chart" role="dialog" aria-modal="true" aria-label="환자 팔찌와 EMR 차트">' +
      '<div class="gm-hd"><h3>🪪 환자 팔찌 · EMR 차트</h3><button class="icon-btn" data-act="osce-chart-close" aria-label="닫기">×</button></div>' +
      wristbandSVG(c) +
      '<div class="emr-sheet">' +
        '<div class="emr-top"><b>전자 의무기록 요약</b><span>등록 ' + esc(p.regNo) + '</span></div>' +
        '<div class="emr-row"><span>진단명</span><b>' + esc(emr.dx || '-') + '</b></div>' +
        '<div class="emr-row"><span>주호소</span><b>' + esc(c.complaint || '-') + '</b></div>' +
        '<div class="emr-row"><span>현재 상태</span><b>' + esc(c.story || '-') + '</b></div>' +
        '<div class="emr-row"><span>처방·오더</span><b>' + esc(c.rxText || emr.order || '-') + '</b></div>' +
        '<div class="emr-row' + (p.allergy !== '없음' ? ' emr-allergy' : '') + '"><span>알레르기</span><b>' + (p.allergy !== '없음' ? '⚠ ' + esc(p.allergy) : '없음') + '</b></div>' +
        '<div class="emr-row"><span>특이사항</span><b>' + esc(emr.note || '-') + '</b></div>' +
        (emr.scnClue ? '<div class="emr-row emr-clue"><span>시나리오 단서</span><b>' + esc(emr.scnClue) + '</b></div>' : '') +
        '<div class="emr-row"><span>최근 바이탈</span><b>BP ' + (v.sys ? v.sys + '/' + v.dia : '—') + ' · HR ' + (v.hr || '—') + ' · RR ' + (v.rr || '—') + ' · BT ' + v.bt.toFixed(1) + '℃ · SpO₂ ' + (v.spo2 || '—') + '</b></div>' +
      '</div></div></div>';
  }

  function osceJudgeHTML(c) {
    if (!c || !c.judgement || !c.judgement.length) return '';
    var li = c.judgement.map(function (j) { return '<li>' + esc(j) + '</li>'; }).join('');
    var nb = (window.NS_OSCE && NS_OSCE.judgeNormals || []).map(function (r) { return '<div class="dn-row"><span class="dn-k">' + esc(r[0]) + '</span><span class="dn-v">' + esc(r[1]) + '</span></div>'; }).join('');
    return '<details class="ob2-fold osc-judge"><summary><span>🩺 활력징후·상태 임상 판단 근거</span><small>숫자 → 판단 → 행동 · 정상 범위 기준표</small></summary><div class="ob2-fold-body"><ul class="deep-ul judge-ul">' + li + '</ul>' +
      (nb ? '<div class="deep-normals">' + nb + '</div>' : '') + '</div></details>';
  }

  function osceVitalTiles(v, f) {
    function tile(k, val, unit, abn) {
      return '<div class="ob2-vt' + (abn ? ' abn' : '') + '"><small>' + k + '</small><b>' + val + '<em>' + unit + '</em></b></div>';
    }
    var arr = !!f.arrest;
    return '<div class="ob2-vgrid">' +
      tile('HR', arr ? '—' : v.hr, '회/분', f.hrHigh || f.hrLow || arr) +
      tile('BP', arr ? '—' : (v.sys + '/' + v.dia), 'mmHg', f.bpHigh || f.bpLow || arr) +
      tile('RR', arr ? '—' : v.rr, '회/분', f.rrHigh || f.rrLow || arr) +
      tile('BT', v.bt != null ? Number(v.bt).toFixed(1) : '—', '℃', f.btHigh || f.btLow) +
      tile('SpO₂', arr ? '—' : v.spo2, '%', f.spo2Low || arr) +
    '</div>';
  }

  /* v2.5.1 — 임상 대시보드/EMR 2단 컴팩트 브리핑 (핵심만 한눈에 + 근거·기준표는 접힌 아코디언 + 바로 실습 시작) */
  function osceBriefHTML() {
    var c = osce.case, p = c.patient, v = c.vitals, f = c.flags || {}, bm = condBadgeMeta(c.cond), sk = BY_ID[c.skill];
    var scn = c.scenario || null;
    var emr = c.emr || {};
    var fields = c.rxFields && c.rxFields.length ? c.rxFields : null;
    var RLAB = ['등록번호', '대상자명', '약명', '용량', '투여경로', '시간'];
    var rxRows = '';
    if (fields && fields.length >= 6) {
      rxRows = fields.slice(2, 6).map(function (fstr, i) {
        var lb = RLAB[i + 2] || '처방';
        var tx = String(fstr).replace(new RegExp('^' + lb + '\\s*'), '');
        return '<div class="ob2-rxrow"><small>' + lb + '</small><b>' + esc(tx) + '</b></div>';
      }).join('');
    } else {
      rxRows = '<div class="ob2-rxrow wide"><small>처방·오더</small><b>' + esc(emr.order || c.rxText || '-') + '</b></div>';
    }
    var clueRaw = scn && scn.clue ? String(scn.clue).replace(/^EMR:\s*/, '') : '';
    var clueParts = clueRaw.split(/\s+·\s+/).filter(Boolean);
    var clueHtml = clueParts.length ? '<div class="ob2-clue"><b>🔎 EMR·시나리오 단서</b><div class="ob2-clue-list">' + clueParts.map(function (t) {
      var extra = /^EMR 추가:/.test(t);
      var cls = extra ? ' extra' : (/알레르기/.test(t) ? ' alg' : '');
      return '<span class="ob2-clue-it' + cls + '">' + esc(t.replace(/^EMR 추가:\s*/, '')) + '</span>';
    }).join('') + '</div></div>' : '';
    var handoff = scn && scn.handoff ? String(scn.handoff).replace(/^직전 근무자 인계:\s*/, '') : '';
    var ageTag = p.ageGroup === 'newborn' ? ' · 신생아' : p.ageGroup === 'child' ? ' · 소아' : p.ageGroup === 'senior' ? ' · 고령' : '';
    var allergy = p.allergy && p.allergy !== '없음';
    return '<div class="focus-shell osce-shell osce-brief-shell" id="osce-brief-shell">' +
      '<div class="page osce-page osce-brief-page" id="osce-brief-scroll">' +
      osceTopbarHTML('실전 모의시험', (sk ? sk.name : ''), '<span class="osce-limit-pill">⏱ ' + osceLimitStr(osce.limitSec) + '</span>', 'osce-picker') +
      osceStepbarHTML(1) +
      '<section class="osce-brief-head ob2-head">' +
        '<div class="ob2-id">' +
          '<span class="osce-status-badge ' + bm[2] + '"><span aria-hidden="true">' + bm[0] + '</span> ' + bm[1] + '</span>' +
          '<h2>' + esc(p.name) + ' <small>' + (p.sex === 'F' ? '여' : '남') + ' / ' + p.age + '세' + ageTag + '</small></h2>' +
          '<p class="small muted">' + esc(p.room) + ' · 등록번호 ' + esc(p.regNo) + '</p>' +
        '</div>' +
        '<div class="ob2-tags">' +
          '<span class="ob2-alg' + (allergy ? ' warn' : '') + '">' + (allergy ? '⚠ 알레르기 ' + esc(p.allergy) : '알레르기 없음') + '</span>' +
          (scn ? '<span class="ob2-scn arc-' + scn.arc + '"><b>시나리오 ' + scn.arc + ' · ' + esc(scn.arcShort) + '</b><small>' + esc(c.label) + '</small></span>'
                : '<span class="ob2-scn"><b>랜덤 케이스</b><small>' + esc(c.label) + '</small></span>') +
        '</div>' +
      '</section>' +
      '<div class="ob2-grid">' +
        '<section class="ob2-card ob2-vitals" aria-label="환자 상태와 활력징후">' +
          '<div class="ob2-card-hd"><b>🩺 환자 상태 · 활력징후</b><small>' + esc(p.room) + '</small></div>' +
          osceVitalTiles(v, f) +
          '<div class="ob2-dx"><small>진단</small><b>' + esc(emr.dx || c.label || (sk ? sk.name : '')) + '</b></div>' +
          (c.complaint ? '<div class="ob2-say"><span aria-hidden="true">💬</span><p>“' + esc(c.complaint) + '”</p></div>' : '') +
        '</section>' +
        '<section class="ob2-card ob2-order" aria-label="처방과 인계 단서">' +
          '<div class="ob2-card-hd"><b>💊 처방 확인 · EMR</b><button type="button" class="ob2-mini" data-act="osce-chart" aria-label="환자 팔찌와 EMR 차트 확대해서 보기">🪪 팔찌·차트</button></div>' +
          '<div class="ob2-rxgrid">' + rxRows + '</div>' +
          clueHtml +
        '</section>' +
      '</div>' +
      (handoff ? '<div class="ob2-handoff" id="osce-handoff"><b>🔄 직전 근무자 인계</b><span>' + esc(handoff) + '</span></div>' : '') +
      osceJudgeHTML(c) +
      '<details class="ob2-fold ob2-flow"><summary><span>🗺 진행 순서 · 안내</span><small>제한시간은 실습 시작과 동시에 흐릅니다</small></summary><div class="ob2-fold-body">' +
        (scn ? '<p>이번 시험은 <b>인계 → 물품 준비 → 환자 사정·판단 → 시술 중 반응 → 보고·간호기록</b> 순서로 진행됩니다.</p>' : '') +
        '<p class="small muted" id="osce-brief-note">처방 수치와 시나리오 단서는 실습 중 <b>실제 술기·판단</b>에 반영됩니다. 채점 결과는 시험 종료 후 성적표에서 한 번에 확인할 수 있어요.</p></div></details>' +
      (skillVideoInfo(c.skill) ? '<button type="button" class="osce-brief-video-btn ob2-video" id="osce-brief-video"' + videoBtnAttrs(skillVideoInfo(c.skill)) + ' aria-label="' + esc(sk ? sk.name : '') + ' 2분 영상 보기"><span class="obv-title"><span aria-hidden="true">🎬</span> 이 술기 2분 핵심 영상 보기</span><span class="obv-sub">실습 시작 전에 핵심 술기 흐름을 빠르게 확인해요</span></button>' : '') +
      '</div>' +
      '<div class="osce-bottom-bar" id="osce-brief-footer"><button class="btn primary block" id="osce-begin" data-act="osce-begin">이 환자 상태와 처방을 확인하고 실습 시작 →</button></div>' +
      '</div>' + osceChartModalHTML();
  }

  function osceReportHTML() {
    var rp = osce.report, p = rp.patient, v = rp.vitals;
    var rows = rp.breakdown.map(function (b) {
      var pct = Math.round(b.got / b.max * 100);
      return '<div class="osce-score-row"><div class="osr-top"><b>' + esc(b.label) + '</b><span>' + b.got + ' / ' + b.max + '점</span></div>' +
        '<div class="bar"><i class="' + (pct < 60 ? 'bad' : '') + '" style="width:' + pct + '%"></i></div><span class="osr-note">' + esc(b.note) + '</span></div>';
    }).join('');
    var errors = rp.errors || [];
    var deds = rp.deductions || [];
    var dedSum = rp.deducted != null ? rp.deducted : deds.reduce(function (a, d) { return a + (d.points || 0); }, 0);
    var dedHtml = deds.length
      ? '<div class="osce-ded-sum"><span>총 감점</span><b>−' + dedSum + '점</b><span class="osce-ded-formula">100 − ' + dedSum + ' = ' + rp.score + '점</span></div>' +
        '<div class="ded-list osce-ded-list">' + deds.map(function (d) {
          return '<div class="ded-item osce-ded-item">' +
            '<div class="top"><span class="tag warn">' + esc(d.category || '감점') + '</span><b class="ded-title">' + esc(d.item || '') + '</b><span class="pt">−' + d.points + '점</span></div>' +
            '<div class="why">' + esc(d.reason || '') + '</div>' +
            (d.stage ? '<div class="ded-stage">' + esc(d.stage) + '</div>' : '') +
          '</div>';
        }).join('') + '</div>'
      : '<div class="osce-ded-empty"><span aria-hidden="true">✨</span><b>감점 요인 없음 · 완벽하게 수행했어요!</b></div>';
    var scn = rp.scenario || null;
    var scnHtml = '';
    if (scn) {
      var sr = rp.scenarioResults || [];
      var sLabels = { assess: '환자 사정 · 대화', talk: '환자 확인 · 설명', mid: '시술 중 반응', event: '돌발 반응 대처', judge: '임상 판단 함정', cond: '환자 맞춤 처치', post: '보고 · 간호기록' };
      var sMarks = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧'];
      var flowHtml = sr.map(function (x, xi) {
        var label = (sMarks[xi] || ((xi + 1) + '.')) + ' ' + (sLabels[x.kind] || x.tag || '시나리오');
        return '<li class="scn-flow-item ' + (x.pickedOk ? 'ok' : 'bad') + '">' +
          '<div class="sfi-top"><span class="sfi-stage">' + label + '</span><span class="sfi-mark" aria-hidden="true">' + (x.pickedOk ? '✓' : '✗') + '</span></div>' +
          (x.banner ? '<p class="sfi-banner">' + esc(x.banner) + '</p>' : '') +
          '<p class="sfi-q"><b>Q.</b> ' + esc(x.q) + '</p>' +
          '<p class="sfi-ok"><b>정답</b> ' + esc(x.okText) + '</p>' +
          '<p class="sfi-fb">' + esc(x.okFb) + '</p>' +
          (x.pickedOk ? '' : '<p class="sfi-pick"><b>내 선택</b> ' + esc(x.pickedText) + '</p>') +
        '</li>';
      }).join('');
      scnHtml = '<section class="osce-scn-card" id="osce-scenario-points" aria-label="이번 시나리오 핵심 임상 포인트">' +
        '<div class="scn-card-hd"><span class="scn-arc arc-' + scn.arc + '">' + esc(scn.arcLabel) + '</span><b>' + esc(scn.title) + '</b></div>' +
        '<div class="scn-story"><p><b>🔄 인계</b> ' + esc(scn.handoff) + '</p><p><b>🙋 첫 대사</b> ' + esc(scn.first) + '</p><p><b>🔎 EMR 단서</b> ' + esc(scn.clue) + '</p></div>' +
        '<ol class="scn-flow">' + flowHtml + '</ol>' +
        '<div class="scn-record"><span>📝 간호기록 핵심 문장</span><p>' + esc(scn.record) + '</p></div>' +
        '<div class="scn-points-head">💡 이번 시나리오 핵심 임상 포인트</div>' +
        '<ul class="scn-points">' + (scn.points || []).map(function (pt) { return '<li>' + esc(pt) + '</li>'; }).join('') + '</ul>' +
      '</section>';
    }
    return '<div class="focus-shell osce-shell"><div class="page osce-page osce-report-page">' +
      osceTopbarHTML('실전 모의시험 성적표', rp.skillName, '<span class="osce-limit-pill">⏱ ' + osceLimitStr(rp.elapsedSec) + '</span>', 'osce-picker') +
      osceStepbarHTML(3) +
      '<div class="card report osce-report" id="osce-report">' +
        '<div class="report-hero">' + ringHTML(rp.score, rp.pass) +
          '<div class="txt"><div class="verdict ' + (rp.pass ? 'pass' : 'fail') + '">' + rp.verdict + '</div>' +
          '<div class="detail">' + rp.score + '점 / 100점 · ' + fmtTimeSec(rp.elapsedSec) + ' 소요 · 제한 ' + fmtTimeSec(rp.limitSec) + '</div>' +
          '<div class="small muted" style="margin-top:3px">합격 기준 80점 · 제한시간 초과 시 5점 감점</div></div>' +
        '</div>' +
        '<div class="osce-report-patient"><span class="osce-status-badge ' + condBadgeMeta(osce.case.cond)[2] + '">' + condBadgeMeta(osce.case.cond)[0] + ' ' + condBadgeMeta(osce.case.cond)[1] + '</span>' +
          '<b>' + esc(p.name) + ' (' + (p.sex === 'F' ? '여' : '남') + '/' + p.age + ')</b><span>' + esc(p.room) + ' · ' + esc(osce.case.label) + '</span></div>' +
        '<div class="kv">' +
          '<div class="cell"><div class="k">응시 술기</div><div class="v">' + esc(rp.skillName) + '</div></div>' +
          '<div class="cell"><div class="k">랜덤 조건</div><div class="v">' + esc(osce.case.label) + '</div></div>' +
          '<div class="cell"><div class="k">알레르기</div><div class="v">' + (p.allergy !== '없음' ? '⚠ ' + esc(p.allergy) : '없음') + '</div></div>' +
          '<div class="cell"><div class="k">최근 바이탈</div><div class="v">BP ' + (v.sys ? v.sys + '/' + v.dia : '—') + ' · HR ' + (v.hr || '—') + ' · SpO₂ ' + (v.spo2 || '—') + '</div></div>' +
        '</div>' +
        '<h3 class="section-title" style="margin-top:16px">채점 항목</h3>' +
        '<div class="osce-score-rows">' + rows + '</div>' +
        '<div class="osce-emergency-result"><div class="oer-hd"><span class="tag key">' + (scn ? '시술 중 반응' : '돌발 상황') + '</span><b>' + esc(rp.emergencyQuestion) + '</b></div>' +
          '<p>정답 · ' + esc(rp.emergencyCorrect) + '</p><p class="small muted">' + esc(rp.emergencyFb) + '</p></div>' +
        ((rp.judgement && rp.judgement.length) ? '<details class="card fold osc-judge" open><summary>🩺 임상 판단 근거 — 이 케이스의 활력징후 해석</summary><div class="fold-body"><ul class="deep-ul judge-ul">' + rp.judgement.map(function (j) { return '<li>' + esc(j) + '</li>'; }).join('') + '</ul></div></details>' : '') +
        '<h3 class="section-title" style="margin-top:16px">감점 요인 <span class="osce-ded-count">' + (deds.length ? deds.length + '건 · −' + dedSum + '점' : '없음') + '</span></h3>' + dedHtml +
        scnHtml +
        '<div class="osce-report-actions">' +
          '<button class="btn primary block" data-act="osce-next"><span aria-hidden="true">🎲</span> 다음 랜덤 환자 도전</button>' +
          '<button class="btn block" data-act="osce-picker">다른 술기 선택</button>' +
          '<a class="btn block" href="#/record">기록 탭에서 보기</a>' +
        '</div>' +
        (AD_SLOT && AD_SLOT.html ? AD_SLOT.html('resultBottom') : '') +
      '</div>' +
      '</div></div>';
  }

  /* ───────── ④ 그래픽 인터랙티브 실습 시뮬레이터 (ns.lab.<id>) ───────── */
  var GFX = window.NS_GFX || {};
  var MED = window.NS_MED || {};
  var HYG_STEPS = ['손바닥과 손바닥을 마주 대고 문지르기', '손등과 손바닥을 마주 대고 문지르기', '손바닥을 마주 대고 손깍지 끼고 문지르기', '손가락을 마주 잡고 문지르기', '엄지손가락을 다른 편 손바닥으로 돌려주며 문지르기', '손가락 끝을 반대편 손바닥에 놓고 문지르기'];
  /* v1.1.2 — 물·비누 손씻기 6단계 카드 배치: 열 때마다 Fisher-Yates 셔플, 직전 배치와 같으면 다시 섞는다 */
  function hygShuffleOrder(prev) {
    var order, i, j, t, tries;
    for (tries = 0; tries < 6; tries++) {
      order = [0, 1, 2, 3, 4, 5];
      for (i = order.length - 1; i > 0; i--) {
        j = Math.floor(Math.random() * (i + 1));
        t = order[i]; order[i] = order[j]; order[j] = t;
      }
      if (!prev || prev.join(',') !== order.join(',')) break;
    }
    return order;
  }

  function seededShuffle(arr, rnd) { var r = arr.slice(); for (var i = r.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = r[i]; r[i] = r[j]; r[j] = t; } return r; }
  function medOf(id) {
    var oc = osceLabCase(id);
    if (oc) {
      if (!MED[id]) return null;
      return { fields: oc.rxFields || MED[id].fields, fluid: oc.fluid || MED[id].fluid };
    }
    return MED[id] || null;
  }
  function patientSay(text) { if (!lab) return; lab.log.push({ who: 'patient', text: text }); if (lab.log.length > 40) lab.log.shift(); }
  function nurseSay(text) { if (!lab) return; lab.log.push({ who: 'nurse', text: text }); if (lab.log.length > 40) lab.log.shift(); }
  function lastPatientLine() {
    if (!lab) return '';
    for (var i = lab.log.length - 1; i >= 0; i--) if (lab.log[i].who === 'patient') return lab.log[i].text;
    return '';
  }
  function labCheck(key, state) {
    if (!lab) return;
    for (var i = 0; i < lab.checklist.length; i++) if (lab.checklist[i].k === key) { lab.checklist[i].state = state; return; }
  }
  function labRunning() { return lab && lab.phase !== 'prep' && !lab.done; }
  function curStep() { return lab && lab.steps ? lab.steps[lab.stepIdx] : null; }

  function cloneSteps(arr) { return JSON.parse(JSON.stringify(arr || [])); }
  /* ── v1.1.2: 환자 상태(알레르기·연령·바이탈·복용약 등) 맞춤 물품·처치 분기 — 30종 전 술기 공통 ── */
  function caseMods(c) { return (c && c.scenario && c.scenario.mods) ? c.scenario.mods : []; }
  function nonLatexGloveName(nm) {
    if (nm.indexOf('멸균') !== -1) return '멸균 비라텍스(니트릴) 장갑';
    if (nm.indexOf('청결') !== -1) return '청결 비라텍스(니트릴) 장갑';
    if (nm.indexOf('일회용') !== -1) return '일회용 비라텍스(니트릴) 장갑';
    return '비라텍스(니트릴) 장갑';
  }
  function patientPrepItems(list, id, c) {
    var mods = caseMods(c);
    if (!mods.length) return list;
    var has = function (m) { return mods.indexOf(m) !== -1; };
    var out = [], wrongs = [], seenW = {};
    function addWrong(o) { if (!seenW[o.name]) { seenW[o.name] = 1; wrongs.push(o); } }
    list.forEach(function (it) {
      var nm = it.name;
      if (has('latex') && /장갑/.test(nm)) {
        out.push({ name: nonLatexGloveName(nm), ok: true });
        addWrong({ name: '멸균 라텍스 장갑', ok: false, customErr: { text: '라텍스 알레르기 환자에게 라텍스 장갑을 준비함', dedItem: '라텍스 장갑 준비 오류' } });
        return;
      }
      if (has('iodine') && /소독솜|포비돈|베타딘|요오드/.test(nm)) {
        out.push({ name: '클로르헥시딘 소독솜', ok: true });
        addWrong({ name: '포비돈 요오드 솜', ok: false, customErr: { text: '요오드 알레르기 환자에게 포비돈 요오드 소독솜을 준비함', dedItem: '포비돈 요오드 솜 준비 오류' } });
        return;
      }
      if (has('tape') && /반창고|테이프/.test(nm)) {
        out.push({ name: '저자극(실리콘) 테이프', ok: true });
        addWrong({ name: '일반 반창고', ok: false, customErr: { text: '반창고·테이프 알레르기 환자에게 일반 반창고를 준비함', dedItem: '반창고 준비 오류' } });
        return;
      }
      if (has('child') && /카테터\(22G\)/.test(nm)) {
        out.push({ name: '소아용 혈관 카테터(24G)', ok: true });
        addWrong({ name: '성인용 혈관 카테터(22G)', ok: false, customErr: { text: '소아 환자에게 성인용 22G 혈관 카테터를 준비함', dedItem: '소아 카테터 규격 오류' } });
        return;
      }
      if (has('child') && id === 1 && /혈압계/.test(nm)) {
        out.push({ name: '소아용 커프 혈압계', ok: true });
        addWrong({ name: '성인용 커프 혈압계', ok: false, customErr: { text: '소아 환자에게 성인용 커프 혈압계를 준비함', dedItem: '소아 커프 규격 오류' } });
        return;
      }
      if (has('child') && /도뇨관\(16Fr\)/.test(nm)) {
        out.push({ name: '소아용 유치도뇨관(8~10Fr)', ok: true });
        addWrong({ name: '성인용 유치도뇨관(16Fr)', ok: false, customErr: { text: '소아 환자에게 성인용 16Fr 유치도뇨관을 준비함', dedItem: '소아 도뇨관 규격 오류' } });
        return;
      }
      if (has('child') && /직장튜브\(14~20Fr\)/.test(nm)) {
        out.push({ name: '소아용 직장튜브(10~12Fr)', ok: true });
        addWrong({ name: '성인용 직장튜브(14~20Fr)', ok: false, customErr: { text: '소아 환자에게 성인용 14~20Fr 직장튜브를 준비함', dedItem: '소아 직장튜브 규격 오류' } });
        return;
      }
      if (has('hyperkalemia') && /수액백|하트만/.test(nm)) {
        addWrong({ name: '하트만액(칼륨 함유)', ok: false, customErr: { text: '고칼륨혈증 환자에게 칼륨 함유 수액(하트만액)을 준비함', dedItem: '고칼륨 수액 준비 오류' } });
      }
      out.push({ name: nm, ok: true });
    });
    return out.concat(wrongs);
  }
  function buildPatientCondStep(c, scn) {
    var mods = caseMods(c);
    if (!mods.length) return null;
    var p = c.patient || {}, call = (p.age >= 65 ? (p.name + ' 어르신') : (p.name + ' 님'));
    var R = {
      latex: { b: call + '은(는) 라텍스 알레르기가 있다. 술기 중 장갑·지혈대 등 라텍스 제품 사용 시 올바른 처치는?',
        ok: ['라텍스가 없는 비라텍스(니트릴) 장갑과 라텍스 프리 용품만 사용하고 라텍스 노출을 피한다', '라텍스 알레르기는 접촉만으로도 두드러기·아나필락시스가 올 수 있어 라텍스 프리 제품만 사용합니다.'],
        no: [['알레르기가 있어도 장갑은 한 겹이면 라텍스 장갑을 써도 된다', '접촉만으로 반응이 올 수 있어 라텍스 장갑은 사용하지 않습니다.'], ['라텍스 장갑 위에 비닐장갑을 겹쳐 끼우면 안전하다', '라텍스에 노출된 장갑 위에 겹쳐 끼는 것은 예방이 되지 않습니다.'], ['장갑은 피부에 직접 닿지 않으므로 종류는 상관없다', '장갑은 손을 감싸 접촉 알레르기 반응이 일어날 수 있습니다.']] },
      iodine: { b: call + '은(는) 요오드 알레르기가 있다. 피부 소독 시 올바른 처치는?',
        ok: ['포비돈 요오드 대신 클로르헥시딘 또는 생리식염수로 소독하고 피부 반응을 관찰한다', '요오드 성분을 피해 대체 소독제를 사용하고 피부 반응을 관찰합니다.'],
        no: [['알레르기가 있어도 넓게 한 번만 닦으면 괜찮다', '접촉만으로도 알레르기 반응이 나타날 수 있습니다.'], ['포비돈 요오드를 묽게 해서 사용한다', '요오드 성분이 남아 있어 알레르기 반응이 생길 수 있습니다.'], ['소독을 생략하고 마른 거즈로만 닦는다', '피부 소독은 감염 예방을 위해 꼭 필요합니다.']] },
      penicillin: { b: call + '은(는) 페니실린 알레르기가 있다. 페니실린계 처방(아목시실린 등)이 확인될 때 올바른 처치는?',
        ok: ['투여·시술을 보류하고 처방과 알레르기를 재확인한 뒤 담당의에게 보고하여 대체 약물을 처방받는다', '페니실린계 약물은 금기이므로 보류 후 보고하고 대체 약물을 확인합니다.'],
        no: [['용량을 줄여서 투여한다', '알레르기 환자는 용량을 줄여도 반응이 올 수 있습니다.'], ['전에 증상이 없었으니 그대로 투여한다', '알레르기 반응은 노출될 때마다 다르게 나타날 수 있습니다.'], ['환자에게 묻지 않고 임의로 다른 약으로 바꿔 투여한다', '대체 약물은 의사가 처방해야 합니다.']] },
      aspirin: { b: call + '은(는) 아스피린 알레르기가 있다. 진통·해열제 선택 시 올바른 처치는?',
        ok: ['아스피린·NSAIDs 계열을 피하고 담당의와 대체 약물(아세트아미노펜 등)을 확인한다', '아스피린 알레르기 환자에게는 같은 NSAIDs 계열을 피하고 대체 약물을 확인합니다.'],
        no: [['아스피린은 진통 효과가 약하니 그냥 쓴다', '알레르기 병력이 있으면 금기입니다.'], ['다른 NSAIDs를 같은 용량으로 바꿔 쓴다', '교차 반응이 가능해 피해야 합니다.'], ['알레르기 기록이 오래됐으니 무시한다', '병력은 최신 상태로 재확인해야 합니다.']] },
      morphine: { b: call + '은(는) 모르핀 알레르기가 있다. 진통제 투여가 필요할 때 올바른 처치는?',
        ok: ['모르핀·오피오이드 계열을 피하고 알레르기 병력을 보고하여 대체 진통제를 확인한다', '모르핀 알레르기 환자에게는 오피오이드 계열을 신중히 피하고 보고합니다.'],
        no: [['모르핀을 절반 용량으로 투여한다', '용량과 관계없이 알레르기 반응이 올 수 있습니다.'], ['알레르기 병력이 확인되지 않았으니 그대로 투여한다', '확인 전 투여는 위험합니다.'], ['다른 오피오이드를 같은 용량으로 바꿔 쓴다', '교차 반응 가능성이 있어 의사 확인이 필요합니다.']] },
      tape: { b: call + '은(는) 반창고·테이프 알레르기가 있다. 고정 방법으로 올바른 것은?',
        ok: ['일반 반창고 대신 저자극(실리콘) 테이프를 사용하고 부착 부위 피부를 관찰한다', '접촉 알레르기 환자에게는 저자극 테이프를 사용하고 피부를 관찰합니다.'],
        no: [['알레르기 부위를 피해 다른 부위에 일반 반창고를 붙인다', '접촉 알레르기는 다른 부위에서도 생길 수 있습니다.'], ['테이프를 여러 겹 감아 고정한다', '접촉 시간이 늘어 자극이 커집니다.'], ['가렵다는 말을 무시하고 그대로 고정한다', '발진·물집·2차 감염으로 이어질 수 있습니다.']] },
      child: { b: call + '은(는) 소아 환자다. 처치·투약 시 올바른 원칙은?',
        ok: ['연령·체중에 맞는 소아용 규격과 체중(kg) 기준 용량을 확인하여 적용한다', '소아는 성인과 규격·용량이 달라 연령과 체중을 기준으로 확인합니다.'],
        no: [['성인용 규격·용량을 절반으로 줄여 사용하면 된다', '체중 기준 계산이 필요하며 임의로 줄여선 안 됩니다.'], ['아이는 말을 잘 못하므로 확인 없이 진행한다', '보호자와 함께 확인하고 설명해야 합니다.'], ['소아용 규격은 없어도 성인용을 크게 조절해 쓰면 된다', '연령·체중에 맞는 소아용 기구를 사용해야 합니다.']] },
      senior: { b: call + '은(는) 고령 환자다. 처치·설명 시 올바른 원칙은?',
        ok: ['천천히 큰 소리로 반복 설명하고 낙상·청력·인지 상태를 확인하며 보호자를 동반할 수 있게 한다', '고령 환자는 청력·인지·낙상 위험을 고려해 천천히 반복 설명합니다.'],
        no: [['빨리 설명하고 바로 시작한다', '청력·인지 저하로 이해가 어려울 수 있습니다.'], ['보호자가 있으면 설명을 생략한다', '환자 본인에게 설명하고 동의를 받아야 합니다.'], ['작은 목소리로 한 번만 설명한다', '반복 설명과 확인이 필요합니다.']] },
      fever: { b: call + '의 체온이 38.6℃로 고열이다. 처치 중 올바른 간호는?',
        ok: ['해열 처치와 수분 섭취를 돕고, 체온을 재측정해 기록하며 지속되면 보고한다', '고열 환자는 해열·수분 보충 후 재측정하고 지속 시 보고합니다.'],
        no: [['고열은 처치 후에 알아서 내릴 것이므로 관찰하지 않는다', '고열은 경련·탈수로 이어질 수 있어 관찰이 필요합니다.'], ['얼음물을 강제로 마시게 한다', '오한을 유발할 수 있어 무리한 냉요법은 피합니다.'], ['해열제를 임의로 투여한다', '약물 투여는 처방이 필요합니다.']] },
      hypotension: { b: call + '의 혈압이 낮다(저혈압). 처치 중 올바른 대처는?',
        ok: ['즉시 활력징후를 재확인하고 눕혀 쇼크 징후를 사정한 뒤 의사에게 보고한다', '저혈압은 쇼크 초기 신호일 수 있어 재확인·사정·보고가 우선입니다.'],
        no: [['한 번 재봤으니 그대로 처치를 계속한다', '활력징후 변화를 재확인해야 합니다.'], ['환자를 세운 채로 빨리 처치를 끝낸다', '실신·낙상 위험이 커집니다.'], ['혈압계를 바꿔 한 번 더 재보고 넘어간다', '쇼크 징후 사정과 보고가 먼저입니다.']] },
      hypoxia: { b: call + '은(는) SpO₂ 저하·호흡곤란을 보인다. 처치 중 올바른 대처는?',
        ok: ['처치를 멈추고 산소포화도·호흡음을 재확인하며 체위 조절·산소 공급을 준비해 보고한다', '저산소증은 즉시 중단·사정·산소 공급 준비·보고가 원칙입니다.'],
        no: [['수치 오류로 보고 처치를 계속한다', '호흡곤란 증상이 동반되면 실제 저산소증일 수 있습니다.'], ['고개를 젖히고 물을 마시게 한다', '흡인 위험이 있어 금합니다.'], ['산소를 임의로 고유량으로 주고 관찰하지 않는다', '처방·사정 없이 고유량 산소를 적용하면 안 됩니다.']] },
      tachycardia: { b: call + '은(는) 빈맥(맥박 100회/분 초과)이 있다. 올바른 대처는?',
        ok: ['통증·발열·탈수 등 원인을 사정하고 안정 후 맥박을 재측정해 보고한다', '빈맥은 원인 사정과 재측정이 필요합니다.'],
        no: [['빈맥은 원래 그럴 수 있으니 기록하지 않는다', '반드시 사정·기록해야 합니다.'], ['β차단제를 임의로 투여한다', '약물 투여는 의사 처방이 필요합니다.'], ['운동을 시켜 맥박을 더 올린다', '원인 사정과 안정이 우선입니다.']] },
      bradycardia: { b: call + '은(는) 서맥(맥박 60회/분 미만)이 있다. 올바른 대처는?',
        ok: ['어지럼·실신 여부를 확인하고 활력징후를 재측정해 보고하며 낙상 예방을 한다', '서맥은 실신·낙상 위험이 있어 확인·재측정·보고가 필요합니다.'],
        no: [['맥박이 느린 것은 건강한 증거이므로 무시한다', '어지럼·실신 위험이 있어 관찰이 필요합니다.'], ['아드레날린을 임의로 투여한다', '약물 투여는 의사 지시가 필요합니다.'], ['환자를 세워서 빨리 걷게 한다', '낙상 위험이 커집니다.']] },
      hypertension: { b: call + '의 혈압이 높다(고혈압). 처치 전 올바른 대처는?',
        ok: ['안정을 취하게 하고 5분 후 다시 측정하며 두통·흉통·시야 이상 등 증상을 확인한다', '고혈압은 안정 후 재측정과 증상 확인이 필요합니다.'],
        no: [['한 번 높게 나왔으니 바로 처치를 강행한다', '재측정과 증상 확인이 먼저입니다.'], ['혈압을 낮추는 약을 임의로 투여한다', '약물 투여는 의사 지시가 필요합니다.'], ['팔을 움직이게 하며 계속 측정한다', '정확한 측정을 위해 안정이 필요합니다.']] },
      anticoagulant: { b: call + '은(는) 항응고제를 복용 중이다. 주사·침습적 처치 시 올바른 대처는?',
        ok: ['출혈 경향(멍·잇몸출혈 등)을 확인하고 시술 후 압박 시간을 충분히 가하며 출혈을 관찰한다', '항응고제 복용 환자는 출혈 위험이 커 충분한 압박과 관찰이 필요합니다.'],
        no: [['출혈이 날 수 있으니 손으로 문지르지 않으면 없다고 본다', '출혈 경향을 확인하고 대비해야 합니다.'], ['출혈을 막으려고 압박 없이 드레싱만 붙인다', '직접 압박이 필요합니다.'], ['항응고제 복용 사실을 무시하고 빠르게 끝낸다', '출혈·혈종 위험이 커 주의가 필요합니다.']] },
      fasting: { b: call + '은(는) 금식(NPO) 중이다. 경구투약·음식 제공이 필요할 때 올바른 처치는?',
        ok: ['투약·음식 제공을 보류하고 금식 상태를 확인해 담당의에게 보고한 뒤 지시를 받는다', '금식 환자에게는 경구투약·음식 제공을 보류하고 보고해야 합니다.'],
        no: [['물 한 모금은 괜찮으니 경구투약을 한다', '금식에는 물도 포함되므로 보류해야 합니다.'], ['환자가 배고프니 푸딩 정도는 준다', '금식 상태에서는 음식도 금합니다.'], ['처방이 있으니 금식인지 확인하지 않고 투여한다', '처방과 금식 상태를 대조해 확인해야 합니다.']] },
      hyperkalemia: { b: call + '은(는) 고칼륨혈증(혈청 K⁺ 6.2 mEq/L)이다. 수액·약물 적용 시 올바른 것은?',
        ok: ['칼륨 함유 수액(하트만액 등)을 피하고 ECG·혈청 칼륨을 확인해 의사에게 보고한다', '고칼륨혈증 환자에게는 칼륨 함유 수액을 피하고 EC·K⁺ 수치를 확인합니다.'],
        no: [['하트만액이 생리식염수와 비슷하니 그대로 사용한다', '하트만액에는 칼륨이 포함되어 고칼륨혈증에 금기입니다.'], ['칼륨 수치가 조금 높은 정도라며 수액을 빨리 주입한다', '부정맥 위험이 있어 주의가 필요합니다.'], ['ECG 변화는 확인하지 않는다', '고칼륨혈증은 심독성이 있어 ECG 확인이 필요합니다.']] },
      anxiety: { b: call + '은(는) 극심한 불안을 보인다. 처치 시 올바른 대처는?',
        ok: ['시술 전에 천천히 설명하고 안심시키며 필요하면 보호자 동반·잠시 휴식을 허용한다', '불안 환자는 설명·안심·휴식 허용이 필요합니다.'],
        no: [['불안하다며 빨리 끝내려고 설명 없이 진행한다', '설명 부족은 불안·통증을 더 키웁니다.'], ['진정제를 임의로 먹인다', '약물 투여는 의사 지시가 필요합니다.'], ['환자의 말을 무시하고 진행한다', '신뢰가 깨져 협조를 얻기 어렵습니다.']] },
      bleeding: { b: call + '은(는) 출혈 경향이 있다. 침습적 처치 시 올바른 대처는?',
        ok: ['출혈 경과를 관찰하고 시술 부위를 충분히 압박하며 출혈량·활력징후를 확인해 보고한다', '출혈 경향 환자는 충분한 압박과 출혈량·활력징후 관찰이 필요합니다.'],
        no: [['작은 출혈은 괜찮을 것이라며 그대로 둔다', '출혈량과 활력징후를 확인해야 합니다.'], ['압박 대신 드레싱만 붙인다', '직접 압박이 필요합니다.'], ['바늘을 굵게 바꿔 한 번에 끝낸다', '굵은 바늘은 출혈을 더 키울 수 있습니다.']] }
    };
    var active = mods.filter(function (m) { return !!R[m]; });
    if (!active.length) return null;
    var key = active[Math.floor(Math.random() * active.length)];
    var rule = R[key];
    var opts = [{ t: rule.ok[0], ok: true, fb: rule.ok[1] }].concat(rule.no.map(function (n) { return { t: n[0], ok: false, fb: n[1] }; }));
    /* 보기 순서 섞기 */
    for (var i = opts.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var tmpo = opts[i]; opts[i] = opts[j]; opts[j] = tmpo; }
    var okOpt = opts.filter(function (o) { return o.ok; })[0];
    return {
      type: 'choice', tag: '환자 맞춤 처치', q: rule.b,
      opts: opts, fb: okOpt ? okOpt.fb : '', scenarioBanner: rule.b,
      scenarioKind: 'cond', scenarioId: (scn ? scn.id : 'sc') + '-c-' + key, pts: 3
    };
  }

  function applyOsceLabOverrides(steps, c) {
    var ov = c.overrides || {};
    steps.forEach(function (st) {
      if (st.type === 'vitals_thermo' && ov.thermoTemp != null) {
        st.temp = ov.thermoTemp;
        st.fb = '액와 체온 ' + ov.thermoTemp + '℃ — ' + c.patient.name + ' 님의 현재 체온입니다. 표시음이 난 뒤 1~2분 더 두고 읽었어요.';
      }
      if (st.type === 'gauge_bp' && ov.bp) {
        st.sys = ov.bp.sys; st.dia = ov.bp.dia;
        st.fb = '혈압 ' + st.sys + '/' + st.dia + ' mmHg — 모니터의 현재 혈압과 일치하는지 확인하세요.';
      }
      if (st.type === 'hold' && st.variant === 'o2' && ov.o2) {
        st.target = ov.o2.target.slice();
        st.q = st.q.replace('분당 2L', '분당 ' + ov.o2.flow + 'L');
        st.fb = '처방된 분당 ' + ov.o2.flow + 'L에 맞추었습니다. 유량계 눈금과 환자 반응을 확인합니다.';
      }
      if (st.type === 'hold' && st.variant === 'count' && ov.countFb) st.fb = ov.countFb;
      if (st.type === 'num' && ov.num && ov.num.length) {
        ov.num.forEach(function (p) {
          if (st.tag === p.tag) {
            st.q = p.q; st.answer = p.answer; st.tol = p.tol; st.unit = p.unit; st.fb = p.fb; if (p.hint) st.hint = p.hint;
          }
        });
      }
    });
    var scn = c.scenario || null;
    if (scn && scn.mid) {
      var mCorrect = scn.mid.opts.filter(function (o) { return o.ok; })[0];
      var midStep = {
        type: 'choice', tag: '시술 중 반응', q: scn.mid.q,
        opts: scn.mid.opts.map(function (o) { return { t: o.t, fb: o.fb, ok: o.ok }; }),
        fb: mCorrect ? mCorrect.fb : '', emergency: scn.mid.b, scenarioBanner: scn.mid.b,
        scenarioKind: 'mid', scenarioId: scn.id + '-m', pts: 5
      };
      var mat = Math.min(2, Math.max(1, Math.floor(steps.length / 3)));
      steps.splice(mat, 0, midStep);
    } else if (c.emergency && c.emergency.opts) {
      var correct = c.emergency.opts.filter(function (o) { return o.ok; })[0];
      var emStep = {
        type: 'choice', tag: '돌발 상황', q: c.emergency.q,
        opts: c.emergency.opts.map(function (o) { return { t: o.t, fb: o.fb, ok: o.ok }; }),
        fb: correct ? correct.fb : '', emergency: c.emergency.banner, pts: 5
      };
      var at = Math.min(2, Math.max(1, Math.floor(steps.length / 3)));
      steps.splice(at, 0, emStep);
    }
    /* 랜덤 임상 시나리오(v1.1.2 확장):
       ① 환자 사정·대화 → ② 환자 확인·설명 대사(상태 맞춤) → ③ 기본 술기 + 시술 중 반응(mid)
       → ④ 랜덤 돌발 이벤트(event) + 환자 맞춤 처치(cond) → ⑤ 보고·간호기록 */
    if (scn) {
      if (scn.assess) {
        var aCorrect = scn.assess.opts.filter(function (o) { return o.ok; })[0];
        steps.unshift({
          type: 'choice', tag: '환자 사정 · 대화', q: scn.assess.q,
          opts: scn.assess.opts.map(function (o) { return { t: o.t, fb: o.fb, ok: o.ok }; }),
          fb: aCorrect ? aCorrect.fb : '', scenarioBanner: scn.assess.b,
          scenarioKind: 'assess', scenarioId: scn.id + '-a', pts: 2
        });
      }
      if (scn.talk) {
        var tCorrect = scn.talk.opts.filter(function (o) { return o.ok; })[0];
        steps.splice(1, 0, {
          type: 'choice', tag: '환자 확인 · 설명', q: scn.talk.q,
          opts: scn.talk.opts.map(function (o) { return { t: o.t, fb: o.fb, ok: o.ok }; }),
          fb: tCorrect ? tCorrect.fb : '', scenarioBanner: scn.talk.b,
          scenarioKind: 'talk', scenarioId: scn.id + '-t', pts: 2
        });
      }
      if (scn.event) {
        var eCorrect = scn.event.opts.filter(function (o) { return o.ok; })[0];
        var evStep = {
          type: 'choice', tag: '돌발 반응', q: scn.event.q,
          opts: scn.event.opts.map(function (o) { return { t: o.t, fb: o.fb, ok: o.ok }; }),
          fb: eCorrect ? eCorrect.fb : '', emergency: scn.event.b, scenarioBanner: scn.event.b,
          scenarioKind: 'event', scenarioId: scn.id + '-e-' + scn.event.id, pts: 4
        };
        var evPos = Math.round(steps.length * (scn.eventRatio || 0.66));
        evPos = Math.max(2, Math.min(steps.length, evPos));
        steps.splice(evPos, 0, evStep);
      }
      if (scn.judge) {
        /* v1.2.0 — 술기별 고난도 임상 판단 함정(5지선다): 최근 출제 이력 회피 풀에서 배정 */
        var jCorrect = scn.judge.opts.filter(function (o) { return o.ok; })[0];
        var jStep = {
          type: 'choice', tag: '임상 판단 함정', q: scn.judge.q,
          opts: scn.judge.opts.map(function (o) { return { t: o.t, fb: o.fb, ok: o.ok }; }),
          fb: jCorrect ? jCorrect.fb : '', emergency: scn.judge.b, scenarioBanner: scn.judge.b,
          scenarioKind: 'judge', scenarioId: scn.id + '-j-' + scn.judge.id, pts: 5
        };
        var jPos = Math.round(steps.length * 0.72);
        jPos = Math.max(2, Math.min(steps.length, jPos));
        steps.splice(jPos, 0, jStep);
      }
      var condStep = buildPatientCondStep(c, scn);
      if (condStep) {
        var cPos = Math.round(steps.length * 0.42);
        cPos = Math.max(1, Math.min(steps.length, cPos));
        steps.splice(cPos, 0, condStep);
      }
      if (scn.post) {
        var pCorrect = scn.post.opts.filter(function (o) { return o.ok; })[0];
        steps.push({
          type: 'choice', tag: '보고 · 간호기록', q: scn.post.q,
          opts: scn.post.opts.map(function (o) { return { t: o.t, fb: o.fb, ok: o.ok }; }),
          fb: pCorrect ? pCorrect.fb : '', scenarioBanner: scn.post.b,
          scenarioKind: 'post', scenarioId: scn.id + '-p', pts: 2
        });
      }
    }
    return steps;
  }
  function resetLab(id) {
    var data = LAB[id];
    if (!data) { lab = null; return; }
    var oc = osceLabCase(id);
    var rename = (oc && oc.itemRenames) || {};
    var seed = id * 9301 + 49297;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    var correct = data.supplies.map(function (n) { return { name: rename[n] || n, ok: true }; });
    if (oc) correct = patientPrepItems(correct, id, oc);
    /* v2.5.1 — 유사 중복 물품(공백 차이·같은 계열 카테터/멸균장갑)이 함정 물품으로 다시 뜨지 않게 정규화 비교 */
    var _normItem = function (x) { return String(x).replace(/\s+/g, ''); };
    var _dupFam = function (x) { var t = _normItem(x); if (/혈관카테터|말초정맥관|정맥카테터/.test(t)) return 'ivcatheter'; if (/멸균장갑/.test(t)) return 'sterileglove'; return ''; };
    var _supFams = data.supplies.map(_dupFam);
    var pool = LAB_POOL.filter(function (n) {
      var nn = _normItem(n);
      if (data.supplies.some(function (s) {
        var ss = _normItem(s);
        return ss === nn || s.indexOf(n) !== -1 || n.indexOf(s) !== -1 || ss.indexOf(nn) !== -1 || nn.indexOf(ss) !== -1;
      })) return false;
      var f = _dupFam(n); if (f && _supFams.indexOf(f) !== -1) return false;
      return true;
    });
    var distract = seededShuffle(pool, rnd).slice(0, 6).map(function (n) { return { name: n, ok: false }; });
    if (oc) {
      /* v1.1.2 — 함정 물품 중 환자 조건에 해당하는 것(라텍스 장갑 등)에도 맞춤 감점 사유를 붙인다 */
      var dmods = caseMods(oc);
      distract.forEach(function (d) {
        if (dmods.indexOf('latex') !== -1 && /장갑/.test(d.name)) d.customErr = { text: '라텍스 알레르기 환자에게 라텍스 장갑을 준비함', dedItem: '라텍스 장갑 준비 오류' };
        else if (dmods.indexOf('iodine') !== -1 && /소독솜|포비돈|베타딘/.test(d.name)) d.customErr = { text: '요오드 알레르기 환자에게 포비돈 요오드 소독솜을 준비함', dedItem: '포비돈 요오드 솜 준비 오류' };
        else if (dmods.indexOf('tape') !== -1 && /반창고|테이프/.test(d.name)) d.customErr = { text: '반창고·테이프 알레르기 환자에게 일반 반창고를 준비함', dedItem: '반창고 준비 오류' };
      });
    }
    var items = seededShuffle(correct.concat(distract), rnd);
    var steps = cloneSteps((GFX[id] || []).slice().concat(data.steps));
    if (oc) steps = applyOsceLabOverrides(steps, oc);
    var med = medOf(id);
    lab = null;
    lab = {
      id: id, items: items, tray: {}, wrong: {}, phase: 'prep', stepIdx: 0, graded: false, pick: null, picks: {}, numVal: '',
      order: [], orderPool: [], errors: [], score: 100, startAt: Date.now(), done: false, result: null,
      msg: '', msgKind: 'info', steps: steps, total: steps.length,
      rxText: oc ? oc.rxText : data.rx, osce: !!oc, oscePatient: oc ? oc.patient : null, osceCase: oc || null,
      hygiene: false, hygDeducted: false, hygCount: 0, hygOpen: null,
      hygOrder: null, orderErrors: [], hygWrongN: 0,
      rxOpen: false, rxDone: {}, rxChecked: !med,
      fluidOpen: null, fluidDone: {}, fluidChecked: {},
      log: [], checklist: [], gfx: {}, _toastT: null,
      simDlg: null, simDlgSeen: {}, simTrayUsed: {}, simIdDone: {}, hygAfter: false, _autoPrepT: null
    };
    lab.checklist.push({ k: 'hyg', t: '손위생 수행', state: 'todo' });
    if (med) lab.checklist.push({ k: 'rx', t: '처방(투약카드) 6항목 확인', state: 'todo' });
    steps.forEach(function (st, i) { lab.checklist.push({ k: 's' + i, t: st.tag || ('단계 ' + (i + 1)), state: 'todo' }); });
    patientSay(oc ? oc.complaint : '간호사 선생님, 오늘 제가 받을 처치는 뭔가요?');
    if (oc) nurseSay('처방과 알레르기를 확인한 뒤 손위생을 하고 물품을 준비하겠습니다.');
    else if (med) nurseSay('투약카드를 확인한 뒤 손위생을 하고 물품을 준비하겠습니다.');
    else nurseSay('처방을 확인한 뒤 손위생을 하고 물품을 준비하겠습니다.');
    simDlgSet('prep', null);
  }

  function labEnterStep() {
    if (!lab) return;
    lab.graded = false; lab.pick = null; lab.numVal = ''; lab.order = []; lab.orderPool = [];
    lab.gfx = { stage: 0, note: '', ok: null, val: 0, phase: 'idle', angle: 45, depth: 0, opened: [], sel: null, sorted: {}, points: [], cov: 0, maxR: 0, dryEnd: 0, holding: false, inp: {} };
    var step = curStep();
    if (step && step.type === 'order') {
      lab.orderPool = step.items.map(function (_, i) { return i; });
      for (var i = lab.orderPool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = lab.orderPool[i]; lab.orderPool[i] = lab.orderPool[j]; lab.orderPool[j] = t; }
    }
    if (step && step.type === 'disinfect') { lab.gfx.phase = 'scrub'; }
    simDlgSet('run', step);
  }
  function labTrayCount() { return lab ? Object.keys(lab.tray).filter(function (k) { return lab.tray[k]; }).length : 0; }
  /* OSCE 실전 모의시험 진행 중에는 점수·감점·정오 경고를 일절 보여주지 않는다.
     (감점은 내부 로그에만 조용히 누적하고, 최종 성적표에서 한 번에 공개) */
  function osceQuietMode() { return false; /* v2.5.1 — OSCE 모의시험에서도 점수·감점 토스트를 실시간 표시 */ }
  function labAddError(kind, text, pts, meta) {
    meta = meta || {};
    var step = (lab.phase === 'run' && curStep) ? curStep() : null;
    var cat = meta.category || (kind === 'hygiene' ? '손위생' : kind === 'emergency' ? '시나리오 상황 대응' : (kind === 'wrong-item' || kind === 'missing-item' || kind === 'rx' || kind === 'fluid') ? '물품·처방 확인' : kind === 'scenario' ? '시나리오 판단' : kind === 'report' ? '보고·기록' : '술기 수행');
    var item = meta.item || (step && step.tag) || cat;
    var stage = meta.stage || (lab.phase === 'prep' ? '물품 준비' : ('STEP ' + (lab.stepIdx + 1) + (step && step.tag ? ' · ' + step.tag : '')));
    /* 브리프 형식: { item, points, reason, stage } — 기존 report 호환용 kind/text/pts도 함께 유지 */
    lab.errors.push({ kind: kind, text: text, pts: pts, item: item, points: pts, reason: text, stage: stage, category: cat, dedItem: meta.dedItem || '' });
    lab.score = Math.max(0, lab.score - pts);
  }

  function labToast(text, kind) {
    if (!lab) return;
    lab.msg = text; lab.msgKind = kind || 'info';
    var inline = document.querySelector('.lab-toast:not(.float)');
    if (inline) {
      inline.textContent = text;
      inline.className = 'lab-toast ' + (kind || 'info');
      return;
    }
    var el = document.getElementById('lab-toast');
    if (el && el.classList.contains('float')) el.remove();
    el = document.createElement('div');
    el.id = 'lab-toast'; el.setAttribute('role', 'status');
    el.className = 'lab-toast float ' + (kind || 'info');
    el.textContent = text;
    document.body.appendChild(el);
    if (lab._toastT) clearTimeout(lab._toastT);
    lab._toastT = setTimeout(function () { var x = document.getElementById('lab-toast'); if (x && x.classList.contains('float')) x.remove(); }, 2600);
  }
  function syncScoreDom() {
    if (!lab || osceQuietMode()) return;
    var sc = document.querySelector('.lab-score');
    if (sc) { sc.textContent = lab.score + '점'; sc.className = 'lab-score' + (lab.score < 80 ? ' low' : lab.score < 95 ? ' mid' : ''); }
    var bar = document.querySelector('.hud-bar > i');
    if (bar) bar.style.width = lab.score + '%';
    /* 손위생 배지(#hud-hyg)는 hyg-bar 안의 상태 카드(hyg-state)라 여기서 덮어쓰지 않는다.
       (예전 HUD 점 표시 시절 코드가 새 배지의 마크업을 지우고 '손위생 ✗' 글자만
        남겨, 손위생 전에 환자·물품을 만지는 순간 액션 바 배지가 깨지던 버그) */
  }
  function labTouch(what) {
    if (!lab) return false;
    if (lab.hygiene) return true;
    if (!lab.hygDeducted) {
      lab.hygDeducted = true;
      var hReason = (SIM23 && SIM23.hygReason) ? SIM23.hygReason(lab, lab.phase, curStep()) : '손위생 누락 (−2점)';
      labAddError('hygiene', hReason.replace(/\s*\(−2점\)/, '') + ' — ' + what + '을(를) 접촉', 2, { item: '손위생 누락', stage: '손위생', category: '손위생' });
      labCheck('hyg', 'fail');
      labToast('⚠ ' + hReason + ' · ' + what + ' 접촉', 'warn');
      syncScoreDom();
    }
    return false;
  }

  /* 손위생 완료 */
  function hygieneDone() {
    if (!lab) return;
    lab.hygiene = true; lab.hygDeducted = false; lab.hygCount++; lab.hygAfter = false;
    lab.hygOpen = null; lab.hygPhase = 'rub'; lab.hygProg = 0;
    labCheck('hyg', 'ok');
    nurseSay(lab._hygMethod === 'gel' ? '손소독제로 손위생을 마쳤습니다.' : '물과 비누로 손위생을 마쳤습니다.');
    patientSay('손이 깨끗해 보여서 좋아요.');
    labToast('손위생 완료 — 깨끗한 손으로 시작합니다.', 'ok');
    rerender();
  }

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
    if (osceLabCase(lab.id)) osceFinish();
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
        '<button class="btn" data-act="simtab" data-tab="scenario">상황 퀴즈 보기</button>' +
        '<a class="btn" href="#/s/' + sk.id + '/tasks">체크리스트로 복습</a>' +
      '</div>' +
    '</div>';
  }

  /* ── SVG 장면들 (viewBox 360×220) — 일러스트는 illustrations.js(NS_ART) ── */
  var HZ_LETTERS = 'ABCDEFGH';
  function zoneSvg(z, i) {
    var cls = z.ok ? 'hz ok' : 'hz';
    var rr = z.r || 24;
    var letter = HZ_LETTERS.charAt(i) || String(i + 1);
    return '<g class="' + cls + '" data-act="gfx-hot" data-i="' + i + '" role="button" tabindex="0" aria-label="' + esc((letter ? letter + ' · ' : '') + (z.label || '')) + '">' +
      '<circle class="hz-halo" cx="' + z.x + '" cy="' + z.y + '" r="' + (rr + 5) + '"></circle>' +
      '<circle class="hz-c" cx="' + z.x + '" cy="' + z.y + '" r="' + rr + '"></circle>' +
      '<circle class="hz-d" cx="' + z.x + '" cy="' + z.y + '" r="5"></circle>' +
      '<g class="hz-badge" transform="translate(' + z.x + ',' + Math.max(14, z.y - rr - 4) + ')"><rect x="-10" y="-10" width="20" height="20" rx="10"></rect><text y="4" text-anchor="middle">' + letter + '</text></g>' +
    '</g>';
  }
  function zoneLegendHTML(zones) {
    if (!zones || !zones.length) return '';
    return '<div class="hz-legend">' + zones.map(function (z, i) {
      return '<span class="hz-lg"><b>' + (HZ_LETTERS.charAt(i) || (i + 1)) + '</b>' + esc(z.label || '') + '</span>';
    }).join('') + '</div>';
  }
  function gfxSceneSVG(name, zones) {
    var art = ART.scene(name);
    return '<svg viewBox="0 0 360 220" class="gfx-svg scene sim-scene-svg" role="img" aria-label="' + esc(name) + '">' + art + (zones ? zones : '') + '</svg>';
  }
  function simAsset(name) {
    if (SIM23 && SIM23.scenes && SIM23.scenes[name] && SIM23.scenes[name].src) return SIM23.scenes[name].src;
    return 'assets/sim/' + name + '.webp';
  }
  function simBgName(step) {
    if (SIM23 && SIM23.bgFor) return SIM23.bgFor(lab ? lab.id : 0, step);
    return (step && step.scene) || 'bed';
  }
  function simDlgSet(phase, step) {
    if (!lab) return;
    if (!lab.simDlgSeen) lab.simDlgSeen = {};
    var d = (SIM23 && SIM23.dialogueFor) ? SIM23.dialogueFor(lab.id, phase, step) : null;
    if (!d || lab.simDlgSeen[d._uid]) { lab.simDlg = null; return; }
    lab.simDlgSeen[d._uid] = 1;
    lab.simDlg = { uid: d._uid, who: d.who || '환자', say: d.say, at: phase === 'prep' ? 'prep' : ((step && step.tag) || ''),
      opts: d.opts.map(function (o) { return { t: o[0], ok: !!o[1], react: o[2] || '', fb: o[3] || '' }; }),
      answered: false, pick: null, ok: null, fb: '', react: '' };
  }

  /* ── 홀드 게이지 장식 아이콘 ── */
  function holdDecor(variant) {
    if (variant === 'count') {
      return '<g transform="translate(226,44)"><path d="M32 40S12 28 12 15a10.5 10.5 0 0119.4-5.6A10.5 10.5 0 0152 15c0 13-20 25-20 25z" fill="#F7C9C9" stroke="#E5556E" stroke-width="2.6"/>' +
        '<path d="M4 26h10l5-9 6 16 5-11 3 4h10" fill="none" stroke="#E5556E" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></g>';
    }
    if (variant === 'suction') {
      return '<g transform="translate(224,46)"><rect x="6" y="2" width="22" height="14" rx="4" fill="#9CC3DE"/>' +
        '<path d="M28 9q20 2 24 18t22 20" fill="none" stroke="#0E9384" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="74" cy="47" r="5" fill="#E5556E"/>' +
        '<path d="M10 24q-6 4-2 10M22 24q6 4 2 10" fill="none" stroke="#7EC8E3" stroke-width="2.6" stroke-linecap="round"/></g>';
    }
    if (variant === 'cpr') {
      return '<g transform="translate(224,44)"><path d="M32 42S12 30 12 17a10.5 10.5 0 0119.4-5.6A10.5 10.5 0 0152 17c0 13-20 25-20 25z" fill="#F7C9C9" stroke="#E5556E" stroke-width="2.6"/>' +
        '<path d="M32 12v6M32 30v6M20 23h8M36 23h8" stroke="#E5556E" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M6 4l6 6M58 4l-6 6" stroke="#F4A340" stroke-width="3" stroke-linecap="round"/></g>';
    }
    if (variant === 'tube') {
      return '<g transform="translate(222,50)"><rect x="6" y="16" width="44" height="18" rx="4" fill="#fff" stroke="#8FA9BD" stroke-width="2.4"/>' +
        '<rect x="10" y="20" width="22" height="10" rx="2" fill="#F4C98A"/>' +
        '<line x1="50" y1="25" x2="66" y2="25" stroke="#8FA9BD" stroke-width="3" stroke-linecap="round"/>' +
        '<line x1="6" y1="25" x2="-6" y2="25" stroke="#8FA9BD" stroke-width="3" stroke-linecap="round"/>' +
        '<line x1="-8" y1="15" x2="-8" y2="35" stroke="#8FA9BD" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M16 16v-5M24 16v-5M32 16v-5M40 16v-5" stroke="#8FA9BD" stroke-width="1.6"/></g>';
    }
    return '';
  }

  /* v1.2.0 — 그래픽 수치 조절 슬라이더(slider) SVG: 유량계 플로트·음압 게이지·점적통·주사기·눈금자·란셋 다이얼·스톱워치·pH 스트립 */
  function gfxSliderValText(step, v) {
    var fmt = (step.fmt != null) ? step.fmt : 0;
    return (fmt ? Number(v).toFixed(fmt) : String(Math.round(v))) + (step.unit ? ' ' + step.unit : '');
  }
  function gfxSliderInitial(step) {
    var min = step.min, max = step.max, span = max - min;
    function snap(x) { x = min + Math.round((x - min) / step.step) * step.step; return Math.max(min, Math.min(max, Math.round(x * 1e6) / 1e6)); }
    var cand = snap(min + span * 0.06);
    if (cand >= step.target[0] - 1e-9 && cand <= step.target[1] + 1e-9) cand = snap(min + span * 0.86);
    if (cand >= step.target[0] - 1e-9 && cand <= step.target[1] + 1e-9) cand = snap(max);
    return cand;
  }
  /* v1.2.1 — 침상 각도(0~90°) 슬라이더 아트: 등받이(매트리스 상체부) · 베개 · 환자 머리·상체가
     허리 힌지(178,136)를 축으로 rotate(0°=앙와위 ~ 90°=좌위) 회전합니다. */
  var GFX_BED_HX = 178, GFX_BED_HY = 136;
  function gfxBedArcPath(deg) {
    var d = Math.max(0, Math.min(90, +deg || 0));
    if (d < 0.5) return '';
    var r = 46, rad = d * Math.PI / 180;
    var x2 = GFX_BED_HX - r * Math.cos(rad), y2 = GFX_BED_HY - r * Math.sin(rad);
    return 'M' + (GFX_BED_HX - r) + ' ' + GFX_BED_HY + ' A' + r + ' ' + r + ' 0 0 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1);
  }
  function gfxBedArt(val) {
    var deg = Math.max(0, Math.min(90, +val || 0));
    var fowlerOp = Math.max(0, Math.min(1, (deg - 15) / 45));
    var r = 46, rad = deg * Math.PI / 180;
    var arc = deg >= 0.5 ? ('M' + (GFX_BED_HX - r) + ' ' + GFX_BED_HY + ' A' + r + ' ' + r + ' 0 0 1 ' + (GFX_BED_HX - r * Math.cos(rad)).toFixed(1) + ' ' + (GFX_BED_HY - r * Math.sin(rad)).toFixed(1)) : '';
    return '<image class="sim-bg-img" href="assets/sim/bed.webp" x="0" y="0" width="320" height="200" preserveAspectRatio="xMidYMid slice"/>' +
      '<image id="bed-fowler-layer" class="bed-fowler-layer" href="assets/sim/bed_fowler.webp" x="0" y="0" width="320" height="200" preserveAspectRatio="xMidYMid slice" opacity="' + fowlerOp.toFixed(2) + '"/>' +
      '<rect class="sim-dim" x="0" y="0" width="320" height="200" rx="18" fill="rgba(6,32,30,.12)"/>' +
      '<g class="bed-gauge-glass"><circle cx="' + GFX_BED_HX + '" cy="' + GFX_BED_HY + '" r="64" fill="rgba(255,255,255,.78)"/></g>' +
      '<line x1="' + GFX_BED_HX + '" y1="' + GFX_BED_HY + '" x2="' + (GFX_BED_HX - 46) + '" y2="' + GFX_BED_HY + '" stroke="#8CA6B8" stroke-width="2" stroke-dasharray="4 4"/>' +
      '<path d="M132 136 A46 46 0 0 1 178 90" fill="none" stroke="#C7D3DF" stroke-width="2" stroke-dasharray="3 4"/>' +
      '<path id="bed-arc" d="' + arc + '" fill="none" stroke="#0E9384" stroke-width="4" stroke-linecap="round"/>' +
      '<g id="bed-arm" transform="rotate(' + (-deg) + ' ' + GFX_BED_HX + ' ' + GFX_BED_HY + ')" style="transition:transform .16s ease"><line x1="' + GFX_BED_HX + '" y1="' + GFX_BED_HY + '" x2="' + (GFX_BED_HX - 38) + '" y2="' + GFX_BED_HY + '" stroke="#0E9384" stroke-width="4" stroke-linecap="round"/><circle cx="' + (GFX_BED_HX - 38) + '" cy="' + GFX_BED_HY + '" r="5" fill="#0E9384"/></g>' +
      '<circle cx="' + GFX_BED_HX + '" cy="' + GFX_BED_HY + '" r="6" fill="#123B3A"/>';
  }
  function gfxSliderSVG(step, val) {
    var min = step.min, max = step.max, v = Math.max(min, Math.min(max, val));
    var p = (v - min) / (max - min);
    var lt = (step.target[0] - min) / (max - min) * 100, rt = (step.target[1] - min) / (max - min) * 100;
    var vt = gfxSliderValText(step, v);
    var unit = step.unit || '';
    var art = '<image class="sim-bg-img" href="' + simAsset(simBgName(step)) + '" x="0" y="0" width="320" height="200" preserveAspectRatio="xMidYMid slice"/><rect class="sim-dim" x="0" y="0" width="320" height="200" rx="18" fill="rgba(6,32,30,.22)"/>';
    var varType = step.variant || 'gauge';
    var head = '<text x="160" y="20" text-anchor="middle" font-size="11" font-weight="700" fill="#4C6B66">' + esc(step.tag || '수치 조절') + '</text>';
    var readout = '<text x="250" y="96" text-anchor="middle" font-size="22" font-weight="800" fill="#0E6E66" id="slider-val">' + esc(vt) + '</text>' +
      '<text x="250" y="118" text-anchor="middle" font-size="10" fill="#7E9AB0">목표 구간에 맞추세요</text>';
    if (varType === 'gauge') {
      var cx = 112, cy = 104, r = 72, deg = -135 + p * 270;
      var tks = '';
      for (var i = 0; i <= 10; i++) { var a = (-135 + i * 27) * Math.PI / 180; var x1 = cx + Math.sin(a) * (r - 9), y1 = cy - Math.cos(a) * (r - 9), x2 = cx + Math.sin(a) * r, y2 = cy - Math.cos(a) * r; tks += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="#7E8A96" stroke-width="' + (i % 5 === 0 ? 2.4 : 1.2) + '"/>'; }
      art += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 12) + '" fill="#E4EDF3" stroke="#C3D2DF" stroke-width="3"/><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#FFFFFF" stroke="#C7D3DF" stroke-width="2"/>' + tks +
        '<line x1="' + cx + '" y1="' + cy + '" x2="' + cx + '" y2="' + (cy - r + 18) + '" stroke="#C0392B" stroke-width="4" stroke-linecap="round" transform="rotate(' + deg.toFixed(1) + ' ' + cx + ' ' + cy + ')"/><circle cx="' + cx + '" cy="' + cy + '" r="8" fill="#C0392B"/><circle cx="' + cx + '" cy="' + cy + '" r="3" fill="#FFFFFF"/>' +
        '<text x="' + cx + '" y="' + (cy - r - 6) + '" text-anchor="middle" font-size="10" fill="#7E8A96">' + esc(min + ' ~ ' + max + ' ' + unit) + '</text>';
    } else if (varType === 'flow') {
      var ty = 34, by = 160, bh = 122;
      var bob = by - bh * p;
      var ft = '';
      for (var q = 0; q <= 5; q++) { var yy = by - bh * q / 5; ft += '<line x1="138" y1="' + yy.toFixed(1) + '" x2="152" y2="' + yy.toFixed(1) + '" stroke="#7E9AB0" stroke-width="1.5"/><text x="158" y="' + (yy + 4).toFixed(1) + '" font-size="9" fill="#7E9AB0">' + (min + (max - min) * q / 5).toFixed(1) + '</text>'; }
      art += '<rect x="96" y="' + ty + '" width="46" height="' + bh + '" rx="12" fill="#FFFFFF" stroke="#8CB9D6" stroke-width="2.5"/>' +
        '<rect x="101" y="' + bob.toFixed(1) + '" width="36" height="' + bh + '" fill="#DDF3EE" opacity=".55"/>' +
        '<circle id="slider-ball" cx="119" cy="' + bob.toFixed(1) + '" r="11" fill="#E5556E" stroke="#B23B34" stroke-width="2"/><circle cx="115" cy="' + (bob - 4).toFixed(1) + '" r="3" fill="#FFFFFF" opacity=".6"/>' + ft +
        '<text x="119" y="182" text-anchor="middle" font-size="9.5" fill="#7E9AB0">유량계(L/min)</text>';
    } else if (varType === 'drip') {
      var fillH = 86 * p;
      var n = Math.round(p * 8);
      var drops = '';
      for (var d = 0; d < 8; d++) drops += '<circle cx="' + (150 + (d % 4) * 5) + '" cy="' + (78 + d * 9) + '" r="' + (d < n ? 3.4 : 1.6) + '" fill="' + (d < n ? '#4A90D9' : '#C7D3DF') + '"/>';
      art += '<rect x="132" y="28" width="56" height="26" rx="8" fill="#E8F4FB" stroke="#8CB9D6" stroke-width="2"/><text x="160" y="45" text-anchor="middle" font-size="9" fill="#2C6A8A">수액백</text>' +
        '<path d="M160 54v10" stroke="#8CB9D6" stroke-width="3"/>' +
        '<rect x="132" y="64" width="56" height="100" rx="12" fill="#FFFFFF" stroke="#8CB9D6" stroke-width="2.5"/>' +
        '<rect x="136" y="' + (160 - fillH).toFixed(1) + '" width="48" height="' + fillH.toFixed(1) + '" rx="7" fill="#9BD4EF" opacity=".75"/>' + drops +
        '<path d="M160 164v16" stroke="#8CB9D6" stroke-width="3"/><text x="160" y="194" text-anchor="middle" font-size="9.5" fill="#7E9AB0">점적통(gtt/min)</text>';
    } else if (varType === 'syringe') {
      var fw = 150 * p;
      art += '<text x="160" y="34" text-anchor="middle" font-size="10.5" fill="#4C6B66">주사기 눈금 · 용량(' + esc(unit) + ')</text>' +
        '<rect x="44" y="80" width="196" height="44" rx="10" fill="#FFFFFF" stroke="#8FA9BD" stroke-width="2.5"/>' +
        '<rect x="48" y="84" width="' + fw.toFixed(1) + '" height="36" rx="6" fill="#8FD3C7" opacity=".9"/>';
      for (var k = 0; k <= 10; k++) { var xx = 48 + 188 * k / 10; art += '<line x1="' + xx.toFixed(1) + '" y1="80" x2="' + xx.toFixed(1) + '" y2="' + (k % 5 === 0 ? 92 : 88) + '" stroke="#8FA9BD" stroke-width="1.4"/>'; }
      art += '<rect x="240" y="94" width="24" height="16" rx="4" fill="#C7D3DF"/><path d="M264 102h22" stroke="#7FB8D0" stroke-width="4" stroke-linecap="round"/><rect x="20" y="96" width="24" height="12" rx="3" fill="#C7D3DF"/><rect x="12" y="82" width="10" height="40" rx="4" fill="#9FB2C6"/>' +
        '<text x="42" y="150" font-size="10" fill="#7E9AB0">' + esc(min + ' ' + unit) + '</text><text x="236" y="150" text-anchor="end" font-size="10" fill="#7E9AB0">' + esc(max + ' ' + unit) + '</text>';
    } else if (varType === 'ruler') {
      var rx0 = 52, ry0 = 34, rh = 132, rw = 26;
      var rt = '';
      var stepsN = 12;
      for (var ri = 0; ri <= stepsN; ri++) { var ry = ry0 + rh * ri / stepsN; rt += '<line x1="' + rx0 + '" y1="' + ry.toFixed(1) + '" x2="' + (rx0 + rw + (ri % 3 === 0 ? 10 : 4)) + '" y2="' + ry.toFixed(1) + '" stroke="#8FA9BD" stroke-width="1.2"/><text x="' + (rx0 + rw + 14) + '" y="' + (ry + 4).toFixed(1) + '" font-size="9" fill="#7E8A96">' + (max - (max - min) * ri / stepsN).toFixed(step.fmt != null ? step.fmt : 0) + '</text>'; }
      var py2 = ry0 + rh * (1 - p);
      art += '<rect x="' + rx0 + '" y="' + ry0 + '" width="' + rw + '" height="' + rh + '" rx="5" fill="#FFFFFF" stroke="#8FA9BD" stroke-width="2"/>' + rt +
        '<rect x="' + (rx0 - 4) + '" y="' + (py2 - 3).toFixed(1) + '" width="' + (rw + 18) + '" height="6" rx="3" fill="#E5556E"/>' +
        '<path d="M' + (rx0 - 12) + ' ' + (py2 - 7).toFixed(1) + 'l12 7l-12 7z" fill="#E5556E"/>' +
        '<text x="150" y="182" text-anchor="middle" font-size="10" fill="#7E9AB0">삽입 깊이 · ' + esc(unit) + '</text>';
    } else if (varType === 'dial') {
      var dN = Math.round(max - min + 1), curN = Math.round(v);
      var cells = '';
      for (var di = 0; di < dN; di++) { var dn = min + di; var on = dn === curN; cells += '<circle cx="' + (100 + di * 36) + '" cy="104" r="15" fill="' + (on ? '#E5556E' : '#DCEAE7') + '"/><text x="' + (100 + di * 36) + '" y="109" text-anchor="middle" font-size="12" font-weight="800" fill="' + (on ? '#FFFFFF' : '#4C6B66') + '">' + dn + '</text>'; }
      art += '<rect x="46" y="70" width="228" height="22" rx="11" fill="#F4A340" opacity=".85"/>' + cells + '<text x="160" y="160" text-anchor="middle" font-size="10" fill="#7E9AB0">란셋 깊이 · ' + esc(unit) + '</text>';
    } else if (varType === 'timer') {
      var cx2 = 112, cy2 = 104, r2 = 62, ang = p * 360;
      art += '<circle cx="' + cx2 + '" cy="' + cy2 + '" r="' + (r2 + 8) + '" fill="#E4EDF3" stroke="#C3D2DF" stroke-width="3"/><circle cx="' + cx2 + '" cy="' + cy2 + '" r="' + r2 + '" fill="#FFFFFF" stroke="#C7D3DF" stroke-width="2"/>' +
        '<line x1="' + cx2 + '" y1="' + cy2 + '" x2="' + cx2 + '" y2="' + (cy2 - r2 + 12) + '" stroke="#0E9384" stroke-width="4" stroke-linecap="round" transform="rotate(' + ang.toFixed(1) + ' ' + cx2 + ' ' + cy2 + ')"/><circle cx="' + cx2 + '" cy="' + cy2 + '" r="7" fill="#0E9384"/>' +
        '<rect x="' + (cx2 - 8) + '" y="22" width="16" height="10" rx="4" fill="#8FA9BD"/>' +
        '<text x="' + cx2 + '" y="' + (cy2 + r2 + 20) + '" text-anchor="middle" font-size="10" fill="#7E9AB0">' + esc(min + ' ~ ' + max + ' ' + unit) + '</text>';
    } else if (varType === 'ph') {
      var stops = [[0, '#E5556E'], [0.3, '#F4A340'], [0.5, '#F7D96B'], [0.7, '#5BB98C'], [1, '#4A90D9']].map(function (s) { return '<stop offset="' + (s[0] * 100) + '%" stop-color="' + s[1] + '"/>'; }).join('');
      var px = 60 + 200 * p;
      art += '<defs><linearGradient id="phgrad" x1="0" y1="0" x2="1" y2="0">' + stops + '</linearGradient></defs>' +
        '<rect x="60" y="78" width="200" height="44" rx="10" fill="url(#phgrad)" stroke="#BFD0DD" stroke-width="2"/>' +
        '<path d="M' + px.toFixed(1) + ' 70 v60" stroke="#123B3A" stroke-width="4" stroke-linecap="round"/><circle cx="' + px.toFixed(1) + '" cy="100" r="6" fill="#FFFFFF" stroke="#123B3A" stroke-width="2"/>';
      for (var pi = 0; pi <= 14; pi += 2) art += '<text x="' + (60 + 200 * pi / 14) + '" y="142" text-anchor="middle" font-size="9" fill="#7E8A96">' + pi + '</text>';
      art += '<text x="160" y="168" text-anchor="middle" font-size="10" fill="#7E9AB0">pH 시험지 · ' + esc(min + '~' + max) + '</text>';
    } else if (varType === 'bed') {
      art = gfxBedArt(v);
      head = '<text x="160" y="19" text-anchor="middle" font-size="10.5" font-weight="700" fill="#4C6B66">' + esc(step.tag || '침상 각도') + ' · 0°~90°</text>';
      readout = '<text x="256" y="84" text-anchor="middle" font-size="22" font-weight="800" fill="#0E6E66" id="slider-val">' + esc(vt) + '</text>' +
        '<text x="256" y="104" text-anchor="middle" font-size="9.5" fill="#7E9AB0">상체를 올려</text><text x="256" y="118" text-anchor="middle" font-size="9.5" fill="#7E9AB0">반좌위 각도를 맞추세요</text>';
    }
    if (varType === 'bed') {
      return '<svg viewBox="0 0 320 200" class="gfx-svg gfx-bed-svg" id="gfx-bed-angle" role="img" aria-label="' + esc(step.tag || '침상 각도') + ' · 침상 각도 ' + Math.round(v) + '도">' + art + head + readout + '</svg>';
    }
    return '<svg viewBox="0 0 320 200" class="gfx-svg" role="img" aria-label="' + esc(step.tag || '수치 조절') + '">' + art + head + readout + '</svg>';
  }

  function cprWidgetHTML(step, fbHtml) {
    var bg = simAsset('cpr_hands');
    var g = lab.gfx || {};
    var cnt = g.cprCount || 0, bpm = g.cprBpm || 0, depth = g.cprDepth != null ? g.cprDepth : 0;
    var doneH = g.phase === 'done' || lab.graded;
    return '<div class="gfx-stage sim-stage cpr-stage">' +
      '<svg viewBox="0 0 320 200" class="gfx-svg sim-bg-svg" role="img" aria-label="가슴압박 속도와 깊이">' +
        '<image href="' + bg + '" x="0" y="0" width="320" height="200" preserveAspectRatio="xMidYMid slice"/>' +
        '<rect class="sim-dim" x="0" y="0" width="320" height="200" rx="18" fill="rgba(6,32,30,.18)"/>' +
      '</svg>' +
      '<button id="gauge-hold" class="gfx-hold-btn cpr-chest-hit' + (doneH ? ' done' : '') + '" type="button" aria-label="환자 흉부를 반복해서 눌러 가슴압박하기">' +
        '<span class="cpr-pulse" aria-hidden="true"></span><span class="cpr-hit-tx">' + (doneH ? '압박 완료' : '흉부 연타') + '</span></button>' +
      '<div class="cpr-hud" aria-live="polite">' +
        '<div class="cpr-cell"><small>압박 속도</small><b id="hold-val">' + (bpm ? Math.round(bpm) : 0) + '<em>회/분</em></b><span class="cpr-range">적정 100~120</span></div>' +
        '<div class="cpr-cell"><small>압박 횟수</small><b id="cpr-count">' + Math.min(30, cnt) + '<em>/30</em></b></div>' +
        '<div class="cpr-cell"><small>압박 깊이</small><b id="cpr-depth">' + (depth ? depth.toFixed(1) : '0.0') + '<em>cm</em></b><span class="cpr-range">적정 5~6</span></div>' +
      '</div>' +
      '<div class="cpr-meter"><span class="cpr-target"></span><i id="cpr-bpm-bar" style="width:' + Math.min(100, bpm ? (bpm / 160 * 100) : 0).toFixed(1) + '%"></i></div>' +
    '</div>' +
    (lab.graded ? fbHtml : '<p class="gfx-hint">환자 흉부를 100~120회/분 속도로 리듬감 있게 연타하세요. 30회를 채우면 완료됩니다.</p>');
  }

  /* ── 각 그래픽 단계 본문 ── */
  function labGfxBodyHTML(step) {
    var g = lab.gfx;
    var quiet = osceQuietMode();
    var fbHtml = '';
    if (lab.graded && !quiet) {
      var okStep = g.ok !== false;
      fbHtml = '<div class="lab-fb ' + (okStep ? 'ok' : 'bad') + '"><b>' + (okStep ? '성공!' : '확인 필요') + '</b> ' + esc(step.fb || '') + '</div>';
    }
    if (step.type === 'slider') {
      if (g.sliderVal == null) g.sliderVal = gfxSliderInitial(step);
      var slv = g.sliderVal;
      var slOk = slv >= step.target[0] - 1e-9 && slv <= step.target[1] + 1e-9;
      var slFb = '';
      if (lab.graded) {
        if (!quiet && !slOk) slFb = '<div class="lab-fb bad"><b>확인 필요</b> 조절값 ' + esc(gfxSliderValText(step, slv)) + ' — 목표 ' + esc(gfxSliderValText(step, step.target[0])) + '~' + esc(gfxSliderValText(step, step.target[1])) + '<div class="ans">' + esc(step.fb || '') + '</div></div>';
        else slFb = fbHtml;
      }
      return '<div class="gfx-stage sim-stage gfx-slider-stage"><div class="gfx-slider-svg" id="gfx-slider-svg">' + gfxSliderSVG(step, slv) + '</div>' +
        '<div class="gfx-slider-ticks"><span>' + esc(gfxSliderValText(step, step.min).replace(/ [^ ]+$/, '')) + '</span><span class="gfx-slider-target" style="left:' + ((step.target[0] - step.min) / (step.max - step.min) * 100).toFixed(1) + '%;width:' + ((step.target[1] - step.target[0]) / (step.max - step.min) * 100).toFixed(1) + '%"></span><span>' + esc(gfxSliderValText(step, step.max).replace(/ [^ ]+$/, '')) + '</span></div>' +
        (lab.graded ? '' : '<input type="range" id="gfx-slider" class="gfx-slider-range" min="' + step.min + '" max="' + step.max + '" step="' + step.step + '" value="' + slv + '" data-gfx="slider" aria-label="' + esc(step.tag || '수치 조절') + '" aria-valuetext="' + esc(gfxSliderValText(step, slv)) + '">') +
        '</div>' +
        (lab.graded ? slFb : (('<div class="gfx-actions"><button class="btn primary block" data-act="gfx-slider-submit">이 값으로 확인</button></div>') + ((g.note && !quiet) ? '<div class="gfx-note ' + (g.ok === false ? 'bad' : 'info') + '">' + esc(g.note) + '</div>' : '')));
    }
    if (step.type === 'rx') {
      var med = medOf(lab.id);
      var fields = med ? med.fields : ['등록번호', '대상자명', '약명', '용량', '투여경로', '시간'];
      var doneN = fields.filter(function (_, i) { return !!lab.rxDone[i]; }).length;
      var R5 = ['대상자 확인', '대상자 확인', '약물 확인', '용량 확인', '투여경로 확인', '투여 시간 확인'];
      var rows = fields.map(function (f, i) {
        var on = !!lab.rxDone[i];
        return '<button class="rx-field' + (on ? ' on' : '') + '" data-act="rx-tap" data-i="' + i + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
          '<span class="rx-icwrap">' + ART.rxFieldIcon(i) + '</span><span class="rx-txt"><em class="rx-r5">' + (R5[i] || '확인') + '</em>' + esc(f) + '</span><span class="mk">' + (on ? '✓' : '') + '</span></button>';
      }).join('');
      return '<div class="rx-card sim-5r"><div class="rx-hd"><b>5 Rights 대조 카드</b><span>' + doneN + ' / ' + fields.length + ' 확인</span></div>' + rows + '</div>' +
        '<p class="gfx-hint">5 Rights(대상자·약물·용량·경로·시간)와 등록번호를 모두 눌러 대조해야 처방 확인이 끝나요.</p>' +
        (lab.graded ? fbHtml : '<div class="gfx-actions"><button class="btn primary block" data-act="rx-step-done"' + (doneN === fields.length && !lab.rxOpen ? '' : ' disabled') + '>처방 확인 완료</button></div>');
    }
    if (step.type === 'vitals_thermo') {
      var doneT = g.phase === 'done';
      var bgT = simAsset(simBgName(step));
      return '<div class="gfx-stage sim-stage gfx-thermo"><svg viewBox="0 0 320 190" class="gfx-svg sim-bg-svg" role="img" aria-label="전자 체온계">' +
        '<image href="' + bgT + '" x="0" y="0" width="320" height="190" preserveAspectRatio="xMidYMid slice"/>' +
        '<rect class="sim-dim" x="0" y="0" width="320" height="190" rx="18" fill="rgba(6,32,30,.18)"/>' +
        '<g class="glass-readout"><rect x="58" y="96" width="204" height="66" rx="18" fill="rgba(255,255,255,.88)"/>' +
        '<text x="160" y="120" text-anchor="middle" font-size="11" font-weight="800" fill="#0C6E63">' + (lab.id === 28 ? '신생아 액와 체온' : '액와(겨드랑이) 전자 체온계') + '</text>' +
        '<text x="160" y="149" text-anchor="middle" font-size="24" font-weight="800" fill="#0C6E63" id="thermo-read">' + (doneT ? esc(step.temp + '℃') : (g.val > 0 ? '· · ·' : '--.-')) + '</text></g>' +
        '<text x="160" y="182" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFFFFF">' + (doneT ? '측정 완료 · 표시음 후 1~2분 더 두어요' : '누르고 있으면 측정해요') + '</text>' +
        '<rect x="58" y="92" width="204" height="6" rx="3" fill="rgba(255,255,255,.55)"></rect>' +
        '<rect id="thermo-bar" x="58" y="92" width="' + Math.round(204 * (doneT ? 1 : (g.val || 0))) + '" height="6" rx="3" fill="#0E9384"></rect>' +
        '</svg></div>' +
        (doneT ? '' : '<button class="gfx-hold-btn" data-hold="thermo" id="thermo-hold"><span class="hold-ic" aria-hidden="true">👆</span>' + (lab.holdPressed ? '측정 중…' : '누르고 있으면 체온 측정…') + '</button>') +
        (lab.graded ? fbHtml : '');
    }
    if (step.type === 'hotspot') {
      var stages = step.stages || [step];
      var si = g.stage || 0;
      var stt = stages[si] || stages[stages.length - 1];
      var kind = stt.kind || 'zones';
      var zhtml = '';
      var legendHtml = '';
      if (kind === 'zones') {
        zhtml = gfxSceneSVG(stt.scene, (stt.zones || []).map(zoneSvg).join(''));
        legendHtml = lab.graded ? '' : zoneLegendHTML(stt.zones);
      } else {
        zhtml = gfxSceneSVG(stt.scene, '');
      }
      var dots = stages.length > 1 ? '<div class="gfx-steps-dots" aria-hidden="true">' + stages.map(function (_, di) {
        return '<i class="' + (di < si ? 'done' : di === si ? 'now' : '') + '"></i>';
      }).join('') + '</div>' : '';
      var head = ((stages.length > 1 && !lab.graded) ? '<div class="gfx-prompt">' + esc(stt.prompt) + '</div>' : '');
      var note = (!lab.graded && g.note && !quiet) ? '<div class="gfx-note ' + (g.ok === false ? 'bad' : 'ok') + '">' + esc(g.note) + '</div>' : '';
      var svgWrap = kind === 'ruler'
        ? '<div class="gfx-stage sim-stage gfx-ruler-wrap" data-act="gfx-ruler" role="button" tabindex="0" aria-label="팔 눈금 위에서 지혈대 위치 선택">' + zhtml + '</div>'
        : '<div class="gfx-stage sim-stage sim-hotspot-stage">' + zhtml + '</div>';
      var hfb = fbHtml;
      if (lab.graded && g.ok === false && !quiet) {
        hfb = '<div class="lab-fb bad"><b>확인 필요</b> ' + esc(g.note || '') + '<div class="ans"><b>정답 안내: </b>' + esc(step.fb || '') + '</div></div>';
      }
      return head + svgWrap + legendHtml + dots + note + (lab.graded ? hfb : '');
    }
    if (step.type === 'hold') {
      if (step.variant === 'cpr') return cprWidgetHTML(step, fbHtml);
      var v = g.val || 0;
      var pctH = Math.max(0, Math.min(100, v / step.scaleMax * 100));
      var doneH = g.phase === 'done';
      var artH = '';
      if (step.variant === 'drip') {
        artH = '<rect x="0" y="0" width="320" height="200" rx="18" fill="#EFF7FC"/>' +
          '<line x1="160" y1="2" x2="160" y2="10" stroke="#7E9AB0" stroke-width="3" stroke-linecap="round"/>' +
          '<rect x="114" y="10" width="92" height="58" rx="12" fill="#E8F4FB" stroke="#8CB9D6" stroke-width="2.5"/>' +
          '<rect x="119" y="28" width="82" height="36" rx="8" fill="#9BD4EF" opacity=".85"/>' +
          '<rect x="132" y="20" width="22" height="4" rx="2" fill="#5E93B4" opacity=".5"/>' +
          '<text x="160" y="50" text-anchor="middle" font-size="10" font-weight="700" fill="#2C6A8A">수액백</text>' +
          '<path d="M160 68v10" stroke="#8CB9D6" stroke-width="3"/>' +
          '<rect x="132" y="78" width="56" height="92" rx="12" fill="#FFFFFF" stroke="#8CB9D6" stroke-width="2.5"/>' +
          '<rect id="hold-fill" x="135" y="' + (167 - 88 * pctH / 100).toFixed(1) + '" width="50" height="' + (88 * pctH / 100).toFixed(1) + '" rx="6" fill="#7FC4E8" opacity=".9"/>' +
          '<line x1="110" y1="126" x2="210" y2="126" stroke="#E07A5F" stroke-width="2" stroke-dasharray="6 4"/>' +
          '<text x="104" y="130" text-anchor="end" font-size="11" font-weight="700" fill="#B4532A">1/2 선</text>' +
          '<path d="M160 170v30" stroke="#8CB9D6" stroke-width="3"/>' +
          '<rect x="148" y="178" width="24" height="13" rx="4" fill="#F4A340"/><circle cx="160" cy="184.5" r="3.4" fill="#FFFFFF"/>' +
          '<text x="44" y="186" font-size="10" fill="#6C8AA0">롤러 조절기</text>' +
          '<text x="264" y="112" text-anchor="middle" font-size="22" font-weight="800" fill="#0E6E66" id="hold-val">' + Math.round(v) + '%</text>' +
          '<text x="264" y="132" text-anchor="middle" font-size="10" fill="#7E9AB0">목표 ' + step.target[0] + '~' + step.target[1] + '%</text>';
      } else if (step.variant === 'balloon') {
        var tk = '';
        for (var k = 0; k <= 10; k++) { var xx = 44 + 160 * k / 10; tk += '<line x1="' + xx + '" y1="82" x2="' + xx + '" y2="' + (k % 5 === 0 ? 92 : 88) + '" stroke="#8FA9BD" stroke-width="1.4"/>'; }
        artH = '<rect x="0" y="0" width="320" height="200" rx="18" fill="#EFF8F6"/>' +
          '<text x="160" y="30" text-anchor="middle" font-size="13" font-weight="700" fill="#4C6B66">10mL 주사기 · 풍선(카테터) 부풀리기</text>' +
          '<rect x="40" y="82" width="168" height="44" rx="10" fill="#FFFFFF" stroke="#8FA9BD" stroke-width="2.5"/>' +
          '<rect id="hold-fill" x="44" y="86" width="' + (160 * pctH / 100).toFixed(1) + '" height="36" rx="6" fill="#8FD3C7" opacity=".9"/>' + tk +
          '<text x="42" y="144" font-size="10" fill="#7E9AB0">0</text><text x="192" y="144" font-size="10" fill="#7E9AB0">10mL</text>' +
          '<rect x="14" y="98" width="26" height="12" rx="3" fill="#C7D3DF"/><rect x="4" y="84" width="10" height="40" rx="4" fill="#9FB2C6"/>' +
          '<rect x="208" y="96" width="24" height="16" rx="4" fill="#C7D3DF"/>' +
          '<path d="M232 104h22" stroke="#7FB8D0" stroke-width="4" stroke-linecap="round"/>' +
          '<circle id="hold-balloon" cx="278" cy="104" r="' + (10 + 24 * pctH / 100).toFixed(1) + '" fill="#BFE8DA" stroke="#4FAE8F" stroke-width="2.4" fill-opacity=".85"/>' +
          '<circle cx="270" cy="96" r="5" fill="#FFFFFF" opacity=".5"/>' +
          '<text x="160" y="176" text-anchor="middle" font-size="20" font-weight="800" fill="#0E6E66" id="hold-val">' + Math.round(v) + '%</text>' +
          '<text x="160" y="194" text-anchor="middle" font-size="10" fill="#7E9AB0">목표 ' + step.target[0] + '~' + step.target[1] + '%</text>';
      } else if (step.variant === 'o2') {
        var tks = '';
        for (var q = 0; q <= 5; q++) { var yy = 109 - 84 * q / 5; tks += '<line x1="166" y1="' + yy + '" x2="178" y2="' + yy + '" stroke="#7E9AB0" stroke-width="1.5"/><text x="182" y="' + (yy + 4) + '" font-size="10" fill="#7E9AB0">' + q + '</text>'; }
        artH = '<rect x="0" y="0" width="320" height="200" rx="18" fill="#EEF8FB"/>' +
          '<rect x="122" y="12" width="84" height="112" rx="14" fill="#FFFFFF" stroke="#8CB9D6" stroke-width="2.5"/>' +
          '<rect x="140" y="22" width="22" height="92" rx="11" fill="#E3F1F8" stroke="#9CC3DE" stroke-width="1.6"/>' +
          '<rect id="hold-fill" x="143" y="' + (109 - 84 * pctH / 100).toFixed(1) + '" width="16" height="' + (84 * pctH / 100).toFixed(1) + '" rx="7" fill="#5BB6E6" opacity=".9"/>' +
          '<circle id="hold-ball" cx="151" cy="' + (109 - 84 * pctH / 100).toFixed(1) + '" r="6" fill="#E5556E"/>' + tks +
          '<text x="164" y="136" text-anchor="middle" font-size="9.5" fill="#7E9AB0">L/min 유량계</text>' +
          '<path d="M228 104h64a8 8 0 018 8v58a10 10 0 01-10 10h-60a10 10 0 01-10-10v-58a8 8 0 018-8z" fill="#F4FAFD" stroke="#8CB9D6" stroke-width="2.2"/>' +
          '<rect x="230" y="134" width="68" height="38" rx="6" fill="#9BD4EF" opacity=".55"/>' +
          '<rect x="240" y="94" width="40" height="12" rx="5" fill="#8CB9D6"/>' +
          '<text x="264" y="156" text-anchor="middle" font-size="9.5" fill="#2C6A8A">습윤병</text>' +
          '<text x="264" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#0E6E66" id="hold-val">' + v.toFixed(1) + ' L/min</text>' +
          '<text x="264" y="64" text-anchor="middle" font-size="10" fill="#7E9AB0">처방 2 L/min</text>';
      } else if (step.variant === 'drain') {
        artH = '<rect x="0" y="0" width="320" height="200" rx="18" fill="#EFF8F6"/>' +
          '<text x="160" y="24" text-anchor="middle" font-size="12" font-weight="700" fill="#4C6B66">배액통(Hemovac) · 누르고 있어 압력 만들기</text>' +
          '<path d="M160 30v14" stroke="#8FA9BD" stroke-width="5" stroke-linecap="round"/>' +
          '<rect x="146" y="42" width="28" height="14" rx="4" fill="#9FB2C6"/>' +
          '<ellipse cx="160" cy="100" rx="72" ry="54" fill="#F4FAFD" stroke="#8CB9D6" stroke-width="2.5"/>' +
          '<clipPath id="drainClip"><ellipse cx="160" cy="100" rx="66" ry="48"/></clipPath>' +
          '<rect id="hold-fill" x="94" y="' + (148 - 96 * pctH / 100).toFixed(1) + '" width="132" height="' + (96 * pctH / 100).toFixed(1) + '" fill="#E8B96A" opacity=".8" clip-path="url(#drainClip)"/>' +
          '<path d="M112 84q48-16 96 0M112 116q48 16 96 0" fill="none" stroke="#BFD8E6" stroke-width="1.6"/>' +
          '<text x="160" y="184" text-anchor="middle" font-size="18" font-weight="800" fill="#0E6E66" id="hold-val">' + Math.round(v) + '%</text>' +
          '<text x="160" y="198" text-anchor="middle" font-size="10" fill="#7E9AB0">목표 80~100%</text>';
      } else {
        var rad = 62, circ = 2 * Math.PI * rad;
        var unitTxt = (step.variant === 'count' || step.variant === 'suction') ? '초' : (step.variant === 'cpr' ? '회/분' : (step.unit || ''));
        artH = '<rect x="0" y="0" width="320" height="200" rx="18" fill="#EFF8F6"/>' +
          '<circle cx="136" cy="100" r="' + rad + '" fill="none" stroke="#DDECE8" stroke-width="14"/>' +
          '<circle id="hold-fill" cx="136" cy="100" r="' + rad + '" fill="none" stroke="#0E9384" stroke-width="14" stroke-linecap="round" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + (circ * (1 - pctH / 100)).toFixed(1) + '" transform="rotate(-90 136 100)"/>' +
          '<text x="136" y="100" text-anchor="middle" font-size="24" font-weight="800" fill="#123B3A" id="hold-val">' + Math.round(v) + unitTxt + '</text>' +
          '<text x="136" y="122" text-anchor="middle" font-size="10.5" fill="#7E9AB0">목표 ' + step.target[0] + '~' + step.target[1] + ' ' + esc(step.unit || '') + '</text>' +
          holdDecor(step.variant);
      }
      var bgH = simAsset(simBgName(step));
      artH = artH.replace(/^<rect x="0" y="0" width="320" height="200" rx="18" fill="#[0-9A-Fa-f]+"\/>/, '');
      artH = '<image class="sim-bg-img" href="' + bgH + '" x="0" y="0" width="320" height="200" preserveAspectRatio="xMidYMid slice"/><rect class="sim-dim" x="0" y="0" width="320" height="200" rx="18" fill="rgba(6,32,30,.26)"/>' + artH;
      return '<div class="gfx-stage sim-stage sim-hold-stage"><svg viewBox="0 0 320 200" class="gfx-svg sim-bg-svg" role="img" aria-label="게이지">' + artH + '</svg></div>' +
        (lab.graded ? '' : '<button class="gfx-hold-btn" data-hold="gauge" id="gauge-hold"><span class="hold-ic" aria-hidden="true">👆</span>' + (step.variant === 'suction' ? '누르고 있으면 흡인 (10~15초)' : (step.variant === 'o2' ? '누르고 있어 유량 조절' : '누르고 있으면 진행…')) + '</button>') +
        ((!lab.graded && g.note && !quiet) ? '<div class="gfx-note ' + (g.ok === false ? 'bad' : 'info') + '">' + esc(g.note) + '</div>' : '') +
        (lab.graded ? fbHtml : '<p class="gfx-hint">누르고 있는 동안 수치가 올라가요. 목표 구간에서 손을 떼세요.</p>');
    }
    if (step.type === 'gauge_bp') {
      var rad2 = 74;
      var deg = function (p) { return -135 + (p / 300) * 270; };
      var marks = '';
      if (g.phase === 'done' || lab.graded) {
        marks = '<line x1="130" y1="104" x2="162" y2="104" stroke="#E07A5F" stroke-width="3" transform="rotate(' + deg(step.sys) + ' 130 104)"/>' +
          '<line x1="130" y1="104" x2="154" y2="104" stroke="#4E86C6" stroke-width="3" transform="rotate(' + deg(step.dia) + ' 130 104)"/>' +
          '<text x="216" y="52" font-size="12" font-weight="700" fill="#B4532A">수축기</text>' +
          '<text x="216" y="72" font-size="12" font-weight="700" fill="#4E86C6">이완기</text>';
      }
      var bodyBP = '<div class="gfx-stage sim-stage sim-bp-stage"><svg viewBox="0 0 320 200" class="gfx-svg sim-bg-svg" role="img" aria-label="아네로이드 혈압계">' +
        '<image class="sim-bg-img" href="' + simAsset(simBgName(step)) + '" x="0" y="0" width="320" height="200" preserveAspectRatio="xMidYMid slice"/>' +
        '<rect class="sim-dim" x="0" y="0" width="320" height="200" rx="18" fill="rgba(6,32,30,.22)"/>' +
        '<circle cx="130" cy="104" r="88" fill="#E4EDF3" stroke="#C3D2DF" stroke-width="3"/>' +
        '<circle cx="130" cy="104" r="82" fill="#FFFFFF" stroke="#C7D3DF" stroke-width="2"/>' +
        '<circle cx="130" cy="104" r="' + rad2 + '" fill="none" stroke="#E5EBF0" stroke-width="2"/>' +
        (function () {
          var t = '';
          for (var p = 0; p <= 300; p += 20) {
            var a = deg(p) * Math.PI / 180;
            var x1 = 130 + Math.sin(a) * 66, y1 = 104 - Math.cos(a) * 66, x2 = 130 + Math.sin(a) * 76, y2 = 104 - Math.cos(a) * 76;
            t += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="#7E8A96" stroke-width="' + (p % 60 === 0 ? 2.4 : 1.2) + '"/>';
            if (p % 60 === 0) t += '<text x="' + (130 + Math.sin(a) * 52).toFixed(1) + '" y="' + (104 - Math.cos(a) * 52 + 4).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#7E8A96">' + p + '</text>';
          }
          return t;
        })() +
        marks +
        '<line id="bp-needle" x1="130" y1="104" x2="130" y2="50" stroke="#C0392B" stroke-width="3.5" stroke-linecap="round" transform="rotate(-135 130 104)"/>' +
        '<circle cx="130" cy="104" r="8" fill="#C0392B"/><circle cx="130" cy="104" r="3" fill="#FFFFFF"/>' +
        '<text x="192" y="36" font-size="10" fill="#7E8A96">mmHg</text>' +
        /* cuff + bulb */
        '<rect x="230" y="96" width="78" height="46" rx="12" fill="#DCE9F4" stroke="#9CC3DE" stroke-width="2.2"/>' +
        '<path d="M238 108h62M238 119h62M238 130h62" stroke="#B7D0E2" stroke-width="2"/>' +
        '<path d="M246 142q8 28 30 28q16 0 16-14" fill="none" stroke="#6B7F94" stroke-width="3" stroke-linecap="round"/>' +
        '<ellipse cx="292" cy="160" rx="11" ry="14" fill="#F4A340" stroke="#C9812A" stroke-width="2"/>' +
        '<text x="270" y="88" text-anchor="middle" font-size="10" fill="#7E8A96">커프 · 벌브</text>' +
        '</svg></div>';
      if (g.phase === 'idle' && !lab.graded) {
        return bodyBP + '<button class="btn primary block" data-act="bp-start" id="bp-start">측정 시작 (커프 바람 빼기)</button>';
      }
      if (g.phase === 'measuring' && !lab.graded) {
        return bodyBP + '<div class="gfx-note info" id="bp-live">바늘이 내려가는 동안 첫 소리(수축기)와 마지막 소리(이완기) 지점을 기억하세요…</div>';
      }
      if (lab.graded) return bodyBP + ((!quiet && g.ok === false && g.note) ? '<div class="lab-fb bad"><b>확인 필요</b> ' + esc(g.note) + ' <div class="ans">' + esc(step.fb || '') + '</div></div>' : fbHtml);
      return bodyBP + '<div class="gfx-note ok" id="bp-live">측정 완료! 눈금의 두 표시(수축기·이완기)를 읽어 입력하세요.</div>' +
        '<div class="bp-inputs"><label><span class="bp-k">수축기</span><span class="bp-in"><input id="bp-sys" type="number" inputmode="numeric" placeholder="0"><em>mmHg</em></span></label><label><span class="bp-k">이완기</span><span class="bp-in"><input id="bp-dia" type="number" inputmode="numeric" placeholder="0"><em>mmHg</em></span></label></div>' +
        '<button class="btn primary block" data-act="bp-confirm">확인</button>';
    }
    if (step.type === 'disinfect') {
      var pts = g.points || [];
      var trail = pts.map(function (p) { return '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="16" fill="rgba(56,189,248,.34)"/>'; }).join('');
      var pctD = Math.round((g.cov || 0) * 100);
      var dry = g.phase === 'dry';
      var doneD = g.phase === 'done';
      var dryLeft = dry ? Math.max(0, Math.ceil((g.dryEnd - Date.now()) / 1000)) : 0;
      return '<div class="gfx-stage sim-stage gfx-disinfect-stage"><svg id="gfx-disinfect" viewBox="0 0 300 300" class="gfx-svg sim-bg-svg touch-none" role="img" aria-label="원형 소독 캔버스">' +
        '<image class="sim-bg-img" href="' + simAsset('disinfect_skin') + '" x="0" y="0" width="300" height="300" preserveAspectRatio="xMidYMid slice"/>' +
        '<rect class="sim-dim" x="0" y="0" width="300" height="300" rx="22" fill="rgba(255,255,255,.38)"/>' +
        '<circle cx="150" cy="150" r="90" fill="none" stroke="#FFFFFF" stroke-width="2.5" opacity=".85"/>' +
        '<circle cx="150" cy="150" r="72" fill="none" stroke="#0E9384" stroke-width="2.5" stroke-dasharray="7 6"/>' +
        '<circle cx="150" cy="150" r="45" fill="none" stroke="#0E9384" stroke-width="1.8" stroke-dasharray="4 5"/>' +
        '<g id="disinfect-trail" pointer-events="none">' + trail + '</g>' +
        (!doneD && !dry ? '<circle cx="150" cy="150" r="10" fill="#2563EB"/><circle cx="150" cy="150" r="20" fill="none" stroke="#2563EB" stroke-width="2.5" opacity=".6" class="pulse-dot"/>' : '') +
        '<rect x="46" y="266" width="208" height="24" rx="12" fill="rgba(255,255,255,.86)"/>' +
        '<text x="150" y="282" text-anchor="middle" font-size="12" font-weight="800" fill="#0B5E57" id="disinfect-pct">덮은 면적 ' + pctD + '% · 지름 ' + ((g.maxR || 0) * 2 / 18).toFixed(1) + 'cm</text>' +
        (doneD ? '<g><circle cx="150" cy="150" r="30" fill="#0E9384"/><path d="M134 150l12 12 20-24" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>' : '') +
        '</svg></div>' +
        (doneD ? '' :
          dry ? '<div class="gfx-note info" id="disinfect-dry">💨 소독액 건조 중… <b id="dry-left">' + dryLeft + '</b>초 (문지르지 말고 기다리세요)</div>' :
            '<p class="gfx-hint">파란 점을 누른 채 바깥쪽으로 원을 그리며 문지르세요. (목표 지름 5~8cm)</p>') +
        (lab.graded ? fbHtml : '');
    }
    if (step.type === 'angle') {
      var ang = g.angle == null ? 45 : g.angle, dep = g.depth || 0;
      var len = 26 + dep * 1.15;
      var a = ang * Math.PI / 180;
      var mode = step.mode || 'iv';
      var isCath = mode === 'cath';
      var ax = isCath ? 176 : 236, ay = isCath ? 204 : 66;
      var tipX = ax - len * Math.cos(a), tipY = ay + len * Math.sin(a);
      var hubCol = mode === 'im' ? '#F4A340' : mode === 'id' ? '#E5556E' : mode === 'sc' ? '#4A90D9' : mode === 'cath' ? '#F4A340' : '#5BB98C';
      var liqCol = mode === 'im' ? '#F7C873' : mode === 'sc' ? '#9BD4EF' : mode === 'id' ? '#F4B8C0' : mode === 'cath' ? '#BFE8DA' : '#8FD3C7';
      var grad = '';
      for (var gi = 1; gi <= 8; gi++) grad += '<line x1="' + (8 + gi * 10) + '" y1="-9" x2="' + (8 + gi * 10) + '" y2="' + (gi % 2 === 0 ? -2 : -4) + '" stroke="#9FB2C6" stroke-width="1.3"/>';
      var bgA = simAsset(isCath ? 'cath_anatomy' : 'skin_layers');
      var layerTags = isCath ? '' :
        '<g class="ang-layers" font-family="Pretendard, sans-serif" font-size="10" font-weight="800">' +
          '<rect x="8" y="52" width="58" height="20" rx="10" fill="rgba(255,255,255,.86)"/><text x="37" y="66" text-anchor="middle" fill="#9A5F52">표피</text>' +
          '<rect x="8" y="94" width="58" height="20" rx="10" fill="rgba(255,255,255,.86)"/><text x="37" y="108" text-anchor="middle" fill="#9A5F52">진피</text>' +
          '<rect x="8" y="140" width="66" height="20" rx="10" fill="rgba(255,255,255,.86)"/><text x="41" y="154" text-anchor="middle" fill="#9A7438">피하조직</text>' +
          '<rect x="8" y="188" width="58" height="20" rx="10" fill="rgba(255,255,255,.86)"/><text x="37" y="202" text-anchor="middle" fill="#7A3B36">근육층</text>' +
        '</g>';
      var wheal = (mode === 'id' && lab.graded && g.ok) ? '<g class="gfx-wheal"><ellipse cx="' + tipX.toFixed(1) + '" cy="' + (tipY - 3).toFixed(1) + '" rx="24" ry="11" fill="#F9D3C0" stroke="#D08F72" stroke-width="1.8"/><text x="' + tipX.toFixed(1) + '" y="' + (tipY - 18).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#A85B3E">팽진 5~6mm</text></g>' : '';
      var flash = (mode === 'iv' && lab.graded && g.ok) ? '<g><circle cx="' + tipX.toFixed(1) + '" cy="' + tipY.toFixed(1) + '" r="8" fill="#D6453D" opacity=".9"/><text x="' + (tipX - 10).toFixed(1) + '" y="' + (tipY - 24).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#B23B34">혈액 역류 ✓</text></g>' : '';
      var units = isCath ? '' : '<line x1="0" y1="-9" x2="0" y2="9" stroke="#8FA3B8" stroke-width="2"/>';
      return '<div class="gfx-stage sim-stage angle-stage"><svg viewBox="0 0 320 220" class="gfx-svg sim-bg-svg" id="gfx-angle-svg" role="img" aria-label="' + (isCath ? '도뇨관 삽입 방향' : '주사기 각도와 깊이') + '">' +
        '<image class="sim-bg-img" href="' + bgA + '" x="0" y="0" width="320" height="220" preserveAspectRatio="xMidYMid slice"/>' +
        '<rect class="sim-dim" x="0" y="0" width="320" height="220" rx="18" fill="rgba(6,32,30,.16)"/>' +
        layerTags + wheal + flash +
        '<g id="angle-needle" data-mode="' + esc(mode) + '" data-cx="' + ax + '" data-cy="' + ay + '" transform="translate(' + ax + ',' + ay + ') rotate(' + (isCath ? (90 - ang) : -ang) + ')" pointer-events="none" style="transition:transform .12s ease">' +
          '<rect x="92" y="-4" width="34" height="8" rx="2" fill="#B8C7D6"/>' +
          '<rect x="118" y="-13" width="9" height="26" rx="3.5" fill="#8FA3B8"/>' +
          '<rect x="0" y="-10" width="94" height="20" rx="4" fill="#FFFFFF" stroke="#8FA3B8" stroke-width="2"/>' +
          '<rect x="7" y="-6.5" width="52" height="13" rx="3" fill="' + liqCol + '"/>' +
          grad +
          '<rect x="-3" y="-16" width="6" height="32" rx="3" fill="#C7D3DF"/>' +
          '<line id="angle-shaft" x1="0" y1="0" x2="-' + len.toFixed(1) + '" y2="0" stroke="#5E7388" stroke-width="' + (isCath ? '4.5' : '3') + '" stroke-linecap="round"/>' +
          '<g id="angle-tip" transform="translate(-' + len.toFixed(1) + ',0)"><path d="M0 0L7 -2.4L7 1.2Z" fill="#3E5164"/></g>' +
          '<path id="angle-hub" d="M0 -5L-14 -3.2L-14 3.2L0 5Z" fill="' + hubCol + '"/>' +
          units +
        '</g>' +
        '<g class="angle-readout-glass"><rect x="176" y="10" width="132" height="26" rx="13" fill="rgba(255,255,255,.86)"/><text x="242" y="27" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0B5E57" id="angle-readout">' + ang + '° · 깊이 ' + dep + '%</text></g>' +
        '</svg></div>' +
        (lab.graded ? '' :
          '<div class="gfx-sliders sim-glass-dock">' +
            '<label><span>각도 <output id="ang-out">' + ang + '°</output></span><input type="range" id="ang-range" min="0" max="90" step="1" value="' + ang + '" data-gfx="angle" aria-label="삽입 각도"></label>' +
            '<label><span>깊이 <output id="dep-out">' + dep + '%</output></span><input type="range" id="dep-range" min="0" max="100" step="1" value="' + dep + '" data-gfx="depth" aria-label="삽입 깊이"></label>' +
          '</div>' +
          '<button class="btn primary block" data-act="gfx-angle-submit">삽입 확인</button>') +
        (lab.graded ? ((!quiet && g.ok === false && g.note) ? '<div class="lab-fb bad"><b>확인 필요</b> ' + esc(g.note) + '<div class="ans"><b>' + esc(step.fb || '') + '</b></div></div>' : fbHtml) : '');
    }
    if (step.type === 'drape') {
      var opened = g.opened || [];
      var flapHtml = '';
      for (var fi = 0; fi < 4; fi++) {
        var isOpen = opened.indexOf(fi) !== -1;
        var path = fi === 0 ? 'M70 30 L290 30 L270 84 L90 84 Z' : fi === 1 ? 'M70 30 L90 84 L90 180 L70 196 Z' : fi === 2 ? 'M290 30 L270 84 L270 180 L290 196 Z' : 'M70 196 L90 180 L270 180 L290 196 Z';
        var labelPos = fi === 0 ? [180, 60] : fi === 1 ? [80, 118] : fi === 2 ? [280, 118] : [180, 192];
        flapHtml += '<g class="drape-flap' + (isOpen ? ' open' : '') + '" data-act="gfx-drape" data-i="' + fi + '" role="button" tabindex="0" aria-label="멸균 포 귀퉁이 ' + (fi + 1) + '">' +
          '<path d="' + path + '"></path>' +
          '<text x="' + labelPos[0] + '" y="' + labelPos[1] + '" text-anchor="middle" font-size="11" class="drape-t">' + (isOpen ? '✓' : ['바깥쪽', '왼쪽', '오른쪽', '몸 쪽'][fi]) + '</text>' +
        '</g>';
      }
      return '<div class="gfx-stage sim-stage drape-stage"><svg viewBox="0 0 360 220" class="gfx-svg sim-bg-svg" role="img" aria-label="멸균 포">' +
        '<image class="sim-bg-img" href="' + simAsset('drape_field') + '" x="0" y="0" width="360" height="220" preserveAspectRatio="xMidYMid slice"/>' +
        '<rect class="sim-dim" x="0" y="0" width="360" height="220" rx="18" fill="rgba(6,32,30,.12)"/>' +
        flapHtml + '</svg></div>' +
        (lab.graded ? fbHtml : '<p class="gfx-hint">무균 순서(몸에서 먼 쪽 → 양옆 → 몸 쪽)대로 귀퉁이를 누르세요.</p>' + ((g.note && !quiet) ? '<div class="gfx-note ' + (g.ok === false ? 'bad' : 'ok') + '">' + esc(g.note) + '</div>' : ''));
    }
    if (step.type === 'waste') {
      var items = step.items || [];
      var sorted = g.sorted || {};
      var rest = items.filter(function (it) { return !sorted[it.id]; });
      var chipHtml = rest.map(function (it) {
        return '<button class="waste-item' + (g.sel === it.id ? ' sel' : '') + '" data-act="waste-item" data-id="' + esc(it.id) + '" aria-pressed="' + (g.sel === it.id ? 'true' : 'false') + '">' + ART.itemIcon(it.label) + '<span>' + esc(it.label) + '</span></button>';
      }).join('');
      var binRows = function (kind) {
        return items.filter(function (it) { return sorted[it.id] === kind; }).map(function (it) { return '<li>' + esc(it.label) + ' ✓</li>'; }).join('');
      };
      return '<div class="gfx-waste sim-stage sim-waste-stage">' +
        '<div class="waste-items" id="waste-items">' + (rest.length ? chipHtml : '<span class="small muted">모두 분류했어요</span>') + '</div>' +
        '<div class="waste-bins">' +
          '<button class="waste-bin sharp" data-act="waste-bin" data-bin="sharp" aria-label="손상성 폐기물함"><span class="wb-ic" aria-hidden="true">' + ART.itemIcon('손상성 폐기물 용기') + '</span><b>손상성 폐기물</b><span class="wb-sub">바늘·카테터·주사침</span><ul>' + binRows('sharp') + '</ul></button>' +
          '<button class="waste-bin general" data-act="waste-bin" data-bin="general" aria-label="일반 의료폐기물함"><span class="wb-ic" aria-hidden="true">' + ART.itemIcon('일반 의료폐기물 용기') + '</span><b>일반 의료폐기물</b><span class="wb-sub">솜·거즈·장갑·도뇨관</span><ul>' + binRows('general') + '</ul></button>' +
        '</div></div>' +
        (lab.graded ? fbHtml : '<p class="gfx-hint">폐기물을 누른 뒤 용기를 누르거나, 폐기물을 용기 위로 끌어다 놓으세요.</p>' + ((g.note && !quiet) ? '<div class="gfx-note ' + (g.ok === false ? 'bad' : 'ok') + '">' + esc(g.note) + '</div>' : ''));
    }
    return '';
  }

  function labStepBodyHTML(step) {
    var answered = lab.graded;
    var quiet = osceQuietMode();
    if (step.type === 'choice') {
      var opts = step.opts.map(function (o, oi) {
        var cls = 'simopt lab-opt';
        if (answered) {
          if (quiet) cls += (oi === lab.pick ? ' chosen' : ' dim');
          else if (o.ok) cls += ' correct'; else if (oi === lab.pick) cls += ' wrong'; else cls += ' dim';
        }
        return '<button class="' + cls + '" data-act="lab-opt" data-i="' + oi + '"' + (answered ? ' disabled' : '') + '>' +
          '<span class="ltr">' + ['A', 'B', 'C', 'D', 'E'][oi] + '</span><span>' + esc(o.t) + '</span></button>';
      }).join('');
      var ptsC = step.pts || (step.emergency ? 5 : 2);
      var fb = '';
      if (answered && !quiet) {
        var chosen = step.opts[lab.pick];
        var okOpt = step.opts.filter(function (o) { return o.ok; })[0];
        fb = chosen.ok
          ? '<div class="lab-fb ok"><b>정답!</b> ' + esc(chosen.fb) + '</div>'
          : '<div class="lab-fb bad"><b>오답 −' + ptsC + '점</b> ' + esc(chosen.fb) + '<div class="ans"><b>정답: ' + esc(okOpt.t) + '</b><br>' + esc(okOpt.fb) + '</div></div>';
      }
      var emerHtml = '';
      if (step.scenarioKind === 'assess') emerHtml = '<div class="osce-scenario-banner scn-assess"><b>🩺 환자 사정 · 대화</b><span>' + esc(step.scenarioBanner || '') + '</span></div>';
      else if (step.scenarioKind === 'talk') emerHtml = '<div class="osce-scenario-banner scn-assess"><b>💬 환자 확인 · 설명</b><span>' + esc(step.scenarioBanner || '') + '</span></div>';
      else if (step.scenarioKind === 'cond') emerHtml = '<div class="osce-scenario-banner scn-cond"><b>🩺 환자 맞춤 처치</b><span>' + esc(step.scenarioBanner || '') + '</span></div>';
      else if (step.scenarioKind === 'post') emerHtml = '<div class="osce-scenario-banner scn-post"><b>📋 보고 · 간호기록</b><span>' + esc(step.scenarioBanner || '') + '</span></div>';
      else if (step.scenarioKind === 'judge') emerHtml = '<div class="osce-scenario-banner scn-judge"><b>⚖️ 임상 판단 함정</b><span>' + esc(step.scenarioBanner || '') + '</span></div>';
      else if (step.scenarioKind === 'event') emerHtml = '<div class="osce-emergency-banner"><b>🚨 돌발 반응 · ' + esc(step.tag || '') + '</b><span>' + esc(step.emergency) + '</span></div>';
      else if (step.emergency) emerHtml = '<div class="osce-emergency-banner"><b>🚨 ' + (step.scenarioKind === 'mid' ? '시술 중 반응' : '돌발 상황') + '</b><span>' + esc(step.emergency) + '</span></div>';
      return emerHtml + '<div class="simopts lab-opts">' + opts + '</div>' + fb;
    }
    if (step.type === 'num') {
      var correctNum = answered && Math.abs(lab.pick - step.answer) <= (step.tol || 0) + 1e-9;
      var body = '<div class="lab-num-row"><input id="lab-num" type="number" inputmode="decimal" step="any" placeholder="숫자 입력" value="' + esc(lab.numVal) + '"' + (answered ? ' disabled' : '') + ' aria-label="답 입력"><span class="lab-unit">' + esc(step.unit || '') + '</span></div>' +
        (!answered ? '<button class="btn primary block" data-act="lab-num-submit">확인</button>' : '');
      var fbn = '';
      if (answered && !quiet) {
        fbn = correctNum
          ? '<div class="lab-fb ok"><b>정답!</b> ' + esc(step.fb) + '</div>'
          : '<div class="lab-fb bad"><b>오답 −2점</b> 정답은 <b>' + esc(String(step.answer)) + ' ' + esc(step.unit || '') + '</b>입니다. ' + esc(step.fb) + '</div>';
      }
      return body + fbn;
    }
    if (step.type === 'order') {
      var showAns = lab.graded && !quiet;
      var ans = '<div class="lab-ord-ans">' + (lab.order.length ? lab.order.map(function (idx, pos) {
        var good = showAns ? idx === pos : null;
        return '<div class="lab-ord-item' + (showAns ? (good ? ' ok' : ' bad') : '') + '"><span class="n">' + (pos + 1) + '</span><span class="t">' + esc(step.items[idx]) + '</span>' + (showAns ? '<span class="mk">' + (good ? '✓' : '✗') + '</span>' : '') + '</div>';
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
      if (answered && !quiet) {
        var badN = lab.order.filter(function (idx, pos) { return idx !== pos; }).length;
        fbo = '<div class="lab-fb ' + (badN ? 'bad' : 'ok') + '"><b>' + (badN ? '순서 오류 ' + badN + '곳 (−' + badN + '점)' : '정답!') + '</b> ' + esc(step.fb) +
          '<div class="ans"><b>정답 순서</b><br>' + step.items.map(function (tx, i) { return (i + 1) + '. ' + esc(tx); }).join('<br>') + '</div></div>';
      }
      return ans + poolHtml + fbo;
    }
    return labGfxBodyHTML(step);
  }

  /* ── HUD(1줄 컴팩트 바) · 서랍 · 모달 ── */
  function labHudHTML() {
    var med = medOf(lab.id);
    var oc = osceLabCase(lab.id);
    var quiet = osceQuietMode();
    var doneC = lab.checklist.filter(function (c) { return c.state === 'ok'; }).length;
    var stepTxt = lab.phase === 'prep' ? '준비' : ((lab.stepIdx + 1) + '/' + lab.total);
    var rem = oc ? osceRemainSec() : 0;
    return '<div class="sim-hud' + (oc ? ' osce-hud' : '') + '" id="sim-hud">' +
      (oc ? '<button class="hud-back" data-act="osce-exit" aria-label="모의시험 나가기">←</button>' : '<a class="hud-back" href="#/s/' + lab.id + '/tasks" aria-label="나가기">←</a>') +
      '<span class="hud-gap"></span>' +
      (oc ? '<span class="osce-hud-clock' + (rem < 0 ? ' over' : rem <= 60 ? ' warn' : '') + '" id="osce-clock" title="OSCE 남은 시간">' + osceClockText(rem) + '</span>' : '') +
      '<b class="lab-score' + (lab.score < 80 ? ' low' : lab.score < 95 ? ' mid' : '') + '" id="sim-score">' + lab.score + '점</b>' +
      '<span class="hud-step" title="진행 단계">' + esc(stepTxt) + '</span>' +
      '<button class="hud-btn ic" data-act="drawer" data-d="check" aria-expanded="' + (ui.labDrawer === 'check' ? 'true' : 'false') + '" aria-label="체크리스트 열기">✓<small>' + doneC + '</small></button>' +
      '<button class="hud-btn ic" data-act="drawer" data-d="log" aria-expanded="' + (ui.labDrawer === 'log' ? 'true' : 'false') + '" aria-label="대화 로그 열기">💬<small>' + lab.log.length + '</small></button>' +
      (med ? '<button class="hud-btn ic rx' + (lab.rxChecked ? ' done' : '') + '" data-act="rx-open" aria-label="처방 확인">💊</button>' : '') +
      '<div class="hud-bar"><i style="width:' + lab.score + '%"></i></div>' +
      labDrawerHTML() +
    '</div>' + labHygBarHTML();
  }

  /* ── 손위생 전용 액션 바 (모의고사·실습 화면 상단, 한눈에 보이는 큰 버튼 2개 + 상태 배지) ── */
  function labHygBarHTML() {
    var done = !!lab.hygiene;
    var hygBtns = '<div class="hyg-acts">' +
        '<button class="hyg-act soap" data-act="hyg-open" data-m="soap" aria-label="물과 비누로 손씻기"><span class="ha-ic" aria-hidden="true">🧼</span><span class="ha-tx"><b>물과 비누</b><small>흐르는 물 20초</small></span></button>' +
        '<button class="hyg-act gel" data-act="hyg-open" data-m="gel" aria-label="손소독제로 손위생"><span class="ha-ic" aria-hidden="true">🧴</span><span class="ha-tx"><b>손소독제</b><small>6단계 15초</small></span></button>' +
      '</div>';
    return '<div class="hyg-bar ' + (done ? 'done' : 'need') + '" id="hyg-bar">' +
      '<div class="hyg-state" id="hud-hyg" role="status" aria-live="polite">' +
        '<span class="hyg-ic" aria-hidden="true">' + (done ? '✓' : '⚠') + '</span>' +
        '<span class="hyg-tx"><b>' + (done ? '손위생 완료' : '손위생 필요') + '</b>' +
          '<small>' + (done ? '깨끗한 손 — 이어서 진행' : '환자·물품 접촉 전 먼저! (−2점)') + '</small></span>' +
      '</div>' +
      hygBtns +
    '</div>';
  }
  function labDrawerHTML() {
    if (!ui.labDrawer) return '';
    if (ui.labDrawer === 'check') {
      return '<div class="hud-drawer" id="hud-drawer"><ul class="chk-list">' + lab.checklist.map(function (c) {
        /* OSCE 진행 중엔 실패(✗) 상태를 숨겨 감점 내역이 드로어로 새지 않게 한다 */
        var st = (osceQuietMode() && c.state === 'fail') ? 'todo' : c.state;
        var mk = st === 'ok' ? '✓' : st === 'fail' ? '✗' : '○';
        return '<li class="chk ' + st + '"><span class="mk">' + mk + '</span><span>' + esc(c.t) + '</span></li>';
      }).join('') + '</ul></div>';
    }
    return '<div class="hud-drawer" id="hud-drawer"><ul class="log-list">' + lab.log.map(function (l) {
      return '<li class="log ' + l.who + '"><span class="log-av" aria-hidden="true">' + (l.who === 'patient' ? '🙋' : '👩‍⚕️') + '</span><span><b>' + (l.who === 'patient' ? '대상자' : '간호사') + '</b> ' + esc(l.text) + '</span></li>';
    }).join('') + '</ul></div>';
  }
  /* ── v1.1.2: 물·비누 손씻기 6단계 손 동작 SVG 일러스트 (해부학 비율의 다섯 손가락·손바닥·손목·손톱·음영) ── */
  var HH_DEFS = '<defs>' +
    '<linearGradient id="hhSg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFEBDE"/><stop offset=".55" stop-color="#FBD3BA"/><stop offset="1" stop-color="#EDB291"/></linearGradient>' +
    '<linearGradient id="hhBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6CBAF"/><stop offset="1" stop-color="#DE9F7B"/></linearGradient>' +
    '<linearGradient id="hhNail" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".88"/><stop offset="1" stop-color="#FFE5D6" stop-opacity=".3"/></linearGradient>' +
    '<radialGradient id="hhBub" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#DCEEFF" stop-opacity=".9"/><stop offset="1" stop-color="#8FC7F5" stop-opacity=".5"/></radialGradient>' +
    '<linearGradient id="hhMetal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3F7FB"/><stop offset=".45" stop-color="#C4D0DD"/><stop offset=".7" stop-color="#E9EFF6"/><stop offset="1" stop-color="#9DB0C4"/></linearGradient>' +
    '</defs>';
  /* 오른손(손바닥/손등) 로컬 좌표 0~90 × 0~150 — 다섯 손가락(엄지·검지·중지·약지·소지), 손톱, 손주름, 손목 */
  function hhHand(tf, back) {
    var p = back ? ' hh-back' : '';
    return '<g class="hh-hand' + p + '" transform="' + tf + '">' +
      '<path class="hh-wrist" d="M31 112 h38 c1 9 4 15 7 21 c2 4 -1 8 -6 8 h-40 c-5 0 -8 -4 -6 -8 c3 -6 6 -12 7 -21 z"/>' +
      '<path class="hh-finger" d="M25 60 C22 42 24 20 30 11 C34 5 42 8 41 17 L43 55 Z"/>' +
      '<path class="hh-finger" d="M41 55 C39 33 40 11 46 4 C51 -2 60 2 59 12 L57 53 Z"/>' +
      '<path class="hh-finger" d="M56 53 C55 33 56 17 62 10 C67 4 74 9 72 18 L71 57 Z"/>' +
      '<path class="hh-finger" d="M70 59 C70 44 72 30 76 24 C81 18 87 23 85 31 L82 63 Z"/>' +
      '<path class="hh-thumb" d="M23 99 C11 89 3 74 5 62 C7 53 17 52 23 61 C29 70 35 80 38 92 Z"/>' +
      '<path class="hh-palm" d="M21 121 C13 101 13 74 21 58 C28 45 42 39 54 39 C68 39 80 47 84 61 C90 80 86 102 78 121 Z"/>' +
      '<path class="hh-crease" d="M30 111 C44 104 62 104 75 112 M34 92 C46 85 60 85 72 92 M45 37 c3 2 6 2 9 0 M57 33 c3 2 6 2 9 0 M69 39 c3 2 5 2 8 0"/>' +
      '<path class="hh-crease hh-knuckle" d="M28 30 c4 2 8 2 12 0 M43 23 c4 2 8 2 12 0 M58 30 c4 2 8 2 12 0 M73 42 c3 2 6 2 9 0 M14 74 c4 -3 8 -2 11 2"/>' +
      '<ellipse class="hh-nail" cx="35" cy="17" rx="3.6" ry="6" transform="rotate(-7 35 17)"/>' +
      '<ellipse class="hh-nail" cx="50" cy="11" rx="4" ry="6.4"/>' +
      '<ellipse class="hh-nail" cx="64" cy="18" rx="3.6" ry="6" transform="rotate(8 64 18)"/>' +
      '<ellipse class="hh-nail" cx="79" cy="31" rx="3" ry="5" transform="rotate(14 79 31)"/>' +
      '<ellipse class="hh-nail" cx="12" cy="64" rx="4.2" ry="3.2" transform="rotate(-38 12 64)"/>' +
    '</g>';
  }
  function hhFoam(pts, rinse) {
    return pts.map(function (b) {
      return '<circle class="' + (rinse ? 'hh-foam hyg-bubble' : 'hh-foam') + '" cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '"/>' +
        '<circle class="hh-foam-shine" cx="' + (b[0] - b[2] * 0.3) + '" cy="' + (b[1] - b[2] * 0.3) + '" r="' + (b[2] * 0.28).toFixed(1) + '"/>';
    }).join('');
  }
  function hygHandSVG(step) {
    var open = '<svg class="hyg-hand-svg" viewBox="0 0 220 150" aria-hidden="true">' + HH_DEFS;
    var s = '';
    if (step === 0) {
      /* ① 손바닥과 손바닥을 마주 대고 문지르기 */
      s = '<g class="hyg-motion m-rub">' +
            hhHand('translate(44 6) scale(0.72)') +
            hhHand('translate(176 6) scale(-0.72 0.72)') +
          '</g>' +
          '<path class="hh-arrow" d="M110 8 v14 M104 15 l6 7 6 -7 M110 142 v-12 M104 137 l6 -7 6 7"/>' +
          '<path class="hh-arrow" d="M95 24 c-8 6 -8 16 0 22 M125 24 c8 6 8 16 0 22"/>' +
          hhFoam([[46, 38, 5], [174, 52, 4], [64, 112, 4], [156, 120, 5]]);
    } else if (step === 1) {
      /* ② 오른손이 왼손 손등을 덮고 손가락 사이를 문지르기 */
      s = '<g class="hyg-motion m-slide">' +
            hhHand('translate(28 30) rotate(80 50 75) scale(0.62)') +
            hhHand('translate(66 46) rotate(78 50 75) scale(0.58)', true) +
          '</g>' +
          '<path class="hh-arrow" d="M178 26 h24 M196 20 l7 6 -7 6 M42 130 h-24 M22 124 l-7 6 7 6"/>' +
          hhFoam([[50, 36, 4], [184, 114, 5], [170, 40, 3]]);
    } else if (step === 2) {
      /* ③ 손바닥을 마주 대고 손깍지 끼고 문지르기 */
      s = '<g class="hyg-motion m-wiggle">' +
            hhHand('translate(48 4) scale(0.72)') +
            hhHand('translate(172 4) scale(-0.72 0.72)') +
          '</g>' +
          '<path class="hh-arrow" d="M110 4 v12 M104 10 l6 6 6 -6 M110 146 v-10 M104 142 l6 -6 6 6"/>' +
          hhFoam([[40, 62, 4], [182, 84, 5], [150, 132, 4]]);
    } else if (step === 3) {
      /* ④ 손가락을 구부려 마주잡고 문지르기 */
      s = '<g class="hyg-motion m-slide">' +
            hhHand('translate(50 14) rotate(34 50 75) scale(0.68)') +
            hhHand('translate(170 14) rotate(-34 50 75) scale(-0.68 0.68)') +
          '</g>' +
          '<path class="hh-arrow" d="M16 44 h20 M30 38 l6 6 -6 6 M204 44 h-20 M190 38 l-6 6 6 6"/>' +
          hhFoam([[92, 28, 4], [128, 48, 5], [176, 122, 4]]);
    } else if (step === 4) {
      /* ⑤ 한 손으로 다른 손 엄지손가락을 감싸 돌리며 문지르기 */
      s = '<g class="hyg-motion m-rub">' +
            hhHand('translate(16 12) scale(0.72)') +
            hhHand('translate(118 30) rotate(66 50 75) scale(0.60)') +
          '</g>' +
          '<path class="hh-arrow" d="M100 26 c14 -10 36 -4 40 16 M136 38 l5 8 4 -10"/>' +
          hhFoam([[48, 36, 5], [182, 56, 4], [168, 128, 5]]);
    } else {
      /* ⑥ 다섯 손가락 끝을 모아 반대편 손바닥에 세워 비비기 */
      s = '<g class="hyg-motion m-tap">' +
            hhHand('translate(22 40) rotate(90 50 75) scale(0.62)') +
            '<g class="hh-fingertips">' + hhHand('translate(82 -4) rotate(180 50 75) scale(0.56)') + '</g>' +
          '</g>' +
          '<path class="hh-arrow" d="M92 16 v14 M86 24 l6 6 6 -6 M126 16 v14 M120 24 l6 6 6 -6"/>' +
          hhFoam([[40, 42, 5], [178, 40, 4], [60, 124, 4]]);
    }
    return open + s + '</svg>';
  }
  function hygRinseSVG() {
    var bubbles = [[86, 98, 5], [100, 88, 8], [116, 99, 6], [130, 86, 7], [94, 112, 4], [146, 98, 6], [72, 90, 5], [110, 78, 4], [136, 76, 3], [82, 74, 3], [124, 112, 4], [64, 108, 3]];
    return '<div class="hyg-rinse-scene" id="hyg-rinse-scene">' +
      '<svg class="hyg-rinse-svg" viewBox="0 0 240 170" aria-hidden="true">' + HH_DEFS +
        /* 세면대 · 배경 */
        '<rect x="0" y="0" width="240" height="170" fill="none"/>' +
        '<path class="hyg-backsplash" d="M0 132 C40 126 200 126 240 132 V170 H0 Z"/>' +
        '<ellipse class="hyg-basin" cx="120" cy="150" rx="92" ry="18"/>' +
        /* 수도꼭지(고급 메탈 그라데이션) */
        '<g class="hyg-faucet">' +
          '<rect x="92" y="0" width="18" height="30" rx="5" fill="url(#hhMetal)"/>' +
          '<path d="M110 8 h22 c10 0 16 8 16 18 v14" fill="none" stroke="url(#hhMetal)" stroke-width="13" stroke-linecap="round"/>' +
          '<rect x="138" y="38" width="20" height="10" rx="4" fill="#A9BACB"/>' +
          '<rect x="141" y="46" width="14" height="5" rx="2" fill="#7F93A8"/>' +
          '<g class="hyg-lever"><rect x="84" y="7" width="26" height="7" rx="3.5" fill="url(#hhMetal)"/><circle cx="82" cy="10.5" r="7.5" fill="#6FBFF0"/><circle cx="80" cy="8" r="2.4" fill="#D9F1FF" opacity=".85"/></g>' +
        '</g>' +
        /* 물줄기(애니메이션) · 물방울 */
        '<g class="hyg-water">' +
          '<path d="M142 52 c-7 22 -9 42 -5 66 M149 52 c0 24 1 44 3 66 M157 52 c5 20 4 40 0 60" fill="none" stroke="url(#hygWaterGrad)" stroke-width="6.5" stroke-linecap="round" stroke-dasharray="13 7"/>' +
          '<path d="M134 54 c-8 18 -10 30 -7 46 M164 54 c7 16 7 32 2 46" fill="none" stroke="#BFE6FF" stroke-width="3" stroke-linecap="round" stroke-dasharray="6 8" opacity=".85"/>' +
        '</g>' +
        '<g class="hyg-drips"><circle cx="140" cy="74" r="2.6"/><circle cx="160" cy="88" r="2.2"/><circle cx="152" cy="108" r="2.8"/><circle cx="132" cy="96" r="2"/></g>' +
        /* 물줄기 아래서 서로 비비는 두 손(다섯 손가락 살아있는 일러스트) */
        '<g class="hyg-rinse-hands">' +
          '<g class="hh-hand-l">' + hhHand('translate(48 54) rotate(70 50 75) scale(0.58)') + '</g>' +
          '<g class="hh-hand-r">' + hhHand('translate(216 58) rotate(-70 50 75) scale(-0.58 0.58)') + '</g>' +
        '</g>' +
        /* 입체 비눗거품 방울 */
        '<g class="hyg-bubbles">' +
          bubbles.map(function (b) {
            return '<circle class="hyg-bubble hh-foam" cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '"/>' +
              '<circle class="hyg-bubble hh-foam-shine" cx="' + (b[0] - b[2] * 0.32).toFixed(1) + '" cy="' + (b[1] - b[2] * 0.32).toFixed(1) + '" r="' + (b[2] * 0.28).toFixed(1) + '"/>';
          }).join('') +
        '</g>' +
        /* 반짝임 */
        '<g class="hyg-sparkles">' +
          '<path class="hyg-spark s1" d="M176 118 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 z"/>' +
          '<path class="hyg-spark s2" d="M54 104 l2.4 5.6 5.6 2.4 -5.6 2.4 -2.4 5.6 -2.4 -5.6 -5.6 -2.4 5.6 -2.4 z"/>' +
          '<path class="hyg-spark s3" d="M196 84 l2 4.6 4.6 2 -4.6 2 -2 4.6 -2 -4.6 -4.6 -2 4.6 -2 z"/>' +
        '</g>' +
      '</svg></div>';
  }
  function labHygModalHTML() {
    if (!lab.hygOpen) return '';
    var isSoap = lab.hygOpen === 'soap';
    var pct = Math.round((lab.hygProg || 0) * 100);
    var r = 52, c = 2 * Math.PI * r;
    var ring = '<div class="hyg-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="' + r + '" stroke="var(--fill-2)" stroke-width="8" fill="none"></circle>' +
      '<circle id="hyg-ring-c" cx="60" cy="60" r="' + r + '" stroke="var(--key)" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - (lab.hygProg || 0))).toFixed(1) + '" transform="rotate(-90 60 60)"></circle></svg>' +
      '<b id="hyg-pct">' + pct + '%</b></div>';
    var body = '';
    if (isSoap && lab.hygPhase === 'rinse') {
      /* 7단계: 흐르는 물에 헹구기 — 버튼 꾹 누르기 + 물줄기·비눗거품 그래픽 */
      body = hygRinseSVG() +
        '<p class="hyg-step" id="hyg-step">7 / 7 · 흐르는 물에 손 헹구기</p>' +
        ring +
        '<button class="gfx-hold-btn hyg-rinse-btn" id="hyg-rinse" data-hold="hyg-rinse"><span class="hold-ic" aria-hidden="true">💧</span>꾹 눌러서 물에 손 헹구기</button>' +
        '<p class="gfx-hint">버튼을 꾹 누르고 있는 동안 물줄기 아래에서 비눗거품이 씻겨 내려가요.</p>';
    } else if (isSoap) {
      /* 1~6단계: 섞여 있는 카드에서 올바른 순서대로 선택 + 단계별 손 동작 SVG */
      var stepI = Math.min(5, lab.hygStep || 0);
      var done = lab.hygDoneSteps || [];
      var order = lab.hygOrder || [0, 1, 2, 3, 4, 5];
      var cards = order.map(function (si) {
        var isDone = done.indexOf(si) !== -1;
        /* v1.1.2 — 6개 카드 자체에는 순서 번호를 표시하지 않는다(완료한 카드만 ✓). 배치 순서는 모달을 열 때마다 랜덤 */
        return '<button class="hyg-card' + (isDone ? ' done' : '') + '" data-act="hyg-step" data-i="' + si + '"' + (isDone ? ' disabled' : '') + ' aria-pressed="' + (isDone ? 'true' : 'false') + '">' +
          '<span class="hc-n" aria-hidden="true">' + (isDone ? '✓' : '') + '</span>' +
          '<span class="hc-t">' + esc(HYG_STEPS[si]) + '</span>' +
          '</button>';
      }).join('');
      body = '<div class="hyg-hand-art" aria-hidden="true">' + hygHandSVG(stepI) + '</div>' +
        '<p class="hyg-step" id="hyg-step">' + (stepI + 1) + ' / 6 · ' + HYG_STEPS[stepI] + '</p>' +
        '<div class="hyg-progress-dots" aria-hidden="true">' + [0, 1, 2, 3, 4, 5].map(function (k) { return '<i class="' + (done.indexOf(k) !== -1 ? 'on' : k === stepI ? 'cur' : '') + '"></i>'; }).join('') + '</div>' +
        '<div class="hyg-cards" role="group" aria-label="손씻기 6단계를 순서대로 선택">' + cards + '</div>' +
        (lab.hygMsg ? '<p class="hyg-msg" role="status">' + esc(lab.hygMsg) + '</p>' : '') +
        '<p class="gfx-hint">섞여 있는 카드를 손씻기 올바른 순서대로 눌러요. 6단계를 마치면 흐르는 물에 헹구기로 넘어가요.</p>';
    } else if (lab.hygPhase === 'rinse') {
      body = '<div class="hyg-done"><p class="gfx-note ok">손소독제가 다 말랐어요.</p><button class="btn primary block" data-act="hyg-finish">완료</button></div>';
    } else {
      var stepI2 = Math.min(5, Math.floor((lab.hygProg || 0) * 6));
      body = ring +
        '<p class="hyg-step" id="hyg-step">' + (stepI2 + 1) + ' / 6 · ' + HYG_STEPS[stepI2] + '</p>' +
        '<button class="gfx-tap-btn" id="hyg-tap" data-act="hyg-tap">빠르게 연타해서 비비기</button><p class="gfx-hint">손바닥에 소독제를 받아 6단계를 문질러요.</p>';
    }
    return '<div class="gfx-modal-wrap" data-act="hyg-backdrop"><div class="gfx-modal hyg-modal" data-sig="hyg" role="dialog" aria-modal="true" aria-label="' + (isSoap ? '물과 비누 손위생' : '손소독제 손위생') + '">' +
      '<div class="gm-hd"><h3>' + (isSoap ? '🧼 물과 비누 손위생' : '🧴 손소독제 손위생') + '</h3><button class="icon-btn" data-act="hyg-close" aria-label="닫기">×</button></div>' +
      body + '</div></div>';
  }
  function labRxModalHTML() {
    if (!lab.rxOpen) return '';
    var med = medOf(lab.id);
    var fields = med ? med.fields : [];
    var doneN = fields.filter(function (_, i) { return !!lab.rxDone[i]; }).length;
    return '<div class="gfx-modal-wrap" data-act="rx-backdrop"><div class="gfx-modal" data-sig="rx" role="dialog" aria-modal="true" aria-label="투약카드">' +
      '<div class="gm-hd"><h3>💊 투약·처방 카드</h3><button class="icon-btn" data-act="rx-close" aria-label="닫기">×</button></div>' +
      '<p class="gfx-hint">6항목을 하나씩 눌러 처방을 확인하세요.</p>' +
      '<div class="rx-card">' + fields.map(function (f, i) {
        var on = !!lab.rxDone[i];
        return '<button class="rx-field' + (on ? ' on' : '') + '" data-act="rx-tap" data-i="' + i + '" aria-pressed="' + (on ? 'true' : 'false') + '"><span class="rx-icwrap">' + ART.rxFieldIcon(i) + '</span><span class="rx-txt">' + esc(f) + '</span><span class="mk">' + (on ? '✓' : '') + '</span></button>';
      }).join('') + '</div>' +
      '<button class="btn primary block" data-act="rx-confirm"' + (doneN === fields.length ? '' : ' disabled') + '>처방 확인 완료 (' + doneN + '/' + fields.length + ')</button>' +
    '</div></div>';
  }
  function labFluidModalHTML() {
    if (lab.fluidOpen == null) return '';
    var med = medOf(lab.id);
    var it = lab.items[lab.fluidOpen];
    if (!med || !med.fluid || !it) return '';
    var f = med.fluid;
    var doneN = f.checks.filter(function (_, i) { return !!lab.fluidDone[i]; }).length;
    return '<div class="gfx-modal-wrap" data-act="fluid-backdrop"><div class="gfx-modal" data-sig="fluid" role="dialog" aria-modal="true" aria-label="수액·약물 점검">' +
      '<div class="gm-hd"><h3>💧 수액 · 약물 점검</h3><button class="icon-btn" data-act="fluid-close" aria-label="닫기">×</button></div>' +
      '<p class="gm-sub"><b>' + esc(f.name) + '</b> · 유효기간 ' + esc(f.expiry) + '</p>' +
      '<div class="rx-card">' + f.checks.map(function (ck, i) {
        var on = !!lab.fluidDone[i];
        return '<button class="rx-field' + (on ? ' on' : '') + '" data-act="fluid-tap" data-i="' + i + '" aria-pressed="' + (on ? 'true' : 'false') + '"><span class="rx-icwrap">' + ART.rxFieldIcon(i === 0 ? 5 : i === 1 ? 2 : 3) + '</span><span class="rx-txt">' + esc(ck) + '</span><span class="mk">' + (on ? '✓' : '') + '</span></button>';
      }).join('') + '</div>' +
      '<button class="btn primary block" data-act="fluid-confirm"' + (doneN === f.checks.length ? '' : ' disabled') + '>이상 없음 · 트레이에 담기</button>' +
    '</div></div>';
  }

  /* v1.0.0 — 폴드·태블릿·PC 2단 분할 워크스페이스: 왼쪽에 체크리스트·대화 로그 상시 표시 */
  function labSideInfoHTML() {
    if (!lab) return '';
    var chk = lab.checklist || [];
    var done = chk.filter(function (c) { return c.state === 'ok'; }).length;
    var log = (lab.log || []).slice(-8).reverse();
    return '<aside class="lab-side-info" aria-label="항상 보이는 체크리스트와 대화 로그">' +
      '<div class="lab-side-card"><div class="lab-side-hd"><h4>진행 체크리스트</h4><span class="small muted">' + done + ' / ' + chk.length + '</span></div>' +
        '<div class="bar"><i style="width:' + Math.round(done / Math.max(1, chk.length) * 100) + '%"></i></div>' +
        '<div class="lab-side-chks">' + chk.map(function (c) {
          var st = (osceQuietMode() && c.state === 'fail') ? 'todo' : (c.state || 'todo');
          return '<div class="lab-side-chk ' + st + '"><span class="ic" aria-hidden="true">' + (st === 'ok' ? '✓' : st === 'fail' || st === 'bad' ? '✗' : '○') + '</span><span>' + esc(c.t) + '</span></div>';
        }).join('') + '</div>' +
      '</div>' +
      '<div class="lab-side-card"><div class="lab-side-hd"><h4>대화 로그</h4><span class="small muted">' + (lab.log || []).length + '건</span></div>' +
        (log.length ? log.map(function (l) {
          return '<p class="lab-side-log ' + (l.who === 'patient' ? 'p' : 'n') + '"><b>' + (l.who === 'patient' ? '대상자' : '간호사') + '</b> ' + esc(l.text) + '</p>';
        }).join('') : '<p class="small muted">아직 대화가 없어요.</p>') +
      '</div>' +
    '</aside>';
  }

  function simStageBg(name, cls) {
    return '<img class="sim-stage-img ' + (cls || '') + '" src="' + simAsset(name) + '" alt="" draggable="false">';
  }
  function simPatientActionsHTML() {
    if (!lab) return '';
    var idn = lab.simIdDone || {};
    return '<div class="sim-patient-actions" aria-label="환자 확인 액션">' +
      '<button type="button" class="sim-pa-btn' + (idn.intro ? ' done' : '') + '" data-act="sim-intro">' + (idn.intro ? '✓ ' : '') + '자기소개</button>' +
      '<button type="button" class="sim-pa-btn' + (idn.identify ? ' done' : '') + '" data-act="sim-identify">' + (idn.identify ? '✓ ' : '') + '대상자 확인</button>' +
    '</div>';
  }
  function simDialogueHTML() {
    var d = lab && lab.simDlg;
    if (!d) return '';
    var who = d.who || '환자';
    var opts = d.opts.map(function (o, i) {
      var cls = 'sim-dlg-opt';
      if (d.answered) cls += (o.ok ? ' correct' : (d.pick === i ? ' wrong' : ' dim'));
      return '<button type="button" class="' + cls + '" data-act="sim-dlg-opt" data-i="' + i + '"' + (d.answered ? ' disabled' : '') + '><b>' + ['A', 'B', 'C'][i] + '</b><span>' + esc(o.t) + '</span></button>';
    }).join('');
    var fb = '';
    if (d.answered) {
      fb = '<div class="sim-dlg-fb ' + (d.ok ? 'ok' : 'bad') + '"><b>' + (d.ok ? '✓ 적절한 응대' : '⚠ 부적절한 응대 −2점') + '</b> ' + esc(d.fb) +
        (d.react ? '<div class="sim-dlg-react"><b>' + esc(who) + '</b> “' + esc(d.react) + '”</div>' : '') + '</div>';
    }
    return '<section class="sim-dlg' + (d.answered ? ' answered' : '') + '" id="sim-dlg" aria-label="실시간 환자 멘트 대응">' +
      '<div class="sim-dlg-bubble"><span class="sim-dlg-who">' + esc(who) + '</span><p>“' + esc(d.say) + '”</p></div>' +
      (!d.answered ? '<div class="sim-dlg-opts">' + opts + '</div><p class="sim-dlg-hint">환자에게 가장 적절한 간호사 응대를 고르세요.</p>' : fb) +
    '</section>';
  }
  function simTrayHTML(step, stepIdx) {
    if (!lab || !step || !SIM23 || !SIM23.trayFor) return '';
    var list = SIM23.trayFor(lab.id, step, stepIdx, lab.steps);
    if (!list || !list.length) return '';
    var keyBase = (step.tag || ('s' + stepIdx)) + '|' + stepIdx;
    var used = lab.simTrayUsed || {};
    var items = list.map(function (it, i) {
      var k = keyBase + '|' + i;
      var btnCls = 'sim-tray-item' + (it[1] ? ' need' : ' trap') + (used[k] ? ' used' : '');
      var icon = (ART && ART.itemIcon) ? ART.itemIcon(it[0]) : '';
      return '<button type="button" class="' + btnCls + '" data-act="sim-tray-item" data-i="' + i + '" aria-pressed="' + (used[k] ? 'true' : 'false') + '">' +
        '<span class="sti-ic" aria-hidden="true">' + icon + '</span><span class="sti-tx"><b>' + esc(it[0]) + '</b>' + (used[k] ? '<small>적용 완료 ✓</small>' : '') + '</span></button>';
    }).join('');
    var usedList = list.filter(function (it, i) { return used[keyBase + '|' + i]; }).map(function (it) { return it[0]; });
    return '<aside class="sim-tray" id="sim-tray" aria-label="준비된 물품 트레이">' +
      '<div class="sim-tray-hd"><b>준비된 물품 트레이</b><small>' + esc(step.tag || '') + '</small></div>' +
      '<div class="sim-tray-list">' + items + '</div>' +
      (usedList.length ? '<div class="sim-applied">적용: ' + esc(usedList.join(' · ')) + ' ✓</div>' : '') +
    '</aside>';
  }

  function labHTML(sk) {
    if (!lab || lab.id !== sk.id) resetLab(sk.id);
    if (!lab) return '<div class="empty">이 술기의 실습 데이터가 아직 없어요.</div>';
    if (lab.done && lab.result) return '<div class="page lab-page done sim-v230">' + '<div class="lab-top" id="lab-top">' + labHudHTML() + '</div>' + '<div class="lab-result-wrap lab-scroll" id="lab-scroll" data-sig="done">' + labResultHTML(sk) + '</div></div>';
    var data = LAB[sk.id];
    var oc = osceLabCase(sk.id);
    var scn = (oc && oc.scenario) ? oc.scenario : null;
    var total = lab.total;
    var step = lab.steps[lab.stepIdx];

    var patientLine = lastPatientLine();
    var sayTitle = oc ? (esc(oc.patient.name) + ' · ' + oc.patient.age + '세' + (oc.patient.allergy !== '없음' ? ' · <span class="osce-allergy">⚠ ' + esc(oc.patient.allergy) + '</span>' : '')) : '대상자';
    var bubble = '<div class="lab-say"><div class="say-bubble"><b>' + sayTitle + '</b><span>' + esc(patientLine) + '</span></div>' + ART.patientAvatar() + '</div>';
    var toastHtml = lab.msg ? '<div class="lab-toast ' + (lab.msgKind || 'info') + '" role="status">' + esc(lab.msg) + '</div>' : '';
    var modals = labHygModalHTML() + labRxModalHTML() + labFluidModalHTML();
    var dlgHtml = simDialogueHTML();
    var paHtml = simPatientActionsHTML();

    if (lab.phase === 'prep') {
      var picked = Object.keys(lab.tray).filter(function (k) { return lab.tray[k]; }).map(Number).sort(function (a, b) { return a - b; });
      var needN = lab.items.filter(function (it) { return it.ok; }).length;
      var trayHtml = '<div class="lab-tray-items">' + (picked.length
        ? picked.map(function (i) { return '<span class="lab-tray-chip">' + ART.itemIcon(lab.items[i].name) + '<span>' + esc(lab.items[i].name) + '</span></span>'; }).join('')
        : '<span class="small muted tray-empty">준비 테이블 위 물품을 눌러 트레이에 담으세요.</span>') + '</div>';
      var grid = '<div class="lab-grid sim-prep-grid">' + lab.items.map(function (it, i) {
        var inTray = !!lab.tray[i]; var bad = !!lab.wrong[i];
        return '<button class="lab-item sim-prep-item' + (inTray ? ' picked' : '') + (bad ? ' wrong' : '') + '" data-act="lab-item" data-i="' + i + '" aria-pressed="' + (inTray ? 'true' : 'false') + '"' + (bad ? ' disabled' : '') + '>' +
          '<span class="lic" aria-hidden="true">' + ART.itemIcon(it.name) + '</span>' +
          '<span class="lnm">' + esc(it.name) + '</span>' +
          '<span class="lstate" aria-hidden="true">' + (inTray ? '✓' : bad ? '✗' : '＋') + '</span>' +
        '</button>';
      }).join('') + '</div>';
      var prepDoneLabel = picked.length ? (picked.length + '개 담음 · 시술 무대 시작 →') : '물품을 트레이에 담아 주세요';
      return '<div class="page lab-page prep sim-v230' + (oc ? ' in-osce' : '') + '">' + '<div class="lab-top" id="lab-top">' + labHudHTML() + '</div>' +
        '<div class="prep-scroll lab-scroll" id="lab-scroll" data-sig="' + lab.id + '-prep">' +
          (!oc ? '<button class="osce-from-lab" data-act="osce-from-lab" data-id="' + sk.id + '"><span aria-hidden="true">🎲</span> 다른 상황(랜덤 케이스)으로 연습</button>' : '') +
          '<section class="card lab-store sim-prep-store">' +
            '<div class="sim-prep-stage">' + simStageBg('prep_table') +
              '<div class="sim-stage-top"><span class="tag key">STEP 2 · 물품 준비</span><span class="sim-stage-count">트레이 ' + picked.length + ' / ' + needN + '</span></div>' +
              grid +
            '</div>' +
            '<aside class="card lab-tray sim-prep-tray"><div class="hd"><h3>쟁반 <span class="lab-tray-count">' + picked.length + '개</span></h3><span class="small muted">필요 ' + needN + '개</span></div>' + trayHtml + '</aside>' +
          '</section>' +
          paHtml + dlgHtml +
          '<div class="prep-left">' +
            bubble + toastHtml +
            (scn ? '<section class="lab-scn-strip" id="lab-scn-strip" aria-label="직전 근무자 인계와 EMR 단서">' +
              '<div class="lss-hd"><span class="scn-arc arc-' + scn.arc + '">' + esc(scn.arcLabel) + '</span><span class="small muted">STEP 2 · 물품 준비 &amp; 환자 사정</span></div>' +
              '<p class="lss-hand"><b>🔄 인계</b> ' + esc(scn.handoff) + '</p>' +
              '<p class="lss-clue"><b>🔎 단서</b> ' + esc(scn.clue) + '</p>' +
              '<p class="lss-hint">물품을 준비한 뒤 <b>환자 사정·대화 → 술기 → 시술 중 반응 → 보고·간호기록</b> 순서로 이어집니다.</p>' +
            '</section>' : '') +
            '<section class="rx-banner">' +
              '<span class="rx-banner-ic" aria-hidden="true">📋</span>' +
              '<div class="rx-banner-tx"><span class="rx-banner-k">처방 · 상황' + (oc ? ' · 랜덤 시나리오' : '') + '</span><p>' + esc(lab.rxText || data.rx) + '</p></div>' +
              (oc ? '<span class="tag key">STEP 2</span>' : '<button class="mini-link" data-act="simtab" data-tab="scenario">상황 퀴즈</button>') +
            '</section>' +
          '</div>' +
        '</div>' +
        '<div class="lab-footer" id="lab-footer"><div class="sticky-finish"><button class="btn primary block" data-act="lab-prep-done"' + (picked.length ? '' : ' disabled') + '>' + prepDoneLabel + '</button></div></div>' +
        modals + '</div>';
    }

    var gfxTypes = { vitals_thermo: 1, hotspot: 1, hold: 1, gauge_bp: 1, disinfect: 1, angle: 1, drape: 1, waste: 1, slider: 1 };
    var isGfx = !!(step && gfxTypes[step.type]);
    var qText = step ? step.q : '';
    if (step && step.type === 'hotspot' && step.stages && !lab.graded) {
      var stt = step.stages[lab.gfx.stage || 0] || step.stages[step.stages.length - 1];
      qText = (lab.gfx.stage ? (step.stages[lab.gfx.stage].prompt) : step.q) || stt.prompt;
    }
    var choiceBg = '';
    if (!isGfx && step) {
      var bgName = (SIM23 && SIM23.bgFor) ? SIM23.bgFor(lab.id, step) : ((SIM23 && SIM23.defaultScene && SIM23.defaultScene[lab.id]) || 'bed');
      choiceBg = '<div class="sim-choice-scene">' + simStageBg(bgName) + '</div>';
    }
    return '<div class="page lab-page run sim-v230' + (isGfx ? ' is-gfx' : '') + (oc ? ' in-osce' : '') + '">' + '<div class="lab-top" id="lab-top">' + labHudHTML() + '</div>' +
      '<div class="run-scroll lab-scroll sim-v230-run" id="lab-scroll" data-sig="' + lab.id + '-run-' + lab.stepIdx + '">' +
        '<div class="sim-run-main">' +
          bubble +
          '<section class="card lab-step' + (isGfx ? ' gfx sim-stage-card' : ' sim-choice-card') + '">' +
            '<div class="hd"><span class="tag key">' + esc(step.tag || '실습 단계') + '</span>' + (scn ? '<span class="osce-mini-arc scn-arc arc-' + scn.arc + '">' + esc(scn.arcShort) + '</span>' : '') + '<span class="small muted lab-step-no">단계 ' + (lab.stepIdx + 1) + ' / ' + total + '</span>' + (oc ? '' : '<button class="mini-link" data-act="simtab" data-tab="scenario">상황 퀴즈</button>') + '</div>' +
            '<div class="lab-q">' + esc(qText || '') + '</div>' +
            choiceBg +
            '<div class="lab-stage-body">' + labStepBodyHTML(step) + '</div>' +
          '</section>' +
          dlgHtml + toastHtml + paHtml + labSideInfoHTML() +
        '</div>' +
        simTrayHTML(step, lab.stepIdx) +
      '</div>' +
      (lab.graded ? '<div class="lab-footer" id="lab-footer"><div class="sticky-finish"><button class="btn primary block" data-act="lab-next">' + (lab.stepIdx === total - 1 ? '결과 보기' : '다음 단계 →') + '</button></div></div>' : '') +
      modals + '</div>';
  }

  /* ── 그래픽 단계 포인터 바인딩 (렌더 후 호출) ── */
  function bindHold(el, onTick, onEnd) {
    if (!el) return;
    var raf = null, last = 0, active = false;
    function stop() {
      if (!active) return;
      active = false;
      if (raf) cancelAnimationFrame(raf);
      el.classList.remove('holding');
      if (onEnd) onEnd();
    }
    function start(e) {
      if (active) return;
      active = true; last = performance.now(); el.classList.add('holding');
      try { el.setPointerCapture(e.pointerId); } catch (er) {}
      function loop(now) { if (!active) return; var dt = Math.max(0, now - last); last = now; if (onTick(dt) === false) { active = false; el.classList.remove('holding'); return; } if (active) raf = requestAnimationFrame(loop); }
      raf = requestAnimationFrame(loop);
    }
    el.addEventListener('pointerdown', function (e) { e.preventDefault(); start(e); });
    el.addEventListener('pointerup', stop);
    el.addEventListener('pointercancel', stop);
    el.addEventListener('lostpointercapture', stop);
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    el.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') e.preventDefault(); });
  }

  function completeGfx(ok, note) {
    lab.gfx.ok = !!ok;
    lab.gfx.phase = 'done';
    if (note !== undefined) lab.gfx.note = note || '';
    lab.graded = true;
    labCheck('s' + lab.stepIdx, ok ? 'ok' : 'fail');
    if (ok) { patientSay(['좋아요, 잘하고 계세요.', '네, 편안해요.', '조금 시원하지만 괜찮아요.', '설명 들었어요.'][lab.stepIdx % 4]); }
  }

  /* 손위생 모달의 물·비누 '누르고 있는 동안 문지르기' 홀드 바인딩.
     준비(prep)·진행(run) 단계 모두에서 모달이 열려 있으면 동작해야 한다.
     (예전에는 prepare 단계에서 initGfxStep이 lab.phase !== 'run'으로 조기 반환해
      홀드 버튼이 아무 반응이 없어 '물·비누 손씻기'가 작동하지 않았음) */
  function syncHygRinseDom(prog) {
    var c = 2 * Math.PI * 52;
    var rc = document.getElementById('hyg-ring-c'); if (rc) rc.setAttribute('stroke-dashoffset', (c * (1 - prog)).toFixed(1));
    var pc = document.getElementById('hyg-pct'); if (pc) pc.textContent = Math.round(prog * 100) + '%';
    var sc = document.getElementById('hyg-rinse-scene'); if (sc) sc.style.setProperty('--wash', prog.toFixed(3));
    var btn = document.getElementById('hyg-rinse'); if (btn) btn.classList.toggle('washing', prog > 0);
  }
  /* 손위생 모달 바인딩(v1.1.2):
     · 물·비누(soap) 1~6단계는 카드 클릭(data-act="hyg-step")으로 진행 → 6단계가 끝나면 7단계 '흐르는 물에 헹구기' 화면으로 전환
     · 7단계 헹구기는 #hyg-rinse 버튼을 꾹 누르고 있는 동안(약 2.2초) 물줄기·거품이 씻겨 내려가고 100%가 되면 손씻기 완료
     · 손소독제(gel)는 기존 연타(#hyg-tap) 방식 유지
     준비(prep)·진행(run) 단계 모두에서 모달이 열려 있으면 동작해야 한다. */
  function bindHygHold() {
    if (!lab || lab.hygOpen !== 'soap') return false;
    if (lab.hygPhase === 'rinse') {
      var rb = document.getElementById('hyg-rinse');
      if (!rb) return false;
      bindHold(rb, function (dt) {
        if (!lab || lab.hygOpen !== 'soap' || lab.hygPhase !== 'rinse') return false;
        lab.hygProg = Math.min(1, (lab.hygProg || 0) + dt / 2200);
        syncHygRinseDom(lab.hygProg);
        if (lab.hygProg >= 1) { hygieneDone(); return false; }
        return true;
      }, function () { if (rb) rb.classList.remove('washing'); });
      return true;
    }
    /* 1~6단계(카드 선택) 중에는 뒤쪽 단계 바인딩을 막는다 */
    return true;
  }

  function initCprStep(step) {
    var gh = document.getElementById('gauge-hold');
    if (!gh) return;
    var bpmEl = document.getElementById('hold-val'), cntEl = document.getElementById('cpr-count'), depEl = document.getElementById('cpr-depth'), barEl = document.getElementById('cpr-bpm-bar');
    var taps = [], touching = false;
    lab.gfx.cprCount = lab.gfx.cprCount || 0; lab.gfx.cprBpm = lab.gfx.cprBpm || 0; lab.gfx.cprDepth = lab.gfx.cprDepth || 0;
    var paintC = function () {
      var bpm = Math.round(lab.gfx.cprBpm || 0);
      if (bpmEl) bpmEl.innerHTML = bpm + '<em>회/분</em>';
      if (cntEl) cntEl.innerHTML = Math.min(30, lab.gfx.cprCount || 0) + '<em>/30</em>';
      if (depEl) depEl.innerHTML = (lab.gfx.cprDepth || 0).toFixed(1) + '<em>cm</em>';
      if (barEl) barEl.style.width = Math.max(4, Math.min(100, (bpm / 160) * 100)).toFixed(1) + '%';
      gh.classList.toggle('in-range', bpm >= 100 && bpm <= 120);
    };
    var startHold = 0, holdRaf = null, holdVal = 0, holdActive = false;
    var stopHoldLoop = function () { if (holdRaf) cancelAnimationFrame(holdRaf); holdRaf = null; holdActive = false; };
    var onDown = function (e) {
      if (e && e.preventDefault) e.preventDefault();
      if (lab.graded) return;
      touching = true; startHold = performance.now(); holdVal = 0; holdActive = true;
      labTouch('환자');
      try { gh.setPointerCapture(e.pointerId); } catch (er) {}
      var last = performance.now();
      var loop = function (now) {
        if (!holdActive || lab.graded) return;
        var dt = Math.max(0, now - last); last = now;
        holdVal = Math.min(step.scaleMax, holdVal + step.rate * dt / 1000);
        if (now - startHold > 160) { lab.gfx.val = holdVal; lab.gfx.cprBpm = holdVal; paintC(); }
        if (holdVal >= step.scaleMax) { holdActive = false; gh.classList.remove('holding'); return; }
        if (holdActive) holdRaf = requestAnimationFrame(loop);
      };
      holdRaf = requestAnimationFrame(loop);
      gh.classList.add('pressing');
    };
    var onUp = function () {
      if (!touching) return;
      touching = false; gh.classList.remove('pressing');
      var heldMs = performance.now() - startHold;
      stopHoldLoop();
      if (lab.graded) return;
      if (heldMs >= 300) {
        var v = holdVal;
        if (v >= step.target[0] && v <= step.target[1]) { lab.gfx.cprBpm = v; lab.gfx.cprCount = 30; lab.gfx.cprDepth = 5.5; paintC(); completeGfx(true); rerender(); }
        else if (v > step.target[1]) { lab.gfx.val = 0; lab.gfx.cprBpm = 0; lab.gfx.ok = false; labToast('너무 세게 오래 눌렀어요 — 속도를 100~120회/분에 맞추세요.', 'warn'); rerender(); }
        else if (v > 0) { lab.gfx.ok = null; lab.gfx.cprBpm = 0; labToast('아직 목표보다 느려요 — 흉부를 조금 더 유지하거나 연타하세요.', 'info'); paintC(); }
        return;
      }
      var now = performance.now();
      taps.push(now); if (taps.length > 8) taps.shift();
      lab.gfx.cprCount = (lab.gfx.cprCount || 0) + 1;
      if (taps.length >= 2) {
        var span = taps[taps.length - 1] - taps[0];
        lab.gfx.cprBpm = Math.max(30, Math.min(240, 60000 / (span / (taps.length - 1))));
      }
      var bpmNow = Math.round(lab.gfx.cprBpm || 0);
      lab.gfx.cprDepth = bpmNow >= 100 && bpmNow <= 120 ? 5.5 : (bpmNow > 120 ? 6.4 : 4.3);
      paintC();
      gh.classList.remove('beat'); void gh.offsetWidth; gh.classList.add('beat');
      if (taps.length >= 4 && (bpmNow < 100 || bpmNow > 120) && !lab.gfx.cprWarned) {
        lab.gfx.cprWarned = true; lab.gfx.cprSpeedBad = true;
        var why = bpmNow < 100 ? ('너무 느린 압박 ' + bpmNow + '회/분') : ('너무 빠른 압박 ' + bpmNow + '회/분');
        labAddError('gfx', '가슴압박 속도 이탈: ' + bpmNow + '회/분 (정답 100~120회/분)', 2, { item: '가슴압박 속도 오류' });
        labToast('⚠ ' + why + ' (−2점) · 100~120회/분 속도를 유지하세요', 'warn'); syncScoreDom();
      }
      if (lab.gfx.cprCount >= 30) {
        var finalBpm = Math.round(lab.gfx.cprBpm || 0);
        var okCpr = finalBpm >= 100 && finalBpm <= 120 && !lab.gfx.cprSpeedBad;
        if (!okCpr && !lab.gfx.cprWarned) labAddError('gfx', '가슴압박 속도 이탈: ' + finalBpm + '회/분 (정답 100~120회/분)', 2, { item: '가슴압박 속도 오류' });
        completeGfx(okCpr);
        rerender();
      }
    };
    gh.addEventListener('pointerdown', onDown);
    gh.addEventListener('pointerup', onUp);
    gh.addEventListener('pointercancel', function () { touching = false; stopHoldLoop(); gh.classList.remove('pressing'); });
    gh.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }

  function initGfxStep() {
    if (!lab || lab.done) return;
    // 손위생 모달 홀드(비누) — 단계(phase)와 관계없이 최우선 바인딩
    if (bindHygHold()) return;
    if (lab.phase !== 'run') return;
    var step = curStep();
    if (!step) return;
    if (lab.hygOpen) return; // 모달 열림 중에는 뒤 단계 바인딩 안 함
    if (lab.graded) return;
    if (step.type === 'vitals_thermo') {
      var th = document.getElementById('thermo-hold');
      if (th) {
        var bar = document.getElementById('thermo-bar'), read = document.getElementById('thermo-read');
        bindHold(th, function (dt) {
          lab.gfx.val = Math.min(1, (lab.gfx.val || 0) + dt / 1300);
          if (bar) bar.setAttribute('width', Math.round(204 * lab.gfx.val));
          if (read) read.textContent = (lab.gfx.val < 1 ? '· · ·' : (step.temp + '℃'));
          if (lab.gfx.val >= 1) {
            labTouch('환자');
            completeGfx(true);
            rerender();
            return false;
          }
          return true;
        }, function () {});
      }
      return;
    }
    if (step.type === 'hold') {
      if (step.variant === 'cpr') { initCprStep(step); return; }
      var gh = document.getElementById('gauge-hold');
      if (!gh) return;
      var svg = gh.closest('.lab-step').querySelector('svg');
      var valEl = document.getElementById('hold-val');
      var fillEl = document.getElementById('hold-fill');
      var touched = false;
      var fmt = function (v) {
        if (step.variant === 'count' || step.variant === 'suction') return Math.round(v) + '초';
        if (step.variant === 'o2') return v.toFixed(1) + ' L/min';
        if (step.variant === 'cpr') return Math.round(v) + '회/분';
        return Math.round(v) + '%';
      };
      var paint = function () {
        var v = lab.gfx.val;
        var p = Math.max(0, Math.min(100, v / step.scaleMax * 100));
        if (valEl) valEl.textContent = fmt(v);
        if (fillEl) {
          if (step.variant === 'drip') { fillEl.setAttribute('height', (88 * p / 100).toFixed(1)); fillEl.setAttribute('y', (167 - 88 * p / 100).toFixed(1)); }
          else if (step.variant === 'o2') {
            fillEl.setAttribute('height', (84 * p / 100).toFixed(1)); fillEl.setAttribute('y', (109 - 84 * p / 100).toFixed(1));
            var hb = document.getElementById('hold-ball'); if (hb) hb.setAttribute('cy', (109 - 84 * p / 100).toFixed(1));
          }
          else if (step.variant === 'drain') { fillEl.setAttribute('height', (96 * p / 100).toFixed(1)); fillEl.setAttribute('y', (148 - 96 * p / 100).toFixed(1)); }
          else if (step.variant === 'balloon') {
            fillEl.setAttribute('width', (160 * p / 100).toFixed(1));
            var bl = document.getElementById('hold-balloon'); if (bl) bl.setAttribute('r', (10 + 24 * p / 100).toFixed(1));
          }
          else { var r0 = +fillEl.getAttribute('r') || 62; var c2 = 2 * Math.PI * r0; fillEl.setAttribute('stroke-dashoffset', (c2 * (1 - p / 100)).toFixed(1)); }
        }
      };
      bindHold(gh, function (dt) {
        if (!touched) { touched = true; labTouch('환자'); gh.classList.toggle('warn', !lab.hygiene); }
        lab.gfx.val = Math.min(step.scaleMax, lab.gfx.val + step.rate * dt / 1000);
        paint();
      }, function () {
        if (!touched) return;
        var v = lab.gfx.val;
        if (v >= step.target[0] && v <= step.target[1]) {
          completeGfx(true);
          rerender();
        } else if (v > step.target[1]) {
          lab.gfx.val = 0; lab.gfx.ok = false;
          labToast('너무 많이(길게) 진행했어요 — 다시 조절하세요.', 'warn');
          rerender();
        } else if (v > 0) {
          lab.gfx.ok = null;
          labToast('아직 목표보다 적어요 — 조금 더 누르고 있으세요.', 'info');
          paint();
        }
      });
      return;
    }
    if (step.type === 'gauge_bp' && lab.gfx.phase === 'measuring') {
      var needle = document.getElementById('bp-needle');
      var live = document.getElementById('bp-live');
      var t0 = performance.now(), dur = 2100, markedS = false, markedD = false;
      function frame(now) {
        if (!lab || lab.graded || lab.stepIdx !== lab._animStep || !needle || !document.body.contains(needle)) return;
        var k = Math.min(1, (now - t0) / dur);
        var p = 220 * (1 - k);
        needle.setAttribute('transform', 'rotate(' + (-135 + (p / 300) * 270).toFixed(1) + ' 130 104)');
        if (!markedS && p <= step.sys) { markedS = true; if (live) live.textContent = '🔊 첫 소리(수찰기) — 이 지점을 기억하세요!'; }
        if (!markedD && p <= step.dia) { markedD = true; if (live) live.textContent = '🔇 소리가 사라짐(이완기) — 이 지점을 기억하세요!'; }
        if (k < 1) requestAnimationFrame(frame);
        else { lab.gfx.phase = 'done'; rerender(); }
      }
      lab._animStep = lab.stepIdx;
      requestAnimationFrame(frame);
      return;
    }
    if (step.type === 'disinfect') {
      var sv = document.getElementById('gfx-disinfect');
      if (!sv) return;
      if (lab.gfx.phase === 'dry') {
        var endAt = lab.gfx.dryEnd;
        var tick = function () {
          var el = document.getElementById('dry-left');
          var left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
          if (el) el.textContent = left;
          if (!lab || lab.done || lab.stepIdx !== lab._dryStep || !document.getElementById('gfx-disinfect')) return;
          if (Date.now() >= endAt) { completeGfx(true); rerender(); }
          else lab._dryT = setTimeout(tick, 200);
        };
        lab._dryStep = lab.stepIdx;
        if (lab._dryT) clearTimeout(lab._dryT);
        lab._dryT = setTimeout(tick, 200);
        return;
      }
      if (lab.gfx.phase !== 'scrub') return;
      // 커버리지 격자 (반지름 72 안)
      var GR = 72, cell = 12, grid = [];
      for (var gx = -GR; gx <= GR; gx += cell) for (var gy = -GR; gy <= GR; gy += cell) if (gx * gx + gy * gy <= GR * GR) grid.push([gx, gy]);
      var trail = document.getElementById('disinfect-trail');
      var pctEl = document.getElementById('disinfect-pct');
      var dragging = false, touched = false;
      function toSvg(e) {
        var r = sv.getBoundingClientRect();
        return { x: (e.clientX - r.left) / r.width * 300, y: (e.clientY - r.top) / r.height * 300 };
      }
      function addPoint(pt) {
        var dx = pt.x - 150, dy = pt.y - 150;
        var rr = Math.hypot(dx, dy);
        if (rr > 84) return;
        var last = lab.gfx.points[lab.gfx.points.length - 1];
        if (last && Math.hypot(pt.x - last.x, pt.y - last.y) < 5) return;
        lab.gfx.points.push({ x: pt.x, y: pt.y });
        if (rr > lab.gfx.maxR) lab.gfx.maxR = rr;
        if (trail) { var c3 = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c3.setAttribute('cx', pt.x.toFixed(1)); c3.setAttribute('cy', pt.y.toFixed(1)); c3.setAttribute('r', '16'); c3.setAttribute('fill', 'rgba(56,189,248,.32)'); trail.appendChild(c3); }
        var vis = 0;
        for (var i = 0; i < grid.length; i++) {
          var px = grid[i][0], py = grid[i][1];
          for (var j = lab.gfx.points.length - 1; j >= 0 && j >= lab.gfx.points.length - 60; j--) {
            var q = lab.gfx.points[j];
            if (Math.hypot(q.x - 150 - px, q.y - 150 - py) <= 17) { vis++; break; }
          }
        }
        lab.gfx.cov = vis / grid.length;
        if (pctEl) pctEl.textContent = '덮은 면적 ' + Math.round(lab.gfx.cov * 100) + '% · 지름 ' + (lab.gfx.maxR * 2 / 18).toFixed(1) + 'cm';
        if (lab.gfx.cov >= 0.7 && lab.gfx.maxR >= 45) {
          if (step.dry === false) { completeGfx(true); rerender(); return; }
          lab.gfx.phase = 'dry'; lab.gfx.dryEnd = Date.now() + 3000;
          rerender();
        }
      }
      sv.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        if (!touched) { touched = true; labTouch('환자'); }
        dragging = true; try { sv.setPointerCapture(e.pointerId); } catch (er) {}
        addPoint(toSvg(e));
      });
      sv.addEventListener('pointermove', function (e) { if (!dragging) return; addPoint(toSvg(e)); });
      var up = function () { dragging = false; };
      sv.addEventListener('pointerup', up);
      sv.addEventListener('pointercancel', up);
      sv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      return;
    }
    if (step.type === 'angle') {
      var ar = document.getElementById('ang-range'), dr = document.getElementById('dep-range');
      if (!ar || !dr) return;
      var needleG = document.getElementById('angle-needle');
      var isCathA = !!(needleG && needleG.getAttribute('data-mode') === 'cath');
      var paintA = function () {
        var ang = +ar.value, dep = +dr.value;
        lab.gfx.angle = ang; lab.gfx.depth = dep;
        var out1 = document.getElementById('ang-out'), out2 = document.getElementById('dep-out');
        if (out1) out1.textContent = ang + '°'; if (out2) out2.textContent = dep + '%';
        var len = 26 + dep * 1.15;
        if (needleG) {
          var cx = +needleG.getAttribute('data-cx') || 236, cy = +needleG.getAttribute('data-cy') || 66;
          needleG.setAttribute('transform', 'translate(' + cx + ',' + cy + ') rotate(' + (isCathA ? (90 - ang) : -ang) + ')');
        }
        var ln = document.getElementById('angle-shaft');
        if (ln) ln.setAttribute('x2', (-len).toFixed(1));
        var tipG = document.getElementById('angle-tip');
        if (tipG) tipG.setAttribute('transform', 'translate(' + (-len).toFixed(1) + ',0)');
        var readA = document.getElementById('angle-readout');
        if (readA) readA.textContent = ang + '° · 깊이 ' + dep + '%';
      };
      ar.addEventListener('input', paintA);
      dr.addEventListener('input', paintA);
      paintA();
      return;
    }
    if (step.type === 'slider') {
      var slr = document.getElementById('gfx-slider');
      if (!slr) return;
      var slHost = document.getElementById('gfx-slider-svg');
      slr.addEventListener('input', function () {
        var v = +slr.value;
        lab.gfx.sliderVal = v;
        slr.setAttribute('aria-valuetext', gfxSliderValText(step, v));
        if (step.variant === 'bed') {
          var fowlerL = document.getElementById('bed-fowler-layer');
          if (fowlerL) fowlerL.setAttribute('opacity', Math.max(0, Math.min(1, (v - 15) / 45)).toFixed(2));
          var bedArm = document.getElementById('bed-arm');
          if (bedArm) bedArm.setAttribute('transform', 'rotate(' + (-v) + ' ' + GFX_BED_HX + ' ' + GFX_BED_HY + ')');
          var bedRead = document.getElementById('slider-val');
          if (bedRead) bedRead.textContent = gfxSliderValText(step, v);
          var bedArc = document.getElementById('bed-arc');
          if (bedArc) bedArc.setAttribute('d', v < 0.5 ? '' : gfxBedArcPath(v));
          var bedSvg = document.getElementById('gfx-bed-angle');
          if (bedSvg) bedSvg.setAttribute('aria-label', (step.tag || '침상 각도') + ' · 침상 각도 ' + Math.round(v) + '도');
          return;
        }
        if (slHost) slHost.innerHTML = gfxSliderSVG(step, v);
      });
      return;
    }
    if (step.type === 'waste') {
      var els = document.querySelectorAll('.waste-item');
      els.forEach(function (el) {
        var start = null, ghost = null, moved = false;
        el.addEventListener('pointerdown', function (e) {
          start = { x: e.clientX, y: e.clientY }; moved = false;
          try { el.setPointerCapture(e.pointerId); } catch (er) {}
          ghost = el.cloneNode(true); ghost.className = 'waste-item ghost'; ghost.style.cssText = 'position:fixed;left:' + (e.clientX - 30) + 'px;top:' + (e.clientY - 16) + 'px;pointer-events:none;z-index:99;opacity:.85;';
          document.body.appendChild(ghost);
        });
        el.addEventListener('pointermove', function (e) {
          if (!start || !ghost) return;
          if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) moved = true;
          ghost.style.left = (e.clientX - 30) + 'px'; ghost.style.top = (e.clientY - 16) + 'px';
        });
        var endDrag = function (e) {
          if (!start) return;
          if (ghost) { ghost.remove(); ghost = null; }
          start = null;
          if (!moved) return;
          var t = document.elementFromPoint(e.clientX, e.clientY);
          var bin = t && t.closest ? t.closest('[data-bin]') : null;
          if (bin) { lab._dragEndAt = Date.now(); labGfxWasteSort(el.getAttribute('data-id'), bin.getAttribute('data-bin')); }
        };
        el.addEventListener('pointerup', endDrag);
        el.addEventListener('pointercancel', function () { if (ghost) { ghost.remove(); ghost = null; } start = null; });
      });
      return;
    }
  }

  function labGfxWasteSort(id, bin) {
    var step = curStep();
    if (!step || step.type !== 'waste' || lab.graded) return;
    var it = (step.items || []).filter(function (x) { return x.id === id; })[0];
    if (!it) return;
    labTouch('물품');
    lab.gfx.sel = null;
    if (it.kind === bin) {
      lab.gfx.sorted[id] = bin; lab.gfx.note = it.label + ' → ' + (bin === 'sharp' ? '손상성 폐기물' : '일반 의료폐기물') + ' ✓';
      lab.gfx.ok = true;
      var left = (step.items || []).filter(function (x) { return !lab.gfx.sorted[x.id]; });
      if (!left.length) {
        completeGfx(true);
        lab.hygiene = false; lab.hygAfter = true; // 폐기물 처리 후 손위생 필요
      }
      rerender();
    } else {
      labAddError('gfx', '폐기물 분류 오류: ' + it.label + ' → ' + (bin === 'sharp' ? '손상성' : '일반'), 2, { item: '폐기물 분류 오류' });
      lab.gfx.note = osceQuietMode() ? '' : (it.label + '은(는) ' + (it.kind === 'sharp' ? '손상성' : '일반 의료') + ' 폐기물이에요 (−2점)');
      lab.gfx.ok = false;
      if (!osceQuietMode()) labToast(lab.gfx.note, 'warn');
      rerender();
    }
  }

  /* ───────── 이벤트 ───────── */
  /* v1.2.2 — 비로그인 둘러보기에서 잠긴 입력칸(단어장 검색·내 카드·댓글 등)을 누르면 로그인 안내 (캡처 단계) */
  function onGuestLockedControl(e) {
    if (!isGuest()) return;
    var el = e.target && e.target.closest ? e.target.closest('[data-guest-lock]') : null;
    if (!el) return;
    e.preventDefault();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation(); else e.stopPropagation();
    if (AUTH && AUTH.ui && AUTH.ui.guestLock) return;
    guestLock(el.getAttribute('data-guest-lock') || '');
  }
  document.addEventListener('click', onGuestLockedControl, true);
  document.addEventListener('focusin', function (e) {
    if (!isGuest()) return;
    var el = e.target && e.target.closest ? e.target.closest('[data-guest-lock]') : null;
    if (!el) return;
    try { if (e.target.blur) e.target.blur(); } catch (err) {}
    if (AUTH && AUTH.ui && AUTH.ui.guestLock) return;
    guestLock(el.getAttribute('data-guest-lock') || '');
  }, true);
  /* 설정 팝오버 바깥 영역 클릭 시 닫기 (캡처 단계에서 먼저 판단) */
  document.addEventListener('click', function (e) {
    if (!ui.settingsOpen) return;
    var st = e.target;
    if (st && st.closest && (st.closest('#settings-pop') || st.closest('[data-act="settings-open"]') || st.closest('#jobs-modal-root'))) return;
    ui.settingsOpen = false; ui.settingsAnchor = null;
    rerender();
  }, true);

  document.addEventListener('click', function (e) {
    var spick = e.target.closest ? e.target.closest('[data-school-pick]') : null;
    if (spick && AUTH) {
      var sroot = spick.closest('[data-school-root]');
      if (sroot) {
        var sprefix = sroot.getAttribute('data-school-root');
        AUTH.setSchoolSelection(sprefix, spick.getAttribute('data-school-pick') || '', spick.getAttribute('data-school-name') || '');
        if (sprefix === 'gate' && AUTH.ui.draft) {
          AUTH.ui.draft.schoolId = spick.getAttribute('data-school-pick') || '';
          AUTH.ui.draft.schoolName = spick.getAttribute('data-school-pick') === 'other' ? '' : (spick.getAttribute('data-school-name') || '');
        }
      }
      return;
    }
    var sclear = e.target.closest ? e.target.closest('[data-school-clear]') : null;
    if (sclear && AUTH) {
      var sroot2 = sclear.closest('[data-school-root]');
      if (sroot2) AUTH.setSchoolSelection(sroot2.getAttribute('data-school-root'), '', '');
      return;
    }
    var t = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t) {
      if (!(e.target.closest && e.target.closest('[data-school-root]'))) {
        var openRes = document.querySelectorAll('[data-school-results]');
        for (var ori = 0; ori < openRes.length; ori++) openRes[ori].hidden = true;
      }
      return;
    }
    var act = t.getAttribute('data-act');
    var r = route();

    /* v2.6.2 — 술기 시뮬레이터 패치 중 안내 모달: 확인 버튼으로 닫기 · OSCE/시뮬 진입 액션은 게스트 로그인 안내보다 먼저 패치 안내 */
    if (act === 'sim-maint-ok') { ui.simMaint = false; rerender(); return; }
    if (simMaintBlocked() && (act === 'open-osce' || act.indexOf('osce-') === 0)) { ui.simMaint = true; rerender(); return; }

    /* v1.2.2 — 비로그인 둘러보기: 탐색(허용 목록) 외의 실제 기능은 ‘로그인 후 이용할 수 있는 기능이에요’ 안내 후 중단
       v2.61.0 — OSCE·시뮬레이터는 비로그인 진입 자체가 잠금(라우트 게이트·마운트 가드)이므로 내부 조작 예외를 두지 않는다 */
    if (isGuest() && !guestActionAllowed(act, t)) { guestLock(guestFeatureLabel(act, t)); return; }
    /* v1.2.2 — 게스트 잠금 안내 모달 */
    if (act === 'guest-lock-close') { if (AUTH && AUTH.closeGuestLock) AUTH.closeGuestLock(); return; }
    if (act === 'guest-lock-backdrop') {
      var glkNow = AUTH && AUTH.ui && AUTH.ui.guestLock;
      if (e.target === t && glkNow && Date.now() - (glkNow.at || 0) > 250 && AUTH.closeGuestLock) AUTH.closeGuestLock();
      return;
    }
    if (act === 'guest-lock-login') {
      if (AUTH) { if (AUTH.ui) AUTH.ui.guestLock = null; AUTH.ui.mode = 'login'; AUTH.ui.error = ''; AUTH.ui.notice = ''; }
      ui.settingsOpen = false; ui.settingsAnchor = null;
      if (location.hash === '#/login') render(); else location.hash = '#/login';
      return;
    }
    /* v2.61.0 — 술기 진단 퀴즈(준비물 다중선택 · 핵심 수치 · 절차/유의사항): 유형 탭 · 시작 · 선택 · 제출 · 다음 · 오답 복습 */
    if (act.indexOf('sq-') === 0 && window.NS_SKQUIZ && window.NS_SKQUIZ.handleAction) {
      if (window.NS_SKQUIZ.handleAction(act, t, e, { rerender: rerender })) return;
    }
    /* v2.61.0 — 임상 현장 팁(이론 vs 실제): 도움돼요 토글 · 오류·수정 제보 안내 · 성적표에서 바로보기 */
    if (act.indexOf('ct-') === 0 && window.NS_CLINICAL_TIPS && window.NS_CLINICAL_TIPS.handleAction) {
      if (window.NS_CLINICAL_TIPS.handleAction(act, t, e, { rerender: rerender })) return;
    }
    /* v2.0.1 — 술기 2분 영상 재생 팝업: 열기 · 닫기(✕·배경 클릭) */
    if (act === 'video-open') { var vinfo = videoInfoFromBtn(t); if (vinfo) openVideoModal(vinfo); return; }
    if (act === 'video-close') { closeVideoModal(); return; }
    if (act === 'video-backdrop') { if (e.target === t) closeVideoModal(); return; }
    /* v2.61.0 — 영상 팝업 배속(5단계) · 10초 이동 */
    if (act === 'video-speed') {
      var vrate = parseFloat(t.getAttribute('data-rate'));
      if (isFinite(vrate) && videoModal) { applyVideoSpeed(vrate); store.set('video.speed', vrate); }
      return;
    }
    if (act === 'video-skip') { if (videoModal) videoSkipBy(parseFloat(t.getAttribute('data-sec')) || 0); return; }

    /* ── v1.0.0 ⚙ 설정 팝오버(드롭다운) ── */
    if (act === 'settings-open') {
      if (ui.settingsOpen) { ui.settingsOpen = false; ui.settingsAnchor = null; rerender(); return; }
      ui.settingsAnchor = settingsAnchorOf(t);
      ui.settingsOpen = true;
      ui.exitConfirm = null;
      rerender();
      return;
    }
    if (act === 'settings-close') {
      if (ui.settingsOpen) { ui.settingsOpen = false; ui.settingsAnchor = null; rerender(); }
      return;
    }

    /* ── v1.0.0 공통 푸터 SNS · 학생/간호사 모드 전환 · 간호사 실무 도구 ── */
    if (act === 'sns-soon') { if (window.NS_FOOTER) NS_FOOTER.showToast('공식 채널 오픈 준비 중이에요'); return; }
    if (act === 'mode-to-nurse') { saveMode('nurse'); return; }
    if (act === 'mode-to-student') { saveMode('student'); return; }
    if (act === 'mode-toggle') {
      var curMode = effectiveMode();
      var nextMode = curMode === 'nurse' ? 'student' : 'nurse';
      saveMode(nextMode);
      var nextHash = nextMode === 'nurse' ? '#/nurse' : '#/';
      if (location.hash === nextHash || (nextMode === 'student' && location.hash === '')) { lastKey = ''; render(); window.scrollTo(0, 0); }
      else location.hash = nextHash;
      return;
    }
    /* ── v2.0.0 홈 인라인 퀵 도구: 탭 전환(화면 이동 없이 위젯만 교체, 스크롤 위치 유지) ── */
    if (act === 'v2-tool-tab') {
      var v2t = t.getAttribute('data-t') || 'rate';
      var v2sy = window.scrollY || window.pageYOffset || 0;
      v2Tool.tab = v2t;
      render();
      window.scrollTo(0, v2sy);
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(function () { var r2 = route(); if (r2.view === 'home' || r2.view === 'nurse') window.scrollTo(0, v2sy); });
      }
      return;
    }
    if (window.NS_NURSE && NS_NURSE.onClick && NS_NURSE.onClick(act, t)) return;
    if (window.NS_NANDA && NS_NANDA.onClick && NS_NANDA.onClick(act, t)) return;
    if (window.NS_CHARTING && NS_CHARTING.onClick && NS_CHARTING.onClick(act, t)) return;

    /* ── v1.0.0 모의고사 이탈 확인 모달 ── */
    if (act === 'contact-send') { contactSend(); return; }
    if (act === 'install-tab') { ui.installTab = t.getAttribute('data-t') === 'ios' ? 'ios' : 'galaxy'; ui.installMsg = ''; rerender(); return; }
    if (act === 'install-now') {
      var PWA = window.NS_PWA;
      if (PWA && PWA.promptInstall) {
        Promise.resolve(PWA.promptInstall()).then(function (c) {
          if (c && c.outcome === 'accepted') ui.installMsg = '홈 화면에 추가를 시작했어요. 홈 화면의 Rnloom 아이콘을 눌러 열어 보세요.';
          else if (c && c.outcome === 'dismissed') ui.installMsg = '설치를 취소했어요. 아래 순서대로 직접 추가할 수도 있어요.';
          else ui.installMsg = '';
          if (route().view === 'install') rerender();
        });
      }
      return;
    }
    if (act === 'theme-set') {
      var tpv = t.getAttribute('data-theme');
      if (window.NS_THEME) window.NS_THEME.set(tpv);
      return;
    }
    if (act === 'exit-confirm') { confirmExitAction(); return; }
    if (act === 'exit-cancel') { ui.exitConfirm = null; rerender(); return; }
    if (act === 'exit-backdrop') { if (e.target === t) { ui.exitConfirm = null; rerender(); } return; }
    if (act === 'badge-view') { ui.badgeView = t.getAttribute('data-v') === 'all' ? 'all' : 'done'; rerender(); return; }
    if (act === 'tut-grade') { ui.tutGrade = t.getAttribute('data-g') || ''; rerender(); return; }
    if (act === 'open-scripts') {
      var scId = +t.getAttribute('data-id') || (route().id || 0);
      ui.taskTab = 'scripts'; try { sessionStorage.setItem('ns.taskTab', 'scripts'); } catch (err) {}
      var targetHash = '#/s/' + scId + '/tasks';
      if (location.hash === targetHash) { lastKey = ''; render(); window.scrollTo(0, 0); } else location.hash = targetHash;
      return;
    }

    /* ── v1.0.0 비밀번호 눈 모양 토글 · 튜토리얼 · 학년별 진도 ── */
    if (act === 'pw-toggle') {
      var pwi = t.parentNode ? t.parentNode.querySelector('input') : null;
      if (pwi) {
        var showPw = pwi.type === 'password';
        pwi.type = showPw ? 'text' : 'password';
        t.classList.toggle('on', showPw);
        t.setAttribute('aria-pressed', showPw ? 'true' : 'false');
        var pwLbl = showPw ? '비밀번호 숨기기' : '비밀번호 보기';
        t.setAttribute('aria-label', pwLbl); t.setAttribute('title', pwLbl);
      }
      return;
    }
    if (act === 'grade-filter') { ui.grade = t.getAttribute('data-g') || 'all'; render(); window.scrollTo(0, 0); return; }
    if (act === 'grade-tab') { ui.gradeTab = t.getAttribute('data-g') || '1'; rerender(); return; }
    if (act === 'grade-toggle') {
      var gg = t.getAttribute('data-g') || ui.gradeTab; var gid = +t.getAttribute('data-id');
      var gr = readGrades(); var arr = gr[gg] || []; var gix = arr.indexOf(gid);
      if (gix === -1) arr.push(gid); else arr.splice(gix, 1);
      gr[gg] = arr; saveGrades(gr); rerender(); return;
    }
    if (act === 'open-grades') { if (ui.grade && ui.grade !== 'all') ui.gradeTab = ui.grade; if (route().view === 'grades' || route().view === 'tutorial') rerender(); else location.hash = '#/grades'; return; }
    if (act === 'open-tutorial') { if (route().view === 'tutorial') { ui.tutStep = 0; rerender(); } else location.hash = '#/tutorial'; return; }
    if (act === 'tut-next') { ui.tutStep = Math.min(TUT_SLIDES.length, (ui.tutStep || 0) + 1); rerender(); window.scrollTo(0, 0); return; }
    if (act === 'tut-prev') { ui.tutStep = Math.max(0, (ui.tutStep || 0) - 1); rerender(); window.scrollTo(0, 0); return; }
    if (act === 'tut-skip') { setTutorialDone(true); ui.tutStep = 0; if (location.hash && location.hash !== '#/') location.hash = '#/'; else { lastKey = ''; render(); } window.scrollTo(0, 0); return; }
    if (act === 'tut-finish') {
      var tg = normMyGrade(ui.tutGrade || readMyGrade());
      saveGrades(readGrades());
      if (tg) setMyGrade(tg);
      ui.tutGrade = '';
      setTutorialDone(true); ui.tutStep = 0;
      if (location.hash && location.hash !== '#/') location.hash = '#/'; else { lastKey = ''; render(); }
      window.scrollTo(0, 0); return;
    }
    if (act === 'grades-save') { saveGrades(readGrades()); if (location.hash && location.hash !== '#/') location.hash = '#/'; else { lastKey = ''; render(); } window.scrollTo(0, 0); return; }

    /* ── v1.0.0 회원가입 게이트 · 계정 · 간호조무사 준비 ── */
    if (act === 'auth-mode' && AUTH) { AUTH.setMode(t.getAttribute('data-mode')); return; }
    if (act === 'auth-privacy-open' && AUTH) { AUTH.openPrivacy(); return; }
    if (act === 'auth-privacy-close' && AUTH) { AUTH.closePrivacy(); return; }
    if (act === 'auth-privacy-backdrop' && AUTH) { if (e.target === t) AUTH.closePrivacy(); return; }
    if (act === 'auth-recover' && AUTH) {
      var rcEl = document.getElementById('gate-email');
      AUTH.recover(rcEl ? rcEl.value.trim() : (AUTH.ui.lastEmail || '')); return;
    }
    if (act === 'auth-resend' && AUTH) {
      var emEl = document.getElementById('gate-email');
      var em = t.getAttribute('data-email') || (emEl ? emEl.value.trim() : '') || AUTH.ui.verifyEmail || AUTH.ui.lastEmail || '';
      if (em) AUTH.ui.lastEmail = em;
      AUTH.resend(em); return;
    }
    if (act === 'auth-logout' && AUTH) { ui.settingsOpen = false; ui.settingsAnchor = null; AUTH.logout(); return; }
    if (act === 'avatar-delete' && AUTH) { AUTH.deleteAvatar().then(function () { rerender(); }); return; }
    if (act === 'account-edit' && AUTH) { ui.accountModal = 'edit'; if (AUTH.ui) { AUTH.ui.accountErr = ''; AUTH.ui.accountMsg = ''; AUTH.ui.accountBusy = false; } render(); return; }
    if (act === 'account-delete' && AUTH) { ui.accountModal = 'delete'; render(); return; }
    if (act === 'account-modal-close') { ui.accountModal = null; if (AUTH && AUTH.ui) { AUTH.ui.accountErr = ''; AUTH.ui.accountBusy = false; } rerender(); return; }
    if (act === 'account-modal-backdrop') { if (e.target === t) { ui.accountModal = null; if (AUTH && AUTH.ui) { AUTH.ui.accountErr = ''; AUTH.ui.accountBusy = false; } rerender(); } return; }
    if (act === 'account-delete-confirm' && AUTH) {
      AUTH.deleteAccount().then(function () { ui.accountModal = null; lastKey = ''; render(); });
      return;
    }
    if (act === 'account-edit-save' && AUTH) {
      /* v10.6 — 내 정보 수정 저장: 검증 오류는 모달 안에 바로 표시하고 입력값을 보존하며,
         성공하면 모달을 닫고 계정 카드에 저장 완료 안내를 띄웁니다. 실패하면 모달을 열어 둔 채 사유를 보여줍니다. */
      if (AUTH.ui && AUTH.ui.accountBusy) return;
      var gv = function (id) { var el = document.getElementById(id); return el ? el.value : ''; };
      var saveBtn = document.getElementById('account-edit-save');
      var showAccErr = function (msg) {
        if (AUTH.ui) AUTH.ui.accountErr = msg;
        var em = document.getElementById('acc-edit-msg');
        if (em) { em.textContent = msg; em.hidden = false; }
        if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = '저장'; }
      };
      var nm = gv('acc-edit-name').trim(), ag = gv('acc-edit-age').trim(), gd = gv('acc-edit-gender'), af = gv('acc-edit-aff'), grd = gv('acc-edit-grade');
      var sp = AUTH.readSchoolPicker('acc');
      if (nm.length > 30) { showAccErr('이름 또는 닉네임은 30자 이하로 입력해 주세요.'); return; }
      var pcName = profCheck(nm); if (!pcName.ok) { showAccErr('이름 또는 닉네임: ' + pcName.message); return; }
      if (sp.school_id === 'other') {
        if (!sp.school_name) { showAccErr('기타 (직접 입력)을 선택한 경우 학교·병원(소속)명을 입력해 주세요.'); return; }
        var pcSch = profCheck(sp.school_name); if (!pcSch.ok) { showAccErr('학교·병원(소속)명: ' + pcSch.message); return; }
      }
      var ageN = null;
      if (ag) { ageN = parseInt(ag, 10); if (!Number.isFinite(ageN) || ageN < 1 || ageN > 120) { showAccErr('나이를 1~120 사이 숫자로 입력해 주세요.'); return; } }
      if (AUTH.ui) { AUTH.ui.accountErr = ''; AUTH.ui.accountMsg = ''; AUTH.ui.accountBusy = true; }
      if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = '저장 중…'; }
      var curP = currentProfile();
      var consent = !!(curP.survey_consent || nm || ag || gd || grd);
      if (grd) { store.set('nursing.myGrade', grd); if (/^[1-4]$/.test(grd)) ui.grade = grd; else if (grd === 'other') ui.grade = 'all'; }
      AUTH.updateSurvey({ display_name: nm || null, age: ageN, gender: gd || null, affiliation_type: af || null, grade: grd || null, school_id: sp.school_id || null, school_name: sp.school_name || null, organization_name: sp.school_name || null, survey_consent: consent }).then(function (res) {
        if (AUTH.ui) AUTH.ui.accountBusy = false;
        if (res && res.ok) {
          if (AUTH.ui) { AUTH.ui.accountErr = ''; AUTH.ui.accountMsg = '내 정보를 저장했어요.'; }
          ui.accountModal = null; syncNursingTargets(); rerender();
        } else {
          showAccErr((res && res.error) || '저장하지 못했어요. 잠시 후 다시 시도해 주세요.');
        }
      });
      return;
    }
    /* ── v1.0.0 간호학과 이수시간 · 기준 (#/hours) ── */
    if (act === 'hours-school-save' && AUTH) {
      var hsp = AUTH.readSchoolPicker('hours');
      ui.hoursMsg = '';
      if (!hsp.school_id) { ui.hoursErr = '학교를 검색해 목록에서 선택하거나 기타(직접 입력)을 눌러 적어 주세요.'; rerender(); window.scrollTo(0, 0); return; }
      if (hsp.school_id === 'other' && !hsp.school_name) { ui.hoursErr = '기타 학교 이름을 직접 입력해 주세요.'; rerender(); window.scrollTo(0, 0); return; }
      ui.hoursErr = ''; ui.hoursMsg = '';
      if (hsp.school_id !== 'other') store.del('nursing.criteria');
      AUTH.updateSurvey({ school_id: hsp.school_id, school_name: hsp.school_name || null, organization_name: hsp.school_name || null, survey_consent: true }).then(function () { syncNursingTargets(); ui.hoursMsg = '학교 기준을 저장했어요.'; rerender(); });
      return;
    }
    if (act === 'hours-criteria-save') {
      var c2 = parseFloat((document.getElementById('crit-volunteer') || {}).value);
      var c3 = parseInt((document.getElementById('crit-core') || {}).value, 10);
      ui.hoursMsg = '';
      if (!(c2 > 0) || !(c3 > 0 && c3 <= 100)) { ui.hoursErr = '목표는 1 이상 숫자로 입력해 주세요. (핵심술기 기준은 1~100점)'; rerender(); window.scrollTo(0, 0); return; }
      ui.hoursErr = '';
      store.set('nursing.criteria', { volunteerTarget: Math.round(c2 * 10) / 10, coreSkillPass: c3, updatedAt: Date.now() });
      syncNursingTargets(); if (AUTH) AUTH.scheduleSync(); ui.hoursMsg = '내 목표 기준을 저장했어요. (임상실습 목표는 1,080시간 고정)'; rerender(); window.scrollTo(0, 0); return;
    }
    if (act === 'hours-criteria-reset') {
      store.set('nursing.criteria', { cleared: true, updatedAt: Date.now() }); syncNursingTargets(); if (AUTH) AUTH.scheduleSync();
      ui.hoursErr = ''; ui.hoursMsg = '학교 · 공통 기준으로 되돌렸어요.'; rerender(); return;
    }
    if (act === 'hours-pace-mode') {
      var pmode = t.getAttribute('data-mode') === 'manual' ? 'manual' : 'auto';
      var curPace = store.get('nursing.pace', null);
      var nextPace = (curPace && typeof curPace === 'object' && !Array.isArray(curPace) && !curPace.cleared) ? Object.assign({}, curPace) : {};
      nextPace.mode = pmode; nextPace.updatedAt = Date.now();
      store.set('nursing.pace', nextPace);
      if (pmode === 'manual') ui.hoursFoldOpen = true;
      ui.hoursErr = ''; ui.hoursMsg = pmode === 'manual' ? '수동 기록 모드로 바꿨어요.' : '실시간 자동 모드로 바꿨어요.';
      rerender(); window.scrollTo(0, 0); return;
    }
    if (act === 'hours-pace-save') {
      var ppRaw = ((document.getElementById('pace-prior') || {}).value || '').trim();
      var pp = ppRaw === '' ? 0 : parseFloat(ppRaw);
      var pinc = !!(document.getElementById('pace-entries') || {}).checked;
      ui.hoursMsg = ''; ui.hoursErr = '';
      var curP = readPace();
      if (!curP || !curP.configured) { ui.hoursErr = '입학년월과 졸업년월을 먼저 선택해 주세요.'; rerender(); window.scrollTo(0, 0); return; }
      if (!isFinite(pp) || pp < 0 || pp > NURSING_CLINICAL_HOURS) { ui.hoursErr = '기이수 시간은 0~1,080시간 사이로 입력해 주세요.'; rerender(); window.scrollTo(0, 0); return; }
      store.set('nursing.pace', { enroll: curP.enroll, grad: curP.grad, start: curP.start, end: curP.end, prior: Math.round(pp * 100) / 100, includeEntries: pinc, mode: curP.mode, updatedAt: Date.now() });
      if (AUTH) AUTH.scheduleSync();
      ui.hoursMsg = '세부 설정을 저장했어요. 기이수 시간까지 반영해 실시간으로 올라가요.';
      rerender(); return;
    }
    if (act === 'hours-pace-reset') {
      var rp = store.get('nursing.pace', null);
      var rmode = (rp && rp.mode === 'manual') ? 'manual' : 'auto';
      if (rmode === 'manual') store.set('nursing.pace', { mode: 'manual', updatedAt: Date.now() }); else store.set('nursing.pace', { cleared: true, mode: 'auto', updatedAt: Date.now() });
      _paceInputSig = ''; ui.paceSetOpen = false;
      if (AUTH) AUTH.scheduleSync();
      ui.hoursErr = ''; ui.hoursMsg = '실시간 카운터 설정을 지웠어요.'; rerender(); window.scrollTo(0, 0); return;
    }
    if (act === 'hours-add-clinical') {
      var cd = ((document.getElementById('clinical-date') || {}).value || '').trim();
      var ca = ((document.getElementById('clinical-area') || {}).value || '기본');
      var co = ((document.getElementById('clinical-org') || {}).value || '').trim();
      var ch = parseFloat((document.getElementById('clinical-hours') || {}).value);
      var cm = ((document.getElementById('clinical-memo') || {}).value || '').trim();
      ui.hoursMsg = '';
      if (!/^\d{4}-\d{2}-\d{2}$/.test(cd)) { ui.hoursErr = '임상실습 날짜를 선택해 주세요.'; rerender(); return; }
      if (!(ch >= 0.5) || ch > 24) { ui.hoursErr = '임상실습 시간은 0.5~24시간 사이로 입력해 주세요.'; rerender(); return; }
      if (hasEntryOnDate('nursing.clinical', cd)) { ui.hoursErr = cd + '에 이미 임상실습 기록이 있어요. 같은 날짜 기록은 기존 기록을 수정하거나 삭제한 뒤 다시 등록해 주세요.'; rerender(); return; }
      var pcM = profCheck(cm); if (!pcM.ok) { ui.hoursErr = pcM.message; rerender(); return; }
      var pcO = profCheck(co); if (!pcO.ok) { ui.hoursErr = pcO.message; rerender(); return; }
      ui.hoursErr = '';
      addEntry('nursing.clinical', { date: cd, area: ca, org: co, hours: Math.round(ch * 10) / 10, memo: cm });
      ui.hoursMsg = '임상실습 기록을 추가했어요.'; markActivity(); rerender(); return;
    }
    if (act === 'hours-del-clinical') { var hdcId = t.getAttribute('data-id'); if (ui.hoursEdit && ui.hoursEdit.id === hdcId) ui.hoursEdit = null; deleteEntry('nursing.clinical', hdcId); ui.hoursErr = ''; ui.hoursMsg = '임상실습 기록을 삭제했어요.'; rerender(); return; }
    if (act === 'hours-add-volunteer') {
      var vd = ((document.getElementById('volunteer-date') || {}).value || '').trim();
      var vo = ((document.getElementById('volunteer-org') || {}).value || '').trim();
      var vh = parseFloat((document.getElementById('volunteer-hours') || {}).value);
      var vm = ((document.getElementById('volunteer-memo') || {}).value || '').trim();
      ui.hoursMsg = '';
      if (!/^\d{4}-\d{2}-\d{2}$/.test(vd)) { ui.hoursErr = '봉사 날짜를 선택해 주세요.'; rerender(); return; }
      if (!(vh >= 0.5) || vh > 24) { ui.hoursErr = '봉사시간은 0.5~24시간 사이로 입력해 주세요.'; rerender(); return; }
      if (hasEntryOnDate('nursing.volunteer', vd)) { ui.hoursErr = vd + '에 이미 봉사시간 기록이 있어요. 같은 날짜 기록은 기존 기록을 수정하거나 삭제한 뒤 다시 등록해 주세요.'; rerender(); return; }
      var pcV1 = profCheck(vo); if (!pcV1.ok) { ui.hoursErr = pcV1.message; rerender(); return; }
      var pcV2 = profCheck(vm); if (!pcV2.ok) { ui.hoursErr = pcV2.message; rerender(); return; }
      ui.hoursErr = '';
      addEntry('nursing.volunteer', { date: vd, org: vo, hours: Math.round(vh * 10) / 10, memo: vm });
      ui.hoursMsg = '봉사시간 기록을 추가했어요.'; markActivity(); rerender(); return;
    }
    if (act === 'hours-del-volunteer') { var hdvId = t.getAttribute('data-id'); if (ui.hoursEdit && ui.hoursEdit.id === hdvId) ui.hoursEdit = null; deleteEntry('nursing.volunteer', hdvId); ui.hoursErr = ''; ui.hoursMsg = '봉사시간 기록을 삭제했어요.'; rerender(); return; }
    /* v2.61.0 — 임상실습·봉사 기록: 하루/주 단위 등록 모드 · 주 단위 일괄 생성 · 등록 후 수정 */
    if (act === 'hours-mode') {
      var hmKind = t.getAttribute('data-kind') === 'volunteer' ? 'volunteer' : 'clinical';
      var hmMode = t.getAttribute('data-mode') === 'week' ? 'week' : 'day';
      if (!ui.hoursMode) ui.hoursMode = { clinical: 'day', volunteer: 'day' };
      ui.hoursMode[hmKind] = hmMode;
      ui.hoursErr = ''; ui.hoursMsg = '';
      rerender(); return;
    }
    if (act === 'hours-add-clinical-week' || act === 'hours-add-volunteer-week') {
      var wkKind = act === 'hours-add-volunteer-week' ? 'volunteer' : 'clinical';
      var wkKey = hoursKeyOf(wkKind);
      var wkSt = hoursWeekState(wkKey);
      ['start', 'end', 'org', 'hours', 'memo', 'area'].forEach(function (fk) {
        var fel = document.getElementById(wkKind + '-week-' + fk);
        if (fel) wkSt[fk] = fel.value;
      });
      ui.hoursMsg = ''; ui.hoursErr = '';
      if (!ymdValid(wkSt.start) || !ymdValid(wkSt.end)) { ui.hoursErr = '시작일과 종료일을 모두 선택해 주세요.'; rerender(); return; }
      var wkSpan = ymdDiffDays(wkSt.start, wkSt.end);
      if (wkSpan < 0) { ui.hoursErr = '종료일은 시작일과 같거나 이후여야 해요.'; rerender(); return; }
      if (wkSpan > 366) { ui.hoursErr = '기간은 1년(366일) 이내로 선택해 주세요.'; rerender(); return; }
      if (!(wkSt.days && wkSt.days.length)) { ui.hoursErr = '반복할 요일을 하나 이상 선택해 주세요.'; rerender(); return; }
      var wkH = parseFloat(wkSt.hours);
      if (!(wkH >= 0.5) || wkH > 24) { ui.hoursErr = (wkKind === 'clinical' ? '임상실습' : '봉사') + ' 시간은 0.5~24시간 사이로 입력해 주세요.'; rerender(); return; }
      var wkPcO = profCheck(wkSt.org); if (!wkPcO.ok) { ui.hoursErr = wkPcO.message; rerender(); return; }
      var wkPcM = profCheck(wkSt.memo); if (!wkPcM.ok) { ui.hoursErr = wkPcM.message; rerender(); return; }
      var wkPlan = hoursWeekDates(wkKey);
      if (!wkPlan.dates.length) {
        ui.hoursErr = wkPlan.dup.length ? ('선택한 기간의 ' + wkPlan.dup.length + '일은 이미 기록이 있어 새로 추가할 날짜가 없어요.') : '선택한 기간에 해당하는 요일이 없어요. 기간과 요일을 다시 확인해 주세요.';
        rerender(); return;
      }
      var wkHr = Math.round(wkH * 10) / 10;
      wkPlan.dates.forEach(function (d) {
        if (wkKind === 'clinical') addEntry(wkKey, { date: d, area: wkSt.area || CLINICAL_AREAS[0], org: wkSt.org || '', hours: wkHr, memo: wkSt.memo || '' });
        else addEntry(wkKey, { date: d, org: wkSt.org || '', hours: wkHr, memo: wkSt.memo || '' });
      });
      ui.hoursMsg = (wkKind === 'clinical' ? '임상실습' : '봉사시간') + ' 기록 ' + wkPlan.dates.length + '건 (' + fmtHours(wkPlan.dates.length * wkHr) + ')을 주 단위로 추가했어요.' + (wkPlan.dup.length ? ' 이미 기록이 있는 ' + wkPlan.dup.length + '일은 건너뛰었어요.' : '');
      markActivity(); rerender(); return;
    }
    if (act === 'hours-edit-clinical' || act === 'hours-edit-volunteer') {
      var ekKind = act === 'hours-edit-volunteer' ? 'volunteer' : 'clinical';
      ui.hoursEdit = { key: hoursKeyOf(ekKind), id: t.getAttribute('data-id') };
      ui.hoursErr = ''; ui.hoursMsg = '';
      rerender(); return;
    }
    if (act === 'hours-edit-cancel') { ui.hoursEdit = null; ui.hoursErr = ''; rerender(); return; }
    if (act === 'hours-edit-save-clinical' || act === 'hours-edit-save-volunteer') {
      var esKind = act === 'hours-edit-save-volunteer' ? 'volunteer' : 'clinical';
      var esKey = hoursKeyOf(esKind);
      var esId = t.getAttribute('data-id');
      var edDate = ((document.getElementById(esKind + '-edit-date') || {}).value || '').trim();
      var edOrg = ((document.getElementById(esKind + '-edit-org') || {}).value || '').trim();
      var edHours = parseFloat((document.getElementById(esKind + '-edit-hours') || {}).value);
      var edMemo = ((document.getElementById(esKind + '-edit-memo') || {}).value || '').trim();
      var edArea = esKind === 'clinical' ? ((document.getElementById('clinical-edit-area') || {}).value || '기본') : '';
      ui.hoursMsg = ''; ui.hoursErr = '';
      if (!ymdValid(edDate)) { ui.hoursErr = '수정할 날짜를 선택해 주세요.'; rerender(); return; }
      if (!(edHours >= 0.5) || edHours > 24) { ui.hoursErr = (esKind === 'clinical' ? '임상실습' : '봉사') + ' 시간은 0.5~24시간 사이로 입력해 주세요.'; rerender(); return; }
      if (hasEntryOnDate(esKey, edDate, esId)) { ui.hoursErr = edDate + '에 이미 ' + (esKind === 'clinical' ? '임상실습' : '봉사시간') + ' 기록이 있어요. 같은 날짜의 다른 기록을 수정하거나 삭제한 뒤 다시 저장해 주세요.'; rerender(); return; }
      var edPcO = profCheck(edOrg); if (!edPcO.ok) { ui.hoursErr = edPcO.message; rerender(); return; }
      var edPcM = profCheck(edMemo); if (!edPcM.ok) { ui.hoursErr = edPcM.message; rerender(); return; }
      var edPatch = { date: edDate, org: edOrg, hours: Math.round(edHours * 10) / 10, memo: edMemo };
      if (esKind === 'clinical') edPatch.area = edArea;
      var edOk = updateEntry(esKey, esId, edPatch);
      if (!edOk) { ui.hoursErr = '수정할 기록을 찾지 못했어요. 새로고침 후 다시 시도해 주세요.'; ui.hoursEdit = null; rerender(); return; }
      ui.hoursEdit = null;
      ui.hoursMsg = (esKind === 'clinical' ? '임상실습' : '봉사시간') + ' 기록을 수정했어요.';
      markActivity(); rerender(); return;
    }
    if (act && act.indexOf('lpn-') === 0) { lpnHandleClick(act, t); return; }
    if (act && act.indexOf('rn-') === 0) { rnHandleClick(act, t); return; }

    /* 랜덤 OSCE 모의시험 */
    if (act === 'osce-start-skill' && r.view === 'osce') { osceStartSkill(+t.getAttribute('data-id')); render(); window.scrollTo(0, 0); return; }
    if (act === 'osce-random' && r.view === 'osce') { var osPool = ALL.filter(function (sk) { return !OS || OS.countForSkill(sk.id) > 0; }); osceStartSkill(osPool[Math.floor(Math.random() * osPool.length)].id); render(); window.scrollTo(0, 0); return; }
    if (act === 'osce-begin' && osce) { osceBeginSim(); return; }
    if (act === 'osce-chart' && osce) { osce.chartOpen = true; render(); return; }
    if (act === 'osce-chart-close' && osce) { osce.chartOpen = false; render(); return; }
    if (act === 'osce-chart-backdrop' && osce) { if (e.target === t) { osce.chartOpen = false; render(); } return; }
    if (act === 'osce-picker') {
      if (osce && osce.stage === 'sim') { requestExit('osce', { hash: '#/osce', picker: true }); return; }
      osce = null; lab = null; stopOsceTicker(); render(); window.scrollTo(0, 0); return;
    }
    if (act === 'osce-home') {
      if (osce && osce.stage === 'sim') { requestExit('osce', { hash: '#/' }); return; }
      location.hash = '#/'; return;
    }
    if (act === 'osce-exit') {
      if (osce && osce.stage === 'sim') { requestExit('osce', {}); return; }
      osce = null; lab = null; ui.labDrawer = null; stopOsceTicker(); render(); window.scrollTo(0, 0); return;
    }
    if (act === 'osce-next' && osce && osce.case) { var nextSkill = osce.case.skill, prevCaseId = osce.case.id; osceStartSkill(nextSkill, { prevId: prevCaseId }); render(); window.scrollTo(0, 0); return; }
    if (act === 'osce-from-lab') {
      var osid = +t.getAttribute('data-id');
      osceStartSkill(osid);
      if (location.hash === '#/osce') render(); else location.hash = '#/osce';
      window.scrollTo(0, 0);
      return;
    }
    if (act === 'open-osce') { location.hash = '#/osce'; return; }

    if (act === 'open') { location.hash = '#/s/' + t.getAttribute('data-id') + '/tasks'; return; }
    if (act === 'open-weak') { location.hash = '#/weak'; return; }
    if (act === 'fav') {
      var fid = +t.getAttribute('data-id');
      var favNow = store.get('fav.' + fid, false) !== true;
      store.set('fav.' + fid, favNow);
      store.set('favmeta.' + fid, { on: favNow, at: Date.now() });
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
      writeToggleMeta('checkmeta', r.id, i, p === -1);
      if (p === -1) markActivity();
      rerender();
      return;
    }
    if (act === 'check-all') {
      var skAll = BY_ID[r.id]; if (!skAll) return;
      var chkAll = readChecks(r.id);
      var cmAll = readMetaMap('checkmeta.' + r.id);
      var nowAll = Date.now();
      skAll.steps.forEach(function (s, ix) {
        if (ui.coreOnly && !s.core) return;
        if (chkAll.indexOf(ix) === -1) { chkAll.push(ix); cmAll[String(ix)] = { on: true, at: nowAll }; }
      });
      chkAll.sort(function (a, b) { return a - b; });
      store.set('checkmeta.' + r.id, cmAll);
      store.set('check.' + r.id, chkAll);
      markActivity();
      rerender();
      return;
    }
    if (act === 'check-reset') {
      /* 전체 해제 — 해제한 항목마다 tombstone(on:false)을 남겨 서버·다른 기기의 옛 체크가 되살아나지 않게 함 */
      var beforeR = readChecks(r.id);
      var cmR = readMetaMap('checkmeta.' + r.id);
      var nowR = Date.now();
      beforeR.forEach(function (ix) { cmR[String(ix)] = { on: false, at: nowR }; });
      store.set('checkmeta.' + r.id, cmR);
      store.set('check.' + r.id, []);
      rerender();
      return;
    }
    if (act === 'check-filter-core') { ui.coreOnly = !ui.coreOnly; rerender(); return; }

    /* 단계별 메모 (ns.memo.<id>) */
    if (act === 'memo-edit' && r.view === 'skill') {
      var mei = +t.getAttribute('data-i');
      ui.memoEdit = (ui.memoEdit === mei) ? null : mei;
      ui.memoDraft = null;
      rerender();
      var miEl = document.getElementById('memo-input');
      if (miEl) { miEl.focus(); try { miEl.setSelectionRange(miEl.value.length, miEl.value.length); } catch (err) {} }
      return;
    }
    if (act === 'memo-cancel') { ui.memoEdit = null; ui.memoDraft = null; rerender(); return; }
    if (act === 'memo-save' && r.view === 'skill' && BY_ID[r.id]) {
      var msi = +t.getAttribute('data-i');
      var mta = document.getElementById('memo-input');
      var mval = mta ? mta.value : '';
      var mm = readMemos(r.id);
      var mEmpty = !String(mval).trim();
      if (!mEmpty) mm[msi] = String(mval).trim(); else delete mm[msi];
      saveMemos(r.id, mm);
      writeMemoMeta(r.id, msi, mEmpty);
      ui.memoEdit = null;
      ui.memoDraft = null;
      rerender();
      return;
    }
    if (act === 'memo-del' && r.view === 'skill' && BY_ID[r.id]) {
      var mdi = +t.getAttribute('data-i');
      var mmd = readMemos(r.id);
      delete mmd[mdi];
      saveMemos(r.id, mmd);
      writeMemoMeta(r.id, mdi, true);
      ui.memoEdit = null;
      ui.memoDraft = null;
      rerender();
      return;
    }
    if (act === 'memo-jump' && r.view === 'skill' && BY_ID[r.id]) {
      var mji = +t.getAttribute('data-i');
      ui.taskTab = 'list';
      try { sessionStorage.setItem('ns.taskTab', 'list'); } catch (err) {}
      ui.memoEdit = mji;
      ui.memoDraft = null;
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
      if (act === 'card-weak') { if (at2 === -1) { wk.push(cidx); writeToggleMeta('weakmeta', skc.id, cidx, true); } }
      else { if (at2 !== -1) { wk.splice(at2, 1); writeToggleMeta('weakmeta', skc.id, cidx, false); } }
      wk.sort(function (a, b) { return a - b; });
      store.set('weak.' + skc.id, wk);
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

    /* 실습 시뮬레이터 — HUD · 손위생 · 처방/점검 모달 */
    if (act === 'drawer' && lab) {
      var dd = t.getAttribute('data-d');
      ui.labDrawer = (ui.labDrawer === dd) ? null : dd;
      rerender();
      return;
    }
    if (act === 'hyg-open' && lab) {
      lab.hygOpen = t.getAttribute('data-m') === 'soap' ? 'soap' : 'gel';
      lab._hygMethod = lab.hygOpen;
      lab.hygPhase = 'rub'; lab.hygProg = 0;
      lab.hygStep = 0; lab.hygDoneSteps = []; lab.hygMsg = ''; lab.hygWrongN = 0;
      /* v1.1.2 — 모달을 열 때마다 6개 카드의 배치를 Fisher-Yates로 새로 섞는다(직전 배치와 다르게) */
      lab.hygOrder = hygShuffleOrder(lab.hygOrder);
      rerender();
      return;
    }
    if (act === 'hyg-close' && lab) { lab.hygOpen = null; rerender(); return; }
    if (act === 'hyg-backdrop' && lab) { if (e.target === t) { lab.hygOpen = null; rerender(); } return; }
    if (act === 'hyg-step' && lab && lab.hygOpen === 'soap' && lab.hygPhase === 'rub') {
      var hsi = +t.getAttribute('data-i');
      var hdone = lab.hygDoneSteps || [];
      if (hsi === (lab.hygStep || 0)) {
        hdone.push(hsi);
        lab.hygDoneSteps = hdone;
        lab.hygStep = (lab.hygStep || 0) + 1;
        lab.hygMsg = '';
        if (lab.hygStep >= 6) { lab.hygPhase = 'rinse'; lab.hygProg = 0; lab.hygMsg = ''; }
        rerender();
      } else if (hdone.indexOf(hsi) === -1) {
        /* 틀린 순서(v1.1.2) — 무경고 원칙 유지: 화면에 점수·오답을 알리지 않고 내부 orderErrors에만 기록.
           진행은 하지 않으며 다음에 눌러야 할 단계 안내 문구만 보여 준다. 최종 성적표에서 손위생 감점으로 공개된다. */
        if (!lab.orderErrors) lab.orderErrors = [];
        lab.orderErrors.push({ before: (lab.hygStep || 0) + 1, tried: hsi + 1, at: Date.now() });
        lab.hygWrongN = (lab.hygWrongN || 0) + 1;
        /* 연습 HUD 점수에도 반영: 1회당 2점, 최대 3회(−6점)까지 — OSCE 성적표의 손위생 순서 오류 감점과 같은 상한 */
        if (lab.orderErrors.length <= 3) lab.score = Math.max(0, lab.score - 2);
        lab.hygMsg = '차례대로 ' + ((lab.hygStep || 0) + 1) + '단계부터 진행하세요.';
        rerender();
      }
      return;
    }
    if (act === 'hyg-tap' && lab && lab.hygOpen === 'gel') {
      if (lab.hygPhase === 'rinse') return;
      lab.hygProg = Math.min(1, (lab.hygProg || 0) + 0.13);
      var c = 2 * Math.PI * 52;
      var rc = document.getElementById('hyg-ring-c'); if (rc) rc.setAttribute('stroke-dashoffset', (c * (1 - lab.hygProg)).toFixed(1));
      var pc = document.getElementById('hyg-pct'); if (pc) pc.textContent = Math.round(lab.hygProg * 100) + '%';
      var st = document.getElementById('hyg-step'); if (st) st.textContent = (Math.min(5, Math.floor(lab.hygProg * 6)) + 1) + ' / 6 · ' + HYG_STEPS[Math.min(5, Math.floor(lab.hygProg * 6))];
      if (lab.hygProg >= 1) { lab.hygPhase = 'rinse'; rerender(); }
      return;
    }
    if (act === 'hyg-finish' && lab) { hygieneDone(); return; }
    if (act === 'rx-open' && lab) { lab.rxOpen = true; rerender(); return; }
    if (act === 'rx-close' && lab) { lab.rxOpen = false; rerender(); return; }
    if (act === 'rx-backdrop' && lab) { if (e.target === t) { lab.rxOpen = false; rerender(); } return; }
    if (act === 'rx-tap' && lab) {
      var rxi = +t.getAttribute('data-i');
      lab.rxDone[rxi] = !lab.rxDone[rxi];
      rerender();
      return;
    }
    if (act === 'rx-confirm' && lab) {
      var med = medOf(lab.id);
      var rf = med ? med.fields : [];
      var allRx = rf.every(function (_, i) { return lab.rxDone[i]; });
      if (!allRx) return;
      lab.rxChecked = true; lab.rxOpen = false;
      labCheck('rx', 'ok');
      nurseSay('투약카드 6항목을 모두 확인했습니다.');
      labToast('처방 확인 완료 — 6항목이 모두 일치합니다.', 'ok');
      rerender();
      return;
    }
    if (act === 'rx-step-done' && lab) {
      var med2 = medOf(lab.id);
      var rf2 = med2 ? med2.fields : [];
      if (!rf2.every(function (_, i) { return lab.rxDone[i]; })) return;
      lab.rxChecked = true; labCheck('rx', 'ok');
      completeGfx(true);
      rerender();
      return;
    }
    if (act === 'fluid-close' && lab) { lab.fluidOpen = null; rerender(); return; }
    if (act === 'fluid-backdrop' && lab) { if (e.target === t) { lab.fluidOpen = null; rerender(); } return; }
    if (act === 'fluid-tap' && lab) {
      var fdi = +t.getAttribute('data-i');
      lab.fluidDone[fdi] = !lab.fluidDone[fdi];
      rerender();
      return;
    }
    if (act === 'fluid-confirm' && lab) {
      var fmed = medOf(lab.id);
      if (!fmed || !fmed.fluid || lab.fluidOpen == null) return;
      var fok = fmed.fluid.checks.every(function (_, i) { return lab.fluidDone[i]; });
      if (!fok) return;
      var fidx = lab.fluidOpen;
      lab.fluidChecked[fidx] = true; lab.tray[fidx] = true; lab.fluidOpen = null;
      lab.msg = ''; lab.msgKind = 'info';
      nurseSay(fmed.fluid.name + '의 유효기간·이물질·누수를 확인하고 트레이에 담았습니다.');
      rerender();
      return;
    }

    /* v2.5.1 — 실시간 환자 대화 응대 선택 */
    if (act === 'sim-dlg-opt' && lab && lab.simDlg && !lab.simDlg.answered) {
      var dgi = +t.getAttribute('data-i');
      var dopt = lab.simDlg.opts[dgi];
      if (!dopt) return;
      lab.simDlg.answered = true; lab.simDlg.pick = dgi; lab.simDlg.ok = !!dopt.ok; lab.simDlg.fb = dopt.fb; lab.simDlg.react = dopt.react;
      nurseSay(dopt.t);
      if (dopt.react) patientSay(dopt.react);
      if (!dopt.ok) {
        labAddError('scenario', '비치료적 의사소통: ' + dopt.t, 2, { item: '환자 응대 오류', category: '시나리오 판단', stage: '실시간 환자 대화' });
        labToast('⚠ 부적절한 응대 — −2점 · ' + dopt.fb, 'warn');
      } else {
        labToast('✓ 적절한 응대 — ' + dopt.fb, 'ok');
      }
      syncScoreDom(); rerender(); return;
    }
    /* v2.5.1 — 단계별 준비 물품 트레이 직접 적용 */
    if (act === 'sim-tray-item' && lab && lab.phase === 'run' && !lab.graded) {
      var tstep = curStep();
      var tlist = (SIM23 && SIM23.trayFor) ? SIM23.trayFor(lab.id, tstep, lab.stepIdx, lab.steps) : null;
      var tii = +t.getAttribute('data-i');
      var tit = tlist && tlist[tii];
      if (!tit) return;
      if (!tit[1]) {
        var tpts = tit[3] || 2;
        labAddError('wrong-item', tit[2] || ('잘못된 물품 적용: ' + tit[0]), tpts, { item: '물품 적용 오류', category: '물품·처방 확인', stage: 'STEP ' + (lab.stepIdx + 1) });
        labToast('⚠ ' + (tit[2] || '잘못된 물품') + ' (−' + tpts + '점)', 'warn');
        syncScoreDom(); rerender(); return;
      }
      var tk0 = (tstep.tag || ('s' + lab.stepIdx)) + '|' + lab.stepIdx + '|' + tii;
      if (!lab.simTrayUsed[tk0]) {
        labTouch(tstep.patient === false ? '물품' : '환자');
        lab.simTrayUsed[tk0] = true;
        nurseSay(tit[0] + '을(를) 적용했습니다.');
        labToast('✓ ' + tit[0] + (tit[2] ? ' — ' + tit[2] : ' 적용 완료'), 'ok');
      }
      syncScoreDom(); rerender(); return;
    }
    /* v2.5.1 — 자기소개 / 대상자 확인 (손위생 누락 시 즉시 −2점) */
    if ((act === 'sim-intro' || act === 'sim-identify') && lab) {
      var pname = (lab.oscePatient && lab.oscePatient.name) || '대상자';
      var firstTouch = lab.hygiene;
      labTouch('환자');
      if (firstTouch) {
        lab.simIdDone[act === 'sim-intro' ? 'intro' : 'identify'] = true;
        if (act === 'sim-intro') { nurseSay('안녕하세요, 오늘 담당 간호사입니다. 처치 전에 확인하겠습니다.'); patientSay('네, 선생님.'); }
        else { nurseSay('성함과 등록번호를 여쭤봐도 될까요? 입원팔찌도 함께 확인하겠습니다.'); patientSay('네, ' + pname + '입니다.'); }
        labToast(act === 'sim-intro' ? '✓ 자기소개 완료' : '✓ 대상자 확인 완료 — 입원팔찌·등록번호 대조', 'ok');
      }
      syncScoreDom(); rerender(); return;
    }
    /* 실습 트레이 — 물품 준비 */
    if (act === 'lab-item' && lab && lab.phase === 'prep') {
      var lii = +t.getAttribute('data-i');
      var lit = lab.items[lii];
      if (!lit || lab.wrong[lii]) return;
      if (lit.ok) {
        var lmed = medOf(lab.id);
        if (lab.tray[lii]) {
          delete lab.tray[lii]; if (lab._autoPrepT) { clearTimeout(lab._autoPrepT); lab._autoPrepT = null; } lab.msg = ''; rerender(); return;
        }
        var wasDedH = lab.hygDeducted;
        labTouch('물품');
        var warnH = (!wasDedH && lab.hygDeducted);
        if (lmed && lmed.fluid && lit.name === lmed.fluid.name && !lab.fluidChecked[lii]) {
          lab.fluidOpen = lii; lab.fluidDone = {};
          rerender();
          return;
        }
        lab.tray[lii] = true;
        lab.msg = (warnH ? '⚠ ' + ((SIM23 && SIM23.hygReason) ? SIM23.hygReason(lab, lab.phase, curStep()) : '손위생 누락 (−2점)') + ' · ' : '') + lit.name + '을(를) 트레이에 담았어요.'; lab.msgKind = warnH ? 'warn' : 'info';
        var okAll = lab.items.filter(function (x) { return x.ok; }).every(function (x) { return !!lab.tray[lab.items.indexOf(x)]; });
        if (okAll) {
          if (lab._autoPrepT) clearTimeout(lab._autoPrepT);
          var _lid = lab.id;
          lab._autoPrepT = setTimeout(function () {
            lab._autoPrepT = null;
            if (lab && lab.phase === 'prep' && lab.id === _lid && !lab.done) {
              var pbtn = document.querySelector('[data-act="lab-prep-done"]');
              if (pbtn && !pbtn.disabled) pbtn.click();
            }
          }, 1500);
        }
      } else {
        var wasDedW = lab.hygDeducted;
        labTouch('물품');
        var warnW = (!wasDedW && lab.hygDeducted);
        lab.wrong[lii] = true;
        var lce = lit.customErr || null;
        if (lce) {
          /* v1.1.2 — 환자 조건 맞춤 함정 물품(라텍스 장갑·포비돈 요오드·성인용 규격 등): 조용히 기록 후 성적표에서 사유 공개 */
          labAddError('wrong-item', lce.text, 3, { item: lce.dedItem || '환자 맞춤 물품 오류', dedItem: lce.dedItem || '', stage: '물품 준비', category: '물품·처방 확인' });
          if (osceQuietMode()) { lab.msg = ''; lab.msgKind = 'info'; }
          else { lab.msg = (warnW ? '⚠ 손위생 전에 물품을 만졌어요 — −2점 · ' : '') + lce.text + ' (−3점)'; lab.msgKind = 'warn'; }
        } else {
          labAddError('wrong-item', '필요 없는 물품: ' + lit.name, 2, { item: '필요 없는 물품 선택', stage: '물품 준비' });
          if (osceQuietMode()) { lab.msg = ''; lab.msgKind = 'info'; }
          else { lab.msg = (warnW ? '⚠ 손위생 전에 물품을 만졌어요 — −2점 · ' : '') + '이 술기에 필요 없는 물품이에요 — ' + lit.name + ' (−2점)'; lab.msgKind = 'warn'; }
        }
      }
      rerender();
      return;
    }
    if (act === 'lab-prep-done' && lab && lab.phase === 'prep') {
      if (lab._autoPrepT) { clearTimeout(lab._autoPrepT); lab._autoPrepT = null; }
      if (!labTrayCount()) return;
      var lmedp = medOf(lab.id);
      if (lmedp && !lab.rxChecked) {
        labAddError('rx', '처방 확인(투약카드 6항목) 없이 물품 준비를 마침', 2, { item: '처방 확인 누락', stage: '물품 준비' });
        labCheck('rx', 'fail');
      }
      var lmiss = [];
      lab.items.forEach(function (it, idx) {
        if (it.ok && !lab.tray[idx]) { lmiss.push(it.name); labAddError('missing-item', '빠뜨린 물품: ' + it.name, 2, { item: '물품 누락', stage: '물품 준비' }); }
      });
      lab.phase = 'run'; lab.stepIdx = 0; labEnterStep();
      if (!lab.hygiene) {
        lab.msg = '손위생을 하지 않은 채 환자를 만지면 −2점! 상단 물과 비누 / 손소독제 버튼으로 먼저 손위생을 하세요.';
        lab.msgKind = 'warn';
      } else {
        lab.msg = lmiss.length ? '빠뜨린 물품 ' + lmiss.length + '개: ' + lmiss.join(', ') : '물품 준비 완료! 이제 실습 단계로 갑니다.';
        lab.msgKind = lmiss.length ? 'warn' : 'ok';
      }
      rerender();
      window.scrollTo(0, 0);
      return;
    }

    /* 실습 트레이 — 지식 단계(선택·수치·순서) */
    if (act === 'lab-opt' && lab && lab.phase === 'run' && !lab.graded) {
      var lstep = curStep();
      var loi = +t.getAttribute('data-i');
      var lopt = lstep.opts[loi];
      if (!lopt) return;
      lab.pick = loi; lab.graded = true;
      lab.picks = lab.picks || {}; lab.picks[lab.stepIdx] = loi;
      if (!lopt.ok) {
        var lptsE = lstep.emergency ? (lstep.pts || 5) : 2;
        var skind = lstep.scenarioKind || '';
        if (skind === 'mid') labAddError('emergency', '시술 중 반응 오답: ' + lopt.t, lptsE, { item: '시술 중 반응 오답', category: '시나리오 상황 대응' });
        else if (skind === 'event') labAddError('emergency', '돌발 반응 대처 오답: ' + lopt.t, lptsE, { item: '돌발 반응 대처 오류', category: '시나리오 상황 대응' });
        else if (skind === 'talk') labAddError('scenario', '환자 확인·설명 대사 오류: ' + lopt.t, lptsE, { item: '환자 확인·설명 대사 오류', category: '시나리오 판단' });
        else if (skind === 'judge') labAddError('scenario', '임상 판단 오답: ' + lopt.t, lptsE, { item: '임상 판단 오류', category: '시나리오 판단' });
        else if (skind === 'cond') labAddError('scenario', '환자 맞춤 처치 오류: ' + lopt.t, lptsE, { item: '환자 맞춤 처치 오류', category: '시나리오 판단' });
        else if (lstep.emergency) labAddError('emergency', '돌발 상황 오답: ' + lopt.t, lptsE, { item: '시술 중 반응 오답', category: '시나리오 상황 대응' });
        else if (skind === 'assess') labAddError('scenario', '시나리오 사정 판단 오답: ' + lopt.t, lptsE, { item: '시나리오 판단 오류', category: '시나리오 판단' });
        else if (skind === 'post') labAddError('report', '보고·기록 오답: ' + lopt.t, lptsE, { item: '보고·기록 오류', category: '보고·기록' });
        else labAddError('choice', '선택 오류: ' + lopt.t, lptsE, { item: '단계 선택 오류' });
      }
      labCheck('s' + lab.stepIdx, lopt.ok ? 'ok' : 'fail');
      rerender();
      return;
    }
    if (act === 'lab-num-submit' && lab && lab.phase === 'run' && !lab.graded) {
      var lstepn = curStep();
      var linput = document.getElementById('lab-num');
      var lraw = linput ? String(linput.value).replace(',', '.').trim() : '';
      var lnum = parseFloat(lraw);
      if (!lraw || isNaN(lnum)) { lab.msg = '숫자를 입력해 주세요.'; lab.msgKind = 'warn'; rerender(); return; }
      lab.numVal = lraw; lab.pick = lnum; lab.graded = true;
      var numOk = Math.abs(lnum - lstepn.answer) <= (lstepn.tol || 0) + 1e-9;
      if (!numOk) {
        labAddError('num', '수치 오답: 입력 ' + lraw + (lstepn.unit ? ' ' + lstepn.unit : '') + ' (정답 ' + lstepn.answer + (lstepn.unit ? ' ' + lstepn.unit : '') + ')', 2, { item: '수치 입력 오류' });
      }
      labCheck('s' + lab.stepIdx, numOk ? 'ok' : 'fail');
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
      var lstepo = curStep();
      if (lab.order.length !== lstepo.items.length) return;
      lab.graded = true;
      var badO = 0;
      lab.order.forEach(function (idx, pos) {
        if (idx !== pos) { badO++; labAddError('order', '순서 오류: "' + lstepo.items[idx] + '"가 ' + (pos + 1) + '번째에 있음 (정답 ' + (idx + 1) + '번째)', 1, { item: '순서 배열 오류' }); }
      });
      labCheck('s' + lab.stepIdx, badO ? 'fail' : 'ok');
      rerender();
      return;
    }
    if (act === 'lab-next' && lab && lab.phase === 'run' && lab.graded) {
      if (lab.stepIdx < lab.steps.length - 1) { lab.stepIdx++; labEnterStep(); lab.msg = ''; lab.msgKind = 'info'; ui.labDrawer = null; }
      else finishLab();
      rerender();
      window.scrollTo(0, 0);
      return;
    }
    if (act === 'lab-retry' && lab) { resetLab(lab.id); ui.labDrawer = null; rerender(); window.scrollTo(0, 0); return; }

    /* 실습 트레이 — 그래픽 인터랙션 (SVG 좌표 클릭 · 각도 · 멸균 포 · 폐기물 · 혈압계) */
    if (act === 'gfx-hot' && lab && lab.phase === 'run' && !lab.graded) {
      var hstep = curStep();
      if (!hstep || hstep.type !== 'hotspot') return;
      var stages = hstep.stages || [hstep];
      var si = lab.gfx.stage || 0;
      var st = stages[si];
      var zi = +t.getAttribute('data-i');
      var z = (st.zones || [])[zi];
      if (!z) return;
      labTouch('환자');
      if (!lab.gfx.stageOk) lab.gfx.stageOk = true;
      if (!z.ok) { labAddError('gfx', '부위 선택 오류: ' + z.label, stages[si].penalty || hstep.penalty || 2, { item: '부위 선택 오류' }); lab.gfx.stageOk = false; }
      if (si < stages.length - 1) {
        lab.gfx.stage = si + 1;
        lab.gfx.note = osceQuietMode() ? '' : ((z.ok ? '✓ ' : '✗ −' + (st.penalty || 2) + '점 ') + z.fb);
        rerender();
      } else {
        lab.gfx.note = (z.ok || osceQuietMode()) ? '' : z.fb;
        completeGfx(!!lab.gfx.stageOk);
        rerender();
      }
      return;
    }
    if (act === 'gfx-ruler' && lab && lab.phase === 'run' && !lab.graded) {
      var rstep = curStep();
      if (!rstep || rstep.type !== 'hotspot') return;
      var rstages = rstep.stages || [rstep];
      var rsi = lab.gfx.stage || 0;
      var rst = rstages[rsi];
      if ((rst.kind || 'zones') !== 'ruler') return;
      var svgR = t.querySelector('svg');
      if (!svgR) return;
      var rect = svgR.getBoundingClientRect();
      var xv = (e.clientX - rect.left) / rect.width * 360;
      var cm = Math.max(0, Math.min(30, (xv - 40) / 270 * 30));
      labTouch('환자');
      if (!lab.gfx.stageOk) lab.gfx.stageOk = true;
      var okR = cm >= rst.cmMin && cm <= rst.cmMax;
      if (!okR) { labAddError('gfx', '지혈대 위치 ' + cm.toFixed(1) + 'cm (정답 ' + rst.cmMin + '~' + rst.cmMax + 'cm)', rst.penalty || 5, { item: '지혈대 위치 오류' }); lab.gfx.stageOk = false; }
      if (rsi < rstages.length - 1) {
        lab.gfx.stage = rsi + 1;
        lab.gfx.note = osceQuietMode() ? '' : (okR ? ('✓ ' + cm.toFixed(1) + 'cm — ' + rst.fb) : ('✗ 약 ' + cm.toFixed(1) + 'cm — ' + rst.fb + ' (−' + (rst.penalty || 5) + '점)'));
        rerender();
      } else {
        if (osceQuietMode()) lab.gfx.note = '';
        completeGfx(!!lab.gfx.stageOk);
        rerender();
      }
      return;
    }
    if (act === 'gfx-angle-submit' && lab && lab.phase === 'run' && !lab.graded) {
      var astep = curStep();
      if (!astep || astep.type !== 'angle') return;
      labTouch('환자');
      var angV = lab.gfx.angle == null ? 45 : lab.gfx.angle;
      var depV = lab.gfx.depth || 0;
      var angOk = angV >= astep.angMin && angV <= astep.angMax;
      var depOk = depV >= astep.depMin && depV <= astep.depMax;
      if (angOk && depOk) {
        completeGfx(true);
      } else {
        var why = !angOk ? ('각도 ' + angV + '° — ' + astep.angHint) : ('깊이 ' + depV + '% — ' + astep.depHint);
        labAddError('gfx', '주사 각도·깊이 오류: 각도 ' + angV + '°, 깊이 ' + depV + '% (정답 ' + astep.angMin + '~' + astep.angMax + '°, ' + astep.depMin + '~' + astep.depMax + '%)', astep.penalty || 2, { item: '주사 각도·깊이 오류' });
        lab.gfx.note = osceQuietMode() ? '' : why;
        completeGfx(false);
      }
      rerender();
      return;
    }
    if (act === 'gfx-drape' && lab && lab.phase === 'run' && !lab.graded) {
      var dstep = curStep();
      if (!dstep || dstep.type !== 'drape') return;
      var di = +t.getAttribute('data-i');
      var opened = lab.gfx.opened || [];
      if (opened.indexOf(di) !== -1) return;
      labTouch('환자');
      var expect = opened.length;
      if (di === expect) {
        opened.push(di); lab.gfx.opened = opened;
        lab.gfx.note = osceQuietMode() ? '' : ['바깥쪽(몸에서 먼 쪽) 펼침 ✓', '왼쪽 펼침 ✓', '오른쪽 펼침 ✓', '몸 쪽 펼침 ✓'][di];
        lab.gfx.ok = true;
        if (opened.length === 4) completeGfx(true);
      } else {
        labAddError('gfx', '멸균 포 무균 순서 오류: ' + ['바깥쪽', '왼쪽', '오른쪽', '몸 쪽'][di] + ' 귀퉁이를 먼저 열음', 2, { item: '멸균 포 순서 오류' });
        lab.gfx.note = osceQuietMode() ? '' : '무균 순서는 몸에서 먼 쪽 → 양옆 → 몸 쪽 이에요. (−2점)';
        lab.gfx.ok = false;
      }
      rerender();
      return;
    }
    if (act === 'waste-item' && lab && lab.phase === 'run' && !lab.graded) {
      if (lab._dragEndAt && Date.now() - lab._dragEndAt < 150) return;
      var wid = t.getAttribute('data-id');
      lab.gfx.sel = (lab.gfx.sel === wid) ? null : wid;
      rerender();
      return;
    }
    if (act === 'waste-bin' && lab && lab.phase === 'run' && !lab.graded) {
      var wstep = curStep();
      if (!wstep || wstep.type !== 'waste') return;
      if (!lab.gfx.sel) { lab.gfx.note = '먼저 분류할 폐기물을 누르세요.'; lab.gfx.ok = false; rerender(); return; }
      labGfxWasteSort(lab.gfx.sel, t.getAttribute('data-bin'));
      return;
    }
    if (act === 'gfx-slider-submit' && lab && lab.phase === 'run' && !lab.graded) {
      var sstep = curStep();
      if (!sstep || sstep.type !== 'slider') return;
      labTouch(sstep.patient === false ? '물품' : '환자');
      var slEl = document.getElementById('gfx-slider');
      var slVal = lab.gfx.sliderVal;
      if (slVal == null && slEl) slVal = +slEl.value;
      if (slVal == null) slVal = gfxSliderInitial(sstep);
      lab.gfx.sliderVal = slVal;
      var slOk = slVal >= sstep.target[0] - 1e-9 && slVal <= sstep.target[1] + 1e-9;
      if (slOk) {
        completeGfx(true);
      } else {
        labAddError('gfx', (sstep.errLabel || sstep.tag) + ' 오류: ' + gfxSliderValText(sstep, slVal) + ' (정답 ' + gfxSliderValText(sstep, sstep.target[0]) + '~' + gfxSliderValText(sstep, sstep.target[1]) + ')', sstep.penalty || 3, { item: sstep.errItem || (sstep.tag + ' 오류') });
        lab.gfx.note = osceQuietMode() ? '' : ((sstep.fb || ''));
        completeGfx(false);
      }
      rerender();
      return;
    }
    if (act === 'bp-start' && lab && lab.phase === 'run' && !lab.graded) {
      var bstep = curStep();
      if (!bstep || bstep.type !== 'gauge_bp') return;
      labTouch('환자');
      lab.gfx.phase = 'measuring';
      rerender();
      return;
    }
    if (act === 'bp-confirm' && lab && lab.phase === 'run' && !lab.graded) {
      var bstep2 = curStep();
      if (!bstep2 || bstep2.type !== 'gauge_bp') return;
      var syi = document.getElementById('bp-sys'), diai = document.getElementById('bp-dia');
      var sv = parseFloat(syi ? syi.value : ''), dv = parseFloat(diai ? diai.value : '');
      if (isNaN(sv) || isNaN(dv)) { labToast('수축기·이완기 혈압을 모두 입력해 주세요.', 'warn'); rerender(); return; }
      var bpOk = Math.abs(sv - bstep2.sys) <= 1 && Math.abs(dv - bstep2.dia) <= 1;
      if (bpOk) {
        completeGfx(true);
      } else {
        labAddError('gfx', '혈압 판독 오류: 입력 ' + sv + '/' + dv + ' (정답 ' + bstep2.sys + '/' + bstep2.dia + ')', 3, { item: '혈압 판독 오류' });
        lab.gfx.note = osceQuietMode() ? '' : ('정답은 ' + bstep2.sys + '/' + bstep2.dia + ' mmHg 입니다.');
        completeGfx(false);
      }
      rerender();
      return;
    }
    /* 의학용어 단어장 v1.2.1 — 전체 통합 단어 목록 · 퀴즈 · 오답 노트 · 정렬 팝업 · 발음(iOS Safari 보강) */
    if (act === 'terms-subject' && r.view === 'terms') {
      ui.termsSubject = t.getAttribute('data-s') || 'all';
      ui.termsTab = 'list'; ui.termsSortOpen = false; ui.termsReveal = false; ui.termsMsg = '';
      ui.termsListFilter = 'all'; ui.termsQuiz = null;
      ui.termsFlashIdx = 0; ui.termsFlashFlip = false; ui.termsFlashSig = '';
      rerender();
      try { window.scrollTo(0, 0); } catch (e) {}
      return;
    }
    if (act === 'terms-tab' && r.view === 'terms') {
      var ttab = t.getAttribute('data-t');
      ui.termsTab = (ttab === 'quiz' || ttab === 'wrong' || ttab === 'flash') ? ttab : 'list';
      ui.termsSortOpen = false;
      if (ui.termsTab !== 'quiz') ui.termsQuiz = null;
      ui.termsFlashFlip = false;
      ui.termsMsg = '';
      rerender();
      return;
    }
    if (act === 'terms-sort-open' && r.view === 'terms') { ui.termsSortOpen = true; rerender(); return; }
    if (act === 'terms-sort-close' && r.view === 'terms') { ui.termsSortOpen = false; rerender(); return; }
    if (act === 'terms-sort-backdrop' && r.view === 'terms') { if (e.target === t) { ui.termsSortOpen = false; rerender(); } return; }
    if (act === 'terms-sort-set' && r.view === 'terms') {
      var tsv = t.getAttribute('data-v') || 'default';
      ui.termsSort = tsv;
      if (tsv === 'rand') ui.termsShuffleTick = (ui.termsShuffleTick || 0) + 1;
      ui.termsSortOpen = false;
      rerender();
      return;
    }
    if (act === 'terms-hide' && r.view === 'terms') {
      ui.termsHideMean = !ui.termsHideMean; ui.termsRevealed = {};
      rerender();
      return;
    }
    if (act === 'terms-row-reveal' && r.view === 'terms') {
      var trid = t.getAttribute('data-id');
      if (!trid && t.closest) { var trr = t.closest('.term-row'); trid = trr ? trr.getAttribute('data-term-id') : ''; }
      if (!trid) return;
      if (!ui.termsRevealed) ui.termsRevealed = {};
      var trShow = !ui.termsRevealed[trid];
      if (trShow) ui.termsRevealed[trid] = true; else delete ui.termsRevealed[trid];
      var trc = termById(trid);
      var trRow = t.closest ? t.closest('.term-row') : null;
      var trMain = trRow ? trRow.querySelector('.tr-main') : null;
      /* 한 줄만 제자리에서 갱신 — 4,109행 전체를 다시 그리지 않는다.
         뜻 가리기 ON·미공개 상태에서는 한글을 DOM에도 넣지 않고(완전 가림) 영문 용어만 보여 줍니다. */
      if (trc && trRow && trMain) {
        var trHadSub = !!trMain.querySelector('.term-subj');
        trMain.innerHTML = termRowMainInnerHTML(trc, { showSub: trHadSub });
        trRow.classList.toggle('hm-hidden', !trShow);
        trRow.classList.toggle('hm-revealed', trShow);
        trMain.setAttribute('aria-label', trShow ? '뜻 다시 가리기' : '뜻 보기');
      } else rerender();
      return;
    }
    if (act === 'terms-listfilter' && r.view === 'terms') {
      ui.termsListFilter = t.getAttribute('data-f') || 'all';
      rerender();
      try { window.scrollTo(0, Math.min(window.scrollY || 0, (document.getElementById('terms-list-panel') || {}).offsetTop || 0)); } catch (e) {}
      return;
    }
    if (act === 'terms-speak' && r.view === 'terms') {
      var spc = termById(t.getAttribute('data-id') || '');
      if (spc) termSpeak(spc);
      return;
    }
    if (act === 'terms-mark' && r.view === 'terms') {
      var mkid = t.getAttribute('data-id'), mkv = t.getAttribute('data-v');
      if (mkid) {
        gradeTerm(mkid, mkv === 'known' ? 'easy' : 'again');
        /* 전체 목록에서도 끊김 없이 바로 반영되도록 해당 행과 요약만 제자리 갱신 */
        if (!termsMarkInPlace(t, mkid)) rerender();
      }
      return;
    }
    if (act === 'terms-top' && r.view === 'terms') {
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { try { window.scrollTo(0, 0); } catch (e2) {} }
      return;
    }
    if (act === 'terms-wrong-remove' && r.view === 'terms') {
      unmarkTermWrong(t.getAttribute('data-id'));
      ui.termsMsg = '오답 노트에서 해제했어요.';
      rerender();
      return;
    }
    if (act === 'terms-quiz-start' && r.view === 'terms') {
      termQuizStart(ui.termsSubject || 'all', false);
      rerender();
      return;
    }
    if (act === 'terms-quiz-wrongstart' && r.view === 'terms') {
      ui.termsTab = 'quiz';
      termQuizStart(ui.termsSubject || 'all', true);
      rerender();
      return;
    }
    if (act === 'terms-quiz-retry' && r.view === 'terms') { termQuizStart(ui.termsSubject || 'all', false); rerender(); return; }
    if (act === 'terms-quiz-pick' && r.view === 'terms') {
      var qz2 = ui.termsQuiz;
      if (!qz2 || qz2.done) return;
      var qit = qz2.items[qz2.idx];
      if (!qit || qit.pick != null) return;
      var qi = +t.getAttribute('data-i');
      qit.pick = qi;
      if (qit.opts[qi].ok) qz2.correct++;
      else {
        if (qz2.wrongIds.indexOf(qit.id) === -1) qz2.wrongIds.push(qit.id);
        markTermWrong(qit.id);
      }
      rerender();
      return;
    }
    if (act === 'terms-quiz-next' && r.view === 'terms') {
      var qz3 = ui.termsQuiz;
      if (!qz3) return;
      if (qz3.idx < qz3.items.length - 1) qz3.idx++;
      else qz3.done = true;
      rerender();
      return;
    }
    if (act === 'terms-mode' && r.view === 'terms') {
      ui.termsMode = t.getAttribute('data-m') === 'all' ? 'all' : 'due';
      ui.termsReveal = false; ui.termsMsg = '';
      rerender();
      return;
    }
    if (act === 'terms-clearq' && r.view === 'terms') {
      ui.termsQ = '';
      ui.termsReveal = false;
      ui.termsMsg = '';
      rerender();
      return;
    }
    if (act === 'terms-filter' && r.view === 'terms') {
      var tfv = t.getAttribute('data-f') || 'due';
      if (tfv === 'custom') { ui.termsSubject = 'custom'; ui.termsMode = 'due'; }
      else if (tfv === 'basic') { ui.termsSubject = 'all'; ui.termsMode = 'all'; }
      else { ui.termsMode = 'due'; }
      ui.termsFilter = tfv;
      ui.termsReveal = false; ui.termsMsg = '';
      rerender();
      return;
    }
    if (act === 'terms-reveal' && r.view === 'terms') { ui.termsReveal = true; rerender(); return; }
    if (act === 'terms-grade' && r.view === 'terms') {
      var tgv = t.getAttribute('data-v');
      var tq = termQueue(ui.termsSubject || 'all', ui.termsMode === 'all' ? 'all' : 'due', ui.termsQ || '');
      if (!tq.length) return;
      gradeTerm(tq[0].id, tgv);
      rerender();
      return;
    }
    if (act === 'terms-add' && r.view === 'terms') {
      var tta = document.getElementById('terms-add');
      var ttTxt = tta ? tta.value : '';
      var parsed = parseTermLines(ttTxt);
      ui.termsAddOpen = true;
      if (!parsed.length) { ui.termsDraft = ttTxt; ui.termsAddMsg = '형식에 맞는 줄이 없어요. "용어 - 뜻"처럼 한 줄에 하나씩 적어 주세요.'; rerender(); return; }
      var curT = readCustomTerms();
      var stampT = Date.now();
      var addedN = 0;
      parsed.forEach(function (p, i) {
        /* v1.2.1 — 같은 '용어·뜻' 카드는 중복 추가하지 않음(더블탭·재클릭에도 1장만) */
        if (curT.some(function (x) { return x.t === p.t && x.m === p.m; })) return;
        curT.push({ id: 'u' + stampT + '_' + i, t: p.t, m: p.m }); addedN++;
      });
      if (!addedN) { ui.termsDraft = ''; ui.termsAddMsg = '이미 추가된 카드예요.'; rerender(); return; }
      saveCustomTerms(curT);
      ui.termsDraft = '';
      ui.termsAddMsg = addedN + '장의 카드를 추가했어요.';
      ui.termsMsg = '카드 ' + addedN + '장을 추가했어요. 내 단어 탭과 오늘 복습에 들어갑니다.';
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
    /* v2.61.0 — 단어장 플래시카드: 뒤집기 · 넘기기 · 표시 순서 토글 · 섞기 · 기억 정도 채점 */
    if (act === 'terms-flash-flip' && r.view === 'terms') {
      if (Date.now() - (tflashSwipeAt || 0) < 400) return;
      ui.termsFlashFlip = !ui.termsFlashFlip;
      rerender();
      return;
    }
    if (act === 'terms-flash-next' && r.view === 'terms') { termsFlashMove(1); return; }
    if (act === 'terms-flash-prev' && r.view === 'terms') { termsFlashMove(-1); return; }
    if (act === 'terms-flash-order' && r.view === 'terms') {
      var fo = t.getAttribute('data-v') === 'ko' ? 'ko' : 'en';
      store.set('terms.flashOrder', fo);
      rerender();
      return;
    }
    if (act === 'terms-flash-shuffle' && r.view === 'terms') {
      ui.termsFlashShuffle = !ui.termsFlashShuffle; ui.termsFlashTick = (ui.termsFlashTick || 0) + 1;
      ui.termsFlashIdx = 0; ui.termsFlashFlip = false; ui.termsFlashSig = '';
      rerender();
      return;
    }
    if (act === 'terms-flash-grade' && r.view === 'terms') {
      var fgl = termFlashList(ui.termsSubject || 'all');
      if (!fgl.length) return;
      var fg = t.getAttribute('data-g'); if (fg !== 'again' && fg !== 'normal' && fg !== 'easy') fg = 'normal';
      var fidx = Math.max(0, Math.min(fgl.length - 1, ui.termsFlashIdx || 0));
      gradeTerm(fgl[fidx].id, fg);
      if (fgl.length > 1) { ui.termsFlashIdx = (fidx + 1) % fgl.length; ui.termsFlashFlip = false; }
      rerender();
      return;
    }
  });

  document.addEventListener('change', function (e) {
    if (typeof v2ToolInput === 'function' && v2ToolInput(e)) return;
    if (window.NS_NURSE && NS_NURSE.onChange && NS_NURSE.onChange(e)) return;
    if (window.NS_NANDA && NS_NANDA.onChange && NS_NANDA.onChange(e)) return;
    if (window.NS_CHARTING && NS_CHARTING.onChange && NS_CHARTING.onChange(e)) return;
    if (e.target && e.target.id === 'gate-email' && AUTH && AUTH.checkEmail) {
      AUTH.checkEmail(e.target.value);
    }
    var t = e.target && e.target.closest ? e.target.closest('[data-act="aseptic"]') : null;
    if (t && timer) timer.aseptic = !!t.checked;
    if (e.target && e.target.id === 'avatar-file' && AUTH) {
      var afiles = e.target.files;
      if (afiles && afiles[0]) {
        var file = afiles[0];
        AUTH.uploadAvatar(file).then(function () { rerender(); });
      }
      return;
    }
    if (e.target && e.target.getAttribute && e.target.getAttribute('data-hour')) {
      var hk = e.target.getAttribute('data-hour');
      var hv = Math.max(0, Math.min(3000, parseInt(e.target.value, 10) || 0));
      var hh = lpnHours(); hh[hk] = hv; lpnSaveHours(hh);
      rerender();
    }
  });

  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || !form.id || !AUTH) return;
    if (form.id === 'gate-login-form') {
      e.preventDefault();
      var le = document.getElementById('gate-email'); var lp = document.getElementById('gate-password');
      var lem = le ? le.value.trim() : ''; var lpw = lp ? lp.value : '';
      if (!lem || !lpw) { AUTH.ui.error = '이메일과 비밀번호를 모두 입력해 주세요.'; render(); return; }
      var autoEl = document.getElementById('gate-autologin');
      var autoLogin = autoEl ? !!autoEl.checked : true;
      AUTH.ui.lastEmail = lem;
      AUTH.signIn(lem, lpw, autoLogin).then(function (res) { lastKey = ''; render(); if (res && res.ok) window.scrollTo(0, 0); });
      return;
    }
    if (form.id === 'gate-code-form') {
      e.preventDefault();
      var ccEl = document.getElementById('gate-code'); var cnEl = document.getElementById('gate-nickname');
      var ccv = ccEl ? ccEl.value.trim() : ''; var cnv = cnEl ? cnEl.value.trim() : '';
      AUTH.redeemInfluencer(ccv, cnv).then(function (res) { lastKey = ''; render(); if (res && res.ok) window.scrollTo(0, 0); });
      return;
    }
    if (form.id === 'gate-signup-form') {
      e.preventDefault();
      var d = AUTH.readSignupForm();
      if (!d.ok) {
        /* 입력값(비밀번호 포함)을 지우지 않도록 폼 전체를 다시 그리지 않고 오류 안내만 즉시 교체 */
        AUTH.ui.error = d.error; AUTH.ui.busy = false;
        var errNote = form.parentNode ? form.parentNode.querySelector('.gate-note.err') : null;
        if (!errNote) {
          errNote = document.createElement('p'); errNote.className = 'gate-note err'; errNote.setAttribute('role', 'alert');
          if (form.parentNode) form.parentNode.insertBefore(errNote, form);
        }
        errNote.textContent = d.error;
        return;
      }
      AUTH.ui.lastEmail = d.email;
      AUTH.signUp(d.email, d.password, d.meta).then(function (res) { lastKey = ''; render(); if (res && res.ok) window.scrollTo(0, 0); if (res && res.ok && res.confirmed && window.NS_JOBS && NS_JOBS.onAuthChange) { try { NS_JOBS.onAuthChange(); } catch (eJ) {} } });
      return;
    }
  });

  document.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'gate-consent-optional' && AUTH) {
      var onOpt = !!e.target.checked;
      var fields = document.getElementById('gate-opt-fields');
      if (fields) {
        fields.hidden = !onOpt;
        ['gate-name', 'gate-age', 'gate-gender'].forEach(function (id) {
          var el = document.getElementById(id);
          if (!el) return;
          if (onOpt) { el.disabled = false; el.setAttribute('required', 'required'); }
          else { el.disabled = true; el.removeAttribute('required'); }
        });
      }
      var optMsg = document.getElementById('gate-opt-msg');
      if (optMsg) optMsg.textContent = onOpt ? '선택 정보에 동의하셨어요. 아래 항목을 모두 입력해 주세요. (필수)' : '체크하면 아래 선택 정보 입력칸이 열리고, 열린 항목은 모두 필수 입력이에요. 체크하지 않으면 입력 없이 가입할 수 있어요.';
      if (AUTH.ui) { AUTH.ui.draft = AUTH.ui.draft || {}; AUTH.ui.draft.optional = onOpt; }
    }
    if (e.target && e.target.id === 'gate-affiliation' && AUTH && AUTH.syncSignupAffUI) {
      AUTH.syncSignupAffUI(e.target.value);
      if (AUTH.ui) { AUTH.ui.draft = AUTH.ui.draft || {}; AUTH.ui.draft.aff = e.target.value; }
    }
  });

  document.addEventListener('input', function (e) {
    if (isGuest() && e.target && (e.target.id === 'terms-search' || e.target.id === 'terms-add')) return; /* v1.2.2 — 비로그인 입력 잠금 */
    if (e.target && e.target.getAttribute && (e.target.getAttribute('data-wk-field') || e.target.getAttribute('data-wk-day') !== null)) syncHoursWeekFromInput(e.target);
    if (typeof v2ToolInput === 'function' && v2ToolInput(e)) return;
    if (window.NS_NURSE && NS_NURSE.onInput && NS_NURSE.onInput(e)) return;
    if (window.NS_NANDA && NS_NANDA.onInput && NS_NANDA.onInput(e)) return;
    if (window.NS_CHARTING && NS_CHARTING.onInput && NS_CHARTING.onInput(e)) return;
    /* v1.0.0 — 회원가입 비밀번호 규칙(대문자·소문자·특수문자·8자 이상) 실시간 배지 */
    if (e.target && e.target.id === 'gate-password' && AUTH && AUTH.pwChecks) {
      var pcv = AUTH.pwChecks(e.target.value);
      var ruleEls = document.querySelectorAll('#gate-pw-rules .pw-rule[data-rule]');
      for (var ri = 0; ri < ruleEls.length; ri++) {
        var rk = ruleEls[ri].getAttribute('data-rule');
        ruleEls[ri].classList.toggle('ok', !!pcv[rk]);
      }
    }
    /* v1.0.0 — 회원가입 비밀번호 확인 실시간 일치 피드백 */
    if (e.target && (e.target.id === 'gate-password' || e.target.id === 'gate-password2')) {
      var pw1 = document.getElementById('gate-password');
      var pw2 = document.getElementById('gate-password2');
      var pwMsg = document.getElementById('gate-pw2-msg');
      if (pw1 && pw2 && pwMsg) {
        var v1 = pw1.value || '', v2 = pw2.value || '';
        if (v2 && v1 !== v2) {
          pwMsg.hidden = false; pwMsg.className = 'gate-pw2-msg err'; pwMsg.textContent = '비밀번호가 일치하지 않습니다. 다시 확인해 주세요.';
          pw2.setAttribute('aria-invalid', 'true');
        } else if (v1 && v2 && v1 === v2) {
          pwMsg.hidden = false; pwMsg.className = 'gate-pw2-msg ok'; pwMsg.textContent = '비밀번호가 일치합니다.';
          pw2.removeAttribute('aria-invalid');
        } else {
          pwMsg.hidden = true; pwMsg.className = 'gate-pw2-msg'; pwMsg.textContent = '';
          pw2.removeAttribute('aria-invalid');
        }
      }
    }
    if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-school-search') && AUTH) {
      var sroot = e.target.closest('[data-school-root]');
      if (sroot) {
        var sres = sroot.querySelector('[data-school-results]');
        var sidEl = sroot.querySelector('[data-school-id]');
        if (sres) {
          sres.innerHTML = AUTH.schoolResultsHTML(e.target.value, sidEl ? sidEl.value : '');
          sres.hidden = false;
        }
        if (sroot.getAttribute('data-school-root') === 'gate' && AUTH.ui.draft) {
          AUTH.ui.draft.schoolSearch = e.target.value;
        }
      }
    }
    if (e.target && e.target.getAttribute && e.target.getAttribute('data-contact')) {
      var cf = e.target.getAttribute('data-contact');
      if (!ui.contact) ui.contact = { title: '', email: null, message: '', website: '', busy: false, err: '', ok: '' };
      ui.contact[cf] = e.target.value;
      if (ui.contact.err) { ui.contact.err = ''; var cmsg = document.getElementById('contact-msg'); if (cmsg) { cmsg.hidden = true; cmsg.textContent = ''; } }
      return;
    }
    if (e.target && e.target.id === 'skill-search') {
      ui.q = e.target.value;
      var lr = document.getElementById('list-region');
      if (lr) lr.innerHTML = listHTML();
    }
    if (e.target && e.target.id === 'terms-add') ui.termsDraft = e.target.value;
    if (e.target && e.target.id === 'terms-search') {
      ui.termsQ = e.target.value;
      ui.termsReveal = false;
      if (termsSearchTimer) clearTimeout(termsSearchTimer);
      /* 빠르게 타이핑해도 전체 목록(4,109장)을 매 글자마다 다시 그리지 않도록 120ms 디바운스(실시간 검색 유지) */
      termsSearchTimer = setTimeout(function () {
        termsSearchTimer = null;
        if (ui.termsQ !== (e && e.target && e.target.id === 'terms-search' ? e.target.value : ui.termsQ)) return;
        var treg = document.getElementById('terms-region');
        if (treg) treg.innerHTML = termsRegionHTML();
      }, 120);
    }
    if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-memo-input')) {
      ui.memoDraft = { id: route().id, i: +e.target.getAttribute('data-memo-input'), v: e.target.value };
    }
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

  window.addEventListener('resize', function () { if (ui.settingsOpen) positionSettingsPop(); });

  /* v2.61.0 — 단어장 플래시카드: 좌우 터치 스와이프로 이전/다음 카드 넘기기 */
  var tflashTouchStart = null;
  var tflashSwipeAt = 0;
  document.addEventListener('touchstart', function (e) {
    tflashTouchStart = null;
    if (!e.touches || e.touches.length !== 1) return;
    if (route().view !== 'terms' || ui.termsTab !== 'flash') return;
    var card = e.target && e.target.closest ? e.target.closest('#terms-flash-card') : null;
    if (!card) return;
    tflashTouchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (!tflashTouchStart) return;
    var st = tflashTouchStart; tflashTouchStart = null;
    var card = e.target && e.target.closest ? e.target.closest('#terms-flash-card') : null;
    if (!card || route().view !== 'terms' || ui.termsTab !== 'flash') return;
    var tt = e.changedTouches && e.changedTouches[0];
    if (!tt) return;
    var dx = tt.clientX - st.x, dy = tt.clientY - st.y;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      tflashSwipeAt = Date.now();
      termsFlashMove(dx < 0 ? 1 : -1);
    }
  }, { passive: true });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && videoModal) { e.preventDefault(); closeVideoModal(); return; }
    if (e.key === 'Escape' && AUTH && AUTH.ui && AUTH.ui.guestLock) { e.preventDefault(); if (AUTH.closeGuestLock) AUTH.closeGuestLock(); return; }
    if (e.key === 'Escape' && ui.settingsOpen) { e.preventDefault(); ui.settingsOpen = false; ui.settingsAnchor = null; rerender(); return; }
    /* v2.61.0 — 단어장 플래시카드: ←→ 키로 카드 이동 */
    if (route().view === 'terms' && ui.termsTab === 'flash' && !videoModal) {
      var ke = e.target;
      var inField = ke && (ke.tagName === 'INPUT' || ke.tagName === 'TEXTAREA' || ke.tagName === 'SELECT');
      if (!inField && e.key === 'ArrowRight') { e.preventDefault(); termsFlashMove(1); return; }
      if (!inField && e.key === 'ArrowLeft') { e.preventDefault(); termsFlashMove(-1); return; }
    }
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var t = e.target;
    if (t && t.getAttribute && t.getAttribute('data-act') === 'open') {
      e.preventDefault();
      location.hash = '#/s/' + t.getAttribute('data-id') + '/tasks';
      return;
    }
    /* v2.61.0 — 플래시카드(role=button)를 키보드로 뒤집기 */
    if (t && t.getAttribute && t.getAttribute('data-act') === 'terms-flash-flip' && route().view === 'terms') {
      e.preventDefault();
      if (t.click) t.click();
      return;
    }
    /* v1.2.3 — 뜻 가리기 ON 상태의 카드(role=button tr-main)를 키보드로도 펼치기/가리기 */
    if (t && t.getAttribute && t.getAttribute('data-act') === 'terms-row-reveal' && t.classList && t.classList.contains('tr-main')) {
      e.preventDefault();
      if (t.click) t.click();
    }
  });

  document.addEventListener('toggle', function (e) {
    var tt = e.target;
    if (tt && tt.id === 'hours-manual-fold') ui.hoursFoldOpen = !!tt.open;
    if (tt && tt.id === 'pace-set') ui.paceSetOpen = !!tt.open;
  }, true);

  /* 입학년월 · 졸업년월 입력/변경 즉시 자동 저장(별도 저장 버튼 없음) → 바로 실시간 카운터 시작 */
  document.addEventListener('change', function (e) {
    var pt = e.target;
    if (pt && (pt.id === 'pace-enroll' || pt.id === 'pace-grad')) paceInputsChanged();
    if (pt && pt.getAttribute && pt.getAttribute('data-wk-day') !== null) syncHoursWeekFromInput(pt);
  });

  window.addEventListener('ns-pwa-change', function () {
    if (route().view === 'install') rerender();
  });

  window.addEventListener('hashchange', function () {
    legacyHashRedirect(); /* v2.61.0 — 레거시 해시(#/vocab · #/tools · #/exam) 즉시 교체 */
    if (videoModal) closeVideoModal(); /* v2.0.1 — 화면 이동 시 열린 영상 팝업은 일시정지 후 닫기 */
    if (AUTH && AUTH.ui && AUTH.ui.guestLock) AUTH.ui.guestLock = null; /* v1.2.2 — 화면 이동 시 잠금 안내 닫기 */
    ui.simTab = 'lab'; try { sessionStorage.setItem('ns.simTab', 'lab'); } catch (e) {}
    var newHash = location.hash || '#/';
    var rn2 = route();
    if (!ui.exitConfirm) {
      if (osce && osce.case && osce.stage === 'sim' && rn2.view !== 'osce') {
        try { history.replaceState(null, '', '#/osce'); } catch (e) {}
        requestExit('osce', { hash: newHash }); return;
      }
      if (lpnSess.mock && !lpnSess.mock.submitted && rn2.view !== 'lpn') {
        try { history.replaceState(null, '', '#/lpn'); } catch (e) {}
        requestExit('lpn-mock', { hash: newHash }); return;
      }
      if (rnSess.mock && !rnSess.mock.submitted && rn2.view !== 'rn') {
        try { history.replaceState(null, '', '#/rn'); } catch (e) {}
        requestExit('rn-mock', { hash: newHash }); return;
      }
    }
    render();
  });

  var mq = window.matchMedia ? window.matchMedia('(min-width: 720px)') : null;
  function setWide() { if (mq && mq.matches) document.documentElement.setAttribute('data-wide', ''); else document.documentElement.removeAttribute('data-wide'); }
  if (mq) {
    if (mq.addEventListener) mq.addEventListener('change', setWide); else if (mq.addListener) mq.addListener(setWide);
  }
  setWide();

  /* 테스트용 최소 핸들 (화면에는 영향 없음) */
  window.NS_UI = { topToolsHTML: function (inline) { return topToolsHTML(!!inline); }, topNavHTML: function (active) { return topNavHTML(active || ''); } };
  /* ───────── v2.5.1 — PixiJS 2D 시뮬레이터(NS_SIM2D) ↔ 앱 브리지 ───────── */
  window.NS_APP_SIM = {
    skillId: function () { var r = route(); if (r.view === 'osce' && osce && osce.case) return osce.case.skill; return r.id || 0; },
    isOsce: function () { var r = route(); return !!(r.view === 'osce' && osce && osce.stage === 'sim' && osce.case); },
    remainSec: function () { return osceRemainSec(); },
    osceCase: function () { return osce ? osce.case : null; },
    boot: function (skillId, forceNew) {
      var r = route();
      var isO = (r.view === 'osce' && osce && osce.case && osce.stage === 'sim');
      var id = skillId || (isO ? osce.case.skill : r.id);
      if (!LAB[id] || !BY_ID[id]) return null;
      if (forceNew || !lab || lab.id !== id) resetLab(id);
      var oc = isO ? osce.case : null;
      var med = medOf(id);
      return {
        skillId: id, skillName: BY_ID[id].name, isOsce: isO,
        caseId: oc ? (oc.id + '|' + (oc.scenario && oc.scenario.id || '')) : '',
        labRef: lab, steps: cloneSteps(lab.steps), items: cloneSteps(lab.items), rxText: lab.rxText || '',
        med: med ? cloneSteps(med) : null, patient: oc ? cloneSteps(oc.patient) : null, vitals: oc ? cloneSteps(oc.vitals) : null,
        osceCase: oc ? { id: oc.id, complaint: oc.complaint, label: oc.label, rxFields: cloneSteps(oc.rxFields || null), fluid: cloneSteps(oc.fluid || null), emr: cloneSteps(oc.emr || null) } : null
      };
    },
    finishPractice: function (id, res) {
      var prev = store.get('lab.' + id, null) || {};
      var best = Math.max(typeof prev.best === 'number' ? prev.best : 0, res.pct);
      var bestTimeSec = prev.bestTimeSec != null ? prev.bestTimeSec : null;
      if (bestTimeSec == null || res.elapsed < bestTimeSec) bestTimeSec = res.elapsed;
      var rec = { best: best, last: res.pct, at: Date.now(), bestTimeSec: bestTimeSec, runs: (typeof prev.runs === 'number' ? prev.runs : 0) + 1, passCount: (typeof prev.passCount === 'number' ? prev.passCount : 0) + (res.pass ? 1 : 0) };
      store.set('lab.' + id, rec);
      markActivity();
      return rec;
    },
    finishOsce: function (payload) {
      if (!osce || !osce.case) return;
      /* osceFinish()가 읽는 lab 상태 형태로 채워 성적표를 산출한 뒤 성적표 화면으로 전환 */
      lab = { id: payload.id, errors: payload.errors || [], orderErrors: payload.orderErrors || [], hygCount: payload.hygCount || 0, hygCount_: 0, score: payload.score,
        steps: payload.steps || [], picks: payload.picks || {}, checklist: payload.checklist || [], log: payload.log || [], phase: 'done', done: true, total: (payload.steps || []).length,
        stepIdx: Math.max(0, (payload.steps || []).length - 1), startAt: payload.startAt, osce: true,
        /* v2.5.2 — 성적표 전환 뒤에도 NS_DEBUG.labInfo()가 오류 없이 읽히도록 최소 필드 유지 */
        tray: {}, wrong: {}, items: [], rxText: '', rxChecked: true, graded: false };
      osceFinish();
      render();
      window.scrollTo(0, 0);
    },
    osceFromLab: function (id) {
      osceStartSkill(id);
      if (location.hash === '#/osce') render(); else location.hash = '#/osce';
      window.scrollTo(0, 0);
    },
    goScenario: function () {
      ui.simTab = 'scenario'; try { sessionStorage.setItem('ns.simTab', 'scenario'); } catch (e) {}
      if (window.NS_SIM2D && window.NS_SIM2D.active()) window.NS_SIM2D.unmount();
      if (window.NS_IMSIM && window.NS_IMSIM.active && window.NS_IMSIM.active()) { try { window.NS_IMSIM.unmount(false); } catch (eIU) {} }
      if (window.NS_SCSIM && window.NS_SCSIM.active && window.NS_SCSIM.active()) { try { window.NS_SCSIM.unmount(false); } catch (eSU) {} }
      if (window.NS_IDSIM && window.NS_IDSIM.active && window.NS_IDSIM.active()) { try { window.NS_IDSIM.unmount(false); } catch (eIU5) {} }
      if (window.NS_POSIM && window.NS_POSIM.active && window.NS_POSIM.active()) { try { window.NS_POSIM.unmount(false); } catch (ePU5) {} }
      if (window.NS_VSSIM && window.NS_VSSIM.active && window.NS_VSSIM.active()) { try { window.NS_VSSIM.unmount(false); } catch (eVS5) {} }
      if (window.NS_BTSIM && window.NS_BTSIM.active && window.NS_BTSIM.active()) { try { window.NS_BTSIM.unmount(false); } catch (eBT5) {} }
      if (window.NS_NGSIM && window.NS_NGSIM.active && window.NS_NGSIM.active()) { try { window.NS_NGSIM.unmount(false); } catch (eNG5) {} }
      if (window.NS_STCSIM && window.NS_STCSIM.active && window.NS_STCSIM.active()) { try { window.NS_STCSIM.unmount(false); } catch (eSTC5) {} }
      if (window.NS_FCSIM && window.NS_FCSIM.active && window.NS_FCSIM.active()) { try { window.NS_FCSIM.unmount(false); } catch (eFC5) {} }
      if (window.NS_ENSIM && window.NS_ENSIM.active && window.NS_ENSIM.active()) { try { window.NS_ENSIM.unmount(false); } catch (eEN5) {} }
      if (window.NS_PREOPSIM && window.NS_PREOPSIM.active && window.NS_PREOPSIM.active()) { try { window.NS_PREOPSIM.unmount(false); } catch (ePR5) {} }
      if (window.NS_POSTOPSIM && window.NS_POSTOPSIM.active && window.NS_POSTOPSIM.active()) { try { window.NS_POSTOPSIM.unmount(false); } catch (ePO5) {} }
      if (window.NS_ADMSIM && window.NS_ADMSIM.active && window.NS_ADMSIM.active()) { try { window.NS_ADMSIM.unmount(false); } catch (eAD5) {} }
      if (window.NS_PPESIM && window.NS_PPESIM.active && window.NS_PPESIM.active()) { try { window.NS_PPESIM.unmount(false); } catch (ePP5) {} }
      if (window.NS_EKGSIM && window.NS_EKGSIM.active && window.NS_EKGSIM.active()) { try { window.NS_EKGSIM.unmount(false); } catch (eEK5) {} }
      if (window.NS_ETSSIM && window.NS_ETSSIM.active && window.NS_ETSSIM.active()) { try { window.NS_ETSSIM.unmount(false); } catch (eETS5) {} }
      if (window.NS_TRACHSIM && window.NS_TRACHSIM.active && window.NS_TRACHSIM.active()) { try { window.NS_TRACHSIM.unmount(false); } catch (eTrach5) {} }
      if (window.NS_CPRSIM && window.NS_CPRSIM.active && window.NS_CPRSIM.active()) { try { window.NS_CPRSIM.unmount(false); } catch (eCpr5) {} }
      if (window.NS_ECGSIM && window.NS_ECGSIM.active && window.NS_ECGSIM.active()) { try { window.NS_ECGSIM.unmount(false); } catch (eEcg5) {} }
      if (window.NS_BSTSIM && window.NS_BSTSIM.active && window.NS_BSTSIM.active()) { try { window.NS_BSTSIM.unmount(false); } catch (eBst5) {} }
      if (window.NS_WNDSIM && window.NS_WNDSIM.active && window.NS_WNDSIM.active()) { try { window.NS_WNDSIM.unmount(false); } catch (eWND5) {} }
      if (window.NS_LTSIM && window.NS_LTSIM.active && window.NS_LTSIM.active()) { try { window.NS_LTSIM.unmount(false); } catch (eLT5) {} }
      if (window.NS_CVCSIM && window.NS_CVCSIM.active && window.NS_CVCSIM.active()) { try { window.NS_CVCSIM.unmount(false); } catch (eCVC5) {} }
      if (window.NS_CTSIM && window.NS_CTSIM.active && window.NS_CTSIM.active()) { try { window.NS_CTSIM.unmount(false); } catch (eCT5) {} }
      if (window.NS_FHRSIM && window.NS_FHRSIM.active && window.NS_FHRSIM.active()) { try { window.NS_FHRSIM.unmount(false); } catch (eFHR5) {} }
      if (window.NS_NBSIM && window.NS_NBSIM.active && window.NS_NBSIM.active()) { try { window.NS_NBSIM.unmount(false); } catch (eNB5) {} }
      if (window.NS_TCPRSIM && window.NS_TCPRSIM.active && window.NS_TCPRSIM.active()) { try { window.NS_TCPRSIM.unmount(false); } catch (eTCPR5) {} }
      if (window.NS_PIVSIM && window.NS_PIVSIM.active && window.NS_PIVSIM.active()) { try { window.NS_PIVSIM.unmount(false); } catch (ePIV5) {} }
      rerender();
      window.scrollTo(0, 0);
    },
    exit: function (force) {
      var r = route();
      /* v2.6.4 — 06번 시뮬레이터가 자체 확인 모달(또는 성적표 [확인 · 나가기])을 통과해 확정한 OSCE 나가기(force=true):
         앱 확인 모달을 다시 띄우지 않고 OSCE 세션을 정리한 뒤 OSCE 목록(#/osce)으로 즉시 복귀한다.
         (requestExit('osce')가 render()를 불러 osce.stage==='sim' 상태의 06번을 1/11로 재시작시키던 버그) */
      if (force === true && r.view === 'osce') { window.NS_APP_SIM.exitOsce('#/osce'); return; }
      if (r.view === 'osce' && osce && osce.stage === 'sim') { requestExit('osce', {}); return; }
      location.hash = '#/s/' + (r.id || '') + '/tasks';
    },
    /* v2.6.4 — OSCE 세션 완전 종료(앱 확인 모달 없음). confirmExitAction('osce')와 동일하게 정리:
       ui.exitConfirm 해제 · 시뮬레이터 언마운트 · osce=null(OSCE 초기 목록) · __IV2_SESSION 폐기 · data-ivsim/data-sim2d 제거 → render() */
    exitOsce: function (nextHash) {
      ui.exitConfirm = null;
      if (window.NS_IVSIM && window.NS_IVSIM.active && window.NS_IVSIM.active()) { try { window.NS_IVSIM.unmount(false); } catch (eU) {} }
      if (window.NS_IMSIM && window.NS_IMSIM.active && window.NS_IMSIM.active()) { try { window.NS_IMSIM.unmount(false); } catch (eIU) {} }
      if (window.NS_SCSIM && window.NS_SCSIM.active && window.NS_SCSIM.active()) { try { window.NS_SCSIM.unmount(false); } catch (eScU) {} }
      if (window.NS_IDSIM && window.NS_IDSIM.active && window.NS_IDSIM.active()) { try { window.NS_IDSIM.unmount(false); } catch (eIdU) {} }
      if (window.NS_POSIM && window.NS_POSIM.active && window.NS_POSIM.active()) { try { window.NS_POSIM.unmount(false); } catch (ePoU) {} }
      if (window.NS_VSSIM && window.NS_VSSIM.active && window.NS_VSSIM.active()) { try { window.NS_VSSIM.unmount(false); } catch (eVsU2) {} }
      if (window.NS_BTSIM && window.NS_BTSIM.active && window.NS_BTSIM.active()) { try { window.NS_BTSIM.unmount(false); } catch (eBtU2) {} }
      if (window.NS_NGSIM && window.NS_NGSIM.active && window.NS_NGSIM.active()) { try { window.NS_NGSIM.unmount(false); } catch (eNgU2) {} }
      if (window.NS_STCSIM && window.NS_STCSIM.active && window.NS_STCSIM.active()) { try { window.NS_STCSIM.unmount(false); } catch (eStcU2) {} }
      if (window.NS_FCSIM && window.NS_FCSIM.active && window.NS_FCSIM.active()) { try { window.NS_FCSIM.unmount(false); } catch (eFcU2) {} }
      if (window.NS_ENSIM && window.NS_ENSIM.active && window.NS_ENSIM.active()) { try { window.NS_ENSIM.unmount(false); } catch (eEnU2) {} }
      if (window.NS_PREOPSIM && window.NS_PREOPSIM.active && window.NS_PREOPSIM.active()) { try { window.NS_PREOPSIM.unmount(false); } catch (ePrU2) {} }
      if (window.NS_POSTOPSIM && window.NS_POSTOPSIM.active && window.NS_POSTOPSIM.active()) { try { window.NS_POSTOPSIM.unmount(false); } catch (ePoU2) {} }
      if (window.NS_ADMSIM && window.NS_ADMSIM.active && window.NS_ADMSIM.active()) { try { window.NS_ADMSIM.unmount(false); } catch (eAdU2) {} }
      if (window.NS_PPESIM && window.NS_PPESIM.active && window.NS_PPESIM.active()) { try { window.NS_PPESIM.unmount(false); } catch (ePpU2) {} }
      if (window.NS_EKGSIM && window.NS_EKGSIM.active && window.NS_EKGSIM.active()) { try { window.NS_EKGSIM.unmount(false); } catch (eEkU2) {} }
      if (window.NS_O2SIM && window.NS_O2SIM.active && window.NS_O2SIM.active()) { try { window.NS_O2SIM.unmount(false); } catch (eO2U2) {} }
      if (window.NS_ETSSIM && window.NS_ETSSIM.active && window.NS_ETSSIM.active()) { try { window.NS_ETSSIM.unmount(false); } catch (eEtsU2) {} }
      if (window.NS_TRACHSIM && window.NS_TRACHSIM.active && window.NS_TRACHSIM.active()) { try { window.NS_TRACHSIM.unmount(false); } catch (eTrachU2) {} }
      if (window.NS_CPRSIM && window.NS_CPRSIM.active && window.NS_CPRSIM.active()) { try { window.NS_CPRSIM.unmount(false); } catch (eCprU2) {} }
      if (window.NS_ECGSIM && window.NS_ECGSIM.active && window.NS_ECGSIM.active()) { try { window.NS_ECGSIM.unmount(false); } catch (eEcgU2) {} }
      if (window.NS_BSTSIM && window.NS_BSTSIM.active && window.NS_BSTSIM.active()) { try { window.NS_BSTSIM.unmount(false); } catch (eBstU2) {} }
      if (window.NS_WNDSIM && window.NS_WNDSIM.active && window.NS_WNDSIM.active()) { try { window.NS_WNDSIM.unmount(false); } catch (eWndU2) {} }
      if (window.NS_LTSIM && window.NS_LTSIM.active && window.NS_LTSIM.active()) { try { window.NS_LTSIM.unmount(false); } catch (eLtU2) {} }
      if (window.NS_CVCSIM && window.NS_CVCSIM.active && window.NS_CVCSIM.active()) { try { window.NS_CVCSIM.unmount(false); } catch (eCvcU2) {} }
      if (window.NS_CTSIM && window.NS_CTSIM.active && window.NS_CTSIM.active()) { try { window.NS_CTSIM.unmount(false); } catch (eCtU2) {} }
      if (window.NS_FHRSIM && window.NS_FHRSIM.active && window.NS_FHRSIM.active()) { try { window.NS_FHRSIM.unmount(false); } catch (eFhrU2) {} }
      if (window.NS_NBSIM && window.NS_NBSIM.active && window.NS_NBSIM.active()) { try { window.NS_NBSIM.unmount(false); } catch (eNbU2) {} }
      if (window.NS_TCPRSIM && window.NS_TCPRSIM.active && window.NS_TCPRSIM.active()) { try { window.NS_TCPRSIM.unmount(false); } catch (eTcprU2) {} }
      if (window.NS_PIVSIM && window.NS_PIVSIM.active && window.NS_PIVSIM.active()) { try { window.NS_PIVSIM.unmount(false); } catch (ePivU2) {} }
      resetOngoingExam('osce');
      window.__IV2_SESSION = null; window.__IM2_SESSION = null; window.__SC2_SESSION = null; window.__ID2_SESSION = null; window.__PO2_SESSION = null; window.__VS2_SESSION = null; window.__BT2_SESSION = null; window.__NG2_SESSION = null; window.__STC2_SESSION = null; window.__FC2_SESSION = null; window.__EN2_SESSION = null; window.__PREOP2_SESSION = null; window.__POSTOP2_SESSION = null; window.__ADM2_SESSION = null; window.__PPE2_SESSION = null; window.__EKG2_SESSION = null; window.__O2SIM_SESSION = null; window.__ETSSIM_SESSION = null; window.__TRACHSIM_SESSION = null; window.__CPRSIM_SESSION = null; window.__ECGSIM_SESSION = null; window.__BSTSIM_SESSION = null; window.__WNDSIM_SESSION = null; window.__LTSIM_SESSION = null; window.__CVCSIM_SESSION = null; window.__CTSIM_SESSION = null; window.__FHRSIM_SESSION = null; window.__NBSIM_SESSION = null; window.__TCPRSIM_SESSION = null; window.__PIVSIM_SESSION = null;
      try { document.documentElement.removeAttribute('data-ivsim'); document.documentElement.removeAttribute('data-imsim'); document.documentElement.removeAttribute('data-scsim'); document.documentElement.removeAttribute('data-idsim'); document.documentElement.removeAttribute('data-posim'); document.documentElement.removeAttribute('data-vssim'); document.documentElement.removeAttribute('data-btsim'); document.documentElement.removeAttribute('data-ngsim'); document.documentElement.removeAttribute('data-stcsim'); document.documentElement.removeAttribute('data-fcsim'); document.documentElement.removeAttribute('data-ensim'); document.documentElement.removeAttribute('data-preopsim'); document.documentElement.removeAttribute('data-postopsim'); document.documentElement.removeAttribute('data-admsim'); document.documentElement.removeAttribute('data-ppesim'); document.documentElement.removeAttribute('data-ekgsim'); document.documentElement.removeAttribute('data-o2sim'); document.documentElement.removeAttribute('data-etssim'); document.documentElement.removeAttribute('data-trachsim'); document.documentElement.removeAttribute('data-cprsim'); document.documentElement.removeAttribute('data-ecgsim'); document.documentElement.removeAttribute('data-bstsim'); document.documentElement.removeAttribute('data-wndsim'); document.documentElement.removeAttribute('data-ltsim'); document.documentElement.removeAttribute('data-cvcsim'); document.documentElement.removeAttribute('data-ctsim'); document.documentElement.removeAttribute('data-fhrsim'); document.documentElement.removeAttribute('data-nbsim'); document.documentElement.removeAttribute('data-tcprsim'); document.documentElement.removeAttribute('data-pivsim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
      var target = (typeof nextHash === 'string' && nextHash) ? nextHash : '#/osce';
      lastKey = '';
      if ((location.hash || '#/') !== target) {
        try { location.replace(target); } catch (e1) { try { location.hash = target; } catch (e2) {} }
      }
      render();
      window.scrollTo(0, 0);
      return true;
    }
  };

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
    ttsInfo: function () { var a = tts.audioEl; return { supported: tts.supported, hasAudio: tts.hasAudio, mode: tts.mode, hasAudioEl: !!a, audioSrc: a ? (a.src || '') : '', idx: tts.idx, auto: tts.auto, speaking: tts.speaking, gap: tts.gap, skId: tts.skId, msg: tts.msg, plays: ((store.get('tts.stats', null) || {}).plays) || 0, audioCreates: tts.audioCreates, audioPaused: a ? !!a.paused : null, audioTime: a ? (+a.currentTime || 0) : null, audioDuration: a && isFinite(a.duration) && a.duration > 0 ? a.duration : null, audioEnded: a ? !!a.ended : null, audioReady: a ? (a.readyState || 0) : null }; },
    memoInfo: function (id) { return readMemos(id || (route().id || 0)); },
    labJump: function (i) {
      if (window.NS_BTSIM && window.NS_BTSIM.active && window.NS_BTSIM.active()) { window.NS_BTSIM.jump(i); return; }
      if (window.NS_NGSIM && window.NS_NGSIM.active && window.NS_NGSIM.active()) { window.NS_NGSIM.jump(i); return; }
      if (window.NS_STCSIM && window.NS_STCSIM.active && window.NS_STCSIM.active()) { window.NS_STCSIM.jump(i); return; }
      if (window.NS_FCSIM && window.NS_FCSIM.active && window.NS_FCSIM.active()) { window.NS_FCSIM.jump(i); return; }
      if (window.NS_ENSIM && window.NS_ENSIM.active && window.NS_ENSIM.active()) { window.NS_ENSIM.jump(i); return; }
      if (window.NS_PREOPSIM && window.NS_PREOPSIM.active && window.NS_PREOPSIM.active()) { window.NS_PREOPSIM.jump(i); return; }
      if (window.NS_POSTOPSIM && window.NS_POSTOPSIM.active && window.NS_POSTOPSIM.active()) { window.NS_POSTOPSIM.jump(i); return; }
      if (window.NS_ADMSIM && window.NS_ADMSIM.active && window.NS_ADMSIM.active()) { window.NS_ADMSIM.jump(i); return; }
      if (window.NS_PPESIM && window.NS_PPESIM.active && window.NS_PPESIM.active()) { window.NS_PPESIM.jump(i); return; }
      if (window.NS_EKGSIM && window.NS_EKGSIM.active && window.NS_EKGSIM.active()) { window.NS_EKGSIM.jump(i); return; }
      if (window.NS_O2SIM && window.NS_O2SIM.active && window.NS_O2SIM.active()) { window.NS_O2SIM.jump(i); return; }
      if (window.NS_ETSSIM && window.NS_ETSSIM.active && window.NS_ETSSIM.active()) { window.NS_ETSSIM.jump(i); return; }
      if (window.NS_TRACHSIM && window.NS_TRACHSIM.active && window.NS_TRACHSIM.active()) { window.NS_TRACHSIM.jump(i); return; }
      if (window.NS_CPRSIM && window.NS_CPRSIM.active && window.NS_CPRSIM.active()) { window.NS_CPRSIM.jump(i); return; }
      if (window.NS_ECGSIM && window.NS_ECGSIM.active && window.NS_ECGSIM.active()) { window.NS_ECGSIM.jump(i); return; }
      if (window.NS_BSTSIM && window.NS_BSTSIM.active && window.NS_BSTSIM.active()) { window.NS_BSTSIM.jump(i); return; }
      if (window.NS_WNDSIM && window.NS_WNDSIM.active && window.NS_WNDSIM.active()) { window.NS_WNDSIM.jump(i); return; }
      if (window.NS_LTSIM && window.NS_LTSIM.active && window.NS_LTSIM.active()) { window.NS_LTSIM.jump(i); return; }
      if (window.NS_CVCSIM && window.NS_CVCSIM.active && window.NS_CVCSIM.active()) { window.NS_CVCSIM.jump(i); return; }
      if (window.NS_CTSIM && window.NS_CTSIM.active && window.NS_CTSIM.active()) { window.NS_CTSIM.jump(i); return; }
      if (window.NS_FHRSIM && window.NS_FHRSIM.active && window.NS_FHRSIM.active()) { window.NS_FHRSIM.jump(i); return; }
      if (window.NS_NBSIM && window.NS_NBSIM.active && window.NS_NBSIM.active()) { window.NS_NBSIM.jump(i); return; }
      if (window.NS_TCPRSIM && window.NS_TCPRSIM.active && window.NS_TCPRSIM.active()) { window.NS_TCPRSIM.jump(i); return; }
      if (window.NS_PIVSIM && window.NS_PIVSIM.active && window.NS_PIVSIM.active()) { window.NS_PIVSIM.jump(i); return; }
      if (window.NS_VSSIM && window.NS_VSSIM.active && window.NS_VSSIM.active()) { window.NS_VSSIM.jump(i); return; }
      if (window.NS_POSIM && window.NS_POSIM.active && window.NS_POSIM.active()) { window.NS_POSIM.jump(i); return; }
      if (window.NS_IDSIM && window.NS_IDSIM.active && window.NS_IDSIM.active()) { window.NS_IDSIM.jump(i); return; }
      if (window.NS_SCSIM && window.NS_SCSIM.active && window.NS_SCSIM.active()) { window.NS_SCSIM.jump(i); return; }
      if (window.NS_IMSIM && window.NS_IMSIM.active && window.NS_IMSIM.active()) { window.NS_IMSIM.jump(i); return; }
      if (window.NS_IVSIM && window.NS_IVSIM.active && window.NS_IVSIM.active()) { window.NS_IVSIM.jump(i); return; }
      if (window.NS_SIM2D && window.NS_SIM2D.active()) { window.NS_SIM2D.jump(i); return; }
      if (!lab) return;
      lab.phase = 'run'; lab.stepIdx = Math.max(0, Math.min(lab.steps.length - 1, i));
      labEnterStep(); lab.msg = ''; lab.msgKind = 'info';
      render();
    },
    labInfo: function () {
      if (window.NS_BTSIM && window.NS_BTSIM.active && window.NS_BTSIM.active()) return window.NS_BTSIM.debugInfo();
      if (window.NS_NGSIM && window.NS_NGSIM.active && window.NS_NGSIM.active()) return window.NS_NGSIM.debugInfo();
      if (window.NS_STCSIM && window.NS_STCSIM.active && window.NS_STCSIM.active()) return window.NS_STCSIM.debugInfo();
      if (window.NS_FCSIM && window.NS_FCSIM.active && window.NS_FCSIM.active()) return window.NS_FCSIM.debugInfo();
      if (window.NS_ENSIM && window.NS_ENSIM.active && window.NS_ENSIM.active()) return window.NS_ENSIM.debugInfo();
      if (window.NS_PREOPSIM && window.NS_PREOPSIM.active && window.NS_PREOPSIM.active()) return window.NS_PREOPSIM.debugInfo();
      if (window.NS_POSTOPSIM && window.NS_POSTOPSIM.active && window.NS_POSTOPSIM.active()) return window.NS_POSTOPSIM.debugInfo();
      if (window.NS_ADMSIM && window.NS_ADMSIM.active && window.NS_ADMSIM.active()) return window.NS_ADMSIM.debugInfo();
      if (window.NS_PPESIM && window.NS_PPESIM.active && window.NS_PPESIM.active()) return window.NS_PPESIM.debugInfo();
      if (window.NS_EKGSIM && window.NS_EKGSIM.active && window.NS_EKGSIM.active()) return window.NS_EKGSIM.debugInfo();
      if (window.NS_O2SIM && window.NS_O2SIM.active && window.NS_O2SIM.active()) return window.NS_O2SIM.debugInfo();
      if (window.NS_ETSSIM && window.NS_ETSSIM.active && window.NS_ETSSIM.active()) return window.NS_ETSSIM.debugInfo();
      if (window.NS_TRACHSIM && window.NS_TRACHSIM.active && window.NS_TRACHSIM.active()) return window.NS_TRACHSIM.debugInfo();
      if (window.NS_CPRSIM && window.NS_CPRSIM.active && window.NS_CPRSIM.active()) return window.NS_CPRSIM.debugInfo();
      if (window.NS_ECGSIM && window.NS_ECGSIM.active && window.NS_ECGSIM.active()) return window.NS_ECGSIM.debugInfo();
      if (window.NS_BSTSIM && window.NS_BSTSIM.active && window.NS_BSTSIM.active()) return window.NS_BSTSIM.debugInfo();
      if (window.NS_WNDSIM && window.NS_WNDSIM.active && window.NS_WNDSIM.active()) return window.NS_WNDSIM.debugInfo();
      if (window.NS_LTSIM && window.NS_LTSIM.active && window.NS_LTSIM.active()) return window.NS_LTSIM.debugInfo();
      if (window.NS_CVCSIM && window.NS_CVCSIM.active && window.NS_CVCSIM.active()) return window.NS_CVCSIM.debugInfo();
      if (window.NS_CTSIM && window.NS_CTSIM.active && window.NS_CTSIM.active()) return window.NS_CTSIM.debugInfo();
      if (window.NS_FHRSIM && window.NS_FHRSIM.active && window.NS_FHRSIM.active()) return window.NS_FHRSIM.debugInfo();
      if (window.NS_NBSIM && window.NS_NBSIM.active && window.NS_NBSIM.active()) return window.NS_NBSIM.debugInfo();
      if (window.NS_TCPRSIM && window.NS_TCPRSIM.active && window.NS_TCPRSIM.active()) return window.NS_TCPRSIM.debugInfo();
      if (window.NS_PIVSIM && window.NS_PIVSIM.active && window.NS_PIVSIM.active()) return window.NS_PIVSIM.debugInfo();
      if (window.NS_VSSIM && window.NS_VSSIM.active && window.NS_VSSIM.active()) return window.NS_VSSIM.debugInfo();
      if (window.NS_POSIM && window.NS_POSIM.active && window.NS_POSIM.active()) return window.NS_POSIM.debugInfo();
      if (window.NS_IDSIM && window.NS_IDSIM.active && window.NS_IDSIM.active()) return window.NS_IDSIM.debugInfo();
      if (window.NS_SCSIM && window.NS_SCSIM.active && window.NS_SCSIM.active()) return window.NS_SCSIM.debugInfo();
      if (window.NS_IMSIM && window.NS_IMSIM.active && window.NS_IMSIM.active()) return window.NS_IMSIM.debugInfo();
      if (window.NS_IVSIM && window.NS_IVSIM.active && window.NS_IVSIM.active()) return window.NS_IVSIM.debugInfo();
      if (window.NS_SIM2D && window.NS_SIM2D.active()) return window.NS_SIM2D.debugInfo();
      return lab ? {
        id: lab.id, phase: lab.phase, stepIdx: lab.stepIdx, total: lab.total, score: lab.score, graded: lab.graded, done: lab.done,
        osce: !!lab.osce, rxText: lab.rxText || '', patient: lab.oscePatient || null,
        tray: Object.keys(lab.tray).filter(function (k) { return lab.tray[k]; }).map(Number),
        wrong: Object.keys(lab.wrong).map(Number),
        errors: lab.errors.slice(), result: lab.result,
        items: lab.items.map(function (x) { return { name: x.name, ok: x.ok }; }),
        hygiene: lab.hygiene, hygCount: lab.hygCount, hygOpen: lab.hygOpen, hygPhase: lab.hygPhase, hygProg: lab.hygProg, hygStep: lab.hygStep || 0, hygDoneSteps: lab.hygDoneSteps || [],
        hygOrder: (lab.hygOrder || []).slice(), orderErrors: (lab.orderErrors || []).slice(), hygOrderErrors: (lab.orderErrors || []).length, hygWrongN: lab.hygWrongN || 0,
        rxChecked: lab.rxChecked, rxOpen: lab.rxOpen, fluidOpen: lab.fluidOpen,
        drawer: ui.labDrawer || null,
        checklist: lab.checklist.map(function (c) { return { k: c.k, t: c.t, s: c.state }; }),
        log: lab.log.slice(),
        steps: lab.steps.map(function (st) { return { type: st.type, tag: st.tag || '', q: st.q || '', answer: st.answer, emergency: !!st.emergency, scenarioKind: st.scenarioKind || '', scenarioBanner: st.scenarioBanner || st.emergency || '', opts: (st.opts || []).map(function (o) { return { t: o.t, ok: !!o.ok }; }), stages: (st.stages || []).map(function (x) { return { kind: x.kind || 'zones', cmMin: (x.cmMin != null ? x.cmMin : null), cmMax: (x.cmMax != null ? x.cmMax : null), zones: (x.zones || []).map(function (z) { return !!z.ok; }) }; }), v120: !!st.v120, variant: st.variant || '', target: st.target || null, scaleMax: st.scaleMax || null, rate: st.rate || null, min: (st.min != null ? st.min : null), max: (st.max != null ? st.max : null), step: (st.step != null ? st.step : null), unit: st.unit || '', sys: (st.sys != null ? st.sys : null), dia: (st.dia != null ? st.dia : null), angMin: (st.angMin != null ? st.angMin : null), angMax: (st.angMax != null ? st.angMax : null), depMin: (st.depMin != null ? st.depMin : null), depMax: (st.depMax != null ? st.depMax : null), stagesN: (st.stages ? st.stages.length : 0) }; }),
        cur: (function () { var st = curStep(); return st ? { type: st.type, tag: st.tag || '', q: st.q || '', answer: st.answer, emergency: !!st.emergency, scenarioKind: st.scenarioKind || '', scenarioBanner: st.scenarioBanner || st.emergency || '', opts: (st.opts || []).map(function (o) { return { t: o.t, ok: !!o.ok }; }), stages: (st.stages || []).map(function (x) { return { kind: x.kind || 'zones', cmMin: (x.cmMin != null ? x.cmMin : null), cmMax: (x.cmMax != null ? x.cmMax : null), zones: (x.zones || []).map(function (z) { return !!z.ok; }) }; }), v120: !!st.v120, variant: st.variant || '', target: st.target || null, scaleMax: st.scaleMax || null, rate: st.rate || null, min: (st.min != null ? st.min : null), max: (st.max != null ? st.max : null), step: (st.step != null ? st.step : null), unit: st.unit || '', sys: (st.sys != null ? st.sys : null), dia: (st.dia != null ? st.dia : null), angMin: (st.angMin != null ? st.angMin : null), angMax: (st.angMax != null ? st.angMax : null), depMin: (st.depMin != null ? st.depMin : null), depMax: (st.depMax != null ? st.depMax : null), stagesN: (st.stages ? st.stages.length : 0) } : null; })(),
        picks: Object.assign({}, lab.picks || {}), scenario: (osce && osce.case && osce.case.scenario) || null,
        gfx: (function () { var g = lab.gfx || {}; return { stage: g.stage || 0, note: g.note || '', ok: g.ok, val: g.val || 0, phase: g.phase || '', angle: g.angle, depth: g.depth, sliderVal: g.sliderVal, opened: (g.opened || []).slice(), sel: g.sel || null, sorted: Object.assign({}, g.sorted || {}), cov: g.cov || 0, maxR: g.maxR || 0, points: (g.points || []).length, cprCount: g.cprCount || 0, cprBpm: g.cprBpm || 0, cprDepth: g.cprDepth || 0, cprWarned: !!g.cprWarned }; })(),
        simDlg: lab.simDlg ? { uid: lab.simDlg.uid, who: lab.simDlg.who, say: lab.simDlg.say, answered: !!lab.simDlg.answered, ok: lab.simDlg.ok, pick: lab.simDlg.pick, opts: lab.simDlg.opts.map(function (o) { return { t: o.t, ok: !!o.ok }; }), fb: lab.simDlg.fb || '', react: lab.simDlg.react || '' } : null,
        simTrayUsed: Object.keys(lab.simTrayUsed || {}), simIdDone: Object.assign({}, lab.simIdDone || {}), hygAfter: !!lab.hygAfter
      } : null;
    },
    osceInfo: function () {
      return {
        active: !!osce, stage: osce ? osce.stage : null, chartOpen: !!(osce && osce.chartOpen),
        limitSec: osce ? osce.limitSec : null, remainSec: osce ? osceRemainSec() : null,
        case: osce ? osce.case : null, report: osce ? osce.report : null,
        saved: store.get('osce', null),
        templateCount: OS ? OS.count : 0,
        scenarioCount: OS && OS.scenarioCount ? OS.scenarioCount : 0,
        scenarioCounts: (function () { var o = {}; if (OS && OS.scenarioCountForSkill) ALL.forEach(function (s) { o[s.id] = OS.scenarioCountForSkill(s.id); }); return o; })(),
        skillCounts: (function () { var o = {}; if (OS) ALL.forEach(function (s) { o[s.id] = OS.countForSkill(s.id); }); return o; })(),
        eventCount: OS && OS.eventCount ? OS.eventCount : 0,
        commonEventCount: OS && OS.commonEventCount ? OS.commonEventCount : 0,
        poolCount: OS && OS.v120PoolCount ? OS.v120PoolCount() : 0,
        poolCounts: OS && OS.v120PoolCounts ? OS.v120PoolCounts() : {},
        history: (OS && OS.v120History) ? OS.v120History() : null
      };
    },
    osceStart: function (skillId, arc) { osceStartSkill(skillId, arc ? { forceArc: arc } : null); render(); window.scrollTo(0, 0); },
    osceFinish: function () { if (osce && lab) { if (!osce.startAt) osce.startAt = Date.now() - 1000; osceFinish(); render(); window.scrollTo(0, 0); } },
    termsInfo: function () {
      var all = allTerms(); var srs = readSRS();
      var subj = ui.termsSubject || 'all', mode = ui.termsMode === 'all' ? 'all' : 'due', tq0 = ui.termsQ || '';
      var sc0 = termScope(subj);
      var tcounts = termSubjectCounts(all);
      var qz = ui.termsQuiz;
      return { total: all.length, custom: all.filter(function (c) { return c.custom; }).length, due: all.filter(function (c) { return isTermDue(c.id); }).length, learned: Object.keys(srs).length, reveal: !!ui.termsReveal, filter: ui.termsFilter, mode: mode, subject: subj, q: tq0, scope: sc0.filter(function (c) { return termMatches(c, tq0); }).length, scopeTotal: sc0.length, dueScope: sc0.filter(function (c) { return isTermDue(c.id); }).length, queue: termQueue(subj, mode, tq0).length, counts: tcounts, subjects: TERM_SUBJECTS.map(function (x) { return { id: x.id, name: x.name, count: tcounts[x.id] || 0 } }), listAll: true, listLimit: 0, listOpen: false, srs: srs,
        domRows: (function () { var w = document.getElementById('terms-list-wrap'); return w ? w.querySelectorAll('.term-row').length : 0; })(),
        progressive: true, pageSize: TERMS_PAGE_SIZE,
        listRendered: termsListState ? termsListState.rendered : 0, listTotal: termsListState ? termsListState.list.length : 0,
        listHasMore: !!(termsListState && termsListState.hasMore), listObserver: !!termsListObserver,
        speech: { unlocked: !!termSpeech.unlocked, synth: !!(window.speechSynthesis && window.SpeechSynthesisUtterance), voices: termSpeech.voices.length },
        tab: ui.termsTab || 'list', sort: ui.termsSort || 'default', sortOpen: !!ui.termsSortOpen, hideMean: !!ui.termsHideMean, listFilter: ui.termsListFilter || 'all',
        wrongIds: termWrongIds(), wrongCount: termWrongIds().length, scopeWrong: sc0.filter(function (c) { return !!termWrongSet()[c.id]; }).length,
        masteryPct: termMasteryPct(sc0, srs), lastSpoken: ui.termsLastSpoken || null,
        quiz: qz && qz.subject === subj ? { idx: qz.idx, total: qz.items ? qz.items.length : 0, done: !!qz.done, correct: qz.correct, wrongIds: qz.wrongIds.slice(), error: qz.error || '',
          wrongOnly: !!qz.wrongOnly,
          cur: (qz.items && qz.items[qz.idx] && !qz.done) ? { id: qz.items[qz.idx].id, type: qz.items[qz.idx].type, prompt: qz.items[qz.idx].prompt, en: qz.items[qz.idx].en, mean: qz.items[qz.idx].mean, opts: qz.items[qz.idx].opts.map(function (o) { return { t: o.t, ok: !!o.ok }; }), ansIdx: qz.items[qz.idx].ansIdx, pick: qz.items[qz.idx].pick } : null,
          items: qz.items ? qz.items.map(function (it) { return { id: it.id, type: it.type, prompt: it.prompt, en: it.en, mean: it.mean, term: it.term, opts: it.opts.map(function (o) { return o.t; }), ans: it.opts[it.ansIdx] ? it.opts[it.ansIdx].t : '', pick: it.pick }; }) : [] } : null,
        quizPool: sc0.filter(termQuizEligible).length,
        revealedIds: Object.keys(ui.termsRevealed || {}),
        termsV120Added: window.NS_TERMS_V120_ADDED || 0 };
    },
    termParts: function (t) { var p = parseTermTitle(t); return { en: p.en, ko: p.ko }; },
    termsListMore: function (n) { return termsRenderMore(n || TERMS_PAGE_SIZE); },
    termsListMoreAll: function () { var guard = 0; while (termsListState && termsListState.hasMore && guard < 600) { termsRenderMore(500); guard++; } return termsListState ? termsListState.rendered : 0; },
    termAudit: function () {
      /* 기본 제공 4,109장(내 카드 제외) 전수 감사 */
      var all = allTerms().filter(function (c) { return !c.custom; });
      var noEn = [], badEn = [], noKo = [], badKo = [];
      var bySub = {};
      all.forEach(function (c) {
        var p = parseTermTitle(c.t), mean = termKoMean(c);
        if (!p.en) noEn.push(c.id); else if (!termHasEn(p.en) || termHasKo(p.en)) badEn.push(c.id);
        if (!mean) noKo.push(c.id); else if (!termHasKo(mean)) badKo.push(c.id);
      });
      TERM_SUBJECTS.forEach(function (s) {
        if (s.id === 'all' || s.id === 'custom') return;
        var sc = termScope(s.id);
        bySub[s.id] = { total: sc.length, quizPool: sc.filter(termQuizEligible).length };
      });
      var quizPool = all.filter(termQuizEligible);
      return { total: all.length, noEn: noEn, badEn: badEn, noKo: noKo, badKo: badKo, quizPoolTotal: quizPool.length, bySub: bySub };
    },
    recordInfo: function () {
      var d = recordData();
      return { studied: d.studied, passedSkills: d.passedSkills, avgBest: d.avgBest, streak: d.streak, overall: d.overall,
        badges: d.badges.filter(function (b) { return b.ok; }).map(function (b) { return b.id; }),
        badgeCount: d.badgeCount, badgeTotal: d.badges.length, badgeView: ui.badgeView,
        rows: d.rows.map(function (r) { return { id: r.sk.id, grade: r.grade, best: r.best, passCount: r.passCount, bestTimeSec: r.bestTimeSec }; }) };
    },
    rnInfo: function () {
      if (!RN) return null;
      var counts = {}; Object.keys(RN.bank).forEach(function (k) { counts[k] = RN.bank[k].length; });
      var p = rnSess.practice; var m = rnSess.mock;
      return {
        tab: ui.rnTab, subject: ui.rnSubject, counts: counts, total: Object.keys(counts).reduce(function (n, k) { return n + counts[k]; }, 0),
        wrongCount: rnWrongCount('all'), wrong: rnWrong(), stats: rnStats(), history: rnHistory().length,
        practice: p ? { subject: p.subject, pos: p.pos, total: p.queue.length, picked: p.picked, correct: p.correct, done: p.done } : null,
        mock: m ? { pos: m.pos, total: m.items.length, answered: m.answers.filter(function (x) { return x != null; }).length, submitted: m.submitted, result: m.result ? { score: m.result.score, total: m.result.total, pct: m.result.pct, equiv: m.result.equiv, pass: m.result.pass, allSubjectsPass: m.result.allSubjectsPass, subjects: m.result.subjects } : null } : null,
        guide: RN.guide ? { subjects: RN.guide.subjects.map(function (s) { return { id: s.id, name: s.name, count: s.count, min: s.min, mock: s.mock }; }), pass: RN.guide.pass, next: RN.guide.next } : null
      };
    },
    rnMockAnswer: function (correctCounts) {
      if (!rnSess.mock) return null;
      var m = rnSess.mock; var seen = {};
      m.items.forEach(function (it, idx) {
        if (m.answers[idx] != null) return;
        seen[it.s] = (seen[it.s] || 0);
        var q = rnBank(it.s)[it.i].q;
        var want = correctCounts && correctCounts[it.s] != null ? seen[it.s] < correctCounts[it.s] : true;
        seen[it.s]++;
        m.answers[idx] = want ? q.a : (q.a + 1) % 5;
      });
      render();
      return m.answers.filter(function (x) { return x != null; }).length;
    },
    exitInfo: function () { return { confirm: ui.exitConfirm ? ui.exitConfirm.kind : null, modal: !!document.getElementById('exit-modal') }; },
    tutorialInfo: function () {
      var rv = route().view;
      return { done: isTutorialDone(), view: rv, showing: !!(rv === 'tutorial' || (rv === 'home' && !isTutorialDone())), step: ui.tutStep || 0, totalSlides: TUT_SLIDES.length + 1, atGrades: (ui.tutStep || 0) >= TUT_SLIDES.length, gradeTab: ui.gradeTab, grade: ui.grade || 'all', grades: readGrades(), labels: GRADE_LABELS, visibleIds: filteredSkills().map(function (s) { return s.id; }) };
    },
    gradesInfo: function () { return { grades: readGrades(), gradeFilter: ui.grade || 'all', tab: ui.gradeTab, visibleIds: filteredSkills().map(function (s) { return s.id; }) }; },
    extraInfo: function () { return { total: ALL.length, official: ALL.filter(function (s) { return !s.extra; }).length, extra: ALL.filter(function (s) { return s.extra; }).map(function (s) { return s.id; }) }; },
    skillInfo: function (id) { var sk = BY_ID[id]; return sk ? { id: sk.id, name: sk.name, extra: !!sk.extra, steps: sk.steps.length, core: sk.steps.filter(function (x) { return x.core; }).length, cards: (sk.cards || []).length, hasLab: !!LAB[sk.id], hasScenario: !!(sk.scenario && sk.scenario.stages) } : null; },
    deviceInfo: function () { return { device: document.documentElement.dataset.device || detectDevice(), width: window.innerWidth, height: window.innerHeight }; },
    pwaInfo: function () {
      var s = installPwaState();
      return { supported: s.supported, standalone: s.standalone, canInstall: s.canInstall, installed: s.installed, platform: s.platform,
        tab: (ui.installTab === 'ios' || ui.installTab === 'galaxy') ? ui.installTab : (s.platform === 'ios' ? 'ios' : 'galaxy'),
        standaloneClass: document.documentElement.classList.contains('is-standalone'),
        sw: ('serviceWorker' in navigator) ? { supported: true, controller: !!navigator.serviceWorker.controller } : { supported: false } };
    },
    modeInfo: function () {
      var p = currentProfile();
      return { mode: effectiveMode(), stored: storedMode(), default: defaultMode(), affiliation: p.affiliation_type || null, storedRaw: store.get('nursing.mode', null), hash: location.hash || '' };
    },
    footerInfo: function () {
      var f = document.getElementById('site-footer');
      if (!f) return { present: false };
      return {
        present: true, version: f.getAttribute('data-version'), verText: (document.getElementById('sf-version') || {}).innerText || '',
        privacy: !!document.getElementById('sf-privacy'), contact: !!document.getElementById('sf-contact'), sites: !!document.getElementById('sf-sites'),
        sns: f.querySelectorAll('.sf-sns-btn').length, soon: f.querySelectorAll('.sf-sns-btn.is-soon').length,
        links: Array.prototype.map.call(f.querySelectorAll('.sf-sns-btn'), function (x) { return { key: x.getAttribute('data-sns'), soon: x.classList.contains('is-soon'), href: x.getAttribute('href') || '' }; })
      };
    },
    nurseInfo: function () { return window.NS_NURSE ? NS_NURSE.info() : null; },
    chartingInfo: function () { return window.NS_CHARTING ? NS_CHARTING.info() : null; },
    nandaInfo: function () { return window.NS_NANDA ? NS_NANDA.info() : null; },
    privacyInfo: function () { var c = document.getElementById('privacy-card'); return { present: !!c, title: (document.querySelector('#privacy-page h2') || {}).textContent || '', len: c ? c.innerText.length : 0 }; },
    authInfo: function () {
      return AUTH ? { authed: AUTH.isAuthed(), email: (AUTH.sessionUser() || {}).email || null, profile: AUTH.profileData(), offline: !!AUTH.offline, persist: !!AUTH.persist, sessionPersist: AUTH.session ? !!AUTH.session.persist : null, hasRefresh: !!(AUTH.session && AUTH.session.refresh_token), avatarMsg: AUTH.ui.avatarMsg || '', avatarErr: AUTH.ui.avatarErr || '', ui: { mode: AUTH.ui.mode, error: AUTH.ui.error, notice: AUTH.ui.notice, showPrivacy: !!AUTH.ui.showPrivacy, verifyEmail: AUTH.ui.verifyEmail, autoLogin: AUTH.ui.autoLogin !== false } } : null;
    },
    hoursInfo: function () {
      var t = effectiveTargets(); var prof = currentProfile();
      return {
        school: schoolObj() ? schoolObj().name : (prof.school_id === 'other' ? (prof.school_name || '') : ''),
        schoolId: prof.school_id || '', schoolName: AUTH && AUTH.schoolLabel ? AUTH.schoolLabel(prof) : '',
        targets: { clinical: t.clinical, volunteer: t.volunteer, coreSkillPass: t.coreSkillPass, source: t.source },
        criteria: readCriteria(),
        clinical: sortedEntries('nursing.clinical'),
        volunteer: sortedEntries('nursing.volunteer'),
        clinicalTotal: sumHours(readEntries('nursing.clinical')),
        volunteerTotal: sumHours(readEntries('nursing.volunteer')),
        targetsRaw: store.get('nursing.targets', null),
        schoolCount: SCHOOLS.length,
        clinicalFixed: NURSING_CLINICAL_HOURS,
        pace: paceCompute(), paceRaw: store.get('nursing.pace', null),
        err: ui.hoursErr || '', msg: ui.hoursMsg || ''
      };
    },
    paceInfo: function () { return paceCompute(); },
    paceNormYm: function (v) { return normYm(v); },
    wristbandTest: function (allergy, name) {
      return wristbandSVG({ patient: { name: name || '홍길동', sex: 'F', age: 43, room: '응급실 9병동 28호', regNo: '20262981', allergy: allergy || '없음' } });
    },
    paceNowAt: function (ms) { return paceCompute(ms); },
    lpnInfo: function () {
      if (!LPN) return null;
      var counts = {}; Object.keys(LPN.bank).forEach(function (k) { counts[k] = LPN.bank[k].length; });
      var p = lpnSess.practice; var m = lpnSess.mock;
      return {
        tab: ui.lpnTab, subject: ui.lpnSubject, counts: counts, wrongCount: lpnWrongCount('all'), wrong: lpnWrong(),
        hours: lpnHours(), entries: sortedEntries('lpn.entries'), msg: lpnSess.msg || '', stats: lpnStats(), history: lpnHistory().length,
        practice: p ? { subject: p.subject, pos: p.pos, total: p.queue.length, picked: p.picked, correct: p.correct, done: p.done } : null,
        mock: m ? { pos: m.pos, total: m.items.length, answered: m.answers.filter(function (x) { return x != null; }).length, submitted: m.submitted, result: m.result ? { score: m.result.score, total: m.result.total, pct: m.result.pct, pass: m.result.pass, passScore: m.result.passScore, allSubjectsPass: m.result.allSubjectsPass, subjects: m.result.subjects } : null } : null
      };
    },
    lpnMockAnswer: function (correctCounts) { /* 테스트용: {basic:35, health:15, public:20, practice:35} 만큼 앞에서부터 정답 처리 */
      if (!lpnSess.mock) return null;
      var m = lpnSess.mock; var seen = {};
      m.items.forEach(function (it, idx) {
        if (m.answers[idx] != null) return;
        seen[it.s] = (seen[it.s] || 0);
        var q = lpnBank(it.s)[it.i].q;
        var want = correctCounts && correctCounts[it.s] != null ? seen[it.s] < correctCounts[it.s] : true;
        seen[it.s]++;
        m.answers[idx] = want ? q.a : (q.a + 1) % 5;
      });
      render();
      return m.answers.filter(function (x) { return x != null; }).length;
    }
  };
  window.NS_APP = { skills: ALL, scripts: SCRIPTS, terms: TERMS, lab: LAB, lpn: LPN, rn: RN, version: '2.61.0', route: route, rerender: rerender, videoFiles: SKILL_VIDEO_FILES, guideVideo: VIDEO_DIR + VIDEO_GUIDE_FILE, topNavHTML: topNavHTML,
    /* v2.6.3 — 인앱 웹뷰에서 해시 이동이 지연·무시될 때도 확실히 홈(#/)으로 복귀시키는 강제 보정 */
    goHome: function () { try { if ((location.hash || '#/') !== '#/') history.replaceState(null, '', '#/'); } catch (eGH) { try { location.hash = '#/'; } catch (eGH2) {} } try { render(); window.scrollTo(0, 0); } catch (eGR) {} } };

  try {
    if (tts.supported && window.speechSynthesis && 'onvoiceschanged' in window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = function () { ttsVoice(); };
    }
  } catch (e) {}

  if (AUTH) {
    AUTH.onChange = function () { render(); try { if (window.NS_JOBS && NS_JOBS.onAuthChange) NS_JOBS.onAuthChange(); } catch (e) {} };
    AUTH.onStudyPulled = function () {
      syncDerivedStudy();
      try { initModeIfNeeded(); } catch (e) {}
      try { if (window.NS_JOBS && NS_JOBS.onAuthChange) NS_JOBS.onAuthChange(); } catch (e) {}
      /* 서버 study_data 복원 후 현재 화면을 다시 그려 체크·진도·단어장이 즉시 반영되게 함 */
      try { quiz = null; sim = null; lab = null; lastKey = ''; render(); } catch (e) {}
      /* 로그인한 계정의 본인 학년(profiles.grade)을 홈 퀵바 기본 포커스에 반영 */
      try {
        var pg = normMyGrade((AUTH.profileData() || {}).grade);
        if (pg && !store.get('nursing.myGrade', '')) {
          store.set('nursing.myGrade', pg);
          if (pg === '1' || pg === '2' || pg === '3' || pg === '4') ui.grade = pg;
        }
      } catch (e) {}
    };
    try { if (window.NS_JOBS && NS_JOBS.init) NS_JOBS.init(); } catch (e) {}
    AUTH.init().then(function () {
      syncDerivedStudy();
      try { initModeIfNeeded(); } catch (e) {}
      try { if (window.NS_JOBS && NS_JOBS.onAuthChange) NS_JOBS.onAuthChange(); } catch (e) {}
      lastKey = '';
      render();
      document.documentElement.dataset.ready = '1';
    }).catch(function () {
      syncDerivedStudy();
      lastKey = '';
      render();
      document.documentElement.dataset.ready = '1';
    });
  } else {
    render();
    document.documentElement.dataset.ready = '1';
  }
})();
