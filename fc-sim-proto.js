/* ═══════════════════════════════════════════════════════════════════════════
   Rnloom v2.59.0 — 10번 유치도뇨 「2D 벡터 황금 엔진」(NS_FCSIM)
   ─ 01~09번 황금 모듈과 동일한 화풍·HUD·11단계 흐름·페이싱·NS_SFX 연동.
   ─ v2.59.0 본 실습 2~10단계 전면 직접 조작형(핫스팟·드래그·드롭존·홀드·문지름·슬라이더)
   ─ 1) 물품 준비(카트 — 생리식염수 주사기·넬라톤 카테터·지용성 바셀린·비멸균 일반장갑·투약카드 함정)
      → 2) 손위생(파란 원 6단계) + 대상자 확인(개방형 질문·팔찌↔처방지 대조) + 설명 + 커튼(프라이버시)
      → 3) 체위 취하기(여성 배횡와위 무릎 굽혀 벌리기 / 남성 앙와위) + 노출 최소화
      → 4) 방수포·멸균 세트 무균 개봉(먼 쪽→양옆→내 몸 쪽) + 소독액 + 풍선 팽창 사전 점검(증류수 10mL 주입→확인→흡인)
      → 5) 멸균장갑 + 양방향 Foley 카테터(여 14~16Fr·남 16~18Fr) + 수용성 윤활 끝단 5cm + 출구 겸자 잠금 + 소변주머니 폐쇄배액 연결
      → 6) 공포(hole towel) 덮기 + 비우세손 벌려 고정 + 대음순→소음순→요도 위→아래 소독(솜 1회씩 교체)
      → 7) Foley 카테터 삽입(여 5~8cm/남 12~18cm · 소변 확인 후 2~4cm 추가 · 질 오삽입 시 폐기·교체)
      → 8) 멸균증류수 10mL 풍선 팽창 + 살짝 당겨 고정 확인(생리식염수/공기 −2 · 팽창 시 통증 → 즉시 흡인·더 삽입)
      → 9) 피부 고정(여 대퇴/남 하복부 · 여유 루프) + 소변주머니 침대 프레임(방광보다 낮게) 고정 + 소변 배액량·색 확인
      → 10) 원상복귀·폐기물 분리배출·마무리 손위생
      → 11) 간호기록지(주호소 c.c·삽입 시각·Foley Fr·풍선 증류수 10mL·소변량/색·고정 부위·대상자 반응·scrollTop 보존) → 성적표
   ─ 모든 선택자 .fc-root 하위 스코프 격리 · html[data-fcsim]은 마운트 중에만 존재
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var VERSION = '2.59.0';

  /* v2.59.0 — 전 술기 공용 효과음(NS_SFX) 래퍼: 미지원/차단 환경에서도 조용히 무시 */
  function fx(name, opts) { try { if (window.NS_SFX && window.NS_SFX.play) window.NS_SFX.play(name, opts); } catch (e) {} }

  function sfxBtn() { try { return window.NS_SFX && window.NS_SFX.buttonHTML ? window.NS_SFX.buttonHTML() : ''; } catch (e) { return ''; } }

  var FW = 990, FH = 605;

  var COUNTDOWN_DUR = 3.0;

  var DRAIN_T = 2.6;               /* 소변주머니 배액(압축) */

  var LUB_LO = 4, LUB_HI = 6, LUB_MAX = 10;   /* 수용성 윤활제 도포 길이(cm) — 카테터 끝단 5cm */

  var INS_MAX = 24;                /* 삽입 깊이 슬라이더 최대(cm) */

  var EXTRA_MAX = 6;               /* 소변 확인 후 추가 삽입 최대(cm) */

  var EXTRA_LO = 2, EXTRA_HI = 4;  /* 소변 확인 후 2~4cm 추가 삽입 */

  var BALLOON_ML = 10;             /* 풍선 팽창 멸균증류수 10mL */

  var OUT = '#3d5666', OUT2 = '#2c4658';
  var KNEE_MAX = 90;                /* 무릎 굽힘 각도 슬라이더 최대(°) */
  var BAL_MAX = 20;                 /* 풍선 주입량 슬라이더 최대(mL) */
  var BAL_LO = 10, BAL_HI = 10;     /* 처방 용량 = 멸균증류수 10mL */
  var HOLD_NEED = { checkExplain: 0.9, glvFirst: 0.6, glvSecond: 0.6, flapFar: 0.45, flapLeft: 0.45, flapRight: 0.45, flapNear: 0.45, preIn: 0.6, preOut: 0.6, glvClamp: 0.6, clnHold: 0.8, insRelax: 0.9, balInject: 0.8, balPainFix: 0.8, balPull: 0.8, ancLoop: 0.6, ancClamp: 0.6, aftRestore: 0.8 };
  var HOLD_FAIL_MSG = { checkExplain: '0.9초 이상 누르고 있어야 설명이 완료돼요', glvFirst: '0.6초 이상 누르고 있어야 첫 장갑이 착용돼요', glvSecond: '0.6초 이상 누르고 있어야 두 번째 장갑이 착용돼요', flapFar: '0.45초 이상 누르고 있어야 날개가 열려요', flapLeft: '0.45초 이상 누르고 있어야 날개가 열려요', flapRight: '0.45초 이상 누르고 있어야 날개가 열려요', flapNear: '0.45초 이상 누르고 있어야 날개가 열려요', preIn: '0.6초 이상 누르고 있어야 주입·팽창 확인이 돼요', preOut: '0.6초 이상 누르고 있어야 다시 흡인이 돼요', glvClamp: '0.6초 이상 누르고 있어야 겸자가 잠겨요', clnHold: '0.8초 이상 누르고 있어야 벌려 고정돼요', insRelax: '0.9초 이상 누르고 있어야 이완 안내가 완료돼요', balInject: '0.8초 이상 누르고 있어야 풍선이 팽창해요', balPainFix: '0.8초 이상 누르고 있어야 흡인·재삽입이 돼요', balPull: '0.8초 이상 누르고 있어야 고정 확인이 돼요', ancLoop: '0.6초 이상 누르고 있어야 여유 루프 고정이 돼요', ancClamp: '0.6초 이상 누르고 있어야 겸자가 제거돼요', aftRestore: '0.8초 이상 누르고 있어야 원상복귀가 완료돼요' };
  var HOLD_LOCK_MSG = { checkExplain: '이미 설명을 마쳤어요', glvFirst: '이미 착용했어요', glvSecond: '먼저 첫 장갑을 착용하세요', preIn: '먼저 멸균증류수 주사기를 풍선 주입구로 끌어다 놓으세요', preOut: '먼저 주입해 팽창을 확인하세요', glvClamp: '먼저 두 번째 장갑까지 착용하세요', clnHold: '먼저 공포(hole towel)로 외음부를 덮으세요', insRelax: '지금은 이완 안내를 할 수 없어요', balInject: '먼저 멸균증류수 주사기를 풍선 주입구로 끌어다 놓으세요', balPainFix: '지금은 흡인·재삽입을 할 수 없어요', balPull: '먼저 풍선을 팽창하세요', ancLoop: '먼저 반창고로 고정 부위를 고정하세요', ancClamp: '먼저 여유 루프로 느슨하게 고정하세요', aftRestore: '이미 원상복귀했어요' };
  var SCRUB_NEED = 60, SCRUB_UP_TOL = 18;
  /* v2.59.0 — 배경 일러스트(stc_drape_prep / fc_foley_kit / stc_model_insert / fc_balloon_inset / fc_drain_bag / waste_scene) 실측 좌표에 재정렬
     · 회음부 소독 구역: 이불 위 회음부 자리(환자 손·간호사 장갑을 가리지 않게) cx 528
     · 풍선 주입구: fc_balloon_inset 의 Y 허브 바로 오른쪽(주입구 끝단) / 대퇴·하복부·침대 틀·난간·바닥: fc_drain_bag 실측
     · 소독액 종지: fc_foley_kit 의 베타딘 솜 볼(430,184) / 카테터 선택·풍선 주입구(사전 점검): Foley Y 허브(470,378)
     · 방수포 칸: fc_foley_kit 파란 매트 오른쪽 아래(855,505) / 소변량 측정: waste_scene 바닥 가운데(430,520) */
  var SCRUB_F = [{ cx: 532, cy: 430, rx: 70, ry: 88 }, { cx: 532, cy: 436, rx: 58, ry: 72 }, { cx: 532, cy: 442, rx: 48, ry: 56 }];
  var SCRUB_M = [{ cx: 532, cy: 430, rx: 70, ry: 88 }, { cx: 532, cy: 436, rx: 58, ry: 72 }, { cx: 532, cy: 442, rx: 48, ry: 56 }];
  var ZS = {
    zr: 58,
    cur: [920, 118],
    check: { name: [790, 112], reg: [790, 248], band: [510, 470], ask: [535, 150], trap: [660, 505] },
    pos: { pat: [530, 440], blanket: [700, 520] },
    kit: { drapeZ: [855, 505], set: [400, 335], far: [520, 62], left: [392, 95], right: [800, 430], near: [430, 505], cup: [430, 184], port: [468, 378] },
    glv: { zone: [470, 378], bag: [800, 200], nel: [440, 70], fol: [430, 505], c18: [840, 420] },
    cln: { fresh: [672, 515], used: [795, 476] },
    ins: { zone: [610, 380], item: [850, 480] },
    bal: { port: [300, 445], dw: [880, 130], ns: [885, 285], air: [885, 445] },
    anc: { tape: [900, 250], zabd: [378, 296], zthigh: [482, 334], bag: [900, 250], bframe: [445, 485], brail: [530, 382], bhigh: [625, 275], bfloor: [340, 550] },
    aft: { zone: [430, 520], item: [610, 520] }
  };

  var STEPS = [
    { id: 'prep', tag: '물품 준비' },
    { id: 'check', tag: '손위생·대상자 확인·설명·프라이버시' },
    { id: 'position', tag: '체위 취하기·노출 최소화' },
    { id: 'openkit', tag: '방수포·멸균 세트 개봉' },
    { id: 'gloves', tag: '멸균장갑·카테터 윤활' },
    { id: 'cleanse', tag: '공포 덮기·회음부 소독' },
    { id: 'insert', tag: 'Foley 카테터 삽입' },
    { id: 'balloon', tag: '풍선 팽창·고정 확인' },
    { id: 'anchor', tag: '피부 고정·소변주머니' },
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

  /* OSCE 10번 랜덤 케이스 분기 매핑 — 템플릿 id 앞부분으로 판정 (사이트 data-2.js·osce-data.js 표준) */
  var MISINS = { 'indwelling-postpartum': 1, 'indwelling-female-uti': 1 };   /* 여성 질 오삽입 → 즉시 폐기·새 카테터 교체 */

  var PAIN = { 'indwelling-prostate': 1 };                                     /* 팽창 시 통증 → 즉시 흡인·더 삽입 후 재주입 */

  var OLIGO = { 'indwelling-icu-elderly': 15 };                                /* 소변 15mL — 적은 양, 시간당 소변량 확인·보고 */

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

  var PREP_REQ = ['유치도뇨 세트', 'Foley 카테터', '증류수 10mL 주사기', '폐쇄배액 소변주머니', '멸균장갑', '소독솜', '소독액(베타딘)', '수용성 윤활제', '공포(hole towel)', '방수포', '반창고(고정용)', '곡반', '손소독제', '간호기록지'];

  var PREP_TRAPS = [
    ['생리식염수 주사기', '생리식염수는 풍선 안에서 결정화돼 제거가 어려워요 — 풍선 팽창은 멸균증류수 10mL로! (결정화 위험 −2)'],
    ['단순도뇨 넬라톤 카테터', '넬라톤은 풍선 없는 일회용 단순도뇨관 — 유치도뇨는 양방향 풍선이 달린 Foley 카테터를 씁니다'],
    ['지용성 바셀린', '지용성 바셀린은 물에 씻기지 않아 요도·방광을 자극하고 감염 위험을 높여요 — 수용성 윤활제를 쓰세요'],
    ['비멸균 일반장갑', '일반(비멸균) 장갑은 무균술을 깨뜨려요 — 멸균장갑을 사용하세요'],
    ['투약카드', '불필요한 물품: 투약카드 — 유치도뇨에는 처방지·대상자 팔찌를 확인합니다']
  ];

  var PREP_SLOTS = [
    [0.292, 0.225], [0.365, 0.225], [0.438, 0.225], [0.511, 0.225], [0.584, 0.225], [0.657, 0.225], [0.730, 0.225],
    [0.292, 0.660], [0.365, 0.660], [0.438, 0.660], [0.511, 0.660], [0.584, 0.660], [0.657, 0.660], [0.730, 0.660]
  ];

  /* ── SVG 아이콘 (48×48, 통일 외곽선 · 일러스트는 assets/vs·fc 재사용) ── */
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
      case 'tape': return '<svg viewBox="0 0 48 48"><rect x="7" y="16" width="34" height="16" rx="4" ' + f('#fff3d6') + o + '/><path d="M15 20 v8 M22 20 v8 M29 20 v8" stroke="#c9a45c" stroke-width="1.8" stroke-linecap="round"/><path d="M7 24 h34" stroke="#c9a45c" stroke-width="1.4" stroke-dasharray="2 3"/></svg>';
      case 'nssyr': return '<svg viewBox="0 0 48 48"><path d="M9 39 L15 33" ' + o + '/><rect x="13" y="17" width="22" height="12" rx="2.4" transform="rotate(-45 24 24)" ' + f('#e6f7ee') + o + '/><path d="M17 20 l14 10 M40 8 l-5 5" ' + o + '/><path d="M36 12 l6 6" ' + o + '/><circle cx="24" cy="24" r="2" fill="#4fae7f"/><circle cx="28" cy="21" r="1.4" fill="#4fae7f"/><circle cx="21" cy="27" r="1.4" fill="#4fae7f"/></svg>';
      case 'box': default: return '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="26" rx="5" ' + f('#eef5fb') + o + '/><path d="M16 20 h16 M16 26 h10" stroke="#7fa3c2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
  }

  function kindOf(name) {
    var n = String(name || '');
    if (/유치도뇨\s*세트|도뇨\s*세트/.test(n)) return 'dset';
    if (/생리식염수/.test(n)) return 'nssyr';
    if (/Foley|유치도뇨관/i.test(n)) return 'foley';
    if (/넬라톤|단순도뇨관/.test(n)) return 'nelaton';
    if (/증류수|주사기/.test(n)) return 'syringe';
    if (/소변주머니|소변수집|소변백|폐쇄배액/.test(n)) return 'urinebag';
    if (/반창고|테이프/.test(n)) return 'tape';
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
    var p = { name: '김OO', sex: '여', age: 40, regNo: '20261210', birth: '1986-05-14', room: '비뇨기과 3병동 305호',
              dx: '요정체', allergy: '없음', cc: '소변이 시원하게 안 나오고 아랫배가 빵빵해요…' };
    var m = /^([가-힣A-Za-z]{1,6})\s*\(([남여])\s*\/\s*(\d+)\)/.exec(t);
    if (m) {
      p.name = m[1]; p.sex = m[2]; p.age = Number(m[3]);
      p.birth = (2026 - p.age) + '-05-14';
      var rest = t.slice(m[0].length).replace(/^[\s·.]+/, '');
      var di = rest.indexOf('.');
      var dxGuess = (di >= 0 ? rest.slice(di + 1) : rest).replace(/^[\s·.]+/, '').split('.')[0].trim();
      if (dxGuess && !/유치도뇨|Foley|소변|도뇨|배출|측정/i.test(dxGuess)) p.dx = dxGuess;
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
    if (!ord) ord = '유치도뇨관(Foley 2-way) 삽입·고정 후 소변량 측정';
    return '유치도뇨 · ' + ord;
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

  function newCheck() { return { openQ: '', trapClosed: false, matched: { name: false, reg: false }, explained: false, curtain: false }; }

  function newPos() { return { knee: 0, cover: false }; }

  function newKit() { return { drape: false, opened: false, flaps: [], poured: false, pre: { liq: '', injected: false, withdrawn: false } }; }

  function newGlv() { return { inner: false, second: false, cat: '', lub: 0, clamp: false, bag: '' }; }

  function newCln() { return { hole: false, hold: false, stage: 0, swabOnZone: false, usedOnStage: false, scrub: 0, up: 0 }; }

  function newIns() { return { relax: false, depth: 0, phase: 'a', inserted: false, extra: 0, extraDone: false, misShown: false, replaced: false }; }

  function newBal() { return { syringe: '', ml: 0, injected: false, painShown: false, painFixed: false, pulled: false, done: false }; }

  function newAnc() { return { site: '', loop: '', clampOff: false, pos: '', draining: false, t: 0, vol: 0, done: false }; }

  function newAft() { return { restored: false, measured: false, waste: { sorted: { gloves: false, swab: false, pack: false }, done: false } }; }

  function newRecord() { return { open: false, checks: nine(false), resp: '', note: '', submitted: false }; }

  function recordChecks() {
    var female = !S || S.patient.sex === '여';
    var lo = S ? S.insLo : (female ? 5 : 12), hi = S ? S.insHi : (female ? 8 : 18);
    return [
      '수행 전 물과 비누로 손위생을 실시하고 처방·필요 물품을 준비했다',
      '대상자에게 개방형으로 이름을 확인하고 입원팔찌와 처방지를 대조했으며 목적·절차를 설명하고 커튼으로 프라이버시를 보호했다',
      '배횡와위(남성은 앙와위)로 체위를 취하고 윗이불을 접어 회음부만 최소로 노출했다',
      '둔부 밑에 방수포를 깔고 멸균 유치도뇨 세트를 먼 쪽 날개부터 무균적으로 개봉해 종지에 소독액을 부었다',
      '풍선에 멸균증류수 10mL를 주입해 팽창을 확인한 뒤 다시 주사기로 빼내고 소변 출구를 겸자로 잠갔다',
      '멸균장갑을 무균적으로 착용하고 양방향 Foley 카테터(' + (S ? S.cathSize : (female ? '14~16Fr' : '16~18Fr')) + ') 끝단 5cm에 수용성 윤활제를 발라 소변주머니를 폐쇄배액으로 연결했다',
      '공포를 덮고 비우세손으로 벌린 채 대음순→소음순→요도 순으로 위에서 아래로 소독솜을 1회씩 교체하며 닦았다',
      '요도로 ' + lo + '~' + hi + 'cm 삽입하고 소변이 나온 뒤 2~4cm 더 삽입한 후 멸균증류수 10mL로 풍선을 팽창해 고정을 확인했다',
      '카테터를 ' + (female ? '대퇴' : '하복부') + '에 여유 루프로 고정하고 소변주머니를 침대 프레임(방광보다 낮은 위치)에 걸어 소변량·색을 확인한 뒤 원상복귀·폐기물 분리배출·마무리 손위생 후 기록했다'
    ];
  }

  function buildState(boot, bridge) {
    var rxText = (boot && boot.rxText) || '김OO(여/40) 요정체. 유치도뇨관(Foley 14~16Fr, 2-way) 삽입·고정 후 소변량을 측정하세요.';
    var pt = parsePatient(rxText, boot);
    var v = parseVitals(boot);
    var caseId = '';
    try { caseId = String((boot && boot.osceCase && boot.osceCase.id) || '').split('|')[0]; } catch (e) {}
    var female = pt.sex === '여';
    var peds = (caseId === 'indwelling-peds') || pt.age <= 12;
    var cathSize = peds ? '8~10Fr' : (female ? '14~16Fr' : '16~18Fr');
    var tail = Math.abs(Number(String(pt.regNo).slice(-2)) || 9) % 5;
    var oligo = OLIGO[caseId] || 0;
    var urineVol = oligo || (peds ? 45 + tail * 5 : 320 + tail * 50);
    var turbid = (caseId === 'indwelling-female-uti');
    var emr = (boot && boot.osceCase && boot.osceCase.emr) || null;
    var st = {
      id: 10, name: '10 유치도뇨', isOsce: !!(boot && boot.isOsce),
      startAt: Date.now(), limitSec: 720, phase: 'prep', stepIdx: 0,
      score: 100, deductions: [], stepPts: STEPS.map(function () { return 100; }), stepLog: STEPS.map(function () { return { ok: true, pts: 100 }; }),
      patient: pt, rxText: rxText, vitals: v, emr: emr,
      caseId: caseId,
      cathSize: cathSize, peds: peds,
      insLo: female ? 5 : (peds ? 8 : 12), insHi: female ? 8 : (peds ? 12 : 18),
      lubLo: LUB_LO, lubHi: LUB_HI, balloonMl: BALLOON_ML,
      urineVol: urineVol, oligoCase: oligo > 0,
      turbid: turbid, urineLook: turbid ? '혼탁한 담황색 · 악취' : '맑은 호박색',
      misIns: !!MISINS[caseId] && female, painCase: !!PAIN[caseId],
      anchorSite: female ? '대퇴' : '하복부',
      kneeLo: female ? 45 : 0, kneeHi: female ? 70 : 10,
      insertTime: '',
      items: buildItems(),
      prep: { sel: [], selMap: {}, wrong: [] },
      emrOpen: false,
      hyg: newHyg(), hyg3: newHygDone(),
      check: newCheck(), pos: newPos(), kit: newKit(), glv: newGlv(), cln: newCln(), ins: newIns(), bal: newBal(), anc: newAnc(), aft: newAft(),
      record: newRecord(),
      armed: null, drag: null, done: false, result: null, lastStepAt: Date.now(), _once: {}, hold: null, holdP: {},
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
    var d = document.createElement('div'); d.className = 'fc-toast ' + (kind || ''); d.textContent = text;
    var outs = M.refs.toasts.querySelectorAll('.fc-toast.out');
    for (var oi = 0; oi < outs.length; oi++) { if (outs[oi].parentNode) outs[oi].parentNode.removeChild(outs[oi]); }
    M.refs.toasts.appendChild(d);
    while (M.refs.toasts.children.length > 2) M.refs.toasts.removeChild(M.refs.toasts.firstChild);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 300); }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════════

     씬 빌더 (assets/fc/*.webp + assets/iv·vs 재사용)
     ═══════════════════════════════════════════════════════════════ */
  function fcimg(href, x, y, w, h, fit) {
    return '<image href="assets/fc/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"' + (fit ? ' preserveAspectRatio="xMidYMid meet"' : ' preserveAspectRatio="none"') + '/>';
  }

  function stcimg(href, x, y, w, h, fit) {
    return '<image href="assets/stc/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"' + (fit ? ' preserveAspectRatio="xMidYMid meet"' : ' preserveAspectRatio="none"') + '/>';
  }

  function vsimg(href, x, y, w, h) {
    return '<image href="assets/vs/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }

  function ivimg(href, x, y, w, h) {
    return '<image href="assets/iv/' + href + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" preserveAspectRatio="none"/>';
  }

  function fcSceneImg(file) {
    return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + fcimg(file, 0, 0, 990, 605);
  }

  function svgDefs() {
    return '<defs>' +
      '<linearGradient id="fcUrineG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d67a"/><stop offset="1" stop-color="#d9a73c"/></linearGradient>' +
      '</defs>';
  }

  function cartScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('cart_scene.webp', 0, 0, 990, 605); }

  function drapeScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + stcimg('stc_drape_prep.webp', 0, 0, 990, 605); }

  function kitScene() { return fcSceneImg('fc_foley_kit.webp'); }

  function modelScene() { return '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + stcimg('stc_model_insert.webp', 0, 0, 990, 605); }

  function balloonScene() { return fcSceneImg('fc_balloon_inset.webp'); }

  function anchorScene() { return fcSceneImg('fc_drain_bag.webp'); }

  function thighScene() { return fcSceneImg('fc_anchor_thigh.webp'); }

  function wasteScene() {
    var h = '<rect x="0" y="0" width="990" height="605" fill="#eef7f4"/>' + ivimg('waste_scene.webp', 0, 0, 990, 605);
    h += '<text x="305" y="550" text-anchor="middle" font-size="16" font-weight="800" fill="#7a5a0d">일반 폐기물함</text>' +
         '<text x="305" y="570" text-anchor="middle" font-size="12" font-weight="700" fill="#8f6b12">세트 겉포장·주사기 포장</text>';
    h += '<text x="682" y="550" text-anchor="middle" font-size="16" font-weight="800" fill="#8c2a2a">의료폐기물 전용 용기</text>' +
         '<text x="682" y="570" text-anchor="middle" font-size="12" font-weight="700" fill="#a84848">소독솜·거즈·벗은 멸균장갑(체액 접촉)</text>';
    return h;
  }

  /* ═══════════════════════════════════════════════════════════════
     루트 HTML · 마운트 · 레이아웃
     ═══════════════════════════════════════════════════════════════ */
  function rootHTML() {
    var HOME_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z"/></svg>';
    var CHART_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#1c3f5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5 h6 v3 h-6 z"/><path d="M8.5 11 h7 M8.5 14.5 h7 M8.5 18 h4"/></svg>';
    return '<div class="fc-root" id="fc-root">' +
      '<header class="fc-top">' +
        '<button type="button" class="fc-home" data-act="fc-home" aria-label="술기 목록으로">' + HOME_IC + '</button>' +
        '<div class="fc-ttl"><small>핵심기본간호술 4.1판 · 평가항목 10</small><b>유치도뇨 · 폐쇄배액</b></div>' +
        '<div class="fc-hudsp"></div>' +
        '<div class="fc-hudright">' +
          '<button type="button" class="fc-pill" id="fc-hyg-soap" data-act="fc-hyg" data-m="soap"><span class="ic"><svg viewBox="0 0 48 48"><path d="M12 20 h24 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4 z" fill="#fff" stroke="#3d5666" stroke-width="2.6"/><path d="M16 20 c0 -8 6 -12 16 -10 c2 4 0 8 -4 10" fill="#bfe6f6" stroke="#3d5666" stroke-width="2.4" stroke-linecap="round"/><path d="M22 10 c-2 4 -1 7 2 10" stroke="#5ea8e8" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></span><span><b>물과 비누</b><small>손위생</small></span></button>' +
          '<button type="button" class="fc-pill" id="fc-hyg-gel" data-act="fc-hyg" data-m="gel"><span class="ic">' + ic('gelbottle') + '</span><span><b>손소독제</b><small>펌프</small></span></button>' +
          '<div class="fc-clock">⏱ <span id="fc-elapsed">00:00</span><em>/ 10:00</em></div>' +
          '<div class="fc-score" id="fc-score">100<small>점</small><em id="fc-delta"></em></div>' +
          sfxBtn() +
          '<button type="button" class="fc-chartbtn" data-act="fc-emr" aria-label="EMR 전자 의무기록 열기">' + CHART_IC + '</button>' +
        '</div>' +
      '</header>' +
      '<div class="fc-stepbar"><b id="fc-steplabel">1/11 물품 준비</b><button type="button" class="fc-rxchip" id="fc-rxchip" aria-label="현재 처방"></button><div class="fc-prog" id="fc-prog"></div></div>' +
      '<div class="fc-inst"><span class="tri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 19 L12 5 L19 19"/></svg></span><p id="fc-inst-tx"></p><div class="fc-ctawrap" id="fc-cta"></div></div>' +
      '<div class="fc-body">' +
        '<main class="fc-stage" id="fc-stage">' +
          '<div class="fc-frame" id="fc-frame">' +
            '<svg class="fc-svg" id="fc-svg" viewBox="0 0 990 605" preserveAspectRatio="xMidYMid meet"></svg>' +
            '<div class="fc-ov" id="fc-ov"></div>' +
          '</div>' +
          '<div class="fc-toasts" id="fc-toasts"></div>' +
        '</main>' +
        '<aside class="fc-tray" id="fc-tray">' +
          '<div class="fc-tray-hd"><b><svg viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9 h9 l3 -5 h12"/><path d="M2 15 h24"/></svg><span id="fc-traytitle">필요한 물품</span></b><small id="fc-traysub">눌러서 선택하거나 무대로 끌어다 놓으세요</small></div>' +
          '<div class="fc-tray-list" id="fc-tray-list"></div>' +
          '<div class="fc-tray-ind" id="fc-tray-ind"></div>' +
        '</aside>' +
      '</div>' +
      '<div id="fc-fx"></div>' +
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
      if (h > 0) M.root.style.setProperty('--fc-vh', h + 'px');
      M.root.style.setProperty('--fc-vt', t + 'px');
    } catch (e) {}
  }

  function mount(host, bridge) {
    if (!host || !bridge) return;
    if (M) unmount(true);
    M = { host: host, bridge: bridge, root: null, refs: {}, raf: null, dead: false, last: 0, lastClock: -1, ghost: null, resumed: false, guardArmed: false, exitAsk: false, leaving: false };
    host.innerHTML = rootHTML();
    M.root = host.querySelector('#fc-root');
    M.refs = {
      root: M.root, elapsed: host.querySelector('#fc-elapsed'), score: host.querySelector('#fc-score'), delta: host.querySelector('#fc-delta'),
      hygSoap: host.querySelector('#fc-hyg-soap'), hygGel: host.querySelector('#fc-hyg-gel'),
      steplabel: host.querySelector('#fc-steplabel'), prog: host.querySelector('#fc-prog'), instTx: host.querySelector('#fc-inst-tx'),
      stage: host.querySelector('#fc-stage'), frame: host.querySelector('#fc-frame'), svg: host.querySelector('#fc-svg'), ov: host.querySelector('#fc-ov'),
      cta: host.querySelector('#fc-cta'), toasts: host.querySelector('#fc-toasts'), tray: host.querySelector('#fc-tray'), trayList: host.querySelector('#fc-tray-list'),
      trayInd: host.querySelector('#fc-tray-ind'), trayTitle: host.querySelector('#fc-traytitle'), traySub: host.querySelector('#fc-traysub'), fx: host.querySelector('#fc-fx'),
      rxchip: host.querySelector('#fc-rxchip')
    };
    if (isFloatingBarEnv()) M.root.classList.add('fc-floater');
    var isOsceNow = !!(bridge.isOsce && bridge.isOsce());
    var sessionKey = '10fc|' + (isOsceNow ? 'osce' : 'practice');
    if (window.__FC2_SESSION && window.__FC2_SESSION.key === sessionKey && window.__FC2_SESSION.S && !window.__FC2_SESSION.S.done) {
      S = window.__FC2_SESSION.S; M.resumed = true;
    } else {
      var boot = bridge.boot(10);
      if (!boot) { host.innerHTML = '<div style="padding:24px;font:600 14px sans-serif">술기 정보를 불러오지 못했어요.</div>'; M.dead = true; return; }
      S = buildState(boot, bridge);
      S._once = {};
      window.__FC2_SESSION = { key: sessionKey, S: S };
      M.resumed = false;
    }
    if (!S._once) S._once = {};
    try { ['fc_foley_kit.webp', 'fc_balloon_inset.webp', 'fc_drain_bag.webp', 'fc_anchor_thigh.webp'].forEach(function (f) { var im = new Image(); im.src = 'assets/fc/' + f; }); ['stc_drape_prep.webp', 'stc_model_insert.webp'].forEach(function (f) { var im2 = new Image(); im2.src = 'assets/stc/' + f; }); } catch (ePre) {}
    document.documentElement.setAttribute('data-sim2d', '1');
    document.documentElement.setAttribute('data-fcsim', '1');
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
    document.documentElement.removeAttribute('data-fcsim');
    M = null;
    if (!keepSession) { window.__FC2_SESSION = null; S = null; }
  }

  function pushHistoryGuard() {
    if (!M || !window.history || !history.pushState) return;
    try { history.pushState({ fcsimGuard: 1, at: Date.now() }, '', location.href); M._guardPushed = true; } catch (e) {}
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
    try { window.__FC2_SESSION = null; } catch (eS) {}
    try { document.documentElement.removeAttribute('data-fcsim'); document.documentElement.removeAttribute('data-sim2d'); } catch (eA) {}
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
        if (!document.getElementById('fc-root') && document.documentElement.dataset.view !== 'home' && window.NS_APP && typeof window.NS_APP.goHome === 'function') window.NS_APP.goHome();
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
    M.root.style.setProperty('--fc-fw', w + 'px');
    M.root.style.setProperty('--fc-fl', fl + 'px');
    M.root.style.setProperty('--fc-ft', ft + 'px');
    M.root.style.setProperty('--fc-fh', h + 'px');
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
    sc.className = 'fc-score' + (S.score < 60 ? ' low' : S.score < 80 ? ' mid' : '');
    sc.innerHTML = S.score + '<small>점</small><em id="fc-delta"></em>';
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
    var rc = M.refs.rxchip || document.getElementById('fc-rxchip');
    if (rc && S) {
      rc.innerHTML = '처방 · <i class="tp tp-fc">FC</i><span class="tx">' + esc(rxSummary()) + ' · ' + esc(S.patient.room) + '</span>';
      rc.setAttribute('data-mode', 'fc');
    }
    var h = '';
    for (var k = 0; k < 11; k++) h += '<i class="' + (k < i ? 'done' : k === i ? 'now' : '') + '"></i>';
    M.refs.prog.innerHTML = h;
  }

  function curInstruction() {
    var i = curStepIdx(), step = STEPS[i].id;
    if (step === 'prep') {
      var okN = S.items.filter(function (x) { return x.ok; }).length;
      return '처방(' + rxSummary() + ')을 확인하세요 — 필요 물품 ' + okN + '개를 눌러 카트에 담으세요. 생리식염수 주사기·넬라톤 카테터·지용성 바셀린·비멸균 일반장갑·투약카드는 함정 −2!';
    }
    if (step === 'check') {
      var ch = S.check;
      if (S.hyg.count < 1) return '먼저 손위생을 수행하세요 — 상단 [손소독제] 또는 [물과 비누]를 누르세요(파란 원 6단계 문지름).';
      if (ch.openQ !== 'open') return '대상자에게 개방형으로 이름을 질문하세요 — 무대의 💬 [성함 질문] 핫스팟을 누르세요 (폐쇄형 질문은 −2)';
      var m = ['name', 'reg'].filter(function (k) { return ch.matched[k]; }).length;
      if (m < 2) return '입원팔찌를 처방지의 [성명]·[등록번호] 칸으로 끌어다 대조하세요 (' + m + '/2).';
      if (!ch.explained) return '유치도뇨의 목적·절차와 소변주머니 관리, 불편감이 있으면 알리도록 [유치도뇨 설명 · 0.9초 누르기]를 누르세요.';
      if (!ch.curtain) return '무대의 🪟 [커튼 닫기] 핫스팟으로 프라이버시를 보호하세요 — 누락 시 −2!';
      return '대상자 확인·설명·프라이버시 완료 — [확인 완료 →]를 누르세요.';
    }
    if (step === 'position') {
      var p = S.pos, female0 = S.patient.sex === '여';
      if (!S.check.curtain) return '커튼이 열려 있어요 — 무대의 🪟 [커튼 닫기] 핫스팟으로 프라이버시를 먼저 보호하세요(누락 시 −2).';
      if (p.knee < S.kneeLo || p.knee > S.kneeHi) return (female0 ? '여성 대상자는 배횡와위 — 무릎 굽힘 각도를 ' + S.kneeLo + '~' + S.kneeHi + '°에 맞추세요 (현재 ' + p.knee + '°).' : '남성 대상자는 앙와위 — 무릎 각도를 ' + S.kneeLo + '~' + S.kneeHi + '°로 똑바로 눕히세요 (현재 ' + p.knee + '°).');
      if (!p.cover) return '무대의 윗이불을 회음부 위 칸으로 끌어다 접어 올려 회음부만 최소로 노출하세요.';
      return '체위 완료 — [자세 완료 →]를 누르세요.';
    }
    if (step === 'openkit') {
      var kt = S.kit, pre = kt.pre || {};
      if (!kt.drape) return '① 트레이의 방수포를 매트 오른쪽 아래 [방수포 · 둔부 밑] 칸으로 끌어다 놓으세요.';
      if (!kt.opened) return '② 트레이의 멸균 유치도뇨 세트를 무대의 [멸균 유치도뇨 세트] 칸으로 끌어다 펼치세요.';
      if (kt.flaps.length < 4) return '③ 세트 날개를 무대에서 0.45초씩 눌러 여세요 (' + kt.flaps.length + '/4) — 먼 쪽 → 양옆 → 내 몸 쪽 순서!';
      if (!kt.poured) return '④ 트레이의 소독액 병을 무대의 [종지] 칸으로 끌어다 부어 소독솜을 적시세요.';
      if (pre.liq !== 'dw') return '⑤ 풍선 팽창 사전 점검 — 트레이의 멸균증류수 10mL 주사기를 무대의 [풍선 주입구] 칸으로 끌어다 연결하세요(생리식염수·공기는 −2!).';
      if (!pre.injected) return '⑤ [풍선 주입구에 주입해 팽창 확인 · 0.6초] 버튼을 누르고 있으세요.';
      if (!pre.withdrawn) return '⑤ [다시 주사기로 흡인해 빼내기 · 0.6초] — 팽창시킨 채로 두면 −2!';
      return '방수포·세트 개봉·소독액·풍선 사전 점검 완료 — [개봉 완료 →]를 누르세요.';
    }
    if (step === 'gloves') {
      var gl = S.glv;
      if (!gl.inner) return '① [첫 멸균장갑 · 0.6초 누르기]로 커프 안쪽(접힌 면)만 잡고 착용하세요 — 맨손으로 바깥면을 만지면 오염 −2!';
      if (!gl.second) return '② [두 번째 멸균장갑 · 0.6초 누르기]로 두 번째 장갑을 착용하세요.';
      if (gl.cat !== 'foley') return '③ 무대의 양방향 Foley 카테터(' + S.cathSize + ')를 [카테터 선택] 칸으로 끌어다 놓으세요! 넬라톤(풍선 없음)·22Fr은 −2!';
      if (!gl.clamp) return '④ [소변 출구 겸자로 잠그기 · 0.6초 누르기] — 삽입 중 소변이 흘러나오지 않게 합니다.';
      if (gl.lub <= 0) return '⑤ 수용성 윤활제를 카테터 끝단 5cm에 도포하세요 — 윤활 누락 시 −2!';
      if (gl.lub < S.lubLo || gl.lub > S.lubHi) return '윤활제 도포 길이를 끝단 5cm(' + S.lubLo + '~' + S.lubHi + 'cm)에 맞추세요 (현재 ' + gl.lub + 'cm).';
      if (gl.bag !== 'closed') return '⑥ 트레이의 소변주머니를 무대의 [폐쇄배액 연결] 칸으로 끌어다 연결하세요 — 개방 배액은 −2!';
      return '장갑·카테터·윤활·폐쇄배액 연결 완료 — [준비 완료 →]를 누르세요.';
    }
    if (step === 'cleanse') {
      var cl = S.cln, stds = (S.patient.sex === '여' ? CLEANSE_F : CLEANSE_M);
      if (!cl.hole) return '① 트레이의 공포(hole towel)를 무대 외음부 위로 끌어다 덮어 주세요.';
      if (!cl.hold) return '② [비우세손 벌려 고정 · 0.8초 누르기] 버튼을 누르고 있으세요 — 한 번 닿은 비우세손은 다시 멸균 물품을 만지지 않습니다!';
      if (cl.stage < 3) return '③ ' + (cl.stage + 1) + '/3 ' + stds[cl.stage].n + ' — 점선 구역에 [새 소독솜]을 끌어다 놓고 위→아래로 문지르세요 · 1회마다 새 솜 교체!';
      return '회음부 소독 완료 — [소독 완료 →]를 누르세요.';
    }
    if (step === 'insert') {
      var ins = S.ins;
      if (ins.phase === 'a') {
        if (!ins.relax) return '① [“숨을 크게 내쉬세요” 이완 안내 · 0.9초 누르기] 버튼을 누르고 있으세요.';
        if (ins.depth < S.insLo) return '② 요도로 ' + S.insLo + '~' + S.insHi + 'cm 삽입하세요 (현재 ' + ins.depth + 'cm).';
        if (ins.depth > S.insHi) return '깊이가 너무 깊어요 — ' + S.insLo + '~' + S.insHi + 'cm로 맞추세요 (현재 ' + ins.depth + 'cm).';
        return '깊이 ' + ins.depth + 'cm — [요도로 삽입 →]를 누르세요.';
      }
      if (ins.phase === 'mis') return '⚠ 소변이 나오지 않고 카테터가 질 쪽으로 들어갔어요 — 무대의 [새 카테터]를 [새 카테터로 교체] 칸으로 끌어다 놓으세요!';
      if (ins.phase === 'b') {
        if (ins.extra < EXTRA_LO) return '③ 소변이 나오기 시작했어요 — ' + EXTRA_LO + '~' + EXTRA_HI + 'cm 더 삽입하세요 (현재 ' + ins.extra + 'cm).';
        if (ins.extra > EXTRA_HI) return '추가 삽입이 너무 깊어요 — ' + EXTRA_LO + '~' + EXTRA_HI + 'cm로 맞추세요.';
        return '추가 ' + ins.extra + 'cm — [' + ins.extra + 'cm 더 삽입 →]를 누르세요.';
      }
      return '카테터 삽입 완료.';
    }
    if (step === 'balloon') {
      var b = S.bal;
      if (b.painShown && !b.painFixed) return '⚠ 대상자가 팽창 시 통증을 호소해요 — [즉시 흡인 후 1~2cm 더 삽입 · 0.8초]를 누르세요!';
      if (b.syringe !== 'dw') return '① 무대의 [멸균증류수 ' + BALLOON_ML + 'mL 주사기]를 [풍선 주입구] 칸으로 끌어다 놓으세요 — 생리식염수는 결정화·공기는 누출 위험(−2).';
      if (!b.injected) {
        if (b.ml < BALLOON_ML) return '② 주입량 슬라이더를 처방 ' + BALLOON_ML + 'mL에 맞추세요 (현재 ' + b.ml + 'mL) — 과다 주입은 −2!';
        if (b.ml > BALLOON_ML) return '주입량이 처방 ' + BALLOON_ML + 'mL를 넘었어요 (현재 ' + b.ml + 'mL) — 과다 주입 −2!';
        return '③ [풍선에 주입 · 0.8초 누르기] 버튼을 누르고 있으세요.';
      }
      if (!b.pulled) return '④ [카테터를 가볍게 당겨 고정 확인 · 0.8초 누르기] 버튼을 누르고 있으세요.';
      return '풍선 팽창·고정 확인 완료 — [고정 확인 완료 →]를 누르세요.';
    }
    if (step === 'anchor') {
      var a = S.anc;
      if (!a.site) return '① 무대의 반창고를 고정 부위 칸(여: 대퇴 허벅지 안쪽 / 남: 하복부·허벅지)으로 끌어다 고정하세요.';
      if (a.loop !== 'loop') return '② [여유 루프로 느슨하게 고정 · 0.6초 누르기] — 팽팽하게 당기면 요도 손상 −2!';
      if (!a.clampOff) return '③ [소변 출구 겸자 제거 · 0.6초 누르기]를 누르세요.';
      if (a.pos !== 'frame') return '④ 무대의 소변주머니를 방광보다 낮은 [침대 틀] 칸으로 끌어다 거세요 — 난간·침상 위·바닥은 −2!';
      if (!a.done) return '소변주머니로 소변이 배액되는 중입니다… ' + Math.max(0, Math.ceil(DRAIN_T - a.t)) + '초';
      return '배액량 ' + fmtVol(S.urineVol) + 'mL · ' + S.urineLook + ' — [고정 완료 →]를 누르세요.';
    }
    if (step === 'aftercare') {
      var af = S.aft;
      if (!af.restored) return '① [원상복귀 · 0.8초 누르기] — 공포 치우기·이불 덮기·호출벨 제공·커튼 열기·소변주머니 관리법 설명.';
      if (!af.measured) return '② 무대의 소변기(측정용)를 [소변량 측정] 칸으로 끌어다 놓으세요.';
      var n2 = ['gloves', 'swab', 'pack'].filter(function (k) { return af.waste.sorted[k]; }).length;
      if (n2 < 3) return '③ 폐기물을 알맞은 용기로 끌어다 버리세요(' + n2 + '/3) — 소독솜·거즈·벗은 장갑은 의료폐기물, 세트 겉포장은 일반!';
      if (!S.hyg3.done) return '④ 마무리 손위생을 수행하세요.';
      return '정리 완료 — 다음은 간호기록지.';
    }
    if (step === 'recordstep') return '간호기록지에 삽입 시각·카테터(Foley Fr)·풍선 증류수 10mL·배액 소변량/색·고정 부위·대상자 반응을 기록하세요.';
    return '';
  }

  function paintInst() {
    if (!M) return;
    if (S && S.complete) {
      var c = S.complete, n = Math.max(1, Math.ceil(c.t));
      M.refs.instTx.innerHTML = '<span class="fc-cd-in"><span class="fc-cd-ring"><i id="fc-cd-bar" style="width:' + Math.round((1 - c.t / c.dur) * 100) + '%;"></i></span><span class="fc-cd-tx">✓ ' + esc(c.msg) + ' — 다음 단계까지 <b id="fc-cd-n">' + n + '</b>초…</span></span>';
      return;
    }
    M.refs.instTx.textContent = curInstruction();
  }

  function updateCountdownUI() {
    if (!M || !S || !S.complete) return;
    var c = S.complete, n = Math.max(1, Math.ceil(c.t));
    if (c._fxN !== n) { c._fxN = n; fx('countdown'); }
    var e = document.getElementById('fc-cd-n'); if (e && e.textContent !== String(n)) e.textContent = String(n);
    var b = document.getElementById('fc-cd-bar'); if (b) b.style.width = Math.round((1 - c.t / c.dur) * 100) + '%';
  }

  function instRefresh() { if (M && S && !S.complete) M.refs.instTx.textContent = curInstruction(); }

  /* ── 단계별 카드 HTML ── */
  function drugCardHTML() {
    var p = S.patient;
    return '<div class="fc-card fc-drugcard fc-noptr">' +
      '<div class="lb">유치도뇨 처방 · 대상자</div>' +
      '<div class="nm">' + esc(p.name) + ' <small>' + esc(p.sex) + '/' + esc(p.age) + ' · ' + esc(p.regNo) + ' · ' + esc(p.room) + '</small></div>' +
      '<div class="rx">' + esc(p.dx) + '<br><b>' + esc(rxSummary()) + '</b></div>' +
      '</div>';
  }

  function checkPanelHTML() {
    var c = S.check, p = S.patient, hg = S.hyg.count > 0;
    function crow(on, lb, st) {
      return '<div class="fc-cmrow' + (on ? ' on' : '') + '"><span class="lb">' + lb + '</span><span class="st">' + st + '</span></div>';
    }
    var h = '<div class="fc-verifypanel" id="fc-verifypanel">' + drugCardHTML() +
      '<div class="fc-card fc-dockcard" id="fc-wristcard">' +
        '<div class="t">🪪 대상자 확인 · 입원팔찌 ↔ 처방지</div>' +
        crow(hg, '손위생', hg ? '완료 ✓' : '상단 [손소독제]') +
        crow(c.openQ === 'open', '개방형 질문', c.openQ === 'open' ? '완료 ✓' : '무대 💬 핫스팟') +
        crow(c.matched.name, '성명 대조', c.matched.name ? '일치 ✓' : '팔찌 → 칸 끌기') +
        crow(c.matched.reg, '등록번호 대조', c.matched.reg ? '일치 ✓' : '팔찌 → 칸 끌기') +
        (c.explained ? crow(true, '유치도뇨 설명', '완료 ✓')
          : holdBtn('checkExplain', '유치도뇨 설명 · 0.9초 누르기', '목적·절차·소변주머니 관리·불편감 시 알림', 'fc-explain-hold', '')) +
        crow(c.curtain, '커튼(프라이버시)', c.curtain ? '닫힘 ✓' : '무대 🪟 핫스팟') +
        '<div class="fc-note">입원팔찌를 처방지의 [성명]·[등록번호] 칸으로 끌어다 대조하세요. 폐쇄형 질문은 −2!</div>' +
      '</div></div>';
    return h;
  }

  function posCardHTML() {
    var p = S.pos, female = S.patient.sex === '여';
    var inRange = p.knee >= S.kneeLo && p.knee <= S.kneeHi;
    function crow(on, lb, st) {
      return '<div class="fc-cmrow' + (on ? ' on' : '') + '"><span class="lb">' + lb + '</span><span class="st">' + st + '</span></div>';
    }
    var h = '<div class="fc-card fc-dock" id="fc-poscard">' +
      '<div class="t">🛏️ 체위 취하기 · 노출 최소화</div>' +
      '<div class="fc-vitsub">' + (female ? '여성: 배횡와위 — 무릎을 굽혀 다리를 벌립니다' : '남성: 앙와위 — 똑바로 눕힙니다') + '</div>' +
      '<div class="fc-vitsub" style="font-weight:800;color:var(--fc-ink);">무릎 굽힘 각도 (' + S.kneeLo + '~' + S.kneeHi + '° ' + (female ? '배횡와위' : '앙와위') + ')</div>' +
      qtyBoxHTML('fc-knee', p.knee, KNEE_MAX, S.kneeLo, S.kneeHi, '°', (female ? '배횡와위 ' : '앙와위 ') + S.kneeLo + '~' + S.kneeHi + '°', 'fc-knee-amt', 5, '무릎 굽힘 각도') +
      crow(inRange, '체위 각도', p.knee + '° ' + (inRange ? '적정 ✓' : '범위 밖')) +
      crow(p.cover, '윗이불 접어 회음부만 최소 노출', p.cover ? '완료 ✓' : '무대에 윗이불 끌기') +
      crow(S.check.curtain, '커튼(스크린) 닫기', S.check.curtain ? '닫힘 ✓' : '무대 🪟 핫스팟') +
      '<div class="fc-note">' + (female ? '배횡와위: 등으로 눕고 무릎을 ' + S.kneeLo + '~' + S.kneeHi + '° 굽혀 다리를 벌립니다 — 각도가 범위를 벗어나면 −2!' : '앙와위: 똑바로 눕혀 회음부만 노출합니다 — 무릎 각도가 범위를 벗어나면 −2!') + '</div></div>';
    return h;
  }

  function kitCardHTML() {
    var k = S.kit, pre = k.pre || {};
    function crow(on, lb, st) {
      return '<div class="fc-cmrow' + (on ? ' on' : '') + '"><span class="lb">' + lb + '</span><span class="st">' + st + '</span></div>';
    }
    var flN = k.flaps.length;
    var h = '<div class="fc-card fc-dock" id="fc-kitcard">' +
      '<div class="t">🧴 방수포 · 멸균 세트 개봉 · 풍선 점검</div>' +
      crow(k.drape, '① 방수포', k.drape ? '둔부 밑 ✓' : '트레이 → 방수포 칸으로 끌기') +
      crow(k.opened, '② 멸균 세트 펼치기', k.opened ? '펼침 ✓' : '트레이 → 쟁반 칸으로 끌기') +
      crow(flN >= 4, '③ 세트 날개 4개 개봉', flN >= 4 ? '먼 쪽→양옆→내 몸 쪽 ✓' : flN + '/4 · 무대에서 0.45초 누르기') +
      crow(k.poured, '④ 종지에 소독액 붓기', k.poured ? '적심 ✓' : '트레이 → 종지 칸으로 끌기') +
      crow(!!pre.withdrawn, '⑤ 풍선 팽창 사전 점검', pre.withdrawn ? '주입·확인·흡인 ✓' : (pre.liq === 'dw' ? (pre.injected ? '팽창 확인 ✓ — 다시 흡인' : '주입해 팽창 확인') : '증류수 주사기 → 주입구 칸')) +
      (k.poured && pre.liq === 'dw' && !pre.injected ? holdBtn('preIn', '풍선 주입구에 주입해 팽창 확인 · 0.6초 누르기', '증류수 ' + BALLOON_ML + 'mL — 풍선이 부푸는지 확인', 'fc-pre-in', '') : '') +
      (pre.injected && !pre.withdrawn ? holdBtn('preOut', '다시 주사기로 흡인해 빼내기 · 0.6초 누르기', '팽창 확인 후 증류수 회수', 'fc-pre-out', '') : '') +
      (pre.injected && !pre.withdrawn ? trapBtn('fc-kit-prekeep', 'keep', '팽창시킨 채 그대로 둔다 −2') : '') +
      trapBtn('fc-kit-cross', 'x', '세트 위로 손을 뻗어 안쪽 물품을 꺼낸다 −2') +
      '<div class="fc-note">내 몸 쪽 날개부터 열거나 멸균 영역을 가로질러 손을 뻗으면 오염 −2! 풍선에는 멸균증류수 — 생리식염수는 결정화 −2!</div></div>';
    return h;
  }

  function glvCardHTML() {
    var g = S.glv;
    function crow(on, lb, st) {
      return '<div class="fc-cmrow' + (on ? ' on' : '') + '"><span class="lb">' + lb + '</span><span class="st">' + st + '</span></div>';
    }
    var h = '<div class="fc-card fc-dock" id="fc-glvcard">' +
      '<div class="t">🧤 멸균장갑 · Foley 카테터 · 윤활</div>' +
      (g.inner ? crow(true, '① 첫 멸균장갑', '착용 ✓') : holdBtn('glvFirst', '① 첫 멸균장갑 · 0.6초 누르기', '커프 안쪽(접힌 면)만 잡고 착용', 'fc-glv-inner', '')) +
      (g.second ? crow(true, '② 두 번째 멸균장갑', '착용 ✓') : holdBtn('glvSecond', '② 두 번째 멸균장갑 · 0.6초 누르기', g.inner ? '첫 장갑 낀 손을 커프 안쪽에 넣어 착용' : '먼저 첫 장갑을 착용하세요', 'fc-glv-second', '')) +
      trapBtn('fc-glv-trap', 'bare', '맨손으로 장갑 바깥면을 만지며 착용 −2') +
      crow(g.cat === 'foley', '③ 카테터 선택 (' + S.cathSize + ')', g.cat === 'foley' ? 'Foley ' + S.cathSize + ' ✓' : '무대 카테터 → [카테터 선택] 칸') +
      trapBtn('fc-glv-trap', 'vaseline', '지용성 바셀린으로 윤활한다 −2') +
      (g.clamp ? crow(true, '④ 소변 출구 겸자로 잠그기', '잠김 ✓') : holdBtn('glvClamp', '④ 소변 출구 겸자로 잠그기 · 0.6초 누르기', '삽입 중 소변 흐름 방지', 'fc-glv-clamp', '')) +
      '<div class="fc-vitsub" style="font-weight:800;color:var(--fc-ink);">⑤ 수용성 윤활제 — 카테터 끝단 5cm (' + S.lubLo + '~' + S.lubHi + 'cm)</div>' +
      qtyBoxHTML('fc-lub', g.lub, LUB_MAX, S.lubLo, S.lubHi, 'cm', '끝단 5cm', 'fc-lub-amt', 1, '윤활제 도포 길이') +
      crow(g.bag === 'closed', '⑥ 소변주머니 연결 (폐쇄배액)', g.bag === 'closed' ? '연결 ✓' : '트레이 → [연결] 칸으로 끌기') +
      trapBtn('fc-glv-trap', 'bagopen', '하단 조절기를 연 채 연결한다 −2') +
      trapBtn('fc-glv-trap', 'bagnone', '주머니 없이 개방 배액한다 −2') +
      '<div class="fc-note">윤활 누락·과다 −2! 세트·카테터는 무균 영역 안에서만 다룹니다.</div></div>';
    return h;
  }

  function clnCardHTML() {
    var c = S.cln, stds = (S.patient.sex === '여' ? CLEANSE_F : CLEANSE_M);
    function crow(on, lb, st) {
      return '<div class="fc-cmrow' + (on ? ' on' : '') + '"><span class="lb">' + lb + '</span><span class="st">' + st + '</span></div>';
    }
    var st = (c.stage < 3 ? stds[c.stage] : null);
    var h = '<div class="fc-card fc-dock" id="fc-clncard">' +
      '<div class="t">🧼 공포 덮기 · 회음부 소독</div>' +
      crow(c.hole, '① 공포(hole towel) 덮기', c.hole ? '덮음 ✓' : '트레이 → 외음부 위로 끌기') +
      (c.hold ? crow(true, '② 비우세손 벌려 고정', '고정 ✓')
        : holdBtn('clnHold', '② 비우세손 벌려 고정 · 0.8초 누르기', c.hole ? '음순 벌려 요도구 노출' : '공포 덮기 후', 'fc-cln-hold', '')) +
      trapBtn('fc-cln-nondom', 'x', '비우세손으로 소독솜을 잡는다 −2') +
      (c.hold && st ? '<div class="fc-vitsub" style="font-weight:800;color:var(--fc-ink);">③ ' + (c.stage + 1) + '/3 · ' + esc(st.n) + ' — ' + esc(st.d) + '</div>' : '') +
      (c.stage >= 3 ? crow(true, '③ 회음부 소독 3/3', '완료 ✓ — 새 솜으로 위→아래') : '') +
      '<div class="fc-note">' + (c.hold && st ? '점선 구역에 [새 소독솜]을 끌어다 놓고 위에서 아래로 문지르세요. 단계마다 새 솜으로 교체! 위로 되돌리는 왕복 문지르기·사용한 솜 재사용 −2!' : '한 번 닿은 비우세손은 다시 멸균 물품을 만지지 않습니다 — 위반 시 오염 −2!') + '</div></div>';
    return h;
  }

  function insCardHTML() {
    var ins = S.ins, female = S.patient.sex === '여';
    function crow(on, lb, st) {
      return '<div class="fc-cmrow' + (on ? ' on' : '') + '"><span class="lb">' + lb + '</span><span class="st">' + st + '</span></div>';
    }
    var h = '<div class="fc-card fc-dock" id="fc-inscard">' +
      '<div class="t">🧭 Foley 카테터 삽입 · ' + S.insLo + '~' + S.insHi + 'cm</div>';
    if (ins.phase === 'a') {
      if (!ins.relax) {
        h += holdBtn('insRelax', '① “숨을 크게 내쉬세요” 이완 안내 · 0.9초 누르기', '대상자 긴장 완화', 'fc-ins-relax', '');
      } else {
        h += crow(true, '① 이완 안내', '완료 ✓') +
          '<div class="fc-vitsub" style="font-weight:800;color:var(--fc-ink);">② ' + (female ? '요도 후상방' : '요도 방향') + '으로 ' + S.insLo + '~' + S.insHi + 'cm 삽입 깊이</div>' +
          qtyBoxHTML('fc-dep', ins.depth, INS_MAX, S.insLo, S.insHi, 'cm', S.insLo + '~' + S.insHi + ' cm', 'fc-dep-amt', 1, '삽입 깊이') +
          '<button type="button" class="fc-cta fc-cardbtn" data-act="fc-ins-go" style="margin-top:4px;width:100%;justify-content:center;">요도로 삽입 →</button>';
      }
      h += '<div class="fc-note">' + (female ? '질 쪽으로 잘못 들어가면 소변이 나오지 않아요 — 즉시 폐기·새 카테터로 교체!' : '전립선비대 등 저항이 느껴지면 멈추고 의료진에게 보고합니다.') + '</div>';
    } else if (ins.phase === 'mis') {
      h += '<div class="fc-tuberes bad"><span>삽입 확인</span><b>⚠ 소변이 나오지 않음 — 카테터가 질 쪽으로 오삽입!</b></div>' +
        '<div class="fc-vitsub">무대의 [새 카테터]를 [교체] 칸으로 끌어다 놓으세요.</div>' +
        trapBtn('fc-ins-trap', 'push', '그대로 더 깊이 밀어 넣는다 −2') +
        trapBtn('fc-ins-trap', 'reuse', '소독솜으로 닦고 그대로 사용한다 −2');
    } else if (ins.phase === 'b') {
      h += '<div class="fc-tuberes ok"><span>소변 확인</span><b>소변이 나오기 시작 ✓ — 방광 내 카테터 끝 위치를 안정시킵니다</b></div>' +
        '<div class="fc-vitsub" style="font-weight:800;color:var(--fc-ink);">③ 소변 확인 후 ' + EXTRA_LO + '~' + EXTRA_HI + 'cm 더 삽입</div>' +
        qtyBoxHTML('fc-ext', ins.extra, EXTRA_MAX, EXTRA_LO, EXTRA_HI, 'cm', EXTRA_LO + '~' + EXTRA_HI + ' cm', 'fc-ext-amt', 1, '추가 삽입 깊이') +
        '<button type="button" class="fc-cta fc-cardbtn" data-act="fc-ins-extra" style="margin-top:4px;width:100%;justify-content:center;">' + ins.extra + 'cm 더 삽입 →</button>' +
        '<div class="fc-note">소변이 나온 뒤 ' + EXTRA_LO + '~' + EXTRA_HI + 'cm 더 삽입해야 풍선이 요도가 아닌 방광 안에서 팽창합니다.</div>';
    } else if (ins.phase === 'c') {
      h += '<div class="fc-tuberes ok"><span>삽입 완료</span><b>' + S.insLo + '~' + S.insHi + 'cm 삽입 후 ' + ins.extra + 'cm 추가 삽입 ✓</b></div>';
    }
    h += '</div>';
    return h;
  }

  function balCardHTML() {
    var b = S.bal;
    function crow(on, lb, st) {
      return '<div class="fc-cmrow' + (on ? ' on' : '') + '"><span class="lb">' + lb + '</span><span class="st">' + st + '</span></div>';
    }
    var h = '<div class="fc-card fc-dock" id="fc-balcard">' +
      '<div class="t">🎈 풍선 팽창 · 고정 확인</div>' +
      crow(b.syringe === 'dw', '① 멸균증류수 주사기 연결', b.syringe === 'dw' ? '연결 ✓' : '무대 주사기 → [풍선 주입구] 칸') +
      (b.syringe === 'dw' && !b.injected && !(b.painShown && !b.painFixed) ?
        '<div class="fc-vitsub" style="font-weight:800;color:var(--fc-ink);">② 주입량 — 처방 ' + BALLOON_ML + 'mL (과다 주입 −2)</div>' +
        qtyBoxHTML('fc-bal', b.ml, BAL_MAX, BAL_LO, BAL_HI, 'mL', '처방 ' + BALLOON_ML + 'mL', 'fc-bal-amt', 1, '풍선 주입량') +
        holdBtn('balInject', '③ 풍선에 주입 · 0.8초 누르기', '처방 ' + BALLOON_ML + 'mL — 풍선 팽창 확인', 'fc-bal-inject', '') : '') +
      (b.painShown && !b.painFixed ?
        '<div class="fc-tuberes bad"><span>⚠ 통증 호소</span><b>“아파요!” — 풍선이 요도 안에 있을 수 있어요!</b></div>' +
        holdBtn('balPainFix', '즉시 흡인 후 1~2cm 더 삽입 · 0.8초 누르기', '요도 손상 예방 — 흡인·재삽입 후 다시 주입', 'fc-bal-painfix', '') +
        trapBtn('fc-bal-trap', 'endure', '통증을 참으라고 하고 계속 주입한다 −2') +
        trapBtn('fc-bal-trap', 'wait', '그대로 두고 경과를 본다 −2') : '') +
      (b.injected && !b.pulled ?
        crow(true, '③ 풍선 팽창', '증류수 ' + BALLOON_ML + 'mL ✓') +
        holdBtn('balPull', '④ 카테터를 가볍게 당겨 고정 확인 · 0.8초 누르기', '배출 저항이 있는지 확인', 'fc-bal-pull', '') +
        trapBtn('fc-bal-trap', 'nopull', '당기지 않고 그대로 둔다 −2') : '') +
      (b.pulled ? crow(true, '④ 고정 확인', '당겨 확인 ✓ · 방광 안 고정') : '') +
      '<div class="fc-note">풍선에는 반드시 멸균증류수 ' + BALLOON_ML + 'mL — 생리식염수는 결정화, 공기는 누출 위험(−2)! 주입 후 카테터를 가볍게 당겨 고정을 확인합니다.</div></div>';
    return h;
  }

  function ancCardHTML() {
    var a = S.anc, female = S.patient.sex === '여';
    function crow(on, lb, st) {
      return '<div class="fc-cmrow' + (on ? ' on' : '') + '"><span class="lb">' + lb + '</span><span class="st">' + st + '</span></div>';
    }
    var h = '<div class="fc-card fc-dock" id="fc-anccard">' +
      '<div class="t">🩹 피부 고정 · 소변주머니 걸기</div>' +
      crow(!!a.site, '① 반창고 고정 (' + (female ? '대퇴 허벅지 안쪽' : '하복부·허벅지') + ')', a.site ? ((a.site === 'abdomen' ? '하복부' : '대퇴(허벅지)') + ' ✓') : '무대 반창고 → 고정 부위 칸') +
      (a.site ? (a.loop === 'loop' ? crow(true, '② 여유 루프 고정', '느슨하게 ✓')
        : holdBtn('ancLoop', '② 여유 루프로 느슨하게 고정 · 0.6초 누르기', '당김·요도 손상 예방', 'fc-anc-loop', '')) : '') +
      (a.site ? trapBtn('fc-anc-trap', 'tight', '팽팽하게 당겨 고정한다 −2') : '') +
      (a.loop === 'loop' ? (a.clampOff ? crow(true, '③ 소변 출구 겸자 제거', '제거 ✓')
        : holdBtn('ancClamp', '③ 소변 출구 겸자 제거 · 0.6초 누르기', '배액 시작 준비', 'fc-anc-clamp', '')) : '') +
      crow(a.pos === 'frame', '④ 소변주머니 침대 틀 고정', a.pos === 'frame' ? '방광보다 낮게 ✓' : '무대 소변주머니 → 침대 틀 칸') +
      '<div class="fc-obsval" style="grid-template-columns:repeat(2,1fr);"><span><small>배액량</small><b id="fc-drnvol">' + fmtVol(a.vol) + ' mL</b></span><span><small>색·양상</small>' + esc(S.urineLook) + '</span></div>';
    if (a.draining) {
      var pct = Math.round(clamp(a.t / DRAIN_T, 0, 1) * 100);
      h += '<div class="fc-observing"><i></i> 소변주머니로 배액 중… ' + Math.max(0, Math.ceil(DRAIN_T - a.t)) + '초 <b style="display:inline;margin-left:auto;">' + pct + '%</b></div>' +
        '<div class="fc-holdbar"><i id="fc-drainbar" style="width:' + pct + '%;"></i></div>';
    }
    h += '<div class="fc-note">소변주머니는 방광보다 낮은 침대 프레임에, 바닥에 닿지 않게 고정합니다. 난간·높은 위치·바닥/꺾임은 −2!</div></div>';
    return h;
  }

  function qtyBoxHTML(prefix, val, max, lo, hi, unit, hint, act, stepSmall, label) {
    var pct = clamp(val / max, 0, 1) * 100;
    var zl = lo / max * 100, zh = hi / max * 100;
    var good = val >= lo && val <= hi;
    return '<div class="fc-ratebox" id="' + prefix + 'box">' +
      '<div class="fc-rateval"><b id="' + prefix + 'val">' + val + '</b><small>' + esc(unit) + '</small><em id="' + prefix + 'hint">' + esc(hint) + '</em></div>' +
      '<div class="fc-ratetrack" id="' + prefix + 'track" role="slider" aria-label="' + esc(label) + '" aria-valuemin="0" aria-valuemax="' + max + '" aria-valuenow="' + val + '">' +
        '<div class="trk"><span class="zone" style="left:' + zl.toFixed(1) + '%;width:' + (zh - zl).toFixed(1) + '%;"></span></div>' +
        '<button type="button" class="fc-rateknob' + (good ? ' good' : '') + '" id="' + prefix + 'knob" style="left:' + pct.toFixed(1) + '%;"><span class="lbl">' + val + '</span></button>' +
      '</div>' +
      '<div class="fc-ratebtns">' +
        (stepSmall > 1 ? '<button type="button" data-act="' + act + '" data-k="-' + stepSmall + '">−' + stepSmall + '</button>' : '') +
        '<button type="button" data-act="' + act + '" data-k="-1">−1</button>' +
        '<button type="button" data-act="' + act + '" data-k="1">+1</button>' +
        (stepSmall > 1 ? '<button type="button" data-act="' + act + '" data-k="' + stepSmall + '">+' + stepSmall + '</button>' : '') +
      '</div></div>';
  }

  function afterCardHTML() {
    var a = S.aft, w = a.waste;
    function crowk(key, tx) {
      return '<div class="fc-cmrow' + (w.sorted[key] ? ' on' : '') + '"><span class="lb">' + esc(tx) + '</span><span class="st">' + (w.sorted[key] ? '완료 ✓' : '트레이 → 용기로 끌기') + '</span></div>';
    }
    var h = '<div class="fc-card fc-dock" id="fc-endcard">' +
      '<div class="t">🧹 원상복귀 · 소변 확인 · 정리</div>' +
      (a.restored ? '<div class="fc-cmrow on"><span class="lb">① 원상복귀 · 이불·호출벨·커튼</span><span class="st">완료 ✓</span></div>'
        : holdBtn('aftRestore', '① 원상복귀 · 0.8초 누르기', '공포 치우기·이불 덮기·호출벨·커튼 열기·설명', 'fc-aft-restore', '') + trapBtn('fc-aft-trap', 'no', '원상복귀 없이 그대로 둔다 −2')) +
      '<div class="fc-cmrow' + (a.measured ? ' on' : '') + '"><span class="lb">② 소변량·색 확인 (' + fmtVol(S.urineVol) + 'mL)</span><span class="st">' + (a.measured ? '확인 ✓' : '무대 소변기 → [측정] 칸') + '</span></div>' +
      crowk('gloves', '③ 벗은 멸균장갑 → 의료폐기물') +
      crowk('swab', '소독솜·마른 거즈 → 의료폐기물') +
      crowk('pack', '세트 겉포장·주사기 포장 → 일반 폐기물함') +
      '<div class="fc-cmrow' + (S.hyg3.done ? ' on' : '') + '"><span class="lb">④ 마무리 손위생</span><span class="st">' + (S.hyg3.done ? '완료 ✓' : '손위생 6단계') + '</span></div>' +
      '<div class="fc-note">' + (a.restored ? '프라이버시·체위 원상복귀 ✓ · 호출벨 제공 ✓' : '이불 덮기·호출벨 제공·커튼 열기로 원상복귀하세요 — 누락 −2') + '</div></div>';
    return h;
  }

  function recordStepCardHTML() {
    return '<div class="fc-card fc-stepcard fc-recstep" id="fc-recstep">' +
      '<div class="t">🗒 간호기록지 작성</div>' +
      '<div class="fc-vitsub">삽입 시각·Foley 카테터 Fr·풍선 증류수 ' + BALLOON_ML + 'mL·배액 소변량/색·고정 부위·대상자 반응을 기록하세요.</div>' +
      '<button type="button" class="fc-cta fc-cardbtn" data-act="fc-open-record">간호기록지 작성 →</button>' +
      '</div>';
  }

  function hotHTML(x, y, r, label, data, cls) {
    var wPct = (r * 2) / FW * 100, hPct = (r * 2) / FH * 100;
    return '<button type="button" class="fc-hot ' + (cls || '') + '" style="left:' + (x / FW * 100).toFixed(2) + '%;top:' + (y / FH * 100).toFixed(2) + '%;width:' + wPct.toFixed(2) + '%;height:' + hPct.toFixed(2) + '%;" ' + data + '><span>' + esc(label) + '</span></button>';
  }

  function tgtHTML(x, y, r, title, sub, data, cls) {
    var wPct = (r * 2) / FW * 100, hPct = (r * 2) / FH * 100;
    return '<button type="button" class="fc-tgt ' + (cls || '') + '" style="left:' + (x / FW * 100).toFixed(2) + '%;top:' + (y / FH * 100).toFixed(2) + '%;width:' + wPct.toFixed(2) + '%;height:' + hPct.toFixed(2) + '%;" ' + data + '><span class="fc-tgt-ring"></span><span class="fc-tgt-lb"><b>' + esc(title) + '</b><em>' + esc(sub) + '</em></span></button>';
  }

  /* ═══════════════════════════════════════════════════════════════
     v2.59.0 — 직접 조작 프리미티브 (핫스팟 · 드래그 · 드롭존 · 문지름 · 홀드 · 함정)
     ═══════════════════════════════════════════════════════════════ */
  function bubInner(icn, title, sub) { return '<span class="fc-bic">' + icn + '</span><span class="fc-blb"><b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>'; }
  function dhot(act, k, x, y, inner, cls, aria, hold) {
    var st = 'left:' + (x / FW * 100).toFixed(2) + '%;top:' + (y / FH * 100).toFixed(2) + '%;';
    var attrs = (act ? ' data-act="' + act + '"' : '') + (k != null ? ' data-k="' + k + '"' : '') + (hold ? ' data-hold="' + hold + '"' : '');
    return '<button type="button" class="fc-dhot ' + (cls || '') + '" style="' + st + '"' + attrs + ' aria-label="' + esc(aria || '') + '">' + inner + (hold ? '<span class="fc-hmini"><i id="fc-hm-' + hold + '"></i></span>' : '') + '</button>';
  }
  function ditem(k, x, y, inner, lb, cls) {
    var st = 'left:' + (x / FW * 100).toFixed(2) + '%;top:' + (y / FH * 100).toFixed(2) + '%;';
    return '<button type="button" class="fc-ditem ' + (cls || '') + '" style="' + st + '" data-drag="' + k + '">' + inner + '<span class="di-lb">' + esc(lb) + '</span></button>';
  }
  function dzone(act, k, x, y, r, lbt, cls) {
    var st = 'left:' + ((x - r) / FW * 100).toFixed(2) + '%;top:' + ((y - r) / FH * 100).toFixed(2) + '%;width:' + (r * 2 / FW * 100).toFixed(2) + '%;height:' + (r * 2 / FH * 100).toFixed(2) + '%;';
    return '<button type="button" class="fc-dzone ' + (cls || '') + '" style="' + st + '" data-act="' + act + '" data-k="' + k + '"><span class="lbt">' + lbt + '</span></button>';
  }
  function dscrub(x, y, rx, ry, key, inner, cls) {
    var st = 'left:' + ((x - rx) / FW * 100).toFixed(2) + '%;top:' + ((y - ry) / FH * 100).toFixed(2) + '%;width:' + (rx * 2 / FW * 100).toFixed(2) + '%;height:' + (ry * 2 / FH * 100).toFixed(2) + '%;';
    return '<div class="fc-scrubzone ' + (cls || '') + '" id="fc-scrubzone" data-scrub="' + key + '" style="' + st + '"><span id="fc-scrub-lb">' + inner + '</span></div>';
  }
  function holdBtn(key, label, small, id, cls) {
    return '<button type="button" class="fc-holdbtn ' + (cls || '') + '" data-hold="' + key + '"' + (id ? ' id="' + id + '"' : '') + '><b>' + esc(label) + '</b>' + (small ? '<small>' + esc(small) + '</small>' : '') + '<span class="hbar"><i id="fc-hb-' + key + '-bar"></i></span></button>';
  }
  function trapBtn(act, k, label) {
    return '<button type="button" class="fc-trapbtn" data-act="' + act + '" data-k="' + k + '">' + esc(label) + '</button>';
  }
  function fcIcon(kind) {
    var o = 'stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    if (kind === 'band') return '<svg viewBox="0 0 48 48"><rect x="7" y="14" width="34" height="20" rx="6" fill="#eef7ff" ' + o + '/><circle cx="16" cy="24" r="3" fill="#9fd0f5" ' + o + '/><path d="M22 21 h13 M22 27 h9" ' + o + '/></svg>';
    if (kind === 'blanket') return '<svg viewBox="0 0 48 48"><rect x="6" y="12" width="36" height="26" rx="5" fill="#cfe5f8" ' + o + '/><path d="M6 22 c8 -4 16 -4 24 0 c4 2 8 2 12 0" fill="none" ' + o + '/><path d="M14 32 h20" ' + o + '/></svg>';
    if (kind === 'curtain') return '<svg viewBox="0 0 48 48"><path d="M8 8 h32 M10 8 v32 M14 8 v30 M18 8 v30 M22 8 v30 M26 8 v30 M30 8 v30 M34 8 v30 M38 8 v30" ' + o + '/></svg>';
    if (kind === 'airsyr') return '<svg viewBox="0 0 48 48"><path d="M9 39 L15 33" ' + o + '/><rect x="13" y="17" width="22" height="12" rx="2.4" transform="rotate(-45 24 24)" fill="#f2f7fb" ' + o + '/><path d="M17 20 l14 10 M40 8 l-5 5" ' + o + '/><path d="M36 12 l6 6" ' + o + '/><path d="M24 21 c3 1 5 3 6 6" fill="none" stroke="#9fb4c6" stroke-width="1.8"/></svg>';
    return ic(kind);
  }
  function ditemIcon(k) {
    if (k === 'band') return 'band';
    if (k === 'blanket') return 'blanket';
    if (k === 'nelaton') return 'nelaton';
    if (k === 'foley') return 'foley';
    if (k === 'thick') return 'catheter';
    if (k === 'fresh' || k === 'used') return 'swab';
    if (k === 'newcath') return 'foley';
    if (k === 'dwsyr') return 'syringe';
    if (k === 'nssyr') return 'nssyr';
    if (k === 'airsyr') return 'airsyr';
    if (k === 'tape') return 'tape';
    if (k === 'bag') return 'urinebag';
    if (k === 'urinal') return 'urinal';
    return 'box';
  }
  function scrubZone() {
    var arr = (S.patient.sex === '여' ? SCRUB_F : SCRUB_M);
    return arr[Math.min(2, S.cln.stage)] || arr[0];
  }

  /* ── 영역 적용 ── */
  function applyCheckZone(k) {
    var c = S.check; if (c.matched[k] || (k !== 'name' && k !== 'reg')) return;
    if (S.hyg.count < 1) { toast('환자 접촉 전 손위생을 먼저 수행하세요', 'info'); return; }
    if (c.openQ !== 'open') { toast('먼저 💬 [성함 질문] 핫스팟으로 개방형 확인을 하세요 — “성함이 어떻게 되세요?”', 'info'); return; }
    c.matched[k] = true; S.armed = null; fx('drop');
    toast((k === 'name' ? '성명' : '등록번호') + ' 입원팔찌 ↔ 처방지 대조 일치 ✓', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyPosCover() {
    if (S.pos.cover) return;
    S.pos.cover = true; S.armed = null; fx('drop');
    toast('윗이불 끝을 접어 올려 회음부만 최소 노출 ✓ — 다리를 움직이지 말라고 설명합니다', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyKitSet() {
    if (S.kit.opened) return;
    if (!S.kit.drape) { toast('먼저 방수포를 둔부 밑에 깔아 주세요', 'info'); return; }
    S.kit.opened = true; S.armed = null; fx('snap');
    toast('멸균 유치도뇨 세트를 무균적으로 펼쳤어요 — 먼 쪽 날개부터 0.45초 눌러 여세요', 'ok');
    paintOverlay(); paintTray(); paintCta(); instRefresh();
  }
  function applyKitDrape() {
    if (S.kit.drape) return;
    S.kit.drape = true; S.armed = null; fx('drop');
    toast('방수포를 대상자 둔부 밑(파란 매트)에 깔았어요 ✓ — 이제 세트를 펼치세요', 'ok');
    paintOverlay(); paintTray(); paintCta(); instRefresh();
  }
  function applyKitPour() {
    if (S.kit.poured) return;
    if (!S.kit.opened) { toast('먼저 멸균 유치도뇨 세트를 펼치세요', 'info'); return; }
    if (S.kit.flaps.length < 4) { toast('세트 날개를 모두 연 뒤 소독액을 붓세요', 'info'); return; }
    S.kit.poured = true; S.armed = null; fx('pour');
    toast('종지에 소독액을 부어 소독솜을 적셨어요 ✓', 'ok');
    paintOverlay(); paintTray(); paintCta(); instRefresh();
  }
  function applyKitPreSyringe(k) {
    var pre = S.kit.pre;
    if (pre.injected) return;
    if (!S.kit.poured) { toast('먼저 세트 펼치기·날개 개봉·소독액 붓기를 마친 뒤 풍선 주입구에 연결하세요', 'info'); return; }
    if (k === 'dwsyr') { pre.liq = 'dw'; S.armed = null; fx('pick'); toast('주사기에 멸균증류수 ' + BALLOON_ML + 'mL를 준비해 풍선 주입구에 연결했어요 ✓ — 0.6초 눌러 팽창을 확인하세요', 'ok'); }
    else if (k === 'nssyr') { addErr('pre-saline', '생리식염수는 풍선 안에서 결정화돼 제거가 어려워요 — 풍선 팽창은 멸균증류수 ' + BALLOON_ML + 'mL로! (결정화 위험)', 'pre-saline', 2); return; }
    else { addErr('pre-air', '공기는 풍선 누출·부정확한 용적 위험 — 풍선 팽창은 멸균증류수 ' + BALLOON_ML + 'mL로!', 'pre-air', 2); return; }
    paintOverlay(); paintTray(); paintCta(); instRefresh();
  }
  function applyCathZone(k) {
    var g = S.glv;
    if (k === 'foley') { g.cat = 'foley'; S.armed = null; fx('ok'); toast('양방향 Foley 카테터 ' + S.cathSize + ' 선택 ✓', 'ok'); }
    else if (k === 'nelaton') { addErr('cat-nelaton', '넬라톤은 풍선 없는 일회용 단순도뇨관 — 유치도뇨는 양방향 풍선이 달린 Foley 카테터(' + S.cathSize + ')를 씁니다', 'cat-nelaton', 2); return; }
    else { addErr('cat-thick', '22Fr은 너무 굵어 요도 손상을 일으켜요 — ' + (S.patient.sex === '여' ? '여 14~16Fr' : '남 16~18Fr') + ' Foley 카테터를 쓰세요', 'cat-thick', 2); return; }
    paintOverlay(); paintTray(); paintCta(); instRefresh();
  }
  function applyBagConnect() {
    var g = S.glv;
    if (g.bag === 'closed') return;
    g.bag = 'closed'; S.armed = null; fx('drop');
    toast('소변주머니 하단 조절기 잠금 확인 후 도뇨관 출구에 무균적으로 연결 ✓ — 폐쇄배액 유지', 'ok');
    paintOverlay(); paintTray(); paintCta(); instRefresh();
  }
  function applySwabFresh(uv) {
    var cl = S.cln, zn = scrubZone(), sp = stageXY(uv);
    if (!cl.hold || cl.stage >= 3) return;
    if (Math.abs(sp.x - zn.cx) <= zn.rx + 26 && Math.abs(sp.y - zn.cy) <= zn.ry + 26) {
      cl.swabOnZone = true; cl.scrub = 0; cl.up = 0; S.armed = null; fx('pick');
      toast('새 소독솜을 집었어요 — 점선 구역을 위에서 아래로 문질러 닦으세요', 'ok');
      paintOverlay(); instRefresh();
    } else {
      toast('새 소독솜을 점선 구역(닦을 부위)으로 끌어다 놓으세요', 'info');
      paintOverlay();
    }
  }
  function applyNewCath() {
    var ins = S.ins;
    if (ins.phase !== 'mis' || ins.replaced) return;
    ins.replaced = true; ins.phase = 'a'; ins.inserted = false; ins.misShown = true; ins.depth = 0; S.armed = null; fx('waste');
    toast('오삽입 카테터를 즉시 빼서 폐기하고 새 카테터로 교체했어요 ✓ — 다시 삽입하세요', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyBalSyringe(k) {
    var b = S.bal;
    if (b.injected) return;
    if (k === 'dwsyr') { b.syringe = 'dw'; b.ml = 0; S.armed = null; fx('pick'); toast('멸균증류수 ' + BALLOON_ML + 'mL 주사기를 풍선 주입구에 연결했어요 ✓ — 주입량을 처방 ' + BALLOON_ML + 'mL에 맞추세요', 'ok'); }
    else if (k === 'nssyr') { addErr('bal-saline', '생리식염수는 풍선 안에서 결정화돼 제거가 어려워요 — 풍선은 반드시 멸균증류수 ' + BALLOON_ML + 'mL로!', 'bal-saline', 2); return; }
    else { addErr('bal-air', '공기는 풍선 누출·부정확한 용적 위험 — 풍선은 반드시 멸균증류수 ' + BALLOON_ML + 'mL로!', 'bal-air', 2); return; }
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyAncSite(zone) {
    var a = S.anc, female = S.patient.sex === '여';
    if (a.site) return;
    if (female && zone === 'abd') { addErr('anc-site', '여성은 대퇴(허벅지 안쪽)에 고정합니다 — 하복부 고정은 남성 기준이에요', 'anc-site', 2); paintOverlay(); return; }
    a.site = zone === 'abd' ? 'abdomen' : 'thigh'; S.armed = null; fx('drop');
    toast((zone === 'abd' ? '하복부' : '대퇴(허벅지 안쪽)') + '에 반창고로 고정 ✓', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyAncBag(zone) {
    var a = S.anc;
    if (a.pos === 'frame') return;
    if (zone === 'brail') { addErr('anc-rail', '침대 난간(사이드레일)은 방광보다 높아 소변 역류·요로감염 위험 — 침대 프레임(방광보다 낮은 위치)에 고정하세요', 'anc-rail', 2); return; }
    if (zone === 'bhigh') { addErr('anc-high', '소변주머니가 방광보다 높으면 역류로 요로감염 위험 — 방광보다 낮은 침대 프레임에 고정하세요', 'anc-high', 2); return; }
    if (zone === 'bfloor') { addErr('anc-floor', '소변주머니가 바닥에 닿거나 튜브가 꺾이면 오염·배액 장애 — 방광보다 낮고 바닥에 닿지 않는 침대 프레임에 고정하세요', 'anc-floor', 2); return; }
    if (zone !== 'bframe') return;
    a.pos = 'frame'; S.armed = null; fx('drop');
    toast('소변주머니를 침대 프레임(방광보다 낮은 위치)에 걸었어요 ✓ — 바닥에 닿지 않습니다', 'ok');
    maybeDrain();
    paintOverlay(); paintCta(); instRefresh();
  }
  function applyMeasure() {
    var af = S.aft;
    if (!af.restored || af.measured) return;
    af.measured = true; S.armed = null; fx('ok');
    toast('소변주머니 확인 — 소변량 ' + fmtVol(S.urineVol) + 'mL · ' + S.urineLook + (S.oligoCase ? ' · 적은 양: 시간당 소변량 확인·보고' : '') + ' ✓', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function dropItemAt(uv, k) {
    var id = STEPS[curStepIdx()].id;
    var sp = stageXY(uv);
    function near(px, py, r) { return Math.hypot(sp.x - px, sp.y - py) <= (r || 84); }
    if (id === 'check' && k === 'band') {
      if (near(ZS.check.name[0], ZS.check.name[1], 88)) { applyCheckZone('name'); return; }
      if (near(ZS.check.reg[0], ZS.check.reg[1], 88)) { applyCheckZone('reg'); return; }
      toast('입원팔찌를 처방지의 [성명]·[등록번호] 칸으로 끌어다 대조하세요', 'info'); return;
    }
    if (id === 'position' && k === 'blanket') {
      if (near(ZS.pos.pat[0], ZS.pos.pat[1], 88)) { applyPosCover(); return; }
      toast('윗이불을 대상자 회음부 위 칸으로 끌어다 접어 올리세요', 'info'); return;
    }
    if (id === 'gloves' && (k === 'nelaton' || k === 'foley' || k === 'thick')) {
      if (near(ZS.glv.zone[0], ZS.glv.zone[1], 86)) { applyCathZone(k); return; }
      toast('카테터를 무대의 [카테터 선택] 칸으로 끌어다 놓으세요', 'info'); return;
    }
    if (id === 'cleanse' && k === 'fresh') { applySwabFresh(uv); return; }
    if (id === 'cleanse' && k === 'used') {
      if (!S.cln.hold || S.cln.stage >= 3) return;
      addErr('cln-reuse', '닦은 소독솜을 재사용하면 오염이 요도로 옮겨요 — 한 번 닦을 때마다 새 소독솜으로 교체하세요', 'cln-reuse', 2);
      paintOverlay(); return;
    }
    if (id === 'insert' && k === 'newcath') {
      if (near(ZS.ins.zone[0], ZS.ins.zone[1], 86)) { applyNewCath(); return; }
      toast('새 카테터를 [새 카테터로 교체] 칸으로 끌어다 놓으세요', 'info'); return;
    }
    if (id === 'balloon' && (k === 'dwsyr' || k === 'nssyr' || k === 'airsyr')) {
      if (near(ZS.bal.port[0], ZS.bal.port[1], 84)) { applyBalSyringe(k); return; }
      toast('주사기를 [풍선 주입구] 칸으로 끌어다 놓으세요', 'info'); return;
    }
    if (id === 'anchor' && k === 'tape') {
      if (near(ZS.anc.zthigh[0], ZS.anc.zthigh[1], 82)) { applyAncSite('thigh'); return; }
      if (near(ZS.anc.zabd[0], ZS.anc.zabd[1], 82)) { applyAncSite('abd'); return; }
      toast('반창고를 무대의 고정 부위 칸으로 끌어다 놓으세요', 'info'); return;
    }
    if (id === 'anchor' && k === 'bag') {
      if (near(ZS.anc.bframe[0], ZS.anc.bframe[1], 78)) { applyAncBag('bframe'); return; }
      if (near(ZS.anc.brail[0], ZS.anc.brail[1], 74)) { applyAncBag('brail'); return; }
      if (near(ZS.anc.bhigh[0], ZS.anc.bhigh[1], 74)) { applyAncBag('bhigh'); return; }
      if (near(ZS.anc.bfloor[0], ZS.anc.bfloor[1], 70)) { applyAncBag('bfloor'); return; }
      toast('소변주머니를 무대의 [침대 틀] 칸으로 끌어다 거세요', 'info'); return;
    }
    if (id === 'aftercare' && k === 'urinal') {
      if (near(ZS.aft.zone[0], ZS.aft.zone[1], 86)) { applyMeasure(); return; }
      toast('소변기(측정용)를 [소변량 측정] 칸으로 끌어다 놓으세요', 'info'); return;
    }
  }
  function handleZoneTap(zk) {
    var id = STEPS[curStepIdx()].id, armed = S.armed;
    if (id === 'check' && (zk === 'name' || zk === 'reg')) {
      if (S.check.matched[zk]) return;
      if (armed !== 'band') { toast('입원팔찌를 끌어다(또는 눌러 선택 후) 이 칸에 대조하세요', 'info'); return; }
      applyCheckZone(zk); return;
    }
    if (id === 'position' && zk === 'pat') {
      if (S.pos.cover) return;
      if (armed !== 'blanket') { toast('윗이불을 끌어다(또는 눌러 선택 후) 이 칸에 놓으세요', 'info'); return; }
      applyPosCover(); return;
    }
    if (id === 'openkit' && zk === 'drape') {
      if (S.kit.drape) return;
      if (armed !== 'drape') { toast('트레이의 방수포를 끌어다(또는 눌러 선택 후) 이 칸에 까세요', 'info'); return; }
      applyKitDrape(); return;
    }
    if (id === 'openkit' && zk === 'set') {
      if (S.kit.opened) return;
      if (!S.kit.drape) { toast('먼저 방수포를 둔부 밑에 깔아 주세요', 'info'); return; }
      if (armed !== 'dset') { toast('트레이의 멸균 유치도뇨 세트를 끌어다 이 칸에 펼치세요', 'info'); return; }
      applyKitSet(); return;
    }
    if (id === 'openkit' && zk === 'cup') {
      if (S.kit.poured) return;
      if (armed !== 'antiseptic') { toast('트레이의 소독액 병을 끌어다 이 칸에 부으세요', 'info'); return; }
      applyKitPour(); return;
    }
    if (id === 'openkit' && zk === 'preport') {
      if (S.kit.pre.injected) return;
      if (!armed || ['dwsyr', 'nssyr', 'airsyr'].indexOf(armed) < 0) { toast('트레이의 주사기를 끌어다 풍선 주입구 칸에 연결하세요', 'info'); return; }
      applyKitPreSyringe(armed); return;
    }
    if (id === 'gloves' && zk === 'cathzone') {
      if (S.glv.cat === 'foley') return;
      if (!armed || ['nelaton', 'foley', 'thick'].indexOf(armed) < 0) { toast('카테터를 끌어다(또는 눌러 선택 후) 이 칸에 놓으세요', 'info'); return; }
      applyCathZone(armed); return;
    }
    if (id === 'gloves' && zk === 'bagzone') {
      if (S.glv.bag === 'closed') return;
      if (armed !== 'bag') { toast('트레이의 소변주머니를 끌어다 이 칸에 연결하세요', 'info'); return; }
      applyBagConnect(); return;
    }
    if (id === 'insert' && zk === 'cathswap') {
      if (armed !== 'newcath') { toast('새 카테터를 끌어다(또는 눌러 선택 후) 이 칸에 놓으세요', 'info'); return; }
      applyNewCath(); return;
    }
    if (id === 'balloon' && zk === 'port') {
      if (S.bal.injected) return;
      if (!armed || ['dwsyr', 'nssyr', 'airsyr'].indexOf(armed) < 0) { toast('주사기를 끌어다(또는 눌러 선택 후) 이 칸에 연결하세요', 'info'); return; }
      applyBalSyringe(armed); return;
    }
    if (id === 'anchor' && (zk === 'zthigh' || zk === 'zabd')) {
      if (S.anc.site) return;
      if (armed !== 'tape') { toast('반창고를 끌어다(또는 눌러 선택 후) 이 칸에 고정하세요', 'info'); return; }
      applyAncSite(zk === 'zabd' ? 'abd' : 'thigh'); return;
    }
    if (id === 'anchor' && (zk === 'bframe' || zk === 'brail' || zk === 'bhigh' || zk === 'bfloor')) {
      if (S.anc.pos === 'frame') return;
      if (armed !== 'bag') { toast('소변주머니를 끌어다(또는 눌러 선택 후) 이 칸에 거세요', 'info'); return; }
      applyAncBag(zk); return;
    }
    if (id === 'aftercare' && zk === 'measure') {
      if (S.aft.measured) return;
      if (armed !== 'urinal') { toast('소변기를 끌어다(또는 눌러 선택 후) 이 칸에 놓으세요', 'info'); return; }
      applyMeasure(); return;
    }
  }

  /* ── 홀드 ── */
  function holdAllowed(k) {
    if (!S) return false;
    var id = STEPS[curStepIdx()].id, c = S.check, kt = S.kit, g = S.glv, cl = S.cln, ins = S.ins, b = S.bal, a = S.anc, af = S.aft;
    if (k === 'checkExplain') return id === 'check' && !c.explained;
    if (k === 'glvFirst') return id === 'gloves' && !g.inner;
    if (k === 'glvSecond') return id === 'gloves' && g.inner && !g.second;
    if (k === 'flapFar') return id === 'openkit' && kt.opened && kt.flaps.indexOf('far') < 0;
    if (k === 'flapLeft') return id === 'openkit' && kt.opened && kt.flaps.indexOf('far') >= 0 && kt.flaps.indexOf('near') < 0 && kt.flaps.indexOf('left') < 0;
    if (k === 'flapRight') return id === 'openkit' && kt.opened && kt.flaps.indexOf('far') >= 0 && kt.flaps.indexOf('near') < 0 && kt.flaps.indexOf('right') < 0;
    if (k === 'flapNear') return id === 'openkit' && kt.opened && kt.flaps.indexOf('left') >= 0 && kt.flaps.indexOf('right') >= 0 && kt.flaps.indexOf('near') < 0;
    if (k === 'preIn') return id === 'openkit' && kt.poured && kt.pre.liq === 'dw' && !kt.pre.injected;
    if (k === 'preOut') return id === 'openkit' && kt.pre.injected && !kt.pre.withdrawn;
    if (k === 'glvClamp') return id === 'gloves' && g.second && !g.clamp;
    if (k === 'clnHold') return id === 'cleanse' && cl.hole && !cl.hold;
    if (k === 'insRelax') return id === 'insert' && ins.phase === 'a' && !ins.relax;
    if (k === 'balInject') return id === 'balloon' && !b.injected && !(b.painShown && !b.painFixed) && b.syringe === 'dw';
    if (k === 'balPainFix') return id === 'balloon' && b.painShown && !b.painFixed;
    if (k === 'balPull') return id === 'balloon' && b.injected && !b.pulled;
    if (k === 'ancLoop') return id === 'anchor' && !!a.site && !a.loop;
    if (k === 'ancClamp') return id === 'anchor' && a.loop === 'loop' && !a.clampOff;
    if (k === 'aftRestore') return id === 'aftercare' && !af.restored;
    return false;
  }
  function holdDenied(k) {
    if (k && k.indexOf('flap') === 0) {
      var kt = S.kit, done = (k === 'flapFar' ? kt.flaps.indexOf('far') >= 0 : k === 'flapLeft' ? kt.flaps.indexOf('left') >= 0 : k === 'flapRight' ? kt.flaps.indexOf('right') >= 0 : kt.flaps.indexOf('near') >= 0);
      if (!done && kt.opened) {
        addErr('open-order', '세트 개봉 순서 오류 — 먼 쪽 날개 → 양옆 날개 → 내 몸 쪽 순서로 열어야 멸균 영역이 오염되지 않아요' + (k === 'flapNear' ? ' (내 몸 쪽부터 열면 오염 −2!)' : ''), 'open-order', 2);
        return;
      }
    }
    toast(HOLD_LOCK_MSG[k] || '지금은 누를 수 없어요', 'info');
  }
  function holdRelease(silent) {
    if (!S || !S.hold) return;
    var k = S.hold.k; S.hold = null; S.holdP[k] = 0;
    var els = document.querySelectorAll('.fc-holdbtn.holding, .fc-dhot.holding');
    for (var ei = 0; ei < els.length; ei++) els[ei].classList.remove('holding');
    if (!silent) toast(HOLD_FAIL_MSG[k] || '꾹 누르고 있어야 진행돼요', 'info');
    updateLive(); instRefresh();
  }
  function updateHoldBars(k, frac) {
    var pct = Math.round(clamp(frac, 0, 1) * 100);
    var b = document.getElementById('fc-hb-' + k + '-bar'); if (b) b.style.width = pct + '%';
    var m = document.getElementById('fc-hm-' + k); if (m) m.style.width = pct + '%';
  }
  function tickHold(dt) {
    if (!S || !S.hold) return;
    var k = S.hold.k, need = HOLD_NEED[k] || 0.9;
    S.holdP[k] = Math.min(need, (S.holdP[k] || 0) + dt);
    updateHoldBars(k, S.holdP[k] / need);
    if (S.holdP[k] >= need - 1e-6) {
      if (!holdAllowed(k)) { holdRelease(true); return; }
      holdComplete(k);
    }
  }
  function holdComplete(k) {
    var id = STEPS[curStepIdx()].id, c = S.check, kt = S.kit, g = S.glv, cl = S.cln, ins = S.ins, b = S.bal, a = S.anc, af = S.aft;
    S.hold = null; S.holdP[k] = 0;
    var els = document.querySelectorAll('.fc-holdbtn.holding, .fc-dhot.holding');
    for (var ei = 0; ei < els.length; ei++) els[ei].classList.remove('holding');
    if (k === 'checkExplain') { c.explained = true; fx('ok'); toast('유치도뇨 목적·절차·소변주머니 관리·찬 느낌·불편감 시 알리도록 설명 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'glvFirst') { g.inner = true; fx('tap'); toast('커프 안쪽(접힌 면)만 잡고 첫 장갑 착용 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'glvSecond') { g.second = true; fx('tap'); toast('두 번째 멸균장갑 착용 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'flapFar') { kt.flaps.push('far'); fx('snap'); toast('① 먼 쪽 날개 개봉 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'flapLeft') { kt.flaps.push('left'); fx('snap'); toast('② 왼쪽 날개 개봉 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'flapRight') { kt.flaps.push('right'); fx('snap'); toast('③ 오른쪽 날개 개봉 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'flapNear') { kt.flaps.push('near'); fx('snap'); toast('④ 내 몸 쪽 날개 개봉 — 멸균 영역 준비 완료 ✓ — 이제 소독액을 붓습니다', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'preIn') { kt.pre.injected = true; fx('tap'); toast('풍선 주입구에 증류수 ' + BALLOON_ML + 'mL 주입 — 풍선이 팽창하는지 확인 ✓ — 다시 흡인해 빼내세요', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'preOut') { kt.pre.withdrawn = true; fx('tap'); toast('다시 주사기로 증류수를 흡인해 빼냈어요 ✓ — 풍선 이상 없음', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'glvClamp') { g.clamp = true; fx('tap'); toast('소변 출구를 겸자로 잠갔어요 ✓ — 삽입 중 소변이 흘러나오지 않습니다', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'clnHold') { cl.hold = true; fx('tap'); toast('비우세손으로 음순을 벌려 요도구를 고정 ✓ — 새 소독솜을 끌어다 문질러 닦으세요', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'insRelax') { ins.relax = true; fx('tap'); toast('“숨을 크게 내쉬세요” 이완 안내 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'balInject') {
      if (b.ml < BALLOON_ML) { holdRelease(true); toast('주입량이 처방 ' + BALLOON_ML + 'mL보다 적어요 (' + b.ml + 'mL) — 주입량을 ' + BALLOON_ML + 'mL로 맞추세요', 'info'); return; }
      if (b.ml > BALLOON_ML) {
        addErr('bal-over', '풍선에 ' + BALLOON_ML + 'mL를 초과해 주입하면 과팽창으로 통증·방광 경련·풍선 파열 위험 — 처방 용량 ' + BALLOON_ML + 'mL만 주입하세요', 'bal-over', 2);
        paintOverlay(); paintCta(); instRefresh(); return;
      }
      if (S.painCase && !b.painFixed) { b.painShown = true; fx('warn'); toast('⚠ 주입과 함께 대상자가 “아파요!” 팽창 시 통증을 호소합니다 — 즉시 흡인하고 더 삽입하세요', 'warn'); paintOverlay(); paintCta(); instRefresh(); return; }
      b.injected = true; fx('tap');
      toast('풍선 주입구에 멸균증류수 ' + BALLOON_ML + 'mL 주입 ✓ — 풍선이 부풀었습니다. 이제 카테터를 가볍게 당겨 고정을 확인하세요', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (k === 'balPainFix') { b.painFixed = true; b.ml = 0; fx('tap'); toast('즉시 증류수를 흡인하고 카테터를 1~2cm 더 삽입했어요 ✓ — 주입량을 다시 ' + BALLOON_ML + 'mL로 맞춰 주입하세요', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'balPull') { b.pulled = true; b.done = true; fx('ok'); toast('카테터를 가볍게 당겨 방광 내 고정 확인 ✓ — 배출 저항이 있고 카테터가 안정적으로 자리합니다', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'ancLoop') { a.loop = 'loop'; fx('tap'); toast('여유 루프를 두고 느슨하게 고정했어요 ✓ — 당김·요도 손상을 예방합니다', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'ancClamp') { a.clampOff = true; fx('tap'); toast('소변 출구의 겸자를 제거했어요 ✓', 'ok'); maybeDrain(); paintOverlay(); paintCta(); instRefresh(); return; }
    if (k === 'aftRestore') { af.restored = true; fx('tap'); toast('공포·장갑 정리, 이불 덮기·호출벨 제공·커튼 열기 · 소변주머니 관리법 설명 ✓', 'ok'); paintOverlay(); paintCta(); instRefresh(); return; }
  }

  /* ── 회음부 소독 문지름 ── */
  function updateScrubUI() {
    if (!S || !S.cln) return;
    var cl = S.cln, lb = document.getElementById('fc-scrub-lb');
    if (!lb || !cl.swabOnZone) return;
    var stds = (S.patient.sex === '여' ? CLEANSE_F : CLEANSE_M), st = stds[Math.min(2, cl.stage)];
    if (!st) return;
    lb.innerHTML = '<b>' + esc(st.n) + '</b><br>아래로 문지르기 ' + Math.round(clamp((cl.scrub || 0) / SCRUB_NEED, 0, 1) * 100) + '%';
  }
  function completeScrubStage() {
    var cl = S.cln, stds = (S.patient.sex === '여' ? CLEANSE_F : CLEANSE_M);
    var doneName = stds[cl.stage].n;
    cl.stage++; cl.scrub = 0; cl.up = 0; cl.swabOnZone = false; cl.usedOnStage = true; S.drag = null; fx('hyg_scrub');
    if (cl.stage >= 3) toast('회음부 소독 완료 ✓ — ' + doneName + '까지 새 솜으로 위→아래 소독!', 'ok');
    else toast(doneName + ' 소독 ✓ — 새 소독솜으로 바꿔 다음 부위를 위→아래로 닦으세요', 'ok');
    paintOverlay(); paintCta(); instRefresh();
  }
  function scrubMove(uv) {
    var d = S && S.drag; if (!d || d.mode !== 'scrub') return;
    var id = STEPS[curStepIdx()].id;
    if (id !== 'cleanse' || !S.cln.hold || S.cln.stage >= 3) { S.drag = null; return; }
    var cl = S.cln, zn = scrubZone();
    var sx = uv.u * FW, sy = uv.v * FH;
    if (d.lu == null) { d.lu = uv.u; d.lv = uv.v; return; }
    var dx = (uv.u - d.lu) * FW, dy = (uv.v - d.lv) * FH;
    d.lu = uv.u; d.lv = uv.v;
    if (!cl.swabOnZone) { toast('먼저 [새 소독솜]을 이 구역으로 끌어다 놓으세요', 'info'); return; }
    if (Math.abs(sx - zn.cx) > zn.rx * 1.25 + 8 || Math.abs(sy - zn.cy) > zn.ry * 1.25 + 8) return;
    if (Math.abs(dx) + Math.abs(dy) < 0.6) return;
    if (dy > 0) {
      cl.scrub = Math.min(SCRUB_NEED, (cl.scrub || 0) + dy);
      cl.up = 0;
    } else if (dy < 0) {
      cl.up = (cl.up || 0) + (-dy);
      if (cl.up >= SCRUB_UP_TOL) {
        cl.up = 0; cl.scrub = 0;
        addErr('cln-rub', '왕복으로 문지르면 닦은 부위를 다시 오염시켜요 — 위에서 아래로 한 방향으로 한 번만 닦으세요', 'cln-rub', 2);
        paintOverlay(); instRefresh(); return;
      }
    }
    if (cl.scrub >= SCRUB_NEED - 1e-6) { completeScrubStage(); return; }
    updateScrubUI();
  }

  function sceneForStep() {
    var i = curStepIdx(), id = STEPS[i].id;
    if (id === 'prep') return cartScene();
    if (id === 'check' || id === 'position') return drapeScene();
    if (id === 'openkit' || id === 'gloves') return kitScene();
    if (id === 'cleanse') return drapeScene();
    if (id === 'insert') return modelScene();
    if (id === 'balloon') return balloonScene();
    if (id === 'anchor') return anchorScene();
    if (id === 'aftercare') return wasteScene();
    if (id === 'recordstep') return thighScene();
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
      h += '<div class="fc-card fc-rxcard" id="fc-rxcard">' +
        '<div class="t">📋 유치도뇨 처방 · <span class="fc-rxtp">FC</span></div>' +
        '<div class="rxline">' + esc(rxSummary()) + '</div>' +
        '<div class="rxsub">' + esc(S.patient.name) + ' (' + esc(S.patient.sex) + '/' + esc(S.patient.age) + ') · ' + esc(S.patient.room) + ' · ' + esc(S.patient.regNo) + '</div>' +
        '<div class="rxsub rxneed">Foley 카테터 · 증류수 10mL 주사기 · 폐쇄배액 소변주머니 · 반창고 — 필요 물품 ' + okN + '개</div>' +
        '</div>';
      h += '<div class="fc-chip fc-countchip">🧺 담은 물품 <b id="fc-cnt">' + S.prep.sel.length + '</b> / ' + okN + '</div>';
      S.prep.sel.forEach(function (idx, k) {
        var it = S.items[idx]; var sl = PREP_SLOTS[k] || PREP_SLOTS[13];
        h += '<div class="fc-slot sm" style="left:' + (sl[0] * 100) + '%;top:' + (sl[1] * 100) + '%;"><span class="ic">' + ic(it.icon) + '</span><b>' + esc(it.name) + '</b></div>';
      });
    } else if (id === 'check') {
      var c = S.check;
      h += checkPanelHTML();
      h += dzone('fc-zone', 'name', ZS.check.name[0], ZS.check.name[1], ZS.zr, '처방지<br>성명 ' + esc(S.patient.name), c.matched.name ? 'done' : '');
      h += dzone('fc-zone', 'reg', ZS.check.reg[0], ZS.check.reg[1], ZS.zr, '처방지<br>등록번호 ' + esc(S.patient.regNo), c.matched.reg ? 'done' : '');
      if (!(c.matched.name && c.matched.reg)) h += ditem('band', ZS.check.band[0], ZS.check.band[1], fcIcon('band'), '입원팔찌', S.armed === 'band' ? 'armed' : '');
      h += dhot('fc-cq', 'open', ZS.check.ask[0], ZS.check.ask[1], bubInner('💬', '성함 질문', '“성함이 어떻게 되세요?”'), 'fc-bub' + (c.openQ === 'open' ? ' on' : ''), '개방형 질문');
      h += dhot('fc-cq', 'closed', ZS.check.trap[0], ZS.check.trap[1], bubInner('🚫', '폐쇄형 질문', '“OO 님 맞으세요?” −2'), 'fc-bub fc-bub-bad' + (c.trapClosed ? ' bad' : ''), '폐쇄형 질문 함정');
      h += dhot('fc-curtain', null, ZS.cur[0], ZS.cur[1], bubInner('🪟', c.curtain ? '커튼 닫힘' : '커튼 닫기', c.curtain ? '프라이버시 ✓' : '프라이버시 보호'), 'fc-bub' + (c.curtain ? ' on' : ''), '커튼 닫기');
    } else if (id === 'position') {
      h += posCardHTML();
      h += dzone('fc-zone', 'pat', ZS.pos.pat[0], ZS.pos.pat[1], ZS.zr, '윗이불 접어<br>최소 노출', S.pos.cover ? 'done' : '');
      if (!S.pos.cover) h += ditem('blanket', ZS.pos.blanket[0], ZS.pos.blanket[1], fcIcon('blanket'), '윗이불', S.armed === 'blanket' ? 'armed' : '');
      h += dhot('fc-curtain', null, ZS.cur[0], ZS.cur[1], bubInner('🪟', S.check.curtain ? '커튼 닫힘' : '커튼 닫기', S.check.curtain ? '프라이버시 ✓' : '프라이버시 보호'), 'fc-bub' + (S.check.curtain ? ' on' : ''), '커튼 닫기');
    } else if (id === 'openkit') {
      var kt = S.kit, fl = kt.flaps;
      h += kitCardHTML();
      if (!kt.drape) {
        h += dzone('fc-zone', 'drape', ZS.kit.drapeZ[0], ZS.kit.drapeZ[1], 50, '방수포<br>둔부 밑', '');
      } else if (!kt.opened) {
        h += dzone('fc-zone', 'set', ZS.kit.set[0], ZS.kit.set[1], 56, '유치도뇨 세트<br>쟁반에 펼치기', '');
      } else {
        if (fl.indexOf('far') < 0) h += dhot(null, null, ZS.kit.far[0], ZS.kit.far[1], bubInner('📄', '① 먼 쪽 날개', '0.45초 누르기'), 'fc-bub', '먼 쪽 날개 열기', 'flapFar');
        if (fl.indexOf('left') < 0) h += dhot(null, null, ZS.kit.left[0], ZS.kit.left[1], bubInner('📄', '② 왼쪽 날개', '0.45초 누르기'), 'fc-bub fc-bub-top', '왼쪽 날개 열기', 'flapLeft');
        if (fl.indexOf('right') < 0) h += dhot(null, null, ZS.kit.right[0], ZS.kit.right[1], bubInner('📄', '③ 오른쪽 날개', '0.45초 누르기'), 'fc-bub', '오른쪽 날개 열기', 'flapRight');
        if (fl.indexOf('near') < 0) h += dhot(null, null, ZS.kit.near[0], ZS.kit.near[1], bubInner('📄', '④ 내 몸 쪽 날개', '0.45초 누르기'), 'fc-bub', '내 몸 쪽 날개 열기', 'flapNear');
        if (fl.length >= 4 && !kt.poured) h += dzone('fc-zone', 'cup', ZS.kit.cup[0], ZS.kit.cup[1], 50, '종지<br>소독액 붓기', '');
        if (kt.poured && !kt.pre.injected) h += dzone('fc-zone', 'preport', ZS.kit.port[0], ZS.kit.port[1], 50, '풍선 주입구<br>사전 점검', kt.pre.liq === 'dw' ? 'done' : '');
      }
    } else if (id === 'gloves') {
      var gl = S.glv;
      h += glvCardHTML();
      if (gl.cat !== 'foley') {
        h += dzone('fc-zone', 'cathzone', ZS.glv.zone[0], ZS.glv.zone[1], ZS.zr, '카테터<br>선택', '');
        h += ditem('foley', ZS.glv.fol[0], ZS.glv.fol[1], fcIcon('foley'), 'Foley ' + S.cathSize, S.armed === 'foley' ? 'armed' : '');
        h += ditem('nelaton', ZS.glv.nel[0], ZS.glv.nel[1], fcIcon('nelaton'), '넬라톤 6~7Fr', S.armed === 'nelaton' ? 'armed' : '');
        h += ditem('thick', ZS.glv.c18[0], ZS.glv.c18[1], fcIcon('thick'), 'Foley 22Fr', S.armed === 'thick' ? 'armed' : '');
      }
      if (gl.bag !== 'closed') h += dzone('fc-zone', 'bagzone', ZS.glv.bag[0], ZS.glv.bag[1], ZS.zr, '소변주머니<br>폐쇄배액 연결', '');
    } else if (id === 'cleanse') {
      var cl = S.cln;
      h += clnCardHTML();
      if (cl.hold && cl.stage < 3) {
        var zn = scrubZone(), stn = (S.patient.sex === '여' ? CLEANSE_F : CLEANSE_M)[cl.stage];
        var pctC = Math.round(clamp((cl.scrub || 0) / SCRUB_NEED, 0, 1) * 100);
        var lbTx = cl.swabOnZone ? '<b>' + esc(stn.n) + '</b><br>아래로 문지르기 ' + pctC + '%' : (cl.stage + 1) + '. ' + esc(stn.n) + '<br>새 소독솜을 끌어다 놓기';
        h += dscrub(zn.cx, zn.cy, zn.rx, zn.ry, 's' + cl.stage, lbTx, cl.swabOnZone ? '' : 'off');
        if (!cl.swabOnZone) h += ditem('fresh', ZS.cln.fresh[0], ZS.cln.fresh[1], fcIcon('swab'), '새 소독솜', S.armed === 'fresh' ? 'armed' : '');
        if (cl.usedOnStage) h += ditem('used', ZS.cln.used[0], ZS.cln.used[1], fcIcon('swab'), '사용한 솜', S.armed === 'used' ? 'armed' : '');
      }
    } else if (id === 'insert') {
      var ins = S.ins;
      h += insCardHTML();
      if (ins.phase === 'mis') {
        h += dzone('fc-zone', 'cathswap', ZS.ins.zone[0], ZS.ins.zone[1], ZS.zr, '새 카테터로<br>교체', '');
        h += ditem('newcath', ZS.ins.item[0], ZS.ins.item[1], fcIcon('newcath'), '새 카테터', S.armed === 'newcath' ? 'armed' : '');
      }
    } else if (id === 'balloon') {
      var b = S.bal;
      h += balCardHTML();
      if (b.syringe !== 'dw') {
        h += dzone('fc-zone', 'port', ZS.bal.port[0], ZS.bal.port[1], 50, '풍선<br>주입구', '');
        h += ditem('dwsyr', ZS.bal.dw[0], ZS.bal.dw[1], fcIcon('syringe'), '증류수 ' + BALLOON_ML + 'mL', S.armed === 'dwsyr' ? 'armed' : '');
        h += ditem('nssyr', ZS.bal.ns[0], ZS.bal.ns[1], fcIcon('nssyr'), '생리식염수', S.armed === 'nssyr' ? 'armed' : '');
        h += ditem('airsyr', ZS.bal.air[0], ZS.bal.air[1], fcIcon('airsyr'), '공기 주사기', S.armed === 'airsyr' ? 'armed' : '');
      }
    } else if (id === 'anchor') {
      var a = S.anc, femaleA = S.patient.sex === '여';
      h += ancCardHTML();
      if (!a.site) {
        h += dzone('fc-zone', 'zthigh', ZS.anc.zthigh[0], ZS.anc.zthigh[1], 50, '대퇴(허벅지 안쪽)<br>반창고 고정', '');
        h += dzone('fc-zone', 'zabd', ZS.anc.zabd[0], ZS.anc.zabd[1], 50, '하복부<br>반창고 고정', femaleA ? 'wrong' : '');
        h += ditem('tape', ZS.anc.tape[0], ZS.anc.tape[1], fcIcon('tape'), '반창고', S.armed === 'tape' ? 'armed' : '');
      } else if (a.pos !== 'frame') {
        h += dzone('fc-zone', 'bframe', ZS.anc.bframe[0], ZS.anc.bframe[1], 50, '침대 틀<br>방광보다 낮게', '');
        h += dzone('fc-zone', 'brail', ZS.anc.brail[0], ZS.anc.brail[1], 50, '침대 난간', 'wrong');
        h += dzone('fc-zone', 'bhigh', ZS.anc.bhigh[0], ZS.anc.bhigh[1], 50, '침상 위', 'wrong');
        h += dzone('fc-zone', 'bfloor', ZS.anc.bfloor[0], ZS.anc.bfloor[1], 50, '바닥', 'wrong');
        h += ditem('bag', ZS.anc.bag[0], ZS.anc.bag[1], fcIcon('urinebag'), '소변주머니', S.armed === 'bag' ? 'armed' : '');
      }
    } else if (id === 'aftercare') {
      var af = S.aft, w = af.waste;
      if (w.sorted.pack) h += '<div class="fc-binitem" style="left:20%;top:34%;"><span class="fc-bin-ic">' + ic('pack') + '</span></div>';
      if (w.sorted.gloves) h += '<div class="fc-binitem" style="left:74%;top:30%;"><span class="fc-bin-ic">' + ic('gloves') + '</span></div>';
      if (w.sorted.swab) h += '<div class="fc-binitem" style="left:80%;top:30%;"><span class="fc-bin-ic">' + ic('swab') + '</span></div>';
      h += afterCardHTML();
      if (af.restored && !af.measured) {
        h += dzone('fc-zone', 'measure', ZS.aft.zone[0], ZS.aft.zone[1], ZS.zr, '소변량<br>측정', '');
        h += ditem('urinal', ZS.aft.item[0], ZS.aft.item[1], fcIcon('urinal'), '소변기(측정용)', S.armed === 'urinal' ? 'armed' : '');
      }
    } else if (id === 'recordstep') {
      h += recordStepCardHTML();
      h += '<div class="fc-chip fc-bpchip" style="left:auto;right:2%;top:2%;">유치도뇨 완료 · 배액 ' + fmtVol(S.urineVol) + 'mL</div>';
    }
    var __scV = null; try { var __pv = M.refs.ov.querySelector('#fc-verifypanel'); if (__pv) __scV = __pv.scrollTop; } catch (ePv) {}
    M.refs.ov.innerHTML = h;
    if (__scV != null) { try { var __pv2 = M.refs.ov.querySelector('#fc-verifypanel'); if (__pv2) __pv2.scrollTop = __scV; } catch (ePv2) {} }
  }

  function toolsOf(id) {
    if (id === 'openkit') return [
      { key: 'drape', name: '방수포', sub: '둔부 밑에 깔기', kind: 'drape' },
      { key: 'dset', name: '유치도뇨 세트', sub: '쟁반에 펼치기', kind: 'dset' },
      { key: 'antiseptic', name: '소독액(베타딘)', sub: '종지에 붓기', kind: 'antiseptic' },
      { key: 'dwsyr', name: '증류수 ' + BALLOON_ML + 'mL 주사기', sub: '풍선 주입구에 연결', kind: 'syringe' },
      { key: 'nssyr', name: '생리식염수 주사기', sub: '함정 −2', kind: 'nssyr' },
      { key: 'airsyr', name: '공기 주사기', sub: '함정 −2', kind: 'airsyr' }
    ];
    if (id === 'gloves') return [{ key: 'bag', name: '소변주머니(폐쇄배액)', sub: '[연결] 칸으로 끌기', kind: 'urinebag' }];
    if (id === 'cleanse') return [{ key: 'hole', name: '공포(hole towel)', sub: '외음부 위에 덮기', kind: 'holetowel' }];
    if (id === 'aftercare') return [
      { key: 'gloves', name: '벗은 멸균장갑', sub: '의료폐기물(체액 접촉)', kind: 'gloves' },
      { key: 'swab', name: '소독솜·마른 거즈', sub: '의료폐기물(체액 접촉)', kind: 'swab' },
      { key: 'pack', name: '세트 겉포장·주사기 포장', sub: '일반 폐기물함', kind: 'pack' }
    ];
    return null;
  }

  function toolDone(key) {
    var id = STEPS[curStepIdx()].id;
    if (id === 'openkit') {
      if (key === 'drape') return !!S.kit.drape;
      if (key === 'dset') return !!S.kit.opened;
      if (key === 'antiseptic') return !!S.kit.poured;
      if (key === 'dwsyr') return S.kit.pre.liq === 'dw';
      return false;
    }
    if (id === 'gloves') return key === 'bag' ? S.glv.bag === 'closed' : false;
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
        list.insertAdjacentHTML('beforeend', '<button type="button" class="fc-tray-item' + (on ? ' sel' : '') + (bad ? ' bad' : '') + '" data-tool="item" data-i="' + it.i + '"><span class="tic">' + fcIcon(it.icon) + '</span><b>' + esc(it.name) + '</b><small>' + badTxt + '</small></button>');
      });
    } else if (toolsOf(id) && toolsOf(id).length) {
      M.refs.tray.classList.remove('hidden'); list.classList.add('single');
      M.refs.trayTitle.textContent = '이번 단계 도구'; M.refs.traySub.textContent = '눌러서 고른 뒤 무대를 누르거나, 그대로 끌어다 놓으세요';
      toolsOf(id).forEach(function (tl) {
        var done = toolDone(tl.key), armed = S.armed === tl.key;
        list.insertAdjacentHTML('beforeend', '<button type="button" class="fc-tray-item' + (armed ? ' armed' : '') + (done ? ' sel' : '') + '" data-tool="' + tl.key + '"><span class="tic">' + fcIcon(tl.kind) + '</span><b>' + esc(tl.name) + '</b><small>' + (done ? '완료 ✓' : armed ? '무대를 누르세요' : esc(tl.sub)) + '</small></button>');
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

  function posReady() { var p = S.pos; return S.check.curtain && p.knee >= S.kneeLo && p.knee <= S.kneeHi && p.cover; }

  function kitReady() { var k = S.kit, p = k.pre || {}; return k.drape && k.opened && k.flaps.length === 4 && k.poured && p.liq === 'dw' && p.injected && p.withdrawn; }

  function glvReady() { var g = S.glv; return g.inner && g.second && g.cat === 'foley' && g.clamp && g.lub >= S.lubLo && g.lub <= S.lubHi && g.bag === 'closed'; }

  function clnReady() { var c = S.cln; return c.hole && c.hold && c.stage >= 3; }

  function balReady() { return !!(S.bal && S.bal.done); }

  function ancReady() { var a = S.anc; return !!a.site && a.loop === 'loop' && a.clampOff && a.pos === 'frame' && a.done; }

  function paintCta() {
    if (!M) return;
    var i = curStepIdx(), id = STEPS[i].id, h = '';
    if (S.complete) {
      h = '<button type="button" class="fc-cta sub" data-act="fc-count-skip">바로 다음 →</button>';
      M.refs.cta.innerHTML = h; return;
    }
    if (id === 'prep') {
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      var ready = S.prep.sel.length >= okN;
      h = '<button type="button" class="fc-cta" data-act="fc-prep-done"' + (ready ? '' : ' disabled') + '>준비 완료 →</button>';
    } else if (id === 'check') {
      h = '<button type="button" class="fc-cta" data-act="fc-check-done"' + (checkReady() ? '' : ' disabled') + '>확인 완료 →</button>';
    } else if (id === 'position') {
      h = '<button type="button" class="fc-cta" data-act="fc-pos-done">자세 완료 →</button>';
    } else if (id === 'openkit') {
      h = '<button type="button" class="fc-cta" data-act="fc-kit-done"' + (kitReady() ? '' : ' disabled') + '>개봉 완료 →</button>';
    } else if (id === 'gloves') {
      h = '<button type="button" class="fc-cta" data-act="fc-glv-done"' + ((S.glv.inner && S.glv.second && S.glv.cat === 'foley' && S.glv.clamp) ? '' : ' disabled') + '>준비 완료 →</button>';
    } else if (id === 'cleanse') {
      h = '<button type="button" class="fc-cta" data-act="fc-cln-done"' + (clnReady() ? '' : ' disabled') + '>소독 완료 →</button>';
    } else if (id === 'insert') {
      if (S.ins.phase === 'c') h = '<button type="button" class="fc-cta sub" data-act="fc-ins-to-bal">다음: 풍선 팽창 →</button>';
    } else if (id === 'balloon') {
      if (balReady()) h = '<button type="button" class="fc-cta" data-act="fc-bal-done">고정 확인 완료 →</button>';
    } else if (id === 'anchor') {
      if (ancReady()) h = '<button type="button" class="fc-cta" data-act="fc-anc-done">고정 완료 →</button>';
    } else if (id === 'aftercare') {
      var a = S.aft;
      if (a.restored && a.measured && a.waste.done && !S.hyg3.done) h = '<button type="button" class="fc-cta" data-act="fc-final-hyg">마무리 손위생</button>';
      else if (a.restored && a.measured && a.waste.done && S.hyg3.done && !S.record.open && !S.done) h = '<button type="button" class="fc-cta" data-act="fc-open-record">간호기록지 작성 →</button>';
    } else if (id === 'recordstep') {
      h = '<button type="button" class="fc-cta" data-act="fc-open-record">간호기록지 작성 →</button>';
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
    if (id === 'position') setSliderUI('fc-knee', S.pos.knee, KNEE_MAX, S.kneeLo, S.kneeHi);
    if (id === 'gloves') setSliderUI('fc-lub', S.glv.lub, LUB_MAX, S.lubLo, S.lubHi);
    if (id === 'insert') {
      if (S.ins.phase === 'a') setSliderUI('fc-dep', S.ins.depth, INS_MAX, S.insLo, S.insHi);
      if (S.ins.phase === 'b') setSliderUI('fc-ext', S.ins.extra, EXTRA_MAX, EXTRA_LO, EXTRA_HI);
    }
    if (id === 'balloon') setSliderUI('fc-bal', S.bal.ml, BAL_MAX, BAL_LO, BAL_HI);
    if (id === 'anchor') {
      var dv = $('fc-drnvol'); if (dv) dv.textContent = fmtVol(S.anc.vol) + ' mL';
      var db = $('fc-drainbar'); if (db) db.style.width = Math.round(clamp(S.anc.t / DRAIN_T, 0, 1) * 100) + '%';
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
    } else if (!S.done) {
      if (S.hold) tickHold(dt);
      if (id === 'anchor') tickAnchor(dt);
    }
    updateLive();
    M.raf = requestAnimationFrame(loop);
  }

  function maybeDrain() {
    if (!S || STEPS[curStepIdx()].id !== 'anchor') return;
    var a = S.anc;
    if (a.pos === 'frame' && a.clampOff && !a.draining && !a.done) { a.draining = true; a.t = 0; a.vol = 0; }
  }

  function tickAnchor(dt) {
    var a = S.anc; if (!a || !a.draining) return;
    a.t = Math.min(DRAIN_T, a.t + dt);
    a.vol = Math.min(S.urineVol, Math.round(S.urineVol * a.t / DRAIN_T));
    if (a.t >= DRAIN_T) {
      a.t = DRAIN_T; a.vol = S.urineVol; a.draining = false; a.done = true;
      fx('ok');
      toast('소변 ' + fmtVol(S.urineVol) + 'mL 배액 완료 ✓ — ' + S.urineLook + (S.oligoCase ? ' · 소변량 적음: 시간당 소변량 확인·의사 보고' : ''), 'ok');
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
    var f = document.querySelector('.fc-hyg-frame'); if (!f) return;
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
    var bar = document.querySelector('.fc-hyg-bar i'); if (bar) bar.style.width = Math.round(hy.prog * 100) + '%';
    var pct = document.getElementById('fc-hyg-pct'); if (pct) pct.textContent = Math.round(hy.prog * 100) + '%';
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
    var h = '<div class="fc-cover" id="fc-hyg-cover"><div class="fc-hygcard">' +
      '<div class="fc-hyg-hd"><b>🧼 손위생</b><span class="stp">' + (hy.phase === 'idle' ? methodName : (hy.step + 1) + ' / 6 · ' + cur.n) + '</span><button type="button" class="x" data-act="fc-hyg-close" aria-label="닫기">×</button></div>' +
      '<div class="fc-hyg-body">' +
        '<div class="fc-hyg-frame" id="fc-hyg-frame" data-method="' + esc(hy.method || 'gel') + '">' +
          '<svg class="fc-hyg-svg" viewBox="0 0 990 605" aria-hidden="true">' + handsHygSVG() + '</svg>' +
          '<img class="fc-hyg-img" id="fc-hyg-img" src="assets/iv/hyg_scene.webp" alt="손위생 일러스트" draggable="false">' +
          (cur ? '<div class="fc-hyg-ring" id="fc-hyg-ring" style="left:' + (cur.cx * 100) + '%;top:' + (cur.cy * 100) + '%;width:30%;height:48%;"><span>' + esc(cur.n) + ' · ' + esc(cur.s) + '</span></div>' : '') +
        '</div>' +
        '<div class="fc-hyg-side">';
    if (hy.phase === 'idle') {
      h += '<div class="fc-hyg-step">' + methodName + '</div><div class="fc-hyg-sub">손씻기 6단계 순서대로 수행합니다. <b>시작하기</b>를 누른 뒤, 파란 원 안에서 손가락을 <b>위아래·좌우로 문지르세요</b>. 가만히 누르고만 있으면 진행되지 않아요.</div>' +
        '<ol class="fc-hyg-list">' + HYG_STEPS.map(function (s, k) { return '<li><span class="n">' + (k + 1) + '</span>' + esc(s.n) + ' — ' + esc(s.d) + '</li>'; }).join('') + '</ol>' +
        '<div class="fc-hyg-cta"><button type="button" data-act="fc-hyg-start">시작하기 →</button></div>';
    } else {
      h += '<div class="fc-hyg-step">' + (hy.step + 1) + '. ' + esc(cur.n) + '</div><div class="fc-hyg-sub">' + esc(cur.d) + '</div>' +
        '<div class="fc-hyg-bar"><i style="width:' + Math.round((hy.prog || 0) * 100) + '%"></i></div>' +
        '<div class="fc-hyg-sub">👆 왼쪽 그림의 파란 원 안에서 손가락을 <b>좌우·위아래로 문지르세요</b> · <em id="fc-hyg-pct">' + Math.round((hy.prog || 0) * 100) + '%</em></div>' +
        '<ol class="fc-hyg-list">' + HYG_STEPS.map(function (s, k) { var cls = hy.doneSteps.indexOf(k) >= 0 ? 'done' : k === hy.step ? 'on' : ''; return '<li class="' + cls + '"><span class="n">' + (k + 1) + '</span>' + esc(s.n) + '</li>'; }).join('') + '</ol>';
    }
    h += '</div></div></div></div>';
    return h;
  }

  function emrHTML() {
    var p = S.patient, e = S.emr || {};
    return '<div class="fc-emr" id="fc-emr"><div class="fc-emr-hd"><b>📋 EMR 전자 의무기록</b><button type="button" class="x" data-act="fc-emr-close" aria-label="EMR 닫기">×</button></div>' +
      '<div class="fc-emr-sec"><div class="h">대상자</div>' +
        '<div class="fc-emr-row"><span>성명</span><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div>' +
        '<div class="fc-emr-row"><span>등록번호</span><b>' + esc(p.regNo) + '</b></div>' +
        '<div class="fc-emr-row"><span>생년월일</span><b>' + esc(p.birth) + '</b></div>' +
        '<div class="fc-emr-row"><span>병실</span><b>' + esc(p.room) + '</b></div>' +
        '<div class="fc-emr-row"><span>진단명</span><b>' + esc(p.dx) + '</b></div>' +
        '<div class="fc-emr-row"><span>알레르기</span><b>' + esc(p.allergy || '없음') + '</b></div>' +
        '<div class="fc-emr-row"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div>' +
        '<div class="fc-emr-row"><span>활력징후</span><b>BT ' + fmt1(S.vitals.bt) + '℃ · PR ' + S.vitals.hr + ' · RR ' + S.vitals.rr + ' · BP ' + S.vitals.sys + '/' + S.vitals.dia + ' · SpO₂ ' + S.vitals.spo2 + '%</b></div></div>' +
      '<div class="fc-emr-sec"><div class="h">유치도뇨 처방</div>' +
        '<div class="fc-emr-rx">' + esc(S.rxText) + '</div>' +
        (e.order ? '<div class="fc-emr-row" style="margin-top:4px;"><span>처방</span><b>' + esc(e.order) + '</b></div>' : '') +
        (e.note ? '<div class="fc-emr-row"><span>주의</span><b>' + esc(e.note) + '</b></div>' : '') +
        '<div class="fc-emr-row"><span>사용 카테터</span><b>양방향 Foley ' + esc(S.cathSize) + ' · 풍선 멸균증류수 ' + BALLOON_ML + 'mL</b></div>' +
        '<div class="fc-emr-row"><span>고정</span><b>' + (S.patient.sex === '여' ? '대퇴(허벅지)' : '하복부') + ' · 여유 루프 · 소변주머니 침대 프레임(방광보다 낮게)</b></div>' +
        '<div class="fc-emr-row"><span>원칙</span><b>무균술 · 커튼 프라이버시 · 폐쇄배액 유지 · 역류 방지(방광보다 낮게) · 바닥에 닿지 않게</b></div></div>' +
      '</div>';
  }

  function respTextOf() {
    if (S.painCase && S.bal.painFixed) return '풍선 팽창 시 통증을 호소함 — 즉시 흡인·더 삽입 후 재주입, 이후 불편감 없음';
    if (S.misIns && S.turbid) return '질 오삽입 확인 후 새 카테터로 교체 · 배뇨통·잔뇨감을 호소함 — 혼탁 소변 확인';
    if (S.misIns) return '질 오삽입 확인 후 새 카테터로 교체 — 이상 반응 없음';
    if (S.turbid) return '배뇨통·잔뇨감을 호소함 — 혼탁 소변 확인';
    if (S.oligoCase) return '소변량이 적음을 확인 — 불편감은 호소하지 않음 (시간당 소변량 관찰)';
    return '이상 반응 없음 (삽입 후 편안함을 호소함)';
  }

  function vitalsLine(v) { return v ? ('BT ' + fmt1(v.bt) + '℃ · PR ' + v.hr + ' · RR ' + v.rr + ' · BP ' + v.sys + '/' + v.dia) : '—'; }

  function recordHTML() {
    var r = S.record, p = S.patient, v = S.vitals;
    var RCHECKS = recordChecks();
    var doneN = r.checks.filter(Boolean).length;
    var female = p.sex === '여';
    var h = '<div class="fc-cover" id="fc-rec-cover"><div class="fc-record">' +
      '<div class="fc-rec-hd"><b>🗒 간호기록지 · 유치도뇨</b><span class="stamp">' + stampText() + '</span><button type="button" class="x" data-act="fc-rec-close" aria-label="기록지 닫기" style="margin-left:8px;width:28px;height:28px;border-radius:50%;border:1.5px solid #cfe0ec;background:#fff;font-weight:800;color:#24383c;">×</button></div>' +
      '<div class="fc-rec-body">' +
        '<div class="fc-rec-info"><div><small>대상자</small><b>' + esc(p.name) + ' (' + esc(p.sex) + '/' + esc(p.age) + ')</b></div><div><small>등록번호</small><b>' + esc(p.regNo) + '</b></div><div><small>진단</small><b>' + esc(p.dx) + '</b></div><div><small>병실</small><b>' + esc(p.room) + '</b></div></div>' +
        '<div class="fc-rec-cc"><span>주호소(c.c)</span><b>' + esc(p.cc) + '</b></div>' +
        '<div class="fc-rec-sec"><div class="lb">유치도뇨 기록 <em>직접 확인·수행한 내용</em></div><div class="fc-rec-grid">' +
          '<div class="fc-rec-field"><span>처방 · 목적</span><b>' + esc(rxSummary()) + ' · ' + esc(p.dx) + '</b></div>' +
          '<div class="fc-rec-field"><span>삽입 시각 · 카테터</span><b>' + esc(S.insertTime || stampText()) + ' · 양방향 Foley ' + esc(S.cathSize) + '</b></div>' +
          '<div class="fc-rec-field"><span>삽입 깊이</span><b>' + S.insLo + '~' + S.insHi + 'cm 삽입 후 ' + (S.ins.extra || '2') + 'cm 추가 삽입' + (S.misIns ? ' (질 오삽입 → 즉시 폐기·새 카테터 교체)' : '') + '</b></div>' +
          '<div class="fc-rec-field"><span>풍선</span><b>멸균증류수 ' + BALLOON_ML + 'mL' + (S.painCase ? ' · 팽창 시 통증 → 즉시 흡인·1~2cm 더 삽입 후 재주입' : ' · 살짝 당겨 고정 확인') + '</b></div>' +
          '<div class="fc-rec-field"><span>배액 소변량 · 색 · 양상</span><b>' + fmtVol(S.urineVol) + 'mL · ' + esc(S.urineLook) + (S.oligoCase ? ' · 적은 양(시간당 소변량 확인·보고)' : '') + '</b></div>' +
          '<div class="fc-rec-field"><span>고정 · 소변주머니</span><b>' + (female ? '대퇴(허벅지)' : '하복부') + ' · 여유 루프 · 침대 프레임(방광보다 낮은 위치, 바닥에 닿지 않게)</b></div>' +
          '<div class="fc-rec-field"><span>체위 · 프라이버시</span><b>' + (female ? '배횡와위' : '앙와위') + ' · 커튼 닫음' + (S.aft.restored ? ' · 원상복귀 ✓' : '') + '</b></div>' +
          '<div class="fc-rec-field"><span>V/S</span><b>' + esc(vitalsLine(v)) + '</b></div>' +
          '<div class="fc-rec-field"><span>대상자 반응</span><b>' + esc(respTextOf()) + '</b></div>' +
          '<div class="fc-rec-field"><span>폐기물</span><b>소독솜·거즈·벗은 멸균장갑 → 의료폐기물 · 세트 겉포장·주사기 포장 → 일반 폐기물함</b></div>' +
        '</div></div>' +
        '<div class="fc-rec-sec"><div class="lb">수행 내용 <em>' + doneN + ' / ' + RCHECKS.length + '</em></div><div class="fc-rec-checks">';
    RCHECKS.forEach(function (t, i) {
      var on = !!r.checks[i];
      h += '<button type="button" class="fc-rec-check' + (on ? ' on' : '') + '" data-act="fc-rec-check" data-i="' + i + '"><span class="box">' + (on ? '✓' : '') + '</span><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div>' +
        '<div class="fc-rec-sec"><div class="lb">대상자 반응 <em>' + (r.resp ? '선택됨' : '선택 필요') + '</em></div><div class="fc-rec-resps">';
    RECORD_RESPS_UI.forEach(function (t) { h += '<button type="button" class="fc-rec-resp' + (r.resp === t ? ' on' : '') + '" data-act="fc-rec-resp" data-v="' + esc(t) + '">' + esc(t) + '</button>'; });
    h += '</div></div>' +
        '<div class="fc-rec-sec"><div class="lb">특이사항 <em>(선택)</em></div><textarea class="fc-rec-note" id="fc-rec-note" rows="2" placeholder="특이사항·교육 내용을 적어 주세요">' + esc(r.note) + '</textarea></div>' +
      '</div>' +
      '<div class="fc-rec-ft"><span>모든 수행 내용을 체크하고 대상자 반응을 선택하면 기록을 마칠 수 있어요.</span><button type="button" data-act="fc-rec-submit"' + (doneN === RCHECKS.length && r.resp ? '' : ' disabled') + '>기록 완료 · 성적표 보기 →</button></div>' +
      '</div></div>';
    return h;
  }

  var RECORD_RESPS_UI = ['이상 반응 없음', '삽입 후 편안함을 호소함', '풍선 팽창 시 통증을 호소함 — 즉시 흡인·더 삽입 후 호전', '유치 후 불편감을 호소함'];

  function resultHTML() {
    var R = S.result; if (!R) return '';
    var pct = R.pct, circ = 2 * Math.PI * 36, off = circ * (1 - pct / 100);
    var h = '<div class="fc-cover" id="fc-res-cover"><div class="fc-result">' +
      '<div class="fc-res-top">' +
        '<div class="fc-ring ' + (R.pass ? 'pass' : 'fail') + '"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + pct + '<small>점</small></b></div>' +
        '<div class="fc-res-title"><div class="k">핵심기본간호술 4.1판 · 평가항목 10</div><h2>10 유치도뇨</h2><p>' + stampText() + ' · 소요 ' + mmss(R.elapsed) + '</p><span class="fc-res-badge ' + (R.pass ? 'pass' : 'fail') + '">' + (R.pass ? '합격 · 80점 이상' : '재연습 필요 · 80점 미만') + '</span></div>' +
      '</div>' +
      '<div class="fc-res-body">' +
        '<div class="fc-res-stats"><div><small>감점</small><b>' + (100 - pct) + '점</b></div><div><small>감점 항목</small><b>' + R.deductions.length + '건</b></div><div><small>최고 점수</small><b>' + (R.best != null ? R.best : pct) + '점</b></div></div>' +
        '<div class="fc-res-sec"><div class="h">11단계 수행 결과</div>';
    R.steps.forEach(function (s) {
      h += '<div class="fc-res-step ' + (s.ok ? 'ok' : '') + '"><span class="n">' + s.no + '</span><span class="t">' + esc(s.tag) + '</span><span class="p' + (s.ok ? '' : ' minus') + '">' + (s.ok ? '100' : s.pts) + '점</span></div>';
    });
    h += '</div><div class="fc-res-sec"><div class="h">감점 내역</div>';
    if (!R.deductions.length) h += '<div class="fc-res-none">감점 없음 — 완벽한 수행입니다! 🎉</div>';
    else R.deductions.forEach(function (d) { h += '<div class="fc-res-err"><b>−' + d.pts + '</b><span>[' + esc(d.step) + '] ' + esc(d.text) + '</span></div>'; });
    h += '</div></div>' +
      (window.NS_CLINICAL_TIPS ? NS_CLINICAL_TIPS.simResultHTML(10) : '') +
      '<div class="fc-res-ft"><button type="button" class="retry" data-act="fc-retry">다시 연습하기</button><button type="button" class="exit" data-act="fc-exit">확인 · 나가기</button></div>' +
      '</div></div>';
    return h;
  }

  function exitAskHTML() {
    return '<div class="fc-cover fc-exitcover" id="fc-exitcover"><div class="fc-exitcard" role="dialog" aria-modal="true" aria-labelledby="fc-exit-title">' +
      '<div class="fc-exit-ic" aria-hidden="true">!</div>' +
      '<h3 id="fc-exit-title">실습을 나갈까요?</h3>' +
      '<p>현재 진행 상황은 저장되지 않습니다.</p>' +
      '<div class="fc-exit-actions"><button type="button" class="stay" data-act="fc-exit-stay">계속 연습</button><button type="button" class="leave" data-act="fc-exit-leave">나가기</button></div>' +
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
    var __hi = M.refs.fx.querySelector('#fc-hyg-img');
    if (__hi) {
      if (__hi.complete && __hi.naturalWidth === 0) { if (__hi.parentNode) __hi.parentNode.classList.add('hyg-img-failed'); }
      __hi.addEventListener('error', function () { if (__hi.parentNode) __hi.parentNode.classList.add('hyg-img-failed'); });
    }
  }

  function enterStep(i) {
    i = clamp(Number(i) || 0, 0, 10);
    S.stepIdx = i; S.phase = i === 0 ? 'prep' : 'run'; S.armed = null; S.drag = null; S.emrOpen = false; S.complete = null; S.hold = null; S.holdP = {};
    var id = STEPS[i].id;
    if (id === 'position') S.pos = newPos();
    if (id === 'openkit') S.kit = newKit();
    if (id === 'gloves') S.glv = newGlv();
    if (id === 'cleanse') S.cln = newCln();
    if (id === 'insert') S.ins = newIns();
    if (id === 'balloon') S.bal = newBal();
    if (id === 'anchor') S.anc = newAnc();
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
    S.drag = null; S.armed = null; S.hold = null;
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
    try { if (M.bridge && M.bridge.finishPractice) saved = M.bridge.finishPractice(10, { pct: S.score, pass: pass, elapsed: elapsed }); } catch (e) {}
    S.done = true; S.phase = 'done'; S._guardArmed = false; if (M) M.guardArmed = false;
    S.result = {
      pct: S.score, pass: pass, elapsed: elapsed, deductions: S.deductions.slice(),
      steps: S.stepLog.map(function (x, k) { return { no: k + 1, tag: stepTag(k), ok: x.ok, pts: x.pts }; }),
      best: saved && saved.best != null ? saved.best : S.score
    };
    paintCta(); syncModals();
  }

  function retry() {
    var boot = M.bridge.boot(10, true);
    S = buildState(boot, M.bridge); S._once = {};
    window.__FC2_SESSION = { key: (window.__FC2_SESSION && window.__FC2_SESSION.key) || '10fc|practice', S: S };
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
    M.homeBtn = M.root.querySelector('.fc-home');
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
    if (!M.ghost) { M.ghost = document.createElement('div'); M.ghost.className = 'fc-ghost'; M.root.appendChild(M.ghost); }
    M.ghost.innerHTML = fcIcon(kind); M.ghost.style.left = x + 'px'; M.ghost.style.top = y + 'px'; M.ghost.style.display = 'block';
  }

  function ghostHide() { if (M.ghost) M.ghost.style.display = 'none'; }

  function toolKind(key) { var id = STEPS[curStepIdx()].id, tl = toolsOf(id) || []; for (var k = 0; k < tl.length; k++) if (tl[k].key === key) return tl[k].kind; return 'box'; }

  function toolName(key) { var id = STEPS[curStepIdx()].id, tl = toolsOf(id) || []; for (var k = 0; k < tl.length; k++) if (tl[k].key === key) return tl[k].name; return key; }

  function setSliderFromClient(prefix, max, cy, cx, vertical) {
    var tr = document.getElementById(prefix + 'track'); if (!tr) return;
    var r = tr.getBoundingClientRect();
    var u = vertical ? clamp((r.bottom - cy) / r.height, 0, 1) : clamp((cx - r.left) / r.width, 0, 1);
    var val = Math.round(u * max);
    if (prefix === 'fc-knee') S.pos.knee = val;
    else if (prefix === 'fc-lub') S.glv.lub = val;
    else if (prefix === 'fc-dep') S.ins.depth = val;
    else if (prefix === 'fc-ext') S.ins.extra = val;
    else if (prefix === 'fc-bal') S.bal.ml = val;
    updateLive(); paintOverlay(); paintCta(); instRefresh();
  }

  function onPointerDownRoot(e) {
    if (!M || !S) return;
    var t = e.target;
    if (t.id === 'fc-hyg-cover') { closeHyg(); return; }
    if (t.id === 'fc-exitcover') { M._exitBgAt = performance.now(); return; }
    if (t.closest && t.closest('.fc-hyg-frame')) {
      var hy = hygState();
      if (hy && hy.open && hy.phase === 'step') {
        var hyF = t.closest('.fc-hyg-frame'); var hyR = hyF.getBoundingClientRect();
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
    if (t.closest && t.closest('#fc-fx')) return;
    if (S.complete && t.closest && t.closest('#fc-frame')) return;
    var i = curStepIdx(), id = STEPS[i].id;
    /* ── 트레이 항목 ── */
    var trIt = t.closest && t.closest('.fc-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key0 = trIt.getAttribute('data-tool');
      if (key0 === 'item' || !key0) return;
      if (toolDone(key0)) return;
      S.drag = { mode: 'tray', key: key0, x0: e.clientX, y0: e.clientY, moved: false, kind: toolKind(key0) };
      return;
    }
    /* ── 홀드 버튼 (도크 · 무대 공용) ── */
    var hb = t.closest && t.closest('[data-hold]');
    if (hb) {
      if (S.complete || S.hold) return;
      var hk = hb.getAttribute('data-hold');
      if (!holdAllowed(hk)) { holdDenied(hk); return; }
      S.hold = { k: hk }; S.holdP[hk] = 0; hb.classList.add('holding'); updateHoldBars(hk, 0); M._holdDown = { x: e.clientX, y: e.clientY, at: performance.now() };
      try { e.preventDefault(); } catch (erH) {}
      return;
    }
    /* ── 드래그 아이템 ── */
    var di = t.closest && t.closest('.fc-ditem');
    if (di) {
      if (S.complete) return;
      var dk = di.getAttribute('data-drag');
      S.drag = { mode: 'ditem', k: dk, x0: e.clientX, y0: e.clientY, moved: false, icon: ditemIcon(dk) };
      try { e.preventDefault(); } catch (erD) {}
      return;
    }
    /* ── 회음부 소독 문지름 구역 ── */
    var scz = t.closest && t.closest('.fc-scrubzone');
    if (scz) {
      if (S.complete) return;
      if (id === 'cleanse' && S.cln.hold && S.cln.stage < 3) {
        if (!S.cln.swabOnZone) { toast('먼저 [새 소독솜]을 점선 구역으로 끌어다 놓으세요', 'info'); return; }
        var uv0 = uvFromClient(e.clientX, e.clientY);
        S.drag = { mode: 'scrub', lu: uv0 ? uv0.u : null, lv: uv0 ? uv0.v : null };
        try { e.preventDefault(); } catch (erS) {}
      }
      return;
    }
    /* ── 슬라이더 ── */
    if (t.closest && t.closest('#fc-kneetrack') && id === 'position') { S.drag = { mode: 'knee' }; setSliderFromClient('fc-knee', KNEE_MAX, e.clientY, e.clientX, false); try { e.preventDefault(); } catch (eK) {} return; }
    if (t.closest && t.closest('#fc-lubtrack') && id === 'gloves') { S.drag = { mode: 'lub' }; setSliderFromClient('fc-lub', LUB_MAX, e.clientY, e.clientX, false); try { e.preventDefault(); } catch (erA) {} return; }
    if (t.closest && t.closest('#fc-deptrack') && id === 'insert' && S.ins.phase === 'a') { S.drag = { mode: 'dep' }; setSliderFromClient('fc-dep', INS_MAX, e.clientY, e.clientX, false); try { e.preventDefault(); } catch (e1) {} return; }
    if (t.closest && t.closest('#fc-exttrack') && id === 'insert' && S.ins.phase === 'b') { S.drag = { mode: 'ext' }; setSliderFromClient('fc-ext', EXTRA_MAX, e.clientY, e.clientX, false); try { e.preventDefault(); } catch (e2) {} return; }
    if (t.closest && t.closest('#fc-baltrack') && id === 'balloon') { S.drag = { mode: 'bal' }; setSliderFromClient('fc-bal', BAL_MAX, e.clientY, e.clientX, false); try { e.preventDefault(); } catch (e3) {} return; }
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
    if (d.mode === 'ditem') {
      if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) { d.moved = true; ghostShow(d.icon, e.clientX, e.clientY); }
      if (d.moved) ghostShow(d.icon, e.clientX, e.clientY);
      return;
    }
    if (d.mode === 'scrub') { var uvS = uvFromClient(e.clientX, e.clientY); if (uvS) scrubMove(uvS); return; }
    if (d.mode === 'knee') { setSliderFromClient('fc-knee', KNEE_MAX, e.clientY, e.clientX, false); return; }
    if (d.mode === 'lub') { setSliderFromClient('fc-lub', LUB_MAX, e.clientY, e.clientX, false); return; }
    if (d.mode === 'dep') { setSliderFromClient('fc-dep', INS_MAX, e.clientY, e.clientX, false); return; }
    if (d.mode === 'ext') { setSliderFromClient('fc-ext', EXTRA_MAX, e.clientY, e.clientX, false); return; }
    if (d.mode === 'bal') { setSliderFromClient('fc-bal', BAL_MAX, e.clientY, e.clientX, false); return; }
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
    if (S.hold) {
      var hk0 = S.hold.k;
      if (holdAllowed(hk0)) holdRelease(false); else holdRelease(true);
    }
    if (M._holdDown) {
      var hd = M._holdDown; M._holdDown = null;
      M._lastTap = { x: hd.x, y: hd.y, at: performance.now() };
      M._supUntil = performance.now() + 450;
    }
    var d = S.drag; if (!d) return;
    var uv = uvFromClient(e.clientX, e.clientY);
    var id = STEPS[curStepIdx()].id;
    S.drag = null;
    if (d.mode === 'lub' || d.mode === 'dep' || d.mode === 'ext' || d.mode === 'knee' || d.mode === 'bal') { paintOverlay(); paintCta(); instRefresh(); return; }
    if (d.mode === 'scrub') { paintOverlay(); return; }
    if (d.mode === 'ditem') {
      ghostHide();
      if (d.moved) M._supUntil = performance.now() + 260;
      if (d.moved && uv && inFrame(uv, 0.03)) dropAt(uv, d.k);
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
    if (t.id === 'fc-rec-note' && S.record) { S.record.note = t.value; return; }
  }

  function onClickRoot(e) {
    if (!M || !S) return;
    if (M._lastTap && performance.now() - M._lastTap.at < 700 && Math.hypot((e.clientX || 0) - M._lastTap.x, (e.clientY || 0) - M._lastTap.y) <= 16) {
      M._lastTap = null; M._supClickUntil = 0; return;
    }
    if (M._supClickUntil && performance.now() < M._supClickUntil) {
      M._supClickUntil = 0;
      var tgtC = e.target;
      if (tgtC && (tgtC.id === 'fc-exitcover' || (tgtC.classList && tgtC.classList.contains('fc-cover')))) return;
    }
    if (e.target && e.target.id === 'fc-exitcover') {
      if (M._exitBgAt && performance.now() - M._exitBgAt < 900) { M._exitBgAt = 0; stayInSim(); }
      return;
    }
    var actEl0 = e.target.closest && e.target.closest('[data-act]');
    if (actEl0) {
      if (M._lastAct && M._lastAct.el === actEl0 && performance.now() - M._lastAct.at < 450) { M._lastAct = null; return; }
      if (S.emrOpen && !e.target.closest('#fc-emr') && !e.target.closest("[data-act='fc-emr']")) { S.emrOpen = false; syncModals(); }
      handleAct(actEl0.getAttribute('data-act'), actEl0); return;
    }
    if (M._supUntil && performance.now() < M._supUntil) return;
    if (S.emrOpen && e.target.closest && !e.target.closest('#fc-emr') && !e.target.closest("[data-act='fc-emr']")) {
      S.emrOpen = false; syncModals();
    }
    var di = e.target.closest && e.target.closest('.fc-ditem');
    if (di) {
      if (S.complete) return;
      var dk = di.getAttribute('data-drag');
      S.armed = (S.armed === dk) ? null : dk; fx('tap');
      paintOverlay(); instRefresh(); return;
    }
    var trIt = e.target.closest && e.target.closest('.fc-tray-item');
    if (trIt) {
      if (S.complete) return;
      var key = trIt.getAttribute('data-tool');
      if (key === 'item') {
        var idx = Number(trIt.getAttribute('data-i')); var it = S.items[idx]; if (!it) return;
        if (!it.ok) {
          if (S.prep.wrong.indexOf(idx) < 0) {
            S.prep.wrong.push(idx);
            addErr('wrong-item', it.err || ('불필요한 물품: ' + it.name + ' — 유치도뇨에 필요하지 않아요'), 'prep-' + idx);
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
    /* ── 무대 클릭: 고른 도구/아이템을 무대에 놓기 ── */
    if (S.armed && e.target.closest && e.target.closest('#fc-frame')) {
      var uv = uvFromClient(e.clientX, e.clientY);
      if (uv) { dropAt(uv, S.armed); return; }
    }
  }

  function handleAct(act, el) {
    var i = curStepIdx(), id = STEPS[i].id;
    if (!act) return;
    if (act === 'fc-home') { if (S.done && S.result) exitToHome(); else askExitConfirm(); return; }
    if (act === 'fc-exit-stay') { stayInSim(); return; }
    if (act === 'fc-exit-leave') { exitToHome(); return; }
    if (act === 'fc-count-skip') { skipCountdown(); return; }
    if (act === 'fc-retry') { retry(); return; }
    if (act === 'fc-exit') { exitToHome(); return; }
    if (act === 'fc-hyg') {
      var mode = id === 'aftercare' ? 'final' : 'main';
      openHyg(mode, el ? el.getAttribute('data-m') : 'gel'); return;
    }
    if (act === 'fc-emr') { S.emrOpen = !S.emrOpen; syncModals(); return; }
    if (act === 'fc-emr-close') { S.emrOpen = false; syncModals(); return; }
    if (act === 'fc-hyg-close') { closeHyg(); return; }
    if (act === 'fc-hyg-start') { hygStart(); return; }
    if (S.complete) return;

    /* ── 1/11 물품 준비 ── */
    if (act === 'fc-prep-done') {
      if (id !== 'prep') return;
      var okN = S.items.filter(function (it) { return it.ok; }).length;
      if (S.prep.sel.length < okN) return;
      completeStep('물품 준비 완료'); return;
    }
    /* ── 무대 드롭존 탭 ── */
    if (act === 'fc-zone') { if (!S.done) handleZoneTap(el.getAttribute('data-k')); return; }

    /* ── 2/11 손위생·대상자 확인·설명·프라이버시 ── */
    if (act === 'fc-cq') {
      if (id !== 'check') return;
      var qk = el.getAttribute('data-k');
      if (qk === 'closed') {
        S.check.openQ = 'closed'; S.check.trapClosed = true;
        addErr('closed-q', '폐쇄형 질문은 잘못된 확인을 막지 못해요 — “성함이 어떻게 되세요?”라고 개방형으로 질문하세요', 'closed-q', 2);
        paintOverlay(); return;
      }
      S.check.openQ = 'open'; fx('tap');
      toast('개방형 질문 ✓ — 대상자가 스스로 이름을 말하게 했어요', 'ok');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fc-curtain') {
      if (id !== 'check' && id !== 'position') return;
      S.check.curtain = !S.check.curtain; fx('tap');
      toast(S.check.curtain ? '커튼(스크린)을 닫아 프라이버시를 보호했어요 ✓' : '커튼을 열었어요 — 프라이버시 보호가 필요합니다', S.check.curtain ? 'ok' : 'info');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fc-check-done') {
      if (id !== 'check') return;
      if (S.hyg.count < 1) { addErr('hygiene', '환자 접촉 전 손위생을 먼저 수행하세요', 'check-hyg', 2); return; }
      if (S.check.openQ !== 'open' || !S.check.matched.name || !S.check.matched.reg || !S.check.explained) { toast('대상자 확인·설명을 완료하세요', 'info'); return; }
      if (!S.check.curtain) { addErr('privacy', '커튼(스크린)을 닫지 않아 프라이버시를 보호하지 못했어요 — 커튼을 닫으세요', 'privacy-check', 2); return; }
      completeStep('손위생·대상자 확인·설명·프라이버시 완료'); return;
    }
    /* ── 3/11 체위·노출 최소화 ── */
    if (act === 'fc-knee-amt') {
      if (id !== 'position') return;
      S.pos.knee = clamp(S.pos.knee + Number(el.getAttribute('data-k')), 0, KNEE_MAX); fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fc-pos-done') {
      if (id !== 'position') return;
      if (!S.check.curtain) { addErr('privacy', '커튼이 열린 채 체위를 취하면 프라이버시가 침해돼요 — 커튼(스크린)을 닫으세요', 'privacy-pos', 2); return; }
      if (S.pos.knee < S.kneeLo || S.pos.knee > S.kneeHi) { addErr('posture', S.patient.sex === '여' ? '여성 대상자는 배횡와위(무릎 굽혀 ' + S.kneeLo + '~' + S.kneeHi + '°로 다리 벌리기)로 체위를 취해야 해요' : '남성 대상자는 앙와위(무릎 ' + S.kneeLo + '~' + S.kneeHi + '°로 똑바로 눕기)로 회음부만 노출하세요', 'posture-wrong', 2); return; }
      if (!S.pos.cover) { toast('윗이불 끝을 접어 올려 회음부만 최소 노출하세요', 'info'); return; }
      completeStep((S.patient.sex === '여' ? '배횡와위' : '앙와위') + ' · 무릎 ' + S.pos.knee + '° 체위·노출 최소화 완료'); return;
    }
    /* ── 4/11 방수포·세트 개봉·풍선 사전 점검 ── */
    if (act === 'fc-kit-prekeep') {
      if (id !== 'openkit' || !S.kit.pre.injected) return;
      addErr('pre-keep', '팽창 확인 후 다시 흡인해 빼내지 않으면 주입구·풍선에 문제가 생길 수 있어요 — 확인 후 반드시 주사기로 다시 빼냅니다', 'pre-keep', 2);
      return;
    }
    if (act === 'fc-kit-cross') {
      if (id !== 'openkit') return;
      addErr('cross', '멸균 영역을 가로질러 손을 뻗으면 오염돼요 — 세트 옆에서 날개를 열고 안쪽 물품은 멸균 영역 안에서만 다룹니다', 'kit-cross', 2);
      return;
    }
    if (act === 'fc-kit-done') {
      if (id !== 'openkit' || !kitReady()) return;
      completeStep('방수포·세트 개봉·소독액·풍선 사전 점검 완료 — 먼 쪽→양옆→내 몸 쪽'); return;
    }
    /* ── 5/11 멸균장갑·Foley 카테터·윤활·폐쇄배액 ── */
    if (act === 'fc-glv-trap') {
      if (id !== 'gloves') return;
      var tk = el.getAttribute('data-k');
      if (tk === 'bare') addErr('glove-bare', '맨손으로 장갑 바깥면을 만지면 오염돼요 — 커프 안쪽(접힌 면)만 잡고 착용하세요', 'glove-bare', 2);
      else if (tk === 'vaseline') addErr('vaseline', '지용성 바셀린은 물에 씻기지 않아 요도·방광을 자극하고 감염 위험을 높여요 — 수용성 윤활제를 쓰세요', 'vaseline', 2);
      else if (tk === 'bagopen') addErr('bag-open', '하단 조절기를 열어 둔 채 연결하면 소변이 역류·누출돼요 — 하단 조절기를 잠그고 연결하세요', 'bag-open', 2);
      else addErr('bag-open-sys', '소변주머니를 연결하지 않는 개방 배액은 폐쇄배액 원칙 위반 — 삽입 전에 소변주머니를 미리 연결하세요', 'bag-open-sys', 2);
      return;
    }
    if (act === 'fc-lub-amt') {
      if (id !== 'gloves') return;
      S.glv.lub = clamp(S.glv.lub + Number(el.getAttribute('data-k')), 0, LUB_MAX); fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fc-glv-done') {
      if (id !== 'gloves') return;
      var g = S.glv;
      if (!g.inner || !g.second || g.cat !== 'foley' || !g.clamp) return;
      if (g.lub <= 0) { addErr('lub-miss', '윤활제 없이 삽입하면 요도 점막이 손상되고 통증이 심해요 — 카테터 끝단 5cm에 수용성 윤활제를 바르세요', 'lub-miss', 2); return; }
      if (g.lub < S.lubLo || g.lub > S.lubHi) { addErr('lub-amt', '윤활제 도포 길이가 적절하지 않아요 — 카테터 끝단 5cm(' + S.lubLo + '~' + S.lubHi + 'cm)에 수용성 윤활제를 도포하세요', 'lub-bad', 2); return; }
      if (g.bag !== 'closed') { addErr('bag-miss', '소변주머니를 연결하지 않았어요 — 하단 조절기를 잠그고 도뇨관 출구에 무균적으로 연결하세요(폐쇄배액)', 'bag-miss', 2); return; }
      completeStep('멸균장갑 착용·Foley ' + S.cathSize + '·수용성 윤활제 ' + g.lub + 'cm·폐쇄배액 연결 완료'); return;
    }
    /* ── 6/11 공포·회음부 소독 ── */
    if (act === 'fc-cln-nondom') {
      if (id !== 'cleanse') return;
      addErr('nondom', '한 번 닿은 비우세손은 다시 멸균 물품을 만지지 않아요 — 비우세손은 벌려 고정한 채 우세손(또는 겸자)으로 소독솜을 집으세요', 'nondom', 2);
      return;
    }
    if (act === 'fc-cln-done') {
      if (id !== 'cleanse' || !clnReady()) return;
      completeStep('공포 덮기·회음부 소독 완료 — ' + (S.patient.sex === '여' ? '대음순→소음순→요도' : '요도구 중심→바깥쪽')); return;
    }
    /* ── 7/11 Foley 카테터 삽입 ── */
    if (act === 'fc-dep-amt') {
      if (id !== 'insert' || S.ins.phase !== 'a') return;
      S.ins.depth = clamp(S.ins.depth + Number(el.getAttribute('data-k')), 0, INS_MAX); fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fc-ins-go') {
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
    if (act === 'fc-ins-trap') {
      if (id !== 'insert' || S.ins.phase !== 'mis') return;
      if (el.getAttribute('data-k') === 'push') addErr('mis-push', '질 쪽으로 잘못 들어간 카테터를 더 밀면 요도 손상·감염 위험 — 즉시 빼서 폐기하고 새 카테터로 교체하세요', 'mis-push', 2);
      else addErr('mis-reuse', '오염된 카테터는 닦아도 재사용할 수 없어요 — 즉시 폐기하고 새 카테터로 교체하세요', 'mis-reuse', 2);
      return;
    }
    if (act === 'fc-ext-amt') {
      if (id !== 'insert' || S.ins.phase !== 'b') return;
      S.ins.extra = clamp(S.ins.extra + Number(el.getAttribute('data-k')), 0, EXTRA_MAX); fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fc-ins-extra') {
      if (id !== 'insert' || S.ins.phase !== 'b') return;
      if (S.ins.extra < EXTRA_LO) { toast('추가 삽입이 부족해요 — ' + EXTRA_LO + '~' + EXTRA_HI + 'cm 더 삽입하세요', 'info'); return; }
      if (S.ins.extra > EXTRA_HI) { addErr('extra-over', '추가 삽입이 너무 깊어요 — ' + EXTRA_LO + '~' + EXTRA_HI + 'cm만 더 삽입하세요', 'ins-extra-over', 2); return; }
      S.ins.extraDone = true; S.ins.phase = 'c'; S.insertTime = stampText();
      completeStep('카테터 삽입 완료 — ' + S.insLo + '~' + S.insHi + 'cm 삽입 후 ' + S.ins.extra + 'cm 추가'); return;
    }
    if (act === 'fc-ins-to-bal') { if (id !== 'insert') return; enterStep(7); return; }
    /* ── 8/11 풍선 팽창·고정 확인 ── */
    if (act === 'fc-bal-amt') {
      if (id !== 'balloon' || S.bal.injected) return;
      S.bal.ml = clamp(S.bal.ml + Number(el.getAttribute('data-k')), 0, BAL_MAX); fx('tap');
      paintOverlay(); paintCta(); instRefresh(); return;
    }
    if (act === 'fc-bal-trap') {
      if (id !== 'balloon') return;
      var bk = el.getAttribute('data-k');
      if (bk === 'endure') { if (!S.bal.painShown || S.bal.painFixed) return; addErr('bal-pain-endure', '팽창 시 통증은 풍선이 요도 안에 있다는 신호 — 그대로 계속 주입하면 요도 손상·출혈 위험! 즉시 흡인하고 더 삽입한 뒤 다시 주입하세요', 'bal-pain-endure', 2); return; }
      if (bk === 'wait') { if (!S.bal.painShown || S.bal.painFixed) return; addErr('bal-pain-wait', '팽창 시 통증을 그대로 두면 요도 손상·출혈 위험 — 즉시 흡인하고 더 삽입한 뒤 다시 주입하세요', 'bal-pain-wait', 2); return; }
      if (bk === 'nopull') { if (!S.bal.injected || S.bal.pulled) return; addErr('bal-nopull', '풍선 팽창 후 카테터를 가볍게 당겨 고정을 확인하지 않으면 요도 안에 머물렀는지 알 수 없어요 — 살짝 당겨 저항을 확인하세요', 'bal-nopull', 2); return; }
      return;
    }
    if (act === 'fc-bal-done') {
      if (id !== 'balloon' || !balReady()) return;
      completeStep('증류수 ' + BALLOON_ML + 'mL 풍선 팽창·고정 확인 완료'); return;
    }
    /* ── 9/11 피부 고정·소변주머니 ── */
    if (act === 'fc-anc-trap') {
      if (id !== 'anchor') return;
      if (el.getAttribute('data-k') === 'tight') { if (S.anc.loop === 'loop') return; addErr('anc-loop', '팽팽하게 당겨 고정하면 요도 자극·손상 위험 — 여유 루프를 두고 느슨하게 고정하세요', 'anc-loop', 2); }
      return;
    }
    if (act === 'fc-anc-done') {
      if (id !== 'anchor' || !ancReady()) return;
      completeStep('피부 고정·소변주머니 고정 완료 — ' + fmtVol(S.urineVol) + 'mL ' + S.urineLook + (S.oligoCase ? ' · 적은 양: 시간당 소변량 확인·의사 보고' : '')); return;
    }
    /* ── 10/11 원상복귀·소변 확인·폐기물 ── */
    if (act === 'fc-aft-trap') {
      if (id !== 'aftercare' || S.aft.restored) return;
      addErr('no-restore', '이불 덮기·호출벨 제공·커튼 열기·공포 치우기 등 원상복귀를 하지 않으면 프라이버시·안전 문제 — 원상복귀하세요', 'aft-no-restore', 2);
      return;
    }
    if (act === 'fc-final-hyg') { if (id !== 'aftercare') return; openHyg('final', 'gel'); return; }
    if (act === 'fc-open-record') { if (id !== 'aftercare' && id !== 'recordstep') return; fx('tap'); openRecord(); return; }
    if (act === 'fc-rec-close') { S.record.open = false; syncModals(); paintCta(); return; }
    if (act === 'fc-rec-check') {
      var ci = Number(el.getAttribute('data-i'));
      var scb0 = M.refs.fx.querySelector('.fc-rec-body'); var st0 = scb0 ? scb0.scrollTop : 0;
      S.record.checks[ci] = !S.record.checks[ci]; fx('tap');
      syncModals();
      var scb1 = M.refs.fx.querySelector('.fc-rec-body'); if (scb1) scb1.scrollTop = st0;
      return;
    }
    if (act === 'fc-rec-resp') {
      var scb2 = M.refs.fx.querySelector('.fc-rec-body'); var st2 = scb2 ? scb2.scrollTop : 0;
      S.record.resp = el.getAttribute('data-v'); fx('tap');
      syncModals();
      var scb3 = M.refs.fx.querySelector('.fc-rec-body'); if (scb3) scb3.scrollTop = st2;
      return;
    }
    if (act === 'fc-rec-submit') {
      var doneN = S.record.checks.filter(Boolean).length;
      if (doneN < recordChecks().length || !S.record.resp) return;
      finish(); return;
    }
  }

  function dropAt(uv, key) {
    var id = STEPS[curStepIdx()].id;
    var sp = stageXY(uv);
    function near(px, py, r) { return Math.hypot(sp.x - px, sp.y - py) <= r; }
    if (id === 'openkit') {
      if (key === 'drape') {
        if (near(ZS.kit.drapeZ[0], ZS.kit.drapeZ[1], 70)) { applyKitDrape(); return; }
        toast('방수포를 파란 매트의 [방수포 · 둔부 밑] 칸으로 끌어다 놓으세요', 'info'); return;
      }
      if (key === 'dset') { if (near(ZS.kit.set[0], ZS.kit.set[1], 78)) applyKitSet(); else toast('쟁반의 [멸균 유치도뇨 세트] 칸으로 끌어다 펼치세요', 'info'); return; }
      if (key === 'antiseptic') { if (near(ZS.kit.cup[0], ZS.kit.cup[1], 60)) applyKitPour(); else toast('종지 칸으로 소독액 병을 끌어다 붓으세요', 'info'); return; }
      if (key === 'dwsyr' || key === 'nssyr' || key === 'airsyr') {
        if (near(ZS.kit.port[0], ZS.kit.port[1], 66)) applyKitPreSyringe(key); else toast('풍선 주입구 칸으로 주사기를 끌어다 놓으세요', 'info');
        return;
      }
      return;
    }
    if (id === 'gloves') {
      if (key === 'bag') { if (near(ZS.glv.bag[0], ZS.glv.bag[1], 78)) applyBagConnect(); else toast('소변주머니를 [폐쇄배액 연결] 칸으로 끌어다 놓으세요', 'info'); return; }
      return dropItemAt(uv, key);
    }
    if (id === 'cleanse') {
      if (key === 'hole') {
        var inPer = uv.u >= 0.38 && uv.u <= 0.64 && uv.v >= 0.46 && uv.v <= 0.84;
        if (!inPer) { toast('공포를 외음부(회음부) 위로 끌어다 놓으세요', 'info'); return; }
        S.cln.hole = true; S.armed = null; fx('drop');
        toast('공포(hole towel)로 외음부만 덮었어요 ✓', 'ok');
        paintScene(); paintOverlay(); paintTray(); paintCta(); instRefresh();
        return;
      }
      return dropItemAt(uv, key);
    }
    if (id === 'aftercare') {
      if (key === 'urinal') return dropItemAt(uv, key);
      var w = S.aft.waste; if (w.sorted[key]) return;
      var inLeft = uv.u < 0.50 && uv.v > 0.12;
      var inRight = uv.u >= 0.50 && uv.u < 0.96 && uv.v > 0.12;
      if (!inLeft && !inRight) { toast('폐기물함 위로 끌어다 놓으세요', 'info'); return; }
      var expectLeft = (key === 'pack');
      if ((expectLeft && inLeft) || (!expectLeft && inRight)) {
        w.sorted[key] = true; S.armed = null; fx('waste');
        toast(toolName(key) + ' → ' + (inLeft ? '일반 폐기물함' : '의료폐기물 전용 용기') + ' ✓', 'ok');
        if (w.sorted.gloves && w.sorted.swab && w.sorted.pack) {
          w.done = true;
          toast('분리배출 완료 — 마무리 손위생 후 간호기록지를 작성하세요', 'ok');
        }
        paintOverlay(); paintTray(); paintCta(); instRefresh();
      } else {
        addErr('waste', expectLeft ? '세트 겉포장·주사기 포장은 일반 폐기물함에 버리세요' : (key === 'swab' ? '소독솜·마른 거즈는 체액 접촉 — 의료폐기물 전용 용기에 버리세요' : '벗은 멸균장갑은 체액 접촉 — 의료폐기물 전용 용기에 버리세요'), 'waste-' + key, 2);
      }
      return;
    }
    return dropItemAt(uv, key);
  }

  function debugInfo() {
    if (!S) return null;
    var i = curStepIdx();
    var hyAct = S._hygMode === 'final' ? S.hyg3 : S.hyg;
    var c = S.check, p = S.pos, k = S.kit, g = S.glv, cl = S.cln, ins = S.ins, b = S.bal, a = S.anc, af = S.aft;
    return {
      engine: 'fcsim2', version: VERSION, id: 10, isOsce: !!S.isOsce, total: 11, phase: S.phase, stepIdx: i, stepNo: i + 1, stepId: STEPS[i].id, stepLabel: stepTag(i),
      score: S.score, deductions: S.deductions.slice(), done: S.done, result: S.result,
      patient: S.patient, vitals: S.vitals, caseId: S.caseId, emr: S.emr, rxText: S.rxText, records: S.record.note,
      cathSize: S.cathSize, lubLo: S.lubLo, lubHi: S.lubHi, insLo: S.insLo, insHi: S.insHi, balloonMl: S.balloonMl,
      kneeLo: S.kneeLo, kneeHi: S.kneeHi,
      urineVol: S.urineVol, oligoCase: !!S.oligoCase, turbid: !!S.turbid, urineLook: S.urineLook,
      misIns: !!S.misIns, painCase: !!S.painCase, anchorSite: S.anchorSite, insertTime: S.insertTime || '',
      items: S.items.map(function (x) { return { name: x.name, ok: x.ok, grp: x.grp || '' }; }),
      prep: { sel: S.prep.sel.slice(), wrong: S.prep.wrong.slice() },
      hyg: { done: S.hyg.count > 0, count: S.hyg.count, open: hyAct.open, phase: hyAct.phase, step: hyAct.step, prog: hyAct.prog, moved: hyAct.moved || 0, need: hyAct.need || 0, method: hyAct.method || S.hyg.method || null, mode: S._hygMode || null },
      hyg3: { done: !!S.hyg3.done },
      guard: { armed: !!(M && M.guardArmed), exitAsk: !!(M && M.exitAsk), resumed: !!(M && M.resumed) },
      check: { openQ: c.openQ, trapClosed: !!c.trapClosed, matched: Object.assign({}, c.matched), explained: !!c.explained, curtain: !!c.curtain, ready: checkReady() },
      pos: { knee: p.knee, kneeLo: S.kneeLo, kneeHi: S.kneeHi, cover: !!p.cover, curtain: !!S.check.curtain, ready: posReady() },
      kit: { drape: !!k.drape, opened: !!k.opened, flaps: k.flaps.slice(), poured: !!k.poured, pre: { liq: (k.pre && k.pre.liq) || '', injected: !!(k.pre && k.pre.injected), withdrawn: !!(k.pre && k.pre.withdrawn) }, ready: kitReady() },
      glv: { inner: !!g.inner, second: !!g.second, cat: g.cat, lub: g.lub, clamp: !!g.clamp, bag: g.bag, ready: glvReady() },
      cln: { hole: !!cl.hole, hold: !!cl.hold, stage: cl.stage, swabOnZone: !!cl.swabOnZone, usedOnStage: !!cl.usedOnStage, scrub: Math.round((cl.scrub || 0) * 10) / 10, ready: clnReady() },
      ins: { relax: !!ins.relax, depth: ins.depth, phase: ins.phase, inserted: !!ins.inserted, extra: ins.extra, extraDone: !!ins.extraDone, misShown: !!ins.misShown, replaced: !!ins.replaced },
      bal: { syringe: b.syringe, ml: b.ml, injected: !!b.injected, painShown: !!b.painShown, painFixed: !!b.painFixed, pulled: !!b.pulled, done: !!b.done, ready: balReady() },
      anc: { site: a.site, loop: a.loop, clampOff: !!a.clampOff, pos: a.pos, draining: !!a.draining, t: Math.round((a.t || 0) * 100) / 100, vol: a.vol, done: !!a.done, ready: ancReady() },
      aft: { restored: !!af.restored, measured: !!af.measured, waste: { sorted: Object.assign({}, af.waste.sorted), done: !!af.waste.done } },
      record: { open: S.record.open, checks: S.record.checks.filter(Boolean).length, resp: S.record.resp, submitted: S.record.submitted, note: S.record.note },
      complete: S.complete ? { t: Math.round(S.complete.t * 100) / 100, dur: S.complete.dur, next: S.complete.next, msg: S.complete.msg } : null,
      armed: S.armed, hold: S.hold ? S.hold.k : null,
      holdP: (function () { var o = {}; Object.keys(S.holdP || {}).forEach(function (kk) { o[kk] = Math.round((S.holdP[kk] || 0) * 100) / 100; }); return o; })(),
      html: S.record.open ? 'record' : S._hygMode ? 'hyg' : S.done ? 'result' : null
    };
  }

  function jump(i) {
    if (!S) return;
    i = clamp(Number(i) || 0, 0, 10);
    S.done = false; S.result = null; S.record.open = false; S._hygMode = null; S.emrOpen = false; S.armed = null; S.drag = null; S.complete = null; S.hold = null; S.holdP = {};
    S.hyg = newHyg(); S.hyg3 = newHygDone();
    S.check = newCheck(); S.pos = newPos(); S.kit = newKit(); S.glv = newGlv(); S.cln = newCln(); S.ins = newIns(); S.bal = newBal(); S.anc = newAnc(); S.aft = newAft(); S.record = newRecord();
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
      S.hyg.count = 1; S.check = { openQ: 'open', trapClosed: false, matched: { name: true, reg: true }, explained: true, curtain: true };
    }
    if (i >= 3) { S.pos = { knee: female ? 60 : 5, cover: true }; }
    if (i >= 4) { S.kit = { drape: true, opened: true, flaps: ['far', 'left', 'right', 'near'], poured: true, pre: { liq: 'dw', injected: true, withdrawn: true } }; }
    if (i >= 5) { S.glv = { inner: true, second: true, cat: 'foley', lub: 5, clamp: true, bag: 'closed' }; }
    if (i >= 6) { S.cln = { hole: true, hold: true, stage: 3, swabOnZone: false, usedOnStage: true, scrub: 0, up: 0 }; }
    if (i >= 7) {
      S.ins = { relax: true, depth: S.insHi, phase: 'c', inserted: true, extra: 3, extraDone: true, misShown: true, replaced: !!S.misIns };
      if (!S.insertTime) S.insertTime = stampText();
    }
    if (i >= 8) { S.bal = { syringe: 'dw', ml: BALLOON_ML, injected: true, painShown: !!S.painCase, painFixed: !!S.painCase, pulled: true, done: true }; }
    if (i >= 9) { S.anc = { site: female ? 'thigh' : 'abdomen', loop: 'loop', clampOff: true, pos: 'frame', draining: false, t: DRAIN_T, vol: S.urineVol, done: true }; }
    if (i >= 10) { S.aft = { restored: true, measured: true, waste: { sorted: { gloves: true, swab: true, pack: true }, done: true } }; S.hyg3.done = true; }
    paintAll();
  }

  window.NS_FCSIM = {
    version: VERSION,
    handles: function () {
      try { return !window.NS_APP_SIM || !window.NS_APP_SIM.skillId || Number(window.NS_APP_SIM.skillId()) === 10; } catch (e) { return true; }
    },
    active: function () { return !!M && !M.dead; },
    mount: mount, unmount: unmount,
    debugInfo: debugInfo, jump: jump,
    api: {
      state: function () { return S; },
      open: function (mode) { openHyg(mode || 'main', 'gel'); },
      refresh: function () { if (M) paintAll(); },
      finishToRecord: function () {
        if (!S || S.done) return;
        var female = S.patient.sex === '여';
        S.hyg.count = Math.max(1, S.hyg.count);
        S.check = { openQ: 'open', trapClosed: false, matched: { name: true, reg: true }, explained: true, curtain: true };
        S.pos = { knee: female ? 60 : 5, cover: true };
        S.kit = { drape: true, opened: true, flaps: ['far', 'left', 'right', 'near'], poured: true, pre: { liq: 'dw', injected: true, withdrawn: true } };
        S.glv = { inner: true, second: true, cat: 'foley', lub: 5, clamp: true, bag: 'closed' };
        S.cln = { hole: true, hold: true, stage: 3, swabOnZone: false, usedOnStage: true, scrub: 0, up: 0 };
        S.ins = { relax: true, depth: S.insHi, phase: 'c', inserted: true, extra: 3, extraDone: true, misShown: true, replaced: !!S.misIns };
        if (!S.insertTime) S.insertTime = stampText();
        S.bal = { syringe: 'dw', ml: BALLOON_ML, injected: true, painShown: !!S.painCase, painFixed: !!S.painCase, pulled: true, done: true };
        S.anc = { site: female ? 'thigh' : 'abdomen', loop: 'loop', clampOff: true, pos: 'frame', draining: false, t: DRAIN_T, vol: S.urineVol, done: true };
        S.aft = { restored: true, measured: true, waste: { sorted: { gloves: true, swab: true, pack: true }, done: true } };
        S.hyg3.done = true;
        S.record = newRecord();
        S.complete = null; S.armed = null; S.drag = null; S.hold = null;
        S.stepIdx = 10;
        paintAll();
        openRecord();
      }
    }
  };
})();
