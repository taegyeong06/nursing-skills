/* Rnloom v1.1.2 — 현직 간호사 실무 페이지(#/nurse)
   구성: 대시보드 4종 도구
     1) 💉 투약 속도·용량 계산기 (gtt/min · mL/hr · 소아 mg/kg/day · 고위험 약물 mcg/kg/min ↔ mL/hr)
     2) 📋 3교대 근무표(D/E/N/OFF) & 야간·휴일·연장 수당 계산기
     3) 📝 인수인계(SBAR) 메모 & 병동 루틴 체크리스트
     4) 💊 알약 사진·낱알 식별 검색 (사진 확대 미리보기 + 색상·모양·분할선·각인 필터 + 공식 사이트 연결)
   데이터는 localStorage(ns.nurse.*)에 저장되고 profiles.study_data로 자동 동기화됩니다. */
(function () {
  'use strict';

  var esc = function (v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function num(v, d) { var n = parseFloat(v); return isFinite(n) ? n : (d || 0); }
  function fmtNum(n, dec) {
    if (!isFinite(n)) return '–';
    var p = Math.pow(10, dec == null ? 1 : dec);
    var v = Math.round(n * p) / p;
    return v.toLocaleString('en-US', { maximumFractionDigits: dec == null ? 1 : dec });
  }
  function fmtWon(n) { return Math.round(isFinite(n) ? n : 0).toLocaleString('ko-KR') + '원'; }
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function curMonthStr() { var d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1); }

  function lsGet(k, def) { try { var raw = localStorage.getItem('ns.' + k); return raw === null ? def : JSON.parse(raw); } catch (e) { return def; } }
  function lsSet(k, v) {
    try { localStorage.setItem('ns.' + k, JSON.stringify(v)); } catch (e) {}
    try { if (window.NS_AUTH && NS_AUTH.scheduleSync) NS_AUTH.scheduleSync(); } catch (e) {}
  }

  var toast = function (msg) {
    if (window.NS_FOOTER && NS_FOOTER.showToast) NS_FOOTER.showToast(msg);
    else { try { console.log(msg); } catch (e) {} }
  };

  var st = {
    calc: {
      vol: '500', dur: '8', durUnit: 'hr', drop: '20',
      rate: '125', drop2: '20',
      kg: '15', dose: '30', freq: '3', conc: '',
      drug: 'dopamine',
      hrAmt: '400', hrAmtUnit: 'mg', hrDil: '250', hrWt: '70', hrDose: '5', hrRate: '',
      hrLast: 'dose'
    },
    shiftMonth: curMonthStr(),
    shiftClearArm: '',
    sbar: { editId: null, name: '', room: '', s: '', b: '', a: '', r: '' },
    pill: { cat: 'all', color: 'all', shape: 'all', score: 'all', q: '', photo: '', zoom: 1, limit: 40, ai: { status: '', result: null, matched: null, error: '' }, live: { q: '', status: '', data: null, error: '' } },
    lastCopied: ''
  };

  /* ════════════════════════ 공통: 저장 데이터 ════════════════════════ */
  var STUDY_FIXED_V = { 'nurse.shift': 1, 'nurse.sbar': 1 };

  function readShift() {
    var o = lsGet('nurse.shift', null);
    if (!o || typeof o !== 'object' || Array.isArray(o)) o = {};
    if (!o.shifts || typeof o.shifts !== 'object' || Array.isArray(o.shifts)) o.shifts = {};
    var w = (o.wage && typeof o.wage === 'object') ? o.wage : {};
    o.wage = {
      hourly: w.hourly != null && isFinite(parseFloat(w.hourly)) ? parseFloat(w.hourly) : 12000,
      nightRate: w.nightRate != null && isFinite(parseFloat(w.nightRate)) ? parseFloat(w.nightRate) : 50,
      holidayRate: w.holidayRate != null && isFinite(parseFloat(w.holidayRate)) ? parseFloat(w.holidayRate) : 50,
      overtimeRate: w.overtimeRate != null && isFinite(parseFloat(w.overtimeRate)) ? parseFloat(w.overtimeRate) : 50,
      overtimeHours: w.overtimeHours != null && isFinite(parseFloat(w.overtimeHours)) ? parseFloat(w.overtimeHours) : 0
    };
    return o;
  }
  function saveShift(o) { o.updatedAt = Date.now(); lsSet('nurse.shift', o); return o; }

  function readSbar() {
    var o = lsGet('nurse.sbar', null);
    if (!o || typeof o !== 'object' || Array.isArray(o)) o = {};
    if (!Array.isArray(o.patients)) o.patients = [];
    if (!o.routine || typeof o.routine !== 'object' || Array.isArray(o.routine)) o.routine = {};
    return o;
  }
  function saveSbar(o) { o.updatedAt = Date.now(); lsSet('nurse.sbar', o); return o; }

  /* ════════════════════════ ① 투약 속도·용량 계산기 ════════════════════════ */
  var DRUGS = {
    dopamine: { name: 'Dopamine', amt: 400, unit: 'mg', dil: 250, doseUnit: 'mcg/kg/min', lo: 1, hi: 20, note: '저용량 1~3(신장·도파민성), 중용량 3~10(심근 수축), 고용량 >10(혈관수축) — 통상 400mg/250mL(1600 mcg/mL)' },
    norepinephrine: { name: 'Norepinephrine', amt: 4, unit: 'mg', dil: 250, doseUnit: 'mcg/kg/min', lo: 0.01, hi: 0.5, note: '통상 4mg/250mL(16 mcg/mL), 0.05~0.5 mcg/kg/min 범위에서 적정 — 고용량은 중심정맥 권장' },
    dobutamine: { name: 'Dobutamine', amt: 250, unit: 'mg', dil: 250, doseUnit: 'mcg/kg/min', lo: 2.5, hi: 20, note: '통상 250mg/250mL(1000 mcg/mL), 2.5~20 mcg/kg/min' },
    heparin: { name: 'Heparin', amt: 25000, unit: 'units', dil: 250, doseUnit: 'units/kg/hr', lo: 10, hi: 20, note: '통상 25,000 units/250mL(100 units/mL) — 체중 기준 18 units/kg/hr 시작 후 aPTT로 적정' },
    insulin: { name: 'Insulin (regular)', amt: 100, unit: 'units', dil: 100, doseUnit: 'units/kg/hr', lo: 0.05, hi: 0.1, note: '통상 regular insulin 100 units/100mL(1 unit/mL) — DKA 0.1 units/kg/hr, 저용량 0.05~0.1' }
  };
  function drugConc(drugKey, amt, unit, dil) {
    var d = DRUGS[drugKey];
    var a = num(amt, 0), v = num(dil, 0);
    if (!d || a <= 0 || v <= 0) return 0;
    if (d.unit === 'mg' && unit === 'mg') return a * 1000 / v; /* mcg/mL */
    return a / v; /* units/mL */
  }
  function calcConcText() {
    var c = st.calc;
    var d = DRUGS[c.drug]; if (!d) return '';
    var conc = drugConc(c.drug, c.hrAmt, c.hrAmtUnit, c.hrDil);
    if (!conc) return '농도 계산 불가 — 약물 양·희석량을 확인하세요';
    return d.unit === 'mg' ? ('농도 ' + fmtNum(conc, 2) + ' mcg/mL') : ('농도 ' + fmtNum(conc, 2) + ' units/mL');
  }
  function highRiskValues() {
    var c = st.calc, d = DRUGS[c.drug] || DRUGS.dopamine;
    var conc = drugConc(c.drug, c.hrAmt, c.hrAmtUnit, c.hrDil);
    var wt = num(c.hrWt, 0);
    var dose = num(c.hrDose, 0), rate = num(c.hrRate, 0);
    var res = { conc: conc, dose: dose, rate: rate, doseUnit: d.doseUnit, outOfRange: false };
    if (conc > 0 && wt > 0) {
      if (c.hrLast === 'rate' && rate > 0) {
        res.dose = d.unit === 'mg' ? (rate * conc / (wt * 60)) : (rate * conc / wt);
        res.doseOut = fmtNum(res.dose, 3);
        res.rateOut = fmtNum(rate, 1);
      } else {
        res.rate = d.unit === 'mg' ? (dose * wt * 60 / conc) : (dose * wt / conc);
        res.rateOut = fmtNum(res.rate, 1);
        res.doseOut = fmtNum(dose, 3);
      }
      res.outOfRange = res.dose < d.lo - 1e-9 || res.dose > d.hi + 1e-9;
    } else {
      res.doseOut = '–'; res.rateOut = '–';
    }
    return res;
  }
  function calcCardHTML() {
    var c = st.calc;
    function opt(v, cur, label) { return '<option value="' + v + '"' + (v === cur ? ' selected' : '') + '>' + label + '</option>'; }
    var rate = num(c.rate, 0), drop2 = num(c.drop2, 20);
    var vol = num(c.vol, 0), dur = num(c.dur, 0), drop = num(c.drop, 20);
    var durMin = c.durUnit === 'min' ? dur : dur * 60;
    var mlhr = durMin > 0 ? vol / (durMin / 60) : 0;
    var gtt = durMin > 0 ? vol * drop / durMin : 0;
    var rateGtt = rate * drop2 / 60;
    var kg = num(c.kg, 0), dose = num(c.dose, 0), freq = num(c.freq, 1), conc = num(c.conc, 0);
    var dayTotal = kg * dose, perDose = freq > 0 ? dayTotal / freq : 0, perMl = (conc > 0 && perDose > 0) ? perDose / conc : 0;
    var d = DRUGS[c.drug] || DRUGS.dopamine;
    var hr = highRiskValues();
    var drugOpts = [['dopamine', 'Dopamine (도파민)'], ['norepinephrine', 'Norepinephrine (노르에피네프린)'], ['dobutamine', 'Dobutamine (도부타민)'], ['heparin', 'Heparin (헤파린)'], ['insulin', 'Insulin (인슐린)']].map(function (x) { return opt(x[0], c.drug, x[1]); }).join('');

    return '<div class="nurse-tool-page" data-tool="calc">' +
      nurseToolHead('calc', '💉 투약 속도·용량 계산기', '수액 gtt/min · mL/hr · 소아 체중별 용량 · 고위험 약물 농도 환산') +
      '<section class="card ncard" id="ncalc-iv-card">' +
        '<div class="ncard-hd"><h3>💧 수액 속도 계산</h3><span class="tag">mL/hr · gtt/min</span></div>' +
        '<div class="ncalc-grid3">' +
          '<label class="nfield"><span>수액량 (mL)</span><input id="ncalc-vol" data-ncalc="vol" type="number" inputmode="decimal" min="0" step="1" value="' + esc(c.vol) + '"></label>' +
          '<label class="nfield"><span>주입 시간</span><span class="nfield-pair"><input id="ncalc-dur" data-ncalc="dur" type="number" inputmode="decimal" min="0" step="1" value="' + esc(c.dur) + '"><select id="ncalc-durunit" data-ncalc="durUnit" aria-label="시간 단위">' + opt('hr', c.durUnit, '시간') + opt('min', c.durUnit, '분') + '</select></span></label>' +
          '<label class="nfield"><span>점적계수 (gtt/mL)</span><select id="ncalc-drop" data-ncalc="drop" aria-label="점적계수">' + opt('20', c.drop, '20 · 성인 마크로') + opt('15', c.drop, '15 · 성인') + opt('60', c.drop, '60 · 소아·마이크로') + '</select></label>' +
        '</div>' +
        '<div class="ncalc-res" role="status" aria-live="polite">' +
          '<div class="ncalc-res-item"><span>시간당 속도</span><b id="ncalc-mlhr">' + fmtNum(mlhr, 1) + ' <small>mL/hr</small></b></div>' +
          '<div class="ncalc-res-item"><span>분당 방울</span><b id="ncalc-gtt">' + fmtNum(gtt, 1) + ' <small>gtt/min</small></b></div>' +
        '</div>' +
        '<p class="ncalc-formula">계산식: mL/hr = 수액량 ÷ 시간(h) · gtt/min = 수액량 × 점적계수 ÷ 시간(분)</p>' +
      '</section>' +
      '<section class="card ncard" id="ncalc-rate-card">' +
        '<div class="ncard-hd"><h3>🔁 mL/hr → gtt/min 변환</h3><span class="tag">인퓨전 펌프 설정값</span></div>' +
        '<div class="ncalc-grid3">' +
          '<label class="nfield"><span>설정 속도 (mL/hr)</span><input id="ncalc-rate" data-ncalc="rate" type="number" inputmode="decimal" min="0" step="1" value="' + esc(c.rate) + '"></label>' +
          '<label class="nfield"><span>점적계수 (gtt/mL)</span><select id="ncalc-drop2" data-ncalc="drop2" aria-label="점적계수2">' + opt('20', c.drop2, '20 · 성인 마크로') + opt('15', c.drop2, '15 · 성인') + opt('60', c.drop2, '60 · 소아·마이크로') + '</select></label>' +
          '<div class="ncalc-res inline"><div class="ncalc-res-item"><span>분당 방울</span><b id="ncalc-rate-gtt">' + fmtNum(rateGtt, 1) + ' <small>gtt/min</small></b></div></div>' +
        '</div>' +
        '<p class="ncalc-formula">gtt/min = mL/hr × 점적계수 ÷ 60</p>' +
      '</section>' +
      '<section class="card ncard" id="ncalc-peds-card">' +
        '<div class="ncard-hd"><h3>🧒 소아 체중별 용량</h3><span class="tag">mg/kg/day</span></div>' +
        '<div class="ncalc-grid4">' +
          '<label class="nfield"><span>체중 (kg)</span><input id="ncalc-kg" data-ncalc="kg" type="number" inputmode="decimal" min="0" step="0.1" value="' + esc(c.kg) + '"></label>' +
          '<label class="nfield"><span>용량 (mg/kg/day)</span><input id="ncalc-dose" data-ncalc="dose" type="number" inputmode="decimal" min="0" step="0.1" value="' + esc(c.dose) + '"></label>' +
          '<label class="nfield"><span>횟수 (회/일)</span><select id="ncalc-freq" data-ncalc="freq" aria-label="투여 횟수">' + [1, 2, 3, 4, 5, 6].map(function (n) { return opt(String(n), c.freq, n + '회'); }).join('') + '</select></label>' +
          '<label class="nfield"><span>약물 농도 (mg/mL, 선택)</span><input id="ncalc-conc" data-ncalc="conc" type="number" inputmode="decimal" min="0" step="0.1" placeholder="예: 250" value="' + esc(c.conc) + '"></label>' +
        '</div>' +
        '<div class="ncalc-res" role="status" aria-live="polite">' +
          '<div class="ncalc-res-item"><span>1일 총용량</span><b id="ncalc-day">' + fmtNum(dayTotal, 1) + ' <small>mg/day</small></b></div>' +
          '<div class="ncalc-res-item"><span>1회 용량</span><b id="ncalc-per">' + fmtNum(perDose, 1) + ' <small>mg/회</small></b></div>' +
          '<div class="ncalc-res-item"><span>1회 투여량</span><b id="ncalc-perml">' + (conc > 0 ? fmtNum(perMl, 2) + ' <small>mL</small>' : '– <small>농도 입력 시</small>') + '</b></div>' +
        '</div>' +
        '<p class="ncalc-formula">1일 총용량 = 체중 × mg/kg/day · 1회 용량 = 1일 총용량 ÷ 횟수 · 1회 mL = 1회 용량 ÷ 농도(mg/mL)</p>' +
      '</section>' +
      '<section class="card ncard" id="ncalc-highrisk-card">' +
        '<div class="ncard-hd"><h3>⚠️ 고위험 약물 프리셋</h3><span class="tag danger">mcg/kg/min ↔ mL/hr</span></div>' +
        '<label class="nfield"><span>약물 프리셋</span><select id="ncalc-drug" data-ncalc="drug" aria-label="고위험 약물 프리셋">' + drugOpts + '</select></label>' +
        '<div class="ncalc-grid4">' +
          '<label class="nfield"><span>약물 양 (' + esc(d.unit) + ')</span><input id="ncalc-hramt" data-ncalc="hrAmt" type="number" inputmode="decimal" min="0" step="any" value="' + esc(c.hrAmt) + '"></label>' +
          '<label class="nfield"><span>희석 총량 (mL)</span><input id="ncalc-hrdil" data-ncalc="hrDil" type="number" inputmode="decimal" min="0" step="1" value="' + esc(c.hrDil) + '"></label>' +
          '<label class="nfield"><span>체중 (kg)</span><input id="ncalc-hrwt" data-ncalc="hrWt" type="number" inputmode="decimal" min="0" step="0.1" value="' + esc(c.hrWt) + '"></label>' +
          '<div class="nfield ncalc-conc-box"><span>농도</span><b id="ncalc-conc-show">' + esc(calcConcText()) + '</b></div>' +
        '</div>' +
        '<div class="ncalc-grid2">' +
          '<label class="nfield"><span>처방 용량 (' + esc(d.doseUnit) + ')</span><input id="ncalc-hrdose" data-ncalc="hrDose" type="number" inputmode="decimal" min="0" step="any" value="' + esc(c.hrDose) + '"></label>' +
          '<label class="nfield"><span>주입 속도 (mL/hr)</span><input id="ncalc-hrrate" data-ncalc="hrRate" type="number" inputmode="decimal" min="0" step="any" placeholder="자동 계산" value="' + esc(c.hrRate) + '"></label>' +
        '</div>' +
        '<div class="ncalc-res" role="status" aria-live="polite">' +
          '<div class="ncalc-res-item"><span>처방 용량</span><b id="ncalc-hr-doseout">' + esc(hr.doseOut) + ' <small>' + esc(d.doseUnit) + '</small></b></div>' +
          '<div class="ncalc-res-item"><span>펌프 설정</span><b id="ncalc-hr-rateout">' + esc(hr.rateOut) + ' <small>mL/hr</small></b></div>' +
        '</div>' +
        '<p class="ncalc-range" id="ncalc-range-note" data-range="' + (hr.outOfRange ? 'out' : 'ok') + '">' + esc(d.note) + (hr.outOfRange ? ' · ⚠️ 일반 권장 범위(' + d.lo + '~' + d.hi + ' ' + d.doseUnit + ')를 벗어났어요.' : ' · 일반 권장 범위 ' + d.lo + '~' + d.hi + ' ' + d.doseUnit) + '</p>' +
        '<p class="ncalc-warn">⚠️ 계산 결과는 참고용이에요. 투약 전 처방·병원 프로토콜을 확인하고 고위험 약물은 5R 및 동료 double check를 거치세요.</p>' +
      '</section>' +
    '</div>';
  }
  function calcOnly(sel) { return document.querySelector(sel); }
  function updateCalcDOM(changed) {
    var c = st.calc;
    var el;
    /* 수액 속도 */
    var vol = num(c.vol, 0), dur = num(c.dur, 0), drop = num(c.drop, 20);
    var durMin = c.durUnit === 'min' ? dur : dur * 60;
    var mlhr = durMin > 0 ? vol / (durMin / 60) : 0;
    var gtt = durMin > 0 ? vol * drop / durMin : 0;
    if ((el = document.getElementById('ncalc-mlhr'))) el.innerHTML = fmtNum(mlhr, 1) + ' <small>mL/hr</small>';
    if ((el = document.getElementById('ncalc-gtt'))) el.innerHTML = fmtNum(gtt, 1) + ' <small>gtt/min</small>';
    /* mL/hr → gtt */
    var rateGtt = num(c.rate, 0) * num(c.drop2, 20) / 60;
    if ((el = document.getElementById('ncalc-rate-gtt'))) el.innerHTML = fmtNum(rateGtt, 1) + ' <small>gtt/min</small>';
    /* 소아 */
    var kg = num(c.kg, 0), dose = num(c.dose, 0), freq = num(c.freq, 1), conc = num(c.conc, 0);
    var dayTotal = kg * dose, perDose = freq > 0 ? dayTotal / freq : 0, perMl = (conc > 0 && perDose > 0) ? perDose / conc : 0;
    if ((el = document.getElementById('ncalc-day'))) el.innerHTML = fmtNum(dayTotal, 1) + ' <small>mg/day</small>';
    if ((el = document.getElementById('ncalc-per'))) el.innerHTML = fmtNum(perDose, 1) + ' <small>mg/회</small>';
    if ((el = document.getElementById('ncalc-perml'))) el.innerHTML = conc > 0 ? (fmtNum(perMl, 2) + ' <small>mL</small>') : '– <small>농도 입력 시</small>';
    /* 고위험 약물 */
    var d = DRUGS[c.drug] || DRUGS.dopamine;
    var hr = highRiskValues();
    if ((el = document.getElementById('ncalc-conc-show'))) el.textContent = calcConcText();
    if ((el = document.getElementById('ncalc-hr-doseout'))) el.innerHTML = esc(hr.doseOut) + ' <small>' + esc(d.doseUnit) + '</small>';
    if ((el = document.getElementById('ncalc-hr-rateout'))) el.innerHTML = esc(hr.rateOut) + ' <small>mL/hr</small>';
    if ((el = document.getElementById('ncalc-range-note'))) {
      el.setAttribute('data-range', hr.outOfRange ? 'out' : 'ok');
      el.textContent = d.note + (hr.outOfRange ? ' · ⚠️ 일반 권장 범위(' + d.lo + '~' + d.hi + ' ' + d.doseUnit + ')를 벗어났어요.' : ' · 일반 권장 범위 ' + d.lo + '~' + d.hi + ' ' + d.doseUnit);
    }
    /* 양방향 필드: 사용자가 편집하지 않은 쪽은 계산값으로 동기화 */
    if (hr.conc > 0 && num(c.hrWt, 0) > 0) {
      var doseEl = document.getElementById('ncalc-hrdose'), rateEl = document.getElementById('ncalc-hrrate');
      if (c.hrLast === 'rate') {
        if (doseEl && changed !== 'doseEl') doseEl.value = String(Math.round(hr.dose * 1000) / 1000);
      } else {
        if (rateEl && changed !== 'rateEl') rateEl.value = String(Math.round(hr.rate * 10) / 10);
      }
    }
    updateHighRiskUnitLabels();
  }
  function updateHighRiskUnitLabels() {
    var d = DRUGS[st.calc.drug] || DRUGS.dopamine;
    var lab = document.querySelector('#ncalc-highrisk-card label.nfield span small');
    var lbl = document.getElementById('ncalc-dose-label');
    if (lbl) lbl.textContent = '처방 용량 (' + d.doseUnit + ')';
  }

  /* ════════════════════════ ② 3교대 근무표 & 수당 ════════════════════════ */
  var SHIFTS = {
    D: { label: 'D', name: '데이', time: '07:00–15:00', hours: 8, night: 0 },
    E: { label: 'E', name: '이브닝', time: '15:00–23:00', hours: 8, night: 1 },
    N: { label: 'N', name: '나이트', time: '23:00–07:00', hours: 8, night: 7 },
    OFF: { label: 'OFF', name: '휴무', time: '', hours: 0, night: 0 }
  };
  var CYCLE = ['', 'D', 'E', 'N', 'OFF'];
  /* 대한민국 공휴일(일요일은 별도 계산) — 식약처·인사혁신처 공표 기준(2026~2027) */
  var HOLIDAYS = {
    '2026-01-01': '신정', '2026-02-16': '설날 연휴', '2026-02-17': '설날', '2026-02-18': '설날 연휴',
    '2026-03-01': '삼일절', '2026-03-02': '대체공휴일', '2026-05-05': '어린이날', '2026-05-24': '부처님오신날',
    '2026-05-25': '대체공휴일', '2026-06-06': '현충일', '2026-08-15': '광복절', '2026-08-17': '대체공휴일',
    '2026-09-24': '추석 연휴', '2026-09-25': '추석', '2026-09-26': '추석 연휴', '2026-10-03': '개천절',
    '2026-10-05': '대체공휴일', '2026-10-09': '한글날', '2026-12-25': '크리스마스',
    '2027-01-01': '신정', '2027-02-06': '설날 연휴', '2027-02-07': '설날', '2027-02-08': '설날 연휴',
    '2027-03-01': '삼일절', '2027-05-05': '어린이날', '2027-05-13': '부처님오신날', '2027-06-06': '현충일',
    '2027-08-15': '광복절', '2027-10-03': '개천절', '2027-10-09': '한글날', '2027-12-25': '크리스마스'
  };
  function isHolidayStr(ymd) {
    if (HOLIDAYS[ymd]) return HOLIDAYS[ymd];
    var p = ymd.split('-');
    var dt = new Date(+p[0], +p[1] - 1, +p[2]);
    if (dt.getDay() === 0) return '일요일';
    return '';
  }
  function readShiftAsOf(month) {
    var o = readShift();
    if (month && o.month && o.month !== month) { /* 월 이동 시 그 달 데이터 유지 */ }
    return o;
  }
  function shiftSummary(month) {
    var o = readShift();
    var w = o.wage;
    var pre = month + '-';
    var counts = { D: 0, E: 0, N: 0, OFF: 0, work: 0, nightHours: 0, holidayHours: 0 };
    Object.keys(o.shifts).forEach(function (d) {
      if (d.indexOf(pre) !== 0) return;
      var sv = o.shifts[d];
      if (!SHIFTS[sv] || sv === 'OFF') { if (sv === 'OFF') counts.OFF++; return; }
      counts[sv]++; counts.work++;
      counts.nightHours += SHIFTS[sv].night;
      if (isHolidayStr(d)) counts.holidayHours += SHIFTS[sv].hours;
    });
    var totalHours = counts.work * 8;
    var base = totalHours * w.hourly;
    var night = counts.nightHours * w.hourly * w.nightRate / 100;
    var holiday = counts.holidayHours * w.hourly * w.holidayRate / 100;
    var overtime = (w.overtimeHours || 0) * w.hourly * w.overtimeRate / 100;
    return {
      month: month, counts: counts, totalHours: totalHours, nightHours: counts.nightHours, holidayHours: counts.holidayHours,
      overtimeHours: w.overtimeHours || 0, hourly: w.hourly, nightRate: w.nightRate, holidayRate: w.holidayRate, overtimeRate: w.overtimeRate,
      base: base, nightPay: night, holidayPay: holiday, overtimePay: overtime, total: base + night + holiday + overtime
    };
  }
  function shiftSummaryHTML(s) {
    var c = s.counts;
    return '<div class="nshift-sum" id="nshift-summary" role="status" aria-live="polite">' +
      '<div class="nshift-sum-top"><div><span>예상 급여 합계</span><b id="nshift-total">' + fmtWon(s.total) + '</b></div><div class="nshift-sum-counts"><span>D <b>' + c.D + '</b></span><span>E <b>' + c.E + '</b></span><span>N <b>' + c.N + '</b></span><span>OFF <b>' + c.OFF + '</b></span></div></div>' +
      '<dl class="nshift-sum-list">' +
        '<div><dt>근무 시간</dt><dd id="nshift-hours">' + fmtNum(s.totalHours, 1) + '시간 (' + c.work + '일)</dd></div>' +
        '<div><dt>기본급</dt><dd id="nshift-base">' + fmtWon(s.base) + '</dd></div>' +
        '<div><dt>야간 수당 <small>' + fmtNum(s.nightHours, 1) + 'h × ' + fmtNum(s.nightRate, 0) + '%</small></dt><dd id="nshift-night">' + fmtWon(s.nightPay) + '</dd></div>' +
        '<div><dt>휴일 수당 <small>' + fmtNum(s.holidayHours, 1) + 'h × ' + fmtNum(s.holidayRate, 0) + '%</small></dt><dd id="nshift-holiday">' + fmtWon(s.holidayPay) + '</dd></div>' +
        '<div><dt>연장 수당 <small>' + fmtNum(s.overtimeHours, 1) + 'h × ' + fmtNum(s.overtimeRate, 0) + '%</small></dt><dd id="nshift-overtime">' + fmtWon(s.overtimePay) + '</dd></div>' +
      '</dl>' +
    '</div>';
  }
  function monthLabel(ym) { var p = ym.split('-'); return p[0] + '년 ' + (+p[1]) + '월'; }
  function shiftCalendarHTML(ym) {
    var p = ym.split('-'), y = +p[0], m = +p[1];
    var first = new Date(y, m - 1, 1).getDay();
    var days = new Date(y, m, 0).getDate();
    var o = readShift();
    var today = todayStr();
    var heads = ['일', '월', '화', '수', '목', '금', '토'];
    var cells = '';
    for (var i = 0; i < first; i++) cells += '<span class="sh-blank" aria-hidden="true"></span>';
    for (var d = 1; d <= days; d++) {
      var ymd = ym + '-' + pad2(d);
      var hol = isHolidayStr(ymd);
      var sv = o.shifts[ymd] || '';
      var dt = new Date(y, m - 1, d);
      var dow = dt.getDay();
      var cls = 'sh-cell' + (sv ? ' has-' + sv : '') + (hol ? ' hol' : '') + (dow === 6 ? ' sat' : '') + (ymd === today ? ' today' : '');
      var aria = m + '월 ' + d + '일 ' + heads[dow] + (hol ? ' (' + hol + ')' : '') + ' · ' + (sv ? (SHIFTS[sv] ? SHIFTS[sv].name + ' ' + sv : sv) : '미입력');
      cells += '<button type="button" class="' + cls + '" data-act="shift-cycle" data-date="' + ymd + '" data-shift="' + sv + '" id="sh-' + ymd + '" aria-label="' + esc(aria) + '"><span class="sh-d">' + d + '</span>' + (hol ? '<span class="sh-hol">휴</span>' : '') + (sv ? '<span class="sh-badge sh-b-' + sv + '">' + sv + '</span>' : '<span class="sh-badge sh-b-none">·</span>') + '</button>';
    }
    return '<div class="sh-cal" role="group" aria-label="' + esc(monthLabel(ym)) + ' 근무 달력">' +
      '<div class="sh-grid sh-head">' + heads.map(function (h, i) { return '<span class="' + (i === 0 ? 'sun' : i === 6 ? 'sat' : '') + '">' + h + '</span>'; }).join('') + '</div>' +
      '<div class="sh-grid" id="nshift-grid">' + cells + '</div></div>';
  }
  function shiftLegendHTML() {
    return '<div class="sh-legend" aria-label="근무 코드 안내">' +
      '<span class="sh-leg"><b class="sh-badge sh-b-D">D</b> 데이 07–15</span>' +
      '<span class="sh-leg"><b class="sh-badge sh-b-E">E</b> 이브닝 15–23</span>' +
      '<span class="sh-leg"><b class="sh-badge sh-b-N">N</b> 나이트 23–07</span>' +
      '<span class="sh-leg"><b class="sh-badge sh-b-OFF">OFF</b> 휴무</span>' +
    '</div>' +
    '<p class="sh-guide">달력 셀을 누를 때마다 <b>D → E → N → OFF → 지움</b> 순서로 바뀌어요. 일요일·공휴일은 <b>휴</b> 표시가 붙어 휴일 수당에 반영됩니다.</p>';
  }
  function shiftCardHTML() {
    var ym = st.shiftMonth;
    var o = readShift();
    var w = o.wage;
    var s = shiftSummary(ym);
    var arm = st.shiftClearArm === ym;
    return '<div class="nurse-tool-page" data-tool="shift">' +
      nurseToolHead('shift', '📋 3교대 근무표 & 수당 계산기', 'D/E/N/OFF 달력 입력 · 야간·휴일·연장 수당 자동 계산') +
      '<section class="card ncard nshift-month-card">' +
        '<div class="nshift-month-nav">' +
          '<button type="button" class="icon-btn" data-act="shift-month" data-dir="-1" id="nshift-prev" aria-label="이전 달">‹</button>' +
          '<b class="nshift-month" id="nshift-month-label">' + esc(monthLabel(ym)) + '</b>' +
          '<button type="button" class="icon-btn" data-act="shift-month" data-dir="1" id="nshift-next" aria-label="다음 달">›</button>' +
          '<button type="button" class="btn sm ghost nshift-clear' + (arm ? ' armed' : '') + '" data-act="shift-clear" id="nshift-clear">' + (arm ? '한 번 더 누르면 지워요' : '이 달 비우기') + '</button>' +
        '</div>' +
        shiftCalendarHTML(ym) + shiftLegendHTML() +
      '</section>' +
      '<section class="card ncard" id="nshift-wage-card">' +
        '<div class="ncard-hd"><h3>💰 수당 기준 입력</h3><span class="tag">통상시급 · 가산율</span></div>' +
        '<div class="ncalc-grid3">' +
          '<label class="nfield"><span>통상시급 (원/시간)</span><input id="nshift-hourly" data-nshift="hourly" type="number" inputmode="numeric" min="0" step="100" value="' + esc(w.hourly) + '"></label>' +
          '<label class="nfield"><span>야간 가산율 (%)</span><input id="nshift-nightrate" data-nshift="nightRate" type="number" inputmode="decimal" min="0" step="1" value="' + esc(w.nightRate) + '"></label>' +
          '<label class="nfield"><span>휴일 가산율 (%)</span><input id="nshift-holidayrate" data-nshift="holidayRate" type="number" inputmode="decimal" min="0" step="1" value="' + esc(w.holidayRate) + '"></label>' +
          '<label class="nfield"><span>연장 가산율 (%)</span><input id="nshift-overtimerate" data-nshift="overtimeRate" type="number" inputmode="decimal" min="0" step="1" value="' + esc(w.overtimeRate) + '"></label>' +
          '<label class="nfield"><span>이번 달 연장 근로 (시간)</span><input id="nshift-othours" data-nshift="overtimeHours" type="number" inputmode="decimal" min="0" step="0.5" value="' + esc(w.overtimeHours) + '"></label>' +
        '</div>' +
        shiftSummaryHTML(s) +
        '<p class="ncalc-warn">야간 인정 시간은 E 1시간(22–23시)·N 7시간(23–06시) 기준이에요. 병원 취업규칙·근로계약·각종 수당 규정에 따라 달라질 수 있으니 참고용으로 사용해 주세요.</p>' +
      '</section>' +
    '</div>';
  }
  function updateShiftSummaryDOM() {
    var s = shiftSummary(st.shiftMonth);
    var el = document.getElementById('nshift-summary');
    if (el) { el.outerHTML = shiftSummaryHTML(s); }
  }

  /* ════════════════════════ ③ SBAR 인수인계 + 루틴 체크리스트 ════════════════════════ */
  var ROUTINE = [
    { id: 'on-1', cat: '출근', t: '사물함·유니폼·신분증 확인' },
    { id: 'on-2', cat: '출근', t: '손위생 후 병동 물품·기기 위치 확인' },
    { id: 'on-3', cat: '출근', t: '담당 병동·환자 명단 확인' },
    { id: 'on-4', cat: '출근', t: '출근 전 인계 노트·알림 확인' },
    { id: 'hd-1', cat: '인수인계', t: '전근무자에게 환자별 인계 듣기' },
    { id: 'hd-2', cat: '인수인계', t: '검사·수술·시술·금식 일정 확인' },
    { id: 'hd-3', cat: '인수인계', t: '고위험 약물·수액·인공호흡기 환자 확인' },
    { id: 'hd-4', cat: '인수인계', t: '낙상·욕창·억제대 등 위험 환자 확인' },
    { id: 'med-1', cat: '투약', t: '투약카드 5R(대상자·약·용량·경로·시간) 확인' },
    { id: 'med-2', cat: '투약', t: '고위험 약물·인슐린·헤파린 double check' },
    { id: 'med-3', cat: '투약', t: 'PRN·응급 약물·수액 펌프 설정 확인' },
    { id: 'med-4', cat: '투약', t: '투약 후 기록·부작용 모니터링' },
    { id: 'off-1', cat: '퇴근', t: '미완료 업무·잔여 검사 다음 근무자에게 인계' },
    { id: 'off-2', cat: '퇴근', t: '특이사항·투약 추적 SBAR로 정리' },
    { id: 'off-3', cat: '퇴근', t: '사용 물품·기기 정리·충전' },
    { id: 'off-4', cat: '퇴근', t: '퇴근 전 손위생·유니폼 정리' }
  ];
  function routineHTML(data) {
    var done = ROUTINE.filter(function (r) { return !!data.routine[r.id]; }).length;
    var pct = Math.round(done / ROUTINE.length * 100);
    var cats = ['출근', '인수인계', '투약', '퇴근'];
    var groups = cats.map(function (cat) {
      var items = ROUTINE.filter(function (r) { return r.cat === cat; });
      return '<div class="routine-group"><h4>' + cat + '</h4><div class="routine-items">' + items.map(function (r) {
        var on = !!data.routine[r.id];
        return '<button type="button" class="routine-item' + (on ? ' on' : '') + '" role="checkbox" aria-checked="' + on + '" data-act="routine-toggle" data-id="' + r.id + '" id="rt-' + r.id + '"><span class="rt-box" aria-hidden="true">' + (on ? '✓' : '') + '</span><span class="rt-tx">' + esc(r.t) + '</span></button>';
      }).join('') + '</div></div>';
    }).join('');
    return '<section class="card ncard" id="sbar-routine-card">' +
      '<div class="ncard-hd"><h3>✅ 병동 루틴 체크리스트</h3><span class="tag" id="routine-count">' + done + ' / ' + ROUTINE.length + '</span></div>' +
      '<div class="bar routine-bar"><i id="routine-bar" style="width:' + pct + '%"></i></div>' +
      groups +
      '<div class="routine-foot"><button type="button" class="btn sm ghost" data-act="routine-reset" id="routine-reset">다음 근무를 위해 모두 해제</button></div>' +
    '</section>';
  }
  function sbarText(r) {
    return '[SBAR 인수인계]\n환자: ' + (r.name || '').trim() + (r.room ? ' / ' + r.room.trim() : '') + '\n' +
      'S(상황): ' + (r.s || '').trim() + '\n' +
      'B(배경): ' + (r.b || '').trim() + '\n' +
      'A(사정): ' + (r.a || '').trim() + '\n' +
      'R(요청): ' + (r.r || '').trim();
  }
  function copyText(text, okMsg) {
    st.lastCopied = text;
    function done() { toast(okMsg || '클립보드에 복사했어요'); }
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.left = '-9999px';
        document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, ta.value.length);
        var OK = false; try { OK = document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
        if (OK) done(); else toast('복사가 막혔어요. 길게 눌러 직접 복사해 주세요');
      } catch (e) { toast('복사가 막혔어요. 길게 눌러 직접 복사해 주세요'); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else fallback();
  }
  function sbarCardHTML() {
    var data = readSbar();
    var ed = st.sbar;
    var list = data.patients.slice().sort(function (a, b) { return (b.upd || b.at || 0) - (a.upd || a.at || 0); });
    var listHTML = list.length ? list.map(function (p) {
      return '<article class="sbar-item' + (ed.editId === p.id ? ' editing' : '') + '" data-sbar-id="' + esc(p.id) + '">' +
        '<div class="sbar-item-hd"><b>' + esc(p.name || '환자') + (p.room ? ' <span class="sbar-room">' + esc(p.room) + '</span>' : '') + '</b><span class="sbar-when">' + esc(sbarTime(p.upd || p.at)) + '</span></div>' +
        '<dl class="sbar-dl">' +
          (p.s ? '<div><dt>S</dt><dd>' + esc(p.s) + '</dd></div>' : '') +
          (p.b ? '<div><dt>B</dt><dd>' + esc(p.b) + '</dd></div>' : '') +
          (p.a ? '<div><dt>A</dt><dd>' + esc(p.a) + '</dd></div>' : '') +
          (p.r ? '<div><dt>R</dt><dd>' + esc(p.r) + '</dd></div>' : '') +
        '</dl>' +
        '<div class="sbar-acts">' +
          '<button type="button" class="btn sm primary" data-act="sbar-copy" data-id="' + esc(p.id) + '">📋 원클릭 복사</button>' +
          '<button type="button" class="btn sm" data-act="sbar-edit" data-id="' + esc(p.id) + '">수정</button>' +
          '<button type="button" class="btn sm ghost" data-act="sbar-del" data-id="' + esc(p.id) + '">삭제</button>' +
        '</div>' +
      '</article>';
    }).join('') : '<p class="track-empty small muted" id="sbar-empty">저장된 인수인계 메모가 없어요. 아래에서 환자별 S·B·A·R를 적어 저장해 보세요.</p>';
    var editing = !!ed.editId;
    return '<section class="card ncard" id="sbar-list-card">' +
        '<div class="ncard-hd"><h3>📝 환자별 SBAR 메모</h3><span class="tag">' + list.length + '명 저장</span></div>' +
        '<div class="sbar-list" id="sbar-list">' + listHTML + '</div>' +
      '</section>' +
      '<section class="card ncard" id="sbar-edit-card">' +
        '<div class="ncard-hd"><h3>' + (editing ? '✏️ 인수인계 수정' : '➕ 새 인수인계 작성') + '</h3><span class="tag">S · B · A · R</span></div>' +
        '<div class="ncalc-grid2">' +
          '<label class="nfield"><span>환자 이름 / 호칭</span><input id="sbar-name" data-sbar="name" type="text" maxlength="30" autocomplete="off" placeholder="예: 홍길동" value="' + esc(ed.name) + '"></label>' +
          '<label class="nfield"><span>병동 · 병실 (선택)</span><input id="sbar-room" data-sbar="room" type="text" maxlength="30" autocomplete="off" placeholder="예: 32병동 302호" value="' + esc(ed.room) + '"></label>' +
        '</div>' +
        '<label class="nfield"><span><b>S</b>ituation · 상황</span><textarea id="sbar-s" data-sbar="s" rows="2" maxlength="400" placeholder="예: 302호 홍길동 님, 38.6℃ 발열과 수액 교체 필요">' + esc(ed.s) + '</textarea></label>' +
        '<label class="nfield"><span><b>B</b>ackground · 배경</span><textarea id="sbar-b" data-sbar="b" rows="2" maxlength="400" placeholder="예: 오전 9시 Cefazolin 정맥투약 예정, penicillin 알레르기 없음">' + esc(ed.b) + '</textarea></label>' +
        '<label class="nfield"><span><b>A</b>ssessment · 사정</span><textarea id="sbar-a" data-sbar="a" rows="2" maxlength="400" placeholder="예: BP 118/70, HR 92, SpO2 97%, 발열 지속">' + esc(ed.a) + '</textarea></label>' +
        '<label class="nfield"><span><b>R</b>ecommendation · 요청</span><textarea id="sbar-r" data-sbar="r" rows="2" maxlength="400" placeholder="예: 해열제 PRN 투여 후 재측정, 정맥로 확보 확인 부탁드려요">' + esc(ed.r) + '</textarea></label>' +
        '<p class="cm-msg err" id="sbar-msg" role="alert" hidden></p>' +
        '<div class="sbar-edit-acts"><button type="button" class="btn primary" data-act="sbar-save" id="sbar-save">' + (editing ? '수정 저장' : '저장') + '</button>' + (editing ? '<button type="button" class="btn ghost" data-act="sbar-new" id="sbar-new">새로 작성</button>' : '') + '</div>' +
      '</section>' + routineHTML(data);
  }
  function sbarTime(ms) {
    if (!ms) return '';
    var d = new Date(ms);
    return (d.getMonth() + 1) + '.' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function sbarCardHTMLWrap() {
    return '<div class="nurse-tool-page" data-tool="sbar">' +
      nurseToolHead('sbar', '📝 인수인계(SBAR) · 병동 루틴', '환자별 S·B·A·R 저장·원클릭 복사 · 출근/인수인계/투약/퇴근 체크리스트') +
      sbarCardHTML() +
    '</div>';
  }

  /* ════════════════════════ ④ 알약 사진·낱알 식별 검색 ════════════════════════ */
  /* 알약 DB는 pill-db.js(window.NS_PILL_DB)에서 불러옵니다 — 식약처 의약품안전나라 낱알식별 참고정보 기반 병동·외래·응급실 다빈도 경구약 */
  var PDB = window.NS_PILL_DB || null;
  var PILLS = (PDB && PDB.PILLS) ? PDB.PILLS : [];
  var PILL_CATEGORIES = (PDB && PDB.CATEGORIES) ? PDB.CATEGORIES : [{ key: 'all', label: '전체', ic: '💊' }];
  var PILL_COLORS = (PDB && PDB.COLORS) ? PDB.COLORS : [['all', '전체']];
  var PILL_COLOR_HEX = (PDB && PDB.COLOR_HEX) ? PDB.COLOR_HEX : { white: '#FFFFFF' };
  var PILL_COLOR_TX = (PDB && PDB.COLOR_LABEL) ? PDB.COLOR_LABEL : { white: '흰색' };
  var PILL_SHAPES = (PDB && PDB.SHAPES) ? PDB.SHAPES : [['all', '전체']];
  var PILL_SHAPE_TX = (PDB && PDB.SHAPE_LABEL) ? PDB.SHAPE_LABEL : {};
  var PILL_SCORES = (PDB && PDB.SCORES) ? PDB.SCORES : [['all', '전체'], ['yes', '분할선 있음'], ['no', '분할선 없음']];
  var PILL_CAT_LABEL = (PDB && PDB.CAT_LABEL) ? PDB.CAT_LABEL : {};

  function pillCatLabel(p) {
    var lab = PILL_CAT_LABEL[p.cat] || '';
    return lab ? (lab + (p.cls ? ' · ' + p.cls : '')) : (p.cls || '');
  }
  function pillShapeSVG(p, size) {
    var s = size || 44;
    var fill = PILL_COLOR_HEX[p.color] || '#ddd';
    var stroke = '#9aa6b2';
    var score = p.score ? '<line x1="' + (s / 2) + '" y1="8" x2="' + (s / 2) + '" y2="' + (s - 8) + '" stroke="' + stroke + '" stroke-width="1.6"></line>' : '';
    var body = '';
    if (p.shape === 'round') body = '<circle cx="' + s / 2 + '" cy="' + s / 2 + '" r="' + (s / 2 - 4) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.5"></circle>';
    else if (p.shape === 'oval') body = '<ellipse cx="' + s / 2 + '" cy="' + s / 2 + '" rx="' + (s / 2 - 3) + '" ry="' + (s / 2 - 10) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.5"></ellipse>';
    else if (p.shape === 'oblong') body = '<rect x="5" y="' + (s / 2 - 9) + '" width="' + (s - 10) + '" height="18" rx="9" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.5"></rect>';
    else if (p.shape === 'capsule') body = '<rect x="4" y="' + (s / 2 - 9) + '" width="' + (s - 8) + '" height="18" rx="9" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.5"></rect><line x1="' + (s / 2) + '" y1="' + (s / 2 - 9) + '" x2="' + (s / 2) + '" y2="' + (s / 2 + 9) + '" stroke="#E0B84C" stroke-width="2"></line>';
    else if (p.shape === 'octagon') body = '<polygon points="14,4 30,4 40,14 40,30 30,40 14,40 4,30 4,14" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.5"></polygon>';
    else if (p.shape === 'square') body = '<rect x="8" y="8" width="' + (s - 16) + '" height="' + (s - 16) + '" rx="4" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.5"></rect>';
    return '<svg class="pill-svg" viewBox="0 0 ' + s + ' ' + s + '" width="' + s + '" height="' + s + '" aria-hidden="true" focusable="false">' + body + score + '</svg>';
  }
  function pillHay(p) {
    return (p.name + ' ' + p.ing + ' ' + p.imprintF + ' ' + p.imprintB + ' ' + p.maker + ' ' + p.cls + ' ' + (PILL_CAT_LABEL[p.cat] || '') + ' ' +
      (PILL_SHAPE_TX[p.shape] || '') + ' ' + (PILL_COLOR_TX[p.color] || '') + ' ' + (p.effect || '') + ' ' + (p.caution || '') + ' ' + (p.timing || '') + ' ' + (p.note || '')).toLowerCase();
  }
  function normPillQ(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/밀리그람|밀리그램|마이크로그램|마이크로그람|그램|그람|mg|mcg/g, '')
      .replace(/[^0-9a-z가-힣]/g, '');
  }
  function filteredPills() {
    var f = st.pill;
    var q = String(f.q || '').trim().toLowerCase();
    var nq = normPillQ(q);
    return PILLS.filter(function (p) {
      if (f.cat && f.cat !== 'all' && p.cat !== f.cat) return false;
      if (f.color !== 'all' && p.color !== f.color) return false;
      if (f.shape !== 'all' && p.shape !== f.shape) return false;
      if (f.score === 'yes' && !p.score) return false;
      if (f.score === 'no' && p.score) return false;
      if (q && pillHay(p).indexOf(q) === -1) {
        /* 표기 차이 보정: '타이레놀정500밀리그람' ↔ '타이레놀정 500mg' 처럼 단위·공백만 다르면 일치로 간주 */
        if (!(nq && nq.length >= 2 && normPillQ(p.name).indexOf(nq) !== -1)) return false;
      }
      return true;
    });
  }
  function mfdsSearchUrl(name) {
    return 'https://nedrug.mfds.go.kr/searchDrug?itemName=' + encodeURIComponent(String(name || '').replace(/\s*\(.*$/, ''));
  }
  var PILL_PAGE = 40;
  function pillShownLimit() { return Math.max(PILL_PAGE, parseInt(st.pill.limit, 10) || PILL_PAGE); }
  function pillListHTML() {
    var list = filteredPills();
    if (!list.length) return '<div class="empty pill-empty" id="pill-empty"><b>조건에 맞는 낱알이 없어요</b><p>색상·모양·분할선·각인·계열을 바꿔 보거나, 위의 <b>🌐 식약처 · 인터넷 실시간 검색</b> 결과를 확인해 보세요.</p></div>';
    var lim = pillShownLimit();
    var shown = list.slice(0, lim);
    var html = shown.map(function (p) {
      var imp = (p.imprintF || '') + (p.imprintB ? ' / ' + p.imprintB : '');
      return '<article class="pill-item" data-pill-id="' + p.id + '" data-pill-cat="' + esc(p.cat || '') + '">' +
        '<div class="pill-thumb">' + pillShapeSVG(p, 46) + '</div>' +
        '<div class="pill-body">' +
          '<div class="pill-top"><b>' + esc(p.name) + '</b><span class="tag">' + esc(PILL_SHAPE_TX[p.shape] || '') + ' · ' + esc(PILL_COLOR_TX[p.color] || '') + '</span></div>' +
          '<p class="pill-ing">' + esc(p.ing) + ' · ' + esc(pillCatLabel(p)) + '</p>' +
          (p.effect ? '<p class="pill-effect"><b>효능</b> ' + esc(p.effect) + '</p>' : '') +
          (p.caution ? '<p class="pill-caution"><b>⚠ 간호 주의</b> ' + esc(p.caution) + '</p>' : '') +
          '<p class="pill-tags"><span class="pill-chip">각인 <b>' + esc(imp) + '</b></span><span class="pill-chip">' + (p.score ? '분할선 있음' : '분할선 없음') + '</span><span class="pill-chip">' + esc(p.size) + ' mm</span>' + (p.timing ? '<span class="pill-chip">복약 <b>' + esc(p.timing) + '</b></span>' : '') + '</p>' +
          '<p class="small muted pill-note">' + esc(p.maker) + ' · ' + esc(p.note) + '</p>' +
          '<div class="pill-actions">' +
            '<button type="button" class="btn sm ghost pill-copy" data-act="pill-copy" data-text="' + esc(imp) + '" aria-label="' + esc(p.name) + ' 각인 복사">각인 복사</button>' +
            '<a class="btn sm ghost pill-copy" href="' + esc(mfdsSearchUrl(p.name)) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(p.name) + ' 식약처 상세 검색">식약처 검색 ↗</a>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');
    if (list.length > shown.length) {
      html += '<div class="pill-more-wrap" id="pill-more-wrap"><button type="button" class="btn block pill-more" data-act="pill-more" id="pill-more">더 보기 · 다음 ' + Math.min(PILL_PAGE, list.length - shown.length) + '개 (표시 ' + shown.length + ' / ' + list.length + ')</button>' +
        '<p class="small muted pill-more-tx">한 번에 ' + PILL_PAGE + '개씩 가볍게 불러와요. 검색하면 DB 전체에서 바로 찾아요.</p></div>';
    }
    return html;
  }

  /* ── AI 판독(클라이언트): 사진 압축 → /api/pill-identify → DB 후보 매칭 ── */
  function pillApiUrl(path) {
    try {
      if (location.protocol === 'file:' || /github\.io$/i.test(location.hostname || '')) return 'https://rnloom.pages.dev' + path;
    } catch (e) {}
    return path;
  }
  function pillIdentifyUrl() { return pillApiUrl('/api/pill-identify'); }
  function pillSearchUrl() { return pillApiUrl('/api/pill-search'); }
  function compressPillImage(dataUrl, cb) {
    try {
      var img = new Image();
      img.onload = function () {
        try {
          var max = 1024;
          var w = img.naturalWidth || img.width || 0, h = img.naturalHeight || img.height || 0;
          if (!w || !h) { cb(null); return; }
          var sc = Math.min(1, max / Math.max(w, h));
          var cw = Math.max(1, Math.round(w * sc)), ch = Math.max(1, Math.round(h * sc));
          var cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
          var ctx = cv.getContext('2d');
          if (!ctx) { cb(null); return; }
          ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cw, ch);
          ctx.drawImage(img, 0, 0, cw, ch);
          var out = cv.toDataURL('image/jpeg', 0.84);
          cb({ dataUrl: out, width: cw, height: ch, bytes: Math.round(out.length * 3 / 4), origW: w, origH: h });
        } catch (e) { cb(null); }
      };
      img.onerror = function () { cb(null); };
      img.src = dataUrl;
    } catch (e) { cb(null); }
  }
  function normImp(s) { return String(s == null ? '' : s).toUpperCase().replace(/분할선|마크|십자|일자/g, '').replace(/[^A-Z0-9가-힣]/g, ''); }
  function normPillCore(s) {
    return normImp(s)
      .replace(/밀리그람|밀리그램|마이크로그람|마이크로그램|그람|그램/g, '')
      .replace(/MCG|MG|ML|IU|G/g, '');
  }
  function commonPrefix(a, b) {
    var n = 0, m = Math.min(a.length, b.length);
    while (n < m && a.charAt(n) === b.charAt(n)) n++;
    return n;
  }
  function matchPillCandidates(res) {
    var obs = (res && res.observed) || {};
    var cands = (res && Array.isArray(res.candidates)) ? res.candidates : [];
    var tokens = [];
    [obs.imprintFront, obs.imprintBack].concat(obs.imprints || []).forEach(function (x) { if (x && String(x).trim()) tokens.push(String(x).trim()); });
    var hasImp = tokens.some(function (t) { return normImp(t).length >= 2; });
    var scored = PILLS.map(function (p) {
      var sc = 0, reasons = [];
      var pImps = [normImp(p.imprintF), normImp(p.imprintB)].filter(Boolean);
      var impHit = 0;
      tokens.forEach(function (tok) {
        var n = normImp(tok);
        if (n.length < 2) return;
        pImps.forEach(function (pi) {
          if (!pi) return;
          if (pi === n || (n.length >= 3 && pi.indexOf(n) !== -1) || (pi.length >= 3 && n.indexOf(pi) !== -1)) impHit = Math.max(impHit, 55);
          else if (n.length >= 3 && pi.length >= 3 && (pi.indexOf(n.slice(0, 3)) !== -1 || n.indexOf(pi.slice(0, 3)) !== -1)) impHit = Math.max(impHit, 26);
        });
      });
      if (impHit) { sc += impHit; reasons.push(impHit >= 55 ? '각인 일치' : '각인 일부 일치'); }
      var candHit = 0;
      cands.forEach(function (c) {
        var nm = normPillCore(c && c.name), ig = normPillCore(c && c.ingredient);
        var pn = normPillCore(p.name), pi = normPillCore(p.ing);
        if (nm.length >= 2 && (pn.indexOf(nm) !== -1 || nm.indexOf(pn) !== -1)) candHit = Math.max(candHit, 42);
        else if (nm.length >= 4 && pn.length >= 4 && commonPrefix(pn, nm) >= 5) candHit = Math.max(candHit, 40);
        if (ig.length >= 2 && pi.length >= 2 && (pi.indexOf(ig) !== -1 || ig.indexOf(pi) !== -1)) candHit = Math.max(candHit, 30);
      });
      if (candHit) { sc += candHit; reasons.push('성분·제품명 유사'); }
      if (obs.color && obs.color === p.color) { sc += 10; reasons.push('색상 일치'); }
      if (obs.shape && obs.shape === p.shape) { sc += 8; reasons.push('모양 일치'); }
      if (obs.score === 'single' && p.score) { sc += 6; reasons.push('분할선 일치'); }
      else if (obs.score === 'cross' && p.score) { sc += 4; reasons.push('분할선 있음'); }
      else if (obs.score === 'none' && !p.score) { sc += 5; reasons.push('분할선 없음 일치'); }
      return { pill: p, score: sc, reasons: reasons, impHit: impHit, candHit: candHit };
    }).filter(function (x) {
      /* 억지 매칭 차단: 색·모양만 비슷한 전혀 다른 약은 후보로 띄우지 않는다 */
      if (hasImp) {
        if (x.impHit >= 55) return true;                     /* 각인 일치 또는 3자 이상 포함 일치 */
        if (x.impHit >= 26 && x.candHit >= 40) return true;   /* 부분 각인 + 제품명·성분까지 일치 */
        return false;
      }
      return x.candHit >= 40; /* 각인을 못 읽었을 때도 제품명·성분 일치만 허용 */
    });
    scored.sort(function (a, b) { return b.score - a.score || String(a.pill.name).localeCompare(String(b.pill.name)); });
    return scored.slice(0, 3).map(function (x) {
      var pct = Math.max(15, Math.min(98, Math.round(x.score * 100 / 121)));
      return { pill: x.pill, pct: pct, score: x.score, reasons: x.reasons };
    });
  }
  var AI_SCORE_TX = { none: '없음', single: '일자 분할선', cross: '십자·X자 분할선', unknown: '판독 불가' };
  var AI_FALLBACK_COLOR = { white: '흰색', yellow: '노랑', orange: '주황', pink: '분홍', red: '빨강', green: '초록', blue: '파랑', brown: '갈색', purple: '보라', gray: '회색', other: '기타', unknown: '판독 불가' };
  var AI_FALLBACK_SHAPE = { round: '원형', oval: '타원형', oblong: '장방형', capsule: '캡슐', octagon: '팔각형', square: '사각형', other: '기타', unknown: '판독 불가' };

  function pillAiResultHTML() {
    var ai = st.pill.ai || {};
    if (ai.status === 'loading') {
      return '<div class="pill-ai-loading" id="pill-ai-loading" role="status"><span class="pill-ai-spin" aria-hidden="true"></span><b>AI가 알약 사진을 분석하고 있어요…</b><span class="small muted">색·모양·분할선·각인을 읽고 식약처 의약품안전나라에서 실제 허가 의약품을 조회합니다 (보통 5~15초)</span></div>';
    }
    if (ai.status === 'error') {
      return '<div class="pill-ai-err" id="pill-ai-error" role="alert"><b>⚠ ' + esc(ai.error || '판독에 실패했어요.') + '</b><span class="small muted">밝은 곳에서 단색 배경 위에 알약을 정면으로 다시 찍어 보거나, 아래 공식 낱알검색을 이용해 주세요.</span></div>';
    }
    if (ai.status !== 'done' || !ai.result) {
      return '<p class="small muted pill-ai-hint" id="pill-ai-hint">사진을 올린 뒤 <b>🤖 AI 알약 자동 판독하기</b>를 누르면 관찰 특징을 읽어 <b>식약처 의약품안전나라의 실제 허가 의약품</b>과 내장 DB(' + PILLS.length + '종)에서 후보를 찾아 줘요.</p>';
    }
    var r = ai.result, obs = r.observed || {}, matched = ai.matched || [];
    var official = (r.official && Array.isArray(r.official.items)) ? r.official.items : [];
    var colorTx = AI_FALLBACK_COLOR[obs.color] || obs.color || '판독 불가';
    if (obs.colorNote) colorTx += ' · ' + obs.colorNote;
    var shapeTx = AI_FALLBACK_SHAPE[obs.shape] || obs.shape || '판독 불가';
    if (obs.shapeNote) shapeTx += ' · ' + obs.shapeNote;
    var impF = obs.imprintFront || '', impB = obs.imprintBack || '';
    var extra = (obs.imprints || []).filter(function (x) { return x && x !== impF && x !== impB; });
    var html = '<div class="pill-ai-result" id="pill-ai-result-body">' +
      '<div class="pill-ai-obs">' +
        '<div class="pill-ai-obs-hd"><b>🔬 AI가 읽은 관찰 특징</b><span class="tag">' + esc(r.model || 'Gemini') + '</span></div>' +
        '<div class="pill-ai-obs-grid">' +
          '<span class="pill-ai-obs-chip"><small>색상</small><b>' + esc(colorTx) + '</b></span>' +
          '<span class="pill-ai-obs-chip"><small>모양</small><b>' + esc(shapeTx) + '</b></span>' +
          '<span class="pill-ai-obs-chip"><small>분할선</small><b>' + esc(AI_SCORE_TX[obs.score] || obs.score || '판독 불가') + '</b></span>' +
          '<span class="pill-ai-obs-chip"><small>앞면 각인</small><b>' + esc(impF || '없음·판독불가') + '</b></span>' +
          '<span class="pill-ai-obs-chip"><small>뒷면 각인</small><b>' + esc(impB || '없음·판독불가') + '</b></span>' +
          (extra.length ? '<span class="pill-ai-obs-chip"><small>추가 각인</small><b>' + esc(extra.join(' / ')) + '</b></span>' : '') +
        '</div>' +
        (obs.description ? '<p class="pill-ai-desc">' + esc(obs.description) + '</p>' : '') +
        (r.isPill === false ? '<p class="pill-ai-warn">' + esc(r.message || '사진에서 알약을 명확히 확인하지 못했어요.') + '</p>' : '') +
      '</div>';
    if (official.length) {
      html += '<div class="pill-official" id="pill-official"><div class="pill-ai-obs-hd"><b>🏥 식약처 공식 낱알 정보 (실시간)</b><span class="tag">의약품안전나라</span></div>' +
        official.map(function (it, i) {
          var imps = [];
          if (it.imprintFront) imps.push('<span class="pill-chip">앞면 각인 <b>' + esc(it.imprintFront) + '</b></span>');
          if (it.imprintBack) imps.push('<span class="pill-chip">뒷면 각인 <b>' + esc(it.imprintBack) + '</b></span>');
          if (it.shape) imps.push('<span class="pill-chip">' + esc(it.shape) + '</span>');
          var matchedImp = it.matchScore >= 74;
          return '<article class="pill-official-item' + (i === 0 ? ' top' : '') + '" data-official-seq="' + esc(it.itemSeq || '') + '">' +
            '<div class="pill-ai-cand-hd"><span class="pill-ai-rank">🏥 식약처 공식 ' + (i + 1) + '</span>' + (matchedImp ? '<span class="pill-official-badge">각인 일치</span>' : '<span class="pill-official-badge soft">검색 결과</span>') + '</div>' +
            '<b class="pill-ai-cand-name">' + esc(it.name || '') + '</b>' +
            '<span class="pill-ai-cand-ing">' + esc(it.maker || '') + (it.ingredient ? ' · ' + (it.ingredientSource === 'ai' ? '성분(참고) ' : '성분 ') + esc(it.ingredient) : '') + '</span>' +
            (imps.length ? '<span class="pill-ai-cand-tags">' + imps.join('') + '</span>' : '') +
            (it.effect ? '<p class="pill-ai-line"><b>효능</b> ' + esc(it.effect) + '</p>' : '') +
            (it.usage ? '<p class="pill-ai-line"><b>용법</b> ' + esc(it.usage) + '</p>' : '') +
            (it.caution ? '<p class="pill-ai-line caution"><b>⚠ 주의</b> ' + esc(it.caution) + '</p>' : '') +
            (it.itemSeq ? '<div class="pill-ai-cand-actions"><a class="btn sm primary" href="' + esc(it.url || ('https://nedrug.mfds.go.kr/pbp/CCBBB01/getItemDetail?itemSeq=' + encodeURIComponent(it.itemSeq))) + '" target="_blank" rel="noopener noreferrer">식약처 상세 보기 ↗</a></div>' : '') +
          '</article>';
        }).join('') +
        '<p class="small muted pill-official-src">출처: ' + esc((r.official && r.official.sourceName) || '식품의약품안전처 의약품안전나라 의약품식별표시검색') + (r.official && r.official.sourceUrl ? ' · <a href="' + esc(r.official.sourceUrl) + '" target="_blank" rel="noopener noreferrer">식약처에서 더 보기 ↗</a>' : '') + '</p></div>';
    } else if (r.official && r.official.error) {
      html += '<p class="small muted pill-official-err">식약처 실시간 조회에 연결하지 못했어요. 내장 DB 대조 결과만 표시합니다.</p>';
    }
    if (matched.length) {
      html += '<div class="pill-ai-cands"><div class="pill-ai-obs-hd"><b>💾 내장 DB 일치 후보 TOP ' + matched.length + '</b><span class="small muted">각인·성분 일치만 표시</span></div>' +
        matched.map(function (m, i) {
          var p = m.pill;
          var imp = (p.imprintF || '') + (p.imprintB ? ' / ' + p.imprintB : '');
          return '<article class="pill-ai-cand' + (i === 0 ? ' top' : '') + '" data-ai-cand="' + p.id + '" data-rank="' + (i + 1) + '">' +
            '<div class="pill-ai-cand-hd"><span class="pill-ai-rank">' + (i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉') + ' TOP ' + (i + 1) + '</span>' +
              '<span class="pill-ai-pct" aria-label="일치도 ' + m.pct + '%"><b>' + m.pct + '%</b><i>일치도</i></span></div>' +
            '<div class="pill-ai-cand-main"><div class="pill-ai-cand-thumb">' + pillShapeSVG(p, 42) + '</div>' +
              '<div class="pill-ai-cand-tx"><b class="pill-ai-cand-name">' + esc(p.name) + '</b>' +
                '<span class="pill-ai-cand-ing">' + esc(p.ing) + ' · ' + esc(pillCatLabel(p)) + '</span>' +
                '<span class="pill-ai-cand-tags">' + m.reasons.map(function (x) { return '<span class="pill-chip">' + esc(x) + '</span>'; }).join('') +
                  '<span class="pill-chip">각인 <b>' + esc(imp) + '</b></span><span class="pill-chip">' + (p.score ? '분할선 있음' : '분할선 없음') + '</span></span>' +
              '</div></div>' +
            (p.effect ? '<p class="pill-ai-line"><b>효능</b> ' + esc(p.effect) + '</p>' : '') +
            (p.caution ? '<p class="pill-ai-line caution"><b>⚠ 간호 주의</b> ' + esc(p.caution) + '</p>' : '') +
            (p.timing ? '<p class="pill-ai-line"><b>복약 시점</b> ' + esc(p.timing) + '</p>' : '') +
            '<div class="pill-ai-cand-actions">' +
              '<button type="button" class="btn sm primary" data-act="pill-ai-pick" data-id="' + p.id + '">이 약으로 목록 필터</button>' +
              '<a class="btn sm ghost" href="' + esc(mfdsSearchUrl(p.name)) + '" target="_blank" rel="noopener noreferrer">식약처 상세 검색 ↗</a>' +
            '</div>' +
          '</article>';
        }).join('') + '</div>';
    } else {
      html += '<div class="pill-ai-nomatch"><b>' + (official.length ? '우리 DB(' + PILLS.length + '종)에서는 각인이 일치하는 약을 찾지 못했어요.' : '우리 DB(' + PILLS.length + '종)와 식약처 공식 검색에서 일치 후보를 찾지 못했어요.') + '</b>' +
        ((r.candidates && r.candidates.length) ? '<p class="small">AI 추정: ' + r.candidates.map(function (c) { return esc(c.name + (c.ingredient ? ' (' + c.ingredient + ')' : '')); }).join(' · ') + '</p>' : '') +
        '<p class="small muted">' + (official.length ? '위 식약처 공식 결과를 확인해 주세요.' : '아래 공식 낱알검색에서 각인·모양으로 확인해 주세요.') + '</p></div>';
    }
    html += '<p class="pill-ai-safety" id="pill-ai-safety">🤖 AI 판독은 <b>참고용</b>이에요. 같은 모양·색의 다른 약이 많으므로 <b>투약 전 약사 또는 식약처 의약품안전나라·약학정보원 낱알검색으로 최종 확인</b>하세요.</p>';
    if (r.rate) html += '<p class="small muted pill-ai-rate">오늘 남은 AI 판독 ' + esc(String(r.rate.remaining)) + ' / ' + esc(String(r.rate.limit)) + '회</p>';
    html += '</div>';
    return html;
  }
  function updatePillAiDOM() {
    var host = document.getElementById('pill-ai-result');
    if (host) host.innerHTML = pillAiResultHTML();
    var btn = document.getElementById('pill-ai-btn');
    if (btn) {
      var loading = st.pill.ai && st.pill.ai.status === 'loading';
      btn.disabled = !!loading;
      btn.classList.toggle('loading', !!loading);
      btn.innerHTML = loading ? '<span class="pill-ai-spin" aria-hidden="true"></span> AI 판독 중…' : '<span aria-hidden="true">🤖</span> AI 알약 자동 판독하기';
    }
  }
  function onPillAiClick() {
    if (!st.pill.photo) { toast('먼저 약 사진을 촬영하거나 업로드해 주세요'); return; }
    if (st.pill.ai && st.pill.ai.status === 'loading') return;
    st.pill.ai = { status: 'loading', result: null, matched: null, error: '' };
    updatePillAiDOM();
    compressPillImage(st.pill.photo, function (out) {
      if (!out) {
        st.pill.ai = { status: 'error', result: null, matched: null, error: '사진을 읽지 못했어요. 다른 사진으로 다시 시도해 주세요.' };
        updatePillAiDOM(); return;
      }
      var url = pillIdentifyUrl();
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: out.dataUrl, width: out.width, height: out.height })
      }).then(function (r) {
        return r.json().then(function (j) { return { ok: r.ok, status: r.status, data: j }; })
          .catch(function () { return { ok: false, status: r.status, data: { ok: false, error: '판독 서버 응답을 읽지 못했어요.' } }; });
      }).then(function (res) {
        if (!res.ok || !res.data || !res.data.ok) {
          var msg = (res.data && res.data.error) || 'AI 판독에 실패했어요. 잠시 후 다시 시도해 주세요.';
          st.pill.ai = { status: 'error', result: null, matched: null, error: msg };
        } else {
          var matched = matchPillCandidates(res.data);
          res.data.matched = matched.map(function (m) { return { id: m.pill.id, pct: m.pct, reasons: m.reasons }; });
          st.pill.ai = { status: 'done', result: res.data, matched: matched, error: '', sent: { width: out.width, height: out.height, bytes: out.bytes } };
        }
        updatePillAiDOM();
      }).catch(function () {
        st.pill.ai = { status: 'error', result: null, matched: null, error: '판독 서버에 연결하지 못했어요. 인터넷 연결을 확인해 주세요.' };
        updatePillAiDOM();
      });
    });
  }

  /* ── 🌐 식약처 · 인터넷 실시간 낱알 검색 (검색창 입력 시 자동 조회 + 결과 캐시) ── */
  var PILL_LIVE_CACHE = {};
  var pillLiveTimer = null;
  function pillOfficialUrl(q) {
    var t = String(q || '').replace(/\[.*?\]|\(.*?\)/g, '').trim();
    return 'https://nedrug.mfds.go.kr/pbp/CCBSB12?' + (/[가-힣]/.test(t) ? 'itemName=' : 'indictName=') + encodeURIComponent(t);
  }
  function pillLiveCurrent() {
    var q = String(st.pill.q || '').trim();
    var lv = st.pill.live || {};
    return lv.q === q ? lv : null;
  }
  function pillLiveHTML() {
    var q = String(st.pill.q || '').trim();
    if (q.length < 2) {
      return '<p class="small muted pill-live-hint" id="pill-live-hint">🌐 <b>식약처 · 인터넷 실시간 검색</b> — 각인이나 제품명을 2글자 이상 입력하면 식약처 의약품안전나라 <b>의약품식별표시검색</b>에서 실제 허가 의약품을 자동으로 찾아줘요.</p>';
    }
    var lv = pillLiveCurrent();
    if (!lv || !lv.status) {
      return '<div class="pill-live-bar" id="pill-live-bar"><span class="small muted">🌐 식약처 의약품안전나라에서 <b>' + esc(q) + '</b> 실시간 검색</span><button type="button" class="btn sm ghost" data-act="pill-live-btn" id="pill-live-btn">지금 찾기</button></div>';
    }
    if (lv.status === 'loading') {
      return '<div class="pill-live-loading" id="pill-live-loading" role="status"><span class="pill-ai-spin" aria-hidden="true"></span><b>🌐 식약처 의약품안전나라에서 「' + esc(q) + '」 검색 중…</b><span class="small muted">실제 허가 의약품의 제품명·각인·효능·주의사항을 불러와요 (보통 3~10초)</span></div>';
    }
    if (lv.status === 'error') {
      return '<div class="pill-live-err" id="pill-live-error" role="alert"><b>⚠ ' + esc(lv.error || '식약처 실시간 검색에 실패했어요.') + '</b>' +
        '<div class="pill-actions"><button type="button" class="btn sm ghost" data-act="pill-live-btn">다시 시도</button>' +
        '<a class="btn sm ghost" href="' + esc(pillOfficialUrl(q)) + '" target="_blank" rel="noopener noreferrer">식약처에서 직접 검색 ↗</a></div></div>';
    }
    var d = lv.data || {};
    var items = d.items || [];
    if (!items.length) {
      return '<div class="pill-live-empty" id="pill-live-empty"><b>🌐 식약처 공식 검색 결과가 없어요</b><p class="small muted">「' + esc(q) + '」에 해당하는 허가 의약품을 식약처 의약품식별표시검색에서 찾지 못했어요. 각인을 2자 이상 정확히 입력하거나 아래 공식 사이트에서 직접 찾아보세요.</p>' +
        '<div class="pill-actions"><a class="btn sm ghost" href="' + esc(pillOfficialUrl(q)) + '" target="_blank" rel="noopener noreferrer">식약처에서 직접 검색 ↗</a><a class="btn sm ghost" href="https://www.health.kr/searchIdentity/search.asp" target="_blank" rel="noopener noreferrer">약학정보원 식별검색 ↗</a></div></div>';
    }
    var html = '<div class="pill-live-res" id="pill-live-result"><div class="pill-live-hd"><b>🌐 식약처 공식 검색 결과</b><span class="tag">' + (d.total ? '총 ' + esc(String(d.total)) + '건' : esc(String(items.length) + '건')) + ' · 실시간</span>' +
      '<button type="button" class="btn sm ghost" data-act="pill-live-btn" id="pill-live-btn">새로고침</button></div>';
    html += items.map(function (it) {
      var imp = [];
      if (it.imprintFront) imp.push('<span class="pill-chip">앞면 각인 <b>' + esc(it.imprintFront) + '</b></span>');
      if (it.imprintBack) imp.push('<span class="pill-chip">뒷면 각인 <b>' + esc(it.imprintBack) + '</b></span>');
      return '<article class="pill-live-item" data-item-seq="' + esc(it.itemSeq || '') + '">' +
        '<div class="pill-live-top"><b>' + esc(it.name || '') + '</b>' + (it.shape ? '<span class="tag">' + esc(it.shape) + '</span>' : '') + '</div>' +
        ((it.maker || it.ingredient) ? '<p class="small muted pill-live-sub">' + esc(it.maker || '') + (it.ingredient ? (it.maker ? ' · ' : '') + '성분 ' + esc(it.ingredient) : '') + '</p>' : '') +
        (imp.length ? '<p class="pill-tags">' + imp.join('') + '</p>' : '') +
        (it.effect ? '<p class="pill-effect"><b>효능</b> ' + esc(it.effect) + '</p>' : '') +
        (it.usage ? '<p class="pill-live-line"><b>용법</b> ' + esc(it.usage) + '</p>' : '') +
        (it.caution ? '<p class="pill-caution"><b>⚠ 주의</b> ' + esc(it.caution) + '</p>' : '') +
        '<div class="pill-actions">' +
          '<a class="btn sm ghost" href="' + esc(it.url || pillOfficialUrl(it.name)) + '" target="_blank" rel="noopener noreferrer">식약처 상세 ↗</a>' +
          '<button type="button" class="btn sm ghost" data-act="pill-live-use" data-q="' + esc(String(it.name || '').replace(/\(.*$/, '').trim()) + '">이 이름으로 내장 DB 검색</button>' +
        '</div></article>';
    }).join('');
    html += '<p class="small muted pill-live-src">출처: ' + esc(d.sourceName || '식품의약품안전처 의약품안전나라 의약품식별표시검색') + (d.sourceUrl ? ' · <a href="' + esc(d.sourceUrl) + '" target="_blank" rel="noopener noreferrer">식약처에서 더 보기 ↗</a>' : '') + (d.cached ? ' · 캐시 결과' : '') + '</p></div>';
    return html;
  }
  function updatePillLiveDOM() {
    var host = document.getElementById('pill-live');
    if (host) host.innerHTML = pillLiveHTML();
  }
  function schedulePillLiveSearch(q) {
    var t = String(q || '').trim();
    if (pillLiveTimer) { clearTimeout(pillLiveTimer); pillLiveTimer = null; }
    if (t.length < 2) { st.pill.live = { q: t, status: '', data: null, error: '' }; updatePillLiveDOM(); return; }
    if (PILL_LIVE_CACHE[t]) { st.pill.live = { q: t, status: 'done', data: PILL_LIVE_CACHE[t], error: '' }; updatePillLiveDOM(); return; }
    st.pill.live = { q: t, status: 'loading', data: null, error: '' };
    updatePillLiveDOM();
    pillLiveTimer = setTimeout(function () { pillLiveTimer = null; runPillLiveSearch(t, false); }, 650);
  }
  function runPillLiveSearch(q, force) {
    var t = String(q == null ? (st.pill.q || '') : q).trim();
    if (t.length < 2) return;
    if (pillLiveTimer) { clearTimeout(pillLiveTimer); pillLiveTimer = null; }
    if (!force && PILL_LIVE_CACHE[t]) { st.pill.live = { q: t, status: 'done', data: PILL_LIVE_CACHE[t], error: '' }; updatePillLiveDOM(); return; }
    st.pill.live = { q: t, status: 'loading', data: null, error: '' };
    updatePillLiveDOM();
    fetch(pillSearchUrl() + '?q=' + encodeURIComponent(t), { headers: { 'Accept': 'application/json' } }).then(function (r) {
      return r.json().then(function (j) { return { ok: r.ok, status: r.status, data: j }; })
        .catch(function () { return { ok: false, status: r.status, data: { ok: false, error: '식약처 검색 응답을 읽지 못했어요.' } }; });
    }).then(function (res) {
      if (String(st.pill.q || '').trim() !== t) return;
      if (!res.ok || !res.data || !res.data.ok) {
        st.pill.live = { q: t, status: 'error', data: null, error: (res.data && res.data.error) || '식약처 실시간 검색에 실패했어요. 잠시 후 다시 시도해 주세요.' };
      } else {
        PILL_LIVE_CACHE[t] = res.data;
        st.pill.live = { q: t, status: 'done', data: res.data, error: '' };
      }
      updatePillLiveDOM();
    }).catch(function () {
      if (String(st.pill.q || '').trim() !== t) return;
      st.pill.live = { q: t, status: 'error', data: null, error: '검색 서버에 연결하지 못했어요. 인터넷 연결을 확인해 주세요.' };
      updatePillLiveDOM();
    });
  }

  function pillCardHTML() {
    var f = st.pill;
    var list = filteredPills();
    function chips(k, arr, cur) {
      var lbl = k === 'color' ? '색상' : k === 'shape' ? '모양' : k === 'score' ? '분할선' : '계열';
      return '<div class="pill-chips" role="group" aria-label="' + lbl + ' 필터">' + arr.map(function (x) {
        var label = (k === 'cat' && x.ic) ? (x.ic + ' ' + x.label) : x[1];
        var val = x.key != null ? x.key : x[0];
        return '<button type="button" class="pill-chip-btn' + (cur === val ? ' on' : '') + '" data-act="pill-filter" data-k="' + k + '" data-v="' + esc(val) + '" aria-pressed="' + (cur === val) + '">' + esc(label) + '</button>';
      }).join('') + '</div>';
    }
    var preview = st.pill.photo ? (
      '<div class="pill-stage-wrap"><div class="pill-stage" id="pill-stage"><img id="pill-photo" src="' + st.pill.photo + '" alt="촬영하거나 업로드한 알약 사진" style="transform:scale(' + st.pill.zoom + ')"></div>' +
      '<div class="pill-zoom-row"><button type="button" class="icon-btn" data-act="pill-zoom" data-z="out" id="pill-zoom-out" aria-label="축소">−</button>' +
        '<input id="pill-zoom" type="range" min="1" max="3" step="0.1" value="' + st.pill.zoom + '" aria-label="사진 확대 배율"><span class="pill-zoom-val" id="pill-zoom-val">' + st.pill.zoom.toFixed(1) + '×</span>' +
        '<button type="button" class="icon-btn" data-act="pill-zoom" data-z="in" id="pill-zoom-in" aria-label="확대">＋</button>' +
        '<button type="button" class="btn sm ghost" data-act="pill-zoom" data-z="reset" id="pill-zoom-reset">1×</button>' +
      '</div>' +
      '<div class="pill-ai-row">' +
        '<button type="button" class="btn primary pill-ai-btn" data-act="pill-ai" id="pill-ai-btn"' + ((st.pill.ai && st.pill.ai.status === 'loading') ? ' disabled' : '') + '><span aria-hidden="true">🤖</span> AI 알약 자동 판독하기</button>' +
        '<button type="button" class="btn sm ghost pill-remove" data-act="pill-photo-remove" id="pill-photo-remove">사진 지우기</button>' +
      '</div>' +
      '<div class="pill-ai-result-host" id="pill-ai-result" aria-live="polite">' + pillAiResultHTML() + '</div>' +
      '</div>'
    ) : (
      '<div class="pill-preview-empty" id="pill-preview-empty"><span class="pill-preview-ic" aria-hidden="true">💊</span><b>약 사진을 올려 보세요</b><p>사진을 이 창에서 확대(1×~3×)해 보며 색·모양·분할선·각인으로 대조하고, <b>🤖 AI 알약 자동 판독</b>으로 DB ' + PILLS.length + '종과 대조한 후보를 받아 볼 수 있어요.</p></div>'
    );
    return '<div class="nurse-tool-page" data-tool="pill">' +
      nurseToolHead('pill', '💊 알약 사진·낱알 식별', '사진 확대 미리보기 · AI 자동 판독 · 색상·모양·분할선·각인·계열 즉시 필터 · 공식 낱알검색 연결') +
      '<section class="card ncard" id="pill-photo-card">' +
        '<div class="ncard-hd"><h3>📷 약 사진 촬영 · AI 판독</h3><span class="tag">확대 1×~3× · Gemini Vision</span></div>' +
        '<div class="pill-photo-row">' +
          '<div class="pill-photo-btns">' +
            '<label class="btn primary pill-photo-btn" for="pill-photo-input" id="pill-photo-label"><span aria-hidden="true">🖼️</span> 사진 보관함 · 파일에서 선택<input id="pill-photo-input" type="file" accept="image/*,.heic,.heif" hidden></label>' +
            '<label class="btn ghost pill-photo-btn" for="pill-camera-input" id="pill-camera-label"><span aria-hidden="true">📷</span> 카메라로 바로 찍기<input id="pill-camera-input" type="file" accept="image/*" capture="environment" hidden></label>' +
          '</div>' +
          '<p class="small muted">사진 보관함에서 고르거나 카메라로 바로 찍어 올릴 수 있어요. 사진은 이 기기에서 미리 보며, <b>AI 판독을 누를 때만</b> 최대 1024px JPEG로 압축해 판독 서버로 전송돼요. 저장되지 않아요.</p>' +
        '</div>' +
        '<div class="pill-preview" id="pill-preview">' + preview + '</div>' +
      '</section>' +
      '<section class="card ncard" id="pill-filter-card">' +
        '<div class="ncard-hd"><h3>🔎 낱알 조건으로 찾기</h3><span class="tag" id="pill-count">' + list.length + ' / ' + PILLS.length + '개</span></div>' +
        '<label class="nfield"><span>각인 · 제품명 · 성분 · 효능 검색 <small class="pill-q-sub">(내장 DB ' + PILLS.length + '종 + 🌐 식약처 실시간)</small></span><input id="pill-q" type="search" inputmode="search" autocomplete="off" placeholder="예: TYLENOL, 500, 타이레놀, 아세트아미노펜, 출혈" value="' + esc(f.q) + '"></label>' +
        '<div class="pill-live" id="pill-live" aria-live="polite">' + pillLiveHTML() + '</div>' +
        '<div class="pill-filter-row"><span class="pill-filter-lbl">계열</span>' + chips('cat', PILL_CATEGORIES, f.cat || 'all') + '</div>' +
        '<div class="pill-filter-row"><span class="pill-filter-lbl">색상</span>' + chips('color', PILL_COLORS, f.color) + '</div>' +
        '<div class="pill-filter-row"><span class="pill-filter-lbl">모양</span>' + chips('shape', PILL_SHAPES, f.shape) + '</div>' +
        '<div class="pill-filter-row"><span class="pill-filter-lbl">분할선</span>' + chips('score', PILL_SCORES, f.score) + '</div>' +
        '<div class="pill-list" id="pill-list">' + pillListHTML() + '</div>' +
      '</section>' +
      '<section class="card ncard" id="pill-links-card">' +
        '<div class="ncard-hd"><h3>🏥 공식 낱알검색 바로 열기</h3><span class="tag">식약처 · 약학정보원</span></div>' +
        '<div class="pill-link-row">' +
          '<a class="btn block pill-link" href="https://nedrug.mfds.go.kr/searchDrug" target="_blank" rel="noopener noreferrer" id="pill-link-mfds"><b>식품의약품안전처 의약품안전나라</b><small>낱알검색 · 의약품등 정보검색 열기 ↗</small></a>' +
          '<a class="btn block pill-link" href="https://www.health.kr/searchIdentity/search.asp" target="_blank" rel="noopener noreferrer" id="pill-link-healthkr"><b>약학정보원 식별검색</b><small>낱알 식별검색 열기 ↗</small></a>' +
        '</div>' +
        '<p class="ncalc-warn">이 목록은 병동·외래·응급실 다빈도 경구약의 식약처 낱알식별 공개정보를 정리한 <b>참고용 DB(' + PILLS.length + '종)</b>예요. 같은 모양·색의 다른 약이 많으므로 최종 확인은 약사 또는 위 공식 사이트에서 꼭 확인해 주세요. AI 판독 결과도 참고용입니다.</p>' +
      '</section>' +
    '</div>';
  }
  function updatePillListDOM() {
    var el = document.getElementById('pill-list');
    if (el) el.innerHTML = pillListHTML();
    var cnt = document.getElementById('pill-count');
    if (cnt) cnt.textContent = filteredPills().length + ' / ' + PILLS.length + '개';
  }
  function updatePillZoomDOM() {
    var img = document.getElementById('pill-photo');
    if (img) img.style.transform = 'scale(' + st.pill.zoom + ')';
    var sl = document.getElementById('pill-zoom');
    if (sl) sl.value = String(st.pill.zoom);
    var vl = document.getElementById('pill-zoom-val');
    if (vl) vl.textContent = st.pill.zoom.toFixed(1) + '×';
  }

  /* ════════════════════════ 공통 헤더 / 대시보드 ════════════════════════ */
  function nurseToolHead(tool, title, sub) {
    return '<header class="nurse-head nurse-tool-head">' +
      '<div class="nurse-head-row">' +
        '<a class="icon-btn back" href="#/nurse" id="nurse-tool-back" aria-label="간호사 실무 대시보드로">←</a>' +
        '<div class="nurse-head-tx"><span class="nurse-kicker">현직 간호사 실무</span><h1 id="nurse-tool-title">' + title + '</h1></div>' +
        '<a class="nurse-switch-btn" href="#/" id="nurse-to-student" data-act="mode-to-student">🎓 학생 탭으로 이동 →</a>' +
      '</div>' +
      '<p class="nurse-lead">' + sub + '</p>' +
    '</header>';
  }
  function dashHTML() {
    var shift = readShift(), sbar = readSbar();
    var nShift = Object.keys(shift.shifts || {}).filter(function (k) { return shift.shifts[k]; }).length;
    var nSbar = (sbar.patients || []).length;
    var routineDone = ROUTINE.filter(function (r) { return sbar.routine[r.id]; }).length;
    var tools = [
      { id: 'calc', ic: '💉', name: '투약 속도·용량 계산기', desc: '수액 gtt/min · mL/hr, 소아 mg/kg/day, 고위험 약물 mcg/kg/min ↔ mL/hr', chips: ['수액 속도', '소아 용량', '고위험 약물'] },
      { id: 'shift', ic: '📋', name: '3교대 근무표 & 수당 계산기', desc: 'D/E/N/OFF 달력 입력, 야간·휴일·연장 수당 자동 계산', chips: [nShift ? '기록 ' + nShift + '일' : '근무표 입력', '야간·휴일·연장 수당'] },
      { id: 'sbar', ic: '📝', name: '인수인계(SBAR) · 병동 루틴', desc: '환자별 S·B·A·R 저장·원클릭 복사, 출근→퇴근 루틴 체크리스트', chips: [nSbar ? 'SBAR ' + nSbar + '명' : 'SBAR 템플릿', '루틴 ' + routineDone + '/' + ROUTINE.length] },
      { id: 'pill', ic: '💊', name: '알약 사진·낱알 식별', desc: 'AI 사진 자동 판독, 색상·모양·분할선·각인·계열 즉시 필터, 공식 낱알검색 연결', chips: [PILLS.length + '개 낱알 DB', 'AI 사진 판독', '공식 사이트'] },
      { id: 'charting', href: '#/charting', ic: '🗒️', name: '간호기록지(차팅) 실전 연습', desc: '실제 병동 차팅지 양식에 직접 작성·첨삭, 랜덤 차팅 읽기·해석 훈련', chips: ['작성 연습 15케이스', '약어 퀵 삽입', '읽기·해석 18세트'] },
    ];
    return '<div class="page nurse-page" id="nurse-page" data-tool="dash">' +
      '<header class="nurse-head">' +
        '<div class="nurse-head-row">' +
          '<div class="nurse-head-tx"><span class="nurse-kicker">Rnloom for Nurses</span><h1 id="nurse-title">현직 간호사 실무</h1></div>' +
          '<a class="nurse-switch-btn" href="#/" id="nurse-to-student" data-act="mode-to-student">🎓 학생 탭으로 이동 →</a>' +
        '</div>' +
        '<p class="nurse-lead">병동에서 한 손으로 바로 쓰는 계산기 · 근무표 · 인수인계 · 낱알 식별 · 차팅(간호기록) 연습</p>' +
      '</header>' +
      '<div class="nurse-tools" role="list" aria-label="간호사 실무 도구">' + tools.map(function (t) {
        return '<a class="nurse-tool-card" href="' + (t.href || ('#/nurse/' + t.id)) + '" id="nurse-tool-' + t.id + '" data-tool="' + t.id + '" role="listitem">' +
          '<span class="ntc-ic" aria-hidden="true">' + t.ic + '</span>' +
          '<span class="ntc-body"><b class="ntc-name">' + esc(t.name) + '</b><span class="ntc-desc">' + esc(t.desc) + '</span>' +
            '<span class="ntc-chips">' + t.chips.map(function (c) { return '<span class="ntc-chip">' + esc(c) + '</span>'; }).join('') + '</span></span>' +
          '<span class="ntc-go" aria-hidden="true">→</span>' +
        '</a>';
      }).join('') + '</div>' +
      '<p class="nurse-note small muted">입력한 근무표·수당 기준·SBAR 메모·루틴 체크는 이 기기에 저장되고 로그인한 계정의 학습 데이터(profiles.study_data)로 자동 동기화돼요. 계산 결과는 참고용이며 투약·수당은 병원 프로토콜과 취업규칙을 확인하세요.</p>' +
    '</div>';
  }

  /* ════════════════════════ 공개 API: app.js 연동 ════════════════════════ */
  function toolHTML(tool) {
    if (tool === 'calc') return calcCardHTML();
    if (tool === 'shift') return shiftCardHTML();
    if (tool === 'sbar') return sbarCardHTMLWrap();
    if (tool === 'pill') return pillCardHTML();
    return dashHTML();
  }

  function afterRender(tool) {
    if (tool === 'calc') { try { updateCalcDOM(); } catch (e) {} }
    if (tool === 'pill') {
      ['pill-photo-input', 'pill-camera-input'].forEach(function (id) {
        var inp = document.getElementById(id);
        if (inp) inp.addEventListener('change', onPhotoPick);
      });
      var pq = String(st.pill.q || '').trim();
      var lv = st.pill.live || {};
      if (pq.length >= 2 && lv.q !== pq) schedulePillLiveSearch(pq);
    }
  }

  var PILL_PHOTO_EXT_RE = /\.(jpe?g|png|webp|gif|heic|heif|bmp|avif)$/i;
  var PILL_PHOTO_MAX = 1600;
  var PILL_PHOTO_DECODE_ERR = '지원하지 않는 사진 형식이에요. JPG·PNG로 변환하거나 화면 캡처 이미지를 올려 주세요';
  /* 갤러리에서 고른 파일: file.type이 비어 있어도 확장자가 이미지면 허용 */
  function isGalleryImageFile(file) {
    if (!file) return false;
    var tp = String(file.type || '').trim().toLowerCase();
    if (tp) return /^image\//.test(tp);
    return PILL_PHOTO_EXT_RE.test(String(file.name || ''));
  }
  function clearPillPhotoInputs() {
    ['pill-photo-input', 'pill-camera-input'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.value = '';
    });
  }
  function applyPillPhoto(dataUrl) {
    st.pill.photo = dataUrl;
    st.pill.zoom = 1;
    st.pill.ai = { status: '', result: null, matched: null, error: '' };
    if (window.NS_APP && NS_APP.rerender) NS_APP.rerender(); else { try { window.dispatchEvent(new Event('hashchange')); } catch (err) {} }
  }
  /* 대용량 스마트폰 사진(4K·48MP 등)은 미리보기용 최대 1600px JPEG data URL로 정규화해 state 메모리를 가볍게 유지 */
  function normalizePillPhoto(src, onDone) {
    try {
      var img = new Image();
      img.onload = function () {
        try {
          var w = img.naturalWidth || img.width || 0, h = img.naturalHeight || img.height || 0;
          if (!w || !h) { onDone(null); return; }
          var sc = Math.min(1, PILL_PHOTO_MAX / Math.max(w, h));
          var cw = Math.max(1, Math.round(w * sc)), ch = Math.max(1, Math.round(h * sc));
          var cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
          var ctx = cv.getContext('2d');
          if (!ctx) { onDone(null); return; }
          ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cw, ch);
          ctx.drawImage(img, 0, 0, cw, ch);
          onDone(cv.toDataURL('image/jpeg', 0.88));
        } catch (e) { onDone(null); }
      };
      img.onerror = function () { onDone(null); };
      img.src = src;
    } catch (e) { onDone(null); }
  }
  function onPhotoPick(e) {
    var input = e.target;
    var file = input && input.files && input.files[0];
    if (!file) return;
    if (!isGalleryImageFile(file)) {
      toast('이미지 파일만 올릴 수 있어요');
      if (input) input.value = '';
      return;
    }
    var fail = function () { toast(PILL_PHOTO_DECODE_ERR); clearPillPhotoInputs(); };
    var url = '';
    try { url = URL.createObjectURL(file); } catch (err) { url = ''; }
    if (url) {
      normalizePillPhoto(url, function (out) {
        try { URL.revokeObjectURL(url); } catch (err) {}
        if (!out) { fail(); return; }
        applyPillPhoto(out);
      });
      return;
    }
    var fr = new FileReader();
    fr.onload = function () {
      var src = String(fr.result || '');
      if (!src) { fail(); return; }
      normalizePillPhoto(src, function (out) {
        if (!out) { fail(); return; }
        applyPillPhoto(out);
      });
    };
    fr.onerror = fail;
    try { fr.readAsDataURL(file); } catch (err) { fail(); }
  }

  function readStateFromDomFor(tool) {
    /* select 변경 등으로 전체 재렌더가 필요할 때, 현재 입력값을 st에 반영 */
    if (tool === 'calc') {
      var c = st.calc;
      ['vol', 'dur', 'rate', 'kg', 'dose', 'conc', 'hrAmt', 'hrDil', 'hrWt', 'hrDose', 'hrRate'].forEach(function (k) {
        var el = document.getElementById('ncalc-' + (k === 'hrAmt' ? 'hramt' : k === 'hrDil' ? 'hrdil' : k === 'hrWt' ? 'hrwt' : k === 'hrDose' ? 'hrdose' : k === 'hrRate' ? 'hrrate' : k));
        if (el && el.value !== '') c[k] = el.value;
      });
    }
  }

  function onInput(e) {
    var t = e.target;
    if (!t || !t.getAttribute) return false;
    if (t.hasAttribute('data-ncalc')) {
      var k = t.getAttribute('data-ncalc');
      st.calc[k] = t.value;
      if (k === 'hrDose') st.calc.hrLast = 'dose';
      if (k === 'hrRate') st.calc.hrLast = 'rate';
      var changed = k === 'hrDose' ? 'doseEl' : (k === 'hrRate' ? 'rateEl' : '');
      updateCalcDOM(changed);
      return true;
    }
    if (t.hasAttribute('data-nshift')) {
      var sk = t.getAttribute('data-nshift');
      var o = readShift();
      var v = parseFloat(t.value); if (!isFinite(v) || v < 0) v = 0;
      o.wage[sk] = v;
      saveShift(o);
      updateShiftSummaryDOM();
      return true;
    }
    if (t.hasAttribute('data-sbar')) {
      st.sbar[t.getAttribute('data-sbar')] = t.value;
      return true;
    }
    if (t.id === 'pill-q') {
      st.pill.q = t.value;
      st.pill.limit = PILL_PAGE;
      updatePillListDOM();
      schedulePillLiveSearch(t.value);
      return true;
    }
    if (t.id === 'pill-zoom') {
      st.pill.zoom = Math.max(1, Math.min(3, parseFloat(t.value) || 1));
      updatePillZoomDOM();
      return true;
    }
    return false;
  }

  function onChange(e) {
    var t = e.target;
    if (!t || !t.getAttribute) return false;
    if (t.getAttribute('data-ncalc') === 'drug') {
      var key = t.value;
      var d = DRUGS[key] || DRUGS.dopamine;
      st.calc.drug = key;
      st.calc.hrAmt = String(d.amt); st.calc.hrAmtUnit = d.unit; st.calc.hrDil = String(d.dil);
      st.calc.hrDose = String((d.lo + d.hi) / 2 > 1 ? Math.round((d.lo + d.hi) / 2) : 0.1);
      st.calc.hrLast = 'dose';
      st.calc.hrDose = key === 'heparin' ? '18' : key === 'insulin' ? '0.1' : key === 'norepinephrine' ? '0.1' : key === 'dobutamine' ? '10' : '5';
      st.calc.hrRate = '';
      if (window.NS_APP && NS_APP.rerender) NS_APP.rerender();
      return true;
    }
    if (t.getAttribute('data-ncalc') === 'durUnit' || t.getAttribute('data-ncalc') === 'drop' || t.getAttribute('data-ncalc') === 'drop2' || t.getAttribute('data-ncalc') === 'freq') {
      var ck = t.getAttribute('data-ncalc');
      st.calc[ck] = t.value;
      updateCalcDOM();
      return true;
    }
    return false;
  }

  function findSbar(id) {
    var data = readSbar();
    for (var i = 0; i < data.patients.length; i++) if (data.patients[i].id === id) return data.patients[i];
    return null;
  }

  function onClick(act, t) {
    if (!act) return false;
    var rerender = function () { if (window.NS_APP && NS_APP.rerender) NS_APP.rerender(); };
    /* ── 근무표 ── */
    if (act === 'shift-month') {
      var dir = parseInt(t.getAttribute('data-dir'), 10) || 1;
      var p = st.shiftMonth.split('-'); var dt = new Date(+p[0], +p[1] - 1 + dir, 1);
      st.shiftMonth = dt.getFullYear() + '-' + pad2(dt.getMonth() + 1);
      st.shiftClearArm = '';
      rerender(); return true;
    }
    if (act === 'shift-cycle') {
      var date = t.getAttribute('data-date');
      var cur = t.getAttribute('data-shift') || '';
      var idx = CYCLE.indexOf(cur); if (idx < 0) idx = 0;
      var next = CYCLE[(idx + 1) % CYCLE.length];
      var o = readShift();
      if (next) o.shifts[date] = next; else delete o.shifts[date];
      saveShift(o);
      rerender(); return true;
    }
    if (act === 'shift-clear') {
      if (st.shiftClearArm !== st.shiftMonth) { st.shiftClearArm = st.shiftMonth; rerender(); return true; }
      var o2 = readShift();
      Object.keys(o2.shifts).forEach(function (k) { if (k.indexOf(st.shiftMonth + '-') === 0) delete o2.shifts[k]; });
      saveShift(o2); st.shiftClearArm = '';
      toast(monthLabel(st.shiftMonth) + ' 근무표를 비웠어요');
      rerender(); return true;
    }
    /* ── SBAR · 루틴 ── */
    if (act === 'routine-toggle') {
      var rid = t.getAttribute('data-id');
      var data = readSbar();
      if (data.routine[rid]) delete data.routine[rid]; else data.routine[rid] = true;
      saveSbar(data); rerender(); return true;
    }
    if (act === 'routine-reset') {
      var data2 = readSbar();
      data2.routine = {};
      saveSbar(data2); toast('병동 루틴 체크를 모두 해제했어요'); rerender(); return true;
    }
    if (act === 'sbar-save') {
      var ed = st.sbar;
      var name = String(ed.name || '').trim();
      var msgEl = document.getElementById('sbar-msg');
      var showErr = function (m) { if (msgEl) { msgEl.textContent = m; msgEl.hidden = false; } };
      if (!name) { showErr('환자 이름 또는 호칭을 입력해 주세요.'); return true; }
      if (![ed.s, ed.b, ed.a, ed.r].some(function (x) { return String(x || '').trim(); })) { showErr('S·B·A·R 중 최소 한 항목은 적어 주세요.'); return true; }
      var data3 = readSbar();
      var rec;
      if (ed.editId) {
        rec = null;
        for (var i = 0; i < data3.patients.length; i++) if (data3.patients[i].id === ed.editId) rec = data3.patients[i];
        if (!rec) { rec = { id: ed.editId, at: Date.now() }; data3.patients.push(rec); }
        rec.upd = Date.now();
      } else {
        rec = { id: 'sb' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at: Date.now(), upd: Date.now() };
        data3.patients.push(rec);
      }
      rec.name = name; rec.room = String(ed.room || '').trim();
      rec.s = String(ed.s || '').trim(); rec.b = String(ed.b || '').trim(); rec.a = String(ed.a || '').trim(); rec.r = String(ed.r || '').trim();
      saveSbar(data3);
      st.sbar = { editId: null, name: '', room: '', s: '', b: '', a: '', r: '' };
      toast('SBAR 인수인계를 저장했어요');
      rerender(); return true;
    }
    if (act === 'sbar-new') {
      st.sbar = { editId: null, name: '', room: '', s: '', b: '', a: '', r: '' };
      rerender(); return true;
    }
    if (act === 'sbar-edit') {
      var rec2 = findSbar(t.getAttribute('data-id'));
      if (rec2) {
        st.sbar = { editId: rec2.id, name: rec2.name || '', room: rec2.room || '', s: rec2.s || '', b: rec2.b || '', a: rec2.a || '', r: rec2.r || '' };
        rerender();
        var card = document.getElementById('sbar-edit-card');
        if (card && card.scrollIntoView) try { card.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {}
      }
      return true;
    }
    if (act === 'sbar-del') {
      var delId = t.getAttribute('data-id');
      var data4 = readSbar();
      data4.patients = data4.patients.filter(function (x) { return x.id !== delId; });
      saveSbar(data4);
      if (st.sbar.editId === delId) st.sbar = { editId: null, name: '', room: '', s: '', b: '', a: '', r: '' };
      toast('SBAR 메모를 삭제했어요');
      rerender(); return true;
    }
    if (act === 'sbar-copy') {
      var rec3 = findSbar(t.getAttribute('data-id'));
      if (rec3) copyText(sbarText(rec3), 'SBAR 인수인계를 클립보드에 복사했어요');
      return true;
    }
    /* ── 알약 ── */
    if (act === 'pill-filter') {
      var k = t.getAttribute('data-k'), v = t.getAttribute('data-v') || 'all';
      if (k === 'cat' || k === 'color' || k === 'shape' || k === 'score') {
        st.pill[k] = v; st.pill.limit = PILL_PAGE; rerender();
      }
      return true;
    }
    if (act === 'pill-more') {
      st.pill.limit = pillShownLimit() + PILL_PAGE;
      updatePillListDOM();
      return true;
    }
    if (act === 'pill-live-btn') {
      runPillLiveSearch(String(st.pill.q || ''), true);
      return true;
    }
    if (act === 'pill-live-use') {
      var lq = (t.getAttribute('data-q') || '').trim();
      st.pill.q = lq; st.pill.limit = PILL_PAGE;
      var note = '';
      var tries = [lq];
      var core = lq.replace(/\(.*?\)/g, '')
        .replace(/\d+(\.\d+)?\s*(mg|mcg|밀리그램|밀리그람|마이크로그램|마이크로그람|그램|그람|%|ml)/gi, '')
        .replace(/(서방정|필름코팅정|구강붕해정|츄어블정|정|캡슐|시럽|현탁액|산|과립)$/, '').replace(/\s+/g, ' ').trim();
      if (core && tries.indexOf(core) === -1) tries.push(core);
      var fw = core.split(/[-\s·()\/]/)[0];
      if (fw && fw.length >= 2 && tries.indexOf(fw) === -1) tries.push(fw);
      if (core.length >= 4 && tries.indexOf(core.slice(0, 4)) === -1) tries.push(core.slice(0, 4));
      if (core.length >= 3 && tries.indexOf(core.slice(0, 3)) === -1) tries.push(core.slice(0, 3));
      for (var ti = 0; ti < tries.length; ti++) {
        var cq = tries[ti];
        if (!cq) continue;
        st.pill.q = cq;
        if (filteredPills().length > 0) {
          if (ti > 0) note = "내장 DB에 '" + lq + "'이(가) 없어 '" + cq + "' 관련 약으로 찾았어요";
          break;
        }
      }
      st.pill.live = { q: '', status: '', data: null, error: '' };
      var qi = document.getElementById('pill-q'); if (qi) qi.value = st.pill.q;
      updatePillListDOM();
      if (note && window.NS_FOOTER && NS_FOOTER.showToast) NS_FOOTER.showToast(note);
      schedulePillLiveSearch(st.pill.q);
      return true;
    }
    if (act === 'pill-ai') {
      onPillAiClick();
      return true;
    }
    if (act === 'pill-ai-pick') {
      var pid = t.getAttribute('data-id');
      var hit = null;
      for (var pi = 0; pi < PILLS.length; pi++) if (PILLS[pi].id === pid) { hit = PILLS[pi]; break; }
      if (hit) {
        st.pill.cat = 'all'; st.pill.color = 'all'; st.pill.shape = 'all'; st.pill.score = 'all';
        st.pill.q = hit.name; st.pill.limit = PILL_PAGE;
        st.pill.live = { q: '', status: '', data: null, error: '' };
        rerender();
        schedulePillLiveSearch(hit.name);
        var fcard = document.getElementById('pill-filter-card');
        if (fcard && fcard.scrollIntoView) try { fcard.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {}
      }
      return true;
    }
    if (act === 'pill-zoom') {
      var z = t.getAttribute('data-z');
      if (z === 'in') st.pill.zoom = Math.min(3, Math.round((st.pill.zoom + 0.25) * 100) / 100);
      else if (z === 'out') st.pill.zoom = Math.max(1, Math.round((st.pill.zoom - 0.25) * 100) / 100);
      else st.pill.zoom = 1;
      updatePillZoomDOM();
      return true;
    }
    if (act === 'pill-photo-remove') {
      st.pill.photo = ''; st.pill.zoom = 1;
      st.pill.ai = { status: '', result: null, matched: null, error: '' };
      clearPillPhotoInputs();
      rerender(); return true;
    }
    if (act === 'pill-copy') {
      copyText(t.getAttribute('data-text') || '', '각인을 클립보드에 복사했어요');
      return true;
    }
    if (act === 'sns-soon') return true; /* app.js 공통 처리 */
    return false;
  }

  function info() {
    var s = shiftSummary(st.shiftMonth);
    return {
      tool: (window.NS_APP && NS_APP.route ? NS_APP.route().tool : '') || '',
      shift: { month: st.shiftMonth, summary: s, raw: readShift() },
      sbar: { data: readSbar(), draft: Object.assign({}, st.sbar) },
      pill: { filter: { cat: st.pill.cat || 'all', color: st.pill.color, shape: st.pill.shape, score: st.pill.score, q: st.pill.q }, count: filteredPills().length, total: PILLS.length, limit: pillShownLimit(), hasPhoto: !!st.pill.photo, zoom: st.pill.zoom, ai: st.pill.ai ? { status: st.pill.ai.status, error: st.pill.ai.error, matched: (st.pill.ai.result && st.pill.ai.result.matched) || null, hasOfficial: !!(st.pill.ai.result && st.pill.ai.result.official && st.pill.ai.result.official.items && st.pill.ai.result.official.items.length) } : null, live: st.pill.live ? { q: st.pill.live.q, status: st.pill.live.status, error: st.pill.live.error, total: st.pill.live.data ? st.pill.live.data.total : 0, items: st.pill.live.data && st.pill.live.data.items ? st.pill.live.data.items.length : 0 } : null },
      calc: Object.assign({}, st.calc),
      lastCopied: st.lastCopied
    };
  }

  window.NS_NURSE = {
    html: toolHTML, afterRender: afterRender, onInput: onInput, onChange: onChange, onClick: onClick, info: info,
    PILLS: PILLS, ROUTINE: ROUTINE, DRUGS: DRUGS, HOLIDAYS: HOLIDAYS,
    copyText: copyText, buildSbarText: sbarText,
    state: st,
    _setShiftMonth: function (ym) { st.shiftMonth = ym; },
    _setPillPhotoForTest: function (dataUrl) { st.pill.photo = dataUrl || ''; st.pill.zoom = 1; st.pill.ai = { status: '', result: null, matched: null, error: '' }; },
    _pillMatchForTest: function (res) { return matchPillCandidates(res).map(function (m) { return { id: m.pill.id, name: m.pill.name, pct: m.pct, reasons: m.reasons }; }); },
    _compressPillForTest: function (dataUrl, cb) { compressPillImage(dataUrl, cb); },
    _isGalleryImageFileForTest: isGalleryImageFile,
    _pillIdentifyUrl: pillIdentifyUrl,
    _pillSearchUrl: pillSearchUrl,
    _pillLiveForTest: function (q, force) { return runPillLiveSearch(q == null ? st.pill.q : q, force !== false); },
    _pillLiveResetForTest: function () { for (var k in PILL_LIVE_CACHE) delete PILL_LIVE_CACHE[k]; if (pillLiveTimer) { clearTimeout(pillLiveTimer); pillLiveTimer = null; } }
  };
})();
