/* Rnloom v2.4.0 — Three.js 3D 하이브리드 풀스크린 시뮬레이터 엔진 (NS_SIM3D)
   ─ #/s/:id/sim · OSCE 모의시험 실습 무대 전용. 기존 세로 카드 UI(labHTML/labGfxBodyHTML/.lab-shell)를 전혀 사용하지 않고
     처음부터 새로 만든 100dvh 풀스크린 3D 캔버스 게임 루프 + 글래스 HUD/오버레이로 동작합니다.
   ─ Three.js(로컬 assets/vendor/three.min.js) + 기존 42종 3D 일러스트(assets/sim/*.webp)를 무대 텍스처로 재사용.
   ─ WebGL 생성이 불가능한 환경에서는 자동으로 2D Canvas 폴백 렌더러로 전환합니다(검은 화면 0).
   ─ 술기 데이터(NS_LAB·NS_GFX·NS_SIM23·NS_MED)와 시나리오(OSCE case)는 app.js 브리지(NS_APP_SIM)가 넘겨줍니다. */
(function () {
  'use strict';

  var VERSION = '2.4.0';
  var D = window.NS_SIM24_DATA || {};
  var S23 = window.NS_SIM23 || {};
  var MED = window.NS_MED || {};
  var HYG_STEPS = (D.hygiene && D.hygiene.steps) || [];
  var RIGHTS = D.rights || ['대상자 확인', '대상자 확인', '약물 확인', '용량 확인', '투여경로 확인', '투여 시간 확인'];

  /* ─────────────── 유틸 ─────────────── */
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function fmtTime(sec) { sec = Math.max(0, Math.round(sec)); return pad2(Math.floor(sec / 60)) + ':' + pad2(sec % 60); }
  function nowMs() { return Date.now(); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ─────────────── 상태 ─────────────── */
  var M = null;   // 마운트 컨텍스트 { host, bridge, root, refs, S, T(three), fb(2d fallback), raf... }
  var S = null;   // 현재 시뮬레이션 상태 (마운트 간 유지)

  function curStep() { return S && S.steps ? S.steps[S.stepIdx] : null; }
  function curGfx() { return S ? S.gfx : {}; }
  function trayCount() { return S ? Object.keys(S.tray).filter(function (k) { return S.tray[k]; }).length : 0; }
  function medFields() { return (S.med && S.med.fields) ? S.med.fields : []; }
  function patientName() { return (S.patient && S.patient.name) || '대상자'; }
  function dialogOpts() { return (S.simDlg && S.simDlg.opts) || []; }

  function patientSay(text) { if (!S) return; S.log.push({ who: 'patient', text: text }); if (S.log.length > 40) S.log.shift(); S.lastSay = text; }
  function nurseSay(text) { if (!S) return; S.log.push({ who: 'nurse', text: text }); if (S.log.length > 40) S.log.shift(); }
  function lastPatientLine() {
    for (var i = S.log.length - 1; i >= 0; i--) if (S.log[i].who === 'patient') return S.log[i].text;
    return S.lastSay || '';
  }
  function check(key, state) {
    for (var i = 0; i < S.checklist.length; i++) if (S.checklist[i].k === key) { S.checklist[i].state = state; return; }
  }
  function hygReason() {
    if (!S) return '손위생 누락 (−2점)';
    var st = curStep();
    var labLike = { id: S.id, hygAfter: S.hygAfter };
    if (S23.hygReason) return S23.hygReason(labLike, S.phase, st);
    return '손위생 누락 (−2점)';
  }

  function synthPatient(boot) {
    if (boot.patient) return boot.patient;
    var pr = (D.patientDefaults && D.patientDefaults[boot.skillId]) || { dx: '간호 술기 실습', vitals: { sys: 118, dia: 76, hr: 76, rr: 18, bt: 36.7, spo2: 98 } };
    var fields = (boot.med && boot.med.fields) || [];
    var reg = (String(fields[0] || '').match(/\d{6,}/) || ['20261201'])[0];
    var nm = String(fields[1] || '').replace(/^대상자명\s*/, '') || '김OO';
    return {
      name: nm.replace(/OO$/, '하늘'), sex: boot.skillId === 27 ? 'F' : 'F', age: boot.skillId === 28 ? 0 : 54,
      room: '내과병동 3병동 305호', regNo: reg, allergy: '없음', dx: pr.dx, ageGroup: 'adult', vitals: pr.vitals
    };
  }
  function synthVitals(boot, patient) {
    if (boot.vitals) return boot.vitals;
    if (patient && patient.vitals) return patient.vitals;
    var pr = (D.patientDefaults && D.patientDefaults[boot.skillId]) || {};
    return pr.vitals || { sys: 118, dia: 76, hr: 76, rr: 18, bt: 36.7, spo2: 98 };
  }

  function buildState(boot) {
    var pr = (D.patientDefaults && D.patientDefaults[boot.skillId]) || { dx: '' };
    var patient = synthPatient(boot);
    var s = {
      id: boot.skillId, name: boot.skillName || '', isOsce: !!boot.isOsce, osceCaseId: boot.caseId || '',
      steps: clone(boot.steps || []), total: (boot.steps || []).length, items: clone(boot.items || []),
      rxText: boot.rxText || '', med: boot.med || null, fluid: (boot.med && boot.med.fluid) || null,
      patient: patient, vitals: synthVitals(boot, patient),
      phase: 'prep', stepIdx: 0, graded: false, pick: null, picks: {}, numVal: '',
      order: [], orderPool: [], tray: {}, trayOrder: [], wrong: {}, wrongOrder: [],
      fluidChecked: {}, fluidOpen: null, fluidDone: {},
      rxDone: {}, rxChecked: !boot.med, rxOpen: false, emrOpen: false,
      score: 100, errors: [], checklist: [], log: [], startAt: Date.now(), done: false, result: null,
      msg: '', msgKind: 'info',
      hygiene: false, hygDeducted: false, hygCount: 0, hygAfter: false, orderErrors: [], hygWrongN: 0,
      hyg: { open: false, method: null, phase: 'idle', prog: 0, pumped: 0, step: 0, order: null, msg: '', wrong: 0, dryEnd: 0, tPrev: 0 },
      gfx: {}, app: {}, simDlg: null, simDlgSeen: {}, simTrayUsed: {}, simIdDone: {},
      lastSay: boot.isOsce && boot.osceCase ? (boot.osceCase.complaint || '간호사 선생님, 오늘 제가 받을 처치는 뭔가요?') : '간호사 선생님, 오늘 제가 받을 처치는 뭔가요?',
      seedRef: boot.labRef || null, _wp: null, _fb: null, _anim: null, _autoPrepT: null, _dlgCloseT: null, _hygT: null, _finished: false
    };
    s.checklist.push({ k: 'hyg', t: '손위생 수행', state: 'todo' });
    if (s.med) s.checklist.push({ k: 'rx', t: '처방(투약카드) 6항목 확인', state: 'todo' });
    s.steps.forEach(function (st, i) { s.checklist.push({ k: 's' + i, t: st.tag || ('단계 ' + (i + 1)), state: 'todo' }); });
    s.log.push({ who: 'patient', text: s.lastSay });
    s.log.push({ who: 'nurse', text: (s.med ? '투약카드를 확인한 뒤 손위생을 하고 물품을 준비하겠습니다.' : '처방을 확인한 뒤 손위생을 하고 물품을 준비하겠습니다.') });
    dialogSet(s, 'prep', null);
    return s;
  }

  /* ─────────────── 대화(환자/동료 멘트) ─────────────── */
  function dialogSet(s, phase, step) {
    if (!s) return;
    var d = S23.dialogueFor ? S23.dialogueFor(s.id, phase, step) : null;
    if (!d || s.simDlgSeen[d._uid]) { s.simDlg = null; return; }
    s.simDlgSeen[d._uid] = 1;
    s.simDlg = {
      uid: d._uid, who: d.who || '환자', say: d.say, at: phase === 'prep' ? 'prep' : ((step && step.tag) || ''),
      opts: d.opts.map(function (o) { return { t: o[0], ok: !!o[1], react: o[2] || '', fb: o[3] || '' }; }),
      answered: false, pick: null, ok: null, fb: '', react: ''
    };
    s._fb = null;
  }

  /* ─────────────── 점수·오류 ─────────────── */
  function addError(kind, text, pts, meta) {
    meta = meta || {};
    var step = S.phase === 'run' ? curStep() : null;
    var cat = meta.category || (kind === 'hygiene' ? '손위생' : kind === 'emergency' ? '시나리오 상황 대응' : (kind === 'wrong-item' || kind === 'missing-item' || kind === 'rx' || kind === 'fluid') ? '물품·처방 확인' : kind === 'scenario' ? '시나리오 판단' : kind === 'report' ? '보고·기록' : '술기 수행');
    var item = meta.item || (step && step.tag) || cat;
    var stage = meta.stage || (S.phase === 'prep' ? '물품 준비' : ('STEP ' + (S.stepIdx + 1) + (step && step.tag ? ' · ' + step.tag : '')));
    S.errors.push({ kind: kind, text: text, pts: pts, item: item, points: pts, reason: text, stage: stage, category: cat, dedItem: meta.dedItem || '' });
    S.score = Math.max(0, S.score - pts);
    paintHud();
  }
  function toast(text, kind) {
    if (!S) return;
    S.msg = text; S.msgKind = kind || 'info';
    paintToast();
    if (S._toastT) clearTimeout(S._toastT);
    S._toastT = setTimeout(function () { if (S && S.msg === text) { S.msg = ''; paintToast(); } }, 3000);
  }
  function labTouch(what) {
    if (!S) return false;
    if (S.hygiene) return true;
    if (!S.hygDeducted) {
      S.hygDeducted = true;
      var hReason = hygReason();
      addError('hygiene', hReason.replace(/\s*\(−2점\)/, '') + ' — ' + what + '을(를) 접촉', 2, { item: '손위생 누락', stage: '손위생', category: '손위생' });
      check('hyg', 'fail');
      toast('⚠ ' + hReason + ' · ' + what + ' 접촉', 'warn');
      paintHud();
    }
    return false;
  }

  /* ─────────────── 손위생(간호사 손 일러스트 직접 문지르기 · 6단계 순서 준수) ─────────────── */
  var HYG_CFG = (D.hygiene || {});
  function hygRegionAt(uv) {
    // 무대 좌표(0~1) → 손 일러스트 이미지 좌표 → 가장 가까운(정규화 거리가 최소인) 단계 부위
    var reg = HYG_CFG.regions || []; if (!reg.length) return -1;
    var im = imgFromStageUV(uv.u, uv.v, HYG_CFG.image || 'handwash_hands');
    var best = -1, bestD = 1.0;
    for (var si = 0; si < reg.length; si++) {
      var zones = reg[si];
      for (var z = 0; z < zones.length; z++) {
        var zn = zones[z]; var dx = (im.u - zn[0]) / zn[2], dy = (im.v - zn[1]) / zn[3];
        var d = dx * dx + dy * dy;
        if (d <= bestD) { bestD = d; best = si; }
      }
    }
    return best;
  }
  function imgFromStageUV(u, v, name) {
    // 손위생 일러스트는 전체가 보이도록 contain-fit(+약간 확대) 좌표계
    var sz = stageSize(); var A = techAspectSafe(name);
    var sc = Math.min(sz.w / A, sz.h) * (HYG_CFG.zoom || 1.3); var dw = A * sc, dh = sc;
    var x = u * sz.w - (sz.w - dw) / 2, y = v * sz.h - (sz.h - dh) / 2;
    return { u: x / dw, v: y / dh };
  }
  function stageFromImgUV(iu, iv, name) {
    var sz = stageSize(); var A = techAspectSafe(name);
    var sc = Math.min(sz.w / A, sz.h) * (HYG_CFG.zoom || 1.3); var dw = A * sc, dh = sc;
    var x = (sz.w - dw) / 2 + iu * dw, y = (sz.h - dh) / 2 + iv * dh;
    return { u: x / sz.w, v: y / sz.h, sw: dw / sz.w, sh: dh / sz.h };
  }
  function techAspectSafe(name) {
    if (name === (HYG_CFG.image || 'handwash_hands') && HYG_CFG.imageAspect) {
      var rec = texCache[name];
      if (rec && rec.tex && rec.tex.image && rec.tex.image.width) return rec.tex.image.width / rec.tex.image.height;
      var im0 = imgCache['i:' + name];
      if (im0 && im0.naturalWidth) return im0.naturalWidth / im0.naturalHeight;
      return HYG_CFG.imageAspect;
    }
    return texAspect(name);
  }
  function openHygiene(method) {
    if (!S || S.done) return;
    S.hyg = { open: true, method: method === 'soap' ? 'soap' : 'gel', phase: method === 'soap' ? 'rub' : 'pump', step: 0, rubP: 0, rinseP: 0, prog: 0, pumped: 0,
      order: null, msg: '', wrong: 0, dryEnd: 0, tPrev: 0, _warnAt: 0, _rubDown: false, _rubHold: false, _holding: false, _started: -1 };
    S.simDlg = null;
    refreshAll(true);
  }
  function closeHygiene() { if (!S) return; S.hyg.open = false; S.hyg.phase = 'idle'; refreshAll(true); }
  function hygPump() {
    if (!S || !S.hyg.open || S.hyg.method !== 'gel') return;
    if (S.hyg.phase === 'pump') {
      S.hyg.pumped++; S.hyg._pumpT = 0.06;
      spawnBurst3('gel', 0.5, 0.55, 10, 0x9be7c4);
      if (S.hyg.pumped >= (HYG_CFG.gelPumps || 1)) { S.hyg.phase = 'rub'; S.hyg.step = 0; S.hyg.rubP = 0; S.hyg.prog = 0; S.hyg.msg = '① 손바닥과 손바닥을 마주 대고 문질러 주세요.'; }
      paintOverlay(); paintHyg(); paintSceneLive();
    } else if (S.hyg.phase === 'rub') {
      hygTouchRegion(S.hyg.step, 0.06);
    }
  }
  function hygTouchRegion(stepIdx, amount) {
    if (!S || !S.hyg.open || S.hyg.phase !== 'rub') return;
    var hy = S.hyg; var cur = hy.step || 0;
    if (stepIdx === cur) {
      hy.rubP = clamp((hy.rubP || 0) + (amount || 0), 0, 1);
      var need = (hy.method === 'soap' ? (HYG_CFG.soapRubNeed || 420) : (HYG_CFG.gelRubNeed || 380));
      hy.prog = (hy.method === 'soap') ? ((cur + hy.rubP) / 7) : ((cur + hy.rubP) / 6);
      if (amount > 0.01 && Math.random() < 0.5) spawnBurst3('foam', hygRegionStageUV(cur)[0], hygRegionStageUV(cur)[1], 3, 0xe6fbff);
      if (hy.rubP >= 0.999) {
        hy.step = cur + 1; hy.rubP = 0;
        spawnBurst3('foam', hygRegionStageUV(cur)[0], hygRegionStageUV(cur)[1], 12, 0xe6fbff);
        hy.prog = (hy.method === 'soap') ? (hy.step / 7) : (hy.step / 6);
        if (hy.step >= 6) {
          if (hy.method === 'soap') { hy.phase = 'rinse'; hy.rinseP = 0; hy.prog = 6 / 7; hy.msg = '⑦ 흐르는 물에 거품을 충분히 헹구세요.'; }
          else { hygieneComplete('gel'); return; }
        } else {
          hy.msg = ['① 손바닥과 손바닥을 마주 대고 문지르기', '② 손등과 손바닥을 마주 대고 문지르기', '③ 손바닥을 마주 대고 손깍지 끼고 문지르기', '④ 손가락을 마주 잡고 문지르기', '⑤ 엄지손가락을 다른 편 손바닥으로 돌려주며 문지르기', '⑥ 손가락 끝을 반대편 손바닥에 놓고 문지르기'][hy.step] + ' — 손 부위를 직접 문질러 주세요.';
        }
        paintOverlay(); paintHyg(); paintSceneLive(); return;
      }
      paintHyg(); return;
    }
    if (stepIdx > cur) {
      var now = nowMs();
      if (now - (hy._warnAt || 0) < 700) return;
      hy._warnAt = now;
      S.orderErrors.push({ before: cur + 1, tried: stepIdx + 1, at: now });
      S.hygWrongN++; hy.wrong++;
      if (S.orderErrors.length <= 3) { S.score = Math.max(0, S.score - 2); paintHud(); }
      hy.msg = '⚠ 순서 오류 (−2점) — 차례대로 ' + (cur + 1) + '단계부터 문질러 주세요.';
      toast('⚠ 손 씻기 순서 오류 — 차례대로 ' + (cur + 1) + '단계부터! (−2점)', 'warn');
      paintHyg();
      var st = hygRegionStageUV(stepIdx); spawnBurst3('wrong', st[0], st[1], 8, 0xff8a8a);
    }
  }
  function hygRegionStageUV(stepIdx) {
    var reg = (HYG_CFG.regions || [])[stepIdx]; if (!reg || !reg.length) return [0.5, 0.5];
    // 여러 부위(엄지 2곳)는 현재 커서 기준 가까운 곳 대신 첫 부위 사용
    var z = reg[0];
    var p = stageFromImgUV(z[0], z[1], HYG_CFG.image || 'handwash_hands');
    return [p.u, p.v];
  }
  function hygRub(delta) {
    if (!S || !S.hyg.open || S.hyg.phase !== 'rub') return;
    hygTouchRegion(S.hyg.step || 0, delta);
  }
  function hygStepTap(i) {
    if (!S || !S.hyg.open || S.hyg.phase !== 'rub') return;
    hygTouchRegion(i, 0.12);
  }
  function hygRinseHold(dt) {
    if (!S || !S.hyg.open || S.hyg.phase !== 'rinse') return false;
    var total = HYG_CFG.soapRinseMs || 2200;
    S.hyg.rinseP = clamp((S.hyg.rinseP || 0) + dt / total, 0, 1);
    S.hyg.prog = clamp(6 / 7 + (S.hyg.rinseP || 0) / 7, 6 / 7, 1);
    if (S.hyg.rinseP >= 0.999) { hygieneComplete('soap'); return false; }
    paintHyg();
    return true;
  }
  function hygieneComplete(method) {
    if (!S) return;
    S.hygiene = true; S.hygDeducted = false; S.hygCount++; S.hygAfter = false;
    S.hyg.open = false; S.hyg.phase = 'idle';
    check('hyg', 'ok');
    nurseSay(method === 'gel' ? '손소독제로 손위생을 마쳤습니다.' : '물과 비누로 손위생을 마쳤습니다.');
    patientSay('손이 깨끗해 보여서 좋아요.');
    toast('손위생 완료 — 깨끗한 손으로 시작합니다.', 'ok');
    refreshAll(true);
  }

  /* ─────────────── 처방/수액 확인 ─────────────── */
  function emrTap(i) { if (!S) return; S.rxDone[i] = !S.rxDone[i]; paintEmr(); paintDock(); }
  function emrAllDone() { var f = medFields(); return f.length > 0 && f.every(function (_, i) { return !!S.rxDone[i]; }); }
  function emrConfirm() {
    if (!S || !emrAllDone()) return;
    S.rxChecked = true; S.rxOpen = false; S.emrOpen = false; check('rx', 'ok');
    nurseSay('투약카드 6항목을 모두 확인했습니다.');
    toast('처방 확인 완료 — 6항목이 모두 일치합니다.', 'ok');
    paintAll();
  }
  function rxStepDone() {
    if (!S || S.graded || !emrAllDone()) return;
    S.rxChecked = true; check('rx', 'ok');
    completeStep(true);
  }
  function fluidTap(i) { if (!S) return; S.fluidDone[i] = !S.fluidDone[i]; paintModal(); }
  function fluidConfirm() {
    if (!S || S.fluidOpen == null || !S.fluid) return;
    var ck = S.fluid.checks || [];
    var ok = ck.every(function (_, i) { return !!S.fluidDone[i]; });
    if (!ok) return;
    var idx = S.fluidOpen;
    S.fluidChecked[idx] = true; S.tray[idx] = true; if (S.trayOrder.indexOf(idx) === -1) S.trayOrder.push(idx); S.fluidOpen = null;
    nurseSay(S.fluid.name + '의 유효기간·이물질·누수를 확인하고 쟁반에 담았습니다.');
    toast('✓ ' + S.fluid.name + ' 확인 완료 — 쟁반에 담았어요.', 'ok');
    checkFluidAuto();
    refreshPrep();
  }
  function checkFluidAuto() {
    if (!S || S.phase !== 'prep') return;
    var okAll = S.items.every(function (x, ix) { return !x.ok || S.tray[ix]; });
    if (okAll) {
      if (S._autoPrepT) clearTimeout(S._autoPrepT);
      S._autoPrepT = setTimeout(function () { S._autoPrepT = null; if (S && S.phase === 'prep' && !S.done) prepDone(); }, 1500);
    }
  }

  /* ─────────────── 준비 단계 ─────────────── */
  function pickPrepItem(i) {
    if (!S || S.phase !== 'prep') return;
    var it = S.items[i]; if (!it || S.wrong[i] || S.fluidOpen === i) return;
    if (it.ok) {
      if (S.tray[i]) {
        delete S.tray[i]; S.trayOrder = S.trayOrder.filter(function (x) { return x !== i; });
        if (S._autoPrepT) { clearTimeout(S._autoPrepT); S._autoPrepT = null; }
        S.msg = ''; paintToast(); refreshPrep(); return;
      }
      var wasDedH = S.hygDeducted;
      labTouch('물품');
      var warnH = (!wasDedH && S.hygDeducted);
      if (S.fluid && it.name === S.fluid.name && !S.fluidChecked[i]) {
        S.fluidOpen = i; S.fluidDone = {}; paintModal(); return;
      }
      S.tray[i] = true; if (S.trayOrder.indexOf(i) === -1) S.trayOrder.push(i);
      S.msg = (warnH ? '⚠ ' + hygReason() + ' · ' : '') + it.name + '을(를) 쟁반에 담았어요.'; S.msgKind = warnH ? 'warn' : 'info';
      toast(S.msg, S.msgKind);
      checkFluidAuto();
    } else {
      var wasDedW = S.hygDeducted; labTouch('물품'); var warnW = (!wasDedW && S.hygDeducted);
      S.wrong[i] = true; S.wrongOrder.push(i);
      var lce = it.customErr || null;
      if (lce) {
        addError('wrong-item', lce.text, 3, { item: lce.dedItem || '환자 맞춤 물품 오류', dedItem: lce.dedItem || '', stage: '물품 준비', category: '물품·처방 확인' });
        toast((warnW ? '⚠ 손위생 전에 물품을 만졌어요 — −2점 · ' : '') + lce.text + ' (−3점)', 'warn');
      } else {
        addError('wrong-item', '필요 없는 물품: ' + it.name, 2, { item: '필요 없는 물품 선택', stage: '물품 준비' });
        toast((warnW ? '⚠ 손위생 전에 물품을 만졌어요 — −2점 · ' : '') + '이 술기에 필요 없는 물품이에요 — ' + it.name + ' (−2점)', 'warn');
      }
    }
    refreshPrep();
  }
  function prepDone() {
    if (!S || S.phase !== 'prep') return;
    if (S._autoPrepT) { clearTimeout(S._autoPrepT); S._autoPrepT = null; }
    if (!trayCount()) return;
    if (S.med && !S.rxChecked) {
      addError('rx', '처방 확인(투약카드 6항목) 없이 물품 준비를 마침', 2, { item: '처방 확인 누락', stage: '물품 준비' });
      check('rx', 'fail');
    }
    var lmiss = [];
    S.items.forEach(function (it, idx) {
      if (it.ok && !S.tray[idx]) { lmiss.push(it.name); addError('missing-item', '빠뜨린 물품: ' + it.name, 2, { item: '물품 누락', stage: '물품 준비' }); }
    });
    S.phase = 'run'; S.stepIdx = 0; stepEnter(0);
    if (!S.hygiene) { S.msg = '손위생을 하지 않은 채 환자를 만지면 −2점! 상단 물과 비누 / 손소독제 버튼으로 먼저 손위생을 하세요.'; S.msgKind = 'warn'; }
    else { S.msg = lmiss.length ? ('빠뜨린 물품 ' + lmiss.length + '개: ' + lmiss.join(', ')) : '물품 준비 완료! 이제 실습 단계로 갑니다.'; S.msgKind = lmiss.length ? 'warn' : 'ok'; }
    toast(S.msg, S.msgKind);
    refreshAll(true);
  }
  function refreshPrep() {
    paintHud(); paintOverlay(); paintDock(); paintDlg(); paintEmr(); paintToast(); paintModal();
    if (M) { syncPrepScene(); }
    paintHotspotPositions();
  }

  /* ─────────────── 단계 진입/완료 ─────────────── */
  function isDripRateStep(step) {
    return !!(step && step.type === 'slider' && (step.variant === 'drip' || /gtt/i.test(step.unit || '')));
  }
  function sliderInitial(step) {
    var min = step.min, max = step.max, span = max - min;
    function snap(x) { x = min + Math.round((x - min) / step.step) * step.step; return Math.max(min, Math.min(max, Math.round(x * 1e6) / 1e6)); }
    var cand = snap(min + span * 0.06);
    if (cand >= step.target[0] - 1e-9 && cand <= step.target[1] + 1e-9) cand = snap(min + span * 0.86);
    if (cand >= step.target[0] - 1e-9 && cand <= step.target[1] + 1e-9) cand = snap(max);
    return cand;
  }
  function sliderText(step, v) {
    var fmt = (step.fmt != null) ? step.fmt : 0;
    return (fmt ? Number(v).toFixed(fmt) : String(Math.round(v))) + (step.unit ? ' ' + step.unit : '');
  }
  function stepEnter(idx) {
    S.stepIdx = idx; S.graded = false; S.pick = null; S.numVal = ''; S.order = []; S.orderPool = [];
    S.gfx = { stage: 0, note: '', ok: null, val: 0, phase: 'idle', angle: 45, depth: 0, opened: [], sel: null, sorted: {}, points: [], cov: 0, maxR: 0, dryEnd: 0,
      sliderVal: null, cprCount: 0, cprBpm: 0, cprDepth: 0, cprWarned: false, cprSpeedBad: false, taps: [], holding: false, holdStart: 0, holdVal: 0,
      bpT0: 0, bpMarkS: false, bpMarkD: false, _tick: 0 };
    var step = curStep();
    if (step && step.type === 'order') { S.orderPool = step.items.map(function (_, i) { return i; }); S.orderPool = shuffle(S.orderPool); }
    if (step && step.type === 'disinfect') S.gfx.phase = 'scrub';
    if (step && step.type === 'slider') S.gfx.sliderVal = sliderInitial(step);
    if (step && step.type === 'rx') { S.emrOpen = true; }
    if (step && step.type === 'angle') { S.gfx.angle = 45; S.gfx.depth = 0; }
    dialogSet(S, 'run', step);
  }
  function completeStep(ok, note) {
    if (!S) return;
    S.gfx.ok = !!ok; S.gfx.phase = 'done'; if (note !== undefined) S.gfx.note = note || '';
    S.graded = true;
    check('s' + S.stepIdx, ok ? 'ok' : 'fail');
    if (ok) patientSay(['좋아요, 잘하고 계세요.', '네, 편안해요.', '조금 시원하지만 괜찮아요.', '설명 들었어요.'][S.stepIdx % 4]);
    // 적용된 물품이 무대에 남는 시각 상태
    var st = curStep();
    if (st && st.type === 'disinfect' && ok) S.app.alcohol = true;
    if (st && st.type === 'angle' && ok) { S.app.dressing = true; S.app.tourniquet = false; }
    if (st && st.type === 'angle' && st.mode === 'cath') S.app.dressing = false;
    paintAll();
  }
  function nextStep() {
    if (!S || !S.graded) return;
    if (S.stepIdx < S.total - 1) {
      S.stepIdx++; stepEnter(S.stepIdx); S.msg = ''; S.msgKind = 'info';
      refreshAll(true);
    } else finishRun();
  }
  function finishRun() {
    if (!S) return;
    if (S.isOsce) {
      if (M && M.bridge && M.bridge.finishOsce) M.bridge.finishOsce(oscePayload());
      return;
    }
    if (S._finished) return;
    S._finished = true;
    var elapsed = Math.max(1, Math.round((nowMs() - S.startAt) / 1000));
    var pct = Math.max(0, Math.min(100, S.score)); var pass = pct >= 80;
    var rec = { pct: pct, pass: pass, elapsed: elapsed, errors: S.errors.slice() };
    var best = pct;
    if (M && M.bridge && M.bridge.finishPractice) {
      try { var saved = M.bridge.finishPractice(S.id, { pct: pct, pass: pass, elapsed: elapsed }); if (saved && saved.best != null) best = saved.best; } catch (e) {}
    }
    S.done = true; S.phase = 'done';
    S.result = { pct: pct, pass: pass, elapsed: elapsed, best: best, errors: S.errors.slice() };
    refreshAll(true);
  }
  function oscePayload() {
    return { id: S.id, steps: S.steps, picks: S.picks, errors: S.errors, orderErrors: S.orderErrors, hygCount: S.hygCount,
      score: S.score, startAt: S.startAt, checklist: S.checklist, log: S.log };
  }
  function retryRun() {
    if (!M || !M.bridge) return;
    if (S && S._autoPrepT) clearTimeout(S._autoPrepT);
    var boot = M.bridge.boot(S ? S.id : 0, true);
    S = buildState(boot);
    refreshAll(true);
  }

  /* ─────────────── 단계별 조작 ─────────────── */
  function chooseOpt(i) {
    if (!S || S.graded) return;
    var step = curStep(); var opt = step.opts[i]; if (!opt) return;
    S.pick = i; S.graded = true; S.picks = S.picks || {}; S.picks[S.stepIdx] = i;
    if (!opt.ok) {
      var pts = step.emergency ? (step.pts || 5) : 2;
      var k = step.scenarioKind || '';
      if (k === 'mid') addError('emergency', '시술 중 반응 오답: ' + opt.t, pts, { item: '시술 중 반응 오답', category: '시나리오 상황 대응' });
      else if (k === 'event') addError('emergency', '돌발 반응 대처 오답: ' + opt.t, pts, { item: '돌발 반응 대처 오류', category: '시나리오 상황 대응' });
      else if (k === 'talk') addError('scenario', '환자 확인·설명 대사 오류: ' + opt.t, pts, { item: '환자 확인·설명 대사 오류', category: '시나리오 판단' });
      else if (k === 'judge') addError('scenario', '임상 판단 오답: ' + opt.t, pts, { item: '임상 판단 오류', category: '시나리오 판단' });
      else if (k === 'cond') addError('scenario', '환자 맞춤 처치 오류: ' + opt.t, pts, { item: '환자 맞춤 처치 오류', category: '시나리오 판단' });
      else if (step.emergency) addError('emergency', '돌발 상황 오답: ' + opt.t, pts, { item: '시술 중 반응 오답', category: '시나리오 상황 대응' });
      else if (k === 'assess') addError('scenario', '시나리오 사정 판단 오답: ' + opt.t, pts, { item: '시나리오 판단 오류', category: '시나리오 판단' });
      else if (k === 'post') addError('report', '보고·기록 오답: ' + opt.t, pts, { item: '보고·기록 오류', category: '보고·기록' });
      else addError('choice', '선택 오류: ' + opt.t, pts, { item: '단계 선택 오류' });
    }
    check('s' + S.stepIdx, opt.ok ? 'ok' : 'fail');
    paintAll();
  }
  function numSubmit() {
    if (!S || S.graded) return;
    var inp = document.getElementById('lab-num');
    var raw = inp ? String(inp.value).replace(',', '.').trim() : String(S.numVal || '');
    var n = parseFloat(raw);
    if (!raw || isNaN(n)) { toast('숫자를 입력해 주세요.', 'warn'); return; }
    var step = curStep();
    S.numVal = raw; S.pick = n; S.graded = true;
    var ok = Math.abs(n - step.answer) <= (step.tol || 0) + 1e-9;
    if (!ok) addError('num', '수치 오답: 입력 ' + raw + (step.unit ? ' ' + step.unit : '') + ' (정답 ' + step.answer + (step.unit ? ' ' + step.unit : '') + ')', 2, { item: '수치 입력 오류' });
    check('s' + S.stepIdx, ok ? 'ok' : 'fail');
    paintAll();
  }
  function ordPick(i) { if (!S || S.graded) return; if (S.order.indexOf(i) === -1) S.order.push(i); paintDock(); }
  function ordUndo() { if (!S || S.graded) return; S.order.pop(); paintDock(); }
  function ordSubmit() {
    if (!S || S.graded) return;
    var step = curStep(); if (S.order.length !== step.items.length) return;
    S.graded = true; var bad = 0;
    S.order.forEach(function (idx, pos) { if (idx !== pos) { bad++; addError('order', '순서 오류: "' + step.items[idx] + '"가 ' + (pos + 1) + '번째에 있음 (정답 ' + (idx + 1) + '번째)', 1, { item: '순서 배열 오류' }); } });
    check('s' + S.stepIdx, bad ? 'fail' : 'ok');
    paintAll();
  }
  function hotTap(i) {
    if (!S || S.graded) return;
    var step = curStep(); if (!step || step.type !== 'hotspot') return;
    var stages = step.stages || [step]; var si = S.gfx.stage || 0; var stt = stages[si] || stages[stages.length - 1];
    var z = (stt.zones || [])[i]; if (!z) return;
    labTouch('환자');
    if (!S.gfx.stageOk) S.gfx.stageOk = true;
    if (!z.ok) { addError('gfx', '부위 선택 오류: ' + z.label, stt.penalty || step.penalty || 2, { item: '부위 선택 오류' }); S.gfx.stageOk = false; S.gfx.note = (stt.kind === 'ruler' ? '' : ('✗ ' + z.fb)); }
    if (si < stages.length - 1) {
      S.gfx.stage = si + 1;
      if (z.ok) S.gfx.note = '✓ ' + z.fb;
      paintAll(true);
    } else {
      if (z.ok) S.gfx.note = ''; else if (S.gfx.stageOk) S.gfx.note = z.fb;
      completeStep(!!S.gfx.stageOk, !S.gfx.stageOk ? (step.fb || '') : '');
    }
  }
  function rulerPick(cm) {
    if (!S || S.graded) return;
    var step = curStep(); if (!step || step.type !== 'hotspot') return;
    var stages = step.stages || [step]; var si = S.gfx.stage || 0; var stt = stages[si]; if (!stt || (stt.kind || 'zones') !== 'ruler') return;
    cm = clamp(cm, 0, 30);
    labTouch('환자');
    if (!S.gfx.stageOk) S.gfx.stageOk = true;
    var okR = cm >= stt.cmMin && cm <= stt.cmMax;
    if (!okR) { addError('gfx', '지혈대 위치 ' + cm.toFixed(1) + 'cm (정답 ' + stt.cmMin + '~' + stt.cmMax + 'cm)', stt.penalty || 5, { item: '지혈대 위치 오류' }); S.gfx.stageOk = false; }
    if (si < stages.length - 1) {
      S.gfx.stage = si + 1;
      S.gfx.note = okR ? ('✓ ' + cm.toFixed(1) + 'cm — ' + stt.fb) : ('✗ 약 ' + cm.toFixed(1) + 'cm — ' + stt.fb + ' (−' + (stt.penalty || 5) + '점)');
      paintAll(true);
    } else {
      completeStep(!!S.gfx.stageOk, S.gfx.stageOk ? '' : (step.fb || ''));
    }
  }
  function drapeTap(i) {
    if (!S || S.graded) return;
    var step = curStep(); if (!step || step.type !== 'drape') return;
    var opened = S.gfx.opened || []; if (opened.indexOf(i) !== -1) return;
    labTouch('환자');
    if (i === opened.length) {
      opened.push(i); S.gfx.opened = opened;
      S.gfx.note = ['바깥쪽(몸에서 먼 쪽) 펼침 ✓', '왼쪽 펼침 ✓', '오른쪽 펼침 ✓', '몸 쪽 펼침 ✓'][i];
      S.gfx.ok = true;
      if (opened.length === 4) completeStep(true); else paintAll(true);
    } else {
      addError('gfx', '멸균 포 무균 순서 오류: ' + ['바깥쪽', '왼쪽', '오른쪽', '몸 쪽'][i] + ' 귀퉁이를 먼저 열음', 2, { item: '멸균 포 순서 오류' });
      S.gfx.note = '무균 순서는 몸에서 먼 쪽 → 양옆 → 몸 쪽이에요. (−2점)';
      S.gfx.ok = false; toast('⚠ ' + S.gfx.note, 'warn');
      paintAll();
    }
  }
  function wasteSelect(id) { if (!S || S.graded) return; S.gfx.sel = (S.gfx.sel === id) ? null : id; paintOverlay(); paintDock(); }
  function wasteSort(id, bin) {
    if (!S || S.graded) return;
    var step = curStep(); if (!step || step.type !== 'waste') return;
    var it = (step.items || []).filter(function (x) { return x.id === id; })[0]; if (!it) return;
    labTouch('물품'); S.gfx.sel = null;
    if (it.kind === bin) {
      S.gfx.sorted[id] = bin;
      S.gfx.note = it.label + ' → ' + (bin === 'sharp' ? '손상성 폐기물' : '일반 의료폐기물') + ' ✓';
      S.gfx.ok = true;
      var left = (step.items || []).filter(function (x) { return !S.gfx.sorted[x.id]; });
      if (!left.length) { completeStep(true); S.hygiene = false; S.hygAfter = true; paintHud(); }
      paintAll();
    } else {
      addError('gfx', '폐기물 분류 오류: ' + it.label + ' → ' + (bin === 'sharp' ? '손상성' : '일반'), 2, { item: '폐기물 분류 오류' });
      S.gfx.note = it.label + '은(는) ' + (it.kind === 'sharp' ? '손상성' : '일반 의료') + ' 폐기물이에요 (−2점)';
      S.gfx.ok = false; toast('⚠ ' + S.gfx.note, 'warn');
      paintAll();
    }
  }
  function setSliderVal(v) {
    if (!S || S.graded) return;
    var step = curStep(); if (!step || step.type !== 'slider') return;
    v = clamp(+v, step.min, step.max);
    S.gfx.sliderVal = v;
    paintDockLive(); paintHotspotPositions();
    paintOverlay();
  }
  function sliderSubmit() {
    if (!S || S.graded) return;
    var step = curStep(); if (!step || step.type !== 'slider') return;
    labTouch(step.patient === false ? '물품' : '환자');
    var v = S.gfx.sliderVal; if (v == null) v = sliderInitial(step);
    S.gfx.sliderVal = v;
    var ok = v >= step.target[0] - 1e-9 && v <= step.target[1] + 1e-9;
    if (ok) completeStep(true);
    else {
      addError('gfx', (step.errLabel || step.tag) + ' 오류: ' + sliderText(step, v) + ' (정답 ' + sliderText(step, step.target[0]) + '~' + sliderText(step, step.target[1]) + ')', step.penalty || 3, { item: step.errItem || (step.tag + ' 오류') });
      S.gfx.note = step.fb || '';
      completeStep(false, step.fb || '');
    }
  }
  function setAngle(a, d) {
    if (!S || S.graded) return;
    var step = curStep(); if (!step || step.type !== 'angle') return;
    if (a != null) S.gfx.angle = Math.round(clamp(+a, 0, 90));
    if (d != null) S.gfx.depth = Math.round(clamp(+d, 0, 100));
    paintDockLive(); paintOverlay();
  }
  function angleSubmit() {
    if (!S || S.graded) return;
    var step = curStep(); if (!step || step.type !== 'angle') return;
    labTouch('환자');
    var a = S.gfx.angle == null ? 45 : S.gfx.angle, d = S.gfx.depth || 0;
    var angOk = a >= step.angMin && a <= step.angMax, depOk = d >= step.depMin && d <= step.depMax;
    if (angOk && depOk) completeStep(true);
    else {
      var why = !angOk ? ('각도 ' + a + '° — ' + step.angHint) : ('깊이 ' + d + '% — ' + step.depHint);
      addError('gfx', '주사 각도·깊이 오류: 각도 ' + a + '°, 깊이 ' + d + '% (정답 ' + step.angMin + '~' + step.angMax + '°, ' + step.depMin + '~' + step.depMax + '%)', step.penalty || 2, { item: '주사 각도·깊이 오류' });
      completeStep(false, why);
    }
  }
  function bpStart() {
    if (!S || S.graded) return;
    var step = curStep(); if (!step || step.type !== 'gauge_bp' || S.gfx.phase !== 'idle') return;
    labTouch('환자');
    S.gfx.phase = 'measuring'; S.gfx.bpT0 = performance.now(); S.gfx.bpMarkS = false; S.gfx.bpMarkD = false;
    paintAll();
  }
  function bpConfirm() {
    if (!S || S.graded) return;
    var step = curStep(); if (!step || step.type !== 'gauge_bp') return;
    var syi = document.getElementById('bp-sys'), diai = document.getElementById('bp-dia');
    var sv = parseFloat(syi ? syi.value : ''), dv = parseFloat(diai ? diai.value : '');
    if (isNaN(sv) || isNaN(dv)) { toast('수축기·이완기 혈압을 모두 입력해 주세요.', 'warn'); return; }
    var ok = Math.abs(sv - step.sys) <= 1 && Math.abs(dv - step.dia) <= 1;
    if (ok) completeStep(true);
    else {
      addError('gfx', '혈압 판독 오류: 입력 ' + sv + '/' + dv + ' (정답 ' + step.sys + '/' + step.dia + ')', 3, { item: '혈압 판독 오류' });
      completeStep(false, '정답은 ' + step.sys + '/' + step.dia + ' mmHg 입니다.');
    }
  }
  function simTrayItem(i) {
    if (!S || S.phase !== 'run' || S.graded) return;
    var step = curStep();
    var list = S23.trayFor ? S23.trayFor(S.id, step, S.stepIdx, S.steps) : null;
    var it = list && list[i]; if (!it) return;
    var uv = curAnchorUV();
    if (!it[1]) {
      var pts = it[3] || 2;
      addError('wrong-item', it[2] || ('잘못된 물품 적용: ' + it[0]), pts, { item: '물품 적용 오류', category: '물품·처방 확인', stage: 'STEP ' + (S.stepIdx + 1) });
      toast('⚠ ' + (it[2] || '잘못된 물품') + ' (−' + pts + '점)', 'warn');
      spawnBurst3('wrong', uv[0], uv[1], 8, 0xff8a8a);
      paintAll(); return;
    }
    var key = (step.tag || ('s' + S.stepIdx)) + '|' + S.stepIdx + '|' + i;
    if (!S.simTrayUsed[key]) {
      labTouch(step.patient === false ? '물품' : '환자');
      S.simTrayUsed[key] = true;
      applyAttachmentByName(it[0]);
      spawnBurst3('apply', uv[0], uv[1], 12, 0x9ff5da);
      nurseSay(it[0] + '을(를) 적용했습니다.');
      toast('✓ ' + it[0] + (it[2] ? ' — ' + it[2] : ' 적용 완료'), 'ok');
    }
    paintAll();
  }
  /* 내 쟁반의 물품을 무대에 끌어다 놓았을 때의 범용 적용 */
  function trayUse(i) {
    if (!S || S.phase !== 'run' || S.graded) return;
    var step = curStep(); var it = S.items[i]; if (!it || !step) return;
    var list = S23.trayFor ? S23.trayFor(S.id, step, S.stepIdx, S.steps) : null;
    if (list) {
      for (var k = 0; k < list.length; k++) {
        if (list[k][0] === it.name || list[k][0].indexOf(it.name) >= 0 || it.name.indexOf(list[k][0]) >= 0) { simTrayItem(k); return; }
      }
    }
    var uv = curAnchorUV();
    if (step.type === 'disinfect' && /소독|알콜|솜|포비돈|클로르헥시딘/.test(it.name)) {
      applyAttachmentByName(it.name); spawnBurst3('apply', uv[0], uv[1], 12, 0x9ff5da);
      labTouch('환자'); toast('✓ ' + it.name + '으로 피부 소독을 시작합니다 — 무대 위를 원을 그리며 문지르세요', 'ok'); paintAll(); return;
    }
    if (step.type === 'vitals_thermo' && /체온계/.test(it.name)) { labTouch('환자'); startHold('thermo'); return; }
    if (step.type === 'angle' && /주사기|카테터|인슐린 펜|바늘/.test(it.name)) {
      applyAttachmentByName(it.name); spawnBurst3('apply', uv[0], uv[1], 10, 0x9ff5da);
      toast('✓ ' + it.name + '을(를) 무대에 올렸어요 — 각도·깊이를 직접 조절하세요', 'ok'); paintAll(); return;
    }
    if (/지혈대|토니켓/.test(it.name)) { S.app.tourniquet = true; labTouch('환자'); spawnBurst3('apply', uv[0], uv[1], 10, 0x9ff5da); toast('✓ 지혈대를 환자 팔에 착용했어요', 'ok'); paintAll(); return; }
    if (/장갑/.test(it.name)) { S.app.gloves = true; labTouch('물품'); toast('✓ ' + it.name + '을(를) 착용했어요', 'ok'); paintAll(); return; }
    if (/드레싱|투명/.test(it.name)) { S.app.dressing = true; spawnBurst3('apply', uv[0], uv[1], 10, 0x9ff5da); toast('✓ ' + it.name + '을(를) 적용했어요', 'ok'); paintAll(); return; }
    if (/소독|알콜|솜/.test(it.name)) { S.app.alcohol = true; spawnBurst3('apply', uv[0], uv[1], 10, 0x9ff5da); toast('✓ ' + it.name + '을(를) 적용했어요', 'ok'); paintAll(); return; }
    toast(it.name + '은(는) 이 단계에서 직접 쓰는 물품이 아니에요', 'info');
  }
  function applyAttachmentByName(name) {
    if (!S) return;
    if (/지혈대|토니켓/.test(name)) S.app.tourniquet = true;
    if (/소독|알코올|솜|포비돈|클로르헥시딘/.test(name)) S.app.alcohol = true;
    if (/드레싱|투명|필름/.test(name)) S.app.dressing = true;
    if (/장갑/.test(name)) S.app.gloves = true;
  }
  function simIdentity(act) {
    if (!S) return;
    var key = act === 'sim-intro' ? 'intro' : act === 'sim-identify' ? 'identify' : 'purpose';
    var firstTouch = S.hygiene;
    labTouch('환자');
    if (firstTouch) {
      S.simIdDone[key] = true;
      if (key === 'intro') { nurseSay('안녕하세요, 오늘 담당 간호사입니다. 처치 전에 확인하겠습니다.'); patientSay('네, 선생님.'); }
      else if (key === 'identify') { nurseSay('성함과 등록번호를 여쭤봐도 될까요? 입원팔찌도 함께 확인하겠습니다.'); patientSay('네, ' + patientName() + '입니다.'); }
      else { nurseSay('오늘 받으실 처치는 ' + S.name + '입니다. 하는 방법과 주의할 점을 설명드리겠습니다.'); patientSay('네, 잘 부탁드립니다.'); }
      toast(key === 'intro' ? '✓ 자기소개 완료' : key === 'identify' ? '✓ 대상자 확인 완료 — 입원팔찌·등록번호 대조' : '✓ 목적 설명 완료', 'ok');
    }
    paintHud(); paintOverlay(); paintDock();
  }
  function dialogPick(i) {
    var d = S && S.simDlg; if (!d || d.answered) return;
    var o = d.opts[i]; if (!o) return;
    d.answered = true; d.pick = i; d.ok = !!o.ok; d.fb = o.fb; d.react = o.react;
    nurseSay(o.t); if (o.react) patientSay(o.react);
    if (!o.ok) {
      addError('scenario', '비치료적 의사소통: ' + o.t, 2, { item: '환자 응대 오류', category: '시나리오 판단', stage: '실시간 환자 대화' });
      toast('⚠ 부적절한 응대 — −2점 · ' + o.fb, 'warn');
    } else toast('✓ 적절한 응대 — ' + o.fb, 'ok');
    paintDlg(); paintHud();
    if (S._dlgCloseT) clearTimeout(S._dlgCloseT);
    S._dlgCloseT = setTimeout(function () { if (S && S.simDlg && S.simDlg.uid === d.uid) { S.simDlg = null; if (M) paintDlg(); } }, 1200);
  }
  function dialogClose() {
    if (!S || !S.simDlg) return;
    if (S._dlgCloseT) clearTimeout(S._dlgCloseT);
    S.simDlg = null; paintDlg();
  }

  /* ─────────────── HOLDS / CPR / 체온계 / 소독 ─────────────── */
  var holdLoop = { raf: null, active: false, el: null, kind: '', last: 0, handler: null };
  function stopHoldLoop() {
    if (holdLoop.raf) cancelAnimationFrame(holdLoop.raf);
    holdLoop.raf = null; holdLoop.active = false;
  }
  function startHold(kind) {
    if (!S || S.graded) return;
    var step = curStep(); if (!step) return;
    if (kind === 'cpr') { cprDown(); return; }
    if (kind === 'thermo') {
      if (S.gfx.phase === 'done') return;
      holdLoop.active = true; holdLoop.kind = 'thermo'; holdLoop.last = performance.now();
      labTouch('환자');
      var loopT = function (now) {
        if (!holdLoop.active || !S || S.graded) return;
        var dt = Math.max(0, now - holdLoop.last); holdLoop.last = now;
        S.gfx.val = Math.min(1, (S.gfx.val || 0) + dt / 1300);
        syncHoldDom(); paintSceneLive();
        if (S.gfx.val >= 1) { holdLoop.active = false; completeStep(true); return; }
        holdLoop.raf = requestAnimationFrame(loopT);
      };
      holdLoop.raf = requestAnimationFrame(loopT);
      return;
    }
    if (step.type !== 'hold') return;
    if (S.gfx.holdVal == null) S.gfx.holdVal = S.gfx.val || 0;
    holdLoop.active = true; holdLoop.kind = 'gauge'; holdLoop.last = performance.now();
    labTouch(step.patient === false ? '물품' : '환자');
    var loop = function (now) {
      if (!holdLoop.active || !S || S.graded) return;
      var dt = Math.max(0, now - holdLoop.last); holdLoop.last = now;
      S.gfx.val = Math.min(step.scaleMax, (S.gfx.val || 0) + step.rate * dt / 1000);
      syncHoldDom(); paintSceneLive();
      if (S.gfx.val >= step.scaleMax) { holdLoop.active = false; endHold(); return; }
      holdLoop.raf = requestAnimationFrame(loop);
    };
    holdLoop.raf = requestAnimationFrame(loop);
  }
  function endHold(force) {
    if (!S || S.graded) { stopHoldLoop(); return; }
    var step = curStep(); if (!step || step.type !== 'hold') { stopHoldLoop(); return; }
    if (step.variant === 'cpr') { cprUp(); return; }
    var wasActive = holdLoop.active;
    stopHoldLoop();
    if (!wasActive && !force) return;
    var v = S.gfx.val || 0;
    if (v >= step.target[0] && v <= step.target[1]) { completeStep(true); }
    else if (v > step.target[1]) {
      S.gfx.val = 0; S.gfx.ok = false;
      toast('너무 많이(길게) 진행했어요 — 다시 조절하세요.', 'warn');
      paintAll();
    } else if (v > 0) {
      S.gfx.ok = null;
      toast('아직 목표보다 적어요 — 조금 더 누르고 있으세요.', 'info');
      syncHoldDom();
    }
  }
  function cprDown() {
    if (!S || S.graded) return;
    var gh = S.gfx;
    gh._touching = true; gh.holdStart = performance.now(); gh.holdVal = 0; gh.holdActive = true;
    labTouch('환자');
    GH_cprPulse();
    var last = performance.now();
    var loop = function (now) {
      if (!gh.holdActive || S.graded || !gh._touching) return;
      var dt = Math.max(0, now - last); last = now;
      gh.holdVal = Math.min(150, (gh.holdVal || 0) + 55 * dt / 1000);
      if (now - gh.holdStart > 160) { gh.val = gh.holdVal; gh.cprBpm = gh.holdVal; paintCprDom(); }
      holdLoop.raf = requestAnimationFrame(loop);
    };
    holdLoop.raf = requestAnimationFrame(loop);
  }
  function cprUp() {
    if (!S) return;
    var gh = S.gfx; if (!gh._touching) return;
    gh._touching = false;
    if (holdLoop.raf) cancelAnimationFrame(holdLoop.raf);
    holdLoop.raf = null;
    var step = curStep(); if (!step) return;
    var heldMs = performance.now() - gh.holdStart;
    if (S.graded) return;
    if (heldMs >= 300) {
      var v = gh.holdVal || 0;
      if (v >= step.target[0] && v <= step.target[1]) { gh.cprBpm = v; gh.cprCount = 30; gh.cprDepth = 5.5; paintCprDom(); completeStep(true); }
      else if (v > step.target[1]) { gh.val = 0; gh.cprBpm = 0; gh.ok = false; toast('너무 세게 오래 눌렀어요 — 속도를 100~120회/분에 맞추세요.', 'warn'); paintAll(); }
      else if (v > 0) { gh.ok = null; gh.cprBpm = 0; toast('아직 목표보다 느려요 — 흉부를 조금 더 유지하거나 연타하세요.', 'info'); paintCprDom(); }
      return;
    }
    var now = performance.now();
    gh.taps = gh.taps || []; gh.taps.push(now); if (gh.taps.length > 8) gh.taps.shift();
    gh.cprCount = (gh.cprCount || 0) + 1;
    if (gh.taps.length >= 2) {
      var span = gh.taps[gh.taps.length - 1] - gh.taps[0];
      gh.cprBpm = Math.max(30, Math.min(240, 60000 / (span / (gh.taps.length - 1))));
    }
    var bpm = Math.round(gh.cprBpm || 0);
    gh.cprDepth = (bpm >= 100 && bpm <= 120) ? 5.5 : (bpm > 120 ? 6.4 : 4.3);
    paintCprDom();
    if (gh.taps.length >= 4 && (bpm < 100 || bpm > 120) && !gh.cprWarned) {
      gh.cprWarned = true; gh.cprSpeedBad = true;
      var why = bpm < 100 ? ('너무 느린 압박 ' + bpm + '회/분') : ('너무 빠른 압박 ' + bpm + '회/분');
      addError('gfx', '가슴압박 속도 이탈: ' + bpm + '회/분 (정답 100~120회/분)', 2, { item: '가슴압박 속도 오류' });
      toast('⚠ ' + why + ' (−2점) · 100~120회/분 속도를 유지하세요', 'warn');
    }
    if (gh.cprCount >= 30) {
      var finalBpm = Math.round(gh.cprBpm || 0);
      var okCpr = finalBpm >= 100 && finalBpm <= 120 && !gh.cprSpeedBad;
      if (!okCpr && !gh.cprWarned) addError('gfx', '가슴압박 속도 이탈: ' + finalBpm + '회/분 (정답 100~120회/분)', 2, { item: '가슴압박 속도 오류' });
      completeStep(okCpr);
    }
  }
  function GH_cprPulse() {
    // 3D 압박 반동·충격파 파티클
    if (!M) return;
    var px = 0.5, py = 0.5;
    if (M.P) { spawnShockwave(); M.P.pressPulse = 1; } else if (M.T) { spawnShockwave(); M.T.pressPulse = 1; }
    if (M.fb) { M.fb.pressPulse = 1; }
    spawnBurst3('shock', px, py, 10, 0x7fe7ff);
    paintCprDom();
  }

  /* ─────────────── 소독(디스인펙트) ─────────────── */
  function disinfectAddPoint(nx, ny) {
    if (!S || S.graded) return;
    var step = curStep(); if (!step || step.type !== 'disinfect' || S.gfx.phase !== 'scrub') return;
    var dx = nx - 0.5, dy = ny - 0.5;
    var rr = Math.hypot(dx, dy);
    if (rr > 0.29) return;
    var pts = S.gfx.points || [];
    var last = pts[pts.length - 1];
    if (last && Math.hypot(nx - last.x, ny - last.y) < 0.018) return;
    pts.push({ x: nx, y: ny });
    if (rr > (S.gfx.maxR || 0)) S.gfx.maxR = rr;
    // 커버리지 격자 (반지름 0.24 안)
    if (!S._disGrid) {
      var g = [];
      for (var gx = -0.24; gx <= 0.2401; gx += 0.04) for (var gy = -0.24; gy <= 0.2401; gy += 0.04) if (gx * gx + gy * gy <= 0.24 * 0.24) g.push([gx, gy]);
      S._disGrid = g;
    }
    var grid = S._disGrid, vis = 0;
    for (var i = 0; i < grid.length; i++) {
      for (var j = pts.length - 1; j >= 0 && j >= pts.length - 60; j--) {
        if (Math.hypot(pts[j].x - 0.5 - grid[i][0], pts[j].y - 0.5 - grid[i][1]) <= 0.055) { vis++; break; }
      }
    }
    S.gfx.cov = vis / grid.length;
    paintSceneLive(); paintOverlayLive(); paintDockLive();
    if (S.gfx.cov >= 0.7 && (S.gfx.maxR || 0) >= 0.15) {
      if (step.dry === false) { completeStep(true); return; }
      S.gfx.phase = 'dry'; S.gfx.dryEnd = nowMs() + 3000;
      paintAll();
    }
  }
  function tickDisinfect() {
    if (!S || S.graded) return;
    var step = curStep(); if (!step || step.type !== 'disinfect' || S.gfx.phase !== 'dry') return;
    if (nowMs() >= S.gfx.dryEnd) { completeStep(true); }
  }
  function gstepInRange(step) {
    if (!S || !step || step.type !== 'slider' || !step.target) return false;
    var v = S.gfx.sliderVal; if (v == null) v = sliderInitial(step);
    return v >= step.target[0] - 1e-9 && v <= step.target[1] + 1e-9;
  }
  function tickBp() {
    if (!S || S.graded) return;
    var step = curStep(); if (!step || step.type !== 'gauge_bp' || S.gfx.phase !== 'measuring') return;
    var k = Math.min(1, (performance.now() - S.gfx.bpT0) / 2100);
    var p = 220 * (1 - k);
    S.gfx.bpP = p;
    if (!S.gfx.bpMarkS && p <= step.sys) { S.gfx.bpMarkS = true; paintOverlayLive(); }
    if (!S.gfx.bpMarkD && p <= step.dia) { S.gfx.bpMarkD = true; paintOverlayLive(); }
    if (k >= 1) { S.gfx.phase = 'done'; paintAll(); }
    paintOverlayLive(); paintSceneLive();
  }

  /* ─────────────── 3D 파티클 브리지(뒤에서 정의) ─────────────── */
  var spawnBurst3 = function () {};
  var spawnShockwave = function () {};

  /* ─────────────── 화면 템플릿 ─────────────── */
  function stepLabel() {
    if (!S) return '';
    if (S.phase === 'prep') return '물품 준비';
    if (S.phase === 'done') return '성적표';
    var st = curStep();
    return (S.stepIdx + 1) + '/' + S.total + (st && st.tag ? ' · ' + st.tag : '');
  }
  function curInstruction() {
    if (!S) return '';
    if (S.hyg.open) return hygStepText(S.hyg) + ' — ' + hygMsgText(S.hyg);
    if (S.phase === 'prep') return '물품을 쟁반으로 옮겨 준비하세요';
    if (S.phase === 'done') return '실습 완료 — 성적표를 확인하세요';
    var step = curStep(); if (!step) return '';
    if (step.type === 'hotspot' && step.stages && !S.graded) {
      var stt = step.stages[S.gfx.stage || 0] || step.stages[step.stages.length - 1];
      if (stt && stt.prompt) return stt.prompt;
    }
    return step.q || step.tag || '';
  }
  function rootHTML() {
    return '<div class="s3d-root" id="s3d-root" data-phase="prep">' +
      '<header class="s3d-hud" id="s3d-hud"></header>' +
      '<div class="s3d-stage" id="s3d-stage">' +
        '<canvas id="s3d-canvas" class="s3d-canvas" aria-label="3D 간호 술기 시뮬레이터 무대"></canvas>' +
        '<div class="s3d-shade" aria-hidden="true"></div>' +
        '<div class="s3d-overlay" id="s3d-overlay"></div>' +
        '<div class="s3d-emr" id="s3d-emr"></div>' +
        '<div class="s3d-dlg" id="s3d-dlg"></div>' +
        '<div class="s3d-modal" id="s3d-modal"></div>' +
        '<div class="s3d-result" id="s3d-result"></div>' +
        '<div class="s3d-toastwrap" id="s3d-toastwrap"></div>' +
      '</div>' +
      '<div class="s3d-bottom" id="s3d-bottom">' +
        '<div class="s3d-dock" id="s3d-dock"></div>' +
        '<div class="s3d-chips" id="s3d-chips"></div>' +
      '</div>' +
    '</div>';
  }

  function paintHud() {
    if (!M || !M.refs.hud) return;
    var oc = M.refs.oscClockHtml || '';
    var done = !!S.hygiene;
    var cls = 'lab-score' + (S.score < 80 ? ' low' : S.score < 95 ? ' mid' : '');
    var h = '<button type="button" class="s3d-back hud-back" data-act="s3d-back" aria-label="나가기">←</button>' +
      '<div class="s3d-htitle"><b>' + esc(S.name) + '</b><span class="s3d-hstep"> · ' + esc(stepLabel()) + '</span></div>' +
      '<div class="s3d-hinstr" id="s3d-instr">' + esc(curInstruction()) + '</div>' +
      '<div class="hyg-bar ' + (done ? 'done' : 'need') + '" id="hyg-bar">' +
        '<span class="hyg-state" id="hud-hyg" role="status" aria-live="polite">' + (done ? '✓' : '⚠') + '<em>' + (done ? '손위생 완료' : '손위생 필요') + '</em></span>' +
        '<button type="button" class="hyg-act soap" data-act="hyg-open" data-m="soap" aria-label="물과 비누로 손씻기">🧼<span>물과 비누</span></button>' +
        '<button type="button" class="hyg-act gel" data-act="hyg-open" data-m="gel" aria-label="손소독제로 손위생">🧴<span>손소독제</span></button>' +
      '</div>' +
      oc +
      '<b class="' + cls + '" id="sim-score">' + S.score + '점</b>' +
      '<div class="hud-bar" aria-hidden="true"><i style="width:' + S.score + '%"></i></div>';
    M.refs.hud.innerHTML = h;
  }

  function paintToast() {
    if (!M || !M.refs.toastwrap) return;
    M.refs.toastwrap.innerHTML = S.msg ? '<div class="lab-toast s3d-toast ' + (S.msgKind || 'info') + '" role="status">' + esc(S.msg) + '</div>' : '';
  }

  /* ── 준비(Step 0) 오버레이: 물품 이름 태그(자동화·접근성 겸용) ── */
  function prepOverlayHTML() {
    var needN = S.items.filter(function (x) { return x.ok; }).length;
    var needGot = S.items.filter(function (x, ix) { return x.ok && S.tray[ix]; }).length;
    var h = '<div class="s3d-prephint"><span class="tag key">STEP 0 · 물품 준비</span>' +
      '<span class="s3d-traybadge" id="s3d-traybadge">쟁반 <b>' + needGot + '</b> / ' + needN + '</span></div>';
    h += trayPanelHTML();
    h += '<div class="s3d-items" id="s3d-items">';
    S.items.forEach(function (it, i) {
      var inTray = !!S.tray[i], bad = !!S.wrong[i];
      h += '<button type="button" class="lab-item sim-prep-item s3d-item' + (inTray ? ' picked' : '') + (bad ? ' wrong' : '') + '" data-act="lab-item" data-i="' + i + '" data-kind="' + esc(itemKind(it.name)) + '" aria-pressed="' + (inTray ? 'true' : 'false') + '"' + (bad ? ' disabled' : '') + '>' +
        '<span class="s3d-item-tag">' + esc(it.name) + '</span><span class="s3d-item-mk" aria-hidden="true">' + (inTray ? '✓' : bad ? '✗' : '') + '</span></button>';
    });
    h += '</div>';
    return h;
  }

  function zonePosStyle(z) {
    // 360×220 좌표계 → 스테이지 cover-fit 퍼센트
    var g = coverRect();
    var left = g.ox + (z.x - z.r) * g.sx, top = g.oy + (z.y - z.r) * g.sy;
    return 'left:' + (left * 100).toFixed(2) + '%;top:' + (top * 100).toFixed(2) + '%;width:' + (z.r * 2 * g.sx * 100).toFixed(2) + '%;height:' + (z.r * 2 * g.sy * 100).toFixed(2) + '%;';
  }

  function runTrayHTML(step) {
    var list = S23.trayFor ? S23.trayFor(S.id, step, S.stepIdx, S.steps) : null;
    if (!list || !list.length) return '';
    var keyBase = (step.tag || ('s' + S.stepIdx)) + '|' + S.stepIdx;
    var used = S.simTrayUsed || {};
    return '<aside class="sim-tray s3d-runtray" id="sim-tray" aria-label="준비된 물품 트레이"><div class="sim-tray-hd"><b>준비된 물품</b><small>물품을 탭해 적용</small></div><div class="sim-tray-list">' +
      list.map(function (it, i) {
        var k = keyBase + '|' + i, on = !!used[k];
        return '<button type="button" class="sim-tray-item s3d-trayitem' + (it[1] ? ' need' : ' trap') + (on ? ' used' : '') + '" data-act="sim-tray-item" data-i="' + i + '" aria-pressed="' + (on ? 'true' : 'false') + '"><span class="sti-ic" aria-hidden="true">' + itemGlyph(it[0]) + '</span><b>' + esc(it[0]) + '</b>' + (on ? '<small>적용 완료 ✓</small>' : '') + '</button>';
      }).join('') + '</div></aside>';
  }

  function trayMiniSvg() {
    return '<svg viewBox="0 0 48 26" class="s3d-tpsvg" aria-hidden="true"><defs><linearGradient id="s3dTrayG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3f8fb"/><stop offset="1" stop-color="#9fb2c0"/></linearGradient></defs><path d="M5 4 Q10 1 16 4 Q24 7 33 4 Q40 2 44 5 Q48 10 45 16 Q41 23 32 22 Q24 20 17 22 Q8 24 4 17 Q1 11 5 4 Z" fill="url(#s3dTrayG)" stroke="#ffffff" stroke-width="1.6"/><path d="M8 7 Q13 5 18 7 Q24 9 32 7 Q38 5 41 8 Q43 12 41 15 Q38 19 32 19 Q24 18 18 19 Q11 20 8 16 Q5 12 8 7 Z" fill="rgba(110,140,155,.35)"/></svg>';
  }
  function trayPanelHTML() {
    if (!S || S.phase === 'done' || S.hyg.open) return '';
    var step = S.phase === 'run' ? curStep() : null;
    var list = (step && S23.trayFor) ? S23.trayFor(S.id, step, S.stepIdx, S.steps) : null;
    var mine = S.trayOrder.filter(function (k) { return S.tray[k]; }).map(function (k) { return +k; });
    /* 실제 스테인리스 쟁반 일러스트(키드니 트레이) 배경 + 그 안에 담긴 물품 그림 오브젝트만 — 글씨 목록 없음 */
    var h = '<aside class="s3d-traypanel" id="s3d-traypanel" aria-label="쟁반과 준비한 물품(끌어다 사용)">';
    h += '<div class="s3d-tp-tray">' +
      '<svg class="s3d-tp-bg" viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden="true"><defs>' +
        '<linearGradient id="s3dTrayBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6fafc"/><stop offset=".45" stop-color="#cfdbe3"/><stop offset="1" stop-color="#93a7b5"/></linearGradient>' +
        '<linearGradient id="s3dTrayIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f8797"/><stop offset=".25" stop-color="#a9bcc9"/><stop offset="1" stop-color="#dfe9ef"/></linearGradient>' +
      '</defs>' +
      '<path d="M50 3 C76 3 97 16 97 36 C97 52 90 62 90 78 L90 222 C90 238 97 248 97 264 C97 284 76 297 50 297 C24 297 3 284 3 264 C3 248 10 238 10 222 L10 78 C10 62 3 52 3 36 C3 16 24 3 50 3 Z" fill="url(#s3dTrayBg)" stroke="#ffffff" stroke-width="2.4"/>' +
      '<path d="M50 11 C71 11 88 21 88 37 C88 50 82 61 82 78 L82 222 C82 239 88 250 88 263 C88 279 71 289 50 289 C29 289 12 279 12 263 C12 250 18 239 18 222 L18 78 C18 61 12 50 12 37 C12 21 29 11 50 11 Z" fill="url(#s3dTrayIn)" stroke="rgba(255,255,255,.65)" stroke-width="1.2"/>' +
      '</svg>' +
      '<div class="s3d-tp-objs" id="s3d-trayobjs">';
    if (list && list.length) {
      list.forEach(function (it, i) {
        var key = (step.tag || ('s' + S.stepIdx)) + '|' + S.stepIdx + '|' + i; var on = !!S.simTrayUsed[key];
        h += '<button type="button" class="s3d-obj s3d-trayobj sim-tray-item' + (it[1] ? ' need' : ' trap') + (on ? ' used' : '') + '" data-act="sim-tray-item" data-i="' + i + '" data-drag="traystep" aria-label="' + esc(it[0]) + (it[1] ? ' — 무대로 끌어다 적용' : '') + '" title="' + esc(it[0]) + '" aria-pressed="' + (on ? 'true' : 'false') + '"><span class="sti-ic" aria-hidden="true">' + itemGlyph(it[0]) + '</span>' + (on ? '<i class="s3d-obj-ok" aria-hidden="true">✓</i>' : '') + '</button>';
      });
      if (mine.length) h += '<i class="s3d-tp-div" aria-hidden="true"></i>';
    }
    mine.forEach(function (pi) {
      var it = S.items[pi]; if (!it) return;
      h += '<button type="button" class="s3d-obj tray-obj s3d-trayobj" data-act="tray-use" data-i="' + pi + '" data-drag="trayitem" aria-label="' + esc(it.name) + ' — 무대로 끌어다 사용" title="' + esc(it.name) + '"><span class="sti-ic" aria-hidden="true">' + itemGlyph(it.name) + '</span></button>';
    });
    if (!mine.length && !(list && list.length)) h += '<span class="s3d-tp-empty" aria-hidden="true">·</span>';
    h += '</div></div>';
    h += '<div class="s3d-tp-ct" aria-hidden="true"><b>' + (mine.length + (list ? list.filter(function (x) { return x[1]; }).length : 0)) + '</b></div>';
    h += '</aside>';
    return h;
  }

  function runOverlayHTML() {
    var step = curStep(); if (!step) return '';
    var g = S.gfx || {};
    var h = '<div class="s3d-stepbar"><span class="tag key">' + esc(step.tag || ('단계 ' + (S.stepIdx + 1))) + '</span><span class="s3d-stepno">STEP ' + (S.stepIdx + 1) + ' / ' + S.total + '</span></div>';
    h += trayPanelHTML();
    if (step.type === 'hotspot') {
      var stages = step.stages || [step]; var si = g.stage || 0; var stt = stages[si] || stages[stages.length - 1];
      var kind = stt.kind || 'zones';
      if (kind === 'ruler') {
        h += '<div class="s3d-ruler-wrap gfx-ruler-wrap" id="s3d-ruler" data-act="gfx-ruler" role="button" tabindex="0" aria-label="눈금 위에서 위치 선택">' +
          '<div class="s3d-ruler-line" id="s3d-ruler-line"></div><div class="s3d-ruler-read" id="s3d-ruler-read">눈금을 눌러 위치를 정하세요</div></div>';
      } else {
        h += '<div class="s3d-zones" id="s3d-zones">';
        (stt.zones || []).forEach(function (z, i) {
          var L = 'ABCDEFGH'.charAt(i) || String(i + 1);
          h += '<button type="button" class="s3d-zone hz' + (z.ok ? ' ok' : '') + '" data-act="gfx-hot" data-i="' + i + '" style="' + zonePosStyle(z) + '" aria-label="' + esc(L + ' · ' + z.label) + '"><b>' + L + '</b></button>';
        });
        h += '</div>';
      }
      if (stages.length > 1) h += '<div class="s3d-dots">' + stages.map(function (_, di) { return '<i class="' + (di < si ? 'done' : di === si ? 'now' : '') + '"></i>'; }).join('') + '</div>';
      if (g.note) h += '<div class="gfx-note ' + (g.ok === false ? 'bad' : 'ok') + ' s3d-note">' + esc(g.note) + '</div>';
    } else if (step.type === 'drape') {
      var labels = ['바깥쪽', '왼쪽', '오른쪽', '몸 쪽'];
      var spots = [[50, 16], [15, 52], [85, 52], [50, 86]];
      var opened = g.opened || [];
      h += '<div class="s3d-flaps">';
      labels.forEach(function (lb, i) {
        var op = opened.indexOf(i) !== -1;
        h += '<button type="button" class="s3d-flap drape-flap' + (op ? ' open' : '') + '" data-act="gfx-drape" data-i="' + i + '" style="left:' + spots[i][0] + '%;top:' + spots[i][1] + '%"' + (op ? ' disabled' : '') + '><span>' + (op ? '✓' : lb) + '</span></button>';
      });
      h += '</div>';
      if (g.note) h += '<div class="gfx-note ' + (g.ok === false ? 'bad' : 'ok') + ' s3d-note">' + esc(g.note) + '</div>';
    } else if (step.type === 'waste') {
      var sorted = g.sorted || {};
      var rest = (step.items || []).filter(function (it) { return !sorted[it.id]; });
      h += '<div class="gfx-waste s3d-waste"><div class="waste-items" id="waste-items">' +
        (rest.length ? rest.map(function (it) {
          return '<button type="button" class="waste-item s3d-waste-item' + (g.sel === it.id ? ' sel' : '') + '" data-act="waste-item" data-id="' + esc(it.id) + '" aria-pressed="' + (g.sel === it.id ? 'true' : 'false') + '"><span class="s3d-wic">' + itemGlyph(it.label) + '</span><span>' + esc(it.label) + '</span></button>';
        }).join('') : '<span class="s3d-muted">모두 분류했어요</span>') + '</div></div>';
      h += '<div class="waste-bins s3d-bins">' +
        '<button type="button" class="waste-bin sharp s3d-bin sharp" data-act="waste-bin" data-bin="sharp" aria-label="손상성 폐기물함"><span class="s3d-bin-ic">⚠</span><b>손상성 폐기물</b><small>바늘·카테터·주사침</small><em>' + (step.items || []).filter(function (it) { return sorted[it.id] === 'sharp'; }).map(function (it) { return esc(it.label) + ' ✓'; }).join(' · ') + '</em></button>' +
        '<button type="button" class="waste-bin general s3d-bin" data-act="waste-bin" data-bin="general" aria-label="일반 의료폐기물함"><span class="s3d-bin-ic">🗑</span><b>일반 의료폐기물</b><small>솜·거즈·장갑·도뇨관</small><em>' + (step.items || []).filter(function (it) { return sorted[it.id] === 'general'; }).map(function (it) { return esc(it.label) + ' ✓'; }).join(' · ') + '</em></button>' +
      '</div>';
      if (g.note) h += '<div class="gfx-note ' + (g.ok === false ? 'bad' : 'ok') + ' s3d-note">' + esc(g.note) + '</div>';
    } else if (step.type === 'disinfect') {
      var pct = Math.round((g.cov || 0) * 100);
      var dry = g.phase === 'dry';
      var dryLeft = dry ? Math.max(0, Math.ceil((g.dryEnd - nowMs()) / 1000)) : 0;
      h += '<div class="s3d-dis-ring" id="gfx-disinfect" role="application" aria-label="피부 소독 영역"><span class="s3d-dis-dot"></span><span class="s3d-dis-prog" id="s3d-dis-prog" style="--p:' + pct + '%"></span></div>' +
        '<div class="s3d-dis-read" id="disinfect-pct">덮은 면적 ' + pct + '% · 지름 ' + (((g.maxR || 0) * 2 * 22).toFixed(1)) + 'cm</div>' +
        (dry ? '<div class="gfx-note info s3d-note" id="disinfect-dry">💨 소독액 건조 중… <b id="dry-left">' + dryLeft + '</b>초 (문지르지 말고 기다리세요)</div>' : '');
      if (g.phase === 'done' && g.ok) h += '<div class="s3d-donecheck">✓</div>';
    } else if (step.type === 'angle') {
      var ang = g.angle == null ? 45 : g.angle, dep = g.depth || 0;
      h += '<div class="s3d-readout" id="angle-readout">' + ang + '° · 깊이 ' + dep + '%</div>' +
        '<div class="s3d-drag-hint">주사기를 드래그: ↔ 각도 · ↕ 깊이</div>';
    } else if (step.type === 'hold' && step.variant === 'cpr') {
      var bpm = Math.round(g.cprBpm || 0), cnt = Math.min(30, g.cprCount || 0), dpt = g.cprDepth || 0;
      h += '<button type="button" id="gauge-hold" class="gfx-hold-btn cpr-chest-hit s3d-chest-hit' + (S.graded ? ' done' : '') + '" aria-label="환자 흉부를 반복해서 눌러 가슴압박하기"><span class="cpr-pulse" aria-hidden="true"></span><span class="cpr-hit-tx">' + (S.graded ? '압박 완료' : '흉부 연타') + '</span></button>' +
        '<div class="cpr-hud s3d-cprhud" aria-live="polite">' +
          '<div class="cpr-cell"><small>압박 속도</small><b id="hold-val">' + bpm + '<em>회/분</em></b><span class="cpr-range">적정 100~120</span></div>' +
          '<div class="cpr-cell"><small>압박 횟수</small><b id="cpr-count">' + cnt + '<em>/30</em></b></div>' +
          '<div class="cpr-cell"><small>압박 깊이</small><b id="cpr-depth">' + (dpt ? dpt.toFixed(1) : '0.0') + '<em>cm</em></b><span class="cpr-range">적정 5~6</span></div>' +
        '</div>' +
        '<div class="cpr-meter"><span class="cpr-target"></span><i id="cpr-bpm-bar" style="width:' + Math.min(100, bpm ? (bpm / 160 * 100) : 0).toFixed(1) + '%"></i></div>';
    } else if (step.type === 'hold') {
      var v = g.val || 0, pctH = clamp(v / step.scaleMax * 100, 0, 100);
      var unit = step.unit || '%';
      var vTxt = (step.variant === 'o2') ? v.toFixed(1) + ' L/min' : (Math.round(v) + unit);
      h += '<button type="button" id="gauge-hold" class="gfx-hold-btn s3d-holdbtn" aria-label="' + esc(step.tag || '누르고 있기') + '"><span class="hold-ic" aria-hidden="true">👆</span>' + (step.variant === 'suction' ? '누르고 있으면 흡인 (10~15초)' : step.variant === 'o2' ? '누르고 있어 유량 조절' : '눌러서 조절') + '</button>' +
        '<div class="s3d-holdcard">' +
          '<div class="s3d-holdval" id="hold-val">' + esc(vTxt) + '</div>' +
          '<div class="s3d-holdmeter"><i id="hold-fill" style="width:' + pctH.toFixed(1) + '%"></i><span class="s3d-holdzone" style="left:' + (step.target[0] / step.scaleMax * 100).toFixed(1) + '%;width:' + ((step.target[1] - step.target[0]) / step.scaleMax * 100).toFixed(1) + '%"></span></div>' +
          '<div class="s3d-holdtarget">목표 ' + step.target[0] + '~' + step.target[1] + ' ' + esc(step.unit || '') + '</div>' +
        '</div>' +
        ((g.note && !S.graded) ? '<div class="gfx-note ' + (g.ok === false ? 'bad' : 'info') + ' s3d-note">' + esc(g.note) + '</div>' : '');
    } else if (step.type === 'vitals_thermo') {
      var doneT = g.phase === 'done';
      h += '<button type="button" id="thermo-hold" class="gfx-hold-btn s3d-holdbtn' + (doneT ? ' done' : '') + '" data-hold="thermo"><span class="hold-ic" aria-hidden="true">🌡</span>' + (doneT ? '측정 완료' : '체온계를 누르고 있어 측정') + '</button>' +
        '<div class="s3d-holdcard"><div class="s3d-holdval" id="thermo-read">' + (doneT ? esc(step.temp + '℃') : (g.val > 0 ? '· · ·' : '--.-')) + '</div>' +
        '<div class="s3d-holdmeter"><i id="thermo-bar" style="width:' + (doneT ? 100 : Math.round((g.val || 0) * 100)) + '%"></i></div>' +
        '<div class="s3d-holdtarget">' + (doneT ? '측정 완료 · 표시음 후 1~2분 더 두어요' : (S.id === 28 ? '신생아 액와 체온' : '액와(겨드랑이) 전자 체온계')) + '</div></div>';
    } else if (step.type === 'gauge_bp') {
      var bpTxt = g.phase === 'measuring' ? '바늘이 내려가는 동안 첫 소리(수축기)와 마지막 소리(이완기)를 기억하세요…' : (g.phase === 'done' ? '측정 완료! 눈금을 읽어 입력하세요.' : '');
      h += '<div class="s3d-bp-read" id="bp-live">' + esc(bpTxt) + '</div>' +
        '<button type="button" class="s3d-cta s3d-on-stage" data-act="bp-start" id="bp-start"' + (g.phase !== 'idle' ? ' disabled' : '') + '>벌브를 눌러 측정 시작</button>' +
        '<div class="s3d-bpinputs' + (g.phase === 'done' && !S.graded ? ' show' : '') + '"><label><span>수축기</span><input id="bp-sys" type="number" inputmode="numeric" placeholder="0"><em>mmHg</em></label><label><span>이완기</span><input id="bp-dia" type="number" inputmode="numeric" placeholder="0"><em>mmHg</em></label><button type="button" class="s3d-cta" data-act="bp-confirm">확인</button></div>';
    } else if (step.type === 'slider') {
      var sv = g.sliderVal == null ? sliderInitial(step) : g.sliderVal;
      if (isDripRateStep(step)) {
        var inR = sv >= step.target[0] - 1e-9 && sv <= step.target[1] + 1e-9;
        h += '<div class="s3d-readout" id="slider-val">' + esc(sliderText(step, sv)) + '</div>' +
          '<div class="s3d-drip-hud" id="s3d-drip-hud">' +
            '<div class="s3d-drip-cell"><small>실시간 방울 속도</small><b id="drip-rate">' + Math.round(g.measuredGtt || 0) + '<em>gtt/min</em></b></div>' +
            '<div class="s3d-drip-cell"><small>누적 방울</small><b id="drip-count">' + (g.dropCount || 0) + '<em>방울</em></b></div>' +
            '<div class="s3d-drip-fb' + (inR ? ' ok' : '') + '" id="drip-fb">' + (inR ? '✅ 적정 속도예요! 잘하고 있습니다' : ('처방 목표 ' + step.target[0] + '~' + step.target[1] + ' gtt/min')) + '</div>' +
          '</div>' +
          '<div class="s3d-drag-hint">수액 라인의 롤러 클램프를 위·아래로 드래그하세요</div>';
      } else {
        h += '<div class="s3d-readout" id="slider-val">' + esc(sliderText(step, sv)) + '</div>' +
          (step.variant === 'bed' ? '<div class="s3d-drag-hint">침대 등받이를 위·아래로 드래그해 각도를 올리세요</div>' : '<div class="s3d-drag-hint">도구를 좌우로 드래그해 값을 맞추세요</div>');
      }
    } else if (step.type === 'choice' || step.type === 'num' || step.type === 'order') {
      h += qcardHTML(step);
    } else if (step.type === 'rx') {
      // EMR 태블릿이 단계 무대 자체
    }
    if (S.gfx && S.gfx.note && !S.graded && ['choice', 'num', 'order', 'hotspot', 'drape', 'waste', 'disinfect', 'hold', 'vitals_thermo', 'slider', 'angle'].indexOf(step.type) !== -1 && step.type !== 'hold' && step.type !== 'vitals_thermo' && step.type !== 'hotspot' && step.type !== 'drape' && step.type !== 'waste' && step.type !== 'disinfect') {
      h += '<div class="gfx-note ' + (S.gfx.ok === false ? 'bad' : 'ok') + ' s3d-note">' + esc(S.gfx.note) + '</div>';
    }
    return h;
  }

  function qcardHTML(step) {
    var quiet = false;
    var answered = S.graded;
    var h = '<section class="s3d-qcard lab-step">';
    var emer = '';
    if (step.type === 'choice') {
      var kind = step.scenarioKind ? ('scn-' + step.scenarioKind) : (step.emergency ? 'event' : '');
      if (step.scenarioKind === 'assess') emer = '<div class="osce-scenario-banner scn-assess"><b>🩺 환자 사정 · 대화</b><span>' + esc(step.scenarioBanner || '') + '</span></div>';
      else if (step.scenarioKind === 'talk') emer = '<div class="osce-scenario-banner scn-assess"><b>💬 환자 확인 · 설명</b><span>' + esc(step.scenarioBanner || '') + '</span></div>';
      else if (step.scenarioKind === 'cond') emer = '<div class="osce-scenario-banner scn-cond"><b>🩺 환자 맞춤 처치</b><span>' + esc(step.scenarioBanner || '') + '</span></div>';
      else if (step.scenarioKind === 'post') emer = '<div class="osce-scenario-banner scn-post"><b>📋 보고 · 간호기록</b><span>' + esc(step.scenarioBanner || '') + '</span></div>';
      else if (step.scenarioKind === 'judge') emer = '<div class="osce-scenario-banner scn-judge"><b>⚖️ 임상 판단 함정</b><span>' + esc(step.scenarioBanner || '') + '</span></div>';
      else if (step.scenarioKind === 'event' || (step.emergency && step.scenarioKind)) emer = '<div class="osce-emergency-banner"><b>🚨 돌발 반응 · ' + esc(step.tag || '') + '</b><span>' + esc(step.emergency || step.scenarioBanner || '') + '</span></div>';
      else if (step.emergency) emer = '<div class="osce-emergency-banner"><b>🚨 ' + (step.scenarioKind === 'mid' ? '시술 중 반응' : '돌발 상황') + '</b><span>' + esc(step.emergency) + '</span></div>';
      h += '<div class="lab-q">' + esc(step.q || '') + '</div>' + emer + '<div class="simopts lab-opts s3d-opts">';
      (step.opts || []).forEach(function (o, oi) {
        var cls = 'simopt lab-opt s3d-opt';
        if (answered) { if (o.ok) cls += ' correct'; else if (oi === S.pick) cls += ' wrong'; else cls += ' dim'; }
        h += '<button type="button" class="' + cls + '" data-act="lab-opt" data-i="' + oi + '"' + (answered ? ' disabled' : '') + '><span class="ltr">' + ['A', 'B', 'C', 'D', 'E'][oi] + '</span><span>' + esc(o.t) + '</span></button>';
      });
      h += '</div>';
      if (answered) {
        var chosen = (step.opts || [])[S.pick]; var okOpt = (step.opts || []).filter(function (o) { return o.ok; })[0];
        var ptsC = step.pts || (step.emergency ? 5 : 2);
        h += chosen && chosen.ok ? '<div class="lab-fb ok"><b>정답!</b> ' + esc(chosen.fb) + '</div>' : '<div class="lab-fb bad"><b>오답 −' + ptsC + '점</b> ' + esc(chosen ? chosen.fb : '') + '<div class="ans"><b>정답: ' + esc(okOpt ? okOpt.t : '') + '</b><br>' + esc(okOpt ? okOpt.fb : '') + '</div></div>';
      }
    } else if (step.type === 'num') {
      var correctNum = answered && Math.abs(S.pick - step.answer) <= (step.tol || 0) + 1e-9;
      h += '<div class="lab-q">' + esc(step.q || '') + '</div>' +
        '<div class="lab-num-row"><input id="lab-num" type="number" inputmode="decimal" step="any" placeholder="숫자 입력" value="' + esc(S.numVal) + '"' + (answered ? ' disabled' : '') + ' aria-label="답 입력"><span class="lab-unit">' + esc(step.unit || '') + '</span></div>' +
        (!answered ? '<button type="button" class="btn primary block" data-act="lab-num-submit">확인</button>' : '') +
        (answered ? (correctNum ? '<div class="lab-fb ok"><b>정답!</b> ' + esc(step.fb) + '</div>' : '<div class="lab-fb bad"><b>오답 −2점</b> 정답은 <b>' + esc(String(step.answer)) + ' ' + esc(step.unit || '') + '</b>입니다. ' + esc(step.fb) + '</div>') : '');
    } else if (step.type === 'order') {
      var showAns = answered;
      h += '<div class="lab-q">' + esc(step.q || '') + '</div>';
      h += '<div class="lab-ord-ans">' + (S.order.length ? S.order.map(function (idx, pos) {
        var good = showAns ? idx === pos : null;
        return '<div class="lab-ord-item' + (showAns ? (good ? ' ok' : ' bad') : '') + '"><span class="n">' + (pos + 1) + '</span><span class="t">' + esc(step.items[idx]) + '</span>' + (showAns ? '<span class="mk">' + (good ? '✓' : '✗') + '</span>' : '') + '</div>';
      }).join('') : '<div class="placeholder">아래 보기에서 순서대로 눌러 보세요.</div>') + '</div>';
      if (!answered) {
        var left = S.orderPool.filter(function (idx) { return S.order.indexOf(idx) === -1; });
        h += '<div class="quiz-pool lab-ord-pool">' + left.map(function (idx) { return '<button type="button" class="pool-item" data-act="lab-ord-pick" data-i="' + idx + '"><span class="txt">' + esc(step.items[idx]) + '</span><span class="plus">+</span></button>'; }).join('') + '</div>' +
          '<div class="quiz-actions">' + (S.order.length ? '<button type="button" class="btn sm" data-act="lab-ord-undo">마지막 빼기</button>' : '') +
          '<button type="button" class="btn primary sm" data-act="lab-ord-submit"' + (S.order.length === step.items.length ? '' : ' disabled') + '>순서 확인</button></div>';
      } else {
        var badN = S.order.filter(function (idx, pos) { return idx !== pos; }).length;
        h += '<div class="lab-fb ' + (badN ? 'bad' : 'ok') + '"><b>' + (badN ? '순서 오류 ' + badN + '곳 (−' + badN + '점)' : '정답!') + '</b> ' + esc(step.fb) + '<div class="ans"><b>정답 순서</b><br>' + step.items.map(function (tx, i) { return (i + 1) + '. ' + esc(tx); }).join('<br>') + '</div></div>';
      }
    }
    h += '</section>';
    return h;
  }

  /* ── 하단 도크(단계별 조작 컨트롤 + 다음 버튼) ── */
  function dockHTML() {
    if (!S) return '';
    if (S.hyg.open) return '<div class="s3d-docknote">무대 위 손·디스펜서를 직접 조작해 손위생을 완료하세요</div>';
    if (S.phase === 'prep') {
      var picked = trayCount();
      var needN = S.items.filter(function (x) { return x.ok; }).length;
      var label = picked ? (picked + '개 담음 · 시술 무대 시작 →') : '물품을 쟁반으로 옮겨 주세요';
      return '<div class="s3d-prepdock">' +
        (!S.isOsce ? '<button type="button" class="s3d-link osce-from-lab" data-act="osce-from-lab" data-id="' + S.id + '">🎲 다른 상황(랜덤 케이스)</button>' : '') +
        '<span class="s3d-dockhint">물품을 드래그하거나 탭해 쟁반에 담으세요 · 함정 물품은 −2점</span>' +
        '<button type="button" class="btn primary s3d-cta" data-act="lab-prep-done"' + (picked ? '' : ' disabled') + '>' + label + '</button>' +
      '</div>';
    }
    if (S.phase === 'done') return '';
    var step = curStep(); if (!step) return '';
    var g = S.gfx || {};
    var html = '';
    if (S.graded) {
      var fb = '';
      if (step.type === 'rx' || step.type === 'choice' || step.type === 'num' || step.type === 'order') fb = '';
      else {
        var okStep = g.ok !== false;
        fb = '<div class="lab-fb ' + (okStep ? 'ok' : 'bad') + ' s3d-fb"><b>' + (okStep ? '성공!' : '확인 필요') + '</b> ' + esc((!okStep && g.note) ? g.note : (step.fb || '')) + '</div>';
      }
      html += '<div class="s3d-gradedbar">' + fb + '<button type="button" class="btn primary s3d-cta" data-act="lab-next">' + (S.stepIdx === S.total - 1 ? '결과 보기' : '다음 단계 →') + '</button></div>';
      return html;
    }
    if (step.type === 'slider') {
      var v = g.sliderVal == null ? sliderInitial(step) : g.sliderVal;
      html += '<div class="s3d-ctl"><label class="s3d-rng"><span>' + esc(step.tag || '수치 조절') + '</span>' +
        '<input id="gfx-slider" type="range" min="' + step.min + '" max="' + step.max + '" step="' + step.step + '" value="' + v + '" aria-label="' + esc(step.tag || '수치 조절') + '">' +
        '<output id="s3d-slider-out">' + esc(sliderText(step, v)) + '</output></label>' +
        '<button type="button" class="btn primary s3d-cta" data-act="gfx-slider-submit">이 값으로 확인</button></div>';
      return html;
    }
    if (step.type === 'angle') {
      var ang = g.angle == null ? 45 : g.angle, dep = g.depth || 0;
      html += '<div class="s3d-ctl s3d-angle-ctl"><label class="s3d-rng"><span>각도</span><input id="ang-range" type="range" min="0" max="90" step="1" value="' + ang + '" aria-label="삽입 각도"><output id="ang-out">' + ang + '°</output></label>' +
        '<label class="s3d-rng"><span>깊이</span><input id="dep-range" type="range" min="0" max="100" step="1" value="' + dep + '" aria-label="삽입 깊이"><output id="dep-out">' + dep + '%</output></label>' +
        '<button type="button" class="btn primary s3d-cta" data-act="gfx-angle-submit">삽입 확인</button></div>';
      return html;
    }
    if (step.type === 'gauge_bp' && g.phase === 'done') {
      return '<div class="s3d-docknote">무대의 눈금을 읽고 수축기·이완기 혈압을 입력하세요</div>';
    }
    if (step.type === 'rx') {
      return '<div class="s3d-docknote">무대의 EMR 태블릿에서 5 Rights 6항목을 하나씩 눌러 대조하세요</div>';
    }
    if (step.type === 'hold' && step.variant === 'cpr') {
      return '<div class="s3d-docknote">무대의 마네킹 흉부를 100~120회/분 속도로 30회 직접 연타하세요</div>';
    }
    if (step.type === 'hold' || step.type === 'vitals_thermo') {
      return '<div class="s3d-docknote">' + esc(step.q || '') + '</div>';
    }
    if (step.type === 'disinfect') {
      return '<div class="s3d-docknote">' + esc(step.q || '') + '</div>';
    }
    if (step.type === 'hotspot') {
      var stages = step.stages || [step]; var stt = stages[g.stage || 0] || stages[stages.length - 1];
      if ((stt.kind || 'zones') === 'zones') {
        return '<div class="s3d-legend hz-legend">' + (stt.zones || []).map(function (z, i) { return '<span class="hz-lg"><b>' + ('ABCDEFGH'.charAt(i) || (i + 1)) + '</b>' + esc(z.label || '') + '</span>'; }).join('') + '</div>';
      }
      return '<div class="s3d-docknote">' + esc(step.q || '') + '</div>';
    }
    if (step.type === 'drape' || step.type === 'waste') {
      return '<div class="s3d-docknote">' + esc(step.q || '') + '</div>';
    }
    return html || '<div class="s3d-docknote">' + esc(step.q || '') + '</div>';
  }

  function chipsHTML() {
    if (!S || S.phase === 'done') return '';
    var d = S.simIdDone || {};
    var emrOn = S.emrOpen || S.rxOpen || (S.phase === 'run' && curStep() && curStep().type === 'rx');
    return '<button type="button" class="s3d-chip sim-pa-btn' + (d.intro ? ' done' : '') + '" data-act="sim-intro">' + (d.intro ? '✓ ' : '') + '자기소개</button>' +
      '<button type="button" class="s3d-chip sim-pa-btn' + (d.identify ? ' done' : '') + '" data-act="sim-identify">' + (d.identify ? '✓ ' : '') + '대상자 확인</button>' +
      '<button type="button" class="s3d-chip sim-pa-btn' + (d.purpose ? ' done' : '') + '" data-act="sim-purpose">' + (d.purpose ? '✓ ' : '') + '목적 설명</button>' +
      '<button type="button" class="s3d-chip s3d-emrchip' + (emrOn ? ' on' : '') + (S.rxChecked ? ' checked' : '') + '" data-act="sim-emr">🩺 EMR' + (S.med && !S.rxChecked ? ' · 처방확인' : '') + '</button>';
  }

  /* ── 환자 대화 팝업(무대 위 컴팩트 말풍선 + 3지선다) ── */
  function paintDlg() {
    if (!M || !M.refs.dlg) return;
    var d = S && S.simDlg;
    if (!d) { M.refs.dlg.innerHTML = ''; return; }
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
    M.refs.dlg.innerHTML = '<section class="sim-dlg s3d-dlgcard' + (d.answered ? ' answered' : '') + '" id="sim-dlg" aria-label="실시간 환자 멘트 대응">' +
      '<div class="sim-dlg-bubble"><span class="sim-dlg-who">' + esc(who) + '</span><p>“' + esc(d.say) + '”</p></div>' +
      (!d.answered ? '<div class="sim-dlg-opts">' + opts + '</div><p class="sim-dlg-hint">환자에게 가장 적절한 간호사 응대를 고르세요.</p>' : fb) +
    '</section>';
  }

  /* ── EMR 태블릿(무대 안 3D 차트 뷰) ── */
  function emrTabletHTML(expanded) {
    var med = S.med; var fields = medFields();
    var p = S.patient || {}; var v = S.vitals || {};
    var isRxStep = S.phase === 'run' && curStep() && curStep().type === 'rx';
    var doneN = fields.filter(function (_, i) { return !!S.rxDone[i]; }).length;
    var h = '';
    if (!expanded) {
      // 접힌 활력징후 모니터 스트립
      return '<div class="s3d-vitals" role="button" tabindex="0" data-act="rx-open" aria-label="EMR 태블릿 열기">' +
        '<span class="s3d-vt-tag">🩺 EMR</span>' +
        '<span class="s3d-vt-item"><small>HR</small><b>' + (v.hr != null ? v.hr : '—') + '</b></span>' +
        '<span class="s3d-vt-item"><small>BP</small><b>' + (v.sys != null ? (v.sys + '/' + v.dia) : '—') + '</b></span>' +
        '<span class="s3d-vt-item"><small>RR</small><b>' + (v.rr != null ? v.rr : '—') + '</b></span>' +
        '<span class="s3d-vt-item"><small>BT</small><b>' + (v.bt != null ? v.bt : '—') + '</b></span>' +
        '<span class="s3d-vt-item"><small>SpO₂</small><b>' + (v.spo2 != null ? v.spo2 : '—') + '</b></span>' +
        '<span class="s3d-vt-allergy' + (p.allergy && p.allergy !== '없음' ? ' warn' : '') + '">알레르기 ' + esc(p.allergy || '없음') + '</span>' +
        (med && !S.rxChecked ? '<span class="s3d-vt-need">처방 확인 필요</span>' : '') +
      '</div>';
    }
    var ecg = '<svg class="s3d-ecg" viewBox="0 0 120 28" preserveAspectRatio="none" aria-hidden="true"><polyline class="s3d-ecg-line" points="0,18 12,18 17,8 22,24 27,14 34,18 46,18 51,6 56,25 62,14 70,18 84,18 90,6 96,25 102,14 110,18 120,18"/></svg>';
    h += '<div class="s3d-tablet' + (S.rxOpen || isRxStep ? ' gfx-modal' : '') + '" role="dialog" aria-label="임상 EMR 태블릿 · 환자 상태와 5 Rights 대조">' +
      '<div class="s3d-tb-hd"><b>🩺 EMR 태블릿</b><span>' + esc(p.room || '병동') + ' · ' + esc(p.regNo || '—') + '</span>' + ((S.rxOpen && !isRxStep) || (S.emrOpen && !isRxStep) ? '<button type="button" class="s3d-tb-x" data-act="rx-close" aria-label="EMR 닫기">×</button>' : '') + '</div>' +
      '<div class="s3d-tb-body">' +
        '<div class="s3d-tb-left">' +
          '<div class="s3d-pt"><b class="s3d-pt-name">' + esc(p.name || '대상자') + '</b><span class="s3d-pt-meta">' + esc((p.sex === 'M' ? '남' : '여') + ' / ' + (p.age != null ? p.age + '세' : '—')) + ' · ' + esc((p.ageGroup === 'senior' ? '고령' : p.ageGroup === 'child' ? '소아' : p.ageGroup === 'newborn' ? '신생아' : '성인')) + '</span>' +
            '<span class="s3d-allergy' + (p.allergy && p.allergy !== '없음' ? ' warn' : '') + '">⚠ 알레르기: ' + esc(p.allergy || '없음') + '</span></div>' +
          '<div class="s3d-diag"><small>진단·입원정보</small><b>' + esc(p.dx || (S.osceCase && S.osceCase.label) || S.name) + '</b></div>' +
          '<div class="s3d-monitor" aria-label="바이탈 모니터">' + ecg +
            '<div class="s3d-vitals-grid">' +
              '<div><small>HR</small><b>' + (v.hr != null ? v.hr : '—') + '</b><em>회/분</em></div>' +
              '<div><small>BP</small><b>' + (v.sys != null ? (v.sys + '/' + v.dia) : '—') + '</b><em>mmHg</em></div>' +
              '<div><small>RR</small><b>' + (v.rr != null ? v.rr : '—') + '</b><em>회/분</em></div>' +
              '<div><small>BT</small><b>' + (v.bt != null ? v.bt : '—') + '</b><em>℃</em></div>' +
              '<div><small>SpO₂</small><b>' + (v.spo2 != null ? v.spo2 : '—') + '</b><em>%</em></div>' +
            '</div>' +
          '</div>' +
          '<div class="s3d-rxtext"><small>처방 · 상황</small><p>' + esc(S.rxText || '처방 정보 없음') + '</p></div>' +
        '</div>' +
        '<div class="s3d-tb-right">' +
          '<div class="s3d-5r-hd"><b>5 Rights 대조</b><span class="s3d-5r-n">' + doneN + ' / ' + fields.length + ' 확인</span></div>';
    if (fields.length) {
      h += '<div class="rx-card s3d-5r">';
      fields.forEach(function (f, i) {
        var on = !!S.rxDone[i];
        h += '<button type="button" class="rx-field s3d-rxf' + (on ? ' on' : '') + '" data-act="rx-tap" data-i="' + i + '" aria-pressed="' + (on ? 'true' : 'false') + '"><span class="s3d-rxr">' + esc(RIGHTS[i] || '확인') + '</span><span class="rx-txt">' + esc(f) + '</span><span class="mk">' + (on ? '✓' : '') + '</span></button>';
      });
      h += '</div>';
      if (isRxStep) h += '<button type="button" class="btn primary block s3d-rxdone" data-act="rx-step-done"' + (doneN === fields.length ? '' : ' disabled') + '>처방 확인 완료</button>';
      else h += '<button type="button" class="btn primary block s3d-rxdone" data-act="rx-confirm"' + (doneN === fields.length ? '' : ' disabled') + '>처방 확인 완료 (' + doneN + '/' + fields.length + ')</button>';
    } else {
      h += '<p class="s3d-muted">이 술기는 별도 투약 처방이 없습니다. 환자 상태를 확인했으면 닫으세요.</p><button type="button" class="btn primary block" data-act="rx-close">닫기</button>';
    }
    h += '</div></div></div>';
    return h;
  }
  function paintEmr() {
    if (!M || !M.refs.emr) return;
    var step = S && S.phase === 'run' ? curStep() : null;
    var isRxStep = !!(step && step.type === 'rx');
    var expanded = !!(S && (S.rxOpen || isRxStep || (S.emrOpen && !S.hyg.open)));
    if (!S || S.phase === 'done' || S.hyg.open) { M.refs.emr.innerHTML = ''; M.refs.emr.className = 's3d-emr'; if (M.root) M.root.setAttribute('data-emr', '0'); return; }
    if (!expanded) {
      // 접힌 활력징후 스트립은 무대 상단 우측에 고정
      M.refs.emr.className = 's3d-emr collapsed';
      M.refs.emr.innerHTML = emrTabletHTML(false);
      if (M.root) M.root.setAttribute('data-emr', '0');
    } else {
      M.refs.emr.className = 's3d-emr expanded';
      M.refs.emr.innerHTML = emrTabletHTML(true);
      if (M.root) M.root.setAttribute('data-emr', '1');
      // 투약 단계에서는 EMR을 5 Rights 대조에 집중한 슬림 패널로 (모니터•진단 접기)
      if (isRxStep) {
        var mon = M.refs.emr.querySelector('.s3d-monitor'); if (mon) mon.style.display = 'none';
        var dg = M.refs.emr.querySelector('.s3d-diag'); if (dg) dg.style.display = 'none';
      }
    }
  }

  /* ── 손위생·수액 점검 패널(무대 안 글래스 패널) ── */
  function paintModal() {
    if (!M || !M.refs.modal) return;
    if (!S || S.phase === 'done') { M.refs.modal.innerHTML = ''; M.refs.modal.className = 's3d-modal'; return; }
    if (S.hyg.open) { M.refs.modal.className = 's3d-modal'; M.refs.modal.innerHTML = ''; return; }
    if (S.fluidOpen != null && S.fluid) {
      var f = S.fluid;
      var doneN = (f.checks || []).filter(function (_, i) { return !!S.fluidDone[i]; }).length;
      M.refs.modal.className = 's3d-modal show';
      M.refs.modal.innerHTML = '<div class="s3d-fluidpanel gfx-modal" role="dialog" aria-label="수액·약물 점검">' +
        '<div class="s3d-hyg-hd"><b>💧 수액 · 약물 점검</b><button type="button" class="s3d-tb-x" data-act="fluid-close" aria-label="닫기">×</button></div>' +
        '<p class="gm-sub"><b>' + esc(f.name) + '</b> · 유효기간 ' + esc(f.expiry) + '</p>' +
        '<div class="rx-card s3d-fluidrows">' + (f.checks || []).map(function (ck, i) {
          var on = !!S.fluidDone[i];
          return '<button type="button" class="rx-field' + (on ? ' on' : '') + '" data-act="fluid-tap" data-i="' + i + '" aria-pressed="' + (on ? 'true' : 'false') + '"><span class="rx-txt">' + esc(ck) + '</span><span class="mk">' + (on ? '✓' : '') + '</span></button>';
        }).join('') + '</div>' +
        '<button type="button" class="btn primary block" data-act="fluid-confirm"' + (doneN === (f.checks || []).length ? '' : ' disabled') + '>이상 없음 · 쟁반에 담기</button>' +
      '</div>';
      return;
    }
    M.refs.modal.className = 's3d-modal';
    M.refs.modal.innerHTML = '';
  }
  function paintHyg() {
    if (!M || !S || !S.hyg.open) return;
    var hy = S.hyg; var prog = hy.prog || 0;
    var rc = document.getElementById('hyg-ring-c');
    if (rc) { var c = 2 * Math.PI * 14; rc.setAttribute('stroke-dasharray', c.toFixed(1)); rc.setAttribute('stroke-dashoffset', (c * (1 - prog)).toFixed(1)); }
    var pc = document.getElementById('hyg-pct'); if (pc) pc.textContent = Math.round(prog * 100) + '%';
    var st = document.getElementById('hyg-step'); if (st) st.textContent = hygStepText(hy);
    var msg = document.getElementById('hyg-msg'); if (msg) msg.textContent = hygMsgText(hy);
    var dots = document.querySelectorAll('.s3d-hygpill .hyg-progress-dots i');
    for (var i = 0; i < dots.length; i++) dots[i].className = (i < (hy.step || 0)) ? 'on' : '';
    var hl = M.refs.overlay.querySelector('.s3d-hyghl .s3d-hyghl-p'); if (hl) hl.style.setProperty('--p', Math.round((hy.rubP || 0) * 100) + '%');
    var instr = document.getElementById('s3d-instr'); if (instr) instr.textContent = hygStepText(hy) + ' — ' + hygMsgText(hy);
  }

  /* ── 성적표(연습 모드) ── */
  function paintResult() {
    if (!M || !M.refs.result) return;
    if (!S || S.phase !== 'done' || !S.result) { M.refs.result.innerHTML = ''; M.refs.result.className = 's3d-result'; return; }
    var rp = S.result; var errors = rp.errors || [];
    var r = 40, c = 2 * Math.PI * r, off = c * (1 - rp.pct / 100);
    M.refs.result.className = 's3d-result show';
    M.refs.result.innerHTML = '<div class="card report lab-result s3d-resultcard" id="lab-result">' +
      '<div class="report-hero">' +
        '<div class="score-ring' + (rp.pass ? '' : ' fail') + '"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="track" cx="50" cy="50" r="40" fill="none" stroke-width="9"></circle><circle class="val" cx="50" cy="50" r="40" fill="none" stroke-width="9" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"></circle></svg><div class="inner"><b>' + rp.pct + '</b><span>점</span></div></div>' +
        '<div class="txt"><div class="verdict ' + (rp.pass ? 'pass' : 'fail') + '">' + (rp.pass ? '실습 합격 (PASS)' : '재도전 (80점 미만)') + '</div>' +
        '<div class="detail">' + rp.pct + ' / 100점 · ' + fmtTime(rp.elapsed) + ' 소요 · 최고 ' + rp.best + '점</div></div>' +
      '</div>' +
      '<div class="kv"><div class="cell"><div class="k">점수</div><div class="v">' + rp.pct + ' / 100점</div></div>' +
        '<div class="cell"><div class="k">실수</div><div class="v">' + errors.length + '건</div></div>' +
        '<div class="cell"><div class="k">소요 시간</div><div class="v">' + fmtTime(rp.elapsed) + '</div></div>' +
        '<div class="cell"><div class="k">최고 기록</div><div class="v">' + rp.best + '점</div></div></div>' +
      '<h3 class="section-title">실수 기록 (' + errors.length + '개)</h3>' +
      (errors.length ? '<div class="ded-list">' + errors.map(function (e) { return '<div class="ded-item"><div class="top"><span class="tag warn">실수</span><span class="pt">−' + e.pts + '점</span></div><div class="why">' + esc(e.text) + '</div></div>'; }).join('') + '</div>' : '<p class="small muted">실수 없이 완벽하게 해냈어요!</p>') +
      '<div class="quiz-actions"><button type="button" class="btn primary" data-act="lab-retry">다시 실습</button>' +
        '<button type="button" class="btn" data-act="simtab" data-tab="scenario">상황 퀴즈 보기</button>' +
        '<a class="btn" href="#/s/' + S.id + '/tasks">체크리스트로 복습</a></div>' +
    '</div>';
  }

  /* ── 전체 페인트 ── */
  var lastSceneSig = '';
  function sceneSig() {
    if (!S) return '';
    var st = curStep();
    if (S.hyg.open) return 'hyg:' + S.hyg.method + ':' + S.hyg.phase;
    if (S.phase === 'prep') return 'prep';
    if (S.phase === 'done') return 'done';
    return 'run:' + S.stepIdx + ':' + (st && st.type) + ':' + (S.gfx.stage || 0) + ':' + ((st && st.variants) || '') + ':' + (st && st.mode || '');
  }
  function paintAll() { refreshAll(false); }
  function refreshAll(forceScene) {
    if (!M || !S) return;
    M.refs.root.setAttribute('data-phase', S.hyg.open ? 'hygiene' : S.phase);
    var st = curStep();
    M.refs.root.setAttribute('data-step', S.hyg.open ? 'hygiene' : (S.phase === 'run' && st ? (st.type + (st.variant ? '-' + st.variant : '')) : S.phase));
    paintHud(); paintDock(); paintChips(); paintOverlay(); paintEmr(); paintDlg(); paintModal(); paintToast(); paintResult();
    var sig = sceneSig();
    if (forceScene || sig !== lastSceneSig) { lastSceneSig = sig; buildWorld(); }
    paintHotspotPositions();
  }
  function paintChips() { if (M && M.refs.chips) M.refs.chips.innerHTML = chipsHTML(); }
  function bindDockInputs() { /* 입력은 루트 위임(input)으로 처리 */ }
  function paintSceneLive() { paintOverlayLive(); if (M) paintHotspotPositions(); }
  function syncPrepScene() { if (M) buildWorld(); }
  function paintDock() { if (M && M.refs.dock) { M.refs.dock.innerHTML = dockHTML(); bindDockInputs(); } }
  function paintOverlay() { if (M && M.refs.overlay) M.refs.overlay.innerHTML = S ? (S.hyg.open ? hygieneOverlayHTML() : S.phase === 'prep' ? prepOverlayHTML() : S.phase === 'run' ? runOverlayHTML() : '') : ''; if (M) paintHotspotPositions(); }
  function paintOverlayLive() {
    if (!M || !S) return;
    var step = curStep(); if (!step) return;
    if (step.type === 'disinfect') {
      var pct = Math.round((S.gfx.cov || 0) * 100);
      var el = document.getElementById('disinfect-pct'); if (el) el.textContent = '덮은 면적 ' + pct + '% · 지름 ' + (((S.gfx.maxR || 0) * 2 * 22).toFixed(1)) + 'cm';
      var pr = document.getElementById('s3d-dis-prog'); if (pr) pr.style.setProperty('--p', pct + '%');
    } else if (step.type === 'gauge_bp') {
      var bl = document.getElementById('bp-live'); if (bl) bl.textContent = S.gfx.phase === 'measuring' ? ('바늘이 내려가는 동안 첫 소리(수축기)와 마지막 소리(이완기)를 기억하세요…') : (S.gfx.phase === 'done' ? '측정 완료! 눈금을 읽어 입력하세요.' : '');
    } else if (step.type === 'angle') {
      var ro = document.getElementById('angle-readout'); if (ro) ro.textContent = (S.gfx.angle == null ? 45 : S.gfx.angle) + '° · 깊이 ' + (S.gfx.depth || 0) + '%';
    } else if (step.type === 'slider' || step.type === 'hold' || step.type === 'vitals_thermo') {
      var sv = document.getElementById('slider-val'); if (sv && step.type === 'slider') sv.textContent = sliderText(step, S.gfx.sliderVal == null ? sliderInitial(step) : S.gfx.sliderVal);
      if (step.type === 'slider' && isDripRateStep(step)) syncDripDom(step);
    }
    paintDockLive();
  }
  function syncDripDom(step) {
    if (!S) return;
    var rateEl = document.getElementById('drip-rate'), cEl = document.getElementById('drip-count'), fbEl = document.getElementById('drip-fb');
    var sv = S.gfx.sliderVal == null ? sliderInitial(step) : S.gfx.sliderVal;
    var inR = sv >= step.target[0] - 1e-9 && sv <= step.target[1] + 1e-9;
    if (rateEl) rateEl.innerHTML = (S.gfx.measuredGtt ? Math.round(S.gfx.measuredGtt) : 0) + '<em>gtt/min</em>';
    if (cEl) cEl.innerHTML = (S.gfx.dropCount || 0) + '<em>방울</em>';
    if (fbEl) { fbEl.textContent = inR ? '✅ 적정 속도예요! 잘하고 있습니다' : ('처방 목표 ' + step.target[0] + '~' + step.target[1] + ' gtt/min'); fbEl.className = 's3d-drip-fb' + (inR ? ' ok' : ''); }
    paintDockLive();
  }
  function paintDockLive() {
    if (!M || !S) return;
    var step = curStep(); if (!step) return;
    if (step.type === 'angle') {
      var ao = document.getElementById('ang-out'), doo = document.getElementById('dep-out');
      if (ao) ao.textContent = (S.gfx.angle == null ? 45 : S.gfx.angle) + '°';
      if (doo) doo.textContent = (S.gfx.depth || 0) + '%';
      var ar = document.getElementById('ang-range'), dr = document.getElementById('dep-range');
      if (ar && +ar.value !== (S.gfx.angle == null ? 45 : S.gfx.angle)) ar.value = S.gfx.angle == null ? 45 : S.gfx.angle;
      if (dr && +dr.value !== (S.gfx.depth || 0)) dr.value = S.gfx.depth || 0;
    } else if (step.type === 'slider') {
      var so = document.getElementById('s3d-slider-out'); var v = S.gfx.sliderVal == null ? sliderInitial(step) : S.gfx.sliderVal;
      if (so) so.textContent = sliderText(step, v);
      var sr = document.getElementById('gfx-slider'); if (sr && +sr.value !== +v) sr.value = v;
    }
  }
  function syncHoldDom() {
    if (!M || !S) return;
    var step = curStep(); if (!step) return;
    if (step.type === 'vitals_thermo') {
      var bar = document.getElementById('thermo-bar'), read = document.getElementById('thermo-read');
      if (bar) bar.style.width = Math.round((S.gfx.val || 0) * 100) + '%';
      if (read) read.textContent = (S.gfx.val < 1 ? '· · ·' : (step.temp + '℃'));
      return;
    }
    var v = S.gfx.val || 0, pct = clamp(v / step.scaleMax * 100, 0, 100);
    var vEl = document.getElementById('hold-val');
    if (vEl) vEl.textContent = (step.variant === 'o2') ? (v.toFixed(1) + ' L/min') : (Math.round(v) + (step.unit || '%'));
    var fEl = document.getElementById('hold-fill'); if (fEl) fEl.style.width = pct.toFixed(1) + '%';
  }
  function paintCprDom() {
    if (!M || !S) return;
    var g = S.gfx;
    var bpm = Math.round(g.cprBpm || 0), cnt = Math.min(30, g.cprCount || 0), dep = g.cprDepth || 0;
    var vEl = document.getElementById('hold-val'), cEl = document.getElementById('cpr-count'), dEl = document.getElementById('cpr-depth'), bEl = document.getElementById('cpr-bpm-bar');
    if (vEl) vEl.innerHTML = bpm + '<em>회/분</em>';
    if (cEl) cEl.innerHTML = cnt + '<em>/30</em>';
    if (dEl) dEl.innerHTML = dep.toFixed(1) + '<em>cm</em>';
    if (bEl) bEl.style.width = Math.max(4, Math.min(100, bpm / 160 * 100)).toFixed(1) + '%';
  }

  function hygStepText(hy) {
    var si = Math.min(5, hy.step || 0);
    if (hy.phase === 'pump') return '0 / 6 · 손소독제 펌핑';
    if (hy.phase === 'rinse') return '7 / 7 · 흐르는 물에 헹구기';
    return (si + 1) + ' / 6 · ' + (HYG_STEPS[si] || '');
  }
  function hygMsgText(hy) {
    if (hy.msg) return hy.msg;
    if (hy.phase === 'pump') return '손소독제 디스펜서를 눌러 손에 겔을 받으세요';
    if (hy.phase === 'rinse') return '⑦ 흐르는 물에 거품을 충분히 헹구세요.';
    return '빛나는 손 부위를 순서대로 직접 문질러 주세요';
  }
  function hygieneOverlayHTML() {
    var hy = S.hyg; var h = '';
    var imgName = HYG_CFG.image || 'handwash_hands';
    var dp = stageFromImgUV((HYG_CFG.dispenser || [0.885, 0.26])[0], (HYG_CFG.dispenser || [0.885, 0.26])[1], imgName);
    var fp = stageFromImgUV((HYG_CFG.faucet || [0.49, 0.27])[0], (HYG_CFG.faucet || [0.49, 0.27])[1], imgName);
    /* 하단 슬림 필 — 큰 카드/모달 없음. 진행률·단계는 여기와 상단 HUD 1줄에만 */
    h += '<div class="s3d-hygpill" data-method="' + hy.method + '">' +
      '<span class="s3d-hygring"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="14" class="s3d-hyg-tr"/><circle cx="18" cy="18" r="14" id="hyg-ring-c" class="s3d-hyg-val"/></svg><b id="hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</b></span>' +
      '<span class="s3d-hygtxt"><b class="hyg-step" id="hyg-step">' + esc(hygStepText(hy)) + '</b><em class="hyg-msg" id="hyg-msg">' + esc(hygMsgText(hy)) + '</em></span>' +
      '<span class="hyg-progress-dots" aria-hidden="true">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<i class="' + (i < (hy.step || 0) ? 'on' : '') + '"></i>'; }).join('') + '</span>' +
      '<button type="button" class="s3d-tb-x" data-act="hyg-close" aria-label="손위생 닫기">×</button>' +
    '</div>';
    if (hy.phase === 'pump') {
      h += '<button type="button" class="s3d-pump hotspot-btn" data-act="hyg-pump" style="left:' + (dp.u * 100).toFixed(2) + '%;top:' + (dp.v * 100).toFixed(2) + '%" aria-label="손소독제 디스펜서 펌핑"><span class="s3d-pump-ic">🧴</span><b>펌핑</b></button>';
    } else if (hy.phase === 'rub') {
      /* 지금 닦아야 할 부위 1곳만 깔끔하게 펄스 하이라이트 */
      var reg = HYG_CFG.regions || [];
      var zones = reg[Math.min(5, hy.step || 0)] || [[0.5, 0.5, 0.1, 0.1]];
      zones.forEach(function (z, zi) {
        var p = stageFromImgUV(z[0], z[1], imgName);
        var wPct = z[2] * 2 * p.sw * 100, hPct = z[3] * 2 * p.sh * 100;
        h += '<div class="s3d-hyghl' + (zi ? ' minor' : '') + '" style="left:' + (p.u * 100).toFixed(2) + '%;top:' + (p.v * 100).toFixed(2) + '%;width:' + wPct.toFixed(1) + '%;height:' + hPct.toFixed(1) + '%">' +
          '<i class="s3d-hyghl-p" style="--p:' + Math.round((hy.rubP || 0) * 100) + '%"></i>' + (zi ? '' : '<span class="s3d-hyghl-tx">' + ['①', '②', '③', '④', '⑤', '⑥'][Math.min(5, hy.step || 0)] + ' 문질러 주세요</span>') + '</div>';
      });
    } else if (hy.phase === 'rinse') {
      h += '<button type="button" id="hyg-rinse" class="hotspot-btn s3d-rinsebtn" data-hold="rinse" style="left:' + (fp.u * 100).toFixed(2) + '%;top:' + (fp.v * 100).toFixed(2) + '%" aria-label="흐르는 물에 헹구기"><span class="hold-ic">💧</span>누르고 있어 헹구기</button>';
    }
    return h;
  }

  /* ═══════════════ 레이아웃·좌표 ═══════════════ */
  function itemKind(name) {
    var ms = D.itemModels || [];
    for (var i = 0; i < ms.length; i++) { try { if (new RegExp(ms[i].re).test(name)) return ms[i].kind; } catch (e) {} }
    return 'bottle';
  }
  function itemGlyph(name) {
    var k = itemKind(name);
    return ({ syringe: '💉', ivbag: '🩸', swab: '🧽', tourniquet: '🎗', catheter: '🧵', dressing: '🩹', gloves: '🧤', bottle: '🧪', card: '💊', chart: '📋', cup: '🥛', gelbottle: '🧴', tissue: '🧻', aed: '⚡', gauze: '⬜', dropper: '💧', thermometer: '🌡', cuff: '💪', stethoscope: '🩺', scissors: '✂', tubing: '🫧' })[k] || '📦';
  }
  function stageSize() {
    var st = M && M.refs && M.refs.stage;
    return { w: st ? Math.max(1, st.clientWidth) : 390, h: st ? Math.max(1, st.clientHeight) : 560 };
  }
  function coverRect() {
    var sz = stageSize();
    var sc = Math.max(sz.w / 360, sz.h / 220);
    var rw = 360 * sc, rh = 220 * sc;
    return { sc: sc, ox: ((sz.w - rw) / 2) / sz.w, oy: ((sz.h - rh) / 2) / sz.h, sx: sc / sz.w, sy: sc / sz.h, px: { ox: (sz.w - rw) / 2, oy: (sz.h - rh) / 2, sc: sc } };
  }
  function prepLayout() {
    var sz = stageSize(); var w = sz.w, h = sz.h;
    var portrait = w < h * 1.02;
    var n = S ? S.items.length : 10;
    var L = { portrait: portrait, slots: [], traySlots: [] };
    if (portrait) {
      L.tray = { cx: 0.74, cy: 0.865, rx: 0.235, ry: 0.098 };
      L.table = { x0: 0.04, x1: 0.96, y0: 0.27, y1: 0.745 };
      L.cols = 3;
    } else {
      L.tray = { cx: 0.82, cy: 0.56, rx: 0.155, ry: 0.30 };
      L.table = { x0: 0.03, x1: 0.64, y0: 0.16, y1: 0.96 };
      L.cols = 3;
    }
    var cols = L.cols, rows = Math.max(1, Math.ceil(n / cols));
    var tw = L.table.x1 - L.table.x0, th = L.table.y1 - L.table.y0;
    for (var i = 0; i < n; i++) {
      var r = Math.floor(i / cols), c = i % cols;
      var inRow = Math.min(cols, n - r * cols);
      var span = tw * (inRow / cols);
      var start = L.table.x0 + (tw - span) / 2;
      var x = start + span * ((c + 0.5) / inRow);
      var y = L.table.y0 + th * ((r + 0.5) / rows);
      L.slots.push({ x: x, y: y });
    }
    for (var k = 0; k < n; k++) {
      var ang = k * 2.399963;
      var rad = Math.sqrt((k + 0.6) / n) * 0.72;
      L.traySlots.push({ x: L.tray.cx + Math.cos(ang) * L.tray.rx * rad, y: L.tray.cy + Math.sin(ang) * L.tray.ry * rad });
    }
    var mn = Math.min(w, h);
    L.disR = 0.27 * mn;
    return L;
  }
  function curAnchorUV() {
    if (!S) return [0.5, 0.5];
    if (S.hyg.open) return S.hyg.method === 'gel' ? [0.72, 0.36] : [0.5, 0.52];
    if (S.phase === 'prep') { var L = prepLayout(); return [L.tray.cx, L.tray.cy]; }
    var step = curStep(); if (!step) return [0.5, 0.5];
    if (step.type === 'angle') return (D.angleAnchors && D.angleAnchors[step.mode]) || [0.55, 0.52];
    if (step.type === 'hold' && step.variant === 'cpr') return [0.5, 0.47];
    if (step.type === 'slider' && step.variant === 'bed') return [0.5, 0.58];
    if (step.type === 'hotspot') return [0.5, 0.5];
    if (step.type === 'drape' || step.type === 'waste' || step.type === 'rx' || step.type === 'choice' || step.type === 'num' || step.type === 'order') return [0.5, 0.5];
    return [0.55, 0.5];
  }
  function curBgName() {
    if (!S) return 'bed';
    if (S.hyg.open) return (HYG_CFG.image || 'handwash_hands');
    if (S.phase === 'prep') return 'prep_table';
    if (S.phase === 'done') return S23.defaultScene ? (S23.defaultScene[S.id] || 'bed') : 'bed';
    var step = curStep(); if (!step) return 'bed';
    if (step.type === 'hotspot') {
      var stages = step.stages || [step]; var stt = stages[S.gfx.stage || 0] || stages[stages.length - 1];
      return (stt && (stt.scene || step.scene)) || 'bed';
    }
    if (S23.bgFor) return S23.bgFor(S.id, step);
    return (step && step.scene) || 'bed';
  }

  /* ═══════════════ 텍스처·이미지 ═══════════════ */
  var texCache = {}, imgCache = {};
  function sceneUrl(name) {
    if (S23 && S23.sceneFile) return S23.sceneFile(name);
    return 'assets/sim/' + name + '.webp';
  }
  function getTex(name, cb) {
    if (!window.THREE) return null;
    if (!texCache[name]) {
      var rec = { url: sceneUrl(name), ready: false, failed: false, tex: null, cbs: [] };
      rec.tex = new THREE.TextureLoader().load(rec.url, function (t) {
        try { t.encoding = THREE.sRGBEncoding; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; } catch (e) {}
        rec.ready = true; var cbs = rec.cbs; rec.cbs = []; cbs.forEach(function (f) { try { f(t); } catch (e) {} });
      }, undefined, function () { rec.failed = true; });
      texCache[name] = rec;
    }
    if (texCache[name].ready) { if (cb) try { cb(texCache[name].tex); } catch (e) {} }
    else if (cb) texCache[name].cbs.push(cb);
    return texCache[name].tex;
  }
  function getImg(name) {
    var key = 'i:' + name;
    if (!imgCache[key]) { var im = new Image(); im.src = sceneUrl(name); imgCache[key] = im; }
    return imgCache[key];
  }
  function texAspect(name) {
    var rec = texCache[name];
    if (rec && rec.tex && rec.tex.image && rec.tex.image.width) return rec.tex.image.width / rec.tex.image.height;
    var im = imgCache['i:' + name];
    if (im && im.naturalWidth) return im.naturalWidth / im.naturalHeight;
    return 1.6;
  }
  function lightSweepTex() {
    if (M._sweepTex) return M._sweepTex;
    var c = document.createElement('canvas'); c.width = 128; c.height = 128;
    var x = c.getContext('2d'); var g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(.4, 'rgba(190,240,255,.35)'); g.addColorStop(1, 'rgba(160,230,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    M._sweepTex = new THREE.CanvasTexture(c); return M._sweepTex;
  }
  function dotTex() {
    if (M._dotTex) return M._dotTex;
    var c = document.createElement('canvas'); c.width = 32; c.height = 32; var x = c.getContext('2d');
    var g = x.createRadialGradient(16, 16, 1, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 32, 32); M._dotTex = new THREE.CanvasTexture(c); return M._dotTex;
  }

  /* ═══════════════ Three.js 초기화 ═══════════════ */
  function initThree() {
    return null;
    var canvas = M.refs.canvas;
    try {
      var test = document.createElement('canvas');
      var gl = test.getContext('webgl2') || test.getContext('webgl') || test.getContext('experimental-webgl');
      if (!gl) return null;
      var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setClearColor(0x0b1f24, 1);
      if ('outputEncoding' in renderer) renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
      canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); switchToFallback('context-lost'); }, false);
      return { renderer: renderer, canvas: canvas, scene: null, camera: null, halfW: 4, halfH: 3, anims: [], parts: [], pressPulse: 0, t: 0, trail: [] };
    } catch (e) { return null; }
  }
  function initFallback() {
    var canvas = M.refs.canvas;
    var ctx = null; try { ctx = canvas.getContext('2d'); } catch (e) {}
    if (!ctx) {
      try {
        var nc = canvas.cloneNode(false); canvas.parentNode.replaceChild(nc, canvas); M.refs.canvas = nc; canvas = nc;
        M._rebindCanvas && M._rebindCanvas(); ctx = canvas.getContext('2d');
      } catch (e2) {}
    }
    if (!ctx) return null;
    return { ctx: ctx, parts: [], pressPulse: 0, bursts: [] };
  }
  function switchToFallback(reason) {
    window.__s3dFbReason = (window.__s3dFbReason || '') + '|' + reason;
    if (!M) return;
    if (M.P) { try { M.P.app.destroy(false, { children: true, texture: false, baseTexture: false }); } catch (e) {} M.P = null; }
    if (M.T && M.T.renderer) { try { M.T.renderer.dispose(); } catch (e) {} }
    M.T = null; window.__S3D_REAL_LOSS = true;
    M.fb = initFallback(); resizeCanvas(); buildWorld();
  }

  /* ═══════════════ 3D 모델 빌더 ═══════════════ */
  function mat(color, opt) {
    opt = opt || {};
    return new THREE.MeshStandardMaterial({ color: color, metalness: opt.metal != null ? opt.metal : 0.35, roughness: opt.rough != null ? opt.rough : 0.42, transparent: !!opt.opacity, opacity: opt.opacity != null ? opt.opacity : 1, emissive: opt.emissive || 0x000000, emissiveIntensity: opt.emissiveIntensity != null ? opt.emissiveIntensity : 0.25, side: opt.double ? THREE.DoubleSide : THREE.FrontSide });
  }
  function cyl(rt, rb, h, color, opt) { var g = new THREE.CylinderGeometry(rt, rb, h, 16); return new THREE.Mesh(g, mat(color, opt)); }
  function box(w, h, d, color, opt) { return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, opt)); }
  function sph(r, color, opt) { return new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), mat(color, opt)); }
  function torus(R, r, color, opt) { return new THREE.Mesh(new THREE.TorusGeometry(R, r, 12, 28), mat(color, opt)); }

  function buildItemMesh(kind, name) {
    var col = (D.itemColors && D.itemColors[kind]) || 0xcfd8e0;
    var g = new THREE.Group();
    var m, b;
    if (kind === 'syringe') {
      b = cyl(0.075, 0.075, 0.42, 0xf2f7fb, { rough: 0.25, opacity: 0.88 }); b.rotation.z = Math.PI / 2; b.position.x = 0.02; g.add(b);
      m = cyl(0.05, 0.05, 0.3, 0x8fd3e8, { opacity: 0.9 }); m.rotation.z = Math.PI / 2; m.position.x = -0.02; g.add(m);
      m = cyl(0.028, 0.028, 0.26, 0xc9d4de); m.rotation.z = Math.PI / 2; m.position.x = 0.34; g.add(m);
      m = box(0.035, 0.07, 0.035, 0x9fb2c6); m.position.x = -0.2; g.add(m);
      m = cyl(0.012, 0.012, 0.28, 0xdbe6ee, { metal: 0.9 }); m.rotation.z = Math.PI / 2; m.position.x = 0.58; g.add(m);
      m = cyl(0.036, 0.036, 0.08, 0x4b8fc7); m.rotation.z = Math.PI / 2; m.position.x = 0.42; g.add(m);
    } else if (kind === 'ivbag') {
      b = box(0.42, 0.56, 0.14, col, { opacity: 0.86, rough: 0.2 }); g.add(b);
      m = box(0.3, 0.2, 0.02, 0xffffff, { opacity: 0.92 }); m.position.set(0, 0.05, 0.075); g.add(m);
      m = cyl(0.04, 0.04, 0.12, 0xdfe9f0); m.position.set(0, 0.33, 0); g.add(m);
      m = cyl(0.025, 0.025, 0.26, 0xb9d8ea); m.position.set(0, -0.36, 0); g.add(m);
    } else if (kind === 'swab') {
      b = box(0.34, 0.24, 0.09, 0xf5ead0, { rough: 0.6 }); g.add(b);
      m = box(0.2, 0.14, 0.02, 0xffffff, { opacity: 0.9 }); m.position.set(0, 0, 0.055); g.add(m);
    } else if (kind === 'tourniquet') {
      b = torus(0.26, 0.07, col, { rough: 0.5 }); b.scale.z = 0.45; g.add(b);
      m = box(0.1, 0.12, 0.06, 0xe9eef2); m.position.set(0.25, 0.16, 0.03); g.add(m);
    } else if (kind === 'catheter') {
      var curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.34, 0.1, 0), new THREE.Vector3(-0.08, -0.22, 0), new THREE.Vector3(0.2, -0.2, 0), new THREE.Vector3(0.36, 0.08, 0)]);
      m = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.035, 8, false), mat(0xf4c542)); g.add(m);
      m = cyl(0.055, 0.055, 0.12, 0x6fa7d8); m.rotation.z = Math.PI / 2; m.position.set(0.38, 0.09, 0); g.add(m);
    } else if (kind === 'dressing') {
      m = box(0.4, 0.32, 0.03, 0xd9f4ff, { opacity: 0.62, rough: 0.1, metal: 0.1 }); g.add(m);
      m = box(0.3, 0.22, 0.032, 0xffffff, { opacity: 0.35 }); g.add(m);
    } else if (kind === 'gloves') {
      b = box(0.2, 0.36, 0.08, col, { rough: 0.65 }); b.position.x = -0.13; b.rotation.z = 0.12; g.add(b);
      b = box(0.2, 0.36, 0.08, col, { rough: 0.65 }); b.position.x = 0.13; b.rotation.z = -0.12; g.add(b);
    } else if (kind === 'bottle') {
      b = cyl(0.15, 0.15, 0.36, col, { rough: 0.25, opacity: 0.9 }); g.add(b);
      m = cyl(0.09, 0.09, 0.1, 0xffffff); m.position.y = 0.22; g.add(m);
      m = box(0.2, 0.12, 0.02, 0xffffff, { opacity: 0.9 }); m.position.set(0, 0, 0.15); g.add(m);
    } else if (kind === 'card') {
      b = box(0.44, 0.3, 0.035, 0xffffff, { rough: 0.4 }); g.add(b);
      m = box(0.44, 0.07, 0.04, 0xe5556e); m.position.y = 0.115; g.add(m);
      m = box(0.26, 0.03, 0.04, 0x9fb2c6); m.position.set(-0.04, 0.02, 0.01); g.add(m); m = box(0.2, 0.03, 0.04, 0xc7d3df); m.position.set(-0.07, -0.04, 0.01); g.add(m);
    } else if (kind === 'gauze') {
      for (var i = 0; i < 3; i++) { m = box(0.3 - i * 0.02, 0.3 - i * 0.02, 0.035, 0xfaf7ef, { rough: 0.8 }); m.position.set(i * 0.02, -i * 0.015, i * 0.04); m.rotation.z = i * 0.08; g.add(m); }
    } else if (kind === 'dropper') {
      b = cyl(0.045, 0.06, 0.34, 0xe7f4ff, { opacity: 0.8 }); g.add(b); m = sph(0.08, 0x9fd3e8, { rough: 0.4 }); m.position.y = 0.24; g.add(m);
    } else if (kind === 'thermometer') {
      b = cyl(0.045, 0.045, 0.42, 0xe8eef3, { rough: 0.25 }); g.add(b); m = sph(0.075, 0x7fb8d8); m.position.y = -0.22; g.add(m); m = box(0.09, 0.14, 0.03, 0x173b3a); m.position.set(0, 0.06, 0.05); g.add(m);
    } else if (kind === 'cuff') {
      b = torus(0.2, 0.075, col, { rough: 0.55 }); b.scale.z = 0.6; g.add(b); m = box(0.16, 0.12, 0.06, 0x516579); m.position.set(0.2, 0.18, 0.04); g.add(m);
    } else if (kind === 'stethoscope') {
      var cv = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.28, 0.16, 0), new THREE.Vector3(-0.16, -0.16, 0), new THREE.Vector3(0.14, -0.2, 0), new THREE.Vector3(0.3, 0.12, 0), new THREE.Vector3(0.16, 0.24, 0)]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 26, 0.035, 8, false), mat(0x35485a))); m = cyl(0.1, 0.1, 0.05, 0xcfd8e0, { metal: 0.8 }); m.position.set(0.16, 0.24, 0); g.add(m);
    } else if (kind === 'scissors') {
      m = box(0.5, 0.045, 0.03, 0xcfd8e0, { metal: 0.85 }); m.rotation.z = 0.35; g.add(m);
      m = box(0.5, 0.045, 0.03, 0xcfd8e0, { metal: 0.85 }); m.rotation.z = -0.35; g.add(m);
      m = torus(0.1, 0.03, 0x8fa3b8); m.position.set(-0.28, 0.16, 0); g.add(m); m = torus(0.1, 0.03, 0x8fa3b8); m.position.set(-0.28, -0.16, 0); g.add(m);
    } else if (kind === 'tubing') {
      var ct = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.4, 0.12, 0), new THREE.Vector3(-0.05, -0.22, 0), new THREE.Vector3(0.25, 0.16, 0), new THREE.Vector3(0.42, -0.08, 0)]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(ct, 30, 0.04, 8, false), mat(0xd7ecf8, { opacity: 0.9, rough: 0.3 })));
      m = cyl(0.08, 0.08, 0.3, 0xbfe4f6, { opacity: 0.85 }); m.position.set(-0.1, 0.08, 0); g.add(m);
    } else {
      b = box(0.34, 0.34, 0.14, col, { rough: 0.4 }); g.add(b);
    }
    g.userData.kind = kind; g.userData.name = name;
    return g;
  }
  function buildTrayMesh() {
    var g = new THREE.Group();
    var pts = [], N = 48;
    for (var i = 0; i < N; i++) {
      var th = (i / N) * Math.PI * 2;
      var d = Math.atan2(Math.sin(th - Math.PI), Math.cos(th - Math.PI));
      var r = 1.0 - 0.34 * Math.exp(-Math.pow(d / 0.62, 2)) + 0.06 * Math.cos(2 * th);
      pts.push(new THREE.Vector2(Math.cos(th) * r, Math.sin(th) * r));
    }
    var shape = new THREE.Shape(pts);
    var ex = new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.05, bevelSegments: 2, curveSegments: 8 });
    var tray = new THREE.Mesh(ex, mat(0xdfe8ee, { metal: 0.45, rough: 0.28, emissive: 0x6f8593, emissiveIntensity: 0.45 }));
    tray.position.z = -0.08; g.add(tray);
    var innerShape = new THREE.Shape(pts.map(function (p) { return new THREE.Vector2(p.x * 0.8, p.y * 0.8); }));
    var floor = new THREE.Mesh(new THREE.ShapeGeometry(innerShape), mat(0xb7c8d3, { metal: 0.35, rough: 0.32, opacity: 0.95, emissive: 0x3d525e, emissiveIntensity: 0.4 }));
    floor.position.z = 0.095; g.add(floor);
    var cps = pts.map(function (p) { return new THREE.Vector3(p.x * 0.97, p.y * 0.97, 0.1); });
    var rim = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cps, true), 64, 0.045, 8, true), mat(0xffffff, { metal: 0.4, rough: 0.15, emissive: 0x9fb4c0, emissiveIntensity: 0.5 }));
    g.add(rim);
    return g;
  }
  function buildSyringe3D(mode) {
    var hubCol = mode === 'im' ? 0xf4a340 : mode === 'id' ? 0xe5556e : mode === 'sc' ? 0x4a90d9 : mode === 'cath' ? 0xf4a340 : 0x5bb98c;
    var liqCol = mode === 'im' ? 0xf7c873 : mode === 'sc' ? 0x9bd4ef : mode === 'id' ? 0xf4b8c0 : mode === 'cath' ? 0xbfe8da : 0x8fd3c7;
    var g = new THREE.Group();
    var barrel = cyl(0.17, 0.17, 1.35, 0xf4f9fc, { opacity: 0.92, rough: 0.15, emissive: 0x8aa0ac, emissiveIntensity: 0.3 }); barrel.rotation.z = Math.PI / 2; barrel.position.x = 0.45; g.add(barrel);
    var liq = cyl(0.135, 0.135, 0.95, liqCol, { opacity: 0.95, rough: 0.15, emissive: liqCol, emissiveIntensity: 0.35 }); liq.rotation.z = Math.PI / 2; liq.position.x = 0.35; g.add(liq);
    var fl = cyl(0.21, 0.21, 0.07, 0x9fb2c6, { metal: 0.3, emissive: 0x44586a, emissiveIntensity: 0.4 }); fl.rotation.z = Math.PI / 2; fl.position.x = -0.22; g.add(fl);
    var rod = cyl(0.055, 0.055, 0.95, 0xbcCAD6, { metal: 0.3 }); rod.rotation.z = Math.PI / 2; rod.position.x = -0.72; g.add(rod);
    var push = cyl(0.3, 0.3, 0.07, 0x7f97aa, { metal: 0.3 }); push.rotation.z = Math.PI / 2; push.position.x = -1.2; g.add(push);
    var hub = cyl(0.105, 0.105, 0.26, hubCol, { emissive: hubCol, emissiveIntensity: 0.4 }); hub.rotation.z = Math.PI / 2; hub.position.x = 1.24; g.add(hub);
    var needle = cyl(0.028, 0.018, mode === 'cath' ? 1.3 : 0.72, 0x3f586c, { metal: 0.6, rough: 0.15, emissive: 0x223a4c, emissiveIntensity: 0.5 }); needle.rotation.z = Math.PI / 2; needle.position.x = 1.24 + (mode === 'cath' ? 0.75 : 0.46); g.add(needle);
    g.userData.needleTipX = 1.24 + (mode === 'cath' ? 1.4 : 0.82);
    return g;
  }
  function buildBed3D() {
    var g = new THREE.Group();
    var base = box(3.4, 0.3, 0.5, 0xb7c9d1, { metal: 0.3, rough: 0.5 }); base.position.set(0, -0.78, -0.2); g.add(base);
    var head = box(0.24, 1.0, 0.4, 0x9fb4be); head.position.set(-1.72, -0.3, -0.2); g.add(head);
    var leg = box(0.24, 0.72, 0.4, 0x9fb4be); leg.position.set(1.65, -0.52, -0.2); g.add(leg);
    var seat = box(1.7, 0.22, 0.9, 0xf1f6f9, { rough: 0.6 }); seat.position.set(0.75, -0.56, 0.05); g.add(seat);
    var hinge = new THREE.Group(); hinge.position.set(-0.1, -0.52, 0.05);
    var back = box(1.75, 0.22, 0.9, 0xe6f0f5, { rough: 0.55 }); back.position.set(-0.875, 0, 0); hinge.add(back);
    var pillow = box(0.62, 0.2, 0.7, 0xffffff, { rough: 0.8 }); pillow.position.set(-1.38, 0.2, 0.02); hinge.add(pillow);
    var torso = cyl(0.3, 0.34, 0.95, 0xd8e8f0, { rough: 0.5 }); torso.rotation.z = Math.PI / 2; torso.position.set(-0.82, 0.34, 0.02); hinge.add(torso);
    var headM = sph(0.3, 0xf2dcc8, { rough: 0.6 }); headM.position.set(-1.4, 0.42, 0.02); hinge.add(headM);
    g.add(hinge);
    g.userData.hinge = hinge;
    return g;
  }

  /* ═══════════════ 파티클 ═══════════════ */
  spawnBurst3 = function (kind, u, v, n, color) {
    if (!M || !S) return;
    if (M.P) { pixiBurst(kind, u, v, n, color); return; }
    if (M.T) {
      var T = M.T; if (!T.scene) return;
      var p = n2w(u, v, 0.9);
      for (var i = 0; i < n; i++) {
        var m = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex(), color: color || 0xbfefff, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
        m.position.copy(p); m.scale.setScalar(0.18 + Math.random() * 0.2);
        T.scene.add(m);
        T.parts.push({ mesh: m, vx: (Math.random() - 0.5) * 2.6, vy: (Math.random() - 0.2) * 2.6, vz: 0.4 + Math.random() * 0.6, life: 0, max: 0.55 + Math.random() * 0.45 });
      }
    } else if (M.fb) {
      M.fb.bursts.push({ u: u, v: v, n: n, color: color || 0xbfefff, t: 0 });
    }
  };
  spawnShockwave = function () {
    if (!M || !S) return;
    if (M.P) { pixiShock(); return; }
    if (!M.T || !M.T.scene) return;
    var T = M.T; var uv = curAnchorUV(); var p = n2w(uv[0], uv[1], 0.85);
    var m = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.46, 32), new THREE.MeshBasicMaterial({ color: 0x8fe9ff, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.position.copy(p); T.scene.add(m);
    T.anims.push({ t: 0, dur: 0.5, fn: function (k) { m.scale.setScalar(1 + k * 2.6); m.material.opacity = 0.85 * (1 - k); }, done: function () { try { T.scene.remove(m); m.geometry.dispose(); m.material.dispose(); } catch (e) {} } });
  };
  function n2w(u, v, z) {
    var T = M.T;
    return new THREE.Vector3((u - 0.5) * 2 * T.halfW, (0.5 - v) * 2 * T.halfH, z || 0);
  }

  /* ═══════════════ 월드 빌드 ═══════════════ */
  function disposeScene(T) {
    if (!T || !T.scene) return;
    try {
      T.scene.traverse(function (o) {
        if (o.geometry && !o.userData.keepGeo) { try { o.geometry.dispose(); } catch (e) {} }
        if (o.material) {
          var ms = Array.isArray(o.material) ? o.material : [o.material];
          ms.forEach(function (m) { if (m && !m.userData.keep) { try { if (m.map && !m._sharedTex) {} m.dispose(); } catch (e) {} } });
        }
      });
    } catch (e) {}
    T.scene = null; T.camera = null; T.anims = []; T.parts = []; T.live = {}; T.prep = null; T.run = null;
  }
  function makeBackdrop(T, name, z, opacity) {
    var material = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: opacity != null && opacity < 1, opacity: opacity != null ? opacity : 1 });
    material._sharedTex = true; material.toneMapped = false;
    var mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
    mesh.position.z = z;
    T.scene.add(mesh);
    if (name && name !== 'none') {
      var t = getTex(name, function (tx) { material.map = tx; material.needsUpdate = true; fitBackdrop(T, mesh, name); });
      if (t && t.image) { material.map = t; material.needsUpdate = true; fitBackdrop(T, mesh, name); }
    }
    return mesh;
  }
  function fitBackdrop(T, mesh, name) {
    var A = texAspect(name); var extra = 1.09;
    var areaW = T.halfW * 2 * extra, areaH = T.halfH * 2 * extra;
    var w = Math.max(areaW, areaH * A); var h = w / A;
    mesh.scale.set(w, h, 1);
  }
  function buildWorld() {
    if (!M || !S) return;
    resizeCanvas();
    if (M.P) buildPixiWorld(); else if (M.T) buildThreeWorld();
    lastHofPos = 0;
    paintHotspotPositions();
  }
  function buildThreeWorld() {
    var T = M.T;
    disposeScene(T);
    var sz = stageSize();
    var scene = new THREE.Scene();
    var aspect = sz.w / Math.max(1, sz.h);
    var cam = new THREE.PerspectiveCamera(34, aspect, 0.1, 80);
    cam.position.set(0, 0, 11);
    T.scene = scene; T.camera = cam;
    T.halfH = Math.tan(34 / 2 * Math.PI / 180) * 11; T.halfW = T.halfH * aspect;
    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    var dl = new THREE.DirectionalLight(0xffffff, 1.15); dl.position.set(3.5, 4.5, 6.5); scene.add(dl);
    var dl2 = new THREE.DirectionalLight(0xbfe8ff, 0.45); dl2.position.set(-4, -2, 4); scene.add(dl2);
    var pl = new THREE.PointLight(0x9fe8ff, 0.8, 30); pl.position.set(-3, 2, 5); scene.add(pl);
    T.live = { par: { x: 0, y: 0, tx: 0, ty: 0 } };

    // 배경 + 라이트 스윕
    var bgName = curBgName();
    if (S.hyg.open) {
      // 손위생: 전체화면 커버(부드럽게 어둡게) 배경 위에 contain-fit 메인 일러스트를 얹어 빈 검은 띠를 없앤다
      var hname = HYG_CFG.image || 'handwash_hands';
      var cbg = makeBackdrop(T, hname, -2.0, 1); cbg.material.color.setHex(0x9fb6bd);
      scene.background = new THREE.Color(0xb9cdd3);
      T.live.bgCover = cbg;
    }
    var bg = makeBackdrop(T, bgName || null, -1.6, 1);
    T.live.bg = bg;
    if (bgName && !S.hyg.open) bg.material.color.setHex(0xe6eef0);
    if (!bgName) { bg.visible = false; scene.background = new THREE.Color(0x0d2429); }
    // 침상 각도 크로스페이드용 레이어
    if (S.phase === 'run' && curStep() && curStep().type === 'slider' && curStep().variant === 'bed') {
      var bg2 = makeBackdrop(T, 'bed_fowler', -1.55, 0);
      bg2.material.depthWrite = false; T.live.bg2 = bg2; bg2.visible = false;
      getTex('bed_fowler', function () { bg2.visible = true; fitBackdrop(T, bg2, 'bed_fowler'); });
    }
    var sweep = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), new THREE.MeshBasicMaterial({ map: lightSweepTex(), transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending }));
    sweep.position.set(-1.5, 1.0, -0.8); scene.add(sweep); T.live.sweep = sweep;

    if (S.hyg.open) buildHygieneWorld(T);
    else if (S.phase === 'prep') buildPrepWorld(T);
    else if (S.phase === 'run') buildRunWorld(T);
    else buildDoneWorld(T);
  }

  function buildDoneWorld(T) {
    // 완료 배경에 3D 체크 구체 장식
    var g = new THREE.Group();
    var s = sph(0.9, 0x2fb8a6, { metal: 0.4, rough: 0.25, emissive: 0x0e6e66, emissiveIntensity: 0.4 }); g.add(s);
    g.position.copy(n2w(0.5, 0.3, 0.2)); T.scene.add(g); T.live.doneOrb = g;
  }

  function buildPrepWorld(T) {
    var L = prepLayout(); M.layout = L;
    var scene = T.scene;
    // 배경 사진(스테인리스 테이블)이 무대 — 삼면 조명만 살짝 깔고 물품·쟁반을 얹는다
    var tx = n2w((L.table.x0 + L.table.x1) / 2, (L.table.y0 + L.table.y1) / 2, 0.05);
    var tw = (L.table.x1 - L.table.x0) * 2 * T.halfW * 1.02, th = (L.table.y1 - L.table.y0) * 2 * T.halfH * 1.02;
    // 쟁반
    var tray = buildTrayMesh();
    var tc = n2w(L.tray.cx, L.tray.cy, 0.3);
    var trayW = L.tray.rx * 2 * T.halfW, trayH = L.tray.ry * 2 * T.halfH;
    tray.position.copy(tc); tray.scale.set(trayW / 2.3, trayH / 2.1, 1);
    scene.add(tray); T.live.tray = tray; T.live.trayCenter = tc;
    var glow = new THREE.Mesh(new THREE.PlaneGeometry(trayW * 1.25, trayH * 1.3), new THREE.MeshBasicMaterial({ color: 0x7fe7ff, transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending }));
    glow.position.set(tc.x, tc.y, 0.1); scene.add(glow); T.live.trayGlow = glow;

    // 물품 메시
    var prev = S._prevPrep || {};
    var nextPrev = {};
    var trayIdx = {}; S.trayOrder.forEach(function (idx, k) { trayIdx[idx] = k; });
    T.prep = { items: [], slots: L.slots, traySlots: L.traySlots };
    S.items.forEach(function (it, i) {
      var inTray = !!S.tray[i], bad = !!S.wrong[i];
      var grp = buildItemMesh(itemKind(it.name), it.name);
      var slot = L.slots[i]; var uv = slot;
      if (inTray) uv = L.traySlots[(trayIdx[i] || 0) % L.traySlots.length];
      var p = n2w(uv.x, uv.y, inTray ? 0.55 : 0.45);
      grp.position.copy(p);
      var baseScale = inTray ? 0.5 : 1.0;
      var wScale = Math.min(1.5, Math.max(0.55, Math.min(T.halfW * 2 / 3.0, T.halfH * 2 / 4.2)));
      grp.scale.setScalar(baseScale * wScale);
      if (inTray) grp.rotation.z = (i * 1.3) % 1.2 - 0.6;
      if (bad) { grp.rotation.z = 0.9; grp.position.x += 0.12; grp.position.y -= 0.1; }
      grp.userData.idx = i; grp.userData.state = inTray ? 'tray' : bad ? 'wrong' : 'table';
      scene.add(grp);
      // 접지 그림자(물품이 테이블에 놓인 입체감)
      if (!inTray && !bad) {
        var shd = new THREE.Mesh(new THREE.CircleGeometry(0.52, 22), new THREE.MeshBasicMaterial({ color: 0x0b2428, transparent: true, opacity: 0.15, depthWrite: false }));
        shd.position.set(p.x + 0.1, p.y - 0.48, 0.2); shd.scale.set(1.05, 0.42, 1); scene.add(shd);
      }
      var rec = { idx: i, group: grp, slot: uv, baseScale: baseScale * wScale, state: inTray ? 'tray' : bad ? 'wrong' : 'table', bob: (i % 5) * 0.7 };
      T.prep.items.push(rec);
      nextPrev[i] = { state: rec.state, x: grp.position.x, y: grp.position.y };
      // 등장 애니메이션: 테이블 → 쟁반 포물선 / 함정은 팅겨 돌아오기
      var pv = prev[i];
      if (inTray && pv && pv.state !== 'tray') {
        var from = new THREE.Vector3(pv.x, pv.y, 0.45), to = p.clone(); var mid = new THREE.Vector3((from.x + to.x) / 2, Math.max(from.y, to.y) + 1.2, 1.4);
        grp.position.copy(from); grp.scale.setScalar(rec.baseScale);
        T.anims.push({ t: 0, dur: 0.55, fn: function (k) { var e = easeOut(k); var a = from.clone().lerp(mid, e), b = mid.clone().lerp(to, e); grp.position.copy(a.lerp(b, e)); grp.scale.setScalar(lerp(1, baseScale, e) * wScale); grp.rotation.z = e * 3.1; }, done: function () { grp.position.copy(to); grp.scale.setScalar(rec.baseScale); } });
      } else if (bad && pv && pv.state === 'table') {
        var f2 = new THREE.Vector3(pv.x, pv.y, 0.45); var tc2 = tc.clone(); tc2.z = 0.55; var mid2 = tc2.clone().lerp(f2, 0.4); mid2.y += 0.6;
        var fin = p.clone();
        grp.position.copy(f2);
        T.anims.push({ t: 0, dur: 0.5, fn: function (k) { if (k < 0.45) { var e1 = easeOut(k / 0.45); grp.position.copy(f2.clone().lerp(tc2, e1)); } else { var e2 = easeOut((k - 0.45) / 0.55); var a2 = tc2.clone().lerp(mid2, e2), b2 = mid2.clone().lerp(fin, e2); grp.position.copy(a2.lerp(b2, e2)); grp.rotation.z = e2 * 1.6 + Math.sin(e2 * 18) * 0.12; } }, done: function () { grp.position.copy(fin); grp.rotation.z = 0.9; } });
        spawnBurst3('bounce', uv.x, uv.y, 8, 0xff8a8a);
      } else if (pv === undefined) {
        grp.position.y -= 0.3; grp.scale.setScalar(0.01);
        var toP = p.clone(); var sc = rec.baseScale;
        T.anims.push({ t: 0, dur: 0.42, fn: function (k) { var e = easeOut(k); grp.position.y = lerp(toP.y - 0.3, toP.y, e); var s2 = lerp(0.01, sc, e); grp.scale.setScalar(s2); }, done: function () { grp.position.copy(toP); grp.scale.setScalar(sc); } });
      }
    });
    S._prevPrep = nextPrev;
  }

  function addAttachments(T) {
    if (!S || !S.app) return;
    var uv = curAnchorUV(); var p = n2w(uv[0], uv[1], 0.5);
    if (S.app.tourniquet) {
      var t = torus(0.62, 0.1, 0x2f5fa8, { rough: 0.5 }); t.scale.z = 0.45; t.position.copy(p); t.position.x -= 0.15; t.position.y += 0.1; T.scene.add(t); T.live.tourniquet = t;
    }
    if (S.app.alcohol) {
      var gl = new THREE.Mesh(new THREE.CircleGeometry(0.56, 32), new THREE.MeshBasicMaterial({ color: 0x6fdcff, transparent: true, opacity: 0.34, depthWrite: false, blending: THREE.AdditiveBlending })); gl.position.copy(p); gl.position.z = 0.52; T.scene.add(gl); T.live.alcohol = gl;
    }
    if (S.app.dressing) {
      var dr = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.76), new THREE.MeshStandardMaterial({ color: 0xe4f6ff, transparent: true, opacity: 0.55, roughness: 0.1, metalness: 0.15 })); dr.position.copy(p); dr.position.z = 0.58; dr.position.x += 0.32; dr.position.y -= 0.05; T.scene.add(dr); T.live.dressing = dr;
    }
  }

  function buildRunWorld(T) {
    var step = curStep(); if (!step) return;
    var L = prepLayout(); M.layout = L;
    var uv = curAnchorUV(); var p = n2w(uv[0], uv[1], 0.45);
    T.run = { type: step.type, varnt: step.variant || '', mode: step.mode || '' };
    addAttachments(T);
    if (step.type === 'angle') {
      var mode = step.mode || 'iv';
      var syr = buildSyringe3D(mode);
      syr.position.copy(p); sceneAdd(T, syr); T.live.tool = syr; T.live.anchor = p.clone();
      var skin = new THREE.Mesh(new THREE.CircleGeometry(0.5, 28), new THREE.MeshBasicMaterial({ color: 0xf7d8cf, transparent: true, opacity: 0.35, depthWrite: false })); skin.position.copy(p); skin.position.z = 0.4; T.scene.add(skin); T.live.skin = skin;
    } else if (step.type === 'slider' && step.variant === 'bed') {
      var bed = buildBed3D();
      var sc = Math.min(T.halfW * 2 / 4.4, T.halfH * 2 / 2.8) * 0.62;
      bed.scale.setScalar(sc); bed.position.copy(n2w(0.5, 0.62, 0.4)); sceneAdd(T, bed); T.live.bed = bed;
    } else if (step.type === 'slider') {
      if (isDripRateStep(step)) {
        var drip = buildDripClampTool(step); drip.position.copy(n2w(0.62, 0.52, 0.45)); sceneAdd(T, drip); T.live.tool = drip; T.live.drip = { drops: [], acc: 0, times: [] };
      } else {
        var tool = buildSliderTool(step); tool.position.copy(p); tool.position.z = 0.5; sceneAdd(T, tool); T.live.tool = tool;
      }
    } else if (step.type === 'hold') {
      var htool = buildHoldTool(step); htool.position.copy(p); htool.position.z = 0.5; sceneAdd(T, htool); T.live.tool = htool;
    } else if (step.type === 'vitals_thermo') {
      var th = buildItemMesh('thermometer', '체온계'); th.scale.setScalar(0.95); th.position.copy(p); th.position.z = 0.5; sceneAdd(T, th); T.live.tool = th;
    } else if (step.type === 'gauge_bp') {
      var gb = new THREE.Group();
      var dial = cyl(0.72, 0.72, 0.1, 0xe6eef3, { metal: 0.5, rough: 0.3 }); dial.rotation.x = Math.PI / 2; gb.add(dial);
      var ring = torus(0.72, 0.06, 0x8fa9bd, { metal: 0.8 }); gb.add(ring);
      var needle = box(0.05, 0.58, 0.03, 0xc0392b, { emissive: 0xb02a20 }); needle.position.set(0, 0.22, 0.09); needle.geometry.translate(0, 0.06, 0); gb.add(needle);
      var cap = cyl(0.09, 0.09, 0.05, 0xc0392b); cap.rotation.x = Math.PI / 2; cap.position.z = 0.11; gb.add(cap);
      gb.position.copy(p); gb.position.z = 0.55; gb.scale.setScalar(0.9); sceneAdd(T, gb); T.live.gauge = gb; T.live.needle = needle;
      var bulb = sph(0.2, 0xf4a340, { rough: 0.5 }); bulb.position.copy(p); bulb.position.x += 0.9; bulb.position.y -= 0.75; bulb.position.z = 0.5; T.scene.add(bulb); T.live.bulb = bulb;
    } else if (step.type === 'disinfect') {
      var pad = box(0.5, 0.36, 0.08, 0xf4f1e8, { rough: 0.7, opacity: 0.9 }); pad.position.copy(p); pad.position.z = 0.6; T.scene.add(pad); T.live.tool = pad;
      var ring2 = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.68, 40), new THREE.MeshBasicMaterial({ color: 0x7fe7ff, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false })); ring2.position.copy(p); ring2.position.z = 0.42; T.scene.add(ring2); T.live.disRing = ring2;
    } else if (step.type === 'drape') {
      var sheet = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.1), new THREE.MeshStandardMaterial({ color: 0x4fa8d8, transparent: true, opacity: 0.55, roughness: 0.6, side: THREE.DoubleSide })); sheet.position.copy(p); sheet.position.z = 0.45; T.scene.add(sheet); T.live.sheet = sheet;
    } else if (step.type === 'waste') {
      var bins = new THREE.Group();
      var b1 = box(0.7, 0.9, 0.5, 0xe6b23c, { rough: 0.5 }); b1.position.set(-1.1, -0.95, 0.4); bins.add(b1);
      var b2 = box(0.7, 0.9, 0.5, 0xe07a5f, { rough: 0.5 }); b2.position.set(1.1, -0.95, 0.4); bins.add(b2);
      bins.position.copy(n2w(0.5, 0.5, 0.3)); T.scene.add(bins); T.live.bins = bins;
    } else if (step.type === 'hotspot') {
      // 장면 위 3D 핀 마커(도형 돔)
      var stages = step.stages || [step]; var stt = stages[S.gfx.stage || 0] || stages[stages.length - 1];
      if ((stt.kind || 'zones') !== 'ruler' && stt.zones) {
        var g = coverRect();
        stt.zones.forEach(function (z, i) {
          var u = g.ox + z.x * g.sx, v = g.oy + z.y * g.sy;
          var pin = sph(0.1, z.ok ? 0x7fe7ff : 0xffffff, { emissive: 0x2fb8a6, emissiveIntensity: 0.5, opacity: 0.85 }); pin.position.copy(n2w(u, v, 0.5)); T.scene.add(pin);
        });
      }
    }
    // 단계별 준비 물품(쟁반) 3D 소품
    var list = S23.trayFor ? S23.trayFor(S.id, step, S.stepIdx, S.steps) : null;
    if (list && list.length) {
      var tp = n2w(L.portrait ? 0.13 : 0.08, 0.86, 0.35);
      var tr = buildTrayMesh(); tr.scale.set(0.42, 0.26, 0.5); tr.position.copy(tp); tr.rotation.z = -0.2; T.scene.add(tr); T.live.miniTray = tr;
      list.forEach(function (it, i) {
        var md = buildItemMesh(itemKind(it[0]), it[0]); var sc2 = 0.3 * (T.halfW / 4);
        md.scale.setScalar(Math.max(0.22, Math.min(0.5, T.halfH / 9)));
        md.position.set(tp.x - 0.35 + i * 0.34 * (T.halfW / 4), tp.y + 0.1, 0.55);
        T.scene.add(md);
      });
    }
  }
  function sceneAdd(T, obj) { T.scene.add(obj); return obj; }

  function buildDripClampTool(step) {
    var g = new THREE.Group();
    // IV 폴대 + 수액백
    var pole = cyl(0.06, 0.06, 3.0, 0x9fb4c0, { metal: 0.8, rough: 0.25 }); pole.position.set(-0.95, 0.1, 0); g.add(pole);
    var hook = torus(0.18, 0.045, 0x9fb4c0, { metal: 0.8 }); hook.position.set(-0.8, 1.62, 0); g.add(hook);
    var bag = box(0.72, 0.92, 0.24, 0x9bd4ef, { opacity: 0.82, rough: 0.18 }); bag.position.set(-0.72, 1.0, 0); g.add(bag);
    var bagLbl = box(0.5, 0.24, 0.02, 0xffffff, { opacity: 0.9 }); bagLbl.position.set(-0.72, 1.05, 0.13); g.add(bagLbl);
    // 점적통(드립 챔버)
    var chOuter = cyl(0.26, 0.26, 0.95, 0xf4fafd, { opacity: 0.5, rough: 0.08 }); chOuter.position.set(-0.55, 0.05, 0.2); g.add(chOuter);
    var chTop = cyl(0.2, 0.26, 0.16, 0xbfe4f6, { opacity: 0.85 }); chTop.position.set(-0.55, 0.6, 0.2); g.add(chTop);
    var liq = cyl(0.21, 0.21, 0.42, 0x7fc4e8, { opacity: 0.8 }); liq.position.set(-0.55, -0.22, 0.2); g.add(liq);
    // 수액 튜브
    var cv = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.55, -0.42, 0.2), new THREE.Vector3(-0.4, -0.9, 0.25), new THREE.Vector3(0.05, -1.1, 0.3), new THREE.Vector3(0.5, -0.85, 0.3), new THREE.Vector3(0.9, -0.5, 0.3)]);
    var tube = new THREE.Mesh(new THREE.TubeGeometry(cv, 30, 0.055, 8, false), mat(0xcfe8f4, { opacity: 0.9, rough: 0.25 })); g.add(tube);
    // 3D 롤러 클램프(위아래로 미는 다이얼)
    var clamp = new THREE.Group();
    var housing = box(0.34, 0.56, 0.16, 0xe9f1f5, { rough: 0.3 }); clamp.add(housing);
    var wheel = cyl(0.15, 0.15, 0.22, 0x4b8fc7, { rough: 0.25, metal: 0.4 }); wheel.rotation.x = Math.PI / 2; wheel.position.z = 0.16; clamp.add(wheel);
    for (var i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2; var kn = box(0.045, 0.05, 0.24, 0x2f6f9e); kn.position.set(Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0.17); clamp.add(kn); }
    clamp.position.set(-0.35, -0.86, 0.36); g.add(clamp);
    g.userData = { clamp: clamp, wheel: wheel, chamber: new THREE.Vector3(-0.55, 0.05, 0.2), dripTopY: 0.42, dripBotY: -0.36 };
    g.scale.setScalar(0.82);
    return g;
  }
  function buildSliderTool(step) {
    var v = step.variant || 'gauge';
    var g = new THREE.Group();
    if (v === 'gauge') {
      var d = cyl(0.7, 0.7, 0.14, 0xe8eef3, { metal: 0.45, rough: 0.3 }); d.rotation.x = Math.PI / 2; g.add(d);
      var rg = torus(0.7, 0.06, 0x8fa9bd, { metal: 0.8 }); g.add(rg);
      var nd = box(0.05, 0.56, 0.03, 0xc0392b); nd.geometry.translate(0, 0.24, 0); nd.position.z = 0.1; g.add(nd); g.userData.needle = nd; g.userData.kind = 'gauge';
    } else if (v === 'flow') {
      var body = box(0.7, 1.4, 0.4, 0xdcecf4, { rough: 0.3 }); g.add(body);
      var tube = cyl(0.1, 0.1, 0.8, 0xbfe4f6, { opacity: 0.8 }); tube.position.x = -0.16; g.add(tube);
      var ball = sph(0.12, 0xe5556e); ball.position.x = -0.16; g.add(ball); g.userData.ball = ball;
      var knob = cyl(0.24, 0.24, 0.16, 0x5b93b8); knob.rotation.x = Math.PI / 2; knob.position.set(0.28, -0.1, 0.24); g.add(knob); g.userData.knob = knob; g.userData.kind = 'flow';
    } else if (v === 'drip') {
      var bag = box(0.65, 0.8, 0.25, 0x9bd4ef, { opacity: 0.8 }); bag.position.y = 0.72; g.add(bag);
      var ch = cyl(0.22, 0.22, 0.72, 0xf4fafd, { opacity: 0.75 }); ch.position.y = -0.06; g.add(ch);
      var fill = cyl(0.17, 0.17, 0.55, 0x7fc4e8, { opacity: 0.85 }); fill.geometry.translate(0, 0.275, 0); fill.position.y = -0.36; fill.userData.baseH = 0.55; g.add(fill); g.userData.fill = fill; g.userData.kind = 'drip';
      var tube2 = cyl(0.045, 0.045, 0.8, 0xbfe4f6); tube2.position.y = -0.8; g.add(tube2);
    } else if (v === 'syringe') {
      var sy = buildSyringe3D('iv'); sy.scale.setScalar(0.72); sy.rotation.z = Math.PI / 2; g.add(sy);
      var liq = cyl(0.13, 0.13, 0.95, 0x8fd3c7, { opacity: 0.9 }); liq.rotation.z = Math.PI / 2; liq.geometry.translate(0.475, 0, 0); liq.position.x = -0.1; g.add(liq); g.userData.liq = liq; g.userData.kind = 'syringe';
    } else if (v === 'ruler') {
      var ru = box(0.4, 1.8, 0.08, 0xf4f8fb, { rough: 0.3 }); g.add(ru);
      for (var i = 0; i < 9; i++) { var tick = box(i % 2 ? 0.14 : 0.24, 0.03, 0.02, 0x6b8598); tick.position.set(0.02, -0.8 + i * 0.2, 0.06); g.add(tick); }
      var mrk = box(0.52, 0.08, 0.1, 0xe5556e, { emissive: 0xb23b34 }); g.add(mrk); g.userData.marker = mrk; g.userData.kind = 'ruler';
    } else if (v === 'dial') {
      var dl = cyl(0.62, 0.62, 0.2, 0xf4a340, { rough: 0.4 }); dl.rotation.x = Math.PI / 2; g.add(dl);
      var kn = cyl(0.2, 0.2, 0.26, 0xffffff); kn.rotation.x = Math.PI / 2; kn.position.z = 0.22; g.add(kn); g.userData.knob = kn; g.userData.kind = 'dial';
    } else if (v === 'timer') {
      var tm = cyl(0.62, 0.62, 0.16, 0xe8eef3, { metal: 0.4 }); tm.rotation.x = Math.PI / 2; g.add(tm);
      var hand = box(0.05, 0.48, 0.03, 0x0e9384); hand.geometry.translate(0, 0.2, 0); hand.position.z = 0.1; g.add(hand); g.userData.hand = hand; g.userData.kind = 'timer';
    } else if (v === 'ph') {
      var st = box(1.5, 0.34, 0.08, 0xf5e6a8); g.add(st);
      for (var k = 0; k < 6; k++) { var seg = box(0.22, 0.3, 0.09, [0xe5556e, 0xf4a340, 0xf7d96b, 0x5bb98c, 0x4a90d9, 0x7c6fd6][k]); seg.position.x = -0.6 + k * 0.24; g.add(seg); }
      var mk = box(0.06, 0.5, 0.12, 0x123b3a); g.add(mk); g.userData.marker = mk; g.userData.kind = 'ph';
    } else {
      var bx = box(0.9, 0.9, 0.2, 0xbfe4f6); g.add(bx); g.userData.kind = v;
    }
    return g;
  }
  function buildHoldTool(step) {
    var v = step.variant || 'count';
    var g = new THREE.Group();
    if (v === 'o2') {
      var body = box(0.9, 1.5, 0.5, 0xdcecf4, { rough: 0.3 }); g.add(body);
      var tubeg = cyl(0.16, 0.16, 1.0, 0xcfeaf7, { opacity: 0.8 }); tubeg.position.set(-0.18, 0, 0.12); g.add(tubeg);
      var ball = sph(0.15, 0xe5556e, { emissive: 0x992233 }); ball.position.set(-0.18, -0.35, 0.28); g.add(ball);
      var knob = cyl(0.3, 0.3, 0.22, 0x4b8fc7); knob.rotation.x = Math.PI / 2; knob.position.set(0.36, 0.1, 0.3); g.add(knob);
      var sp = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.08, 12, 40), mat(0x5bb98c, { emissive: 0x1f6e5a })); sp.position.set(-0.18, 0, 0.1); g.add(sp);
      g.userData = { kind: v, ball: ball, knob: knob };
    } else if (v === 'drip') {
      var bag = box(0.8, 0.9, 0.28, 0x9bd4ef, { opacity: 0.82 }); bag.position.y = 0.8; g.add(bag);
      var ch = cyl(0.26, 0.26, 0.9, 0xf4fafd, { opacity: 0.75 }); g.add(ch);
      var fill = cyl(0.2, 0.2, 0.72, 0x7fc4e8, { opacity: 0.85 }); fill.geometry.translate(0, 0.36, 0); fill.position.y = -0.45; g.add(fill);
      g.userData = { kind: v, fill: fill };
    } else if (v === 'suction') {
      var body2 = box(0.8, 1.1, 0.4, 0xcfe4f0, { rough: 0.35 }); body2.position.x = -0.75; g.add(body2);
      var cat = cyl(0.06, 0.06, 1.8, 0x6fb6d8, { rough: 0.3 }); cat.rotation.z = Math.PI / 2; cat.geometry.translate(0, 0.9, 0); cat.position.set(-0.3, 0, 0.3); g.add(cat);
      g.userData = { kind: v, cat: cat };
    } else if (v === 'balloon') {
      var sy = buildSyringe3D('iv'); sy.scale.setScalar(0.6); g.add(sy);
      var bal = sph(0.28, 0xbfe8da, { opacity: 0.85, rough: 0.25 }); bal.position.set(0.95, 0, 0.1); g.add(bal); g.userData = { kind: v, bal: bal };
    } else if (v === 'drain') {
      var body3 = sph(0.72, 0xf4fafd, { opacity: 0.8, rough: 0.25 }); body3.scale.set(1.15, 0.85, 0.6); g.add(body3);
      var flux = sph(0.5, 0xe8b96a, { opacity: 0.75 }); flux.scale.set(1.1, 0.8, 0.5); g.add(flux);
      g.userData = { kind: v, body: body3, flux: flux };
    } else if (v === 'tube') {
      var sy2 = buildSyringe3D('iv'); sy2.scale.setScalar(0.62); g.add(sy2);
      var tube3 = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.3, 0, 0.1), new THREE.Vector3(0.9, -0.25, 0.2), new THREE.Vector3(1.3, 0.1, 0.3)]), 18, 0.07, 8, false), mat(0xd88a6a)); g.add(tube3); g.userData = { kind: v };
    } else {
      var ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.09, 14, 40), mat(0x0e9384, { emissive: 0x0e6e66 })); g.add(ring);
      var heart = sph(0.26, 0xf08a9b, { emissive: 0xb23b55 }); g.add(heart); g.userData = { kind: v, heart: heart, ring: ring };
    }
    return g;
  }

  /* ═══════════════ 손위생 3D 무대 (상세 간호사 손 일러스트 + 3D 거품·물방울·디스펜서) ═══════════════ */
  function buildHygieneWorld(T) {
    var scene = T.scene;
    // 배경 = handwash_hands.webp (상세 간호사 양손 일러스트) — 전체 이미지가 보이도록 contain-fit
    var imgName = HYG_CFG.image || 'handwash_hands';
    if (T.live.bg) {
      T.live.bg.visible = true;
      var Ah = techAspectSafe(imgName);
      var areaW = T.halfW * 2, areaH = T.halfH * 2; var wH = Math.min(areaW, areaH * Ah) * (HYG_CFG.zoom || 1.3); var hH = wH / Ah;
      T.live.bg.scale.set(wH, hH, 1); T.live.bg.position.z = -1.2; T.live.bg.material.toneMapped = false;
      getTex(imgName, function () { var A2 = techAspectSafe(imgName); var w2 = Math.min(T.halfW * 2, T.halfH * 2 * A2) * (HYG_CFG.zoom || 1.3); T.live.bg.scale.set(w2, w2 / A2, 1); });
    }
    T.live.foams = [];
    var bp = stageFromImgUV(0.56, 0.6, imgName);
    var bc = n2w(bp.u, bp.v, 0.45);
    for (var i = 0; i < 26; i++) {
      var fm = sph(0.07 + Math.random() * 0.1, 0xe9fbff, { opacity: 0.6, rough: 0.08, emissive: 0x9fe8ff, emissiveIntensity: 0.35 });
      var ang = i * 2.399, rr = Math.sqrt((i + 0.5) / 26) * 1.15;
      fm.position.set(bc.x + Math.cos(ang) * rr, bc.y + Math.sin(ang) * rr * 0.85, 0.55 + Math.random() * 0.35);
      scene.add(fm); fm.visible = false; T.live.foams.push(fm);
    }
    // 물방울·거품 입자
    T.live.disp = null;
    if (S.hyg.method === 'gel') {
      var dp = stageFromImgUV((HYG_CFG.dispenser || [0.885, 0.26])[0], (HYG_CFG.dispenser || [0.885, 0.26])[1], imgName);
      var disp = new THREE.Group();
      var base = box(0.52, 0.78, 0.36, 0xe9f2f6, { rough: 0.25 }); disp.add(base);
      var head = box(0.3, 0.26, 0.46, 0x5bb98c, { rough: 0.3 }); head.position.set(0, 0.48, 0.14); disp.add(head);
      var noz = cyl(0.06, 0.06, 0.32, 0x9fb2c6, { metal: 0.8 }); noz.rotation.x = Math.PI / 2; noz.position.set(0, 0.42, 0.44); disp.add(noz);
      disp.position.copy(n2w(dp.u, dp.v, 0.5)); disp.scale.setScalar(Math.min(1, T.halfH / 3.4)); scene.add(disp); T.live.disp = disp; T.live.dispPos = n2w(dp.u, dp.v, 0.5);
    } else {
      // 비누 거품·물방울 3D 스프라이트(흐르는 물 위)
      T.live.stream = [];
      var fuv = HYG_CFG.faucet || [0.49, 0.27];
      for (var s2 = 0; s2 < 16; s2++) {
        var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex(), color: 0x9fe4ff, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending }));
        var fi = stageFromImgUV(fuv[0] + (s2 % 4 - 1.5) * 0.012, fuv[1] + 0.1 + (s2 % 6) * 0.035, imgName);
        sp.position.copy(n2w(fi.u, fi.v, 0.5)); sp.scale.setScalar(0.16); scene.add(sp); T.live.stream.push(sp);
      }
    }
  }

  /* ═══════════════ 캔버스 크기·루프 ═══════════════ */
  function resizeCanvas() {
    if (!M) return;
    var sz = stageSize(); var dpr = Math.min(2, window.devicePixelRatio || 1);
    var c = M.refs.canvas; if (!c) return;
    var pw = Math.round(sz.w * dpr), ph = Math.round(sz.h * dpr);
    if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; }
    if (M.P) { try { M.P.app.renderer.resolution = dpr; M.P.app.renderer.resize(sz.w, sz.h); } catch (e) {} }
    if (M.T) {
      M.T.renderer.setPixelRatio(dpr); M.T.renderer.setSize(sz.w, sz.h, false);
      if (M.T.camera) { M.T.camera.aspect = sz.w / Math.max(1, sz.h); M.T.camera.updateProjectionMatrix(); }
      T_recompute(M.T, sz);
    }
  }
  function T_recompute(T, sz) {
    var aspect = sz.w / Math.max(1, sz.h);
    T.halfH = Math.tan(34 / 2 * Math.PI / 180) * 11; T.halfW = T.halfH * aspect;
  }

  var lastHofPos = 0;
  function paintHotspotPositions() {
    if (!M || !S) return;
    var sz = stageSize();
    if (S.phase === 'prep' && !S.hyg.open) {
      var L = prepLayout(); M.layout = L;
      var els = M.refs.overlay.querySelectorAll('.s3d-item');
      for (var k = 0; k < els.length; k++) {
        var i = +els[k].getAttribute('data-i'); var inTray = !!S.tray[i];
        var uv = inTray ? L.traySlots[(S.trayOrder.indexOf(i) >= 0 ? S.trayOrder.indexOf(i) : 0) % L.traySlots.length] : L.slots[i];
        if (M.drag && M.drag.idx === i && M.dragPos) uv = M.dragPos;
        if (!uv) continue;
        els[k].style.left = (uv.x * 100).toFixed(2) + '%';
        els[k].style.top = ((uv.y + (inTray ? 0.065 : 0.072)) * 100).toFixed(2) + '%';
        els[k].style.bottom = 'auto';
      }
      return;
    }
    var uvA = curAnchorUV(); var ax = uvA[0] * 100, ay = uvA[1] * 100;
    var q = function (sel) { return M.refs.overlay.querySelector(sel); };
    var cprHit = q('.cpr-chest-hit'); if (cprHit) { cprHit.style.left = ax + '%'; cprHit.style.top = ay + '%'; }
    var gh = q('#gauge-hold'); if (gh && !cprHit) { gh.style.left = ax + '%'; gh.style.top = ay + '%'; }
    var th = q('#thermo-hold'); if (th) { th.style.left = ax + '%'; th.style.top = ay + '%'; }
    var dis = q('.s3d-dis-ring'); if (dis) { var rr = (M.layout && M.layout.disR) || (0.27 * Math.min(sz.w, sz.h)); dis.style.left = ax + '%'; dis.style.top = ay + '%'; dis.style.width = (rr * 2) + 'px'; dis.style.height = (rr * 2) + 'px'; }
    var ro = q('.s3d-readout'); if (ro) { ro.style.left = '8px'; ro.style.top = '38px'; ro.style.transform = 'none'; }
    var bp = q('#bp-start'); if (bp) { bp.style.left = ax + '%'; bp.style.top = (ay + 26) + '%'; }
    var drh = q('.s3d-drag-hint'); if (drh) { drh.style.left = '50%'; drh.style.top = '92%'; }
    var land = sz.w > sz.h * 1.05;
    var hv = q('.s3d-holdcard'); if (hv) { hv.style.right = land ? '142px' : '8px'; hv.style.bottom = '10px'; }
    var ch = q('.s3d-cprhud'); if (ch) { ch.style.right = land ? '142px' : '8px'; ch.style.top = '44px'; }
    var cm = q('.cpr-meter'); if (cm) { cm.style.right = land ? '142px' : '8px'; cm.style.top = '126px'; cm.style.width = '150px'; }
    var rn = q('#hyg-rinse'); if (rn) { rn.style.left = '50%'; rn.style.top = '64%'; }
    var pu = q('.s3d-pump'); if (pu) { pu.style.left = '74%'; pu.style.top = '34%'; }
    var rz = q('.s3d-rubzone'); if (rz) { rz.style.left = '50%'; rz.style.top = '60%'; }
  }

  /* ═══════════════ 애니메이션 루프 ═══════════════ */
  var lastFrame = 0, time100 = 0;
  function loop(now) {
    if (!M || M.dead) return;
    M.raf = requestAnimationFrame(loop);
    var dt = Math.min(0.05, Math.max(0.001, (now - (M.last || now)) / 1000)); M.last = now; M.t = (M.t || 0) + dt;
    try {
      if (S && S.hyg.open && S.hyg.phase === 'rinse' && S.hyg._holding) { hygRinseHold(dt * 1000); }
      if (S && S.phase === 'run' && !S.graded) {
        var st = curStep();
        if (isDripRateStep(st) && gstepInRange(st)) {
          S.gfx._inRangeT = (S.gfx._inRangeT || 0) + dt;
          if (S.gfx._inRangeT >= 1.6) { sliderSubmit(); }
        } else if (S.gfx) S.gfx._inRangeT = 0;
        if (st && st.type === 'gauge_bp' && S.gfx.phase === 'measuring') tickBp();
        if (st && st.type === 'disinfect' && S.gfx.phase === 'dry') tickDisinfect();
      }
      if (S && S.hyg.open && S.hyg._rubDown) {
        var hy = S.hyg;
        if (hy._rubHold && hy.phase === 'rub') hygTouchRegion(hy.step || 0, dt * 0.5);
      }
      if (M.P) renderPixi(now, dt); else if (M.T) renderThree(now, dt); else if (M.fb) renderFallback(now, dt);
    } catch (e) { if (!window.__s3dLoopErr) { window.__s3dLoopErr = String(e && e.stack || e); if (window.console) console.error('[NS_SIM3D loop]', e); } }
    if (now - lastHofPos > 120) { lastHofPos = now; paintHotspotPositions(); }
  }

  function renderThree(now, dt) {
    var T = M.T; if (!T.scene || !T.camera) return;
    T.t = (T.t || 0) + dt;
    var lv = T.live || {};
    // 패럴랙스
    if (lv.par) { lv.par.x += (lv.par.tx - lv.par.x) * Math.min(1, dt * 5); lv.par.y += (lv.par.ty - lv.par.y) * Math.min(1, dt * 5); }
    var px = lv.par ? lv.par.x : 0, py = lv.par ? lv.par.y : 0;
    var shk = T.pressPulse || 0;
    T.camera.position.x = px * 0.5 + (shk ? Math.sin(T.t * 62) * shk * 0.05 : 0); T.camera.position.y = -py * 0.32 - shk * 0.07; T.camera.lookAt(0, 0, 0);
    if (lv.bg) { lv.bg.position.x = -px * (S.hyg.open ? 0.08 : 0.22); lv.bg.position.y = py * (S.hyg.open ? 0.05 : 0.16); }
    if (lv.bgCover) { lv.bgCover.position.x = -px * 0.14; lv.bgCover.position.y = py * 0.1; }
    if (lv.sweep) { lv.sweep.position.x = Math.sin(T.t * 0.5) * 1.9 - px * 0.6; lv.sweep.position.y = 0.7 + Math.cos(T.t * 0.37) * 0.8 + py * 0.4; lv.sweep.material.opacity = 0.16 + Math.sin(T.t * 0.9) * 0.06; }
    // 트윈
    for (var i = T.anims.length - 1; i >= 0; i--) {
      var a = T.anims[i]; a.t += dt; var k = Math.min(1, a.t / a.dur); try { a.fn(k); } catch (e) {}
      if (k >= 1) { if (a.done) try { a.done(); } catch (e) {} T.anims.splice(i, 1); }
    }
    // 파티클
    for (var pi = T.parts.length - 1; pi >= 0; pi--) {
      var pt = T.parts[pi]; pt.life += dt; var kk = pt.life / pt.max;
      pt.mesh.position.x += pt.vx * dt; pt.mesh.position.y += pt.vy * dt; pt.mesh.position.z += pt.vz * dt; pt.vy -= 1.2 * dt;
      pt.mesh.material.opacity = Math.max(0, 0.9 * (1 - kk));
      if (kk >= 1) { try { T.scene.remove(pt.mesh); pt.mesh.material.dispose(); } catch (e) {} T.parts.splice(pi, 1); }
    }
    // 준비 물품 아이들 모션
    if (T.prep && S && S.phase === 'prep') {
      var drag = M.prepDrag;
      T.prep.items.forEach(function (it) {
        var g = it.group;
        if (drag && drag.idx === it.idx && M.dragPos) {
          var dw = n2w(M.dragPos.x, M.dragPos.y, 0.85); g.position.x += (dw.x - g.position.x) * 0.5; g.position.y += (dw.y - g.position.y) * 0.5; g.rotation.z += (0.5 - g.rotation.z) * 0.2;
        } else if (it.state === 'table') {
          g.rotation.y = Math.sin(T.t * 1.2 + it.bob) * 0.32; g.rotation.z = Math.sin(T.t * 0.8 + it.bob) * 0.08;
          g.position.y += (Math.sin(T.t * 1.6 + it.bob) * 0.045 * dt * 12);
        } else if (it.state === 'tray') {
          g.rotation.y = Math.sin(T.t * 0.9 + it.bob) * 0.12;
        }
      });
      if (lv.tray) { lv.tray.position.z = 0.3 + Math.sin(T.t * 1.4) * 0.03; }
      if (lv.trayGlow) {
        var hov = M.prepDrag && M.dragPos && inTrayUV(M.dragPos);
        lv.trayGlow.material.opacity = hov ? (0.34 + Math.sin(T.t * 8) * 0.12) : 0.12;
      }
    }
    // 실행 단계별 라이브
    if (S && S.phase === 'run' && !S.hyg.open) {
      var st = curStep(); var g = S.gfx || {};
      if (st && st.type === 'angle' && lv.tool && lv.anchor) {
        var ang = (g.angle == null ? 45 : g.angle) * Math.PI / 180, dep = g.depth || 0;
        var tipLen = lv.tool.userData.needleTipX || 0.82;
        var scaleF = clamp(Math.min(T.halfW * 2 / 2.7, T.halfH * 2 / 4.4), 0.5, 1.25);
        lv.tool.scale.setScalar(scaleF);
        // 바늘이 좌하 방향으로 피부에 들어가도록 회전
        lv.tool.rotation.z = -ang;
        var dir = new THREE.Vector3(-Math.cos(ang), Math.sin(ang), 0);
        var start = lv.anchor.clone().add(new THREE.Vector3(Math.cos(ang) * (tipLen * scaleF) * 0.92, -Math.sin(ang) * (tipLen * scaleF) * 0.92, 0));
        start.addScaledVector(dir, -(dep / 100) * 0.72 * scaleF);
        lv.tool.position.copy(start);
        if (lv.skin) lv.skin.material.opacity = 0.25 + (g.angle != null ? 0.05 : 0);
      }
      if (st && st.type === 'slider' && st.variant === 'bed' && lv.bed) {
        var v = g.sliderVal == null ? 0 : g.sliderVal;
        var deg = Math.max(0, Math.min(90, v));
        if (lv.bed.userData.hinge) lv.bed.userData.hinge.rotation.z = -deg * Math.PI / 180;
        if (!lv.bg2 && deg > 0.5 && st.variant === 'bed') {
          // 지연 로딩 레이어
          lv.bg2 = makeBackdrop(T, 'bed_fowler', -1.55, 0); lv.bg2.material.depthWrite = false; lv.bg2.visible = false;
        }
        if (lv.bg2) { var op = clamp((deg - 15) / 45, 0, 1); lv.bg2.visible = op > 0.01; lv.bg2.material.opacity = op; lv.bg2.material.transparent = true; lv.bg2.material.needsUpdate = false; if (!lv.bg2.material.map) { getTex('bed_fowler', function (tx) { lv.bg2.material.map = tx; lv.bg2.material.needsUpdate = true; fitBackdrop(T, lv.bg2, 'bed_fowler'); lv.bg2.visible = true; }); } }
      }
      if (st && isDripRateStep(st) && lv.tool && lv.tool.userData && lv.tool.userData.clamp) {
        var sv2 = S.gfx.sliderVal == null ? sliderInitial(st) : S.gfx.sliderVal;
        var ppR = clamp((sv2 - st.min) / Math.max(1e-6, st.max - st.min), 0, 1);
        lv.tool.userData.clamp.position.y = -1.08 + ppR * 0.5;
        lv.tool.userData.wheel.rotation.z = ppR * Math.PI * 2;
        var gtt = Math.max(1, +sv2 || 1);
        if (!lv.drip) lv.drip = { drops: [], acc: 0, times: [] };
        lv.drip.acc += dt;
        var interval = 60 / gtt;
        var guard = 0;
        while (lv.drip.acc >= interval && guard++ < 6) {
          lv.drip.acc -= interval;
          S.gfx.dropCount = (S.gfx.dropCount || 0) + 1;
          lv.drip.times.push(performance.now()); if (lv.drip.times.length > 6) lv.drip.times.shift();
          if (lv.drip.times.length >= 2) {
            var spanMs = lv.drip.times[lv.drip.times.length - 1] - lv.drip.times[0];
            S.gfx.measuredGtt = 60000 / (spanMs / (lv.drip.times.length - 1));
          }
          var udr = lv.tool.userData;
          var dm = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), new THREE.MeshStandardMaterial({ color: 0x8fd8ff, emissive: 0x3f9fcf, emissiveIntensity: 0.5, transparent: true, opacity: 0.95, roughness: 0.1 }));
          dm.position.copy(udr.chamber).add(lv.tool.position).add(new THREE.Vector3(0, udr.dripTopY * 0.82, 0.05));
          T.scene.add(dm); lv.drip.drops.push({ mesh: dm, y: 0, v: 0.9 });
        }
        for (var di = lv.drip.drops.length - 1; di >= 0; di--) {
          var dr2 = lv.drip.drops[di]; dr2.v += dt * 3.2; dr2.y -= dr2.v * dt * 0.6; dr2.mesh.position.y -= dr2.v * dt * 0.6;
          if (dr2.y <= -0.78 * 0.82) { try { T.scene.remove(dr2.mesh); dr2.mesh.geometry.dispose(); dr2.mesh.material.dispose(); } catch (e) {} lv.drip.drops.splice(di, 1); }
        }
        if (T.dripHudT == null || T.t - T.dripHudT > 0.12) { T.dripHudT = T.t; syncDripDom(st); }
      }
      if (st && st.type === 'slider' && st.variant !== 'bed' && !isDripRateStep(st) && lv.tool) {
        var sv = g.sliderVal == null ? st.min : g.sliderVal; var pp = clamp((sv - st.min) / Math.max(1e-6, st.max - st.min), 0, 1); var ud = lv.tool.userData;
        if (ud.kind === 'gauge' && ud.needle) ud.needle.rotation.z = (0.75 - pp * 1.5) * Math.PI;
        if (ud.kind === 'flow') { if (ud.ball) ud.ball.position.y = -0.5 + pp * 0.85; if (ud.knob) ud.knob.rotation.z = pp * Math.PI * 2; }
        if (ud.kind === 'drip' && ud.fill) { ud.fill.scale.y = Math.max(0.05, pp); }
        if (ud.kind === 'syringe' && ud.liq) { ud.liq.scale.x = Math.max(0.08, pp); }
        if (ud.kind === 'ruler' && ud.marker) ud.marker.position.y = -0.8 + pp * 1.6;
        if (ud.kind === 'dial' && ud.knob) ud.knob.rotation.z = pp * Math.PI * 2;
        if (ud.kind === 'timer' && ud.hand) ud.hand.rotation.z = -pp * Math.PI * 2;
        if (ud.kind === 'ph' && ud.marker) ud.marker.position.x = -0.75 + pp * 1.5;
        lv.tool.rotation.y = Math.sin(T.t * 1.1) * 0.16;
      }
      if (st && st.type === 'hold' && lv.tool) {
        var val = g.val || 0, pp2 = clamp(val / Math.max(1e-6, st.scaleMax), 0, 1), ud2 = lv.tool.userData;
        if (ud2.kind === 'o2') { if (ud2.ball) ud2.ball.position.y = -0.5 + pp2 * 0.95; if (ud2.knob) ud2.knob.rotation.z = pp2 * Math.PI * 2.4; }
        if (ud2.kind === 'drip' && ud2.fill) ud2.fill.scale.y = Math.max(0.02, pp2);
        if (ud2.kind === 'suction' && ud2.cat) { ud2.cat.position.x = -0.3 + pp2 * 1.1; ud2.cat.rotation.z = Math.sin(T.t * 10) * 0.05; }
        if (ud2.kind === 'balloon' && ud2.bal) ud2.bal.scale.setScalar(0.25 + pp2 * 1.15);
        if (ud2.kind === 'drain' && ud2.body) { ud2.body.scale.set(1.15 - pp2 * 0.25, 0.85 - pp2 * 0.18, 0.6); if (ud2.flux) ud2.flux.scale.set(1.1 - pp2 * 0.25, 0.8 - pp2 * 0.18, 0.5); }
        if ((ud2.kind === 'count' || ud2.kind === 'cpr_pulse') && ud2.ring) { var s3 = 1 + Math.sin(T.t * 5) * 0.06 + (g.holding ? 0.1 : 0); ud2.ring.scale.setScalar(s3); if (ud2.heart) ud2.heart.scale.setScalar(1 + Math.sin(T.t * 6) * 0.08); }
        if (ud2.kind === 'tube' || ud2.kind === 'cpr') lv.tool.rotation.y = Math.sin(T.t * 1.2) * 0.14;
      }
      if (st && st.type === 'vitals_thermo' && lv.tool) { lv.tool.rotation.z = 0.25; lv.tool.position.z = 0.5 + (g.val || 0) * 0.25; }
      if (st && st.type === 'gauge_bp' && lv.needle) {
        var p2 = g.phase === 'measuring' ? (g.bpP != null ? g.bpP : 220) : (g.phase === 'done' || S.graded ? (g.ok ? 0 : 0) : 220);
        lv.needle.rotation.z = (0.75 - (p2 / 300) * 1.5) * Math.PI;
        if (lv.bulb) lv.bulb.scale.setScalar(1 + Math.sin(T.t * 3) * 0.05 + (S.gfx._holding ? 0.1 : 0));
      }
      if (st && st.type === 'disinfect' && lv.tool) {
        var pts = g.points || []; var last = pts[pts.length - 1];
        var uvA = curAnchorUV(); var lastUV = last ? [uvA[0] + (last.x - 0.5) * 0.56 / 0.29 * 0.5, uvA[1] + (last.y - 0.5) * 0.56 / 0.29 * 0.5] : uvA;
        var tw = n2w(lastUV[0], lastUV[1], 0.62); lv.tool.position.x += (tw.x - lv.tool.position.x) * 0.35; lv.tool.position.y += (tw.y - lv.tool.position.y) * 0.35;
        lv.tool.rotation.z = Math.sin(T.t * 9) * 0.35 + (g.cov || 0) * 2;
        if (lv.disRing) lv.disRing.rotation.z = T.t * 1.2;
      }
      if (T.pressPulse > 0) T.pressPulse = Math.max(0, T.pressPulse - dt * 3.5);
    }
    // 손위생
    if (S && S.hyg.open) {
      var hy = S.hyg; var prog = hy.prog || 0;
      var rub = hy.phase === 'rub';
      if (lv.foams) lv.foams.forEach(function (fm, i) {
        var active = hy.phase === 'rub' || hy.phase === 'rinse';
        fm.visible = active && ((i + 1) / lv.foams.length) <= Math.max(0.12, prog * 1.15);
        if (fm.visible) { fm.position.y += Math.sin(T.t * 3 + i) * 0.0025; fm.position.x += Math.cos(T.t * 2.3 + i) * 0.0015; fm.scale.setScalar((0.7 + (i % 4) * 0.18) * (rub ? (1 + Math.sin(T.t * 14 + i) * 0.08) : 1)); }
      });
      if (lv.disp) { var pk = hy.phase === 'pump' ? Math.max(0, 0.06 - (hy._pumpT || 0)) : 0; if (hy._pumpT) hy._pumpT = Math.max(0, hy._pumpT - dt); if (lv.dispPos) lv.disp.position.y = lv.dispPos.y - pk * 1.6; lv.disp.rotation.z = Math.sin(T.t * 2) * 0.04; }
      if (lv.stream) lv.stream.forEach(function (dr, i) { dr.position.y -= dt * (2.2 + (i % 4) * 0.5); if (dr.position.y < -T.halfH * 0.5) dr.position.y = T.halfH * 0.85; dr.visible = hy.method === 'soap' && (hy.phase === 'rinse' || hy.phase === 'rub'); dr.material.opacity = hy.phase === 'rinse' ? 0.8 : 0.4; });
    }
    T.renderer.render(T.scene, T.camera);
  }

  /* ═══════════════ 2D Canvas 폴백 렌더러 ═══════════════ */
  function renderFallback(now, dt) {
    var F = M.fb; var ctx = F.ctx; var sz = stageSize(); var dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = sz.w, h = sz.h;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    F.t = (F.t || 0) + dt;
    var px = F.par ? F.par.x : 0, py = F.par ? F.par.y : 0;
    // 배경 이미지
    var bgName = curBgName();
    ctx.fillStyle = '#0e2a2f'; ctx.fillRect(0, 0, w, h);
    if (bgName) {
      var im = getImg(bgName);
      if (im && im.complete && im.naturalWidth) {
        var isHygBg = !!(S && S.hyg.open);
        if (isHygBg) { // 어두운 커버 배경
          var scC = Math.max(w / im.naturalWidth, h / im.naturalHeight); var dwC = im.naturalWidth * scC, dhC = im.naturalHeight * scC;
          ctx.globalAlpha = 0.55; ctx.drawImage(im, (w - dwC) / 2, (h - dhC) / 2, dwC, dhC); ctx.globalAlpha = 1;
          ctx.fillStyle = 'rgba(190,212,218,.35)'; ctx.fillRect(0, 0, w, h);
        }
        var extra = 1.08; var sc = isHygBg ? Math.min(w * extra / im.naturalWidth, h * extra / im.naturalHeight) * (HYG_CFG.zoom || 1.3) : Math.max(w * extra / im.naturalWidth, h * extra / im.naturalHeight);
        var dw = im.naturalWidth * sc, dh = im.naturalHeight * sc;
        ctx.globalAlpha = 1; ctx.drawImage(im, (w - dw) / 2 - px * w * 0.03, (h - dh) / 2 + py * h * 0.02, dw, dh);
        if (S.phase === 'run' && curStep() && curStep().type === 'slider' && curStep().variant === 'bed') {
          var deg = S.gfx.sliderVal == null ? 0 : S.gfx.sliderVal; var op = clamp((deg - 15) / 45, 0, 1);
          var im2 = getImg('bed_fowler');
          if (im2 && im2.complete && op > 0.01) { ctx.globalAlpha = op; ctx.drawImage(im2, (w - dw) / 2 - px * w * 0.03, (h - dh) / 2 + py * h * 0.02, dw, dh); ctx.globalAlpha = 1; }
        }
      }
      // 라이트 스윕
      var gx = w * (0.5 + Math.sin(F.t * 0.5) * 0.35), gy = h * (0.35 + Math.cos(F.t * 0.37) * 0.15);
      var gr = ctx.createRadialGradient(gx, gy, 4, gx, gy, Math.max(w, h) * 0.55); gr.addColorStop(0, 'rgba(190,240,255,.18)'); gr.addColorStop(1, 'rgba(190,240,255,0)');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
    }
    if (S && S.phase === 'prep' && !S.hyg.open) {
      var L = M.layout || prepLayout();
      // 쟁반(키드니 모양)
      var tcx = L.tray.cx * w, tcy = L.tray.cy * h, trx = L.tray.rx * w, tryh = L.tray.ry * h;
      ctx.save(); ctx.translate(tcx, tcy);
      var grd = ctx.createLinearGradient(0, -tryh, 0, tryh); grd.addColorStop(0, '#eef4f8'); grd.addColorStop(1, '#a9bac7');
      ctx.fillStyle = grd; ctx.strokeStyle = '#f7fbfe'; ctx.lineWidth = 3;
      ctx.beginPath();
      for (var i = 0; i <= 64; i++) { var th = i / 64 * Math.PI * 2; var d = Math.atan2(Math.sin(th - Math.PI), Math.cos(th - Math.PI)); var r = 1.0 - 0.34 * Math.exp(-Math.pow(d / 0.62, 2)) + 0.06 * Math.cos(2 * th); var X = Math.cos(th) * r * trx, Y = Math.sin(th) * r * tryh; if (i === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y); }
      ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,.08)'; roundRect(ctx, L.table.x0 * w, L.table.y0 * h, (L.table.x1 - L.table.x0) * w, (L.table.y1 - L.table.y0) * h, 18); ctx.fill();
      // 물품
      S.items.forEach(function (it, i2) {
        var inTray = !!S.tray[i2], bad = !!S.wrong[i2];
        var uv = inTray ? L.traySlots[(S.trayOrder.indexOf(i2) >= 0 ? S.trayOrder.indexOf(i2) : 0) % L.traySlots.length] : L.slots[i2];
        if (M.prepDrag && M.prepDrag.idx === i2 && M.dragPos) uv = M.dragPos;
        var x = uv.x * w, y = uv.y * h, rad = (inTray ? 12 : 22) * Math.min(1.2, w / 400 + 0.3);
        ctx.save(); ctx.translate(x, y); ctx.rotate(bad ? 0.5 : Math.sin(F.t * 1.2 + i2) * 0.12);
        ctx.fillStyle = bad ? '#8a4a4a' : (inTray ? '#bfe6ee' : '#d9e8f0');
        ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2;
        roundRect(ctx, -rad, -rad * 0.8, rad * 2, rad * 1.6, rad * 0.4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0d2b30'; ctx.font = Math.round(rad * 1.1) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(itemGlyph(it.name), 0, 1);
        ctx.restore();
      });
    } else if (S && S.phase === 'run' && !S.hyg.open) {
      var st = curStep(); var g = S.gfx || {}; var uvA = curAnchorUV(); var ax = uvA[0] * w, ay = uvA[1] * h; var mn = Math.min(w, h);
      if (st && st.type === 'angle') {
        var ang = (g.angle == null ? 45 : g.angle) * Math.PI / 180, dep = g.depth || 0;
        ctx.save(); ctx.translate(ax + Math.cos(ang) * 30, ay - Math.sin(ang) * 30); ctx.rotate(-ang);
        ctx.fillStyle = '#eef7fb'; ctx.strokeStyle = '#6f8ea3'; ctx.lineWidth = 2; roundRect(ctx, -10, -9, 90, 18, 5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#8fd3c7'; ctx.fillRect(0, -5, 44, 10);
        ctx.strokeStyle = '#4d6577'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-10 - 46 - dep * 0.5, 0); ctx.stroke();
        ctx.restore();
        ctx.fillStyle = 'rgba(111,220,255,.35)'; ctx.beginPath(); ctx.arc(ax, ay, 26, 0, 7); ctx.fill();
      } else if (st && isDripRateStep(st)) {
        var gv = g.sliderVal == null ? sliderInitial(st) : g.sliderVal; var gpp = clamp((gv - st.min) / Math.max(1e-6, st.max - st.min), 0, 1);
        var cxD = ax + 46, cyD = ay - 10;
        ctx.fillStyle = 'rgba(155,212,239,.85)'; roundRect(ctx, cxD - 26, cyD - 130, 52, 62, 10); ctx.fill();
        ctx.fillStyle = 'rgba(244,250,253,.55)'; ctx.strokeStyle = '#bfe4f6'; ctx.lineWidth = 2; roundRect(ctx, cxD - 17, cyD - 54, 34, 96, 14); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(127,196,232,.8)'; roundRect(ctx, cxD - 15, cyD + 4, 30, 36, 8); ctx.fill();
        var iv2 = 60 / Math.max(1, gv); var tph = (F.t % iv2) / iv2;
        ctx.fillStyle = '#8fd8ff'; ctx.beginPath(); ctx.arc(cxD, cyD - 42 + tph * 58, 4.5, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(233,241,245,.95)'; roundRect(ctx, cxD - 20, cyD + 56 - gpp * 14 + 22, 40, 26, 6); ctx.fill();
        ctx.fillStyle = '#4b8fc7'; ctx.beginPath(); ctx.arc(cxD, cyD + 80 - gpp * 14, 8, 0, 7); ctx.fill();
      } else if (st && st.type === 'slider' && st.variant === 'bed') {
        var deg2 = clamp(g.sliderVal == null ? 0 : g.sliderVal, 0, 90) * Math.PI / 180;
        ctx.save(); ctx.translate(ax, ay + mn * 0.1);
        ctx.fillStyle = '#f1f6f9'; roundRect(ctx, -mn * 0.04, -mn * 0.06, mn * 0.42, mn * 0.14, 10); ctx.fill();
        ctx.translate(-mn * 0.04, -mn * 0.02); ctx.rotate(-deg2);
        ctx.fillStyle = '#e6f0f5'; roundRect(ctx, -mn * 0.36, -mn * 0.13, mn * 0.36, mn * 0.15, 10); ctx.fill();
        ctx.fillStyle = '#f2dcc8'; ctx.beginPath(); ctx.arc(-mn * 0.28, 0.02 * mn, mn * 0.065, 0, 7); ctx.fill();
        ctx.restore();
      } else if (st && st.type === 'hold' && st.variant === 'cpr') {
        var pulse = (M.fb.pressPulse || 0);
        ctx.strokeStyle = 'rgba(127,231,255,' + (0.35 + pulse * 0.6) + ')'; ctx.lineWidth = 4 + pulse * 4;
        ctx.beginPath(); ctx.arc(ax, ay, 34 + (1 - pulse) * 26, 0, 7); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(ax, ay, 30, 0, 7); ctx.fill();
      } else if (st && st.type === 'disinfect') {
        ctx.strokeStyle = 'rgba(127,231,255,.7)'; ctx.lineWidth = 3; ctx.setLineDash([8, 7]); ctx.beginPath(); ctx.arc(ax, ay, mn * 0.27, 0, 7); ctx.stroke(); ctx.setLineDash([]);
        (g.points || []).slice(-60).forEach(function (pt) { ctx.fillStyle = 'rgba(111,220,255,.35)'; ctx.beginPath(); ctx.arc(ax + (pt.x - 0.5) * mn * 0.55 / 0.29, ay + (pt.y - 0.5) * mn * 0.55 / 0.29, 14, 0, 7); ctx.fill(); });
      } else if (st && (st.type === 'hold' || st.type === 'vitals_thermo' || st.type === 'gauge_bp' || st.type === 'slider')) {
        var val = g.val || 0; var pct = st.scaleMax ? clamp(val / st.scaleMax, 0, 1) : (st.type === 'vitals_thermo' ? (g.val || 0) : 0.4);
        ctx.fillStyle = 'rgba(18,56,62,.65)'; roundRect(ctx, ax - 60, ay - 60, 120, 120, 26); ctx.fill();
        ctx.strokeStyle = '#7fe7ff'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(ax, ay, 44, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct); ctx.stroke();
        ctx.fillStyle = '#e9fbff'; ctx.font = '700 20px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(Math.round(pct * 100) + '%', ax, ay + 7);
      } else if (st && (st.type === 'hotspot' || st.type === 'drape' || st.type === 'waste' || st.type === 'rx' || st.type === 'choice' || st.type === 'num' || st.type === 'order')) {
        // DOM 오버레이가 주역 — 배경 그대로
      }
    } else if (S && S.hyg.open) {
      // 2D 손 씻기 폴백 — 배경 일러스트(handwash_hands) 위에 3D 거품·물방울을 2D로 합성
      var hy = S.hyg; var prog2 = hy.prog || 0;
      var bp2 = stageFromImgUV(0.56, 0.6, HYG_CFG.image || 'handwash_hands');
      var hx = bp2.u * w + Math.sin(F.t * 9) * (hy.phase === 'rub' ? 5 : 0), hyy = bp2.v * h;
      ctx.fillStyle = 'rgba(233,251,255,.78)'; ctx.strokeStyle = 'rgba(127,231,255,.85)'; ctx.lineWidth = 2;
      var nf = Math.round(prog2 * 22);
      for (var f2 = 0; f2 < nf; f2++) { var aa = f2 * 2.4, rr2 = 20 + (f2 % 4) * 16; ctx.beginPath(); ctx.arc(hx + Math.cos(aa) * rr2 * 1.15, hyy + Math.sin(aa) * rr2 * 0.8, 7 + (f2 % 4) * 3, 0, 7); ctx.fill(); ctx.stroke(); }
      if (hy.method === 'gel') { var dp2 = stageFromImgUV((HYG_CFG.dispenser || [0.885, 0.26])[0], (HYG_CFG.dispenser || [0.885, 0.26])[1], HYG_CFG.image || 'handwash_hands'); ctx.fillStyle = '#5bb98c'; roundRect(ctx, dp2.u * w - 24, dp2.v * h - 30, 48, 66, 12); ctx.fill(); ctx.fillStyle = '#e9f2f6'; roundRect(ctx, dp2.u * w - 30, dp2.v * h - 46, 60, 24, 8); ctx.fill(); }
      else { var fp2 = stageFromImgUV((HYG_CFG.faucet || [0.49, 0.27])[0], (HYG_CFG.faucet || [0.49, 0.27])[1], HYG_CFG.image || 'handwash_hands'); ctx.fillStyle = 'rgba(159,228,255,.6)'; for (var w2 = 0; w2 < 10; w2++) { ctx.beginPath(); ctx.arc(fp2.u * w + Math.sin(F.t * 6 + w2) * 6, (fp2.v + 0.06 + ((F.t * 0.8 + w2 * 0.1) % 0.32)) * h, 3.5, 0, 7); ctx.fill(); } }
    }
    // 파티클/충격파
    for (var bi = F.bursts.length - 1; bi >= 0; bi--) {
      var b = F.bursts[bi]; b.t += dt; var kb = b.t / 0.6;
      ctx.fillStyle = 'rgba(127,231,255,' + Math.max(0, 0.8 * (1 - kb)) + ')';
      for (var n = 0; n < b.n; n++) { var a = n * 2.4 + bi; ctx.beginPath(); ctx.arc(b.u * w + Math.cos(a) * kb * 50, b.v * h + Math.sin(a) * kb * 50 + kb * kb * 30, 4, 0, 7); ctx.fill(); }
      if (kb >= 1) F.bursts.splice(bi, 1);
    }
    if (F.pressPulse > 0) F.pressPulse = Math.max(0, F.pressPulse - dt * 3.5);
    if (F.par) { F.par.x += (F.par.tx - F.par.x) * 0.1; F.par.y += (F.par.ty - F.par.y) * 0.1; }
  }
  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }

  /* ═══════════════ 포인터 조작 ═══════════════ */
  function evUV(e) {
    var r = M.refs.stage.getBoundingClientRect();
    return { u: clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1), v: clamp((e.clientY - r.top) / Math.max(1, r.height), 0, 1), x: e.clientX, y: e.clientY };
  }
  function inTrayUV(uv) {
    if (!M.layout || !M.layout.tray) return false;
    var T = M.layout.tray; var dx = (uv.x - T.cx) / (T.rx * 1.08), dy = (uv.y - T.cy) / (T.ry * 1.12);
    return dx * dx + dy * dy <= 1;
  }
  function raycasterPick(e, meshes) {
    if (!M.T || !M.T.camera || !window.THREE) return null;
    var r = M.refs.stage.getBoundingClientRect();
    var ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    var rc = new THREE.Raycaster(); rc.setFromCamera(ndc, M.T.camera);
    var hits = rc.intersectObjects(meshes, true);
    if (!hits.length) return null;
    var o = hits[0].object; while (o && o.userData.idx === undefined && o.parent) o = o.parent;
    return o ? o.userData.idx : null;
  }
  var dragState = null;
  function onCanvasDown(e) {
    if (!M || !S || S.graded && S.phase === 'run') { /* 완료 후에도 패럴랙스 */ }
    try { M.refs.canvas.setPointerCapture(e.pointerId); } catch (er) {}
    var uv = evUV(e);
    dragState = { mode: '', sx: uv.x, sy: uv.y, su: uv.u, sv: uv.v, moved: false, t0: performance.now() };
    if (S.hyg.open) {
      var hy = S.hyg;
      if (hy.phase === 'pump') { hygPump(); dragState.mode = 'none'; return; }
      if (hy.phase === 'rub') {
        var rIdx = hygRegionAt(uv); var curI = hy.step || 0;
        hy._rubDown = true; hy._rubHold = (rIdx === curI); hy._lastUV = uv; hy._started = rIdx;
        if (rIdx >= 0) hygTouchRegion(rIdx, rIdx === curI ? 0.01 : 0);
        dragState.mode = 'hyg_rub'; dragState.hygStarted = rIdx; return;
      }
      if (hy.phase === 'rinse') { hy._holding = true; dragState.mode = 'hyg_rinse'; return; }
      dragState.mode = 'none'; return;
    }
    if (S.phase === 'prep') {
      // 물품 레이캐스트
      var meshes = M.T && M.T.prep ? M.T.prep.items.filter(function (it) { return it.state === 'table'; }).map(function (it) { return it.group; }) : [];
      var idx = M.P ? pixiPickItem(uv) : raycasterPick(e, meshes);
      if (idx != null) { startPrepDrag(idx, uv); dragState.mode = 'item3d'; return; }
      dragState.mode = 'none'; return;
    }
    if (S.phase !== 'run') { dragState.mode = 'none'; return; }
    var st = curStep(); if (!st) return;
    if (st.type === 'angle') { dragState.mode = 'angle'; dragState.a0 = S.gfx.angle == null ? 45 : S.gfx.angle; dragState.d0 = S.gfx.depth || 0; return; }
    if (st.type === 'slider') { dragState.mode = 'slider'; dragState.v0 = S.gfx.sliderVal == null ? sliderInitial(st) : S.gfx.sliderVal; return; }
    if (st.type === 'disinfect' && S.gfx.phase === 'scrub') { dragState.mode = 'dis'; disPointFromUV(uv); return; }
    if (st.type === 'hold' && st.variant === 'cpr') {
      var a = curAnchorUV(); var dx = (uv.u - a[0]), dy = (uv.v - a[1]);
      if (Math.hypot(dx * 1, dy * 1.1) < 0.3) { cprDown(); dragState.mode = 'cpr'; } else dragState.mode = 'none';
      return;
    }
    if (st.type === 'hold' || st.type === 'vitals_thermo') {
      var a2 = curAnchorUV(); if (Math.hypot(uv.u - a2[0], uv.v - a2[1]) < 0.34) { startHold(st.type === 'vitals_thermo' ? 'thermo' : 'gauge'); dragState.mode = 'hold'; } else dragState.mode = 'none';
      return;
    }
    dragState.mode = 'none';
  }
  function disPointFromUV(uv) {
    var a = curAnchorUV(); var mn = Math.min(stageSize().w, stageSize().h); var R = 0.27 * mn;
    var sx = R / Math.max(1, stageSize().w), sy = R / Math.max(1, stageSize().h);
    var lx = 0.5 + ((uv.u - a[0]) / sx) * 0.29, ly = 0.5 + ((uv.v - a[1]) / sy) * 0.29;
    disinfectAddPoint(lx, ly);
  }
  function startPrepDrag(idx, uv) {
    M.prepDrag = { idx: idx }; M.dragPos = { x: uv.u, y: uv.v };
  }
  function onCanvasMove(e) {
    if (!M) return;
    var uv = evUV(e);
    if (M.P) { var rr0 = M.refs.stage.getBoundingClientRect(); M.P.par.tx = ((e.clientX - rr0.left) / rr0.width - 0.5) * 2; M.P.par.ty = ((e.clientY - rr0.top) / rr0.height - 0.5) * 2; }
    if (M.T && M.T.live && M.T.live.par) { var r = M.refs.stage.getBoundingClientRect(); M.T.live.par.tx = ((e.clientX - r.left) / r.width - 0.5) * 2; M.T.live.par.ty = ((e.clientY - r.top) / r.height - 0.5) * 2; }
    if (M.fb) { if (!M.fb.par) M.fb.par = { x: 0, y: 0, tx: 0, ty: 0 }; M.fb.par.tx = (uv.u - 0.5) * 2; M.fb.par.ty = (uv.v - 0.5) * 2; }
    if (!dragState) return;
    var d = Math.hypot(e.clientX - dragState.sx, e.clientY - dragState.sy);
    if (d > 7) dragState.moved = true;
    if (dragState.mode === 'item3d' || dragState.mode === 'itemdom') {
      M.dragPos = { x: uv.u, y: uv.v };
      var els = M.refs.overlay.querySelectorAll('.s3d-item');
      if (M.prepDrag) { var el = M.refs.overlay.querySelector('.s3d-item[data-i="' + M.prepDrag.idx + '"]'); if (el) { el.style.left = (uv.u * 100).toFixed(2) + '%'; el.style.top = (uv.v * 100).toFixed(2) + '%'; } }
    } else if (dragState.mode === 'hyg_rub' && S && S.hyg.open && S.hyg.phase === 'rub') {
      var hy = S.hyg; var curI2 = hy.step || 0; var rIdx2 = hygRegionAt(uv);
      if (rIdx2 === curI2) {
        var last = hy._lastUV; var dist = last ? Math.hypot((uv.u - last.u) * stageSize().w, (uv.v - last.v) * stageSize().h) : 0;
        var need = hy.method === 'soap' ? (HYG_CFG.soapRubNeed || 420) : (HYG_CFG.gelRubNeed || 380);
        if (dist > 1) hygTouchRegion(curI2, Math.min(0.08, dist / need));
        hy._rubHold = false;
      }
      /* 다른 부위로 스친 것은 오류로 치지 않음 — 순서 오류는 처음 누른 부위(pointerdown)에서만 판정 */
      hy._lastUV = uv;
    } else if (dragState.mode === 'angle' && S && !S.graded) {
      var dx = e.clientX - dragState.sx, dy = e.clientY - dragState.sy;
      setAngle(clamp(dragState.a0 + dx * 0.45, 0, 90), clamp(dragState.d0 - dy * 0.55, 0, 100));
    } else if (dragState.mode === 'slider' && S && !S.graded) {
      var st = curStep(); var dx2 = e.clientX - dragState.sx, dy2 = e.clientY - dragState.sy;
      var span = st.max - st.min; var w2 = stageSize().w; var h2 = stageSize().h;
      var dv = st.variant === 'bed' ? (-dy2 * 0.4 + dx2 * 0.18) : isDripRateStep(st) ? (-dy2 * span / Math.max(120, h2 * 0.34)) : (dx2 / (w2 * 0.62) * span);
      var nv = clamp(dragState.v0 + dv, st.min, st.max); nv = Math.round(nv / st.step) * st.step; nv = clamp(Math.round(nv * 1e6) / 1e6, st.min, st.max);
      setSliderVal(nv);
    } else if (dragState.mode === 'dis' && S && !S.graded) {
      disPointFromUV(uv);
    }
  }
  function onCanvasUp(e) {
    if (!M) return;
    var uv = e && e.clientX != null ? evUV(e) : null;
    if (S && S.hyg.open) {
      var hy = S.hyg;
      if (hy) { hy._rubDown = false; hy._rubHold = false; hy._holding = false; }
      dragState = null; return;
    }
    if (dragState && (dragState.mode === 'item3d' || dragState.mode === 'itemdom')) {
      var idx = M.prepDrag ? M.prepDrag.idx : -1; var wasMoved = dragState.moved;
      M.prepDrag = null; M.dragPos = null; dragState = null;
      if (idx >= 0 && S && S.phase === 'prep') {
        if ((uv && inTrayUV(uv)) || !wasMoved) pickPrepItem(idx);
        else paintHotspotPositions();
      }
      return;
    }
    if (dragState && dragState.mode === 'cpr') { cprUp(); dragState = null; return; }
    if (dragState && dragState.mode === 'hold') { endHold(); dragState = null; return; }
    dragState = null;
  }
  function onCanvasCancel() {
    if (!M) return;
    if (S && S.hyg.open) { S.hyg._rubDown = false; S.hyg._rubHold = false; S.hyg._holding = false; }
    if (dragState && dragState.mode === 'cpr') { cprUp(); }
    if (dragState && dragState.mode === 'hold') { endHold(); }
    if (M.prepDrag) { M.prepDrag = null; M.dragPos = null; paintHotspotPositions(); }
    dragState = null;
  }

  /* DOM 물품 태그 드래그(터치/마우스) */
  var domDrag = null;
  function onRootPointerDown(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var hgt = t.closest('.hyg-target');
    if (hgt && S && S.hyg.open && S.hyg.phase === 'rub') {
      e.preventDefault();
      var hstep = +hgt.getAttribute('data-i');
      domDrag = { kind: 'hygrub', step: hstep, sx: e.clientX, sy: e.clientY, lastX: e.clientX, lastY: e.clientY, moved: false };
      hygTouchRegion(hstep, 0);
      return;
    }
    var drg = t.closest('[data-drag]');
    if (drg && S && !S.hyg.open && S.phase !== 'done') {
      domDrag = { kind: 'traydrag', el: drg, act: drg.getAttribute('data-act'), i: +drg.getAttribute('data-i'), sx: e.clientX, sy: e.clientY, moved: false, ghost: null };
      return;
    }
    var itemBtn = t.closest('.s3d-item');
    if (itemBtn && S && S.phase === 'prep' && !S.hyg.open) {
      var i = +itemBtn.getAttribute('data-i');
      if (S.wrong[i]) return;
      domDrag = { i: i, sx: e.clientX, sy: e.clientY, moved: false, el: itemBtn };
      return;
    }
    var gh = t.closest('#gauge-hold, .cpr-chest-hit');
    if (gh && S && S.phase === 'run' && !S.graded) {
      var st = curStep();
      if (st && st.type === 'hold' && st.variant === 'cpr') { e.preventDefault(); cprDown(); domDrag = { kind: 'cpr' }; }
      else if (st && st.type === 'hold') { e.preventDefault(); startHold('gauge'); domDrag = { kind: 'hold' }; }
      return;
    }
    var th = t.closest('#thermo-hold');
    if (th && S && S.phase === 'run' && !S.graded) { e.preventDefault(); startHold('thermo'); domDrag = { kind: 'hold' }; return; }
    var rn = t.closest('#hyg-rinse');
    if (rn && S && S.hyg.open && S.hyg.phase === 'rinse') { e.preventDefault(); S.hyg._holding = true; domDrag = { kind: 'rinse' }; return; }
    var rz = t.closest('.s3d-rubzone');
    if (rz && S && S.hyg.open && S.hyg.phase === 'rub') { S.hyg._rubDown = true; S.hyg._rubHold = true; domDrag = { kind: 'rub' }; return; }
    var hr = t.closest('#s3d-ruler');
    if (hr && S && S.phase === 'run' && !S.graded) {
      var st2 = curStep(); if (st2 && st2.type === 'hotspot') { var uv = evUV(e); var g = coverRect(); var xv = ((uv.u - g.ox) / g.sx); var cm = clamp((xv - 40) / 270 * 30, 0, 30); rulerPick(cm); }
      return;
    }
  }
  function onRootPointerMove(e) {
    if (!domDrag) return;
    if (domDrag.kind === 'hygrub') {
      var dxh = e.clientX - domDrag.lastX, dyh = e.clientY - domDrag.lastY; var dh = Math.hypot(dxh, dyh);
      if (Math.hypot(e.clientX - domDrag.sx, e.clientY - domDrag.sy) > 7) domDrag.moved = true;
      if (dh > 0 && S && S.hyg.open && S.hyg.phase === 'rub') {
        var needH = S.hyg.method === 'soap' ? (HYG_CFG.soapRubNeed || 420) : (HYG_CFG.gelRubNeed || 380);
        if (domDrag.step === (S.hyg.step || 0)) hygTouchRegion(domDrag.step, Math.min(0.08, dh / needH));
        else if (domDrag.step > (S.hyg.step || 0)) hygTouchRegion(domDrag.step, 0);
        domDrag.lastX = e.clientX; domDrag.lastY = e.clientY;
      }
      return;
    }
    if (domDrag.kind === 'traydrag') {
      if (!domDrag.moved && Math.hypot(e.clientX - domDrag.sx, e.clientY - domDrag.sy) > 7) {
        domDrag.moved = true;
        var r0 = M.refs.stage.getBoundingClientRect();
        domDrag.stageRect = r0;
        var gh = document.createElement('div'); gh.className = 's3d-dragghost';
        gh.innerHTML = '<span>' + itemGlyph(domDrag.el.getAttribute('aria-label') || domDrag.el.innerText || '') + '</span><b>' + esc((domDrag.el.querySelector('b') || {}).textContent || '') + '</b>';
        M.root.appendChild(gh); domDrag.ghost = gh;
      }
      if (domDrag.moved && domDrag.ghost) {
        var r = M.refs.stage.getBoundingClientRect();
        domDrag.ghost.style.left = (e.clientX - M.root.getBoundingClientRect().left) + 'px';
        domDrag.ghost.style.top = (e.clientY - M.root.getBoundingClientRect().top) + 'px';
        var over = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        domDrag.ghost.classList.toggle('over', over);
      }
      return;
    }
    if (domDrag.el) {
      if (Math.hypot(e.clientX - domDrag.sx, e.clientY - domDrag.sy) > 7) domDrag.moved = true;
      if (domDrag.moved) {
        var uv = evUV(e); M.prepDrag = { idx: domDrag.i }; M.dragPos = { x: uv.u, y: uv.v };
        domDrag.el.style.left = (uv.u * 100).toFixed(2) + '%'; domDrag.el.style.top = (uv.v * 100).toFixed(2) + '%';
      }
    } else if (domDrag.kind === 'rub') {
      var uv2 = evUV(e); var hy = S.hyg; if (!hy._lastUV) hy._lastUV = uv2; var dist = Math.hypot((uv2.u - hy._lastUV.u) * stageSize().w, (uv2.v - hy._lastUV.v) * stageSize().h); if (dist > 4) hygRub(Math.min(0.06, dist / 700)); hy._lastUV = uv2; hy._rubHold = false;
    }
  }
  function onRootPointerUp(e) {
    if (!domDrag) return;
    var d = domDrag; domDrag = null;
    if (d.kind === 'hygrub') {
      if (d.moved) { M._swallowHygClick = nowMs(); hygStepTap(d.step); }
      return;
    }
    if (d.kind === 'traydrag') {
      if (d.ghost) { try { d.ghost.remove(); } catch (er) {} }
      if (d.moved && e && e.clientX != null) {
        var r = M.refs.stage.getBoundingClientRect();
        var over = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        M._swallowTrayClick = nowMs();
        if (over && S && S.phase === 'run' && !S.graded) { if (d.act === 'sim-tray-item') simTrayItem(d.i); else if (d.act === 'tray-use') trayUse(d.i); }
      }
      return;
    }
    if (d.el) {
      var uv = e && e.clientX != null ? evUV(e) : null;
      M.prepDrag = null; M.dragPos = null;
      if (d.moved) {
        M._swallowItemClick = nowMs();
        if (uv && inTrayUV(uv)) pickPrepItem(d.i); else { paintHotspotPositions(); }
      }
    } else if (d.kind === 'cpr') { cprUp(); }
    else if (d.kind === 'hold') { endHold(); }
    else if (d.kind === 'rinse') { if (S && S.hyg) S.hyg._holding = false; }
    else if (d.kind === 'rub') { if (S && S.hyg) { S.hyg._rubDown = false; S.hyg._rubHold = false; } }
  }

  /* ═══════════════ 클릭 액션 ═══════════════ */
  function doBack() {
    if (!M || !M.bridge) return;
    if (S && S.hyg.open) { closeHygiene(); return; }
    if (S && S.phase === 'prep' && trayCount() && S.phase !== 'done') { /* 그냥 나가기 허용 */ }
    M.bridge.exit();
  }
  var ACT = {
    's3d-back': doBack,
    'hyg-open': function (t) { openHygiene(t.getAttribute('data-m')); },
    'hyg-close': closeHygiene,
    'hyg-pump': function () { hygPump(); },
    'hyg-step': function (t) { if (M._swallowHygClick && nowMs() - M._swallowHygClick < 350) return; hygStepTap(+t.getAttribute('data-i')); },
    'sim-emr': function () { if (S.phase === 'run' && curStep() && curStep().type === 'rx') return; S.emrOpen = !S.emrOpen; S.rxOpen = false; paintEmr(); paintChips(); },
    'rx-open': function () { if (!S.med) { S.emrOpen = !S.emrOpen; paintEmr(); paintChips(); return; } S.rxOpen = true; S.emrOpen = true; paintEmr(); paintChips(); },
    'rx-close': function () { S.rxOpen = false; if (S.phase === 'run' && curStep() && curStep().type === 'rx') return; S.emrOpen = false; paintEmr(); paintChips(); },
    'rx-tap': function (t) { emrTap(+t.getAttribute('data-i')); },
    'rx-confirm': emrConfirm,
    'rx-step-done': rxStepDone,
    'fluid-close': function () { S.fluidOpen = null; paintModal(); },
    'fluid-tap': function (t) { fluidTap(+t.getAttribute('data-i')); },
    'fluid-confirm': fluidConfirm,
    'sim-dlg-opt': function (t) { dialogPick(+t.getAttribute('data-i')); },
    'sim-dlg-close': dialogClose,
    'sim-tray-item': function (t) { if (M._swallowTrayClick && nowMs() - M._swallowTrayClick < 350) return; simTrayItem(+t.getAttribute('data-i')); },
    'sim-intro': function () { simIdentity('sim-intro'); },
    'sim-identify': function () { simIdentity('sim-identify'); },
    'sim-purpose': function () { simIdentity('sim-purpose'); },
    'lab-item': function (t) { if (M._swallowItemClick && nowMs() - M._swallowItemClick < 350) return; pickPrepItem(+t.getAttribute('data-i')); },
    'lab-prep-done': prepDone,
    'lab-opt': function (t) { chooseOpt(+t.getAttribute('data-i')); },
    'lab-num-submit': numSubmit,
    'lab-ord-pick': function (t) { ordPick(+t.getAttribute('data-i')); },
    'lab-ord-undo': ordUndo,
    'lab-ord-submit': ordSubmit,
    'lab-next': nextStep,
    'lab-retry': retryRun,
    'gfx-hot': function (t) { hotTap(+t.getAttribute('data-i')); },
    'gfx-drape': function (t) { drapeTap(+t.getAttribute('data-i')); },
    'gfx-slider-submit': sliderSubmit,
    'gfx-angle-submit': angleSubmit,
    'bp-start': bpStart,
    'bp-confirm': bpConfirm,
    'tray-use': function (t) { if (M._swallowTrayClick && nowMs() - M._swallowTrayClick < 350) return; trayUse(+t.getAttribute('data-i')); },
    'waste-item': function (t) { wasteSelect(t.getAttribute('data-id')); },
    'waste-bin': function (t) { if (!S.gfx.sel) { S.gfx.note = '먼저 분류할 폐기물을 누르세요.'; S.gfx.ok = false; paintOverlay(); return; } wasteSort(S.gfx.sel, t.getAttribute('data-bin')); },
    'osce-from-lab': function (t) { if (M.bridge && M.bridge.osceFromLab) M.bridge.osceFromLab(+t.getAttribute('data-id')); },
    'simtab': function () { if (M.bridge && M.bridge.goScenario) M.bridge.goScenario(); }
  };

  function bindEvents() {
    var root = M.refs.root, canvas = M.refs.canvas;
    M._onClick = function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
      if (!t) return;
      var act = t.getAttribute('data-act');
      var fn = ACT[act];
      if (!fn) return;
      e.preventDefault(); e.stopPropagation();
      try { fn(t, e); } catch (er) { if (window.console) console.error('[NS_SIM3D] action ' + act, er); }
    };
    M._onInput = function (e) {
      var id = e.target && e.target.id;
      if (!id) return;
      if (id === 'gfx-slider') setSliderVal(+e.target.value);
      else if (id === 'ang-range') setAngle(+e.target.value, null);
      else if (id === 'dep-range') setAngle(null, +e.target.value);
    };
    root.addEventListener('click', M._onClick);
    root.addEventListener('input', M._onInput);
    root.addEventListener('pointerdown', onRootPointerDown, true);
    window.addEventListener('pointermove', onRootPointerMove, true);
    window.addEventListener('pointerup', onRootPointerUp, true);
    window.addEventListener('pointercancel', onRootPointerUp, true);
    canvas.addEventListener('pointerdown', onCanvasDown);
    canvas.addEventListener('pointermove', onCanvasMove);
    canvas.addEventListener('pointerup', onCanvasUp);
    canvas.addEventListener('pointercancel', onCanvasCancel);
    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    root.addEventListener('keydown', function (e) {
      if ((e.key === ' ' || e.key === 'Enter') && e.target && e.target.id === 's3d-ruler') { e.preventDefault(); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        var st = S && S.phase === 'run' ? curStep() : null;
        if (st && st.type === 'slider' && !S.graded) { setSliderVal((S.gfx.sliderVal || 0) + (e.key === 'ArrowRight' ? st.step : -st.step)); }
      }
    });
    M._onResize = function () { if (!M) return; resizeCanvas(); M.layout = prepLayout(); paintOverlay(); paintHotspotPositions(); };
    window.addEventListener('resize', M._onResize);
    window.addEventListener('orientationchange', M._onResize);
    M._ro = (window.ResizeObserver) ? new ResizeObserver(function () { if (M) { resizeCanvas(); paintHotspotPositions(); } }) : null;
    if (M._ro) M._ro.observe(M.refs.stage);
  }
  function unbindEvents() {
    if (!M) return;
    try {
      var root = M.refs.root, canvas = M.refs.canvas;
      if (root) { root.removeEventListener('click', M._onClick); root.removeEventListener('input', M._onInput); root.removeEventListener('pointerdown', onRootPointerDown, true); }
      window.removeEventListener('pointermove', onRootPointerMove, true);
      window.removeEventListener('pointerup', onRootPointerUp, true);
      window.removeEventListener('pointercancel', onRootPointerUp, true);
      if (canvas) { canvas.removeEventListener('pointerdown', onCanvasDown); canvas.removeEventListener('pointermove', onCanvasMove); canvas.removeEventListener('pointerup', onCanvasUp); canvas.removeEventListener('pointercancel', onCanvasCancel); }
      if (M._onResize) { window.removeEventListener('resize', M._onResize); window.removeEventListener('orientationchange', M._onResize); }
      if (M._ro) { try { M._ro.disconnect(); } catch (e) {} }
    } catch (e) {}
  }

  /* ═══════════════ 마운트/언마운트 ═══════════════ */
  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount();
    S_prev: {
      // 같은 세션이면 진행 상태 유지
    }
    M = { host: host, bridge: bridge, root: null, refs: {}, T: null, P: null, fb: null, raf: null, dead: false, t: 0, last: 0,
      layout: null, prepDrag: null, dragPos: null, _prevPrep: null, _sweepTex: null, _dotTex: null, _swallowItemClick: 0 };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#s3d-root');
    M.refs = { root: M.root, hud: host.querySelector('#s3d-hud'), stage: host.querySelector('#s3d-stage'), canvas: host.querySelector('#s3d-canvas'),
      overlay: host.querySelector('#s3d-overlay'), emr: host.querySelector('#s3d-emr'), dlg: host.querySelector('#s3d-dlg'),
      modal: host.querySelector('#s3d-modal'), result: host.querySelector('#s3d-result'), toastwrap: host.querySelector('#s3d-toastwrap'),
      bottom: host.querySelector('#s3d-bottom'), dock: host.querySelector('#s3d-dock'), chips: host.querySelector('#s3d-chips') };
    document.documentElement.setAttribute('data-sim3d', '1');
    // OSCE 타이머 표시
    if (bridge.isOsce && bridge.isOsce()) {
      var rem = bridge.remainSec ? bridge.remainSec() : 0;
      M.refs.oscClockHtml = '<span class="osce-hud-clock s3d-clock" id="osce-clock" title="OSCE 남은 시간">' + fmtTime(Math.max(0, rem)) + '</span>';
      M._clockT = setInterval(function () {
        if (!M || M.dead) return;
        var el = document.getElementById('osce-clock'); if (!el) return;
        var r2 = bridge.remainSec ? bridge.remainSec() : 0;
        el.textContent = (r2 < 0 ? '+' : '') + fmtTime(Math.abs(r2));
        el.className = 'osce-hud-clock s3d-clock' + (r2 < 0 ? ' over' : r2 <= 60 ? ' warn' : '');
      }, 500);
    }
    var boot = bridge.boot(+((bridge.skillId && bridge.skillId()) || (bridge.currentSkillId && bridge.currentSkillId()) || 0));
    var sessionKey = boot.skillId + '|' + (boot.caseId || '') + '|' + (boot.labRef ? (boot.labRef === lastSeedRef ? 'same' : 'new') : 'x');
    if (window.__S3D_SESSION && window.__S3D_SESSION.key === sessionKey && window.__S3D_SESSION.S && !window.__S3D_SESSION.S.done) {
      S = window.__S3D_SESSION.S; lastSeedRef = boot.labRef;
    } else {
      lastSeedRef = boot.labRef; S = buildState(boot); refreshAll(true);
    }
    window.__S3D_SESSION = { key: sessionKey, S: S };
    bindEvents();
    resizeCanvas();
    M.P = initPixi();
    if (!M.P) { M.T = null; M.fb = initFallback(); }
    lastSceneSig = '';
    refreshAll(true);
    if (M.P) resizeCanvas();
    M.last = performance.now();
    M.raf = requestAnimationFrame(loop);
    window.NS_SIM3D._mode = M.P ? 'pixi' : 'canvas2d';
  }
  var lastSeedRef = null;
  function unmount() {
    if (!M) return;
    M.dead = true;
    if (M.raf) cancelAnimationFrame(M.raf);
    if (M._clockT) { clearInterval(M._clockT); M._clockT = null; }
    if (S) { if (S._autoPrepT) clearTimeout(S._autoPrepT); if (S._dlgCloseT) clearTimeout(S._dlgCloseT); if (S._toastT) clearTimeout(S._toastT); }
    stopHoldLoop();
    unbindEvents();
    M._destroying = true;
    try { if (M.refs && M.refs.canvas && M._glLost) M.refs.canvas.removeEventListener('webglcontextlost', M._glLost); } catch (e) {}
    if (M.P) { try { M.P.app.destroy(false, { children: true, texture: false, baseTexture: false }); } catch (e) {} M.P = null; }
    if (M.T) { try { disposeScene(M.T); M.T.renderer.dispose(); } catch (e) {} }
    window.__S3D_REAL_LOSS = false;
    if (M.host) M.host.innerHTML = '';
    document.documentElement.removeAttribute('data-sim3d');
    M = null;
  }

  /* ═══════════════ 디버그/테스트 API ═══════════════ */
  function debugInfo() {
    if (!S) return null;
    var g = S.gfx || {};
    return {
      id: S.id, phase: S.phase, stepIdx: S.stepIdx, total: S.total, score: S.score, graded: S.graded, done: S.done,
      osce: !!S.isOsce, rxText: S.rxText || '', patient: S.patient || null,
      tray: Object.keys(S.tray).filter(function (k) { return S.tray[k]; }).map(Number),
      wrong: Object.keys(S.wrong).map(Number),
      errors: S.errors.slice(), result: S.result,
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok }; }),
      hygiene: S.hygiene, hygCount: S.hygCount, hygOpen: S.hyg.open ? S.hyg.method : null, hygPhase: S.hyg.open ? S.hyg.phase : null, hygProg: S.hyg.prog || 0, hygStep: S.hyg.step || 0, hygDoneSteps: [],
      hygOrder: S.hyg.order ? S.hyg.order.slice() : [], orderErrors: (S.orderErrors || []).slice(), hygOrderErrors: (S.orderErrors || []).length, hygWrongN: S.hygWrongN || 0,
      rxChecked: S.rxChecked, rxOpen: S.rxOpen, fluidOpen: S.fluidOpen, emrOpen: !!S.emrOpen,
      drawer: null,
      checklist: S.checklist.map(function (c) { return { k: c.k, t: c.t, s: c.state }; }),
      log: S.log.slice(),
      steps: S.steps.map(function (st) { return stepInfo(st); }),
      cur: curStep() ? stepInfo(curStep()) : null,
      picks: Object.assign({}, S.picks || {}), scenario: (S.isOsce && M && M.bridge && M.bridge.osceCase) ? M.bridge.osceCase().scenario : null,
      gfx: { stage: g.stage || 0, note: g.note || '', ok: g.ok, val: g.val || 0, phase: g.phase || '', angle: g.angle, depth: g.depth, sliderVal: g.sliderVal, opened: (g.opened || []).slice(), sel: g.sel || null, sorted: Object.assign({}, g.sorted || {}), cov: g.cov || 0, maxR: g.maxR || 0, points: (g.points || []).length, dropCount: g.dropCount || 0, measuredGtt: Math.round(g.measuredGtt || 0), cprCount: g.cprCount || 0, cprBpm: g.cprBpm || 0, cprDepth: g.cprDepth || 0, cprWarned: !!g.cprWarned },
      simDlg: S.simDlg ? { uid: S.simDlg.uid, who: S.simDlg.who, say: S.simDlg.say, answered: !!S.simDlg.answered, ok: S.simDlg.ok, pick: S.simDlg.pick, opts: S.simDlg.opts.map(function (o) { return { t: o.t, ok: !!o.ok }; }), fb: S.simDlg.fb || '', react: S.simDlg.react || '' } : null,
      simTrayUsed: Object.keys(S.simTrayUsed || {}), simIdDone: Object.assign({}, S.simIdDone || {}), hygAfter: !!S.hygAfter,
      mode: M ? (M.P ? 'pixi' : 'canvas2d') : 'none', phase24: S.hyg.open ? 'hygiene' : S.phase
    };
  }
  function stepInfo(st) {
    return { type: st.type || 'choice', tag: st.tag || '', q: st.q || '', answer: st.answer, emergency: !!st.emergency, scenarioKind: st.scenarioKind || '', scenarioBanner: st.scenarioBanner || st.emergency || '',
      opts: (st.opts || []).map(function (o) { return { t: o.t, ok: !!o.ok }; }), stages: (st.stages || []).map(function (x) { return { kind: x.kind || 'zones', cmMin: (x.cmMin != null ? x.cmMin : null), cmMax: (x.cmMax != null ? x.cmMax : null), zones: (x.zones || []).map(function (z) { return !!z.ok; }) }; }),
      v120: !!st.v120, variant: st.variant || '', target: st.target || null, scaleMax: st.scaleMax || null, rate: st.rate || null, min: (st.min != null ? st.min : null), max: (st.max != null ? st.max : null), step: (st.step != null ? st.step : null), unit: st.unit || '', sys: (st.sys != null ? st.sys : null), dia: (st.dia != null ? st.dia : null), angMin: (st.angMin != null ? st.angMin : null), angMax: (st.angMax != null ? st.angMax : null), depMin: (st.depMin != null ? st.depMin : null), depMax: (st.depMax != null ? st.depMax : null), stagesN: (st.stages ? st.stages.length : 0), mode: st.mode || '' };
  }

  /* ═══════════════════════════════════════════════════════════════
     PixiJS 2D 게임 엔진 렌더러 (v2.4.0 최종 — Three.js 제거, 2D 벡터 스프라이트)
     ─ PIXI.Application(stage) · Container(배경/무대/이펙트) · Sprite · Graphics · Ticker루프 · 트윈 · 파티클
     ═══════════════════════════════════════════════════════════════ */
  function initPixi() {
    if (window.__NS_SIM3D_NO_WEBGL || window.__S3D_REAL_LOSS || !window.PIXI) return null;
    try {
      var canvas = M.refs.canvas; var sz = stageSize(); var dpr = Math.min(2, window.devicePixelRatio || 1);
      var app = new PIXI.Application({ view: canvas, width: sz.w, height: sz.h, backgroundColor: 0x0c2024, antialias: true, resolution: dpr, autoDensity: false, powerPreference: 'high-performance' });
      app.ticker.stop();
      app.stage.sortableChildren = true;
      var root = new PIXI.Container(); app.stage.addChild(root);
      var bgC = new PIXI.Container(); var propC = new PIXI.Container(); var fxC = new PIXI.Container();
      root.addChild(bgC); root.addChild(propC); root.addChild(fxC);
      M._glLost = function (ev) { ev.preventDefault(); if (!M || M._destroying) return; switchToFallback('context-lost'); };
      canvas.addEventListener('webglcontextlost', M._glLost, false);
      return { app: app, root: root, bgC: bgC, propC: propC, fxC: fxC, t: 0, par: { x: 0, y: 0, tx: 0, ty: 0 }, live: {}, bursts: [], tweens: [], drops: [], prep: null, texCache: {}, pressPulse: 0 };
    } catch (e) { return null; }
  }
  function ctex(key, w, h, drawFn) {
    var P = M.P; if (P.texCache[key]) return P.texCache[key];
    var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d');
    try { drawFn(x, w, h); } catch (e) {}
    var t = PIXI.Texture.from(c); P.texCache[key] = t; return t;
  }
  function rr(x, a, b, w, h, r) { r = Math.min(r || 0, w / 2, h / 2); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  var OL = '#2f4b57';
  function ink(x, w) { x.strokeStyle = OL; x.lineJoin = 'round'; x.lineCap = 'round'; x.lineWidth = w || 3.4; }

  /* ── 2D 벡터 물품 일러스트(외곽선·음영·디테일) ── */
  function itemTexture(kind) {
    return ctex('it:' + kind, 140, 140, function (x) {
      x.clearRect(0, 0, 140, 140); x.save(); x.translate(70, 70);
      var g;
      if (kind === 'syringe') {
        x.rotate(-0.5);
        ink(x); g = x.createLinearGradient(0, -13, 0, 13); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#cfe2ec');
        rr(x, -46, -13, 68, 26, 6); x.fillStyle = g; x.fill(); x.stroke();
        x.fillStyle = '#7fd3e6'; rr(x, -42, -8, 40, 16, 3); x.fill();
        x.strokeStyle = '#6a8794'; x.lineWidth = 1.6; for (var i = 0; i < 5; i++) { x.beginPath(); x.moveTo(-36 + i * 10, -13); x.lineTo(-36 + i * 10, -6); x.stroke(); }
        ink(x, 3); x.fillStyle = '#eef5f9'; rr(x, -62, -6, 14, 12, 2); x.fill(); x.stroke();
        x.fillStyle = '#9db6c4'; rr(x, -82, -18, 8, 36, 3); x.fill(); x.stroke();
        x.beginPath(); x.moveTo(-54, 0); x.lineTo(-70, 0); x.stroke();
        x.fillStyle = '#f4a340'; rr(x, 20, -8, 14, 16, 3); x.fill(); x.stroke();
        x.strokeStyle = '#41596a'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(34, 0); x.lineTo(72, 0); x.stroke();
        x.strokeStyle = OL; x.lineWidth = 3.4;
      } else if (kind === 'ivbag') {
        g = x.createLinearGradient(-28, 0, 28, 0); g.addColorStop(0, '#d6effa'); g.addColorStop(.5, '#f2fbff'); g.addColorStop(1, '#a9d6ea');
        ink(x); rr(x, -30, -58, 60, 92, 14); x.fillStyle = g; x.fill(); x.stroke();
        x.fillStyle = '#ffffff'; x.globalAlpha = .85; rr(x, -20, -34, 40, 24, 4); x.fill(); x.globalAlpha = 1;
        x.strokeStyle = '#4a90d9'; x.lineWidth = 2; for (var j = 0; j < 4; j++) { x.beginPath(); x.moveTo(-22, 2 + j * 8); x.lineTo(-12, 2 + j * 8); x.stroke(); }
        ink(x); x.fillStyle = '#cfe3ee'; rr(x, -9, -66, 18, 10, 3); x.fill(); x.stroke();
        x.beginPath(); x.moveTo(-6, 34); x.quadraticCurveTo(-14, 52, 2, 64); x.stroke();
        x.fillStyle = '#7fc4e8'; x.beginPath(); x.arc(0, -22, 7, 0, 7); x.fill();
      } else if (kind === 'swab') {
        x.rotate(-0.15);
        x.fillStyle = '#ffe9dc'; ink(x); rr(x, -44, -34, 56, 68, 8); x.fill(); x.stroke();
        x.fillStyle = '#f4b8a0'; rr(x, -36, -26, 40, 20, 4); x.fill();
        x.fillStyle = '#ffffff'; rr(x, 4, -30, 42, 60, 8); x.fill(); x.stroke();
        x.fillStyle = '#e8b04a'; rr(x, 8, -34, 34, 10, 4); x.fill(); x.stroke();
        x.fillStyle = '#f7fbfd'; x.beginPath(); x.arc(25, 2, 13, 0, 7); x.fill(); x.stroke();
        x.strokeStyle = '#b8ccd8'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(16, 2); x.lineTo(34, 2); x.stroke();
      } else if (kind === 'tourniquet') {
        x.fillStyle = '#3f74b8'; ink(x); x.beginPath(); x.ellipse(0, 4, 46, 30, -0.15, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#6ea3dd'; x.beginPath(); x.ellipse(-6, -4, 40, 20, -0.15, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#e8eef3'; rr(x, 18, -24, 26, 20, 6); x.fill(); x.stroke();
        x.fillStyle = '#3f74b8'; x.beginPath(); x.arc(31, -14, 5, 0, 7); x.fill();
      } else if (kind === 'catheter') {
        ink(x, 4); x.strokeStyle = '#e9b03a'; x.lineWidth = 9; x.beginPath(); x.moveTo(-40, 24); x.bezierCurveTo(-22, -30, 22, 32, 42, -18); x.stroke();
        x.strokeStyle = '#f8d97a'; x.lineWidth = 4; x.beginPath(); x.moveTo(-40, 24); x.bezierCurveTo(-22, -30, 22, 32, 42, -18); x.stroke();
        ink(x); x.fillStyle = '#5b93c9'; rr(x, -54, 12, 22, 24, 6); x.fill(); x.stroke();
        x.fillStyle = '#ffffff'; rr(x, -50, 18, 14, 10, 3); x.fill();
      } else if (kind === 'dressing') {
        x.rotate(0.1);
        ink(x); x.fillStyle = 'rgba(214,242,252,.75)'; rr(x, -44, -36, 88, 72, 10); x.fill(); x.stroke();
        x.strokeStyle = '#8fc7dd'; x.lineWidth = 2; x.setLineDash([6, 5]); rr(x, -32, -25, 64, 50, 6); x.stroke(); x.setLineDash([]);
        x.fillStyle = '#ffffff'; x.globalAlpha = .8; rr(x, -22, -14, 26, 22, 4); x.fill(); x.globalAlpha = 1;
        x.fillStyle = '#d6f2fc'; x.beginPath(); x.arc(26, 20, 8, 0, 7); x.fill();
      } else if (kind === 'gloves') {
        var glove = function (dx, rot) { x.save(); x.translate(dx, 4); x.rotate(rot); ink(x); x.fillStyle = '#9fc6ea'; rr(x, -15, -34, 30, 62, 12); x.fill(); x.stroke();
          x.fillStyle = '#b9d8f2'; for (var f = 0; f < 4; f++) { rr(x, -15 + f * 8, -54 + (f === 1 || f === 2 ? -6 : 0), 7, 28, 3); x.fill(); x.stroke(); }
          rr(x, -26, -6, 9, 26, 4); x.fill(); x.stroke(); x.restore(); };
        glove(-22, 0.14); glove(18, -0.12);
      } else if (kind === 'card') {
        x.rotate(-0.08); ink(x); x.fillStyle = '#ffffff'; rr(x, -44, -30, 88, 60, 8); x.fill(); x.stroke();
        x.fillStyle = '#e5556e'; rr(x, -44, -30, 88, 15, 6); x.fill();
        x.strokeStyle = '#a9bfce'; x.lineWidth = 2.4; for (var c = 0; c < 3; c++) { x.beginPath(); x.moveTo(-34, -4 + c * 10); x.lineTo(30 - c * 12, -4 + c * 10); x.stroke(); }
        x.fillStyle = '#0e9384'; x.beginPath(); x.arc(30, 14, 7, 0, 7); x.fill();
      } else if (kind === 'gauze') {
        ink(x); for (var k = 0; k < 3; k++) { x.fillStyle = ['#ffffff', '#f4faf7', '#e9f3f0'][k]; rr(x, -34 + k * 5, -28 - k * 5, 56, 56, 7); x.fill(); x.stroke(); }
        x.strokeStyle = '#c5d9d4'; x.lineWidth = 1.5; for (var q = 0; q < 4; q++) { x.beginPath(); x.moveTo(-24, -14 + q * 10); x.lineTo(12, -14 + q * 10); x.stroke(); }
      } else if (kind === 'dropper') {
        ink(x); x.fillStyle = '#d9eef8'; rr(x, -16, -26, 32, 54, 9); x.fill(); x.stroke();
        x.fillStyle = '#7fc4e8'; rr(x, -12, 0, 24, 24, 6); x.fill();
        x.fillStyle = '#3d5b6b'; rr(x, -10, -44, 20, 20, 5); x.fill(); x.stroke();
        x.fillStyle = '#7fc4e8'; x.beginPath(); x.moveTo(0, 34); x.quadraticCurveTo(9, 44, 0, 50); x.quadraticCurveTo(-9, 44, 0, 34); x.fill(); x.stroke();
      } else if (kind === 'thermometer') {
        x.rotate(0.5); ink(x); x.fillStyle = '#f4fafc'; rr(x, -12, -50, 24, 90, 10); x.fill(); x.stroke();
        x.fillStyle = '#d7e7ef'; rr(x, -7, -16, 14, 30, 5); x.fill();
        x.fillStyle = '#3c8f8a'; x.beginPath(); x.arc(0, 42, 12, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#173b3a'; rr(x, -9, -44, 18, 18, 4); x.fill();
        x.fillStyle = '#9ff5da'; x.font = 'bold 11px sans-serif'; x.textAlign = 'center'; x.fillText('36', 0, -31);
      } else if (kind === 'cuff') {
        ink(x); x.fillStyle = '#4a6d8c'; rr(x, -42, -26, 54, 46, 8); x.fill(); x.stroke();
        x.fillStyle = '#2f4f6b'; rr(x, -36, -20, 42, 12, 3); x.fill();
        x.strokeStyle = OL; x.lineWidth = 3; x.beginPath(); x.moveTo(10, 8); x.bezierCurveTo(30, 20, 26, 40, 40, 38); x.stroke();
        x.fillStyle = '#e5556e'; x.beginPath(); x.ellipse(42, 36, 13, 16, 0.2, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#ffffff'; x.beginPath(); x.arc(26, -4, 10, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(26, -4); x.lineTo(32, -10); x.stroke();
      } else if (kind === 'stethoscope') {
        ink(x, 5); x.strokeStyle = '#3a5568'; x.beginPath(); x.moveTo(-30, -40); x.bezierCurveTo(-46, 4, -20, 40, 6, 34); x.bezierCurveTo(30, 28, 34, -6, 22, -28); x.stroke();
        ink(x); x.fillStyle = '#dfe9ef'; x.beginPath(); x.arc(20, -34, 12, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#9db6c4'; x.beginPath(); x.arc(-30, -40, 7, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.arc(18, -42, 6, 0, 7); x.fill(); x.stroke();
      } else if (kind === 'scissors' || kind === 'forceps') {
        x.rotate(0.35); ink(x); x.fillStyle = '#d7e3ea'; rr(x, -8, -52, 12, 88, 6); x.fill(); x.stroke(); rr(x, 0, -52, 9, 88, 5); x.fill(); x.stroke();
        x.fillStyle = '#9db6c4'; x.beginPath(); x.arc(-2, -48, 9, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#e9f2f6'; rr(x, -20, 20, 26, 26, 8); x.fill(); x.stroke();
      } else if (kind === 'tubing') {
        ink(x, 6); x.strokeStyle = '#9fd0e6'; x.beginPath(); x.arc(0, 0, 38, 0.4, 5.6); x.stroke();
        x.strokeStyle = '#e6f6fc'; x.lineWidth = 2.6; x.beginPath(); x.arc(0, 0, 38, 0.4, 5.6); x.stroke();
        ink(x); x.fillStyle = '#bfe4f6'; rr(x, -50, -12, 20, 26, 6); x.fill(); x.stroke();
      } else if (kind === 'cup') {
        ink(x, 4); var cg = x.createLinearGradient(-30, -36, 30, 36); cg.addColorStop(0, '#ffffff'); cg.addColorStop(1, '#cfe3ee');
        x.fillStyle = cg; x.beginPath(); x.moveTo(-30, -36); x.lineTo(30, -36); x.lineTo(22, 38); x.lineTo(-22, 38); x.closePath(); x.fill(); x.stroke();
        x.fillStyle = '#a9e0f4'; x.beginPath(); x.moveTo(-24, -10); x.lineTo(24, -10); x.lineTo(19, 30); x.lineTo(-19, 30); x.closePath(); x.fill(); x.stroke();
        x.strokeStyle = '#ffffff'; x.lineWidth = 4; x.beginPath(); x.moveTo(-26, -22); x.lineTo(26, -22); x.stroke();
      } else if (kind === 'gelbottle') {
        ink(x, 4); var gg2 = x.createLinearGradient(-24, 0, 24, 0); gg2.addColorStop(0, '#d9f4ee'); gg2.addColorStop(1, '#8fd8c8');
        x.fillStyle = gg2; rr(x, -26, -14, 52, 52, 12); x.fill(); x.stroke();
        x.fillStyle = '#ffffff'; rr(x, -16, -4, 32, 22, 5); x.fill(); x.stroke();
        x.fillStyle = '#0e9384'; x.beginPath(); x.arc(0, 7, 6, 0, 7); x.fill();
        x.fillStyle = '#5bb98c'; rr(x, -14, -44, 28, 30, 7); x.fill(); x.stroke();
        x.fillStyle = '#b9ccd8'; rr(x, 12, -50, 26, 10, 4); x.fill(); x.stroke();
      } else if (kind === 'chart') {
        x.rotate(-0.06); ink(x, 4); x.fillStyle = '#e9c97a'; rr(x, -34, -46, 68, 92, 10); x.fill(); x.stroke();
        x.fillStyle = '#ffffff'; rr(x, -27, -34, 54, 74, 5); x.fill(); x.stroke();
        x.fillStyle = '#8fa9bb'; rr(x, -12, -50, 24, 12, 4); x.fill(); x.stroke();
        x.strokeStyle = '#6c8ea3'; x.lineWidth = 2.6; for (var ch = 0; ch < 5; ch++) { x.beginPath(); x.moveTo(-18, -20 + ch * 12); x.lineTo(18 - (ch % 2) * 12, -20 + ch * 12); x.stroke(); }
        x.fillStyle = '#0e9384'; x.beginPath(); x.arc(14, 28, 7, 0, 7); x.fill();
      } else if (kind === 'tissue') {
        ink(x, 4); x.fillStyle = '#9fd6ee'; rr(x, -42, -6, 84, 48, 10); x.fill(); x.stroke();
        x.fillStyle = '#e8f6fc'; rr(x, -32, 4, 64, 14, 5); x.fill();
        x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(-12, -4); x.quadraticCurveTo(-16, -44, 6, -46); x.quadraticCurveTo(22, -44, 16, -4); x.closePath(); x.fill(); x.stroke();
        x.strokeStyle = '#b8d4e2'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -36); x.lineTo(6, -12); x.stroke();
      } else if (kind === 'aed') {
        x.rotate(-0.08); ink(x); x.fillStyle = '#f6c945'; rr(x, -40, -34, 80, 68, 12); x.fill(); x.stroke();
        x.strokeStyle = '#b98a0e'; x.lineWidth = 3; x.beginPath(); x.moveTo(6, -22); x.lineTo(-10, 2); x.lineTo(4, 2); x.lineTo(-6, 24); x.stroke();
        x.fillStyle = '#ffffff'; rr(x, 12, -26, 22, 16, 4); x.fill(); x.stroke();
      } else {
        ink(x); g = x.createLinearGradient(-30, -34, 30, 34); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#c9dde8');
        rr(x, -32, -34, 64, 68, 12); x.fillStyle = g; x.fill(); x.stroke();
        x.fillStyle = '#0e9384'; rr(x, -8, -16, 16, 32, 3); x.fill(); rr(x, -16, -8, 32, 16, 3); x.fill();
      }
      x.restore(); ink(x, 3.4);
    });
  }
  function propTexture(key) {
    var dims = ({
      tray: [240, 150], syrup: [280, 110], bed: [320, 170], drip: [190, 360], clamp: [70, 96], gauge: [150, 150], needle: [120, 16],
      flow: [110, 200], suction: [200, 100], balloon: [200, 100], drain: [160, 130], tube: [200, 110], o2ring: [140, 140], orb: [160, 160],
      dispenser: [120, 170], faucet: [190, 140], drop: [28, 34], bubble: [48, 48], sweep: [128, 128], shadow: [120, 44], drape: [260, 170], soap: [100, 70], soapbar: [110, 70]
    })[key] || [140, 140];
    return ctex('prop:' + key, dims[0], dims[1], drawPropTexture(key));
  }
  function drawPropTexture(key) {
    return function (x, w, h) {
      x.clearRect(0, 0, w, h); x.save();
      if (key === 'tray') {
        var g = x.createLinearGradient(0, 10, 0, h - 10); g.addColorStop(0, '#fbfdfe'); g.addColorStop(.45, '#cfdfe8'); g.addColorStop(1, '#8aa2b2');
        ink(x, 5); x.fillStyle = g;
        x.beginPath(); x.moveTo(120, 10); x.bezierCurveTo(196, 10, 234, 34, 234, 64); x.bezierCurveTo(234, 92, 222, 100, 214, 108); x.bezierCurveTo(206, 132, 170, 142, 120, 142); x.bezierCurveTo(70, 142, 34, 132, 26, 108); x.bezierCurveTo(18, 100, 6, 92, 6, 64); x.bezierCurveTo(6, 34, 44, 10, 120, 10); x.closePath(); x.fill(); x.stroke();
        ink(x, 2); x.fillStyle = 'rgba(72,104,124,.32)';
        x.beginPath(); x.moveTo(120, 22); x.bezierCurveTo(182, 22, 216, 40, 216, 64); x.bezierCurveTo(216, 88, 204, 96, 198, 102); x.bezierCurveTo(190, 122, 160, 130, 120, 130); x.bezierCurveTo(80, 130, 50, 122, 42, 102); x.bezierCurveTo(36, 96, 24, 88, 24, 64); x.bezierCurveTo(24, 40, 58, 22, 120, 22); x.closePath(); x.fill();
        x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 3; x.beginPath(); x.moveTo(40, 34); x.quadraticCurveTo(90, 18, 150, 26); x.stroke();
      } else if (key === 'syrup') {
        // 2D 주사기(수평, 바늘 끝이 왼쪽) — 디테일 외곽선·눈금·액체
        var gg = x.createLinearGradient(0, 30, 0, 80); gg.addColorStop(0, '#ffffff'); gg.addColorStop(.5, '#eaf3f8'); gg.addColorStop(1, '#b9d0dd');
        ink(x, 4); x.fillStyle = gg; rr(x, 96, 36, 128, 38, 10); x.fill(); x.stroke();
        x.fillStyle = 'rgba(127,211,200,.85)'; rr(x, 100, 42, 86, 26, 6); x.fill();
        x.strokeStyle = '#5b7a88'; x.lineWidth = 2; for (var i = 0; i < 9; i++) { x.beginPath(); x.moveTo(112 + i * 12, 36); x.lineTo(112 + i * 12, 36 + (i % 2 ? 10 : 15)); x.stroke(); }
        ink(x, 4); x.fillStyle = '#e7f0f6'; rr(x, 224, 26, 14, 58, 4); x.fill(); x.stroke();
        x.fillStyle = '#a9c0ce'; rr(x, 238, 48, 8, 14, 3); x.fill(); x.stroke();
        x.beginPath(); x.moveTo(246, 55); x.lineTo(270, 55); x.stroke();
        x.fillStyle = '#8fa9bb'; rr(x, 270, 30, 9, 50, 4); x.fill(); x.stroke();
        x.fillStyle = (window.__s3dHubCol || '#f4a340'); rr(x, 72, 42, 26, 26, 5); x.fill(); x.stroke();
        x.strokeStyle = '#41596a'; x.lineWidth = 3.4; x.beginPath(); x.moveTo(72, 55); x.lineTo(6, 55); x.stroke();
        x.strokeStyle = '#cfe3ee'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(70, 51); x.lineTo(10, 51); x.stroke();
        // 액체 방울
        x.fillStyle = '#8fd8ff'; x.beginPath(); x.moveTo(20, 72); x.quadraticCurveTo(28, 82, 20, 88); x.quadraticCurveTo(12, 82, 20, 72); x.fill();
      } else if (key === 'bed') {
        ink(x, 4);
        x.fillStyle = '#b9ccd6'; rr(x, 20, 130, 14, 28, 4); x.fill(); x.stroke(); rr(x, 286, 130, 14, 28, 4); x.fill(); x.stroke();
        x.fillStyle = '#e8f1f5'; rr(x, 30, 104, 240, 26, 10); x.fill(); x.stroke();
        x.save(); x.translate(30, 104); x.rotate(-0.52);
        x.fillStyle = '#f4fafc'; rr(x, 0, -26, 130, 26, 10); x.fill(); x.stroke();
        x.fillStyle = '#ffffff'; rr(x, 8, -44, 40, 20, 8); x.fill(); x.stroke();
        x.fillStyle = '#f2d8c8'; x.beginPath(); x.arc(30, -50, 14, 0, 7); x.fill(); x.stroke();
        x.restore();
        x.fillStyle = '#9db6c4'; x.beginPath(); x.arc(30, 132, 8, 0, 7); x.fill(); x.stroke();
      } else if (key === 'drip') {
        // 수액백 + 점적통 + 롤러 클램프 홈 + 튜브
        ink(x, 4); var bg = x.createLinearGradient(40, 0, 150, 0); bg.addColorStop(0, '#d6effa'); bg.addColorStop(.5, '#f4fcff'); bg.addColorStop(1, '#a9d8ec');
        x.fillStyle = bg; rr(x, 44, 8, 104, 112, 20); x.fill(); x.stroke();
        x.fillStyle = '#ffffff'; x.globalAlpha = .85; rr(x, 62, 30, 68, 40, 8); x.fill(); x.globalAlpha = 1;
        x.strokeStyle = '#4a90d9'; x.lineWidth = 2.4; for (var u = 0; u < 4; u++) { x.beginPath(); x.moveTo(60, 80 + u * 9); x.lineTo(84, 80 + u * 9); x.stroke(); }
        ink(x, 4); x.fillStyle = '#c9e0ea'; rr(x, 82, 118, 28, 14, 4); x.fill(); x.stroke();
        x.fillStyle = 'rgba(244,250,253,.9)'; rr(x, 70, 132, 52, 120, 16); x.fill(); x.stroke();
        x.fillStyle = '#8fd3f2'; x.beginPath(); x.ellipse(96, 238, 22, 20, 0, 0, 7); x.fill(); x.stroke();
        x.strokeStyle = '#bfe4f6'; x.lineWidth = 9; x.beginPath(); x.moveTo(96, 252); x.quadraticCurveTo(98, 320, 140, 350); x.stroke();
        x.strokeStyle = '#e9f6fc'; x.lineWidth = 4; x.beginPath(); x.moveTo(96, 252); x.quadraticCurveTo(98, 320, 140, 350); x.stroke();
        ink(x, 2); x.fillStyle = '#7fc4e8'; for (var d = 0; d < 4; d++) { x.beginPath(); x.arc(88 + d * 5, 156 + d * 16, 4, 0, 7); x.fill(); }
        x.strokeStyle = OL; x.lineWidth = 4;
      } else if (key === 'clamp') {
        ink(x, 4); x.fillStyle = '#f1f7fa'; rr(x, 8, 6, 54, 84, 14); x.fill(); x.stroke();
        x.fillStyle = '#e1ebf1'; rr(x, 14, 40, 42, 10, 4); x.fill(); x.stroke();
        var cg = x.createLinearGradient(0, 16, 0, 44); cg.addColorStop(0, '#8fc4e6'); cg.addColorStop(1, '#3f74b8');
        x.fillStyle = cg; rr(x, 16, 14, 38, 28, 10); x.fill(); x.stroke();
        x.strokeStyle = '#ffffff'; x.lineWidth = 2.4; for (var k2 = 0; k2 < 4; k2++) { x.beginPath(); x.moveTo(23 + k2 * 8, 18); x.lineTo(23 + k2 * 8, 38); x.stroke(); }
        x.fillStyle = '#e5556e'; x.beginPath(); x.moveTo(35, 46); x.lineTo(41, 56); x.lineTo(29, 56); x.closePath(); x.fill();
      } else if (key === 'gauge') {
        ink(x, 4); x.fillStyle = '#eef5f9'; x.beginPath(); x.arc(75, 75, 64, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#ffffff'; x.beginPath(); x.arc(75, 75, 52, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#2f4b57'; for (var t = 0; t < 12; t++) { var a = -Math.PI * 0.75 + t * Math.PI * 1.5 / 11; x.beginPath(); x.arc(75 + Math.cos(a) * 43, 75 + Math.sin(a) * 43, 3, 0, 7); x.fill(); }
        x.fillStyle = '#0e9384'; x.beginPath(); x.arc(75, 75, 7, 0, 7); x.fill();
      } else if (key === 'needle') {
        x.fillStyle = '#c0392b'; x.beginPath(); x.moveTo(6, 8); x.lineTo(116, 4); x.lineTo(116, 12); x.closePath(); x.fill();
      } else if (key === 'flow' || key === 'suction' || key === 'balloon' || key === 'drain' || key === 'tube' || key === 'o2ring') {
        ink(x, 4); x.fillStyle = '#e6f3fa'; rr(x, w * 0.2, h * 0.15, w * 0.6, h * 0.7, 18); x.fill(); x.stroke();
        x.fillStyle = '#9fd0e6'; rr(x, w * 0.32, h * 0.25, w * 0.1, h * 0.5, 6); x.fill(); x.stroke();
        x.fillStyle = '#e5556e'; x.beginPath(); x.arc(w * 0.37, h * 0.42, Math.min(w, h) * 0.07, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#4a90d9'; x.beginPath(); x.arc(w * 0.66, h * 0.5, Math.min(w, h) * 0.13, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#ffffff'; x.beginPath(); x.arc(w * 0.62, h * 0.46, Math.min(w, h) * 0.04, 0, 7); x.fill();
      } else if (key === 'orb') {
        var og = x.createRadialGradient(64, 54, 10, 80, 80, 76); og.addColorStop(0, '#b9f6ea'); og.addColorStop(.6, '#2fb8a6'); og.addColorStop(1, '#0e6e66');
        ink(x, 5); x.fillStyle = og; x.beginPath(); x.arc(80, 80, 66, 0, 7); x.fill(); x.stroke();
        x.strokeStyle = '#ffffff'; x.lineWidth = 10; x.beginPath(); x.moveTo(52, 82); x.lineTo(72, 102); x.lineTo(110, 60); x.stroke();
      } else if (key === 'dispenser') {
        ink(x, 4); x.fillStyle = '#eef5f9'; rr(x, 26, 54, 68, 108, 16); x.fill(); x.stroke();
        x.fillStyle = '#5bb98c'; rr(x, 38, 20, 44, 44, 12); x.fill(); x.stroke();
        x.fillStyle = '#c9d8e2'; rr(x, 46, 60, 28, 36, 6); x.fill(); x.stroke();
        x.fillStyle = '#9db6c4'; rr(x, 74, 10, 30, 14, 6); x.fill(); x.stroke();
        x.fillStyle = '#0e9384'; x.font = 'bold 16px sans-serif'; x.textAlign = 'center'; x.fillText('✚', 60, 118);
      } else if (key === 'faucet') {
        ink(x, 5); x.fillStyle = '#cfdde6'; rr(x, 70, 0, 34, 70, 10); x.fill(); x.stroke();
        x.fillStyle = '#b9ccd8'; rr(x, 70, 44, 100, 26, 10); x.fill(); x.stroke(); rr(x, 142, 44, 28, 54, 8); x.fill(); x.stroke();
        x.strokeStyle = '#7fc4e8'; x.lineWidth = 6; x.beginPath(); x.moveTo(156, 100); x.lineTo(156, 136); x.stroke();
        x.strokeStyle = '#dff4ff'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(156, 100); x.lineTo(156, 136); x.stroke();
      } else if (key === 'drop') {
        var dg = x.createLinearGradient(0, 2, 0, 30); dg.addColorStop(0, '#d8f4ff'); dg.addColorStop(1, '#4fb6e8');
        x.fillStyle = dg; x.beginPath(); x.moveTo(14, 2); x.quadraticCurveTo(30, 20, 14, 30); x.quadraticCurveTo(-2, 20, 14, 2); x.fill();
      } else if (key === 'bubble') {
        var bgg = x.createRadialGradient(18, 16, 2, 24, 24, 22); bgg.addColorStop(0, 'rgba(255,255,255,.95)'); bgg.addColorStop(.7, 'rgba(200,246,255,.55)'); bgg.addColorStop(1, 'rgba(140,220,250,.25)');
        x.fillStyle = bgg; x.beginPath(); x.arc(24, 24, 21, 0, 7); x.fill();
        x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 2; x.beginPath(); x.arc(24, 24, 21, 0, 7); x.stroke();
        x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.arc(16, 16, 4, 0, 7); x.fill();
      } else if (key === 'sweep') {
        var sg = x.createRadialGradient(64, 64, 4, 64, 64, 64); sg.addColorStop(0, 'rgba(255,255,255,.85)'); sg.addColorStop(.4, 'rgba(190,240,255,.35)'); sg.addColorStop(1, 'rgba(160,230,255,0)');
        x.fillStyle = sg; x.fillRect(0, 0, 128, 128);
      } else if (key === 'shadow') {
        var shg = x.createRadialGradient(60, 22, 4, 60, 22, 60); shg.addColorStop(0, 'rgba(11,36,40,.34)'); shg.addColorStop(1, 'rgba(11,36,40,0)');
        x.fillStyle = shg; x.save(); x.translate(0, 0); x.scale(1, 0.37); x.translate(0, 22 / 0.37 - 22); x.beginPath(); x.arc(60, 22, 58, 0, 7); x.fill(); x.restore();
      } else if (key === 'drape') {
        ink(x, 4); var dg2 = x.createLinearGradient(0, 0, 0, h); dg2.addColorStop(0, '#9fd6ee'); dg2.addColorStop(1, '#5aa7d0');
        x.fillStyle = dg2; rr(x, 6, 8, w - 12, h - 16, 16); x.fill(); x.stroke();
        x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 3; for (var df = 0; df < 4; df++) { x.beginPath(); x.moveTo(30 + df * 56, 16); x.quadraticCurveTo(40 + df * 56, h / 2, 30 + df * 56, h - 16); x.stroke(); }
      } else {
        ink(x, 4); x.fillStyle = '#e8f4f8'; rr(x, 20, 16, w - 40, h - 40, 18); x.fill(); x.stroke();
        x.fillStyle = '#f7c6d0'; rr(x, 36, 28, w - 72, 22, 8); x.fill(); x.stroke();
      }
      x.restore(); ink(x, 3.4);
    };
  }

  /* ── 배경 스프라이트 ── */
  function fillTo(name, holder, cb) {
    var img = getImg(name);
    var fire = function () { try { cb(PIXI.Texture.from(img)); } catch (e) {} };
    if (img && img.complete && img.naturalWidth) fire(); else if (img) img.addEventListener('load', fire);
  }
  function pixiBg(name, mode, alpha, tint) {
    var P = M.P; var sz = stageSize(); var A = techAspectSafe(name);
    var sc = mode === 'containZoom' ? Math.min(sz.w / A, sz.h) * (HYG_CFG.zoom || 1.3) : Math.max(sz.w / A, sz.h);
    var dw = A * sc, dh = sc;
    var sp = new PIXI.Sprite(PIXI.Texture.EMPTY); sp.anchor.set(.5); sp.position.set(sz.w / 2, sz.h / 2); sp.width = dw; sp.height = dh; sp.alpha = alpha == null ? 1 : alpha; if (tint != null) sp.tint = tint;
    sp._dw = dw; sp._dh = dh;
    var apply = function (t) { sp.texture = t; var A2 = (t.width / t.height) || A; var sc2 = mode === 'containZoom' ? Math.min(sz.w / A2, sz.h) * (HYG_CFG.zoom || 1.3) : Math.max(sz.w / A2, sz.h); sp.width = A2 * sc2; sp.height = sc2; sp._dw = sp.width; sp._dh = sp.height; };
    fillTo(name, sp, apply);
    return sp;
  }
  function uvPx(u, v) { var sz = stageSize(); return { x: u * sz.w, y: v * sz.h }; }
  function anchorPx() { var a = curAnchorUV(); return uvPx(a[0], a[1]); }

  /* ── Pixi 월드 빌드 ── */
  function pixiClear() {
    var P = M.P; if (!P) return;
    P.bgC.removeChildren(); P.propC.removeChildren(); P.fxC.removeChildren();
    P.live = {}; P.tweens = []; P.bursts = []; P.drops = []; P.prep = null; P.t = P.t || 0; P.pressPulse = 0;
  }
  function buildPixiWorld() {
    var P = M.P; if (!P) return;
    resizeCanvas();
    pixiClear();
    var sz = stageSize();
    // 배경
    if (S.hyg.open) {
      var hn = HYG_CFG.image || 'handwash_hands';
      P.app.renderer.background.color = 0xb9cdd3;
      var cbg = pixiBg(hn, 'cover', 0.38, 0x9fb6bd); P.bgC.addChild(cbg); P.live.bgCover = cbg;
      var hbg = pixiBg(hn, 'containZoom', 1); P.bgC.addChild(hbg); P.live.bg = hbg;
    } else {
      P.app.renderer.background.color = 0x0c2024;
      var bn = curBgName(); if (bn) { var bgs = pixiBg(bn, 'cover', 1); P.bgC.addChild(bgs); P.live.bg = bgs; }
    }
    var sw2 = new PIXI.Sprite(propTexture('sweep')); sw2.anchor.set(.5); sw2.blendMode = PIXI.BLEND_MODES.ADD; sw2.alpha = 0.16; sw2.scale.set(7); P.bgC.addChild(sw2); P.live.sweep = sw2;
    if (S.phase === 'prep' && !S.hyg.open) buildPixiPrep();
    else if (S.hyg.open) buildPixiHygiene();
    else if (S.phase === 'run') buildPixiRun();
    else if (S.phase === 'done') { var orb = new PIXI.Sprite(propTexture('orb')); orb.anchor.set(.5); var p0 = uvPx(.5, .32); orb.position.set(p0.x, p0.y); orb.width = orb.height = Math.min(sz.w, sz.h) * 0.3; P.propC.addChild(orb); P.live.orb = orb; }
    lastHofPos = 0; paintHotspotPositions();
  }
  function buildPixiPrep() {
    var P = M.P; var sz = stageSize(); var L = prepLayout(); M.layout = L;
    var tc = uvPx(L.tray.cx, L.tray.cy);
    var tray = new PIXI.Sprite(propTexture('tray')); tray.anchor.set(.5); tray.position.set(tc.x, tc.y);
    tray.width = L.tray.rx * 2 * sz.w * 0.98; tray.height = L.tray.ry * 2 * sz.h * 1.02; P.propC.addChild(tray); P.live.tray = tray;
    var glow = new PIXI.Graphics(); glow.beginFill(0x7fe7ff, 0.1); glow.drawEllipse(tc.x, tc.y, L.tray.rx * sz.w * 1.18, L.tray.ry * sz.h * 1.2); glow.endFill(); P.propC.addChild(glow); P.live.trayGlow = glow;
    var prev = S._prevPrep || {}; var nextPrev = {}; var trayIdx = {}; S.trayOrder.forEach(function (idx, k) { trayIdx[idx] = k; });
    P.prep = { items: [], slots: L.slots, traySlots: L.traySlots };
    var baseSize = Math.min(sz.w, sz.h) * 0.165; if (L.portrait) baseSize = Math.min(sz.w * 0.215, sz.h * 0.128);
    S.items.forEach(function (it, i) {
      var inTray = !!S.tray[i], bad = !!S.wrong[i];
      var kind = itemKind(it.name);
      var c = new PIXI.Container();
      var sh = new PIXI.Sprite(propTexture('shadow')); sh.anchor.set(.5); sh.width = baseSize * 1.15; sh.height = baseSize * 0.42; sh.position.y = baseSize * 0.42; c.addChild(sh);
      var sp = new PIXI.Sprite(itemTexture(kind)); sp.anchor.set(.5); sp.width = sp.height = baseSize; c.addChild(sp);
      var uv = inTray ? L.traySlots[(trayIdx[i] || 0) % L.traySlots.length] : L.slots[i];
      var p = uvPx(uv.x, uv.y);
      c.position.set(p.x, p.y);
      var sc = inTray ? 0.62 : 1; c.scale.set(sc);
      if (bad) { c.scale.set(0.85); c.rotation = 0.55; c.x += 10; c.y += 8; sp.tint = 0xffc9cf; }
      if (inTray) { c.x += Math.sin(i * 2.1) * 12; c.y += Math.cos(i * 1.7) * 8; c.rotation = (i % 5 - 2) * 0.18; }
      if (!inTray) P.propC.addChild(c);
      var rec = { idx: i, c: c, sp: sp, x: c.x, y: c.y, state: inTray ? 'tray' : bad ? 'wrong' : 'table', bob: (i % 5) * 0.7, base: sc };
      P.prep.items.push(rec); nextPrev[i] = { state: rec.state, x: c.x, y: c.y };
      var pv = prev[i];
      if (inTray && pv && pv.state !== 'tray') {
        var from = { x: pv.x, y: pv.y }, to = { x: c.x, y: c.y }; c.position.set(from.x, from.y); c.scale.set(1);
        P.tweens.push({ t: 0, dur: 0.55, fn: function (k) { var e = easeOut(k); c.x = lerp(from.x, to.x, e); c.y = lerp(from.y, to.y, e) - Math.sin(e * Math.PI) * sz.h * 0.22; c.scale.set(lerp(1, sc, e)); c.rotation = e * 4.2; }, done: function () { c.x = to.x; c.y = to.y; c.scale.set(sc); c.rotation = rec.c.rotation; } });
      } else if (bad && pv && pv.state === 'table') {
        var f2 = { x: pv.x, y: pv.y }, fin = { x: c.x, y: c.y }; c.position.set(f2.x, f2.y);
        P.tweens.push({ t: 0, dur: 0.5, fn: function (k) { if (k < 0.42) { var e1 = easeOut(k / 0.42); c.x = lerp(f2.x, tc.x, e1); c.y = lerp(f2.y, tc.y, e1); } else { var e2 = easeOut((k - 0.42) / 0.58); c.x = lerp(tc.x, fin.x, e2); c.y = lerp(tc.y, fin.y, e2); c.rotation = e2 * 0.55 + Math.sin(e2 * 20) * 0.12; } }, done: function () { c.x = fin.x; c.y = fin.y; c.rotation = 0.55; } });
        pixiBurst('bounce', uv.x, uv.y, 10, 0xff8a8a);
      } else if (pv === undefined) {
        var tp = { x: c.x, y: c.y }; c.alpha = 0; c.position.y = tp.y - 26; c.scale.set(sc * 0.6);
        P.tweens.push({ t: 0, dur: 0.4, fn: function (k) { var e = easeOut(k); c.alpha = e; c.y = lerp(tp.y - 26, tp.y, e); c.scale.set(sc * lerp(0.6, 1, e)); }, done: function () { c.alpha = 1; c.y = tp.y; c.scale.set(sc); } });
      }
    });
    S._prevPrep = nextPrev;
  }
  function buildPixiRun() {
    var P = M.P; var sz = stageSize(); var step = curStep(); if (!step) return; var L = prepLayout(); M.layout = L;
    var ap = anchorPx(); P.live.anchor = ap;
    // 적용된 물품 잔류(토니켓·알콜 소독광·투명 드레싱)
    if (S.app) {
      if (S.app.tourniquet) { var tq = new PIXI.Sprite(itemTexture('tourniquet')); tq.anchor.set(.5); tq.width = tq.height = Math.min(sz.w, sz.h) * 0.22; tq.position.set(ap.x - sz.w * 0.06, ap.y - sz.h * 0.07); P.propC.addChild(tq); P.live.tourniquet = tq; }
      if (S.app.alcohol) { var al = new PIXI.Graphics(); al.beginFill(0x6fdcff, 0.3); al.drawCircle(ap.x, ap.y, Math.min(sz.w, sz.h) * 0.085); al.endFill(); al.blendMode = PIXI.BLEND_MODES.ADD; P.propC.addChild(al); P.live.alcohol = al; }
      if (S.app.dressing) { var dr = new PIXI.Sprite(itemTexture('dressing')); dr.anchor.set(.5); dr.width = dr.height = Math.min(sz.w, sz.h) * 0.2; dr.position.set(ap.x + sz.w * 0.08, ap.y + sz.h * 0.02); P.propC.addChild(dr); P.live.dressing = dr; }
    }
    var v = step.variant || '';
    if (step.type === 'angle') {
      var hubCol = step.mode === 'im' ? '#f4a340' : step.mode === 'id' ? '#e5556e' : step.mode === 'sc' ? '#4a90d9' : step.mode === 'cath' ? '#f4a340' : '#5bb98c';
      window.__s3dHubCol = hubCol;
      var skin = new PIXI.Graphics(); skin.beginFill(0xf7d8cf, 0.32); skin.drawEllipse(ap.x, ap.y, Math.min(sz.w, sz.h) * 0.13, Math.min(sz.w, sz.h) * 0.055); skin.endFill(); P.propC.addChild(skin);
      var syr = new PIXI.Sprite(propTexture('syrup')); syr.anchor.set(0.025, 0.5); syr.position.set(ap.x, ap.y); var sw3 = Math.min(sz.w, sz.h) * 0.5; syr.width = sw3; syr.height = sw3 * 110 / 280; P.propC.addChild(syr); P.live.tool = syr;
    } else if (step.type === 'slider' && step.variant === 'bed') {
      var bg2 = pixiBg('bed_fowler', 'cover', 0, 0xffffff); P.bgC.addChild(bg2); bg2.alpha = 0; P.live.bg2 = bg2;
      var bed = new PIXI.Sprite(propTexture('bed')); bed.anchor.set(.5); var bw = Math.min(sz.w * 0.82, sz.h * 0.68); bed.width = bw; bed.height = bw * 170 / 320; var bp = uvPx(.5, .66); bed.position.set(bp.x, bp.y); P.propC.addChild(bed); P.live.bed = bed;
    } else if (isDripRateStep(step)) {
      var drip = new PIXI.Sprite(propTexture('drip')); drip.anchor.set(.5); var dh2 = Math.min(sz.h * 0.56, sz.w * 1.05); drip.height = dh2; drip.width = dh2 * 190 / 360; var dp2 = uvPx(.52, .52); drip.position.set(dp2.x, dp2.y); P.propC.addChild(drip); P.live.dripSet = drip;
      var clamp = new PIXI.Sprite(propTexture('clamp')); clamp.anchor.set(.5); clamp.width = 46; clamp.height = 62; clamp.position.set(drip.x - drip.width * 0.02, drip.y + drip.height * 0.08); P.propC.addChild(clamp); P.live.clamp = clamp;
      P.live.chamber = { x: drip.x, top: drip.y - drip.height * 0.13, bot: drip.y + drip.height * 0.17, w: drip.width * 0.2 };
      P.live.drops = []; P.dripAcc = 0; P.dripTimes = [];
    } else if (step.type === 'slider') {
      var key = ({ gauge: 'gauge', dial: 'gauge', flow: 'flow', drip: 'drip', syringe: 'syrup', timer: 'gauge', ph: 'clamp', ruler: 'clamp' })[v] || 'gauge';
      var sp = new PIXI.Sprite(propTexture(key)); sp.anchor.set(.5); var base = Math.min(sz.w, sz.h) * 0.32; sp.height = base * (key === 'flow' ? 1.5 : key === 'drip' ? 1.6 : key === 'syrup' ? 0.6 : 1); sp.width = sp.height * (({ gauge: 1, flow: 0.55, drip: 0.53, syrup: 2.5 })[key] || 1); var pp0 = uvPx(.55, .5); sp.position.set(pp0.x, pp0.y); P.propC.addChild(sp); P.live.tool = sp; P.live.toolKey = key;
      if (key === 'gauge') { var nd = new PIXI.Sprite(propTexture('needle')); nd.anchor.set(0.06, 0.5); var nw = base * 0.5; nd.width = nw; nd.height = base * 0.055; nd.position.set(sp.x, sp.y); P.propC.addChild(nd); P.live.needle = nd; }
      if (key === 'syrup') { P.live.liqMask = sp; }
    } else if (step.type === 'hold') {
      var hk = ({ o2: 'flow', drip: 'drip', suction: 'suction', balloon: 'balloon', drain: 'drain', tube: 'tube' })[v] || 'o2ring';
      var ht = new PIXI.Sprite(propTexture(hk)); ht.anchor.set(.5); var hs = Math.min(sz.w, sz.h) * 0.3; ht.height = hs * (hk === 'drip' ? 1.9 : hk === 'flow' ? 1.8 : 1); ht.width = hs * (({ flow: 0.55, drip: 0.53, suction: 2, tube: 1.8 })[hk] || 1); ht.position.set(ap.x, ap.y); P.propC.addChild(ht); P.live.tool = ht;
    } else if (step.type === 'vitals_thermo') {
      var th = new PIXI.Sprite(itemTexture('thermometer')); th.anchor.set(.5); th.width = th.height = Math.min(sz.w, sz.h) * 0.34; th.position.set(ap.x, ap.y); P.propC.addChild(th); P.live.tool = th;
    } else if (step.type === 'gauge_bp') {
      var gb = new PIXI.Sprite(propTexture('gauge')); gb.anchor.set(.5); gb.width = gb.height = Math.min(sz.w, sz.h) * 0.36; gb.position.set(ap.x, ap.y); P.propC.addChild(gb);
      var nd2 = new PIXI.Sprite(propTexture('needle')); nd2.anchor.set(0.06, 0.5); nd2.width = Math.min(sz.w, sz.h) * 0.15; nd2.height = Math.min(sz.w, sz.h) * 0.02; nd2.position.set(ap.x, ap.y); P.propC.addChild(nd2); P.live.needle = nd2;
    } else if (step.type === 'disinfect') {
      var ring = new PIXI.Graphics(); ring.lineStyle(4, 0x7fe7ff, 0.75); ring.beginFill(0x7fe7ff, 0.08); ring.drawCircle(ap.x, ap.y, Math.min(sz.w, sz.h) * 0.27); ring.endFill(); P.propC.addChild(ring); P.live.disRing = ring;
      var pad = new PIXI.Sprite(itemTexture('swab')); pad.anchor.set(.5); pad.width = pad.height = Math.min(sz.w, sz.h) * 0.16; pad.position.set(ap.x, ap.y); P.propC.addChild(pad); P.live.tool = pad;
      var cov = new PIXI.Graphics(); cov.blendMode = PIXI.BLEND_MODES.ADD; P.propC.addChild(cov); P.live.disCov = cov; P.live.disR = Math.min(sz.w, sz.h) * 0.27;
    } else if (step.type === 'drape') {
      var sh2 = new PIXI.Sprite(propTexture('drape')); sh2.anchor.set(.5); sh2.width = sz.w * 0.42; sh2.height = sz.h * 0.34; sh2.position.set(ap.x, ap.y); sh2.alpha = 0.82; P.propC.addChild(sh2); P.live.drape = sh2;
    } else if (step.type === 'hold' && v === 'cpr') {
      // handled below
    }
    if (step.type === 'hold' && v === 'cpr') {
      var hands = new PIXI.Sprite(cprHandsTexture()); hands.anchor.set(.5, 0.62); var hw2 = Math.min(sz.w, sz.h) * 0.42; hands.width = hw2; hands.height = hw2 * 1.12; hands.position.set(ap.x, ap.y); P.propC.addChild(hands); P.live.hands = hands;
      var ringC = new PIXI.Graphics(); P.propC.addChild(ringC); P.live.cprRing = ringC;
      P.live.chestR = Math.min(sz.w, sz.h) * 0.2;
    }
    // 현재 단계 물품 미니 쟁반 (무대 왼쪽 아래)
    var list = S23.trayFor ? S23.trayFor(S.id, step, S.stepIdx, S.steps) : null;
    if (list && list.length) {
      var mt = new PIXI.Sprite(propTexture('tray')); mt.anchor.set(.5); var mw = Math.min(sz.w * 0.26, 150); mt.width = mw; mt.height = mw * 150 / 240; mt.position.set(sz.w * 0.17, sz.h * 0.86); mt.alpha = 0.92; P.propC.addChild(mt); P.live.miniTray = mt;
      list.forEach(function (it, i) { var sp2 = new PIXI.Sprite(itemTexture(itemKind(it[0]))); sp2.anchor.set(.5); sp2.width = sp2.height = mw * 0.36; sp2.position.set(mt.x - mw * 0.26 + i * mw * 0.26, mt.y - 3); P.propC.addChild(sp2); });
    }
  }
  function cprHandsTexture() {
    return ctex('cprhands', 220, 240, function (x, w, h) {
      x.clearRect(0, 0, w, h); ink(x, 4.5);
      var hand = function (dx, rot, fill) {
        x.save(); x.translate(110 + dx, 150); x.rotate(rot);
        x.fillStyle = fill; rr(x, -42, -64, 84, 118, 34); x.fill(); x.stroke();
        for (var f = 0; f < 4; f++) { x.fillStyle = fill; rr(x, -40 + f * 21, -118 + (f === 1 || f === 2 ? -8 : 0), 18, 70, 9); x.fill(); x.stroke(); }
        x.fillStyle = fill; rr(x, -64, -44, 22, 62, 11); x.fill(); x.stroke();
        x.fillStyle = 'rgba(255,255,255,.35)'; rr(x, -26, -50, 22, 80, 11); x.fill();
        x.restore();
      };
      hand(-14, -0.12, '#f4d2bc'); hand(14, 0.12, '#fbe0cd');
      ink(x, 4);
    });
  }
  function buildPixiHygiene() {
    var P = M.P; var sz = stageSize(); var hy = S.hyg; var imgName = HYG_CFG.image || 'handwash_hands';
    var hp = stageFromImgUV(0.56, 0.6, imgName); var hc = uvPx(hp.u, hp.v);
    P.live.bubbles = [];
    for (var i = 0; i < 30; i++) {
      var b = new PIXI.Sprite(propTexture('bubble')); b.anchor.set(.5);
      var ang = i * 2.399, rr2 = Math.sqrt((i + .5) / 30);
      b.position.set(hc.x + Math.cos(ang) * rr2 * sz.w * 0.26, hc.y + Math.sin(ang) * rr2 * sz.h * 0.16);
      var bs = 14 + (i % 5) * 7; b.width = b.height = bs; b.visible = false; P.fxC.addChild(b); P.live.bubbles.push(b);
    }
    if (hy.method === 'gel') {
      var dpx = stageFromImgUV((HYG_CFG.dispenser || [0.885, 0.26])[0], (HYG_CFG.dispenser || [0.885, 0.26])[1], imgName); var dc = uvPx(dpx.u, dpx.v);
      var disp = new PIXI.Sprite(propTexture('dispenser')); disp.anchor.set(.5); var dw2 = sz.w * 0.16; disp.width = dw2; disp.height = dw2 * 170 / 120; disp.position.set(dc.x, dc.y); P.propC.addChild(disp); P.live.disp = disp; P.live.dispY = dc.y;
    } else {
      var fpx = stageFromImgUV((HYG_CFG.faucet || [0.49, 0.27])[0], (HYG_CFG.faucet || [0.49, 0.27])[1], imgName); var fc = uvPx(fpx.u, fpx.v);
      var fauc = new PIXI.Sprite(propTexture('faucet')); fauc.anchor.set(.5); var fw = sz.w * 0.24; fauc.width = fw; fauc.height = fw * 140 / 190; fauc.position.set(fc.x, fc.y); fauc.alpha = 0.0; P.propC.addChild(fauc);
      P.live.stream = [];
      for (var s2 = 0; s2 < 14; s2++) { var dr = new PIXI.Sprite(propTexture('drop')); dr.anchor.set(.5); dr.width = 12; dr.height = 16; dr.position.set(fc.x + Math.sin(s2 * 2.1) * 12, fc.y + (s2 * 16) % 110); dr.alpha = 0.85; dr.visible = false; P.fxC.addChild(dr); P.live.stream.push(dr); }
    }
  }

  /* ── Pixi 파티클·충격파 ── */
  function pixiBurst(kind, u, v, n, color) {
    var P = M.P; if (!P) return; var p = uvPx(u, v);
    var col = color || 0xbfefff; var sz = stageSize();
    for (var i = 0; i < n; i++) {
      var s = new PIXI.Sprite(propTexture('bubble')); s.anchor.set(.5); var sc = 8 + Math.random() * 12; s.width = s.height = sc; s.tint = col; s.alpha = 0.9;
      s.position.set(p.x, p.y); P.fxC.addChild(s);
      P.bursts.push({ s: s, vx: (Math.random() - .5) * sz.w * 0.9, vy: (Math.random() - .6) * sz.h * 0.7, life: 0, max: 0.5 + Math.random() * 0.4 });
    }
  }
  function pixiShock() {
    var P = M.P; if (!P) return; var ap = anchorPx();
    var g = new PIXI.Graphics(); g.position.set(ap.x, ap.y); P.fxC.addChild(g);
    P.tweens.push({ t: 0, dur: 0.45, fn: function (k) { g.clear(); g.lineStyle(5, 0x8fe9ff, 0.85 * (1 - k)); g.drawCircle(0, 0, Math.min(stageSize().w, stageSize().h) * (0.11 + k * 0.2)); }, done: function () { P.fxC.removeChild(g); g.destroy(); } });
  }

  /* ── Pixi 프레임 렌더 (60fps 루프) ── */
  function renderPixi(now, dt) {
    var P = M.P; if (!P) return; P.t += dt; var sz = stageSize(); var lv = P.live;
    P.par.x += (P.par.tx - P.par.x) * Math.min(1, dt * 5); P.par.y += (P.par.ty - P.par.y) * Math.min(1, dt * 5);
    var px = P.par.x, py = P.par.y;
    if (lv.bg) { lv.bg.position.x = sz.w / 2 - px * (S.hyg.open ? 6 : 12); lv.bg.position.y = sz.h / 2 + py * (S.hyg.open ? 4 : 8); }
    if (lv.bg2) lv.bg2.position.x = sz.w / 2 - px * 12;
    if (lv.bgCover) { lv.bgCover.position.x = sz.w / 2 - px * 8; lv.bgCover.position.y = sz.h / 2 + py * 6; }
    if (lv.sweep) { lv.sweep.position.set(sz.w * (0.5 + Math.sin(P.t * 0.45) * 0.38) - px * 20, sz.h * (0.36 + Math.cos(P.t * 0.33) * 0.14) + py * 12); lv.sweep.alpha = 0.13 + Math.sin(P.t * 0.9) * 0.05; }
    for (var i = P.tweens.length - 1; i >= 0; i--) { var tw = P.tweens[i]; tw.t += dt; var k = Math.min(1, tw.t / tw.dur); try { tw.fn(k); } catch (e) {} if (k >= 1) { if (tw.done) try { tw.done(); } catch (e) {} P.tweens.splice(i, 1); } }
    for (var bi = P.bursts.length - 1; bi >= 0; bi--) { var b = P.bursts[bi]; b.life += dt; var kb = b.life / b.max; b.s.x += b.vx * dt; b.s.y += b.vy * dt; b.vy += sz.h * 0.9 * dt; b.s.alpha = Math.max(0, 0.9 * (1 - kb)); b.s.rotation += dt * 3; if (kb >= 1) { try { P.fxC.removeChild(b.s); b.s.destroy(); } catch (e) {} P.bursts.splice(bi, 1); } }
    // ── 준비 단계 ──
    if (S.phase === 'prep' && !S.hyg.open && P.prep) {
      var dragIdx = M.prepDrag ? M.prepDrag.idx : -1;
      P.prep.items.forEach(function (it) {
        var c = it.c; var tx = it.x, ty = it.y, tr = c.rotation, ts = it.state === 'tray' ? 0.62 : 1;
        if (it.idx === dragIdx && M.dragPos) { var dp = uvPx(M.dragPos.x, M.dragPos.y); tx = dp.x; ty = dp.y - 8; ts = 1.22; tr = 0.12; }
        else if (it.state === 'tray') { return; }
        else if (it.state === 'table') { ty += Math.sin(P.t * 2.1 + it.bob) * 3.5; tr = Math.sin(P.t * 1.3 + it.bob) * 0.05; }
        else if (it.state === 'tray') { tr = Math.sin(P.t * 1.1 + it.bob) * 0.07; ty += Math.sin(P.t * 1.6 + it.bob) * 1.5; }
        c.x += (tx - c.x) * Math.min(1, dt * 16); c.y += (ty - c.y) * Math.min(1, dt * 14);
        if (it.idx === dragIdx) { c.scale.set(c.scale.x + (ts - c.scale.x) * Math.min(1, dt * 14)); c.rotation = tr; }
      });
      if (lv.tray) lv.tray.y += ((lv.tray._y0 || (lv.tray._y0 = lv.tray.y)) - lv.tray.y) * 0.2 + Math.sin(P.t * 1.4) * 0.06;
      if (lv.trayGlow) { var hov = dragIdx >= 0 && M.dragPos && inTrayUV(M.dragPos); lv.trayGlow.alpha = hov ? 0.7 + Math.sin(P.t * 8) * 0.2 : 0.25; }
    }
    // ── 실행 단계 ──
    if (S.phase === 'run' && !S.hyg.open) {
      var st = curStep(); var g = S.gfx || {}; var land = sz.w > sz.h * 1.05;
      if (st && st.type === 'angle' && lv.tool) {
        var ang = (g.angle == null ? 45 : g.angle) * Math.PI / 180; var dep = (g.depth || 0) / 100;
        var baseRot = -0.5; // 텍스처 자체가 -0.5rad 기울어져 있음 → 0°=수평
        lv.tool.rotation = baseRot - ang; lv.tool.pivot.set(0.025 * lv.tool.width, 0.5 * lv.tool.height);
        lv.tool.position.set(lv.anchor.x - Math.cos(ang) * dep * sz.w * 0.09, lv.anchor.y + Math.sin(ang) * dep * sz.w * 0.09);
      }
      if (st && st.type === 'slider' && st.variant === 'bed') {
        var deg = clamp(g.sliderVal == null ? 0 : g.sliderVal, 0, 90);
        if (lv.bed) lv.bed.rotation = -deg * Math.PI / 180 * 0.55;
        if (lv.bg2) lv.bg2.alpha = clamp((deg - 15) / 45, 0, 1);
      }
      if (st && isDripRateStep(st) && lv.clamp) {
        var sv2 = g.sliderVal == null ? sliderInitial(st) : g.sliderVal; var ppR = clamp((sv2 - st.min) / Math.max(1e-6, st.max - st.min), 0, 1);
        lv.clamp.y = lv.clamp._y0 || (lv.clamp._y0 = lv.clamp.y); lv.clamp.y = lv.clamp._y0 + (0.5 - ppR) * lv.clamp.height * 0.55;
        var gtt = Math.max(1, +sv2 || 1); var interval = 60 / gtt; P.dripAcc = (P.dripAcc || 0) + dt; var guard = 0;
        while (P.dripAcc >= interval && guard++ < 8) {
          P.dripAcc -= interval; S.gfx.dropCount = (S.gfx.dropCount || 0) + 1; P.dripTimes.push(now); if (P.dripTimes.length > 6) P.dripTimes.shift();
          if (P.dripTimes.length >= 2) { var span = P.dripTimes[P.dripTimes.length - 1] - P.dripTimes[0]; S.gfx.measuredGtt = 60000 / (span / (P.dripTimes.length - 1)); }
          var c0 = lv.chamber; var dr0 = new PIXI.Sprite(propTexture('drop')); dr0.anchor.set(.5); dr0.width = c0.w * 0.5; dr0.height = c0.w * 0.62; dr0.position.set(c0.x, c0.top + c0.w * 0.18); P.fxC.addChild(dr0); P.drops.push({ s: dr0, v: 0, y: 0, yEnd: c0.bot - (c0.top + c0.w * 0.18) });
        }
        for (var di = P.drops.length - 1; di >= 0; di--) { var dd = P.drops[di]; dd.v += dt * sz.h * 0.9; dd.y += dd.v * dt; dd.s.y += dd.v * dt; if (dd.y >= dd.yEnd) { try { P.fxC.removeChild(dd.s); dd.s.destroy(); } catch (e) {} P.drops.splice(di, 1); } }
        if (P.dripHudT == null || P.t - P.dripHudT > 0.1) { P.dripHudT = P.t; syncDripDom(st); }
      }
      if (st && st.type === 'slider' && st.variant !== 'bed' && !isDripRateStep(st) && lv.tool) {
        var sv3 = g.sliderVal == null ? st.min : g.sliderVal; var p2 = clamp((sv3 - st.min) / Math.max(1e-6, st.max - st.min), 0, 1);
        if (lv.needle) lv.needle.rotation = -Math.PI * 0.75 + p2 * Math.PI * 1.5;
        if (lv.toolKey === 'flow') lv.tool.scale.y = lv.tool._sy || (lv.tool._sy = lv.tool.scale.y);
        lv.tool.scale.x = (lv.tool._sx || (lv.tool._sx = lv.tool.scale.x)) * (0.96 + Math.sin(P.t * 1.1) * 0.03);
      }
      if (st && st.type === 'hold' && lv.tool) {
        var val = g.val || 0; var p3 = clamp(val / Math.max(1e-6, st.scaleMax), 0, 1);
        var sy0 = lv.tool._sy || (lv.tool._sy = lv.tool.scale.y), sx0 = lv.tool._sx || (lv.tool._sx = lv.tool.scale.x);
        lv.tool.scale.set(sx0 * (1 + p3 * 0.06 + Math.sin(P.t * 14) * 0.015 * (g.holding ? 2 : 0.3)), sy0 * (1 + p3 * 0.12));
        lv.tool.rotation = Math.sin(P.t * 1.4) * 0.04;
      }
      if (st && st.type === 'vitals_thermo' && lv.tool) { lv.tool.rotation = 0.2 + Math.sin(P.t * 2) * 0.05; lv.tool.y = lv.anchor.y - (g.val || 0) * sz.h * 0.08; }
      if (st && st.type === 'gauge_bp' && lv.needle) { var p4 = g.phase === 'measuring' ? (g.bpP != null ? g.bpP : 220) : 0; lv.needle.rotation = -Math.PI * 0.75 + (p4 / 300) * Math.PI * 1.5; }
      if (st && st.type === 'disinfect' && lv.tool) {
        var pts = g.points || []; var lastP = pts[pts.length - 1];
        var R2 = lv.disR || sz.w * 0.2;
        if (lastP) { var tx3 = lv.anchor.x + (lastP.x - 0.5) * R2 * 2 / 0.42 * 0.16, ty3 = lv.anchor.y + (lastP.y - 0.5) * R2 * 2 / 0.42 * 0.16; lv.tool.x += (tx3 - lv.tool.x) * 0.3; lv.tool.y += (ty3 - lv.tool.y) * 0.3; }
        lv.tool.rotation = P.t * 2 + (g.cov || 0) * 4;
        if (lv.disCov) { lv.disCov.clear(); lv.disCov.lineStyle(Math.max(6, R2 * 0.12), 0x7fe7ff, 0.42); pts.slice(-140).forEach(function (pt) { if (pt.x < 0 || pt.x > 1 || pt.y < 0 || pt.y > 1) return; lv.disCov.beginFill(0x7fe7ff, 0.16); lv.disCov.drawCircle(lv.anchor.x + (pt.x - 0.5) * R2 * 2 / 0.42 * 0.16, lv.anchor.y + (pt.y - 0.5) * R2 * 2 / 0.42 * 0.16, R2 * 0.14); lv.disCov.endFill(); }); }
      }
      if (st && st.type === 'hold' && st.variant === 'cpr' && lv.hands) {
        if (P.pressPulse > 0) P.pressPulse = Math.max(0, P.pressPulse - dt * 4.2);
        lv.hands.y = lv.anchor.y + P.pressPulse * sz.h * 0.035; lv.hands.scale.y = (lv.hands._sy || (lv.hands._sy = lv.hands.scale.y)) * (1 - P.pressPulse * 0.04);
        if (lv.cprRing) { lv.cprRing.clear(); var pul = P.pressPulse; lv.cprRing.lineStyle(3 + pul * 5, 0x8fe9ff, 0.25 + pul * 0.6); lv.cprRing.drawCircle(lv.anchor.x, lv.anchor.y, (lv.chestR || sz.w * 0.2) * (1 + (1 - pul) * 0.3)); lv.cprRing.lineStyle(2, 0xffffff, 0.35); lv.cprRing.drawCircle(lv.anchor.x, lv.anchor.y, (lv.chestR || sz.w * 0.2) * 0.75); }
      }
      if (st && st.type === 'drape' && lv.drape) { lv.drape.rotation = Math.sin(P.t * 1.2) * 0.02; }
    }
    // ── 손위생 ──
    if (S.hyg.open) {
      var hy = S.hyg; var prog = hy.prog || 0; var rubbing = hy.phase === 'rub';
      if (lv.bubbles) lv.bubbles.forEach(function (bb, i) { bb.visible = (hy.phase === 'rub' || hy.phase === 'rinse') && ((i + 1) / lv.bubbles.length) <= Math.max(0.1, prog * 1.1); if (bb.visible) { bb.x += Math.cos(P.t * 2.2 + i * 1.7) * 0.5 + (rubbing ? Math.sin(P.t * 12 + i) * 1.6 : 0); bb.y += Math.sin(P.t * 2.8 + i * 1.3) * 0.45; bb.rotation += dt * 0.6; bb.alpha = 0.75 + Math.sin(P.t * 5 + i) * 0.2; } });
      if (lv.disp) { var pk = hy._pumpT ? Math.min(1, hy._pumpT / 0.06) : 0; lv.disp.y = (lv.dispY || lv.disp.y) + pk * 6; lv.disp.rotation = Math.sin(P.t * 2) * 0.03; }
      if (lv.stream) lv.stream.forEach(function (dr, i) { dr.visible = hy.method === 'soap' && (hy.phase === 'rinse' || hy.phase === 'rub'); if (dr.visible) { dr.y += dt * (160 + (i % 4) * 30); if (dr.y > sz.h * 0.62) dr.y = sz.h * 0.22; dr.alpha = hy.phase === 'rinse' ? 0.9 : 0.45; } });
    }
    if (S.phase === 'done' && lv.orb) { lv.orb.rotation = Math.sin(P.t * 1.3) * 0.08; lv.orb.y = uvPx(.5, .32).y + Math.sin(P.t * 2) * 5; }
    P.app.renderer.render(P.app.stage);
  }
  function pixiPickItem(uv) {
    if (!M.P || !M.P.prep) return null; var sz = stageSize(); var x = uv.u * sz.w, y = uv.v * sz.h; var best = null, bd = 1e9;
    M.P.prep.items.forEach(function (it) { if (it.state !== 'table') return; var sp = uvPx(it.slot ? it.slot.x : 0, it.slot ? it.slot.y : 0); });
    var L = M.layout || prepLayout(); var thresh = Math.max(34, Math.min(sz.w, sz.h) * 0.085);
    M.P.prep.items.forEach(function (it) { if (it.state !== 'table') return; var sl = L.slots[it.idx]; if (!sl) return; var sx = sl.x * sz.w, sy = sl.y * sz.h; var d = Math.hypot(x - sx, y - sy); if (d < bd) { bd = d; best = it.idx; } });
    return bd <= thresh ? best : null;
  }

  window.NS_SIM3D = {
    version: VERSION,
    mount: mount,
    unmount: unmount,
    active: function () { return !!M; },
    debugInfo: debugInfo,
    jump: function (i) { if (!S) return; S.phase = 'run'; S.stepIdx = clamp(+i || 0, 0, S.total - 1); stepEnter(S.stepIdx); S.msg = ''; S.msgKind = 'info'; refreshAll(true); },
    point: function (name) {
      // 테스트/자동화용 화면 좌표(viewport px) 안내
      if (!M) return null;
      var r = M.refs.stage.getBoundingClientRect();
      var uv = curAnchorUV(); var sz = stageSize();
      function P(u, v) { return { x: r.left + u * r.width, y: r.top + v * r.height, w: r.width, h: r.height }; }
      if (name === 'tray') { var L = prepLayout(); return P(L.tray.cx, L.tray.cy); }
      if (name === 'item') { var L2 = prepLayout(); return { slots: L2.slots.map(function (s) { return P(s.x, s.y); }), tray: P(L2.tray.cx, L2.tray.cy) }; }
      if (name === 'dis') { var mn = Math.min(sz.w, sz.h); var p = P(uv[0], uv[1]); return { x: p.x, y: p.y, r: mn * 0.27, w: r.width, h: r.height }; }
      if (name === 'disp') { var dp3 = stageFromImgUV((HYG_CFG.dispenser || [0.885, 0.26])[0], (HYG_CFG.dispenser || [0.885, 0.26])[1], HYG_CFG.image || 'handwash_hands'); return P(dp3.u, dp3.v); }
      if (name === 'hands') return P(0.5, 0.56);
      if (name === 'faucet') { var fp3 = stageFromImgUV((HYG_CFG.faucet || [0.49, 0.27])[0], (HYG_CFG.faucet || [0.49, 0.27])[1], HYG_CFG.image || 'handwash_hands'); return P(fp3.u, fp3.v); }
      if (name === 'hygRegions') {
        var regArr = HYG_CFG.regions || [];
        return regArr.map(function (zones) { var zz = zones[0]; var pp2 = stageFromImgUV(zz[0], zz[1], HYG_CFG.image || 'handwash_hands'); var q2 = P(pp2.u, pp2.v); q2.halfW = zz[2] * pp2.sw * r.width; q2.halfH = zz[3] * pp2.sh * r.height; return q2; });
      }
      if (name === 'hygRegion') { var rgi = arguments.length > 1 ? arguments[1] : 0; return this.point('hygRegions')[rgi]; }
      if (name === 'chest') return P(uv[0], uv[1]);
      if (name === 'tool') return P(uv[0], uv[1]);
      var q = P(uv[0], uv[1]); return q;
    },
    setSlider: function (v) { setSliderVal(v); },
    setAngle: function (a, d) { setAngle(a, d); },
    openHygiene: openHygiene,
    hygPump: hygPump,
    hygRub: hygRub,
    hygStepTap: hygStepTap,
    pickItem: pickPrepItem,
    prepDone: prepDone,
    dialogPick: dialogPick,
    selectOpt: chooseOpt,
    forceFallback: switchToFallback,
    engine: 'pixi-2d',
    pixiInfo: function () { var P = M && M.P; if (!P) return null; var prop = P.propC.children; return { propN: prop.length, bgN: P.bgC.children.length, fxN: P.fxC.children.length, first: prop.slice(0, 4).map(function (c) { return { t: c.constructor.name, x: Math.round(c.x), y: Math.round(c.y), w: Math.round(c.width), h: Math.round(c.height), a: c.alpha, vis: c.visible, kids: c.children ? c.children.length : 0 }; }), ts: (function(){ var c=prop[2]; if(!c||!c.children||!c.children[1]) return null; var t=c.children[1].texture; var bt=t.baseTexture; return {tw:t.width, th:t.height, valid:t.valid, btValid:bt.valid, bw:bt.width, bh:bt.height, res: bt.resource ? bt.resource.constructor.name : null, srcW: bt.resource && bt.resource.source ? (bt.resource.source.width||0) : 0, renderable: c.children[1].renderable, visible: c.children[1].visible, alpha: c.children[1].alpha, worldA: c.children[1].worldAlpha, isS: c.children[1].isSprite, texData: (function(){ try{ var cx=t.baseTexture.resource.source.getContext('2d'); var dd=cx.getImageData(0,0,140,140).data; var n=0; for(var i=3;i<dd.length;i+=4) if(dd[i]>10) n++; return n; }catch(e){ return String(e); } })() }; })(), renderer: [P.app.renderer.width, P.app.renderer.height, P.app.renderer.resolution], tool: (function(){ var t=P.live.tool; if(!t) return 'no tool'; var bt=t.texture && t.texture.baseTexture; var n=-1; try{ var cx=bt.resource.source.getContext('2d'); var dd=cx.getImageData(0,0,bt.width,bt.height).data; n=0; for(var i=3;i<dd.length;i+=4) if(dd[i]>10) n++; }catch(e){} return {x:Math.round(t.x), y:Math.round(t.y), w:Math.round(t.width), h:Math.round(t.height), rot:+(t.rotation||0).toFixed(2), a:t.alpha, worldA:t.worldAlpha, vis:t.visible, tex:[bt.width,bt.height,bt.valid,n], parent: t.parent===P.propC, propIdx: P.propC.getChildIndex(t) }; })(),
      px: (function(){ try { var ex=P.app.renderer.extract; var px=ex.pixels(P.app.stage); var n=0, red=0; for(var i=0;i<px.length;i+=4){ if(px[i]+px[i+1]+px[i+2]>30) n++; } return {n:n, len:px.length}; } catch(e){ return String(e); } })(), tree: (function(){ var st=P.app.stage; return { stN: st.children.length, rootN: P.root.children.length, propParentRoot: P.propC.parent===P.root, rootParentStage: P.root.parent===st, propZ: P.propC.zIndex, propVis: P.propC.visible, propA: P.propC.worldAlpha, rootA: P.root.worldAlpha, stageBg: !!st.background, canvasSame: P.app.view===M.refs.canvas, canvasInDom: document.body.contains(P.app.view), refCanvasInDom: document.body.contains(M.refs.canvas) }; })() }; }
  };
})();
