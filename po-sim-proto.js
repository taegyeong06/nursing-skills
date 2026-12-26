/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.10.1 — 02번 경구투약 「2D 벡터 황금 엔진」(NS_POSIM)
   ─ 06번 정맥 수액(v2.6.5)·03번 근육주사(v2.7.0)·04번 피하주사(v2.8.0)·05번 피내주사(v2.9.0)와 동일한 화풍·HUD·11단계 흐름·페이싱.
   ─ 상단 1줄 HUD · 11단계 진행 바 · 1줄 안내 바(우측 인라인 CTA)
   ─ 1) 물품 준비 → 2) 손위생·5 Rights·입원팔찌↔EMR 대조·설명 → 3) 정제 준비(PTP 육안 점검 → 손 대지 않고 약컵으로 옮기기)
      → 4) 액상 시럽 계량(흔들기 → 라벨 위로 → 눈높이 메니스커스에 정확히 5 mL)
      → 5) 재확인(투약카드 ↔ 준비한 약·용량 · 침상 번호/이름) → 6) 체위(반좌위 45~90° 드래그)·연하 사정
      → 7) 손위생·투약 설명(효능/부작용) → 8) 투약 실행(물 한 모금 → 정제 → 시럽 → 물 · 삼킴 확인)
      → 9) 구강 확인·티슈·편안한 체위(15~35°) → 10) 관찰·교육·불편감 3초 확인 → 11) 폐기물 분리·마무리 손위생·간호기록지·성적표
   ─ 모든 선택자 .po-root 하위 스코프 격리 · html[data-posim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var VERSION = '2.37.0';
  /* v2.37.0 — 전 술기 공용 효과음(NS_SFX) 래퍼: 미지원/차단 환경에서도 조용히 무시 */
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var SUB_LOCK = 0.9;
  var SYR_CUP_MAX = 10.0;          /* 시럽 계량컵 최대 눈금 10 mL */
  var SYR_TOL = 0.25;              /* 허용 오차 ±0.25 mL (과다/부족 거부) */
  var POUR_SPAN = 200;             /* 시럽 따르기 드래그: 10 mL 전체 = 200 stage px (5 mL = 100 px) */
  var SHAKE_NEED = 3;              /* 시럽 병 흔들기 3회 */
  var ANG_TARGET_LO = 45, ANG_TARGET_HI = 90;   /* 반좌위/좌위 목표 각도 */
  var BED_REST_LO = 15, BED_REST_HI = 35;       /* 편안한 체위로 낮출 각도 */
  var OBS_HOLD = 3.0;              /* 불편감 확인 관찰 3초 */
  var OUT = '#3d5666', OUT2 = '#2c4658';
  var C = {
    skin: '#f8d7c2', skinSh: '#ecb59d', skinHi: '#fdece1',
    blue: '#3d8fd6', blueDk: '#22598f', blueL: '#9fd0f5', bluePale: '#dceefc', blueDeep: '#1b4c7c',
    amber: '#e0a04a', amberDk: '#b9741f', teal: '#128f84', white: '#ffffff', grey: '#e9f0f5', line: '#c9dbe9'
  };
  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'verify', tag: '손위생·5 Rights·대상자 확인·설명' },
    { id: 'tablet', tag: '정제(캡슐) 준비·약컵 옮기기' },
    { id: 'syrup', tag: '액상 시럽 계량(메니스커스)' },
    { id: 'recheck', tag: '투약카드↔약·용량 재확인' },
    { id: 'position', tag: '체위(반좌위)·연하 사정' },
    { id: 'approach', tag: '손위생·투약 설명' },
    { id: 'administer', tag: '물 한 모금→정제→시럽 복용' },
    { id: 'aftercare', tag: '구강 확인·티슈·편안한 체위' },
    { id: 'observe', tag: '관찰·교육·불편감 확인' },
    { id: 'record', tag: '폐기물 분리·손위생·기록' }
  ];
  var RIGHT_KEYS = ['pt', 'drug', 'dose', 'route', 'time'];
  var RIGHT_LABELS = { pt: '대상자', drug: '약물', dose: '용량', route: '경로', time: '시간' };
  var MATCH_KEYS = ['name', 'reg', 'birth'];
  /* v2.10.1 — 처방 제형(정제 단일 / 시럽 단일 / 복합)에 100% 일치하는 기록지 체크 문구 */
  function recordChecks(rx) {
    rx = rx || { hasTab: true, hasSyr: true, mode: 'both' };
    return [
      '대상자에게 경구투약의 목적과 복용법을 설명하고 손위생을 수행했다',
      '투약카드와 입원팔찌·EMR로 대상자(성명·등록번호·생년월일)를 대조하고 5 Rights를 확인했다',
      rx.hasTab
        ? '약포지·PTP 포장과 유통기한을 육안 점검하고 손으로 만지지 않은 채 약컵으로 정제를 옮겼다'
        : '시럽 단일 처방임을 확인하고 정제 준비 없이 시럽 약병의 라벨·유효기한과 상태를 점검했다',
      rx.hasSyr
        ? '시럽 병을 흔들어 라벨을 위로 두고 눈높이의 메니스커스에 맞춰 처방 용량을 정확히 계량했다'
        : '정제 단일 처방임을 확인하고 시럽 계량 없이 정제 복용으로 진행했다',
      '투약카드와 준비한 약·용량을 최종 대조하고 침상 번호와 대상자 이름을 다시 확인했다',
      '대상자를 반좌위(45~90°)로 올리고 오심·연하곤란·구강 상태를 사정했다',
      '손위생 후 대상자 곁에서 약의 효능·부작용·주의사항을 설명했다',
      '물 한 모금으로 연하를 확인한 뒤 ' + (rx.hasTab ? '정제를 한 알씩 복용시키고 ' : '') + (rx.hasSyr ? '시럽을 복용시켜 ' : '') + '삼킴을 확인했다',
      '구강 내 잔여 약물을 확인하고 편안한 체위를 도운 뒤 ' + (rx.hasTab ? '약포지와 일회용 컵' : '일회용 시럽컵') + '을 분리배출하고 마무리 손위생·간호기록지를 작성했다'
    ];
  }
  var RECORD_RESPS = ['이상 반응 없음', '복용 후 어지럼을 호소함', '오심·구역을 호소함 (보고)', '약을 삼키지 못하고 뱉음 — 재투여 여부 확인 필요'];
  var HYG_STEPS = [
    { n: '손바닥', d: '손바닥과 손바닥을 마주 대고 문지릅니다', s: '손바닥 → 손바닥', cx: 0.40, cy: 0.54 },
    { n: '손등', d: '손바닥으로 반대편 손등을 감싸 문지릅니다', s: '손등 → 손바닥', cx: 0.56, cy: 0.50 },
    { n: '손가락 사이', d: '손가락을 깍지 끼어 손가락 사이를 문지릅니다', s: '손가락 사이', cx: 0.44, cy: 0.42 },
    { n: '손가락 관절', d: '손가락 관절을 반대편 손바닥에 대고 문지릅니다', s: '손가락 관절', cx: 0.50, cy: 0.62 },
    { n: '엄지손가락', d: '엄지손가락을 감싸 쥐고 회전하며 문지릅니다', s: '엄지손가락', cx: 0.30, cy: 0.48 },
    { n: '손끝·손목', d: '반대편 손바닥에 손끝을 대고 회전한 뒤 손목까지 문지릅니다', s: '손끝 → 손목', cx: 0.55, cy: 0.72 }
  ];

  /* ── 무대 좌표 상수 (990×605) ── */
  /* v2.10.1 — 등받이 각도별 완성 침상 장면 4종(같은 환자·병실·침대): 등받이·베개·상체·골반·다리·이불이 한 덩어리로 연동.
     mouth = 각 장면에서 실측한 입 중심(무대 990×605 좌표, 오차 ≤3px). 등받이 각도는 가장 가까운 씬으로 구간 스냅. */
  var BED_SCENES = [
    { id: 'bed_20', angle: 20, file: 'bed_20.webp', mouth: { x: 317, y: 219 } },
    { id: 'bed_45', angle: 45, file: 'bed_45.webp', mouth: { x: 318, y: 217 } },
    { id: 'bed_65', angle: 65, file: 'bed_65.webp', mouth: { x: 355, y: 178 } },
    { id: 'bed_85', angle: 85, file: 'bed_85.webp', mouth: { x: 381, y: 165 } }
  ];
  function bedSceneFor(angle) {
    var a = clamp(Number(angle) || 0, 0, 90), best = BED_SCENES[0], bd = 1e9;
    for (var k = 0; k < BED_SCENES.length; k++) {
      var d = Math.abs(a - BED_SCENES[k].angle);
      if (d < bd) { bd = d; best = BED_SCENES[k]; }
    }
    return best;
  }
  var PREP = {
    blister: { x: 390, y: 245, w: 300, h: 193, pocket: { x: 503, y: 164 } },
    pouch: { x: 300, y: 400, w: 130, h: 105 },
    medCup: { x: 610, y: 240, w: 110, h: 132 },
    syrupBottle: { x: 700, y: 290, w: 85, h: 206 },
    syrupCup: { x: 585, y: 370, w: 90, h: 158, liqBottom: 432, liqTop10: 306, liqX0: 554, liqX1: 616 }
  };
  var ADMIN = {
    water: { x: 776, y: 488, w: 84, h: 129 },
    med: { x: 858, y: 488, w: 74, h: 89 },
    syrup: { x: 934, y: 488, w: 76, h: 134 }
  };
  var ADMIN_LABEL_Y = 582;   /* v2.10.1 — 8/11 컵 하단 라벨 공통 기준선(무대 y, 하단 여백 19px = GSA 8.6px) */
  var BEDTRACK = { x: 948, yTop: 210, yBottom: 505 };   /* 반좌위 각도 트랙: 위 = 90° · 아래 = 0° */
  var PREP_SLOTS = [
    [0.286, 0.238], [0.393, 0.238], [0.500, 0.238], [0.607, 0.238], [0.714, 0.238],
    [0.286, 0.640], [0.393, 0.640], [0.500, 0.640], [0.607, 0.640], [0.714, 0.640]
  ];

  /* ── SVG 아이콘 (48×48, 통일 외곽선) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'cup': return '<img src="assets/po/med_cup.webp" alt="" draggable="false">';
      case 'water': return '<img src="assets/po/water_cup.webp" alt="" draggable="false">';
      case 'syrup': return '<img src="assets/po/syrup_bottle.webp" alt="" draggable="false">';
      case 'syrupCup': return '<img src="assets/po/syrup_cup.webp" alt="" draggable="false">';
      case 'tissue': return '<img src="assets/po/tissue.webp" alt="" draggable="false">';
      case 'pouch': return '<img src="assets/po/med_pouch.webp" alt="" draggable="false">';
      case 'blister': return '<img src="assets/po/ptp_blister.webp" alt="" draggable="false">';
      case 'card': return '<svg viewBox="0 0 48 48"><rect x="8" y="10" width="32" height="28" rx="4" ' + f('#ffffff') + o + '/><rect x="8" y="10" width="32" height="8" rx="4" ' + f('#dceefc') + o + '/><path d="M14 24 h20 M14 29 h14" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/><path d="M14 34 h9" stroke="#b7c9d6" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="17" y="18" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="23" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 18 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/><path d="M24 34 c-1.6 -2.4 -1.6 -3.4 0 -5 c1.6 1.6 1.6 2.6 0 5 z" ' + f('#5ea8e8') + ' stroke="none"/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'tray': return '<svg viewBox="0 0 48 48"><path d="M5 16 h38 l-4 22 a4 4 0 0 1 -4 3 h-22 a4 4 0 0 1 -4 -3 z" ' + f('#e6eef4') + o + '/><path d="M5 16 h38" ' + o + '/></svg>';
      case 'syringe': return '<svg viewBox="0 0 48 48"><path d="M10 38 L36 12" stroke="' + OUT + '" stroke-width="7" stroke-linecap="round"/><path d="M10 38 L36 12" stroke="#e8f4fc" stroke-width="3.6" stroke-linecap="round"/><path d="M31 8 l9 9 M35 4 l9 9" ' + o + '/><path d="M8 34 l6 6 M6 40 l2 2" ' + o + '/></svg>';
      case 'swab': return '<svg viewBox="0 0 48 48"><rect x="22" y="20" width="4" height="20" rx="2" ' + f('#ffffff') + o + '/><circle cx="15" cy="16" r="5" ' + f('#ffffff') + o + '/><circle cx="24" cy="11" r="6" ' + f('#ffffff') + o + '/><circle cx="17" cy="8" r="4.6" ' + f('#f2f7fb') + o + '/><circle cx="32" cy="15" r="5.4" ' + f('#ffffff') + o + '/><circle cx="23" cy="19" r="5" ' + f('#f2f7fb') + o + '/></svg>';
      case 'sharps': return '<svg viewBox="0 0 48 48"><rect x="13" y="8" width="22" height="6" rx="2" ' + f('#ffe08a') + o + '/><path d="M11 14 h26 l-3 27 a3 3 0 0 1 -3 3 h-14 a3 3 0 0 1 -3 -3 z" ' + f('#ffd24a') + o + '/><rect x="18" y="22" width="12" height="10" rx="1.6" ' + f('#ffffff') + ' stroke="#c99a1f" stroke-width="1.8"/></svg>';
      case 'biohazard': return '<svg viewBox="0 0 48 48"><rect x="13" y="8" width="22" height="6" rx="2" ' + f('#f3a19c') + o + '/><path d="M11 14 h26 l-3 27 a3 3 0 0 1 -3 3 h-14 a3 3 0 0 1 -3 -3 z" ' + f('#e4574f') + o + '/><rect x="18" y="22" width="12" height="10" rx="1.6" ' + f('#ffffff') + ' stroke="#9c252c" stroke-width="1.8"/></svg>';
      case 'gloves': return '<svg viewBox="0 0 48 48"><path d="M17 40 v-12 l-4 -8 a2.4 2.4 0 0 1 4.4 -1.8 l3.6 6 v-14 a2.4 2.4 0 0 1 4.8 0 v11 v-13 a2.4 2.4 0 0 1 4.8 0 v13 v-9 a2.4 2.4 0 0 1 4.8 0 v11 l2 -3 a2.2 2.2 0 0 1 4 2 l-5 9 v9 z" ' + f('#e3f1fb') + o + '/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    var n = String(name || '');
    if (/물컵|물\b/.test(n)) return 'water';
    if (/시럽컵|계량컵/.test(n)) return 'syrupCup';
    if (/시럽|약병|약\(/.test(n)) return 'syrup';
    if (/투약컵|약컵|뚜껑/.test(n)) return 'cup';
    if (/PTP/.test(n)) return 'blister';
    if (/약포지|처방 약/.test(n)) return 'pouch';
    if (/투약카드|처방|출력물/.test(n)) return 'card';
    if (/휴지|티슈|타월/.test(n)) return 'tissue';
    if (/손소독제/.test(n)) return 'gelbottle';
    if (/손상성/.test(n)) return 'sharps';
    if (/의료폐기물|폐기물/.test(n)) return 'biohazard';
    if (/간호기록지|투약기록지|기록지/.test(n)) return 'record';
    if (/쟁반|트레이|곡반/.test(n)) return 'tray';
    if (/장갑/.test(n)) return 'gloves';
    if (/주사기|주사바늘|바늘|카테터|채혈침/.test(n)) return 'syringe';
    if (/소독솜|알코올/.test(n)) return 'swab';
    return 'box';
  }
  function trayList(forTool) {
    if (forTool === 'tissue') return 'tissue';
    if (forTool === 'cup') return 'cup';
    if (forTool === 'pouch') return 'pouch';
    return 'box';
  }

  /* ── 유틸 ── */
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function mmss(sec) { sec = Math.max(0, Math.floor(sec)); return pad2(Math.floor(sec / 60)) + ':' + pad2(sec % 60); }
  function stampText() { var d = new Date(); return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }

  /* ═══════════════════════════════════════════════════════════════
     상태 · 세션
     ═══════════════════════════════════════════════════════════════ */
  var S = null, M = null;

  function parseRx(rxText, oc) {
    var t = String(rxText || '');
    var o = { tab: 'Amlodipine 5mg 1정', tabName: 'Amlodipine', tabDose: '5mg', tabCount: 1, syr: '코프시럽', ml: 5.0, route: '경구(PO)', time: '08:00',
              hasTab: true, hasSyr: true, mode: 'both', effTab: '혈압 강하', effSyr: '기침 완화(진해·거담)' };
    /* OSCE 랜덤 케이스: rxFields(약명·용량·투여경로·시간)에서 처방 유형을 정확히 판별 (시럽 단일 / 정제 단일 / 정제+시럽) */
    var usedFields = false;
    if (oc && oc.rxFields && oc.rxFields.length) {
      var f = {};
      oc.rxFields.forEach(function (src) { var m = /^([^\s]+)\s+(.*)$/.exec(String(src)); if (m) f[m[1]] = m[2]; });
      if (f['약명'] || f['용량']) {
        usedFields = true;
        var med = String(f['약명'] || '').trim(), doseS = String(f['용량'] || '').trim();
        if (f['투여경로']) o.route = f['투여경로'];
        if (f['시간'] && /\d{1,2}:\d{2}/.test(f['시간'])) { var tp = f['시간'].match(/(\d{1,2}):(\d{2})/); o.time = pad2(Number(tp[1])) + ':' + tp[2]; }
        if (/mL|ml/.test(doseS)) {
          o.hasTab = false; o.hasSyr = true;
          o.syr = med || '시럽';
          o.ml = Math.min(SYR_CUP_MAX, Math.round(parseFloat(doseS) * 10) / 10 || 5.0);
          o.tab = ''; o.tabName = ''; o.tabDose = '';
        } else {
          o.hasTab = true; o.hasSyr = false;
          var nm = med.replace(/\s*\d+\s*(?:정|캡슐)$/, '').trim() || med;
          var isUnit = /정|캡슐/.test(doseS);
          var ds = /^[\d.]+\s*(?:mg|mcg|g)$/.test(doseS) ? doseS.replace(/\s+/g, '') : '';
          var unit = isUnit ? doseS : '1정';
          var unitM = /(\d+)\s*(?:정|캡슐)/.exec(doseS);
          o.tabCount = unitM ? Math.max(1, Math.min(4, Number(unitM[1]))) : 1;
          o.tabName = nm; o.tabDose = ds;
          o.tab = nm + (ds ? ' ' + ds : '') + ' ' + unit;
          o.syr = ''; o.ml = 0;
        }
        o.mode = o.hasTab && o.hasSyr ? 'both' : (o.hasTab ? 'tab' : 'syr');
      }
    }
    if (!usedFields) {
      var mt = /([A-Za-z][A-Za-z0-9-]{2,})\s*([\d.]+\s*(?:mg|mcg|g))\b/.exec(t);
      if (mt) { o.tabName = mt[1]; o.tabDose = mt[2].replace(/\s+/g, ''); o.tab = o.tabName + ' ' + o.tabDose + ' 1정'; }
      var cm = /(\d+)\s*정/.exec(t); if (cm) o.tabCount = Math.max(1, Math.min(4, Number(cm[1])));
      var ms = /(코프시럽|[가-힣]{1,6}시럽)\s*([\d.]+)\s*mL/i.exec(t);
      if (ms) { o.syr = ms[1]; o.ml = Math.round(parseFloat(ms[2]) * 10) / 10 || 5.0; }
      if (o.ml > SYR_CUP_MAX) o.ml = SYR_CUP_MAX;
      var tm = /(\d{1,2}:\d{2})/.exec(t);
      if (tm) o.time = pad2(Number(tm[1].split(':')[0])) + ':' + tm[1].split(':')[1];
      else if (/아침\s*8시/.test(t)) o.time = '08:00';
      else if (/오전\s*10시/.test(t)) o.time = '10:00';
      else if (/오후\s*2시/.test(t)) o.time = '14:00';
      o.mode = 'both';
    }
    /* 효능 1줄(약 이름 기반) */
    function effOf(name) {
      var n = String(name || '');
      if (/암로디핀|amlodipine/i.test(n)) return '혈압 강하(칼슘채널차단제)';
      if (/코프시럽/.test(n)) return '기침 완화(진해·거담)';
      if (/아세트아미노펜|acetaminophen/i.test(n)) return '해열·진통';
      if (/아목시실린|amoxicillin/i.test(n)) return '항생제 — 세균 감염 치료';
      if (/도네페질|donepezil/i.test(n)) return '치매 인지기능 개선';
      if (/몬테루카스트|montelukast/i.test(n)) return '알레르기비염·천식 증상 완화';
      if (/로사르탄|losartan/i.test(n)) return '혈압 강하(ARB)';
      if (/훼로바|철분|ferro/i.test(n)) return '철분 보충(빈혈 개선)';
      return '처방 약 복용';
    }
    o.effTab = effOf(o.tabName); o.effSyr = effOf(o.syr);
    return o;
  }
  /* v2.10.1 — 연습 모드 처방 유형 선택(정제 단일 / 시럽 단일 / 복합). OSCE는 rxFields에서 자동 판별된 값을 그대로 쓴다. */
  function applyPracticeMode(rx, mode) {
    if (!rx || !mode) return rx;
    if (mode === 'both') { rx.hasTab = true; rx.hasSyr = true; rx.mode = 'both'; }
    else if (mode === 'tab') { rx.hasTab = true; rx.hasSyr = false; rx.syr = ''; rx.ml = 0; rx.mode = 'tab'; }
    else if (mode === 'syr') { rx.hasTab = false; rx.hasSyr = true; rx.tab = ''; rx.tabName = ''; rx.tabDose = ''; rx.tabCount = 0; rx.ml = rx.ml || 5.0; rx.mode = 'syr'; }
    return rx;
  }
  function rxTypeLabel(rx) {
    rx = rx || (S && S.rx); if (!rx) return '';
    return rx.mode === 'both' ? '복합' : (rx.mode === 'tab' ? '정제' : '시럽');
  }
  function rxTypeFull(rx) {
    rx = rx || (S && S.rx); if (!rx) return '';
    return rx.mode === 'both' ? '복합(정제+시럽)' : (rx.mode === 'tab' ? '정제 단일' : '시럽 단일');
  }
  function rxLabel(rx) {
    rx = rx || (S && S.rx);
    if (!rx) return '';
    var parts = [];
    if (rx.hasTab) parts.push(rx.tab);
    if (rx.hasSyr) parts.push(rx.syr + ' ' + Number(rx.ml || 0).toFixed(1) + ' mL');
    return parts.join(' + ');
  }
  function rxDoseLabel(rx) {
    rx = rx || (S && S.rx);
    if (!rx) return '';
    var parts = [];
    if (rx.hasTab) parts.push((rx.tabCount || 1) + '정');
    if (rx.hasSyr) parts.push(Number(rx.ml || 0).toFixed(1) + ' mL');
    return parts.join(' · ');
  }
  function rxEffLabel(rx) {
    rx = rx || (S && S.rx);
    if (!rx) return '';
    var parts = [];
    if (rx.hasTab) parts.push(rx.tabName + ' ' + rx.effTab);
    if (rx.hasSyr) parts.push(rx.syr + ' ' + rx.effSyr);
    return parts.join(' · ');
  }
  function wasteNeeds() { var n = []; if (S && S.rx && S.rx.hasTab) n.push('pouch'); n.push('cup'); return n; }
  function wasteCupName(rx) {
    rx = rx || (S && S.rx) || { hasTab: true, hasSyr: true };
    if (rx.hasTab && rx.hasSyr) return '일회용 약컵·시럽컵';
    return rx.hasSyr ? '일회용 시럽컵' : '일회용 약컵';
  }
  /* v2.10.1 — 처방 제형별 물품 목록: 보관함에는 항상 정제(PTP)·시럽 약병(복수)·약컵·시럽 계량컵이 함께 놓이고,
     학생이 처방을 읽고 맞는 제형·약만 고른다. 다른 제형/다른 약은 ok:false + 전용 안내(err). */
  function buildItems(bootItems, rx) {
    rx = rx || { hasTab: true, hasSyr: true, mode: 'both' };
    var list = [];
    function add(name, ok, grp, err) {
      list.push({ i: list.length, name: name, ok: !!ok, icon: kindOf(name), grp: grp || '', err: err || '' });
    }
    ['투약카드', '물컵', '휴지', '손소독제', '간호기록지', '쟁반'].forEach(function (n) { add(n, true, 'common', ''); });
    var formErrT = '처방은 시럽이에요 — 처방에 맞는 약을 챙기세요 (시럽 약병·시럽 계량컵)';
    var formErrS = '처방은 정제예요 — 처방에 맞는 약을 챙기세요 (정제 PTP·약컵)';
    var otherErr = '처방 약과 다른 약이에요 — 처방(' + rxLabel(rx) + ')을 확인하세요';
    add('약컵(정제용)', !!rx.hasTab, 'tab-cup', rx.hasTab ? '' : formErrT);
    var tabNm = rx.hasTab ? (rx.tabName + (rx.tabDose ? ' ' + rx.tabDose : '')) : '아세트아미노펜 500mg';
    add('약(PTP ' + tabNm + ')', !!rx.hasTab, 'tab-drug', rx.hasTab ? '' : formErrT);
    var decoyT = /아세트아미노펜|acetaminophen/i.test(tabNm) ? '이부프로펜 200mg' : '아세트아미노펜 500mg';
    add('약(PTP ' + decoyT + ')', false, 'tab-decoy', rx.hasTab ? otherErr : formErrT);
    var syrNm = rx.hasSyr ? (rx.syr + ' 약병') : '코프시럽 약병';
    add('약(' + syrNm + ')', !!rx.hasSyr, 'syr-drug', rx.hasSyr ? '' : formErrS);
    var decoyS = /코프시럽/.test(syrNm) ? '아세트아미노펜 시럽 약병' : '코프시럽 약병';
    add('약(' + decoyS + ')', false, 'syr-decoy', rx.hasSyr ? otherErr : formErrS);
    add('계량컵(시럽컵)', !!rx.hasSyr, 'syr-cup', rx.hasSyr ? '' : formErrS);
    var seen = {}; list.forEach(function (x) { seen[x.name] = 1; });
    (bootItems || []).filter(function (it) {
      var n = String(it.name || ''); if (it.ok || seen[n]) return false;
      if (/약\(|PTP|약포지|약병|컵|시럽|약컵|계량/.test(n)) return false;
      return true;
    }).slice(0, 3).forEach(function (it) { add(it.name, false, 'distract', '불필요한 물품: ' + it.name + ' — 이 처치에 필요하지 않아요'); });
    return list;
  }
  function defaultPatient(rxText) {
    var p = { name: '김OO', sex: '남', age: 60, regNo: '3911042', birth: '1966-03-12', room: '내과 3병동 305호', dx: '고혈압', allergy: '없음', cc: '아침 경구약 복용 예정' };
    var m = /^([가-힣]{1,3})\(([남여])\/(\d+)\)/.exec(String(rxText || ''));
    if (m) { p.name = m[1]; p.sex = m[2]; p.age = Number(m[3]); p.birth = (2026 - p.age) + '-03-12'; }
    var rest = String(rxText || '').replace(/^[^()]*\([^)]*\)/, '');
    var segs = rest.split(/\./).map(function (s) { return s.trim(); }).filter(Boolean);
    var roomPick = '', dxPick = '';
    segs.forEach(function (seg) {
      if (/^·/.test(seg) || /등록\s*\d+/.test(seg)) {
        var mr = /등록\s*(\d{4,})/.exec(seg); if (mr && !m) p.regNo = mr[1];
        var rm = seg.replace(/^·\s*/, '').replace(/·.*$/, '').replace(/등록\s*\d+/, '').trim();
        if (rm && !roomPick) roomPick = rm;
        return;
      }
      if (seg.length <= 24 && !/^\d{1,2}[:시]/.test(seg) && !/처방|투여|투약하세요/.test(seg) && !dxPick) dxPick = seg;
    });
    if (roomPick) p.room = roomPick;
    if (dxPick) p.dx = dxPick;
    return p;
  }
  function nine(x) { return [x, x, x, x, x, x, x, x, x]; }
  function newHyg(resetDone) {
    return { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] };
  }
  function newHygDone() { var h = newHyg(); h.done = false; return h; }
  function newTab() {
    return { sub: 'inspect', inspected: false, inCup: false, touched: 0, popped: false, cupX: PREP.medCup.x, cupY: PREP.medCup.y, dragging: false };
  }
  function newSyr() {
    return { sub: 'shake', shakes: 0, labelUp: false, ml: 0, holdT: 0, lastX: 0, lastDir: 0, acc: 0, lockT: 0 };
  }
  function newRecheck() { return { rows: { drug: false, dose: false, bed: false }, done: false }; }
  function newPos() { return { angle: 15, checks: { nausea: false, dysphagia: false, oral: false }, dragging: false, done: false }; }
  function newAppr() { return { explained: false, eff: false, side: false, caution: false }; }
  function newAdm() { return { stage: 'sip', sips: 0, tabletTaken: false, syrupTaken: false, done: false }; }
  function newAfter() { return { oral: false, tissue: false, lowered: false, mouthOpen: false }; }
  function newObs() { return { checks: { se: false, fall: false, asp: false }, hold: 0, observed: false, holding: false }; }
  function newWaste() { return { sorted: { pouch: false, cup: false }, wrong: {}, done: false }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '김OO(남/60) 고혈압. 아침 8시 경구약 투여 처방 — 투약카드로 5R을 확인하고 투약하세요.';
    var pt = defaultPatient(rxText);
    if (boot && boot.patient) {
      Object.keys(boot.patient).forEach(function (k) {
        if (boot.patient[k] != null && boot.patient[k] !== '') {
          if (k === 'sex') pt.sex = (boot.patient.sex === 'F' || boot.patient.sex === '여') ? '여' : '남';
          else pt[k] = boot.patient[k];
        }
      });
    }
    if (boot && boot.osceCase && boot.osceCase.complaint) pt.cc = boot.osceCase.complaint;
    if (boot && boot.osceCase && boot.osceCase.emr && boot.osceCase.emr.dx) pt.dx = boot.osceCase.emr.dx;
    if (!pt.birth) pt.birth = (2026 - pt.age) + '-03-12';
    var rx = parseRx(rxText, boot && boot.osceCase);
    if (boot && !boot.isOsce && window.__PO2_PRACTICE_MODE) rx = applyPracticeMode(rx, window.__PO2_PRACTICE_MODE);
    var items = buildItems((boot && boot.items) || [], rx);
    var st = {
      id: 2, name: '02 경구투약', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 600, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }),
      tempId: 'tmp-' + Math.random().toString(36).slice(2, 8),
      patient: pt, rxText: rxText,
      vitals: (boot && boot.vitals) || { bp: '128/82', hr: '76', rr: '18', bt: '36.7', spo2: '98' },
      rx: rx,
      items: items,
      prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false,
      hyg: newHyg(), hyg2: newHygDone(), hyg3: newHygDone(),
      verify: { matched: { name: false, reg: false, birth: false }, checked: { pt: false, drug: false, dose: false, route: false, time: false }, explained: false, sub: 'verify' },
      tab: newTab(), syr: newSyr(), recheck: newRecheck(), pos: newPos(), appr: newAppr(),
      adm: newAdm(), after: newAfter(), obs: newObs(), waste: newWaste(), record: newRecord(),
      armed: null, drag: null, done: false, result: null, lastStepAt: Date.now(), _once: {},
      stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; })
    };
    return st;
  }
  function curStepIdx() { return S.phase === 'prep' ? 0 : S.stepIdx; }
  function curStep() { return STEPS[curStepIdx()]; }
  function addErr(kind, text, onceKey, pts) {
    if (!S) return;
    if (onceKey) { if (S._once[onceKey]) return; S._once[onceKey] = true; }
    pts = pts || 2;
    S.score = Math.max(0, S.score - pts);
    S.deductions.push({ kind: kind, text: text, pts: pts, step: STEPS[curStepIdx()].tag });
    var si = curStepIdx(); S.stepPts[si] = Math.max(0, S.stepPts[si] - pts); S.stepLog[si].ok = false; S.stepLog[si].pts = S.stepPts[si];
    fx('deduct');
    toast(text, 'warn');
    paintHud(); paintCta();
  }
  function toast(text, kind) {
    if (!M || !M.refs.toasts) return;
    try { var __tid = STEPS[curStepIdx()].id; if ((__tid === 'verify' || __tid === 'recheck') && M.refs.toasts.children.length) M.refs.toasts.innerHTML = ''; } catch (eT) {}
    var d = document.createElement('div'); d.className = 'po-toast ' + (kind || ''); d.textContent = text;
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (assets/po/*.webp + assets/iv/*.webp 재사용 + 최소 UI 오버레이)
     ═══════════════════════════════════════════════════════════════ */
  function img(href, x, y, w, h) {
    return '<image href="assets/po/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function svgDefs() {
    return '<defs>' +
      '<clipPath id="po-syrclip"><rect x="' + PREP.syrupCup.liqX0 + '" y="' + (PREP.syrupCup.liqTop10 - 8) + '" width="' + (PREP.syrupCup.liqX1 - PREP.syrupCup.liqX0) + '" height="' + (PREP.syrupCup.liqBottom - PREP.syrupCup.liqTop10 + 8) + '"/></clipPath>' +
      '<linearGradient id="poSyrupG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8a04c"/><stop offset="1" stop-color="#b96a22"/></linearGradient>' +
      '</defs>';
  }
  function cartScene() {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605);
  }
  function prepScene() {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + img('prep_tray.webp', 0, 0, 990, 605);
  }
  function wasteScene() {
    var rx = (S && S.rx) || { hasTab: true, hasSyr: true };
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + img('waste_po.webp', 0, 0, 990, 605);
    h += '<text x="305" y="556" text-anchor="middle" font-size="16" font-weight="800" fill="#0d5f63">일반 폐기물함</text>' +
         '<text x="305" y="576" text-anchor="middle" font-size="12" font-weight="700" fill="#2e7d82">' + (rx.hasTab ? '약포지 · PTP 포장' : '포장재 · 티슈(일반)') + '</text>';
    h += '<text x="682" y="556" text-anchor="middle" font-size="16" font-weight="800" fill="#8c2a2a">의료폐기물 전용 용기</text>' +
         '<text x="682" y="576" text-anchor="middle" font-size="12" font-weight="700" fill="#a84848">' + (rx.hasSyr ? '일회용 시럽컵 · 티슈' : '일회용 약컵 · 티슈') + '</text>';
    return h;
  }
  /* v2.10.1 — 등받이 각도별 완성 침상 장면(같은 환자·병실·침대). 등받이·베개·머리·목·어깨·상체·골반·다리·이불이 한 덩어리로 연동.
     입 좌표는 각 장면에서 실측한 mouthStage(angle) — 등받이 각도는 가장 가까운 씬으로 구간 스냅. */
  function mouthStage(angle) {
    var sc = bedSceneFor(angle);
    return { x: sc.mouth.x, y: sc.mouth.y, scene: sc.id };
  }
  function bedScene(extra) {
    var sc = bedSceneFor(S && S.pos ? S.pos.angle : 20);
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' +
      '<image id="po-bedimg" href="assets/po/' + sc.file + '" x="0" y="0" width="990" height="605" preserveAspectRatio="none"/>';
    if (extra) h += extra;
    return h;
  }
  function tabletSpots(count) {
    var out = [];
    count = Math.max(1, Number(count) || 1);
    for (var k = 0; k < count; k++) out.push({ dx: (k - (count - 1) / 2) * 20, dy: count > 1 ? (k % 2 ? 5 : -5) : 0 });
    return out;
  }
  /* 3/4 정제·시럽 처치대 (PTP · 약컵 · 시럽병 · 시럽컵 · 약포지) */
  function prepPartsSVG(o) {
    o = o || {};
    var p = S.tab, y = S.syr, rx = S.rx || { hasTab: true, hasSyr: true };
    var h = '';
    if (rx.hasTab) {
      /* 약포지(왼쪽 아래) */
      h += img('med_pouch.webp', PREP.pouch.x - PREP.pouch.w / 2, PREP.pouch.y - PREP.pouch.h / 2, PREP.pouch.w, PREP.pouch.h);
      /* PTP 블리스터 */
      h += img('ptp_blister.webp', PREP.blister.x - PREP.blister.w / 2, PREP.blister.y - PREP.blister.h / 2, PREP.blister.w, PREP.blister.h);
      /* 블리스터 위 정제(아직 꺼내지 않음) — 손 터치 감점 타겟 */
      if (!p.inCup && !p.popped) {
        var tw = 54, th = 44;
        h += '<g id="po-tabletg" transform="translate(' + PREP.blister.pocket.x + ' ' + PREP.blister.pocket.y + ')">';
        tabletSpots(rx.tabCount || 1).forEach(function (sp) {
          h += '<image href="assets/po/tablet.webp" x="' + (-tw / 2 + sp.dx).toFixed(1) + '" y="' + (-th / 2 + sp.dy).toFixed(1) + '" width="' + tw + '" height="' + th + '"/>';
        });
        h += '</g>';
      }
    }
    if (rx.hasSyr) {
    /* 시럽 계량컵 + 액체 */
    var sc = PREP.syrupCup;
    var ml = (o.showMl != null) ? o.showMl : (y ? y.ml : 0);
    var lvlY = sc.liqBottom - (clamp(ml, 0, SYR_CUP_MAX) / SYR_CUP_MAX) * (sc.liqBottom - sc.liqTop10);
    h += '<g id="po-syrcupg">';
    h += img('syrup_cup.webp', sc.x - sc.w / 2, sc.y - sc.h / 2, sc.w, sc.h);
    h += '<g clip-path="url(#po-syrclip)"><rect id="po-syrliq" x="' + sc.liqX0 + '" y="' + lvlY.toFixed(1) + '" width="' + (sc.liqX1 - sc.liqX0) + '" height="' + Math.max(0, sc.liqBottom - lvlY).toFixed(1) + '" fill="url(#poSyrupG)" opacity=".86"/></g>';
    h += '<line id="po-syrline" x1="' + sc.liqX0 + '" y1="' + lvlY.toFixed(1) + '" x2="' + sc.liqX1 + '" y2="' + lvlY.toFixed(1) + '" stroke="#7a3d0a" stroke-width="1.8" opacity="' + (ml > 0.05 ? '1' : '0') + '"/>';
    /* 눈금 텍스트(2.5 / 5 / 7.5 / 10 mL) */
    [2.5, 5, 7.5, 10].forEach(function (v) {
      var yy = sc.liqBottom - (v / SYR_CUP_MAX) * (sc.liqBottom - sc.liqTop10);
      h += '<line x1="' + (sc.liqX0 - 6) + '" y1="' + yy.toFixed(1) + '" x2="' + (sc.liqX0 + 6) + '" y2="' + yy.toFixed(1) + '" stroke="#1f5f9e" stroke-width="1.6"/>';
      h += '<text x="' + (sc.liqX0 - 9) + '" y="' + (yy + 3.5).toFixed(1) + '" text-anchor="end" font-size="10.5" font-weight="800" fill="#1f5f9e" paint-order="stroke" stroke="#ffffff" stroke-width="2.6">' + (v === 10 ? '10' : String(v)) + '</text>';
    });
    h += '</g>';
    /* 시럽 병 (흔들기·라벨 위로·따르기 위치/회전) */
    var bx = PREP.syrupBottle.x, by = PREP.syrupBottle.y, brot = 0;
    if (y) {
      if (y.sub === 'label') brot = y.labelUp ? 0 : 180;
      if (y.sub === 'pour' || y.sub === 'done') { bx = 652; by = 252; brot = -52; }
    }
    h += '<g id="po-bottleg" transform="translate(' + bx.toFixed(1) + ' ' + by.toFixed(1) + ') rotate(' + brot + ')">' +
      '<image href="assets/po/syrup_bottle.webp" x="' + (-PREP.syrupBottle.w / 2) + '" y="' + (-PREP.syrupBottle.h / 2) + '" width="' + PREP.syrupBottle.w + '" height="' + PREP.syrupBottle.h + '"/>' +
      (y && y.sub === 'label' && !y.labelUp ? '<text x="0" y="6" text-anchor="middle" font-size="22" font-weight="900" fill="#c43c57">↻</text>' : '') +
      '</g>';
    }
    if (rx.hasTab) {
      /* 약컵(정제용) — 드래그 가능, 안에 정제가 들어가면 표시 */
      var pc = (o.cupX != null) ? o.cupX : PREP.medCup.x, py = (o.cupY != null) ? o.cupY : PREP.medCup.y;
      h += '<g id="po-medcupg" transform="translate(' + pc.toFixed(1) + ' ' + py.toFixed(1) + ')">' +
        img('med_cup.webp', -PREP.medCup.w / 2, -PREP.medCup.h / 2, PREP.medCup.w, PREP.medCup.h);
      if (p.inCup || (o.cupFilled)) {
        tabletSpots(rx.tabCount || 1).forEach(function (sp) {
          h += '<image href="assets/po/tablet.webp" x="' + (-19 + sp.dx * 0.62).toFixed(1) + '" y="' + (18 + sp.dy * 0.5).toFixed(1) + '" width="38" height="31"/>';
        });
      }
      h += '</g>';
    }
    return h;
  }
  /* 8/11 투약 실행 — 침대 옆 컵 3개(물컵·약컵·시럽컵) */
  function adminCupsSVG() {
    var a = S.adm, rx = S.rx || { hasTab: true, hasSyr: true, tabCount: 1 };
    function cup(key) {
      var c = ADMIN[key];
      var h = '<g id="po-cup-' + key + '" class="po-cupg" data-cup="' + key + '" transform="translate(' + c.x + ' ' + c.y + ')">';
      h += '<rect x="' + (-c.w / 2 - 6) + '" y="' + (-c.h / 2 - 4) + '" width="' + (c.w + 12) + '" height="' + (c.h + 8) + '" rx="10" fill="rgba(255,255,255,.55)" stroke="#c5dcee" stroke-width="1.5"/>';
      h += '<image href="assets/po/' + (key === 'water' ? 'water_cup.webp' : key === 'med' ? 'med_cup.webp' : 'syrup_cup.webp') + '" x="' + (-c.w / 2) + '" y="' + (-c.h / 2) + '" width="' + c.w + '" height="' + c.h + '"/>';
      if (key === 'med' && !a.tabletTaken) {
        tabletSpots(rx.tabCount || 1).forEach(function (sp) {
          h += '<image href="assets/po/tablet.webp" x="' + (-18 + sp.dx * 0.58).toFixed(1) + '" y="' + (10 + sp.dy * 0.6).toFixed(1) + '" width="36" height="30"/>';
        });
      }
      if (key === 'syrup' && !a.syrupTaken) {
        var lvl = c.h * 0.56;
        h += '<rect x="' + (-c.w / 2 + 9) + '" y="' + (c.h / 2 - lvl) + '" width="' + (c.w - 18) + '" height="' + (lvl - 12) + '" rx="4" fill="#d98c3a" opacity=".78"/>';
      }
      var lbl = key === 'water' ? '물컵' : key === 'med' ? ('약컵(' + (rx.tabCount || 1) + '정)') : '시럽컵';
      /* v2.10.1 — 844×390에서도 읽히도록 17px + 흰 테두리, 하단 공통 기준선(여백 15px), 컵 간격 안에서 겹치지 않는 라벨 */
      h += '<text x="0" y="' + (ADMIN_LABEL_Y - c.y) + '" text-anchor="middle" font-size="17" font-weight="800" fill="#17364d" paint-order="stroke" stroke="#ffffff" stroke-width="5" stroke-linejoin="round">' + lbl + '</text>';
      h += '</g>';
      return h;
    }
    var out = cup('water');
    if (rx.hasTab) out += cup('med');
    if (rx.hasSyr) out += cup('syrup');
    return out;
  }

  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    return '<div class="po-root" id="po-root">' +
      '<header class="po-top">' +
        '<button type="button" class="po-home" data-act="po-home" aria-label="술기 목록으로"><svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg></button>' +
        '<div class="po-ttl"><small>핵심기본간호술 4.1판 · 평가항목 2</small><b>경구투약 · 5 Rights · 적절한 체위</b></div>' +
        '<div class="po-hudsp"></div>' +
        '<div class="po-hudright">' +
          '<button type="button" class="po-pill" id="po-hyg-soap" data-act="po-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="po-pill" id="po-hyg-gel" data-act="po-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="po-clock">⏱ <span id="po-elapsed">00:00</span><em>/ 10:00</em></div>' +
          '<div class="po-score" id="po-score">100<small>점</small><em id="po-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="po-chartbtn" data-act="po-emr" aria-label="EMR 전자 의무기록 열기"><svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg></button>' +
        '</div>' +
      '</header>' +
      '<div class="po-stepbar"><b id="po-steplabel">1/11 물품 준비</b><button type="button" class="po-rxchip" id="po-rxchip" data-act="po-rx-cycle" aria-label="현재 처방 유형 (연습 모드에서는 눌러서 바꾸기)"></button><div class="po-prog" id="po-prog"></div></div>' +
      '<div class="po-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="po-inst-tx"></p><div class="po-ctawrap" id="po-cta"></div></div>' +
      '<div class="po-body">' +
        '<main class="po-stage" id="po-stage">' +
          '<div class="po-frame" id="po-frame">' +
            '<svg class="po-svg" id="po-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="po-ov" id="po-ov"></div>' +
          '</div>' +
          '<div class="po-toasts" id="po-toasts"></div>' +
        '</main>' +
        '<aside class="po-tray" id="po-tray">' +
          '<div class="po-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="po-traytitle">필요한 물품</span></b><small id="po-traysub">눌러서 선택하거나 무대로 끌어다 놓으세요</small></div>' +
          '<div class="po-tray-list" id="po-tray-list"></div>' +
          '<div class="po-tray-ind" id="po-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="po-fx"></div>' +
    '</div>';
  }

  function isFloatingBarEnv() {
    try { return /GSA\//i.test(navigator.userAgent || ''); } catch (e) { return false; }
  }
  function syncViewport() {
    if (!M || !M.root) return;
    try {
      var vv = window.visualViewport;
      var h = vv && vv.height ? Math.round(vv.height) : window.innerHeight;
      var t = vv && vv.offsetTop ? Math.round(vv.offsetTop) : 0;
      if (h > 0) M.root.style.setProperty('--po-vh', h + 'px');
      M.root.style.setProperty('--po-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#po-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#po-elapsed'), score: host.querySelector('#po-score'), delta: host.querySelector('#po-delta'),
      hygSoap: host.querySelector('#po-hyg-soap'), hygGel: host.querySelector('#po-hyg-gel'),
      steplabel: host.querySelector('#po-steplabel'), prog: host.querySelector('#po-prog'), instTx: host.querySelector('#po-inst-tx'),
      stage: host.querySelector('#po-stage'), frame: host.querySelector('#po-frame'), svg: host.querySelector('#po-svg'), ov: host.querySelector('#po-ov'),
      cta: host.querySelector('#po-cta'), toasts: host.querySelector('#po-toasts'), tray: host.querySelector('#po-tray'), trayList: host.querySelector('#po-tray-list'),
      trayInd: host.querySelector('#po-tray-ind'), trayTitle: host.querySelector('#po-traytitle'), traySub: host.querySelector('#po-traysub'), fx: host.querySelector('#po-fx'),
      rxchip: host.querySelector('#po-rxchip')
    };
    if (isFloatingBarEnv()) M.root.classList.add('po-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '2po|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__PO2_SESSION && window.__PO2_SESSION.key === sessionKey && window.__PO2_SESSION.S && !window.__PO2_SESSION.S.done) {
      S = window.__PO2_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(2);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__PO2_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    try { BED_SCENES.forEach(function (sc) { var im = new Image(); im.src = 'assets/po/' + sc.file; }); } catch (ePre) {}
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-posim', '1');
    syncViewport();
    bindEvents();
    layoutFrame();
    paintAll();
    M.simHash = location.hash || '#/';
    if (!M.resumed) {
      M.guardArmed = true; S._guardArmed = true;
      pushHistoryGuard();
    } else {
      M.guardArmed = !!S._guardArmed;
    }
    if (M.refs.elapsed) M.refs.elapsed.textContent = '00:00';
    M.last = performance.now();
    M.raf = requestAnimationFrame(loop);
  }
  function unmount(keepSession) {
    if (!M) return;
    M.dead = true;
    if (M.raf) cancelAnimationFrame(M.raf);
    unbindEvents();
    if (M.ghost && M.ghost.parentNode) M.ghost.parentNode.removeChild(M.ghost);
    if (M.host) M.host.innerHTML = '';
    document.documentElement.removeAttribute('data-sim2d');
    document.documentElement.removeAttribute('data-posim');
    M = null;
    if (!keepSession) { window.__PO2_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ posimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
  }
  function onPopStateWin() {
    if (!M || M.dead || !S || M.leaving || M._exiting) return;
    var onSim = ((location.hash || '#/') === M.simHash);
    if (!onSim) return;
    if (S.done && S.result) { exitToHome(); return; }
    if (!M.exitAsk) { M.exitAsk = true; syncModals(); }
  }
  function onBeforeUnloadWin(e) {
    if (!M || M.dead || !S || M.leaving || M._exiting) return;
    if (S.done && S.result) return;
    e.preventDefault(); e.returnValue = ''; return '';
  }
  function askExitConfirm() {
    if (!M || !S) return;
    if (S.done && S.result) { exitToHome(); return; }
    M.exitAsk = true; syncModals();
  }
  function stayInSim() {
    if (!M) return;
    M.exitAsk = false;
    if (M.guardArmed) pushHistoryGuard();
    syncModals();
  }
  function exitToHome() {
    if (!M) return;
    var br = M.bridge; var isO = !!(br && br.isOsce && br.isOsce());
    M._exiting = true; M.leaving = true; M.exitAsk = false;
    try { window.removeEventListener('popstate', M._onPop); } catch (eP) {}
    try { window.removeEventListener('beforeunload', M._onBeforeUnload); } catch (eB) {}
    try { unmount(false); } catch (e) {}
    try { window.__PO2_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-posim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
    if (isO) {
      if (br && br.exit) { try { br.exit(true); } catch (eO) {} return; }
      if (br && br.exitOsce) { try { br.exitOsce('#/osce'); } catch (eO2) {} return; }
    }
    try { location.replace('#/'); } catch (e2) { try { location.hash = '#/'; } catch (e2b) {} }
    var forceHome = function () {
      try {
        if ((location.hash || '#/') !== '#/') { try { location.replace('#/'); } catch (e4) { try { location.hash = '#/'; } catch (e4b) {} } }
      } catch (e5) {}
      try {
        if (!document.getElementById('po-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
      } catch (e6) {}
    };
    setTimeout(forceHome, 60);
    setTimeout(forceHome, 300);
  }
  function layoutFrame() {
    if (!M) return;
    var st = M.refs.stage.getBoundingClientRect();
    var aw = Math.max(10, st.width), ah = Math.max(10, st.height);
    var ar = FW / FH, w, h;
    if (aw / ah > ar) { h = ah; w = h * ar; } else { w = aw; h = w / ar; }
    w = Math.floor(w); h = Math.floor(h);
    var fr = M.refs.frame;
    fr.style.width = w + 'px'; fr.style.height = h + 'px';
    fr.style.left = Math.floor((aw - w) / 2) + 'px';
    fr.style.top = Math.floor((ah - h) / 2) + 'px';
    M.root.style.setProperty('--po-fw', w + 'px');
    updateTrayInd();
  }
  function updateTrayInd() {
    if (!M) return;
    var list = M.refs.trayList, ind = M.refs.trayInd;
    if (!list || !ind) return;
    var lr = list.getBoundingClientRect();
    if (list.scrollHeight <= list.clientHeight + 2) { ind.style.display = 'none'; return; }
    var tr = M.refs.tray.getBoundingClientRect();
    var trackTop = lr.top + 6, trackH = lr.height - 12;
    var th = Math.max(22, trackH * list.clientHeight / list.scrollHeight);
    var maxScroll = list.scrollHeight - list.clientHeight;
    var ty = trackTop + (trackH - th) * (list.scrollTop / (maxScroll || 1));
    ind.style.display = 'block';
    ind.style.right = (tr.right - lr.right + 3) + 'px';
    ind.style.top = (ty - tr.top) + 'px';
    ind.style.height = th + 'px';
  }
  function frameBox() {
    if (!M || !M.refs.frame) return null;
    var r = M.refs.frame.getBoundingClientRect();
    return { left: r.left, top: r.top, w: r.width, h: r.height };
  }
  function uvFromClient(cx, cy) {
    var f = frameBox(); if (!f || !f.w || !f.h) return null;
    return { u: (cx - f.left) / f.w, v: (cy - f.top) / f.h, x: cx - f.left, y: cy - f.top };
  }
  function inFrame(uv, pad) { pad = pad == null ? 0.03 : pad; return !!uv && uv.u >= -pad && uv.u <= 1 + pad && uv.v >= -pad && uv.v <= 1 + pad; }

  /* ═══════════════════════════════════════════════════════════════
     페인트 (HUD · 단계바 · 안내 · 무대 · 오버레이 · 트레이 · CTA)
     ═══════════════════════════════════════════════════════════════ */
  function paintAll() {
    paintHud(); paintStepbar(); paintInst(); paintTray(); layoutFrame(); paintScene(); paintOverlay(); paintCta(); updateLive(); syncModals();
  }
  function hygNeedAt() {
    var i = curStepIdx();
    if (i === 1) return 'hyg';
    if (i === 6) return 'hyg2';
    if (i === 10) return 'hyg3';
    return '';
  }
  function hygDoneAt() {
    var i = curStepIdx();
    if (i === 1) return S.hyg.count > 0;
    if (i === 6) return !!S.hyg2.done;
    if (i === 10) return !!S.hyg3.done;
    if (i === 0) return false;
    if (i >= 7) return true;
    return S.hyg.count > 0;
  }
  function paintHud() {
    if (!M) return;
    var sc = M.refs.score;
    sc.className = 'po-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="po-delta"></em>';
    var hs = M.refs.hygSoap, hg = M.refs.hygGel;
    var need = hygNeedAt(), done = hygDoneAt();
    [hs, hg].forEach(function (el) {
      if (!el) return;
      el.classList.toggle('done', done);
      el.classList.toggle('need', !!need && !done);
    });
    var hsS = hs && hs.querySelector('small'); if (hsS) hsS.textContent = done ? '완료 ✓' : '손위생';
    var hgS = hg && hg.querySelector('small'); if (hgS) hgS.textContent = done ? '완료 ✓' : '펌프';
  }
  function stepTag(i) {
    var t = STEPS[i].tag, rx = S && S.rx;
    if (!rx) return t;
    if (i === 2 && !rx.hasTab) return '정제 해당 없음(시럽 단일)';
    if (i === 3 && !rx.hasSyr) return '시럽 해당 없음(정제 단일)';
    if (i === 7) return rx.mode === 'both' ? '물 한 모금→정제→시럽 복용' : (rx.mode === 'tab' ? '물 한 모금→정제 복용' : '물 한 모금→시럽 복용');
    return t;
  }
  function paintStepbar() {
    if (!M) return;
    var i = curStepIdx();
    try { M.root.setAttribute('data-step', STEPS[i].id); } catch (eSt) {}
    M.refs.steplabel.textContent = (i + 1) + '/11 ' + stepTag(i);
    var rc = M.refs.rxchip || document.getElementById('po-rxchip');
    if (rc && S && S.rx) {
      rc.innerHTML = '처방 · <i class="tp tp-' + S.rx.mode + '">' + esc(rxTypeLabel(S.rx)) + '</i><span class="tx">' + esc(rxLabel()) + ' · PO · ' + esc(S.rx.time) + '</span>';
      rc.setAttribute('data-mode', S.rx.mode);
    }
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') return '처방을 먼저 확인하세요 — ' + rxTypeFull() + ': ' + rxLabel() + ' · ' + S.rx.route + ' · ' + S.rx.time + '. 필요한 물품 ' + S.items.filter(function (x) { return x.ok; }).length + '개를 눌러 카트에 담으세요. 불필요·처방 불일치 물품은 −2점';
    if (step === 'verify') return '손위생 후 5 Rights와 입원팔찌↔EMR(성명·등록번호·생년월일)를 대조하고 대상자에게 목적·절차를 설명하세요.';
    if (step === 'tablet') {
      var t = S.tab;
      if (!S.rx.hasTab) return '이 처방은 시럽 단일 처방이에요 — 정제 준비 없이 [시럽 계량으로 →]를 누르세요.';
      if (t.sub === 'inspect') return 'PTP 약포지의 유통기한과 포장 상태(파손·변질)를 육안으로 점검하세요. (정제 ' + (S.rx.tabCount || 1) + '정)';
      if (t.sub === 'transfer') return '약은 손으로 직접 만지지 않아요 — 약컵을 끌어 PTP 위로 가져가 정제 ' + (S.rx.tabCount || 1) + '정을 약컵에 덜어내세요.';
      return '정제 준비 완료 — 다음 단계로.';
    }
    if (step === 'syrup') {
      var y = S.syr;
      if (!S.rx.hasSyr) return '이 처방은 정제 단일 처방이에요 — 시럽 계량 없이 [재확인으로 →]를 누르세요.';
      if (y.sub === 'shake') return '시럽 병을 누르거나 좌우로 흔들어 충분히 섞으세요. (' + y.shakes + '/' + SHAKE_NEED + '회)';
      if (y.sub === 'label') return '병을 눌러 라벨을 위로 돌리세요 — 라벨이 손바닥에 묻지 않게 합니다.';
      if (y.sub === 'pour') return '손잡이를 위로 끌어 눈높이에서 메니스커스(액체 오목면 아래)를 ' + S.rx.ml.toFixed(1) + ' mL 선에 맞춘 뒤 놓으세요.';
      return '시럽 계량 완료 — 다음 단계로.';
    }
    if (step === 'recheck') return '투약카드와 준비한 약·용량(' + rxLabel() + ')을 최종 대조하고 침상 번호·대상자 이름을 다시 확인하세요.';
    if (step === 'position') {
      var p = S.pos;
      if (p.angle < ANG_TARGET_LO) return '오른쪽 등받이 손잡이를 위로 끌어 상체를 반좌위(45~90°)로 올리세요. (현재 ' + Math.round(p.angle) + '°)';
      return '오심·연하곤란·구강 상태를 사정하고 [체위·사정 완료]를 누르세요.';
    }
    if (step === 'approach') {
      if (!S.hyg2.done) return '대상자 곁으로 이동해 손위생(손소독제 또는 물과 비누)을 먼저 수행하세요.';
      if (!S.appr.explained) return '약의 효능·부작용·주의사항을 대상자에게 설명하고 세 항목을 확인하세요.';
      return '투약 설명 완료 — [확인 완료]를 누르세요.';
    }
    if (step === 'administer') {
      var a = S.adm;
      if (a.done) return '투약 실행 완료 — 다음 단계로.';
      if (a.stage === 'sip') return '물컵을 대상자 입으로 끌어다 놓으세요 — 물 한 모금으로 연하곤란을 먼저 확인합니다.';
      if (a.stage === 'tablet') return '약컵(정제 ' + (S.rx.tabCount || 1) + '정)을 입으로 끌어다 놓으세요 — 약은 한 번에 한 알씩 복용합니다.';
      if (a.stage === 'syrup') return '시럽컵(' + S.rx.ml.toFixed(1) + ' mL)을 입으로 끌어다 놓으세요 — ' + (S.rx.hasTab ? '정제 복용 후 물약을 복용합니다.' : '물 한 모금 후 시럽을 복용합니다.');
      return '물컵을 한 번 더 입으로 가져가 남은 약을 삼키도록 돕고 삼킴을 확인하세요.';
    }
    if (step === 'aftercare') {
      var f = S.after;
      if (!f.oral) return '대상자 입을 눌러 입 안·혀 밑에 남은 약이 없는지 확인하세요.';
      if (!f.tissue) return '오른쪽에서 티슈를 선택한 뒤 입가를 닦아 주세요.';
      if (!f.lowered) return '등받이 손잡이를 아래로 끌어 편안한 체위(' + BED_REST_LO + '~' + BED_REST_HI + '°)로 낮춰 주세요.';
      return '구강 확인·마무리 완료 — 다음 단계로.';
    }
    if (step === 'observe') {
      var o = S.obs;
      var n = (o.checks.se ? 1 : 0) + (o.checks.fall ? 1 : 0) + (o.checks.asp ? 1 : 0);
      if (n < 3) return '부작용·낙상·흡인 주의사항을 교육하고 세 항목을 확인하세요. (' + n + '/3)';
      if (!o.observed) return '[불편감 확인]을 3초 동안 누르고 있으면 관찰이 완료됩니다.';
      return '관찰·교육 완료 — 다음 단계로.';
    }
    if (step === 'record') {
      var w = S.waste;
      var __needs = wasteNeeds();
      var n2 = (__needs.indexOf('pouch') >= 0 && w.sorted.pouch ? 1 : 0) + (w.sorted.cup ? 1 : 0);
      if (n2 < __needs.length) return S.rx.hasTab ? '폐기물을 알맞은 용기로 끌어다 버리세요. 약포지·PTP 포장은 일반 폐기물함, ' + wasteCupName(S.rx) + '은 의료폐기물 전용 용기!' : wasteCupName(S.rx) + '은 의료폐기물 전용 용기로 끌어다 버리세요!';
      if (!S.hyg3.done) return '마무리 손위생을 수행하세요. (손소독제 펌프 또는 물과 비누)';
      return '간호기록지를 작성하고 서명하세요.';
    }
    return '';
  }
  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="po-cd-in"><span class="po-cd-ring"><i id="po-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="po-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="po-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('po-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('po-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }

  function drugCardHTML() {
    var p = S.patient, rx = S.rx;
    return '<div class="po-card po-drugcard po-noptr">' +
      '<div class="lb">처방 · 대상자</div>' +
      '<div class="nm">' + esc(p.name) + ' <small>' + esc(p.sex) + '/' + esc(p.age) + ' · ' + esc(p.regNo) + ' · ' + esc(p.room) + '</small></div>' +
      '<div class="rx">' + esc(p.dx) + '<br><b>' + esc(rxLabel()) + ' · ' + esc(rx.route) + ' · ' + esc(rx.time) + '</b></div>' +
      '</div>';
  }
  function verifyPanelHTML() {
    var v = S.verify, p = S.patient, rx = S.rx;
    function mrow(k, lb, val) {
      return '<button type="button" class="po-wrow' + (v.matched[k] ? ' on' : '') + '" data-act="po-match" data-k="' + k + '"><span><small>' + lb + '</small><br>' + esc(val) + '</span></button>';
    }
    function rrow(k, val) {
      return '<button type="button" class="po-rrow' + (v.checked[k] ? ' on' : '') + '" data-act="po-right" data-k="' + k + '"><span><small>' + RIGHT_LABELS[k] + '</small> · ' + esc(val) + '</span></button>';
    }
    return '<div class="po-verifypanel" id="po-verifypanel">' +
      drugCardHTML() +
      '<div class="po-card po-rights" id="po-rights">' +
        '<div class="t">📋 투약카드 · 5 Rights 확인</div>' +
        rrow('pt', p.name + ' (' + p.sex + '/' + p.age + ') · ' + p.regNo) +
        rrow('drug', rxLabel()) +
        rrow('dose', rxDoseLabel()) +
        rrow('route', rx.route + ' (입으로)') +
        rrow('time', rx.time) +
      '</div>' +
      '<div class="po-card po-wristcard" id="po-wristcard">' +
        '<div class="hd">📋 입원팔찌 ↔ EMR 대조</div>' +
        mrow('name', '성명', p.name) + mrow('reg', '등록번호', p.regNo) + mrow('birth', '생년월일', p.birth) +
        '<button type="button" class="po-wrow' + (v.explained ? ' on' : '') + '" data-act="po-explain"><span><small>환자 설명</small><br>경구투약 목적·복용법 안내</span></button>' +
      '</div>' +
    '</div>';
  }
  function recheckCardHTML() {
    var r = S.recheck, p = S.patient, rx = S.rx;
    function row(k, t, v) {
      return '<button type="button" class="po-rrow' + (r.rows[k] ? ' on' : '') + '" data-act="po-recheck" data-k="' + k + '"><span><small>' + t + '</small><br>' + esc(v) + '</span></button>';
    }
    var all = r.rows.drug && r.rows.dose && r.rows.bed;
    return '<div class="po-card po-recheckcard" id="po-recheckcard">' +
      '<div class="t">✅ 투약 직전 재확인</div>' +
      row('drug', '약 이름·용량 최종 대조', rxLabel()) +
      row('dose', '준비한 약·용량 확인', (rx.hasTab ? ('정제 ' + (rx.tabCount || 1) + '정(약컵)' + (rx.hasSyr ? ' · ' : '')) : '') + (rx.hasSyr ? ('시럽 ' + (S.syr.ml || rx.ml).toFixed(1) + ' mL') : '')) +
      row('bed', '침상 번호·대상자 이름', p.room + ' · ' + p.name) +
      '<button type="button" class="po-cta po-recheckbtn" data-act="po-recheck-done"' + (all ? '' : ' disabled') + '>최종 대조 완료 →</button></div>';
  }
  function posCardHTML() {
    var p = S.pos;
    function row(k, t) {
      return '<button type="button" class="po-rrow' + (p.checks[k] ? ' on' : '') + '" data-act="po-pos-check" data-k="' + k + '"><span><small>' + t + '</small></span></button>';
    }
    return '<div class="po-card po-sidecard po-poscard" id="po-poscard">' +
      '<div class="t">🛏 대상자 체위 · 연하 사정</div>' +
      '<div class="v"><span id="po-ang">' + Math.round(p.angle) + '</span><small>° · 목표 45~90°</small></div>' +
      row('nausea', '오심·구토 없음') + row('dysphagia', '연하곤란 없음 — 침 삼킴 양호') + row('oral', '구강 점막 촉촉 · 염증 없음') +
      '<div class="note">등받이 손잡이를 위로 끌어 상체를 올린 뒤 사정하세요</div></div>';
  }
  function apprCardHTML() {
    var a = S.appr;
    function row(k, t) {
      return '<button type="button" class="po-rrow' + (a[k] ? ' on' : '') + '" data-act="po-appr" data-k="' + k + '"><span><small>' + t + '</small></span></button>';
    }
    return '<div class="po-card po-sidecard po-apprcard" id="po-apprcard">' +
      '<div class="t">💬 투약 설명 (효능·부작용)</div>' +
      row('eff', '효능 — ' + rxEffLabel()) +
      row('side', '부작용 — 어지럼·메스꺼움·발진 등 이상 반응 관찰') +
      row('caution', '주의 — 일어날 때 천천히, 물과 함께, 어지러우면 보고') +
      '<div class="note">설명 후 의문사항이 있으면 질문하도록 합니다</div></div>';
  }
  function obsCardHTML() {
    var o = S.obs;
    function row(k, t) {
      return '<button type="button" class="po-rrow' + (o.checks[k] ? ' on' : '') + '" data-act="po-obs-check" data-k="' + k + '"><span><small>' + t + '</small></span></button>';
    }
    var pct = Math.round(Math.min(1, (o.hold || 0) / OBS_HOLD) * 100);
    return '<div class="po-card po-sidecard po-obscard" id="po-obscard">' +
      '<div class="t">👀 관찰 · 교육</div>' +
      row('se', '부작용 관찰 — 어지럼·기립성 저혈압·부종') + row('fall', '낙상 주의 — 일어날 때 천천히, 난간 확인') + row('asp', '흡인 주의 — 물과 함께 한 알씩, 식후 눕지 않기') +
      '<button type="button" class="po-obsbtn' + (o.observed ? ' on' : '') + '" id="po-obsbtn"><span>불편감 확인 · 3초 관찰</span><span class="hbar"><i id="po-obsbar" style="width:' + pct + '%"></i></span></button>' +
      '<div class="note" id="po-obsnote">' + (o.observed ? '불편감 없음 ✓ 관찰 완료' : '버튼을 3초 동안 누르고 있으면 관찰이 완료됩니다') + '</div></div>';
  }
  function mouthInsetHTML() {
    return '<div class="po-inset po-mouthinset" id="po-mouthinset"><b>구강 확인 — 입 벌림</b><span class="bev">잔여 약 없음 ✓</span>' +
      '<img src="assets/po/mouth_check.webp" alt="구강 확인" draggable="false">' +
      '<div class="note">혀 밑·볼 주머니에 남은 약이 없는지 확인</div></div>';
  }
  function hotHTML(u, v, r, label, data, cls) {
    var wPct = (r * 2) / FW * 100, hPct = (r * 2) / FH * 100;
    return '<button type="button" class="po-hot ' + (cls || '') + '" style="left:' + (u / FW * 100).toFixed(2) + '%;top:' + (v / FH * 100).toFixed(2) + '%;width:' + wPct.toFixed(2) + '%;height:' + hPct.toFixed(2) + '%;" ' + data + '><span>' + esc(label) + '</span></button>';
  }
  function steps2HTML(items, cls) {
    var h = '<div class="po-steps2 po-noptr ' + (cls || '') + '">';
    items.forEach(function (it) { h += '<span class="' + (it.ok ? 'ok' : '') + (it.now && !it.ok ? ' now' : '') + '">' + esc(it.t) + '</span>'; });
    return h + '</div>';
  }
  function bedTrackHTML() {
    var ang = S.pos.angle;
    var y = BEDTRACK.yBottom - (clamp(ang, 0, 90) / 90) * (BEDTRACK.yBottom - BEDTRACK.yTop);
    return '<div class="po-bedtrack" id="po-bedtrack" role="slider" aria-label="침상 등받이 각도 조절">' +
      '<div class="trk"><span class="zone" style="top:' + ((BEDTRACK.yBottom - (ANG_TARGET_HI / 90) * (BEDTRACK.yBottom - BEDTRACK.yTop) - BEDTRACK.yTop) / (BEDTRACK.yBottom - BEDTRACK.yTop) * 100).toFixed(1) + '%;height:' + ((ANG_TARGET_HI - ANG_TARGET_LO) / 90 * 100).toFixed(1) + '%;"></span></div>' +
      '<button type="button" class="po-bedknob" id="po-bedknob" style="top:' + ((y / FH) * 100).toFixed(2) + '%;"><span class="lbl">↕ 등받이 <b id="po-bedlbl">' + Math.round(ang) + '°</b></span></button>' +
      '<span class="tick t90">90°</span><span class="tick t45">45°</span><span class="tick t0">0°</span>' +
      '</div>';
  }

  function sceneForStep() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep') return cartScene();
    if (id === 'verify') return prepScene() + prepPartsSVG({});
    if (id === 'tablet') {
      var t = S.tab;
      return prepScene() + prepPartsSVG({ cupX: t.cupX, cupY: t.cupY });
    }
    if (id === 'syrup') return prepScene() + prepPartsSVG({});
    if (id === 'recheck') return prepScene() + prepPartsSVG({});
    if (id === 'position' || id === 'approach') return bedScene('');
    if (id === 'administer') return bedScene(adminCupsSVG());
    if (id === 'aftercare') return bedScene('');
    if (id === 'observe') return bedScene('');
    if (id === 'record') return wasteScene();
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>';
  }
  function paintScene() {
    if (!M) return;
    M.refs.svg.innerHTML = svgDefs() + sceneForStep();
    try {
      var __sid = STEPS[curStepIdx()].id;
      if (__sid === 'position' || __sid === 'approach' || __sid === 'administer' || __sid === 'aftercare' || __sid === 'observe') M.root.setAttribute('data-bedscene', bedSceneFor(S.pos.angle).id);
      else M.root.removeAttribute('data-bedscene');
    } catch (eBd) {}
  }
  function paintOverlay() {
    if (!M) return;
    var i = curStepIdx(), id = STEPS[i].id, h = '';
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var __modes = S.isOsce ? '' : '<div class="po-rxmodes" role="group" aria-label="연습 처방 유형 선택"><span>연습 처방</span>' +
        [['tab', '정제'], ['syr', '시럽'], ['both', '복합']].map(function (m) {
          return '<button type="button" class="' + (S.rx.mode === m[0] ? 'on' : '') + '" data-act="po-rx-mode" data-m="' + m[0] + '">' + m[1] + '</button>';
        }).join('') + '</div>';
      h += '<div class="po-card po-rxcard" id="po-rxcard">' +
        '<div class="t">📋 처방 확인 · <span class="po-rxtp tp-' + S.rx.mode + '">' + rxTypeFull(S.rx) + '</span></div>' +
        '<div class="rxline"><b>' + esc(rxLabel()) + '</b></div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.rx.route) + ' · ' + esc(S.rx.time) + '</div>' +
        '<div class="rxsub rxneed">' + (S.rx.hasTab && S.rx.hasSyr ? '정제 ' + (S.rx.tabCount || 1) + '정 + 시럽 ' + S.rx.ml.toFixed(1) + ' mL' : (S.rx.hasTab ? '정제 ' + (S.rx.tabCount || 1) + '정' : '시럽 ' + S.rx.ml.toFixed(1) + ' mL')) + ' — 처방에 맞는 약만 챙기세요</div>' +
        __modes + '</div>';
      h += '<div class="po-chip po-countchip">🧺 담은 물품 <b id="po-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[9];
        h += '<div class="po-slot" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b></div>';
      });
    } else if (id === 'verify') {
      h += verifyPanelHTML();
    } else if (id === 'tablet') {
      var t = S.tab;
      if (!S.rx.hasTab) {
        h += '<div class="po-card po-stepcard" id="po-tabcard"><div class="t">💊 정제 해당 없음</div><div class="note" id="po-tab-note">이 처방은 <b>시럽 단일 처방</b>(' + esc(S.rx.syr) + ' ' + S.rx.ml.toFixed(1) + ' mL)이에요 — PTP·정제 준비 없이 시럽 계량으로 넘어갑니다</div></div>';
      } else if (t.sub === 'inspect') {
        h += '<button type="button" class="po-tgt po-tgt-blister" data-act="po-tab-inspect" style="left:' + (PREP.blister.x / FW * 100).toFixed(2) + '%;top:' + (PREP.blister.y / FH * 100).toFixed(2) + '%;" aria-label="PTP 약포지 육안 점검"><span class="po-tgt-ring"></span><span class="po-tgt-lb"><b>PTP 약포지 · 정제 ' + (S.rx.tabCount || 1) + '정</b><em>' + (t.inspected ? '점검 완료 ✓' : '유통기한·포장 상태 육안 점검') + '</em></span></button>';
      } else if (t.sub === 'transfer') {
        h += '<div class="po-card po-stepcard" id="po-tabcard"><div class="t">💊 정제 준비 2/2</div><div class="note" id="po-tab-note">약컵을 끌어 PTP 위로 가져가 정제 ' + (S.rx.tabCount || 1) + '정을 <b>약컵에 덜어내세요</b> — 손으로 직접 만지지 않습니다</div></div>';
        h += '<button type="button" class="po-tablettgt" id="po-tablettgt" data-act="po-tab-touch" style="left:' + (PREP.blister.pocket.x / FW * 100).toFixed(2) + '%;top:' + (PREP.blister.pocket.y / FH * 100).toFixed(2) + '%;" aria-label="정제를 손으로 만지지 마세요"><span>손으로 만지지 않기</span></button>';
        h += '<button type="button" class="po-cupdrag" id="po-cupdrag" style="left:' + (t.cupX / FW * 100).toFixed(2) + '%;top:' + (t.cupY / FH * 100).toFixed(2) + '%;" aria-label="약컵을 끌어 정제 옮기기"><span class="ring"></span><span class="lbl">약컵 — 끌어서 옮기기</span></button>';
      }
    } else if (id === 'syrup') {
      var y = S.syr;
      if (!S.rx.hasSyr) {
        h += '<div class="po-card po-stepcard po-syrcard" id="po-syrcard"><div class="t">🧪 시럽 해당 없음</div><div class="note" id="po-syr-note">이 처방은 <b>정제 단일 처방</b>(' + esc(S.rx.tab) + ')이에요 — 시럽 계량 없이 투약 직전 재확인으로 넘어갑니다</div></div>';
      } else if (y.sub === 'shake' || y.sub === 'label') {
        h += '<div class="po-card po-stepcard po-syrcard" id="po-syrcard"><div class="t">🧪 액상 시럽 · ' + esc(S.rx.syr) + ' ' + S.rx.ml.toFixed(1) + ' mL</div>' +
          '<div class="note" id="po-syr-note">' + (y.sub === 'shake' ? '시럽 병을 <b>3회 흔들기</b> (' + y.shakes + '/' + SHAKE_NEED + ')' : '병을 눌러 <b>라벨을 위로</b> 돌리세요') + '</div></div>';
        var bx = PREP.syrupBottle.x, by = PREP.syrupBottle.y;
        h += '<button type="button" class="po-bottletgt" id="po-bottletgt" data-act="po-syrup-tap" style="left:' + (bx / FW * 100).toFixed(2) + '%;top:' + (by / FH * 100).toFixed(2) + '%;" aria-label="시럽 병 흔들기 / 라벨 위로"><span class="ring"></span><span class="lbl">' + (y.sub === 'shake' ? '시럽 병 · 눌러서 흔들기' : '시럽 병 · 눌러서 라벨 위로') + '</span></button>';
      } else if (y.sub === 'pour' || y.sub === 'done') {
        h += '<div class="po-card po-pourcard" id="po-pourcard"><div class="t">🧪 시럽 계량 · 눈높이 메니스커스</div>' +
          '<div class="v"><span id="po-mlval">' + y.ml.toFixed(1) + '</span><small>/ ' + S.rx.ml.toFixed(1) + ' mL</small></div>' +
          '<div class="bar"><span class="good" style="left:' + ((S.rx.ml - SYR_TOL) / SYR_CUP_MAX * 100).toFixed(1) + '%;width:' + ((SYR_TOL * 2) / SYR_CUP_MAX * 100).toFixed(1) + '%;"></span><i id="po-mlneedle" style="left:' + (clamp(y.ml / SYR_CUP_MAX * 100, 0, 100)).toFixed(1) + '%;"></i></div>' +
          '<div class="note" id="po-pournote">손잡이를 위로 끌어 <b>' + S.rx.ml.toFixed(1) + ' mL</b> 선에 메니스커스를 맞추세요 · 과다·부족은 거부</div></div>';
        h += '<div class="po-chip po-mlchip" style="left:' + ((PREP.syrupCup.x + 108) / FW * 100).toFixed(1) + '%;top:' + ((PREP.syrupCup.y - 34) / FH * 100).toFixed(1) + '%;">눈높이 · <b id="po-mlchip">' + y.ml.toFixed(1) + '</b> mL</div>';
        if (y.sub === 'pour') {
          var ky = PREP.syrupCup.liqBottom - (clamp(y.ml, 0, SYR_CUP_MAX) / SYR_CUP_MAX) * (PREP.syrupCup.liqBottom - PREP.syrupCup.liqTop10);
          h += '<button type="button" class="po-knob" id="po-knob" style="left:' + ((PREP.syrupCup.x + 74) / FW * 100).toFixed(2) + '%;top:' + (ky / FH * 100).toFixed(2) + '%;" aria-label="손잡이를 위로 끌어 시럽을 계량하세요"><span class="lbl">메니스커스 ↕</span></button>';
        }
      }
    } else if (id === 'recheck') {
      h += recheckCardHTML();
      if (S.rx.hasTab) h += '<div class="po-chip po-prepchip" style="left:' + ((PREP.medCup.x - 22) / FW * 100).toFixed(1) + '%;top:' + ((PREP.medCup.y + 62) / FH * 100).toFixed(1) + '%;">정제 ' + (S.rx.tabCount || 1) + '정 ✓</div>';
      if (S.rx.hasSyr) h += '<div class="po-chip po-prepchip" style="left:' + ((PREP.syrupCup.x - 12) / FW * 100).toFixed(1) + '%;top:' + ((PREP.syrupCup.y + 70) / FH * 100).toFixed(1) + '%;">시럽 ' + (S.syr.ml || S.rx.ml).toFixed(1) + ' mL ✓</div>';
    } else if (id === 'position') {
      h += posCardHTML();
      h += bedTrackHTML();
    } else if (id === 'approach') {
      h += apprCardHTML();
      h += '<div class="po-chip po-bedchip" style="left:2%;top:4%;">반좌위 ' + Math.round(S.pos.angle) + '° · 연하 사정 완료</div>';
    } else if (id === 'administer') {
      var a = S.adm;
      var m = mouthStage(S.pos.angle);
      if (!a.done) {
        h += '<button type="button" class="po-mouthtgt" data-act="po-serve-tap" style="left:' + (m.x / FW * 100).toFixed(2) + '%;top:' + (m.y / FH * 100).toFixed(2) + '%;" aria-label="대상자 입"><span>입</span></button>';
      }
      var __cups = ['water'];
      if (S.rx.hasTab) __cups.push('med');
      if (S.rx.hasSyr) __cups.push('syrup');
      __cups.forEach(function (k) {
        var c = ADMIN[k];
        h += '<button type="button" class="po-admincup" data-cup="' + k + '" style="left:' + (c.x / FW * 100).toFixed(2) + '%;top:' + (c.y / FH * 100).toFixed(2) + '%;width:' + ((c.w + 22) / FW * 100).toFixed(2) + '%;height:' + ((c.h + 16) / FH * 100).toFixed(2) + '%;" aria-label="' + (k === 'water' ? '물컵' : k === 'med' ? '약컵' : '시럽컵') + ' 끌어다 입에"><span>끌어다 주기</span></button>';
      });
      var __mk = ['①', '②', '③', '④'];
      var __st2 = [{ t: '물 한 모금 (연하 확인)', ok: a.stage !== 'sip', now: a.stage === 'sip' }];
      if (S.rx.hasTab) __st2.push({ t: '정제 ' + (S.rx.tabCount || 1) + '정 복용', ok: !!a.tabletTaken, now: a.stage === 'tablet' });
      if (S.rx.hasSyr) __st2.push({ t: '시럽 ' + S.rx.ml.toFixed(1) + ' mL 복용', ok: !!a.syrupTaken, now: a.stage === 'syrup' });
      __st2.push({ t: '물 한 모금 더 · 삼킴 확인', ok: a.stage === 'done', now: a.stage === 'water2' });
      h += steps2HTML(__st2.map(function (x, k2) { return { t: __mk[k2] + ' ' + x.t, ok: x.ok, now: x.now }; }), 'bottom-left');
    } else if (id === 'aftercare') {
      var f = S.after;
      var m2 = mouthStage(S.pos.angle);
      h += '<button type="button" class="po-mouthtgt" data-act="po-mouth-check" style="left:' + (m2.x / FW * 100).toFixed(2) + '%;top:' + (m2.y / FH * 100).toFixed(2) + '%;" aria-label="대상자 입 · 구강 확인"><span>' + (S.armed === 'tissue' ? '입가 닦기' : '입 · 구강 확인') + '</span></button>';
      if (f.mouthOpen) h += mouthInsetHTML();
      h += bedTrackHTML();
      h += steps2HTML([
        { t: '① 입 안·혀 밑 확인', ok: f.oral, now: !f.oral },
        { t: '② 티슈로 입가 닦기', ok: f.tissue, now: f.oral && !f.tissue },
        { t: '③ 편안한 체위(15~35°)', ok: f.lowered, now: f.oral && f.tissue && !f.lowered }
      ], 'top-right2');
    } else if (id === 'observe') {
      h += obsCardHTML();
      h += '<div class="po-chip po-bedchip" style="left:2%;top:4%;">반좌위 ' + Math.round(S.pos.angle) + '° · 복용 완료</div>';
    } else if (id === 'record') {
      var w = S.waste;
      var __wn = wasteNeeds();
      var n = (__wn.indexOf('pouch') >= 0 && w.sorted.pouch ? 1 : 0) + (w.sorted.cup ? 1 : 0);
      if (__wn.indexOf('pouch') >= 0 && w.sorted.pouch) h += '<div class="po-binitem" style="left:31%;top:36%;">' + ic('pouch') + '</div>';
      if (w.sorted.cup) h += '<div class="po-binitem" style="left:69%;top:36%;">' + ic('cup') + '</div>';
      h += '<div class="po-card po-stepcard po-wstcard" style="left:1.2%;top:2%;"><div class="t">♻️ 폐기물 분리</div>' +
        (__wn.indexOf('pouch') >= 0 ? '<span class="' + (w.sorted.pouch ? 'ok' : '') + '">약포지·PTP 포장 → 일반 폐기물함</span>' : '') +
        '<span class="' + (w.sorted.cup ? 'ok' : '') + '">' + wasteCupName(S.rx) + ' → 의료폐기물 전용 용기</span>' +
        '<span class="' + (S.hyg3.done ? 'ok' : '') + '">마무리 손위생</span>' +
        '<span class="' + (S.record.submitted ? 'ok' : '') + '">간호기록지 작성·서명</span>' +
        '<div class="note" style="margin-top:4px;">분리배출 ' + n + '/' + __wn.length + '</div></div>';
    }
    var __scV = null; try { var __pv = M.refs.ov.querySelector('#po-verifypanel'); if (__pv) __scV = __pv.scrollTop; } catch (ePv) {}
    M.refs.ov.innerHTML = h;
    if (__scV != null) { try { var __pv2 = M.refs.ov.querySelector('#po-verifypanel'); if (__pv2) __pv2.scrollTop = __scV; } catch (ePv2) {} }
    if (id === 'position' || id === 'approach') {
      var m3 = mouthStage(S.pos.angle);
      var existing = M.refs.ov.querySelector('.po-mouthtgt');
      if (!existing && id === 'approach') {
        M.refs.ov.insertAdjacentHTML('beforeend', '<button type="button" class="po-mouthtgt po-noptr" style="left:' + (m3.x / FW * 100).toFixed(2) + '%;top:' + (m3.y / FH * 100).toFixed(2) + '%;"><span>대상자</span></button>');
      }
    }
  }
  var TOOLS = {
    aftercare: [{ key: 'tissue', name: '티슈', sub: '입가 닦기', kind: 'tissue' }]
  };
  function toolsOf(id) {
    if (id === 'record') {
      var rx = (S && S.rx) || { hasTab: true, hasSyr: true };
      return [
        { key: 'pouch', name: '약포지·PTP 포장', sub: '일반 폐기물', kind: 'pouch' },
        { key: 'cup', name: wasteCupName(rx), sub: '의료폐기물', kind: 'cup' }
      ].filter(function (tl) { return tl.key !== 'pouch' || rx.hasTab; });
    }
    return TOOLS[id] || null;
  }
  function toolDone(key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'aftercare') return key === 'tissue' && !!S.after.tissue;
    if (id === 'record') return !!S.waste.sorted[key];
    return false;
  }
  function paintTray() {
    if (!M) return;
    var id = STEPS[curStepIdx()].id;
    var list = M.refs.trayList; list.innerHTML = '';
    if (id === 'prep') {
      M.refs.tray.classList.remove('hidden'); list.classList.remove('single');
      M.refs.trayTitle.textContent = '필요한 물품'; M.refs.traySub.textContent = '눌러서 선택하거나 무대로 끌어다 놓으세요';
      S.items.forEach(function (it) {
        var on = !!S.prep.selMap[it.i], bad = S.prep.wrong.indexOf(it.i) >= 0;
        var badTxt = bad ? (it.grp === 'distract' ? '불필요' : '처방 불일치') : (on ? '담음' : '');
        list.insertAdjacentHTML('beforeend', '<button type="button" class="po-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else if (toolsOf(id) && toolsOf(id).length) {
      M.refs.tray.classList.remove('hidden'); list.classList.add('single');
      M.refs.trayTitle.textContent = '이번 단계 도구'; M.refs.traySub.textContent = '눌러서 고른 뒤 무대를 누르거나, 그대로 끌어다 놓으세요';
      toolsOf(id).forEach(function (tl) {
        var done = toolDone(tl.key), armed = S.armed === tl.key;
        list.insertAdjacentHTML('beforeend', '<button type="button" class="po-tray-item' + (armed ? ' armed' : '') + (done ? ' sel' : '') + '" data-tool="' + tl.key + '"><span class="tic">' + ic(tl.kind) + '</span><b>' + esc(tl.name) + '</b><small>' + (done ? '완료 ✓' : armed ? '무대를 누르세요' : esc(tl.sub)) + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function paintCta() {
    if (!M) return;
    var i = curStepIdx(), id = STEPS[i].id, h = '';
    if (S.complete) {
      h = '<button type="button" class="po-cta sub" data-act="po-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var ready = S.prep.sel.length >= okN;
      h = '<button type="button" class="po-cta" data-act="po-prep-done"' + (ready ? '' : ' disabled') + '>준비 완료 →</button>';
    } else if (id === 'verify') {
      var v = S.verify;
      var ok = v.matched.name && v.matched.reg && v.matched.birth && v.explained && RIGHT_KEYS.every(function (k) { return v.checked[k]; });
      h = '<button type="button" class="po-cta" data-act="po-verify-done"' + (ok ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'tablet') {
      if (!S.rx.hasTab) h = '<button type="button" class="po-cta" data-act="po-tab-skip">시럽 계량으로 →</button>';
    } else if (id === 'syrup') {
      if (!S.rx.hasSyr) h = '<button type="button" class="po-cta" data-act="po-syr-skip">재확인으로 →</button>';
    } else if (id === 'position') {
      var p = S.pos;
      var okp = p.checks.nausea && p.checks.dysphagia && p.checks.oral;
      h = '<button type="button" class="po-cta" data-act="po-pos-done"' + (okp ? '' : ' disabled') + '>체위·사정 완료 →</button>';
    } else if (id === 'approach') {
      var ap = S.appr;
      var oka = ap.eff && ap.side && ap.caution;
      h = '<button type="button" class="po-cta" data-act="po-appr-done"' + (oka ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'observe') {
      var o = S.obs;
      var oko = o.checks.se && o.checks.fall && o.checks.asp && o.observed;
      h = '<button type="button" class="po-cta" data-act="po-obs-done"' + (oko ? '' : ' disabled') + '>관찰·교육 완료 →</button>';
    } else if (id === 'record') {
      if (S.waste.done && !S.hyg3.done) h = '<button type="button" class="po-cta" data-act="po-final-hyg">마무리 손위생</button>';
      else if (S.waste.done && S.hyg3.done && !S.record.open && !S.done) h = '<button type="button" class="po-cta" data-act="po-open-record">간호기록지 작성 →</button>';
    }
    M.refs.cta.innerHTML = h;
  }

  /* ═══════════════════════════════════════════════════════════════
     실시간 렌더(updateLive) · 루프
     ═══════════════════════════════════════════════════════════════ */
  function updateLive() {
    if (!M || !S || !M.refs.svg) return;
    var i = curStepIdx(), id = STEPS[i].id;
    /* 3/11 정제 준비 — 약컵 드래그 위치 */
    if (id === 'tablet') {
      var t = S.tab;
      var cg = $('po-medcupg');
      if (cg) {
        var tr = 'translate(' + t.cupX.toFixed(1) + ' ' + t.cupY.toFixed(1) + ')';
        if (cg.getAttribute('transform') !== tr) cg.setAttribute('transform', tr);
      }
    }
    /* 4/11 시럽 — 흔들기 회전·라벨 위로·액체 수위 */
    if (id === 'syrup') {
      var y = S.syr;
      var bg = $('po-bottleg');
      if (bg) {
        var bx = PREP.syrupBottle.x, by = PREP.syrupBottle.y, brot = 0;
        if (y.sub === 'label') brot = y.labelUp ? 0 : 180;
        if (y.sub === 'pour' || y.sub === 'done') { bx = 652; by = 252; brot = -52; }
        var wob = (y.sub === 'shake') ? Math.sin(performance.now() / 38) * 7 * Math.max(0, 1 - (y._wobT || 0) / 0.3) : 0;
        bg.setAttribute('transform', 'translate(' + bx.toFixed(1) + ' ' + by.toFixed(1) + ') rotate(' + (brot + wob).toFixed(1) + ')');
      }
      var sc = PREP.syrupCup;
      var lvlY = sc.liqBottom - (clamp(y.ml, 0, SYR_CUP_MAX) / SYR_CUP_MAX) * (sc.liqBottom - sc.liqTop10);
      var lq = $('po-syrliq');
      if (lq) { lq.setAttribute('y', lvlY.toFixed(1)); lq.setAttribute('height', Math.max(0, sc.liqBottom - lvlY).toFixed(1)); }
      var ln = $('po-syrline');
      if (ln) { ln.setAttribute('y1', lvlY.toFixed(1)); ln.setAttribute('y2', lvlY.toFixed(1)); ln.setAttribute('opacity', y.ml > 0.05 ? '1' : '0'); }
      var mv = $('po-mlval'); if (mv) mv.textContent = y.ml.toFixed(1);
      var mc = $('po-mlchip'); if (mc) mc.textContent = y.ml.toFixed(1);
      var mn = $('po-mlneedle'); if (mn) mn.style.left = clamp(y.ml / SYR_CUP_MAX * 100, 0, 100).toFixed(1) + '%';
      var kn = $('po-knob');
      if (kn) kn.style.top = (lvlY / FH * 100).toFixed(2) + '%';
      var sn = $('po-syr-note'); if (sn && (y.sub === 'shake' || y.sub === 'label')) sn.innerHTML = (y.sub === 'shake' ? '시럽 병을 <b>3회 흔들기</b> (' + y.shakes + '/' + SHAKE_NEED + ')' : '병을 눌러 <b>라벨을 위로</b> 돌리세요');
    }
    /* 6~10/11 침상 각도 · 완성 침상 씬(등받이·베개·상체·이불·다리 한 덩어리) 구간 스냅 · 입 위치 */
    if (id === 'position' || id === 'approach' || id === 'administer' || id === 'aftercare' || id === 'observe') {
      var ang = S.pos.angle;
      var __bsc = bedSceneFor(ang);
      var __bi = $('po-bedimg');
      if (__bi && __bi.getAttribute('href') !== 'assets/po/' + __bsc.file) {
        __bi.setAttribute('href', 'assets/po/' + __bsc.file);
        try { __bi.style.animation = 'none'; void __bi.getBoundingClientRect(); __bi.style.animation = 'poBedIn .24s ease-out'; } catch (eBs) {}
        M.root.setAttribute('data-bedscene', __bsc.id);
      }
      var ae = $('po-ang'); if (ae) ae.textContent = String(Math.round(ang));
      var bl = $('po-bedlbl'); if (bl) bl.textContent = Math.round(ang) + '°';
      var bk = $('po-bedknob');
      if (bk) bk.style.top = (((BEDTRACK.yBottom - (clamp(ang, 0, 90) / 90) * (BEDTRACK.yBottom - BEDTRACK.yTop)) / FH) * 100).toFixed(2) + '%';
      var mt = M.refs.ov.querySelector('.po-mouthtgt');
      if (mt) {
        var m = mouthStage(ang);
        mt.style.left = (m.x / FW * 100).toFixed(2) + '%'; mt.style.top = (m.y / FH * 100).toFixed(2) + '%';
      }
    }
    /* 10/11 불편감 3초 관찰 게이지 */
    if (id === 'observe') {
      var ob = $('po-obsbar'); if (ob) ob.style.width = Math.round(Math.min(1, (S.obs.hold || 0) / OBS_HOLD) * 100) + '%';
    }
  }

  function loop(ts) {
    if (!M || M.dead) return;
    var dt = Math.min(0.08, Math.max(0, (ts - M.last) / 1000)); M.last = ts;
    var el = Math.floor((Date.now() - S.startAt) / 1000);
    if (el !== M.lastClock) { M.lastClock = el; if (M.refs.elapsed) M.refs.elapsed.textContent = mmss(Math.min(el, 999)); }
    var id = STEPS[curStepIdx()].id;
    if (S.complete) {
      var c = S.complete; c.t -= dt;
      if (c.t <= 0) finishCountdown(); else updateCountdownUI();
    } else {
      if (id === 'syrup') tickSyrup(dt);
      if (id === 'observe') tickObs(dt);
    }
    updateLive();
    M.raf = requestAnimationFrame(loop);
  }
  function tickSyrup(dt) {
    var y = S.syr; if (!y) return;
    if (y._wobT > 0) y._wobT = Math.max(0, y._wobT - dt);
    if (y.lockT > 0) y.lockT = Math.max(0, y.lockT - dt);
  }
  function tickObs(dt) {
    var o = S.obs; if (!o) return;
    if (o.holding && !o.observed) {
      o.hold = Math.min(OBS_HOLD, (o.hold || 0) + dt);
      if (o.hold >= OBS_HOLD) {
        o.observed = true; o.holding = false; S.drag = null;
        var ob = $('po-obsbtn'); if (ob) ob.classList.add('on');
        var on = $('po-obsnote'); if (on) on.textContent = '불편감 없음 ✓ 관찰 완료';
        fx('tap');
        toast('3초 관찰 완료 ✓ — 불편감 없음', 'ok');
        paintCta(); paintInst();
      }
    }
  }

  /* ═══════════════════════════════════════════════════════════════
     모달: 손위생 · EMR · 간호기록지 · 성적표
     ═══════════════════════════════════════════════════════════════ */
  function hygState() {
    if (!S) return null;
    if (S._hygMode === 'approach') return S.hyg2;
    if (S._hygMode === 'final') return S.hyg3;
    return S.hyg;
  }
  function openHyg(mode, method) { S._hygMode = mode; S._hygMethod = method || 'gel'; var hy = hygState(); hy.open = true; hy.phase = 'idle'; hy.method = method || 'gel'; hy.step = 0; hy.prog = 0; hy.moved = 0; hy.need = 0; hy.down = false; hy.doneSteps = []; if (S.drag && S.drag.mode === 'hyg') S.drag = null; syncModals(); }
  function closeHyg() { var hy = hygState(); if (hy) { hy.open = false; hy.phase = 'idle'; hy.down = false; hy.moved = 0; } S._hygMode = null; if (S.drag && S.drag.mode === 'hyg') S.drag = null; syncModals(); }
  function hygStart() { var hy = hygState(); if (!hy) return; hy.phase = 'step'; hy.step = 0; hy.prog = 0; hy.moved = 0; hy.need = 0; hy.down = false; hy.doneSteps = []; fx(hy.method === 'gel' ? 'hyg_pump' : 'tap'); syncModals(); }
  function tickHyg() {}
  function hygInRing(hy, px, py, w, h) {
    var cur = HYG_STEPS[Math.min(5, hy.step)]; if (!cur) return false;
    var cx = cur.cx * w, cy = cur.cy * h;
    var nx = (px - cx) / (w * 0.15), ny = (py - cy) / (h * 0.24);
    return (nx * nx + ny * ny) <= 1.0;
  }
  function hygMove(cx, cy) {
    var hy = hygState(); var d = S && S.drag;
    if (!M || !hy || hy.phase !== 'step' || !d || d.mode !== 'hyg') return;
    var f = document.querySelector('.po-hyg-frame'); if (!f) return;
    var r = f.getBoundingClientRect(); if (r.width < 20 || r.height < 20) return;
    var px = cx - r.left, py = cy - r.top;
    var dx = cx - d.lastX, dy = cy - d.lastY; var dist = Math.sqrt(dx * dx + dy * dy);
    d.lastX = cx; d.lastY = cy;
    if (!hygInRing(hy, px, py, r.width, r.height)) {
      if (dist > 2.5 && performance.now() - (hy._outHintAt || 0) > 1600) {
        hy._outHintAt = performance.now();
        toast('파란 원(현재 부위) 안을 문지르세요', 'info');
      }
      return;
    }
    if (dist < 2.5) return;
    var need = Math.max(120, r.width * 0.75);
    hy.need = need;
    hy.moved = Math.min(need, (hy.moved || 0) + Math.min(dist, 36));
    hy.prog = hy.moved / need;
    var bar = document.querySelector('.po-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('po-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
    if (hy.moved >= need) {
      fx('hyg_scrub');
      hy.doneSteps.push(hy.step); hy.moved = 0; hy.prog = 0; hy.step++;
      if (hy.step >= 6) { finishHyg(); return; }
      syncModals();
    }
  }
  function finishHyg() {
    var mode = S._hygMode, hy = hygState(); hy.phase = 'done'; hy.open = false; hy.down = false; hy.moved = 0; hy.prog = 0;
    if (S.drag && S.drag.mode === 'hyg') S.drag = null;
    fx('ok');
    if (mode === 'final') S.hyg3.done = true;
    else if (mode === 'approach') S.hyg2.done = true;
    else S.hyg.count = (S.hyg.count || 0) + 1;
    S._hygMode = null;
    syncModals(); paintHud(); paintCta(); paintInst(); paintOverlay();
    toast(mode === 'final' ? '마무리 손위생 완료 ✓' : (mode === 'approach' ? '손위생 완료 ✓ — 대상자 곁 투약 준비' : '손위생 완료 ✓ (' + S.hyg.count + '회)'), 'ok');
  }
  function handsHygSVG() {
    var h = '<rect x="0" y="0" width="990" height="605" fill="#e9f4fb"/>' +
      '<path d="M 0 470 C 240 430 520 520 760 470 C 860 448 930 460 990 456 L 990 605 L 0 605 Z" fill="#d6e9f7"/>' +
      '<rect x="60" y="40" width="870" height="530" rx="30" fill="#f6fbfe" stroke="' + OUT + '" stroke-width="3"/>';
    function capsule(x1, y1, x2, y2, w, fill, ow) {
      var sw = w + (ow == null ? 6 : ow);
      return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="' + OUT + '" stroke-width="' + sw + '" stroke-linecap="round" fill="none"/>' +
             '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="' + fill + '" stroke-width="' + w + '" stroke-linecap="round" fill="none"/>';
    }
    function hand(cx, cy, flip, rot) {
      var s = '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + rot + ') scale(' + (flip ? -1 : 1) + ' 1)">';
      s += capsule(-70, -60, 20, -150, 40, C.skin) + capsule(-40, -40, 105, -105, 40, C.skin) + capsule(-6, -10, 140, -40, 40, C.skin) + capsule(20, 26, 150, 30, 40, C.skin) + capsule(-80, 30, -40, 120, 44, C.skin);
      s += '<rect x="-120" y="-110" width="230" height="230" rx="70" fill="' + C.skin + '" stroke="' + OUT + '" stroke-width="3"/>';
      s += '<path d="M -60 -20 C -10 20 60 30 100 10" fill="none" stroke="' + C.skinSh + '" stroke-width="4" stroke-linecap="round" opacity=".8"/>';
      return s + '</g>';
    }
    h += hand(420, 330, false, -24) + hand(585, 300, true, 24);
    var b = [[470, 170, 16], [440, 120, 10], [520, 120, 12], [560, 170, 15], [600, 120, 9], [380, 200, 9], [640, 230, 11], [540, 90, 8], [420, 250, 7], [610, 90, 6]];
    b.forEach(function (x) { h += '<circle cx="' + x[0] + '" cy="' + x[1] + '" r="' + x[2] + '" fill="#ffffff" stroke="#7fb4e8" stroke-width="2.2"/><circle cx="' + (x[0] - x[2] * 0.3) + '" cy="' + (x[1] - x[2] * 0.3) + '" r="' + (x[2] * 0.28) + '" fill="#bfe0f6"/>'; });
    h += '<g transform="translate(820 380)"><rect x="0" y="40" width="86" height="140" rx="18" fill="#ffffff" stroke="' + OUT + '" stroke-width="3"/><rect x="16" y="80" width="54" height="52" rx="8" fill="#dceefc" stroke="#7fa3c2" stroke-width="2.4"/><path d="M 26 40 v-28 h 46 v 20" fill="none" stroke="' + OUT + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="76" cy="24" r="12" fill="#9fd0f5" stroke="' + OUT + '" stroke-width="2.6"/></g>';
    return h;
  }
  function hygHTML() {
    var hy = hygState(); if (!hy) return '';
    var methodName = hy.method === 'soap' ? '물과 비누 6단계 손위생' : '손소독제 6단계 손위생';
    var cur = hy.phase === 'step' ? HYG_STEPS[Math.min(5, hy.step)] : null;
    var h = '<div class="po-cover" id="po-hyg-cover"><div class="po-hygcard">' +
      '<div class="po-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="po-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="po-hyg-body">' +
        '<div class="po-hyg-frame" id="po-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
          '<svg class="po-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="po-hyg-img" id="po-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="po-hyg-ring" id="po-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="po-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="po-hyg-step">' + methodName + '</div><div class="po-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="po-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="po-hyg-cta"><button type="button" data-act="po-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="po-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="po-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="po-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="po-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="po-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="po-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, v = S.vitals, rx = S.rx;
    return '<div class="po-emr" id="po-emr"><div class="po-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="po-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="po-emr-sec"><div class="h">대상자</div>' +
        '<div class="po-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="po-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="po-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="po-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="po-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="po-emr-row"><span>알레르기</span><b>' + esc(p.allergy || '없음') + '</b></div>' +
        '<div class="po-emr-row"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div></div>' +
      '<div class="po-emr-sec"><div class="h">활력징후</div><div class="po-emr-vitals">' +
        '<span><em>BP</em>' + esc(v.bp) + '</span><span><em>HR</em>' + esc(v.hr) + '</span><span><em>RR</em>' + esc(v.rr) + '</span><span><em>BT</em>' + esc(v.bt) + '℃</span><span><em>SpO₂</em>' + esc(v.spo2) + '%</span></div></div>' +
      '<div class="po-emr-sec"><div class="h">처방 (약물 · 용량 · 경로 · 시간)</div>' +
        '<div class="po-emr-rx">' + esc(S.rxText) + '</div>' +
        '<div class="po-emr-row" style="margin-top:4px;"><span>약물·용량</span><b>' + esc(rxLabel()) + '</b></div>' +
        '<div class="po-emr-row"><span>투여 경로</span><b>경구(PO) — 입으로</b></div>' +
        '<div class="po-emr-row"><span>투여 시간</span><b>' + esc(rx.time) + '</b></div>' +
        '<div class="po-emr-row"><span>투약 원칙</span><b>5 Rights · 반좌위(45~90°) · 물과 함께 한 알씩</b></div></div>' +
      '</div>';
  }
  function recordHTML() {
    var r = S.record, p = S.patient, rx = S.rx;
    var RCHECKS = recordChecks(rx);
    var doneN = r.checks.filter(Boolean).length;
    var angTxt = '반좌위 ' + Math.round(S.pos.angle) + '° · 연하곤란 없음';
    var prepTxt = rx.hasTab ? 'PTP 점검 · 약컵으로 정제 1정 옮김 (손 접촉 없음)' : '시럽 단일 처방 — 정제 준비 해당 없음';
    var syrTxt = rx.hasSyr ? (rx.syr + ' ' + (S.syr.ml || rx.ml).toFixed(1) + ' mL · 메니스커스 일치') : (rx.tab + ' · 시럽 해당 없음');
    var admTxt = '물 한 모금 → ' + (rx.hasTab ? '정제 → ' : '') + (rx.hasSyr ? '시럽 → ' : '') + '물 · 삼킴 확인';
    var wasteTxt = rx.hasTab ? '약포지→일반 · 일회용 컵→의료폐기물' : '일회용 시럽컵→의료폐기물';
    var h = '<div class="po-cover" id="po-rec-cover"><div class="po-record">' +
      '<div class="po-rec-hd"><b>🗒 간호기록지 · 경구투약</b><span class="stamp">' + stampText() + '</span><button type="button" class="x" data-act="po-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;color:#24383c;">×</button></div>' +
      '<div class="po-rec-body">' +
        '<div class="po-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="po-rec-cc"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div>' +
        '<div class="po-rec-sec"><div class="lb">수행 기록 <em>자동 기록값을 확인하세요</em></div><div class="po-rec-grid">' +
          '<div class="po-rec-field"><span>약물</span><b>' + esc(rxLabel()) + ' (PO)</b></div>' +
          '<div class="po-rec-field"><span>정제 준비</span><b>' + esc(prepTxt) + '</b></div>' +
          '<div class="po-rec-field"><span>시럽 계량</span><b>' + esc(syrTxt) + '</b></div>' +
          '<div class="po-rec-field"><span>체위·연하</span><b>' + esc(angTxt) + '</b></div>' +
          '<div class="po-rec-field"><span>복용</span><b>' + esc(admTxt) + '</b></div>' +
          '<div class="po-rec-field"><span>구강 확인</span><b>잔여 약 없음 · 티슈로 입가 닦음</b></div>' +
          '<div class="po-rec-field"><span>교육</span><b>효능·부작용·낙상·흡인 주의 안내</b></div>' +
          '<div class="po-rec-field"><span>폐기물</span><b>' + esc(wasteTxt) + '</b></div>' +
        '</div></div>' +
        '<div class="po-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RCHECKS.length + '</em></div><div class="po-rec-checks">';
    RCHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="po-rec-check' + (on ? ' on' : '') + '" data-act="po-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="po-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="po-rec-resps">';
    RECORD_RESPS.forEach(function (t) { h += '<button type="button" class="po-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="po-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="po-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="po-rec-note" id="po-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="po-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="po-rec-submit"' + (doneN === RCHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var h = '<div class="po-cover" id="po-res-cover"><div class="po-result">' +
      '<div class="po-res-top">' +
        '<div class="po-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="po-res-title"><div class="k">핵심기본간호술 4.1판 · 평가항목 2</div><h2>02 경구투약</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="po-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="po-res-body">' +
        '<div class="po-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="po-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="po-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="po-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="po-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="po-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      (window.NS_CLINICAL_TIPS ? NS_CLINICAL_TIPS.simResultHTML(2) : '') +
      '<div class="po-res-ft"><button type="button" class="retry" data-act="po-retry">다시 연습하기</button><button type="button" class="exit" data-act="po-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="po-cover po-exitcover" id="po-exitcover"><div class="po-exitcard" role="dialog" aria-modal="true" aria-labelledby="po-exit-title">' +
      '<div class="po-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="po-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="po-exit-actions"><button type="button" class="stay" data-act="po-exit-stay">계속 연습</button><button type="button" class="leave" data-act="po-exit-leave">나가기</button></div>' +
      '</div></div>';
  }
  function syncModals() {
    if (!M) return;
    var h = '';
    if (S.done && S.result) h = resultHTML();
    else if (S.record.open) h = recordHTML();
    else if (S._hygMode) h = hygHTML();
    if (S.emrOpen && !(S.done && S.result)) h += emrHTML();
    if (M.exitAsk) h += exitAskHTML();
    try { M.root.setAttribute('data-emr', S.emrOpen ? '1' : '0'); } catch (eEm) {}
    M.refs.fx.innerHTML = h;
    var __hi = M.refs.fx.querySelector('#po-hyg-img');
    if (__hi) {
      if (__hi.complete && __hi.naturalWidth === 0) { if (__hi.parentNode) __hi.parentNode.classList.add('hyg-img-failed'); }
      __hi.addEventListener('error', function () { if (__hi.parentNode) __hi.parentNode.classList.add('hyg-img-failed'); });
    }
  }

  /* ═══════════════════════════════════════════════════════════════
     단계 전환 · 완료 · 결과
     ═══════════════════════════════════════════════════════════════ */
  function enterStep(i) {
    S.phase = i === 0 ? 'prep' : 'run'; S.stepIdx = i; S.armed = null; S.drag = null; S.emrOpen = false; S.complete = null;
    var id = STEPS[i].id;
    if (id === 'verify') { S.verify = { matched: { name: false, reg: false, birth: false }, checked: { pt: false, drug: false, dose: false, route: false, time: false }, explained: false, sub: 'verify' }; }
    if (id === 'tablet') { S.tab = newTab(); if (S.rx && !S.rx.hasTab) S.tab.sub = 'none'; }
    if (id === 'syrup') { S.syr = newSyr(); if (S.rx && !S.rx.hasSyr) S.syr.sub = 'none'; }
    if (id === 'recheck') { S.recheck = newRecheck(); }
    if (id === 'position') { S.pos = { angle: 15, checks: { nausea: false, dysphagia: false, oral: false }, dragging: false, done: false }; }
    if (id === 'approach') { S.appr = newAppr(); }
    if (id === 'administer') { S.adm = newAdm(); }
    if (id === 'aftercare') { S.after = newAfter(); }
    if (id === 'observe') { S.obs = newObs(); }
    if (id === 'record') {
      S.waste = newWaste();
      S.hyg3 = newHygDone();
      S.record = newRecord();
    }
    S.lastStepAt = Date.now();
    paintAll();
  }
  function completeStep(msg) {
    if (!S || S.done || S.complete) return;
    fx('ok');
    var i = curStepIdx();
    if (msg) toast(msg + ' ✓', 'ok');
    S.drag = null;
    if (i >= 10) { openRecord(); return; }
    S.complete = { t: COUNTDOWN_DUR, dur: COUNTDOWN_DUR, next: i + 1, msg: msg || (STEPS[i].tag + ' 완료') };
    paintInst(); paintCta(); paintOverlay();
  }
  function finishCountdown() {
    if (!M || !S || !S.complete) return;
    var c = S.complete; S.complete = null;
    enterStep(c.next);
  }
  function skipCountdown() { if (S && S.complete) finishCountdown(); }
  function openRecord() { if (S.record.open || S.done) return; S.record.open = true; syncModals(); paintCta(); }
  function finish() {
    if (S.done) return;
    fx('fanfare');
    S.record.submitted = true; S.record.open = false; S.emrOpen = false;
    var elapsed = Math.max(1, Math.floor((Date.now() - S.startAt) / 1000));
    var pass = S.score >= 80;
    var saved = null;
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(2, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(),
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(2, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__PO2_SESSION = { key: window.__PO2_SESSION.key, S: S };
    try { M.refs.toasts.innerHTML = ''; } catch (eT) {}
    ghostHide();
    S.emrOpen = false; S._hygMode = null; S.drag = null; S.armed = null;
    M.guardArmed = true; S._guardArmed = true; pushHistoryGuard();
    paintAll();
  }
  /* v2.10.1 — 연습 모드(#/s/2/sim)에서 처방 유형(정제 단일/시럽 단일/복합)을 직접 골라 두 과정을 모두 체험 */
  function setPracticeMode(mode) {
    if (!S || S.isOsce || !M) return;
    if (mode !== 'both' && mode !== 'tab' && mode !== 'syr') return;
    window.__PO2_PRACTICE_MODE = mode;
    var boot = M.bridge.boot(2, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__PO2_SESSION = { key: (window.__PO2_SESSION && window.__PO2_SESSION.key) || '2po|practice', S: S };
    try { M.refs.toasts.innerHTML = ''; } catch (eT) {}
    ghostHide(); M.exitAsk = false;
    M.guardArmed = true; S._guardArmed = true;
    paintAll();
    toast('연습 처방을 [' + rxTypeFull(S.rx) + ']로 바꿨어요 — ' + rxLabel() + '. 1/11 물품 준비부터 다시 시작합니다.', 'info');
  }

  /* ═══════════════════════════════════════════════════════════════
     이벤트 · 인터랙션
     ═══════════════════════════════════════════════════════════════ */
  function bindEvents() {
    M._onResize = function () { syncViewport(); layoutFrame(); };
    window.addEventListener('resize', M._onResize); window.addEventListener('orientationchange', M._onResize);
    if (window.visualViewport && window.visualViewport.addEventListener) {
      window.visualViewport.addEventListener('resize', M._onResize);
      window.visualViewport.addEventListener('scroll', M._onResize);
    }
    M._onDown = onPointerDownRoot; M._onMove = onPointerMoveWin; M._onUp = onPointerUpWin;
    M._onClick = onClickRoot; M._onInput = onInputRoot; M._onKey = onKeyWin;
    M._onPop = onPopStateWin; M._onBeforeUnload = onBeforeUnloadWin;
    window.addEventListener('keydown', M._onKey);
    window.addEventListener('popstate', M._onPop);
    window.addEventListener('beforeunload', M._onBeforeUnload);
    M.root.addEventListener('pointerdown', M._onDown);
    window.addEventListener('pointermove', M._onMove);
    window.addEventListener('pointerup', M._onUp);
    window.addEventListener('pointercancel', M._onUp);
    M.root.addEventListener('click', M._onClick);
    M.root.addEventListener('input', M._onInput);
    M.homeBtn = M.root.querySelector('.po-home');
    M._onHome = function (e) {
      try { e.preventDefault(); e.stopPropagation(); } catch (er) {}
      if (S && S.done && S.result) exitToHome(); else askExitConfirm();
    };
    if (M.homeBtn) M.homeBtn.addEventListener('click', M._onHome);
    M._onScroll = function () { updateTrayInd(); };
    M.refs.tray.addEventListener('scroll', M._onScroll, true);
  }
  function unbindEvents() {
    if (!M) return;
    try {
      window.removeEventListener('resize', M._onResize); window.removeEventListener('orientationchange', M._onResize);
      if (window.visualViewport && window.visualViewport.removeEventListener) {
        window.visualViewport.removeEventListener('resize', M._onResize);
        window.visualViewport.removeEventListener('scroll', M._onResize);
      }
      window.removeEventListener('pointermove', M._onMove); window.removeEventListener('pointerup', M._onUp); window.removeEventListener('pointercancel', M._onUp);
      window.removeEventListener('keydown', M._onKey); window.removeEventListener('popstate', M._onPop); window.removeEventListener('beforeunload', M._onBeforeUnload);
      if (M.homeBtn && M._onHome) M.homeBtn.removeEventListener('click', M._onHome);
      M.root.removeEventListener('pointerdown', M._onDown); M.root.removeEventListener('click', M._onClick); M.root.removeEventListener('input', M._onInput);
      M.refs.tray.removeEventListener('scroll', M._onScroll, true);
    } catch (e) {}
  }
  function onKeyWin(e) {
    if (!S || S.done) return;
    if (e.key === 'Escape' || e.key === 'Esc') {
      if (M && M.exitAsk) { stayInSim(); try { e.preventDefault(); } catch (ee) {} return; }
      if (S.emrOpen) { S.emrOpen = false; syncModals(); try { e.preventDefault(); } catch (er) {} return; }
      if (S._hygMode) { closeHyg(); try { e.preventDefault(); } catch (er2) {} return; }
      if (S.record.open && !S.record.submitted) { S.record.open = false; syncModals(); paintCta(); try { e.preventDefault(); } catch (er3) {} return; }
    }
  }
  function ghostShow(kind, x, y) {
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'po-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
  function toolKind(key) { var id = STEPS[curStepIdx()].id, tl = toolsOf(id) || []; for (var k = 0; k < tl.length; k++) if (tl[k].key === key) return tl[k].kind; return trayList(key); }
  function toolName(key) { var id = STEPS[curStepIdx()].id, tl = toolsOf(id) || []; for (var k = 0; k < tl.length; k++) if (tl[k].key === key) return tl[k].name; return key; }
  function nudgeTray(key) {
    if (!M || !M.root) return;
    var el = M.root.querySelector(".po-tray-item[data-tool='" + key + "']");
    if (!el) return;
    el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge');
    setTimeout(function () { if (el && el.classList) el.classList.remove('nudge'); }, 680);
  }

  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'po-hyg-cover') { closeHyg(); return; }
    if (t.id === 'po-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.po-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.po-hyg-frame'); var hyR = hyF.getBoundingClientRect();
        if (hygInRing(hy, e.clientX - hyR.left, e.clientY - hyR.top, hyR.width, hyR.height)) {
          if (S.drag && S.drag.mode === 'hyg') { S.drag.lastX = e.clientX; S.drag.lastY = e.clientY; }
          else S.drag = { mode: 'hyg', lastX: e.clientX, lastY: e.clientY };
          hy.down = true;
          try { e.preventDefault(); } catch (er) {}
        } else {
          hy.down = false;
          toast('파란 원(현재 부위) 안을 문지르세요', 'info');
        }
      }
      return;
    }
    if (t.closest && t.closest('#po-fx')) return;
    if (S.complete && t.closest && t.closest('#po-frame')) return;
    var i = curStepIdx(), id = STEPS[i].id;
    /* ── 트레이 (도구 툴) ── */
    var trIt = t.closest && t.closest('.po-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key0 = trIt.getAttribute('data-tool');
      if (key0 === 'item' || !key0) return;
      if (toolDone(key0)) return;
      S.drag = { mode: 'tray', key: key0, x0: e.clientX, y0: e.clientY, moved: false, kind: toolKind(key0) };
      return;
    }
    /* ── 3/11 약컵 드래그 ── */
    if (t.closest && t.closest('#po-cupdrag') && id === 'tablet' && S.tab.sub === 'transfer') {
      S.drag = { mode: 'cup', x0: e.clientX, y0: e.clientY, cx0: S.tab.cupX, cy0: S.tab.cupY, moved: false };
      try { e.preventDefault(); } catch (erC) {}
      return;
    }
    /* ── 4/11 시럽 병 흔들기/뒤집기 ── */
    if (t.closest && t.closest('#po-bottletgt') && id === 'syrup' && (S.syr.sub === 'shake' || S.syr.sub === 'label')) {
      S.drag = { mode: 'shake', x0: e.clientX, y0: e.clientY, lastX: e.clientX, dir: 0, acc: 0, moved: false };
      try { e.preventDefault(); } catch (erB) {}
      return;
    }
    /* ── 4/11 시럽 따르기 손잡이 ── */
    if (t.closest && t.closest('#po-knob') && id === 'syrup' && S.syr.sub === 'pour') {
      S.drag = { mode: 'pour', y0: e.clientY, ml0: S.syr.ml };
      try { e.preventDefault(); } catch (erP) {}
      return;
    }
    /* ── 6/11·9/11 침상 등받이 각도 ── */
    if (t.closest && t.closest('#po-bedknob, #po-bedtrack') && (id === 'position' || id === 'aftercare')) {
      S.drag = { mode: 'bed', y0: e.clientY, a0: S.pos.angle };
      try { e.preventDefault(); } catch (erK) {}
      return;
    }
    /* ── 8/11 컵을 입으로 끌어다 주기 ── */
    if (t.closest && t.closest('.po-admincup') && id === 'administer' && !S.adm.done) {
      S.drag = { mode: 'serve', key: t.closest('.po-admincup').getAttribute('data-cup'), x0: e.clientX, y0: e.clientY, moved: false };
      try { e.preventDefault(); } catch (erS) {}
      return;
    }
    /* ── 10/11 불편감 3초 관찰 누르기 ── */
    if (t.closest && t.closest('#po-obsbtn') && id === 'observe' && !S.obs.observed) {
      S.obs.holding = true; S.obs.hold = 0; S.drag = { mode: 'obs' };
      try { e.preventDefault(); } catch (erO) {}
      return;
    }
    if (t.closest && t.closest('[data-act]')) {
      var tapEl = t.closest('[data-act]');
      if (S && e.pointerType && e.pointerType !== 'mouse') S._tapAct = { el: tapEl, x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
      return;
    }
  }
  function onPointerMoveWin(e) {
    if (!M || !S) return;
    if (S.drag && S.drag.mode === 'hyg') { hygMove(e.clientX, e.clientY); return; }
    if (!S.drag) return;
    var d = S.drag, uv = uvFromClient(e.clientX, e.clientY);
    var id = STEPS[curStepIdx()].id;
    if (d.mode === 'tray') {
      if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) { d.moved = true; S.armed = d.key; ghostShow(d.kind, e.clientX, e.clientY); paintTray(); paintOverlay(); }
      if (d.moved) ghostShow(d.kind, e.clientX, e.clientY);
      return;
    }
    if (d.mode === 'cup') {
      var f0 = frameBox(); if (!f0) return;
      var kx = FW / f0.w, ky = FH / f0.h;
      var nx = clamp(d.cx0 + (e.clientX - d.x0) * kx, 250, 770);
      var ny = clamp(d.cy0 + (e.clientY - d.y0) * ky, 170, 440);
      if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 4) d.moved = true;
      if (Math.abs(nx - S.tab.cupX) > 0.2 || Math.abs(ny - S.tab.cupY) > 0.2) {
        S.tab.cupX = nx; S.tab.cupY = ny;
        var hnd = $('po-cupdrag'); if (hnd) { hnd.style.left = (nx / FW * 100).toFixed(2) + '%'; hnd.style.top = (ny / FH * 100).toFixed(2) + '%'; }
        updateLive();
      }
      return;
    }
    if (d.mode === 'shake') {
      var dxs = e.clientX - d.lastX; d.lastX = e.clientX;
      if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) d.moved = true;
      if (Math.abs(dxs) < 0.6) return;
      d.acc = (d.acc || 0) + Math.abs(dxs);
      if (d.acc >= 55) { d.acc = 0; doShake(); }
      return;
    }
    if (d.mode === 'pour') {
      var f1 = frameBox(); if (!f1) return;
      var ksc = FH / f1.h;
      var stageUp = (d.y0 - e.clientY) * ksc;
      var mlN = clamp(d.ml0 + stageUp * (SYR_CUP_MAX / POUR_SPAN), 0, SYR_CUP_MAX);
      mlN = Math.round(mlN * 20) / 20;
      if (Math.abs(mlN - S.syr.ml) > 0.001) { S.syr.ml = mlN; updateLive(); if (performance.now() - (S.syr._fxT || 0) > 220) { S.syr._fxT = performance.now(); fx('pour'); } }
      return;
    }
    if (d.mode === 'bed') {
      var f2 = frameBox(); if (!f2) return;
      var ksc2 = FH / f2.h;
      var span = BEDTRACK.yBottom - BEDTRACK.yTop;
      var aN = clamp(d.a0 + ((d.y0 - e.clientY) * ksc2) * (90 / span), 0, 90);
      aN = Math.round(aN * 10) / 10;
      if (Math.abs(aN - S.pos.angle) > 0.01) {
        S.pos.angle = aN;
        updateLive(); paintInst();
      }
      return;
    }
    if (d.mode === 'serve') { if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) d.moved = true; return; }
    if (d.mode === 'obs') return;
  }
  function onPointerUpWin(e) {
    if (!M || !S) return;
    var hy = hygState(); if (hy && hy.down) hy.down = false;
    if (S._tapAct) {
      var ta = S._tapAct; S._tapAct = null;
      if (e.type !== 'pointercancel' && ta.el && ta.el.isConnected && e.pointerId === ta.id && Math.hypot(e.clientX - ta.x, e.clientY - ta.y) < 14 && performance.now() - ta.t < 900) {
        M._lastAct = { el: ta.el, at: performance.now() };
        M._lastTap = { x: e.clientX, y: e.clientY, at: performance.now() };
        M._supClickUntil = performance.now() + 450;
        (function () { var elRef = ta.el; setTimeout(function () { if (M && M._lastAct && M._lastAct.el === elRef) M._lastAct = null; }, 450); })();
        handleAct(ta.el.getAttribute('data-act'), ta.el);
      }
    }
    var d = S.drag; if (!d) return;
    var uv = uvFromClient(e.clientX, e.clientY);
    var id = STEPS[curStepIdx()].id;
    S.drag = null;
    if (d.mode === 'cup') {
      if (id === 'tablet' && S.tab.sub === 'transfer') {
        var dc = Math.hypot(S.tab.cupX - PREP.blister.x, S.tab.cupY - PREP.blister.y);
        var dp = Math.hypot(S.tab.cupX - PREP.blister.pocket.x, S.tab.cupY - PREP.blister.pocket.y);
        if (dc < 150 || dp < 120) doTabletPop();
        else {
          S.tab.cupX = PREP.medCup.x; S.tab.cupY = PREP.medCup.y;
          var hnd2 = $('po-cupdrag'); if (hnd2) { hnd2.style.left = (S.tab.cupX / FW * 100).toFixed(2) + '%'; hnd2.style.top = (S.tab.cupY / FH * 100).toFixed(2) + '%'; }
          updateLive();
          if (d.moved) toast('약컵을 PTP 약포지 위로 가져가 정제를 덜어내세요', 'info');
        }
      }
      return;
    }
    if (d.mode === 'shake') {
      if (id === 'syrup' && S.syr.sub === 'shake') {
        if (!d.moved) doShake();
        var elb = e.target && e.target.closest ? e.target.closest('.po-bottletgt') : null;
        if (elb) M._lastAct = { el: elb, at: performance.now() };
      }
      return;
    }
    if (d.mode === 'pour') {
      if (id === 'syrup' && S.syr.sub === 'pour') {
        var tgt = S.rx.ml, ml = S.syr.ml;
        if (Math.abs(ml - tgt) <= SYR_TOL) {
          S.syr.ml = tgt; S.syr.sub = 'done';
          toast(S.rx.syr + ' ' + tgt.toFixed(1) + ' mL 계량 완료 ✓ — 메니스커스 일치', 'ok');
          completeStep('시럽 ' + tgt.toFixed(1) + ' mL 정확히 계량');
          paintScene(); paintOverlay(); paintInst();
        } else {
          var over = ml > tgt;
          toast(over ? '과다 — 처방은 ' + tgt.toFixed(1) + ' mL예요. 넘친 시럽은 버리고 다시 계량하세요' : '부족 — 메니스커스를 ' + tgt.toFixed(1) + ' mL 선에 맞춰 다시 계량하세요', 'info');
          S.syr.ml = 0; updateLive();
        }
      }
      return;
    }
    if (d.mode === 'bed') {
      if (id === 'aftercare' && S.pos.angle <= BED_REST_HI && S.pos.angle >= BED_REST_LO) {
        if (!S.after.lowered) {
          S.after.lowered = true; fx('drop');
          toast('편안한 체위(' + Math.round(S.pos.angle) + '°)로 조정 ✓', 'ok');
          paintOverlay(); paintInst(); checkAfterDone();
        }
      }
      return;
    }
    if (d.mode === 'serve') {
      if (id === 'administer' && !S.adm.done) {
        var m = mouthStage(S.pos.angle);
        if (uv) {
          var dx = uv.u * FW - m.x, dy = uv.v * FH - m.y;
          if (Math.hypot(dx, dy) <= 62) doServe(d.key);
          else toast('컵을 대상자 입(표시된 원)까지 끌어다 놓으세요', 'info');
        }
      }
      return;
    }
    if (d.mode === 'obs') {
      if (id === 'observe' && !S.obs.observed) {
        S.obs.holding = false; S.obs.hold = 0;
        toast('3초 동안 계속 누르고 있어야 관찰이 완료돼요', 'info');
        updateLive();
      }
      return;
    }
    if (d.mode === 'tray') {
      ghostHide();
      if (d.moved) {
        M._supUntil = performance.now() + 240;
        if (uv && inFrame(uv, 0.03)) dropAt(uv, d.key);
      }
      return;
    }
  }
  function onInputRoot(e) {
    var t = e.target; if (!t) return;
    if (t.id === 'po-rec-note' && S.record) { S.record.note = t.value; return; }
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'po-exitcover' || (tgtC.classList && tgtC.classList.contains('po-cover')))) return;
    }
    if (e.target && e.target.id === 'po-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#po-emr') && !e.target.closest("[data-act='po-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#po-emr') && !e.target.closest("[data-act='po-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var trIt = e.target.closest && e.target.closest('.po-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key = trIt.getAttribute('data-tool');
      if (key === 'item') {
        var idx = Number(trIt.getAttribute('data-i')); var it = S.items[idx]; if (!it) return;
        if (!it.ok) {
          if (S.prep.wrong.indexOf(idx) < 0) {
            S.prep.wrong.push(idx);
            addErr('wrong-item', it.err || ('불필요한 물품: ' + it.name + ' — 이 처치에 필요하지 않아요'), 'prep-' + idx);
          }
          paintTray(); paintOverlay(); paintCta(); return;
        }
        if (S.prep.selMap[idx]) { delete S.prep.selMap[idx]; S.prep.sel = S.prep.sel.filter(function (x) { return x !== idx; }); fx('tap'); }
        else { if (S.prep.sel.length >= 10) { toast('카트 선반이 가득 찼어요 (최대 10개)', 'info'); return; } S.prep.selMap[idx] = true; S.prep.sel.push(idx); fx('pick'); }
        paintTray(); paintOverlay(); paintCta(); return;
      }
      if (key) {
        if (toolDone(key)) return;
        S.armed = (S.armed === key) ? null : key;
        fx('tap');
        paintTray(); paintInst(); paintOverlay();
        if (STEPS[curStepIdx()].id === 'aftercare' && S.armed === 'tissue') toast('티슈를 잡았어요 — 대상자 입가를 눌러 닦아 주세요', 'info');
        return;
      }
    }
  }
  function handleAct(act, el) {
    var i = curStepIdx(), id = STEPS[i].id;
    if (act === 'po-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'po-exit-stay') { stayInSim(); return; }
    if (act === 'po-exit-leave') { exitToHome(); return; }
    if (act === 'po-count-skip') { skipCountdown(); return; }
    if (act === 'po-rx-mode') {
      if (!S || S.isOsce) return;
      var mx = el.getAttribute('data-m');
      if (!mx || mx === S.rx.mode) return;
      setPracticeMode(mx); return;
    }
    if (act === 'po-rx-cycle') {
      if (!S || S.isOsce) return;
      var ord = ['both', 'tab', 'syr'];
      setPracticeMode(ord[(ord.indexOf(S.rx.mode) + 1) % ord.length]); return;
    }
    if (S.complete) return;
    if (act === 'po-right') {
      if (id !== 'verify') return;
      var k = el.getAttribute('data-k'); S.verify.checked[k] = !S.verify.checked[k]; fx('tap');
      paintOverlay(); paintCta(); return;
    }
    if (act === 'po-match') {
      if (id !== 'verify') return;
      var mk = el.getAttribute('data-k'); S.verify.matched[mk] = !S.verify.matched[mk]; fx('tap');
      if (S.verify.matched[mk]) toast('입원팔찌 ↔ EMR 대조 일치 ✓', 'ok');
      paintOverlay(); paintCta(); return;
    }
    if (act === 'po-explain') { if (id !== 'verify') return; S.verify.explained = !S.verify.explained; fx('tap'); paintOverlay(); paintCta(); return; }
    if (act === 'po-verify-done') {
      if (id !== 'verify') return;
      var v = S.verify;
      if (!(v.matched.name && v.matched.reg && v.matched.birth && v.explained && RIGHT_KEYS.every(function (kk) { return v.checked[kk]; }))) return;
      if (S.hyg.count < 1) { addErr('hygiene', '환자 접촉 전 손위생을 먼저 수행하세요', 'verify-hyg'); return; }
      completeStep('5 Rights·대상자 확인·설명 완료'); return;
    }
    if (act === 'po-tab-skip') {
      if (id !== 'tablet' || S.rx.hasTab) return;
      completeStep('시럽 단일 처방 — 정제 준비 해당 없음'); return;
    }
    if (act === 'po-syr-skip') {
      if (id !== 'syrup' || S.rx.hasSyr) return;
      completeStep('정제 단일 처방 — 시럽 계량 해당 없음'); return;
    }
    if (act === 'po-tab-inspect') {
      if (id !== 'tablet' || S.tab.sub !== 'inspect') return;
      S.tab.inspected = true; S.tab.sub = 'transfer'; fx('tap');
      toast('PTP 약포지 육안 점검 ✓ — 유통기한·포장 상태 양호, 이물·변색 없음', 'ok');
      paintScene(); paintOverlay(); paintInst(); return;
    }
    if (act === 'po-tab-touch') {
      if (id !== 'tablet' || S.tab.sub !== 'transfer') return;
      addErr('touch', '약은 손으로 직접 만지지 않아요 — 약컵이나 뚜껑에 덜어내세요', 'touch-tablet', 2);
      return;
    }
    if (act === 'po-syrup-tap') {
      if (id !== 'syrup') return;
      if (S.syr.sub === 'shake') { /* pointerup에서 처리 */ return; }
      if (S.syr.sub === 'label' && !S.syr.labelUp) {
        if (performance.now() < (S.syr._lockUntil || 0)) return;
        S.syr.labelUp = true; S.syr.sub = 'pour'; S.syr.ml = 0; fx('pour');
        toast('라벨 위로 ✓ — 이제 손잡이를 위로 끌어 메니스커스를 맞추세요', 'ok');
        paintScene(); paintOverlay(); paintInst(); updateLive();
      }
      return;
    }
    if (act === 'po-recheck') {
      if (id !== 'recheck') return;
      var rk = el.getAttribute('data-k'); S.recheck.rows[rk] = !S.recheck.rows[rk]; fx('tap');
      paintOverlay(); return;
    }
    if (act === 'po-recheck-done') {
      if (id !== 'recheck') return;
      var r2 = S.recheck.rows;
      if (!(r2.drug && r2.dose && r2.bed)) return;
      S.recheck.done = true;
      completeStep('투약 직전 재확인 완료 — 약·용량·침상/이름 일치'); return;
    }
    if (act === 'po-pos-check') {
      if (id !== 'position') return;
      var pk = el.getAttribute('data-k'); S.pos.checks[pk] = !S.pos.checks[pk]; fx('tap');
      paintOverlay(); paintCta(); paintInst(); return;
    }
    if (act === 'po-pos-done') {
      if (id !== 'position') return;
      var pc = S.pos.checks;
      if (!(pc.nausea && pc.dysphagia && pc.oral)) return;
      if (S.pos.angle < ANG_TARGET_LO) { addErr('skill', '상체를 45° 이상 올려야 흡인을 예방할 수 있어요 — 등받이를 올리세요', 'pos-low', 2); return; }
      S.pos.done = true;
      completeStep('반좌위 ' + Math.round(S.pos.angle) + '° · 연하 사정 완료'); return;
    }
    if (act === 'po-appr') {
      if (id !== 'approach') return;
      var ak = el.getAttribute('data-k'); S.appr[ak] = !S.appr[ak]; fx('tap');
      S.appr.explained = !!(S.appr.eff && S.appr.side && S.appr.caution);
      paintOverlay(); paintCta(); paintInst(); return;
    }
    if (act === 'po-appr-done') {
      if (id !== 'approach') return;
      var ap = S.appr;
      if (!(ap.eff && ap.side && ap.caution)) return;
      if (!S.hyg2.done) { addErr('hygiene', '대상자 접촉 전 손위생을 먼저 수행하세요', 'appr-hyg', 2); return; }
      completeStep('손위생·투약 설명 완료'); return;
    }
    if (act === 'po-serve-tap') {
      if (id !== 'administer') return;
      fx('tap');
      toast('오른쪽 컵(물컵·약컵·시럽컵)을 끌어 대상자 입에 가져다 대세요', 'info');
      return;
    }
    if (act === 'po-mouth-check') {
      if (id !== 'aftercare') return;
      if (S.armed === 'tissue') {
        S.after.tissue = true; S.armed = null; S.after.mouthOpen = true; fx('tap');
        toast('티슈로 입가를 닦아줌 ✓', 'ok');
        paintTray(); paintOverlay(); paintInst(); checkAfterDone();
      } else if (!S.after.oral) {
        S.after.oral = true; S.after.mouthOpen = true; fx('tap');
        toast('구강 확인 ✓ — 입 안·혀 밑에 남은 약 없음', 'ok');
        paintOverlay(); paintInst(); checkAfterDone();
      }
      return;
    }
    if (act === 'po-obs-check') {
      if (id !== 'observe') return;
      var ok2 = el.getAttribute('data-k'); S.obs.checks[ok2] = !S.obs.checks[ok2]; fx('tap');
      paintOverlay(); paintCta(); paintInst(); return;
    }
    if (act === 'po-obs-done') {
      if (id !== 'observe') return;
      var oc = S.obs.checks;
      if (!(oc.se && oc.fall && oc.asp)) return;
      if (!S.obs.observed) { toast('불편감 확인 3초 관찰을 먼저 완료하세요', 'info'); return; }
      completeStep('관찰·교육 완료 — 불편감 없음'); return;
    }
    if (act === 'po-hyg') {
      var mode = i === 10 ? 'final' : (i === 6 ? 'approach' : 'main');
      openHyg(mode, el.getAttribute('data-m')); return;
    }
    if (act === 'po-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'po-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'po-hyg-close') { closeHyg(); return; }
    if (act === 'po-hyg-start') { hygStart(); return; }
    if (act === 'po-prep-done') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      if (S.prep.sel.length < okN) return;
      completeStep('물품 준비 완료'); return;
    }
    if (act === 'po-final-hyg') { openHyg('final', 'gel'); return; }
    if (act === 'po-open-record') { fx('tap'); openRecord(); return; }
    if (act === 'po-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'po-rec-check') {
      var ci = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.po-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci] = !S.record.checks[ci]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.po-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'po-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.po-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.po-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'po-rec-submit') {
      var doneN = S.record.checks.filter(Boolean).length;
      if (doneN < recordChecks(S.rx).length || !S.record.resp) return;
      finish(); return;
    }
    if (act === 'po-retry') { retry(); return; }
    if (act === 'po-exit') { exitToHome(); return; }
  }

  /* ── 단계별 핵심 상호작용 ── */
  function doShake() {
    if (!S || S.syr.sub !== 'shake') return;
    S.syr.shakes = Math.min(SHAKE_NEED, (S.syr.shakes || 0) + 1);
    S.syr._wobT = 0.3; fx('tap');
    if (S.syr.shakes >= SHAKE_NEED) {
      S.syr.sub = 'label'; S.syr._lockUntil = performance.now() + 320;
      toast('시럽 충분히 흔들었어요 ✓ — 병을 눌러 라벨을 위로 돌리세요', 'ok');
      paintScene(); paintOverlay(); paintInst(); updateLive();
    } else {
      toast('흔들기 ' + S.syr.shakes + '/' + SHAKE_NEED + ' — 조금 더 흔드세요', 'info');
      updateLive(); paintOverlay(); paintInst();
    }
  }
  function doTabletPop() {
    var t = S && S.tab; if (!t || t.sub !== 'transfer') return;
    t.inCup = true; t.popped = true; t.sub = 'done'; fx('pill');
    t.cupX = PREP.medCup.x; t.cupY = PREP.medCup.y;
    toast('정제 ' + (S.rx.tabCount || 1) + '정을 약컵에 옮김 ✓ — 손으로 직접 만지지 않았어요', 'ok');
    completeStep('정제 ' + (S.rx.tabCount || 1) + '정을 약컵에 옮김'); paintScene(); paintOverlay(); paintInst();
  }
  function nextStage(after) {
    var rx = S.rx || { hasTab: true, hasSyr: true };
    if (after === 'sip') return rx.hasTab ? 'tablet' : (rx.hasSyr ? 'syrup' : 'water2');
    if (after === 'tablet') return rx.hasSyr ? 'syrup' : 'water2';
    if (after === 'syrup') return 'water2';
    return 'done';
  }
  function doServe(key) {
    var a = S.adm; if (!a || a.done) return;
    var rx = S.rx || { hasTab: true, hasSyr: true };
    if (key === 'water') {
      if (a.stage === 'sip') {
        a.sips = 1; var ns = nextStage('sip'); a.stage = ns; fx('tap');
        if (ns === 'tablet') toast('물 한 모금 ✓ — 연하곤란 없음 (침 삼킴 양호)', 'ok');
        else if (ns === 'syrup') toast('물 한 모금 ✓ — 연하곤란 없음, 이제 시럽을 복용합니다', 'ok');
        else toast('물 한 모금 ✓ — 이제 물 한 모금 더로 삼킴을 확인하세요', 'ok');
      }
      else if (a.stage === 'water2') { a.stage = 'done'; a.done = true; fx('drop'); toast('물 한 모금 더 ✓ — 삼킴 확인 완료', 'ok'); completeStep('투약 실행 완료 — 물 한 모금 → ' + (rx.hasTab ? '정제 → ' : '') + (rx.hasSyr ? '시럽 → ' : '') + '물 · 삼킴 확인'); }
      else if (a.stage === 'tablet') { toast('지금은 정제(약컵)를 복용할 차례예요', 'info'); return; }
      else if (a.stage === 'syrup') { toast('지금은 시럽(시럽컵)을 복용할 차례예요', 'info'); return; }
    } else if (key === 'med') {
      if (!rx.hasTab) return;
      if (a.stage === 'tablet') {
        a.tabletTaken = true; var ns2 = nextStage('tablet'); a.stage = ns2; fx('pill');
        toast('정제 ' + (rx.tabCount || 1) + '정 복용 ✓ — 한 번에 한 알씩 삼킴 확인' + (ns2 === 'syrup' ? ', 이제 시럽을 복용합니다' : ''), 'ok');
      }
      else if (a.stage === 'sip') { toast('물 한 모금으로 연하곤란을 먼저 확인하세요', 'info'); return; }
      else { toast('정제는 이미 복용했어요', 'info'); return; }
    } else if (key === 'syrup') {
      if (!rx.hasSyr) return;
      if (a.stage === 'syrup') { a.syrupTaken = true; a.stage = 'water2'; fx('pour'); toast('시럽 ' + rx.ml.toFixed(1) + ' mL 복용 ✓ — 물 한 모금 더로 삼킴을 확인하세요', 'ok'); }
      else if (a.stage === 'sip' || (a.stage === 'tablet' && rx.hasTab)) { toast(rx.hasTab ? '정제를 먼저 복용한 뒤 물약(시럽)을 복용하세요' : '물 한 모금으로 연하곤란을 먼저 확인하세요', 'info'); return; }
      else { toast('시럽은 이미 복용했어요', 'info'); return; }
    }
    paintScene(); paintOverlay(); paintInst(); paintCta();
  }
  function checkAfterDone() {
    var f = S.after;
    if (f.oral && f.tissue && f.lowered && !S.complete) {
      S.pos.done = true;
      completeStep('구강 확인·티슈·편안한 체위 완료');
    }
  }
  function dropAt(uv, key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'aftercare') {
      if (key === 'tissue') { S.armed = 'tissue'; toast('티슈를 잡았어요 — 대상자 입가를 눌러 닦아 주세요', 'info'); paintTray(); paintOverlay(); }
      return;
    }
    if (id === 'record') {
      var w = S.waste; if (w.sorted[key]) return;
      var inLeft = uv.u < 0.50 && uv.v > 0.12;
      var inRight = uv.u >= 0.50 && uv.u < 0.94 && uv.v > 0.12;
      if (!inLeft && !inRight) { toast('폐기물함 위로 끌어다 놓으세요', 'info'); return; }
      var expectLeft = (key === 'pouch');
      if ((expectLeft && inLeft) || (!expectLeft && inRight)) {
        w.sorted[key] = true; S.armed = null; fx('waste');
        toast(toolName(key) + ' → ' + (inLeft ? '일반 폐기물함' : '의료폐기물 전용 용기') + ' ✓', 'ok');
        var __need = wasteNeeds();
        var __okAll = true; for (var __k = 0; __k < __need.length; __k++) { if (!w.sorted[__need[__k]]) __okAll = false; }
        if (__okAll) { w.done = true; toast('분리배출 완료 — 마무리 손위생을 수행하세요', 'ok'); }
        paintScene(); paintOverlay(); paintTray(); paintCta(); paintInst();
      } else {
        addErr('waste', expectLeft ? '약포지·PTP 포장은 일반 폐기물함에 버리세요' : wasteCupName(S.rx) + '은 의료폐기물 전용 용기에 버리세요', 'waste-' + key, 2);
      }
      return;
    }
  }

  /* ═══════════════════════════════════════════════════════════════
     디버그 · 외부 API
     ═══════════════════════════════════════════════════════════════ */
  function debugInfo() {
    if (!S) return null;
    var i = curStepIdx();
    var hyAct = S._hygMode === 'approach' ? S.hyg2 : (S._hygMode === 'final' ? S.hyg3 : S.hyg);
    return {
      engine: 'posim2', version: VERSION, id: 2, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      practiceMode: S.isOsce ? null : (S.rx.mode),
      bed: { scene: bedSceneFor(S.pos.angle).id, angle: bedSceneFor(S.pos.angle).angle },
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hyg.count > 0, count: S.hyg.count, open: hyAct.open, phase: hyAct.phase, step: hyAct.step, prog: hyAct.prog, moved: hyAct.moved || 0, need: hyAct.need || 0, method: hyAct.method || S.hyg.method || null, mode: S._hygMode || null },
      hyg2: { done: !!S.hyg2.done }, hyg3: { done: !!S.hyg3.done },
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      verify: { matched: Object.assign({}, S.verify.matched), checked: Object.assign({}, S.verify.checked), explained: S.verify.explained, sub: S.verify.sub },
      tab: { sub: S.tab.sub, inspected: !!S.tab.inspected, inCup: !!S.tab.inCup, touched: S.tab.touched || 0, cupX: Math.round(S.tab.cupX * 10) / 10, cupY: Math.round(S.tab.cupY * 10) / 10 },
      syr: { sub: S.syr.sub, shakes: S.syr.shakes || 0, labelUp: !!S.syr.labelUp, ml: S.syr.ml, target: S.rx.ml, tol: SYR_TOL },
      recheck: { rows: Object.assign({}, S.recheck.rows), done: !!S.recheck.done },
      pos: { angle: S.pos.angle, checks: Object.assign({}, S.pos.checks), done: !!S.pos.done, mouth: mouthStage(S.pos.angle) },
      appr: { explained: !!S.appr.explained, eff: !!S.appr.eff, side: !!S.appr.side, caution: !!S.appr.caution },
      adm: { stage: S.adm.stage, sips: S.adm.sips || 0, tabletTaken: !!S.adm.tabletTaken, syrupTaken: !!S.adm.syrupTaken, done: !!S.adm.done },
      after: { oral: !!S.after.oral, tissue: !!S.after.tissue, lowered: !!S.after.lowered, mouthOpen: !!S.after.mouthOpen },
      obs: { checks: Object.assign({}, S.obs.checks), hold: Math.round((S.obs.hold || 0) * 100) / 100, observed: !!S.obs.observed, holding: !!S.obs.holding },
      compact: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      waste: { sorted: Object.assign({}, S.waste.sorted), done: !!S.waste.done },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, resp: S.record.resp, submitted: S.record.submitted },
      armed: S.armed, patient: S.patient, vitals: S.vitals, rx: S.rx,
      html: S.record.open ? 'record' : S._hygMode ? 'hyg' : S.done ? 'result' : null
    };
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygMode = null; S.emrOpen = false; S.armed = null; S.drag = null; S.complete = null;
    S.hyg = newHyg(); S.hyg2 = newHygDone(); S.hyg3 = newHygDone();
    S.verify = { matched: { name: false, reg: false, birth: false }, checked: { pt: false, drug: false, dose: false, route: false, time: false }, explained: false, sub: 'verify' };
    S.tab = newTab(); S.syr = newSyr(); S.recheck = newRecheck(); S.pos = newPos(); S.appr = newAppr();
    S.adm = newAdm(); S.after = newAfter(); S.obs = newObs(); S.waste = newWaste(); S.record = newRecord();
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.phase = 'prep'; S.stepIdx = 0; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < 10) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    S.phase = 'run';
    if (i >= 2) { S.hyg.count = 1; S.verify.matched = { name: true, reg: true, birth: true }; S.verify.checked = { pt: true, drug: true, dose: true, route: true, time: true }; S.verify.explained = true; }
    if (i >= 3) { S.tab = S.rx.hasTab ? { sub: 'done', inspected: true, inCup: true, touched: 0, popped: true, cupX: PREP.medCup.x, cupY: PREP.medCup.y, dragging: false } : newTab(); if (!S.rx.hasTab) S.tab.sub = 'none'; }
    if (i >= 4) { S.syr = S.rx.hasSyr ? { sub: 'done', shakes: SHAKE_NEED, labelUp: true, ml: S.rx.ml, holdT: 0, lastX: 0, lastDir: 0, acc: 0, lockT: 0 } : newSyr(); if (!S.rx.hasSyr) S.syr.sub = 'none'; }
    if (i >= 5) { S.recheck = { rows: { drug: true, dose: true, bed: true }, done: true }; }
    if (i >= 6) { S.pos = { angle: 60, checks: { nausea: true, dysphagia: true, oral: true }, dragging: false, done: true }; }
    if (i >= 7) { S.hyg2.done = true; S.appr = { explained: true, eff: true, side: true, caution: true }; }
    if (i >= 8) { S.adm = { stage: 'done', sips: 1, tabletTaken: !!S.rx.hasTab, syrupTaken: !!S.rx.hasSyr, done: true }; }
    if (i >= 9) { S.after = { oral: true, tissue: true, lowered: true, mouthOpen: true }; S.pos.angle = 30; }
    if (i >= 10) { S.obs = { checks: { se: true, fall: true, asp: true }, hold: OBS_HOLD, observed: true, holding: false }; }
    enterStep(i);
    paintAll();
  }

  window.NS_POSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 2; } catch (e) { return true; }
    },
    active: function () { return !!M && !M.dead; },
    mount: mount, unmount: unmount,
    debugInfo: debugInfo, jump: jump,
    api: { state: function () { return S; }, open: function (mode) { openHyg(mode || 'main', 'gel'); }, finishToRecord: function () { if (!S || S.done) return; S.waste.sorted = { pouch: !!(S.rx && S.rx.hasTab), cup: true }; S.waste.done = true; S.hyg3.done = true; paintAll(); openRecord(); } }
  };
})();
