/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.37.0 — 09번 단순도뇨 「2D 벡터 황금 엔진」(NS_STCSIM)
   ─ 01~08번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ 1) 물품 준비(카트 — 유치도뇨관(Foley)·증류수 주사기·소변주머니·지용성 바셀린·일반장갑·투약카드 함정)
      → 2) 손위생(파란 원 6단계) + 대상자 확인(개방형 질문·팔찌↔처방지 대조) + 설명 + 커튼(프라이버시)
      → 3) 체위 취하기(여성 배횡와위 무릎 굽혀 벌리기 / 남성 앙와위) + 노출 최소화
      → 4) 방수포 깔기 + 멸균 도뇨 세트 무균 개봉(먼 쪽 → 양옆 → 내 몸 쪽) + 소독액 붓기
      → 5) 멸균장갑 무균 착용 + 단순도뇨관(넬라톤, 여 6~7Fr·남 7~8Fr) 선택 + 수용성 윤활제 도포
      → 6) 공포(hole towel) 덮기 + 비우세손으로 벌려 고정 + 대음순→소음순→요도 위→아래 소독(솜 1회씩 교체)
      → 7) 카테터 삽입(이완 안내 · 여 5~8cm/남 12~18cm · 소변 확인 후 2~4cm 추가 · 질 오삽입 시 폐기·교체)
      → 8) 소변 배액(곡반) + 검체 채취(처방 시) + 1,000mL 이상 급속 배액 시 클램핑·의사 보고
      → 9) 카테터 천천히 발침 + 마른 거즈로 회음부 건조
      → 10) 체위·프라이버시 원상복귀 · 소변량 측정 · 폐기물 분리배출 · 마무리 손위생
      → 11) 간호기록지(주호소 c.c·삽입 시각·카테터 Fr·소변량/색/양상·검체 여부·대상자 반응·~을 호소함·scrollTop 보존) → 성적표
   ─ 모든 선택자 .stc-root 하위 스코프 격리 · html[data-stcsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var VERSION = '2.37.0';
  /* v2.37.0 — 전 술기 공용 효과음(NS_SFX) 래퍼: 미지원/차단 환경에서도 조용히 무시 */
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }
  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }
  var FW = 990, FH = 605;
  var COUNTDOWN_DUR = 3.0;
  var DRAIN_T = 2.6;               /* 소변 배액(압축) */
  var REMOVE_T = 1.8;              /* 카테터 발침(압축) */
  var REPORT_HOLD = 3.0;           /* 의사 보고 3초 누르기 */
  var LUB_LO_F = 3, LUB_HI_F = 5, LUB_LO_M = 12, LUB_HI_M = 15, LUB_MAX = 20;   /* 수용성 윤활제 도포 길이(cm) */
  var INS_MAX = 24;                /* 삽입 깊이 슬라이더 최대(cm) */
  var EXTRA_MAX = 6;               /* 소변 확인 후 추가 삽입 최대(cm) */
  var EXTRA_LO = 2, EXTRA_HI = 4;  /* 소변 확인 후 2~4cm 추가 삽입 */
  var HIGH_VOL = 1000;             /* 1,000mL 이상 급속 배액 — 클램핑·의사 보고 */
  var OUT = '#3d5666', OUT2 = '#2c4658';

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'check', tag: '손위생·대상자 확인·설명·프라이버시' },
    { id: 'position', tag: '체위 취하기·노출 최소화' },
    { id: 'openkit', tag: '방수포·멸균 세트 무균 개봉' },
    { id: 'gloves', tag: '멸균장갑 착용·카테터 윤활' },
    { id: 'cleanse', tag: '공포 덮기·회음부 소독' },
    { id: 'insert', tag: '카테터 삽입' },
    { id: 'drain', tag: '소변 배액·검체 채취' },
    { id: 'remove', tag: '카테터 발침·회음부 건조' },
    { id: 'aftercare', tag: '원상복귀·폐기물 정리' },
    { id: 'recordstep', tag: '간호기록지 작성' }
  ];
  var HYG_STEPS = [
    { n: '손바닥', d: '손바닥과 손바닥을 마주 대고 문지릅니다', s: '손바닥 → 손바닥', cx: 0.40, cy: 0.54 },
    { n: '손등', d: '손바닥으로 반대편 손등을 감싸 문지릅니다', s: '손등 → 손바닥', cx: 0.56, cy: 0.50 },
    { n: '손가락 사이', d: '손가락을 깍지 끼어 손가락 사이를 문지릅니다', s: '손가락 사이', cx: 0.44, cy: 0.42 },
    { n: '손가락 관절', d: '손가락 관절을 반대편 손바닥에 대고 문지릅니다', s: '손가락 관절', cx: 0.50, cy: 0.62 },
    { n: '엄지손가락', d: '엄지손가락을 감싸 쥐고 회전하며 문지릅니다', s: '엄지손가락', cx: 0.30, cy: 0.48 },
    { n: '손끝·손목', d: '반대편 손바닥에 손끝을 대고 회전한 뒤 손목까지 문지릅니다', s: '손끝 → 손목', cx: 0.55, cy: 0.72 }
  ];
  /* OSCE 9번 랜덤 케이스 분기 매핑 — 템플릿 id 앞부분으로 판정 (사이트 data-2.js·osce-data.js 표준) */
  var MISINS = { 'straight-postpartum': 1, 'straight-elderly-female': 1 };        /* 여성 질 오삽입 → 즉시 폐기·새 카테터 교체 */
  var HIGHVOL = { 'straight-postop': 1050, 'straight-retention-old': 1150 };      /* 1,000mL 이상 → 클램핑·의사 보고 */
  var SPECIMEN = { 'straight-uti-female': 1, 'straight-peds-urine': 1 };          /* 중간 소변 무균 검체통 채취 */
  var CLEANSE_F = [
    { n: '양편 대음순', d: '왼쪽 → 오른쪽으로, 위에서 아래로 한 번' },
    { n: '양편 소음순', d: '왼쪽 → 오른쪽으로, 위에서 아래로 한 번' },
    { n: '요도구', d: '가장 안쪽·깨끗한 부위 — 위에서 아래로 한 번' }
  ];
  var CLEANSE_M = [
    { n: '포피 당겨 요도구 노출', d: '음경을 잡고 포피를 뒤로 당긴 뒤 위에서 아래로' },
    { n: '요도구 중심', d: '요도구에서 위→아래로 한 번' },
    { n: '요도구 바깥쪽', d: '요도구를 중심으로 바깥쪽으로 둥글게' }
  ];
  var PREP_REQ = ['멸균 도뇨 세트', '넬라톤 카테터', '멸균장갑', '소독솜', '소독액(베타딘)', '수용성 윤활제', '멸균 곡반', '방수포', '공포(hole towel)', '무균 소변검체통', '손소독제', '간호기록지', '소변기(측정용)'];
  var PREP_TRAPS = [
    ['유치도뇨관(Foley 14~16Fr)', '유치도뇨관(Foley)은 풍선·소변주머니가 달린 유치도뇨용 — 단순도뇨는 일회용 넬라톤 카테터(여 6~7Fr·남 7~8Fr)를 씁니다'],
    ['증류수 주사기', '증류수 주사기는 Foley 풍선 팽창용 — 단순도뇨에는 필요하지 않아요'],
    ['소변주머니(유치용)', '단순도뇨는 배액 후 바로 카테터를 제거합니다 — 소변주머니는 유치도뇨용이에요'],
    ['지용성 바셀린', '지용성 바셀린은 물에 씻기지 않아 요도·방광을 자극하고 감염 위험을 높여요 — 수용성 윤활제를 쓰세요'],
    ['비멸균 일반장갑', '일반(비멸균) 장갑은 무균술을 깨뜨려요 — 멸균장갑을 사용하세요'],
    ['투약카드', '불필요한 물품: 투약카드 — 단순도뇨에는 처방지·대상자 팔찌를 확인합니다']
  ];
  var PREP_SLOTS = [
    [0.292, 0.225], [0.365, 0.225], [0.438, 0.225], [0.511, 0.225], [0.584, 0.225], [0.657, 0.225], [0.730, 0.225],
    [0.292, 0.660], [0.365, 0.660], [0.438, 0.660], [0.511, 0.660], [0.584, 0.660], [0.657, 0.660], [0.730, 0.660]
  ];

  /* ── SVG 아이콘 (48×48, 통일 외곽선 · 일러스트는 assets/vs·stc 재사용) ── */
  function ic(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var f = function (fill) { return 'fill="' + fill + '" '; };
    switch (kind) {
      case 'dset': return '<svg viewBox="0 0 48 48"><rect x="6" y="10" width="36" height="28" rx="4" ' + f('#eef5fb') + o + '/><path d="M6 20 h36 M24 10 v-4 M18 10 v4 M30 10 v4" ' + o + '/><path d="M12 30 c6 -1 10 -4 12 -8" fill="none" ' + o + '/><circle cx="34" cy="30" r="4" ' + f('#9fd0f5') + o + '/></svg>';
      case 'nelaton': return '<svg viewBox="0 0 48 48"><path d="M8 38 c10 -2 16 -10 18 -18 c1.4 -5 5.4 -8 10 -6" fill="none" ' + o + '/><rect x="6" y="32" width="11" height="9" rx="2.4" ' + f('#eaf6ff') + o + '/><circle cx="37" cy="13" r="3.4" ' + f('#cfe5f8') + o + '/><path d="M14 30 c5 -2 9 -6 11 -11" fill="none" stroke="#7fb4e8" stroke-width="1.8"/></svg>';
      case 'gloves': return '<svg viewBox="0 0 48 48"><path d="M17 40 v-12 l-4 -8 a2.4 2.4 0 0 1 4.4 -1.8 l3.6 6 v-14 a2.4 2.4 0 0 1 4.8 0 v11 v-13 a2.4 2.4 0 0 1 4.8 0 v13 v-9 a2.4 2.4 0 0 1 4.8 0 v11 l2 -3 a2.2 2.2 0 0 1 4 2 l-5 9 v9 z" ' + f('#e3f1fb') + o + '/></svg>';
      case 'boxglv': return '<svg viewBox="0 0 48 48"><rect x="9" y="20" width="30" height="20" rx="3" ' + f('#fdf1d8') + o + '/><path d="M15 20 v-6 a3 3 0 0 1 3 -3 h12 a3 3 0 0 1 3 3 v6" fill="none" ' + o + '/><path d="M18 28 h12 M18 33 h8" stroke="#b08a4a" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'swab': return '<img src="assets/vs/swab.webp" alt="" draggable="false">';
      case 'antiseptic': return '<svg viewBox="0 0 48 48"><rect x="15" y="16" width="18" height="25" rx="4" ' + f('#f2c27a') + o + '/><rect x="18" y="22" width="12" height="11" rx="2" ' + f('#fff4dd') + o + '/><path d="M20 16 v-5 h8 v5" fill="none" ' + o + '/><path d="M24 9 v-3" ' + o + '/></svg>';
      case 'lubri': return '<svg viewBox="0 0 48 48"><path d="M14 34 h20 a3 3 0 0 0 3 -3 v-8 l-4 -5 h-18 l-4 5 v8 a3 3 0 0 0 3 3 z" ' + f('#dff3ff') + o + '/><path d="M15 18 l-4 -6 h26 l-4 6" ' + f('#ffffff') + o + '/><rect x="19" y="24" width="10" height="6" rx="1.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'bowl': return '<svg viewBox="0 0 48 48"><path d="M7 22 h34 a17 12 0 0 1 -34 0 z" ' + f('#e6eef4') + o + '/><path d="M7 22 h34" ' + o + '/><path d="M14 22 c3 4 5 6 10 7" fill="none" stroke="#7fb4e8" stroke-width="1.8"/></svg>';
      case 'drape': return '<svg viewBox="0 0 48 48"><rect x="6" y="12" width="36" height="24" rx="4" ' + f('#cfe5f8') + o + '/><path d="M6 22 h36 M18 12 v24 M30 12 v24" stroke="#7fa9c9" stroke-width="1.8" fill="none"/></svg>';
      case 'holetowel': return '<svg viewBox="0 0 48 48"><rect x="6" y="12" width="36" height="24" rx="4" ' + f('#f6fbff') + o + '/><ellipse cx="24" cy="24" rx="6.5" ry="7.5" ' + f('#dceefc') + o + '/><path d="M6 20 h36 M6 28 h36" stroke="#9fc0dc" stroke-width="1.6" fill="none"/></svg>';
      case 'specimen': return '<svg viewBox="0 0 48 48"><path d="M14 16 h20 l-2 24 a3 3 0 0 1 -3 2.6 h-10 a3 3 0 0 1 -3 -2.6 z" ' + f('#ffffff') + o + '/><rect x="13" y="11" width="22" height="5" rx="2" ' + f('#e4574f') + o + '/><path d="M15 26 h18 l-1.4 13 h-15.2 z" ' + f('#f6d67a') + ' stroke="none"/><rect x="18" y="29" width="12" height="7" rx="1.4" ' + f('#ffffff') + ' stroke="#b08a4a" stroke-width="1.6"/></svg>';
      case 'gelbottle': return '<svg viewBox="0 0 48 48"><rect x="17" y="18" width="14" height="22" rx="4" ' + f('#ffffff') + o + '/><rect x="20" y="23" width="8" height="9" rx="1.5" ' + f('#dceefc') + o + '/><path d="M21 18 v-5 h10 v4" fill="none" ' + o + '/><circle cx="33" cy="13" r="2.6" ' + f('#9fd0f5') + o + '/></svg>';
      case 'record': return '<svg viewBox="0 0 48 48"><rect x="11" y="7" width="26" height="34" rx="4" ' + f('#ffffff') + o + '/><path d="M16 16 h16 M16 22 h16 M16 28 h10 M16 34 h7" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'urinal': return '<svg viewBox="0 0 48 48"><path d="M13 14 h22 v18 a6 6 0 0 1 -6 6 h-10 a6 6 0 0 1 -6 -6 z" ' + f('#eaf6ff') + o + '/><path d="M13 14 l4 -7 h14 l4 7" fill="none" ' + o + '/><path d="M15 26 h18 v6 a4 4 0 0 1 -4 4 h-10 a4 4 0 0 1 -4 -4 z" ' + f('#f1c96d') + ' stroke="none"/><path d="M19 16 v6 M24 16 v8 M29 16 v5" stroke="#7fa3c2" stroke-width="1.6"/></svg>';
      case 'foley': return '<svg viewBox="0 0 48 48"><path d="M8 38 c10 -2 16 -9 18 -17 c1.6 -5 5 -8 9 -6" fill="none" ' + o + '/><circle cx="36" cy="13" r="6" ' + f('#f9d5d0') + o + '/><rect x="6" y="32" width="11" height="9" rx="2.4" ' + f('#eaf6ff') + o + '/><path d="M35 6 v-3 M40 6 l3 -3" ' + o + '/></svg>';
      case 'syringe': return '<svg viewBox="0 0 48 48"><path d="M9 39 L15 33" ' + o + '/><rect x="13" y="17" width="22" height="12" rx="2.4" transform="rotate(-45 24 24)" ' + f('#ffffff') + o + '/><path d="M17 20 l14 10 M40 8 l-5 5" ' + o + '/><path d="M36 12 l6 6" ' + o + '/><path d="M20 22 l8 8" stroke="#7fb4e8" stroke-width="1.8" fill="none"/></svg>';
      case 'urinebag': return '<svg viewBox="0 0 48 48"><rect x="14" y="14" width="20" height="26" rx="5" ' + f('#eaf6ff') + o + '/><path d="M24 14 v-6 M18 14 h12" ' + o + '/><path d="M16 30 h16 v6 a4 4 0 0 1 -4 4 h-8 a4 4 0 0 1 -4 -4 z" ' + f('#f1c96d') + ' stroke="none"/></svg>';
      case 'vaseline': return '<svg viewBox="0 0 48 48"><rect x="12" y="18" width="24" height="20" rx="4" ' + f('#f3e2c0') + o + '/><rect x="12" y="12" width="24" height="7" rx="2.4" ' + f('#ffffff') + o + '/><path d="M18 28 h12 M18 33 h8" stroke="#b08a4a" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'pillcard': return '<svg viewBox="0 0 48 48"><rect x="10" y="9" width="28" height="30" rx="4" ' + f('#ffffff') + o + '/><rect x="15" y="14" width="18" height="7" rx="1.6" ' + f('#dceefc') + o + '/><path d="M15 27 h18 M15 32 h11" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'catheter': return '<svg viewBox="0 0 48 48"><path d="M10 36 c8 -2 12 -8 14 -16 c1.6 -6 6 -8 10 -6" fill="none" ' + o + '/><rect x="8" y="32" width="10" height="8" rx="2.4" ' + f('#eaf6ff') + o + '/><circle cx="36" cy="14" r="4" ' + f('#cfe5f8') + o + '/></svg>';
      case 'biohazard': return '<svg viewBox="0 0 48 48"><rect x="13" y="8" width="22" height="6" rx="2" ' + f('#f3a19c') + o + '/><path d="M11 14 h26 l-3 27 a3 3 0 0 1 -3 3 h-14 a3 3 0 0 1 -3 -3 z" ' + f('#e4574f') + o + '/><rect x="18" y="22" width="12" height="10" rx="1.6" ' + f('#ffffff') + ' stroke="#9c252c" stroke-width="1.8"/></svg>';
      case 'pack': return '<svg viewBox="0 0 48 48"><rect x="9" y="12" width="30" height="26" rx="4" ' + f('#eef5fb') + o + '/><path d="M9 20 h30 M18 12 v-3 h12 v3" ' + o + '/><path d="M18 30 h12" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }
  function kindOf(name) {
    var n = String(name || '');
    if (/유치|Foley/i.test(n)) return 'foley';
    if (/넬라톤|단순도뇨관/.test(n)) return 'nelaton';
    if (/도뇨\s*세트/.test(n)) return 'dset';
    if (/증류수|주사기/.test(n)) return 'syringe';
    if (/소변주머니|소변백|주머니/.test(n)) return 'urinebag';
    if (/바셀린|지용성/.test(n)) return 'vaseline';
    if (/일반장갑|비멸균/.test(n)) return 'boxglv';
    if (/장갑/.test(n)) return 'gloves';
    if (/소독솜/.test(n)) return 'swab';
    if (/소독액|베타딘|클로르헥시딘/.test(n)) return 'antiseptic';
    if (/윤활/.test(n)) return 'lubri';
    if (/곡반/.test(n)) return 'bowl';
    if (/방수포/.test(n)) return 'drape';
    if (/공포|hole towel/i.test(n)) return 'holetowel';
    if (/검체통/.test(n)) return 'specimen';
    if (/손소독/.test(n)) return 'gelbottle';
    if (/기록지/.test(n)) return 'record';
    if (/소변기|측정/.test(n)) return 'urinal';
    if (/투약카드|투약 카드/.test(n)) return 'pillcard';
    if (/폐기물/.test(n)) return 'biohazard';
    if (/포장|봉지/.test(n)) return 'pack';
    if (/도뇨/.test(n)) return 'catheter';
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
  function fmt1(n) { return (Math.round(Number(n) * 10) / 10).toFixed(1); }
  function normName(s) { return String(s == null ? '' : s).replace(/\s+/g, ''); }
  function fmtVol(v) { return String(Math.round(Number(v) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* ═══════════════════════════════════════════════════════════════
     상태 · 세션
     ═══════════════════════════════════════════════════════════════ */
  var S = null, M = null;

  function parsePatient(rxText, boot) {
    var t = String(rxText || '');
    var p = { name: '김OO', sex: '여', age: 40, regNo: '20261209', birth: '1986-05-14', room: '비뇨기과 3병동 305호',
              dx: '요정체', allergy: '없음', cc: '소변이 시원하게 안 나오고 아랫배가 빵빵해요…' };
    var m = /^([가-힣]{1,4})\s*\(([남여])\s*\/\s*(\d+)\)/.exec(t);
    if (m) {
      p.name = m[1]; p.sex = m[2]; p.age = Number(m[3]);
      p.birth = (2026 - p.age) + '-05-14';
      var rest = t.slice(m[0].length).replace(/^[\s·.]+/, '');
      var di = rest.indexOf('.');
      var dxGuess = (di >= 0 ? rest.slice(di + 1) : rest).replace(/^[\s·.]+/, '').split('.')[0].trim();
      if (dxGuess && !/단순도뇨|소변|도뇨|배출|측정/.test(dxGuess)) p.dx = dxGuess;
    }
    var mr = /등록\s*(\d{5,})/.exec(t); if (mr) p.regNo = mr[1];
    if (boot && boot.patient) {
      Object.keys(boot.patient).forEach(function (k) {
        if (boot.patient[k] == null || boot.patient[k] === '') return;
        if (k === 'sex') p.sex = (boot.patient.sex === 'F' || boot.patient.sex === '여') ? '여' : '남';
        else if (k === 'ageGroup') return;
        else p[k] = boot.patient[k];
      });
    }
    if (boot && boot.osceCase && boot.osceCase.complaint) p.cc = boot.osceCase.complaint;
    if (boot && boot.osceCase && boot.osceCase.emr && boot.osceCase.emr.dx) p.dx = boot.osceCase.emr.dx;
    if (!p.birth) p.birth = (2026 - p.age) + '-05-14';
    return p;
  }
  function parseVitals(boot) {
    var v = null;
    if (boot && boot.vitals && boot.vitals.sys != null) {
      var b = boot.vitals;
      v = { bt: Math.round(Number(b.bt) * 10) / 10, hr: Number(b.hr) || 0, rr: Number(b.rr) || 0, sys: Number(b.sys) || 0, dia: Number(b.dia) || 0, spo2: Number(b.spo2) || 0 };
    }
    if (!v || !v.hr) v = { bt: 36.8, hr: 80, rr: 18, sys: 128, dia: 78, spo2: 97 };
    return v;
  }
  function rxSummary() {
    var t = S;
    if (!t) return '';
    var ord = '';
    try { ord = String((t.emr && t.emr.order) || '').split('·').slice(1).join('·').trim(); } catch (e) {}
    if (!ord) ord = (t.specNeeded ? '소변 검사·배양' : '소변 배출·양·성상 측정');
    return '단순도뇨 · ' + ord;
  }
  function buildItems() {
    var list = [];
    PREP_REQ.forEach(function (n) { list.push({ i: list.length, name: n, ok: true, icon: kindOf(n), grp: 'req', err: '' }); });
    PREP_TRAPS.forEach(function (x) { list.push({ i: list.length, name: x[0], ok: false, icon: kindOf(x[0]), grp: 'trap', err: x[1] }); });
    return list;
  }
  function nine(x) { return [x, x, x, x, x, x, x, x, x]; }
  function newHyg() { return { count: 0, open: false, method: '', phase: 'idle', step: 0, prog: 0, moved: 0, need: 0, down: false, lx: 0, ly: 0, doneSteps: [] }; }
  function newHygDone() { return newHyg(); }
  function newCheck() { return { openQ: '', matched: { name: false, reg: false }, explained: false, curtain: false }; }
  function newPos() { return { posture: '', cover: false }; }
  function newKit() { return { drape: false, opened: false, flaps: [], poured: false }; }
  function newGlv() { return { inner: false, second: false, cat: '', lub: 0 }; }
  function newCln() { return { hole: false, hold: false, stage: 0, nondomErr: false }; }
  function newIns() { return { relax: false, depth: 0, phase: 'a', inserted: false, extra: 0, extraDone: false, misShown: false, replaced: false }; }
  function newDrn() { return { t: 0, vol: 0, draining: false, done: false, clamped: false, hold: 0, holding: false, reported: false, spec: false }; }
  function newRem() { return { started: false, t: 0, removed: false, wiped: false }; }
  function newAft() { return { restored: false, measured: false, waste: { sorted: { catheter: false, swab: false, pack: false }, done: false } }; }
  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }
  function recordChecks() {
    var female = !S || S.patient.sex === '여';
    return [
      '수행 전 물과 비누로 손위생을 실시하고 처방·필요 물품을 준비했다',
      '대상자에게 개방형으로 이름을 확인하고 입원팔찌와 처방지를 대조했으며 목적·절차를 설명하고 커튼으로 프라이버시를 보호했다',
      '배횡와위(남성은 앙와위)로 체위를 취하고 윗이불을 접어 회음부만 최소로 노출했다',
      '둔부 밑에 방수포를 깔고 멸균 도뇨 세트를 먼 쪽 날개부터 무균적으로 개봉했다',
      '멸균장갑을 무균적으로 착용하고 단순도뇨관(넬라톤) 끝에 수용성 윤활제를 발랐다',
      '공포를 덮고 비우세손으로 벌린 채 대음순→소음순→요도 순으로 위에서 아래로 소독솜을 1회씩 교체하며 닦았다',
      '요도 후상방으로 ' + (female ? '5~8cm' : '12~18cm') + ' 삽입하고 소변이 나온 뒤 2~4cm 더 삽입했다',
      '소변을 곡반에 받아 양·색·성상을 확인하고(처방 시 중간 소변 검체 채취) 카테터를 천천히 빼어 회음부를 건조했다',
      '체위·프라이버시를 원상복귀하고 폐기물을 분리배출한 뒤 마무리 손위생 후 간호기록지에 기록했다'
    ];
  }
  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '김OO(여/40) 요정체. 단순도뇨로 소변을 배출하고 양을 측정하세요.';
    var pt = parsePatient(rxText, boot);
    var v = parseVitals(boot);
    var caseId = '';
    try { caseId = String((boot && boot.osceCase && boot.osceCase.id) || '').split('|')[0]; } catch (e) {}
    var female = pt.sex === '여';
    var tail = Math.abs(Number(String(pt.regNo).slice(-2)) || 9) % 5;
    var highVol = HIGHVOL[caseId] || 0;
    var peds = pt.age <= 10;
    var urineVol = highVol || (peds ? 45 + tail * 5 : 260 + tail * 55);
    var turbid = (caseId === 'straight-neurogenic-dm' || caseId === 'straight-uti-female');
    var emr = (boot && boot.osceCase && boot.osceCase.emr) || null;
    var st = {
      id: 9, name: '09 단순도뇨', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 600, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }), stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; }),
      patient: pt, rxText: rxText, vitals: v, emr: emr,
      caseId: caseId,
      cathSize: female ? '6~7Fr' : '7~8Fr',
      lubLo: female ? LUB_LO_F : LUB_LO_M, lubHi: female ? LUB_HI_F : LUB_HI_M,
      insLo: female ? 5 : 12, insHi: female ? 8 : 18,
      urineVol: urineVol, highVol: highVol, highVolCase: highVol > 0,
      turbid: turbid, urineLook: turbid ? '혼탁한 담황색 · 악취' : '맑은 호박색',
      specNeeded: !!SPECIMEN[caseId], misIns: !!MISINS[caseId] && female,
      insertTime: '',
      items: buildItems(),
      prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false,
      hyg: newHyg(), hyg3: newHygDone(),
      check: newCheck(), pos: newPos(), kit: newKit(), glv: newGlv(), cln: newCln(), ins: newIns(), drn: newDrn(), rem: newRem(), aft: newAft(),
      record: newRecord(),
      armed: null, drag: null, done: false, result: null, lastStepAt: Date.now(), _once: {},
      held: false, holdReason: ''
    };
    return st;
  }
  function curStepIdx() { return S ? S.stepIdx : 0; }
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
    var d = document.createElement('div'); d.className = 'stc-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.stc-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════
     씬 빌더 (assets/stc/*.webp + assets/iv·vs 재사용)
     ═══════════════════════════════════════════════════════════════ */
  function stcimg(href, x, y, w, h, fit) {
    return '<image href="assets/stc/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"' + (fit ? ' preserveAspectRatio="xMidYMid meet"' : ' preserveAspectRatio="none"') + '/>';
  }
  function vsimg(href, x, y, w, h) {
    return '<image href="assets/vs/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }
  function sceneImg(file) {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + stcimg(file, 0, 0, 990, 605);
  }
  function svgDefs() {
    return '<defs>' +
      '<linearGradient id="stcUrineG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d67a"/><stop offset="1" stop-color="#d9a73c"/></linearGradient>' +
      '</defs>';
  }
  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }
  function drapeScene() { return sceneImg('stc_drape_prep.webp'); }
  function kitScene() { return sceneImg('stc_kit_open.webp'); }
  function nelatonScene() { return sceneImg('stc_nelaton.webp'); }
  function modelScene() { return sceneImg('stc_model_insert.webp'); }
  function drainScene() { return sceneImg('stc_drain_tray.webp'); }
  function wasteScene() {
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('waste_scene.webp', 0, 0, 990, 605);
    h += '<text x="305" y="550" text-anchor="middle" font-size="16" font-weight="800" fill="#7a5a0d">일반 폐기물함</text>' +
         '<text x="305" y="570" text-anchor="middle" font-size="12" font-weight="700" fill="#8f6b12">세트 겉포장·종이 포장재</text>';
    h += '<text x="682" y="550" text-anchor="middle" font-size="16" font-weight="800" fill="#8c2a2a">의료폐기물 전용 용기</text>' +
         '<text x="682" y="570" text-anchor="middle" font-size="12" font-weight="700" fill="#a84848">소독솜·거즈·도뇨관·멸균장갑(체액 접촉)</text>';
    return h;
  }

  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    var HOME_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg>';
    var CHART_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg>';
    return '<div class="stc-root" id="stc-root">' +
      '<header class="stc-top">' +
        '<button type="button" class="stc-home" data-act="stc-home" aria-label="술기 목록으로">' + HOME_IC + '</button>' +
        '<div class="stc-ttl"><small>핵심기본간호술 4.1판 · 평가항목 9</small><b>단순도뇨 · 무균술</b></div>' +
        '<div class="stc-hudsp"></div>' +
        '<div class="stc-hudright">' +
          '<button type="button" class="stc-pill" id="stc-hyg-soap" data-act="stc-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="stc-pill" id="stc-hyg-gel" data-act="stc-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="stc-clock">⏱ <span id="stc-elapsed">00:00</span><em>/ 10:00</em></div>' +
          '<div class="stc-score" id="stc-score">100<small>점</small><em id="stc-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="stc-chartbtn" data-act="stc-emr" aria-label="EMR 전자 의무기록 열기">' + CHART_IC + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="stc-stepbar"><b id="stc-steplabel">1/11 물품 준비</b><button type="button" class="stc-rxchip" id="stc-rxchip" aria-label="현재 처방"></button><div class="stc-prog" id="stc-prog"></div></div>' +
      '<div class="stc-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="stc-inst-tx"></p><div class="stc-ctawrap" id="stc-cta"></div></div>' +
      '<div class="stc-body">' +
        '<main class="stc-stage" id="stc-stage">' +
          '<div class="stc-frame" id="stc-frame">' +
            '<svg class="stc-svg" id="stc-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="stc-ov" id="stc-ov"></div>' +
          '</div>' +
          '<div class="stc-toasts" id="stc-toasts"></div>' +
        '</main>' +
        '<aside class="stc-tray" id="stc-tray">' +
          '<div class="stc-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="stc-traytitle">필요한 물품</span></b><small id="stc-traysub">눌러서 선택하거나 무대로 끌어다 놓으세요</small></div>' +
          '<div class="stc-tray-list" id="stc-tray-list"></div>' +
          '<div class="stc-tray-ind" id="stc-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="stc-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--stc-vh', h + 'px');
      M.root.style.setProperty('--stc-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#stc-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#stc-elapsed'), score: host.querySelector('#stc-score'), delta: host.querySelector('#stc-delta'),
      hygSoap: host.querySelector('#stc-hyg-soap'), hygGel: host.querySelector('#stc-hyg-gel'),
      steplabel: host.querySelector('#stc-steplabel'), prog: host.querySelector('#stc-prog'), instTx: host.querySelector('#stc-inst-tx'),
      stage: host.querySelector('#stc-stage'), frame: host.querySelector('#stc-frame'), svg: host.querySelector('#stc-svg'), ov: host.querySelector('#stc-ov'),
      cta: host.querySelector('#stc-cta'), toasts: host.querySelector('#stc-toasts'), tray: host.querySelector('#stc-tray'), trayList: host.querySelector('#stc-tray-list'),
      trayInd: host.querySelector('#stc-tray-ind'), trayTitle: host.querySelector('#stc-traytitle'), traySub: host.querySelector('#stc-traysub'), fx: host.querySelector('#stc-fx'),
      rxchip: host.querySelector('#stc-rxchip')
    };
    if (isFloatingBarEnv()) M.root.classList.add('stc-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '9stc|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__STC2_SESSION && window.__STC2_SESSION.key === sessionKey && window.__STC2_SESSION.S && !window.__STC2_SESSION.S.done) {
      S = window.__STC2_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(9);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__STC2_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    try { ['stc_kit_open.webp', 'stc_drape_prep.webp', 'stc_model_insert.webp', 'stc_drain_tray.webp', 'stc_nelaton.webp'].forEach(function (f) { var im = new Image(); im.src = 'assets/stc/' + f; }); } catch (ePre) {}
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-stcsim', '1');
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
    document.documentElement.removeAttribute('data-stcsim');
    M = null;
    if (!keepSession) { window.__STC2_SESSION = null; S = null; }
  }
  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ stcsimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__STC2_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-stcsim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('stc-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    var fl = Math.floor((aw - w) / 2), ft = Math.floor((ah - h) / 2);
    fr.style.width = w + 'px'; fr.style.height = h + 'px';
    fr.style.left = fl + 'px';
    fr.style.top = ft + 'px';
    M.root.style.setProperty('--stc-fw', w + 'px');
    M.root.style.setProperty('--stc-fl', fl + 'px');
    M.root.style.setProperty('--stc-ft', ft + 'px');
    M.root.style.setProperty('--stc-fh', h + 'px');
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
  function stageXY(uv) { return { x: uv.u * FW, y: uv.v * FH }; }
  function pctX(x) { return (x / FW * 100).toFixed(2) + '%'; }
  function pctY(y) { return (y / FH * 100).toFixed(2) + '%'; }

  /* ═══════════════════════════════════════════════════════════════
     페인트 (HUD · 단계바 · 안내 · 무대 · 오버레이 · 트레이 · CTA)
     ═══════════════════════════════════════════════════════════════ */
  function paintAll() {
    paintHud(); paintStepbar(); paintInst(); paintTray(); layoutFrame(); paintScene(); paintOverlay(); paintCta(); updateLive(); syncModals();
  }
  function hygNeedAt() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'check') return 'hyg';
    if (id === 'aftercare') return 'hyg3';
    return '';
  }
  function hygDoneAt() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'check') return S.hyg.count > 0;
    if (id === 'aftercare') return !!S.hyg3.done;
    if (id === 'prep') return false;
    if (i >= 2) return S.hyg.count > 0;
    return false;
  }
  function paintHud() {
    if (!M) return;
    var sc = M.refs.score;
    sc.className = 'stc-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="stc-delta"></em>';
    var hs = M.refs.hygSoap, hg = M.refs.hygGel;
    var need = hygNeedAt(), done = hygDoneAt();
    [hs, hg].forEach(function (el) {
      if (!el) return;
      el.classList.toggle('done', !!done);
      el.classList.toggle('need', !!need && !done);
    });
    var hsS = hs && hs.querySelector('small'); if (hsS) hsS.textContent = done ? '완료 ✓' : '손위생';
    var hgS = hg && hg.querySelector('small'); if (hgS) hgS.textContent = done ? '완료 ✓' : '펌프';
  }
  function stepTag(i) { return STEPS[i].tag; }
  function paintStepbar() {
    if (!M) return;
    var i = curStepIdx();
    try { M.root.setAttribute('data-step', STEPS[i].id); } catch (eSt) {}
    M.refs.steplabel.textContent = (i + 1) + '/11 ' + stepTag(i);
    var rc = M.refs.rxchip || document.getElementById('stc-rxchip');
    if (rc && S) {
      rc.innerHTML = '처방 · <i class="tp tp-stc">STC</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
      rc.setAttribute('data-mode', 'stc');
    }
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }
  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') {
      var okN = S.items.filter(function (x) { return x.ok; }).length;
      return '처방(' + rxSummary() + ')을 확인하세요 — 필요 물품 ' + okN + '개를 눌러 카트에 담으세요. 유치도뇨관(Foley)·증류수 주사기·소변주머니·지용성 바셀린·일반장갑은 함정 −2!';
    }
    if (step === 'check') {
      var ch = S.check;
      if (S.hyg.count < 1) return '먼저 손위생을 수행하세요 — 상단 [손소독제] 또는 [물과 비누]를 누르세요(파란 원 6단계).';
      if (ch.openQ !== 'open') return '대상자에게 개방형으로 이름을 질문하세요 — “성함이 어떻게 되세요?” (폐쇄형 질문은 −2)';
      var m = ['name', 'reg'].filter(function (k) { return ch.matched[k]; }).length;
      if (m < 2) return '입원팔찌 ↔ 처방지 대조(' + m + '/2): 성명·등록번호를 확인하세요.';
      if (!ch.explained) return '단순도뇨의 목적·절차와 소독 시 찬 느낌·불편감이 있으면 알리도록 설명하세요.';
      if (!ch.curtain) return '커튼(스크린)을 닫아 대상자의 프라이버시를 보호하세요 — 누락 시 −2!';
      return '대상자 확인·설명·프라이버시 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'position') {
      var p = S.pos, female0 = S.patient.sex === '여';
      if (!S.check.curtain) return '커튼이 열려 있어요 — [커튼 닫기]로 프라이버시를 먼저 보호하세요(누락 시 −2).';
      if (p.posture !== (female0 ? 'dorsal' : 'supine')) return female0 ? '여성 대상자는 배횡와위(무릎 굽히고 다리 벌리기)로 체위를 취하세요 — 똑바로 눕히면 소독·삽입이 어려워요.' : '남성 대상자는 앙와위(똑바로 눕기)로 회음부만 노출하세요.';
      if (!p.cover) return '윗이불 끝을 접어 올려 복부 위로 정리해 회음부만 최소로 노출하고, 다리를 움직이지 말라고 설명하세요.';
      return '체위 완료 — [자세 완료 →]를 누르세요.';
    }
    if (step === 'openkit') {
      var kt = S.kit;
      if (!kt.drape) return '① 방수포를 대상자 둔부 밑에 깔아 주세요 — 트레이에서 끌어다 놓거나 고른 뒤 무대를 누르세요.';
      if (!kt.opened) return '② 방수포 위 쟁반에 멸균 도뇨 세트를 놓고 [무균적으로 세트 펼치기]를 누르세요.';
      if (kt.flaps.length < 4) return '③ 멸균 세트 날개를 무균적으로 여세요 (' + kt.flaps.length + '/4) — 먼 쪽 → 양옆 → 내 몸 쪽 순서! 내 몸 쪽부터 열거나 멸균 영역을 가로질러 손을 뻗으면 오염 −2!';
      if (!kt.poured) return '④ 종지에 소독액을 부어 소독솜을 적시세요 — 세트 안 물품은 멸균 영역 안에서만 다룹니다.';
      return '방수포·세트 개봉·소독액 준비 완료 — [개봉 완료 →]를 누르세요.';
    }
    if (step === 'gloves') {
      var gl = S.glv;
      if (!gl.inner) return '① 멸균장갑 커프 안쪽(접힌 면)만 잡고 첫 장갑을 착용하세요 — 맨손으로 바깥면을 만지면 오염 −2!';
      if (!gl.second) return '② 첫 장갑 낀 손을 두 번째 장갑 커프 안쪽에 넣어 착용하세요.';
      if (!gl.cat) return '③ 카테터를 선택하세요 — 여성 6~7Fr · 남성 7~8Fr의 단순도뇨관(넬라톤)! 유치도뇨관(Foley)은 −2!';
      if (gl.lub <= 0) return '④ 수용성 윤활제를 카테터 끝단 ' + S.lubLo + '~' + S.lubHi + 'cm에 도포하세요 — 윤활 누락 시 −2!';
      if (gl.lub < S.lubLo || gl.lub > S.lubHi) return '윤활제 도포 길이를 ' + S.lubLo + '~' + S.lubHi + 'cm로 맞추세요 (현재 ' + gl.lub + 'cm).';
      return '장갑·카테터·윤활 완료 — [착용·윤활 완료 →]를 누르세요.';
    }
    if (step === 'cleanse') {
      var cl = S.cln, stds = (S.patient.sex === '여' ? CLEANSE_F : CLEANSE_M);
      if (!cl.hole) return '① 공포(hole towel)를 외음부 위에 덮어 주세요 — 트레이에서 끌어다 놓거나 고른 뒤 무대를 누르세요.';
      if (!cl.hold) return '② 비우세손으로 음순을 벌려 요도구를 노출·고정하세요 — 한 번 닿은 비우세손은 다시 멸균 물품을 만지지 않습니다!';
      if (cl.stage < 3) return '③ ' + (cl.stage + 1) + '/3 ' + stds[cl.stage].n + ' — ' + stds[cl.stage].d + ' · 소독솜은 1회마다 새 솜으로 교체!';
      return '회음부 소독 완료 — [소독 완료 →]를 누르세요.';
    }
    if (step === 'insert') {
      var ins = S.ins;
      if (ins.phase === 'a') {
        if (!ins.relax) return '① “숨을 크게 내쉬세요”라고 이완을 안내하세요.';
        if (ins.depth < S.insLo) return '② 요도 후상방으로 ' + S.insLo + '~' + S.insHi + 'cm 삽입하세요 (현재 ' + ins.depth + 'cm).';
        if (ins.depth > S.insHi) return '깊이가 너무 깊어요 — ' + S.insLo + '~' + S.insHi + 'cm로 맞추세요 (현재 ' + ins.depth + 'cm).';
        return '깊이 ' + ins.depth + 'cm — [요도 후상방으로 삽입]을 누르세요.';
      }
      if (ins.phase === 'mis') return '⚠ 소변이 나오지 않고 카테터가 질 쪽으로 들어갔어요 — [즉시 빼서 폐기·새 카테터로 교체]하세요!';
      if (ins.phase === 'b') {
        if (ins.extra < EXTRA_LO) return '③ 소변이 나오기 시작했어요 — ' + EXTRA_LO + '~' + EXTRA_HI + 'cm 더 삽입하세요 (현재 ' + ins.extra + 'cm).';
        if (ins.extra > EXTRA_HI) return '추가 삽입이 너무 깊어요 — ' + EXTRA_LO + '~' + EXTRA_HI + 'cm로 맞추세요.';
        return '추가 ' + ins.extra + 'cm — [' + ins.extra + 'cm 더 삽입]을 누르세요.';
      }
      return '카테터 삽입 완료.';
    }
    if (step === 'drain') {
      var dr = S.drn;
      if (dr.draining) return '곡반으로 소변이 배액되는 중입니다… ' + Math.max(0, Math.ceil(DRAIN_T - dr.t)) + '초';
      if (S.highVolCase && dr.vol >= HIGH_VOL && !dr.clamped) return '⚠ 배액량이 ' + fmtVol(dr.vol) + 'mL에 도달 — 1,000mL 이상 급속 배액은 저혈압·미주신경 반응 위험! 카테터를 눌러 배액을 잠시 멈추세요.';
      if (S.highVolCase && dr.clamped && !dr.reported) return '의사에게 3초간 눌러 보고하세요 — 배출 속도를 조절하며 활력징후를 확인합니다.';
      if (!dr.done) return '소변 배액 중…';
      if (S.specNeeded && !dr.spec) return '처방된 중간 소변 검체를 무균 검체통에 채취하세요 — 검사·배양 의뢰!';
      return '배액량 ' + fmtVol(S.urineVol) + 'mL · ' + S.urineLook + ' — [배액 완료 →]를 누르세요.';
    }
    if (step === 'remove') {
      var rm = S.rem;
      if (!rm.removed) return rm.started ? '호흡에 맞춰 천천히 회전하며 빼는 중…' : '소변이 멈췄어요 — “숨을 내쉬세요” 호흡에 맞춰 카테터를 천천히 회전하며 빼세요.';
      if (!rm.wiped) return '마른 거즈로 요도구와 주위를 닦아 소독액 잔여물·체액을 제거하고 건조하세요.';
      return '발침·건조 완료 — [발침 완료 →]를 누르세요.';
    }
    if (step === 'aftercare') {
      var af = S.aft;
      if (!af.restored) return '① 공포를 치우고 장갑을 벗은 뒤, 체위를 편안히 하고 이불 덮기·호출벨 제공·커튼 열기로 원상복귀하세요.';
      if (!af.measured) return '② 1회용 장갑을 착용하고 곡반의 소변을 소변기에 옮겨 소변량을 측정·기록하세요.';
      var n2 = ['catheter', 'swab', 'pack'].filter(function (k) { return af.waste.sorted[k]; }).length;
      if (n2 < 3) return '③ 폐기물을 알맞은 용기로 끌어다 버리세요(' + n2 + '/3) — 소독솜·거즈·도뇨관·장갑은 의료폐기물, 세트 겉포장은 일반!';
      if (!S.hyg3.done) return '④ 마무리 손위생을 수행하세요.';
      return '정리 완료 — 다음은 간호기록지.';
    }
    if (step === 'recordstep') return '간호기록지에 삽입 시각·카테터 크기·소변량/색/양상·검체 채취 여부·대상자 반응을 기록하세요.';
    return '';
  }
  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="stc-cd-in"><span class="stc-cd-ring"><i id="stc-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="stc-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="stc-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }
  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('stc-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('stc-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }
  function instRefresh() { if (M && S && !S.complete) M.refs.instTx.textContent = curInstruction(); }

  /* ── 단계별 카드 HTML ── */
  function drugCardHTML() {
    var p = S.patient;
    return '<div class="stc-card stc-drugcard stc-noptr">' +
      '<div class="lb">단순도뇨 처방 · 대상자</div>' +
      '<div class="nm">' + esc(p.name) + ' <small>' + esc(p.sex) + '/' + esc(p.age) + ' · ' + esc(p.regNo) + ' · ' + esc(p.room) + '</small></div>' +
      '<div class="rx">' + esc(p.dx) + '<br><b>' + esc(rxSummary()) + '</b></div>' +
      '</div>';
  }
  function checkPanelHTML() {
    var c = S.check, p = S.patient;
    function mrow(k, lb, val) {
      return '<button type="button" class="stc-wrow' + (c.matched[k] ? ' on' : '') + '" data-act="stc-cmatch" data-k="' + k + '"><span><small>' + lb + '</small><br>' + esc(val) + '</span></button>';
    }
    return '<div class="stc-verifypanel" id="stc-verifypanel">' + drugCardHTML() +
      '<div class="stc-card stc-wristcard" id="stc-wristcard">' +
        '<div class="hd">🪪 대상자 확인 · 입원팔찌 ↔ 처방지</div>' +
        '<div class="stc-qrow">' +
          '<button type="button" class="stc-qbtn' + (c.openQ === 'open' ? ' on' : '') + '" data-act="stc-cq" data-k="open"><small>개방형 질문</small><b>“성함이 어떻게 되세요?”</b></button>' +
          '<button type="button" class="stc-qbtn' + (c.openQ === 'closed' ? ' bad' : '') + '" data-act="stc-cq" data-k="closed"><small>폐쇄형 질문</small><b>“' + esc(p.name) + ' 님 맞으세요?”</b></button>' +
        '</div>' +
        mrow('name', '성명', p.name + ' ↔ 입원팔찌 ↔ 처방지') +
        mrow('reg', '등록번호', p.regNo + ' ↔ 처방지 ↔ EMR') +
        '<button type="button" class="stc-wrow' + (c.explained ? ' on' : '') + '" data-act="stc-cexplain"><span><small>단순도뇨 설명</small><br>목적·절차·소독 시 찬 느낌·불편감 시 알리도록 안내</span></button>' +
        '<button type="button" class="stc-wrow' + (c.curtain ? ' on' : '') + '" data-act="stc-curtain"><span><small>프라이버시 보호</small><br>커튼(스크린) 닫기</span></button>' +
      '</div></div>';
  }
  function posCardHTML() {
    var p = S.pos, female = S.patient.sex === '여';
    return '<div class="stc-card stc-stepcard stc-vitcard stc-poscard" id="stc-poscard">' +
      '<div class="t">🛏️ 체위 취하기 · 노출 최소화</div>' +
      '<div class="stc-vitsub">' + (female ? '여성: 배횡와위(등으로 눕고 무릎 굽혀 다리 벌리기)' : '남성: 앙와위(똑바로 눕기) — 회음부만 노출') + '</div>' +
      '<div class="stc-optrow">' +
        '<button type="button" class="stc-optbtn' + (p.posture === 'dorsal' ? ' on' : '') + '" data-act="stc-posture" data-k="dorsal"><b>배횡와위</b><small>무릎 굽히고 다리 벌리기</small></button>' +
        '<button type="button" class="stc-optbtn' + (p.posture === 'supine' ? ' on' : '') + '" data-act="stc-posture" data-k="supine"><b>앙와위</b><small>똑바로 눕기</small></button>' +
      '</div>' +
      '<button type="button" class="stc-lrow' + (p.cover ? ' on' : '') + '" data-act="stc-pos-cover"><span>' + (p.cover ? '✓ ' : '') + '윗이불 끝을 접어 올려 회음부만 최소 노출 · 다리를 움직이지 말라고 설명</span></button>' +
      '<button type="button" class="stc-lrow' + (S.check.curtain ? ' on' : '') + '" data-act="stc-curtain"><span>' + (S.check.curtain ? '✓ ' : '') + '커튼(스크린) 닫아 프라이버시 보호</span></button>' +
      '<div class="note">' + (p.posture === (female ? 'dorsal' : 'supine') ? '체위 ✓' : '체위를 다시 확인하세요') + (p.cover ? ' · 노출 최소화 ✓' : ' · 윗이불 정리 필요') + (S.check.curtain ? ' · 커튼 닫힘 ✓' : ' · 커튼 열림(−2)') + '</div>' +
      '</div>';
  }
  function kitCardHTML() {
    var k = S.kit;
    var fl = { far: '① 먼 쪽(상단) 날개', left: '② 왼쪽 날개', right: '③ 오른쪽 날개', near: '④ 내 몸 쪽(하단) 날개' };
    var h = '<div class="stc-card stc-stepcard stc-linecard" id="stc-kitcard">' +
      '<div class="t">🧴 방수포 · 멸균 도뇨 세트 무균 개봉</div>' +
      '<button type="button" class="stc-lrow' + (k.drape ? ' on' : '') + '" data-act="stc-kit-drape"><span>' + (k.drape ? '✓ ' : '') + '① 방수포를 둔부 밑에 깔기</span></button>' +
      '<button type="button" class="stc-lrow' + (k.opened ? ' on' : '') + '" data-act="stc-kit-open"><span>' + (k.opened ? '✓ ' : '') + '② 쟁반 위에 놓고 무균적으로 세트 펼치기</span></button>';
    if (k.opened) {
      h += '<div class="stc-vitsub">③ 세트 날개 개봉 순서 — 먼 쪽 → 양옆 → 내 몸 쪽</div><div class="stc-optrow stc-row4">';
      ['far', 'left', 'right', 'near'].forEach(function (fk) {
        var on = k.flaps.indexOf(fk) >= 0;
        var shortN = { far: '①먼 쪽', left: '②왼쪽', right: '③오른쪽', near: '④내 몸 쪽' };
        h += '<button type="button" class="stc-optbtn' + (on ? ' on' : '') + '" data-act="stc-kit-flap" data-k="' + fk + '"><b>' + shortN[fk] + '</b><small>' + fl[fk].replace(/^[①②③④]\s*/, '') + (on ? ' · 열림 ✓' : ' · 눌러 개봉') + '</small></button>';
      });
      h += '</div>' +
        '<button type="button" class="stc-cta alt stc-cardbtn stc-dangerbtn" data-act="stc-kit-cross" style="margin-top:3px;">세트 위로 손을 뻗어 안쪽 물품을 꺼낸다</button>' +
        '<button type="button" class="stc-lrow' + (k.poured ? ' on' : '') + '" data-act="stc-kit-pour"><span>' + (k.poured ? '✓ ' : '') + '④ 종지에 소독액을 부어 소독솜 적시기</span></button>';
    }
    h += '<div class="note">내 몸 쪽 날개부터 열거나 멸균 영역을 가로질러 손을 뻗으면 오염 −2!</div></div>';
    return h;
  }
  function glvCardHTML() {
    var g = S.glv;
    var opts = [
      { k: 'nelaton', n: '넬라톤 ' + S.cathSize, d: '단순도뇨관(일회성) — 정답' },
      { k: 'foley', n: 'Foley 14~16Fr', d: '유치도뇨관 — 풍선·소변주머니 달림(함정)' },
      { k: '18', n: '18Fr 카테터', d: '너무 굵어 요도 손상 위험(함정)' }
    ];
    var h = '<div class="stc-card stc-stepcard stc-linecard" id="stc-glvcard">' +
      '<div class="t">🧤 멸균장갑 착용 · 카테터 윤활</div>' +
      '<button type="button" class="stc-lrow' + (g.inner ? ' on' : '') + '" data-act="stc-glv-inner"><span>' + (g.inner ? '✓ ' : '') + '① 커프 안쪽(접힌 면)만 잡고 첫 장갑 착용</span></button>' +
      '<button type="button" class="stc-lrow' + (g.second ? ' on' : '') + '" data-act="stc-glv-second"><span>' + (g.second ? '✓ ' : '') + '② 첫 장갑 낀 손을 커프 안쪽에 넣어 두 번째 장갑 착용</span></button>' +
      '<button type="button" class="stc-cta alt stc-cardbtn stc-dangerbtn" data-act="stc-glv-bare" style="margin-top:3px;">맨손으로 장갑 바깥면을 만지며 착용</button>' +
      '<div class="stc-vitsub" style="margin-top:4px;">③ 카테터 선택</div><div class="stc-optrow stc-row3">';
    opts.forEach(function (o) {
      h += '<button type="button" class="stc-optbtn' + (g.cat === o.k ? (o.k === 'nelaton' ? ' on' : ' bad') : '') + '" data-act="stc-glv-cat" data-k="' + o.k + '"><b>' + esc(o.n) + '</b><small>' + esc(o.d) + '</small></button>';
    });
    h += '</div>' +
      '<button type="button" class="stc-cta alt stc-cardbtn stc-dangerbtn" data-act="stc-glv-vaseline" style="margin-top:3px;">지용성 바셀린으로 윤활한다</button>' +
      '<div class="stc-vitsub" style="margin-top:4px;">④ 수용성 윤활제 — 카테터 끝단 ' + S.lubLo + '~' + S.lubHi + 'cm</div>';
    h += qtyBoxHTML('stc-lub', g.lub, LUB_MAX, S.lubLo, S.lubHi, 'cm', S.lubLo + '~' + S.lubHi + ' cm', 'stc-lub-amt', 1, '윤활제 도포 길이');
    h += '<div class="note">윤활 누락·과다 −2! 지용성 바셀린은 금기 — 수용성 윤활제만 사용합니다.</div></div>';
    return h;
  }
  function clnCardHTML() {
    var c = S.cln, stds = (S.patient.sex === '여' ? CLEANSE_F : CLEANSE_M);
    var h = '<div class="stc-card stc-stepcard stc-linecard" id="stc-clncard">' +
      '<div class="t">🧼 공포 덮기 · 회음부 소독</div>' +
      '<button type="button" class="stc-lrow' + (c.hole ? ' on' : '') + '" data-act="stc-cln-hole"><span>' + (c.hole ? '✓ ' : '') + '① 공포(hole towel)로 외음부만 덮기</span></button>' +
      '<button type="button" class="stc-lrow' + (c.hold ? ' on' : '') + '" data-act="stc-cln-hold"><span>' + (c.hold ? '✓ ' : '') + '② 비우세손으로 음순 벌려 요도구 고정</span></button>' +
      '<button type="button" class="stc-cta alt stc-cardbtn stc-dangerbtn" data-act="stc-cln-nondom" style="margin-top:3px;">비우세손으로 소독솜을 잡는다</button>';
    if (c.hold) {
      if (c.stage < 3) {
        var st = stds[c.stage];
        h += '<div class="stc-vitsub" style="margin-top:4px;">' + (c.stage + 1) + '/3 · ' + esc(st.n) + ' — ' + esc(st.d) + '</div>' +
          '<div class="stc-optrow">' +
            '<button type="button" class="stc-optbtn" data-act="stc-cln-swab" data-k="new"><b>새 소독솜으로 위→아래로 한 번에 닦는다</b><small>정답 — 1회 닦을 때마다 새 솜</small></button>' +
            '<button type="button" class="stc-optbtn" data-act="stc-cln-swab" data-k="reuse"><b>직전에 쓴 소독솜으로 이어서 닦는다</b><small>함정 — 재사용 시 오염 −2</small></button>' +
            '<button type="button" class="stc-optbtn" data-act="stc-cln-swab" data-k="down"><b>아래→위로 닦는다</b><small>함정 — 항문 쪽 오염을 요도로 옮김 −2</small></button>' +
            '<button type="button" class="stc-optbtn" data-act="stc-cln-swab" data-k="rub"><b>왕복으로 문지른다</b><small>함정 — 오염 부위를 다시 문지름 −2</small></button>' +
          '</div>';
      } else {
        h += '<div class="note">소독 완료 ✓ — 대음순 → 소음순 → 요도 순으로 위에서 아래로, 새 솜으로 닦았습니다</div>';
      }
    } else {
      h += '<div class="note">한 번 닿은 비우세손은 다시 멸균 물품을 만지지 않습니다 — 위반 시 오염 −2!</div>';
    }
    h += '</div>';
    return h;
  }
  function insCardHTML() {
    var ins = S.ins, female = S.patient.sex === '여';
    var h = '<div class="stc-card stc-stepcard stc-linecard" id="stc-inscard">' +
      '<div class="t">🧭 카테터 삽입 · ' + (female ? '여성 5~8cm' : '남성 12~18cm') + '</div>';
    if (ins.phase === 'a') {
      h += '<button type="button" class="stc-lrow' + (ins.relax ? ' on' : '') + '" data-act="stc-ins-relax"><span>' + (ins.relax ? '✓ ' : '') + '① “숨을 크게 내쉬세요” 이완 안내</span></button>';
      if (ins.relax) {
        h += '<div class="stc-vitsub" style="margin-top:4px;">② ' + (female ? '요도 후상방' : '요도 방향') + '으로 ' + S.insLo + '~' + S.insHi + 'cm 삽입 깊이</div>';
        h += qtyBoxHTML('stc-dep', ins.depth, INS_MAX, S.insLo, S.insHi, 'cm', S.insLo + '~' + S.insHi + ' cm', 'stc-dep-amt', 1, '삽입 깊이');
        h += '<button type="button" class="stc-cta stc-cardbtn" data-act="stc-ins-go" style="margin-top:4px;width:100%;justify-content:center;">요도 후상방으로 삽입 →</button>';
      }
      h += '<div class="note">' + (female ? '질 쪽으로 잘못 들어가면 소변이 나오지 않아요 — 즉시 폐기·새 카테터로 교체!' : '전립선비대 등 저항이 느껴지면 멈추고 의료진에게 보고합니다.') + '</div>';
    } else if (ins.phase === 'mis') {
      h += '<div class="stc-tuberes bad"><span>삽입 확인</span><b>⚠ 소변이 나오지 않음 — 카테터가 질 쪽으로 오삽입!</b></div>' +
        '<div class="stc-optrow">' +
          '<button type="button" class="stc-optbtn" data-act="stc-ins-mis" data-k="replace"><b>즉시 빼서 폐기하고 새 카테터로 교체한다</b><small>정답 — 오염된 카테터는 재사용 금지</small></button>' +
          '<button type="button" class="stc-optbtn" data-act="stc-ins-mis" data-k="push"><b>그대로 더 깊이 밀어 넣는다</b><small>함정 — 요도 손상·감염 −2</small></button>' +
          '<button type="button" class="stc-optbtn" data-act="stc-ins-mis" data-k="reuse"><b>소독솜으로 닦고 그대로 사용한다</b><small>함정 — 오염된 카테터 재사용 −2</small></button>' +
        '</div>';
    } else if (ins.phase === 'b') {
      h += '<div class="stc-tuberes ok"><span>소변 확인</span><b>소변이 나오기 시작 ✓ — 방광 내 카테터 끝 위치를 안정시킵니다</b></div>' +
        '<div class="stc-vitsub" style="margin-top:4px;">③ 소변 확인 후 ' + EXTRA_LO + '~' + EXTRA_HI + 'cm 더 삽입</div>';
      h += qtyBoxHTML('stc-ext', ins.extra, EXTRA_MAX, EXTRA_LO, EXTRA_HI, 'cm', EXTRA_LO + '~' + EXTRA_HI + ' cm', 'stc-ext-amt', 1, '추가 삽입 깊이');
      h += '<button type="button" class="stc-cta stc-cardbtn" data-act="stc-ins-extra" style="margin-top:4px;width:100%;justify-content:center;">' + ins.extra + 'cm 더 삽입 →</button>' +
        '<div class="note">소변이 나온 뒤 ' + EXTRA_LO + '~' + EXTRA_HI + 'cm 더 삽입해야 방광 안에 카테터 끝이 안정적으로 위치합니다.</div>';
    } else if (ins.phase === 'c') {
      h += '<div class="stc-tuberes ok"><span>삽입 완료</span><b>' + (female ? '5~8' : '12~18') + 'cm 삽입 후 ' + ins.extra + 'cm 추가 삽입 ✓</b></div>';
    }
    h += '</div>';
    return h;
  }
  function drnCardHTML() {
    var d = S.drn;
    var h = '<div class="stc-card stc-stepcard stc-linecard" id="stc-drncard">' +
      '<div class="t">💧 소변 배액 · 곡반 · 검체 채취</div>' +
      '<div class="stc-obsval" style="grid-template-columns:repeat(2,1fr);"><span><small>배액량</small><b id="stc-drnvol">' + fmtVol(d.vol) + ' mL</b></span><span><small>색·양상</small>' + esc(S.urineLook) + '</span></div>';
    if (d.draining) {
      var pct = Math.round(clamp(d.t / DRAIN_T, 0, 1) * 100);
      h += '<div class="stc-observing"><i></i> 곡반으로 소변 배액 중… ' + Math.max(0, Math.ceil(DRAIN_T - d.t)) + '초 <b style="display:inline;margin-left:auto;">' + pct + '%</b></div>' +
        '<div class="stc-holdbar"><i id="stc-drainbar" style="width:' + pct + '%;"></i></div>';
    }
    if (S.highVolCase && d.vol >= HIGH_VOL && !d.clamped) {
      h += '<div class="stc-tuberes bad"><span>⚠ 주의</span><b>1,000mL 이상 급속 배액 — 방광 감압 후 저혈압·어지럼 위험!</b></div>' +
        '<div class="stc-optrow">' +
          '<button type="button" class="stc-optbtn" data-act="stc-drn-clamp" data-k="clamp"><b>카테터를 눌러 배액을 잠시 멈추고 활력징후를 확인한다</b><small>정답 — 점진적 감압</small></button>' +
          '<button type="button" class="stc-optbtn" data-act="stc-drn-clamp" data-k="keep"><b>그대로 계속 배액한다</b><small>함정 — 급속 감압 시 저혈압·실신 −2</small></button>' +
        '</div>';
    } else if (S.highVolCase && d.clamped && !d.reported) {
      var pct2 = Math.round(Math.min(1, (d.hold || 0) / REPORT_HOLD) * 100);
      h += '<div class="note">배액 일시 중단 · 활력징후 확인 ✓ — 의사에게 보고하세요</div>' +
        '<button type="button" class="stc-obsbtn" id="stc-drnrptbtn"><span>의사에게 보고 · 3초 누르기</span><span class="hbar"><i id="stc-drnrptbar" style="width:' + pct2 + '%;"></i></span></button>';
    }
    if (d.done) {
      if (S.specNeeded) {
        if (!d.spec) {
          h += '<div class="stc-vitsub" style="margin-top:4px;">처방 확인 — 중간 소변 검사·배양이 필요합니다</div>' +
            '<div class="stc-optrow">' +
              '<button type="button" class="stc-optbtn" data-act="stc-drn-spec" data-k="cup"><b>중간 소변을 무균 검체통에 담아 검사·배양 의뢰한다</b><small>정답 — 중간에 흐르는 소변을 무균 채취</small></button>' +
              '<button type="button" class="stc-optbtn" data-act="stc-drn-spec" data-k="bowl"><b>곡반에 고인 소변을 검체통에 붓는다</b><small>함정 — 오염 위험 −2</small></button>' +
            '</div>';
        } else {
          h += '<div class="note">중간 소변 무균 검체통 채취 완료 ✓ — 검사·배양 의뢰</div>';
        }
      }
    }
    h += '<div class="note">' + (S.highVolCase ? '1,000mL 이상 배액 시 잠시 멈추고 활력징후 확인·의사 보고!' : '소변을 곡반에 자연 배액해 양·색·성상을 확인합니다.') + '</div></div>';
    return h;
  }
  function remCardHTML() {
    var r = S.rem;
    var h = '<div class="stc-card stc-stepcard stc-linecard" id="stc-remcard">' +
      '<div class="t">🧻 카테터 발침 · 회음부 건조</div>';
    if (!r.removed) {
      if (r.started) {
        var pct = Math.round(clamp(r.t / REMOVE_T, 0, 1) * 100);
        h += '<div class="stc-observing"><i></i> 천천히 회전하며 빼는 중… ' + Math.max(0, Math.ceil(REMOVE_T - r.t)) + '초 <b style="display:inline;margin-left:auto;">' + pct + '%</b></div>' +
          '<div class="stc-holdbar"><i id="stc-rembar" style="width:' + pct + '%;"></i></div>';
      } else {
        h += '<button type="button" class="stc-cta stc-cardbtn" data-act="stc-rem-go" style="width:100%;justify-content:center;">“숨을 내쉬세요” 호흡에 맞춰 천천히 빼기 →</button>' +
          '<button type="button" class="stc-cta alt stc-cardbtn stc-dangerbtn" data-act="stc-rem-pull" style="margin-top:3px;">세게 잡아당겨 한 번에 뺀다</button>';
      }
    } else if (!r.wiped) {
      h += '<button type="button" class="stc-lrow" data-act="stc-rem-wipe"><span>마른 거즈로 요도구와 주위를 닦아 건조한다</span></button>' +
        '<button type="button" class="stc-cta alt stc-cardbtn stc-dangerbtn" data-act="stc-rem-reuse" style="margin-top:3px;">사용한 소독솜으로 다시 닦는다</button>';
    } else {
      h += '<div class="stc-tuberes ok"><span>발침·건조 완료</span><b>카테터를 천천히 빼고 마른 거즈로 요도구 주위를 닦았습니다 ✓</b></div>';
    }
    h += '<div class="note">소변이 더 이상 나오지 않으면 천천히 회전하며 빼서 세트에 넣고, 마른 거즈로 요도구 주위를 닦습니다.</div></div>';
    return h;
  }
  function qtyBoxHTML(prefix, val, max, lo, hi, unit, hint, act, stepSmall, label) {
    var pct = clamp(val / max, 0, 1) * 100;
    var zl = lo / max * 100, zh = hi / max * 100;
    var good = val >= lo && val <= hi;
    return '<div class="stc-ratebox" id="' + prefix + 'box">' +
      '<div class="stc-rateval"><b id="' + prefix + 'val">' + val + '</b><small>' + esc(unit) + '</small><em id="' + prefix + 'hint">' + esc(hint) + '</em></div>' +
      '<div class="stc-ratetrack" id="' + prefix + 'track" role="slider" aria-label="' + esc(label) + '" aria-valuemin="0" aria-valuemax="' + max + '" aria-valuenow="' + val + '">' +
        '<div class="trk"><span class="zone" style="left:' + zl.toFixed(1) + '%;width:' + (zh - zl).toFixed(1) + '%;"></span></div>' +
        '<button type="button" class="stc-rateknob' + (good ? ' good' : '') + '" id="' + prefix + 'knob" style="left:' + pct.toFixed(1) + '%;"><span class="lbl">' + val + '</span></button>' +
      '</div>' +
      '<div class="stc-ratebtns">' +
        (stepSmall > 1 ? '<button type="button" data-act="' + act + '" data-k="-' + stepSmall + '">−' + stepSmall + '</button>' : '') +
        '<button type="button" data-act="' + act + '" data-k="-1">−1</button>' +
        '<button type="button" data-act="' + act + '" data-k="1">+1</button>' +
        (stepSmall > 1 ? '<button type="button" data-act="' + act + '" data-k="' + stepSmall + '">+' + stepSmall + '</button>' : '') +
      '</div></div>';
  }
  function afterCardHTML() {
    var a = S.aft, w = a.waste;
    function rrow(k, ok, tx) {
      return '<div class="stc-rrow' + (ok ? ' on' : '') + '"><span><small>' + esc(tx) + '</small></span></div>';
    }
    var h = '<div class="stc-card stc-aftercard stc-endcard" id="stc-endcard">' +
      '<div class="t">🧹 원상복귀 · 측정 · 정리</div>' +
      '<button type="button" class="stc-lrow' + (a.restored ? ' on' : '') + '" data-act="stc-aft-restore" data-k="ok"><span>' + (a.restored ? '✓ ' : '') + '① 공포 치우기·장갑 벗기·이불 덮기·호출벨 제공·커튼 열기</span></button>' +
      '<button type="button" class="stc-cta alt stc-cardbtn stc-dangerbtn" data-act="stc-aft-restore" data-k="no" style="margin-top:3px;">원상복귀 없이 그대로 둔다</button>' +
      '<button type="button" class="stc-lrow' + (a.measured ? ' on' : '') + '" data-act="stc-aft-measure"><span>' + (a.measured ? '✓ ' : '') + '② 1회용 장갑 착용 후 소변기로 옮겨 소변량 측정</span></button>' +
      '<div class="stc-vitsub">③ 폐기물 분리배출 (트레이에서 끌어다 놓기)</div>' +
      rrow('catheter', w.sorted.catheter, '도뇨관·멸균장갑 → 의료폐기물') +
      rrow('swab', w.sorted.swab, '소독솜·마른 거즈 → 의료폐기물') +
      rrow('pack', w.sorted.pack, '세트 겉포장·종이 → 일반 폐기물함') +
      rrow('hyg3', S.hyg3.done, '④ 마무리 손위생') +
      '<div class="note">' + (a.restored ? '프라이버시·체위 원상복귀 ✓ · 호출벨 제공 ✓' : '이불 덮기·호출벨 제공·커튼 열기로 원상복귀하세요 — 누락 −2') + '</div></div>';
    return h;
  }
  function recordStepCardHTML() {
    return '<div class="stc-card stc-stepcard stc-recstep" id="stc-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="stc-vitsub">삽입 시각·카테터 크기·소변량/색/양상·검체 채취 여부·대상자 반응을 기록하세요.</div>' +
      '<button type="button" class="stc-cta stc-cardbtn" data-act="stc-open-record">간호기록지 작성 →</button>' +
      '</div>';
  }
  function hotHTML(x, y, r, label, data, cls) {
    var wPct = (r * 2) / FW * 100, hPct = (r * 2) / FH * 100;
    return '<button type="button" class="stc-hot ' + (cls || '') + '" style="left:' + (x / FW * 100).toFixed(2) + '%;top:' + (y / FH * 100).toFixed(2) + '%;width:' + wPct.toFixed(2) + '%;height:' + hPct.toFixed(2) + '%;" ' + data + '><span>' + esc(label) + '</span></button>';
  }
  function tgtHTML(x, y, r, title, sub, data, cls) {
    var wPct = (r * 2) / FW * 100, hPct = (r * 2) / FH * 100;
    return '<button type="button" class="stc-tgt ' + (cls || '') + '" style="left:' + (x / FW * 100).toFixed(2) + '%;top:' + (y / FH * 100).toFixed(2) + '%;width:' + wPct.toFixed(2) + '%;height:' + hPct.toFixed(2) + '%;" ' + data + '><span class="stc-tgt-ring"></span><span class="stc-tgt-lb"><b>' + esc(title) + '</b><em>' + esc(sub) + '</em></span></button>';
  }

  function sceneForStep() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep') return cartScene();
    if (id === 'check' || id === 'position') return drapeScene();
    if (id === 'openkit') return kitScene();
    if (id === 'gloves') return nelatonScene();
    if (id === 'cleanse') return drapeScene();
    if (id === 'insert') return modelScene();
    if (id === 'drain' || id === 'remove') return drainScene();
    if (id === 'aftercare') return wasteScene();
    if (id === 'recordstep') return modelScene();
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>';
  }
  function paintScene() {
    if (!M) return;
    M.refs.svg.innerHTML = svgDefs() + sceneForStep();
  }
  function paintOverlay() {
    if (!M) return;
    var i = curStepIdx(), id = STEPS[i].id, h = '';
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      h += '<div class="stc-card stc-rxcard" id="stc-rxcard">' +
        '<div class="t">📋 단순도뇨 처방 · <span class="stc-rxtp">STC</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.regNo) + '</div>' +
        '<div class="rxsub rxneed">넬라톤 카테터 · 멸균장갑 · 수용성 윤활제 · 곡반 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="stc-chip stc-countchip">🧺 담은 물품 <b id="stc-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[13];
        h += '<div class="stc-slot sm" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b></div>';
      });
    } else if (id === 'check') {
      h += checkPanelHTML();
      h += '<div class="stc-chip stc-bpchip" style="left:auto;right:2%;top:2%;">' + (S.hyg.count > 0 ? '손위생 완료 ✓' : '손위생 필요 — 상단 버튼') + (S.check.curtain ? ' · 커튼 닫힘' : '') + '</div>';
    } else if (id === 'position') {
      h += posCardHTML();
      var femaleP = S.patient.sex === '여';
      h += '<div class="stc-chip stc-bpchip" style="left:auto;right:2%;top:2%;">' + (S.pos.posture === (femaleP ? 'dorsal' : 'supine') ? (femaleP ? '배횡와위' : '앙와위') + ' ✓' : '체위 확인 필요') + (S.check.curtain ? ' · 커튼 닫힘 ✓' : ' · 커튼 열림!') + '</div>';
    } else if (id === 'openkit') {
      h += kitCardHTML();
      h += '<div class="stc-chip stc-bpchip" style="left:auto;right:2%;top:2%;">' + (S.kit.drape ? '방수포 ✓ · ' : '방수포 필요 · ') + '날개 ' + S.kit.flaps.length + '/4' + (S.kit.poured ? ' · 소독액 ✓' : '') + '</div>';
    } else if (id === 'gloves') {
      h += glvCardHTML();
      h += '<div class="stc-chip stc-bpchip" style="left:auto;right:2%;top:2%;">' + (S.glv.cat === 'nelaton' ? '넬라톤 ' + S.cathSize : '카테터 선택 필요') + ' · 윤활 ' + S.glv.lub + 'cm</div>';
    } else if (id === 'cleanse') {
      h += clnCardHTML();
      h += '<div class="stc-chip stc-bpchip" style="left:auto;right:2%;top:2%;">' + (S.cln.hold ? '비우세손 고정 ✓ · 소독 ' + S.cln.stage + '/3' : (S.cln.hole ? '공포 덮음 ✓ · 벌려 고정 필요' : '공포 덮기 필요')) + '</div>';
    } else if (id === 'insert') {
      h += insCardHTML();
      var insChip = S.ins.phase === 'a' ? '삽입 전 — 깊이 ' + S.ins.depth + 'cm' : (S.ins.phase === 'mis' ? '⚠ 질 오삽입 — 교체 필요!' : (S.ins.phase === 'b' ? '소변 확인 · 추가 삽입 ' + S.ins.extra + 'cm' : '삽입 완료 ✓'));
      h += '<div class="stc-chip stc-bpchip" style="left:auto;right:2%;top:2%;">' + insChip + '</div>';
    } else if (id === 'drain') {
      h += drnCardHTML();
      h += '<div class="stc-chip stc-bpchip" style="left:auto;right:2%;top:2%;">' + (S.drn.vol >= HIGH_VOL && S.highVolCase && !S.drn.reported ? '⚠ 1,000mL 이상 — 감압 주의!' : '배액 ' + fmtVol(S.drn.vol) + ' / ' + fmtVol(S.urineVol) + ' mL' + (S.drn.reported ? ' · 보고 ✓' : '')) + '</div>';
    } else if (id === 'remove') {
      h += remCardHTML();
      h += '<div class="stc-chip stc-bpchip" style="left:auto;right:2%;top:2%;">' + (S.rem.removed ? (S.rem.wiped ? '발침·건조 완료 ✓' : '마른 거즈로 건조 필요') : '카테터 발침 전') + '</div>';
    } else if (id === 'aftercare') {
      var a = S.aft, w = a.waste;
      if (w.sorted.pack) h += '<div class="stc-binitem" style="left:20%;top:34%;"><span class="stc-bin-ic">' + ic('pack') + '</span></div>';
      if (w.sorted.catheter) h += '<div class="stc-binitem" style="left:74%;top:30%;"><span class="stc-bin-ic">' + ic('nelaton') + '</span></div>';
      if (w.sorted.swab) h += '<div class="stc-binitem" style="left:80%;top:30%;"><span class="stc-bin-ic">' + ic('swab') + '</span></div>';
      h += afterCardHTML();
    } else if (id === 'recordstep') {
      h += recordStepCardHTML();
      h += '<div class="stc-chip stc-bpchip" style="left:auto;right:2%;top:2%;">단순도뇨 완료 · 배액 ' + fmtVol(S.urineVol) + 'mL</div>';
    }
    var __scV = null; try { var __pv = M.refs.ov.querySelector('#stc-verifypanel'); if (__pv) __scV = __pv.scrollTop; } catch (ePv) {}
    M.refs.ov.innerHTML = h;
    if (__scV != null) { try { var __pv2 = M.refs.ov.querySelector('#stc-verifypanel'); if (__pv2) __pv2.scrollTop = __scV; } catch (ePv2) {} }
  }
  function toolsOf(id) {
    if (id === 'openkit') return [{ key: 'drape', name: '방수포', sub: '둔부 밑에 깔기', kind: 'drape' }];
    if (id === 'cleanse') return [{ key: 'hole', name: '공포(hole towel)', sub: '외음부 위에 덮기', kind: 'holetowel' }];
    if (id === 'aftercare') return [
      { key: 'catheter', name: '도뇨관·멸균장갑', sub: '의료폐기물(체액 접촉)', kind: 'nelaton' },
      { key: 'swab', name: '소독솜·마른 거즈', sub: '의료폐기물(체액 접촉)', kind: 'swab' },
      { key: 'pack', name: '세트 겉포장·종이', sub: '일반 폐기물함', kind: 'pack' }
    ];
    return null;
  }
  function toolDone(key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'openkit') return key === 'drape' ? !!S.kit.drape : false;
    if (id === 'cleanse') return key === 'hole' ? !!S.cln.hole : false;
    if (id === 'aftercare') return !!S.aft.waste.sorted[key];
    return false;
  }
  function paintTray() {
    if (!M) return;
    var id = STEPS[curStepIdx()].id;
    var list = M.refs.trayList; list.innerHTML = '';
    if (id === 'prep') {
      M.refs.tray.classList.remove('hidden'); list.classList.remove('single');
      M.refs.trayTitle.textContent = '필요한 물품'; M.refs.traySub.textContent = '눌러서 선택하거나 무대로 끌어다 놓으세요 (함정 주의)';
      S.items.forEach(function (it) {
        var on = !!S.prep.selMap[it.i], bad = S.prep.wrong.indexOf(it.i) >= 0;
        var badTxt = bad ? '불필요' : (on ? '담음' : '');
        list.insertAdjacentHTML('beforeend', '<button type="button" class="stc-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else if (toolsOf(id) && toolsOf(id).length) {
      M.refs.tray.classList.remove('hidden'); list.classList.add('single');
      M.refs.trayTitle.textContent = '이번 단계 도구'; M.refs.traySub.textContent = '눌러서 고른 뒤 무대를 누르거나, 그대로 끌어다 놓으세요';
      toolsOf(id).forEach(function (tl) {
        var done = toolDone(tl.key), armed = S.armed === tl.key;
        list.insertAdjacentHTML('beforeend', '<button type="button" class="stc-tray-item' + (armed ? ' armed' : '') + (done ? ' sel' : '') + '" data-tool="' + tl.key + '"><span class="tic">' + ic(tl.kind) + '</span><b>' + esc(tl.name) + '</b><small>' + (done ? '완료 ✓' : armed ? '무대를 누르세요' : esc(tl.sub)) + '</small></button>');
      });
    } else {
      M.refs.tray.classList.add('hidden');
    }
    updateTrayInd();
  }
  function checkReady() {
    var c = S.check;
    return S.hyg.count > 0 && c.openQ === 'open' && c.matched.name && c.matched.reg && c.explained && c.curtain;
  }
  function posReady() { var p = S.pos; return S.check.curtain && p.posture === (S.patient.sex === '여' ? 'dorsal' : 'supine') && p.cover; }
  function kitReady() { var k = S.kit; return k.drape && k.opened && k.flaps.length === 4 && k.poured; }
  function glvReady() { var g = S.glv; return g.inner && g.second && g.cat === 'nelaton' && g.lub >= S.lubLo && g.lub <= S.lubHi; }
  function clnReady() { var c = S.cln; return c.hole && c.hold && c.stage >= 3; }
  function drnReady() { var d = S.drn; return d.done && (!S.specNeeded || d.spec) && (!S.highVolCase || d.reported); }
  function remReady() { var r = S.rem; return r.removed && r.wiped; }
  function paintCta() {
    if (!M) return;
    var i = curStepIdx(), id = STEPS[i].id, h = '';
    if (S.complete) {
      h = '<button type="button" class="stc-cta sub" data-act="stc-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var ready = S.prep.sel.length >= okN;
      h = '<button type="button" class="stc-cta" data-act="stc-prep-done"' + (ready ? '' : ' disabled') + '>준비 완료 →</button>';
    } else if (id === 'check') {
      h = '<button type="button" class="stc-cta" data-act="stc-check-done"' + ((S.hyg.count > 0 && S.check.openQ === 'open' && S.check.matched.name && S.check.matched.reg && S.check.explained) ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'position') {
      h = '<button type="button" class="stc-cta" data-act="stc-pos-done">자세 완료 →</button>';
    } else if (id === 'openkit') {
      h = '<button type="button" class="stc-cta" data-act="stc-kit-done"' + (kitReady() ? '' : ' disabled') + '>개봉 완료 →</button>';
    } else if (id === 'gloves') {
      h = '<button type="button" class="stc-cta" data-act="stc-glv-done"' + ((S.glv.inner && S.glv.second && S.glv.cat === 'nelaton') ? '' : ' disabled') + '>착용·윤활 완료 →</button>';
    } else if (id === 'cleanse') {
      h = '<button type="button" class="stc-cta" data-act="stc-cln-done"' + (clnReady() ? '' : ' disabled') + '>소독 완료 →</button>';
    } else if (id === 'drain') {
      if (drnReady()) h = '<button type="button" class="stc-cta" data-act="stc-drn-done">배액 완료 →</button>';
    } else if (id === 'remove') {
      if (remReady()) h = '<button type="button" class="stc-cta" data-act="stc-rem-done">발침 완료 →</button>';
    } else if (id === 'aftercare') {
      var a = S.aft;
      if (a.restored && a.measured && a.waste.done && !S.hyg3.done) h = '<button type="button" class="stc-cta" data-act="stc-final-hyg">마무리 손위생</button>';
      else if (a.restored && a.measured && a.waste.done && S.hyg3.done && !S.record.open && !S.done) h = '<button type="button" class="stc-cta" data-act="stc-open-record">간호기록지 작성 →</button>';
    } else if (id === 'recordstep') {
      h = '<button type="button" class="stc-cta" data-act="stc-open-record">간호기록지 작성 →</button>';
    }
    M.refs.cta.innerHTML = h;
  }

  /* ═══════════════════════════════════════════════════════════════
     실시간 렌더(updateLive) · 루프 · 틱
     ═══════════════════════════════════════════════════════════════ */
  function setSliderUI(prefix, val, max, lo, hi) {
    var v = $(prefix + 'val'); if (v) v.textContent = String(val);
    var kn = $(prefix + 'knob'); if (kn) { kn.style.left = (clamp(val / max, 0, 1) * 100).toFixed(1) + '%'; var lbl = kn.querySelector('.lbl'); if (lbl) lbl.textContent = String(val); kn.classList.toggle('good', val >= lo && val <= hi); }
    var tr = $(prefix + 'track'); if (tr) tr.setAttribute('aria-valuenow', String(val));
  }
  function updateLive() {
    if (!M || !S || !M.refs.svg) return;
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'gloves') setSliderUI('stc-lub', S.glv.lub, LUB_MAX, S.lubLo, S.lubHi);
    if (id === 'insert') {
      if (S.ins.phase === 'a') setSliderUI('stc-dep', S.ins.depth, INS_MAX, S.insLo, S.insHi);
      if (S.ins.phase === 'b') setSliderUI('stc-ext', S.ins.extra, EXTRA_MAX, EXTRA_LO, EXTRA_HI);
    }
    if (id === 'drain') {
      var dv = $('stc-drnvol'); if (dv) dv.textContent = fmtVol(S.drn.vol) + ' mL';
      var db = $('stc-drainbar'); if (db) db.style.width = Math.round(clamp(S.drn.t / DRAIN_T, 0, 1) * 100) + '%';
      var rb = $('stc-drnrptbar'); if (rb) rb.style.width = Math.round(Math.min(1, (S.drn.hold || 0) / REPORT_HOLD) * 100) + '%';
    }
    if (id === 'remove') {
      var mb = $('stc-rembar'); if (mb) mb.style.width = Math.round(clamp(S.rem.t / REMOVE_T, 0, 1) * 100) + '%';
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
      if (id === 'drain') tickDrain(dt);
      if (id === 'remove') tickRemove(dt);
    }
    updateLive();
    M.raf = requestAnimationFrame(loop);
  }
  function tickDrain(dt) {
    var d = S.drn; if (!d) return;
    if (d.holding && d.clamped && S.highVolCase && !d.reported) {
      d.hold = Math.min(REPORT_HOLD, (d.hold || 0) + dt);
      if (d.hold >= REPORT_HOLD) {
        d.reported = true; d.holding = false; S.drag = null;
        fx('ok');
        toast('보고 완료 ✓ — 1,000mL 이상 배액, 잠시 멈추고 의사에게 보고했습니다. 남은 소변은 천천히 배액합니다', 'ok');
        d.draining = true;
        paintOverlay(); paintCta(); instRefresh();
      }
    }
    if (d.draining) {
      d.t = Math.min(DRAIN_T, d.t + dt);
      var v = Math.min(S.urineVol, Math.round(S.urineVol * d.t / DRAIN_T));
      if (S.highVolCase && v >= HIGH_VOL && !d.clamped) {
        d.t = DRAIN_T * HIGH_VOL / S.urineVol; d.vol = HIGH_VOL; d.draining = false;
        fx('warn');
        toast('⚠ 배액량 1,000mL 도달 — 급속 배액을 멈추고 활력징후 확인·의사 보고!', 'warn');
        paintOverlay(); paintCta(); instRefresh();
        return;
      }
      d.vol = v;
      if (d.t >= DRAIN_T) {
        d.t = DRAIN_T; d.vol = S.urineVol; d.draining = false; d.done = true;
        fx('ok');
        toast('소변 ' + fmtVol(S.urineVol) + 'mL 배액 완료 ✓ — ' + S.urineLook + (S.specNeeded ? ' · 처방된 중간 소변 검체를 채취하세요' : ''), 'ok');
        paintOverlay(); paintCta(); instRefresh();
      }
    }
  }
  function tickRemove(dt) {
    var r = S.rem; if (!r || !r.started || r.removed) return;
    r.t = Math.min(REMOVE_T, r.t + dt);
    if (r.t >= REMOVE_T) {
      r.removed = true; r.started = false;
      fx('ok');
      toast('카테터를 천천히 빼냈어요 ✓ — 마른 거즈로 요도구 주위를 닦으세요', 'ok');
      paintOverlay(); paintCta(); instRefresh();
    }
  }

  /* ═══════════════════════════════════════════════════════════════
     모달: 손위생 · EMR · 간호기록지 · 성적표 · 나가기 확인
     ═══════════════════════════════════════════════════════════════ */
  function hygState() {
    if (!S) return null;
    if (S._hygMode === 'final') return S.hyg3;
    return S.hyg;
  }
  function openHyg(mode, method) { S._hygMode = mode; S._hygMethod = method || 'gel'; var hy = hygState(); hy.open = true; hy.phase = 'idle'; hy.method = method || 'gel'; hy.step = 0; hy.prog = 0; hy.moved = 0; hy.need = 0; hy.down = false; hy.doneSteps = []; if (S.drag && S.drag.mode === 'hyg') S.drag = null; syncModals(); }
  function closeHyg() { var hy = hygState(); if (hy) { hy.open = false; hy.phase = 'idle'; hy.down = false; hy.moved = 0; } S._hygMode = null; if (S.drag && S.drag.mode === 'hyg') S.drag = null; syncModals(); }
  function hygStart() { var hy = hygState(); if (!hy) return; hy.phase = 'step'; hy.step = 0; hy.prog = 0; hy.moved = 0; hy.need = 0; hy.down = false; hy.doneSteps = []; fx(hy.method === 'gel' ? 'hyg_pump' : 'tap'); syncModals(); }
  function hygInRing(hy, px, py, w, h) {
    var cur = HYG_STEPS[Math.min(5, hy.step)]; if (!cur) return false;
    var cx = cur.cx * w, cy = cur.cy * h;
    var nx = (px - cx) / (w * 0.15), ny = (py - cy) / (h * 0.24);
    return (nx * nx + ny * ny) <= 1.0;
  }
  function hygMove(cx, cy) {
    var hy = hygState(); var d = S && S.drag;
    if (!M || !hy || hy.phase !== 'step' || !d || d.mode !== 'hyg') return;
    var f = document.querySelector('.stc-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.stc-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('stc-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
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
    else S.hyg.count = (S.hyg.count || 0) + 1;
    S._hygMode = null;
    syncModals(); paintHud(); paintCta(); instRefresh(); paintOverlay();
    toast(mode === 'final' ? '마무리 손위생 완료 ✓' : '손위생 완료 ✓ (' + S.hyg.count + '회)', 'ok');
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
      s += capsule(-70, -60, 20, -150, 40, '#f8d7c2') + capsule(-40, -40, 105, -105, 40, '#f8d7c2') + capsule(-6, -10, 140, -40, 40, '#f8d7c2') + capsule(20, 26, 150, 30, 40, '#f8d7c2') + capsule(-80, 30, -40, 120, 44, '#f8d7c2');
      s += '<rect x="-120" y="-110" width="230" height="230" rx="70" fill="#f8d7c2" stroke="' + OUT + '" stroke-width="3"/>';
      s += '<path d="M -60 -20 C -10 20 60 30 100 10" fill="none" stroke="#ecb59d" stroke-width="4" stroke-linecap="round" opacity=".8"/>';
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
    var h = '<div class="stc-cover" id="stc-hyg-cover"><div class="stc-hygcard">' +
      '<div class="stc-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="stc-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="stc-hyg-body">' +
        '<div class="stc-hyg-frame" id="stc-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
          '<svg class="stc-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="stc-hyg-img" id="stc-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="stc-hyg-ring" id="stc-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="stc-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="stc-hyg-step">' + methodName + '</div><div class="stc-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="stc-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="stc-hyg-cta"><button type="button" data-act="stc-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="stc-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="stc-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="stc-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="stc-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="stc-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="stc-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }
  function emrHTML() {
    var p = S.patient, e = S.emr || {};
    return '<div class="stc-emr" id="stc-emr"><div class="stc-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="stc-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="stc-emr-sec"><div class="h">대상자</div>' +
        '<div class="stc-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="stc-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="stc-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="stc-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="stc-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="stc-emr-row"><span>알레르기</span><b>' + esc(p.allergy || '없음') + '</b></div>' +
        '<div class="stc-emr-row"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div>' +
        '<div class="stc-emr-row"><span>활력징후</span><b>BT ' + fmt1(S.vitals.bt) + '℃ · PR ' + S.vitals.hr + ' · RR ' + S.vitals.rr + ' · BP ' + S.vitals.sys + '/' + S.vitals.dia + ' · SpO₂ ' + S.vitals.spo2 + '%</b></div></div>' +
      '<div class="stc-emr-sec"><div class="h">단순도뇨 처방</div>' +
        '<div class="stc-emr-rx">' + esc(S.rxText) + '</div>' +
        (e.order ? '<div class="stc-emr-row" style="margin-top:4px;"><span>처방</span><b>' + esc(e.order) + '</b></div>' : '') +
        (e.note ? '<div class="stc-emr-row"><span>주의</span><b>' + esc(e.note) + '</b></div>' : '') +
        '<div class="stc-emr-row"><span>사용 카테터</span><b>단순도뇨관(넬라톤) ' + esc(S.cathSize) + ' · 일회성</b></div>' +
        '<div class="stc-emr-row"><span>검체 채취</span><b>' + (S.specNeeded ? '처방 있음 — 중간 소변 무균 검체통' : '해당 없음') + '</b></div>' +
        '<div class="stc-emr-row"><span>원칙</span><b>무균술 · 커튼 프라이버시 · 수용성 윤활제 · 1,000mL 이상 배액 시 감압·보고</b></div></div>' +
      '</div>';
  }
  function respTextOf() {
    if (S.highVolCase && S.drn.reported) return '배액 중 어지럼을 호소함 — 배액 일시 중단·활력징후 확인·의사 보고';
    if (S.misIns) return '질 오삽입 확인 후 새 카테터로 교체 — 이상 반응 없음';
    if (S.turbid) return '배뇨통·잔뇨감을 호소함 — 혼탁 소변 확인';
    return '이상 반응 없음 (시원함을 호소함)';
  }
  function vitalsLine(v) { return v ? ('BT ' + fmt1(v.bt) + '℃ · PR ' + v.hr + ' · RR ' + v.rr + ' · BP ' + v.sys + '/' + v.dia) : '—'; }
  function recordHTML() {
    var r = S.record, p = S.patient, v = S.vitals;
    var RCHECKS = recordChecks();
    var doneN = r.checks.filter(Boolean).length;
    var female = p.sex === '여';
    var h = '<div class="stc-cover" id="stc-rec-cover"><div class="stc-record">' +
      '<div class="stc-rec-hd"><b>🗒 간호기록지 · 단순도뇨</b><span class="stamp">' + stampText() + '</span><button type="button" class="x" data-act="stc-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;color:#24383c;">×</button></div>' +
      '<div class="stc-rec-body">' +
        '<div class="stc-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="stc-rec-cc"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div>' +
        '<div class="stc-rec-sec"><div class="lb">단순도뇨 기록 <em>직접 확인·수행한 내용</em></div><div class="stc-rec-grid">' +
          '<div class="stc-rec-field"><span>처방 · 목적</span><b>' + esc(rxSummary()) + ' · ' + esc(p.dx) + '</b></div>' +
          '<div class="stc-rec-field"><span>삽입 시각 · 카테터</span><b>' + esc(S.insertTime || stampText()) + ' · 단순도뇨관(넬라톤) ' + esc(S.cathSize) + '</b></div>' +
          '<div class="stc-rec-field"><span>삽입 깊이</span><b>' + (female ? '5~8cm' : '12~18cm') + ' 삽입 후 ' + (S.ins.extra || '2') + 'cm 추가 삽입' + (S.misIns ? ' (질 오삽입 → 즉시 폐기·새 카테터 교체)' : '') + '</b></div>' +
          '<div class="stc-rec-field"><span>소변량 · 색 · 양상</span><b>' + fmtVol(S.urineVol) + 'mL · ' + esc(S.urineLook) + '</b></div>' +
          '<div class="stc-rec-field"><span>검체 채취</span><b>' + (S.specNeeded ? (S.drn.spec ? '중간 소변 무균 검체통 채취 → 검사·배양 의뢰' : '미채취') : '해당 없음(처방 없음)') + '</b></div>' +
          '<div class="stc-rec-field"><span>과다 배액 대응</span><b>' + (S.highVolCase ? '1,000mL 도달 시 배액 일시 중단·활력징후 확인·의사 보고' + (S.drn.reported ? ' ✓' : '') : '해당 없음(1,000mL 미만)') + '</b></div>' +
          '<div class="stc-rec-field"><span>체위 · 프라이버시</span><b>' + (female ? '배횡와위' : '앙와위') + ' · 커튼 닫음' + (S.aft.restored ? ' · 원상복귀 ✓' : '') + '</b></div>' +
          '<div class="stc-rec-field"><span>V/S</span><b>' + esc(vitalsLine(v)) + '</b></div>' +
          '<div class="stc-rec-field"><span>대상자 반응</span><b>' + esc(respTextOf()) + '</b></div>' +
          '<div class="stc-rec-field"><span>폐기물</span><b>도뇨관·멸균장갑·소독솜 → 의료폐기물 · 세트 겉포장 → 일반 폐기물함</b></div>' +
        '</div></div>' +
        '<div class="stc-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RCHECKS.length + '</em></div><div class="stc-rec-checks">';
    RCHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="stc-rec-check' + (on ? ' on' : '') + '" data-act="stc-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="stc-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="stc-rec-resps">';
    RECORD_RESPS_UI.forEach(function (t) { h += '<button type="button" class="stc-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="stc-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="stc-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="stc-rec-note" id="stc-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="stc-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="stc-rec-submit"' + (doneN === RCHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }
  var RECORD_RESPS_UI = ['이상 반응 없음', '소변 배출 후 시원함을 호소함', '삽입 중 찬 느낌·약간의 불편감을 호소함', '어지럼·혈압 저하를 호소함 (과다 배액 — 중단·보고)'];
  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var h = '<div class="stc-cover" id="stc-res-cover"><div class="stc-result">' +
      '<div class="stc-res-top">' +
        '<div class="stc-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="stc-res-title"><div class="k">핵심기본간호술 4.1판 · 평가항목 9</div><h2>09 단순도뇨</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="stc-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="stc-res-body">' +
        '<div class="stc-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="stc-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="stc-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="stc-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="stc-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="stc-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      (window.NS_CLINICAL_TIPS ? NS_CLINICAL_TIPS.simResultHTML(9) : '') +
      '<div class="stc-res-ft"><button type="button" class="retry" data-act="stc-retry">다시 연습하기</button><button type="button" class="exit" data-act="stc-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }
  function exitAskHTML() {
    return '<div class="stc-cover stc-exitcover" id="stc-exitcover"><div class="stc-exitcard" role="dialog" aria-modal="true" aria-labelledby="stc-exit-title">' +
      '<div class="stc-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="stc-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="stc-exit-actions"><button type="button" class="stay" data-act="stc-exit-stay">계속 연습</button><button type="button" class="leave" data-act="stc-exit-leave">나가기</button></div>' +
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
    var __hi = M.refs.fx.querySelector('#stc-hyg-img');
    if (__hi) {
      if (__hi.complete && __hi.naturalWidth === 0) { if (__hi.parentNode) __hi.parentNode.classList.add('hyg-img-failed'); }
      __hi.addEventListener('error', function () { if (__hi.parentNode) __hi.parentNode.classList.add('hyg-img-failed'); });
    }
  }

  /* ═══════════════════════════════════════════════════════════════
     단계 전환 · 완료 · 결과
     ═══════════════════════════════════════════════════════════════ */
  function enterStep(i) {
    i = clamp(Number(i) || 0, 0, 10);
    S.stepIdx = i; S.phase = i === 0 ? 'prep' : 'run'; S.armed = null; S.drag = null; S.emrOpen = false; S.complete = null;
    var id = STEPS[i].id;
    if (id === 'position') S.pos = newPos();
    if (id === 'openkit') S.kit = newKit();
    if (id === 'gloves') S.glv = newGlv();
    if (id === 'cleanse') S.cln = newCln();
    if (id === 'insert') S.ins = newIns();
    if (id === 'drain') { S.drn = newDrn(); S.drn.draining = true; S.drn.t = 0; S.drn.vol = 0; }
    if (id === 'remove') S.rem = newRem();
    if (id === 'aftercare') S.aft = newAft();
    if (id === 'recordstep') S.record = newRecord();
    S.lastStepAt = Date.now();
    paintAll();
  }
  function completeStep(msg) {
    if (!S || S.done || S.complete) return;
    fx('ok');
    var i = curStepIdx();
    if (msg) toast(msg + ' ✓', 'ok');
    S.drag = null; S.armed = null;
    if (i >= 10) { return; }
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(9, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(),
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }
  function retry() {
    var boot = M.bridge.boot(9, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__STC2_SESSION = { key: (window.__STC2_SESSION && window.__STC2_SESSION.key) || '9stc|practice', S: S };
    try { M.refs.toasts.innerHTML = ''; } catch (eT) {}
    ghostHide();
    S.emrOpen = false; S._hygMode = null; S.drag = null; S.armed = null;
    M.guardArmed = true; S._guardArmed = true; pushHistoryGuard();
    paintAll();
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
    M.homeBtn = M.root.querySelector('.stc-home');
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
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'stc-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = ic(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }
  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }
  function toolKind(key) { var id = STEPS[curStepIdx()].id, tl = toolsOf(id) || []; for (var k = 0; k < tl.length; k++) if (tl[k].key === key) return tl[k].kind; return 'box'; }
  function toolName(key) { var id = STEPS[curStepIdx()].id, tl = toolsOf(id) || []; for (var k = 0; k < tl.length; k++) if (tl[k].key === key) return tl[k].name; return key; }
  function setSliderFromClient(prefix, max, cy, cx, vertical) {
    var tr = document.getElementById(prefix + 'track'); if (!tr) return;
    var r = tr.getBoundingClientRect();
    var u = vertical ? clamp((r.bottom - cy) / r.height, 0, 1) : clamp((cx - r.left) / r.width, 0, 1);
    var val = Math.round(u * max);
    if (prefix === 'stc-lub') S.glv.lub = val;
    else if (prefix === 'stc-dep') S.ins.depth = val;
    else if (prefix === 'stc-ext') S.ins.extra = val;
    updateLive(); paintOverlay(); paintCta(); instRefresh();
  }

  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'stc-hyg-cover') { closeHyg(); return; }
    if (t.id === 'stc-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.stc-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.stc-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#stc-fx')) return;
    if (S.complete && t.closest && t.closest('#stc-frame')) return;
    var i = curStepIdx(), id = STEPS[i].id;
    /* ── 트레이 항목 ── */
    var trIt = t.closest && t.closest('.stc-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key0 = trIt.getAttribute('data-tool');
      if (key0 === 'item' || !key0) return;
      if (toolDone(key0)) return;
      S.drag = { mode: 'tray', key: key0, x0: e.clientX, y0: e.clientY, moved: false, kind: toolKind(key0) };
      return;
    }
    /* ── 슬라이더 ── */
    if (t.closest && t.closest('#stc-lubtrack') && id === 'gloves') { S.drag = { mode: 'lub' }; setSliderFromClient('stc-lub', LUB_MAX, e.clientY, e.clientX, false); try { e.preventDefault(); } catch (erA) {} return; }
    if (t.closest && t.closest('#stc-deptrack') && id === 'insert' && S.ins.phase === 'a') { S.drag = { mode: 'dep' }; setSliderFromClient('stc-dep', INS_MAX, e.clientY, e.clientX, false); try { e.preventDefault(); } catch (e1) {} return; }
    if (t.closest && t.closest('#stc-exttrack') && id === 'insert' && S.ins.phase === 'b') { S.drag = { mode: 'ext' }; setSliderFromClient('stc-ext', EXTRA_MAX, e.clientY, e.clientX, false); try { e.preventDefault(); } catch (e2) {} return; }
    /* ── 의사 보고 3초 누르기 (1,000mL 이상 과다 배액) ── */
    if (t.closest && t.closest('#stc-drnrptbtn') && id === 'drain' && S.highVolCase && S.drn.clamped && !S.drn.reported) {
      S.drn.holding = true; S.drn.hold = 0; S.drag = { mode: 'reportdrain' };
      try { e.preventDefault(); } catch (erP) {}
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
    var d = S.drag;
    var id = STEPS[curStepIdx()].id;
    if (d.mode === 'tray') {
      if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) { d.moved = true; S.armed = d.key; ghostShow(d.kind, e.clientX, e.clientY); paintTray(); paintOverlay(); }
      if (d.moved) ghostShow(d.kind, e.clientX, e.clientY);
      return;
    }
    if (d.mode === 'lub') { setSliderFromClient('stc-lub', LUB_MAX, e.clientY, e.clientX, false); return; }
    if (d.mode === 'dep') { setSliderFromClient('stc-dep', INS_MAX, e.clientY, e.clientX, false); return; }
    if (d.mode === 'ext') { setSliderFromClient('stc-ext', EXTRA_MAX, e.clientY, e.clientX, false); return; }
    if (d.mode === 'reportdrain') return;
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
      } else if (ta.el) {
        S._tapAct = null;
      }
    }
    var d = S.drag; if (!d) return;
    var uv = uvFromClient(e.clientX, e.clientY);
    var id = STEPS[curStepIdx()].id;
    S.drag = null;
    if (d.mode === 'lub' || d.mode === 'dep' || d.mode === 'ext') { paintOverlay(); paintCta(); instRefresh(); return; }
    if (d.mode === 'reportdrain') {
      if (id === 'drain' && !S.drn.reported) {
        S.drn.holding = false; S.drn.hold = 0;
        if (S.highVolCase && S.drn.clamped) toast('3초 동안 계속 누르고 있어야 보고가 완료돼요', 'info');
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
    if (t.id === 'stc-rec-note' && S.record) { S.record.note = t.value; return; }
  }
  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'stc-exitcover' || (tgtC.classList && tgtC.classList.contains('stc-cover')))) return;
    }
    if (e.target && e.target.id === 'stc-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#stc-emr') && !e.target.closest("[data-act='stc-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#stc-emr') && !e.target.closest("[data-act='stc-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var trIt = e.target.closest && e.target.closest('.stc-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key = trIt.getAttribute('data-tool');
      if (key === 'item') {
        var idx = Number(trIt.getAttribute('data-i')); var it = S.items[idx]; if (!it) return;
        if (!it.ok) {
          if (S.prep.wrong.indexOf(idx) < 0) {
            S.prep.wrong.push(idx);
            addErr('wrong-item', it.err || ('불필요한 물품: ' + it.name + ' — 단순도뇨에 필요하지 않아요'), 'prep-' + idx);
          }
          paintTray(); paintOverlay(); paintCta(); return;
        }
        if (S.prep.selMap[idx]) { delete S.prep.selMap[idx]; S.prep.sel = S.prep.sel.filter(function (x) { return x !== idx; }); fx('tap'); }
        else { if (S.prep.sel.length >= 14) { toast('카트 선반이 가득 찼어요 (최대 14개)', 'info'); return; } S.prep.selMap[idx] = true; S.prep.sel.push(idx); fx('pick'); }
        paintTray(); paintOverlay(); paintCta(); return;
      }
      if (key) {
        if (toolDone(key)) return;
        S.armed = (S.armed === key) ? null : key;
        fx('tap');
        paintTray(); instRefresh(); paintOverlay();
        return;
      }
    }
    /* ── 무대 클릭: 고른 도구를 무대에 놓기 ── */
    if (S.armed && e.target.closest && e.target.closest('#stc-frame')) {
      var uv = uvFromClient(e.clientX, e.clientY);
      if (uv) { dropAt(uv, S.armed); return; }
    }
  }
  function handleAct(act, el) {
    var i = curStepIdx(), id = STEPS[i].id;
    if (!act) return;
    if (act === 'stc-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'stc-exit-stay') { stayInSim(); return; }
    if (act === 'stc-exit-leave') { exitToHome(); return; }
    if (act === 'stc-count-skip') { skipCountdown(); return; }
    if (act === 'stc-retry') { retry(); return; }
    if (act === 'stc-exit') { exitToHome(); return; }
    if (act === 'stc-hyg') {
      var mode = id === 'aftercare' ? 'final' : 'main';
      openHyg(mode, el ? el.getAttribute('data-m') : 'gel'); return;
    }
    if (act === 'stc-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'stc-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'stc-hyg-close') { closeHyg(); return; }
    if (act === 'stc-hyg-start') { hygStart(); return; }
    if (S.complete) return;

    /* ── 1/11 물품 준비 ── */
    if (act === 'stc-prep-done') {
      if (id !== 'prep') return;
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      if (S.prep.sel.length < okN) return;
      completeStep('물품 준비 완료'); return;
    }
    /* ── 2/11 손위생·대상자 확인·설명·프라이버시 ── */
    if (act === 'stc-cq') {
      if (id !== 'check') return;
      var qk = el.getAttribute('data-k');
      if (qk === 'closed') {
        S.check.openQ = 'closed';
        addErr('closed-q', '폐쇄형 질문은 잘못된 확인을 막지 못해요 — “성함이 어떻게 되세요?”라고 개방형으로 질문하세요', 'closed-q', 2);
        paintOverlay(); return;
      }
      S.check.openQ = 'open'; fx('tap');
      toast('개방형 질문 ✓ — 대상자가 스스로 이름을 말하게 했어요', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'stc-cmatch') {
      if (id !== 'check') return;
      var mk = el.getAttribute('data-k'); S.check.matched[mk] = !S.check.matched[mk]; fx('tap');
      if (S.check.matched[mk]) toast('입원팔찌 ↔ 처방지 ↔ EMR 대조 일치 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'stc-cexplain') {
      if (id !== 'check') return;
      S.check.explained = !S.check.explained; fx('tap');
      if (S.check.explained) toast('단순도뇨 목적·절차·불편감 안내 설명 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'stc-curtain') {
      if (id !== 'check' && id !== 'position') return;
      S.check.curtain = !S.check.curtain; fx('tap');
      toast(S.check.curtain ? '커튼(스크린)을 닫아 프라이버시를 보호했어요 ✓' : '커튼을 열었어요 — 프라이버시 보호가 필요합니다', S.check.curtain ? 'ok' : 'info');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'stc-check-done') {
      if (id !== 'check') return;
      if (S.hyg.count < 1) { addErr('hygiene', '환자 접촉 전 손위생을 먼저 수행하세요', 'check-hyg', 2); return; }
      if (S.check.openQ !== 'open' || !S.check.matched.name || !S.check.matched.reg || !S.check.explained) { toast('대상자 확인·설명을 완료하세요', 'info'); return; }
      if (!S.check.curtain) { addErr('privacy', '커튼(스크린)을 닫지 않아 프라이버시를 보호하지 못했어요 — 커튼을 닫으세요', 'privacy-check', 2); return; }
      completeStep('손위생·대상자 확인·설명·프라이버시 완료'); return;
    }
    /* ── 3/11 체위·노출 최소화 ── */
    if (act === 'stc-posture') {
      if (id !== 'position') return;
      S.pos.posture = el.getAttribute('data-k'); fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'stc-pos-cover') {
      if (id !== 'position') return;
      S.pos.cover = !S.pos.cover; fx('tap');
      if (S.pos.cover) toast('윗이불 끝을 접어 올려 회음부만 최소 노출 — 다리를 움직이지 말라고 설명 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'stc-pos-done') {
      if (id !== 'position') return;
      var femaleQ = S.patient.sex === '여', wantP = femaleQ ? 'dorsal' : 'supine';
      if (!S.check.curtain) { addErr('privacy', '커튼이 열린 채 체위를 취하면 프라이버시가 침해돼요 — 커튼(스크린)을 닫으세요', 'privacy-pos', 2); return; }
      if (S.pos.posture !== wantP) { addErr('posture', femaleQ ? '여성 대상자는 배횡와위(무릎 굽혀 다리 벌리기)로 체위를 취해야 해요' : '남성 대상자는 앙와위(똑바로 눕기)로 회음부만 노출하세요', 'posture-wrong', 2); return; }
      if (!S.pos.cover) { toast('윗이불 끝을 접어 올려 회음부만 최소 노출하세요', 'info'); return; }
      completeStep((femaleQ ? '배횡와위' : '앙와위') + ' 체위·노출 최소화 완료'); return;
    }
    /* ── 4/11 방수포·세트 개봉 ── */
    if (act === 'stc-kit-drape') {
      if (id !== 'openkit') return;
      S.kit.drape = !S.kit.drape; fx('tap');
      if (S.kit.drape) toast('방수포를 대상자 둔부 밑에 깔았어요 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'stc-kit-open') {
      if (id !== 'openkit') return;
      if (!S.kit.drape) { toast('먼저 방수포를 둔부 밑에 깔아 주세요', 'info'); return; }
      if (!S.kit.opened) { S.kit.opened = true; fx('snap'); toast('멸균 도뇨 세트를 무균적으로 펼쳤어요 — 먼 쪽 날개부터 여세요', 'ok'); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'stc-kit-flap') {
      if (id !== 'openkit' || !S.kit.opened) return;
      var fk = el.getAttribute('data-k'), fl = S.kit.flaps;
      if (fl.indexOf(fk) >= 0) return;
      var okF = (fk === 'far' && fl.length === 0) || ((fk === 'left' || fk === 'right') && fl.indexOf('far') >= 0 && fl.indexOf('near') < 0) || (fk === 'near' && fl.indexOf('left') >= 0 && fl.indexOf('right') >= 0);
      if (!okF) {
        addErr('open-order', '세트 개봉 순서 오류 — 먼 쪽 날개 → 양옆 날개 → 내 몸 쪽 순서로 열어야 멸균 영역이 오염되지 않아요' + (fk === 'near' ? ' (내 몸 쪽부터 열면 오염 −2!)' : ''), 'open-order', 2);
        return;
      }
      fl.push(fk); fx('snap');
      if (fl.length === 4) toast('세트 날개 개봉 완료 ✓ — 멸균 영역 준비됨', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'stc-kit-cross') {
      if (id !== 'openkit') return;
      addErr('cross', '멸균 영역을 가로질러 손을 뻗으면 오염돼요 — 세트 옆에서 날개를 열고 안쪽 물품은 멸균 영역 안에서만 다룹니다', 'kit-cross', 2);
      return;
    }
    if (act === 'stc-kit-pour') {
      if (id !== 'openkit' || !S.kit.opened) return;
      if (S.kit.flaps.length < 4) { toast('세트 날개를 모두 연 뒤 소독액을 붓세요', 'info'); return; }
      S.kit.poured = !S.kit.poured; fx('pour');
      if (S.kit.poured) toast('종지에 소독액을 부어 소독솜을 적셨어요 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'stc-kit-done') {
      if (id !== 'openkit' || !kitReady()) return;
      completeStep('방수포·멸균 세트 무균 개봉 완료 — 먼 쪽→양옆→내 몸 쪽'); return;
    }
    /* ── 5/11 멸균장갑·카테터 윤활 ── */
    if (act === 'stc-glv-inner') {
      if (id !== 'gloves') return;
      S.glv.inner = !S.glv.inner; fx('tap');
      if (S.glv.inner) toast('커프 안쪽(접힌 면)만 잡고 첫 장갑 착용 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'stc-glv-second') {
      if (id !== 'gloves') return;
      if (!S.glv.inner) { toast('먼저 첫 장갑을 착용하세요', 'info'); return; }
      S.glv.second = !S.glv.second; fx('tap');
      if (S.glv.second) toast('두 번째 멸균장갑 착용 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'stc-glv-bare') {
      if (id !== 'gloves') return;
      addErr('glove-bare', '맨손으로 장갑 바깥면을 만지면 오염돼요 — 커프 안쪽(접힌 면)만 잡고 착용하세요', 'glove-bare', 2);
      return;
    }
    if (act === 'stc-glv-cat') {
      if (id !== 'gloves') return;
      var ck = el.getAttribute('data-k');
      if (ck === 'nelaton') { S.glv.cat = 'nelaton'; fx('tap'); toast('단순도뇨관(넬라톤 카테터) ' + S.cathSize + ' 선택 ✓', 'ok'); }
      else if (ck === 'foley') { S.glv.cat = 'foley'; addErr('foley', '유치도뇨관(Foley)은 풍선·소변주머니가 달린 유치도뇨용 — 단순도뇨는 일회용 넬라톤 카테터(' + S.cathSize + ')를 씁니다', 'cat-foley', 2); }
      else { S.glv.cat = '18'; addErr('cat18', '18Fr은 단순도뇨에 너무 굵어 요도 손상을 일으켜요 — ' + (S.patient.sex === '여' ? '여 6~7Fr' : '남 7~8Fr') + '를 쓰세요', 'cat-18', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'stc-glv-vaseline') {
      if (id !== 'gloves') return;
      addErr('vaseline', '지용성 바셀린은 물에 씻기지 않아 요도·방광을 자극하고 감염 위험을 높여요 — 수용성 윤활제를 쓰세요', 'vaseline', 2);
      return;
    }
    if (act === 'stc-lub-amt') {
      if (id !== 'gloves') return;
      S.glv.lub = clamp(S.glv.lub + Number(el.getAttribute('data-k')), 0, LUB_MAX); fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'stc-glv-done') {
      if (id !== 'gloves') return;
      var g = S.glv;
      if (!g.inner || !g.second || g.cat !== 'nelaton') return;
      if (g.lub <= 0) { addErr('lub-miss', '윤활제 없이 삽입하면 요도 점막이 손상되고 통증이 심해요 — 카테터 끝단 ' + S.lubLo + '~' + S.lubHi + 'cm에 수용성 윤활제를 바르세요', 'lub-miss', 2); return; }
      if (g.lub < S.lubLo || g.lub > S.lubHi) { addErr('lub-amt', '윤활제 도포 길이가 적절하지 않아요 — 카테터 끝단 ' + S.lubLo + '~' + S.lubHi + 'cm에 수용성 윤활제를 도포하세요', 'lub-bad', 2); return; }
      completeStep('멸균장갑 착용·넬라톤 ' + S.cathSize + '·수용성 윤활제 ' + g.lub + 'cm 도포 완료'); return;
    }
    /* ── 6/11 공포·회음부 소독 ── */
    if (act === 'stc-cln-hole') {
      if (id !== 'cleanse') return;
      S.cln.hole = !S.cln.hole; fx('tap');
      if (S.cln.hole) toast('공포(hole towel)로 외음부만 덮었어요 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'stc-cln-hold') {
      if (id !== 'cleanse') return;
      if (!S.cln.hole) { toast('공포로 외음부를 덮은 뒤 비우세손으로 벌려 고정하세요', 'info'); return; }
      S.cln.hold = !S.cln.hold; fx('tap');
      if (S.cln.hold) toast('비우세손으로 음순을 벌려 요도구를 고정 ✓ — 소독이 끝날 때까지 유지합니다', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'stc-cln-nondom') {
      if (id !== 'cleanse') return;
      addErr('nondom', '한 번 닿은 비우세손은 다시 멸균 물품을 만지지 않아요 — 비우세손은 벌려 고정한 채 우세손(또는 겸자)으로 소독솜을 집으세요', 'nondom', 2);
      return;
    }
    if (act === 'stc-cln-swab') {
      if (id !== 'cleanse' || !S.cln.hold || S.cln.stage >= 3) return;
      var sk = el.getAttribute('data-k'), stds = (S.patient.sex === '여' ? CLEANSE_F : CLEANSE_M), st = stds[S.cln.stage];
      if (sk === 'new') {
        S.cln.stage++; fx('swab');
        toast(st.n + ' 소독 ✓ — 새 소독솜으로 위→아래로 닦았어요', 'ok');
        if (S.cln.stage >= 3) toast('회음부 소독 완료 ✓ — ' + (S.patient.sex === '여' ? '대음순→소음순→요도' : '요도구 중심→바깥쪽'), 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (sk === 'reuse') { addErr('cln-reuse', '닦은 소독솜을 재사용하면 오염이 요도로 옮겨요 — 한 번 닦을 때마다 새 소독솜으로 교체하세요', 'cln-reuse', 2); return; }
      if (sk === 'down') { addErr('cln-down', '아래→위로 닦으면 항문 쪽 오염이 요도로 옮겨요 — 반드시 위에서 아래로 닦으세요', 'cln-down', 2); return; }
      addErr('cln-rub', '왕복으로 문지르면 닦은 부위를 다시 오염시켜요 — 한 방향으로 한 번만 닦으세요', 'cln-rub', 2); return;
    }
    if (act === 'stc-cln-done') {
      if (id !== 'cleanse' || !clnReady()) return;
      completeStep('공포 덮기·회음부 소독 완료 — ' + (S.patient.sex === '여' ? '대음순→소음순→요도' : '요도구 중심→바깥쪽')); return;
    }
    /* ── 7/11 카테터 삽입 ── */
    if (act === 'stc-ins-relax') {
      if (id !== 'insert' || S.ins.phase !== 'a') return;
      S.ins.relax = !S.ins.relax; fx('tap');
      if (S.ins.relax) toast('“숨을 크게 내쉬세요” 이완 안내 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'stc-dep-amt') {
      if (id !== 'insert' || S.ins.phase !== 'a') return;
      S.ins.depth = clamp(S.ins.depth + Number(el.getAttribute('data-k')), 0, INS_MAX); fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'stc-ins-go') {
      if (id !== 'insert' || S.ins.phase !== 'a') return;
      if (!S.ins.relax) { toast('먼저 “숨을 크게 내쉬세요”라고 이완을 안내하세요', 'info'); return; }
      if (S.ins.depth < S.insLo) { toast('삽입 깊이가 부족해요 — ' + S.insLo + '~' + S.insHi + 'cm로 삽입하세요', 'info'); return; }
      if (S.ins.depth > S.insHi) { addErr('over-ins', '너무 깊게/세게 삽입하면 요도 손상·출혈 위험 — ' + S.insLo + '~' + S.insHi + 'cm로 맞추세요', 'ins-over', 2); return; }
      if (S.misIns && !S.ins.replaced && !S.ins.misShown) {
        S.ins.misShown = true; S.ins.phase = 'mis'; fx('warn');
        toast('⚠ 소변이 나오지 않아요 — 카테터가 질 쪽으로 오삽입됐어요! 즉시 빼서 폐기·새 카테터로 교체하세요', 'warn');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      S.ins.inserted = true; S.ins.phase = 'b'; S.ins.extra = 0; fx('ok');
      toast('소변이 나오기 시작했어요 ✓ — 방광 안에 끝이 안정되도록 ' + EXTRA_LO + '~' + EXTRA_HI + 'cm 더 삽입하세요', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'stc-ins-mis') {
      if (id !== 'insert' || S.ins.phase !== 'mis') return;
      var ms = el.getAttribute('data-k');
      if (ms === 'replace') {
        S.ins.replaced = true; S.ins.phase = 'a'; S.ins.inserted = false; S.ins.misShown = true; S.ins.depth = 0; fx('waste');
        toast('오삽입 카테터를 즉시 빼서 폐기하고 새 카테터로 교체했어요 ✓ — 다시 삽입하세요', 'ok');
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (ms === 'push') { addErr('mis-push', '질 쪽으로 잘못 들어간 카테터를 더 밀면 요도 손상·감염 위험 — 즉시 빼서 폐기하고 새 카테터로 교체하세요', 'mis-push', 2); return; }
      addErr('mis-reuse', '오염된 카테터는 닦아도 재사용할 수 없어요 — 즉시 폐기하고 새 카테터로 교체하세요', 'mis-reuse', 2); return;
    }
    if (act === 'stc-ext-amt') {
      if (id !== 'insert' || S.ins.phase !== 'b') return;
      S.ins.extra = clamp(S.ins.extra + Number(el.getAttribute('data-k')), 0, EXTRA_MAX); fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'stc-ins-extra') {
      if (id !== 'insert' || S.ins.phase !== 'b') return;
      if (S.ins.extra < EXTRA_LO) { toast('추가 삽입이 부족해요 — ' + EXTRA_LO + '~' + EXTRA_HI + 'cm 더 삽입하세요', 'info'); return; }
      if (S.ins.extra > EXTRA_HI) { addErr('extra-over', '추가 삽입이 너무 깊어요 — ' + EXTRA_LO + '~' + EXTRA_HI + 'cm만 더 삽입하세요', 'ins-extra-over', 2); return; }
      S.ins.extraDone = true; S.ins.phase = 'c'; S.insertTime = stampText();
      completeStep('카테터 삽입 완료 — ' + (S.patient.sex === '여' ? '5~8cm' : '12~18cm') + ' 삽입 후 ' + S.ins.extra + 'cm 추가'); return;
    }
    /* ── 8/11 소변 배액·검체 채취 ── */
    if (act === 'stc-drn-clamp') {
      if (id !== 'drain' || !S.highVolCase) return;
      var dck = el.getAttribute('data-k');
      if (dck === 'keep') {
        addErr('highvol', '1,000mL 이상 급속 배액은 방광 감압 후 저혈압·어지럼·미주신경 반응 위험 — 카테터를 눌러 배액을 잠시 멈추고 활력징후를 확인하세요', 'highvol', 2);
        return;
      }
      if (S.drn.clamped) return;
      S.drn.clamped = true; fx('tap');
      toast('카테터를 눌러 배액을 잠시 멈추고 활력징후를 확인했어요 ✓ — 의사에게 보고하세요', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'stc-drn-spec') {
      if (id !== 'drain' || !S.specNeeded || !S.drn.done) return;
      var spk = el.getAttribute('data-k');
      if (spk === 'cup') { S.drn.spec = true; fx('swab'); toast('중간 소변을 무균 검체통에 채취했어요 ✓ — 검사·배양 의뢰', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
      addErr('spec-bowl', '곡반에 고인 소변은 오염됐을 수 있어요 — 중간에 흐르는 소변을 무균 검체통에 직접 채취하세요', 'spec-bowl', 2); return;
    }
    if (act === 'stc-drn-done') {
      if (id !== 'drain' || !drnReady()) return;
      completeStep('소변 ' + fmtVol(S.urineVol) + 'mL 배액 완료 — ' + S.urineLook + (S.specNeeded ? ' · 중간 소변 검체 채취' : '')); return;
    }
    /* ── 9/11 카테터 발침·건조 ── */
    if (act === 'stc-rem-go') {
      if (id !== 'remove' || S.rem.removed || S.rem.started) return;
      S.rem.started = true; S.rem.t = 0; fx('tap');
      toast('“숨을 내쉬세요” 호흡에 맞춰 천천히 회전하며 뺍니다…', 'info');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'stc-rem-pull') {
      if (id !== 'remove') return;
      addErr('rude-pull', '카테터를 세게 잡아당기면 요도 점막 손상·출혈 — 호흡에 맞춰 천천히 회전하며 빼세요', 'rude-pull', 2); return;
    }
    if (act === 'stc-rem-wipe') {
      if (id !== 'remove' || !S.rem.removed) return;
      S.rem.wiped = true; fx('swab');
      toast('마른 거즈로 요도구와 주위를 닦아 건조했어요 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'stc-rem-reuse') {
      if (id !== 'remove') return;
      addErr('rem-reuse', '사용한 소독솜으로 다시 닦으면 피부를 자극하고 오염돼요 — 새 마른 거즈로 닦아 건조하세요', 'rem-reuse', 2); return;
    }
    if (act === 'stc-rem-done') {
      if (id !== 'remove' || !remReady()) return;
      completeStep('카테터 발침·회음부 건조 완료'); return;
    }
    /* ── 10/11 원상복귀·측정·폐기물 ── */
    if (act === 'stc-aft-restore') {
      if (id !== 'aftercare') return;
      var ark = el.getAttribute('data-k');
      if (ark === 'ok') { S.aft.restored = true; fx('tap'); toast('공포·장갑 정리, 이불 덮기·호출벨 제공·커튼 열기 ✓', 'ok'); }
      else { addErr('no-restore', '이불 덮기·호출벨 제공·커튼 열기 등 원상복귀를 하지 않으면 프라이버시·안전 문제 — 원상복귀하세요', 'aft-no-restore', 2); }
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'stc-aft-measure') {
      if (id !== 'aftercare') return;
      if (!S.aft.restored) { toast('먼저 원상복귀(이불·호출벨·커튼)를 하세요', 'info'); return; }
      S.aft.measured = !S.aft.measured; fx('tap');
      if (S.aft.measured) toast('1회용 장갑 착용 후 소변기로 옮겨 소변량 ' + fmtVol(S.urineVol) + 'mL 측정 ✓', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'stc-final-hyg') { if (id !== 'aftercare') return; openHyg('final', 'gel'); return; }
    if (act === 'stc-open-record') { if (id !== 'aftercare' && id !== 'recordstep') return; fx('tap'); openRecord(); return; }
    if (act === 'stc-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'stc-rec-check') {
      var ci = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.stc-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci] = !S.record.checks[ci]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.stc-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'stc-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.stc-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.stc-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'stc-rec-submit') {
      var doneN = S.record.checks.filter(Boolean).length;
      if (doneN < recordChecks().length || !S.record.resp) return;
      finish(); return;
    }
  }

  function dropAt(uv, key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'openkit') {
      if (key !== 'drape') return;
      var inHip = uv.u >= 0.34 && uv.u <= 0.66 && uv.v >= 0.50 && uv.v <= 0.88;
      if (!inHip) { toast('방수포를 대상자 둔부 밑으로 끌어다 놓으세요', 'info'); return; }
      S.kit.drape = true; S.armed = null; fx('drop');
      toast('방수포를 둔부 밑에 깔았어요 ✓', 'ok');
      paintScene(); paintOverlay(); paintTray(); paintCta(); instRefresh();
      return;
    }
    if (id === 'cleanse') {
      if (key !== 'hole') return;
      var inPer = uv.u >= 0.38 && uv.u <= 0.64 && uv.v >= 0.46 && uv.v <= 0.84;
      if (!inPer) { toast('공포를 외음부(회음부) 위로 끌어다 놓으세요', 'info'); return; }
      S.cln.hole = true; S.armed = null; fx('drop');
      toast('공포(hole towel)로 외음부만 덮었어요 ✓', 'ok');
      paintScene(); paintOverlay(); paintTray(); paintCta(); instRefresh();
      return;
    }
    if (id === 'aftercare') {
      var w = S.aft.waste; if (w.sorted[key]) return;
      var inLeft = uv.u < 0.50 && uv.v > 0.12;
      var inRight = uv.u >= 0.50 && uv.u < 0.96 && uv.v > 0.12;
      if (!inLeft && !inRight) { toast('폐기물함 위로 끌어다 놓으세요', 'info'); return; }
      var expectLeft = (key === 'pack');
      if ((expectLeft && inLeft) || (!expectLeft && inRight)) {
        w.sorted[key] = true; S.armed = null; fx('waste');
        toast(toolName(key) + ' → ' + (inLeft ? '일반 폐기물함' : '의료폐기물 전용 용기') + ' ✓', 'ok');
        if (w.sorted.catheter && w.sorted.swab && w.sorted.pack) {
          w.done = true;
          toast('분리배출 완료 — 마무리 손위생 후 간호기록지를 작성하세요', 'ok');
        }
        paintOverlay(); paintTray(); paintCta(); instRefresh();
      } else {
        addErr('waste', expectLeft ? '세트 겉포장·종이 포장재는 일반 폐기물함에 버리세요' : (key === 'swab' ? '소독솜·마른 거즈는 체액 접촉 — 의료폐기물 전용 용기에 버리세요' : '도뇨관·멸균장갑은 체액 접촉 — 의료폐기물 전용 용기에 버리세요'), 'waste-' + key, 2);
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
    var hyAct = S._hygMode === 'final' ? S.hyg3 : S.hyg;
    var c = S.check, p = S.pos, k = S.kit, g = S.glv, cl = S.cln, ins = S.ins, d = S.drn, rm = S.rem, af = S.aft;
    return {
      engine: 'stcsim2', version: VERSION, id: 9, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, vitals: S.vitals, caseId: S.caseId, emr: S.emr, rxText: S.rxText, records: S.record.note,
      cathSize: S.cathSize, lubLo: S.lubLo, lubHi: S.lubHi, insLo: S.insLo, insHi: S.insHi,
      urineVol: S.urineVol, highVol: S.highVol, highVolCase: !!S.highVolCase, turbid: !!S.turbid, urineLook: S.urineLook,
      specNeeded: !!S.specNeeded, misIns: !!S.misIns, insertTime: S.insertTime || '',
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hyg.count > 0, count: S.hyg.count, open: hyAct.open, phase: hyAct.phase, step: hyAct.step, prog: hyAct.prog, moved: hyAct.moved || 0, need: hyAct.need || 0, method: hyAct.method || S.hyg.method || null, mode: S._hygMode || null },
      hyg3: { done: !!S.hyg3.done },
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { openQ: c.openQ, matched: Object.assign({}, c.matched), explained: !!c.explained, curtain: !!c.curtain, ready: checkReady() },
      pos: { posture: p.posture, cover: !!p.cover, curtain: !!S.check.curtain, ready: posReady() },
      kit: { drape: !!k.drape, opened: !!k.opened, flaps: k.flaps.slice(), poured: !!k.poured, ready: kitReady() },
      glv: { inner: !!g.inner, second: !!g.second, cat: g.cat, lub: g.lub, ready: glvReady() },
      cln: { hole: !!cl.hole, hold: !!cl.hold, stage: cl.stage, ready: clnReady() },
      ins: { relax: !!ins.relax, depth: ins.depth, phase: ins.phase, inserted: !!ins.inserted, extra: ins.extra, extraDone: !!ins.extraDone, misShown: !!ins.misShown, replaced: !!ins.replaced },
      drn: { t: Math.round((d.t || 0) * 100) / 100, vol: d.vol, draining: !!d.draining, done: !!d.done, clamped: !!d.clamped, hold: Math.round((d.hold || 0) * 100) / 100, holding: !!d.holding, reported: !!d.reported, spec: !!d.spec, ready: drnReady() },
      rem: { started: !!rm.started, t: Math.round((rm.t || 0) * 100) / 100, removed: !!rm.removed, wiped: !!rm.wiped, ready: remReady() },
      aft: { restored: !!af.restored, measured: !!af.measured, waste: { sorted: Object.assign({}, af.waste.sorted), done: !!af.waste.done } },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed,
      html: S.record.open ? 'record' : S._hygMode ? 'hyg' : S.done ? 'result' : null
    };
  }
  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygMode = null; S.emrOpen = false; S.armed = null; S.drag = null; S.complete = null;
    S.hyg = newHyg(); S.hyg3 = newHygDone();
    S.check = newCheck(); S.pos = newPos(); S.kit = newKit(); S.glv = newGlv(); S.cln = newCln(); S.ins = newIns(); S.drn = newDrn(); S.rem = newRem(); S.aft = newAft(); S.record = newRecord();
    S.held = false; S.holdReason = ''; S.insertTime = '';
    if (M && !M.guardArmed) { M.guardArmed = true; S._guardArmed = true; pushHistoryGuard(); }
    if (i === 0) { S.stepIdx = 0; S.phase = 'prep'; S.prep = { sel: [], selMap: {}, wrong: [] }; paintAll(); return; }
    if (S.prep.sel.length === 0) {
      S.items.forEach(function (it) { if (it.ok && S.prep.sel.length < 14) { S.prep.sel.push(it.i); S.prep.selMap[it.i] = true; } });
    }
    var female = S.patient.sex === '여';
    enterStep(i);
    if (i >= 1) { S.hyg.count = 1; }
    if (i >= 2) {
      S.hyg.count = 1; S.check = { openQ: 'open', matched: { name: true, reg: true }, explained: true, curtain: true };
    }
    if (i >= 3) { S.pos = { posture: female ? 'dorsal' : 'supine', cover: true }; }
    if (i >= 4) { S.kit = { drape: true, opened: true, flaps: ['far', 'left', 'right', 'near'], poured: true }; }
    if (i >= 5) { S.glv = { inner: true, second: true, cat: 'nelaton', lub: Math.round((S.lubLo + S.lubHi) / 2) }; }
    if (i >= 6) { S.cln = { hole: true, hold: true, stage: 3 }; }
    if (i >= 7) {
      S.ins = { relax: true, depth: S.insHi, phase: 'c', inserted: true, extra: 3, extraDone: true, misShown: true, replaced: !!S.misIns };
      if (!S.insertTime) S.insertTime = stampText();
    }
    if (i >= 8) { S.drn = { t: DRAIN_T, vol: S.urineVol, draining: false, done: true, clamped: !!S.highVolCase, hold: 0, holding: false, reported: !!S.highVolCase, spec: !!S.specNeeded }; }
    if (i >= 9) { S.rem = { started: false, t: REMOVE_T, removed: true, wiped: true }; }
    if (i >= 10) { S.aft = { restored: true, measured: true, waste: { sorted: { catheter: true, swab: true, pack: true }, done: true } }; S.hyg3.done = true; }
    paintAll();
  }

  window.NS_STCSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 9; } catch (e) { return true; }
    },
    active: function () { return !!M && !M.dead; },
    mount: mount, unmount: unmount,
    debugInfo: debugInfo, jump: jump,
    api: {
      state: function () { return S; },
      open: function (mode) { openHyg(mode || 'main', 'gel'); },
      finishToRecord: function () {
        if (!S || S.done) return;
        var female = S.patient.sex === '여';
        S.hyg.count = Math.max(1, S.hyg.count);
        S.check = { openQ: 'open', matched: { name: true, reg: true }, explained: true, curtain: true };
        S.pos = { posture: female ? 'dorsal' : 'supine', cover: true };
        S.kit = { drape: true, opened: true, flaps: ['far', 'left', 'right', 'near'], poured: true };
        S.glv = { inner: true, second: true, cat: 'nelaton', lub: Math.round((S.lubLo + S.lubHi) / 2) };
        S.cln = { hole: true, hold: true, stage: 3 };
        S.ins = { relax: true, depth: S.insHi, phase: 'c', inserted: true, extra: 3, extraDone: true, misShown: true, replaced: !!S.misIns };
        if (!S.insertTime) S.insertTime = stampText();
        S.drn = { t: DRAIN_T, vol: S.urineVol, draining: false, done: true, clamped: !!S.highVolCase, hold: REPORT_HOLD, holding: false, reported: !!S.highVolCase, spec: !!S.specNeeded };
        S.rem = { started: false, t: REMOVE_T, removed: true, wiped: true };
        S.aft = { restored: true, measured: true, waste: { sorted: { catheter: true, swab: true, pack: true }, done: true } };
        S.hyg3.done = true;
        S.record = newRecord();
        S.complete = null; S.armed = null; S.drag = null;
        S.stepIdx = 10;
        paintAll();
        openRecord();
      }
    }
  };
})();
